import type { ReactNode } from "react";
import { CalendarDays, ChevronRight, Scale, Tv } from "lucide-react";
import { Link } from "react-router-dom";
import AdNote from "@/components/AdNote";
import AdSlot from "@/components/AdSlot";
import Bundles from "@/components/Bundles";
import ClubTiles from "@/components/ClubTiles";
import DataError from "@/components/DataError";
import DealsSection from "@/components/DealsSection";
import FAQSection from "@/components/FAQSection";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HomeIntro from "@/components/HomeIntro";
import LeagueFlag from "@/components/LeagueFlag";
import PriceTable from "@/components/PriceTable";
import ProviderOverview from "@/components/ProviderOverview";
import Rows from "@/components/Rows";
import SEOHead from "@/components/SEOHead";
import SiteSearch from "@/components/SiteSearch";
import { useCatalog } from "@/hooks/useCatalog";
import { pickClubs, TOP_BUNDESLIGA, TOP_INTERNATIONAL } from "@/lib/clubs";
import { GUIDES } from "@/lib/guides";
import { CURRENT_SEASON } from "@/lib/season";
import { isInSeason } from "@/lib/wizard";
import { LEAGUE_CLUSTERS, LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

const POPULAR = ["bundesliga", "champions_league", "second_bundesliga", "dfb_pokal", "premier_league", "la_liga", "serie_a", "europa_league"];
const TOP_TEAMS = [
  { label: "Beliebte Vereine der Bundesliga", slugs: TOP_BUNDESLIGA, more: { to: "/competition", label: "Alle Bundesligisten" } },
  { label: "Beliebte internationale Vereine", slugs: TOP_INTERNATIONAL, more: { to: "/competition#wettbewerbe", label: "Alle Top-Ligen" } },
  { label: "Beliebte Nationalteams", slugs: ["deutschland", "deutschland-frauen", "spanien", "frankreich", "england"], more: { to: "/competition#nationalteams", label: "Alle Nationalteams" } },
];
const REGIONS = [["deutschland", "Deutschland"], ["int_wettbewerbe", "Europapokal"], ["int_ligen", "Ligen im Ausland"], ["pokale", "Pokale im Ausland"], ["nationalteams", "Nationalteams"]];
const PRICE_GROUPS = [
  { name: "Beliebt", slugs: [...POPULAR.slice(0, 4), "third_bundesliga", ...POPULAR.slice(4), "ligue_1"] },
  ...REGIONS.map(([key, name]) => ({
    id: key,
    name,
    // Den FA Cup kennt die Datenbank bei DAZN noch nicht, der Preis wäre hier viel zu hoch
    slugs: LEAGUE_CLUSTERS.filter(cluster => cluster.key === key).flatMap(cluster => cluster.leagues.map(league => league.slug)).filter(slug => isInSeason(slug) && slug !== "fa_cup"),
  })),
];
const FREE = Object.entries(["bundesliga", "champions_league", "nations_league"].reduce<Record<string, string>>((all, slug) => {
  for (const { channel, text } of GUIDES[slug].free) {
    all[channel] = `${all[channel] ? `${all[channel]}\n` : ""}${LEAGUE_SLUG_TO_NAME[slug]}: ${text}`;
  }
  return all;
}, {}));

const REASONS = [
  { Icon: Scale, title: "Sortiert nach Spielen und Preis", text: "In Vergleich und Abo-Finder steht vorn, wer die meisten Spiele deiner Auswahl zeigt. Bei Gleichstand zählt der Preis, nie unsere Provision." },
  { Icon: Tv, title: "Kein Spiel doppelt gezählt", text: "Zeigen zwei Anbieter dieselben Spiele, zählen sie einmal. So siehst du, was ein zweites Abo zusätzlich bringt." },
  { Icon: CalendarDays, title: "Preise für beide Laufzeiten", text: "Monatlich kündbar und 12 Monate Laufzeit, samt Tarifen, die du zusätzlich brauchst." },
];

const Section = ({ id, title, intro, more, className = "", children }: { id: string; title: string; intro?: ReactNode; more?: { to: string; label: string }; className?: string; children: ReactNode }) => (
  <section aria-labelledby={id} className={`mt-16 ${className}`}>
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
      <div>
        <h2 id={id} className="heading">{title}</h2>
        {intro && <p className="mt-2 max-w-prose text-gray-700">{intro}</p>}
      </div>
      {more && <Link to={more.to} className="text-link">{more.label}</Link>}
    </div>
    {children}
  </section>
);

const Index = () => {
  const { clubs, leagues, providers, loading, error } = useCatalog();
  const providerCount = new Set(providers.map(p => p.provider_name)).size;
  const wait = <p role="status" className="min-h-[24rem] text-gray-700">Preise werden geladen.</p>;

  return (
    <div className="page">
      <SEOHead
        title={`Fußball live streamen ${CURRENT_SEASON}: Alle Anbieter im Vergleich | MatchStream`}
        description="Wo läuft dein Verein live? Sky, WOW, DAZN, Prime Video, MagentaTV und RTL+ im Vergleich: Welche Abos du brauchst und was sie kosten."
        canonical="https://matchstream.de/"
        ogType="website"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "MatchStream",
          "description": "Welche Abos zeigen die Spiele deines Vereins und was kosten sie?",
          "url": "https://matchstream.de",
          "inLanguage": "de",
          "publisher": {
            "@type": "Organization",
            "name": "MatchStream",
            "url": "https://matchstream.de",
            "logo": "https://matchstream.de/favicon.png",
            "sameAs": ["https://www.instagram.com/matchstream"],
          },
        }}
      />
      <Header />
      <main className="pb-16">
        <div className="wrap"><AdSlot top placement="startseite_oben" className="mt-2 sm:mt-3" /></div>
        <HomeIntro />
        <div className="wrap">
          {error ? <DataError /> : (
            <>
              <div className="card-focus mt-4 p-4 sm:mt-5 sm:p-7">
                <SiteSearch />
                <div className="mt-4 space-y-5 sm:space-y-4 xl:space-y-3">
                  {TOP_TEAMS.map(({ label, slugs, more }) => (
                    <div key={label} className="min-h-[11.5rem] sm:min-h-[7.75rem] xl:min-h-14">
                      <ClubTiles label={label} clubs={pickClubs(clubs, slugs)} more={more} className="grid-cols-2 sm:grid-cols-3 xl:grid-cols-6" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Am Handy steht direkt darunter dieselbe Liste mit Preisen */}
              <Section id="ligen" title="Beliebte Ligen" more={{ to: "/competition", label: "Alle Wettbewerbe" }} className="max-sm:hidden">
                <ul className="grid min-h-[20rem] grid-cols-2 gap-2.5 sm:gap-3 lg:min-h-[9.5rem] lg:grid-cols-4">
                  {POPULAR.flatMap(slug => leagues.find(l => l.league_slug === slug) ?? []).map(league => (
                    <li key={league.league_slug}>
                      <Link to={`/competition/${league.league_slug}`} className="card group flex h-full items-center gap-3 p-3 transition-colors sm:gap-4 sm:p-4 hover:border-green-700 hover:bg-green-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700">
                        <LeagueFlag slug={league.league_slug} className="h-5 w-[1.875rem] sm:h-6 sm:w-9" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium leading-snug text-gray-900 sm:text-base">{LEAGUE_SLUG_TO_NAME[league.league_slug]}</span>
                          <span className="block text-sm text-gray-600">{league["number of games"]} Spiele</span>
                        </span>
                        <ChevronRight aria-hidden className="hidden h-5 w-5 shrink-0 text-gray-400 group-hover:text-green-700 sm:block" />
                      </Link>
                    </li>
                  ))}
                </ul>
              </Section>

              <AdSlot placement="startseite" className="mt-10" />

              <Section
                id="preise"
                title="Was kostet welcher Wettbewerb?"
                intro="Der volle Balken steht für alle Spiele, jede Farbe für ein Abo."
              >
                {loading ? wait : <PriceTable leagues={leagues} providers={providers} groups={PRICE_GROUPS} filter />}
              </Section>

              <Section
                id="kombinationen"
                title="Mehrere Wettbewerbe zusammen"
                intro="Viele Abos zeigen mehr als einen Wettbewerb. Hier steht, was du für beliebte Kombinationen mindestens brauchst."
              >
                {loading ? wait : <Bundles leagues={leagues} providers={providers} />}
              </Section>

              <Section
                id="anbieter"
                title="Streaming-Anbieter"
                intro="Vorn steht, wer die meisten Bundesliga-Spiele zeigt."
              >
                {loading ? wait : (
                  <>
                    <ProviderOverview leagues={leagues} providers={providers} />
                    <Link to="/streaming-provider" className="btn-outline mt-5 max-sm:w-full">Alle {providerCount} Anbieter mit Preisen</Link>
                    <AdNote className="mt-4" />
                  </>
                )}
              </Section>
            </>
          )}

          <Section
            id="kostenlos"
            title="Das läuft kostenlos"
            intro="Einzelne Spiele und die Zusammenfassungen gibt es auch ohne Abo."
            more={{ to: "/competition/bundesliga#sendeplan", label: "Sendeplan der Bundesliga" }}
          >
            <Rows rows={FREE} />
          </Section>

          <Section id="warum" title="So rechnen wir" more={{ to: "/ueber-uns", label: "Mehr über MatchStream" }}>
            <ul className="grid gap-4 md:grid-cols-3">
              {REASONS.map(({ Icon, title, text }) => (
                <li key={title} className="card p-5 sm:p-6">
                  <h3 className="flex items-center gap-2.5 subheading"><Icon aria-hidden className="h-5 w-5 shrink-0 text-gray-500" />{title}</h3>
                  <p className="mt-1.5 text-gray-700">{text}</p>
                </li>
              ))}
            </ul>
          </Section>
        </div>

        <DealsSection />
        <FAQSection />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
