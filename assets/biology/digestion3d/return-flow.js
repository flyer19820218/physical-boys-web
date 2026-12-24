// Atlas in mm. Trace a chylomicron only as far as the neck veins.
import * as T from 'three';
import {GLTFLoader} from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {stitch,gutLinks,layered} from './joints.js?v=joint1';
import {MeshoptDecoder} from '../../vendor/three/examples/jsm/libs/meshopt_decoder.module.js';
const V=(...v)=>new T.Vector3(...v);
const {lerp:mix,smoothstep:step,clamp}=T.MathUtils;
const dir='../anatomy3d/';
export async function loadReturn(){
 const loader=new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
 const url=name=>new URL(name,import.meta.url).href;
 const [atlas,...parts]=await Promise.all([dir+'si_scene_v1_lite.glb',
  'vessels_v2.glb','foregut_v2.glb','bowel_v2.glb','colon_v2.glb'].map(f=>loader.loadAsync(url(f))));
 const meshes={};
 for(const p of parts)for(const m of [...p.scene.children])meshes[m.name]=m;
 return buildReturn(atlas.scene,meshes);
}

// Semi-transparent atlas surfaces. A soft rim preserves the organ outline
// behind the active vessels. Vessel walls are drawn before their contents.
// _fade lets a vessel run on instead of ending in a cut face, _tone and
// _vein shift its colour towards the structure it joins.
function surface(color,alpha,wall=false,tone=color,vein=color){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{tone:{value:new T.Color(color)},opacity:{value:alpha},wall:{value:+wall},
   toneB:{value:new T.Color(tone)},toneC:{value:new T.Color(vein)},joinA:{value:new T.Vector3()}},
  vertexShader:`
   attribute vec4 joinW;attribute float _fade,_tone,_vein;
   varying vec3 N,P,mixed;varying vec4 vJoin;
   void main(){
    vJoin=joinW;mixed=vec3(_fade,_tone,_vein);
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
   varying vec3 N,P,mixed; varying vec4 vJoin; uniform vec3 tone,toneB,toneC,joinA; uniform float opacity,wall;
   void main(){
    vec3 n=normalize(N),v=normalize(-P),l=normalize(vec3(-.46,.73,.65));
    vec3 hue=mix(mix(tone,toneB,mixed.y),toneC,mixed.z);
    float a=opacity;for(int i=0;i<3;i++)a=mix(a,joinA[i],vJoin[i]);
    a*=(1.-mixed.x)*vJoin.w;
    float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
    a*=smoothstep(-.3,-.04,dot(n,v)); // no hard slivers on inner bends
    float d=.55+.45*dot(n,l);
    float glint=pow(max(0.,dot(n,normalize(v+l))),32.);
    vec3 c=hue*(.31+.94*d*d+.17*wall)+(.13+.16*wall)*vec3(.68,.88,1.)*rim+glint*.32;
    gl_FragColor=vec4(c,min(.95,a*(.54+.72*rim+.26*wall+.19*glint)));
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
function routes(){
 const r={};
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
 // Samples inside the atlas neck veins. +X is the person's left.
 r.neck=branch([[23.1,1412.3,74.5],[22.8,1410,75.2],[18.2,1405,77.3],
  [12.4,1400,79.4],[6.4,1395,81.2],[-1.3,1390,81.3],[-7.2,1385,79.9],
  [-11.5,1380,78.2],[-14.1,1375,76]],1);
 return r;
}
function track(r){
 const stages=[[313,318,'intestinal',0,.29],[318,323,'intestinal',.29,1],
  [323,330,'duct',0,.90],[330,333,'duct',.90,1],[333,336,'neck']];
 return (t,p)=>{
  const [a,b,k,from=0,to=1]=stages.find(row=>t<=row[1])||stages.at(-1);
  const u=clamp((t-a)/(b-a),0,1);
  return r[k].sample(mix(from,to,.64*u+.36*step(u,0,1)),p);
 };
}
function particles(root){
 const bead=new T.SphereGeometry(1,20,14);
 function token(name,geo,col){
  const mesh=part(root,geo,surface(col,1.35,true),12);mesh.name=name;
  part(mesh,geo,surface(0x361536,1.23,true),11).scale.setScalar(1.19);
  return mesh;
 }
 const fat=token('chylomicron',bead,0xffc66b);
 const pearls=new T.InstancedMesh(bead,surface(0xfff2d3,1.4,true),28),matrix=new T.Matrix4();
 for(let j=0;j<28;j++){
  const z=1-2*(j+.5)/28,q=Math.sqrt(1-z*z);
  pearls.setMatrixAt(j,matrix.makeScale(.215,.215,.215).setPosition(q*Math.cos(2.4*j),q*Math.sin(2.4*j),z));
 }
 pearls.renderOrder=13;fat.add(pearls);
 return fat;
}
// Vertical field in atlas mm, azimuth, and how closely to follow the
// particle. Framing depends only on the clock, including on a backward seek.
const shots=[
 [313,13,.8,1],[316,40,.56,.98],[320.5,376,.27,.97],[321.5,376,.28,.95],[323,315,.52,.91],
 [326,400,.76,.94],[328,308,.56,1],[330,156,.24,.96],[332,88,.09,.98],
 [334,129,.08,.98],[336,177,.02,.96],[338.7,545,.29,0],[339,545,.29,0]
];
function shot(t){
 let i=1;while(i<shots.length-1&&shots[i][0]<t)i++;
 const a=shots[i-1],b=shots[i],u=step(t,a[0],b[0]);
 return a.map((v,j)=>mix(v,b[j],u));
}
export function buildReturn(atlas,meshes){
 const root=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,5000);
 const r=routes(),locate=track(r),size=new T.Vector2();
 const mats={
  bowel:surface(0xf29277,.48),liver:surface(0xcf5c51,.55),heart:surface(0xd85665,.6),
  lung:surface(0xef9e97,.11),colon:surface(0xe7816b,.24),back:surface(0x84bad0,.13),
  arterial:surface(0xee4b46,.33,true),
  neck:surface(0x47a5ea,.85,true,0xd85665),lymph:surface(0x44e8a4,1,true,0x96ef96,0x47a5ea),
  nodes:surface(0x96ef96,.84,true)
 };
 for(const m of [...atlas.children]){
  if(!m.isMesh)continue;
  const id=(m.userData.name||'').split('.').at(-1);
  let key;
  if(id==='liver')key='liver';
  else if(/lung/.test(id))key='lung';
  else if(/atrium|ventricle/.test(id))key='heart';
  else if(/spleen|pancreas|trachea/.test(id))key='back';
  if(!key)continue;
  m.position.multiplyScalar(1000);m.scale.multiplyScalar(1000);
  m.material=mats[key];m.renderOrder=1;root.add(m);
  if(id==='right_atrium'){
   // The atlas closes the atrium with a flat lid. Dissolve it under the vein.
   const p=m.geometry.attributes.position,f=new Float32Array(p.count),q=V();
   m.updateMatrix();
   for(let i=0;i<p.count;i++)f[i]=step(q.fromBufferAttribute(p,i).applyMatrix4(m.matrix).y,1331,1344);
   m.geometry.setAttribute('_fade',new T.BufferAttribute(f,1));
  }
 }
 // One continuous bowel, shared with the other scenes. Every part has a
 // material of its own, so neighbours can cross-fade at the joints.
 const gut={},kinds={gastric:'back',duodenum:'bowel',small:'bowel',appendix:'colon',ascending:'colon',transverse:'colon',descending:'colon',sigmoid:'colon'};
 for(const [name,kind] of Object.entries(kinds)){
  const mat=mats[kind].clone();mat.uniforms.opacity=mats[kind].uniforms.opacity;
  gut[name]=part(root,meshes[name].geometry,mat,1);gut[name].name=name;gut[name].userData=meshes[name].userData;
 }
 const joints=stitch(gut,gutLinks.filter(l=>gut[l[0]]&&gut[l[1]]));
 layered(gut);
 for(const [name,mat,order] of [['arteries','arterial',2],['veins','neck',6],['lymph','lymph',7],['nodes','nodes',8]])
  part(root,meshes[name].geometry,mats[mat],order).name=name;
 const mark=particles(root);
 const target=V(),center=V(0,1190,84),spot=V();
 const set=(key,v)=>{mats[key].uniforms.opacity.value=v};
 return (renderer,t,wide,turn,tilt)=>{
  const [,span,yaw,weight]=shot(t),focus=wide?0:weight;
  const sz=renderer.getSize(size);cam.aspect=sz.x/sz.y;
  const height=(wide?545:span)*Math.max(1,.86/cam.aspect);
  const radius=height*.5/Math.tan(14*Math.PI/180);
  const close=wide?0:1-step(span,25,160);
  set('lymph',1);set('nodes',.82);set('arterial',.28-.18*close);
  set('neck',.93);set('bowel',.55-.21*close);
  set('colon',.33-.23*close);set('back',.12-.095*close);
  set('heart',.68-.24*close);set('liver',.31);
  for(const {name,other,k} of joints.seams)gut[name].material.uniforms.joinA.value.setComponent(k,gut[other].material.uniforms.opacity.value);
  mark.visible=t<336;
  locate(t,mark.position);
  target.copy(center).lerp(mark.position,focus);
  // Keep the target inside the frame when leaving the intestinal wall.
  if(t<336&&!wide&&target.distanceTo(mark.position)>height*.20)
   target.sub(mark.position).setLength(height*.20).add(mark.position);
  cam.position.setFromSphericalCoords(radius,Math.PI/2-.075-tilt,(wide?.29:yaw)+turn).add(target);
  cam.near=radius*.025;cam.far=radius+820;cam.lookAt(target);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  if(mark.visible){
   const m=mark;
   const depth=-spot.copy(m.position).applyMatrix4(cam.matrixWorldInverse).z;
   const px=Math.max(8,Math.min(14,sz.y*.021));
   m.scale.setScalar(height*depth/radius*px/sz.y);
   m.quaternion.copy(cam.quaternion);
   m.rotateY(t*1.4);
  }
  renderer.render(root,cam);
  return spot.copy(mark.position).project(cam);
 };
}
