// TOWN BOARD ("In this town, skip subscribing to the last video you watched, and your search history goes up
// on the town board"). Approved 2026-11-30 (v2 draft + the v1 "That's you" ending + the Uncle Joe handshake
// final frame). One location: dusk Sunday crowd on House A's lawn, the LED board glowing, lawn chairs, popcorn
// energy. Lore: Mrs. Pam (and her pink car parked behind), Uncle Joe (nobody shook his hand since 1995), the
// mayor. Ending: "That's you. The button's right there." point at the lens -> the boy shakes Uncle Joe's hand.
import * as THREE from 'three';
import { stage } from '../engine/act.js';
import { buildTown } from '../engine/sets/town.js';
import { townBoard, lawnChair, handPhone } from '../engine/sets/town_board_set.js';
import { loadRbx } from '../engine/rbxmodel.js';
import { dayLook } from '../engine/look.js';
import { limbTo } from '../engine/r6pose.js';
import { flapTrack } from '../engine/lipsync.js';

const J = async p => (await fetch(new URL(p, document.baseURI))).json();
export const DUR = 30.0;   // voice ends 27.4; then the handshake final frame (shown, not said), cut mid-shake
const lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
const fa = (part, hand, elbow, root = {}) => limbTo(part, root, hand, elbow);
const N = Math.PI;

