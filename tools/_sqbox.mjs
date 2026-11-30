import { openPage, load } from './lib/browser.mjs';
const { browser, page } = await openPage({ width: 160, height: 160 });
await load(page, `film.html?spec=${encodeURIComponent(JSON.stringify({ scene: 'nut_ban_x', w: 160, h: 160 }))}`);
const r = await page.evaluate(() => {
  const { S, THREE } = window.__dbg; window.renderFrame(7.4);
  let sq = null; S.dbg.scene.traverse(o => { if (!sq && o.isGroup && o.children.length === 1 && Math.abs(o.position.x - 3441.8) < 1.5 && Math.abs(o.position.z + 243.85) < 1) sq = o; });
  if (!sq) return 'not found';
  const inner = sq.children[0];
  const b = new THREE.Box3().setFromObject(inner), c = b.getCenter(new THREE.Vector3()), sz = b.getSize(new THREE.Vector3());
  sq.worldToLocal(c);
  return { localCenter: c.toArray().map(v => +v.toFixed(3)), size: sz.toArray().map(v => +v.toFixed(3)), rot: inner.rotation.y };
});
console.log(JSON.stringify(r)); await browser.close();
