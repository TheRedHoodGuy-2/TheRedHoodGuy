// HAIR + MATERIAL LINEUP (experiment, 2026-12-01). Not a video scene: builds rows of hairs, garments and full
// characters, each twice (ORIG left, DETAIL right), and registers window.EXPORT_GLB for tools/export_glb.mjs.
// Rows (x = along the row, z = rows going back):   z 0: male hairs | z -3: female hairs | z -6: garments | z -10: characters
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { makeActor } from '../engine/cast.js';
import { STUD } from '../engine/r6.js';
import { hairDetail, garmentDetail, actorDetail } from '../engine/detail.js';

const MALE = ['7067588586', '376548738', '6323887109', '7222634196', '11506610371', '6823409166', '16102939941', '5920359974', '5163638577', '134241734496562', '117086356051576', '15913837'];
const FEM = ['7061583264', '7668491285', '6346367086', '12931221901', '13884716114', '12727863138', '6376832169', '16291393461', '9605313021', '10083976194', '122988594975561', '104164430679537'];
const GARMENTS = [['91631221833009', 'knit', 'hoodie red', '#c3222c'], ['17803581539', 'twill', 'jeans', null], ['122234930607561', 'plain', 'jacket black', null]];
const CHARS = ['boy', 'mia', 'teacher', 'mailman'];

