// CHANNEL 2 CAST (course method, 2026-12-01). Characters built from scratch in the course's plain blocky style:
// flat colour clothes painted on the R6 atlas, smooth (no grain) plastic, a simple drawn face, blocky box hair and
// accessories. No catalog assets. makeChar2(key) -> the same api as makeActor (root, rig, setFaceKit...), reusable.
import * as THREE from 'three';
import { makeR6, LAYOUT } from '../r6.js';
import { poseRig } from '../rig.js';

// the reusable cast (described once, like the Video Brief)
export const CAST2 = {
  xavier:   { sex: 'm', skin: '#c98a5e', top: '#e0262e', sleeves: 'long', pants: '#2f5fa8', shoes: '#f4f4f4', hair: 'short', hairC: '#1b1512', extras: ['hood', 'pocket', 'strings'], scale: 1 },
  tasha:    { sex: 'f', skin: '#8a5a3c', top: '#b79cf0', sleeves: 'short', pants: '#f4f1ec', shoes: '#f4f4f4', hair: 'long', hairC: '#3a2418', skirt: true, scale: .95 },
  uncleRay: { sex: 'm', skin: '#d9a477', top: '#e3b23c', sleeves: 'long', pants: '#6b4a2e', shoes: '#3a2a1e', hair: 'short', hairC: '#a8a8a8', extras: ['glasses', 'buttons'], scale: 1.08 },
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
    for (const l of ['legL', 'legR']) { if (d.skirt) { band(l, d.pants, 0, .42); } else band(l, d.pants, 0, .86); band(l, d.shoes, .86, 1); fill(l, d.shoes, ['bottom']); }
    const fr = L.torso.front;
    if (d.extras?.includes('pocket')) { g.fillStyle = shade(d.top, .82); g.fillRect(fr[0] + fr[2] * .22, fr[1] + fr[3] * .58, fr[2] * .56, fr[3] * .26); }
    if (d.extras?.includes('strings')) { g.fillStyle = '#f4f4f4'; g.fillRect(fr[0] + fr[2] * .42, fr[1] + fr[3] * .04, fr[2] * .03, fr[3] * .3); g.fillRect(fr[0] + fr[2] * .55, fr[1] + fr[3] * .04, fr[2] * .03, fr[3] * .3); }
    if (d.extras?.includes('buttons')) { g.fillStyle = shade(d.top, .6); for (let i = 0; i < 4; i++) g.fillRect(fr[0] + fr[2] * .48, fr[1] + fr[3] * (.18 + i * .18), fr[2] * .05, fr[3] * .05); }
    if (d.extras?.includes('apron')) { g.fillStyle = '#2f8f4e'; g.fillRect(fr[0] + fr[2] * .18, fr[1] + fr[3] * .22, fr[2] * .64, fr[3] * .78); for (const l of ['legL', 'legR']) { const r = L[l].front; g.fillRect(r[0], r[1], r[2], r[3] * .35); } }
    if (d.extras?.includes('badge')) { g.fillStyle = '#e8c24a'; g.beginPath(); g.arc(fr[0] + fr[2] * .3, fr[1] + fr[3] * .3, fr[2] * .06, 0, 7); g.fill(); }
    if (d.extras?.includes('belt')) { band('torso', '#141414', .86, .96); }
  };
}

// blocky hair + accessories in head-local stud units (head centre at 0, height 1.2, front = -Z)
function decorate(api, d) {
  const H = api.parts.head, M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .7, metalness: 0 });
  const box = (w, h, dd, x, y, z, col) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, dd), M(col)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; H.add(m); return m; };
  const hc = d.hairC;
  if (d.hair === 'short') { box(1.28, .32, 1.28, 0, .62, .02, hc); box(1.28, .26, .2, 0, .42, -.6, hc); box(.18, .5, 1.2, -.6, .38, .06, hc); box(.18, .5, 1.2, .6, .38, .06, hc); box(1.28, .62, .2, 0, .34, .6, hc); }
  if (d.hair === 'buzz') { box(1.24, .16, 1.24, 0, .62, 0, hc); }
  if (d.hair === 'long') { box(1.3, .34, 1.3, 0, .62, .02, hc); box(1.3, .22, .2, 0, .44, -.61, hc); box(.2, 1.9, .9, -.64, -.3, .16, hc); box(.2, 1.9, .9, .64, -.3, .16, hc); box(1.36, 2.6, .26, 0, -.68, .66, hc); }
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

// a blocky squirrel with a tiny suitcase (from scratch)
export function squirrel(fur = '#8a5530') {
  const g = new THREE.Group(), M = c => new THREE.MeshStandardMaterial({ color: c, roughness: .75 });
  const b = (w, h, d, x, y, z, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(c)); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  b(.22, .26, .32, 0, .2, 0, fur); b(.2, .2, .2, 0, .4, .14, fur); b(.05, .08, .05, -.06, .54, .14, fur); b(.05, .08, .05, .06, .54, .14, fur);
  { const t = b(.24, .5, .16, 0, .42, -.24, shade(fur, 1.3)); t.rotation.x = -.35; const t2 = b(.22, .2, .16, 0, .7, -.14, shade(fur, 1.3)); } b(.04, .04, .02, -.05, .43, .245, '#111'); b(.04, .04, .02, .05, .43, .245, '#111');
  b(.04, .14, .04, -.08, .06, .08, fur); b(.04, .14, .04, .08, .06, .08, fur); b(.04, .14, .04, -.08, .06, -.08, fur); b(.04, .14, .04, .08, .06, -.08, fur);
  b(.16, .12, .05, .16, .22, .08, '#c0392b'); b(.06, .03, .02, .16, .3, .08, '#222');
  return g;
}
