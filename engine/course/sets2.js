// CHANNEL 2 WORLDS (course method, Lesson 13, 2026-12-01). Built from scratch per video from the Video Brief:
// full but not crowded, front / middle / back layers, colourful toy-like plastic, signs in a round friendly font.
// Every place is built around the origin, action area near (0,0,0), camera side = +z, characters face +z.
// Places are toggled by visibility (one at a time). Units = metres (R6 hero ~1.75 m with hair).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// ---------- fonts + canvas textures ----------
export async function loadFonts() {
  if (document.fonts.check('40px Fredoka2')) return;
  const f = new FontFace('Fredoka2', `url(${new URL('../../assets/fonts/FredokaSB.ttf', import.meta.url)})`);
  document.fonts.add(await f.load());
}
const FONT = (px, w = 600) => `${w} ${px}px Fredoka2, Arial Rounded MT Bold, sans-serif`;
export function canvasTex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (o.repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...o.repeat); }
  t.userData = { c, g, draw }; return t;
}
const rr = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
function fitText(g, text, maxW, px, w = 600) { let s = px; g.font = FONT(s, w); while (g.measureText(text).width > maxW && s > 8) { s -= 2; g.font = FONT(s, w); } return s; }
// a sign face: rounded board, border, centred text
export function signTex(text, { w = 1024, h = 256, bg = '#fff4dc', fg = '#6b3b1c', border = '#6b3b1c', sub = null, subC = null, px = 170, radius = 40, shadow = true } = {}) {
  return canvasTex(w, h, g => {
    g.fillStyle = bg; rr(g, 0, 0, w, h, radius); g.fill();
    if (border) { g.lineWidth = h * .06; g.strokeStyle = border; rr(g, h * .05, h * .05, w - h * .1, h - h * .1, radius * .7); g.stroke(); }
    g.textAlign = 'center'; g.textBaseline = 'middle'; const ty = sub ? h * .4 : h * .53;
    fitText(g, text, w * .86, sub ? px * .8 : px);
    if (shadow) { g.fillStyle = 'rgba(0,0,0,.18)'; g.fillText(text, w / 2 + 5, ty + 6); }
    g.fillStyle = fg; g.fillText(text, w / 2, ty);
    if (sub) { fitText(g, sub, w * .8, px * .36, 500); g.fillStyle = subC || fg; g.fillText(sub, w / 2, h * .77); }
  });
}
// November calendar: crossed = days X'd (1..n), circle = a day ringed
export function drawCalendar(g, w, h, { crossed = 0, circle = 0, flash = 0 } = {}) {
  g.fillStyle = '#ffffff'; rr(g, 0, 0, w, h, w * .04); g.fill();
  g.fillStyle = '#e0453a'; rr(g, 0, 0, w, h * .22, w * .04); g.fill(); g.fillRect(0, h * .12, w, h * .1);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, 'NOVEMBER', w * .8, h * .14); g.fillText('NOVEMBER', w / 2, h * .115);
  // rings for hanging
  g.fillStyle = '#555'; for (const x of [.25, .75]) { g.beginPath(); g.arc(w * x, h * .03, w * .025, 0, 7); g.fill(); }
  const cols = 7, rows = 5, x0 = w * .05, y0 = h * .27, cw = (w * .9) / cols, ch = (h * .69) / rows;
  g.lineWidth = Math.max(2, w * .004); g.strokeStyle = '#d8d8d8';
  for (let d = 1; d <= 30; d++) {
    const i = (d - 1 + 5) % cols, j = Math.floor((d - 1 + 5) / cols); if (j >= rows) continue;
    const x = x0 + i * cw, y = y0 + j * ch; g.strokeRect(x, y, cw, ch);
    g.fillStyle = '#333'; g.font = FONT(Math.round(ch * .42)); g.textAlign = 'left'; g.textBaseline = 'top'; g.fillText(String(d), x + cw * .1, y + ch * .08);
    if (d <= crossed) { g.strokeStyle = '#e0453a'; g.lineWidth = cw * .1; g.lineCap = 'round'; g.beginPath(); g.moveTo(x + cw * .2, y + ch * .2); g.lineTo(x + cw * .8, y + ch * .85); g.moveTo(x + cw * .8, y + ch * .2); g.lineTo(x + cw * .2, y + ch * .85); g.stroke(); g.strokeStyle = '#d8d8d8'; g.lineWidth = Math.max(2, w * .004); }
    if (d === circle) { g.strokeStyle = flash ? '#ff2a2a' : '#1f6fd1'; g.lineWidth = cw * .09; g.beginPath(); g.ellipse(x + cw / 2, y + ch / 2, cw * .46, ch * .44, 0, 0, 7); g.stroke(); g.strokeStyle = '#d8d8d8'; g.lineWidth = Math.max(2, w * .004); }
  }
  // the days 31.. of the next row on the first rows are blank; keep it a clean month
}

// ---------- materials + primitives ----------
const MATS = new Map();
export const mat = (color, o = {}) => { const k = color + JSON.stringify(o); if (!o.map && MATS.has(k)) return MATS.get(k); const m = new THREE.MeshStandardMaterial({ color, roughness: .72, metalness: 0, ...o }); if (!o.map) MATS.set(k, m); return m; };
export function kit(parent) {
  const put = (m, x, y, z, p) => { m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; (p || parent).add(m); return m; };
  const K = {
    parent,
    rb: (w, h, d, x, y, z, c, o = {}) => put(new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(o.r ?? .04, w / 2.1, h / 2.1, d / 2.1)), typeof c === 'string' ? mat(c, o.m) : c), x, y, z, o.p),
    box: (w, h, d, x, y, z, c, o = {}) => put(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), typeof c === 'string' ? mat(c, o.m) : c), x, y, z, o.p),
    cyl: (rt, rbm, h, x, y, z, c, o = {}) => put(new THREE.Mesh(new THREE.CylinderGeometry(rt, rbm, h, o.seg || 20), typeof c === 'string' ? mat(c, o.m) : c), x, y, z, o.p),
    sph: (r, x, y, z, c, o = {}) => { const m = put(new THREE.Mesh(new THREE.SphereGeometry(r, o.seg || 18, o.seg2 || 14), typeof c === 'string' ? mat(c, o.m) : c), x, y, z, o.p); if (o.s) m.scale.set(...o.s); return m; },
    // a flat textured face (signs, posters): front = +z
    face: (w, h, x, y, z, tex, o = {}) => { const m = put(new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: o.rough ?? .6, transparent: !!o.alpha, emissive: o.glow ? '#ffffff' : '#000000', emissiveMap: o.glow ? tex : null, emissiveIntensity: o.glow || 0 })), x, y, z, o.p); m.castShadow = false; if (o.ry) m.rotation.y = o.ry; return m; },
    group: (x = 0, y = 0, z = 0, p) => { const g = new THREE.Group(); g.position.set(x, y, z); (p || parent).add(g); return g; },
  };
  return K;
}

