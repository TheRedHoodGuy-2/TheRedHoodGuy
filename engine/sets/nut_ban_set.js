// NUT BAN props (2026-11-30). Real-object references: a 16 oz peanut jar (~9 cm wide, 12 cm tall, PET, red screw lid,
// paper label), peanut-butter cookies (7-8 cm, fork cross-hatch on top, golden brown) on a white ceramic plate (26 cm),
// a hanging month wall calendar (picture page on top, 7-col grid below, red marker X's), framed certificates
// (A4 in black frames with a mat), pine boards 2x8 (19 x 3.8 cm) nailed across shop windows.
import * as THREE from 'three';

const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); f(x, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const std = (o) => new THREE.MeshStandardMaterial(o);
const shadow = g => { g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

// 1.6x real size so it reads in an R6 hand (hand props ~ the square end of the hand block, DIRECTOR_NOTES)
export function peanutJar() {
  const g = new THREE.Group(), s = 1.6, R = .046 * s, H = .12 * s;
  const label = cv(512, 256, (x, w, h) => { x.fillStyle = '#f2d27a'; x.fillRect(0, 0, w, h); x.fillStyle = '#b8231d'; x.fillRect(0, 0, w, 46); x.fillRect(0, h - 46, w, 46);
    x.fillStyle = '#6a3a14'; x.font = '900 86px Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PEANUTS', w / 2, h / 2 - 6);
    x.font = '700 30px Arial'; x.fillStyle = '#fff'; x.fillText('ROASTED & SALTED', w / 2, 23); x.fillText('16 OZ', w / 2, h - 23); });
  const nuts = std({ color: '#c58a4a', roughness: .8 }), glass = new THREE.MeshPhysicalMaterial({ color: '#ffffff', transmission: .0, transparent: true, opacity: .35, roughness: .1 });
  const fill = new THREE.Mesh(new THREE.CylinderGeometry(R * .96, R * .96, H * .9, 32), nuts); fill.position.y = H * .45; g.add(fill);
  const shell = new THREE.Mesh(new THREE.CylinderGeometry(R, R, H, 32, 1, true), glass); shell.position.y = H / 2; g.add(shell);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.01, R * 1.01, H * .55, 32, 1, true), std({ map: label, roughness: .6 })); lab.position.y = H * .45; g.add(lab);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(R * .92, R * .92, .022 * s, 32), std({ color: '#c42a1f', roughness: .45 })); lid.position.y = H + .011 * s; g.add(lid);
  return shadow(g);
}

function cookieTex() {
  return cv(256, 256, (x, w) => { const r = x.createRadialGradient(w / 2, w / 2, 20, w / 2, w / 2, w / 2); r.addColorStop(0, '#d99a52'); r.addColorStop(.75, '#c47f3c'); r.addColorStop(1, '#9c5d26'); x.fillStyle = r; x.fillRect(0, 0, w, w);
    x.strokeStyle = 'rgba(110,60,20,.55)'; x.lineWidth = 7; for (let k = -2; k <= 2; k++) { x.beginPath(); x.moveTo(60 + k * 30, 40); x.lineTo(60 + k * 30 + 140, 216); x.stroke(); x.beginPath(); x.moveTo(196 - k * 30, 40); x.lineTo(56 - k * 30, 216); x.stroke(); }
    for (let i = 0; i < 160; i++) { x.fillStyle = `rgba(${90 + Math.random() * 60},${50 + Math.random() * 30},20,.35)`; x.fillRect(Math.random() * w, Math.random() * w, 3, 3); } });
}
export function cookie(scale = 1.6) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(.038 * scale, .04 * scale, .014 * scale, 28), [std({ color: '#b8742f', roughness: .9 }), std({ map: cookieTex(), roughness: .9 }), std({ color: '#a8652a', roughness: .9 })]);
  return shadow(m);
}
// a plate of peanut butter cookies (held flat in both hands)
export function cookiePlate(scale = 1.6) {
  const g = new THREE.Group(), R = .13 * scale;
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(R, R * .72, .016 * scale, 40), std({ color: '#f6f4ef', roughness: .25 })); g.add(plate);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R * .93, .006 * scale, 8, 48), std({ color: '#ffffff', roughness: .25 })); rim.rotation.x = Math.PI / 2; rim.position.y = .01 * scale; g.add(rim);
  const spots = [[0, 0], [.055, .03], [-.05, .035], [.02, -.06], [-.04, -.045], [.065, -.03], [0, .07]];
  const cookies = spots.map(([x, z], i) => { const c = cookie(scale); c.position.set(x * scale, .016 * scale + (i === 0 ? .014 * scale : 0), z * scale); c.rotation.set((i % 3 - 1) * .08, i, (i % 2 - .5) * .1); g.add(c); return c; });
  g.userData.cookies = cookies;
  return shadow(g);
}

