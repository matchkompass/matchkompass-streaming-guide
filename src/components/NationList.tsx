import { Link } from "react-router-dom";
import ClubBadge from "@/components/ClubBadge";
import type { Club } from "@/hooks/useClubs";

/** Flagge und Name in Spalten, von oben nach unten zu lesen. Ohne Kästen, damit 30 Teams kein Raster aus gleichen Kacheln ergeben. */
const NationList = ({ nations, label }: { nations: Club[]; label: string }) => (
  <ul aria-label={label} className="columns-2 gap-x-6 sm:columns-3 lg:columns-5">
    {nations.map(({ club_id, slug, name }) => (
      <li key={club_id} className="break-inside-avoid">
        <Link to={`/club/${slug}`} className="group flex min-h-11 items-center gap-2.5 rounded-lg font-medium text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700">
          <ClubBadge slug={slug ?? ""} className="h-[1.125rem] w-[1.6875rem]" />
          <span className="min-w-0 leading-tight [hyphens:auto] group-hover:text-green-800 group-hover:underline">{name}</span>
        </Link>
      </li>
    ))}
  </ul>
);

export default NationList;
