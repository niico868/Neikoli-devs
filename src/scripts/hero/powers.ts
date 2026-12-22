import { gsap } from 'gsap';
import { scrollToTarget } from '../motion';
import { HERO_CONFIG as CFG } from './config';
import { clients } from '../../data/site';
import type { WordLayout } from './layout';

/**
 * LETTER POWERS
 * A single tap on a letter runs that letter's power (the O keeps its keepy-uppy game,
 * a double tap still opens the letter's card). One power runs at a time; tapping the
 * same letter again, pressing Escape, scrolling or Reset turns it off.
 *
 *   N  Network    the people and brands built for so far grow out of the N
 *   E  Envision   type your business name and watch it built in the same stack style
 *   I  Inspect    the hero turns into a developer's blueprint: boxes, guides, type specs
 *   K  Terminal   a working command line: help, whoami, stack, work, hire...
 *   L  Launch     a deploy runs in front of you and ends with "Live"
 *   I  Inquire    opens the Assistant
 */

export interface PowerHost {
  root: HTMLElement;
  stage: HTMLElement;
  layout(): WordLayout;
  letterEl(i: number): HTMLElement;
  nudge(i: number, px: number): void;
  ripple(): void;
  burst(x: number, y: number, n: number, spread: number): void;
  size(): { W: number; H: number };
}

interface Power { start(): void; stop(): void; }

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', html = '') => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html) n.innerHTML = html;
  return n;
};
const svgEl = (tag: string, attrs: Record<string, string | number>) => {
  const n = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
  return n;
};
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const coarse = () => matchMedia('(pointer: coarse)').matches;

export class Powers {
  private active: { index: number; power: Power } | null = null;
  private powers: Record<number, () => Power>;

  constructor(private host: PowerHost) {
    this.powers = {
      0: () => new Network(host, () => this.stop()),
      1: () => new Envision(host, () => this.stop()),
      2: () => new Inspect(host, () => this.stop()),
      3: () => new Terminal(host, () => this.stop()),
      5: () => new Launch(host, () => this.stop()),
      6: () => new Inquire(host, () => this.stop()),
    };
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.active) this.stop(); });
  }

  get busy() { return !!this.active; }
  has(i: number) { return i in this.powers; }

  toggle(i: number) {
    const same = this.active?.index === i;
    this.stop();
    if (same || !this.powers[i]) return;
    const power = this.powers[i]();
    this.active = { index: i, power };
    this.host.root.classList.add('has-power');
    this.host.root.dataset.power = String(i);
    this.host.letterEl(i).classList.add('is-power');
    this.host.nudge(i, 12);
    power.start();
  }

  stop() {
    const a = this.active;
    if (!a) return;
    this.active = null;
    a.power.stop();
    this.host.root.classList.remove('has-power');
    delete this.host.root.dataset.power;
    this.host.letterEl(a.index).classList.remove('is-power');
  }
}

/* ---------- Shared panel ---------- */

/** A panel that sits just under the word, centred. dark = terminal look. */
function panel(host: PowerHost, cls: string, title: string, dark: boolean, onClose: () => void) {
  const L = host.layout();
  const p = el('div', `power-panel ${dark ? 'power-panel--dark' : ''} ${cls}`);
  p.setAttribute('role', 'dialog');
  p.setAttribute('aria-label', title);
  const top = L.top + L.height + Math.max(18, L.height * 0.22);
  p.style.top = `${top}px`;
  p.style.maxHeight = `${Math.max(220, host.size().H - top - 16)}px`;
  const head = el('div', 'power-panel__head');
  head.append(el('span', 'power-panel__dots', '<i></i><i></i><i></i>'), el('span', 'power-panel__title'));
  head.querySelector('.power-panel__title')!.textContent = title;
  const close = el('button', 'power-panel__close', '✕');
  close.type = 'button';
  close.setAttribute('aria-label', 'Close');
  close.addEventListener('click', onClose);
  head.appendChild(close);
  const body = el('div', 'power-panel__body');
  p.append(head, body);
  host.stage.appendChild(p);
  gsap.fromTo(p, { autoAlpha: 0, y: 14, scale: 0.98 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.45, ease: 'power3.out' });
  return { p, body };
}

function closePanel(p: HTMLElement | null) {
  if (!p) return;
  gsap.to(p, { autoAlpha: 0, y: 10, duration: 0.25, ease: 'power2.in', onComplete: () => p.remove() });
}

/* ---------- N: Network ---------- */

