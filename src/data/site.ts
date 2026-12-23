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
  /**
   * Hover scroll: the laptop and phone screens glide down a tall screenshot of the page
   * (public/images/work/<slug>-desktop-page.webp and <slug>-mobile-page.webp). On phones it
   * plays while the card is on screen. Cathy's is left out on purpose (Neikoli, Dec 22 2026).
   */
  scroll?: boolean;
}

/**
 * How the Work section shows each site (Neikoli's call, Dec 22 2026: stills for now).
 *   'still' – screenshot of each site's home screen only. Fastest; nothing outside loads.
 *   'auto'  – the real site plays inside the laptop and phone, but only on devices that pass
 *             the check in src/scripts/device.ts, and it switches back to the screenshot if
 *             the device starts lagging. Measured on a slowed-down phone, the live sites made
 *             the Work section freeze for up to a third of a second at a time.
 * Screenshots live in public/images/work/<slug>-desktop.webp and <slug>-mobile.webp.
 */
export const workPreviews: { mode: 'still' | 'auto' } = { mode: 'still' };

export const work: WorkItem[] = [
  {
    slug: 'cathys', name: "Cathy's Clean Green Classics", kind: 'Website',
    summary: 'Customers order made-to-order salads, homestyle meals and diabetic-friendly cold-pressed juices online, pick a delivery slot, and reorder in a couple of taps from their own account.',
    tags: ['Online ordering', 'Delivery slots', 'Customer accounts', 'Set up on Google'], status: 'live', url: 'https://cathyscleangreenclassics.com',
  },
  {
    slug: 'melt-elite', scroll: true, name: 'Melt Elite Aesthetics', kind: 'Clinic website + dashboard app',
    summary: 'A body contouring clinic in El Dorado. Clients plan their treatment and book a consultation online, and the clinic handles every booking and message from its own dashboard.',
    tags: ['Online booking', 'Business dashboard', 'Website'], status: 'live', url: 'https://meltawaysspa.com',
  },
  {
    slug: 'smugglers-builder', scroll: true, name: "Smuggler's Paradise custom builder", kind: 'My own brand',
    summary: 'My own clothing brand. Shoppers design their own heavyweight tee right on the site, and every piece is printed to order, so no stock sits unsold.',
    tags: ['Design-your-own tool', 'Online store', 'Printed to order'], status: 'live', url: 'https://smugpara.com',
  },
  {
    slug: 'bruffels', scroll: true, name: 'Bruffels Apparel × Passport to Paradise', kind: 'Storefront',
    summary: 'One-of-one menswear and bulk accessories from two brands, sold from one online store. Being built right now, so you can watch the real site come together.',
    tags: ['Online store', 'Two brands, one shop', 'In progress'], status: 'in-progress',
    liveUrl: 'https://bruffles-apparelxptp.neikoliaugustine.workers.dev'
  },
];

/** bestFor is the one line a business owner reads to pick a package. Keep includes free of tech words. */
export interface Package { name: string; price: number; tagline: string; bestFor: string; includes: string[]; note?: string }

export const packages: Package[] = [
  {
    name: 'Basic', price: 3500, tagline: 'A sharp, custom site that does the essentials well.',
    bestFor: 'Getting your business online, looking professional and easy to find.',
    includes: [
      'Up to 4 main pages (like Home, About, Services and Contact) and 3 supporting pages (like FAQ, Privacy and Terms), designed for your business and easy to use on a phone',
      'Your web address (domain) connected and the site launched',
      'A contact form, an email sign-up and your location on Google Maps',
      'A showcase of your products, or a form for booking requests',
      'Set up to show on Google: your Google Business profile, page titles and descriptions, and a privacy policy',
      '2 rounds of changes before launch',
    ],
    note: 'Kept simple: no custom tools.',
  },
  {
    name: 'Intermediate', price: 6500, tagline: 'Your site plus the tools to run bookings and messages.',
    bestFor: 'Businesses that take bookings, orders or enquiries every day.',
    includes: [
      'Everything in Basic',
      'Up to 8 main pages, plus 8 to 12 product or service pages, each with its own photos, details and a link you can share',
      'Up to 3 tools made for your business, like a shipping cost calculator or a design-your-own product tool with AI images',
      'Movement and animation that make the site feel alive',
      'The full site and its code are yours to keep, included in the price',
      'A simple dashboard: see your bookings, messages and appointment days in one place',
      'Confirmation emails sent to customers automatically',
    ],
    note: "Doesn't take card payments online. That's in Premium, or as an add-on.",
  },
  {
    name: 'Premium', price: 9500, tagline: 'The works.',
    bestFor: 'Selling online and running more of the business from your site.',
    includes: [
      'Everything in Intermediate',
      'Up to 24 pages, plus extra sites under your own domain name, like shop.yourbusiness.com or book.yourbusiness.com, each one fully branded as yours',
      'Take card payments online, with a full checkout',
      'Logins for you and your staff, each with the right access, and customer data kept safe',
      'A full business dashboard that sends you follow-ups, reminders and alerts, so nothing slips',
    ],
  },
];

