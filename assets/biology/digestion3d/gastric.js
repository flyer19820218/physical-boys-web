// Atlas millimetres. Signed distance along the antrum increases back into
// the stomach. These cross-sections drive the atlas, never a drawn tube.
import * as T from 'three';
import {V,step,mix,clamp,patch,soften,tissue} from './oral-rig.js?v=2b1';
const offset=V(0,1530,112),tau=Math.PI*2;
const axis=new T.CatmullRomCurve3([
 [-54,1109,72],[-50,1122,75],[-43,1130,82],[-36,1132,90],[-28,1132,97.6],
 [-20.69,1131.91,103.97],[-13,1131.8,111],[-5,1130.6,117],[4,1126.5,121],
 [14,1125.2,123],[24,1125,123],[34,1126,120],[44,1128,116],
 [53,1130,112],[62,1134,106],[69,1138,101],[74,1146,96],[74,1157,91],
 [69,1167,87],[61,1176,84]
].map(a=>V(...a)));
const sections=Array.from({length:381},(_,i)=>{
 const u=i/380,c=axis.getPoint(u),t=axis.getTangent(u);
 const b=t.clone().cross(V(0,1,0)).normalize(),a=b.clone().cross(t).normalize();
 return {c,a,b,s:i*.5-50};
});
const index=s=>clamp(2*s+100,0,379.999);
function point(s,y=0,z=0,out=V()){
 const k=index(s),i=Math.floor(k),a=sections[i],b=sections[i+1],f=k-i;
 return out.lerpVectors(a.c,b.c,f).addScaledVector(a.a,(1-f)*y).addScaledVector(b.a,f*y)
  .addScaledVector(a.b,(1-f)*z).addScaledVector(b.b,f*z);
}
const bell=x=>Math.exp(-x*x);
const peak=(s,t)=>{const x=14*(86-t)-s;return bell((x-112*Math.round(x/112))/13)*step(t,77,79)};
const opening=t=>Math.max(...[102,110].map(time=>step(t,time-2,time-.8)*(1-step(t,time+.95,time+2.05))));
function scaleAt(s,t,open){
 const gate=1-(.925-.47*open)*bell(s/6);
 const squeeze=(.49-.18*step(s,65,115))*step(s,4,25)*(1-step(s,99,128));
 return gate*(1-squeeze*peak(s,t));
}
// The gastric rim has twice as many samples as the duodenal rim. Split
// the latter once and match them in cyclic order before contracting them.
function rims(g){
 const ix=g.index.array,p=g.attributes.position,edges=new Map();
 for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
  const a=ix[i+j],b=ix[i+(j+1)%3],key=Math.min(a,b)*p.count+Math.max(a,b);
  if(edges.has(key))edges.delete(key);else edges.set(key,[a,b]);
 }
 const ids=new Set([...edges.values()].flat()),center=point(0);
 const angle=i=>Math.atan2(p.getY(i)-center.y,p.getX(i)-center.x);
 return [...ids].filter(i=>V().fromBufferAttribute(p,i).distanceTo(center)<15).sort((i,j)=>angle(i)-angle(j));
}
function wall(g,joins,lower){
 const pos=g.attributes.position,rest=pos.array.slice(),v=V();
 const rows=Array.from({length:pos.count},(_,i)=>{
  v.fromBufferAttribute(pos,i);let min=Infinity,k=0;
  if(joins.has(i))return sections[100];
  for(let j=lower?0:100;j<=(lower?100:380);j++){
   const d=v.distanceToSquared(sections[j].c);
   if(d<min){min=d;k=j}
  }
  return sections[k];
 });
 return (t,open)=>{
  for(let i=0;i<rows.length;i++){
   const {s,c}=rows[i],r=scaleAt(s,t,open);
   pos.setXYZ(i,c.x+(rest[3*i]-c.x)*r,c.y+(rest[3*i+1]-c.y)*r,c.z+(rest[3*i+2]-c.z)*r);
  }
  pos.needsUpdate=true;g.computeVertexNormals();
 };
}
function pool(t){
 const mixIn=step(t,72,86),fine=step(t,77,99),pulse=Math.sin(tau*(t-84)/8);
 const push=step(t,80,88)*(.5+.5*Math.cos(tau*(t-85.4)/8));
 const lo=51-34*mixIn-12*push,hi=98+3*Math.sin(t*.92)-4*push;
 return {mixIn,fine,lo,hi,push,pulse,open:opening(t)};
}
// Flattened, rippling volume with a leading crest and a returning surface flow.
function surfaceAt(u,a,t,q,out,r=1){
 const s=mix(q.lo,q.hi,u),edge=Math.pow(Math.max(0,4*u*(1-u)),.36);
 const fullness=(.54+.46*step(s,21,49))*(.7+.30*q.mixIn);
 const wobble=1+.052*Math.cos(5*a+.41*s-t*2)+.03*Math.sin(3*a-.23*s-t)+.02*Math.cos(7*a+.77*s+t);
 const k=scaleAt(s,t,q.open),wave=Math.sin(.33*s+3.2*t)+.45*Math.cos(6*a-.74*s+t*3.5);
 const breadth=fullness*edge*r*wobble;
 const h=-2.6-2.45*step(s,20,44)+(.34+.65*q.mixIn)*wave;
 const y=h+(7.4+2*q.push*bell((s-32)/13))*Math.cos(a)*breadth;
 return point(s,y*k,11.65*Math.sin(a)*breadth*k,out);
}
function blendMaterial(){
 const m=tissue(0xdaa452,.17,.22);
 m.side=T.DoubleSide;
 return m;
}
const start=V(34,1190.1,78.3);
const descend=new T.CatmullRomCurve3([start,V(44,1184,81),V(57,1171,88),V(64,1152,101),V(58,1137,109),V(50,1129,113)]);
const amber=new T.Color(0xd39249),pale=new T.Color(0xf2cb84);
// Same instanced grain sections as the spoon. Convert targets back into
// each batch's local space so reversing does not integrate any velocities.
function contents(bite){
 const pieces=bite.children.filter(m=>m.isInstancedMesh&&m.material.vertexColors);
 const glue=bite.children.find(m=>m.isMesh&&!m.isInstancedMesh);
 const beads=bite.children.find(m=>m.isInstancedMesh&&!m.material.vertexColors);
 const tmp=V(),inv=new T.Matrix4(),mat=new T.Matrix4(),old=V(),col=new T.Color();
 const specs=Array.from({length:640},(_,i)=>[Math.sin(i*35.71)*.5+.5,(i*.61803399)%1,(i*.75487767)%1]);
 return (t,q)=>{
  bite.updateWorldMatrix(true,false);inv.copy(bite.matrixWorld).invert();
  const wet=step(t,72,78);
  glue.scale.multiplyScalar(1-wet);glue.visible=wet<.996;if(wet>=.7)beads.count=0;
  if(t<=71)return;
  let n=0;
  for(const mesh of pieces){
   for(let i=0;i<mesh.count;i++){
    const [a,b,c]=specs[n++],spread=step(t,71.4+3*b,78+4*c);
    const run=(t-82)*tau/8+.75*(c-.5);
    // Move toward the outlet, then ride the return jet back on top.
    const u=.5+.395*Math.sin(6.28*b+.7*Math.sin(run))-.095*Math.cos(run-2.5);
    const angle=(a-.5)*3.6+.6*Math.sin(run+5*b);
    surfaceAt(clamp(u,.03,.97),angle,t,q,tmp,.86+.17*c).sub(offset).applyMatrix4(inv);
    mesh.getMatrixAt(i,mat);old.setFromMatrixPosition(mat).lerp(tmp,spread);

    mat.multiply(rot.makeRotationY(spread*(3*a+t*.5)));
    mat.scale(unit.setScalar(1-spread*(.08+.52*q.fine+.22*c)));
    mat.setPosition(old);mesh.setMatrixAt(i,mat);
    mesh.getColorAt(i,col);mesh.setColorAt(i,col.lerp(amber,.36*spread*q.fine));
   }
   mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
  }
 };
}
const rot=new T.Matrix4(),unit=V();

