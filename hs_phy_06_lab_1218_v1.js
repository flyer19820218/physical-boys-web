(()=>{
  'use strict';
  const {w,d,b,y,o,g,num,t,line,vec,dot,pi,tau,G,rad,swing,orbit,limit,atAngle,curve,rgba}=P06;
  const $=id=>document.getElementById(id);
  // Store controls as integers so equality at the threshold is repeatable.
  function lab(id,params,paint){
    const c=$(id).getContext('2d'),state={};
    function refresh(){
      c.fillStyle=W5.COL.bg;c.fillRect(0,0,960,354);
      const data={};
      for(const [key,min,max,step,initial,divisor,unit] of params){
        const v=state[key];
        $(key+'-down').disabled=v<=min;$(key+'-up').disabled=v>=max;
        data[key]=v/divisor;
        $(key+'-value').textContent=num(data[key],divisor===1?0:1)+unit;
      }
      $(id+'-answer').textContent=paint(c,data);
    }
    function reset(){for(const [key,,,,initial] of params)state[key]=initial;refresh()}
    for(const [key,min,max,step] of params)for(const sign of [-1,1]){
      $(key+(sign>0?'-up':'-down')).onclick=()=>{state[key]=Math.max(min,Math.min(max,state[key]+sign*step));refresh()};
    }
    document.addEventListener('langchange',refresh);document.addEventListener('resetlabs',reset);reset();
  }
  lab('launch',[['speed',10,110,1,40,10,' m/s'],['radius',5,20,1,10,10,' m']],(c,{speed:v,radius:r})=>{
    // Compare squared speeds in integer units: (10v)^2 and 98(10r).
    const q=Math.round(100*v*v)/Math.round(980*r),{kind,end}=limit(q);
    const [X,Z]=orbit(c,216,174,126,end),u=atAngle(q,end,r);
    if(kind==='slack')vec(c,X,Z,X+Math.cos(end)*64,Z-Math.sin(end)*64,o);
    t(c,'r = '+num(r,1)+' m',80,35,22,d);t(c,'B',216,330,22,y);
    if(kind!=='loop')dot(c,216,300,w,6);
    line(c,417,30,417,324,rgba(d,.45));
    t(c,tr('最低點初速','Bottom speed')+'  '+num(v,1)+' m/s',685,43,27,w,477);
    t(c,'q = v² / (gr) = '+num(q,3),685,101,25,b);
    t(c,tr('完整繞圈門檻','Loop threshold')+'  '+num(Math.sqrt(5*G*r))+' m/s',685,162,25,g,487);
    const full=kind==='loop';
    t(c,full?tr('最高點速率','Top speed'):tr('沿圓弧轉過的角度','Arc swept'),685,226,23,d);
    t(c,full?num(atAngle(q,pi,r).v)+' m/s':num(end*180/pi,2)+'°',685,280,28,y);
    if(full)return q===5?tr('恰好繞完。最高點的張力為零。','Just enough. Tension is zero at the top.'):tr('可以繞完。最高點的繩張力仍為正。','Full loop. Tension stays positive even at the top.');
    if(kind==='turn')return tr('球先停下再折返，沒有越過水平線。','The ball turns back at or below the horizontal.');
    return tr('繩子先鬆，球沿切線方向離開圓弧。','The cord goes slack. The ball leaves tangentially. ')+ ' v = '+num(u.v)+' m/s';
  });
  lab('compare',[['angle',5,80,5,5,1,'°'],['length',5,30,1,10,10,' m']],(c,{angle,length})=>{
    const model=swing(angle),scale=Math.sqrt(length/G),T0=tau*scale,T=model.period*scale;
    const left=98,width=813;
    for(let j=0;j<=4;j++){
      const x=left+width*j/4;
      line(c,x,78,x,267,rgba(d,.4),2,true);
      t(c,num(j*T0/2,2),x,298,22,d);
    }
    line(c,left,173,left+width,173,d,2);
    for(const [s,z] of [[angle+'°',87],['0°',173],['−'+angle+'°',259]])t(c,s,48,z,22,d);
    t(c,tr('完整模型','Full model')+'  T = '+num(T,3)+' s',249,37,25,b,442);
    t(c,tr('小角度近似','Small angle')+'  T₀ = '+num(T0,3)+' s',711,37,25,y,454);
    curve(c,1,f=>[left+width*f,173-86*model.theta(2*tau*f)/rad(angle)],b,5);
    curve(c,1,f=>[left+width*f,173-86*Math.cos(2*tau*f)],y,3,true);
    t(c,'t (s)',505,331,22,w);
    const correction=rad(angle)**2/16;
    return [
      tr('相對於 T₀，修正公式增加 ','Increase over T₀ · correction ')+num(100*correction,2)+'%'+
        ' ('+num(T0*(1+correction),3)+' s)   '+tr('完整模型增加 ','full model ')+num(100*(T-T0)/T0,2)+'%',
      tr('小角度公式低估 ','Small-angle shortfall ')+num(T-T0,4)+' s    '+
        tr('相對誤差（以 T 為基準）','Relative error vs. T ')+num((T-T0)*100/T,3)+'%'
    ].join('\n');
  });
})();
