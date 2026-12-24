// node tools/anatomy/check_digest_path.mjs (no npm packages required)
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Vector3,Ray,Triangle} from '../../assets/vendor/three/three.module.js';
const file=name=>fs.readFileSync(new URL('../../assets/biology/digestion3d/'+name,import.meta.url));
const glb=file('bowel_v2.glb'),end=20+glb.readUInt32LE(12);
const doc=JSON.parse(glb.subarray(20,end)),data=glb.subarray(end+8);
const mesh=doc.meshes[doc.nodes.find(n=>n.name==='small').mesh].primitives[0];
function read(i){
 const a=doc.accessors[i],v=doc.bufferViews[a.bufferView],Type=a.componentType===5126?Float32Array:Uint16Array;
 return new Type(data.buffer,data.byteOffset+v.byteOffset,v.byteLength/Type.BYTES_PER_ELEMENT);
}
const coords=read(mesh.attributes.POSITION),indices=read(mesh.indices);
const points=JSON.parse(file('loops_v2.json')).map(p=>new Vector3(...p));
const vertex=i=>new Vector3().fromArray(coords,indices[i]*3);
const wall=[];
for(let i=0;i<indices.length;i+=3)wall.push(new Triangle(vertex(i),vertex(i+1),vertex(i+2)));
let longest=0,min=Infinity;
const hit=new Vector3(),ray=new Ray();
for(let i=1;i<points.length;i++){
 const p=points[i-1],q=points[i],length=p.distanceTo(q);
 assert(length>0 && length<4,'Invalid step '+i);
 longest=Math.max(longest,length);
 ray.set(p,q.clone().sub(p).normalize());
 for(const t of wall){
   if(ray.intersectTriangle(t.a,t.b,t.c,false,hit))assert(hit.distanceTo(p)>length,'Wall crossing at step '+i);
   min=Math.min(min,t.closestPointToPoint(p,hit).distanceTo(p));
 }
}
assert(points.length===601 && min>0);
console.log({segments:points.length-1,longest,minSampleDistance:min,wallCrossings:0});
