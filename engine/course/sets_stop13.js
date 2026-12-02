// STOP 13 (course method test, 2026-12-02): worlds built from scratch for this video only, from the Video Brief
// (topics/stop13_course/brief.md). Course kit (sets2.js): rounded toy-like plastic, bright clean colour, signs in the round
// font. Places: the BUS (one group: yellow shell + the inside, local axis z, FRONT = -z, door on the right +x side),
// STOP 13 STREET, the HOMETOWN street, the BEDROOM. Units metres; characters face +z unless set.
import * as THREE from 'three';
import { kit, mat, canvasTex, signTex, tree, bush, flowerPot, cloud } from './sets2.js';

const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const FONT = (px, w = 600) => `${w} ${px}px Fredoka2, Arial Rounded MT Bold, sans-serif`;
function groundPlane(K, w, d, x, z, color, y = 0, map) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), map ? new THREE.MeshStandardMaterial({ map, roughness: .9 }) : mat(color, { roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; K.parent.add(m); return m; }

// ---------- THE BUS ----------
export const BUS = { floor: .7, halfW: 1.25, front: -5.5, back: 5.5, door: { x: 1.25, z0: -4.75, z1: -3.75 }, rowZ: i => -2.9 + i * 1.05, seatX: .72, rows: 8, driver: [-.52, -4.55] };
export function bus() {
  const G = new THREE.Group(); G.name = 'bus'; const K = kit(G), Y = '#f6b81c', F = BUS.floor, H = 3.0;
  const glass = new THREE.MeshStandardMaterial({ color: '#bfe3f5', roughness: .05, metalness: .1, transparent: true, opacity: .22, depthWrite: false });
  // floor + chassis + wheels
  K.box(2.5, .3, 11, 0, F - .15, 0, '#3b3f47'); K.box(2.3, .4, 10.6, 0, .4, 0, '#2a2d33');
  for (const z of [-3.6, 3.4]) for (const x of [-1.15, 1.15]) { const w = K.cyl(.5, .5, .35, x, .5, z, '#1c1d21', { seg: 22 }); w.rotation.z = Math.PI / 2; const hub = K.cyl(.22, .22, .37, x, .5, z, '#c9ccd2', { seg: 16 }); hub.rotation.z = Math.PI / 2; }
  { const fl = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 10.9), mat('#4a4e57', { roughness: .9 })); fl.rotation.x = -Math.PI / 2; fl.position.set(0, F + .002, 0); fl.receiveShadow = true; G.add(fl); }
  { const ai = new THREE.Mesh(new THREE.PlaneGeometry(.55, 10.6), mat('#8a3a2c', { roughness: .9 })); ai.rotation.x = -Math.PI / 2; ai.position.set(0, F + .004, .2); G.add(ai); }
  // side walls: below the windows, above, and the posts between (window holes, so the world is seen through them)
  const wb = F + .78, wt = F + 1.72, sides = [-1, 1];
  for (const s of sides) {
    K.box(.08, wb - F + .3, 11, s * 1.25, (wb + F - .3) / 2, 0, Y); K.box(.08, H + F - wt - F + .02, 11, s * 1.25, (wt + H + F - F) / 2 + .0, 0, Y);
    for (let i = 0; i <= 10; i++) { const z = -4.6 + i * .98; if (s > 0 && z < -3.6 && z > -4.9) continue; K.box(.1, wt - wb, .12, s * 1.25, (wb + wt) / 2, z, Y); }
    K.box(.02, wt - wb, 10.2, s * 1.252, (wb + wt) / 2, .35, glass).castShadow = false;
    K.box(.1, .12, 11.05, s * 1.27, F + .62, 0, '#1c1d21'); K.box(.1, .1, 11.05, s * 1.27, F + .3, 0, '#1c1d21');                     // black rub rails
    K.box(.06, .06, 10.6, s * 1.2, wb - .04, 0, '#d9d4c8');                                                                          // window sill (inside)
  }
  // roof (rounded) + ceiling + back wall + front wall with the windshield
  K.rb(2.62, .32, 11.1, 0, H + F - .02, 0, Y, { r: .14 });
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 10.9), mat('#f2efe8', { roughness: 1 })); c.rotation.x = Math.PI / 2; c.position.set(0, H + F - .2, 0); G.add(c); }
  for (let i = 0; i < 5; i++) K.rb(.5, .04, .9, 0, H + F - .22, -3.6 + i * 2, '#fffbe8', { m: { emissive: '#fff4c8', emissiveIntensity: .6 } });
  K.box(2.5, H, .1, 0, F + H / 2 - .15, 5.5, Y); K.box(1.6, .9, .03, 0, F + 1.25, 5.46, glass).castShadow = false;
  K.rb(.7, 1.2, .1, 0, F + .7, 5.47, '#c92a2a', { r: .03 });                                                                        // emergency door (red)
  K.box(2.5, .95, .1, 0, F + .32, -5.5, Y); K.box(2.5, .32, .1, 0, F + H - .2, -5.5, Y); K.box(2.36, 1.35, .03, 0, F + 1.5, -5.48, glass).castShadow = false; K.box(.08, 1.35, .1, 0, F + 1.5, -5.5, '#1c1d21');
  // hood + grille + bumper + headlights + stop arm + mirrors
  K.rb(2.3, 1.1, 1.5, 0, .95, -6.2, Y, { r: .12 }); K.rb(1.1, .7, .05, 0, 1.05, -6.97, '#2a2d33', { r: .04 }); K.rb(2.5, .25, .25, 0, .45, -7.0, '#1c1d21', { r: .05 });
  for (const s of sides) { K.cyl(.13, .13, .06, s * .82, 1.15, -6.97, '#fff6c8', { seg: 16, m: { emissive: '#fff2b0', emissiveIntensity: .5 } }).rotation.x = Math.PI / 2; K.rb(.08, .5, .08, s * 1.35, 2.2, -5.6, '#1c1d21', { r: .02 }); K.rb(.18, .3, .06, s * 1.42, 2.3, -5.75, '#1c1d21', { r: .03 }); }
  { const g = K.group(-1.32, F + 1.1, -3.9), k = kit(g); const sgn = new THREE.Mesh(new THREE.CylinderGeometry(.28, .28, .03, 8), new THREE.MeshStandardMaterial({ map: signTex('STOP', { w: 256, h: 256, bg: '#d0202a', fg: '#ffffff', border: '#ffffff', px: 80, radius: 30 }), roughness: .6 })); sgn.rotation.z = Math.PI / 2; sgn.rotation.y = 0; g.add(sgn); }
  // SCHOOL BUS lettering (both sides)
  for (const s of sides) K.face(3.2, .42, s * 1.31, F + 1.95, 0, signTex('SCHOOL BUS', { w: 1024, h: 136, bg: Y, fg: '#1c1d21', border: null, px: 110, shadow: false }), { ry: s * Math.PI / 2 });
  // the door: two folding glass leaves (pivots at the outer edges), opening angle set by door(k) 0..1
  const leaves = []; const dz0 = BUS.door.z0, dz1 = BUS.door.z1;
  for (const [z, dir] of [[dz0, 1], [dz1, -1]]) { const p = K.group(1.27, F, z); const kk = kit(p); kk.box(.05, 1.95, .5, 0, .98 + .3, dir * .25, '#e8a420'); kk.box(.03, 1.6, .38, .0, 1.18, dir * .25, glass).castShadow = false; leaves.push({ p, dir }); }
  const door = k => leaves.forEach(({ p, dir }) => { p.rotation.y = dir * k * 2.75; });
  for (let i = 0; i < 2; i++) K.rb(.7, .2, .9, .85, F - .3 - i * .22 + .1, -4.25, '#5a5f6b', { r: .02 });                          // door steps
  // seats: 10 rows each side, green vinyl, facing the front (-z)
  const seats = [];
  for (let i = 0; i < BUS.rows; i++) for (const s of sides) {
    const z = BUS.rowZ(i); if (s > 0 && z < -3.4) continue; const g = K.group(s * BUS.seatX, F, z), k = kit(g);
    k.rb(.95, .16, .46, 0, .56, 0, '#3f8f4a', { r: .05 }); k.rb(.95, .56, .08, 0, .85, .24, '#3f8f4a', { r: .05 }); k.rb(.95, .05, .1, 0, 1.15, .24, '#357a3f', { r: .02 });
    k.box(.06, .5, .06, -s * .38, .25, -.1, '#9aa0a8'); seats.push({ g, row: i, side: s });
  }
  // driver: seat, wheel, dashboard, the gear stick
  { const g = K.group(...[BUS.driver[0], F, BUS.driver[1]]), k = kit(g); k.rb(.5, .1, .25, 0, .35, -.05, '#1c1d21', { r: .03 }); k.rb(.6, .16, .5, 0, .72, 0, '#2a2d33', { r: .05 }); k.rb(.6, .8, .12, 0, 1.25, .28, '#2a2d33', { r: .05 }); }
  K.rb(2.3, .7, .3, 0, F + .65, -5.35, '#2a2d33', { r: .06 });
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(.24, .035, 10, 28), mat('#1c1d21')); wheel.position.set(BUS.driver[0], F + 1.22, -4.85); wheel.rotation.x = -1.0; wheel.castShadow = true; G.add(wheel);
  K.cyl(.03, .03, .45, BUS.driver[0], F + 1.0, -4.95, '#1c1d21', { seg: 8 }).rotation.x = -1.0;
  // a dashboard clock (the countdown: Ten minutes, five minutes) facing the driver
  const dclock = canvasTex(256, 128, (g, w, h) => drawDash(g, w, h, '5:58')); K.face(.34, .17, -.1, F + 1.02, -4.98, dclock, { glow: .8, ry: 0 }).rotation.x = -.5;
  // window backdrops (the world going by): one long strip outside each side + one ahead; scroll with backdrop(t, kind)
  const bd = {}; for (const [name, x, ry] of [['L', -2.2, Math.PI / 2], ['R', 2.2, -Math.PI / 2]]) { const t = canvasTex(2048, 256, (g, w, h) => drawPass(g, w, h, 'town'), { repeat: [1, 1] }); t.wrapS = THREE.RepeatWrapping; const m = new THREE.Mesh(new THREE.PlaneGeometry(40, 4.5), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(x, 1.9, 0); m.rotation.y = ry; m.visible = false; G.add(m); bd[name] = { m, t }; }
  { const t = canvasTex(1024, 512, (g, w, h) => drawRoadAhead(g, w, h, 'town')); const m = new THREE.Mesh(new THREE.PlaneGeometry(12, 6), new THREE.MeshBasicMaterial({ map: t, fog: false })); m.position.set(0, 2.2, -9); m.visible = false; G.add(m); bd.F = { m, t }; }
  let bdKind = '';
  const backdrop = (on, kind = 'town', t = 0, speed = 1) => { for (const k in bd) bd[k].m.visible = on; if (!on) return;
    if (kind !== bdKind) { bdKind = kind; for (const k of ['L', 'R']) { const u = bd[k].t.userData; drawPass(u.g, u.c.width, u.c.height, kind); bd[k].t.needsUpdate = true; } const u = bd.F.t.userData; drawRoadAhead(u.g, u.c.width, u.c.height, kind); bd.F.t.needsUpdate = true; }
    bd.L.t.offset.x = (t * .18 * speed) % 1; bd.R.t.offset.x = (-t * .18 * speed) % 1; };
  const setDash = s => { const u = dclock.userData; drawDash(u.g, u.c.width, u.c.height, s); dclock.needsUpdate = true; };
  G.traverse(o => { if (o.isMesh && o.material?.transparent) o.renderOrder = 3; });
  return { G, door, seats, backdrop, setDash, wheel };
}
function drawDash(g, w, h, s) { g.fillStyle = '#101418'; rr(g, 0, 0, w, h, 16); g.fill(); g.fillStyle = '#5cff8a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT(86, 700); g.fillText(s, w / 2, h / 2 + 4); }
function drawPass(g, w, h, kind) {
  const P = { town: ['#8fd0f7', '#d8f0ff', '#6cc24f', ['#f2d0d9', '#d4e4f7', '#e8d5b7', '#d9ecd0', '#ffd8a8'], '#a9dcf5'],
    night: ['#060914', '#141b33', '#0f1a12', ['#20253a', '#262b42', '#1d2236', '#23283d', '#1f2438'], '#3a3410'],
    s13: ['#0b1020', '#1d2645', '#18241a', ['#3a3550', '#352f48', '#3d3854', '#332d46', '#3a3550'], '#ffd27a'] }[kind];
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, P[0]); gr.addColorStop(1, P[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = P[2]; g.fillRect(0, h * .72, w, h * .28);
  for (let i = 0; i < 18; i++) { const x = i * w / 18 + (i % 3) * 9, hh = h * (.3 + (i % 4) * .05); if (i % 3 === 2) { g.fillStyle = kind === 'town' ? '#4fa83f' : '#0c140e'; g.beginPath(); g.arc(x + 40, h * .55, 46, 0, 7); g.fill(); g.fillStyle = kind === 'town' ? '#7a4e2d' : '#151515'; g.fillRect(x + 36, h * .6, 9, h * .14); continue; }
    g.fillStyle = P[3][i % 5]; g.fillRect(x, h * .72 - hh, w / 22, hh); g.beginPath(); g.moveTo(x - 6, h * .72 - hh); g.lineTo(x + w / 44, h * .72 - hh - 30); g.lineTo(x + w / 22 + 6, h * .72 - hh); g.fill();
    g.fillStyle = P[4]; g.fillRect(x + 14, h * .72 - hh + 18, 22, 20); g.fillRect(x + w / 22 - 36, h * .72 - hh + 18, 22, 20); }
  if (kind !== 'town') for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.6)'; g.fillRect((i * 97) % w, (i * 37) % (h * .3), 2, 2); }
}
function drawRoadAhead(g, w, h, kind) {
  const night = kind !== 'town'; const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, night ? '#060914' : '#8fd0f7'); gr.addColorStop(.55, night ? '#1a2240' : '#e2f3ff'); gr.addColorStop(.56, night ? '#0e130f' : '#6cc24f'); gr.addColorStop(1, night ? '#0a0d0a' : '#5fb84a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = night ? '#1c1f26' : '#5d6370'; g.beginPath(); g.moveTo(w * .47, h * .56); g.lineTo(w * .53, h * .56); g.lineTo(w * .95, h); g.lineTo(w * .05, h); g.fill();
  g.fillStyle = '#f2c14e'; for (let i = 0; i < 6; i++) { const y = h * (.6 + i * .07); g.fillRect(w * .5 - 2 - i, y, 4 + 2 * i, 10 + i * 4); }
}

// ---------- STOP 13 STREET (world place; the bus parks at the curb, door toward the houses) ----------
export const S13 = { busAt: [0, 3.4], busRy: Math.PI / 2, curbZ: 1.9, porchZ: -5.6, porchY: .5, doorW: [-4.25, 1.5] };
export function stop13Street(root) {
  const P = new THREE.Group(); P.name = 's13'; root.add(P); const K = kit(P);
  groundPlane(K, 400, 400, 0, 0, '#5aa847', -.02);
  groundPlane(K, 80, 6.5, 0, 5.2, '#4a4f5a', 0);                                                       // road z 1.95..8.45
  for (let x = -38; x < 40; x += 3) K.box(1.4, .01, .14, x, .006, 5.2, '#e2b84a');
  K.box(80, .15, .3, 0, .075, 1.8, '#c9c3b8');                                                          // curb (sit-able, top y .15)
  groundPlane(K, 80, 1.6, 0, .85, '#d9d3c7', .005);                                                     // sidewalk z .05..1.65
  // houses: older, a little faded (the street time forgot), porches the kids sit on
  const HC = ['#c9b79c', '#9fb3c8', '#c7a9a9', '#a9c2a4', '#d1c08f', '#b4a6c9'];
  const houses = [];
  for (let i = 0; i < 6; i++) { const x = -17.5 + i * 7, g = K.group(x, 0, -8.5), k = kit(g), c = HC[i];
    k.box(6, 4.2, 5, 0, 2.1, -1.5, c); const roof = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 6.4, 3, 1), mat(['#6b4f3a', '#5a5f7a', '#7a4a3a'][i % 3])); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 2; roof.scale.set(1, 1, .5); roof.position.set(0, 5.3, -1.5); roof.castShadow = true; g.add(roof);
    k.rb(5.4, S13.porchY, 2.4, 0, S13.porchY / 2, 2.2, '#9c7a55', { r: .03 }); for (const px of [-2.55, 2.55]) k.rb(.16, 2.4, .16, px, S13.porchY + 1.2, 3.25, '#efe6d6', { r: .02 }); k.rb(5.6, .14, 2.6, 0, S13.porchY + 2.45, 2.2, '#efe6d6', { r: .03 });
    k.rb(1.0, 2.0, .1, 0, S13.porchY + 1.0, 1.02, '#5a3e2b', { r: .03 }); k.sph(.04, .35, S13.porchY + .95, 1.1, '#d4a63a');
    const lit = new THREE.MeshStandardMaterial({ color: '#2b3040', emissive: '#ffcf7a', emissiveIntensity: 0, roughness: .4 });
    for (const wx of [-1.8, 1.8]) { k.box(1.0, 1.0, .05, wx, 2.1, 1.02, lit); k.rb(1.12, 1.12, .06, wx, 2.1, 1.0, '#efe6d6', { r: .02 }); }
    for (let s = 0; s < 3; s++) k.rb(1.2, .14, .3, 0, S13.porchY - .14 - s * .14 + .07, 3.55 + s * .3, '#8a6a48', { r: .02 });
    const pl = k.sph(.08, -.65, S13.porchY + 2.15, 1.15, '#fff0c0', { m: { emissive: '#ffd27a', emissiveIntensity: 0 } });
    houses.push({ g, x, lit, pl });
    // mailbox at the sidewalk
    const mb = K.group(x + 2.2, 0, .25), km = kit(mb); km.box(.08, 1.05, .08, 0, .52, 0, '#5a4a3a'); km.rb(.26, .24, .5, 0, 1.12, 0, ['#3c5a7a', '#8a2a2a', '#3f6a45'][i % 3], { r: .1 }); km.box(.03, .16, .06, .14, 1.22, -.15, '#c0392b');
    K.rb(1.0, .04, 3.0, x, .02, -2.2, '#d6cfc2', { r: .02 });                                                // path to the porch
  }
  // swing set (frame + 3 swings; swing(i, angle))
  const sw = K.group(9.8, 0, -2.2), ks = kit(sw); for (const sx of [-2, 2]) for (const sz of [-.55, .55]) { const p = ks.cyl(.06, .06, 2.7, sx, 1.3, sz * .6, '#b33a3a', { seg: 10 }); p.rotation.x = sz * .35; }
  ks.cyl(.07, .07, 4.2, 0, 2.55, 0, '#b33a3a', { seg: 10 }).rotation.z = Math.PI / 2;
  const swings = [-1.25, 0, 1.25].map(x => { const pv = ks.group(x, 2.5, 0), kp = kit(pv); for (const s of [-.22, .22]) kp.box(.025, 1.95, .025, s, -.98, 0, '#555'); kp.rb(.55, .06, .25, 0, -1.96, 0, '#2a2d33', { r: .02 }); return pv; });
  // the sign: rusted, bent, 13
  const sign = K.group(-9.5, 0, 1.35); { const k = kit(sign); const pole = k.cyl(.05, .05, 2.6, 0, 1.3, 0, '#6b4a33', { seg: 10 }); pole.rotation.z = .12;
    const plate = new THREE.Mesh(new THREE.BoxGeometry(.9, .7, .04), mat('#6a3f22', { roughness: .95 })); const plateF = new THREE.Mesh(new THREE.PlaneGeometry(.9, .7), new THREE.MeshStandardMaterial({ roughness: .9, map: canvasTex(320, 256, (g, w, h) => { g.fillStyle = '#7a4a2a'; g.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${150 + i % 60},${70 + i % 30},30,.45)`; g.beginPath(); g.arc((i * 53) % w, (i * 31) % h, 6 + i % 14, 0, 7); g.fill(); } g.fillStyle = '#e8dcc0'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT(170, 700); g.fillText('13', w / 2, h / 2 + 8); g.strokeStyle = '#3a2414'; g.lineWidth = 10; g.strokeRect(8, 8, w - 16, h - 16); }) })); plateF.position.z = .021; plate.add(plateF);
    plate.position.set(.16, 2.45, 0); plate.rotation.set(.1, .25, -.28); plate.castShadow = true; sign.add(plate); }
  // street lamps (warm at night)
  const lamps = []; for (const x of [-14, -3, 8, 18]) { const g = K.group(x, 0, 1.2), k = kit(g); k.cyl(.07, .09, 3.6, 0, 1.8, 0, '#2f3d4a', { seg: 10 }); const b = k.rb(.36, .36, .36, 0, 3.7, 0, '#fff3c4', { r: .06, m: { emissive: '#ffd27a', emissiveIntensity: 0 } }); const L = new THREE.PointLight('#ffcf8a', 0, 12, 1.5); L.position.set(0, 3.4, .3); g.add(L); lamps.push({ b, L }); }
  // trees, bushes, back hills
  for (const [x, z, s] of [[-21, -3, 1.4], [-6.5, -3.5, 1.1], [3.2, -4, 1.2], [15, -3.4, 1.3], [22, -2.5, 1.5], [-25, -12, 2], [26, -12, 2.1], [0, -16, 2.3], [-12, -16, 2.1], [12, -16, 2.2], [-30, 12, 2], [30, 12, 2], [-10, 13, 2], [10, 13, 2.1]]) tree(K, x, z, s, { leaf: '#3f7a3a' });
  for (const x of [-15, -8, -1, 6, 13]) bush(K, x, -5.6, .9, '#3f8a3f');
  for (let i = 0; i < 5; i++) K.sph(30, -60 + i * 30, -9, -70, '#2f5a33', { s: [1.4, .5, 1] });
  // houses across the road (behind the bus, for reverse shots)
  for (let i = 0; i < 5; i++) K.box(6, 4, 5, -14 + i * 7, 2, 14, HC[(i + 2) % 6]);
  const night = on => { houses.forEach(h => { h.lit.emissiveIntensity = on ? .9 : 0; h.pl.material.emissiveIntensity = on ? 1.2 : 0; }); lamps.forEach(l => { l.b.material.emissiveIntensity = on ? 1.2 : 0; l.L.intensity = on ? 6 : 0; }); };
  return { P, swings, sign, houses, night };
}

// ---------- HOMETOWN (bright day): bus stop + the route map (12 stops) + a front porch with a door ----------
export function hometown(root) {
  const P = new THREE.Group(); P.name = 'town'; root.add(P); const K = kit(P);
  groundPlane(K, 400, 400, 0, 0, '#6cc24f', -.02); groundPlane(K, 80, 6.5, 0, 5.2, '#5d6370', 0);
  for (let x = -38; x < 40; x += 3) K.box(1.4, .01, .14, x, .006, 5.2, '#f2c14e');
  K.box(80, .15, .3, 0, .075, 1.8, '#c9c3b8'); groundPlane(K, 80, 1.6, 0, .85, '#e2ddd2', .005);
  const HC = ['#f7a9c4', '#9fc5f8', '#ffd166', '#c3e88d', '#f4a259', '#b9a3e8'];
  for (let i = 0; i < 6; i++) { const x = -17.5 + i * 7, g = K.group(x, 0, -8.5), k = kit(g); k.box(6, 4.2, 5, 0, 2.1, -1.5, HC[i]); const roof = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 3.8, 6.4, 3, 1), mat(['#5a5f7a', '#8a4a3a', '#4f6a8a'][i % 3])); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 2; roof.scale.set(1, 1, .5); roof.position.set(0, 5.3, -1.5); roof.castShadow = true; g.add(roof);
    k.rb(1.0, 2.0, .1, 0, 1.0, 1.02, '#ffffff', { r: .03 }); for (const wx of [-1.8, 1.8]) { k.box(1.0, 1.0, .05, wx, 2.1, 1.02, '#a9dcf5'); k.rb(1.12, 1.12, .06, wx, 2.1, 1.0, '#ffffff', { r: .02 }); } }
  for (const [x, z, s] of [[-21, -3, 1.4], [-6.5, -3.5, 1.1], [3.2, -4, 1.2], [15, -3.4, 1.3], [-25, -12, 2], [26, -12, 2.1], [0, -16, 2.3]]) tree(K, x, z, s);
  for (let i = 0; i < 5; i++) K.box(6, 4, 5, -14 + i * 7, 2, 14, HC[(i + 3) % 6]);
  cloud(K, -10, 22, -60, 3); cloud(K, 16, 26, -75, 3.6);
  // the bus stop: post + sign, bench, and the big route map board (12 stops, a 13th '?' appears off the map)
  const stop = K.group(-1.5, 0, 1.0), ks = kit(stop); ks.cyl(.05, .05, 2.6, 0, 1.3, 0, '#5a5f6b', { seg: 10 }); ks.face(.6, .6, 0, 2.5, .04, signTex('BUS', { w: 256, h: 256, bg: '#1f6fd1', fg: '#ffffff', border: '#ffffff', px: 90, radius: 40 }));
  const bench = K.group(.6, 0, .7), kb = kit(bench); kb.rb(1.6, .08, .45, 0, .45, 0, '#c98a4b', { r: .02 }); kb.rb(1.6, .4, .06, 0, .7, -.22, '#c98a4b', { r: .02 }); for (const sx of [-.7, .7]) kb.box(.06, .45, .4, sx, .22, 0, '#2f3d4a');
  const mapT = canvasTex(1024, 640, (g, w, h) => drawRoute(g, w, h, 12, 0)); const board = K.group(3.4, 0, .3), kbd = kit(board);
  for (const sx of [-1.05, 1.05]) kbd.rb(.12, 2.6, .12, sx, 1.3, -.05, '#3b3f47', { r: .02 }); kbd.rb(2.3, 1.5, .1, 0, 1.9, 0, '#3b3f47', { r: .04 }); kbd.face(2.2, 1.38, 0, 1.9, .055, mapT);
  // a backpack left on the bench (nobody came back for it)
  const pack = K.group(.25, .49, .72), kp = kit(pack); kp.rb(.34, .42, .2, 0, .21, 0, '#e0453a', { r: .07 }); kp.rb(.26, .16, .05, 0, .12, .11, '#c0392b', { r: .03 }); kp.box(.04, .3, .03, -.1, .3, -.11, '#222'); kp.box(.04, .3, .03, .1, .3, -.11, '#222'); pack.visible = false;
  // the front porch with the door (a mom waits; the door is a pivot group: open(k))
  const porch = K.group(10.5, 0, -6.0), kq = kit(porch); kq.rb(4, .4, 2.2, 0, .2, .4, '#c9a27a', { r: .03 }); for (const px of [-1.9, 1.9]) kq.rb(.15, 2.6, .15, px, 1.7, 1.4, '#ffffff', { r: .02 });
  kq.rb(4.2, .14, 2.5, 0, 3.05, .4, '#ffffff', { r: .03 }); kq.rb(1.3, 2.3, .14, 0, 1.55, -.68, '#ffffff', { r: .03 }); kq.box(1.0, 2.1, .02, 0, 1.45, -.62, '#3a2a1e');
  const fdoor = kq.group(-.5, .4, -.58); kit(fdoor).rb(1.0, 2.1, .08, .5, 1.05, 0, '#2f6e4f', { r: .03 }); kit(fdoor).sph(.045, .88, 1.0, .07, '#e8c24a');
  const porchLight = kq.rb(.2, .3, .16, .95, 2.45, -.6, '#fff3c4', { r: .05, m: { emissive: '#ffd27a', emissiveIntensity: 0 } });
  flowerPot(kq, -1.4, .4, .9, 1); flowerPot(kq, 1.4, .4, .9, 1);
  const route = (n, q) => { const u = mapT.userData; drawRoute(u.g, u.c.width, u.c.height, n, q); mapT.needsUpdate = true; };
  return { P, stop, bench, board, route, pack, porch, fdoor, porchLight };
}
function drawRoute(g, w, h, n = 12, q = 0) {
  g.fillStyle = '#fffaf0'; rr(g, 0, 0, w, h, 26); g.fill(); g.fillStyle = '#1f6fd1'; rr(g, 0, 0, w, h * .18, 26); g.fill(); g.fillRect(0, h * .1, w, h * .08);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT(64, 700); g.fillText('BUS ROUTE', w / 2, h * .09);
  const pts = []; for (let i = 0; i < 12; i++) { const a = i / 11; pts.push([w * (.08 + a * .84), h * (.62 + .16 * Math.sin(a * 6.0))]); }
  g.strokeStyle = '#f2b81c'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke();
  pts.slice(0, n).forEach(([x, y], i) => { g.fillStyle = '#1f6fd1'; g.beginPath(); g.arc(x, y, 26, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = FONT(28, 700); g.fillText(String(i + 1), x, y + 1); });
  if (q > 0) { // the dashed line runs off the map to a red ? (a stop that isn't on any map)
    g.globalAlpha = Math.min(1, q); g.strokeStyle = '#d0202a'; g.lineWidth = 10; g.setLineDash([18, 16]); g.beginPath(); g.moveTo(pts[11][0], pts[11][1]); g.lineTo(w * .97, h * .3); g.stroke(); g.setLineDash([]);
    g.fillStyle = '#d0202a'; g.beginPath(); g.arc(w * .955, h * .27, 34, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = FONT(44, 700); g.fillText('?', w * .955, h * .275); g.globalAlpha = 1; }
}

// ---------- BEDROOM (night: up all night gaming; also Jayden home sick) ----------
export function bedroom(root) {
  const P = new THREE.Group(); P.name = 'room'; root.add(P); const K = kit(P), W = 6, D = 5, Hh = 3.4;
  const wood = canvasTex(256, 256, (g, w, h) => { const c = ['#b98455', '#ad7a4c', '#c48d5c', '#b07e50']; for (let i = 0; i < 8; i++) { g.fillStyle = c[i % 4]; g.fillRect(0, i * 32, w, 32); g.fillStyle = '#93663d'; g.fillRect(0, i * 32 + 30, w, 2); } }, { repeat: [3, 3] });
  groundPlane(K, W, D + 3, 0, .5, null, 0, wood);
  const wallM = mat('#5c6fb0', { roughness: .9 });
  K.box(W, Hh, .2, 0, Hh / 2, -D / 2 - .1, wallM); K.box(.2, Hh, D + 3, -W / 2 - .1, Hh / 2, .5, wallM); K.box(.2, Hh, D + 3, W / 2 + .1, Hh / 2, .5, wallM);
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(W + .4, D + 3), mat('#eef0f6', { roughness: 1 })); c.rotation.x = Math.PI / 2; c.position.set(0, Hh, .5); P.add(c); }
  // bed (back-left), blanket, pillow
  const bed = K.group(-1.4, 0, -1.4), kb = kit(bed); kb.rb(1.4, .35, 2.2, 0, .25, 0, '#8a5a2b', { r: .04 }); kb.rb(1.36, .22, 2.1, 0, .53, 0, '#f2f2f2', { r: .06 }); const blanket = kb.rb(1.42, .1, 1.5, 0, .66, .3, '#e0453a', { r: .04 }); kb.rb(.9, .18, .4, 0, .72, -.8, '#ffffff', { r: .08 }); kb.rb(1.4, 1.0, .12, 0, .7, -1.1, '#8a5a2b', { r: .04 });
  // TV on a stand (right), the game glowing on the screen
  const tvT = canvasTex(512, 288, (g, w, h) => drawGame(g, w, h, 0));
  const tv = K.group(1.6, 0, -1.6), kt = kit(tv); kt.rb(1.5, .55, .45, 0, .28, 0, '#2f3d4a', { r: .03 }); kt.rb(1.5, .9, .08, 0, 1.05, .0, '#111111', { r: .03 }); kt.face(1.4, .8, 0, 1.05, .045, tvT, { glow: 1.4 });
  tv.rotation.y = -.55;
  const glow = new THREE.PointLight('#6fb3ff', 0, 6, 1.4); glow.position.set(1.2, 1.1, -1.0); P.add(glow);
  // window (night) + posters + a rug + a desk lamp
  K.face(1.5, 1.2, -.4, 2.0, -D / 2 + .01, canvasTex(256, 200, (g, w, h) => { g.fillStyle = '#0b1230'; g.fillRect(0, 0, w, h); for (let i = 0; i < 30; i++) { g.fillStyle = '#fff'; g.fillRect((i * 71) % w, (i * 43) % h, 2, 2); } g.fillStyle = '#f5f0d0'; g.beginPath(); g.arc(w * .75, h * .3, 18, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 10; g.strokeRect(0, 0, w, h); g.beginPath(); g.moveTo(w / 2, 0); g.lineTo(w / 2, h); g.stroke(); }));
  for (const [x, c] of [[1.2, '#f2c14e'], [2.3, '#e0453a']]) K.face(.6, .8, x, 2.3, -D / 2 + .01, canvasTex(120, 160, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.beginPath(); g.arc(w / 2, h * .45, 30, 0, 7); g.fill(); g.fillStyle = '#222'; g.fillRect(w * .2, h * .8, w * .6, 10); }));
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.6), mat('#3fa3a0', { roughness: 1 })); m.rotation.x = -Math.PI / 2; m.position.set(.4, .005, .3); P.add(m); }
  // a controller (hand prop), tissues box + thermometer for the sick day
  const controller = new THREE.Group(); { const k = kit(controller); k.rb(.2, .05, .11, 0, 0, 0, '#222222', { r: .03 }); k.sph(.018, .05, .03, 0, '#e0453a'); k.sph(.018, -.05, .03, 0, '#3c7fd1'); }
  const tissues = K.group(-2.4, 0, -.4), kz = kit(tissues); kz.rb(.5, .5, .5, 0, .25, 0, '#8a5a2b', { r: .03 }); kz.rb(.25, .12, .14, 0, .56, 0, '#7fd1c7', { r: .02 }); kz.sph(.06, 0, .66, 0, '#ffffff', { s: [1, 1.3, .6] }); tissues.visible = false;
  const gameAt = t => { const u = tvT.userData; drawGame(u.g, u.c.width, u.c.height, t); tvT.needsUpdate = true; };
  return { P, bed, blanket, tv, glow, controller, tissues, gameAt };
}
function drawGame(g, w, h, t) { g.fillStyle = '#16204a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2ab04a'; g.fillRect(0, h * .78, w, h * .22); for (let i = 0; i < 6; i++) { const x = ((i * 120 - t * 160) % (w + 120) + w + 120) % (w + 120) - 60; g.fillStyle = ['#f2c14e', '#e0453a', '#7fd1c7'][i % 3]; g.fillRect(x, h * .55 - (i % 3) * 30, 60, 60); } g.fillStyle = '#ffffff'; g.fillRect(w * .3, h * .62 - Math.abs(Math.sin(t * 6)) * 40, 34, 40); g.fillStyle = '#fff'; g.font = FONT(26, 700); g.fillText('LEVEL 99', 16, 30); }
