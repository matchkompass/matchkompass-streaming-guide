import type { AdPlacement } from "@/lib/ads";

// Google-Anzeigen (AdSense). Solange die Kennung leer ist, lädt MatchStream nichts von Google.
// Vor dem Einschalten: Datenschutztext und public/ads.txt ergänzen, sonst schlägt tests/adsense.test.ts fehl.
export const ADSENSE_ID: string = ""; // "ca-pub-…"
/** Nummer des Anzeigenblocks je Platz, aus dem AdSense-Konto */
export const ADSENSE_SLOTS: Partial<Record<AdPlacement, string>> = {};

declare global {
  interface Window {
    adsbygoogle?: unknown[];
    googlefc?: { callbackQueue?: unknown[]; showRevocationMessage?: () => void };
  }
}

export const loadAdsense = () => {
  if (!ADSENSE_ID || document.getElementById("adsense")) return;
  const script = document.createElement("script");
  script.id = "adsense";
  script.async = true;
  script.crossOrigin = "anonymous";
  script.src = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_ID}`;
  document.head.appendChild(script);
};

/** Öffnet die Einwilligung von Google erneut, damit man sie ändern oder widerrufen kann */
export const openConsent = () => {
  loadAdsense();
  const fc = (window.googlefc ??= {});
  (fc.callbackQueue ??= []).push({ CONSENT_API_READY: () => window.googlefc?.showRevocationMessage?.() });
};
