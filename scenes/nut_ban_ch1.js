// NUT BAN, CHANNEL 1 MIRROR (2026-12-01): our cast / sets / camera grammar (copied from nut_ban_x) retimed to the SHARED
// 32-beat plan topics/nut_ban_ch2/shots.md (same subject at the same second as the ch2 course version). Voice: trimA (44.7 s)
// + Ray's subscribe outro at 46.2. Night beats stay in his bedroom (the living room + entry are separate walled rooms).
// Look: render with topics/nut_ban_ch2/ch1_look.json (bright v2).
// NORMAL VERSION (Xavier 2026-11-30 05:31): our usual camera grammar (engine/shots.js planShots, ~1.5 s cuts, every cut
// changes move / size / speed, hard cuts inside a place, 0.25 s dissolves between places). The forward fly-through
// version is a separate scene (nut_ban_fly). Flow v1 (sideways) was rejected: scenes/nut_ban_flow_v1.js.
// World = the existing sets: town, House A (entry, living room, HIS BEDROOM upstairs), lot B (Uncle Ray, house B), the
// Lucky Me corner store = the nut shop. 11:59 crack = his bedroom, on the bed, in boxers, phone in hand (Xavier 05:33).
// All cast 18+. Insinuation only.
import * as THREE from 'three';
import { stage } from '../engine/act.js';
import { buildTown } from '../engine/sets/town.js';
import { dayLook, paintSky } from '../engine/look.js';
import { hingeDoor } from '../engine/sets/clapset.js';
import { cornerStoreFront } from '../engine/sets/lucky_me_set.js';
import { handPhone } from '../engine/sets/town_board_set.js';
import { furify } from '../engine/fur.js';
import { loadRbx } from '../engine/rbxmodel.js';
import { limbTo } from '../engine/r6pose.js';
import { flapTrack } from '../engine/lipsync.js';
import { cameraRig } from '../engine/camera.js';
import { planShots, validate } from '../engine/shots.js';
import { flyShots } from '../engine/flypath.js';
import * as NB from '../engine/sets/nut_ban_set.js';
import { loadFonts, signTex } from '../engine/course/sets2.js';

const J = async p => (await fetch(new URL(p, document.baseURI))).json();
export const DUR = 50.05;   // slam at 44.2, ~3 s pull-back off the closed door (Xavier 07:46), then Uncle Ray's subscribe selfie 48.0-51.85 (Xavier 16:54 recording)
const N = Math.PI, lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
const fa = (part, hand, elbow, root = {}) => limbTo(part, root, hand, elbow);
export const HA = { door: [3220.84, -231.39], walkZ: -233.1 };
export const HB = { x: 3274, front: -232.4, door: [3278.33, -229.1] };   // leaf hinge measured at x 3277.8: opening 3277.85..3278.8   // house B front door (plans.js B: entry door at plan x 12.5)
export const STORE = { x: 3450.5, z: -250 };   // between the town trees; 3443 put it inside one (found 2026-11-30)
const SW = -245.4, ROADZ = -241.6;
const UP = 4.83 - .45;   // upstairs actors: key y on top of the ground-floor height (ground() is 2D; the bedroom sits over the living room)
const ROOM = { x0: 3228.94, x1: 3233.16, z0: -231.14, z1: -226.38, y: 4.83 };   // his bedroom (House A upstairs, measured)
const BDOOR = [3229.94, 4.83 + 1.32, -226.55];                                   // his bedroom door leaf centre (corr -> his, plan x 12.6)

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
P.scold = t => ({ ...legsEasy, armR: fa('armR', [-.25 + .06 * Math.sin(t * 16), 1.32, .55], [-.36, 1.25, .18]), armL: { r: [-.1, 0, .12] }, head: { r: [.08, .18 * Math.sin(t * 7), 0] }, root: { rx: .08 } });   // finger wagging at him, head shaking
P.stomp = t => { const k = Math.max(0, Math.sin(t * 9)); return { legR: { r: [-.9 * k, 0, -.05], o: [0, .06 * k, .06 * k] }, legL: { r: [.08, 0, .05] }, armL: { r: [.25, 0, .35] }, armR: { r: [.2, 0, -.35] }, head: { r: [.45, 0, 0] }, root: { rx: .12 } }; };   // stamping out the peanuts
P.hopDip = { legL: { r: [.35, 0, .06] }, legR: { r: [.3, 0, -.06] }, armL: { r: [-.4, -.2, .35] }, armR: { r: [-.45, .2, -.35] }, head: { r: [.3, 0, 0] }, root: { rx: .22 } };   // X: crouch before the panic hop up the steps
// SUBSCRIBE selfie (library/subscribe_prompts.json selfie_wave_v1: Xavier's pose + camera, Lucky Me 2026-11-27)
P.rselfie = { armL: { r: [-1.596, -0.38, -1.234], o: [0.129, -0.065, 0.136] }, armR: { r: [-2.315, -0.59, -0.426], o: [-0.422, 0.804, 0.559] }, legL: { r: [0.345, 0.019, 0.253], o: [0.092, 0.028, -0.05] }, legR: { r: [0.262, 0.056, -0.1], o: [-0.027, -0.046, -0.055] }, head: { r: [-0.307, -0.57, -0.078] }, root: { x: -0.204, y: 0.071, z: 0.178, rx: -0.268, ry: 0.014, rz: -0.212 } };
P.rselfieWave = t => { const k = Math.sin(t * 7.5), k2 = Math.sin(t * 7.5 + .7); return { ...P.rselfie, armL: { r: [-1.596 - .25 * k2, -0.38 + .15 * k, -1.234 + .42 * k], o: [0.129, -0.065, 0.136] } }; };
P.hopAir = { legL: { r: [-.95, 0, .06], o: [0, .1, .08] }, legR: { r: [-1.15, 0, -.08], o: [0, .12, .1] }, armL: { r: [-1.1, 0, .4] }, armR: { r: [-1.2, 0, -.4] }, head: { r: [.25, 0, 0] }, root: { rx: .12 } };   // X: legs tucked mid-hop (clears the risers)
P.grieve = { legL: { r: [.3, 0, .1] }, legR: { r: [-.2, 0, -.08] }, armL: { r: [-.7, 0, .3] }, armR: { r: [-.75, 0, -.3] }, head: { r: [.5, 0, 0] }, root: { rx: .32 } };   // bent over his spilled nuts
P.copPoint = { ...legsEasy, armR: fa('armR', [-.3, 1.2, .62], [-.36, 1.25, .2]), armL: { r: [-.1, 0, .12] }, head: { r: [.1, 0, 0] }, root: { rx: .06 } };
// shopkeeper nailing boards: left hand holds the board, right swings the hammer
P.boardHold = { ...legsEasy, armL: fa('armL', [.16, 1.55, .5], [.36, 1.3, .18]), head: { r: [.06, -.15, 0] } };
P.hammerUp = { ...P.boardHold, armR: { r: [-2.7, 0, -.25], o: [0, .15, .05] }, root: { rx: -.04 } };
P.hammerDown = { ...P.boardHold, armR: fa('armR', [-.1, 1.5, .55], [-.36, 1.35, .15]), root: { rx: .05 } };
P.dizzy = t => P.dizzyAt(0)(t);
P.hammer = t => { const k = .5 + .5 * Math.sin(t * 12); return k > .5 ? P.hammerUp : P.hammerDown; };
// dizzy grown men: knees soft, swaying, head lolling, arms loose / out for balance
P.dizzyAt = (ph = 0) => t => { const s = Math.sin(t * 3.1 + ph), c = Math.cos(t * 2.3 + ph);
  return { legL: { r: [.1 + .08 * s, 0, .12], o: [0, 0, .03] }, legR: { r: [-.12 - .08 * s, 0, -.14] }, armL: { r: [-.2, 0, .55 + .2 * s] }, armR: { r: [-.1, 0, -.6 - .2 * c] }, head: { r: [.15 + .1 * c, .2 * s, .25 * s] }, root: { rz: .1 * s, rx: .05 + .04 * c, x: .05 * s } }; };
