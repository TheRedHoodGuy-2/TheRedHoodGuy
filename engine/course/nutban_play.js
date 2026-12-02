// NUT BAN PLAY (2026-12-01): the SHARED script of both channels - shots, acting, props, camera - in PLACE SPACE.
// Each channel supplies an adapter X (its own cast, sets, faces, lights); see makePlay(). Origin: nut_ban_ch2 (course method).
// Was: NUT BAN, CHANNEL 2 (course method, 2026-12-01). Built to topics/nut_ban_ch2/brief.md + shots.md (the shared plan).
// Course camera: a new shot ~every 2 s cut on the words, push-ins, punch-ins on jokes, tiny shake on hits, still
// camera on emotional beats. Bright soft light, faces always lit. Voice + music only (no SFX).
import * as THREE from 'three';
import { walkPlan } from '../walk.js';

export const DUR = 46.2;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = u => { u = cl(u); return u * u * (3 - 2 * u); };
const lin = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
const lerpArr = (a, b, k) => a.map((v, i) => lin(v, b[i], k));
function mixPose(A, B, k) {   // array limbs + root objects only
  const o = {}; for (const n of ['armL', 'armR', 'legL', 'legR', 'head']) { const a = A[n], b = B[n]; o[n] = a && b ? lerpArr(a, b, k) : (k < .5 ? a : b) || a || b; }
  const ra = A.root || {}, rb = B.root || {}, r = {}; for (const c of new Set([...Object.keys(ra), ...Object.keys(rb)])) r[c] = lin(ra[c] ?? 0, rb[c] ?? 0, k); o.root = r; return o;
}
const at = (pose, x, y, z, ry) => ({ ...pose, root: { ...(pose.root || {}), x: x + (pose.root?.x || 0), y: y + (pose.root?.y || 0), z: z + (pose.root?.z || 0), ry: ry + (pose.root?.ry || 0) } });

// ---- poses (avatar frame: +x = the character's LEFT, +z forward; arms/legs = directions, head = [yaw, pitch, roll]) ----
export const P = {
  stand: { armL: [.08, -1, .02], armR: [-.08, -1, .02], head: [0, 0, 0] },
  breathe: t => ({ armL: [.09, -1, .03 + .02 * Math.sin(t * 2)], armR: [-.09, -1, .03 + .02 * Math.sin(t * 2 + 1)], head: [.03 * Math.sin(t * .9), .02 * Math.sin(t * 1.3), 0], root: { rz: .012 * Math.sin(t * 1.1) } }),
  // peanut man: jar in the left hand at the chest, right hand bringing a nut to the mouth
  snack: { armL: [-.25, -.35, .9], armR: [.18, .5, .85], head: [0, .12, 0] },
  snackOops: { armL: [.5, .1, .85], armR: [-.3, .2, .9], head: [0, -.12, .05], root: { rx: -.06 } },
  shock: { armL: [.55, -.55, .6], armR: [-.55, -.55, .6], head: [0, .18, 0], root: { rx: -.08 } },
  // cop slap: wind-up (right arm up + back), slap (across), follow
  copWind: { armL: [.1, -1, .05], armR: [-.65, .65, -.35], head: [-.15, .08, 0], root: { ry: .25, rz: -.03 } },
  copSlap: { armL: [.1, -1, .1], armR: [.75, -.15, .65], head: [.05, .1, 0], root: { ry: -.3 } },
  copPoint: { armL: [.1, -1, .05], armR: [.1, -.25, 1], head: [0, .1, 0] },
  sternArms: { armL: [-.35, -.55, .75], armR: [.35, -.55, .75], head: [0, .05, 0] },     // arms folded-ish in front
  shrug: { armL: [.85, -.35, .4], armR: [-.85, -.35, .4], head: [0, .02, .18], root: { y: .03 } },
  // dizzy
  dizzyArms: t => ({ armL: [.7, -.55 + .2 * Math.sin(t * 5), .3], armR: [-.7, -.55 + .2 * Math.sin(t * 5 + 2), .3], head: [.25 * Math.sin(t * 3), .1, .3 * Math.sin(t * 2.3)] }),
  // shopkeeper: left hand holds the board on the wall, right hand hammers (up / hit)
  hamUp: { armL: [-.1, .1, 1], armR: [-.2, .85, .5], head: [0, .05, 0] },
  hamHit: { armL: [-.1, .1, 1], armR: [-.15, .15, 1], head: [0, .1, 0] },
  // Ray
  proud: { armL: [.55, -.8, -.15], armR: [-.55, -.8, -.15], head: [0, -.2, 0], root: { rx: -.12 } },       // hands on hips, chest out, chin up
  offer: { armL: [.55, -.8, -.15], armR: [.05, -.3, 1], head: [0, .05, 0], root: { rx: -.04 } },
  hangHand: { armL: [.1, -1, .05], armR: [.02, -.55, .85], head: [0, .18, 0], root: { rx: .05 } },
  sob: { armL: [-.15, .55, .85], armR: [.15, .55, .85], head: [0, .25, 0], root: { rx: .12 } },
  backAway: { armL: [.35, .2, .9], armR: [-.35, .2, .9], head: [0, -.05, 0], root: { rx: -.1 } },
  // Xavier seated on the rug (legs forward, splayed), meditating hands on knees
  sit: { legL: [.35, -.05, .94], legR: [-.35, -.05, .94], armL: [.42, -.7, .55], armR: [-.42, -.7, .55], head: [0, 0, 0], root: { y: -.5 } },
  sitPoint: { legL: [.35, -.05, .94], legR: [-.35, -.05, .94], armL: [.42, -.7, .55], armR: [.25, .2, .95], head: [0, .05, 0], root: { y: -.5 } },
  sitFlex: { legL: [.35, -.05, .94], legR: [-.35, -.05, .94], armL: [.42, -.7, .55], armR: [-.75, .6, .1], head: [0, -.12, 0], root: { y: -.5, rx: -.05 } },
  sitLean: { legL: [.35, -.05, .94], legR: [-.35, -.05, .94], armL: [.42, -.7, .55], armR: [-.2, -.45, .9], head: [0, .3, 0], root: { y: -.5, rx: .25 } },
  sitBite: { legL: [.35, -.05, .94], legR: [-.35, -.05, .94], armL: [.42, -.7, .55], armR: [.3, .55, .78], head: [0, .05, 0], root: { y: -.5, rx: .05 } },
  sitFreeze: { legL: [.35, -.05, .94], legR: [-.35, -.05, .94], armL: [.42, -.7, .55], armR: [.42, .45, .8], head: [-.55, -.1, 0], root: { y: -.5, rx: -.05 } },
  // Tasha holding the plate out with both hands
  hold: { armL: [-.18, -.35, .92], armR: [.18, -.35, .92], head: [0, .05, 0] },
  holdUp: { armL: [-.16, -.15, .98], armR: [.16, -.15, .98], head: [0, -.04, .06] },
  setDown: { armL: [-.15, -.75, .65], armR: [.15, -.75, .65], head: [0, .3, 0], root: { rx: .3 } },
  smug: { armL: [.3, -.85, -.35], armR: [-.3, -.85, -.35], head: [.15, -.08, .1], root: { rz: .03 } },
};
const pf = (p, t) => typeof p === 'function' ? p(t) : p;