// ---------- shared props ----------
const GREENS = ['#5fb84a', '#6cc24f', '#4fa83f', '#7ccf5a'];
export function tree(K, x, z, s = 1, o = {}) {
  const g = K.group(x, 0, z); const k = kit(g), leaf = o.leaf || GREENS[Math.abs(Math.round(x * 7 + z * 3)) % GREENS.length];
  k.cyl(.13 * s, .18 * s, 1.6 * s, 0, .8 * s, 0, '#7a4e2d', { seg: 10 });
  k.sph(.95 * s, 0, 2.15 * s, 0, leaf, { s: [1, .9, 1] });
  k.sph(.7 * s, .55 * s, 1.85 * s, .2 * s, leaf);
  k.sph(.65 * s, -.5 * s, 1.95 * s, -.15 * s, leaf);
  k.sph(.6 * s, .1 * s, 2.75 * s, .1 * s, leaf);
  return g;
}
export function bush(K, x, z, s = 1, c = '#58b146') { const g = K.group(x, 0, z), k = kit(g); k.sph(.45 * s, 0, .32 * s, 0, c, { s: [1.3, .8, 1] }); k.sph(.35 * s, .38 * s, .28 * s, .1, c); k.sph(.33 * s, -.4 * s, .25 * s, -.05, c); return g; }
export function flowerPot(K, x, y, z, s = 1) {
  const g = K.group(x, y, z), k = kit(g);
  k.cyl(.24 * s, .18 * s, .38 * s, 0, .19 * s, 0, '#d9784a', { seg: 16 }); k.cyl(.26 * s, .26 * s, .06 * s, 0, .38 * s, 0, '#c96a3e', { seg: 16 });
  k.sph(.22 * s, 0, .5 * s, 0, '#4fa83f', { s: [1.2, .6, 1.2] });
  const fc = ['#ff5d8f', '#ffd23f', '#ff7b39', '#c86bff'];
  for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; k.sph(.065 * s, Math.cos(a) * .15 * s, .58 * s + (i % 2) * .05 * s, Math.sin(a) * .15 * s, fc[i % 4]); }
  return g;
}
export function cloud(K, x, y, z, s = 1) { const g = K.group(x, y, z), k = kit(g); const m = mat('#ffffff', { roughness: 1, emissive: '#ffffff', emissiveIntensity: .35 }); for (const [a, b, c, r] of [[0, 0, 0, 1], [1.1, -.2, 0, .75], [-1.1, -.25, 0, .7], [.5, .45, 0, .7], [-.5, .35, 0, .6]]) { const q = k.sph(r * s, a * s, b * s, c * s, m); q.castShadow = false; q.receiveShadow = false; } return g; }
function skyDome(parent, top, mid, bottom) {
  const t = canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, top); gr.addColorStop(.5, mid); gr.addColorStop(1, bottom); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const m = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, depthWrite: false }));
  m.userData.noProbe = false; parent.add(m); return m;
}

