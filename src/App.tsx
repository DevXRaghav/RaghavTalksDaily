import { type FormEvent, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Copy,
  SlidersHorizontal,
} from 'lucide-react';
import {
  COLLABORATION_OPPORTUNITIES,
  computeAverageViewsDisplay,
  formatNumberWithPlus,
  formatReadableDate,
  loadCmsState,
  saveCmsState,
  type BusinessEnquiry,
  type CmsState,
} from './data/cmsStore';
import { Header } from './components/Header';
import { ResilientImage } from './components/ResilientImage';
import { ContentDiagram } from './components/ContentDiagram';
import { ElfsightInstagramFeed } from './components/ElfsightInstagramFeed';
import { AdminCmsDrawer, type AdminTab } from './components/AdminCmsDrawer';

interface EnquiryDraft {
  name: string;
  company: string;
  email: string;
  phone: string;
  requirements: string;
}

const INITIAL_ENQUIRY: EnquiryDraft = {
  name: '',
  company: '',
  email: '',
  phone: '',
  requirements: '',
};

const MARQUEE_TOKENS = [
  'BUSINESS. MONEY. LIFESTYLE. EVERYTHING THAT MOVES THE WORLD.',
  '16,000,000+ TOTAL VIEWS',
  '364,000+ AVG VIEWS / REEL',
  '@RAGHAVTALKSDAILY',
];

