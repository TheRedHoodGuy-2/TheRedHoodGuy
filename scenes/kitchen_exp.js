// KITCHEN EXPERIMENT (Xavier 2026-12-01 05:10): everything in frame created from scratch in code - no Roblox pulls,
// no Poly Haven. Base R6 bodies with toned-down grain, self-drawn fits on the classic template, self-drawn face packs
// (opts.faces: 'v1' = Xavier's Paint sketch style, 'mini' = minifig-style pack drawn by Claude, no copied LEGO decals),
// code-built hair + glasses + mustache(2D), full code-built kitchen (cabinets, range, hood, fridge, sink, island, props),
// Ricks-style light + color: bright, clean whites (NO sepia), colour lives in the materials, one motivated key.
// One stop-in-time frame: dad mid pancake-flip (shocked), mom at the island smiling at him, kid mid-run through the door.
import * as THREE from 'three';
import { makeR6, TEMPLATE } from '../engine/r6.js';
import { poseRig } from '../engine/rig.js';

const N = Math.PI, cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const std = o => new THREE.MeshStandardMaterial(o);
const M = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = m.receiveShadow = true; return m; };
const box = (w, h, d, mat) => M(new THREE.BoxGeometry(w, h, d), mat);
const cyl = (r0, r1, h, mat, seg = 24) => M(new THREE.CylinderGeometry(r0, r1, h, seg), mat);
const rnd = (() => { let s = 7; return () => (s = s * 16807 % 2147483647) / 2147483647; })();