// ---- the shot list (shared beats; course camera). cam = [[from pos, look], [to pos, look]] ----
const SH = [
  { t0: 0.00, place: 'ms', mood: 'day', cam: [[[-.2, 1.5, 4.4], [-2.2, 1.15, -1.1]], [[-.35, 1.45, 3.9], [-2.2, 1.15, -1.1]]], fov: 40, who: 'peanutMan' },
  { t0: 1.06, place: 'ms', mood: 'day', cam: [[[.35, .6, 1.7], [-2.0, 1.3, -1.15]], [[.3, .6, 1.55], [-2.0, 1.3, -1.15]]], fov: 46, shake: [1.38, .05], who: 'peanutMan' },
  { t0: 2.60, place: 'ms', mood: 'day', cam: [[[12, 7, 1.7], [12, 7, -3.9]], [[12, 7, .9], [12, 7, -3.9]]], fov: 40 },
  { t0: 4.48, place: 'ms', mood: 'day', cam: [[[-.6, .32, 1.3], [-1.55, .12, -.5]], [[-.7, .3, 1.15], [-1.65, .12, -.55]]], fov: 44 },
  { t0: 5.90, place: 'ms', mood: 'day', cam: [[[-1.05, 1.62, .75], [-1.6, 1.58, -1.3]], [[-1.15, 1.62, .45], [-1.6, 1.58, -1.3]]], fov: 36, who: 'peanutMan' },
  { t0: 6.72, place: 'tl', mood: 'day', track: 'squirrels', fov: 52 },
  { t0: 7.94, place: 'ms', mood: 'day', cam: [[[-3.3, 1.55, .3], [-1.9, 1.4, -3.4]], [[-3.15, 1.55, .05], [-1.9, 1.4, -3.4]]], fov: 40, who: 'shopkeeper' },
  { t0: 9.56, place: 'ms', mood: 'day', track: 'dizzy', fov: 40 },
  { t0: 11.96, place: 'rp', mood: 'day', cam: [[[3.25, .5, 1.9], [2.6, 1.95, -.9]], [[3.05, .55, 1.35], [2.6, 1.95, -.9]]], fov: 42, who: 'uncleRay' },
  { t0: 13.40, place: 'rp', mood: 'day', cam: [[[-1.9, 2.25, -.5], [-1.9, 2.25, -3]], [[.6, 2.25, -.5], [.6, 2.25, -3]]], fov: 40 },
  { t0: 14.55, place: 'rp', mood: 'day', cam: [[[5.3, 1.55, 3.4], [2.6, 1.2, .05]], [[5.2, 1.55, 3.25], [2.6, 1.2, .05]]], fov: 40 },
  { t0: 16.00, place: 'rp', mood: 'day', cam: [[[3.45, 1.95, .95], [2.6, 1.85, -.7]], [[3.3, 1.92, .6], [2.6, 1.85, -.7]]], fov: 38, who: 'uncleRay' },
  { t0: 17.35, place: 'lr', mood: 'roomDay', cam: [[[.4, 1.0, 2.0], [.2, .82, -.4]], [[.32, 1.0, 1.8], [.2, .82, -.4]]], fov: 40, who: 'xavier' },
  { t0: 18.43, place: 'lr', mood: 'roomDay', cam: [[[-.55, 2.1, -1.5], [-.55, 2.1, -3.5]], [[-.55, 2.1, -1.8], [-.55, 2.1, -3.5]]], fov: 40 },
  { t0: 19.60, place: 'lr', mood: 'roomDay', cam: [[[.7, 1.25, 2.5], [.2, .8, -.4]], [[.5, 1.2, 2.0], [.2, .8, -.4]]], fov: 40, who: 'xavier' },
  { t0: 21.15, place: 'lr', mood: 'roomDay', cam: [[[1.4, 1.35, 1.5], [-2.6, 1.25, -3.4]], [[1.35, 1.35, 1.35], [-2.6, 1.25, -3.4]]], fov: 44 },
  { t0: 22.25, place: 'lr', mood: 'roomDay', cam: [[[-2.35, 1.5, -.9], [-2.9, 1.35, -3.85]], [[-2.45, 1.5, -1.25], [-2.9, 1.35, -3.85]]], fov: 40, who: 'tasha' },
  { t0: 23.65, place: 'lr', mood: 'roomDay', cam: [[[-1.0, 1.0, 1.4], [.2, .85, -.4]], [[-.85, 1.0, 1.15], [.2, .85, -.4]]], fov: 40, who: 'xavier' },
  { t0: 25.45, place: 'lr', mood: 'roomDay', track: 'tasha', fov: 42 },
  { t0: 26.40, place: 'lr', mood: 'roomDay', cam: [[[.85, 1.5, 3.0], [-.6, 1.25, .85]], [[.75, 1.48, 2.8], [-.6, 1.25, .85]]], fov: 40, who: 'tasha' },
  { t0: 28.63, place: 'lr', mood: 'roomDay', dusk: [28.7, 30.45], cam: [[[.3, 1.6, 4.6], [.15, 1.0, -1.5]], [[.3, 1.6, 4.5], [.15, 1.0, -1.5]]], fov: 44 },
  { t0: 30.53, place: 'lr', mood: 'roomNight', cam: [[[1.0, 2.35, -1.45], [1.0, 2.35, -3.5]], [[1.0, 2.35, -1.95], [1.0, 2.35, -3.5]]], fov: 38 },
  { t0: 32.31, place: 'lr', mood: 'roomNight', cam: [[[.5, 1.08, 1.75], [.2, .9, -.4]], [[.42, 1.08, 1.5], [.2, .9, -.4]]], fov: 38, who: 'xavier' },
  { t0: 33.29, place: 'lr', mood: 'roomNight', cam: [[[1.35, 1.3, 2.3], [.15, .9, -.4]], [[1.45, 1.32, 2.45], [.15, .9, -.4]]], fov: 42, shake: [33.35, .02, 1.4], who: 'xavier' },
  { t0: 34.85, place: 'lr', mood: 'roomNight', cam: [[[-.7, .7, 1.7], [-2.75, 1.3, -3.4]], [[-.75, .7, 1.55], [-2.75, 1.3, -3.4]]], fov: 44, shake: [35.38, .06] },
  { t0: 36.15, place: 'lr', mood: 'roomNight', cam: [[[-1.55, 1.75, .25], [-2.5, 1.65, -1.9]], [[-1.6, 1.75, .1], [-2.5, 1.65, -1.9]]], fov: 38, who: 'cop1' },
  { t0: 36.75, place: 'lr', mood: 'roomNight', cam: [[[1.0, 2.35, -1.9], [1.0, 2.35, -3.5]], [[1.0, 2.35, -1.95], [1.0, 2.35, -3.5]]], fov: 38 },
  { t0: 37.43, place: 'lr', mood: 'roomNight', cam: [[[-.5, 1.5, 1.9], [-2.0, 1.3, -2.0]], [[-.55, 1.5, 1.7], [-2.0, 1.3, -2.0]]], fov: 42 },
  { t0: 38.73, place: 'lr', mood: 'roomNight', cam: [[[-.75, 1.75, -.35], [-1.5, 1.65, -2.1]], [[-.85, 1.75, -.6], [-1.5, 1.65, -2.1]]], fov: 38, who: 'cop2' },
  { t0: 40.87, place: 'rp', mood: 'evening', cam: [[[3.25, 1.95, 1.35], [2.6, 1.8, -1.0]], [[3.15, 1.95, 1.05], [2.6, 1.8, -1.0]]], fov: 38, who: 'uncleRay' },
  { t0: 42.15, place: 'rp', mood: 'evening', cam: [[[3.9, 1.7, 4.6], [1.2, 1.4, -2.2]], [[3.85, 1.7, 4.5], [1.2, 1.4, -2.2]]], fov: 44 },
  { t0: 43.09, place: 'rp', mood: 'evening', pull: 43.6, cam: [[[.35, 2.1, 1.9], [0, 1.55, -3]], [[.7, 2.45, 5.0], [0, 1.55, -3]]], fov: 40 },
];
SH.forEach((s, i) => s.t1 = SH[i + 1]?.t0 ?? DUR);
export const SHOTS = SH;
export { SH, mixPose, at as atPose };


