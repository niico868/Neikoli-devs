/**
 * INDUSTRIES PAGES (/industries and /industries/<slug>)
 * -----------------------------------------------------
 * One page per industry Nico leads with (set Dec 24 2026): real estate, logistics, retail and
 * consumer goods. Clinics and food can be added later the same way: add an entry below.
 *
 * Each page answers what an owner in that industry searches for: the problems a website
 * fixes for a business like theirs, how it adds value, which services fit, matching work,
 * and the package to start with.
 *
 * Rules: no invented statistics, clients or results. Prices come from site.ts packages.
 * `work` lists slugs from src/data/builds.ts; leave it empty until there is real work to show.
 */
import { packages } from './site';

export interface Industry {
  slug: string;
  /** Menu and card name. */
  name: string;
  /** The industry in a sentence: "a real estate business". */
  short: string;
  /** Who the page talks to, in their words. */
  audience: string;
  title: string;
  description: string;
  h1: string;
  lede: string;
  /** Problem → how the website fixes it. */
  problems: { problem: string; fix: string }[];
  /** Ways a site adds value beyond fixing problems. */
  value: string[];
  /** Services that fit, in plain words. */
  services: string[];
  /** Build slugs from builds.ts. */
  work: string[];
  /** Shown when there is no work yet. */
  workNote?: string;
  pkg: { name: string; why: string };
  faqs: { q: string; a: string }[];
}

const price = (name: string) => {
  const p = packages.find((x) => x.name === name);
  return p ? `TT$${p.price.toLocaleString('en-US')}` : '';
};