// ---------- ground helpers ----------
const tileTex = (col, line, n = 1) => canvasTex(256, 256, (g, w, h) => { g.fillStyle = col; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 6; g.strokeRect(0, 0, w, h); }, { repeat: [n, n] });
function ground(K, w, d, x, z, color, y = 0, map) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), map ? new THREE.MeshStandardMaterial({ map, roughness: .9 }) : mat(color, { roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.set(x, y, z); m.receiveShadow = true; K.parent.add(m); return m; }

// a real glass jar packed with peanuts (red lid, paper label) + the instanced spill of loose peanuts for the slap
export function peanutJar() {
  const jar = new THREE.Group(), PEA = new THREE.SphereGeometry(.022, 8, 6); PEA.scale(1, 1.75, 1);
  const peaM = new THREE.MeshStandardMaterial({ color: '#d9a066', roughness: .75 });
  { const k = kit(jar);
    const glass = new THREE.MeshStandardMaterial({ color: '#e8f6ff', roughness: .05, metalness: 0, transparent: true, opacity: .28, depthWrite: false });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(.1, .1, .22, 24, 1, true), glass); body.position.y = .11; body.renderOrder = 2; jar.add(body);
    const bot = new THREE.Mesh(new THREE.CircleGeometry(.1, 24), glass); bot.rotation.x = Math.PI / 2; bot.position.y = .002; jar.add(bot);
    const lid = k.cyl(.105, .105, .05, 0, .245, 0, '#d8342c', { seg: 24 }); lid.name = 'lid';
    const inner = new THREE.InstancedMesh(PEA, peaM, 70); const q = new THREE.Object3D(); let rs = 7; const R = () => (rs = (rs * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 70; i++) { const r = .075 * Math.sqrt(R()), a = R() * 6.283; q.position.set(Math.cos(a) * r, .02 + (i / 70) * .19, Math.sin(a) * r); q.rotation.set(R() * 3, R() * 3, R() * 3); q.updateMatrix(); inner.setMatrixAt(i, q.matrix); }
    inner.castShadow = true; jar.add(inner); jar.userData.inner = inner;
    const lab = new THREE.Mesh(new THREE.CylinderGeometry(.102, .102, .085, 24, 1, true, -1.1, 2.2), new THREE.MeshStandardMaterial({ map: signTex('PEANUTS', { w: 512, h: 200, bg: '#fff4dc', fg: '#a0522d', border: '#a0522d', px: 120, radius: 10 }), roughness: .7 })); lab.position.y = .1; lab.rotation.y = Math.PI / 2 + Math.PI; jar.add(lab);
  }
  const spill = new THREE.InstancedMesh(PEA, peaM, 160); spill.castShadow = true; spill.visible = false; spill.frustumCulled = false;   // bounds are measured once (at the burst): never cull, or the landed nuts vanish in later shots
  return { jar, spill };
}

// ---------- MAIN STREET (+ the nut shop + the giant calendar) ----------
function shop(K, x, w, h, col, name, o = {}) {
  const g = K.group(x, 0, -4), k = kit(g), trim = o.trim || '#ffffff';
  k.box(w, h, 6, 0, h / 2, -3, col);                                                // the building, front face at z = 0
  k.rb(w + .2, .38, .5, 0, h + .05, .05, trim, { r: .06 });                         // cornice
  k.rb(w + .06, .5, .3, 0, .25, .05, o.base || '#8b8f98', { r: .04 });              // base plinth
  // shop window + frame
  const ww = w * .5, wx = -w * .17;
  const glass = new THREE.MeshStandardMaterial({ color: '#a9dcf5', roughness: .12, metalness: .15, emissive: '#3a6f8f', emissiveIntensity: .25 });
  k.box(ww, 1.7, .08, wx, 1.45, .02, glass);
  for (const [bw, bh, bx, by] of [[ww + .2, .14, wx, 2.35], [ww + .2, .14, wx, .55], [.14, 1.9, wx - ww / 2 - .03, 1.45], [.14, 1.9, wx + ww / 2 + .03, 1.45], [.1, 1.7, wx, 1.45]]) k.rb(bw, bh, .16, bx, by, .08, trim, { r: .03 });
  // goods in the window (simple shelves of colour)
  if (o.goods) { k.box(ww * .9, .06, .5, wx, 1.05, -.3, '#ffffff'); for (let i = 0; i < 6; i++) k.rb(.22, .28, .22, wx - ww * .38 + i * ww * .15, 1.24, -.3, o.goods[i % o.goods.length], { r: .05 }); }
  // door
  const dx = w * .3; k.rb(1.12, 2.3, .14, dx, 1.15, .04, trim, { r: .04 }); k.rb(.95, 2.15, .12, dx, 1.1, .09, o.door || '#3c5a7a', { r: .03 });
  k.box(.6, .8, .03, dx, 1.55, .16, glass); k.sph(.05, dx + .33, 1.05, .2, '#e8c24a');
  // awning (stripes)
  if (o.awning) {
    const st = canvasTex(512, 64, (gg, W2, H2) => { for (let i = 0; i < 8; i++) { gg.fillStyle = i % 2 ? o.awning[1] : o.awning[0]; gg.fillRect(i * W2 / 8, 0, W2 / 8, H2); } });
    const aw = new THREE.Mesh(new THREE.BoxGeometry(w * .94, .06, 1.1), [mat(o.awning[0]), mat(o.awning[0]), new THREE.MeshStandardMaterial({ map: st, roughness: .8 }), mat(o.awning[0]), mat(o.awning[0]), mat(o.awning[0])]);
    aw.position.set(0, 2.78, .5); aw.rotation.x = .38; aw.castShadow = aw.receiveShadow = true; g.add(aw);
    const val = new THREE.Mesh(new THREE.BoxGeometry(w * .94, .26, .05), new THREE.MeshStandardMaterial({ map: st, roughness: .8 })); val.position.set(0, 2.45, 1.02); val.castShadow = true; g.add(val);
  }
  // sign board
  if (name) { k.rb(w * .72, .78, .14, 0, 3.55, .05, o.signBg || '#fff4dc', { r: .08 }); k.face(w * .7, .74, 0, 3.55, .125, signTex(name, { bg: o.signBg || '#fff4dc', fg: o.signFg || '#6b3b1c', border: o.signFg || '#6b3b1c', w: 1024, h: Math.round(1024 * .74 / (w * .7)) })); }
  // upper floor windows
  if (h > 4.6) for (const ux of [-w * .25, w * .25]) { k.box(.9, 1.0, .06, ux, h - 1.05, .02, glass); k.rb(1.06, 1.16, .1, ux, h - 1.05, -.01, trim, { r: .03 }); k.rb(1.1, .1, .22, ux, h - 1.6, .08, trim, { r: .02 }); }
  return { g, k, glass, dx, wx, ww };
}
export function mainStreet(root, o = {}) {
  const P = new THREE.Group(); P.name = 'mainStreet'; root.add(P); const K = kit(P);
  ground(K, 400, 400, 0, 0, '#6cc24f', -.02);
  ground(K, 60, 6, 0, -1, null, 0, tileTex('#ddd6cb', '#c9c1b4', 1)).material.map.repeat.set(60, 6);        // sidewalk z -4..2
  K.box(60, .16, .3, 0, .06, 2.1, '#bfb8ad');                                                                  // curb
  ground(K, 60, 7, 0, 5.75, '#5d6370', -.01);                                                                 // road z 2.25..9.25
  for (let x = -28; x < 30; x += 3) K.box(1.5, .01, .16, x, .005, 5.75, '#f2c14e');
  ground(K, 60, 4, 0, 11.25, null, 0, tileTex('#ddd6cb', '#c9c1b4', 1)).material.map.repeat.set(60, 4);      // far sidewalk (behind camera)
  // the row of shops (x -14..16)
  const S = [];
  S.push(shop(K, -11.5, 4.6, 5.4, '#f7a9c4', 'BAKERY', { awning: ['#ff6f91', '#ffffff'], goods: ['#f4c28b', '#e9905c', '#ffd8a8'], door: '#b8476b' }));
  S.push(shop(K, -6.8, 4.6, 4.4, '#7fd1c7', 'BOOKS', { awning: ['#2f9e8f', '#ffffff'], goods: ['#e0453a', '#3c7fd1', '#f2c14e'], door: '#2f6e64' }));
  S.push(shop(K, -2.1, 4.6, 6.0, '#ffd166', "NUTTY’S", { awning: ['#8a5a2b', '#f6e3c4'], goods: ['#c98a4b', '#a66a35'], door: '#7a4a24', signBg: '#8a5a2b', signFg: '#fff4dc' }));
  S.push(shop(K, 2.6, 4.6, 4.8, '#9fc5f8', 'FLOWERS', { awning: ['#4f7fd1', '#ffffff'], goods: ['#ff5d8f', '#ffd23f', '#c86bff'], door: '#3b5f9e' }));
  S.push(shop(K, 7.3, 4.6, 5.6, '#c3e88d', 'TOYS', { awning: ['#e0453a', '#ffd23f'], goods: ['#e0453a', '#3c7fd1', '#4fa83f'], door: '#4c8a2e' }));
  S.push(shop(K, 12, 4.6, 4.6, '#f4a259', 'CAFE', { awning: ['#5b3a29', '#f6e3c4'], goods: ['#ffffff', '#c98a4b'], door: '#5b3a29' }));
  // the banner across the bookshop + nut shop upper walls
  const ban = canvasTex(900, 420, (g, w, h) => { g.fillStyle = '#e0302a'; rr(g, 0, 0, w, h, 30); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 12; rr(g, 16, 16, w - 32, h - 32, 20); g.stroke(); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, 'NOVEMBER:', w * .8, 150); g.fillText('NOVEMBER:', w / 2, h * .32); fitText(g, 'NO NUTS', w * .8, 190); g.fillText('NO NUTS', w / 2, h * .7); });
  K.rb(3.7, 1.75, .08, -2.1, 4.95, -3.68, '#e0302a', { r: .03 }); const banner = K.face(3.6, 1.68, -2.1, 4.95, -3.635, ban);
  for (const bx of [-3.7, -.5]) K.cyl(.04, .04, .3, bx, 5.95, -3.7, '#dddddd', { seg: 8 });
  // the giant calendar billboard (scene 2): on the toy shop's upper wall, big
  const calTex = canvasTex(900, 1000, (g, w, h) => drawCalendar(g, w, h, {}));
  K.rb(2.5, 2.75, .12, 12, 7.0, -3.95, '#ffffff', { r: .05 });
  const calendar = K.face(2.4, 2.66, 12, 7.0, -3.885, calTex);
  K.box(4.6, 3.6, 6, 12, 7.0, -7, '#f4a259');                                                                  // the cafe gets a 2nd storey to carry it
  // sidewalk props (front layer): bench, lamp posts, planters, hydrant, bin
  const bench = K.group(-4.2, 0, .7); { const k = kit(bench); for (let i = 0; i < 3; i++) k.rb(2, .07, .14, 0, .48, -.18 + i * .17, '#c98a4b', { r: .02 }); for (let i = 0; i < 2; i++) k.rb(2, .14, .06, 0, .7 + i * .2, -.3, '#c98a4b', { r: .02 }); for (const sx of [-.85, .85]) { k.box(.08, .48, .5, sx, .24, 0, '#2f3d4a'); k.box(.08, .5, .06, sx, .75, -.3, '#2f3d4a'); } }
  const lamp = (x, z) => { const g = K.group(x, 0, z), k = kit(g); k.cyl(.16, .2, .3, 0, .15, 0, '#2f4f3f', { seg: 12 }); k.cyl(.07, .07, 3.6, 0, 1.95, 0, '#2f4f3f', { seg: 10 }); k.rb(.4, .5, .4, 0, 3.95, 0, '#fff3c4', { r: .06, m: { emissive: '#ffe9a0', emissiveIntensity: .25 } }); k.cyl(.3, .18, .14, 0, 4.25, 0, '#2f4f3f', { seg: 4 }).rotation.y = Math.PI / 4; return g; };
  lamp(-5.9, 1.5); lamp(6.2, 1.5); lamp(-9.4, 1.5);
  const planter = (x) => { K.rb(.9, .5, .9, x, .25, 1.2, '#b9b2a6', { r: .06 }); tree(K, x, 1.2, .62); };
  planter(-12.6); planter(1.6); planter(9.8);
  { const g = K.group(4.3, 0, 1.4), k = kit(g); k.cyl(.16, .18, .55, 0, .28, 0, '#e0302a', { seg: 14 }); k.sph(.17, 0, .58, 0, '#e0302a'); k.cyl(.07, .07, .4, 0, .38, 0, '#e0302a', { seg: 8 }).rotation.z = Math.PI / 2; }
  { const g = K.group(-7.6, 0, 1.3), k = kit(g); k.cyl(.27, .24, .85, 0, .43, 0, '#3c7fd1', { seg: 16 }); k.cyl(.3, .3, .06, 0, .87, 0, '#2f5f9e', { seg: 16 }); }
  // Nutty's window boards (scene 4): hidden, the scene shows them one by one
  const nut = S[2], boards = [];
  for (let i = 0; i < 4; i++) { const b = K.rb(nut.ww + .35, .27, .06, -2.1 + nut.wx, 2.15 - i * .42, -3.86, i % 2 ? '#c99a62' : '#b98852', { r: .02 }); b.rotation.z = (i % 2 ? -1 : 1) * .06; b.visible = false; boards.push(b); }
  // the peanut jar (scene 1 prop): separate so the scene can throw it
  const { jar, spill } = peanutJar(); P.add(spill);
  P.add(jar); jar.visible = false;
  // back layer: houses + trees + hills beyond the roofline
  const bk = ['#e8d5b7', '#d4e4f7', '#f2d0d9', '#d9ecd0'];
  for (let i = 0; i < 9; i++) K.box(6, 7 + (i % 3) * 1.5, 5, -24 + i * 6, (7 + (i % 3) * 1.5) / 2, -18, bk[i % 4]);
  for (let i = 0; i < 14; i++) tree(K, -26 + i * 4, -13 - (i % 2) * 2, 1.5 + (i % 3) * .2);
  for (let i = 0; i < 5; i++) K.sph(30, -60 + i * 30, -8, -90, '#7cc45f', { s: [1.4, .55, 1] });
  for (let i = 0; i < 8; i++) tree(K, -18 + i * 5, 13.5, 1.6);
  cloud(K, -14, 24, -70, 3.2); cloud(K, 12, 28, -80, 4); cloud(K, 34, 22, -65, 2.6); cloud(K, -40, 26, -90, 3.6);
  return { P, shops: S, banner, calendar, calTex, jar, bench, boards, spill };
}

