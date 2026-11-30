// Shell fur for small creature models (Xavier 2026-11-30: "proper full hair particles on the squirrel").
// furify(root, opts): 1) remaps a patchy base texture into a clean fur-color ramp while KEEPING dark details
// (eyes, nose stay); 2) adds N shell layers extruded along normals with a noise alpha that thins toward the tips,
// which reads as dense fur even on SwiftShader (it is just N extra small draws, no particles).
//   opts: shells (10), len (total fur length, m), repeat (noise tiling), dark/light (coat ramp hex), keepBelow
//   (luminance under this stays original: eyes/nose), skipName (regex of mesh names to leave bare, e.g. eyes).
import * as THREE from 'three';

let _noise = null;
function noiseTex() {
  if (_noise) return _noise;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d'), d = g.createImageData(128, 128);
  for (let i = 0; i < 128 * 128; i++) { const v = Math.random() * 255; d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v; d.data[i * 4 + 3] = 255; }
  g.putImageData(d, 0, 0);
  _noise = new THREE.CanvasTexture(c); _noise.wrapS = _noise.wrapT = THREE.RepeatWrapping;
  return _noise;
}

const _remapped = new Map();
function remapCoat(tex, dark, light, keepBelow) {
  if (!tex || !tex.image) return null;
  const key = tex.uuid + dark + light;
  if (_remapped.has(key)) return _remapped.get(key);
  const im = tex.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
  const g = c.getContext('2d'); g.drawImage(im, 0, 0);
  const D = new THREE.Color(dark), L = new THREE.Color(light);
  const px = g.getImageData(0, 0, c.width, c.height), p = px.data;
  for (let i = 0; i < p.length; i += 4) {
    const lum = (p[i] * .299 + p[i + 1] * .587 + p[i + 2] * .114) / 255;
    if (lum < keepBelow) continue;                       // eyes, nose, dark detail stay as drawn
    const t = (lum - keepBelow) / (1 - keepBelow);       // patchy white/brown -> position on the coat ramp
    p[i] = (D.r + (L.r - D.r) * t) * 255; p[i + 1] = (D.g + (L.g - D.g) * t) * 255; p[i + 2] = (D.b + (L.b - D.b) * t) * 255;
  }
  g.putImageData(px, 0, 0);
  const out = new THREE.CanvasTexture(c);
  out.flipY = tex.flipY; out.wrapS = tex.wrapS; out.wrapT = tex.wrapT; out.colorSpace = tex.colorSpace;
  _remapped.set(key, out); return out;
}

export function furify(root, o = {}) {
  const N = o.shells ?? 10, LEN = o.len ?? .028, rep = o.repeat ?? 6;
  const dark = o.dark ?? '#8a4a26', light = o.light ?? '#e0a873', keep = o.keepBelow ?? .14;
  const skip = o.skipName || /eye|pupil|teeth/i;
  const nz = noiseTex().clone(); nz.repeat.set(rep, rep); nz.needsUpdate = true;
  const targets = [];
  root.traverse(m => { if (m.isMesh && !skip.test(m.name || '')) targets.push(m); });
  for (const m of targets) {
    const coat = remapCoat(m.material.map, dark, light, keep);
    if (coat) { m.material = m.material.clone(); m.material.map = coat; m.material.roughness = .95; m.material.needsUpdate = true; }
    if (!m.geometry.attributes.uv) continue;             // shells need uvs for the noise alpha
    for (let i = 1; i <= N; i++) {
      const u = i / N, l = LEN * u;
      const mat = new THREE.MeshStandardMaterial({
        map: coat || m.material.map, alphaMap: nz, alphaTest: .12 + .8 * u,
        roughness: 1, color: new THREE.Color().lerpColors(new THREE.Color(.9, .88, .86), new THREE.Color(1.3, 1.24, 1.16), u),
      });
      mat.onBeforeCompile = sh => { sh.uniforms.furLen = { value: l };
        sh.vertexShader = 'uniform float furLen;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normal * furLen;'); };
      const shell = new THREE.Mesh(m.geometry, mat);
      shell.castShadow = false; shell.receiveShadow = false; shell.renderOrder = (m.renderOrder || 0) + i;
      m.add(shell);
    }
  }
  return root;
}
