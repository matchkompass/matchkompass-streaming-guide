import ProviderButton from "@/components/ProviderButton";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";

/** Ein Knopf je Anbieter einer Kombination. Zwei Tarife desselben Anbieters bucht man an einer Stelle. */
const OfferButtons = ({ packages, className = "" }: { packages: StreamingProviderEnhanced[]; className?: string }) => (
  <span className={`flex flex-wrap gap-2 ${className}`}>
    {packages
      .filter((pkg, i) => packages.findIndex(p => p.provider_name === pkg.provider_name) === i)
      .map(pkg => <ProviderButton key={pkg.streamer_id} provider={pkg} small className="flex-1" />)}
  </span>
);

export default OfferButtons;
