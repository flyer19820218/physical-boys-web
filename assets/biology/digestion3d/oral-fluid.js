import * as T from 'three';
import {V,mix,step,clamp} from './oral-rig.js?v=joint1';

// A clear surface film between the particles. The glints are deliberately
// enlarged in the wetting close-up. No streak or screen-space path.
export function hydration(scene){
 const wet=new T.MeshPhysicalMaterial({color:0xb7eaf2,transparent:true,opacity:.53,roughness:.12,
   metalness:.08,clearcoat:1,clearcoatRoughness:.07,envMapIntensity:1.5,depthWrite:false});
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,14,10),wet,96);
 drops.frustumCulled=false;scene.add(drops);
 const glue=new T.Mesh(new T.IcosahedronGeometry(1,4),new T.MeshPhysicalMaterial({
  color:0xe9c88d,roughness:.31,clearcoat:.65,clearcoatRoughness:.17,transparent:true,opacity:.73,depthWrite:false
 }));
 const p=glue.geometry.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const r=1+.047*Math.sin(x*11+z*7)*Math.cos(y*15)+.046*Math.sin(y*7-x*4+z*6);
  p.setXYZ(i,x*r,y*r,z*r);
 }
 glue.geometry.computeVertexNormals();scene.add(glue);
 const dummy=new T.Object3D(),outlet=V(-33.6,9.7,-3.4);
 function bead(pos,rx,ry,rz,angle){
   dummy.position.copy(pos);dummy.scale.set(rx,ry,rz);dummy.rotation.set(0,0,angle);
   dummy.updateMatrix();drops.setMatrixAt(drops.count++,dummy.matrix);
 }
 return a=>{
  drops.count=0;
  const flow=step(a.t,12.4,17.4)*(1-step(a.t,22.4,24.2));
  const wet=step(a.t,7.5,21.6);
  if(flow>0){
   // Discrete pearls merge along the cheek next to the upper molars.
   for(let j=0;j<6;j++){
    const u=(a.t*1.48+j*.16667)%1;
    const pos=outlet.clone().lerp(V(-27.9,-8+8*a.contact,1.6),u*u);
    const r=flow*(.28+.29*Math.sin(Math.PI*u));
    bead(pos,r,r*(1.25+u),r,.34);
   }
  }
  const gather=a.gather;
  const y=mix(-13+12*a.contact,2.4,gather);
  for(let i=0;i<68&&wet>0;i++){
   const angle=i*2.4,rx=5.6+2.8*gather;
   const r=wet*(.16+.42*(.5+.5*Math.cos(i*89.3)));
   const l=Math.sin(i*53.4);
   const x=a.center.x+rx*Math.cos(angle)*Math.sqrt(1-l*l);
   const z=a.center.z+(9-1.4*gather)*l;
   const h=mix(y+6.1*(1-a.contact),y+4.15,gather);
   const v=mix(y,h,.5+.5*Math.sin(angle))-(z-a.center.z)*.27;
   bead(V(x,v,z),r,r*.65,r*1.28,angle);
  }
  drops.instanceMatrix.needsUpdate=true;
  glue.visible=gather>.025;
  glue.position.set(a.center.x,mix(-3,2.4,gather),a.center.z);
  glue.rotation.x=.236;
  glue.scale.set(8.3*gather,5.35*gather,8.6*gather);
 };
}
