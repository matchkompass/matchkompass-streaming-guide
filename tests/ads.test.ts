import assert from "node:assert/strict";
import { test } from "node:test";
import { AD_COLUMNS, runningAds, type Ad } from "../src/lib/ads.ts";

const ad = (values: Partial<Ad>): Ad => ({
  id: 1, placement: "startseite", kind: "extern", advertiser: "Testkunde", headline: "Test", text: null, button: "Ansehen", url: "https://example.com",
  image_desktop: null, image_mobile: null, image_alt: null, start_date: "2027-01-10", end_date: "2027-01-20", rank: 1, ...values,
});

test("Eine Anzeige läuft vom ersten bis zum letzten Tag, beide eingeschlossen", () => {
  const running = (day: string) => runningAds([ad({})], "startseite", day)[0]?.id;
  assert.equal(running("2027-01-09"), undefined);
  assert.equal(running("2027-01-10"), 1);
  assert.equal(running("2027-01-20"), 1);
  assert.equal(running("2027-01-21"), undefined);
});

test("Jede Anzeige bleibt auf ihrem Platz, die kleinste Zahl bei rank gewinnt", () => {
  const ads = [ad({ id: 3, rank: 2 }), ad({ id: 4 }), ad({ id: 2 }), ad({ id: 5, placement: "verein", rank: 0 })];
  const ids = (placement: Ad["placement"]) => runningAds(ads, placement, "2027-01-15").map(({ id }) => id);
  assert.deepEqual(ids("startseite"), [2, 4, 3]);
  assert.deepEqual(ids("verein"), [5]);
  assert.deepEqual(ids("vergleich"), []);
});

test("Die interne Notiz wird nie abgefragt", () => {
  assert.ok(!/\b(note|active)\b/.test(AD_COLUMNS));
});
