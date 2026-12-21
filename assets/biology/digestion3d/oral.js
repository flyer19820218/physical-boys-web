import * as T from 'three';
import {RoomEnvironment} from '../../vendor/three/examples/jsm/environments/RoomEnvironment.js';
import {anatomy,V,pose,step,mix,times as oralTimes} from './oral-rig.js?v=2b1';
import {meal} from './oral-food.js?v=2a3';
import {hydration} from './oral-fluid.js?v=2a3';

import {preparePassage} from './swallow.js?v=2b2';
const times=[...oralTimes,35,41,49,56,66];
const $=id=>document.getElementById(id),buttons=[...$('chapters').children];
const cues=[
 ['這一口還看得出什麼？','What can you recognize?', '白色米粒和雞肉絲一起送入口中。留意它們原本的大小和形狀。','Look at the size and shape of the rice grains and chicken shreds as they enter the mouth.'],
 ['舌頭把食物送到臼齒','The tongue moves the bite','湯匙退出，舌頭把食物移到一側，送進上下臼齒之間。','As the spoon slides out, the tongue moves the food to one side, between the molars.'],
 ['咬碎，還要磨細','Crushing and grinding','下顎上下開合，也往側方移動。食物碎成小塊，讓更多表面接觸唾液。','The lower jaw closes and shifts sideways. Smaller fragments expose more surface to saliva.'],
 ['唾液讓碎粒變濕潤','Saliva moistens the pieces','唾液從導管流入口腔，邊咀嚼邊混合。唾液中的澱粉酶也開始分解米飯裡的澱粉。','Saliva mixes with the food as you chew. Salivary amylase begins breaking down starch in the rice.'],
 ['一口飯變成了食團','A soft bolus forms','舌頭把濕潤的碎粒聚攏成柔軟的食團。現在食團還在口腔裡，準備吞嚥。','The tongue gathers the moist pieces into a soft bolus. It is still in the mouth, ready to be swallowed.'],
 ['舌頭向後推','The tongue presses back','舌頭前端抬起，把食團往後送。軟顎也抬起，阻隔通往鼻腔的路。','The front of the tongue lifts and presses the bite back. The soft palate rises to close the way to the nose.'],
 ['食團經過咽','Protecting the airway','喉部向上、向前移，會厭向後傾，和閉合的聲門一起保護呼吸道。食團從後方進入食道。','The larynx rises and moves forward. The epiglottis folds back and the vocal folds close. The bite passes behind the airway.'],
 ['食道壁接力收縮','A traveling contraction','看食團的後方，管壁正逐段收縮。前方放鬆，讓食團往胃的方向移動。','The wall contracts just behind the bite and relaxes ahead of it. This wave pushes the bite toward the stomach.'],
 ['跟進食道內部','Inside the esophagus','沿著食團往前看。切換到側面剖視，可以看到同一刻食道壁的蠕動。','Follow the bite through the esophagus. Switch to the side view to see the same motion from outside.'],
 ['通過賁門','Into the stomach','食道下端的括約肌放鬆，食團經賁門進入胃。接著，食道下端恢復緊縮，有助於防止逆流。','The lower esophageal sphincter relaxes. The bite enters the stomach at the cardia. Muscle tone returns to help prevent reflux.']
];
const end=times.at(-1);
const canvas=$('mouth'),scene=new T.Scene(),camera=new T.PerspectiveCamera(35,2,.2,510);
let t=0,last=0,playing=false,slow=false,side=false,en=false,raf=0,renderFrame;
const tr=(zh,eng)=>en?eng:zh;
const stage=()=>times.slice(1).findIndex(until=>t<until);
const active=()=>t>=end?9:stage();
const names=[['舌頭後推','Tongue push'],['保護氣道','Airway'],['食道蠕動','Peristalsis'],['管內跟拍','Inside'],['通過賁門','Cardia']];
let flip=false;
const press=(el,flag)=>el.setAttribute('aria-pressed',String(flag));
const time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0');
function labels(){
 const k=active(),second=k>=5;
 if(t<41)flip=false;
 press($('oralStop'),!second);press($('swallowStop'),second);
 $('upright').hidden=$('closeup').hidden=!flip;
 buttons.forEach((el,i)=>{
   el.textContent=flip&&i===3?tr('放大蠕動','Close-up'):second?names[i][+en]:tr(el.dataset.zh,el.dataset.en);
 });
 $('view').hidden=flip;
 $('action').textContent=cues[k][+en];$('narration').textContent=cues[k][2+Number(en)];
 if(flip){
   $('action').textContent=tr('倒過來也能前進','Even upside down');
   $('narration').textContent=tr('左圖看食團往上進入胃。右圖看食團下方的管壁如何收縮，把食團往上推。','On the left, the bite moves up toward the stomach. On the right, watch the wall squeeze just below it.');
 }else if(side&&k===8){
   $('action').textContent=tr('蠕動推著食團','The wave moves the bite');
   $('narration').textContent=tr('切回跟著食物，就能從食道內看這一段旅程。','Select Follow food to see this part from inside.');
 }
 $('play').textContent=playing?tr('Ⅱ 暫停','Ⅱ Pause'):t>=end?tr('↺ 再看一次','↺ Again'):tr('▶ 播放','▶ Play');
 $('view').textContent=side?tr('跟著食物','Follow food'):tr('側面剖視','Side cutaway');
 $('track').setAttribute('aria-label',tr('播放進度','Playback position'));
 $('speed').setAttribute('aria-label',tr('半速慢放','Half speed'));
 press($('view'),side);press($('speed'),slow);
 buttons.forEach((el,i)=>press(el,i===k%5));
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
 $('track').value=Math.round(t*100);$('percent').textContent=time(t)+' / '+time(end);
 $('key').hidden=t<31.7||t>43.3||flip;
 renderFrame(pose(Math.min(t,30)));
 if(playing)request();
}
function update(run=playing){playing=run;last=0;labels();request()}
function controls(){
 $('play').disabled=false;
 $('play').onclick=()=>{if(t===end)t=0;update(!playing)};
 $('replay').onclick=()=>{t=0;update(true)};
 $('speed').onclick=()=>{slow=!slow;update()};
 $('view').onclick=()=>{side=!side;update()};
 $('oralStop').onclick=()=>{t=0;update(true)};
 $('swallowStop').onclick=()=>{t=30;flip=false;update(true)};
 $('invert').onclick=()=>{
   flip=true;t=41;update(true);$('player').scrollIntoView({block:'start'});
 };
 $('upright').onclick=()=>{flip=false;update()};
 $('track').oninput=e=>{t=Number(e.target.value)/100;update(false)};
 buttons.forEach((el,i)=>el.onclick=()=>{t=times[i+(t>=30?5:0)];update(true)});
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
 renderer.toneMapping=T.ACESFilmicToneMapping;
 renderer.toneMappingExposure=.91;
 const env=new RoomEnvironment(),prefilter=new T.PMREMGenerator(renderer);
 scene.environment=prefilter.fromScene(env,.045).texture;scene.environmentIntensity=.32;
 prefilter.dispose();env.dispose();
 const head=new T.Group(),carrier=new T.Group(),bite=new T.Group();
 scene.add(head,carrier);carrier.add(bite);bite.position.set(0,-2.4,6);
 const [rig,path]=await Promise.all([anatomy(head),preparePassage()]);
 const feed=meal(bite,rig),saliva=hydration(bite),swallow=path.attach(scene,rig);
 scene.add(new T.HemisphereLight(0xffedd7,0xf69898,.59));
 const key=new T.DirectionalLight(0xffedd7,2.12),fill=new T.DirectionalLight(0xe4f7ff,.92);
 scene.add(key,key.target,fill);fill.position.set(-42,29,-53);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;key.castShadow=true;
 key.shadow.mapSize.set(1024,1024);key.shadow.normalBias=.09;key.shadow.bias=-.0004;
 Object.assign(key.shadow.camera,{left:-44,right:44,bottom:-44,top:44,near:2,far:245});key.shadow.camera.updateProjectionMatrix();
 const detail=new T.PerspectiveCamera(35,1,.25,1800),size2=new T.Vector2();
 const light=new T.PointLight(0xffebd3,330,130,1.55);scene.add(light);
 function size(){
   // CSS zoom changes the displayed pixels, not the camera's field of view.
   const box=canvas.getBoundingClientRect(),z=window.__tvZoom||1;
   const w=box.width/z,h=box.height/z;if(!w||!h)return;
   const density=Math.min(devicePixelRatio*z,2.5);
   if(renderer.getPixelRatio()!==density)renderer.setPixelRatio(density);
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();request();
 }
 renderFrame=a=>{
   camera.up.set(0,1,0);camera.fov=35;camera.far=1800;
   aim(a);rig.move(a,side,t);feed(a);saliva(a);
   const state=swallow(t,side,flip,camera,carrier);
   if(state){
    const {p,inside}=state;
    key.target.position.copy(p);key.position.copy(p).add(V(-54,65,49));
    light.position.copy(p).lerp(camera.position,inside?.6:.15);
    light.intensity=inside?48:380;
   }else{
   light.intensity=330;
   key.target.position.copy(a.center);key.position.copy(a.center).add(V(-46,83,64));
   light.position.copy(a.center).lerp(camera.position,.57).add(V(-4,8,0));
   }
   if(!flip||!state){renderer.render(scene,camera);return}
   // Both views use the same deformed mesh, food and clock.
   const {x:w,y:h}=renderer.getSize(size2),split=w*.42,aspect=camera.aspect;
   const draw=(cam,x,width)=>{
     cam.aspect=width/h;cam.updateProjectionMatrix();
     renderer.setViewport(x,0,width,h);renderer.setScissor(x,0,width,h);
     renderer.render(scene,cam);
   };
   renderer.setScissorTest(true);
   draw(camera,0,split);
   camera.aspect=aspect;camera.updateProjectionMatrix();
   detail.up.copy(camera.up);
   const reach=Math.max(116,82*h/(w-split));
   detail.position.copy(state.p).add(V(-.949*reach,0,.315*reach));
   detail.lookAt(state.p);
   renderer.shadowMap.autoUpdate=false;
   draw(detail,split,w-split);
   renderer.shadowMap.autoUpdate=true;
   renderer.setScissorTest(false);renderer.setViewport(0,0,w,h);
   renderer.setScissor(0,0,w,h);
 };
 window.addEventListener('resize',size);new ResizeObserver(size).observe(canvas);size();controls();
 canvas.addEventListener('webglcontextlost',()=>failure(new Error('WebGL context lost')));
 $('notice').hidden=true;update(true);
}
init().catch(failure);
