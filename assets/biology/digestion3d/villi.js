// A small patch of the luminal surface. World units in views 0–2 are mm,
// in views 3–4 they are µm. These meshes never replace the atlas bowel.
import * as T from 'three';
const {sin,cos,PI,exp,pow}=Math,tau=2*PI,V=(...a)=>new T.Vector3(...a);
function random(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
}
function geometry(rows,cols,sample,wrap=false){
 const p=[],idx=[],shade=[],n=wrap?cols:cols+1;
 for(let j=0;j<=rows;j++)for(let i=0;i<n;i++){
  const [x,y,z,a]=sample(i/cols,j/rows);
  p.push(x,y,z);shade.push(a);
  if(j===rows||i===cols)continue;
  const k=j*n+i,l=j*n+(i+1)%n;
  idx.push(k,k+n,l,l,k+n,l+n);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));
 g.setAttribute('lightness',new T.Float32BufferAttribute(shade,1));
 g.setIndex(idx);g.computeVertexNormals();return g;
}
// Damp surface with a broad transmitted glow and broken specular highlights.
// Bake the fine, irregular cell pattern once, including its height gradient.
function relief(){
 const rand=random(374),n=256,side=16,h=new Float32Array(n*n),rgba=new Uint8Array(4*n*n);
 const dots=Array.from({length:side*side},()=>[.15+.7*rand(),.15+.7*rand()]);
 for(let i=0;i<h.length;i++){
  const x=(i%n)/16,y=(i>>8)/16;
  let first=8,second=8;
  for(let k=(y|0)-1;k<=(y|0)+1;k++)for(let j=(x|0)-1;j<=(x|0)+1;j++){
   const pt=dots[(k&15)*16+(j&15)],r=(x-j-pt[0])**2+(y-k-pt[1])**2;
   if(r<first){second=first;first=r}else if(r<second)second=r;
  }
  h[i]=.48*exp(-first*3)+.39*(1-exp(-8*(second-first)))+.09*rand();
 }
 const at=(x,y)=>h[(y&255)*256+(x&255)];
 for(let i=0;i<h.length;i++){
  const x=i%256,y=i>>8;
  rgba.set([127+125*(at(x+1,y)-at(x-1,y)),127+125*(at(x,y+1)-at(x,y-1)),255*h[i],255],4*i);
 }
 const tex=new T.DataTexture(rgba,n,n);
 tex.generateMipmaps=true;tex.minFilter=T.LinearMipmapLinearFilter;tex.magFilter=T.LinearFilter;
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.needsUpdate=true;return tex;
}
function lining(map,base,detail,gloss=.3,alpha=1){
 return new T.ShaderMaterial({
  uniforms:{map:{value:map},tone:{value:new T.Color(base)},frequency:{value:detail},gloss:{value:gloss},opacity:{value:alpha}},
  transparent:alpha<1,depthWrite:alpha===1,
  vertexShader:`
  attribute float lightness;
  varying vec3 N,P,W,tint;
  varying float ao;
  void main(){
   vec4 p=vec4(position,1.);vec3 n=normal;tint=vec3(1.);
   #ifdef USE_INSTANCING
    mat3 m=mat3(instanceMatrix);
    n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
    p=instanceMatrix*p;
   #endif
   #ifdef USE_INSTANCING_COLOR
    tint=instanceColor;
   #endif
   W=p.xyz;ao=lightness;N=normalMatrix*n;P=(modelViewMatrix*p).xyz;
   gl_Position=projectionMatrix*vec4(P,1.);
  }`,
  fragmentShader:`
  uniform vec3 tone;uniform float frequency,gloss,opacity;
  uniform sampler2D map;
  varying vec3 N,P,W,tint;varying float ao;
  void main(){
   vec3 v=normalize(-P),n=normalize(N);
   vec3 q=W*frequency;
   vec3 tex=texture2D(map,vec2(q.x+.43*q.z,q.y+.63*q.z)).rgb;
   vec3 fine=texture2D(map,q.zy*.47+q.xy*.23).rgb;
   n=normalize(n+vec3(tex.rg-.5,fine.x-.5)*.32);
   vec3 L=normalize(vec3(-.52,.75,.49)),H=normalize(v+L);
   float wrap=clamp(.57+.51*dot(n,L),0.,1.);
   float rim=pow(1.-clamp(dot(n,v),0.,1.),2.);
   float spec=pow(max(0.,dot(n,H)),84.)+.32*pow(max(0.,dot(n,H)),15.);
   float edge=max(0.,dot(n,normalize(vec3(.63,.6,-.48))));
   float grain=.86+.18*tex.z+.09*fine.z;
   vec3 albedo=tone*tint*grain;
   vec3 light=albedo*(vec3(.43,.19,.19)+vec3(.83,.88,.83)*wrap);
   light+=vec3(.29,.117,.055)*edge*edge+vec3(.18,.094,.06)*rim;
   light+=vec3(1.,.92,.82)*spec*gloss*(.3+tex.z);
   light*=vec3(ao,.12*ao+.88*ao*ao,.22*ao+.78*ao*ao);
   gl_FragColor=vec4(light,opacity);
   #include <colorspace_fragment>
  }`
 });
}
function batch(root,g,mat,list){
 const mesh=new T.InstancedMesh(g,mat,list.length),o=new T.Object3D(),up=V(0,1,0);
 list.forEach(({x,y,z,w,h,d,yaw,axis,tint},i)=>{
  o.position.set(x,y,z);o.scale.set(w,h,d);
  o.quaternion.setFromUnitVectors(up,axis);o.rotateY(yaw);
  o.updateMatrix();mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,tint);
 });
 root.add(mesh);return mesh;
}
function tongue(variant,rows,cols){
 const bend=Math.sin(variant*1.9)*.32;
 return geometry(rows,cols,(u,t)=>{
  const a=tau*u,tip=sin(t*PI*.5);
  const r=Math.sqrt(Math.max(.00001,1-tip**5))*(1+.32*exp(-tip*16)-.16*tip+
    .094*sin(3*a+variant+3*tip)+.037*sin(5*a+tip*7)+.04*sin(9*tip+variant));
  const x=r*cos(a)+bend*tip*tip+.12*sin(4*tip),z=r*sin(a)+.19*tip*tip*sin(variant);
  return [x,tip-.04,z,.29+.7*Math.sqrt(tip)];
 },true);
}
function reliefHeight(x,z){
 const phi=.87*z+.47*sin(.53*x+.33*z)+.13*sin(1.27*x-.4*z);
 return 1.68*cos(phi)+.32*cos(2*phi)+.18*sin(.8*x+.47*z)+.12*sin(.93*z+.29*x);
}
function field(root,map,level){
 const wide=level===0,single=level===2,rand=random(1821);
 const H=wide?reliefHeight:(x,z)=>.22*cos(1.5*z+.27*sin(2*x))-.025*(x*x+z*z)+.026*sin(4*x-3*z);
 const extent=wide?15:4,steps=wide?142:73;
 const base=geometry(steps,steps,(u,v)=>{
  const x=(2*u-1)*extent,z=(2*v-1)*extent,y=H(x,z);
  return [x,y,z,wide?.44+.11*y:.37];
 });
 root.add(new T.Mesh(base,lining(map,0xb44746,4,.16)));
 const skin=lining(map,0xec8c79,6.4,.34);
 const groups=Array.from({length:6},()=>[]);
 const pitch=wide?.38:.325,rows=Math.floor((extent-.15)/pitch);
 for(let j=-rows;j<=rows;j++)for(let i=-rows;i<=rows;i++){
  const hero=i===0&&j===0;
  const x=hero?0:(i+(j&1)*.5+(rand()-.5)*.36)*pitch,z=hero?0:(j+(rand()-.5)*.39)*pitch;
  const y=H(x,z),slopeX=(H(x-.01,z)-H(x+.01,z))*50,slopeZ=(H(x,z-.01)-H(x,z+.01))*50;
  const w=.094+.043*rand(),h=.51+.35*rand(),d=.069+.035*rand(),yaw=rand()*PI;
  const axis=V(slopeX*(wide?.38:.28)+.19*(rand()-.5),1,slopeZ*(wide?.38:.28)+.2*(rand()-.5)).normalize();
  const color=.75+.24*rand(),v=Math.floor(rand()*6);
  if(hero&&!wide){
   groups[2].push({x,y,z,w:.141,h:.93,d:.103,yaw:.08,axis:V(.056,1,-.02).normalize(),tint:new T.Color(1.08,1.23,1.15)});
   continue;
  }
  const r=Math.hypot(x,z);
  if(single&&r<.79)continue;
  const weight=single?.38:wide?.68+.14*y:.96;
  groups[v].push({x,y,z,w,h:single?h*.67:h,d,yaw,axis,tint:new T.Color(color*weight,color**2*weight,color**2*weight)});
 }
 groups.forEach((list,i)=>batch(root,tongue(i,wide?7:19,wide?6:13),skin,list));
}
// A cut edge through the sheet of enterocytes. The last view uses the
// same central cell and apical surface, with finer brush-border geometry.
function epithelium(root,map,detail){
 const rand=random(80),cell=lining(map,0xf8a984,.26,.31,.71);
 const top=lining(map,0xee915b,.57,.23),core=lining(map,0x87476e,.53,.2);
 const nucleus=new T.SphereGeometry(1,24,20);
 nucleus.setAttribute('lightness',new T.Float32BufferAttribute(new Float32Array(nucleus.attributes.position.count).fill(.84),1));
 const rods=[],width=7.4;
 const pattern=geometry(detail?9:5,detail?10:5,(u,t)=>{
  const h=t<.7?t*1.33:.931+.069*sin((t-.7)*PI/.6);
  const r=t<.7?1:Math.max(.001,cos((t-.7)*PI/.6));
  return [r*cos(tau*u),h,r*sin(tau*u),.28+.71*h];
 },true);
 const edge=a=>width*.493/cos((a+PI/6)%(PI/3)-PI/6);
 for(let j=0;j<(detail?1:2);j++)for(let i=detail?0:-3;i<=(detail?0:3);i++){
  const x=width*(i+.5*(j&1)),z=-width*j*.866;
  const y=.37*cos(1.2*i+.6*j)-.075*i*i;
  const surface=(dx,dz)=>y-.017*(dx*dx+dz*dz);
  const body=geometry(30,36,(u,t)=>{
   const a=tau*u,b=Math.min(1,t*1.24),cap=Math.max(0,(t*1.24-1)/.24);
   const radius=edge(a)*(.89+.11*b-.08*exp(-b*25))*(1-.999*cap);
   const dx=cos(a)*radius,dz=sin(a)*radius;
   return [x+dx+.56*sin(5*b)*(1-b),surface(dx,dz)-22*(1-b),z+dz,.42+.55*b];
  },true);
  root.add(new T.Mesh(body,cell));
  if(!detail){
   const n=new T.Mesh(nucleus,core);n.scale.set(2.05,3.02,1.86);
   n.position.set(x-.34,y-14.3+rand()*1.7,z);root.add(n);
  }
  const pitch=detail?.138:.277;
  const extent=Math.ceil(4.4/pitch);
  for(let l=-extent;l<=extent;l++)for(let k=-extent;k<=extent;k++){
   const dx=(k+(l&1)*.5+(rand()-.5)*.13)*pitch,dz=(l+(rand()-.5)*.16)*pitch*.866;
   if(Math.hypot(dx,dz)>edge(Math.atan2(dz,dx)+tau)-.115)continue;
   const r=detail?.049:.098;
   const axis=V(.024*dx+.05*(rand()-.5),1,.024*dz+.05*(rand()-.5)).normalize();
   rods.push({x:x+dx,y:surface(dx,dz)-.08,z:z+dz,w:r,h:1.02+.09*rand(),d:r,yaw:0,axis,
    tint:new T.Color(.92+.12*rand(),.9+.23*rand(),.85+.29*rand())});
  }
 }
 batch(root,pattern,top,rods);
}
// Optical scale at the plane through the focal point; no claim of a
// measured magnification on the independent histology images.
const shots=[
 // center Y, center Z, vertical span, yaw, pitch, reference length
 [ .5,0,15.6,.38,.68,5],
 [ .55,0,2.85,.39,.53,1],
 [ .64,0,1.36,.05,.31,.25],
 [-10.3,0,32,.23,.29,10],
 [ .63,3.47,2.32,.13,.22,.5]
];
export function villiStage(renderer){
 const map=relief(),cam=new T.PerspectiveCamera(28,1,.02,240);
 const dims=new T.Vector2(),scenes=[];
 return (index,turn,tilt,scale)=>{
  if(!scenes[index]){
   const root=scenes[index]=new T.Scene();
   if(index<3)field(root,map,index);else epithelium(root,map,index===4);
  }
  const [y,z,span,yaw,pitch,bar]=shots[index],size=renderer.getSize(dims);
  cam.aspect=size.x/size.y;
  const height=span*Math.max(1,.94/cam.aspect);
  const dist=height/(2*Math.tan(cam.fov*PI/360));
  const a=yaw+turn,b=T.MathUtils.clamp(pitch+tilt,index<2?.28:index===2?.075:.02,1.35);
  const target=V(0,y,z);
  cam.position.setFromSphericalCoords(dist,PI/2-b,a).add(target);
  cam.near=dist*.025;cam.far=dist*4;cam.lookAt(target);cam.updateProjectionMatrix();
  scale.style.width=(100*bar/(height*cam.aspect))+'%';
  scale.textContent=index===2?'250 µm':bar+(index<3?' mm':' µm');
  renderer.render(scenes[index],cam);
 };
}
