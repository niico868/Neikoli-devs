// A laptop whose screen and keyboard are joined by accordion bellows, on a bright marigold set.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export default async function build({ width, height, mount }) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(width, height); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true;
  mount.prepend(r.domElement);
  const s = new THREE.Scene(); s.background = new THREE.Color('#f2a516');
  s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.3;
  const cam = new THREE.PerspectiveCamera(32, width / height, 0.1, 80); cam.position.set(-7.6, 5.0, 10.6); cam.lookAt(-0.75, 0.32, 0.1);
  const M = (color, roughness, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, p = s) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  // seamless studio sweep
  const c = [[14, 0], [-5, 0], [-7, .35], [-8.4, 1.5], [-9, 3.4], [-9, 16]].map(([z, y]) => new THREE.Vector3(0, y, z));
  const cp = new THREE.CatmullRomCurve3(c, false, 'catmullrom', .2).getPoints(80), v = [], ix = [];
  cp.forEach((p, i) => { v.push(-40, p.y, p.z, 40, p.y, p.z); if (i) { const a = i * 2; ix.push(a - 2, a - 1, a, a - 1, a + 1, a); } });
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); sg.setIndex(ix); sg.computeVertexNormals();
  add(sg, M('#f0980c', 0.95, 0, { side: THREE.DoubleSide })).castShadow = false;
  // laptop: the hinge runs along x at z = -1.5
  const W = 5.0, D = 3.5, OPEN = 1.5, metal = M('#cdd3da', 0.3, 0.85), black = M('#101318', 0.5, 0.1);
  const lap = new THREE.Group(); lap.position.set(0, 0.16, -1.5); lap.rotation.y = 0.12; s.add(lap);
  add(new RoundedBoxGeometry(W, 0.2, D, 6, 0.09), metal, 0, 0, D / 2, lap);
  const lid = new THREE.Group(); lid.position.y = 0.12; lid.rotation.x = -OPEN; lap.add(lid);
  add(new RoundedBoxGeometry(W, 0.12, D, 6, 0.06), metal, 0, 0, D / 2, lid);
  add(new RoundedBoxGeometry(W - .16, 0.03, D - .16, 4, .01), black, 0, -.06, D / 2, lid);
  add(new THREE.PlaneGeometry(W - .4, D - .4), new THREE.MeshBasicMaterial({ color: '#4c7dff', toneMapped: false }), 0, -.08, D / 2, lid).rotation.x = Math.PI / 2;
  // keys along the front, black and white like a piano
  const white = M('#fbf8f0', 0.32), n = 15, kw = (W - .5) / n;
  for (let i = 0; i < n; i++) { add(new RoundedBoxGeometry(kw - .035, .12, 1.05, 4, .035), white, -W / 2 + .25 + kw * (i + .5), .14, D - .68, lap);
    if (i < n - 1 && ![2, 6, 9, 13].includes(i)) add(new RoundedBoxGeometry(kw * .56, .15, .62, 4, .03), black, -W / 2 + .25 + kw * (i + 1), .24, D - .92, lap); }
  // bellows: a fan of folds from the hinge, joining deck and screen
  const F = 9, rows = F * 2 + 1, H = 2.12, B = W / 2 - .22, pos = [], idx = [], edge = [];
  const a0 = .07, a1 = OPEN - .06;
  for (let k = 0; k < rows; k++) { const a = a0 + (a1 - a0) * k / (rows - 1), out = k % 2, R = out ? H : H - .34, w = out ? B : B - .3;
    const P = [[-w, .12], [-w, R], [w, R], [w, .12]].map(([x, q]) => new THREE.Vector3(x, .12 + Math.sin(a) * q, Math.cos(a) * q)); edge.push(out ? P : null);
    P.forEach((p) => pos.push(p.x, p.y, p.z)); if (k) for (let j = 0; j < 3; j++) { const q = (k - 1) * 4 + j; idx.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); } }
  let bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bg.setIndex(idx); bg = bg.toNonIndexed(); bg.computeVertexNormals();
  add(bg, M('#c3122b', 0.5, 0.05, { side: THREE.DoubleSide, flatShading: true }), 0, 0, 0, lap);
  const gold = M('#fff0cf', 0.35, 0.2), brass = M('#f7c65a', 0.22, 1);
  const rod = (a, b, t, m) => { const d = b.clone().sub(a), o = add(new THREE.CylinderGeometry(t, t, d.length(), 12), m, 0, 0, 0, lap); o.position.copy(a).add(b).multiplyScalar(.5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); };
  for (const P of edge) if (P) { rod(P[0], P[1], .026, gold); rod(P[1], P[2], .026, gold); rod(P[2], P[3], .026, gold); for (const q of [P[1], P[2]]) { add(new THREE.SphereGeometry(.062, 20, 16), brass, q.x, q.y, q.z, lap); } }
  // light: hard warm key for a long shadow, blue from the screen side
  const key = new THREE.SpotLight('#fff1d6', 1300, 0, 0.5, 0.5, 2); key.position.set(-9, 9.5, -3.5); key.target.position.set(0, .6, 0); key.castShadow = true; key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0003; key.shadow.normalBias = .02; key.shadow.radius = 5; s.add(key, key.target);
  const sun = new THREE.DirectionalLight('#ffe2ad', 1.5); sun.position.set(-5, 6, 9); s.add(sun);
  const scr = new THREE.PointLight('#4c7dff', 10, 5, 2); scr.position.set(0, 3.0, 0); s.add(scr);
  r.render(s, cam);
}
