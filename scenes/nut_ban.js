// 10 NUT BAN ("In this town, nuts are banned in November"). Voice: topics/nut_ban/voice/take1.wav (45.28 s, built as recorded).
// Plan: topics/nut_ban/SHOTS.md. Camera: engine/flowcam.js (Xavier 2026-11-30 experiment: one continuous path through every
// shot, slow on focus, fast between, transitions carry the motion). All cast 18+.
// World = the existing sets (Xavier 04:22): town, House A (Xavier's living room + front door + LED clock), lot B (Uncle Ray),
// the Lucky Me corner store = the nut shop (boarded up).
import * as THREE from 'three';
import { stage } from '../engine/act.js';
import { buildTown } from '../engine/sets/town.js';
import { dayLook } from '../engine/look.js';
import { hingeDoor } from '../engine/sets/clapset.js';
import { cornerStoreFront } from '../engine/sets/lucky_me_set.js';
import * as LP from '../engine/designs/luckprops.js';

export const DUR = 47.6;
const N = Math.PI;
export const HA = { door: [3220.84, -231.39], walkZ: -233.1, lawn: [3226.5, -237.2], kerbZ: -241.4 };
export const HB = { x: 3274, front: -232.4, kerbZ: -241.3 };
export const STORE = { x: 3443, z: -250, ry: 0 };
const P = {};

export async function build({ scene, W: w, H: h, opts = {} }) {
  const T = await buildTown(scene, { interiors: true, furnish: ['entry', 'living'] });
  T.root.position.x += 3000; T.root.position.y += .45; scene.updateMatrixWorld(true);
  const H0 = T.houses.A, inner = H0.root.parent, ROOMS = [];
  for (const [id, r] of Object.entries(H0.rooms)) { const a = inner.localToWorld(new THREE.Vector3(r.rect.x, r.y || 0, r.rect.z)), b = inner.localToWorld(new THREE.Vector3(r.rect.x + r.rect.w, r.y || 0, r.rect.z + r.rect.d)); ROOMS.push({ id, x0: Math.min(a.x, b.x), x1: Math.max(a.x, b.x), z0: Math.min(a.z, b.z), z1: Math.max(a.z, b.z), y: a.y }); }
  console.error('ROOMS', ROOMS.map(r => `${r.id}:${r.x0.toFixed(1)}..${r.x1.toFixed(1)},${r.z0.toFixed(1)}..${r.z1.toFixed(1)} y${r.y.toFixed(2)}`).join(' '));
  const rcg = new THREE.Raycaster(), gmem = new Map(), DOWN = new THREE.Vector3(0, -1, 0);
  const ground = (x, z) => { if (x > 5000) return 0; const k = Math.round(x * 10) + ',' + Math.round(z * 10); if (gmem.has(k)) return gmem.get(k);
    rcg.set(new THREE.Vector3(x, 2.4, z), DOWN); rcg.far = 3.4; const hh = rcg.intersectObject(T.root, true).find(q => q.object.isMesh && q.object.visible && !q.object.isInstancedMesh && q.face && q.face.normal.y > .7 && q.point.y < .62);
    const y = hh ? hh.point.y : 0; gmem.set(k, y); return y; };
  const store = await cornerStoreFront({ x: 0, z: 0 }); store.position.set(STORE.x, 0, STORE.z); store.rotation.y = STORE.ry; scene.add(store);
  const door = hingeDoor(scene, [HA.door[0], 1.77, HA.door[1]], { along: 'x', hinge: 1 });
  const clock = LP.digitalClock(); scene.add(clock);

  const LOOK = dayLook(scene, { sunAz: 150, sunEl: 52, sun: 4.0, fill: 1.25 }), post = LOOK.post;
  Object.assign(post, { saturation: 1.34, contrast: 1.1, tintAmt: .12, gain: [1.06, 1.02, .96], exposure: 1.36 });

  const S = stage(scene, { POSES: P, ground });
  const A = {}, mk = async (n, key, o) => (A[n] = await S.actor(key, o));
  await mk('boy', 'boy', { emo: 'neutral' }); await mk('tasha', 'tasha', { emo: 'smug' }); await mk('ray', 'uncle', { emo: 'happy' }); await mk('cop', 'clapcop', { emo: 'neutral' });
  const sc = opts.scout || {};
  A.boy.key(0, { pose: 'relaxed', at: sc.boy || [HA.door[0] + .3, HA.door[1] + 2.2], ry: N });
  A.tasha.key(0, { pose: 'relaxed', at: sc.tasha || [HA.door[0], HA.walkZ + .2], ry: 0 });
  A.ray.key(0, { pose: 'relaxed', at: sc.ray || [HB.x - 1, HB.front - 1.2], ry: 0 });
  A.cop.key(0, { pose: 'relaxed', at: sc.cop || [STORE.x - 1, STORE.z + 3.2], ry: 0 });


  const cam = new THREE.PerspectiveCamera(36, w / h, .15, 400);
  const update = t => {
    S.update(t);
    const o = globalThis.VIEW || opts;
    if (o.camP) { cam.position.set(...o.camP); cam.lookAt(...o.camL); cam.fov = o.fov || 36; }
    cam.updateProjectionMatrix(); LOOK.sky.position.copy(cam.position);
    if (o.camL) LOOK.follow(cam, { x: o.camL[0], y: 0, z: o.camL[2] });
    cam.updateMatrixWorld(true); return true;
  };
  update(opts.t ?? 0);
  return { camera: cam, sun: LOOK.sun, post, update, dbg: { A, ROOMS, clock, door } };
}