// ---------- TOWN LIMIT ----------
export function townLimit(root) {
  const P = new THREE.Group(); P.name = 'townLimit'; root.add(P); const K = kit(P);
  ground(K, 400, 400, 0, 0, '#74c653', -.02);
  ground(K, 200, 3.6, 0, .6, '#5d6370', 0);                                          // road z -1.2..2.4
  for (let x = -60; x < 60; x += 3) K.box(1.4, .012, .12, x, .006, .6, '#f2f2f2');
  K.box(200, .012, .1, 0, .006, -1.05, '#f2c14e'); K.box(200, .012, .1, 0, .006, 2.25, '#f2c14e');
  ground(K, 200, 1.2, 0, -1.8, '#b9a27a', .005);                                    // dirt shoulder by the sign
  // the sign: LEAVING TOWN (wooden, cream board, round font)
  const sg = K.group(1.6, 0, -2.0), k = kit(sg);
  for (const sx of [-1.05, 1.05]) k.rb(.2, 2.3, .2, sx, 1.15, -.05, '#8a5a2b', { r: .04 });
  k.rb(2.7, 1.1, .16, 0, 1.85, .06, '#8a5a2b', { r: .1 });
  k.face(2.56, .98, 0, 1.85, .145, signTex('LEAVING TOWN', { w: 1280, h: 490, bg: '#fff4dc', fg: '#2f7a3a', border: '#2f7a3a', px: 220 }));
  flowerPot(k, -.6, 0, .35, .9); bush(k, .9, .25, .8, '#4fa83f');
  // fence behind (thick rails)
  for (let x = -30; x <= 30; x += 2.2) K.rb(.16, 1.1, .16, x, .55, -3.6, '#f6efe3', { r: .03 });
  for (const y of [.45, .9]) K.rb(62, .14, .08, 0, y, -3.6, '#f6efe3', { r: .02 });
  // front grass edge: tufts + flowers (camera side, z 3..6)
  const fc = ['#ff5d8f', '#ffd23f', '#ffffff', '#c86bff'];
  for (let i = 0; i < 40; i++) { const x = -9 + (i * 2.17) % 18, z = 3.2 + (i * 1.37) % 3; if (i % 3 === 0) K.sph(.07, x, .14, z, fc[i % 4]); else K.sph(.16, x, .08, z, '#5fb84a', { s: [1, .7, 1] }); }
  // trees + hills (back layer)
  for (let i = 0; i < 16; i++) tree(K, -30 + i * 4 + (i % 2), -9 - (i % 3) * 3.5, 1.4 + (i % 4) * .25);
  for (let i = 0; i < 8; i++) tree(K, -40 + i * 11, -26, 2.4);
  K.sph(40, -30, -14, -80, '#82c85f', { s: [1.6, .7, 1] }); K.sph(36, 30, -12, -70, '#6dbb4f', { s: [1.6, .7, 1] }); K.sph(48, 0, -20, -110, '#94d06c', { s: [1.8, .8, 1] });
  cloud(K, -10, 22, -60, 3); cloud(K, 16, 26, -75, 3.6); cloud(K, 40, 20, -55, 2.4);
  return { P, sign: sg };
}

