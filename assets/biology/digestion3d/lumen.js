// Positions and dimensions are in atlas millimetres. No camera-dependent marker sizes.
import * as T from 'three';
const v=p=>new T.Vector3(...p),clamp=T.MathUtils.clamp,blend=T.MathUtils.lerp;
const smooth=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);

export function passage(id,points,profile){
 const curve=new T.CatmullRomCurve3(points);
 const nodes=id===5?points:curve.getSpacedPoints(Math.ceil(curve.getLength()/2));
 if(id!==1&&profile.length!==(nodes.length-1)*5+1)throw Error('Outdated lumen profile '+id);
 const distance=[0];
 for(let k=1;k<nodes.length;k++)distance.push(distance.at(-1)+nodes[k].distanceTo(nodes[k-1]));
 const length=distance.at(-1);
 function sample(d,target){
  let a=0,b=nodes.length-1;
  while(b>a+1){const mid=(a+b)>>1;if(distance[mid]<d)a=mid;else b=mid;}
  const interval=distance[b]-distance[a],f=clamp((d-distance[a])/interval,0,1);
  target.lerpVectors(nodes[a],nodes[b],f);
  if(id===1)return 3.1+2.6*(1-smooth(d,67,98));
  // Every fifth of each edge has a rounded-down wall distance in 0.2 mm units.
  // Distance to a surface is 1-Lipschitz. Subtract remaining travel to the sample.
  const u=5*(a+f),i=Math.round(u);
  return Math.max(0,(profile.charCodeAt(i)-63)*.2-Math.abs(i-u)*interval/5);
 }
 return {length,sample};
}

// A compound bolus made of overlapping, uneven morsels. Its position and its
// breakup are functions of lesson time only, so reversing is deterministic.
function mass(scene,liquid){
 const shape=new T.IcosahedronGeometry(1,2),p=shape.attributes.position;
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const r=liquid?.985:.922+.048*Math.sin(6*x+3*z)*Math.cos(7*y-x)+.027*Math.sin(10*z-5*x);
  p.setXYZ(i,r*x,r*y,r*z);
 }
 shape.computeVertexNormals();
 const count=liquid?42:112;
 const mat=new T.MeshStandardMaterial({roughness:liquid?.21:.43,metalness:0});
 const batch=new T.InstancedMesh(shape,mat,count);
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;
 scene.add(batch);
 const dummy=new T.Object3D(),center=new T.Vector3(),color=new T.Color();
 let seed=16521;
 const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const grains=Array.from({length:count},(_,i)=>{
  const core=i<(liquid?9:15);
  const u=core?i/(liquid?8:14)*2-1:next()*2-1;
  const off=new T.Vector3(next()-.5,next()-.5,next()-.5).normalize();
  return {core,u,off,r:next(),phase:next()*Math.PI*2,spin:next()*Math.PI};
 });
 return (visible,at,span,phase,amount,raw,cooked,crushed=1)=>{
  batch.visible=visible;if(!visible)return;
  let used=0;
  for(const {core,u,off,r,spin,phase:phi} of grains){
   const d=u*span;
   const space=at(d,center);
   if(space<.08)continue;
   const taper=Math.sqrt(1-.78*u*u);
   const outer=space*amount*taper;
   const spread=core?.08:(.48+.17*r);
   const radius=outer*(core?(liquid?.74:.70):(.15+.16*r))*(core?crushed:1);
   dummy.position.copy(center).addScaledVector(off,outer*spread);
   dummy.rotation.set(spin+phase*.7,phi+phase*.42,phi+Math.sin(phase+u)*.36);
   const flatten=core?.89:liquid?.81:blend(.46,.74,phase*.12);
   dummy.scale.set(radius,radius*flatten,radius*(core?.93:flatten));
   dummy.updateMatrix();batch.setMatrixAt(used,dummy.matrix);
   color.copy(raw).lerp(cooked,clamp((core?.58:.17)+.42*r,0,1));
   batch.setColorAt(used++,color);
  }
  batch.count=used;batch.instanceMatrix.needsUpdate=true;
  if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
 };
}

