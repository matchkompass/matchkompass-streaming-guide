import { X } from "lucide-react";
import ClubBadge from "@/components/ClubBadge";
import type { Club } from "@/hooks/useClubs";

/** Gewählte Teams, ein Klick nimmt sie wieder heraus */
const ClubChips = ({ clubs, onRemove, className = "" }: { clubs: Club[]; onRemove: (club: Club) => void; className?: string }) => (
  <ul aria-label="Gewählt" className={`flex flex-wrap gap-2 ${className}`}>
    {clubs.map(club => (
      <li key={club.club_id}>
        <button
          type="button"
          onClick={() => onRemove(club)}
          className="flex min-h-11 items-center gap-2 rounded-full bg-green-100 py-1 pl-2 pr-3 text-left text-sm font-semibold text-green-900 transition-colors hover:bg-green-200"
        >
          <ClubBadge slug={club.slug} className="h-6 w-9" />
          <span>{club.name}<span className="sr-only"> entfernen</span></span>
          <X className="h-4 w-4 shrink-0" aria-hidden />
        </button>
      </li>
    ))}
  </ul>
);

export default ClubChips;
