/* Three constant-acceleration intervals. Position and velocity are analytic,
   independent of frame rate, seeking direction and the size of the canvas. */
(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const canvas=$('motion-lab'),c=canvas.getContext('2d');
  const {w,d,b,y,o,g,line,point,text,rgba}=P02Art;
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const X=t=>134+96*t, A=a=>156-13*a;
  const defaults=[2,0,-2,0,0];
  let p=defaults.slice(), t=0, running=false, last=null, selected=-1, pointer=null;
  const fmt=(v,n=1)=>(Math.abs(v)<1e-9?0:v).toFixed(n).replace('-','−');
  function state(time){
    let x=p[3],v=p[4];
    for(let i=0;i<3;i++){
      const h=clamp(time-2*i,0,2);
      x+=v*h+p[i]*h*h/2;
      v+=p[i]*h;
    }
    return {x,v,a:p[Math.min(2,Math.floor(time/2))]};
  }
  function bounds(){
    const times=[0,2,4,6];
    for(let i=0;i<3;i++){
      const a=p[i],u=state(2*i).v;
      if(a && -u/a>0 && -u/a<2)times.push(2*i-u/a);
    }
    const samples=times.map(state);
    function range(key,limit){
      const values=samples.map(q=>q[key]);
      const step=key==='v'?2:4;
      return [Math.floor(Math.min(0,...values)/step)*step,Math.ceil(Math.max(limit,...values)/step)*step];
    }
    return [range('v',4),range('x',24)];
  }
  function car(x){
    c.save();c.translate(x,53);
    c.fillStyle=g;c.beginPath();c.roundRect(-21,-10,42,13,4);c.fill();
    c.beginPath();c.moveTo(-13,-10);c.lineTo(-7,-19);c.lineTo(8,-19);c.lineTo(16,-10);c.fill();
    for(const dx of [-13,13])point(c,dx,3,w,4);
    c.restore();
  }
  function plot(field,color,label,top,range,now){
    const [low,high]=range, Y=v=>top+89-89*(v-low)/(high-low);
    text(c,label,62,top+43,22,color,116);
    for(const v of new Set([low,high,0])){
      line(c,X(0),Y(v),X(6),Y(v),v===0?d:rgba(d,.22),v===0?1.8:1);
      if(v!==0 || (low===0 || high===0 || Math.min(Math.abs(Y(low)-Y(0)),Math.abs(Y(high)-Y(0)))>23))text(c,fmt(v,0),121,Y(v),22,d,55,'right');
    }
    if(field==='x')line(c,X(0),Y(24),X(6),Y(24),rgba(g,.72),2,true);
    function trace(stop,alpha){
      c.save();c.beginPath();c.moveTo(X(0),Y(state(0)[field]));
      for(let j=1;j<stop*40;j++)c.lineTo(X(j/40),Y(state(j/40)[field]));
      c.lineTo(X(stop),Y(state(stop)[field]));
      c.strokeStyle=rgba(color,alpha);c.lineWidth=3.5;c.stroke();
      if(field==='v' && alpha===1){
        c.lineTo(X(stop),Y(0));c.lineTo(X(0),Y(0));c.closePath();
        c.fillStyle=rgba(y,.12);c.fill();
      }
      c.restore();
    }
    trace(6,.45);trace(t,1);
    point(c,X(t),Y(now[field]),color,6);
    text(c,field+' = '+fmt(now[field],2),839,top+35,26,color,206);
    text(c,field==='v'?'m/s':'m',839,top+69,22,d);
  }
  function draw(){
    const now=state(t),[vr,xr]=bounds();
    const road=x=>X(0)+576*(x-xr[0])/(xr[1]-xr[0]);
    c.fillStyle='#0d201a';c.fillRect(0,0,960,570);
    text(c,tr('位置','Position'),62,45,22,g,118);
    line(c,X(0)-22,60,X(6)+22,60,d,2);
    const dest=road(24);
    line(c,dest,13,dest,68,y,2,true);
    text(c,'24 m',dest+(dest>625?-40:40),18,22,y);
    car(road(now.x));
    text(c,'t = '+fmt(t,2)+' s',839,44,26,w);
    for(let j=0;j<=6;j++){
      line(c,X(j),92,X(j),447,rgba(d,j%2?.16:.4),1,j%2===1);
      text(c,String(j),X(j),472,22,d);
    }
    text(c,'t (s)',62,472,22,d);
    text(c,'a (m/s²)',56,156,22,b,102);
    for(let v=-4;v<=4;v+=2){
      line(c,X(0),A(v),X(6),A(v),v?rgba(d,.23):d,v?1:2);
      if(v%4===0)text(c,fmt(v,0),122,A(v),22,d,42,'right');
    }
    for(let i=0;i<3;i++){
      const a=p[i],xx=X(2*i),cy=A(a),col=a<0?o:b;
      c.fillStyle=rgba(col,.16);c.fillRect(xx,A(0),192,cy-A(0));
      line(c,xx,cy,xx+192,cy,col,4);
      if(selected===i)point(c,xx+96,cy,w,14);
      point(c,xx+96,cy,col,10);
      text(c,(a>0?'+':'')+fmt(a,0),xx+135,cy+(a>0?19:-19),22,col);
    }
    text(c,'a = '+fmt(now.a,0),839,143,26,now.a<0?o:b);
    text(c,'m/s²',839,177,22,d);
    plot('v',y,'v (m/s)',230,vr,now);
    plot('x',g,'x (m)',356,xr,now);
    line(c,X(t),87,X(t),447,rgba(w,.7),1.8,true);
    point(c,X(t),447,w,7);
    for(const [index,x,letter,units,col] of [[3,32,'x(0)','m',g],[4,509,'v(0)','m/s',y]]){
      const lo=x+12,hi=x+396,limit=index===3?10:6;
      text(c,letter+' = '+fmt(p[index],0)+' '+units,x+204,511,23,col);
      line(c,lo,546,hi,546,d,3);
      line(c,(lo+hi)/2,537,(lo+hi)/2,555,d,2);
      const xx=lo+(p[index]+limit)/(2*limit)*(hi-lo);
      if(index===selected)point(c,xx,546,w,14);
      point(c,xx,546,col,10);
    }
  }
  function refresh(){
    const end=state(6),atGoal=end.x===24,stopped=end.v===0;
    const status=atGoal&&stopped?tr('✓ 準時停在終點','✓ Stopped on target'):
      atGoal?tr('到達終點，仍在移動','On target, still moving'):
      tr('位置差 ','Position error ')+(end.x>24?'+':'')+fmt(end.x-24,0)+' m';
    const ends=[0,2,4,6].map(state);
    const changes=ends.slice(1).map((s,i)=>s.x-ends[i].x);
    $('segments').innerHTML=changes.map((dx,i)=>
      '<tr>'+[2*i+'–'+(2*i+2),ends[i].v,p[i],dx,ends[i+1].x]
        .map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('');
    $('endSum').textContent='x(6) = '+fmt(p[3],0)+changes.map(dx=>
      (dx<0?' − ':' + ')+Math.abs(dx)).join('')+' = '+fmt(end.x,0)+' m';
    $('labResult').textContent='x(6) = '+fmt(end.x,0)+' m　 v(6) = '+fmt(end.v,0)+' m/s　'+status;
    $('runLab').textContent=running?tr('暫停','Pause'):t>=6?tr('重播','Replay'):t>0?tr('繼續','Resume'):tr('播放','Play');
    canvas.setAttribute('aria-label',tr('三段加速度與運動圖','Three intervals of motion')+' '+p.slice(0,3).join(', ')+' m/s², x(0) = '+p[3]+' m, v(0) = '+p[4]+' m/s, t = '+fmt(t,2)+' s');
    draw();
  }
  function stop(){running=false;last=null}
  function seek(time){stop();t=clamp(time,0,6);refresh()}
  function toggle(){
    if(running)stop();
    else {if(t>=6)t=0;running=true;last=null}
    refresh();
  }
  // The W5 renderer already runs while this tab is active, including at step stops.
  const register=W5.register;
  W5.register=function(key,spec){
    if(key!=='rebuild')return register(key,spec);
    register(key,{...spec,draw(ctx,s){
      spec.draw(ctx,s);
      if(!running)return;
      const stamp=performance.now();
      if(last!==null)t=Math.min(6,t+(stamp-last)/1000);
      last=stamp;
      if(t>=6){stop();refresh()}else draw();
    }});
  };
  $('runLab').onclick=toggle;
  $('rewindLab').onclick=()=>seek(0);
  $('backLab').onclick=()=>seek(t-1);
  $('forwardLab').onclick=()=>seek(t+1);
  $('resetLab').onclick=()=>{p=defaults.slice();selected=-1;seek(0)};
  const local=e=>{
    const box=canvas.getBoundingClientRect();
    return [(e.clientX-box.left)*960/box.width,(e.clientY-box.top)*570/box.height];
  };
  function change(e){
    if(pointer!==e.pointerId)return;
    const [x,h]=local(e);
    if(selected<0)t=clamp(Math.round((x-134)*100/96)/100,0,6);
    else if(selected<3)p[selected]=clamp(Math.round((156-h)/13),-4,4);
    else {
      const limit=selected===3?10:6,lo=selected===3?44:521;
      p[selected]=clamp(Math.round(((x-lo)/192-1)*limit),-limit,limit);
    }
    refresh();
  }
  canvas.addEventListener('pointerdown',e=>{
    if(pointer!==null||e.button!==0)return;
    const [x,h]=local(e);
    selected=h>=492?(x<480?3:4):h>=84&&h<218&&x>=134&&x<=710?clamp(Math.floor((x-134)/192),0,2):-1;
    pointer=e.pointerId;canvas.setPointerCapture(pointer);stop();change(e);
  });
  canvas.addEventListener('pointermove',change);
  for(const event of ['lostpointercapture','pointercancel','pointerup'])canvas.addEventListener(event,e=>{if(pointer===e.pointerId)pointer=null});
  canvas.addEventListener('keydown',e=>{
    if(/^[1-5]$/.test(e.key)){selected=Number(e.key)-1;refresh()}
    else if(e.key===' ')toggle();
    else if(e.key==='ArrowLeft'||e.key==='ArrowRight')seek(Math.round((t+(e.key==='ArrowLeft'?-.1:.1))*10)/10);
    else if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      stop();if(selected<0)selected=0;
      const limit=[4,4,4,10,6][selected];
      p[selected]=clamp(p[selected]+(e.key==='ArrowUp'?1:-1),-limit,limit);
      refresh();
    }else return;
    e.preventDefault();
  });
  document.addEventListener('langchange',refresh);
  document.addEventListener('motiontab',()=>{if(currentTab!=='tab2'){stop();pointer=null;refresh()}});
  document.addEventListener('visibilitychange',()=>{last=null});
  refresh();
})();
