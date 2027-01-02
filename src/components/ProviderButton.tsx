import { Link } from "react-router-dom";
import type { StreamingProviderEnhanced } from "@/hooks/useStreamingEnhanced";
import { providerLabel } from "@/lib/providerColor";

interface ProviderButtonProps {
  provider: StreamingProviderEnhanced;
  /** Für Listen: schmaler und nur umrandet, damit nicht jede Zeile gleich laut ist */
  small?: boolean;
  /** Im Vergleich: kurz wie small, aber gefüllt. Dort ist es der einzige Knopf je Abo. */
  solid?: boolean;
  className?: string;
}

/** Zum Anbieter. Das Sternchen kennzeichnet den Werbelink, erklärt wird es auf derselben Seite. */
const ProviderButton = ({ provider, small, solid, className = "" }: ProviderButtonProps) => provider.affiliate_url ? (
  <a
    href={provider.affiliate_url}
    target="_blank"
    rel="sponsored nofollow noopener"
    className={`${!small ? "btn" : solid ? "btn px-3" : "btn-outline px-3 text-sm"} whitespace-nowrap ${className}`}
  >
    {small ? `Zu ${providerLabel(provider)}*` : `Bei ${providerLabel(provider)} abschließen*`}
  </a>
) : (
  <Link to={`/streaming-provider/${provider.slug}`} className={`btn-outline whitespace-nowrap ${small ? "text-sm" : ""} ${className}`}>
    {provider.name} ansehen
  </Link>
);

export default ProviderButton;
