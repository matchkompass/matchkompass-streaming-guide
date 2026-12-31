// Angebote ohne Enddatum gelten als laufend, der Endtag selbst zählt noch mit
export const isDealCurrent = (deal: { end_date?: string | null }): boolean =>
  !deal.end_date || deal.end_date.slice(0, 10) >= new Date().toLocaleDateString("sv-SE");
