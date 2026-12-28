export interface ProfileConfig {
  brandName: string;
  handle: string;
  creatorName: string;
  tagline: string;
  subBanner: string;
  intro: string;
  heroImage: string;
  instagramUrl: string;
  youtubeUrl: string;
  businessEmail: string;
  contactPhone: string;
  location: string;
}

export interface LiveMetrics {
  followers: number;
  totalViews: number;
  publishedReels: number;
  avgViewsOverride: string;
  lastUpdated: string;
}

export interface ContentCategory {
  id: string;
  name: string;
  shortCode: string;
  accentBg: string;
  accentText: string;
  focusLine: string;
  sampleHook: string;
  sharePercent: number;
}

export interface InstagramReelItem {
  id: string;
  title: string;
  caption: string;
  category: string;
  instagramUrl: string;
  shortcode?: string;
  thumbnailUrl?: string;
  viewsLabel: string;
  likesLabel: string;
  publishedDate: string;
  source: 'manual' | 'instagram_api';
}

export interface BusinessEnquiry {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  requirements: string;
  submittedAt: string;
  emailDelivered: boolean;
  status: 'New' | 'Reviewed' | 'Booked';
}

export interface CmsState {
  profile: ProfileConfig;
  metrics: LiveMetrics;
  categories: ContentCategory[];
  reels: InstagramReelItem[];
  enquiries: BusinessEnquiry[];
}

export interface CollaborationOpportunity {
  number: string;
  title: string;
  tag: string;
  summary: string;
}

export const COLLABORATION_OPPORTUNITIES: CollaborationOpportunity[] = [
  {
    number: '01',
    title: 'Sponsored Instagram Reels',
    tag: 'HIGH RETENTION',
    summary:
      'Dedicated 45–60s scripted vertical storytelling engineered for maximum watch time, saves, and brand recall.',
  },
  {
    number: '02',
    title: 'Instagram Collab Posts',
    tag: 'DUAL REACH',
    summary:
      'Co-authored Reels published natively across your brand handle and @raghavtalksdaily to multiply organic reach.',
  },
  {
    number: '03',
    title: 'Brand Promotions',
    tag: 'LAUNCH IMPACT',
    summary:
      'Sharp campaign integrations spotlighting luxury goods, automotive launches, fintech products, and modern consumer brands.',
  },
  {
    number: '04',
    title: 'Paid Partnerships',
    tag: 'MULTI-EPISODE',
    summary:
      'Sustained monthly creator series building deep authority and conversion across an ambitious, affluent Indian audience.',
  },
  {
    number: '05',
    title: 'Product & Service Features',
    tag: 'STORY-LED DEMO',
    summary:
      'Editorial product showcases and real-world walkthroughs framed around value, craft, and business storytelling.',
  },
  {
    number: '06',
    title: 'Business Collaborations',
    tag: 'BESPOKE DEALS',
    summary:
      'Founder interviews, showroom & event coverage, brand ambassadorships, and custom short-form content retainers.',
  },
];

export const CMS_STORAGE_KEY = 'raghav_talks_daily_brutalist_v3';

