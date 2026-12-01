// CHANNEL 2 CAST (course method, 2026-12-01). Characters built from scratch in the course's plain blocky style:
// flat colour clothes painted on the R6 atlas, smooth (no grain) plastic, a simple drawn face, blocky box hair and
// accessories. No catalog assets. makeChar2(key) -> the same api as makeActor (root, rig, setFaceKit...), reusable.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { makeR6, LAYOUT } from '../r6.js';
import { poseRig } from '../rig.js';

// the reusable cast (described once, like the Video Brief)
export const CAST2 = {
  xavier:   { sex: 'm', skin: '#c98a5e', top: '#e0262e', sleeves: 'long', pants: '#2f5fa8', shoes: '#f4f4f4', hair: 'short', hairC: '#1b1512', extras: ['hood', 'pocket', 'strings'], scale: 1 },
  tasha:    { sex: 'f', skin: '#8a5a3c', top: '#b79cf0', sleeves: 'short', pants: '#f4f1ec', shoes: '#f4f4f4', hair: 'long', hairC: '#3a2418', skirt: true, skirtC: '#f4f1ec', scale: .95 },
  uncleRay: { sex: 'm', skin: '#d9a477', top: '#e3b23c', sleeves: 'long', pants: '#6b4a2e', shoes: '#3a2a1e', hair: 'grey', hairC: '#a8a8a8', extras: ['glasses', 'buttons'], scale: 1.08 },
  cop1:     { sex: 'm', skin: '#b67a52', top: '#1f2f5c', sleeves: 'long', pants: '#1f2f5c', shoes: '#141414', hair: 'none', extras: ['copCap', 'badge', 'belt'], scale: 1.04 },
  cop2:     { sex: 'm', skin: '#e2b591', top: '#1f2f5c', sleeves: 'long', pants: '#1f2f5c', shoes: '#141414', hair: 'none', extras: ['copCap', 'badge', 'belt'], scale: 1.02 },
  shopkeeper: { sex: 'm', skin: '#d6a07a', top: '#f6f6f2', sleeves: 'short', pants: '#3b3b44', shoes: '#2a2a2a', hair: 'short', hairC: '#151515', extras: ['apron'], scale: 1 },
  dizzy1:   { sex: 'm', skin: '#c98e66', top: '#f07c2a', sleeves: 'short', pants: '#4a4f5a', shoes: '#f4f4f4', hair: 'short', hairC: '#3b2a1c', scale: 1 },
  dizzy2:   { sex: 'm', skin: '#9c6644', top: '#1fa3a3', sleeves: 'short', pants: '#2c3e50', shoes: '#f4f4f4', hair: 'buzz', hairC: '#121212', scale: 1 },
  peanutMan: { sex: 'm', skin: '#e0b08a', top: '#8e9399', sleeves: 'long', pants: '#2b3a55', shoes: '#f4f4f4', hair: 'short', hairC: '#6b4a2e', extras: ['hood'], scale: 1 },
  neighbour: { sex: 'm', skin: '#7a4e34', top: '#3d8fe0', sleeves: 'short', pants: '#d7c7a6', shoes: '#5a3a24', hair: 'buzz', hairC: '#111111', scale: .98 },
};

const shade = (hex, k) => { const c = new THREE.Color(hex); c.multiplyScalar(k); return '#' + c.getHexString(); };

