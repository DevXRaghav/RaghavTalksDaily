import { useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Copy } from 'lucide-react';
import {
  EDITORIAL_PAGE_BY_PATH,
  SITE_ORIGIN,
  type EditorialPageData,
} from '../data/seoContent';
import { trackSeoEvent } from '../utils/useSeoRoute';

interface EditorialPageViewProps {
  page: EditorialPageData;
  instagramUrl: string;
  youtubeUrl: string;
  businessEmail: string;
  onNavigate: (path: string, hash?: string) => void;
}

const OFFICIAL_PRESS_BIO =
  'Raghav Sharma is an Indian digital content creator and the founder of Raghav Talks Daily (@raghavtalksdaily). Through short-form video storytelling on Instagram and YouTube, he explores business, entrepreneurship, finance, luxury lifestyles, automobiles, technology, entertainment, and trending Indian news. Official website: https://raghavtalksdaily.com/ | Email: Raghavtalksdaily@gmail.com';

const OFFICIAL_CITATION_HTML =
  'Raghav Sharma (<a href="https://raghavtalksdaily.com/">Raghav Talks Daily</a>)';

export function EditorialPageView({
  page,
  instagramUrl,
  youtubeUrl,
  businessEmail,
  onNavigate,
}: EditorialPageViewProps) {
  const [copiedBio, setCopiedBio] = useState(false);
  const [copiedCitation, setCopiedCitation] = useState(false);

  const relatedPages = page.relatedPaths
    .map((path) => EDITORIAL_PAGE_BY_PATH[path])
    .filter((item): item is EditorialPageData => Boolean(item));

  const handleCopyBio = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_PRESS_BIO);
      setCopiedBio(true);
      trackSeoEvent('copy_press_bio', { page_path: page.path });
      window.setTimeout(() => setCopiedBio(false), 2200);
    } catch {
      setCopiedBio(false);
    }
  };

  const handleCopyCitation = async () => {
    try {
      await navigator.clipboard.writeText(OFFICIAL_CITATION_HTML);
      setCopiedCitation(true);
      trackSeoEvent('copy_citation_html', { page_path: page.path });
      window.setTimeout(() => setCopiedCitation(false), 2200);
    } catch {
      setCopiedCitation(false);
    }
  };

  return (
    <article className="brutal-grid-bg py-10 sm:py-16">
      <div className="max-w-[1040px] mx-auto px-4 sm:px-8 space-y-10">
        {/* Breadcrumb & Back Link */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/');
              }}
              className="hover:underline decoration-2 underline-offset-4 text-[#1E40FF]"
            >
              Official Raghav Talks Daily Website
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#0A0A0A]">{page.navLabel}</span>
          </nav>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('/');
            }}
            className="inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] brutal-shadow-sm brutal-press whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>BACK TO HOMEPAGE</span>
          </a>
        </div>

        {/* Masthead Header Card */}
        <header
          className={`border-[3px] border-[#0A0A0A] brutal-shadow-lg p-6 sm:p-10 space-y-5 ${
            page.accentBg === '#1E40FF'
              ? 'bg-[#1E40FF] text-white'
              : page.accentBg === '#FFE500'
                ? 'bg-[#FFE500] text-[#0A0A0A]'
                : page.accentBg === '#FF4D00'
                  ? 'bg-[#FF4D00] text-white'
                  : page.accentBg === '#0A0A0A'
                    ? 'bg-[#0A0A0A] text-[#CCFF00]'
                    : 'bg-[#CCFF00] text-[#0A0A0A]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs font-bold uppercase opacity-90">
            <span>{page.categoryCode}</span>
            <span>BY RAGHAV SHARMA · RAGHAV TALKS DAILY</span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black uppercase tracking-[-0.03em] leading-[0.94]">
            {page.h1}
          </h1>

          <p className="text-base sm:text-lg font-medium leading-relaxed max-w-[68ch] opacity-95">
            {page.lead}
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackSeoEvent('outbound_instagram', { source: page.slug })}
              className="inline-flex items-center gap-2 px-5 py-3 font-display text-xs sm:text-sm font-black uppercase bg-[#0A0A0A] text-[#CCFF00] border-2 border-[#0A0A0A] brutal-press whitespace-nowrap"
            >
              <span>RAGHAV TALKS DAILY INSTAGRAM</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href="/#collaborate"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('/', '#collaborate');
              }}
              className="inline-flex items-center gap-2 px-5 py-3 font-mono text-xs font-bold uppercase bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] brutal-press whitespace-nowrap"
            >
              <span>COLLABORATE WITH RAGHAV SHARMA</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </header>

        {/* Press Quick-Copy Card (Press & Media page only) */}
        {page.slug === 'press-media' && (
          <section
            aria-labelledby="press-quick-copy-heading"
            className="bg-[#FFE500] border-[3px] border-[#0A0A0A] brutal-shadow p-6 sm:p-7 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="press-quick-copy-heading"
                className="font-display text-xl sm:text-2xl font-black uppercase"
              >
                READY-TO-USE OFFICIAL CITATION &amp; BIO
              </h2>
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyBio}
                  className="inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase bg-[#0A0A0A] text-[#CCFF00] border-2 border-[#0A0A0A] brutal-press whitespace-nowrap"
                >
                  {copiedBio ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>BIO COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>COPY OFFICIAL BIO</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleCopyCitation}
                  className="inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-bold uppercase bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] brutal-press whitespace-nowrap"
                >
                  {copiedCitation ? (
                    <>
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>LINK COPIED</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>COPY CITATION HTML</span>
                    </>
                  )}
                </button>
              </div>
            </div>
            <p className="bg-white border-2 border-[#0A0A0A] p-4 text-sm leading-relaxed font-medium text-[#0A0A0A]">
              {OFFICIAL_PRESS_BIO}
            </p>
            <div className="bg-[#F4F3EE] border-2 border-[#0A0A0A] px-4 py-3 font-mono text-xs text-[#0A0A0A] break-all">
              <span className="font-bold uppercase mr-2 text-[#1E40FF]">LINK ATTRIBUTION:</span>
              <code>{OFFICIAL_CITATION_HTML}</code>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono text-xs font-bold">
              <span>CANONICAL URL: {SITE_ORIGIN}/</span>
              <a
                href={`mailto:${businessEmail}`}
                className="underline decoration-2 underline-offset-4 hover:text-[#1E40FF]"
              >
                MEDIA EMAIL: {businessEmail}
              </a>
            </div>
          </section>
        )}

        {/* Editorial Content Sections */}
        <div className="space-y-6">
          {page.sections.map((section, idx) => (
            <section
              key={section.heading}
              className="bg-white border-[3px] border-[#0A0A0A] brutal-shadow p-6 sm:p-8 space-y-4"
            >
              <div className="font-mono text-xs font-bold uppercase text-[#1E40FF]">
                PART 0{idx + 1}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight leading-tight text-[#0A0A0A]">
                {section.heading}
              </h2>
              <p className="text-base text-[#0A0A0A]/85 leading-[1.7] font-medium">
                {section.body}
              </p>
              <ul className="pt-2 space-y-2.5 border-t-2 border-[#0A0A0A]/15">
                {section.keyPoints.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-3 text-sm sm:text-base font-medium text-[#0A0A0A]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 w-2.5 h-2.5 bg-[#CCFF00] border-2 border-[#0A0A0A] shrink-0"
                    />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        {/* Verified Profile & Official Entity Box */}
        <section
          aria-labelledby="entity-verification-heading"
          className="bg-[#0A0A0A] text-[#F4F3EE] border-[3px] border-[#0A0A0A] brutal-shadow p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
        >
          <div className="space-y-2">
            <div className="font-mono text-xs font-bold uppercase text-[#CCFF00]">
              VERIFIED DIGITAL IDENTITY
            </div>
            <h2
              id="entity-verification-heading"
              className="font-display text-2xl font-black uppercase"
            >
              RAGHAV SHARMA · RAGHAV TALKS DAILY
            </h2>
            <p className="text-sm text-white/80 max-w-[54ch]">
              Follow the official channels or email{' '}
              <a
                href={`mailto:${businessEmail}`}
                className="text-[#CCFF00] underline underline-offset-4"
              >
                {businessEmail}
              </a>{' '}
              for brand collaborations, press enquiries, and interviews.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a
              href={instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 font-mono text-xs font-bold uppercase bg-[#CCFF00] text-[#0A0A0A] border-2 border-[#0A0A0A] whitespace-nowrap"
            >
              <span>INSTAGRAM</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 font-mono text-xs font-bold uppercase bg-white text-[#0A0A0A] border-2 border-[#0A0A0A] whitespace-nowrap"
            >
              <span>YOUTUBE</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </section>

        {/* Contextual Internal Linking Grid */}
        {relatedPages.length > 0 && (
          <section aria-labelledby="related-topics-heading" className="space-y-4">
            <h2
              id="related-topics-heading"
              className="font-display text-2xl font-black uppercase tracking-tight"
            >
              EXPLORE MORE ON RAGHAV TALKS DAILY
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {relatedPages.map((rel) => (
                <a
                  key={rel.path}
                  href={rel.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(rel.path);
                  }}
                  className="bg-white border-[3px] border-[#0A0A0A] brutal-shadow-sm brutal-press p-5 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-2">
                    <div className="font-mono text-[11px] font-bold uppercase text-[#1E40FF]">
                      {rel.categoryCode}
                    </div>
                    <h3 className="font-display text-lg font-black uppercase leading-snug text-[#0A0A0A]">
                      {rel.navLabel}
                    </h3>
                    <p className="text-xs text-[#0A0A0A]/80 leading-relaxed line-clamp-3">
                      {rel.lead}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-[#0A0A0A]">
                    <span>READ GUIDE</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </a>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
