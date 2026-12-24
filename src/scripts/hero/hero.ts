import Matter from 'matter-js';
import { gsap, ScrollTrigger, prefersReducedMotion, scrollToTarget } from '../motion';
import { HERO_CONFIG as CFG } from './config';
import { ensureFonts, layoutWord, measureAdvances, sampleGlyph, type WordLayout } from './layout';
import { Fx } from './fx';
import { RevealCard } from './reveal';
import { KeepyUppy } from './keepy';
import { Powers } from './powers';

const { Engine, Bodies, Body, Composite, Constraint, Events, Sleeping } = Matter;
const STEP = 1000 / 60;
const TAU = Math.PI * 2;
/** Letters and typed characters. The keepy-uppy ball passes in front of these. */
export const LETTER_CATEGORY = 0x0002;

type State = 'home' | 'loose' | 'returning';

interface Item {
  el: HTMLElement;
  glyph: HTMLElement;
  body: Matter.Body;
  w: number; h: number;
  index: number;            // letter index, or -1 for typed characters
  homeX: number; homeY: number;
  state: State;
  tween: gsap.core.Tween | null;
  lean: { x: number; y: number; r: number; tx: number; ty: number; tr: number };
  squash: number;
  last: string;             // last transform written, to skip identical writes
  layers: Layer[];          // horizontal bands of the letter (empty for typed characters)
  ghost: HTMLElement | null; // accent copy of the letter that shows through when the layers shear apart
  ghostOp: number;
  holoOp: number;
  split: boolean;           // true while the layers are drawn apart (otherwise the solid copy shows)
}

/** One horizontal band of a letter. x/v is its sideways spring; hold delays it during the intro. */
interface Layer {
  el: HTMLElement; x: number; v: number; hold: number; last: string;
  holo: HTMLElement[];      // [red, shade]: offset copies of this band for the holographic double exposure
  holoLast: string;
}

interface Drag {
  item: Item; id: number; x0: number; y0: number; started: boolean;
  constraint: Matter.Constraint | null; rect: DOMRect;
}

export class Hero {
  private stage: HTMLElement;
  private wordEl: HTMLElement;
  private spawnEl: HTMLElement;
  private fx: Fx;
  private card: RevealCard;
  private game!: KeepyUppy;
  private powers!: Powers;
  private tapTimer = 0;

  private engine = Engine.create({ enableSleeping: true });
  private walls: Matter.Body[] = [];
  private layout!: WordLayout;
  private letters: Item[] = [];
  private typed: Item[] = [];
  private W = 0; private H = 0;

  private live = false;
  private inView = true;
  private scrollP = 0;
  private acc = 0;
  private lastInteraction = 0;
  private drag: Drag | null = null;
  private lastTap: { item: Item; t: number } | null = null;
  private releaseQueue = new Set<Item>();
  private buffer = '';
  private advCache = new Map<string, number>();
  private ex = { t: 0 };    // scroll-driven exploded view of the stack (0 solid, 1 fully apart)
  private rel = { k: 0, d: 0 }; // release: k = layers lock back together (0 apart, 1 solid), d = flight to the nav (0 to 1)
  private releaseTl: gsap.core.Timeline | null = null;
  private offsets: number[] = [];
  private labelsEl!: HTMLElement;
  private labels: HTMLElement[] = [];
  private labelsLast = -1;
  private ptr = { x: 0, y: 0, t: 0, has: false };

  constructor(private root: HTMLElement) {
    this.stage = root.querySelector('[data-stage]')!;
    this.wordEl = root.querySelector('[data-word]')!;
    this.spawnEl = root.querySelector('[data-spawn]')!;
    this.fx = new Fx(root.querySelector('[data-fx]')!, CFG.colors.accent);
    this.card = new RevealCard(root.querySelector('[data-card]')!, this.stage, false);
    this.engine.gravity.y = CFG.physics.gravity;
  }

  async init() {
    await ensureFonts();
    this.measureStage();
    this.layout = layoutWord(CFG, this.W, this.H);
    this.buildLetters();
    this.buildWalls();
    this.fx.resize(this.W, this.H);
    this.root.classList.add('is-ready');

    Events.on(this.engine, 'collisionStart', this.onCollide);
    this.bindPointer();
    this.bindKeys();
    this.bindTilt();
    this.bindResize();
    this.buildScroll();
    new IntersectionObserver(([e]) => { this.inView = e.isIntersecting; }).observe(this.root);
    this.root.querySelector('[data-reset]')!.addEventListener('click', () => this.reset());
    this.powers = new Powers({
      root: this.root, stage: this.stage,
      layout: () => this.layout,
      letterEl: (i) => this.letters[i].el,
      nudge: (i, px) => { const it = this.letters[i]; if (it) this.nudge(it, px); },
      ripple: () => this.ripple(),
      burst: (x, y, n, spread) => this.fx.burstAt(x, y, n, spread),
      size: () => ({ W: this.W, H: this.H }),
    });
    this.game = new KeepyUppy({ engine: this.engine, stage: this.stage, size: () => ({ W: this.W, H: this.H }), wordBox: () => ({ top: this.layout.top, bottom: this.layout.top + this.layout.height }) }, this.root);

    gsap.ticker.add(this.tick);
    await this.intro();
  }

  /* ---------- Layout ---------- */

  private measureStage() {
    this.W = this.stage.clientWidth;
    this.H = this.stage.clientHeight;
  }

