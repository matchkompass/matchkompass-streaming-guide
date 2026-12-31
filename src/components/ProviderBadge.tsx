import { providerColor, providerLabel } from "@/lib/providerColor";

/** Kachel mit Anfangsbuchstaben in der Farbe des Anbieters */
const ProviderBadge = ({ provider, className = "h-11 w-11 text-lg" }: { provider: { provider_name: string }; className?: string }) => {
  const color = providerColor(provider);
  return (
    <span aria-hidden className={`flex shrink-0 items-center justify-center rounded-xl font-medium ${className}`} style={{ color, backgroundColor: `${color}1a` }}>
      {providerLabel(provider)[0]?.toUpperCase()}
    </span>
  );
};

export default ProviderBadge;
