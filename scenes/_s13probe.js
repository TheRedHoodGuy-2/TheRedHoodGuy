// debug: Stop 13 set pieces on a ground plane (day light). opts.camP / camL / fov.
import * as THREE from 'three';
import { dayLook, GRADE } from '../engine/look.js';
import { busInterior } from '../engine/sets/new_body_set.js';
import * as S13 from '../engine/sets/stop13_set.js';
export const DUR = 1;
export async function build({ scene, W: w, H: h, opts = {} }) {
  const g = new THREE.Mesh(new THREE.PlaneGeometry(80, 80).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#5f8f4e', roughness: .95 })); g.receiveShadow = true; scene.add(g);
  const bus = busInterior({ rows: 7, cab: 2.6, pillar: '#f1c232' }); bus.position.y = .55; scene.add(bus);
  const cab = S13.busCab(bus); const ext = S13.busExterior(bus); cab.door.open(opts.door ?? 0);
  const sign = S13.stop13Sign(); sign.position.set(-6, 0, 4); scene.add(sign);
  const post = S13.missingPosters(); post.position.set(-6, 0, 0); scene.add(post);
  ['WREN 1964', 'BRIGGS 1988', 'HOLLOWAY 1974'].forEach((s, i) => { const [n, y] = s.split(' '); const m = S13.mailbox(n, y, ['#1d3a2c', '#5a1f1f', '#1f2d4a'][i]); m.position.set(-8, 0, -2 + i * 1.2); m.rotation.y = Math.PI / 2; scene.add(m); });
  const sw = S13.swingSet(); sw.position.set(-10, 0, 6); scene.add(sw);
  const LOOK = dayLook(scene, { sunAz: 200, sunEl: 50, sun: 3.4, fill: 1.1 });
  scene.background = new THREE.Color('#9fc6ee');
  const cam = new THREE.PerspectiveCamera(opts.fov || 40, w / h, .1, 300); cam.position.set(...(opts.camP || [0, 1.9, -6.5])); cam.lookAt(...(opts.camL || [0, 1.4, 6]));
  const post2 = { ...GRADE.day, sun: LOOK.sun, aperture: 0, exposure: 1.3 };
  const update = () => { const o = globalThis.VIEW || opts; cam.position.set(...(o.camP || [0, 1.9, -6.5])); cam.lookAt(...(o.camL || [0, 1.4, 6])); cam.fov = o.fov || 40; cam.updateProjectionMatrix(); cab.door.open(o.door ?? 0); return true; };
  update();
  return { camera: cam, sun: LOOK.sun, post: post2, update, dbg: { bus } };
}
