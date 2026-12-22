// Only the microscopic views are schematic. The journey pauses in the
// transverse colon. Each focal scale has its own coordinate system.
import * as T from 'three';
const {sin,cos,PI}=Math,{smoothstep:step,lerp:mix}=T.MathUtils;
const V=(...p)=>new T.Vector3(...p);
const axis=V(0,1,0);
function material(color,alpha=1,grain=.045){
 return new T.ShaderMaterial({
  transparent:alpha<1,depthWrite:alpha===1,
  uniforms:{pigment:{value:new T.Color(color)},alpha:{value:alpha},grain:{value:grain}},
  vertexShader:`
    varying vec3 N,P,Q;
    void main(){
     vec4 p=vec4(position,1.);vec3 n=normal;
     #ifdef USE_INSTANCING
      p=instanceMatrix*p;
      mat3 m=mat3(instanceMatrix);
      n=m*(n/vec3(dot(m[0],m[0]),dot(m[1],m[1]),dot(m[2],m[2])));
     #endif
     Q=p.xyz;
     N=normalMatrix*n;
     vec4 eye=modelViewMatrix*p;
     P=eye.xyz;
     gl_Position=projectionMatrix*eye;
    }`,
  fragmentShader:`
    varying vec3 N,P,Q;uniform vec3 pigment;uniform float alpha,grain;
    void main(){
     vec3 n=normalize(N),v=normalize(-P),l=normalize(vec3(-.42,.74,.53));
     float edge=pow(1.-clamp(dot(n,v),0.,1.),2.);
     float lum=.56+.44*dot(n,l);
     float shine=max(dot(n,normalize(l+v)),0.);
     float speckle=sin(Q.y*73.+sin(Q.z*97.))*sin(63.*Q.x+Q.y*28.)+sin(147.*Q.z+cos(37.*Q.y))*cos(115.*Q.x);
     vec3 c=pigment*(.21+.84*lum*lum+grain*speckle);
     c+=pigment.bgr*.125*edge+vec3(.2,.38,.46)*edge*.47;
     c+=vec3(1.,.84,.77)*(.12*pow(shine,9.)+.43*pow(shine,70.));
     gl_FragColor=vec4(c,min(1.,alpha*(1.+edge*1.4)));
     #include <colorspace_fragment>
    }`
 });
}
// Rounded columnar cells with a broad apical face.
function column(detail=18){
 const geo=new T.SphereGeometry(1,detail,detail-2),p=geo.attributes.position;
 for(let i=0;i<p.count;i++){
  const y=p.getY(i),r=Math.max(.00001,Math.sqrt(1-y*y));
  const k=Math.pow(r,-.59)*(1+.042*y);
  p.setXYZ(i,p.getX(i)*k,Math.sign(y)*Math.pow(Math.abs(y),.46),p.getZ(i)*k);
 }
 geo.computeVertexNormals();return geo;
}
function object(parent,geo,mat,order=0){
 const m=new T.Mesh(geo,mat);m.renderOrder=order;parent.add(m);return m;
}
function batch(parent,geo,mat,count,order=0){
 const mesh=new T.InstancedMesh(geo,mat,count),obj=new T.Object3D();
 mesh.frustumCulled=false;mesh.renderOrder=order;
 mesh.count=0;parent.add(mesh);
 function add(x,y,z,a,b=a,c=a,normal=null){
  obj.position.set(x,y,z);obj.scale.set(a,b,c);
  if(normal)obj.quaternion.setFromUnitVectors(axis,normal);else obj.quaternion.identity();
  obj.updateMatrix();mesh.setMatrixAt(mesh.count++,obj.matrix);
 }
 add.mesh=mesh;return add;
}
function crypts(root,rng){
 const cell=column(12),orb=new T.SphereGeometry(1,9,6);
 const peach=batch(root,cell,material(0xe77e70),1750);
 const pink=batch(root,cell,material(0xf5a78a),1150);
 const goblet=batch(root,cell,material(0x72c9ce),800);
 const mucin=batch(root,orb,material(0xd1fff4),3200);
 const nuclei=batch(root,orb,material(0x8c4167),550);
 const substrate=material(0xa94555);
 // Cut the first row of straight glands longitudinally. Match the holes
 // at the surface to the recessed lumens in the section.
 const spacing=2.16,depth=4.12;
 const tissue=object(root,new T.BoxGeometry(10.8,4.72,6.48,10,4,4),substrate);
 tissue.position.set(0,-2.68,-3.24);
 substrate.fragmentShader=substrate.fragmentShader.replace('vec3 n=normalize(N)',`
     vec2 local=mod(Q.xz+vec2(1.08,0.),2.16)-1.08;
     float d=length(vec3(local,max(0.,-Q.y-1.45)));
     if(d<.72)discard;
     vec3 n=normalize(N)`).replace('vec3 c=pigment','vec3 c=pigment*(.5+.48*smoothstep(.72,.96,d))');
 // Fine cut edge at z=0, with basally displaced nuclei visible along it.
 for(let i=-2;i<=2;i++){
  const x=i*spacing;
  // The gland ends blindly. A rounded back wall closes the bottom of the section.
  for(let k=0;k<7;k++){
   const a=PI*(k+1)/8;
   peach(x+.46*cos(a),-4.13,-.37*sin(a),.16,.242,.18,V(-cos(a),.45,sin(a)).normalize());
  }
  peach(x,-4.24,-.37,.59,.44,.24);
  for(let j=0;j<17;j++){
   const y=-.16-.236*j;
   for(let k=0;k<=8;k++){
    const a=k*PI/8,u=cos(a),w=-sin(a),inward=V(-u,0,-w);
    const blue=(rng()<.29) || (i===0&&k===4&&j===3);
    const r=.564+.009*sin(3*j+i);
    (blue?goblet:peach)(x+u*r,y,w*r,.138,.24,.14,inward);
    if(blue){
     for(let h=0;h<4;h++){
      const r=.334+.018*rng(),v=(h%2-.5)*.084;
      mucin(x+u*r-w*v,y+(Math.floor(h/2)-.5)*.084,w*r+u*v,.047);
     }
    }
    if(k===0||k===8)nuclei(x+u*.68,y,.114,.068,.079,.036);
   }
  }
  for(let k=0;k<9;k++){
   const a=PI*k/8;
   peach(x+.56*cos(a),-depth-.51*sin(a),0,.14,.24,.16,V(-cos(a),sin(a),0));
  }
 }
 const surface=batch(root,orb,material(0xf9a58e),2400);
 for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
  const x=i*spacing,z=-j*spacing;
  for(let k=0;k<(j?16:9);k++){
   const a=k*PI/8,u=cos(a),w=-sin(a);
   pink(x+.55*u,-.135,z+.55*w,.15,.218,.142,V(-.75*u,.66144,-.75*w).normalize());
   if(j)for(let h=1;h<4;h++)peach(x+.56*u,-.135-h*.25,z+.56*w,.14,.23,.135,V(-u,0,-w));
  }
 }
 for(let i=0;i<50;i++)for(let j=0;j<27;j++){
  const x=(i-24.5)*.216,z=-j*.216;
  const d=Math.hypot(x-spacing*Math.round(x/spacing),z-spacing*Math.round(z/spacing));
  if(d<.68)continue;
  surface(x,-.134+.032*sin(4*x+z)+.016*rng(),z,.143,.192,.139);
 }
 const drops=batch(root,orb,material(0xa1f5ed,.77),12,3);
 const film=object(root,new T.SphereGeometry(1,36,16),material(0xadeee7,.36),4);
 return t=>{
  drops.mesh.count=0;
  const release=step(t,6.9,7.9);
  for(let i=0;i<12;i++){
   const s=(.24*t+i*.33)%1,y=mix(-.91,.2,s),a=i*2.4;
   const rad=.001+release*(.075+.02*sin(i))*sin(s*PI);
   drops(.12*cos(a),y,-.14+.084*sin(a),rad,1.24*rad,rad);
  }
  drops.mesh.instanceMatrix.needsUpdate=true;
  const spread=step(t,8,12.8);
  film.visible=spread>0;film.position.set(0,.107,-.52);
  film.scale.set(.21+1.8*spread,.07+.038*spread,.2+.87*spread);
 };
}

