import LeagueFlag from "@/components/LeagueFlag";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

/** Flagge und Name eines Wettbewerbs */
const LeagueName = ({ slug }: { slug: string }) => (
  <span className="inline-flex items-center gap-2"><LeagueFlag slug={slug} />{LEAGUE_SLUG_TO_NAME[slug]}</span>
);

export default LeagueName;
