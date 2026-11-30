// FLOW CAMERA (Xavier 2026-11-30, nut_ban experiment): every shot of the video is a STOP laid out in the 3D world and the
// camera travels ONE continuous path through them. It never stops and never reverses inside a move: it eases DOWN onto
// each stop, keeps drifting slowly through it (in the direction it is travelling), then speeds UP to leave for the next.
// A stop that is too far to travel to (another place) starts a new PLACE: our normal dissolve / cut joins them, and
// the camera keeps the same screen motion through the join (the new place is entered already moving the same way on
// screen, at the same speed, then eases down onto its first stop).
//
//   const shots = flowShots([
//     { place: 'street', t0: 0.3, t1: 2.2, p: [x,y,z], l: [x,y,z], fov: 34 },   // camera at p looking at l during t0..t1
//     { place: 'street', t0: 2.9, t1: 4.0, p, l, fov },                          // same place: the camera travels there
//     { place: 'house',  t0: 5.0, t1: 7.0, p, l, fov, in: 'dissolve' },          // new place: transition, motion carried
//   ], { start: 0, end: 47, slow: .3 })
//   cameraRig(shots, { drift: 1, shakes })      // engine/camera.js plays them (dense keys, linear timing)
//   flowCheck(shots) -> lines describing any frame where the camera stops / turns back (empty = PASS)
//
// Per stop: slow = drift speed (m/s, default o.slow), dir = override travel direction at the stop (unit [x,y,z]),
// lookDrift = how much of the camera's drift the look point shares (1 = framing slides with the camera, default .7).
import * as THREE from 'three';

const V = a => new THREE.Vector3(...a);
const hann = u => .5 - .5 * Math.cos(Math.PI * u);           // 0 -> 1 smooth
// distance covered in a segment of duration T whose speed goes v0 -> v1 with a smooth (cosine) ramp, plus a bump of
// extra speed b in the middle: x(u) for u in 0..1
const ramp = (v0, v1, b, T) => u => T * (v0 * u + (v1 - v0) * (u - Math.sin(Math.PI * u) / Math.PI) / 2 + b * (u - Math.sin(2 * Math.PI * u) / (2 * Math.PI)));

