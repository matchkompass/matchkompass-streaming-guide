import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { describePackage, recommend, type Billing, type Combination, type LeagueInfo, type Package } from "../src/lib/wizard.ts";

type Row = Package & { name: string; [column: string]: unknown };
type Data = { streaming: Row[]; leagues: LeagueInfo[] };

// Datenstand vor den SQL-Dateien aus matchstream-datenpflege
const before: Data = JSON.parse(readFileSync(new URL("./daten-2026-12-30.json", import.meta.url), "utf8"));

const change = (data: Data, rows: Record<number, object>, totals: Record<string, number> = {}): Data => ({
  streaming: data.streaming.map(row => ({ ...row, ...rows[row.streamer_id] })),
  leagues: data.leagues.map(l => ({ ...l, "number of games": totals[l.league_slug] ?? l["number of games"] })),
});

// 01_saison-2026-27.sql
const SKY = { bundesliga: 227, second_bundesliga: 306 };
const DAZN = { bundesliga: 79, champions_league: 186, ligue_1: 306 };
const season = change(before, {
  2: DAZN, 3: { champions_league: 17 }, 4: { ...DAZN, ...SKY, bundesliga: 306 }, 5: { ...DAZN, sueper_lig: 306 },
  6: { ...DAZN, ...SKY, bundesliga: 306, sueper_lig: 306, copa_del_rey: 61 }, 7: SKY, 8: { yearly_price: "19,99€", ligue_1: 306 },
  9: SKY, 10: { champions_league: 17 }, 11: SKY, 13: { sueper_lig: 306 }, 14: SKY,
}, { bundesliga: 306, second_bundesliga: 306, ligue_1: 306, sueper_lig: 306, champions_league: 203 });

// 04_preise.sql
const prices = change(season, {
  1: { yearly_price: "25,00€" },
  4: { monthly_price: "65,00€", yearly_price: "65,00€" }, 5: { monthly_price: "56,99€", yearly_price: "47,99€" },
  6: { monthly_price: "99,99€", yearly_price: "74,99€" }, 14: { monthly_price: "56,99€", yearly_price: "39,99€" },
  18: { monthly_price: "9,99€" }, 21: { yearly_price: "11,00€" },
});

const BAYERN = ["bundesliga", "dfb_pokal", "champions_league"];
const run = (data: Data, selected: string[], billing: Billing = "monthly") => recommend(data.streaming, data.leagues, selected, billing);
const short = (c: Combination<Row>) => [c.packages.map(p => p.name).sort().join(" + "), c.covered, c.price];
const only = (data: Data, ids: number[]): Data => ({ ...data, streaming: data.streaming.filter(p => ids.includes(p.streamer_id)) });

test("Sky- und DAZN-Paket ergeben zusammen die ganze Bundesliga, vor und nach dem SQL", () => {
  for (const [data, total] of [[before, 308], [season, 306]] as const) {
    const [best] = run(only(data, [2, 11]), ["bundesliga"]).options;
    assert.deepEqual([best.covered, best.total, best.packages.length], [total, total, 2]);
  }
});

test("Referenzwerte für Bayern aus dem Wizard-Plan", () => {
  assert.equal(run(season, BAYERN).options[0].total, 572);
  const three = run(only(season, [2, 3, 11]), BAYERN).options;
  assert.deepEqual(three.map(short), [
    ["DAZN Unlimited + Prime Video Sport + WOW Live-Sport", 572, 98.97],
    ["DAZN Unlimited + WOW Live-Sport", 555, 89.98],
    ["WOW Live-Sport", 290, 44.99],
  ]);
  assert.deepEqual(run(only(season, [2, 3, 11]), BAYERN, "yearly").options.map(c => c.price), [72.47, 64.98, 29.99]);
});

test("Bayern mit geprüften Preisen", () => {
  assert.deepEqual(run(prices, BAYERN).options.map(short), [
    ["DAZN Unlimited + Prime Video Sport + WOW Live-Sport", 572, 98.97],
    ["DAZN Unlimited + WOW Live-Sport", 555, 89.98],
    ["WOW Live-Sport", 290, 44.99],
  ]);
  assert.deepEqual(run(prices, BAYERN, "yearly").options.map(short), [
    ["DAZN Unlimited + Prime Video Sport + WOW Live-Sport", 572, 72.47],
    ["DAZN Unlimited + WOW Live-Sport", 555, 64.98],
    ["WOW Live-Sport", 290, 29.99],
  ]);
});

test("Dasselbe Rechtepaket zählt nur einmal", () => {
  const { options } = run(only(season, [2, 5]), ["bundesliga"]);
  assert.deepEqual(options.map(short), [["DAZN Unlimited", 79, 44.99]]);
});

test("Sky und MegaSport nur mit 12 Monaten Laufzeit, MegaSport nur samt Pflichttarif", () => {
  const monthly = run(prices, BAYERN);
  assert.ok(monthly.singles.every(c => ![1, 4, 7, 9].includes(c.packages[0].streamer_id)));
  assert.deepEqual(monthly.yearlyOnly.map(p => p.streamer_id), [1, 4, 7, 9]);
  const mega = run(prices, BAYERN, "yearly").singles.find(c => c.packages[0].streamer_id === 4);
  assert.deepEqual([mega?.price, mega?.covered, mega?.packages.map(p => p.streamer_id)], [76, 555, [4, 21]]);
});