function liquids(atlas,stomach){
 const g=patch(44,88,()=>V()),mat=blendMaterial(),body=new T.Mesh(g,mat);atlas.add(body);
 body.frustumCulled=false;body.receiveShadow=true;
 const dummy=new T.Object3D(),tmp=V();
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,10,7),
  new T.MeshPhysicalMaterial({color:0xc1eef0,roughness:.12,clearcoat:1,opacity:.59,transparent:true,depthWrite:false}),120);
 drops.frustumCulled=false;atlas.add(drops);
 // Find the inner surface of the original gastric wall for each secretion.
 const ray=new T.Raycaster(),sites=[];
 stomach.updateWorldMatrix(true,false);
 const saved=stomach.material;stomach.material=mat;
 for(let i=0;i<18;i++){
  const s=61+i*1.86,base=point(s),dir=V(.2*Math.sin(i*4),.32+.22*Math.cos(i*2),i%3?-1:1).normalize();
  ray.set(base.clone().sub(offset),dir);
  const hit=ray.intersectObject(stomach)[0];
  if(hit)sites.push([base.clone().addScaledVector(dir,hit.distance-2.3),point(s,-4,Math.sign(dir.z)*4)]);
 }
 stomach.material=saved;
 const streams=Array.from({length:3},(_,i)=>{
   const geo=patch(22,52,()=>V()),m=new T.Mesh(geo,blendMaterial());
   m.frustumCulled=false;m.material.color.set(i?0xeab465:0xe1aa62);atlas.add(m);return m;
 });
 function update(mesh,cols,fn){
  const p=mesh.geometry.attributes.position,rows=p.count/(cols+1)-1;
  for(let j=0,k=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   fn(j/rows,tau*i/cols,tmp);p.setXYZ(k++,tmp.x,tmp.y,tmp.z);
  }
  p.needsUpdate=true;mesh.geometry.computeVertexNormals();
 }
 return (t,q)=>{
  mat.color.copy(pale).lerp(amber,q.fine);
  update(body,44,(u,a,v)=>surfaceAt(u,a,t,q,v));
  drops.count=0;
  const flow=step(t,70,73)*(1-step(t,76,77.55));
  if(flow)sites.forEach(([from,to],i)=>{
   for(let j=0;j<4;j++){
    const f=(t*.6+i*.376+j*.039)%1;
    const r=flow*(.64+.34*Math.sin(i*7+j))*(1-step(f,.83,1))*step(f,0,.17);
    dummy.position.lerpVectors(from,to,f*f);
    dummy.quaternion.setFromUnitVectors(V(0,1,0),tmp.subVectors(to,from).normalize());
    dummy.scale.set(r,r*1.95,r);dummy.updateMatrix();drops.setMatrixAt(drops.count++,dummy.matrix);
   }
  });
  drops.instanceMatrix.needsUpdate=true;
  streams.forEach((m,i)=>{
   const dt=t-(i===1?102:110);
   const a=(t-84.8+8)%8;
   m.visible=i===0?t>84.8&&a<4.6:dt>-1.9&&dt<4.5;
   if(!m.visible)return;
   update(m,22,(u,angle,v)=>{
    const radius=Math.pow(Math.max(0,4*u*(1-u)),.49)*(1+.075*Math.sin(4*angle+28*u+3*t));
    if(!i){
     const s=13+40*step(a,0,3.6)+28*u;
     const k=scaleAt(s,t,q.open),h=Math.sin(Math.PI*a/4.6);
     point(s,k*(-3+h*7+radius*2.85*h*Math.cos(angle)),k*(3*Math.sin(u*4+a)+radius*3.5*h*Math.sin(angle)),v);
    }else{
     const s=clamp(-15*dt,-41,22)+(u-.5)*15;
     const r=radius*Math.min(2.45,4.7*scaleAt(s,t,q.open))*step(dt,-1.9,-1.05)*(i===1?1-step(dt,3,4.5):1);
     point(s,Math.cos(angle)*r-1.45*step(s,5,18),Math.sin(angle)*r,v);
    }
   });
  });
 };
}
function aim(t,side,camera,p,q){
 const outside=side;
 if(outside){
  const wide=step(t,66,71),close=step(t,87,98);
  const target=V(26,1163,92).lerp(V(-13,1123,98),close).sub(offset);
  const span=mix(165,98,close);
  const d=Math.max(span,1.29*span/camera.aspect)/.63;
  const yaw=-.25-.31*close;
  camera.position.lerp(V(Math.sin(yaw)*d,.085*d,Math.cos(yaw)*d).add(target),wide);
  camera.up.set(0,1,0);camera.lookAt(p.clone().lerp(target,wide));
  camera.near=.3;camera.fov=35;camera.far=1800;
 }else{
  let eye,focus;
  if(t<89){
   const f=step(t,66,72);
   eye=camera.position.clone().add(offset).lerp(V(51,1178,82),step(t,66,71)).lerp(V(67,1164,91),step(t,70,73));
   eye.lerp(V(65,1150,105),step(t,72,81));
   focus=p.clone().add(offset).lerp(point(74,0,1),step(t,72,80));
   camera.up.set(0,0,1).lerp(V(-.9,.34,.18),f).normalize();
  }else{
   const u=step(t,89,99),go=step(t,108,114);
   const s=mix(66,23,u)-47*go;
   eye=point(s,(11.6-5*u)*(1-step(go,.05,.42))*scaleAt(s,t,q.open),0);
   focus=point(s-19,-1.2,0);
   camera.up.set(0,1,0);
  }
  camera.position.copy(eye).sub(offset);camera.lookAt(focus.sub(offset));
  camera.near=.12;camera.far=440;camera.fov=58+14*step(t,67,73)+5*step(t,97,100);
 }
 camera.updateProjectionMatrix();
 return !outside;
}
export function gastricStage({atlas,stomach,tube,inner,external,stomachMat,duodenum},bite){
 const base=stomach.geometry,g=soften(base,0),duo=soften(soften(duodenum,0),0);
 const upper=rims(g),lower=rims(duo);
 if(upper.length!==lower.length)throw Error('Pylorus seam mismatch');
 const a=g.attributes.position,b=duo.attributes.position;
 const v=V(),v2=V();let first=0,best=Infinity;
 for(let i=0;i<lower.length;i++){
  const d=v.fromBufferAttribute(a,upper[0]).distanceTo(v2.fromBufferAttribute(b,lower[i]));
  if(d<best){best=d;first=i}
 }
 upper.forEach((j,i)=>{v.fromBufferAttribute(a,j);b.setXYZ(lower[(i+first)%lower.length],v.x,v.y,v.z)});
 const moveStomach=wall(g,new Set(upper),false),moveGut=wall(duo,new Set(lower),true);
 const surface=tissue(0xffae76,.04,.38);surface.transparent=true;surface.opacity=.3;surface.depthWrite=false;
 const group=new T.Group();atlas.add(group);
 const gut=new T.Mesh(duo,surface);group.add(gut);
 const liquid=liquids(group,stomach),food=contents(bite);
 group.visible=false;
 return (t,side,camera,carrier,state)=>{
  group.visible=t>=66;
  if(t<66){stomach.geometry=base;return state}
  stomach.geometry=g;
  const q=pool(t);moveStomach(t,q.open);moveGut(t,q.open);
  const p=carrier.position.clone(),path=descend.getPointAt(clamp((t-66)/7,0,1));
  carrier.position.lerp(path.sub(offset),step(t,66,66.6));p.copy(carrier.position);
  carrier.rotateX(step(t,66,75)*1.82);carrier.rotateZ(step(t,66,75)*.48);
  carrier.scale.y*=1-.55*step(t,71,74);
  food(t,q);liquid(t,q);
  const inside=aim(t,side,camera,p,q);
  stomach.material=inside?inner:stomachMat;tube.material=inside?inner:external;gut.material=inside?inner:surface;
  inner.uniforms.bolus.value.copy(p).add(offset).sub(V(11,1199.5,70.8));
  inner.uniforms.radius.value=3+4*step(t,67,74);
  const focus=t<73?p:t<89?point(70).sub(offset):point(43-33*step(t,89,99)-39*step(t,106,114)).sub(offset);
  return {p:focus,inside,open:q.open};
 };
}
