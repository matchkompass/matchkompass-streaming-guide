import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface FAQ {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  faqs?: FAQ[];
}

const defaultFAQs: FAQ[] = [
  {
    question: "Welches Abo brauche ich für alle Bundesliga-Spiele?",
    answer: "Von Sky, WOW oder DAZN reicht keins allein. Freitags- und Samstagsspiele laufen einzeln bei Sky und WOW, die Konferenz und der Sonntag bei DAZN. Du brauchst also zwei Abos oder ein Paket, das beide enthält, zum Beispiel bei MagentaTV oder waipu.tv."
  },
  {
    question: "Wo läuft die Champions League?",
    answer: "Fast alle Spiele zeigt DAZN. Am Dienstag überträgt Prime Video ein Topspiel exklusiv. Das Finale am 05.06.2027 läuft kostenlos im ZDF."
  },
  {
    question: "Kann ich ein Abo nur für ein paar Monate buchen?",
    answer: "Ja, bei WOW, DAZN, Prime Video und RTL+ gibt es monatlich kündbare Tarife. Sie kosten im Monat meist mehr als ein Jahresabo. Sky und MagentaTV MegaSport gibt es nur mit 12 Monaten Laufzeit."
  },
  {
    question: "Wie rechnet MatchStream?",
    answer: "Für jeden Wettbewerb ist hinterlegt, wie viele Spiele der Saison ein Anbieter zeigt. Teilen sich Anbieter einen Wettbewerb, wie Sky und DAZN die Bundesliga, werden ihre Spiele zusammengezählt und keines doppelt. Die Zahlen gelten für den ganzen Wettbewerb, nicht für einen einzelnen Verein."
  },
  {
    question: "Sind die Preise aktuell?",
    answer: "Anbieter ändern Preise und Aktionen oft kurzfristig. Es gilt der Preis auf der Seite des Anbieters. Sieh dort nach, bevor du ein Abo abschließt."
  },
  {
    question: "Welche Anbieter sind dabei?",
    answer: "Sky, WOW, DAZN, Prime Video, MagentaTV, waipu.tv, RTL+ und weitere Anbieter, die in Deutschland Fußball zeigen."
  },
  {
    question: "Was kostet MatchStream?",
    answer: "Nichts. Wenn du über einen unserer Links ein Abo abschließt, bekommen wir vom Anbieter eine Provision. Dein Preis ändert sich dadurch nicht."
  }
];

const FAQSection: React.FC<FAQSectionProps> = ({ faqs = defaultFAQs }) => {
  return (
    <section className="wrap pt-16">
      <h2 className="heading">Häufige Fragen</h2>
      <Accordion type="single" collapsible className="card mt-5 max-w-4xl px-5 sm:px-7">
        {faqs.map((faq, index) => (
          <AccordionItem key={index} value={`item-${index}`} className="border-gray-100 last:border-b-0">
            <AccordionTrigger className="py-4 text-left text-base font-medium text-gray-900 hover:text-green-800 hover:no-underline">
              {faq.question}
            </AccordionTrigger>
            {/* Zugeklappte Antworten bleiben im Dokument, sonst fehlen sie Suchmaschinen und der Seitensuche */}
            <AccordionContent forceMount className="max-w-prose pb-5 text-base leading-relaxed text-gray-700">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="mt-5 text-gray-700">
        Etwas stimmt nicht oder fehlt?{" "}
        <a href="mailto:matchkompass@gmail.com" className="text-link">
          matchkompass@gmail.com
        </a>
      </p>

      {/* Schema.org structured data for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            "mainEntity": faqs.map(faq => ({
              "@type": "Question",
              "name": faq.question,
              "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.answer
              }
            }))
          })
        }}
      />
    </section>
  );
};

export default FAQSection;
