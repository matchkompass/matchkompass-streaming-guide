import type { Club } from "@/hooks/useClubs";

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
      const text = ` ${plain(name)} ${plain(spelledOut(name))} ${NICKNAMES[name] ?? ""}`;
      return { club, rank: text.includes(` ${term}`) ? 0 : text.includes(term) ? 1 : 2 };
    })
    .filter(({ rank }) => rank < 2)
    .sort((a, b) => a.rank - b.rank)
    .map(({ club }) => club);
};
