// STOP 13 sets (2026-12-01, remake of the viral "Stop 13" school-bus story).
// Bus cab added onto engine/sets/new_body_set.js busInterior({ cab }), story props as canvas-textured objects.
// Metres. Bus local frame: everyone faces +z (the front), driver on +x (US left-hand drive), door on -x.
import * as THREE from 'three';

const N = Math.PI;
const B = (w, h, d, m, x = 0, y = 0, z = 0) => { const g = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); g.position.set(x, y, z); g.castShadow = g.receiveShadow = true; return g; };
const C = (r0, r1, h, m, seg = 20) => { const g = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), m); g.castShadow = g.receiveShadow = true; return g; };
const std = (c, r = .6, mt = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: mt });
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const tex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const plate = (c, w, h, o = {}) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex(c), roughness: o.r ?? .6, emissive: o.glow ? '#ffffff' : '#000000', emissiveMap: o.glow ? tex(c) : null, emissiveIntensity: o.glow || 0, transparent: !!o.alpha })); m.receiveShadow = true; return m; };
const font = (g, px, w = 900) => { g.font = `${w} ${px}px Arial, Helvetica, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; };
const rust = (g, w, h, amt = 1, seed = 3) => { let s = seed; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < 260 * amt; i++) { const x = r() * w, y = r() * h, rr = 2 + r() * 14 * amt; g.fillStyle = `rgba(${110 + r() * 60 | 0},${45 + r() * 30 | 0},${20 + r() * 15 | 0},${.25 + r() * .45})`; g.beginPath(); g.ellipse(x, y, rr, rr * (.5 + r()), r() * 3, 0, 7); g.fill(); } };

// ---------------- the NO SLEEPING. EVER. sign (over the windshield) ----------------
export function noSleepSign() {
  const c = cv(1024, 256), g = c.getContext('2d');
  g.fillStyle = '#d4202a'; g.fillRect(0, 0, 1024, 256); g.strokeStyle = '#ffffff'; g.lineWidth = 14; g.strokeRect(14, 14, 996, 228);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(150, 128, 86, 0, 7); g.fill(); g.fillStyle = '#d4202a'; font(g, 84); g.fillText('Zz', 150, 132);
  g.strokeStyle = '#d4202a'; g.lineWidth = 18; g.beginPath(); g.arc(150, 128, 78, 0, 7); g.stroke(); g.beginPath(); g.moveTo(95, 73); g.lineTo(205, 183); g.stroke();
  g.fillStyle = '#fff'; font(g, 104); g.fillText('NO SLEEPING.', 610, 96); font(g, 70, 800); g.fillText('EVER.', 610, 192);
  return plate(c, 1.6, .4, { glow: .15 });
}

// ---------------- the route map strip (12 stops, a 13 scrawled past the end in red marker) ----------------
export function routeMap() {
  const c = cv(2048, 256), g = c.getContext('2d');
  g.fillStyle = '#f3ead6'; g.fillRect(0, 0, 2048, 256); g.fillStyle = '#1f3c88'; font(g, 46, 800); g.textAlign = 'left'; g.fillText('ROUTE 7  -  MAPLE RIDGE SCHOOLS', 40, 46);
  g.strokeStyle = '#c82828'; g.lineWidth = 10; g.beginPath(); g.moveTo(90, 140); g.lineTo(1700, 140); g.stroke();
  for (let i = 0; i < 12; i++) { const x = 90 + i * 146; g.fillStyle = '#1f3c88'; g.beginPath(); g.arc(x, 140, 26, 0, 7); g.fill(); font(g, 38, 700); g.fillText(String(i + 1), x, 205); }
  g.strokeStyle = '#d0201a'; g.lineWidth = 7; g.lineCap = 'round';   // the scrawl: a shaky red line off the end of the map + a hand-drawn 13
  g.beginPath(); g.moveTo(1716, 140); for (let x = 1716; x < 1880; x += 16) g.lineTo(x, 140 + Math.sin(x * .3) * 6); g.stroke();
  g.fillStyle = '#d0201a'; g.font = 'italic 900 92px Georgia, serif'; g.textAlign = 'center'; g.save(); g.translate(1950, 136); g.rotate(-.18); g.fillText('13', 0, 0); g.restore();
  for (const [a, b] of [[1900, 74], [1912, 66]]) { g.beginPath(); g.moveTo(a, b); g.lineTo(a + 90, b + 128); g.stroke(); }
  return plate(c, 3.2, .4);
}

// ---------------- the cab: driver seat, wheel, dash, windshield, folding doors, mirror, the sign ----------------
// add into the busInterior group; ud = bus.userData. Returns { door (two leaves, open(k)), wheel, seatPos, signs }.
export function busCab(bus, { pillar = '#f1c232' } = {}) {
  const { W, L, H, sillY, cab } = bus.userData, z0 = L / 2 - cab, zF = L / 2;
  const black = std('#1d1f22', .5), dash = std('#2a2c30', .55), steel = std('#8d9298', .35, .6), yel = std(pillar, .4, .1), vinyl = std('#3a3d42', .6);
  const glassM = new THREE.MeshPhysicalMaterial({ color: '#cfe4f2', transparent: true, opacity: .12, roughness: .05, side: THREE.DoubleSide });
  const g = new THREE.Group(); g.name = 'cab'; bus.add(g);
  // windshield wall: dash block, glass, header with the sign
  g.add(B(W, 1.05, .5, dash, 0, .52, zF - .25));                                   // dash
  g.add(B(W, .1, .55, black, 0, 1.08, zF - .27));                                  // dash top
  g.add(B(W - .2, 1.35, .02, glassM, 0, 1.78, zF - .02));                           // windshield
  g.add(B(.12, 1.4, .12, yel, 0, 1.78, zF - .05));                                  // centre post
  g.add(B(W, H - 2.45, .1, std('#e8e4d8', .5), 0, (H + 2.45) / 2, zF - .05));       // header above the glass
  const sign = noSleepSign(); sign.position.set(0, 2.68, zF - .11); sign.rotation.y = N; g.add(sign);   // faces the passengers (-z)
  // driver: seat, wheel, fence behind
  const dx = W / 2 - 1.0, dz = zF - 1.1;
  const seat = new THREE.Group(); seat.add(B(.62, .14, .58, vinyl, 0, .62, 0)); seat.add(B(.62, .72, .14, vinyl, 0, 1.02, -.28)); seat.add(C(.07, .09, .55, steel)); seat.children[2].position.y = .28;
  seat.position.set(dx, 0, dz); g.add(seat);
  const wheel = new THREE.Group(); const rim = new THREE.Mesh(new THREE.TorusGeometry(.26, .035, 12, 32), black); rim.castShadow = true; wheel.add(rim);
  for (let i = 0; i < 3; i++) { const sp = B(.24, .04, .03, black); sp.rotation.z = i * 2.094; sp.position.set(Math.cos(i * 2.094) * .12, Math.sin(i * 2.094) * .12, 0); wheel.add(sp); }
  const col = C(.04, .05, .5, black); col.rotation.x = N / 2; col.position.z = .25; wheel.add(col);
  wheel.position.set(dx, 1.2, zF - .62); wheel.rotation.x = -.95; g.add(wheel);   // tilted like a real bus wheel (nearly flat)
  g.add(B(.08, 1.25, .08, steel, dx - .5, .62, dz - .55)); g.add(B(1.1, .06, .06, steel, dx, 1.2, dz - .55)); g.add(B(1.1, .06, .06, steel, dx, .7, dz - .55));   // driver fence (steel bars)
  g.add(B(1.1, .5, .02, std('#c9ccd0', .4, .3), dx, .95, dz - .55));               // fence panel
  // big interior mirror above the windshield
  const mir = B(.9, .22, .05, std('#d9e2ea', .1, .9), 0, 2.38, zF - .3); g.add(mir);
  // stairwell door on -x: two folding glass leaves on vertical hinges
  const doorZ0 = z0 + .25, leafW = .62, door = new THREE.Group(); g.add(door);
  const leaves = [];
  for (const k of [0, 1]) { const pivot = new THREE.Group(); pivot.position.set(-W / 2 + .05, 0, doorZ0 + (k ? 1.25 : 0)); door.add(pivot);
    const lf = new THREE.Group(); const sgn = k ? -1 : 1; lf.position.z = sgn * leafW / 2;
    const fr = std('#1d1f22', .45);   // a real folding-door leaf: black frame (stiles + rails) around two glass panes
    for (const [h, y] of [[.1, .05], [.1, 1.05], [.1, 2.05]]) lf.add(B(.05, h, leafW, fr, 0, y, 0));
    for (const sz of [-1, 1]) lf.add(B(.05, 2.1, .07, fr, 0, 1.05, sz * (leafW / 2 - .035)));
    lf.add(B(.015, .9, leafW - .14, glassM, 0, 1.55, 0)); lf.add(B(.015, .9, leafW - .14, glassM, 0, .55, 0));
    pivot.add(lf); leaves.push({ pivot, sgn }); }
  door.open = k => { for (const { pivot, sgn } of leaves) pivot.rotation.y = sgn * k * 1.35; };   // 0 shut, 1 folded open
  door.open(0);
  // stairwell: three steps down outside the door gap
  for (let i = 0; i < 2; i++) g.add(B(.55, .06, 1.2, std('#2c2c2e', .8), -W / 2 + .3, -.2 - i * .22, doorZ0 + .62));
  // handrail by the door
  const rail = C(.025, .025, 1.1, steel); rail.position.set(-W / 2 + .7, 1.3, doorZ0 - .05); g.add(rail);
  // route map strip above the right-hand windows (passenger side -x), facing in
  const map = routeMap(); map.position.set(-W / 2 + .12, sillY + 1.2 + .3, z0 - 3.2); map.rotation.y = N / 2; bus.add(map);
  return { g, door, wheel, seatPos: new THREE.Vector3(dx, .69, dz), sign, map, doorPos: new THREE.Vector3(-W / 2 + .05, 0, doorZ0 + .62) };
}

// ---------------- the rusty STOP 13 sign (bent pole, eaten by rust) ----------------
export function stop13Sign({ bent = .16 } = {}) {
  const c = cv(512, 512), g = c.getContext('2d');
  g.fillStyle = '#8c3b24'; g.fillRect(0, 0, 512, 512); rust(g, 512, 512, 1.4, 11);
  g.fillStyle = 'rgba(230,226,210,.85)'; font(g, 74, 800); g.fillText('STOP', 256, 96);
  g.fillStyle = 'rgba(28,70,62,.9)'; g.beginPath(); g.arc(256, 290, 150, 0, 7); g.fill(); rust(g, 512, 512, .5, 21);
  g.fillStyle = '#ece4cc'; g.font = '900 190px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('13', 256, 300);
  g.strokeStyle = 'rgba(60,25,12,.9)'; g.lineWidth = 10; g.strokeRect(10, 10, 492, 492);
  const grp = new THREE.Group(), pole = std('#6d3a22', .9, .3);
  const p = C(.045, .045, 2.4, pole, 10); p.position.y = 1.2; grp.add(p);
  const head = new THREE.Group(); head.position.y = 2.4; head.rotation.z = bent; grp.add(head);
  const face = plate(c, .78, .78, { r: .85 }); face.position.set(0, .3, .03); head.add(face);
  const back = B(.8, .8, .025, std('#5a3020', .9, .3), 0, .3, 0); head.add(back);
  return grp;
}

// ---------------- MISSING posters (taped to a pole), dates ----------------
export function missingPosters(years = ['2019', '1993', '1974']) {
  const grp = new THREE.Group(), pole = C(.12, .13, 4.2, std('#5b4a3c', .9), 12); pole.position.y = 2.1; grp.add(pole);
  years.forEach((y, i) => {
    const c = cv(384, 512), g = c.getContext('2d');
    g.fillStyle = i % 2 ? '#e9dfc4' : '#efe8d4'; g.fillRect(0, 0, 384, 512);
    g.fillStyle = '#1a1a1a'; font(g, 70, 900); g.fillText('MISSING', 192, 64);
    g.fillStyle = '#c9b48f'; g.fillRect(96, 110, 192, 190); g.fillStyle = '#e8d2b2'; g.beginPath(); g.ellipse(192, 190, 46, 54, 0, 0, 7); g.fill(); g.fillStyle = '#2e2a26'; g.fillRect(120, 250, 144, 50);
    g.fillStyle = '#1a1a1a'; font(g, 34, 800); g.fillText('LAST SEEN ON BUS 7', 192, 345); g.fillStyle = '#b3201c'; font(g, 74, 900); g.fillText(y, 192, 420);
    g.fillStyle = 'rgba(120,90,60,.25)'; for (let k = 0; k < 40; k++) g.fillRect(Math.random() * 384, Math.random() * 512, 3, 3);
    const m = plate(c, .42, .56, { r: .9 }); const a = i * 1.15 - .6; m.position.set(Math.sin(a) * .14, 1.3 + i * .62, Math.cos(a) * .14); m.rotation.y = a; m.rotation.z = (i - 1) * .06; grp.add(m); });
  return grp;
}

// ---------------- dated mailbox (name + year on the side) ----------------
export function mailbox(name, year, color = '#1d3a2c') {
  const c = cv(512, 256), g = c.getContext('2d'); g.fillStyle = color; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#ecebe4'; font(g, 96, 900); g.fillText(name, 256, 92); font(g, 72, 800); g.fillStyle = '#cfcfc6'; g.fillText(year, 256, 190);
  const grp = new THREE.Group();
  const post = B(.1, 1.0, .1, std('#3b2a1e', .9), 0, .5, 0); grp.add(post);
  const box = new THREE.Group(); box.position.y = 1.12; grp.add(box);
  box.add(B(.24, .22, .5, std(color, .5, .2), 0, 0, 0));
  const top = C(.12, .12, .5, std(color, .5, .2), 20); top.rotation.x = N / 2; top.position.y = .11; top.scale.x = 1.0; box.add(top);
  for (const s of [-1, 1]) { const sd = plate(c, .48, .24); sd.position.set(s * .122, 0, 0); sd.rotation.y = s * N / 2; box.add(sd); }
  const flag = B(.02, .2, .05, std('#c8202a', .5), .13, .12, -.1); box.add(flag);
  return grp;
}

// ---------------- swing set (A-frame, two swings), thick tubes only ----------------
export function swingSet() {
  const grp = new THREE.Group(), tube = std('#b8442e', .5, .3), chain = std('#7a7d82', .4, .6), seat = std('#222', .7);
  const top = C(.05, .05, 3.2, tube, 10); top.rotation.z = N / 2; top.position.y = 2.2; grp.add(top);
  for (const sx of [-1.6, 1.6]) for (const sz of [-1, 1]) { const leg = C(.045, .045, 2.35, tube, 10); leg.position.set(sx, 1.1, sz * .42); leg.rotation.x = -sz * .38; grp.add(leg); }
  const swings = [];
  for (const sx of [-.7, .7]) { const sw = new THREE.Group(); sw.position.set(sx, 2.2, 0); grp.add(sw);
    for (const cx of [-.22, .22]) { const ch = C(.018, .018, 1.65, chain, 6); ch.position.set(cx, -.82, 0); sw.add(ch); }
    sw.add(B(.52, .05, .2, seat, 0, -1.65, 0)); swings.push(sw); }
  grp.userData.swings = swings;
  return grp;
}

// ---------------- wrist watch (canvas screen, setTime('3:30', 'PM')) ----------------
export function wristWatch() {
  const c = cv(256, 256), g = c.getContext('2d'), t = tex(c);
  const grp = new THREE.Group();
  grp.add(B(.2, .05, .2, std('#111', .5)));                                       // strap block (wraps the R6 wrist face)
  const face = new THREE.Mesh(new THREE.PlaneGeometry(.15, .15), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); face.rotation.x = -N / 2; face.position.y = .027; grp.add(face);
  grp.setTime = (hm, ap = 'PM') => { g.fillStyle = '#9fd79a'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#1b1b1b'; g.lineWidth = 18; g.strokeRect(9, 9, 238, 238);
    g.fillStyle = '#102010'; font(g, 104, 900); g.fillText(hm, 128, 120); font(g, 42, 800); g.fillText(ap, 128, 200); t.needsUpdate = true; };
  grp.setTime('3:30'); return grp;
}

// ---------------- name tag (pinned on a uniform) ----------------
export function nameTag(name = 'EDITH') {
  const c = cv(384, 128), g = c.getContext('2d'); g.fillStyle = '#e1a62a'; g.fillRect(0, 0, 384, 128); g.strokeStyle = '#7a5410'; g.lineWidth = 8; g.strokeRect(4, 4, 376, 120);
  g.fillStyle = '#1a1206'; font(g, 82, 900); g.fillText(name, 192, 68);
  return plate(c, .36, .12, { r: .35 });
}

// ---------------- driver cap (code-built, peak + crown + badge) ----------------
export function driverCap(badge = '7', color = '#1e2430') {
  const grp = new THREE.Group(), m = std(color, .6);
  const crown = C(.33, .3, .2, m, 24); crown.position.y = .1; crown.scale.z = 1.08; grp.add(crown);
  const topc = C(.36, .36, .05, m, 24); topc.position.y = .22; topc.scale.z = 1.08; grp.add(topc);
  const peak = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .03, 24, 1, false, -N / 2 - .9, 1.8), std('#0e1014', .35)); peak.position.set(0, .02, -.18); peak.rotation.x = .25; peak.castShadow = true; grp.add(peak);
  const c = cv(128, 128), g = c.getContext('2d'); g.fillStyle = '#e1a62a'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#1a1206'; font(g, 96, 900); g.fillText(badge, 64, 70);
  const b = plate(c, .1, .1, { r: .3 }); b.position.set(0, .13, -.35); b.rotation.y = N; grp.add(b);
  return grp;
}
