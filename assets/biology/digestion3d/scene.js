import {movement} from './motion.js?v=joint1';
import {stitch,joinable,layered,softRing,pharynxLining,gutLinks,ductLinks} from './joints.js?v=joint1';
import * as T from 'three';
import {GLTFLoader} from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {OrbitControls} from '../../vendor/three/examples/jsm/controls/OrbitControls.js';
import {areas,pins,labelSets,liquids,waypoints} from './paths.js?v=joint1';
import {passage,contents} from './lumen.js?v=joint1';
const $=id=>document.getElementById(id),V=p=>new T.Vector3(...p);
const colors={teeth:0xfff6dd,gum:0xc9686b,tongue:0xdb6565,palate:0xcb6263,pharynx:0xbb6361,epiglottis:0xf7c6a9,
 eso:0xe59681,gastric:0xe58474,duodenum:0xf6b780,small:0xeb9c84,appendix:0xb85552,sphincter:0xc67972,
 ascending:0xc97370,transverse:0xca7974,descending:0xc27772,sigmoid:0xc27a75,
 saliva:0xeab291,salivaDuct:0xffce90,liver:0x9e4545,gall:0x74ae60,bile:0x94dd7c,pancreas:0xf8be6f,panDuct:0xffebc3};
const glands=['saliva','salivaDuct','liver','gall','bile','pancreas','panDuct'];
const colon=['transverse','ascending','descending','sigmoid'];
function material(name){
 if(!colors[name])return new T.ShaderMaterial({transparent:true,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 v;void main(){float edge=pow(1.-abs(normalize(v).z),2.);gl_FragColor=vec4(.49,.82,.86,.042+.30*edge);}'});
 const mat=new T.MeshStandardMaterial({color:colors[name],roughness:.47,side:T.DoubleSide});
 // Keep the silhouette readable while looking through the near wall.
 mat.onBeforeCompile=shader=>{
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
     if(diffuseColor.a<.999){
       float rim=pow(1.-abs(normal.z),2.2);
       diffuseColor.a+=rim*min(.31,diffuseColor.a*1.5);
     }
     #include <opaque_fragment>
   `);
 };
 return mat;
}
export async function create(redraw){
 const stage=$('stage'),renderer=new T.WebGLRenderer({canvas:$('model'),alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,1,5000);
 const controls=new OrbitControls(camera,$('model'));controls.enableDamping=false;controls.minZoom=.7;controls.maxZoom=16;
 controls.addEventListener('change',redraw);
 scene.add(new T.HemisphereLight(0xfff5eb,0x9ab3c2,1.58),camera);
 for(const [c,i,p] of [[0xffead9,2.25,[-5,6,5]],[0xd3eaff,1.3,[5,2,-2]],[0xffad90,.54,[3,-3,3]]]){
  const l=new T.DirectionalLight(c,i);l.position.copy(V(p));camera.add(l,l.target);
 }
 const meshes={},loader=new GLTFLoader(),url=name=>new URL(name,import.meta.url).href;
 const [profiles,loop,...parts]=await Promise.all([fetch(url('clearance.json?v=joint1')).then(r=>r.json()),fetch(url('loops_v2.json')).then(r=>r.json()),...['mouth','neck_v2','foregut_v2','bowel_v2','colon_v2','glands_v2'].map(n=>loader.loadAsync(url(n+'.glb')))]);
 for(const part of parts)for(const mesh of [...part.scene.children]){
   mesh.geometry.computeVertexNormals();mesh.material=material(mesh.name);if(colors[mesh.name])joinable(mesh.material);scene.add(mesh);meshes[mesh.name]=mesh;
 }
 const joints=stitch(meshes,[...gutLinks,...ductLinks],[['bile','duodenum'],['salivaDuct','saliva']]);
 layered(meshes);pharynxLining(meshes.pharynx.geometry);softRing(meshes.sphincter.geometry);
 let previous,seconds=0;
 const sections=waypoints(loop).map(([id,duration,arr])=>{
  const nodes=arr.map(V);if(previous)nodes.unshift(previous);previous=nodes.at(-1);
  const start=seconds;seconds+=duration;

  return {id,start,duration,end:seconds,...passage(id,nodes,profiles[id-1])};
 });
 // Surface tint marks the secreting tissue. Transport itself is confined
 // to the registered duct surfaces in lumen.js.
 const organLight=['liver','pancreas','saliva'].map(name=>{
   const mesh=meshes[name],p=mesh.geometry.attributes.position;
   const tint=new T.BufferAttribute(new Float32Array(p.count*3).fill(1),3);
   mesh.geometry.setAttribute('color',tint);mesh.material.vertexColors=true;
   let lit=false;
   return s=>{
     const on=({liver:'store',pancreas:'pancreas',saliva:'saliva'})[name]===s.effect;
     if(!on&&!lit)return;
     lit=on;
     const phase=s.phase||0;
     for(let i=0;i<p.count;i++){
       const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
       const delay=.08*Math.sin(x*.22)*Math.cos(z*.25+y*.13);
       const wave=Math.exp(-(((phase-.14-delay)/.137)**2));
       const strength=on?wave*(name==='saliva'&&x>0?0:1):0;
       const accent=name==='liver'?[.18,8,2]:name==='pancreas'?[.08,1.6,10]:[.64,.5,3];
       tint.setXYZ(i,...accent.map(c=>1+(c-1)*strength));
     }
     tint.needsUpdate=true;
   };
 });
 const animate=contents(scene,meshes,sections,liquids),move=movement(meshes,sections);
 const labels=pins.map(([zh,en,point,id,dir],index)=>{
  const el=document.createElement('button');el.className=dir===1?'r':'';el.dataset.area=id;el.dataset.pin=index;$('pins').append(el);
  return {el,zh,en,p:V(point),dir,id};
 });
 let area=0,w,h,lastProjection,span=0;
 function size(){
   // CSS zoom changes the displayed pixels, not the camera's field of view.
   const box=stage.getBoundingClientRect(),z=window.__tvZoom||1;
   w=box.width/z;h=box.height/z;if(!w||!h)return;
   const density=Math.min(devicePixelRatio*z,2.5);
   if(renderer.getPixelRatio()!==density)renderer.setPixelRatio(density);
   renderer.setSize(w,h,false);
   const y=(span||areas[area][3])*Math.max(1,(area===0?.69:1.19)*h/w)/2;
   Object.assign(camera,{left:-y*w/h,right:y*w/h,top:y,bottom:-y});camera.updateProjectionMatrix();
   $('leaders').setAttribute('viewBox','0 0 '+w+' '+h);redraw();
 }
 function frame(id,side=false){
   span=0;area=id;controls.target.copy(V(areas[id][2]));camera.zoom=1;
   camera.position.copy(controls.target).add(side?V([-1900,0,0]):V([0,0,1900]));
   size();controls.update();redraw();
 }
 function follow([x,y,z,height,angle],id){
   area=id;span=height;camera.zoom=1;
   const theta=angle*Math.PI/180;
   controls.target.set(x,y,z);camera.position.set(x+1900*Math.sin(theta),y,z+1900*Math.cos(theta));
   camera.lookAt(controls.target);
   const half=height*Math.max(1,1.19*h/w)/2;
   Object.assign(camera,{left:-half*w/h,right:half*w/h,top:half,bottom:-half});camera.updateProjectionMatrix();
 }
 function project(ids,en,active){
   const key=[...camera.matrixWorld.elements,...camera.projectionMatrix.elements,ids,en,active,w,h].join();
   if(lastProjection===key)return;
   lastProjection=key;
   let lines='';const lists=[[],[]];
   for(const [i,l] of labels.entries()){
     l.el.hidden=true;if(!ids.includes(i))continue;
     const p=l.p.clone().project(camera),x=(p.x+1)*w/2,y=(1-p.y)*h/2;
     if(x<0||x>w||y<0||y>h)continue;
     lists[l.dir>0?1:0].push({...l,x,y});
   }
   for(const [r,list] of lists.entries()){
     list.sort((a,b)=>a.y-b.y);let last=33;
     for(const [k,l] of list.entries()){
       const {el,x,y}=l,yy=Math.min(h-73-(list.length-1-k)*37,Math.max(y,last+37));
       last=yy;const edge=r?.97:.03,ax=(r?.84:.16)*w;
       el.hidden=false;el.classList.toggle('active',l.id===active);
       el.textContent=en?l.en:l.zh;el.style.left=edge*100+'%';el.style.top=yy/h*100+'%';
       lines+='<path d="M'+x+' '+y+' L'+ax+' '+yy+' H'+edge*w+'"/><circle cx="'+x+'" cy="'+y+'" r="3.2"/>';
     }
   }
   $('leaders').innerHTML=lines;
 }
 function draw(s,active){
   const {food,fluid,juice,en,step,t}=s,show=step>=2||fluid||area===8;
   for(const [name,m] of Object.entries(meshes)){
    if(!colors[name]){m.visible=area===0||area===1||area===2;continue;}
    let opacity=1;
    if(glands.includes(name)){
      if(!show)opacity=0;
      else if(name==='liver'&&(fluid||area===4||food))opacity=.18;
      else if(name==='pancreas'&&fluid)opacity=.58;
    }else if(show&&!food)opacity=fluid?.23:.38;
    if((area===4||area===8||area===10||fluid&&juice!==2)&&['transverse','small','gastric'].includes(name))opacity=name==='gastric'?.32:.09;
    if(area===5&&colon.includes(name))opacity=.14;
    if(area===5&&['duodenum','gastric'].includes(name))opacity=.26;
    if(area===3&&name==='transverse')opacity=.18;
    if((area===6||area===11)&&name==='small')opacity=.25;
    if(area===1&&name==='saliva')opacity=.32;
    if(area===1&&name==='pharynx')opacity=.48;
    if(food||fluid){
      // Normal depth testing draws the contents first. A translucent wall
      // in front of them still contributes its tissue colour and highlights.
      if(!glands.includes(name)&&name!=='panDuct')opacity=Math.min(opacity,.44);
      if(name==='small')opacity=area===5||active.id===5?.24:.085;
      if(colon.includes(name))opacity=active.id>=6?.26:.12;
      if(name==='duodenum')opacity=fluid?.27:.33;
      if(name==='gastric')opacity=fluid?.12:.32;
      if(name==='pharynx'||name==='tongue')opacity=.23;
      if(name==='gum')opacity=.28;
      if(name==='teeth')opacity=.54;
      if(fluid&&glands.includes(name)){
        opacity=({saliva:.16,salivaDuct:.23,liver:.08,gall:.26,bile:.24,pancreas:.14,panDuct:.21})[name];
      }
    }
    if(s.guided&&s.effect==='store'&&name==='liver')opacity=.29;
    if(s.guided&&s.effect==='pancreas'&&name==='pancreas')opacity=.11+.31*(1-T.MathUtils.smoothstep(s.phase,.13,.36));
    if(fluid&&juice!==2&&['gastric','transverse','small'].includes(name))opacity=.036;
    if(fluid&&name==='panDuct')opacity=.105;
    if(s.guided&&active.id===1&&name==='teeth')opacity=.36;
    if(s.guided&&s.effect==='saliva'&&name==='saliva')opacity=.39;
    m.visible=opacity>0;
    if(m.material.opacity!==opacity){
      const facing=opacity===1?T.DoubleSide:T.FrontSide;
      const recompile=m.material.transparent!==(opacity<1)||m.material.side!==facing;
      m.material.opacity=opacity;m.material.transparent=opacity<1;m.material.depthWrite=opacity===1;
      m.material.side=facing;
      if(recompile)m.material.needsUpdate=true;
      m.renderOrder=opacity<1?1:0;
    }
   }
   joints.paint();
   for(const [name,m] of Object.entries(meshes)){
    if(m.material.opacity<1||!colors[name])continue;
    const blend=joints.mixed(name);
    if(m.material.transparent!==blend){m.material.transparent=blend;m.material.needsUpdate=true}
   }
   organLight.forEach(fn=>fn(s));
   move(s,active);animate(s,active);
   camera.updateMatrixWorld();
   const ids=fluid&&juice===2&&area===1?[11,15,16,1]:area===0&&show?(fluid&&juice===2?[0,11,1,2]:[11,12,13,14,6,4]):labelSets[area].filter(i=>show||![11,12,13,14,20,21].includes(i));
   project((food||fluid)?[]:ids,en,-1);renderer.render(scene,camera);
 }
 window.addEventListener('resize',size);new ResizeObserver(size).observe(stage);frame(0);
 return {follow,frame,draw,sections,seconds,zoom(f){camera.zoom=T.MathUtils.clamp(camera.zoom*f,.7,16);camera.updateProjectionMatrix();redraw();}};
}
