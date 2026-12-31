// Aktuelle Saison. Beim Saisonwechsel hier anpassen und danach Vereine, Sender und Preise
// auf den Seiten Bundesliga Streaming, Champions League Streaming und Deals prüfen.
export const CURRENT_SEASON = "2026/27";

// Wettbewerbe, die nicht zur Vereinssaison passen. Ihr Name nennt das Jahr schon.
const OWN_DATES: Record<string, string> = {
  em_qualifikation: "von März bis November 2027",
  frauen_wm: "vom 24.06. bis 25.07.2027",
};

export const spanOf = (slug: string) => OWN_DATES[slug] ?? `in der Saison ${CURRENT_SEASON}`;

/** „Bundesliga 2026/27“, aber „Frauen-WM 2027“ */
export const withSeason = (slug: string, name: string) => slug in OWN_DATES ? name : `${name} ${CURRENT_SEASON}`;
