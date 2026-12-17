// Original 0–400 illustrative heating curve. Its plateau widths are not heat ratios.
(()=>{
  'use strict';
  const H=Heat5,W=Water5,{gold,paper,mint,ice,warm,line,box,oval,glow,fitText:txt}=H;
  const breaks=[0,40,100,180,360,400],degrees=[-20,0,0,100,100,120];
  const colors=['#4da6ff','#ffdf00','#58d68d','#ffdf00','#ff5e4d'];
  const captions=[['冰升溫','Ice warms'],['冰熔化','Ice melts'],['水升溫','Water warms'],['水沸騰','Water boils'],['水蒸氣升溫','Vapour warms']];
  const state=[['固態冰','Ice'],['冰和水','Ice and water'],['液態水','Liquid water'],['水和水蒸氣','Water and vapour'],['水蒸氣','Water vapour']];
  // Sample the same molecular sequence. Keep the separate compression demonstration out of this plot.
  const clocks=[0,8.26,15,26.53,35.3,39.18];
  const durations=[5,8,7,12,5];
  const X=v=>455+v*1.13,Y=temp=>378-1.8*(temp+20);
  const slider=$('heatSlider');
  H.register('curve',durations,(c,{n,p,teacher,playing})=>{
    const i=n-1,v=lerp(breaks[i],breaks[i+1],p),T=lerp(degrees[i],degrees[i+1],p);
    const f=W.frameAt(lerp(clocks[i],clocks[i+1],p));
    c.save();c.translate(-65,21);c.scale(.91,.91);
    W.vessel(c,f,{lit:true,stand:true,track:true});c.restore();
    const counts=['ice','liq','gas'].map(key=>f.molecules.filter(m=>m.st===key||(key==='gas'&&m.st==='bub')).length);
    const names=[tr('冰','Ice'),tr('水','Water'),tr('水蒸氣','Vapour')];
    box(c,9,451,136,69,13,'#092128f2','#67c3c0');
    const lines=counts.map((a,j)=>a?names[j]+" "+a:"").filter(Boolean);
    lines.forEach((s,j)=>txt(c,s,77,485+(j-(lines.length-1)/2)*28,paper,22,130));
    txt(c,tr(...captions[i]),564,72,colors[i],31,275);
    box(c,732,43,195,58,14,'#112329',colors[i]);
    txt(c,T.toFixed(1)+'°C',830,72,gold,32);
    for(const t of [-20,0,100,120]){
      txt(c,t+'°C',444,Y(t),paper,22,85,'right');
      c.save();c.setLineDash([6,7]);line(c,455,Y(t),921,Y(t),'#b4d7d85c',1.5);c.restore();
    }
    line(c,455,124,455,379,paper,2);arrow(c,455,379,930,379,paper,2);
    for(let j=0;j<5;j++){
      const x=X(breaks[j]),y=Y(degrees[j]),x1=X(breaks[j+1]),y1=Y(degrees[j+1]);
      line(c,x,y,x1,y1,'#506d74',4);
      if(j<i)line(c,x,y,x1,y1,colors[j],5);
      if(j===i)line(c,x,y,X(v),Y(T),colors[j],6);
    }
    c.save();c.setLineDash([6,5]);line(c,X(v),Y(T),X(v),379,gold,2);c.restore();
    glow(c,X(v),Y(T),23,'#ffe17a99');oval(c,X(v),Y(T),9,9,'#ff634b',paper,2);
    txt(c,tr('加熱時間（示意）','Heating time (schematic)'),690,410,paper,22);
    if(i===1||i===3){
      const y=i===1?229:279;
      box(c,620,y-26,279,54,12,'#353a21',gold,2);
      txt(c,i===1?tr('熔化熱  80 cal/g','Fusion  80 cal/g'):tr('汽化熱  540 cal/g','Vaporization  540 cal/g'),759,y,gold,24,263);
    }
    if(teacher)txt(c,i===1||i===3?tr('吸熱，狀態改變','Heat in · phase changes'):tr('吸熱，溫度上升','Heat in · temperature rises'),680,481,gold,27);
    else {
      H.slider(c,439,486,472,v/400);
      txt(c,tr('拖動','Drag'),405,486,ice,22);
    }
    const value=Math.round(v);
    slider.value=value;
    const label=tr(...state[counts[0]===W.N?0:counts[1]===W.N?2:counts[2]===W.N?4:i]);
    slider.setAttribute('aria-valuetext',T.toFixed(1)+'°C · '+label);
    $('curveTempDisplay').textContent=T.toFixed(1)+'°C';
    $('curveStateDisplay').textContent=label;
  });
  const scene=H.scenes.get('curve');
  function seek(v){
    const i=breaks.slice(1).findIndex(x=>v<=x);
    H.seek(i,durations[i]*(v-breaks[i])/(breaks[i+1]-breaks[i]),false);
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
    $('startHeat').textContent=time>=scene.total?tr('↻ 再加熱一次','↻ Heat again'):!playing&&time?tr('▶ 繼續加熱','▶ Continue heating'):tr('▶ 連續加熱','▶ Heat continuously');
    $('startHeat').classList.add('primary');
  };
})();
