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
   * plays while the card is on screen. Cathy's joined on Dec 24 2026 at Neikoli's ask (its home page has no video hero).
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
    slug: 'cathys', scroll: true, name: "Cathy's Clean Green Classics", kind: 'Website',
    summary: 'Customers order made-to-order salads, homestyle meals and diabetic-friendly juices online, ahead of delivery days. They pick a delivery slot, set up recurring deliveries, or reorder in a couple of taps from their own account.',
    tags: ['Online ordering', 'Delivery slots', 'Recurring deliveries', 'Customer accounts', 'Set up on Google'], status: 'live', url: 'https://cathyscleangreenclassics.com',
  },
  {
    slug: 'melt-elite', scroll: true, name: 'Melt Elite Aesthetics', kind: 'Clinic website + dashboard app',
    summary: 'A body contouring clinic in El Dorado. Before they ever meet the practitioner, clients learn about each service and get treatment suggestions, then book a consultation online. The clinic handles every booking and message from its own dashboard.',
    tags: ['Treatment guide', 'Online booking', 'Business dashboard', 'Website'], status: 'live', url: 'https://meltawaysspa.com',
  },
  {
    slug: 'smugglers-builder', scroll: true, name: "Smuggler's Paradise custom builder", kind: 'My own brand',
    summary: "My own clothing brand, and its headquarters. From here I release new pieces and run drops on command. Shoppers browse current and past pieces or design their own custom-printed tee. Outside of drops, every piece is printed to order, so no stock sits unsold.",
    tags: ['Brand headquarters', 'Design-your-own tool', 'Online store', 'Drops on command'], status: 'live', url: 'https://smugpara.com',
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
      'Top-tier SEO setup so Google can find and rank you: your Google Business profile, page titles and descriptions, and a privacy policy',
      'A short intro video for launch day: "this is who we are and what we offer"',
      'Launch promotion that tells your customers and followers the site is live and brings them to it',
      '2 rounds of changes before launch',
    ],
    note: 'Kept simple: no custom tools.',
  },
  {
    name: 'Intermediate', price: 6500, tagline: 'Your site plus the tools to run bookings and messages.',
    bestFor: 'Businesses that take bookings, orders or enquiries every day.',
    includes: [
      'Everything in Basic',
      'Up to 8 pages, plus up to 12 product or service pages',
      'AI SEO: set up so AI chatbots like ChatGPT can find your business and mention it when people ask',
      'Up to 3 tools made for your business, like a shipping cost calculator or a design-your-own product tool with AI images',
      'Brand visuals and animation that make the site feel alive',
      'Your brand videos built into the site',
      'The full site and its code are yours to keep, included in the price',
      'A simple dashboard: see your bookings, messages and appointment days in one place, and change your products, prices and headlines yourself',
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
      'Ideal for large database projects and corporate entities looking to scale',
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
  { name: 'Essential', ttd: 200, blurb: 'Your site kept online, backed up and secure, and watched around the clock in case anything goes down.' },
  { name: 'Basic', ttd: 450, blurb: 'Everything in Essential, plus monthly SEO upkeep so Google keeps showing you, a basic check on how your site is doing, and 1 hour of changes.' },
  { name: 'Growth', ttd: 900, blurb: 'Everything in Basic, plus marketing that brings more people to your website, 3 hours of changes, a monthly report on who visited, and replies to your reviews handled.' },
  { name: 'Premium', ttd: 2500, contact: true, blurb: 'Everything in Growth, plus 5 hours of changes, first in line for help, email campaigns, ongoing tweaks that turn more visitors into customers, and a monthly planning call.' },
];

export interface AddOn { name: string; ttd: string; what: string; scope: string }

export const addOns: AddOn[] = [
  {
    name: 'Get found on Google',
    ttd: 'TT$1,000 one-time',
    what: "I make sure your business shows up when people search for what you offer, fix what's holding you back, and optimize everything from your posts to the smallest details. You get a handoff when it's done, then a short report at 1 month and at 3 months on how many more people found you.",
    scope: 'Keyword research, on-page optimization, technical audit, website structure, metadata, handoff, reports at 1 and 3 months.',
  },
  {
    name: 'Facebook and Instagram ads',
    ttd: 'from TT$500/month',
    what: 'I set up and run your ads so they reach the right customers, and keep optimizing which ads run and who sees them, so you get the most from your ad spend. It starts at 2 ads: one to test, then follow-up ads built on what worked, for wider reach. What you pay Facebook for the ads is separate.',
    scope: '2 ads TT$500, 4 ads TT$900, 6 ads TT$1,300, 9 ads TT$1,500, 12 ads TT$1,800 a month (2 ads minimum). More than 12 ads: custom quote. Ad spend billed separately.',
  },
  {
    name: 'Content made for you',
    ttd: 'from TT$900/month',
    what: 'Posts, short videos, reels and articles for your pages, including a video each month, so you stay visible without filming or writing it yourself.',
    scope: '4–6 posts and 1 video: TT$900–1,200/month. 8–12 posts: TT$1,200–1,800/month. Video/reels: TT$2,000+/month.',
  },
  {
    name: 'Emails that bring customers back',
    ttd: 'from TT$450/month',
    what: 'Promotional emails and automated follow-ups, like a welcome note or a happy birthday message, plus purchase confirmations and "service done" emails sent to your customers the same day. I also check what\'s getting opened and bought.',
    scope: 'Campaign creation & design, segmentation, automated sequences, transactional emails, performance monitoring, conversion optimization. Initial automation setup quoted separately.',
  },
  {
    name: 'A 24/7 assistant on your website',
    ttd: 'TT$1,000 one-time setup',
    what: 'Never miss a customer again. A chat helper deeply trained on how your business runs, speaking in your voice. It answers even the unusual questions day and night, and passes to you whatever needs your attention. Set up and ready to go.',
    scope: 'Configuration, website integration, conversation flows, business info/FAQs, testing & deployment. Complex integrations quoted separately.',
  },
  {
    name: 'Assistant care',
    ttd: 'from TT$300/month',
    what: 'We keep your chat helper up to date by updating its answers whenever your prices and services change, and check every month that it\'s helping your customers and working at its best.',
    scope: 'Ongoing chatbot updates, conversation flow improvements, monthly performance checks.',
  },
  {
    name: 'Review care',
    ttd: 'from TT$350/month',
    what: 'We manage your Google and Facebook reviews, reply to each one in your voice, and send a monthly summary of what customers are saying.',
    scope: 'Managing & responding to reviews, basic reputation monitoring, monthly summary.',
  },
  {
    name: 'Website and ads review call',
    ttd: 'TT$250/hour',
    what: 'We look at how your website and ads are really doing. After the call, you get a custom brief with clear guidance on what to do next.',
    scope: 'Analytics review, performance issue diagnosis, 1-hour call, custom written brief with next steps.',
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

/**
 * Main menu, in order. Home-page sections use "/#id" so the links work from every page.
 * The four new pages (Builds, Industries, Insights, Newsletter) are added here as each goes live.
 * Desktop shows them in a row; phones show them stacked in the Menu panel.
 */
export const navLinks: { label: string; href: string }[] = [
  { label: 'Work', href: '/#work' },
  { label: 'Prices', href: '/#services' },
  { label: 'Builds', href: '/builds' },
  { label: 'Free planner', href: 'https://planner.neikoli.com' },
  { label: 'Industries', href: '/industries' },
  { label: 'Newsletter', href: '/newsletter' },
];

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
    descriptor: "The best body contouring and beauty spa in Trinidad, based in El Dorado. Clients plan their treatments and book online, and Krystal runs every booking and transaction from her own dashboard.",
  },
  {
    name: "Cathy's Clean Green Classics", logo: '/images/clients/ccgc.webp', url: 'https://cathyscleangreenclassics.com',
    descriptor: "The best up-and-coming health food business in Trinidad and Tobago: fresh salads, home-style healthy meals and diabetic-friendly juices, made to order. Customers order on the website, with accounts and loyalty points that make the next order quicker.",
  },
  {
    name: "Smuggler's Paradise", logo: '/images/clients/smugglers-paradise.webp', url: 'https://smugpara.com',
    descriptor: "My own clothing brand's headquarters: new drops released on command, past pieces, and a studio to design your own tee, printed to order.",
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
  sub: 'For businesses in Trinidad and Tobago: get found on Google, take bookings and orders online, and look as good as the work you do. Packages from TT$3,500.',
  primary: { label: 'Get a price', href: '#contact' },
  secondary: { label: 'See my work', href: '#work' },
};

/** What a site does for the business, each backed by something already built. */
export const outcomes: { title: string; body: string; label?: string; note?: string; isNew?: boolean }[] = [
  {
    title: 'Get found',
    body: 'When someone searches for what you sell, you show up. Every package comes with top-tier SEO: your Google Business profile, your spot on the map and pages Google can read. The bigger packages add AI SEO, so AI chatbots like ChatGPT know your business and mention it when people ask.',
  },
  {
    title: 'Take bookings and orders while you sleep',
    body: "Customers book, order or ask for a quote at any hour, without waiting for you to answer the phone. Cathy's Clean Green Classics takes meal orders with delivery slots; Melt Elite's clients book consultations online.",
  },
  {
    title: 'Run it from one place',
    body: 'Bookings, messages and appointment days in one dashboard, with confirmation emails sent to customers for you. Change your products, prices, headlines and more from the same place, no tech skills needed. Less chasing, fewer missed messages.',
  },
  {
    title: 'Look as good as your work',
    body: 'A design made for your business, not a template, that looks right on a phone, where most of your customers will see it first. First impressions decide whether they call you or the next business.',
  },
  {
    // Neikoli, Dec 31 2026: a new service, sold as an add-on to any package.
    isNew: true,
    label: 'AI automations',
    title: 'Automate your workflow using artificial intelligence',
    body: "A customer messages you at 11 at night. By the time you wake up, they've been answered, booked in and sent a confirmation, and it's all waiting in your dashboard. That's an AI automation: a system trained on how your business runs, doing the repeat work for you. Replies, follow-ups, reminders, invoices, reports. You step in when it needs a person.",
    note: 'An add-on for any package. Priced on the work it takes over and the result you want.',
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
    body: 'You watch the site we planned and agreed on come together page by page, with regular updates along the way. Then you get 2 rounds of changes until it feels right for you and your brand.',
  },
  {
    title: 'Launch, then keep growing',
    body: 'I connect your web address, launch your site and set up your storefront on Google. Then we announce it: launch posts we make for you tell your customers and followers the site is live and bring them straight to it. After that, a care plan (from TT$200/month) keeps it online, safe and up to date.',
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
    // Nico, Dec 31 2026: the long answer to the prices question. Paragraphs split on blank lines.
    q: 'Why are your website prices several times higher than the cheap AI-built sites?',
    a: "AI has made it easy to put up a website that looks finished. Once you know how, it can take an afternoon. What it hasn't made easy is a website that works: one that keeps bringing you calls, bookings and sales, month after month. That's what you're paying for here.\n\nMy team and I use AI too. We just don't treat it as a reason to do less. When the tools get better, what you get for your money should get better with them, so the time AI saves goes back into your site.\n\nThat means more than pages. Your site is secured, built to current standards and set up to get easier to find over time. It does real jobs, like taking bookings and orders, instead of sitting there like an online flyer. And it works as one part of your wider marketing, so a post or an ad leads somewhere that turns interest into a sale.\n\nWe also hate building once and disappearing. With a care plan, we keep updating, testing and improving your site long after launch day.\n\nSo you have two options. You can pay a little for something that looks good and functions well on the surface, or you can invest in a quality product that is well-rounded, secure and built for results.",
  },
  {
    q: 'How much does a website cost in Trinidad and Tobago?',
    a: "My three base packages are priced in TT dollars: TT$3,500 for Basic, TT$6,500 for Intermediate and TT$9,500 for Premium. Each can be customized, so the final price depends on what your business needs, and it's agreed before work starts. If you want something extra later, like a new feature, it's quoted and agreed before any work starts.",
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
    a: "Yes. Intermediate and Premium include a simple dashboard where you change your products, prices, headlines and more yourself, no tech skills needed. On Basic it can be added for an extra fee. Tell me which parts you'll change often, like prices, photos, menus or opening hours, and ask before the build so it's in your price.",
  },
  {
    q: 'Can you help my business show up on Google?',
    a: 'Yes. Every package includes setting you up on Google: your Google Business profile, your location on the map, page titles and descriptions, and a list of your pages that Google reads. Intermediate and Premium also add AI SEO, so AI chatbots can find and mention you. To go further, the one-time Get found on Google add-on (TT$1,000) fixes what\'s holding you back and optimizes everything, with reports at 1 and 3 months.',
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
