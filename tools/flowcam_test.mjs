import { flowShots, flowCheck, flowSpeeds } from '/home/claude/theredhoodguy/engine/flowcam.js';
const st = [
 { place:'street', t0:.3, t1:2.0, p:[0,1.5,5], l:[0,1.3,0], fov:34 },
 { place:'street', t0:3.0, t1:4.5, p:[6,1.6,5], l:[6,1.3,0], fov:30 },
 { place:'street', t0:5.2, t1:6.5, p:[9,2.2,4], l:[10,1.0,0], fov:38 },
 { place:'house', t0:7.6, t1:9.5, p:[100,1.5,3], l:[100,1.4,0], fov:30 },
 { place:'house', t0:9.8, t1:11, p:[101.5,1.6,1.5], l:[101.6,1.55,0], fov:26 },
];
const S = flowShots(st, { end: 12 });
console.log('shots', S.map(s=>[s.place,s.t.toFixed(2),s.in,s.keys.length]).join(' | '));
console.log('check', flowCheck(S).slice(0,8));
const r = flowSpeeds(S); for (let i=0;i<r.length;i+=6) process.stdout.write(`${r[i].t.toFixed(1)}:${r[i].v.toFixed(2)} `); console.log();
console.log(r.filter(x=>x.t>1.85&&x.t<2.25).map(x=>x.t.toFixed(2)+':'+x.v.toFixed(2)).join(' '));
