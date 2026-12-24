/* Linear motion. All graph coordinates come from the same numerical scales as their equations. */
window.P02Art=(()=>{
  'use strict';
  const {COL,arrow,rgba,lerp,seg}=W5;
  const {white:w,dim:d,teal:b,yellow:y,coral:o,green:g}=COL;
  const phase=(p,start=0,end=.8)=>seg(p,start,end);
  const show=(v,digits=2)=>v.toFixed(digits).replace('-','−');
  function text(c,s,x,y,size=26,color=w,max=884,align='center'){
    c.save();c.fillStyle=color;c.textAlign=align;c.textBaseline='middle';
    const font=()=>c.font='600 '+size+'px "Noto Sans TC",sans-serif';
    font();while(size>22 && c.measureText(s).width>max){size--;font()}
    c.fillText(s,x,y);c.restore();
  }
  function line(c,x,y,x1,y1,col=d,lw=2,dash=false){
    c.save();if(dash)c.setLineDash([6,6]);c.strokeStyle=col;c.lineWidth=lw;
    c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke();c.restore();
  }
  function point(c,x,y,col,r=6,hollow=false){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=hollow?COL.bg:col;c.fill();
    if(hollow){c.strokeStyle=col;c.lineWidth=3;c.stroke()}
  }
  function graph(c,unit,xmax,ymax,xTicks,yTicks){
    const X=t=>76+t*406/xmax,Y=v=>410-v*280/ymax;
    text(c,unit,76,92,22,d);
    for(const tick of yTicks){
      line(c,69,Y(tick),X(xmax),Y(tick),rgba(d,.24),1);
      text(c,String(tick),49,Y(tick),22,d,45,'right');
    }
    for(const tick of xTicks){
      line(c,X(tick),Y(0)+6,X(tick),Y(ymax),rgba(d,.22),1);
      text(c,String(tick),X(tick),433,22,d,60);
    }
    arrow(c,76,410,76,112,d,2,10);arrow(c,76,410,509,410,d,2,10);
    text(c,'t (s)',526,430,22,d);
    const curve=(f,t0,t1,col,lw=4)=>{
      c.save();c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.beginPath();
      for(let i=0;i<=96;i++){
        const t=lerp(t0,t1,i/96);c.lineTo(X(t),Y(f(t)));
      }
      c.stroke();c.restore();
    };
    const project=(t,x,col)=>{
      line(c,X(t),Y(x),X(t),Y(0),col,2,true);line(c,X(t),Y(x),X(0),Y(x),col,2,true);
      point(c,X(t),Y(x),col,7);
    };
    return {X,Y,curve,project};
  }
  function title(c,s){text(c,s,480,55,30,w,890)}
  function result(c,s,col=y){
    line(c,40,462,920,462,rgba(d,.34),1.5);text(c,s,480,499,29,col,880);
  }
  const eq=(c,s,row,color=w,size=28)=>text(c,s,748,133+row*67,size,color,368);
  const mount=(key,draw)=>W5.register(key,{canvas:'cvs-'+key,steps:[5,5,5,5],draw});
  return {w,d,b,y,o,g,arrow,rgba,lerp,phase,show,text,line,point,graph,title,result,eq,mount};
})();
