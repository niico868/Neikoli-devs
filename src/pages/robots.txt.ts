/**
 * robots.txt: tells crawlers what they may read.
 * Everything public is open to search engines AND to AI assistants, on purpose:
 * when someone asks ChatGPT, Claude, Gemini or Perplexity "who builds websites in Trinidad?",
 * those tools can only recommend Neikoli if they're allowed to read the site.
 *
 * Cloudflare can add its own lines on top of this file (Security > Settings >
 * "AI Crawler and Agent access policies"). Keep Search and Agents set to Allow there.
 */
import type { APIRoute } from 'astro';
import { SEO } from '../data/seo';

/**
 * "yes" lets AI companies learn about Neikoli from the site when they train new models,
 * so future versions of ChatGPT, Claude and Gemini know the brand without searching.
 * Set to "no" to allow AI search answers but opt out of training.
 */
const AI_TRAIN: 'yes' | 'no' = 'yes';

export const GET: APIRoute = () => {
  const body = [
    '# neikoli.com: open to search engines and AI assistants.',
    '',
    '# One rule for everyone: Googlebot, Bingbot, and AI crawlers such as OAI-SearchBot,',
    '# ChatGPT-User, Claude-SearchBot, Claude-User, PerplexityBot and Google-Extended.',
    'User-agent: *',
    `Content-Signal: search=yes, ai-input=yes, ai-train=${AI_TRAIN}`,
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${SEO.url}/sitemap.xml`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