export interface StandaloneProduct { name: string; price: number; tagline: string; description: string }

export const standaloneProducts: StandaloneProduct[] = [
  {
    name: 'Fully Interactive Business Dashboard',
    price: 2500,
    tagline: 'Your operations, all in one place.',
    description: 'A full business dashboard that sends you follow-ups, reminders and alerts, so nothing slips. Can be added to a site you already have.',
  },
];

export const carePlans = [
  { name: 'Essential', ttd: 200, blurb: 'Your site kept online, backed up and secure, watched around the clock, and brought back fast if anything ever goes down.' },
  { name: 'Basic', ttd: 450, blurb: 'Everything in Essential, plus 1 hour of website changes every month and monthly upkeep so Google keeps showing you. When Google, browsers or phones change the rules, I update your site to match, so it never quietly falls behind.' },
  { name: 'Growth', ttd: 900, blurb: 'Everything in Basic, plus 3 hours of changes, a monthly report on who visited and what they did, and every review answered for you. As new tools and techniques land in the industry, like faster loading or showing up in AI answers, I bring them to your site before your competitors catch on.' },
  { name: 'Premium', ttd: 2500, contact: true, blurb: 'Everything in Growth, plus 5 hours of changes, first in line for help, email campaigns, and a monthly strategy meeting with me. We measure what worked, set the targets for next month and plan the moves that grow the business, not just the website.' },
];

export interface AddOn { name: string; ttd: string; what: string; scope: string }

export const addOns: AddOn[] = [
  {
    name: 'Get found on Google and AI chatbots (SEO + AI SEO)',
    ttd: 'from TT$1,000/month',
    what: 'I make sure your business shows up when people search Google for what you sell, and when they ask ChatGPT, Gemini or other AI assistants who to go to. I fix what\'s holding your site back and send you a short report each month on how many more people found you.',
    scope: 'Keyword tracking, on-page optimization, technical audits, website structure, metadata, structured data and answer-ready FAQs for AI search, llms.txt, performance monitoring, monthly reporting.',
  },
  {
    name: 'Social media ads',
    ttd: 'from TT$500/month',
    what: 'I build and run your Facebook and Instagram ads end to end. I install the Meta Pixel and conversion tracking on your site, so every message and sale traces back to the ad that brought it, build audiences from your real customers and people like them, and test headlines, images and placements every week so your budget moves to what works. What you pay Meta for the ads is separate.',
    scope: '2 ads TT$500, 4 ads TT$900, 6 ads TT$1,300, 9 ads TT$1,500, 12 ads TT$1,800 a month. More than 12 ads: custom quote. Ad spend billed separately.',
  },
  {
    name: 'Content made for you',
    ttd: 'from TT$900/month',
    what: 'Posts, short videos, reels and articles for your pages, so you stay visible without filming or writing it yourself.',
    scope: '4–6 posts: TT$900–1,200/month. 8–12 posts: TT$1,200–1,800/month. Video/reels: TT$2,000+/month.',
  },
  {
    name: 'Emails that bring customers back',
    ttd: 'from TT$450/month',
    what: 'Promo emails and automatic follow-ups, like a welcome note, a "we miss you" message or a "Happy Birthday" message with a treat, plus a check on what\'s getting opened and bought.',
    scope: 'Campaign creation & design, segmentation, automated sequences, performance monitoring, conversion optimization. Initial automation setup quoted separately.',
  },
  {
    name: 'A 24/7 assistant on your website',
    ttd: 'TT$200/month after a TT$1,000 one-time setup',
    what: 'A chat helper that answers customer questions on your site day and night. The TT$1,000 setup gets it trained on your business and live; the TT$200 a month is assistant care, where I keep its answers up to date as your prices and services change and check that it\'s helping.',
    scope: 'Configuration, website integration, basic conversation flows, business info/FAQs, testing & deployment. Complex integrations quoted separately.',
  },
  {
    name: 'Review care',
    ttd: 'from TT$350/month',
    what: 'I watch your Google and Facebook reviews, reply to each one in your voice, and send a monthly summary of what customers are saying. I also grow your review count to a set monthly target, with QR codes, follow-up messages and well-timed asks that reach every customer right after a great experience, so your Google and Facebook profiles keep filling with fresh, high-star reviews.',
    scope: 'Monitoring & responding to reviews, review requests to every customer (QR codes, follow-up messages) toward a monthly target, basic reputation monitoring, monthly summary. Follows Google and Meta review rules: no paid, filtered or fake reviews.',
  },
  {
    name: 'Numbers check-in call',
    ttd: 'TT$250/hour',
    what: 'We look at how your website and ads are really doing, I tell you what to change, and you get a written summary after.',
    scope: 'Analytics review, performance issue diagnosis, recommendations, 1-hour call, follow-up summary.',
  },
];

