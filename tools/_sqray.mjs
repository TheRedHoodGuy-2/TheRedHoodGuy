import { openPage, load } from './lib/browser.mjs';
const { browser, page } = await openPage({ width: 160, height: 160 });
await load(page, `film.html?spec=${encodeURIComponent(JSON.stringify({ scene: 'nut_ban_x', w: 160, h: 160 }))}`);
const r = await page.evaluate(() => {
  const { S, THREE } = window.__dbg; window.renderFrame(7.4);
  const scene = S.dbg.scene; let g = null;
  scene.traverse(o => { if (!g && o.isGroup && o.children.length === 1 && Math.abs(o.position.z + 243.85) < .6 && Math.abs(o.position.x - 3441.5) < 2) g = o; });
  if (!g) return 'group not found';
  const m = g.children[0]; m.updateMatrixWorld(true);
  const out = { gpos: g.position.toArray().map(v => +v.toFixed(2)), eyes: [] };
  m.traverse(o => { if (o.isMesh && o.geometry.type === 'SphereGeometry') out.eyes.push(o.position.toArray().map(v => +v.toFixed(3))); });
  for (const sd of [-1, 1]) {
    const o3 = m.localToWorld(new THREE.Vector3(.24, .30, sd * .6));
    const tgt = m.localToWorld(new THREE.Vector3(.24, .28, 0));
    const rc = new THREE.Raycaster(o3, tgt.clone().sub(o3).normalize());
    const hits = rc.intersectObject(m, true).slice(0, 3).map(h => ({ d: +h.distance.toFixed(3), n: h.object.geometry.type, p: m.worldToLocal(h.point.clone()).toArray().map(v => +v.toFixed(3)) }));
    out['ray' + sd] = hits;
  }
  return out;
});
console.log(JSON.stringify(r)); await browser.close();
