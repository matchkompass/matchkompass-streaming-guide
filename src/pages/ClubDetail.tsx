import { Link, useParams } from "react-router-dom";
import AdSlot from "@/components/AdSlot";
import ClubBadge from "@/components/ClubBadge";
import DataError from "@/components/DataError";
import Footer from "@/components/Footer";
import FreeTvNote from "@/components/FreeTvNote";
import Header from "@/components/Header";
import LeagueName from "@/components/LeagueName";
import PageHead from "@/components/PageHead";
import SEOHead from "@/components/SEOHead";
import Result from "@/components/wizard/Result";
import { useBilling } from "@/hooks/useBilling";
import { useCatalog } from "@/hooks/useCatalog";
import type { Club } from "@/hooks/useClubs";
import { getClubCompetitions, getClubFacts } from "@/lib/clubs";
import { list } from "@/lib/combinationText";
import { GUIDES } from "@/lib/guides";
import { allFree, FREE_TV, isNation } from "@/lib/nations";
import { CURRENT_SEASON } from "@/lib/season";
import { isInSeason } from "@/lib/wizard";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";
import NotFound from "./NotFound";

const linksOf = (club: Club) => ([
  ["Website", club.website_url], ["Fanshop", club.fanshop_url], ["Instagram", club.instagram_url],
  ["Facebook", club.facebook_url], ["X", club.twitter_url],
] as const).filter(([, url]) => url);

const ClubDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { clubs, leagues, providers, loading, error } = useCatalog();
  const [billing, setBilling] = useBilling();
  const club = clubs.find(c => c.slug === slug);

  if (!loading && !error && !club) {
    return <NotFound title="Verein nicht gefunden" text="Diesen Verein gibt es bei MatchStream nicht oder nicht mehr." />;
  }

  const competitions = club ? getClubCompetitions(club).filter(isInSeason) : [];
  const competitionNames = list(competitions.map(c => LEAGUE_SLUG_TO_NAME[c]));
  const guides = competitions.filter(c => GUIDES[c]?.plan);
  const nation = !!club && isNation(club);
  const freeTv = FREE_TV[club?.slug ?? ""];
  const facts = club ? getClubFacts(club) : [];
  const links = club ? linksOf(club) : [];

  // Header und Footer bleiben immer an derselben Stelle: Neu eingehängt würde die Suche im Header
  // eine fehlgeschlagene Abfrage immer wieder von vorn starten.
  return (
    <div className="page">
      {club && (
        <SEOHead
          title={nation ? `${club.name}: Länderspiele live sehen, Sender & Abos | MatchStream` : `${club.name} live sehen: Diese Abos brauchst du | MatchStream`}
          description={freeTv ? `${club.name} live: Sender und Termine der nächsten Länderspiele, was kostenlos läuft und welches Abo du für die übrigen Spiele brauchst.`
            : competitionNames
            ? `Wo läuft ${club.name} live? Die günstigsten Abos für ${competitionNames} mit Preis und Zahl der Spiele, Saison ${CURRENT_SEASON}.`
            : `Wo läuft ${club.name} live? Wettbewerbe und Streaming-Anbieter bei MatchStream.`}
          canonical={`https://matchstream.de/club/${club.slug}`}
          breadcrumbs={[{ name: "Vereine & Ligen", path: "/competition" }, { name: club.name ?? "", path: `/club/${club.slug}` }]}
          structuredData={{
            "@context": "https://schema.org",
            "@type": "SportsTeam",
            "name": club.name,
            "sport": "Fußball",
            "url": encodeURI(`https://matchstream.de/club/${club.slug}`),
          }}
        />
      )}
      <Header />
      <main className="min-h-[60vh] pb-20">
        {club && !error && (
          <PageHead
            breadcrumb={[{ label: "Vereine & Ligen", href: "/competition" }, { label: club.name ?? "" }]}
            badge={<ClubBadge slug={club.slug} className="h-14 w-[5.25rem] md:h-20 md:w-[7.5rem]" />}
            title={`${club.name} live sehen`}
          >
            {competitions.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center gap-2">
                <p className="mr-1 text-gray-700">{nation ? "Spielt in" : `Spielt ${CURRENT_SEASON} in`}</p>
                {competitions.map(c => <Link key={c} to={`/competition/${c}`} className="chip-link"><LeagueName slug={c} /></Link>)}
              </div>
            )}
          </PageHead>
        )}
        <div className="wrap">
          {error ? <DataError /> : !club ? (
            <p role="status" className="pt-10 text-gray-700">Verein und Preise werden geladen.</p>
          ) : (
            <div className="mt-10 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
              <section aria-label="Abos">
                <FreeTvNote clubs={[club]} className="mb-10" />
                {loading ? <p role="status" className="min-h-[40rem] text-gray-700">Preise werden geladen.</p>
                  : competitions.length > 0 ? (
                    <Result title={allFree([club]) ? "Abos für alle anderen Spiele" : "Diese Abos brauchst du"} providers={providers} leagues={leagues} selected={competitions} compare={`?club=${club.slug}`} team billing={billing} onBillingChange={setBilling} />
                  ) : (
                    <p className="card p-5 text-gray-700 sm:p-6">Für {club.name} ist in der Saison {CURRENT_SEASON} kein Wettbewerb hinterlegt.</p>
                  )}
              </section>
              <aside className="space-y-4">
                <div className="card p-5">
                  <h2 className="font-medium text-gray-900">Hast du schon ein Abo?</h2>
                  <p className="mb-4 mt-1 text-gray-700">Der Abo-Finder rechnet es an. Dort kannst du auch ein zweites Team dazunehmen oder Wettbewerbe abwählen.</p>
                  <Link to={`/wizard?club=${club.slug}${billing === "yearly" ? "&laufzeit=12" : ""}`} className="btn-outline w-full">Im Abo-Finder öffnen</Link>
                </div>
                {guides.length > 0 && (
                  <div className="card p-5">
                    <h2 className="font-medium text-gray-900">Welches Spiel läuft wo?</h2>
                    <ul className="mt-2 space-y-2">
                      {guides.map(c => <li key={c}><Link to={`/competition/${c}#sendeplan`} className="text-link">Sendeplan {LEAGUE_SLUG_TO_NAME[c]}</Link></li>)}
                    </ul>
                  </div>
                )}
                <AdSlot placement="verein" narrow />
                {facts.length + links.length > 0 && (
                  <div className="card p-5">
                    {facts.length > 0 && (
                      <>
                        <h2 className="font-medium text-gray-900">Steckbrief</h2>
                        <dl className="mt-1 divide-y divide-gray-100 text-gray-600">
                          {facts.map(([label, value]) => (
                            <div key={label} className="flex justify-between gap-4 py-2">
                              <dt>{label}</dt>
                              <dd className="text-right font-medium text-gray-900">{value}</dd>
                            </div>
                          ))}
                        </dl>
                      </>
                    )}
                    {links.length > 0 && (
                      <ul className={`flex flex-wrap gap-x-4 gap-y-2 ${facts.length > 0 ? "mt-3" : ""}`} aria-label={`${club.name} im Netz`}>
                        {links.map(([label, url]) => (
                          <li key={label}><a href={url!} target="_blank" rel="noopener noreferrer" className="text-link">{label}</a></li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </aside>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ClubDetail;
