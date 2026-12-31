import { useEffect } from "react";
import { ADSENSE_ID, loadAdsense } from "@/lib/adsense";

/** Anzeigenblock von Google. Bleibt er leer, blendet index.css ihn samt Überschrift aus. */
const GoogleAd = ({ slot, className = "" }: { slot: string; className?: string }) => {
  useEffect(() => {
    loadAdsense();
    (window.adsbygoogle ??= []).push({});
  }, []);

  return (
    <aside aria-label="Anzeigen" className={`google-ad ${className}`}>
      <p className="mb-2 text-sm text-gray-600">Anzeigen</p>
      <ins className="adsbygoogle block no-underline" data-ad-client={ADSENSE_ID} data-ad-slot={slot} data-ad-format="auto" data-full-width-responsive="true" />
    </aside>
  );
};

export default GoogleAd;
