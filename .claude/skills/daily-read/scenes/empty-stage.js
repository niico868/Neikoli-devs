// Example scene: a singer who isn't there. A hat and glasses float over a stage microphone.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
export default async function build({ width, height, mount }) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(width, height); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.15; r.shadowMap.enabled = true;
  mount.prepend(r.domElement);
  const s = new THREE.Scene(); s.background = new THREE.Color('#0a0304'); s.fog = new THREE.Fog('#12040a', 9, 22);
  s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.16;
  const cam = new THREE.PerspectiveCamera(32, width / height, 0.1, 60); cam.position.set(0.5, 1.75, 8.2); cam.lookAt(0.1, 1.95, 0);
  const M = (color, roughness, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, p = s) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  // stage floor and pleated curtain
  const floor = add(new THREE.PlaneGeometry(40, 30), M('#2a0d0c', 0.32, 0.15)); floor.rotation.x = -Math.PI / 2;
  const cg = new THREE.PlaneGeometry(26, 9, 900, 1), cp = cg.attributes.position;
  for (let i = 0; i < cp.count; i++) { const x = cp.getX(i); cp.setZ(i, Math.sin(x * 5.2 + Math.sin(x * 1.3) * 1.6) * 0.28 + Math.sin(x * 11) * 0.05); }
  cg.computeVertexNormals(); add(cg, M('#7d0d13', 0.78), 0, 4.4, -4.2);
  // hat
  const hat = new THREE.Group(); hat.position.set(0.05, 3.02, 0); hat.rotation.set(0.16, 0.35, -0.1); s.add(hat);
  const pts = [[0, .5], [.16, .47], [.3, .5], [.38, .46], [.42, .34], [.47, .06], [.5, 0], [.72, -.03], [.86, .02], [.9, .05], [.86, .0], [.7, -.06], [.48, -.04]].map(([a, b]) => new THREE.Vector2(a, b));
  const felt = M('#3a2a24', 0.88, 0, { side: THREE.DoubleSide });
  const crown = add(new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(90), 96), felt, 0, 0, 0, hat); crown.scale.set(1, 1.08, 1.14);
  const band = add(new THREE.CylinderGeometry(.452, .492, .13, 96, 1, true), M('#8b0f14', 0.45), 0, .1, 0, hat); band.scale.z = 1.14;
  // glasses
  const gl = new THREE.Group(); gl.position.set(0.17, 2.58, 0.47); gl.rotation.set(0.05, 0.35, -0.05); s.add(gl);
  const rim = M('#d8a657', 0.2, 1), lens = new THREE.MeshPhysicalMaterial({ color: '#160607', roughness: 0.05, metalness: 0.3, clearcoat: 1 });
  for (const x of [-.2, .2]) { add(new THREE.TorusGeometry(.155, .014, 16, 64), rim, x, 0, 0, gl); const l = add(new THREE.SphereGeometry(.4, 48, 24, 0, 6.3, 0, .39), lens, x, 0, -.365, gl); l.rotation.x = Math.PI / 2;
    const arm = add(new THREE.CylinderGeometry(.011, .011, .62), rim, x * 1.78, 0.02, -.31, gl); arm.rotation.x = Math.PI / 2; }
  const br = add(new THREE.TorusGeometry(.055, .011, 12, 32, Math.PI), rim, 0, 0.01, 0, gl);
  // vintage microphone
  const mic = new THREE.Group(); mic.position.set(-0.2, 1.98, 1.05); mic.rotation.set(-0.32, 0.3, 0.05); s.add(mic);
  const chrome = M('#e9e4de', 0.16, 1), dark = M('#0d0b0b', 0.7);
  add(new THREE.CapsuleGeometry(.2, .3, 16, 48), dark, 0, 0, 0, mic).scale.z = .8;
  for (let i = -5; i <= 5; i++) { const y = i * .062, k = Math.abs(y) > .15 ? Math.sqrt(Math.max(.02, .046 - (Math.abs(y) - .15) ** 2)) : .215; const t = add(new THREE.TorusGeometry(k, .014, 12, 64), chrome, 0, y, 0, mic); t.rotation.x = Math.PI / 2; t.scale.y = .82; }
  for (const x of [-.075, 0, .075]) add(new THREE.CapsuleGeometry(.017, .56, 8, 16), chrome, x, 0, .165 - Math.abs(x) * .25, mic);
  add(new THREE.CylinderGeometry(.09, .06, .16, 32), chrome, 0, -.42, 0, mic);
  add(new THREE.CylinderGeometry(.026, .026, 1.62, 24), chrome, -.2, .78, 1.2); add(new THREE.CylinderGeometry(.42, .46, .06, 64), chrome, -.2, .03, 1.2);
  // light: one hot spotlight, a cool rim, a visible beam with dust
  const spot = new THREE.SpotLight('#ffd9ad', 420, 0, 0.3, 0.55, 2); spot.position.set(2.6, 8.2, 4.2); spot.target.position.set(0, 1.4, 0); spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0004; s.add(spot, spot.target);
  const rimL = new THREE.SpotLight('#ff3b30', 160, 0, 0.5, 1, 2); rimL.position.set(-4.5, 4.2, -2.6); rimL.target.position.set(0, 2.4, 0); s.add(rimL, rimL.target);
  const wash = new THREE.PointLight('#ff2a22', 34, 14, 2); wash.position.set(-3.6, 1, -2.4); s.add(wash);
  const front = new THREE.PointLight('#ffb27a', 5, 8, 2); front.position.set(-1.2, 2.4, 4); s.add(front);
  const from = new THREE.Vector3(2.6, 8.2, 2.2), to = new THREE.Vector3(0, 0, 0), len = from.distanceTo(to);
  for (let i = 0; i < 9; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(.7 + i * .17, len, 64, 1, true), new THREE.MeshBasicMaterial({ color: '#ffc58f', transparent: true, opacity: .0085, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
    c.position.copy(from).add(to).multiplyScalar(.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), from.clone().sub(to).normalize()); s.add(c); }
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const d = [];
  for (let i = 0; i < 420; i++) { const t = rnd(), p = from.clone().lerp(to, t), w = t * 1.9; d.push(p.x + (rnd() - .5) * 2 * w, p.y + (rnd() - .5) * w, p.z + (rnd() - .5) * 2 * w); }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(d, 3));
  s.add(new THREE.Points(dg, new THREE.PointsMaterial({ color: '#ffdcb8', size: .018, transparent: true, opacity: .55, blending: THREE.AdditiveBlending, depthWrite: false })));
  r.render(s, cam);
}
