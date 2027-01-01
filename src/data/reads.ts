/** Published daily reads, newest first. Drafts never leave this file. */
import { getCollection } from 'astro:content';

export const getReads = async () =>
  (await getCollection('reads', ({ data }) => !data.draft)).sort((a, b) => +b.data.date - +a.data.date);

export const readPath = (slug: string) => `/newsletter/${slug}`;

/** "7:07 am" when the read records when it went out (postedAt), otherwise nothing. */
export const postedTime = (r: { postedAt?: string }) =>
  r.postedAt ? new Date(r.postedAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Port_of_Spain' }).toLowerCase() : '';

export const longDate = (d: Date) =>
  d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
