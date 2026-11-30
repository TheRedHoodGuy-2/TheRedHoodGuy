// BRAINROT BELT ("In this town, weird creatures ride a conveyor down Main Street, and whoever buys one gets paid
// every second"). Steal-a-Brainrot parody (approved beats 2026-11-30 00:58 + "fire away" 01:26). REAL game tells:
// the red conveyor through the middle of Main Street, floating name/$ tags, game-style base pads with red lock
// beams (60 s), carrying a brainrot slows you. Real Creator Store character models with their real textures.
// One location: the town's Main Street at House A (lucky_me anchors). Voice topics/brainrot_belt/voice (32.9 s).
// Lore cameos: Jaden (loses AGAIN), mailman on skates. Subscribe: baby grandpa on his cash pile, selfie_wave_v1.
import * as THREE from 'three';
import { stage } from '../engine/act.js';
import { buildTown } from '../engine/sets/town.js';
import { beltRun, riderTag, basePad, cashPile } from '../engine/sets/brainrot_belt_set.js';
import { loadRbx } from '../engine/rbxmodel.js';
import { dayLook } from '../engine/look.js';
import { limbTo } from '../engine/r6pose.js';
import { flapTrack } from '../engine/lipsync.js';

const J = async p => (await fetch(new URL(p, document.baseURI))).json();
export const DUR = 36.4;   // voice ends 32.74; window reveal -> the 59 s timer (cliffhanger SHOWN) -> baby-grandpa subscribe selfie
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
const fa = (part, hand, elbow, root = {}) => limbTo(part, root, hand, elbow);
const N = Math.PI;