export function flowShots(stops, o = {}) {
  const slow0 = o.slow ?? .3, start = o.start ?? 0, end = o.end ?? stops[stops.length - 1].t1 + .5, fps = o.fps ?? 30;
  // group into places (consecutive stops with the same place name)
  const places = [];
  for (const s of stops) { const last = places[places.length - 1]; if (!last || last.name !== s.place) places.push({ name: s.place, in: s.in || 'dissolve', stops: [s] }); else last.stops.push(s); }
  places.forEach((pl, i) => { pl.T0 = i === 0 ? start : (places[i - 1].stops.at(-1).t1 + pl.stops[0].t0) / 2; });
  places.forEach((pl, i) => { pl.T1 = places[i + 1]?.T0 ?? end; });
  const out = [];
  let carry = null;   // { screen: [right, up, fwd] components of the outgoing velocity, speed }
  places.forEach((pl, pi) => {
    const S = pl.stops.map(s => ({ ...s, P: V(s.p), L: V(s.l), slow: s.slow ?? slow0 }));
    // travel direction at each stop: toward the next stop (or away from the previous one at the end)
    S.forEach((s, k) => {
      if (s.dir) { s.d = V(s.dir).normalize(); return; }
      const a = S[k - 1]?.P, b = S[k + 1]?.P;
      s.d = b && a ? b.clone().sub(s.P).normalize().add(s.P.clone().sub(a).normalize()) : b ? b.clone().sub(s.P) : a ? s.P.clone().sub(a) : null;   // the bisector of arriving and leaving: the drift already bends toward where the camera goes next
      if (!s.d || s.d.lengthSq() < 1e-6) s.d = camRight(s.P, s.L); s.d.normalize();
    });
    // entry: carry the previous place's SCREEN motion into this one
    if (carry && !S[0].dir && S.length === 1) {   // a place with more stops drifts toward its next stop instead (a carried direction that fights the next move made the camera hook)
      const [r, u, f] = camBasis(S[0].P, S[0].L); S[0].d = r.multiplyScalar(carry.screen[0]).add(u.multiplyScalar(carry.screen[1])).add(f.multiplyScalar(carry.screen[2])).normalize(); }
    // control points: E (enter), A_k / B_k (start / end of each stop's drift), X (exit)
    const segs = [];   // { a: Vector3, b: Vector3, la, lb, fa, fb, T0, T1, x(u) }
    const vIn = carry ? carry.speed : S[0].slow, vOut = Math.max(S.at(-1).slow * 6, 2.5);
    const tIn = Math.max(0, S[0].t0 - pl.T0), tOut = Math.max(0, pl.T1 - S.at(-1).t1);
    const drift = s => s.slow * (s.t1 - s.t0);
    // positions along the path
    const pts = [], lks = [], fovs = [], times = [];
    const ld = s => (s.lookDrift ?? .7);
    const dIn = tIn * (vIn + S[0].slow) / 2;
    const A0 = S[0].P.clone().addScaledVector(S[0].d, -drift(S[0]) / 2);
    pts.push(A0.clone().addScaledVector(S[0].d, -dIn)); lks.push(S[0].L.clone().addScaledVector(S[0].d, -drift(S[0]) / 2 * ld(S[0]) - dIn * ld(S[0]))); fovs.push(S[0].fov); times.push(pl.T0);
    S.forEach(s => {
      const h = drift(s) / 2;
      pts.push(s.P.clone().addScaledVector(s.d, -h), s.P.clone().addScaledVector(s.d, h));
      lks.push(s.L.clone().addScaledVector(s.d, -h * ld(s)), s.L.clone().addScaledVector(s.d, h * ld(s)));
      fovs.push(s.fov, s.fov); times.push(s.t0, s.t1);
    });
    const sl = S.at(-1), dOut = tOut * (sl.slow + vOut) / 2;
    pts.push(pts.at(-1).clone().addScaledVector(sl.d, dOut)); lks.push(lks.at(-1).clone().addScaledVector(sl.d, dOut * ld(sl))); fovs.push(sl.fov); times.push(pl.T1);
    // HERMITE path (not Catmull-Rom: short drift segments next to long travels kinked the camera): every node carries the
    // travel direction of its stop as its tangent, so the camera never turns sharply where a drift meets a travel
    const tans = [S[0].d]; S.forEach(s => tans.push(s.d, s.d)); tans.push(sl.d);
    const N = pts.length, SUB = 64;
    const herm = (a, b, ta, tb, u, out) => { const L = a.distanceTo(b), u2 = u * u, u3 = u2 * u, h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
      return out.copy(a).multiplyScalar(h00).addScaledVector(ta, h10 * L).addScaledVector(b, h01).addScaledVector(tb, h11 * L); };
    const tab = [];   // per segment: cumulative arc length at SUB samples
    const sK = [0]; const tmp = new THREE.Vector3(), prev = new THREE.Vector3();
    for (let k = 0; k < N - 1; k++) { const c = [0]; herm(pts[k], pts[k + 1], tans[k], tans[k + 1], 0, prev); for (let i = 1; i <= SUB; i++) { herm(pts[k], pts[k + 1], tans[k], tans[k + 1], i / SUB, tmp); c.push(c[i - 1] + tmp.distanceTo(prev)); prev.copy(tmp); } tab.push(c); sK.push(sK[k] + c[SUB]); }
    const posAt = (k, d) => { const c = tab[k]; let i = 1; while (i < SUB && c[i] < d) i++; const f = c[i] > c[i - 1] ? (d - c[i - 1]) / (c[i] - c[i - 1]) : 0, u = Math.min(1, Math.max(0, (i - 1 + f) / SUB)); return { u, p: herm(pts[k], pts[k + 1], tans[k], tans[k + 1], u, new THREE.Vector3()) }; };
    const lkAt = (k, u) => herm(lks[k], lks[k + 1], tans[k].clone().multiplyScalar(.7), tans[k + 1].clone().multiplyScalar(.7), u, new THREE.Vector3());
    // time -> arc length, segment by segment, with continuous speed
    const segT = [];
    for (let k = 0; k < N - 1; k++) {
      const T = times[k + 1] - times[k], Ls = sK[k + 1] - sK[k];
      let v0, v1;
      if (k === 0) { v0 = vIn; v1 = S[0].slow; }
      else if (k === N - 2) { v0 = sl.slow; v1 = vOut; }
      else if (k % 2 === 1) { const s = S[(k - 1) / 2]; v0 = v1 = s.slow; }        // drift through a stop
      else { v0 = S[k / 2 - 1].slow; v1 = S[k / 2].slow; }                        // travel between stops
      // solve the middle bump so the covered distance matches the path length exactly
      const base = T * (v0 + v1) / 2, b = T > 1e-6 ? Math.max(0, (Ls - base) / T) : 0;
      const x = ramp(v0, v1, b, T), xs = x(1) || 1;
      segT.push({ t0: times[k], T, Ls, x, xs, k });
    }
    const evalAt = t => {
      const g = segT.find(g => t <= g.t0 + g.T) || segT.at(-1);
      const u = g.T > 1e-6 ? Math.min(1, Math.max(0, (t - g.t0) / g.T)) : 1;
      const d = g.Ls * g.x(u) / g.xs, q = posAt(g.k, d);
      const fv = fovs[g.k] + (fovs[g.k + 1] - fovs[g.k]) * hann(q.u);
      return { p: q.p, l: lkAt(g.k, q.u), fov: fv };
    };
    const keys = [];
    for (let t = pl.T0; t <= pl.T1 + 1e-6; t += 1 / fps) { const e = evalAt(t); keys.push({ t, p: e.p.toArray(), l: e.l.toArray(), fov: e.fov }); }
    const shot = { t: pl.T0, in: pi === 0 ? 'cut' : pl.in, keys, ease: 'linear', drift: o.drift ?? .6, place: pl.name, stops: S.map(s => ({ t0: s.t0, t1: s.t1, who: s.who })) };
    if (pl.in === 'dissolve' && pi > 0) shot.dissolve = o.dissolve ?? .25;
    out.push(shot);
    // what we carry out: the exit velocity in the last stop's screen space
    const [r, u, f] = camBasis(sl.P, sl.L);
    carry = { screen: [sl.d.dot(r), sl.d.dot(u), sl.d.dot(f)], speed: vOut };
  });
  return out;
}

