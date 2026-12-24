import * as T from 'three';
import {GLTFLoader} from '../../vendor/three/examples/jsm/loaders/GLTFLoader.js';
import {OrbitControls} from '../../vendor/three/examples/jsm/controls/OrbitControls.js';
import {pose,at,origin,up,seconds} from './transit.js';
import {tissue,testBolus} from './tissue.js?v=1a2';

const $=s=>document.getElementById(s);
const V=(...v)=>new T.Vector3(...v);
const canvas=$('scene'),stage=$('stage'),deck=$('deck'),bar=$('time');
const stops=[...document.querySelectorAll('#stops button')];
const marks=[[$('esophagus'),at(-14).add(V(-4.7,0,0))],[$('cardia'),V(-3,-5.3,1)],[$('stomach'),V(30,-16,6)]];
const notes=[
 ['金色食團沿食道下段前進。試著在同一刻切換視角，看看它前方的開口。','The gold bolus travels down the esophagus. Switch views to see the opening ahead.'],
 ['食團正通過賁門。這裡是食道與胃相接的地方。','The bolus crosses the cardia, where the esophagus meets the stomach.'],
 ['食團進入較寬的胃腔。拖回賁門，觀察通道的寬度怎麼變。','The bolus enters the wider stomach. Scrub back to compare the width of the passage.']
];
let labelsDirty=true;
let t=0,inside=false,en=false,running=false,rate=1,last=0,raf=0,ready=false;
let renderer,controls,wall,failed=false,shortStamp=false;
const scene=new T.Scene(),outsideCam=new T.OrthographicCamera(-60,60,32,-32,.1,450);
const innerCam=new T.PerspectiveCamera(77,1,.06,270);
const center=V(7,0,0);
const bolus=testBolus();
const tr=(a,b)=>en?b:a;

