/** Published daily reads, newest first. Drafts never leave this file. */
import { getCollection } from 'astro:content';

export const getReads = async () =>
  (await getCollection('reads', ({ data }) => !data.draft)).sort((a, b) => +b.data.date - +a.data.date);

export const readPath = (slug: string) => `/newsletter/${slug}`;

export const longDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
