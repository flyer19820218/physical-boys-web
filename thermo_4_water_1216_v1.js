// Side-by-side heating. Dot positions represent tracers, not individual molecules.
(()=>{
  'use strict';
  const {ice,warm,gold,paper,tau,gradient:G,oval,box,line,glow,fitText:txt,ease}=Heat4;
  function heater(c,x,y,h){
    box(c,x-66,y-10,132,20,8,'#7e5540','#c9b399');
    for(let i=-5;i<=5;i++){
      line(c,x+11*i-2,y-6,x+11*i+2,y+6,h>.08?'#ffb347':'#a89982',5);
      if(h>.08)glow(c,x+11*i,y,25,'#ff722855');
    }
  }
  function tank(c,x,below,t){
    const h=ease(t/3),q=clamp(t/22),y=151;
    const top=25+Math.round((below?34:52)*q),bottom=25+Math.round((below?48:5)*q);
    txt(c,below?tr('底部加熱','Heating below'):tr('上層加熱','Heating near the top'),x,67,gold,28);
    oval(c,x,445,175,16,'#072021');
    const glass=G(c,x-169,0,x+169,0,'#9ae7f94d','#d3faff0a','#d3faff04','#8be7ff45');
    box(c,x-168,116,336,323,28,glass,'#c1edf9',3);
    oval(c,x,117,168,19,'#21525d','#dcf8fa',3);
    c.save();
    c.beginPath();c.roundRect(x-160,y,320,278,[0,0,22,22]);c.clip();
    const water=c.createLinearGradient(0,y,0,430);
    water.addColorStop(0,below?'#237ca2':'rgb('+Math.round(32+196*h)+',115,'+Math.round(162-71*h)+')');
    if(!below)water.addColorStop(.16+.16*q,'#367fa4');
    water.addColorStop(.54,'#226c91');
    water.addColorStop(1,below?'rgb('+Math.round(23+150*h)+',91,'+Math.round(128-32*h)+')':'#154875');
    c.fillStyle=water;c.fillRect(x-160,y,320,280);
    // The plume develops from the heater. Cooler water descends along both walls.
    if(below){
      const front=ease((t-2.3)/6);
      c.save();c.globalAlpha=h*.75;
      for(let i=0;i<7;i++)glow(c,x+6*Math.sin(t+i),414-front*i*36,74,'#ff843fa0');
      c.restore();
      for(const side of [-1,1]){
        const X=x+side*65;
        const at=a=>[X-side*56*Math.cos(a),296-104*Math.sin(a)];
        const turns=t<3?.03*t/3:.03+(t-3)/13;
        for(let j=0;j<21;j++){
          const a=tau*(turns+j/21)-Math.PI/2,[xx,yy]=at(a);
          const col=Math.cos(a)>0&&yy>411-240*front?'#ffd082':'#93edff';
          oval(c,xx,yy,4.6,4.6,col);
          if(j===0&&side===1)oval(c,xx,yy,11,11,null,paper,3);
        }
        if(t>8){
          const k=ease((t-8)/2.5);
          c.save();c.globalAlpha=k;
          arrow(c,x+side*36,192,x+side*94,192,'#ffdb81',4);
          arrow(c,x+side*121,257,x+side*121,333,ice,5);
          arrow(c,x+side*94,394,x+side*39,394,ice,4);
          c.restore();
        }
      }
      if(front>.05)arrow(c,x,370,x,352-137*front,'#ffb064',5);
    }else{
      for(let j=0;j<42;j++){
        const a=j%7,b=Math.floor(j/7),u=b===0?8:1;
        oval(c,x-125+42*a+u*Math.sin(t*1.5+j),198+b*40+u*.43*Math.cos(t+j),4.6,4.6,b===0?'#ffd082':'#93edff');
      }
      if(t>10){
        c.save();c.setLineDash([6,9]);line(c,x-143,227,x+143,227,'#cfecfa99',2);c.restore();
        box(c,x-98,276,196,39,9,"#123952");txt(c,tr('分層穩定','Stable layers'),x,295,paper,24);
      }
    }
    c.restore();
    oval(c,x,y,160,16,below?'#4da9c1':'rgb('+Math.round(74+170*h)+',159,'+Math.round(193-74*h)+')','#aff4ff',2);
    if(!below)heater(c,x,167,h);else heater(c,x,437,h);
    box(c,x-162,133,13,261,6,'#edffff55');
    for(let i=0;i<7;i++)line(c,x+145,184+34*i,x+155,184+34*i,'#efffffb0',2);
    for(const s of [-1,1]){
      const X=x+s*102,temp=s<0?top:bottom;
      box(c,X-99,469,198,51,10,'#102023',t>16?gold:'#48675f');
      txt(c,(s<0?tr('上層 ','Top '):tr('下層 ','Bottom '))+temp+'°C',X,495,temp>=40?'#ffb267':ice,24,188);
    }
  }
  Heat4.register('water',[4,5,7,6],(c,{t})=>{
    line(c,480,52,480,510,'#3a5850',2);
    tank(c,244,true,t);tank(c,716,false,t);
  });
})();