function painter(d) {
  return (g, L) => {
    const fill = (part, col, faces = ['front', 'back', 'left', 'right', 'top', 'bottom']) => { g.fillStyle = col; for (const f of faces) { const r = L[part][f]; if (r) g.fillRect(...r); } };
    const band = (part, col, y0, y1) => { g.fillStyle = col; for (const f of ['front', 'back', 'left', 'right']) { const [x, y, w, h] = L[part][f]; g.fillRect(x, y + h * y0, w, h * (y1 - y0)); } };
    // torso = top (lower 12% = trousers waistband for tucked looks)
    fill('torso', d.top);
    if (d.skirt) band('torso', d.pants, .82, 1);
    // arms: sleeves; the rest is skin (the atlas base is skin already)
    for (const a of ['armL', 'armR']) { if (d.sleeves === 'long') band(a, d.top, 0, .9); else band(a, d.top, 0, .32); fill(a, d.sleeves === 'long' ? d.top : d.skin, ['top']); }
    // legs: trousers or skirt over skin, shoes at the bottom
    for (const l of ['legL', 'legR']) { if (!d.skirt) band(l, d.pants, 0, .86); band(l, d.shoes, .86, 1); fill(l, d.shoes, ['bottom']); }
    const fr = L.torso.front;
    if (d.extras?.includes('pocket')) { g.fillStyle = shade(d.top, .82); g.fillRect(fr[0] + fr[2] * .22, fr[1] + fr[3] * .58, fr[2] * .56, fr[3] * .26); }
    if (d.extras?.includes('strings')) { g.fillStyle = '#f4f4f4'; g.fillRect(fr[0] + fr[2] * .42, fr[1] + fr[3] * .04, fr[2] * .03, fr[3] * .3); g.fillRect(fr[0] + fr[2] * .55, fr[1] + fr[3] * .04, fr[2] * .03, fr[3] * .3); }
    if (d.extras?.includes('buttons')) { g.fillStyle = shade(d.top, .6); for (let i = 0; i < 4; i++) g.fillRect(fr[0] + fr[2] * .48, fr[1] + fr[3] * (.18 + i * .18), fr[2] * .05, fr[3] * .05); }
    if (d.extras?.includes('apron')) { g.fillStyle = '#2f8f4e'; g.fillRect(fr[0] + fr[2] * .18, fr[1] + fr[3] * .22, fr[2] * .64, fr[3] * .78); for (const l of ['legL', 'legR']) { const r = L[l].front; g.fillRect(r[0], r[1], r[2], r[3] * .35); } }
    if (d.extras?.includes('badge')) { g.fillStyle = '#e8c24a'; g.beginPath(); g.arc(fr[0] + fr[2] * .3, fr[1] + fr[3] * .3, fr[2] * .06, 0, 7); g.fill(); }
    if (d.extras?.includes('belt')) { band('torso', '#141414', .86, .96); }
  };
}


// SCULPTED HAIR (course look, 2026-12-01): one rounded plastic shell with thickness: domed crown, bangs and side
// curtains whose bottom edge is scalloped into chunky strand tips. Head-local studs (head r .6, y -.6..6, front = -Z).
// bottom(th): edge height by angle (th 0 = front, +-pi = back); clumps = strand count around the head.
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export const HAIR = {
  short: { R: .69, top: .86, bangs: .5, side: .12, back: -.1, clumps: 16, tip: .09, flare: .04 },
  buzz:  { R: .635, top: .7, bangs: .48, side: .22, back: .05, clumps: 0, tip: 0, flare: 0, thick: .03 },
  long:  { R: .7, top: .88, bangs: .46, side: -.5, back: -1.25, clumps: 16, tip: .12, flare: .12, sideW: 1.0 },
  grey:  { R: .68, top: .8, bangs: .56, side: .12, back: -.08, clumps: 16, tip: .07, flare: .03 },
}
export function hairShell(o) {
  const { R, top, bangs, side, back, clumps, tip, flare, thick = .07, sideW = .85 } = o, yc = .4, NT = 96, ND = 10, NW = 14;
  const bottom = th => { const a = Math.abs(th); let y = bangs + (side - bangs) * sstep(sideW, sideW + .3, a) + (back - side) * sstep(2.35, 2.6, a); if (clumps) y -= tip * (.5 + .5 * Math.cos(th * clumps)); return y; };
  const pt = (th, v, inset) => {   // v 0..1 along the dome, 1..2 down the wall
    let r, y; if (v <= 1) { const ph = v * Math.PI / 2; r = R * Math.sin(ph); y = yc + (top - yc) * Math.cos(ph); } else { const t = v - 1, yb = bottom(th); y = yc + (yb - yc) * t; r = R + flare * t * t; }
    if (clumps && v > .5) r += .018 * Math.cos(th * clumps) * Math.min(1, v - .5);
    r = Math.max(0, r - inset); return [Math.sin(th) * r, y - (v <= 1 ? inset * Math.cos(v * Math.PI / 2) : 0), -Math.cos(th) * r];
  };
  const pos = [], idx = [], rows = ND + NW + 1, cols = NT + 1;
  const vOf = i => i <= ND ? i / ND : 1 + (i - ND) / NW;
  for (const inset of [0, thick]) for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) pos.push(...pt(-Math.PI + 2 * Math.PI * j / NT, vOf(i), inset));
  const O = (i, j) => i * cols + j, I = (i, j) => rows * cols + i * cols + j;
  for (let i = 0; i < rows - 1; i++) for (let j = 0; j < NT; j++) { idx.push(O(i, j), O(i + 1, j), O(i, j + 1), O(i + 1, j), O(i + 1, j + 1), O(i, j + 1)); idx.push(I(i, j), I(i, j + 1), I(i + 1, j), I(i + 1, j), I(i, j + 1), I(i + 1, j + 1)); }
  const b = rows - 1; for (let j = 0; j < NT; j++) idx.push(O(b, j), I(b, j), O(b, j + 1), I(b, j), I(b, j + 1), O(b, j + 1));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// hair + accessories in head-local stud units (head centre at 0, height 1.2, front = -Z)
