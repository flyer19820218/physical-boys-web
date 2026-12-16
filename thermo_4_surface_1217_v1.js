// One opaque sample under the same white lamp for every exposure.
(()=>{
  'use strict';
  const {ice,gold,paper,tau,gradient:G,oval,box,line,path,glow,fitText:txt,wave}=Heat4;
  const canvas=$('radiationCanvas'),c=canvas.getContext('2d'),slider=$('roughness');
  const duration=9, orange='#ffab65';
  // Illustrative broadband reflectances for the smooth coatings, not measured constants.
  const finishes=[
    ['黑色','Black','#242930',.07],['灰色','Grey','#849298',.36],
    ['藍色','Blue','#3389e4',.19],['紅色','Red','#e64b49',.25],
    ['黃色','Yellow','#ffd54c',.54],['白色','White','#f5f4eb',.60],
    ['銀色','Silver','#b8cddc',.65]
  ];
  let sample=2,medium='air',time=0,phase=0;
  const history=[];
  const colour=i=>tr(...finishes[i]);
  const environment=m=>m==='air'?tr('空氣','Air'):tr('真空','Vacuum');
  const percent=n=>(n/10).toFixed(1)+'%';
  const temp=(absorbed,seconds)=>(25+40*absorbed/1000*seconds/duration).toFixed(1)+'°C';
  function energy(){
    // Up to 30% of the first reflection hits another facet once.
    const r=finishes[sample][3],second=.30*slider.valueAsNumber/10;
    const reflected=Math.round(1000*r*(1-second*(1-r)));
    return {reflected,absorbed:1000-reflected};
  }
  const buttons=finishes.map((f,i)=>{
    const b=document.createElement('button');
    b.type='button';b.dataset.finish=f[1].toLowerCase();
    b.style.setProperty('--sample',i===6?'linear-gradient(125deg,#677d96,#fff,#819bad)':f[2]);
    b.onclick=()=>{if(i!==sample){sample=i;newTrial()}};
    $('radSwatches').append(b);
    return b;
  });
  const media=document.querySelectorAll('#surfaceLab [data-medium]');
  media.forEach(b=>b.onclick=()=>{
    if(medium!==b.dataset.medium){medium=b.dataset.medium;newTrial()}
  });
  function log(){
    $('surfaceLog').hidden=!history.length;
    const body=$('trialRows');body.replaceChildren();
    const headings=document.querySelectorAll('#surfaceLog th');
    history.forEach(h=>{
      const row=body.insertRow();
      for(const v of [colour(h.sample),h.rough+'/10',environment(h.medium),percent(h.reflected),
        percent(h.absorbed),temp(h.absorbed,duration)]){
        const cell=row.insertCell();
        cell.dataset.label=headings[cell.cellIndex].textContent;
        cell.textContent=v;
      }
    });
  }
  function refresh(){
    const {reflected,absorbed}=energy();
    $('roughValue').textContent=slider.value+'/10';
    $('radReflect').textContent=percent(reflected);
    $('radAbsorb').textContent=percent(absorbed);
    $('reflectedPart').style.width=percent(reflected);
    $('radSwatches').setAttribute('aria-label',tr('樣板顏色','Sample colour'));
    buttons.forEach((b,i)=>{b.textContent=colour(i);b.setAttribute('aria-pressed',i===sample)});
    media.forEach(b=>{
      const active=b.dataset.medium===medium;
      b.classList.toggle('active',active);b.setAttribute('aria-pressed',active);
    });
    slider.setAttribute('aria-label',tr('表面粗糙度，0 最光滑，10 最粗糙','Roughness, 0 smooth to 10 rough'));
    canvas.setAttribute('aria-label',tr(colour(sample)+'樣板，粗糙度 '+slider.value+'/10，反射 '+percent(reflected)+'，吸收 '+percent(absorbed),
      colour(sample)+' sample, roughness '+slider.value+'/10, reflected '+percent(reflected)+', absorbed '+percent(absorbed)));
    const done=time===duration;
    $('radStart').textContent=radRunning?tr('Ⅱ 暫停照射','Ⅱ Pause'):done?tr('↻ 再照射 9 秒','↻ Repeat for 9 s'):
      time?tr('▶ 繼續照射','▶ Resume'):tr('▶ 照射 9 秒','▶ Expose for 9 s');
    $('radStatus').textContent=radRunning?
      tr('觀察反射光的方向和板溫。改變條件會回到 25°C。','Watch the rays and temperature. Changing a setting resets the sample to 25°C.'):
      done?tr('已記錄末溫。只改一個條件再照一次，比較下方紀錄。','Trial saved. Change one setting, repeat and compare the results below.'):
      time?tr('已暫停。繼續照射可完成這次實驗。','Paused. Resume to finish this trial.'):
      tr('選顏色、拖動粗糙度滑桿，再照射。哪種表面升溫最多？','Choose a colour, adjust roughness and start the lamp. Which surface warms the most?');
    log();draw();
  }
  function stop(){
    Heat4.cancel(radRAF);radRunning=false;radLast=0;refresh();
  }
  function newTrial(){time=phase=0;stop()}
  function run(ts){
    if(!radRunning)return;
    // Slow displays must not lengthen the exposure. Only cap the visual phase
    // advance, so a wave crest never appears to travel backwards between frames.
    const dt=radLast ? Math.max(0,ts-radLast)/1000 : 0;
    time=Math.min(duration,time+dt);
    phase+=Math.min(.15,dt);
    radLast=ts;
    if(time===duration){
      history.unshift({sample,rough:slider.value,medium,...energy()});
      history.length=Math.min(4,history.length);stop();return;
    }
    draw();radRAF=Heat4.frame(run);
  }
  slider.oninput=newTrial;
  $('radStart').onclick=()=>{
    if(radRunning){stop();return}
    if(time===duration)time=phase=0;
    radRunning=true;radLast=performance.now();refresh();radRAF=Heat4.frame(run);
  };
  $('radReset').onclick=()=>{sample=2;slider.value=slider.defaultValue;medium='air';newTrial()};
  $('clearTrials').onclick=()=>{history.length=0;log()};

  function lamp(){
    c.save();c.translate(175,70);c.rotate(Math.atan2(150,265));
    box(c,-112,-17,58,34,9,G(c,0,-17,0,17,'#92b2bb','#48636b','#23393d'),'#acc4c9');
    for(let x=-101;x<-69;x+=9)line(c,x,-11,x,11,'#203e46',4);
    path(c,'M-70 -20 L-5 -35 L-5 35 L-70 20Z',G(c,0,-32,0,32,'#537384','#c5dfdf','#668f9a','#2d4653'),'#b2d3dc');
    oval(c,-5,0,14,35,'#344f54','#cee3e7',3);
    oval(c,-3,0,10,29,radRunning?'#ffffec':'#d7d9c0',gold);
    if(radRunning)glow(c,0,0,65,'#fff396a8');
    c.restore();
  }

  function plate(k,a){
    const tint=finishes[sample][2];
    oval(c,440,290,295,12,'#04100f77');
    // A fixed profile avoids shimmering as roughness or simulation time changes.
    const edge=new Path2D();edge.moveTo(176,220);
    for(let i=1;i<=88;i++){
      edge.lineTo(176+i*6,220+(i%2?1:-1)*k*6*Math.sin(i*1.18)**2);
    }
    edge.lineTo(704,278);edge.arcTo(704,286,696,286,8);
    edge.lineTo(184,286);edge.arcTo(176,286,176,278,8);edge.closePath();
    c.save();c.clip(edge);
    c.fillStyle=tint;c.fillRect(175,210,530,80);
    c.fillStyle=G(c,0,213,0,286,'#ffffff7d','#ffffff0a','#0b172433','#0b172488');
    c.fillRect(175,210,530,80);
    c.globalAlpha=1-.9*k;
    c.fillStyle=G(c,245,220,585,310,'#ffffff00',sample===6?'#ffffffeb':'#ffffff4d','#ffffff00','#ffffff55','#ffffff00');
    c.fillRect(175,210,530,80);
    c.globalAlpha=k;
    for(let j=0;j<460;j++){
      const x=177+j*107%526,y=219+(j*73%67);
      line(c,x,y,x+3,y-1,j%3?'#f3ffff55':'#101d3055',1.6);
    }
    c.globalAlpha=1;
    if(time)glow(c,440,224,100+time*9,'#ff6625'+Math.round(185*a*time/duration).toString(16).padStart(2,'0'));
    line(c,176,278,704,278,'#ffffff44',2);
    c.restore();c.strokeStyle='#bfd9dc';c.lineWidth=2;c.stroke(edge);
    arrow(c,440,220,440,264,'#562919',9);
    arrow(c,440,220,440,264,orange,3+4*a);
    box(c,458,232,146,39,10,'#1c2929e8');
    txt(c,tr('吸收','Absorbed'),531,253,orange,24);
  }

  function draw(){
    const {reflected,absorbed}=energy(),r=reflected/1000,k=slider.valueAsNumber/10;
    $('radTemp').textContent=temp(absorbed,time);
    c.setTransform(2,0,0,2,0,0);
    c.fillStyle=G(c,0,0,0,380,'#0b1f20','#113330','#0b211f');c.fillRect(0,0,880,380);
    if(medium==='air')for(let i=0;i<65;i++){
      const x=15+i*131%850+6*Math.sin(time+i),y=12+i*71%192+6*Math.cos(time+i*4);
      oval(c,x,y,2.8,2.8,'#91cbd34a');
    }
    txt(c,environment(medium),86,169,paper,25);
    txt(c,tr('入射白光','White light'),293,77,gold,25);
    txt(c,tr('反射','Reflected'),793,72,ice,25);
    txt(c,time.toFixed(1)+' / '+duration+' s',792,233,paper,23);
    box(c,725,257,134,11,5,'#43625e');
    if(time)box(c,725,257,134*time/duration,11,5,gold);
    c.save();c.setLineDash([6,7]);line(c,440,24,440,219,'#abc5c78c',2);c.restore();
    lamp();plate(k,1-r);
    c.save();c.globalAlpha=radRunning||time?1:.72;
    line(c,175,70,440,220,'#ffe06629',19);
    wave(c,175,70,440,220,phase,gold,1,6,4);
    // At zero roughness the outgoing path mirrors the incident ray about the normal.
    const angle=Math.atan2(150,265);
    const count=k===0?0:Math.ceil(k*4);
    for(let j=-count;j<=count;j++){
      const u=count?j/count:0;
      const theta=angle+k*u*(u<0 ? .39 : 1.40);
      const length=Math.min(305,192/Math.sin(theta));
      const x=440+length*Math.cos(theta),y=220-length*Math.sin(theta);
      c.save();c.globalAlpha*=(.36+.75*Math.sqrt(r))*(j===0?1:.74)/(1+.3*k);
      line(c,440,220,x,y,'#65deff38',4+10*r);
      wave(c,440,220,x,y,phase,ice,1,3+4*r,(j===0?2.6:1.6)+3*r);
      c.restore();
    }
    c.restore();glow(c,440,220,26,'#ffed9dcb');oval(c,440,220,5,5,'#fff8ce');
    line(c,18,306,862,306,'#75a49b66',2);
    txt(c,tr('粗糙度','Roughness')+' '+slider.value+'/10',102,344,paper,23,192);
    line(c,209,343,703,343,'#507770',9);line(c,209,343,209+494*k,343,ice,9);
    for(let j=0;j<=10;j++)oval(c,209+j*49.4,343,3,3,paper);
    oval(c,209+494*k,343,16,16,gold,'#17302b',3);
    txt(c,k===0?tr('光滑','Smooth'):k===1?tr('粗糙','Rough'):tr('往右更粗','Rougher →'),792,344,ice,23,157);
  }
  window.SurfaceLab={draw,stop,refresh};
  refresh();
})();
