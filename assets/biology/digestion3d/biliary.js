// Both lessons use the same duct, gallbladder and outlet. Local clock in
// seconds: 0–7 between meals, 7–15 after food reaches the duodenum.
import * as T from 'three';
import {reach,shared} from './joints.js?v=joint1';
const V=(...a)=>new T.Vector3(...a),step=T.MathUtils.smoothstep;
const neck=V(-30.1,1157.75,92.88),fork=V(-15.35,1152.4,92.95);
// The duct runs behind the duodenal bulb through the pancreatic head and
// opens at the papilla on the medial wall, together with the pancreatic duct.
const meet=V(-39.6,1094.6,82.2);
export const outletMouth=V(-43.9,1093.1,78.6),papilla=V(-43.4,1093.2,78.8);
// Sample coordinates for shading the duct surface, not a visible line.
const hepatic=[V(-14.7,1176.8,99.3),V(-11.2,1172.6,98.2),V(-9,1167.3,96.5),V(-9.4,1161.7,94.8),V(-12,1156.7,93.7),fork];
const cystic=[V(-33.4,1154.6,94.6),neck,V(-26.5,1160.7,91.9),V(-23,1161.9,92.9),V(-18.9,1159.6,92.8),V(-16.3,1156.4,93),fork];
const common=[fork,V(-15.7,1144.1,92.5),V(-14.1,1135.9,92.6),V(-16.5,1127.7,91.2),V(-23.2,1122.7,91.4),
 V(-30.4,1118.1,91.7),V(-37.1,1111.7,92.1),V(-39.3,1103.7,89.9),V(-38.9,1097.1,84.9),meet,papilla];
