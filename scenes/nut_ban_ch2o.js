// NUT BAN, CH2 + OUR CAST (Xavier 2026-12-02 07:39): everything the course gave us (sets, light, look, squirrels, camera,
// acting) but our characters' clothing textures, hair, accessories and faces (cast.json via act.js stage + sprite faces).
// Was: NUT BAN, CHANNEL 2 (course method, 2026-12-01). Built to topics/nut_ban_ch2/brief.md + shots.md (the shared plan).
// The script itself (shots, acting, props, camera) lives in engine/course/nutban_play.js and is SHARED with the channel 1
// mirror (scenes/nut_ban_ch1m.js); this file is only the channel 2 adapter: course sets, course cast, course faces + light.
import * as THREE from 'three';
import { loadFonts, mainStreet, townLimit, rayPorch, livingRoom, makeLights, drawCalendar, drawOutside, drawOutsideK } from '../engine/course/sets2.js';
import { squirrel } from '../engine/course/cast2.js';
import { stage } from '../engine/act.js';
import { AI_PLACE, EMOTIONS } from '../engine/faceset.js';
import { STUD } from '../engine/r6.js';
import { makePlay, SH, DUR as D } from '../engine/course/nutban_play.js';
export const DUR = D, SHOTS = SH;
const EMO = { happy: 'happy', surprised: 'surprised', shocked: 'shocked', stern: 'determined', angry: 'angry', sad: 'sad', dizzy: 'dizzy', triumph: 'proud',
  awkward: 'nervous', disappointed: 'sad', neutral: 'neutral', nervous: 'nervous', asleep: 'sleepy', confident: 'proud', pleased: 'happy', curious: 'confused',
  skeptical: 'suspicious', smug: 'smug', hungry: 'excited', chewing: 'happy', gulp: 'nervous', terrified: 'terrified', unamused: 'bored', deadpan: 'bored', sob: 'crying' };
const BOY_SAFE = { shocked: 'angry', scared: 'nervous', terrified: 'nervous', surprised: 'confused' };
const cellOf = e => { const i = Math.max(0, EMOTIONS.indexOf(e)); return (i < 16 ? 'A' : 'B') + String(i + 1).padStart(2, '0'); };
const ROW = { neutral: ['E', 0], bored: ['E', 0], determined: ['E', 0], happy: ['E', 1], laugh: ['E', 1], excited: ['E', 1], proud: ['E', 1], sad: ['E', 2], crying: ['E', 2],
  angry: ['E', 3], furious: ['E', 3], annoyed: ['E', 3], smug: ['F', 0], evil: ['F', 0], suspicious: ['F', 0], scared: ['F', 1], nervous: ['F', 1], terrified: ['F', 1], shocked: ['F', 2], surprised: ['F', 2] };

