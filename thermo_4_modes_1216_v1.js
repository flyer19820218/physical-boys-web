// The guided scene and the existing hands-on labs share a single animation frame.
(()=>{
  'use strict';
  const H=Heat4,bar=$('teachBar'),pause=$('teach-pause');
  let waiting=false,reading=false,scene,step=0,time=0,teacher=false,playing=false,last=0,raf=0,labFrame=null;
  const panel=()=>$(activeTab);
  const demo=()=>panel().querySelector('.demonstration');
  function fit(){
    const z=window.__tvZoom||1;
    const buttons=demo().querySelector('.step-row').getBoundingClientRect().height+bar.getBoundingClientRect().height;
    const hook=reading?panel().querySelector('.hook-box').getBoundingClientRect().height/z+22:0;
    const height=Math.max(240,innerHeight/z-buttons/z-120-hook);
    demo().style.setProperty('--stage-max',Math.min(1020,Math.floor(height*16/9))+'px');
  }
  function focus(){reading=false;fit();demo().scrollIntoView({block:'start',behavior:'instant'})}
  function sync(){
    panel().querySelectorAll('.step-btn').forEach((b,i)=>{
      b.classList.toggle('active',i===step);b.setAttribute('aria-pressed',i===step);
    });
    pause.textContent=playing?tr('⏸ 暫停','⏸ Pause'):tr('▶ 繼續','▶ Resume');
    pause.disabled=time>=scene.total;
    scene.canvas.setAttribute('aria-label',currentLang==='en'?scene.canvas.dataset.altEn:scene.canvas.dataset.altZh);
  }
  function render(){
    const {canvas,draw,starts,steps,total}=scene;
    const c=canvas.getContext('2d'),u=time-starts[step];
    c.save();c.setTransform(2,0,0,2,0,0);c.lineJoin='round';c.lineCap='round';
    c.fillStyle=H.gradient(c,0,0,0,540,'#0b211f','#102e2b','#0b201e');c.fillRect(0,0,960,540);
    draw(c,{n:step+1,t:time,u,p:clamp(u/steps[step])});c.restore();
    c.save();c.scale(2,2);AnimBar.draw(c,960,starts,total,Math.min(time,starts[step]+steps[step]-.0001));c.restore();
    $('teach-fill').style.width=time/total*100+'%';
  }
  function schedule(){
    if(!raf&&!document.hidden&&(labFrame||playing))raf=requestAnimationFrame(tick);
  }
  function tick(ts){
    raf=0;if(document.hidden)return;
    if(labFrame){const fn=labFrame;labFrame=null;fn(ts)}
    else if(playing){
      time+=last?Math.min(.1,(ts-last)/1000):0;last=ts;
      const end=scene.starts[step]+scene.steps[step];
      if(time>=end){
        if(teacher&&step+1<scene.steps.length)step++;
        else {time=end;playing=false}
        sync();
      }
      render();
    }
    schedule();
  }
  function go(i){
    waiting=false;killAllSims();step=i;last=0;time=scene.starts[i];playing=true;
    sync();render();schedule();
  }
  H.frame=fn=>{waiting=false;playing=false;labFrame=fn;sync();schedule();return fn};
  H.cancel=fn=>{if(fn===labFrame)labFrame=null};
  H.enter=(scroll=false)=>{
    scene=H.scenes.get(panel().dataset.scene);
    demo().prepend(bar);
    document.querySelectorAll('.tab-btn').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===activeTab));
    reading=!teacher;go(0);fit();
    if(!teacher&&!scroll&&scene.canvas.getBoundingClientRect().bottom>innerHeight){waiting=true;playing=false}
    if(teacher)focus();
    else if(scroll){
      const hook=panel().querySelector('.hook-box');
      hook.scrollIntoView({block:'start',behavior:'instant'});
    }
  };
  H.redraw=()=>{if(scene){sync();render();fit()}};
  // Wait at the first frame while the title and mode controls are in view.
  const viewport=new IntersectionObserver(entries=>{
    for(const item of entries){
      if(item.target!==scene?.canvas||teacher||!reading)continue;
      if(item.intersectionRatio>=.84&&time===0&&!labFrame&&waiting){waiting=false;playing=true;last=0;schedule()}
    }
  },{threshold:[.84]});
  document.querySelectorAll('.v5-cv').forEach(el=>viewport.observe(el));
  function mode(on){
    teacher=on;document.body.classList.toggle('mode-teacher',on);
    for(const id of ['mode-student','mode-teacher']){
      const active=(id==='mode-teacher')===on;
      $(id).classList.toggle('active',active);$(id).setAttribute('aria-pressed',active);
    }
    if(!on){
      document.querySelector('[data-material="copper"]').click();
      startConvection('reset');
      document.querySelector('[data-device="ac"]').click();
      document.querySelector('[data-position="high"]').click();
      document.querySelector('[data-medium="air"]').click();$('radReset').click();
      solved.clear();selectedClue=0;$('detectiveScore').textContent='0 / 3';
      document.querySelectorAll('.flask-part.open').forEach(b=>b.click());
      drawDetective();updateDetectiveText();
    }
    H.enter(true);
  }
  $('mode-student').onclick=()=>mode(false);
  $('mode-teacher').onclick=()=>mode(true);
  $('teach-replay').onclick=()=>{go(0);focus()};
  pause.onclick=()=>{killAllSims();playing=!playing;last=0;sync();schedule()};
  document.querySelectorAll('.step-btn').forEach(b=>b.onclick=()=>{go(+b.dataset.step-1);focus()});
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(raf);raf=last=condLast=convLast=roomLast=radLast=0;schedule();
  });
  addEventListener('resize',fit);
})();
