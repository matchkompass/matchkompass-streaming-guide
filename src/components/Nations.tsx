import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import ClubBadge from "@/components/ClubBadge";
import NationList from "@/components/NationList";
import type { Club } from "@/hooks/useClubs";
import { FREE_TV } from "@/lib/nations";

/** Die deutschen Teams mit Sendern und nächstem Spiel, alle anderen als Liste */
const Nations = ({ nations }: { nations: Club[] }) => {
  const today = new Date().toISOString().slice(0, 10);
  const german = nations.filter(({ slug }) => slug && slug in FREE_TV);
  return (
    <>
      <ul aria-label="Deutsche Nationalteams" className="grid gap-3 md:grid-cols-2">
        {german.map(({ club_id, slug, name }) => {
          const { short, games } = FREE_TV[slug ?? ""];
          const next = games.find(({ until }) => until >= today);
          return (
            <li key={club_id}>
              <Link to={`/club/${slug}`} className="card group flex h-full items-center gap-4 p-4 transition-colors hover:border-green-700 hover:bg-green-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700 sm:gap-5 sm:p-5">
                <ClubBadge slug={slug ?? ""} className="h-10 w-[3.75rem]" />
                <span className="min-w-0 flex-1">
                  <span className="block font-medium text-gray-900">{name}</span>
                  <span className="block text-gray-700">{short}</span>
                  {next && <span className="mt-1 block text-sm text-gray-600">{next.date}: {next.what}, {next.on}</span>}
                </span>
                <ChevronRight aria-hidden className="h-5 w-5 shrink-0 text-gray-400 group-hover:text-green-700" />
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mb-2 mt-7 text-gray-700">Alle Länderspiele ohne Deutschland zeigt DAZN, in der Nations League und in der EM-Qualifikation.</p>
      <NationList label="Weitere Nationalteams" nations={nations.filter(nation => !german.includes(nation))} />
    </>
  );
};

export default Nations;
