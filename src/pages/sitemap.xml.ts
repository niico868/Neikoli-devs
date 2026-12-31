/**
 * sitemap.xml: the list of pages Google and Bing should index.
 * Add a line to PAGES whenever a new public page is added to src/pages.
 */
import type { APIRoute } from 'astro';
import { abs } from '../data/seo';
import { builds, buildsPage, buildPath } from '../data/builds';
import { industries, industriesPage, industryPath } from '../data/industries';
import { newsletterPage } from '../data/newsletter';
import { getReads, readPath } from '../data/reads';

export const PAGES = [
  { path: '/', priority: '1.0', changefreq: 'weekly' },
  { path: buildsPage.path, priority: '0.8', changefreq: 'weekly' },
  ...builds.map((b) => ({ path: buildPath(b), priority: '0.6', changefreq: 'monthly' })),
  { path: industriesPage.path, priority: '0.8', changefreq: 'monthly' },
  ...industries.map((x) => ({ path: industryPath(x), priority: '0.8', changefreq: 'monthly' })),
  { path: newsletterPage.path, priority: '0.6', changefreq: 'weekly' },
  { path: '/daily-reads', priority: '0.5', changefreq: 'daily' },
];

export const GET: APIRoute = async () => {
  const reads = (await getReads()).map((r) => ({ path: readPath(r.data.slug), priority: '0.6', changefreq: 'yearly' }));
  const lastmod = new Date().toISOString().slice(0, 10);
  const urls = [...PAGES, ...reads].map(
    (p) => `  <url>\n    <loc>${abs(p.path)}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`,
  ).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
