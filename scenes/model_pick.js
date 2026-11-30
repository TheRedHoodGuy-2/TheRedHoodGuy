// MODEL PICK: Creator Store models side by side for a look (opts.ids, opts.scales, opts.ry)
import * as THREE from 'three';
import { loadRbx } from '../engine/rbxmodel.js';
export async function build({ scene, W: w, H: h, opts = {} }) {
  scene.background = new THREE.Color('#dfe6ee');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 10), new THREE.MeshStandardMaterial({ color: '#9aa58a', roughness: .9 })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const ids = opts.ids || [], gap = opts.gap ?? 1.1;
  for (const [i, id] of ids.entries()) { const m = await loadRbx(id, { scale: (opts.scales || [])[i] ?? 1 }); m.position.x = (i - (ids.length - 1) / 2) * gap; m.rotation.y = opts.ry ?? .6; scene.add(m); }
  const cam = new THREE.PerspectiveCamera(opts.fov ?? 30, w / h, .05, 100); cam.position.set(0, opts.camY ?? .9, opts.dist ?? 4.5); cam.lookAt(0, opts.lookY ?? .4, 0);
  const sun = new THREE.DirectionalLight('#fff6ea', 2.4); sun.position.set(3, 6, 7); scene.add(sun, sun.target); scene.add(new THREE.HemisphereLight('#eef3ff', '#8a7a66', 1.35));
  return { camera: cam, sun, post: { sun, volume: 0, aperture: 0, bloom: 0, exposure: 1.1 } };
}