class Network implements Power {
  private layer: HTMLElement | null = null;
  constructor(private host: PowerHost, private done: () => void) {}

  start() {
    const { W } = this.host.size();
    const L = this.host.layout();
    const n0 = L.letters[0];
    const ox = n0.homeX, oy = L.top + 4;
    const layer = el('div', 'power-net');
    layer.setAttribute('role', 'group');
    layer.setAttribute('aria-label', 'Network: brands built with so far');
    const svg = svgEl('svg', { class: 'power-net__lines', width: '100%', height: '100%' });
    layer.appendChild(svg);
    const cap = el('p', 'power-net__cap');
    cap.innerHTML = `<b>N</b> · Network. ${CFG.powers.network.caption}`;
    layer.appendChild(cap);
    cap.style.left = `${L.left}px`;
    cap.style.top = `${L.top + L.height + 18}px`;

    const list = clients;
    const phone = W < 700;
    const top = Math.max(phone ? 84 : 96, L.top - (phone ? 250 : 270));
    const span = L.top - 40 - top;
    list.forEach((c, i) => {
      const t = list.length === 1 ? 0.5 : i / (list.length - 1);
      const x = phone ? (i % 2 ? W * 0.68 : W * 0.3) : L.left + L.width * (0.12 + 0.76 * t);
      const y = phone ? top + (span * i) / Math.max(1, list.length - 1) : top + span * (0.15 + 0.6 * (1 - Math.sin(Math.PI * t)));
      const path = svgEl('path', {
        d: `M${ox},${oy} Q${ox + (x - ox) * 0.2},${y} ${x},${y}`,
        fill: 'none', class: 'power-net__line', pathLength: 1,
      });
      svg.appendChild(path);
      gsap.fromTo(path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.7, delay: 0.08 * i, ease: 'power2.out' });

      const node = el('button', 'power-net__node');
      node.type = 'button';
      const img = el('img') as HTMLImageElement;
      img.src = c.logo; img.alt = ''; img.width = 34; img.height = 34; img.decoding = 'async';
      const label = el('span', 'power-net__name');
      label.textContent = c.name;
      node.append(img, label);
      node.title = c.descriptor;
      node.setAttribute('aria-label', `${c.name}. ${c.descriptor} Opens the clients section.`);
      node.style.top = `${y}px`;
      node.addEventListener('click', () => { this.done(); scrollToTarget('#clients'); });
      layer.appendChild(node);
      this.host.stage.appendChild(layer); // measure in place
      const half = node.offsetWidth / 2;
      const nx = Math.min(W - half - 10, Math.max(half + 10, x));
      node.style.left = `${nx}px`;
      path.setAttribute('d', `M${ox},${oy} Q${ox + (nx - ox) * 0.2},${y} ${nx},${y}`);
      gsap.fromTo(node, { x: ox - nx, y: oy - y, scale: 0.2, autoAlpha: 0 },
        { x: 0, y: 0, scale: 1, autoAlpha: 1, duration: 0.8, delay: 0.1 + 0.08 * i, ease: 'expo.out' });
    });
    gsap.fromTo(cap, { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.4 });
    this.host.stage.appendChild(layer);
    this.layer = layer;
  }

  stop() {
    const layer = this.layer;
    if (!layer) return;
    this.layer = null;
    const L = this.host.layout();
    const ox = L.letters[0].homeX, oy = L.top;
    layer.querySelectorAll<HTMLElement>('.power-net__node').forEach((n) => {
      gsap.to(n, { x: ox - parseFloat(n.style.left), y: oy - parseFloat(n.style.top), scale: 0.2, autoAlpha: 0, duration: 0.35, ease: 'power2.in' });
    });
    gsap.to(layer.querySelectorAll('.power-net__line, .power-net__cap'), { autoAlpha: 0, duration: 0.3 });
    setTimeout(() => layer.remove(), 420);
  }
}

/* ---------- E: Envision ---------- */

class Envision implements Power {
  private p: HTMLElement | null = null;
  constructor(private host: PowerHost, private done: () => void) {}

