/**
 * Renders the brand images from HTML/SVG with the browser that ships with Playwright:
 *   public/images/og/default.jpg        social share card, 1200 x 630, kept under 300 KB
 *   public/images/brand/neikoli-logo-512.png   logo for Google's structured data
 *   public/apple-touch-icon.png, favicon-32.png, icon-192.png, icon-512.png
 * Run: npm run og   (needs Playwright: npx playwright install chromium, if not already present)
 */
import { createRequire } from 'node:module';
import { readFileSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dirname, resolve } from 'node:path';

// Uses a local or global Playwright install (set NODE_PATH to the global modules folder for the latter).
const { chromium } = createRequire(import.meta.url)('playwright');
const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const out = (p) => resolve(root, p);
const browser = await chromium.launch();

// 1. Social card
const card = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
await card.goto(pathToFileURL(resolve(root, 'scripts/brand/og-card.html')).href);
await card.evaluate(() => document.fonts.ready);
let quality = 90;
for (;;) {
  await card.screenshot({ path: out('public/images/og/default.jpg'), type: 'jpeg', quality });
  if (statSync(out('public/images/og/default.jpg')).size <= 300_000 || quality <= 50) break;
  quality -= 10; // WhatsApp drops previews over ~300 KB.
}

// 2. Icons from the favicon, on a solid background (iOS and Android don't like transparency).
const svg = readFileSync(out('public/favicon.svg'), 'utf8');
const icons = [
  ['public/images/brand/neikoli-logo-512.png', 512, 0],
  ['public/icon-512.png', 512, 0],
  ['public/icon-192.png', 192, 0],
  ['public/apple-touch-icon.png', 180, 0],
  ['public/favicon-32.png', 32, 0],
];
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const [file, size] of icons) {
  await page.setViewportSize({ width: size, height: size });
  await page.setContent(`<style>html,body{margin:0;background:#111}svg{display:block;width:${size}px;height:${size}px}</style>${svg.replace('rx="10"', 'rx="0"')}`);
  await page.screenshot({ path: out(file), type: 'png' });
}
await browser.close();
console.log('Brand images written. Card size:', statSync(out('public/images/og/default.jpg')).size, 'bytes, quality', quality);
