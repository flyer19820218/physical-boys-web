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
const flow=(p,contact,run=false)=>()=>lab.flow(p,contact,run);
const eq=(m,run)=>()=>lab.equilibrium(m,run);
connectLabTour(lab,[
 [
  ['兩杯水起初相差 60°C。','The initial gap is 60°C.',2,flow(0,true)],
  ['讓兩杯水接觸。','Start heat transfer.',2.6,flow(0,true,true),()=>lab.halfway()],
  ['分開兩杯，讀值停住。','Separate the cups and check both readings.',3,flow(.5,false)],
  ['恢復接觸，直到同溫。','Bring them together again until the temperatures match.',4.5,flow(.5,true,true),lab.done]
 ],
 [
  ['試管裡有 1 g 的水。','The test tube holds 1 g of water.',2.5,()=>lab.cal(0)],
  ['給水 1 cal 的熱量。','Supply 1 cal.',2.3,()=>lab.cal(0,true),lab.done],
  ['溫度由 20°C 上升至 21°C。','The temperature rises from 20°C to 21°C.',3,()=>lab.cal(1)]
 ],
 [
  ['記錄 100 g 水升高 20°C。','Record a 20°C rise for 100 g.',3,()=>lab.area(100,20)],
  ['水量加倍，面積加倍。','Double the mass and the area doubles.',3,()=>lab.area(200,20)],
  ['升溫幅度也加倍，面積成為四倍。','Double the rise as well for four times the heat.',4,()=>lab.area(200,40)]
 ],
 [
  ['等量的水混合。','Mix equal masses.',6,eq(100,true),lab.done],
  ['熱水增加到 200 g。','Increase the hot water to 200 g.',6,eq(200,true),lab.done],
  ['比較平衡溫度。','Compare the equilibrium temperatures.',6,eq(50,true),lab.done]
 ],
 [
  ['三杯先各取 100 g。','Try equal masses first.',3,()=>lab.mix(100,100)],
  ['減少熱水量。','Reduce the hot water masses.',3,()=>lab.mix(30,60)],
  ['比較吸放熱，達到 50°C。','Balance the heat to obtain 50°C.',4,()=>lab.mix(30,40)],
  ['讀出混合後實測的末溫。','Read the measured final temperature.',5,()=>lab.loss(false),null,'#lossQuestion'],
  ['比較放熱與吸熱，差額傳給環境。','Compare heat released and gained to find the loss.',6,()=>lab.loss(true),null,'#lossSteps']
 ]
],[
 [["比較初溫", "Check starts"], ["接觸傳熱", "Transfer heat"], ["分開兩杯", "Separate cups"], ["恢復接觸", "Rejoin cups"]],
 [["量取 1 g 水", "Measure 1 g"], ["送入 1 卡", "Supply 1 cal"], ["讀取末溫", "Read final temperature"]],
 [["記錄起點", "Record baseline"], ["水量加倍", "Double mass"], ["升溫也加倍", "Double the rise too"]],
 [["等量混合", "Equal masses"], ["熱水加倍", "Twice as much hot"], ["熱水減半", "Half as much hot"]],
 [["三杯等量", "Equal masses"], ["減少熱水", "Less hot water"], ["調到 50°C", "Reach 50°C"], ["讀散熱例題", "Read loss problem"], ["算散失熱量", "Find heat loss"]]
],[0,0,-1,-1,-1]);
})();
