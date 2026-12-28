// A hard drive hidden in a thicket: the disc glows with a play symbol, a red tracker light sends out rings.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export default async function build({ width, height, mount }) {
  const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  r.setSize(width, height); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.2; r.shadowMap.enabled = true;
  mount.prepend(r.domElement);
  const s = new THREE.Scene(); s.background = new THREE.Color('#020b0c');
  s.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; s.environmentIntensity = 0.1;
  const cam = new THREE.PerspectiveCamera(30, width / height, 0.1, 60); cam.position.set(-1.2, 9.6, 6.4); cam.lookAt(0, 0, 0.75);
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const M = (color, roughness, metalness = 0, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });
  const add = (g, m, x = 0, y = 0, z = 0, p = s) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const ground = add(new THREE.PlaneGeometry(40, 40), M('#0a1c18', 1)); ground.rotation.x = -Math.PI / 2;
  // the drive
  const d = new THREE.Group(); d.position.set(0, 0.55, 0); d.rotation.set(0.05, -0.22, 0.02); s.add(d);
  const shell = M('#8d989c', 0.34, 0.9), dark = M('#12181b', 0.55, 0.5), steel = M('#dfe6e8', 0.4, 0.55);
  add(new RoundedBoxGeometry(4.3, 0.55, 3.0, 6, 0.14), shell, 0, 0, 0, d);
  add(new RoundedBoxGeometry(4.02, 0.06, 2.72, 6, 0.03), dark, 0, 0.27, 0, d);
  add(new THREE.CylinderGeometry(1.24, 1.24, 0.06, 128), M('#b9c6cb', 0.42, 0.55), -0.62, 0.34, 0, d);
  add(new THREE.TorusGeometry(1.25, 0.03, 12, 128), steel, -0.62, 0.35, 0, d).rotation.x = Math.PI / 2;
  // play symbol of light on the disc
  const tri = new THREE.Shape(); tri.moveTo(-0.36, -0.52); tri.lineTo(0.58, 0); tri.lineTo(-0.36, 0.52); tri.closePath();
  const play = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 0.05, bevelEnabled: true, bevelSize: 0.07, bevelThickness: 0.03, bevelSegments: 6 }), new THREE.MeshBasicMaterial({ color: '#ffb52e', toneMapped: false }));
  play.rotation.x = -Math.PI / 2; play.position.set(-0.64, 0.42, 0); d.add(play);
  const glow = new THREE.PointLight('#ff9d1c', 5, 6, 2); glow.position.set(-0.6, 0.95, 0); d.add(glow);
  // arm that reads the disc
  const arm = new THREE.Group(); arm.position.set(1.32, 0.42, 0.86); arm.rotation.y = -0.62; d.add(arm);
  add(new THREE.CylinderGeometry(0.27, 0.27, 0.16, 48), steel, 0, 0, 0, arm);
  add(new THREE.BoxGeometry(1.25, 0.05, 0.15), steel, -0.68, 0.06, 0, arm); 
  for (const [x, z] of [[-1.9, -1.24], [1.9, -1.24], [-1.9, 1.24], [1.9, 1.24], [1.9, 0]]) add(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 24), steel, x, 0.32, z, d);
  // tracker with red light
  add(new RoundedBoxGeometry(0.62, 0.2, 0.62, 5, 0.08), M('#0b0d0e', 0.4), 1.4, 0.4, -0.72, d);
  const led = add(new THREE.SphereGeometry(0.12, 32, 24), new THREE.MeshBasicMaterial({ color: '#ff3a2c', toneMapped: false }), 1.4, 0.53, -0.72, d);
  const red = new THREE.PointLight('#ff2a1c', 9, 4, 2); red.position.set(1.4, 1, -0.72); d.add(red);
  const at = led.getWorldPosition(new THREE.Vector3());
  for (let i = 0; i < 4; i++) { const R = 0.42 + i * 0.44; const ring = new THREE.Mesh(new THREE.RingGeometry(R, R + 0.045, 128), new THREE.MeshBasicMaterial({ color: '#ff4a38', transparent: true, opacity: 0.95 - i * 0.2, toneMapped: false, depthTest: false, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.copy(at); ring.renderOrder = 5; s.add(ring); }
  // leaves crowd in from every side
  const lg = new THREE.PlaneGeometry(1, 0.46, 12, 6), lp = lg.attributes.position;
  for (let i = 0; i < lp.count; i++) { const u = lp.getX(i) + 0.5, v = lp.getY(i) / 0.23; const w = Math.pow(Math.sin(Math.PI * Math.min(1, u * 0.97 + 0.015)), 0.8); lp.setXYZ(i, u, v * 0.23 * w, Math.abs(v) * 0.08 * w - u * u * 0.22); }
  lg.computeVertexNormals();
  const N = 3600, leaves = new THREE.InstancedMesh(lg, M('#ffffff', 0.5, 0.05, { side: THREE.DoubleSide }), N); leaves.castShadow = leaves.receiveShadow = true;
  const o = new THREE.Object3D(), c = new THREE.Color();
  for (let i = 0; i < N; i++) { const a = rnd() * Math.PI * 2, k = 1 + Math.pow(rnd(), 0.8) * 2.6; const x = Math.cos(a) * 2.5 * k, z = Math.sin(a) * 1.8 * k;
    const h = (k - 1) * 0.75 * rnd() + rnd() * 0.45; o.position.set(x, 0.1 + h, z); o.rotation.set(-Math.PI / 2 + (rnd() - 0.5) * 1.1, (rnd() - 0.5) * 1.0, a + Math.PI + (rnd() - 0.5) * 2.2); o.scale.setScalar(0.65 + rnd() * 0.85); o.updateMatrix(); leaves.setMatrixAt(i, o.matrix);
    leaves.setColorAt(i, c.setHSL(0.42 + rnd() * 0.07, 0.55, 0.05 + rnd() * 0.09)); }
  s.add(leaves);
  // the play symbol lights the leaves nearest to it
  const warm = new THREE.PointLight('#ff9a2a', 14, 5, 2); warm.position.set(-1.6, 1.7, 2.6); s.add(warm);
  // moonlight and a torch beam
  const moon = new THREE.DirectionalLight('#4fb8d0', 0.7); moon.position.set(-6, 8, -5); s.add(moon);
  const torch = new THREE.SpotLight('#dff6ee', 360, 0, 0.27, 1, 2); torch.position.set(-4.5, 9, 3.5); torch.target.position.set(0, 0, 0); torch.castShadow = true; torch.shadow.mapSize.set(2048, 2048); torch.shadow.bias = -0.0005; s.add(torch, torch.target);
  r.render(s, cam);
}
