import { useMemo } from "react";
import { Link } from "react-router-dom";
import LeagueFlag from "@/components/LeagueFlag";
import PriceOptions from "@/components/PriceOptions";
import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { list } from "@/lib/combinationText";
import { cheapest } from "@/lib/comparison";
import { uniqueFlags } from "@/lib/flags";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

const BUNDLES = [
  ["bundesliga", "champions_league"],
  ["bundesliga", "second_bundesliga", "dfb_pokal"],
  ["premier_league", "la_liga"],
  ["bundesliga", "dfb_pokal", "europa_league"],
];

/** Mehrere Wettbewerbe zusammen gerechnet, je einmal für beide Laufzeiten */
const Bundles = ({ leagues, providers }: { leagues: LeagueEnhanced[]; providers: StreamingProviderEnhanced[] }) => {
  const bundles = useMemo(() => BUNDLES.map(slugs => ({ slugs, options: cheapest(providers, leagues, slugs) })), [providers, leagues]);

  return (
    <ul className="grid gap-4 lg:grid-cols-2">
      {bundles.map(({ slugs, options }) => options.length > 0 && (
        <li key={slugs.join()} className="card flex flex-col p-5 sm:p-6">
          <h3 className="flex items-start gap-3 text-lg font-bold leading-snug text-gray-900">
            <span aria-hidden className="flex shrink-0 gap-1 pt-1">{uniqueFlags(slugs).map(slug => <LeagueFlag key={slug} slug={slug} />)}</span>
            {list(slugs.map(slug => LEAGUE_SLUG_TO_NAME[slug]))}
          </h3>
          <PriceOptions options={options} className="mt-2 flex-1" />
          <Link to={`/wizard?league=${slugs.join(",")}`} className="text-link self-start text-sm">Im Abo-Finder anpassen</Link>
        </li>
      ))}
    </ul>
  );
};

export default Bundles;
