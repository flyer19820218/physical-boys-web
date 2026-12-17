// One clock for guided steps and student experiments. Scene time can also be set by touch.
(()=>{
  'use strict';
  const H=Heat5,bar=$('teachBar'),pause=$('teach-pause');
  let teacher=false,scene,step=0,time=0,playing=false,reading=false,last=null,raf=0;
  let panel=document.querySelector('.tab-content.active');
  const demo=()=>panel.querySelector('.demonstration');
  function fit(){
    const z=window.__tvZoom||1;
    const controls=demo().querySelector('.step-row').getBoundingClientRect().height+bar.getBoundingClientRect().height;
    const hook=reading?panel.querySelector('.hook-box').getBoundingClientRect().height/z+22:0;
    const buttons=demo().querySelector('.controls');
    const dials=demo().querySelector('.dials,.status');
    const lab=buttons&&!teacher&&!reading?(buttons.getBoundingClientRect().height+dials.getBoundingClientRect().height)/z+28:0;
    const h=Math.max(230,innerHeight/z-controls/z-122-hook-lab);
    demo().style.setProperty('--stage-max',Math.min(1020,Math.floor(h*16/9))+'px');
  }
  function focus(){reading=false;fit();demo().scrollIntoView({block:'start',behavior:'instant'})}
  function sync(){
    panel.querySelectorAll('.step-btn').forEach((b,i)=>{
      b.classList.toggle('active',step===i);b.setAttribute('aria-pressed',i===step);
    });
    pause.textContent=playing?tr('Ⅱ 暫停','Ⅱ Pause'):tr('▶ 繼續','▶ Resume');
    pause.disabled=time>=scene.total;
    scene.canvas.setAttribute('aria-label',currentLang==='en'?scene.canvas.dataset.altEn:scene.canvas.dataset.altZh);
    scene.controls?.({step,time,playing,teacher});
  }
  function render(){
    const {canvas,draw,starts,steps,total}=scene;
    const c=canvas.getContext('2d'),u=clamp(time-starts[step],0,steps[step]);
    c.save();c.setTransform(2,0,0,2,0,0);c.lineJoin='round';c.lineCap='round';
    c.fillStyle=H.gradient(c,0,0,0,540,'#0c2322','#102e2b','#0b201e');c.fillRect(0,0,960,540);
    draw(c,{n:step+1,t:time,u,p:u/steps[step],teacher,playing});c.restore();
    c.save();c.scale(2,2);AnimBar.draw(c,960,starts,total,Math.min(time,starts[step]+steps[step]-.0001));c.restore();
    $('teach-fill').style.width=time/total*100+'%';
  }
  let continuous=false,labMotion=null;
  function schedule(){
    if(!raf&&!document.hidden&&(playing||labMotion))raf=requestAnimationFrame(tick);
  }
  function tick(ts){
    raf=0;if(document.hidden)return;
    if(labMotion){
      const dt=last===null?0:Math.max(0,(ts-last)/1000);last=ts;
      if(!labMotion(dt))labMotion=null;
      schedule();return;
    }
    if(!playing)return;
    time+=last===null?0:Math.max(0,(ts-last)/1000);last=ts;
    while(time>=scene.starts[step]+scene.steps[step]){
      if((teacher||continuous)&&step+1<scene.steps.length)step++;
      else {time=scene.starts[step]+scene.steps[step];playing=false;sync();break}
      sync();
    }
    render();schedule();
  }
  function seek(i,offset=0,run=true,all=false){
    if(labMotion){labMotion=null;H.scenes.get('ice').reset()}
    step=i;time=scene.starts[i]+offset;last=null;playing=run;continuous=all;
    sync();render();schedule();
  }
  function enter(scroll){
    scene=H.scenes.get(panel.dataset.scene);
    demo().prepend(bar);
    document.querySelectorAll('.tab-btn').forEach(b=>{
      const active=b.dataset.tab===panel.id;
      b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);
    });
    reading=!teacher;scene.reset?.();seek(0);fit();
    if(teacher)focus();
    else if(scroll)panel.querySelector('.hook-box').scrollIntoView({block:'start',behavior:'instant'});
    else if(scene.canvas.getBoundingClientRect().bottom>innerHeight){playing=false;sync()}
  }
  const observer=new IntersectionObserver(entries=>{
    for(const item of entries)if(item.target===scene?.canvas&&reading&&!teacher&&time===0&&item.intersectionRatio>.8){
      playing=true;sync();schedule();
    }
  },{threshold:[.81]});
  document.querySelectorAll('.v5-cv').forEach(el=>observer.observe(el));
  H.animateLab=fn=>{playing=false;last=null;labMotion=fn;sync();schedule()};
  H.seek=seek;H.focus=focus;H.render=render;
  H.pause=()=>{playing=false;last=null;sync();render()};
  H.resume=()=>{if(time>=scene.total)seek(0,0,true,true);else{playing=continuous=true;last=null;sync();schedule()}};
  document.querySelectorAll('.tab-btn').forEach(b=>b.onclick=()=>{
    panel.classList.remove('active');panel=$(b.dataset.tab);panel.classList.add('active');enter(true);
  });
  function mode(on){
    teacher=on;document.body.classList.toggle('mode-teacher',on);
    for(const id of ['mode-student','mode-teacher']){
      const active=(id==='mode-teacher')===on;
      $(id).classList.toggle('active',active);$(id).setAttribute('aria-pressed',active);
    }
    if(!teacher)H.resetLab();
    enter(true);
  }
  $('mode-student').onclick=()=>mode(false);
  $('mode-teacher').onclick=()=>mode(true);
  $('teach-replay').onclick=()=>{scene.reset?.();seek(0);focus()};
  pause.onclick=()=>{playing=!playing;last=null;sync();schedule()};
  document.querySelectorAll('.step-btn').forEach(b=>b.onclick=()=>{
    const i=Number(b.dataset.step)-1;scene.select?.(i);seek(i);focus();
  });
  document.addEventListener('visibilitychange',()=>{
    cancelAnimationFrame(raf);raf=0;last=null;schedule();
  });
  addEventListener('resize',()=>{if(scene)fit()});
  function setLang(lang){
    currentLang=lang;
    document.documentElement.lang=lang==='en'?'en':'zh-Hant';
    document.querySelectorAll('[data-zh][data-en]').forEach(el=>{el.textContent=el.dataset[lang]});
    for(const b of document.querySelectorAll('.lang-pill'))b.classList.toggle('active',b.dataset.lang===lang);
    $('heatSlider').setAttribute('aria-label',tr('拖動加熱曲線','Scrub the heating curve'));
    $('modeBar').setAttribute('aria-label',tr('使用模式','Mode'));
    document.querySelector('.tabs').setAttribute('aria-label',tr('熱對物質的影響','How heat affects matter'));
    H.drawLab();if(scene){sync();render();fit()}
  }
  for(const b of document.querySelectorAll('.lang-pill'))b.onclick=()=>setLang(b.dataset.lang);
  const cover=$('introScreen');
  function open(){
    if(cover.classList.contains('hide'))return;
    cover.classList.add('hide');cover.tabIndex=-1;cover.setAttribute('aria-hidden','true');enter(false);
  }
  cover.onclick=open;cover.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();open()}};
  setLang('zh');
})();
