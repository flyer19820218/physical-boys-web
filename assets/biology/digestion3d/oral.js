import * as T from 'three';
import {RoomEnvironment} from '../../vendor/three/examples/jsm/environments/RoomEnvironment.js';
import {anatomy,V,pose,step,mix,times} from './oral-rig.js?v=2a3';
import {meal} from './oral-food.js?v=2a3';
import {hydration} from './oral-fluid.js?v=2a3';

const $=id=>document.getElementById(id),buttons=[...$('chapters').children];
const cues=[
 ['這一口還看得出什麼？','What can you recognize?', '白色米粒和雞肉絲一起送入口中。留意它們原本的大小和形狀。','Look at the size and shape of the rice grains and chicken shreds as they enter the mouth.'],
 ['舌頭把食物送到臼齒','The tongue moves the bite','湯匙退出，舌頭把食物移到一側，送進上下臼齒之間。','As the spoon slides out, the tongue moves the food to one side, between the molars.'],
 ['咬碎，還要磨細','Crushing and grinding','下顎上下開合，也往側方移動。食物碎成小塊，讓更多表面接觸唾液。','The lower jaw closes and shifts sideways. Smaller fragments expose more surface to saliva.'],
 ['唾液讓碎粒變濕潤','Saliva moistens the pieces','唾液從導管流入口腔，邊咀嚼邊混合。唾液中的澱粉酶也開始分解米飯裡的澱粉。','Saliva mixes with the food as you chew. Salivary amylase begins breaking down starch in the rice.'],
 ['一口飯變成了食團','A soft bolus forms','舌頭把濕潤的碎粒聚攏成柔軟的食團。現在食團還在口腔裡，準備吞嚥。','The tongue gathers the moist pieces into a soft bolus. It is still in the mouth, ready to be swallowed.']
];
const end=times.at(-1);
const canvas=$('mouth'),scene=new T.Scene(),camera=new T.PerspectiveCamera(35,2,.2,510);
let t=0,last=0,playing=false,slow=false,side=false,en=false,raf=0,renderFrame;
const tr=(zh,eng)=>en?eng:zh;
const stage=()=>times.slice(1).findIndex(until=>t<until);
const active=()=>t>=end?4:stage();
const press=(el,flag)=>el.setAttribute('aria-pressed',String(flag));
const time=n=>'0:'+String(Math.floor(n)).padStart(2,'0');
function labels(){
 const k=active();
 $('action').textContent=cues[k][+en];$('narration').textContent=cues[k][2+Number(en)];
 $('play').textContent=playing?tr('Ⅱ 暫停','Ⅱ Pause'):t>=end?tr('↺ 再看一次','↺ Again'):tr('▶ 播放','▶ Play');
 $('view').textContent=side?tr('跟著食物','Follow food'):tr('側面剖視','Side cutaway');
 $('track').setAttribute('aria-label',tr('播放進度','Playback position'));
 $('speed').setAttribute('aria-label',tr('半速慢放','Half speed'));
 press($('view'),side);press($('speed'),slow);
 buttons.forEach((el,i)=>press(el,i===k));
}
function request(){if(!raf&&renderFrame)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;
 if(playing){
  const before=active();
  if(last)t=Math.min(end,t+Math.min(.1,(now-last)/1000)*(slow?.5:1));
  last=now;
  if(t===end)playing=false;
  if(before!==active()||!playing)labels();
 }
 $('track').value=Math.round(t*100);$('percent').textContent=time(t)+' / 0:30';
 renderFrame(pose(t));
 if(playing)request();
}
function update(run=playing){playing=run;last=0;labels();request()}
function controls(){
 $('play').disabled=false;
 $('play').onclick=()=>{if(t===end)t=0;update(!playing)};
 $('replay').onclick=()=>{t=0;update(true)};
 $('speed').onclick=()=>{slow=!slow;update()};
 $('view').onclick=()=>{side=!side;update()};
 $('track').oninput=e=>{t=Number(e.target.value)/100;update(false)};
 buttons.forEach((el,i)=>el.onclick=()=>{t=times[i];update(true)});
 document.querySelectorAll('[data-en]').forEach(el=>el.dataset.zh=el.textContent);
 $('lang').onclick=()=>{
  en=!en;document.documentElement.lang=tr('zh-Hant','en');$('lang').textContent=tr('EN','中文');
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=tr(el.dataset.zh,el.dataset.en));update();
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)update(false)});
}
// Target, elevation, azimuth and vertical field at the target, all keyed to
// the same clock as the lower arch. Side inspection never advances the clock.
const shots=[
 [0,0,-15,80,23,-25,41],[4.8,0,-13,18,5,-7,45],
 [6.3,-4,-10,13,-1,-14,47],[8.95,-22,-7,2,5,-95,38],
 [13,-22,-4,1,1,-84,32],[17,-23,-4,0,4,-78,39],
 [21,-24,-2,0,6,-99,31],[23,-22,-5,1,3,-86,39],
 [26.7,-1,1,-4,12,-23,26],[30,0,2,-6,17,-9,21]
];
function aim(a){
 let i=1;while(i<shots.length-1&&shots[i][0]<a.t)i++;
 const prev=shots[i-1],next=shots[i],f=step(a.t,prev[0],next[0]);
 let [,x,y,z,pitch,yaw,span]=prev.map((val,j)=>mix(val,next[j],f));
 y-=3.5*(1-a.contact)*step(a.t,8,9)*(1-step(a.t,21,23));
 if(side){x=0;y=-7;z=Math.max(3,a.center.z*.71);pitch=4;yaw=-90;span=71}
 const q=V(x,y,z),distance=Math.max(span,span*1.48/camera.aspect)/(2*Math.tan(camera.fov*Math.PI/360));
 camera.position.setFromSphericalCoords(distance,(90-pitch)*Math.PI/180,yaw*Math.PI/180).add(q);
 // As the tongue cups the food, move past the front row of teeth.
 // Anchor the cut plane to the target even on a portrait screen.
 camera.near=side?.2:mix(.2,distance-12.5,step(a.t,23,24.65));
 camera.updateProjectionMatrix();
 camera.lookAt(q);
}
function failure(error){
 console.error(error);playing=false;
 $('notice').hidden=false;$('notice').innerHTML='口腔模型無法載入，請重新整理或<a href="biology_animal_nutrition.html?view=2d">開啟經典版</a>。';
}
async function init(){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=.91;
 const env=new RoomEnvironment(),prefilter=new T.PMREMGenerator(renderer);
 scene.environment=prefilter.fromScene(env,.045).texture;scene.environmentIntensity=.32;
 prefilter.dispose();env.dispose();
 const rig=await anatomy(scene),feed=meal(scene,rig),saliva=hydration(scene);
 scene.add(new T.HemisphereLight(0xffedd7,0xf69898,.59));
 const key=new T.DirectionalLight(0xffedd7,2.12),fill=new T.DirectionalLight(0xe4f7ff,.92);
 scene.add(key,key.target,fill);fill.position.set(-42,29,-53);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;key.castShadow=true;
 key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.09;key.shadow.bias=-.0004;
 Object.assign(key.shadow.camera,{left:-44,right:44,bottom:-44,top:44,near:2,far:245});key.shadow.camera.updateProjectionMatrix();
 const light=new T.PointLight(0xffebd3,330,130,1.55);scene.add(light);
 function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();request();
 }
 renderFrame=a=>{
   aim(a);rig.move(a,side);feed(a);saliva(a);
   key.target.position.copy(a.center);key.position.copy(a.center).add(V(-46,83,64));
   light.position.copy(a.center).lerp(camera.position,.57).add(V(-4,8,0));
   renderer.render(scene,camera);
 };
 new ResizeObserver(size).observe(canvas);size();controls();
 canvas.addEventListener('webglcontextlost',()=>failure(new Error('WebGL context lost')));
 $('notice').hidden=true;update(true);
}
init().catch(failure);
