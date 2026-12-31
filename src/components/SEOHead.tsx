import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE_URL = 'https://matchstream.de';
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;
export const JSON_LD_ID = 'page-structured-data';

interface SEOHeadProps {
  title?: string;
  description?: string;
  canonical?: string;
  keywords?: string;
  ogImage?: string;
  ogType?: string;
  /** Für Seiten, die nicht in den Google-Index sollen (z. B. "nicht gefunden") */
  noindex?: boolean;
  structuredData?: unknown;
  /** Navigationspfad für die Google-Trefferanzeige, ohne Startseite */
  breadcrumbs?: Array<{ name: string; path: string }>;
}

// decodeURI wirft bei kaputten Adressen wie /club/100% einen Fehler
const encodeUrl = (url: string) => {
  try {
    return encodeURI(decodeURI(url));
  } catch {
    return url;
  }
};

type Meta = ['name' | 'property', string, string | undefined];

/** Beim Vorrendern gibt es kein document. Der Build liest die Kopfdaten der zuletzt gerenderten Seite hier. */
export const collected: { head?: { title: string; metas: Meta[]; canonical: string; jsonLd: string; noindex: boolean } } = {};

const setMeta = ([attribute, key, content]: Meta) => {
  let meta = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!content) {
    meta?.remove();
    return;
  }
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
};

// Google zeigt rund 60 Zeichen. Den Seitennamen nennt es im Treffer ohnehin, er fällt bei langen Titeln weg.
const shorten = (title: string) => title.length > 60 ? title.replace(/ \| MatchStream$/, '') : title;

const SEOHead = ({
  title: fullTitle = 'Fußball live streamen: Alle Anbieter im Vergleich | MatchStream',
  description = 'Welcher Anbieter zeigt welche Fußballspiele? Vergleiche Sky, WOW, DAZN, Prime Video und weitere Dienste nach Wettbewerben und Preis.',
  canonical,
  keywords,
  ogImage,
  ogType = 'website',
  noindex = false,
  structuredData,
  breadcrumbs,
}: SEOHeadProps) => {
  const { pathname } = useLocation();
  const title = shorten(fullTitle);
  // Ohne eigene Angabe zählt die Adresse ohne Parameter; Umlaute immer kodiert
  const canonicalUrl = encodeUrl(canonical || `${SITE_URL}${pathname}`);
  const image = ogImage ? new URL(ogImage, SITE_URL).href : DEFAULT_IMAGE;
  const breadcrumbData = breadcrumbs && {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'MatchStream', path: '/' }, ...breadcrumbs].map(({ name, path }, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name,
      item: encodeURI(SITE_URL + path),
    })),
  };
  const data = [structuredData, breadcrumbData].filter(Boolean);
  const jsonLd = data.length && !noindex ? JSON.stringify(data.length === 1 ? data[0] : data) : '';

  // Bildmaße nur für das eigene Standardbild angeben
  const metas: Meta[] = [
    ['name', 'description', description],
    ['name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1'],
    ['name', 'keywords', keywords],
    ['property', 'og:title', title],
    ['property', 'og:description', description],
    ['property', 'og:type', ogType],
    ['property', 'og:url', canonicalUrl],
    ['property', 'og:image', image],
    ['property', 'og:image:width', image === DEFAULT_IMAGE ? '1200' : undefined],
    ['property', 'og:image:height', image === DEFAULT_IMAGE ? '630' : undefined],
    ['name', 'twitter:card', 'summary_large_image'],
    ['name', 'twitter:title', title],
    ['name', 'twitter:description', description],
    ['name', 'twitter:image', image],
  ];
  if (import.meta.env.SSR) collected.head = { title, metas, canonical: noindex ? '' : canonicalUrl, jsonLd, noindex };

  useEffect(() => {
    document.title = title;
    metas.forEach(setMeta);

    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (noindex) {
      canonicalLink?.remove();
    } else {
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.setAttribute('rel', 'canonical');
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.setAttribute('href', canonicalUrl);
    }

    // Eigenes Skript-Element, damit weder FAQ-Daten überschrieben noch alte Daten mitgenommen werden
    document.getElementById(JSON_LD_ID)?.remove();
    if (jsonLd) {
      const script = document.createElement('script');
      script.id = JSON_LD_ID;
      script.type = 'application/ld+json';
      script.textContent = jsonLd;
      document.head.appendChild(script);
    }
  }, [title, description, keywords, canonicalUrl, ogType, image, noindex, jsonLd]);

  return null;
};

export default SEOHead;