// Uncle Ray: proud (chest out, fists on hips, chin up), then offering a handshake
P.proud = t => ({ legL: { r: [0.05, 0, 0.12] }, legR: { r: [-0.05, 0, -0.12] }, armL: { r: [-.25, -.4, .55], o: [0, .02, 0] }, armR: { r: [-2.75, -.25, -.55], o: [.02, .14, .06] }, head: { r: [-.22, .15 * Math.sin(t * 1.3), 0] }, root: { rx: -.1 + .02 * Math.sin(t * 2) } });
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
P.plateHold = { ...legsEasy, armL: { r: [-.1, 0, .06] }, armR: fa('armR', [-.16, 1.08, .42], [-.34, 1.05, .12]), head: { r: [-.02, .1, .08] }, root: { rz: -.03 } };
P.plateWalk = t => ({ armR: fa('armR', [-.16, 1.08, .42], [-.34, 1.05, .12]), armL: { r: [.35 * Math.sin(t * Math.PI * 2 / 1.1), 0, .06] }, head: { r: [-.02, .1, .05] } });   // upper body while she walks in: plate steady, free arm swinging with her steps
P.plateOffer = { legL: { r: [-.1, 0, .05] }, legR: { r: [.12, 0, -.08] }, armL: { r: [-.3, 0, .35], o: [0, .02, 0] }, armR: fa('armR', [-.1, 1.0, .58], [-.36, 1.08, .2]), head: { r: [-.06, .25, .18] }, root: { rx: .1, rz: -.06, x: -.03 } };
// cops: the kick (leg straight out, arms back for balance), check the clock (head up), the shrug
P.kick = { legR: { r: [-1.45, 0, -.05], o: [0, .12, .12] }, legL: { r: [.15, 0, .08] }, armL: { r: [.45, 0, .5] }, armR: { r: [.35, 0, -.55] }, head: { r: [.05, 0, 0] }, root: { rx: -.28 } };
P.lookUp = { ...legsEasy, armL: { r: [-.2, 0, .12] }, armR: { r: [-.1, 0, -.1] }, head: { r: [-.45, 0, 0] } };
P.shrug = { legL: { r: [.06, 0, .1] }, legR: { r: [-.08, 0, -.08] }, armL: { r: [-.5, -.6, .9], o: [0, .07, 0] }, armR: { r: [-.5, .6, -.9], o: [0, .07, 0] }, head: { r: [-.05, .1, .22] }, root: { y: .01 } };
// Ray at the end: crying with both hands over his face, then he runs
P.cry = t => ({ ...legsEasy, armL: { r: [-2.5, -.2, -.5], o: [-.08, -.05, .12] }, armR: { r: [-2.55, .2, .55], o: [.08, -.05, .12] }, head: { r: [.3, 0, .06 * Math.sin(t * 11)] }, root: { rx: .18 + .03 * Math.sin(t * 11), y: -.02 * Math.abs(Math.sin(t * 11)) } });

// bedroom: sitting up against the headboard, legs straight out on the mattress, phone up in the right hand, head down at it
P.bedPhone = t => ({ legL: { r: [-1.5708, 0, .04] }, legR: { r: [-1.5708, 0, -.06], o: [0, .01 * Math.sin(t * 9), 0] }, armR: { r: [-1.25, .25, -.15], o: [-.04, .05, .06] }, armL: { r: [-.25, 0, .25] }, head: { r: [.3, 0, 0] }, root: { y: -.68, rx: -.18 } });   // phone up in front of his face
P.bedSweat = t => ({ ...P.bedPhone(t), armL: { r: [-.55, 0, .45], o: [0, .03, 0] }, head: { r: [.15, -.4 + .1 * Math.sin(t * 3), 0] } });   // eyes flick from the phone to the cookies beside him
P.bedBite = { legL: { r: [-1.5708, 0, .04] }, legR: { r: [-1.5708, 0, -.06] }, armR: { r: [-1.1, .25, -.15], o: [-.04, .05, .06] }, armL: { r: [-2.35, -.35, -.25], o: [.06, .05, .12] }, head: { r: [-.05, 0, 0] }, root: { y: -.68, rx: -.1 } };   // cookie at the mouth, phone still up
P.bedCaught = { ...P.bedBite, head: { r: [-.1, .45, 0] }, root: { y: -.68, rx: -.05 } };

export { P };
export const POSE_SHEET = [
  ['01 Nut cop slaps the jar', 'clapcop', 'slapHit', 'angry', ''], ['02 Man loses his jar', 'm030', 'jarLost', 'shocked', ''],
  ['03 Shopkeeper hammers boards', 'm041', 'hammerUp', 'sad', ''], ['04 Dizzy grown man', 'm027', 'dizzy', 'dizzy', ''],
  ['05 Uncle Ray, proud', 'uncle', 'proud', 'proud', ''], ['06 Ray offers a handshake', 'uncle', 'shake', 'sad', ''],
  ['07 Neighbor backs off', 'm033', 'backOff', 'disgusted', ''], ['08 Xavier: throat slash at us', 'boy', 'slash', 'suspicious', ''],
  ['09 Xavier: hi (couch)', 'boy', 'couchHi', 'happy', 'seat'], ['10 Xavier: been strong (couch)', 'boy', 'couchStrong', 'determined', 'seat'],
  ['11 Tasha holds the plate', 'tasha', 'plateHold', 'happy', ''], ['12 Xavier: peanut butter?', 'boy', 'pointPlate', 'suspicious', ''],
  ['13 Tasha: thought you might need this', 'tasha', 'plateOffer', 'smug', ''], ['14 Xavier: holding it together', 'boy', 'strain', 'nervous', ''],
  ['15 Bed: phone in boxers', 'boy_boxers', 'bedPhone', 'nervous', ''], ['16 Bed: eyes on the cookies', 'boy_boxers', 'bedSweat', 'nervous', ''],
  ['17 Bed: the bite', 'boy_boxers', 'bedBite', 'happy', ''], ['18 Cop kicks the door', 'clapcop', 'kick', 'angry', ''],
  ['19 Cop checks the clock', 'clapcop', 'lookUp', 'confused', ''], ['20 Cops shrug', 'cop2', 'shrug', 'bored', ''], ['21 Ray cries', 'uncle', 'cry', 'crying', ''],
];

