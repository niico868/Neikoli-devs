// @ts-check
import { defineConfig } from 'astro/config';

// Static output for Phase 1. Cloudflare adapter + SSR routes (/dashboard, API)
// get added in Phase 2–4 with @astrojs/cloudflare.
export default defineConfig({
  site: 'https://neikoli.com',
  output: 'static',
  // Clean addresses with no trailing slash: /builds, /builds/the-home-store.
  // 'file' writes builds.html, which Cloudflare serves at /builds (auto-trailing-slash),
  // so the canonical, the sitemap and the real address all match.
  trailingSlash: 'never',
  build: {
    format: 'file',
    // One-page site: put the CSS inside the HTML so the first paint doesn't wait for
    // an extra file. Lighthouse measured ~0.6 s faster first paint on a phone.
    inlineStylesheets: 'always',
  },
});
