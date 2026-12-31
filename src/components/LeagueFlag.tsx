import type { ReactNode } from "react";
import { COUNTRY_FLAGS, star } from "@/components/countryFlags";

const CUP = "M11 5h8v1.500h2.200c0 2.700-1 4.300-2.900 4.600-.6 1-1.400 1.500-2.300 1.700v1.700h2.200V16h-6.400v-1.500H14v-1.700c-.9-.2-1.700-.7-2.300-1.700-1.900-.3-2.900-1.900-2.900-4.600H11z";
const cup = (color: string) => <><rect width="30" height="20" fill={color} /><path fill="#fff" d={CUP} /></>;
const { de, england, es, it, fr, nl, pt, tr, sa, us } = COUNTRY_FLAGS;
const globe = (color: string) => <><rect width="30" height="20" fill={color} /><g fill="none" stroke="#fff" strokeWidth="1.200"><circle cx="15" cy="10" r="6.500" /><ellipse cx="15" cy="10" rx="2.800" ry="6.500" /><path d="M8.500 10h13" /></g></>;

// Internationale Wettbewerbe haben keine Flagge, ihre Logos sind geschützt. Sie bekommen Stern, Pokal oder Weltkugel.
const FLAGS: Record<string, ReactNode> = {
  bundesliga: de, second_bundesliga: de, third_bundesliga: de, dfb_pokal: de,
  premier_league: england, fa_cup: england, efl_cup: england,
  la_liga: es, copa_del_rey: es,
  serie_a: it, coppa_italia: it,
  ligue_1: fr, coupe_de_france: fr,
  eredevise: nl, liga_portugal: pt, sueper_lig: tr, saudi_pro_league: sa, mls: us,
  champions_league: <><rect width="30" height="20" fill="#14285a" /><polygon fill="#fff" points={star(15, 10.6, 7)} /></>,
  europa_league: cup("#c2570c"),
  conference_league: cup("#127a40"),
  club_world_cup: globe("#0f5e78"),
  nations_league: cup("#3730a3"),
  em_qualifikation: cup("#0369a1"),
  frauen_wm: globe("#86198f"),
};

/** Landesflagge oder Zeichen eines Wettbewerbs, immer im selben Format */
const LeagueFlag = ({ slug, className = "h-4 w-6" }: { slug: string; className?: string }) => (
  <svg aria-hidden viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" className={`shrink-0 rounded-[3px] shadow-[0_0_0_1px_rgb(17_24_39/0.12)] ${className}`}>
    {FLAGS[slug] ?? cup("#4b5563")}
  </svg>
);

export default LeagueFlag;
