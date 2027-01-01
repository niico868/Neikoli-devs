/**
 * Sound: the entry screen, the side sound button, the soundtrack and the interface sounds.
 *
 * Nothing makes a sound until the visitor asks for it, by tapping the
 * sound tab on the right edge (the entry screen is off: SOUND.gate). After that:
 *  - the soundtrack plays (Nico's playlist in SOUND.tracks, or a stand-in loop synthesised here),
 *  - buttons click, ticks and choices tick, toggles chirp, and a sent brief plays a soft chime.
 * Pausing the soundtrack silences everything.
 *
 * Other scripts can ask for a sound with:
 *   document.dispatchEvent(new CustomEvent('nk:sound', { detail: 'submit' }))
 * and the background listens for 'nk:beat' to pulse its glow on the kick drum.
 */

export const SOUND = {
  /**
   * Nico's soundtrack, played in order and looped as a playlist (files in public/audio/).
   * Neutral names only: no artist or song names in files or labels (Nico, Dec 24 2026).
   * Empty list = the stand-in loop synthesised below.
   */
  tracks: [
    { title: 'Nexus Forge Track 1', url: '/audio/nexus-forge-track-1.mp3' },
    { title: 'Nexus Forge Track 2', url: '/audio/nexus-forge-track-2.mp3' },
  ] as { title: string; url: string }[],
  /** Soundtrack loudness, 0 to 1. */
  musicVolume: 0.5,
  /** One knob for every click, tick and chime, 0 to 1. Keep it low. */
  uiVolume: 0.5,
  /** Entry screen off: visitors land straight on the homepage. */
  gate: false,
};

type Ctx = AudioContext;
const A = {
  ctx: null as Ctx | null,
  on: false,
  timer: 0 as number,
  next: 0,
  step: 0,
  kicks: [] as number[],
};
let master: GainNode, duck: GainNode, comp: DynamicsCompressorNode, sfxOut: GainNode, arpF: BiquadFilterNode;
let noise: AudioBuffer;
let track: HTMLAudioElement | null = null;
let trackIdx = 0;
let analyser: AnalyserNode | null = null;

const BPM = 128, S16 = 60 / BPM / 4;
const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 55, 64], [55, 59, 62]]; // Am F C G
const BASS = [33, 29, 36, 31];

function build() {
  const c = (A.ctx = new (window.AudioContext || (window as any).webkitAudioContext)());
  comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
  master = c.createGain(); master.gain.value = 0;
  comp.connect(master).connect(c.destination);
  duck = c.createGain(); duck.connect(comp);
  const delay = c.createDelay(1); delay.delayTime.value = S16 * 3;
  const fb = c.createGain(); fb.gain.value = 0.38;
  const damp = c.createBiquadFilter(); damp.type = 'lowpass'; damp.frequency.value = 2400;
  delay.connect(damp).connect(fb).connect(delay); damp.connect(comp);
  arpF = c.createBiquadFilter(); arpF.type = 'lowpass'; arpF.Q.value = 6; arpF.connect(comp); arpF.connect(delay);
  sfxOut = c.createGain(); sfxOut.gain.value = SOUND.uiVolume; sfxOut.connect(c.destination);
  noise = c.createBuffer(1, c.sampleRate, c.sampleRate);
  const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (SOUND.tracks.length) {
    track = new Audio(SOUND.tracks[0].url); track.preload = 'none';
    // One audio element for the whole playlist: when a track ends, the next one starts (and back to 1).
    track.loop = SOUND.tracks.length === 1;
    track.addEventListener('ended', () => {
      trackIdx = (trackIdx + 1) % SOUND.tracks.length;
      track!.src = SOUND.tracks[trackIdx].url;
      if (A.on) track!.play().catch(() => {});
      label();
    });
    const src = c.createMediaElementSource(track);
    const an = (analyser = c.createAnalyser()); an.fftSize = 512; an.smoothingTimeConstant = 0.7;
    src.connect(an); src.connect(comp);
    watchBeats(an);
  } else {
    // The stand-in loop feeds the same analyser so the button's bars still dance.
    analyser = c.createAnalyser(); analyser.fftSize = 512; analyser.smoothingTimeConstant = 0.7; comp.connect(analyser);
  }
}

