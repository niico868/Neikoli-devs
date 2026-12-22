/**
 * SEARCH AND AI VISIBILITY SETTINGS
 * ---------------------------------
 * Everything Google, social apps and AI assistants read about the site lives here:
 * the page title and description, the business facts in the structured data,
 * and the profiles that confirm who you are.
 *
 * Prices, packages and work samples are NOT repeated here. They are read straight
 * from src/data/site.ts, so the structured data, llms.txt and the page always agree.
 */

export const SEO = {
  /** The live address. No trailing slash. */
  url: 'https://neikoli.com',
  /** Brand name as it should appear in Google and in AI answers. */
  name: 'Neikoli',

  /**
   * Home page title: about 50–60 characters. Google cuts it at roughly 60.
   * Leads with what people actually type ("web design" + where), then the brand.
   */
  title: 'Web Design for Businesses in Trinidad & Tobago | Neikoli',

  /**
   * Home page description: about 140–160 characters. Shown under the title in Google
   * and as the text in WhatsApp, Facebook and LinkedIn link previews.
   */
  description:
    'Custom websites, online stores and booking dashboards for businesses in Trinidad and Tobago. Clear prices from TT$3,500. Built by Nico of Nexus Forge.',

  /** Social share picture: exactly 1200 x 630, under 300 KB. Regenerate with `npm run og`. */
  image: '/images/og/default.jpg',
  imageAlt: 'NEIKOLI: websites and business systems for Trinidad and Tobago',

  locale: 'en_US', // Facebook only accepts its own locale list; en_TT isn't on it.
  themeColor: '#f4f1ea',

  /** The person behind the brand. */
  person: {
    name: 'Nico',
    alternateName: 'Neikoli',
    jobTitle: 'Founder and full-stack web developer',
  },

  /** The studio. */
  studio: {
    name: 'Nexus Forge',
  },

  /** Where you work. Country only: no street address is published. */
  place: {
    country: 'TT',
    countryName: 'Trinidad and Tobago',
  },

  /**
   * Public profiles that prove you are you (Google Business Profile, LinkedIn,
   * Instagram, TikTok, GitHub, Clutch...). Add each full URL as you set them up.
   * These matter a lot for AI answers: they let ChatGPT, Gemini and Perplexity
   * connect this site to the same person everywhere else.
   */
  sameAs: [] as string[],

  /**
   * IndexNow key: lets Bing (which powers ChatGPT search and Copilot) and Yandex know the
   * moment the site changes. The matching file is public/5b651ca3b2c148a3db4702821a12b216.txt. Ping with `npm run indexnow`.
   */
  indexNowKey: '5b651ca3b2c148a3db4702821a12b216',

  /** What you do, in the words people search with. Used for structured data topics. */
  knowsAbout: [
    'Web design',
    'Website development',
    'Online stores and e-commerce',
    'Online booking systems',
    'Business dashboards',
    'Search engine optimization (SEO)',
    'AI chatbots for business websites',
    'Facebook and Instagram advertising',
  ],
} as const;

/** Absolute URL for a site path, e.g. abs('/images/x.jpg'). */
export const abs = (path: string) => new URL(path, SEO.url + '/').toString();
