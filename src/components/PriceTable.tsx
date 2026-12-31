import { useMemo } from "react";
import { Link } from "react-router-dom";
import AdNote from "@/components/AdNote";
import BillingSwitch from "@/components/BillingSwitch";
import LeagueName from "@/components/LeagueName";
import OfferButtons from "@/components/OfferButtons";
import StackBar from "@/components/StackBar";
import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { useBilling } from "@/hooks/useBilling";
import { count, coverageText } from "@/lib/combinationText";
import { formatEuro } from "@/lib/format";
import { providerColor } from "@/lib/providerColor";
import { CURRENT_SEASON } from "@/lib/season";
import { FREE_GAMES, isInSeason, recommend, type Combination } from "@/lib/wizard";

interface PriceTableProps {
  leagues: LeagueEnhanced[];
  providers: StreamingProviderEnhanced[];
  /** Wettbewerbe, auf Wunsch mit Zwischenüberschriften */
  groups: { name?: string; slugs: string[] }[];
}

/** Welches Abo welchen Teil der Spiele zeigt. Ein Pflichttarif steht ohne eigenen Balken in der Legende. */
const shares = ({ packages, leagues: [league] }: Combination<StreamingProviderEnhanced>) => packages.map(p => {
  const games = league.parts.find(part => part.package === p)?.games ?? 0;
  const label = league.partial ? "" : !games ? " (zusätzlich nötig)" : games === league.total ? `: alle ${count(games)} Spiele` : `: ${count(games)} Spiele`;
  return { id: p.streamer_id, label: p.name + label, color: providerColor(p), value: games };
});

/** Was jeder Wettbewerb kostet. Der volle Balken sind alle Spiele, jede Farbe ein Abo. Knöpfe führen direkt zum Abo. */
const PriceTable = ({ leagues, providers, groups }: PriceTableProps) => {
  const [billing, setBilling] = useBilling();
  const tables = useMemo(() => groups.map(({ name, slugs }) => ({
    name,
    rows: slugs.flatMap(slug => {
      const league = leagues.find(l => l.league_slug === slug);
      if (!league) return [];
      const { options: [best], yearlyOnly } = recommend(providers, leagues, [slug], billing);
      const note = !isInSeason(slug) ? `wird ${CURRENT_SEASON} nicht gespielt`
        : best ? (!best.total ? "nur ausgewählte Spiele" : best.covered < best.total ? coverageText(best) + (slug in FREE_GAMES ? ", die übrigen mit Deutschland kostenlos im Fernsehen" : "") : "")
        : yearlyOnly.length ? "nur mit 12 Monaten Laufzeit" : "kein Anbieter bekannt";
      return [{ slug, best, note, games: league["number of games"] }];
    }),
  })), [groups, providers, leagues, billing]);

  return (
    <div>
      <BillingSwitch value={billing} onChange={setBilling} />
      {tables.map(({ name, rows }) => rows.length > 0 && (
        <div key={name ?? ""} className="mt-5">
          {name && <h3 className="mb-3 mt-10 subheading">{name}</h3>}
          <div className="card overflow-hidden">
            <table className="w-full table-fixed text-left sm:table-auto" aria-label={name}>
              <thead className="bg-gray-50 text-sm text-gray-600">
                <tr>
                  <th scope="col" className="py-2.5 pl-4 pr-4 font-medium sm:w-60 sm:pl-6">Wettbewerb</th>
                  <th scope="col" className="hidden py-2.5 pr-4 font-medium sm:table-cell">Günstigste Abos für alle Spiele</th>
                  <th scope="col" className="w-[8.5rem] py-2.5 pr-4 min-[360px]:w-36 text-right font-medium sm:w-28 sm:pr-6">Im Monat</th>
                  <th scope="col" className="hidden w-52 py-2.5 pr-6 font-medium lg:table-cell">Zum Abo</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ slug, best, note, games }) => {
                  const details = (
                    <>
                      {best && <StackBar total={best.total} hideBar={!best.total} parts={shares(best)} />}
                      {note && <p className="mt-0.5 text-sm text-gray-600">{note}</p>}
                    </>
                  );
                  return (
                    <tr key={slug} className="relative border-t border-gray-100 align-top transition-colors hover:bg-green-50">
                      <th scope="row" className="py-4 pl-4 pr-4 font-normal sm:pl-6">
                        <Link
                          to={`/competition/${slug}${billing === "yearly" ? "?laufzeit=12" : ""}`}
                          className="font-medium text-gray-900 underline [hyphens:auto] [hyphenate-limit-chars:10] decoration-gray-300 underline-offset-4 after:absolute after:inset-0 hover:decoration-green-700"
                        >
                          <LeagueName slug={slug} />
                        </Link>
                        {isInSeason(slug) && <span className="mt-0.5 block text-sm text-gray-600">{count(games)} Spiele</span>}
                        <div className="mt-2.5 sm:hidden">{details}</div>
                      </th>
                      <td className="hidden py-4 pr-6 sm:table-cell">
                        <div className="pt-1.5">{details}</div>
                        {best && <OfferButtons packages={best.packages} className="relative z-10 mt-3 max-w-sm lg:hidden" />}
                      </td>
                      <td className="whitespace-nowrap py-4 pr-4 price text-right sm:pr-6">{best && (
                        <>
                          {formatEuro(best.price)}
                          <OfferButtons packages={best.packages} className="relative z-10 mt-2.5 flex-col text-center sm:hidden [&_a]:px-1.5" />
                        </>
                      )}</td>
                      <td className="hidden py-3 pr-6 lg:table-cell">{best && <OfferButtons packages={best.packages} className="relative z-10 flex-col" />}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      <AdNote className="mt-4" />
      {billing === "yearly" && <p className="mt-2 text-sm text-gray-600">Preise in den ersten 12 Monaten. Danach werden viele Abos teurer.</p>}
    </div>
  );
};

export default PriceTable;
