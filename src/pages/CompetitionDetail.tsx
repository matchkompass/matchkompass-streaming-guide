import { Link, useParams } from "react-router-dom";
import AdSlot from "@/components/AdSlot";
import ClubTiles from "@/components/ClubTiles";
import DataError from "@/components/DataError";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import LeagueFlag from "@/components/LeagueFlag";
import NationList from "@/components/NationList";
import PageHead from "@/components/PageHead";
import Rows from "@/components/Rows";
import SEOHead from "@/components/SEOHead";
import WeekPlan from "@/components/WeekPlan";
import Result from "@/components/wizard/Result";
import { useBilling } from "@/hooks/useBilling";
import { useCatalog } from "@/hooks/useCatalog";
import { byShortName, getClubCompetitions } from "@/lib/clubs";
import { count, list } from "@/lib/combinationText";
import { leagueCoverage } from "@/lib/comparison";
import { providerLabel } from "@/lib/providerColor";
import { GUIDES } from "@/lib/guides";
import { isNation } from "@/lib/nations";
import { CURRENT_SEASON, spanOf, withSeason } from "@/lib/season";
import { whoShows } from "@/lib/whoShows";
import { isInSeason } from "@/lib/wizard";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";
import NotFound from "./NotFound";

const germanDate = (iso: string) => iso.split("-").reverse().join(".");
const H2 = "mb-4 scroll-mt-6 heading";

const CompetitionDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { clubs, leagues, providers, loading, error } = useCatalog();
  const [billing, setBilling] = useBilling();
  const league = leagues.find(l => l.league_slug === slug);

  if (!loading && !error && !league) {
    return <NotFound title="Wettbewerb nicht gefunden" text="Diesen Wettbewerb gibt es bei MatchStream nicht oder nicht mehr." />;
  }

  const name = league ? LEAGUE_SLUG_TO_NAME[league.league_slug] ?? league.league.trim() : "";
  const titled = league ? withSeason(league.league_slug, name) : "";
  const playing = !!league && isInSeason(league.league_slug);
  const shown = !!league && providers.some(provider => leagueCoverage(provider, league).covered > 0);
  const guide = playing ? GUIDES[league.league_slug] : undefined;
  const participants = league ? clubs.filter(club => getClubCompetitions(club).includes(league.league_slug)) : [];
  const intro = !league || loading ? ""
    : !playing ? `In der Saison ${CURRENT_SEASON} wird dieser Wettbewerb nicht gespielt.`
    : guide?.intro ?? whoShows(league, providers, leagues);
  const today = new Date().toISOString().slice(0, 10);
  const plan = guide?.plan?.filter(({ until }) => !until || until >= today) ?? [];
  const national = participants.some(isNation);
  const teams = national ? "Teams" : "Vereine";
  const channels = plan.length > 0 ? list([...new Set(plan.flatMap(day => day.slots.flatMap(slot => slot.on.map(name => providerLabel({ provider_name: name })))))]) : "";
  const upcoming = guide?.dates?.filter(({ until }) => until >= today) ?? [];

  // Header und Footer bleiben immer an derselben Stelle, siehe ClubDetail
  return (
    <div className="page">
      {league && !loading && (
        <SEOHead
          title={channels
            ? `${titled} live: Sendeplan, Sender & Preise | MatchStream`
            : shown ? `${titled} live streamen: Sender & Preise | MatchStream`
            : `${titled} im Fernsehen und Stream | MatchStream`}
          description={channels
            ? `${titled}: Welches Spiel läuft wo? Sendeplan für ${channels}, alle Abos mit Preis und was es kostenlos im Fernsehen gibt.`
            : guide ? `${titled}: Wer zeigt welche Spiele live? Sender, Termine, was kostenlos im Fernsehen läuft und alle Abos mit Preis.`
            : playing ? `Wer zeigt ${titled} live? ${intro}${shown ? " Alle Abos mit Preis." : ""}`
            : `${name}: ${intro} Übersicht über Vereine und Anbieter.`}
          canonical={`https://matchstream.de/competition/${league.league_slug}`}
          noindex={!playing}
          breadcrumbs={[{ name: "Vereine & Ligen", path: "/competition" }, { name, path: `/competition/${league.league_slug}` }]}
          structuredData={{
            "@context": "https://schema.org",
            "@type": "WebPage",
            "name": `${name} live sehen`,
            "description": intro,
            "url": `https://matchstream.de/competition/${league.league_slug}`,
            ...(guide && { "dateModified": guide.checked }),
          }}
        />
      )}
      <Header />
      <main className="min-h-[60vh] pb-20">
        {league && !loading && !error && (
          <PageHead
            breadcrumb={[{ label: "Vereine & Ligen", href: "/competition" }, { label: name }]}
            badge={<LeagueFlag slug={league.league_slug} className="h-9 w-[3.375rem] rounded-md md:h-12 md:w-[4.5rem]" />}
            title={`${name} live sehen`}
            intro={intro}
          >
            {playing && (
              <ul aria-label="Auf dieser Seite" className="mt-6 flex flex-wrap gap-2">
                {([["preise", "Abos und Preise"], plan.length > 0 && ["sendeplan", "Sendeplan"], guide && ["kostenlos", "Kostenlos im TV"], participants.length > 0 && ["vereine", teams]] as ([string, string] | false | undefined)[])
                  .map(item => item && <li key={item[0]}><a href={`#${item[0]}`} className="chip-link">{item[1]}</a></li>)}
              </ul>
            )}
          </PageHead>
        )}
        <div className="wrap">
          {error ? <DataError /> : loading || !league ? (
            <p role="status" className="mt-6 text-gray-700">Wettbewerb und Preise werden geladen.</p>
          ) : (
            <>
              {playing && (
                <div className="mt-9 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
                  <div className="space-y-14">
                    <section id="preise" aria-label="Abos" className="scroll-mt-6">
                      <Result title="Diese Abos brauchst du" providers={providers} leagues={leagues} selected={[league.league_slug]} compare={`?league=${league.league_slug}`} billing={billing} onBillingChange={setBilling} />
                    </section>
                    {guide && (
                      <>
                        {plan.length > 0 && (
                          <section aria-labelledby="sendeplan">
                            <h2 id="sendeplan" className={H2}>Sendeplan: Wann läuft was, und wo?</h2>
                            <WeekPlan days={plan} />
                          </section>
                        )}
                        <section aria-labelledby="kostenlos">
                          <h2 id="kostenlos" className={H2}>Kostenlos zu sehen</h2>
                          <Rows rows={guide.free.map(({ channel, text }) => [channel, text])} />
                        </section>
                        {upcoming.length > 0 && (
                          <section aria-labelledby="termine">
                            <h2 id="termine" className={H2}>Nächste Termine</h2>
                            <Rows rows={upcoming.map(({ name, date }) => [name, date])} />
                          </section>
                        )}
                      </>
                    )}
                  </div>
                  <aside className="space-y-4 lg:sticky lg:top-6">
                    <div className="card p-5">
                      <h2 className="font-medium text-gray-900">{national ? "Und dein Verein?" : "Dein Verein spielt noch woanders?"}</h2>
                      <p className="mb-4 mt-1 text-gray-700">{national ? "Der Abo-Finder rechnet Nationalteam und Verein zusammen." : "Pokal und Europapokal laufen oft bei anderen Anbietern. Der Abo-Finder rechnet alles zusammen."}</p>
                      <Link to={`/wizard?league=${league.league_slug}${billing === "yearly" ? "&laufzeit=12" : ""}`} className="btn-outline w-full">Im Abo-Finder öffnen</Link>
                    </div>
                    <div className="card p-5 text-gray-700">
                      <p><strong className="text-gray-900">{count(league["number of games"])} Spiele</strong> {spanOf(league.league_slug)}</p>
                      <p className="mt-2"><Link to={`/vergleich?league=${league.league_slug}`} className="text-link">Alle Abos im Vergleich</Link></p>
                    </div>
                    <AdSlot placement="wettbewerb" narrow />
                  </aside>
                </div>
              )}
              {participants.length > 0 && (
                <section aria-labelledby="vereine" className="mt-14">
                  <h2 id="vereine" className={H2}>{teams}: {name}</h2>
                  {national
                    ? <NationList label={`${teams}: ${name}`} nations={participants} />
                    : <ClubTiles label={`${teams}: ${name}`} clubs={byShortName(participants)} className="grid-cols-2 sm:grid-cols-3 xl:grid-cols-6" />}
                </section>
              )}
              {guide && (
                <p className="mt-10 text-sm text-gray-600">
                  Stand der Sender und Termine: {germanDate(guide.checked)}. Quellen:{" "}
                  {guide.sources.map((source, i) => (
                    <span key={source.url}>{i > 0 && ", "}<a href={source.url} target="_blank" rel="noopener" className="text-link">{source.name}</a></span>
                  ))}
                </p>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default CompetitionDetail;