  private buildLetters() {
    const L = this.layout;
    this.wordEl.querySelectorAll('.letter').forEach((n) => n.remove());
    this.letters = L.letters.map((box, i) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'letter';
      const reveal = CFG.reveals[i];
      el.setAttribute('aria-label', `${box.char}: ${reveal?.title ?? ''}. Opens a card.${i === CFG.game.letterIndex ? ' Tap once with a mouse or finger to play keepy-uppy.' : ' Tap once with a mouse or finger for its power.'}`);
      // The letter is drawn as a stack of horizontal layers over an accent "core" copy.
      const glyph = document.createElement('span');
      glyph.className = 'glyph glyph--stack display';
      glyph.setAttribute('aria-hidden', 'true');
      const ghost = document.createElement('span');
      ghost.className = 'glyph__ghost';
      ghost.textContent = box.char;
      glyph.appendChild(ghost);
      // Holographic double exposure: per layer, a textured red copy and a second shade of ink,
      // offset down and to the right of the ink. Drawn behind the ink, shown while the stack is open.
      const holo = document.createElement('span');
      holo.className = 'glyph__holo';
      glyph.appendChild(holo);
      // One solid copy is shown while every layer is in register, so no seams can show at rest.
      const solid = document.createElement('span');
      solid.className = 'glyph__solid';
      solid.textContent = box.char;
      glyph.appendChild(solid);
      const holoBand = (cls: string) => {
        const b = document.createElement('span');
        b.className = `glyph__holo-band ${cls}`;
        const ink = document.createElement('span');
        ink.className = 'glyph__ink';
        ink.textContent = box.char;
        b.appendChild(ink);
        return b;
      };
      const layers: Layer[] = Array.from({ length: CFG.stack.layers }, () => {
        const shade = holoBand('glyph__holo-band--shade');
        const red = holoBand('glyph__holo-band--red');
        holo.append(shade, red);
        const band = document.createElement('span');
        band.className = 'glyph__layer';
        const ink = document.createElement('span');
        ink.className = 'glyph__ink';
        ink.textContent = box.char;
        band.appendChild(ink);
        glyph.appendChild(band);
        return { el: band, x: 0, v: 0, hold: 0, last: '', holo: [red, shade], holoLast: '' };
      });
      el.appendChild(glyph);
      this.wordEl.appendChild(el);
      el.addEventListener('focus', () => this.nudge(item, 9));
      el.addEventListener('click', (e) => {
        if ((e as MouseEvent).detail === 0) this.openReveal(item, true); // keyboard activation only
      });
      const item: Item = {
        el, glyph, body: null as unknown as Matter.Body, w: 0, h: 0, index: i,
        homeX: 0, homeY: 0, state: 'home', tween: null,
        lean: { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0 }, squash: 0, last: '',
        layers, ghost, ghostOp: -1, holoOp: -1, split: true,
      };
      this.sizeLetter(item);
      return item;
    });
    this.offsets = this.letters.map(() => 0);

