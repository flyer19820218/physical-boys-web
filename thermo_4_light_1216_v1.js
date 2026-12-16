// Ray lengths and amplitudes are schematic. No material carriers are drawn in space.
(()=>{
  'use strict';
  const {ice,warm,gold,paper,tau,gradient:G,oval,box,line,path,glow,fitText:txt,ease,wave}=Heat4;
  function space(c,t){
    c.fillStyle=G(c,0,33,900,520,'#152639','#0c1b2b','#122935');c.fillRect(0,32,960,508);
    for(let i=0;i<100;i++)oval(c,(i*317)%960,40+(i*159)%491,i%3*.6+.5,1.2,'#c0dbed88');
    glow(c,113,276,260,'#ffb026c0');
    const sun=c.createRadialGradient(103,265,60,114,276,132);
    sun.addColorStop(0,'#fff7b2');sun.addColorStop(.76,'#ffb530');sun.addColorStop(1,'#fa7224');
    oval(c,114,276,130,130,sun,'#ffe399',4);
    for(let i=0;i<32;i++){
      const a=i*tau/32+t*.05;
      c.beginPath();c.arc(114+121*Math.cos(a),276+121*Math.sin(a),14+5*Math.sin(t+i),0,tau);
      c.strokeStyle='#ffbd4e99';c.lineWidth=3;c.stroke();
    }
    txt(c,tr('太陽','Sun'),116,277,'#7b3b16',31);
    glow(c,799,274,151,'#3dbeea91');
    oval(c,799,274,96,96,'#287cbe','#94e7fe',4);
    c.save();c.clip();c.translate(799,274);
    path(c,'M-93 -40L-60 -77L-26 -60L12 -68L53 -54L42 -26L19 -11L-2 -16L-18 14L-39 0L-57 -29L-79 -19Z M15 45L57 31L75 64L43 79L21 68Z M-86 -5L-57 14L-61 52L-73 59Z','#76bd8d');
    path(c,'M-76 -59Q-25 -28 44 -33 M-49 27Q15 12 61 28 M-64 61L-7 69',null,'#f1f9f8aa',7);
    c.fillStyle=G(c,-96,0,78,0,'#fff9a93b','#062b4933','#071623ea');c.fillRect(-96,-96,192,192);c.restore();
    txt(c,tr('地球','Earth'),798,410,ice,28);
    txt(c,tr('近乎真空的太空','Nearly empty space'),474,99,paper,28);
    for(let j=-1;j<=1;j++){
      const r=clamp(t/3.7);
      wave(c,247,276+j*43,703+17*Math.abs(j),276+j*49,t,gold,r,8,4);
      if(r===1)glow(c,708+13*Math.abs(j),276+j*49,30,'#fff483ac');
    }
    txt(c,tr('電磁波','Electromagnetic waves'),475,416,gold,26);
  }
  Heat4.register('light',[5,5,5,6],(c,{n,t,u})=>{
    if(n===1){space(c,t);return}
    const air=1-ease((t-10)/3.8),exposure=clamp((t-6)/15);
    txt(c,air===1?tr('空氣','Air'):air>0?tr('抽氣中','Removing air'):tr('真空','Vacuum'),479,72,ice,29);
    box(c,42,110,876,338,32,'#153333','#89b8c2',4);
    box(c,51,119,858,320,25,null,'#ffffff2e');
    for(let i=0;i<62;i++){
      if(i/62>=air)continue;
      const x=197+i*143%413+7*Math.sin(i+t*3),y=138+i*73%282+7*Math.cos(i-t*2);
      oval(c,x,y,4,4,'#76d9fb90');
    }
    glow(c,125,274,106,'#ff9140ae');
    box(c,85,178,43,199,17,G(c,85,0,128,0,'#425c63','#d4e5e7','#60757a'));
    for(let j=0;j<2;j++){
      const y=j?352:198;
      oval(c,132,y,28,42,'#ff9d47','#ffce65',3);glow(c,141,y,43,'#ffd35caa');
      oval(c,147,y,13,29,'#fff3ad');
      const hit=clamp((t-5)/1.05),col=j?'#c9e2ee':'#141e26';
      wave(c,165,y,623,y+(j?24:-24),t,gold,hit,7,4);
      if(hit===1){
        const strength=j?1:.2;
        c.save();c.globalAlpha=strength;
        wave(c,622,y+(j?24:-24),227,y+(j?45:-45),t,warm,(t-6.05)/1.05,5,4);c.restore();
      }
      box(c,625,y-48,64,96,6,j?G(c,625,y-30,689,y+29,'#95abb6','#fff','#91b4bf','#f4fffe'):col,'#dce9e8',2);
      if(exposure>0){
        c.save();c.globalAlpha=exposure*(j?.36:1);
        glow(c,631,y+(j?24:-24),56,'#ff723dab');c.restore();
      }
      txt(c,j?tr('銀亮表面','Shiny silver'):tr('黑色霧面','Matte black'),802,y-21,paper,25,198);
      const temp=25+Math.round((j?14:38)*exposure);
      txt(c,temp+'°C',802,y+20,j?ice:warm,29);
      if(n===4){
        const len=(j?51:139)*ease(u/3);
        box(c,723,y+45,158,10,5,'#375353');
        if(len>1)box(c,723,y+45,len,10,5,j?ice:warm);
      }
    }
    txt(c,tr('輻射源','Source'),125,408,gold,23);
    txt(c,tr('入射波 →','Incident →'),291,273,gold,24,230);
    if(t>6.1)txt(c,tr('← 反射波','← Reflected'),507,273,warm,24,218);
    txt(c,n===4?tr('色條長度表示升溫幅度','Bar length shows temperature rise'):tr('相同照射條件','Equal irradiation'),480,493,paper,24);
  });
})();
