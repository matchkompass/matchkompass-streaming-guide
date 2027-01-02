import type { Combination, Package } from "@/lib/wizard";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

export const count = (value: number) => value.toLocaleString("de-DE");

export const list = (names: string[]) => names.join(", ").replace(/, ([^,]*)$/, " und $1");

export const packageNames = (combination: Combination<Package & { name: string }>) =>
  combination.packages.map(p => p.name).join(" + ");

/** Mit scope steht dabei, über wie viele Wettbewerbe gezählt ist. Sonst liest sich „Alle 572 Spiele“ unter einem Vereinsnamen wie 572 Spiele dieses Vereins. */
export const coverageText = ({ covered, total, leagues }: Combination<Package>, scope = false) => {
  const named = (shown: boolean) => list(leagues.filter(l => l.partial && l.covered > 0 === shown).map(l => LEAGUE_SLUG_TO_NAME[l.slug]));
  const partial = named(true);
  const missing = named(false);
  const counted = leagues.filter(l => !l.partial && l.total > 0).length;
  if (!total) return `Ausgewählte Spiele der ${partial}`;
  return (covered === total ? `Alle ${count(total)} Spiele` : `${count(covered)} von ${count(total)} Spielen`)
    + (scope && counted > 1 ? ` in ${counted} Wettbewerben` : "")
    + (partial && `, dazu ausgewählte Spiele der ${partial}`)
    + (missing && `, ohne ${missing}`);
};
