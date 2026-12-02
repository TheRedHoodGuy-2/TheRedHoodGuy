// NUT BAN, CHANNEL 1 = MIRROR OF CHANNEL 2 (Xavier 2026-12-01 15:02: "let channel 1 be a mirror of channel 2, but with our
// own sets and everything"). The script (shots, acting, props, camera) is engine/course/nutban_play.js, SHARED with
// scenes/nut_ban_ch2.js; this file is only the channel 1 adapter: our cast (cast.json, 3D clothing, sprite faces), our town
// (street at the corner store, the road, house B), a living room built with our room kit + furniture in the same layout
// as ch2, our props. Each ch2 place is pinned to an ANCHOR in our world; actors, props and cameras live in place space.
// Look: render with topics/nut_ban_ch2/ch1_look.json (bright v2).
import * as THREE from 'three';
import { stage } from '../engine/act.js';
import { buildTown } from '../engine/sets/town.js';
import { hingeDoor } from '../engine/sets/clapset.js';
import { cornerStoreFront } from '../engine/sets/lucky_me_set.js';
import { furify } from '../engine/fur.js';
import { loadRbx } from '../engine/rbxmodel.js';
import { room } from '../engine/sets/roomkit.js';
import * as F from '../engine/designs/furniture.js';
import * as NB from '../engine/sets/nut_ban_set.js';
import { AI_PLACE, EMOTIONS } from '../engine/faceset.js';
import { STUD } from '../engine/r6.js';
import { loadFonts, signTex, peanutJar, cookiePlate, makeLights, drawOutside, drawOutsideK, canvasTex } from '../engine/course/sets2.js';
import { makePlay, SH, DUR as D } from '../engine/course/nutban_play.js';
export const DUR = D, SHOTS = SH;
const N = Math.PI;
const STORE = { x: 3450.5, z: -250 }, HB = { x: 3274, front: -232.4, door: [3278.33, -229.1] };

// ch2 expressions -> our sprite emotions (the boy never gets the open-oval shocked / scared cells)
const EMO = { happy: 'happy', surprised: 'surprised', shocked: 'shocked', stern: 'determined', angry: 'angry', sad: 'sad', dizzy: 'dizzy', triumph: 'proud',
  awkward: 'nervous', disappointed: 'sad', neutral: 'neutral', nervous: 'nervous', asleep: 'sleepy', confident: 'proud', pleased: 'happy', curious: 'confused',
  skeptical: 'suspicious', smug: 'smug', hungry: 'excited', chewing: 'happy', gulp: 'nervous', terrified: 'terrified', unamused: 'bored', deadpan: 'bored', sob: 'crying' };
const BOY_SAFE = { shocked: 'angry', scared: 'nervous', terrified: 'nervous', surprised: 'confused' };
const cellOf = e => { const i = Math.max(0, EMOTIONS.indexOf(e)); return (i < 16 ? 'A' : 'B') + String(i + 1).padStart(2, '0'); };
const ROW = { neutral: ['E', 0], bored: ['E', 0], determined: ['E', 0], happy: ['E', 1], laugh: ['E', 1], excited: ['E', 1], proud: ['E', 1], sad: ['E', 2], crying: ['E', 2],
  angry: ['E', 3], furious: ['E', 3], annoyed: ['E', 3], smug: ['F', 0], evil: ['F', 0], suspicious: ['F', 0], scared: ['F', 1], nervous: ['F', 1], terrified: ['F', 1], shocked: ['F', 2], surprised: ['F', 2] };

