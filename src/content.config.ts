/**
 * DAILY READS: one Markdown file per article in src/content/reads, named <date>-<slug>.md.
 * They show on /newsletter and each gets its own page at /newsletter/<slug>.
 * `draft: true` keeps an article off the site, the sitemap and search.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const reads = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/reads' }),
  schema: z.object({
    slug: z.string().regex(/^[a-z0-9-]+$/),
    title: z.string().min(20).max(100),
    seoTitle: z.string().min(30).max(60),
    description: z.string().min(120).max(160),
    dek: z.string().max(300),
    date: z.coerce.date(),
    topic: z.enum(['AI', 'Space', 'Robotics', 'Gaming', 'Internet culture', 'Business', 'Science', 'Gadgets']),
    minutes: z.number().int().min(1).max(12),
    image: z.string().startsWith('/images/reads/'),
    shareImage: z.string().startsWith('/images/reads/'),
    imageAlt: z.string().min(20),
    /** Optional detailed 5:4 story picture (1600x1280), shown at the top of the article instead of `image`. */
    collage: z.string().startsWith('/images/reads/').optional(),
    collageAlt: z.string().min(20).optional(),
    /**
     * 5 to 8 search tags, lowercase, specific to this read (e.g. 'pagefind', 'wall printer',
     * 'ai receptionist'). No generic words like 'technology'. Used by search on /daily-reads.
     */
    tags: z.array(z.string().regex(/^[a-z0-9][a-z0-9 .+-]*$/)).min(5).max(8).optional(),
    /** When it went live, with the Trinidad offset, e.g. '2026-12-29T14:03:00-04:00'. Shown beside the date. Never guess. */
    postedAt: z.string().regex(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d-04:00$/).optional(),
    /** 'owner' when Neikoli picked or approved it, 'agent' when nobody was there. Never guess. */
    chosenBy: z.enum(['owner', 'agent']),
    score: z.number().min(0).max(10),
    sources: z.array(z.object({ name: z.string(), url: z.string().url() })).min(2),
    draft: z.boolean().default(true),
  }),
});

export const collections = { reads };
