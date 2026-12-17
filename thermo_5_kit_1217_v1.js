// Shared 960 × 540 drawing space. Every scene is a function of lesson time.
window.Heat5=(()=>{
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
  function slider(c,x,y,w,p){
    line(c,x,y,x+w,y,'#527e75',9);
    line(c,x,y,x+w*p,y,ice,9);
    for(let i=0;i<=10;i++)oval(c,x+i*w/10,y,3,3,paper);
    oval(c,x+p*w,y,17,17,gold,'#0f2926',3);
  }
  function bead(c,x,y,r,mid='#4f9adc',edge='#204374'){
    const g=c.createRadialGradient(x-.33*r,y-.45*r,r*.05,x,y,r);
    g.addColorStop(0,'#fffefa');g.addColorStop(.35,mid);g.addColorStop(1,edge);
    oval(c,x,y,r,r,g);
  }
  function register(name,steps,draw){
    const starts=[];let total=0;
    steps.forEach(d=>{starts.push(total);total+=d});
    scenes.set(name,{steps,starts,total,draw,canvas:$('scene-'+name)});
  }
  return {register,scenes,tau,ice,warm,gold,paper,mint,ease,gradient,oval,box,line,path,glow,fitText,slider,bead};
})();
