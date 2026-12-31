import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHead from "@/components/PageHead";
import SEOHead from "@/components/SEOHead";

const CookieRichtlinie = () => (
  <div className="page flex flex-col">
    <SEOHead 
      title="Cookie-Richtlinie | MatchStream"
      description="Cookie-Richtlinie von MatchStream. Informationen über die Verwendung von Cookies auf unserer Website."
      canonical="https://matchstream.de/cookie-richtlinie"
    />
    <Header />
    <main className="flex-1 pb-20">
      <PageHead title="Cookie-Richtlinie" />
      <div className="wrap mt-7">
        <div className="card max-w-3xl p-5 sm:p-8">
          <p>Hier folgt die Cookie-Richtlinie. Bitte fügen Sie Ihre Informationen zur Verwendung von Cookies ein.</p>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default CookieRichtlinie; 