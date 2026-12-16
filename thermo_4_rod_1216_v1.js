// A real-space spoon and a magnified lattice. The ring marks a fixed lattice site.
(()=>{
  'use strict';
  const {ice,warm,gold,paper,ease,gradient:G,oval,box,line,path,glow,fitText:txt}=Heat4;
  function compare(c,p){
    txt(c,tr('相同時間加熱左端','Heat the left ends for equal times'),480,71,gold,29);
    const elapsed=1.22*ease(p);
    Object.values(materials).forEach((m,i)=>{
      const y=149+i*87;
      txt(c,currentLang==='en'?m.en:m.zh,92,y,paper,25,145);
      box(c,182,y-22,666,44,12,G(c,0,y-22,0,y+22,m.color,'#f8eee2',m.color,'#473e34'));
      for(let k=0;k<110;k++){
        // Use the lab's relative factors and distance dependence.
        const heat=clamp((elapsed*m.factor-k/109*.94)*3.2);
        if(heat)c.fillStyle='rgba(255,77,35,'+heat*.84+')',c.fillRect(183+k*6,y-19,6.5,38);
      }
      for(let j=1;j<10;j++)line(c,182+j*66,y+13,182+j*66,y+20,'#243f48',2);
      box(c,166,y-30,23,60,7,'#ff764e',gold);
      glow(c,181,y,43,'#ff862a99');
      const heat=clamp((elapsed*m.factor-.94*.94)*3.2);
      oval(c,808,y,10,10,heat>.1?warm:ice,'#17332a',3);
      txt(c,Math.round(25+65*heat)+'°C',899,y,heat>.1?warm:ice,24);
    });
    txt(c,tr('橘紅色表示升溫的區域','Orange marks the regions that have warmed'),480,504,paper,23);
  }
  Heat4.register('rod',[5,5,6,7.32],(c,{n,t,p})=>{
    if(n===4){compare(c,p);return}
    const dip=ease(t/2.2),hot=ease((t-1.6)/14);
    const steel=G(c,50,0,429,0,'#557079','#e3f7ed','#769a9b','#334e57','#b3d5cf');
    oval(c,235,471,186,21,'#06161588');
    for(let j=0;j<3;j++){
      const x=103+j*53;
      c.save();c.globalAlpha=.3;
      path(c,'M'+x+' 313 q'+(25*Math.sin(t*2+j))+' -24 0 -48 t0 -48',null,'#d6fcfa',5);c.restore();
    }
    path(c,'M42 321 Q48 459 163 468 L307 468 Q421 459 428 321Z',steel,'#b6d1d1',3);
    oval(c,235,321,193,37,'#455a62','#e2f7f4',5);
    oval(c,235,324,180,29,G(c,0,289,0,352,'#d76928','#ffc661','#f57b38'));
    c.save();c.translate(164,230+120*dip);c.rotate(-.57);
    const shaft=G(c,0,-18,0,18,'#658791','#effffd','#afc2c9','#536975');
    box(c,42,-14,329,28,14,shaft,'#cbe3e5');
    oval(c,16,0,67,32,shaft,'#d9eff4');
    oval(c,13,0,54,23,G(c,0,-25,0,26,'#3d5763','#c6e4ee'));
    const g=c.createLinearGradient(-25,0,370,0);
    g.addColorStop(0,'#ff5b2899');g.addColorStop(clamp(hot+.01),'#ff903d88');g.addColorStop(Math.min(1,hot+.24),'#ffb64100');
    c.globalAlpha=ease((t-1.5)/1.4);box(c,42,-14,329,28,14,g);oval(c,16,0,67,32,g);
    c.restore();
    if(dip>.55){
      c.save();c.globalAlpha=ease((dip-.55)/.45);
      path(c,'M55 323 Q225 390 415 323 Q397 438 294 449 L177 449 Q75 438 55 323Z','#e48736b0','#f9cb79');
      c.restore();
    }
    txt(c,tr('熱湯','Hot soup'),236,407,'#fff7df',27);
    txt(c,tr('金屬湯匙','Metal spoon'),213,79,paper,28);
    const x=314,y=230+120*dip-96;
    oval(c,x,y,29,29,'#ffec7733',gold,3);
    c.save();c.setLineDash([5,7]);line(c,x+26,y-15,502,171,'#ffe066aa');line(c,x+26,y+15,502,388,'#ffe066aa');c.restore();
    box(c,501,128,434,301,22,'#0a1d1f','#638f91',3);
    txt(c,tr('局部放大','Magnified view'),716,84,ice,27);
    for(let a=0;a<8;a++)for(let b=0;b<4;b++){
      const X=543+a*50,Y=189+b*55,phase=a*17+b*13;
      const h=clamp((t-2-a*1.55)/2.7),amp=1.4+5.8*h;
      const xx=X+amp*Math.sin(phase+13*t),yy=Y+amp*Math.cos(phase+16*t);
      if(a<7)line(c,X,Y,X+50,Y,'#3b6065',2);
      if(b<3)line(c,X,Y,X,Y+55,'#3b6065',2);
      if(h>0)glow(c,xx,yy,25,'#ff934333');
      const col='rgb('+Math.round(95+160*h)+','+Math.round(208-78*h)+','+Math.round(243-178*h)+')';
      const g=c.createRadialGradient(xx-4,yy-5,0,xx,yy,14);
      g.addColorStop(0,'#edffff');g.addColorStop(.38,col);g.addColorStop(1,'#325260');
      oval(c,xx,yy,13,13,g,col,1);
      if(a===2&&b===1)oval(c,X,Y,23,23,null,paper,3);
    }
    if(t>2.2)arrow(c,537,398,565+328*hot,398,gold,5);
    txt(c,tr('靠近熱湯','Soup end'),596,472,warm,24);
    txt(c,tr('朝向握柄','Handle end'),834,472,ice,24);
  });
})();