// ---------------- shot list (engine/shots.js grammar: who, size, angle, az from their facing, move, speed) ----------------
export const SHOTS = [
  { t: 0.00, dur: 1.06, id: 'slapIn',  who: 'jarman',  size: 'full',   angle: 'eye',  az: -35, move: 'push',      speed: 1.0 },
  { t: 1.06, dur: 1.54, id: 'slap',    who: 'cop',     size: 'medium', angle: 'low',  az: 20,  move: 'punch',     speed: 2.2 },
  { t: 2.60, dur: 1.88, id: 'cal',     who: 'cop',     size: 'full',   angle: 'high', az: 35,  move: 'whoosh',    speed: 1.8 },
  { t: 4.48, dur: 1.42, id: 'jarDown', who: 'cop',     size: 'feet',   angle: 'high', az: 25,  move: 'pull',      speed: 1.4, cam: { p0: [3432.3, .55, -243.1], p1: [3432.1, .7, -242.8], l: 'nuts', fov: 46 } },
  { t: 5.90, dur: 0.82, id: 'shock',   who: 'jarman',  size: 'close',  angle: 'eye',  az: -20, move: 'punch',     speed: 2.6 },
  { t: 6.72, dur: 1.22, id: 'squir',   who: 'sq',      size: 'feet',   angle: 'eye',  az: 60,  move: 'track',     speed: 1.0, aimY: .25, cam: { p0: [3443.1, .55, -241.2], p1: [3443.8, .55, -241.45], l: 'sqsign', fov: 50 } },
  { t: 7.94, dur: 1.62, id: 'board',   who: 'keeper',  size: 'medium', angle: 'low',  az: 88,  move: 'orbitL',    speed: .7, cam: { p0: [3444.6, 1.5, -245.1], p1: [3445.8, 1.55, -245.75], fov: 40 } },
  { t: 9.56, dur: 2.40, id: 'dizzy',   who: 'dizzy1',  size: 'full',   angle: 'eye',  az: 5,   move: 'truckR',    speed: 1.2 },
  { t: 11.96, dur: 1.44, id: 'proud',  who: 'ray',     size: 'medium', angle: 'low',  az: 0,   move: 'push',      speed: 1.6, in: 'dissolve' },
  { t: 13.40, dur: 1.15, id: 'certs',  who: 'ray',     size: 'full',   angle: 'eye',  az: -30, move: 'truckL',    speed: 2.0, cam: { p0: [3274.2, 1.95, -233.35], p1: [3276.4, 1.95, -233.35], l: 'certs', fov: 50 } },
  { t: 14.55, dur: 1.45, id: 'refuse', who: 'neigh',   size: 'medium', angle: 'high', az: 25,  move: 'orbitR',    speed: .8 },
  { t: 16.00, dur: 1.35, id: 'hang',   who: 'ray',     size: 'close',  angle: 'eye',  az: 10,  move: 'push',      speed: .5 },
  { t: 17.35, dur: 1.08, id: 'hi',     who: 'boy',     size: 'medium', angle: 'eye',  az: 5,   move: 'pull',      speed: 1.2, in: 'dissolve', cam: { p0: [3224.25, 2.0, -229.6], p1: [3224.3, 2.0, -229.0], fov: 38 } },
  { t: 18.43, dur: 1.17, id: 'day29',  who: 'boy',     size: 'full',   angle: 'high', az: -15, move: 'craneDown', speed: 1.6, cam: { p0: [3225.3, 2.65, -229.4], p1: [3225.0, 2.3, -229.0], fov: 40 } },
  { t: 19.60, dur: 1.55, id: 'strong', who: 'boy',     size: 'close',  angle: 'low',  az: 20,  move: 'orbitL',    speed: 1.0, cam: { p0: [3225.1, 1.7, -228.4], p1: [3224.5, 1.72, -228.1], fov: 34 } },
  { t: 21.15, dur: 1.10, id: 'door',   who: 'tasha',   size: 'full',   angle: 'eye',  az: 0,   move: 'push',      speed: 1.5, hand: 2.2, cam: { p0: [3221.5, 2.15, -226.7], p1: [3221.35, 2.12, -227.15], ls: ['who', 'who', 'who', 'who', 'who'], fov: 44 } },
  { t: 22.25, dur: 1.40, id: 'walkin', who: 'tasha',   size: 'medium', angle: 'high', az: 30,  move: 'truckR',    speed: .5, hand: 2.2, cam: { p0: [3221.35, 2.2, -227.3], p1: [3221.05, 2.2, -227.6], fov: 40 } },
  { t: 23.65, dur: 1.80, id: 'point',  who: 'boy',     size: 'close',  angle: 'eye',  az: 25,  move: 'push',      speed: 1.5, cam: { p0: [3220.85, 2.05, -228.0], p1: [3220.75, 2.05, -228.35], fov: 36 } },
  { t: 25.45, dur: 0.95, id: 'tturn',  who: 'tasha',   size: 'medium', angle: 'eye',  az: -10, move: 'truckL',    speed: .9, cam: { p0: [3220.25, 2.05, -228.1], p1: [3220.1, 2.02, -228.3], fov: 40 } },
  { t: 26.40, dur: 2.23, id: 'line',   who: 'tasha',   size: 'close',  angle: 'low',  az: -25, move: 'orbitR',    speed: .5, hand: 1.8, cam: { p0: [3220.0, 2.0, -228.35], p1: [3220.3, 2.05, -228.6], fov: 36 } },
  { t: 28.63, dur: 1.90, id: 'bed',    who: 'bed',     size: 'medium', angle: 'eye',  az: 0,   move: 'push',      speed: .8, in: 'dissolve', cam: { p0: [3232.8, 7.15, -227.7], p1: [3232.0, 6.8, -228.2], ls: ['who', 'who', 'plate', 'plate', 'who'], fov: 42 } },
  { t: 30.53, dur: 1.78, id: 'clk',    who: 'clock',   size: 'close',  angle: 'eye',  az: 0,   move: 'truckL',    speed: 1.1, cam: { p0: [3231.25, 7.25, -229.05], p1: [3230.8, 7.15, -229.5], l: 'clock', fov: 36 } },
  { t: 32.31, dur: 0.98, id: 'bite',   who: 'bed',     size: 'xclose', angle: 'eye',  az: 0,   move: 'punch',     speed: 2.4, cam: { p0: [3231.95, 6.6, -228.55], p1: [3231.75, 6.55, -228.75], fov: 40 } },
  { t: 33.29, dur: 1.56, id: 'sirens', who: 'bed',     size: 'medium', angle: 'low',  az: 0,   move: 'pull',      speed: 1.4, cam: { p0: [3231.6, 6.4, -228.7], p1: [3232.0, 6.35, -228.4], fov: 44 } },
  { t: 34.85, dur: 1.30, id: 'kick',   who: 'door',    size: 'full',   angle: 'eye',  az: 0,   move: 'punch',     speed: 2.0, cam: { p0: [3230.9, 6.0, -229.6], p1: [3230.6, 6.1, -229.1], l: 'door', fov: 48 } },
  { t: 36.15, dur: 0.60, id: 'check',  who: 'cop',     size: 'medium', angle: 'low',  az: 180, move: 'craneUp',   speed: .5, cam: { p0: [3231.9, 6.45, -229.5], p1: [3231.8, 6.5, -229.4], fov: 40 } },
  { t: 36.75, dur: 0.68, id: 'clk2',   who: 'clock',   size: 'close',  angle: 'eye',  az: 0,   move: 'push',      speed: 1.2, cam: { p0: [3230.8, 7.15, -229.5], p1: [3230.65, 7.12, -229.6], l: 'clock', fov: 36 } },
  { t: 37.43, dur: 1.30, id: 'shrug',  who: 'cop2',    size: 'medium', angle: 'eye',  az: 15,  move: 'pull',      speed: 1.6, cam: { p0: [3232.25, 6.45, -229.95], p1: [3232.1, 6.4, -229.75], fov: 48 } },
  { t: 38.73, dur: 2.14, id: 'dec',    who: 'cop',     size: 'close',  angle: 'eye',  az: 10,  move: 'push',      speed: .6, cam: { p0: [3231.75, 6.4, -229.75], p1: [3231.65, 6.4, -229.5], fov: 36 } },
  { t: 40.87, dur: 1.28, id: 'cry',    who: 'ray',     size: 'medium', angle: 'high', az: 0,   move: 'whoosh',    speed: 1.1, in: 'dissolve' },
  { t: 42.15, dur: 0.94, id: 'run',    who: 'ray',     size: 'full',   angle: 'low',  az: 150, move: 'track',     speed: 1.6 },
  { t: 43.09, dur: 3.11, id: 'out',    who: 'rdoor',   size: 'medium', angle: 'eye',  az: 0,   move: 'pull',      speed: .9, cam: { p0: [3278.33, 1.75, -233.3], p1: [3278.9, 2.55, -238.9], l: 'rdoor', fov: 44 } },
  { t: 46.20, dur: 3.85, id: 'subscribe', who: 'ray',  size: 'close',  angle: 'high', az: 0,   move: 'hold',      speed: .4, cam: { p0: [3280.07, 2.98, -230.85], p1: [3279.99, 2.91, -230.73], l: 'selfie', fov: 60 } },
];
const SH = SHOTS, cutAt = id => SH.find(s => s.id === id).t;

