// Content shared by the sections. Edit here, not in the components.

export interface WorkItem {
  slug: string;
  name: string;
  kind: string;
  summary: string;
  tags: string[];
  status: 'live' | 'in-progress';
  url?: string;
  liveUrl?: string;
}

export const work: WorkItem[] = [
  {
    slug: 'cathys', name: "Cathy's Clean Green Classics", kind: 'Website',
    summary: 'Ordering site for made-to-order salads, homestyle meals and diabetic-friendly cold-pressed juices, with customer accounts for quick repeat orders and delivery slots built in.',
    tags: ['Design', 'Build', 'Online ordering', 'SEO setup'], status: 'live', url: 'https://cathyscleangreenclassics.com',
  },
  {
    slug: 'melt-elite', name: 'Melt Elite Aesthetics', kind: 'Clinic website + dashboard app',
    summary: 'A consultation-first body contouring clinic in El Dorado. Clients plan treatments and book consultations online; the clinic runs bookings and messages from its own dashboard.',
    tags: ['Website', 'Dashboard', 'Bookings'], status: 'live', url: 'https://meltawaysspa.com',
  },
  {
    slug: 'smugglers-builder', name: "Smuggler's Paradise custom builder", kind: 'Own build',
    summary: 'Storefront and design studio for my own brand: shoppers build their own heavyweight tee on the site, and every piece is printed to order.',
    tags: ['Custom feature', 'Product builder', 'Storefront'], status: 'live', url: 'https://smugpara.com/design',
  },
  {
    slug: 'bruffels', name: 'Bruffels Apparel × Passport to Paradise', kind: 'Storefront',
    summary: 'Authentic one-of-one menswear and bulk accessories under one roof. Being built right now: the live build is visible as it comes together.',
    tags: ['Website', 'Storefront', 'In progress'], status: 'in-progress',
    liveUrl: 'https://bruffles-apparelxptp.neikoliaugustine.workers.dev'
  },
];

export interface Package { name: string; usd: number; ttd: number; tagline: string; includes: string[]; note?: string; ownership: string }

/** Exchange rate used everywhere on the site. Package prices below are set by hand and are not recalculated. */
export const USD_TO_TTD = 6.78;
/** Converts a TT$ amount to US$ at the site rate, to the nearest dollar. Used only where no US$ price was set by hand. */
export const toUsd = (ttdAmount: number) => Math.round(ttdAmount / USD_TO_TTD);

export const packages: Package[] = [
  {
    name: 'Basic', usd: 486, ttd: 3295, tagline: 'A sharp, custom site that does the essentials well.',
    includes: [
      'Up to 3 custom-designed pages, mobile and desktop friendly',
      'Domain setup and launch',
      'Contact form, email sign-up and Google Maps location',
      'A simple product showcase or a booking request form',
      'SEO setup: sitemap, page titles and descriptions, brand information, privacy policy, Google Business profile',
      'Domain and hosting for the first year',
      '2 rounds of revisions',
    ],
    note: 'Nothing elaborate: no custom features.',
    ownership: 'I keep the code. Your site runs on a monthly care plan, which keeps it online after launch.',
  },
  {
    name: 'Intermediate', usd: 1287, ttd: 8726, tagline: 'Your site plus the tools to run bookings and messages.',
    includes: [
      'Everything in Basic',
      'Up to 8 custom-designed pages, plus up to a dozen subdomain or product pages',
      'Up to 3 custom-coded features, such as a freight calculator or a product designer with AI images',
      'Website animations',
      'Basic business dashboard: view bookings, messages and a calendar of appointment days',
      'Automatic email confirmations',
      'Domain and hosting for the first year',
      '2 rounds of revisions',
    ],
    note: 'No online card payments: that is Premium or an add-on.',
    ownership: 'I keep the code. Your site runs on a monthly care plan, which keeps it online after launch.',
  },
  {
    name: 'Premium', usd: 2306, ttd: 15635, tagline: 'The works.',
    includes: [
      'Everything in Intermediate',
      'Up to 24 pages, plus any subdomains needed',
      'Domain and premium hosting for the first year, with SSL, security tools and backups',
      'Online payments and checkout',
      'Advanced security: logins, roles and data protection',
      'Fully interactive business dashboard with follow-up, reminder, and notification alerts',
      '30 days of support after launch',
    ],
    ownership: 'You own the code after launch. A care plan is optional.',
  },
];

export interface StandaloneProduct { name: string; price: number; tagline: string; description: string }

export const standaloneProducts: StandaloneProduct[] = [
  {
    name: 'Fully Interactive Business Dashboard',
    price: 2500,
    tagline: 'Your operations, all in one place.',
    description: 'Fully interactive business dashboard with follow-up, reminder, and notification alerts. Can be added to any existing site.',
  },
];

export const carePlans = [
  { name: 'Essential', ttd: 200, blurb: 'Hosting, backups, security, uptime monitoring.' },
  { name: 'Basic', ttd: 450, blurb: 'Essential, plus basic monthly SEO and 1 hour of edits.' },
  { name: 'Growth', ttd: 900, blurb: 'Basic, plus 3 hours of edits, a monthly report and analytics, and review management.' },
  { name: 'Premium', ttd: 2500, contact: true, blurb: 'Growth, plus 5 hours of edits, priority support, email marketing, conversion improvements and a monthly strategy call.' },
];

export interface AddOn { name: string; ttd: string; usd: string; what: string; scope: string }

