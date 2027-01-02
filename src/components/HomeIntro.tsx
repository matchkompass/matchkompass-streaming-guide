import { CalendarDays, Check, ListChecks, Table2, Tv } from "lucide-react";
import { Link } from "react-router-dom";
import ClubExamples from "@/components/ClubExamples";
import { useCatalog } from "@/hooks/useCatalog";
import { CURRENT_SEASON } from "@/lib/season";

/** Ausschnitt eines Spielfelds von oben. Linien nur dort, wo kein Text steht. */
const Pitch = () => (
  <svg aria-hidden viewBox="0 0 1376 420" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 -z-10 h-full w-full">
    <g className="fill-white/35">{[0, 2, 4, 6].map(i => <rect key={i} x={i * 172} width="172" height="420" />)}</g>
    <g fill="none" strokeWidth="3" className="hidden stroke-white lg:block">
      <path d="M712 0v420M712 60a150 150 0 0 1 0 300" />
      <path d="M1376 20h-190v380h190M1376 120h-70v180h70M1186 150a90 90 0 0 0 0 120" />
    </g>
  </svg>
);

/** Einstieg der Startseite: was MatchStream macht, ein Beispiel dazu, darunter die vier Wege hinein */
const HomeIntro = () => {
  const { providers } = useCatalog();
  const providerCount = new Set(providers.map(p => p.provider_name)).size;
  const facts = [
    providers.length > 0 && `${providers.length} Abos von ${providerCount} Anbietern`,
    "Kostenlos und ohne Anmeldung",
    "Reihenfolge nie nach Provision",
  ].filter(Boolean);
  const ways = [
    { to: "/wizard", Icon: ListChecks, name: "Abo-Finder", text: "Günstigste Abos für deine Vereine" },
    { to: "/vergleich", Icon: Table2, name: "Vergleich", text: providers.length > 0 ? `Alle ${providers.length} Abos nebeneinander` : "Alle Abos nebeneinander" },
    { to: "/streaming-provider", Icon: Tv, name: "Anbieter", text: "Was jeder zeigt und kostet" },
    { to: "/deals", Icon: CalendarDays, name: "TV-Rechte", text: `Wer ${CURRENT_SEASON} was überträgt` },
  ];

  return (
    <>
      <div className="px-2 pt-2 sm:px-4 sm:pt-3">
        <div className="relative isolate mx-auto max-w-[86rem] overflow-hidden rounded-3xl bg-gradient-to-b from-green-200/70 to-green-100/60">
          <Pitch />
          <div className="mx-auto flex max-w-[78rem] items-center justify-between gap-12 px-2 pb-20 pt-7 max-lg:text-center sm:pb-[5.5rem] sm:pt-10 lg:px-4">
            <div className="mx-auto max-w-2xl lg:mx-0 lg:max-w-[36rem]">
              <h1 className="text-balance title-xl">Wo läuft dein Verein live?</h1>
              <p className="mt-3 text-pretty text-gray-700 sm:text-lg">
                MatchStream vergleicht Fußball-Abos: wer welche Spiele zeigt, was das im Monat kostet und was für deinen Verein am günstigsten ist.
              </p>
              <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm text-gray-700 max-lg:justify-center max-sm:hidden lg:flex-col">
                {facts.map(fact => <li key={String(fact)} className="flex items-center gap-1.5"><Check aria-hidden className="h-4 w-4 text-green-700" />{fact}</li>)}
              </ul>
            </div>
            <ClubExamples className="w-[29rem] shrink-0 max-lg:hidden" />
          </div>
        </div>
      </div>

      <nav aria-label="Was du hier machen kannst" className="wrap relative -mt-14 sm:-mt-12">
        <ul className="card grid grid-cols-2 gap-px overflow-hidden bg-gray-200/80 lg:grid-cols-4">
          {ways.map(({ to, Icon, name, text }) => (
            <li key={to} className="flex bg-white">
              <Link to={to} className="flex flex-1 gap-2.5 p-3 transition-colors hover:bg-green-50 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-green-700 sm:gap-3.5 sm:p-5">
                <Icon aria-hidden strokeWidth={1.75} className="mt-0.5 h-5 w-5 shrink-0 text-green-700 sm:h-6 sm:w-6" />
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-gray-900 sm:text-base">{name}</span>
                  <span className="block text-xs text-gray-600 sm:text-sm">{text}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
};

export default HomeIntro;
