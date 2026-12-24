/* Common drawing primitives for the five measurement scenes. Geometry in 960 × 540 units. */
window.P01Art = (() => {
  'use strict';
  const {ease,seg,lerp,rgba,arrow,glow,COL} = W5;
  const {white:w,dim:d,yellow:y,green:g,teal:b,coral:o} = COL;
  const move = (p,start=0,end=.76) => ease(seg(p,start,end));
  function box(c,x,y,width,height,r,fill,stroke,lw=2) {
    c.beginPath(); c.roundRect(x,y,width,height,r);
    if(fill){c.fillStyle=fill;c.fill()}
    if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
  }
  function line(c,x,y,x2,y2,color,lw=2) {
    c.beginPath(); c.moveTo(x,y);c.lineTo(x2,y2);c.strokeStyle=color;c.lineWidth=lw;c.stroke();
  }
  function txt(c,str,x,y,size=26,color=w,max=884,align='center',weight=700) {
    c.save(); c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
    const font = () => c.font=weight+' '+size+'px "Noto Sans TC", sans-serif';
    font();while(size>22 && c.measureText(str).width>max){size--;font()}
    c.fillText(str,x,y);c.restore();
  }
  function circle(c,x,y,r,color,stroke,lw=2){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
  }
  function gradient(c,x1,y1,x2,y2,colors){
    const grad=c.createLinearGradient(x1,y1,x2,y2);
    colors.forEach((col,i)=>grad.addColorStop(i/(colors.length-1),col));return grad;
  }
  const metal=(c,y,h)=>gradient(c,0,y,0,y+h,['#8ea9b4','#eef6f9','#c4d5de','#9daeb5','#ecf2f5','#91a9b7']);
  function ball(c,x,y,r){
    c.save(); c.translate(x,y);c.scale(r,r);
    const chrome=c.createRadialGradient(-.35,-.47,0,0,0,1);
    ['#ffffff','#d6eff7','#7896a9','#284256','#102129','#638295','#bddee9','#2a4653'].forEach((v,i)=>chrome.addColorStop(i/7,v));
    circle(c,0,0,1,chrome,'#b8dae4',.018);
    c.clip();
    c.fillStyle='rgba(171,235,255,.31)';c.beginPath();
    c.moveTo(-1,-.23);c.quadraticCurveTo(0,.43,1,-.25);c.lineTo(1,-1);c.lineTo(-1,-1);c.fill();
    c.fillStyle='rgba(241,253,255,.92)';c.rotate(-.28);
    for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(c,-.5+i*.145,-.8+j*.21,.113,.185,.02,'rgba(245,255,255,.84)');
    c.beginPath();c.arc(0,0,.85,.21,1.12);c.strokeStyle='rgba(255,209,127,.84)';c.lineWidth=.034;c.stroke();
    c.restore();
  }
  function stage(c,title){
    c.fillStyle=gradient(c,0,0,960,540,['#122f2a','#0b1e1c','#132e28']);c.fillRect(0,0,960,540);
    for(let i=0;i<960;i+=32)line(c,i,0,i,540,'rgba(174,220,210,.044)',1);
    for(let i=0;i<540;i+=32)line(c,0,i,960,i,'rgba(174,220,210,.044)',1);
    txt(c,title,480,48,31,w);
  }
  function result(c,str,color=y){
    box(c,30,444,900,73,14,rgba(color,.075),rgba(color,.34));
    txt(c,str,480,480,29,color,860);
  }
  function mount(name,draw){W5.register(name,{canvas:'cvs-'+name,steps:[5,5,5,5],draw})}
  return {w,d,y,g,b,o,move,lerp,rgba,arrow,glow,box,line,txt,circle,gradient,metal,ball,stage,result,mount};
})();