// ---------------- poses ----------------
const SITY = -.45;   // hips onto a .43 lawn-chair seat
const sitLegs = { legL: { r: [-0.32, 0, 0.1], o: [0.02, 0.02, 0.3] }, legR: { r: [-0.25, 0, -0.12], o: [-0.02, 0.02, 0.26] } };
const P = {
  relaxed: { legL: { r: [0.04, 0, 0.03] }, legR: { r: [-0.06, 0, -0.05], o: [-0.02, 0.01, -0.03] }, armL: { r: [-0.14, 0, 0.0] }, armR: { r: [0.1, 0, 0.01] }, head: { r: [0.04, 0.12, 0.02] }, root: { x: 0.03, rz: 0.03 } },
};
P.sit = { ...sitLegs, armL: { r: [-0.5, 0.15, 0.1], o: [0.02, 0, 0.12] }, armR: { r: [-0.55, -0.1, -0.08], o: [-0.02, 0, 0.13] }, head: { r: [-0.14, 0, 0.02] }, root: { y: SITY, rx: -0.06 } };
P.sitWatch = { ...P.sit, head: { r: [-0.3, 0.05, 0] } };
// Timmy: shrinks, both hands over his face
P.sitCover = { ...sitLegs, armL: fa('armL', [0.16, 1.28, 0.3], [0.3, 1.05, 0.28]), armR: fa('armR', [-0.16, 1.3, 0.3], [-0.3, 1.07, 0.28]), head: { r: [0.42, 0, 0.06] }, root: { y: SITY, rx: 0.16, rz: 0.05, z: 0.06 } };
// Mrs. Pam sunk low, arms crossed tight, hat-brim stare
P.sitSunk = { ...sitLegs, legL: { r: [-0.5, 0, 0.1], o: [0.02, 0.06, 0.4] }, legR: { r: [-0.44, 0, -0.12], o: [-0.02, 0.06, 0.37] }, armL: { r: [-1.05, 0.5, 0.42], o: [0.1, -0.12, 0.22] }, armR: { r: [-1.12, -0.55, -0.38], o: [-0.1, -0.16, 0.24] }, head: { r: [0.08, 0, -0.04] }, root: { y: SITY - 0.1, rx: 0.22 } };
// the boy smug in his chair, phone up in the left hand, right thumb jabbing it
P.sitPhone = { ...sitLegs, armL: fa('armL', [0.26, 1.2, 0.42], [0.4, 0.95, 0.3]), armR: fa('armR', [-0.1, 1.05, 0.38], [-0.38, 0.9, 0.26]), head: { r: [0.26, -0.08, 0.03] }, root: { y: SITY, rx: 0.12, z: 0.12, rz: -0.04 } };
// standing, phone held up at chest, face lit (the night it died)
P.phoneStand = { legL: { r: [0.03, 0, 0.05] }, legR: { r: [-0.05, 0, -0.07] }, armL: fa('armL', [0.18, 1.12, 0.42], [0.34, 0.95, 0.3]), armR: { r: [0.1, 0, -0.03] }, head: { r: [0.38, 0.1, 0] }, root: { rx: 0.1 } };
P.phoneShake = { ...P.phoneStand, armL: fa('armL', [0.2, 1.2, 0.4], [0.36, 1.0, 0.28]), armR: fa('armR', [-0.08, 1.12, 0.4], [-0.3, 0.95, 0.28]), head: { r: [0.46, 0.06, 0.08] }, root: { rx: 0.16 } };
// frozen stand, shoulders up (his name on the board)
P.frozen = { legL: { r: [0.02, 0, 0.04] }, legR: { r: [-0.03, 0, -0.05] }, armL: { r: [0.06, 0, 0.3], o: [0.02, 0.04, 0] }, armR: { r: [0.05, 0, -0.32], o: [-0.02, 0.04, 0] }, head: { r: [-0.2, 0, 0] }, root: { rx: -0.05, y: 0.01 } };
// booing: on their feet, both fists cupped at the mouth / thrown down
P.boo = t => { const s = Math.sin(t * 7); return { legL: { r: [0.06, 0, 0.1] }, legR: { r: [-0.08, 0, -0.12], o: [-0.03, 0, -0.04] }, armL: fa('armL', [0.2, 1.5 + s * 0.04, 0.32], [0.36, 1.25, 0.26]), armR: fa('armR', [-0.2, 1.48 - s * 0.04, 0.34], [-0.36, 1.23, 0.26]), head: { r: [-0.1 + s * 0.04, 0, 0.03] }, root: { rx: 0.12, rz: s * 0.03 } }; };
// pointing straight into the lens
P.pointLens = { legL: { r: [0.04, 0, 0.08], o: [0.02, 0, 0.04] }, legR: { r: [-0.3, 0, -0.08], o: [-0.03, 0.02, -0.1] }, armL: { r: [-0.2, 0, 0.1] }, armR: fa('armR', [-0.12, 1.5, 0.95], [-0.3, 1.45, 0.4]), head: { r: [-0.05, 0, 0.02] }, root: { rx: 0.08, rz: -0.05 } };
P.pointDown = { ...P.pointLens, armR: fa('armR', [-0.1, 1.0, 0.85], [-0.28, 1.25, 0.4]), head: { r: [0.18, 0, 0.02] } };
// the handshake pair (built to face each other 1.05 m apart along x)
P.shakeR = { legL: { r: [0.05, 0, 0.06] }, legR: { r: [-0.35, 0, -0.06], o: [-0.02, 0.02, -0.12] }, armL: { r: [-0.2, 0, 0.08] }, armR: fa('armR', [-0.12, 1.08, 0.40], [-0.3, 1.12, 0.2]), head: { r: [0.1, 0, 0.02] }, root: { rx: 0.1 } };
// Uncle Joe: hunched hopeful, hand out; then the shake, head thrown back happy
P.joeSit = { ...sitLegs, armL: { r: [-0.4, 0.1, 0.1], o: [0, 0, 0.1] }, armR: { r: [-0.42, -0.08, -0.1], o: [0, 0, 0.1] }, head: { r: [0.35, 0, -0.06] }, root: { y: SITY, rx: 0.22, rz: -0.04 } };
P.shakeL = { legL: { r: [0.35, 0, 0.06], o: [0.02, 0.02, 0.12] }, legR: { r: [-0.05, 0, -0.06] }, armL: { r: [-0.2, 0, 0.08] }, armR: fa('armR', [-0.12, 1.08, 0.40], [-0.3, 1.12, 0.2]), head: { r: [-0.15, 0.1, 0.08] }, root: { rx: 0.08 } };
// mayor by the board, arms crossed, chin up
P.mayorStand = { legL: { r: [0.02, 0, 0.08] }, legR: { r: [-0.04, 0, -0.1], o: [-0.03, 0, -0.02] }, armL: { r: [-1.05, 0.5, 0.42], o: [0.1, -0.12, 0.22] }, armR: { r: [-1.12, -0.55, -0.38], o: [-0.1, -0.16, 0.24] }, head: { r: [-0.12, 0.1, 0] }, root: { rz: -0.04, rx: -0.04 } };
// the crush: twisted round in her front-row chair, giggling at Timmy
P.crushTurn = { legL: { r: [0.04, 0, 0.08], o: [0.02, 0, 0.03] }, legR: { r: [-0.1, 0, -0.1], o: [-0.03, 0.01, -0.05] }, armL: { r: [-0.3, 0.1, 0.12], o: [0, 0, 0.06] }, armR: fa('armR', [-0.12, 1.32, 0.28], [-0.3, 1.1, 0.2]), head: { r: [0.12, -0.25, -0.05] }, root: { rz: 0.08, rx: 0.04 } };

