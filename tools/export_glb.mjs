// node tools/export_glb.mjs <scene> <out.glb>  -> loads the scene in film.html, calls its window.EXPORT_GLB(), saves the file
import { openPage, load } from './lib/browser.mjs';
import fs from 'fs';
const scene = process.argv[2], out = process.argv[3];
const { browser, page } = await openPage({ width: 160, height: 284 });
await load(page, `film.html?spec=${encodeURIComponent(JSON.stringify({ scene, w: 160, h: 284, lq: 1, probe: false }))}`);
const size = await page.evaluate(() => window.EXPORT_GLB());
console.log('glb bytes', size);
const CH = 6 * 1024 * 1024, parts = [];
for (let off = 0; off < size; off += CH) {
  const b64 = await page.evaluate(([o, l]) => window.GLB_CHUNK(o, l), [off, Math.min(CH, size - off)]);
  parts.push(Buffer.from(b64, 'base64'));
}
fs.writeFileSync(out, Buffer.concat(parts));
console.log('wrote', out, fs.statSync(out).size);
await browser.close();
