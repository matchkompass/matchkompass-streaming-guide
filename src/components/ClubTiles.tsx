import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import ClubBadge from "@/components/ClubBadge";
import type { Club } from "@/hooks/useClubs";
import { shortName } from "@/lib/clubs";

interface ClubTilesProps {
  clubs: Club[];
  label: string;
  className?: string;
  /** Letzte Kachel: führt zur ganzen Liste */
  more?: { to: string; label: string };
  /** Ohne onSelect führt jede Kachel auf die Vereinsseite */
  onSelect?: (club: Club) => void;
}

const BASE = "flex min-h-14 min-w-0 flex-1 items-center gap-2 rounded-xl border px-2 py-2 text-left text-sm font-medium leading-tight transition-colors hover:border-green-700 hover:bg-green-50 focus-visible:outline sm:gap-2.5 sm:px-2.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700";
const TILE = `${BASE} border-gray-200 bg-white text-gray-900 [hyphens:auto]`;

/** Zeigt die Vereine in der übergebenen Reihenfolge */
const ClubTiles = ({ clubs, label, more, className = "grid-cols-2 sm:grid-cols-3", onSelect }: ClubTilesProps) => (
  <ul className={`club-tiles grid gap-2 sm:gap-3 ${className}`} aria-label={label}>
    {clubs.map(club => {
      const content = <><ClubBadge slug={club.slug} className="h-6 w-9 sm:h-7 sm:w-[2.625rem]" /><span className="min-w-0">{shortName(club)}</span></>;
      return (
        <li key={club.club_id} className="flex min-w-0">
          {onSelect
            ? <button type="button" onClick={() => onSelect(club)} title={club.name ?? undefined} className={TILE}>{content}</button>
            : <Link to={`/club/${club.slug}`} title={club.name ?? undefined} className={TILE}>{content}</Link>}
        </li>
      );
    })}
    {more && clubs.length > 0 && (
      <li className="flex min-w-0">
        <Link to={more.to} className={`${BASE} justify-between border-transparent text-green-800 max-sm:gap-1 max-sm:pr-0`}>
          {more.label}<ChevronRight aria-hidden className="h-4 w-4 shrink-0" />
        </Link>
      </li>
    )}
  </ul>
);

export default ClubTiles;