test("Europa League zählt nicht in die Spielzahl, muss aber dabei sein", () => {
  const [best] = run(prices, ["bundesliga", "europa_league"]).options;
  assert.deepEqual([best.covered, best.total], [306, 306]);
  assert.ok(best.packages.some(p => p.streamer_id === 18));
  assert.equal(best.leagues.find(l => l.slug === "europa_league")?.partial, true);
  const [single] = run(prices, ["europa_league"]).options;
  assert.deepEqual([single.total, single.price], [0, 9.99]);
});

test("Wettbewerb ohne Anbieter verhindert die volle Abdeckung nicht und wird gemeldet", () => {
  const { options, unavailable } = run(prices, ["premier_league", "efl_cup"]);
  assert.deepEqual(unavailable, ["efl_cup"]);
  assert.deepEqual([options[0].covered, options[0].total], [380, 380]);
});

test("Klub-WM findet in dieser Saison nicht statt", () => {
  assert.deepEqual(run(before, ["club_world_cup"]), { options: [], singles: [], unavailable: [], yearlyOnly: [] });
});

test("Unbekannte Anbieter und fehlende Preise verfälschen nichts", () => {
  const extra: Data = { ...season, streaming: [...season.streaming,
    { streamer_id: 99, name: "Neu", monthly_price: "1,00€", bundesliga: 100 },
    { streamer_id: 98, name: "Ohne Preis", monthly_price: null, bundesliga: 306 }] };
  const { options, singles } = run(extra, ["bundesliga"]);
  assert.equal(options[0].covered, 306);
  assert.ok(options.every(c => c.packages.every(p => p.streamer_id !== 98)));
  assert.equal(singles.find(c => c.packages[0].streamer_id === 99)?.covered, 100);
});

test("Ohne Auswahl keine Empfehlung", () => {
  assert.deepEqual(run(season, []).options, []);
});

test("Alles ausgewählt: jede Stufe ist billiger als die davor, Rechnung bleibt schnell", () => {
  const start = performance.now();
  const { options } = run(prices, prices.leagues.map(l => l.league_slug));
  const ms = performance.now() - start;
  for (let i = 1; i < options.length; i++) assert.ok(options[i].price < options[i - 1].price);
  assert.ok(ms < 500, `${Math.round(ms)} ms`);
  console.log(`alle Wettbewerbe: ${Math.round(ms)} ms`, options.map(short));
});

test("Bei gleichem Preis entscheidet nicht die Reihenfolge der Datenbank", () => {
  const reversed: Data = { ...prices, streaming: [...prices.streaming].reverse() };
  const slugs = ["bundesliga", "champions_league", "dfb_pokal"];
  assert.deepEqual(run(reversed, slugs).options.map(short), run(prices, slugs).options.map(short));
  assert.match(String(short(run(reversed, slugs).options[0])[0]), /Prime Video Sport/);
});

const details = (id: number, data: Data = prices) =>
  describePackage(data.streaming.find(p => p.streamer_id === id)!, data.streaming, data.leagues);

test("Einzelnes Abo: Sky gibt es nur mit 12 Monaten Laufzeit", () => {
  const sky = details(1);
  assert.deepEqual([sky.monthly, sky.yearly], [null, 25]);
});

test("Einzelnes Abo: MegaSport nennt den Pflichttarif und rechnet ihn ein", () => {
  const mega = details(4);
  assert.equal(mega.required?.streamer_id, 21);
  assert.deepEqual([mega.monthly, mega.yearly], [null, 76]);
});

test("Einzelnes Abo: Teilabdeckung, ausgewählte Spiele und Klub-WM wie im Rechner", () => {
  const dazn = details(2);
  assert.deepEqual([dazn.monthly, dazn.yearly], [44.99, 34.99]);
  assert.equal(dazn.leagues.find(l => l.slug === "bundesliga")?.covered, 79);
  assert.ok(!dazn.leagues.some(l => l.slug === "club_world_cup"));
  assert.ok(details(18).leagues.every(l => l.partial));
  // Gleicher Preis bei beiden Laufzeiten: kein eigener Jahrespreis
  assert.equal(details(12).yearly, null);
});

const withOwned = (selected: string[], billing: Billing, owned: number[]) => recommend(prices.streaming, prices.leagues, selected, billing, owned);

test("Vorhandene Abos kosten nichts extra", () => {
  assert.deepEqual(withOwned(BAYERN, "monthly", [2]).options.map(short)[0], ["DAZN Unlimited + Prime Video Sport + WOW Live-Sport", 572, 53.98]);
  assert.deepEqual(withOwned(BAYERN, "monthly", [2, 3, 11]).options.map(short), [["DAZN Unlimited + Prime Video Sport + WOW Live-Sport", 572, 0]]);
  // Ein Abo, das zur Auswahl nichts beiträgt, taucht nicht auf
  assert.deepEqual(withOwned(BAYERN, "monthly", [20]).options.map(short), run(prices, BAYERN).options.map(short));
});

test("Vorhandenes Sky-Abo zählt auch bei monatlich kündbar, MegaSport samt Pflichttarif", () => {
  const sky = withOwned(["bundesliga"], "monthly", [7]).options[0];
  assert.deepEqual(short(sky), ["DAZN Unlimited + Sky Bundesliga", 306, 44.99]);
  const mega = withOwned(["bundesliga"], "monthly", [4]);
  assert.equal(mega.options[0].price, 0);
  assert.ok(!mega.yearlyOnly.some(p => p.streamer_id === 4));
});
