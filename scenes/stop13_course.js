// STOP 13, COURSE METHOD TEST (Xavier 2026-12-02 08:32: "forget everything you know about that video... follow the course
// exactly, keep only our camera smoothness, animation, faces, clothing textures, hair, accessories"). Not for posting.
// Voice = the original English audio (topics/stop13_course/voice), script = its transcript. Worlds built from scratch
// (engine/course/sets_stop13.js). Shot plan = course Lessons 8 + 14: one picture per line, a new shot ~every 1.5-2 s ON the
// words, shot type by the line's job. Cast = ours (cast.json + sprite faces). Nothing taken from the original's visuals.
import * as THREE from 'three';
import { loadFonts, makeLights, signTex } from '../engine/course/sets2.js';
import { bus as makeBus, BUS, stop13Street, S13, hometown, bedroom } from '../engine/course/sets_stop13.js';
import { stage } from '../engine/act.js';
import { AI_PLACE, EMOTIONS } from '../engine/faceset.js';
import { walkPlan } from '../engine/walk.js';
import { altiLayers, ALTI_PLACE } from '../engine/cast.js';
import { STUD } from '../engine/r6.js';

export const DUR = 150.0;
const V3 = (x, y, z) => new THREE.Vector3(x, y, z), PI = Math.PI;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ss = u => { u = cl(u); return u * u * (3 - 2 * u); }, lin = (a, b, k) => a + (b - a) * k, seg = (t, a, b) => cl((t - a) / (b - a));
const lerpA = (a, b, k) => a.map((v, i) => lin(v, b[i], k));
function mixPose(A, B, k) { const o = {}; for (const n of ['armL', 'armR', 'legL', 'legR', 'head']) { const a = A[n], b = B[n]; o[n] = Array.isArray(a) && Array.isArray(b) ? lerpA(a, b, k) : (k < .5 ? a : b) || a || b; }
  const ra = A.root || {}, rb = B.root || {}, r = {}; for (const c of new Set([...Object.keys(ra), ...Object.keys(rb)])) r[c] = lin(ra[c] ?? 0, rb[c] ?? 0, k); o.root = r; return o; }
const pf = (p, t) => typeof p === 'function' ? p(t) : p;

// ---------------- POSES (avatar frame: +x = the character's LEFT, +z forward; limbs = directions; head = [yaw, pitch, roll]) ----------------
const SEATY = .86, LEGS = { legL: [.02, -.77, .64], legR: [-.02, -.77, .64] };
const P = {
  stand: t => ({ armL: [.08, -1, .03 + .02 * Math.sin(t * 2)], armR: [-.08, -1, .03 + .02 * Math.sin(t * 2 + 1)], head: [.03 * Math.sin(t * .8), .02 * Math.sin(t * 1.2), 0], root: { rz: .01 * Math.sin(t * 1.1) } }),
  seat0: t => ({ ...LEGS, armL: [.06, -.95, .25], armR: [-.06, -.95, .25], head: [.04 * Math.sin(t * .7), .03 * Math.sin(t * 1.1), 0], root: { y: SEATY } }),
  seat: t => ({ ...LEGS, armL: [.06, -.95, .25], armR: [-.06, -.95, .25], head: [.04 * Math.sin(t * .7), .03 * Math.sin(t * 1.1), 0], root: { y: SEATY } }),
  seatNod: t => ({ ...LEGS, armL: [.06, -.95, .25], armR: [-.06, -.95, .25], head: [0, .15 + .3 * ss((Math.sin(t * 2.6) + 1) / 2), .1], root: { y: SEATY, rx: .05 } }),
  seatSleep: t => ({ ...LEGS, armL: [.15, -.85, .5], armR: [-.15, -.85, .5], head: [.15, .38 + .02 * Math.sin(t * 1.4), .38], root: { y: SEATY, rz: -.06 } }),
  seatJolt: { legL: [.02, -.82, .56], legR: [-.02, -.82, .56], armL: [.12, -.6, .55], armR: [-.45, -.35, .65], head: [0, -.15, 0], root: { y: SEATY + .03, rx: -.1 } },
  pinch: { ...LEGS, armL: [.55, -.2, .55], armR: [-.1, -.85, .4], head: [.55, .08, 0], root: { y: SEATY, rz: -.35 } },
  thumbs: { ...LEGS, armL: [.06, -.95, .25], armR: [-.25, .6, -.35], head: [0, -.05, .08], root: { y: SEATY } },
  wag: t => ({ ...LEGS, armL: [.06, -.95, .25], armR: [-.15 + .14 * Math.sin(t * 13), .7, -.3], head: [.06 * Math.sin(t * 13), .02, 0], root: { y: SEATY } }),
  seatAlone: t => ({ ...LEGS, armL: [.06, -.95, .25], armR: [-.06, -.95, .25], head: [0, .12 + .05 * Math.sin(t * 1.3), .05], root: { y: SEATY, rz: .02 } }),
  eyesClose: t => ({ ...LEGS, armL: [.15, -.85, .5], armR: [-.15, -.85, .5], head: [.1, .3, .25], root: { y: SEATY, rz: .04 } }),
  wake: { legL: [.02, -.82, .56], legR: [-.02, -.82, .56], armL: [.1, -.6, .55], armR: [-.4, -.4, .65], head: [.4, -.05, 0], root: { y: SEATY + .02, rx: -.08 } },
  lookBack: { ...LEGS, armL: [.15, -.88, .28], armR: [-.22, -.8, .35], head: [-.9, 0, 0], root: { y: SEATY, ry: -.18 } },
  drive: t => ({ legL: [.06, -.7, .71], legR: [-.06, -.7, .71], armL: [-.2, -.5, .72], armR: [.2, -.5, .72], head: [.03 * Math.sin(t * .5), .06, 0], root: { y: 1.1 } }),
  oath: { legL: [.06, -.7, .71], legR: [-.06, -.7, .71], armL: [-.3, -.5, .7], armR: [-.25, .95, -.15], head: [-.35, -.08, .1], root: { y: 1.1, ry: -.35 } },
  ghostDrive: t => ({ legL: [.06, -.7, .71], legR: [-.06, -.7, .71], armL: [-.2, -.5, .72], armR: [.2, -.5, .72], head: [0, .22, 0], root: { y: 1.1 } }),
  ghostTurn: { legL: [.06, -.7, .71], legR: [-.06, -.7, .71], armL: [-.3, -.5, .7], armR: [.1, -.55, .72], head: [-1.05, .1, 0], root: { y: 1.1, ry: -.38 } },
  run: null,
  yell: { armL: [.3, -.85, -.35], armR: [-.3, -.85, -.35], head: [0, -.22, 0], root: { rx: .14 } },
  plead: { armL: [.35, -.2, .92], armR: [-.35, -.2, .92], head: [0, -.05, 0], root: { rx: .06 } },
  window: { armL: [.25, .35, .9], armR: [-.25, .35, .9], head: [0, -.05, 0], root: { rx: .05 } },
  atDoor: t => ({ armL: [.3, -.85, .22], armR: [-.15, -.95, .1], head: [.05 * Math.sin(t * .9), .08, 0] }),
  crossArms: { ...LEGS, armL: [-.3, -.28, .92], armR: [.3, -.33, .9], head: [.25, -.12, .08], root: { y: SEATY } },
  leanFwd: { legL: [.02, -.9, .4], legR: [-.02, -.9, .4], armL: [.15, -.8, .4], armR: [-.15, -.8, .4], head: [0, -.18, 0], root: { y: SEATY + .04, z: .3, rx: .22 } },
  standUp: { armL: [.2, -.9, .2], armR: [-.2, -.9, .2], head: [0, -.05, 0], root: { rx: .05 } },
  boyPoint: { armL: [.08, -1, .03], armR: [-.15, .1, .99], head: [-.15, .05, 0] },
  gaming: t => ({ legL: [.08, -.55, .83], legR: [-.08, -.55, .83], armL: [-.12, -.3, .95], armR: [.12, -.3, .95], head: [0, .05 + .02 * Math.sin(t * 9), .02 * Math.sin(t * 7)], root: { y: .1, rx: -.05 } }),
  sickBed: t => ({ legL: [.06, .02, 1], legR: [-.06, .02, 1], armL: [.3, -.55, .6], armR: [-.3, -.4, .65], head: [0, .1 + .03 * Math.sin(t * 2.2), .05], root: { y: .14 } }),
  // Ruth
  ruthStand: t => ({ armL: [-.22, -.6, .76], armR: [.22, -.6, .76], head: [.04 * Math.sin(t * .9), .08, 0] }),
  whisper: { armL: [-.2, -.6, .75], armR: [-.05, .55, .83], head: [0, .05, -.06] },
  oneFinger: { armL: [-.2, -.6, .75], armR: [-.1, .85, .5], head: [0, -.02, .08] },
  pointIn: { armL: [-.2, -.6, .75], armR: [.1, .25, .97], head: [-.1, 0, 0] },
  headShake: t => ({ armL: [-.22, -.6, .76], armR: [.22, -.6, .76], head: [.32 * Math.sin(t * 9), .06, 0] }),
  ruthSad: t => ({ armL: [-.15, -.8, .55], armR: [.15, -.8, .55], head: [0, .28, .05 * Math.sin(t)], root: { rx: .04 } }),
  ruthSeat: t => ({ ...LEGS, armL: [.18, -.75, .62], armR: [-.18, -.75, .62], head: [0, .05, 0], root: { y: SEATY } }),
  ruthShake: t => ({ ...LEGS, armL: [.18 + .02 * Math.sin(t * 40), -.75, .62], armR: [-.18 + .02 * Math.sin(t * 37), -.75, .62], head: [0, .18, 0], root: { y: SEATY - .05 } }),
  pressGlass: t => ({ ...LEGS, armL: [.62, .45, .64], armR: [-.15, .45, .88], head: [0, -.05, .1], root: { y: SEATY, ry: -.9 } }),
  sob: t => ({ ...LEGS, armL: [.6, .4, .69], armR: [-.6, .4, .69], head: [0, .2, 0], root: { y: SEATY, ry: -.9 } }),
  // kids at Stop 13
  porchSit: t => ({ legL: [.08, -.75, .65], legR: [-.08, -.75, .65], armL: [.25, -.8, .5], armR: [-.25, -.8, .5], head: [.04 * Math.sin(t * .6 + 1), .04, 0], root: { y: -.01 } }),
  curbSit: t => ({ legL: [.1, -.16, .98], legR: [-.1, -.16, .98], armL: [.16, -.8, .5], armR: [-.16, -.8, .5], head: [.04 * Math.sin(t * .7), .05, 0], root: { y: .18 } }),
  swingSit: t => ({ legL: [.06, -.85, .52], legR: [-.06, -.85, .52], armL: [.12, .85, -.05], armR: [-.12, .85, -.05], head: [0, .05, 0], root: { y: -.12 } }),
  holdPack: t => ({ armL: [-.12, -.6, .78], armR: [.12, -.6, .78], head: [.03 * Math.sin(t * .8), .04, 0] }),
  waveIn: t => ({ legL: [.06, -.7, .71], legR: [-.06, -.7, .71], armL: [-.2, -.5, .72], armR: [-.55, .55 + .15 * Math.sin(t * 9), .6], head: [-.9, -.05, .08], root: { y: 1.1, ry: -.35 } }),
  oldDrive: t => ({ legL: [.06, -.7, .71], legR: [-.06, -.7, .71], armL: [-.2, -.5, .72], armR: [.2, -.5, .72], head: [-.8, -.02, .08], root: { y: 1.1, ry: -.25 } }),
  oldTurn: t => ({ legL: [.06, -.7, .71], legR: [-.06, -.7, .71], armL: [.04, -.85, .45], armR: [-.2, -.8, .5], head: [-.85, -.04, .05], root: { y: 1.1, ry: -.3 } }),
  momWait: t => ({ armL: [-.35, -.3, .88], armR: [.3, -.5, .8], head: [.15 * Math.sin(t * .5), .02, 0] }),
  momWave: t => ({ armL: [.08, -1, .03], armR: [-.4, .75 + .12 * Math.sin(t * 10), .45], head: [0, -.05, .1] }),
  standUpKid: t => ({ armL: [.15, -.9, .3], armR: [-.15, -.9, .3], head: [0, -.08, 0], root: { rx: .05 } }),
};