// ---------------- poses ----------------
const legsEasy = { legL: { r: [0.04, 0, 0.03], o: [0.01, 0, 0.02] }, legR: { r: [-0.06, 0, -0.05], o: [-0.02, 0.01, -0.03] } };
const P = {
  relaxed: { ...legsEasy, armL: { r: [-0.14, 0, 0.0] }, armR: { r: [0.1, 0, 0.01] }, head: { r: [0.04, 0.12, 0.02] }, root: { x: 0.03, rz: 0.03 } },
};
// deadpan beside the drooping pizza guy: weight on one hip, thumbs hooked, head tipped at it
P.deadpan = { legL: { r: [0.02, 0, 0.1], o: [0.03, 0, 0] }, legR: { r: [-0.04, 0, -0.16], o: [-0.05, 0.04, -0.02] }, armL: { r: [-0.3, 0, 0.18], o: [0, 0, 0.04] }, armR: { r: [0.12, 0, -0.05] }, head: { r: [0.18, -0.42, -0.08] }, root: { x: -0.05, rz: -0.08 } };
// arms crossed watching his lock tick
P.armsCrossed = { ...legsEasy, armL: { r: [-1.05, 0.5, 0.42], o: [0.1, -0.12, 0.22] }, armR: { r: [-1.12, -0.55, -0.38], o: [-0.1, -0.16, 0.24] }, head: { r: [0.1, 0.08, 0.03] }, root: { rz: 0.04 } };
// scooping an armful of cash off the pile
P.scoopDown = { legL: { r: [-0.9, 0, 0.14], o: [0.02, 0.12, 0.1] }, legR: { r: [-1.15, 0, -0.1], o: [-0.03, 0.2, 0.22] }, armL: fa('armL', [0.3, 0.55, 0.52], [0.42, 0.75, 0.2]), armR: fa('armR', [-0.28, 0.5, 0.55], [-0.42, 0.72, 0.2]), head: { r: [0.55, 0, 0.02] }, root: { y: -0.32, rx: 0.5 } };
P.scoopHug = { ...legsEasy, armL: { r: [-1.3, 0.45, 0.65], o: [0.1, -0.05, 0.3] }, armR: { r: [-1.35, -0.5, -0.6], o: [-0.1, -0.05, 0.32] }, head: { r: [-0.12, 0.1, 0.06] }, root: { rx: -0.1 } };
// the thief tiptoe: knees high one at a time, arms straight up holding the loot
const armsUpHold = { armL: { r: [-2.95, 0, 0.32], o: [0.07, 0.25, -0.06] }, armR: { r: [-2.9, 0, -0.35], o: [-0.08, 0.26, -0.05] } };
P.tiptoe = t => { const ph = t * 5.2, s = Math.sin(ph), c2 = Math.cos(ph); return { ...armsUpHold, legL: { r: [Math.max(0, s) * -1.15, 0, 0.06], o: [0.01, Math.max(0, s) * 0.14, Math.max(0, s) * 0.1] }, legR: { r: [Math.max(0, -s) * -1.15, 0, -0.06], o: [-0.01, Math.max(0, -s) * 0.14, Math.max(0, -s) * 0.1] }, head: { r: [0.06, c2 * 0.2, s * 0.05] }, root: { y: 0.05 + Math.abs(s) * 0.05, rz: s * 0.06, rx: 0.08 } }; };
// the slow waddle with a shark on your head (carrying disables running: game-true)
P.waddle = t => { const ph = t * 4.2, s = Math.sin(ph); return { ...armsUpHold, legL: { r: [Math.max(0, s) * -0.9, 0, 0.12], o: [0.02, Math.max(0, s) * 0.1, Math.max(0, s) * 0.12] }, legR: { r: [Math.max(0, -s) * -0.9, 0, -0.12], o: [-0.02, Math.max(0, -s) * 0.1, Math.max(0, -s) * 0.12] }, head: { r: [0.14, s * 0.1, -s * 0.08] }, root: { y: 0.02 + Math.abs(s) * 0.04, rz: s * 0.12, rx: 0.14 } }; };
// pressed flat to the wall, side-eye at the beams
P.wallPress = { legL: { r: [0.02, 0, 0.05] }, legR: { r: [-0.03, 0, -0.08], o: [-0.03, 0, -0.02] }, armL: { r: [0.1, 0, 0.24], o: [0.02, 0, -0.05] }, armR: { r: [0.14, 0, -0.26], o: [-0.02, 0, -0.05] }, head: { r: [0.04, 0.78, 0.05] }, root: { rx: -0.06, z: -0.06 } };
// the snatch: deep lunge, both hands onto the shark
P.snatch = { legL: { r: [-1.2, 0, 0.1], o: [0.02, 0.18, 0.34] }, legR: { r: [0.5, 0, -0.08], o: [-0.02, 0, -0.2] }, armL: fa('armL', [0.3, 0.95, 0.72], [0.45, 1.0, 0.3]), armR: fa('armR', [-0.26, 0.92, 0.62], [-0.45, 1.0, 0.24]), head: { r: [0.35, 0, 0] }, root: { y: -0.18, rx: 0.42, rz: -0.06 } };
// slamming the lock post button
P.slamLock = { legL: { r: [0.14, 0, 0.1], o: [0.03, 0, 0.08] }, legR: { r: [-0.5, 0, -0.1], o: [-0.04, 0.05, -0.18] }, armL: { r: [-0.2, 0, 0.1] }, armR: fa('armR', [-0.3, 1.15, 0.5], [-0.45, 1.25, 0.15]), head: { r: [0.22, -0.15, 0] }, root: { rx: 0.22, rz: -0.1 } };
// the baby billionaire: toddler plop on the cash mound, fists up
P.toddler = t => ({ legL: { r: [-1.35, 0.35, 0.3], o: [0.05, 0.1, 0.28] }, legR: { r: [-1.3, -0.4, -0.32], o: [-0.05, 0.1, 0.3] }, armL: { r: [-2.5 - Math.sin(t * 3.1) * 0.25, 0, 0.5], o: [0.08, 0.2, 0] }, armR: { r: [-2.45 + Math.sin(t * 3.1 + 1) * 0.25, 0, -0.5], o: [-0.08, 0.2, 0] }, head: { r: [-0.15 + Math.sin(t * 2.1) * 0.08, Math.sin(t * 1.7) * 0.2, 0.05] }, root: { y: -0.42, rx: -0.1, rz: Math.sin(t * 1.9) * 0.05 } });
// watching the rare one: lean in, hand shading the eyes
P.leanIn = { legL: { r: [0.12, 0, 0.06], o: [0.02, 0, 0.08] }, legR: { r: [-0.1, 0, -0.05] }, armL: { r: [-0.2, 0, 0.1] }, armR: fa('armR', [-0.2, 1.62, 0.3], [-0.4, 1.5, 0.1]), head: { r: [0.1, 0, 0] }, root: { rx: 0.16 } };
// Jaden smug behind his beams
P.smugGuard = { ...legsEasy, armL: { r: [-1.05, 0.5, 0.42], o: [0.1, -0.12, 0.22] }, armR: { r: [-1.12, -0.55, -0.38], o: [-0.1, -0.16, 0.24] }, head: { r: [-0.1, 0.25, 0.08] }, root: { rz: -0.05, rx: -0.05 } };
// the library subscribe pose (selfie_wave_v1), on the baby grandpa this video
P.selfie = { armL: { r: [-1.596, -0.38, -1.234], o: [0.129, -0.065, 0.136] }, armR: { r: [-2.315, -0.59, -0.426], o: [-0.422, 0.804, 0.559] }, legL: { r: [0.345, 0.019, 0.253], o: [0.092, 0.028, -0.05] }, legR: { r: [0.262, 0.056, -0.1], o: [-0.027, -0.046, -0.055] }, head: { r: [-0.307, -0.57, -0.078] }, root: { x: -0.204, y: 0.071, z: 0.178, rx: -0.268, ry: 0.014, rz: -0.212 } };
P.selfieWave = { ...P.selfie, armL: { r: [-1.1, -0.2, -0.9], o: [0.1, -0.02, 0.1] } };
// pointing down the belt (the hook: him presenting his town)
P.present = { ...legsEasy, armL: { r: [-0.2, 0, 0.12] }, armR: { r: [-1.5, -0.5, -0.3], o: [-0.12, 0.08, 0.18] }, head: { r: [0.02, -0.3, 0] }, root: { rz: -0.06 } };

export const POSE_SHEET = [
  ['01 The hook: presenting the belt', 'boy', 'present', 'happy', ''],
  ['02 Deadpan beside the pizza guy', 'boy', 'deadpan', 'bored', ''],
  ['03 Arms crossed at the lock', 'boy', 'armsCrossed', 'neutral', ''],
  ['04 Scooping cash', 'boy', 'scoopDown', 'happy', ''],
  ['05 Armful of cash', 'boy', 'scoopHug', 'happy', ''],
  ['06 The thief tiptoe (loot overhead)', 'm002', 'tiptoe', 'smug', ''],
  ['07 The waddle (shark on head)', 'boy', 'waddle', 'scared', ''],
  ['08 Pressed to Jaden\'s wall', 'boy', 'wallPress', 'nervous', ''],
  ['09 The snatch', 'boy', 'snatch', 'determined', ''],
  ['10 Slamming the lock', 'boy', 'slamLock', 'determined', ''],
  ['11 Baby billionaire on the pile', 'grandpaBaby', 'toddler', 'happy', ''],
  ['12 Leaning in at the rare one', 'f003', 'leanIn', 'surprised', ''],
  ['13 Jaden smug behind his beams', 'jayden', 'smugGuard', 'smug', ''],
  ['14 Subscribe selfie (library pose)', 'grandpaBaby', 'selfie', 'happy', ''],
];

