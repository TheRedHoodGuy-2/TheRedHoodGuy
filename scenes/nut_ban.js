// 10 NUT BAN ("In this town, nuts are banned in November"). Voice: topics/nut_ban/voice/take1.wav (45.28 s, built as recorded).
// Plan: topics/nut_ban/SHOTS.md. Camera: engine/flowcam.js (Xavier 2026-11-30 experiment: one continuous path through every
// shot, slow on focus, fast between, transitions carry the motion). All cast 18+.
// World = the existing sets (Xavier 04:22): town, House A (Xavier's entry + living room), lot B (Uncle Ray), the Lucky Me
// corner store = the nut shop (boarded up).
import * as THREE from 'three';
import { stage } from '../engine/act.js';
import { buildTown } from '../engine/sets/town.js';
import { dayLook } from '../engine/look.js';
import { hingeDoor } from '../engine/sets/clapset.js';
import { cornerStoreFront } from '../engine/sets/lucky_me_set.js';
import { loadRbx } from '../engine/rbxmodel.js';
import { limbTo } from '../engine/r6pose.js';
import { flapTrack } from '../engine/lipsync.js';
import { cameraRig } from '../engine/camera.js';
import { flowShots } from '../engine/flowcam.js';
import * as LP from '../engine/designs/luckprops.js';
import * as NB from '../engine/sets/nut_ban_set.js';

const J = async p => (await fetch(new URL(p, document.baseURI))).json();
export const DUR = 45.6;   // subscribe outro added once Xavier records its line
const N = Math.PI, lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
const fa = (part, hand, elbow, root = {}) => limbTo(part, root, hand, elbow);
export const HA = { door: [3220.84, -231.39], walkZ: -233.1 };
export const HB = { x: 3274, front: -232.4, kerbZ: -241.3 };
export const STORE = { x: 3443, z: -250 };
const SW = -245.4;      // the store-side sidewalk line (z)
const ROADZ = -241.6;   // the near lane in front of the store

// ---------------- poses (avatar frame: arm r.x < 0 = forward, armL r.z > 0 = out, head r.x > 0 = down) ----------------
const legsEasy = { legL: { r: [0.04, 0, 0.03], o: [0.01, 0, 0.02] }, legR: { r: [-0.06, 0, -0.05], o: [-0.02, 0.01, -0.03] } };
const P = {
  relaxed: { ...legsEasy, armL: { r: [-0.14, 0, 0.0] }, armR: { r: [0.1, 0, 0.01] }, head: { r: [0.04, 0.12, 0.02] }, root: { x: 0.03, rz: 0.03 } },
};
// street: a man holding up a jar of nuts, the nut cop slaps it out of his hand (frame 0 is mid-swing)
P.jarHold = { ...legsEasy, armR: fa('armR', [-.18, 1.18, .42], [-.38, 1.08, .12]), armL: { r: [-.1, 0, .08] }, head: { r: [-.05, .1, 0] }, root: { rz: -.02 } };
P.jarLost = { legL: { r: [.18, 0, .1] }, legR: { r: [-.22, 0, -.12] }, armR: { r: [-.4, 0, -.55], o: [0, .03, 0] }, armL: { r: [-.25, 0, .4] }, head: { r: [-.18, -.25, .05] }, root: { rx: -.12, z: -.04 } };
P.slapWind = { legL: { r: [-.15, 0, .08] }, legR: { r: [.2, 0, -.1] }, armR: { r: [-1.6, -.4, -1.1], o: [-.05, .12, -.05] }, armL: { r: [-.2, 0, .25] }, head: { r: [0, -.3, 0] }, root: { ry: -.35, rz: .05 } };
P.slapHit = { legL: { r: [-.25, 0, .08], o: [0, 0, .06] }, legR: { r: [.28, 0, -.1] }, armR: { r: [-1.45, .5, .55], o: [.04, .08, .1] }, armL: { r: [.2, 0, .3] }, head: { r: [.05, .2, 0] }, root: { ry: .3, rx: .1, rz: -.04 } };
P.copPoint = { ...legsEasy, armR: fa('armR', [-.3, 1.2, .62], [-.36, 1.25, .2]), armL: { r: [-.1, 0, .12] }, head: { r: [.1, 0, 0] }, root: { rx: .06 } };
// shopkeeper nailing boards: left hand holds the board, right swings the hammer
P.boardHold = { ...legsEasy, armL: fa('armL', [.16, 1.55, .5], [.36, 1.3, .18]), head: { r: [-.12, 0, 0] } };
P.hammerUp = { ...P.boardHold, armR: { r: [-2.7, 0, -.25], o: [0, .15, .05] }, root: { rx: -.04 } };
P.hammerDown = { ...P.boardHold, armR: fa('armR', [-.1, 1.5, .55], [-.36, 1.35, .15]), root: { rx: .05 } };
P.dizzy = t => P.dizzyAt(0)(t);
P.hammer = t => { const k = .5 + .5 * Math.sin(t * 12); return k > .5 ? P.hammerUp : P.hammerDown; };
// dizzy grown men: knees soft, swaying, head lolling, arms loose / out for balance
P.dizzyAt = (ph = 0) => t => { const s = Math.sin(t * 3.1 + ph), c = Math.cos(t * 2.3 + ph);
  return { legL: { r: [.1 + .08 * s, 0, .12], o: [0, 0, .03] }, legR: { r: [-.12 - .08 * s, 0, -.14] }, armL: { r: [-.2, 0, .55 + .2 * s] }, armR: { r: [-.1, 0, -.6 - .2 * c] }, head: { r: [.15 + .1 * c, .2 * s, .25 * s] }, root: { rz: .1 * s, rx: .05 + .04 * c, x: .05 * s } }; };