// ---------------- SHOTS (course: one picture per line, cuts on the words) ----------------
// subj: actor name | 'pt' with at:[x,y,z] (place coords); size: xcu .32 / cu .55 / mcu .85 / ms 1.35 / ws 2.6 / ews 5.5 (frame height m);
// az: degrees around the subject from its facing (0 = in front); el: 'eye' | 'low' | 'high'; move: push / pull / punch / still / truckL / truckR / craneUp / craneDown / track
// cam: explicit [[p0, l0], [p1, l1]] in place coords (wins). place: 'bus' (bus-local) | 's13' | 'town' | 'room'. host: what is seen around the bus.
const S = (t0, place, o) => ({ t0, place, ...o });
const SH = [
  S(0.00, 'bus', { mood: 'busDay', bd: 'town', subj: 'boy', size: 'mcu', az: 20, move: 'push' }),
  S(1.50, 's13', { mood: 'night13', subj: 'pt', cam: [[[2.6, 1.0, 6.6], [-1.5, 1.8, 0]], [[2.4, 1.02, 6.4], [-1.8, 1.8, 0]]], fov: 48 }),
  S(3.90, 'town', { mood: 'day', subj: 'pt', cam: [[[3.4, 1.95, 4.9], [3.4, 1.85, .3]], [[3.4, 1.92, 4.3], [3.4, 1.85, .3]]], fov: 40 }),
  S(6.20, 'town', { mood: 'day', subj: 'kidB', size: 'ws', az: -15, move: 'truckR' }),
  S(7.00, 'bus', { mood: 'busDay', bd: 'town', subj: 'sleeper', size: 'mcu', az: -35, move: 'push' }),
  S(8.80, 'town', { mood: 'day', subj: 'pt', cam: [[[-1.0, 1.1, -1.2], [8, 1.7, 5.2]], [[-1.2, 1.1, -1.2], [-9, 1.7, 5.2]]], fov: 46 }),
  S(9.80, 'town', { mood: 'day', subj: 'pt', cam: [[[3.4, 1.9, 4.6], [3.4, 1.85, .3]], [[3.5, 1.9, 4.1], [3.5, 1.85, .3]]], fov: 40, map: true }),
  S(11.70, 's13', { mood: 'night13', subj: 'pt', cam: [[[-1.35, 2.35, 5.2], [-1.45, 2.4, 1.35]], [[-1.38, 2.35, 4.7], [-1.45, 2.4, 1.35]]], fov: 26 }),
  S(12.50, 'town', { mood: 'evening', subj: 'pt', cam: [[[.4, .95, 2.6], [.4, .7, .7]], [[.35, .95, 2.2], [.4, .7, .7]]], fov: 40, pack: true }),
  S(14.10, 'town', { mood: 'evening', subj: 'pt', cam: [[[2.0, 1.3, 1.3], [-6, 1.6, 5.2]], [[2.0, 1.3, 1.3], [-2, 1.6, 5.2]]], fov: 44, pack: true }),
  S(15.20, 'bus', { mood: 'busDay', bd: 'town', subj: 'sleeper', size: 'cu', az: -40, move: 'push' }),
  S(16.60, 'bus', { mood: 'busDay', bd: 'town', subj: 'pt', cam: [[[-.45, 2.6, -5.38], [-.52, 2.4, -4.5]], [[-.42, 2.58, -5.36], [-.52, 2.4, -4.5]]], fov: 56 }),
  S(18.50, 'town', { mood: 'evening', subj: 'mom2', size: 'ws', az: 10, move: 'still' }),
  S(20.10, 'bus', { mood: 'busDay', bd: 'town', subj: 'jayden', size: 'ms', az: 8, move: 'pull', aimOff: [-.24, 0, 0] }),
  S(21.40, 'bus', { mood: 'busDay', bd: 'town', subj: 'boy', size: 'ms', az: 20, move: 'push', aimOff: [.2, 0, 0] }),
  S(22.45, 'bus', { mood: 'busDay', bd: 'town', subj: 'boy', size: 'cu', az: 12, move: 'punch' }),
  S(24.00, 'bus', { mood: 'busDay', bd: 'town', subj: 'jayden', size: 'cu', az: 10, move: 'punch' }),
  S(24.90, 'room', { mood: 'roomDay', subj: 'jayden', size: 'ms', az: 25, move: 'push' }),
  S(26.90, 'room', { mood: 'roomNight', subj: 'boy', size: 'ws', az: -30, move: 'push', game: true }),
  S(28.60, 'bus', { mood: 'busDay', bd: 'town', subj: 'boy', size: 'mcu', az: 25, move: 'still' }),
  S(29.80, 'bus', { mood: 'busDay', bd: 'town', subj: 'boy', size: 'cu', az: 15, move: 'push' }),
  S(31.40, 'bus', { mood: 'busNight', bd: 'night', subj: 'pt', cam: [[[0, 2.0, -4.6], [0, 1.4, 4]], [[0, 2.0, -4.0], [0, 1.4, 4]]], fov: 50 }),
  S(32.80, 'bus', { mood: 'busNight', bd: 'night', subj: 'boy', size: 'mcu', az: -70, move: 'push' }),
  S(33.26, 'bus', { mood: 'busNight', bd: 'night', subj: 'pt', cam: [[[-.1, 2.3, -.7], [-1.25, 2.05, -2.1]], [[-.12, 2.3, -.78], [-1.25, 2.05, -2.1]]], fov: 50 }),
  S(33.98, 'bus', { mood: 'busNight', bd: 'night', subj: 'boy', size: 'ms', az: 40, move: 'truckR' }),
  S(36.20, 'bus', { mood: 'busNight', bd: 'night', subj: 'pt', cam: [[[.6, 2.1, -5.05], [-.1, 1.5, 1]], [[.55, 2.05, -5.0], [-.1, 1.6, -1]]], fov: 52 }),
  S(37.30, 'bus', { mood: 'busNight', bd: 'night', subj: 'pt', cam: [[[-1.0, 2.2, -2.3], [-.45, 2.05, -4.35]], [[-.97, 2.2, -2.4], [-.45, 2.05, -4.35]]], fov: 48 }),
  S(38.30, 'bus', { mood: 'busNight', bd: 'night', subj: 'pt', move: 'punch', cam: [[[.62, 2.3, -4.5], [0, 2.3, -3.35]], [[.55, 2.28, -4.4], [0, 2.3, -3.35]]], fov: 38 }),
  S(39.40, 'bus', { mood: 'busNight', bd: 'night', subj: 'pt', cam: [[[.75, 2.05, -5.3], [-.52, 2.10, -4.5]], [[.7, 2.0, -5.25], [-.52, 2.10, -4.5]]], fov: 52 }),
  S(40.80, 'bus', { mood: 'busNight', bd: 'night', subj: 'pt', cam: [[[-.45, 2.6, -5.38], [-.52, 2.45, -4.5]], [[-.5, 2.55, -5.36], [-.52, 2.45, -4.5]]], fov: 54 }),
  S(42.10, 'bus', { mood: 'busNight', bd: 'night', subj: 'pt', cam: [[[-.5, 2.95, -5.0], [-.55, 1.88, -4.82]], [[-.52, 2.9, -4.98], [-.55, 1.88, -4.82]]], fov: 44 }),
  S(43.90, 'bus', { mood: 'busNight', bd: 'night', subj: 'pt', move: 'punch', cam: [[[.75, 1.45, -5.25], [0, 2.05, -3.4]], [[.6, 1.5, -4.85], [0, 2.1, -3.4]]], fov: 50, shake: [44.0, .04] }),
  S(45.20, 'bus', { mood: 'busNight', bd: 'night', subj: 'boy', size: 'cu', az: -15, move: 'push' }),
  S(46.10, 'bus', { mood: 'busNight', bd: 'night', subj: 'pt', cam: [[[-1.0, 2.5, -5.38], [-.52, 2.45, -4.5]], [[-1.02, 2.48, -5.36], [-.52, 2.45, -4.5]]], fov: 48 }),
  S(47.70, 's13', { mood: 'night13', subj: 'pt', cam: [[[-6, 1.3, -1.0], [8, 1.8, 3.4]], [[-6.2, 1.3, -1.0], [1, 1.8, 3.4]]], fov: 46 }),
  S(48.80, 'bus', { mood: 'night13', host: 's13', subj: 'pt', cam: [[[3.6, 2.1, -3.44], [.85, 2.1, -3.44]], [[3.4, 2.1, -3.44], [.85, 2.1, -3.44]]], fov: 40 }),
  S(50.90, 's13', { mood: 'night13', subj: 'pt', cam: [[[-.55, 1.6, 2.05], [-1.45, 2.45, 1.35]], [[-.6, 1.65, 2.0], [-1.45, 2.45, 1.35]]], fov: 62 }),
  S(51.40, 'bus', { mood: 'night13', host: 's13', subj: 'pt', cam: [[[-.72, 2.55, -1.35], [1.2, .9, -4.3]], [[-.68, 2.52, -1.42], [1.2, .9, -4.3]]], fov: 52 }),
  S(52.60, 's13', { mood: 'night13', subj: 'pt', cam: [[[3.2, 3.3, 2.3], [-8, .6, -2.6]], [[2.6, 3.25, 2.3], [-8, .6, -2.9]]], fov: 56 }),
  S(54.34, 's13', { mood: 'night13', subj: 'pt', cam: [[[-10.9, 1.4, 1.6], [-10.5, 2.1, -5.4]], [[-10.7, 1.5, 1.5], [-10.5, 2.9, -5.4]]], fov: 56 }),
  S(55.20, 's13', { mood: 'night13', subj: 'pt', cam: [[[12.0, 1.35, 1.6], [12.7, 1.05, .25]], [[12.05, 1.33, 1.55], [12.7, 1.05, .25]]], fov: 36 }),
  S(55.74, 's13', { mood: 'night13', subj: 'pt', cam: [[[8.7, 1.7, .1], [9.8, 1.35, -2.2]], [[8.8, 1.7, .05], [9.8, 1.35, -2.2]]], fov: 48 }),
  S(56.44, 's13', { mood: 'night13', subj: 'pt', cam: [[[.5, 2.7, 2.9], [-3.9, 1.0, -1.8]], [[.2, 2.7, 2.9], [-3.9, 1.0, -1.8]]], fov: 56 }),
  S(57.08, 's13', { mood: 'night13', subj: 'pt', cam: [[[3.1, 3.4, 2.8], [-3.6, .8, -2.8]], [[2.8, 3.4, 2.8], [-3.6, .8, -2.8]]], fov: 60 }),
  S(57.98, 's13', { mood: 'night13', subj: 'pt', cam: [[[1.1, 1.6, -3.3], [3.6, 1.1, -5.2]], [[1.25, 1.6, -3.35], [3.6, 1.1, -5.2]]], fov: 46 }),
  S(58.62, 's13', { mood: 'night13', subj: 'kC1', size: 'ms', az: 10, move: 'truckL', aimOff: [-.3, -.25, 0] }),
  S(59.32, 's13', { mood: 'night13', subj: 'kS1', size: 'ms', az: 15, move: 'push', aimOff: [.35, 0, 0] }),
  S(59.86, 's13', { mood: 'night13', subj: 'k70b', size: 'ms', az: -10, move: 'craneDown' }),
  S(60.84, 's13', { mood: 'night13', subj: 'k90', size: 'mcu', az: 10, move: 'push', aimOff: [0, .14, 0] }),
  S(61.80, 's13', { mood: 'night13', subj: 'k70', size: 'cu', az: -10, move: 'push' }),
  S(62.80, 's13', { mood: 'night13', subj: 'ruth', size: 'mcu', az: 0, move: 'push' }),
  S(65.30, 's13', { mood: 'night13', subj: 'pt', cam: [[[-4.25, 2.3, 2.05], [-3, 1.0, -3]], [[-4.25, 2.35, 2.02], [-3, 1.0, -3]]], fov: 58 }),
  S(66.52, 's13', { mood: 'night13', subj: 'pt', cam: [[[-.82, 1.3, -.45], [-.28, 1.0, .78]], [[-.78, 1.28, -.42], [-.28, 1.0, .78]]], fov: 30 }),
  S(67.42, 's13', { mood: 'night13', subj: 'pt', cam: [[[-4.1, 1.8, 1.7], [-4.6, 1.3, -2.6]], [[-4.15, 1.8, 1.65], [-4.6, 1.3, -2.6]]], fov: 58 }),
  S(68.00, 'bus', { mood: 'night13', host: 's13', subj: 'boy', size: 'mcu', az: 30, move: 'punch' }),
  S(69.80, 's13', { mood: 'night13', subj: 'pt', cam: [[[-4.7, 1.45, -.75], [-3.5, 1.95, 2.7]], [[-4.65, 1.47, -.7], [-3.5, 1.95, 2.7]]], fov: 46 }),
  S(71.00, 's13', { mood: 'night13', subj: 'ruth', size: 'ms', az: -12, move: 'push' }),
  S(72.30, 's13', { mood: 'night13', subj: 'ruth', size: 'cu', az: 15, el: 'high', move: 'push' }),
  S(73.60, 'bus', { mood: 'night13', host: 's13', subj: 'boy', size: 'mcu', az: 25, move: 'still' }),
  S(75.00, 'bus', { mood: 'night13', host: 's13', subj: 'pt', move: 'push', cam: [[[1.05, 2.3, -4.35], [.45, 2.25, -3.45]], [[1.03, 2.3, -4.28], [.45, 2.25, -3.45]]], fov: 36 }),
  S(76.40, 's13', { mood: 'night13', subj: 'ruth', size: 'cu', az: -15, el: 'high', move: 'still' }),
  S(78.90, 's13', { mood: 'night13', subj: 'pt', cam: [[[-5.7, 1.75, 1.0], [-4.25, 1.55, -.3]], [[-5.9, 1.8, 1.15], [-4.25, 1.55, -.3]]], fov: 46 }),
  S(80.30, 's13', { mood: 'night13', subj: 'ruth', size: 'mcu', az: 25, move: 'truckR' }),
  S(81.60, 'bus', { mood: 'night13', host: 's13', subj: 'boy', size: 'mcu', az: 18, move: 'push' }),
  S(83.20, 's13', { mood: 'night13', subj: 'pt', cam: [[[-14, 3.4, -1.6], [0, 1.5, 3.4]], [[-13.6, 3.4, -1.8], [0, 1.5, 3.4]]], fov: 48 }),
  S(85.20, 'bus', { mood: 'night13', host: 's13', subj: 'boy', size: 'ms', az: 10, el: 'low', move: 'punch' }),
  S(86.20, 's13', { mood: 'night13', subj: 'ruth', size: 'cu', az: 0, el: 'high', move: 'still' }),
  S(87.00, 's13', { mood: 'night13', subj: 'ruth', size: 'mcu', az: -20, el: 'high', move: 'push' }),
  S(88.90, 's13', { mood: 'night13', subj: 'ruth', size: 'mcu', az: 25, move: 'push' }),
  S(90.30, 's13', { mood: 'night13', subj: 'ruth', size: 'ms', az: -30, move: 'pull' }),
  S(91.80, 's13', { mood: 'night13', subj: 'pt', cam: [[[-2.6, 1.55, 1.2], [-4.25, 1.55, -.3]], [[-2.8, 1.55, 1.2], [-4.25, 1.55, -.3]]], fov: 50 }),
  S(92.44, 'bus', { mood: 'night13', host: 's13', subj: 'pt', cam: [[[0, 2.2, -2.2], [0, 1.2, 5]], [[0, 2.3, -1.9], [0, 1.1, 5]]], fov: 54 }),
  S(93.70, 'bus', { mood: 'night13', host: 's13', subj: 'pt', cam: [[[-.1, 2.2, 0], [.5, 1.45, -3.0]], [[-.08, 2.18, -.15], [.5, 1.45, -3.0]]], fov: 46 }),
  S(94.56, 'bus', { mood: 'night13', host: 's13', subj: 'boy', size: 'ms', az: 10, el: 'high', move: 'push' }),
  S(95.60, 's13', { mood: 'night13', subj: 'ruth', size: 'cu', az: 10, el: 'high', move: 'push' }),
  S(97.00, 's13', { mood: 'night13', subj: 'ruth', size: 'ms', az: 15, move: 'still' }),
  S(98.50, 'bus', { mood: 'night13', host: 's13', subj: 'boy', size: 'mcu', az: -15, el: 'high', move: 'still' }),
  S(99.30, 's13', { mood: 'night13', subj: 'ruth', size: 'cu', az: 5, el: 'high', move: 'push' }),
  S(100.70, 'bus', { mood: 'night13', host: 's13', subj: 'pt', cam: [[[1.08, 2.8, -3.1], [-.52, 2.4, -4.55]], [[1.05, 2.78, -3.2], [-.52, 2.4, -4.55]]], fov: 42 }),
  S(102.40, 'bus', { mood: 'night13', host: 's13', subj: 'pt', cam: [[[.3, 2.0, -3.45], [-.52, 2.45, -4.5]], [[.25, 2.02, -3.55], [-.52, 2.45, -4.5]]], fov: 38 }),
  S(105.00, 'bus', { mood: 'night13', host: 's13', subj: 'boy', size: 'mcu', az: -50, move: 'push' }),
  S(106.20, 's13', { mood: 'night13', subj: 'pt', cam: [[[-3.3, 1.9, 1.7], [-6.0, 1.2, -2.6]], [[-3.5, 1.9, 1.7], [-6.2, 1.2, -2.6]]], fov: 56 }),
  S(108.20, 's13', { mood: 'night13', subj: 'ruth', size: 'ms', az: 0, el: 'high', move: 'push' }),
  S(109.80, 's13', { mood: 'night13', subj: 'ruth', size: 'cu', az: 8, el: 'high', move: 'push' }),
  S(111.40, 'town', { mood: 'day', subj: 'mom', size: 'ms', az: 10, move: 'push' }),
  S(112.42, 'room', { mood: 'roomDay', subj: 'pt', cam: [[[0, 1.6, 1.6], [-1.4, .6, -1.4]], [[-.1, 1.55, 1.4], [-1.4, .6, -1.4]]], fov: 46 }),
  S(112.86, 'town', { mood: 'day', subj: 'pt', cam: [[[10.5, 2.0, 2.4], [10.5, 1.8, -6]], [[10.5, 2.0, 2.0], [10.5, 1.8, -6]]], fov: 50 }),
  S(113.50, 'bus', { mood: 'night13', host: 's13', subj: 'pt', cam: [[[-.1, 1.9, -4.5], [-.1, 1.72, -4.98]], [[-.1, 1.88, -4.58], [-.1, 1.72, -4.98]]], fov: 52, dash: true }),
  S(114.60, 's13', { mood: 'grayDawn', subj: 'pt', cam: [[[-1.4, 2.6, 1.6], [0, 4.2, -20]], [[-1.4, 2.4, 1.6], [0, 5.0, -20]]], fov: 54 }),
  S(115.70, 'bus', { mood: 'grayDawn', host: 's13', subj: 'boy', size: 'cu', az: 15, move: 'punch' }),
  S(116.50, 'bus', { mood: 'grayDawn', host: 's13', subj: 'pt', cam: [[[1.05, 1.9, -4.5], [.5, 2.1, -3.25]], [[1.05, 2.15, -4.45], [.6, 2.2, -3.3]]], fov: 52 }),
  S(117.00, 'bus', { mood: 'grayDawn', host: 's13', subj: 'boy', size: 'mcu', az: 60, move: 'push' }),
  S(117.80, 's13', { mood: 'grayDawn', subj: 'ruth', size: 'cu', az: 0, el: 'high', move: 'punch' }),
  S(119.00, 's13', { mood: 'grayDawn', subj: 'ruth', size: 'mcu', az: 20, el: 'high', move: 'push' }),
  S(120.80, 's13', { mood: 'grayDawn', subj: 'pt', cam: [[[-4.5, 2.05, .4], [-4.15, 2.4, 2.5]], [[-4.45, 2.07, .5], [-4.15, 2.4, 2.5]]], fov: 42 }),
  S(122.20, 'bus', { mood: 'grayDawn', host: 's13', subj: 'pt', cam: [[[-.45, 2.5, -3.95], [.5, 1.7, -3.0]], [[-.4, 2.48, -3.85], [.5, 1.7, -3.0]]], fov: 48 }),
  S(123.00, 'bus', { mood: 'grayDawn', host: 's13', subj: 'pt', cam: [[[.5, 2.15, -4.35], [.52, 1.95, -3.15]], [[.5, 2.13, -4.25], [.52, 1.95, -3.15]]], fov: 36 }),
  S(123.90, 's13', { mood: 'grayDawn', subj: 'pt', cam: [[[-3.2, .45, .2], [-4.25, .3, 1.55]], [[-3.25, .43, .3], [-4.25, .25, 1.55]]], fov: 44 }),
  S(124.90, 's13', { mood: 'grayDawn', subj: 'pt', cam: [[[-5.3, 1.0, -.5], [-4.25, 1.2, 2.15]], [[-5.25, .98, -.4], [-4.25, 1.2, 2.15]]], fov: 52 }),
  S(126.30, 's13', { mood: 'grayDawn', subj: 'pt', cam: [[[-4.25, 1.4, -.4], [-4.25, 1.3, 2.2]], [[-4.25, 1.4, -.2], [-4.25, 1.3, 2.2]]], fov: 46, shake: [126.6, .05] }),
  S(127.30, 's13', { mood: 'grayDawn', subj: 'pt', cam: [[[-8, 2.5, -1.6], [-3, 1.6, 3.4]], [[-8.2, 2.5, -1.6], [-10, 1.6, 3.4]]], fov: 46 }),
  S(128.30, 'bus', { mood: 'grayDawn', host: 's13', subj: 'pt', cam: [[[2.35, 2.1, -3.15], [.55, 2.1, -3.15]], [[2.25, 2.1, -3.15], [.55, 2.1, -3.15]]], fov: 32 }),
  S(129.80, 'bus', { mood: 'grayDawn', host: 's13', subj: 'pt', cam: [[[2.0, 2.1, -3.6], [.55, 2.1, -3.1]], [[1.95, 2.1, -3.55], [.55, 2.1, -3.1]]], fov: 30 }),
  S(130.40, 's13', { mood: 'sunrise', subj: 'pt', cam: [[[0, 1.0, 1.0], [-6, 3, -40]], [[0, 1.0, 1.0], [-6, 4, -40]]], fov: 54, sun: true }),
  S(131.30, 's13', { mood: 'sunrise', subj: 'pt', cam: [[[-4, 1.6, -1.0], [-4, 1.2, 6]], [[-4, 1.7, -.6], [-4, 1.2, 6]]], fov: 54 }),
  S(132.20, 's13', { mood: 'sunrise', subj: 'boy', size: 'ws', az: 0, move: 'pull' }),
  S(134.00, 's13', { mood: 'sunrise', subj: 'boy', size: 'cu', az: 10, move: 'push' }),
  S(134.50, 's13', { mood: 'day', subj: 'boy', size: 'ws', az: -30, move: 'still', lapse: [134.5, 137.8] }),
  S(136.60, 's13', { mood: 'day', subj: 'boy', size: 'mcu', az: -15, move: 'push', lapse: [134.5, 137.8] }),
  S(137.80, 's13', { mood: 'day', subj: 'pt', cam: [[[-7, 2.9, -1.3], [6, 1.8, 3.4]], [[-7.2, 2.9, -1.3], [0, 1.8, 3.4]]], fov: 46, arrive2: true }),
  S(139.20, 'bus', { mood: 'day', host: 's13', subj: 'pt', cam: [[[.2, 2.2, -8.5], [-.52, 2.25, -4.5]], [[.15, 2.15, -8.2], [-.52, 2.25, -4.5]]], fov: 36 }),
  S(140.60, 's13', { mood: 'day', subj: 'pt', cam: [[[-4.25, 1.5, -.6], [-4.25, 1.6, 2.2]], [[-4.25, 1.5, -.3], [-4.25, 1.6, 2.2]]], fov: 48 }),
  S(141.50, 'bus', { mood: 'day', host: 's13', subj: 'pt', cam: [[[3.4, 1.8, -4.0], [-.3, 1.9, -4.45]], [[3.1, 1.82, -4.1], [-.3, 1.95, -4.45]]], fov: 40 }),
  S(143.06, 'bus', { mood: 'day', host: 's13', subj: 'pt', cam: [[[.7, 2.6, -3.75], [-.52, 2.5, -4.5]], [[.65, 2.58, -3.8], [-.52, 2.5, -4.5]]], fov: 28 }),
  S(143.68, 'bus', { mood: 'day', host: 's13', subj: 'pt', cam: [[[-.15, 2.6, -5.42], [-.52, 2.52, -4.45]], [[-.13, 2.58, -5.4], [-.52, 2.52, -4.45]]], fov: 28 }),
  S(144.62, 'bus', { mood: 'day', host: 's13', subj: 'pt', cam: [[[1.0, 2.0, -5.25], [-.45, 2.1, -4.45]], [[.96, 2.0, -5.23], [-.45, 2.1, -4.45]]], fov: 30 }),
  S(145.80, 'bus', { mood: 'day', host: 's13', subj: 'pt', cam: [[[1.3, 2.3, -5.15], [-.52, 2.45, -4.5]], [[1.2, 2.3, -5.1], [-.52, 2.45, -4.5]]], fov: 30 }),
  S(146.90, 'bus', { mood: 'day', host: 's13', subj: 'pt', cam: [[[1.15, 2.05, -5.28], [-.52, 2.25, -4.45]], [[1.3, 2.05, -5.28], [-.52, 2.25, -4.45]]], fov: 42 }),
  S(148.20, 's13', { mood: 'day', subj: 'pt', cam: [[[-.5, 2.9, -3.7], [-4.3, 1.5, 1.9]], [[-1.2, 3.5, -3.3], [-4.3, 1.4, 2.0]]], fov: 50 }),
];
SH.forEach((s, i) => s.t1 = SH[i + 1]?.t0 ?? DUR);
export const SHOTS = SH;

