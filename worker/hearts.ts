/**
 * Hearts on daily reads.
 *   GET  /api/hearts?slug=<slug>                   -> { ok, count }
 *   POST /api/hearts { slug, visitor, on }         -> adds or removes this browser's heart
 * Stored in the leads database (binding LEADS_DB), table read_hearts (migrations/0002_hearts.sql).
 */
export interface HeartsEnv { LEADS_DB?: D1Database; ASSETS: Fetcher }

const SLUG = /^[a-z0-9-]{1,80}$/;
const VISITOR = /^[a-f0-9-]{36}$/;
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });

let ready = false;
async function table(db: D1Database) {
  if (ready) return;
  await db.prepare("CREATE TABLE IF NOT EXISTS read_hearts (slug TEXT NOT NULL, visitor TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')), PRIMARY KEY (slug, visitor))").run();
  ready = true;
}

export async function handleHearts(request: Request, env: HeartsEnv): Promise<Response> {
  let slug = new URL(request.url).searchParams.get('slug') ?? '';
  let visitor = '', on = false;
  if (request.method === 'POST') {
    try {
      const b = (await request.json()) as { slug?: unknown; visitor?: unknown; on?: unknown };
      slug = String(b.slug ?? ''); visitor = String(b.visitor ?? ''); on = b.on === true;
    } catch { return json({ ok: false, error: 'bad_request' }, 400); }
    if (!VISITOR.test(visitor)) return json({ ok: false, error: 'bad_request' }, 400);
  }
  if (!SLUG.test(slug)) return json({ ok: false, error: 'bad_request' }, 400);

  const db = env.LEADS_DB;
  if (!db) return json({ ok: false, error: 'unavailable' }, 503);
  try {
    await table(db);
    if (visitor && on) {
      // Only real, published reads can collect hearts.
      const page = await env.ASSETS.fetch(new Request(new URL(`/newsletter/${slug}`, request.url)));
      if (!page.ok) return json({ ok: false, error: 'not_found' }, 404);
      await db.prepare('INSERT OR IGNORE INTO read_hearts (slug, visitor) VALUES (?, ?)').bind(slug, visitor).run();
    } else if (visitor) {
      await db.prepare('DELETE FROM read_hearts WHERE slug = ? AND visitor = ?').bind(slug, visitor).run();
    }
    const row = await db.prepare('SELECT COUNT(*) AS n FROM read_hearts WHERE slug = ?').bind(slug).first<{ n: number }>();
    return json({ ok: true, count: row?.n ?? 0 });
  } catch (e) {
    console.error('hearts', e);
    return json({ ok: false, error: 'unavailable' }, 503);
  }
}
