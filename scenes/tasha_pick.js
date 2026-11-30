// TASHA PICK (nut_ban 2026-11-30): candidate bank girls lined up front-on, smiling, for Xavier to choose "pretty + appealing".
// opts.keys = bank ids, opts.ry = facing (0 = front), opts.emo
import * as THREE from 'three';
import { makeActor } from '../engine/cast.js';
export async function build({ scene, W: w, H: h, opts = {} }) {
  scene.background = new THREE.Color('#dfe6ee');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), new THREE.MeshStandardMaterial({ color: '#c9c2b6', roughness: .9 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const keys = opts.keys || ['f058', 'f078', 'f091', 'f097'], gap = opts.gap ?? 1.5;
  for (const [i, k] of keys.entries()) {
    const a = await makeActor(k, { emo: opts.emo || 'happy' });
    a.root.position.set((i - (keys.length - 1) / 2) * gap, 0, 0); a.root.rotation.y = opts.ry ?? 0; scene.add(a.root);
  }
  const span = keys.length * gap, fov = opts.fov ?? 24, d = Math.max(span / (2 * Math.tan(fov * Math.PI / 360) * (w / h)), 2.3 / (2 * Math.tan(fov * Math.PI / 360))) * 1.05;
  const cam = new THREE.PerspectiveCamera(fov, w / h, .15, 200); cam.position.set(0, opts.camY ?? 1.25, opts.dist ?? d); cam.lookAt(0, opts.lookY ?? 1.05, 0);
  const sun = new THREE.DirectionalLight('#fff6ea', 2.4); sun.position.set(3, 6, 7); scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#eef3ff', '#8a7a66', 1.35));
  return { camera: cam, sun, post: { sun, volume: 0, aperture: 0, bloom: 0, exposure: 1.1 } };
}
