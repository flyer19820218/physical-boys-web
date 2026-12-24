// Local teaching model of the gastric surface. The secreted film and ions
// are magnified independently of the epithelial cells. Reuse one renderer.
import * as T from 'three';
import {V,patch,tissue,step} from './oral-rig.js?v=joint1';
export function microscope(renderer,scene,overview){
 const world=new T.Scene(),eye=new T.PerspectiveCamera(31,1,.1,100);
 world.background=new T.Color(0x38191d);world.environment=scene.environment;world.environmentIntensity=.25;
 const sun=new T.DirectionalLight(0xfff1de,2.1);sun.position.set(-3,6,5);
 const back=new T.DirectionalLight(0xa0f5ff,1.6);back.position.set(1,3,-3);
 world.add(sun,back,new T.HemisphereLight(0xffdfcf,0xeb8779,1.28));
 const tau=Math.PI*2;
 const relief=(x,z)=>.17*Math.sin(.66*x+z*.28)+.09*Math.sin(1.73*x+.39*z)-.055*z;
 let seed=137;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const box=new T.Object3D(),color=new T.Color();
 function instances(geometry,mat,max){
  const m=new T.InstancedMesh(geometry,mat,max);m.frustumCulled=false;m.count=0;world.add(m);return m;
 }
 function put(m,x,y,z,w,h,d,tint){
  box.position.set(x,y,z);box.scale.set(w,h,d);box.updateMatrix();
  m.setMatrixAt(m.count,box.matrix);m.setColorAt(m.count++,color.set(tint));
 }
 const cellShape=patch(16,12,(u,v)=>{
  const a=tau*u,f=Math.sin(Math.PI*v)**.21;
  const r=f*.54*(1+.07*Math.sin(7*v)+.032*Math.cos(a*6));
  return V(Math.cos(a)*r,v*2.15-2.15,Math.sin(a)*r);
 });
 const sphere=new T.SphereGeometry(1,12,8);
 const cells=instances(cellShape,tissue(0xffffff,.012,.38),240);
 const nuclei=instances(sphere,tissue(0xffffff,.008,.34),240);
 const vesicles=instances(new T.SphereGeometry(1,8,5),tissue(0xffffff,.006,.26),1200);
 for(let j=0;j<6;j++)for(let i=-11;i<=11;i++){
  const x=i+.5*(j%2),z=-.86*j,y=relief(x,z)+.1*rand(),h=.98+.08*rand();
  put(cells,x,y,z,1,h,1,[0xdc756f,0xde8179,0xeb9683,0xd4787b][Math.floor(rand()*4)]);
  put(nuclei,x-.05,y-1.39*h,z+.39,.257,.37,.2,rand()>.5?0x863f68:0x743d60);
  for(let n=0;n<5;n++){
   const r=.08+.056*rand();
   put(vesicles,x+.48*(rand()-.5),y-.22-.54*rand(),z+.43,r,r*1.12,r,rand()>.5?0xf6bd9b:0xf29a82);
  }
 }
 const jelly=new T.MeshPhysicalMaterial({color:0x23eaca,roughness:.23,clearcoat:.74,transparent:true,
  side:T.DoubleSide,depthWrite:false,opacity:.53});
 const top=(x,z)=>1.42+relief(x,z)+.068*Math.sin(3.7*x+z);
 function film(fn){
  const m=new T.Mesh(patch(132,22,fn),jelly);world.add(m);
 }
 film((u,v)=>{const x=22*u-11,z=.53-v*5.02;return V(x,top(x,z),z)});
 film((u,v)=>{const x=22*u-11;return V(x,relief(x,0)-.23+v*(top(x,.53)-relief(x,0)+.23),.53)});
 const acid=instances(sphere,new T.MeshStandardMaterial({roughness:.2,emissive:0x6a3101}),80);
 const buffer=instances(sphere,new T.MeshStandardMaterial({roughness:.23,emissive:0x016475}),80);
 const pairs=Array.from({length:64},(_,i)=>[i%16-7.5+rand()*.45,.32-1.76*Math.floor(i/16),rand(),.6+.38*rand()]);
 const size=new T.Vector2();
 return elapsed=>{
  acid.count=buffer.count=0;
  for(const [x,z,phase,h] of pairs){
   const f=(elapsed*.32+phase)%1,r=.114*step(f,0,.11)*(1-step(f,.78,.9)),y=relief(x,z);
   const approach=1-step(f,.06,.87),dx=.48*Math.sin(f*6.28+phase*18)*approach;
   put(acid,x+dx,y+h+2.36*approach,z,r,r,r,0xffb536);
   put(buffer,x-dx,y+h-(h+.06)*approach,z,r*1.22,r*1.22,r*1.22,0x73eeff);
  }
  for(const m of [acid,buffer]){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true}
  const {x:w,y:h}=renderer.getSize(size);
  eye.aspect=w/h;eye.position.set(0,2.48,11.7);eye.lookAt(0,.35,-1.6);eye.updateProjectionMatrix();
  renderer.render(world,eye);
  const inset=Math.min(w*.22,h*.41),gap=10;
  const aspect=overview.aspect;
  overview.aspect=1.19;
  overview.position.set(-48,-342,210);
  overview.up.set(0,1,0);overview.lookAt(31,-366,-22);
  overview.fov=34;overview.updateProjectionMatrix();
  renderer.setViewport(gap,h-inset-gap,inset*1.19,inset);
  renderer.setScissor(gap,h-inset-gap,inset*1.19,inset);renderer.setScissorTest(true);
  renderer.render(scene,overview);
  overview.aspect=aspect;overview.updateProjectionMatrix();
  renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);renderer.setScissor(0,0,w,h);
 };
}