// Uncle Ray: proud (chest out, fists on hips, chin up), then offering a handshake
P.proud = t => ({ legL: { r: [0.05, 0, 0.12] }, legR: { r: [-0.05, 0, -0.12] }, armL: { r: [-.25, -.4, .75], o: [0, .02, 0] }, armR: { r: [-.25, .4, -.75], o: [0, .02, 0] }, head: { r: [-.22, .15 * Math.sin(t * 1.3), 0] }, root: { rx: -.1 + .02 * Math.sin(t * 2) } });
P.shake = { ...legsEasy, armR: fa('armR', [-.12, 1.0, .62], [-.36, 1.12, .15]), armL: { r: [-.05, 0, .1] }, head: { r: [.02, -.08, 0] }, root: { rx: .08 } };
P.backOff = { legL: { r: [.25, 0, .08], o: [0, 0, -.04] }, legR: { r: [-.1, 0, -.08] }, armR: fa('armR', [-.2, 1.2, .38], [-.36, 1.1, .1]), armL: fa('armL', [.2, 1.1, .35], [.38, 1.05, .1]), head: { r: [-.15, .1, 0] }, root: { rx: -.16, z: -.06 } };
// Xavier: throat slash AT the lens (the Sunset Tag P.slash: flat forearm swept across the neck twice, eyes on us)
let SL0 = 16.25;   // the pose sheet shows the slash mid-sweep
P.slash = t => { const u = t - SL0, sweep = u < .2 ? 0 : u < .55 ? sm((u - .2) / .35) : u < .72 ? 1 - sm((u - .55) / .17) : u < 1.07 ? sm((u - .72) / .35) : 1;
  const lift = sm(u / .22), ex = lerp(-.16, -.6, sweep), el = [lerp(-.42, ex, lift), lerp(.98, 1.18, lift), lerp(.12, .34, lift)], hand = [el[0] + lerp(.05, .62, lift), lerp(.6, 1.21, lift), el[2] + .05];
  return { ...legsEasy, armL: { r: [-.1, 0, .08] }, armR: fa('armR', hand, el), head: [-.06, -.12, .12], root: { rz: -.03, rx: .06 } }; };
