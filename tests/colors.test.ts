import assert from "node:assert/strict";
import { test } from "node:test";
import { PALETTE, clubCode, clubColors, contrast, knownClubSlugs } from "../src/lib/clubColors.ts";
import { PROVIDER_COLORS } from "../src/lib/providerColor.ts";

test("Anbieterfarben sind auf Weiß lesbar", () => {
  for (const [name, color] of Object.entries(PROVIDER_COLORS)) assert.ok(contrast(color, "#ffffff") >= 4.5, name);
});

test("Jedes Kürzel ist auf Weiß lesbar, der Rand hat eine andere Farbe", () => {
  for (const slug of knownClubSlugs) {
    const [text, edge] = clubColors(slug);
    assert.ok(Object.values(PALETTE).includes(text), slug);
    assert.ok(contrast(text, "#ffffff") >= 4.5, `Kürzel von ${slug} ist nicht lesbar`);
    assert.notEqual(edge, text, slug);
    assert.notEqual(edge, PALETTE.w, `Rand von ${slug} ist unsichtbar`);
    assert.match(clubCode(slug), /^[A-Z0-9]{2,3}$/, slug);
  }
  assert.deepEqual(clubColors("borussia-dortmund"), [PALETTE.k, PALETTE.y]);
  assert.deepEqual(clubColors("fc-bayern-münchen"), [PALETTE.r, PALETTE.n]);
  assert.deepEqual(clubColors("vfb-stuttgart"), [PALETTE.k, PALETTE.r]);
  assert.deepEqual(clubColors("manchester-city"), [PALETTE.k, PALETTE.h]);
  assert.notEqual(clubColors("unbekannt")[0], clubColors("unbekannt")[1]);
});