export async function build({ scene, W: w, H: h, opts = {} }) {
  await loadFonts();
  // ---------- our world ----------
  const T = await buildTown(scene, { interiors: true, furnish: ['entry', 'living', 'his'] });
  T.root.position.x += 3000; T.root.position.y += .45; scene.updateMatrixWorld(true);
  const store = await cornerStoreFront({ x: 0, z: 0 }); store.position.set(STORE.x, 0, STORE.z); scene.add(store);
  scene.updateMatrixWorld(true);
  const rcg = new THREE.Raycaster(), gmem = new Map(), DOWN = new THREE.Vector3(0, -1, 0);
  const ground = (x, z) => {
    if (x > 3277.3 && x < 3282.2 && z > -229.43 && z < -228.5) return .45; if (x > 3277.9 && x < 3279.7 && z > -237.6 && z <= -230.15) return .08;   /* house B porch + walk */
    const k = Math.round(x * 10) + ',' + Math.round(z * 10); if (gmem.has(k)) return gmem.get(k);
    rcg.set(new THREE.Vector3(x, 2.4, z), DOWN); rcg.far = 3.4; const hh = [T.root, store].flatMap(r => rcg.intersectObject(r, true)).sort((a, b) => a.distance - b.distance).find(q => q.object.isMesh && q.object.visible && !q.object.isInstancedMesh && q.face && Math.abs(q.face.normal.y) > .7 && q.point.y < .62);
    const y = hh ? hh.point.y : 0; gmem.set(k, y); return y; };
  // the house B middle porch post stands in front of Ray's door: shift it one bay (as nut_ban_x)
  { const B3 = new THREE.Box3(), C3 = new THREE.Vector3(), S3 = new THREE.Vector3();
    scene.traverse(o => { if (!o.isMesh) return; B3.setFromObject(o); B3.getCenter(C3); B3.getSize(S3);
      if (Math.abs(C3.x - 3278.76) < .2 && Math.abs(C3.z + 230.98) < .3 && S3.y > 3 && S3.x < .3) { const d = new THREE.Vector3(1.6, 0, 0); o.position.add(o.parent.worldToLocal(C3.clone().add(d)).sub(o.parent.worldToLocal(C3.clone()))); } }); }
  const rdoor = hingeDoor(scene, [HB.door[0], ground(HB.door[0], HB.door[1] - .4) + 1.32, HB.door[1]], { along: 'x', hinge: -1 });
  const pink = await loadRbx(133877355439325, { scale: .76, paint: { f8f8f8: { color: '#e889b4', kind: 'SmoothPlastic' } } }); scene.add(pink);   // lore cameo: Mrs. Pam's pink car at Ray's
  pink.position.set(3277.4, ground(3277.4, -237.2) + .03, -237.2); pink.rotation.y = -N / 2;
  for (let i = 0; i < 12; i++) { const c = NB.certificate(2014 + i), r = Math.floor(i / 6), k = i % 6; c.position.set(HB.x + .35 + k * .4, ground(HB.x, HB.front - .4) + 1.65 + r * .32, HB.front - .02); c.rotation.y = N; scene.add(c); }

  // ---------- anchors: ch2 place space -> our world ----------
  const AN = {}; const mkA = (k, x, y, z, ry = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; g.name = 'anchor_' + k; scene.add(g); g.updateMatrixWorld(true); AN[k] = g; return g; };
  mkA('ms', 3453.8, 0, -244.6);                       // Nutty's window (ch2 x -2.88, facade z -4) on our corner store front
  mkA('tl', 3405, 0, -242.2);                         // a stretch of our road (ch2 road centre z .6 -> our road z -241.6)
  mkA('rp', 3281.4, 0, -230.3, N);                    // house B faces -z: Ray's ch2 spot (2.6, -.75) = the top of our porch steps
  mkA('lr', 6000, 0, 0);                              // the living room set (our room kit) away from the town

  // ---------- street props (place space of 'ms') ----------
  const { jar, spill } = peanutJar(); AN.ms.add(jar, spill); jar.visible = spill.visible = false;
  const bigCal = NB.wallCalendar(); bigCal.scale.setScalar(4.2); bigCal.position.set(12, 6.6, -3.9); AN.ms.add(bigCal);   // the giant calendar: a billboard on posts
  { const post = new THREE.MeshStandardMaterial({ color: '#3b3f47', roughness: .6 }); for (const sx of [-1.4, 1.4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.22, 5.2, .22), post); p.position.set(12 + sx, 2.6, -4.05); p.castShadow = true; AN.ms.add(p); }
    const bd = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.7, .14), post); bd.position.set(12, 6.6, -4.02); bd.castShadow = true; AN.ms.add(bd); }
  const boards = [0, 1, 2, 3].map(i => { const b = NB.board(2.65, .3, .07); b.position.set(-2.88, 2.15 - i * .42, -3.86); b.rotation.z = (i % 2 ? -1 : 1) * .06; b.visible = false; AN.ms.add(b); return b; });
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.68), new THREE.MeshStandardMaterial({ roughness: .7, map: canvasTex(900, 420, (g, W2, H2) => { g.fillStyle = '#e0302a'; g.fillRect(0, 0, W2, H2); g.strokeStyle = '#fff'; g.lineWidth = 12; g.strokeRect(16, 16, W2 - 32, H2 - 32); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = '900 150px "Montserrat Black", "Arial Black", sans-serif'; g.fillText('NOVEMBER:', W2 / 2, H2 * .32); g.font = '900 170px "Montserrat Black", "Arial Black", sans-serif'; g.fillText('NO NUTS', W2 / 2, H2 * .7); }) }));
  banner.position.set(-2.1, 4.2, -3.8); AN.ms.add(banner);
  // ---------- town limit (place space of 'tl') ----------
  { const sign = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#7a4f2a', roughness: .8 });
    for (const sx of [-1.15, 1.15]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.16, 2.3, .16), wood); p.position.set(sx, 1.15, 0); p.castShadow = true; sign.add(p); }
    const bd = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.05, .1), wood); bd.position.set(0, 1.85, .04); bd.castShadow = true; sign.add(bd);
    const f = new THREE.Mesh(new THREE.PlaneGeometry(2.55, .92), new THREE.MeshStandardMaterial({ map: signTex('LEAVING TOWN', { w: 1280, h: 460, bg: '#f4ead2', fg: '#2f6a34', border: '#2f6a34', px: 210 }), roughness: .7 })); f.position.set(0, 1.85, .095); sign.add(f);
    sign.position.set(1.6, 0, -2.0); AN.tl.add(sign); }

  // ---------- the living room: our room kit + furniture in the ch2 layout (9 x 7, back wall door at -2.9, window at 2.7) ----------
  const R = await room(scene, { w: 9, d: 7, h: 3.6, walls: { n: [{ type: 'door', at: -2.9, open: true }, { type: 'window', at: 2.7 }] }, hide: ['s'], wallColor: '#d7e7dc' });
  AN.lr.add(R.root); R.root.position.set(0, 0, 0);
  const lrAdd = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); AN.lr.add(o); return o; };
  const sofa = await F.sofa({ seat: F.M.matte('#d9773a'), frame: F.M.walnut(), pillow: F.M.matte('#5fb2d9') }); lrAdd(sofa, .3, 0, -2.6, 0);
  const table = F.coffeeTable({ wood: F.M.walnut() }); lrAdd(table, .2, 0, .75, 0);
  const rug = F.rug(F.M.matte('#4f7fd1'), 3.4, 2.5, '#f2c14e'); lrAdd(rug, .2, .005, -.45, 0);
  const arc = F.arcLamp(); lrAdd(arc, 3.6, 0, -2.6, -2.4);
  try { const pl = await F.plant(); lrAdd(pl, -3.9, 0, -.3); } catch (e) {}
  const bc = F.bookcase({ w: 1.3, h: 2.2, d: .4, body: F.M.paint('#f3f1ec') }); lrAdd(bc, 4.25, 0, .6, -N / 2);
  const homeCal = NB.wallCalendar(); homeCal.scale.setScalar(1.15); lrAdd(homeCal, -.55, 2.1, -3.47, 0); homeCal.userData.setDay(29, 'NOVEMBER');
  const clock = NB.ledClock(); clock.scale.setScalar(1.3); lrAdd(clock, 1.05, 2.35, -3.45, 0);
  // the front door leaf (pivot at its left edge, closed = 0, opens into the room = negative), our paint + brass
  const lrDoor = new THREE.Group(); { const leaf = new THREE.Mesh(new THREE.BoxGeometry(1.0, 2.25, .06), F.M.paint('#2f4f6e')); leaf.position.set(.5, 1.125, 0); leaf.castShadow = true; lrDoor.add(leaf);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(.04, 12, 10), F.M.brass()); knob.position.set(.88, 1.05, .06); lrDoor.add(knob); } lrAdd(lrDoor, -3.4, 0, -3.45);
  // outside the window + door: a painted street (the room sits away from the town) + the stoop floor
  const outT = canvasTex(1024, 448, (g, W2, H2) => drawOutside(g, W2, H2, 'evening'));
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(16, 7), new THREE.MeshBasicMaterial({ map: outT })); m.position.set(0, 2.6, -7.5); AN.lr.add(m);
    const st = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), F.M.matte('#8a8f99')); st.rotation.x = -N / 2; st.position.set(0, -.01, -5.5); AN.lr.add(st); }
  const sirenR = new THREE.PointLight('#ff2a2a', 0, 14, 1.2), sirenB = new THREE.PointLight('#2a5aff', 0, 14, 1.2); sirenR.position.set(2.2, 1.6, -4.7); sirenB.position.set(-2.5, 1.6, -4.7); AN.lr.add(sirenR, sirenB);
  const plate = cookiePlate(); AN.lr.add(plate);
  AN.lr.updateMatrixWorld(true); const tableTop = AN.lr.worldToLocal(new THREE.Box3().setFromObject(table).max.clone()).y;

  // ---------- light (soft bright moods, as ch2) ----------
  const L = makeLights(scene); const sky = scene.children.find(o => o.isGroup && o.children.some(c => c.material?.side === THREE.BackSide));
  // ---------- cast ----------
  const S = stage(scene, {});
  const KEY = { xavier: 'boy', tasha: 'tasha', uncleRay: 'uncle', cop1: 'clapcop', cop2: 'cop2', shopkeeper: 'm041', dizzy1: 'm027', dizzy2: 'm046', peanutMan: 'm030', neighbour: 'm033' };
  const C = {}, AA = new Map();
  for (const [k, key] of Object.entries(KEY)) { const A = await S.actor(key, { emo: 'neutral' }); C[k] = A.a; AA.set(A.a, A); }
  { const gl = C.uncleRay.accessories?.find(q => q.id === 4143016822); if (gl) gl.handle.position.y -= .2; }   // m077 glasses onto the eye line (Xavier 17:02)
  // fur squirrels (ours) with a tiny red suitcase each
  const SQ = []; for (const s of [.95, 1.1, .85]) { const m = furify(await loadRbx(84607923944383, { scale: s }), { len: .024 * s }); const g = new THREE.Group(); g.add(m);
    const sc = new THREE.Mesh(new THREE.BoxGeometry(.17, .13, .05), F.M.paint('#c0392b')); sc.position.set(.2, .18, .1); g.add(sc); const hd = new THREE.Mesh(new THREE.BoxGeometry(.07, .03, .02), F.M.black()); hd.position.set(.2, .26, .1); g.add(hd);
    g.scale.setScalar(1.35); g.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(g); SQ.push(g); }
  const flap = await (await fetch(new URL('../topics/nut_ban_ch2/flap.json', import.meta.url))).json();
  // hand props: hammer (keeper), cookie (Xavier), parented to the arm block (studs)
  const ham = NB.hammer(); ham.scale.multiplyScalar(1 / STUD); ham.position.set(0, -1.05, -.2); ham.rotation.x = -N / 2; C.shopkeeper.parts.armR.add(ham);
  const cookie = new THREE.Group(); { const ck = plate.userData.cookies[4].clone(); ck.position.set(0, 0, 0); ck.rotation.set(N / 2, 0, 0); cookie.add(ck); cookie.scale.setScalar(1 / STUD); cookie.position.set(0, -1.15, -.25); C.xavier.parts.armR.add(cookie); }
  // faces: our sprite sets (act.js faceUpdate logic), talking from the flap state, blinks every ~3 s + on changes
  const FC = new Map(); let nowT = 0;
  const faceSet = (a, expr, st = 0) => { const A = AA.get(a); if (!A || A.kind !== 'ai') return; let emo = EMO[expr] || 'neutral'; if (a === C.xavier && BOY_SAFE[emo]) emo = BOY_SAFE[emo];
    const prev = FC.get(a); if (!prev || prev.emo !== emo) FC.set(a, { emo, t: nowT }); const since = nowT - FC.get(a).t;
    const blink = !st && (since < .07 || ((nowT + a.root.id * .37) % 3.1) < .12);
    const Dd = `assets/faces/sprites/${A.st}`, M = 'assets/faces/sprites/05_intimidating', E = cellOf(emo), [sh, row] = ROW[emo] || ['E', 0], mdy = A.st === '05_intimidating' ? 0 : -18;
    const eyes = blink ? `${Dd}/D03.png` : `${Dd}/${E}e.png`;
    const layers = st ? [eyes, { u: `${M}/${sh}${String(row * 4 + 1 + st).padStart(2, '0')}.png`, dy: mdy }] : blink ? [eyes, { u: `${M}/${sh}${String(row * 4 + 1).padStart(2, '0')}.png`, dy: mdy }] : [`${Dd}/${E}.png`];
    a.faceNow(layers, { ...(AI_PLACE[A.st] || {}), ...(a.char.facePlace || {}) }); };
  const cam = new THREE.PerspectiveCamera(40, (w || 9) / (h || 16), .15, 400);
  const toW = (k, x, z) => AN[k].localToWorld(new THREE.Vector3(x, 0, z));
  const X = {
    C, SQ, flap, cookie, jar, spill, boards, plate, plateOnTable: [-.2, tableTop + .01, .75],
    anchor: k => AN[k],
    setPlace: (k, mood, t, dusk) => { nowT = t; R.root.visible = k === 'lr'; if (dusk != null) { L.blend(dusk, AN[k].position.clone()); L._at = null; } else if (L.mood !== mood || L._at !== k) { L.set(mood, AN[k].position.clone()); L._at = k; } },
    face: (a, expr) => faceSet(a, expr, 0), talk: (a, expr, st) => faceSet(a, expr, st),
    y: (pl, x, z, y) => pl === 'lr' ? y : (() => { const p = toW(pl, x, z); return ground(p.x, p.z); })(),
    calendar: n => bigCal.userData.setDay(Math.min(31, n + 1), 'NOVEMBER'),
    clock: (hh, mm, t) => { const h12 = ((hh + 11) % 12) + 1, late = hh < 12 && hh < 6; clock.userData.setTime(h12, Math.floor(mm), t * 1.3, late ? 'DEC 1' : 'NOV 30', hh >= 12 ? 'PM' : 'AM'); },
    outside: (night, siren) => { const u = outT.userData; drawOutsideK(u.g, u.c.width, u.c.height, +night, siren); outT.needsUpdate = true; },
    sirens: (r, b) => { sirenR.intensity = r; sirenB.intensity = b; },
    lamp: night => { L.lamp.position.copy(AN.lr.localToWorld(new THREE.Vector3(3.2, 2.0, -2.3))); },
    lrDoor: r => { lrDoor.rotation.y = r; }, rpDoor: r => rdoor.set(r < -.01 ? -1.4 * Math.min(1, -r / 1.3) : 0), /* negative = our leaf swings INTO the house */ porchLight: () => {},
    // Ray's porch in our house B: Ray runs in through OUR door (right behind him), the certificates are on OUR front wing
    paths: { rayRun: [[2.6, -.95], [2.95, -1.05], [3.07, -2.3], [3.1, -5.0]] }, rayGoneZ: -4.2, deckLift: 0,
    camFor: (i, sh) => { const T0 = sh.t0; if (sh.place === 'lr' && Math.abs(T0 - 28.63) < .01) return [[[.3, 1.6, 3.25], [.15, 1.0, -1.5]], [[.3, 1.6, 3.15], [.15, 1.0, -1.5]]];   // our room is 7 m deep: keep the wide inside it
      if (sh.place !== 'rp') return null;
      if (Math.abs(T0 - 13.40) < .01) return [[[7.4, 2.0, 4.7], [7.4, 1.95, 2.0]], [[4.9, 2.0, 4.7], [4.9, 1.95, 2.0]]];      // our certificates wall
      if (Math.abs(T0 - 42.15) < .01) return [[[4.9, 1.7, 4.4], [2.9, 1.35, -1.4]], [[4.85, 1.7, 4.3], [2.95, 1.35, -1.5]]];   // Ray runs in through OUR door
      if (Math.abs(T0 - 43.09) < .01) return [[[3.3, 1.9, 1.9], [3.07, 1.5, -1.25]], [[3.7, 2.4, 4.9], [3.07, 1.5, -1.25]]];  // hold on the slammed door, pull back
      return null; },
    camera: (p, l, fov) => { cam.position.copy(p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(l); if (sky) sky.position.copy(p); },
  };
  const play = makePlay(X);
  const post = { exposure: 1.05, contrast: 1.05, saturation: 1.15, aperture: 0, bloom: .04, grain: 0, ca: 0, tintAmt: 0 };
  const update = t => { nowT = t; post.exposure = 1.05; play.update(t); pink.visible = true; return true; };   // exposure reset every frame (the bright spec multiplies it per render)
  update(opts.t ?? 0);
  return { camera: cam, sun: L.sun, post, update, dbg: { AN, C, play: play.dbg, ground } };
}
