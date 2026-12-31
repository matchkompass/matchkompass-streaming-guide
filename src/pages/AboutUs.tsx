import { useMemo } from "react";
import { Link } from "react-router-dom";
import CoverageList from "@/components/CoverageList";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PageHead from "@/components/PageHead";
import SEOHead from "@/components/SEOHead";
import { useCatalog } from "@/hooks/useCatalog";
import { AD_PLACES } from "@/lib/ads";
import { recommend } from "@/lib/wizard";

const TEAM = [
  { name: "Alexander Schmidt", initials: "AS", role: "Co-Founder & Chef-Redakteur", text: "Technik, Produkt und die Texte auf dieser Seite." },
  { name: "David Aschauer", initials: "DA", role: "Co-Founder & Fußball-Analyst", text: "TV-Rechte und die Daten, wer welchen Wettbewerb zeigt." },
];

const AboutUs = () => {
  const { leagues, providers } = useCatalog();
  const example = useMemo(() => recommend(providers, leagues, ["bundesliga"], "monthly").options[0]?.leagues ?? [], [providers, leagues]);

  return (
    <div className="page">
      <SEOHead
        title="Über uns: Wer hinter MatchStream steht und wie wir rechnen | MatchStream"
        description="Wer MatchStream macht, wie wir die Abos für deinen Verein berechnen, womit wir Geld verdienen und wie du bei uns wirbst."
        canonical="https://matchstream.de/ueber-uns"
      />
      <Header />
      <main className="min-h-[60vh] pb-20">
        <PageHead
          title="Über MatchStream"
          intro="Live-Fußball verteilt sich auf viele Anbieter. Wir rechnen aus, welche Abos du für deinen Verein brauchst und was sie zusammen kosten."
        />
        <div className="wrap mt-9 grid gap-4 lg:grid-cols-2">
          <section aria-labelledby="rechnung" className="card p-5 sm:p-7">
            <h2 id="rechnung" className="text-xl font-bold tracking-tight text-gray-900">So rechnen wir</h2>
            <p className="mt-2 text-gray-700">
              Für jeden Wettbewerb ist hinterlegt, wie viele Spiele der Saison ein Abo zeigt. Teilen sich Anbieter einen Wettbewerb, zählen wir ihre Spiele zusammen und keines doppelt.
            </p>
            {example.length > 0 && <div className="mt-6"><CoverageList leagues={example} /></div>}
          </section>

          <section aria-labelledby="geld" className="card p-5 sm:p-7">
            <h2 id="geld" className="text-xl font-bold tracking-tight text-gray-900">So verdienen wir Geld</h2>
            <p className="mt-2 text-gray-700">
              Manche Links zu den Anbietern sind Werbelinks. Schließt du darüber ein Abo ab, bekommen wir eine Provision. Du zahlst dadurch nicht mehr.
            </p>
            <p className="mt-3 text-gray-700">
              Dazu verkaufen wir Werbeplätze. Sortiert wird immer nach gezeigten Spielen und Preis, egal ob wir daran verdienen.
            </p>
          </section>
        </div>

        <section aria-labelledby="team" className="wrap mt-14">
          <h2 id="team" className="mb-4 text-2xl font-bold tracking-tight text-gray-900">Wer dahinter steht</h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {TEAM.map(({ name, initials, role, text }) => (
              <li key={name} className="card flex items-center gap-5 p-5 sm:p-7">
                <span aria-hidden className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-green-100 text-xl font-bold text-green-800">{initials}</span>
                <div>
                  <h3 className="text-lg font-bold text-gray-900">{name}</h3>
                  <p className="text-sm font-medium text-green-800">{role}</p>
                  <p className="mt-1.5 text-gray-700">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="werben" className="wrap mt-14">
          <div className="card grid gap-x-12 gap-y-6 p-5 sm:p-7 lg:grid-cols-2">
            <div>
              <h2 id="werben" className="scroll-mt-6 text-xl font-bold tracking-tight text-gray-900">Werben auf MatchStream</h2>
              <p className="mt-2 text-gray-700">
                Wer hier ist, will Fußball sehen und sucht gerade ein Abo. Deine Anzeige steht direkt daneben, mit Bild, kurzem Text und Knopf.
              </p>
              <p className="mt-3 text-gray-700">
                Jede Anzeige ist als solche gekennzeichnet. Auf Reihenfolge und Rechnung hat sie keinen Einfluss.
              </p>
              <a href="mailto:matchkompass@gmail.com?subject=Werben%20auf%20MatchStream" className="btn mt-5 w-full sm:w-auto">Werbeplatz anfragen</a>
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Diese Plätze gibt es</h3>
              <ul className="mt-2 divide-y divide-gray-100">
                {Object.values(AD_PLACES).map(place => <li key={place} className="py-2.5 text-gray-700">{place}</li>)}
              </ul>
            </div>
          </div>
        </section>

        <section aria-labelledby="kontakt" className="wrap mt-14">
          <div className="card flex flex-wrap items-center justify-between gap-x-10 gap-y-5 p-5 sm:p-7">
            <div className="max-w-2xl">
              <h2 id="kontakt" className="text-xl font-bold tracking-tight text-gray-900">Fehler gefunden?</h2>
              <p className="mt-1 text-gray-700">
                Anbieter ändern Preise und Rechte oft kurzfristig. Schreib uns, wenn etwas nicht stimmt oder ein Verein fehlt. Anschrift und Verantwortliche stehen im <Link to="/impressum" className="text-link">Impressum</Link>.
              </p>
            </div>
            <a href="mailto:matchkompass@gmail.com" className="btn w-full sm:w-auto">E-Mail schreiben</a>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default AboutUs;
