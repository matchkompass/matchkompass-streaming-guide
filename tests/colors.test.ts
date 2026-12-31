import assert from "node:assert/strict";
import { test } from "node:test";
import { PALETTE, clubColors, contrast, knownClubSlugs } from "../src/lib/clubColors.ts";
import { PROVIDER_COLORS } from "../src/lib/providerColor.ts";

test("Anbieterfarben sind auf Weiß lesbar", () => {
  for (const [name, color] of Object.entries(PROVIDER_COLORS)) assert.ok(contrast(color, "#ffffff") >= 4.5, name);
});

test("Jeder Verein hat zwei verschiedene Farben aus der Palette", () => {
  for (const slug of knownClubSlugs) {
    const [first, second] = clubColors(slug);
    assert.ok(Object.values(PALETTE).includes(first) && Object.values(PALETTE).includes(second), slug);
    assert.notEqual(first, second, slug);
  }
  assert.deepEqual(clubColors("borussia-dortmund"), [PALETTE.y, PALETTE.k]);
  assert.deepEqual(clubColors("fc-bayern-münchen"), [PALETTE.r, PALETTE.w]);
  assert.equal(new Set(clubColors("unbekannt")).size, 2);
});
