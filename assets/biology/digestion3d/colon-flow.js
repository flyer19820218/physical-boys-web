// Atlas millimetres. Zero is the ileocecal junction. The first 3 seconds
// pick up the chyme at the end of the duodenal close-up.
import {colonLining} from './colon-lining.js?v=fat1';
import * as T from 'three';
import {GLTFLoader} from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {waypoints} from './paths.js?v=joint1';
import {passage} from './lumen.js?v=joint1';
import {stitch,gutLinks,fadeEnd,layered,softRing} from './joints.js?v=joint1';

const V=T.Vector3, smooth=T.MathUtils.smoothstep, mix=T.MathUtils.lerp;
const valve=new V(-73.26,968.05,79.89),outlet=new V(-.25,801,5.8);
const up=new V(0,1,0),forward=new V(0,0,1);
function transit(loop,profiles){
 let prev;
 const [,,,duo,small,large,rectum]=waypoints(loop).map(([id,,arr])=>{
  const nodes=arr.map(p=>new V(...p));
  if(prev)nodes.unshift(prev);
  prev=nodes.at(-1);
  return passage(id,nodes,profiles[id-1]);
 });
 const start=-small.length,end=large.length;
 const keys=[[376,start-32.71],[379,start],[381,start+120],[387,-936],[393,-189],
  [395,-62],[397,-18],[400,0],[403,33],[409,120],[414,188],[420,273],
  [426,357],[435,526],[442,end],[447,end+72],[451,end+72],[456.8,end+156]];
 function at(t){
  const i=keys.findIndex(k=>k[0]>t);
  if(i<0)return keys.at(-1)[1];
  if(!i)return keys[0][1];
  const [a,x]=keys[i-1],[b,y]=keys[i],u=(t-a)/(b-a);
  return mix(x,y,mix(u,smooth(u,0,1),a===451||b===447?1:.38));
 }
 const tip=new V();
 function sample(d,p){
  if(d<start)return duo.sample(duo.length+d-start,p);
  if(d<0)return small.sample(small.length+d,p);
  if(d<end){
   const r=large.sample(d,p);
   return d<4?Math.max(2.7,r):r;
  }
  // The canal is wide open by the time anything passes this far.
  const s=d-end,r=mix(rectum.sample(s,p),5.7,smooth(s,88,98));
  if(s<104)return r;
  const f=smooth(s,104,110);
  p.lerp(tip.set(outlet.x,923-s,outlet.z),f);
  return mix(r,5.7,f);
 }
 return {at,sample};
}

const noise=`
float hash3(vec3 p){
 p=fract(p*.1031);
 p+=dot(p,p.zyx+31.32);
 return fract((p.x+p.y)*p.z);
}
float grain(vec3 p){
 vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 vec2 h=vec2(0.,1.);
 return mix(mix(mix(hash3(i),hash3(i+h.yxx),f.x),mix(hash3(i+h.xyx),hash3(i+h.yyx),f.x),f.y),
            mix(mix(hash3(i+h.xxy),hash3(i+h.yxy),f.x),mix(hash3(i+h.xyy),hash3(i+h.yyy),f.x),f.y),f.z);
}`;
function wall(kind,shared){
 const muscle=kind==='sphincter'||kind==='valve';
 const colon=['ascending','transverse','descending','sigmoid'].includes(kind);
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{...shared,alpha:{value:1},joinA:{value:new T.Vector3()}},
  vertexShader:`
   attribute vec4 joinW;varying vec4 vJoin;
   uniform vec3 squeeze,axis,centre;
   uniform float pressure,full,opening;
   varying vec3 P,N;
   varying float motion,light;
   void main(){
    vec3 q=position;
    motion=0.;
    vJoin=joinW;
    ${colon||kind==='small'||kind==='appendix'?`
    vec3 v=q-squeeze;
    float z=dot(v,axis);
    float pinch=pressure*(1.-smoothstep(1.,14.,abs(z)))*(1.-smoothstep(19.,34.,length(v)))${kind==='small'?'*2.*joinW.y':kind==='appendix'?'*2.*joinW.x':''};
    q-=(v-axis*z)*pinch*.28;
    motion=pinch;`:''}
    ${kind==='sigmoid'?`
    vec3 r=q-vec3(-3.,850.,2.);
    q.xz+=.17*full*r.xz*(1.-smoothstep(7.,29.,abs(r.y)))*(1.-2.*joinW.x);`:''}
    ${kind==='sphincter'||kind==='sigmoid'?`
    // Canal and muscle widen together and keep their order.
    vec2 d=q.xz-vec2(-.25,5.8);
    float r0=length(d);
    q.xz+=normalize(d+vec2(.0001))*max(0.,8.2-.78*r0)*opening*(1.-smoothstep(810.,825.,q.y));`:''}
    light=1.-smoothstep(10.,54.,length(q-centre));
    P=q;N=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
   }`,
  fragmentShader:`
   varying vec3 P,N;
   varying float motion,light;
   uniform float alpha;uniform vec3 joinA;varying vec4 vJoin;
   ${noise}
   void main(){
    float a=alpha;for(int i=0;i<3;i++)a=mix(a,joinA[i],vJoin[i]);a*=vJoin.w;
    vec3 n=normalize(N);
    a*=smoothstep(-.3,-.04,n.z);
    float rim=pow(1.-abs(n.z),2.);
    float diffuse=max(0.,dot(n,vec3(-.42,.65,.63)));
    float spec=pow(max(0.,dot(n,vec3(-.25,.4,.882))),24.);
    float fleck=grain(P*.42)*.34+grain(P*.09)*.66;
    vec3 base=mix(${muscle?'vec3(.46,.058,.06),vec3(.9,.29,.2)':'vec3(.34,.039,.058),vec3(.85,.29,.24)'},fleck);
    base*=.41+.66*diffuse;
    base+=vec3(.49,.26,.20)*rim+vec3(.44,.4,.32)*spec;
    base+=vec3(.24,.073,.025)*light+vec3(.45,.21,.13)*motion;
    gl_FragColor=vec4(base,a*min(1.,.59+.46*rim+.17*diffuse+.19*motion-${muscle?'0.':'.32'}*light));
    #include <colorspace_fragment>
   }`
 });
}