export function formatReadableDate(date: Date = new Date()): string {
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatNumberWithPlus(value: number, plus = true): string {
  const safe = Math.max(0, Math.round(Number.isFinite(value) ? value : 0));
  return `${safe.toLocaleString('en-US')}${plus ? '+' : ''}`;
}

export function computeAverageViewsDisplay(metrics: LiveMetrics): string {
  if (metrics.avgViewsOverride.trim()) {
    return metrics.avgViewsOverride.trim();
  }
  const posts = Math.max(1, Math.round(metrics.publishedReels || 1));
  const rawAvg = metrics.totalViews / posts;
  if (rawAvg >= 1000) {
    const roundedThousand = Math.round(rawAvg / 1000) * 1000;
    return `${roundedThousand.toLocaleString('en-US')}+`;
  }
  return `${Math.round(rawAvg).toLocaleString('en-US')}+`;
}

export function formatCompactCount(num: number): string {
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(num);
}

/**
 * Strictly validates an Instagram URL and extracts the Reel/Post shortcode if present.
 */
export function parseInstagramUrl(rawInput: string): {
  valid: boolean;
  canonicalUrl: string;
  shortcode?: string;
  error?: string;
} {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { valid: false, canonicalUrl: '', error: 'Please enter an Instagram URL.' };
  }

  let candidate = trimmed;
  if (!/^https?:\/\//i.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
      return { valid: false, canonicalUrl: '', error: 'Only HTTPS Instagram URLs are supported.' };
    }
    const host = parsed.hostname.toLowerCase();
    if (host !== 'instagram.com' && host !== 'www.instagram.com' && host !== 'm.instagram.com') {
      return {
        valid: false,
        canonicalUrl: '',
        error: 'URL must be on instagram.com (e.g., https://www.instagram.com/reel/...).',
      };
    }

    const reelMatch = parsed.pathname.match(/^\/(?:reel|reels|p|tv)\/([A-Za-z0-9_-]{5,32})\/?/);
    if (reelMatch) {
      const shortcode = reelMatch[1];
      return {
        valid: true,
        shortcode,
        canonicalUrl: `https://www.instagram.com/reel/${shortcode}/`,
      };
    }

    const cleanPath = parsed.pathname.replace(/\/+$/, '') || '/raghavtalksdaily';
    return {
      valid: true,
      canonicalUrl: `https://www.instagram.com${cleanPath}/`,
    };
  } catch {
    return {
      valid: false,
      canonicalUrl: '',
      error: 'Please enter a valid Instagram Reel or profile link.',
    };
  }
}

