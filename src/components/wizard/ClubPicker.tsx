import ClubChips from "@/components/ClubChips";
import ClubSearch from "@/components/ClubSearch";
import ClubTiles from "@/components/ClubTiles";
import type { Club } from "@/hooks/useClubs";
import { byShortName } from "@/lib/clubs";

interface ClubPickerProps {
  clubs: Club[];
  selected: Club[];
  onChange: (clubs: Club[]) => void;
  /** Spalten der Vereinskacheln */
  tiles?: string;
  showTiles?: boolean;
  label?: string;
  /** Wettbewerbe, die die Suche zusätzlich findet */
  leagues?: string[];
  onSelectLeague?: (slug: string) => void;
}

const ClubPicker = ({ clubs, selected, onChange, tiles, showTiles = true, label = "Deine Vereine", leagues, onSelectLeague }: ClubPickerProps) => {
  const add = (club: Club) => onChange([...selected, club]);

  return (
    <div>
      <ClubSearch label={label} clubs={clubs.filter(club => !selected.includes(club))} onSelect={add} leagues={leagues} onSelectLeague={onSelectLeague} />
      {selected.length > 0 ? (
        <ClubChips clubs={selected} onRemove={club => onChange(selected.filter(c => c !== club))} className="mt-3" />
      ) : showTiles && (
        <div className="mt-4">
          <ClubTiles label="Vereine der Bundesliga" clubs={byShortName(clubs.filter(club => club.bundesliga))} onSelect={add} className={tiles} />
        </div>
      )}
    </div>
  );
};

export default ClubPicker;