/* ---------- Stand-in loop (only when SOUND.tracks is empty) ---------- */
function env(g: GainNode, t: number, a: number, peak: number, rel: number) {
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + rel);
}
function kick(t: number) {
  const c = A.ctx!, o = c.createOscillator(), g = c.createGain();
  o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
  env(g, t, 0.002, 1, 0.38); o.connect(g).connect(comp); o.start(t); o.stop(t + 0.45);
  duck.gain.cancelScheduledValues(t); duck.gain.setValueAtTime(0.25, t); duck.gain.linearRampToValueAtTime(1, t + 0.22);
  A.kicks.push(t);
}
function hiss(t: number, freq: number, type: BiquadFilterType, dur: number, vol: number, out?: AudioNode) {
  const c = A.ctx!, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  s.buffer = noise; f.type = type; f.frequency.value = freq; env(g, t, 0.001, vol, dur);
  s.connect(f).connect(g).connect(out || comp); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
function bass(t: number, m: number) {
  const c = A.ctx!, o = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain();
  o.type = 'sawtooth'; o.frequency.value = mtof(m);
  f.type = 'lowpass'; f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(180, t + 0.15);
  env(g, t, 0.005, 0.32, 0.16); o.connect(f).connect(g).connect(duck); o.start(t); o.stop(t + 0.25);
}
function pad(t: number, chord: number[], dur: number) {
  const c = A.ctx!, f = c.createBiquadFilter(), g = c.createGain();
  f.type = 'lowpass'; f.frequency.value = 1100;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.07, t + 0.4); g.gain.linearRampToValueAtTime(0, t + dur);
  f.connect(g).connect(duck);
  chord.forEach((m) => [-7, 7].forEach((cents) => {
    const o = c.createOscillator(); o.type = 'sawtooth'; o.frequency.value = mtof(m); o.detune.value = cents;
    o.connect(f); o.start(t); o.stop(t + dur + 0.05);
  }));
}
function pluck(t: number, m: number) {
  const c = A.ctx!, o = c.createOscillator(), g = c.createGain();
  o.type = 'square'; o.frequency.value = mtof(m); env(g, t, 0.002, 0.06, 0.12);
  o.connect(g).connect(arpF); o.start(t); o.stop(t + 0.2);
}
function schedule() {
  const c = A.ctx!;
  while (A.next < c.currentTime + 0.12) {
    const t = A.next, st = A.step % 16, bar = Math.floor(A.step / 16), ch = bar % 4, sec = bar % 32;
    const drums = sec >= 4 && sec < 28; // 4-bar intro, 4-bar breakdown every 32 bars
    arpF.frequency.setValueAtTime(900 + 2600 * (0.5 + 0.5 * Math.sin(A.step / 64)), t);
    if (st === 0) pad(t, CHORDS[ch], S16 * 16);
    if (drums && st % 4 === 0) kick(t);
    if (st % 4 === 2) hiss(t, 9000, 'highpass', 0.05, drums ? 0.22 : 0.12);
    else if (drums) hiss(t, 11000, 'highpass', 0.02, 0.05);
    if (drums && (st === 4 || st === 12)) hiss(t, 1700, 'bandpass', 0.16, 0.5);
    if (drums && st % 2 === 0 && st % 4 !== 0) bass(t, BASS[ch] + (st === 14 ? 12 : 0));
    const arp = CHORDS[ch].concat(CHORDS[ch][0] + 12);
    pluck(t, arp[[0, 1, 2, 3, 2, 1, 3, 2][A.step % 8]] + 12);
    A.step++; A.next += S16;
  }
}

