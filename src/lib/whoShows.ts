import { count, list } from "@/lib/combinationText";
import { leagueCoverage } from "@/lib/comparison";
import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { providerLabel } from "@/lib/providerColor";
import { isInSeason, recommend } from "@/lib/wizard";

const either = (names: string[]) => list(names).replace(/ und ([^,]*)$/, " oder $1");

/** Ein Satz dazu, wer einen Wettbewerb zeigt, aus den Zahlen der Datenbank */
export const whoShows = (league: LeagueEnhanced, providers: StreamingProviderEnhanced[], leagues: LeagueEnhanced[]) => {
  const slug = league.league_slug;
  if (!isInSeason(slug)) return "";
  const shown = providers.map(pkg => ({ pkg, ...leagueCoverage(pkg, league) })).filter(({ covered }) => covered > 0);
  if (!shown.length) return "In Deutschland kennen wir keinen Anbieter, der diesen Wettbewerb zeigt.";
  const names = (rows: typeof shown) => [...new Set(rows.map(({ pkg }) => providerLabel(pkg)))];
  if (shown[0].partial) return `Gezeigt werden nur ausgewählte Spiele, bei ${either(names(shown))}.`;
  const complete = names(shown.filter(({ covered, total }) => covered === total));
  if (complete.length) return `Alle ${count(shown[0].total)} Spiele laufen bei ${either(complete)}.`;
  const best = recommend(providers, leagues, [slug], "yearly").options[0];
  return best ? `${best.covered === best.total ? `Alle ${count(best.total)}` : `${count(best.covered)} von ${count(best.total)}`} Spiele laufen bei ${list([...new Set(best.packages.map(providerLabel))])}.` : "";
};
