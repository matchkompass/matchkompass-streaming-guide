import { parsePrice } from "./format.ts";

// ---------------------------------------------------------------------------
// Je Saison prüfen (Stand 2026/27). Die Zahlen nach den Wettbewerben sind streamer_id.
// ---------------------------------------------------------------------------

// Wettbewerbe, deren Spiele auf mehrere Rechtepakete verteilt sind. Nur hier dürfen Spielzahlen
// addiert werden, und jedes Paket zählt einmal: DAZN und waipu.tv mit DAZN zeigen dieselben Spiele.
const RIGHTS: Record<string, Record<string, number[]>> = {
  bundesliga: { sky: [7, 9, 11, 14, 4, 6], dazn: [2, 5, 4, 6] },
  champions_league: { dazn: [2, 5, 4, 6], prime: [3, 10] },
};

// MagentaTV MegaSport ist eine Zusatzoption und setzt den Tarif MagentaTV Smart voraus
const REQUIRES: Record<number, number> = { 4: 21 };

// Nur mit 12 Monaten Laufzeit zu haben: Sky und MagentaTV MegaSport
export const YEARLY_ONLY = [1, 4, 7, 9];

// Hier nennt kein Anbieter eine feste Zahl von Spielen, deshalb ohne Prozentwert
export const PARTIAL_LEAGUES: Record<string, string> = {
  europa_league: "Europa League: RTL+ überträgt ausgewählte Spiele und eine Konferenz, auch Sky und WOW zeigen einzelne Spiele. Eine feste Zahl ist nicht bekannt.",
  conference_league: "Conference League: RTL+ überträgt ausgewählte Spiele, auch Sky und WOW zeigen einzelne Spiele. Eine feste Zahl ist nicht bekannt.",
};

// Der Rest dieser Spiele läuft ohne Abo
export const FREE_GAMES: Record<string, string> = {
  nations_league: "Nations League: Die Spiele mit Deutschland fehlen in den Abos. Sie laufen kostenlos bei ARD, ZDF und RTL.",
  em_qualifikation: "EM-Qualifikation: Die Spiele mit Deutschland fehlen in den Abos. Sie laufen kostenlos bei ARD, ZDF und RTL.",
};

// Das nächste Turnier ist 2029
const OFF_SEASON = ["club_world_cup"];

// ---------------------------------------------------------------------------

export type Billing = "monthly" | "yearly";

export interface Package {
  streamer_id: number;
  monthly_price?: string | null;
  yearly_price?: string | null;
}

export interface LeagueInfo {
  league_slug: string;
  "number of games": number;
}

export interface LeagueCoverage<P> {
  slug: string;
  total: number;
  covered: number;
  partial: boolean;
  parts: { package: P; games: number }[];
}

export interface Combination<P> {
  packages: P[];
  price: number;
  leagues: LeagueCoverage<P>[];
  /** Spiele ohne die Wettbewerbe, zu denen es keine feste Zahl gibt */
  covered: number;
  total: number;
}

export interface Recommendation<P> {
  options: Combination<P>[];
  singles: Combination<P>[];
  /** Gewählte Wettbewerbe, die in den Daten kein Anbieter zeigt */
  unavailable: string[];
  /** Passende Pakete, die es nur mit 12 Monaten Laufzeit gibt */
  yearlyOnly: P[];
}

const MAX_OFFERS = 4;

const games = (pkg: Package, slug: string): number => Number((pkg as unknown as Record<string, unknown>)[slug]) || 0;

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

export const isInSeason = (slug: string) => !OFF_SEASON.includes(slug);

export const packagePrice = (pkg: Package, billing: Billing): number => {
  const monthly = parsePrice(pkg.monthly_price);
  const yearly = parsePrice(pkg.yearly_price);
  if (billing === "monthly") return monthly;
  return Math.min(...[monthly, yearly].filter(price => price > 0), Infinity);
};

