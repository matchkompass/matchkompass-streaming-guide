import { ChevronRight } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import GoogleAd from "@/components/GoogleAd";
import { adImage, useAds } from "@/hooks/useAds";
import { AD_PLACES, runningAds, type Ad, type AdPlacement } from "@/lib/ads";
import { ADSENSE_ID, ADSENSE_SLOTS } from "@/lib/adsense";

/** Handy und Rechner bekommen ihr eigenes Bild, es lädt immer nur eines */
const AdImage = ({ ad, eager, className }: { ad: Ad; eager?: boolean; className: string }) => {
  const mobile = ad.image_mobile || ad.image_desktop;
  if (!mobile) return null;
  return (
    <picture className="contents">
      {ad.image_desktop && <source className="hidden" media="(min-width: 640px)" srcSet={adImage(ad.image_desktop)} />}
      {/* Mit Überschrift ist das Bild Beiwerk, ohne trägt es die ganze Aussage */}
      <img src={adImage(mobile)} alt={ad.headline ? "" : ad.image_alt ?? ""} loading={eager ? "eager" : "lazy"} className={`object-cover ${className}`} />
    </picture>
  );
};

const AdLink = ({ ad, className, children }: { ad: Ad; className: string; children: ReactNode }) => ad.url.startsWith("/")
  ? <Link to={ad.url} className={className}>{children}</Link>
  : <a href={ad.url} target="_blank" rel={ad.kind === "intern" ? "noopener" : "sponsored nofollow noopener"} className={className}>{children}</a>;

const FOCUS = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-700";

interface AdSlotProps {
  placement: AdPlacement;
  /** Neben dem Text statt über die ganze Breite */
  narrow?: boolean;
  /** Schmales Banner ganz oben. Steht nur da, wenn die Buchung beim Aufbau der Seite schon bekannt ist, sonst rutscht alles nach unten. */
  top?: boolean;
  className?: string;
}

const AdView = ({ ad, narrow, top, className }: Omit<AdSlotProps, "placement"> & { ad: Ad }) => {
  const external = ad.kind === "extern";
  const label = external && <p className={`text-gray-600 ${top ? "text-xs" : "text-sm"}`}>Anzeige von {ad.advertiser}</p>;
  const name = external ? "Anzeige" : "Hinweis";

  // Fertiges Banner des Werbekunden: nur das Bild, im üblichen Format
  if (!ad.headline) return (
    <aside data-until={ad.end_date} aria-label={name} className={`card p-3 ${className}`}>
      {label}
      <AdLink ad={ad} className={`mx-auto block overflow-hidden rounded-lg ${FOCUS} ${external ? "mt-1.5" : ""} ${top ? "aspect-[320/50] max-w-[60.625rem] sm:aspect-[970/90]" : narrow ? "aspect-[300/250] max-w-[21rem]" : "aspect-[300/250] max-w-[60.625rem] sm:aspect-[970/250]"}`}>
        <AdImage ad={ad} eager={top} className="h-full w-full" />
      </AdLink>
    </aside>
  );

  if (top) return (
    <aside data-until={ad.end_date} aria-label={name} className={className}>
      <AdLink ad={ad} className={`card group flex min-h-[4.5rem] items-center gap-3 p-2 pr-3 transition-colors hover:bg-green-50 sm:gap-4 sm:pr-4 ${FOCUS}`}>
        <AdImage ad={ad} eager className="aspect-square h-14 shrink-0 rounded-xl sm:aspect-video" />
        <span className={`min-w-0 flex-1 ${ad.image_desktop || ad.image_mobile ? "" : "pl-2 sm:pl-3"}`}>
          {external && <span className="block text-xs text-gray-600">Anzeige von {ad.advertiser}</span>}
          <span className="block text-sm font-medium leading-snug text-gray-900 sm:text-base">{ad.headline}</span>
          {ad.text && <span className="hidden truncate text-sm text-gray-700 md:block">{ad.text}</span>}
        </span>
        <span className="text-sm font-medium text-green-800 underline decoration-green-800/40 underline-offset-4 group-hover:decoration-green-800 max-sm:sr-only">{ad.button}</span>
        <ChevronRight aria-hidden className="h-4 w-4 shrink-0 text-green-800 sm:hidden" />
      </AdLink>
    </aside>
  );

  const image = ad.image_desktop || ad.image_mobile;
  return (
    <aside data-until={ad.end_date} aria-label={name} className={`card overflow-hidden ${narrow || !image ? "" : "sm:grid sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"} ${className}`}>
      <AdImage ad={ad} className="aspect-video h-full w-full" />
      <div className="self-center p-5">
        {label}
        <p className={`subheading ${external ? "mt-1" : ""}`}>{ad.headline}</p>
        {ad.text && <p className="mt-1.5 text-gray-700">{ad.text}</p>}
        <AdLink ad={ad} className="btn-outline mt-4">{ad.button}</AdLink>
      </div>
    </aside>
  );
};

/**
 * Nur im fertigen HTML: Ist die Anzeige seit dem Build abgelaufen, entfernt dieses Skript sie, bevor sie zu sehen ist, und holt
 * die nächste noch laufende aus dem Vorrat. So steht dort schon dasselbe wie später, wenn React übernimmt.
 */
const DROP_EXPIRED = `(function(s){var t=s.previousElementSibling,a=t.previousElementSibling,d=new Date().toLocaleDateString("sv-SE",{timeZone:"Europe/Berlin"}),n;if(a.dataset.until<d){n=[].find.call(t.content.children,function(e){return e.dataset.until>=d});n?a.replaceWith(n):a.remove()}t.remove();s.remove()})(document.currentScript)`;

/** Werbeplatz. Eigene Buchungen aus der Datenbank gehen vor, sonst füllt Google den Platz, falls eingeschaltet. */
const AdSlot = ({ placement, top, className = "", ...rest }: AdSlotProps) => {
  const { search } = useLocation();
  const ads = useAds();
  const [known] = useState(ads);
  const [ad, ...next] = runningAds(top ? ads.filter(({ id }) => known.some(first => first.id === id)) : ads, placement);
  const look = { top, className, ...rest };

  if (ad) return (
    <>
      <AdView ad={ad} {...look} />
      {import.meta.env.SSR && (
        <>
          <template>{next.map(later => <AdView key={later.id} ad={later} {...look} />)}</template>
          <script dangerouslySetInnerHTML={{ __html: DROP_EXPIRED }} />
        </>
      )}
    </>
  );

  const slot = ADSENSE_SLOTS[placement];
  if (ADSENSE_ID && slot) return <GoogleAd slot={slot} top={top} className={className} />;

  return import.meta.env.DEV && new URLSearchParams(search).has("werbeplaetze") ? (
    <aside className={`rounded-2xl border-2 border-dashed border-gray-400 bg-white p-5 text-gray-700 ${className}`}>
      <p className="font-medium text-gray-900">Freier Werbeplatz</p>
      <p className="text-sm">{AD_PLACES[placement]}</p>
    </aside>
  ) : null;
};

export default AdSlot;