// faces
const BOY_SAFE = { shocked: 'surprised', scared: 'nervous', terrified: 'nervous' };
const cellOf = e => { const i = Math.max(0, EMOTIONS.indexOf(e)); return (i < 16 ? 'A' : 'B') + String(i + 1).padStart(2, '0'); };
const ROW = { neutral: ['E', 0], bored: ['E', 0], determined: ['E', 0], thinking: ['E', 0], happy: ['E', 1], laugh: ['E', 1], excited: ['E', 1], proud: ['E', 1], sad: ['E', 2], crying: ['E', 2], pout: ['E', 2],
  angry: ['E', 3], furious: ['E', 3], annoyed: ['E', 3], smug: ['F', 0], evil: ['F', 0], suspicious: ['F', 0], scared: ['F', 1], nervous: ['F', 1], terrified: ['F', 1], shocked: ['F', 2], surprised: ['F', 2], confused: ['F', 3], sleepy: ['F', 3] };

export async function build({ scene, W: w, H: h, opts = {} }) {
  await loadFonts();
  const L = makeLights(scene);
  const sky = scene.children.find(o => o.isGroup && o.children.some(c => c.material?.side === THREE.BackSide));
  // places (s13 at the origin; the others far away) + the bus (a scene child, placed per time)
  const W13 = stop13Street(scene), TOWN = hometown(scene), ROOM = bedroom(scene);
  TOWN.P.position.set(300, 0, 0); ROOM.P.position.set(-300, 0, 0);
  const B = makeBus(); scene.add(B.G);
  W13.sign.position.set(-1.6, 0, 1.35);
  const PL = { s13: W13.P, town: TOWN.P, room: ROOM.P, bus: B.G };
  // ---------------- cast (ours) ----------------
  const ST = stage(scene, {});
  const CAST = { boy: 'boy', jayden: 'jayden', driver: 'c13_driver', sleeper: 'c13_sleeper', kidA: 'm026', kidB: 'f026', ghost: 'c13_ghost', ruth: 'c13_ruth', oldruth: 'c13_oldruth', mom: 'mom', mom2: 'c13_mom2',
    k70: 'm041', k70b: 'm058', k90: 'm002', k90b: 'f016', kP1: 'f028', kP2: 'm095', kC1: 'f094', kC2: 'm004', kS1: 'f046', kS2: 'm001', kB1: 'm083', kB2: 'f020', kB3: 'f093', kB4: 'f055' };
  const C = {}, AA = new Map();
  for (const [k, key] of Object.entries(CAST)) { const A = await ST.actor(key, { emo: 'neutral' }); C[k] = A.a; AA.set(A.a, A); A.a.root.visible = false; }
  C.ruth.rbx ? null : null; const shrink = (a, s) => { a._scale = s; };
  shrink(C.ruth, .84);
  // course-built props on our cast: the ghost driver's cap (pulled low), old Ruth's name tag, backpacks, the controller, a tissue
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .7 });
  { const cap = new THREE.Group(); const crown = new THREE.Mesh(new THREE.CylinderGeometry(.66, .7, .42, 24), M('#4a4f58')); crown.position.y = .62; const brim = new THREE.Mesh(new THREE.BoxGeometry(1.2, .07, .62), M('#2e3238')); brim.position.set(0, .44, -.66); brim.rotation.x = .28; const band = new THREE.Mesh(new THREE.CylinderGeometry(.71, .71, .1, 24), M('#1e2126')); band.position.y = .45; cap.add(crown, brim, band); cap.traverse(o => { if (o.isMesh) o.castShadow = true; }); C.ghost.parts.head.add(cap); }
  { const tag = new THREE.Mesh(new THREE.PlaneGeometry(.5, .2), new THREE.MeshStandardMaterial({ map: signTex('RUTH', { w: 256, h: 100, bg: '#ffffff', fg: '#1f3f8f', border: '#1f3f8f', px: 64, radius: 14 }), roughness: .6, side: THREE.DoubleSide })); tag.position.set(.45, .45, -.8); tag.rotation.y = PI; tag.scale.setScalar(1.3); C.oldruth.parts.torso.add(tag); C.oldruth._tag = tag; }
  const PACKC = ['#e0453a', '#3c7fd1', '#4fa83f', '#f2c14e', '#8a5a2b', '#c86bff'];
  ['kB1', 'kB2', 'kB3', 'kB4', 'k90', 'k70b'].forEach((k, i) => { const g = new THREE.Group(); const b = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.3, .55), M(PACKC[i])); const p = new THREE.Mesh(new THREE.BoxGeometry(.8, .5, .2), M(PACKC[(i + 2) % 6])); p.position.set(0, -.25, -.37); g.add(b, p); g.position.set(0, -.25, -1.15); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); C[k].parts.torso.add(g); });
  const ctl = ROOM.controller; ctl.scale.setScalar(1 / STUD); ctl.position.set(-.5, -1.05, -.35); C.boy.parts.armR.add(ctl); ctl.visible = false;
  // ---------------- acting: keys per actor ----------------
  const KEYS = {}; const K = (n, t, pl, at, ry, pose, o = {}) => (KEYS[n] ||= []).push({ t, pl, at, ry, pose, ...o });
  const FACES = {}; const F = (n, t, e) => (FACES[n] ||= []).push([t, e]);
  const TALK = []; const T = (n, a, b, e) => TALK.push([n, a, b, e]);
  const seatPos = (row, side, spot = 0) => spot === 1 ? [side * .5, BUS.rowZ(row) - .32] : spot === -1 ? [side * .44, BUS.rowZ(row) - .32] : [side * .5, BUS.rowZ(row) - .2];   // spot 1 window, -1 aisle, 0 middle
  // the bus ride, day (the rule + bus buddies)
  K('boy', 0, 'bus', seatPos(4, -1, 1), PI, P.seatNod); K('boy', .72, 'bus', seatPos(4, -1, 1), PI, P.seatJolt, { dur: .12 }); K('boy', 1.2, 'bus', seatPos(4, -1, 1), PI, P.seat, { dur: .4 });
  F('boy', 0, 'doze'); F('boy', .72, 'surprised'); F('boy', 1.3, 'neutral');
  K('jayden', 0, 'bus', seatPos(5, 1, -1), PI, P.seat); K('jayden', .45, 'bus', seatPos(5, 1, -1), PI, P.pinch, { dur: .25 }); K('jayden', 1.2, 'bus', seatPos(5, 1, -1), PI, P.seat, { dur: .4 }); F('jayden', 0, 'smug'); F('jayden', 1.4, 'happy');
  K('kidA', 0, 'bus', seatPos(2, 1, 1), PI, P.seat); F('kidA', 0, 'bored'); K('kidB', 0, 'bus', seatPos(0, 1, 1), PI, P.seat0); F('kidB', 0, 'happy');
  K('sleeper', 0, 'bus', seatPos(7, 1, 1), PI, P.seatSleep); F('sleeper', 0, 'sleepy');
  K('driver', 0, 'bus', BUS.driver, PI, P.drive); F('driver', 0, 'neutral'); K('driver', 16.9, 'bus', BUS.driver, PI, P.oath, { dur: .35 }); F('driver', 16.9, 'determined');
  // the hometown: kids at the stop (Everybody knows that), the bench, the mom at her door
  K('kidA', 6.2, 'town', [-1.5, 1.3], .1, P.stand); K('kidB', 6.2, 'town', [0, 1.4], -.1, P.stand); K('sleeper', 6.2, 'town', [1.5, 1.2], -.3, P.stand);
  F('kidA', 6.2, 'happy'); F('kidB', 6.2, 'smug'); F('sleeper', 6.2, 'happy');
  K('kidA', 7.0, 'bus', seatPos(2, 1, 1), PI, P.seat); K('kidB', 7.0, 'bus', seatPos(0, 1, 1), PI, P.seat0); K('sleeper', 7.0, 'bus', seatPos(7, 1, 1), PI, P.seatSleep); F('sleeper', 7.0, 'sleepy');
  K('mom2', 18.5, 'town', [10.5, -5.6], 0, P.momWait, { y: .4 }); F('mom2', 18.5, 'sad');
  // bus buddies + the pinch + no sleeping ever
  K('boy', 20.1, 'bus', seatPos(4, -1, 1), PI, P.seat); F('boy', 20.1, 'happy');
  K('jayden', 20.1, 'bus', seatPos(5, 1, -1), PI, P.thumbs, { dur: .3 }); F('jayden', 20.1, 'happy');
  K('boy', 21.4, 'bus', seatPos(4, -1, 1), PI, P.seatNod); F('boy', 21.4, 'sleepy'); F('boy', 22.2, 'doze'); K('boy', 22.75, 'bus', seatPos(4, -1, 1), PI, P.seatJolt, { dur: .12 }); F('boy', 22.75, 'surprised'); K('boy', 23.3, 'bus', seatPos(4, -1, 1), PI, P.seat, { dur: .4 }); F('boy', 23.6, 'nervous');
  K('jayden', 21.4, 'bus', seatPos(5, 1, -1), PI, P.seat, { dur: .3 }); K('jayden', 22.4, 'bus', seatPos(5, 1, -1), PI, P.pinch, { dur: .3 }); F('jayden', 22.4, 'smug');
  K('jayden', 24.0, 'bus', seatPos(5, 1, -1), PI, P.wag, { dur: .2 }); F('jayden', 24.0, 'determined');
  // last Tuesday: Jayden home sick; the boy up all night gaming
  K('jayden', 24.9, 'room', [-1.4, -2.0], 0, P.sickBed, { y: .5 }); K('jayden', 26.9, null, null); F('jayden', 24.9, 'sad'); K('boy', 26.9, 'room', [-1.1, -.85], 1.1, P.gaming, { y: .24 }); F('boy', 26.9, 'happy');
  // the warm bus, eyes close, wakes to an empty dark bus
  K('boy', 28.6, 'bus', seatPos(4, -1, 1), PI, P.seatAlone); F('boy', 28.6, 'sleepy'); K('boy', 29.9, 'bus', seatPos(4, -1, 1), PI, P.eyesClose, { dur: .8 }); F('boy', 30.3, 'doze');
  K('boy', 31.6, 'bus', seatPos(4, -1, 1), PI, P.wake, { dur: .15 }); F('boy', 31.6, 'surprised'); K('boy', 32.9, 'bus', seatPos(4, -1, 1), PI, P.lookBack, { dur: .3 }); F('boy', 32.9, 'nervous');
  K('kidA', 31.4, null, null); K('kidB', 31.4, null, null); K('sleeper', 31.4, null, null); K('driver', 31.4, null, null); K('jayden', 31.4, null, null);
  K('ghost', 31.4, 'bus', BUS.driver, PI, P.ghostDrive); F('ghost', 31.4, 'neutral');
  // he runs to the front; it is not the same guy; stop the bus
  K('boy', 36.2, 'bus', [-.82, BUS.rowZ(4)], PI, null, { walk: { path: [[-.58, BUS.rowZ(4) - .2], [0, BUS.rowZ(4) - .7], [0, -3.4]], T: .27, step: .95, arm: .3, lift: .14, arms: [[.1, .85, -.42], [-.1, .83, -.45]], style: { lean: .18, tilt: .04 } } });
  K('boy', 37.25, 'bus', [0, -3.4], PI, P.stand, { dur: .25 }); F('boy', 37.3, 'suspicious'); F('boy', 38.3, 'scared');
  K('boy', 43.85, 'bus', [0, -3.4], PI, P.yell, { y: .03, dur: .15 }); F('boy', 43.9, 'angry'); T('boy', 43.92, 44.72, 'angry'); K('boy', 45.2, 'bus', [0, -3.4], PI, P.plead, { y: .03, dur: .25 }); F('boy', 45.2, 'nervous'); T('boy', 45.22, 46.12, 'nervous');
  T('ghost', 46.1, 47.7, 'neutral');
  // the sign; the doors hiss open; the street
  K('boy', 48.6, 'bus', [.9, -3.44], PI / 2, P.window); F('boy', 48.6, 'scared');
  K('boy', 51.4, 'bus', [-.1, -3.05], PI / 2 + .35, P.atDoor); F('boy', 51.4, 'nervous');
  // the kids of Stop 13 (in s13 from 52.6): porches, curbs, swings, standing with backpacks
  const porch = (i, dx) => [-17.5 + i * 7 + dx, -5.25];
  K('k70', 52.6, 's13', porch(2, .8), 0, P.porchSit, { y: S13.porchY }); K('k90b', 52.6, 's13', porch(2, -.8), 0, P.porchSit, { y: S13.porchY });
  K('kP1', 52.6, 's13', porch(3, -.8), 0, P.porchSit, { y: S13.porchY }); K('kP2', 52.6, 's13', porch(3, .8), 0, P.porchSit, { y: S13.porchY });
  K('kC1', 52.6, 's13', [-6.4, .8], 0, P.curbSit, { y: .15 }); K('kC2', 52.6, 's13', [-7.95, .8], 0, P.curbSit, { y: .15 });
  K('kS1', 52.6, 's13', [9.8 - 1.25, -2.2], 0, P.swingSit, { y: .6, swing: 0 }); K('kS2', 52.6, 's13', [9.8 + 1.25, -2.2], 0, P.swingSit, { y: .6, swing: 2 });
  K('kB1', 52.6, 's13', [-5.9, -1.35], .2, P.holdPack); K('kB2', 52.6, 's13', [-.3, .85], -.2, P.holdPack); K('kB3', 52.6, 's13', [1.8, .7], -.35, P.holdPack); K('kB4', 52.6, 's13', [4.6, .65], -.4, P.holdPack);
  K('k70b', 52.6, 's13', [-12.6, .4], .4, P.holdPack); K('k90', 52.6, 's13', [-7.55, -.3], .35, P.holdPack);
  for (const k of ['k70', 'k90b', 'kP1', 'kP2', 'kC1', 'kC2', 'kS1', 'kS2', 'kB1', 'kB2', 'kB3', 'kB4', 'k70b', 'k90']) F(k, 52.6, ['bored', 'sad', 'neutral', 'thinking'][k.length % 4]);
  F('k70', 60.0, 'bored'); F('k90', 60.0, 'sad');
  // the 70s kid + the 90s kid side by side for 'old clothes' (60.0)
  K('k70', 59.9, 's13', [13.0, -1.5], -1.4, P.stand); K('k90', 59.9, 's13', [15.0, -.65], -2.0, P.holdPack); K('k70', 62.8, 's13', porch(2, .8), 0, P.porchSit, { y: S13.porchY }); K('k90', 62.8, 's13', [-7.55, -.3], .35, P.holdPack);
  // Ruth at the bus door
  K('ruth', 52.6, 's13', [-4.25, -.3], 0, P.ruthStand); F('ruth', 52.6, 'sad');
  K('ruth', 68.4, 's13', [-4.25, -.3], 0, P.whisper, { dur: .25 }); T('ruth', 68.4, 68.95, 'nervous'); F('ruth', 68.4, 'nervous');
  K('ruth', 69.4, 's13', [-4.25, -.3], 0, P.ruthStand, { dur: .3 }); T('ruth', 72.3, 74.8, 'sad'); F('ruth', 72.3, 'sad');
  K('boy', 68.0, 'bus', [.5, -3.55], PI / 2 + .35, P.atDoor); F('boy', 68.0, 'stunned'); T('boy', 75.0, 75.85, 'confused'); F('boy', 75.0, 'confused');
  T('ruth', 76.45, 77.4, 'sad'); T('ruth', 78.1, 78.72, 'sad'); F('ruth', 79.3, 'sad'); F('boy', 79.4, 'sad');
  T('ruth', 80.3, 82.3, 'sad'); T('ruth', 83.2, 85.0, 'sad');
  K('boy', 85.13, 'bus', seatPos(0, 1, 0), PI, P.crossArms, { y: .03, dur: .1 }); F('boy', 85.3, 'determined'); T('boy', 85.3, 86.16, 'determined');
  K('ruth', 86.2, 's13', [-4.25, -.3], 0, P.headShake, { dur: .15 }); F('ruth', 86.2, 'sad');
  K('ruth', 87.0, 's13', [-4.25, -.3], 0, P.ruthStand, { dur: .25 }); T('ruth', 87.1, 88.5, 'sad'); T('ruth', 88.9, 91.5, 'sad');
  K('ruth', 90.6, 's13', [-4.25, -.3], 0, P.oneFinger, { dur: .3 }); K('ruth', 91.8, 's13', [-4.25, -.3], 0, P.pointIn, { dur: .3 });
  K('boy', 92.0, 'bus', seatPos(0, 1, 0), PI, P.lookBack, { y: .03, dur: .3 }); F('boy', 92.9, 'scared');
  K('boy', 94.5, 'bus', seatPos(0, 1, 0), PI, P.seat0, { y: .03, dur: .3 }); F('boy', 94.6, 'nervous');
  K('ruth', 95.6, 's13', [-4.25, -.3], 0, P.ruthSad, { dur: .4 }); T('ruth', 95.7, 96.36, 'sad'); T('ruth', 97.1, 100.5, 'sad'); F('ruth', 97.0, 'crying');
  K('ghost', 100.8, 'bus', BUS.driver, PI, P.ghostTurn, { dur: .9 }); T('ghost', 102.6, 104.9, 'neutral');
  K('boy', 105.0, 'bus', seatPos(0, 1, 0), PI, { ...P.lookBack, armR: [-.22, -.8, .35], head: [-1.25, .05, 0], root: { y: SEATY, ry: -.3 } }, { y: .03, dur: .4 }); F('boy', 105.0, 'sad');
  K('ruth', 108.2, 's13', [-4.25, -.3], 0, P.ruthStand, { dur: .3 }); F('ruth', 108.2, 'sad');
  K('mom2', 20.0, null, null); K('mom', 111.4, 'town', [10.5, -5.6], 0, P.momWave, { y: .4 }); F('mom', 111.4, 'happy');
  F('boy', 115.7, 'determined'); K('boy', 115.7, 'bus', seatPos(0, 1, 0), PI, P.seat0, { y: .03, dur: .2 });
  K('boy', 116.32, 'bus', seatPos(0, 1, 0), PI, P.leanFwd, { dur: .18 }); K('boy', 116.55, 'bus', [.62, BUS.rowZ(0) - .52], PI / 2 + .4, { armL: [.15, .45, -.72], armR: [-.15, .4, -.74], legL: [.02, -.98, .12], legR: [-.02, -.98, .12], head: [0, -.1, 0], root: { y: .35, rx: .08 } }, { y: .2, dur: .5, glide: .18 }); K('boy', 116.95, 'bus', [.62, BUS.rowZ(0) - .9], PI / 2 + .4, P.stand, { dur: .3, glide: .3 }); T('boy', 117.1, 117.6, 'determined');
  F('ruth', 117.8, 'shocked'); T('ruth', 119.1, 120.6, 'scared'); F('ruth', 119.1, 'scared');
  K('boy', 120.8, 'bus', [.95, -4.2], PI / 2, P.stand, { glide: .4 }); F('boy', 120.8, 'happy'); T('boy', 120.9, 121.9, 'happy');
  // Ruth takes the seat; he steps off; the doors slam; the bus goes; she cries at the window
  K('ruth', 122.2, 'bus', seatPos(0, 1, 0), PI, P.ruthSeat, { y: .2 }); F('ruth', 122.2, 'nervous'); K('ruth', 123.0, 'bus', seatPos(0, 1, 0), PI, P.ruthShake, { y: .2 });
  K('boy', 123.9, 's13', [-4.6, 1.15], PI, P.stand); F('boy', 123.9, 'nervous');
  K('ruth', 127.3, 'bus', seatPos(0, 1, 1), PI, P.pressGlass, { y: .2 }); F('ruth', 127.3, 'crying');
  K('ruth', 129.8, 'bus', seatPos(0, 1, 1), PI, P.sob, { y: .2 }); F('ruth', 129.8, 'crying');
  K('ruth', 131.3, null, null); K('ghost', 131.3, null, null);
  // he sits on the curb with the others, waits; time doesn't work right
  K('boy', 132.2, 's13', [-2.1, .8], 0, P.curbSit, { y: .15 }); F('boy', 132.2, 'sad'); F('boy', 134.0, 'bored'); F('boy', 136.6, 'sad');
  // the bus comes back: a new kid asleep in the back, old Ruth at the wheel
  K('sleeper', 137.8, 'bus', seatPos(7, 1, 1), PI, P.seatSleep); F('sleeper', 137.8, 'sleepy');
  K('oldruth', 137.8, 'bus', BUS.driver, PI, P.oldDrive); F('oldruth', 137.8, 'happy'); F('oldruth', 145.8, 'laugh');
  K('oldruth', 143.9, 'bus', BUS.driver, PI, P.oldTurn, { dur: .35 }); K('oldruth', 146.9, 'bus', BUS.driver, PI, P.waveIn, { dur: .3 }); T('oldruth', 146.92, 147.76, 'happy'); T('oldruth', 148.2, 149.8, 'happy');
  K('boy', 147.6, 's13', [-2.2, 1.0], PI, P.standUpKid, { dur: .4 }); F('boy', 147.6, 'happy');
  for (const [k, d] of [['kC1', .1], ['kC2', .25], ['kB1', .05], ['kB2', .15], ['kB3', .3], ['kB4', .2], ['k70b', .35], ['k90', .1]]) F(k, 146.0 + d, 'happy');
  for (const [k, at] of [['kC1', [-6.4, 1.1]], ['kC2', [-7.95, 1.1]]]) K(k, 148.3, 's13', at, PI * .9, P.standUpKid, { dur: .4 });
  for (const n in KEYS) KEYS[n].sort((a, b) => a.t - b.t);
  // walks
  const WP = new Map(); const walkOf = k => { if (!WP.has(k)) WP.set(k, walkPlan({ path: k.walk.path, t0: k.t, step: k.walk.step || .62, T: k.walk.T || .42, arm: k.walk.arm || .85, lift: k.walk.lift || .075, style: k.walk.style || {} })); return WP.get(k); };
  // faces: our sprite sets + emotion mouths (talk = audio flap) + blinks
  const flap = await (await fetch(new URL('../topics/stop13_course/flap.json', import.meta.url))).json();
  const FC = new Map(); let nowT = 0;
  const ALTI_MAP = { sleepy: 'deadpan', bored: 'deadpan', confused: 'stunned', suspicious: 'sly', excited: 'laugh', proud: 'smug', thinking: 'deadpan', pout: 'sad', terrified: 'scared', doze: 'neutral' };
  const faceSet = (a, emo, st = 0) => { const A = AA.get(a); if (!A || (A.kind !== 'ai' && A.kind !== 'alti')) return;
    const prev = FC.get(a); if (!prev || prev.emo !== emo) FC.set(a, { emo, t: nowT }); const since = nowT - FC.get(a).t, doze = emo === 'doze', blink = doze || (!st && emo !== 'sleepy' && (since < .07 || ((nowT + a.root.id * .37) % 3.1) < .12));
    if (A.kind === 'alti') { const ae = ALTI_MAP[emo] || emo, key = 'alti|' + ae + '|' + st + '|' + (blink ? 1 : 0); if (a._fk === key) return; a._fk = key; a.faceNow(altiLayers(ae, { talk: st, blink: blink && !st }), ALTI_PLACE); return; }
    if (a === C.boy && BOY_SAFE[emo]) emo = BOY_SAFE[emo]; if (doze) emo = 'sleepy';
    const Dd = `assets/faces/sprites/${A.st}`, Mm = 'assets/faces/sprites/05_intimidating', E = cellOf(emo), [sh, row] = ROW[emo] || ['E', 0], mdy = A.st === '05_intimidating' ? 0 : -18;
    const eyes = blink ? `${Dd}/D03.png` : `${Dd}/${E}e.png`;
    const layers = st ? [eyes, { u: `${Mm}/${sh}${String(row * 4 + 1 + st).padStart(2, '0')}.png`, dy: mdy }] : blink ? [eyes, { u: `${Mm}/${sh}${String(row * 4 + 1).padStart(2, '0')}.png`, dy: mdy }] : [`${Dd}/${E}.png`];
    const key = layers.map(l => typeof l === 'string' ? l : l.u).join('|'); if (a._fk === key) return; a._fk = key;
    a.faceNow(layers, { ...(AI_PLACE[A.st] || {}), ...(a.char.facePlace || {}) }); };
  // ---------------- per-frame ----------------
  const cam = new THREE.PerspectiveCamera(40, (w || 9) / (h || 16), .12, 400);
  const SIZE = { xcu: .62, cu: 1.15, mcu: 1.45, ms: 1.9, ws: 3.2, ews: 6.5 };
  const busPose = t => {   // where the bus is (world) + which place hosts it
    if (t < 1.5) return { pl: 'void', x: 0 }; if (t < 3.9) return { pl: 's13', x: lin(34, -30, seg(t, 1.5, 3.9)) };
    if (t >= 8.8 && t < 9.8) return { pl: 'town', x: lin(14, -12, seg(t, 8.8, 9.8)) }; if (t >= 14.1 && t < 15.2) return { pl: 'town', x: lin(9, 4, seg(t, 14.1, 15.2)) };
    if (t < 47.7) return { pl: 'void', x: 0 }; if (t < 51.0) { const k = seg(t, 47.7, 51.0); return { pl: 's13', x: 22 * (1 - k) * (1 - k) }; }
    if (t < 127.3) return { pl: 's13', x: 0 }; if (t < 131.3) { const k = seg(t, 127.3, 131.3); return { pl: 's13', x: -32 * k * k }; }
    if (t < 137.8) return { pl: 'gone', x: 0 }; { const k = seg(t, 137.8, 141.0); return { pl: 's13', x: 20 * (1 - k) * (1 - k) }; } };
  const post = { exposure: 1.05, contrast: 1.04, saturation: 1.12, aperture: 0, bloom: .05, grain: 0, ca: 0, tintAmt: 0 };
  let lastMood = '', calQ = -1, dashS = '';
  const update = t => {
    nowT = t; post.exposure = 1.05;
    const si = SH.findIndex(s => t >= s.t0 && t < s.t1), sh = SH[si < 0 ? SH.length - 1 : si];
    // places
    const bp = busPose(t); const busHere = bp.pl === 'void' ? sh.place === 'bus' : bp.pl === 'gone' ? false : true;
    for (const k of ['s13', 'town', 'room']) PL[k].visible = sh.place === k || (sh.place === 'bus' && sh.host === k);
    B.G.visible = !!(sh.place === 'bus' || (bp.pl === sh.place && busHere) || (sh.host && bp.pl === sh.host));
    const off = bp.pl === 'town' ? 300 : 0; B.G.position.set(off + bp.x, 0, bp.pl === 'town' ? 5.2 : S13.busAt[1]); B.G.rotation.y = S13.busRy;
    B.backdrop(!!sh.bd, sh.bd || 'town', t, 1); B.door(t >= 51.4 && t < 126.5 ? ss(seg(t, 51.4, 51.9)) : t >= 140.6 ? ss(seg(t, 140.6, 141.1)) : 0);
    W13.night(sh.mood === 'night13' || sh.mood === 'grayDawn'); TOWN.pack.visible = !!sh.pack;
    TOWN.fdoor.rotation.y = t >= 18 && t < 21 ? -1.1 : 0; TOWN.porchLight.material.emissiveIntensity = sh.mood === 'evening' ? 1 : 0;
    const q = sh.map ? ss(seg(t, 10.3, 11.3)) : 0, qn = Math.round(q * 20); if (qn !== calQ) { calQ = qn; TOWN.route(12, q); }
    B.seats.forEach(s => s.g.visible = !(t >= 93.1 && t < 131.3 && !(s.row === 0 && s.side > 0)));
    if (sh.dash) { const s = t < 114.0 ? '6:10' : '6:15'; if (s !== dashS) { dashS = s; B.setDash(s); } }
    if (sh.game || sh.place === 'room') ROOM.gameAt(t); ROOM.glow.intensity = sh.mood === 'roomNight' ? 2.5 : 0; ROOM.tissues.visible = t < 26.9; ctl.visible = t >= 26.9 && t < 28.6;
    // light
    let mood = sh.mood; if (sh.lapse) { const ph = Math.floor((t - sh.lapse[0]) / .33) % 3; mood = ['day', 'night13', 'sunrise'][ph]; W13.night(mood === 'night13'); }
    const at = sh.place === 'town' ? V3(300, 0, 0) : sh.place === 'room' ? V3(-300, 0, 0) : sh.place === 'bus' ? B.G.position.clone() : V3(-3, 0, 0);
    if (mood !== lastMood || sh.place !== L._pl) { L.set(mood, at); lastMood = mood; L._pl = sh.place; }
    // swings sway
    W13.swings.forEach((s, i) => { s.rotation.x = .12 * Math.sin(t * 1.4 + i * 1.7); });
    // actors
    for (const [n, a] of Object.entries(C)) {
      const ks = KEYS[n]; a.root.visible = false; if (!ks) continue; let i = -1; for (let j = 0; j < ks.length; j++) if (ks[j].t <= t) i = j; if (i < 0) continue; const k = ks[i]; if (!k.pl) continue;
      const par = PL[k.pl]; if (a.root.parent !== par) par.add(a.root);
      let pose;
      if (k.walk) { const wp = walkOf(k), wk = wp.at(t); if (k.walk.arms) { wk.pose.armL = k.walk.arms[0]; wk.pose.armR = k.walk.arms[1]; } pose = { ...wk.pose, root: { ...wk.pose.root, x: wk.x + (wk.pose.root.x || 0), y: (k.pl === 'bus' ? BUS.floor : 0) + (wk.pose.root.y || 0), z: wk.z + (wk.pose.root.z || 0), ry: wk.heading + (wk.pose.root.ry || 0) } }; a.rig.pose(pose); }
      else {
        const prev = ks[i - 1] && ks[i - 1].pl === k.pl && ks[i - 1].pose ? ks[i - 1] : null; const kk = k.dur ? ss((t - k.t) / k.dur) : 1;
        const cur = pf(k.pose, t); pose = prev && kk < 1 ? mixPose(pf(prev.pose, t), cur, kk) : cur;
        let [x, z] = k.at; if (k.glide && prev && prev.at) { const g = ss((t - k.t) / k.glide); x = lin(prev.at[0], x, g); z = lin(prev.at[1], z, g); }
        const baseY = (k.pl === 'bus' ? BUS.floor : 0) + (k.y || 0) - (k.pl === 'bus' ? BUS.floor * cl(((pose.root?.y ?? 0) - .1) / .7) : 0);
        a.rig.pose({ ...pose, root: { ...(pose.root || {}), x, y: baseY + (pose.root?.y || 0), z, ry: (k.ry || 0) + (pose.root?.ry || 0) } });
        if (k.swing != null) { const s = W13.swings[k.swing]; a.root.position.z += 1.9 * Math.sin(s.rotation.x); a.root.position.y += 1.9 * (1 - Math.cos(s.rotation.x)); }
      }
      if (a._scale) { a.root.scale.setScalar(a._scale); }
      a.root.visible = true;
      // face
      const fk = FACES[n] || []; let emo = 'neutral'; for (const [ft, e] of fk) if (ft <= t) emo = e;
      let st = 0; for (const [tn, a0, a1, e] of TALK) if (tn === n && t >= a0 && t <= a1) { st = flap.states[Math.round(t * flap.fps)] || 0; emo = e; }
      faceSet(a, emo, st);
    }
    // camera
    const AN = sh.place === 'bus' ? B.G : PL[sh.place]; AN.updateMatrixWorld(true);
    const u = seg(t, sh.t0, sh.t1); let pos, look;
    if (sh.cam) { const [[p0, l0], [p1, l1]] = sh.cam, k = sh.move === 'punch' ? 1 - Math.pow(1 - cl(u * 3), 2) : ss(u) * .5 + u * .5; pos = AN.localToWorld(V3(...lerpA(p0, p1, k))); look = AN.localToWorld(V3(...lerpA(l0, l1, k))); }
    else {
      const a = C[sh.subj]; a.root.updateMatrixWorld(true); const head = new THREE.Vector3(); a.parts.torso.getWorldPosition(head); head.y += .64 * (a._scale || 1);
      const Hf = SIZE[sh.size] || 1.35, fov = sh.fov || 40, d0 = Hf / 2 / Math.tan(fov * PI / 360);
      const drop = { xcu: 0, cu: .12, mcu: .28, ms: .5, ws: .85, ews: 1.2 }[sh.size] || .4;
      const tgt = head.clone().add(V3(0, -drop, 0)); if (sh.aimOff) { const q = new THREE.Quaternion(); a.root.getWorldQuaternion(q); tgt.add(V3(...sh.aimOff).applyQuaternion(q)); }
      const fq = new THREE.Quaternion(); a.root.getWorldQuaternion(fq); const fw = V3(0, 0, 1).applyQuaternion(fq); fw.y = 0; fw.normalize();
      const azr = (sh.az || 0) * PI / 180, dir = fw.clone().applyAxisAngle(V3(0, 1, 0), azr);
      const mv = sh.move || 'still'; let dm = 1, side = 0, up = 0;
      if (mv === 'push') dm = lin(1.1, .93, ss(u)); else if (mv === 'pull') dm = lin(.93, 1.1, ss(u)); else if (mv === 'punch') dm = lin(1.3, .96, 1 - Math.pow(1 - cl(u * 3), 2)); else if (mv === 'still') dm = lin(1.0, .985, u);
      else if (mv === 'truckL') side = lin(-.18, .18, ss(u)); else if (mv === 'truckR') side = lin(.18, -.18, ss(u)); else if (mv === 'craneUp') up = lin(-.12, .12, ss(u)); else if (mv === 'craneDown') up = lin(.12, -.12, ss(u)); else if (mv === 'track') dm = lin(1.04, .98, u);
      const d = d0 * dm, el = sh.el === 'low' ? -.32 : sh.el === 'high' ? .32 : 0;
      const right = V3(0, 1, 0).cross(dir).normalize();
      pos = tgt.clone().add(dir.clone().multiplyScalar(d)).add(right.multiplyScalar(side * d)).add(V3(0, (el + up) * d, 0)); look = tgt.clone();
      if (sh.place === 'bus') { const lp = B.G.worldToLocal(pos.clone()); lp.x = cl(lp.x, -1.12, 1.12); lp.z = cl(lp.z, -5.3, 5.35); lp.y = cl(lp.y, .95, 3.35); pos = B.G.localToWorld(lp); }
    }
    if (sh.place === 's13') { const bpp = busPose(t); if (bpp.pl === 's13' && Math.abs(pos.x - bpp.x) < 5.7 && pos.z > 1.35 && pos.z < 4.8) pos.z = 1.35; }
    if (sh.shake) { const [th, amp] = sh.shake, e = t >= th ? Math.exp(-(t - th) / .14) * (t - th < .4 ? 1 : 0) : 0; pos.x += amp * e * Math.sin(t * 71); pos.y += amp * e * Math.sin(t * 53 + 1); }
    // our smoothness: a slow handheld breath on every shot (never parks)
    pos.x += .006 * Math.sin(t * 1.3); pos.y += .005 * Math.sin(t * 1.7 + 1);
    cam.position.copy(pos); cam.fov = sh.fov || 40; cam.updateProjectionMatrix(); cam.lookAt(look); if (sky) sky.position.copy(pos);
    return true;
  };
  update(opts.t ?? 0);
  return { camera: cam, sun: L.sun, post, update, dur: DUR, dbg: { SH, C, B, A: Object.fromEntries(Object.entries(C).map(([k, a]) => [k, { a }])), town: W13.P, holds: [] } };
}