/** Größe je Rechtepaket, abgelesen an den Anbietern, die nur dieses eine Paket haben */
const rightSizes = (slug: string, packages: Package[]): Record<string, number> => {
  const rights = Object.entries(RIGHTS[slug] ?? {});
  return Object.fromEntries(rights.map(([right, ids]) => {
    const exclusive = packages.filter(({ streamer_id: id }) =>
      ids.includes(id) && rights.every(([other, otherIds]) => other === right || !otherIds.includes(id)));
    return [right, Math.max(0, ...exclusive.map(pkg => games(pkg, slug)))];
  }));
};

const coverLeague = <P extends Package>(packages: P[], slug: string, sizes: Record<string, number>) => {
  const parts: { package: P; games: number }[] = [];
  const rights = RIGHTS[slug] ?? {};
  for (const right in rights) {
    const pkg = packages.find(p => rights[right].includes(p.streamer_id));
    if (!pkg || !sizes[right]) continue;
    const known = parts.find(part => part.package === pkg);
    if (known) known.games += sizes[right];
    else parts.push({ package: pkg, games: sizes[right] });
  }
  // Ohne Zuordnung zu einem Rechtepaket zählt nur der stärkste Anbieter
  let best = sum(parts.map(part => part.games));
  let result = parts;
  for (const pkg of packages) {
    if (games(pkg, slug) > best && !Object.values(rights).some(ids => ids.includes(pkg.streamer_id))) {
      best = games(pkg, slug);
      result = [{ package: pkg, games: best }];
    }
  }
  return result;
};

interface Measured { slug: string; total: number; sizes: Record<string, number> }

const measure = (leagues: LeagueInfo[], packages: Package[]): Measured[] =>
  leagues.map(l => ({ slug: l.league_slug, total: l["number of games"], sizes: rightSizes(l.league_slug, packages) }));

const coverAll = <P extends Package>(pkgs: P[], chosen: Measured[]): LeagueCoverage<P>[] => chosen.map(({ slug, total, sizes }) => {
  const parts = coverLeague(pkgs, slug, sizes);
  return { slug, total, parts, partial: slug in PARTIAL_LEAGUES, covered: Math.min(total, sum(parts.map(p => p.games))) };
});

const isPlayed = (l: LeagueInfo) => isInSeason(l.league_slug) && l["number of games"] > 0;

const requiredFor = <P extends Package>(pkg: P, packages: P[]) => packages.find(p => p.streamer_id === REQUIRES[pkg.streamer_id]);

/** Schon vorhanden? Wer ein Abo mit Pflichttarif hat, hat auch den Pflichttarif. */
export const isOwned = ({ streamer_id: id }: Package, owned: number[]) => owned.some(own => own === id || REQUIRES[own] === id);

export interface PackageDetails<P> {
  /** Tarif, den man zusätzlich braucht. Er steckt in beiden Preisen. */
  required?: P;
  /** null: so nicht zu haben, bei yearly auch: kein eigener Preis bekannt */
  monthly: number | null;
  yearly: number | null;
  leagues: LeagueCoverage<P>[];
}

/** Ein Abo für sich, nach denselben Regeln wie in der Empfehlung */
export const describePackage = <P extends Package>(pkg: P, packages: P[], leagues: LeagueInfo[]): PackageDetails<P> => {
  const required = requiredFor(pkg, packages);
  const price = (billing: Billing) => {
    const cents = (required ? [pkg, required] : [pkg]).map(p => Math.round(packagePrice(p, billing) * 100));
    return cents.every(c => c > 0 && Number.isFinite(c)) ? sum(cents) / 100 : null;
  };
  const yearlyOnly = YEARLY_ONLY.includes(pkg.streamer_id);
  const monthly = yearlyOnly ? null : price("monthly");
  const yearly = price("yearly");
  return {
    required,
    monthly,
    yearly: monthly !== null && yearly !== null && yearly >= monthly ? null : yearly,
    leagues: coverAll([pkg], measure(leagues.filter(isPlayed), packages)).filter(l => l.covered > 0),
  };
};

