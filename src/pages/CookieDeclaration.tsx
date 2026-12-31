import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHead from "@/components/PageHead";
import SEOHead from "@/components/SEOHead";

const CookieDeclaration = () => (
  <div className="page flex flex-col">
    <SEOHead 
      title="Cookie-Erklärung | MatchStream"
      description="Cookie-Erklärung von MatchStream. Detaillierte Informationen über die auf unserer Website verwendeten Cookies."
      canonical="https://matchstream.de/cookies"
      customScripts={[
        {
          id: "CookieDeclaration",
          src: "https://consent.cookiebot.com/828eeb3b-e804-4969-85ae-2c7692721f0e/cd.js",
          attributes: { "type": "text/javascript", "async": "true" }
        }
      ]}
    />
    <Header />
    <main className="flex-1 pb-20">
      <PageHead title="Cookie-Erklärung" />
      <div className="wrap mt-7">
        <div className="card max-w-4xl p-5 sm:p-8">
          <div className="prose max-w-none">
            <p className="mb-6">
              Diese Website verwendet Cookies, um Ihnen das bestmögliche Erlebnis zu bieten. 
              Nachfolgend finden Sie eine detaillierte Übersicht über alle auf dieser Website verwendeten Cookies.
            </p>
            
            {/* Cookie declaration will be loaded here by the Cookiebot script */}
            <div id="CookieDeclaration"></div>
          </div>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default CookieDeclaration;