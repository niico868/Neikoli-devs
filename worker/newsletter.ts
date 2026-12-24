/**
 * POST /api/subscribe: adds a newsletter sign-up to MailerLite.
 *
 * Setup (Cloudflare dashboard > Workers > neikoli-devs > Settings > Variables and Secrets):
 *   MAILERLITE_API_KEY   Secret. MailerLite > Integrations > API > Generate new token.
 *   MAILERLITE_GROUP_ID  Optional plain variable. The id of the "Newsletter" group
 *                        (MailerLite > Subscribers > Groups > open the group: the number in the address).
 * Without the key, sign-ups answer "not_ready" and the page shows the email address instead,
 * so nobody's sign-up is silently lost.
 *
 * Double opt-in (a "please confirm" email) follows the MailerLite account setting:
 * Account settings > Subscribe settings. Recommended on, so only real addresses join.
 */
export interface NewsletterEnv {
  MAILERLITE_API_KEY?: string;
  MAILERLITE_GROUP_ID?: string;
}

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,24}$/;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

export async function handleSubscribe(request: Request, env: NewsletterEnv): Promise<Response> {
  let body: { email?: unknown; name?: unknown; website?: unknown; source?: unknown };
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }
  // Honeypot: a hidden field people never see. Bots fill it; pretend it worked.
  if (typeof body.website === 'string' && body.website.trim()) return json({ ok: true });

  const email = String(body.email ?? '').trim().toLowerCase();
  const name = String(body.name ?? '').trim().slice(0, 80);
  const source = String(body.source ?? 'newsletter-page').replace(/[^a-z0-9-]/gi, '').slice(0, 40);
  if (!EMAIL.test(email)) return json({ ok: false, error: 'bad_email' }, 400);
  if (!env.MAILERLITE_API_KEY) return json({ ok: false, error: 'not_ready' }, 503);

  const payload: Record<string, unknown> = {
    email,
    fields: { ...(name && { name }), signup_source: source },
    ip_address: request.headers.get('CF-Connecting-IP') ?? undefined,
  };
  if (env.MAILERLITE_GROUP_ID) payload.groups = [env.MAILERLITE_GROUP_ID];

  const res = await fetch('https://connect.mailerlite.com/api/subscribers', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.MAILERLITE_API_KEY}`, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  if (res.status === 200 || res.status === 201) return json({ ok: true, existing: res.status === 200 });
  // 422 here usually means the address unsubscribed before; MailerLite won't re-add it silently.
  if (res.status === 422) return json({ ok: false, error: 'rejected' }, 422);
  console.error('mailerlite', res.status, (await res.text()).slice(0, 300));
  return json({ ok: false, error: 'upstream' }, 502);
}