export const addOns: AddOn[] = [
  {
    name: 'Advanced SEO',
    ttd: 'from TT$1,000/month',
    usd: 'from US$147/month',
    what: 'Keyword tracking, on-page optimisation, technical audits, monthly reporting',
    scope: 'Keyword tracking, on-page optimization, technical audits, website structure, metadata, performance monitoring, monthly reporting.',
  },
  {
    name: 'Meta Ads Management',
    ttd: 'from TT$800/month',
    usd: 'from US$118/month',
    what: 'Facebook and Instagram ads. Ad spend billed separately.',
    scope: 'Basic: TT$800/month. Multiple campaigns: TT$1,200–1,800/month. Advanced: custom quote. Ad spend billed separately.',
  },
  {
    name: 'Content Production',
    ttd: 'from TT$1,200/month',
    usd: 'from US$177/month',
    what: 'Social posts, blog content, video and reels',
    scope: '4–6 posts: TT$900–1,200/month. 8–12 posts: TT$1,200–1,800/month. Video/reels: TT$2,000+/month.',
  },
  {
    name: 'Email Marketing',
    ttd: 'from TT$450/month',
    usd: 'from US$66/month',
    what: 'Campaign creation, automated sequences, performance monitoring',
    scope: 'Campaign creation & design, segmentation, automated sequences, performance monitoring, conversion optimization. Initial automation setup quoted separately.',
  },
  {
    name: 'AI Chatbot Integration',
    ttd: 'TT$1,000 one-time setup',
    usd: 'US$147 one-time setup',
    what: 'Chatbot configured and deployed on your site',
    scope: 'Configuration, website integration, basic conversation flows, business info/FAQs, testing & deployment. Complex integrations quoted separately.',
  },
  {
    name: 'Chatbot Maintenance',
    ttd: 'from TT$300/month',
    usd: 'from US$44/month',
    what: 'Ongoing updates, flow improvements, monitoring',
    scope: 'Ongoing chatbot updates, conversation flow improvements, performance monitoring.',
  },
  {
    name: 'Review Management',
    ttd: 'from TT$350/month',
    usd: 'from US$52/month',
    what: 'Monitor and respond to reviews, monthly summary',
    scope: 'Monitoring & responding to reviews, basic reputation monitoring, monthly summary.',
  },
  {
    name: 'Analytics + Strategy Call',
    ttd: 'TT$250/hour',
    usd: 'US$37/hour',
    what: 'Analytics review, recommendations, 1-hour call, follow-up summary',
    scope: 'Analytics review, performance issue diagnosis, recommendations, 1-hour call, follow-up summary.',
  },
];

/**
 * Meta ads estimator. Rates follow common small-business agency pricing (2025–26).
 */
export const metaAdsRates = {
  usdToTtd: USD_TO_TTD,
  managementBase: 250,
  perActiveAd: 35,
  creative: { image: 45, video: 120 },
  minSpendPerDayUsd: 5,
};

export const usd = (n: number) => 'US$' + n.toLocaleString('en-US');
export const ttd = (n: number) => 'TT$' + n.toLocaleString('en-US');

export interface Client {
  name: string;
  logo: string;
  descriptor: string;
  url?: string;
  halo?: boolean;
}

export const clients: Client[] = [
  {
    name: 'Nexus Forge', logo: '/images/clients/nexus-forge.webp', url: 'https://neikoli.com',
    descriptor: 'Where the dream took form. Years of quiet conviction — that the highest version of this work lives at the intersection of code, creativity, and freedom. Building toward a life designed entirely on its own terms.',
  },
  {
    name: 'Melt Elite Aesthetics', logo: '/images/clients/melt-aways.webp', url: 'https://meltawaysspa.com',
    descriptor: "Consultation-first body contouring in El Dorado. Clients plan treatments and book online; Krystal runs it all from her dashboard.",
  },
  {
    name: "Cathy's Clean Green Classics", logo: '/images/clients/ccgc.webp', url: 'https://cathyscleangreenclassics.com',
    descriptor: "Ordering site for fresh salads, homestyle meals and diabetic-friendly juices, with accounts for quick repeat orders.",
  },
  {
    name: "Smuggler's Paradise", logo: '/images/clients/smugglers-paradise.webp', url: 'https://smugpara.com',
    descriptor: 'Storefront and design studio for heavyweight tees: shop the drops or design your own, printed to order.',
  },
  {
    name: 'Bruffels × PTP', logo: '/images/clients/bruffles-ptp.webp', url: 'https://bruffles-apparelxptp.neikoliaugustine.workers.dev',
    descriptor: 'One-of-one menswear from Bruffels Apparel and accessories from Passport to Paradise, in one storefront. Live build in progress.',
  },
];

export const contact = {
  avenues: [
    { name: 'WhatsApp', line: '+1 (868) 344-6257 · quickest for a short question', href: 'https://wa.me/18683446257' as string | null, external: true },
    { name: 'Email', line: 'neikolidev@gmail.com', href: 'mailto:neikolidev@gmail.com' as string | null, external: false },
    { name: 'Book a 15-minute call', line: 'A quick intro at a time that suits you', href: 'https://cal.com/neikoli-dev-dwosum/15min' as string | null, external: true },
    { name: 'Book a 30-minute call', line: 'Walk me through the project in detail', href: 'https://cal.com/neikoli-dev-dwosum/30min' as string | null, external: true },
    { name: 'Ask the assistant', line: 'Prices and packages, answered any time', href: null as string | null, external: false },
  ],
};
