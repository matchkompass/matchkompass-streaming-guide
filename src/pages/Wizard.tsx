import type { ReactNode } from "react";
import DataError from "@/components/DataError";
import Footer from "@/components/Footer";
import FreeTvNote from "@/components/FreeTvNote";
import Header from "@/components/Header";
import PageHead from "@/components/PageHead";
import SEOHead from "@/components/SEOHead";
import ClubPicker from "@/components/wizard/ClubPicker";
import LeaguePicker from "@/components/wizard/LeaguePicker";
import OwnedPicker from "@/components/wizard/OwnedPicker";
import Result from "@/components/wizard/Result";
import { useBilling } from "@/hooks/useBilling";
import { useCatalog } from "@/hooks/useCatalog";
import { useOwned } from "@/hooks/useOwned";
import { useSelection } from "@/hooks/useSelection";
import { allFree, paidTeams } from "@/lib/nations";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

const Step = ({ number, title, text, children }: { number: number; title: string; text?: string; children?: ReactNode }) => (
  <li className="py-6 first:pt-0 last:pb-0">
    <h2 className="flex items-center gap-3 subheading">
      <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-100 text-base tabular-nums text-green-800">{number}</span>
      {title}
    </h2>
    {text && <p className="mt-1.5 text-gray-700">{text}</p>}
    {children && <div className="mt-4">{children}</div>}
  </li>
);

const Wizard = () => {
  const { clubs, leagues, providers, loading, error } = useCatalog();
  const [billing, setBilling] = useBilling();
  const [owned, setOwned] = useOwned(providers);
  const { selectedClubs, clubLeagues, selectedLeagues, changeClubs, changeLeagues, query } = useSelection(clubs, leagues);
  const started = selectedClubs.length > 0 || selectedLeagues.length > 0;
  const paid = paidTeams(selectedClubs);
  const title = allFree(selectedClubs) ? "Abos für alle anderen Spiele"
    : paid.length === 1 ? `Abos für ${paid[0].name}`
    : selectedClubs.length === 0 && selectedLeagues.length === 1 ? `Abos: ${LEAGUE_SLUG_TO_NAME[selectedLeagues[0]]}`
    : "Abos für deine Auswahl";

  return (
    <div className="page">
      <SEOHead
        title="Abo-Finder: Welche Fußball-Abos brauchst du? | MatchStream"
        description="Verein wählen, Wettbewerbe prüfen, vorhandene Abos anrechnen: Der Abo-Finder zeigt die günstigste Kombination aus Sky, WOW, DAZN, Prime Video und Co."
        canonical="https://matchstream.de/wizard"
        breadcrumbs={[{ name: "Abo-Finder", path: "/wizard" }]}
      />
      <Header />
      <main className="pb-20">
        <PageHead title="Welche Abos brauchst du?" intro="In drei Schritten zur günstigsten Kombination für deine Vereine. Was du schon hast, rechnen wir an." />
        <div className="wrap">
          {error ? <DataError /> : loading ? (
            <p role="status" className="mt-6 min-h-[24rem] text-gray-700">Vereine und Preise werden geladen.</p>
          ) : (
            <div className={started ? "mt-7 grid items-start gap-10 lg:grid-cols-[25rem_minmax(0,1fr)] lg:gap-12" : "mt-7"}>
              <div>
              <ol className="card-focus divide-y divide-gray-100 p-4 sm:p-6">
                <Step number={1} title="Wen willst du sehen?">
                  <ClubPicker
                    label="Verein oder Nationalteam suchen, auch mehrere"
                    clubs={clubs}
                    selected={selectedClubs}
                    onChange={changeClubs}
                    leagues={leagues.map(l => l.league_slug).filter(slug => !selectedLeagues.includes(slug))}
                    onSelectLeague={slug => changeLeagues([...selectedLeagues, slug])}
                    tiles={started ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-3 xl:grid-cols-6"}
                    showTiles={!started}
                  />
                </Step>
                <Step
                  number={2}
                  title="Welche Wettbewerbe?"
                  text={clubLeagues.length > 0 ? "Hier spielt dein Team mit. Wähle ab, was dir nicht wichtig ist." : undefined}
                >
                  <LeaguePicker leagues={leagues} providers={providers} clubLeagues={clubLeagues} selected={selectedLeagues} onChange={changeLeagues} wide={!started} />
                </Step>
                <Step
                  number={3}
                  title="Hast du schon ein Abo?"
                  text={selectedLeagues.length > 0 ? "Kreuz es an, dann zählt es im Ergebnis nicht mehr zum Preis." : "Sobald ein Verein oder Wettbewerb gewählt ist, stehen hier die passenden Abos."}
                >
                  {selectedLeagues.length > 0 && <OwnedPicker providers={providers} leagues={leagues} selectedLeagues={selectedLeagues} owned={owned} onChange={setOwned} />}
                </Step>
              </ol>
              {started && (
                <div className="sticky bottom-3 z-20 mt-4 lg:hidden">
                  <a href="#ergebnis" className="btn w-full shadow-lg">Zum Ergebnis</a>
                </div>
              )}
              </div>
              {started && (
                <section id="ergebnis" aria-label="Ergebnis" className="scroll-mt-4 lg:sticky lg:top-4">
                  <FreeTvNote clubs={selectedClubs} className="mb-8" />
                  <Result
                    title={title}
                    providers={providers}
                    leagues={leagues}
                    selected={selectedLeagues}
                    compare={query}
                    team={selectedClubs.length > 0}
                    billing={billing}
                    onBillingChange={setBilling}
                    owned={owned}
                  />
                </section>
              )}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Wizard;
