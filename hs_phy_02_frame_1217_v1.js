/* Both coordinate axes use the same spacing. Positive points to the right. */
(() => {
  'use strict';
  const {w,d,b,y,o,g,arrow,rgba,phase,show,text,line,point,title,result,mount}=P02Art;
  function view(c,t,trainFrame,axisY,person){
    const X=x=>(trainFrame?734:192)+6.25*x;
    const A=trainFrame?-20*t:0,B=trainFrame?0:20*t,P=trainFrame?-2*t:18*t;
    const pos=trainFrame?A:B;
    const axisTitle=trainFrame?tr('列車座標','Train frame'):tr('月台座標','Platform frame');
    const label=trainFrame?tr('月台','Platform'):tr('列車','Train');
    const refColor=trainFrame?g:b;
    text(c,axisTitle,54,axisY-107,25,w,222,'left');
    text(c,label+'  '+show(pos,1)+' m',475,axisY-107,25,refColor,268);
    if(person)text(c,tr('人','Person')+'  '+show(P,1)+' m',781,axisY-107,25,y,275);
    arrow(c,49,axisY,900,axisY,d,2,11);
    text(c,trainFrame?'x′ (m)':'x (m)',915,axisY+24,22,d,80);
    for(let x=trainFrame?-100:-20;x<=(trainFrame?20:100);x+=10){
      const major=x%20===0;
      line(c,X(x),axisY-(major?6:3),X(x),axisY+6,d,major?2:1);
      if(major)text(c,show(x,0),X(x),axisY+23,22,x?d:w,74);
    }
    line(c,X(0),axisY-82,X(0),axisY,w,1.5,true);
    const track=(x,level,col)=>{
      line(c,X(0),level,X(x),level,col,3);
      line(c,X(x),level,X(x),axisY,rgba(col,.75),1.8,true);
      if(Math.abs(x)>4)arrow(c,X(0),level,X(x),level,col,3,11);
      point(c,X(x),level,col,6);
    };
    track(pos,axisY-68,refColor);
    if(person)track(P,axisY-28,y);
  }
  mount('frame',(c,{n,p})=>{
    const t=5*phase(p,0,.84);
    const heading=[
      tr('月台看列車','Train seen from the platform'),
      tr('列車上看人','Person seen from the train'),
      tr('月台看人','Person seen from the platform'),
      tr('同一時刻，兩個座標系','Two frames at the same instant')
    ][n-1];
    title(c,heading+'     t = '+show(t,1)+' s');
    if(n===4){
      view(c,t,false,212,true);view(c,t,true,398,true);
    }else{
      view(c,t,n===2,270,n!==1);
      text(c,['x = 20t','x′ = −2t','x = 20t + (−2t) = 18t'][n-1],480,377,32,n===1?b:y);
    }
    result(c,[
      '20 m/s × 5 s = +100 m',
      '(−2 m/s) × 5 s = −10 m',
      '(20 − 2) m/s × 5 s = +90 m',
      'x = x′ + 20t      90 m = −10 m + 100 m'
    ][n-1]);
  });
})();