// Connect successive sections of a deforming volume without drawing its path.
function surface(rows,sides){
 const g=new T.BufferGeometry(),count=(rows+1)*sides,idx=[];
 for(const name of ['position','normal']){
  g.setAttribute(name,new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage));
 }
 for(let i=1;i<=rows;i++)for(let j=0;j<sides;j++){
  const k=i*sides+j,l=i*sides+(j+1)%sides;
  idx.push(k-sides,l-sides,k,l-sides,l,k);
 }
 g.setIndex(idx);
 return g;
}

function meal(scene,sample){
 const rows=64,sides=24,g=surface(rows,sides);
 const mat=new T.ShaderMaterial({transparent:true,uniforms:{dry:{value:0},fade:{value:1}},
  vertexShader:`
   varying vec3 N,Q;
   void main(){
    N=normalMatrix*normal;
    float az=float(gl_VertexID%24)*.261799;
    Q=vec3(cos(az),sin(az),float(gl_VertexID/24)*.065);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec3 N,Q;
   uniform float dry,fade;
   ${noise}
   void main(){
    vec3 n=normalize(N);
    float crumb=grain(Q*5.)*.48+grain(Q*16.)*.35+grain(Q*33.)*.17;
    float pulp=smoothstep(.53,.75,grain(Q*vec3(4.,4.,8.)));
    float shine=pow(max(0.,dot(n,vec3(-.25,.4,.882))),18.);
    float lum=.46+.48*max(0.,dot(n,vec3(-.46,.66,.59)));
    vec3 colour=mix(vec3(.81,.33,.055),vec3(.32,.089,.022),dry);
    colour*=lum*(.32+crumb*1.3);
    colour+=vec3(.86,.56,.23)*smoothstep(.61,.83,crumb)*(1.-.75*dry);
    colour=mix(colour,vec3(.94,.67,.28)*lum,pulp*(1.-dry)*.86);
    colour+=vec3(.89,.87,.76)*shine*(.29-.23*dry);
    colour+=vec3(.19,.071,.012)*pow(1.-abs(n.z),2.);
    gl_FragColor=vec4(colour,fade);
    #include <colorspace_fragment>
   }`});
 const m=new T.Mesh(g,mat);m.frustumCulled=false;m.renderOrder=0;scene.add(m);
 const points=Array.from({length:rows+1},()=>new V()),space=new Float32Array(rows+1);
 const a=new V(),b=new V(),tangent=new V(),normal=new V();
 return (t,d)=>{
  const dry=smooth(t,409,432),span=mix(16,23,smooth(d,-15,40))-8*dry;
  mat.uniforms.dry.value=dry;
  mat.uniforms.fade.value=1-smooth(t,456.25,456.95);
  m.visible=t<456.95;
  if(!m.visible)return;
  const {position,normal:n}=g.attributes;
  for(let i=0;i<=rows;i++)space[i]=sample(d+span*(2*i/rows-1),points[i]);
  for(let i=0;i<=rows;i++){
   const u=2*i/rows-1,p=points[i];
   tangent.subVectors(points[Math.min(i+1,rows)],points[Math.max(i-1,0)]).normalize();
   if(!i)a.copy(Math.abs(tangent.z)<.96?forward:up);
   b.crossVectors(tangent,a).normalize();a.crossVectors(b,tangent).normalize();
   const radius=Math.min(10.6-1.5*dry,space[i]*.92)*Math.pow(Math.max(0,1-u*u),.53-.26*dry);
   for(let j=0;j<sides;j++){
    const phi=j*2*Math.PI/sides;
    normal.copy(a).multiplyScalar(Math.cos(phi)).addScaledVector(b,Math.sin(phi));
    const wet=(1-dry)*Math.sin(8*u-t*2.6+phi*2);
    const r=radius*(.855+.095*wet+.047*Math.sin(13*u+Math.cos(phi*3+u*4))+.035*Math.cos(phi*5+u*6));
    const k=i*sides+j;
    position.setXYZ(k,p.x+r*normal.x,p.y+r*normal.y,p.z+r*normal.z);
   }
  }
  position.needsUpdate=true;g.computeVertexNormals();n.needsUpdate=true;
 };
}

