import ProviderButton from "@/components/ProviderButton";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";

/** Ein Knopf je Anbieter einer Kombination. Zwei Tarife desselben Anbieters bucht man an einer Stelle. */
const OfferButtons = ({ packages, fixed, className = "" }: {
  packages: StreamingProviderEnhanced[];
  /** Ab Tabletbreite alle gleich breit, statt die Zeile zu füllen */
  fixed?: boolean;
  className?: string;
}) => (
  <span className={`flex flex-wrap gap-2 ${className}`}>
    {packages
      .filter((pkg, i) => packages.findIndex(p => p.provider_name === pkg.provider_name) === i)
      .map(pkg => <ProviderButton key={pkg.streamer_id} provider={pkg} small className={`flex-1 ${fixed ? "sm:w-44 sm:flex-none" : ""}`} />)}
  </span>
);

export default OfferButtons;