/* ---------- Beats out to the background ---------- */
let beatLoop = 0;
function beatTick() {
  if (!A.on) return;
  if (A.kicks.length && A.ctx!.currentTime >= A.kicks[0]) { A.kicks.shift(); beat(); }
  beatLoop = requestAnimationFrame(beatTick);
}
function watchBeats(an: AnalyserNode) {
  const bins = new Uint8Array(an.frequencyBinCount);
  let avg = 0, last = 0;
  const loop = (now: number) => {
    if (A.on && track && !track.paused) {
      an.getByteFrequencyData(bins);
      let e = 0; for (let i = 1; i < 6; i++) e += bins[i]; e /= 5;
      if (e > avg * 1.25 && e > 140 && now - last > 230) { beat(); last = now; }
      avg = avg * 0.94 + e * 0.06;
    }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}
function beat() { document.dispatchEvent(new Event('nk:beat')); }

/* The button's five bars follow the music: each bar reads one slice of the spectrum, low to high
   (the middle bar gets the strongest band, like an equaliser). Paused, CSS takes over with a slow idle sway. */
let eqLoop = 0;
function eqTick() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('.snd__eq i'));
  if (!A.on || !analyser || !els.length) { els.forEach((b) => b.style.removeProperty('--lvl')); eqLoop = 0; return; }
  const bins = new Uint8Array(analyser.frequencyBinCount);
  analyser.getByteFrequencyData(bins);
  const bands = [[2, 5], [5, 12], [1, 3], [12, 30], [30, 70]]; // left to right; middle = bass
  els.forEach((b, i) => {
    const [lo, hi] = bands[i % bands.length];
    let e = 0; for (let k = lo; k < hi; k++) e += bins[k]; e /= (hi - lo) * 255;
    b.style.setProperty('--lvl', (0.18 + 0.82 * Math.min(1, e * 1.25)).toFixed(3));
  });
  eqLoop = requestAnimationFrame(eqTick);
}

/* ---------- Interface sounds (quiet, short, in A minor like the loop) ---------- */
function tone(t: number, f: number, type: OscillatorType, vol: number, dur: number, f2?: number) {
  const c = A.ctx!, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur * 0.6);
  env(g, t, 0.002, vol, dur); o.connect(g).connect(sfxOut); o.start(t); o.stop(t + dur + 0.05);
}
const SFX: Record<string, () => void> = {
  tick() { const t = A.ctx!.currentTime; tone(t, 2600, 'sine', 0.05, 0.025); hiss(t, 6000, 'highpass', 0.012, 0.04, sfxOut); },
  step() { const t = A.ctx!.currentTime; tone(t, 1900, 'triangle', 0.09, 0.018, 1200); hiss(t, 4200, 'bandpass', 0.015, 0.07, sfxOut); },
  click() { const t = A.ctx!.currentTime; tone(t, 1320, 'sine', 0.08, 0.06, 880); },
  toggle() { const t = A.ctx!.currentTime; tone(t, 880, 'triangle', 0.06, 0.05); tone(t + 0.045, 1319, 'triangle', 0.06, 0.07); },
  submit() { const t = A.ctx!.currentTime; [880, 1109, 1319, 1760].forEach((f, i) => tone(t + i * 0.07, f, 'triangle', 0.06, 0.35)); },
};
/* Haptics: a tiny buzz on taps and slider steps. Android browsers support it; iPhone Safari
   has no vibration for websites, so there it is sound only. */
const HAPTIC = { tap: 8, toggle: 12, step: 5, submit: [10, 40, 18] as number[] };
function buzz(p: number | number[]) {
  try { if (!matchMedia('(prefers-reduced-motion: reduce)').matches) navigator.vibrate?.(p); } catch { /* not supported */ }
}

export function playSfx(name: string) { if (A.on && A.ctx && SFX[name]) SFX[name](); }

/* ---------- On / off ---------- */
const btn = () => document.querySelector<HTMLButtonElement>('[data-snd]');
async function setOn(on: boolean) {
  try {
    if (on && !A.ctx) build();
    const c = A.ctx; if (!c) return;
    const now = c.currentTime;
    master.gain.cancelScheduledValues(now); master.gain.setValueAtTime(master.gain.value, now);
    if (on) {
      await c.resume();
      A.on = true;
      master.gain.linearRampToValueAtTime(SOUND.musicVolume, now + 1.8);
      if (track) await track.play();
      else { A.next = c.currentTime + 0.08; A.kicks = []; A.timer = window.setInterval(schedule, 25); schedule(); }
      beatLoop = requestAnimationFrame(beatTick);
      if (!eqLoop) eqLoop = requestAnimationFrame(eqTick);
    } else {
      A.on = false; clearInterval(A.timer); cancelAnimationFrame(beatLoop);
      master.gain.linearRampToValueAtTime(0, now + 0.6);
      if (track) setTimeout(() => { if (!A.on) track!.pause(); }, 650);
    }
  } catch { A.on = false; }
  label();
}
function label() {
  const b = btn(); if (!b) return;
  const name = SOUND.tracks[trackIdx]?.title;
  b.classList.toggle('is-on', A.on);
  if (A.on) { b.classList.add('is-used'); try { localStorage.setItem('nk-music-used', '1'); } catch {} }
  b.setAttribute('aria-pressed', String(A.on));
  b.setAttribute('aria-label', (A.on ? 'Pause the soundtrack' : 'Play the soundtrack') + (name ? ` (${name})` : ''));
  b.title = A.on && name ? `Now playing: ${name}` : '';
  b.querySelector('.snd__lbl')!.textContent = A.on ? 'Playing' : 'Click to Play';
}

