import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import ClubBadge from "@/components/ClubBadge";
import StackBar from "@/components/StackBar";
import { useCatalog } from "@/hooks/useCatalog";
import { clubCode } from "@/lib/clubColors";
import { getClubCompetitions, pickClubs } from "@/lib/clubs";
import { coverageText, list } from "@/lib/combinationText";
import { formatEuro } from "@/lib/format";
import { providerColor } from "@/lib/providerColor";
import { recommend } from "@/lib/wizard";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

// Von Hand gewählt, damit ein, zwei und drei Abos vorkommen. Der erste steht auch im fertigen HTML vorn.
const EXAMPLES = ["borussia-dortmund", "real-madrid", "1-fc-köln", "paris-saint-germain", "hertha-bsc"];
const SECONDS = 5;

/** Was MatchStream ausrechnet, an fünf Vereinen im Wechsel. Zeigt man darauf oder wählt einen Verein, bleibt die Karte stehen. */
const ClubExamples = ({ className = "" }: { className?: string }) => {
  const { clubs, leagues, providers } = useCatalog();
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [chosen, setChosen] = useState(false);

  const examples = useMemo(() => pickClubs(clubs, EXAMPLES).flatMap(club => {
    const competitions = getClubCompetitions(club);
    const [best] = recommend(providers, leagues, competitions, "yearly").options;
    return best ? [{ club, best, competitions }] : [];
  }), [clubs, leagues, providers]);

  useEffect(() => {
    if (hovered || focused || chosen || examples.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => setActive(i => (i + 1) % examples.length), SECONDS * 1000);
    return () => clearInterval(timer);
  }, [hovered, focused, chosen, examples.length]);

  if (!examples.length) return null;

  return (
    <div
      className={`card p-5 ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      {/* Alle liegen übereinander, so bestimmt der höchste Inhalt die Höhe und beim Wechsel springt nichts */}
      <div className="grid">
        {examples.map(({ club, best, competitions }, i) => (
          <div key={club.slug} className={`relative flex flex-col transition-opacity duration-500 [grid-area:1/1] motion-reduce:transition-none ${i === active ? "" : "invisible opacity-0"}`}>
            <div className="flex items-center gap-3">
              <ClubBadge slug={club.slug} className="h-8 w-12" />
              <div className="min-w-0">
                <p className="font-medium text-gray-900">
                  <Link to={`/club/${club.slug}?laufzeit=12`} className="after:absolute after:inset-0 hover:text-green-800">{club.name}</Link>
                </p>
                <p className="text-sm text-gray-600">{list(competitions.map(slug => LEAGUE_SLUG_TO_NAME[slug]))}</p>
              </div>
            </div>
            <div className="mt-4">
              <StackBar
                total={best.total}
                parts={best.packages.map(p => ({
                  id: p.streamer_id,
                  label: p.name,
                  color: providerColor(p),
                  value: best.leagues.flatMap(l => l.parts).filter(part => part.package === p).reduce((sum, part) => sum + part.games, 0),
                }))}
              />
            </div>
            <div className="mt-auto flex items-end justify-between gap-4 pt-4 text-sm text-gray-600">
              <p>{coverageText(best, true)}<br />12 Monate Laufzeit</p>
              <p className="text-right"><span className="block price">{formatEuro(best.price)}</span>im Monat</p>
            </div>
          </div>
        ))}
      </div>
      <ul aria-label="Anderes Beispiel zeigen" className="mt-4 flex gap-1 border-t border-gray-100 pt-3">
        {examples.map(({ club }, i) => (
          <li key={club.slug}>
            <button
              type="button"
              aria-label={`${clubCode(club.slug ?? "")}, ${club.name}`}
              aria-pressed={i === active}
              onClick={() => { setActive(i); setChosen(true); }}
              className={`flex rounded-lg border p-1.5 transition-colors ${i === active ? "border-green-700 bg-green-50" : "border-transparent hover:bg-gray-100"}`}
            >
              <ClubBadge slug={club.slug} className="h-6 w-9" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default ClubExamples;
