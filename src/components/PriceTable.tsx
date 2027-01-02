import { useEffect, useMemo, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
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
  groups: { id?: string; name: string; slugs: string[] }[];
  /** Zeigt eine Gruppe auf einmal, mit Auswahl darüber, die in der Adresse steht. Sonst stehen alle untereinander, jede mit Überschrift. */
  filter?: boolean;
}

/** Welches Abo welchen Teil der Spiele zeigt. Zahlen stehen nur da, wenn sich mehrere die Spiele teilen. Ein Pflichttarif steht ohne eigenen Balken in der Legende. */
const shares = ({ packages, leagues: [league] }: Combination<StreamingProviderEnhanced>) => packages.map(p => {
  const games = league.parts.find(part => part.package === p)?.games ?? 0;
  const label = league.partial ? "" : !games ? " (zusätzlich nötig)" : league.parts.length > 1 ? `: ${count(games)}` : "";
  return { id: p.streamer_id, label: p.name + label, color: providerColor(p), value: games };
});

/** Was jeder Wettbewerb kostet. Der volle Balken sind alle Spiele, jede Farbe ein Abo. Knöpfe führen direkt zum Abo. */
const PriceTable = ({ leagues, providers, groups, filter }: PriceTableProps) => {
  const [billing, setBilling] = useBilling();
  const [params, setParams] = useSearchParams();
  const region = params.get("region");
  const shown = useMemo(() => filter ? [groups.find(({ id }) => id === region) ?? groups[0]] : groups, [groups, filter, region]);
  const showGroup = (id?: string) => setParams(current => {
    const next = new URLSearchParams(current);
    if (id) next.set("region", id);
    else next.delete("region");
    return next;
  }, { replace: true });

  // Am Handy die gewählte Gruppe in die Mitte holen, auch nach „Zurück“ und mit der Tastatur
  const row = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const chosen = row.current?.querySelector(":checked")?.parentElement?.getBoundingClientRect();
    if (!row.current || !chosen) return;
    const frame = row.current.getBoundingClientRect();
    row.current.scrollLeft += chosen.left + chosen.width / 2 - (frame.left + frame.width / 2);
  }, [shown]);
  const tables = useMemo(() => shown.map(({ name, slugs }) => ({
    name,
    rows: slugs.flatMap(slug => {
      const league = leagues.find(l => l.league_slug === slug);
      if (!league) return [];
      const { options: [best, second], yearlyOnly } = recommend(providers, leagues, [slug], billing);
      const note = !isInSeason(slug) ? `wird ${CURRENT_SEASON} nicht gespielt`
        : best ? (!best.total ? "nur ausgewählte Spiele" : best.covered < best.total ? coverageText(best) + (slug in FREE_GAMES ? ", die übrigen mit Deutschland kostenlos im Fernsehen" : "") : "")
        : yearlyOnly.length ? "nur mit 12 Monaten Laufzeit" : "kein Anbieter bekannt";
      // Was die günstigere Stufe bringt: ein Abo statt mehrerer
      const single = best?.packages.length > 1 && second?.packages.length === 1 ? second : undefined;
      return [{ slug, best, single, note, games: league["number of games"] }];
    }),
  })), [shown, providers, leagues, billing]);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        {filter && (
          // Am Handy seitlich wischbar, bis an den Bildschirmrand
          <div ref={row} role="radiogroup" aria-label="Wettbewerbe" className="flex gap-2 max-sm:-mx-4 max-sm:overflow-x-auto max-sm:px-4 max-sm:py-1 max-sm:[scrollbar-width:none] sm:flex-wrap">
            {groups.map(group => (
              <label key={group.name} className={`chip-link relative shrink-0 cursor-pointer has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-green-700 has-[:focus-visible]:ring-offset-2 ${group === shown[0] ? "border-green-700 bg-green-100 text-green-900" : ""}`}>
                <input
                  type="radio"
                  name="region"
                  checked={group === shown[0]}
                  onChange={() => showGroup(group.id)}
                  className="sr-only"
                />
                {group.name}
              </label>
            ))}
          </div>
        )}
        <BillingSwitch value={billing} onChange={setBilling} />
      </div>
      {tables.map(({ name, rows }) => rows.length > 0 && (
        <div key={name} className="mt-4">
          {!filter && <h3 className="mb-3 mt-8 subheading">{name}</h3>}
          <div className="card overflow-hidden">
            <table className="w-full table-fixed text-left sm:table-auto" aria-label={name}>
              <thead className="bg-gray-50 text-sm text-gray-600">
                <tr>
                  <th scope="col" className="py-2 pl-4 pr-4 font-medium sm:w-60 sm:pl-5">Wettbewerb</th>
                  <th scope="col" className="hidden py-2 pr-4 font-medium sm:table-cell">Günstigste Abos für alle Spiele</th>
                  <th scope="col" className="w-[8.5rem] py-2 pr-4 min-[360px]:w-36 text-right font-medium sm:w-28 sm:pr-5">Im Monat</th>
                  <th scope="col" className="hidden w-[18.75rem] py-2 pr-5 font-medium lg:table-cell">Zum Abo</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ slug, best, single, note, games }) => {
                  const details = (
                    <>
                      {best && <StackBar total={best.total} hideBar={!best.total} parts={shares(best)} />}
                      {single && <p className="mt-1 text-sm text-gray-600">Nur {single.packages[0].name}: {count(single.covered)} Spiele für {formatEuro(single.price)}</p>}
                      {note && <p className="mt-0.5 text-sm text-gray-600">{note}</p>}
                    </>
                  );
                  return (
                    <tr key={slug} className="relative border-t border-gray-100 align-top lg:align-middle transition-colors hover:bg-green-50">
                      <th scope="row" className="py-3 pl-4 pr-4 font-normal sm:pl-5">
                        <Link
                          to={`/competition/${slug}${billing === "yearly" ? "?laufzeit=12" : ""}`}
                          className="group font-medium text-gray-900 [hyphens:auto] [hyphenate-limit-chars:10] after:absolute after:inset-0"
                        >
                          <LeagueName slug={slug} linked />
                        </Link>
                        {isInSeason(slug) && <span className="mt-0.5 block text-sm text-gray-600">{count(games)} Spiele</span>}
                        <div className="mt-2.5 sm:hidden">{details}</div>
                      </th>
                      <td className="hidden py-3 pr-6 sm:table-cell">
                        <div className="max-lg:pt-1.5">{details}</div>
                        {best && <OfferButtons packages={best.packages} fixed className="relative z-10 mt-3 lg:hidden" />}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 price text-right sm:pr-5">{best && (
                        <>
                          {formatEuro(best.price)}
                          <OfferButtons packages={best.packages} className="relative z-10 mt-2.5 flex-col text-center sm:hidden [&_a]:px-1.5" />
                        </>
                      )}</td>
                      <td className="hidden py-2 pr-5 lg:table-cell">{best && <OfferButtons packages={best.packages} className="relative z-10" />}</td>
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