export const POSE_SHEET = [
  ['01 Sitting, watching the board', 'boy', 'sitWatch', 'neutral', 'chair'],
  ['02 Timmy covers his face', 'timmy', 'sitCover', 'scared', 'chair'],
  ['03 The crush turns round', 'crush', 'crushTurn', 'happy', 'chair'],
  ['04 Mrs. Pam sunk low', 'mrs_pam', 'sitSunk', 'annoyed', 'chair'],
  ['05 Uncle Joe hunched alone', 'uncle', 'joeSit', 'sad', 'chair'],
  ['06 Mayor by the board', 'mayor', 'mayorStand', 'smug', ''],
  ['07 Smug subscribe taps', 'boy', 'sitPhone', 'smug', 'chair+phone'],
  ['08 The phone dying', 'boy', 'phoneShake', 'scared', 'phone'],
  ['09 Frozen at his name', 'boy', 'frozen', 'terrified', ''],
  ['10 The town boos', 'm026', 'boo', 'angry', ''],
  ['11 That is you (lens point)', 'boy', 'pointLens', 'determined', ''],
  ['12 Button is right there', 'boy', 'pointDown', 'happy', ''],
  ['13 The handshake (boy side)', 'boy', 'shakeR', 'happy', ''],
  ['14 The handshake (Joe side)', 'uncle', 'shakeL', 'crying', ''],
];

// ---------------- layout ----------------
const BOARD = [3221.8, -233.6];           // on the lawn, screen facing the street (south, -z)
// chairs: two loose rows facing the board. [key, x, z, chairColor]
const ROWS = [
  ['crush', 3219.9, -237.6, '#b84a6e'], ['timmy', 3223.6, -239.4, '#2f7d4f'], ['boy', 3221.6, -240.35, '#b3382f'],
  ['mrs_pam', 3225.3, -239.9, '#d78ab0'], ['m026', 3218.0, -239.6, '#3a6ea5'], ['f001', 3224.8, -237.8, '#c7a23a'],
  ['m027', 3219.0, -241.3, '#2f7d4f'], ['f002', 3223.0, -241.5, '#3a6ea5'], ['m002', 3225.9, -241.6, '#b3382f'],
  ['uncle', 3216.4, -241.0, '#7d7d7d'],   // Joe: off to the side, chairs around him empty
];