// ---------- canvas materials (all painted here) ----------
function woodTex(base = '#c89a62', dark = '#8a6238', w = 512, h = 512, plank = 86) {
  const c = cv(w, h), g = c.getContext('2d'); g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += plank) { g.fillStyle = `rgba(0,0,0,${.05 + rnd() * .05})`; g.fillRect(0, y, w, 3);
    for (let i = 0; i < 26; i++) { g.strokeStyle = `rgba(${90 + rnd() * 40 | 0},${60 + rnd() * 30 | 0},30,${.06 + rnd() * .09})`; g.lineWidth = 1 + rnd() * 2;
      const yy = y + 6 + rnd() * (plank - 10); g.beginPath(); g.moveTo(0, yy); g.bezierCurveTo(w * .3, yy + rnd() * 8 - 4, w * .6, yy + rnd() * 8 - 4, w, yy + rnd() * 6 - 3); g.stroke(); }
    if (rnd() < .8) { const kx = rnd() * w, ky = y + plank * (.3 + rnd() * .4); g.fillStyle = dark; g.beginPath(); g.ellipse(kx, ky, 4 + rnd() * 3, 2.5 + rnd() * 2, 0, 0, 7); g.fill(); } }
  return tex(c);
}
function checkerFloor() {   // big warm checker, light wear
  const c = cv(1024, 1024), g = c.getContext('2d'), n = 8, s = 1024 / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#3f6f73' : '#efe6d6'; g.fillRect(i * s, j * s, s, s);
    g.fillStyle = `rgba(0,0,0,${.03 + rnd() * .04})`; for (let k = 0; k < 5; k++) g.fillRect(i * s + rnd() * s, j * s + rnd() * s, 2 + rnd() * 10, 1 + rnd() * 2); }
  g.strokeStyle = 'rgba(60,50,40,.35)'; g.lineWidth = 3; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, 1024); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(1024, i * s); g.stroke(); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function subwayTex() {   // white subway tiles + grout
  const c = cv(512, 512), g = c.getContext('2d'); g.fillStyle = '#cfd4d2'; g.fillRect(0, 0, 512, 512);
  const tw = 128, th = 64; for (let r = 0; r < 8; r++) for (let q = -1; q < 5; q++) { const x = q * tw + (r % 2 ? tw / 2 : 0), y = r * th;
    const gr = g.createLinearGradient(x, y, x, y + th); gr.addColorStop(0, '#fbfbf8'); gr.addColorStop(1, '#e9ebe6'); g.fillStyle = gr;
    g.fillRect(x + 3, y + 3, tw - 6, th - 6); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x + 3, y + 3, tw - 6, 6); }
  const t = tex(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
function shakerDoor(col = '#2e7f86', w = 256, h = 320) {   // painted cabinet door: frame + inset panel + wear
  const c = cv(w, h), g = c.getContext('2d'); g.fillStyle = col; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(26, 26, w - 52, h - 52); g.fillStyle = col; g.fillRect(34, 34, w - 68, h - 68);
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(26, 26, w - 52, 8); g.fillRect(26, 26, 8, h - 52);
  g.fillStyle = 'rgba(0,0,0,.10)'; g.fillRect(34, h - 42, w - 68, 8);
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,255,255,${.02 + rnd() * .04})`; g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 14); }
  return tex(c);
}
function gardenView() {   // what the window sees: sky, hedge, a tree
  const c = cv(512, 512), g = c.getContext('2d');
  const sk = g.createLinearGradient(0, 0, 0, 360); sk.addColorStop(0, '#5aa7e8'); sk.addColorStop(1, '#bfe3f7'); g.fillStyle = sk; g.fillRect(0, 0, 512, 360);
  g.fillStyle = 'rgba(255,255,255,.85)'; for (const [x, y, r] of [[120, 90, 34], [160, 86, 44], [205, 94, 32], [380, 150, 30], [420, 146, 38]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  g.fillStyle = '#5f9e55'; g.fillRect(0, 330, 512, 182); g.fillStyle = '#4e8a46'; for (let x = 0; x < 512; x += 26) { g.beginPath(); g.arc(x + 13, 336, 20, N, 0); g.fill(); }
  g.fillStyle = '#7a5230'; g.fillRect(70, 200, 22, 140); g.fillStyle = '#3e7f3a'; for (const [x, y, r] of [[80, 180, 55], [45, 210, 38], [120, 212, 40]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  return tex(c);
}
function clothNoise(g, x, y, w, h, amt = .05) { for (let i = 0; i < w * h / 160; i++) { g.fillStyle = `rgba(0,0,0,${rnd() * amt})`; g.fillRect(x + rnd() * w, y + rnd() * h, 1, 1 + rnd() * 2); g.fillStyle = `rgba(255,255,255,${rnd() * amt})`; g.fillRect(x + rnd() * w, y + rnd() * h, 1, 1); } }

// ---------- FITS: drawn on the Roblox classic template (585 x 559) ----------
function fitDad() {   // light-blue button-up + white half apron; navy trousers
  const sh = cv(585, 559), g = sh.getContext('2d');
  const paintAll = (part, fn) => { for (const k of ['front', 'back', 'left', 'right', 'top', 'bottom']) { const r = TEMPLATE[part][k]; if (!r) continue; g.save(); g.beginPath(); g.rect(...r); g.clip(); fn(r, k); g.restore(); } };
  const shirt = '#9ec7e8', shirtD = '#7fa9cc';
  for (const p of ['torso', 'armR', 'armL']) paintAll(p, (r, k) => { g.fillStyle = shirt; g.fillRect(...r);
    g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(r[0], r[1] + r[3] * .82, r[2], r[3] * .18);   // lower shade
    clothNoise(g, ...r, .045); if (k === 'bottom' || k === 'top') { g.fillStyle = shirtD; g.fillRect(...r); } });
  // cuffs
  for (const p of ['armR', 'armL']) { const r = TEMPLATE[p].front, rr = [TEMPLATE[p].left, TEMPLATE[p].right, TEMPLATE[p].back, r]; for (const q of rr) { g.fillStyle = shirtD; g.fillRect(q[0], q[1] + q[3] - 14, q[2], 14); } }
  // torso front: apron over shirt + collar + buttons above apron
  const f = TEMPLATE.torso.front;
  g.fillStyle = '#f6f2e8'; g.fillRect(f[0] + 10, f[1] + 46, f[2] - 20, f[3] - 46);               // apron bib
  g.strokeStyle = '#d9d2bf'; g.lineWidth = 3; g.strokeRect(f[0] + 10, f[1] + 46, f[2] - 20, f[3] - 46);
  g.strokeStyle = '#b9b2a0'; g.lineWidth = 5; g.beginPath(); g.moveTo(f[0] + 14, f[1] + 50); g.lineTo(f[0] + 4, f[1] + 30); g.moveTo(f[0] + f[2] - 14, f[1] + 50); g.lineTo(f[0] + f[2] - 4, f[1] + 30); g.stroke();   // straps
  g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(f[0] + 10, f[1] + f[3] - 26, f[2] - 20, 26);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(f[0] + f[2] / 2 - 26, f[1]); g.lineTo(f[0] + f[2] / 2, f[1] + 26); g.lineTo(f[0] + f[2] / 2 + 26, f[1]); g.closePath(); g.fill();   // collar V
  g.strokeStyle = shirtD; g.lineWidth = 2; g.stroke();
  g.fillStyle = '#49617a'; for (let i = 0; i < 2; i++) { g.beginPath(); g.arc(f[0] + f[2] / 2, f[1] + 34 + i * 10, 2.6, 0, 7); g.fill(); }
  // apron pocket
  g.fillStyle = '#ece7da'; g.fillRect(f[0] + 34, f[1] + 86, f[2] - 68, 30); g.strokeStyle = '#cfc8b5'; g.lineWidth = 2; g.strokeRect(f[0] + 34, f[1] + 86, f[2] - 68, 30);
  // back: plain shirt + apron tie knot
  const b = TEMPLATE.torso.back; g.fillStyle = '#e8e2d2'; g.fillRect(b[0] + b[2] / 2 - 10, b[1] + 60, 20, 12);
  const pn = cv(585, 559), pg = pn.getContext('2d'); const navy = '#3a4a63', navyD = '#2c3a50';
  const pAll = (part, fn) => { for (const k of ['front', 'back', 'left', 'right', 'top', 'bottom']) { const r = TEMPLATE[part][k]; if (!r) continue; pg.save(); pg.beginPath(); pg.rect(...r); pg.clip(); fn(r, k); pg.restore(); } };
  for (const p of ['legR', 'legL']) pAll(p, r => { pg.fillStyle = navy; pg.fillRect(...r); clothNoise(pg, ...r, .04); pg.fillStyle = 'rgba(255,255,255,.05)'; pg.fillRect(r[0] + r[2] / 2 - 2, r[1], 2, r[3]); pg.fillStyle = navyD; pg.fillRect(r[0], r[1] + r[3] - 12, r[2], 12); });
  pAll('torso', r => { pg.fillStyle = navy; pg.fillRect(r[0], r[1] + r[3] * .72, r[2], r[3] * .28); pg.fillStyle = '#23303f'; pg.fillRect(r[0], r[1] + r[3] * .72, r[2], 10); });   // waistband under apron
  return { shirt: sh, pants: pn };
}
function fitMom() {   // sage blouse + red gingham apron skirt front; warm grey slacks
  const sh = cv(585, 559), g = sh.getContext('2d');
  const sage = '#8fae87', sageD = '#74936d';
  const all = (part, fn) => { for (const k of ['front', 'back', 'left', 'right', 'top', 'bottom']) { const r = TEMPLATE[part][k]; if (!r) continue; g.save(); g.beginPath(); g.rect(...r); g.clip(); fn(r, k); g.restore(); } };
  for (const p of ['torso', 'armR', 'armL']) all(p, (r, k) => { g.fillStyle = sage; g.fillRect(...r); clothNoise(g, ...r, .05); if (k !== 'top') { g.fillStyle = 'rgba(0,0,0,.07)'; g.fillRect(r[0], r[1] + r[3] * .85, r[2], r[3] * .15); } });
  for (const p of ['armR', 'armL']) for (const k of ['front', 'back', 'left', 'right']) { const r = TEMPLATE[p][k]; g.fillStyle = sageD; g.fillRect(r[0], r[1] + r[3] - 34, r[2], 10); }   // rolled cuffs
  const f = TEMPLATE.torso.front;
  // gingham apron bib
  g.save(); g.beginPath(); g.rect(f[0] + 18, f[1] + 40, f[2] - 36, f[3] - 40); g.clip();
  g.fillStyle = '#efe8e0'; g.fillRect(f[0], f[1], f[2], f[3]);
  g.fillStyle = 'rgba(196,74,74,.55)'; for (let x = f[0] + 18; x < f[0] + f[2] - 18; x += 16) g.fillRect(x, f[1], 8, f[3]);
  for (let y = f[1] + 40; y < f[1] + f[3]; y += 16) g.fillRect(f[0], y, f[2], 8); g.restore();
  g.strokeStyle = '#b8503f'; g.lineWidth = 3; g.strokeRect(f[0] + 18, f[1] + 40, f[2] - 36, f[3] - 40);
  g.strokeStyle = '#c0574b'; g.lineWidth = 4; g.beginPath(); g.moveTo(f[0] + 22, f[1] + 44); g.lineTo(f[0] + 10, f[1] + 20); g.moveTo(f[0] + f[2] - 22, f[1] + 44); g.lineTo(f[0] + f[2] - 10, f[1] + 20); g.stroke();
  g.fillStyle = sageD; g.beginPath(); g.moveTo(f[0] + f[2] / 2 - 20, f[1]); g.lineTo(f[0] + f[2] / 2, f[1] + 18); g.lineTo(f[0] + f[2] / 2 + 20, f[1]); g.closePath(); g.fill();   // neckline
  const pn = cv(585, 559), pg = pn.getContext('2d'); const grey = '#6e6a72', greyD = '#59555e';
  const pAll = (part, fn) => { for (const k of ['front', 'back', 'left', 'right', 'top', 'bottom']) { const r = TEMPLATE[part][k]; if (!r) continue; pg.save(); pg.beginPath(); pg.rect(...r); pg.clip(); fn(r, k); pg.restore(); } };
  for (const p of ['legR', 'legL']) pAll(p, r => { pg.fillStyle = grey; pg.fillRect(...r); clothNoise(pg, ...r, .04); pg.fillStyle = greyD; pg.fillRect(r[0], r[1] + r[3] - 10, r[2], 10); });
  pAll('torso', r => { pg.fillStyle = grey; pg.fillRect(r[0], r[1] + r[3] * .74, r[2], r[3] * .26); });
  return { shirt: sh, pants: pn };
}
function fitKid() {   // red tee with a drawn rocket; denim shorts
  const sh = cv(585, 559), g = sh.getContext('2d');
  const red = '#d9574b', redD = '#b8443c';
  const all = (part, fn) => { for (const k of ['front', 'back', 'left', 'right', 'top', 'bottom']) { const r = TEMPLATE[part][k]; if (!r) continue; g.save(); g.beginPath(); g.rect(...r); g.clip(); fn(r, k); g.restore(); } };
  for (const p of ['torso', 'armR', 'armL']) all(p, (r, k) => { g.fillStyle = red; g.fillRect(...r); clothNoise(g, ...r, .05); });
  for (const p of ['armR', 'armL']) for (const k of ['front', 'back', 'left', 'right']) { const r = TEMPLATE[p][k]; g.fillStyle = '#f2ede2'; g.fillRect(r[0], r[1] + r[3] * .45, r[2], r[3] * .55); }   // short sleeves: skin? no - cream undershirt look
  const f = TEMPLATE.torso.front;
  g.fillStyle = redD; g.beginPath(); g.arc(f[0] + f[2] / 2, f[1] + 4, 20, 0, N); g.fill();   // ring collar
  // rocket decal
  const cx0 = f[0] + f[2] / 2, cy0 = f[1] + 70;
  g.fillStyle = '#f6f1e6'; g.beginPath(); g.moveTo(cx0, cy0 - 28); g.quadraticCurveTo(cx0 + 16, cy0 - 6, cx0 + 12, cy0 + 18); g.lineTo(cx0 - 12, cy0 + 18); g.quadraticCurveTo(cx0 - 16, cy0 - 6, cx0, cy0 - 28); g.fill();
  g.fillStyle = '#3f6f73'; g.beginPath(); g.arc(cx0, cy0 - 2, 6, 0, 7); g.fill();
  g.fillStyle = '#e8a33c'; g.beginPath(); g.moveTo(cx0 - 10, cy0 + 18); g.lineTo(cx0, cy0 + 34); g.lineTo(cx0 + 10, cy0 + 18); g.closePath(); g.fill();
  const pn = cv(585, 559), pg = pn.getContext('2d'); const den = '#5d7fa6', denD = '#49668a';
  const pAll = (part, fn) => { for (const k of ['front', 'back', 'left', 'right', 'top', 'bottom']) { const r = TEMPLATE[part][k]; if (!r) continue; pg.save(); pg.beginPath(); pg.rect(...r); pg.clip(); fn(r, k); pg.restore(); } };
  for (const p of ['legR', 'legL']) pAll(p, r => { pg.fillStyle = den; pg.fillRect(r[0], r[1], r[2], r[3] * .52); pg.fillStyle = denD; pg.fillRect(r[0], r[1] + r[3] * .46, r[2], 8); clothNoise(pg, r[0], r[1], r[2], r[3] * .5, .05); });
  pAll('torso', r => { pg.fillStyle = den; pg.fillRect(r[0], r[1] + r[3] * .76, r[2], r[3] * .24); });
  return { shirt: sh, pants: pn };
}

// ---------- FACE PACKS (1024 canvases -> api.setFaceMap) ----------
// v1 = Xavier's Paint sketch, extrapolated: mismatched eyes (small dot + tall rounded block with a glint),
// one thin floating brow, tiny simple mouth. Same pack for everyone; emotion changes the few strokes.
function faceV1(who) {
  const c = cv(1024, 1024), g = c.getContext('2d'); g.lineCap = 'round';
  const ink = '#1d1a17';
  const Lx = 378, Rx = 648, ey = 470;
  const dot = (x, y, r) => { g.fillStyle = ink; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const tallEye = (x, y, w, h) => { g.fillStyle = ink; g.beginPath(); g.roundRect(x - w / 2, y - h / 2, w, h, w / 2); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x + w * .16, y - h * .22, w * .16, 0, 7); g.fill(); };
  const brow = (x, y, len, ang, wgt = 11) => { g.strokeStyle = ink; g.lineWidth = wgt; g.beginPath(); g.moveTo(x - len / 2, y + Math.tan(ang) * len / 2); g.lineTo(x + len / 2, y - Math.tan(ang) * len / 2); g.stroke(); };
  if (who === 'dad') {         // SHOCKED mid-flip: both eyes popped (small one grows), brows high, small o mouth + mustache
    g.fillStyle = '#fff'; g.beginPath(); g.arc(Lx, ey - 6, 58, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 8; g.stroke(); dot(Lx + 8, ey - 2, 21);
    tallEye(Rx, ey - 14, 80, 128);
    brow(Lx, ey - 92, 86, .18, 15); brow(Rx, ey - 112, 90, -.12, 16);
    g.strokeStyle = ink; g.lineWidth = 12; g.beginPath(); g.arc(508, 668, 32, 0, 7); g.stroke();   // small o mouth
    // 2D mustache
    g.fillStyle = '#17120e'; g.beginPath(); g.moveTo(508, 592); g.quadraticCurveTo(438, 572, 398, 606); g.quadraticCurveTo(440, 626, 498, 614);
    g.lineTo(518, 614); g.quadraticCurveTo(576, 626, 618, 606); g.quadraticCurveTo(578, 572, 508, 592); g.fill();
  } else if (who === 'mom') {  // the sketch, near-verbatim: thin brow + small dot, tall block eye, little smile; lashes
    brow(Lx, ey - 76, 76, .14, 13); dot(Lx, ey, 19);
    tallEye(Rx, ey - 10, 72, 118);
    g.strokeStyle = ink; g.lineWidth = 8; g.beginPath(); g.moveTo(Rx - 42, ey - 74); g.lineTo(Rx - 56, ey - 86); g.moveTo(Rx + 42, ey - 74); g.lineTo(Rx + 56, ey - 86); g.stroke();   // lashes
    g.strokeStyle = ink; g.lineWidth = 13; g.beginPath(); g.moveTo(462, 652); g.quadraticCurveTo(494, 682, 530, 656); g.stroke();   // his little smile curve
    g.lineWidth = 9; g.beginPath(); g.moveTo(530, 656); g.lineTo(540, 646); g.stroke();   // the tick at the end of his mouth stroke
  } else {                     // kid EXCITED running: dot + tall eye swapped sides, big open grin
    tallEye(Lx, ey - 10, 70, 114); brow(Rx, ey - 72, 70, -.16, 13); dot(Rx, ey, 19);
    g.fillStyle = ink; g.beginPath(); g.moveTo(432, 638); g.quadraticCurveTo(508, 728, 584, 638); g.quadraticCurveTo(508, 678, 432, 638); g.fill();   // open grin
    g.fillStyle = '#fff'; g.fillRect(462, 642, 92, 15);   // teeth
  }
  return c;
}
// mini = minifig-style pack, drawn by Claude (classic simple style, no copied decals): round dot eyes, thick brows, U smile.
function faceMini(who) {
  const c = cv(1024, 1024), g = c.getContext('2d'); g.lineCap = 'round';
  const ink = '#141210';
  const eye = (x, y, r) => { g.fillStyle = ink; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(x + r * .3, y - r * .3, r * .22, 0, 7); g.fill(); };
  if (who === 'dad') {   // shocked: popped white eyes, raised thick brows, open round mouth, big mustache
    for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(512 + s * 118, 462, 44, 0, 7); g.fill(); g.strokeStyle = ink; g.lineWidth = 8; g.stroke(); eye(512 + s * 118 + s * 4, 466, 16); }
    g.strokeStyle = ink; g.lineWidth = 16; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(512 + s * 152, 384); g.quadraticCurveTo(512 + s * 114, 362, 512 + s * 72, 380); g.stroke(); }
    g.fillStyle = ink; g.beginPath(); g.ellipse(512, 678, 30, 38, 0, 0, 7); g.fill();
    g.fillStyle = '#2b241f'; g.beginPath(); g.moveTo(512, 596); g.quadraticCurveTo(430, 578, 398, 618); g.quadraticCurveTo(448, 634, 506, 616); g.lineTo(518, 616); g.quadraticCurveTo(576, 634, 626, 618); g.quadraticCurveTo(594, 578, 512, 596); g.fill();
  } else if (who === 'mom') {   // smile, lashes, light lips
    for (const s of [-1, 1]) eye(512 + s * 114, 466, 19);
    g.strokeStyle = ink; g.lineWidth = 8; for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const a = -.45 + k * .32; g.beginPath(); g.moveTo(512 + s * (88 + Math.cos(a) * 24), 450 - 18 - k * 4); g.lineTo(512 + s * (88 + Math.cos(a) * 36), 440 - 24 - k * 5); g.stroke(); }
    g.strokeStyle = ink; g.lineWidth = 11; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(512 + s * 146, 396); g.quadraticCurveTo(512 + s * 112, 382, 512 + s * 72, 394); g.stroke(); }
    g.strokeStyle = '#a04a44'; g.lineWidth = 13; g.beginPath(); g.moveTo(448, 640); g.quadraticCurveTo(512, 700, 576, 640); g.stroke();
  } else {                      // kid: big grin + freckles
    for (const s of [-1, 1]) eye(512 + s * 110, 470, 18);
    g.strokeStyle = ink; g.lineWidth = 10; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(512 + s * 138, 404); g.quadraticCurveTo(512 + s * 108, 392, 512 + s * 72, 402); g.stroke(); }
    g.fillStyle = ink; g.beginPath(); g.moveTo(436, 630); g.quadraticCurveTo(512, 716, 588, 630); g.quadraticCurveTo(512, 664, 436, 630); g.fill();
    g.fillStyle = '#fff'; g.fillRect(462, 634, 100, 14);
    g.fillStyle = 'rgba(130,80,50,.6)'; for (const [x, y] of [[398, 560], [420, 574], [380, 578], [624, 560], [604, 574], [644, 578]]) { g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  }
  return c;
}

// ---------- hair / glasses (code-built) ----------
function hairDad(col = '#2e2620') {
  const g = new THREE.Group(), m = std({ color: col, roughness: .85 });
  const cap = M(new THREE.SphereGeometry(.215, 24, 16, 0, 7, 0, N * .52), m); cap.scale.set(1.02, .82, 1.04); cap.position.y = .055; g.add(cap);
  for (const s of [-1, 1]) { const sb = box(.03, .1, .07, m); sb.position.set(s * .2, -.04, -.02); g.add(sb); }   // sideburns
  return g;
}
function hairMom(col = '#4a2e1d') {
  const g = new THREE.Group(), m = std({ color: col, roughness: .8 });
  const cap = M(new THREE.SphereGeometry(.225, 24, 16, 0, 7, 0, N * .62), m); cap.scale.set(1.05, .95, 1.08); cap.position.y = .035; g.add(cap);
  for (const s of [-1, 1]) { const sl = M(new THREE.CapsuleGeometry(.055, .22, 6, 12), m); sl.position.set(s * .185, -.1, .02); sl.rotation.z = s * .08; g.add(sl); }   // bob sides
  const back = M(new THREE.SphereGeometry(.16, 18, 12), m); back.scale.set(1.15, 1.1, .8); back.position.set(0, -.06, .14); g.add(back);
  const fr = M(new THREE.SphereGeometry(.21, 18, 10, 0, 7, 0, N * .26), m); fr.scale.set(.98, .4, 1); fr.position.set(0, .13, -.03); fr.rotation.x = -.3; g.add(fr);   // fringe sweep
  return g;
}
function hairKid(col = '#241c16') {
  const g = new THREE.Group(), m = std({ color: col, roughness: .9 });
  for (const [x, y, z, r] of [[0, .09, 0, .17], [-.11, .05, .02, .12], [.11, .05, .02, .12], [0, .04, .12, .12], [0, .05, -.1, .12]]) { const s = M(new THREE.SphereGeometry(r, 16, 12), m); s.position.set(x, y, z); g.add(s); }
  return g;   // little afro
}
function glasses() {
  const g = new THREE.Group(), m = std({ color: '#20242c', roughness: .4, metalness: .3 });
  for (const s of [-1, 1]) { const ring = M(new THREE.TorusGeometry(.044, .009, 10, 24), m); ring.position.set(s * .062, 0, 0); g.add(ring);
    const tp = box(.01, .01, .15, m); tp.position.set(s * .104, .008, .075); g.add(tp); }
  const br = box(.038, .01, .01, m); g.add(br);
  return g;
}

// ---------- kitchen ----------
function buildKitchen(scene) {
  const K = new THREE.Group(); scene.add(K);
  const W = 5.6, D = 4.6, H = 2.75;                       // room, metres; origin = room centre at floor
  const wallMat = std({ color: '#f2ece0', roughness: .95 });
  const woodC = woodTex('#c89a62', '#8a6238');            // counter
  const floorT = checkerFloor(); floorT.repeat.set(2.1, 1.7);
  const floor = M(new THREE.PlaneGeometry(W, D), std({ map: floorT, roughness: .6 })); floor.rotation.x = -N / 2; K.add(floor);
  const mkWall = (w, h, x, y, z, ry) => { const p = M(new THREE.PlaneGeometry(w, h), wallMat); p.position.set(x, y, z); p.rotation.y = ry; K.add(p); return p; };
  mkWall(W, H, 0, H / 2, -D / 2, 0);                       // back
  mkWall(D, H, -W / 2, H / 2, 0, N / 2);                   // left (range wall)
  mkWall(D, H, W / 2, H / 2, 0, -N / 2);                   // right (door wall)
  const ceil = M(new THREE.PlaneGeometry(W, D), std({ color: '#f7efe0', roughness: 1 })); ceil.rotation.x = N / 2; ceil.position.y = H; K.add(ceil);
  // skirting + window wall trim
  const trim = std({ color: '#faf6ea', roughness: .9 });
  for (const [w, x, z, ry] of [[W, 0, -D / 2 + .012, 0], [D, -W / 2 + .012, 0, N / 2], [D, W / 2 - .012, 0, -N / 2]]) { const b = box(w, .12, .02, trim); b.position.set(x, .06, z); b.rotation.y = ry; K.add(b); }
  // WINDOW on the back wall (over the sink)
  const win = new THREE.Group(); win.position.set(-.35, 1.62, -D / 2 + .01); K.add(win);
  const view = M(new THREE.PlaneGeometry(1.5, 1.08), new THREE.MeshBasicMaterial({ map: gardenView(), toneMapped: false })); view.position.z = -.02; win.add(view);
  for (const [w, h, x, y] of [[1.62, .07, 0, .57], [1.62, .07, 0, -.57], [.07, 1.2, -.78, 0], [.07, 1.2, .78, 0], [.05, 1.2, 0, 0], [1.62, .05, 0, 0]]) { const f = box(w, h, .05, trim); f.position.set(x, y, 0); win.add(f); }
  const sill = box(1.7, .04, .14, std({ map: woodC, roughness: .6 })); sill.position.set(-.35, 1.04, -D / 2 + .06); K.add(sill);
  // curtains
  const curMat = std({ color: '#e0b23f', roughness: .9, side: THREE.DoubleSide });
  for (const s of [-1, 1]) { const cu = M(new THREE.PlaneGeometry(.3, 1.3, 8, 1), curMat);
    cu.geometry.attributes.position.array.forEach((v, i, a) => { if (i % 3 === 2) a[i] = Math.sin(a[i - 2] * 26) * .03; }); cu.geometry.computeVertexNormals();
    cu.position.set(-.35 + s * .95, 1.62, -D / 2 + .05); K.add(cu); }
  // BASE CABINETS along the back wall (teal shaker)
  const doorT = shakerDoor('#2e7f86'), doorMat = std({ map: doorT, roughness: .55 });
  const counterMat = std({ map: woodC, roughness: .5 });
  const cabBack = new THREE.Group(); cabBack.position.set(-.55, 0, -D / 2 + .3); K.add(cabBack);
  const base = box(3.9, .86, .58, std({ color: '#276f76', roughness: .6 })); base.position.y = .45; cabBack.add(base);
  for (let i = 0; i < 5; i++) { const d = M(new THREE.BoxGeometry(.62, .68, .02), doorMat); d.position.set(-1.6 + i * .68, .47, .3); cabBack.add(d);
    const h = box(.02, .14, .02, std({ color: '#d8b45a', metalness: .7, roughness: .3 })); h.position.set(-1.6 + i * .68 + .22, .5, .33); cabBack.add(h); }
  const top1 = box(4.0, .05, .66, counterMat); top1.position.set(0, .885, .02); cabBack.add(top1);
  // backsplash
  const spl = M(new THREE.PlaneGeometry(4.0, .55), std({ map: subwayTex(), roughness: .35 })); spl.position.set(-.55, 1.19, -D / 2 + .015); spl.material.map.repeat.set(3.4, 1.1); K.add(spl);
  // SINK set into the counter under the window
  const sink = new THREE.Group(); sink.position.set(-.35, .91, -D / 2 + .32); K.add(sink);
  const basin = M(new THREE.BoxGeometry(.52, .02, .4), std({ color: '#cfd4d6', metalness: .6, roughness: .35 })); basin.position.y = .0; sink.add(basin);
  const bowl = M(new THREE.BoxGeometry(.44, .14, .32), std({ color: '#aab1b5', metalness: .6, roughness: .4 })); bowl.position.y = -.07; sink.add(bowl);
  const fc = new THREE.Group(); fc.position.set(0, .02, -.16); sink.add(fc);
  const fb = cyl(.025, .03, .12, std({ color: '#c8cdd0', metalness: .8, roughness: .25 })); fb.position.y = .06; fc.add(fb);
  const arc = M(new THREE.TorusGeometry(.11, .016, 10, 24, N), std({ color: '#c8cdd0', metalness: .8, roughness: .25 })); arc.position.y = .12; arc.rotation.y = N / 2; fc.add(arc);
  const spout = cyl(.013, .013, .07, std({ color: '#c8cdd0', metalness: .8, roughness: .25 })); spout.position.set(0, .1, .11); fc.add(spout);
  // UPPER cabinets + open shelf
  const up = box(1.5, .7, .34, std({ color: '#276f76', roughness: .6 })); up.position.set(-2.0, 2.05, -D / 2 + .18); K.add(up);
  for (let i = 0; i < 2; i++) { const d = M(new THREE.BoxGeometry(.68, .62, .02), doorMat); d.position.set(-2.0 - .36 + i * .72, 2.05, -D / 2 + .36); K.add(d); }
  const shelf = box(1.1, .035, .26, counterMat); shelf.position.set(.85, 1.95, -D / 2 + .16); K.add(shelf);
  const shelf2 = shelf.clone(); shelf2.position.y = 2.32; K.add(shelf2);
  // plates stack + jars on shelves
  const plMat = std({ color: '#f4efe4', roughness: .4 });
  for (let i = 0; i < 5; i++) { const p = cyl(.11, .085, .016, plMat, 24); p.position.set(.55, 1.98 + i * .018, -D / 2 + .16); K.add(p); }
  for (let j = 0; j < 3; j++) { const jar = cyl(.055, .055, .16, std({ color: ['#d9833b', '#e8c44a', '#8fae87'][j], roughness: .35 })); jar.position.set(1.0 + j * .16, 2.05, -D / 2 + .16); K.add(jar);
    const lid = cyl(.058, .058, .025, std({ map: woodC })); lid.position.set(1.0 + j * .16, 2.14, -D / 2 + .16); K.add(lid); }
  for (let j = 0; j < 4; j++) { const sp = cyl(.032, .032, .1, std({ color: ['#b8503f', '#e8a33c', '#6d8f4e', '#8a5a3c'][j], roughness: .5 })); sp.position.set(.6 + j * .1, 2.38, -D / 2 + .16); K.add(sp); }
  // HOOD over the island cooktop
  const hood = new THREE.Group(); hood.position.set(0, 0, .35); K.add(hood);
  const hb = box(.72, .06, .46, std({ color: '#c8cdd0', metalness: .7, roughness: .3 })); hb.position.y = 2.35; hood.add(hb);
  const hc = M(new THREE.CylinderGeometry(.12, .27, .26, 4), std({ color: '#c8cdd0', metalness: .7, roughness: .3 })); hc.rotation.y = N / 4; hc.position.y = 2.5; hood.add(hc);
  const hd = cyl(.1, .1, .2, std({ color: '#b6bcc0', metalness: .7, roughness: .35 })); hd.position.y = 2.72; hood.add(hd);
  // counters flanking the range on the left wall
  const cabL = box(1.9, .86, .58, std({ color: '#276f76', roughness: .6 })); cabL.rotation.y = N / 2; cabL.position.set(-W / 2 + .32, .45, .45); K.add(cabL);
  for (let i = 0; i < 3; i++) { const d = M(new THREE.BoxGeometry(.56, .68, .02), doorMat); d.rotation.y = N / 2; d.position.set(-W / 2 + .62, .47, -.1 + i * .6); K.add(d);
    const h = box(.02, .14, .02, std({ color: '#d8b45a', metalness: .7, roughness: .3 })); h.rotation.y = N / 2; h.position.set(-W / 2 + .65, .5, -.1 + i * .6 + .2); K.add(h); }
  const top2 = box(2.0, .05, .64, counterMat); top2.rotation.y = N / 2; top2.position.set(-W / 2 + .33, .885, .48); K.add(top2);
  // FRIDGE (retro mint) right of the back counter
  const fr = new THREE.Group(); fr.position.set(-W / 2 + .42, 0, -1.35); fr.rotation.y = N / 2; K.add(fr);
  const fbody = M(new THREE.BoxGeometry(.78, 1.78, .72), std({ color: '#9fd1c3', roughness: .35, metalness: .1 })); fbody.position.y = .93; fr.add(fbody);
  const fl1 = box(.74, .6, .02, std({ color: '#aede d0'.replace(' ', ''), roughness: .3 })); fl1.position.set(0, 1.56, .375); fr.add(fl1);
  const fl2 = box(.74, 1.06, .02, std({ color: '#aeded0', roughness: .3 })); fl2.position.set(0, .66, .375); fr.add(fl2);
  for (const [y, hh] of [[1.45, .3], [1.0, .5]]) { const hdl = box(.035, hh, .035, std({ color: '#d8dde0', metalness: .8, roughness: .2 })); hdl.position.set(-.3, y, .42); fr.add(hdl); }
  // ISLAND (mom works here)
  const isl = new THREE.Group(); isl.position.set(0, 0, .35); K.add(isl);
  const ib = box(1.5, .86, .8, std({ color: '#b8503f', roughness: .6 })); ib.position.y = .45; isl.add(ib);
  const ip = M(new THREE.BoxGeometry(.6, .6, .02), new THREE.MeshStandardMaterial({ map: shakerDoor('#a3463a'), roughness: .55 })); ip.position.set(-.38, .45, .42); isl.add(ip);
  const ip2 = ip.clone(); ip2.position.x = .38; isl.add(ip2);
  const itop = box(1.66, .05, .94, counterMat); itop.position.y = .885; isl.add(itop);
  // island cooktop (2 burners) - dad cooks here, facing the camera
  const cook = box(.7, .02, .55, std({ color: '#23272b', metalness: .4, roughness: .35 })); cook.position.set(-.35, .915, 0); isl.add(cook);
  for (const [bx, bz] of [[-.35, -.13], [-.35, .14]]) {
    const b = cyl(.1, .1, .012, std({ color: '#111417', roughness: .5 })); b.position.set(bx, .93, bz); isl.add(b);
    const gr = M(new THREE.TorusGeometry(.085, .008, 8, 20), std({ color: '#0c0e10', roughness: .6 })); gr.rotation.x = N / 2; gr.position.set(bx, .94, bz); isl.add(gr); }
  // island props: mixing bowl + batter, flour bag, eggs, milk
  const bowl2 = M(new THREE.CylinderGeometry(.16, .09, .13, 24, 1, true), std({ color: '#e8eef0', roughness: .3, side: THREE.DoubleSide })); bowl2.position.set(1.02, .975, -D / 2 + .36); K.add(bowl2);
  const batter = cyl(.145, .145, .012, std({ color: '#efd9a8', roughness: .8 })); batter.position.set(1.02, 1.0, -D / 2 + .36); K.add(batter);
  const flour = box(.16, .26, .1, std({ color: '#efe6d2', roughness: .9 })); flour.position.set(1.85, 1.04, -D / 2 + .3); flour.rotation.y = .3; K.add(flour);
  const flTop = box(.16, .05, .1, std({ color: '#d9cdb2', roughness: .9 })); flTop.position.set(1.85, 1.19, -D / 2 + .3); flTop.rotation.y = .3; K.add(flTop);
  const milk = box(.09, .22, .09, std({ color: '#f4f7f8', roughness: .5 })); milk.position.set(1.18, 1.02, -D / 2 + .3); milk.rotation.y = .5; K.add(milk);
  const milkCap = box(.09, .05, .09, std({ color: '#3f6f73', roughness: .5 })); milkCap.position.set(1.18, 1.14, -D / 2 + .3); milkCap.rotation.y = .5; K.add(milkCap);
  for (let i = 0; i < 3; i++) { const egg = M(new THREE.SphereGeometry(.035, 14, 10), std({ color: '#f0e3c8', roughness: .55 })); egg.scale.y = 1.25; egg.position.set(1.28 + i * .09, .95, -D / 2 + .42); K.add(egg); }
  // pots on the back burners
  const potMat = std({ color: '#d84f3f', roughness: .35, metalness: .1 });
  const pot = cyl(.12, .11, .14, potMat); pot.position.set(-.35, 1.0, .49); K.add(pot);
  const lid2 = M(new THREE.SphereGeometry(.12, 20, 8, 0, 7, 0, N * .35), std({ color: '#c8cdd0', metalness: .7, roughness: .3 })); lid2.position.set(-.35, 1.07, .49); K.add(lid2);
  const knob2 = M(new THREE.SphereGeometry(.02, 10, 8), std({ color: '#23272b' })); knob2.position.set(-.35, 1.12, .49); K.add(knob2);
  // utensil crock + tools on the left counter
  const crock = cyl(.07, .06, .16, std({ color: '#f4efe4', roughness: .5 })); crock.position.set(-W / 2 + .3, 1.0, 1.1); K.add(crock);
  const spat = box(.012, .3, .05, std({ map: woodC })); spat.position.set(-W / 2 + .28, 1.17, 1.08); spat.rotation.z = .18; K.add(spat);
  const spoon = cyl(.012, .012, .3, std({ map: woodC })); spoon.position.set(-W / 2 + .33, 1.16, 1.12); spoon.rotation.z = -.14; K.add(spoon);
  const sb = M(new THREE.SphereGeometry(.035, 12, 8), std({ map: woodC })); sb.scale.set(1, .5, .7); sb.position.set(-W / 2 + .355, 1.3, 1.12); K.add(sb);
  // cutting board + bread on the back counter
  const cb = box(.36, .025, .24, std({ map: woodTex('#d8b074', '#9a7442') })); cb.position.set(-2.3, .92, -D / 2 + .33); cb.rotation.y = .12; K.add(cb);
  const loaf = M(new THREE.CapsuleGeometry(.07, .14, 6, 12), std({ color: '#c88d4e', roughness: .8 })); loaf.rotation.z = N / 2; loaf.rotation.y = .12; loaf.position.set(-2.34, .985, -D / 2 + .33); K.add(loaf);
  for (let i = 0; i < 2; i++) { const sl = cyl(.065, .065, .018, std({ color: '#e8cf9d', roughness: .9 }), 18); sl.rotation.z = N / 2; sl.rotation.x = .1; sl.position.set(-2.1 + i * .05, .95, -D / 2 + .38); K.add(sl); }
  // fruit bowl on the island end
  const fbow = M(new THREE.SphereGeometry(.14, 20, 10, 0, 7, N * .5, N * .5), std({ color: '#3f6f73', roughness: .4, side: THREE.DoubleSide })); fbow.position.set(.55, .95, .3); K.add(fbow);
  for (const [x, z, col] of [[.5, .27, '#d9574b'], [.6, .33, '#d9574b'], [.55, .23, '#8db84a']]) { const ap = M(new THREE.SphereGeometry(.05, 14, 10), std({ color: col, roughness: .4 })); ap.position.set(x, .97, z + .05); K.add(ap); }
  const ban = M(new THREE.TorusGeometry(.09, .025, 10, 16, N * .8), std({ color: '#e8c44a', roughness: .5 })); ban.rotation.x = -N / 2.4; ban.rotation.z = .6; ban.position.set(.62, .99, .38); K.add(ban);
  // kettle + toaster on back counter
  const ket = cyl(.09, .11, .16, std({ color: '#e0b23f', roughness: .3, metalness: .2 })); ket.position.set(-1.35, .99, -D / 2 + .3); K.add(ket);
  const klid = cyl(.05, .07, .04, std({ color: '#d8a832', roughness: .3 })); klid.position.set(-1.35, 1.09, -D / 2 + .3); K.add(klid);
  const spout2 = cyl(.02, .035, .12, std({ color: '#d8a832' })); spout2.rotation.z = .8; spout2.position.set(-1.23, 1.03, -D / 2 + .3); K.add(spout2);
  const toast = box(.28, .16, .14, std({ color: '#cfd4d6', metalness: .6, roughness: .3 })); toast.position.set(-1.85, .99, -D / 2 + .32); K.add(toast);
  // towel on the oven handle
  const towel = box(.2, .28, .015, std({ color: '#efe6d2', roughness: .95 })); towel.position.set(.55, .78, .84); K.add(towel);
  for (let i = 0; i < 3; i++) { const st = box(.015, .28, .017, std({ color: '#b8503f', roughness: .95 })); st.position.set(.49 + i * .06, .78, .845); K.add(st); }
  // DOOR OPENING in the right wall (kid runs in through it) + hallway glimpse
  const doorW = .95, doorH = 2.1, dx0 = 1.95;
  const hallWall = M(new THREE.PlaneGeometry(2.2, doorH), std({ color: '#e0cba5', roughness: .95 })); hallWall.position.set(dx0, doorH / 2, -D / 2 - 1.3); K.add(hallWall);
  const hallFloor = M(new THREE.PlaneGeometry(doorW + .6, 1.5), std({ map: woodTex('#b98f58', '#7d5a34'), roughness: .7 })); hallFloor.rotation.x = -N / 2; hallFloor.position.set(dx0, .005, -D / 2 - .7); K.add(hallFloor);
  const hallSide = M(new THREE.PlaneGeometry(1.4, doorH), std({ color: '#d4bd96', roughness: .95 })); hallSide.rotation.y = N / 2; hallSide.position.set(dx0 - doorW / 2 - .02, doorH / 2, -D / 2 - .7); K.add(hallSide);
  for (const [w2, h2, ox, oy] of [[.1, doorH + .1, -doorW / 2 - .05, doorH / 2], [.1, doorH + .1, doorW / 2 + .05, doorH / 2], [doorW + .3, .1, 0, doorH + .03]]) { const f = box(w2, h2, .09, trim); f.position.set(dx0 + ox, oy, -D / 2 + .01); K.add(f); }
  // wall clock + framed print on the right wall
  const ck = cyl(.16, .16, .04, std({ color: '#f4efe4', roughness: .4 })); ck.rotation.x = N / 2; ck.position.set(1.78, 2.35, -D / 2 + .03); K.add(ck);
  const ckr = M(new THREE.TorusGeometry(.16, .015, 10, 28), std({ color: '#3f6f73', roughness: .4 })); ckr.position.set(1.78, 2.35, -D / 2 + .05); K.add(ckr);
  for (const [a, l] of [[.6, .1], [-2.2, .08]]) { const hd2 = box(.012, l, .012, std({ color: '#23272b' })); hd2.rotation.z = a; hd2.position.set(1.78 - Math.sin(a) * l / 2, 2.35 + Math.cos(a) * l / 2, -D / 2 + .055); K.add(hd2); }
  const frame = box(.4, .5, .03, std({ map: woodC })); frame.position.set(-2.45, 1.85, -D / 2 + .03); K.add(frame);
  const art = (() => { const c = cv(128, 160), g = c.getContext('2d'); g.fillStyle = '#efe6d2'; g.fillRect(0, 0, 128, 160); g.fillStyle = '#d9574b'; g.beginPath(); g.arc(64, 70, 30, 0, 7); g.fill(); g.fillStyle = '#6d8f4e'; g.fillRect(58, 30, 12, 18); return tex(c); })();
  const artM = M(new THREE.PlaneGeometry(.34, .44), std({ map: art, roughness: .8 })); artM.position.set(-2.45, 1.85, -D / 2 + .05); K.add(artM);
  // plant on the sill
  const potP = cyl(.05, .04, .08, std({ color: '#c96e4a', roughness: .7 })); potP.position.set(-.85, 1.08, -D / 2 + .08); K.add(potP);
  for (let i = 0; i < 5; i++) { const lf = M(new THREE.SphereGeometry(.035, 10, 8), std({ color: '#5e9452', roughness: .7 })); lf.scale.set(.5, 1.4, .5); lf.position.set(-.85 + Math.sin(i * 1.3) * .04, 1.17 + (i % 2) * .04, -D / 2 + .08 + Math.cos(i * 1.3) * .03); lf.rotation.z = Math.sin(i * 2) * .5; K.add(lf); }
  // pendant lamps over the island
  for (const s of [-1]) { const px = -.6 + s * 1.05;
    const cord = cyl(.006, .006, .8, std({ color: '#23272b' })); cord.position.set(px, H - .3, -D / 2 + .5); K.add(cord);
    const shade = M(new THREE.CylinderGeometry(.05, .16, .16, 20, 1, true), std({ color: '#23272b', roughness: .5, side: THREE.DoubleSide })); shade.position.set(px, H - .62, -D / 2 + .5); K.add(shade);
    const bulb = M(new THREE.SphereGeometry(.035, 12, 10), new THREE.MeshBasicMaterial({ color: '#ffe9b8' })); bulb.position.set(px, H - .68, -D / 2 + .5); K.add(bulb); }
  // paper towels + salt and pepper
  const pt = cyl(.055, .055, .24, std({ color: '#f7f4ec', roughness: .9 })); pt.position.set(-1.6, 1.03, -D / 2 + .3); K.add(pt);
  for (let i = 0; i < 2; i++) { const s2 = cyl(.025, .03, .09, std({ color: i ? '#23272b' : '#f4efe4', roughness: .4 })); s2.position.set(-1.05 + i * .09, .96, -D / 2 + .28); K.add(s2); }
  // rug in front of the sink
  const rug = M(new THREE.PlaneGeometry(1.1, .5), std({ color: '#b8503f', roughness: .95 })); rug.rotation.x = -N / 2; rug.position.set(-.35, .012, -D / 2 + .85); K.add(rug);
  const rug2 = M(new THREE.PlaneGeometry(1.0, .4), std({ color: '#c96e4a', roughness: .95 })); rug2.rotation.x = -N / 2; rug2.position.set(-.35, .016, -D / 2 + .85); K.add(rug2);
  return K;
}

// frying pan + airborne pancake (the stop-in-time moment)
function fryingPan() {
  const g = new THREE.Group(), iron = std({ color: '#26292d', roughness: .55, metalness: .25 });
  const pts = []; pts.push(new THREE.Vector2(0, 0)); pts.push(new THREE.Vector2(.11, 0)); pts.push(new THREE.Vector2(.13, .005)); pts.push(new THREE.Vector2(.145, .05)); pts.push(new THREE.Vector2(.15, .055));
  const body = M(new THREE.LatheGeometry(pts, 28), iron); g.add(body);
  const hnd = box(.035, .02, .2, iron); hnd.position.set(0, .045, .23); g.add(hnd);
  const hole = M(new THREE.TorusGeometry(.016, .007, 8, 14), iron); hole.rotation.x = N / 2; hole.position.set(0, .045, .34); g.add(hole);
  return g;
}
function pancake() {
  const g = new THREE.Group();
  const p = cyl(.1, .1, .022, std({ color: '#edb765', roughness: .7 }), 28); g.add(p);
  const top = cyl(.082, .082, .007, std({ color: '#cf8c3f', roughness: .75 }), 24); top.position.y = .013; g.add(top);
  return g;
}

// ---------- build ----------
export const DUR = 1.0;
export async function build({ scene, W: w, H: h, opts = {} }) {
  scene.background = new THREE.Color('#dfe7ec');
  const K = buildKitchen(scene);
  const useMini = opts.faces === 'mini';
  const faceCal = () => { const c = cv(1024, 1024), g = c.getContext('2d'); g.strokeStyle = '#000'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(512, 0); g.lineTo(512, 1024); g.moveTo(0, 512); g.lineTo(1024, 512); g.stroke();
    g.fillStyle = '#d00'; g.beginPath(); g.arc(412, 470, 26, 0, 7); g.fill();     // L eye spot
    g.fillStyle = '#00b'; g.beginPath(); g.arc(612, 470, 26, 0, 7); g.fill();     // R eye spot
    g.fillStyle = '#080'; g.fillRect(472, 640, 80, 30); return c; };              // mouth bar

  const face = useMini ? faceMini : faceV1;
  // characters: our base R6, grain toned down (2 -> 1.15)
  const mk = async (who, sex, skin, fit, hair) => {
    const api = await makeR6({ sex, skin, grain: 1.15, shine: 1.2, shirt: fit.shirt, pants: fit.pants });
    api.setFaceMap(opts.cal ? faceCal() : face(who)); const rigA = poseRig(api); scene.add(api.root);
    if (hair) { hair.scale.setScalar(1 / .34); hair.position.y = .3; api.parts.head.add(hair); }
    return { api, rig: rigA };
  };
  const dad = await mk('dad', 'm', '#8a5a3c', fitDad(), hairDad());
  const mom = await mk('mom', 'f', '#a06a46', fitMom(), hairMom());
  const kid = await mk('kid', 'm', '#93603f', fitKid(), hairKid());
  const gl = glasses(); gl.scale.setScalar(1 / .34); gl.position.set(0, .05, -.6); mom.api.parts.head.add(gl);
  kid.api.root.scale.setScalar(.62);
  // --- poses (stop in time) ---
  // DAD at the range (left wall), body 3/4 to camera, pan arm up, pancake above, recoil shock
  dad.rig.pose({
    armR: { r: [-.35, -.1, -.45], o: [-.02, 0, .04] },      // balancing low-out
    armL: { r: [-2.85, .35, .52], o: [.1, .25, .06] },       // pan arm up beside the head, over the island
    legL: { r: [.15, 0, .12] }, legR: { r: [-.25, 0, -.14] },
    head: { r: [-.45, .3, -.08] },                           // looking up at the pancake
    root: { x: -.05, z: .06, rx: .14, ry: .25, rz: -.06 },   // leaning back
  });
  dad.api.root.position.set(-.38, 0, -.35); dad.api.root.rotation.y = .12;   // behind the island cooktop, chest to the lens
  // pan in dad's right hand, pancake frozen above it
  const pan = fryingPan(); scene.add(pan);
  const pk = pancake(); scene.add(pk);
  // MOM at the island, turned toward dad, hands at the bowl
  mom.rig.pose({
    armR: { r: [-.5, -.2, .15] }, armL: { r: [-.42, .3, -.15] },
    legL: { r: [0, 0, .06] }, legR: { r: [-.06, 0, -.05] },
    head: { r: [.04, .62, .05] },                           // looking over at dad, smiling
    root: { ry: .5, rz: .02, rx: .05 },
  });
  mom.api.root.position.set(1.42, 0, -1.52); mom.api.root.rotation.y = -N / 2 + .35;             // at the back counter, turned a touch toward dad
  // KID frozen mid-run through the door (right wall), toward the island
  kid.rig.pose({
    armR: { r: [-.85, 0, .2] }, armL: { r: [.35, 0, -.2] },
    legL: { r: [1.3, 0, .06] }, legR: { r: [-1.05, 0, -.06] },
    head: { r: [-.42, -.08, .05] },   // looking up at the flying pancake
    root: { rx: .3, ry: 0, y: .1 },
  });
  kid.api.root.position.set(.6, .04, -1.24); kid.api.root.rotation.y = -.18;          // bursting through the back doorway
  // pan at the raised hand (fixed placement, tuned on stills), pancake frozen above it
  pan.position.set(.37, 1.8, -.08); pan.rotation.set(-.25, .1, .2);
  pk.position.set(.26, 2.12, -.5); pk.rotation.set(.6, .1, .3);
  // ---------- LIGHT (the experiment: bright, clean, colour in the materials) ----------
  const sun = new THREE.DirectionalLight('#fff9ef', 2.2);                               // morning sun through the window
  sun.position.set(-1.4, 3.6, -6.0); sun.target.position.set(.3, .7, 1.2); scene.add(sun, sun.target);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -4; sun.shadow.camera.right = 4; sun.shadow.camera.top = 4; sun.shadow.camera.bottom = -3; sun.shadow.bias = -.0004; sun.shadow.normalBias = .02;
  const sky = new THREE.HemisphereLight('#d6e6f7', '#8d7a66', 1.05); scene.add(sky);     // cool sky / warm floor bounce
  const key = new THREE.DirectionalLight('#fff7ea', .68); key.position.set(2.6, 2.6, 4.2); scene.add(key);   // soft front key so faces read (no shadow)
  const warm1 = new THREE.PointLight('#ffd9a0', 9, 3.2, 2); warm1.position.set(-.35, 1.9, -1.6); scene.add(warm1);   // pendants over the back counter
  const warm2 = new THREE.PointLight('#ffe2b4', 3, 3.0, 2); warm2.position.set(0, 1.6, .35); scene.add(warm2);   // under-hood glow on dad
  const stoveGlow = new THREE.PointLight('#ffc27a', 2.2, 2.0, 2); stoveGlow.position.set(-.35, 1.1, .35); scene.add(stoveGlow);
  // ---------- CAMERA (one composed frame, 9:16) ----------
  const cam = new THREE.PerspectiveCamera(34, w / h, .15, 60);
  cam.position.set(.88, 1.58, 4.2); cam.lookAt(.3, 1.05, -1.5); cam.fov = 48; cam.updateProjectionMatrix();
  if (opts.camP) { cam.position.set(...opts.camP); cam.lookAt(...(opts.camL || [0, 1, 0])); if (opts.fov) { cam.fov = opts.fov; cam.updateProjectionMatrix(); } }
  // post: clean grade - neutral whites, saturation in the mid, true black, no sepia tint
  const post = {
    exposure: 1.12, contrast: 1.1, saturation: 1.22, black: 0,
    shadowTint: '#4a5f82', highTint: '#fff6ec', tintAmt: .08, pivot: .42,
    lift: [0, .004, .01], gain: [1, 1, 1], bloom: .2, bloomRadius: .55, bloomThreshold: 1.4, bloomCap: 2.0, bloomTint: '#ffffff',
    grain: .012, ca: .002, volume: 0, sun, focus: 4.4, aperture: .65, maxBlur: 5,
  };
  return { camera: cam, sun, post, update: () => false, dbg: { dad, mom, kid, pan, pk, K, scene, cam } };
}