// month wall calendar: setDay(n) crosses out days 1..n-1 and rings day n; month label
export function wallCalendar(month = 'NOVEMBER') {
  const W = 512, H = 768; let last = '';
  const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const draw = (day, mon = month) => { const key = day + mon; if (key === last) return; last = key;
    x.fillStyle = '#fbfaf6'; x.fillRect(0, 0, W, H);
    // picture page: an autumn leaf photo look (warm gradient + leaf shapes)
    const gr = x.createLinearGradient(0, 0, 0, 330); gr.addColorStop(0, '#f0a03a'); gr.addColorStop(1, '#b4521c'); x.fillStyle = gr; x.fillRect(16, 16, W - 32, 300);
    for (let i = 0; i < 14; i++) { x.fillStyle = ['#d8461c', '#f3c23c', '#9c2d12'][i % 3]; x.beginPath(); x.ellipse(40 + (i * 97) % 440, 50 + (i * 61) % 240, 26, 13, i, 0, 7); x.fill(); }
    x.fillStyle = '#1d1d1f'; x.font = '900 64px Arial Black, sans-serif'; x.textAlign = 'center'; x.fillText(mon, W / 2, 392);
    const days = mon === 'DECEMBER' ? 31 : 30, start = mon === 'DECEMBER' ? 2 : 0, cw = (W - 40) / 7, ch = 58;
    x.font = '700 34px Arial'; x.textBaseline = 'middle';
    for (let d = 1; d <= days; d++) { const i = d - 1 + start, cx = 20 + (i % 7) * cw + cw / 2, cy = 440 + Math.floor(i / 7) * ch + ch / 2;
      x.strokeStyle = '#d8d4cc'; x.lineWidth = 2; x.strokeRect(20 + (i % 7) * cw, 440 + Math.floor(i / 7) * ch, cw, ch);
      x.fillStyle = '#333'; x.fillText(d, cx, cy);
      if (d < day) { x.strokeStyle = '#d4161c'; x.lineWidth = 7; x.beginPath(); x.moveTo(cx - 22, cy - 20); x.lineTo(cx + 22, cy + 20); x.moveTo(cx + 22, cy - 20); x.lineTo(cx - 22, cy + 20); x.stroke(); }
      if (d === day) { x.strokeStyle = '#d4161c'; x.lineWidth = 6; x.beginPath(); x.ellipse(cx, cy, 30, 25, 0, 0, 7); x.stroke(); } }
    tex.needsUpdate = true; };
  const g = new THREE.Group();
  const page = new THREE.Mesh(new THREE.PlaneGeometry(.42, .63), std({ map: tex, roughness: .85 })); page.position.z = .004; g.add(page);
  const back = new THREE.Mesh(new THREE.BoxGeometry(.43, .64, .006), std({ color: '#e9e5dc', roughness: .9 })); g.add(back);
  const wire = new THREE.Mesh(new THREE.TorusGeometry(.03, .003, 6, 16, Math.PI), std({ color: '#9a9ca0', metalness: .8, roughness: .3 })); wire.position.set(0, .33, .004); g.add(wire);
  g.userData.setDay = draw; draw(29);
  return shadow(g);
}

// a framed certificate ("NO NUT NOVEMBER CHAMPION 20xx")
export function certificate(year = 2014) {
  const tex = cv(512, 380, (x, w, h) => { x.fillStyle = '#fbf6e8'; x.fillRect(0, 0, w, h); x.strokeStyle = '#b8902e'; x.lineWidth = 12; x.strokeRect(18, 18, w - 36, h - 36); x.lineWidth = 3; x.strokeRect(34, 34, w - 68, h - 68);
    x.fillStyle = '#5a3d10'; x.textAlign = 'center'; x.font = '700 30px Georgia, serif'; x.fillText('CERTIFICATE OF', w / 2, 92); x.font = '900 46px Georgia, serif'; x.fillText('NO NUT', w / 2, 152); x.fillText('NOVEMBER', w / 2, 204);
    x.font = 'italic 30px Georgia, serif'; x.fillText('Ray', w / 2, 258); x.font = '700 34px Georgia, serif'; x.fillStyle = '#b8231d'; x.fillText(String(year), w / 2, 310);
    x.fillStyle = '#c9a23a'; x.beginPath(); x.arc(w - 92, h - 86, 34, 0, 7); x.fill(); });
  const g = new THREE.Group();
  const frame = new THREE.Mesh(new THREE.BoxGeometry(.34, .26, .025), std({ color: '#151515', roughness: .5 })); g.add(frame);
  const mat = new THREE.Mesh(new THREE.PlaneGeometry(.31, .23), std({ color: '#f4f1ea', roughness: .9 })); mat.position.z = .0127; g.add(mat);
  const art = new THREE.Mesh(new THREE.PlaneGeometry(.27, .2), std({ map: tex, roughness: .7 })); art.position.z = .0132; g.add(art);
  return shadow(g);
}

