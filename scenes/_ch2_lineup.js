// Channel 2 cast lineup (course Lesson 12): every character side by side, same scale, eye level, plain light background.
import * as THREE from 'three';
import { makeChar2, CAST2, squirrel } from '../engine/course/cast2.js';
export async function build({ scene, opts = {} }) {
  scene.background = new THREE.Color('#e8edf2');
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 30), new THREE.MeshStandardMaterial({ color: '#dfe5ea', roughness: 1 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const keys = opts.keys || Object.keys(CAST2), gap = opts.gap || 1.9, x0 = -(keys.length - 1) * gap / 2;
  for (const [i, k] of keys.entries()) { const a = await makeChar2(k, { emo: 'happy' }); a.rig?.pose?.({}); a.root.position.set(x0 + i * gap, 0, 0); scene.add(a.root); }
  if (opts.squirrels !== false) for (let i = 0; i < 3; i++) { const s = squirrel(); s.position.set(x0 + keys.length * gap + i * .5, 0, .3); s.scale.setScalar(1.4); scene.add(s); }
  const sun = new THREE.DirectionalLight('#ffffff', 2.2); sun.position.set(4, 8, 8); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 6, bottom: -2, far: 40 }); scene.add(sun);
  scene.add(new THREE.HemisphereLight('#ffffff', '#cfd6dd', 1.8));
  const cam = new THREE.PerspectiveCamera(opts.fov || 22, (opts.w || 16) / (opts.h || 7), .1, 100);
  const W = keys.length * gap + 2 + (opts.squirrels === false ? 0 : 1.6), back = opts.back ? -1 : 1, cx = opts.squirrels === false ? 0 : (gap + 1.0) / 2; const D = (opts.dist || W * 1.45), yaw = opts.yaw || 0, cy = opts.camY ?? 1.05; cam.position.set(cx + Math.sin(yaw) * D, cy, back * Math.cos(yaw) * D); cam.lookAt(cx, opts.lookY ?? .95, 0);
  return { camera: cam, sun, post: { exposure: 1.05, contrast: 1.02, saturation: 1.12, aperture: 0, bloom: 0, grain: 0, ca: 0 }, update: () => false };
}
