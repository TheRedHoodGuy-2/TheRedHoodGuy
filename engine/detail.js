// MATERIAL DETAIL (EXPERIMENT, Xavier 2026-12-01): hair strand lines + fabric weave on pulled assets.
// Shapes and base textures stay exactly as pulled; this only ADDS micro relief and better light response.
// OPTIONAL everywhere: nothing in the production path calls this unless a scene asks for it.
//   hairDetail(mesh, { amt })        - strand relief derived from the hair map's own painted strands + soft sheen
//   garmentDetail(mesh, { weave })   - woven cloth relief + fold relief from the garment's own map
//   bodyDetail(api, { amt })         - fold/seam relief on the painted 2D clothing of an R6 atlas (skin masked out)
import * as THREE from 'three';

// gray high-pass of an image's luminance: the fine detail (strands, folds, seams) centred on mid-gray.
// This self-aligns with whatever the artist painted, so strand lines follow the real strands on any UV layout.
function highpass(img, { blur = 2, gain = 2.2, w = img.width, h = img.height } = {}) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  x.filter = `blur(${blur}px)`; x.drawImage(img, 0, 0, w, h);
  const lo = x.getImageData(0, 0, w, h).data;
  x.filter = 'none'; x.clearRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    const l = .3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2], lb = .3 * lo[i] + .59 * lo[i + 1] + .11 * lo[i + 2];
    const v = Math.max(0, Math.min(255, 128 + (l - lb) * gain));
    a[i] = a[i + 1] = a[i + 2] = v; a[i + 3] = 255;
  }
  x.putImageData(d, 0, 0); return cv;
}

function lumaMap(img, { lo = .35, hi = .9, invert = true, w = img.width, h = img.height } = {}) {   // roughness from luminance: lit strands shinier
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  x.drawImage(img, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) {
    let l = (.3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2]) / 255; if (invert) l = 1 - l;
    const v = Math.round((lo + (hi - lo) * l) * 255); a[i] = a[i + 1] = a[i + 2] = v; a[i + 3] = 255;
  }
  x.putImageData(d, 0, 0); return cv;
}

// height canvas -> tangent normal map canvas (sobel). GLTF has no bump maps, so every relief ships as a normal map.
function toNormal(hcv, strength = 1.6) {
  const w = hcv.width, h = hcv.height, src = hcv.getContext('2d').getImageData(0, 0, w, h).data;
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  const out = x.createImageData(w, h), o = out.data, H = (i, j) => src[(((j + h) % h) * w + ((i + w) % w)) * 4] / 255;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const dx = (H(i + 1, j) - H(i - 1, j)) * strength, dy = (H(i, j + 1) - H(i, j - 1)) * strength;
    const inv = 1 / Math.hypot(dx, dy, 1), k = (j * w + i) * 4;
    o[k] = (-dx * inv * .5 + .5) * 255; o[k + 1] = (dy * inv * .5 + .5) * 255; o[k + 2] = (inv * .5 + .5) * 255; o[k + 3] = 255;
  }
  x.putImageData(out, 0, 0); return cv;
}

// unsharp mask: img + (img - blur) * amt, per channel. Returns a new sRGB canvas texture.
export function sharpenMap(map, { amt = .85, blur = 1.5 } = {}) {
  const img = map.image; if (!img) return map;
  const w = img.width, h = img.height, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d');
  x.filter = `blur(${blur}px)`; x.drawImage(img, 0, 0, w, h); const lo = x.getImageData(0, 0, w, h).data;
  x.filter = 'none'; x.clearRect(0, 0, w, h); x.drawImage(img, 0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), a = d.data;
  for (let i = 0; i < a.length; i += 4) for (let c = 0; c < 3; c++) a[i + c] = Math.max(0, Math.min(255, a[i + c] + (a[i + c] - lo[i + c]) * amt));
  x.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(cv); t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

const ct = (cv, like) => { const t = new THREE.CanvasTexture(cv); if (like) { t.flipY = like.flipY; t.wrapS = like.wrapS; t.wrapT = like.wrapT; } t.anisotropy = 8; return t; };

// tiling weave tiles (256px): plain weave, knit chevrons, denim twill. Gray bump tiles.
export function weaveTile(kind = 'plain') {
  const n = 256, cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d');
  const d = x.createImageData(n, n), a = d.data, N = Math.PI * 2;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const u = i / n, v = j / n; let h = .5;
    if (kind === 'plain') { const T = 24; h = .5 + .25 * Math.sin(u * T * N) * Math.sin(v * T * N) + .12 * Math.sin((u + v) * T * N * .5); }
    if (kind === 'twill') { const T = 30; h = .5 + .3 * Math.sin((u * 2 + v) * T * N * .5) + .08 * Math.sin(v * T * N * 2); }
    if (kind === 'knit') { const T = 14; const p = (u * T) % 1, r = Math.floor(v * T), off = r % 2 ? .5 : 0, q = ((u * T + off) % 1) - .5; h = .5 + .3 * Math.cos(Math.min(1, Math.abs(q) * 2 + Math.abs(((v * T) % 1) - .5)) * Math.PI); }
    const k = (j * n + i) * 4, vv = Math.max(0, Math.min(255, h * 255)); a[k] = a[k + 1] = a[k + 2] = vv; a[k + 3] = 255;
  }
  x.putImageData(d, 0, 0); return cv;
}

