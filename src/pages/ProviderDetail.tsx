import { Link, useParams } from "react-router-dom";
import AdNote from "@/components/AdNote";
import CoverageList from "@/components/CoverageList";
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
import { providerLabel } from "@/lib/providerColor";
import { CURRENT_SEASON } from "@/lib/season";
import { describePackage, FREE_GAMES, PARTIAL_LEAGUES } from "@/lib/wizard";
import { LEAGUE_SLUG_TO_NAME } from "@/utils/constants";
import NotFound from "./NotFound";

const ProviderDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { leagues, providers, loading, error } = useCatalog();
  const provider = providers.find(p => p.slug === slug);

  if (!loading && !error && !provider) {
    return <NotFound title="Anbieter nicht gefunden" text="Diesen Anbieter gibt es bei MatchStream nicht oder nicht mehr." />;
  }

  const details = provider && !loading && !error ? describePackage(provider, providers, leagues) : undefined;
  const siblings = provider ? providers.filter(p => p.provider_name === provider.provider_name && p !== provider) : [];
  const names = details?.leagues.map(l => LEAGUE_SLUG_TO_NAME[l.slug]) ?? [];
  const price = details && [details.monthly, details.yearly].filter(p => p !== null).sort((a, b) => a - b)[0];
  // Wo Spiele fehlen, zeigt die Wettbewerbsseite, welches Abo sie ergänzt
  const incomplete = details?.leagues.filter(l => !l.partial && l.covered < l.total) ?? [];

  // Header und Footer bleiben immer an derselben Stelle, siehe ClubDetail
  return (
    <div className="page">
      {provider && details && (
        <SEOHead
          title={`${provider.name}: Fußball-Ligen, Preise & Laufzeit | MatchStream`}
          description={[
            names.length > 0 && `${provider.name} zeigt ${CURRENT_SEASON} ${names.length > 4 ? `unter anderem ${list(names.slice(0, 4))}` : list(names)}.`,
            price && `Preis ab ${formatEuro(price)} im Monat, mit Zahl der Spiele je Wettbewerb.`,
          ].filter(Boolean).join(" ") || `${provider.name} bei MatchStream.`}
          canonical={`https://matchstream.de/streaming-provider/${provider.slug}`}
          breadcrumbs={[{ name: "Streaming-Anbieter", path: "/streaming-provider" }, { name: provider.name, path: `/streaming-provider/${provider.slug}` }]}
          structuredData={{
            "@context": "https://schema.org",
            "@type": "Product",
            "name": provider.name,
            "description": names.length ? `Streaming-Abo mit ${list(names)}` : "Streaming-Abo",
            "brand": { "@type": "Brand", "name": provider.provider_name },
            ...(price && {
              "offers": {
                "@type": "Offer",
                "price": price.toFixed(2),
                "priceCurrency": "EUR",
                "url": `https://matchstream.de/streaming-provider/${provider.slug}`,
              },
            }),
          }}
        />
      )}
      <Header />
      <main className="min-h-[60vh] pb-20">
        {!provider || !details ? (
          <div className="wrap pt-5">
            {error ? <DataError /> : <p role="status" className="mt-6 text-gray-700">Anbieter und Preise werden geladen.</p>}
          </div>
        ) : (
          <>
            <PageHead
              breadcrumb={[{ label: "Anbieter", href: "/streaming-provider" }, { label: provider.name }]}
              badge={<ProviderBadge provider={provider} className="h-14 w-14 text-2xl md:h-[4.5rem] md:w-[4.5rem] md:rounded-2xl md:text-3xl" />}
              title={provider.name}
            />
            <div className="wrap mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-12">
              <div className="space-y-4">
                <section aria-label="Preis" className="card-focus p-5 sm:p-7">
                  <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-5">
                    <PackagePrices details={details} large />
                    <ProviderButton provider={provider} className="w-full sm:w-auto" />
                  </div>
                  {details.required && (
                    <p className="mt-5 rounded-xl bg-gray-50 px-4 py-3 text-gray-700">
                      Zusatzoption: Du brauchst dafür{" "}
                      <Link to={`/streaming-provider/${details.required.slug}`} className="text-link">{details.required.name}</Link>.
                      {" "}Der Preis oben enthält beides.
                    </p>
                  )}
                </section>
                <section aria-labelledby="zeigt" className="card p-5 sm:p-7">
                  <h2 id="zeigt" className="text-2xl font-bold tracking-tight text-gray-900">Das zeigt {provider.name}</h2>
                  <p className="mb-6 mt-1 text-gray-600">
                    {details.leagues.length ? `Spiele je Wettbewerb, Saison ${CURRENT_SEASON}` : `Für die Saison ${CURRENT_SEASON} ist kein Wettbewerb hinterlegt.`}
                  </p>
                  <CoverageList leagues={details.leagues} linked hideLegend />
                </section>
                <div className="max-w-prose space-y-2 pt-2 text-sm text-gray-600">
                  {details.leagues.map(({ slug }) => { const note = PARTIAL_LEAGUES[slug] ?? FREE_GAMES[slug]; return note && <p key={slug}>{note}</p>; })}
                  {details.yearly !== null && <p>Der Preis bei 12 Monaten Laufzeit gilt für das erste Jahr, danach werden viele Abos teurer.</p>}
                  <AdNote className="max-w-none" />
                </div>
              </div>

              <aside className="space-y-4">
                {incomplete.length > 0 && (
                  <div className="card p-5">
                    <h2 className="font-bold text-gray-900">Was fehlt</h2>
                    <ul className="mt-2 space-y-2 text-gray-700">
                      {incomplete.map(l => (
                        <li key={l.slug}>
                          {count(l.total - l.covered)} Spiele der <Link to={`/competition/${l.slug}`} className="text-link">{LEAGUE_SLUG_TO_NAME[l.slug]}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {siblings.length > 0 && (
                  <div className="card p-5">
                    <h2 className="font-bold text-gray-900">Andere Abos von {providerLabel(provider)}</h2>
                    <ul className="mt-2 space-y-2">
                      {siblings.map(p => <li key={p.streamer_id}><Link to={`/streaming-provider/${p.slug}`} className="text-link">{p.name}</Link></li>)}
                    </ul>
                  </div>
                )}
                <div className="card p-5">
                  <h2 className="font-bold text-gray-900">Reicht das für deinen Verein?</h2>
                  <p className="mb-4 mt-1 text-gray-700">Verein wählen und sehen, was noch fehlt.</p>
                  <Link to="/wizard" className="btn-outline w-full">Abo-Finder starten</Link>
                </div>
              </aside>
            </div>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default ProviderDetail;
