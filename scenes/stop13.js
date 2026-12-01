// STOP 13 (remake experiment, Xavier 2026-12-01): "In this town, you never fall asleep on the school bus."
// Voice: topics/stop13/voice/take1.mp3 (Fish, 204.59 s). Beat map: topics/stop13/SHOTS.md. Shots are ANCHORED to phrases in
// the take (searched in order), so every cut sits on the word it belongs to and durations follow the voice.
// World: the town (House A + lot B street). One bus (interior + cab + exterior skin = one group) parked in the near lane at
// lot B; it drives (DX) for the drive-bys / arrival / departure / return, and everyone inside rides with it.
import * as THREE from 'three';
import { stage } from '../engine/act.js';
import { buildTown } from '../engine/sets/town.js';
import { dayLook, paintSky } from '../engine/look.js';
import { hingeDoor, suitcase } from '../engine/sets/clapset.js';
import { handPhone } from '../engine/sets/town_board_set.js';
import * as NB from '../engine/sets/nut_ban_set.js';
import { busInterior } from '../engine/sets/new_body_set.js';
import * as S13 from '../engine/sets/stop13_set.js';
import { limbTo } from '../engine/r6pose.js';
import { LAYOUT } from '../engine/r6.js';
import { flapTrack } from '../engine/lipsync.js';
import { cameraRig } from '../engine/camera.js';
import { planShots, validate } from '../engine/shots.js';

const J = async p => (await fetch(new URL(p, document.baseURI))).json();
export const DUR = 204.6;
const N = Math.PI, lerp = (a, b, k) => a + (b - a) * k, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
const fa = (part, hand, elbow, root = {}) => limbTo(part, root, hand, elbow);
const BUS = { x: 3276, z: -243.2, ry: N / 2 };                 // near lane at lot B: nose +x, door (local -x) faces the houses (+z)
const HA = { door: [3220.84, -231.39] };
const ROOM = { x0: 3228.94, x1: 3233.16, z0: -231.14, z1: -226.38, y: 4.83 };
const BDOOR = [3229.94, 4.83 + 1.32, -226.55], BED = [3230.35, -230.05], UP = 4.83 - .45;
const KID = .78, EDITH = .64;                                   // child scales (Xavier: kids = our models sized down)

// ---------------- poses ----------------
const legsEasy = { legL: { r: [0.04, 0, 0.03], o: [0.01, 0, 0.02] }, legR: { r: [-0.06, 0, -0.05], o: [-0.02, 0.01, -0.03] } };
const sit = { legL: { r: [-0.093, 0.057, 0.063], o: [0.028, 0.061, 0.309] }, legR: { r: [-0.023, 0.092, -0.169], o: [-0.056, 0.044, 0.336] }, root: { x: 0.017, y: -0.06, z: -0.033 } };   // Xavier's hip-as-butt sit
const P = {
  relaxed: { ...legsEasy, armL: { r: [-0.14, 0, 0.0] }, armR: { r: [0.1, 0, 0.01] }, head: { r: [0.04, 0.12, 0.02] }, root: { x: 0.03, rz: 0.03 } },
};
P.sit = t => ({ ...sit, armL: { r: [-.55, 0, .12] }, armR: { r: [-.5, 0, -.1] }, head: { r: [.04 + .02 * Math.sin(t * 1.3), .1 * Math.sin(t * .4), 0] } });
P.sitLook = t => ({ ...sit, armL: { r: [-.5, 0, .14] }, armR: { r: [-.55, 0, -.12] }, head: { r: [-.02, .55 * Math.sin(t * .9), .04] }, root: { ...sit.root, ry: .12 * Math.sin(t * .9) } });   // eyes around the bus
P.sitDoze = t => ({ ...sit, armL: { r: [-.35, 0, .1] }, armR: { r: [-.3, 0, -.08] }, head: { r: [.55 + .05 * Math.sin(t * 1.6), .2, .32] }, root: { ...sit.root, rz: .1, rx: .06 } });   // slumped, head lolled
P.sitSleepWin = t => ({ ...sit, armL: { r: [-.3, 0, .1] }, armR: { r: [-.25, 0, -.08] }, head: { r: [.2, 0, .5 + .03 * Math.sin(t * 1.4)] }, root: { ...sit.root, rz: .16 } });   // head on the window
P.sitDip = t => { const k = sm((t % 2.4) / 1.6); return { ...sit, armL: { r: [-.5, 0, .12] }, armR: { r: [-.45, 0, -.1] }, head: { r: [.15 + .5 * k, 0, .08 * k] }, root: { ...sit.root, rx: .05 * k } }; };
P.sitJolt = { ...sit, armL: { r: [-.9, 0, .45], o: [0, .05, 0] }, armR: { r: [-.85, 0, -.5], o: [0, .05, 0] }, head: { r: [-.25, 0, 0] }, root: { ...sit.root, rx: -.12 } };
P.sitShove = { ...sit, armL: fa('armL', [.62, .85, .25], [.45, 1.0, .1], sit.root), armR: { r: [-.4, 0, -.1] }, head: { r: [0, .45, .1] }, root: { ...sit.root, rz: .1 } };   // shoves the boy's shoulder (boy on his LEFT)
P.sitBored = t => ({ ...sit, armL: { r: [-.25, 0, .3] }, armR: fa('armR', [-.2, .95, .35], [-.35, .9, .1], sit.root), head: { r: [.12, -.35, -.18 + .03 * Math.sin(t)] }, root: { ...sit.root, rz: -.06 } });   // chin on fist, alone
P.sitSleepy = t => ({ ...sit, armL: { r: [-.4, 0, .1] }, armR: { r: [-.38, 0, -.1] }, head: { r: [.18 + .12 * sm((t % 3) / 3), 0, .14] }, root: { ...sit.root, rz: .05 } });
P.sitWake = { ...sit, armL: { r: [-.7, -.2, .35] }, armR: { r: [-.65, .2, -.38] }, head: { r: [-.1, .4, 0] }, root: { ...sit.root, rx: -.08 } };
P.sitWin = t => ({ ...sit, armL: { r: [-.6, 0, .2] }, armR: { r: [-.55, 0, -.15] }, head: { r: [.02, -.9, .05] }, root: { ...sit.root, ry: -.25 } });   // turned to the window (on his left)
P.sitShaky = t => ({ ...sit, armL: fa('armL', [.12, .78, .42], [.38, .9, .2], sit.root), armR: fa('armR', [-.12, .78, .42], [-.38, .9, .2], sit.root), head: { r: [.25, 0, .02 * Math.sin(t * 30)] } });   // clutching the suitcase on her lap
P.stand = t => ({ ...legsEasy, armL: { r: [-.15, 0, .08] }, armR: { r: [-.1, 0, -.06] }, head: { r: [.03, .06 * Math.sin(t * .7), 0] }, root: { rz: .02 * Math.sin(t * .6) } });
P.standAfraid = t => ({ legL: { r: [.12, 0, .06] }, legR: { r: [-.15, 0, -.08] }, armL: { r: [-.45, 0, .35] }, armR: { r: [-.4, 0, -.32] }, head: { r: [-.06, 0, .02 * Math.sin(t * 22)] }, root: { rx: -.08, z: -.03 } });
P.yell = t => ({ legL: { r: [-.2, 0, .06] }, legR: { r: [.22, 0, -.08] }, armR: fa('armR', [-.25 + .04 * Math.sin(t * 14), 1.35, .62], [-.36, 1.3, .2]), armL: { r: [-.55, 0, .5] }, head: { r: [-.15, 0, 0] }, root: { rx: .16 } });
P.lookOut = t => ({ ...legsEasy, armL: fa('armL', [.3, 1.0, .45], [.42, 1.1, .15]), armR: { r: [-.2, 0, -.1] }, head: { r: [-.02, -.6, 0] }, root: { ry: -.2 } });   // hand on the window, looking left
P.gesture = t => ({ ...legsEasy, armR: fa('armR', [-.45, .95, .55], [-.38, 1.15, .2]), armL: { r: [-.15, 0, .1] }, head: { r: [.15, .3, 0] }, root: { ry: .15 } });   // offering the seat (arm out, palm to it)
P.firm = t => ({ legL: { r: [-.1, 0, .05] }, legR: { r: [.12, 0, -.06] }, armR: fa('armR', [-.2, 1.05, .6], [-.35, 1.2, .2]), armL: { r: [-.1, 0, .1] }, head: { r: [.12, 0, 0] }, root: { rx: .08 } });   // pointing her into the seat
P.stepDown = t => ({ legL: { r: [-.55, 0, .04] }, legR: { r: [.25, 0, -.05] }, armL: { r: [-.25, 0, .3] }, armR: fa('armR', [-.45, 1.25, .1], [-.42, 1.4, .0]), head: { r: [.3, 0, 0] }, root: { rx: .1 } });   // hand on the rail
P.curbSit = t => ({ legL: { r: [-1.45, 0, .1], o: [0, 0, .12] }, legR: { r: [-1.4, 0, -.1], o: [0, 0, .12] }, armL: { r: [-.85, 0, .25] }, armR: { r: [-.8, 0, -.25] }, head: { r: [.25 + .03 * Math.sin(t * .8), 0, 0] }, root: { y: -.98, rx: .15 } });   // arms round the knees
P.curbCry = t => ({ ...P.curbSit(t), head: { r: [.5, 0, .05 * Math.sin(t * 9)] }, armL: { r: [-1.25, 0, .35] }, armR: { r: [-1.2, 0, -.35] } });
P.porchSit = t => ({ legL: { r: [-1.35, 0, .08] }, legR: { r: [-1.3, 0, -.1] }, armL: { r: [-.35, 0, .2] }, armR: { r: [-.3, 0, -.15] }, head: { r: [.02, .15 * Math.sin(t * .5), 0] }, root: { y: -.98 } });
P.swingSit = t => ({ ...sit, armL: { r: [-2.6, 0, .22], o: [0, .1, 0] }, armR: { r: [-2.6, 0, -.22], o: [0, .1, 0] }, head: { r: [.05, 0, 0] } });   // hands up on the chains
P.waitBag = t => ({ legL: { r: [-1.35, 0, .08] }, legR: { r: [-1.3, 0, -.1] }, armL: fa('armL', [.14, .3, .35], [.36, .55, .15], { y: -.98 }), armR: fa('armR', [-.14, .3, .35], [-.36, .55, .15], { y: -.98 }), head: { r: [-.05, 0, 0] }, root: { y: -.98 } });
P.edithStand = t => ({ ...legsEasy, armL: fa('armL', [.18, .62, .3], [.36, .8, .1]), armR: fa('armR', [-.18, .62, .3], [-.36, .8, .1]), head: { r: [-.35, 0, .03 * Math.sin(t * .8)] } });   // hands clasped, looking up at the bus
P.edithPoint = t => ({ ...legsEasy, armR: fa('armR', [-.3, 1.55, .7], [-.38, 1.4, .25]), armL: { r: [-.1, 0, .1] }, head: { r: [-.35, 0, 0] } });
P.edithOne = t => ({ ...legsEasy, armR: fa('armR', [-.18, 1.35, .35], [-.36, 1.15, .1]), armL: { r: [-.1, 0, .1] }, head: { r: [-.3, 0, 0] } });   // one finger up
P.edithCry = t => ({ ...legsEasy, armL: fa('armL', [.1, 1.5, .25], [.36, 1.2, .1]), armR: fa('armR', [-.1, 1.5, .25], [-.36, 1.2, .1]), head: { r: [.3, 0, .05 * Math.sin(t * 9)] } });   // hands to her face
P.glass = t => ({ ...sit, armL: fa('armL', [.25, 1.25, .35], [.42, 1.0, .1], sit.root), armR: fa('armR', [-.05, 1.3, .4], [-.36, 1.0, .15], sit.root), head: { r: [-.05, -.9, .06 * Math.sin(t * 8)] }, root: { ...sit.root, ry: -.3 } });   // hands + face on the window
P.driverSit = t => ({ ...sit, armL: fa('armL', [.2, .98, .52], [.36, .85, .2], sit.root), armR: fa('armR', [-.2, .98, .52], [-.36, .85, .2], sit.root), head: { r: [.18, 0, 0] } });   // hands on the wheel, head down
P.driverTurn = t => ({ ...P.driverSit(t), head: { r: [.12, -1.45 * sm(cl(t % 100)), 0] } });
P.driverShrug = { ...sit, armL: { r: [-.9, -.4, .9], o: [0, .08, 0] }, armR: { r: [-.85, .4, -.85], o: [0, .08, 0] }, head: { r: [-.05, .5, .15] }, root: { ...sit.root, ry: .4 } };
P.doorMom = t => ({ ...legsEasy, armL: fa('armL', [.25, 1.15, .1], [.38, 1.2, -.1]), armR: fa('armR', [-.05, 1.5, .3], [-.36, 1.2, .1]), head: { r: [.15, 0, .04 * Math.sin(t * 6)] } });   // hand on the frame, hand to her mouth
P.momDoor = t => ({ ...legsEasy, armR: fa('armR', [-.3, 1.25, .5], [-.36, 1.2, .15]), armL: { r: [-.15, 0, .1] }, head: { r: [.15, 0, 0] } });
P.momGasp = t => ({ legL: { r: [.15, 0, .06] }, legR: { r: [-.18, 0, -.06] }, armL: fa('armL', [.06, 1.5, .3], [.36, 1.2, .1]), armR: fa('armR', [-.06, 1.48, .3], [-.36, 1.2, .1]), head: { r: [-.05, 0, 0] }, root: { rx: -.1 } });
P.oldDrive = t => ({ ...P.driverSit(t), head: { r: [.02, -.55, 0] } });   // she turns to the door, to him
P.board = t => ({ legL: { r: [-.5 * Math.sin(t * 7), 0, .04] }, legR: { r: [.5 * Math.sin(t * 7), 0, -.04] }, armL: { r: [.35 * Math.sin(t * 7), 0, .1] }, armR: { r: [-.35 * Math.sin(t * 7), 0, -.1] }, head: { r: [-.1, 0, 0] } });
P.bedPhone = t => ({ legL: { r: [-1.5708, 0, .04] }, legR: { r: [-1.5708, 0, -.06], o: [0, .01 * Math.sin(t * 9), 0] }, armR: { r: [-1.25, .25, -.15], o: [-.04, .05, .06] }, armL: { r: [-1.2, -.25, .15], o: [.04, .05, .06] }, head: { r: [.3, 0, 0] }, root: { y: -.68, rx: -.18 } });   // gaming, both thumbs on the phone

