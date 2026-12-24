import * as T from 'three';
import {V,step,mix,clamp,patch,surface} from './oral-rig.js?v=joint1';

function spoon(scene){
 const holder=new T.Group();scene.add(holder);
 const porcelain=new T.MeshStandardMaterial({color:0xcddfdc,roughness:.2,side:T.DoubleSide});
 const edge=new T.MeshStandardMaterial({color:0x245762,roughness:.27,side:T.DoubleSide});
 // The spoon narrows toward the handle. Its tip retreats beneath the tongue.
 const rim=(r,a)=>V(12*r*Math.cos(a)*(1-.17*Math.sin(a)),4.5*r*r,17.4*r*Math.sin(a));
 surface(holder,patch(80,22,(u,t)=>rim(.001+.999*t,u*6.2831853)),porcelain,false);
 surface(holder,patch(80,10,(u,t)=>{
  const a=t*3.141593,r=1+.042*Math.sin(a),p=rim(r,u*6.2831853);
  p.y=4.02+.48*Math.cos(a);return p;
 }),edge,false);
 surface(holder,patch(80,14,(u,t)=>rim(.001+.999*t,u*6.2831853).add(V(0,-.96,0))),porcelain,false);
 surface(holder,patch(24,20,(u,t)=>V(Math.sin(6.283*u)*(3.7+2*t),3.86+t*11+Math.cos(6.283*u)*.67,16+t*72)),porcelain,false);
 return a=>{
   holder.position.set(0,-23.5+3*a.slide-2*step(a.t,5,6.8),a.spoonZ);
   holder.visible=a.t<7.4;
 };
}

// Orthographic height fields of the actual triangles in the chewing zone.
// The lower map is rebuilt when the jaw moves, including lateral excursion.
function teethField(mesh,upper){
 const p=mesh.geometry.attributes.position,idx=mesh.geometry.index.array;
 const heights=new Float32Array(96*96),xyz=new Float32Array(p.count*3);
 // Fit a smooth floor between cusps. Empty cells are interdental gaps,
 // not a 32 mm step down to the root of the jaw.
 let nominal=0,slope=.32;
 const update=()=>{
  mesh.updateWorldMatrix(true,false);const m=mesh.matrixWorld;
  heights.fill(upper?50:-50);// A cusp travels farther than the origin as the mandible rotates.
  const opening=Math.max(0,-m.elements[13]-3.2);
  nominal=upper?2.25:2.22+m.elements[13]-.39*opening;
  slope=upper?.32:.32+.014*opening;
  const q=V();
  for(let i=0;i<p.count;i++){
    q.fromBufferAttribute(p,i).applyMatrix4(m);
    xyz[3*i]=(q.x+43)*2;xyz[3*i+1]=q.y;xyz[3*i+2]=(q.z+24)*2;
  }
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i]*3,b=idx[i+1]*3,c=idx[i+2]*3;
   const x=xyz[a],z=xyz[a+2],bx=xyz[b],bz=xyz[b+2],cx=xyz[c],cz=xyz[c+2];
   const left=Math.max(0,Math.ceil(Math.min(x,bx,cx))),right=Math.min(95,Math.max(x,bx,cx));
   const near=Math.max(0,Math.ceil(Math.min(z,bz,cz))),far=Math.min(95,Math.max(z,bz,cz));
   const det=(bx-x)*(cz-z)-(cx-x)*(bz-z);
   if(left>right||near>far||Math.abs(det)<1e-7)continue;
   for(let u=near;u<=far;u++)for(let j=left;j<=right;j++){
    const f=((j-x)*(cz-z)-(u-z)*(cx-x))/det,g=((u-z)*(bx-x)-(j-x)*(bz-z))/det;
    if(f<0||g<0||f+g>1)continue;
    const h=(1-f-g)*xyz[a+1]+f*xyz[b+1]+g*xyz[c+1],k=u*96+j;
    heights[k]=upper?Math.min(heights[k],h):Math.max(heights[k],h);
   }
  }
 };
 update();
 return {update,at(x,z){
  const X=clamp((x+43)*2,5,90),Z=clamp((z+24)*2,5,90),i=Math.floor(X),j=Math.floor(Z);
  const fallback=nominal-slope*z;
  let sum=fallback*3,weight=3;
  for(let u=i-4;u<=i+4;u++)for(let v=j-4;v<=j+4;v++){
   const h=heights[v*96+u],r=1-((u-X)**2+(v-Z)**2)/16;
   if(r<=0||Math.abs(h)>40)continue;
   const limit=clamp(h,fallback-2.3,fallback+2.3);
   weight+=r*r;sum+=r*r*limit;
  }
  return sum/weight+(upper?-.38:.38);
 }};
}

