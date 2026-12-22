/**
 * POST /api/lead: keeps every enquiry and tells Nico about it.
 *
 * Order of work, so a lead is never lost:
 *   1. Check it is a real person (spam checks below) and the fields make sense.
 *   2. Save it in the private D1 database `neikoli-leads` (binding LEADS_DB).
 *      Only after this succeeds does the visitor see "it's with Nico".
 *   3. Email Nico (binding LEAD_EMAIL, Cloudflare Email Service). If that fails the
 *      lead is still saved, and the failure is written on the row (notify_error).
 *
 * If saving fails the response says so and the page falls back to the visitor's own
 * email app / WhatsApp, exactly as before this endpoint existed.
 *
 * Spam protection (no puzzle for real visitors):
 *   - Origin check: only neikoli.com (and local dev) may post.
 *   - Honeypot: a hidden "website" field people never see; bots fill it.
 *   - Timing: a form sent less than 3 seconds after the page opened is a bot.
 *   - Rate limit: at most 5 enquiries per visitor (hashed IP) per hour.
 *   - Link-stuffed messages are saved with status 'review' and not emailed.
 *
 * Reading leads: Cloudflare dashboard > Storage & databases > D1 > neikoli-leads > Console,
 *   SELECT * FROM leads ORDER BY id DESC;
 */

export interface LeadEnv {
  LEADS_DB?: D1Database;
  LEAD_EMAIL?: SendEmail;
  /** Where lead emails go. Must be a verified destination address in Cloudflare Email Service. */
  LEAD_TO?: string;
  /** Sender on neikoli.com. The domain must be onboarded in Cloudflare Email Service. */
  LEAD_FROM?: string;
}

type Lead = {
  source: 'contact-form' | 'assistant';
  first_name: string;
  email: string;
  company: string | null;
  phone: string | null;
  intents: string[];
  message: string;
};

const DEFAULT_TO = 'neikolidev@gmail.com';
const DEFAULT_FROM = 'leads@neikoli.com';
const MIN_FILL_MS = 3000;
const MAX_PER_HOUR = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function handleLead(request: Request, env: LeadEnv, ctx: ExecutionContext): Promise<Response> {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return reply({ ok: false, error: 'bad_request' }, 400);
  }

  // Honeypot filled: pretend it worked so the bot moves on. No person ever sees this field.
  if (typeof body.website === 'string' && body.website.trim() !== '') return reply({ ok: true, saved: true, notified: true });

  // Sent faster than a person can type: refuse, and the page falls back to email.
  const elapsed = Number(body.elapsed_ms);
  if (body.source !== 'assistant' && (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS)) {
    return reply({ ok: false, error: 'too_fast' }, 400);
  }

  const lead = clean(body);
  if (!lead) return reply({ ok: false, error: 'invalid' }, 422);

  if (!env.LEADS_DB) {
    console.error('lead not saved: LEADS_DB binding missing');
    return reply({ ok: false, error: 'not_configured' }, 503);
  }

  const ip = request.headers.get('CF-Connecting-IP') ?? '';
  const ipHash = ip ? await sha256(`neikoli-leads:${ip}`) : null;

  if (ipHash) {
    const recent = await env.LEADS_DB
      .prepare("SELECT COUNT(*) AS n FROM leads WHERE ip_hash = ?1 AND created_at > strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-1 hour')")
      .bind(ipHash)
      .first<{ n: number }>()
      .catch(() => null);
    if (recent && recent.n >= MAX_PER_HOUR) return reply({ ok: false, error: 'rate_limited' }, 429);
  }

  const looksSpammy = (lead.message.match(/https?:\/\//gi) ?? []).length > 3;
  const country = (request as Request & { cf?: { country?: string } }).cf?.country ?? null;

  let id: number;
  try {
    const row = await env.LEADS_DB
      .prepare(
        `INSERT INTO leads (source, first_name, email, company, phone, intents, message, status, ip_hash, country, user_agent)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11) RETURNING id`,
      )
      .bind(
        lead.source, lead.first_name, lead.email, lead.company, lead.phone, JSON.stringify(lead.intents), lead.message,
        looksSpammy ? 'review' : 'new', ipHash, country, (request.headers.get('User-Agent') ?? '').slice(0, 300),
      )
      .first<{ id: number }>();
    if (!row) throw new Error('insert returned no row');
    id = row.id;
  } catch (err) {
    console.error('lead not saved', err);
    return reply({ ok: false, error: 'save_failed' }, 500);
  }

  // The lead is safe. Now email Nico; the visitor does not wait on a slow mail server for long.
  if (looksSpammy) return reply({ ok: true, saved: true, notified: false, id });
  const sending = notify(env, lead, id);
  const notified = await Promise.race([sending, sleep(4000).then(() => null)]);
  if (notified === null) ctx.waitUntil(sending); // still finishing, let it complete in the background
  return reply({ ok: true, saved: true, notified: notified === true, id });
}

/** Emails Nico and records the outcome on the lead's row. Resolves true when the email was accepted. */
async function notify(env: LeadEnv, lead: Lead, id: number): Promise<boolean> {
  const db = env.LEADS_DB!;
  try {
    if (!env.LEAD_EMAIL) throw new Error('LEAD_EMAIL binding missing');
    const subject = `New enquiry: ${lead.first_name}${lead.company ? `, ${lead.company}` : ''}`;
    const lines = [
      `Name: ${lead.first_name}`,
      lead.company && `Business: ${lead.company}`,
      `Email: ${lead.email}`,
      lead.phone && `WhatsApp: ${lead.phone}`,
      lead.intents.length ? `Looking for: ${lead.intents.join(', ')}` : null,
      `Came from: ${lead.source === 'assistant' ? 'the Assistant' : 'the contact form'}`,
      '',
      lead.message,
      '',
      `Lead #${id}. Press reply to answer ${lead.first_name} directly.`,
    ].filter((l): l is string => typeof l === 'string');
    await env.LEAD_EMAIL.send({
      from: { email: env.LEAD_FROM || DEFAULT_FROM, name: 'neikoli.com' },
      to: env.LEAD_TO || DEFAULT_TO,
      replyTo: { email: lead.email, name: lead.first_name },
      subject,
      text: lines.join('\n'),
    });
    await db.prepare('UPDATE leads SET notified = 1, notify_error = NULL WHERE id = ?1').bind(id).run();
    return true;
  } catch (err) {
    const reason = err instanceof Error ? `${(err as Error & { code?: string }).code ?? ''} ${err.message}`.trim() : String(err);
    console.error('lead saved but email to Nico failed', reason);
    await db.prepare('UPDATE leads SET notify_error = ?2 WHERE id = ?1').bind(id, reason.slice(0, 500)).run().catch(() => {});
    return false;
  }
}

function clean(body: Record<string, unknown>): Lead | null {
  const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
  const first_name = str(body.first_name, 80);
  const email = str(body.email, 200);
  const message = str(body.message, 5000);
  if (!first_name || !message || !EMAIL_RE.test(email)) return null;
  const intents = Array.isArray(body.intents)
    ? body.intents.filter((i): i is string => typeof i === 'string').map((i) => i.slice(0, 60)).slice(0, 10)
    : [];
  return {
    source: body.source === 'assistant' ? 'assistant' : 'contact-form',
    first_name,
    email,
    company: str(body.company, 120) || null,
    phone: str(body.phone, 40) || null,
    intents,
    message,
  };
}

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

function reply(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' },
  });
}
