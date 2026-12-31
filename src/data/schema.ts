/**
 * STRUCTURED DATA (JSON-LD)
 * -------------------------
 * A machine-readable "business card" for Google, Bing and AI assistants. It says, in a
 * format they don't have to guess at: who Neikoli is, where you work, how to reach you,
 * what you sell and for how much, and which sites you've built.
 *
 * Everything is built from src/data/site.ts (prices, packages, work) and src/data/seo.ts
 * (business facts), so it can never drift from what the page shows.
 * Rule: only describe things that are visible on the page. No invented reviews or ratings.
 */
import { SEO, abs } from './seo';
import { packages, carePlans, addOns, work, contact } from './site';
import * as site from './site';

/**
 * FAQ answers, if the site has an FAQ section (an array called `faqs` in site.ts, with
 * question/answer or q/a fields). Read loosely so the build works with or without it.
 * Google no longer shows FAQ rich results, but AI assistants read FAQ markup to answer
 * questions like "how much does a website cost in Trinidad?".
 */
export function readFaqs(): { question: string; answer: string }[] {
  const raw = (site as Record<string, unknown>).faqs;
  if (!Array.isArray(raw)) return [];
  return raw
    .map((f: Record<string, unknown>) => ({
      question: String(f.question ?? f.q ?? '').trim(),
      answer: String(f.answer ?? f.a ?? '').replace(/\s+/g, ' ').trim(),
    }))
    .filter((f) => f.question && f.answer);
}

const ID = {
  website: abs('/#website'),
  business: abs('/#business'),
  person: abs('/#nico'),
  studio: abs('/#nexus-forge'),
  webpage: abs('/#webpage'),
  logo: abs('/#logo'),
  work: abs('/#work'),
  services: abs('/#services'),
};

const CURRENCY = 'TTD';
const servicesUrl = abs('/#services');
const tel = (() => {
  const wa = contact.avenues.find((a) => a.name === 'WhatsApp')?.href ?? '';
  const digits = wa.replace(/\D/g, '');
  return digits ? `+${digits.slice(0, 1)}-${digits.slice(1, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}` : undefined;
})();
const email = contact.avenues.find((a) => a.href?.startsWith('mailto:'))?.href?.replace('mailto:', '');

/** Reads "from TT$1,000/month", "TT$1,000 one-time setup" or "TT$250/hour" into price parts. */
function parsePrice(text: string) {
  const m = text.replace(/,/g, '').match(/(\d+(?:\.\d+)?)/);
  if (!m) return null;
  const price = Number(m[1]);
  const from = /\bfrom\b/i.test(text);
  const unit = /\/\s*month|per month|monthly/i.test(text) ? 'MON' : /\/\s*hour|per hour/i.test(text) ? 'HUR' : null;
  return { price, from, unit };
}

function priceSpec(price: number, opts: { from?: boolean; unit?: 'MON' | 'HUR' | null } = {}) {
  const spec: Record<string, unknown> = {
    '@type': opts.unit ? 'UnitPriceSpecification' : 'PriceSpecification',
    priceCurrency: CURRENCY,
  };
  if (opts.from) spec.minPrice = price;
  else spec.price = price;
  if (opts.unit) {
    spec.unitCode = opts.unit;
    spec.unitText = opts.unit === 'MON' ? 'month' : 'hour';
  }
  return spec;
}

const provider = { '@id': ID.business };
const areaServed = { '@type': 'Country', name: SEO.place.countryName };

function offer(name: string, description: string, spec: Record<string, unknown>, category: string) {
  const o: Record<string, unknown> = {
    '@type': 'Offer',
    name,
    category,
    url: servicesUrl,
    priceCurrency: CURRENCY,
    priceSpecification: spec,
    availability: 'https://schema.org/InStock',
    areaServed,
    itemOffered: { '@type': 'Service', name, description, provider, areaServed },
  };
  // A plain fixed price also goes on the offer itself, where search engines look first.
  if (typeof spec.price === 'number' && spec['@type'] === 'PriceSpecification') o.price = spec.price;
  return o;
}

const packageOffers = packages.map((p) =>
  offer(
    `${p.name} website package`,
    [p.tagline, ...p.includes].join(' · '),
    priceSpec(p.price),
    'Website build',
  ),
);

const careOffers = carePlans.map((c) =>
  offer(`${c.name} care plan`, c.blurb, priceSpec(c.ttd, { unit: 'MON' }), 'Website care plan'),
);

const addOnOffers = addOns.flatMap((a) => {
  const p = parsePrice(a.ttd);
  if (!p) return [];
  return [offer(a.name, a.what, priceSpec(p.price, { from: p.from, unit: p.unit as 'MON' | 'HUR' | null }), 'Add-on service')];
});

const catalog = {
  '@type': 'OfferCatalog',
  '@id': ID.services,
  name: 'Websites, care plans and add-ons',
  url: servicesUrl,
  itemListElement: [
    { '@type': 'OfferCatalog', name: 'Website packages', itemListElement: packageOffers },
    { '@type': 'OfferCatalog', name: 'Monthly care plans', itemListElement: careOffers },
    { '@type': 'OfferCatalog', name: 'Add-ons', itemListElement: addOnOffers },
  ],
};

const prices = packages.map((p) => p.price);
const priceRange = `TT$${Math.min(...prices).toLocaleString('en-US')}–TT$${Math.max(...prices).toLocaleString('en-US')}`;

