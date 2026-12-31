import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { GUIDES } from "@/lib/guides";
import { CURRENT_SEASON } from "@/lib/season";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

const SITE_URL = "https://matchstream.de";

/** encodeURI kodiert Umlaute. lastmod steht nur dort, wo es ein echtes Prüfdatum gibt: Ein erfundenes macht die Angabe für Google wertlos. */
export const sitemapXml = (paths: string[]) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map(path => {
  const checked = GUIDES[path.split("/competition/")[1]]?.checked;
  return `  <url><loc>${encodeURI(SITE_URL + path)}</loc>${checked ? `<lastmod>${checked}</lastmod>` : ""}</url>`;
}).join("\n")}
</urlset>
`;

const germanDate = (iso: string) => iso.split("-").reverse().join(".");

/** Kurzfassung für KI-Assistenten (llmstxt.org). Ohne Preise: Die ändern sich, ohne dass diese Datei neu entsteht. */
export const llmsText = (leagues: LeagueEnhanced[], providers: StreamingProviderEnhanced[]) => {
  const link = (name: string, address: string) => `[${name}](${encodeURI(SITE_URL + address)})`;
  const checked = Object.values(GUIDES).map(guide => guide.checked).sort()[0];
  return `# MatchStream

> Vergleich für Fußball-Streaming in Deutschland: Welches Abo zeigt welche Spiele, und was kostet es? Saison ${CURRENT_SEASON}.

Für jeden Wettbewerb ist hinterlegt, wie viele Spiele der Saison ein Abo zeigt. Zeigen zwei Anbieter dieselben Spiele, zählen sie einmal. Sortiert wird nach gezeigten Spielen und Preis. Manche Links zu Anbietern sind Werbelinks, auf die Reihenfolge haben sie keinen Einfluss. Maßgeblich ist immer der Preis auf der Seite des Anbieters.

## Rechner und Übersichten

- ${link('Abo-Finder', '/wizard')}: Vereine wählen, vorhandene Abos anrechnen, günstigste Kombination sehen
- ${link('Vergleich', '/vergleich')}: alle Abos nebeneinander mit Spielen, Preis, Laufzeit und Kosten pro Spiel
- ${link('Vereine und Ligen', '/competition')}: jeder Wettbewerb mit den günstigsten Abos
- ${link('Anbieter', '/streaming-provider')}: alle Abos je Anbieter
- ${link('So rechnet MatchStream', '/ueber-uns')}: Methode, Einnahmen und Verantwortliche

## Wer zeigt was (geprüft am ${germanDate(checked)})

${leagues.filter(l => GUIDES[l.league_slug]).map(l => `- ${link(LEAGUE_SLUG_TO_NAME[l.league_slug], `/competition/${l.league_slug}`)}: ${GUIDES[l.league_slug].intro}`).join('\n')}

## Weitere Wettbewerbe

${leagues.filter(l => !GUIDES[l.league_slug]).map(l => `- ${link(LEAGUE_SLUG_TO_NAME[l.league_slug] ?? l.league.trim(), `/competition/${l.league_slug}`)}: ${l["number of games"]} Spiele`).join('\n')}

## Abos

${[...new Map(providers.map(p => [p.slug, p.name]))].sort((a, b) => a[1].localeCompare(b[1], 'de')).map(([slug, name]) => `- ${link(name, `/streaming-provider/${slug}`)}`).join('\n')}
`;
};