// makePlay(X): X = { C, SQ, flap, anchor(place), setPlace(place, mood, t), face(a, expr), talk(a, expr, state),
//   y(place, x, z, y), jar, spill, calendar(n), boards[], clock(hh, mm, t), outside(night, siren), sirens(r, b), lamp(night),
//   lrDoor(rot), plate, plateOnTable[x,y,z], rpDoor(rot), porchLight(on), cookie, camera(posW, lookW, fov, shot, t), camFor?(i, shot),
//   paths?: { name: [[x,z]...] } overrides, spots?: { name: [x, y, z, ry] } overrides }
export function makePlay(X) {
  const C = X.C, SQ = X.SQ, flap = X.flap, cookie = X.cookie;
  const handW = (a, side) => { a.root.updateMatrixWorld(true); return a.parts[side].localToWorld(V3(0, -.95, 0)); };
  const face = (a, expr) => X.face(a, expr);
  const talk = (a, expr, t, t0, t1) => { const st = t >= t0 && t <= t1 ? flap.states[Math.round(t * flap.fps)] || 0 : 0; X.talk(a, expr, st); };
  let PL = 'ms';
  const pose = (a, p, x, y, z, ry) => { a.rig.pose(at(p, x, X.y(PL, x, z, y), z, ry)); };
  const PATH = (n, d) => X.paths?.[n] || d;
  // walks
  const W2 = (path, t0, o = {}) => walkPlan({ path, t0, step: o.step || .62, T: o.T || .42, style: o.style || {}, ...(o.arm ? { arm: o.arm } : {}), ...(o.lift ? { lift: o.lift } : {}) });
  const walkPose = (a, wp, t, arms) => { const w = wp.at(t), p = { ...w.pose, root: { ...w.pose.root, x: w.x + (w.pose.root.x || 0), y: (w.pose.root.y || 0) + X.y(PL, w.x, w.z, 0), z: w.z + (w.pose.root.z || 0), ry: w.heading + (w.pose.root.ry || 0) } }; if (arms) Object.assign(p, arms); a.rig.pose(p); return w; };
  const copWalk = W2(PATH('copWalk', [[-3.8, -.75], [-2.4, -1.0]]), -.05, { T: .4 });
  const diz1 = W2([[.3, -2.7], [-2.3, .3]], 9.3, { T: .5, step: .5, style: { tilt: .09 } }), diz2 = W2([[1.3, -3.3], [-1.3, -.2]], 9.45, { T: .52, step: .5, style: { tilt: .09 } });
  const tashaIn = W2(PATH('tashaIn', [[-2.9, -3.85], [-2.75, -2.6], [-2.2, -1.7]]), 23.75, { T: .4 });
  const tashaGo = W2(PATH('tashaGo', [[-2.2, -1.7], [-.75, .9]]), 25.05, { T: .36, step: .68 });
  const cop1In = W2([[-2.9, -4.05], [-2.9, -3.3], [-2.5, -1.9]], 35.72, { T: .36, step: .7 }), cop2In = W2([[-2.9, -5.4], [-2.9, -3.4], [-1.5, -2.1]], 35.95, { T: .36, step: .7 });
  const rayRun = W2(PATH('rayRun', [[2.6, -1.0], [.9, -1.9], [0, -3.4]]), 42.2, { T: .27, step: 1.05, arm: 1.9, lift: .16, style: { lean: .24, tilt: .07, twist: .1 } });
  const KICK = { wind: { armL: [.55, -.5, .3], armR: [-.55, -.5, .3], legL: [0, -1, -.05], legR: [0, -.55, -.83], head: [0, .05, 0], root: { rx: .08 } },
    hit: { armL: [.65, -.2, -.4], armR: [-.65, -.2, -.4], legL: [0, -1, -.12], legR: [0, .22, .97], head: [0, .12, 0], root: { rx: -.2 } } };
  // the jar's flight after the slap + the peanut spill (closed form, seeded): each nut leaves the jar mouth between the hit
  // and +.5 s with the jar's velocity plus a random spread, falls under gravity, lands, skids a little and stays
  let H0 = null; const HIT = 1.38, jarPath = t => { const k = seg(t, HIT, 2.2), h0 = H0 || V3(-1.75, 1.0, -.9), h1 = V3(-.9, .11, -.2); return V3(lin(h0.x, h1.x, k), lin(h0.y, h1.y, k) + 1.6 * k * (1 - k), lin(h0.z, h1.z, k)); };
  let NUTS = null; const mkNuts = () => (() => { let rs = 11; const R = () => (rs = (rs * 16807) % 2147483647) / 2147483647; return Array.from({ length: 160 }, (_, i) => { const tb = HIT + (i < 70 ? R() * .08 : R() * .5); const o = jarPath(tb), o2 = jarPath(tb + .02); const jv = o2.clone().sub(o).multiplyScalar(50 * .5); return { tb, o, v: V3(jv.x + (R() - .5) * 2.6, 1.0 + R() * 2.2, jv.z + (R() - .5) * 2.0), rot: [R() * 6, R() * 6, R() * 6], spin: 6 + R() * 14 }; }); })();
  const q = new THREE.Object3D();
  const spillAt = t => { const sp = X.spill; sp.visible = t >= HIT; if (!sp.visible) return; if (!NUTS) NUTS = mkNuts(); let n = 0;
    for (const u of NUTS) { if (t < u.tb) continue; const d = t - u.tb, g = 9.8, tl = (u.v.y + Math.sqrt(u.v.y * u.v.y + 2 * g * Math.max(0, u.o.y - .02))) / g;
      if (d < tl) { q.position.set(u.o.x + u.v.x * d, u.o.y + u.v.y * d - .5 * g * d * d, u.o.z + u.v.z * d); q.rotation.set(u.rot[0] + u.spin * d, u.rot[1], u.rot[2] + u.spin * d); }
      else { const e = d - tl, sk = .12 * (1 - Math.exp(-e * 6)); q.position.set(u.o.x + u.v.x * (tl + sk), .02, u.o.z + u.v.z * (tl + sk)); q.rotation.set(Math.PI / 2, u.rot[1], u.rot[2] + u.spin * tl); }
      q.updateMatrix(); sp.setMatrixAt(n++, q.matrix); }
    sp.count = n; sp.instanceMatrix.needsUpdate = true; };
  let calDrawn = -1, outMood = '', lastShot = -1;
  const dbg = {};
  const update = t => {
    const si = Math.max(0, SH.findIndex((s, i) => t >= s.t0 && t < s.t1) >= 0 ? SH.findIndex(s => t >= s.t0 && t < s.t1) : SH.length - 1), sh = SH[si];
    // place + mood
    const dusk = sh.dusk ? ss(seg(t, sh.dusk[0], sh.dusk[1])) : (sh.mood === 'roomNight' ? 1 : 0), mood = sh.dusk ? (dusk < .5 ? 'roomDay' : 'roomNight') : sh.mood; PL = sh.place; X.setPlace(sh.place, mood, t, sh.dusk ? dusk : null); const AN = X.anchor(sh.place);
    const own = o => { if (o.parent !== AN) AN.add(o); return o; };
    for (const a of Object.values(C)) a.root.visible = false; SQ.forEach(s => s.visible = false); X.jar.visible = false; X.spill.visible = false; X.plate.visible = false;
    const show = a => (own(a.root), a.root.visible = true, a);

    if (sh.place === 'ms' && t < 7) {                                            // HOOK: the slap, the calendar, the jar
      const pm = show(C.peanutMan), cp = show(C.cop1);
      const hit = 1.38;
      if (t < hit) { pose(pm, mixPose(P.snack, P.breathe(t), .2), -1.6, 0, -1.3, .3); face(pm, 'happy'); }
      else { pose(pm, mixPose(P.snackOops, P.shock, ss(seg(t, hit + .1, hit + .5))), -1.6, 0, -1.3, .3 + .35 * ss(seg(t, hit, hit + .3))); face(pm, t < 5.9 ? 'surprised' : 'shocked'); }
      if (t < 1.0) { walkPose(cp, copWalk, t, { armR: [-.1, -1, .05] }); face(cp, 'stern'); }
      else if (t < hit) { const k = ss(seg(t, 1.0, 1.25)), kk = ss(seg(t, 1.25, hit)); pose(cp, mixPose(mixPose(P.stand, P.copWind, k), P.copSlap, kk), -2.4, 0, -1.0, 1.05); face(cp, 'angry'); }
      else { const k = ss(seg(t, hit, hit + .35)); pose(cp, mixPose(P.copSlap, P.copPoint, ss(seg(t, 4.5, 5.2)) * .0 + k * .3), -2.4, 0, -1.0, 1.05); face(cp, 'stern'); }
      // the jar: in the hand -> flies -> (shot 4) rolls to the cop's shoe
      const jar = own(X.jar); own(X.spill); jar.visible = true;
      if (!H0) { pose(pm, mixPose(P.snack, P.breathe(hit), .2), -1.6, 0, -1.3, .3); const h = AN.worldToLocal(handW(pm, 'armL')); H0 = V3(h.x, h.y - .1, h.z);   // the jar's take-off = the hand at the slap
        if (t >= hit) pose(pm, mixPose(P.snackOops, P.shock, ss(seg(t, hit + .1, hit + .5))), -1.6, 0, -1.3, .3 + .35 * ss(seg(t, hit, hit + .3))); else pose(pm, mixPose(P.snack, P.breathe(t), .2), -1.6, 0, -1.3, .3); }
      if (t < hit) { const h = handW(pm, 'armL'); jar.position.set(h.x, h.y - .1, h.z); jar.rotation.set(0, 0, 0); }
      else if (t < 2.6) { const p = jarPath(t); jar.position.copy(p); const k = seg(t, hit, 2.2); jar.rotation.set(k * 9, 0, k * 6); }
      else { const k = 1 - Math.pow(1 - seg(t, 4.48, 5.6), 2.2); jar.position.set(lin(-.95, -2.15, k), .11, lin(-.25, -.72, k)); jar.rotation.set(0, -.5, Math.PI / 2); jar.rotateY(0); jar.children.forEach(() => {}); jar.rotation.x = -k * 12; }
      jar.getObjectByName('lid').visible = t < hit; jar.userData.inner.count = t < hit ? 70 : Math.max(14, Math.round(70 - 56 * seg(t, hit, hit + .5)));
      spillAt(t);
      // the calendar: Xs fill as the words run (shot 3)
      const n = Math.round(30 * ss(seg(t, 2.8, 4.3))); if (n !== calDrawn) { calDrawn = n; X.calendar(n); }
    }
    if (sh.place === 'tl') {                                                     // squirrels leave town
      SQ.forEach((s, i) => { own(s); s.visible = true; const x = lin(-1.3, 2.4, seg(t, 6.72 - i * .12, 7.94 + .1)) - i * .75, hop = Math.abs(Math.sin((t * 7 + i) * Math.PI)) * .07; s.position.set(x, hop, .1 + (i % 2) * .35); s.rotation.set(0, Math.PI / 2, .06 * Math.sin(t * 14 + i)); });
    }
    if (sh.place === 'ms' && t >= 7.94 && t < 9.56) {                            // the nut shop boards up
      const sk = show(C.shopkeeper), ph = (t * 3.2) % 1, k = ph < .7 ? ss(ph / .7) : 1 - ss((ph - .7) / .3);
      pose(sk, mixPose(P.hamHit, P.hamUp, k), -1.35, 0, -3.3, -1.2); face(sk, 'sad');
      X.boards.forEach((b, i) => b.visible = t >= [7.94, 8.4, 8.85, 9.25][i]);
    } else X.boards.forEach(b => b.visible = sh.place === 'ms' && t >= 7.94 && t < 12);
    if (sh.place === 'ms' && t >= 9.56) {                                        // grown men walk around dizzy
      for (const [k, wp, o] of [['dizzy1', diz1, 0], ['dizzy2', diz2, 1.7]]) { const a = show(C[k]); walkPose(a, wp, t, P.dizzyArms(t + o)); a.root.rotation.z += .08 * Math.sin(t * 2.6 + o); face(a, 'dizzy'); }
    }
    if (sh.place === 'rp' && t < 20) {                                           // Uncle Ray: proud, the certificates, the handshake
      const r = show(C.uncleRay), n = C.neighbour; if (t >= 14.55) show(n);
      if (t < 14.75) { pose(r, mixPose(P.proud, P.breathe(t), .15), 2.6, .55, -.75, 0); face(r, 'triumph'); }
      else if (t < 16.1) { pose(r, mixPose(P.proud, P.offer, ss(seg(t, 14.75, 15.1))), 2.6, .55, -.75, 0); face(r, 'happy'); }
      else { pose(r, mixPose(P.offer, P.hangHand, ss(seg(t, 16.1, 16.9))), 2.6, .55, -.75, 0); face(r, t < 16.6 ? 'awkward' : 'disappointed'); }
      const back = ss(seg(t, 15.0, 16.0)); pose(n, mixPose(P.stand, P.backAway, ss(seg(t, 14.9, 15.3))), 2.75 + .35 * back, 0, .95 + .9 * back, 2.75); face(n, t < 15 ? 'neutral' : 'nervous');
    }
    if (sh.place === 'lr') {                                                     // the living room
      const x = show(C.xavier), X0 = [.2, 0, -.4];
      // clock + window + calendar state
      const night = mood === 'roomNight', nk = sh.place === 'lr' ? (sh.dusk ? dusk : night ? 1 : 0) : 0;
      let hh = 6, mm = 0; if (t >= 30.53) { const k = ss(seg(t, 30.6, 31.7)); const tot = lin(21 * 60 + 40, 23 * 60 + 59, k); hh = Math.floor(tot / 60); mm = tot % 60; }
      if (t >= 36.9) mm = 0, hh = 0; else if (t >= 32) { hh = 23; mm = 59; } if (t >= 28.63 && t < 30.53) { const tot = lin(18 * 60, 21 * 60 + 40, seg(t, 28.63, 30.5)); hh = Math.floor(tot / 60); mm = tot % 60; }
      X.clock(hh, mm, t);
      const siren = t >= 33.35 && t < 40.87 ? (Math.floor(t * 6) % 2 ? 1 : -1) : 0, om = Math.round(nk * 40) + ':' + siren;
      if (om !== outMood) { outMood = om; X.outside(nk, siren); }
      X.sirens(siren > 0 ? 22 : siren < 0 ? 2 : 0, siren < 0 ? 22 : siren > 0 ? 2 : 0); X.lamp(nk);
      // the door: Tasha opens it (21.3), it shuts behind her (24.6); the cops kick it in (35.33)
      let dr = 0; if (t >= 21.2 && t < 25) dr = -1.35 * ss(seg(t, 21.2, 21.75)) * (1 - ss(seg(t, 24.4, 24.9)));
      if (t >= 35.15) { const k = seg(t, 35.3, 35.42); dr = t < 35.3 ? .03 * Math.sin(t * 90) : -1.55 * k + (t > 35.42 ? .12 * Math.sin((t - 35.42) * 14) * Math.exp(-(t - 35.42) * 5) : 0); }
      X.lrDoor(dr);
      // Xavier
      if (t < 21.15) { const k = ss(seg(t, 19.7, 20.2)) * (1 - ss(seg(t, 20.5, 21.0))); pose(x, mixPose(mixPose(P.sit, P.sitFlex, k), P.breathe(t), .1), ...X0, 0); if (t < 17.4) face(x, 'asleep'); else if (t < 18.43) talk(x, 'happy', t, 17.35, 18.4); else face(x, t < 19.6 ? 'confident' : 'pleased'); }
      else if (t < 23.65) { const k = ss(seg(t, 21.3, 21.75)); pose(x, { ...P.sit, head: [-.9 * k, 0, 0] }, ...X0, -.5 * k); face(x, 'curious'); }
      else if (t < 25.45) { const k = ss(seg(t, 23.7, 24.1)); pose(x, mixPose({ ...P.sit, head: [-.9, 0, 0] }, { ...P.sitPoint, armR: [.55, .25, .8], head: [-.3, 0, .1] }, k), ...X0, -1.1); face(x, 'skeptical'); }
      else if (t < 28.63) { pose(x, { ...P.sit, head: [-.35, .05, 0] }, ...X0, -.55); face(x, t < 27.6 ? 'curious' : 'nervous'); }
      else if (t < 32.31) { pose(x, mixPose(P.sit, P.sitLean, .4 + .15 * Math.sin(t * 2)), ...X0, 0); face(x, t < 30.5 ? 'nervous' : 'gulp'); }
      else if (t < 33.29) { const k = ss(seg(t, 32.31, 32.6)); pose(x, mixPose(P.sitLean, P.sitBite, k), ...X0, 0); face(x, t < 32.7 ? 'hungry' : 'chewing'); }
      else if (t < 37.43) { const k = ss(seg(t, 33.35, 33.6)); pose(x, mixPose(P.sitBite, P.sitFreeze, k), ...X0, 0); face(x, t < 35.3 ? 'gulp' : 'terrified'); }
      else { pose(x, mixPose(P.sitFreeze, P.sit, ss(seg(t, 39.4, 40.2))), ...X0, -.35); face(x, t < 39.8 ? 'nervous' : 'pleased'); }
      cookie.visible = t >= 32.45 && t < 40.87;
      // Tasha + the plate
      if (t >= 21.15 && t < 28.63) {
        const ta = show(C.tasha);
        if (t < 23.75) { pose(ta, mixPose(P.hold, P.holdUp, ss(seg(t, 22.3, 22.7))), -2.9, 0, -3.85, 0); face(ta, 'happy'); }
        else if (t < 25.05) walkPose(ta, tashaIn, t, { armL: P.hold.armL, armR: P.hold.armR });
        else if (t < 26.9) walkPose(ta, tashaGo, t, { armL: P.hold.armL, armR: P.hold.armR });
        else { const k = ss(seg(t, 26.9, 27.35)), k2 = ss(seg(t, 27.5, 27.95)); pose(ta, mixPose(mixPose(P.hold, P.setDown, k), P.smug, k2), -.75, 0, .9, 1.35); }
        if (t >= 23.75) { if (t >= 26.39) talk(ta, 'smug', t, 26.39, 27.9); else face(ta, 'smug'); }
      }
      const plate = own(X.plate); plate.visible = t >= 21.15;
      if (t >= 21.15 && t < 27.4) { const a = AN.worldToLocal(handW(C.tasha, 'armL')), b = AN.worldToLocal(handW(C.tasha, 'armR')); plate.position.set((a.x + b.x) / 2, (a.y + b.y) / 2 - .02, (a.z + b.z) / 2); plate.rotation.y = C.tasha.root.rotation.y; }
      else { plate.position.set(...X.plateOnTable); plate.rotation.y = 0; }
      X.plate.userData.cookies[4].visible = t < 32.45;
      // the cops
      if (t >= 35.05) {
        const c1 = show(C.cop1), c2 = show(C.cop2);
        if (t < 35.72) { const kw = ss(seg(t, 35.05, 35.24)), kh = ss(seg(t, 35.24, 35.32)), kd = ss(seg(t, 35.55, 35.72)); pose(c1, mixPose(mixPose(mixPose(P.stand, KICK.wind, kw), KICK.hit, kh), P.stand, kd), -2.9, 0, -4.05, 0); }
        else if (t < 36.3) walkPose(c1, cop1In, t, { armL: [.1, -1, .05], armR: [-.1, -1, .05] });
        else if (t < 37.43) { const k = ss(seg(t, 36.25, 36.7)); pose(c1, { ...P.stand, head: [0, -.15 * k, 0] }, -2.5, 0, -1.9, lin(.55, 1.95, k)); }
        else { const k = ss(seg(t, 37.5, 37.85)) * (1 - ss(seg(t, 38.6, 39.1))); pose(c1, mixPose(P.stand, P.shrug, k), -2.5, 0, -1.9, lin(1.95, .7, ss(seg(t, 37.3, 37.6)))); }
        if (t < 36.7) walkPose(c2, cop2In, t, { armL: [.1, -1, .05], armR: [-.1, -1, .05] });
        else { const k = ss(seg(t, 37.55, 37.9)) * (1 - ss(seg(t, 38.65, 39.15))); pose(c2, mixPose(P.stand, P.shrug, k), -1.5, 0, -2.1, .55); }
        face(c1, t < 37.4 ? 'stern' : 'unamused'); if (t >= 38.73) talk(c2, 'deadpan', t, 38.73, 40.45); else face(c2, t < 37.4 ? 'stern' : 'unamused');
      }
    }
    if (sh.place === 'rp' && t >= 40) {                                          // Ray cries, runs inside, slams the door
      const r = C.uncleRay;
      if (t < 42.2) { show(r); pose(r, mixPose(P.sob, P.breathe(t * 3), .15), 2.6, .55, -1.0, 0); r.root.position.y += .02 * Math.abs(Math.sin(t * 9)); face(r, 'sob'); }
      else if (t < 43.1) { own(r.root); const w = walkPose(r, rayRun, t); r.root.position.y += X.deckLift ?? .55; face(r, 'sob'); r.root.visible = w.z > (X.rayGoneZ ?? -3.05); }
      X.rpDoor(t < 43.25 ? -1.3 : -1.3 * (1 - ss(seg(t, 43.25, 43.42))) + (t > 43.42 ? .05 * Math.sin((t - 43.42) * 30) * Math.exp(-(t - 43.42) * 8) : 0)); X.porchLight(true);
    } else if (sh.place === 'rp') { X.rpDoor(0); X.porchLight(false); }

    // camera
    let pos, look;
    if (sh.track === 'squirrels') { const sx = SQ[1].position.x; const k = seg(t, 6.72, 7.94); pos = V3(lin(1.2, 2.9, k), .55, 2.9); look = V3(lin(-.4, 1.3, k), .95, -1.4); }
    else if (sh.track === 'dizzy') { const a = C.dizzy1.root.position, b = C.dizzy2.root.position, m = V3((a.x + b.x) / 2, 1.05, (a.z + b.z) / 2); pos = V3(m.x - .4, 1.45, m.z + 4.6); look = m; }
    else if (sh.track === 'tasha') { const a = C.tasha.root.position; pos = V3(a.x + 1.9, 1.5, a.z + 2.4); look = V3(a.x, 1.15, a.z); }
    else { const k = sh.pull ? ss(seg(t, sh.pull, sh.t1)) : ss(seg(t, sh.t0, sh.t1)) * .5 + seg(t, sh.t0, sh.t1) * .5, [[p0, l0], [p1, l1]] = X.camFor?.(si, sh) || sh.cam; pos = V3(...lerpArr(p0, p1, k)); look = V3(...lerpArr(l0, l1, k)); }
    if (sh.shake) { const [th, amp, len = .35] = sh.shake, e = t >= th ? Math.exp(-(t - th) / (len * .4)) * (t - th < len ? 1 : 0) : 0; pos.x += amp * e * Math.sin(t * 71); pos.y += amp * e * Math.sin(t * 53 + 1); }
    X.camera(AN.localToWorld(pos), AN.localToWorld(look), sh.fov || 40, sh, t);
    lastShot = si; dbg.shot = si;
    return true;
  };
  return { update, dbg };
}