function paint(){
 if(!ready)return;
 const f=pose(t);
 bolus.position.copy(f.p);
 bolus.scale.setScalar(f.size);
 bolus.quaternion.setFromUnitVectors(V(0,0,1),f.forward);
 const u=wall.material.uniforms;
 u.inside.value=inside?1:0;
 u.bolus.value.copy(f.p);
 u.radius.value=f.size;
 const cam=inside?innerCam:outsideCam;
 if(inside){
  cam.position.copy(f.eye);
  cam.up.copy(up);
  cam.lookAt(f.p.clone().addScaledVector(up,.34*f.size));
 }
 renderer.render(scene,cam);
 $('refs').hidden=inside;
 $('tip').hidden=inside;
 if(!inside&&labelsDirty)for(const [el,point] of marks){
  labelsDirty=false;
  const pt=point.clone().project(cam),x=(pt.x+1)*50,y=(1-pt.y)*50;
  el.hidden=x<3||x>96||y<4||y>95||outsideCam.zoom>1.49||controls.getAzimuthalAngle()**2>.42;
  if(!el.hidden){
   el.style.left=x+'%'; el.style.top=y+'%';
   const box=el.firstElementChild.getBoundingClientRect(),bounds=stage.getBoundingClientRect();
   if(box.left<bounds.left+3||box.right>bounds.right-3||box.top<bounds.top||box.bottom>bounds.bottom)el.hidden=true;
  }
 }
 bar.value=Math.round(t*10000);
 bar.style.setProperty('--t',(t*100)+'%');
 $('stamp').textContent=(seconds*t).toFixed(1)+(shortStamp?' s':' / '+seconds+' s');
 if($('note').textContent!==notes[f.phase][+en]){
  $('note').textContent=notes[f.phase][+en];
  stops.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===f.phase)));
 }
}
function status(){
 const name=running?tr('暫停','Pause'):t>=1?tr('重播','Replay'):tr('播放','Play');
 $('play').querySelector('span').textContent=name;
 $('play').setAttribute('aria-label',name);
 $('playicon').setAttribute('d',running?'M5 4H10V20H5ZM14 4H19V20H14Z':'M6 4L20 12L6 20Z');
}
function pause(){
 running=false;cancelAnimationFrame(raf);raf=0;status();
}
function seek(v){
 t=T.MathUtils.clamp(v,0,1);pause();paint();
}
function tick(now){
 if(!running)return;
 t=Math.min(1,t+Math.min(.08,Math.max(0,(now-last)/1000))*rate/seconds);last=now;
 paint();
 if(t>=1)pause();else raf=requestAnimationFrame(tick);
}
function toggle(){
 if(!ready)return;
 if(running){pause();return;}
 if(t>=1)t=0;
 running=true;status();last=performance.now();raf=requestAnimationFrame(tick);
}
function view(b){
 inside=b;labelsDirty=true;
 $('inside').setAttribute('aria-pressed',String(b));$('outside').setAttribute('aria-pressed',String(!b));
 $('home').disabled=b;
 $('home').style.visibility=b?'hidden':'visible';
 if(controls)controls.enabled=!b;
 canvas.style.cursor=b?'default':'';
 paint();
}
function resize(){
 if(!ready)return;
 const w=stage.clientWidth,h=stage.clientHeight;
 if(!w||!h)return;
 shortStamp=w<530;labelsDirty=true;
 renderer.setSize(w,h,false);
 const aspect=w/h,half=Math.max(34,33/aspect);
 Object.assign(outsideCam,{left:-half*aspect,right:half*aspect,top:half,bottom:-half});
 outsideCam.updateProjectionMatrix();innerCam.aspect=aspect;innerCam.updateProjectionMatrix();paint();
}
function label(){
 labelsDirty=true;document.documentElement.lang=en?'en':'zh-Hant';
 document.querySelectorAll('[data-en]').forEach(el=>{el.dataset.zh??=el.textContent;el.textContent=en?el.dataset.en:el.dataset.zh;});
 $('lang').textContent=tr('EN','中文');
 $('lang').setAttribute('aria-label',tr('English','中文'));
 $('back').title=tr('倒退一秒','Back one second');
 $('back').setAttribute('aria-label',$('back').title);
 $('speed').setAttribute('aria-label',tr('播放速度','Playback speed'));
 $('expand').setAttribute('aria-label',deck.classList.contains('full')?tr('離開全螢幕','Exit full screen'):tr('全螢幕','Full screen'));
 bar.setAttribute('aria-label',tr('拖曳時間軸','Seek'));
 canvas.setAttribute('aria-label',tr('食道下段與胃入口三維模型','Lower esophagus and stomach in 3D'));
 document.title=document.querySelector('h1').textContent+' | Physical Boys';
 if(failed)$('load').textContent=tr('無法顯示 3D 模型。請重新載入，或使用支援 WebGL 2 的瀏覽器。','Unable to load the model. Reload or use a WebGL 2 browser.');
 status();paint();
}
function full(){
 const on=deck.classList.toggle('full');document.body.style.overflow=on?'hidden':'';
 $('expand').setAttribute('aria-pressed',String(on));label();resize();
}
$('expand').onclick=full;
$('outside').onclick=()=>view(false);$('inside').onclick=()=>view(true);
$('home').onclick=()=>{controls?.reset();labelsDirty=true;paint();};
$('play').onclick=toggle;
$('back').onclick=()=>seek(t-1/seconds);
$('speed').onclick=()=>{rate=rate===1?.5:rate===.5?.25:1;$('speed').textContent=rate+'×';};
bar.onpointerdown=pause;
bar.oninput=()=>seek(Number(bar.value)/10000);
stops.forEach(b=>b.onclick=()=>seek(Number(b.dataset.at)));
$('lang').onclick=()=>{en=!en;label();};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&deck.classList.contains('full'))full();
 if(e.code==='Space'&&!e.target.closest('button,input,summary')){e.preventDefault();toggle();}
});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();});
function fail(e){
 console.error(e);failed=true;ready=false;pause();$('load').hidden=false;label();
}
async function init(){
 label();
 renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,matchMedia('(pointer:coarse)').matches?1.35:1.8));
 renderer.debug.onShaderError=(gl,program,vs,fs)=>{throw Error(gl.getShaderInfoLog(vs)+' '+gl.getShaderInfoLog(fs));};
 const model=await new GLTFLoader().loadAsync(new URL('./cardia_v2.glb',import.meta.url).href);
 wall=model.scene.getObjectByName('cardia_1a');
 wall.geometry.scale(1000,1000,1000).translate(-origin.x,-origin.y,-origin.z);
 wall.geometry.computeVertexNormals();wall.geometry.computeBoundingSphere();wall.material=tissue();
 scene.add(wall,bolus);
 outsideCam.position.copy(center).addScaledVector(up,180);
 outsideCam.lookAt(center);
 controls=new OrbitControls(outsideCam,canvas);
 controls.target.copy(center);
 controls.enablePan=false;
 controls.minZoom=.42;controls.maxZoom=2.6;
 controls.minAzimuthAngle=-.76;controls.maxAzimuthAngle=.76;
 controls.minPolarAngle=.66;controls.maxPolarAngle=1.55;
 controls.update();controls.saveState();
 controls.addEventListener('change',()=>{labelsDirty=true;if(!running)paint();});
 ready=true;view(inside);resize();$('load').hidden=true;
 new ResizeObserver(resize).observe(stage);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fail(Error('WebGL context lost'));});
}
init().catch(fail);
