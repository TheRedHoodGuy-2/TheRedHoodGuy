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
      // WHOLE-BODY check (2026-12-01): head, torso, hands, feet each raycast; report how much of the body is hidden
      const P = a.a.rig.parts, pts = [['head', head]];
      for (const [nm, part, off] of [['torso', P.torso, 0], ['handL', P.armL, -.55], ['handR', P.armR, -.55], ['feet', P.legL, -.55]])
        if (part) { const v = part.getWorldPosition(new THREE.Vector3()); v.y += off * (a.a.root.scale?.x || 1); pts.push([nm, v]); }
      const blockedPts = [];
      for (const [nm, pt] of pts) {
        const d2 = pt.clone().sub(cam.position), dd = d2.length(); rc.set(cam.position, d2.normalize()); rc.near = .05; rc.far = dd - .2;
        const hit2 = rc.intersectObject(D.scene, true).find(h => vis(h.object) && h.object.isMesh && !inside(h.object, a.a.root) && (h.object.material?.opacity ?? 1) > .3);
        if (hit2) blockedPts.push(nm);
      }
      // flag only what the shot SIZE promises to show: head/torso always; limbs only on full/wide shots
      const limbsBlocked = blockedPts.filter(n => !['head', 'torso'].includes(n));
      if (blockedPts.includes('head') || blockedPts.includes('torso') || (['wide', 'full'].includes(s.size) && limbsBlocked.length >= 2))
        notes.push(`${f}:body-hidden(${blockedPts.join('+')})`);
      const dir = head.clone().sub(cam.position), dist = dir.length(); rc.set(cam.position, dir.normalize()); rc.near = .05; rc.far = dist - .25;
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