// ---------------- the shot list (a = the phrase the cut lands on) ----------------
// who: actor or OBJ key; tod: day / night / dawn; cam.b = bus-local camera (moves with the bus).
const SHOTS = [
  // ===== HOOK: the day bus, a kid asleep in the back row =====
  { a: 'In this town', who: 'dozer', size: 'full', move: 'punch', speed: 2.2, tod: 'day', cam: { b: 1, ps: [[.05, 2.85, 2.6], [.0, 2.3, -2.4], [-.15, 2.05, -4.6]], ls: ['who', 'who', 'who'], fov: 40 } },
  { a: 'never fall asleep', who: 'dozer', size: 'close', angle: 'high', move: 'push', speed: .6, tod: 'day', cam: { b: 1, p0: [-.25, 2.2, -5.15], p1: [-.45, 2.1, -5.5], l: 'who', fov: 30 } },
  { a: 'Fall asleep, and', who: 'dozer', size: 'xclose', move: 'truckL', speed: 1.4, tod: 'day', cam: { b: 1, p0: [-.75, 1.98, -5.7], p1: [-.35, 1.98, -5.78], l: 'who', fov: 26 } },
  { a: 'to stop 13', who: 'sign', size: 'medium', angle: 'low', move: 'craneUp', speed: .4, tod: 'night', in: 'dissolve' },
  // ===== lore =====
  { a: 'You see, our bus', who: 'map', size: 'close', move: 'truckR', speed: 1.2, tod: 'day', in: 'dissolve', cam: { b: 1, p0: [-.7, 2.42, -6.6], p1: [-.7, 2.42, -5.2], l: 'mapL', fov: 30 } },
  { a: '12.', who: 'map', size: 'xclose', move: 'punch', speed: 2.0, tod: 'day', cam: { b: 1, p0: [-1.0, 2.45, -3.7], p1: [-1.5, 2.45, -4.15], l: 'map13', fov: 24 } },
  { a: 'But everyone knows', who: 'k5', size: 'wide', angle: 'high', move: 'pull', speed: .5, tod: 'day', cam: { b: 1, p0: [.1, 2.45, 4.6], p1: [.1, 2.6, 5.4], l: 'busMid', fov: 48 } },
  { a: 'Miss your stop', who: 'dozer', size: 'close', move: 'orbitL', speed: 1.0, tod: 'day', cam: { b: 1, p0: [-.1, 2.05, -5.35], p1: [-.55, 2.05, -5.25], l: 'who', fov: 30 } },
  { a: 'the bus keeps driving', who: 'bus', size: 'wide', angle: 'low', move: 'track', speed: .3, tod: 'night', in: 'dissolve', cam: { p0: [3234, 1.2, -239.0], p1: [3237, 1.25, -239.0], l: 'busF', fov: 46 } },
  { a: 'To a stop', who: 'bus', size: 'full', move: 'pull', speed: 1.2, tod: 'night', cam: { p0: [3228, 2.2, -243.4], p1: [3226, 2.6, -243.4], l: 'busB', fov: 40 } },
  { a: 'Stop 13. Kids', who: 'sign', size: 'close', angle: 'low', move: 'punch', speed: 2.0, tod: 'night', in: 'dissolve' },
  { a: 'Kids who reach', who: 'posters', size: 'medium', angle: 'low', move: 'craneUp', speed: .7, tod: 'night', in: 'dissolve' },
  { a: 'It happens every', who: 'posters', size: 'close', move: 'truckL', speed: 1.3, tod: 'night' },
  { a: 'Some kid dozes', who: 'dozer', size: 'medium', angle: 'high', move: 'push', speed: .5, tod: 'day', in: 'dissolve', cam: { b: 1, p0: [.25, 2.65, -4.4], p1: [.05, 2.5, -4.85], l: 'who', fov: 36 } },
  { a: 'The driver swears', who: 'driver', size: 'medium', move: 'orbitR', speed: 1.2, tod: 'day', cam: { rel: { d0: 1.0, h: .12, az: -40, lat: -.15, fov: 46 } } },
  { a: 'But no front door', who: 'doormom', size: 'full', angle: 'low', move: 'pull', speed: .5, tod: 'night', in: 'dissolve', cam: { rel: { d0: 1.5, d1: 1.9, h: .15, az: 20, ly: -.15, fov: 36 } } },
  // ===== bus buddies =====
  { a: "That's why bus buddies", who: 'buddy', size: 'medium', move: 'truckR', speed: 1.0, tod: 'day', in: 'dissolve', cam: { b: 1, p0: [-.6, 1.95, -.1], p1: [-.6, 1.95, .5], l: 'pair', fov: 36 } },
  { a: 'Everyone watches', who: 'k8', size: 'wide', angle: 'high', move: 'orbitL', speed: .4, tod: 'day', cam: { b: 1, p0: [1.1, 2.6, 4.9], p1: [-.9, 2.6, 4.9], l: 'busMid', fov: 50 } },
  { a: 'The moment a head', who: 'boy', size: 'close', move: 'push', speed: 1.4, tod: 'day', cam: { b: 1, p0: [-.25, 1.95, -.5], p1: [.05, 1.93, -.9], l: 'who', fov: 30 } },
  { a: 'wake up', who: 'boy', size: 'medium', move: 'punch', speed: 2.4, tod: 'day', cam: { b: 1, p0: [-.9, 2.15, .6], p1: [-.7, 2.05, .15], l: 'pair', fov: 36 } },
  { a: "There's even a sign", who: 'nosign', size: 'wide', move: 'whoosh', speed: 1.3, tod: 'day', cam: { b: 1, p0: [0, 2.0, -1.5], p1: [0, 2.2, 3.4], l: 'nosignL', fov: 40 } },
  { a: 'No sleeping', who: 'nosign', size: 'close', move: 'push', speed: .4, tod: 'day', cam: { b: 1, p0: [0, 2.55, 5.4], p1: [0, 2.6, 6.1], l: 'nosignL', fov: 30 } },
  { a: 'Ever.', who: 'nosign', size: 'xclose', angle: 'low', move: 'punch', speed: 2.0, tod: 'day', cam: { b: 1, p0: [.25, 2.3, 6.2], p1: [.25, 2.4, 6.75], l: 'nosignE', fov: 24 } },
  // ===== the slip =====
  { a: 'Last Tuesday', who: 'boy', size: 'medium', move: 'truckL', speed: .6, tod: 'day', cam: { b: 1, p0: [-.7, 2.0, .6], p1: [-.7, 2.0, -.1], l: 'pairB', fov: 36 } },
  { a: 'And me?', who: 'boy', size: 'close', move: 'push', speed: 1.4, tod: 'day', cam: { b: 1, p0: [-.1, 1.98, -.55], p1: [.1, 1.96, -.85], l: 'who', fov: 30 } },
  { a: "I'd been gaming", who: 'gamer', size: 'medium', angle: 'high', move: 'orbitR', speed: .6, tod: 'room', in: 'dissolve', cam: { p0: [3232.5, 6.75, -228.6], p1: [3232.7, 6.7, -229.4], l: 'clockW', fov: 40 } },
  { a: 'The bus felt warm', who: 'boy', size: 'close', move: 'pull', speed: 1.0, tod: 'day', in: 'dissolve', cam: { b: 1, p0: [-.2, 1.96, -.95], p1: [-.35, 1.98, -.6], l: 'who', fov: 32 } },
  { a: 'So warm.', who: 'boy', size: 'xclose', move: 'push', speed: 1.5, tod: 'day', cam: { b: 1, p0: [.4, 1.92, -1.25], p1: [.55, 1.9, -1.55], l: 'who', fov: 26 } },
  { a: 'I shut my eyes', who: 'boy', size: 'close', angle: 'high', move: 'craneDown', speed: .5, tod: 'day', cam: { b: 1, p0: [-.1, 2.3, -.55], p1: [-.05, 2.05, -.85], l: 'who', fov: 30 } },
  // ===== night: the empty bus =====
  { a: 'When they opened', who: 'boy', size: 'wide', move: 'pull', speed: 1.3, tod: 'night', cam: { b: 1, p0: [.6, 1.9, -1.4], p1: [.2, 2.4, 3.8], l: 'who', fov: 44 } },
  { a: 'Outside was pitch', who: 'boy', size: 'medium', move: 'truckR', speed: .5, tod: 'night', cam: { b: 1, p0: [.0, 2.0, -3.2], p1: [-.3, 2.0, -3.4], l: 'winOut', fov: 36 } },
  { a: 'My watch said', who: 'watch', size: 'xclose', move: 'push', speed: 1.4, tod: 'night' },
  { a: 'It is never', who: 'boy', size: 'close', move: 'orbitL', speed: .8, tod: 'night', cam: { b: 1, p0: [-.35, 1.98, -.7], p1: [.15, 1.96, -.95], l: 'who', fov: 30 } },
  { a: 'and the bus was still', who: 'bus', size: 'wide', angle: 'low', move: 'track', speed: 1.6, tod: 'night', in: 'dissolve', cam: { p0: [3250, 1.1, -236.2], p1: [3254, 1.2, -236.2], l: 'busF', fov: 48 } },
  { a: 'I sprinted up', who: 'boy', size: 'full', move: 'pull', speed: .4, tod: 'night', in: 'dissolve', cam: { b: 1, ps: [[0, 2.1, 6.4], [0, 2.05, 5.6]], ls: ['who', 'who'], fov: 42 } },
  { a: 'The driver looked', who: 'ghost', size: 'medium', move: 'push', speed: 1.2, tod: 'night', cam: { b: 1, p0: [.2, 2.05, 3.8], p1: [.5, 2.0, 4.7], l: 'ghostH', fov: 34 } },
  { a: 'No, that was', who: 'boy', size: 'close', angle: 'low', move: 'punch', speed: 2.0, tod: 'night', cam: { b: 1, p0: [-.45, 1.75, 7.6], p1: [-.35, 1.78, 7.35], l: 'who', fov: 38 } },
  { a: 'The uniform', who: 'ghost', size: 'close', move: 'craneUp', speed: .8, tod: 'night', cam: { b: 1, p0: [.9, 1.45, 7.95], p1: [.9, 1.7, 7.95], l: 'ghostT', fov: 30 } },
  { a: 'Cap pulled', who: 'ghost', size: 'xclose', angle: 'low', move: 'push', speed: .5, tod: 'night', cam: { b: 1, p0: [1.05, 1.68, 8.0], p1: [1.2, 1.72, 8.02], l: 'ghostH', fov: 26 } },
  { a: 'and the hands', who: 'ghost', size: 'xclose', move: 'truckL', speed: 1.4, tod: 'night', cam: { b: 1, p0: [1.0, 1.7, 7.35], p1: [1.15, 1.7, 7.5], l: 'wheel', fov: 26 } },
  { a: 'Stop the bus', who: 'boy', size: 'medium', angle: 'low', move: 'punch', speed: 2.4, tod: 'night', cam: { b: 1, p0: [-.45, 1.6, 7.9], p1: [-.35, 1.65, 7.7], l: 'who', fov: 50 } },
  { a: 'You passed', who: 'boy', size: 'close', move: 'truckR', speed: .6, tod: 'night', cam: { b: 1, p0: [.3, 1.98, 7.65], p1: [.1, 1.98, 7.7], l: 'who', fov: 40 } },
  { a: 'Everyone passes', who: 'ghost', size: 'close', angle: 'high', move: 'push', speed: 1.4, tod: 'night', cam: { b: 1, p0: [.8, 1.95, 8.0], p1: [1.0, 1.9, 8.02], l: 'ghostH', fov: 30 } },
  { a: 'Eventually', who: 'ghost', size: 'xclose', angle: 'low', move: 'pull', speed: .5, tod: 'night', cam: { b: 1, p0: [1.2, 1.72, 8.05], p1: [1.35, 1.74, 8.05], l: 'ghostH', fov: 24 } },
  // ===== Stop 13 =====
  { a: 'The bus slowed', who: 'bus', size: 'wide', angle: 'low', move: 'track', speed: 1.0, tod: 'night', in: 'dissolve', cam: { p0: [3292, 1.1, -239.6], p1: [3291.5, 1.15, -239.6], l: 'busF', fov: 44 } },
  { a: 'Through the window', who: 'boy', size: 'medium', move: 'truckL', speed: 1.4, tod: 'night', cam: { b: 1, p0: [.6, 2.0, 2.6], p1: [.6, 2.0, 3.2], l: 'who', fov: 36 } },
  { a: 'Bent.', who: 'sign', size: 'close', move: 'truckR', speed: .5, tod: 'night', cam: { b: 1, p0: [-1.9, 2.1, 4.4], p1: [-2.0, 2.1, 4.9], l: 'signH', fov: 32 } },
  { a: 'Stop 13. The', who: 'sign', size: 'xclose', angle: 'low', move: 'punch', speed: 2.0, tod: 'night' },
  { a: 'The doors hissed', who: 'door', size: 'full', angle: 'low', move: 'pull', speed: .6, tod: 'night', cam: { p0: [3283.6, .9, -238.2], p1: [3283.3, 1.0, -238.6], l: 'door', fov: 40 } },
  { a: 'And outside', who: 'boy', size: 'medium', move: 'push', speed: 1.4, tod: 'night', cam: { b: 1, p0: [-.4, 2.05, 7.3], p1: [-.9, 2.0, 7.0], l: 'street', fov: 40 } },
  { a: 'A completely normal', who: 'street', size: 'wide', angle: 'high', move: 'craneDown', speed: .5, tod: 'night', cam: { p0: [3284.2, 3.6, -238.4], p1: [3283.8, 2.8, -238.2], l: 'street', fov: 50 } },
  { a: 'Houses, mailboxes', who: 'wren', size: 'close', move: 'truckL', speed: 1.2, tod: 'night' },
  { a: 'a swing set', who: 'swing', size: 'full', move: 'push', speed: .5, tod: 'night' },
  { a: 'And kids.', who: 'kS1', size: 'medium', angle: 'low', move: 'punch', speed: 1.8, tod: 'night', cam: { rel: { d0: 2.4, d1: 1.4, h: -.15, az: 15, fov: 34 } } },
  { a: 'Dozens of kids', who: 'street', size: 'wide', move: 'pull', speed: .6, tod: 'night', cam: { p0: [3282.4, 2.2, -238.2], p1: [3282.7, 2.6, -238.9], l: 'kidsC', fov: 50 } },
  { a: 'On porches', who: 'kP1', size: 'medium', move: 'truckR', speed: 1.4, tod: 'night', cam: { rel: { d0: 2.6, h: .1, az: 25, lat: .8, fov: 36 } } },
  { a: 'on curbs', who: 'kC1', size: 'medium', angle: 'high', move: 'push', speed: .5, tod: 'night', cam: { rel: { d0: 2.4, d1: 2.0, h: .5, az: -15, fov: 36 } } },
  { a: 'on the swings', who: 'kS2', size: 'full', angle: 'low', move: 'orbitR', speed: 1.2, tod: 'night', cam: { rel: { d0: 3.0, h: .1, az: -50, lat: -.5, fov: 38 } } },
  { a: 'Wearing old', who: 'kC1', size: 'close', move: 'pull', speed: .5, tod: 'night', cam: { rel: { d0: 1.0, d1: 1.4, h: .05, az: 10, fov: 30 } } },
  { a: 'Some from the 90s', who: 'kC2', size: 'medium', move: 'truckL', speed: 1.3, tod: 'night', cam: { rel: { d0: 2.0, h: .35, az: 25, lat: .6, fov: 34 } } },
  { a: 'some from the 70s', who: 'kP1', size: 'close', angle: 'low', move: 'push', speed: .6, tod: 'night', cam: { rel: { d0: 1.5, d1: 1.1, h: -.2, az: -10, fov: 30 } } },
  { a: "One girl's dress", who: 'edith', size: 'full', move: 'craneUp', speed: 1.2, tod: 'night', cam: { rel: { d0: 3.0, h: -.4, dh: .7, az: 10, ly: -.4, fov: 36 } } },
  { a: 'All of them just', who: 'street', size: 'wide', angle: 'high', move: 'pull', speed: .4, tod: 'night', cam: { p0: [3283.4, 3.2, -238.3], p1: [3283.6, 3.9, -238.8], l: 'kidsC', fov: 52 } },
  { a: 'Backpacks in', who: 'kC3', size: 'close', move: 'truckR', speed: 1.3, tod: 'night', cam: { rel: { d0: 1.4, h: -.1, az: 25, lat: .4, ly: -.45, fov: 30 } } },
  { a: 'eyes locked', who: 'kC2', size: 'xclose', move: 'push', speed: .5, tod: 'night', cam: { rel: { d0: .9, d1: .75, h: .75, az: 20, ly: -.05, fov: 30 } } },
  { a: "Don't step off", who: 'edith', size: 'medium', angle: 'high', move: 'punch', speed: 1.6, tod: 'night', cam: { rel: { d0: 1.4, d1: .95, h: .5, az: 0, fov: 36 } } },
  { a: 'The girl in the old', who: 'edith', size: 'full', angle: 'low', move: 'craneDown', speed: .6, tod: 'night', cam: { rel: { d0: 2.8, h: .6, dh: -.6, az: -20, ly: -.35, fov: 36 } } },
  { a: 'Step off once', who: 'edith', size: 'close', move: 'push', speed: 1.2, tod: 'night', cam: { rel: { d0: 1.5, d1: 1.0, h: .1, az: 0, fov: 30 } } },
  { a: 'How long have', who: 'boy', size: 'close', angle: 'high', move: 'truckL', speed: .5, tod: 'night', cam: { p0: [3283.6, 2.3, -239.0], p1: [3283.3, 2.3, -239.0], l: 'who', fov: 30 } },
  { a: 'Since 1964', who: 'wren', size: 'xclose', move: 'punch', speed: 1.8, tod: 'night', cam: { p0: [3279.1, 1.35, -237.4], p1: [3279.4, 1.25, -236.6], l: 'wrenL', fov: 34 } },
  { a: "I'm Edith", who: 'edith', size: 'xclose', angle: 'low', move: 'pull', speed: .4, tod: 'night', cam: { rel: { d0: .8, d1: 1.1, h: -.12, az: -10, fov: 28 } } },
  { a: 'The bus only returns', who: 'edith', size: 'medium', move: 'orbitL', speed: 1.1, tod: 'night', cam: { rel: { d0: 1.1, h: .3, az: 0, lat: -.25, fov: 38 } } },
  { a: 'It waits for them', who: 'bus', size: 'wide', angle: 'high', move: 'craneDown', speed: .5, tod: 'night', cam: { p0: [3279.2, 4.0, -235.8], p1: [3279.4, 3.2, -236.2], l: 'doorW', fov: 48 } },
  { a: 'At sunrise', who: 'edith', size: 'close', move: 'truckR', speed: 1.3, tod: 'night', cam: { rel: { d0: 1.3, h: .05, az: 0, lat: .15, fov: 30 } } },
  { a: 'With whoever', who: 'boy', size: 'close', angle: 'low', move: 'push', speed: .5, tod: 'night', cam: { b: 1, p0: [-.8, 1.7, 6.0], p1: [-1.1, 1.72, 6.2], l: 'who', fov: 30 } },
  { a: 'But there\'s only room', who: 'edith', size: 'xclose', move: 'punch', speed: 1.8, tod: 'night', cam: { rel: { d0: 1.6, d1: 1.0, h: .1, az: 0, fov: 30 } } },
  { a: 'She pointed', who: 'edith', size: 'medium', angle: 'low', move: 'pull', speed: .5, tod: 'night', cam: { rel: { d0: .95, d1: 1.3, h: -.05, az: 0, ly: -.25, fov: 40 } } },
  { a: 'The seats.', who: 'boy', size: 'medium', move: 'orbitR', speed: 1.4, tod: 'night', cam: { b: 1, p0: [-1.0, 2.0, 7.4], p1: [-.4, 2.0, 7.7], l: 'who', fov: 36 } },
  { a: 'They were gone', who: 'lastseat', size: 'wide', angle: 'high', move: 'push', speed: .4, tod: 'night', cam: { b: 1, p0: [.0, 2.6, 6.6], p1: [.0, 2.5, 5.6], l: 'busMid', fov: 50 } },
  { a: 'Every single seat', who: 'lastseat', size: 'wide', move: 'truckL', speed: 1.4, tod: 'night', cam: { b: 1, p0: [.1, 2.45, -7.2], p1: [.1, 2.35, -6.0], l: 'lastseat', fov: 44 } },
  { a: 'Gone.', who: 'lastseat', size: 'full', angle: 'low', move: 'pull', speed: .5, tod: 'night', cam: { b: 1, p0: [.3, 1.35, 4.9], p1: [.35, 1.5, 4.45], l: 'lastseat', fov: 40 } },
  { a: 'Except one', who: 'lastseat', size: 'close', move: 'punch', speed: 2.0, tod: 'night', cam: { b: 1, p0: [.1, 1.8, 4.4], p1: [-.3, 1.65, 3.9], l: 'lastseat', fov: 32 } },
  { a: 'Edith had waited', who: 'edith', size: 'close', angle: 'high', move: 'push', speed: .5, tod: 'night', cam: { rel: { d0: .75, d1: .65, h: .35, az: 0, fov: 34 } } },
  { a: 'Every time, some new', who: 'boy', size: 'medium', move: 'truckR', speed: 1.3, tod: 'night', cam: { rel: { d0: 1.0, d1: .8, h: .1, az: -20, fov: 32 } } },
  { a: 'That kid goes home', who: 'street', size: 'wide', move: 'pull', speed: .4, tod: 'night', cam: { p0: [3281.0, 1.9, -238.4], p1: [3281.4, 2.3, -239.1], l: 'kidsC', fov: 48 } },
  { a: 'Everyone here stays', who: 'kC1', size: 'close', angle: 'low', move: 'push', speed: 1.2, tod: 'night', cam: { rel: { d0: 1.3, d1: 1.0, h: .8, az: -40, fov: 30 } } },
  { a: 'The driver turned', who: 'ghost', size: 'close', move: 'pull', speed: .5, tod: 'night', cam: { b: 1, p0: [.35, 1.95, 5.7], p1: [.15, 1.98, 5.3], l: 'ghostH', fov: 30 } },
  { a: 'Sunrise in ten', who: 'ghost', size: 'xclose', angle: 'low', move: 'punch', speed: 1.8, tod: 'night', cam: { b: 1, p0: [.8, 1.7, 6.0], p1: [.9, 1.72, 6.35], l: 'ghostH', fov: 26 } },
  { a: 'On or off', who: 'boy', size: 'close', move: 'truckL', speed: .5, tod: 'night', cam: { b: 1, p0: [.3, 1.85, 3.6], p1: [.1, 1.85, 3.9], l: 'who', fov: 30 } },
  { a: 'I looked through', who: 'boy', size: 'medium', angle: 'high', move: 'push', speed: 1.2, tod: 'night', cam: { b: 1, p0: [.6, 2.3, 2.0], p1: [.3, 2.2, 2.4], l: 'who', fov: 38 } },
  { a: "At kids who'd", who: 'street', size: 'wide', move: 'truckR', speed: .4, tod: 'night', cam: { b: 1, p0: [-1.5, 2.05, 2.3], p1: [-1.5, 2.05, 3.0], l: 'kidsC', fov: 44 } },
  { a: 'Then at Edith', who: 'edith', size: 'close', angle: 'high', move: 'punch', speed: 1.6, tod: 'night', cam: { rel: { d0: 2.0, d1: 1.2, h: .5, az: 5, fov: 30 } } },
  { a: 'Nine years old', who: 'edith', size: 'xclose', move: 'pull', speed: .4, tod: 'night', cam: { rel: { d0: .75, d1: 1.0, h: .05, az: -15, fov: 28 } } },
  { a: 'I thought about my mom', who: 'mom', size: 'medium', move: 'push', speed: 1.2, tod: 'room', in: 'dissolve', cam: { rel: { d0: 2.6, d1: 2.0, h: .05, az: 10, fov: 36 } } },
  { a: 'Opening my room', who: 'mom', size: 'close', angle: 'low', move: 'truckL', speed: .5, tod: 'room', cam: { rel: { d0: 1.4, h: .2, az: -40, lat: .4, fov: 30 } } },
  { a: 'Finding an empty', who: 'emptybed', size: 'full', angle: 'high', move: 'pull', speed: 1.4, tod: 'room', cam: { p0: [3230.6, 6.6, -227.3], p1: [3230.6, 6.7, -227.6], l: 'bedL', fov: 52 } },
  { a: 'Ten minutes. Five', who: 'watch', size: 'xclose', move: 'punch', speed: 2.0, tod: 'night', in: 'dissolve' },
  { a: 'Five minutes', who: 'watch', size: 'close', move: 'push', speed: .5, tod: 'night' },
  { a: 'The sky was going', who: 'bus', size: 'wide', angle: 'low', move: 'craneUp', speed: 1.0, tod: 'dawn', cam: { p0: [3292.5, .9, -238.2], p1: [3292.0, 1.6, -238.4], l: 'busMidW', fov: 50 } },
  { a: 'And I made my choice', who: 'boy', size: 'close', move: 'push', speed: .4, tod: 'dawn', cam: { b: 1, p0: [.2, 1.8, 3.9], p1: [.0, 1.78, 3.6], l: 'who', fov: 30 } },
  { a: 'I stood up', who: 'boy', size: 'full', angle: 'low', move: 'craneUp', speed: 1.4, tod: 'dawn', cam: { b: 1, p0: [.4, 1.2, 4.9], p1: [.4, 1.6, 4.9], l: 'who', fov: 40 } },
  { a: 'Edith. Take', who: 'boy', size: 'medium', move: 'truckR', speed: .5, tod: 'dawn', cam: { b: 1, p0: [.6, 2.0, 5.6], p1: [.2, 2.0, 5.8], l: 'who', fov: 36 } },
  { a: 'Her eyes went', who: 'edith', size: 'xclose', angle: 'high', move: 'punch', speed: 2.0, tod: 'dawn', cam: { rel: { d0: 1.6, d1: .75, h: .2, az: 0, fov: 28 } } },
  { a: 'No. No way', who: 'edith', size: 'close', move: 'pull', speed: .5, tod: 'dawn', cam: { rel: { d0: .85, d1: 1.05, h: .05, az: 0, fov: 34 } } },
  { a: "I'll figure", who: 'boy', size: 'close', angle: 'low', move: 'push', speed: 1.3, tod: 'dawn', cam: { b: 1, p0: [-.9, 1.75, 6.9], p1: [-1.1, 1.75, 6.6], l: 'who', fov: 30 } },
  { a: 'Sit.', who: 'boy', size: 'xclose', move: 'punch', speed: 2.2, tod: 'dawn', cam: { b: 1, p0: [-.5, 1.85, 6.6], p1: [-.6, 1.85, 6.3], l: 'who', fov: 26 } },
  { a: 'She sat', who: 'edithBus', size: 'full', angle: 'high', move: 'craneDown', speed: .5, tod: 'dawn', cam: { b: 1, p0: [.3, 2.6, 4.6], p1: [.3, 2.2, 4.4], l: 'who', fov: 40 } },
  { a: 'Hands trembling', who: 'edithBus', size: 'xclose', move: 'push', speed: 1.2, tod: 'dawn', cam: { b: 1, p0: [-1.95, 1.8, 4.25], p1: [-2.0, 1.72, 4.1], l: 'who', fov: 38 } },
  { a: 'I stepped down', who: 'boy', size: 'feet', angle: 'low', move: 'truckL', speed: .5, tod: 'dawn', cam: { b: 1, p0: [-1.0, .55, 4.6], p1: [-1.0, .55, 5.0], l: 'feet', fov: 40 } },
  { a: 'The second my shoe', who: 'boy', size: 'feet', move: 'punch', speed: 2.0, tod: 'dawn', cam: { p0: [3284.2, .32, -239.35], p1: [3283.9, .3, -239.25], l: 'feet', fov: 36 } },
  { a: 'the doors slammed', who: 'door', size: 'medium', angle: 'low', move: 'push', speed: .5, tod: 'dawn', cam: { p0: [3283.8, 1.2, -237.4], p1: [3283.4, 1.25, -238.0], l: 'doorW', fov: 38 } },
  { a: 'The bus rolled off', who: 'boy', size: 'wide', move: 'pull', speed: 1.3, tod: 'dawn', cam: { p0: [3280.0, 1.9, -236.4], p1: [3279.6, 2.3, -235.2], l: 'busB', fov: 46 } },
  { a: "Edith's face", who: 'edithBus', size: 'close', move: 'track', speed: .5, tod: 'dawn', cam: { p0: [3280.4, 1.78, -238.4], p1: [3280.9, 1.8, -238.5], l: 'who', fov: 20 } },
  { a: 'Crying.', who: 'edithBus', size: 'xclose', move: 'push', speed: 1.4, tod: 'dawn', cam: { b: 1, p0: [-2.45, 1.82, 3.6], p1: [-2.45, 1.82, 3.5], l: 'who', fov: 30 } },
  { a: 'Then the sun rose', who: 'street', size: 'wide', angle: 'low', move: 'craneUp', speed: .5, tod: 'day', in: 'dissolve', cam: { p0: [3296, .9, -240.2], p1: [3295.5, 1.8, -240.4], l: 'sunDir', fov: 50 } },
  { a: 'And the bus was gone', who: 'boy', size: 'wide', move: 'pull', speed: 1.3, tod: 'day', cam: { p0: [3279.3, 1.8, -244.5], p1: [3278.8, 2.4, -246.0], l: 'who', fov: 46 } },
  { a: 'I sat on the curb', who: 'boy', size: 'medium', angle: 'high', move: 'craneDown', speed: .5, tod: 'day', cam: { rel: { d0: 2.6, h: 1.0, dh: -.6, az: 15, fov: 34 } } },
  { a: 'And waited', who: 'boy', size: 'close', move: 'push', speed: 1.2, tod: 'day', cam: { rel: { d0: 1.5, d1: 1.05, h: .05, az: 10, fov: 30 } } },
  { a: "I don't know how", who: 'boy', size: 'xclose', angle: 'low', move: 'pull', speed: .4, tod: 'day', cam: { rel: { d0: .8, d1: 1.1, h: -.15, az: -20, fov: 28 } } },
  { a: 'Days.', who: 'street', size: 'wide', angle: 'high', move: 'truckL', speed: 1.4, tod: 'day', in: 'dissolve', cam: { p0: [3276, 3.6, -246.5], p1: [3279, 3.6, -246.5], l: 'kidsC', fov: 50 } },
  { a: 'Maybe years', who: 'street', size: 'full', angle: 'high', move: 'truckR', speed: .4, tod: 'night', in: 'dissolve', cam: { p0: [3280, 3.6, -246.5], p1: [3278.5, 3.6, -246.5], l: 'kidsC', fov: 50 } },
  { a: 'Time is broken', who: 'boy', size: 'close', move: 'orbitL', speed: 1.2, tod: 'night', cam: { rel: { d0: 1.4, h: .1, az: 0, lat: -.6, fov: 30 } } },
  // ===== the return =====
  { a: 'But last week', who: 'bus', size: 'wide', angle: 'low', move: 'push', speed: .4, tod: 'dawn', in: 'dissolve', cam: { p0: [3292.5, 1.0, -239.6], p1: [3291.5, 1.05, -239.8], l: 'busF', fov: 44 } },
  { a: 'A kid asleep', who: 'sleeper', size: 'close', angle: 'high', move: 'truckL', speed: 1.4, tod: 'dawn', cam: { b: 1, p0: [-1.15, 1.9, -3.55], p1: [-1.45, 1.9, -3.6], l: 'who', fov: 32 } },
  { a: 'The doors opened', who: 'door', size: 'full', angle: 'low', move: 'pull', speed: .5, tod: 'dawn', cam: { p0: [3282.6, 1.1, -237.6], p1: [3282.5, 1.25, -237.0], l: 'doorW', fov: 42 } },
  { a: 'And behind the wheel', who: 'oldEdith', size: 'medium', move: 'push', speed: 1.3, tod: 'dawn', cam: { b: 1, p0: [.3, 1.95, 8.0], p1: [.6, 1.9, 8.02], l: 'who', fov: 40 } },
  { a: 'White hair', who: 'oldEdith', size: 'close', angle: 'high', move: 'craneDown', speed: .4, tod: 'dawn', cam: { b: 1, p0: [1.2, 2.25, 8.0], p1: [1.2, 2.05, 8.02], l: 'who', fov: 30 } },
  { a: 'Gentle eyes', who: 'oldEdith', size: 'xclose', move: 'push', speed: 1.2, tod: 'dawn', cam: { b: 1, p0: [1.1, 1.7, 8.0], p1: [1.25, 1.72, 8.02], l: 'who', fov: 24 } },
  { a: 'Her name tag', who: 'tag', size: 'xclose', angle: 'low', move: 'punch', speed: 2.0, tod: 'dawn', cam: { b: 1, p0: [1.0, 1.72, 7.85], p1: [1.1, 1.7, 7.8], l: 'tag', fov: 30 } },
  { a: 'She found my face', who: 'oldEdith', size: 'close', angle: 'low', move: 'truckR', speed: .5, tod: 'dawn', cam: { b: 1, p0: [-.45, 1.8, 6.45], p1: [-.25, 1.8, 6.55], l: 'who', fov: 30 } },
  { a: 'Everybody on', who: 'oldEdith', size: 'medium', move: 'orbitL', speed: 1.4, tod: 'dawn', cam: { b: 1, p0: [-1.6, 2.1, 7.6], p1: [-1.0, 2.1, 7.9], l: 'who', fov: 36 } },
  { a: "There's room for all", who: 'street', size: 'wide', angle: 'high', move: 'craneUp', speed: .5, tod: 'dawn', cam: { p0: [3281.0, 2.0, -236.4], p1: [3280.4, 4.6, -234.6], l: 'doorW', fov: 50 } },
];

