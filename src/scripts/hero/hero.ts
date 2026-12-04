import Matter from 'matter-js';
import { gsap, ScrollTrigger, prefersReducedMotion, scrollToTarget } from '../motion';
import { HERO_CONFIG as CFG } from './config';
import { ensureFonts, layoutWord, measureAdvances, sampleGlyph, type WordLayout } from './layout';
import { Fx } from './fx';
import { RevealCard } from './reveal';
import { KeepyUppy } from './keepy';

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
  private st = { sx: 1 };   // scroll-driven rubber-band stretch
  private rel = { k: 0, d: 0 }; // release: k = snap-back (0 stretched, 1 home), d = flight to the nav (0 to 1)
  private releaseTl: gsap.core.Timeline | null = null;
  private offsets: number[] = [];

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
      el.setAttribute('aria-label', `${box.char}: ${reveal?.title ?? ''}. Opens a card.${i === CFG.game.letterIndex ? ' Tap once with a mouse or finger to play keepy-uppy.' : ''}`);
      const glyph = document.createElement('span');
      glyph.className = 'glyph display';
      glyph.setAttribute('aria-hidden', 'true');
      glyph.textContent = box.char;
      el.appendChild(glyph);
      this.wordEl.appendChild(el);
      el.addEventListener('click', (e) => {
        if ((e as MouseEvent).detail === 0) this.openReveal(item, true); // keyboard activation only
      });
      const item: Item = {
        el, glyph, body: null as unknown as Matter.Body, w: 0, h: 0, index: i,
        homeX: 0, homeY: 0, state: 'home', tween: null,
        lean: { x: 0, y: 0, r: 0, tx: 0, ty: 0, tr: 0 }, squash: 0, last: '',
      };
      this.sizeLetter(item);
      return item;
    });
    this.offsets = this.letters.map(() => 0);
  }

  /** Apply the current layout to a letter: element size, glyph offset, and a fresh static body at home. */
  private sizeLetter(item: Item) {
    const L = this.layout;
    const box = L.letters[item.index];
    item.w = box.w; item.h = box.h; item.homeX = box.homeX; item.homeY = box.homeY;
    Object.assign(item.el.style, { width: box.w + 'px', height: box.h + 'px' });
    Object.assign(item.glyph.style, { fontSize: L.fontSize + 'px', top: box.glyphTop + 'px' });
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

    this.fx.resolveIntro(I.resolveMs);
    gsap.to(els, { autoAlpha: 1, duration: (I.resolveMs / 1000) * 0.5, ease: 'power1.out' });
    gsap.fromTo(glyphs,
      { color: CFG.colors.accent, scale: 1.1 },
      { color: CFG.colors.ink, scale: 1, duration: 0.7, ease: 'back.out(3)', stagger: 0.035, clearProps: 'color' });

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
      if (this.game.busy) this.game.park();
      for (const it of this.letters) if (it.state === 'loose') this.returnHome(it, 500, 'power3.out');
    }

    this.computeOffsets();
    for (const it of this.letters) this.render(it);
    if (!parked) for (const it of this.typed) this.render(it);
    this.game.update();
  };

  /** Rubber-band stretch: the word widens about its centre as one piece, so letters stay touching. */
  private computeOffsets() {
    const sx = this.sxNow();
    if (sx === 1) { this.offsets.fill(0); return; }
    const c = this.layout.left + this.layout.width / 2;
    for (const l of this.letters) this.offsets[l.index] = (l.homeX - c) * (sx - 1);
  }

  private render(it: Item) {
    const p = it.body.position;
    const ln = it.lean;
    if (it.state !== 'home') { ln.tx = ln.ty = ln.tr = 0; }
    ln.x += (ln.tx - ln.x) * 0.16; ln.y += (ln.ty - ln.y) * 0.16; ln.r += (ln.tr - ln.r) * 0.16;
    it.squash *= 0.82;
    if (it.squash < 0.002) it.squash = 0;

    const isLetter = it.index >= 0;
    const ox = isLetter ? this.offsets[it.index] : 0;
    const sx = (isLetter ? this.sxNow() : 1) * (1 + it.squash);
    const wp = isLetter && it.state === 'home' ? this.warp(it) : { sy: 1, turn: 0 };
    const sy = (1 - it.squash * 0.8) * wp.sy;
    const x = p.x - it.w / 2 + ox + ln.x;
    const y = p.y - it.h / 2 + ln.y;
    const a = it.body.angle + ln.r;
    const t = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) rotate(${a.toFixed(4)}rad)${wp.turn ? ` perspective(${WARP_PERSPECTIVE}px) rotateY(${wp.turn.toFixed(4)}rad)` : ''} scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
    if (t !== it.last) { it.el.style.transform = t; it.last = t; }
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

  /** Letters at rest lean and ripple away from a nearby pointer. */
  private field(x: number, y: number) {
    const { radius, push, tilt } = CFG.cursor;
    for (const it of this.letters) {
      const dx = it.homeX + this.offsets[it.index] - x, dy = it.homeY - y;
      const d = Math.hypot(dx, dy);
      const ln = it.lean;
      if (d > radius || it.state !== 'home') { ln.tx = ln.ty = ln.tr = 0; continue; }
      const f = Math.pow(1 - d / radius, 2);
      ln.tx = (dx / (d || 1)) * push * f;
      ln.ty = (dy / (d || 1)) * push * f;
      ln.tr = ((Math.sign(dx) * tilt * f) * Math.PI) / 180;
    }
  }

  private onDown(e: PointerEvent, it: Item) {
    if (!this.live || this.scrollP > 0.015 || e.button > 0 || this.drag) return;
    e.preventDefault();
    it.el.setPointerCapture(e.pointerId);
    const rect = this.stage.getBoundingClientRect();
    this.drag = { item: it, id: e.pointerId, x0: e.clientX, y0: e.clientY, started: false, constraint: null, rect };
    gsap.fromTo(it.glyph, { scale: 1 }, { scale: 1.08, duration: 0.12, yoyo: true, repeat: 1, ease: 'power2.out' });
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
          // A single tap on the game letter (the O) drops a ball, once we know it is not a double tap.
          if (it.index === CFG.game.letterIndex) {
            clearTimeout(this.tapTimer);
            this.tapTimer = window.setTimeout(() => {
              if (this.lastTap === tap && this.scrollP <= 0.015) { this.lastTap = null; this.game.start(it.body.position.x); }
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
    if (content) this.card.open(it.index, it.el, it.glyph.textContent ?? '', content, viaKeyboard);
  }

  /* ---------- Typing into the scene ---------- */

  private bindKeys() {
    window.addEventListener('keydown', (e) => {
      if (!this.live || !this.inView || this.scrollP > 0.015) return;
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

  /**
   * Peak stretch, worked out from the screen so the N and the last I hang at most
   * CFG.scroll.maxOffscreen of their own (stretched) width past the screen edges.
   */
  private peakSx() {
    const L = this.layout, k = CFG.scroll.maxOffscreen;
    const c = L.left + L.width / 2;
    const first = this.letters[0], last = this.letters[this.letters.length - 1];
    const left = c / Math.max(1, c - L.left - k * first.w);
    const right = (this.W - c) / Math.max(1, L.left + L.width - c - k * last.w);
    return Math.max(1.05, Math.min(left, right));
  }

  /**
   * Squash and stretch: as the word widens it gets shorter, most in the middle and least at
   * the ends, like a rubber band thinning where it is pulled hardest. u is the position
   * across the word (-1 left end, 0 centre, 1 right end). Returns the height factor, 1 at rest.
   */
  private thinAt(u: number) {
    const sx = this.sxNow();
    if (sx <= 1) return 1;
    const t = Math.min(1, (sx - 1) / (this.peakSx() - 1));
    const bow = 1 - (1 - CFG.scroll.thinAtEnds) * Math.min(1, u * u * u * u);
    return 1 - CFG.scroll.thinAtPeak * t * bow;
  }

  /**
   * Height factor for a letter plus a small perspective turn, so its edge nearer the
   * centre is shorter than its outer edge. Neighbouring letters then join into one smooth
   * inward warp instead of a staircase of flat blocks.
   */
  private warp(it: Item) {
    const L = this.layout;
    const c = L.left + L.width / 2, half = L.width / 2;
    const uC = (it.homeX - c) / half;
    const sy = this.thinAt(uC);
    if (sy === 1) return { sy, turn: 0 };
    const hl = this.thinAt((it.homeX - it.w / 2 - c) / half);
    const hr = this.thinAt((it.homeX + it.w / 2 - c) / half);
    // With perspective P, an edge pushed back by z looks P/(P+z) as tall. Solve for the turn.
    const w = it.w * this.sxNow();
    const k = gsap.utils.clamp(-0.5, 0.5, ((hr - hl) / (hr + hl)) * 2 * WARP_PERSPECTIVE / w);
    return { sy, turn: Math.asin(k) };
  }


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

  /**
   * Width factor actually drawn: the scrubbed stretch, pulled back home by the release.
   * The elastic release overshoots k past 1, so the word briefly goes narrower than rest.
   */
  private sxNow() {
    return 1 + (this.st.sx - 1) * (1 - this.rel.k);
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
    this.root.style.setProperty('--hero-scroll', `${S.stretchPx + S.releasePx}px`);
    const top = () => this.root.getBoundingClientRect().top + window.scrollY;

    // 1. Stretch, scrubbed by the wheel (~3 clicks).
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: this.root, start: () => top(), end: () => top() + S.stretchPx,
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
      // The whole word pulls wider like a rubber band. Resistance builds near the limit.
      .to(this.st, { sx: () => this.peakSx(), duration: 1, ease: S.stretchEase }, 0)
      // The tagline lifts away and is gone before the limit.
      .to(copy, { y: () => -this.layout.height * 0.6, autoAlpha: 0, duration: 0.5, ease: 'power2.in' }, 0.04);

    // 2 + 3. Release: one more scroll past the limit and it snaps back while shooting into the nav.
    // Time-based, not scrubbed: the same quick snap however fast or slow the visitor scrolls.
    const rt = gsap.timeline({ paused: true, onUpdate: () => this.placeWord() });
    rt.to(this.rel, { k: 1, duration: S.snapSec, ease: S.snapEase }, 0)
      .to(this.rel, { d: 1, duration: S.dockSec, ease: S.dockEase }, S.dockDelaySec)
      // 4. Hand over to the header logo the moment it lands.
      .set(logo, { opacity: 1 }, S.dockDelaySec + S.dockSec)
      .set(this.wordEl, { opacity: 0 }, S.dockDelaySec + S.dockSec)
      .fromTo('[data-dock-builds]', { opacity: 0, x: -14, clipPath: 'inset(0 100% 0 0)' },
        { opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)', duration: 0.35, ease: 'power3.out' }, S.dockDelaySec + S.dockSec);
    this.releaseTl = rt;

    ScrollTrigger.create({
      trigger: this.root,
      start: () => top() + S.stretchPx + S.releasePx - 1,
      invalidateOnRefresh: true,
      onEnter: () => rt.timeScale(1).play(),
      // Scrolling back up: the word flies back out of the nav, stretched, and the wheel has it again.
      onLeaveBack: () => rt.timeScale(1.6).reverse(),
    });
    // Coming back to the page already scrolled past the hero: start docked.
    if (window.scrollY > top() + S.stretchPx + S.releasePx) rt.progress(1);
  }
}

/** Perspective distance for the stretch warp, in px. Smaller exaggerates it. */
const WARP_PERSPECTIVE = 900;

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
