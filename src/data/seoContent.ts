export const SITE_ORIGIN = 'https://raghavtalksdaily.com';
export const SITE_BANNER_PATH = '/assets/aistudio/image_f8db5afc.png';
export const SITE_BANNER_URL = `${SITE_ORIGIN}${SITE_BANNER_PATH}`;

export interface EditorialSection {
  heading: string;
  body: string;
  keyPoints: string[];
}

export interface EditorialPageData {
  slug: string;
  path: string;
  navLabel: string;
  categoryCode: string;
  accentBg: string;
  accentText: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  publishedDate: string;
  modifiedDate: string;
  schemaType: 'Article' | 'AboutPage' | 'WebPage';
  keywords: string[];
  sections: EditorialSection[];
  relatedPaths: string[];
}

export interface BrandFaqItem {
  question: string;
  answer: string;
}

export const BRAND_FAQ_ITEMS: BrandFaqItem[] = [
  {
    question: 'Who is Raghav Sharma?',
    answer:
      'Raghav Sharma is an Indian digital creator and the founder behind Raghav Talks Daily (@raghavtalksdaily). He creates concise short-form video explainers covering Indian business stories, entrepreneurship, wealth, luxury lifestyle facts, technology, automobiles, and trending Indian news.',
  },
  {
    question: 'Who runs Raghav Talks Daily?',
    answer:
      'Raghav Talks Daily is independently created, researched, and presented by Raghav Sharma. This official website (raghavtalksdaily.com), along with @raghavtalksdaily on Instagram and YouTube, forms the verified digital identity of the brand.',
  },
  {
    question: 'What topics does Raghav Talks Daily cover?',
    answer:
      'Raghav Talks Daily focuses on six editorial pillars: Business & Entrepreneurship, Money & Wealth, Luxury Lifestyle Facts, Technology News India, Cars & Automobiles, and Trending Indian News.',
  },
  {
    question: 'How can brands, podcasts, or media publications contact Raghav Sharma?',
    answer:
      'Brands, agencies, journalists, and event organisers can reach Raghav Sharma directly at Raghavtalksdaily@gmail.com or submit a campaign brief through the Business Enquiry Form on the official Raghav Talks Daily website.',
  },
];