export const industries: Industry[] = [
  {
    slug: 'real-estate',
    short: 'real estate',
    name: 'Real estate and property',
    audience: 'Agents, brokers, developers and property managers in Trinidad and Tobago',
    title: 'Real Estate Website Design in Trinidad | Neikoli Builds',
    description: 'Websites for real estate agents, brokers and property managers in Trinidad and Tobago: listings you update yourself, enquiries in one place and found on Google.',
    h1: 'Websites for real estate and property businesses',
    lede: 'Buyers and renters start their search online, often on a phone, late at night. Your website should show them the right property, answer their first questions and get them to call you, not the next agent.',
    problems: [
      {
        problem: 'Listings live in Facebook posts and WhatsApp statuses, so they scroll away and are hard to search.',
        fix: 'Every property gets its own page with photos, price, location and features, and stays findable on Google for as long as it is on the market.',
      },
      {
        problem: 'The same questions arrive again and again: is it still available, where exactly is it, can I view it this week?',
        fix: 'Each listing answers the common questions up front and has a viewing request form, so the enquiries you get are from people who are ready.',
      },
      {
        problem: 'Enquiries are scattered across calls, DMs and emails, and some never get a reply.',
        fix: 'Every enquiry and viewing request lands in one dashboard, with an automatic confirmation sent to the client.',
      },
      {
        problem: 'Updating prices or marking a property as sold means waiting on someone else.',
        fix: 'You change listings, prices and photos yourself from the dashboard, with no tech skills needed.',
      },
    ],
    value: [
      'Search by area, price and property type, the way buyers think',
      'A clean, trustworthy look that matches the value of what you sell',
      'Your agency on Google Maps and in AI answers when people ask who to call',
      'Pages for each area you cover, so you show up in local searches',
    ],
    services: [
      'Listing pages you manage from your own dashboard',
      'Viewing request forms and booking',
      'Google Business profile and local SEO',
      'An AI assistant that answers listing questions day and night',
      'Facebook and Instagram ads for new listings',
    ],
    work: [],
    workNote: 'Real estate builds and concept sites will appear here as they are ready. Want yours to be the first? Tell me about your agency.',
    pkg: {
      name: 'Intermediate',
      why: 'It covers up to 12 listing or service pages, a dashboard to change listings and prices yourself, and confirmation emails for every enquiry. Agencies with many listings or staff logins step up to Premium.',
    },
    faqs: [
      {
        q: 'How much does a real estate website cost in Trinidad and Tobago?',
        a: `Most agencies start with the Intermediate package at ${price('Intermediate')}, which includes listing pages and a dashboard to manage them. A simpler site to get online starts at ${price('Basic')}. The price is fixed and agreed before work starts.`,
      },
      {
        q: 'Can I add and remove listings myself?',
        a: 'Yes. Intermediate and Premium include a dashboard where you add, edit and mark properties as sold, and change prices and photos, without any tech skills.',
      },
      {
        q: 'Will my listings show up on Google?',
        a: 'Each listing has its own page with a clear title and description that Google can read, and every package includes setting up your Google Business profile and your spot on the map.',
      },
    ],
  },
  {
    slug: 'logistics',
    short: 'logistics',
    name: 'Logistics and delivery',
    audience: 'Couriers, freight forwarders, shipping agents and delivery services in Trinidad and Tobago',
    title: 'Logistics and Courier Websites in Trinidad | Neikoli Builds',
    description: 'Websites for couriers, freight and delivery businesses in Trinidad and Tobago: instant shipping quotes, pickup booking, status updates and a dashboard for jobs.',
    h1: 'Websites for logistics, courier and delivery businesses',
    lede: 'Your customers want three answers fast: how much, how soon, and where is my package. A website that answers them on its own frees your team to move goods instead of answering the phone.',
    problems: [
      {
        problem: 'Every price is a phone call or a WhatsApp message, and customers who want a quick number go elsewhere.',
        fix: 'A shipping cost calculator on your site gives an instant estimate from weight, size and destination, built around your own rates.',
      },
      {
        problem: 'Pickups and drop-offs are booked by message, with details missing or mixed up.',
        fix: 'A booking form collects every detail you need, once, and sends both of you a confirmation.',
      },
      {
        problem: '"Where is my package?" messages take up a large part of the day.',
        fix: 'Status updates sent automatically, or a page where customers check their order themselves.',
      },
      {
        problem: 'Jobs, payments and customer details are spread across notebooks, chats and spreadsheets.',
        fix: 'One dashboard with every job, its status and the customer behind it, with reminders so nothing slips.',
      },
    ],
    value: [
      'Clear pages for each service and route, so businesses can see what you cover',
      'A professional front for winning business and corporate accounts',
      'Customer logins for regular shippers to book and see their history',
      'Found on Google when someone searches for a courier or shipping agent in their area',
    ],
    services: [
      'Shipping cost calculator built on your rates',
      'Pickup and delivery booking',
      'Automatic confirmation and status emails',
      'Business dashboard for jobs, reminders and alerts',
      'Customer and staff logins',
    ],
    work: [],
    workNote: 'Before I built websites, I ran my own courier and delivery business here in Trinidad and Tobago, so I know this industry from the inside. Logistics builds will appear here as they launch.',
    pkg: {
      name: 'Intermediate',
      why: 'It includes up to 3 tools made for your business, such as a shipping cost calculator, plus a dashboard and automatic confirmation emails. Businesses that want customer logins, staff access or card payments step up to Premium.',
    },
    faqs: [
      {
        q: 'Can my website give customers a shipping quote automatically?',
        a: 'Yes. A shipping cost calculator built on your own rates can give an instant estimate from weight, size and destination. It is one of the tools included in the Intermediate package.',
      },
      {
        q: 'How much does a courier or logistics website cost in Trinidad and Tobago?',
        a: `Most logistics businesses start with Intermediate at ${price('Intermediate')}, which includes custom tools like a shipping calculator. Premium at ${price('Premium')} adds customer and staff logins, card payments and a full business dashboard.`,
      },
      {
        q: 'Can customers book a pickup online?',
        a: 'Yes. A booking form collects the pickup address, the package details and a time, then sends a confirmation to both you and the customer.',
      },
    ],
  },
  {
    slug: 'retail',
    short: 'retail',
    name: 'Retail and consumer goods',
    audience: 'Shops, wholesalers, distributors and product brands in Trinidad and Tobago',
    title: 'Retail and Online Store Websites | Neikoli Builds',
    description: 'Websites and online stores for shops, wholesalers and product brands in Trinidad and Tobago: catalogues, posted prices, WhatsApp order lists and card payments.',
    h1: 'Websites and online stores for retail and consumer goods',
    lede: 'People check online before they drive to a store. If they cannot see what you carry and what it costs, they assume you do not have it. Your website should be the aisle they walk before they visit.',
    problems: [
      {
        problem: 'Customers cannot see what you stock, so they message to ask, or do not ask at all.',
        fix: 'A catalogue laid out the way your store is, with photos and prices, so people can browse every aisle from their phone.',
      },
      {
        problem: 'Wholesale buyers and walk-in shoppers need different things from the same store.',
        fix: 'Retail prices for shoppers, and a quote list that wholesale buyers build on the site and send to you on WhatsApp.',
      },
      {
        problem: 'You carry thousands of items and only some are photographed.',
        fix: 'Search by what people are trying to do, not just by product name, with an "ask us" route for anything not online yet.',
      },
      {
        problem: 'Selling online seems like it needs a big e-commerce setup.',
        fix: 'Start with a catalogue and WhatsApp orders, then add a full checkout with card payments when you are ready.',
      },
    ],
    value: [
      'Your stores, hours and directions on Google Maps',
      'Sales and new arrivals announced on the site and sent to your customers by email',
      'Pages for each department, so people find you when they search for what you sell',
      'One storefront for more than one brand, if you carry several',
    ],
    services: [
      'Product catalogue and online store',
      'WhatsApp order and quote lists',
      'Card payments with a full checkout',
      'Promotional and follow-up emails',
      'Facebook and Instagram ads',
    ],
    work: ['iam-and-co', 'the-home-store', 'bruffels-apparel', 'smugglers-paradise'],
    pkg: {
      name: 'Premium',
      why: 'To take card payments online you need Premium, which adds a full checkout, staff logins and a business dashboard. Stores that want a catalogue with WhatsApp orders first can start on Intermediate and add payments later.',
    },
    faqs: [
      {
        q: 'How much does an online store cost in Trinidad and Tobago?',
        a: `An online store with card payments and a full checkout is the Premium package at ${price('Premium')}. A catalogue with WhatsApp ordering, without card payments, fits Intermediate at ${price('Intermediate')}.`,
      },
      {
        q: 'Can customers send me their order on WhatsApp instead of paying online?',
        a: 'Yes. Shoppers build a list on your site and send it to you on WhatsApp in one tap, and you confirm stock and price. Many stores start this way and add card payments later.',
      },
      {
        q: 'Can one website sell for more than one brand or store?',
        a: 'Yes. One storefront can carry several brands, or show several store locations with their own hours and directions.',
      },
    ],
  },
];

