/**
 * Client side of Neikoli's assistant (markup and styles: src/components/Assistant.astro).
 * Sends the conversation to /api/chat and renders the streamed reply.
 */

type Msg = { role: 'user' | 'assistant'; content: string };
type Links = { whatsapp: string; email: string; call15: string; call30: string };
type Handoff = { name?: string; email?: string; project?: string; reason?: string };

const STORE_KEY = 'neikoli-assistant-v1';
const HANDOFF_RE = /<handoff>([\s\S]*?)<\/handoff>/i;
const BOOK_TEST = /<book\s*\/?>/i;

/** Text the visitor should see: control tags removed, half-written tags held back while streaming. */
function visibleText(raw: string): string {
  let t = raw.replace(/<handoff>[\s\S]*?<\/handoff>/gi, '').replace(/<book\s*\/?>/gi, '');
  const open = t.search(/<handoff>/i);
  if (open !== -1) t = t.slice(0, open);
  t = t.replace(/<\/?[a-z]*$/i, '');
  return t.trim();
}

function parseHandoff(raw: string): Handoff | null {
  const m = raw.match(HANDOFF_RE);
  if (!m) return null;
  try { return JSON.parse(m[1]) as Handoff; } catch { return {}; }
}

function load(): Msg[] {
  try { return JSON.parse(sessionStorage.getItem(STORE_KEY) || '[]') as Msg[]; } catch { return []; }
}
function save(history: Msg[]) {
  try { sessionStorage.setItem(STORE_KEY, JSON.stringify(history)); } catch { /* private mode: fine */ }
}