  start() {
    const C = CFG.powers.envision;
    const { p, body } = panel(this.host, 'power-env', 'E · Envision', false, this.done);
    this.p = p;
    body.innerHTML = `
      <label class="power-env__label" for="power-env-input">${C.label}</label>
      <input id="power-env-input" class="power-env__input" maxlength="22" autocomplete="off" spellcheck="false" placeholder="${C.placeholder}" />
      <div class="power-env__stage" aria-live="polite"><div class="power-env__word display"></div></div>
      <div class="power-env__foot"><span class="power-env__note">${C.note}</span><a class="power-env__cta" href="#contact">${C.cta}</a></div>`;
    const input = body.querySelector<HTMLInputElement>('input')!;
    const word = body.querySelector<HTMLElement>('.power-env__word')!;
    const stage = body.querySelector<HTMLElement>('.power-env__stage')!;
    const N = 4;
    const ghost = el('span', 'power-env__ghost');
    const bands = Array.from({ length: N }, (_, i) => {
      const b = el('span', 'power-env__band');
      b.style.clipPath = `inset(${(i * 100) / N}% 0 ${100 - ((i + 1) * 100) / N - (i < N - 1 ? 0.6 : 0)}% 0)`;
      return b;
    });
    word.append(ghost, ...bands);

    const render = (kick: boolean) => {
      const text = (input.value.trim() || C.sample).toUpperCase();
      ghost.textContent = text;
      bands.forEach((b) => { b.textContent = text; });
      // Fit the word to the panel.
      word.style.fontSize = '64px';
      const fit = Math.min(64, (stage.clientWidth / Math.max(1, word.scrollWidth)) * 64 * 0.96);
      word.style.fontSize = `${Math.max(16, fit)}px`;
      if (!kick) return;
      gsap.killTweensOf(bands);
      bands.forEach((b, i) => {
        gsap.fromTo(b, { x: (i % 2 ? 1 : -1) * gsap.utils.random(10, 26) },
          { x: 0, duration: 0.7, delay: (N - 1 - i) * 0.05, ease: 'power3.out' });
      });
      gsap.fromTo(ghost, { opacity: 0.9 }, { opacity: 0, duration: 0.7, ease: 'power2.out' });
    };
    input.addEventListener('input', () => render(true));
    body.querySelector('.power-env__cta')!.addEventListener('click', (e) => {
      e.preventDefault();
      const company = document.querySelector<HTMLInputElement>('#contact input[name="company"]');
      if (company && input.value.trim()) company.value = input.value.trim();
      this.done();
      scrollToTarget('#contact');
    });
    requestAnimationFrame(() => { render(true); if (!coarse()) input.focus({ preventScroll: true }); });
  }

  stop() { closePanel(this.p); this.p = null; }
}

/* ---------- I: Inspect ---------- */

class Inspect implements Power {
  private layer: HTMLElement | null = null;
  constructor(private host: PowerHost, private done: () => void) {}

