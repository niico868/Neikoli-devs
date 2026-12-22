/**
 * Site-wide background: a coral-red silk ribbon that curls and flows, seen through frosted glass.
 *
 * - The ribbon flows on its own, its curl leans toward the cursor (or follows phone tilt where
 *   allowed), and it travels as the page scrolls.
 * - One fixed WebGL canvas behind everything, drawn at well under screen resolution
 *   (the fog is soft anyway), paused when the tab is hidden.
 * - Reduced motion: one still frame, nothing moves.
 * - No WebGL: the plain paper ground shows, nothing breaks.
 *
 * Everything worth tuning is in FOG below.
 */

export const FOG = {
  /** Colours recreated from Grainient "Animated Gradient 97" (Nico's pick): a soft coral-red silk
   *  ribbon that curls over itself on a pale ice ground. Recreated in code, not their video file. */
  colors: {
    ground: '#edf2f3', // pale ice
    halo:   '#f6d9d6', // blush around the ribbon
    pink:   '#f2aaa8', // ribbon body
    coral:  '#f2603f', // hot core, strongest toward the lower right
    rim:    '#e8304a', // red edge on the inside of the curl
    slate:  '#93a3ad', // cool corner, lower right
    peach:  '#f8dcc4', // warm corner, lower left
  },
  /** How frosted the glass is. 0 = full strength, 1 = plain ground. */
  glass: 0.3,
  /** Speed of the flow (1 is about the original's pace; the site runs it slower). */
  speed: 0.35,
  /** How strongly the curl leans toward the cursor (0 to 1). */
  cursorPull: 0.25,
  /** How far the ribbon travels from the top of the page to the bottom. */
  scrollTravel: 2.2,
  /** Render scale: fraction of screen pixels drawn (phones / desktop). */
  scalePhone: 0.4,
  scaleDesktop: 0.55,
  /** Frames drawn per second. The ribbon moves slowly, so 30 looks the same as 60 at half the work. */
  fps: 30,
  /** Weak devices (html[data-perf="low"], or measured lag): lower resolution and frame rate. */
  lowScale: 0.25,
  lowFps: 20,
};

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision mediump float;
uniform vec2 uRes,uM;uniform float uT,uScroll,uGlass,uPull,uBeat;
uniform vec3 cGround,cHalo,cPink,cCoral,cRim,cSlate,cPeach;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;
  vec2 p=(uv-.5)*vec2(asp,1.);
  float t=uT;
  // vortex centre drifts on its own, leans toward the cursor, and travels with scroll
  vec2 m=(uM-.5)*vec2(asp,1.);
  vec2 c=vec2(.12*sin(t*.7)-.05,.06*cos(t*.53)+.04)+uScroll*vec2(-.12,.05);
  c=mix(c,m,uPull);
  vec2 q=p-c;float r=length(q);
  // the curl: rotation that is strongest at the centre and fades out
  float curl=(1.5+.5*sin(t*.4))*exp(-r*r*4.);
  q=rot(curl+t*.15)*q;
  vec2 qb=rot(-.55)*q; // the band runs from upper left to lower right
  // a thick ribbon sweeping across, its spine a slow wave
  float wave=.22*sin(qb.x*1.8+t*.9+uScroll*2.)+.06*sin(qb.x*3.3-t*.6);
  float d=qb.y-wave-.02;
  float w=.24+.07*sin(t*.5+qb.x*1.7)+.08*smoothstep(0.,.6,p.x-p.y);
  float band=exp(-d*d/(w*w));
  float halo=exp(-d*d/(w*w*6.));
  float core=exp(-(d+.06)*(d+.06)/(w*w*.45));
  // warmer and thicker toward the lower right, like the original's tail
  float tail=smoothstep(-.05,.6,p.x-p.y*.8);
  vec3 col=cGround;
  col=mix(col,cPeach,smoothstep(.2,1.,(1.-uv.x)*(1.-uv.y))*.55);
  col=mix(col,cSlate,smoothstep(.45,1.1,uv.x*(1.-uv.y)*1.6)*.6);
  col=mix(col,cHalo,halo*.8);
  col=mix(col,cPink,band*.75);
  col=mix(col,cCoral,core*tail*.95);
  // the bright red rim on the inner edge of the curl
  float rim=exp(-pow((r-.12-.02*sin(t))*12.,2.))*smoothstep(.2,.7,band)*(1.-tail*.6)*smoothstep(-.1,.7,sin(atan(q.y,q.x)+t*.3));
  col=mix(col,cRim,rim*.55);
  col=mix(col,cCoral,uBeat*.15*halo);
  col=mix(col,cGround,uGlass);
  col+=(h(gl_FragCoord.xy+fract(uT*20.)*91.)-.5)*.03;
  gl_FragColor=vec4(col,1.);
}`;

const rgb = (hex: string) => {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

export function initBackground() {
  const canvas = document.querySelector<HTMLCanvasElement>('.bg-fog');
  if (!canvas) return;
  const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) { canvas.remove(); return; }

  const shader = (type: number, src: string) => {
    const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (k: string) => gl.getUniformLocation(prog, k);
  const uRes = U('uRes'), uM = U('uM'), uT = U('uT'), uScroll = U('uScroll'), uBeat = U('uBeat');
  gl.uniform1f(U('uGlass'), FOG.glass);
  gl.uniform1f(U('uPull'), FOG.cursorPull);
  for (const [k, v] of Object.entries(FOG.colors)) gl.uniform3fv(U('c' + k[0].toUpperCase() + k.slice(1)), rgb(v));

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Device tier from src/scripts/device.ts when present (html[data-perf="low"]); otherwise we measure.
  const low = () => document.documentElement.dataset.perf === 'low';
  let shrink = 1, maxScroll = 1;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const base = innerWidth < 700 ? FOG.scalePhone : FOG.scaleDesktop;
    const s = dpr * (low() ? Math.min(base, FOG.lowScale) : base) * shrink;
    canvas.width = Math.round(innerWidth * s); canvas.height = Math.round(innerHeight * s);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(uRes, canvas.width, canvas.height);
    if (still) draw(20);
  };

  const mouse = { x: 0.7, y: 0.6 }, aim = { x: 0.7, y: 0.6 };
  let scroll = 0, beat = 0;
  const draw = (t: number) => {
    gl.uniform1f(uT, t * FOG.speed);
    gl.uniform2f(uM, mouse.x, mouse.y);
    gl.uniform1f(uScroll, scroll);
    gl.uniform1f(uBeat, beat);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const measure = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight); };
  addEventListener('resize', () => { size(); measure(); });
  addEventListener('load', measure);
  size(); measure();
  new MutationObserver(size).observe(document.documentElement, { attributes: true, attributeFilter: ['data-perf'] });
  canvas.classList.add('is-on');
  if (still) return;

  addEventListener('pointermove', (e) => { aim.x = e.clientX / innerWidth; aim.y = 1 - e.clientY / innerHeight; }, { passive: true });
  // Android sends tilt freely; iPhone only after a permission prompt, which we don't force.
  addEventListener('deviceorientation', (e) => {
    if (e.gamma == null || e.beta == null) return;
    aim.x = Math.min(1, Math.max(0, 0.5 + e.gamma / 60));
    aim.y = Math.min(1, Math.max(0, 0.5 - (e.beta - 45) / 60));
  }, { passive: true });

  // The soundtrack (src/scripts/sound.ts) sends a beat on every kick: the ribbon's glow pulses.
  document.addEventListener('nk:beat', () => { beat = 1; });

  const t0 = performance.now();
  let running = true, last = 0, frozen = false;
  // Lag guard: if frames keep arriving late, draw fewer pixels; if that is still slow, hold a still frame.
  let slow = 0, seen = 0;
  const watch = (dt: number) => {
    if (dt > 200) return; // tab switch or a one-off hitch
    seen++; if (dt > 45) slow++;
    if (seen < 60) return;
    if (slow > 20) {
      if (shrink > 0.5) { shrink *= 0.7; size(); }
      else { frozen = true; }
    }
    seen = slow = 0;
  };
  const frame = (now: number) => {
    if (!running || frozen) return;
    requestAnimationFrame(frame);
    const gap = 1000 / (low() ? FOG.lowFps : FOG.fps);
    if (now - last < gap - 2) return;
    if (last) watch(now - last);
    last = now;
    mouse.x += (aim.x - mouse.x) * 0.11; mouse.y += (aim.y - mouse.y) * 0.11;
    const target = (scrollY / maxScroll) * FOG.scrollTravel;
    scroll += (target - scroll) * 0.15;
    beat *= 0.8; // per drawn frame (30 fps)
    draw((now - t0) / 1000);
  };
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) { last = 0; requestAnimationFrame(frame); }
  });
  requestAnimationFrame(frame);
}