export async function build({ scene, W: w, H: h, opts = {} }) {
  const FX = opts.fly ? -190 : 0;   // FLY version: the street gags sit on the same road, between House A and Ray's lot B
  // ---------- sets (existing: town + House A + house B + corner store) ----------
  const T = await buildTown(scene, { interiors: true, furnish: ['entry', 'living', 'his'] });
  T.root.position.x += 3000; T.root.position.y += .45; scene.updateMatrixWorld(true);
  const rcg = new THREE.Raycaster(), gmem = new Map(), DOWN = new THREE.Vector3(0, -1, 0);
  const ground = (x, z) => { if (x > 5000) return 0;
    if (x > 3217 && x < 3240.5 && z > -231.45 && z < -220) return .45;          /* House A ground floor */
    if (x > 3219.5 && x < 3222.2 && z > -232.3 && z <= -231.45) return z > -231.6 ? .45 : z > -231.85 ? .30 : .15; if (x > 3220.2 && x < 3221.8 && z > -239.7 && z <= -232.3) return .08;   /* House A porch steps + walk */
    if (x > 3277.3 && x < 3282.2 && z > -229.43 && z < -228.5) return .45;  if (x > 3277.9 && x < 3279.7 && z > -237.6 && z <= -230.15) return .08;   /* house B porch + walk */
    const k = Math.round(x * 10) + ',' + Math.round(z * 10); if (gmem.has(k)) return gmem.get(k);
    rcg.set(new THREE.Vector3(x, 2.4, z), DOWN); rcg.far = 3.4; const hh = rcg.intersectObject(T.root, true).find(q => q.object.isMesh && q.object.visible && !q.object.isInstancedMesh && q.face && Math.abs(q.face.normal.y) > .7 && q.point.y < .62);
    const y = hh ? hh.point.y : 0; gmem.set(k, y); return y; };
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 6.6).rotateX(-N / 2), new THREE.MeshStandardMaterial({ color: '#7a5a3c', roughness: .8 })); fl.position.set(3219.4, .44, -228.3); fl.receiveShadow = true; scene.add(fl); }   // the entry stair void showed the lawn
  const store = await cornerStoreFront({ x: 0, z: 0 }); store.position.set(STORE.x + FX, 0, STORE.z); scene.add(store);
  // lot B porch: the middle post (x 3278.76, z -231) stands dead in front of Ray's door and crosses every front shot of it.
  // Shift it one bay right so the slam + pull-back read clean (Xavier 07:46: the post was cutting the ending in half).
  { scene.updateMatrixWorld(true); const B3 = new THREE.Box3(), C3 = new THREE.Vector3(), S3 = new THREE.Vector3();
    scene.traverse(o => { if (!o.isMesh) return; B3.setFromObject(o); B3.getCenter(C3); B3.getSize(S3);
      if (Math.abs(C3.x - 3278.76) < .2 && Math.abs(C3.z + 230.98) < .3 && S3.y > 3 && S3.x < .3) {
        const d = new THREE.Vector3(1.6, 0, 0);   // world-space shift, mapped into the post's parent space (the house group may be rotated)
        o.position.add(o.parent.worldToLocal(C3.clone().add(d)).sub(o.parent.worldToLocal(C3.clone()))); } }); }
  const door = hingeDoor(scene, [HA.door[0], 1.77, HA.door[1]], { along: 'x', hinge: 1 });
  const bdoor = hingeDoor(scene, BDOOR, { along: 'x', hinge: 1 });
  const rdoor = hingeDoor(scene, [HB.door[0], ground(HB.door[0], HB.door[1] - .4) + 1.32, HB.door[1]], { along: 'x', hinge: -1 });
  const pink = await loadRbx(133877355439325, { scale: .76, paint: { f8f8f8: { color: '#e889b4', kind: 'SmoothPlastic' } } }); scene.add(pink);   // Mrs. Pam's pink car (lore cameo)
  // props
  const jar = NB.peanutJar(); scene.add(jar);
  const cal = NB.wallCalendar(); cal.scale.setScalar(2.3); scene.add(cal);
  const easel = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.62, .05), new THREE.MeshStandardMaterial({ color: '#2c2c30', roughness: .6 })); scene.add(easel);
  const leg1 = new THREE.Mesh(new THREE.BoxGeometry(.05, 1.4, .05), new THREE.MeshStandardMaterial({ color: '#2c2c30' })), leg2 = leg1.clone(); scene.add(leg1, leg2);
  const sqs = []; for (const s of [.95, 1.1, .85]) { const m = furify(await loadRbx(84607923944383, { scale: s }), { len: .024 * s }); const g = new THREE.Group(); g.add(m);
    m.updateMatrixWorld(true); for (const sd of [-1, 1]) { const o3 = m.localToWorld(new THREE.Vector3(sd * .6, .34, .25)), t3 = m.localToWorld(new THREE.Vector3(0, .33, .25)); const rc = new THREE.Raycaster(o3, t3.sub(o3).normalize()); const hit = rc.intersectObject(m, true)[0]; if (hit) { const e = new THREE.Mesh(new THREE.SphereGeometry(.03, 14, 12), new THREE.MeshStandardMaterial({ color: 0x050505, roughness: .32, metalness: 0 })); e.position.copy(m.worldToLocal(hit.point.clone().add(hit.face.normal.multiplyScalar(.024 * s * .55)))); const gl = new THREE.Mesh(new THREE.SphereGeometry(.0045, 6, 5), new THREE.MeshBasicMaterial({ color: 0xdddddd })); gl.position.set(sd * .014, .013, .014); e.add(gl); m.add(e); } } /* beady black eyes (Xavier 13:40) */ scene.add(g); sqs.push(g); }   // red squirrel (Xavier 07:21: the old one was ass)
  // LEAVING TOWN road sign by the squirrels' path (shared beat 6): wooden posts + painted board
  await loadFonts();
  const sign = new THREE.Group(); { const wood = new THREE.MeshStandardMaterial({ color: '#7a4f2a', roughness: .8 });
    for (const sx of [-1.15, 1.15]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.16, 2.3, .16), wood); p.position.set(sx, 1.15, 0); p.castShadow = true; sign.add(p); }
    const bd = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.05, .1), wood); bd.position.set(0, 1.85, .04); bd.castShadow = true; sign.add(bd);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.55, .92), new THREE.MeshStandardMaterial({ map: signTex('LEAVING TOWN', { w: 1280, h: 460, bg: '#f4ead2', fg: '#2f6a34', border: '#2f6a34', px: 210 }), roughness: .7 })); f.position.set(0, 1.85, .095); sign.add(f); }
  scene.add(sign);
  const boards = [0, 1, 2].map(() => { const b = NB.board(2.3, .36, .09); scene.add(b); return b; });
  const ham = NB.hammer(); scene.add(ham);
  const certs = []; for (let i = 0; i < 12; i++) { const c = NB.certificate(2014 + i); scene.add(c); certs.push(c); }
  const plate = NB.cookiePlate(); scene.add(plate);
  const bite = NB.cookie(); scene.add(bite);
  const lclock = NB.ledClock(); lclock.scale.setScalar(1.3); lclock.position.set(3223.4, .45 + 2.33, -225.15); lclock.rotation.y = N; scene.add(lclock);   // living room (wall face z -225.115)
  const homeCal = NB.wallCalendar(); homeCal.scale.setScalar(.9); homeCal.position.set(3227.2, .45 + 1.5, -225.13); homeCal.rotation.y = N; scene.add(homeCal);
  const clock = NB.ledClock(); clock.scale.setScalar(1.3); clock.position.set(ROOM.x0 + .1, ROOM.y + 2.05, -230.05); clock.rotation.y = N / 2; scene.add(clock);   // bedroom: above the headboard, facing the room (+x)
  const phone = handPhone(); scene.add(phone.root);
  const lamp = new THREE.PointLight('#ffb36b', 0, 6, 1.8); lamp.position.set(3229.7, ROOM.y + 1.7, -228.9); scene.add(lamp);   // his bedside lamp (on at night)
  const siren = new THREE.PointLight('#ff2030', 0, 7, 1.6); siren.position.set(3230.5, ROOM.y + 1.6, -225.6); scene.add(siren);

  // ---------- light: SUNNY by day; night in the bedroom (lamp + phone glow) ----------
  const LOOK = dayLook(scene, { sunAz: 150, sunEl: 52, sun: 4.0, fill: 1.25 }), post = LOOK.post;
  Object.assign(post, { saturation: 1.34, contrast: 1.1, tintAmt: .12, gain: [1.06, 1.02, .96] });
  let skyKey = '';
  const light = (t, s) => {
    const night = t >= cutAt('bed') && t < cutAt('cry'), indoor = night || (t >= cutAt('hi') && t < cutAt('bed'));
    const k = night ? 'night' : 'day'; if (k !== skyKey) { skyKey = k; if (night) paintSky(LOOK.sky, '#070b1c', '#1b2748', null, new THREE.Vector3(.5, .3, .8).normalize()); else paintSky(LOOK.sky, '#2a7ae8', '#d8eeff', null, new THREE.Vector3(.5, .3, .8).normalize()); }
    const sub = A[s.who]?.a.root, faceAz = sub ? sub.rotation.y * 180 / N + 35 : 150;
    if (night) LOOK.setSun(faceAz + 40, 35, { color: '#8ea2ff', intensity: .45, fill: .45 });
    else LOOK.setSun(indoor ? 120 : faceAz, 52, { color: '#fff4dc', intensity: 4.0, fill: 1.25 });
    lamp.intensity = night ? 9 : 0;
    const sir = t > 33.35 && t < 36.15 ? .5 + .5 * Math.sin(t * 14) : 0; siren.intensity = sir * 8; siren.color.set(Math.sin(t * 7) > 0 ? '#ff2030' : '#2a5bff');
    post.exposure = night ? 1.12 : indoor ? 1.3 : 1.36;
  };

  // ---------- cast ----------
  const F = await J('topics/nut_ban_ch2/ch1_flap.json'), flap = flapTrack(F, 0);
  const S = stage(scene, { POSES: P, ground, flap });
  const A = {}, mk = async (n, key, o) => (A[n] = await S.actor(key, o));
  await mk('boy', 'boy', { emo: 'neutral' }); await mk('bed', 'boy_boxers', { emo: 'nervous' }); await mk('tasha', 'tasha', { emo: 'happy' }); await mk('ray', 'uncle', { emo: 'proud' });
  { const gl = A.ray.a.accessories.find(q => q.id === 4143016822); if (gl) gl.handle.position.y -= .2; }   // m077 glasses sit above the ai:05 eyes: drop them onto the eye line (Xavier 17:02)
  await mk('cop', 'clapcop', { emo: 'neutral' }); await mk('cop2', 'cop2', { emo: 'neutral' });
  await mk('jarman', 'm030', { emo: 'happy' }); await mk('keeper', 'm041', { emo: 'sad' }); await mk('dizzy1', 'm027', { emo: 'dizzy' }); await mk('dizzy2', 'm046', { emo: 'dizzy' });
  await mk('neigh', 'm033', { emo: 'nervous' });
  const C = { ray: cutAt('proud'), liv: cutAt('hi'), ent: cutAt('door'), bed: cutAt('bed'), cops: cutAt('sirens'), room: cutAt('check'), end: cutAt('cry') };

  // STREET (0 - C.ray)
  A.cop.show(0, C.ray).key(0, { pose: 'relaxed', at: [(3434.75 + FX), SW + .05], ry: -N / 2 + .55 }).key(1.0, { pose: 'slapWind', dur: .26 }).key(1.3, { pose: 'slapHit', dur: .1 }).key(1.95, { pose: P.scold, dur: .3 }).key(4.5, { pose: P.stomp, dur: .2 }).key(6.8, { pose: 'relaxed', dur: .4 }).face(0, 'angry');
  A.jarman.show(0, C.ray).key(0, { pose: 'jarHold', at: [(3433.25 + FX), SW], ry: N / 2 - .55 }).key(1.4, { pose: 'jarLost', dur: .12 }).key(2.4, { pose: 'relaxed', dur: .5 }).key(5.85, { pose: 'jarLost', dur: .2 }).key(7.0, { pose: 'relaxed', dur: .5 }).face(0, 'happy').face(1.42, 'shocked').face(2.5, 'sad').face(5.9, 'shocked');
  A.keeper.show(0, C.ray).key(0, { pose: 'boardHold', at: [(3449.2 + FX), -247.55], ry: N - .5 }).key(7.94, { pose: P.hammer, dur: .1 }).key(9.56, { pose: 'boardHold', dur: .2 }).face(0, 'sad');
  A.dizzy1.show(0, C.ray).key(0, { pose: P.dizzyAt(0), at: [(3448.5 + FX), SW + .1], ry: .35 }).face(0, 'dizzy');
  A.dizzy2.show(0, C.ray).key(0, { pose: P.dizzyAt(1.7), at: [(3450.3 + FX), SW - .25], ry: -.3 }).face(0, 'dizzy');
  // UNCLE RAY (C.ray - C.liv)
  A.ray.show(C.ray, C.liv).key(C.ray, { pose: P.proud, at: [HB.x - .4, HB.front - 1.35], ry: N }).key(14.75, { pose: 'shake', ry: N / 2 + .6, dur: .35 }).face(C.ray, 'proud').face(16.3, 'sad');
  A.neigh.show(C.ray, C.liv).key(C.ray, { pose: 'relaxed', at: [HB.x + .95, HB.front - 1.6], ry: -N / 2 - .6 }).key(15.0, { pose: 'backOff', ry: -N / 2 - .6, dur: .3 }).face(C.ray, 'neutral').face(15.05, 'disgusted');
  // LIVING (C.liv - C.ent): on the couch, "Hi, I'm Xavier", "day 29", "been strong"
  const COUCH = [3223.8, -225.95];
  A.boy.show(C.liv, C.ent).key(C.liv, { pose: P.couchHi, at: COUCH, ry: N, y: .22, dur: .01 }).key(18.6, { pose: 'couchSit', dur: .35 }).key(19.75, { pose: P.couchStrong, dur: .3 }).face(C.liv, 'happy').face(19.75, 'determined').talk(17.35, 18.35);
  // ENTRY (C.ent - C.bed): Xavier opens the door, Tasha walks in with the plate
  const XA = [3219.3, -230.15], TA = [3220.4, -230.5];
  A.boy.show(C.ent, C.bed).key(C.ent, { pose: 'relaxed', at: [3219.85, -230.65], ry: N }).key(21.5, { pose: 'relaxed', at: XA, ry: N / 2 - .5, glide: .5 }).key(23.7, { pose: 'pointPlate', dur: .3 }).key(25.5, { pose: 'relaxed', dur: .3 }).key(27.9, { pose: P.strain, dur: .2 })
    .face(C.ent, 'happy').face(23.65, 'suspicious').face(26.4, 'confused').face(27.9, 'nervous').talk(24.29, 25.2);
  A.tasha.run(21.75, [[3220.88, -232.15], [3220.62, -231.2], TA], { step: .62, T: .5, arm: .32, lift: .13 });
  A.tasha.show(C.ent, C.bed).key(C.ent, { pose: 'plateHold', at: [3220.84, -232.05], ry: 0 }).key(21.75, { pose: P.plateWalk, upper: true, hold: 1.9 }).key(23.55, { pose: 'plateHold', ry: -.5, turn: .5 }).key(26.3, { pose: 'plateOffer', dur: .35 }).face(C.ent, 'happy').face(23.7, 'smug').talk(26.39, 27.9);
  // BEDROOM (C.bed - C.end): on the bed in boxers, phone in hand; the cops kick the bedroom door in
  const BED = [3230.35, -230.05];   // off the two pillows (x 3229.3..3230.1)
  A.bed.show(C.bed, C.end).key(C.bed, { pose: P.bedPhone, at: BED, ry: N / 2, y: UP + .93, dur: .01 }).key(29.6, { pose: P.bedSweat, dur: .3 }).key(32.35, { pose: 'bedBite', dur: .18 }).key(33.35, { pose: 'bedCaught', dur: .15 })
    .face(C.bed, 'nervous').face(32.55, 'happy').face(33.4, 'surprised').face(39.6, 'sad');
  A.cop.show(C.cops, C.end).key(C.cops, { pose: 'relaxed', at: [3229.95, -225.75], ry: N, y: UP }).key(35.05, { pose: 'kick', dur: .25 }).key(35.55, { pose: 'relaxed', dur: .3 })
    .key(C.room, { pose: 'lookUp', at: [3230.05, -228.4], ry: -2.56, y: UP, dur: .01 }).key(37.5, { pose: 'shrug', ry: 2.5, dur: .3 }).key(38.75, { pose: 'relaxed', dur: .4 }).face(C.cops, 'angry').face(C.room, 'confused').face(37.5, 'bored').talk(38.73, 40.45);
  A.cop2.show(C.cops, C.end).key(C.cops, { pose: 'relaxed', at: [3231.5, -225.3], ry: N - .3, y: UP }).key(C.room, { pose: 'lookUp', at: [3231.55, -228.8], ry: -2.3, y: UP, dur: .01 }).key(37.6, { pose: 'shrug', ry: 2.3, dur: .3 }).key(38.85, { pose: 'relaxed', ry: 2.3, dur: .4 }).face(C.cops, 'determined').face(C.room, 'confused').face(38.1, 'bored');
  // RAY (C.end - DUR): crying on his walk, runs inside, slams the door
  A.ray.show(C.end, 43.45).key(C.end, { pose: P.cry, at: [HB.door[0] - .95, HB.door[1] - 3.2], ry: N - .15 }).face(C.end, 'crying');
  A.ray.run(42.05, [[HB.door[0] - .95, HB.door[1] - 3.2], [HB.door[0] - .45, HB.door[1] - 1.9], [HB.door[0], HB.door[1] - 1.25]], { step: .8, T: .34, arm: .3 });   // X: the run stops at the step base...
  A.ray.key(43.0, { pose: P.hopDip, at: [HB.door[0], HB.door[1] - 1.25], dur: .14 }).key(43.2, { pose: P.hopAir, at: [HB.door[0], HB.door[1] - .78], y: .42, dur: .16 }).key(43.36, { pose: P.cry, at: [HB.door[0], HB.door[1] - .42], dur: .1 });   // X: ...and he HOPS the steps in panic (legs tucked, no riser clip), lands inside right at the slam
  // SUBSCRIBE outro: Ray back out front, smug selfie, 'Subscribe orr I'll shake your hand' (Xavier's recording 16:54)
  A.ray.show(46.2, DUR).key(46.2, { pose: t => P.rselfieWave(t), at: [3279.35, -230.35], ry: N, dur: .01 }).face(46.2, 'evil').talk(46.3, 49.95);

  // ---------- per-frame props ----------
  const handOf = (a, side) => { const p = a.a.rig.parts['arm' + side]; p.updateMatrixWorld(true); const q = p.getWorldQuaternion(new THREE.Quaternion()), pos = new THREE.Vector3(0, -.75, 0).applyMatrix4(p.matrixWorld); return { p: pos, q }; };
  const gy = (x, z) => ground(x, z);
  const props = t => {
    if (t < 1.4) { const H = handOf(A.jarman, 'R'); jar.position.copy(H.p).add(new THREE.Vector3(0, -.02, 0)); jar.rotation.set(0, 0, 0); jar.visible = true; }
    else if (t < C.ray) { const u = cl((t - 1.4) / .55), x0 = (3433.7 + FX), z0 = SW + .45, x1 = (3432.2 + FX), z1 = SW + 1.4; jar.visible = true; jar.position.set(lerp(x0, x1, u), u < 1 ? lerp(1.2, gy(x1, z1), u) + 1.2 * u * (1 - u) : gy(x1, z1) + .04, lerp(z0, z1, u)); jar.rotation.set(u * 2.4, 0, u * 1.6); }
    else jar.visible = false;
    const cx = (3437.4 + FX), cz = SW - 1.1, cg = gy(cx, cz); cal.position.set(cx, cg + 1.55, cz + .04); easel.position.set(cx, cg + 1.5, cz); leg1.position.set(cx - .42, cg + .7, cz - .25); leg2.position.set(cx + .42, cg + .7, cz - .25); leg1.rotation.x = leg2.rotation.x = -.25;
    cal.userData.setDay(t < 4.0 ? 1 : t < 5.3 ? 1 + Math.floor((t - 4.0) / 1.3 * 29) : 31, 'NOVEMBER');
    [cal, easel, leg1, leg2].forEach(o => o.visible = false);
    sqs.forEach((m, i) => { const u = (t - 6.6 - i * .2), x = (3439.6 + FX) + u * 2.6 - i * .6, z = SW + 1.55 - i * .22; m.visible = t > 6.3 && t < 8.0; const ph = u * 11 + i, hop = Math.max(0, Math.sin(ph)); m.position.set(x, gy(x, z) + hop * .16, z); m.rotation.set(0, N / 2, -.35 * Math.cos(ph) * (hop > 0 ? 1 : .3)); m.scale.set(1, 1 + .12 * Math.sin(ph * 2), 1 - .06 * Math.sin(ph * 2)); });   // hop: up, nose dips on landing, squash-stretch
    sign.visible = t > 6.5 && t < 8.0; sign.position.set(3442.4 + FX, gy(3442.4 + FX, SW + .45), SW + .45);
    boards.forEach((b, i) => { b.visible = t > 8.1 + i * .45 && t < C.ray; b.position.set((3450.9 + FX) + (i - 1) * .15, .9 + i * .5, -248.55); b.rotation.z = (i - 1) * .12; });   // ON the storefront wall, not floating in the street (Xavier 07:46)
    { const H = handOf(A.keeper, 'R'); ham.visible = t < C.ray; ham.position.copy(H.p); ham.quaternion.copy(H.q); ham.rotateX(-N / 2); }
    pink.visible = t >= C.ray && t < C.liv || t >= C.end; pink.position.set(3277.4, ground(3277.4, -237.2) + .03, -237.2); pink.rotation.y = -N / 2;   // LORE: Mrs. Pam's pink car parked at Uncle Ray's (never explained)
    certs.forEach((c, i) => { const r = Math.floor(i / 6), k = i % 6, x = HB.x + .35 + k * .4, y = ground(HB.x, HB.front - .4) + 1.65 + r * .32; c.position.set(x, y, HB.front - .02); c.rotation.y = N; c.visible = (t >= C.ray && t < C.liv) || t >= C.end; });
    // the plate: Tasha's hands -> on the bed beside him (it came upstairs with him)
    if (t >= C.ent && t < C.bed) { const R = handOf(A.tasha, 'R'); plate.position.copy(R.p).add(new THREE.Vector3(0, .03, 0)); plate.rotation.set(0, 0, 0); plate.visible = true; }
    else if (t >= C.bed && t < C.end) { plate.position.set(3230.75, 5.72, -229.45);   /* the duvet top is 5.705 (raycast) */ plate.rotation.set(0, 0, 0); plate.visible = true; } else plate.visible = false;
    bite.visible = t > 32.45 && t < C.end; if (bite.visible) { const H = handOf(A.bed, 'L'); bite.position.copy(H.p).add(new THREE.Vector3(0, .04, 0)); bite.rotation.set(N / 2, 0, 0); }
    // the phone: in his right hand on the bed, screen glowing
    phone.root.visible = t >= C.bed && t < C.end; if (phone.root.visible) { const H = handOf(A.bed, 'R'); phone.root.position.copy(H.p); phone.root.quaternion.copy(H.q); phone.root.rotateX(-N / 2); phone.setOn(true); }
    // clocks: living 2:14 PM Nov 29; bedroom 11:58 -> 11:59 (31.5) -> 12:00 AM DEC 1 (36.3)
    lclock.userData.setTime(2, 14, t * 1.3, 'NOV 29', 'PM'); homeCal.userData.setDay(29, 'NOVEMBER');
    const late = t > 36.9; clock.userData.setTime(late ? 12 : 11, late ? 0 : t < 31.0 ? 58 : 59, t * 1.3, late ? 'DEC 1' : 'NOV 30', late ? 'AM' : 'PM');
    // doors: front door opened for Tasha; the bedroom door kicked in at 35.35; Ray's door open as he runs in, slammed at 44.2
    door.set(t < 21.25 ? 0 : t < C.bed ? 1.6 * sm((t - 21.25) / .6) : 0);
    bdoor.set((t < 35.35 ? 0 : -1.85 * (1 - (1 - cl((t - 35.35) / .22)) ** 2)) - (t > 35.6 ? .4 * sm(cl((t - 35.6) / .22)) : 0));   // into the bedroom; X: the broken door sags a further notch inside the kick shot
    rdoor.set(t < 42.25 ? 0 : t < 43.42 ? -1.4 * sm((t - 42.25) / .3) : -1.4 * (1 - cl((t - 43.42) / .14)));   // - swings this leaf INTO the house
  };

  // ---------- the peanut spray (the slap at .36): nuts fly out of the jar and scatter on the pavement ----------
  const nutGeo = new THREE.CapsuleGeometry(.022, .035, 3, 8), nutMat = new THREE.MeshStandardMaterial({ color: '#c99358', roughness: .75 });
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const nuts = Array.from({ length: 38 }, () => { const m = new THREE.Mesh(nutGeo, nutMat); m.castShadow = true; scene.add(m);
    return { m, v: [(rnd() - .65) * 2.2, 1.0 + rnd() * 1.8, .3 + rnd() * 1.6], r: [rnd() * 6, rnd() * 6, rnd() * 6] }; });
  const nutsAt = t => { const t0 = 1.4, p0 = [(3433.75 + FX), 1.22, SW + .42];
    for (const n of nuts) { n.m.visible = t >= t0 && t < C.ray; if (!n.m.visible) continue;
      const fy = gy(p0[0] + n.v[0] * .5, p0[2] + n.v[2] * .5) + .02, tl = (n.v[1] + Math.sqrt(n.v[1] ** 2 + 2 * 9.8 * (p0[1] - fy))) / 9.8, tau = Math.min(t - t0, tl);
      n.m.position.set(p0[0] + n.v[0] * tau, p0[1] + n.v[1] * tau - 4.9 * tau * tau, p0[2] + n.v[2] * tau); n.m.rotation.set(n.r[0] + tau * 9, n.r[1], n.r[2] + (tau < tl ? tau * 7 : 0)); } };
  const props0 = props; const propsAll = t => { props0(t); nutsAt(t); };
  jar.scale.setScalar(1.45);

  // ---------- 2D motion graphics (Xavier 07:21): the November calendar crossing out, the DAY 29 streak counter ----------
  const ease = u => 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), 3), pop = u => { u = Math.min(1, Math.max(0, u)); return u < .6 ? ease(u / .6) * 1.12 : 1.12 - .12 * ease((u - .6) / .4); };
  const rr = (x, X, Y, W, H, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
  const paint2d = t => {
    if (t >= 2.6 && t < 4.48) return (x, W, H) => {   // NOVEMBER: the days pop in, then a red X slams on every one
      const k = W / 1080, inS = pop((t - 2.6) / .3), out = 1 - ease((t - 4.18) / .3), sc = inS * out; if (sc <= .01) return;
      const cw = 900 * k, ch = 760 * k, cx = W / 2, cy = H * .33;
      x.save(); x.translate(cx, cy); x.scale(sc, sc); x.rotate(-.03 * (1 - inS));
      x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 40 * k; x.shadowOffsetY = 14 * k; rr(x, -cw / 2, -ch / 2, cw, ch, 34 * k); x.fillStyle = '#fffaf2'; x.fill(); x.shadowColor = 'transparent';
      rr(x, -cw / 2, -ch / 2, cw, 150 * k, 34 * k); x.fillStyle = '#d6262b'; x.fill(); x.fillRect(-cw / 2, -ch / 2 + 110 * k, cw, 40 * k);
      x.fillStyle = '#fff'; x.font = `900 ${88 * k}px "Montserrat Black", "Arial Black", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('NOVEMBER', 0, -ch / 2 + 78 * k);
      const gx = -cw / 2 + 40 * k, gy0 = -ch / 2 + 190 * k, sx = (cw - 80 * k) / 7, sy = (ch - 230 * k) / 5;
      for (let d = 1; d <= 30; d++) { const i = d - 1, cxd = gx + (i % 7) * sx + sx / 2, cyd = gy0 + Math.floor(i / 7) * sy + sy / 2;
        const ap = pop((t - 2.8 - i * .025) / .22); if (ap <= .01) continue;
        x.save(); x.translate(cxd, cyd); x.scale(ap, ap); rr(x, -sx / 2 + 6 * k, -sy / 2 + 6 * k, sx - 12 * k, sy - 12 * k, 14 * k); x.fillStyle = '#efe7da'; x.fill();
        x.fillStyle = '#2a2a2e'; x.font = `800 ${52 * k}px "Montserrat Black", "Arial Black", sans-serif`; x.fillText(String(d), 0, 2 * k);
        const xp = (t - 3.0 - i * .035) / .14; if (xp > 0) { const xs = pop(xp) * 1.0, L = 44 * k * xs; x.strokeStyle = '#e0141b'; x.lineWidth = 13 * k; x.lineCap = 'round'; x.beginPath(); x.moveTo(-L, -L); x.lineTo(L, L); x.moveTo(L, -L); x.lineTo(-L, L); x.stroke(); }
        x.restore(); }
      x.restore(); };
    if (t >= 18.43 && t < 19.6) return (x, W, H) => {   // DAY 29: the counter rolls up and lands with a burst
      const k = W / 1080, inS = pop((t - 18.43) / .25), out = 1 - ease((t - 19.33) / .25), sc = inS * out; if (sc <= .01) return;
      const n = Math.min(29, 1 + Math.floor(ease((t - 18.48) / .45) * 28)), land = t > 18.95, cy = H * .3;
      x.save(); x.translate(W / 2, cy); x.scale(sc, sc);
      if (land) { const b = ease((t - 18.95) / .3); x.strokeStyle = `rgba(255,150,30,${1 - b})`; x.lineWidth = 22 * k * (1 - b) + 2; x.beginPath(); x.arc(0, 0, (180 + 200 * b) * k, 0, 7); x.stroke(); }
      rr(x, -300 * k, -170 * k, 600 * k, 340 * k, 40 * k); x.fillStyle = 'rgba(20,20,26,.88)'; x.fill();
      x.fillStyle = '#ffb21e'; x.font = `900 ${70 * k}px "Montserrat Black", "Arial Black", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('DAY', 0, -95 * k);
      const ps = land ? 1 + .25 * (1 - ease((t - 18.95) / .25)) : 1; x.scale(ps, ps); x.fillStyle = '#fff'; x.font = `900 ${190 * k}px "Montserrat Black", "Arial Black", sans-serif`; x.fillText(String(n), 0, 50 * k);
      x.restore(); };
    return null;
  };

  // ---------- camera ----------
  const OBJ = { cal: () => ({ p: cal.position, h: 0 }), sq: () => ({ p: sqs[1].position, h: N / 2 }), homecal: () => ({ p: homeCal.position, h: N }), plate: () => ({ p: plate.position, h: N / 2 }),
    clock: () => ({ p: clock.position, h: N / 2 }), door: () => ({ p: new THREE.Vector3(BDOOR[0], ROOM.y, BDOOR[2]), h: N }), rdoor: () => ({ p: new THREE.Vector3(HB.door[0], ground(HB.door[0], HB.door[1] - .5), HB.door[1]), h: N }) };
  const subjectAt = (t, s) => { if (OBJ[s.who]) { const o = OBJ[s.who](); const flat = ['cal', 'homecal', 'clock', 'plate'].includes(s.who); return { x: o.p.x, y: flat ? o.p.y - 1.35 : o.p.y, z: o.p.z, heading: o.h }; }
    const a = A[s.who].a.root; return { x: a.position.x, y: ground(a.position.x, a.position.z), z: a.position.z, heading: a.rotation.y }; };
  const bad = validate(SH); if (bad.length) console.error('SHOTS', bad.join('; '));
  const samples = new Map(); for (let t = -.3; t <= DUR + .1; t += .05) { S.update(t); props(t); for (const s of SH) if (t >= s.t - .001 && t < s.t + s.dur - .02) { const k = s.t + '@' + Math.round(t * 20); if (!samples.has(k) && (OBJ[s.who] || A[s.who].a.root.visible)) samples.set(k, subjectAt(t, s)); } }
  const subjAtCached = (t, s) => { for (let d = 0; d < 40; d++) for (const q of [t + d * .05, t - d * .05]) { const qq = Math.min(s.t + s.dur - .05, Math.max(s.t, q)), v = samples.get(s.t + '@' + Math.round(qq * 20)); if (v) return v; } return subjectAt(t, s); };
  const headOf = a => a.a.rig.parts.head.getWorldPosition(new THREE.Vector3());
  const LOOKAT = { sqsign: () => sqs[1].position.clone().lerp(new THREE.Vector3(3442.4 + FX, 1.2, SW + .45), .45), certs: () => new THREE.Vector3(HB.x + 1.35, 1.95, HB.front), boyh: () => headOf(A.boy).add(new THREE.Vector3(0, -.12, 0)), nuts: () => new THREE.Vector3((3434.1 + FX), .12, SW + .2), jar: () => jar.position.clone(), homecal: () => homeCal.position.clone(), plate: () => plate.position.clone(), clock: () => clock.position.clone(), door: () => new THREE.Vector3(BDOOR[0], BDOOR[1] - .1, BDOOR[2]), rdoor: () => new THREE.Vector3(HB.door[0], 1.3, HB.door[1]), selfie: () => new THREE.Vector3(3279.05, 1.57, -230.02) };
  const planned = planShots(SH, subjAtCached); planned.forEach((p, i) => { const s = SH[i]; if (s.in) p.in = s.in; if (s.hand) p.drift = s.hand;
    if (s.cam) { const c = s.cam, keys = [], NK = c.ps || c.ls ? 12 : 6;
      const getL = n => n === 'who' ? headOf(A[s.who]).add(new THREE.Vector3(0, -.12, 0)) : LOOKAT[n]();
      for (let k = 0; k <= NK; k++) { const u = k / NK, tt = s.t + u * s.dur; S.update(Math.min(tt, s.t + s.dur - .02)); propsAll(Math.min(tt, s.t + s.dur - .02)); scene.updateMatrixWorld(true);
        let P; if (c.ps) { const n = c.ps.length - 1, x = u * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; P = c.ps[i].map((v, j) => v + (c.ps[i + 1][j] - v) * f); } else P = c.p0.map((v, n2) => v + (c.p1[n2] - v) * u);
        let L; if (c.ls) { const n = c.ls.length - 1, x = u * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; L = getL(c.ls[i]).lerp(getL(c.ls[i + 1]), f); } else L = c.l ? getL(c.l) : getL('who');
        keys.push({ t: tt, p: P, l: L.toArray(), fov: c.fov }); }
      p.keys = keys; p.ease = s.move === 'punch' ? 'out' : 'linear'; } });
  // ---------- FLY version: one forward flight (research/forward_flythrough_2026-11-30.md, route OK'd by Xavier 06:45) ----------
  let flyRig = null;
  if (opts.fly) {
    const tgt = { cal: () => cal.position.clone(), plate: () => plate.position.clone(), clock: () => clock.position.clone(), door: () => new THREE.Vector3(BDOOR[0], BDOOR[1] - .1, BDOOR[2]),
      rdoor: () => new THREE.Vector3(HB.door[0], 1.6, HB.door[1]), sq: () => sqs[1].position.clone().add(new THREE.Vector3(0, .25, 0)), certs: () => new THREE.Vector3(HB.x + 1.35, 1.95, HB.front) };
    const lookAt = (key, t) => { S.update(t); propsAll(t); scene.updateMatrixWorld(true); return tgt[key] ? tgt[key]() : headOf(A[key]).add(new THREE.Vector3(0, -.1, 0)); };
    const segs = [
      { name: 'street', fov: 46, pts: [   // east along the road past the nut cops, the calendar, the squirrels, the shop, the dizzy men
        { t: 0.0, p: [3240.6, 1.7, -242.5], look: 'jarman', w: .85 }, { t: 1.2, p: [3241.9, 1.6, -242.8], look: 'cop', w: .8 },
        { t: 2.3, p: [3244.6, 1.8, -243.3], look: 'cal', w: .3 }, { t: 3.3, p: [3246.3, 1.7, -243.9], look: 'cal', w: .9, fov: 40 }, { t: 5.7, p: [3246.95, 1.62, -244.25], look: 'cal', w: .9, fov: 38 },
        { t: 6.5, p: [3248.2, .85, -242.9], look: 'sq', w: .6 }, { t: 7.9, p: [3251.2, .8, -242.95], look: 'sq', w: .8 },
        { t: 8.7, p: [3252.7, 1.55, -244.0], look: 'keeper', w: .8 }, { t: 9.6, p: [3253.7, 1.6, -243.9], look: 'keeper', w: .8 },
        { t: 10.4, p: [3256.3, 1.55, -243.0], look: 'dizzy1', w: .85 }, { t: 11.75, p: [3259.0, 1.55, -242.3], look: 'dizzy2', w: .7 } ] },
      { name: 'ray', in: 'dissolve', fov: 42, pts: [   // carried east + left onto Ray's lawn
        { t: 11.75, p: [3266.8, 1.9, -240.2], look: 'ray', w: .5 }, { t: 13.2, p: [3271.7, 1.65, -238.3], look: 'ray', w: .95 }, { t: 14.7, p: [3272.7, 1.65, -237.6], look: 'certs', w: .6 },
        { t: 15.6, p: [3273.6, 1.55, -237.0], look: 'neigh', w: .9 }, { t: 16.5, p: [3272.4, 1.75, -236.8], look: 'boy', w: 1 }, { t: 17.6, p: [3271.2, 1.72, -236.2], look: 'boy', w: 1, fov: 36 } ] },
      { name: 'living', in: 'dissolve', fov: 44, pts: [   // in through the living-room window, at the couch, then on through the doorway to the front door
        { t: 17.6, p: [3226.9, 2.05, -232.9], look: 'boy', w: .5 }, { t: 18.6, p: [3226.1, 1.98, -229.9], look: 'boy', w: .95 }, { t: 20.4, p: [3225.0, 1.92, -228.7], look: 'boy', w: 1, fov: 38 },
        { t: 21.3, p: [3222.6, 2.1, -227.6], look: 'tasha', w: .6 }, { t: 21.9, p: [3221.4, 2.15, -226.8], look: 'tasha', w: 1, fov: 44 }, { t: 22.95, p: [3221.3, 2.15, -227.2], look: 'tasha', w: 1 },
        { t: 24.2, p: [3221.05, 2.2, -227.6], look: 'tasha', w: 1, fov: 40 }, { t: 25.1, p: [3220.82, 2.05, -228.15], look: 'boy', w: 1, fov: 36 }, { t: 25.95, p: [3220.75, 2.05, -228.35], look: 'boy', w: 1, fov: 36 },
        { t: 27.2, p: [3220.15, 2.02, -228.45], look: 'tasha', w: 1, fov: 36 }, { t: 28.45, p: [3220.3, 2.05, -228.6], look: 'tasha', w: 1, fov: 36 },
        { t: 28.9, p: [3219.85, 2.05, -228.3], look: 'boy', w: 1, fov: 38 }, { t: 29.25, p: [3219.8, 2.05, -228.6], look: 'boy', w: 1, fov: 38 }, { t: 29.45, p: [3219.7, 2.6, -228.0], look: null, w: 0 } ] },
      { name: 'bedroom', in: 'dissolve', fov: 46, pts: [   // up the stairs: through the open bedroom door into the room (night)
        { t: 29.45, p: [3229.95, 6.35, -225.2], look: 'bed', w: .5 }, { t: 30.7, p: [3232.5, 6.8, -228.1], look: 'bed', w: 1, fov: 46 },
        { t: 31.45, p: [3230.8, 6.4, -228.9], look: 'plate', w: 1, fov: 40 }, { t: 31.95, p: [3231.25, 7.45, -229.05], look: 'clock', w: 1, fov: 36 }, { t: 32.5, p: [3230.75, 7.3, -229.55], look: 'clock', w: 1, fov: 34 },
        { t: 33.75, p: [3231.9, 6.3, -228.6], look: 'bed', w: 1, fov: 36 }, { t: 34.55, p: [3230.95, 6.05, -229.5], look: 'door', w: 1, fov: 48 }, { t: 35.3, p: [3230.8, 6.05, -229.4], look: 'door', w: 1, fov: 48 },
        { t: 36.9, p: [3231.93, 6.4, -227.98], look: 'clock', w: .9, fov: 46 }, { t: 38.6, p: [3232.2, 6.43, -229.85], look: 'cop2', w: 1, fov: 48 },
        { t: 40.5, p: [3231.7, 6.4, -229.6], look: 'cop', w: 1, fov: 36 },
        { t: 41.3, p: [3231.2, 6.4, -230.85], look: null, w: 0, fov: 50 } ] },
      { name: 'ray2', in: 'dissolve', fov: 44, pts: [   // out of the window, across to Ray's: he cries, runs in, the door slams on the lens
        { t: 41.3, p: [3276.9, 2.7, -240.4], look: 'ray', w: .7 }, { t: 42.7, p: [3277.2, 1.85, -235.8], look: 'ray', w: 1, fov: 38 },
        { t: 44.2, p: [3278.2, 1.7, -232.4], look: 'rdoor', w: .8 }, { t: 45.6, p: [3278.3, 1.7, -230.9], look: 'rdoor', w: 1 } ] },
    ];
    flyRig = cameraRig(flyShots(segs, { lookAt }), { drift: .6, shakes: [{ t: .34, amp: .7, dur: .35 }, { t: 35.35, amp: 1, dur: .45 }, { t: 44.2, amp: .8, dur: .35 }] });
  }
  const rig = cameraRig(planned, { drift: 1, shakes: [{ t: 1.38, amp: .7, dur: .35 }, { t: 19.85, amp: .22, dur: 1.1 }, { t: 35.35, amp: 1, dur: .45 }, { t: 35.66, amp: .25, dur: .18 }, { t: 43.42, amp: .5, dur: .3 }] });   // X: strain tremble on 'strong', door-sag thump at the shrug
  const cam = new THREE.PerspectiveCamera(36, w / h, .15, 400);
  const shotAt = t => SH.slice().reverse().find(q => t >= q.t) || SH[0];
  let curT = 0;
  const before = () => { const s = shotAt(curT), sp = OBJ[s.who] ? OBJ[s.who]().p : A[s.who].a.root.position; LOOK.follow(cam, { x: sp.x, y: OBJ[s.who] ? sp.y - 1.45 : sp.y, z: sp.z, focusY: s.size === 'feet' ? .5 : s.size === 'close' || s.size === 'xclose' ? 1.6 : 1.35 }); cam.updateMatrixWorld(true); };
  const update = t => {
    curT = t; const s = shotAt(t); light(t, s); S.update(t); propsAll(t);
    const o = globalThis.VIEW || opts;
    if (o.camP) { cam.position.set(...o.camP); cam.lookAt(...o.camL); cam.fov = o.fov || 36; cam.updateProjectionMatrix(); }
    else (flyRig || rig).apply(cam, t);
    LOOK.sky.position.copy(cam.position); before(); return true;
  };
  update(opts.t ?? 0);
  return { camera: cam, sun: LOOK.sun, post, update, before, rig: (opts.camP || globalThis.VIEW) ? null : (flyRig || rig), mixTime: t => (SH.slice().reverse().find(q => t >= q.t) || SH[0]).t - .02, paint2d, dbg: { A, T, town: T.root, scene, clock, cam, rig } };
}
