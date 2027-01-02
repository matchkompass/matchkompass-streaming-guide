import { useState } from "react";
import LeagueName from "@/components/LeagueName";
import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { isInSeason } from "@/lib/wizard";
import { LEAGUE_CLUSTERS } from "@/utils/constants";

// Stehen offen da, solange kein Verein gewählt ist
const POPULAR = ["bundesliga", "second_bundesliga", "dfb_pokal", "champions_league", "premier_league", "la_liga"];

interface LeaguePickerProps {
  leagues: LeagueEnhanced[];
  providers: StreamingProviderEnhanced[];
  /** Wettbewerbe der gewählten Vereine */
  clubLeagues: string[];
  selected: string[];
  onChange: (slugs: string[]) => void;
  /** Mehrere Spalten, solange die Karte die ganze Breite hat */
  wide?: boolean;
}

const LeaguePicker = ({ leagues, providers, clubLeagues, selected, onChange, wide }: LeaguePickerProps) => {
  const [open, setOpen] = useState(false);
  const groups = LEAGUE_CLUSTERS.map(cluster => ({
    name: cluster.name.replace(/^\S+\s/, ""), // ohne das Emoji davor
    leagues: cluster.leagues.filter(({ slug }) => isInSeason(slug) && leagues.some(l => l.league_slug === slug)),
  }));
  const shown = clubLeagues.length > 0 ? clubLeagues : POPULAR;
  const own = groups.flatMap(group => group.leagues).filter(({ slug }) => shown.includes(slug));
  const others = groups
    .map(group => ({ ...group, leagues: group.leagues.filter(league => !own.includes(league)) }))
    .filter(group => group.leagues.length > 0);
  const extra = selected.filter(slug => !shown.includes(slug)).length;

  const row = (slug: string, columns = false) => {
    const available = providers.some(p => Number(p[slug as keyof StreamingProviderEnhanced]) > 0);
    return (
      <label key={slug} className={`flex min-h-11 cursor-pointer items-center gap-3 border-b border-gray-100 py-2 hover:text-green-900 ${columns ? "max-sm:last:border-b-0" : "last:border-b-0"}`}>
        <input
          type="checkbox"
          checked={selected.includes(slug)}
          onChange={() => onChange(selected.includes(slug) ? selected.filter(s => s !== slug) : [...selected, slug])}
          className="h-5 w-5 shrink-0 accent-green-700"
        />
        <span className="flex-1 text-gray-900"><LeagueName slug={slug} /></span>
        <span className="text-sm tabular-nums text-gray-600">
          {available ? `${leagues.find(l => l.league_slug === slug)?.["number of games"]} Spiele` : "kein Anbieter bekannt"}
        </span>
      </label>
    );
  };

  return (
    <fieldset>
      <legend className="sr-only">Wettbewerbe</legend>
      <div className={wide ? "gap-x-10 sm:grid sm:grid-cols-2 lg:grid-cols-3" : ""}>{own.map(({ slug }) => row(slug, wide))}</div>
      <details open={open} onToggle={event => setOpen(event.currentTarget.open)} className="mt-1">
        <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-green-800 hover:underline">
          Weitere Wettbewerbe{extra > 0 && ` (${extra} gewählt)`}
        </summary>
        {others.map(group => (
          <div key={group.name} className="mb-5">
            <p className="text-sm text-gray-600">{group.name}</p>
            {group.leagues.map(({ slug }) => row(slug))}
          </div>
        ))}
      </details>
    </fieldset>
  );
};

export default LeaguePicker;
