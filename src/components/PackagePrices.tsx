import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { formatEuro } from "@/lib/format";
import type { PackageDetails } from "@/lib/wizard";

interface PackagePricesProps {
  details: PackageDetails<StreamingProviderEnhanced>;
  large?: boolean;
}

/** Beide Laufzeiten nebeneinander, soweit es sie gibt */
const PackagePrices = ({ details: { monthly, yearly }, large }: PackagePricesProps) => {
  const prices = [[monthly, "monatlich kündbar"], [yearly, "bei 12 Monaten Laufzeit"]] as const;
  return (
    <dl className={large ? "flex flex-wrap gap-x-12 gap-y-4" : "grid grid-cols-2 gap-x-4"}>
      {prices.map(([price, term]) => price !== null && (
        <div key={term} className={`flex flex-col-reverse justify-end ${large ? "" : term === prices[1][1] ? "lg:col-start-2" : ""}`}>
          <dt className={large ? "text-gray-600" : "text-sm text-gray-600"}>{large && "im Monat, "}{term}</dt>
          <dd className={`font-bold tabular-nums tracking-tight text-gray-900 ${large ? "text-4xl" : "text-xl"}`}>{formatEuro(price)}</dd>
        </div>
      ))}
      {monthly === null && yearly === null && <div><dt className="sr-only">Preis</dt><dd className="text-gray-700">Preis nicht bekannt</dd></div>}
    </dl>
  );
};

export default PackagePrices;
