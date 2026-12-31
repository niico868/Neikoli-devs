/**
 * llms.txt and llms-full.txt: a plain-text summary of the business for AI assistants.
 * ChatGPT, Claude, Perplexity and coding agents can read this instead of guessing from the
 * animated page. Google Search says it doesn't use it; other AI tools may. It costs nothing.
 *
 * Built from src/data/site.ts and src/data/seo.ts, so prices and work stay in sync.
 */
import { SEO } from './seo';
import { readFaqs } from './schema';
import { packages, carePlans, addOns, work, contact, ttd } from './site';
import { builds, groups, buildsPage, buildPath } from './builds';
import { industries, industriesPage, industryPath } from './industries';
import { newsletterPage } from './newsletter';

/** A published daily read, as passed in by the llms routes (they load the content collection). */
export interface DailyRead { slug: string; title: string; dek: string; date: Date }

/** Ends a sentence that may or may not already have a full stop. */
const dot = (t: string) => (/[.!?]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`);

const href = (name: string) => contact.avenues.find((a) => a.name === name)?.href ?? '';
const email = href('Email').replace('mailto:', '');
const whatsapp = contact.avenues.find((a) => a.name === 'WhatsApp')?.line.split('·')[0].trim() ?? '';

export function buildLlms(full: boolean, reads: DailyRead[] = []) {
  const out: string[] = [];
  out.push(`# ${SEO.name}`);
  out.push('');
  out.push(
    `> ${SEO.name} is the web design and development practice of ${SEO.person.name}, founder of the studio ${SEO.studio.name}, based in ${SEO.place.countryName}. ` +
      'Custom websites, online stores, booking systems, business dashboards and AI chat assistants for small and growing businesses, with base package prices published in Trinidad and Tobago dollars (TTD).',
  );
  out.push('');
  out.push('Key facts:');
  out.push(`- Who: ${SEO.person.name}, a self-taught full-stack developer who started by building websites for family businesses and a clothing brand (Smuggler's Paradise).`);
  out.push(`- Where: ${SEO.place.countryName}. Works with clinics, restaurants and food businesses, clothing brands and other local businesses.`);
  out.push(`- Approach: "Full-stack development from an entrepreneur's mindset." Sites are built to be found on Google, trusted, and used to bring in work.`);
  out.push(`- Prices: website packages from ${ttd(Math.min(...packages.map((p) => p.price)))} to ${ttd(Math.max(...packages.map((p) => p.price)))}, one-time. One-time SEO setup is included in every build. Monthly care plans from ${ttd(Math.min(...carePlans.map((c) => c.ttd)))}/month.`);
  out.push(`- Contact: WhatsApp ${whatsapp}, email ${email}, or book a call at ${href('Book a 15-minute call')}. Nico replies personally, usually the same day.`);
  out.push('');

  out.push('## Website packages (TTD, one-time)');
  out.push('');
  for (const p of packages) {
    out.push(`- **${p.name}: ${ttd(p.price)}**. ${p.tagline}${full ? '' : ` Includes: ${p.includes.slice(0, 3).join('; ')}.`}`);
    if (full) {
      for (const i of p.includes) out.push(`  - ${i}`);
      if (p.note) out.push(`  - Note: ${p.note}`);
    }
  }
  out.push('');

  out.push('## Monthly care plans (TTD per month)');
  out.push('');
  for (const c of carePlans) out.push(`- **${c.name}: ${ttd(c.ttd)}/month**. ${c.blurb}`);
  out.push('');

  out.push('## Add-on services (TTD)');
  out.push('');
  for (const a of addOns) out.push(`- **${a.name}: ${a.ttd}**. ${dot(full ? a.scope : a.what)}`);
  out.push('');

  out.push('## Work');
  out.push('');
  for (const w of work) {
    const url = w.url ?? w.liveUrl;
    out.push(`- [${w.name}](${url}): ${w.kind}${w.status === 'in-progress' ? ' (in progress)' : ''}. ${w.summary}`);
  }
  out.push('');

  const faqs = readFaqs();
  if (faqs.length) {
    out.push('## Questions people ask');
    out.push('');
    for (const f of faqs) out.push(`- **${f.question}** ${f.answer}`);
    out.push('');
  }

  out.push('## Pages');
  out.push('');
  out.push(`- [Home](${SEO.url}/): who Nico is, recent work, prices and contact, on one page.`);
  out.push(`- [About](${SEO.url}/#about): the story behind ${SEO.name} and ${SEO.studio.name}.`);
  out.push(`- [Work](${SEO.url}/#work): websites, storefronts and dashboards built for clients.`);
  out.push(`- [Services and pricing](${SEO.url}/#services): every package, care plan and add-on with its price.`);
  out.push(`- [Contact](${SEO.url}/#contact): send a project brief, WhatsApp, email or book a call.`);
  out.push(`- [Builds](${SEO.url}${buildsPage.path}): every site Nico has built or designed, each with its own case study.`);
  out.push('');

  out.push(`- [Industries](${SEO.url}${industriesPage.path}): what a website does for each industry Nico focuses on.`);
  out.push(`- [Newsletter](${SEO.url}${newsletterPage.path}): a free weekly email for business owners on AI tools, website and marketing tips, tutorials and new builds.`);
  out.push(`- [Daily reads](${SEO.url}/daily-reads): every daily read, one story each weekday on technology and what it means for the rest of us.`);
  out.push('');

  if (reads.length) {
    out.push('## Daily reads');
    out.push('');
    for (const r of reads) out.push(`- [${r.title}](${SEO.url}/newsletter/${r.slug}): ${r.date.toISOString().slice(0, 10)}. ${dot(r.dek)}`);
    out.push('');
  }

  out.push('## Industries');
  out.push('');
  for (const x of industries) out.push(`- [${x.name}](${SEO.url}${industryPath(x)}): ${dot(x.description)}`);
  out.push('');

  out.push('## Case studies');
  out.push('');
  for (const g of groups) {
    for (const b of builds.filter((x) => x.group === g.id)) {
      out.push(`- [${b.name}](${SEO.url}${buildPath(b)}): ${g.label.toLowerCase().replace(/s$/, '')}, ${b.industry.toLowerCase()}. ${dot(full ? b.description : b.short)}`);
    }
  }
  out.push('');

  out.push('## Optional');
  out.push('');
  out.push(full
    ? `- [Short version](${SEO.url}/llms.txt): the same facts, condensed.`
    : `- [Full details](${SEO.url}/llms-full.txt): everything in every package, with the full scope of each add-on.`);
  out.push(`- [Book a 30-minute project call](${href('Book a 30-minute call')})`);
  out.push(`- [WhatsApp](${href('WhatsApp')})`);
  out.push('');
  return out.join('\n');
}
