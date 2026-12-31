import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHead from "@/components/PageHead";
import SEOHead from "@/components/SEOHead";

const Datenschutz = () => (
  <div className="page flex flex-col">
    <SEOHead 
      title="Datenschutz | MatchStream"
      description="Datenschutzerklärung von MatchStream. Informationen über die Verarbeitung Ihrer persönlichen Daten."
      canonical="https://matchstream.de/datenschutz"
      customScripts={[
        {
          id: "usercentrics-ppg",
          src: "https://policygenerator.usercentrics.eu/api/privacy-policy",
          attributes: { "privacy-policy-id": "756816a6-07da-4819-81ad-25d13fc6a565" }
        }
      ]}
    />
    <Header />
    <main className="flex-1 pb-20">
      <PageHead title="Datenschutz" />
      <div className="wrap mt-7">
        <div className="card max-w-3xl p-5 sm:p-8">
          <div className="uc-privacy-policy"></div>
        </div>
      </div>
    </main>
    <Footer />
  </div>
);

export default Datenschutz; 