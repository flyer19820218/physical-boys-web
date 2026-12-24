/* Shared 960 × 540 diagram. Spatial axes always have equal scales. */
window.P03 = (() => {
  'use strict';
  const {COL,rgba,lerp,arrow}=W5;
  const {white:w,dim:d,teal:b,yellow:y,coral:o,green:g}=COL;
  const rad=deg=>deg*Math.PI/180;
  const num=(v,n=2)=> (Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('-','−');
  const phase=(p,start=0,end=.84)=>Math.min(1,Math.max(0,(p-start)/(end-start)));
  function fitText(c,s,x,z,size=26,col=w,max=900,align='center'){
    c.save(); c.textAlign=align; c.textBaseline='middle'; c.fillStyle=col;
    do { c.font='600 '+size+'px "Noto Sans TC",sans-serif';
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
  function path(c,at,t0,t1,col,width=4,dash=false){
    c.save(); c.lineWidth=width;c.strokeStyle=col;c.lineJoin='round';
    if(dash)c.setLineDash([7,7]);
    c.beginPath();
    for(let i=0;i<=100;i++)c.lineTo(...at(lerp(t0,t1,i/100)));
    c.stroke();c.restore();
  }
  function board(c,title,footer){
    fitText(c,title,480,58,30);
    line(c,585,105,585,426,rgba(d,.28),2);
    line(c,35,463,925,463,rgba(d,.34),2);
    fitText(c,footer,480,498,28,y,890);
    return (row,s,col=w,size=27)=>fitText(c,s,768,127+row*58,size,col,342);
  }
  function grid(c,l,bottom,k,xTicks,yTicks,Xend,Yend,labelOffset=23){
    const X=x=>l+x*k,Y=h=>bottom-h*k;
    for(const x of xTicks){
      line(c,X(x),bottom,X(x),Yend,rgba(d,.21),1);
      fitText(c,String(x),X(x),bottom+labelOffset,22,d);
    }
    for(const h of yTicks){
      line(c,l,Y(h),Xend,Y(h),rgba(d,.21),1);
      fitText(c,String(h),l-12,Y(h),22,d,64,'right');
    }
    vec(c,l,bottom,Xend,bottom,d,2);vec(c,l,bottom,l,Yend,d,2);
    fitText(c,'x (m)',Xend-14,bottom+labelOffset,22,d);
    fitText(c,'y (m)',l,Yend-21,22,d);
    return [X,Y];
  }
  function projection(c,x,z,l,bottom){
    line(c,x,z,x,bottom,rgba(b,.8),2,true);dot(c,x,bottom,b,7);
    line(c,x,z,l,z,rgba(o,.8),2,true);dot(c,l,z,o,7);
    dot(c,x,z,y,9);
  }
  const mount=(name,draw)=>W5.register(name,{canvas:'cvs-'+name,steps:[5,5,5,5],draw});
  return {w,d,b,y,o,g,rad,num,phase,lerp,rgba,fitText,line,vec,dot,path,board,grid,projection,mount};
})();
