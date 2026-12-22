/**
 * Tells Bing (and through it ChatGPT search and Copilot), Yandex and other IndexNow engines
 * that neikoli.com has changed, so they re-read it within hours instead of weeks.
 * Run after a deploy that changes content:  npm run indexnow
 */
import { readFileSync } from 'node:fs';

const seo = readFileSync(new URL('../src/data/seo.ts', import.meta.url), 'utf8');
const key = seo.match(/indexNowKey:\s*'([a-f0-9]+)'/)?.[1];
const host = 'neikoli.com';
if (!key) throw new Error('indexNowKey not found in src/data/seo.ts');

const sitemap = await (await fetch(`https://${host}/sitemap.xml`)).text();
const urlList = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
for (const extra of ['/llms.txt', '/llms-full.txt']) urlList.push(`https://${host}${extra}`);

const res = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${key}.txt`, urlList }),
});
console.log(`IndexNow: ${res.status} ${res.statusText} for ${urlList.length} URL(s)`);
if (res.status >= 400) process.exit(1);
