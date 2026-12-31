export type AdPlacement = "startseite" | "wettbewerb" | "verein" | "vergleich" | "anbieter";

export const AD_PLACES: Record<AdPlacement, string> = {
  startseite: "Startseite, unter den beliebten Ligen",
  wettbewerb: "Seiten zu Ligen und Wettbewerben",
  verein: "Vereinsseiten",
  vergleich: "Vergleich, unter der Tabelle",
  anbieter: "Anbieterübersicht",
};

export interface Ad {
  placement: AdPlacement;
  advertiser: string;
  headline: string;
  text?: string;
  button: string;
  url: string;
  /** Bild aus public/, z. B. "/anzeigen/kunde.jpg" */
  image?: string;
  /** Laufzeit, JJJJ-MM-TT, beide Tage zählen mit */
  from: string;
  until: string;
}

// Gebuchte Anzeigen. Ein Platz ohne laufende Anzeige bleibt auf der Seite unsichtbar.
// Die Plätze zeigt http://127.0.0.1:8848/?werbeplaetze (nur beim Entwickeln, nie auf der echten Seite).
export const ADS: Ad[] = [];

export const currentAd = (placement: AdPlacement, ads = ADS, today = new Date().toLocaleDateString("sv-SE")): Ad | undefined =>
  ads.find(ad => ad.placement === placement && ad.from <= today && today <= ad.until);