// ---------------- the world ----------------
export async function build({ scene, W: w, H: h, opts = {} }) {
  const words = (await J('topics/stop13/voice/words.json')).words;
  const tok = s => s.toLowerCase().replace(/[^a-z0-9 ]/g, '').split(/\s+/).filter(Boolean);
  const wt = words.map(x => tok(x.w).join(''));
  let wi = 0; const SH = [];
  for (const s of SHOTS) { const q = tok(s.a), qq = q.map(x => x); let hit = -1;
    for (let i = wi; i <= wt.length - qq.length; i++) { let ok = true; for (let j = 0; j < qq.length; j++) if (wt[i + j] !== qq[j]) { ok = false; break; } if (ok) { hit = i; break; } }
    if (hit < 0) { console.error('ANCHOR MISS', s.a); continue; }
    wi = hit + 1; SH.push({ ...s, id: s.a, t: s === SHOTS[0] ? 0 : Math.max(0, words[hit].s - .08) }); }
  for (let i = 0; i < SH.length; i++) SH[i].dur = (i + 1 < SH.length ? SH[i + 1].t : DUR) - SH[i].t;
  const T_ = a => SH.find(s => s.a === a).t;   // cut time of a shot by its anchor

  const T = await buildTown(scene, { interiors: true, furnish: ['entry', 'living', 'his'] });
  T.root.position.x += 3000; T.root.position.y += .45; scene.updateMatrixWorld(true);
  const rcg = new THREE.Raycaster(), gmem = new Map(), DOWN = new THREE.Vector3(0, -1, 0);
  const ground = (x, z) => { if (x > 5000) return 0;
    if (x > 3217 && x < 3240.5 && z > -231.45 && z < -220) return .45;
    if (x > 3277.3 && x < 3282.2 && z > -229.43 && z < -228.5) return .45;
    const k = Math.round(x * 10) + ',' + Math.round(z * 10); if (gmem.has(k)) return gmem.get(k);
    rcg.set(new THREE.Vector3(x, 2.4, z), DOWN); rcg.far = 3.4; const hh = rcg.intersectObject(T.root, true).find(q => q.object.isMesh && q.object.visible && !q.object.isInstancedMesh && q.face && Math.abs(q.face.normal.y) > .7 && q.point.y < .62);
    const y = hh ? hh.point.y : 0; gmem.set(k, y); return y; };

  // ---------- the bus ----------
  const bus = busInterior({ rows: 7, cab: 2.6, pillar: '#f1c232' }), BY = ground(BUS.x, BUS.z) + .55;
  bus.position.set(BUS.x, BY, BUS.z); bus.rotation.y = BUS.ry; scene.add(bus);
  const cab = S13.busCab(bus), ext = S13.busExterior(bus), UD = bus.userData;
  const benches = []; bus.children.forEach(o => { if (o.isGroup && o.children.length >= 5 && Math.abs(o.position.x) > 1) benches.push(o); });
  const domes = [-5, 0, 4.5].map(z => { const L = new THREE.PointLight('#ffe2b0', 0, 7, 1.6); L.position.set(0, 2.7, z); bus.add(L); return L; });
  const DX = t => {   // how far the bus is driven off its parked spot (m along +x)
    if ((t >= T_('to stop 13') && t < T_('You see, our bus')) || (t >= T_('Stop 13. Kids') && t < T_('Some kid dozes'))) return 9999;   // night sign / posters shots: no bus at the stop
    if (t >= 11.5 && t < 15.42) return -75 + 52 * cl((t - 11.5) / 3.92);
    if (t >= T_('and the bus was still') && t < T_('I sprinted up')) return -52 + 30 * cl((t - T_('and the bus was still')) / 1.8);
    if (t >= T_('The bus slowed') && t < T_('The doors hissed')) { const u = cl((t - T_('The bus slowed')) / (T_('Bent.') + .6 - T_('The bus slowed'))); return -22 * (1 - u) * (1 - u); }
    if (t >= T_('The bus rolled off') && t < T_('Then the sun rose')) { const u = (t - T_('The bus rolled off')) / 3.6; return 14 * u * u; }
    if (t >= T_('Then the sun rose') && t < T_('But last week')) return 9999;
    if (t >= T_('But last week') && t < T_('A kid asleep') + .4) { const u = cl((t - T_('But last week')) / (T_('A kid asleep') + .4 - T_('But last week'))); return -26 * (1 - u) * (1 - u); }
    return 0; };
  const bw = (lx, ly, lz, t = 0) => new THREE.Vector3(BUS.x + lz + DX(t), BY + ly, BUS.z - lx);
  const busAt = (lx, lz) => [BUS.x + lz, BUS.z - lx];   // parked world x/z of a bus-local point
  const seatY = (lx, lz, k = 1) => BY + .69 - ground(...busAt(lx, lz)) - .68 * k + .06;   // the sit puts the HIPS on the cushion: origin (feet) = seat - leg length (x scale)

  // ---------- Stop 13 street (lot B) ----------
  const sign = S13.stop13Sign(); const SIGN = [3281.2, -238.9]; sign.position.set(SIGN[0], ground(...SIGN), SIGN[1]); sign.rotation.y = -.4; scene.add(sign);
  const posters = S13.missingPosters(); const POST = [3238.2, -239.6]; posters.position.set(POST[0], ground(...POST), POST[1]); posters.rotation.y = N; scene.add(posters);
  const boxes = [['WREN', '1964', '#1d3a2c', [3279.6, -235.4]], ['BRIGGS', '1988', '#5a1f1f', [3268.4, -235.4]], ['HOLLOWAY', '1974', '#1f2d4a', [3290.6, -235.4]]].map(([n, y, c, p]) => { const m = S13.mailbox(n, y, c); m.position.set(p[0], ground(...p), p[1]); m.rotation.y = N / 2; scene.add(m); return m; });
  const swing = S13.swingSet(); const SW = [3271.2, -236.6]; swing.position.set(SW[0], ground(...SW), SW[1]); scene.add(swing);
  const lamps = [[3274.2, -239.7], [3289.6, -239.7], [3232, -239.7], [3280.5, -235.0], [3268.0, -235.0]].map(p => { const g = new THREE.Group(); const pole = new THREE.Mesh(new THREE.CylinderGeometry(.07, .09, 4.4, 10), new THREE.MeshStandardMaterial({ color: '#2b2e33', roughness: .5, metalness: .4 })); pole.position.y = 2.2; g.add(pole);
    const head = new THREE.Mesh(new THREE.BoxGeometry(.5, .14, .26), new THREE.MeshStandardMaterial({ color: '#2b2e33', emissive: '#ffd18a', emissiveIntensity: 0 })); head.position.set(0, 4.4, -.2); g.add(head);
    const L = new THREE.PointLight('#ffcf8c', 0, 13, 1.5); L.position.set(0, 4.2, -.3); g.add(L); g.position.set(p[0], ground(...p), p[1]); scene.add(g); return { L, head }; });
  const watch = S13.wristWatch(); const tag = S13.nameTag('EDITH');
  const clock = NB.ledClock(); clock.scale.setScalar(1.3); clock.position.set(ROOM.x0 + .1, ROOM.y + 2.05, -230.05); clock.rotation.y = N / 2; scene.add(clock);
  const phone = handPhone(); scene.add(phone.root);
  const lamp = new THREE.PointLight('#ffb36b', 0, 6, 1.8); lamp.position.set(3229.7, ROOM.y + 1.7, -228.9); scene.add(lamp);
  const bdoor = hingeDoor(scene, BDOOR, { along: 'x', hinge: 1 });
  const fdoor = hingeDoor(scene, [HA.door[0], 1.77, HA.door[1]], { along: 'x', hinge: 1 });
  const porchL = new THREE.PointLight('#ffcf8c', 0, 6, 1.6); porchL.position.set(HA.door[0], 2.6, HA.door[1] - .8); scene.add(porchL);
  const bag = (await suitcase()).g; bag.scale.setScalar(.7); scene.add(bag);

  // ---------- light: day = SUNNY; night = moon + dark sky + practicals; dawn = low warm sun, grey-pink sky ----------
  const LOOK = dayLook(scene, { sunAz: 150, sunEl: 52, sun: 4.0, fill: 1.25 }), post = LOOK.post;
  let skyKey = '';
  const light = (t, s) => {
    const tod = s.tod || 'day', night = tod === 'night' || tod === 'room';
    if (tod !== skyKey) { skyKey = tod; const d = new THREE.Vector3(.5, .3, .8).normalize();
      if (night) paintSky(LOOK.sky, '#04071a', '#152040', null, d); else if (tod === 'dawn') paintSky(LOOK.sky, '#4f6fa6', '#f0b08a', '#ffc79a', new THREE.Vector3(1, .08, .2).normalize()); else paintSky(LOOK.sky, '#2a7ae8', '#d8eeff', null, d); }
    if (night) LOOK.setSun(210, 38, { color: '#7d92ff', intensity: .28, fill: .2 });
    else if (tod === 'dawn') LOOK.setSun(95, 9, { color: '#ffb27a', intensity: 2.4, fill: .75 });
    else LOOK.setSun(150, 52, { color: '#fff4dc', intensity: 4.0, fill: 1.25 });
    Object.assign(post, night ? { saturation: 1.2, contrast: 1.12, tintAmt: .18, gain: [.96, 1.0, 1.08] } : tod === 'dawn' ? { saturation: 1.28, contrast: 1.08, tintAmt: .16, gain: [1.08, 1.0, .94] } : { saturation: 1.34, contrast: 1.1, tintAmt: .12, gain: [1.06, 1.02, .96] });
    post.exposure = tod === 'room' ? 1.1 : night ? 1.12 : tod === 'dawn' ? 1.26 : 1.36;
    for (const L of domes) L.intensity = night || tod === 'dawn' ? 7 : 2.5;
    for (const l of lamps) { l.L.intensity = night ? 16 : 0; l.head.material.emissiveIntensity = night ? 2 : 0; }
    ext.lights(night || tod === 'dawn'); lamp.intensity = tod === 'room' ? 9 : 0; porchL.intensity = night ? 8 : 0;
  };

  // ---------- cast ----------
  const F = await J('topics/stop13/voice/flap.json'), flap = flapTrack(F, 0);
  const S = stage(scene, { POSES: P, ground, flap });
  const A = {}, mk = async (n, key, o = {}, sc = 1) => { A[n] = await S.actor(key, o); if (sc !== 1) A[n].a.root.scale.setScalar(sc); return A[n]; };
  await mk('boy', 'boy', { emo: 'neutral' }); await mk('buddy', 's13_buddy', { emo: 'happy' }); await mk('dozer', 's13_dozer', { emo: 'sleepy' });
  await mk('driver', 's13_driver', { emo: 'neutral' }); await mk('ghost', 's13_ghost', { emo: 'neutral' });
  await mk('edith', 's13_edith', { emo: 'sad' }, EDITH); await mk('edithBus', 's13_edith', { emo: 'crying' }, EDITH); await mk('oldEdith', 's13_edithOld', { emo: 'happy' });
  await mk('doormom', 's13_doormom', { emo: 'sad' }); await mk('mom', 'mom', { emo: 'nervous' }); await mk('gamer', 'boy', { emo: 'happy' });
  const KIDS = { k1: 'm002', k2: 'f001', k3: 'm027', k4: 'f019', k5: 'm031', k6: 'f065', k7: 'f079', k8: 'm019', k9: 'f092', k10: 'm026' };
  for (const [n, id] of Object.entries(KIDS)) await mk(n, id, { emo: ['happy', 'neutral', 'bored'][n.length % 3] });
  const S13K = { kS1: 'm006', kS2: 'f068', kP1: 'm007', kP2: 'f093', kP3: 'f081', kC1: 's13_dozer', kC2: 'm023', kC3: 'f028', kC4: 'm014', kE1: 'f016', kE2: 'm028', kE3: 'f030', kE4: 'm003', kE5: 'f094', kE6: 'm015' };
  for (const [n, id] of Object.entries(S13K)) await mk(n, id, { emo: 'neutral' }, KID - (n.charCodeAt(2) % 3) * .05);
  await mk('sleeper', 'f007', { emo: 'sleepy' });
  // caps + tag
  const capOn = (a, badge, col) => { const c = S13.driverCap(badge, col); c.scale.setScalar(1 / .34); c.position.set(0, .45, 0); a.a.rig.parts.head.add(c); return c; };
  { const api = A.ghost.a, g = api.atlas.getContext('2d'), k = api.atlas.width / 2048; g.save(); g.scale(k, k); g.fillStyle = '#ece8df';
    for (const part of ['armL', 'armR']) { for (const f of ['front', 'back', 'left', 'right']) { const [x, y, w2, h2] = LAYOUT[part][f]; g.fillRect(x, y + h2 * .8, w2, h2 * .2); } const [x, y, w2, h2] = LAYOUT[part].bottom; g.fillRect(x, y, w2, h2); }
    g.restore(); api.bodyMat.map.needsUpdate = true; }
  capOn(A.driver, '7'); capOn(A.ghost, '13', '#111318'); capOn(A.oldEdith, '7');
  tag.scale.setScalar(1 / .34); tag.position.set(.45, .55, -.52); tag.rotation.y = N; A.oldEdith.a.rig.parts.torso.add(tag);
  watch.scale.setScalar(1 / .34); watch.position.set(0, -.62, -.5); watch.rotation.x = -N / 2; A.boy.a.rig.parts.armL.add(watch);

  // ---------- staging ----------
  const NIGHT0 = T_('When they opened'), ARRIVE = T_('The doors hissed'), DAWN = T_('The sky was going'), STEP = T_('I stepped down'), ROLL = T_('The bus rolled off'), SUN = T_('Then the sun rose'), BACK = T_('But last week');
  const RS = i => -UD.L / 2 + 1.6 + i * 1.55 + .08;   // seat z (bus local) of row i
  const seatKey = (a, lx, i, pose, t0, t1, ry = BUS.ry) => { const [x, z] = busAt(lx, RS(i)); a.show(t0, t1).key(t0, { pose: typeof pose === 'string' ? P[pose] : pose, at: [x, z], ry, y: seatY(lx, RS(i)), dur: .01 }); return a; };   // names -> the P function (act.js never calls a NAMED function pose)
  // day bus (0 - NIGHT0), minus the night inserts (the actors stay seated, the night shots don't see them)
  const DAY1 = NIGHT0;
  seatKey(A.dozer, -2.05, 0, 'sitDoze', -1, DAY1); A.dozer.face(-1, 'sleepy');
  seatKey(A.boy, 2.05, 3, 'sit', -1, NIGHT0).key(T_('Everyone watches'), { pose: P.sitLook, dur: .3 });
  A.boy.key(T_('The moment a head'), { pose: P.sitDip, dur: .4 }).key(T_('wake up') + .2, { pose: P.sitJolt, dur: .1 }).key(T_('wake up') + 1.2, { pose: P.sit, dur: .4 })
    .key(T_('Last Tuesday'), { pose: P.sitBored, dur: .4 }).key(T_('The bus felt warm'), { pose: P.sitSleepy, dur: .5 }).key(T_('I shut my eyes') + .9, { pose: P.sitSleepWin, dur: 1.0 })
    .key(NIGHT0, { pose: P.sitWake, dur: .25 }).key(T_('Outside was pitch'), { pose: P.sitWin, dur: .4 }).key(T_('It is never'), { pose: P.sitWake, dur: .3 });
  A.boy.face(-1, 'neutral').face(T_('The moment a head'), 'sleepy').face(T_('wake up') + .2, 'angry').face(T_('wake up') + 1.0, 'neutral').face(T_('Last Tuesday'), 'bored')
    .face(T_('And me?'), 'nervous').face(T_('The bus felt warm'), 'sleepy').face(NIGHT0, 'confused').face(T_('It is never'), 'nervous');
  seatKey(A.buddy, .95, 3, 'sit', -1, T_('Last Tuesday')).key(T_('Everyone watches'), { pose: P.sitLook, dur: .3 }).key(T_('wake up'), { pose: P.sitShove, dur: .12 }).key(T_('wake up') + 1.1, { pose: P.sit, dur: .4 });
  A.buddy.face(T_('wake up'), 'angry').face(T_('wake up') + 1.2, 'happy');
  const kidSeats = { k1: [2.05, 1], k2: [2.05, 0], k3: [-2.05, 2], k4: [2.05, 2], k5: [-2.05, 4], k6: [2.05, 4], k7: [-2.05, 5], k8: [2.05, 5], k9: [-2.05, 6], k10: [2.05, 6] };   // window seats only: the aisle stays clear for the lens
  for (const [n, [lx, i]] of Object.entries(kidSeats)) { seatKey(A[n], lx, i, 'sit', -1, DAY1); A[n].key(T_('Everyone watches'), { pose: P.sitLook, dur: .3 }).key(T_('The moment a head'), { pose: P.sit, dur: .4 }); }
  { const [x, z] = busAt(1.7, UD.L / 2 - 1.1); A.driver.show(-1, DAY1).key(-1, { pose: P.driverSit, at: [x, z], ry: BUS.ry, y: seatY(1.7, UD.L / 2 - 1.1), dur: .01 }).key(T_('The driver swears'), { pose: P.driverShrug, dur: .25 }).key(T_('But no front door'), { pose: P.driverSit, dur: .3 }); A.driver.face(T_('The driver swears'), 'confused'); }
  // flashback: a mom at a front door that never opens (House A, night)
  A.doormom.show(T_('But no front door'), T_("That's why bus buddies")).key(-1, { pose: P.stand, at: [HA.door[0] + .1, HA.door[1] - .35], ry: N, dur: .01 }); A.doormom.face(-1, 'crying');
  // gaming at 4 AM (his bedroom)
  A.gamer.show(T_("I'd been gaming"), T_('The bus felt warm')).key(-1, { pose: P.bedPhone, at: BED, ry: N / 2, y: UP + .93, dur: .01 }); A.gamer.face(-1, 'happy');
  // NIGHT bus: the boy wakes alone; the ghost drives
  { const [x, z] = busAt(1.7, UD.L / 2 - 1.1); A.ghost.show(NIGHT0, SUN).key(NIGHT0, { pose: P.driverSit, at: [x, z], ry: BUS.ry, y: seatY(1.7, UD.L / 2 - 1.1), dur: .01 })
      .key(T_('Everyone passes'), { pose: t => P.driverTurn(t - T_('Everyone passes')), dur: .5 }).key(T_('The bus slowed'), { pose: P.driverSit, dur: .5 })
      .key(T_('The driver turned'), { pose: t => P.driverTurn((t - T_('The driver turned')) / 1.6), dur: .1 }).key(T_('I looked through'), { pose: P.driverSit, dur: .6 });
    A.ghost.talk(T_('Everyone passes'), T_('The bus slowed') - .1).talk(T_('Sunrise in ten'), T_('I looked through') - .1); }
  A.boy.show(NIGHT0, DUR + 1);
  { const aisle = (lx, lz) => busAt(lx, lz), Y = lz => BY - ground(...busAt(0, lz));   // standing on the bus floor
    A.boy.run(T_('I sprinted up') + .05, [aisle(2.05, RS(3)), aisle(1.0, RS(3) + .55), aisle(.3, RS(3) + .7), aisle(.15, 1.5), aisle(.1, UD.L / 2 - 2.0)], { step: .7, T: .32, arm: .32 });
    A.boy.key(T_('The driver looked'), { pose: P.stand, at: aisle(.1, UD.L / 2 - 2.0), ry: BUS.ry, y: Y(UD.L / 2 - 2.0), dur: .3 })
      .key(T_('No, that was'), { pose: P.standAfraid, dur: .15 }).key(T_('Stop the bus'), { pose: P.yell, dur: .12 }).key(T_('Everyone passes'), { pose: P.standAfraid, dur: .3 })
      .key(T_('The bus slowed'), { pose: P.lookOut, at: aisle(-1.75, 3.0), ry: 0, y: Y(3.0), dur: .7 })
      .key(T_('And outside'), { pose: P.stand, at: aisle(-1.8, UD.L / 2 - 1.95), ry: 0, y: Y(UD.L / 2 - 1.95), dur: .6 })
      .key(T_('She pointed'), { pose: P.standAfraid, dur: .3 }).key(T_('The seats.'), { pose: P.stand, ry: -N / 2 + .3, dur: .7 });
    A.boy.run(T_('Edith had waited') + .2, [aisle(-1.8, UD.L / 2 - 1.95), aisle(-.3, 4.9), aisle(-.4, RS(6) + .7), aisle(-1.3, RS(6) + .55)], { step: .6, T: .36, arm: .5 });
    A.boy
      .key(T_('Every time, some new') + .15, { pose: P.sit, at: busAt(-2.05, RS(6)), ry: BUS.ry, y: seatY(-2.05, RS(6)), dur: .5, glide: .5 })
      .key(T_('I looked through'), { pose: P.sitWin, dur: .5 }).key(T_('And I made my choice'), { pose: P.sit, dur: .4 })
      .key(T_('I stood up'), { pose: P.stand, at: busAt(-1.0, RS(6) + .5), ry: BUS.ry, y: Y(RS(6) + .5), dur: .7 })
      .key(T_('Edith. Take'), { pose: P.gesture, ry: N / 2 + 1.2, dur: .4 }).key(T_('Sit.'), { pose: P.firm, dur: .12 })
      .key(T_('Sit.') + .35, { pose: P.stand, at: aisle(-1.5, 4.6), ry: 0, y: Y(4.6), dur: .6, glide: .6 })
      .key(STEP - .2, { pose: P.stepDown, at: aisle(-1.95, UD.L / 2 - 1.95), ry: 0, y: Y(UD.L / 2 - 1.95), dur: .5, glide: .5 })
      .key(STEP + .35, { pose: P.stepDown, at: [3282.6, -239.75], ry: N, y: .25, dur: .45, glide: .4 })
      .key(STEP + 1.0, { pose: P.stand, at: [3282.6, -239.0], ry: N, y: 0, dur: .55, glide: .5 })
      .key(T_('The bus rolled off') + .6, { pose: P.stand, ry: N / 2 + .4, dur: 1.2 })
      ;
    A.boy.run(T_('And the bus was gone') + .3, [[3282.6, -239.0], [3281.4, -239.2], [3280.3, -239.45]], { step: .5, T: .5, arm: .5 });
    A.boy.key(T_('I sat on the curb') + .2, { pose: P.curbSit, at: [3280.1, -239.55], ry: N, y: 0, dur: .7 }).key(T_("I don't know how"), { pose: P.curbCry, dur: .6 })
      .key(T_('Time is broken'), { pose: P.curbSit, dur: .6 }).key(T_('The doors opened'), { pose: P.stand, at: [3281.8, -239.2], ry: N + .2, y: 0, dur: .9 })
      .key(T_('Everybody on') + .5, { pose: P.board, at: [3282.6, -239.9], ry: N, y: 0, dur: .8, glide: .8 });
    A.boy.face(T_('I sprinted up'), 'nervous').face(T_('No, that was'), 'nervous').face(T_('Stop the bus'), 'angry').face(T_('Everyone passes'), 'nervous').face(T_('Since 1964'), 'sad')
      .face(T_('With whoever'), 'nervous').face(T_('I thought about my mom'), 'sad').face(T_('And I made my choice'), 'determined').face(T_("I'll figure"), 'happy').face(T_('Sit.'), 'angry')
      .face(T_('I stepped down'), 'sad').face(T_("I don't know how"), 'crying').face(T_('Time is broken'), 'sad').face(T_('She found my face'), 'happy');
    A.boy.talk(T_('Stop the bus'), T_('Everyone passes') - .1).talk(T_('How long have'), T_('Since 1964') - .1).talk(T_('Edith. Take'), T_('Her eyes went') - .1).talk(T_("I'll figure"), T_('She sat') - .1); }
  // Edith: at the door below the steps; boards; sits in the last seat; rides away crying
  const DOORW = [3282.6, -239.15];
  A.edith.show(T_("One girl's dress"), T_('She sat')).key(-1, { pose: P.edithStand, at: [3283.5, -236.4], ry: N, dur: .01 })
    .run(T_("Don't step off") - 3.3, [[3283.5, -236.4], [3283.1, -237.8], DOORW], { step: .42, T: .42, arm: .5 });
  A.edith.key(T_("Don't step off") + .05, { pose: P.edithStand, ry: N, dur: .4 }).key(T_('But there\'s only room'), { pose: P.edithOne, dur: .2 }).key(T_('She pointed'), { pose: P.edithPoint, dur: .25 })
    .key(T_('Edith had waited'), { pose: P.edithStand, dur: .5 }).key(T_('No. No way'), { pose: P.edithStand, dur: .3 });
  A.edith.face(-1, 'sad').face(T_('Her eyes went'), 'shocked').face(T_('No. No way'), 'crying');
  A.edith.talk(T_("Don't step off"), T_('The girl in the old') - .1).talk(T_('Step off once'), T_('How long have') - .1).talk(T_('Since 1964'), T_('She pointed') - .1).talk(T_('No. No way'), T_("I'll figure") - .1);
  A.edithBus.show(T_('She sat'), SUN).key(-1, { pose: P.sitShaky, at: busAt(-2.05, RS(6)), ry: BUS.ry, y: seatY(-2.05, RS(6), EDITH), dur: .01 })
    .key(ROLL, { pose: P.glass, dur: .6 }); A.edithBus.face(-1, 'crying');
  // mom finds the empty bed
  A.mom.show(T_('I thought about my mom'), T_('Ten minutes. Five')).key(-1, { pose: P.momDoor, at: [BDOOR[0] + .1, BDOOR[2] - .45], ry: N, y: UP, dur: .01 }).key(T_('Finding an empty'), { pose: P.momGasp, dur: .2 });
  A.mom.face(-1, 'neutral').face(T_('Finding an empty'), 'shocked');
  // Stop 13 kids (arrival -> end)
  const KPOS = { kS1: [SW[0] - .7, SW[1], 'swingSit', N], kS2: [SW[0] + .7, SW[1], 'swingSit', N], kP1: [3279.0, -229.1, 'porchSit', N], kP2: [3280.4, -229.1, 'porchSit', N], kP3: [3281.6, -229.1, 'porchSit', N],
    kC1: [3277.4, -237.4, 'waitBag', N], kC2: [3285.8, -237.6, 'waitBag', N], kC3: [3287.0, -237.6, 'waitBag', N], kC4: [3276.2, -237.6, 'waitBag', N],
    kE1: [3289.4, -236.6, 'stand', N + .2], kE2: [3266.8, -235.9, 'stand', N - .3], kE3: [3268.9, -229.2, 'porchSit', N], kE4: [3270.1, -229.2, 'porchSit', N], kE5: [3291.6, -229.2, 'porchSit', N], kE6: [3292.8, -237.2, 'stand', N + .3] };
  for (const [n, [x, z, pose, ry]] of Object.entries(KPOS)) { const a = A[n]; a.show(T_('The bus slowed'), DUR).key(-1, { pose: P[pose], at: [x, z], ry, y: pose === 'swingSit' ? .55 - .68 * A[n].a.root.scale.x + .06 : 0, dur: .01 }); a.face(-1, 'sad');
    a.run(T_('Everybody on') + .3 + (n.charCodeAt(2) % 5) * .25, [[x, z], [lerp(x, DOORW[0], .5), lerp(z, DOORW[1], .5) + .3], [lerp(x, DOORW[0], .85), lerp(z, DOORW[1], .85)]], { step: .6, T: .36, arm: .6 }); a.face(T_('Everybody on'), 'happy'); }
  // the return: old Edith drives; a kid asleep in the back
  { const [x, z] = busAt(1.7, UD.L / 2 - 1.1); A.oldEdith.show(BACK, DUR).key(-1, { pose: P.driverSit, at: [x, z], ry: BUS.ry, y: seatY(1.7, UD.L / 2 - 1.1), dur: .01 }).key(T_('She found my face'), { pose: P.oldDrive, dur: .7 });
    A.oldEdith.face(-1, 'neutral').face(T_('She found my face'), 'happy'); A.oldEdith.talk(T_('Everybody on'), DUR - .2); }
  seatKey(A.sleeper, -2.05, 1, 'sitSleepWin', BACK, DUR); A.sleeper.face(-1, 'sleepy');
  const RIDERS = t => { const r = ['ghost', 'oldEdith', 'sleeper', 'edithBus']; if (t < STEP) r.push('boy'); if (t < NIGHT0) r.push('dozer', 'buddy', 'driver', ...Object.keys(KIDS)); return r; };

  // ---------- props per frame ----------
  const handOf = (a, side) => { const p = a.a.rig.parts['arm' + side]; p.updateMatrixWorld(true); const q = p.getWorldQuaternion(new THREE.Quaternion()), pos = new THREE.Vector3(0, -.75, 0).applyMatrix4(p.matrixWorld); return { p: pos, q }; };
  const props = t => {
    const dx = DX(t); bus.visible = dx < 9000; bus.position.x = BUS.x + Math.min(dx, 9000);
    for (const wl of ext.wheels) wl.rotation.x = -(dx) / .55;
    const op = t >= ARRIVE && t < T_('The second my shoe') + .9 ? sm((t - ARRIVE) / .7) : t >= T_('The doors opened') ? sm((t - T_('The doors opened')) / .7) : 0;
    const slam = t >= T_('The second my shoe') + .9 && t < T_('The doors opened') ? 1 - sm((t - T_('The second my shoe') - .9) / .18) : 0;
    cab.door.open(Math.max(op * (t < T_('The second my shoe') + .9 || t >= T_('The doors opened') ? 1 : 0), slam));
    // seats: gone at 'They were gone' (poof) except row 6 -x; back at the return
    const gone = t >= T_('They were gone') + .25 && t < BACK;
    for (const b of benches) { const keep = b.position.z > UD.L / 2 - UD.cab - 4.5 && b.position.z < UD.L / 2 - UD.cab && b.position.x < 0; b.visible = !gone || keep; }
    watch.setTime(t < T_('Ten minutes. Five') ? '3:30' : t < T_('Five minutes') ? '5:50' : '5:55', t < T_('Ten minutes. Five') ? 'PM' : 'AM');
    clock.userData.setTime(4, 0, t, 'TUE', 'AM');
    phone.root.visible = t >= T_("I'd been gaming") && t < T_('The bus felt warm'); if (phone.root.visible) { const H = handOf(A.gamer, 'R'); phone.root.position.copy(H.p); phone.root.quaternion.copy(H.q); phone.root.rotateX(-N / 2); phone.setOn(true); }
    bdoor.set(t >= T_('I thought about my mom') + .3 ? -1.85 * sm((t - T_('I thought about my mom') - .3) / .8) : 0);
    fdoor.set(t >= T_('But no front door') && t < T_("That's why bus buddies") ? 1.6 : 0);
    bag.visible = t >= T_('She sat') && t < SUN; if (bag.visible) { const H = handOf(A.edithBus, 'L'), H2 = handOf(A.edithBus, 'R'); bag.position.copy(H.p).lerp(H2.p, .5); bag.position.y -= .08; bag.rotation.set(0, BUS.ry, 0); }
    for (const [i, sw] of swing.userData.swings.entries()) sw.rotation.x = .25 * Math.sin(t * 1.4 + i * 1.7);
  };
  const ride = t => { const dx = DX(t); if (!dx || dx > 9000) return; for (const n of RIDERS(t)) if (A[n] && A[n].a.root.visible) A[n].a.root.position.x += dx; };
  const propsAll = t => { props(t); ride(t); };

  // ---------- camera ----------
  const headOf = a => a.a.rig.parts.head.getWorldPosition(new THREE.Vector3());
  const OBJ = {
    sign: () => ({ p: sign.position.clone().add(new THREE.Vector3(0, 2.7, 0)), h: -N / 2 }),
    posters: () => ({ p: posters.position.clone().add(new THREE.Vector3(0, 2.0, 0)), h: N }),
    map: () => ({ p: UD && bw(-2.5, 2.5, UD.L / 2 - UD.cab - 3.2, curT), h: N }), nosign: () => ({ p: bw(0, 2.68, UD.L / 2 - .2, curT), h: -N / 2 }),
    watch: () => ({ p: watch.getWorldPosition(new THREE.Vector3()), h: N / 2 }), bus: () => ({ p: bw(0, 1.4, 0, curT), h: N }), door: () => ({ p: bw(-2.6, 1.2, UD.L / 2 - UD.cab + .87, curT), h: 0 }),
    street: () => ({ p: new THREE.Vector3(3281, 1.0, -235), h: N }), wren: () => ({ p: boxes[0].position.clone().add(new THREE.Vector3(0, 1.12, 0)), h: 0 }),
    swing: () => ({ p: swing.position.clone().add(new THREE.Vector3(0, 1.2, 0)), h: 0 }), lastseat: () => ({ p: bw(-1.5, 1.0, RS(6), curT), h: N / 2 }),
    emptybed: () => ({ p: new THREE.Vector3(BED[0], ROOM.y + .9, BED[1]), h: N / 2 }), tag: () => ({ p: tag.getWorldPosition(new THREE.Vector3()), h: N / 2 }),
  };
  const LOOKAT = {
    mapL: () => bw(-2.55, 2.65, UD.L / 2 - UD.cab - 4.4, curT), map13: () => bw(-2.55, 2.65, UD.L / 2 - UD.cab - 2.0, curT), busMid: () => bw(0, 1.35, -2.0, curT), pair: () => bw(1.5, 1.7, RS(3), curT), pairB: () => bw(1.5, 1.65, RS(3), curT),
    nosignL: () => bw(0, 2.68, UD.L / 2 - .1, curT), nosignE: () => bw(.2, 2.6, UD.L / 2 - .1, curT), winOut: () => bw(2.8, 1.8, RS(3) + .4, curT), ghostH: () => headOf(A.ghost), ghostT: () => headOf(A.ghost).add(new THREE.Vector3(0, -.5, 0)),
    wheel: () => bw(1.7, 1.2, UD.L / 2 - .62, curT), signH: () => sign.position.clone().add(new THREE.Vector3(0, 2.7, 0)), door: () => bw(-2.6, 1.2, UD.L / 2 - UD.cab + .87, curT), doorW: () => bw(-2.8, 1.0, UD.L / 2 - UD.cab + .87, curT),
    street: () => new THREE.Vector3(3281, 1.2, -234), kidsC: () => new THREE.Vector3(3281, .9, -235.5), lastseat: () => bw(-1.5, 1.0, RS(6), curT), floorMid: () => bw(0, .4, -1.0, curT),
    busF: () => bw(0, 1.4, UD.L / 2 + .5, curT), busB: () => bw(0, 1.6, -UD.L / 2, curT), busMidW: () => bw(0, 1.4, 0, curT), suit: () => bag.position.clone(), feet: () => A.boy.a.root.position.clone().add(new THREE.Vector3(0, .15, 0)),
    sunDir: () => new THREE.Vector3(3330, 6, -240), clockW: () => new THREE.Vector3(3229.9, 5.9, -229.9), wrenL: () => boxes[0].position.clone().add(new THREE.Vector3(0, 1.0, 0)), bedL: () => new THREE.Vector3(BED[0], ROOM.y + .55, BED[1]), tag: () => tag.getWorldPosition(new THREE.Vector3()),
  };
  let curT = 0;
  const subjectAt = (t, s) => { if (OBJ[s.who]) { curT = t; const o = OBJ[s.who](); return { x: o.p.x, y: o.p.y - 1.35, z: o.p.z, heading: o.h }; }
    const a = A[s.who].a.root; return { x: a.position.x, y: a.position.y - (a.scale.x < 1 ? .3 : 0), z: a.position.z, heading: a.rotation.y }; };
  const bad = validate(SH); if (bad.length) console.error('SHOTS', bad.join('; '));
  const samples = new Map(); for (const s of SH) { if (s.cam) continue;   // only the auto-framed shots need subject samples (explicit cams solve their own keys)
    for (let t = s.t; t < s.t + s.dur - .02; t += .1) { S.update(t); propsAll(t); const k = s.t + '@' + Math.round(t * 20); if (OBJ[s.who] || A[s.who].a.root.visible) samples.set(k, subjectAt(t, s)); } }
  const subjAtCached = (t, s) => { for (let d = 0; d < 40; d++) for (const q of [t + d * .05, t - d * .05]) { const qq = Math.min(s.t + s.dur - .05, Math.max(s.t, q)), v = samples.get(s.t + '@' + Math.round(qq * 20)); if (v) return v; } return subjectAt(t, s); };
  const planned = planShots(SH, subjAtCached); planned.forEach((p, i) => { const s = SH[i]; if (s.in) p.in = s.in;
    if (s.cam?.rel) { const r = s.cam.rel, keys = [], NK = 6;
      for (let k = 0; k <= NK; k++) { const u = k / NK, tt = s.t + u * s.dur, te = Math.min(tt, s.t + s.dur - .02); curT = te; S.update(te); propsAll(te); scene.updateMatrixWorld(true);
        const a = A[s.who], hd = headOf(a), ry = a.a.root.rotation.y + (r.az || 0) * N / 180, d = 1.35 * lerp(r.d0, r.d1 ?? r.d0, u);
        const P = hd.clone().add(new THREE.Vector3(Math.sin(ry) * d + (r.lat || 0) * u * Math.cos(ry), (r.h || 0) + (r.dh || 0) * u, Math.cos(ry) * d - (r.lat || 0) * u * Math.sin(ry)));
        keys.push({ t: tt, p: P.toArray(), l: hd.clone().add(new THREE.Vector3(0, r.ly ?? -.08, 0)).toArray(), fov: r.fov || 30 }); }
      p.keys = keys; p.ease = s.move === 'punch' ? 'out' : 'linear'; return; }
    if (s.cam) { const c = s.cam, keys = [], NK = c.ps || c.ls || c.b ? 12 : 6;
      const getL = n => n === 'who' ? (OBJ[s.who] ? OBJ[s.who]().p : headOf(A[s.who]).add(new THREE.Vector3(0, -.12, 0))) : LOOKAT[n]();
      for (let k = 0; k <= NK; k++) { const u = k / NK, tt = s.t + u * s.dur, te = Math.min(tt, s.t + s.dur - .02); curT = te; S.update(te); propsAll(te); scene.updateMatrixWorld(true);
        let Pp; if (c.ps) { const n = c.ps.length - 1, x = u * n, i2 = Math.min(n - 1, Math.floor(x)), f = x - i2; Pp = c.ps[i2].map((v, j) => v + (c.ps[i2 + 1][j] - v) * f); } else Pp = c.p0.map((v, n2) => v + (c.p1[n2] - v) * u);
        if (c.b) Pp = bw(...Pp, te).toArray();
        let L; if (c.ls) { const n = c.ls.length - 1, x = u * n, i2 = Math.min(n - 1, Math.floor(x)), f = x - i2; L = getL(c.ls[i2]).lerp(getL(c.ls[i2 + 1]), f); } else L = getL(c.l || 'who');
        keys.push({ t: tt, p: Pp, l: L.toArray(), fov: c.fov }); }
      p.keys = keys; p.ease = s.move === 'punch' ? 'out' : 'linear'; } });
  const rig = cameraRig(planned, { drift: 1, shakes: [{ t: .25, amp: .8, dur: .4 }, { t: T_('wake up') + .2, amp: .5, dur: .3 }, { t: T_('Stop the bus') + .1, amp: .6, dur: .4 }, { t: T_('the doors slammed') + .05, amp: .8, dur: .35 }] });
  const cam = new THREE.PerspectiveCamera(36, w / h, .15, 400);
  const shotAt = t => SH.slice().reverse().find(q => t >= q.t) || SH[0];

  // ---------- 2D layer: zZ, the blink, the seat poof, broken time, sparkles ----------
  const ease = u => 1 - Math.pow(1 - cl(u), 3);
  const rr = (x, X, Y, W, H, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + W, Y, X + W, Y + H, r); x.arcTo(X + W, Y + H, X, Y + H, r); x.arcTo(X, Y + H, X, Y, r); x.arcTo(X, Y, X + W, Y, r); x.closePath(); };
  const proj = v => { const q = v.clone().project(cam); return q.z < 1 ? [(q.x + 1) / 2, (1 - q.y) / 2] : null; };
  const paint2d = t => {
    const fx = [];
    const zz = (a, t0, t1) => { if (t < t0 || t >= t1 || !A[a].a.root.visible) return; fx.push((x, W, H) => { const p = proj(headOf(A[a]).add(new THREE.Vector3(0, .55, 0))); if (!p) return; const k = W / 1080;
      for (let i = 0; i < 3; i++) { const u = ((t - t0) * .6 + i / 3) % 1; x.globalAlpha = Math.sin(u * N) * .95; x.fillStyle = '#fff'; x.strokeStyle = '#1a2240'; x.lineWidth = 8 * k; x.font = `900 ${(46 + i * 18) * k}px "Montserrat Black", "Arial Black", sans-serif`;
        const px = p[0] * W + (20 + i * 34 + u * 40) * k, py = p[1] * H - (u * 120 + i * 30) * k; x.strokeText('Z', px, py); x.fillText('Z', px, py); } x.globalAlpha = 1; }); };
    zz('dozer', 0, T_('You see, our bus')); zz('dozer', T_('Miss your stop'), T_('the bus keeps driving')); zz('dozer', T_('Some kid dozes'), T_('The driver swears')); zz('boy', T_('I shut my eyes') + 1.0, NIGHT0); zz('sleeper', T_('A kid asleep'), T_('The doors opened'));
    const b0 = T_('I shut my eyes') + 1.25;   // the blink: lids close to black, open on the night bus
    if (t >= b0 && t < NIGHT0 + .35) fx.push((x, W, H) => { const c = t < NIGHT0 ? ease((t - b0) / Math.max(.2, NIGHT0 - b0 - .15)) : 1 - ease((t - NIGHT0) / .35); x.fillStyle = '#000'; x.fillRect(0, 0, W, H * c / 2 + 1); x.fillRect(0, H - H * c / 2 - 1, W, H * c / 2 + 1); });
    const g0 = T_('They were gone');   // poof: purple-white puffs where the seats were
    if (t >= g0 && t < g0 + 1.4) fx.push((x, W, H) => { const k = W / 1080; for (const b of benches) { const wp = b.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, .9, 0)), p = proj(wp); if (!p) continue;
      const u = (t - g0) / 1.4, r = (60 + 160 * ease(u * 1.6)) * k; x.globalAlpha = .85 * (1 - u); for (let i = 0; i < 5; i++) { const a = i * 1.26 + u * 2; x.fillStyle = i % 2 ? '#e9ddff' : '#ffffff'; x.beginPath(); x.arc(p[0] * W + Math.cos(a) * r * .5, p[1] * H + Math.sin(a) * r * .35, r * .55, 0, 7); x.fill(); } } x.globalAlpha = 1; });
    const c0 = T_('Time is broken');   // broken time: a clock whose hands spin and droop
    if (t >= c0 && t < BACK) fx.push((x, W, H) => { const k = W / 1080, u = (t - c0), cx = W / 2, cy = H * .3, R = 230 * k * ease(u / .3); x.save(); x.translate(cx, cy); x.globalAlpha = .92;
      x.fillStyle = '#2b1d48'; x.beginPath(); x.ellipse(0, 0, R, R * (1 + .12 * Math.sin(u * 3)), 0, 0, 7); x.fill(); x.strokeStyle = '#120a22'; x.lineWidth = 16 * k; x.stroke();
      x.fillStyle = '#120a22'; for (let i = 0; i < 12; i++) { const a = i * N / 6; x.fillRect(Math.cos(a) * R * .8 - 6 * k, Math.sin(a) * R * .8 + (i > 3 && i < 9 ? u * 14 * k * i : 0) - 6 * k, 12 * k, 24 * k); }
      x.strokeStyle = '#0b0614'; x.lineCap = 'round'; for (const [len, sp, wd] of [[.55, 9, 18], [.8, -14, 12]]) { const a = u * sp; x.lineWidth = wd * k; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(Math.cos(a) * R * len * .5, Math.sin(a) * R * len * .5 + 30 * k, Math.cos(a) * R * len, Math.sin(a) * R * len + 60 * k * Math.sin(u)); x.stroke(); }
      x.restore(); x.globalAlpha = 1; });
    const wIn = [[T_('My watch said'), T_('It is never'), '3:30', 'PM'], [T_('Ten minutes. Five'), T_('Five minutes'), '5:50', 'AM'], [T_('Five minutes'), T_('The sky was going'), '5:55', 'AM']].find(q => t >= q[0] && t < q[1]);
    if (wIn) fx.push((x, W, H) => { const k = W / 1080, u = t - wIn[0], s2 = 1 + .04 * u, cy = H * .45; x.fillStyle = '#0a0d16'; x.fillRect(0, 0, W, H);
      x.save(); x.translate(W / 2, cy); x.scale(s2, s2); x.fillStyle = '#9a6444'; x.fillRect(-520 * k, -170 * k, 1040 * k, 340 * k);   // his wrist
      x.fillStyle = '#16181c'; x.fillRect(-190 * k, -560 * k, 380 * k, 1120 * k);   // strap
      x.fillStyle = '#26292e'; rr(x, -300 * k, -270 * k, 600 * k, 540 * k, 70 * k); x.fill(); x.fillStyle = '#9fd79a'; rr(x, -240 * k, -210 * k, 480 * k, 420 * k, 40 * k); x.fill();
      x.fillStyle = '#102010'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = `900 ${190 * k}px "Arial Black", sans-serif`; x.fillText(wIn[2], 0, -20 * k); x.font = `800 ${70 * k}px "Arial Black", sans-serif`; x.fillText(wIn[3], 0, 140 * k);
      x.restore(); });
    const e0 = T_('Everybody on');   // sparkles over the boarding
    if (t >= e0) fx.push((x, W, H) => { const k = W / 1080; for (let i = 0; i < 70; i++) { const s = (i * 97.13) % 1, u = ((t - e0) * .35 + s) % 1, px = ((i * 53.7) % 1) * W, py = H * (1 - u) * .9; x.globalAlpha = Math.sin(u * N);
      x.fillStyle = ['#ffe58a', '#ffffff', '#ffb3d1', '#a8e6ff'][i % 4]; const r = (5 + (i % 4) * 3) * k; x.beginPath(); for (let j = 0; j < 8; j++) { const a = j * N / 4 + t * 2, rr = j % 2 ? r * .4 : r * 1.4; x.lineTo(px + Math.cos(a) * rr, py + Math.sin(a) * rr); } x.fill(); } x.globalAlpha = 1; });
    return fx.length ? (x, W, H) => { for (const f of fx) f(x, W, H); } : null;
  };

  const before = () => { const s = shotAt(curT), sp = OBJ[s.who] ? OBJ[s.who]().p : A[s.who].a.root.position; LOOK.follow(cam, { x: sp.x, y: OBJ[s.who] ? sp.y - 1.45 : sp.y, z: sp.z, focusY: s.size === 'feet' ? .5 : s.size === 'close' || s.size === 'xclose' ? 1.6 : 1.35 }); cam.updateMatrixWorld(true); };
  const update = t => {
    curT = t; const s = shotAt(t); light(t, s); S.update(t); propsAll(t);
    const o = globalThis.VIEW || opts;
    if (o.camP) { cam.position.set(...o.camP); cam.lookAt(...o.camL); cam.fov = o.fov || 36; cam.updateProjectionMatrix(); }
    else rig.apply(cam, t);
    LOOK.sky.position.copy(cam.position); before(); return true;
  };
  update(opts.t ?? 0);
  return { camera: cam, sun: LOOK.sun, post, update, before, rig: (opts.camP || globalThis.VIEW) ? null : rig, mixTime: t => (SH.slice().reverse().find(q => t >= q.t) || SH[0]).t - .02, paint2d, dbg: { A, T, town: T.root, scene, cam, rig, SH, bus } };
}
