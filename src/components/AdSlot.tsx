import { useLocation } from "react-router-dom";
import GoogleAd from "@/components/GoogleAd";
import { ADSENSE_ID, ADSENSE_SLOTS } from "@/lib/adsense";
import { AD_PLACES, currentAd, type AdPlacement } from "@/lib/ads";

/** Werbeplatz. Eigene Buchungen gehen vor, sonst füllt Google den Platz, falls eingeschaltet. Anzeigen sind immer gekennzeichnet. */
const AdSlot = ({ placement, narrow, className = "" }: { placement: AdPlacement; narrow?: boolean; className?: string }) => {
  const { search } = useLocation();
  const ad = currentAd(placement);

  const slot = ADSENSE_SLOTS[placement];
  if (!ad && ADSENSE_ID && slot) return <GoogleAd slot={slot} className={className} />;

  if (!ad) {
    return import.meta.env.DEV && new URLSearchParams(search).has("werbeplaetze") ? (
      <aside className={`rounded-2xl border-2 border-dashed border-gray-400 bg-white p-5 text-gray-700 ${className}`}>
        <p className="text-sm">Anzeige</p>
        <p className="mt-1 font-bold text-gray-900">Freier Werbeplatz</p>
        <p className="text-sm">{AD_PLACES[placement]}</p>
      </aside>
    ) : null;
  }

  return (
    <aside aria-label="Anzeige" className={`card overflow-hidden ${narrow || !ad.image ? "" : "sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"} ${className}`}>
      {ad.image && <img src={ad.image} alt="" loading="lazy" className="aspect-[16/9] h-full w-full object-cover" />}
      <div className="p-5">
        <p className="text-sm text-gray-600">Anzeige von {ad.advertiser}</p>
        <p className="mt-1 text-lg font-bold leading-snug text-gray-900">{ad.headline}</p>
        {ad.text && <p className="mt-1.5 text-gray-700">{ad.text}</p>}
        <a href={ad.url} target="_blank" rel="sponsored nofollow noopener" className="btn-outline mt-4">{ad.button}</a>
      </div>
    </aside>
  );
};

export default AdSlot;
