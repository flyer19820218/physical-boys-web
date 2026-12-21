import {areas,liquids} from './paths.js';
const $=id=>document.getElementById(id),buttons=id=>[...$(id).querySelectorAll('button')];
const s={step:0,t:0,food:false,fluid:false,juice:0,en:false,teacher:false,playing:false,area:0,side:false};
const tr=(zh,en)=>s.en?en:zh,press=(el,v)=>el.setAttribute('aria-pressed',String(v));
const facts=[
 ['從口腔找到肛門，試著分辨哪些器官連成一條管道。點圖上的名稱可以放大。','Find the tube from mouth to anus. Tap a label for a closer look.'],
 ['牙齒、舌頭和咽位於消化道入口。轉到側面看舌根後方的咽。','Look from the side to find the pharynx behind the tongue.'],
 ['食道從咽向下延伸，穿過橫膈，經賁門接到胃。','The esophagus leads from the pharynx through the diaphragm to the stomach.'],
 ['從賁門進入胃，再經幽門進入十二指腸。肝臟並不在這條路上。','Contents enter the stomach at the cardia and exit through the pylorus. The liver is off this path.'],
 ['十二指腸是小腸的第一段。來自胃的食糜在這裡與膽汁、胰液混合。','The duodenum is the first part of the small intestine. Chyme mixes here with bile and pancreatic juice.'],
 ['金色短線沿空腸、迴腸前進。慢慢拖曳進度，從側面看相鄰的腸圈。','A short gold trail follows the jejunum and ileum. Scrub slowly and inspect the folds from the side.'],
 ['餘下的內容物進入大腸，依序通過升結腸、橫結腸、降結腸和乙狀結腸。','The remaining contents follow the ascending, transverse, descending and sigmoid colon.'],
 ['直腸暫存糞便，最後經肛管從肛門排出。分界為示意。','The rectum stores stool before it passes through the anal canal and anus. Boundaries are approximate.'],
 ['肝臟製造膽汁，膽囊儲存、濃縮膽汁。胰臟分泌胰液。食物會進入這些器官嗎？','The liver makes bile. The gallbladder stores and concentrates it. The pancreas makes pancreatic juice. Does food enter these organs?'],
 ['食道與胃相接處稱為賁門。可以進入食道試片，從管內看這個開口。','The esophagus joins the stomach at the cardia. See the opening in the two-view demo.'],
 ['胃出口的幽門連到十二指腸，食糜由此分批離開胃。','Chyme leaves the stomach in portions through the pylorus.'],
 ['迴腸末端接到大腸起始處。闌尾連在盲腸上，並非通往結腸的必經之路。','The ileum joins the large intestine. The appendix branches from the cecum.']
];
const fluidFacts=[
 ['這裡追蹤膽囊排出的膽汁。疊上金色路線，比較膽汁和食糜從哪裡進入十二指腸。','Trace bile from the gallbladder. Add the gold path to compare where bile and chyme enter the duodenum.'],
 ['胰臟分泌胰液，經胰管送入十二指腸。食糜留在消化道內。','Pancreatic juice travels along the pancreatic duct to the duodenum. Chyme stays in the digestive tract.'],
 ['以一側腮腺為例，唾液經導管流入口腔，和食物混合。','Follow one parotid duct. Saliva flows into the mouth and mixes with food.']
];
let view,raf=0,last=0,check=false,previous='';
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
 $('hint').textContent=(s.teacher?tr('老師講解 · 連續播放','Guided · continuous'):tr('學生操作 · 單步播放','Explore · one step'))+(s.food?'　● '+tr(...areas[active.id]):'');
 $('play').textContent=s.playing?tr('Ⅱ 暫停','Ⅱ Pause'):s.t>=duration()&&s.step<3?tr('下一步 →','Next →'):tr('▶ 播放','▶ Play');
 buttons('steps').forEach((el,i)=>press(el,i===s.step));
 buttons('focus').forEach((el,i)=>press(el,i+1===s.area));
 buttons('choices').forEach((el,i)=>press(el,i===s.juice));
 for(const k of ['teacher','food','fluid','side'])press($(k),s[k]);
 press($('student'),!s.teacher);press($('front'),!s.side);
 $('choices').hidden=!s.fluid;$('choices').style.setProperty('--juice','#'+liquids[s.juice][2].toString(16));
}
function tick(now){
 raf=0;
 if(s.playing){
  if(last)s.t=Math.min(duration(),s.t+Math.min(.1,(now-last)/1000));
  last=now;
  if(s.t>=duration()){
   if(s.teacher&&s.step<3){step(s.step+1,true);return}
   pause();
  }
 }
 const active=section();
 if(s.playing&&s.step===1&&s.area&&(({9:3,10:4,11:6})[s.area]||s.area)!==active.id)focus(active.id);
 const key=[active.id,s.playing,s.t>=duration()].join('/');
 if(previous!==key){update();previous=key}
 $('track').value=Math.round(10000*s.t/duration());$('percent').textContent=Math.round(100*s.t/duration())+'%';
 view.draw(s,active);
 if(s.playing)request();
}
function sync(){previous='';request()}
function pause(){s.playing=false;last=0;sync()}
function focus(id,side=s.side){s.area=id;s.side=side;view.frame(id,side);sync()}
function step(i,play=false){
 pause();s.step=i;s.t=0;s.food=i===1;s.fluid=i===3;s.playing=play;
 if(i===3)s.juice=0;
 focus([0,0,8,4][i],false);
}
function jump(id){
 pause();
 if(id===8){step(2);return}
 if(s.fluid&&id===(s.juice===2?1:4)){focus(id,id===1);return}
 const region=({9:3,10:4,11:6})[id]||id;
 const seg=view.sections.find(x=>x.id===region);
 s.step=1;s.food=true;s.fluid=false;s.t=seg.start;
 focus(id,id===1);
}
function choose(i,both){
 pause();s.step=3;s.t=0;s.fluid=true;s.food=both;s.juice=i;
 focus(i===2?1:4,i===2);s.playing=true;
}
function quiz(){
 const selected=buttons('quiz').slice(0,3).map(el=>el.getAttribute('aria-pressed')==='true');
 const correct=selected.join()==='true,false,true';
 $('result').textContent=!check?'':correct?tr('答對了！食物通過胃和十二指腸，肝臟送來的是膽汁。','Correct. Food passes through the stomach and duodenum. The liver supplies bile.'):tr('再看看金線從胃的出口通到哪裡，綠線又從哪裡來。','Check the gold path leaving the stomach and the origin of the green path.');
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
 $('food').onclick=()=>{if(!s.fluid&&s.step!==1){step(1,true);return}s.food=!s.food;sync()};
 $('fluid').onclick=()=>{if(!s.fluid)choose(s.juice,s.food);else{s.fluid=false;pause();if(s.food)jump(s.juice===2?1:4);else step(2)}};
 $('meet').onclick=()=>choose(s.juice===2?0:s.juice,true);
 $('student').onclick=()=>{s.teacher=false;pause()};
 $('teacher').onclick=()=>{s.teacher=true;step(0,true)};
 $('play').onclick=()=>{
   if(s.playing)return pause();
   if(s.t>=duration())return step((s.step+1)%4,true);
   if(s.step===1)s.food=true;
   s.playing=true;sync();
 };
 $('replay').onclick=()=>{s.t=0;last=0;if(s.step===1){s.food=true;focus(0)}s.playing=true;sync()};
 $('track').oninput=e=>{
  pause();s.t=duration()*Number(e.target.value)/10000;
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
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 $('model').addEventListener('webglcontextlost',()=>{pause();failure()});
 step(0);
}
function failure(){
 $('status').hidden=false;$('status').innerHTML='無法載入 3D 模型。<a href="biology_animal_nutrition.html?view=2d">使用經典版 2D</a>';
}
try {const {create}=await import('./scene.js?v=1c3');view=await create(request);init()}
catch(error){console.error(error);failure()}