// Baked per vertex in glands_v2.glb: 0 cystic, 1 common, 2 hepatic, 3 the
// short channel shared with the pancreatic duct.
export function channel(bile,want,name=''){
 const g=bile.geometry,part=g.attributes._part,ix=g.index.array,list=[];
 for(let i=0;i<ix.length;i+=3)if([0,1,2].every(j=>want.includes(Math.round(part.getX(ix[i+j])))))list.push(ix[i],ix[i+1],ix[i+2]);
 const h=g.clone().setIndex(list);const m=new T.Mesh(h);m.name=name;return m;
}
// Measured arc coordinate, zero at the fork. The shared vertex colours and
// direction change even when the duct is already full of green bile.
function liquid(parent,mesh,guide,junction,hepatic=false){
 const g=mesh.geometry.clone(),p=g.attributes.position,n=g.attributes.normal;
 const q=V(),w=V(),edge=V(),s=[0],arc=[];
 for(let j=1;j<guide.length;j++)s.push(s[j-1]+guide[j].distanceTo(guide[j-1]));
 for(let i=0;i<p.count;i++){
  q.fromBufferAttribute(p,i);
  let best=Infinity,d=0;
  for(let j=1;j<guide.length;j++){
   const a=guide[j-1];edge.subVectors(guide[j],a);
   const f=T.MathUtils.clamp(w.subVectors(q,a).dot(edge)/edge.lengthSq(),0,1);
   const r=w.copy(a).addScaledVector(edge,f).distanceToSquared(q);
   if(r<best){best=r;d=s[j-1]+f*(s[j]-s[j-1])}
  }
  arc.push((d-s[junction])/(d<s[junction]?s[junction]:s.at(-1)-s[junction]||1));
  q.addScaledVector(w.fromBufferAttribute(n,i),-.095);
  p.setXYZ(i,q.x,q.y,q.z);
 }
 g.setAttribute('arc',new T.Float32BufferAttribute(arc,1));
 const material=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{clock:{value:0}},
  vertexShader:`attribute float arc,_flare;varying float x,mouth;varying vec3 N;
  void main(){x=arc;mouth=_flare;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float x,mouth;varying vec3 N;uniform float clock;
  void main(){
   if(mouth>.3)discard;
   float d;
   ${hepatic?`
    d=x+1.;
    if(d>clock/2.)discard;
   `:`
    // The distal route is not highlighted until release. Narrowing raises
    // resistance; the teaching model follows one portion, not all bile.
    float charge=clamp((clock-2.)/2.,0.,1.);
    float front=(clock-7.)/6.2;
    if(clock<2.||x< -charge||x>max(0.,(front-.22)/.78))discard;
    d=clock<7.?1.-x:1.+x*mix(1.,3.55,step(0.,x));
   `}
   float phase=fract(d*1.55-clock*.93);
   float pulse=pow(.5+.5*cos(6.28318*phase),4.);
   float light=.46+.49*abs(normalize(N).z);
   vec3 col=mix(vec3(.012,.34,.092),vec3(.46,1.,.49),pulse);
   gl_FragColor=vec4(col*light,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 const m=new T.Mesh(g,material);parent.add(m);
 return t=>{material.uniforms.clock.value=t};
}

// Circular muscle at the outlet, seen end on in the magnified view with a
// dark recess behind it. In place it is a spindle-shaped sleeve that thins
// out on the duct at one end and on the bowel wall at the other.
function sphincter(parent){
 const sides=72,rows=24,g=new T.BufferGeometry(),idx=[],uv=[];
 const vertices=new T.BufferAttribute(new Float32Array((rows+1)*sides*3),3);
 for(let i=0;i<=rows;i++)for(let j=0;j<sides;j++){
  const k=i*sides+j,l=i*sides+(j+1)%sides;
  uv.push(j/sides,i/rows);
  if(i)idx.push(k-sides,l-sides,k,l-sides,l,k);
 }
 g.setIndex(idx);g.setAttribute('position',vertices);g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 const open={value:0},wet={value:0};
 const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:false,
   uniforms:{wet,opening:open},
   vertexShader:`varying vec3 N,P;varying float band;
   void main(){
    P=position;band=uv.y;
    N=normal;
     float aspect=projectionMatrix[1][1]/projectionMatrix[0][0];
     float size=min(.31,.22*aspect);
     gl_Position=vec4(vec2(.64,0.)+position.xy*size/vec2(aspect,1.),0.,1.);
   }`,
   fragmentShader:`varying vec3 N,P;varying float band;uniform float wet,opening;
    void main(){
     vec3 n=normalize(N);
     float angle=atan(P.y,P.x);
     float fibril=.05*sin(171.*band+1.9*sin(5.*angle))+.027*sin(338.*band+sin(angle*9.));
     float glow=pow(max(0.,dot(n,vec3(-.36,.29,.884))),18.);
     vec3 tissue=mix(vec3(.66,.119,.078),vec3(.98,.5,.28),smoothstep(.56,.8,band));
     float diffuse=.52+.43*max(0.,dot(n,vec3(-.4,.46,.79)));
     tissue=tissue*(diffuse+fibril)+glow*vec3(.39,.27,.16);
     float lumen=smoothstep(.85,.91,band);
     vec3 inside=mix(vec3(.036,.008,.005),vec3(.022,.51,.17),wet);
     gl_FragColor=vec4(mix(tissue,inside,lumen),1.);
     #include <colorspace_fragment>
    }`});
 const detail=new T.Mesh(g,mat);
 detail.frustumCulled=false;detail.renderOrder=35;parent.add(detail);
 const sleeve=fitted(parent);
 let last=-1;
 return (t,zoom)=>{
  detail.visible=zoom;
  const f=step(t,7,9.5);
  open.value=f;wet.value=step(t,13.05,13.42);
  if(f===last)return;last=f;sleeve(f);
  for(let i=0;i<=rows;i++)for(let j=0;j<sides;j++){
   const u=i/rows,a=j*2*Math.PI/sides;
   const fold=.055*Math.cos(7*a+.31)+.03*Math.sin(11*a);
   const inner=(.103+.322*f)*(1+(1.75-f)*fold);
   const r=(1-step(u,.84,.99))*T.MathUtils.lerp(1-.055*f+.18*fold,inner,step(u,.32,.82));
   const z=-.52+.98*step(u,0,.49)-.69*step(u,.6,.92);
   vertices.setXYZ(i*sides+j,r*Math.cos(a),r*Math.sin(a),z+fold*.25);
  }
  vertices.needsUpdate=true;g.computeVertexNormals();
 };
}

function fitted(parent){
 const sides=40,rows=30,g=patchTube(rows,sides),p=g.attributes.position,relaxed={value:0};
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{relaxed},
  vertexShader:'varying vec3 N;varying vec2 q;void main(){q=uv;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 N;varying vec2 q;uniform float relaxed;
  void main(){
   vec3 n=normalize(N);
   float fibre=.5+.5*sin(q.y*118.+1.3*sin(q.x*25.13));
   float light=.5+.42*max(0.,dot(n,vec3(-.4,.46,.79)));
   float glow=pow(max(0.,dot(n,vec3(-.36,.29,.884))),22.);
   vec3 c=mix(vec3(.72,.16,.11),vec3(.93,.38,.25),.35+.4*fibre)*light+glow*vec3(.4,.28,.18);
   float ends=smoothstep(0.,.34,q.y)*(1.-smoothstep(.7,1.,q.y));
   gl_FragColor=vec4(c,ends*(.74-.22*relaxed));
   #include <colorspace_fragment>
  }`});
 const m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=5;parent.add(m);
 const axis=papilla.clone().sub(meet),length=axis.length();
 m.position.copy(meet);m.quaternion.setFromUnitVectors(V(0,0,1),axis.normalize());
 return f=>{
  relaxed.value=f;
  for(let i=0;i<=rows;i++)for(let j=0;j<=sides;j++){
   const u=i/rows,a=j*2*Math.PI/sides,k=i*(sides+1)+j;
   const belly=Math.sin(Math.PI*Math.min(1,u*1.04))**1.6;
   const r=1.06+belly*(.86-.2*f)*(1+.035*Math.cos(5*a+.4))+.5*step(u,.72,1);
   p.setXYZ(k,r*Math.cos(a),r*Math.sin(a),length*(-.12+1.1*u));
  }
  p.needsUpdate=true;g.computeVertexNormals();
 };
}
function patchTube(rows,sides){
 const pos=[],uv=[],ix=[];
 for(let i=0;i<=rows;i++)for(let j=0;j<=sides;j++){
  pos.push(0,0,0);uv.push(j/sides,i/rows);
  if(i&&j){const k=i*(sides+1)+j;ix.push(k-sides-2,k-sides-1,k,k-sides-2,k,k-1)}
 }
 const g=new T.BufferGeometry();g.setIndex(ix);
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g;
}

