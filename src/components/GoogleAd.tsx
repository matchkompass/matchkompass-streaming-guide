import { useEffect } from "react";
import { ADSENSE_ID, loadAdsense } from "@/lib/adsense";

/**
 * Anzeigenblock von Google. Bleibt er leer, blendet index.css ihn samt Überschrift aus.
 * Ganz oben hat er feste Maße und behält seinen Platz, damit darunter nichts springt.
 */
const GoogleAd = ({ slot, top, className = "" }: { slot: string; top?: boolean; className?: string }) => {
  useEffect(() => {
    loadAdsense();
    (window.adsbygoogle ??= []).push({});
  }, []);

  return (
    <aside aria-label="Anzeigen" className={`${top ? "" : "google-ad"} ${className}`}>
      <p className={`text-gray-600 ${top ? "mb-1 text-xs" : "mb-2 text-sm"}`}>Anzeigen</p>
      {top
        ? <ins className="adsbygoogle mx-auto block h-[50px] w-[320px] max-w-full no-underline md:h-[90px] md:w-[728px]" data-ad-client={ADSENSE_ID} data-ad-slot={slot} />
        : <ins className="adsbygoogle block no-underline" data-ad-client={ADSENSE_ID} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />}
    </aside>
  );
};

export default GoogleAd;