export const EDITORIAL_PAGES: EditorialPageData[] = [
  {
    slug: 'about-raghav-sharma',
    path: '/about-raghav-sharma',
    navLabel: 'About Raghav Sharma',
    categoryCode: 'CREATOR PROFILE',
    accentBg: '#CCFF00',
    accentText: '#0A0A0A',
    metaTitle: 'About Raghav Sharma — Founder of Raghav Talks Daily',
    metaDescription:
      'Meet Raghav Sharma, the Indian digital creator behind Raghav Talks Daily (@raghavtalksdaily). Explore his business, luxury, tech, and automobile explainers.',
    h1: 'ABOUT RAGHAV SHARMA',
    lead: 'Raghav Sharma is the Indian digital content creator behind Raghav Talks Daily, breaking down business strategy, wealth, luxury lifestyle facts, technology, automobiles, and trending stories into clear short-form explainers.',
    publishedDate: '2026-12-27',
    modifiedDate: '2026-12-27',
    schemaType: 'AboutPage',
    keywords: [
      'Raghav Sharma',
      'Raghav Sharma Creator',
      'Raghav Talks Daily',
      'Indian Content Creator',
      'Indian Digital Creator',
      'Business Content Creator India',
    ],
    sections: [
      {
        heading: 'The Creator Behind Raghav Talks Daily',
        body: 'Raghav Talks Daily was built by Raghav Sharma with a simple editorial goal: make complex business, wealth, and lifestyle stories accessible in under sixty seconds without losing depth. Every explainer distils real-world commercial mechanics—how iconic brands price scarcity, how founders scale companies, and what drives major headlines across India and global markets.',
        keyPoints: [
          'Founder and voice of Raghav Talks Daily (@raghavtalksdaily)',
          'Focuses on business news India, finance and business explainers, luxury, technology, and automobiles',
          'Published across Instagram Reels and YouTube Shorts for an ambitious Indian and global audience',
        ],
      },
      {
        heading: 'Editorial Approach & Storytelling Style',
        body: 'Rather than repeating surface-level headlines, Raghav Sharma frames each topic around practical curiosity—combining clear hooks, crisp pacing, and structured breakdowns that audiences can immediately understand and share.',
        keyPoints: [
          'Research-led scripts built for clarity and high viewer retention',
          'Covers Indian entrepreneurs, billionaire business models, luxury craft, and modern mobility',
          'Direct brand collaborations designed to fit seamlessly into native editorial storytelling',
        ],
      },
      {
        heading: 'Official Channels & Brand Verification',
        body: 'To verify authentic profiles, collaborations, or media references for Raghav Sharma and Raghav Talks Daily, rely strictly on the official website (raghavtalksdaily.com), Instagram (@raghavtalksdaily), YouTube (@raghavtalksdaily), and official email Raghavtalksdaily@gmail.com.',
        keyPoints: [
          'Official Website: raghavtalksdaily.com',
          'Official Instagram: instagram.com/raghavtalksdaily',
          'Official YouTube: youtube.com/@raghavtalksdaily',
          'Business & Press Email: Raghavtalksdaily@gmail.com',
        ],
      },
    ],
    relatedPaths: [
      '/topics/business-entrepreneurship',
      '/topics/luxury-wealth',
      '/press-media',
    ],
  },
  {
    slug: 'business-entrepreneurship',
    path: '/topics/business-entrepreneurship',
    navLabel: 'Business & Entrepreneurship',
    categoryCode: '01 / BUSINESS',
    accentBg: '#CCFF00',
    accentText: '#0A0A0A',
    metaTitle: 'Business & Entrepreneurship Explainers — Raghav Talks Daily',
    metaDescription:
      'Explore Indian business stories, Indian entrepreneurs, startup models, and finance and business explainers by Raghav Sharma on Raghav Talks Daily.',
    h1: 'BUSINESS & ENTREPRENEURSHIP',
    lead: 'Deep-dive short-form breakdowns of Indian business stories, founder playbooks, startup unit economics, and global corporate strategy presented by Raghav Sharma.',
    publishedDate: '2026-12-27',
    modifiedDate: '2026-12-27',
    schemaType: 'Article',
    keywords: [
      'Business Content Creator India',
      'Indian Business Stories',
      'Indian Entrepreneurs',
      'Business News India',
      'Finance and Business Explainers',
      'Raghav Talks Daily',
    ],
    sections: [
      {
        heading: 'How Indian Entrepreneurs Build Durable Brands',
        body: 'From bootstrapped consumer companies to category-defining conglomerates, Indian entrepreneurs navigate unique distribution, pricing, and trust dynamics. On Raghav Talks Daily, Raghav Sharma examines how standout businesses turn narrow advantages into long-term market leadership.',
        keyPoints: [
          'Distribution moats, retail scale, and direct-to-consumer positioning in India',
          'Pricing power, gross-margin strategy, and brand equity lessons',
          'Case studies on family-owned legacies and modern startup founders',
        ],
      },
      {
        heading: 'Finance and Business Explainers Without Jargon',
        body: 'Financial headlines often bury the core story in dense terminology. Raghav Talks Daily translates balance-sheet shifts, M&A deals, IPO mechanics, and revenue models into plain-English business explainers that everyday professionals and founders can apply.',
        keyPoints: [
          'How companies structure capital, valuations, and strategic acquisitions',
          'Why certain business models stay profitable through market slowdowns',
          'Clear visual storytelling tailored for short-form discovery on Instagram and YouTube',
        ],
      },
    ],
    relatedPaths: [
      '/topics/luxury-wealth',
      '/topics/technology',
      '/about-raghav-sharma',
    ],
  },
  {
    slug: 'luxury-wealth',
    path: '/topics/luxury-wealth',
    navLabel: 'Luxury & Wealth',
    categoryCode: '02 / LUXURY & WEALTH',
    accentBg: '#FFE500',
    accentText: '#0A0A0A',
    metaTitle: 'Luxury Lifestyle Facts & Indian Billionaires — Raghav Talks Daily',
    metaDescription:
      'Discover luxury lifestyle facts, Indian billionaires, wealth mechanics, horology, and trophy assets decoded by Raghav Sharma on Raghav Talks Daily.',
    h1: 'LUXURY & WEALTH',
    lead: 'Unpacking luxury lifestyle facts, how Indian billionaires structure wealth, and the business math behind fine watches, aviation, heritage houses, and prime real estate.',
    publishedDate: '2026-12-27',
    modifiedDate: '2026-12-27',
    schemaType: 'Article',
    keywords: [
      'Luxury Lifestyle Facts',
      'Indian Billionaires',
      'Finance and Business Explainers',
      'Raghav Talks Daily',
      'Raghav Sharma',
    ],
    sections: [
      {
        heading: 'The Economics Behind Luxury Lifestyle Facts',
        body: 'True luxury operates on different rules from mass retail. Scarcity, artisanal craftsmanship, waitlists, and cultural heritage allow legacy luxury houses to command extraordinary margins while preserving desirability across decades.',
        keyPoints: [
          'Why heritage watchmakers and fashion houses intentionally cap production',
          'Quiet luxury vs. logo-driven positioning in India’s growing affluent market',
          'The investment and collector dynamics of rare timepieces and trophy real estate',
        ],
      },
      {
        heading: 'Understanding Indian Billionaires & Modern Wealth',
        body: 'Headlines about Indian billionaires often focus on daily net-worth swings without explaining equity ownership, holding companies, or long-term capital allocation. Raghav Sharma breaks down how generational wealth is created, compounded, and protected.',
        keyPoints: [
          'Public equity stakes vs. liquid wealth in billionaire rankings',
          'How industrial empires and new-age founders diversify across sectors',
          'Key lessons everyday wealth builders can draw from capital discipline',
        ],
      },
    ],
    relatedPaths: [
      '/topics/business-entrepreneurship',
      '/topics/automobiles',
      '/about-raghav-sharma',
    ],
  },
  {
    slug: 'technology',
    path: '/topics/technology',
    navLabel: 'Technology',
    categoryCode: '03 / TECHNOLOGY',
    accentBg: '#1E40FF',
    accentText: '#FFFFFF',
    metaTitle: 'Technology News India & Startup Innovation — Raghav Talks Daily',
    metaDescription:
      'Stay updated on technology news India, AI shifts, digital products, and tech startups explained clearly by Raghav Sharma on Raghav Talks Daily.',
    h1: 'TECHNOLOGY & INNOVATION',
    lead: 'Clear explainers on technology news India, artificial intelligence, consumer hardware, and the digital platforms reshaping business and daily life.',
    publishedDate: '2026-12-27',
    modifiedDate: '2026-12-27',
    schemaType: 'Article',
    keywords: [
      'Technology News India',
      'Indian Entrepreneurs',
      'Business News India',
      'Raghav Talks Daily',
      'Raghav Sharma Creator',
    ],
    sections: [
      {
        heading: 'Technology News India: From AI to Digital Infrastructure',
        body: 'India sits at the centre of global software adoption, digital payments, and mobile-first innovation. Raghav Talks Daily tracks major product launches, platform shifts, and artificial intelligence breakthroughs—explaining what actually matters for users and businesses.',
        keyPoints: [
          'How AI tools and automation are transforming modern workflows and startups',
          'Why India’s digital public infrastructure fuels rapid consumer-tech scale',
          'Big-tech strategy, hardware design bets, and ecosystem competition',
        ],
      },
      {
        heading: 'Connecting Tech Trends to Real Business Impact',
        body: 'Technology becomes compelling when paired with commercial clarity. Each tech explainer connects engineering breakthroughs directly to market adoption, revenue models, and consumer behaviour.',
        keyPoints: [
          'Breaking down flagship product economics and supply-chain moves',
          'Spotting real utility versus short-lived tech hype',
          'Tailored for tech enthusiasts, startup operators, and curious viewers',
        ],
      },
    ],
    relatedPaths: [
      '/topics/business-entrepreneurship',
      '/topics/trending-indian-news',
      '/topics/automobiles',
    ],
  },
  {
    slug: 'automobiles',
    path: '/topics/automobiles',
    navLabel: 'Automobiles',
    categoryCode: '04 / AUTOMOBILES',
    accentBg: '#FF4D00',
    accentText: '#FFFFFF',
    metaTitle: 'Automobile Facts, Supercars & Mobility — Raghav Talks Daily',
    metaDescription:
      'Explore automobile facts, luxury cars in India, supercar engineering, import costs, and mobility trends decoded by Raghav Sharma on Raghav Talks Daily.',
    h1: 'CARS & AUTOMOBILES',
    lead: 'Sharp automobile facts covering luxury marques, bespoke supercar allocations, automotive engineering, and the real cost of owning exotic cars in India.',
    publishedDate: '2026-12-27',
    modifiedDate: '2026-12-27',
    schemaType: 'Article',
    keywords: [
      'Automobile Facts',
      'Luxury Lifestyle Facts',
      'Indian Content Creator',
      'Raghav Talks Daily',
      'Raghav Sharma',
    ],
    sections: [
      {
        heading: 'Automobile Facts & Supercar Engineering',
        body: 'Automotive icons combine mechanical precision, brand theatre, and obsessive design. On Raghav Talks Daily, Raghav Sharma uncovers the engineering stories, bespoke specs, and collector history that turn flagship cars into rolling cultural symbols.',
        keyPoints: [
          'Why limited-run supercars appreciate while standard luxury models depreciate',
          'Import duties, homologation, and landed pricing of exotic cars in India',
          'EV performance shifts versus classic internal-combustion heritage',
        ],
      },
      {
        heading: 'India’s Evolving Luxury & Performance Car Market',
        body: 'With growing affluence and expanding road infrastructure, India has become a strategic market for global luxury automakers. Raghav Talks Daily spotlights major launches, showroom storytelling, and brand positioning across the automotive industry.',
        keyPoints: [
          'How global marques tailor bespoke editions for Indian collectors',
          'Behind the dealership experience and brand partnerships in automotive media',
          'Fast, visual car stories crafted for enthusiasts and general audiences alike',
        ],
      },
    ],
    relatedPaths: [
      '/topics/luxury-wealth',
      '/topics/technology',
      '/topics/business-entrepreneurship',
    ],
  },
  {
    slug: 'trending-indian-news',
    path: '/topics/trending-indian-news',
    navLabel: 'Trending Indian News',
    categoryCode: '05 / TRENDING NEWS',
    accentBg: '#0A0A0A',
    accentText: '#CCFF00',
    metaTitle: 'Trending News India & Business Stories — Raghav Talks Daily',
    metaDescription:
      'Follow trending news India, viral business news India, pop-culture economics, and crisp daily explainers by Raghav Sharma on Raghav Talks Daily.',
    h1: 'TRENDING INDIAN NEWS',
    lead: 'Fast, clear context behind trending news India—connecting viral headlines, corporate moves, and entertainment moments to the bigger story underneath.',
    publishedDate: '2026-12-27',
    modifiedDate: '2026-12-27',
    schemaType: 'Article',
    keywords: [
      'Trending News India',
      'Business News India',
      'Indian Digital Creator',
      'Raghav Talks Daily',
      'Raghav Talks Daily Instagram',
    ],
    sections: [
      {
        heading: 'Cutting Through Noise in Trending News India',
        body: 'When a major corporate announcement, policy change, or pop-culture headline trends across India, social feeds fill quickly with fragmented takes. Raghav Talks Daily focuses on concise context—explaining what happened, why it matters, and what comes next.',
        keyPoints: [
          'Daily short-form explainers on business news India and cultural milestones',
          'Connecting entertainment, sports, and celebrity moves to underlying brand economics',
          'Clear, structured summaries built for busy readers and mobile viewers',
        ],
      },
      {
        heading: 'Follow Daily Updates Across Official Channels',
        body: 'The fastest way to catch new trending breakdowns is on the official Raghav Talks Daily Instagram feed (@raghavtalksdaily), mirrored right here on raghavtalksdaily.com alongside YouTube Shorts.',
        keyPoints: [
          'Watch the live Instagram feed directly on the homepage',
          'Follow @raghavtalksdaily on Instagram for new Reels as they drop',
          'Reach out for timely brand integrations and topical campaign collaborations',
        ],
      },
    ],
    relatedPaths: [
      '/topics/business-entrepreneurship',
      '/topics/technology',
      '/about-raghav-sharma',
    ],
  },
  {
    slug: 'press-media',
    path: '/press-media',
    navLabel: 'Press & Media',
    categoryCode: 'MEDIA KIT & CITATIONS',
    accentBg: '#FFFFFF',
    accentText: '#0A0A0A',
    metaTitle: 'Press & Media Information — Raghav Talks Daily (Raghav Sharma)',
    metaDescription:
      'Official press bio, verified links, brand facts, and media contact for Raghav Sharma, creator of Raghav Talks Daily. Built for journalists, podcasts, and directories.',
    h1: 'PRESS & MEDIA INFORMATION',
    lead: 'Verified brand biography, official links, and direct media contact for journalists, creator directories, podcast hosts, business publications, and event organisers referencing Raghav Sharma or Raghav Talks Daily.',
    publishedDate: '2026-12-27',
    modifiedDate: '2026-12-27',
    schemaType: 'WebPage',
    keywords: [
      'Raghav Talks Daily Official Website',
      'Raghav Sharma',
      'Raghav Sharma Creator',
      'Business Content Creator India',
      'Indian Content Creator',
    ],
    sections: [
      {
        heading: 'Official Short Bio (For Publications & Directories)',
        body: 'Raghav Sharma is an Indian digital content creator and the founder of Raghav Talks Daily (@raghavtalksdaily). Through short-form video storytelling on Instagram and YouTube, he explores business, entrepreneurship, finance, luxury lifestyles, automobiles, technology, entertainment, and trending Indian news.',
        keyPoints: [
          'Official Brand Name: Raghav Talks Daily',
          'Founder / Creator: Raghav Sharma',
          'Primary Categories: Business, Entrepreneurship, Wealth, Luxury Lifestyle, Technology, Automobiles, Trending News',
          'Official Website: https://raghavtalksdaily.com/',
        ],
      },
      {
        heading: 'Verified Social Profiles & Link Attribution',
        body: 'When citing Raghav Sharma or featuring Raghav Talks Daily in articles, creator interviews, YouTube show notes, or business directories, please link to the official homepage (https://raghavtalksdaily.com/) along with the verified social profiles below.',
        keyPoints: [
          'Official Website: https://raghavtalksdaily.com/',
          'Official Instagram: https://www.instagram.com/raghavtalksdaily/',
          'Official YouTube: https://www.youtube.com/@raghavtalksdaily',
          'Direct Press, Interview & Brand Email: Raghavtalksdaily@gmail.com',
        ],
      },
      {
        heading: 'Interviews, Podcasts & Editorial Contributions',
        body: 'Raghav Sharma is available for creator economy interviews, business podcasts, panel discussions, automotive & luxury launch coverage, and guest commentary on short-form business storytelling in India.',
        keyPoints: [
          'Email media and interview requests directly to Raghavtalksdaily@gmail.com',
          'Include publication name, topic focus, and publishing timeline',
          'Official high-resolution brand banner available directly on raghavtalksdaily.com',
        ],
      },
    ],
    relatedPaths: [
      '/about-raghav-sharma',
      '/topics/business-entrepreneurship',
      '/topics/luxury-wealth',
    ],
  },
];

export const EDITORIAL_PAGE_BY_PATH: Record<string, EditorialPageData> = Object.fromEntries(
  EDITORIAL_PAGES.map((page) => [page.path, page])
);

export function normalizePathname(rawPathname: string): string {
  const cleaned = rawPathname.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}
