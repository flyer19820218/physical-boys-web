/* Each integral starts with its own initial value. Three graphs share one time axis. */
(() => {
  'use strict';
  const {w,d,b,y,o,g,arrow,rgba,phase,show,text,line,point,title,result,mount}=P02Art;
  const X=t=>130+70*t,A=a=>143-a*20,V=v=>296-v*18,S=x=>415-x*4;
  const velocity=t=>t<2?1+2*t:t<4?5:5-2*(t-4);
  const position=t=>t<2?2+t+t*t:t<4?8+5*(t-2):18+5*(t-4)-(t-4)**2;
  function axis(c,unit,Y,top,ticks,col){
    const y=Y(0);
    text(c,unit,48,(top+y)/2,22,col,85);
    arrow(c,130,y,570,y,d,2,9);arrow(c,130,unit[0]==='a'?185:y,130,top,d,2,9);
    for(const v of ticks)text(c,String(v).replace('-','−'),112,Y(v),22,d,48,'right');
  }
  function trace(c,f,Y,t,col,fill){
    c.save();c.beginPath();c.moveTo(X(0),Y(f(0)));
    for(let i=1;i<=120;i++){const u=i*t/120;c.lineTo(X(u),Y(f(u)))}
    c.lineWidth=3.5;c.strokeStyle=col;c.stroke();
    if(fill){c.lineTo(X(t),Y(0));c.lineTo(X(0),Y(0));c.closePath();c.fillStyle=rgba(col,.20);c.fill()}
    c.restore();
    for(let s=0;s<=t;s+=2)point(c,X(s),Y(f(s)),col,4);
    point(c,X(t),Y(f(t)),col,5);
  }
  mount('rebuild',(c,{n,p})=>{
    const time=6*phase(p,0,.86);
    title(c,[
      tr('加速度圖的帶號面積給出速度變化','Signed area under acceleration gives the velocity change'),
      tr('從初速開始，逐段加上速度變化','Add each velocity change to the initial velocity'),
      tr('速度圖的帶號面積給出位移','Signed area under velocity gives displacement'),
      tr('從初位置開始，逐段加上位移','Add each displacement to the initial position')
    ][n-1]);
    for(let i=0;i<=6;i+=2){
      line(c,X(i),95,X(i),418,rgba(d,.37),1.5,true);text(c,String(i),X(i),438,22,d);
    }
    text(c,'t (s)',603,437,22,d);
    axis(c,'a (m/s²)',A,87,[2,0,-2],b);
    axis(c,'v (m/s)',V,193,[5,1],y);
    axis(c,'x (m)',S,307,[24,18,8,2],g);
    [2,0,-2].forEach((a,i)=>{
      const start=2*i,stop=Math.min(start+2,n===1?time:6),color=a<0?o:b;
      if(stop<=start)return;
      c.fillStyle=rgba(color,.22);c.fillRect(X(start),A(0),X(stop)-X(start),A(a)-A(0));
      line(c,X(start),A(a),X(stop),A(a),color,4);
      if(stop===start+2&&a!==0)text(c,a>0?'+4':'−4',X(start+1),A(a/2),23,color);
    });
    trace(c,velocity,V,n===1?0:n<4?time:6,y,n>=3);
    trace(c,position,S,n===4?time:0,g,false);
    if(n>=3)for(let i=0;i<3;i++){
      if(n===4||time>=2*i+2)text(c,['6','10','6'][i],X(2*i+1),V(1.3),23,y);
    }
    line(c,X(time),91,X(time),417,rgba(w,.55),2,true);
    const row=(s,i,col=w)=>text(c,s,760,118+i*58,26,col,337);
    row('t = '+show(time)+' s',0,d);
    if(n===1){
      row('Δv = a Δt',1,b);row('2 × 2 = +4',2,b);row('0 × 2 = 0',3);row('−2 × 2 = −4',4,o);
      row('Δv = '+show(velocity(time)-1)+' m/s',5);
    }else if(n===2){
      row('v(0) = 1 m/s',1,y);row('1 + 4 = 5',2);row('5 + 0 = 5',3);row('5 − 4 = 1',4);
      row('v = '+show(velocity(time))+' m/s',5,y);
    }else if(n===3){
      row(tr('各段位移（m）','Displacements (m)'),1,y);row('(1 + 5) × 2 / 2 = 6',2);row('5 × 2 = 10',3);row('(5 + 1) × 2 / 2 = 6',4);
      row('Δx = '+show(position(time)-2)+' m',5,y);
    }else{
      row('x(0) = 2 m',1,g);row('2 + 6 = 8',2);row('8 + 10 = 18',3);row('18 + 6 = 24',4);
      row('x = '+show(position(time))+' m',5,g);
    }
    result(c,['Δv = (+4) + 0 + (−4) = 0 m/s','v (m/s)      1  →  5  →  5  →  1','Δx = 6 + 10 + 6 = 22 m','x (m)      2  →  8  →  18  →  24'][n-1],n===1?b:n===4?g:y);
  });
})();
