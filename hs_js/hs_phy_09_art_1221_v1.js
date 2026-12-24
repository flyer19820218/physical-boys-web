/* Shared 960 × 540 diagrams for hs_phy_09. Spatial axes use equal scales. */
window.P09 = (() => {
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
  const mount=(name,draw,n=4)=>W5.register(name,{canvas:'cvs-'+name,steps:Array(n).fill(5),draw});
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
  /* 圓弧箭頭：中心 (x,z)，半徑 r，從角 a0 到 a1（弧度，螢幕座標順時針為正） */
  function arc(c,x,z,r,a0,a1,col,lw=4){
    c.save();c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.arc(x,z,r,a0,a1,a1<a0);c.stroke();c.restore();
    const dir=a1>=a0?1:-1,ex=x+r*Math.cos(a1),ez=z+r*Math.sin(a1);
    const tx=-Math.sin(a1)*dir,tz=Math.cos(a1)*dir;
    vec(c,ex-tx*10,ez-tz*10,ex+tx*2,ez+tz*2,col,lw);
  }
  /* 一維碰撞：t 秒後兩物體中心位置與速度；sc = 每公尺的像素數，gap = 接觸時兩中心距離 */
  function collide(m1,m2,u1,u2,e,t,x0a,x0b,gap,sc){
    const M=m1+m2,v1=((m1-e*m2)*u1+(1+e)*m2*u2)/M,v2=((m2-e*m1)*u2+(1+e)*m1*u1)/M;
    const tc=(x0b-x0a-gap)/((u1-u2)*sc),xc1=x0a+u1*sc*tc,xc2=x0b+u2*sc*tc,after=t>=tc;
    return {v1,v2,tc,after,xa:after?xc1+v1*sc*(t-tc):x0a+u1*sc*t,xb:after?xc2+v2*sc*(t-tc):x0b+u2*sc*t,va:after?v1:u1,vb:after?v2:u2};
  }
  /* 速度箭頭與數字，(x,z) 為箭頭起點 */
  function velTag(c,x,z,v,col,k=14,dz=0){
    if(Math.abs(v)>.01)vec(c,x-v*k/2,z,x+v*k/2,z,col,6);
    fitText(c,(v>0?'+':'')+num(v,v%1?1:0)+' m/s',x,z-24-dz,23,col,120);
  }
  return {collide,velTag,arc,w,d,b,y,o,g,k,clamp,sg,num,phase,lerp,rgba,fitText,line,vec,dot,board,mount,ground,cart,ball,person,axes};
})();
