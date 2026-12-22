import * as T from 'three';
import {tissueSpace,network} from './villus-vessels.js?v=4c1';
const {PI,sin,cos}=Math,step=T.MathUtils.smoothstep,mix=T.MathUtils.lerp;
const V=()=>new T.Vector3();
const fatHeight=.654;

// Columnar cells on the flanks and rounded apex. Fade the near and far faces to expose
// the interior, keeping the layer in profile as the observer rotates.
function lining(root,at){
 // Rings converge at the tip. Space them by surface distance and
 // reduce the cell count with circumference to keep a single layer.
 const rings=Array.from({length:53},(_,j)=>[.035+j*.017,48]);
 rings.push([.935,46],[.950,43],[.963,39],[.974,34],[.983,29],
  [.990,23],[.995,17],[.9983,11],[.9998,5]);
 const count=rings.reduce((sum,[,cols])=>sum+cols,0);
 function layer(color,nucleus){
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,
   uniforms:{tint:{value:new T.Color(color)},visibility:{value:0}},
   vertexShader:`
    varying float edge,light;
    void main(){
     vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);
     vec3 axis=normalize(normalMatrix*instanceMatrix[2].xyz);
     edge=1.-smoothstep(.065,.37,abs(dot(axis,normalize(p.xyz))));
     light=.63+.36*dot(normalize(normalMatrix*mat3(instanceMatrix)*normal),normalize(vec3(-.6,.7,.6)));
     gl_Position=projectionMatrix*p;
    }`,
   fragmentShader:`
    varying float edge,light;
    uniform vec3 tint;uniform float visibility;
    void main(){
     gl_FragColor=vec4(tint*light,visibility*edge);
     #include <colorspace_fragment>
    }`
  });
  const m=new T.InstancedMesh(new T.SphereGeometry(1,7,5),mat,count);
  m.instanceMatrix.setUsage(T.DynamicDrawUsage);m.frustumCulled=false;
  m.renderOrder=nucleus?5:3;root.add(m);return m;
 }
 const cells=layer(0xffb18d,false),nuclei=layer(0x822859,true);
 const p=V(),z=V(),x=V(),y=V(),tmp=V(),rise=V(),m=new T.Matrix4();
 return fade=>{
  cells.material.uniforms.visibility.value=.73*fade;
  nuclei.material.uniforms.visibility.value=.85*fade;
  let k=0;
  for(let j=0;j<rings.length;j++){
   const [h,cols]=rings[j],bend=step(h,.88,1);
   for(let i=0;i<cols;i++,k++){
    const a=2*PI*(i+.5*(j%2))/cols;
    at(h,a,.90,p);at(h,a,1,z).sub(p);
    at(h,a+PI/cols,.90,x).sub(p);
    if(bend>0){
     // The outward normal turns towards the apex instead of collapsing
     // radially to zero. Keep the apical end on the animated surface.
     tmp.copy(p).add(z);
     at(rings[j-1][0],a,1,rise);
     rise.subVectors(tmp,rise);
     rise.cross(x).normalize().multiplyScalar(.0125);
     z.lerp(rise,bend);
     p.copy(tmp).sub(z);
     x.addScaledVector(z,-x.dot(z)/z.lengthSq());
    }
    y.crossVectors(z,x).normalize().multiplyScalar(.0083);
    cells.setMatrixAt(k,m.makeBasis(x,y,z).setPosition(p));
    tmp.copy(p).addScaledVector(z,-.4);
    nuclei.setMatrixAt(k,m.makeBasis(x.multiplyScalar(.52),y.multiplyScalar(.53),z.multiplyScalar(.35)).setPosition(tmp));
   }
  }
  cells.instanceMatrix.needsUpdate=nuclei.instanceMatrix.needsUpdate=true;
 };
}
function cargo(root){
 const bead=new T.SphereGeometry(1,22,14);
 const hex=new T.CylinderGeometry(1,1,.62,6);hex.rotateX(PI/2);
 function group(name){const g=new T.Group();g.name=name;root.add(g);return g}
 function part(g,geom,col,size,order=7,opacity=1){
  const m=new T.Mesh(geom,new T.MeshPhongMaterial({color:col,emissive:col,
   emissiveIntensity:.32,shininess:46,transparent:true,opacity,depthWrite:false,toneMapped:false}));
  m.scale.setScalar(size);m.renderOrder=order;g.add(m);return m;
 }
 function token(g,geo,color,r){
  part(g,geo,0x43152c,r*1.17,6);
  part(g,geo,color,r);
  const shine=part(g,bead,0xfff4da,.18*r,8,.76);
  shine.position.set(-.32*r,.35*r,.72*r);
 }
 const sugar=group('glucose'),amino=group('amino'),fat=group('lipids'),starch=group('starch');
 token(sugar,hex,0xffdd43,.021);token(amino,bead,0xc68aff,.021);
 for(let i=0;i<9;i++){
  const a=i-4,node=new T.Group();starch.add(node);
  node.position.set(.032*a,.021*sin(a*1.15),.018*cos(a));node.rotation.y=sin(a)*.38;
  token(node,hex,0xffbb36,.014);
  if(i){
   const prev=starch.children[i-1].position;
   const link=part(starch.children[i],bead,0xf4aa32,.004,6);
   link.position.subVectors(prev,node.position).multiplyScalar(.5);
   link.scale.z=link.position.length();link.quaternion.setFromUnitVectors(V().set(0,0,1),link.position.clone().normalize());
  }
 }
 // Two free chains and a monoacylglycerol converge on one backbone.
 const parts=[-1,0,1].map(i=>{
  const arm=new T.Group();fat.add(arm);
  for(let j=0;j<6;j++){
   const beadlet=part(arm,bead,0xff8b26,.0053);
   beadlet.position.set(.008*j-.016,.0023*(j%2),0);
  }
  const head=part(arm,bead,0xffdf82,.006,8);
  head.position.x=-.021;if(!i)head.scale.y*=2.8;
  return arm;
 });
 const coat=new T.Group();fat.add(coat);
 part(coat,bead,0xfff2bc,.031,9,.48);
 for(let i=0;i<30;i++){
  const v=1-2*(i+.5)/30,q=.03*Math.sqrt(1-v*v);
  const dot=part(coat,bead,i%5?0xffedb1:0xffac72,.0047,10);
  dot.position.set(q*cos(i*2.4),.03*v,q*sin(i*2.4));
 }
 return {sugar,amino,fat,parts,coat,starch};
}
export function absorption(root,focus){
 const at=tissueSpace(focus),net=network(root,at),epithelium=lining(root,at);
 const {sugar,amino,fat,parts,coat,starch}=cargo(root);
 const sun=new T.DirectionalLight(0xfff6e8,2.05);sun.position.set(-2,4,3);
 root.add(sun,new T.HemisphereLight(0xfffaf7,0xffb1c0,1.48));
 focus.name='absorptive villus';focus.renderOrder=4;
 const mat=focus.material;mat.transparent=true;mat.depthWrite=false;mat.defines.UPTAKE=1;
 function soluble(obj,route,s,compare){
  const enter=compare?4:3,flow=compare?8:6.5,end=compare?16:14;
  const p=obj.position;
  if(s<enter)route.entry(mix(compare?2.48:2.88,1,step(s,0,enter)),p);
  else if(s<flow)route.entry(mix(1,route.r,step(s,enter,flow)),p);
  else if(s<9.5)route.cross(step(s,flow,9.5),p);
  else route.drain(compare?.62*step(s,9.5,12)+.38*step(s,12,16):step(s,9.5,end),p);
  obj.rotation.y=.37*sin(s*1.7);
  obj.scale.setScalar((1-.31*step(s,enter-1,flow))*(1-step(s,end-1,end)));
 }
 return t=>{
  // Revisit the lacteal without repeating digestion.
  const departure=t>=310;
  if(t>=339)t=291.5+6.5*step(t,339,342);
  const open=step(t,240.7,243);
  mat.uniforms.opacity.value=1-.905*open;
  const lipid=t>=278&&t<298;
  net.update(lipid);epithelium(open);
  sugar.visible=t>=250&&t<264||t>=298;
  amino.visible=t>=264&&t<278;fat.visible=lipid;starch.visible=t>=298&&!departure;
  if(sugar.visible)soluble(sugar,net.glucose,t-(t>=298?298:250),t>=298);
  if(amino.visible)soluble(amino,net.amino,t-264,false);
  if(starch.visible){
   at(.52+.016*sin(t*1.6),PI-.22,2.35+.16*cos(t),starch.position);
   starch.rotation.set(.23*sin(t),.16,.94+.15*sin(t));
  }
  if(!lipid)return;
  if(t<291.5){
   const r=2.54-1.54*step(t,278,282)-.115*step(t,282,283)-.085*step(t,287,288)-.80*step(t,288,291.5);
   at(fatHeight,.31,r,fat.position);
  }else net.lacteal.at((fatHeight+.045)/.85*(1-step(t,291.5,298)),fat.position);
  const join=step(t,282.3,284.7),wrap=step(t,285,286.6);
  parts.forEach((arm,j)=>{
   const i=j-1;arm.position.set(Math.abs(i)*.019*(1-join)-.005*join*(1-wrap),i*mix(.043,.010,join),0);
   arm.rotation.z=i*.46*(1-join);
  });
  coat.visible=wrap>0;coat.scale.setScalar(wrap);
  fat.rotation.y=.45*sin(t*1.8);
  fat.scale.setScalar((1-.42*step(t,280,282))*(1-step(t,297,298)));
 };
}
// Zoom on the entry site, then return to the whole villus before drainage.
export function uptakeShot(t){
 if(t>=310){
  const u=t<339?step(t,310,314):step(t,339,342);
  return [mix(.65,.54,u),0,mix(1.28,2.72,u),.04+.28*u,.125+.17*u,.25,.025];
 }
 const lipid=t>=278&&t<298,aa=t>=264&&t<278;
 const s=t-(lipid?278:aa?264:250);
 const zoom=t<250||t>=298?0:step(s,0,3)*(1-step(s,lipid?11:6,lipid?14:9));
 const y=lipid?.79:aa?.65:.85;
 return [mix(.65,y,zoom),0,mix(1.28,lipid?.345:.465,zoom),mix(.04,lipid?-.23:aa?-.41:.36,zoom),.125,zoom>.52?.1:.25,
  mix(.025,lipid?.148:aa?.127:-.055,zoom)];
}
