import * as THREE from 'three';
import { cornerStoreFront } from '../engine/sets/lucky_me_set.js';
const g = await cornerStoreFront({ x: 0, z: 0 });
g.position.set(3443, 0, -250); g.updateMatrixWorld(true);
const b = new THREE.Box3().setFromObject(g);
console.log('store bbox min', b.min.toArray().map(v=>v.toFixed(2)), 'max', b.max.toArray().map(v=>v.toFixed(2)));