const portfolio = {
  '@type': 'ItemList',
  '@id': ID.work,
  name: 'Latest work',
  url: abs('/#work'),
  itemListOrder: 'https://schema.org/ItemListOrderAscending',
  numberOfItems: work.length,
  itemListElement: work.map((w, i) => {
    const url = w.url ?? w.liveUrl;
    const item: Record<string, unknown> = {
      '@type': 'CreativeWork',
      name: w.name,
      description: w.summary,
      genre: w.kind,
      keywords: w.tags.join(', '),
      creator: { '@id': ID.person },
      creativeWorkStatus: w.status === 'live' ? 'Published' : 'In progress',
    };
    if (url) item.url = url;
    return { '@type': 'ListItem', position: i + 1, item };
  }),
};

export interface PageMeta {
  path: string; title: string; description: string; image: string; imageAlt: string;
  /** schema.org type of the page itself: WebPage (default), CollectionPage for lists, AboutPage... */
  pageType?: string;
  /** Trail from the home page to this one, e.g. [{ name: 'Builds', path: '/builds' }]. Home is added for you. */
  breadcrumbs?: { name: string; path: string }[];
  /** Extra nodes for this page (an ItemList of builds, a CreativeWork...). Use full URLs in @id. */
  extra?: Record<string, unknown>[];
  /** @id of the page's main subject, if it has one. */
  mainEntity?: string;
}

/** Shared ids, so page-level nodes can point at the person and the business. */
export const SCHEMA_ID = { person: abs('/#nico'), business: abs('/#business'), website: abs('/#website') };

/** The full graph for a page. The home page gets the catalogue and portfolio too. */
export function buildSchema(page: PageMeta) {
  const pageUrl = abs(page.path);
  const isHome = page.path === '/';

  const business: Record<string, unknown> = {
    '@type': 'ProfessionalService',
    '@id': ID.business,
    name: SEO.name,
    alternateName: 'Neikoli Builds',
    url: abs('/'),
    description: SEO.description,
    slogan: "Full-stack development from an entrepreneur's mindset.",
    logo: { '@id': ID.logo },
    image: abs(SEO.image),
    founder: { '@id': ID.person },
    parentOrganization: { '@id': ID.studio },
    address: { '@type': 'PostalAddress', addressCountry: SEO.place.country },
    areaServed,
    priceRange,
    currenciesAccepted: CURRENCY,
    knowsAbout: SEO.knowsAbout,
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'sales',
        ...(tel && { telephone: tel }),
        ...(email && { email }),
        areaServed: SEO.place.country,
        availableLanguage: ['English'],
      },
    ],
    ...(tel && { telephone: tel }),
    ...(email && { email }),
    ...(SEO.sameAs.length && { sameAs: SEO.sameAs }),
  };
  if (isHome) business.hasOfferCatalog = catalog;

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebSite',
      '@id': ID.website,
      url: abs('/'),
      name: SEO.name,
      alternateName: 'Neikoli Builds',
      description: SEO.description,
      inLanguage: 'en',
      publisher: { '@id': ID.business },
    },
    {
      '@type': 'ImageObject',
      '@id': ID.logo,
      url: abs('/images/brand/neikoli-logo-512.png'),
      contentUrl: abs('/images/brand/neikoli-logo-512.png'),
      width: 512,
      height: 512,
      caption: `${SEO.name} logo`,
    },
    business,
    {
      '@type': 'Person',
      '@id': ID.person,
      name: SEO.person.name,
      alternateName: SEO.person.alternateName,
      jobTitle: SEO.person.jobTitle,
      url: abs('/#about'),
      worksFor: [{ '@id': ID.business }, { '@id': ID.studio }],
      homeLocation: { '@type': 'Country', name: SEO.place.countryName },
      knowsAbout: SEO.knowsAbout,
      ...(SEO.sameAs.length && { sameAs: SEO.sameAs }),
    },
    {
      '@type': 'Organization',
      '@id': ID.studio,
      name: SEO.studio.name,
      url: abs('/'),
      founder: { '@id': ID.person },
      subOrganization: { '@id': ID.business },
    },
    {
      '@type': page.pageType ?? 'WebPage',
      '@id': isHome ? ID.webpage : `${pageUrl}#webpage`,
      url: pageUrl,
      name: page.title,
      description: page.description,
      inLanguage: 'en',
      isPartOf: { '@id': ID.website },
      about: { '@id': ID.business },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: abs(page.image),
        width: 1200,
        height: 630,
        caption: page.imageAlt,
      },
      ...(isHome && { mainEntity: { '@id': ID.business } }),
      ...(page.mainEntity && { mainEntity: { '@id': page.mainEntity } }),
      ...(page.breadcrumbs?.length && { breadcrumb: { '@id': `${pageUrl}#breadcrumb` } }),
    },
  ];
  if (isHome) graph.push(portfolio);
  if (page.breadcrumbs?.length) {
    const trail = [{ name: 'Home', path: '/' }, ...page.breadcrumbs];
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${pageUrl}#breadcrumb`,
      itemListElement: trail.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: abs(c.path) })),
    });
  }
  if (page.extra) graph.push(...page.extra);

  const faqs = isHome ? readFaqs() : [];
  if (faqs.length) {
    graph.push({
      '@type': 'FAQPage',
      '@id': abs('/#faq'),
      url: abs('/#faq'),
      isPartOf: { '@id': ID.website },
      about: { '@id': ID.business },
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: { '@type': 'Answer', text: f.answer },
      })),
    });
  }

  return { '@context': 'https://schema.org', '@graph': graph };
}
