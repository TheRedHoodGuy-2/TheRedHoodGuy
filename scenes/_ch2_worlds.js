// Channel 2 world stills (course Lesson 13: 3 stills per place: wide, eye level, detail). opts: { place, view, mood }
import * as THREE from 'three';
import { loadFonts, mainStreet, townLimit, rayPorch, livingRoom, makeLights } from '../engine/course/sets2.js';
import { makeChar2, squirrel } from '../engine/course/cast2.js';

const V = {
  mainStreet: { mood: 'day', wide: [[-1.5, 2.4, 10], [-2.5, 2.6, -4]], eye: [[-1.2, 1.5, 3.6], [-2.4, 1.2, -1]], detail: [[-2.1, 4.0, 3.2], [-2.1, 4.35, -4]],
    cast: [['cop1', -2.9, -1.1, .4], ['peanutMan', -1.9, -1.3, -.3]] },
  nutShop: { mood: 'day', wide: [[-2.1, 1.9, 6.5], [-2.1, 2.3, -4]], eye: [[-.4, 1.5, 2.2], [-2.6, 1.4, -3.4]], detail: [[-2.9, 1.55, -1.2], [-2.9, 1.5, -4]], boards: 2,
    cast: [['shopkeeper', -1.25, -3.25, -.9]] },
  townLimit: { mood: 'day', wide: [[0, 1.8, 9], [1, 1.3, -2]], eye: [[2.2, .5, 3.4], [.6, .55, -.6]], detail: [[1.6, 1.9, 1.2], [1.6, 1.85, -2]], squirrels: true },
  rayPorch: { mood: 'day', wide: [[1.6, 2.0, 10.5], [1.2, 1.7, -2]], eye: [[4.2, 1.7, 3.0], [2.4, 1.6, -.8]], detail: [[-1.4, 2.7, -.2], [-1.4, 2.8, -3]],
    cast: [['uncleRay', 2.6, -.9, 0, .55], ['neighbour', 1.1, 1.6, -2.6]] },
  livingRoom: { mood: 'roomEve', wide: [[.2, 1.7, 6.2], [0, 1.35, -2.5]], eye: [[.6, 1.0, 2.6], [.2, .85, -.6]], detail: [[-.55, 2.1, -1.3], [-.55, 2.1, -3.5]],
    cast: [['xavier', .2, -.5, 0]] },
};
export async function build({ scene, opts = {} }) {
  await loadFonts();
  const place = opts.place || 'mainStreet', v = V[place], view = opts.view || 'wide';
  const L = makeLights(scene);
  const W = { mainStreet, nutShop: mainStreet, townLimit, rayPorch, livingRoom }[place](scene);
  for (const [k, x, z, ry, y = 0] of v.cast || []) { const a = await makeChar2(k, { emo: 'happy' }); a.rig.pose({}); a.root.position.set(x, y, z); a.root.rotation.y = ry; scene.add(a.root); }
  if (v.boards) W.boards.slice(0, v.boards).forEach(b => b.visible = true);
  if (v.squirrels) for (let i = 0; i < 3; i++) { const s = squirrel(); s.position.set(-.6 + i * .7, 0, .2); s.rotation.y = Math.PI / 2; s.scale.setScalar(1.3); scene.add(s); }
  L.set(opts.mood || v.mood, new THREE.Vector3(0, 0, 0));
  const [p, t] = v[view], cam = new THREE.PerspectiveCamera(opts.fov || 42, 9 / 16, .15, 400);
  cam.position.set(...p); cam.lookAt(...t);
  return { camera: cam, sun: L.sun, post: { exposure: 1.05, contrast: 1.03, saturation: 1.12, aperture: 0, bloom: .04, grain: 0, ca: 0, tintAmt: 0 }, update: () => true };
}
