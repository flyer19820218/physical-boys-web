// Continuation of the oral scene. All coordinates are atlas mm, translated
// into the oral rig's frame. The food and camera share the same centreline.
import * as T from 'three';
import {GLTFLoader} from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {V,step,mix,clamp,patch,soften,change,tissue} from './oral-rig.js?v=joint1';
import {waypoints} from './paths.js?v=joint1';
import {passage} from './lumen.js?v=joint1';
import {origin,at,pose as cardia} from './transit.js';
import {joinable,stitch,reach,rims,thin,pharynxLining} from './joints.js?v=joint1';
import {tissue as lining} from './tissue.js?v=1a2';

const offset=V(0,1530,112),local=p=>p.clone().sub(offset),join=local(origin);
const entry=[0,1475,57];
const throat=new T.CatmullRomCurve3([
 [0,1532.4,106],[0,1537.5,95],[0,1537,84],[0,1532,76],
 [0,1524,71.5],[0,1515,69.7],[0,1505,66.6],[0,1497,64.3],
 [0,1487,61],[0,1480,59],entry
].map(p=>V(...p)));
const wave=x=>Math.exp(-x*x);
const rise=t=>step(t,34.2,36.7)*(1-step(t,40.5,43.2));
const fold=t=>step(t,35.1,37.3)*(1-step(t,40.35,42.4));
const rear=V(0,0,-1);
const glb=name=>new URL(name+'.glb',import.meta.url).href;

// Each atlas cross-section gets its own reference centre. The bulge
// travels with the bite and the circular contraction follows behind.
function esophagealWall(g,route,ends){
 const p=g.attributes.position,rest=p.array.slice(),row=[];
 const axis=Array.from({length:301},(_,i)=>{const q=V();route.sample(i*route.length/300,q);return q});
 for(let i=0;i<p.count;i++){
  const y=p.getY(i);
  let k=0;while(k<299&&axis[k+1].y>y)k++;
  const a=axis[k],b=axis[k+1],f=clamp((a.y-y)/(a.y-b.y||1),0,1);
  row.push({x:mix(a.x,b.x,f),z:mix(a.z,b.z,f),s:(k+f)*route.length/300,edge:step(Math.min(ends[i],40),.5,11)});
 }
 function deform(d,t){
  for(let i=0;i<p.count;i++){
   const {x,z,s,edge}=row[i],u=s-d;
   const k=1+edge*(.41*wave(u/13)+.14*wave((u-15)/12)-.59*wave((u+17)/6.7));
   p.setXYZ(i,x+(rest[3*i]-x)*k,rest[3*i+1],z+(rest[3*i+2]-z)*k);
  }
  p.needsUpdate=true;g.computeVertexNormals();
 }
 return {g,deform};
}

