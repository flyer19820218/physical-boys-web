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
// Sweep thin walls along moving centrelines and keep them all in one mesh.
// The transport particles use the very same samples. A branch opens like a
// trumpet where it leaves its parent, so the two walls run into each other.
// Geometry and work buffers are reused across frames.
function bed(parent,material,sides,order){
 const tubes=[],ix=[],tint=[];let count=0,pos,normal;
 const tangent=V(),across=V(),up=V(),dir=V();
 function add(point,n,radius,colour,parents){
  // Closer rows at both ends, where the calibre changes quickly.
  const us=Array.from({length:n+1},(_,j)=>parents?mix(j/n,.5-.5*cos(PI*j/n),.72):j/n);
  const centers=us.map(V),arc=new Float32Array(n+1),width=new Float32Array(n+1),first=count;
  for(let j=0;j<=n;j++){
   // Trunks sink into the base of the villus instead of ending on it.
   const col=colour(us[j]),alpha=parents?1:T.MathUtils.smoothstep(us[j],.025,.15);
   for(let i=0;i<sides;i++){
    tint.push(col.r,col.g,col.b,alpha);
    const k=first+j*sides+i,l=first+j*sides+(i+1)%sides;
    if(j<n)ix.push(k,l,k+sides,l,l+sides,k+sides);
   }
  }
  count+=(n+1)*sides;
  function flare(s,r,wide){
   // Full width inside the parent wall, one calibre further on almost none.
   const spread=Math.min(.66*wide-r,1.25*r);
   return spread>0?spread*Math.exp(-Math.max(0,s-.82*wide)/(.95*r)):0;
  }
  function update(){
   for(let j=0;j<=n;j++){
    point(us[j],centers[j]);
    arc[j]=j?arc[j-1]+centers[j].distanceTo(centers[j-1]):0;
   }
   const total=arc[n];
   for(let j=0;j<=n;j++){
    let r=radius(us[j]);
    if(parents)r+=flare(arc[j],r,parents[0])+flare(total-arc[j],r,parents[1]);
    else if(parents!==null&&r>1e-6)r*=Math.sqrt(Math.max(0,1-Math.max(0,1-(total-arc[j])/r)**2));
    width[j]=r;
   }
   across.set(0,0,1);
   for(let j=0;j<=n;j++){
    const lo=Math.max(0,j-1),hi=Math.min(n,j+1),center=centers[j],r=width[j];
    tangent.subVectors(centers[hi],centers[lo]).normalize();
    if(Math.abs(tangent.dot(across))>.97)across.set(1,0,0);
    up.crossVectors(tangent,across).normalize();across.crossVectors(up,tangent).normalize();
    const slope=Math.max(-3,Math.min(3,(width[hi]-width[lo])/(arc[hi]-arc[lo]||1))),q=1/Math.sqrt(1+slope*slope);
    for(let i=0;i<sides;i++){
     const k=first+j*sides+i;
     dir.copy(across).multiplyScalar(cos(turn*i/sides)).addScaledVector(up,sin(turn*i/sides));
     pos.setXYZ(k,center.x+r*dir.x,center.y+r*dir.y,center.z+r*dir.z);
     dir.addScaledVector(tangent,-slope);
     normal.setXYZ(k,dir.x*q,dir.y*q,dir.z*q);
    }
   }
  }
  tubes.push(update);
  return {at(u,out){
   u=T.MathUtils.clamp(u,0,1);
   let j=Math.min(n-1,Math.floor(u*n));
   while(j>0&&us[j]>u)j--;while(j<n-1&&us[j+1]<u)j++;
   return out.lerpVectors(centers[j],centers[j+1],(u-us[j])/(us[j+1]-us[j]));
  }};
 }
 return {add,update(){
  if(!pos){
   const g=new T.BufferGeometry();
   pos=new T.BufferAttribute(new Float32Array(3*count),3).setUsage(T.DynamicDrawUsage);
   normal=new T.BufferAttribute(new Float32Array(3*count),3).setUsage(T.DynamicDrawUsage);
   g.setIndex(ix);g.setAttribute('position',pos);g.setAttribute('normal',normal);
   g.setAttribute('color',new T.Float32BufferAttribute(tint,4));
   // Lay down depth first. Only the front wall is then tinted, so crossing
   // and joining vessels read as one see-through surface.
   const depth=material.clone();depth.colorWrite=false;depth.depthWrite=true;
   for(const [mat,o] of [[depth,order-.1],[material,order]]){
    const m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=o;parent.add(m);
   }
  }
  for(const f of tubes)f();
  pos.needsUpdate=normal.needsUpdate=true;
 }};
}
export function network(group,at){
 const wall=()=>new T.MeshPhongMaterial({vertexColors:true,transparent:true,depthWrite:false,
  shininess:42,specular:0x5d4851,toneMapped:false});
 const blood=wall(),lymph=wall();
 const vessels=bed(group,blood,10,2),chyle=bed(group,lymph,20,1);
 const thick=(side,h)=>(side?.013:.011)*(1-.52*(h-h0)/(h1-h0));
 const hue=q=>red.clone().lerp(berry,q);
 const h0=-.045,h1=.888,level=h=>(h-h0)/(h1-h0);
 const radial=h=>.58+.024*sin(18*h);
 const angle=(side,h)=>side?.22+.095*sin(15*h):PI-.21+.095*cos(13*h);
 const stem=side=>vessels.add((u,p)=>{
  const h=mix(h0,h1,u);return at(h,angle(side,h),radial(h),p);
 },112,u=>thick(side,mix(h0,h1,u)),()=>hue(side));
 stem(0);const vein=stem(1);
 const lime=new T.Color(0x56ecab);
 const lacteal=chyle.add((u,p)=>at(mix(h0,.805,u),0,0,p),100,u=>{
  const tip=Math.max(0,(u-.958)/.042);
  return .024*(1+.08*sin(u*21)+.065*cos(u*37))*Math.sqrt(Math.max(0,1-tip*tip));
 },()=>lime,null);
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
  const v=vessels.add((u,p)=>at(...arc(j,side,u),p),36,()=>.0053,hue,[thick(0,rows[j]),thick(1,rows[j])]);
  if(!side)arcs.push(v);
  if(!j)continue;
  for(let k=0;k<3;k++){
   const u=(k+1)*.25+.068*sin(j*5+k*12+side),v=u+.052*cos(j*2+k);
   const a=arc(j-1,side,u),b=arc(j,side,v);
   vessels.add((f,p)=>at(mix(a[0],b[0],f),mix(a[1],b[1],f)+.112*sin(f*turn),mix(a[2],b[2],f),p),
    16,()=>.0038,f=>hue(mix(u,v,f)),[.0053,.0053]);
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
   vessels.update();chyle.update();
  }};
}