function decorate(api, d) {
  const H = api.parts.head, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .7, metalness: 0 });
  const box = (w, h, dd, x, y, z, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), M(col)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; H.add(m); return m; };
  const hc = d.hairC;
  const HS = HAIR[d.hair]; if (HS) { const m = new THREE.Mesh(hairShell(HS), new THREE.MeshStandardMaterial({ color: hc, roughness: .5, metalness: 0 })); m.castShadow = m.receiveShadow = true; H.add(m); }
  if (d.skirt) { const t = api.parts.torso, g = new THREE.CylinderGeometry(1, 1.17, .62, 4, 1); g.rotateY(Math.PI / 4); g.scale(1.47, 1, .77); const sk = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: d.skirtC || d.pants, roughness: .7 })); sk.position.set(0, -1.18, 0); sk.castShadow = sk.receiveShadow = true; t.add(sk); }
  if (d.extras?.includes('glasses')) { const gc = '#2a2a2a'; for (const sx of [-1, 1]) { box(.32, .05, .03, sx * .24, .16, -.66, gc); box(.32, .05, .03, sx * .24, -.08, -.66, gc); box(.05, .28, .03, sx * .09, .04, -.66, gc); box(.05, .28, .03, sx * .39, .04, -.66, gc); } box(.12, .04, .03, 0, .1, -.66, gc); }
  if (d.extras?.includes('copCap')) { box(1.3, .36, 1.3, 0, .66, 0, '#1a2650'); box(1.3, .06, .4, 0, .5, -.78, '#111a38'); box(.22, .2, .04, 0, .7, -.66, '#e8c24a'); }
  if (d.extras?.includes('hood')) { const t = api.parts.torso, hm = M(shade(d.top, .9)); const hood = new THREE.Mesh(new THREE.BoxGeometry(1.5, .5, .8), hm); hood.position.set(0, 1.05, .35); hood.castShadow = true; t.add(hood); }
}

export async function makeChar2(key, o = {}) {
  const d = CAST2[key]; if (!d) throw new Error('no ch2 character ' + key);
  const a = await makeR6({ res: 1024, skin: d.skin, sex: d.sex, grain: 0, shine: 1, bevel: .1, paint: painter(d), faceKit: { style: 'toon', expr: o.emo || 'happy', sex: d.sex } });
  decorate(a, d);
  a.key = key; a.char = d; a.rig = poseRig(a);
  if (d.scale !== 1) a.rbx.scale.multiplyScalar(d.scale);
  return a;
}

// a blocky squirrel with a tiny suitcase (from scratch, v2: curled bushy tail, cream belly + snout, ears). Faces +z.
export function squirrel(fur = '#9a5a2c') {
  const g = new THREE.Group(), M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .75 });
  const b = (w, h, d, x, y, z, c, r = .03) => { const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.2, h / 2.2, d / 2.2)), M(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  const tail = shade(fur, 1.25), cream = '#f3dcb8';
  b(.24, .28, .32, 0, .25, 0, fur, .07); b(.15, .2, .04, 0, .24, .16, cream, .02);
  b(.23, .21, .21, 0, .46, .13, fur, .06); b(.11, .08, .07, 0, .42, .25, cream, .03); b(.04, .03, .02, 0, .45, .29, '#2a1a12', .01);
  for (const s of [-1, 1]) { b(.05, .08, .04, s * .075, .59, .1, fur, .015); b(.045, .055, .02, s * .058, .49, .237, '#111111', .01); b(.015, .015, .01, s * .05, .505, .248, '#ffffff', .004); }
  b(.2, .2, .18, 0, .3, -.24, tail, .07); b(.22, .24, .2, 0, .5, -.31, tail, .08); b(.2, .2, .18, 0, .69, -.25, tail, .07); b(.16, .14, .14, 0, .8, -.13, tail, .05);
  for (const s of [-1, 1]) { b(.08, .14, .17, s * .11, .08, -.06, fur, .03); b(.06, .1, .06, s * .065, .07, .13, fur, .02); }
  b(.17, .13, .05, .17, .2, .07, '#c0392b', .02); b(.07, .03, .02, .17, .28, .07, '#222222', .008);
  return g;
}
