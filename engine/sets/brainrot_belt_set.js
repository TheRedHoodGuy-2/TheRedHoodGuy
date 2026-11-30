// Steal-a-Brainrot parody set pieces (2026-11-30): the red conveyor down Main Street, floating name tags,
// game-style base pads with red lock beams, and cash piles. Built to the real game's look (red belt through the
// middle, bases beside it, 60 s lock) so the parody reads in one second (Xavier 00:58: "something must tell what
// the game is"). All thicknesses >= 3.5 cm (sec 7: no sub-pixel slivers).
import * as THREE from 'three';


// ---------- the belt: red rubber loop with chevrons, metal frame, legs ----------
export function beltRun({ len = 38, width = 1.2, surfY = .74 } = {}) {
  const g = new THREE.Group(); g.name = 'brainrotBelt';
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 32; const cx = cv.getContext('2d');
  cx.fillStyle = '#8f1d1d'; cx.fillRect(0, 0, 128, 32);                       // belt rubber: deep red
  cx.strokeStyle = '#6d1414'; cx.lineWidth = 7;
  for (let x = -32; x < 160; x += 32) { cx.beginPath(); cx.moveTo(x, 34); cx.lineTo(x + 22, -2); cx.stroke(); }   // chevrons
  cx.fillStyle = 'rgba(255,255,255,.05)'; cx.fillRect(0, 0, 128, 4);
  const tex = new THREE.CanvasTexture(cv); tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(len / 1.6, 1);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const beltMat = new THREE.MeshStandardMaterial({ map: tex, roughness: .85 });
  const belt = new THREE.Mesh(new THREE.BoxGeometry(len, .05, width), beltMat); belt.position.y = surfY - .025; belt.receiveShadow = true; g.add(belt);
  const metal = new THREE.MeshStandardMaterial({ color: '#9aa0a8', metalness: .75, roughness: .35 });
  const dark = new THREE.MeshStandardMaterial({ color: '#3c4148', metalness: .6, roughness: .5 });
  for (const s of [-1, 1]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, .14, .09), metal); rail.position.set(0, surfY - .05, s * (width / 2 + .045)); rail.castShadow = true; g.add(rail);
    const skirt = new THREE.Mesh(new THREE.BoxGeometry(len, .34, .05), dark); skirt.position.set(0, surfY - .3, s * (width / 2 + .02)); g.add(skirt);
    for (let x = -len / 2 + 1.1; x < len / 2; x += 2.4) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(.1, surfY - .12, .1), dark); leg.position.set(x, (surfY - .12) / 2, s * (width / 2 - .08)); leg.castShadow = true; g.add(leg);
    }
  }
  const upd = t => { tex.offset.x = -t * .22; };   // the belt crawls; riders in the scene move at the same speed (.22 * 1.6 m/s)
  return { root: g, surfY, speed: .352, update: upd };
}

// ---------- floating tag over a rider: name / rarity line / $rate + price, game style ----------
export function riderTag(name, line2, { color = '#ffffff', w = 512 } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = 192; const c = cv.getContext('2d');
  c.textAlign = 'center';
  c.font = '900 64px Montserrat, Arial Black, sans-serif'; c.lineWidth = 12; c.lineJoin = 'round';
  c.strokeStyle = '#14161c'; c.strokeText(name, w / 2, 72); c.fillStyle = color; c.fillText(name, w / 2, 72);
  c.font = '800 46px Montserrat, Arial Black, sans-serif'; c.lineWidth = 9;
  c.strokeText(line2, w / 2, 140); c.fillStyle = '#9ef58f'; c.fillText(line2, w / 2, 140);
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: true, depthWrite: false }));
  sp.scale.set(1.5, .56, 1); sp.userData.noProbe = true; return sp;
}

// ---------- game-style base pad: concrete slab + 4 posts + red lock beams (visible = locked) ----------
export function basePad({ w = 4.2, d = 3.4 } = {}) {
  const g = new THREE.Group(); g.name = 'basePad';
  const pad = new THREE.Mesh(new THREE.BoxGeometry(w, .08, d), new THREE.MeshStandardMaterial({ color: '#b9bec5', roughness: .9 }));
  pad.position.y = .04; pad.receiveShadow = true; g.add(pad);
  const postM = new THREE.MeshStandardMaterial({ color: '#2e3338', metalness: .6, roughness: .4 });
  const beamM = new THREE.MeshStandardMaterial({ color: '#ff2525', emissive: '#ff1f1f', emissiveIntensity: 2.6, transparent: true, opacity: .85 });
  const beams = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(.16, 2.3, .16), postM); p.position.set(sx * (w / 2 - .1), 1.15, sz * (d / 2 - .1)); p.castShadow = true; p.userData.nopad = true; g.add(p);
  }
  for (let i = 0; i < 4; i++) {
    const y = .5 + i * .5;
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(w - .2, .045, .045), beamM); b1.position.set(0, y, -(d / 2 - .1)); b1.userData.nopad = true; g.add(b1); beams.push(b1);
    const b2 = b1.clone(); b2.position.z = d / 2 - .1; b2.userData.nopad = true; g.add(b2); beams.push(b2);
    const b3 = new THREE.Mesh(new THREE.BoxGeometry(.045, .045, d - .2), beamM); b3.position.set(-(w / 2 - .1), y, 0); b3.userData.nopad = true; g.add(b3); beams.push(b3);
    const b4 = b3.clone(); b4.position.x = w / 2 - .1; b4.userData.nopad = true; g.add(b4); beams.push(b4);
  }
  const setLocked = on => { for (const b of beams) b.visible = on; };
  const pulse = t => { beamM.emissiveIntensity = 2.2 + Math.sin(t * 6) * .5; };
  setLocked(false);
  return { root: g, setLocked, pulse, padY: .08 };
}

// ---------- a mound of cash: stacked banded bills ----------
export function cashPile({ w = 2.2, h = 1.3, seed = 1 } = {}) {
  const g = new THREE.Group(); g.name = 'cashPile';
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 32; const c = cv.getContext('2d');
  c.fillStyle = '#7fae6b'; c.fillRect(0, 0, 64, 32); c.fillStyle = '#5c8f4c'; c.fillRect(2, 2, 60, 28);
  c.fillStyle = '#d8e8c8'; c.beginPath(); c.arc(32, 16, 9, 0, 7); c.fill();
  c.fillStyle = '#c9b45a'; c.fillRect(26, 0, 12, 32);                                 // the band
  const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: tx, roughness: .8 });
  let r = (() => { let s2 = seed; return () => (s2 = (s2 * 16807) % 2147483647) / 2147483647; })();
  const layers = Math.round(h / .13);
  for (let l = 0; l < layers; l++) {
    const lw = w * (1 - l / layers * .8), n = Math.max(1, Math.round(lw / .36));
    for (let i = 0; i < n; i++) for (let j = 0; j < Math.max(1, Math.round(n * .7)); j++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(.34, .125, .17), m);
      b.position.set((i / Math.max(1, n - 1) - .5) * lw + (r() - .5) * .06, .065 + l * .128, (j / Math.max(1, Math.round(n * .7) - 1 || 1) - .5) * lw * .7 + (r() - .5) * .06);
      b.rotation.y = (r() - .5) * .7; b.castShadow = true; g.add(b);
    }
  }
  return g;
}
