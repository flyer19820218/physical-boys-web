/* 生物技術 · 學生操作／老師講解（2026-12-24，外層加法）
 * 不改任何繪圖：只用頁面原本的分頁與控制鈕狀態（phase／view／running）。
 * 學生操作：一次播一步，播完停住。老師講解：從頭連播到底，可暫停、從頭重播、點分頁或步驟跳著講；不顯示字幕。
 * 計時用畫面自己的 elapsed，所以暫停時數值一起凍住；不另開 requestAnimationFrame。
 */
(()=>{'use strict';
const L=window.LivingBook,unit=L&&L.modules.biotechnology;if(!unit)return;
const $=id=>document.getElementById(id),tabs=unit.tabs;
// 每個分頁、每個子頁的步驟數
const STEPS=[[4,4],[5,4],[5,5,4],[6,4]];
const STUDENT=6,TEACHER=8.5;           // 秒：一步播多久／老師講解停多久
const SEQ=[];STEPS.forEach((views,t)=>views.forEach((n,v)=>{for(let k=0;k<n;k++)SEQ.push([t,v,k]);}));
let teacher=false,paused=false,idx=0,jumping=false;
const tabNow=()=>tabs.indexOf(L.getTab());
const lang=()=>document.documentElement.lang==='en'?1:0;
const tr=(zh,en)=>lang()?en:zh;

function play(s){s.start=s.elapsed||0;s.running=!(teacher&&paused);}
function go(i){
  idx=i;const [t,v,k]=SEQ[i];jumping=true;
  const moved=tabNow()!==t;if(moved)L.setTab(t);
  const s=L.getState();s.view=v;s.phase=k;play(s);L.action('phase',k);jumping=false;paint();
  if(moved||i===0)showStage();
}
const here=()=>{const s=L.getState(),t=tabNow();return SEQ.findIndex(q=>q[0]===t&&q[1]===s.view&&q[2]===s.phase);};

tabs.forEach(tab=>{
  const act=tab.act;
  tab.act=(s,key,value)=>{
    const view=s.view;act(s,key,value);
    if(key==='view'&&view!==value)s.phase=0;
    if(s.phase<0)s.phase=0;
    play(s);
    if(teacher&&!jumping){const i=here();if(i>=0)idx=i;paint();}
  };
  tab.update=s=>{
    if(s.phase<0){s.phase=0;play(s);return true;}
    const age=s.elapsed-(s.start||0);
    if(!teacher){if(age>=STUDENT)s.running=false;return false;}
    paint();
    if(age<TEACHER)return false;
    if(idx+1<SEQ.length){go(idx+1);return false;}
    paused=true;s.running=false;paint();return false;
  };
});

// ── 模式列 ──
const css=document.createElement('style');
css.textContent=`
#modeBar{display:flex;flex-direction:column;align-items:center;gap:10px;margin:0 0 18px}
#modeBar .mode-row{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
#modeBar button{min-height:46px;padding:8px 22px;border-radius:999px;border:2px solid #33cc99;background:transparent;color:#33cc99;font:700 20px "Noto Sans TC",sans-serif;cursor:pointer;touch-action:manipulation}
#modeBar button.active{background:#33cc99;color:#11261f}
#modeBar .mode-hint{font-size:17px;color:#a3b8b0;text-align:center;line-height:1.5}
#teachBar,#controls{scroll-margin-top:68px}
#teachBar{display:none;width:100%;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}
body.mode-teacher #teachBar{display:flex}
#teachBar button{font-size:18px;min-height:44px;padding:6px 18px;border-radius:8px}
#teachBar .teach-track{flex:1 1 180px;min-width:120px;height:10px;border-radius:6px;background:rgba(255,255,255,.14);overflow:hidden}
#teachBar .teach-fill{height:100%;width:0;background:#ffe066}
#teachBar .teach-count{font:700 18px "JetBrains Mono",monospace;color:#ffe066}
/* 連續播放、暫停、重新開始由模式列取代 */
#controls button[data-key="phase"][data-value="-1"],#controls #playButton,#resetButton{display:none}`;
document.head.append(css);
const bar=document.createElement('div');bar.id='modeBar';bar.setAttribute('role','group');
bar.innerHTML='<div class="mode-row"><button type="button" id="mode-student"></button><button type="button" id="mode-teacher"></button></div><div class="mode-hint"></div>';
$('lessonTabs').before(bar);
const tbar=document.createElement('div');tbar.id='teachBar';
tbar.innerHTML='<button type="button" id="teachPlay"></button><button type="button" id="teachRestart"></button><div class="teach-track"><div class="teach-fill"></div></div><span class="teach-count"></span>';
$('controls').before(tbar);

function paint(){
  $('mode-student').textContent=tr('✋ 學生操作','✋ Student');
  $('mode-teacher').textContent=tr('👩‍🏫 老師講解','👩‍🏫 Teacher');
  [['mode-student',!teacher],['mode-teacher',teacher]].forEach(([id,on])=>{$(id).classList.toggle('active',on);$(id).setAttribute('aria-pressed',on?'true':'false');});
  bar.querySelector('.mode-hint').textContent=teacher?tr('從頭連續播放；可以暫停，也可以點分頁或步驟跳著講。','Plays through from the start. Pause, or tap a tab or step to jump.'):tr('點步驟按鈕，一次看一步；播完會停住。','Tap a step to watch it once; it stops at the end.');
  $('teachPlay').textContent=paused?tr('▶ 繼續','▶ Resume'):tr('⏸ 暫停','⏸ Pause');
  $('teachRestart').textContent=tr('↺ 從頭重播','↺ Restart');
  if(!teacher)return;
  const s=L.getState(),age=Math.max(0,Math.min(TEACHER,(s.elapsed||0)-(s.start||0)));
  tbar.querySelector('.teach-fill').style.width=(idx+age/TEACHER)/SEQ.length*100+'%';
  tbar.querySelector('.teach-count').textContent=`${idx+1} / ${SEQ.length}`;
}
// 控制鈕＋整張畫布要同時在一個畫面裡（電視 16:9 也是）：放不下就縮小畫布。量到的視窗高要除以電視模式倍率。
function fitView(){
  const cv=$('lessonCanvas');if($('bench').classList.contains('expanded')){cv.style.maxWidth='';return;}
  const above=cv.getBoundingClientRect().top-(teacher?tbar:$('controls')).getBoundingClientRect().top,z=window.__tvZoom||1;
  const avail=innerHeight/z-above/z-76;
  cv.style.maxWidth=Math.max(520,Math.round(avail*1.6))+'px';cv.style.margin='0 auto';
}
function showStage(){fitView();(teacher?tbar:$('controls')).scrollIntoView({behavior:'smooth',block:'start'});}
addEventListener('resize',()=>setTimeout(fitView,200));
if(typeof ResizeObserver!=='undefined'){const ro=new ResizeObserver(()=>requestAnimationFrame(fitView));ro.observe($('controls'));}
// 所有分頁回到剛進來的樣子
function rewind(){
  jumping=true;
  for(let t=tabs.length-1;t>=0;t--){L.setTab(t);const s=L.getState();s.view=0;s.phase=0;play(s);}
  jumping=false;L.action('phase',0);
}
function enterCover(){const n=$('introScreen');if(n&&!n.hidden)n.hidden=true;}
$('mode-teacher').addEventListener('click',()=>{if(teacher)return;enterCover();teacher=true;paused=false;document.body.classList.add('mode-teacher');go(0);});
$('mode-student').addEventListener('click',()=>{if(!teacher)return;teacher=false;paused=false;document.body.classList.remove('mode-teacher');rewind();paint();});
$('teachPlay').addEventListener('click',()=>{
  const s=L.getState();
  if(paused&&idx===SEQ.length-1&&s.elapsed-s.start>=TEACHER){paused=false;go(0);return;}
  paused=!paused;s.running=!paused;paint();L.draw();
});
$('teachRestart').addEventListener('click',()=>{paused=false;go(0);});
// 換分頁：從那一頁目前的步驟重新播一次
$('lessonTabs').addEventListener('click',()=>{const s=L.getState();if(s.phase<0)s.phase=0;play(s);if(teacher){const i=here();if(i>=0)idx=i;}L.draw();paint();});
document.querySelectorAll('[data-lang]').forEach(b=>b.addEventListener('click',()=>paint()));
paint();fitView();
})();