// compose a garment bump: its own folds (high-pass) + a weave tile repeated over the UV space
function clothBump(img, kind, { tiles = 7, weaveAmt = .65, foldGain = 2.2 } = {}) {
  const hp = highpass(img, { gain: foldGain }), w = hp.width, h = hp.height, x = hp.getContext('2d');
  const tile = weaveTile(kind); x.globalAlpha = weaveAmt; x.globalCompositeOperation = 'overlay';
  for (let j = 0; j < tiles; j++) for (let i = 0; i < tiles; i++) x.drawImage(tile, i * w / tiles, j * h / tiles, w / tiles, h / tiles);
  x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; return hp;
}

// HAIR: strand relief from the map itself, roughness follows the strands, soft clearcoat sheen.
export function hairDetail(mesh, { amt = 1 } = {}) {
  mesh.traverse?.(o => { if (o !== mesh && o.isMesh) hairDetail(o, { amt }); });
  if (!mesh.isMesh) return; const m = mesh.material; if (!m?.map?.image) return;
  const img = m.map.image;
  const nm = new THREE.MeshPhysicalMaterial({
    map: sharpenMap(m.map), color: m.color?.clone?.() || 0xffffff, side: m.side,
    normalMap: ct(toNormal(highpass(img, { gain: 2.6 }), 2.0), m.map), normalScale: new THREE.Vector2(1.1 * amt, 1.1 * amt),
    roughnessMap: ct(lumaMap(img, { lo: .34, hi: .82 }), m.map), roughness: 1,
    clearcoat: .18 * amt, clearcoatRoughness: .55, metalness: 0,
    transparent: m.transparent, alphaTest: m.alphaTest, depthWrite: m.depthWrite,
  });
  mesh.material = nm; return nm;
}

// 3D GARMENTS (hoodie, jackets...): woven cloth + fold relief; cloth is rougher than plastic.
export function garmentDetail(mesh, { kind = 'plain', amt = 1, tiles = 7 } = {}) {
  mesh.traverse?.(o => { if (o !== mesh && o.isMesh) garmentDetail(o, { kind, amt, tiles }); });
  if (!mesh.isMesh) return; const m = mesh.material; if (!m?.map?.image) return;
  const img = m.map.image;
  m.map = sharpenMap(m.map); m.normalMap = ct(toNormal(clothBump(img, kind, { tiles }), 2.0), m.map); m.normalScale = new THREE.Vector2(1.0 * amt, 1.0 * amt);
  m.roughness = .92; m.metalness = 0; m.needsUpdate = true; return m;
}

// R6 BODY ATLAS: relief on the painted clothes (folds, seams, pockets); skin pixels stay smooth.
export function bodyDetail(api, { amt = 1, kind = 'plain' } = {}) {
  const map = api.bodyMat?.map; if (!map?.image) return;
  const img = map.image, bump = clothBump(img, kind, { tiles: 10, weaveAmt: .4, foldGain: 2.0 });
  // mask skin: where the atlas is close to the skin colour, flatten the bump to mid-gray
  const sc = new THREE.Color(api.spec?.skin || '#f0c09e'), S = [sc.r, sc.g, sc.b].map(v => Math.round(Math.pow(v, 1 / 2.2) * 255));
  const w = bump.width, h = bump.height, x = bump.getContext('2d');
  const src = document.createElement('canvas'); src.width = w; src.height = h; const sx = src.getContext('2d'); sx.drawImage(img, 0, 0, w, h);
  const cd = sx.getImageData(0, 0, w, h).data, bd = x.getImageData(0, 0, w, h), b = bd.data;
  for (let i = 0; i < b.length; i += 4) {
    const dr = cd[i] - S[0], dg = cd[i + 1] - S[1], db = cd[i + 2] - S[2];
    if (dr * dr + dg * dg + db * db < 2400) { b[i] = b[i + 1] = b[i + 2] = 128; }
  }
  x.putImageData(bd, 0, 0);
  api.bodyMat.map = sharpenMap(map, { amt: .7 }); api.bodyMat.normalMap = ct(toNormal(bump, 1.8), map); api.bodyMat.normalScale = new THREE.Vector2(.85 * amt, .85 * amt); api.bodyMat.needsUpdate = true;
}

// one call for a whole actor: hair + accessories get hairDetail/garmentDetail by meta, body atlas gets bodyDetail
export function actorDetail(api, o = {}) {
  bodyDetail(api, o);
  for (const acc of api.accessories || []) {
    const hairish = /hair/i.test(acc.meta?.name || '') || acc.meta?.hair || (api.spec.hair || []).includes(acc.id);
    if (hairish) hairDetail(acc.handle, o); else garmentDetail(acc.handle, o);
  }
}
