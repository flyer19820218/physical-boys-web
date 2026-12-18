/* Shared 960 × 540 diagram. Spatial axes always have equal scales. */
window.P04 = (() => {
  'use strict';
  const {COL,rgba,lerp,arrow}=W5;
  const {white:w,dim:d,teal:b,yellow:y,coral:o,green:g}=COL;
  const rad=deg=>deg*Math.PI/180;
  const num=(v,n=2)=> (Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('-','−');
  const phase=(p,start=0,end=.84)=>Math.min(1,Math.max(0,(p-start)/(end-start)));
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
  function board(c,title,footer){
    fitText(c,title,480,58,30);
    line(c,585,105,585,426,rgba(d,.28),2);
    line(c,35,463,925,463,rgba(d,.34),2);
    fitText(c,footer,480,498,28,y,890);
    return (row,s,col=w,size=27)=>fitText(c,s,768,127+row*58,size,col,342);
  }
  const mount=(name,draw)=>W5.register(name,{canvas:'cvs-'+name,steps:[5,5,5,5],draw});
  function wheel(c,x,z,r,angle=0) {
    dot(c,x,z,d,r+2);dot(c,x,z,'#193d34',r);
    for(let i=0;i<4;i++){
      const a=angle+i*Math.PI/2;
      line(c,x,z,x+(r-4)*Math.cos(a),z+(r-4)*Math.sin(a),rgba(d,.55),3);
    }
    dot(c,x,z,y,5);
  }
  function block(c,x,z,a,label,col=b,width=74,h=48){
    c.save();c.translate(x,z);c.rotate(-a);
    W5.rr(c,-width/2,-h/2,width,h,6);
    c.fillStyle='#13352e';c.fill();c.fillStyle=rgba(col,.17);c.fill();
    c.strokeStyle=col;c.lineWidth=3;c.stroke();
    fitText(c,label,0,0,24,col,width-4);c.restore();
  }
  function arc(c,x,z,r,start,end,col){
    if(start===end)return;
    c.beginPath();c.arc(x,z,r,start,end,end<start);c.strokeStyle=col;c.lineWidth=3;c.stroke();
  }
  function model(m,deg){
    const s=Math.sin(rad(deg)),a=9.8*(m-4*s)/(4+m);
    return {a,T:m*(9.8-a),diff:9.8*(m-4*s),dir:Math.abs(a)<1e-8?0:Math.sign(a)};
  }
  // The straight cord is tangent to the pulley and parallel to the plane.
  function ramp(c,deg,travel=0,drop=0){
    const a=rad(deg),u=Math.cos(a),v=Math.sin(a),r=21;
    const L=Math.min(390,238/v),x=408,z=146;
    const foot=[x-L*u,z+L*v],X=x+24*v,Z=z+24*u;
    line(c,foot[0]+24*v,foot[1]+24*u,X,Z,w,5);
    line(c,foot[0]+24*v,foot[1]+24*u,X-38,foot[1]+24*u,d,2);
    line(c,X,Z,X-38,foot[1]+24*u,d,2);
    const px=x+r*v,pz=z+r*u,bx=px+r,az=z+(L*.63-travel)*v,ax=x-(L*.63-travel)*u;
    const bz=275+drop+travel;
    wheel(c,px,pz,r,travel/r);line(c,ax,az,x,z,y,3);
    arc(c,px,pz,r,-Math.PI/2-a,0,y);line(c,bx,pz,bx,bz,y,3);
    block(c,ax,az,a,'A');block(c,bx,bz,0,'B',o,56);
    return {ax,az,bx,bz,u,v};
  }
  return {w,d,b,y,o,g,rad,num,phase,lerp,rgba,fitText,line,vec,dot,board,mount,wheel,block,arc,model,ramp};
})();
