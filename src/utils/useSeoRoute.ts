import { useEffect } from 'react';
import {
  BRAND_FAQ_ITEMS,
  SITE_BANNER_URL,
  SITE_ORIGIN,
  type EditorialPageData,
} from '../data/seoContent';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const HOME_TITLE = 'Raghav Talks Daily — Official Website of Raghav Sharma';
const HOME_DESCRIPTION =
  'Official website of Raghav Sharma (@raghavtalksdaily) — Indian content creator sharing business news India, luxury lifestyle facts, tech, cars & trending stories.';

function upsertMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

function upsertCanonical(href: string): void {
  let el = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

function upsertRouteJsonLd(schema: Record<string, unknown>): void {
  const scriptId = 'raghav-route-schema';
  let script = document.getElementById(scriptId) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = scriptId;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schema);
}

let gaInitialized = false;

function ensureAnalyticsAndVerification(pathname: string, title: string): void {
  const gscToken = (import.meta.env.VITE_GSC_VERIFICATION as string | undefined)?.trim();
  if (gscToken) {
    upsertMeta('name', 'google-site-verification', gscToken);
  }

  const gaId = (import.meta.env.VITE_GA4_MEASUREMENT_ID as string | undefined)?.trim();
  if (!gaId || !/^G-[A-Z0-9]+$/i.test(gaId)) return;

  if (!gaInitialized) {
    gaInitialized = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId, {
      anonymize_ip: true,
      send_page_view: false,
    });

    const existing = document.querySelector<HTMLScriptElement>(
      `script[src^="https://www.googletagmanager.com/gtag/js"]`
    );
    if (!existing) {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      document.head.appendChild(script);
    }
  }

  window.gtag?.('event', 'page_view', {
    page_title: title,
    page_path: pathname,
    page_location: `${window.location.origin}${pathname}`,
  });
}

export function trackSeoEvent(eventName: string, params?: Record<string, string>): void {
  window.gtag?.('event', eventName, params || {});
}

export function useSeoRoute(pathname: string, activePage: EditorialPageData | null): void {
  useEffect(() => {
    const title = activePage ? activePage.metaTitle : HOME_TITLE;
    const description = activePage ? activePage.metaDescription : HOME_DESCRIPTION;
    const canonicalPath = activePage ? activePage.path : '/';
    const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;

    document.title = title;
    upsertMeta('name', 'description', description);
    upsertMeta('property', 'og:type', activePage?.schemaType === 'Article' ? 'article' : 'profile');
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', SITE_BANNER_URL);
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', SITE_BANNER_URL);
    upsertCanonical(canonicalUrl);

    if (activePage) {
      const breadcrumbSchema = {
        '@type': 'BreadcrumbList',
        '@id': `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Raghav Talks Daily',
            item: `${SITE_ORIGIN}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: activePage.navLabel,
            item: canonicalUrl,
          },
        ],
      };

      const mainNode =
        activePage.schemaType === 'Article'
          ? {
              '@type': 'Article',
              '@id': `${canonicalUrl}#article`,
              headline: activePage.metaTitle,
              description: activePage.metaDescription,
              url: canonicalUrl,
              mainEntityOfPage: canonicalUrl,
              image: SITE_BANNER_URL,
              inLanguage: 'en-IN',
              datePublished: activePage.publishedDate,
              dateModified: activePage.modifiedDate,
              keywords: activePage.keywords.join(', '),
              author: { '@id': `${SITE_ORIGIN}/#raghav-sharma` },
              publisher: { '@id': `${SITE_ORIGIN}/#raghav-talks-daily` },
              isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
            }
          : {
              '@type': activePage.schemaType,
              '@id': `${canonicalUrl}#webpage`,
              name: activePage.metaTitle,
              description: activePage.metaDescription,
              url: canonicalUrl,
              inLanguage: 'en-IN',
              dateModified: activePage.modifiedDate,
              isPartOf: { '@id': `${SITE_ORIGIN}/#website` },
              about: { '@id': `${SITE_ORIGIN}/#raghav-sharma` },
              mainEntity: { '@id': `${SITE_ORIGIN}/#raghav-sharma` },
            };

      upsertRouteJsonLd({
        '@context': 'https://schema.org',
        '@graph': [mainNode, breadcrumbSchema],
      });
    } else {
      upsertRouteJsonLd({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        '@id': `${SITE_ORIGIN}/#faq`,
        mainEntity: BRAND_FAQ_ITEMS.map((item) => ({
          '@type': 'Question',
          name: item.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: item.answer,
          },
        })),
      });
    }

    ensureAnalyticsAndVerification(canonicalPath, title);
  }, [pathname, activePage]);
}
