// A steel safe wrapped like a Christmas gift stands open in the snow; green code streams out. A blank staff badge hangs from the handle.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export default async function build({ width, height, mount }) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(width, height); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.shadowMap.enabled = true;
  mount.prepend(r.domElement);
  const s = new THREE.Scene(); s.background = new THREE.Color('#04121a'); s.fog = new THREE.Fog('#04121a', 12, 30);
  s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.28;
  const cam = new THREE.PerspectiveCamera(33, width / height, 0.1, 80); cam.position.set(1.2, 1.25, 14.2); cam.lookAt(.66, .98, 0);
  let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const M = (color, roughness, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, p = s) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  // snow
  const sg = new THREE.PlaneGeometry(60, 40, 240, 160), sp = sg.attributes.position;
  for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i); sp.setZ(i, Math.sin(x * .6) * .09 + Math.sin(y * .8 + x * .3) * .09 + rnd() * .025); }
  sg.computeVertexNormals(); add(sg, M('#a9cbe0', .9), 0, -.12, 0).rotation.x = -Math.PI / 2;
  // safe body, built from walls so the inside is hollow
  const g = new THREE.Group(); g.position.set(-.55, 0, 0); g.rotation.y = .34; s.add(g);
  const steel = M('#7f8d99', .34, .85), dark = M('#10231c', .7, .2), W = 3.2, H = 3.1, D = 2.7, t = .26;
  add(new RoundedBoxGeometry(W, t, D, 5, .08), steel, 0, t / 2, 0, g); add(new RoundedBoxGeometry(W, t, D, 5, .08), steel, 0, H - t / 2, 0, g);
  for (const x of [-1, 1]) add(new RoundedBoxGeometry(t, H, D, 5, .08), steel, x * (W - t) / 2, H / 2, 0, g);
  add(new THREE.BoxGeometry(W - .1, H - .1, t), dark, 0, H / 2, -D / 2 + t / 2, g);
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W - 2 * t, H - 2 * t), new THREE.MeshBasicMaterial({ color: '#0c8a55', toneMapped: false })); back.position.set(0, H / 2, -D / 2 + t + .02); g.add(back);
  // ribbon and bow
  const red = M('#d3121f', .36, .05, { side: THREE.DoubleSide });
  add(new RoundedBoxGeometry(.5, .05, D + .08, 3, .02), red, 0, H + .02, 0, g);
  for (const x of [-1, 1]) add(new RoundedBoxGeometry(.05, H, .5, 3, .02), red, x * (W / 2 + .015), H / 2, 0, g);
  add(new RoundedBoxGeometry(W + .08, .05, .5, 3, .02), red, 0, H + .03, 0, g);
  const loop = (a, L) => { const c = new THREE.CatmullRomCurve3([[0, 0, 0], [.45 * L, .42 * L, .1], [.98 * L, .5 * L, .05], [1.05 * L, .14 * L, 0], [.5 * L, .02, -.05]].map(p => new THREE.Vector3(...p)), true); const n = 60, v = [], ix = [];
    for (let i = 0; i <= n; i++) { const p = c.getPoint(i / n), w = .1 + .17 * Math.sin(Math.PI * i / n); v.push(p.x, p.y, p.z - w, p.x, p.y, p.z + w); if (i < n) ix.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2); }
    const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); b.setIndex(ix); b.computeVertexNormals(); const m = add(b, red, 0, H + .06, .25, g); m.rotation.y = a; return m; };
  loop(0, 1.5); loop(Math.PI, 1.5); loop(.9, 1); loop(Math.PI - .9, 1); add(new THREE.SphereGeometry(.2, 32, 24), red, 0, H + .2, .25, g).scale.set(1, .85, 1);
  // door, hinged on the left, swung open
  const d = new THREE.Group(); d.position.set(-W / 2, 0, D / 2); d.rotation.y = -2.25; g.add(d);
  add(new RoundedBoxGeometry(W, H, .3, 5, .08), steel, W / 2, H / 2, .1, d);
  add(new RoundedBoxGeometry(W - .5, H - .5, .12, 4, .05), M('#55626d', .4, .8), W / 2, H / 2, -.1, d);
  for (const y of [.75, 1.55, 2.35]) { const b = add(new THREE.CylinderGeometry(.09, .09, .5, 24), M('#e8edf0', .18, 1), W + .05, y, .05, d); b.rotation.z = Math.PI / 2; }
  // code: rows of light flowing out and up to the right
  const cols = ['#39ff9a', '#39ff9a', '#9dffd0', '#ffd257', '#ffffff'];
  const path = new THREE.CatmullRomCurve3([[-.5, 1.5, .1], [.5, 1.52, 1.5], [2.2, 1.8, 1.9], [4.4, 2.45, 1.2], [7.4, 3.6, -.6]].map(p => new THREE.Vector3(...p)));
  for (let row = 0; row < 11; row++) { let u = .05 + rnd() * .05; while (u < .97) { const L = .18 + rnd() * .62, p = path.getPoint(u), q = path.getTangent(u), k = 1 + u * .35, c = cols[Math.floor(rnd() * 5)];
    const o = new THREE.Mesh(new RoundedBoxGeometry(L, .1, .05, 3, .024), new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: true, opacity: 1 - Math.max(0, u - .72) * 2.6 }));
    o.position.set(p.x, p.y + (row - 5) * .2 * k + (rnd() - .5) * .03, p.z + (rnd() - .5) * .25); o.rotation.y = -Math.atan2(q.z, q.x); o.rotation.z = Math.atan2(q.y, Math.hypot(q.x, q.z)) * .9; s.add(o); u += (L + .16) / 9.2; } }
  // badge on a lanyard, hanging from the door bolt
  const bd = new THREE.Group(); d.add(bd); bd.position.set(W + .2, 2.38, .05); bd.rotation.y = 2.25 - .3; bd.scale.setScalar(1.1);
  const strap = M('#ffb52e', .6, 0, { side: THREE.DoubleSide });
  for (const x of [-1, 1]) { const b = add(new THREE.BoxGeometry(.07, .62, .015), strap, x * .09, -.28, .12, bd); b.rotation.z = x * .28; }
  add(new RoundedBoxGeometry(.72, .95, .05, 4, .06), M('#f6f3ea', .45), 0, -1.06, .12, bd); add(new THREE.BoxGeometry(.72, .17, .012), M('#d3121f', .5), 0, -.74, .15, bd);
  const ink = M('#33424d', .6); add(new THREE.CircleGeometry(.105, 32), ink, 0, -.98, .149, bd); const sh = add(new THREE.CircleGeometry(.19, 32, 0, Math.PI), ink, 0, -1.28, .149, bd); sh.scale.y = .8; add(new THREE.BoxGeometry(.42, .04, .01), ink, 0, -1.4, .15, bd);
  // snowy firs with warm lights
  for (const [x, z, h] of [[-6.2, -7, 4.6], [-2.6, -9, 5.4], [3.4, -8, 4.4], [6.3, -6.5, 5.2], [9.2, -9, 5.6]]) { for (let k = 0; k < 4; k++) { const c = add(new THREE.ConeGeometry(h * .3 * (1 - k * .2), h * .38, 40), M('#12503b', .85), x, .6 + k * h * .2, z); c.rotation.y = k; }
    for (let i = 0; i < 26; i++) { const v = rnd(), a = rnd() * Math.PI, R = h * .2 * (1 - v) + .03; const b = new THREE.Mesh(new THREE.SphereGeometry(.055, 12, 10), new THREE.MeshBasicMaterial({ color: ['#ffd257', '#ff6a55', '#fff3d0'][i % 3], toneMapped: false, fog: false })); b.position.set(x + Math.cos(a) * R, .4 + v * h * .85, z + Math.sin(a) * R + .1); s.add(b); } }
  // falling snow
  const f = []; for (let i = 0; i < 700; i++) f.push((rnd() - .5) * 18, rnd() * 8, -6 + rnd() * 12); const fg = new THREE.BufferGeometry(); fg.setAttribute('position', new THREE.Float32BufferAttribute(f, 3));
  s.add(new THREE.Points(fg, new THREE.PointsMaterial({ color: '#dff2ff', size: .035, transparent: true, opacity: .7, depthWrite: false })));
  // light
  const key = new THREE.SpotLight('#e6f3ff', 520, 0, .24, .9, 2); key.position.set(4, 9, 9); key.target.position.set(-.8, 1.4, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; s.add(key, key.target);
  const rim = new THREE.SpotLight('#ff5a4a', 260, 0, .7, 1, 2); rim.position.set(-9, 5, -2); rim.target.position.set(-1, 1.5, 0); s.add(rim, rim.target);
  const p1 = new THREE.PointLight('#39ff9a', 16, 9, 2); p1.position.set(-.5, 1.5, .2); s.add(p1); const p2 = new THREE.PointLight('#39ff9a', 14, 9, 2); p2.position.set(3, 1.2, 1.8); s.add(p2);
  r.render(s, cam);
}
