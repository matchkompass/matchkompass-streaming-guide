import { Link } from "react-router-dom";
import LegalPage from "@/components/LegalPage";

const law = (paragraph: string, label: string) => (
  <a href={`https://www.gesetze-im-internet.de/bgb/__${paragraph}.html`} target="_blank" rel="noopener noreferrer" className="text-link whitespace-nowrap">{label}</a>
);

const Widerrufsrecht = () => (
  <LegalPage
    title="Widerrufsrecht"
    seoTitle="Streaming-Abo widerrufen: Widerrufsrecht"
    description="Ein online abgeschlossenes Streaming-Abo widerrufst du beim Anbieter, in der Regel innerhalb von 14 Tagen. So gehst du vor."
    path="/widerrufsrecht"
    updated="31.12.2026"
  >
    <p>
      Bei MatchStream kaufst du nichts, deshalb gibt es bei uns auch nichts zu widerrufen. Dein Abo hast du mit dem Streaming-Anbieter abgeschlossen. Den Widerruf schickst du also an ihn, nicht an uns.
    </p>

    <h2>14 Tage Zeit</h2>
    <p>
      Hast du ein Abo online abgeschlossen, kannst du es in der Regel innerhalb von 14 Tagen widerrufen. Gründe musst du nicht nennen. Die Frist beginnt normalerweise mit dem Vertragsabschluss, und es reicht, wenn du den Widerruf rechtzeitig abschickst ({law("355", "§ 355 BGB")}).
    </p>
    <p>
      Es gibt Ausnahmen, in denen das Widerrufsrecht früher endet. Was für dein Abo gilt, steht in der Widerrufsbelehrung des Anbieters.
    </p>

    <h2>So widerrufst du dein Abo</h2>
    <ol>
      <li>Suche auf der Website des Anbieters nach „Vertrag widerrufen“. Eine solche Funktion ist für online geschlossene Verträge Pflicht ({law("356a", "§ 356a BGB")}).</li>
      <li>Gib deinen Namen, den Vertrag und deine E-Mail-Adresse an und schließe mit „Widerruf bestätigen“ ab.</li>
      <li>Hebe die Eingangsbestätigung auf, die dir der Anbieter schicken muss.</li>
    </ol>
    <p className="mt-3">
      Findest du die Funktion nicht, genügt eine E-Mail oder ein Brief an den Anbieter, in dem eindeutig steht, dass du den Vertrag widerrufst.
    </p>

    <h2>Frist vorbei? Dann kündigen</h2>
    <p>
      Nach der Widerrufsfrist kannst du nur noch kündigen. Das Abo läuft dann bis zum nächsten möglichen Termin weiter. Auf der Website des Anbieters findest du dafür „Verträge hier kündigen“ ({law("312k", "§ 312k BGB")}).
      Welche Abos sich monatlich kündigen lassen, siehst du im <Link to="/vergleich" className="text-link">Vergleich</Link>.
    </p>

    <p className="!mt-8">Diese Seite ist eine allgemeine Information und keine Rechtsberatung.</p>
  </LegalPage>
);

export default Widerrufsrecht;
