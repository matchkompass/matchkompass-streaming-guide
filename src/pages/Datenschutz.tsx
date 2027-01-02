import LegalPage from "@/components/LegalPage";

const MAIL = <a href="mailto:matchkompass@gmail.com" className="text-link">matchkompass@gmail.com</a>;

const Datenschutz = () => (
  <LegalPage
    title="Datenschutz"
    description="MatchStream setzt keine Cookies und verfolgt dich nicht. Welche Daten beim Aufruf der Seite trotzdem anfallen und welche Rechte du hast."
    path="/datenschutz"
    updated="31.12.2026"
  >
    <p>
      MatchStream setzt keine Cookies, speichert nichts auf deinem Gerät und wertet nicht aus, was du dir ansiehst. Ein Konto gibt es nicht.
      Ein paar technische Daten fallen trotzdem an, sobald du die Seite öffnest.
    </p>

    <h2>Wer verantwortlich ist</h2>
    <p>
      Alexander Schmidt, Daniel Jagob, David Aschauer GbR, Rothenburgstr. 4a, 12163 Berlin.
      Du erreichst uns unter {MAIL} oder <a href="tel:+491735112095" className="text-link">+49 173 5112095</a>.
    </p>

    <h2>Wenn du die Seite öffnest</h2>
    <p>
      Die Seite liegt bei Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA. Damit sie bei dir ankommt, überträgt dein Browser deine IP-Adresse, die aufgerufene Adresse, den Zeitpunkt und Angaben zu Browser und Betriebssystem.
      Vercel leitet aus der IP-Adresse Stadt und Land ab. Eine feste Speicherdauer nennt Vercel nicht, Einzelheiten stehen in der <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener" className="text-link">Datenschutzerklärung von Vercel</a>.
    </p>
    <p>
      Die Daten können in die USA gelangen. Vercel nimmt am EU-US Data Privacy Framework teil, für das ein Angemessenheitsbeschluss der EU-Kommission gilt.
    </p>

    <h2>Vereine, Spiele und Preise</h2>
    <p>
      Diese Angaben lädt dein Browser aus unserer Datenbank bei Supabase, ebenso die Bilder gebuchter Anzeigen. Sie steht in Frankfurt am Main. Auch dabei wird deine IP-Adresse übertragen. Die Zugriffsprotokolle hält Supabase in unserem Tarif einen Tag lang vor.
      Mehr dazu in der <a href="https://supabase.com/privacy" target="_blank" rel="noopener" className="text-link">Datenschutzerklärung von Supabase</a>.
    </p>
    <p>
      Supabase hat seinen Sitz außerhalb der EU. Für Zugriffe von dort gelten die Standardvertragsklauseln der EU.
    </p>
    <p>
      Welche Vereine und Abos du auswählst, schreiben wir nicht in die Datenbank. Die Auswahl steht nur in der Adresszeile, damit du sie als Lesezeichen speichern oder verschicken kannst. Öffnest du so einen Link, gehört sie zur aufgerufenen Adresse, die Vercel erhält.
    </p>

    <h2>Links zu Anbietern</h2>
    <p>
      Links mit einem Sternchen sind Werbelinks. In der Adresse steht ein Kürzel, an dem der Anbieter erkennt, dass du von MatchStream kommst. Wir selbst zählen keine Klicks und erfahren nicht, wer ein Abo abschließt.
      Sobald du auf der Seite des Anbieters bist, gilt dessen Datenschutzerklärung. Dort können auch Cookies gesetzt werden.
    </p>

    <h2>Wenn du uns schreibst</h2>
    <p>
      Unser Postfach liegt bei Google (Gmail). Wir nutzen deine Adresse und deine Nachricht nur, um dir zu antworten, und löschen beides, wenn die Sache erledigt ist und wir es nicht aus gesetzlichen Gründen aufbewahren müssen.
    </p>

    <h2>Warum wir das dürfen</h2>
    <p>
      Rechtsgrundlage ist Art. 6 Abs. 1 Buchst. f DSGVO: Wir haben ein berechtigtes Interesse daran, die Seite sicher und schnell auszuliefern und Nachrichten zu beantworten.
      Ein Cookie-Banner brauchen wir nicht, weil wir nichts auf deinem Gerät speichern oder auslesen (<a href="https://www.gesetze-im-internet.de/ttdsg/__25.html" target="_blank" rel="noopener" className="text-link">§ 25 TDDDG</a>).
      Automatische Entscheidungen oder Profile gibt es nicht.
    </p>

    <h2>Deine Rechte</h2>
    <p>Eine kurze Mail an {MAIL} genügt, wenn du</p>
    <ul>
      <li>wissen willst, welche Daten wir über dich haben (Art. 15 DSGVO),</li>
      <li>Daten berichtigen, löschen oder ihre Nutzung einschränken lassen willst (Art. 16 bis 18 DSGVO),</li>
      <li>Daten in einem gängigen Format mitnehmen willst (Art. 20 DSGVO).</li>
    </ul>
    <p>
      <strong>Du kannst der Verarbeitung jederzeit widersprechen (Art. 21 DSGVO)</strong>, wenn es dafür Gründe gibt, die sich aus deiner Situation ergeben.
    </p>
    <p>
      Beschweren kannst du dich bei jeder Datenschutzbehörde. Für uns zuständig ist die <a href="https://www.datenschutz-berlin.de" target="_blank" rel="noopener" className="text-link">Berliner Beauftragte für Datenschutz und Informationsfreiheit</a>.
    </p>
  </LegalPage>
);

export default Datenschutz;
