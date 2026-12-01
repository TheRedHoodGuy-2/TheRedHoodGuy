// debug: stand any cast character on grass in day light. opts: { key, emo, pose, camP, camL, fov }
import * as THREE from 'three';
import { stage } from '../engine/act.js';
import { dayLook, GRADE } from '../engine/look.js';
export const DUR = 1.0;
export async function build({ scene, W: w, H: h, opts = {} }) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#69a556', roughness: .9 }));
  g.receiveShadow = true; scene.add(g);
  const hedge = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), new THREE.MeshStandardMaterial({ color: '#43603f', roughness: 1 }));
  hedge.position.set(0, 4, -6); scene.add(hedge);   // neutral backdrop so block gaps don't read as glow lines
  const S = stage(scene, { ground: () => 0 });
  const A = await S.actor(opts.key || 'boy', { emo: opts.emo || 'neutral' });
  if (opts.hybrid) {   // Xavier 06:04: 2D hoodie body + ONLY the 3D hood, drawstrings and pocket from 91631221833009
    await A.a.wear(91631221833009, { tint: '#c3222c' });
    const P = A.a.parts, keep = opts.keep || ((y, z, x) => y > .85 || y < -.98 || (z < -.70 && y < -.08 && y > -.8 && Math.abs(x) < .5));   // hood + the POCKET only (measured: shell front is as deep as the pocket, so cut by y too; ropes are painted on the 2D template)
    for (const limb of ['armL', 'armR']) for (const ch of [...P[limb].children]) { if (ch !== P[limb] && (ch.isMesh || ch.isGroup)) { let has = false; ch.traverse(o => { if (o.isMesh) has = true; }); if (has) P[limb].remove(ch); } }   // no 3D sleeves
    P.torso.updateMatrixWorld(true);
    P.torso.traverse(o => { if (!o.isMesh || o === P.torso) return; const g = o.geometry, Pp = g.attributes.position; if (!g.index) return;
      const m = new THREE.Matrix4().copy(P.torso.matrixWorld).invert().multiply(o.matrixWorld);
      const va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), out = [];
      const idx = g.index.array;
      for (let t = 0; t < idx.length; t += 3) { va.fromBufferAttribute(Pp, idx[t]).applyMatrix4(m); vb.fromBufferAttribute(Pp, idx[t + 1]).applyMatrix4(m); vc.fromBufferAttribute(Pp, idx[t + 2]).applyMatrix4(m);
        const y = (va.y + vb.y + vc.y) / 3, z = (va.z + vb.z + vc.z) / 3, xx = (va.x + vb.x + vc.x) / 3;
        if (keep(y, z, xx)) out.push(idx[t], idx[t + 1], idx[t + 2]); }
      g.setIndex(out); });
  }
  A.key(0, { pose: { armL: { r: [0, 0, .08] }, armR: { r: [0, 0, -.08] }, legL: { r: [0, 0, .03] }, legR: { r: [0, 0, -.03] } }, at: [0, 0], ry: 0, dur: .01 });
  const cam = new THREE.PerspectiveCamera(opts.fov || 30, w / h, .1, 200);
  cam.position.set(...(opts.camP || [0, 1.3, 2.6])); cam.lookAt(...(opts.camL || [0, 1.1, 0]));
  const LOOK = dayLook(scene, { sunAz: 15, sunEl: 44 });
  scene.background = new THREE.Color('#aecdf0'); const post = { ...GRADE.day, sun: LOOK.sun, aperture: 0 };
  const update = t => { S.update(t); return true; };
  return { camera: cam, sun: LOOK.sun, post, update };
}
