// Shared scope and instruments. Times on the graphs are model time, not wall time.
window.Sound4 = (() => {
  const Y='#ffe066', B='#4dd2ff', G='#33cc99', O='#ff9457', W='#f6f3ea', M='#b3cbc4';
  const tau=2*Math.PI, L=WV.L, clamp=W5.clamp01;
  function box(c,x,y,w,h,fill,r=14,edge){
    r=Math.min(r,w/2,h/2);
    c.beginPath();c.moveTo(x+r,y);
    c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
    c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();
    c.fillStyle=fill;c.fill();
    if(edge){c.lineWidth=2;c.strokeStyle=edge;c.stroke();}
  }
  function line(c,x,y,X,Z,col,w=2){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Z);c.strokeStyle=col;c.lineWidth=w;c.stroke();
  }
  function dot(c,x,y,r,col){
    c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill();
  }
  function text(c,str,x,y,col=W,size=25){
    c.font='bold '+size+'px "Noto Sans TC",sans-serif';c.fillStyle=col;
    c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y);
  }
  function metal(c,x,w){
    const g=c.createLinearGradient(x,0,x+w,0);
    ['#69939c','#f5ffff','#adcad3','#65868f'].forEach((a,i)=>g.addColorStop(i/3,a));return g;
  }
  function scene(c,title,footer){
    c.lineCap='round';c.lineJoin='round';
    box(c,20,21,920,54,'#1b4139');text(c,title,480,48,B,28);
    box(c,20,462,920,60,'#203c30',14,'#49735a');text(c,footer,480,492,Y,27);
  }
  function trace(c,x,y,w,h,fn,p,col){
    const width=w*clamp(p);
    c.beginPath();
    for(let i=0;i<=width;i++)c.lineTo(x+i,y-h*fn(i/w));
    c.lineWidth=4;c.strokeStyle=col;c.stroke();
    if(p<1)dot(c,x+width,y-h*fn(width/w),6,W);
  }
  function grid(c,x,y,w,h,n){
    box(c,x,y,w,h,'#0b211e',12,'#385648');
    for(let i=1;i<n;i++)line(c,x+w*i/n,y+4,x+w*i/n,y+h-4,'#294840',1.5);
    for(let i=1;i<6;i++)line(c,x+3,y+h*i/6,x+w-3,y+h*i/6,i===3?'#769689':'#244037',1.5);
  }
  function string(c,x,y,amp,phase,col){
    box(c,x-118,y-90,236,180,'#633b25',24,'#e4a85c');
    for(let j=-75;j<90;j+=18)line(c,x-108,y+j,x+108,y+j,'#895237',2);
    dot(c,x,y,73,'#b87837');dot(c,x,y,68,'#ffd891');dot(c,x,y,61,'#241d19');
    for(const k of [-1,1])box(c,x+104*k-6,y-58,12,116,'#f9dfb7',4);
    c.beginPath();
    for(let i=0;i<=208;i++)c.lineTo(x-104+i,y-amp*Math.sin(phase)*Math.sin(Math.PI*i/208));
    c.strokeStyle=col;c.lineWidth=5;c.stroke();dot(c,x,y-amp*Math.sin(phase),8,W);
  }
  function fork(c,x,y,a,scale=1){
    c.save();c.translate(x,y);c.scale(scale,scale);
    box(c,-10,-10,20,95,metal(c,-10,20),7);
    box(c,-95,76,190,66,'#9c592c',8,'#f8b568');
    box(c,-86,84,172,50,'#512f20',6);
    for(let i=0;i<3;i++)line(c,-82,92+i*16,82,92+i*16,'#724126',3);
    dot(c,0,109,22,'#b9763e');dot(c,0,109,17,'#1c1b16');
    for(const [width,color] of [[20,'#698792'],[15,'#c3d9df'],[5,'#f6ffff']]){
      c.beginPath();c.moveTo(-38-a,-150);c.quadraticCurveTo(-38,-65,-38,-38);
      c.arc(0,-38,38,Math.PI,0,true);c.quadraticCurveTo(38,-65,38+a,-150);
      c.strokeStyle=color;c.lineWidth=width;c.stroke();
    }
    c.restore();
  }
  return {Y,B,G,O,W,M,tau,L,clamp,box,line,dot,text,scene,trace,grid,string,fork,metal};
})();
