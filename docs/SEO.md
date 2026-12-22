# Search and AI visibility

How neikoli.com gets found on Google, in link previews, and in answers from ChatGPT,
Claude, Gemini and Perplexity. Written for the owner, not just developers.

Think of it like a shop: the page is the shop floor, and everything below is the signage,
the listing in the phone book, and the note you leave for the delivery driver.

## What's in place

| What | Where | Why it matters |
|---|---|---|
| Page title and description | `src/data/seo.ts` | The blue link and the two lines under it in Google. |
| Share card | `public/images/og/default.jpg` (made by `scripts/brand/og-card.html`) | The picture and text when the link is sent on WhatsApp, Facebook, LinkedIn or iMessage. |
| Structured data (JSON-LD) | `src/data/schema.ts` | A machine-readable business card: who you are, where, how to reach you, every package and price, and the sites you've built. Google and AI tools read it without guessing. |
| `robots.txt` | `src/pages/robots.txt.ts` | Lets every search engine and AI assistant in. Change `AI_TRAIN` there to opt out of AI training only. |
| `sitemap.xml` | `src/pages/sitemap.xml.ts` | The list of pages to index. Add each new page here. |
| `llms.txt`, `llms-full.txt` | `src/data/llms.ts` | A plain-text summary for AI assistants, built from the same prices as the page. |
| 404 page | `src/pages/404.astro` | A friendly dead-end that points back home, kept out of Google. |
| Headers | `public/_headers` | Fast repeat visits (long caching), basic security, and keeps the workers.dev copy out of Google. |
| Icons | `public/*.png`, `public/site.webmanifest` | Home-screen icon on phones, tab icon, logo for Google. |
| IndexNow key | `public/<key>.txt`, `npm run indexnow` | Tells Bing (which ChatGPT search uses) that the site changed. |
| Check | `scripts/seo-check.mjs`, `npm run seo:check` | Fails if a title is too long, the share card is the wrong size, a price in the structured data isn't on the page, and more. |

Prices, packages, add-ons and work are never typed twice: the structured data and llms.txt
read them from `src/data/site.ts`. Change a price there and everything follows.

If an FAQ section is added (`faqs` in `site.ts`, `{ q, a }` items), FAQ structured data and
an FAQ block in llms.txt appear automatically. Every question must be shown on the page
word for word, or the check fails.

## Owner to-do (only you can do these)

1. **Google Search Console**: https://search.google.com/search-console. Add `neikoli.com` as a
   Domain property (Cloudflare can add the DNS record for you), then submit
   `https://neikoli.com/sitemap.xml` under Sitemaps.
2. **Bing Webmaster Tools**: https://www.bing.com/webmasters. Choose "Import from Google Search
   Console". Bing feeds ChatGPT search and Microsoft Copilot, so this is the AI-search step.
3. **Google Business Profile**: https://business.google.com. A service-area business (hide the
   address, set the area to Trinidad and Tobago). This is what shows on Google Maps and in
   "web designer near me" results. Ask happy clients for a Google review.
4. **Profiles that prove you're you**: add the URLs of your Business Profile, LinkedIn,
   Instagram, TikTok, GitHub and so on to `sameAs` in `src/data/seo.ts`. AI assistants use
   these to connect the site to the same person everywhere else.
5. **Cloudflare AI settings**: Security > Settings > "AI Crawler and Agent access policies".
   Keep Search and Agents on Allow, or AI assistants can't read the site.
6. **Link back from client sites**: a small "Site by Neikoli" link in the footer of each
   client site is the strongest ranking signal you can get for free.

## Checking it

- Share card: https://www.opengraph.xyz or the Facebook Sharing Debugger
  (https://developers.facebook.com/tools/debug/). Press "Scrape again" after a change.
- Structured data: https://search.google.com/test/rich-results and https://validator.schema.org
- Speed and SEO score: https://pagespeed.web.dev

Measured on the build (Lighthouse, phone): Performance 94–99 (varies run to run), Accessibility 100,
Best practices 100, SEO 100.
