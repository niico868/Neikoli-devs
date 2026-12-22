// @ts-check
import { defineConfig } from 'astro/config';

// Static output for Phase 1. Cloudflare adapter + SSR routes (/dashboard, API)
// get added in Phase 2–4 with @astrojs/cloudflare.
export default defineConfig({
  site: 'https://neikoli.com',
  output: 'static',
  build: {
    // One-page site: put the CSS inside the HTML so the first paint doesn't wait for
    // an extra file. Lighthouse measured ~0.6 s faster first paint on a phone.
    inlineStylesheets: 'always',
  },
});
