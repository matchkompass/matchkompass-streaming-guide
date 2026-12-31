import assert from "node:assert/strict";
import { test } from "node:test";
import type { Club } from "../src/hooks/useClubs.ts";
import { clubCode } from "../src/lib/clubColors.ts";
import { byShortName, pickClubs, searchClubs, shortName } from "../src/lib/clubs.ts";

// Die 18 Vereine der Bundesliga 2026/27
const BUNDESLIGA = Object.entries({
  "1-fc-köln": "1. FC Köln", "1-fc-union-berlin": "1. FC Union Berlin", "1-fsv-mainz-05": "1. FSV Mainz 05", "bayer-04-leverkusen": "Bayer 04 Leverkusen",
  "borussia-dortmund": "Borussia Dortmund", "borussia-mönchengladbach": "Borussia Mönchengladbach", "eintracht-frankfurt": "Eintracht Frankfurt",
  "fc-augsburg": "FC Augsburg", "fc-bayern-münchen": "FC Bayern München", "fc-schalke-04": "FC Schalke 04", "hamburger-sv": "Hamburger SV",
  "rb-leipzig": "RB Leipzig", "sc-freiburg": "SC Freiburg", "sc-paderborn-07": "SC Paderborn 07", "sv-elversberg": "SV Elversberg",
  "sv-werder-bremen": "SV Werder Bremen", "tsg-1899-hoffenheim": "TSG 1899 Hoffenheim", "vfb-stuttgart": "VfB Stuttgart",
}).map(([slug, name]) => ({ slug, name }) as Club);

test("Vereine stehen unter ihrem Rufnamen, nicht unter der Vereinsform", () => {
  assert.deepEqual(byShortName(BUNDESLIGA).map(shortName), [
    "Augsburg", "Bayern", "Bremen", "Dortmund", "Elversberg", "Frankfurt", "Freiburg", "Gladbach", "Hamburg", "Hoffenheim",
    "Köln", "Leipzig", "Leverkusen", "Mainz", "Paderborn", "Schalke", "Stuttgart", "Union Berlin",
  ]);
  assert.equal(shortName({ slug: "neu", name: "FC 1900" } as Club), "FC 1900");
});

test("Kein Kürzel kommt in der Bundesliga doppelt vor", () => {
  assert.equal(new Set(BUNDESLIGA.map(({ slug }) => clubCode(slug ?? ""))).size, 18);
});

test("Die Suche findet, was auf den Kacheln steht", () => {
  const clubs = Object.entries({
    "inter-milan": "Inter Milan", "manchester-city": "Manchester City", "rc-strasbourg": "RC Strasbourg", "fc-bayern-münchen": "FC Bayern München",
  }).map(([slug, name]) => ({ slug, name }) as Club);
  const found = (query: string) => searchClubs(clubs, query).map(({ slug }) => slug);
  for (const club of clubs) assert.deepEqual(found(shortName(club)), [club.slug]);
  assert.deepEqual(found("inter milan"), ["inter-milan"]);
  assert.deepEqual(found("strassburg"), ["rc-strasbourg"]);
  assert.deepEqual(found("muenchen"), ["fc-bayern-münchen"]);
});

test("Schnellwahl behält die Reihenfolge und überspringt, was in den Daten fehlt", () => {
  const clubs = [{ slug: "b" }, { slug: "a" }] as Club[];
  assert.deepEqual(pickClubs(clubs, ["a", "fehlt", "b"]).map(({ slug }) => slug), ["a", "b"]);
});