// ---------------- shots ----------------
const SH = [
  { t: 0.00, dur: 1.90, id: 'boardHero', who: 'mayor', size: 'wide', angle: 'low', move: 'push', speed: 1.6 },
  { t: 1.90, dur: 1.50, id: 'boardList', who: 'mayor', size: 'close', angle: 'eye', move: 'truckR', speed: 0.9 },
  { t: 3.40, dur: 1.90, id: 'crowd', who: 'boy', size: 'full', angle: 'high', move: 'truckL', speed: 1.4 },
  { t: 5.30, dur: 2.10, id: 'timmy', who: 'timmy', size: 'medium', angle: 'eye', move: 'push', speed: 1.1 },
  { t: 7.40, dur: 1.20, id: 'crush', who: 'crush', size: 'close', angle: 'eye', move: 'truckR', speed: 0.7 },
  { t: 8.60, dur: 2.30, id: 'pam', who: 'mrs_pam', size: 'medium', angle: 'low', move: 'push', speed: 1.3 },
  { t: 10.90, dur: 1.70, id: 'joeBoard', who: 'mayor', size: 'full', angle: 'eye', move: 'truckL', speed: 1.8 },
  { t: 12.60, dur: 2.10, id: 'joeAlone', who: 'uncle', size: 'wide', angle: 'high', move: 'pull', speed: 0.8 },
  { t: 14.70, dur: 2.50, id: 'smugMe', who: 'boy', size: 'medium', angle: 'eye', move: 'push', speed: 1.2 },
  { t: 17.20, dur: 1.80, id: 'phoneDied', who: 'boy', size: 'close', angle: 'eye', move: 'truckL', speed: 0.6 },
  { t: 19.00, dur: 1.30, id: 'clock', who: 'mayor', size: 'insert', angle: 'low', move: 'push', speed: 2.2 },
  { t: 20.30, dur: 2.30, id: 'myName', who: 'boy', size: 'medium', angle: 'low', move: 'pull', speed: 1.5 },
  { t: 22.60, dur: 1.30, id: 'booed', who: 'boy', size: 'wide', angle: 'eye', move: 'push', speed: 2.4 },
  { t: 23.90, dur: 2.20, id: 'nextSunday', who: 'mayor', size: 'full', angle: 'low', move: 'truckR', speed: 0.9 },
  { t: 26.10, dur: 2.10, id: 'thatsYou', who: 'boy', size: 'close', angle: 'eye', move: 'push', speed: 1.7 },
  { t: 28.20, dur: 1.80, id: 'handshake', who: 'uncle', size: 'medium', angle: 'eye', move: 'truckR', speed: 0.8 },
];

