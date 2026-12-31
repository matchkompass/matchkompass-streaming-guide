const SAME_FLAG = [
  ["bundesliga", "second_bundesliga", "third_bundesliga", "dfb_pokal"],
  ["premier_league", "fa_cup", "efl_cup"],
  ["la_liga", "copa_del_rey"],
  ["serie_a", "coppa_italia"],
  ["ligue_1", "coupe_de_france"],
];

/** Je Flagge ein Wettbewerb, damit in einer Reihe nicht dreimal Deutschland steht */
export const uniqueFlags = (slugs: string[]) =>
  slugs.filter((slug, i) => slugs.findIndex(s => s === slug || SAME_FLAG.some(group => group.includes(s) && group.includes(slug))) === i);
