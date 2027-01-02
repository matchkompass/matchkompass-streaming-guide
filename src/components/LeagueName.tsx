import LeagueFlag from "@/components/LeagueFlag";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

/** Flagge und Name eines Wettbewerbs. Unterstrichen wird der Text selbst, an einem Link außen herum bliebe der Strich unsichtbar (inline-flex). */
const LeagueName = ({ slug, linked }: { slug: string; linked?: boolean }) => (
  <span className="inline-flex items-center gap-2"><LeagueFlag slug={slug} /><span className={linked ? "underline decoration-gray-300 underline-offset-4 group-hover:decoration-green-700" : undefined}>{LEAGUE_SLUG_TO_NAME[slug]}</span></span>
);

export default LeagueName;
