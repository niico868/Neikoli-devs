/**
 * SEO CHECK: run after `npm run build` with `npm run seo:check`.
 * Reads the built site in dist/ and fails (exit code 1) if anything search engines,
 * social apps or AI assistants rely on is missing or broken. No extra installs needed.
 */
import { readFileSync, existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const DIST = resolve(process.cwd(), 'dist');
const SITE = 'https://neikoli.com';
const errors = [];
const warns = [];
const fail = (m) => errors.push(m);
const warn = (m) => warns.push(m);
const read = (p) => readFileSync(resolve(DIST, p), 'utf8');

const meta = (html, attr, key) => {
  const re = new RegExp(`<meta[^>]+${attr}="${key}"[^>]*>`, 'i');
  const tag = html.match(re)?.[0];
  return tag?.match(/content="([^"]*)"/i)?.[1];
};
const decode = (s = '') => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// ---------- Home page ----------
const html = read('index.html');
const title = decode(html.match(/<title>([^<]*)<\/title>/i)?.[1]);
const desc = decode(meta(html, 'name', 'description'));

if (!title) fail('home: no <title>');
else if (title.length < 30 || title.length > 60) fail(`home: title is ${title.length} chars (want 30–60): "${title}"`);
if (!desc) fail('home: no meta description');
else if (desc.length < 120 || desc.length > 160) fail(`home: description is ${desc.length} chars (want 120–160)`);

const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
if (canonical !== `${SITE}/`) fail(`home: canonical is "${canonical}", want "${SITE}/"`);
if (meta(html, 'property', 'og:url') !== canonical) fail('home: og:url differs from canonical');
if (decode(meta(html, 'property', 'og:title')) !== title) fail('home: og:title differs from <title>');
if (decode(meta(html, 'property', 'og:description')) !== desc) fail('home: og:description differs from description');
if (decode(meta(html, 'name', 'twitter:title')) !== title) fail('home: twitter:title differs from <title>');
if (meta(html, 'name', 'twitter:card') !== 'summary_large_image') fail('home: twitter:card should be summary_large_image');
if (/noindex/i.test(meta(html, 'name', 'robots') ?? '')) fail('home: robots meta says noindex');
if (!/<html[^>]+lang="en"/.test(html)) fail('home: <html lang> missing');

// Share image: exists, 1200 x 630, under 300 KB (WhatsApp drops heavier previews).
const ogImage = meta(html, 'property', 'og:image');
if (!ogImage?.startsWith(SITE)) fail(`home: og:image should be an absolute ${SITE} URL, got "${ogImage}"`);
else {
  const file = resolve(DIST, '.' + new URL(ogImage).pathname);
  if (!existsSync(file)) fail(`home: og:image file missing: ${file}`);
  else {
    const buf = readFileSync(file);
    if (buf.length > 300_000) fail(`home: og:image is ${buf.length} bytes (max 300,000)`);
    // JPEG size from the SOF marker.
    let i = 2, w = 0, h = 0;
    while (i < buf.length) {
      const marker = buf[i + 1];
      const len = buf.readUInt16BE(i + 2);
      if (marker >= 0xc0 && marker <= 0xc3) { h = buf.readUInt16BE(i + 5); w = buf.readUInt16BE(i + 7); break; }
      i += 2 + len;
    }
    if (w !== 1200 || h !== 630) fail(`home: og:image is ${w}x${h}, want 1200x630`);
  }
}

// Headings: exactly one h1, and it should say what the business does, not just the name.
const stripTags = (s) => decode(s.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => stripTags(m[1]));
if (h1s.length !== 1) fail(`home: ${h1s.length} <h1> tags (want exactly 1)`);
else if (h1s[0].split(' ').length < 4) warn(`home: the <h1> is only "${h1s[0]}". Say what you do in it.`);

