// debug: street-scale bus v2 alone on asphalt, day light. opts.camP/camL/fov; opts.actor places the boy beside it.
import * as THREE from 'three';
import { busExterior2 } from '../engine/sets/stop13_set.js';
import { makeActor } from '../engine/cast.js';
export async function build({ scene, opts = {} }) {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: '#5a5d61', roughness: .95 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const bus = busExterior2({}); scene.add(bus.g);
  if (opts.actor !== false) { const a = await makeActor('boy'); a.root.position.set(-2.6, 0, 3.2); a.root.rotation.y = Math.PI / 2; scene.add(a.root); }
  const sun = new THREE.DirectionalLight('#fff2dd', 2.8); sun.position.set(12, 14, 9); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); const d = 14; Object.assign(sun.shadow.camera, { left: -d, right: d, top: d, bottom: -d, far: 60 }); scene.add(sun);
  scene.add(new THREE.HemisphereLight('#cfe4ff', '#6b6a64', 1.2));
  scene.background = new THREE.Color('#aacdf0');
  const cam = new THREE.PerspectiveCamera(opts.fov || 36, 9 / 16, .1, 300);
  const update = () => { const o = globalThis.VIEW || opts; cam.position.set(...(o.camP || [9, 2.4, 10])); cam.lookAt(...(o.camL || [0, 1.5, 0])); cam.fov = o.fov || 36; cam.updateProjectionMatrix(); return true; };
  update();
  return { camera: cam, sun, post: {}, update };
}
