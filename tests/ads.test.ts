import assert from "node:assert/strict";
import { test } from "node:test";
import { AD_COLUMNS, currentAd, type Ad } from "../src/lib/ads.ts";

const ad = (values: Partial<Ad>): Ad => ({
  id: 1, placement: "startseite", kind: "extern", advertiser: "Testkunde", headline: "Test", text: null, button: "Ansehen", url: "https://example.com",
  image_desktop: null, image_mobile: null, image_alt: null, start_date: "2027-01-10", end_date: "2027-01-20", rank: 1, ...values,
});

test("Eine Anzeige läuft vom ersten bis zum letzten Tag, beide eingeschlossen", () => {
  const running = (day: string) => currentAd([ad({})], "startseite", day)?.id;
  assert.equal(running("2027-01-09"), undefined);
  assert.equal(running("2027-01-10"), 1);
  assert.equal(running("2027-01-20"), 1);
  assert.equal(running("2027-01-21"), undefined);
});

test("Jede Anzeige bleibt auf ihrem Platz, die kleinste Zahl bei rank gewinnt", () => {
  const ads = [ad({ id: 3, rank: 2 }), ad({ id: 4 }), ad({ id: 2 }), ad({ id: 5, placement: "verein", rank: 0 })];
  assert.equal(currentAd(ads, "startseite", "2027-01-15")?.id, 2);
  assert.equal(currentAd(ads, "verein", "2027-01-15")?.id, 5);
  assert.equal(currentAd(ads, "vergleich", "2027-01-15"), undefined);
});

test("Die interne Notiz wird nie abgefragt", () => {
  assert.ok(!/\b(note|active)\b/.test(AD_COLUMNS));
});