export function initAssistant() {
  const root = document.querySelector<HTMLElement>('[data-assistant]');
  if (!root) return;
  const links = JSON.parse(root.dataset.links || '{}') as Links;
  const launch = root.querySelector<HTMLButtonElement>('[data-asst-launch]')!;
  const panel = root.querySelector<HTMLElement>('[data-asst-panel]')!;
  const log = root.querySelector<HTMLOListElement>('[data-asst-log]')!;
  const starters = root.querySelector<HTMLElement>('[data-asst-starters]')!;
  const form = root.querySelector<HTMLFormElement>('[data-asst-form]')!;
  const input = root.querySelector<HTMLTextAreaElement>('[data-asst-input]')!;
  const send = root.querySelector<HTMLButtonElement>('[data-asst-send]')!;
  const greeting = log.firstElementChild!.cloneNode(true);

  let history = load();
  let busy = false;

  /* ---------- Open / close ---------- */
  const open = () => {
    panel.hidden = false;
    launch.setAttribute('aria-expanded', 'true');
    syncLauncher();
    scrollDown();
    setTimeout(() => input.focus({ preventScroll: true }), 50);
  };
  const close = () => {
    panel.hidden = true;
    launch.setAttribute('aria-expanded', 'false');
    syncLauncher();
    if (!launch.hasAttribute('data-hidden')) launch.focus({ preventScroll: true });
  };
  launch.addEventListener('click', open);
  root.querySelector('[data-asst-close]')!.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) close(); });
  document.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest('[data-open-assistant]');
    if (t) { e.preventDefault(); open(); }
  });

  /* ---------- Launcher visibility ---------- */
  // The hero is pinned while it plays, so watch the section after it instead:
  // the launcher shows once that section has risen into the lower part of the screen.
  // This keeps it off the hero's own Reset and score controls.
  let heroVisible = true;
  const syncLauncher = () => {
    if (!panel.hidden || heroVisible) launch.dataset.hidden = '';
    else delete launch.dataset.hidden;
  };
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  let after: Element | null = hero?.closest('.pin-spacer') ?? hero ?? null;
  do { after = after?.nextElementSibling ?? null; } while (after && /^(SCRIPT|STYLE|TEMPLATE)$/.test(after.tagName));
  const checkHero = () => {
    heroVisible = !!after && after.getBoundingClientRect().top > innerHeight * 0.6;
    syncLauncher();
  };
  let ticking = false;
  addEventListener('scroll', () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; checkHero(); });
  }, { passive: true });
  addEventListener('resize', checkHero);
  checkHero();

  /* ---------- Rendering ---------- */
  const scrollDown = () => { log.scrollTop = log.scrollHeight; };

  const bubble = (role: Msg['role'], text = '') => {
    const li = document.createElement('li');
    li.className = `msg msg--${role === 'user' ? 'user' : 'bot'}`;
    li.textContent = text;
    log.append(li);
    scrollDown();
    return li;
  };

  const button = (label: string, href: string, main = false) => {
    const a = document.createElement('a');
    a.className = `msg__btn${main ? ' msg__btn--main' : ''}`;
    a.textContent = label;
    a.href = href;
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    return a;
  };

  const addActions = (li: HTMLElement, raw: string) => {
    const handoff = parseHandoff(raw);
    const book = BOOK_TEST.test(raw);
    if (!handoff && !book) return;
    const row = document.createElement('div');
    row.className = 'msg__actions';

    if (handoff) {
      const lines = [
        handoff.name && `Name: ${handoff.name}`,
        handoff.email && `Email: ${handoff.email}`,
        handoff.project && `Project: ${handoff.project}`,
        '(Sent from the assistant on neikoli.com)',
      ].filter(Boolean).join('\n');
      const from = handoff.name ? ` from ${handoff.name}` : '';
      const mail = links.email.replace(/^mailto:/, '');
      row.append(button('Email Neikoli these details', `mailto:${mail}?subject=${encodeURIComponent(`Project enquiry${from}`)}&body=${encodeURIComponent(lines)}`, true));
      if (links.whatsapp) row.append(button('Send on WhatsApp', `${links.whatsapp}?text=${encodeURIComponent(`Hi Neikoli, project enquiry${from}.\n${lines}`)}`));
    }
    if (book) {
      if (links.call15) row.append(button('Book a 15-min intro', links.call15, !handoff));
      if (links.call30) row.append(button('Book a 30-min walkthrough', links.call30));
    }
    li.append(row);
  };

  const renderHistory = () => {
    log.replaceChildren(greeting.cloneNode(true));
    for (const m of history) {
      const li = bubble(m.role, m.role === 'user' ? m.content : visibleText(m.content));
      if (m.role === 'assistant') addActions(li, m.content);
    }
    starters.hidden = history.length > 0;
  };

  /* ---------- Sending ---------- */
  const setBusy = (b: boolean) => { busy = b; send.disabled = b; };

  async function ask(text: string) {
    text = text.trim();
    if (!text || busy) return;
    setBusy(true);
    starters.hidden = true;
    history.push({ role: 'user', content: text });
    save(history);
    bubble('user', text);

    const li = bubble('assistant');
    li.classList.add('msg--typing');
    let raw = '';
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });
      if (!res.ok || !res.body) throw new Error(`HTTP ${res.status}`);
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        raw += value;
        const shown = visibleText(raw);
        if (shown) li.classList.remove('msg--typing');
        li.textContent = shown;
        scrollDown();
      }
    } catch (err) {
      console.error('[assistant]', err);
      raw ||= "I can't connect right now. You can reach Neikoli directly on WhatsApp or email in the contact section.";
    }
    li.classList.remove('msg--typing');
    li.textContent = visibleText(raw);
    addActions(li, raw);
    scrollDown();
    history.push({ role: 'assistant', content: raw });
    save(history);
    setBusy(false);
  }

  const autosize = () => { input.style.height = 'auto'; input.style.height = `${input.scrollHeight}px`; };
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const text = input.value;
    input.value = '';
    autosize();
    ask(text);
  });
  // Enter sends, Shift+Enter makes a new line.
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });
  input.addEventListener('input', autosize);

  starters.addEventListener('click', (e) => {
    const chip = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-starter]');
    if (chip) ask(chip.textContent || '');
  });

  root.querySelector('[data-asst-reset]')!.addEventListener('click', () => {
    if (busy) return;
    history = [];
    save(history);
    renderHistory();
    input.focus();
  });

  renderHistory();
}