// ---------- UNCLE RAY'S PORCH ----------
function certTex(year) {
  return canvasTex(256, 200, (g, w, h) => {
    g.fillStyle = '#d4a63a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fffaf0'; g.fillRect(14, 14, w - 28, h - 28);
    g.strokeStyle = '#d4a63a'; g.lineWidth = 3; g.strokeRect(24, 24, w - 48, h - 48);
    g.fillStyle = '#7a4a24'; g.textAlign = 'center'; g.textBaseline = 'middle'; fitText(g, 'NO NUT NOVEMBER', w * .74, 30); g.fillText('NO NUT NOVEMBER', w / 2, h * .33);
    g.font = FONT(34); g.fillStyle = '#2f7a3a'; g.fillText(String(year), w / 2, h * .56);
    g.fillStyle = '#e0302a'; g.beginPath(); g.arc(w * .76, h * .74, 18, 0, 7); g.fill(); g.fillStyle = '#d4a63a'; g.beginPath(); g.arc(w * .76, h * .74, 11, 0, 7); g.fill();
  });
}
export function rayPorch(root) {
  const P = new THREE.Group(); P.name = 'rayPorch'; root.add(P); const K = kit(P);
  ground(K, 400, 400, 0, 0, '#6cc24f', -.02);
  // the house: facade at z = -3
  const sid = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#9fcbe8'; g.fillRect(0, 0, w, h); g.fillStyle = '#8bbad9'; for (let y = 0; y < h; y += 32) g.fillRect(0, y + 28, w, 4); }, { repeat: [6, 7] });
  const H = K.group(0, 0, -3), k = kit(H);
  k.box(13, 4.2, 8, 0, 2.1, -4, new THREE.MeshStandardMaterial({ map: sid, roughness: .8 }));
  { const roof = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.6, 13.6, 3, 1), mat('#5a5f7a')); roof.rotation.z = Math.PI / 2; roof.rotation.x = Math.PI / 2; roof.scale.set(1, 1, .55); roof.position.set(0, 4.2 + 1.2, -4); roof.castShadow = roof.receiveShadow = true; H.add(roof); }
  k.box(.2, 4.2, 8.2, -6.55, 2.1, -4, '#ffffff'); k.box(.2, 4.2, 8.2, 6.55, 2.1, -4, '#ffffff');
  // door (hinged group: pivot at the left edge, closed = rotation 0)
  k.rb(1.3, 2.45, .16, 0, 1.78, .04, '#ffffff', { r: .03 });
  const doorPivot = k.group(-.5, .55, .1); { const kd = kit(doorPivot); kd.rb(1.0, 2.2, .1, .5, 1.1, 0, '#2f6e4f', { r: .03 }); kd.rb(.7, .8, .03, .5, 1.5, .06, '#3c8a63', { r: .03 }); kd.rb(.7, .6, .03, .5, .55, .06, '#3c8a63', { r: .03 }); kd.sph(.055, .88, 1.05, .08, '#e8c24a'); }
  k.box(1.0, 2.2, .02, 0, 1.65, .02, '#2a2018');                                    // the dark inside behind the door
  // windows with shutters
  const glass = new THREE.MeshStandardMaterial({ color: '#bfe3f5', roughness: .12, metalness: .1, emissive: '#4f7f99', emissiveIntensity: .2 });
  for (const wx of [-3.4, 3.4]) { k.box(1.4, 1.5, .06, wx, 2.1, .02, glass); k.rb(1.6, 1.7, .1, wx, 2.1, -.01, '#ffffff', { r: .03 }); k.rb(.08, 1.5, .12, wx, 2.1, .06, '#ffffff'); k.rb(1.4, .08, .12, wx, 2.1, .06, '#ffffff'); for (const s of [-1, 1]) k.rb(.5, 1.6, .08, wx + s * 1.08, 2.1, .06, '#2f6e4f', { r: .03 }); k.rb(1.7, .14, .3, wx, 1.3, .1, '#ffffff', { r: .03 }); }
  // the 12 certificates (2 rows x 3, each side of the door)
  const certs = [];
  for (let i = 0; i < 12; i++) { const side = i < 6 ? -1 : 1, j = i % 6, col = j % 3, row = Math.floor(j / 3); const x = side * (.95 + col * .48), y = 2.45 - row * .45; k.rb(.42, .34, .04, x, y, .04, '#d4a63a', { r: .015 }); certs.push(k.face(.38, .3, x, y, .065, certTex(2014 + i))); }
  // porch: deck, steps, posts, railing, roof
  const deckTop = .55;
  K.rb(10, deckTop, 2.8, 0, deckTop / 2, -1.6, '#b07a4a', { r: .03 });
  const plank = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#b98455'; g.fillRect(0, 0, w, h); g.fillStyle = '#9c6c42'; g.fillRect(0, h - 4, w, 4); }, { repeat: [1, 14] });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(10, 2.8), new THREE.MeshStandardMaterial({ map: plank, roughness: .8 })); m.rotation.x = -Math.PI / 2; m.position.set(0, deckTop + .002, -1.6); m.receiveShadow = true; P.add(m); }
  for (let i = 0; i < 3; i++) K.rb(1.6, deckTop - i * .18, .34, 2.6, (deckTop - i * .18) / 2, -.03 + i * .34, '#c18f5f', { r: .02 });
  for (const px of [-4.85, 1.65, 3.55, 4.85]) K.rb(.2, 2.9, .2, px, deckTop + 1.45, -.35, '#ffffff', { r: .03 });
  K.rb(10.4, .2, 3.4, 0, deckTop + 2.95, -1.55, '#ffffff', { r: .04 }); K.rb(10.6, .14, 3.6, 0, deckTop + 3.1, -1.55, '#5a5f7a', { r: .04 });
  for (const [x0, x1] of [[-4.85, 1.65], [3.55, 4.85]]) { const w = x1 - x0, cx = (x0 + x1) / 2; K.rb(w, .1, .12, cx, deckTop + .9, -.35, '#ffffff', { r: .02 }); K.rb(w, .08, .1, cx, deckTop + .12, -.35, '#ffffff', { r: .02 }); for (let x = x0 + .25; x < x1 - .1; x += .28) K.rb(.07, .78, .07, x, deckTop + .5, -.35, '#ffffff', { r: .01 }); }
  // porch life: a chair, a lamp by the door (off), a welcome mat
  { const g = K.group(-3.3, deckTop, -2.1), kk = kit(g); kk.rb(.7, .1, .6, 0, .45, 0, '#e8e0d2', { r: .03 }); kk.rb(.7, .7, .1, 0, .85, -.28, '#e8e0d2', { r: .03 }); for (const sx of [-.3, .3]) for (const sz of [-.25, .25]) kk.box(.06, .45, .06, sx, .22, sz, '#e8e0d2'); g.rotation.y = .3; }
  K.rb(1.2, .03, .6, 0, deckTop + .015, -2.5, '#a0522d', { r: .01 });
  const porchLight = K.rb(.22, .32, .18, .95, deckTop + 2.2, -2.9, '#fff3c4', { r: .05, m: { emissive: '#ffd27a', emissiveIntensity: 0 } });
  // the flower pot (front), hedges, a path, the neighbour's house + trees
  flowerPot(K, 1.55, 0, .45, 1.2); flowerPot(K, 3.75, 0, .45, 1.0);
  for (const x of [-4.2, -2.8, -1.4, 0]) bush(K, x, .1, 1.0);
  for (let i = 0; i < 6; i++) K.rb(.9, .04, .55, 2.6 + (i % 2) * .15, .02, 1.0 + i * .75, '#d8d2c6', { r: .02 });
  K.box(10, 4, 7, -15, 2, -6, '#f2d0d9'); K.box(10, 4, 7, 16, 2, -6, '#d9ecd0');
  for (const [x, z, s] of [[-8.4, -1, 1.5], [8.6, -1.5, 1.7], [-11, -12, 1.8], [10, -13, 2], [0, -16, 2.2], [-5, -15, 1.9], [5, -15, 2]]) tree(K, x, z, s);
  cloud(K, -12, 20, -60, 3); cloud(K, 14, 24, -70, 3.4);
  return { P, door: doorPivot, certs, porchLight, deckTop };
}

