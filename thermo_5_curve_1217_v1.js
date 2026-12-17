// Paired heating and cooling curves on the original 0–400 time axis. Its plateau widths are not heat ratios.
(()=>{
  'use strict';
  const H=Heat5,W=Water5,{gold,paper,ice,warm,line,box,oval,glow,fitText:txt}=H;
  const heating=[0,40,100,180,360,400],degrees=[-20,0,0,100,100,120];
  const colors=['#4da6ff','#ffdf00','#58d68d','#ffdf00','#ff5e4d'];
  const captions=[['冰升溫','Ice warms'],['冰熔化','Ice melts'],['水升溫','Water warms'],['水沸騰','Water boils'],['水蒸氣升溫','Vapour warms']];
  const coolingCaptions=[['冰降溫','Ice cools'],['水凝固','Water freezes'],['水降溫','Water cools'],['水蒸氣凝結','Vapour condenses'],['水蒸氣降溫','Vapour cools']];
  const coolSteps=[['水蒸氣降溫','Cool vapour'],['100°C 凝結','Condense at 100°C'],['水降溫','Cool water'],['0°C 凝固','Freeze at 0°C'],['冰降溫','Cool ice']];
  const state=[['固態冰','Ice'],['冰和水','Ice and water'],['液態水','Liquid water'],['水和水蒸氣','Water and vapour'],['水蒸氣','Water vapour']];
  // Sample the same molecular sequence. Keep the separate compression demonstration out of this plot.
  const clocks=[0,8.26,15,26.53,35.3,39.18];
  const durations=[5,8,7,12,5];
  const X=v=>455+v*1.13,Y=temp=>378-1.8*(temp+20);
  const slider=$('heatSlider');
  const cooling=heating.map(v=>400-v).reverse();
  let cool=false,breaks=heating;
  const buttons=[...document.querySelectorAll('#tab3 .step-btn')];
  const heatSteps=buttons.map(b=>[b.dataset.zh,b.dataset.en]);
  const index=j=>cool?4-j:j;
  const tempAt=j=>degrees[cool?5-j:j];

  // Heat leaves through a cold plate. Keep the beaker at the same position in both views.
  function coldPlate(c,t){
    ChemGlass.bench(c,528,960,540);
    const g=H.gradient(c,100,0,480,0,'#22495e','#75b4cb','#24536b','#112f43');
    box(c,103,386,374,78,16,g,'#a6efff');
    oval(c,290,383,187,47,'#40819c','#b0eaff');
    oval(c,290,383,174,41,'#8ef5ff55','#6bdef0');
    for(const x of [212,290,368]){
      glow(c,x,437,40,'#70eeff88');
      arrow(c,x,426,x,455,'#defaff',4);
      oval(c,x,426+(t*25%23),4,4,ice);
    }
    txt(c,tr('放熱','Heat out'),290,493,ice,26);
  }
  // Vapour that rose inside a bubble in the heating model condenses at the surface.
  // Hold it above the liquid until its phase changes, then ease it into the liquid.
  // Keep the same phase-change times, so complementary slider positions agree.
  function condense(f){
    const recent=W.frameAt(f.clock+.3).molecules;
    for(const [k,m] of f.molecules.entries()){
      if(m.st==='bub'){
        m.st='gas';m.y=f.surf-13;m.vx=m.vy=0;
      }else if(m.st==='liq'&&recent[k].st!=='liq'){
        let age=1;
        while(age<9&&W.frameAt(f.clock+age/30).molecules[k].st==='liq')age++;
        m.y=lerp(f.surf-13,m.y,H.ease(age/9));
      }
    }
  }
  function latent(c,phase,counts){
    const fusion=phase===1,L=fusion?80:540;
    // One molecule represents 1/30 of the 1 g sample. Count only this phase change.
    const changed=fusion?counts[cool?0:1]:counts[cool?1:2];
    const frac=changed/W.N, q=Math.round(frac*L);
    const x=cool?580:805, col=cool?ice:warm;
    const title=fusion?(cool?tr('凝固放熱','Freezing'):tr('熔化熱','Heat of fusion')):
                       (cool?tr('凝結放熱','Condensation'):tr('汽化熱','Heat of vaporization'));
    box(c,x-116,187,232,134,13,'#0d292b',col,2);
    txt(c,title,x,209,col,24,224);
    txt(c,'≈ '+L+' cal/g',x,240,paper,25);
    line(c,x-97,263,x+97,263,'#476564',7);
    if(changed)line(c,x-97,263,x-97+194*frac,263,col,7);
    const heat=cool?tr('放出 '+q+' cal',q+' cal out'):tr('吸收 '+q+' cal',q+' cal in');
    txt(c,'1 g · '+heat,x,294,gold,23,220);
    return heat;
  }
  H.register('curve',durations,(c,{n,p,t,teacher})=>{
    const j=n-1,i=index(j),v=lerp(breaks[j],breaks[j+1],p),T=lerp(tempAt(j),tempAt(j+1),p);
    const f=W.frameAt(lerp(clocks[i],clocks[i+1],cool?1-p:p));
    c.save();c.translate(-65,21);c.scale(.91,.91);
    if(cool){
      if(i===3)condense(f);
      for(const m of f.molecules){
        if(m.st==='gas'){m.vx*=-1;m.vy*=-1}
      }
      coldPlate(c,t);
    }
    W.vessel(c,f,{lit:!cool,stand:!cool,track:true});c.restore();
    const counts=['ice','liq','gas'].map(key=>f.molecules.filter(m=>m.st===key||(key==='gas'&&m.st==='bub')).length);
    const names=[tr('冰','Ice'),tr('水','Water'),tr('水蒸氣','Vapour')];
    box(c,9,451,136,69,13,'#092128f2','#67c3c0');
    const lines=counts.map((a,j)=>a?names[j]+" "+a:"").filter(Boolean);
    lines.forEach((s,j)=>txt(c,s,77,485+(j-(lines.length-1)/2)*28,paper,22,130));
    txt(c,tr(...(cool?coolingCaptions:captions)[i]),564,72,colors[i],31,275);
    box(c,732,43,195,58,14,'#112329',colors[i]);
    txt(c,T.toFixed(1)+'°C',830,72,gold,32);
    for(const t of [-20,0,100,120]){
      txt(c,t+'°C',444,Y(t),paper,22,85,'right');
      c.save();c.setLineDash([6,7]);line(c,455,Y(t),921,Y(t),'#b4d7d85c',1.5);c.restore();
    }
    line(c,455,124,455,379,paper,2);arrow(c,455,379,930,379,paper,2);
    for(let k=0;k<5;k++){
      const x=X(breaks[k]),y=Y(tempAt(k)),x1=X(breaks[k+1]),y1=Y(tempAt(k+1));
      line(c,x,y,x1,y1,'#506d74',4);
      if(k<j)line(c,x,y,x1,y1,colors[index(k)],5);
      if(k===j)line(c,x,y,X(v),Y(T),colors[i],6);
    }
    c.save();c.setLineDash([6,5]);line(c,X(v),Y(T),X(v),379,gold,2);c.restore();
    glow(c,X(v),Y(T),23,'#ffe17a99');oval(c,X(v),Y(T),9,9,'#ff634b',paper,2);
    txt(c,cool?tr('冷卻時間（示意）','Cooling time (schematic)'):tr('加熱時間（示意）','Heating time (schematic)'),690,410,paper,22);
    const plateau=i===1||i===3;
    const heat=plateau?latent(c,i,counts):'';
    const sample=lines.join(' · ')+(heat?' ｜ '+heat:'');
    if($('curveSample').textContent!==sample)$('curveSample').textContent=sample;
    if(teacher){
      const msg=cool?(plateau?tr('放熱，狀態改變','Heat out · phase changes'):tr('放熱，溫度下降','Heat out · temperature falls')):
                     (plateau?tr('吸熱，狀態改變','Heat in · phase changes'):tr('吸熱，溫度上升','Heat in · temperature rises'));
      txt(c,msg,680,481,cool?ice:gold,27);
    }else{
      H.slider(c,439,486,472,v/400);
      txt(c,tr('拖動','Drag'),405,486,ice,22);
    }
    const value=Math.round(v);
    slider.value=value;
    const label=tr(...state[counts[0]===W.N?0:counts[1]===W.N?2:counts[2]===W.N?4:i]);
    slider.setAttribute('aria-valuetext',T.toFixed(1)+'°C · '+label+' · '+sample);
    $('curveTempDisplay').textContent=T.toFixed(1)+'°C';
    $('curveStateDisplay').textContent=label;
  });
  const scene=H.scenes.get('curve');
  const reverseDurations=durations.slice().reverse();
  const reverseStarts=reverseDurations.map((d,i)=>scene.total-scene.starts[4-i]-d);
  const forwardStarts=scene.starts;
  function direction(next){
    if(next===cool)return;
    cool=next;
    breaks=cool?cooling:heating;
    scene.steps=cool?reverseDurations:durations;
    scene.starts=cool?reverseStarts:forwardStarts;
    for(const [k,b] of buttons.entries()){
      const [zh,en]=cool?coolSteps[k].map(s=>(k+1)+' '+s):heatSteps[k];
      b.dataset.zh=zh;b.dataset.en=en;b.textContent=tr(zh,en);
    }
    $('curveHeating').setAttribute('aria-pressed',!cool);
    $('curveCooling').setAttribute('aria-pressed',cool);
    H.seek(0);H.focus();
  }
  $('curveHeating').onclick=()=>direction(false);
  $('curveCooling').onclick=()=>direction(true);
  function seek(v){
    // Include both endpoints when dragging a plateau, so its heat meter reads 0 to L.
    const i=breaks.slice(1).findIndex((x,k)=>v<x||(v===x&&(k%2===1||k===4)));
    H.seek(i,scene.steps[i]*(v-breaks[i])/(breaks[i+1]-breaks[i]),false);
  }
  slider.oninput=()=>seek(slider.valueAsNumber);
  // Also let a student trace the graph directly.
  function trace(e){
    const b=scene.canvas.getBoundingClientRect();
    seek(Math.round(clamp(((e.clientX-b.left)*960/b.width-X(0))/1.13,0,400)));
  }
  scene.canvas.onpointerdown=e=>{
    const b=scene.canvas.getBoundingClientRect();
    if(document.body.classList.contains('mode-teacher')||(e.clientX-b.left)/b.width<.45||(e.clientY-b.top)/b.height>.78)return;
    scene.canvas.setPointerCapture(e.pointerId);trace(e);
  };
  scene.canvas.onpointermove=e=>{if(scene.canvas.hasPointerCapture(e.pointerId))trace(e)};
  $('startHeat').onclick=()=>{H.resume();H.focus()};
  $('pauseHeat').onclick=()=>H.pause();
  $('resetHeat').onclick=()=>seek(0);
  scene.controls=({time,playing})=>{
    $('pauseHeat').disabled=!playing;
    slider.setAttribute('aria-label',cool?tr('拖動冷卻曲線','Scrub the cooling curve'):tr('拖動加熱曲線','Scrub the heating curve'));
    $('curveHeating').parentElement.setAttribute('aria-label',tr('加熱或冷卻','Heating or cooling'));
    $('startHeat').textContent=cool?
      (time>=scene.total?tr('↻ 再冷卻一次','↻ Cool again'):!playing&&time?tr('▶ 繼續冷卻','▶ Continue cooling'):tr('▶ 連續冷卻','▶ Cool continuously')):
      time>=scene.total?tr('↻ 再加熱一次','↻ Heat again'):!playing&&time?tr('▶ 繼續加熱','▶ Continue heating'):tr('▶ 連續加熱','▶ Heat continuously');
    $('startHeat').classList.add('primary');
  };
})();
