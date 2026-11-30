import { openPage, load } from './lib/browser.mjs';
const { browser, page } = await openPage({ width: 160, height: 160 });
await load(page, `film.html?spec=${encodeURIComponent(JSON.stringify({ scene: 'nut_ban_x', w: 160, h: 160 }))}`);
const r = await page.evaluate(() => {
  const { S, THREE } = window.__dbg; window.renderFrame(7.4);
  const scene = S.dbg.scene; let g = null;
  scene.traverse(o => { if (!g && o.isGroup && o.children.length === 1 && Math.abs(o.position.z + 243.85) < .6 && Math.abs(o.position.x - 3441.5) < 2) g = o; });
  const m = g.children[0]; m.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(m.matrixWorld).invert();
  const out = [];
  m.traverse(o => { if (o.isMesh && !o.userData.shell && o.parent === m || (o.isMesh && o.geometry && o.geometry.type !== 'SphereGeometry' && out.length < 12 && !o.__counted)) {
    if (o.__counted) return; o.__counted = 1;
    const b = new THREE.Box3().setFromObject(o); // world
    const lmin = b.min.clone().applyMatrix4(inv), lmax = b.max.clone().applyMatrix4(inv);
    out.push({ name: o.name || o.geometry.type, min: lmin.toArray().map(v => +v.toFixed(2)), max: lmax.toArray().map(v => +v.toFixed(2)) }); } });
  return out.slice(0, 12);
});
console.log(JSON.stringify(r, null, 1)); await browser.close();
