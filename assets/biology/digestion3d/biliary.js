// Both lessons use the same duct, gallbladder and outlet. Local clock in
// seconds: 0–7 between meals, 7–15 after food reaches the duodenum.
import * as T from 'three';
const V=(...a)=>new T.Vector3(...a),step=T.MathUtils.smoothstep;
const neck=V(-30.1,1157.75,92.88),fork=V(-15.42,1153,93.04);
const end=V(-57.55,1090.53,82.93),port=V(-55.2,1091,79.45);
const fromLiver=[V(-24,1182,98),V(-13,1177,99),V(-8.4,1167,96),V(-10.6,1159.3,94),fork];
// Sample coordinates for shading the original duct surface, not a visible line.
const cystic=[neck,V(-26,1161.3,92.7),V(-23,1162,92.8),V(-19,1159.7,92.9),V(-16.4,1156,93),fork];
const common=[fork,V(-14.3,1139,92.7),V(-14.9,1132,91.75),V(-17.3,1127,91.25),
 V(-24.7,1121,91.9),V(-38.6,1113,93),V(-48.2,1102,91.9),V(-53.8,1094,88.2),end,port];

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
  vertexShader:`attribute float arc;varying float x;varying vec3 N;
  void main(){x=arc;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float x;varying vec3 N;uniform float clock;
  void main(){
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

// A short sleeve of circular muscle on the terminal duct. The magnified
// end view uses the same moving geometry, with a dark recess behind it.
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
 function create(close){
  const mat=new T.ShaderMaterial({transparent:true,side:T.DoubleSide,depthWrite:false,depthTest:!close,
   uniforms:{wet,opening:open},
   vertexShader:`varying vec3 N,P;varying float band;
   void main(){
    P=position;band=uv.y;
    ${close?`
     N=normal;
     float aspect=projectionMatrix[1][1]/projectionMatrix[0][0];
     float size=min(.31,.22*aspect);
     gl_Position=vec4(vec2(.64,0.)+position.xy*size/vec2(aspect,1.),0.,1.);
    `:`
     N=normalMatrix*normal;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    `}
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
     gl_FragColor=vec4(mix(tissue,inside,lumen),${close?'1.':'.72-.22*opening'});
     #include <colorspace_fragment>
    }`});
  const m=new T.Mesh(g,mat);
  m.frustumCulled=false;m.renderOrder=close?35:5;parent.add(m);return m;
 }
 const ring=create(false),detail=create(true);
 ring.position.lerpVectors(end,port,.49);ring.scale.set(2.75,2.75,3.85);
 ring.quaternion.setFromUnitVectors(V(0,0,1),port.clone().sub(end).normalize());
 let last=-1;
 return (t,zoom)=>{
  detail.visible=zoom;
  const f=step(t,7,9.5);
  open.value=f;wet.value=step(t,13.05,13.42);
  if(f===last)return;last=f;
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

export function biliary(parent,gall,bile){
 const root=new T.Group();parent.add(root);
 function bridge(nodes,radius){
  const g=new T.TubeGeometry(new T.CatmullRomCurve3(nodes),32,radius,20,false);
  const mat=new T.MeshStandardMaterial({color:0xa6d58b,transparent:true,opacity:.38,depthWrite:false,roughness:.36});
  const m=new T.Mesh(g,mat);root.add(m);return m;
 }
 // Only two short missing links are supplied. Join the lower cut surface
 // in its own direction before turning into the duodenal wall.
 const liver=bridge(fromLiver,1.1),tip=bridge([end,V(-57.84,1090.29,82.2),V(-56.7,1090.45,80.65),port],.94);
 const charge=liquid(root,liver,fromLiver,fromLiver.length-1,true);
 const run=liquid(root,bile,cystic.concat(common.slice(1)),cystic.length-1);
 const release=liquid(root,tip,common,0);
 const outlet=sphincter(root);
 const light=new T.Color(0x9af78f),dark=new T.Color(0x1aa263);
 const reservoir=new T.Mesh(gall.geometry,new T.MeshStandardMaterial({
  color:light,transparent:true,roughness:.25,depthWrite:false,side:T.FrontSide}));
 root.add(reservoir);
 function scale(mesh,k){
  mesh.scale.setScalar(k);
  mesh.position.copy(neck).multiplyScalar(1-k);
 }
 return (visible,t,zoom=false)=>{
  root.visible=visible;
  if(!visible){scale(gall,1);return}
  const fill=step(t,3.7,6.4),drain=step(t,7,13.4),volume=fill-.77*drain;
  scale(gall,.82+.18*volume);scale(reservoir,.936*gall.scale.x);
  reservoir.material.color.copy(light).lerp(dark,step(t,4,7));
  reservoir.material.opacity=.18+.72*volume;
  charge(t);run(t);release(t);outlet(t,zoom);
 };
}
