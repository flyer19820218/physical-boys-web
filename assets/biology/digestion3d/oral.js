import {helio,voiceTime as time} from './helio-player.js';
import {narrationClock} from './narration-clock.js?v=helio1';
import {journeyTimes} from './helio-times.js?v=helio1';
import {lessonSwitch} from './lesson-switch.js?v=5b1';
import * as T from 'three';
import {RoomEnvironment} from '../../vendor/three/examples/jsm/environments/RoomEnvironment.js';
import {anatomy,V,pose,step,mix,times as oralTimes} from './oral-rig.js?v=joint1';
import {meal} from './oral-food.js?v=joint1';
import {hydration} from './oral-fluid.js?v=joint1';

import {preparePassage} from './swallow.js?v=joint1';
import {gastricStage} from './gastric.js?v=joint1';
import {microscope} from './mucosa.js?v=joint1';
import {duodenumStage} from './duodenum.js?v=joint1';
import {smallSteps,smallNames,cueAt,molecules} from './nutrients.js?v=bile1';
import {oilLab} from './oil-lab.js?v=3b2';
import {levels,views,villusView} from './villus-view.js?v=joint1';
import {uptakeTimes,uptakeNames,uptakeCue} from './uptake-story.js?v=fat1';
import {returnTimes,returnNames,returnCue,macroAt,lumenAt} from './return-story.js?v=fat1';
import {colonTimes,colonNames,colonCue} from './colon-story.js?v=fat1';
const times=[...oralTimes,35,41,49,56,66,73,81,89,99,...smallSteps,...levels,...uptakeTimes.slice(1),...returnTimes.slice(1),...colonTimes.slice(1)];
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
 ['通過賁門','Into the stomach','食道下端的括約肌放鬆，食團經賁門進入胃。接著，食道下端恢復緊縮，有助於防止逆流。','The lower esophageal sphincter relaxes. The bite enters the stomach at the cardia. Muscle tone returns to help prevent reflux.'],
 ['食團進入胃','Into the stomach','跟著這一口雞肉飯進入胃。胃壁展開，暫時容納食物。你還認得出米粒和雞肉絲嗎？','Follow the bite into the stomach, where food is stored. Can you still pick out pieces of rice and chicken?'],
 ['胃液混入食物','Gastric juice','淡藍色代表胃液。鹽酸讓胃裡呈酸性，胃蛋白酶開始把雞肉中的蛋白質切成較短的鏈。','Pale blue shows gastric juice. Hydrochloric acid makes the stomach acidic. Pepsin starts cutting proteins into shorter chains.'],
 ['胃壁一波波收縮','Mixing waves','從胃的中段往出口看，收縮的位置不斷往幽門移動。食物反覆和胃液攪拌，逐漸變成半流動的食糜。','Watch the narrowing travel toward the pylorus. Mixing with gastric juice turns the food into semifluid chyme.'],
 ['大部分又被推回來','Back into the stomach','幽門是胃的出口。出口縮小時，往前推的食糜大部分又被擠回胃裡，繼續混合。','The pylorus is the stomach outlet. As it narrows, most of the chyme is pushed back for more mixing.'],
 ['少量通過幽門','Small portions pass','留意幽門兩次開大。每次只有少量食糜通過。這次我們跟著第二小批，進入小腸的第一段「十二指腸」。','Watch the outlet widen twice. Only a little chyme passes each time. Follow the second portion into the duodenum.']
];
const end=times.at(-1),timeline=narrationClock(journeyTimes,end);
const canvas=$('mouth'),scene=new T.Scene(),camera=new T.PerspectiveCamera(35,2,.2,510);
let voice,t=0,last=0,playing=false,slow=false,side=false,en=false,raf=0,renderFrame;
const villi=villusView($,canvas,request,()=>update(false));
const tr=(zh,eng)=>en?eng:zh;
const stage=()=>times.slice(1).findIndex(until=>t<until);
const active=()=>t>=end?times.length-2:stage();
const gastricNames=[['進入胃','Arrival'],['混合胃液','Gastric juice'],['胃壁收縮','Mixing waves'],['食糜回流','Backflow'],['分批排空','Emptying']];
let inspection=false,elapsed=0,held=false,resume=false,manual=null;
let oil=false,hydro=false,oilTime=0;
const outside=()=>t<66?side:(manual??((t>=81&&t<89)||(t>=120&&t<146)));
const drawing=()=>!inspection&&(oil?hydro:!!cueAt(t)?.[5]&&!outside());
function labLabels(){
 $('oilTools').hidden=!oil;
 $('oilLabels').hidden=!oil||hydro;
 if(!oil)return;
 const n=+$('divideOil').value,count=n**3;
 $('divideOil').parentElement.hidden=hydro;
 $('oilCount').textContent=tr(count+' 顆油滴',count+(count===1?' droplet':' droplets'));
 $('area').textContent=tr('總接觸面積 × ','Surface area × ')+n;
 $('divideOil').setAttribute('aria-valuetext',$('oilCount').textContent);
 $('oilResult').textContent=hydro?tr('圖中示範完全水解。人體內胰脂肪酶主要把三酸甘油酯分解成單酸甘油酯和脂肪酸。','Complete hydrolysis is shown. Pancreatic lipase mainly produces monoglycerides and fatty acids.'):
  tr('油的總體積相同。乳化讓油滴分散，脂質分子依然完整。','Same volume of oil. Emulsification disperses droplets and leaves fat molecules intact.');
 $('hydrolyze').textContent=hydro?tr('回到乳化','Back to droplets'):tr('看脂肪酶水解','Watch lipase act');
}
const names=[['舌頭後推','Tongue push'],['保護氣道','Airway'],['食道蠕動','Peristalsis'],['管內跟拍','Inside'],['通過賁門','Cardia']];
let flip=false,bookmark=null;
const snapshot=()=>({time:t,slow,side,manual,view:villi.snapshot()});
function restore(state,run){
 t=state.time;slow=!!state.slow;side=!!state.side;
 manual=typeof state.manual==='boolean'?state.manual:null;
 villi.restore(state.view);
 update(run);
}
function enterLab(){
 if(!bookmark){bookmark=snapshot();resume=playing}
 oil=inspection=flip=hydro=false;
}
function leaveLab(){
 oil=inspection=flip=hydro=false;
 const saved=bookmark;bookmark=null;
 if(saved)restore(saved,resume);else update(false);
 $('player').closest('.lecture').scrollIntoView({block:'start'});
}
const press=(el,flag)=>el.setAttribute('aria-pressed',String(flag));
function labels(){
 const k=active(),eighth=k>=35,seventh=k>=30&&k<35,sixth=k>=25&&k<30,fifth=k>=20&&k<25,fourth=k>=15&&k<20,third=k>=10&&k<15,second=k>=5&&k<10;
 if(flip&&(t<41||k>=10)){flip=false;bookmark=null}
 if(k<10)manual=null;
 press($('gastricStop'),third);press($('smallStop'),fourth);
 press($('villusStop'),fifth);press($('uptakeStop'),sixth);press($('returnStop'),seventh);press($('colonStop'),eighth);
 labLabels();
 $('molecule').hidden=!drawing();
 $('smallKey').hidden=t<120||t>=152||inspection||oil;
 $('oddiKey').hidden=!(t>=120&&t<135&&outside()&&!inspection&&!oil);
 $('oddiState').textContent=t<127?tr('較緊，阻力較大','Higher resistance'):tr('放鬆，阻力降低','Lower resistance');
 $('compression').hidden=k<10||k>=20||inspection||oil||drawing();
 $('compression').textContent=t>=120&&t<135?tr(t<127?'兩餐之間':'進食後',t<127?'Between meals':'After eating'):t>=135&&t<146?tr('分段示意，分泌可重疊','Release can overlap'):
   t>=152&&t<164?tr('油滴局部放大','Droplet close-up'):tr('時間壓縮示意','Time compressed');
 $('microTitle').hidden=$('protection').hidden=!inspection;
 $('player').classList.toggle('inspecting',inspection||oil);
 $('view').hidden=flip||inspection||oil;
 $('holdMicro').textContent=held?tr('▶ 播放','▶ Play'):tr('Ⅱ 暫停','Ⅱ Pause');
 press($('oralStop'),k<5);press($('swallowStop'),second);
 $('upright').hidden=$('closeup').hidden=!flip||inspection||oil;
 buttons.forEach((el,i)=>{
   el.textContent=eighth?colonNames[i][+en]:seventh?returnNames[i][+en]:sixth?uptakeNames[i][+en]:fifth?views[i][+en]:fourth?smallNames[i][+en]:third?gastricNames[i][+en]:flip&&i===3?tr('放大蠕動','Close-up'):second?names[i][+en]:tr(el.dataset.zh,el.dataset.en);
 });

 const cue=eighth?colonCue(t).slice(3):seventh?returnCue(t).slice(1):sixth?uptakeCue(t).slice(3):fifth?views[k-20]:fourth?cueAt(t).slice(1):cues[k];
 $('action').textContent=cue[+en];$('narration').textContent=cue[2+Number(en)];
 if(fourth&&cue[4]&&outside())$('narration').textContent=tr('食糜繼續前進。切回腸內跟拍，可放大觀察酵素如何分解養分。','Chyme moves on. Select Inside for a magnified view of enzyme action.');
 if(flip){
   $('action').textContent=tr('倒過來也能前進','Even upside down');
   $('narration').textContent=tr('左圖看食團往上進入胃。右圖看食團下方的管壁如何收縮，把食團往上推。','On the left, the bite moves up toward the stomach. On the right, watch the wall squeeze just below it.');
 }else if(side&&k===8){
   $('action').textContent=tr('蠕動推著食團','The wave moves the bite');
   $('narration').textContent=tr('切回跟著食物，就能從食道內看這一段旅程。','Select Follow food to see this part from inside.');
 }
 $('play').textContent=playing?tr('Ⅱ 暫停','Ⅱ Pause'):t>=end?tr('↺ 再看一次','↺ Again'):tr('▶ 播放','▶ Play');
 $('view').textContent=fourth?(outside()?tr('腸內跟拍','Inside'):tr('側面剖視','Side cutaway')):third?(outside()?tr('胃內跟拍','Inside'):tr('側面剖視','Side cutaway')):side?tr('跟著食物','Follow food'):tr('側面剖視','Side cutaway');
 $('track').setAttribute('aria-label',tr('播放進度','Playback position'));
 $('speed').setAttribute('aria-label',tr('半速慢放','Half speed'));
 press($('view'),outside());
 const detail=k>=20&&!lumenAt(t)&&!oil&&!inspection;
 villi.labels(eighth&&!oil&&!inspection?7:detail?(macroAt(t)?6:Math.min(5,k-20)):-1,tr,t);
 if(lumenAt(t)&&!eighth)$('view').textContent=outside()?tr('腸內跟拍','Inside'):tr('側面剖視','Side cutaway');
 press($('speed'),slow);
 buttons.forEach((el,i)=>press(el,i===k%5));
}
function request(){if(!document.hidden&&!raf&&renderFrame)raf=requestAnimationFrame(frame)}
function frame(now){
 raf=0;
 if(oil&&hydro){
  if(last)oilTime=Math.min(8,oilTime+Math.min(.1,(now-last)/1000));
  last=now;
 }else if(inspection&&!held){
  if(last)elapsed+=Math.min(.1,(now-last)/1000);
  last=now;
 }else if(playing){
  const before=active(),prevCue=cueAt(t),prevUptake=uptakeCue(t),prevReturn=returnCue(t),prevColon=colonCue(t);
  if(last&&!villi.waiting()){
   const delta=(now-last)/1000*(slow?.5:1);
   t=flip?t+Math.min(.1,delta):voice.advance(t,delta);
  }
  last=now;
  if(flip&&t>=66){t=65.99;playing=false}
  if(t===end)playing=false;
  if(before<15&&active()>=15)manual=null;
  if(before!==active()||prevCue!==cueAt(t)||prevUptake!==uptakeCue(t)||prevReturn!==returnCue(t)||prevColon!==colonCue(t)||!playing)labels();
 }
 const elapsedTime=flip?t:timeline.playAt(t),total=flip?end:timeline.duration;
 $('track').max=Math.round(total*100);$('track').value=Math.round(elapsedTime*100);
 $('percent').textContent=time(elapsedTime)+' / '+time(total);
 $('key').hidden=t<31.7||t>43.3||flip||inspection||oil;
 renderFrame(pose(inspection?30:Math.min(t,30)));
 if(!flip&&!inspection&&!oil)voice.draw(elapsedTime,villi.waiting());
 if(villi.waiting())last=0; // Resume at the same cue after a lazy-loaded model is ready.
 if(playing&&!villi.waiting()||inspection&&!held||oil&&hydro&&oilTime<8)request();
}
function update(run=playing){playing=run&&!inspection&&!oil;last=0;labels();voice?.sync(t,playing,flip||inspection||oil,slow?.5:1);request()}
function controls(){
 voice=helio('B',timeline,()=>update(),()=>update(false));
 $('play').disabled=false;
 $('play').onclick=()=>{if(t===end)t=0;else if(flip&&t>=65.99)t=41;update(!playing)};
 $('replay').onclick=()=>{t=flip?41:0;update(true)};
 $('speed').onclick=()=>{slow=!slow;update()};
 $('view').onclick=()=>{if(t>=colonTimes[0]||t>=levels[0]&&!lumenAt(t))villi.toggle();else if(t>=66)manual=!outside();else side=!side;update()};
 function jump(time){bookmark=null;oil=false;inspection=false;manual=null;flip=false;t=time;update(true)}
 $('zoomMucosa').onclick=()=>{
   if(!inspection){enterLab();inspection=true;elapsed=0;held=false;update(false)}
   $('player').closest('.lecture').scrollIntoView({block:'start'});
 };
 $('holdMicro').onclick=()=>{held=!held;update(false)};
 $('returnMicro').onclick=leaveLab;
 $('colonStop').onclick=()=>{villi.reset();jump(colonTimes[0])};
 $('returnStop').onclick=()=>{villi.reset();jump(returnTimes[0])};
 $('uptakeStop').onclick=()=>{villi.reset();jump(uptakeTimes[0])};
 $('villusStop').onclick=()=>{villi.reset();jump(levels[0])};
 $('smallStop').onclick=()=>jump(114);
 $('enterOil').onclick=()=>{
   enterLab();oil=true;hydro=false;update(false);
   $('player').closest('.lecture').scrollIntoView({block:'start'});
 };
 $('divideOil').oninput=()=>update(false);
 $('hydrolyze').onclick=()=>{hydro=!hydro;oilTime=0;update(false)};
 $('leaveOil').onclick=leaveLab;
 $('gastricStop').onclick=()=>jump(66);
 $('oralStop').onclick=()=>jump(0);
 $('swallowStop').onclick=()=>jump(30);
 $('invert').onclick=()=>{
   enterLab();flip=true;t=41;update(true);$('player').closest('.lecture').scrollIntoView({block:'start'});
 };
 $('upright').onclick=leaveLab;
 for(const [id,activeLab] of [['barrier',()=>inspection],['oilExercise',()=>oil],['gravity',()=>flip]]){
  $(id).ontoggle=()=>{if(!$(id).open&&activeLab())leaveLab()};
 }
 $('track').oninput=e=>{
  const pos=Number(e.target.value)/100,target=flip?pos:timeline.sceneAt(pos);
  if((t>=114)!==(target>=114))manual=null;
  t=target;update(false);
 };
 buttons.forEach((el,i)=>el.onclick=()=>{if(t>=levels[0])villi.reset();if(t>=114)manual=null;t=times[i+5*Math.floor(active()/5)];update(true)});
 document.querySelectorAll('[data-en]').forEach(el=>el.dataset.zh=el.textContent);
 $('lang').onclick=()=>{
  en=!en;document.documentElement.lang=tr('zh-Hant','en');$('lang').textContent=tr('EN','中文');
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=tr(el.dataset.zh,el.dataset.en));update();
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(bookmark){held=true;resume=false}update(false)}else request()});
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
 console.error(error);playing=false;voice?.suspend();
 $('notice').hidden=false;$('notice').innerHTML='3D 模型無法載入，請重新整理或<a href="biology_animal_nutrition.html?view=2d">開啟經典版</a>。';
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
 const gastric=gastricStage(swallow.foregut,bite);
 const duo=duodenumStage(rig.parts,swallow.foregut),drawMolecule=molecules($('molecule'));
 let microscopeView,lab;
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
   renderer.setSize(w,h,false);villi.resize();camera.aspect=w/h;camera.updateProjectionMatrix();request();
 }
 renderFrame=a=>{
   if(villi.show(renderer,t))return;
   if(drawing()){drawMolecule(oil?oilTime/8:t,tr,oil);return}
   if(oil){lab??=oilLab(renderer,scene);lab(+$('divideOil').value);return}
   camera.up.set(0,1,0);camera.fov=35;camera.far=1800;
   const clock=inspection?(t>=66&&t<114?t:84):lumenAt(t)?levels[0]:t,prior=Math.min(66,clock);
   const profile=inspection||outside();
   aim(a);rig.move(a,profile,prior);feed(a);saliva(a);
   const esophagus=swallow(prior,profile,flip&&!inspection,camera,carrier);
   const state=duo(clock,profile,camera,gastric(Math.min(clock,114),profile,camera,carrier,esophagus));
   // Isolate the portion that passed the pylorus. The stomach lies
   // directly in front of the pancreas in the frontal view.
   bite.visible=clock<114;
   if(clock>=66)head.visible=false;
   if(state){
    const {p,inside}=state;
    key.target.position.copy(p);key.position.copy(p).add(V(-54,65,49));
    light.position.copy(p).lerp(camera.position,inside?.6:.15);
    light.intensity=inside?48+20*step(clock,68,73)-44*step(clock,88,97):380;
   }else{
   light.intensity=330;
   key.target.position.copy(a.center);key.position.copy(a.center).add(V(-46,83,64));
   light.position.copy(a.center).lerp(camera.position,.57).add(V(-4,8,0));
   }
   if(inspection){
    microscopeView??=microscope(renderer,scene,camera);
    microscopeView(elapsed);return;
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
 $('notice').hidden=true;
 const swap=lessonSwitch('journey',()=>({...bookmark??snapshot(),en}));
 if(swap.en)$('lang').onclick();
 if(Number.isFinite(swap.bookmark?.time)&&swap.bookmark.time>=0&&swap.bookmark.time<=end){
  restore(swap.bookmark,false);return;
 }
 if(window.location.hash==='#bile')t=smallSteps[1];
 if(window.location.hash==='#lining')t=colonTimes[2];
 if(window.location.hash==='#colon')t=colonTimes[0];
 if(window.location.hash==='#transport')t=returnTimes[0];
 if(window.location.hash==='#absorption')t=uptakeTimes[0];
 if(window.location.hash==='#villi')t=levels[1];
 update(false);
}
init().catch(failure);
