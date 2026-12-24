// Neighbouring organs in the *_v2.glb files share the very same rim vertices.
// Average their normals and cross-fade tint and opacity, so no line shows
// where one mesh ends and the next begins. Geometry is never moved here.
import * as T from 'three';
const slots=3;
export function rims(g){
 const ix=g.index.array,n=g.attributes.position.count,edges=new Map();
 for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
  const a=ix[i+j],b=ix[i+(j+1)%3],k=Math.min(a,b)*n+Math.max(a,b);
  if(edges.has(k))edges.delete(k);else edges.set(k,a);
 }
 const ids=new Set();
 for(const k of edges.keys()){ids.add(k%n);ids.add(Math.floor(k/n))}
 return ids;
}
// Distance along the surface, stopping at the given radius.
export function reach(g,seeds,radius){
 const p=g.attributes.position,ix=g.index.array,near=new Map(),a=new T.Vector3(),b=new T.Vector3();
 const add=(i,j)=>{let s=near.get(i);if(!s)near.set(i,s=[]);s.push(j)};
 for(let i=0;i<ix.length;i+=3)for(let j=0;j<3;j++){
  const u=ix[i+j],v=ix[i+(j+1)%3];add(u,v);add(v,u);
 }
 const d=new Float32Array(p.count).fill(Infinity),queue=[...seeds];
 for(const i of queue)d[i]=0;
 for(let q=0;q<queue.length;q++){
  const i=queue[q];a.fromBufferAttribute(p,i);
  for(const j of near.get(i)||[]){
   const s=d[i]+a.distanceTo(b.fromBufferAttribute(p,j));
   if(s<radius&&s<d[j]-1e-4){d[j]=s;queue.push(j)}
  }
 }
 return d;
}
// Vertices that two meshes have in common, as [index in a, index in b].
export function shared(a,b){
 const key=(p,i)=>p.getX(i)+','+p.getY(i)+','+p.getZ(i),seen=new Map(),pairs=[];
 for(const i of rims(a))seen.set(key(a.attributes.position,i),i);
 for(const j of rims(b)){const i=seen.get(key(b.attributes.position,j));if(i!==undefined)pairs.push([i,j])}
 return pairs;
}
export function weld(a,b,pairs){
 const n=a.attributes.normal,m=b.attributes.normal,u=new T.Vector3(),v=new T.Vector3();
 for(const [i,j] of pairs){
  u.fromBufferAttribute(n,i).add(v.fromBufferAttribute(m,j)).normalize();
  n.setXYZ(i,u.x,u.y,u.z);m.setXYZ(j,u.x,u.y,u.z);
 }
 n.needsUpdate=m.needsUpdate=true;
}
// Adds the cross-fade to a built-in material.
export function joinable(mat){
 if(mat.userData.join)return mat;
 const join=mat.userData.join={tint:{value:Array.from({length:slots},()=>new T.Color())},alpha:{value:new T.Vector3()}};
 const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey;
 mat.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  Object.assign(shader.uniforms,{joinTint:join.tint,joinAlpha:join.alpha});
  shader.vertexShader='attribute vec4 joinW;varying vec4 vJoin;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvJoin=joinW;');
  shader.fragmentShader='varying vec4 vJoin;uniform vec3 joinTint[3],joinAlpha;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   for(int i=0;i<3;i++)diffuseColor=mix(diffuseColor,vec4(joinTint[i],joinAlpha[i]),vJoin[i]);
   diffuseColor.a*=vJoin.w;
   #include <color_fragment>`);
 };
 const base=key.call(mat);
 mat.customProgramCacheKey=()=>base+'|join';
 return mat;
}
// Two-layered walls list the outer sheet first. Draw the far, inner sheet of
// every part before any near one, or see-through parts overlap in patches.
export function layered(meshes){
 for(const m of Object.values(meshes)){
  const n=m.userData.outer;if(!n)continue;
  const g=m.geometry,back=new T.BufferGeometry();
  Object.assign(back.attributes,g.attributes);
  back.setIndex(Array.from(g.index.array.subarray(3*n)));g.setIndex(Array.from(g.index.array.subarray(0,3*n)));
  // Around the ileum, appendix and anus the lining thins out to nothing.
  const w=g.attributes.joinW,open=[...rims(back)].filter(i=>Math.max(w.getX(i),w.getY(i),w.getZ(i))<.49),d=reach(back,open,9);
  for(const i of new Set(back.index.array))w.setW(i,T.MathUtils.smoothstep(d[i],.5,9));
  const inner=new T.Mesh(back,m.material);inner.name=m.name+' lining';inner.renderOrder=.5;inner.raycast=()=>{};
  m.add(inner);
 }
}
// joinW: weights of up to three neighbours, then how much of the wall is
// left. That last one is 1 by default, also where the attribute is missing.
const blank=g=>new T.BufferAttribute(new Float32Array(4*g.attributes.position.count).map((_,i)=>+(i%4===3)),4);
// links: [name, name, blend radius]. flares: [duct, organ] fades the
// trumpet-shaped mouth of a duct into the wall it opens on.
export function stitch(meshes,links,flares=[]){
 const seams=[];
 function slot(name,weight,other,flare){
  // Counted on the geometry, so a clone can be stitched to one more organ.
  const g=meshes[name].geometry,k=g.userData.joints??0;g.userData.joints=k+1;
  if(k>=slots)throw Error('Too many joints on '+name);
  let w=g.attributes.joinW;
  if(!w)g.setAttribute('joinW',w=blank(g));
  for(let i=0;i<w.count;i++)w.setComponent(i,k,weight(i));
  seams.push({name,other,k,flare});
 }
 for(const m of Object.values(meshes))if(m.material.isMeshStandardMaterial&&m.geometry.index){
  if(!m.geometry.attributes.joinW)m.geometry.setAttribute('joinW',blank(m.geometry));
 }
 const pairs=links.map(([a,b,radius])=>{
  const list=shared(meshes[a].geometry,meshes[b].geometry);
  if(!list.length)throw Error('No common rim: '+a+' / '+b);
  for(const [name,other,side] of [[a,b,0],[b,a,1]]){
   const d=reach(meshes[name].geometry,list.map(p=>p[side]),radius);
   slot(name,i=>.5-.5*T.MathUtils.smoothstep(d[i],0,radius),other);
  }
  return [a,b,list];
 });
 for(const [duct,organ] of flares){
  const f=meshes[duct].geometry.attributes._flare;slot(duct,i=>f.getX(i),organ,true);
 }
 function normals(){for(const [a,b,list] of pairs)weld(meshes[a].geometry,meshes[b].geometry,list)}
 normals();
 return {normals,pairs,seams,
  // Call after opacities and tints are set for the frame. Next to a hidden
  // organ the minus sign takes the shared rim all the way down to zero.
  paint(){
   for(const {name,other,k,flare} of seams){
    const m=meshes[name].material,o=meshes[other].material,join=m.userData.join;
    if(!join||!o.color)continue;
    join.tint.value[k].copy(o.color);
    join.alpha.value.setComponent(k,flare?+(m.opacity>.999):meshes[other].visible?o.opacity:-m.opacity);
   }
  },
  // A solid organ needs blending too when the one next to it is see-through.
  mixed(name){return seams.some(s=>s.name===name&&!s.flare&&meshes[s.other].visible&&meshes[s.other].material.opacity<1)}
 };
}
// Where the next organ is left out of a scene, let the open end run on and
// vanish rather than stop at a cut edge.
export function fadeEnd(g,inside,radius){
 const w=g.attributes.joinW,p=g.attributes.position,d=reach(g,[...rims(g)].filter(i=>inside(p.getX(i),p.getY(i),p.getZ(i),w.getX(i))),radius);
 for(let i=0;i<w.count;i++)w.setW(i,Math.min(w.getW(i),T.MathUtils.smoothstep(d[i],radius*.06,radius)));
}
// Thin a wall by a function of position, 1 keeps it and 0 removes it.
export function thin(g,keep){
 const p=g.attributes.position,w=g.attributes.joinW??blank(g);
 for(let i=0;i<p.count;i++)w.setW(i,keep(p.getX(i),p.getY(i),p.getZ(i)));
 g.setAttribute('joinW',w);
}
// The pharynx has an inner sheet that ends above the oesophagus.
export const pharynxLining=g=>fadeEnd(g,(x,y,z,joined)=>y<1475&&joined<.49,34);
// A muscle ring thins out along the canal at both of its ends.
export function softRing(g,reachY=4.5){
 g.computeBoundingBox();const {min,max}=g.boundingBox,p=g.attributes.position,w=g.attributes.joinW??blank(g);
 for(let i=0;i<p.count;i++)w.setW(i,T.MathUtils.smoothstep(Math.min(p.getY(i)-min.y,max.y-p.getY(i)),0,reachY));
 g.setAttribute('joinW',w);
}
export const gutLinks=[['pharynx','eso',9],['eso','gastric',12],['gastric','duodenum',14],['duodenum','small',14],
 ['small','ascending',9],['ascending','appendix',8],['ascending','transverse',18],['transverse','descending',18],['descending','sigmoid',18]];
export const ductLinks=[['bile','gall',5],['bile','panDuct',3]];