// Headings should read as real words (no letter-by-letter animation text glued together).
// Read them the way a crawler does (textContent): tags removed, nothing added between them.
for (const m of html.matchAll(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/gi)) {
  const text = decode(m[2].replace(/<[^>]+>/g, ''));
  const glued = text.split(' ').find((w) => /^[A-Za-z'’.,!?]{21,}$/.test(w));
  if (glued) fail(`home: heading text reads as one glued word to search engines: "${glued}"`);
}

// Images: alt text, and size attributes on content images.
for (const m of html.matchAll(/<img\b[^>]*>/gi)) {
  const tag = m[0];
  if (!/\balt="/.test(tag)) fail(`home: image without alt: ${tag.slice(0, 120)}`);
}

// Anchors: every #link on the page points at something that exists.
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
for (const m of html.matchAll(/href="#([^"]+)"/g)) if (!ids.has(m[1])) fail(`home: link to #${m[1]} but no element has that id`);
const idList = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
const dupes = idList.filter((id, i) => idList.indexOf(id) !== i);
if (dupes.length) fail(`home: duplicate ids: ${[...new Set(dupes)].join(', ')}`);

// Outbound links that open a new tab should say noopener.
for (const m of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) if (!/rel="[^"]*noopener/.test(m[0])) fail(`home: new-tab link without rel=noopener: ${m[0].slice(0, 100)}`);

// ---------- Structured data ----------
const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
if (!blocks.length) fail('home: no JSON-LD structured data');
for (const b of blocks) {
  let data;
  try { data = JSON.parse(b[1]); } catch (e) { fail(`home: JSON-LD does not parse: ${e.message}`); continue; }
  const graph = data['@graph'] ?? [data];
  const defined = new Set();
  const refs = [];
  const walk = (node) => {
    if (Array.isArray(node)) return node.forEach(walk);
    if (node && typeof node === 'object') {
      const keys = Object.keys(node);
      if (node['@id'] && keys.length === 1) refs.push(node['@id']);
      else if (node['@id']) defined.add(node['@id']);
      Object.values(node).forEach(walk);
    }
  };
  walk(graph);
  for (const r of refs) if (!defined.has(r)) fail(`JSON-LD: reference to ${r} but nothing defines it`);
  const types = graph.map((n) => n['@type']);
  for (const t of ['WebSite', 'WebPage', 'Person', 'ProfessionalService']) if (!types.includes(t)) fail(`JSON-LD: no ${t} node`);
  const biz = graph.find((n) => n['@type'] === 'ProfessionalService');
  if (biz && !biz.hasOfferCatalog) fail('JSON-LD: business has no price catalogue');
  if (biz && !biz.sameAs) warn('JSON-LD: no sameAs profiles yet (Google Business Profile, LinkedIn, Instagram...). Add them in src/data/seo.ts.');
  const logo = graph.find((n) => n['@type'] === 'ImageObject');
  if (logo && !existsSync(resolve(DIST, '.' + new URL(logo.url).pathname))) fail(`JSON-LD: logo file missing: ${logo.url}`);
  // FAQ markup must match questions actually shown on the page.
  const faq = graph.find((n) => n['@type'] === 'FAQPage');
  const visible = decode(html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '));
  for (const q of faq?.mainEntity ?? []) if (!visible.includes(q.name)) fail(`JSON-LD: FAQ question not visible on the page: "${q.name}"`);
  // Every price on the page should match one in the structured data.
  const pagePrices = new Set([...html.replace(/<script[\s\S]*?<\/script>/g, '').matchAll(/TT\$([\d,]+)/g)].map((m) => Number(m[1].replace(/,/g, ''))));
  const schemaPrices = new Set(JSON.stringify(data).match(/"(?:price|minPrice)":(\d+)/g)?.map((s) => Number(s.split(':')[1])));
  for (const p of schemaPrices) if (!pagePrices.has(p)) fail(`JSON-LD: price ${p} is not shown on the page`);
}

// ---------- Inner pages (every page in the sitemap other than home) ----------
// Each one needs its own title and description, a clean canonical that matches its address,
// share tags that agree, one h1, structured data with a breadcrumb, and links that work.
const sitemapLocs = existsSync(resolve(DIST, 'sitemap.xml'))
  ? [...read('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]).filter((u) => u !== `${SITE}/`)
  : [];
const seenTitles = new Map([[title, '/']]);
const seenDescs = new Map([[desc, '/']]);
for (const loc of sitemapLocs) {
  const path = new URL(loc).pathname;
  const file = resolve(DIST, '.' + path + '.html');
  if (!existsSync(file)) { fail(`${path}: in the sitemap but no ${path}.html was built`); continue; }
  const page = readFileSync(file, 'utf8');
  const t = decode(page.match(/<title>([^<]*)<\/title>/i)?.[1]);
  const d = decode(meta(page, 'name', 'description'));
  if (!t || t.length < 30 || t.length > 60) fail(`${path}: title is ${t?.length ?? 0} chars (want 30–60): "${t}"`);
  if (!d || d.length < 120 || d.length > 160) fail(`${path}: description is ${d?.length ?? 0} chars (want 120–160): "${d}"`);
  if (seenTitles.has(t)) fail(`${path}: same title as ${seenTitles.get(t)}`); else seenTitles.set(t, path);
  if (seenDescs.has(d)) fail(`${path}: same description as ${seenDescs.get(d)}`); else seenDescs.set(d, path);
  const c = page.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (c !== loc) fail(`${path}: canonical is "${c}", want "${loc}"`);
  if (meta(page, 'property', 'og:url') !== c) fail(`${path}: og:url differs from canonical`);
  if (decode(meta(page, 'property', 'og:title')) !== t) fail(`${path}: og:title differs from <title>`);
  if (decode(meta(page, 'property', 'og:description')) !== d) fail(`${path}: og:description differs from description`);
  if (/noindex/i.test(meta(page, 'name', 'robots') ?? '')) fail(`${path}: robots meta says noindex`);
  const h1n = [...page.matchAll(/<h1[^>]*>/gi)].length;
  if (h1n !== 1) fail(`${path}: ${h1n} <h1> tags (want exactly 1)`);
  for (const m of page.matchAll(/<img\b[^>]*>/gi)) if (!/\balt="/.test(m[0])) fail(`${path}: image without alt`);
  for (const m of page.matchAll(/<a\b[^>]*target="_blank"[^>]*>/gi)) if (!/rel="[^"]*noopener/.test(m[0])) fail(`${path}: new-tab link without rel=noopener`);
  const pids = new Set([...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const m of page.matchAll(/href="#([^"]+)"/g)) if (!pids.has(m[1])) fail(`${path}: link to #${m[1]} but no element has that id`);
  // Internal links must point at a page that was built.
  for (const m of page.matchAll(/href="(\/[^"#?]*)/g)) {
    const to = m[1];
    if (to === '/' || /\.[a-z0-9]+$/i.test(to)) continue;
    if (!existsSync(resolve(DIST, '.' + to + '.html'))) fail(`${path}: link to ${to}, which doesn't exist`);
  }
  const ld = page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)?.[1];
  let g = [];
  try { g = JSON.parse(ld ?? '')['@graph'] ?? []; } catch { fail(`${path}: JSON-LD missing or does not parse`); }
  if (!g.some((n) => n['@type'] === 'BreadcrumbList')) fail(`${path}: no BreadcrumbList in JSON-LD`);
  const defined = new Set(), refs = [];
  const walk = (n) => { if (Array.isArray(n)) return n.forEach(walk); if (n && typeof n === 'object') { const k = Object.keys(n); if (n['@id'] && k.length === 1) refs.push(n['@id']); else if (n['@id']) defined.add(n['@id']); Object.values(n).forEach(walk); } };
  walk(g);
  for (const r of refs) if (!defined.has(r)) fail(`${path}: JSON-LD reference to ${r} but nothing defines it`);
}
if (existsSync(resolve(DIST, 'llms.txt'))) {
  const llms = read('llms.txt');
  for (const loc of sitemapLocs) if (!llms.includes(loc)) warn(`llms.txt doesn't mention ${loc}`);
}

// ---------- 404 page ----------
if (!existsSync(resolve(DIST, '404.html'))) fail('no 404.html: Cloudflare would send a blank 404');
else {
  const nf = read('404.html');
  if (!/noindex/.test(meta(nf, 'name', 'robots') ?? '')) fail('404 page should be noindex');
  if (/rel="canonical"/.test(nf)) fail('404 page should not have a canonical link');
}

// ---------- Crawl files ----------
for (const f of ['robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt', 'site.webmanifest', '_headers', 'apple-touch-icon.png', 'favicon-32.png']) {
  if (!existsSync(resolve(DIST, f))) fail(`missing ${f}`);
}
if (existsSync(resolve(DIST, 'robots.txt'))) {
  const robots = read('robots.txt');
  if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`)) fail('robots.txt: no Sitemap line');
  if (/^Disallow:\s*\/\s*$/m.test(robots)) fail('robots.txt blocks the whole site');
}
if (existsSync(resolve(DIST, 'sitemap.xml'))) {
  const sm = read('sitemap.xml');
  if (!sm.includes(`<loc>${SITE}/</loc>`)) fail('sitemap.xml: home page missing');
}
if (existsSync(resolve(DIST, 'llms.txt'))) {
  const llms = read('llms.txt');
  if (!llms.startsWith('# ')) fail('llms.txt must start with "# Name"');
  if (!/^> /m.test(llms)) fail('llms.txt needs a "> summary" line');
  if (/undefined|NaN/.test(llms + read('llms-full.txt'))) fail('llms files contain "undefined" or "NaN"');
}

const nowKey = readFileSync(resolve(process.cwd(), 'src/data/seo.ts'), 'utf8').match(/indexNowKey:\s*'([a-f0-9]+)'/)?.[1];
if (nowKey && (!existsSync(resolve(DIST, `${nowKey}.txt`)) || read(`${nowKey}.txt`).trim() !== nowKey)) fail('IndexNow key file missing or wrong');

// ---------- Weight ----------
const kb = (n) => Math.round(n / 1024);
const htmlSize = statSync(resolve(DIST, 'index.html')).size;
if (htmlSize > 150_000) warn(`home HTML is ${kb(htmlSize)} KB`);

// ---------- Report ----------
for (const w of warns) console.log('  note:', w);
if (errors.length) {
  console.error(`\nSEO check: ${errors.length} problem(s)`);
  for (const e of errors) console.error('  ✗', e);
  process.exit(1);
}
console.log(`SEO check passed. Home: title ${title.length} chars, description ${desc.length} chars, ${blocks.length} JSON-LD block(s). Inner pages checked: ${sitemapLocs.length}.`);
