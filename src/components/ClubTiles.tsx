import { Link } from "react-router-dom";
import ClubBadge from "@/components/ClubBadge";
import type { Club } from "@/hooks/useClubs";

interface ClubTilesProps {
  clubs: Club[];
  label: string;
  className?: string;
  /** Ohne onSelect führt jede Kachel auf die Vereinsseite */
  onSelect?: (club: Club) => void;
}

const TILE = "flex min-h-14 min-w-0 flex-1 items-center gap-2 rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-left text-[0.8125rem] font-semibold leading-tight text-gray-900 transition-colors [hyphens:auto] hover:border-green-700 hover:bg-green-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700";

const ClubTiles = ({ clubs, label, className = "grid-cols-2 sm:grid-cols-3", onSelect }: ClubTilesProps) => (
  <ul className={`club-tiles grid gap-2 sm:gap-3 ${className}`} aria-label={label}>
    {clubs.map(club => {
      const content = <><ClubBadge slug={club.slug} className="h-8 w-8" /><span className="min-w-0">{club.name}</span></>;
      return (
        <li key={club.club_id} className="flex min-w-0">
          {onSelect
            ? <button type="button" onClick={() => onSelect(club)} className={TILE}>{content}</button>
            : <Link to={`/club/${club.slug}`} className={TILE}>{content}</Link>}
        </li>
      );
    })}
  </ul>
);

export default ClubTiles;
