// Nach dem Build: schreibt jede Seite als fertiges HTML nach dist, dazu 404.html, Sitemap und llms.txt.
// Suchmaschinen und KI-Dienste führen oft kein JavaScript aus und sähen sonst nur eine leere Seite.
import fs from 'node:fs';
import path from 'node:path';

// Vor dem Laden setzen, sonst nimmt React seine Entwicklerversion
process.env.NODE_ENV = 'production';
const { prerender } = await import('../dist-ssr/entry-server.js');

const dist = path.resolve(import.meta.dirname, '../dist');
const { files, pages, listed } = await prerender(fs.readFileSync(path.join(dist, 'index.html'), 'utf8'));

for (const [name, content] of files) {
  const file = path.join(dist, name);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}
console.log(`${pages} Seiten vorgerendert, ${listed} davon in der Sitemap`);