export const recommend = <P extends Package>(
  available: P[],
  leagues: LeagueInfo[],
  selected: string[],
  billing: Billing,
  /** streamer_id der Abos, die schon da sind. Sie kosten nichts extra. */
  owned: number[] = [],
): Recommendation<P> => {
  const has = (pkg: Package) => isOwned(pkg, owned);
  // Feste Reihenfolge, damit bei gleichem Preis nicht die Sortierung der Datenbank entscheidet
  const packages = [...available].sort((a, b) => a.streamer_id - b.streamer_id);
  const wanted = leagues.filter(l => selected.includes(l.league_slug) && isPlayed(l));
  const chosen = measure(wanted.filter(l => packages.some(pkg => games(pkg, l.league_slug) > 0)), packages);
  const cover = (pkgs: P[]) => coverAll(pkgs, chosen);

  const describe = (pkgs: P[], cents: number): Combination<P> => {
    const result = cover(pkgs);
    const counted = result.filter(l => !l.partial);
    // Wer die meisten Spiele beiträgt, steht vorn
    const share = (pkg: P) => sum(result.flatMap(l => l.parts).filter(part => part.package === pkg).map(part => part.games));
    return {
      packages: [...pkgs].sort((a, b) => share(b) - share(a)),
      price: cents / 100,
      leagues: result,
      covered: sum(counted.map(l => l.covered)),
      total: sum(counted.map(l => l.total)),
    };
  };

  // Ein Angebot ist das, was man buchen muss, also samt Pflichttarif
  const bookable = packages
    .map(pkg => {
      const required = requiredFor(pkg, packages);
      const pkgs = required ? [pkg, required] : [pkg];
      const prices = pkgs.filter(p => !has(p)).map(p => Math.round(packagePrice(p, billing) * 100));
      return { pkgs, cents: sum(prices), priced: prices.every(price => price > 0 && Number.isFinite(price)) };
    })
    .filter(offer => offer.priced && sum(cover(offer.pkgs).map(l => l.covered)) > 0);
  const offers = bookable.filter(({ pkgs }) => billing === "yearly" || !YEARLY_ONLY.includes(pkgs[0].streamer_id) || has(pkgs[0]));

  // Alle Kombinationen durchrechnen: bei rund 20 Paketen und höchstens 4 Abos sind das wenige Tausend
  const combos: { pkgs: P[]; cents: number; count: number; weight: number }[] = [];
  const build = (start: number, pkgs: P[], cents: number, count: number) => {
    if (count) combos.push({ pkgs, cents, count, weight: sum(cover(pkgs).map(l => l.covered)) });
    if (count === MAX_OFFERS) return;
    for (let i = start; i < offers.length; i++) {
      build(i + 1, [...pkgs, ...offers[i].pkgs], cents + offers[i].cents, count + 1);
    }
  };
  build(0, [], 0, 0);

  const all = sum(chosen.map(l => l.total));
  const reachable = Math.max(0, ...combos.map(c => c.weight));
  const options: Combination<P>[] = [];
  let limit = Infinity;
  // Höchste Abdeckung, fast alles, mindestens die Hälfte. Die nächste Stufe lohnt nur, wenn sie weniger kostet.
  for (const minimum of [reachable, all * 0.9, all * 0.5]) {
    const [best] = combos
      .filter(c => c.weight >= minimum && c.cents < limit)
      .sort((a, b) => a.cents - b.cents || b.weight - a.weight || a.count - b.count);
    if (!best) continue;
    options.push(describe(best.pkgs, best.cents));
    limit = best.cents;
  }

  return {
    options,
    singles: offers
      .map(offer => describe(offer.pkgs, offer.cents))
      .sort((a, b) => sum(b.leagues.map(l => l.covered)) - sum(a.leagues.map(l => l.covered)) || a.price - b.price),
    unavailable: wanted.filter(l => !chosen.some(c => c.slug === l.league_slug)).map(l => l.league_slug),
    yearlyOnly: bookable.filter(offer => !offers.includes(offer)).map(offer => offer.pkgs[0]),
  };
};
