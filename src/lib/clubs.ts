import type { Club } from "@/hooks/useClubs";
import { CLUB_FORMS } from "./clubColors.ts";

const COMPETITIONS = [
  "bundesliga", "second_bundesliga", "third_bundesliga", "dfb_pokal",
  "champions_league", "europa_league", "conference_league", "club_world_cup",
  "premier_league", "fa_cup", "efl_cup", "la_liga", "copa_del_rey", "serie_a", "coppa_italia",
  "ligue_1", "coupe_de_france", "eredevise", "liga_portugal", "sueper_lig", "mls", "saudi_pro_league",
  "nations_league", "em_qualifikation", "frauen_wm",
] as const;

/** Wettbewerbe, an denen der Verein teilnimmt */
export const getClubCompetitions = (club: Club): string[] => COMPETITIONS.filter(slug => club[slug] === true);

/** Fakten für die Vereinsseite. Steht „Unknown Stadium“ in der Datenbank, sind auch Ort, Plätze und Gründung nur Platzhalter. */
export const getClubFacts = (club: Club): [string, string][] => {
  if (!club.stadium_name || club.stadium_name === "Unknown Stadium") return [];
  const facts: [string, string | null | undefined][] = [
    ["Stadion", club.stadium_name],
    ["Plätze", club.stadium_capacity?.toLocaleString("de-DE")],
    ["Gegründet", club.founded_year?.toString()],
    ["Mitglieder", club.members_count?.toLocaleString("de-DE")],
  ];
  return facts.filter((fact): fact is [string, string] => !!fact[1]);
};

// So heißt der Verein im Gespräch. Alle anderen verlieren nur Vereinsform und Jahreszahl („SC Freiburg“ wird „Freiburg“).
const SHORT_NAMES: Record<string, string> = {
  "fc-bayern-münchen": "Bayern", "bayer-04-leverkusen": "Leverkusen", "eintracht-frankfurt": "Frankfurt",
  "borussia-dortmund": "Dortmund", "rb-leipzig": "Leipzig", "sv-werder-bremen": "Bremen",
  "borussia-mönchengladbach": "Gladbach", "hamburger-sv": "Hamburg", "holstein-kiel": "Kiel", "karlsruher-sc": "Karlsruhe",
  "hertha-bsc": "Hertha", "spvgg-greuther-fürth": "Fürth", "fortuna-düsseldorf": "Düsseldorf",
  "eintracht-braunschweig": "Braunschweig", "arminia-bielefeld": "Bielefeld", "dynamo-dresden": "Dresden",
  "sc-preußen-münster": "Münster", "ssv-jahn-regensburg": "Regensburg", "fc-energie-cottbus": "Cottbus",
  "hansa-rostock": "Rostock", "rot-weiss-essen": "Essen", "sv-wehen-wiesbaden": "Wiesbaden",
  "tsv-1860-münchen": "1860 München", "alemannia-aachen": "Aachen", "fc-erzgebirge-aue": "Aue", "waldhof-mannheim": "Mannheim",
  "borussia-dortmund-ii": "Dortmund II", "sg-sonnenhof-grossaspach": "Großaspach", "wuerzburger-kickers": "Würzburg",
  "manchester-city": "Man City", "manchester-united": "Man United", "newcastle-united": "Newcastle",
  "nottingham-forest": "Nottingham", "brighton-and-hove-albion": "Brighton", "west-ham-united": "West Ham",
  "wolverhampton-wanderers": "Wolverhampton", "tottenham-hotspur": "Tottenham", "leicester-city": "Leicester",
  "ipswich-town": "Ipswich", "coventry-city": "Coventry", "hull-city": "Hull", "leeds-united": "Leeds",
  "deportivo-alavés": "Alavés", "deportivo-la-coruna": "La Coruña", "rc-celta-de-vigo": "Celta Vigo",
  "paris-saint-germain": "Paris Saint-Germain", "paris-fc": "Paris FC", "olympique-de-marseille": "Marseille",
  "olympique-lyonnais": "Lyon", "stade-brestois": "Brest", "stade-rennais": "Rennes", "stade-de-reims": "Reims",
  "inter-milan": "Inter Mailand", "as-roma": "AS Rom", "ssc-napoli": "Neapel", "torino-fc": "Turin", "venezia-fc": "Venedig",
  "ogc-nice": "Nizza", "rc-strasbourg": "Straßburg", "ac-milan": "AC Mailand", "psv-eindhoven": "PSV Eindhoven",
  "los-angeles-fc": "Los Angeles FC", "st-louis-city-sc": "St. Louis", "san-jose-earthquakes": "San José",
  "new-england-revolution": "New England", "vancouver-whitecaps": "Vancouver", "minnesota-united-fc": "Minnesota",
  "seattle-sounders-fc": "Seattle", "portland-timbers": "Portland", "philadelphia-union": "Philadelphia",
  "houston-dynamo": "Houston", "colorado-rapids": "Colorado", "columbus-crew": "Columbus", "atlanta-united-fc": "Atlanta",
  "orlando-city-sc": "Orlando", "chicago-fire-fc": "Chicago", "montreal-impact": "Montreal",
  "istanbul-basaksehir": "Başakşehir", "caykur-rizespor": "Rizespor",
};

