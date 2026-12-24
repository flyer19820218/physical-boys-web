// Run from repo root with Node 22+. Add --write only after reviewing changes to meshes/paths.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {Vector3,Triangle,CatmullRomCurve3,Box3} from '../../assets/vendor/three/three.module.js';
import {waypoints} from '../../assets/biology/digestion3d/paths.js';
const file=name=>new URL('../../assets/biology/digestion3d/'+name,import.meta.url);
const surfaces={};
for(const name of ['foregut','bowel','colon']){
 const b=fs.readFileSync(file(name+'_v2.glb')),end=20+b.readUInt32LE(12);
 const doc=JSON.parse(b.subarray(20,end)),bytes=b.subarray(end+8);
 function array(id,Type){
   const view=doc.bufferViews[doc.accessors[id].bufferView];
   return new Type(bytes.buffer,bytes.byteOffset+view.byteOffset,view.byteLength/Type.BYTES_PER_ELEMENT);
 }
 for(const node of doc.nodes){
  const m=doc.meshes[node.mesh].primitives[0],p=array(m.attributes.POSITION,Float32Array),idx=array(m.indices,Uint16Array);
  const vert=i=>new Vector3().fromArray(p,idx[i]*3);
  const triangles=surfaces[node.name]=[];
  for(let i=0;i<idx.length;i+=3){
   const tri=new Triangle(vert(i),vert(i+1),vert(i+2));
   triangles.push({tri,box:new Box3().setFromPoints([tri.a,tri.b,tri.c])});
  }
 }
}
const tissues=[[],['eso','gastric'],['eso','gastric'],['duodenum'],['small'],['ascending','transverse','descending','sigmoid'],['sigmoid']];
const result=[],loop=JSON.parse(fs.readFileSync(file('loops_v2.json')));
let last;
for(const [id,,arr] of waypoints(loop)){
 const points=arr.map(x=>new Vector3(...x));
 if(last)points.unshift(last);last=points.at(-1);
 if(id===1){result.push('');continue}
 const curve=new CatmullRomCurve3(points);
 const axis=id===5?points:curve.getSpacedPoints(Math.ceil(curve.getLength()/2));
 const wall=tissues[id-1].flatMap(k=>surfaces[k]),p=new Vector3(),q=new Vector3();
 let chars='';
 for(let i=0;i<axis.length-1;i++){
  const near=wall.filter(({box})=>box.distanceToPoint(axis[i])<18);
  for(let j=0;j<(i===axis.length-2?6:5);j++){
   p.lerpVectors(axis[i],axis[i+1],j/5);
   let d=12.4;
   for(const {tri,box} of near){
    if(box.distanceToPoint(p)<d)d=Math.min(d,tri.closestPointToPoint(p,q).distanceTo(p));
   }
   assert(Number.isFinite(d));chars+=String.fromCharCode(63+Math.floor(5*d));
  }
 }
 result.push(chars);
}
const target=file('clearance.json');
if(process.argv.includes('--write'))fs.writeFileSync(target,JSON.stringify(result)+'\n');
assert.deepEqual(result,JSON.parse(fs.readFileSync(target)));
console.log('Verified '+result.join('').length+' wall distances');