// Xavier on the couch: Xavier's sit code (lucky_me P.couchSit), hands on the knees
P.couchSit = { armL: { r: [-0.62, 0, 0.14], o: [0, -0.02, 0.06] }, armR: { r: [-0.65, 0, -0.14], o: [0, -0.02, 0.06] }, legL: { r: [-0.093, 0.057, 0.063], o: [0.028, 0.061, 0.55] }, legR: { r: [-0.023, 0.092, -0.169], o: [-0.056, 0.044, 0.57] }, head: { r: [0.05, -0.1, 0] }, root: { x: 0.017, y: -0.06, z: -0.033 } };
P.couchStrong = t => ({ ...P.couchSit, armR: { r: [-1.9, .1, -.35], o: [.02, .1, .1] }, head: { r: [-.1, 0, .04 * Math.sin(t * 2)] }, root: { ...P.couchSit.root, rx: -.06 } });   // flexing one arm: "I've been strong"
P.couchHi = t => ({ ...P.couchSit, armR: { r: [-2.6 + .25 * Math.sin(t * 9), 0, -.35], o: [0, .15, .05] }, head: { r: [-.04, 0, .1] } });   // a little wave at us
// sweating on the couch: elbows on the knees, gripping his own hands, eyes on the plate, a nervous knee bounce
P.couchGrip = t => ({ ...P.couchSit, armL: fa('armL', [.05, .85, .5], [.22, .72, .42], { rx: .3, y: -.06 }), armR: fa('armR', [-.05, .85, .5], [-.22, .72, .42], { rx: .3, y: -.06 }), legR: { r: [-0.023, 0.092, -0.169], o: [-0.056, 0.044 + .025 * Math.abs(Math.sin(t * 14)), 0.57] }, head: { r: [.35, 0, 0] }, root: { ...P.couchSit.root, rx: .3 } });
P.couchBite = { ...P.couchSit, armR: fa('armR', [-.02, 1.38, .2], [-.24, .98, .3], { rx: .12 }), armL: { r: [-0.62, 0, 0.14], o: [0, -0.02, 0.06] }, head: { r: [-.05, 0, 0] }, root: { ...P.couchSit.root, rx: .12 } };
P.couchCaught = { ...P.couchBite, head: { r: [-.25, .35, 0] }, root: { ...P.couchSit.root, rx: -.05 } };   // cookie still at his mouth, eyes on the cops
// at the door: Xavier points at the plate, squinting; then the strained "hold it together" (fists, shoulders up, chin down)
P.pointPlate = { ...legsEasy, armR: fa('armR', [-.1, 1.12, .44], [-.34, 1.18, .14]), armL: { r: [-.05, 0, .15] }, head: { r: [.18, .15, -.08] }, root: { rx: .06, rz: .03 } };
P.strain = t => ({ legL: { r: [0.06, 0, 0.06] }, legR: { r: [-0.06, 0, -0.06] }, armL: { r: [-.15, 0, .1], o: [0, .07, 0] }, armR: { r: [-.15, 0, -.1], o: [0, .07, 0] }, head: { r: [.12 + .02 * Math.sin(t * 40), 0, 0], o: [0, -.04, 0] }, root: { y: -.02, rx: -.03 + .01 * Math.sin(t * 37) } });
// Tasha: plate held flat in both hands, then the smug lean as she offers it
P.plateHold = { ...legsEasy, armL: fa('armL', [.07, .98, .44], [.25, 1.05, .14]), armR: fa('armR', [-.07, .98, .44], [-.25, 1.05, .14]), head: { r: [-.02, .1, .08] }, root: { rz: -.03 } };
P.plateOffer = { legL: { r: [-.1, 0, .05] }, legR: { r: [.12, 0, -.08] }, armL: fa('armL', [.1, 1.0, .58], [.36, 1.08, .2]), armR: fa('armR', [-.1, 1.0, .58], [-.36, 1.08, .2]), head: { r: [-.06, .25, .18] }, root: { rx: .1, rz: -.06, x: -.03 } };
// cops: the kick (leg straight out, arms back for balance), check the clock (head up), the shrug
P.kick = { legR: { r: [-1.45, 0, -.05], o: [0, .12, .12] }, legL: { r: [.15, 0, .08] }, armL: { r: [.45, 0, .5] }, armR: { r: [.35, 0, -.55] }, head: { r: [.05, 0, 0] }, root: { rx: -.28 } };
P.lookUp = { ...legsEasy, armL: { r: [-.2, 0, .12] }, armR: { r: [-.1, 0, -.1] }, head: { r: [-.45, 0, 0] } };
P.shrug = { legL: { r: [.06, 0, .1] }, legR: { r: [-.08, 0, -.08] }, armL: { r: [-.5, -.6, .9], o: [0, .07, 0] }, armR: { r: [-.5, .6, -.9], o: [0, .07, 0] }, head: { r: [-.05, .1, .22] }, root: { y: .01 } };
// Ray at the end: crying with both hands over his face, then he runs
P.cry = t => ({ ...legsEasy, armL: { r: [-2.5, -.2, -.5], o: [-.08, -.05, .12] }, armR: { r: [-2.55, .2, .55], o: [.08, -.05, .12] }, head: { r: [.3, 0, .06 * Math.sin(t * 11)] }, root: { rx: .18 + .03 * Math.sin(t * 11), y: -.02 * Math.abs(Math.sin(t * 11)) } });

export { P };
export const POSE_SHEET = [
  ['01 Nut cop slaps the jar', 'clapcop', 'slapHit', 'angry', ''], ['02 Man loses his jar', 'm030', 'jarLost', 'shocked', ''],
  ['03 Shopkeeper hammers boards', 'm041', 'hammerUp', 'sad', ''], ['04 Dizzy grown man', 'm027', 'dizzy', 'dizzy', ''],
  ['05 Uncle Ray, proud', 'uncle', 'proud', 'proud', ''], ['06 Ray offers a handshake', 'uncle', 'shake', 'sad', ''],
  ['07 Neighbor backs off', 'm033', 'backOff', 'disgusted', ''], ['08 Xavier: throat slash at us', 'boy', 'slash', 'suspicious', ''],
  ['09 Xavier: hi (couch)', 'boy', 'couchHi', 'happy', 'seat'], ['10 Xavier: been strong (couch)', 'boy', 'couchStrong', 'determined', 'seat'],
  ['11 Tasha holds the plate', 'tasha', 'plateHold', 'happy', ''], ['12 Xavier: peanut butter?', 'boy', 'pointPlate', 'suspicious', ''],
  ['13 Tasha: thought you might need this', 'tasha', 'plateOffer', 'smug', ''], ['14 Xavier: holding it together', 'boy', 'strain', 'nervous', ''],
  ['15 Xavier sweating (couch)', 'boy', 'couchGrip', 'nervous', 'seat'], ['16 Xavier bites (couch)', 'boy', 'couchBite', 'happy', 'seat'],
  ['17 Cop kicks the door', 'clapcop', 'kick', 'angry', ''], ['18 Cop checks the clock', 'clapcop', 'lookUp', 'confused', ''],
  ['19 Cops shrug', 'cop2', 'shrug', 'bored', ''], ['20 Ray cries', 'uncle', 'cry', 'crying', ''],
];