export const shortName = ({ slug, name }: Pick<Club, "slug" | "name">): string => {
  const full = name ?? "";
  if (slug && SHORT_NAMES[slug]) return SHORT_NAMES[slug];
  const words = full.split(" ").filter(word => !CLUB_FORMS.has(word.toLowerCase()) && !/^\d+\.?$/.test(word));
  return words.join(" ") || full;
};

// Schnellwahl auf Startseite und im Vergleich, in dieser Reihenfolge. Alle anderen findet die Suche.
export const TOP_BUNDESLIGA = ["fc-bayern-münchen", "borussia-dortmund", "fc-schalke-04", "eintracht-frankfurt", "1-fc-köln"];
export const TOP_INTERNATIONAL = ["real-madrid", "fc-barcelona", "liverpool", "manchester-city", "paris-saint-germain"];

/** Die Vereine zu den Adressen, in deren Reihenfolge */
export const pickClubs = (clubs: Club[], slugs: string[]): Club[] => slugs.flatMap(slug => clubs.find(club => club.slug === slug) ?? []);

/** Nach Kurznamen: Köln steht bei K, nicht unter „1. FC“ */
export const byShortName = (clubs: Club[]): Club[] => [...clubs].sort((a, b) => shortName(a).localeCompare(shortName(b), "de"));

// Kurznamen, die Fans tippen, die aber nicht im Vereinsnamen stehen
const NICKNAMES: Record<string, string> = {
  "Borussia Dortmund": "bvb", "FC Bayern München": "fcb", "Hamburger SV": "hsv", "FC Schalke 04": "s04",
  "Borussia Mönchengladbach": "bmg", "Eintracht Frankfurt": "sge", "1. FC Köln": "effzeh", "RB Leipzig": "rbl",
  "Paris Saint-Germain": "psg", "AC Milan": "mailand", "Inter Milan": "mailand", "FC Barcelona": "barca",
  "Deutschland": "dfb nationalmannschaft", "Deutschland Frauen": "dfb nationalmannschaft", "Niederlande": "holland",
};

const plain = (text: string) => text.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const spelledOut = (text: string) => text.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue");

/** Wettbewerbe, deren Name den Suchbegriff enthält */
export const searchLeagues = (names: Record<string, string>, slugs: string[], query: string): string[] => {
  const term = plain(query.trim());
  return term ? slugs.filter(slug => plain(names[slug] ?? "").includes(term)) : [];
};

/** Findet „München“ auch über „munchen“ und „muenchen“. Treffer am Wortanfang stehen oben. */
export const searchClubs = (clubs: Club[], query: string): Club[] => {
  const term = plain(query.trim());
  if (!term) return [];
  return clubs
    .map(club => {
      const name = club.name ?? "";
      const names = `${name} ${shortName(club)}`;
      const text = ` ${plain(names)} ${plain(spelledOut(names))} ${NICKNAMES[name] ?? ""}`;
      return { club, rank: text.includes(` ${term}`) ? 0 : text.includes(term) ? 1 : 2 };
    })
    .filter(({ rank }) => rank < 2)
    .sort((a, b) => a.rank - b.rank)
    .map(({ club }) => club);
};
