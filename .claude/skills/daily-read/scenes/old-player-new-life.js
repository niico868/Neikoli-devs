// A small, scuffed handheld lying on a violet floor; a column of glowing app tiles bursts out of its screen.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export default async function build({ width, height, mount }) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(width, height); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.1; r.shadowMap.enabled = true; mount.prepend(r.domElement);
  const s = new THREE.Scene(); s.background = new THREE.Color('#120726'); s.fog = new THREE.Fog('#120726', 13, 26);
  s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.22;
  const cam = new THREE.PerspectiveCamera(34, width / height, 0.1, 80); cam.position.set(0, 4.6, 12.6); cam.lookAt(0, -.25, 0);
  const M = (color, roughness, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, p = s) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  let seed = 23; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  add(new THREE.PlaneGeometry(80, 60), M('#2b1257', 0.38, 0.25)).rotation.x = -Math.PI / 2;
  // handheld: chunky, grey, two side buttons and a round pad
  const d = new THREE.Group(); d.position.set(0, .5, .6); d.rotation.set(.2, .32, 0); s.add(d);
  add(new RoundedBoxGeometry(2.5, .42, 3.9, 8, .2), M('#b9b4c4', .42, .7), 0, 0, 0, d);
  add(new RoundedBoxGeometry(2.3, .06, 3.7, 6, .03), M('#17131f', .25, .2), 0, .2, 0, d);
  add(new THREE.PlaneGeometry(1.95, 2.35), new THREE.MeshBasicMaterial({ color: '#fff3ff', toneMapped: false }), 0, .24, -.45, d).rotation.x = -Math.PI / 2;
  for (const x of [-.55, 0, .55]) add(new THREE.CylinderGeometry(.17, .17, .06, 40), M('#6b6478', .5, .3), x, .25, 1.35, d);
  // tiles: small and tight at the screen, large and loose above
  const cols = ['#ff3d8b', '#19d3ff', '#ffffff', '#ff8a2a', '#7cf05a', '#8f6bff'], N = 46;
  for (let i = 0; i < N; i++) { const t = (i + .5) / N, k = Math.pow(t, .85), y = 1.05 + k * 2.35, a = i * 2.399, R = .3 + k * 2.5 * Math.sqrt(.25 + .75 * rnd()), z = .22 + k * .42, c = cols[i % 6];
    const o = add(new RoundedBoxGeometry(z, z, z * .24, 5, z * .11), M(c, .28, 0, { emissive: c, emissiveIntensity: .38 }), Math.cos(a) * R, y, .2 + Math.sin(a) * R * .55);
    o.rotation.set((rnd() - .5) * .8, (rnd() - .5) * .9, (rnd() - .5) * .8); }
  // light pouring out of the screen
  for (let i = 0; i < 8; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(2.2 + i * .22, .6 + i * .06, 5, 64, 1, true), new THREE.MeshBasicMaterial({ color: '#d59bff', transparent: true, opacity: .022, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); c.position.set(0, 3.2, .1); s.add(c); }
  const p1 = new THREE.PointLight('#f2c4ff', 16, 12, 2); p1.position.set(0, 1.9, .3); s.add(p1);
  const key = new THREE.SpotLight('#ffe9ff', 300, 0, .45, .8, 2); key.position.set(-5, 9, 8); key.target.position.set(0, .8, 0); key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -.0004; s.add(key, key.target);
  const rim = new THREE.SpotLight('#19d3ff', 260, 0, .6, 1, 2); rim.position.set(7, 4, -5); rim.target.position.set(0, .6, 0); s.add(rim, rim.target);
  r.render(s, cam);
}
