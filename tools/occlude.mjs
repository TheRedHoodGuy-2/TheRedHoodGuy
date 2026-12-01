// node tools/occlude.mjs '<spec json>' [t0] [t1]  -> lists shots whose subject is blocked / off-frame / too small (no images)
// For each SH row with an actor `who`: at 15% / 50% / 85% of the shot, raycast camera -> subject head; report the first visible
// mesh in the way (not part of the subject), plus subject off-screen or head under 3% of frame height.
import { openPage, load } from './lib/browser.mjs';
const spec = JSON.parse(process.argv[2]), T0 = +(process.argv[3] || 0), T1 = +(process.argv[4] || 1e9);
const { browser, page } = await openPage({ width: 90, height: 160 });
await load(page, `film.html?spec=${encodeURIComponent(JSON.stringify(spec))}`);
const res = await page.evaluate(([T0, T1, LIST]) => { globalThis.LIST = LIST;
  const { S, THREE } = window.__dbg, D = S.dbg, out = [], rc = new THREE.Raycaster();
  const vis = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const inside = (o, root) => { for (; o; o = o.parent) if (o === root) return true; return false; };
  if (globalThis.LIST) out.push(...D.SH.map((s, i) => `${i} ${s.t.toFixed(1)}+${s.dur.toFixed(1)} ${s.id} [${s.who}]`));
  D.SH.forEach((s, i) => {
    const a = D.A[s.who]; if (!a || s.t + s.dur < T0 || s.t > T1) return;
    const notes = [];
    for (const f of [.15, .5, .85]) {
      const t = s.t + s.dur * f; S.update(t); S.rig?.apply(S.camera, t); D.scene.updateMatrixWorld(true);
      const cam = S.camera, head = a.a.rig.parts.head.getWorldPosition(new THREE.Vector3());
      if (!a.a.root.visible) { notes.push(`${f}:hidden`); continue; }
      const p = head.clone().project(cam);
      if (p.z > 1 || Math.abs(p.x) > 1.05 || Math.abs(p.y) > 1.05) { notes.push(`${f}:offscreen(${p.x.toFixed(2)},${p.y.toFixed(2)})`); continue; }
      const top = head.clone().add(new THREE.Vector3(0, .3, 0)).project(cam), size = Math.abs(top.y - p.y) / 2;
      if (size < .03) notes.push(`${f}:tiny(${(size * 100).toFixed(1)}%)`);
      const dir = head.clone().sub(cam.position), dist = dir.length(); rc.set(cam.position, dir.normalize()); rc.near = .05; rc.far = dist - .25; rc.near = .05;
      const hit = rc.intersectObject(D.scene, true).find(h => vis(h.object) && h.object.isMesh && !inside(h.object, a.a.root) && (h.object.material?.opacity ?? 1) > .3 && !h.object.material?.colorWrite === false);
      const self = rc.intersectObject(a.a.root, true).find(h => vis(h.object) && h.object.isMesh && !inside(h.object, a.a.rig.parts.head) && h.distance < dist - .3);
      if (self) notes.push(`${f}:self-block@${self.distance.toFixed(2)}`);
      if (dist < .55) notes.push(`${f}:cam-too-close(${dist.toFixed(2)})`);
      if (hit) { let n = hit.object; let nm = n.name; while (!nm && n.parent) { n = n.parent; nm = n.name; } notes.push(`${f}:blocked@${hit.distance.toFixed(2)}/${dist.toFixed(2)} by ${nm || hit.object.type}`); }
    }
    if (notes.length) out.push(`${i} ${s.t.toFixed(1)}s "${s.id}" [${s.who}] ${notes.join(' | ')}`);
  });
  return out;
}, [T0, T1, !!process.env.LIST]);
console.log(res.join('\n') || 'OCCLUDE PASS'); await browser.close();
