import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { costPerGame, leagueCoverage, requiredPackage, sortPackages } from "../src/lib/comparison.ts";
import { describePackage, isInSeason, recommend, type LeagueInfo, type Package } from "../src/lib/wizard.ts";

type Row = Package & { name: string; [column: string]: unknown };
const { streaming, leagues }: { streaming: Row[]; leagues: LeagueInfo[] } =
  JSON.parse(readFileSync(new URL("./daten-2026-12-30.json", import.meta.url), "utf8"));

const BAYERN = ["bundesliga", "dfb_pokal", "champions_league"];
const names = (rows: Row[]) => rows.map(p => p.name);
const played = leagues.filter(l => isInSeason(l.league_slug));

test("Jedes empfohlene Abo bleibt im Vergleich sichtbar, für alle Paare von Wettbewerben", () => {
  for (const a of played) for (const b of played) {
    const selected = [...new Set([a.league_slug, b.league_slug])];
    const shown = sortPackages(streaming, streaming, leagues, selected);
    const best = recommend(streaming, leagues, selected, "yearly").options[0];
    for (const pkg of best?.packages ?? []) {
      // Ein Pflichttarif zeigt selbst nichts und steht beim Abo, das ihn braucht
      const needed = shown.some(p => requiredPackage(p, streaming) === pkg);
      assert.ok(needed || shown.includes(pkg), `${pkg.name} fehlt bei ${selected}`);
    }
  }
});

test("Für Bayern stehen auch Abos da, die nur einen Teil der Wettbewerbe zeigen", () => {
  const shown = names(sortPackages(streaming, streaming, leagues, BAYERN));
  for (const name of ["WOW Live-Sport", "DAZN Unlimited", "Prime Video Sport", "Sky Bundesliga"]) assert.ok(shown.includes(name), name);
  assert.ok(!shown.includes("Digiturk Fußball + Family"));
});

test("Mit Auswahl zählt die Zahl der Spiele, bei Gleichstand der Preis", () => {
  const shown = sortPackages(streaming, streaming, leagues, ["bundesliga"]);
  const values = shown.map(p => leagueCoverage(p, leagues.find(l => l.league_slug === "bundesliga")!).covered);
  assert.deepEqual(values, [...values].sort((a, b) => b - a));
});

test("Vergleich und Abo-Seiten nennen je Wettbewerb dieselbe Zahl", () => {
  for (const pkg of streaming) for (const league of describePackage(pkg, streaming, leagues).leagues) {
    const cell = leagueCoverage(pkg, leagues.find(l => l.league_slug === league.slug)!);
    assert.equal(cell.covered, league.covered, `${pkg.name}: ${league.slug}`);
  }
});

test("Ohne Auswahl bleiben alle Abos stehen", () => {
  assert.equal(sortPackages(streaming, streaming, leagues, []).length, streaming.length);
});

test("Kosten pro Spiel rechnen mit 12 Monaten, Pflichttarif und nur festen Spielzahlen", () => {
  const by = (name: string) => streaming.find(p => p.name === name)!;
  const cost = (name: string, selected: string[]) => costPerGame(by(name), streaming, leagues, selected);
  const cents = (price: unknown) => Math.round(Number(String(price).replace(/[^\d,]/g, "").replace(",", ".")) * 100);
  const lowest = (p: Row) => Math.min(...[cents(p.monthly_price), cents(p.yearly_price)].filter(c => c > 0));

  const wow = cost("WOW Live-Sport", ["bundesliga"])!;
  assert.equal(Math.round(wow.year * 100), 12 * lowest(by("WOW Live-Sport")));
  assert.equal(wow.games, by("WOW Live-Sport").bundesliga);
  assert.ok(Math.abs(wow.value - wow.year / wow.games) < 1e-9);

  // MegaSport gibt es nur zusammen mit MagentaTV Smart
  assert.equal(Math.round(cost("MagentaTV MegaSport", ["bundesliga"])!.year * 100), 12 * (lowest(by("MagentaTV MegaSport")) + lowest(by("MagentaTV Smart"))));

  // Nur ausgewählte Spiele: keine Zahl statt einer falschen
  assert.equal(cost("RTL+ Premium", ["europa_league"]), null);
  assert.equal(cost("WOW Live-Sport", ["mls"]), null);
});
