import LegalPage from "@/components/LegalPage";

const Barrierefreiheit = () => (
  <LegalPage
    title="Barrierefreiheit"
    description="Was auf MatchStream ohne Maus und mit starker Vergrößerung funktioniert, welche Lücken wir kennen und wie du uns Hürden meldest."
    path="/barrierefreiheit"
    updated="31.12.2026"
  >
    <p>
      MatchStream soll für alle nutzbar sein, auch ohne Maus, mit Vergrößerung oder mit Screenreader. Hier steht, was wir geprüft haben und wo es noch hakt.
    </p>

    <h2>Was funktioniert</h2>
    <ul>
      <li>Vereinssuche, Abo-Finder und Vergleich lassen sich komplett mit der Tastatur bedienen. Der Rahmen zeigt, wo du gerade bist.</li>
      <li>Bei 400 % Vergrößerung ordnet sich der Text neu an, du musst die Seite zum Lesen nicht seitlich verschieben.</li>
      <li>Text und Hintergrund haben den Kontrast, den die Richtlinie WCAG 2.1 in Stufe AA verlangt.</li>
      <li>Farben stehen nie allein: Neben jedem Balken steht die Zahl der Spiele als Text.</li>
    </ul>

    <h2>Was noch nicht gut funktioniert</h2>
    <ul>
      <li>Die Vergleichstabelle ist am Rechner breiter als der Bildschirm. Du kannst sie mit den Pfeiltasten verschieben, der Überblick leidet aber. Auf schmalen Bildschirmen zeigen wir stattdessen Karten.</li>
      <li>Auf schmalen Bildschirmen und bei starker Vergrößerung verschiebst du die Auswahl der Bundesliga-Vereine im Vergleich seitlich. Über die Suche findest du jeden Verein auch ohne Verschieben.</li>
      <li>Mit Screenreadern haben wir die Seite noch nicht getestet.</li>
      <li>Das Fenster für die Cookie-Einstellungen kommt von einem externen Dienst. Wir haben es nicht geprüft.</li>
      <li>Texte in Leichter Sprache und Videos in Gebärdensprache gibt es nicht.</li>
      <li>Die Seiten der Streaming-Anbieter, auf die wir verlinken, können andere Hürden haben.</li>
    </ul>

    <h2>Wie wir geprüft haben</h2>
    <p>
      Am 31.12.2026 haben wir 25 Seiten und Ansichten in Rechner- und Handybreite automatisch mit dem Prüfprogramm axe-core gegen die WCAG 2.1, Stufe A und AA, getestet. Dabei blieb kein Fehler offen.
      Suche, Abo-Finder und Vergleich haben wir zusätzlich nur mit der Tastatur bedient. Automatische Tests finden nicht jede Hürde, eine Prüfung durch eine unabhängige Stelle gab es nicht.
    </p>

    <h2>Hürde melden</h2>
    <p>
      Etwas lässt sich nicht bedienen oder lesen? Schreib uns an <a href="mailto:matchkompass@gmail.com" className="text-link">matchkompass@gmail.com</a> und nenne die Seite und was nicht klappt.
    </p>
  </LegalPage>
);

export default Barrierefreiheit;
