// Atlas coordinates in mm. Origin at the occlusal plane between the molars.
import * as T from 'three';
import {GLTFLoader} from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {joinable} from './joints.js?v=joint1';
export const V=(...args)=>new T.Vector3(...args);
export const mix=T.MathUtils.lerp,clamp=T.MathUtils.clamp,step=(t,a,b)=>T.MathUtils.smoothstep(t,a,b);
export const times=[0,5,9,17,23,30];
export function pose(t){
 const chew=clamp((t-9)/12,0,1);
 const cycles=chew*8,contact=Math.sin(Math.PI*cycles)**2;
 const hold=step(t,8,9)*(1-step(t,21,23));
 const open=.389-.14*step(t,4,9)-.194*contact*hold-.115*step(t,21,26);
 const shift=1.35*Math.sin(cycles*Math.PI*2)*hold;
 const route=step(t,5.8,9)*(1-step(t,23,27.6));
 const slide=step(t,0,5),release=step(t,4.6,6.6);
 const swallow=step(t,26,30),wet=step(t,3,22),gather=step(t,22.7,28);
 const scooped=79-65*slide;
 const center=V(-22.7*route,-16.5+3*slide+1.8*release,scooped-12*step(t,5.7,9)-8*gather);
 const spoonZ=scooped+77*step(t,5.1,7.25);
 return {t,center,open,shift,contact,cycles,route,release,wet,gather,swallow,spoonZ,slide};
}
// Split the atlas by connected component. A plane cut would split tooth roots.
function separate(g){
 const p=g.attributes.position,ix=g.index.array,parent=Int32Array.from({length:p.count},(_,i)=>i);
 const root=i=>{while(i!==parent[i])i=parent[i];return i};
 for(let i=0;i<ix.length;i+=3){
  const a=root(ix[i]);parent[root(ix[i+1])]=a;parent[root(ix[i+2])]=a;
 }
 const bottom=new Map();
 for(let i=0;i<p.count;i++){const k=root(i);bottom.set(k,Math.min(bottom.get(k)??Infinity,p.getY(i)))}
 const halves=[[],[]];
 for(let i=0;i<ix.length;i+=3)halves[+(bottom.get(root(ix[i]))<1524)].push(ix[i],ix[i+1],ix[i+2]);
 return halves.map(list=>{
  const remap=new Map(),pts=[],indices=[];
  for(const i of list){
   if(!remap.has(i)){remap.set(i,remap.size);pts.push(V().fromBufferAttribute(p,i))}
   indices.push(remap.get(i));
  }
  return new T.BufferGeometry().setFromPoints(pts).setIndex(indices).translate(0,-1530,-112);
 });
}
// Subdivide the existing anatomical triangles, retaining the original topology.
export function soften(g,strength=.19){
 const pos=g.attributes.position,idx=g.index.array,arr=[],map=new Map(),faces=[];
 const points=Array.from({length:pos.count},(_,i)=>V().fromBufferAttribute(pos,i));
 const adj=points.map(()=>new Set());
 function mid(a,b){
  const key=Math.min(a,b)*pos.count+Math.max(a,b);
  if(!map.has(key)){
   adj[a].add(b);adj[b].add(a);
   map.set(key,points.length+arr.length);arr.push(points[a].clone().lerp(points[b],.5));
  }
  return map.get(key);
 }
 for(let k=0;k<idx.length;k+=3){
  const a=idx[k],b=idx[k+1],c=idx[k+2],i=mid(a,b),j=mid(b,c),l=mid(c,a);
  faces.push(a,i,l,i,b,j,l,j,c,i,j,l);
 }
 const ends=points.map((p,i)=>{
  const mean=V();for(const j of adj[i])mean.add(points[j]);
  return p.clone().lerp(mean.divideScalar(adj[i].size||1),strength);
 });
 return new T.BufferGeometry().setFromPoints(ends.concat(arr)).setIndex(faces);
}
export function patch(cols,rows,point){
 const pts=[],indices=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   pts.push(point(i/cols,j/rows));
   if(i&&j){const k=pts.length-1;indices.push(k-cols-2,k-cols-1,k,k-cols-2,k,k-1)}
 }
 const g=new T.BufferGeometry().setFromPoints(pts).setIndex(indices);g.computeVertexNormals();return g;
}
export function surface(group,geometry,material,shadow=true){
 geometry.computeVertexNormals();const m=new T.Mesh(geometry,material);m.castShadow=shadow;m.receiveShadow=true;group.add(m);return m;
}
export function tissue(color,texture=0,rough=.37){
 const mat=new T.MeshStandardMaterial({color,roughness:rough,side:T.DoubleSide});
 if(texture)mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 localP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalP=position;');
  shader.fragmentShader=`varying vec3 localP;
    float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
    float tissueN(vec3 p){
     vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     vec2 t=vec2(0.,1.);
     return mix(mix(mix(hash3(i),hash3(i+t.yxx),f.x),mix(hash3(i+t.xyx),hash3(i+t.yyx),f.x),f.y),
       mix(mix(hash3(i+t.xxy),hash3(i+t.yxy),f.x),mix(hash3(i+t.xyy),hash3(i+1.),f.x),f.y),f.z);
    }
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float pap=tissueN(localP*3.3),grain=tissueN(localP*.61),mottle=tissueN(localP*.17);
     diffuseColor.rgb*=.76+.26*mottle+.16*grain+.13*pap;
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
     float height=(pap+.5*grain)*${texture.toFixed(3)};
     vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
     vec3 a=cross(dy,normal),b=cross(normal,dx);
     float det=dot(dx,a);
     normal=normalize(normal*max(abs(det),.0000001)-sign(det)*(a*dFdx(height)+b*dFdy(height)));
  `);
 };
 mat.customProgramCacheKey=()=>String(texture);return mat;
}
export function rotateLower(x,y,z,a){
 const c=Math.cos(a.open),s=Math.sin(a.open);
 return V(x+a.shift,20+c*(y-20)-s*(z+60),-60+s*(y-20)+c*(z+60));
}
export function change(m,fn){
 const p=m.geometry.attributes.position;if(!m.userData.rest)m.userData.rest=p.array.slice();
 const b=m.userData.rest;
 for(let i=0;i<p.count;i++)fn(b[i*3],b[i*3+1],b[i*3+2],i,p);
 p.needsUpdate=true;m.geometry.computeVertexNormals();
}
const wavefront=(z,t)=>Math.exp(-(((z-13+36*step(t,30,36))/13)**2));
export async function anatomy(scene){
 const loader=new GLTFLoader(),parts={};
 await Promise.all(['neck_v2','mouth','glands_v2'].map(async n=>{
  const res=await loader.loadAsync(new URL(n+'.glb',import.meta.url).href);
  for(const m of res.scene.children)parts[m.name]=m.geometry;
 }));
 const jaw=new T.Group(),lower=new T.Group();scene.add(jaw);jaw.add(lower);jaw.position.set(0,20,-60);lower.position.set(0,-20,60);
 const enamel=tissue(0xfff2d6,.004,.285),gum=tissue(0xc76063,.026),arch=[];
 for(const name of ['teeth','gum']){
  const halves=separate(parts[name]);
  halves.forEach((geo,i)=>{
   const g=soften(geo,name==='teeth'?.19:.33),p=g.attributes.position;
   if(name==='teeth'){
    const colors=[];
    for(let j=0;j<p.count;j++){
     const d=p.getY(j)*(i?-1:1),tone=step(d,0,12);
     colors.push(1,1-.19*tone,1-.32*tone);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));enamel.vertexColors=true;
   }
   const mesh=surface(i?lower:scene,g,name==='teeth'?enamel:gum);if(name==='teeth')arch.push(mesh);
  });
 }
 const tongue=surface(scene,soften(soften(parts.tongue.translate(0,-1530,-112),.34),.26),tissue(0xce5962,.075,.32));
 // The glands are not shown here, so let the ducts fade where they leave them.
 const ducts=surface(scene,parts.salivaDuct.translate(0,-1530,-112),joinable(tissue(0xe0a89b,.015)),false);
 const mouth=parts.salivaDuct.attributes._flare;ducts.material.transparent=true;
 ducts.geometry.setAttribute('joinW',new T.Float32BufferAttribute(Array.from({length:mouth.count},(_,i)=>[0,0,0,1-mouth.getX(i)]).flat(),4));
 const palate=surface(scene,parts.palate.translate(0,-1530,-112),tissue(0xb84a55,.033));
 // Fill the missing back wall, oral floor and buccal lining. Leave the
 // near cheek open in the section view so the occlusal surfaces stay visible.
 const lining=tissue(0x943442,.033,.44);
 const pads=[];
 function pad(parent,pos,scale,mat){
   const m=surface(parent,new T.SphereGeometry(1,52,32),mat,false);
   pads.push(m);m.scale.set(...scale);m.position.set(...pos);return m;
 }
 pad(scene,[0,0,-45],[60,76,17],tissue(0x581d29,.022,.54));
 pad(scene,[0,34,-1],[63,18,55],lining);
 pad(lower,[0,-33,-1],[59,20,52],lining);
 pad(scene,[43,-2,2],[12,46,46],lining);
 const cheek=pad(scene,[-44,-2,2],[11,49,43],tissue(0x9e3743,.021));
 const lips=surface(scene,patch(96,24,(u,v)=>{
  const a=u*2*Math.PI,b=v*2*Math.PI;
  return V((34+6.2*Math.sin(b))*Math.cos(a),Math.sin(a)*(22+6.5*Math.sin(b))-15,35+5*Math.cos(b)-10*Math.cos(a)**2);
 }),tissue(0xb94950,.034,.38),false);
 const lipRest=lips.geometry.attributes.position.array.slice();
 // Keep occlusal movement independent of the camera and of frame rate.
 function setSection(k,inside){
   for(const pad of pads.slice(0,4))pad.visible=!k;
   for(const mat of [enamel,gum]){
     mat.transparent=k>0;mat.opacity=1-.83*k;mat.depthWrite=!k;
   }
   scene.visible=!inside;
 }
 function move(a,cutaway,time=a.t){
  jaw.rotation.x=a.open;jaw.position.x=a.shift;
  const exposed=cutaway?1:step(a.t,5.3,7.6);
  for(const m of [cheek,lips]){
    m.visible=exposed<.999;
    m.material.transparent=true;m.material.depthWrite=false;m.material.opacity=1-exposed;
  }
  const lipP=lips.geometry.attributes.position;
  for(let i=0;i<lipP.count;i++){
    const y=lipRest[i*3+1];
    lipP.setY(i,y+(1-step(y,-25,0))*(.389-a.open)*88);
  }
  lipP.needsUpdate=true;
  change(tongue,(x,y,z,i,p)=>{
    const w=step(z,-26,-4),edge=Math.abs(x)/17;
    const lift=step(a.t,4.6,7.1),cup=step(a.t,22.9,27.4);
    const tip=step(z,1,20);
    const dx=-4.8*a.route*w*(1-.7*step(a.t,9,10))+1.6*w*cup*Math.sin(a.swallow*3.14);
    const lowerBy=22-7*lift-4.2*cup+1.5*tip;
    const wave=1.3*a.route*Math.sin(a.cycles*6.283+z*.22);
    const push=step(time,30,33.5)*(1-step(time,36,41));
    const crest=push*wavefront(z,time);
    p.setXYZ(i,x+dx,y+crest*8.2+push*tip*5-w*(lowerBy+wave-4.4*cup*edge*edge)+w*tip*cup*2.3,z-3*crest+w*tip*(2.7*lift-3*a.swallow));
  });
  if(time>30||palate.userData.rest)change(palate,(x,y,z,i,p)=>{
   const r=step(time,32,35)*(1-step(time,40,42))*step(-z,8,39);
   p.setXYZ(i,x,y+7*r,z-3*r);
  });
  ducts.visible=a.t>7&&!cutaway&&a.t<23.7;
 }
 return {move,arch,tongue,parts,setSection};
}
