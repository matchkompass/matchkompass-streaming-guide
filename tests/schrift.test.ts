import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { test } from "node:test";

const SRC = resolve(import.meta.dirname, "../src");

/** Alle Dateien, die von main.tsx aus eingebunden sind. Ungenutzte Altdateien zählen nicht. */
const used = new Set<string>();
const visit = (file?: string) => {
  if (!file || used.has(file) || !/\.tsx?$/.test(file)) return;
  used.add(file);
  for (const [, path] of readFileSync(file, "utf8").matchAll(/(?:from\s+|import\s*\(?\s*)["']([^"']+)["']/g)) {
    const base = path.startsWith("@/") ? join(SRC, path.slice(2)) : path.startsWith(".") ? resolve(dirname(file), path) : undefined;
    if (base) visit(["", ".tsx", ".ts"].map(end => base + end).find(name => existsSync(name) && statSync(name).isFile()));
  }
};
visit(join(SRC, "main.tsx"));

// Das Schriftkonzept steht in index.css: zwei Stärken, feste Größen, keine Großbuchstaben. Kräftiger ist nur das Logo.
const LOGO = ["components/Header.tsx", "components/Footer.tsx"];

test("Schrift folgt dem Konzept aus index.css", () => {
  assert.ok(used.size > 50);
  for (const file of used) {
    const name = relative(SRC, file);
    const text = readFileSync(file, "utf8");
    const heavy = text.match(/\bfont-(semibold|bold|extrabold|black)\b/g) ?? [];
    assert.ok(heavy.length <= (LOGO.includes(name) ? 1 : 0), `${name}: ${heavy.join(", ")}`);
    if (!name.startsWith("components/ui/")) {
      assert.deepEqual(text.match(/\btext-\[[\d.]+(rem|px)\]|\b(uppercase|tracking-\w+|text-[5-9]xl)\b/g) ?? [], [], name);
    }
  }
});
