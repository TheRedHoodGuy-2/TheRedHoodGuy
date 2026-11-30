import { openPage, load } from './lib/browser.mjs';
const { browser, page } = await openPage({ width: 160, height: 160 });
await load(page, `film.html?spec=${encodeURIComponent(JSON.stringify({ scene: 'nut_ban', w: 160, h: 160 }))}`);
const r = await page.evaluate(() => {
  const { scene, THREE } = window.__dbg; const hits = [];
  scene.updateMatrixWorld(true);
  scene.traverse(o => { if (!o.isMesh) return; const b = new THREE.Box3().setFromObject(o); const c = b.getCenter(new THREE.Vector3()), s = b.getSize(new THREE.Vector3());
    if (c.x > 3274 && c.x < 3283 && c.z > -242 && c.z < -230 && s.x < .6 && s.z < .6 && s.y > 1.2) hits.push({ n: o.name || o.parent?.name || '?', c: [c.x, c.y, c.z].map(v => +v.toFixed(2)), s: [s.x, s.y, s.z].map(v => +v.toFixed(2)) }); });
  return hits;
});
console.log(JSON.stringify(r)); await browser.close();
