// FLY PATH (Xavier 2026-11-30, research/forward_flythrough_2026-11-30.md): a FORWARD fly-through camera. The lens moves
// through the world like an FPV drone / Temple Run camera: it looks where it is going, turns are curves of the route, it
// slows as a beat comes up ahead (and turns a little toward the subject), drifts past it, then speeds forward to the
// next. Far jumps are SEGMENTS joined by a stitch (cut or short dissolve) while the motion keeps its speed + direction.
//
//   const shots = flyShots([
//     { in: 'cut', pts: [ { t: 0, p: [x,y,z], look: 'jarman', w: .8 }, { t: 1.1, p: [...], look: () => vec3, w: .9 }, ... ] },
//     { in: 'dissolve', pts: [...] },
//   ], { lookAt: key => THREE.Vector3 (world point to frame), fov: t => deg, fps: 30 })
//   cameraRig(shots)
// Position: a time-parameterised Catmull-Rom (tangent m_k = (p_{k+1} - p_{k-1}) / (t_{k+1} - t_{k-1})), so position AND
// velocity are continuous: the speed graph comes from how far apart the points are in time. Look point = blend of
// "straight ahead" (position + velocity * lead) and the beat's subject, by the weight w (0 = pure forward, 1 = subject),
// smoothed between points.
import * as THREE from 'three';

const sm = u => u * u * (3 - 2 * u);
export function flyShots(segs, o = {}) {
  const fps = o.fps ?? 30, out = [];
  for (const [si, seg] of segs.entries()) {
    const P = seg.pts.map(q => ({ ...q, v: new THREE.Vector3(...q.p) })), n = P.length;
    // tangents (velocity) per point, in m/s; ends: one-sided, or given (vIn / vOut) to carry motion across a stitch
    const M = P.map((q, k) => { if (q.vel) return new THREE.Vector3(...q.vel);
      const a = P[Math.max(0, k - 1)], b = P[Math.min(n - 1, k + 1)]; return b.v.clone().sub(a.v).multiplyScalar(1 / Math.max(1e-3, b.t - a.t)); });
    const pos = t => { let k = 0; while (k < n - 2 && t > P[k + 1].t) k++; const a = P[k], b = P[k + 1], h = b.t - a.t, u = Math.min(1, Math.max(0, (t - a.t) / h)), u2 = u * u, u3 = u2 * u;
      return { p: a.v.clone().multiplyScalar(2 * u3 - 3 * u2 + 1).addScaledVector(M[k], (u3 - 2 * u2 + u) * h).addScaledVector(b.v, -2 * u3 + 3 * u2).addScaledVector(M[k + 1], (u3 - u2) * h),
        k, u }; };
    const t0 = P[0].t, t1 = P[n - 1].t, keys = []; let prevF = null;
    for (let t = t0; t <= t1 + 1e-6; t += 1 / fps) {
      const q = pos(t), q2 = pos(Math.min(t1, t + .08)), q0 = pos(Math.max(t0, t - .08)), vel = q2.p.clone().sub(q0.p); vel.y *= .3;   // ahead = mostly level
      let fwd = vel.lengthSq() > 1e-6 ? vel.normalize() : (prevF || new THREE.Vector3(0, 0, -1)); if (prevF) fwd = prevF.clone().lerp(fwd, .35).normalize(); prevF = fwd.clone();   // heading smoothed so slow drifts do not twitch
      const A = P[q.k], B = P[q.k + 1], wA = A.w ?? 0, wB = B.w ?? 0, w = wA + (wB - wA) * sm(q.u);
      const ahead = q.p.clone().addScaledVector(fwd, 4);
      const sub = k => { const L = P[k].look; return L == null ? null : typeof L === 'function' ? L(t) : o.lookAt(L, t); };
      const sA = sub(q.k) || ahead, sB = sub(q.k + 1) || ahead, sp = sA.clone().lerp(sB, sm(q.u));
      const l = ahead.clone().lerp(sp, w);
      const fA = A.fov ?? seg.fov ?? 40, fB = B.fov ?? seg.fov ?? 40;
      keys.push({ t, p: q.p.toArray(), l: l.toArray(), fov: fA + (fB - fA) * sm(q.u) });
    }
    const shot = { t: t0, in: si === 0 ? 'cut' : (seg.in || 'cut'), keys, ease: 'linear', drift: seg.drift ?? .5, place: seg.name };
    if (shot.in === 'dissolve') shot.dissolve = seg.dissolve ?? .25;
    out.push(shot);
  }
  return out;
}