export function initSound() {
  const b = btn();
  try { if (localStorage.getItem('nk-music-used')) b?.classList.add('is-used'); } catch {}
  b?.addEventListener('click', () => { setOn(!A.on); hint(false); });

  // Interface sounds, wired by delegation so every section gets them without changes.
  document.addEventListener('click', (e) => {
    const el = (e.target as Element).closest('button, a.btn, [role="button"]');
    if (!el || el === b || el.closest('[data-gate]')) return;
    if (el.hasAttribute('aria-pressed')) { playSfx('toggle'); buzz(HAPTIC.toggle); }
    else if (el.matches('button[type="submit"]')) buzz(HAPTIC.tap); // the form decides: sent = chime
    else { playSfx('click'); buzz(HAPTIC.tap); }
  });
  document.addEventListener('change', (e) => {
    if ((e.target as Element).matches('input[type="checkbox"], input[type="radio"], select')) { playSfx('tick'); buzz(HAPTIC.toggle); }
  });
  // Sliders (the ad journey calculator and any other): a tick and a buzz on every step, like a dial clicking.
  const last = new WeakMap<HTMLInputElement, string>();
  document.addEventListener('input', (e) => {
    const r = e.target as HTMLInputElement;
    if (!r.matches?.('input[type="range"]')) return;
    if (last.get(r) === r.value) return;
    last.set(r, r.value); playSfx('step'); buzz(HAPTIC.step);
  });
  document.addEventListener('nk:sound', (e) => {
    const n = (e as CustomEvent).detail; playSfx(n); if (n === 'submit') buzz(HAPTIC.submit);
  });

  initGate();

  // Arrival cue: the music button calls for attention a moment after the page loads.
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let shown = false;
  const nudge = () => { if (shown || A.on || document.documentElement.classList.contains('gate-open')) return; shown = true; hint(true); setTimeout(() => hint(false), 4200); };
  setTimeout(nudge, 1500);
  function hint(on: boolean) {
    document.querySelector('.snd__tip')?.classList.toggle('is-shown', on);
    if (on && !reduce && b) { b.classList.remove('is-calling'); void b.offsetWidth; b.classList.add('is-calling'); }
  }
}

/* ---------- Entry screen ---------- */
function initGate() {
  const gate = document.querySelector<HTMLElement>('[data-gate]');
  if (!gate) return;
  let seen = !SOUND.gate;
  try { seen ||= sessionStorage.getItem('nk-entered') === '1'; } catch {}
  // Deep links (#contact, #prices…) skip the screen: those visitors came for something specific.
  if (seen || location.hash) { gate.remove(); return; }

  const root = document.documentElement;
  gate.hidden = false; root.classList.add('gate-open');
  const enter = gate.querySelector<HTMLButtonElement>('[data-gate-sound]')!;
  // Focus the dialog itself so keyboard users land inside it, without a focus ring drawn round the logo on load.
  gate.tabIndex = -1; gate.focus({ preventScroll: true });

  const close = (withSound: boolean) => {
    if (!root.classList.contains('gate-open')) return;
    root.classList.remove('gate-open'); gate.classList.add('is-gone');
    try { sessionStorage.setItem('nk-entered', '1'); } catch {}
    if (withSound) setOn(true);
    setTimeout(() => gate.remove(), 600);
    removeEventListener('wheel', quiet); removeEventListener('touchmove', quiet); removeEventListener('keydown', key);
  };
  const quiet = () => close(false);
  const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(false); };
  enter.addEventListener('click', () => close(true));
  gate.querySelector('[data-gate-quiet]')!.addEventListener('click', () => close(false));
  // Scrolling is entering too, quietly: nobody gets stuck behind the screen.
  addEventListener('wheel', quiet, { passive: true });
  addEventListener('touchmove', quiet, { passive: true });
  addEventListener('keydown', key);
}
