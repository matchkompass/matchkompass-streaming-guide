import { Link } from "react-router-dom";
import type { Club } from "@/hooks/useClubs";
import { FREE_TV } from "@/lib/nations";

/** Was von den gewählten Teams ohne Abo läuft. Steht vor der Empfehlung. */
const FreeTvNote = ({ clubs, compact, className = "" }: { clubs: Club[]; compact?: boolean; className?: string }) => {
  if (compact) return clubs.map(({ slug }) => slug && slug in FREE_TV && (
    <p key={slug} className={`rounded-xl border border-green-700/25 bg-green-50 px-4 py-2.5 text-gray-900 ${className}`}>
      <strong className="font-semibold">{FREE_TV[slug].title}.</strong>{" "}
      <Link to={`/club/${slug}`} className="text-link">Sender und Termine</Link>
    </p>
  ));
  const today = new Date().toISOString().slice(0, 10);
  return clubs.map(({ slug }) => FREE_TV[slug ?? ""]).map(info => info && (
    <section key={info.title} className={`rounded-2xl border border-green-700/25 bg-green-50 p-5 sm:p-6 ${className}`}>
      <h2 className="text-xl font-bold tracking-tight text-gray-900">{info.title}</h2>
      <p className="mt-1.5 max-w-prose text-gray-700">{info.text}</p>
      <ul aria-label="Nächste Spiele" className="mt-3 divide-y divide-green-700/15">
        {info.games.filter(({ until }) => until >= today).map(({ date, what, on }) => (
          <li key={date} className="flex flex-wrap items-baseline gap-x-4 py-2.5">
            <span className="w-full tabular-nums text-gray-700 sm:w-40">{date}</span>
            <span className="flex-1 font-semibold text-gray-900">{what}</span>
            <span className="font-medium text-green-900">{on}</span>
          </li>
        ))}
      </ul>
    </section>
  ));
};

export default FreeTvNote;