// ---------- XAVIER'S LIVING ROOM ----------
export function clockTex() { return canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(w / 2, h / 2, w * .47, 0, 7); g.fill(); g.lineWidth = 14; g.strokeStyle = '#2f3d4a'; g.stroke(); g.fillStyle = '#2f3d4a'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = FONT(34); for (let i = 1; i <= 12; i++) { const a = i / 12 * 6.283; g.fillText(String(i), w / 2 + Math.sin(a) * w * .34, h / 2 - Math.cos(a) * h * .34); } }); }
export function livingRoom(root) {
  const P = new THREE.Group(); P.name = 'livingRoom'; root.add(P); const K = kit(P);
  const W = 9, D = 7, Hh = 4.6, bz = -3.5;
  // floor (wood) + walls (soft mint with a white wainscot)
  const wood = canvasTex(256, 256, (g, w, h) => { const c = ['#c98f5a', '#bf8551', '#d39a64', '#c48a55']; for (let i = 0; i < 8; i++) { g.fillStyle = c[i % 4]; g.fillRect(0, i * 32, w, 32); g.fillStyle = '#a8703f'; g.fillRect(0, i * 32 + 30, w, 2); g.fillRect((i * 97) % w, i * 32, 2, 32); } }, { repeat: [4, 4] });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(W, D + 4), new THREE.MeshStandardMaterial({ map: wood, roughness: .7 })); m.rotation.x = -Math.PI / 2; m.position.set(0, 0, bz + (D + 4) / 2); m.receiveShadow = true; P.add(m); }
  const wallM = mat('#d3f0e0', { roughness: .9 }), wain = mat('#ffffff', { roughness: .8 });
  const dX = -2.9, wX = 2.7, wY = 1.75;
  const seg = (x0, x1, y0, y1, m, z = bz - .1, d = .2) => K.box(x1 - x0, y1 - y0, d, (x0 + x1) / 2, (y0 + y1) / 2, z, m);
  seg(-W / 2, dX - .55, 0, Hh, wallM); seg(dX - .55, dX + .55, 2.3, Hh, wallM); seg(dX + .55, wX - .85, 0, Hh, wallM);
  seg(wX - .85, wX + .85, 0, 1.1, wallM); seg(wX - .85, wX + .85, 2.4, Hh, wallM); seg(wX + .85, W / 2, 0, Hh, wallM);
  K.box(.2, Hh, D + 2, -W / 2 - .1, Hh / 2, bz + (D + 2) / 2, wallM); K.box(.2, Hh, D + 2, W / 2 + .1, Hh / 2, bz + (D + 2) / 2, wallM);
  seg(-W / 2, dX - .55, 0, .9, wain, bz + .02, .04); seg(dX + .55, W / 2, 0, .9, wain, bz + .02, .04);
  seg(-W / 2, dX - .55, .89, .95, '#e8e0d2', bz + .04, .08); seg(dX + .55, W / 2, .89, .95, '#e8e0d2', bz + .04, .08);
  K.box(.04, .9, D + 2, -W / 2 + .02, .45, bz + (D + 2) / 2, wain); K.box(.04, .9, D + 2, W / 2 - .02, .45, bz + (D + 2) / 2, wain);
  { const c = new THREE.Mesh(new THREE.PlaneGeometry(W + .4, D + 4), mat('#fbf6ee', { roughness: 1 })); c.rotation.x = Math.PI / 2; c.position.set(0, Hh, bz + (D + 4) / 2); P.add(c); }
  K.box(W, .16, .2, 0, Hh - .08, bz + .02, '#ffffff');
  // the porch outside the door + the street backdrop (seen through the door and the window)
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(14, 4), mat('#8a8f99', { roughness: .95 })); m.rotation.x = -Math.PI / 2; m.position.set(0, -.005, bz - 2); m.receiveShadow = true; P.add(m); }
  // front door (back wall, left): frame + hinged door (pivot at its left edge)
  for (const sx of [-.6, .6]) K.rb(.14, 2.35, .16, dX + sx, 1.17, bz + .02, '#ffffff', { r: .03 }); K.rb(1.34, .14, .16, dX, 2.33, bz + .02, '#ffffff', { r: .03 });
  const door = K.group(dX - .5, 0, bz + .1); { const kd = kit(door); kd.rb(1.0, 2.2, .09, .5, 1.1, 0, '#e0784a', { r: .03 }); kd.rb(.7, .8, .03, .5, 1.5, .055, '#ea8a5c', { r: .03 }); kd.rb(.7, .6, .03, .5, .55, .055, '#ea8a5c', { r: .03 }); kd.sph(.055, .88, 1.05, .07, '#e8c24a'); }
  // window (back wall, right) with the outside behind it
  const outside = canvasTex(1024, 448, (g, w, h) => drawOutside(g, w, h, 'evening'));
  K.face(16, 7, 0, 2.6, bz - 4, outside, { glow: .9 });
  const glass = new THREE.MeshStandardMaterial({ color: '#cfe8f5', roughness: .05, metalness: .1, transparent: true, opacity: .12 });
  K.box(1.6, 1.3, .03, wX, wY, bz - .06, glass);
  for (const [bw, bh, bx, by] of [[1.8, .12, wX, wY + .7], [1.8, .12, wX, wY - .7], [.12, 1.5, wX - .85, wY], [.12, 1.5, wX + .85, wY], [.06, 1.3, wX, wY], [1.6, .06, wX, wY]]) K.rb(bw, bh, .12, bx, by, bz + .05, '#ffffff', { r: .02 });
  K.rb(2.0, .1, .3, wX, wY - .78, bz + .14, '#ffffff', { r: .02 });
  for (const s of [-1, 1]) K.rb(.45, 1.9, .05, wX + s * 1.12, wY - .05, bz + .12, '#f2c14e', { r: .02 });
  // calendar (big) + wall clock (hands animate) on the back wall
  const calTex = canvasTex(700, 780, (g, w, h) => drawCalendar(g, w, h, { crossed: 28, circle: 29 }));
  const calendar = K.face(1.05, 1.17, -.55, 2.1, bz + .03, calTex);
  K.cyl(.33, .33, .06, 1.0, 2.35, bz + .04, '#2f3d4a', { seg: 32 }).rotation.x = Math.PI / 2;
  const cface = K.face(.6, .6, 1.0, 2.35, bz + .075, clockTex());
  const hands = K.group(1.0, 2.35, bz + .085); const hk = kit(hands);
  const hourH = hk.group(0, 0, 0), minH = hk.group(0, 0, .006); kit(hourH).box(.035, .17, .008, 0, .07, 0, '#2f3d4a'); kit(minH).box(.025, .25, .008, 0, .11, 0, '#e0302a'); hk.sph(.025, 0, 0, .01, '#2f3d4a');
  const setClock = (hh, mm) => { minH.rotation.z = -(mm / 60) * Math.PI * 2; hourH.rotation.z = -((hh % 12) + mm / 60) / 12 * Math.PI * 2; };
  setClock(6, 0);
  // couch (middle), rug, coffee table (front), floor lamp, plant, shelf, a picture
  const couch = K.group(.3, 0, -2.55); { const kc = kit(couch), c = '#e67e3c', c2 = '#d06a2c'; kc.rb(2.6, .45, .95, 0, .3, 0, c2, { r: .08 }); kc.rb(2.6, .75, .3, 0, .75, -.36, c, { r: .1 }); for (const s of [-1, 1]) kc.rb(.3, .62, .95, s * 1.3, .45, 0, c, { r: .1 }); for (const s of [-.62, .62]) kc.rb(1.2, .18, .82, s, .6, .05, '#f08f4f', { r: .07 }); kc.rb(.45, .38, .14, -.85, .85, -.15, '#5fb2d9', { r: .08 }).rotation.z = .2; for (const sx of [-1.2, 1.2]) for (const sz of [-.38, .38]) kc.cyl(.04, .03, .08, sx, .04, sz, '#5b3a29', { seg: 8 }); }
  const rugT = canvasTex(512, 384, (g, w, h) => { g.fillStyle = '#4f7fd1'; rr(g, 0, 0, w, h, 60); g.fill(); g.strokeStyle = '#ffd23f'; g.lineWidth = 16; rr(g, 26, 26, w - 52, h - 52, 44); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 8; rr(g, 56, 56, w - 112, h - 112, 30); g.stroke(); });
  { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 2.5), new THREE.MeshStandardMaterial({ map: rugT, roughness: .95, transparent: true, alphaTest: .5 })); m.rotation.x = -Math.PI / 2; m.position.set(.2, .006, -.45); m.receiveShadow = true; P.add(m); }
  const table = K.group(.2, 0, 1.25); { const kt = kit(table); kt.rb(1.6, .1, .8, 0, .42, 0, '#8a5a2b', { r: .03 }); for (const sx of [-.7, .7]) for (const sz of [-.32, .32]) kt.rb(.08, .4, .08, sx, .2, sz, '#6b4422', { r: .02 }); kt.rb(1.4, .04, .62, 0, .12, 0, '#8a5a2b', { r: .01 }); kt.rb(.3, .04, .22, .5, .49, .1, '#3c7fd1', { r: .01 }); }
  // the cookie plate (a group the scene moves: in Tasha's hands, then on the table)
  const plate = cookiePlate(); P.add(plate);
  const lampG = K.group(3.6, 0, -2.6); const lampShade = (() => { const kl = kit(lampG); kl.cyl(.2, .22, .05, 0, .025, 0, '#2f3d4a', { seg: 16 }); kl.cyl(.025, .025, 1.6, 0, .82, 0, '#2f3d4a', { seg: 8 }); return kl.cyl(.18, .3, .36, 0, 1.75, 0, '#fff3c4', { seg: 20, m: { emissive: '#ffd27a', emissiveIntensity: 0 } }); })();
  { const g = K.group(-3.9, 0, -.3), kp = kit(g); kp.cyl(.26, .2, .5, 0, .25, 0, '#ffffff', { seg: 16 }); for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, l = kp.sph(.22, Math.cos(a) * .2, .85 + (i % 2) * .25, Math.sin(a) * .2, '#3fa34d', { s: [.6, 1.4, .6] }); l.rotation.z = Math.cos(a) * .5; l.rotation.x = Math.sin(a) * .5; } kp.sph(.24, 0, 1.15, 0, '#4fb85a', { s: [.7, 1.3, .7] }); }
  { const g = K.group(4.3, 0, .6), ks = kit(g); ks.rb(.4, 1.9, 1.6, 0, .95, 0, '#ffffff', { r: .03 }); const bc = ['#e0453a', '#3c7fd1', '#f2c14e', '#4fa83f', '#c86bff']; for (let s = 0; s < 3; s++) for (let i = 0; i < 6; i++) ks.rb(.26, .3 + (i % 3) * .04, .14, -.12, .35 + s * .6 + .17, -.55 + i * .2, bc[(i + s) % 5], { r: .02 }); g.rotation.y = 0; }
  { const pic = canvasTex(256, 192, (g, w, h) => { g.fillStyle = '#9fd3ef'; g.fillRect(0, 0, w, h); g.fillStyle = '#6cc24f'; g.beginPath(); g.ellipse(w * .3, h, w * .5, h * .45, 0, 0, 7); g.fill(); g.fillStyle = '#4fa83f'; g.beginPath(); g.ellipse(w * .85, h, w * .45, h * .55, 0, 0, 7); g.fill(); g.fillStyle = '#ffd23f'; g.beginPath(); g.arc(w * .75, h * .28, 22, 0, 7); g.fill(); }); K.rb(.9, .7, .05, -4.47, 2.0, -1.2, '#8a5a2b', { r: .02 }).rotation.y = Math.PI / 2; K.face(.8, .6, -4.43, 2.0, -1.2, pic, { ry: Math.PI / 2 }); }
  // siren lights (outside, through the window + the door): off until the cops come
  const sirenR = new THREE.PointLight('#ff2a2a', 0, 14, 1.2), sirenB = new THREE.PointLight('#2a5aff', 0, 14, 1.2);
  sirenR.position.set(wX - .5, 1.6, bz - 1.2); sirenB.position.set(dX + .4, 1.6, bz - 1.2); P.add(sirenR, sirenB);
  return { P, door, calendar, calTex, setClock, plate, lampShade, outside, sirenR, sirenB, couch, table, bz, dX, wX };
}
export function drawOutside(g, w, h, mood = 'evening', siren = 0) {
  const sky = { day: ['#7cc4f5', '#cfe9fb'], evening: ['#5a4a9a', '#ffb27a'], night: ['#0f1736', '#28305a'] }[mood];
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  const houses = [['#e8d5b7', .05, .52], ['#f2d0d9', .3, .58], ['#d4e4f7', .55, .5], ['#d9ecd0', .78, .56]];
  for (const [c, x, y] of houses) { g.fillStyle = mood === 'night' ? '#3a3f5c' : c; g.fillRect(w * x, h * y, w * .2, h * (1 - y)); g.beginPath(); g.moveTo(w * x - 8, h * y); g.lineTo(w * (x + .1), h * (y - .12)); g.lineTo(w * (x + .2) + 8, h * y); g.fill(); g.fillStyle = mood === 'day' ? '#a9dcf5' : '#ffd27a'; g.fillRect(w * (x + .06), h * (y + .1), w * .07, h * .08); }
  g.fillStyle = mood === 'night' ? '#1e2a1e' : '#5fb84a'; g.fillRect(0, h * .85, w, h * .15);
  if (siren) { g.fillStyle = siren > 0 ? 'rgba(255,40,40,.45)' : 'rgba(40,90,255,.45)'; g.fillRect(0, 0, w, h); }
}
// k: 0 = day, .5 = evening, 1 = night (cross-fades the painted street)
export function drawOutsideK(g, w, h, k, siren = 0) {
  const [a, b, u] = k < .5 ? ['day', 'evening', k / .5] : ['evening', 'night', (k - .5) / .5];
  drawOutside(g, w, h, a, 0); if (u > 0) { g.save(); g.globalAlpha = u; drawOutside(g, w, h, b, 0); g.restore(); }
  if (siren) { g.fillStyle = siren > 0 ? 'rgba(255,40,40,.45)' : 'rgba(40,90,255,.45)'; g.fillRect(0, 0, w, h); }
}
export function cookiePlate() {
  const g = new THREE.Group(), k = kit(g);
  k.cyl(.26, .2, .04, 0, .02, 0, '#ffffff', { seg: 28 });
  const ck = canvasTex(128, 128, (c, w, h) => { c.fillStyle = '#d9a066'; c.beginPath(); c.arc(64, 64, 62, 0, 7); c.fill(); c.strokeStyle = '#b97c44'; c.lineWidth = 5; for (const o of [-16, 0, 16]) { c.beginPath(); c.moveTo(30, 64 + o); c.lineTo(98, 64 + o); c.stroke(); c.beginPath(); c.moveTo(64 + o, 30); c.lineTo(64 + o, 98); c.stroke(); } });
  const top = new THREE.MeshStandardMaterial({ map: ck, roughness: .8 }), side = mat('#c98f52');
  const pos = [[0, .06, 0], [-.11, .06, .06], [.11, .06, .05], [0, .06, -.11], [.06, .1, .02], [-.05, .1, -.04]];
  g.userData.cookies = pos.map(([x, y, z], i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(.085, .085, .035, 20), [side, top, top]); m.position.set(x, y, z); m.rotation.y = i; m.castShadow = true; g.add(m); return m; });
  return g;
}