export function sanitizeThumbnailUrl(rawInput?: string): string | undefined {
  if (!rawInput) return undefined;
  const trimmed = rawInput.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/assets/aistudio/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function sanitizeHttpsUrl(rawInput: string | undefined, fallback: string): string {
  if (!rawInput) return fallback;
  try {
    const parsed = new URL(rawInput.trim());
    if (parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return fallback;
  } catch {
    return fallback;
  }
}

export const DEFAULT_CMS_STATE: CmsState = {
  profile: {
    brandName: 'RAGHAV TALKS DAILY',
    handle: '@raghavtalksdaily',
    creatorName: 'Raghav Sharma',
    tagline: 'Business. Money. Luxury. Lifestyle. Everything Trending.',
    subBanner: 'BUSINESS. MONEY. LIFESTYLE. EVERYTHING THAT MOVES THE WORLD.',
    intro:
      "Official website of Raghav Sharma — the Indian digital creator behind Raghav Talks Daily (@raghavtalksdaily), breaking down Indian business stories, entrepreneurship, wealth, luxury lifestyle facts, technology, automobiles, and trending news.",
    heroImage: '/assets/aistudio/image_f8db5afc.png',
    instagramUrl: 'https://www.instagram.com/raghavtalksdaily/',
    youtubeUrl: 'https://www.youtube.com/@raghavtalksdaily',
    businessEmail: 'Raghavtalksdaily@gmail.com',
    contactPhone: '',
    location: 'INDIA · GLOBAL REACH',
  },
  metrics: {
    followers: 11000,
    totalViews: 16000000,
    publishedReels: 44,
    avgViewsOverride: '',
    lastUpdated: '25 Dec 2026',
  },
  categories: [
    {
      id: 'cat-biz',
      name: 'Business & Entrepreneurship',
      shortCode: '01 / BIZ',
      accentBg: '#CCFF00',
      accentText: '#0A0A0A',
      focusLine: 'Founder blueprints, iconic brands & scale strategy',
      sampleHook: 'How luxury houses manufacture scarcity and 80% gross margins.',
      sharePercent: 24,
    },
    {
      id: 'cat-money',
      name: 'Money & Wealth',
      shortCode: '02 / WEALTH',
      accentBg: '#1E40FF',
      accentText: '#FFFFFF',
      focusLine: 'Ultra-wealthy net worths, equity math & trophy assets',
      sampleHook: 'How billionaire net worths jump $4B overnight without cash moving.',
      sharePercent: 20,
    },
    {
      id: 'cat-luxury',
      name: 'Luxury Lifestyle',
      shortCode: '03 / LUXURY',
      accentBg: '#FFE500',
      accentText: '#0A0A0A',
      focusLine: 'Fine horology, private aviation & ultra-prime real estate',
      sampleHook: 'Inside the $100M skyline penthouses owned by India’s elite.',
      sharePercent: 18,
    },
    {
      id: 'cat-cars',
      name: 'Cars & Automobiles',
      shortCode: '04 / AUTO',
      accentBg: '#FF4D00',
      accentText: '#FFFFFF',
      focusLine: 'Bespoke hypercars, supercar garages & engineering specs',
      sampleHook: 'Why rare carbon-spec supercars in India double in landed cost.',
      sharePercent: 16,
    },
    {
      id: 'cat-entertainment',
      name: 'Entertainment & Celebrities',
      shortCode: '05 / CULTURE',
      accentBg: '#FFFFFF',
      accentText: '#0A0A0A',
      focusLine: 'Celebrity empires, cinema economics & pop-culture power',
      sampleHook: 'How global entertainers turn stardom into nine-figure brands.',
      sharePercent: 12,
    },
    {
      id: 'cat-trending',
      name: 'Trending Topics & News',
      shortCode: '06 / TRENDING',
      accentBg: '#0A0A0A',
      accentText: '#CCFF00',
      focusLine: 'Fast, verified breakdowns of viral news & sharp trivia',
      sampleHook: 'The real story behind today’s most talked-about headline.',
      sharePercent: 10,
    },
  ],
  reels: [
    {
      id: 'reel-auto-01',
      title: "Inside India's Rarest Bespoke Supercars & Landed Costs",
      caption:
        'Breaking down import duties, factory allocations, and why rare luxury automobiles outperform standard assets.',
      category: 'Cars & Automobiles',
      instagramUrl: 'https://www.instagram.com/raghavtalksdaily/',
      thumbnailUrl: '/src/assets/images/reel_luxury_auto_bright_1798270980298.jpg',
      viewsLabel: '1.2M VIEWS',
      likesLabel: '84K LIKES',
      publishedDate: 'DEC 2026',
      source: 'manual',
    },
    {
      id: 'reel-money-02',
      title: 'How Billionaire Net Worths Actually Work Behind Headlines',
      caption:
        'Public equity stakes, private holding structures, and financial trivia decoded in 60 seconds.',
      category: 'Money & Wealth',
      instagramUrl: 'https://www.instagram.com/raghavtalksdaily/',
      thumbnailUrl: '/src/assets/images/brutalist_reel_culture_1798271701869.jpg',
      viewsLabel: '940K VIEWS',
      likesLabel: '62K LIKES',
      publishedDate: 'DEC 2026',
      source: 'manual',
    },
    {
      id: 'reel-luxury-03',
      title: 'Why Independent Mechanical Watches Beat Hype Cycles',
      caption:
        'Hand-finished Swiss horology, ultra-low production runs, and quiet luxury collecting.',
      category: 'Luxury Lifestyle',
      instagramUrl: 'https://www.instagram.com/raghavtalksdaily/',
      thumbnailUrl: '/src/assets/images/reel_wealth_horology_bright_1798270980312.jpg',
      viewsLabel: '780K VIEWS',
      likesLabel: '51K LIKES',
      publishedDate: 'NOV 2026',
      source: 'manual',
    },
    {
      id: 'reel-biz-04',
      title: 'The Business Math of $50M Coastal Trophy Real Estate',
      caption:
        'How global founders and family offices structure landmark skyline real estate portfolios.',
      category: 'Business & Entrepreneurship',
      instagramUrl: 'https://www.instagram.com/raghavtalksdaily/',
      thumbnailUrl: '/src/assets/images/reel_business_architecture_bright_1798270981178.jpg',
      viewsLabel: '690K VIEWS',
      likesLabel: '47K LIKES',
      publishedDate: 'NOV 2026',
      source: 'manual',
    },
  ],
  enquiries: [],
};

export function sanitizeCmsPayload(parsed: Partial<CmsState>): CmsState {
  const mergedProfile: ProfileConfig = {
    ...DEFAULT_CMS_STATE.profile,
    ...(parsed.profile || {}),
  };

  const parsedIg = parseInstagramUrl(mergedProfile.instagramUrl);
  mergedProfile.instagramUrl = parsedIg.valid
    ? parsedIg.canonicalUrl
    : DEFAULT_CMS_STATE.profile.instagramUrl;
  mergedProfile.youtubeUrl = sanitizeHttpsUrl(
    mergedProfile.youtubeUrl,
    DEFAULT_CMS_STATE.profile.youtubeUrl
  );
  const migratedHero =
    mergedProfile.heroImage === '/src/assets/images/apple_hero_creator_1798270978426.jpg' ||
    mergedProfile.heroImage === '/assets/aistudio/image_6d975b3d.png'
      ? DEFAULT_CMS_STATE.profile.heroImage
      : mergedProfile.heroImage;
  mergedProfile.heroImage =
    sanitizeThumbnailUrl(migratedHero) || DEFAULT_CMS_STATE.profile.heroImage;
  if (
    !mergedProfile.businessEmail ||
    mergedProfile.businessEmail.trim().toLowerCase() === 'sharmaraghav1311@gmail.com'
  ) {
    mergedProfile.businessEmail = DEFAULT_CMS_STATE.profile.businessEmail;
  }
  mergedProfile.contactPhone = '';

  const rawMetrics = parsed.metrics || ({} as Partial<LiveMetrics>);
  const safeMetrics: LiveMetrics = {
    followers:
      typeof rawMetrics.followers === 'number' && Number.isFinite(rawMetrics.followers)
        ? Math.max(0, rawMetrics.followers)
        : DEFAULT_CMS_STATE.metrics.followers,
    totalViews:
      typeof rawMetrics.totalViews === 'number' && Number.isFinite(rawMetrics.totalViews)
        ? Math.max(0, rawMetrics.totalViews)
        : DEFAULT_CMS_STATE.metrics.totalViews,
    publishedReels:
      typeof rawMetrics.publishedReels === 'number' && Number.isFinite(rawMetrics.publishedReels)
        ? Math.max(1, rawMetrics.publishedReels)
        : DEFAULT_CMS_STATE.metrics.publishedReels,
    avgViewsOverride:
      typeof rawMetrics.avgViewsOverride === 'string' ? rawMetrics.avgViewsOverride : '',
    lastUpdated: rawMetrics.lastUpdated || DEFAULT_CMS_STATE.metrics.lastUpdated,
  };

  const safeReels: InstagramReelItem[] = Array.isArray(parsed.reels)
    ? parsed.reels
        .filter((r): r is InstagramReelItem => Boolean(r && typeof r.title === 'string'))
        .map((r) => {
          const parsedLink = parseInstagramUrl(r.instagramUrl || '');
          return {
            ...r,
            instagramUrl: parsedLink.valid
              ? parsedLink.canonicalUrl
              : mergedProfile.instagramUrl,
            shortcode: parsedLink.shortcode,
            thumbnailUrl: sanitizeThumbnailUrl(r.thumbnailUrl),
          };
        })
    : DEFAULT_CMS_STATE.reels;

  return {
    profile: mergedProfile,
    metrics: safeMetrics,
    categories:
      Array.isArray(parsed.categories) && parsed.categories.length > 0
        ? parsed.categories
        : DEFAULT_CMS_STATE.categories,
    reels: safeReels,
    enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : [],
  };
}

export function loadCmsState(): CmsState {
  if (typeof window === 'undefined') return DEFAULT_CMS_STATE;
  try {
    const raw = window.localStorage.getItem(CMS_STORAGE_KEY);
    if (!raw) return DEFAULT_CMS_STATE;
    const parsed = JSON.parse(raw) as Partial<CmsState>;
    return sanitizeCmsPayload(parsed);
  } catch {
    return DEFAULT_CMS_STATE;
  }
}

export function saveCmsState(state: CmsState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CMS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
