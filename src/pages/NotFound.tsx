import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHead from "@/components/PageHead";
import SEOHead from "@/components/SEOHead";

interface NotFoundProps {
  title?: string;
  text?: string;
}

const NotFound = ({
  title = "Seite nicht gefunden",
  text = "Diese Adresse gibt es bei MatchStream nicht oder nicht mehr.",
}: NotFoundProps) => (
  <div className="page">
    <SEOHead title={`${title} | MatchStream`} description={text} noindex />
    <Header />
    <main className="min-h-[60vh] pb-20">
      <PageHead title={title} intro={text} />
      <div className="wrap mt-7 flex flex-wrap gap-2">
        <Link to="/competition" className="chip-link">Vereine & Ligen</Link>
        <Link to="/streaming-provider" className="chip-link">Alle Anbieter</Link>
        <Link to="/" className="chip-link">Startseite</Link>
      </div>
    </main>
    <Footer />
  </div>
);

export default NotFound;
