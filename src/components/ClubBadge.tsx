import { COUNTRY_FLAGS } from "@/components/countryFlags";
import { clubCode, clubColors } from "@/lib/clubColors";
import { NATIONS } from "@/lib/nations";

/**
 * Kürzel wie auf der Anzeigetafel, umrandet in der Zweitfarbe des Vereins, bei Nationalteams die Flagge. Beides im Format 3:2.
 * Vereinslogos sind geschützt, Farben und Kürzel nicht.
 */
const ClubBadge = ({ slug: address, className = "h-7 w-[2.625rem]" }: { slug: string | null; className?: string }) => {
  const slug = address ?? "";
  if (slug in NATIONS) return (
    <svg aria-hidden viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" className={`shrink-0 rounded-[15%/22%] shadow-[0_0_0_1px_rgb(17_24_39/0.14)] ${className}`}>
      {COUNTRY_FLAGS[NATIONS[slug]]}
    </svg>
  );
  const [text, edge] = clubColors(slug);
  return (
    <svg aria-hidden viewBox="0 0 42 28" className={`shrink-0 ${className}`}>
      <rect x="1" y="1" width="40" height="26" rx="6" fill="#fff" stroke={edge} strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <text x="21" y="18.9" textAnchor="middle" fill={text} fontSize="13.5" fontWeight="600">{clubCode(slug)}</text>
    </svg>
  );
};

export default ClubBadge;
