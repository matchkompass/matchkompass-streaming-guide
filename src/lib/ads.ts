export type AdPlacement = "startseite_oben" | "startseite" | "wettbewerb" | "verein" | "vergleich" | "anbieter";

/** Öffentliche Namen der Plätze, stehen auch auf „Über uns“ */
export const AD_PLACES: Record<AdPlacement, string> = {
  startseite_oben: "Startseite, schmales Banner ganz oben",
  startseite: "Startseite, über der Preistabelle",
  wettbewerb: "Seiten zu Ligen und Wettbewerben",
  verein: "Vereinsseiten",
  vergleich: "Vergleich, unter der Tabelle",
  anbieter: "Anbieterübersicht",
};

/** Eine Zeile der Tabelle „ads“, ohne die internen Spalten */
export interface Ad {
  id: number;
  placement: AdPlacement;
  /** extern: Werbekunde, mit Kennzeichnung. intern: Hinweis auf eine eigene Seite. */
  kind: "extern" | "intern";
  advertiser: string | null;
  /** Ohne Überschrift ist das Bild ein fertiges Banner */
  headline: string | null;
  text: string | null;
  button: string;
  /** https://… oder eine eigene Seite wie /wizard */
  url: string;
  /** Dateinamen im Storage-Ordner „ads“ */
  image_desktop: string | null;
  image_mobile: string | null;
  image_alt: string | null;
  /** Laufzeit, JJJJ-MM-TT, beide Tage zählen mit */
  start_date: string;
  end_date: string;
  /** Laufen mehrere auf einem Platz, gewinnt die kleinste Zahl */
  rank: number;
}

export const AD_COLUMNS = "id, placement, kind, advertiser, headline, text, button, url, image_desktop, image_mobile, image_alt, start_date, end_date, rank";

const TIME_ZONE = "Europe/Berlin";
export const today = () => new Date().toLocaleDateString("sv-SE", { timeZone: TIME_ZONE });

/** Alle laufenden Anzeigen eines Platzes. Zu sehen ist nur die erste, die nächste rückt nach, wenn sie endet. */
export const runningAds = (ads: Ad[], placement: AdPlacement, day = today()): Ad[] =>
  ads
    .filter(ad => ad.placement === placement && ad.start_date <= day && day <= ad.end_date)
    .sort((a, b) => a.rank - b.rank || a.id - b.id);
