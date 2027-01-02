import { Fragment, useMemo } from "react";
import { Link } from "react-router-dom";
import AdNote from "@/components/AdNote";
import AdSlot from "@/components/AdSlot";
import DataError from "@/components/DataError";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PackagePrices from "@/components/PackagePrices";
import PageHead from "@/components/PageHead";
import ProviderBadge from "@/components/ProviderBadge";
import ProviderButton from "@/components/ProviderButton";
import SEOHead from "@/components/SEOHead";
import { useCatalog } from "@/hooks/useCatalog";
import { count, list } from "@/lib/combinationText";
import { formatEuro } from "@/lib/format";
import { providerAnchor, providerColor, providerLabel } from "@/lib/providerColor";
import { CURRENT_SEASON } from "@/lib/season";
import { groupByProvider } from "@/lib/providerGroups";
import { packagePrice, type LeagueCoverage } from "@/lib/wizard";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";

const MAX_NAMES = 5;

const showsText = (leagues: LeagueCoverage<unknown>[]) => {
  if (!leagues.length) return "Kein Wettbewerb hinterlegt";
  const names = leagues.map(({ slug, covered, total, partial }) => LEAGUE_SLUG_TO_NAME[slug]
    + (partial ? " (ausgewählte Spiele)" : covered < total ? ` (${count(covered)} von ${count(total)} Spielen)` : ""));
  // Ein einzelner Rest wird ausgeschrieben, „1 weiterer“ spart keinen Platz
  return names.length <= MAX_NAMES + 1 ? list(names) : `${names.slice(0, MAX_NAMES).join(", ")} und ${names.length - MAX_NAMES} weitere Wettbewerbe`;
};

const Anbieter = () => {
  const { leagues, providers, loading, error } = useCatalog();

  const groups = useMemo(() => groupByProvider(providers, leagues), [providers, leagues]);

  return (
    <div className="page">
      <SEOHead
        title={`Fußball-Streaming-Anbieter ${CURRENT_SEASON}: Alle Abos & Preise | MatchStream`}
        description={`Sky, WOW, DAZN, MagentaTV, waipu.tv, Prime Video und RTL+: Welches Abo zeigt ${CURRENT_SEASON} welche Fußball-Wettbewerbe, und was kostet es im Monat?`}
        canonical="https://matchstream.de/streaming-provider"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "ItemList",
          "name": "Streaming-Anbieter für Fußball",
          "numberOfItems": providers.length,
          "itemListElement": groups.flatMap(group => group.items).map(({ pkg }, index) => ({
            "@type": "ListItem",
            "position": index + 1,
            "name": pkg.name,
            "url": `https://matchstream.de/streaming-provider/${pkg.slug}`,
          })),
        }}
      />
      <Header />
      <main className="min-h-[60vh] pb-20">
        <PageHead title="Fußball-Streaming: alle Anbieter und Abos" intro="Was jedes Abo zeigt und was es im Monat kostet. Oben stehen die Anbieter mit den meisten Bundesliga-Spielen.">
          {groups.length > 0 && !loading && (
            <ul aria-label="Zum Anbieter springen" className="mt-6 flex flex-wrap gap-2">
              {groups.map(({ name, items: [{ pkg }] }) => (
                <li key={name}>
                  <a href={`#${providerAnchor(name)}`} className="chip-link">
                    <span aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: providerColor(pkg) }} />
                    {providerLabel(pkg)}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </PageHead>
        <div className="wrap pt-8">
          {error ? <DataError /> : loading ? (
            <p role="status" className="text-gray-700">Anbieter und Preise werden geladen.</p>
          ) : (
            <div className="space-y-5">
              {groups.map(({ name, items }, index) => (
                <Fragment key={name}>
                {index === 3 && <AdSlot placement="anbieter" />}
                <section
                  id={providerAnchor(name)}
                  aria-labelledby={`${providerAnchor(name)}-name`}
                  className="card scroll-mt-4 overflow-hidden md:grid md:grid-cols-[15rem_minmax(0,1fr)]"
                >
                  <div className="flex items-center gap-3 px-5 pt-5 md:items-start md:border-r md:border-gray-100 md:p-6">
                    <ProviderBadge provider={items[0].pkg} />
                    <h2 id={`${providerAnchor(name)}-name`} className="heading md:pt-1.5">{providerLabel(items[0].pkg)}</h2>
                  </div>
                  <ul className="divide-y divide-gray-100">
                    {items.map(({ pkg, details }) => (
                      <li key={pkg.streamer_id} className="relative px-5 py-5 transition-colors hover:bg-green-50 sm:px-6 lg:grid lg:grid-cols-[minmax(0,1fr)_19rem_9.5rem] lg:gap-6">
                        <div>
                          <h3 className="font-medium text-gray-900">
                            <Link to={`/streaming-provider/${pkg.slug}`} className="underline decoration-gray-300 underline-offset-4 after:absolute after:inset-0 hover:decoration-green-700">
                              {pkg.name}
                            </Link>
                          </h3>
                          <p className="mt-1 text-gray-700">{showsText(details.leagues)}</p>
                        </div>
                        <div className="mt-3 lg:mt-0">
                          <PackagePrices details={details} />
                          {details.required && <p className={`mt-1 text-sm text-gray-600 ${details.monthly === null ? "lg:ml-[calc(50%+0.5rem)]" : ""}`}>davon {formatEuro(packagePrice(details.required, details.monthly === null ? "yearly" : "monthly"))} für {details.required.name}, das du dafür brauchst</p>}
                        </div>
                        <ProviderButton provider={pkg} small className="relative z-10 mt-4 w-full lg:mt-0 lg:self-start" />
                      </li>
                    ))}
                  </ul>
                </section>
                </Fragment>
              ))}
              <AdNote />
              <p className="max-w-prose text-sm text-gray-600">
                Preise bei 12 Monaten Laufzeit gelten für das erste Jahr, danach werden viele Abos teurer. Es gilt der Preis auf der Seite des Anbieters.
              </p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Anbieter;
