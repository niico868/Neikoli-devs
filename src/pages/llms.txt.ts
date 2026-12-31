import type { APIRoute } from 'astro';
import { buildLlms } from '../data/llms';
import { getReads } from '../data/reads';

export const GET: APIRoute = async () => {
  const reads = (await getReads()).map(({ data }) => data);
  return new Response(buildLlms(false, reads), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
