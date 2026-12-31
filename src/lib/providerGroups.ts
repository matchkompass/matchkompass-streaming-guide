import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { formatEuro } from "@/lib/format";
import { describePackage, type LeagueCoverage, type PackageDetails } from "@/lib/wizard";

export interface ProviderGroup {
  name: string;
  items: { pkg: StreamingProviderEnhanced; details: PackageDetails<StreamingProviderEnhanced> }[];
}

const games = (coverage: LeagueCoverage<unknown>[], slug?: string) =>
  coverage.filter(l => !slug || l.slug === slug).reduce((sum, l) => sum + l.covered, 0);

const compare = (a: LeagueCoverage<unknown>[], b: LeagueCoverage<unknown>[]) =>
  games(b, "bundesliga") - games(a, "bundesliga") || games(b, "champions_league") - games(a, "champions_league") || games(b) - games(a);

/** Alle Abos je Anbieter. Wer die meisten Bundesliga-Spiele zeigt, steht vorn, dann zählt die Champions League. */
export const groupByProvider = (providers: StreamingProviderEnhanced[], leagues: LeagueEnhanced[]): ProviderGroup[] => {
  const byProvider = new Map<string, ProviderGroup["items"]>();
  for (const pkg of providers) {
    byProvider.set(pkg.provider_name, [...byProvider.get(pkg.provider_name) ?? [], { pkg, details: describePackage(pkg, providers, leagues) }]);
  }
  return [...byProvider]
    .map(([name, items]) => ({ name, items: items.sort((a, b) => compare(a.details.leagues, b.details.leagues)) }))
    .sort((a, b) => compare(a.items[0].details.leagues, b.items[0].details.leagues));
};

/** Preisspanne aller Abos eines Anbieters. Nur „ab“ wäre irreführend: Das günstigste zeigt oft keine Bundesliga. */
export const priceRange = ({ items }: ProviderGroup) => {
  const prices = items.flatMap(({ details }) => [details.monthly, details.yearly]).filter((price): price is number => price !== null);
  const [low, high] = [Math.min(...prices), Math.max(...prices)];
  return low === high ? `${formatEuro(low)} im Monat` : `${formatEuro(low).replace(/\s*€/, "")} bis ${formatEuro(high)} im Monat`;
};
