import * as T from 'three';
const {sin,cos,PI}=Math,turn=2*PI;
const V=()=>new T.Vector3();
const mix=(a,b,u)=>a+(b-a)*u;
const red=new T.Color(0xfc4955),berry=new T.Color(0xb14687);
// Interpolate actual deformed rings, not a second silhouette. Coordinates
// are height, angle around the long axis and fraction of the distance
// from the ring centre to the epithelium. Fractions >1 are in the lumen.
export function tissueSpace(focus){
 const p=focus.geometry.attributes.position;
 const {rows,cols}=focus.userData.rings;
 const a=V(),b=V(),c=V(),d=V(),center=V();
 function sample(h,theta,r,out){
  const v=Math.acos(1-2*T.MathUtils.clamp(h,0,1))*rows/PI;
  const j=Math.min(rows-1,Math.floor(v)),k=j*cols;
  const u=((theta/turn)%1+1)%1*cols,i=Math.floor(u),next=(i+1)%cols;
  a.fromBufferAttribute(p,k+i).lerp(b.fromBufferAttribute(p,k+next),u-i);
  c.fromBufferAttribute(p,k+cols+i).lerp(d.fromBufferAttribute(p,k+cols+next),u-i);
  out.lerpVectors(a,c,v-j);
  a.fromBufferAttribute(p,k).lerp(b.fromBufferAttribute(p,k+cols/2),.5);
  c.fromBufferAttribute(p,k+cols).lerp(d.fromBufferAttribute(p,k+cols+cols/2),.5);
  center.lerpVectors(a,c,v-j);
  out.lerp(center,1-r);
  if(h<0)out.y+=.91*h;
  return out;
 }
 return sample;
}
// Sweep a thin wall along a moving centreline. The transport particles use
// the very same samples. Geometry and work buffers are reused across frames.
function vessel(parent,material,point,n,radius,colour,blind=false){
 const sides=blind?20:9,count=(n+1)*sides;
 const pos=new T.BufferAttribute(new Float32Array(3*count),3).setUsage(T.DynamicDrawUsage);
 const normal=new T.BufferAttribute(new Float32Array(3*count),3).setUsage(T.DynamicDrawUsage);
 const tint=new T.BufferAttribute(new Float32Array(3*count),3),ix=[];
 const centers=Array.from({length:n+1},V);
 const g=new T.BufferGeometry();
 for(let j=0;j<=n;j++){
  const col=colour(j/n);
  for(let i=0;i<sides;i++){
   const k=j*sides+i,l=j*sides+(i+1)%sides;
   tint.setXYZ(k,col.r,col.g,col.b);
   if(j<n)ix.push(k,l,k+sides,l,l+sides,k+sides);
  }
 }
 g.setIndex(ix);g.setAttribute('position',pos);g.setAttribute('normal',normal);g.setAttribute('color',tint);
 const m=new T.Mesh(g,material);m.frustumCulled=false;m.renderOrder=blind?1:2;parent.add(m);
 const tangent=V(),across=V(),up=V(),dir=V();
 function update(){
  for(let j=0;j<=n;j++)point(j/n,centers[j]);
  across.set(0,0,1);
  for(let j=0;j<=n;j++){
   const center=centers[j],r=radius(j/n);
   tangent.subVectors(centers[Math.min(n,j+1)],centers[Math.max(0,j-1)]).normalize();
   if(Math.abs(tangent.dot(across))>.97)across.set(1,0,0);
   up.crossVectors(tangent,across).normalize();across.crossVectors(up,tangent).normalize();
   for(let i=0;i<sides;i++){
    const k=j*sides+i;
    dir.copy(across).multiplyScalar(cos(turn*i/sides)).addScaledVector(up,sin(turn*i/sides));
    normal.setXYZ(k,dir.x,dir.y,dir.z);
    pos.setXYZ(k,center.x+r*dir.x,center.y+r*dir.y,center.z+r*dir.z);
   }
  }
  pos.needsUpdate=normal.needsUpdate=true;
 }
 function at(u,out){
  const s=T.MathUtils.clamp(u,0,1)*n,j=Math.min(n-1,Math.floor(s));
  return out.lerpVectors(centers[j],centers[j+1],s-j);
 }
 return {at,update};
}
export function network(group,at){
 const wall=()=>new T.MeshPhongMaterial({vertexColors:true,transparent:true,depthWrite:false,
  shininess:42,specular:0x5d4851,toneMapped:false});
 const blood=wall(),lymph=wall(),all=[];
 function add(...args){const v=vessel(group,...args);all.push(v);return v}
 const hue=q=>red.clone().lerp(berry,q);
 const h0=-.045,h1=.88,level=h=>(h-h0)/(h1-h0);
 const radial=h=>.58+.024*sin(18*h);
 const angle=(side,h)=>side?.22+.095*sin(15*h):PI-.21+.095*cos(13*h);
 const stem=side=>add(blood,(u,p)=>{
  const h=mix(h0,h1,u);return at(h,angle(side,h),radial(h),p);
 },112,u=>(side?.013:.011)*(1-.52*u),()=>hue(side));
 stem(0);const vein=stem(1);
 const lime=new T.Color(0x56ecab);
 const lacteal=add(lymph,(u,p)=>at(mix(h0,.805,u),0,0,p),100,u=>{
  const tip=Math.max(0,(u-.958)/.042);
  return .024*(1+.08*sin(u*21)+.065*cos(u*37))*Math.sqrt(Math.max(0,1-tip*tip));
 },()=>lime,true);
 const rows=[.096,.195,.29,.392,.487,.594,.713,.803,.88];
 // Split each capillary bed into front and rear arcs and join adjacent
 // levels with short communicating vessels. Never connect to the lacteal.
 function arc(j,rear,u){
  const h=rows[j],edge=sin(PI*u);
  const z=h+edge*((j===8?.059:.014)+.016*sin(3*PI*u+j*2+rear)+.007*sin(17*u-j));
  const a=mix(angle(0,h),angle(1,h)+rear*turn,u)+.075*edge*sin(12*u+j);
  return [z,a,radial(h)+edge*(.047+.025*sin(11*u+j))];
 }
 const arcs=[];
 for(let j=0;j<rows.length;j++)for(let side=0;side<2;side++){
  const v=add(blood,(u,p)=>at(...arc(j,side,u),p),36,()=>.0053,hue);
  if(!side)arcs.push(v);
  if(!j)continue;
  for(let k=0;k<3;k++){
   const u=(k+1)*.25+.068*sin(j*5+k*12+side),v=u+.052*cos(j*2+k);
   const a=arc(j-1,side,u),b=arc(j,side,v);
   add(blood,(f,p)=>at(mix(a[0],b[0],f),mix(a[1],b[1],f)+.112*sin(f*turn),mix(a[2],b[2],f),p),
    12,()=>.0038,()=>hue(u));
  }
 }
 // Entry nodes coincide with sampled capillary vertices.
 function portal(amino){
  const j=amino?4:6,u=amino?32/36:3/36;
  const [h,theta,r]=arc(j,0,u);
  return {h,theta,r,entry:(f,p)=>at(h,theta,f,p),
   cross:(f,p)=>arcs[j].at(mix(u,1,f),p),
   drain:(f,p)=>vein.at(level(rows[j])*(1-f),p)};
 }
 return {glucose:portal(false),amino:portal(true),lacteal,
  update(lipid){
   blood.opacity=lipid?.33:.8;lymph.opacity=lipid?.89:.68;
   for(const v of all)v.update();
  }};
}
