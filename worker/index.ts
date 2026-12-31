/**
 * neikoli.com Worker.
 * Serves the static Astro build (ASSETS) and two API routes:
 *   POST /api/chat  ->  Neikoli's assistant, streamed back as plain text.
 *   POST /api/lead  ->  saves a contact-form enquiry and emails Nico (see leads.ts).
 *   GET/POST /api/hearts -> hearts on daily reads (see hearts.ts).
 *   POST /api/subscribe -> adds a newsletter sign-up to MailerLite (see newsletter.ts).
 *
 * Which AI answers:
 *   - If the ANTHROPIC_API_KEY secret is set, Claude Haiku answers (best quality).
 *   - Otherwise Cloudflare Workers AI answers (no key needed, free daily allowance).
 * To switch to Claude: Cloudflare dashboard > Workers > neikoli-devs > Settings >
 * Variables and Secrets > add a Secret named ANTHROPIC_API_KEY. No code change.
 */
import Anthropic from '@anthropic-ai/sdk';
import { SYSTEM_PROMPT } from './knowledge';
import { handleLead, type LeadEnv } from './leads';
import { handleHearts } from './hearts';
import { handleSubscribe, type NewsletterEnv } from './newsletter';

interface Env extends LeadEnv, NewsletterEnv {
  ASSETS: Fetcher;
  AI: Ai;
  ANTHROPIC_API_KEY?: string;
}

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const CLAUDE_MODEL = 'claude-haiku-5-5';
const WORKERS_AI_MODEL = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';
const MAX_TURNS = 24;          // only the most recent messages are sent
const MAX_CHARS = 1200;        // per visitor message
const MAX_OUTPUT_TOKENS = 700; // replies are meant to be short

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === '/api/lead') {
      if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
      const origin = request.headers.get('Origin');
      if (!origin || !isAllowedOrigin(origin, request.url)) return json({ ok: false, error: 'not_allowed' }, 403);
      return handleLead(request, env, ctx);
    }
    if (url.pathname === '/api/subscribe') {
      if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
      const origin = request.headers.get('Origin');
      if (!origin || !isAllowedOrigin(origin, request.url)) return json({ ok: false, error: 'not_allowed' }, 403);
      return handleSubscribe(request, env);
    }
    if (url.pathname === '/api/hearts') {
      if (request.method === 'POST') {
        const origin = request.headers.get('Origin');
        if (!origin || !isAllowedOrigin(origin, request.url)) return json({ ok: false, error: 'not_allowed' }, 403);
      } else if (request.method !== 'GET') return json({ error: 'Use GET or POST.' }, 405);
      return handleHearts(request, env);
    }
    if (url.pathname === '/api/chat') {
      if (request.method !== 'POST') return json({ error: 'Use POST.' }, 405);
      return handleChat(request, env);
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;

async function handleChat(request: Request, env: Env): Promise<Response> {
  // Only accept calls from the site itself (or local dev).
  const origin = request.headers.get('Origin');
  if (origin && !isAllowedOrigin(origin, request.url)) return json({ error: 'Not allowed.' }, 403);

  let messages: ChatMessage[];
  try {
    const body = (await request.json()) as { messages?: unknown };
    messages = sanitize(body.messages);
  } catch {
    return json({ error: 'Bad request.' }, 400);
  }
  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return json({ error: 'Send at least one visitor message.' }, 400);
  }

  const { readable, writable } = new TransformStream<Uint8Array, Uint8Array>();
  const writer = writable.getWriter();
  const enc = new TextEncoder();
  const write = (t: string) => writer.write(enc.encode(t));

  const run = env.ANTHROPIC_API_KEY
    ? streamClaude(env.ANTHROPIC_API_KEY, messages, write)
    : streamWorkersAI(env.AI, messages, write);

  // Stream in the background; the response starts right away.
  run
    .catch(async (err) => {
      console.error('chat failed', err);
      await write("\n\nSorry, I couldn't answer that just now. You can reach Nico directly on WhatsApp or email below.");
    })
    .finally(() => writer.close());

  return new Response(readable, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Assistant-Engine': env.ANTHROPIC_API_KEY ? 'claude' : 'workers-ai',
    },
  });
}

async function streamClaude(apiKey: string, messages: ChatMessage[], write: (t: string) => Promise<void>) {
  const client = new Anthropic({ apiKey });
  const stream = client.messages.stream({
    model: CLAUDE_MODEL,
    max_tokens: MAX_OUTPUT_TOKENS,
    output_config: { effort: 'low' }, // quick, conversational replies
    cache_control: { type: 'ephemeral' }, // the long system prompt is reused every turn
    system: SYSTEM_PROMPT,
    messages,
  });
  for await (const event of stream) {
    if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
      await write(event.delta.text);
    }
  }
  const final = await stream.finalMessage();
  if (final.stop_reason === 'refusal') {
    await write("I can't help with that one, but Nico can. Reach out on WhatsApp or email below.");
  }
}

async function streamWorkersAI(ai: Ai, messages: ChatMessage[], write: (t: string) => Promise<void>) {
  const result = (await ai.run(WORKERS_AI_MODEL as any, {
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...messages],
    max_tokens: MAX_OUTPUT_TOKENS,
    stream: true,
  })) as ReadableStream<Uint8Array>;

  // Workers AI streams server-sent events: lines of `data: {"response":"..."}`.
  const reader = result.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += value;
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';
    for (const line of lines) {
      const data = line.replace(/^data:\s*/, '').trim();
      if (!data || data === '[DONE]') continue;
      try {
        const piece = (JSON.parse(data) as { response?: string }).response;
        if (piece) await write(piece);
      } catch {
        /* partial line, ignore */
      }
    }
  }
}

function sanitize(input: unknown): ChatMessage[] {
  if (!Array.isArray(input)) throw new Error('messages must be an array');
  const clean = input
    .filter((m): m is ChatMessage =>
      !!m && typeof m === 'object' &&
      ((m as ChatMessage).role === 'user' || (m as ChatMessage).role === 'assistant') &&
      typeof (m as ChatMessage).content === 'string' && (m as ChatMessage).content.trim() !== '')
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }))
    .slice(-MAX_TURNS);
  // The API needs the conversation to start with the visitor.
  while (clean.length && clean[0].role !== 'user') clean.shift();
  return clean;
}

function isAllowedOrigin(origin: string, requestUrl: string): boolean {
  try {
    const o = new URL(origin);
    if (o.host === new URL(requestUrl).host) return true;
    return ['neikoli.com', 'www.neikoli.com', 'localhost', '127.0.0.1'].includes(o.hostname) || o.hostname.endsWith('.workers.dev');
  } catch {
    return false;
  }
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
}
