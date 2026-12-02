// node tools/subjcheck.mjs <scene>  — for every shot: is the subject inside the frame, and unblocked?
// Samples start/mid/end of each shot. For subj-actor shots: head -> NDC (must be inside with margin) and a ray
// cam->head whose first hit must belong to the subject (or be within .25m of the head). Explicit-cam rows ('pt')
// get the occlusion test against their look target instead. Prints FAIL rows; silent rows are fine.
import { openPage, load } from './lib/browser.mjs';
const scene = process.argv[2];
const { browser, page } = await openPage({ width: 90, height: 160 });
await load(page, `film.html?spec=${encodeURIComponent(JSON.stringify({ scene, w: 90, h: 160, lq: 1, probe: false }))}`);
const out = await page.evaluate(async () => {
  const T = window.__THREE, S = window.__S, D = S.dbg, rc = new T.Raycaster(), rows = [];
  const BV = await import('http://local/node_modules/three-mesh-bvh/build/index.module.js'); T.Mesh.prototype.raycast = BV.acceleratedRaycast; rc.firstHitOnly = true;
  let root = D.town; while (root.parent) root = root.parent;
  for (const sh of D.SH) {
    for (const u of [.12, .5, .88]) {
      const t = sh.t0 + (sh.t1 - sh.t0) * u; S.update(t); root.updateMatrixWorld(true);
      const cam = S.camera; cam.updateMatrixWorld(true);
      let tgt, who = null, label;
      if (sh.subj !== 'pt') { const a = D.C[sh.subj]; label = sh.subj;
        if (!a.root.visible) { rows.push([sh.t0.toFixed(2), t.toFixed(2), label, 'SUBJECT HIDDEN']); continue; }
        who = a; tgt = new T.Vector3(); a.parts.head.getWorldPosition(tgt); }
      else { label = 'pt'; const AN = sh.place === 'bus' ? D.B.G : null; const l1 = sh.cam[1][1]; tgt = AN ? AN.localToWorld(new T.Vector3(...l1)) : (() => { const P = { s13: D.town }; let g = D.town; for (const c of root.children) if (c.name === sh.place) g = c; return g.localToWorld(new T.Vector3(...l1)); })(); }
      const ndc = tgt.clone().project(cam);
      if (who && (Math.abs(ndc.x) > .85 || Math.abs(ndc.y) > .85 || ndc.z > 1)) { rows.push([sh.t0.toFixed(2), t.toFixed(2), label, `OUT OF FRAME ndc ${ndc.x.toFixed(2)},${ndc.y.toFixed(2)}`]); continue; }
      const dir = tgt.clone().sub(cam.position), dist = dir.length(); rc.set(cam.position, dir.normalize()); rc.far = dist - .22;
      const subjMeshes = new Set(); if (who) who.root.traverse(m => m.isMesh && subjMeshes.add(m));
      const camsWindow = [];
      const hits = rc.intersectObjects([root], true).filter(h => { const m = h.object; if (subjMeshes.has(m)) return false; if (!m.visible) return false; let p = m; for (; p; p = p.parent) if (!p.visible) return false; const mt = m.material; if (mt && (mt.transparent && mt.opacity < .9)) return false; return true; });
      if (hits.length) { const h = hits[0]; let nm = h.object.name || ''; let p = h.object; while (!nm && p.parent) { p = p.parent; nm = p.name || ''; }
        for (const [n, a] of Object.entries(D.C)) { let q = h.object, inA = false; for (; q; q = q.parent) if (q === a.root) inA = true; if (inA) nm = 'ACTOR ' + n; }
        rows.push([sh.t0.toFixed(2), t.toFixed(2), label, `BLOCKED by ${nm || h.object.type} at ${(h.distance / dist * 100).toFixed(0)}%`]); }
    }
  }
  return rows;
});
await browser.close();
const agg = new Map();
for (const [t0, t, label, msg] of out) { const k = t0 + ' ' + label + ' ' + msg.split(' at ')[0]; if (!agg.has(k)) agg.set(k, []); agg.get(k).push(t); }
for (const [k, ts] of agg) console.log(k, ' @', ts.join(','));
console.log(agg.size ? `SUBJCHECK FAIL: ${agg.size} rows` : 'SUBJCHECK PASS');
