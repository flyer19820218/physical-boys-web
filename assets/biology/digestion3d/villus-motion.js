// Time is always the absolute lesson time. These rates and excursions
// are illustrative, not measurements of human intestinal motility.
import * as T from 'three';
const {sin,cos,PI}=Math;
const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
export function phase(t,seed,out){
 const s=t-208,rate=.318+.061*sin(seed*1.9+.9);
 const clock=s*rate+.944+seed+.053*sin(s*1.26+seed)+.027*sin(s*2.17+seed*3);
 const u=clock-Math.floor(clock),rise=.233+.034*sin(seed);
 // Short contraction, slower relaxation, then a brief rest. The small
 // lateral excursion lags the shortening and changes direction over time.
 const strength=(.151+.028*cos(seed*7))*(.91+.09*cos(clock*2.8));
 out[0]=strength*ease(u/rise)*ease((.92-u)/(.92-rise));
 const drift=clock*PI+.26*sin(s*2+seed);
 out[1]=sin(drift)*(.61+.39*cos(clock*1.41+seed));
 out[2]=cos(drift+.38)*(.64+.36*sin(clock*1.73-seed));
}
// In the group view, send three scalars per villus, not a new vertex
// buffer for every surface. Normals use the inverse transpose of the bend.
export const bendGLSL=`
 vec3 bend(vec3 p, inout vec3 n){
  float u=max(0.,p.y-.074)/.866;
  float a=u*u*(2.-u),da=u*(4.-3.*u)/.866;
  float width=1.+.27*stroke.x*a;
  vec2 shear=da*(stroke.yz+.27*stroke.x*p.xz);
  n.xz/=width;
  n.y=(n.y-dot(n.xz,shear))/(1.-stroke.x*da);
  p.xz=width*p.xz+stroke.yz*a;
  p.y-=stroke.x*a;
  return p;
 }`;
export function animateBatch(mesh,list){
 const a=new T.InstancedBufferAttribute(new Float32Array(3*list.length),3);
 a.setUsage(T.DynamicDrawUsage);
 mesh.geometry.setAttribute('stroke',a);
 mesh.material.defines.VILLUS_MOTION=1;
 const seeds=list.map(({x,z,w,h,d})=>({
  seed:Math.sin(x*38.97+z*71.73)*93.71,
  x:.046*h/w,z:.029*h/d
 }));
 const state=[0,0,0];
 return t=>{
  for(let i=0;i<seeds.length;i++){
   const p=seeds[i];phase(t,p.seed,state);
   a.setXYZ(i,state[0],p.x*state[1],p.z*state[2]);
  }
  a.needsUpdate=true;
 };
}
// The featured villus is the same shape in both shots. A longitudinal
// section brings the front half down to the plane between its two edges.
// Interior and epithelium share the same height, curvature and clock.
export function animateFocus(mesh,rows,cols,section){
 const g=mesh.geometry,pos=g.attributes.position,rest=pos.clone();
 g.setAttribute('rest',rest);pos.setUsage(T.DynamicDrawUsage);
 const profile=new Float32Array(3*pos.count),slices=[];
 const open={value:0};
 mesh.material.uniforms.openSection=open;
 mesh.material.defines.VILLUS_FOCUS=1;
 for(let j=0;j<=rows;j++){
  const first=j*cols,other=first+cols/2;
  const h=.5-.5*cos(PI*j/rows),u=Math.max(0,(h-.085)/.915);
  const x=(rest.getX(first)+rest.getX(other))*.5;
  const z=(rest.getZ(first)+rest.getZ(other))*.5;
  const r=(rest.getX(first)-rest.getX(other))*.5;
  const a=u*u*(2-u);
  slices.push({a,x,z,h});
  for(let i=0;i<cols;i++){
   const k=3*(first+i),angle=2*PI*i/cols;
   profile[k]=r*cos(angle);profile[k+1]=r;profile[k+2]=sin(angle);
  }
 }
 g.setAttribute('profile',new T.BufferAttribute(profile,3));
 const state=[0,0,0];
 return t=>{
  phase(t,0,state);
  const [shrink,dx,dz]=state;
  open.value=section?ease((t-219)/.85):0;
  for(let j=0;j<=rows;j++){
   const {a,x,z,h}=slices[j],width=1+.27*shrink*a;
   const cut=open.value*ease((h-.04)/.095);
   for(let i=0;i<cols;i++){
    const k=j*cols+i;
    let X=rest.getX(k)-x,Z=rest.getZ(k)-z;
    if(i>0&&i<cols/2){
     X+=(profile[k*3]-X)*cut;
     Z+=(profile[k*3]/Math.max(profile[3*k+1],.000001)*(rest.getZ(j*cols)-z)-Z)*cut;
    }
    pos.setXYZ(k,x+width*X+.067*dx*a,rest.getY(k)-.91*shrink*a,z+width*Z+.036*dz*a);
   }
  }
  pos.needsUpdate=true;g.computeVertexNormals();
 };
}
// The colour change is a cut face, not an extra fluid or absorption route.
export const sectionGLSL=`
 vec3 cutFace(vec3 skin,vec3 coords,vec3 local,vec3 grain){
  float edgeDist=coords.y-abs(coords.x);
  float apex=.91-local.y;
  float depth=edgeDist*apex/max(.00001,length(vec2(edgeDist,apex)));
  float exposure=smoothstep(.45,.96,openSection)*smoothstep(.0,.045,coords.z)
                *smoothstep(.04,.13,local.y);
  vec3 stroma=vec3(.88,.40,.32)*(.63+.42*grain.b);
  vec3 lining=vec3(.72,.24,.19)*(.71+.38*grain.b);
  float arc=.78+.13*atan(max(0.,local.y-.78),max(.0001,abs(coords.x)));
  float row=(local.y<.78?local.y:arc)*69.+.32*sin(coords.x*32.);
  float dots=length(vec2((depth-.016)*88.,(fract(row)-.5)*2.4));
  lining=mix(lining,vec3(.18,.036,.087),.76*(1.-smoothstep(.26,.85,dots)));
  vec3 tissue=mix(lining,stroma,smoothstep(.021,.028,depth));
  return mix(skin,tissue,exposure);
 }`;