export async function build({ scene, renderer, opts = {} }) {
  const root = new THREE.Group(); root.name = 'lineup'; scene.add(root);
  const url = p => new URL('../' + p, import.meta.url).href;
  const loader = new GLTFLoader();

  const headBox = () => new THREE.Mesh(new THREE.BoxGeometry(1.2 * STUD, 1.2 * STUD, 1.2 * STUD),
    new THREE.MeshStandardMaterial({ color: '#cfc6b8', roughness: .9 }));

  // mount one accessory on a stand-in head, same attachment math as r6.js wear()
  async function hairOn(id) {
    const g = new THREE.Group(); const head = headBox(); head.name = 'head'; g.add(head);
    const studs = new THREE.Group(); studs.scale.setScalar(STUD); g.add(studs);
    const meta = await (await fetch(url(`assets/roblox/${id}/meta.json`))).json();
    for (const p of meta.parts) {
      const gltf = await loader.loadAsync(url(`assets/roblox/${id}/${p.file}`)); const handle = new THREE.Group(); handle.add(gltf.scene);
      gltf.scene.traverse(o => { if (o.isMesh && String(p.meshVersion || '').startsWith('7')) o.geometry.computeVertexNormals(); });
      gltf.scene.traverse(o => { if (o.isMesh) { const m = o.material; o.material = new THREE.MeshStandardMaterial({ map: m.map || null, color: m.map ? 0xffffff : new THREE.Color(...(p.color || [163, 162, 165]).map(v => v / 255)), roughness: .7, side: THREE.DoubleSide }); if (o.material.map) o.material.map.colorSpace = THREE.SRGBColorSpace; } });
      const a = (p.attachments || []).find(q => q.name === 'HairAttachment' || q.name === 'HatAttachment');
      if (a) { const r = a.rot || [1, 0, 0, 0, 1, 0, 0, 0, 1], A = new THREE.Matrix4().set(r[0], r[1], r[2], a.pos[0], r[3], r[4], r[5], a.pos[1], r[6], r[7], r[8], a.pos[2], 0, 0, 0, 1);
        handle.applyMatrix4(new THREE.Matrix4().makeTranslation(0, .6, 0).multiply(A.invert())); }
      else handle.position.y = .6;
      studs.add(handle);
    }
    return g;
  }

  function tintMap(map, tint) {   // same gray-lift recolour as r6 wear(): detail kept, hue replaced
    const im = map.image, cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height; const x = cv.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, cv.width, cv.height), a = d.data, tc = new THREE.Color(tint), T = [tc.r, tc.g, tc.b].map(v => Math.round(Math.pow(v, 1 / 2.2) * 255));
    for (let i = 0; i < a.length; i += 4) { const l = (.3 * a[i] + .59 * a[i + 1] + .11 * a[i + 2]) / 255, k = .55 + .45 * l; a[i] = T[0] * k; a[i + 1] = T[1] * k; a[i + 2] = T[2] * k; }
    x.putImageData(d, 0, 0); const t2 = new THREE.CanvasTexture(cv); t2.flipY = map.flipY; t2.wrapS = map.wrapS; t2.wrapT = map.wrapT; t2.colorSpace = THREE.SRGBColorSpace; return t2;
  }
  async function garmentAlone(id, tint) {   // a garment floating alone
    const g = new THREE.Group(); const meta = await (await fetch(url(`assets/roblox/${id}/meta.json`))).json();
    for (const p of meta.parts) {
      const gltf = await loader.loadAsync(url(`assets/roblox/${id}/${p.file}`)); const handle = new THREE.Group(); handle.add(gltf.scene);
      gltf.scene.traverse(o => { if (o.isMesh && String(p.meshVersion || '').startsWith('7')) o.geometry.computeVertexNormals(); });
      gltf.scene.traverse(o => { if (o.isMesh) { const m = o.material; let map = m.map || null; if (tint && map?.image) map = tintMap(map, tint); o.material = new THREE.MeshStandardMaterial({ map, color: map ? 0xffffff : 0xa3a2a5, roughness: .7, side: THREE.DoubleSide }); if (o.material.map) o.material.map.colorSpace = THREE.SRGBColorSpace; } });
      handle.scale.setScalar(STUD); g.add(handle);
    }
    return g;
  }

  const label = (g, name) => { g.name = name; g.traverse(o => { if (!o.name) o.name = name; }); return g; };
  const GAP = 2.0, PAIR = .9;

  for (const [row, ids, z] of [['hairM', MALE, 0], ['hairF', FEM, -4]]) {
    for (let i = 0; i < ids.length; i++) {
      const a = label(await hairOn(ids[i]), `${row} ${ids[i]} ORIG`); a.position.set(i * GAP, 1.0, z); root.add(a);
      const b = label(await hairOn(ids[i]), `${row} ${ids[i]} DETAIL`); b.position.set(i * GAP + PAIR, 1.0, z); hairDetail(b); root.add(b);
    }
  }
  for (let i = 0; i < GARMENTS.length; i++) {
    const [id, weave, note, tint] = GARMENTS[i];
    const a = label(await garmentAlone(id, tint), `garment ${note} ORIG`); a.position.set(i * 3.2, 1.0, -9); root.add(a);
    const b = label(await garmentAlone(id, tint), `garment ${note} DETAIL (${weave})`); b.position.set(i * 3.2 + 1.5, 1.0, -9); garmentDetail(b, { kind: weave }); root.add(b);
  }
  for (let i = 0; i < CHARS.length; i++) {
    const a = await makeActor(CHARS[i]); label(a.root, `char ${CHARS[i]} ORIG`); a.root.position.set(i * 3.0, 0, -14); root.add(a.root);
    const b = await makeActor(CHARS[i]); label(b.root, `char ${CHARS[i]} DETAIL`); b.root.position.set(i * 3.0 + 1.2, 0, -14); actorDetail(b, { kind: 'knit' }); root.add(b.root);
  }

  // simple light + camera so stills_at can sanity-check the layout (lights are not exported)
  const sun = new THREE.DirectionalLight('#fff4e0', 2.6); sun.position.set(6, 9, 6); sun.castShadow = true; scene.add(sun);
  scene.add(new THREE.HemisphereLight('#cfe4ff', '#6b655c', 1.1));
  scene.background = new THREE.Color('#202830');
  const V = globalThis.VIEW || opts;
  const cam = new THREE.PerspectiveCamera(V.fov || 40, 9 / 16, .05, 200);
  cam.position.set(...(V.camP || [6, 3.2, 5.5])); cam.lookAt(...(V.camL || [6, .9, -3]));

  window.EXPORT_GLB = async () => {
    const bin = await new GLTFExporter().parseAsync(root, { binary: true, maxTextureSize: 1024 });
    window.__GLB = new Uint8Array(bin); return window.__GLB.length;
  };
  window.GLB_CHUNK = (off, len) => {
    const part = window.__GLB.subarray(off, off + len); let s = '';
    for (let i = 0; i < part.length; i += 0x8000) s += String.fromCharCode.apply(null, part.subarray(i, i + 0x8000));
    return btoa(s);
  };
  return { camera: cam, sun, post: {}, update: () => false };
}
