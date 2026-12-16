// Vacuum flask cutaway. The air in the neck is separate from the annular gap.
(()=>{
  'use strict';
  const {ice,warm,gold,paper,mint,tau,gradient:G,oval,box,line,path,fitText:txt,ease,wave}=Heat4;
  Heat4.register('flask',[5,5,6,6],(c,{t,n})=>{
    const cap=ease((t-5)/2.6),air=1-ease((t-10)/4),silver=ease((t-16)/2.3);
    const steel=G(c,74,0,425,0,'#607582','#cadddf','#506976','#e2ebe7','#728897');
    oval(c,254,502,190,17,'#07171688');
    // Exterior, gap and liner share one neck.
    path(c,'M147 137H363V167Q434 186 434 235V444Q434 500 377 500H133Q76 500 76 444V235Q76 186 147 167Z',steel,'#c6dce0',3);
    path(c,'M160 147H350V178Q417 195 417 236V444Q417 484 377 484H133Q93 484 93 444V236Q93 195 160 178Z','#10252c','#45626d');
    for(const dir of [-1,1]){
      for(let i=0;i<28;i++){
        if(i/28>=air)continue;
        const a=i/28*tau+t*1.15;
        oval(c,255+dir*(136+12*Math.cos(a)),338+106*Math.sin(a),3.7,3.7,ice);
      }
    }
    for(let i=0;i<21*air;i++)oval(c,125+i*13,473+3*Math.sin(i+t),3,3,ice);
    const inner='M176 135V186Q143 201 143 231V429Q143 462 172 462H338Q367 462 367 429V231Q367 201 334 186V135';
    path(c,inner,'#17373a','#998f85',10);
    c.save();c.globalAlpha=silver;path(c,'M93 440 V235 Q93 201 152 181 M417 440 V235 Q417 201 358 181',null,'#e1f7ff',4);
    path(c,inner,null,steel,11);path(c,inner,null,'#fff',3);c.restore();
    path(c,'M151 246V428Q151 454 174 454H336Q359 454 359 428V246Z',G(c,0,246,0,454,'#eb8b38','#bc551b','#95401d'));
    oval(c,255,246,104,12,'#ffc45a','#ffda89');
    txt(c,tr('熱湯','Hot soup'),255,351,paper,26);
    box(c,137,127,236,18,5,steel);
    box(c,176,125,158,23,1,'#17373a');
    // Upward moving warm air stops at the closed mouth.
    if(cap<1){
      c.save();c.globalAlpha=1-cap;
      for(let j=-1;j<=1;j++){
        const x=255+j*44;
        for(let k=0;k<5;k++){
          const f=(k/5+t*.45+.18*j)%1;
          oval(c,x+6*Math.sin(f*8+j),225-175*f,4,4,'#ffd89c');
        }
        arrow(c,x,202,x,74,warm,3);
      }c.restore();
    }
    if(cap>0){
      c.save();c.globalAlpha=cap;c.translate(0,-45*(1-cap));
      box(c,178,115,154,56,7,G(c,178,0,332,0,'#94552c','#eeb870','#ad6a37'),'#ffdb9e');
      for(let j=0;j<20;j++)line(c,184+j*7,134+j*29%31,187+j*7,134+j*29%31,'#6c392b95',2);
      box(c,130,76,250,52,12,G(c,130,0,380,0,'#26575b','#4e9692','#214f56'),'#b9e1d6');
      for(let j=0;j<21;j++)line(c,145+11*j,87,145+11*j,115,'#b5e1d54a');
      c.restore();
    }
    // Three routes highlighted separately. Reflected waves stay in the gap.
    for(const d of [-1,1]){
      if(air>0){
        c.save();c.globalAlpha=air;
        for(let i=0;i<3;i++)arrow(c,255+115*d,279+i*27,255+158*d,279+i*27,ice,3);
        c.restore();
      }
      for(let i=0;i<2;i++){
        const y=382+i*42;
        if(silver<1){
          c.save();c.globalAlpha=1-silver;
          wave(c,255+114*d,y,255+161*d,y,t,gold,1,5);c.restore();
        }
        if(silver>0){
          c.save();c.globalAlpha=silver;
          wave(c,255+116*d,y-12,255+161*d,y,t,gold,1,3);
          wave(c,255+161*d,y,255+116*d,y+12,t,gold,1,3);c.restore();
        }
      }
    }
    const rows=[
      [128,378,warm,tr('瓶口','Mouth'),cap===1?tr('瓶塞減少空氣流動','Stopper limits airflow'):tr('暖空氣流出','Warm air escapes')],
      [270,392,ice,tr('夾層','Gap'),air===0?tr('真空減少傳導與對流','Less conduction and convection'):tr('空氣可傳導、對流','Air conducts and circulates')],
      [407,414,gold,tr('瓶壁','Walls'),silver===1?tr('銀亮表面減少輻射散熱','Silver lining reduces radiative loss'):tr('輻射能穿過夾層','Radiation crosses the gap')]
    ];
    rows.forEach(([y,x,col,title,desc],i)=>{
      const done=[cap===1,air===0,silver===1][i];
      const selected=n===i+2;
      line(c,x,y,512,y,col,2);oval(c,x,y,5,5,col);
      box(c,513,y-52,428,106,13,selected?'#234744':'#112b29',selected?col:'#45645d',selected?3:1);
      txt(c,title,533,y-20,col,26,310,'left');
      txt(c,desc,533,y+20,paper,23,388,'left');
      if(done)txt(c,'✓',908,y-21,mint,29);
    });
  });
})();
