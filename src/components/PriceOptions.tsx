import OfferButtons from "@/components/OfferButtons";
import PackageName from "@/components/PackageName";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import type { cheapest } from "@/lib/comparison";
import { coverageText, packageNames } from "@/lib/combinationText";
import { formatEuro } from "@/lib/format";

type Options = ReturnType<typeof cheapest<StreamingProviderEnhanced>>;

/** Günstigste Abos mit Preis je Laufzeit und Knöpfen zu den Anbietern. Sind es für beide Laufzeiten dieselben, stehen sie nur einmal da. */
const PriceOptions = ({ options, className = "" }: { options: Options; className?: string }) => {
  const groups = options.reduce<Options[]>((all, option) => {
    const same = all.find(([first]) => packageNames(first.option) === packageNames(option.option));
    if (same) same.push(option);
    else all.push([option]);
    return all;
  }, []);

  return (
    <ul className={`divide-y divide-gray-100 ${className}`}>
      {groups.map(group => {
        const [{ option }] = group;
        return (
          <li key={packageNames(option)} className="flex flex-wrap justify-between gap-x-10 gap-y-3 py-4">
            <div className="min-w-0 flex-1 basis-60">
              <p className="flex flex-wrap gap-x-4 gap-y-1">{option.packages.map(p => <PackageName key={p.streamer_id} provider={p} />)}</p>
              <p className="mt-1 text-sm text-gray-600">{coverageText(option)}</p>
              <OfferButtons packages={option.packages} className="mt-3 max-w-md" />
            </div>
            <div className="w-full sm:w-auto">
              <dl className="space-y-1.5">
              {group.map(({ billing, term, option: { price } }) => (
                <div key={billing} className="flex items-baseline justify-between gap-6">
                  <dt className="text-sm text-gray-600">{term}</dt>
                  <dd className="whitespace-nowrap text-xl font-bold tabular-nums text-gray-900">{formatEuro(price)}</dd>
                </div>
              ))}
              </dl>
              <p className="mt-0.5 text-right text-sm text-gray-600">im Monat</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export default PriceOptions;
