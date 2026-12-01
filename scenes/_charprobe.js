// debug: stand any cast character on grass in day light. opts: { key, emo, pose, camP, camL, fov }
import * as THREE from 'three';
import { stage } from '../engine/act.js';
import { dayLook, GRADE } from '../engine/look.js';
export const DUR = 1.0;
export async function build({ scene, W: w, H: h, opts = {} }) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#69a556', roughness: .9 }));
  g.receiveShadow = true; scene.add(g);
  const S = stage(scene, { ground: () => 0 });
  const A = await S.actor(opts.key || 'boy', { emo: opts.emo || 'neutral' });
  A.key(0, { pose: { armL: { r: [0, 0, .08] }, armR: { r: [0, 0, -.08] }, legL: { r: [0, 0, .03] }, legR: { r: [0, 0, -.03] } }, at: [0, 0], ry: 0, dur: .01 });
  const cam = new THREE.PerspectiveCamera(opts.fov || 30, w / h, .1, 200);
  cam.position.set(...(opts.camP || [0, 1.3, 2.6])); cam.lookAt(...(opts.camL || [0, 1.1, 0]));
  const LOOK = dayLook(scene, { sunAz: 15, sunEl: 44 });
  scene.background = new THREE.Color('#aecdf0'); const post = { ...GRADE.day, sun: LOOK.sun, aperture: 0 };
  const update = t => { S.update(t); return true; };
  return { camera: cam, sun: LOOK.sun, post, update };
}