// Use a thin inset of the actual duct mesh. A moving front fills the local
// lumen, including its bends. The proxy samples below never become drawables.
function secretion(mesh,anchors,color,scene,start,end,oneSide=false){
 const g=mesh.geometry.clone(),p=g.attributes.position,n=g.attributes.normal;
 const distance=new Float32Array(p.count),guide=anchors.map(v),point=new T.Vector3();
 const len=[0];
 for(let i=1;i<guide.length;i++)len.push(len[i-1]+guide[i].distanceTo(guide[i-1]));
 for(let i=0;i<p.count;i++){
  point.fromBufferAttribute(p,i);
  let min=Infinity,arc=0;
  for(let j=1;j<guide.length;j++){
   const ax=guide[j-1],ab=guide[j].clone().sub(ax);
   const t=clamp(point.clone().sub(ax).dot(ab)/ab.lengthSq(),0,1);
   const d=ax.clone().addScaledVector(ab,t).distanceToSquared(point);
   if(d<min){min=d;arc=blend(len[j-1],len[j],t);}
  }
  const hidden=(oneSide&&point.x>0)||(mesh.name==='bile'&&start===.31&&point.y<1153);
  distance[i]=hidden?-10:blend(start,end,arc/len.at(-1));
  const inset=mesh.name==='gall'?.55:.07;
  if(mesh.name==='gall'){
    p.setXYZ(i,-30+(point.x+30)*.86,1158+(point.y-1158)*.86,93+(point.z-93)*.86);
  }else p.setXYZ(i,point.x-n.getX(i)*inset,point.y-n.getY(i)*inset,point.z-n.getZ(i)*inset);
 }
 g.setAttribute('flow',new T.BufferAttribute(distance,1));
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{time:{value:0},hue:{value:new T.Color(mesh.name==='panDuct'?0x008aff:color)}},
  vertexShader:`attribute float flow;varying float f;varying vec3 N;
  void main(){f=flow;N=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying float f;varying vec3 N;uniform float time;uniform vec3 hue;
  void main(){
    float lag=time-f;
    if(lag<0.||lag>.285)discard;
    float shine=1.-smoothstep(.0,.045,lag);
    float light=.42+.43*abs(normalize(N).z)+.14*cos(58.*lag);
    gl_FragColor=vec4(hue*light+vec3(.12)*shine,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`});
 const fill=new T.Mesh(g,mat);scene.add(fill);
 return (visible,t)=>{fill.visible=visible;mat.uniforms.time.value=t;};
}