export function biliary(parent,gall,bile){
 const root=new T.Group();parent.add(root);
 const charge=liquid(root,channel(bile,[2]),hepatic,hepatic.length-1,true);
 const run=liquid(root,channel(bile,[0,1,3]),cystic.concat(common.slice(1)),cystic.length-1);
 const outlet=sphincter(root);
 const light=new T.Color(0x9af78f),dark=new T.Color(0x1aa263);
 const reservoir=new T.Mesh(gall.geometry.clone(),new T.MeshStandardMaterial({
  color:light,transparent:true,roughness:.25,depthWrite:false,side:T.FrontSide}));
 reservoir.renderOrder=-1;root.add(reservoir);
 // The bag empties towards its neck. The rim welded to the cystic duct
 // stays put, so the joint holds while the volume changes.
 const wall=gall.geometry.attributes.position,rest=wall.array.slice(),out=gall.geometry.attributes.normal;
 const inner=reservoir.geometry.attributes.position;
 const d=reach(gall.geometry,shared(gall.geometry,bile.geometry).map(p=>p[0]),60);
 const loose=Array.from(d,x=>step(Math.min(x,60),.4,15));
 let last=-1;
 function squeeze(k){
  if(k===last)return;last=k;
  for(let i=0;i<wall.count;i++){
   const f=1+(k-1)*loose[i],inset=.16+1.5*loose[i];
   const x=neck.x+(rest[3*i]-neck.x)*f,y=neck.y+(rest[3*i+1]-neck.y)*f,z=neck.z+(rest[3*i+2]-neck.z)*f;
   wall.setXYZ(i,x,y,z);inner.setXYZ(i,x-inset*out.getX(i),y-inset*out.getY(i),z-inset*out.getZ(i));
  }
  wall.needsUpdate=inner.needsUpdate=true;
 }
 return (visible,t,zoom=false)=>{
  root.visible=visible;
  if(!visible){squeeze(1);return}
  const fill=step(t,3.7,6.4),drain=step(t,7,13.4),volume=fill-.77*drain;
  squeeze(.82+.18*volume);
  reservoir.material.color.copy(light).lerp(dark,step(t,4,7));
  reservoir.material.opacity=.18+.72*volume;
  charge(t);run(t);outlet(t,zoom);
 };
}