// rough pine 2x8 board (nailed across a window), with nail heads
let _pine = null; const pineTex = () => _pine ||= cv(512, 64, (x, w, h) => { x.fillStyle = '#d6b07a'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.strokeStyle = `rgba(140,90,40,${.15 + Math.random() * .2})`; x.lineWidth = 1 + Math.random() * 2; x.beginPath(); const y = Math.random() * h; x.moveTo(0, y); x.bezierCurveTo(w * .3, y + 6, w * .6, y - 6, w, y + 2); x.stroke(); }
  x.fillStyle = 'rgba(100,60,25,.5)'; x.beginPath(); x.ellipse(w * .62, h * .5, 10, 6, 0, 0, 7); x.fill(); });
export function board(len = 1.6, hgt = .19, dep = .038) {   // Xavier 07:21: bigger planks (4x16 feel) -> board(2.3, .36, .09)
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.BoxGeometry(len, hgt, dep), std({ map: pineTex(), roughness: .85 })); g.add(b);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const n = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .006, 10), std({ color: '#5d5d60', metalness: .9, roughness: .4 })); n.rotation.x = Math.PI / 2; n.position.set(sx * (len / 2 - .07), sy * hgt * .25, dep / 2 + .002); g.add(n); }
  return shadow(g);
}
// a claw hammer (head 13 cm, handle 33 cm, x1.5 for the R6 hand)
export function hammer(s = 1.5) {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.014 * s, .017 * s, .33 * s, 12), std({ color: '#c9874a', roughness: .6 })); handle.position.y = .165 * s; g.add(handle);
  const head = new THREE.Mesh(new THREE.BoxGeometry(.13 * s, .028 * s, .028 * s), std({ color: '#3b3d42', metalness: .85, roughness: .35 })); head.position.y = .33 * s; g.add(head);
  return shadow(g);
}

// LED wall clock (black glass, red 7-segment digits, amber day label). The luckprops digitalClock rendered as two thin
// edge bars in House A (its front faces never showed), so this one is a plain box + a double-sided face plane.
export function ledClock() {
  const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const SEG = { 0: 'abcdef', 1: 'bc', 2: 'abged', 3: 'abgcd', 4: 'fgbc', 5: 'afgcd', 6: 'afgedc', 7: 'abc', 8: 'abcdefg', 9: 'abcdfg' };
  const digit = (n, ox, oy, w, h, t, on, off) => { const s = SEG[n] || ''; const P = { a: [ox + t, oy, w - 2 * t, t], d: [ox + t, oy + h - t, w - 2 * t, t], g: [ox + t, oy + h / 2 - t / 2, w - 2 * t, t], f: [ox, oy + t, t, h / 2 - t], b: [ox + w - t, oy + t, t, h / 2 - t], e: [ox, oy + h / 2, t, h / 2 - t], c: [ox + w - t, oy + h / 2, t, h / 2 - t] };
    for (const k of 'abcdefg') { x.fillStyle = s.includes(k) ? on : off; const [a, b, cc, d] = P[k]; x.fillRect(a + 3, b + 3, cc - 6, d - 6); } };
  let last = '';
  const draw = (h, m, s, lab, ap) => { const key = `${h}:${m}:${Math.floor(s) % 2}:${lab}:${ap}`; if (key === last) return; last = key;
    x.fillStyle = '#0b0b0d'; x.fillRect(0, 0, W, H); const on = '#ff2a1a', off = 'rgba(255,40,20,.08)'; x.shadowColor = on; x.shadowBlur = 22;
    const hs = String(h), DW = 150, DH = 270, T = 30, y0 = 50; let ox = 120;
    if (hs.length > 1) digit(+hs[0], ox, y0, DW, DH, T, on, off); ox += DW + 28; digit(+hs[hs.length - 1], ox, y0, DW, DH, T, on, off); ox += DW + 34;
    x.fillStyle = Math.floor(s) % 2 ? off : on; x.beginPath(); x.arc(ox + 18, y0 + 80, 17, 0, 7); x.arc(ox + 18, y0 + 190, 17, 0, 7); x.fill(); ox += 70;
    digit(Math.floor(m / 10), ox, y0, DW, DH, T, on, off); ox += DW + 28; digit(m % 10, ox, y0, DW, DH, T, on, off);
    x.shadowColor = '#ffb020'; x.shadowBlur = 14; x.fillStyle = '#ffb020'; x.font = '900 110px Arial Black, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(lab, 380, 420); x.font = '700 64px Arial'; x.fillText(ap, 820, 420);
    x.shadowBlur = 0; tex.needsUpdate = true; };
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(.48, .26, .035), std({ color: '#b9bcc2', metalness: .7, roughness: .35 })); g.add(body);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.44, .22), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, side: THREE.DoubleSide })); face.position.z = .019; g.add(face);
  g.userData.setTime = draw; draw(11, 58, 0, 'NOV 30', 'PM'); body.castShadow = true; g.name = 'led clock';
  return g;
}