// ---------- lighting moods (bright, soft, faces always lit) ----------
export function makeLights(scene) {
  const sun = new THREE.DirectionalLight('#fff6e8', 2.4); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: .5, far: 80 }); scene.add(sun, sun.target);
  const hemi = new THREE.HemisphereLight('#dff0ff', '#a6c48a', 1.7); scene.add(hemi);
  const fill = new THREE.DirectionalLight('#ffffff', .6); scene.add(fill, fill.target);
  const lamp = new THREE.PointLight('#ffd9a0', 0, 9, 1.4); lamp.castShadow = false; scene.add(lamp);
  const skies = new THREE.Group(); scene.add(skies);
  const S = { day: skyDome(skies, '#5aaef0', '#9fd3f7', '#e9f6ff'), evening: skyDome(skies, '#4b3f8f', '#e98a6a', '#ffd29a'), night: skyDome(skies, '#0b1230', '#1a2550', '#2a3466'), gray: skyDome(skies, '#4a5068', '#8a8c9c', '#c9c0bc'), sunrise: skyDome(skies, '#4a6aa8', '#f2a679', '#ffd9a0') };
  const M = {
    day:      { sun: ['#fff6e8', 2.5, [8, 14, 9]], hemi: ['#dff0ff', '#d8d2bf', 1.75], fill: .55, sky: 'day', fog: '#cfe9fb' },
    evening:  { sun: ['#ffc48a', 2.1, [-10, 7, 9]], hemi: ['#ffd8c2', '#8a7a9a', 1.6], fill: .7, sky: 'evening', fog: '#f2b48a' },
    night13:  { sun: ['#a9bbff', 1.0, [-6, 14, 8]], hemi: ['#8f9fdf', '#3a4058', 1.7], fill: .8, sky: 'night', fog: '#141c38', lamp: 0 },
    grayDawn: { sun: ['#c8cad8', .8, [-12, 6, 6]], hemi: ['#b8bccb', '#5a5f6a', 1.4], fill: .6, sky: 'gray', fog: '#8a8c9c', lamp: 0 },
    sunrise:  { sun: ['#ffb27a', 2.3, [-14, 4, 6]], hemi: ['#ffe0cc', '#7a6a6a', 1.6], fill: .65, sky: 'sunrise', fog: '#f2c09a', lamp: 0 },
    busDay:   { sun: ['#fff1dc', 2.0, [6, 10, 4]], hemi: ['#eef6ff', '#c9b994', 1.9], fill: .7, sky: 'day', fog: null, lamp: 0 },
    busNight: { sun: ['#7f90d8', .5, [6, 10, 4]], hemi: ['#9aa6d8', '#4a4560', 1.6], fill: .7, sky: 'night', fog: null, lamp: 0 },
    roomDay:  { sun: ['#fff1dc', 1.2, [4, 9, 8]], hemi: ['#fff6ea', '#d8b994', 2.0], fill: .7, sky: 'day', fog: null, lamp: 0 },
    roomEve:  { sun: ['#ffd2a8', 1.0, [4, 9, 8]], hemi: ['#ffe9d6', '#c9a07a', 1.9], fill: .75, sky: 'evening', fog: null, lamp: .6 },
    roomNight:{ sun: ['#9fb0ff', .3, [4, 9, 8]], hemi: ['#d9c8e8', '#5a4a6a', 1.05], fill: .55, sky: 'night', fog: null, lamp: 3.2 },
  };
  let cur = null;
  for (const k in S) { S[k].material.transparent = true; S[k].renderOrder = -10; }
  const cA = new THREE.Color(), cB = new THREE.Color();
  // blend: k 0 = roomDay, .5 = roomEve, 1 = roomNight (every light colour, intensity, sun angle and the sky cross-fade)
  const blend = (k, at = new THREE.Vector3()) => {
    const [ma, mb, u] = k < .5 ? [M.roomDay, M.roomEve, k / .5] : [M.roomEve, M.roomNight, (k - .5) / .5]; cur = 'blend';
    const L2 = (x, y) => x + (y - x) * u;
    sun.color.copy(cA.set(ma.sun[0]).lerp(cB.set(mb.sun[0]), u)); sun.intensity = L2(ma.sun[1], mb.sun[1]);
    sun.position.set(at.x + L2(ma.sun[2][0], mb.sun[2][0]), at.y + L2(ma.sun[2][1], mb.sun[2][1]) - 3 * Math.sin(Math.PI * Math.min(1, k * 1.4)), at.z + L2(ma.sun[2][2], mb.sun[2][2])); sun.target.position.copy(at);
    hemi.color.copy(cA.set(ma.hemi[0]).lerp(cB.set(mb.hemi[0]), u)); hemi.groundColor.copy(cA.set(ma.hemi[1]).lerp(cB.set(mb.hemi[1]), u)); hemi.intensity = L2(ma.hemi[2], mb.hemi[2]);
    fill.intensity = L2(ma.fill, mb.fill); fill.position.set(at.x - 6, at.y + 4, at.z + 10); fill.target.position.copy(at); lamp.intensity = L2(ma.lamp || 0, mb.lamp || 0);
    for (const q in S) { S[q].visible = q === ma.sky || q === mb.sky; S[q].material.opacity = q === mb.sky ? u : q === ma.sky ? 1 : 0; S[q].renderOrder = q === mb.sky ? -9 : -10; }
    scene.fog = null;
  };
  const set = (mood, at = new THREE.Vector3()) => {
    const m = M[mood]; cur = mood;
    sun.color.set(m.sun[0]); sun.intensity = m.sun[1]; sun.position.set(at.x + m.sun[2][0], at.y + m.sun[2][1], at.z + m.sun[2][2]); sun.target.position.copy(at);
    hemi.color.set(m.hemi[0]); hemi.groundColor.set(m.hemi[1]); hemi.intensity = m.hemi[2];
    fill.intensity = m.fill; fill.position.set(at.x - 6, at.y + 4, at.z + 10); fill.target.position.copy(at);
    lamp.intensity = m.lamp || 0;
    for (const k in S) { S[k].visible = k === m.sky; S[k].material.opacity = 1; }
    scene.fog = m.fog ? new THREE.Fog(m.fog, 70, 260) : null;
  };
  return { sun, hemi, fill, lamp, set, blend, get mood() { return cur; } };
}
