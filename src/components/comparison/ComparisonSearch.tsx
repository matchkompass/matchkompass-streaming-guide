import { Check } from "lucide-react";
import ClubBadge from "@/components/ClubBadge";
import ClubChips from "@/components/ClubChips";
import ClubSearch from "@/components/ClubSearch";
import LeagueName from "@/components/LeagueName";
import type { Club } from "@/hooks/useClubs";

// Schnellwahl, solange nichts gewählt ist. Alle anderen findet die Suche.
const TOP_CLUBS = [
  ["fc-bayern-münchen", "Bayern"], ["borussia-dortmund", "Dortmund"], ["fc-schalke-04", "Schalke"],
  ["eintracht-frankfurt", "Frankfurt"], ["1-fc-köln", "Köln"],
];
const POPULAR = ["bundesliga", "second_bundesliga", "dfb_pokal", "champions_league", "premier_league", "la_liga"];

interface ComparisonSearchProps {
  clubs: Club[];
  leagues: string[];
  selectedClubs: Club[];
  /** Wettbewerbe der gewählten Vereine, auch abgewählte */
  clubLeagues: string[];
  selectedLeagues: string[];
  /** Noch nichts gewählt, der Vergleich zeigt seinen Start */
  isDefault: boolean;
  onClubsChange: (clubs: Club[]) => void;
  onLeaguesChange: (slugs: string[]) => void;
  onShowAll: () => void;
  onClear: () => void;
}

const chip = (active: boolean) => `inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-sm font-medium transition-colors sm:px-3.5 ${active
  ? "border-green-700 bg-green-100 text-green-900 hover:bg-green-50"
  : "border-gray-200 bg-white text-gray-700 hover:border-green-700 hover:bg-green-50"}`;

// Am Handy eine Zeile zum Wischen, damit die Abos nicht nach unten rutschen
const ROW = "-mx-1 flex items-center gap-2 px-1 py-1 max-sm:overflow-x-auto sm:flex-wrap";

const ComparisonSearch = ({ clubs, leagues, selectedClubs, clubLeagues, selectedLeagues, isDefault, onClubsChange, onLeaguesChange, onShowAll, onClear }: ComparisonSearchProps) => {
  const noClub = selectedClubs.length === 0;
  const all = noClub && selectedLeagues.length === 0;
  const choices = [...new Set([...(noClub ? POPULAR.filter(slug => leagues.includes(slug)) : clubLeagues), ...selectedLeagues])];
  const add = (club: Club) => onClubsChange([...selectedClubs, club]);
  const toggle = (slug: string) => {
    const next = selectedLeagues.includes(slug) ? selectedLeagues.filter(s => s !== slug) : [...selectedLeagues, slug];
    if (noClub && next.length === 0) onShowAll();
    else onLeaguesChange(next);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 lg:flex-row lg:items-center lg:gap-4">
        <div className="lg:w-96 lg:shrink-0">
          <ClubSearch
            compact
            label="Team oder Wettbewerb"
            placeholder="Anderes Team, andere Liga"
            clubs={clubs.filter(club => !selectedClubs.includes(club))}
            onSelect={add}
            leagues={leagues.filter(slug => !selectedLeagues.includes(slug))}
            onSelectLeague={toggle}
          />
        </div>
        {noClub ? (
          <ul aria-label="Beliebte Vereine" className={ROW}>
            {TOP_CLUBS.map(([slug, name]) => {
              const club = clubs.find(c => c.slug === slug);
              return club && (
                <li key={slug}>
                  <button type="button" aria-label={club.name ?? name} onClick={() => add(club)} className={chip(false)}>
                    <ClubBadge plain slug={slug} className="h-4 w-6" />
                    {name}
                  </button>
                </li>
              );
            })}
          </ul>
        ) : <ClubChips clubs={selectedClubs} onRemove={club => onClubsChange(selectedClubs.filter(c => c !== club))} />}
      </div>
      {choices.length === 0 ? <p className="py-2 text-gray-700">Für diese Auswahl ist in dieser Saison kein Wettbewerb hinterlegt.</p> : (
        <div role="group" aria-label="Wettbewerbe" className={ROW}>
          {choices.map(slug => {
            const active = selectedLeagues.includes(slug);
            return (
              <button key={slug} type="button" aria-pressed={active} onClick={() => toggle(slug)} className={chip(active)}>
                <LeagueName slug={slug} />
                {active && <Check className="h-4 w-4 shrink-0" aria-hidden />}
              </button>
            );
          })}
          {noClub && <button type="button" aria-pressed={all} onClick={all ? onClear : onShowAll} className={chip(all)}>Alle Wettbewerbe</button>}
          {!isDefault && <button type="button" onClick={onClear} className="text-link ml-1 min-h-10 shrink-0 text-sm">Zurücksetzen</button>}
        </div>
      )}
    </div>
  );
};

export default ComparisonSearch;