function camBasis(P, L) {
  const f = L.clone().sub(P).normalize(), r = f.clone().cross(new THREE.Vector3(0, 1, 0)).normalize(), u = r.clone().cross(f).normalize();
  return [r, u, f];
}
const camRight = (P, L) => camBasis(P, L)[0];

// gate: the camera never stops and never turns back inside a place (sharp direction change = > 25 deg between frames
// while it moves faster than .6 m/s: a direction change at drift speed moves the frame ~1 cm and does not read as a kink)
export function flowCheck(shots, o = {}) {
  const bad = [], vmin = o.vmin ?? .08;
  for (const s of shots) {
    const K = s.keys;
    for (let i = 1; i < K.length - 1; i++) {
      const a = V(K[i - 1].p), b = V(K[i].p), c = V(K[i + 1].p), dt = K[i + 1].t - K[i].t;
      const v1 = b.clone().sub(a), v2 = c.clone().sub(b), sp = v2.length() / dt;
      if (sp < vmin) bad.push(`${s.place} t=${K[i].t.toFixed(2)}: speed ${sp.toFixed(3)} m/s (stopped)`);
      if (sp > (o.turnMinSpeed ?? .6) && v1.length() > 1e-5 && v2.length() > 1e-5 && v1.angleTo(v2) > (o.maxTurn ?? 25) * Math.PI / 180) bad.push(`${s.place} t=${K[i].t.toFixed(2)}: turns ${(v1.angleTo(v2) * 180 / Math.PI).toFixed(0)} deg in one frame`);
    }
  }
  return bad;
}

// speed graph per frame (for tools: print or plot)
export function flowSpeeds(shots) {
  const rows = [];
  for (const s of shots) for (let i = 1; i < s.keys.length; i++) { const a = s.keys[i - 1], b = s.keys[i]; rows.push({ t: b.t, place: s.place, v: V(b.p).distanceTo(V(a.p)) / (b.t - a.t) }); }
  return rows;
}
