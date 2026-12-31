import React from 'react';
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHead from "@/components/PageHead";
import SEOHead from "@/components/SEOHead";

const Impressum = () => (
  <div className="page flex flex-col">
    <SEOHead 
      title="Impressum | MatchStream"
      description="Impressum und rechtliche Informationen von MatchStream, dem Streaming-Vergleich für Fußball."
      canonical="https://matchstream.de/impressum"
    />
    <Header />
    <main className="flex-1 pb-20">
      <PageHead title="Impressum" />
      <div className="wrap mt-7">
        <div className="card max-w-3xl p-5 sm:p-8">
          <div className="space-y-4 text-base text-gray-800">
            <p>
              Alexander Schmidt, Daniel Jagob, David Aschauer GbR<br />
              Rothenburgstr. 4a<br />
              12163 Berlin<br />
              Deutschland
            </p>
            <p><strong>Vertreten durch:</strong><br />
              Alexander Schmidt, Daniel Jagob, David Aschauer
            </p>
            <p><strong>Kontakt:</strong><br />
              Telefon: <a href="tel:+491735112095" className="text-link">+49 173 5112095</a><br />
              E-Mail: <a href="mailto:matchkompass@gmail.com" className="text-link">matchkompass@gmail.com</a>
            </p>
            <p>
              Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV:<br />
              Alexander Schmidt<br />
              Rothenburgstr. 4a, 12163 Berlin
            </p>
            <p>
              <strong>Haftungsausschluss:</strong><br />
              Trotz sorgfältiger inhaltlicher Kontrolle übernehmen wir keine Haftung für die Inhalte externer Links. Für den Inhalt der verlinkten Seiten sind ausschließlich deren Betreiber verantwortlich.
            </p>
            <p>
              <strong>Streitschlichtung:</strong><br />
              Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
            </p>
          </div>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default Impressum;