// ---------------- the camera stops (flowcam): each shot laid out in the world ----------------
// times from topics/nut_ban/voice/words.json
export const STOPS = [
  // STREET (camera on the road side looking north at the store front, travelling east = screen right)
  { place: 'street', id: 'slap',  t0: 0, t1: 2.0,   p: [3433.0, 1.45, -241.3], l: [3433.9, 1.25, SW], fov: 40, who: 'jarman', dir: [1, 0, 0], slow: .35, aim: false },
  { place: 'street', id: 'cal',   t0: 2.55, t1: 6.2, p: [3437.6, 1.6, -242.8], l: [3437.4, 1.55, SW - 1.1], fov: 34, who: 'cal' },
  { place: 'street', id: 'squir', t0: 6.75, t1: 8.05, p: [3441.6, .5, -242.3], l: [3442.8, .2, SW + .8], fov: 40, who: 'sq', aim: false },
  { place: 'street', id: 'board', t0: 8.3, t1: 9.55, p: [3444.8, 1.75, -242.9], l: [3443.6, 1.6, -247.9], fov: 36, who: 'keeper', aim: false },
  { place: 'street', id: 'dizzy', t0: 10.1, t1: 11.55, p: [3449.5, 1.5, -240.6], l: [3449.1, 1.2, SW], fov: 40, who: 'dizzy1', aim: false },
  // UNCLE RAY (lot B front)
  { place: 'ray', id: 'proud',  t0: 12.0, t1: 14.7, p: [3275.9, 1.55, -238.6], l: [3274.2, 1.75, -233.2], fov: 34, who: 'ray', front: [2.9, 15, .05] },
  { place: 'ray', id: 'refuse', t0: 15.05, t1: 15.85, p: [3273.4, 1.5, -237.8], l: [3273.9, 1.35, -234.4], fov: 38, who: 'ray', drop: .3 },
  { place: 'ray', id: 'slash',  t0: 16.15, t1: 17.4, p: [3270.55, 1.7, -238.4], l: [3270.75, 1.5, -235.25], fov: 44, who: 'boy', front: [2.3, 0, 0], drop: .3 },
  // LIVING ROOM (couch on the back wall, camera on the TV side looking north)
  { place: 'living', id: 'hi',    t0: 17.85, t1: 21.55, p: [3224.25, 2.0, -229.4], l: [3223.8, 2.05, -225.95], fov: 38, who: 'boy', front: [2.6, 10, 0], drop: .35 },
  // ENTRY (door on the south wall, stairs on the west)
  { place: 'entry', id: 'door',   t0: 21.75, t1: 23.95, p: [3221.3, 2.15, -227.0], l: [3220.85, 1.95, -231.0], fov: 44, who: 'tasha' },
  { place: 'entry', id: 'point',  t0: 24.2, t1: 25.95, p: [3220.8, 2.05, -228.2], l: [3219.85, 2.0, -230.2], fov: 36, who: 'boy', drop: .2 },
  { place: 'entry', id: 'line',   t0: 26.15, t1: 28.4, p: [3220.1, 2.1, -228.55], l: [3220.95, 2.0, -230.4], fov: 36, who: 'tasha', drop: .2 },
  { place: 'entry', id: 'whip',   t0: 28.6, t1: 29.3, p: [3219.8, 2.05, -228.5], l: [3219.85, 2.0, -230.2], fov: 38, who: 'boy', slow: .15 },
  // LIVING: the struggle, the clock, the bite
  { place: 'living2', id: 'sweat', t0: 29.55, t1: 31.05, p: [3224.5, 2.1, -228.9], l: [3223.8, 2.15, -225.95], fov: 34, who: 'boy', front: [2.1, 20, .1], drop: .35 },
  { place: 'living2', id: 'clock', t0: 31.3, t1: 32.3, p: [3223.4, 2.8, -226.9], l: [3223.4, 2.78, -225.1], fov: 30, who: 'clock', dir: [0, .15, 1] },
  { place: 'living3', id: 'bite',  t0: 32.55, t1: 33.6, p: [3224.9, 2.05, -228.6], l: [3223.8, 2.15, -225.95], fov: 32, who: 'boy', front: [1.8, -25, .05], drop: .25 },
  // ENTRY: the kick
  { place: 'kick', id: 'kick',  t0: 33.95, t1: 36.35, p: [3220.6, 1.9, -226.9], l: [3220.8, 1.7, -231.2], fov: 46, who: 'cop', aim: false },
  // LIVING: the clock check + the shrug
  { place: 'cops', id: 'check', t0: 36.6, t1: 37.8, p: [3224.2, 1.6, -230.8], l: [3224.05, 2.35, -226.0], fov: 50, who: 'cop', aim: false },
  { place: 'cops', id: 'shrug', t0: 38.0, t1: 41.15, p: [3222.6, 2.0, -229.75], l: [3225.1, 1.95, -229.1], fov: 44, who: 'cop', front: [2.9, -20, 0], drop: .35 },
  // UNCLE RAY again: cries, runs in, slams the door
  { place: 'ray2', id: 'cry',  t0: 41.4, t1: 45.6, p: [3271.2, 1.5, -239.2], l: [3273.2, 1.35, -233.6], fov: 38, who: 'ray', front: [3.4, 0, .1], drop: .35 },
];

// cut times (place changes) for the gates (popcheck, clipscan)
export const SHOTS = flowShots(STOPS, { start: 0, end: DUR }).map(s => ({ t: s.t, id: s.place }));