export async function build({ scene, W: w, H: h, opts = {} }) {
  const T = await buildTown(scene, { interiors: false });
  T.root.position.x += 3000; T.root.position.y += .45; scene.updateMatrixWorld(true);
  const rcg = new THREE.Raycaster(), DOWN = new THREE.Vector3(0, -1, 0);
  const ground = (x, z) => { rcg.set(new THREE.Vector3(x, 2.4, z), DOWN); rcg.far = 3.4;
    const hits = rcg.intersectObject(T.root, true).filter(q => q.object.isMesh && q.object.visible && !q.object.userData.noground && !q.object.userData.nopad);
    if (!hits.length) return 0;
    const lo = Math.min(...hits.map(q => q.point.y));
    return Math.max(...hits.filter(q => q.point.y < lo + .35).map(q => q.point.y)); };

  // ---------- set ----------
  const board = townBoard(); board.root.position.set(BOARD[0], ground(...BOARD), BOARD[1]); board.root.rotation.y = N; scene.add(board.root);
  const chairs = {};
  for (const [k, x, z, col] of ROWS) { const c = lawnChair({ color: col }); c.position.set(x, ground(x, z), z); c.rotation.y = Math.sin(x * 7 + z) * .12; scene.add(c); chairs[k] = c; }
  for (const [x, z] of [[3214.9, -240.2], [3215.3, -242.1], [3217.6, -242.4]]) { const c = lawnChair({ color: '#8a8f96' }); c.position.set(x, ground(x, z), z); c.rotation.y = .1; scene.add(c); }   // Joe's empty neighbours
  const pink = await loadRbx(133877355439325, { scale: .76, paint: { f8f8f8: { color: '#e889b4', kind: 'SmoothPlastic' } } });
  pink.position.set(3230.6, ground(3230.6, -243.0), -243.0); pink.rotation.y = N / 2; scene.add(pink);   // Mrs. Pam parked at the kerb (never explained)
  const phone = handPhone(); scene.add(phone.root);

  // ---------- light: dusk ----------
  const LOOK = dayLook(scene, { sunAz: 255, sunEl: 9, sun: 1.9, fill: .4 });
  const post = LOOK.post;

  // ---------- cast ----------
  const F = await J('topics/town_board/voice/flap.json'), flap = flapTrack(F, 0);
  const S = stage(scene, { POSES: P, ground, flap });
  const A = {}, mk = async (n, key, o = {}) => (A[n] = await S.actor(key, o));
  await mk('boy', 'boy'); await mk('timmy', 'timmy'); A.timmy.a.root.scale.setScalar(.85);
  await mk('crush', 'crush', { emo: 'happy' }); await mk('mrs_pam', 'mrs_pam', { emo: 'annoyed' });
  await mk('uncle', 'uncle_joe', { emo: 'sad' }); await mk('mayor', 'mayor', { emo: 'smug' });
  for (const k of ['m026', 'f001', 'm027', 'f002', 'm002']) await mk(k, k, { emo: 'neutral' });
  const headOf = n => { const v = new THREE.Vector3(); A[n].a.rig.parts.head.getWorldPosition(v); return v; };
  // everyone sits facing the board (north): ry ~0 with per-person jitter
  for (const [k, x, z] of ROWS) { const a = A[k]; a.noClamp = true;
    a.key(-1, { pose: k === 'boy' ? 'sitWatch' : k === 'uncle' ? 'joeSit' : k === 'mrs_pam' ? 'sitSunk' : 'sitWatch', at: [x, z + (k === 'timmy' ? .14 : k === 'boy' ? .1 : -.02)], ry: Math.sin(x * 7 + z) * .12, y: k === 'timmy' ? .19 : .01 }); }
  A.mayor.key(-1, { pose: 'mayorStand', at: [3224.9, -234.9], ry: N * .78 });
  A.mayor.face(-1, 'smug');

  // beats
  A.boy.talk(0, 27.4);
  A.timmy.key(5.6, { pose: 'sitCover', y: .19, dur: .5, ease: 'io' }); A.timmy.face(5.5, 'scared');
  A.crush.key(7.3, { pose: 'crushTurn', at: [3219.9, -237.08], ry: 2.1, turn: .5, y: .16, dur: .4, glide: .4, ease: 'io' }); A.crush.face(7.4, 'happy');
  A.mrs_pam.face(8.6, 'annoyed');
  A.uncle.face(-1, 'sad');
  // the boy's brag: he pulls the phone, taps subscribe three times
  A.boy.key(14.8, { pose: 'sitPhone', dur: .5, ease: 'io' }); A.boy.face(14.8, 'smug');
  // the flashback-lite: he stands apart in the dark for the phone beat (cut hides the move)
  A.boy.key(17.19, { pose: 'phoneStand', at: [3214.2, -244.9], ry: N + .3, dur: .01 });
  A.boy.key(18.0, { pose: 'phoneShake', dur: .25, ease: 'io' }).key(18.45, { pose: 'phoneShake', dur: .2, style: 'snap' });
  A.boy.face(17.2, 'neutral'); A.boy.face(18.3, 'scared');
  // Sunday again: he stands frozen by his chair as the board finds him
  A.boy.key(20.29, { pose: 'frozen', at: [3221.6, -240.3], ry: .05, dur: .01 });
  A.boy.face(20.3, 'terrified');
  // the boo: everyone on their feet (except Joe), turned AT him
  for (const [k, x, z] of ROWS) { if (k === 'boy' || k === 'uncle') continue;
    const dx = 3221.6 - x, dz = -239.9 - z, ry = Math.atan2(dx, dz);
    A[k].key(22.62, { pose: t => P.boo(t), at: [x, z + .3], ry, y: 0, dur: .3, ease: 'io' }); A[k].face(22.6, 'angry'); }
  A.boy.key(22.62, { pose: 'sitCover', at: [3221.6, -240.42], ry: 0, y: .16, dur: .25, ease: 'io' });
  A.boy.key(23.3, { pose: 'sitCover', y: .02, dur: .4, ease: 'io' });   // shrinks back into his chair
  // that's you: he walks forward and points into the lens
  A.boy.key(25.9, { pose: 'relaxed', at: [3221.0, -242.2], ry: N, dur: .3, glide: .4 });
  A.boy.key(26.25, { pose: 'pointLens', dur: .3, ease: 'io' });
  A.boy.key(26.85, { pose: 'pointDown', dur: .3, ease: 'io' });
  A.boy.face(25.9, 'determined').face(26.8, 'happy');
  // the handshake: Joe got up, hand out; the boy takes it. 1995 ends. Cut mid-shake.
  A.uncle.key(28.19, { pose: 'shakeL', at: [3216.82, -241.2], ry: N / 2 - .05, dur: .01 });
  A.boy.key(28.19, { pose: 'shakeR', at: [3218.48, -241.15], ry: -N / 2, dur: .01 });
  const shakeBob = t => Math.sin(t * 9) * .035;
  A.boy.extra = (t, AA) => { if (t > 28.4 && t < 30) AA.a.rig.parts.armR.position.y += shakeBob(t); };
  A.uncle.extra = (t, AA) => { if (t > 28.4 && t < 30) AA.a.rig.parts.armR.position.y += shakeBob(t); };
  A.uncle.face(28.2, 'happy'); A.boy.face(28.2, 'happy');
  // idle listeners blink via engine; crowd never freezes (breathing is engine-level)

  // ---------- phone prop ----------
  const propUpd = t => {
    board.draw(t);
    phone.setOn(t < 18.42);
    const show = (t >= 14.8 && t < 19.0);
    phone.root.visible = show;
    if (show) { const hd = headOf('boy'); const ry2 = A.boy.a.root.rotation.y;
      const fw = [Math.sin(ry2), Math.cos(ry2)];
      phone.root.position.set(hd.x + fw[0] * .44, hd.y - .26, hd.z + fw[1] * .44);
      phone.root.rotation.set(-.5, ry2 + N, 0); }
    pink.visible = true;
  };

  // ---------- 2D ----------
  const cam = new THREE.PerspectiveCamera(34, w / h, .15, 400);
  const scr = p => { const v = p.clone().project(cam); return [(v.x + 1) / 2, (1 - v.y) / 2, v.z]; };
  const MONT = 'Montserrat, Arial Black, sans-serif';
  const popIn = k => k < .25 ? 1.9 - 3.4 * k : 1 + .05 * Math.sin(k * 9);
  const txt = (c, W2, H2, x, y, str, px, col, k = 1, rot = 0) => { c.save(); c.translate(x * W2, y * H2); c.rotate(rot); c.scale(k, k);
    c.font = `900 ${Math.round(px * W2 / 540)}px ${MONT}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = 10 * W2 / 540; c.strokeStyle = '#14161c'; c.strokeText(str, 0, 0); c.fillStyle = col; c.fillText(str, 0, 0); c.restore(); };
  const paint2d = t => {
    const items = [];
    if (t >= 13.78 && t < 14.7) { const q = scr(headOf('uncle')); if (q[2] < 1) items.push(c => txt(c.ctx, c.W, c.H, q[0], q[1] - .14, 'since 1995', 50, '#9bb7ff', popIn(cl((t - 13.78) / .3)), -.05)); }
    if (t >= 15.5 && t < 16.6) { const k = (t - 15.5) % .38, i = Math.floor((t - 15.5) / .38); if (i < 3 && k < .3) { const q = scr(headOf('boy')); if (q[2] < 1) items.push(c => txt(c.ctx, c.W, c.H, q[0] + .1, q[1] - .12 - i * .02, 'SUBSCRIBED ✓', 40, '#9ef58f', popIn(k / .3), -.03)); } }
    if (t >= 17.9 && t < 18.9) { const q = scr(headOf('boy')); if (q[2] < 1) items.push(c => txt(c.ctx, c.W, c.H, q[0] + .12, q[1] - .1, t < 18.42 ? '1%' : '0%', 54, t < 18.42 ? '#ffd34d' : '#ff5555', popIn((t - 17.9) % .5 * 2))); }
    if (t >= 23.1 && t < 23.9) { const k = (t - 23.1); items.push(c => { txt(c.ctx, c.W, c.H, .3 + Math.sin(t * 5) * .01, .2, 'BOO', 60, '#ff7777', popIn(cl(k / .25)), -.08); txt(c.ctx, c.W, c.H, .72, .26, 'BOO', 48, '#ff9999', popIn(cl((k - .1) / .25)), .1); }); }
    if (!items.length) return null;
    return (ctx, W2, H2) => { for (const it of items) it({ ctx, W: W2, H: H2 }); };
  };

  // ---------- cameras ----------
  const bb = [BOARD[0], ground(...BOARD) + board.LIFT + board.H / 2, BOARD[1]];   // board centre
  const CAM = {
    boardHero: u => ({ p: [3221.0, .9, -244.6 + u * .9], l: [bb[0], bb[1] - .5, bb[2]], fov: 52 }),
    boardList: u => ({ p: [3220.2 + u * .8, bb[1] - .3, -238.6], l: [bb[0], bb[1] - .1, bb[2]], fov: 40 }),
    crowd: u => ({ p: [3226.8 - u * 1.2, 2.6, -243.6], l: [3221.4, 1.1, -239.6], fov: 48 }),
    timmy: u => { const hd = headOf('timmy'); return { p: [hd.x + .6, hd.y + .55, hd.z + lerp(2.9, 2.4, sm(u))], l: [hd.x, hd.y - .02, hd.z], fov: 40 }; },
    crush: u => { const hd = headOf('crush'); return { p: [hd.x + 1.3 - u * .25, hd.y + .05, hd.z - 1.5], l: [hd.x, hd.y - .08, hd.z], fov: 38 }; },
    pam: u => { const hd = headOf('mrs_pam'); return { p: [hd.x - 2.0, hd.y + .1, hd.z + lerp(1.5, 1.2, sm(u))], l: [hd.x, hd.y - .1, hd.z], fov: 40 }; },
    joeBoard: u => ({ p: [3219.0 + u * 1.6, 1.5, -239.8], l: [bb[0] + 1.6, bb[1] - .6, bb[2]], fov: 44 }),
    joeAlone: u => { const hd = headOf('uncle'); return { p: [hd.x + 1.0, hd.y + lerp(1.2, 1.9, sm(u)), hd.z + lerp(2.8, 4.4, sm(u))], l: [hd.x, hd.y - .3, hd.z], fov: 44 }; },
    smugMe: u => { const hd = headOf('boy'); return { p: [hd.x - .7, hd.y + .1, hd.z + lerp(2.3, 1.8, sm(u))], l: [hd.x, hd.y - .15, hd.z], fov: 38 }; },
    phoneDied: u => { const hd = headOf('boy'); return { p: [hd.x - .85 - u * .3, hd.y + .05, hd.z - 1.7], l: [hd.x, hd.y - .18, hd.z], fov: 38 }; },
    clock: u => ({ p: [3222.4 - u * .5, bb[1] - 1.1, -238.2], l: [bb[0] + .3, bb[1] + .35, bb[2]], fov: 34 }),
    myName: u => { const hd = headOf('boy'); return { p: [hd.x + .4, hd.y - .5, hd.z + lerp(1.6, 2.6, sm(u))], l: [hd.x, hd.y + lerp(.0, .15, u), hd.z], fov: 42 }; },
    booed: u => { const hd = headOf('boy'); return { p: [hd.x - .2, hd.y + .5, hd.z + lerp(3.6, 3.0, sm(u))], l: [hd.x, hd.y - .25, hd.z - .6], fov: 50 }; },
    nextSunday: u => ({ p: [3220.6 + u * 1.2, 1.2, -241.4 + u * .5], l: [bb[0], bb[1] - .2, bb[2]], fov: 46 }),
    thatsYou: u => { const hd = headOf('boy'); return { p: [hd.x, hd.y - .02, hd.z - lerp(2.0, 1.5, sm(u))], l: [hd.x, hd.y - .06, hd.z], fov: 40 }; },
    handshake: u => ({ p: [3217.6 + u * .3, 1.35, -243.3], l: [3217.6, 1.15, -241.1], fov: 42 }),
  };

  // ---------- update ----------
  let update = t => {
    const s = SH.slice().reverse().find(q => t >= q.t) || SH[0], u = cl((t - s.t) / s.dur);
    S.update(t); propUpd(t);
    post.exposure = 1.18; post.saturation = 1.22;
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
  return { camera: cam, sun: LOOK.sun, post, update, paint2d, dbg: { A, CAM, cam, board, ground, town: T.root } };
}
export { SH, SH as SHOTS };
