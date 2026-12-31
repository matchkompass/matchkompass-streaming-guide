import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { ADSENSE_ID, ADSENSE_SLOTS } from "../src/lib/adsense.ts";

const privacy = readFileSync("src/pages/Datenschutz.tsx", "utf8");

test("Google-Anzeigen und Datenschutztext passen zusammen", () => {
  if (!ADSENSE_ID) {
    assert.deepEqual(ADSENSE_SLOTS, {});
    return;
  }
  assert.match(ADSENSE_ID, /^ca-pub-\d{16}$/);
  assert.ok(privacy.includes("AdSense"), "Datenschutztext nennt AdSense nicht");
  assert.ok(!privacy.includes("setzt keine Cookies"), "Datenschutztext verspricht noch, dass es keine Cookies gibt");
  assert.ok(existsSync("public/ads.txt"), "public/ads.txt fehlt");
  assert.ok(readFileSync("public/ads.txt", "utf8").includes(ADSENSE_ID.replace("ca-", "")), "ads.txt nennt eine andere Kennung");
});