    // Exploded-view labels: one per layer of the stack, shown only while the word is pulled apart.
    this.labelsEl?.remove();
    this.labelsEl = document.createElement('div');
    this.labelsEl.className = 'hero__layers';
    this.labelsEl.setAttribute('aria-hidden', 'true');
    this.labels = CFG.stack.labels.slice(0, CFG.stack.layers).map(({ text, href }, i) => {
      const row = document.createElement('span');
      row.className = 'hero__layer-label';
      row.innerHTML = `<a class="hero__layer-link" tabindex="-1"><span class="hero__layer-n">${String(i + 1).padStart(2, '0')}</span><span class="hero__layer-t"></span><span class="hero__layer-go" aria-hidden="true">→</span></a><span class="hero__layer-rule"></span>`;
      const link = row.querySelector<HTMLAnchorElement>('.hero__layer-link')!;
      link.href = href;
      row.querySelector('.hero__layer-t')!.textContent = text;
      this.labelsEl.appendChild(row);
      return row;
    });
    this.wordEl.appendChild(this.labelsEl);
    this.labelsLast = -1;
  }

  /** Band geometry for the current layout: each layer's top and height inside the letter box. */
  private band(i: number) {
    const n = CFG.stack.layers, h = this.layout.letters[0].h;
    const pad = h * 0.12; // room for overshoot (the O dips below the baseline and above the cap line)
    const top = i === 0 ? -pad : (h * i) / n;
    // Inner bands overlap the next one by a pixel, so no hairline seam shows while they are in register.
    const bottom = i === n - 1 ? h + pad : (h * (i + 1)) / n + 1.5;
    return { top, height: bottom - top };
  }

  /** Apply the current layout to a letter: element size, glyph offset, and a fresh static body at home. */
  private sizeLetter(item: Item) {
    const L = this.layout;
    const box = L.letters[item.index];
    item.w = box.w; item.h = box.h; item.homeX = box.homeX; item.homeY = box.homeY;
    Object.assign(item.el.style, { width: box.w + 'px', height: box.h + 'px' });
    if (item.layers.length) {
      const padX = box.h * 0.2;
      Object.assign(item.glyph.style, { fontSize: L.fontSize + 'px', top: '0px', width: box.w + 'px', height: box.h + 'px' });
      item.ghost!.style.top = box.glyphTop + 'px';
      item.glyph.querySelector<HTMLElement>('.glyph__solid')!.style.top = box.glyphTop + 'px';
      item.layers.forEach((ly, i) => {
        const b = this.band(i);
        Object.assign(ly.el.style, { top: b.top + 'px', height: b.height + 'px', left: -padX + 'px', width: box.w + padX * 2 + 'px' });
        Object.assign((ly.el.firstChild as HTMLElement).style, { top: box.glyphTop - b.top + 'px', left: padX + 'px' });
        for (const hb of ly.holo) {
          Object.assign(hb.style, { top: b.top + 'px', height: b.height + 'px', left: -padX + 'px', width: box.w + padX * 2 + 'px' });
          Object.assign((hb.firstChild as HTMLElement).style, { top: box.glyphTop - b.top + 'px', left: padX + 'px' });
        }
        ly.last = ''; ly.holoLast = '';
      });
    } else {
      Object.assign(item.glyph.style, { fontSize: L.fontSize + 'px', top: box.glyphTop + 'px' });
    }
    if (item.body) Composite.remove(this.engine.world, item.body);
    item.tween?.kill(); item.tween = null;
    item.state = 'home';
    item.body = this.makeBody(box.homeX, box.homeY, box.w * 0.9, box.h, true);
    item.body.plugin = { item };
    Composite.add(this.engine.world, item.body);
    item.last = '';
  }

  private makeBody(x: number, y: number, w: number, h: number, isStatic: boolean) {
    const P = CFG.physics;
    // Always create dynamic, then freeze: Matter only restores mass on un-freezing
    // if the body had a real mass to begin with.
    const b = Bodies.rectangle(x, y, w, h, {
      restitution: P.restitution, friction: P.friction, frictionAir: P.frictionAir, density: P.density,
      chamfer: { radius: Math.min(w, h) * 0.06 },
      sleepThreshold: 90,
      collisionFilter: { category: LETTER_CATEGORY },
    });
    if (isStatic) Body.setStatic(b, true);
    return b;
  }

  private buildWalls() {
    Composite.remove(this.engine.world, this.walls);
    const t = CFG.physics.wallThickness, { W, H } = this;
    const opts = { isStatic: true, restitution: 0.2, friction: 0.3 };
    this.walls = [
      Bodies.rectangle(W / 2, H + t / 2, W + t * 2, t, opts),            // floor
      Bodies.rectangle(-t / 2, H / 2 - H, t, H * 4, opts),               // left
      Bodies.rectangle(W + t / 2, H / 2 - H, t, H * 4, opts),            // right
      Bodies.rectangle(W / 2, -H * 1.5 - t / 2, W + t * 2, t, opts),     // ceiling, high up so typed chars can fall in
    ];
    Composite.add(this.engine.world, this.walls);
  }

  private relayout() {
    const prevW = this.W, prevH = this.H;
    this.measureStage();
    // Ignore the phone address bar sliding in and out.
    if (this.W === prevW && Math.abs(this.H - prevH) < 140) return;
    this.card.close(false, true);
    this.game.park();
    this.powers.stop();
    this.endDrag();
    this.layout = layoutWord(CFG, this.W, this.H);
    this.letters.forEach((it) => this.sizeLetter(it));
    [...this.typed].forEach((it) => this.removeTyped(it, true));
    this.buildWalls();
    this.fx.resize(this.W, this.H);
    ScrollTrigger.refresh();
  }

  private bindResize() {
    let t = 0;
    const onResize = () => { clearTimeout(t); t = window.setTimeout(() => this.relayout(), 180); };
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
  }

  /* ---------- Intro ---------- */

  private async intro() {
    const I = CFG.intro;
    const els = this.letters.map((l) => l.el);
    const glyphs = this.letters.map((l) => l.glyph);
    gsap.set(els, { autoAlpha: 0 });

    const mobile = this.W < 700;
    const total = mobile ? I.fragments.mobile : I.fragments.desktop;
    const sumW = this.letters.reduce((a, l) => a + l.w, 0);
    const targets = this.letters.flatMap((l) => {
      const n = Math.max(4, Math.round((total * l.w) / sumW));
      return sampleGlyph(this.layout.letters[l.index], this.layout.fontSize, this.layout.metrics, n)
        .map((p) => ({ x: l.homeX - l.w / 2 + p.x, y: l.homeY - l.h / 2 + p.y }));
    });

    await this.fx.assemble(targets, I.fragmentSize, I.assembleMs);

    // The layers arrive out of register, alternating left and right, and slide into place
    // from the bottom layer up, like a stack being built.
    const S = CFG.stack, now = performance.now();
    for (const l of this.letters) {
      const bandH = l.h / S.layers;
      l.layers.forEach((ly, i) => {
        const dir = (i + l.index) % 2 ? 1 : -1;
        ly.x = dir * bandH * S.introOffset;
        ly.v = 0;
        ly.hold = now + (S.layers - 1 - i) * S.introStaggerMs + l.index * 28;
      });
    }
    this.fx.resolveIntro(I.resolveMs);
    gsap.to(els, { autoAlpha: 1, duration: (I.resolveMs / 1000) * 0.5, ease: 'power1.out' });
    gsap.fromTo(glyphs,
      { color: CFG.colors.accent },
      { color: CFG.colors.ink, duration: 0.9, ease: 'power2.out', stagger: 0.035, delay: 0.15, clearProps: 'color' });

    await wait(I.resolveMs + I.taglineDelayMs);
    gsap.to(this.root.querySelector('.hero__tagline'), { autoAlpha: 1, y: 0, duration: 0.8, ease: 'power3.out' });
    gsap.to(this.root.querySelectorAll('.hero__hint, .hero__controls-inner'), { autoAlpha: 1, y: 0, duration: 0.7, delay: 0.35, ease: 'power3.out' });
    this.live = true;
  }

  /* ---------- Frame loop ---------- */

  private tick = (_t: number, deltaMs: number) => {
    if (!this.inView) return;
    const parked = this.scrollP > 0.015;

    if (this.live && !parked) {
      this.acc += Math.min(deltaMs, 50);
      let steps = 0;
      while (this.acc >= STEP && steps < 3) { Engine.update(this.engine, STEP); this.acc -= STEP; steps++; }
      if (steps === 3) this.acc = 0;

      this.releaseQueue.forEach((it) => this.release(it));
      this.releaseQueue.clear();

      const idle = performance.now() - this.lastInteraction > CFG.physics.returnDelayMs;
      for (const it of this.letters) {
        if (it.state !== 'loose') continue;
        const p = it.body.position;
        const lost = p.y > this.H + 400 || p.x < -400 || p.x > this.W + 400;
        if (lost || (idle && this.drag?.item !== it)) this.returnHome(it, lost ? 600 : CFG.physics.returnMs);
      }
    } else if (parked) {
      // Scrolling takes over: bring every letter home quickly and stop the physics.
      if (this.drag) this.endDrag();
      if (this.powers.busy) this.powers.stop();
      if (this.game.busy) this.game.park();
      for (const it of this.letters) if (it.state === 'loose') this.returnHome(it, 500, 'power3.out');
    }

    const e = this.explodeNow();
    const holo = this.holoNow(e);
    for (const it of this.letters) this.render(it, e, holo);
    if (!parked) for (const it of this.typed) this.render(it, 0, 0);
    this.renderLabels(e);
    this.game.update();
  };

  /**
   * Strength of the holographic double exposure (0 to 1). It follows the exploded view, then
   * trails behind the word on its flight to the nav and settles as the word lands.
   */
  private holoNow(e: number) {
    // The red/black layers stay on every device (Nico wants them everywhere). On weak devices
    // (html[data-perf="low"]) the shimmer stops and the black shade is dropped in CSS to keep it light.
    const d = Math.min(1, this.rel.d);
    const fly = Math.sin(Math.PI * d) * CFG.stack.holo.flight;
    // While the layers lock shut it stays on (it does not wait for the layers), then fades as the word flies.
    const hold = this.rel.k > 0 ? this.ex.t * Math.max(0, 1 - d * 1.6) : 0;
    return Math.min(1.6, Math.max(e, hold, fly));
  }

  /** How far apart the layers are drawn: the scrubbed explode, pulled shut by the release. */
  private explodeNow() {
    return this.ex.t * (1 - this.rel.k);
  }

  /** Exploded-view geometry for layer i at amount e: vertical spread plus an oblique step. */
  private spread(i: number, e: number) {
    const S = CFG.stack, n = S.layers;
    const bandH = this.layout.letters[0].h / n;
    const gap = Math.max(this.W < 700 ? S.minGapPxPhone : S.minGapPx, bandH * S.gapRatio) * e;
    const c = i - (n - 1) / 2;
    return { dx: c * bandH * S.obliqueRatio * e, dy: c * gap, gap };
  }

  private render(it: Item, e: number, holo: number) {
    const p = it.body.position;
    const ln = it.lean;
    if (it.state !== 'home') { ln.tx = ln.ty = ln.tr = 0; }
    ln.x += (ln.tx - ln.x) * 0.16; ln.y += (ln.ty - ln.y) * 0.16; ln.r += (ln.tr - ln.r) * 0.16;
    it.squash *= 0.82;
    if (it.squash < 0.002) it.squash = 0;

    const sx = 1 + it.squash;
    const sy = 1 - it.squash * 0.8;
    const x = p.x - it.w / 2 + ln.x;
    const y = p.y - it.h / 2 + ln.y;
    const a = it.body.angle + ln.r;
    const t = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${a.toFixed(4)}rad) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
    if (t !== it.last) { it.el.style.transform = t; it.last = t; }
    if (it.layers.length) this.renderLayers(it, it.state === 'home' ? e : 0, it.state === 'home' ? holo : 0);
  }

  /**
   * Each layer is a lightly damped spring that slides sideways. Pointer movement pushes the
   * layers it passes through; scrolling spreads them into an exploded view of the stack.
   */
  private renderLayers(it: Item, e: number, holo: number) {
    const S = CFG.stack, now = performance.now();
    const max = it.h * S.maxShiftRatio;
    const H = S.holo, on = holo > 0.004;
    let shear = 0, moving = e > 0;
    it.layers.forEach((ly, i) => {
      if (now >= ly.hold) {
        ly.v = ly.v * S.damping - ly.x * S.stiffness;
        ly.x = Math.max(-max, Math.min(max, ly.x + ly.v));
        if (Math.abs(ly.x) < 0.05 && Math.abs(ly.v) < 0.05) { ly.x = 0; ly.v = 0; }
      }
      shear = Math.max(shear, Math.abs(ly.x));
      if (ly.x !== 0 || ly.v !== 0 || now < ly.hold) moving = true;
      const s = this.spread(i, e);
      const t = `translate3d(${(ly.x + s.dx).toFixed(1)}px,${s.dy.toFixed(1)}px,0)`;
      if (t !== ly.last) { ly.el.style.transform = t; ly.last = t; }
      if (on) {
        // Red sits just down-right of the ink, the second shade of ink further out: the colour
        // shows on the right of each letter and peeks below it, never left over the labels.
        const k = holo * it.h * (1 + H.vary * Math.sin(i * 1.9 + it.index * 2.3) + (document.documentElement.dataset.perf === 'low' ? 0 : H.shimmer) * Math.sin(now / 700 + i * 1.3 + it.index));
        const x0 = ly.x + s.dx, y0 = s.dy;
        const ht = `${(x0 + k * H.redX).toFixed(1)},${(y0 + k * H.redY).toFixed(1)},${(x0 + k * H.shadeX).toFixed(1)},${(y0 + k * H.shadeY).toFixed(1)}`;
        if (ht !== ly.holoLast) {
          const [rx, ry, sx, sy] = ht.split(',');
          ly.holo[0].style.transform = `translate3d(${rx}px,${ry}px,0)`;
          ly.holo[1].style.transform = `translate3d(${sx}px,${sy}px,0)`;
          ly.holoLast = ht;
        }
      }
    });
    const hop = on ? Math.round(Math.min(1, holo * 1.6) * 100) / 100 : 0;
    if (hop !== it.holoOp) {
      const box = it.ghost!.nextElementSibling as HTMLElement; // .glyph__holo
      box.style.opacity = String(hop);
      box.style.visibility = hop > 0 ? 'visible' : 'hidden';
      it.holoOp = hop;
    }
    // The accent core shows through only while the layers are out of register.
    const op = Math.round(Math.min(1, shear / S.ghostFullAtPx) * S.ghostMax * 100) / 100 * (1 - e);
    if (op !== it.ghostOp) { it.ghost!.style.opacity = String(op); it.ghostOp = op; }
    if (moving !== it.split) { it.glyph.classList.toggle('is-split', moving); it.split = moving; }
  }

  /** Places the exploded-view labels in the gaps above each layer. */
  private renderLabels(e: number) {
    const q = Math.round(e * 500) / 500;
    if (q === this.labelsLast) return;
    this.labelsLast = q;
    this.labelsEl.style.visibility = q > 0.02 ? 'visible' : 'hidden';
    if (q <= 0.02) return;
    const L = this.layout;
    this.labels.forEach((row, i) => {
      const s = this.spread(i, q);
      const b = this.band(i);
      const bandTop = i === 0 ? 0 : b.top; // the visible band edge, ignoring overshoot padding
      const y = L.top + bandTop + s.dy - s.gap / 2 - (i === 0 ? Math.max(s.gap / 2, 10 * q) : 0);
      // Each label fades in a beat after the one above it.
      const op = Math.max(0, Math.min(1, (q - 0.35 - i * 0.08) / 0.3));
      row.style.transform = `translate3d(${(L.left + s.dx).toFixed(1)}px,${y.toFixed(1)}px,0) translateY(-50%)`;
      row.style.width = L.width + 'px';
      row.style.opacity = String(op);
      row.classList.toggle('is-live', op > 0.6); // only a clearly visible label can be clicked
    });
  }

  /** A wave through the whole word, left to right. */
  private ripple() {
    this.letters.forEach((it, i) => setTimeout(() => this.nudge(it, 14), i * 55));
  }

  /** Give one letter's layers a sideways kick (keyboard focus, taps). */
  private nudge(it: Item, px: number) {
    it.layers.forEach((ly, i) => { ly.v += (i % 2 ? -px : px) * (0.6 + 0.4 * (i / it.layers.length)); });
  }

  /* ---------- Physics state changes ---------- */

  private release(it: Item) {
    if (it.state === 'loose') return;
    it.tween?.kill(); it.tween = null;
    Body.setStatic(it.body, false);
    Sleeping.set(it.body, false);
    it.state = 'loose';
  }

  private returnHome(it: Item, ms: number, ease: string = CFG.physics.returnEase) {
    if (it.state !== 'loose') return;
    const b = it.body;
    Body.setStatic(b, true);
    // Take the short way round so letters do not spin several turns on the way home.
    let a = b.angle % TAU;
    if (a > Math.PI) a -= TAU; else if (a < -Math.PI) a += TAU;
    Body.setAngle(b, a);
    const proxy = { x: b.position.x, y: b.position.y, a };
    it.state = 'returning';
    it.tween = gsap.to(proxy, {
      x: it.homeX, y: it.homeY, a: 0, duration: ms / 1000, ease,
      onUpdate: () => { Body.setPosition(b, { x: proxy.x, y: proxy.y }); Body.setAngle(b, proxy.a); },
      onComplete: () => { it.state = 'home'; it.tween = null; },
    });
  }

  private onCollide = (e: Matter.IEventCollision<Matter.Engine>) => {
    for (const pair of e.pairs) {
      const A = pair.bodyA, B = pair.bodyB;
      const dvx = A.velocity.x - B.velocity.x, dvy = A.velocity.y - B.velocity.y;
      const speed = Math.hypot(dvx, dvy);
      for (const [self, other] of [[A, B], [B, A]] as const) {
        const it = self.plugin?.item as Item | undefined;
        if (!it) continue;
        if (speed > 2) it.squash = Math.min(0.16, speed * 0.012);
        // A fast hit knocks a resting letter loose.
        if (it.index >= 0 && it.state === 'home' && !other.isStatic && !this.game?.isBall(other) && speed > CFG.physics.knockLooseSpeed) {
          this.releaseQueue.add(it);
          this.touch();
        }
      }
    }
  };

  private touch() { this.lastInteraction = performance.now(); }

  /* ---------- Pointer: drag, throw, double-tap, cursor field ---------- */

  private bindPointer() {
    const canGlow = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const glow = this.root.querySelector<HTMLElement>('[data-glow]')!;
    const gx = gsap.quickTo(glow, 'x', { duration: 0.5, ease: 'power3.out' });
    const gy = gsap.quickTo(glow, 'y', { duration: 0.5, ease: 'power3.out' });
    if (!canGlow) glow.remove();

    for (const it of this.letters) {
      it.el.addEventListener('pointerdown', (e) => this.onDown(e, it));
    }
    this.stage.addEventListener('pointermove', (e) => {
      if (this.drag || e.pointerType !== 'mouse' || this.scrollP > 0.015) return;
      const r = this.stage.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      if (canGlow) { gx(x - CFG.cursor.glowSize / 2); gy(y - CFG.cursor.glowSize / 2); gsap.to(glow, { autoAlpha: CFG.cursor.glowOpacity, duration: 0.4, overwrite: 'auto' }); }
      this.field(x, y);
    });
    this.stage.addEventListener('pointerleave', () => {
      this.field(-1e5, -1e5);
      if (canGlow) gsap.to(glow, { autoAlpha: 0, duration: 0.5, overwrite: 'auto' });
    });
  }

  /**
   * The pointer moves through the stack like a hand through a deck of cards: layers it passes
   * over are dragged along with its sideways speed, then spring back into register.
   */
  private field(x: number, y: number) {
    const now = performance.now();
    if (x < -1e4) { this.ptr.has = false; return; }
    const P = this.ptr;
    if (!P.has || now - P.t > 120) { Object.assign(P, { x, y, t: now, has: true }); return; }
    const dt = Math.max(8, now - P.t);
    const vx = Math.max(-60, Math.min(60, ((x - P.x) / dt) * 16.7));
    Object.assign(P, { x, y, t: now });
    if (Math.abs(vx) < 0.3) return;
    const S = CFG.stack, n = S.layers;
    for (const it of this.letters) {
      if (it.state !== 'home') continue;
      const dx = it.homeX - x;
      if (Math.abs(dx) > S.radius + it.w / 2) continue;
      for (let i = 0; i < n; i++) {
        const b = this.band(i);
        const cy = this.layout.top + b.top + b.height / 2;
        // Vertical distance counts double, so the layer under the pointer moves most.
        const d = Math.hypot(dx, (cy - y) * 2);
        if (d >= S.radius) continue;
        const f = (1 - d / S.radius) ** 2;
        it.layers[i].v += vx * S.gain * f;
      }
    }
  }

  private onDown(e: PointerEvent, it: Item) {
    if (!this.live || this.scrollP > 0.015 || e.button > 0 || this.drag) return;
    e.preventDefault();
    it.el.setPointerCapture(e.pointerId);
    const rect = this.stage.getBoundingClientRect();
    this.drag = { item: it, id: e.pointerId, x0: e.clientX, y0: e.clientY, started: false, constraint: null, rect };
    gsap.fromTo(it.glyph, { scale: 1 }, { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' });
    this.nudge(it, 7);
    this.root.classList.add('is-grabbing');
    this.touch();

    const move = (ev: PointerEvent) => {
      const d = this.drag;
      if (!d || ev.pointerId !== d.id) return;
      const x = ev.clientX - d.rect.left, y = ev.clientY - d.rect.top;
      if (!d.started) {
        if (Math.hypot(ev.clientX - d.x0, ev.clientY - d.y0) < 5) return;
        d.started = true;
        this.release(it);
        const b = it.body;
        d.constraint = Constraint.create({
          pointA: { x, y }, bodyB: b,
          pointB: { x: x - b.position.x, y: y - b.position.y },
          stiffness: 0.22, damping: 0.08, length: 0,
        });
        Composite.add(this.engine.world, d.constraint);
      }
      d.constraint!.pointA = { x, y };
      Sleeping.set(it.body, false);
      this.touch();
    };
    const up = (ev: PointerEvent) => {
      const d = this.drag;
      if (!d || ev.pointerId !== d.id) return;
      it.el.removeEventListener('pointermove', move);
      it.el.removeEventListener('pointerup', up);
      it.el.removeEventListener('pointercancel', up);
      const wasDrag = d.started;
      this.endDrag();
      if (wasDrag) {
        const v = it.body.velocity, k = CFG.physics.throwBoost;
        Body.setVelocity(it.body, { x: v.x * k, y: v.y * k });
      } else if (ev.type === 'pointerup') {
        const now = performance.now();
        if (this.lastTap?.item === it && now - this.lastTap.t < 340) {
          this.lastTap = null; clearTimeout(this.tapTimer); this.openReveal(it);
        } else {
          const tap = { item: it, t: now };
          this.lastTap = tap;
          // A single tap runs the letter's power (the O drops a ball), once we know it is not a double tap.
          if (it.index === CFG.game.letterIndex || this.powers.has(it.index)) {
            clearTimeout(this.tapTimer);
            this.tapTimer = window.setTimeout(() => {
              if (this.lastTap !== tap || this.scrollP > 0.015) return;
              this.lastTap = null;
              if (it.index === CFG.game.letterIndex) { this.powers.stop(); this.game.start(it.body.position.x); }
              else { this.game.park(); this.card.close(false, true); this.powers.toggle(it.index); }
            }, 340);
          }
        }
      }
      this.touch();
    };
    it.el.addEventListener('pointermove', move);
    it.el.addEventListener('pointerup', up);
    it.el.addEventListener('pointercancel', up);
  }

  private endDrag() {
    const d = this.drag;
    if (!d) return;
    if (d.constraint) Composite.remove(this.engine.world, d.constraint);
    try { d.item.el.releasePointerCapture(d.id); } catch { /* already released */ }
    this.drag = null;
    this.root.classList.remove('is-grabbing');
  }

  private openReveal(it: Item, viaKeyboard = false) {
    const content = CFG.reveals[it.index];
    if (content) this.card.open(it.index, it.el, this.layout.letters[it.index].char, content, viaKeyboard);
  }

  /* ---------- Typing into the scene ---------- */

  private bindKeys() {
    window.addEventListener('keydown', (e) => {
      if (!this.live || !this.inView || this.scrollP > 0.015 || this.powers.busy) return;
      if (e.metaKey || e.ctrlKey || e.altKey || e.key.length !== 1 || e.key === ' ') return;
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, select, [contenteditable]') || this.card.isOpen) return;
      if (!/[\p{L}\p{N}!?&@#$%*+=]/u.test(e.key)) return;
      this.spawn(e.key);
      this.buffer = (this.buffer + e.key.toLowerCase()).slice(-12);
      const hit = CFG.typing.triggers.find((w) => this.buffer.endsWith(w));
      if (hit) { this.buffer = ''; this.celebrate(); }
    });
  }

  private advance100(ch: string) {
    let a = this.advCache.get(ch);
    if (a === undefined) { a = measureAdvances(ch)[0] || 60; this.advCache.set(ch, a); }
    return a;
  }

  private spawn(raw: string) {
    const ch = raw.toUpperCase();
    const L = this.layout;
    const size = Math.max(CFG.typing.minSize, L.fontSize * CFG.typing.sizeRatio);
    const k = size / 100;
    const w = this.advance100(ch) * k, h = L.metrics.capAscent * k;
    const el = document.createElement('span');
    el.className = 'letter letter--typed';
    el.setAttribute('aria-hidden', 'true');
    Object.assign(el.style, { width: w + 'px', height: h + 'px' });
    const glyph = document.createElement('span');
    glyph.className = 'glyph display';
    glyph.textContent = ch;
    Object.assign(glyph.style, { fontSize: size + 'px', top: -(L.metrics.baseline - L.metrics.capAscent) * k + 'px' });
    el.appendChild(glyph);
    this.spawnEl.appendChild(el);

    const x = gsap.utils.random(this.W * 0.15, this.W * 0.85);
    const body = this.makeBody(x, -h, w * 0.9, h, false);
    Body.setAngle(body, gsap.utils.random(-0.4, 0.4));
    Body.setAngularVelocity(body, gsap.utils.random(-0.08, 0.08));
    const it: Item = {
      el, glyph, body, w, h, index: -1, homeX: x, homeY: -h, state: 'loose', tween: null,
      lean: { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0 }, squash: 0, last: '',
      layers: [], ghost: null, ghostOp: 0, holoOp: 0, split: false,
    };
    body.plugin = { item: it };
    Composite.add(this.engine.world, body);
    this.typed.push(it);
    this.touch();
    while (this.typed.length > CFG.typing.maxChars) this.removeTyped(this.typed[0]);
  }

  private removeTyped(it: Item, instant = false) {
    this.typed = this.typed.filter((t) => t !== it);
    const done = () => { Composite.remove(this.engine.world, it.body); it.el.remove(); };
    if (instant) done();
    else gsap.to(it.el, { autoAlpha: 0, scale: 0.6, duration: 0.4, onComplete: done });
  }

  private celebrate() {
    const L = this.layout;
    this.fx.burstAt(L.left + L.width / 2, L.top + L.height / 2, this.W < 700 ? 60 : 110, L.width * 0.8);
    gsap.fromTo(this.letters.map((l) => l.glyph), { scale: 1 },
      { scale: 1.18, duration: 0.14, yoyo: true, repeat: 1, stagger: 0.035, ease: 'power2.out' });
    window.setTimeout(() => scrollToTarget(CFG.typing.triggerTarget), 650);
  }

  /* ---------- Phone tilt ---------- */

  private bindTilt() {
    const btn = this.root.querySelector<HTMLButtonElement>('[data-tilt]')!;
    const coarse = matchMedia('(pointer: coarse)').matches;
    if (!coarse || typeof DeviceOrientationEvent === 'undefined') return;

    const listen = () => window.addEventListener('deviceorientation', this.onTilt);
    const DOE = DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<'granted' | 'denied'> };
    if (typeof DOE.requestPermission === 'function') {
      // iOS: needs a tap to ask permission.
      btn.hidden = false;
      btn.addEventListener('click', async () => {
        try {
          const res = await DOE.requestPermission!();
          if (res === 'granted') { listen(); btn.textContent = 'Tilt on'; btn.disabled = true; }
          else { btn.textContent = 'Tilt unavailable'; btn.disabled = true; }
        } catch { btn.hidden = true; }
      });
    } else {
      listen();
    }
  }

  private onTilt = (e: DeviceOrientationEvent) => {
    if (e.gamma == null || e.beta == null || !this.live) return;
    const angle = (screen.orientation?.angle ?? (window.orientation as number) ?? 0) as number;
    let side = e.gamma, fwd = e.beta;
    if (angle === 90) { side = e.beta; fwd = -e.gamma; }
    else if (angle === 270 || angle === -90) { side = -e.beta; fwd = e.gamma; }
    const { strength, releaseAngle } = CFG.tilt;
    const clamp = gsap.utils.clamp(-1, 1);
    this.engine.gravity.x = clamp(side / 45) * strength;
    this.engine.gravity.y = clamp(fwd / 45) * strength;
    if (Math.abs(side) > releaseAngle && this.scrollP <= 0.015 && this.inView) {
      for (const it of this.letters) if (it.state === 'home') this.release(it);
      this.touch();
    }
  };

  /* ---------- Reset ---------- */

  private reset() {
    this.powers.stop();
    this.card.close(false, true);
    this.game.park();
    this.endDrag();
    [...this.typed].forEach((it) => this.removeTyped(it));
    this.engine.gravity.x = 0;
    this.engine.gravity.y = CFG.physics.gravity;
    for (const it of this.letters) {
      if (it.state === 'loose') this.returnHome(it, 900);
    }
    this.lastInteraction = 0;
  }

  /* ---------- Scroll story ---------- */

  /** Where the word must go (translate + scale about its top-left) to sit exactly on the header logo. */
  private dock() {
    const logo = document.querySelector<HTMLElement>('[data-dock-target]');
    const L = this.layout;
    if (!logo) return { x: 0, y: -this.H, s: 0.1 };
    const r = logo.getBoundingClientRect();
    const fs = parseFloat(getComputedStyle(logo).fontSize);
    const s = fs / L.fontSize;
    const capTop = r.top + ((L.metrics.baseline - L.metrics.capAscent) * fs) / 100;
    return { x: r.left - s * L.left, y: capTop - s * L.top, s };
  }

  /** Places the word along its flight to the nav. Recomputed every frame, so it lands even if the page keeps scrolling. */
  private placeWord() {
    const d = this.rel.d;
    if (d <= 0) { gsap.set(this.wordEl, { x: 0, y: 0, scale: 1 }); return; }
    const t = this.dock();
    const drift = this.stage.getBoundingClientRect().top; // < 0 once the pin has ended
    gsap.set(this.wordEl, { x: t.x * d, y: (t.y - drift) * d, scale: 1 + (t.s - 1) * d });
  }

  private buildScroll() {
    const S = CFG.scroll;
    const copy = this.root.querySelector<HTMLElement>('.hero__copy')!;
    const hintWrap = this.root.querySelector('.hero__hint-wrap');
    const controls = this.root.querySelector('.hero__controls');
    const logo = document.querySelector('[data-dock-target]');
    gsap.set(this.wordEl, { transformOrigin: '0 0' });
    // Pinned distance = the stretch + the nudge that fires the release. Nothing else is pinned.
    this.root.style.setProperty('--hero-scroll', `${S.explodePx + S.releasePx}px`);
    const top = () => this.root.getBoundingClientRect().top + window.scrollY;

    // 1. Exploded view, scrubbed by the wheel (~3 clicks): the layers of the name pull apart.
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: this.root, start: () => top(), end: () => top() + S.explodePx,
        scrub: 0.2, invalidateOnRefresh: true,
        onUpdate: (self) => {
          const wasParked = this.scrollP > 0.015;
          this.scrollP = self.progress;
          if (self.progress > 0.015 && !wasParked) {
            this.card.close(false);
            this.field(-1e5, -1e5);
            gsap.to('[data-glow]', { autoAlpha: 0, duration: 0.4, overwrite: 'auto' });
          }
        },
      },
    });
    tl.to([hintWrap, controls, this.spawnEl], { autoAlpha: 0, duration: 0.1 }, 0)
      // The stack separates into its layers, each labelled like an exploded diagram.
      .to(this.ex, { t: 1, duration: 1, ease: S.explodeEase }, 0)
      // The tagline lifts away and is gone before the limit.
      .to(copy, { y: () => -this.layout.height * 0.6, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0.04);

    // 2 + 3. Release: one more scroll past the limit and the layers lock shut, then the word flies into the nav.
    // Time-based, not scrubbed: the same quick snap however fast or slow the visitor scrolls.
    const rt = gsap.timeline({ paused: true, onUpdate: () => this.placeWord() });
    rt.to(this.rel, { k: 1, duration: S.lockSec, ease: S.lockEase }, 0)
      .to(this.rel, { d: 1, duration: S.dockSec, ease: S.dockEase }, S.dockDelaySec)
      // 4. Hand over to the header logo the moment it lands.
      .set(logo, { opacity: 1 }, S.dockDelaySec + S.dockSec)
      .set(this.wordEl, { opacity: 0 }, S.dockDelaySec + S.dockSec)
      .fromTo('[data-dock-builds]', { opacity: 0, x: -14, clipPath: 'inset(0 100% 0 0)' },
        { opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)', duration: 0.35, ease: 'power3.out' }, S.dockDelaySec + S.dockSec);
    this.releaseTl = rt;

    ScrollTrigger.create({
      trigger: this.root,
      start: () => top() + S.explodePx + S.releasePx - 1,
      invalidateOnRefresh: true,
      onEnter: () => rt.timeScale(1).play(),
      // Scrolling back up: the word flies back out of the nav, opens up again, and the wheel has it.
      onLeaveBack: () => rt.timeScale(1.6).reverse(),
    });
    // Coming back to the page already scrolled past the hero: start docked.
    if (window.scrollY > top() + S.explodePx + S.releasePx) rt.progress(1);
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Entry point. Reduced motion (or a failure) leaves the static server-rendered hero in place. */
export function mountHero(root: HTMLElement | null) {
  if (!root) return;
  if (prefersReducedMotion()) { root.classList.add('is-static'); return; }
  const hero = new Hero(root);
  hero.init().catch((err) => {
    console.error('[hero] falling back to static', err);
    root.classList.remove('is-ready');
    root.classList.add('is-static');
  });
}
