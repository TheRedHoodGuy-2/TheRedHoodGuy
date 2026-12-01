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

// ---------------- exterior skin on the SAME bus group (inside + outside are one object, so it can drive) ----------------
// bus local: floor y 0 (bus sits .55 over the road), front +z, door gap on -x. Returns { lights(on), wheels[] }.
export function busExterior(bus, { name = 'MAPLE RIDGE SCHOOLS', no = '7' } = {}) {
  const { W, L, H, sillY, cab } = bus.userData, winTop = sillY + 1.15 + .08, zF = L / 2;
  const yel = std('#f2b71f', .45, .1), blk = std('#141414', .5), chrome = std('#c9ccd0', .25, .7), tire = std('#151515', .85);
  const g = new THREE.Group(); g.name = 'bus exterior'; bus.add(g);
  const ox = W / 2 + .03, low = sillY + .04 + .12, lowC = (sillY + .04 - .12) / 2;   // skirt stops just under the floor: the wheels show below it (wheel-well read)
  const doorZ0 = zF - cab + .25, dz1 = doorZ0 + 1.25;
  for (const s of [-1, 1]) {
    if (s < 0) { const la = doorZ0 + L / 2, lb = zF - dz1; g.add(B(.04, low, la, yel, s * ox, lowC, -L / 2 + la / 2)); g.add(B(.04, low, lb, yel, s * ox, lowC, zF - lb / 2)); }
    else g.add(B(.04, low, L, yel, s * ox, lowC, 0));
    g.add(B(.04, H + .1 - winTop, L, yel, s * ox, (H + .1 + winTop) / 2, 0));                      // band above the windows
    for (const y of [.05, .5, sillY - .1]) g.add(B(.07, .07, s < 0 ? L - 1.9 : L, blk, s * (ox + .02), y, s < 0 ? -.95 : 0));   // black rub rails (thick enough, never slivers)
    g.add(B(.07, .1, L, blk, s * (ox + .02), winTop + .02, 0));                                       // trim under the top band
  }
  // side lettering on the top band (both sides), number on the -x side by the door
  const c = cv(2048, 160), x = c.getContext('2d'); x.clearRect(0, 0, 2048, 160); x.fillStyle = '#111'; font(x, 104, 900); x.fillText(name, 1024, 84);
  for (const s of [-1, 1]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(L * .7, .5), new THREE.MeshStandardMaterial({ map: tex(c), transparent: true, roughness: .5 })); m.position.set(s * (ox + .025), (H + winTop) / 2 + .05, 0); m.rotation.y = s * N / 2; g.add(m); }
  // roof
  g.add(B(W + .1, .14, L + .05, std('#f4f0e2', .5), 0, H + .12, 0));
  // rear: lower + upper panels around the rear window, tail lights
  g.add(B(W + .06, low, .05, yel, 0, lowC, -L / 2 - .03)); g.add(B(W + .06, H + .1 - winTop, .05, yel, 0, (H + .1 + winTop) / 2, -L / 2 - .03));
  for (const s of [-1, 1]) { g.add(B((W - 1.0) / 2, 1.2, .05, yel, s * (W / 4 + .27), sillY + .6, -L / 2 - .03)); const tl = B(.3, .3, .06, new THREE.MeshStandardMaterial({ color: '#c01010', emissive: '#ff2020', emissiveIntensity: 0 }), s * (W / 2 - .4), .6, -L / 2 - .07); tl.name = 'tail'; g.add(tl); }
  const sb = cv(1024, 160), sx = sb.getContext('2d'); sx.fillStyle = '#f2b71f'; sx.fillRect(0, 0, 1024, 160); sx.fillStyle = '#111'; font(sx, 120, 900); sx.fillText('SCHOOL BUS', 512, 86);
  const rearTxt = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .4), new THREE.MeshStandardMaterial({ map: tex(sb), roughness: .5 })); rearTxt.position.set(0, H - .2, -L / 2 - .06); rearTxt.rotation.y = N; g.add(rearTxt);
  // front: header with SCHOOL BUS, hood, grille, headlights, bumper
  const frontTxt = new THREE.Mesh(new THREE.PlaneGeometry(2.6, .4), new THREE.MeshStandardMaterial({ map: tex(sb), roughness: .5 })); frontTxt.position.set(0, H - .2, zF + .01); g.add(frontTxt);
  g.add(B(W - .7, 1.3, 1.7, yel, 0, .15, zF + .85));                                                   // hood
  g.add(B(W - .9, .7, .06, blk, 0, .1, zF + 1.71));                                                   // grille
  for (let i = 0; i < 6; i++) g.add(B(W - 1.0, .05, .07, chrome, 0, -.15 + i * .1, zF + 1.74));
  const heads = []; for (const s of [-1, 1]) { const hl = C(.17, .17, .08, new THREE.MeshStandardMaterial({ color: '#f4f2e6', emissive: '#fff4d6', emissiveIntensity: 0 }), 20); hl.rotation.x = N / 2; hl.position.set(s * (W / 2 - .75), .5, zF + 1.72); g.add(hl); heads.push(hl); }
  g.add(B(W + .1, .25, .2, blk, 0, -.35, zF + 1.82));                                                  // bumper
  g.add(B(W + .1, .25, .2, blk, 0, -.35, -L / 2 - .12));
  // chassis + wheels
  g.add(B(W - .4, .4, L - .6, blk, 0, -.3, 0));
  const wheels = [];
  for (const z of [zF + .6, -L / 2 + 3.0]) for (const s of [-1, 1]) { const w = new THREE.Group(); const t = C(.55, .55, .42, tire, 24); t.rotation.z = N / 2; w.add(t); const hub = C(.26, .26, .44, chrome, 16); hub.rotation.z = N / 2; w.add(hub); w.position.set(s * (W / 2 - .3), 0, z); g.add(w); wheels.push(w); }
  // STOP arm folded flat on the -x side, by the driver window
  const oc = cv(256, 256), ox2 = oc.getContext('2d'); ox2.fillStyle = '#c8102e'; ox2.beginPath(); for (let i = 0; i < 8; i++) { const a = i * N / 4 + N / 8; ox2.lineTo(128 + Math.cos(a) * 120, 128 + Math.sin(a) * 120); } ox2.fill(); ox2.fillStyle = '#fff'; font(ox2, 70, 900); ox2.fillText('STOP', 128, 132);
  const arm = new THREE.Mesh(new THREE.PlaneGeometry(.55, .55), new THREE.MeshStandardMaterial({ map: tex(oc), transparent: true, side: THREE.DoubleSide })); arm.position.set(ox + .05, sillY - .1, zF - 1.9); arm.rotation.y = N / 2; g.add(arm);   // US stop arm: driver's side
  const lights = on => { for (const h of heads) h.material.emissiveIntensity = on ? 2.2 : 0; g.traverse(o => { if (o.name === 'tail') o.material.emissiveIntensity = on ? 1.6 : 0; }); };
  return { g, lights, wheels };
}