// Water travels outwards only as far as the first surface of the actual
// bowel. Resolve intersections once, so scrubbing has no simulation history.
function water(scene,meshes,{sample,at}){
 const targets=[meshes.ascending,meshes.transverse,meshes.descending];
 for(const m of targets)m.material.side=T.DoubleSide;
 const ray=new T.Raycaster(),seeds=[];
 for(let j=0;j<100;j++){
  const time=409+j*.164,d=at(time),src=new V(),ahead=new V(),behind=new V();
  const radius=sample(d,src);
  sample(d+2,ahead);sample(d-2,behind);
  const axis=ahead.sub(behind).normalize();
  const dir=new V().crossVectors(axis,forward).normalize().applyAxisAngle(axis,j*2.39996);
  ray.set(src,dir);
  const hit=ray.intersectObjects(targets)[0];
  if(!hit||hit.distance<radius*.7||hit.distance>36)continue;
  seeds.push({time,from:src.addScaledVector(dir,radius*.45),to:hit.point});
 }
 for(const m of targets)m.material.side=T.FrontSide;
 const mat=new T.ShaderMaterial({transparent:true,
  vertexShader:`varying vec3 N;
   void main(){N=normalMatrix*normal;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 N;
   void main(){
    float k=pow(max(0.,dot(normalize(N),vec3(-.4,.5,.765))),5.);
    gl_FragColor=vec4(vec3(.008,.59,1.)+k*vec3(.9,.55,.1),1.);
    #include <colorspace_fragment>
   }`});
 const batch=new T.InstancedMesh(new T.SphereGeometry(1,12,8),mat,12);
 batch.frustumCulled=false;batch.renderOrder=8;scene.add(batch);
 const obj=new T.Object3D();
 return t=>{
  let count=0;
  for(const drop of seeds){
   const u=(t-drop.time)/1.35;
   if(u<0||u>=1)continue;
   obj.position.lerpVectors(drop.from,drop.to,u);
   obj.scale.setScalar(1.42*smooth(u,0,.17)*(1-smooth(u,.78,1)));
   obj.updateMatrix();batch.setMatrixAt(count++,obj.matrix);
  }
  batch.count=count;batch.visible=count>0;batch.instanceMatrix.needsUpdate=true;
 };
}

// Two soft lips where the ileum opens into the caecum. They grow out of the
// neck wall, where they are fully transparent, and part as food goes through.
function lips(scene,shared,sample){
 const rows=14,sides=44,g=surface(rows,sides),m=new T.Mesh(g,wall('valve',shared));
 m.material.side=T.DoubleSide;m.frustumCulled=false;m.renderOrder=1.5;scene.add(m);
 const fade=new Float32Array(4*(rows+1)*sides);
 for(let i=0;i<=rows;i++)for(let j=0;j<sides;j++)fade[4*(i*sides+j)+3]=smooth(i/rows,.02,.45);
 g.setAttribute('joinW',new T.BufferAttribute(fade,4));
 const a=new V(),b=new V();
 sample(4,a);sample(-4,b);m.position.copy(a).lerp(b,.5);
 m.quaternion.setFromUnitVectors(forward,a.sub(b).normalize());
 let last=-1;
 return t=>{
  const pass=smooth(t,396.6,398.4)*(1-smooth(t,402.2,403.9));
  if(pass===last)return;last=pass;
  for(let i=0;i<=rows;i++)for(let j=0;j<sides;j++){
   const u=i/rows,f=smooth(u,0,1),phi=j*2*Math.PI/sides,curl=Math.sin(Math.PI*Math.min(1,u*1.15));
   const x=mix(6.3,4.5,f),y=mix(6.3,.55+3.9*pass,f);
   g.attributes.position.setXYZ(i*sides+j,x*Math.cos(phi),y*Math.sin(phi),-1.6+(3.6-1.2*pass)*u+.5*curl);
  }
  g.attributes.position.needsUpdate=true;g.computeVertexNormals();
 };
}