/**
 * Social media (Meta) ads pricing, in TT$ a month (set by Neikoli, Dec 23 2026):
 * 2 ads TT$500, 4 TT$900, 6 TT$1,300, 9 TT$1,500, 12 TT$1,800. More than 12 ads is a custom
 * quote. Counts between the steps are priced on a straight line between them, rounded to 50.
 * Creative starts at a 7-image package (7 x TT$175 = TT$1,225 flat); extra images and
 * videos are per piece. Posting tests are built into every package, not sold extra.
 * The calculator, the price ladder and the assistant all read from here.
 */
export const metaAdsRates = {
  usdToTtd: 6.8,
  /** Monthly fee at each step of the ladder: ads running -> TT$. */
  prices: { 2: 500, 4: 900, 6: 1300, 9: 1500, 12: 1800 } as Record<number, number>,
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

export const metaAdsFee = (ads: number) => {
  const { prices, ladder } = metaAdsRates;
  if (prices[ads] != null) return prices[ads];
  const hi = ladder.find((n) => n > ads) ?? ladder[ladder.length - 1];
  const lo = [...ladder].reverse().find((n) => n < ads) ?? ladder[0];
  if (hi === lo) return prices[hi];
  return Math.round((prices[lo] + ((prices[hi] - prices[lo]) * (ads - lo)) / (hi - lo)) / 50) * 50;
};

export const usd = (n: number) => '$' + n.toLocaleString('en-US');
export const ttd = (n: number) => 'TT$' + n.toLocaleString('en-US');

/**
 * Link to a site as a visitor from this portfolio should land on it. smugpara.com opens on a
 * tap-to-enter welcome screen; its own ?intro=off switch (src/components/Intro.tsx in
 * niico868/shopsmugpara) skips it, so visitors land straight on the page. Other sites pass through.
 * Search and AI listings keep the plain address.
 */
export const visitUrl = (url: string) =>
  /^https:\/\/smugpara\.com(\/|$)/.test(url) ? url + (url.includes('?') ? '&' : '?') + 'intro=off' : url;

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
    descriptor: 'My studio, and where every build on this page comes from. Started from a simple belief: a business owner should get the same care building their website that they put into building their business.',
  },
  {
    name: 'Melt Elite Aesthetics', logo: '/images/clients/melt-aways.webp', url: 'https://meltawaysspa.com',
    descriptor: "Body contouring in El Dorado. Clients plan treatments and book online, and Krystal runs it all from her dashboard.",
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
    { name: 'Book a 15-minute call', line: "A quick chat to see if we're a good fit", href: 'https://cal.com/neikoli-dev-dwosum/15min' as string | null, external: true },
    { name: 'Book a 30-minute call', line: 'Walk me through your business and what you need', href: 'https://cal.com/neikoli-dev-dwosum/30min' as string | null, external: true },
    { name: 'Ask the assistant', line: 'Prices and which package fits, answered any time', href: null as string | null, external: false },
  ],
};

/*
 * Page copy for business owners. Written for someone with no tech background:
 * say what the site does for their business, not how it is built.
 */

/** Hero: the first thing a visitor reads under the name. */
export const heroCopy = {
  headline: "Websites built with a business owner's mindset.",
  sub: 'For businesses in Trinidad and Tobago: get found on Google, take bookings and orders online, and look as good as the work you do. Fixed prices from TT$3,500.',
  primary: { label: 'Get a price', href: '#contact' },
  secondary: { label: 'See my work', href: '#work' },
};

/** What a site does for the business, each backed by something already built. */
export const outcomes = [
  {
    title: 'Get found',
    body: 'When someone searches for what you sell, you show up. Every build sets you up on Google properly: your business profile, your location on the map, and pages Google can read.',
  },
  {
    title: 'Take bookings and orders while you sleep',
    body: "Customers book, order or ask for a quote at any hour, without waiting for you to answer the phone. Cathy's Clean Green Classics takes meal orders with delivery slots; Melt Elite's clients book consultations online.",
  },
  {
    title: 'Run it from one place',
    body: 'Bookings, messages and appointment days in one dashboard, with confirmation emails sent to customers for you. Less chasing, fewer missed messages.',
  },
  {
    title: 'Look as good as your work',
    body: 'A design made for your business, not a template, that looks right on a phone, where most of your customers will see it first. First impressions decide whether they call you or the next business.',
  },
];