export async function build({ scene, W: w, H: h, opts = {} }) {
  // ---------- sets (existing: town + House A + lot B + corner store) ----------
  const T = await buildTown(scene, { interiors: true, furnish: ['entry', 'living'] });
  T.root.position.x += 3000; T.root.position.y += .45; scene.updateMatrixWorld(true);
  const rcg = new THREE.Raycaster(), gmem = new Map(), DOWN = new THREE.Vector3(0, -1, 0);
  const ground = (x, z) => { if (x > 5000) return 0; if (x > 3217 && x < 3240.5 && z > -231.45 && z < -220) return .45; if (x > 3219.5 && x < 3222.2 && z > -232.3 && z <= -231.45) return z > -231.6 ? .45 : z > -231.85 ? .30 : .15; if (x > 3220.2 && x < 3221.8 && z > -239.7 && z <= -232.3) return .08;   /* House A porch steps + front walk (measured bboxes) */   /* inside House A: the floor (the entry's stair void let the ray hit the lawn) */ const k = Math.round(x * 10) + ',' + Math.round(z * 10); if (gmem.has(k)) return gmem.get(k);
    rcg.set(new THREE.Vector3(x, 2.4, z), DOWN); rcg.far = 3.4; const hh = rcg.intersectObject(T.root, true).find(q => q.object.isMesh && q.object.visible && !q.object.isInstancedMesh && q.face && Math.abs(q.face.normal.y) > .7 && q.point.y < .62);   /* abs: porch steps / walk top faces came back flipped (cops + Tasha stood in them) */
    const y = hh ? hh.point.y : 0; gmem.set(k, y); return y; };
  // the entry showed the lawn under the stairs (the town is lifted .45, the stair void had no floor): a floor under the entry
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.6).rotateX(-N / 2), new THREE.MeshStandardMaterial({ color: '#7a5a3c', roughness: .8 })); fl.position.set(3219.4, .44, -228.3); fl.receiveShadow = true; scene.add(fl); }
  const store = await cornerStoreFront({ x: 0, z: 0 }); store.position.set(STORE.x, 0, STORE.z); scene.add(store);
  const door = hingeDoor(scene, [HA.door[0], 1.77, HA.door[1]], { along: 'x', hinge: 1 });
  const pink = await loadRbx(133877355439325, { scale: .76, paint: { f8f8f8: { color: '#e889b4', kind: 'SmoothPlastic' } } }); scene.add(pink);   // Mrs. Pam's pink car (lore cameo)
  // props
  const jar = NB.peanutJar(); scene.add(jar);
  const cal = NB.wallCalendar(); cal.scale.setScalar(2.3); scene.add(cal);   // the street calendar: a big poster on an easel board
  const easel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.62, .05), new THREE.MeshStandardMaterial({ color: '#2c2c30', roughness: .6 })); scene.add(easel);
  const leg1 = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.4, .05), new THREE.MeshStandardMaterial({ color: '#2c2c30' })), leg2 = leg1.clone(); scene.add(leg1, leg2);
  const sqs = []; for (const [id, s] of [[91632675030649, 1.1], [128520843793441, 2.2], [91632675030649, .95]]) { const m = await loadRbx(id, { scale: s }); scene.add(m); sqs.push(m); }
  const boards = [0, 1, 2].map(() => { const b = NB.board(1.7); scene.add(b); return b; });
  const ham = NB.hammer(); scene.add(ham);
  const certs = []; for (let i = 0; i < 12; i++) { const c = NB.certificate(2014 + i); scene.add(c); certs.push(c); }
  const plate = NB.cookiePlate(); scene.add(plate);
  const bite = NB.cookie(); scene.add(bite);
  const clock = NB.ledClock(); clock.scale.setScalar(1.3); scene.add(clock);
  const homeCal = NB.wallCalendar(); scene.add(homeCal);
  const rdoor = hingeDoor(scene, [HB.x - 1.55, ground(HB.x - 1.55, HB.front - .3) + 1.32, HB.front - .02], { along: 'x', hinge: -1 });   // Ray's front door

  // ---------- light: SUNNY (the channel look), interiors warm ----------
  const LOOK = dayLook(scene, { sunAz: 150, sunEl: 52, sun: 4.0, fill: 1.25 }), post = LOOK.post;
  Object.assign(post, { saturation: 1.34, contrast: 1.1, tintAmt: .12, gain: [1.06, 1.02, .96] });

  // ---------- cast ----------
  const F = await J('topics/nut_ban/voice/flap.json'), flap = flapTrack(F, 0);
  const S = stage(scene, { POSES: P, ground, flap });
  const A = {}, mk = async (n, key, o) => (A[n] = await S.actor(key, o));
  await mk('boy', 'boy', { emo: 'neutral' }); await mk('tasha', 'tasha', { emo: 'happy' }); await mk('ray', 'uncle', { emo: 'proud' });
  await mk('cop', 'clapcop', { emo: 'neutral' }); await mk('cop2', 'cop2', { emo: 'neutral' });
  await mk('jarman', 'm030', { emo: 'happy' }); await mk('keeper', 'm041', { emo: 'sad' }); await mk('dizzy1', 'm027', { emo: 'dizzy' }); await mk('dizzy2', 'm046', { emo: 'dizzy' });
  await mk('neigh', 'm033', { emo: 'nervous' });

  // STREET (0 - 11.75)
  A.cop.show(0, 11.775).key(0, { pose: 'slapWind', at: [3434.75, SW + .05], ry: -N / 2 + .55 }).key(.32, { pose: 'slapHit', dur: .12 }).key(.9, { pose: 'copPoint', dur: .3 }).key(1.9, { pose: 'relaxed', dur: .4 }).face(0, 'angry');
  A.jarman.show(0, 11.775).key(0, { pose: 'jarHold', at: [3433.25, SW], ry: N / 2 - .55 }).key(.36, { pose: 'jarLost', dur: .12 }).key(1.4, { pose: 'relaxed', dur: .5 }).face(0, 'happy').face(.38, 'shocked').face(1.1, 'sad');
  A.keeper.show(0, 11.775).key(0, { pose: 'boardHold', at: [3443.2, -247.05], ry: N }).key(8.3, { pose: P.hammer, dur: .1 }).key(9.85, { pose: 'boardHold', dur: .2 }).face(0, 'sad');
  A.dizzy1.show(0, 11.775).key(0, { pose: P.dizzyAt(0), at: [3448.5, SW + .1], ry: .35 }).face(0, 'dizzy');
  A.dizzy2.show(0, 11.775).key(0, { pose: P.dizzyAt(1.7), at: [3450.3, SW - .25], ry: -.3 }).face(0, 'dizzy');
  // UNCLE RAY (11.75 - 17.6)
  A.ray.show(11.775, 17.625).key(11.75, { pose: P.proud, at: [HB.x - .4, HB.front - 1.35], ry: N }).key(14.9, { pose: 'shake', ry: N / 2 + .6, dur: .35 }).face(11.75, 'proud').face(15.7, 'sad');
  A.neigh.show(11.775, 17.625).key(11.75, { pose: 'relaxed', at: [HB.x + .95, HB.front - 1.6], ry: -N / 2 - .6 }).key(15.25, { pose: 'backOff', ry: -N / 2 - .6, dur: .3 }).face(11.75, 'neutral').face(15.3, 'disgusted');
  // Xavier warns US: leans in from screen right in front of the house, slashes at the lens
  A.boy.show(11.775, 17.625).key(15.9, { pose: 'relaxed', at: [3270.1, -235.1], ry: N + .25 }).key(16.05, { pose: 'relaxed', at: [3270.75, -235.25], ry: N + .1, glide: .25 }).key(SL0, { pose: P.slash, dur: .15 }).face(15.9, 'suspicious');
  // LIVING (17.6 - 21.65): on the couch, "Hi, I'm Xavier", "day 29", "been strong"
  const COUCH = [3223.8, -225.95];   // the sofa's left seat (sofa x 3223.2..3226.1; the arc lamp hangs over the right half)
  A.boy.show(17.625, 21.65).key(17.625, { pose: P.couchHi, at: COUCH, ry: N, y: .22, dur: .01 }).key(19.0, { pose: 'couchSit', dur: .35 }).key(20.2, { pose: P.couchStrong, dur: .3 }).face(17.625, 'happy').face(20.2, 'determined').talk(17.92, 18.9);
  // ENTRY (21.65 - 29.35): Xavier opens the door, Tasha walks in with the plate
  const XA = [3219.4, -230.2], TA = [3220.6, -230.4];   // 0.95 apart (arms never meet); Tasha clear of the open door leaf (x 3221.3)   // facing each other along x, both cheated toward the hall (north) camera   // facing each other along z (the plant stand sits at x 3221.4, z -230.3)
  A.boy.show(21.65, 29.425).key(21.65, { pose: 'relaxed', at: [3219.85, -230.65], ry: N }).key(22.0, { pose: 'relaxed', at: XA, ry: N / 2 - .5, glide: .5 }).key(24.3, { pose: 'pointPlate', dur: .3 }).key(25.9, { pose: 'relaxed', dur: .3 }).key(28.5, { pose: P.strain, at: [3219.3, -229.95], ry: -.64, glide: .15, dur: .12 })
    .face(21.65, 'happy').face(24.2, 'suspicious').face(26.4, 'confused').face(28.5, 'nervous').talk(24.86, 25.9);
  A.tasha.show(21.65, 29.425).key(21.65, { pose: 'plateHold', at: [3220.84, -232.05], ry: 0 }).key(22.35, { pose: 'plateHold', at: TA, ry: 0, glide: .8 }).key(23.85, { pose: 'plateHold', ry: -.75, turn: .5 }).key(26.3, { pose: 'plateOffer', dur: .35 }).face(21.65, 'happy').face(26.2, 'smug').talk(26.96, 28.4);
  // LIVING (29.35 - 33.75): couch struggle, the clock, the bite
  A.boy.show(29.425, 33.775).key(29.425, { pose: P.couchGrip, at: COUCH, ry: N, y: .22, dur: .01 }).key(32.6, { pose: 'couchBite', dur: .18 }).face(29.425, 'nervous').face(32.7, 'happy');
  // KICK (33.75 - 36.5): the cop kicks the front door in from outside
  A.cop.show(33.775, 36.475).key(33.775, { pose: 'relaxed', at: [3220.84, -232.1], ry: 0 }).key(35.1, { pose: 'kick', dur: .25 }).key(35.55, { pose: 'relaxed', dur: .3 }).key(35.85, { pose: 'relaxed', at: [3220.6, -230.4], ry: 0, glide: .5 }).face(33.75, 'angry');
  A.cop2.show(33.775, 36.475).key(33.775, { pose: 'relaxed', at: [3221.45, -233.75], ry: -.2 }).face(33.75, 'determined');
  // COPS (36.5 - 41.3): in the living room, the clock above the couch, the shrug
  A.boy.show(36.475, 41.275).key(36.475, { pose: 'couchCaught', at: COUCH, ry: N, y: .22 }).face(36.5, 'nervous').face(39.6, 'surprised');
  A.cop.show(36.475, 41.275).key(36.475, { pose: 'lookUp', at: [3224.3, -228.6], ry: -.3 }).key(38.1, { pose: 'shrug', ry: -2.15, dur: .3 }).key(39.0, { pose: 'relaxed', ry: -2.15, dur: .4 }).face(36.5, 'confused').face(38.1, 'bored').talk(39.3, 41.2);
  A.cop2.show(36.475, 41.275).key(36.475, { pose: 'lookUp', at: [3225.9, -229.6], ry: -.5 }).key(38.2, { pose: 'shrug', ry: -1.6, dur: .3 }).face(36.5, 'confused').face(38.2, 'bored');
  // RAY (41.3 - end): crying on his walk, runs inside, the door slams
  A.ray.show(41.275, DUR + 1).key(41.275, { pose: P.cry, at: [HB.x - .9, HB.front - 2.2], ry: N - .15 }).face(41.3, 'crying');
  A.ray.run(42.75, [[HB.x - .9, HB.front - 2.2], [HB.x - 1.4, HB.front - 1.0], [HB.x - 1.55, HB.front + .6]], { step: .9, T: .28, arm: .9 });

  // ---------- per-frame props ----------
  const handOf = (a, side) => { const p = a.a.rig.parts['arm' + side]; p.updateMatrixWorld(true); const q = p.getWorldQuaternion(new THREE.Quaternion()), pos = new THREE.Vector3(0, -.75, 0).applyMatrix4(p.matrixWorld); return { p: pos, q }; };
  const gy = (x, z) => ground(x, z);
  const props = t => {
    // the jar: in his hand, slapped out at .36, arcs to the pavement
    if (t < .36) { const H = handOf(A.jarman, 'R'); jar.position.copy(H.p).add(new THREE.Vector3(0, -.02, 0)); jar.rotation.set(0, 0, 0); jar.visible = true; }
    else if (t < 11.75) { const u = cl((t - .36) / .55), x0 = 3433.7, z0 = SW + .45, x1 = 3432.2, z1 = SW + 1.4; jar.visible = true; jar.position.set(lerp(x0, x1, u), u < 1 ? lerp(1.2, gy(x1, z1), u) + 1.2 * u * (1 - u) : gy(x1, z1) + .04, lerp(z0, z1, u)); jar.rotation.set(u * 2.4, 0, u * 1.6); }
    else jar.visible = false;
    // the street calendar on its easel board: X's sweep across the month "from the 1st to the 30th"
    const cx = 3437.4, cz = SW - 1.1, cg = gy(cx, cz); cal.position.set(cx, cg + 1.55, cz + .04); easel.position.set(cx, cg + 1.5, cz); leg1.position.set(cx - .42, cg + .7, cz - .25); leg2.position.set(cx + .42, cg + .7, cz - .25); leg1.rotation.x = leg2.rotation.x = -.25;
    cal.userData.setDay(t < 3.2 ? 1 : t < 4.4 ? 1 + Math.floor((t - 3.2) / 1.2 * 29) : 31, 'NOVEMBER');
    [cal, easel, leg1, leg2].forEach(o => o.visible = t < 11.75);
    // squirrels: scurry east along the sidewalk, out of town (hop bob)
    sqs.forEach((m, i) => { const u = (t - 6.4 - i * .25), x = 3439.6 + u * 2.6 - i * .6, z = SW + 1.55 - i * .22;   /* kerb side: past the dizzy men's feet */ m.visible = t > 6.2 && t < 11.75; m.position.set(x, gy(x, z) + Math.abs(Math.sin(u * 13)) * .06, z); m.rotation.y = N / 2; });
    // boards: nailed one by one across the window (8.35, 8.9, 9.45)
    boards.forEach((b, i) => { b.visible = t > 8.35 + i * .55 && t < 11.75; b.position.set(3443.4 + (i - 1) * .1, 1.15 + i * .42, -247.55); b.rotation.z = (i - 1) * .12; });
    { const H = handOf(A.keeper, 'R'); ham.visible = t < 11.75; ham.position.copy(H.p); ham.quaternion.copy(H.q); ham.rotateX(-N / 2); }
    // Mrs. Pam's pink car drifts by behind the dizzy men
    { const u = cl((t - 9.2) / 3.0), x = lerp(3440, 3462, u); pink.visible = t > 9.2 && t < 11.75; pink.position.set(x, .03, ROADZ - 1.3); pink.rotation.y = N / 2; }
    // Ray's certificates on his facade: two rows of six beside his door
    certs.forEach((c, i) => { const r = Math.floor(i / 6), k = i % 6, x = HB.x + .35 + k * .4, y = ground(HB.x, HB.front - .4) + 1.65 + r * .32; c.position.set(x, y, HB.front - .02); c.rotation.y = N; c.visible = (t > 11.7 && t < 17.7) || t > 41.2; });
    // the plate: Tasha's hands, then the coffee table in front of the couch; the bitten cookie in his hand from 32.55
    if (t > 21.6 && t < 29.4) { const L = handOf(A.tasha, 'L'), R = handOf(A.tasha, 'R'); plate.position.copy(L.p).add(R.p).multiplyScalar(.5).add(new THREE.Vector3(0, .02, 0)); plate.rotation.set(0, 0, 0); plate.visible = true; }
    else if (t > 29.3) { plate.position.set(3224.3, 1.01, -227.15); plate.visible = true; } else plate.visible = false;   // on the coffee table (top 1.00)
    bite.visible = t > 32.55 && t < 41.4; if (bite.visible) { const H = handOf(A.boy, 'R'); bite.position.copy(H.p).add(new THREE.Vector3(0, .04, 0)); bite.rotation.set(N / 2, 0, 0); }
    // the clock + calendar above the couch: 29 -> 30, 11:58 -> 11:59 (31.4) -> 12:00 DEC 1 (36.3)
    clock.position.set(3223.4, .45 + 2.33, -225.15); homeCal.position.set(3222.55, .45 + 1.55, -225.13); homeCal.scale.setScalar(.9);
    clock.rotation.y = homeCal.rotation.y = N;   // faces into the room (-z); the wall face is at z -225.115 (bbox)
    const late = t > 36.3; if (t < 29.3) clock.userData.setTime(2, 14, t * 1.3, 'NOV 29', 'PM'); else clock.userData.setTime(late ? 12 : 11, late ? 0 : t < 31.4 ? 58 : 59, t * 1.3, late ? 'DEC 1' : 'NOV 30', late ? 'AM' : 'PM');
    homeCal.userData.setDay(t < 29 ? 29 : 30, 'NOVEMBER');
    // the front door: Xavier opens it at 21.75; shut again later; kicked in at 35.35
    door.set(t < 21.75 ? 0 : t < 29.4 ? 1.6 * sm((t - 21.75) / .6) : t < 35.35 ? 0 : 1.85 * (1 - (1 - cl((t - 35.35) / .22)) ** 2));   // + = swings INTO the hall (- swung out onto the porch)
    // Ray's door: open as he runs in (42.9), slams shut (44.15)
    rdoor.set(t < 42.9 ? 0 : t < 44.15 ? -1.4 * sm((t - 42.9) / .3) : -1.4 * (1 - cl((t - 44.15) / .14)));
  };

  // ---------- camera: one continuous path through every stop ----------
  // FRAME ON THE FACE: a stop with `front: [dist, yaw deg, dy]` puts the camera in front of its actor's head (yaw from
  // the actor's facing, + = to the actor's left) and every actor stop aims at the head at the stop's middle frame
  const headOf = a => a.a.rig.parts.head.getWorldPosition(new THREE.Vector3());
  for (const st of STOPS) { const a = A[st.who]; if (!a || st.aim === false) continue; const tm = (st.t0 + st.t1) / 2; S.update(tm); props(tm); scene.updateMatrixWorld(true);
    const hd = headOf(a), dir = new THREE.Vector3(); a.a.root.getWorldDirection(dir); dir.y = 0; dir.normalize();
    if (st.front) { const [d, yaw = 0, dy = 0] = st.front, r = dir.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw * N / 180); st.p = [hd.x + r.x * d, hd.y + dy, hd.z + r.z * d]; }
    st.l = [hd.x, hd.y - (st.drop ?? .12), hd.z]; }
  const shots = flowShots(STOPS, { start: 0, end: DUR, slow: .3, dissolve: .25 });
  const rig = cameraRig(shots, { drift: .6, shakes: [{ t: .34, amp: .7, dur: .35 }, { t: 35.35, amp: 1, dur: .45 }, { t: 44.15, amp: .5, dur: .3 }] });
  const cam = new THREE.PerspectiveCamera(36, w / h, .15, 400);
  const stopAt = t => STOPS.slice().reverse().find(s => t >= s.t0 - .5) || STOPS[0];
  const subjOf = s => s.who === 'clock' ? clock.position : s.who === 'cal' ? cal.position : s.who === 'sq' ? sqs[1].position : A[s.who]?.a.root.position;
  let curT = 0;
  const before = () => { const s = stopAt(curT), sp = subjOf(s); if (sp) LOOK.follow(cam, { x: sp.x, y: sp.y, z: sp.z, focusY: s.who === 'clock' || s.who === 'cal' ? 0 : 1.45 }); cam.updateMatrixWorld(true); };
  const update = t => {
    curT = t; S.update(t); props(t);
    const o = globalThis.VIEW || opts;
    if (o.camP) { cam.position.set(...o.camP); cam.lookAt(...o.camL); cam.fov = o.fov || 36; cam.updateProjectionMatrix(); }
    else rig.apply(cam, t);
    post.exposure = ['living', 'entry', 'living2', 'living3', 'kick', 'cops'].includes(stopAt(t).place) ? 1.3 : 1.36;
    LOOK.sky.position.copy(cam.position); before(); return true;
  };
  update(opts.t ?? 0);
  return { camera: cam, sun: LOOK.sun, post, update, before, rig: (opts.camP || globalThis.VIEW) ? null : rig, dbg: { A, shots, town: T.root, scene, clock, homeCal, cam } };
}