export async function loadColon(){
 const url=n=>new URL(n,import.meta.url).href,loader=new GLTFLoader();
 const [profiles,loop,...parts]=await Promise.all([
  ...['clearance.json?v=joint1','loops_v2.json'].map(n=>fetch(url(n)).then(r=>r.json())),
  ...['foregut_v2','bowel_v2','colon_v2'].map(n=>loader.loadAsync(url(n+'.glb')))
 ]);
 const track=transit(loop,profiles),{sample,at}=track;
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.4,2600),size=new T.Vector2();
 const centre=new V(),squeeze=new V(),axis=new V();
 const shared={centre:{value:centre},squeeze:{value:squeeze},axis:{value:axis},
  pressure:{value:0},full:{value:0},opening:{value:0}};
 const meshes={},names=['duodenum','small','appendix','ascending','transverse','descending','sigmoid','sphincter'];
 for(const part of parts)for(const mesh of [...part.scene.children]){
  if(!names.includes(mesh.name))continue;
  mesh.geometry.computeVertexNormals();
  mesh.material=wall(mesh.name,shared);mesh.renderOrder=mesh.name==='small'?1:2;
  meshes[mesh.name]=mesh;scene.add(mesh);
 }
 const joints=stitch(meshes,gutLinks.filter(l=>names.includes(l[0])&&names.includes(l[1])));
 // The stomach is not part of this view. Let the duodenum fade towards it.
 fadeEnd(meshes.duodenum.geometry,(x,y)=>y>1115,24);
 layered(meshes);softRing(meshes.sphincter.geometry);
 const updateMeal=meal(scene,sample),updateWater=water(scene,meshes,track),updateValve=lips(scene,shared,sample);
 const target=new V(),overview=new V(0,953,68),bowel=new V(2,1007,93),low=new V(-2,843,5);
 let lining;
 return (renderer,t,wide,turn,tilt)=>{
  // Hold the transverse colon at the same position during the microscope cutaway.
  if(t>=386&&t<420)return (lining??=colonLining())(renderer,t-386,wide,turn,tilt);
  if(t<386)t+=34;
  const d=at(t),open=smooth(t,451,452.35)*(1-smooth(t,456.2,457.45));
  sample(d,centre);sample(d-24,squeeze);sample(d-19,axis);axis.sub(squeeze).normalize();
  shared.pressure.value=smooth(t,403,404)*((1-smooth(t,441,443))*(1-smooth(t,408,409)+smooth(t,427,428))+.7*smooth(t,451,452)*(1-smooth(t,453,454.4)));
  shared.full.value=smooth(t,443,447)*(1-smooth(t,451,454));
  shared.opening.value=open;
  updateValve(t);updateMeal(t,d);updateWater(t);
  const broad=smooth(t,376,381)*(1-smooth(t,393,397));
  const follow=smooth(t,393,397),distal=smooth(t,442,446);
  const yaw=-.22*(1-follow)-.44*follow*(1-smooth(t,403,409))-.25*smooth(t,426,436);
  target.copy(centre).lerp(bowel,broad).lerp(low,distal);
  target.y-=28*smooth(t,450,455);
  target.y+=10*smooth(t,457,459);
  let height=mix(93,279,broad)+41*smooth(t,401,405)-24*smooth(t,409,413)
    +38*smooth(t,422,430)+12*distal;
  if(wide){target.copy(overview);height=489}
  for(const name of names){
   const alpha=meshes[name].material.uniforms.alpha;
   alpha.value=name==='small'?.73-.58*smooth(t,398,403):name==='duodenum'?.76-.6*broad-.64*follow:
    name==='sphincter'?.95:name==='appendix'?.76:.34+.54*smooth(t,393,400);
   if(wide)alpha.value=Math.max(.37,alpha.value);
  }
  for(const {name,other,k} of joints.seams)meshes[name].material.uniforms.joinA.value.setComponent(k,meshes[other].material.uniforms.alpha.value);
  renderer.getSize(size);cam.aspect=size.x/size.y;
  const distance=height*Math.max(1,1.14/cam.aspect)/(2*Math.tan(14*Math.PI/180));
  cam.position.setFromSphericalCoords(distance,Math.PI/2-tilt-.065,(wide?0:yaw)+turn).add(target);
  cam.lookAt(target);cam.updateProjectionMatrix();renderer.render(scene,cam);
  return centre;
 };
}
