import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { providerColor } from "@/lib/providerColor";

/** Name des Abos mit Farbpunkt, dieselbe Farbe wie in den Balken */
const PackageName = ({ provider }: { provider: StreamingProviderEnhanced }) => (
  <span className="inline-flex items-center gap-2 font-semibold text-gray-900">
    <span aria-hidden className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: providerColor(provider) }} />
    {provider.name}
  </span>
);

export default PackageName;