export async function preparePassage(){
 const loader=new GLTFLoader();
 const [fore,air,profiles]=await Promise.all([loader.loadAsync(glb('foregut_v2')),loader.loadAsync(glb('trachea')),
   fetch(new URL('clearance.json?v=joint1',import.meta.url)).then(r=>r.json())]);
 const route=passage(2,[entry,...waypoints([[0,0,0]])[1][2]].map(p=>V(...p)),profiles[1]);
 const eso=fore.scene.getObjectByName('eso').geometry,gastric=fore.scene.getObjectByName('gastric').geometry;
 for(const g of [eso,gastric])g.computeVertexNormals();
 // Distance from either rim. Both joints stay closed while the wave passes.
 const wall=esophagealWall(eso,route,reach(eso,rims(eso),41));
 const trachea=air.scene.getObjectByName('trachea').geometry;
 const length=route.length;
 function center(s){
  const v=V();route.sample(s,v);
  if(s>length-44)v.lerp(at(s-length).add(origin),step(s,length-44,length-28));
  return local(v);
 }
 function position(t){
  const l=rise(t),f=fold(t);
  let d=-40,p;
  if(t<=41){
   const u=t<=35?.423*step(t,30,37.3):0;
   // A single continuous slide over the tongue, then down the pharynx.
   const h=t<=35?u:mix(.423*step(35,30,37.3),1,(t-35)/6);
   p=local(throat.getPointAt(h));
   d=-throat.getLength()*(1-h);
  }else{
   // End the last 10 s on the same path and at the same pace as demo 1A.
   const u=clamp((t-41)/15,0,1);
   d=t<56?(length-26)*(u-.71*u*(1-u)*(1-2*u)):length+cardia((t-56)/10).s;
   p=center(d);
  }
  return {d,p,l,f};
 }
 function attach(scene,rig){
  const layer=new T.Group();scene.add(layer);
  const mesh=(g,mat,group=layer)=>{
   g.computeVertexNormals();const m=new T.Mesh(g,mat);group.add(m);return m;
  };
  const soft=(color,opacity)=>{
   const mat=tissue(color,.029,.35);
   mat.transparent=true;mat.depthWrite=false;mat.opacity=opacity;
   return mat;
  };
  const atlas=new T.Group();layer.add(atlas);atlas.position.copy(offset).negate();
  const pharynx=mesh(rig.parts.pharynx,joinable(soft(0xe88576,.34)),atlas);
  const epi=mesh(soften(soften(rig.parts.epiglottis),.12),tissue(0xffbc62,.024),atlas);
  const wind=mesh(soften(trachea,.08),joinable(soft(0x68cfdf,.54)),atlas);
  // Only this stretch of the airway is modelled. Let it run out softly.
  thin(wind.geometry,(x,y)=>step(y,1357,1386));
  // The source trachea ends below the larynx. Bridge only that missing
  // inlet, with a fold at glottic level which closes as the larynx rises.
  // Its lower rows start on the uneven upper rim of the trachea itself.
  const rim=[...rims(wind.geometry)].map(i=>V().fromBufferAttribute(wind.geometry.attributes.position,i))
   .map(p=>({p,a:(Math.atan2((p.z-64.3)/7,p.x/10)/(2*Math.PI)+1)%1})).sort((a,b)=>a.a-b.a);
  const onRim=u=>{
   let k=rim.findIndex(q=>q.a>=u);if(k<0)k=0;
   const b=rim[k],a=rim[(k+rim.length-1)%rim.length],gap=(b.a-a.a+1)%1||1;
   return a.p.clone().lerp(b.p,((u-a.a+1)%1)/gap);
  };
  const inlet=mesh(patch(48,35,(u,v)=>{
   const a=u*Math.PI*2,waist=wave((v-.62)/.105);
   const q=V((10-3*waist)*Math.cos(a),1458+35*v+2*v*Math.sin(a),64.3+9*v+(7-3*waist)*Math.sin(a));
   const f=onRim(u%1);f.y+=35*v;f.z+=9*v;
   return f.lerp(q,step(v,0,.34));
  }),soft(0x68cfdf,.54),atlas);
  const shell=mesh(rig.parts.head,new T.ShaderMaterial({transparent:true,depthWrite:false,
   vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 n;void main(){gl_FragColor=vec4(.38,.77,.86,.032+.23*pow(1.-abs(normalize(n).z),2.));}'}),atlas);
  const external=joinable(soft(0xe57d6b,.48));
  const stomachMat=joinable(soft(0xe17062,.37));
  const tube=mesh(wall.g,external,atlas),stomach=mesh(gastric,stomachMat,atlas);
  const joints=stitch({pharynx,eso:tube,gastric:stomach},[['pharynx','eso',9],['eso','gastric',12]]);
  pharynxLining(pharynx.geometry);
  // Reuse 1A's wet mucosal shader, converting just its lighting coordinates
  // back to the same millimetre frame as its original cardia close-up.
  const inner=lining();inner.uniforms.inside.value=1;
  inner.vertexShader=inner.vertexShader.replace('vP=position;', 'vP=position-vec3(11.,1199.5,70.8);');
  inner.fragmentShader=inner.fragmentShader.replaceAll('cameraPosition','(cameraPosition-vec3(11.,-330.5,-41.2))');
  const up=V(0,0,1),unit=V(1,1,1);
  function move(t,side,flip,camera,carrier){
   const enabled=t>30;
   layer.visible=enabled;
   const state=enabled?position(t):null;
   const inside=enabled&&!side&&!flip&&t>=49;
   rig.setSection(enabled?step(t,30,31.25):0,inside);
   if(!enabled){
    carrier.position.set(0,2.4,-6);carrier.scale.copy(unit);carrier.quaternion.identity();
    camera.up.set(0,1,0);return;
   }
   const {p,l,f,d}=state;
   const k=step(t,30,32),atThroat=step(t,32,36);
   carrier.position.copy(p);
   const tangent=position(Math.min(66,t+.04)).p.sub(position(Math.max(30,t-.04)).p).normalize();
   carrier.quaternion.setFromUnitVectors(rear,tangent).slerp(new T.Quaternion(),1-step(t,30,34));
   const narrow=step(d,-32,-3),grow=step(d,length-5,length+14);
   carrier.scale.set(1-.52*atThroat-.196*narrow+.25*grow,
     1-.37*atThroat-.245*narrow+.33*grow,1-.31*atThroat-.045*narrow+.1*grow);
   // Elevate and advance the larynx. The tip of the epiglottis curves
   // back over the inlet rather than blocking the whole pharynx.
   if(t<48||flip){
    change(epi,(x,y,z,i,v)=>{
     const a=-f*1.61*step(y,1483,1504),dy=y-1491,dz=z-77;
     v.setXYZ(i,x,1491+l*9+dy*Math.cos(a)-dz*Math.sin(a),77+l*8+dz*Math.cos(a)+dy*Math.sin(a));
    });
    change(inlet,(x,y,z,i,v)=>v.setXYZ(i,x*(1-.96*f*wave((y-1479)/4)),y+l*9,z+l*8));
    change(wind,(x,y,z,i,v)=>{
      const rise=l*step(y,1418,1458);v.setXYZ(i,x,y+9*rise,z+8*rise);
    });
    change(pharynx,(x,y,z,i,v)=>{
     const open=wave((y-1494)/18)*step(74-z,0,10),held=step(y,1458,1468);
     v.setXYZ(i,x,y,z+held*(-4*l*open+1.65*l*wave((y-p.y-1543)/7)));
    });
   }
   wall.deform(d,t);joints.normals();
   tube.material=stomach.material=inside?inner:external;
   if(!inside)stomach.material=stomachMat;
   inner.uniforms.bolus.value.copy(p).sub(join);inner.uniforms.radius.value=3;
   wind.visible=inlet.visible=epi.visible=pharynx.visible=shell.visible=!inside&&(t<48||flip);
   if(!inside){
    const fade=flip?1:1-step(t,45.8,48);
    wind.material.opacity=.54*fade;inlet.material.opacity=.54*fade;
    pharynx.material.opacity=.34*fade;
   }
   joints.paint();
   if(inside){
    const eye=center(d-(10.8+2.7*grow));
    camera.up.copy(up);camera.position.copy(eye);camera.lookAt(p);
    camera.near=.15;camera.fov=58;camera.far=440;
   }else{
    const long=step(t,40,47),wide=step(t,44,48)*(1-step(t,54,60));
    const span=flip?556:side?145+215*wide:96+13*long+24*wide;
    const target=flip?V(0,-178,-44):side?p.clone().lerp(V(0,-28,-20),1-step(t,38,44)).lerp(V(0,-192,-60),wide*.81):p.clone().add(V(0,-11*(1-long),-3));
    const yaw=flip?-1.25:mix(-1.57,-.3,step(t,47,57));
    const distance=Math.max(span,flip?192/(.42*camera.aspect):span*1.24/camera.aspect)/.63;
    const goal=V(distance*Math.sin(yaw),0,distance*Math.cos(yaw)).add(target);
    if(t<32&&!side&&!flip){
     const a=mix(-.157,yaw,k),el=.297*(1-k);
     const q=V(0,2,-6).lerp(target,k);
     camera.position.setFromSphericalCoords(mix(camera.position.distanceTo(V(0,2,-6)),distance,k),Math.PI/2-el,a).add(q);
     camera.lookAt(q);
     camera.near=mix(camera.near,.25,k);
    }else{
     camera.position.copy(goal);camera.up.set(0,flip?-1:1,0);camera.lookAt(target);
     camera.near=.25;
    }
    camera.fov=35;camera.far=1800;
   }
   camera.updateProjectionMatrix();
   return {p,inside,d,l,f};
  }
  move.foregut={joints:[joints],panDuct:fore.scene.getObjectByName('panDuct').geometry,atlas,stomach,tube,inner,external,stomachMat,duodenum:fore.scene.getObjectByName('duodenum').geometry};
  return move;
 }
 return {position,center,wall,length,attach};
}
