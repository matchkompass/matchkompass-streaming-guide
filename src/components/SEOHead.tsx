import { useEffect } from 'react';

const SITE_URL = 'https://matchstream.de';
const DEFAULT_IMAGE = `${SITE_URL}/og-image.jpg`;
const JSON_LD_ID = 'page-structured-data';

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
  customScripts?: Array<{ id: string; src: string; attributes?: Record<string, string> }>;
}

// decodeURI wirft bei kaputten Adressen wie /club/100% einen Fehler
const encodeUrl = (url: string) => {
  try {
    return encodeURI(decodeURI(url));
  } catch {
    return url;
  }
};

const setMeta = (attribute: 'name' | 'property', key: string, content: string) => {
  let meta = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
};

const SEOHead = ({
  title = 'Fußball live streamen: Alle Anbieter im Vergleich | MatchStream',
  description = 'Welcher Anbieter zeigt welche Fußballspiele? Vergleiche Sky, WOW, DAZN, Prime Video und weitere Dienste nach Wettbewerben und Preis.',
  canonical,
  keywords,
  ogImage,
  ogType = 'website',
  noindex = false,
  structuredData,
  breadcrumbs,
  customScripts,
}: SEOHeadProps) => {
  // Ohne eigene Angabe zählt die Adresse ohne Parameter; Umlaute immer kodiert
  const canonicalUrl = encodeUrl(canonical || `${SITE_URL}${window.location.pathname}`);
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

  useEffect(() => {
    document.title = title;

    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large, max-snippet:-1');
    if (keywords) setMeta('name', 'keywords', keywords);
    else document.head.querySelector('meta[name="keywords"]')?.remove();

    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:type', ogType);
    setMeta('property', 'og:url', canonicalUrl);
    setMeta('property', 'og:image', image);
    setMeta('name', 'twitter:card', 'summary_large_image');
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setMeta('name', 'twitter:image', image);

    // Bildmaße nur für das eigene Standardbild angeben
    if (image === DEFAULT_IMAGE) {
      setMeta('property', 'og:image:width', '1200');
      setMeta('property', 'og:image:height', '630');
    } else {
      document.head.querySelectorAll('meta[property^="og:image:"]').forEach((meta) => meta.remove());
    }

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

  // Externe Skripte einzelner Seiten (Datenschutztext, Cookie-Liste). Beim Verlassen entfernen,
  // sonst bleibt der Text beim zweiten Besuch der Seite leer.
  const scripts = JSON.stringify(customScripts ?? []);
  useEffect(() => {
    const elements = (JSON.parse(scripts) as NonNullable<SEOHeadProps['customScripts']>).map(({ id, src, attributes = {} }) => {
      const script = document.createElement('script');
      script.id = id;
      script.src = src;
      Object.entries(attributes).forEach(([key, value]) => script.setAttribute(key, value));
      document.head.appendChild(script);
      return script;
    });
    return () => elements.forEach((script) => script.remove());
  }, [scripts]);

  return null;
};

export default SEOHead;
