import * as T from 'three';
import {GLTFLoader} from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {OrbitControls} from '../../vendor/three/examples/jsm/controls/OrbitControls.js';
import {areas,pins,labelSets,liquids,waypoints} from './paths.js';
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
 return new T.MeshStandardMaterial({color:colors[name],roughness:.47,side:T.DoubleSide});
}
function route(points,color,radius,scene){
 const path=new T.CurvePath();
 for(let i=1;i<points.length;i++)path.add(new T.LineCurve3(points[i-1],points[i]));
 // Exact linear interpolation on the extracted centerline, including hairpins.
 const lengths=path.getCurveLengths(),total=lengths.at(-1);
 const pos=f=>path.getPoint(T.MathUtils.clamp(f,0,1));
 const geometry=new T.TubeGeometry(path,Math.max(60,Math.ceil(total/1.6)),radius,7,false);
 const overlay=c=>new T.MeshBasicMaterial({color:c,depthTest:false,depthWrite:false,transparent:true});
 const line=new T.Mesh(geometry,overlay(color)),dot=new T.Mesh(new T.SphereGeometry(1,24,16),overlay(color));
 const center=new T.Mesh(new T.SphereGeometry(.47,20,14),overlay(0xfff9d6));
 line.material.opacity=.88;line.renderOrder=6;dot.renderOrder=8;center.renderOrder=9;dot.add(center);scene.add(line,dot);
 return {line,dot,pos,draw(f,visible,scale,tail=false){
   dot.visible=line.visible=visible;if(!visible)return;
   dot.position.copy(pos(f));dot.scale.setScalar(6*scale);
   const count=geometry.index.count/42;
   const a=tail?Math.floor(Math.max(0,f-.072)*count):0,b=tail?Math.ceil(Math.min(1,f+.014)*count):count;
   geometry.setDrawRange(42*a,42*(b-a));
 }};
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
 const [loop,...parts]=await Promise.all([fetch(url('loops.json')).then(r=>r.json()),...['mouth','neck','foregut','bowel','colon','glands'].map(n=>loader.loadAsync(url(n+'.glb')))]);
 for(const part of parts)for(const mesh of [...part.scene.children]){
   mesh.geometry.computeVertexNormals();mesh.material=material(mesh.name);scene.add(mesh);meshes[mesh.name]=mesh;
 }
 let previous,seconds=0;
 const sections=waypoints(loop).map(([id,duration,arr])=>{
  const nodes=arr.map(V);if(previous)nodes.unshift(previous);previous=nodes.at(-1);
  const start=seconds;seconds+=duration;
  const points=id===5?nodes:new T.CatmullRomCurve3(nodes).getPoints(nodes.length*7);
  return {id,start,duration,end:seconds,...route(points,0xffcc56,id===5?1.3:1.95,scene)};
 });
 const juices=liquids.map(([, ,color,arr])=>route(new T.CatmullRomCurve3(arr.map(V)).getPoints(100),color,1.22,scene));
 const labels=pins.map(([zh,en,point,id,dir],index)=>{
  const el=document.createElement('button');el.className=dir===1?'r':'';el.dataset.area=id;el.dataset.pin=index;$('pins').append(el);
  return {el,zh,en,p:V(point),dir,id};
 });
 let area=0,w,h,lastProjection;
 function size(){
   w=stage.clientWidth;h=stage.clientHeight;if(!w||!h)return;
   renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false);
   const y=areas[area][3]*Math.max(1,(area===0?.69:1.19)*h/w)/2;
   Object.assign(camera,{left:-y*w/h,right:y*w/h,top:y,bottom:-y});camera.updateProjectionMatrix();
   $('leaders').setAttribute('viewBox','0 0 '+w+' '+h);redraw();
 }
 function frame(id,side=false){
   area=id;controls.target.copy(V(areas[id][2]));camera.zoom=1;
   camera.position.copy(controls.target).add(side?V([1900,0,0]):V([0,0,1900]));
   size();controls.update();redraw();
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
    m.visible=opacity>0;
    if(m.material.opacity!==opacity){
      m.material.opacity=opacity;m.material.transparent=opacity<1;m.material.depthWrite=opacity===1;m.material.needsUpdate=true;
      m.renderOrder=opacity<1?1:0;
    }
   }
   const scale=(camera.top-camera.bottom)/camera.zoom/h;
   // An X-ray projection of the transverse colon would obscure the duodenum.
   // Keep the overlay local when zoomed to an organ or comparing secretions.
   const local=[null,[1,2],[1,2,3],[2,3,4],[3,4],[5],[6,7],[6,7],[3,4],[2,3],[3,4],[6]];
   const visible=fluid?(juice===2?[1]:[3,4]):local[area];
   for(const sec of sections){
     const isActive=sec===active;
     sec.draw(fluid?(juice===2?.35:.34):(t-sec.start)/sec.duration,food&&(!visible||visible.includes(sec.id))&&(sec.id!==5||isActive),scale,sec.id===5);
     sec.dot.visible=sec.line.visible&&isActive;
   }
   juices.forEach((o,i)=>o.draw(step===3?t/6:1,fluid&&juice===i,scale));
   camera.updateMatrixWorld();
   const ids=fluid&&juice===2&&area===1?[11,15,16,1]:area===0&&show?(fluid&&juice===2?[0,11,1,2]:[11,12,13,14,6,4]):labelSets[area].filter(i=>show||![11,12,13,14,20,21].includes(i));
   project(ids,en,food?active.id:-1);renderer.render(scene,camera);
 }
 new ResizeObserver(size).observe(stage);frame(0);
 return {frame,draw,sections,seconds,zoom(f){camera.zoom=T.MathUtils.clamp(camera.zoom*f,.7,16);camera.updateProjectionMatrix();redraw();}};
}
