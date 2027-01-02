import { useMemo } from "react";
import { Link } from "react-router-dom";
import CoverageList from "@/components/CoverageList";
import DataError from "@/components/DataError";
import DealList from "@/components/DealList";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PageHead from "@/components/PageHead";
import SEOHead from "@/components/SEOHead";
import { useCatalog } from "@/hooks/useCatalog";
import { useDeals } from "@/hooks/useDeals";
import { CURRENT_SEASON } from "@/lib/season";
import { recommend } from "@/lib/wizard";

// Beim Saisonwechsel oder bei neuen Rechten Texte und Stand anpassen. Die Balken kommen aus der Datenbank.
const CHECKED = "30.12.2026";
const RIGHTS = [
  {
    slug: "bundesliga",
    title: "Bundesliga: Sky und DAZN teilen sich die Spiele",
    text: "Sky und WOW zeigen die Freitagsspiele, die Einzelspiele am Samstag und das Topspiel. DAZN zeigt die Konferenz am Samstag und alle Sonntagsspiele.",
  },
  {
    slug: "champions_league",
    title: "Champions League: DAZN und Prime Video",
    text: "DAZN zeigt den größten Teil, Prime Video ausgewählte Topspiele. Das Finale am 05.06.2027 läuft zusätzlich kostenlos im ZDF.",
  },
];

const Deals = () => {
  const { deals, loading: dealsLoading, error: dealsError } = useDeals();
  const { leagues, providers, loading } = useCatalog();
  const none = !dealsError && !dealsLoading && deals.length === 0;
  const coverage = useMemo(
    () => new Map(RIGHTS.map(({ slug }) => [slug, recommend(providers, leagues, [slug], "monthly").options[0]?.leagues ?? []])),
    [providers, leagues]);

  return (
    <div className="page">
      <SEOHead
        title={none ? `Fußball im TV: Übertragungsrechte ${CURRENT_SEASON} im Überblick | MatchStream` : `Fußball-Streaming: Übertragungsrechte ${CURRENT_SEASON} & Angebote | MatchStream`}
        description={`Wer zeigt ${CURRENT_SEASON} Bundesliga und Champions League? Die Übertragungsrechte im Überblick und was sich ab 2027/28 ändert.`}
        canonical="https://matchstream.de/deals"
      />
      <Header />
      <main className="min-h-[60vh] pb-20">
        <PageHead
          title={`Fußball-TV-Rechte ${CURRENT_SEASON}${none ? "" : " und Angebote"}`}
          intro={none
            ? <>Wer in der Saison {CURRENT_SEASON} was überträgt. Laufende Angebote kennen wir gerade keine, die normalen Preise stehen bei den <Link to="/streaming-provider" className="text-link">Anbietern</Link>.</>
            : `Wer in der Saison ${CURRENT_SEASON} was überträgt, dazu laufende Angebote der Anbieter.`}
        />
        <div className="wrap space-y-14 pt-10">
          {!none && (
            <section aria-labelledby="angebote">
              <h2 id="angebote" className="mb-5 heading">Aktuelle Angebote</h2>
              {dealsError ? <DataError /> : dealsLoading
                ? <p role="status" className="text-gray-700">Angebote werden geladen.</p>
                : <DealList deals={deals} />}
            </section>
          )}

          <section aria-labelledby="rechte">
            <h2 id="rechte" className="heading">Wer überträgt was</h2>
            <p className="mt-2 text-gray-600">Stand {CHECKED}</p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {RIGHTS.map(({ slug, title, text }) => (
                <article key={slug} className="card flex flex-col p-5 sm:p-6">
                  <h3 className="subheading">{title}</h3>
                  <p className="mb-5 mt-2 text-gray-700">{text}</p>
                  <div className={`mt-auto ${loading ? "min-h-[4.5rem]" : ""}`}><CoverageList leagues={coverage.get(slug) ?? []} linked /></div>
                </article>
              ))}
              <article className="card p-5 sm:p-6 md:col-span-2">
                <h3 className="subheading">Ab 2027/28: Champions League wechselt zu Paramount+</h3>
                <p className="mt-2 max-w-prose text-gray-700">
                  DAZN gibt die Champions League nach dieser Saison ab. Dann zeigen Paramount+ und Prime Video die Spiele, DAZN überträgt Europa League und Conference League.
                </p>
              </article>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Deals;
