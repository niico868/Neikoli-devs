/**
 * Device check: is this phone or computer strong enough for heavy extras?
 *
 * Any part of the site can ask before turning on something costly (live site previews,
 * extra shader layers, physics). Usage:
 *
 *   import { deviceTier, onDowngrade } from '../scripts/device';
 *   if ((await deviceTier()) === 'high') startHeavyThing();
 *   onDowngrade(() => stopHeavyThing());   // the device started lagging later on
 *
 * How it decides, in order:
 *   1. Quick hints the browser gives away for free: reduced motion, data saver, slow network,
 *      little memory and few processor cores. Memory is only reported by Chrome, Edge and
 *      Samsung Internet; Safari (every iPhone) and Firefox report nothing, so they rely on step 2.
 *   2. A short smoothness test: count frames for about a second while the page is idle.
 *      This is the only check that works on every browser, iPhones included.
 *   3. While the visitor browses, a watcher keeps counting dropped frames. If the page
 *      starts lagging, the tier drops to 'low' and everything registered with onDowngrade
 *      switches off. It never goes back up during a visit.
 *
 * What it can't see: free storage space, battery level (Safari and Firefox hide it),
 * other apps running, or how hot the phone is. Lag from any of those still shows up in step 3.
 *
 * The result is also written to <html data-perf="low|high"> so CSS can branch on it.
 */

export type Tier = 'low' | 'high';

/** Thresholds. Tune here, not in the callers. */
export const DEVICE = {
  minMemoryGb: 4,          // Chromium only. Phones under 4 GB are budget phones.
  minCores: 4,             // navigator.hardwareConcurrency
  testMs: 1000,            // length of the idle smoothness test
  maxSlowFrameShare: 0.1,  // more than 10% of frames over 34 ms (under 30 fps) counts as slow
  watchWindowMs: 3000,     // the browsing watcher judges every 3 s
  watchStrikes: 2,         // two laggy windows in a row = downgrade
};

type Conn = { saveData?: boolean; effectiveType?: string };
type Nav = Navigator & { connection?: Conn; deviceMemory?: number };

let tier: Tier | null = null;
let pending: Promise<Tier> | null = null;
const listeners: Array<() => void> = [];

/** Reasons the quick hints alone say 'low'. Empty means nothing ruled it out. */
export function quickHints(): string[] {
  const n = navigator as Nav;
  const why: string[] = [];
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) why.push('reduced motion');
  if (n.connection?.saveData) why.push('data saver');
  if (/(^|-)(2g|3g)$/.test(n.connection?.effectiveType ?? '')) why.push('slow network');
  if (n.deviceMemory !== undefined && n.deviceMemory < DEVICE.minMemoryGb) why.push(`${n.deviceMemory} GB memory`);
  if (n.hardwareConcurrency && n.hardwareConcurrency < DEVICE.minCores) why.push(`${n.hardwareConcurrency} cores`);
  return why;
}

/** Share of frames slower than 34 ms over the given time. */
function sampleFrames(ms: number): Promise<number> {
  return new Promise((done) => {
    let last = 0, slow = 0, count = 0;
    const start = performance.now();
    const step = (t: number) => {
      if (last) { count++; if (t - last > 34) slow++; }
      last = t;
      if (t - start < ms) requestAnimationFrame(step);
      else done(count ? slow / count : 1);
    };
    requestAnimationFrame(step);
  });
}

function set(next: Tier) {
  const was = tier;
  tier = next;
  document.documentElement.dataset.perf = next;
  if (was === 'high' && next === 'low') listeners.splice(0).forEach((f) => f());
}

/** Keep an eye on smoothness while the visitor scrolls; downgrade if it keeps lagging. */
function watch() {
  let strikes = 0;
  const loop = async () => {
    if (tier !== 'high') return;
    if (document.hidden) { setTimeout(loop, DEVICE.watchWindowMs); return; }
    const share = await sampleFrames(DEVICE.watchWindowMs);
    strikes = share > DEVICE.maxSlowFrameShare ? strikes + 1 : 0;
    if (strikes >= DEVICE.watchStrikes) set('low');
    else loop();
  };
  loop();
}

/** 'high' or 'low' for this visit. The test runs once; later calls get the same answer. */
export function deviceTier(): Promise<Tier> {
  if (tier) return Promise.resolve(tier);
  if (pending) return pending;
  pending = (async () => {
    if (quickHints().length) { set('low'); return 'low' as Tier; }
    // Wait for the page to settle so its own start-up work doesn't count against the device.
    await new Promise<void>((r) => ('requestIdleCallback' in window
      ? (window as Window & { requestIdleCallback: (cb: () => void, o?: { timeout: number }) => void }).requestIdleCallback(() => r(), { timeout: 2500 })
      : setTimeout(r, 1200)));
    const share = await sampleFrames(DEVICE.testMs);
    const result: Tier = share > DEVICE.maxSlowFrameShare ? 'low' : 'high';
    set(result);
    if (result === 'high') watch();
    return result;
  })();
  return pending;
}

/** Run once if the device is later found to be lagging. */
export function onDowngrade(fn: () => void) {
  if (tier === 'low') fn();
  else listeners.push(fn);
}
