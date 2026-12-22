/**
 * Site-wide background: a slow fog in the Nexus Forge blues, seen through frosted glass.
 *
 * - The fog drifts on its own, bends toward the cursor (or follows phone tilt where allowed),
 *   and slides to a new part of the gradient as the page scrolls.
 * - One fixed WebGL canvas behind everything, drawn at well under screen resolution
 *   (the fog is soft anyway), paused when the tab is hidden.
 * - Reduced motion: one still frame, nothing moves.
 * - No WebGL: the plain paper ground shows, nothing breaks.
 *
 * Everything worth tuning is in FOG below.
 */

export const FOG = {
  /** Ground, then the fog colours (sampled from the Nexus Forge logo). */
  ground: '#f4f1ea',
  electric: '#1e9bf0',
  deep: '#0b2f6b',
  highlight: '#3ceafc',
  /** How frosted the glass is. 0 = full-strength fog, 1 = plain ground. Nico picked ~0.72. */
  glass: 0.72,
  /** Drift speed of the fog. */
  speed: 0.045,
  /** How strongly the fog bends toward the cursor. */
  cursorPull: 0.22,
  /** How far the fog travels from the top of the page to the bottom. */
  scrollTravel: 2.2,
  /** Render scale: fraction of screen pixels drawn (phones / desktop). */
  scalePhone: 0.4,
  scaleDesktop: 0.55,
};

const VS = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FS = `precision mediump float;
uniform vec2 uRes,uM;uniform float uT,uScroll,uGlass,uPull,uBeat;uniform vec3 c0,c1,c2,c3;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*n(p);p=p*2.03+17.1;a*=.5;}return v;}
void main(){
  vec2 uv=gl_FragCoord.xy/uRes;float asp=uRes.x/uRes.y;
  vec2 p=vec2(uv.x*asp,uv.y),m=vec2(uM.x*asp,uM.y);
  float d=distance(p,m),pull=exp(-d*d*5.);
  p-=(p-m)*uPull*pull;
  float t=uT;
  vec2 q=vec2(fbm(p*1.3+vec2(t,-t)+uScroll*.8),fbm(p*1.3+vec2(5.2,1.3)-t));
  float f=fbm(p*1.1+q*1.8+vec2(uScroll*1.6,-uScroll*.6));
  vec3 col=mix(c0,c1,smoothstep(.38,.78,f));
  col=mix(col,c2,smoothstep(.55,.9,f+q.x*.25));
  col=mix(col,c3,smoothstep(.72,1.,f+q.y*.3)*.8);
  col=mix(col,mix(c2,c3,.4),pull*(.2+.45*uBeat));
  col=mix(col,c0,uGlass);
  float band=(uv.x+uv.y*.6)-(.55+uScroll*.18);
  col+=vec3(1.)*.05*uGlass*exp(-band*band*18.);
  col+=vec3(1.)*.04*uGlass*pull;
  col+=(h(gl_FragCoord.xy+fract(uT*20.)*91.)-.5)*.02;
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
  gl.uniform3fv(U('c0'), rgb(FOG.ground));
  gl.uniform3fv(U('c1'), rgb(FOG.electric));
  gl.uniform3fv(U('c2'), rgb(FOG.deep));
  gl.uniform3fv(U('c3'), rgb(FOG.highlight));

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const size = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const s = dpr * (innerWidth < 700 ? FOG.scalePhone : FOG.scaleDesktop);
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

  addEventListener('resize', size);
  size();
  canvas.classList.add('is-on');
  if (still) return;

  addEventListener('pointermove', (e) => { aim.x = e.clientX / innerWidth; aim.y = 1 - e.clientY / innerHeight; }, { passive: true });
  // Android sends tilt freely; iPhone only after a permission prompt, which we don't force.
  addEventListener('deviceorientation', (e) => {
    if (e.gamma == null || e.beta == null) return;
    aim.x = Math.min(1, Math.max(0, 0.5 + e.gamma / 60));
    aim.y = Math.min(1, Math.max(0, 0.5 - (e.beta - 45) / 60));
  }, { passive: true });

  // The soundtrack (src/scripts/sound.ts) sends a beat on every kick: the glow by the cursor pulses.
  document.addEventListener('nk:beat', () => { beat = 1; });

  const t0 = performance.now();
  let running = true;
  const frame = (now: number) => {
    if (!running) return;
    mouse.x += (aim.x - mouse.x) * 0.06; mouse.y += (aim.y - mouse.y) * 0.06;
    const max = document.documentElement.scrollHeight - innerHeight;
    const target = max > 0 ? (scrollY / max) * FOG.scrollTravel : 0;
    scroll += (target - scroll) * 0.08;
    beat *= 0.9;
    draw((now - t0) / 1000);
    requestAnimationFrame(frame);
  };
  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(frame);
  });
  requestAnimationFrame(frame);
}
