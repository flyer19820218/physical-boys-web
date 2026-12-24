/* Shared 960 × 540 diagrams for hs_phy_11. Spatial axes use equal scales. */
window.P11 = (() => {
  'use strict';
  const {COL,rgba,lerp,arrow}=W5;
  const {white:w,dim:d,teal:b,yellow:y,coral:o,green:g,pink:k}=COL;
  const clamp=(v,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
  const num=(v,n=2)=> (Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('-','−');
  const sg=(v,n=0)=> (v>0?'+':'')+num(v,n);
  const phase=(p,start=0,end=.84)=>clamp((p-start)/(end-start));
  function fitText(c,s,x,z,size=26,col=w,max=900,align='center'){
    c.save(); c.textAlign=align; c.textBaseline='middle'; c.fillStyle=col;
    do { c.font='600 '+size+'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
      if(c.measureText(s).width<=max || size<=22) break;
      size--;
    } while(size>=22);
    c.fillText(s,x,z); c.restore();
  }
  function line(c,x,z,X,Z,col=d,lw=2,dash=false){
    c.save();c.strokeStyle=col;c.lineWidth=lw;
    if(dash)c.setLineDash([6,6]);
    c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.stroke();c.restore();
  }
  function vec(c,x,z,X,Z,col,lw=4){
    const len=Math.hypot(X-x,Z-z);
    if(len>1)arrow(c,x,z,X,Z,col,lw,Math.min(len*.65,14));
  }
  function dot(c,x,z,col,r=6){
    c.beginPath();c.arc(x,z,r,0,2*Math.PI);c.fillStyle=col;c.fill();
  }
  /* 標題、右側六列、底部公式 */
  function board(c,title,footer){
    fitText(c,title,480,58,30);
    line(c,585,105,585,426,rgba(d,.28),2);
    line(c,35,463,925,463,rgba(d,.34),2);
    fitText(c,footer,480,498,28,y,890);
    return (row,s,col=w,size=27)=>fitText(c,s,768,127+row*58,size,col,342);
  }
  const mount=(name,draw)=>W5.register(name,{canvas:'cvs-'+name,steps:[5,5,5,5],draw});
  /* 地面與軌道 */
  function ground(c,z,x0=35,x1=575){
    line(c,x0,z,x1,z,d,3);
    for(let x=x0+8;x<x1-6;x+=22)line(c,x,z,x-9,z+11,rgba(d,.4),2);
  }
  /* 帶輪的小車；(x,z) 為車底中心 */
  function cart(c,x,z,width,h,label,col=b){
    c.save();
    W5.rr(c,x-width/2,z-h-10,width,h,6);
    c.fillStyle='#13352e';c.fill();c.fillStyle=rgba(col,.2);c.fill();
    c.strokeStyle=col;c.lineWidth=3;c.stroke();
    c.restore();
    dot(c,x-width/3,z-5,d,9);dot(c,x+width/3,z-5,d,9);
    dot(c,x-width/3,z-5,'#0d201a',4);dot(c,x+width/3,z-5,'#0d201a',4);
    if(label)fitText(c,label,x,z-10-h/2,24,col,width-6);
  }
  /* 球；(x,z) 為球心 */
  function ball(c,x,z,r,col,label){
    c.save();
    const gr=c.createRadialGradient(x-r*.35,z-r*.38,r*.08,x,z,r);
    gr.addColorStop(0,'#ffffff55');gr.addColorStop(.25,rgba(col,.95));gr.addColorStop(1,rgba(col,.55));
    c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fillStyle=gr;c.fill();
    c.strokeStyle=col;c.lineWidth=2.5;c.stroke();c.restore();
    if(label)fitText(c,label,x,z,Math.min(24,r+6),'#0d201a',r*1.7);
  }
  /* 小人（簡化站姿，原創線條），腳底在 z */
  function person(c,x,z,col=w,s=1,lean=0){
    c.save();c.strokeStyle=col;c.lineWidth=4*s;c.lineCap='round';
    c.beginPath();c.arc(x+lean*18,z-86*s,10*s,0,Math.PI*2);c.stroke();
    c.beginPath();c.moveTo(x+lean*14,z-74*s);c.lineTo(x,z-34*s);
    c.moveTo(x,z-34*s);c.lineTo(x-14*s,z);c.moveTo(x,z-34*s);c.lineTo(x+14*s,z);
    c.moveTo(x+lean*10,z-64*s);c.lineTo(x-16*s,z-44*s);c.moveTo(x+lean*10,z-64*s);c.lineTo(x+18*s,z-44*s);
    c.stroke();c.restore();
  }
  /* 座標軸：原點 (x,z)，向右長 lx、向上長 ly */
  function axes(c,x,z,lx,ly,xl,yl,col=d){
    line(c,x,z,x+lx,z,col,2);line(c,x,z,x,z-ly,col,2);
    vec(c,x+lx-8,z,x+lx,z,col,2);vec(c,x,z-ly+8,x,z-ly,col,2);
    fitText(c,xl,x+lx-6,z+22,22,col,120,'right');
    fitText(c,yl,x+10,z-ly-4,22,col,170,'left');
  }
  function circ(c,x,z,r,col=d,lw=2,dash=false,fill){
    c.save();c.beginPath();c.arc(x,z,r,0,Math.PI*2);
    if(fill){c.fillStyle=fill;c.fill();}
    c.strokeStyle=col;c.lineWidth=lw;if(dash)c.setLineDash([6,6]);c.stroke();c.restore();
  }
  /* 行星球：漸層球體 */
  function globe(c,x,z,r,col,label){
    c.save();const gr=c.createRadialGradient(x-r*.35,z-r*.38,r*.08,x,z,r);
    gr.addColorStop(0,'#ffffff66');gr.addColorStop(.3,rgba(col,.95));gr.addColorStop(1,rgba(col,.5));
    c.beginPath();c.arc(x,z,r,0,Math.PI*2);c.fillStyle=gr;c.fill();c.strokeStyle=col;c.lineWidth=2.5;c.stroke();c.restore();
    if(label)fitText(c,label,x,z,Math.min(24,r+4),'#0d201a',r*1.7);
  }
  /* 克卜勒方程式：平均近點角 M → 偏近點角 E */
  function kepE(M,e){let lo=M-e,hi=M+e;for(let j=0;j<50;j++){const m=(lo+hi)/2;if(m-e*Math.sin(m)<M)lo=m;else hi=m;}return (lo+hi)/2}
  /* 彈簧：從 (x0,z0) 到 (x1,z1)，n 圈 */
  function spring(c,x0,z0,x1,z1,n=9,amp=15,col=k,lw=4){
    const L=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/L,uz=(z1-z0)/L,nx=-uz,nz=ux,e=Math.min(22,L*.14);
    c.save();c.beginPath();c.moveTo(x0,z0);c.lineTo(x0+ux*e,z0+uz*e);
    const m=n*2;for(let i=1;i<=m;i++){const t=e+(L-2*e)*(i-.5)/m,a=(i%2?1:-1)*amp;c.lineTo(x0+ux*t+nx*a,z0+uz*t+nz*a)}
    c.lineTo(x1-ux*e,z1-uz*e);c.lineTo(x1,z1);c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.stroke();c.restore();
  }
  /* 沿軌道的質點模擬：path(s) 回傳 [x,h]（公尺），mu(x,h) 為動摩擦係數；回傳逐格 {s,x,h,v,t} */
  function simPath(path,s0,s1,{g:G=9.8,mu=()=>0,dt=.002,v0=0,stopOnRest=false,maxN=9000}={}){
    const out=[];let s=s0,v=v0,t=0;
    for(let i=0;i<maxN;i++){
      const [x,h]=path(s),[x2,h2]=path(s+.002),ds=Math.hypot(x2-x,h2-h),sl=(h2-h)/ds,cs=(x2-x)/ds;
      out.push({s,x,h,v,t});
      let a=-G*sl;const m=mu(x,h);if(m>0&&v>0)a-=m*G*cs;
      v+=a*dt;if(stopOnRest&&v<=0&&sl>=-1e-6){v=0;out.push({s,x,h,v,t});break}
      if(v<0)v=0;
      s+=v*dt;t+=dt;if(s>=s1)break;
    }
    return out;
  }
  return {spring,simPath,circ,globe,kepE,w,d,b,y,o,g,k,clamp,sg,num,phase,lerp,rgba,fitText,line,vec,dot,board,mount,ground,cart,ball,person,axes};
})();