// ---------------- anchors (lucky_me street) ----------------
const HA = { door: [3220.84, -231.39], walkZ: -233.1, lawn: [3226.5, -237.2], kerbZ: -241.4 };
const BELT = { x: 3221, z: -244.6, len: 38 };          // down the middle of Main Street
const PAD_BOY = [3227.2, -236.4];                      // his base pad on the lawn
const PAD_JAD = [3208.6, -236.4];                      // Jaden's pad
const PAD_NBR = [3236.8, -236.4];                      // the robbed neighbour's pad
const RARE_X = 3214.5;                                 // where the rare one gets bought

// ---------------- shots ----------------
const SH = [
  { t: 0.00, dur: 2.30, id: 'beltHero', who: 'boy', size: 'wide', angle: 'low', move: 'truckR', speed: 2.0 },
  { t: 2.30, dur: 2.30, id: 'buyPaid', who: 'f003', size: 'medium', angle: 'eye', move: 'push', speed: 1.1 },
  { t: 4.60, dur: 2.80, id: 'cashHome', who: 'boy', size: 'full', angle: 'eye', move: 'pan', speed: 1.8 },
  { t: 7.40, dur: 2.50, id: 'thief', who: 'm002', size: 'medium', angle: 'low', move: 'truckL', speed: 1.0 },
  { t: 9.90, dur: 2.45, id: 'lock', who: 'boy', size: 'close', angle: 'eye', move: 'pull', speed: 1.6 },
  { t: 12.35, dur: 3.30, id: 'grandpa', who: 'grandpaBaby', size: 'medium', angle: 'low', move: 'push', speed: 0.8 },
  { t: 15.65, dur: 2.95, id: 'noobini', who: 'boy', size: 'full', angle: 'eye', move: 'truckR', speed: 0.9 },
  { t: 18.60, dur: 2.15, id: 'rare', who: 'jayden', size: 'wide', angle: 'low', move: 'push', speed: 2.4 },
  { t: 20.75, dur: 1.85, id: 'price', who: 'jayden', size: 'close', angle: 'eye', move: 'truckL', speed: 1.3 },
  { t: 22.60, dur: 1.75, id: 'jadenBuy', who: 'jayden', size: 'medium', angle: 'eye', move: 'pan', speed: 2.2 },
  { t: 24.35, dur: 2.10, id: 'wait', who: 'boy', size: 'close', angle: 'low', move: 'push', speed: 0.9 },
  { t: 26.45, dur: 1.30, id: 'grab', who: 'boy', size: 'medium', angle: 'eye', move: 'punch', speed: 2.6 },
  { t: 27.75, dur: 1.70, id: 'waddle', who: 'boy', size: 'full', angle: 'low', move: 'truckR', speed: 1.4 },
  { t: 29.45, dur: 2.15, id: 'homeSlam', who: 'boy', size: 'medium', angle: 'eye', move: 'push', speed: 1.9 },
  { t: 31.60, dur: 1.80, id: 'window', who: 'boy', size: 'close', angle: 'eye', move: 'pull', speed: 1.0 },
  { t: 33.40, dur: 0.95, id: 'timer', who: 'boy', size: 'wide', angle: 'low', move: 'push', speed: 2.3 },
  { t: 34.35, dur: 2.05, id: 'subscribe', who: 'grandpaBaby', size: 'close', angle: 'high', move: 'hold', speed: 0.7 },
];

