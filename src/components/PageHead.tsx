import type { ReactNode } from "react";
import AppBreadcrumb from "@/components/Breadcrumb";

interface PageHeadProps {
  title: string;
  intro?: ReactNode;
  breadcrumb?: { label: string; href?: string }[];
  /** Vereins- oder Anbieterzeichen neben der Überschrift */
  badge?: ReactNode;
  /** Größere Überschrift für die Startseite */
  large?: boolean;
  children?: ReactNode;
}

/** Heller Seitenkopf. Rechts oben deuten feine Linien Mittellinie und Anstoßkreis an. */
const PageHead = ({ title, intro, breadcrumb, badge, large, children }: PageHeadProps) => (
  <div className="relative">
    <svg
      aria-hidden
      viewBox="0 0 400 400"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className="pointer-events-none absolute right-[3%] top-0 -z-10 hidden h-[26rem] w-[26rem] text-green-700/15 [mask-image:linear-gradient(black_45%,transparent)] md:block"
    >
      <path d="M200 0v400" />
      <circle cx="200" cy="130" r="110" />
      <circle cx="200" cy="130" r="4" fill="currentColor" />
    </svg>
    <div className={`wrap relative ${breadcrumb ? "pt-5" : large ? "pt-10 md:pt-14" : "pt-8 md:pt-10"}`}>
      {breadcrumb && <AppBreadcrumb items={breadcrumb} />}
      <div className={`flex items-center gap-4 md:gap-5 ${breadcrumb ? "pt-3" : ""}`}>
        {badge}
        <h1 className={`text-balance font-bold tracking-tight text-gray-900 ${large ? "text-[2.5rem] leading-[1.08] md:text-6xl" : "text-3xl leading-tight md:text-[2.75rem]"}`}>{title}</h1>
      </div>
      {intro && <p className={`mt-3 max-w-2xl text-pretty text-lg text-gray-700 ${large ? "md:text-xl" : ""}`}>{intro}</p>}
      {children}
    </div>
  </div>
);

export default PageHead;
