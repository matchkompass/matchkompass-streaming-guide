import type { Club } from "@/hooks/useClubs";

// Nationalteams stehen in derselben Tabelle wie Vereine. Zur Adresse gehört hier die Flagge aus countryFlags.tsx.
export const NATIONS: Record<string, string> = {
  "deutschland": "de", "deutschland-frauen": "de",
  "belgien": "be", "bosnien-herzegowina": "ba", "dänemark": "dk", "england": "england", "frankreich": "fr", "georgien": "ge",
  "griechenland": "gr", "irland": "ie", "israel": "il", "italien": "it", "kosovo": "xk", "kroatien": "hr", "niederlande": "nl",
  "nordirland": "northern_ireland", "nordmazedonien": "mk", "norwegen": "no", "österreich": "at", "polen": "pl", "portugal": "pt",
  "rumänien": "ro", "schottland": "scotland", "schweden": "se", "schweiz": "ch", "serbien": "rs", "slowenien": "si", "spanien": "es",
  "tschechien": "cz", "türkei": "tr", "ukraine": "ua", "ungarn": "hu", "wales": "wales",
};

export const isNation = (club: Pick<Club, "slug">) => !!club.slug && club.slug in NATIONS;

/** Nationalteams, die beiden deutschen zuerst */
export const nationsOf = (clubs: Club[]) => {
  const first = Object.keys(NATIONS).slice(0, 2);
  const rank = ({ slug }: Club) => (first.indexOf(slug ?? "") + 3) % 3;
  return clubs.filter(isNation).sort((a, b) => rank(a) - rank(b));
};

export interface FreeInfo {
  title: string;
  /** Ein Satz für die Übersicht */
  short: string;
  text: string;
  /** Für dieses Team ist kein Abo nötig */
  free: boolean;
  games: { until: string; date: string; what: string; on: string }[];
}

// Muss vor jeder Empfehlung stehen: Der Rechner zählt ganze Wettbewerbe und weiß nicht, dass die Spiele dieses Teams kostenlos laufen.
// Stand 31.12.2026. Quellen: sky.de (09. und 11.12.2026), digitalfernsehen.de, zdfheute.de, turi2.de, FIFA
export const FREE_TV: Record<string, FreeInfo> = {
  deutschland: {
    title: "Für Deutschland brauchst du kein Abo",
    short: "Kostenlos bei ARD, ZDF und RTL",
    text: "In der Nations League laufen die Heimspiele bei ARD oder ZDF und die Auswärtsspiele bei RTL. Auch die EM-Qualifikation teilen sich diese drei Sender. Ein Abo brauchst du nur für Spiele der anderen Teams.",
    free: true,
    games: [
      { until: "2027-03-25", date: "25.03.2027, 20:45", what: "Belgien gegen Deutschland", on: "RTL" },
      { until: "2027-03-28", date: "28.03.2027, 20:45", what: "Deutschland gegen Belgien", on: "ARD oder ZDF" },
    ],
  },
  "deutschland-frauen": {
    title: "Bei der WM lohnt es sich, noch zu warten",
    short: "WM 2027 bei MagentaTV, 30 Spiele vielleicht auch bei ARD und ZDF",
    text: "MagentaTV zeigt alle 64 Spiele. ARD und ZDF verhandeln noch über 30 davon (Stand Dezember 2026). Die übrigen Länderspiele der Frauen zeigen ARD und ZDF kostenlos.",
    free: false,
    games: [
      { until: "2027-06-27", date: "27.06.2027", what: "Deutschland gegen Haiti oder Ghana", on: "MagentaTV" },
      { until: "2027-07-02", date: "02.07.2027", what: "Deutschland gegen Südkorea", on: "MagentaTV" },
      { until: "2027-07-07", date: "07.07.2027", what: "Norwegen gegen Deutschland", on: "MagentaTV" },
    ],
  },
};

const isFree = ({ slug }: Club) => !!FREE_TV[slug ?? ""]?.free;

/** Brauchen alle gewählten Teams kein Abo? */
export const allFree = (clubs: Club[]) => clubs.length > 0 && clubs.every(isFree);

/** Teams, für die ein Abo zählt. Neben einem Verein kostet Deutschland nichts extra, allein geht es um die Spiele der anderen Teams. */
export const paidTeams = (clubs: Club[]) => allFree(clubs) ? clubs : clubs.filter(club => !isFree(club));
