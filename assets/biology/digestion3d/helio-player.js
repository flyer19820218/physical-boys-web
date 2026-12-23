import {captions} from './helio-captions.js';
export function voiceTime(seconds){
 const tenths=Math.round(seconds*10);
 return Math.floor(tenths/600)+':'+((tenths%600)/10).toFixed(1).padStart(4,'0');
}
export function helio(page,clock,refresh,stop){
 const btn=document.getElementById('voice'),sub=document.getElementById('subtitle');
 const media=new Audio(),rows=captions[page];
 media.preload='metadata';
 let on=true,active=false,wait=false,failed=false,token=0,desired=0,started=false;
 function show(t){
  const ms=Math.round(t*1000);
  const row=rows.find(([a,b])=>a<=ms&&ms<b);
  const next=failed?'音檔暫時無法播放，請重新整理。':row?.[2]||'';
  if(next!==sub.textContent)sub.textContent=next;
 }
 function suspend(){
  ++token;started=false;media.pause();
 }
 function fail(){
  if(failed)return;
  failed=true;on=false;suspend();stop();show(desired);
 }
 function start(){
  if(started||wait||!active||failed)return;
  started=true;const id=++token;
  media.play().catch(e=>{
   if(id!==token||e.name==='AbortError')return;
   if(e.name==='NotAllowedError'){suspend();stop();return}
   fail();
  });
 }
 function sync(scene,run,lab=false,rate=1){
  desired=clock.playAt(scene);
  btn.hidden=lab;btn.disabled=false;
  btn.setAttribute('aria-pressed',String(on));
  btn.textContent=on?'旁白開':'旁白關';
  sub.hidden=lab||(!on&&!failed);
  document.getElementById('player').classList.toggle('voiced',!sub.hidden);
  active=on&&run&&!lab;wait=false;
  if(!active)suspend();
  if(lab)return;
  if(on){
   if(!media.readyState||Math.abs(media.currentTime-desired)>.025)media.currentTime=desired;
   if(media.playbackRate!==rate)media.playbackRate=rate;
   if(active)start();
  }
  show(desired);
 }
 function advance(scene,delta){
  if(!active)return clock.advance(scene,delta);
  if(media.ended)return clock.sceneAt(clock.duration);
  if(wait||media.seeking||!media.readyState)return scene;
  return clock.sceneAt(media.currentTime);
 }
 function draw(seconds,loading=false){
  if(!sub.hidden)show(seconds);
  if(loading!==wait){
    wait=loading;
    if(wait)suspend();else start();
  }
  if(seconds>=clock.duration&&active){active=false;suspend()}
 }
 btn.onclick=()=>{if(failed){failed=false;media.load()}on=!on;refresh()};
 media.onloadedmetadata=()=>{if(desired>0)media.currentTime=desired};
 media.onerror=fail;
 media.onpause=()=>{if(active&&started&&!wait&&media.paused&&!media.ended)stop()};
 document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()});
 window.addEventListener('pagehide',suspend);
 media.src=new URL('../../../audio/biology_digest/mp3/'+page+'.mp3',import.meta.url).href;
 return {advance,sync,draw,suspend};
}
