import { describePackage, isInSeason, packagePrice, PARTIAL_LEAGUES, recommend, type Billing, type Combination, type LeagueCoverage, type LeagueInfo, type Package } from "./wizard.ts";

// Reihenfolge ohne Auswahl: Wer von diesen Wettbewerben am meisten zeigt, steht vorn
const TOP_LEAGUES = ["bundesliga", "premier_league", "la_liga", "serie_a", "ligue_1", "champions_league", "europa_league"];

const games = (pkg: Package, slug: string) => Number((pkg as unknown as Record<string, unknown>)[slug]) || 0;

/** Was ein Abo von einem Wettbewerb zeigt */
export const leagueCoverage = <P extends Package>(pkg: P, league: LeagueInfo): LeagueCoverage<P> => {
  const { league_slug: slug, "number of games": total } = league;
  const covered = isInSeason(slug) ? Math.min(games(pkg, slug), total) : 0;
  return { slug, total, covered, partial: slug in PARTIAL_LEAGUES, parts: covered ? [{ package: pkg, games: covered }] : [] };
};

/** Tarif, den man für dieses Abo zusätzlich braucht */
export const requiredPackage = <P extends Package>(pkg: P, packages: P[]) => describePackage(pkg, packages, []).required;

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

/** Ein Abo, gemessen an den gewählten Wettbewerben */
export const measurePackage = <P extends Package>(pkg: P, packages: P[], leagues: LeagueInfo[], selected: string[]): Combination<P> => {
  const required = requiredPackage(pkg, packages);
  const chosen = leagues.filter(l => selected.includes(l.league_slug)).map(l => leagueCoverage(pkg, l));
  const counted = chosen.filter(l => !l.partial);
  return {
    packages: [pkg],
    price: packagePrice(pkg, "monthly") + (required ? packagePrice(required, "monthly") : 0),
    leagues: chosen,
    covered: sum(counted.map(l => l.covered)),
    total: sum(counted.map(l => l.total)),
  };
};

/**
 * Was ein gezeigtes Spiel kostet: 12 Monate zum günstigsten Monatspreis, samt Pflichttarif, geteilt durch die Spiele der Saison.
 * Wettbewerbe, von denen es nur ausgewählte Spiele gibt, haben keine feste Zahl und zählen nicht mit.
 */
export const costPerGame = <P extends Package>(pkg: P, packages: P[], leagues: LeagueInfo[], selected: string[]) => {
  const required = requiredPackage(pkg, packages);
  const year = 12 * (packagePrice(pkg, "yearly") + (required ? packagePrice(required, "yearly") : 0));
  const { covered } = measurePackage(pkg, packages, leagues, selected.length > 0 ? selected : leagues.map(l => l.league_slug));
  return covered > 0 && Number.isFinite(year) ? { value: year / covered, year, games: covered } : null;
};

/** Mit Auswahl: jedes Abo, das davon etwas zeigt, das mit den meisten Spielen zuerst, bei Gleichstand das günstigere. */
export const sortPackages = <P extends Package>(shown: P[], packages: P[], leagues: LeagueInfo[], selected: string[]): P[] => {
  if (selected.length === 0) {
    const score = (pkg: P) => sum(TOP_LEAGUES.map(slug => games(pkg, slug)));
    const price = (pkg: P) => measurePackage(pkg, packages, leagues, []).price;
    return [...shown].sort((a, b) => score(b) - score(a) || price(a) - price(b));
  }
  const partial = (c: Combination<P>) => c.leagues.filter(l => l.partial && l.covered > 0).length;
  return shown
    .map(pkg => measurePackage(pkg, packages, leagues, selected))
    .filter(c => c.leagues.some(l => l.covered > 0))
    .sort((a, b) => b.covered - a.covered || partial(b) - partial(a) || a.price - b.price)
    .map(c => c.packages[0]);
};

/** Günstigster Weg zur Auswahl, einmal monatlich kündbar und einmal mit 12 Monaten Laufzeit */
export const cheapest = <P extends Package>(packages: P[], leagues: LeagueInfo[], selected: string[]) =>
  ([["monthly", "monatlich kündbar"], ["yearly", "bei 12 Monaten Laufzeit"]] as [Billing, string][]).flatMap(([billing, term]) => {
    const [option] = recommend(packages, leagues, selected, billing).options;
    return option ? [{ billing, term, option }] : [];
  });
