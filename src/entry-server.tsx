import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import { collected, JSON_LD_ID } from "./components/SEOHead";
import { clubsQuery } from "./hooks/useClubs";
import { leaguesQuery } from "./hooks/useLeaguesEnhanced";
import { providersQuery } from "./hooks/useStreamingEnhanced";
import { SUPABASE_URL } from "./integrations/supabase/client";
import { getClubCompetitions } from "./lib/clubs";
import { createQueryClient, load, QUERIES } from "./lib/queries";
import { llmsText, sitemapXml } from "./lib/siteFiles";
import { isInSeason } from "./lib/wizard";
import { navItems } from "./nav-items";

// Rechtstexte stehen bewusst nicht in der Sitemap
const LEGAL = ["/impressum", "/datenschutz", "/agb", "/barrierefreiheit", "/widerrufsrecht"];

const DATABASE_ORIGIN = new URL(SUPABASE_URL).origin;

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Beides steht in #root und verschwindet, sobald React übernimmt: Bei einem Link mit eigener Auswahl zeigt das fertige HTML
// noch die Vorauswahl, und am Handy ist es die breite Tabelle. Beides bleibt so lange unsichtbar.
const UNTIL_READY = `<style>.wait main,.wide-only{visibility:hidden}@media(min-width:768px){.wide-only{visibility:visible}}</style>`
  + `<script>/[?&](club|league|abo|laufzeit)=/.test(location.search)&&document.getElementById("root").classList.add("wait")</script>`;

/** Alle Dateien der fertigen Seite: Pfad → Inhalt */
export const prerender = async (template: string) => {
  const client = createQueryClient();
  await Promise.all(QUERIES.map(query => load(client, query)));
  const [clubs, leagues, providers] = [clubsQuery, leaguesQuery, providersQuery].map(({ queryKey }) => client.getQueryData(queryKey)) as [
    Awaited<ReturnType<typeof clubsQuery.queryFn>>, Awaited<ReturnType<typeof leaguesQuery.queryFn>>, Awaited<ReturnType<typeof providersQuery.queryFn>>];
  // Lieber kein neuer Stand als einer mit leeren Seiten
  if (!clubs.length || !leagues.length || !providers.length) throw new Error("Vereine, Wettbewerbe oder Abos sind leer");

  // Merkt sich, welche Abfragen eine Seite braucht, damit der Browser genau diese lädt
  const used = new Set<string>();
  const cache = client.getQueryCache();
  const build = cache.build.bind(cache);
  cache.build = (queryClient, options, state) => {
    used.add(String(options.queryKey?.[0]));
    return build(queryClient, options, state);
  };

  const page = (path: string) => {
    used.clear();
    collected.head = undefined;
    const body = renderToString(<StaticRouter location={encodeURI(path)}><App client={client} /></StaticRouter>);
    const { head } = collected;
    if (!head) throw new Error(`${path} hat keine Kopfdaten`);
    if (/werden geladen|wird geladen/.test(body)) throw new Error(`${path} ist nicht fertig gerendert`);
    const tags = [
      used.size > 0 && `<link rel="preconnect" href="${DATABASE_ORIGIN}" crossorigin />`,
      `<title>${escape(head.title)}</title>`,
      ...head.metas.filter(([, , content]) => content).map(([attribute, key, content]) => `<meta ${attribute}="${key}" content="${escape(content ?? "")}" />`),
      head.canonical && `<link rel="canonical" href="${escape(head.canonical)}" />`,
      head.jsonLd && `<script id="${JSON_LD_ID}" type="application/ld+json">${head.jsonLd.replace(/</g, "\\u003c")}</script>`,
    ].filter(Boolean);
    const keys = new Set(head.metas.map(([, key]) => key));
    const html = template
      .replace(/\n\s*<title>.*?<\/title>/s, "")
      .replace(/\n\s*<meta (?:name|property)="([^"]+)"[^>]*>/g, (tag, key) => keys.has(key) ? "" : tag)
      .replace("</head>", () => `  ${tags.join("\n    ")}\n  </head>`)
      .replace('<div id="root"></div>', () => `<div id="root" data-queries="${[...used].join(" ")}">${UNTIL_READY}${body}</div>`);
    return { html, noindex: head.noindex };
  };

  // Ein Wettbewerb, der pausiert, steht auf noindex. Vereine ohne Wettbewerb haben kaum Inhalt und fehlen in der Sitemap.
  const paths = [...new Set([
    ...navItems.map(({ to }) => to),
    ...leagues.map(({ league_slug }) => `/competition/${league_slug}`),
    ...providers.map(({ slug }) => `/streaming-provider/${slug}`),
    ...clubs.filter(({ slug }) => slug).map(({ slug }) => `/club/${slug}`),
  ])];
  const idle = new Set(clubs.filter(club => !getClubCompetitions(club).length).map(({ slug }) => `/club/${slug}`));
  const files = new Map<string, string>();
  const listed: string[] = [];
  for (const path of paths) {
    const { html, noindex } = page(path);
    files.set(path === "/" ? "index.html" : `${path.slice(1)}/index.html`, html);
    if (!noindex && !idle.has(path) && !LEGAL.includes(path)) listed.push(path);
  }
  files.set("404.html", page("/404").html);
  files.set("sitemap.xml", sitemapXml(listed));
  files.set("llms.txt", llmsText(leagues.filter(({ league_slug }) => isInSeason(league_slug)), providers));
  return { files, pages: paths.length, listed: listed.length };
};
