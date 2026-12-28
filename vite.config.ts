import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {
  BRAND_FAQ_ITEMS,
  EDITORIAL_PAGES,
  SITE_BANNER_URL,
  SITE_ORIGIN,
  type EditorialPageData,
} from './src/data/seoContent';

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function replaceMetaContent(
  html: string,
  attr: 'name' | 'property',
  key: string,
  newValue: string
): string {
  const escaped = escapeHtml(newValue);
  const pattern = new RegExp(
    `(<meta\\s+[^>]*${attr}="${key}"[^>]*content=")[^"]*("[^>]*>)`,
    'i'
  );
  if (pattern.test(html)) {
    return html.replace(pattern, `$1${escaped}$2`);
  }
  const reversePattern = new RegExp(
    `(<meta\\s+[^>]*content=")[^"]*("[^>]*${attr}="${key}"[^>]*>)`,
    'i'
  );
  return html.replace(reversePattern, `$1${escaped}$2`);
}

function buildRouteJsonLd(page: EditorialPageData): Record<string, unknown> {
  const canonicalUrl = `${SITE_ORIGIN}${page.path}`;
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
        name: page.navLabel,
        item: canonicalUrl,
      },
    ],
  };

  if (page.schemaType === 'Article') {
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          '@id': `${canonicalUrl}#article`,
          headline: page.h1,
          description: page.metaDescription,
          url: canonicalUrl,
          mainEntityOfPage: canonicalUrl,
          image: SITE_BANNER_URL,
          datePublished: page.publishedDate,
          dateModified: page.modifiedDate,
          inLanguage: 'en-IN',
          keywords: page.keywords.join(', '),
          author: {'@id': `${SITE_ORIGIN}/#raghav-sharma`},
          publisher: {'@id': `${SITE_ORIGIN}/#raghav-talks-daily`},
        },
        breadcrumbSchema,
      ],
    };
  }

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': page.schemaType,
        '@id': `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: page.metaTitle,
        description: page.metaDescription,
        datePublished: page.publishedDate,
        dateModified: page.modifiedDate,
        inLanguage: 'en-IN',
        isPartOf: {'@id': `${SITE_ORIGIN}/#website`},
        about: {'@id': `${SITE_ORIGIN}/#raghav-sharma`},
        mainEntity: {'@id': `${SITE_ORIGIN}/#raghav-sharma`},
      },
      breadcrumbSchema,
    ],
  };
}

function buildHomeFaqJsonLd(): Record<string, unknown> {
  return {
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
  };
}

function buildPrerenderedHomeHtml(): string {
  const topicLinks = EDITORIAL_PAGES.filter((p) => p.path.startsWith('/topics/'))
    .map(
      (p) =>
        `<li><a href="${escapeHtml(p.path)}">${escapeHtml(p.navLabel)}</a> — ${escapeHtml(p.lead)}</li>`
    )
    .join('');

  const faqHtml = BRAND_FAQ_ITEMS.map(
    (faq) =>
      `<div><h3>${escapeHtml(faq.question)}</h3><p>${escapeHtml(faq.answer)}</p></div>`
  ).join('');

  return `<main>
    <header>
      <h1>Raghav Talks Daily — Official Website of Raghav Sharma</h1>
      <p>Official website of Raghav Sharma (@raghavtalksdaily), Indian digital content creator sharing Indian business stories, entrepreneurship, wealth, luxury lifestyle facts, technology news India, automobile facts, and trending Indian news.</p>
      <nav aria-label="Primary navigation">
        <a href="/about-raghav-sharma">About Raghav Sharma</a> |
        <a href="/press-media">Press &amp; Media</a> |
        <a href="https://www.instagram.com/raghavtalksdaily/">Raghav Talks Daily Instagram</a> |
        <a href="https://www.youtube.com/@raghavtalksdaily">Raghav Talks Daily YouTube</a> |
        <a href="mailto:Raghavtalksdaily@gmail.com">Raghavtalksdaily@gmail.com</a>
      </nav>
    </header>
    <section>
      <h2>Editorial Briefings &amp; Explainers</h2>
      <ul>${topicLinks}</ul>
    </section>
    <section>
      <h2>Frequently Asked Questions</h2>
      ${faqHtml}
    </section>
  </main>`;
}

