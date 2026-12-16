// Shared 960 × 540 drawing space. Every scene is a function of lesson time.
window.Heat4=(()=>{
  'use strict';
  const scenes=new Map(), tau=Math.PI*2;
  const ice='#65deff',warm='#ff9657',gold='#ffe066',paper='#f6f3ea',mint='#67e7b6';
  const ease=x=>{x=clamp(x);return x*x*(3-2*x)};
  function gradient(c,x,y,X,Y,...colors){
    const g=c.createLinearGradient(x,y,X,Y);
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
  }
  function oval(c,x,y,a,b,color,stroke,w=2){
    c.beginPath();c.ellipse(x,y,a,b,0,0,tau);
    if(color){c.fillStyle=color;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
  }
  function box(c,x,y,w,h,r,fill,stroke,lw=2){
    c.lineWidth=lw;roundedRect(c,x,y,w,h,r,fill,stroke);
  }
  function line(c,x,y,X,Y,col,w=3){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
  }
  function path(c,d,fill,stroke,w=2){
    const p=new Path2D(d);
    if(fill){c.fillStyle=fill;c.fill(p)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  }
  function glow(c,x,y,r,col){
    const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
    oval(c,x,y,r,r,g);
  }
  function fitText(c,text,x,y,col=paper,size=26,max=900,align='center'){
    c.save();c.fillStyle=col;c.textAlign=align;c.textBaseline='middle';
    do {c.font='700 '+size+'px "Noto Sans TC",sans-serif';
      if(c.measureText(text).width<=max||size===22)break;size--;
    }while(size>=22);
    c.fillText(text,x,y);c.restore();
  }
  // A moving train of waves. Positive distance always points from source to target.
  function wave(c,x,y,X,Y,t,col,reach=1,amp=6,thick=3){
    const dx=X-x,dy=Y-y,len=Math.hypot(dx,dy),end=len*clamp(reach);
    if(end<1)return;
    c.save();c.translate(x,y);c.rotate(Math.atan2(dy,dx));
    c.lineWidth=thick;c.strokeStyle=col;c.beginPath();
    for(let i=0;i<=end;i+=1.5)c.lineTo(i,amp*Math.sin(i*.17-t*6)*Math.min(1,i/12,(end-i)/12));
    c.stroke();arrow(c,end-10,0,end,0,col,thick);c.restore();
  }
  function register(name,steps,draw){
    const starts=[];let total=0;
    steps.forEach(d=>{starts.push(total);total+=d});
    scenes.set(name,{steps,starts,total,draw,canvas:$('scene-'+name)});
  }
  return {register,scenes,tau,ice,warm,gold,paper,mint,ease,gradient,oval,box,line,path,glow,fitText,wave};
})();
