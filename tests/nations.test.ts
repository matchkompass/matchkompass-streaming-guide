import assert from "node:assert/strict";
import { test } from "node:test";
import type { Club } from "../src/hooks/useClubs.ts";
import { allFree, FREE_TV, isNation, NATIONS, nationsOf, paidTeams } from "../src/lib/nations.ts";

const club = (slug: string) => ({ slug, name: slug }) as Club;
const slugs = (clubs: Club[]) => clubs.map(c => c.slug);

test("Deutschland allein: Es geht um die Spiele der anderen Teams", () => {
  assert.equal(allFree([club("deutschland")]), true);
  assert.deepEqual(slugs(paidTeams([club("deutschland")])), ["deutschland"]);
});

test("Deutschland neben einem Verein bringt kein weiteres Abo mit", () => {
  const both = [club("deutschland"), club("1-fc-kaiserslautern")];
  assert.equal(allFree(both), false);
  assert.deepEqual(slugs(paidTeams(both)), ["1-fc-kaiserslautern"]);
});

test("Deutschland Frauen und andere Nationalteams zählen mit", () => {
  assert.deepEqual(slugs(paidTeams([club("deutschland"), club("deutschland-frauen"), club("österreich")])), ["deutschland-frauen", "österreich"]);
  assert.equal(allFree([]), false);
});

test("Nationalteams: die deutschen zuerst, Vereine nicht dabei", () => {
  assert.deepEqual(slugs(nationsOf([club("belgien"), club("sc-freiburg"), club("deutschland-frauen"), club("deutschland")])), ["deutschland", "deutschland-frauen", "belgien"]);
  assert.equal(isNation(club("real-madrid")), false);
  assert.ok(Object.keys(FREE_TV).every(slug => slug in NATIONS));
});
