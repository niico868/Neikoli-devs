/**
 * BUILDS PAGE (/builds) AND ITS CASE STUDIES (/builds/<slug>)
 * -----------------------------------------------------------
 * Every build Neikoli shows, grouped in the order Nico set (Dec 24 2026):
 *   1. Live sites: client work first, then Nico's own brand.
 *   2. Concept designs: sites made to show a business what it could have. Not their official sites.
 *   3. Tools and prompts: free ones linked to their repo; paid ones labelled; prompts show the
 *      first part and unlock the rest with a newsletter sign-up (wired once the newsletter tool is picked).
 *
 * Rules for this file:
 *  - Facts only. No invented numbers, reviews or results. Where a real figure would help,
 *    leave the `results` line qualitative and ask Nico for the number.
 *  - Concept designs always say they are concepts.
 *  - Each case study page, the sitemap, llms.txt and the structured data all read from here.
 *  - Pictures: public/images/work/<image>-desktop.webp (1200 x 750) and, if there is one,
 *    <image>-mobile.webp (520 x 1126).
 */

export type BuildGroup = 'live' | 'concept';

export interface Build {
  /** The page address: /builds/<slug>. Keep it short, lowercase and dash-separated. Never change one once live. */
  slug: string;
  /** Picture file prefix in public/images/work. */
  image: string;
  hasMobile: boolean;
  group: BuildGroup;
  name: string;
  /** The one line under the name on the card. */
  short: string;
  /** What kind of build it is, in plain words. */
  kind: string;
  industry: string;
  place?: string;
  status: 'live' | 'in-progress' | 'concept';
  url: string;
  /** The search-facing page title (30–60 characters) and description (120–160). */
  title: string;
  description: string;
  /** Case study: who the business is. */
  business: string;
  /** Case study: what they needed, or for a concept, the idea it explores. */
  problem: string;
  /** Case study: what was built, one feature per line. */
  built: string[];
  /** Case study: what it changed. Qualitative until Nico gives real figures. */
  results: string[];
}

export const groups: { id: BuildGroup; label: string; intro: string }[] = [
  {
    id: 'live',
    label: 'Live sites',
    intro: 'Websites real customers use every day: client businesses first, then my own brand.',
  },
  {
    id: 'concept',
    label: 'Concept designs',
    intro: "Sites I designed to show a business what its website could do. They are concepts, not the businesses' official sites.",
  },
];

