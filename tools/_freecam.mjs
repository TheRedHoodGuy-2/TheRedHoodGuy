// node tools/_freecam.mjs <scene> <t> px py pz lx ly lz fov out.jpg  -> one still from a hand-placed camera
import { openPage, load } from './lib/browser.mjs';
import fs from 'fs';
const [sc, t, px, py, pz, lx, ly, lz, fov, out] = process.argv.slice(2);
const { browser, page } = await openPage({ width: 480, height: 480 });
await load(page, `film.html?spec=${encodeURIComponent(JSON.stringify({ scene: sc, w: 480, h: 480 }))}`);
const d = await page.evaluate(([t, p, l, fov]) => {
  const S = window.__dbg.S; window.renderFrame(t);
  const rig = S.rig; S.rig = null;                      // free camera: bypass the rig
  S.update(t); const c = S.camera; c.position.set(...p); c.lookAt(...l); c.fov = fov; c.updateProjectionMatrix();
  const out = window.renderFrame.call ? (() => { const save = S.update; S.update = () => false; const r = window.renderFrame(t); S.update = save; S.rig = rig; return r; })() : null;
  return out;
}, [Number(t), [px, py, pz].map(Number), [lx, ly, lz].map(Number), Number(fov)]);
fs.writeFileSync(out, Buffer.from(d.split(',')[1], 'base64'));
await browser.close(); console.log('wrote', out);
