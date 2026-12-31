import { Link } from "react-router-dom";
import LegalPage from "@/components/LegalPage";

const AGB = () => (
  <LegalPage
    title="Nutzungsbedingungen (AGB)"
    description="Was für die Nutzung von MatchStream gilt: kostenloser Vergleich, Verträge nur mit den Anbietern, Reihenfolge, Werbelinks und Haftung."
    path="/agb"
    updated="31.12.2026"
  >
    <p>
      Diese Bedingungen gelten, wenn du matchstream.de nutzt. Betreiber ist die Alexander Schmidt, Daniel Jagob, David Aschauer GbR.
      Anschrift und Kontakt stehen im <Link to="/impressum" className="text-link">Impressum</Link>.
    </p>

    <h2>1. Was MatchStream macht</h2>
    <p>
      MatchStream vergleicht, welche Streaming-Anbieter welche Fußballspiele zeigen und was die Abos kosten. Die Nutzung ist kostenlos, ein Konto brauchst du nicht.
      Wir übertragen selbst keine Spiele und verkaufen keine Abos.
    </p>

    <h2>2. Verträge mit den Anbietern</h2>
    <p>
      Ein Abo schließt du immer direkt beim Anbieter ab, auch wenn du über einen Link von uns dorthin kommst. Es gelten der Preis und die Bedingungen, die dir der Anbieter vor dem Abschluss zeigt.
      Für Rechnung, Kündigung und <Link to="/widerrufsrecht" className="text-link">Widerruf</Link> ist der Anbieter zuständig.
    </p>

    <h2>3. Preise und Spielzahlen</h2>
    <p>
      Unsere Angaben stammen von den Anbietern und aus öffentlichen Quellen. Anbieter können Preise, Laufzeiten und Übertragungsrechte jederzeit ändern, deshalb kann eine Angabe veraltet sein.
      Prüfe den Preis beim Anbieter, bevor du ein Abo abschließt.
    </p>
    <p>
      Du hast einen Fehler gefunden? Schreib uns an <a href="mailto:matchkompass@gmail.com" className="text-link">matchkompass@gmail.com</a>.
    </p>

    <h2>4. Reihenfolge und Werbelinks</h2>
    <ul>
      <li>
        Im Vergleich stehen die Abos oben, die die meisten Spiele deiner Auswahl zeigen. Bei Gleichstand steht das günstigere weiter oben.
        Ohne eigene Auswahl zeigt der Vergleich die Bundesliga. Bei „Alle Wettbewerbe“ zählen die Spiele in Bundesliga, Premier League, La Liga, Serie A, Ligue 1, Champions League und Europa League. Angeheftete Abos stehen immer vorn.
      </li>
      <li>
        Der Abo-Finder sucht die günstigste Kombination, die so viele Spiele deiner Auswahl zeigt wie möglich. Günstigere Kombinationen mit weniger Spielen nennt er zusätzlich.
      </li>
      <li>
        In der Übersicht aller Anbieter steht vorn, wer die meisten Bundesliga-Spiele zeigt. Danach zählen die Spiele der Champions League, dann alle übrigen.
      </li>
      <li>
        Mit * markierte Links sind Werbelinks. Schließt du darüber ein Abo ab, bekommen wir eine Provision. Dein Preis ändert sich dadurch nicht, und auf die Reihenfolge in Vergleich und Abo-Finder hat die Provision keinen Einfluss.
      </li>
      <li>
        Bezahlte Anzeigen sind mit „Anzeige“ gekennzeichnet. Auch sie ändern nichts an der Reihenfolge.
      </li>
    </ul>

    <h2>5. Haftung</h2>
    <p>
      Wir haften unbeschränkt bei Vorsatz und grober Fahrlässigkeit, bei Verletzung von Leben, Körper oder Gesundheit, nach dem Produkthaftungsgesetz und wenn wir eine Garantie übernommen haben.
    </p>
    <p>
      Bei einfacher Fahrlässigkeit haften wir nur, wenn wir eine wesentliche Pflicht verletzen. Das ist eine Pflicht, ohne die sich die Seite nicht wie vorgesehen nutzen lässt und auf deren Einhaltung du vertrauen darfst.
      Die Haftung ist dann auf den Schaden begrenzt, der typisch und vorhersehbar ist. Darüber hinaus haften wir bei einfacher Fahrlässigkeit nicht.
    </p>
    <p>Für die Inhalte verlinkter Seiten sind deren Betreiber verantwortlich.</p>

    <h2>6. Änderungen</h2>
    <p>
      Wir können MatchStream und diese Bedingungen für die Zukunft ändern. Es gilt die Fassung, die bei deinem Besuch auf dieser Seite steht.
    </p>

    <h2>7. Recht und Streitbeilegung</h2>
    <p>
      Es gilt deutsches Recht. Lebst du in einem anderen Land, behältst du den Schutz, den dir das dortige Verbraucherrecht zwingend gibt.
    </p>
    <p>
      Wir sind nicht bereit oder verpflichtet, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.
    </p>
  </LegalPage>
);

export default AGB;