  start() {
    const L = this.host.layout();
    const { W, H } = this.host.size();
    const layer = el('div', 'power-inspect');
    layer.setAttribute('aria-hidden', 'true');
    const px = (n: number) => `${Math.round(n)}`;
    const add = (cls: string, css: Partial<CSSStyleDeclaration>, text = '') => {
      const n = el('div', cls);
      Object.assign(n.style, css);
      if (text) { const l = el('span', 'power-inspect__l'); l.textContent = text; n.appendChild(l); }
      layer.appendChild(n);
      return n;
    };

    add('power-inspect__grid', {});
    // Guides: cap line, baseline, word centre.
    const capY = L.top, baseY = L.top + L.height;
    add('power-inspect__hline', { top: `${capY}px` }, `cap height · ${px(L.height)}px`);
    add('power-inspect__hline power-inspect__hline--base', { top: `${baseY}px` }, 'baseline');
    add('power-inspect__vline', { left: `${L.left + L.width / 2}px` }, 'centre');
    // A box and width for every letter.
    L.letters.forEach((b) => {
      add('power-inspect__box', { left: `${b.homeX - b.w / 2}px`, top: `${L.top}px`, width: `${b.w}px`, height: `${b.h}px` }, px(b.w));
    });
    // Margins either side of the word.
    add('power-inspect__span', { left: '0px', width: `${L.left}px`, top: `${L.top + L.height / 2}px` }, `${px(L.left)}`);
    add('power-inspect__span', { left: `${L.left + L.width}px`, width: `${W - L.left - L.width}px`, top: `${L.top + L.height / 2}px` }, `${px(W - L.left - L.width)}`);

    // Spec sheet.
    // The first family in the stack that is actually loaded (Akira is listed first but not installed yet).
    const loaded = new Set([...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.family.replace(/["']/g, '')));
    const fam = (L.metrics.family.split(',').map((f) => f.trim().replace(/["']/g, '')).find((f) => loaded.has(f)) ?? 'Archivo').replace(' Variable', '');
    const css = getComputedStyle(document.documentElement);
    const sw = (v: string) => css.getPropertyValue(v).trim();
    const spec = add('power-inspect__spec', {});
    spec.innerHTML = `
      <p class="power-inspect__h">I · Inspect</p>
      <dl>
        <dt>Display</dt><dd>${fam} ${L.metrics.weight} · ${px(L.fontSize)}px</dd>
        <dt>Body</dt><dd>Satoshi · 16–18px</dd>
        <dt>Word</dt><dd>${px(L.width)} × ${px(L.height)} · ${Math.round((L.width / W) * 100)}% of width</dd>
        <dt>Stack</dt><dd>7 letters × ${CFG.stack.layers} layers</dd>
        <dt>Viewport</dt><dd>${px(W)} × ${px(H)}</dd>
      </dl>
      <div class="power-inspect__swatches">
        ${['--paper', '--ink', '--accent'].map((v) => `<span><i style="background:var(${v})"></i>${sw(v)}</span>`).join('')}
      </div>`;
    spec.style.top = `${baseY + Math.max(22, L.height * 0.25)}px`;

    this.host.stage.appendChild(layer);
    this.layer = layer;
    gsap.fromTo(layer.querySelector('.power-inspect__grid'), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5 });
    gsap.fromTo(layer.querySelectorAll('.power-inspect__hline, .power-inspect__span'), { scaleX: 0 }, { scaleX: 1, duration: 0.6, ease: 'expo.out', stagger: 0.06 });
    gsap.fromTo(layer.querySelector('.power-inspect__vline'), { scaleY: 0 }, { scaleY: 1, duration: 0.6, ease: 'expo.out' });
    gsap.fromTo(layer.querySelectorAll('.power-inspect__box'), { autoAlpha: 0, scale: 1.06 }, { autoAlpha: 1, scale: 1, duration: 0.4, stagger: 0.05, delay: 0.15 });
    gsap.fromTo(spec, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5, delay: 0.3 });
    for (let i = 0; i < L.letters.length; i++) setTimeout(() => this.host.nudge(i, 5), 150 + i * 50);
  }

  stop() {
    const layer = this.layer;
    if (!layer) return;
    this.layer = null;
    gsap.to(layer, { autoAlpha: 0, duration: 0.3, onComplete: () => layer.remove() });
  }
}

/* ---------- K: Terminal ---------- */

class Terminal implements Power {
  private p: HTMLElement | null = null;
  private history: string[] = [];
  private hIndex = 0;
  constructor(private host: PowerHost, private done: () => void) {}

  start() {
    const { p, body } = panel(this.host, 'power-term', 'K · visitor@neikoli: ~', true, this.done);
    this.p = p;
    body.innerHTML = `<ol class="power-term__log" data-lenis-prevent></ol>
      <form class="power-term__line"><label for="power-term-input">$</label><input id="power-term-input" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Type a command" /></form>`;
    const log = body.querySelector<HTMLOListElement>('ol')!;
    const form = body.querySelector('form')!;
    const input = body.querySelector<HTMLInputElement>('input')!;
    const print = (text: string, cls = '') => {
      const li = el('li', cls);
      li.textContent = text;
      log.appendChild(li);
      log.scrollTop = log.scrollHeight;
    };
    const T = CFG.powers.terminal;
    print(T.boot[0], 'is-dim');
    print(T.boot[1]);

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = input.value.trim();
      input.value = '';
      if (!raw) return;
      this.history.push(raw); this.hIndex = this.history.length;
      print(`$ ${raw}`, 'is-cmd');
      this.run(raw, print, log);
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp' && this.hIndex > 0) { this.hIndex--; input.value = this.history[this.hIndex]; e.preventDefault(); }
      if (e.key === 'ArrowDown') { this.hIndex = Math.min(this.history.length, this.hIndex + 1); input.value = this.history[this.hIndex] ?? ''; e.preventDefault(); }
    });
    p.addEventListener('pointerdown', (e) => { if (!(e.target as HTMLElement).closest('button')) setTimeout(() => input.focus({ preventScroll: true })); });
    if (!coarse()) requestAnimationFrame(() => input.focus({ preventScroll: true }));
  }

  private run(raw: string, print: (t: string, c?: string) => void, log: HTMLElement) {
    const [cmd, ...args] = raw.toLowerCase().split(/\s+/);
    const T = CFG.powers.terminal;
    const go = (target: string, msg: string) => { print(msg, 'is-ok'); setTimeout(() => { this.done(); scrollToTarget(target); }, 450); };
    const routes: Record<string, string> = { about: '#about', work: '#work', clients: '#clients', services: '#services', contact: '#contact', lab: '#smugglers-paradise' };
    switch (cmd) {
      case 'help':
        T.help.forEach((l) => print(l));
        break;
      case 'whoami':
        T.whoami.forEach((l) => print(l));
        break;
      case 'stack':
        T.stack.forEach((l) => print(l));
        break;
      case 'ls':
        print(Object.keys(routes).map((r) => `${r}/`).join('   '));
        break;
      case 'cd': case 'open': {
        const to = (args[0] ?? '').replace(/[/.~]/g, '');
        if (routes[to]) go(routes[to], `→ opening ${to}`);
        else print(`cd: no such section: ${args[0] ?? ''}. Try ls.`, 'is-err');
        break;
      }
      case 'hire': case 'quote': case 'ask':
        print('→ starting a conversation with the Assistant', 'is-ok');
        setTimeout(() => { this.done(); openAssistant(); }, 450);
        break;
      case 'book':
        print('→ opening the booking page in a new tab', 'is-ok');
        window.open(T.bookUrl, '_blank', 'noopener');
        break;
      case 'date':
        print(new Date().toString());
        break;
      case 'echo':
        print(raw.slice(5));
        break;
      case 'sudo':
        print('Nice try. Permission is earned on a call.', 'is-err');
        break;
      case 'clear':
        log.innerHTML = '';
        break;
      case 'exit': case 'quit':
        this.done();
        break;
      default:
        if (routes[cmd]) go(routes[cmd], `→ opening ${cmd}`);
        else print(`command not found: ${cmd}. Type help.`, 'is-err');
    }
  }

  stop() { closePanel(this.p); this.p = null; }
}

/* ---------- L: Launch ---------- */

class Launch implements Power {
  private p: HTMLElement | null = null;
  private alive = true;
  constructor(private host: PowerHost, private done: () => void) {}

  start() {
    const { p, body } = panel(this.host, 'power-launch', 'L · deploy neikoli.com', true, this.done);
    this.p = p;
    body.innerHTML = `<div class="power-launch__bar"><i></i></div><ol class="power-launch__log"></ol>`;
    this.run(body.querySelector('ol')!, body.querySelector<HTMLElement>('.power-launch__bar i')!, body);
  }

  private async run(log: HTMLElement, bar: HTMLElement, body: HTMLElement) {
    const steps = CFG.powers.launch.steps;
    const lIndex = 5;
    for (let i = 0; i < steps.length; i++) {
      if (!this.alive) return;
      const li = el('li');
      li.innerHTML = `<span class="power-launch__spin" aria-hidden="true"></span><span></span><span class="power-launch__t"></span>`;
      li.children[1].textContent = steps[i];
      log.appendChild(li);
      const ms = 380 + Math.random() * 520;
      gsap.to(bar, { scaleX: (i + 1) / steps.length, duration: ms / 1000, ease: 'power1.inOut' });
      this.host.nudge(lIndex, 6 + i * 2);
      await wait(ms);
      if (!this.alive) return;
      li.classList.add('is-done');
      li.querySelector('.power-launch__t')!.textContent = `${(ms / 1000).toFixed(1)}s`;
    }
    const live = el('li', 'is-live');
    live.innerHTML = `<span class="power-launch__dot" aria-hidden="true"></span>${CFG.powers.launch.live}`;
    log.appendChild(live);
    const L = this.host.layout();
    const b = L.letters[lIndex];
    this.host.burst(b.homeX, L.top + L.height / 2, this.host.size().W < 700 ? 40 : 70, b.w * 1.6);
    this.host.ripple();
    const cta = el('a', 'power-launch__cta');
    cta.href = '#contact';
    cta.textContent = CFG.powers.launch.cta;
    cta.addEventListener('click', (e) => { e.preventDefault(); this.done(); scrollToTarget('#contact'); });
    body.appendChild(cta);
    gsap.fromTo([live, cta], { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.1 });
  }

  stop() { this.alive = false; closePanel(this.p); this.p = null; }
}

/* ---------- Last I: Inquire ---------- */

function openAssistant() {
  document.querySelector<HTMLButtonElement>('[data-asst-launch]')?.click();
}

class Inquire implements Power {
  constructor(private host: PowerHost, private done: () => void) {}
  start() {
    this.host.ripple();
    // Let the ripple read, then hand over to the Assistant. The power ends straight away.
    setTimeout(() => { openAssistant(); this.done(); }, 260);
  }
  stop() { /* nothing stays on screen */ }
}