export const builds: Build[] = [
  {
    slug: 'cathys-clean-green-classics',
    image: 'cathys', hasMobile: true, group: 'live',
    name: "Cathy's Clean Green Classics",
    short: 'Online ordering for fresh salads, meals and juices',
    kind: 'Ordering website', industry: 'Food and restaurants', place: 'Trinidad and Tobago',
    status: 'live', url: 'https://cathyscleangreenclassics.com',
    title: "Cathy's Clean Green Classics: Ordering Site | Neikoli Builds",
    description: "How Neikoli built Cathy's Clean Green Classics an online ordering site with delivery slots, recurring orders and customer accounts in Trinidad and Tobago.",
    business: "Cathy's Clean Green Classics makes salads, homestyle meals and diabetic-friendly juices to order, delivered on set days. It was my first paying client.",
    problem: 'A made-to-order kitchen has to know what to cook before each delivery day, and regular customers want to reorder without starting over. The brand also needed a look and an online presence that matched the quality of the food.',
    built: [
      'An ordering site where customers pick their meals and a delivery slot',
      'Recurring deliveries, so regulars set it once',
      'Customer accounts with one-tap reorders',
      'A dashboard to manage incoming orders',
      'Branding, Google setup and marketing to bring customers to the site',
    ],
    results: [
      'A stronger brand identity, online and on social media',
      'More customers coming in through ads and marketing',
      'Every order managed from one dashboard',
    ],
  },
  {
    slug: 'melt-elite-aesthetics',
    image: 'melt-elite', hasMobile: true, group: 'live',
    name: 'Melt Elite Aesthetics',
    short: 'Clinic website with treatment guide, booking and dashboard',
    kind: 'Clinic website and dashboard app', industry: 'Clinics and wellness', place: 'El Dorado, Trinidad',
    status: 'live', url: 'https://meltawaysspa.com',
    title: 'Melt Elite Aesthetics: Clinic Booking Site | Neikoli Builds',
    description: 'How Neikoli built a body contouring clinic in El Dorado a website with a treatment guide, online consultation booking and a dashboard for every booking.',
    business: 'Melt Elite Aesthetics is a body contouring clinic in El Dorado, Trinidad.',
    problem: 'People considering body contouring want to understand each treatment before they commit to a visit. The clinic needed to answer that up front, take consultations online and keep every booking and message in one place.',
    built: [
      'A guide to each service, so clients learn before they visit',
      'Treatment suggestions to point each client to the right service',
      'Online consultation booking',
      'A business dashboard for every booking and message',
    ],
    results: [
      'Clients arrive already knowing the treatment they want',
      'Consultations booked online at any hour',
      'The clinic runs bookings and messages from its own dashboard',
    ],
  },
  {
    slug: 'smugglers-paradise',
    image: 'smugglers-builder', hasMobile: true, group: 'live',
    name: "Smuggler's Paradise",
    short: 'My own clothing brand, with a design-your-own tee studio',
    kind: 'Online store and custom builder (my own brand)', industry: 'Clothing and retail', place: 'Trinidad and Tobago',
    status: 'live', url: 'https://smugpara.com',
    title: "Smuggler's Paradise: Custom Tee Builder and Store | Neikoli Builds",
    description: "Smuggler's Paradise is Neikoli's own clothing brand: an online store with drops on command, past pieces and a studio to design your own custom-printed tee.",
    business: "Smuggler's Paradise is my own clothing brand. Its website is the brand's headquarters.",
    problem: 'A clothing brand that prints stock up front risks pieces sitting unsold. I wanted to release new pieces whenever I chose, and let shoppers make their own.',
    built: [
      'An online store with current and past pieces',
      'Drops released on command',
      'A design-your-own studio for custom-printed tees',
      'Print to order outside of drops, so no stock sits unsold',
    ],
    results: [
      'New pieces go live the moment a drop is ready',
      'No money tied up in unsold stock',
      'A working test bed for the tools I now build for clients',
    ],
  },
  {
    slug: 'bruffels-apparel',
    image: 'bruffels', hasMobile: true, group: 'concept',
    name: 'Bruffels Apparel × Passport to Paradise',
    short: 'Two brands, one storefront. Being built now',
    kind: 'Storefront concept', industry: 'Clothing and retail', place: 'Trinidad and Tobago',
    status: 'in-progress', url: 'https://bruffles-apparelxptp.neikoliaugustine.workers.dev',
    title: 'Bruffels Apparel: Two-Brand Store Concept | Neikoli Builds',
    description: 'A storefront concept for Bruffels Apparel and Passport to Paradise: one-of-one menswear and bulk accessories from two brands, sold from one online store.',
    business: 'Bruffels Apparel makes one-of-one menswear. Passport to Paradise sells accessories in bulk.',
    problem: 'Two brands that sell to the same customers, each needing a store. The concept asks whether one storefront can carry both without either brand losing its own feel.',
    built: [
      'One online store for two brands',
      'One-of-one pieces shown as the single items they are',
      'Bulk accessories sold alongside',
    ],
    results: [
      'Being built right now: you can open the live preview and watch it come together',
    ],
  },
  {
    slug: 'iam-and-co',
    image: 'iam-co', hasMobile: false, group: 'concept',
    name: 'IAM & Co',
    short: 'Houseware wholesale and retail, with a quote list on WhatsApp',
    kind: 'Catalogue and wholesale quote concept', industry: 'Retail and consumer goods', place: 'Trincity and Port of Spain',
    status: 'concept', url: 'https://iam-co-site.neikoliaugustine.workers.dev/',
    title: 'IAM & Co: Wholesale and Retail Site Concept | Neikoli Builds',
    description: 'A website concept for IAM & Co, a houseware wholesaler and retailer in Trinidad: a nine-aisle catalogue, posted prices and a quote list sent on WhatsApp.',
    business: 'IAM & Co sells glassware, kitchenware, storage, textiles and more, by the piece or by the case, from four stores in Trincity and Port of Spain.',
    problem: 'A store with two kinds of buyer: shoppers buying one piece, and hotels, bars and resellers buying by the case. The concept shows both what they need without a phone call first.',
    built: [
      'A catalogue split into nine aisles, the way the store is laid out',
      'Retail prices posted in TT dollars',
      'A wholesale quote list that buyers build on the site and send on WhatsApp',
      'Store locations with directions, and answers to common questions like CARICOM orders',
    ],
    results: [
      'A concept design made to show IAM & Co what its site could do. Not the official IAM & Co website.',
    ],
  },
  {
    slug: 'the-home-store',
    image: 'home-store', hasMobile: false, group: 'concept',
    name: 'The Home Store',
    short: 'Search the whole house: “What are you fixing today?”',
    kind: 'Searchable store concept', industry: 'Retail and consumer goods', place: 'Barataria, Trinidad',
    status: 'concept', url: 'https://homestorett-site.neikoliaugustine.workers.dev/shop/',
    title: 'The Home Store: Searchable Store Concept | Neikoli Builds',
    description: "A website concept for The Home Store in Barataria: search by the job you're doing, filter by room on a floor plan, and send your shopping list on WhatsApp.",
    business: 'The Home Store in Barataria sells household goods, hardware, plumbing, lighting, lawn and garden, toys and Christmas.',
    problem: 'A store that carries thousands of things, with only some of them photographed. People shop by the job they need to do, not by product name.',
    built: [
      'A search that starts from the job: "What are you fixing today?"',
      'A floor plan of the house: tap a room to see what fits it',
      'A shopping list that goes to the store on WhatsApp for pickup',
      'An "ask us" route for anything not online yet',
    ],
    results: [
      'A concept design made to show The Home Store what its site could do. Not the official Home Store website.',
    ],
  },
];

export const buildsPage = {
  path: '/builds',
  title: 'Website Builds and Case Studies in Trinidad | Neikoli Builds',
  description: 'Websites, online stores and booking dashboards Neikoli built for businesses in Trinidad and Tobago, plus concept designs. Open each one to see how it works.',
  h1: 'Builds',
  lede: 'Every site I have built or designed, with the story behind each one. Open a build to see the problem, what I made and what it changed.',
};

export const buildPath = (b: Build) => `${buildsPage.path}/${b.slug}`;
