import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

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

const generateSitemap = async () => {
  const [clubs, leagues, providers] = await Promise.all(['clubs', 'leagues', 'streaming'].map(fetchAll));

  // Vereine ohne Wettbewerb haben keine Inhalte und gehören nicht in die Sitemap
  const activeClubs = clubs.filter(club => leagues.some(league => club[league.league_slug] === true));

  const paths = [
    ...staticPaths,
    ...leagues.map(league => `/competition/${league.league_slug}`),
    ...providers.map(provider => `/streaming-provider/${provider.slug}`),
    ...activeClubs.map(club => `/club/${club.slug}`)
  ].filter(p => !/\/(null|undefined)?$/.test(p) || p === '/');

  // Set entfernt doppelte Adressen, encodeURI kodiert Umlaute
  const urls = [...new Set(paths)].map(p => encodeURI(BASE_URL + p));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${url}</loc></url>`).join('\n')}
</urlset>
`;

  fs.writeFileSync(path.join(__dirname, '..', 'public', 'sitemap.xml'), xml);
  console.log(`Sitemap mit ${urls.length} Adressen geschrieben (${clubs.length - activeClubs.length} Vereine ohne Wettbewerb ausgelassen)`);
};

// Bei Fehlern bleibt die alte Sitemap unverändert
generateSitemap().catch((error) => {
  console.error('Sitemap nicht erzeugt:', error);
  process.exit(1);
});
