// Bind lab controls to the shared electrolyte tour engine without changing it.
function connectLabTour(lab,chapters,stepTitles,defaults){
 const byId=id=>document.getElementById(id);
 const teacher=()=>document.body.classList.contains('mode-teacher');
 const current=()=> 'tab'+lab.index();
 let jump=0;
 function mark(k,n){
  byId('tab'+(k+1)).querySelectorAll('.lab-steps button').forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(i===n));
   if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');
  });
 }
 function frameStage(k,view){
  const tab=byId('tab'+(k+1)),target=view?document.querySelector(view):tab.querySelector('.stage');
  const mode=byId('modeBar').getBoundingClientRect(),row=tab.querySelector('.lab-steps').getBoundingClientRect();
  const y=(teacher()?mode.height:Math.max(70,document.querySelector('.language-switch').getBoundingClientRect().bottom+6))+row.height;
  const rect=target.getBoundingClientRect(),top=Math.max(y+5,(innerHeight-rect.height)/2);
  window.scrollBy({top:rect.top-top,behavior:'instant'});
 }
 function install(k,list){
  const tab=byId('tab'+(k+1)),row=document.createElement('div');
  row.className='lab-steps';row.style.setProperty('--count',list.length);
  tab.querySelector('.stage').before(row);
  list.forEach(([zh,en,wait,act,until,view],i)=>{
   const b=document.createElement('button'),titles=stepTitles[k][i];
   b.type='button';b.className='step-btn';
   b.dataset.zh=(i+1)+' '+titles[0];b.dataset.en=(i+1)+' '+titles[1];
   b.textContent=b.dataset[window.currentLang||'zh'];
   b.onclick=()=>{
    if(teacher()){jump=i;byId('teach-replay').click();return}
    const before=lab.capture?.();
    lab.reset(k+1);mark(k,i);act();lab.afterStep?.(k+1,i,before);
    frameStage(k,view);
   };
   row.append(b);
  });
  mark(k,defaults[k]);
  function custom(e){
   if(!teacher()&&e.isTrusted&&!e.target.closest('.lab-steps')&&e.target.closest('.controls,.stage,#mixQuestion'))mark(k,-1);
  }
  tab.addEventListener('input',custom);tab.addEventListener('click',custom);
 }
 function position(first,count){
  document.querySelector('.teach-track').style.setProperty('--start',100*first/count+'%');
  byId('teach-pause').disabled=false;
 }
 const tabs={};
 chapters.forEach((list,k)=>{
  const id='tab'+(k+1);
  tabs[id]={reset(){
   const start=jump;jump=0;
   lab.reset(k+1);position(start,list.length);
   tabs[id].steps=list.slice(start).map(([zh,en,wait,act,until,view],i)=>({
    zh,en,wait,until,
    act(){mark(k,start+i);act();frameStage(k,view)}
   }));
  }};
 });
 window.EL_TOUR={tabFn:'onLabChange',current,tabs,hold:/^neverHoldLabFrames$/,resetAll:()=>{lab.reset(0);defaults.forEach((i,k)=>mark(k,i))}};
 window.onLabChange=()=>{};
 const pause=()=>{if(teacher()&&!lab.paused()&&!byId('teach-pause').disabled)byId('teach-pause').click()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 ['input','click','keydown'].forEach(name=>document.addEventListener(name,e=>{
  if(e.isTrusted&&!e.target.closest('.lab-steps')&&e.target.closest('.tab-content input,.tab-content button,.tab-content summary'))pause();
 },true));
 document.addEventListener('DOMContentLoaded',()=>{
  chapters.forEach((list,k)=>install(k,list));
  const bar=byId('modeBar');
  new ResizeObserver(()=>document.documentElement.style.setProperty('--tour-height',bar.offsetHeight+'px')).observe(bar);
  const fill=byId('teach-fill'),track=fill.parentNode,rest=document.createElement('div');
  rest.className='teach-progress';track.append(rest);rest.append(fill);
  new MutationObserver(()=>{byId('teach-pause').disabled=fill.style.width==='100%'}).observe(fill,{attributes:true,attributeFilter:['style']});
  const hint=document.querySelector('.mode-hint');
  hint.dataset.zh='學生操作可點選步驟或自行做實驗。老師講解會連續示範，可跳步、暫停或重播。';
  hint.dataset.en='Explore on your own or start a guided tour of this tab. Jump to a step, pause or replay.';
  hint.textContent=hint.dataset[window.currentLang];
  byId('modeBar').addEventListener('click',e=>{
   if(e.target.closest('#mode-student')&&!teacher())document.querySelector('.tabs').scrollIntoView({block:'start'});
  });
 });
}
(()=>{
'use strict';
const lab=window.heatLab;
connectLabTour(lab,[
 [
  ['日出前沙灘最冷。','Sand is coolest before sunrise.',3,()=>lab.setHour(5)],
  ['正午比較溫差。','Compare temperatures at noon.',3,()=>lab.setHour(12)],
  ['沙灘先到最高溫。','Sand reaches its peak first.',3,()=>lab.setHour(14)],
  ['海水再到最高溫。','The sea peaks later.',3,()=>lab.setHour(16)],
  ['入夜後比較降溫。','Compare nighttime cooling.',3,()=>lab.setHour(23)]
 ],
 [
  ['預測砂子先升溫。','Predict that sand warms fastest.',3,()=>lab.sample(0)],
  ['同時加熱八秒。','Heat all samples for eight seconds.',8,()=>lab.sample(0,true),lab.done],
  ['比較三條線。','Compare the three slopes.',4,()=>lab.sample(8)]
 ],
 [
  ['以水為基準。','Use water as the reference.',3,()=>lab.factor(0,100,10)],
  ['只改用砂子。','Change only the material to sand.',3,()=>lab.factor(2,100,10)],
  ['把砂的質量加倍。','Double the mass of sand.',3,()=>lab.factor(2,200,10)],
  ['再把升溫幅度加倍。','Double the temperature rise too.',3,()=>lab.factor(2,200,20)]
 ],
 [
  ['質量相同時比較比熱。','Compare equal masses.',3,()=>lab.capacity(100,100,true)],
  ['增加 A 的質量，兩條線重合。','Increase the mass of A to match slopes.',3,()=>lab.capacity(400,100,true)],
  ['減少 B 的質量，兩條線反轉。','Reduce B’s mass to reverse the order.',4,()=>lab.capacity(400,50,true)],
  ['取相同吸熱量比較升溫。','Read both rises for equal heat input.',4,()=>lab.capacity(400,50,true,1000)]
 ],
 [
  ['先看完全隔熱。','Start with zero loss.',3,()=>lab.mix(0)],
  ['保溫杯散熱 200 卡。','The insulated cup loses 200 cal.',3,()=>lab.mix(200)],
  ['一般杯散熱 2200 卡。','The open cup loses 2,200 cal.',3,()=>lab.mix(2200)],
  ['增加散熱量，比較末溫。','Increase heat loss and compare final temperatures.',4,()=>lab.mix(4500)]
 ]
],[
 [["清晨最低溫", "Dawn low"], ["正午比溫差", "Noon gap"], ["沙灘最熱", "Sand peak"], ["海水最熱", "Sea peak"], ["夜間降溫", "Night cooling"]],
 [["預測升溫", "Predict the rise"], ["加熱 8 秒", "Heat for 8 s"], ["比較三條線", "Compare curves"]],
 [["以水為基準", "Start with water"], ["換成砂子", "Switch to sand"], ["質量加倍", "Double mass"], ["升溫也加倍", "Double rise too"]],
 [["等質量比較", "Equal masses"], ["兩線重合", "Match slopes"], ["快慢反轉", "Reverse order"], ["同熱量讀圖", "Read at equal heat"]],
 [["理想隔熱", "No heat loss"], ["保溫杯", "Thermos"], ["一般杯", "Open cup"], ["加大散熱", "Raise heat loss"]]
],[1,-1,0,-1,2]);
})();