/**
 * The four cards on /industries (Nico, Dec 31 2026): the problem each industry has without a
 * strong site, then the fix. A card's name links to a case study only once there is real work
 * in that industry; real estate and logistics stay unlinked until then.
 */
export interface IndustryCard {
  name: string;
  who: string;
  problem: string;
  fix: string;
  tag: string;
  /** Case study the name links to. Leave out until there is work to show. */
  href?: string;
  examples?: { name: string; href: string }[];
}

export const industryCards: IndustryCard[] = [
  {
    name: 'Real estate & property',
    who: 'Agents, brokers, developers and property managers.',
    problem: "Listings live in social posts and vanish down the feed. Buyers can't find them on Google, there's no simple way to book a viewing, and money spent on ads leads nowhere you can measure.",
    fix: "Every property gets its own page that stays findable for as long as it's on the market. Ads and posts lead straight to it, buyers book a viewing on the spot, and every enquiry lands in one place.",
    tag: 'Results-oriented',
  },
  {
    name: 'Logistics & freight',
    who: 'Couriers and freight companies.',
    problem: "Customers have to call for a quote or an update, so your staff answer the same questions all day. The ones who don't feel like calling go to whoever shows a price first.",
    fix: 'An instant quote calculator and a tracking page let customers help themselves at any hour. Every request lands in a dashboard, and follow-ups go out before the lead goes cold.',
    tag: 'Results-oriented',
  },
  {
    name: 'Retail & consumer goods',
    who: 'Online shops and product brands.',
    problem: "Shoppers can't find what they want, so they leave. Your marketing brings visitors who never buy, and the ones who do buy have no reason to come back.",
    fix: "A store that's simple to browse and quick to buy from, designed around how people decide. Accounts and rewards turn first-time buyers into regulars, and your marketing points to pages built to sell.",
    tag: 'Results-oriented',
    href: '/builds/cathys-clean-green-classics',
    examples: [
      { name: "Cathy's Clean Green Classics", href: '/builds/cathys-clean-green-classics' },
      { name: "Smuggler's Paradise", href: '/builds/smugglers-paradise' },
    ],
  },
  {
    name: 'Service & hospitality',
    who: 'Salons, spas, restaurants and service-based products.',
    problem: 'Clients call to book and get no answer after hours. Others forget their appointment. Happy clients leave without a review or a reason to return.',
    fix: "Clients book online at any hour and get a reminder before they're due. After the visit, a follow-up asks for a review and invites them back, while you see the whole week in one dashboard.",
    tag: 'Results-oriented',
    href: '/builds/melt-elite-aesthetics',
    examples: [{ name: 'Melt Elite Aesthetics', href: '/builds/melt-elite-aesthetics' }],
  },
];

export const industriesPage = {
  path: '/industries',
  title: 'Websites by Industry: Problems and Fixes | Neikoli Builds',
  description: 'How a high-performance website wins back lost customers in real estate, logistics, retail and service businesses: the problems each one faces and the fixes.',
  h1: 'Industries',
  lede: "Every industry loses customers in its own way. Here's where yours does, and how a high-performance website closes the gap.",
};

export const industryPath = (i: Industry) => `${industriesPage.path}/${i.slug}`;