export function contents(scene,meshes,sections,liquids){
 const food=mass(scene,false),drops=mass(scene,true),panDrops=mass(scene,true);
 // Only the missing common hepatic duct between two atlas openings is schematic.
 const hepatic=[[-24,1182,98],[-20,1177,102],[-17,1169,99],[-14,1154,93]];
 const axis=new T.CatmullRomCurve3(hepatic.map(v));
 const duct=new T.Mesh(new T.TubeGeometry(axis,20,1.58,12,false),
  new T.MeshStandardMaterial({color:0xbfc48d,transparent:true,opacity:.33,depthWrite:false}));
 scene.add(duct);
 const liverFlow=secretion(duct,hepatic,liquids[0][2],scene,-.06,.31);
 const storeFlow=secretion(meshes.bile,[...liquids[0][3].slice(2,4)].reverse(),liquids[0][2],scene,.31,.56);
 const storeFill=secretion(meshes.gall,[...liquids[0][3].slice(0,3)].reverse(),liquids[0][2],scene,.56,.94);

 const guides=liquids.map(q=>q[3]);
 const fill=[
  secretion(meshes.gall,guides[0].slice(0,3),liquids[0][2],scene,-.09,.12),
  secretion(meshes.bile,guides[0].slice(2,-1),liquids[0][2],scene,.12,.66),
  secretion(meshes.panDuct,guides[1].slice(0,-1),liquids[1][2],scene,-.06,.66),
  secretion(meshes.salivaDuct,guides[2].slice(1,-1),liquids[2][2],scene,-.06,.66,true)
 ];
 const duo=sections[3];
 const cream=new T.Color(0xfff5d7),amber=new T.Color(0xd88736),oat=new T.Color(0xffce73),brown=new T.Color(0x9b4d21);
 const shade=new T.Color(),base=new T.Color(),juiceColor=new T.Color(),foam=new T.Color();
 const local=(sec,d,out)=>{
   const max=sec.length-(sec.id===7?10:0),min=sec.id===1?39:0;
   if(d<min||d>max)return 0;
   return sec.sample(d,out);
 };
 return (s,sec)=>{
  const u=clamp((s.t-sec.start)/sec.duration,0,1),t=s.guided?s.phase:clamp(s.t/6,0,1),oral=s.juice===2;
  const {cue,effect}=s,store=effect==='store',both=effect==='both';
  duct.visible=store||effect==='bile';
  for(const fn of [liverFlow,storeFlow,storeFill])fn(store,t);
  const id=sec.id;
  const low=id===1?50:0,high=sec.length-(id===7?17:0);
  const d=s.fluid&&!s.guided?(oral?blend(53,68,t):blend(12,99,t)):blend(low,high,u);
  const digestion=smooth(id+u,3,4.2),dry=smooth(id+u,6,7);
  base.copy(cream).lerp(oat,digestion).lerp(amber,dry);
  shade.copy(amber).lerp(brown,dry);
  const span=[0,12,13,17,14,16,19,16][id];
  const bite=s.guided&&id===1;
  const crushing=cue==='chew'?t:cue==='locate'?0:1;
  const close=cue==='chew'?.5-.5*Math.cos(t*Math.PI*8):0;
  const entry=cue==='locate'?smooth(t,0,1):1;
  const gather=cue==='swallow'?smooth(t,0,.45):0;
  food(s.food,(delta,out)=>{
    let offset=d+delta;
    if(bite&&gather<1){
      local(sec,Math.max(40,offset),out);
      const x=-21*entry*(cue==='locate'||cue==='chew'?1:cue==='supply'?1-smooth(t,0,1):0);
      const z=blend(146,112,entry)+delta*.61;
      const y=cue==='locate'?1525+2*entry:cue==='chew'?1527+4*close:1531+7*(cue==='supply'?t:1);
      out.lerp(new T.Vector3(x,y,z),1-gather);
      return 7.6-3.9*close;
    }
    let source=sec;
    if(!s.fluid&&offset<0&&id>1){source=sections[id-2];offset+=source.length;}
    if(!s.fluid&&offset>sec.length&&id<7){source=sections[id];offset-=sec.length;}
    return Math.min(local(source,offset,out),[0,6,5,14,9,8,14,11][source.id]);
  },span,id+u,(s.fluid&&id===4?.70:.97)*(s.guided&&cue==='exit'?1-smooth(t,.73,1):1),base,shade,bite?.26+.74*crushing:1);
  const transit=effect==='pancreas'?clamp((t-.16)/.84,0,1):t;
  fill.forEach((fn,i)=>fn(s.fluid&&!store&&(both?i!==3:[0,0,1,2][i]===s.juice),transit));
  const f=clamp((transit-.66)/.34,0,1);
  function release(batch,index,show){
   juiceColor.set([0x00b861,0x007dff,0x965cff][index]);
   foam.set([0x41ff8e,0x12cbff,0xe0c6ff][index]);
   batch(show&&f>0,(delta,out)=>{
    if(index===2){
     out.set(blend(-27,-5,f)+delta*.38,1538+Math.sin(f*3)*2,blend(110,114,f)+delta*.42);
     return 2.6;
    }
    const space=local(duo,76+21*f+delta*f,out);
    out.z+=space*(.46-.17*f);
    out.x+=space*(index===1?.4:-.4);
    return space*(.20+.24*f);
   },index===2?5:10,4*f,smooth(f,0,.14),juiceColor,foam);
  }
  release(drops,s.juice,s.fluid&&!store);
  release(panDrops,1,both);
 };
}
