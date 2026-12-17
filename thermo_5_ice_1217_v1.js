// The density curve represents the direction of change, not numerical density data.
(()=>{
  'use strict';
  const H=Heat5,W=Water5,{ice,mint,paper,warm,gold,box,line,path,oval,ease,fitText:txt,gradient:G}=H;
  function density(c,T){
    const x=t=>498+39*t, y=t=>166+(t-4)**2*4.85;
    txt(c,tr('同質量液態水的體積','Liquid volume at fixed mass'),694,86,paper,26,456);
    txt(c,tr('較大','Larger'),498,125,ice,22);
    line(c,488,146,488,379,'#99c4bd',2);line(c,488,379,913,379,'#99c4bd',2);
    for(let i=0;i<=10;i+=2){
      line(c,x(i),379,x(i),388,paper,2);
      txt(c,i+'°C',x(i),409,i===4?gold:paper,22);
    }
    // Vertical axis points up. The bottom of the U is at 4°C.
    const Y=t=>510-y(t);
    for(let i=1;i<=100;i++)line(c,x((i-1)/10),Y((i-1)/10),x(i/10),Y(i/10),i<=40?ice:warm,5);
    c.save();c.setLineDash([6,7]);line(c,x(T),Y(T),x(T),378,gold,3);c.restore();
    oval(c,x(T),Y(T),10,10,gold,'#0e2824',3);
    box(c,x(T)-48,Y(T)-64,96,42,12,'#152e29',gold);
    txt(c,T.toFixed(1)+'°C',x(T),Y(T)-42,gold,23);
  }
  function sample(c,t,score){
    const f=W.frameAt(t);
    c.save();c.translate(-57,12);W.vessel(c,f);c.restore();
    if(score){
      const v=W.VOID;
      oval(c,v.x-57,v.y+12,11,11,'#ffe06633',gold,2);
      line(c,v.x-57,v.y,v.x-57,224,gold,2);
      txt(c,tr('空隙','Gap'),v.x-57,204,gold,24);
    }
  }
  function floating(c,p,t){
    const y=364+27*(1-ease(p*1.6))+Math.sin(10*p)*8*ease(p*2)*(1-p);
    const Y=301;
    box(c,447,106,480,318,24,G(c,0,106,0,424,'#285160','#1f505f','#113648'),'#548499');
    c.save();c.beginPath();c.roundRect(447,106,480,318,24);c.clip();
    c.fillStyle=G(c,0,Y,0,424,'#3190aa','#1f5065');c.fillRect(446,Y,490,135);
    c.save();c.translate(685,y-74);
    path(c,'M-85 0L-51 -20L87 -20L56 0Z','#e1fcff','#fff');
    path(c,'M56 0L87 -20V76L56 96Z','#62abcc','#cafaff');
    path(c,'M-85 0H56V96H-85Z',G(c,0,0,32,94,'#a6e4fa','#76c4e7','#a8eff5'),'#ebffff');
    path(c,'M-76 6L-35 6L-79 64Z M33 42L47 34V81H1Z','#ffffff65');
    c.restore();
    c.fillStyle='#155c8177';c.fillRect(447,Y,480,135);
    for(let x=449;x<926;x+=3)line(c,x,Y+2*Math.sin(x/20+t),x+3,Y+2*Math.sin((x+3)/20+t),ice,3);
    c.restore();
    txt(c,tr('冰的密度較小','Ice is less dense'),686,154,paper,27);
    txt(c,tr('液態水','Liquid water'),550,386,ice,24);
  }
  H.register('ice',[6,5,8,6],(c,{n,t,p})=>{
    const T=n===1?10-6*ease(p):4-4*ease(p);
    if(n<3){
      sample(c,17+t*.7,false);density(c,T);
      txt(c,tr('液態水','Liquid water'),220,106,ice,29);
      txt(c,n===1?tr('冷卻，體積縮小','Cooling · volume decreases'):tr('繼續冷卻，體積反而增大','Further cooling · volume increases'),480,482,gold,29);
    }else{
      sample(c,n===3?17-10*p:7-5*p,n===4||p>.91);
      if(n===3){
        const f=W.frameAt(17-10*p);
        txt(c,tr('水分子總數','Total molecules'),693,100,paper,26);
        txt(c,String(W.N),693,158,gold,42);
        const count=f.molecules.filter(m=>m.st==='ice').length;
        box(c,483,215,420,40,10,'#3283b5');
        if(count)box(c,483,215,420*count/W.N,40,10,'#bcf1ff');
        txt(c,tr('冰晶','Ice')+'  '+count,562,298,ice,26);
        txt(c,tr('液態水','Water')+'  '+(W.N-count),815,298,paper,26);
        txt(c,tr('凝固時放熱','Heat leaves during freezing'),693,383,warm,25);
      }else floating(c,p,t);
      txt(c,n===3?tr('結冰時，分子逐漸排列成晶格','Freezing builds an open lattice'):tr('同樣多的水分子，結冰後占的空間更大','The same molecules occupy more space as ice'),480,482,gold,28);
    }
  });
  let solid=false,transition=null;
  const slider=$('tempSlider');
  H.drawLab=()=>{
    const c=$('iceCanvas').getContext('2d'),T=slider.valueAsNumber;
    c.setTransform(2,0,0,2,0,0);c.fillStyle='#0b2220';c.fillRect(0,0,960,540);c.lineCap='round';
    sample(c,transition??(solid?2:17+T*.68),solid&&transition===null);
    if(solid)floating(c,transition===null?1:clamp((14-transition)/12),0);else density(c,T);
    const state=transition!==null?(solid?tr('冷卻結冰','Freezing'):tr('吸熱熔化','Melting')):solid?tr('固態冰','Ice'):tr('液態水','Liquid water');
    txt(c,state,225,102,ice,26);
    slider.hidden=solid||transition!==null;
    if(transition!==null)txt(c,tr('觀察水分子之間的空隙','Watch the space between molecules'),480,487,gold,25);
    else if(!solid){
      txt(c,tr('液態水溫','Water temp.'),109,487,paper,24);
      H.slider(c,214,487,637,T/10);
      txt(c,T.toFixed(1)+'°C',901,487,gold,23);
    }else txt(c,tr('切回液態水，再改變溫度','Switch to liquid water to adjust temperature'),480,487,gold,25);
    $('tempValue').textContent=solid?'0°C':T.toFixed(1)+'°C';
    $('volState').textContent=solid?tr('結冰膨脹','Expands'):T===4?tr('最小','Minimum'):tr('比 4°C 大','Above 4°C volume');
    $('densityState').textContent=solid?tr('比水小','Below water'):T===4?tr('最大','Maximum'):tr('比 4°C 小','Below 4°C density');
    if(transition!==null){
      for(const id of ['tempValue','volState','densityState'])$(id).textContent='…';
    }
    $('iceText').textContent=solid?tr('冰晶保留了較大的空隙。圖中是 0°C 的冰。','The ice lattice has open spaces. Ice is shown at 0°C.'):
      tr('曲線只表示體積變化的趨勢。試著從 10°C 一路降到 0°C，找出轉折點。','This curve shows the trend only. Cool the water from 10°C to 0°C to find the turning point.');
    slider.setAttribute('aria-label',tr('液態水的溫度','Water temperature'));
    $('iceCanvas').setAttribute('aria-label',state+' '+$('tempValue').textContent+' · '+$('densityState').textContent);
    for(const id of ['liquid','solid']){
      const active=solid===(id==='solid');$(id).classList.toggle('active',active);$(id).setAttribute('aria-pressed',active);
    }
  };
  H.resetLab=()=>{solid=false;transition=null;slider.value=4;H.drawLab()};
  H.scenes.get('ice').reset=()=>{transition=null;H.drawLab()};
  function select(freeze){
    if(solid===freeze)return;
    const from=transition??(solid?2:17+slider.valueAsNumber*.68);
    solid=freeze;
    const to=solid?2:17+slider.valueAsNumber*.68;
    let elapsed=0;
    H.animateLab(dt=>{
      elapsed+=dt;
      transition=elapsed>=2.8?null:lerp(from,to,ease(elapsed/2.8));
      H.drawLab();return transition!==null;
    });
  }
  slider.oninput=()=>{H.animateLab(null);transition=null;H.drawLab()};
  $('liquid').onclick=()=>select(false);
  $('solid').onclick=()=>select(true);
})();
