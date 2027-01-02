import { createHash } from "node:crypto";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import App from "./App";
import { collected, JSON_LD_ID } from "./components/SEOHead";
import { adsQuery } from "./hooks/useAds";
import { clubsQuery } from "./hooks/useClubs";
import { leaguesQuery } from "./hooks/useLeaguesEnhanced";
import { providersQuery } from "./hooks/useStreamingEnhanced";
import { SUPABASE_URL } from "./integrations/supabase/client";
import { currentAd, type Ad } from "./lib/ads";
import { getClubCompetitions } from "./lib/clubs";
import { createQueryClient, load, QUERIES, type Snapshot } from "./lib/queries";
import { llmsText, sitemapXml } from "./lib/siteFiles";
import { isInSeason } from "./lib/wizard";
import { navItems } from "./nav-items";

// Rechtstexte stehen bewusst nicht in der Sitemap
const LEGAL = ["/impressum", "/datenschutz", "/agb", "/barrierefreiheit", "/widerrufsrecht"];

const DATABASE_ORIGIN = new URL(SUPABASE_URL).origin;

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

// Beides steht in #root und verschwindet, sobald React übernimmt: Bei einem Link mit eigener Auswahl zeigt das fertige HTML
// noch die Vorauswahl, und am Handy ist es die breite Tabelle. Beides bleibt so lange unsichtbar, aber nur mit JavaScript
// und höchstens 6 Sekunden: Kommt das Programm nie an, ist die Vorauswahl besser als eine leere Seite.
// Bis dahin sammelt das Skript, was jemand antippt. main.tsx holt es nach.
const UNTIL_READY = `<style>.wait main,.early .wide-only{visibility:hidden}@media(min-width:768px){.early:not(.wait) .wide-only{visibility:visible}}</style>`
  + `<script>(function(r,c){r.early=[];["click","input"].forEach(function(t){r.addEventListener(t,function(e){r.early&&r.early.push(e)})});c=r.classList;c.add("early");/[?&](club|league|abo|laufzeit)=/.test(location.search)&&c.add("wait");setTimeout(function(){c.remove("early","wait")},6000)})(document.getElementById("root"))</script>`;

// Ist die Buchung ganz oben seit dem Build abgelaufen, fehlt sie schon im ersten Bild, und nichts springt nach oben
const hideAfter = (day: string) => `<style>.ad-over .ad-top{display:none}</style>`
  + `<script>new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Berlin"})>"${day}"&&document.getElementById("root").classList.add("ad-over")</script>`;

/** Alle Dateien der fertigen Seite: Pfad → Inhalt */
export const prerender = async (template: string) => {
  const client = createQueryClient();
  await Promise.all(QUERIES.map(query => load(client, query)));
  const [clubs, leagues, providers] = [clubsQuery, leaguesQuery, providersQuery].map(({ queryKey }) => client.getQueryData(queryKey)) as [
    Awaited<ReturnType<typeof clubsQuery.queryFn>>, Awaited<ReturnType<typeof leaguesQuery.queryFn>>, Awaited<ReturnType<typeof providersQuery.queryFn>>];
  // Lieber kein neuer Stand als einer mit leeren Seiten
  if (!clubs.length || !leagues.length || !providers.length) throw new Error("Vereine, Wettbewerbe oder Abos sind leer");

  const snapshot: Snapshot = { updatedAt: Date.now(), queries: QUERIES.map(({ queryKey }) => [queryKey, client.getQueryData(queryKey)]) };
  const content = JSON.stringify(snapshot.queries);
  const snapshotFile = `assets/stand-${createHash("sha256").update(content).digest("hex").slice(0, 10)}.json`;

  // Nur Seiten mit Daten brauchen den Stand
  const used = new Set<string>();
  const cache = client.getQueryCache();
  const build = cache.build.bind(cache);
  cache.build = (queryClient, options, state) => {
    used.add(String(options.queryKey?.[0]));
    return build(queryClient, options, state);
  };

  const topAd = currentAd(client.getQueryData<Ad[] | null>(adsQuery.queryKey) ?? [], "startseite_oben");

  const page = (path: string) => {
    used.clear();
    collected.head = undefined;
    const body = renderToString(<StaticRouter location={encodeURI(path)}><App client={client} /></StaticRouter>);
    const { head } = collected;
    if (!head) throw new Error(`${path} hat keine Kopfdaten`);
    if (/werden geladen|wird geladen/.test(body)) throw new Error(`${path} ist nicht fertig gerendert`);
    const tags = [
      used.size > 0 && `<link rel="preload" href="/${snapshotFile}" as="fetch" crossorigin />`,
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
      // Ohne „async“ springt der Browser bei #abschnitt erst, wenn das ganze Programm geladen ist
      .replace('<script type="module"', '<script type="module" async')
      .replace("</head>", () => `  ${tags.join("\n    ")}\n  </head>`)
      .replace('<div id="root"></div>', () => `<div id="root"${used.size > 0 ? ` data-snapshot="/${snapshotFile}"` : ""}>${UNTIL_READY}${path === "/" && topAd ? hideAfter(topAd.end_date) : ""}${body}</div>`);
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
  const files = new Map([[snapshotFile, JSON.stringify(snapshot)]]);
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
