import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GUIDES } from '../src/lib/guides.ts';
import { CURRENT_SEASON } from '../src/lib/season.ts';
import { isInSeason } from '../src/lib/wizard.ts';
import { LEAGUE_SLUG_TO_NAME } from '../src/utils/constants.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supabase configuration
const SUPABASE_URL = "https://emgsdptbhoupocvvpogl.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVtZ3NkcHRiaG91cG9jdnZwb2dsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTA4NzYyNjcsImV4cCI6MjA2NjQ1MjI2N30.VCqXbSuZZcYhY8TCp6DkHavEX_lEjSK8g4d63E0_MJk";

const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const BASE_URL = 'https://matchstream.de';

// Rechtstexte stehen bewusst nicht in der Sitemap
const staticPaths = [
  '/', '/vergleich', '/wizard', '/competition', '/streaming-provider',
  '/deals', '/ueber-uns'
];

const fetchAll = async (table) => {
  const { data, error } = await supabase.from(table).select('*');
  if (error) throw error;
  if (!data.length) throw new Error(`Tabelle ${table} ist leer`);
  return data;
};

const germanDate = iso => iso.split('-').reverse().join('.');

// Kurzfassung für KI-Assistenten (llmstxt.org). Ohne Preise: Die ändern sich, ohne dass diese Datei neu entsteht.
const llmsText = (leagues, providers) => {
  const link = (name, address) => `[${name}](${encodeURI(BASE_URL + address)})`;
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

${leagues.filter(l => !GUIDES[l.league_slug]).map(l => `- ${link(LEAGUE_SLUG_TO_NAME[l.league_slug] ?? l.league.trim(), `/competition/${l.league_slug}`)}: ${l['number of games']} Spiele`).join('\n')}

## Abos

${[...new Map(providers.map(p => [p.slug, p.name]))].sort((a, b) => a[1].localeCompare(b[1], 'de')).map(([slug, name]) => `- ${link(name, `/streaming-provider/${slug}`)}`).join('\n')}
`;
};

const generateSitemap = async () => {
  const [clubs, leagues, providers] = await Promise.all(['clubs', 'leagues', 'streaming'].map(fetchAll));

  // Vereine ohne Wettbewerb haben keine Inhalte und gehören nicht in die Sitemap
  const activeClubs = clubs.filter(club => leagues.some(league => club[league.league_slug] === true));

  // Ein Wettbewerb, der gerade pausiert, steht auf noindex
  const playing = leagues.filter(league => isInSeason(league.league_slug)).sort((a, b) => (a.popularity ?? 99) - (b.popularity ?? 99));

  const paths = [
    ...staticPaths,
    ...playing.map(league => `/competition/${league.league_slug}`),
    ...providers.map(provider => `/streaming-provider/${provider.slug}`),
    ...activeClubs.map(club => `/club/${club.slug}`)
  ].filter(p => !/\/(null|undefined)?$/.test(p) || p === '/');

  // Set entfernt doppelte Adressen, encodeURI kodiert Umlaute
  const urls = [...new Set(paths)].map(p => encodeURI(BASE_URL + p));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => {
    // Nur wo ein echtes Prüfdatum vorliegt: Ein erfundenes lastmod macht die Angabe für Google wertlos
    const checked = GUIDES[url.split('/competition/')[1]]?.checked;
    return `  <url><loc>${url}</loc>${checked ? `<lastmod>${checked}</lastmod>` : ''}</url>`;
  }).join('\n')}
</urlset>
`;

  fs.writeFileSync(path.join(__dirname, '..', 'public', 'sitemap.xml'), xml);
  fs.writeFileSync(path.join(__dirname, '..', 'public', 'llms.txt'), llmsText(playing, providers));
  console.log(`llms.txt und Sitemap mit ${urls.length} Adressen geschrieben (${clubs.length - activeClubs.length} Vereine ohne Wettbewerb ausgelassen)`);
};

// Bei Fehlern bleibt die alte Sitemap unverändert
generateSitemap().catch((error) => {
  console.error('Sitemap nicht erzeugt:', error);
  process.exit(1);
});
