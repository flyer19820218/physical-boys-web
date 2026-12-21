// 3B. All organ meshes use the same atlas millimetres as the pylorus.
// Curves are sampled for motion and shading only. No trajectory is drawn.
import * as T from 'three';
import {V,step,clamp,mix,tissue,soften} from './oral-rig.js?v=2b1';
import {point as gastricPoint,blendMaterial} from './gastric.js?v=3b2';
import {liquids} from './paths.js?v=1d2';
const offset=V(0,1530,112),zAxis=V(0,0,1),tau=Math.PI*2;
const knots=[gastricPoint(-24),gastricPoint(-32),gastricPoint(-41),
 ...[[-54,1109,72],[-54,1098,73],[-53,1091,75],[-51,1075,76],[-44,1059,81],
 [-27,1056,87],[-9,1063,94],[3,1081,96],[15,1095,96],[24.92,1085.98,93.67]].map(p=>V(...p))];
const curve=new T.CatmullRomCurve3(knots);
curve.arcLengthDivisions=1200;
const lengths=curve.getLengths(),zero=lengths[200],port=lengths[500]-zero,last=lengths[1000]-zero;
const frames=Array.from({length:1380},(_,i)=>{
 const s=i*.125-20,u=clamp((s+zero)/curve.getLength(),0,1);
 const c=curve.getPointAt(u),dir=curve.getTangentAt(u);
 const across=dir.clone().cross(zAxis).normalize(),up=across.clone().cross(dir).normalize();
 return {c,across,up};
});
function at(s,x=0,y=0,out=V()){
 const k=clamp((s+20)*8,0,frames.length-1.001),i=Math.floor(k),a=frames[i],b=frames[i+1],f=k-i;
 return out.lerpVectors(a.c,b.c,f).addScaledVector(a.across,(1-f)*x).addScaledVector(b.across,f*x)
  .addScaledVector(a.up,(1-f)*y).addScaledVector(b.up,f*y);
}
function travel(t){
 return (port-6)*step(t,114,122)+6*step(t,122,146)+12*step(t,146,155)
  +14*step(t,155,164)+(last-port-26)*step(t,164,200);
}
const green=0x0fe97e,blue=0x14afff;
function organ(g,color,alpha,parent){
 if(!g.attributes.normal)g.computeVertexNormals();
 const mat=tissue(color,.025,.39);
 mat.depthWrite=false;mat.transparent=true;mat.opacity=alpha;
 const mesh=new T.Mesh(g,mat);parent.add(mesh);return mesh;
}
// Shade a thin inset of each duct's own lumen. Interpolate phase along
// the guide so fluid follows the source mesh, including pancreatic branches.
function flow(parent,mesh,guide,color){
 const geometry=mesh.geometry.clone(),p=geometry.attributes.position,n=geometry.attributes.normal;
 const a=guide.map(p=>V(...p)),progress=[],d=[0],v=V(),w=V();
 for(let j=1;j<a.length;j++)d.push(d[j-1]+a[j-1].distanceTo(a[j]));
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);
  let best=Infinity,s=0;
  for(let j=1;j<a.length;j++){
   const side=w.subVectors(a[j],a[j-1]),u=clamp(v.clone().sub(a[j-1]).dot(side)/side.lengthSq(),0,1);
   const r=side.multiplyScalar(u).add(a[j-1]).distanceToSquared(v);
   if(r<best){best=r;s=mix(d[j-1],d[j],u)}
  }
  progress.push(s/d.at(-1));
  p.setXYZ(i,v.x-.055*n.getX(i),v.y-.055*n.getY(i),v.z-.055*n.getZ(i));
 }
 geometry.setAttribute('along',new T.Float32BufferAttribute(progress,1));
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{front:{value:0},tail:{value:0},ink:{value:new T.Color(color)}},
 vertexShader:`attribute float along;varying float u;varying vec3 N;
 void main(){u=along;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying float u;varying vec3 N;uniform float front,tail;uniform vec3 ink;
 void main(){
  float lag=front-u;
  if(lag<0.||tail>u)discard;
  float crest=1.-smoothstep(0.,.08,lag);
  float shine=.62+.36*abs(normalize(N).z)+.19*cos(lag*33.);
  gl_FragColor=vec4(ink*shine+vec3(.32)*crest,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }`});
 const fill=new T.Mesh(geometry,material);parent.add(fill);
 return (front,tail)=>{
  fill.visible=front>0&&tail<1;
  material.uniforms.front.value=front;material.uniforms.tail.value=tail;
 };
}
function glands(root,parts,panDuct){
 const liver=organ(parts.liver,0xb84b44,.36,root),gall=organ(soften(parts.gall,.06),0x8bc866,.33,root);
 const pancreas=organ(parts.pancreas,0xffae6f,.38,root);
 const bile=organ(soften(parts.bile,.025),0xa2dc84,.33,root);
 const pan=organ(panDuct,0x89d4ff,.25,root);
 // Same missing common hepatic duct segment as the overview (lumen.js).
 const hepatic=[[-24,1182,98],[-20,1177,102],[-17,1169,99],[-14.9,1154.5,93]];
 const segment=organ(new T.TubeGeometry(new T.CatmullRomCurve3(hepatic.map(p=>V(...p))),24,1.46,12,false),0x9bb979,.35,root);
 const fromLiver=flow(root,segment,hepatic,green);
 const bileWay=[[-30.2,1157.8,92.9],[-24,1161.5,92],[-17,1159,93],[-14.9,1154.5,93],
  ...liquids[0][3].slice(4,-1),[-57.55,1090.5,82.9]];
 const bileFlow=flow(root,bile,bileWay,green);
 const panFlow=flow(root,pan,liquids[1][3].slice(0,-1),blue);
 const reservoir=new T.Mesh(gall.geometry,new T.MeshStandardMaterial({color:0x3cca78,roughness:.21,side:T.DoubleSide}));
 root.add(reservoir);
 const neck=V(-30.2,1157.8,92.9);
 return t=>{
  const fill=step(t,122,126),drain=step(t,127,134),tank=fill-.76*drain;
  const a=step(t,118,122)*(1-step(t,125,130)),b=step(t,133,136)*(1-step(t,139,143));
  liver.material.opacity=.055+.31*a;pancreas.material.opacity=.12+.34*b;
  liver.material.emissive.setHex(0x3d170e).multiplyScalar(a);
  pancreas.material.emissive.setHex(0x444536).multiplyScalar(b);
  gall.scale.setScalar(.79+.21*tank);gall.position.copy(neck).multiplyScalar(1-gall.scale.x);
  reservoir.scale.setScalar(.91*gall.scale.x);
  reservoir.position.copy(neck).multiplyScalar(1-reservoir.scale.x);
  reservoir.material.color.setHex(0xa4ff91).lerp(new T.Color(0x26bf63),step(t,124,127));
  reservoir.material.transparent=true;reservoir.material.opacity=.16+.77*tank;
  fromLiver((t-120)/2,(t-124)/2);
  // Junction at 21% of the measured duct. Reverse only the cystic portion.
  if(t<127)bileFlow(t<122?-1:.215, .215*(1-step(t,122,124)));
  else bileFlow((t-127)/6.2,(t-138)/7);
  panFlow((t-136)/8,(t-145)/6);
 };
}
// Continue the actual second portion from 3A. Re-evaluate its surface at
// each frame rather than transporting the previous frame's vertices.
function chyme(parent,initial){
 const mesh=new T.Mesh(initial.geometry.clone(),blendMaterial());
 mesh.material.opacity=initial.material.opacity;mesh.frustumCulled=false;mesh.renderOrder=-1;parent.add(mesh);
 const attr=mesh.geometry.attributes.position,tmp=V(),origin=V();
 return (t,s)=>{
  const p=initial.geometry.attributes.position,join=step(t,114,117.8),mixing=step(t,132,154);
  mesh.material.userData.clock.value=t;
  mesh.material.color.setHex(0xc67e32).lerp(new T.Color(0xcb842d),mixing);
  for(let i=0;i<p.count;i++){
   const u=Math.floor(i/23)/52,angle=(i%23)*tau/22;
   const r=Math.sqrt(4*u*(1-u))*(1+.115*Math.sin(4*angle+u*27+t*2)+.06*Math.cos(angle*7+u*39+t))*(2.76+.58*mixing);
   const phase=angle+(t-114)*.67+u*2;
   const x=Math.cos(phase)*r+.6*Math.sin(5*u+t*.63),y=Math.sin(phase)*r*.82-.85+.52*Math.cos(8*u-t);
   at(s+(.5-u)*(15+4*mixing),x,y,tmp);
   origin.fromBufferAttribute(p,i).lerp(tmp,join);
   attr.setXYZ(i,origin.x,origin.y,origin.z);
  }
  attr.needsUpdate=true;mesh.geometry.computeVertexNormals();
 };
}
function secretion(parent,color,which){
 const mat=new T.MeshPhysicalMaterial({color,transparent:true,opacity:.82,depthWrite:false,roughness:.18,clearcoat:.7,emissive:color,emissiveIntensity:.15});
 const m=new T.InstancedMesh(new T.SphereGeometry(1,12,8),mat,68),o=new T.Object3D();
 m.frustumCulled=false;parent.add(m);
 const dir=V(),along=V(0,1,0);
 const entry=which?V(-52.7,1092,79.35):V(-55.2,1091,79.45);
 return (t,s)=>{
  m.count=0;
  for(let i=0;i<68;i++){
   const born=(which?144:133.2)+i*(which?.11:.24),age=t-born;
   if(age<=0||age>=13)continue;
   const turn=i*.64+age*1.21+which*2.4;
   const k=step(age,0,2),fade=1-step(age,6,13);
   const r=(.2+.25*(.5+.5*Math.sin(i*93)))*fade*step(age,0,.7);
   const span=(i/68-.5)*11;
   const f=3.05+.48*Math.sin(turn*1.8);
   at(s+span+Math.sin(turn)*1.3,Math.cos(turn)*f,Math.sin(turn)*f-.3,o.position);
   // Stretch each translucent parcel along the local swirl.
   at(s+span+1.4,Math.cos(turn+.7)*f,Math.sin(turn+.7)*f-.3,dir);
   dir.sub(o.position).normalize();o.quaternion.setFromUnitVectors(along,dir);
   o.position.lerp(entry,1-k);o.scale.set(r,r*(1.25+1.65*k),r*.8);
   o.updateMatrix();m.setMatrixAt(m.count++,o.matrix);
  }
  m.instanceMatrix.needsUpdate=true;
 };
}
// The magnified droplet divides into 8 equal droplets with the same total
// oil volume. The glycerol-fatty acid bonds are unchanged at this scale.
function emulsion(parent){
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,32,20),new T.MeshPhysicalMaterial({
  color:0xffab24,roughness:.2,clearcoat:1,clearcoatRoughness:.13,emissive:0x6c2602,emissiveIntensity:.43}),9);
 const salts=new T.InstancedMesh(new T.SphereGeometry(1,9,6),new T.MeshStandardMaterial({color:green,emissive:0x0f7033}),144);
 for(const m of [drops,salts]){m.frustumCulled=false;parent.add(m)}
 const o=new T.Object3D(),v=V(),dir=V();
 return (t,s)=>{
  drops.visible=salts.visible=t>=152&&t<164;
  if(!drops.visible)return;
  const zoom=step(t,152,154)*(1-step(t,162.8,164)),f=step(t,155,160);
  drops.count=salts.count=0;
  for(let i=0;i<9;i++){
   const r=1.38*zoom*Math.cbrt(i?f/8:1-f);
   if(r<.001)continue;
   const a=i*Math.PI/4+.14*t+.06*Math.sin(i*3+t),d=i?(1.12+(1.45+.21*Math.cos(i*3+t))*f):0;
   const c=at(s-10.24+.33*Math.cos(2*a),d*Math.cos(a),.32+d*Math.sin(a));
   o.position.copy(c);o.scale.setScalar(r);o.updateMatrix();drops.setMatrixAt(drops.count++,o.matrix);
   for(let j=0;j<16;j++){
    const angle=j*2.4+i,cos=1-(j+.5)/8;
    dir.setFromSphericalCoords(r+.055,Math.acos(cos),angle+.33*t);
    o.position.copy(v.copy(c).add(dir));o.scale.setScalar(.075*zoom*step(t,153,155));
    o.updateMatrix();salts.setMatrixAt(salts.count++,o.matrix);
   }
  }
  drops.instanceMatrix.needsUpdate=salts.instanceMatrix.needsUpdate=true;
 };
}
function cameraPose(t,s,side,camera){
 if(side){
  const shots=[
   [114,-13,1123,98,98,-.56],[120,-24,1163,87,202,-.18],
   [124,-33,1147,103,130,-.12],[127,-36,1142,99,86,-.12],
   [133,-36,1121,91,108,-.12],[135,2,1119,84,138,-.1],
   [139,5,1117,85,105,-.02],[145,-45,1098,83,65,.12],
   [151,-52,1092,78,54,.22],[161,-45,1074,81,87,.12],
   [180,-16,1088,83,140,0],[200,-8,1080,86,124,-.17]
  ];
  let i=1;while(i<shots.length-1&&shots[i][0]<t)i++;
  const a=shots[i-1],b=shots[i],f=step(t,a[0],b[0]);
  const [,x,y,z,h,yaw]=a.map((n,j)=>mix(n,b[j],f));
  const q=V(x,y,z).sub(offset),d=Math.max(h,h*1.35/camera.aspect)/.63;
  camera.position.set(d*Math.sin(yaw),.085*d,d*Math.cos(yaw)).add(q);camera.up.set(0,1,0);camera.lookAt(q);
  camera.fov=35;camera.near=.25;camera.far=1800;
 }else{
  const k=step(t,114,119),zoom=step(t,151,155)*(1-step(t,162.8,164));
  const eye=at(s-16-zoom*1.76),focus=at(s,0,-.15+1.03*zoom);
  camera.position.lerp(eye.sub(offset),k);
  camera.up.set(0,1,0).lerp(zAxis,k).normalize();
  camera.lookAt(gastricPoint(-43,-3.2).lerp(focus,k).sub(offset));
  camera.fov=77+4*k-11*zoom;camera.near=.1;camera.far=440;
 }
 camera.updateProjectionMatrix();
}
export function duodenumStage(parts,foregut){
 const {atlas,panDuct,stomach,tube,stomachMat,external}=foregut;
 const root=new T.Group(),outside=new T.Group();atlas.add(root);root.add(outside);root.visible=false;
 const show=glands(outside,parts,panDuct),bile=secretion(root,green,0),pan=secretion(root,blue,1),oil=emulsion(root);
 let portion;
 return (t,side,camera,state)=>{
  root.visible=t>=114;
  stomachMat.opacity=.37;external.opacity=.48;
  if(!root.visible)return state;
  const s=travel(t);
  outside.visible=side;state.pool.visible=state.portion.visible=false;
  if(!portion)portion=chyme(root,state.portion);
  portion(t,s);bile(t,s);pan(t,s);oil(t,s);
  if(side){
   show(t);
   const fade=step(t,114,120);
   stomachMat.opacity=mix(.37,.052,fade);external.opacity=mix(.48,.064,fade);
   stomach.renderOrder=tube.renderOrder=0;
  }
  cameraPose(t,s,side,camera);
  return {p:at(s).sub(offset),inside:!side,s};
 };
}