/** How working together goes, start to finish. */
export const steps = [
  {
    title: 'Tell me about your business',
    body: "Send a message, WhatsApp me or book a 15-minute call. Tell me what you do and what you want the site to help with. No tech words needed.",
  },
  {
    title: 'Get one fixed price',
    body: "I recommend the package that fits and tell you the price up front, in TT dollars. Pay half to start and half at launch, or stage by stage as you see results.",
  },
  {
    title: 'I design and build it',
    body: 'You see your site before anyone else does, and get two rounds of changes until it feels right.',
  },
  {
    title: 'Launch, then keep growing',
    body: 'I connect your web address, launch the site and set you up on Google. After that, a care plan from TT$200 a month keeps it online, safe and up to date.',
  },
];

/**
 * Questions business owners ask before hiring someone to build their site. Worded the way
 * people search, because the FAQ section, its structured data and llms.txt all read this list,
 * and the SEO check needs every question shown on the page word for word.
 * Only facts Nico has confirmed go here (answers for time, payment, ownership, editing and
 * what to have ready were given on Dec 22 2026). Code: included on Intermediate and
 * Premium; on Basic a copy is quoted on request (no fee set). Care plans are optional but recommended;
 * a Basic client without one picks hosting on its own or buying the code (both quoted on request).
 */
export const faqs: { q: string; a: string }[] = [
  {
    q: 'How much does a website cost in Trinidad and Tobago?',
    a: "My builds are a fixed price in TT dollars: TT$3,500 for Basic, TT$6,500 for Intermediate and TT$9,500 for Premium. The package price is what you pay for the build. If you want something extra later, like a new feature, it's quoted and agreed before any work starts.",
  },
  {
    q: 'How long does it take to build a website?',
    a: 'From our first call to launch, with every step included: about 1 month for Basic, about 2 months for Intermediate and about 3 months for Premium. Need it sooner? Say so on the first call. I can put more hands on your project and speed it up.',
  },
  {
    q: 'How do I pay for my website?',
    a: "Two ways. Pay half when we start and half at launch. Or split it into 3 or 4 payments, one at the end of each stage of the build, and pay each one only once you're happy with that stage. That way you pay as you see results, and you get more time to pay.",
  },
  {
    q: 'Do I need to pay monthly?',
    a: "A care plan is optional, but I strongly recommend one. From TT$200 a month, it keeps your site online, backed up and secure, and watched in case anything goes down. The bigger plans include hours for changes, so updating prices, photos or opening hours is one message away. Your site is the shop front that never closes, and this keeps the lights on. On Intermediate and Premium the code is yours, so you can host the site anywhere. On Basic, the site lives on my hosting, so without a care plan you choose: pay for hosting on its own, or buy the code and host it yourself. Both are quoted on request.",
  },
  {
    q: 'Do I own my website?',
    a: "Your web address and everything on your site are yours: your words, photos and logo. On Intermediate and Premium, the full site and its code are yours too, included in the price. On Basic, the site runs on my hosting; if you want a full copy of the code to host it yourself, I quote it on request.",
  },
  {
    q: 'Can I update my website myself?',
    a: "Yes, if you want to. Tell me which parts you'll change often, like prices, photos, menus, opening hours or whole pages, and I'll build you a simple dashboard to edit them yourself, no tech skills needed. Ask for it before the build so it's in your price.",
  },
  {
    q: 'Can you help my business show up on Google?',
    a: 'Yes. Every package includes setting you up on Google: your Google Business profile, your location on the map, page titles and descriptions, and a list of your pages that Google reads. To keep climbing the results month after month, there is a monthly add-on where I keep working on it and report what changed.',
  },
  {
    q: 'Do I need to know anything about websites or tech?',
    a: "No. You tell me about your business in your own words and I handle the technical side. Anything you need to decide, I explain in plain language.",
  },
  {
    q: 'What do I need to have ready before we start?',
    a: "Your logo, photos of your work, products or place, any text you already have, like your services, prices and story, and a rough idea of what you want the site to do. Missing something? That's fine. Tell me on the first call and we'll plan around it.",
  },
  {
    q: 'I already have a website. Can you fix it instead?',
    a: "Yes, redesigns are welcome. Send me the link and tell me what isn't working, and I'll tell you which option is better value.",
  },
];
