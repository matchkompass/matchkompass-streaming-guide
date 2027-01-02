import { useMemo } from "react";
import { Link } from "react-router-dom";
import LeagueFlag from "@/components/LeagueFlag";
import ProviderBadge from "@/components/ProviderBadge";
import ProviderButton from "@/components/ProviderButton";
import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { list } from "@/lib/combinationText";
import { uniqueFlags } from "@/lib/flags";
import { providerAnchor, providerLabel } from "@/lib/providerColor";
import { groupByProvider, priceRange } from "@/lib/providerGroups";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

const MAX_NAMES = 4;
/** Die bekanntesten Anbieter, so wie sie in der Datenbank heißen. Die Reihenfolge ergibt sich aus den Spielen. */
const FEATURED = ["Sky", "WOW", "DAZN", "MagentaTV", "waipu.tv", "Amazon Prime Video"];

const namesOf = (slugs: string[]) => {
  const names = slugs.map(slug => LEAGUE_SLUG_TO_NAME[slug]);
  const rest = names.length - MAX_NAMES;
  return rest > 1 ? `${names.slice(0, MAX_NAMES).join(", ")} und ${rest} weitere` : list(names);
};

/** Sechs bekannte Anbieter, die meisten Bundesliga-Spiele zuerst, am Handy fünf: was sie zeigen, was ihre Abos kosten, und der Knopf dorthin */
const ProviderOverview = ({ leagues, providers }: { leagues: LeagueEnhanced[]; providers: StreamingProviderEnhanced[] }) => {
  const groups = useMemo(() => groupByProvider(providers, leagues).filter(({ name }) => FEATURED.includes(name)), [providers, leagues]);

  return (
    <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
      {groups.map((group, i) => {
        const [{ pkg }] = group.items;
        const shown = [...new Set(group.items.flatMap(({ details }) => details.leagues.map(l => l.slug)))];
        const flags = uniqueFlags(shown);
        return (
          <li key={group.name} className={`card relative flex items-center gap-3 p-4 ${i > 4 ? "max-sm:hidden" : ""} sm:flex-col sm:items-stretch sm:gap-0 sm:p-5`}>
            <div className="flex min-w-0 flex-1 items-center gap-3 sm:flex-none">
              <ProviderBadge provider={pkg} />
              <div className="min-w-0">
                <h3 className="subheading">
                  <Link to={`/streaming-provider#${providerAnchor(group.name)}`} className="after:absolute after:inset-0 after:rounded-2xl hover:text-green-800 focus-visible:outline-none focus-visible:after:outline focus-visible:after:outline-2 focus-visible:after:outline-green-700">
                    {providerLabel(pkg)}
                  </Link>
                </h3>
                <p className="text-sm tabular-nums text-gray-600">{group.items.length > 1 && `${group.items.length} Abos, `}{priceRange(group)}</p>
                <p aria-hidden className="mt-1.5 flex flex-wrap gap-1 sm:hidden">{flags.slice(0, 5).map(slug => <LeagueFlag key={slug} slug={slug} className="h-3 w-[1.125rem]" />)}</p>
              </div>
            </div>
            <p aria-hidden className="mt-4 hidden flex-wrap gap-1.5 sm:flex">{flags.map(slug => <LeagueFlag key={slug} slug={slug} />)}</p>
            <p className="max-sm:sr-only sm:mb-5 sm:mt-2 sm:text-gray-700">
              {shown.length > 0 ? namesOf(shown) : "Zeigt in dieser Saison keinen Wettbewerb, den wir kennen."}
            </p>
            <ProviderButton provider={pkg} small className="relative z-10 shrink-0 sm:mt-auto sm:self-start" />
          </li>
        );
      })}
    </ul>
  );
};

export default ProviderOverview;
