import { useMemo } from "react";
import { useSearchParams } from "react-router-dom";
import type { Club } from "@/hooks/useClubs";
import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import { getClubCompetitions } from "@/lib/clubs";
import { paidTeams } from "@/lib/nations";
import { isInSeason } from "@/lib/wizard";

/** Steht in der Adresse, wenn ausdrücklich alle Wettbewerbe gemeint sind */
const ALL = "alle";
const NONE: string[] = [];

const leaguesOf = (clubs: Club[]) => [...new Set(clubs.flatMap(getClubCompetitions))].filter(isInSeason);
/** Vorausgewählt. Ein Team, das kostenlos läuft, bringt neben anderen keinen Wettbewerb mit. */
const presetOf = (clubs: Club[]) => leaguesOf(paidTeams(clubs));

/**
 * Gewählte Vereine und Wettbewerbe. Sie stehen nur in der Adresse: So lässt sich ein Ergebnis neu laden und teilen,
 * und Abo-Finder und Vergleich verstehen dieselben Links.
 */
export const useSelection = (
  clubs: Club[],
  leagues: LeagueEnhanced[],
  /** Wettbewerbe, die ohne eigene Auswahl gelten */
  fallback: string[] = NONE,
) => {
  const [params, setParams] = useSearchParams();
  const clubParam = params.get("club") ?? "";
  const leagueParam = params.get("league");
  const isDefault = !clubParam && leagueParam === null;

  const selectedClubs = useMemo(
    () => clubParam.split(",").map(slug => clubs.find(club => club.slug === slug)).filter((club): club is Club => !!club),
    [clubs, clubParam]);
  const clubLeagues = useMemo(() => leaguesOf(selectedClubs), [selectedClubs]);
  const preset = useMemo(() => presetOf(selectedClubs), [selectedClubs]);
  const selectedLeagues = useMemo(
    () => isDefault ? fallback
      : leagueParam === null ? preset
      : leagueParam.split(",").filter(slug => isInSeason(slug) && leagues.some(l => l.league_slug === slug)),
    [isDefault, fallback, leagueParam, preset, leagues]);

  const update = (changes: Record<string, string | null>) => setParams(current => {
    const next = new URLSearchParams(current);
    Object.entries(changes).forEach(([key, value]) => value === null ? next.delete(key) : next.set(key, value));
    return next;
  }, { replace: true });

  const changeClubs = (next: Club[]) => {
    const added = presetOf(next).filter(slug => !preset.includes(slug));
    const removed = clubLeagues.filter(slug => !leaguesOf(next).includes(slug));
    const own = [...new Set([...selectedLeagues.filter(slug => !removed.includes(slug)), ...added])];
    update({
      club: next.map(club => club.slug).join(",") || null,
      league: leagueParam === null || own.length === 0 ? null : own.join(","),
    });
  };

  const linked = isDefault ? fallback.join(",") : leagueParam === ALL ? "" : leagueParam;
  const query = [clubParam && `club=${encodeURIComponent(clubParam)}`, linked && `league=${encodeURIComponent(linked)}`]
    .filter(Boolean).join("&").replace(/%2C/g, ",");

  return {
    selectedClubs, clubLeagues, selectedLeagues, changeClubs, isDefault,
    changeLeagues: (slugs: string[]) => update({ league: slugs.join(",") }),
    showAll: () => update({ club: null, league: ALL }),
    clear: () => update({ club: null, league: null }),
    /** Dieselbe Auswahl als Anhang für einen Link */
    query: query && `?${query}`,
  };
};
