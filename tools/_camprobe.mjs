import { openPage, load } from './lib/browser.mjs';
const { browser, page } = await openPage({ width: 160, height: 160 });
await load(page, `film.html?spec=${encodeURIComponent(JSON.stringify({ scene: 'nut_ban_x', w: 160, h: 160 }))}`);
const r = await page.evaluate(() => {
  const S = window.__dbg.S, out = [];
  for (const t of [20.3, 21.5, 24.3, 25.0, 25.8, 28.6, 29.2, 36.6, 37.3, 39.4, 41.0]) {
    window.renderFrame(t); const c = S.camera;
    out.push([t, +c.position.x.toFixed(3), +c.position.y.toFixed(3), +c.position.z.toFixed(3)]);
  }
  return out;
});
r.forEach(x => console.log(x.join('  '))); await browser.close();