export async function build({ scene, opts = {} }) {
  await loadFonts();
  const L = makeLights(scene);
  const W = { ms: mainStreet(scene), tl: townLimit(scene), rp: rayPorch(scene), lr: livingRoom(scene) };
  const ST = stage(scene, {}), KEY = { xavier: 'boy', tasha: 'tasha', uncleRay: 'uncle', cop1: 'clapcop', cop2: 'cop2', shopkeeper: 'm041', dizzy1: 'm027', dizzy2: 'm046', peanutMan: 'm030', neighbour: 'm033' };
  const C = {}, AA = new Map(); for (const [k, key] of Object.entries(KEY)) { const A = await ST.actor(key, { emo: 'neutral' }); C[k] = A.a; AA.set(A.a, A); }
  { const gl = C.uncleRay.accessories?.find(q => q.id === 4143016822); if (gl) gl.handle.position.y -= .2; }
  const SQ = [0, 1, 2].map(() => { const s = squirrel(); s.scale.setScalar(1.3); scene.add(s); return s; });
  const flap = await (await fetch(new URL('../topics/nut_ban_ch2/flap.json', import.meta.url))).json();
  const mk = (geo, c) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: .6 })); m.castShadow = true; return m; };
  const hammer = new THREE.Group(); { const h = mk(new THREE.BoxGeometry(.05, .3, .05), '#8a5a2b'); h.position.y = .1; const hd = mk(new THREE.BoxGeometry(.16, .07, .07), '#6b6f78'); hd.position.y = .26; hammer.add(h, hd); hammer.scale.setScalar(1 / STUD); hammer.position.set(0, -1.05, -.2); hammer.rotation.x = -Math.PI / 2; C.shopkeeper.parts.armR.add(hammer); }
  const cookie = new THREE.Group(); { const ck = W.lr.plate.userData.cookies[4].clone(); ck.position.set(0, 0, 0); ck.rotation.set(Math.PI / 2, 0, 0); cookie.add(ck); cookie.scale.setScalar(1 / STUD); cookie.position.set(0, -1.15, -.25); C.xavier.parts.armR.add(cookie); }
  // our sprite faces (act.js faceUpdate logic): talking from the flap state, blinks on changes + every ~3 s
  const FC = new Map(); let nowT = 0;
  const faceSet = (a, expr, st = 0) => { const A = AA.get(a); if (!A || A.kind !== 'ai') return; let emo = EMO[expr] || 'neutral'; if (a === C.xavier && BOY_SAFE[emo]) emo = BOY_SAFE[emo];
    const prev = FC.get(a); if (!prev || prev.emo !== emo) FC.set(a, { emo, t: nowT }); const since = nowT - FC.get(a).t, blink = !st && (since < .07 || ((nowT + a.root.id * .37) % 3.1) < .12);
    const Dd = `assets/faces/sprites/${A.st}`, M = 'assets/faces/sprites/05_intimidating', E = cellOf(emo), [sh, row] = ROW[emo] || ['E', 0], mdy = A.st === '05_intimidating' ? 0 : -18;
    const eyes = blink ? `${Dd}/D03.png` : `${Dd}/${E}e.png`;
    const layers = st ? [eyes, { u: `${M}/${sh}${String(row * 4 + 1 + st).padStart(2, '0')}.png`, dy: mdy }] : blink ? [eyes, { u: `${M}/${sh}${String(row * 4 + 1).padStart(2, '0')}.png`, dy: mdy }] : [`${Dd}/${E}.png`];
    a.faceNow(layers, { ...(AI_PLACE[A.st] || {}), ...(a.char.facePlace || {}) }); };
  const face = (a, expr) => faceSet(a, expr, 0);
  const cam = new THREE.PerspectiveCamera(40, (opts.w || 9) / (opts.h || 16), .15, 400);
  const X = {
    C, SQ, flap, cookie, jar: W.ms.jar, spill: W.ms.spill, boards: W.ms.boards, plate: W.lr.plate, plateOnTable: [-.2, .49, .75],
    anchor: k => W[k].P,
    setPlace: (k, mood, t, dusk) => { nowT = t; for (const q in W) W[q].P.visible = q === k; if (dusk != null) L.blend(dusk, new THREE.Vector3()); else if (L.mood !== mood) L.set(mood, new THREE.Vector3()); },
    face, talk: (a, expr, st) => faceSet(a, expr, st),
    y: (pl, x, z, y) => y,
    calendar: n => { const T = W.ms.calTex, u = T.userData; u.g.clearRect(0, 0, u.c.width, u.c.height); drawCalendar(u.g, u.c.width, u.c.height, { crossed: n }); T.needsUpdate = true; },
    clock: (hh, mm) => W.lr.setClock(hh, mm),
    outside: (night, siren) => { const T = W.lr.outside, u = T.userData; drawOutsideK(u.g, u.c.width, u.c.height, +night, siren); T.needsUpdate = true; },
    sirens: (r, b) => { W.lr.sirenR.intensity = r; W.lr.sirenB.intensity = b; },
    lamp: night => { W.lr.lampShade.material.emissiveIntensity = .2 + .8 * night; L.lamp.position.set(3.5, 1.8, -2.4); },
    lrDoor: r => { W.lr.door.rotation.y = r; }, rpDoor: r => { W.rp.door.rotation.y = r; }, porchLight: on => { W.rp.porchLight.material.emissiveIntensity = on ? 1 : 0; },
    camera: (p, l, fov) => { cam.position.copy(p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(l); },
  };
  W.lr.table.position.z = .75;
  const play = makePlay(X);
  const S = { camera: cam, sun: L.sun, post: { exposure: 1.05, contrast: 1.03, saturation: 1.12, aperture: 0, bloom: .04, grain: 0, ca: 0, tintAmt: 0 }, dbg: { SH, play: play.dbg }, update: t => { nowT = t; return play.update(t); } };
  S.update(0);
  return S;
}
