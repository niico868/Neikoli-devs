// A plain, faceless robot stands in a glowing doorway with a broom; its shadow falls into a terracotta room.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export default async function build({ width, height, mount }) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(width, height); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.shadowMap.enabled = true; mount.prepend(r.domElement);
  const s = new THREE.Scene(); s.background = new THREE.Color('#2a0f08');
  s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.16;
  const cam = new THREE.PerspectiveCamera(33, width / height, 0.1, 80); cam.position.set(-3.4, 1.5, 12.5); cam.lookAt(0, .92, 0);
  const M = (color, roughness, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, p = s) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const B = (w, h, d, m, x, y, z, p, k = .04) => add(new RoundedBoxGeometry(w, h, d, 5, Math.min(k, w / 2.1, h / 2.1, d / 2.1)), m, x, y, z, p);
  const wall = M('#a5431f', .9), trim = M('#f3dfc0', .5), floor = M('#6e2c17', .42, .05);
  add(new THREE.PlaneGeometry(60, 40), floor, 0, 0, 8).rotation.x = -Math.PI / 2;
  // wall with a door-shaped gap, 2.5 wide and 4.3 tall
  B(20, 12, .4, wall, -11.25, 6, -.6); B(20, 12, .4, wall, 11.25, 6, -.6); B(3, 8, .4, wall, 0, 8.3, -.6);
  B(.22, 4.5, .6, trim, -1.35, 2.25, -.55); B(.22, 4.5, .6, trim, 1.35, 2.25, -.55); B(2.92, .22, .6, trim, 0, 4.4, -.55);
  B(9.8, .3, .12, trim, -6.3, .15, -.36); B(9.8, .3, .12, trim, 6.3, .15, -.36);
  const door = new THREE.Group(); door.position.set(1.3, 0, -.3); door.rotation.y = -.5; s.add(door);
  B(2.3, 4.2, .12, M('#e9a23b', .5), 1.15, 2.12, 0, door); for (const y of [1.15, 3.05]) B(1.6, 1.4, .06, M('#d18a26', .55), 1.15, y, .07, door); add(new THREE.SphereGeometry(.09, 24, 16), M('#fff0c0', .2, .9), 2.05, 2.05, .16, door);
  add(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ color: '#ffe9ad', toneMapped: false }), 0, 3, -5);
  // robot: rounded, generic, blank glass face
  const R = new THREE.Group(); R.position.set(0, 0, .5); R.rotation.y = -.16; s.add(R);
  const w = M('#f6efe2', .42), j = M('#3a2a26', .6), g = M('#1b1211', .12, .3);
  for (const x of [-.27, .27]) { B(.34, 1.25, .36, w, x, .82, 0, R, .16); B(.4, .24, .62, j, x, .12, .08, R, .1); }
  B(1.12, 1.35, .72, w, 0, 2.1, 0, R, .3); add(new THREE.CylinderGeometry(.16, .16, .3, 32), j, 0, 2.86, 0, R);
  B(.98, .78, .8, w, 0, 3.32, 0, R, .34); B(.78, .46, .12, g, 0, 3.32, .37, R, .06);
  for (const x of [-.17, .17]) add(new THREE.SphereGeometry(.055, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd873', toneMapped: false }), x, 3.33, .44, R);
  const limb = (a, b, rad, m) => { const A = new THREE.Vector3(...a), C = new THREE.Vector3(...b), d = C.clone().sub(A); const o = add(new THREE.CapsuleGeometry(rad, d.length(), 10, 24), m, 0, 0, 0, R); o.position.copy(A).addScaledVector(d, .5); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); return o; };
  limb([-.68, 2.52, 0], [-1.02, 1.95, .2], .15, w); limb([-1.02, 1.95, .2], [-1.12, 2.15, .75], .13, w); add(new THREE.SphereGeometry(.18, 24, 16), j, -1.13, 2.18, .86, R);
  limb([.68, 2.52, 0], [.88, 1.85, .05], .15, w); limb([.88, 1.85, .05], [.8, 1.3, .25], .13, w); add(new THREE.SphereGeometry(.18, 24, 16), j, .79, 1.2, .28, R);
  // broom
  limb([-1.16, .55, .95], [-1.1, 3.5, .8], .05, M('#e9a23b', .5)); B(.8, .16, .26, M('#c8321c', .5), -1.17, .52, .95, R, .06);
  for (let i = 0; i < 26; i++) { const x = -1.53 + i * .029; const o = add(new THREE.CylinderGeometry(.022, .03, .46, 8), M(i % 2 ? '#f2c25a' : '#dba53c', .8), x, .24, .95 + (i % 3 - 1) * .07, R); o.rotation.z = (x + 1.17) * -.35; }
  const back = new THREE.SpotLight('#ffd98a', 900, 0, .42, .5, 2); back.position.set(1.4, 6.2, -9); back.target.position.set(-.6, 0, 4); back.castShadow = true; back.shadow.mapSize.set(2048, 2048); back.shadow.bias = -.0004; s.add(back, back.target);
  const fill = new THREE.SpotLight('#ffd9bf', 260, 0, .4, .9, 2); fill.position.set(-6, 5, 9); fill.target.position.set(0, 2.2, 0); s.add(fill, fill.target);
  const p = new THREE.PointLight('#ffcf7a', 26, 9, 2); p.position.set(0, 3.6, -1.6); s.add(p);
  r.render(s, cam);
}