function buildPrerenderedEditorialHtml(page: EditorialPageData): string {
  const sectionsHtml = page.sections
    .map((sec) => {
      const points = sec.keyPoints.map((pt) => `<li>${escapeHtml(pt)}</li>`).join('');
      return `<section><h2>${escapeHtml(sec.heading)}</h2><p>${escapeHtml(sec.body)}</p><ul>${points}</ul></section>`;
    })
    .join('');

  const relatedHtml = page.relatedPaths
    .map((relPath) => EDITORIAL_PAGES.find((p) => p.path === relPath))
    .filter((p): p is EditorialPageData => Boolean(p))
    .map((p) => `<li><a href="${escapeHtml(p.path)}">${escapeHtml(p.navLabel)}</a></li>`)
    .join('');

  return `<main>
    <nav aria-label="Breadcrumb"><a href="/">Official Raghav Talks Daily Website</a> / ${escapeHtml(page.navLabel)}</nav>
    <article>
      <header>
        <h1>${escapeHtml(page.h1)}</h1>
        <p>${escapeHtml(page.lead)}</p>
        <p>By <a href="/about-raghav-sharma">Raghav Sharma</a> · <a href="/">Raghav Talks Daily</a> · <a href="mailto:Raghavtalksdaily@gmail.com">Raghavtalksdaily@gmail.com</a></p>
      </header>
      ${sectionsHtml}
      <aside>
        <h2>Continue Exploring</h2>
        <ul>${relatedHtml}</ul>
      </aside>
    </article>
  </main>`;
}

function prerenderSeoRoutes(distDir: string): void {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) return;

  const baseHtml = fs.readFileSync(indexPath, 'utf-8');

  // 1. Pre-render every editorial sub-route as a flat static .html file
  for (const page of EDITORIAL_PAGES) {
    const canonicalUrl = `${SITE_ORIGIN}${page.path}`;
    const ogType = page.schemaType === 'Article' ? 'article' : page.schemaType === 'AboutPage' ? 'profile' : 'website';
    const routeJsonLd = JSON.stringify(buildRouteJsonLd(page));
    const routeSchemaTag = `\n    <script id="raghav-route-schema" type="application/ld+json">${routeJsonLd}</script>`;

    let routeHtml = baseHtml;
    routeHtml = routeHtml.replace(
      /<title>[\s\S]*?<\/title>/i,
      `<title>${escapeHtml(page.metaTitle)}</title>`
    );
    routeHtml = replaceMetaContent(routeHtml, 'name', 'description', page.metaDescription);
    routeHtml = replaceMetaContent(routeHtml, 'name', 'keywords', page.keywords.join(', '));
    routeHtml = routeHtml.replace(
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtml(canonicalUrl)}" />`
    );
    routeHtml = replaceMetaContent(routeHtml, 'property', 'og:type', ogType);
    routeHtml = replaceMetaContent(routeHtml, 'property', 'og:url', canonicalUrl);
    routeHtml = replaceMetaContent(routeHtml, 'property', 'og:title', page.metaTitle);
    routeHtml = replaceMetaContent(routeHtml, 'property', 'og:description', page.metaDescription);
    routeHtml = replaceMetaContent(routeHtml, 'name', 'twitter:title', page.metaTitle);
    routeHtml = replaceMetaContent(routeHtml, 'name', 'twitter:description', page.metaDescription);
    routeHtml = routeHtml.replace('</head>', `${routeSchemaTag}\n  </head>`);
    routeHtml = routeHtml.replace(
      '<div id="root"></div>',
      `<div id="root">${buildPrerenderedEditorialHtml(page)}</div>`
    );

    const outFile = path.join(distDir, `${page.path.replace(/^\//, '')}.html`);
    fs.mkdirSync(path.dirname(outFile), {recursive: true});
    fs.writeFileSync(outFile, routeHtml, 'utf-8');
  }

  // 2. Enhance homepage dist/index.html with static FAQPage schema + semantic initial HTML
  const homeFaqTag = `\n    <script id="raghav-route-schema" type="application/ld+json">${JSON.stringify(buildHomeFaqJsonLd())}</script>`;
  const enhancedHomeHtml = baseHtml
    .replace('</head>', `${homeFaqTag}\n  </head>`)
    .replace('<div id="root"></div>', `<div id="root">${buildPrerenderedHomeHtml()}</div>`);
  fs.writeFileSync(indexPath, enhancedHomeHtml, 'utf-8');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/, pre-renders static SEO HTML snapshots for
      // all routes, and mirrors dist/ into deploy/ for cPanel static hosting.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }

          // Generate static pre-rendered HTML files for all SEO routes
          prerenderSeoRoutes(distDir);

          // Mirror production build into deploy/ so cPanel Git deployment can
          // copy prebuilt static files directly.
          const deployDir = path.resolve(__dirname, 'deploy');
          if (fs.existsSync(distDir)) {
            fs.rmSync(deployDir, {recursive: true, force: true});
            fs.cpSync(distDir, deployDir, {recursive: true, force: true});
            const aistudioDir = path.resolve(deployDir, 'assets', 'aistudio');
            if (fs.existsSync(aistudioDir)) {
              for (const entry of fs.readdirSync(aistudioDir)) {
                if (entry !== 'image_f8db5afc.png') {
                  fs.rmSync(path.resolve(aistudioDir, entry), {recursive: true, force: true});
                }
              }
            }
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
