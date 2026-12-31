import { useId } from "react";
import { COUNTRY_FLAGS } from "@/components/countryFlags";
import { clubCode, clubColors } from "@/lib/clubColors";
import { NATIONS } from "@/lib/nations";

const FRAME = "shrink-0 rounded-[15%/22%] shadow-[0_0_0_1px_rgb(17_24_39/0.14)]";

/**
 * Kürzel in Vereinsfarben wie auf der Anzeigetafel, bei Nationalteams die Flagge. Beides im Format 3:2.
 * Vereinslogos sind geschützt, Farben und Kürzel nicht. Mit `plain` fehlt das Kürzel, für sehr kleine Größen.
 */
const ClubBadge = ({ slug: address, plain, className = "h-7 w-[2.625rem]" }: { slug: string | null; plain?: boolean; className?: string }) => {
  const clip = useId();
  const slug = address ?? "";
  if (slug in NATIONS) return (
    <svg aria-hidden viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" className={`${FRAME} ${className}`}>
      {COUNTRY_FLAGS[NATIONS[slug]]}
    </svg>
  );
  const [ground, stripe, text] = clubColors(slug);
  return (
    <svg aria-hidden viewBox="0 0 42 28" className={`${FRAME} ${className}`}>
      <clipPath id={clip}><rect width="42" height="28" rx="6" /></clipPath>
      <g clipPath={`url(#${clip})`}>
        <rect width="42" height="28" fill={ground} />
        <rect y={plain ? 18 : 23} width="42" height="10" fill={stripe} />
      </g>
      {!plain && <text x="21" y="16.800" textAnchor="middle" fill={text} fontSize="14" fontWeight="700">{clubCode(slug)}</text>}
    </svg>
  );
};

export default ClubBadge;