// All sections of a grain share the same end rings before the first bite.
// Chicken fibres have fine grooves and ragged ends, not scaled rice grains.
function morsel(chicken,part,variant){
 const count=chicken?5:3,seg=chicken?26:12,rows=6;
 const bright=[];
 const g=patch(seg,rows,(u,h)=>{
  const a=2*Math.PI*u,cut=(part+h)/count,t=cut*2-1;
  const fade=Math.pow(Math.max(.00012,1-t*t),chicken?.24:.39);
  const ridge=Math.sin(9*a+.7*Math.sin(4*t)+variant);
  const r=chicken?fade*(1+ridge*.105+.1*Math.sin(5*t+variant)):fade*(1+.038*Math.cos(3*a+t*3));
  const seam=chicken?Math.pow(.5+.5*ridge,3):.5+.5*Math.cos(a*2);
  const light=chicken?.66+.26*seam+.06*Math.cos(6*t+a):.88+.1*seam;
  bright.push(light,light,light);
  return chicken?V(t*6.8+.54*Math.sin(a*5+variant)*t*t,
    Math.sin(a)*r*1.21+.56*Math.cos(t*2.9+variant),Math.cos(a)*r*1.65+1.15*Math.sin(2*t+variant)):
    V(t*2.72,Math.sin(a)*r*1.02+.23*t*t,Math.cos(a)*r*1.17+.14*Math.sin(3*t+variant));
 });
 // Match tangents across unbroken sections. Give the caps separate
 // normals so their shadows appear only after the fragment separates.
 const sideNormals=g.attributes.normal.array.slice();
 for(const side of [0,rows]){
  if((side===0&&part===0)||(side===rows&&part===count-1))continue;
  const at=side*(seg+1);
  for(let j=0;j<=seg;j++){
   const normal=V().fromArray(sideNormals,(at+j)*3);
   const a=j*2*Math.PI/seg;
   // Estimate the shared cross section slope independent of the cap.
   const t=2*(part+side/rows)/count-1;
   const slope=(chicken?.47:.78)*t/(1-t*t)*(chicken?.21:.4);
   const dy=chicken?-.24*Math.sin(2.9*t+variant):.17*t;
   const dz=chicken?.34*Math.cos(2*t+variant):.15*Math.cos(3*t+variant);
   normal.set(slope-dy*Math.sin(a)-dz*Math.cos(a),Math.sin(a),Math.cos(a)).normalize().negate().toArray(sideNormals,(at+j)*3);
  }
 }
 // Cap each torn end with a recessed, slightly darker face.
 const pos=g.attributes.position.array,arr=Array.from(pos),ix=Array.from(g.index.array);
 for(const side of [0,rows]){
  const at=side*(seg+1),mid=V();
  for(let i=0;i<seg;i++)mid.add(V().fromArray(pos,3*(at+i)));
  mid.divideScalar(seg);const k=arr.length/3;arr.push(mid.x,mid.y,mid.z);bright.push(.69,.66,.62);
  for(let j=0;j<seg;j++)ix.push(k,at+j+(side?0:1),at+j+(side?1:0));
 }
 g.setIndex(ix);g.setAttribute('position',new T.Float32BufferAttribute(arr,3));
 g.setAttribute('color',new T.Float32BufferAttribute(bright,3));g.computeVertexNormals();
 g.attributes.normal.array.set(sideNormals);
 const pivot=(2*(part+.5)/count-1)*(chicken?6.8:2.72);
 g.translate(-pivot,0,0);return {g,pivot};
}
function pieces(scene){
 let seed=412;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const grains=[],batches=[],base=new T.Color(),d=new T.Object3D();
 const matter=[false,true].map(chicken=>{
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:chicken?.51:.31});
  const sets=[0,1,2].map(k=>Array.from({length:chicken?5:3},(_,i)=>{
   const {g,pivot}=morsel(chicken,i,k),mesh=new T.InstancedMesh(g,mat,128);
   mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
   scene.add(mesh);batches.push(mesh);return {mesh,pivot};
  }));
  return {mat,sets};
 });
 function add(chicken,x,y,z,angle,scale){
   const variant=grains.length%3;
   const shade=random(),c=chicken?new T.Color(0xb36332).lerp(new T.Color(0xf0b976),shade):
     new T.Color(0xeedeb7).lerp(new T.Color(0xfffdf2),shade);
   if(!chicken&&random()<.13)c.lerp(new T.Color(0xd29044),.45);
   const pack=V().setFromSphericalCoords(Math.cbrt(random()),Math.acos(2*random()-1),random()*Math.PI*2);
   const index=grains.length;
   grains.push({x,y,z,angle,scale,pack,chicken,c,index,roll:random()*.65-.32,pitch:random()*.28-.14,
    breakAt:Math.floor(random()*4)+.39,offset:random(),cuts:matter[+chicken].sets[variant].map(cut=>({...cut,
      drift:V(random()-.5,random()-.5,random()-.5),spin:random()*4-2}))});
 }
 // Loose rice layers follow the concavity of the ceramic spoon.
 for(let layer=0;layer<4;layer++){
  for(let i=-2;i<=2;i++)for(let j=-5;j<=5;j++){
   const x=i*4.45+(random()-.5)*1.3,z=j*2.25+(random()-.5)*.85;
   const r=(x/11.1)**2+(z/13.8)**2;
   if(r>1-.115*layer)continue;
   add(false,x*(.88+.037*layer),1.5+layer*1.95+(3.85-.94*layer)*r+random()*.73,z*(.9+.04*layer),(random()-.5)*1.55,.82+random()*.21);
  }
 }
 for(let i=0;i<12;i++){
   const angle=i*2.4,r=Math.sqrt(i/12);
   add(true,5.75*Math.cos(angle)*r,9.7+(11-i)*.34,8.6*Math.sin(angle)*r,-.32+Math.sin(i*15.6)*.88+random()*.7,.68+random()*.29);
 }
 return (a,upper,lower)=>{
  const {t,center,release,route,cycles,gather,swallow,wet}=a;
  const slide=step(t,5.5,8.8),push=step(t,22.4,26.4);
  for(const b of batches)b.count=0;
  matter[0].mat.roughness=mix(.34,.18,wet);matter[1].mat.roughness=mix(.46,.21,wet);
  const q=new T.Quaternion(),e=new T.Euler(),v=V();
  for(const g of grains){
   const {chicken,x,y,z,c,scale,angle,roll,pitch,pack}=g;
   const split=step(cycles,g.breakAt,g.breakAt+.28);
   const bowl=Math.min(1,(x/10.2)**2+(z/12.7)**2);
   const layer=clamp((y-1.7-3.85*bowl)/(11.6-3.85*bowl),0,1);
   const scatter=split*(1-.48*gather);
   const rx=mix(x,x*.39,slide)+Math.sin(cycles*6.28+z)*.39*route;
   // Narrow and turn along the curved row of molars.
   const tx=mix(rx,pack.x*8.2,gather),tz=mix(z*(.98-.13*route),pack.z*8.4,gather);
   const ty=mix(y-6.9,pack.y*5.15,gather);
   const yaw=mix(angle,angle+.84,slide);
   q.setFromEuler(e.set(roll,yaw,pitch));
   
   for(const {mesh,pivot,drift,spin} of g.cuts){
    const loose=1-.31*split-.17*gather;
    v.set(pivot*scale,0,0).applyQuaternion(q);
    const X=center.x+tx+v.x*loose+drift.x*scatter*2.1+route*(a.shift*.65+.8+.26*tz+.012*tz*tz);
    const Z=center.z+tz+v.z*loose+drift.z*scatter*2.6;
    let Y=center.y+ty+v.y*loose+drift.y*scatter*1.9;
    Y+=release*(4.25+4.55*push)+gather*(5.3-.24*tz)+.36*Math.sin(t*3.5+z)*route;
    const zone=step(slide,.58,1)*(1-step(t,23.2,25.2));
    const hi=zone?upper.at(X,Z):5,lo=zone?lower.at(X,Z):-18;
    const gap=Math.max(.08,hi-lo);
    const height=clamp(gap/12,.045,1);
    const loc=clamp(layer*.84+.075+drift.y*scatter*.11,.055,.94);
    const settled=lo+Math.min(gap,12)*loc;
    Y=mix(Y,settled,zone);
    const squash=mix(1,height,zone);
    const shrink=scale*(1-.14*split-.22*gather);
    d.position.set(X,Y,Z);d.rotation.set((roll+spin*scatter)*squash,yaw+spin*scatter,(pitch+spin*.39*scatter)*squash);
    d.scale.set(shrink,shrink*squash,shrink*(1-.06*split));
    d.updateMatrix();const n=mesh.count++;mesh.setMatrixAt(n,d.matrix);
    base.copy(c).multiplyScalar(.63+.37*layer);
    base.lerp(chicken?broth:starch,wet*.32+gather*.24);
    mesh.setColorAt(n,base);
   }
  }
  for(const m of batches){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
 };
}
const broth=new T.Color(0xc88752),starch=new T.Color(0xf0d29f);
export function meal(scene,rig){
 const plate=spoon(scene),render=pieces(scene);
 const upper=teethField(rig.arch[0],true),lower=teethField(rig.arch[1],false);
 return a=>{
  plate(a);
  if(a.t>=5.5&&a.t<=25.2)lower.update();
  render(a,upper,lower);
 };
}
