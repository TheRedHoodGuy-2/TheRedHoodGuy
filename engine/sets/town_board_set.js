// TOWN BOARD set pieces (2026-11-30): the big LED search-history board (canvas screen, state-driven),
// folding lawn chairs for the Sunday crowd, and a hand phone. Dusk square on House A's lawn.
import * as THREE from 'three';

// ---------- the LED board: steel posts, dark frame, glowing canvas screen with a clock strip ----------
export function townBoard() {
  const g = new THREE.Group(); g.name = 'townBoard';
  const W = 5.2, H = 3.1, LIFT = 1.15;
  const cv = document.createElement('canvas'); cv.width = 832; cv.height = 512; const c = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const frame = new THREE.Mesh(new THREE.BoxGeometry(W + .3, H + .3, .22), new THREE.MeshStandardMaterial({ color: '#23262b', metalness: .5, roughness: .45 }));
  frame.position.y = LIFT + H / 2; frame.castShadow = true; g.add(frame);
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  scr.position.set(0, LIFT + H / 2, .115); g.add(scr);
  const postM = new THREE.MeshStandardMaterial({ color: '#2e3338', metalness: .6, roughness: .4 });
  for (const sx of [-1, 1]) { const p = new THREE.Mesh(new THREE.BoxGeometry(.24, LIFT + .4, .24), postM); p.position.set(sx * (W / 2 - .5), (LIFT + .4) / 2, -.05); p.castShadow = true; g.add(p); }
  const glow = new THREE.RectAreaLight ? null : null;   // screen light is faked by the emissive-ish basic material + a spot
  const wash = new THREE.SpotLight('#cfe4ff', 6, 30, .9, .5, 1.4); wash.position.set(0, LIFT + H / 2, .3); wash.target.position.set(0, 0, 7); g.add(wash, wash.target);
  const F1 = 'Montserrat, Arial Black, sans-serif';
  const T = (x, y, str, px, col = '#eaf2ff', align = 'center', w = 900) => { c.font = `${w} ${px}px ${F1}`; c.textAlign = align; c.fillStyle = col; c.fillText(str, x, y); };
  const draw = t => {
    c.fillStyle = '#06080f'; c.fillRect(0, 0, 832, 512);
    for (let y = 0; y < 512; y += 4) { c.fillStyle = 'rgba(255,255,255,.015)'; c.fillRect(0, y, 832, 1); }   // faint LED rows
    c.fillStyle = '#101624'; c.fillRect(0, 0, 832, 78);
    T(24, 54, 'TOWN BOARD', 40, '#ffd34d', 'left');
    const clock = t < 19.9 ? '7:59' : '8:00', blink = (t % 1) < .5 ? ':' : ' ';
    T(808, 54, t < 19.0 ? 'SUN 8PM' : clock.replace(':', blink), 40, t < 19.9 ? '#9ef58f' : '#ff5555', 'right');
    const list = (name, lines, col = '#eaf2ff') => { T(416, 140, name, 44, '#ffffff');
      lines.forEach((s, i) => T(416, 215 + i * 62, '⌕  ' + s, 34, col, 'center', 700)); };
    if (t < 5.3) list('DERRICK · 44', ['how to fight a goose', 'do fish get thirsty', 'mayor salary ¿¿¿', 'goose fight REMATCH tips']);
    else if (t < 8.6) { list('TIMMY · 9', []); T(416, 270, 'how to kiss your crush', 52, '#ff9bb8'); T(416, 360, '❤', 72, '#ff5577'); }
    else if (t < 10.9) { list('MRS. PAM', ['how to delete search history', 'how to delete search history']); if (t > 10.3) { c.save(); c.translate(560, 390); c.rotate(-.12); T(0, 0, 'TWICE', 64, '#ff5555'); c.restore(); } }
    else if (t < 14.7) { list('UNCLE JOE', []);
      for (const [x, y, w] of [[180, 230, 470], [230, 292, 380], [160, 354, 520], [260, 416, 330]])
        for (let i = 0; i < w; i += 26) { c.fillStyle = ((i / 26) % 2 ? '#9aa3b0' : '#c6cdd6'); c.fillRect(x + i, y - 30, 24, 38); }   // pixel-mosaic censor
      T(416, 480, 'CENSORED BY THE MAYOR', 36, '#ff5555'); }
    else if (t < 19.0) { T(416, 250, 'SEE YOU SUNDAY', 58, '#9ef58f'); T(416, 340, '8 PM SHARP', 44, '#eaf2ff'); }
    else if (t < 20.3) { T(416, 300, t < 19.9 ? '7:59' : '8:00', 150, t < 19.9 ? '#ffd34d' : '#ff5555'); }
    else if (t < 23.9) { T(416, 150, 'RED HOOD GUY', 54, '#ff5555');
      const pct = t < 21.36 ? 0 : t < 21.72 ? 60 : t < 22.1 ? 80 : 99;
      T(416, 250, 'LAST VIDEO · WATCHED ' + pct + '%', 36);
      c.fillStyle = '#1a2233'; c.fillRect(116, 290, 600, 44); c.fillStyle = '#ff5555'; c.fillRect(116, 290, 600 * pct / 100, 44);
      if (t > 22.5) { c.save(); c.translate(416, 420); c.rotate(-.08); T(0, 0, 'NOT SUBSCRIBED', 54, '#ff5555'); c.restore(); } }
    else { T(416, 220, 'NEXT SUNDAY:', 54, '#eaf2ff'); const k = 1 + Math.sin(t * 3) * .06; c.save(); c.translate(416, 370); c.scale(k, k); T(0, 0, '? ? ?', 110, '#ffd34d'); c.restore(); }
    tex.needsUpdate = true;
  };
  return { root: g, draw, W, H, LIFT };
}

