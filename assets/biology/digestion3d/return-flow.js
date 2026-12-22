// Anatomy atlas frame in mm. Use the transport lesson's vessel samples
// for BOTH the tube wall and its contents, including every junction.
import * as T from 'three';
import {GLTFLoader} from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '../../vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
const V=(...v)=>new T.Vector3(...v);
const {lerp:mix,smoothstep:step,clamp}=T.MathUtils;
const dir='../anatomy3d/';
export async function loadReturn(){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const url=name=>new URL(name,import.meta.url).href;
 async function read(path){
  const r=await fetch(url(path));if(!r.ok)throw Error(path+' '+r.status);return r.json();
 }
 const [atlas,paths,parts]=await Promise.all([
  loader.loadAsync(url(dir+'si_scene_v1_lite.glb')),
  read(dir+'si_centerlines_v1.json'),read('lymph-parts.json?v=4d1')
 ]);
 return buildReturn(atlas.scene,paths.segments,parts);
}

// Semi-transparent atlas surfaces. A soft rim preserves the organ outline
// behind the active vessels. Vessel walls are drawn before their contents.
function surface(color,alpha,wall=false){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{tone:{value:new T.Color(color)},opacity:{value:alpha},wall:{value:+wall}},
  vertexShader:`
   varying vec3 N,P;
   void main(){
    vec4 q=vec4(position,1.);
    vec3 n=normal;
    #ifdef USE_INSTANCING
     q=instanceMatrix*q;
     n=mat3(instanceMatrix)*n;
    #endif
    N=normalMatrix*n;
    P=(modelViewMatrix*q).xyz;
    gl_Position=projectionMatrix*vec4(P,1.);
   }`,
  fragmentShader:`
   varying vec3 N,P; uniform vec3 tone; uniform float opacity,wall;
   void main(){
    vec3 n=normalize(N),v=normalize(-P),l=normalize(vec3(-.46,.73,.65));
    float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
    float d=.55+.45*dot(n,l);
    float glint=pow(max(0.,dot(n,normalize(v+l))),32.);
    vec3 c=tone*(.31+.94*d*d+.17*wall)+(.13+.16*wall)*vec3(.68,.88,1.)*rim+glint*.32;
    gl_FragColor=vec4(c,min(.95,opacity*(.54+.72*rim+.26*wall+.19*glint)));
    #include <colorspace_fragment>
   }`
 });
}
function part(root,geometry,mat,order){
 if(!geometry.attributes.normal)geometry.computeVertexNormals();
 const m=new T.Mesh(geometry,mat);m.renderOrder=order;root.add(m);return m;
}
function path(points,radii){
 const distances=[0];
 for(let i=1;i<points.length;i++)distances.push(distances[i-1]+points[i].distanceTo(points[i-1]));
 const length=distances.at(-1);
 function sample(u,p){
  const d=clamp(u,0,1)*length;
  let i=1;while(i<points.length-1&&distances[i]<d)i++;
  return p.lerpVectors(points[i-1],points[i],(d-distances[i-1])/(distances[i]-distances[i-1]||1));
 }
 return {points,radii,length,sample,distances};
}
function branch(knots,radius){
 const c=new T.CatmullRomCurve3(knots.map(p=>V(...p)));
 const pts=c.getSpacedPoints(Math.max(24,Math.ceil(c.getLength()/1.4)));
 return path(pts,pts.map((p,i)=>typeof radius==='function'?radius(i/(pts.length-1)):radius));
}
function tube(root,route,material,order){
 const {points,radii}=route,side=14,xyz=[],normals=[],index=[];
 const a=V(1,0,0),b=V(),t=V(),n=V(),p=V();
 points.forEach((q,i)=>{
  t.subVectors(points[Math.min(i+1,points.length-1)],points[Math.max(0,i-1)]).normalize();
  if(Math.abs(a.dot(t))>.98)a.set(0,0,1);
  b.crossVectors(t,a).normalize();a.crossVectors(b,t).normalize();
  for(let j=0;j<side;j++){
   const f=2*Math.PI*j/side;
   n.copy(a).multiplyScalar(Math.cos(f)).addScaledVector(b,Math.sin(f));
   xyz.push(...p.copy(q).addScaledVector(n,radii[i]).toArray());normals.push(...n.toArray());
   const k=i*side+j,l=i*side+(j+1)%side;
   if(i)index.push(k-side,l-side,k,l-side,l,k);
  }
 });
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 g.setAttribute('normal',new T.Float32BufferAttribute(normals,3));g.setIndex(index);
 return part(root,g,material,order);
}
function routes(segments){
 const r={};
 for(const k of ['smv','portal','splenic','ivc_lower','ivc_upper','hv1','hv2',
  'liver_cap_a','liver_cap_b','liver_cap_c','liver_cap_d',...Array.from({length:10},(_,i)=>'ven_'+i)]){
  const s=segments[k];
  r[k]=path(s.points.map(p=>V(...p).multiplyScalar(1000)),s.radius.map(x=>x*1000));
 }
 // Duodenal wall next to the suspended chyme at [3,1081,96]. This
 // tributary is missing from the transport model's ten jejunal/ileal beds.
 const wall=[-2.96,1079.76,101.11];
 r.wall=branch([wall,[-4,1079.2,101.6],[-6.4,1079.6,102.7],[-8.8,1080.4,103.9],
  r.smv.points[57].toArray()],u=>.42+.83*u);
 // Representative lymphatic connections through atlas lymph nodes
 // (mesh 3056). Thoracic duct is schematic, ascending behind the heart.
 r.intestinal=branch([[-2.8,1080.15,101.55],[-3.7,1081.4,103.3],[-5.1,1081.8,105.9],
  [-7.73,1082.72,106.97],[-7.2,1088,107.6],[-7.7,1096.85,102.37],
  [-3.9,1103,96],[1.2,1109,83],[1,1114,64],[-3,1127,49],[-5,1140,44]],
  u=>.34+.88*Math.sqrt(u)+.84*step(u,.82,1));
 r.duct=branch([[-5,1140,44],[-6,1151,43],[-5,1168,41],[-4,1200,38],
  [-5,1245,32],[-1,1291,29],[7,1320,32],[10,1360,38],[13,1394,48],
  [17,1418,55],[21,1421,62],[23,1418,69],[23.1,1412.3,74.5]],
  u=>1.62+.55*(1-step(u,0,.06))+.085*Math.sin(42*u));
 // Samples inside the atlas neck veins and SVC. +X is the person's left.
 r.neck=branch([[23.1,1412.3,74.5],[22.8,1410,75.2],[18.2,1405,77.3],
  [12.4,1400,79.4],[6.4,1395,81.2],[-1.3,1390,81.3],[-7.2,1385,79.9],
  [-11.5,1380,78.2],[-14.1,1375,76]],1);
 r.svc=branch([[-14.1,1375,76],[-14.6,1370,75.5],[-15.4,1360,73.8],
  [-16.1,1350,72.4],[-16.5,1345,71.8],[-17,1339,72],[-19,1323,75]],1);
 return r;
}
function track(r){
 const start=r.smv.distances[57]/r.smv.length;
 const blood=[[314,318,'wall'],[318,325,'smv',start],[325,330,'portal'],
  [330,334,'liver_cap_a'],[334,335.5,'hv1'],[335.5,338.6,'ivc_upper']];
 const fat=[[342,347,'intestinal',0,.29],[347,352,'intestinal',.29,1],
  [352,359,'duct',0,.90],[359,362,'duct',.90,1],[362,365,'neck'],[365,367.7,'svc']];
 return (t,lymph,p)=>{
  const stages=lymph?fat:blood;
  const [a,b,k,from=0,to=1]=stages.find(row=>t<=row[1])||stages.at(-1);
  const u=clamp((t-a)/(b-a),0,1);
  return r[k].sample(mix(from,to,.64*u+.36*step(u,0,1)),p);
 };
}
function particles(root){
 const bead=new T.SphereGeometry(1,20,14);
 const hex=new T.CylinderGeometry(1,1,.64,6);hex.rotateX(Math.PI/2);
 function token(name,geo,col){
  const mesh=part(root,geo,surface(col,1.35,true),12);mesh.name=name;
  part(mesh,geo,surface(0x361536,1.23,true),11).scale.setScalar(1.19);
  return mesh;
 }
 const sugar=token('glucose',hex,0xffdb37),aa=token('amino',bead,0xca89ff);
 const fat=token('chylomicron',bead,0xffc66b);
 const pearls=new T.InstancedMesh(bead,surface(0xfff2d3,1.4,true),28),matrix=new T.Matrix4();
 for(let j=0;j<28;j++){
  const z=1-2*(j+.5)/28,q=Math.sqrt(1-z*z);
  pearls.setMatrixAt(j,matrix.makeScale(.215,.215,.215).setPosition(q*Math.cos(2.4*j),q*Math.sin(2.4*j),z));
 }
 pearls.renderOrder=13;fat.add(pearls);
 return {sugar,aa,fat};
}
// Vertical field in atlas mm, azimuth, and how closely to follow the
// particle. Framing depends only on the clock, including on a backward seek.
const shots=[
 [314,12,.65,1],[317,40,.45,.975],[320.5,383,.27,.96],[322,383,.20,.93],[325,224,.18,.8],
 [328,140,.14,.95],[331,119,-.29,.90],[334,175,-.37,.86],[339,248,-.44,.8],
 [342,13,.8,1],[345,40,.56,.98],[349.5,376,.27,.97],[350.5,376,.28,.95],[352,315,.52,.91],
 [355,400,.76,.94],[357,308,.56,1],[359,156,.24,.96],[361,88,.09,.98],
 [363,129,.08,.98],[366,193,-.24,.91],[368,253,-.37,.88],[371,545,.29,0],[372,545,.29,0]
];
function shot(t){
 let i=1;while(i<shots.length-1&&shots[i][0]<t)i++;
 const a=shots[i-1],b=shots[i],u=step(t,a[0],b[0]);
 return a.map((v,j)=>mix(v,b[j],u));
}
export function buildReturn(atlas,segments,parts){
 const root=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,5000);
 const r=routes(segments),locate=track(r),size=new T.Vector2();
 const mats={
  bowel:surface(0xf29277,.48),liver:surface(0xcf5c51,.55),heart:surface(0xd85665,.6),
  lung:surface(0xef9e97,.11),colon:surface(0xe7816b,.24),back:surface(0x84bad0,.13),
  arterial:surface(0xee4b46,.33,true),vein:surface(0x409fe4,.82,true),
  neck:surface(0x47a5ea,.85,true),lymph:surface(0x44e8a4,1,true),
  nodes:surface(0x96ef96,.84,true),small:surface(0x499cd5,.62,true)
 };
 for(const m of [...atlas.children]){
  if(!m.isMesh)continue;
  const id=(m.userData.name||'').split('.').at(-1);
  let key;
  if(/^(ileum|jejunum|duodenum)$/.test(id))key='bowel';
  else if(/colon|appendix/.test(id))key='colon';
  else if(id==='liver')key='liver';
  else if(/lung/.test(id))key='lung';
  else if(/atrium|ventricle/.test(id))key='heart';
  else if(/brachiocephalic_vein|superior_vena_cava/.test(id))key='neck';
  else if(/aorta|superior_mesenteric_artery/.test(id))key='arterial';
  else if(/stomach|spleen|pancreas|trachea/.test(id))key='back';
  if(!key)continue;
  m.position.multiplyScalar(1000);m.scale.multiplyScalar(1000);
  m.material=mats[key];m.renderOrder=key==='neck'?6:key==='arterial'?2:1;root.add(m);
 }
 for(const k of ['sub','jug','central','juxta']){
  const [pos,ix]=parts[k],g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(ix);
  const nodes=k==='central'||k==='juxta';
  part(root,g,nodes?mats.nodes:mats.neck,nodes?8:6).name=k;
 }
 for(const [k,v] of Object.entries(r)){
  if(k==='neck'||k==='svc')continue;
  const lymph=k==='intestinal'||k==='duct',small=k.startsWith('ven_')||k==='splenic'||k==='ivc_lower';
  tube(root,v,lymph?mats.lymph:small?mats.small:mats.vein,lymph?7:small?3:5).name=k;
 }
 const {sugar,aa,fat}=particles(root);
 const target=V(),center=V(0,1190,84),spot=V();
 const set=(key,v)=>{mats[key].uniforms.opacity.value=v};
 return (renderer,t,wide,turn,tilt)=>{
  const lipid=t>=339,both=t>=368;
  const [,span,yaw,weight]=shot(t),focus=wide?0:weight;
  const sz=renderer.getSize(size);cam.aspect=sz.x/sz.y;
  const height=(wide?545:span)*Math.max(1,.86/cam.aspect);
  const radius=height*.5/Math.tan(14*Math.PI/180);
  const close=wide?0:1-step(span,25,160);
  const venous=!lipid||both,green=lipid||wide;
  set('vein',venous?.94:.24);set('lymph',green?1:.13);
  set('small',(venous?.57:.17)*(1-.91*close));
  set('nodes',lipid?.82:.16);set('arterial',.28-.18*close);
  set('neck',lipid?.93:.31);set('bowel',.55-.21*close);
  set('colon',.33-.23*close);set('back',.12-.095*close);
  set('heart',.68-.24*close);set('liver',venous?.72:.31);
  const mark=lipid?fat:sugar;
  sugar.visible=aa.visible=!lipid;fat.visible=lipid&&!both;
  locate(t,lipid,mark.position);
  if(!lipid){
   locate(t-.9,false,aa.position);
   aa.visible=t>314.9;
  }
  target.copy(center).lerp(mark.position,focus);
  // Keep the target inside the frame when leaving the intestinal wall.
  if(t<368&&!wide&&target.distanceTo(mark.position)>height*.20)
   target.sub(mark.position).setLength(height*.20).add(mark.position);
  cam.position.setFromSphericalCoords(radius,Math.PI/2-.075-tilt,(wide?.29:yaw)+turn).add(target);
  cam.near=radius*.025;cam.far=radius+820;cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  for(const m of [mark,aa]){
   if(!m.visible)continue;
   const depth=-spot.copy(m.position).applyMatrix4(cam.matrixWorldInverse).z;
   const px=Math.max(8,Math.min(14,sz.y*.021));
   m.scale.setScalar(height*depth/radius*px/sz.y);
   m.quaternion.copy(cam.quaternion);
   if(m===fat)m.rotateY(t*1.4);else m.rotateY(.29*Math.sin(3*t));
  }
  renderer.render(root,cam);
  return spot.copy(mark.position).project(cam);
 };
}
