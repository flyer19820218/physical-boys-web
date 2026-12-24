import {helio,voiceTime as time} from './helio-player.js';
import {narrationClock} from './narration-clock.js?v=helio1';
import {overviewTimes} from './helio-times.js?v=helio1';
import {lessonSwitch} from './lesson-switch.js?v=5b1';
import {journey} from './journey.js?v=fat1';
import {areas,liquids} from './paths.js?v=joint1';
const $=id=>document.getElementById(id),buttons=id=>[...$(id).querySelectorAll('button')];
const s={step:0,t:0,food:false,fluid:false,juice:0,en:false,playing:false,area:0,side:false};
const tr=(zh,en)=>s.en?en:zh,press=(el,v)=>el.setAttribute('aria-pressed',String(v));
const facts=[
 ['從口腔找到肛門，試著分辨哪些器官連成一條管道。點圖上的名稱可以放大。','Find the tube from mouth to anus. Tap a label for a closer look.'],
 ['牙齒、舌頭和咽位於消化道入口。轉到側面看舌根後方的咽。','Look from the side to find the pharynx behind the tongue.'],
 ['食道從咽向下延伸，穿過橫膈，經賁門接到胃。','The esophagus leads from the pharynx through the diaphragm to the stomach.'],
 ['從賁門進入胃，再經幽門進入十二指腸。肝臟並不在這條路上。','Contents enter the stomach at the cardia and exit through the pylorus. The liver is off this path.'],
 ['十二指腸是小腸的第一段。來自胃的食糜在這裡與膽汁、胰液混合。','The duodenum is the first part of the small intestine. Chyme mixes here with bile and pancreatic juice.'],
 ['隔著半透明腸壁看食糜轉彎。暫停後轉到側面，找出它在哪一圈。','Watch chyme turn inside the bowel. Pause and rotate to locate the same fold.'],
 ['餘下的內容物進入大腸，依序通過升結腸、橫結腸、降結腸和乙狀結腸。','The remaining contents follow the ascending, transverse, descending and sigmoid colon.'],
 ['直腸暫存糞便，最後經肛管從肛門排出。分界為示意。','The rectum stores stool before it passes through the anal canal and anus. Boundaries are approximate.'],
 ['肝臟製造膽汁，膽囊儲存、濃縮膽汁。胰臟分泌胰液。食物會進入這些器官嗎？','The liver makes bile. The gallbladder stores and concentrates it. The pancreas makes pancreatic juice. Does food enter these organs?'],
 ['食道與胃相接處稱為賁門。可以進入食道試片，從管內看這個開口。','The esophagus joins the stomach at the cardia. See the opening in the two-view demo.'],
 ['胃出口的幽門連到十二指腸，食糜由此分批離開胃。','Chyme leaves the stomach in portions through the pylorus.'],
 ['迴腸末端接到大腸起始處。闌尾連在盲腸上，並非通往結腸的必經之路。','The ileum joins the large intestine. The appendix branches from the cecum.']
];
const fluidFacts=[
 ['膽囊壁收縮，總膽管末端的括約肌放鬆。打開「食物」，找找膽汁在哪裡遇到食糜。','The gallbladder contracts and the sphincter at the bile duct outlet relaxes. Turn on food to see where it meets chyme.'],
 ['胰臟分泌胰液，經胰管送入十二指腸。食糜留在消化道內。','Pancreatic juice travels along the pancreatic duct to the duodenum. Chyme stays in the digestive tract.'],
 ['以一側腮腺為例，唾液經導管流入口腔，和食物混合。','Follow one parotid duct. Saliva flows into the mouth and mixes with food.']
];
let voice,timeline,tour,lab=false,clock=0,view,raf=0,last=0,check=false,previous='';
const duration=()=>[3.5,view.seconds,5,6][s.step];
function section(){
 if(s.fluid)return view.sections[s.juice===2?0:3];
 return view.sections.find(x=>s.t<x.end)||view.sections.at(-1);
}
function request(){if(view&&!raf)raf=requestAnimationFrame(tick)}
function update(){
 const active=section(),id=s.step===1&&s.playing?active.id:s.area;
 const topic=s.step===1&&!s.area?active.id:id;
 const title=s.fluid?liquids[s.juice]:areas[topic];
 $('heading').textContent=s.fluid?tr(...title)+' → '+tr(...areas[s.juice===2?1:4]):!topic?tr('食物會走哪條路？','Where will food go?'):tr(...title);
 $('detail').textContent=tr(...(s.fluid?fluidFacts[s.juice]:facts[topic]));
 $('hint').textContent=(tr('學生動手做','Explore'))+(s.food?'　● '+tr(...areas[active.id]):'');
 $('play').textContent=s.playing?tr('Ⅱ 暫停','Ⅱ Pause'):s.t>=duration()&&s.step<3?tr('下一步 →','Next →'):tr('▶ 播放','▶ Play');
 buttons('steps').forEach((el,i)=>press(el,i===s.step));
 buttons('focus').forEach((el,i)=>press(el,i+1===s.area));
 buttons('choices').forEach((el,i)=>press(el,i===s.juice));
 for(const k of ['food','fluid','side'])press($(k),s[k]);
 press($('front'),!s.side);
 $('choices').hidden=!s.fluid;$('choices').style.setProperty('--juice','#'+liquids[s.juice][2].toString(16));
}
function tick(now){
 raf=0;
 if(!lab){
   if(s.playing){
     clock=voice.advance(clock,last?(now-last)/1000:0);
     last=now;
     if(clock>=tour.duration)s.playing=false;
   }
   tour.show(clock,s.en,view);
   $('followBite').hidden=clock<tour.duration;
   $('play').textContent=s.playing?tr('Ⅱ 暫停','Ⅱ Pause'):clock>=tour.duration?tr('↺ 從頭播放','↺ Restart'):tr('▶ 播放','▶ Play');
   const elapsed=timeline.playAt(clock);voice.draw(elapsed);
   $('track').max=Math.round(timeline.duration*100);$('track').value=Math.round(100*elapsed);
   $('percent').textContent=time(elapsed)+' / '+time(timeline.duration);
   if(s.playing)request();
   return;
 }
 if(s.playing){
  if(last)s.t=Math.min(duration(),s.t+Math.min(.1,(now-last)/1000));
  last=now;
  if(s.t>=duration()){
   pause();
  }
 }
 const active=section();
 if(s.playing&&s.step===1&&s.area){
   if((({9:3,10:4,11:6})[s.area]||s.area)!==active.id)focus(active.id,s.area===1?false:s.side);
   else if(s.area>8&&s.t>active.start+active.duration*.1)focus(active.id);
  }
 const key=[active.id,s.playing,s.t>=duration()].join('/');
 if(previous!==key){update();previous=key}
 $('track').max=10000;$('track').value=Math.round(10000*s.t/duration());$('percent').textContent=Math.round(100*s.t/duration())+'%';
 view.draw(s,active);
 if(s.playing)request();
}
function sync(){previous='';voice?.sync(clock,s.playing,lab);request()}
function pause(){s.playing=false;last=0;sync()}
function focus(id,side=s.side){s.area=id;s.side=side;view.frame(id,side);sync()}
function step(i,play=false){
 pause();s.step=i;s.t=0;s.food=i===1;s.fluid=i===3;s.playing=play;
 if(i===3)s.juice=0;
 focus([0,1,8,4][i],i===1);
}
function jump(id){
 pause();
 if(id===8){step(2);return}
 if(s.fluid&&id===(s.juice===2?1:4)){focus(id,id===1);return}
 const region=({9:3,10:4,11:6})[id]||id;
 const seg=view.sections.find(x=>x.id===region);
 s.step=1;s.food=true;s.fluid=false;s.t=seg.start+seg.duration*({1:0,2:.26,3:.33,4:.33,5:.31,6:.12,7:.43,9:.01,10:.966,11:.018}[id]||0);
 focus(id,id===1);
}
function choose(i,both){
 pause();s.step=3;s.t=0;s.fluid=true;s.food=both;s.juice=i;
 focus(i===2?1:4,i===2);s.playing=true;
}
function quiz(){
 const selected=buttons('quiz').slice(0,3).map(el=>el.getAttribute('aria-pressed')==='true');
 const correct=selected.join()==='true,false,true';
 $('result').textContent=!check?'':correct?tr('答對了！食物通過胃和十二指腸，肝臟送來的是膽汁。','Correct. Food passes through the stomach and duodenum. The liver supplies bile.'):tr('看胃裡的食糜流向哪裡，再找找膽汁是從哪個器官流出來的。','Where does chyme go after the stomach? Where does bile come from?');
}
function init(){
 $('status').hidden=true;$('play').disabled=false;
 for(const [i,a] of areas.entries()){
  if(!i)continue;
  const b=document.createElement('button');b.textContent=a[0];b.dataset.en=a[1];b.onclick=()=>jump(i);$('focus').append(b);
 }
 $('pins').onclick=e=>{const {area,pin}=e.target.dataset;
  if(pin==='11')choose(2,s.food);
  else if(pin==='20'||pin==='21')choose(pin==='20'?0:1,s.food);
  else if(area)jump(+area)};
 buttons('steps').forEach((el,i)=>el.onclick=()=>step(i,true));
 buttons('choices').forEach((el,i)=>el.onclick=()=>choose(i,s.food));
 $('food').onclick=()=>{if(!s.fluid&&s.step!==1){step(1,true);return}s.food=!s.food;if(s.fluid&&s.food&&s.t>=duration())choose(s.juice,true);else sync()};
 $('fluid').onclick=()=>{if(!s.fluid)choose(s.juice,s.food);else{s.fluid=false;pause();if(s.food)jump(s.juice===2?1:4);else step(2)}};
 $('meet').onclick=()=>choose(s.juice===2?0:s.juice,true);
 const go=i=>{clock=tour.starts[i];s.playing=true;last=0;sync()};
 buttons('chapters').forEach((el,i)=>el.onclick=()=>go(i));
 const resume=()=>{ $('lab').open=false };
 $('lab').ontoggle=()=>{
   lab=$('lab').open;pause();$('oddiKey').hidden=true;$('micro').hidden=true;
   if(lab){
     $('labPlayer').append($('player'));step(0);
     $('replay').textContent=tr('↺ 重播','↺ Replay');
     $('lab').scrollIntoView({block:'start'});
   }else{
     $('homePlayer').after($('player'));tour.reset();last=0;
     $('replay').textContent=tr('↺ 重播本站','↺ Replay stop');
     $('player').closest('.lecture').scrollIntoView({block:'start'});sync();
   }
 };
 $('return').onclick=resume;
 $('play').onclick=()=>{
   if(s.playing)return pause();
   if(!lab){if(clock>=tour.duration)clock=0;s.playing=true;last=0;sync();return}
   if(s.t>=duration())return s.step===3?choose(s.juice,s.food):step(s.step+1,true);
   if(s.step===1)s.food=true;
   s.playing=true;sync();
 };
 $('replay').onclick=()=>{if(!lab)return go(tour.station(clock));s.t=0;last=0;if(s.step===1){s.food=true;focus(1,true)}s.playing=true;sync()};
 $('track').oninput=e=>{
  pause();if(!lab){clock=timeline.sceneAt(Number(e.target.value)/100);sync();return}s.t=duration()*Number(e.target.value)/10000;
  if(s.step===1){s.food=true;if(s.area&&section().id!==s.area)focus(section().id)}
 };
 $('overview').onclick=()=>focus(0,false);$('front').onclick=()=>focus(s.area,false);$('side').onclick=()=>focus(s.area,true);
 $('plus').onclick=()=>view.zoom(1.35);$('minus').onclick=()=>view.zoom(1/1.35);
 buttons('quiz').slice(0,3).forEach(el=>{press(el,false);el.onclick=()=>{press(el,el.getAttribute('aria-pressed')!=='true');check=false;quiz()}});
 $('answer').onclick=()=>{check=true;quiz();choose(0,true)};
 document.querySelectorAll('[data-en]').forEach(el=>el.dataset.zh=el.textContent);
 $('lang').onclick=()=>{
  s.en=!s.en;document.documentElement.lang=tr('zh-Hant','en');$('lang').textContent=tr('EN','中文');
  document.querySelectorAll('[data-en]').forEach(el=>el.textContent=tr(el.dataset.zh,el.dataset.en));quiz();sync();
   if(lab)$('replay').textContent=tr('↺ 重播','↺ Replay');
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 $('model').addEventListener('webglcontextlost',()=>{pause();failure()});
 tour=journey();
 timeline=narrationClock(overviewTimes,tour.duration);
 voice=helio('A',timeline,sync,pause);
 const {bookmark,en}=lessonSwitch('tour',()=>({en:s.en,time:clock}));
 if(en)$('lang').onclick();
 const returning=Number.isFinite(bookmark?.time)&&bookmark.time>=0&&bookmark.time<=tour.duration;
 if(returning)clock=bookmark.time;
 s.playing=false;sync();
}
function failure(){
 $('status').hidden=false;$('status').innerHTML='無法載入 3D 模型。<a href="biology_animal_nutrition.html?view=2d">使用經典版 2D</a>';
}
try {const {create}=await import('./scene.js?v=joint1');view=await create(request);init()}
catch(error){console.error(error);failure()}