// A second, cellular scale. Short microvilli are fixed to each apical
// membrane. Adjacent cells close in as one old cell is extruded.
function epithelium(root,rng){
 const geo=column(),ball=new T.SphereGeometry(1,18,12);
 const cell=material(0xf29983),old=material(0xffbb76),nucleus=material(0x974973);
 const border=material(0xffc49e),brush=material(0xffdbac),granule=material(0xffd4aa);
 const tuft=new T.CapsuleGeometry(.027,.095,2,6),cells=[];
 for(let i=-4;i<=4;i++){
  const obj=new T.Group();root.add(obj);
  const body=object(obj,geo,i?cell:old);
  body.scale.set(.529,1.13,.535);
  const core=object(obj,ball,nucleus);
  core.position.set(0,-.46,.424);core.scale.set(.255,.37,.17);
  const lip=object(obj,ball,border);
  lip.position.y=1.078;lip.scale.set(.467,.08,.475);
  const tips=batch(obj,tuft,brush,110);
  for(let a=-5;a<=5;a++)for(let b=-5;b<=5;b++){
   const x=a*.075+(b%2)*.02,z=b*.075,r=x*x+z*z;
   if(r>.153)continue;
   tips(x,1.217-.18*r,z,1,.88+rng()*.23,1,V(x*.36,1,z*.36).normalize());
  }
  const ves=batch(obj,ball,granule,16);
  for(let j=0;j<16;j++){
   const x=(rng()-.5)*.72;
   ves(x,.09+.88*rng(),Math.sqrt(.245-x*x),.024+.024*rng());
  }
  cells.push({i,obj,h:.04*sin(7*i)});
 }
 const bg=batch(root,geo,material(0xc96a67),54);
 const rearBrush=batch(root,tuft,material(0xffb887),2400);
 for(let row=1;row<6;row++)for(let j=-5;j<5;j++)
  {
   const y=.04*sin(j*row);
   bg(j+.5,-.1+y,-row*.94,.555,1.13,.54);
   for(let n=0;n<76;n++){
    const a=n*2.4,r=.4*Math.sqrt(n/76);
    if(row<=3)rearBrush(j+.5+r*cos(a),1.087+y-.77*r*r,-row*.94+r*sin(a),1.2,.9,1.2);
   }
  }
 return t=>{
  const rise=step(t,20.3,26.8),close=step(t,20.3,24.4);
  for(const {obj,i,h} of cells){
   if(i===0){
    obj.position.set(.6*rise,2.82*rise,.18*rise);
    obj.rotation.z=-.9*rise;obj.scale.set(1-.15*close,1-.57*close,1-.26*close);
   }else{
    obj.position.set(i-.5*Math.sign(i)*close,h+.06*close,.008);
    obj.rotation.z=.09*Math.sign(i)*sin(PI*close)/Math.abs(i);
   }
  }
 };
}
// The field is in the lumen, deliberately separate from the epithelial
// surface. The gold rod is one example among many intestinal bacteria.
function microbiota(root,rng){
 const capsule=new T.CapsuleGeometry(.43,1.28,8,24),sphere=new T.SphereGeometry(1,20,14);
 const golden=material(0xe9a035,1,.089),teal=material(0x409e93),violet=material(0x9869a8);
 const fuzz=material(0xffda85),strand=material(0xe9bc6c),fibre=material(0x945437);
 const moving=[];
 function bacterium(x,y,z,size,angle,focus){
  const body=new T.Group();root.add(body);body.position.set(x,y,z);body.scale.setScalar(size);
  object(body,capsule,golden);
  const hairs=batch(body,new T.CylinderGeometry(.004,.012,1,4),fuzz,240);
  for(let i=0;i<240;i++){
   const a=2*PI*rng(),h=(rng()-.5)*1.97,u=Math.max(-.63,Math.min(.63,h));
   const dir=V(cos(a),4*(h-u),sin(a)).normalize();
   const v=dir.clone().multiplyScalar(.453);v.y+=u;
   hairs(v.x,v.y,v.z,1,.053+.08*rng(),1,dir);
  }
  if(focus)for(let j=0;j<4;j++){
   const list=[];
   for(let k=0;k<=34;k++){
    const u=k/34,a=10*u+2*j;
    list.push(V((.12+.23*u)*cos(a)+.52*u*(j-1.5),-.91-1.87*u,.21*sin(a)+.22*u*j));
   }
   object(body,new T.TubeGeometry(new T.CatmullRomCurve3(list),64,.009,6),strand);
  }
  moving.push({body,x,y,z,angle});
 }
 bacterium(.34,.04,.12,1,-1.22,true);
 bacterium(-2.76,1.61,-1.95,.74,.66,false);
 bacterium(2.36,-1.71,-2,.64,-.72,false);
 for(let i=0;i<54;i++){
  const ball=i%3===0,body=object(root,ball?sphere:capsule,ball?violet:teal);
  const x=(rng()-.5)*11,y=(rng()-.5)*7,z=-2.6-rng()*6;
  const size=.22+.49*rng();body.scale.setScalar(ball?size*.63:size);
  moving.push({body,x,y,z,angle:rng()*PI});
 }
 // Undigested plant fibres, mucus particles and fragments in suspension.
 for(let j=0;j<6;j++){
  const pts=Array.from({length:14},(_,i)=>V(i*.74-5,(-1)**j*(2+.32*sin(.74*i)+.18*j),-1.55+.48*cos(i*.7)+.18*j));
  object(root,new T.TubeGeometry(new T.CatmullRomCurve3(pts),55,.09+.024*j,8),fibre);
 }
 const flecks=batch(root,new T.OctahedronGeometry(1,0),material(0xf6af8e),100);
 for(let j=0;j<100;j++)flecks(10*rng()-5,7*rng()-3.5,-rng()*5,.017+.04*rng());
 return t=>{
  moving.forEach(({body,x,y,z,angle},i)=>{
   const s=t*.89+i*4;
   body.position.set(x+.26*sin(s),y+.13*cos(.78*s),z+.13*sin(s));
   body.rotation.set(.32*cos(.85*s),.29*sin(s),angle+.19*cos(s*.77));
  });
 };
}
export function colonLining(){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(30,1,.02,100);
 let seed=114;
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const panels=[crypts,epithelium,microbiota].map(fn=>{
  const root=new T.Group();scene.add(root);
  return {root,move:fn(root,rng)};
 });
 const dims=new T.Vector2(),target=V();
 return (renderer,t,wide,turn,tilt)=>{
  const idx=t<13?0:t<27?1:2;
  panels.forEach(({root},i)=>root.visible=i===idx);
  panels[idx].move(t);
  let span,y,z,pitch,yaw;
  if(!idx){
   const detail=wide?0:step(t,5.3,8.35);
   span=mix(7.42,3.79,detail);y=mix(-1.76,-.86,detail);z=mix(-1.85,-.61,step(t,0,3.6));
   pitch=mix(1.15,.26,step(t,0,4))+.16*step(t,8,12);
   yaw=.16*cos(.43*t);
  }else if(idx===1){
   const zoom=wide?0:step(t,13,15.5)*(1-step(t,17.8,20.8)),rise=step(t,20.4,26.5);
   span=mix(3.95+2.42*rise,1.17,zoom);y=mix(.21+1.14*rise,1.14,zoom);
   pitch=.21+.1*zoom-.14*rise;yaw=-.12+.21*zoom;z=0;
  }else{
   span=wide?6.8:5.6-2.07*step(t,27,30.7);y=0;z=-.14;pitch=.08;yaw=.085*cos(.73*t);
  }
  renderer.getSize(dims);cam.aspect=dims.x/dims.y;
  const dist=.5*span*Math.max(1,1.26/cam.aspect)/Math.tan(PI/12);
  target.set(0,y,z);
  cam.position.setFromSphericalCoords(dist,PI/2-T.MathUtils.clamp(pitch+tilt,-.18,1.5),yaw+(idx===2?turn:T.MathUtils.clamp(turn,-1.1,1.1))).add(target);
  cam.lookAt(target);cam.updateProjectionMatrix();renderer.render(scene,cam);return target;
 };
}