export async function build({ scene, W: w, H: h, opts = {} }) {
  // ---------- the town ----------
  const T = await buildTown(scene, { interiors: false });
  T.root.position.x += 3000; T.root.position.y += .45; scene.updateMatrixWorld(true);
  const rcg = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0), PADROOTS = [];
  const ground = (x, z) => {   // town + base-pad slabs (no cache: pad tops matter and calls are cheap at our counts)
    rcg.set(new THREE.Vector3(x, 2.4, z), DOWN); rcg.far = 3.4;
    const hits = rcg.intersectObjects([T.root, ...PADROOTS], true).filter(q => q.object.isMesh && q.object.visible && !q.object.userData.noground && !q.object.userData.nopad);
    if (!hits.length) return 0;
    const lo = Math.min(...hits.map(q => q.point.y));                        // tree canopies hang over lawns: the floor is the
    return Math.max(...hits.filter(q => q.point.y < lo + .35).map(q => q.point.y)); };   // highest surface within .35 of the lowest hit

  // ---------- the belt + pads + cash ----------
  const beltY = ground(BELT.x, BELT.z);
  const belt = beltRun({ len: BELT.len }); belt.root.position.set(BELT.x, beltY, BELT.z); scene.add(belt.root);
  const padBoy = basePad(); padBoy.root.position.set(PAD_BOY[0], ground(...PAD_BOY), PAD_BOY[1]); scene.add(padBoy.root); PADROOTS.push(padBoy.root);
  const padJad = basePad(); padJad.root.position.set(PAD_JAD[0], ground(...PAD_JAD), PAD_JAD[1]); scene.add(padJad.root); PADROOTS.push(padJad.root);
  const padNbr = basePad(); padNbr.root.position.set(PAD_NBR[0], ground(...PAD_NBR), PAD_NBR[1]); scene.add(padNbr.root); PADROOTS.push(padNbr.root);
  const boyCash = cashPile({ w: 2.0, h: 1.15, seed: 3 }); boyCash.position.set(3229.2, ground(...PAD_BOY) + padBoy.padY, -238.5); scene.add(boyCash);
  const babyCash = cashPile({ w: 2.6, h: 1.5, seed: 8 }); babyCash.position.set(3233.0, ground(3233.0, -236.8), -236.8); scene.add(babyCash);

  // ---------- the brainrot models (real Creator Store meshes, real textures) ----------
  const mNoob = await loadRbx(88328373857493, { scale: .78 });     // Noobini Pizzanini (his $1/s guy)
  mNoob.scale.multiplyScalar(.62);   // pet-sized next to an R6 (checked in stills: full size towered over the boy)
  const mSahur = await loadRbx(138151705692565, { scale: .5 });   // Tung Tung Sahur (belt rider)
  const mBomb = await loadRbx(91327024837680, { scale: .12 });     // Bombardiro (belt rider)
  const mRare = await loadRbx(111854862176457, { scale: .22 });    // Tralalero Tralala = THE RAREST ONE EVER
  const mNoob2 = mNoob.clone(true), mSahur2 = mSahur.clone(true);
  for (const m of [mNoob, mSahur, mBomb, mRare, mNoob2, mSahur2]) scene.add(m);
  // tags
  const tagN = riderTag('Noobini Pizzanini', 'Common  $1/s  $25'); const tagS = riderTag('Tung Tung Sahur', 'Epic  $85/s  $12K');
  const tagB = riderTag('Bombardiro', 'Legendary  $4K/s  $1.2M'); const tagR = riderTag('???', 'SECRET  $???/s', { color: '#ffd34d' });
  for (const s of [tagN, tagS, tagB, tagR]) scene.add(s);

  // belt riders: loop along the belt at belt speed; the rare one rides once at 18.4-23.2 and stops at RARE_X for the buy
  const surf = beltY + belt.surfY;
  const riders = [
    { m: mSahur2, tag: tagS, x0: 3216.2, hgt: 1.62, held: 3.1 },
    { m: mBomb, tag: tagB, x0 : 3232, hgt: .78 },
    { m: mNoob2, tag: tagN, x0: 3230, hgt: 1.55 },
  ];
  const props = t => {
    belt.update(t);
    for (const r of riders) {
      if (r.held && t >= r.held) {   // bought: it sits in the buyer's arms while she's on screen
        const on = t < 22.6; r.m.visible = on; r.tag.visible = false;
        if (on) { const hd = headOf('f003'); r.m.position.set(hd.x, hd.y - .72, hd.z - .5); r.m.rotation.y = 0; }
        continue;
      }
      let x = 3204 + ((r.x0 - 3204 + t * belt.speed * 2.2) % (BELT.len - 2));
      if (r.held) x = Math.min(3216.2 + t * belt.speed * 2.2, 3222.6);   // the sahur rides up to her and stops
      r.m.position.set(x, surf + Math.sin(t * 7 + r.x0) * .012, BELT.z); r.m.rotation.y = -N / 2;
      r.m.visible = t < 22.6 || t >= 34.3 ? true : t < 24.3;   // clear the belt for the chase beats
      r.tag.visible = r.m.visible && t < 2.3;
      r.tag.position.set(x, surf + r.hgt + .45, BELT.z);
    }
    // the rare one: rides in 18.3 -> stops at RARE_X -> Jaden carries it 22.9-24.1 -> boy carries 26.9-31.0 -> on his pad
    const RR = mRare; RR.rotation.y = -N / 2;
    if (t < 18.3) { RR.visible = false; tagR.visible = false; }
    else if (t < 22.9) { RR.visible = true; const x = Math.min(RARE_X, 3209 + (t - 18.3) * 2.2); RR.position.set(x, surf + Math.sin(t * 6) * .015, BELT.z); tagR.visible = t < 20.75; tagR.position.set(x, surf + 1.35, BELT.z); }   // the 2D price spin takes over at the price shot
    else if (t < 24.1) { tagR.visible = false; const k = sm((t - 22.9) / 1.2); const hd = headOf('jayden'); RR.position.set(hd.x, hd.y + .55, hd.z); RR.visible = true; }
    else if (t < 26.9) { RR.visible = true; RR.position.set(PAD_JAD[0] - .15, ground(...PAD_JAD) + padJad.padY + .34, PAD_JAD[1] - .75); }
    else if (t < 31.0) { const hd = headOf('boy'); RR.position.set(hd.x, hd.y + .5, hd.z); RR.visible = true; }
    else { RR.visible = true; RR.position.set(PAD_BOY[0] + .55, ground(...PAD_BOY) + padBoy.padY + .32, PAD_BOY[1] - .4); }
    // locks: boy's beams on 9.9-12.35 (the lock gag) and from the slam 30.9; Jaden's 23.9 -> 26.44
    padBoy.setLocked((t >= 9.9 && t < 12.35) || t >= 30.9); padBoy.pulse(t);
    padJad.setLocked(t >= 23.9 && t < 26.44); padJad.pulse(t);
    padNbr.setLocked(false);
    // the thief's loot (noobini clone rides overhead during the tiptoe)
    if (t >= 7.4 && t < 9.9) { const hd = headOf('m002'); mNoob.position.set(hd.x, hd.y + .22, hd.z); mNoob.rotation.y = N; mNoob.visible = true; }
    else if (t >= 15.4 && t < 18.7) { mNoob.visible = true; mNoob.position.set(3225.9, ground(...PAD_BOY) + padBoy.padY, -235.2); mNoob.rotation.y = N * .75; }
    else mNoob.visible = t < 2.4 ? false : false;
  };

  // ---------- light ----------
  const LOOK = dayLook(scene, { sunAz: 160, sunEl: 52, sun: 4.0, fill: .62 });
  const post = LOOK.post;

  // ---------- cast ----------
  const F = await J('topics/brainrot_belt/voice/flap.json'), flap = flapTrack(F, 0);
  const S = stage(scene, { POSES: P, ground, flap });
  const A = {}, mk = async (n, key, o = {}) => (A[n] = await S.actor(key, o));
  { const seen = new Set(); scene.traverse(o => { if (!o.isMesh || !o.material || !o.material.color || o.material.map || seen.has(o.material)) return;
    seen.add(o.material); const c = o.material.color, l = .299 * c.r + .587 * c.g + .114 * c.b; if (l > .86) c.multiplyScalar(.84); }); }
  await mk('boy', 'boy');
  await mk('jayden', 'jayden', { emo: 'smug' });
  await mk('grandpaBaby', 'grandpaBaby', { emo: 'happy' }); A.grandpaBaby.a.root.scale.setScalar(.55); A.grandpaBaby.noClamp = true;
  await mk('m002', 'm002', { emo: 'smug' }); await mk('f003', 'f003', { emo: 'happy' });
  for (const k of ['m026', 'f001', 'f007', 'm027', 'f002', 'm001']) await mk(k, k, { emo: 'neutral' });
  await mk('mailman', 'mailman_skates', { emo: 'happy' });
  const headOf = n => { const v = new THREE.Vector3(); A[n].a.rig.parts.head.getWorldPosition(v); return v; };

  // ---------- staging ----------
  // s1 hook: the boy walks in along the belt presenting it; riders pass with tags
  A.boy.key(-1, { pose: 'relaxed', at: [3216.6, -241.0], ry: N - .35 });
  A.boy.run(0.0, [[3216.6, -241.0], [3218.4, -242.1]], { step: .6, T: .42 });
  A.boy.key(1.0, { pose: 'present', ry: N - .5, dur: .4, ease: 'io' }).key(2.1, { pose: 'relaxed', dur: .3 });
  A.boy.face(-1, 'happy'); A.boy.talk(0, 32.74);
  // s2 buy: f003 lifts the sahur off the belt; +$85/s pops
  A.f003.show(0, 22.6);
  A.f003.key(-1, { pose: 'leanIn', at: [3222.6, -242.7], ry: N });
  A.f003.key(2.5, { pose: 'scoopDown', ry: N, dur: .35, ease: 'io' }).key(3.3, { pose: 'scoopHug', dur: .4, ease: 'back' }).key(4.2, { pose: 'relaxed', dur: .4 });
  // s3 cash home: boy sprints to his pad, scoops off the mound, sprints back toward the belt
  A.boy.run(4.7, [[3218.4, -242.1], [3223.0, -240.2], [3228.2, -237.6]], { step: .95, T: .24, arm: .75 });
  A.boy.key(7.05, { pose: 'scoopDown', at: [3228.4, -237.8], ry: N - .85, dur: .3, ease: 'io' });
  // s4 thief: m002 tiptoes away from the neighbour pad, noobini overhead; owner f001 asleep in a chair? kept simple: pad empty
  A.m002.show(0, 9.9);
  A.m002.key(-1, { pose: t => P.tiptoe(t), at: [PAD_NBR[0] - 1.2, PAD_NBR[1] + 1.1], ry: -N * .62 });
  A.m002.key(7.4, { at: [PAD_NBR[0] - 1.2, PAD_NBR[1] + 1.1], dur: .01 });
  A.m002.run && null; // (tiptoe is the pose anim; he drifts with keys)
  A.m002.key(7.45, { pose: t => P.tiptoe(t), at: [PAD_NBR[0] - 1.2, PAD_NBR[1] + 3.4], ry: -N * .2, dur: 2.3, glide: 2.3 });
  A.m002.face(-1, 'smug');
  // s5 lock: boy arms crossed on his pad behind the beams
  A.boy.key(9.95, { pose: 'armsCrossed', at: [3227.2, -236.3], ry: N + .3, dur: .4, glide: .4 });
  A.boy.face(9.9, 'neutral');
  // s6 grandpa: the baby on his own cash mountain, crowd kid walks past with a stroller? kept: mailman cameo skates past behind
  A.grandpaBaby.show(12.34, 15.65); A.grandpaBaby.key(-1, { pose: t => P.toddler(t), at: [3233.0, -236.4], ry: N - .4, y: 1.5 });
  A.grandpaBaby.face(12, 'happy');
  // s7 noobini: boy deadpan beside his drooping pizza guy on the pad
  A.boy.key(15.3, { pose: 'deadpan', at: [3226.9, -236.3], ry: -N / 2 + .5, dur: .4, glide: .4 });
  A.boy.face(15.4, 'bored');
  // s8 rare: everyone turns; crowd lines the belt
  const CROWD = [['m026', 3215.2, -242.0, .3], ['f001', 3220.6, -246.9, N - .2], ['f007', 3219.6, -242.4, .35], ['m027', 3224.8, -246.6, N + .25], ['f002', 3216.2, -246.5, N - .35], ['m001', 3226.6, -242.3, .15]];
  for (const [k, x, z, ry] of CROWD) { A[k].show(18.59, 24.35); A[k].key(-1, { pose: 'relaxed', at: [x, z], ry }); A[k].key(18.65 + Math.random() * .3, { pose: 'leanIn', dur: .45, ease: 'io' }); A[k].face(18.6, 'surprised'); }
  A.boy.key(18.7, { pose: 'leanIn', ry: N + .6, dur: .35, ease: 'io' });
  A.boy.face(18.6, 'surprised');
  A.mailman.show(18.59, 20.749); A.mailman.key(-1, { pose: 'relaxed', at: [3236, -247.6], ry: -N / 2 });
  A.mailman.key(18.59, { at: [3236, -247.6], dur: .01 }).key(20.65, { at: [3210, -247.6], dur: 1.8, glide: 1.8 });   // skates past behind, never explained
  // s10 jaden buys + locks
  A.jayden.show(22.6, DUR);
  A.jayden.key(-1, { pose: 'relaxed', at: [3212.6, -242.9], ry: N - .3 });
  A.jayden.key(22.6, { pose: 'snatch', ry: N, dur: .3, ease: 'io' });
  A.jayden.run(23.05, [[3212.6, -242.9], [3209.4, -238.9], [PAD_JAD[0] + .8, PAD_JAD[1] + 1.2]], { step: .85, T: .28, arm: .6 });
  A.jayden.key(23.85, { pose: 'slamLock', ry: N + .4, dur: .22, style: 'snap' }).key(24.3, { pose: 'smugGuard', dur: .4 });
  A.jayden.face(22.5, 'determined').face(24.3, 'smug');
  // s11 wait: boy pressed to Jaden's pad post
  A.boy.key(24.34, { pose: 'wallPress', at: [3212.0, -238.2], ry: N - .35, dur: .3 });   // repositions ON the cut (popcheck)
  A.boy.face(24.2, 'nervous');
  // s12 grab: beams die, boy darts in, snatch
  A.boy.key(26.5, { pose: 'snatch', at: [3209.9, -236.2], ry: -N / 2 - .4, y: .07, dur: .3, glide: .3, ease: 'io' });
  A.boy.face(26.5, 'determined');
  // s13 waddle: slow carry toward home, Jaden bursts after him
  A.boy.key(27.75, { pose: t => P.waddle(t), at: [3212.6, -237.8], ry: N / 2 + .9, y: .05, dur: .35, glide: .35 });
  A.boy.key(28.1, { pose: t => P.waddle(t), at: [3217.5, -240.6], ry: N / 2 + .6, dur: 1.5, glide: 1.5 });
  A.boy.key(29.6, { pose: t => P.waddle(t), at: [3223.8, -238.4], ry: N / 2 + .4, dur: .7, glide: .7 });
  A.jayden.key(26.7, { pose: 'relaxed', dur: .25 });
  A.jayden.run(27.8, [[PAD_JAD[0] + .8, PAD_JAD[1] + 1.2], [3211.6, -236.2], [3215.6, -239.2]], { step: .9, T: .28, arm: .75, lift: .07 });
  A.jayden.key(29.85, { pose: 'relaxed', at: [3215.6, -239.2], ry: N / 2 + .5, dur: .3 });
  A.jayden.face(26.6, 'furious');
  // s14 home + slam
  A.boy.key(30.4, { pose: 'slamLock', at: [PAD_BOY[0] - .9, PAD_BOY[1] + .9], ry: N - .2, dur: .25, style: 'snap', glide: .3 });
  A.boy.key(31.1, { pose: 'armsCrossed', dur: .4 });
  A.boy.face(30.3, 'determined').face(31.3, 'happy');
  // s15 window/reveal: the WHOLE street at his beams; Jaden front and center
  const MOB = [['m026', 3223.0, -237.3, N / 2 - .3], ['f001', 3224.3, -234.3, N / 2 + .4], ['f007', 3223.2, -235.2, N / 2], ['m027', 3224.0, -238.6, N / 2 - .6], ['f002', 3222.4, -234.4, N / 2 + .2], ['m001', 3222.2, -238.3, N / 2 - .2], ['m002', 3221.8, -236.5, N / 2]];
  for (const [k, x, z, ry] of MOB) { A[k].show(31.6, DUR); A[k].key(31.6, { pose: 'relaxed', at: [x, z], ry, dur: .01 }); A[k].face(31.6, 'neutral'); }
  A.jayden.key(31.6, { pose: 'armsCrossed', at: [3224.3, -236.4], ry: N / 2, dur: .01 });
  A.jayden.face(31.6, 'furious');
  A.boy.key(31.9, { pose: 'wallPress', ry: -N / 2 + .3, dur: .35, ease: 'io' });   // he side-eyes them through the beams
  A.boy.face(32.2, 'scared');
  // s17 subscribe: baby grandpa, selfie pose, on his cash pile
  A.grandpaBaby.show(34.34, DUR);
  A.grandpaBaby.key(34.34, { pose: 'selfie', at: [3233.3, -235.7], ry: N * .9, y: 1.3, dur: .01 })
    .key(35.3, { pose: 'selfieWave', dur: .3, ease: 'io' }).key(35.9, { pose: 'selfie', dur: .3 });
  A.grandpaBaby.talk(34.45, 36.3);
  // listeners never freeze: small idle is in the engine; add eye darts on the mob
  for (const [k] of MOB) A[k].face(32.6 + Math.random(), 'neutral');

  // ---------- 2D layer ----------
  const cam = new THREE.PerspectiveCamera(34, w / h, .15, 400);
  const scr = p => { const v = p.clone().project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2, v.z]; };
  const MONT = 'Montserrat, Arial Black, sans-serif';
  const popIn = k => k < .25 ? 1.9 - 3.4 * k : 1 + .05 * Math.sin(k * 9);
  const txt = (c, W2, H2, x, y, str, px, col, k = 1, rot = 0) => { c.save(); c.translate(x * W2, y * H2); c.rotate(rot); c.scale(k, k);
    c.font = `900 ${Math.round(px * W2 / 540)}px ${MONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 10 * W2 / 540; c.strokeStyle = '#14161c'; c.strokeText(str, 0, 0); c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); };
  const paint2d = t => {
    const items = [];
    // +$ pays: over the buyer's new sahur (paid every second)
    if (t >= 3.3 && t < 4.6) { const q = scr(headOf('f003')); if (q[2] < 1) { const k = (t % 1); items.push(c => txt(c.ctx, c.W, c.H, q[0], q[1] - .12 - k * .05, '+$85', 52, '#9ef58f', popIn(k))); } }
    // the 60 s lock countdown over his pad
    if (t >= 10.3 && t < 12.35) { const n = 60 - Math.floor(t - 10.3); const q = scr(new THREE.Vector3(PAD_BOY[0], ground(...PAD_BOY) + 3.0, PAD_BOY[1])); if (q[2] < 1) items.push(c => { txt(c.ctx, c.W, c.H, q[0], q[1], String(n), 92, n > 59 ? '#ffffff' : '#ff5555', popIn((t - 10.3) % 1)); txt(c.ctx, c.W, c.H, q[0], q[1] + .055, 'LOCK', 30, '#ffffff'); }); }
    // the billion tag over the baby
    if (t >= 13.7 && t < 15.65) { const q = scr(headOf('grandpaBaby')); if (q[2] < 1) items.push(c => txt(c.ctx, c.W, c.H, q[0], q[1] - .13, '$1,000,000,000', 46, '#ffd34d', popIn(cl((t - 13.7) / .3)), -.04)); }
    // +$1 ticks on the pizza guy
    if (t >= 17.2 && t < 18.6) { const k = (t - 17.2) % .9; const q = scr(new THREE.Vector3(3225.9, ground(...PAD_BOY) + 1.5, -235.2)); if (q[2] < 1 && k < .7) items.push(c => txt(c.ctx, c.W, c.H, q[0], q[1] - k * .06, '+$1', 44, '#9ef58f', popIn(k))); }
    // the price spinning up as heads turn
    if (t >= 20.75 && t < 22.6) { const steps = [1.2, 4.7, 18, 44]; const i = Math.min(3, Math.floor((t - 20.75) / .45)); const q = scr(new THREE.Vector3(RARE_X, surf + 1.8, BELT.z)); if (q[2] < 1) items.push(c => txt(c.ctx, c.W, c.H, q[0], q[1], '$' + steps[i] + 'M', 64, '#ffd34d', popIn(((t - 20.75) / .45) % 1))); }
    // 3..2..1 at Jaden's lock
    if (t >= 25.3 && t < 26.45) { const n = t < 25.66 ? 3 : t < 26.02 ? 2 : 1; const k = (t - (n === 3 ? 25.3 : n === 2 ? 25.66 : 26.02)) / .36; items.push(c => txt(c.ctx, c.W, c.H, .5, .22, String(n), 150, '#ffffff', popIn(cl(k)))); }
    // RICH counter after the slam
    if (t >= 31.0 && t < 32.3) { const v = Math.min(44, (t - 31.0) * 90).toFixed(1); items.push(c => txt(c.ctx, c.W, c.H, .5, .16, '$' + v + 'M', 84, '#9ef58f', 1, -.03)); }
    // the final 59 s timer (the cliffhanger, SHOWN)
    if (t >= 33.4 && t < 34.35) { const n = t < 33.9 ? 59 : 58; items.push(c => { txt(c.ctx, c.W, c.H, .5, .3, String(n), 170, '#ff5555', popIn((t - 33.4) % .5 * 2)); txt(c.ctx, c.W, c.H, .5, .39, 'SECONDS LEFT', 34, '#ffffff'); }); }
    if (!items.length) return null;
    return (ctx, W2, H2) => { for (const it of items) it({ ctx, W: W2, H: H2 }); };
  };

  // ---------- cameras ----------
  const front = (a2, { d = 1.6, side = .35, h: hh = 0, lh = -.1, fov = 36 } = {}) => { const hd = headOf2(a2), ry = A[a2].a.root.rotation.y, an = ry + side;
    return { p: [hd.x + Math.sin(an) * d, hd.y + hh, hd.z + Math.cos(an) * d], l: [hd.x, hd.y + lh, hd.z], fov }; };
  const headOf2 = n => headOf(n);
  const CAM = {
    beltHero: u => { const bx = 3216.6 + u * 2.0; return { p: [bx + 2.6, 1.95, -249.2], l: [bx - .2, 1.1, -242.2], fov: 46 }; },
    buyPaid: u => { const hd = headOf('f003'); return { p: [hd.x - lerp(3.1, 2.6, sm(u)), hd.y + .45, hd.z - 2.6], l: [hd.x, hd.y - .45, hd.z - .3], fov: 38 }; },
    cashHome: u => { const hd = headOf('boy'); return { p: [3227.0, 2.25, -234.4 + u * .3], l: [hd.x, hd.y - .3, hd.z], fov: 44 }; },
    thief: u => { const hd = headOf('m002'); return { p: [hd.x - 3.1 - u * .6, hd.y + .5, hd.z + 2.7], l: [hd.x, hd.y + .4, hd.z], fov: 40 }; },
    lock: u => { const hd = headOf('boy'); return { p: [hd.x - lerp(1.0, 1.4, sm(u)), hd.y + .08, hd.z - lerp(.9, 1.25, sm(u))], l: [hd.x, hd.y - .12, hd.z], fov: 40 }; },
    grandpa: u => { const hd = headOf('grandpaBaby'); return { p: [hd.x - .9, hd.y + .25, hd.z - lerp(2.9, 2.3, sm(u))], l: [hd.x, hd.y - .1, hd.z], fov: 38 }; },
    noobini: u => ({ p: [3223.6 + u * .4, 1.5, -237.9], l: [3226.4, 1.05, -235.8], fov: 44 }),
    rare: u => { const sx = Math.min(RARE_X, 3209 + (18.6 + u * 2.15 - 18.3) * 2.2); return { p: [sx - 2.4, surf + .5, BELT.z - lerp(3.1, 2.5, sm(u))], l: [sx + .4, surf + .55, BELT.z], fov: 42 }; },
    price: u => ({ p: [RARE_X + 2.2 - u * .9, surf + 1.1, BELT.z - 2.1], l: [RARE_X - .2, surf + .7, BELT.z], fov: 38 }),
    jadenBuy: u => { const hd = headOf('jayden'); return { p: [hd.x + 1.8 - u * .5, hd.y + .3, hd.z - 1.9], l: [hd.x, hd.y - .15, hd.z], fov: 42 }; },
    wait: u => { const hd = headOf('boy'); return { p: [hd.x - .5, hd.y + .05, hd.z - lerp(2.1, 1.7, sm(u))], l: [hd.x, hd.y - .02, hd.z + .6], fov: 40 }; },
    grab: u => { const hd = headOf('boy'); return { p: [hd.x - 1.9 - u * .3, 1.35, hd.z - 2.3], l: [hd.x + .2, hd.y - .35, hd.z], fov: 40 }; },
    waddle: u => { const hd = headOf('boy'); return { p: [hd.x - 1.8 + u * 1.8, .85, hd.z - 4.2], l: [hd.x - .7, hd.y + .1, hd.z], fov: 46 }; },
    homeSlam: u => { const hd = headOf('boy'); return { p: [hd.x + lerp(2.6, 2.0, sm(u)), 1.5, hd.z - 2.1], l: [hd.x, hd.y - .15, hd.z], fov: 40 }; },
    window: u => { const hd = headOf('boy'); return { p: [3228.3, hd.y + .25, -235.0 - u * .3], l: [3224.6, 1.4, -236.6], fov: 46 }; },
    timer: u => ({ p: [3221.6 + u * .5, 1.7, -240.9], l: [3226.4, 1.35, -236.2], fov: 46 }),
    subscribe: u => { const hd = headOf('grandpaBaby'); const b = Math.sin((34.35 + u * 2) * 1.3) * .015; return { p: [hd.x - .12 + b, hd.y + .62 - u * .05, hd.z - .55], l: [hd.x + .05, hd.y - .2 + b, hd.z + .12], fov: 60 }; },
  };

  // ---------- update ----------
  let update = t => {
    const s = SH.slice().reverse().find(q => t >= q.t) || SH[0], u = cl((t - s.t) / s.dur);
    S.update(t); props(t);
    const faceAz = 160;
    LOOK.setSun && LOOK.setSun(faceAz, 52, { intensity: 4.0 });
    post.exposure = 1.36; post.saturation = 1.34;
    const o = globalThis.VIEW || opts;
    if (o.camP) { cam.position.set(...o.camP); cam.lookAt(...(o.camL || [0, 1, 0])); cam.fov = o.fov || 34; }
    else { const C2 = CAM[s.id](sm(u) * .3 + u * .7), hh2 = (f, q) => Math.sin(t * f + q) * .012 + Math.sin(t * f * 2.7 + q * 3) * .006;
      cam.position.set(C2.p[0] + hh2(1.3, 1), C2.p[1] + hh2(1.1, 2), C2.p[2] + hh2(1.2, 3)); cam.fov = C2.fov; cam.lookAt(C2.l[0] + hh2(1.5, 4), C2.l[1] + hh2(1.4, 5), C2.l[2] + hh2(1.6, 6));
      post.focus = cam.position.distanceTo(new THREE.Vector3(...C2.l)); }
    cam.updateProjectionMatrix(); LOOK.sky && LOOK.sky.position.copy(cam.position);
    const who = A[s.who]; if (who) LOOK.follow(cam, who.a.root.position);
    return true;
  };
  update(0);
  return { camera: cam, sun: LOOK.sun, post, update, paint2d, dbg: { A, CAM, cam, belt, padBoy, padJad, ground, town: T.root } };
}
export { SH, SH as SHOTS };
