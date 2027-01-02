import ClubTiles from "@/components/ClubTiles";
import DataError from "@/components/DataError";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Nations from "@/components/Nations";
import PageHead from "@/components/PageHead";
import PriceTable from "@/components/PriceTable";
import SEOHead from "@/components/SEOHead";
import SiteSearch from "@/components/SiteSearch";
import { useCatalog } from "@/hooks/useCatalog";
import { byShortName } from "@/lib/clubs";
import { nationsOf } from "@/lib/nations";
import { CURRENT_SEASON } from "@/lib/season";
import { LEAGUE_CLUSTERS, LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

const GROUPS = LEAGUE_CLUSTERS.map(cluster => ({
  name: cluster.name.replace(/^\S+\s/, ""), // ohne das Emoji davor
  slugs: cluster.leagues.map(league => league.slug),
}));

const Leagues = () => {
  const { clubs, leagues, providers, loading, error } = useCatalog();
  const nations = nationsOf(clubs);

  return (
    <div className="page">
      <SEOHead
        title={`Fußball-Ligen im Stream ${CURRENT_SEASON}: Wer zeigt was? | MatchStream`}
        description={`Von der Bundesliga bis zur Champions League: Welche Abos zeigen ${CURRENT_SEASON} welchen Wettbewerb, und was kosten sie im Monat? Dazu alle Vereine.`}
        canonical="https://matchstream.de/competition"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          "name": "Fußball-Ligen und Wettbewerbe",
          "numberOfItems": leagues.length,
          "itemListElement": leagues.map((league, index) => ({
            "@type": "ListItem",
            "position": index + 1,
            "name": LEAGUE_SLUG_TO_NAME[league.league_slug] ?? league.league.trim(),
            "url": `https://matchstream.de/competition/${league.league_slug}`,
          })),
        }}
      />
      <Header />
      <main className="min-h-[60vh] pb-20">
        <PageHead title="Vereine und Ligen live sehen" intro="Welche Abos du für deinen Verein oder eine Liga brauchst">
          {!error && (
            <ul aria-label="Auf dieser Seite" className="mt-5 flex flex-wrap gap-2">
              <li><a href="#wettbewerbe" className="chip-link">Wettbewerbe und Preise</a></li>
              {(loading || nations.length > 0) && <li><a href="#nationalteams" className="chip-link">Nationalteams</a></li>}
            </ul>
          )}
        </PageHead>
        <div className="wrap">
          {error ? <DataError /> : (
            <>
              <div className="card-focus mt-7 p-4 sm:p-7">
                <SiteSearch />
                <div className="mt-4 min-h-[35.5rem] sm:min-h-[24.75rem] xl:min-h-[12rem]">
                  <ClubTiles label="Vereine der Bundesliga" clubs={byShortName(clubs.filter(club => club.bundesliga))} className="grid-cols-2 sm:grid-cols-3 xl:grid-cols-6" />
                </div>
              </div>
              {nations.length > 0 && (
                <section aria-labelledby="nationalteams" className="mt-14">
                  <h2 id="nationalteams" className="mb-5 scroll-mt-6 heading">Nationalteams</h2>
                  <Nations nations={nations} />
                </section>
              )}
              <section aria-labelledby="wettbewerbe" className="mt-14">
                {/* Die Sprungmarke gibt es erst mit den Daten, sonst schieben sich die Nationalteams nach dem Sprung darüber */}
                <h2 id={loading ? undefined : "wettbewerbe"} className="scroll-mt-6 heading">Alle Wettbewerbe und was sie kosten</h2>
                <p className="mb-5 mt-2 max-w-prose text-gray-700">Der volle Balken steht für alle Spiele. Die Farben zeigen, welches Abo welchen Teil davon zeigt. Ein Klick auf den Namen führt zu Teams und Alternativen.</p>
                {loading
                  ? <p role="status" className="min-h-[60rem] text-gray-700">Wettbewerbe und Preise werden geladen.</p>
                  : <PriceTable leagues={leagues} providers={providers} groups={GROUPS} />}
              </section>
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Leagues;
