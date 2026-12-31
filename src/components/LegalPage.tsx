import type { ReactNode } from "react";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PageHead from "@/components/PageHead";
import SEOHead from "@/components/SEOHead";

interface LegalPageProps {
  title: string;
  /** Eigener Titel für Suchmaschinen und Browser-Tab */
  seoTitle?: string;
  description: string;
  path: string;
  /** Datum der letzten Änderung, TT.MM.JJJJ */
  updated: string;
  children: ReactNode;
}

/** Rahmen und Schriftbild der Rechtsseiten */
const LegalPage = ({ title, seoTitle = title, description, path, updated, children }: LegalPageProps) => (
  <div className="page flex flex-col">
    <SEOHead title={`${seoTitle} | MatchStream`} description={description} canonical={`https://matchstream.de${path}`} />
    <Header />
    <main className="flex-1 pb-20">
      <PageHead title={title} />
      <div className="wrap mt-7">
        <article className="card max-w-3xl p-5 leading-relaxed text-gray-800 sm:p-8 [&_h2]:mb-2 [&_h2]:mt-8 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:tracking-tight [&_h2]:text-gray-900 [&_li]:mt-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-3 [&_ul+p]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
          {children}
          <p className="!mt-8 border-t border-gray-100 pt-4 text-sm text-gray-600">Stand: {updated}</p>
        </article>
      </div>
    </main>
    <Footer />
  </div>
);

export default LegalPage;