// STREET-SCALE EXTERIOR BUS (modeler pass v4, 2026-12-01; refs research/refs/school_bus_ext/; C5 defects 1-6 fixed).
// Real type-C proportions, H ~2.98 m. Nose faces +z. Street shots only; interiors use the oversized cutout stage.
export function busExterior2({ name = 'MAPLE RIDGE SCHOOLS', no = '7' } = {}) {
  const g = new THREE.Group(), Y = '#f7b500', BK = '#141414';
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: o.r ?? .5, metalness: o.m ?? .2 });
  const bodyM = M(Y), blackM = M(BK, { r: .55 });
  const glassM = () => { const m = M('#4c5d77', { r: .12, m: .55 }); m.emissive = new THREE.Color('#1d2a40'); m.emissiveIntensity = .35; return m; };
  const W = 2.59, L = 8.6, HOOD = 2.1, winB = 1.8, winT = 2.45, bodyF = L / 2, tail = -L / 2;
  const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); g.add(m); return m; };
  // body: skirt, black trim band behind the windows, band above windows, letterboard, white rounded cap (crown ~2.98)
  box(W, winB - .62, L, bodyM, 0, (winB + .62) / 2, 0);
  box(W - .06, winT - winB + .1, L, blackM, 0, (winB + winT) / 2, 0);
  box(W, 2.76 - winT, L, bodyM, 0, (2.76 + winT) / 2, 0);
  { const roof = new THREE.Mesh(new THREE.CylinderGeometry(W / 2 - .02, W / 2 - .02, L, 24, 1, false, 0, Math.PI), M('#eef0ec', { r: .55, m: .05 }));
    roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.scale.x = .18; roof.position.set(0, 2.76, 0); g.add(roof); }
  // window rhythm: 9 glass panes separated by body-colour posts (the signature read at distance)
  const NW = 9, span = L - 1.0, ww = span / NW;
  for (let i = 0; i < NW; i++) { const z = -span / 2 + ww * (i + .5);
    box(W + .02, winT - winB - .12, ww - .16, glassM(), 0, (winB + winT) / 2, z);
    if (i) box(W - .02, winT - winB + .06, .12, bodyM, 0, (winB + winT) / 2, z - ww / 2); }
  // rub rails (stop short of both faces so they never wrap the rear)
  for (const y of [.82, 1.12, 1.42, 1.74]) box(W + .05, .1, L - .14, blackM, 0, y, 0);
  // REAR: emergency door with two windows, lights, plate, bumper (defect 1)
  box(1.1, 1.62, .06, blackM, 0, 1.7, tail - .02);                                        // door frame
  box(.98, 1.5, .06, bodyM, 0, 1.7, tail - .05);                                          // door leaf
  box(.78, .5, .05, glassM(), 0, 2.12, tail - .1);                                        // upper door glass
  box(.78, .42, .05, glassM(), 0, 1.5, tail - .1);                                        // lower door glass
  box(.1, .03, .5, M('#8e949b', { r: .35, m: .7 }), 0, 1.06, tail - .1);                  // handle bar
  for (const sx of [-1, 1]) box(.62, .5, .05, glassM(), sx * .92, 2.12, tail - .06);      // rear corner windows
  const rtxt = txtMesh('SCHOOL BUS', 1.35, .19); rtxt.position.set(0, 2.62, tail - .01); rtxt.rotation.y = Math.PI; g.add(rtxt);
  const plate = txtMesh(no + '13', .34, .17, '#1c1c1c', '#e8e8e2'); plate.position.set(.0, .82, tail - .12); plate.rotation.y = Math.PI; g.add(plate);
  box(W, .36, .2, blackM, 0, .5, tail - .1);                                              // rear bumper
  // FRONT: cowl with a TALL two-pane windshield (defect 2), lower sloped hood, fenders, grille, bezel headlights (defect 6)
  box(W, 1.2, .5, bodyM, 0, .62 + .6, bodyF + .25);                                       // cowl under the glass
  for (const sx of [-1, 1]) { const p = box((W - .5) / 2 - .05, .78, .06, glassM(), sx * ((W - .5) / 4 + .06), 2.21, bodyF + .16); p.rotation.x = .1; }
  { const dv = box(.08, .8, .07, blackM, 0, 2.21, bodyF + .16); dv.rotation.x = .1; }     // centre divider
  box(W - .14, .3, .55, bodyM, 0, 2.72, bodyF + .22);                                     // cab roof front (carries the text)
  const ftxt = txtMesh('SCHOOL BUS', 1.3, .19); ftxt.position.set(0, 2.72, bodyF + .501); g.add(ftxt);
  { const hood = box(W - .9, .56, HOOD - .5, bodyM, 0, 1.38, bodyF + .5 + (HOOD - .5) / 2); hood.rotation.x = .05;
    const top = box(W - .96, .1, HOOD - .55, bodyM, 0, 1.66, bodyF + .5 + (HOOD - .5) / 2); top.rotation.x = .05; }
  for (const sx of [-1, 1]) box(.44, .9, 1.5, blackM, sx * (W / 2 - .25), .92, bodyF + .85);  // fenders
  { const cv = document.createElement('canvas'); cv.width = 256; cv.height = 128; const x = cv.getContext('2d');
    x.fillStyle = '#23262a'; x.fillRect(0, 0, 256, 128); x.fillStyle = '#b9c0c7'; for (let i = 8; i < 256; i += 18) x.fillRect(i, 8, 7, 112);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    const gr = new THREE.Mesh(new THREE.PlaneGeometry(1.0, .56), new THREE.MeshStandardMaterial({ map: t, roughness: .35, metalness: .5 }));
    gr.position.set(0, 1.18, bodyF + HOOD + .01); g.add(gr); }
  box(W, .4, .22, M('#c7cdd3', { r: .22, m: .85 }), 0, .46, bodyF + HOOD + .05);          // chrome bumper
  const HL = [];
  for (const sx of [-1, 1]) { box(.34, .26, .07, blackM, sx * (W / 2 - .5), 1.02, bodyF + HOOD - .01);  // bezel
    const h = box(.24, .16, .06, M('#ffeec2', { r: .3 }), sx * (W / 2 - .5), 1.02, bodyF + HOOD + .02);
    h.material.emissive = new THREE.Color('#ffeec2'); h.material.emissiveIntensity = .35; HL.push(h); }
  // roof marker lamps: amber front on the cap, red rear
  const lamp = (c, d) => { const m = new THREE.Mesh(new THREE.SphereGeometry(d, 10, 8), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .35, roughness: .35 })); g.add(m); return m; };
  for (const sx of [-.5, -.17, .17, .5]) { lamp('#ff9d00', .06).position.set(sx, 2.92, bodyF + .3); lamp('#c1121f', .06).position.set(sx, 2.92, tail + .05); }
  for (const sx of [-1, 1]) { lamp('#c1121f', .1).position.set(sx * .95, 2.5, tail - .06); lamp('#ff9d00', .08).position.set(sx * (W / 2 - .3), 1.15, tail - .08); }
  // side lettering + number
  for (const sgn of [-1, 1]) { const nm = txtMesh(name, 4.4, .2); nm.position.set(sgn * (W / 2 + .03), 2.6, 0); nm.rotation.y = sgn * Math.PI / 2; g.add(nm);
    const nb = txtMesh(no, .3, .3); nb.position.set(sgn * (W / 2 + .03), 1.55, tail + .5); nb.rotation.y = sgn * Math.PI / 2; g.add(nb); }
  // wheels + arches
  const wheels = [];
  for (const [sx, z] of [[-1, bodyF + .85], [1, bodyF + .85], [-1, tail + 2.0], [1, tail + 2.0]]) {
    const wl = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .3, 20), M('#141518', { r: .92 })); wl.rotation.z = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.19, .19, .32, 12), M('#9aa0a6', { r: .35, m: .7 })); wl.add(hub);
    wl.position.set(sx * (W / 2 - .17), .5, z); g.add(wl); wheels.push(wl);
    if (z < bodyF) box(.1, .5, 1.3, blackM, sx * (W / 2 + .005), .78, z);
  }
  // door (front -x): bi-fold glass with black stiles
  box(.05, 1.75, .92, glassM(), -(W / 2 + .005), 1.62, bodyF - .62);
  for (const y of [1.0, 1.5, 2.0]) box(.06, .07, .92, blackM, -(W / 2 + .01), y, bodyF - .62);
  box(.06, 1.75, .07, blackM, -(W / 2 + .01), 1.62, bodyF - .62);
  // stop arm folded BESIDE THE DRIVER (front, +x side) (defect 3)
  { const arm = new THREE.Group(); const oct = new THREE.Mesh(new THREE.CylinderGeometry(.3, .3, .03, 8), M('#c1121f', { r: .5 })); oct.rotation.x = Math.PI / 2; arm.add(oct);
    const st = txtMesh('STOP', .34, .17, '#ffffff', '#c1121f'); st.position.z = .017; arm.add(st);
    arm.position.set(W / 2 + .16, 1.95, bodyF - .35); g.add(arm); }
  function txtMesh(t, w, h, fg = '#141414', bg = Y) { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.max(64, 1024 * h / w | 0); const x = cv.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = fg; x.font = `900 ${cv.height * .66 | 0}px Arial Black, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, cv.width / 2, cv.height / 2 + 2); const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tx, roughness: .55 })); }
  const lights = on => { for (const h of HL) h.material.emissiveIntensity = on ? 2.6 : .35; };
  g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return { g, lights, wheels, dims: { W, L: L + HOOD, roofY: 2.98 } };
}
