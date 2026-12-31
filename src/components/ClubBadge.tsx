import { COUNTRY_FLAGS } from "@/components/countryFlags";
import { clubColors } from "@/lib/clubColors";
import { NATIONS } from "@/lib/nations";

/** Runde Scheibe: zwei Vereinsfarben oder die Flagge eines Nationalteams. Vereinslogos sind geschützt, Farben nicht. */
const ClubBadge = ({ slug, className = "h-8 w-8" }: { slug: string; className?: string }) => {
  if (slug in NATIONS) return (
    <svg aria-hidden viewBox="0 0 30 20" preserveAspectRatio="xMidYMid slice" className={`shrink-0 rounded-full shadow-[0_0_0_1px_rgb(17_24_39/0.12)] ${className}`}>
      {COUNTRY_FLAGS[NATIONS[slug]]}
    </svg>
  );
  const [first, second] = clubColors(slug);
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={`shrink-0 ${className}`}>
      <circle cx="12" cy="12" r="11" fill={first} />
      <path d="M12 1a11 11 0 0 1 0 22z" fill={second} transform="rotate(45 12 12)" />
      <circle cx="12" cy="12" r="11" fill="none" stroke="rgb(17 24 39 / 0.18)" />
    </svg>
  );
};

export default ClubBadge;
