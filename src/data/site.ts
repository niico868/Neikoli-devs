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

export interface Package { name: string; price: number; tagline: string; includes: string[]; note?: string }

export const packages: Package[] = [
  {
    name: 'Basic', price: 3500, tagline: 'A sharp, custom site that does the essentials well.',
    includes: [
      'Up to 3 custom-designed pages, mobile and desktop friendly',
      'Domain setup and launch',
      'Contact form, email sign-up and Google Maps location',
      'A simple product showcase or a booking request form',
      'SEO setup: sitemap, page titles and descriptions, brand information, privacy policy, Google Business profile',
      '2 rounds of revisions',
    ],
    note: 'Nothing elaborate: no custom features.',
  },
  {
    name: 'Intermediate', price: 6500, tagline: 'Your site plus the tools to run bookings and messages.',
    includes: [
      'Everything in Basic',
      'Up to 8 custom-designed pages, plus up to a dozen subdomain or product pages',
      'Up to 3 custom-coded features, such as a freight calculator or a product designer with AI images',
      'Website animations',
      'Basic business dashboard: view bookings, messages and a calendar of appointment days',
      'Automatic email confirmations',
    ],
    note: 'No online card payments: that is Premium or an add-on.',
  },
  {
    name: 'Premium', price: 9500, tagline: 'The works.',
    includes: [
      'Everything in Intermediate',
      'Up to 24 pages, plus any subdomains needed',
      'Online payments and checkout',
      'Advanced security: logins, roles and data protection',
      'Fully interactive business dashboard with follow-up, reminder, and notification alerts',
    ],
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

export interface AddOn { name: string; ttd: string; what: string; scope: string }

export const addOns: AddOn[] = [
  {
    name: 'Get found on Google',
    ttd: 'from TT$1,000/month',
    what: 'I make sure your business shows up when people search for what you sell, fix what\'s holding your site back, and send you a short report each month on how many more people found you.',
    scope: 'Keyword tracking, on-page optimization, technical audits, website structure, metadata, performance monitoring, monthly reporting.',
  },
  {
    name: 'Facebook and Instagram ads',
    ttd: 'from TT$800/month',
    what: 'I set up and run your ads so they reach the right local customers, and keep adjusting them so your money isn\'t wasted. What you pay Facebook for the ads is separate.',
    scope: 'Basic: TT$800/month. Multiple campaigns: TT$1,200–1,800/month. Advanced: custom quote. Ad spend billed separately.',
  },
  {
    name: 'Content made for you',
    ttd: 'from TT$1,200/month',
    what: 'Posts, short videos, reels and articles for your pages, so you stay visible without filming or writing it yourself.',
    scope: '4–6 posts: TT$900–1,200/month. 8–12 posts: TT$1,200–1,800/month. Video/reels: TT$2,000+/month.',
  },
  {
    name: 'Emails that bring customers back',
    ttd: 'from TT$450/month',
    what: 'Promo emails and automatic follow-ups, like a welcome note or a "we miss you" message, plus a check on what\'s getting opened and bought.',
    scope: 'Campaign creation & design, segmentation, automated sequences, performance monitoring, conversion optimization. Initial automation setup quoted separately.',
  },
  {
    name: 'A 24/7 assistant on your website',
    ttd: 'TT$1,000 one-time setup',
    what: 'A chat helper that answers customer questions on your site day and night, set up and ready to go.',
    scope: 'Configuration, website integration, basic conversation flows, business info/FAQs, testing & deployment. Complex integrations quoted separately.',
  },
  {
    name: 'Assistant care',
    ttd: 'from TT$300/month',
    what: 'I keep its answers up to date as your prices and services change, and check that it\'s helping.',
    scope: 'Ongoing chatbot updates, conversation flow improvements, performance monitoring.',
  },
  {
    name: 'Review care',
    ttd: 'from TT$350/month',
    what: 'I watch your Google and Facebook reviews, reply to each one in your voice, and send a monthly summary of what customers are saying.',
    scope: 'Monitoring & responding to reviews, basic reputation monitoring, monthly summary.',
  },
  {
    name: 'Numbers check-in call',
    ttd: 'TT$250/hour',
    what: 'We look at how your website and ads are really doing, I tell you what to change, and you get a written summary after.',
    scope: 'Analytics review, performance issue diagnosis, recommendations, 1-hour call, follow-up summary.',
  },
];

/**
 * Meta ads pricing, in TT$, for first local clients (set by Neikoli, Dec 22 2026).
 * Management = base + each running ad. 2 ads = TT$800, 6 = TT$1,200, 12 = TT$1,800,
 * which is what the Meta ads row in addOns says. More than 12 ads is a custom quote.
 * Creative starts at a 7-image package (7 x TT$175 = TT$1,225 flat); extra images and
 * videos are per piece. Posting tests are built into every package, not sold extra.
 * The calculator, the price ladder and the assistant all read from here.
 */
export const metaAdsRates = {
  usdToTtd: 6.8,
  managementBase: 600,
  perActiveAd: 100,
  minAds: 2,
  maxAds: 12,
  ladder: [2, 4, 6, 9, 12],
  creative: {
    image: 175,
    video: 1000,
    packageImages: 7,
    packagePrice: 1225,
    maxImages: 21,
    maxVideos: 4,
  },
  minSpendPerDayTtd: 35,
  minSpendPerDayUsd: 5,
  plans: [
    { id: 'intensive', name: 'Intensive', line: '7 images over 7 days, one a day. For a launch, a sale or a big weekend.' },
    { id: 'spread', name: 'Spread', line: '7 images across the month, about two a week. For staying in front of people steadily.' },
  ],
};

export const metaAdsFee = (ads: number) => metaAdsRates.managementBase + metaAdsRates.perActiveAd * ads;

export const usd = (n: number) => '$' + n.toLocaleString('en-US');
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
