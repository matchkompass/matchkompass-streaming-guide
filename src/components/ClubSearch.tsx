import { useRef, useState } from "react";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import ClubBadge from "@/components/ClubBadge";
import LeagueFlag from "@/components/LeagueFlag";
import ProviderBadge from "@/components/ProviderBadge";
import type { Club } from "@/hooks/useClubs";
import { getClubCompetitions, searchClubs, searchLeagues } from "@/lib/clubs";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

interface ClubSearchProps {
  clubs: Club[];
  label: string;
  onSelect: (club: Club) => void;
  /** Wettbewerbe, die zusätzlich zur Wahl stehen */
  leagues?: string[];
  onSelectLeague?: (slug: string) => void;
  /** Anbieter, die zusätzlich zur Wahl stehen */
  providers?: string[];
  onSelectProvider?: (name: string) => void;
  placeholder?: string;
  autoFocus?: boolean;
  /** Niedriges Feld ohne sichtbare Beschriftung */
  compact?: boolean;
}

const MAX_RESULTS = 7;
const ITEM = "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-3 py-2 data-[selected=true]:bg-green-50";

const ClubSearch = ({ clubs, label, onSelect, leagues = [], onSelectLeague, providers = [], onSelectProvider, placeholder = "Bayern, BVB, Real Madrid", autoFocus, compact }: ClubSearchProps) => {
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);

  const foundLeagues = searchLeagues(LEAGUE_SLUG_TO_NAME, leagues, query).slice(0, MAX_RESULTS);
  const foundProviders = searchLeagues(Object.fromEntries(providers.map(name => [name, name])), providers, query).slice(0, MAX_RESULTS - foundLeagues.length);

  const select = (choose: () => void) => {
    setQuery("");
    // Am Handy die Tastatur schließen, sonst verdeckt sie das Ergebnis
    if (window.matchMedia("(pointer: coarse)").matches) input.current?.blur();
    choose();
  };

  return (
    <Command shouldFilter={false} label={label} className="relative">
      <label>
        <span className={compact ? "sr-only" : "text-sm font-medium text-gray-900"}>{label}</span>
        <span className={`${compact ? "" : "mt-2"} flex items-center gap-2.5 rounded-xl border-2 border-green-700/30 bg-white px-4 transition-colors hover:border-green-700/60 focus-within:border-green-700 focus-within:ring-4 focus-within:ring-green-700/15`}>
          <Search className="h-5 w-5 shrink-0 text-green-700" aria-hidden />
          <Command.Input
            ref={input}
            value={query}
            onValueChange={setQuery}
            onKeyDown={event => event.key === "Escape" && setQuery("")}
            placeholder={placeholder}
            autoFocus={autoFocus}
            className={`${compact ? "h-10" : "h-[3.25rem]"} w-full bg-transparent text-base text-gray-900 outline-none placeholder:text-gray-500`}
          />
        </span>
      </label>
      <Command.List hidden={!query.trim()} className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-xl border border-gray-200 bg-white p-1.5 shadow-xl">
        <Command.Empty className="px-3 py-3 text-sm text-gray-700">
          {clubs.length ? `${onSelectLeague ? "Nichts" : "Kein Verein"} mit „${query.trim()}“ gefunden.` : "Vereine werden geladen."}
        </Command.Empty>
        {foundLeagues.map(slug => (
          <Command.Item key={slug} value={slug} onSelect={() => select(() => onSelectLeague?.(slug))} className={ITEM}>
            <LeagueFlag slug={slug} className="mx-0.5 h-[1.125rem] w-7" />
            <span className="min-w-0 flex-1 font-medium text-gray-900">{LEAGUE_SLUG_TO_NAME[slug]}</span>
            <span className="shrink-0 text-sm text-gray-600">Wettbewerb</span>
          </Command.Item>
        ))}
        {foundProviders.map(name => (
          <Command.Item key={name} value={name} onSelect={() => select(() => onSelectProvider?.(name))} className={ITEM}>
            <ProviderBadge provider={{ provider_name: name }} className="h-8 w-8 text-sm" />
            <span className="min-w-0 flex-1 font-medium text-gray-900">{name}</span>
            <span className="shrink-0 text-sm text-gray-600">Anbieter</span>
          </Command.Item>
        ))}
        {searchClubs(clubs, query).slice(0, MAX_RESULTS - foundLeagues.length - foundProviders.length).map(club => (
          <Command.Item
            key={club.club_id}
            value={String(club.club_id)}
            onSelect={() => select(() => onSelect(club))}
            className={ITEM}
          >
            <ClubBadge slug={club.slug} />
            <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3">
              <span className="font-medium text-gray-900">{club.name}</span>
              <span className="text-sm text-gray-600">{LEAGUE_SLUG_TO_NAME[getClubCompetitions(club)[0]]}</span>
            </span>
          </Command.Item>
        ))}
      </Command.List>
    </Command>
  );
};

export default ClubSearch;