export default function App() {
  const [cms, setCms] = useState<CmsState>(() => loadCmsState());

  const [adminOpen, setAdminOpen] = useState(false);
  const [adminInitialTab, setAdminInitialTab] = useState<AdminTab>('stats');
  const [adminToken, setAdminToken] = useState<string | null>(null);

  // Section 03 Collaboration Form
  const [enquiryDraft, setEnquiryDraft] = useState<EnquiryDraft>(INITIAL_ENQUIRY);
  const [enquiryError, setEnquiryError] = useState<string | null>(null);
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [submittedEnquiry, setSubmittedEnquiry] = useState<BusinessEnquiry | null>(null);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    saveCmsState(cms);
  }, [cms]);

  // Dynamic canonical & og:url synchronization
  useEffect(() => {
    const canonicalHref = `${window.location.origin}${window.location.pathname}`;
    let canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.rel = 'canonical';
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalHref;

    let ogUrlEl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (!ogUrlEl) {
      ogUrlEl = document.createElement('meta');
      ogUrlEl.setAttribute('property', 'og:url');
      document.head.appendChild(ogUrlEl);
    }
    ogUrlEl.content = canonicalHref;
  }, []);

  const openAdminAt = (tab: AdminTab) => {
    setAdminInitialTab(tab);
    setAdminOpen(true);
  };

  const handleDiagramFilterSelect = () => {
    const target = document.getElementById('reels-showcase');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSubmitEnquiry = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const { name, company, email, phone, requirements } = enquiryDraft;
    if (!name.trim() || !company.trim() || !email.trim() || !phone.trim() || !requirements.trim()) {
      setEnquiryError('Complete all five fields to submit your collaboration brief.');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setEnquiryError('Enter a valid email address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 7) {
      setEnquiryError('Enter a valid contact number.');
      return;
    }

    setEnquiryError(null);
    setSubmittingEnquiry(true);
    let emailDelivered = false;

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          phone: phone.trim(),
          requirements: requirements.trim(),
        }),
      });
      if (response.ok) {
        const payload = (await response.json()) as { emailSent?: boolean };
        emailDelivered = Boolean(payload.emailSent);
      }
    } catch {
      emailDelivered = false;
    } finally {
      setSubmittingEnquiry(false);
    }

    const created: BusinessEnquiry = {
      id: `enq-${Date.now()}`,
      name: name.trim(),
      company: company.trim(),
      email: email.trim(),
      phone: phone.trim(),
      requirements: requirements.trim(),
      submittedAt: formatReadableDate(),
      emailDelivered,
      status: 'New',
    };

    setCms((prev) => ({
      ...prev,
      enquiries: [created, ...prev.enquiries],
    }));
    setSubmittedEnquiry(created);
    setEnquiryDraft(INITIAL_ENQUIRY);
    setCopiedSummary(false);
  };

  const handleCopyEnquiry = async () => {
    if (!submittedEnquiry) return;
    const text = [
      `COLLABORATION ENQUIRY — RAGHAV TALKS DAILY`,
      `Name: ${submittedEnquiry.name}`,
      `Brand / Company: ${submittedEnquiry.company}`,
      `Email: ${submittedEnquiry.email}`,
      `Contact Number: ${submittedEnquiry.phone}`,
      `Campaign Requirements: ${submittedEnquiry.requirements}`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSummary(true);
      window.setTimeout(() => setCopiedSummary(false), 2200);
    } catch {
      setCopiedSummary(false);
    }
  };

  const statBlocks = [
    {
      number: formatNumberWithPlus(cms.metrics.followers, true),
      label: 'INSTAGRAM FOLLOWERS',
      sub: 'Organic engaged community',
      bg: 'bg-white',
      text: 'text-[#0A0A0A]',
      subText: 'text-[#0A0A0A]/70',
    },
    {
      number: formatNumberWithPlus(cms.metrics.totalViews, true),
      label: 'TOTAL VIEWS',
      sub: 'Cumulative short-form reach',
      bg: 'bg-[#CCFF00]',
      text: 'text-[#0A0A0A]',
      subText: 'text-[#0A0A0A]/75',
    },
    {
      number: String(cms.metrics.publishedReels),
      label: 'PUBLISHED REELS',
      sub: 'High-signal vertical stories',
      bg: 'bg-[#1E40FF]',
      text: 'text-white',
      subText: 'text-white/80',
    },
    {
      number: computeAverageViewsDisplay(cms.metrics),
      label: 'AVG. VIEWS PER REEL',
      sub: 'Calculated live from views / Reels',
      bg: 'bg-[#FFE500]',
      text: 'text-[#0A0A0A]',
      subText: 'text-[#0A0A0A]/75',
    },
  ];

  const newEnquiryCount = cms.enquiries.filter((e) => e.status === 'New').length;

  return (
    <div className="min-h-screen bg-[#F4F3EE] text-[#0A0A0A]">
      <Header
        brandName={cms.profile.brandName}
        enquiryCount={adminToken ? newEnquiryCount : 0}
        onOpenAdmin={() => openAdminAt('stats')}
      />

      <main>
        {/* ================================================================
            SECTION 01 — HERO / ABOUT ME
           ================================================================ */}
        <section
          id="hero"
          aria-labelledby="brand-hero-heading"
          className="brutal-grid-bg pt-8 sm:pt-12 pb-14 sm:pb-20"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-8 sm:space-y-10">
            {/* Oversized Primary Brand Masthead */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-xs font-bold uppercase tracking-wider">
                <span>SECTION 01 · CREATOR IDENTITY · {cms.profile.handle}</span>
                <span>{cms.profile.location}</span>
              </div>

              <h1
                id="brand-hero-heading"
                className="font-display text-[clamp(2.9rem,8.4vw,6.85rem)] font-black uppercase tracking-[-0.04em] leading-[0.88] text-[#0A0A0A]"
              >
                RAGHAV TALKS DAILY
              </h1>

              {/* Bold Supporting Tagline Strip */}
              <div className="inline-block bg-[#0A0A0A] text-[#CCFF00] px-4 py-2 border-[3px] border-[#0A0A0A] brutal-shadow-sm">
                <p className="font-display text-sm sm:text-lg md:text-xl font-extrabold tracking-tight">
                  {cms.profile.tagline}
                </p>
              </div>
            </div>

            {/* Full-Width Horizontal Landscape Creator Banner */}
            <a
              href={cms.profile.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Open Raghav Talks Daily on Instagram"
              className="group relative block w-full bg-[#0A0A0A] border-[3px] border-[#0A0A0A] shadow-[4px_4px_0px_#0A0A0A] sm:shadow-[8px_8px_0px_#0A0A0A] brutal-press overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40FF]"
            >
              <ResilientImage
                src={cms.profile.heroImage}
                alt="Raghav Talks Daily — Official Creator Banner"
                fallbackTitle="RAGHAV TALKS DAILY"
                priority
                className="w-full aspect-[23/10] sm:aspect-auto sm:h-auto object-cover object-[49%_50%] block transition-transform duration-300 sm:group-hover:scale-[1.015]"
              />

              {/* Docked bottom bar on phones so artwork stays unobstructed; corner badge on sm+ */}
              <div className="w-full sm:w-auto sm:absolute sm:top-3 sm:right-3 bg-[#CCFF00] text-[#0A0A0A] px-3.5 py-2 sm:px-3 sm:py-1.5 border-t-[3px] sm:border-2 border-[#0A0A0A] flex sm:inline-flex items-center justify-between sm:justify-start gap-1.5">
                <span className="font-mono text-[11px] font-bold uppercase tracking-wide">
                  <span className="sm:hidden">INSTAGRAM · </span>
                  {cms.profile.handle}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </div>
            </a>

            {/* Full-Width Horizontal Positioning + Primary CTAs Strip */}
            <div className="bg-white border-[3px] border-[#0A0A0A] brutal-shadow p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <p className="font-display text-xl sm:text-2xl font-black uppercase tracking-tight leading-[1.12] text-[#0A0A0A]">
                  {cms.profile.subBanner}
                </p>

                <p className="text-base sm:text-lg text-[#0A0A0A]/85 leading-[1.6] max-w-[64ch] font-medium">
                  {cms.profile.intro}
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-wrap items-center lg:justify-end gap-4">
                <a
                  href="#collaborate"
                  className="inline-flex items-center gap-2.5 px-6 py-4 font-display text-sm sm:text-base font-black uppercase tracking-wide bg-[#CCFF00] text-[#0A0A0A] border-[3px] border-[#0A0A0A] brutal-shadow brutal-press whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1E40FF]"
                >
                  <span>LET&apos;S WORK TOGETHER</span>
                  <ArrowRight className="w-5 h-5" aria-hidden="true" />
                </a>

                <a
                  href={cms.profile.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-4 font-mono text-xs sm:text-sm font-bold uppercase bg-white text-[#0A0A0A] border-[3px] border-[#0A0A0A] brutal-shadow-sm brutal-press whitespace-nowrap shrink-0"
                >
                  <span>{cms.profile.handle}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            {/* Oversized Neo-Brutalist Dynamic Statistics Wall */}
            <div className="border-[3px] border-[#0A0A0A] brutal-shadow bg-white">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y-[3px] sm:divide-y-0 sm:divide-x-[3px] divide-[#0A0A0A]">
                {statBlocks.map((stat, idx) => (
                  <div
                    key={stat.label}
                    className={`${stat.bg} ${stat.text} p-6 sm:p-7 flex flex-col justify-between gap-4 ${
                      idx >= 2 ? 'sm:border-t-[3px] lg:border-t-0 border-[#0A0A0A]' : ''
                    }`}
                  >
                    <div className="font-mono text-[11px] font-bold uppercase tracking-wider opacity-85">
                      {stat.label}
                    </div>
                    <div className="font-display text-4xl xl:text-[2.65rem] font-black tracking-tight leading-none tabular-nums">
                      {stat.number}
                    </div>
                    <div className={`text-xs font-medium ${stat.subText}`}>{stat.sub}</div>
                  </div>
                ))}
              </div>

              {/* Dynamic CMS Update Strip */}
              <div className="px-5 py-3 bg-[#0A0A0A] text-[#F4F3EE] border-t-[3px] border-[#0A0A0A] flex flex-wrap items-center justify-between gap-3 font-mono text-xs">
                <span className="tabular-nums">
                  DYNAMIC STATS · LAST UPDATED:{' '}
                  <strong className="text-[#CCFF00]">{cms.metrics.lastUpdated}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => openAdminAt('stats')}
                  className="inline-flex items-center gap-1.5 font-bold uppercase text-[#FFE500] hover:text-[#CCFF00] transition-colors whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>UPDATE NUMBERS IN ADMIN →</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Graphic Kinetic Ticker Strip Between Section 01 & 02 */}
        <div
          aria-hidden="true"
          className="bg-[#0A0A0A] text-[#CCFF00] border-y-[3px] border-[#0A0A0A] py-3.5 overflow-hidden select-none"
        >
          <div className="animate-brutal-marquee font-display text-sm sm:text-base font-black uppercase tracking-wide">
            {[0, 1].map((dup) => (
              <div key={dup} className="flex items-center shrink-0">
                {MARQUEE_TOKENS.map((item) => (
                  <span key={`${dup}-${item}`} className="inline-flex items-center whitespace-nowrap">
                    <span className="px-6">{item}</span>
                    <span className="text-[#FF4D00]">★</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* ================================================================
            SECTION 02 — CONTENT / INSTAGRAM SHOWCASE
           ================================================================ */}
        <section
          id="content"
          aria-labelledby="content-heading"
          className="bg-[#F4F3EE] py-16 sm:py-24 border-b-[3px] border-[#0A0A0A]"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-16">
            {/* Part A: Interactive Neo-Brutalist Content Diagram */}
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="space-y-2">
                  <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#1E40FF]">
                    SECTION 02 · CONTENT ARCHITECTURE
                  </div>
                  <h2
                    id="content-heading"
                    className="font-display text-3xl sm:text-5xl font-black uppercase tracking-tight leading-[0.95] text-[#0A0A0A]"
                  >
                    SIX CATEGORIES. BUILT FOR RETENTION.
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => openAdminAt('categories')}
                  className="self-start md:self-auto inline-flex items-center gap-1.5 px-4 py-2 font-mono text-xs font-bold uppercase bg-white border-2 border-[#0A0A0A] brutal-shadow-sm brutal-press whitespace-nowrap shrink-0"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>EDIT CATEGORIES</span>
                </button>
              </div>

              <ContentDiagram
                handle={cms.profile.handle}
                categories={cms.categories}
                onSelectCategoryFilter={handleDiagramFilterSelect}
              />
            </div>

            {/* Part B: Live Instagram Feed Showcase (Elfsight) */}
            <div id="reels-showcase" className="space-y-7 scroll-mt-24">
              <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-2">
                  <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#FF4D00]">
                    LIVE INSTAGRAM FEED
                  </div>
                  <h3 className="font-display text-3xl sm:text-4xl font-black uppercase tracking-tight text-[#0A0A0A]">
                    LATEST ON {cms.profile.handle}
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={cms.profile.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 font-display text-xs sm:text-sm font-black uppercase tracking-wide bg-[#1E40FF] text-white border-[3px] border-[#0A0A0A] brutal-shadow-sm brutal-press whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A0A0A]"
                  >
                    <span>FOLLOW ON INSTAGRAM</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>

              <ElfsightInstagramFeed />
            </div>
          </div>
        </section>

        {/* ================================================================
            SECTION 03 — COLLABORATIONS / BUSINESS ENQUIRIES
           ================================================================ */}
        <section
          id="collaborate"
          aria-labelledby="collaborate-heading"
          className="bg-white py-16 sm:py-24"
        >
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8 space-y-12">
            {/* Bold Conversion Headline */}
            <div className="space-y-3 max-w-4xl">
              <div className="font-mono text-xs font-bold uppercase tracking-wider text-[#FF4D00]">
                SECTION 03 · COLLABORATIONS &amp; BUSINESS ENQUIRIES
              </div>
              <h2
                id="collaborate-heading"
                className="font-display text-3xl sm:text-5xl xl:text-[3.5rem] font-black uppercase tracking-[-0.03em] leading-[0.95] text-[#0A0A0A]"
              >
                YOUR BRAND. MY AUDIENCE. LET&apos;S MAKE AN IMPACT.
              </h2>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
              {/* Left: 6 Collaboration Opportunities in Asymmetric Neo-Brutalist Grid */}
              <div className="lg:col-span-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {COLLABORATION_OPPORTUNITIES.map((item, idx) => (
                    <div
                      key={item.number}
                      className={`p-5 border-[3px] border-[#0A0A0A] brutal-shadow-sm flex flex-col justify-between gap-3 ${
                        idx === 0
                          ? 'bg-[#CCFF00]'
                          : idx === 3
                            ? 'bg-[#1E40FF] text-white'
                            : 'bg-[#F4F3EE]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 font-mono text-[11px] font-bold uppercase">
                        <span className="tabular-nums">{item.number}</span>
                        <span className="opacity-75">{item.tag}</span>
                      </div>
                      <h3 className="font-display text-lg font-black uppercase tracking-tight leading-tight">
                        {item.title}
                      </h3>
                      <p
                        className={`text-xs leading-relaxed ${
                          idx === 3 ? 'text-white/85' : 'text-[#0A0A0A]/80'
                        }`}
                      >
                        {item.summary}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Direct Contact Block */}
                <div className="p-5 bg-[#0A0A0A] text-[#F4F3EE] border-[3px] border-[#0A0A0A] brutal-shadow-sm flex items-center justify-between gap-4">
                  <div>
                    <div className="font-mono text-[11px] font-bold uppercase text-[#CCFF00]">
                      DIRECT BUSINESS EMAIL
                    </div>
                    <a
                      href={`mailto:${cms.profile.businessEmail}`}
                      className="font-display text-base sm:text-lg font-extrabold hover:text-[#CCFF00] transition-colors break-all"
                    >
                      {cms.profile.businessEmail}
                    </a>
                  </div>
                </div>
              </div>

              {/* Right: High-Contrast Neo-Brutalist Enquiry Form */}
              <div className="lg:col-span-6 bg-[#FFE500] border-[3px] border-[#0A0A0A] brutal-shadow-lg p-6 sm:p-8">
                {submittedEnquiry ? (
                  <div className="bg-white border-[3px] border-[#0A0A0A] p-6 space-y-5">
                    <div className="space-y-2">
                      <div className="font-mono text-xs font-bold uppercase text-[#1E40FF]">
                        {submittedEnquiry.emailDelivered
                          ? 'ENQUIRY LOGGED & EMAILED TO RAGHAV'
                          : 'ENQUIRY SAVED TO DASHBOARD'}
                      </div>
                      <h3 className="font-display text-2xl font-black uppercase">
                        RECEIVED, {submittedEnquiry.name}.
                      </h3>
                      <p className="text-sm text-[#0A0A0A]/80 leading-relaxed">
                        Your campaign enquiry for <strong>{submittedEnquiry.company}</strong> is
                        logged.{' '}
                        {submittedEnquiry.emailDelivered
                          ? `An email notification has been sent to ${cms.profile.businessEmail}.`
                          : `Click below to dispatch a direct copy to ${cms.profile.businessEmail} from your email app as well.`}
                      </p>
                    </div>

                    <div className="p-4 bg-[#F4F3EE] border-2 border-[#0A0A0A] font-mono text-xs space-y-1">
                      <div>
                        <strong>{submittedEnquiry.name}</strong> · {submittedEnquiry.company}
                      </div>
                      <div>
                        {submittedEnquiry.email} · {submittedEnquiry.phone}
                      </div>
                      <div className="pt-1 font-sans text-sm text-[#0A0A0A]">
                        {submittedEnquiry.requirements}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={`mailto:${cms.profile.businessEmail}?subject=${encodeURIComponent(
                          `Collaboration Enquiry — ${submittedEnquiry.company}`
                        )}&body=${encodeURIComponent(
                          `Name: ${submittedEnquiry.name}\nBrand / Company: ${submittedEnquiry.company}\nEmail: ${submittedEnquiry.email}\nContact Number: ${submittedEnquiry.phone}\n\nCampaign Requirements:\n${submittedEnquiry.requirements}`
                        )}`}
                        className="inline-flex items-center gap-2 px-5 py-3 font-display text-xs font-black uppercase bg-[#CCFF00] text-[#0A0A0A] border-2 border-[#0A0A0A] brutal-shadow-sm brutal-press whitespace-nowrap"
                      >
                        <span>OPEN IN EMAIL APP</span>
                        <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                      </a>

                      <button
                        type="button"
                        onClick={handleCopyEnquiry}
                        className="inline-flex items-center gap-1.5 px-4 py-3 font-mono text-xs font-bold uppercase bg-white border-2 border-[#0A0A0A] whitespace-nowrap"
                      >
                        {copiedSummary ? (
                          <>
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>COPIED</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>COPY BRIEF</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => setSubmittedEnquiry(null)}
                        className="px-3 py-2 font-mono text-xs font-bold uppercase underline"
                      >
                        NEW ENQUIRY
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitEnquiry} noValidate className="space-y-4">
                    <div className="pb-3 border-b-[3px] border-[#0A0A0A] flex items-center justify-between gap-4">
                      <h3 className="font-display text-xl sm:text-2xl font-black uppercase">
                        BUSINESS ENQUIRY FORM
                      </h3>
                      <span className="font-mono text-[11px] font-bold uppercase">
                        DIRECT TO EMAIL
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="enq-name"
                          className="block font-mono text-xs font-bold uppercase"
                        >
                          Name *
                        </label>
                        <input
                          id="enq-name"
                          type="text"
                          required
                          placeholder="Your full name"
                          value={enquiryDraft.name}
                          onChange={(e) =>
                            setEnquiryDraft((p) => ({ ...p, name: e.target.value }))
                          }
                          className="w-full px-3.5 py-3 text-sm bg-white text-[#0A0A0A] placeholder:text-[#0A0A0A]/45 border-[3px] border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/25"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="enq-company"
                          className="block font-mono text-xs font-bold uppercase"
                        >
                          Brand / Company *
                        </label>
                        <input
                          id="enq-company"
                          type="text"
                          required
                          placeholder="Brand or agency"
                          value={enquiryDraft.company}
                          onChange={(e) =>
                            setEnquiryDraft((p) => ({ ...p, company: e.target.value }))
                          }
                          className="w-full px-3.5 py-3 text-sm bg-white text-[#0A0A0A] placeholder:text-[#0A0A0A]/45 border-[3px] border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/25"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label
                          htmlFor="enq-email"
                          className="block font-mono text-xs font-bold uppercase"
                        >
                          Email *
                        </label>
                        <input
                          id="enq-email"
                          type="email"
                          required
                          placeholder="you@company.com"
                          value={enquiryDraft.email}
                          onChange={(e) =>
                            setEnquiryDraft((p) => ({ ...p, email: e.target.value }))
                          }
                          className="w-full px-3.5 py-3 text-sm bg-white text-[#0A0A0A] placeholder:text-[#0A0A0A]/45 border-[3px] border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/25"
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label
                          htmlFor="enq-phone"
                          className="block font-mono text-xs font-bold uppercase"
                        >
                          Contact Number *
                        </label>
                        <input
                          id="enq-phone"
                          type="tel"
                          required
                          placeholder="+91 98XXX XXXXX"
                          value={enquiryDraft.phone}
                          onChange={(e) =>
                            setEnquiryDraft((p) => ({ ...p, phone: e.target.value }))
                          }
                          className="w-full px-3.5 py-3 text-sm bg-white text-[#0A0A0A] placeholder:text-[#0A0A0A]/45 border-[3px] border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/25"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="enq-requirements"
                        className="block font-mono text-xs font-bold uppercase"
                      >
                        Campaign Requirements *
                      </label>
                      <textarea
                        id="enq-requirements"
                        rows={4}
                        required
                        placeholder="Sponsored Reel, Collab Post, launch window, target goals..."
                        value={enquiryDraft.requirements}
                        onChange={(e) =>
                          setEnquiryDraft((p) => ({ ...p, requirements: e.target.value }))
                        }
                        className="w-full px-3.5 py-3 text-sm bg-white text-[#0A0A0A] placeholder:text-[#0A0A0A]/45 border-[3px] border-[#0A0A0A] outline-none focus:bg-[#CCFF00]/25 resize-y"
                      />
                    </div>

                    {enquiryError && (
                      <p
                        role="alert"
                        className="px-3 py-2 bg-[#FF4D00] text-white font-mono text-xs font-bold border-2 border-[#0A0A0A]"
                      >
                        {enquiryError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={submittingEnquiry}
                      className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 font-display text-sm sm:text-base font-black uppercase tracking-wide bg-[#0A0A0A] text-[#CCFF00] hover:bg-[#1E40FF] hover:text-white border-[3px] border-[#0A0A0A] brutal-shadow-sm brutal-press disabled:opacity-60 whitespace-nowrap"
                    >
                      <span>
                        {submittingEnquiry ? 'SENDING ENQUIRY...' : 'START A COLLABORATION'}
                      </span>
                      <ArrowRight className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Compact Neo-Brutalist Footer */}
      <footer className="bg-[#0A0A0A] text-[#F4F3EE] border-t-[3px] border-[#0A0A0A]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 py-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="font-display text-sm font-black uppercase tracking-wide">
            RAGHAV TALKS DAILY{' '}
            <span className="font-mono text-xs font-normal text-white/60 ml-2">
              © 2026 · RAGHAV SHARMA
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-6 font-mono text-xs font-bold uppercase">
            <a
              href={cms.profile.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#CCFF00] transition-colors whitespace-nowrap"
            >
              INSTAGRAM
            </a>
            <a
              href={cms.profile.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-[#CCFF00] transition-colors whitespace-nowrap"
            >
              YOUTUBE
            </a>
            <a
              href={`mailto:${cms.profile.businessEmail}`}
              className="hover:text-[#CCFF00] transition-colors whitespace-nowrap"
            >
              EMAIL
            </a>
            <button
              type="button"
              onClick={() => openAdminAt('stats')}
              className="text-[#FFE500] hover:text-[#CCFF00] transition-colors whitespace-nowrap"
            >
              ADMIN DASHBOARD
            </button>
          </div>
        </div>
      </footer>

      {/* Live Neo-Brutalist Admin Dashboard */}
      <AdminCmsDrawer
        open={adminOpen}
        initialTab={adminInitialTab}
        cms={cms}
        adminToken={adminToken}
        onAuthTokenChange={setAdminToken}
        onUpdateCms={setCms}
        onClose={() => setAdminOpen(false)}
      />
    </div>
  );
}