// ---------- a folding lawn chair (aluminium frame + webbed seat), seat .42 high ----------
export function lawnChair({ color = '#2f7d4f' } = {}) {
  const g = new THREE.Group(); g.name = 'lawnChair';
  const al = new THREE.MeshStandardMaterial({ color: '#c9ced4', metalness: .7, roughness: .35 });
  const web = new THREE.MeshStandardMaterial({ color, roughness: .85 });
  const tube = (x1, y1, z1, x2, y2, z2) => { const a = new THREE.Vector3(x1, y1, z1), b = new THREE.Vector3(x2, y2, z2), d = b.clone().sub(a);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, d.length(), 8), al); m.position.copy(a).addScaledVector(d, .5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()); m.castShadow = true; g.add(m); };
  for (const s of [-1, 1]) { const x = s * .26;
    tube(x, 0, .24, x, .42, .2); tube(x, 0, -.2, x, .42, -.16);            // legs (crossed look skipped: simple A-frame)
    tube(x, .42, .24, x, .42, -.18); tube(x, .42, -.18, x, 1.02, -.3);     // seat rail + back rail
    tube(x, .42, .26, x, .62, .34); }                                      // armrest stub
  const seat = new THREE.Mesh(new THREE.BoxGeometry(.5, .035, .44), web); seat.position.set(0, .435, .02); seat.castShadow = true; g.add(seat);
  const back = new THREE.Mesh(new THREE.BoxGeometry(.5, .56, .035), web); back.position.set(0, .74, -.24); back.rotation.x = -.2; back.castShadow = true; g.add(back);
  for (const m of g.children) m.userData.nopad = true;   // never a floor for ground()
  return g;
}

// ---------- a phone for the hand (screen glows until it dies) ----------
export function handPhone() {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(.24, .45, .05), new THREE.MeshStandardMaterial({ color: '#15171c', roughness: .4 }));
  const scrM = new THREE.MeshBasicMaterial({ color: '#bcd7ff', toneMapped: false });
  const scr = new THREE.Mesh(new THREE.PlaneGeometry(.2, .4), scrM); scr.position.z = .027;
  g.add(body, scr); g.traverse(o => { o.userData.nopad = true; });
  return { root: g, setOn: on => { scrM.color.set(on ? '#bcd7ff' : '#05060a'); } };
}
