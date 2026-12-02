// NUT BAN, CHANNEL 2 (course method, 2026-12-01). Built to topics/nut_ban_ch2/brief.md + shots.md (the shared plan).
// The script itself (shots, acting, props, camera) lives in engine/course/nutban_play.js and is SHARED with the channel 1
// mirror (scenes/nut_ban_ch1m.js); this file is only the channel 2 adapter: course sets, course cast, course faces + light.
import * as THREE from 'three';
import { loadFonts, mainStreet, townLimit, rayPorch, livingRoom, makeLights, drawCalendar, drawOutside, drawOutsideK } from '../engine/course/sets2.js';
import { makeChar2, squirrel } from '../engine/course/cast2.js';
import { STUD } from '../engine/r6.js';
import { makePlay, SH, DUR as D } from '../engine/course/nutban_play.js';
export const DUR = D, SHOTS = SH;

export async function build({ scene, opts = {} }) {
  await loadFonts();
  const L = makeLights(scene);
  const W = { ms: mainStreet(scene), tl: townLimit(scene), rp: rayPorch(scene), lr: livingRoom(scene) };
  const C = {}; for (const k of ['xavier', 'tasha', 'uncleRay', 'cop1', 'cop2', 'shopkeeper', 'dizzy1', 'dizzy2', 'peanutMan', 'neighbour']) { C[k] = await makeChar2(k, { emo: 'happy' }); scene.add(C[k].root); }
  const SQ = [0, 1, 2].map(() => { const s = squirrel(); s.scale.setScalar(1.3); scene.add(s); return s; });
  const flap = await (await fetch(new URL('../topics/nut_ban_ch2/flap.json', import.meta.url))).json();
  const mk = (geo, c) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: c, roughness: .6 })); m.castShadow = true; return m; };
  const hammer = new THREE.Group(); { const h = mk(new THREE.BoxGeometry(.05, .3, .05), '#8a5a2b'); h.position.y = .1; const hd = mk(new THREE.BoxGeometry(.16, .07, .07), '#6b6f78'); hd.position.y = .26; hammer.add(h, hd); hammer.scale.setScalar(1 / STUD); hammer.position.set(0, -1.05, -.2); hammer.rotation.x = -Math.PI / 2; C.shopkeeper.parts.armR.add(hammer); }
  const cookie = new THREE.Group(); { const ck = W.lr.plate.userData.cookies[4].clone(); ck.position.set(0, 0, 0); ck.rotation.set(Math.PI / 2, 0, 0); cookie.add(ck); cookie.scale.setScalar(1 / STUD); cookie.position.set(0, -1.15, -.25); C.xavier.parts.armR.add(cookie); }
  const face = (a, expr) => { if (a._e === expr) return; a._e = expr; a.setFaceKit({ style: 'toon', expr, sex: a.char.sex }); };
  const cam = new THREE.PerspectiveCamera(40, (opts.w || 9) / (opts.h || 16), .15, 400);
  const X = {
    C, SQ, flap, cookie, jar: W.ms.jar, spill: W.ms.spill, boards: W.ms.boards, plate: W.lr.plate, plateOnTable: [-.2, .49, .75],
    anchor: k => W[k].P,
    setPlace: (k, mood, t, dusk) => { for (const q in W) W[q].P.visible = q === k; if (dusk != null) L.blend(dusk, new THREE.Vector3()); else if (L.mood !== mood) L.set(mood, new THREE.Vector3()); },
    face, talk: (a, expr, st) => face(a, st === 2 ? expr + '+vA' : st === 1 ? expr + '+vE' : expr),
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
  const S = { camera: cam, sun: L.sun, post: { exposure: 1.05, contrast: 1.03, saturation: 1.12, aperture: 0, bloom: .04, grain: 0, ca: 0, tintAmt: 0 }, dbg: { SH, play: play.dbg }, update: play.update };
  S.update(0);
  return S;
}
