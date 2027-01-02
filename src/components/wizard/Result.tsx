import { useEffect, useMemo, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import AdNote from "@/components/AdNote";
import BillingSwitch from "@/components/BillingSwitch";
import CoverageList from "@/components/CoverageList";
import OfferButtons from "@/components/OfferButtons";
import ProviderBadge from "@/components/ProviderBadge";
import ProviderButton from "@/components/ProviderButton";
import PackageName from "@/components/PackageName";
import type { LeagueEnhanced } from "@/hooks/useLeaguesEnhanced";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { coverageText, list, packageNames } from "@/lib/combinationText";
import { formatEuro } from "@/lib/format";
import { FREE_GAMES, isOwned, PARTIAL_LEAGUES, packagePrice, recommend, type Billing } from "@/lib/wizard";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

type Provider = StreamingProviderEnhanced;

interface ResultProps {
  title: string;
  providers: Provider[];
  leagues: LeagueEnhanced[];
  selected: string[];
  /** Dieselbe Auswahl als Adressanhang für den Vergleich */
  compare: string;
  /** Die Auswahl gehört zu einem Team. Dann steht oben dabei, dass ganze Wettbewerbe gezählt werden. */
  team?: boolean;
  billing: Billing;
  onBillingChange: (billing: Billing) => void;
  /** streamer_id der Abos, die schon da sind */
  owned?: number[];
}

const NONE: number[] = [];

const Result = ({ title, providers, leagues, selected, compare, team, billing, onBillingChange, owned = NONE }: ResultProps) => {
  const { options, singles, unavailable, yearlyOnly } = useMemo(
    () => recommend(providers, leagues, selected, billing, owned), [providers, leagues, selected, billing, owned]);
  const [index, setIndex] = useState(0);
  useEffect(() => setIndex(0), [options]);

  if (selected.length === 0) {
    return <p className="text-lg text-gray-700">Wähle mindestens einen Wettbewerb.</p>;
  }

  const option = options[index] ?? options[0];
  const notes = selected.flatMap(slug => PARTIAL_LEAGUES[slug] ?? FREE_GAMES[slug] ?? []);
  const per = owned.length > 0 ? "mehr im Monat" : "im Monat";

  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast("Link kopiert");
    } catch {
      toast("Der Link konnte nicht kopiert werden. Er steht in der Adresszeile.");
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2 className="heading">{title}</h2>
        <button type="button" onClick={share} className="text-link min-h-11 text-sm">Link kopieren</button>
      </div>

      {team && <p className="max-w-prose text-sm text-gray-600">Gezählt werden alle Spiele der Wettbewerbe, nicht nur die eines einzelnen Teams.</p>}

      <div className="mt-3"><BillingSwitch value={billing} onChange={onBillingChange} /></div>

      {!option ? (
        <p className="card mt-5 p-5 text-gray-700">
          {yearlyOnly.length
            ? `Das gibt es nur mit 12 Monaten Laufzeit: ${list([...new Set(yearlyOnly.map(p => p.name))])}.`
            : "Zu dieser Auswahl kennen wir keinen Anbieter."}
        </p>
      ) : (
        <>
          {option.price === 0 && (
            <p className="mt-5 rounded-2xl bg-green-100 px-5 py-4 font-medium text-green-900">
              {option === options[0] ? "Du brauchst kein weiteres Abo. Mehr Spiele zeigt auch keine andere Kombination." : "So viel siehst du mit deinen Abos schon jetzt."}
            </p>
          )}
          <div role="radiogroup" aria-label="Kombination" className="mt-5 space-y-3">
            {options.map((o, i) => (
              <div
                key={packageNames(o)}
                className={`overflow-hidden rounded-2xl border-2 bg-white transition-colors has-[input:focus-visible]:ring-4 has-[input:focus-visible]:ring-green-700/25 ${o === option ? "border-green-700" : "border-gray-200/80 hover:border-green-700/40"}`}
              >
                <label className={`flex cursor-pointer items-center gap-4 p-4 sm:px-5 ${o === option ? "bg-green-50" : ""}`}>
                  <input type="radio" name="kombination" checked={o === option} onChange={() => setIndex(i)} className="h-5 w-5 shrink-0 accent-green-700 outline-none" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap gap-x-4 gap-y-1">
                      {o.packages.map(p => <PackageName key={p.streamer_id} provider={p} />)}
                    </span>
                    <span className="mt-1 block text-sm text-gray-600">{coverageText(o, true)}</span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block price">{formatEuro(o.price)}</span>
                    <span className="block text-sm text-gray-600">{per}</span>
                  </span>
                </label>
                {o === option && (
                  <ul className="divide-y divide-gray-100 px-4 sm:px-5">
                    {o.packages.map(provider => {
                      const present = isOwned(provider, owned);
                      return (
                        <li key={provider.streamer_id} className="flex flex-wrap items-center gap-x-4 gap-y-3 py-4">
                          <ProviderBadge provider={provider} />
                          <span className="min-w-0 flex-1 basis-36">
                            <Link to={`/streaming-provider/${provider.slug}`} className="font-medium text-gray-900 underline decoration-gray-300 underline-offset-4 hover:decoration-green-700">
                              {provider.name}
                            </Link>
                            {!present && <span className="block tabular-nums text-gray-600">{formatEuro(packagePrice(provider, billing))} im Monat</span>}
                          </span>
                          {present
                            ? <span className="inline-flex items-center gap-1.5 font-medium text-green-800"><Check className="h-5 w-5" aria-hidden />Hast du schon</span>
                            : <ProviderButton provider={provider} className="w-full sm:w-auto" />}
                        </li>
                      );
                    })}
                    {billing === "yearly" && o.price > 0 && (
                      <li className="py-3.5 tabular-nums text-gray-700">
                        Kosten in den ersten 12 Monaten: <strong className="text-gray-900">{formatEuro(o.price * 12)}</strong>
                      </li>
                    )}
                  </ul>
                )}
              </div>
            ))}
          </div>
          <AdNote className="mt-3" />

          <section className="card mt-6 p-5 sm:p-6">
            <h3 className="subheading">Wer zeigt was</h3>
            <div className="mt-4"><CoverageList leagues={option.leagues} /></div>
          </section>

          <details className="card group mt-4">
            <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl px-5 py-4 font-medium text-gray-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-green-700 sm:px-6 [&::-webkit-details-marker]:hidden">
              Alle passenden Abos einzeln
              <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-sm font-medium text-green-800">{singles.length}</span>
              <ChevronDown aria-hidden className="ml-auto h-5 w-5 text-gray-500 transition-transform group-open:rotate-180" />
            </summary>
            <ul className="divide-y divide-gray-100 px-5 pb-2 sm:px-6">
              {singles.map(single => (
                <li key={single.packages[0].streamer_id} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-4">
                  <span className="min-w-0 flex-1 basis-40">
                    <span className="block font-medium text-gray-900">{packageNames(single)}</span>
                    <span className="block text-sm text-gray-600">{coverageText(single, true)}</span>
                  </span>
                  {isOwned(single.packages[0], owned) ? <span className="font-medium text-green-800">Hast du schon</span> : (
                    <>
                      <span className="whitespace-nowrap font-medium tabular-nums text-gray-900">{formatEuro(single.price)}</span>
                      <OfferButtons packages={single.packages} className="w-full sm:w-40" />
                    </>
                  )}
                </li>
              ))}
              <li className="py-4 text-sm">
                <Link to={`/vergleich${compare}`} className="text-link">Laufzeiten und Funktionen nebeneinander vergleichen</Link>
              </li>
            </ul>
          </details>

          <div className="mt-6 max-w-prose space-y-2 text-sm text-gray-600">
            {notes.map(note => <p key={note}>{note}</p>)}
            {unavailable.length > 0 && <p>Kein Anbieter bekannt, deshalb nicht eingerechnet: {list(unavailable.map(slug => LEAGUE_SLUG_TO_NAME[slug]))}.</p>}
            {yearlyOnly.length > 0 && <p>Nur mit 12 Monaten Laufzeit zu haben: {list([...new Set(yearlyOnly.map(p => p.name))])}.</p>}
            {billing === "yearly" && <p>Nach den ersten 12 Monaten werden viele Abos teurer.</p>}
            {owned.length > 0 && <p>Vorhandene Abos zählen mit 0 €, auch wenn du sie weiter bezahlst.</p>}
          </div>
        </>
      )}
    </div>
  );
};

export default Result;
