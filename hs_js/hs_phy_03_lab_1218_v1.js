/* The shot is evaluated analytically, only on input. No independent animation clock. */
(() => {
  'use strict';
  const {w,y,g,d,o,b,rad,num,rgba,fitText,line,dot,path}=P03;
  const $=id=>document.getElementById(id),c=$('basket-plot').getContext('2d');
  const bounds={angle:[25,70],speed:[80,100]},initial={angle:45,speed:94};
  const state={...initial};
  let saved=null;
  const X=x=>50+54*x,Y=h=>390-54*h;
  function solve({angle,speed}){
    const ux=speed/10*Math.cos(rad(angle)),uy=speed/10*Math.sin(rad(angle));
    const t=6/ux, land=(uy+Math.sqrt(uy*uy+39.2))/9.8;
    const at=s=>[X(ux*s),Y(2+uy*s-4.9*s*s)];
    const error=uy*t-4.9*t*t-1.05,vy=uy-9.8*t;
    return {t,land,at,error,vy,hit:Math.abs(error)<=.05 && vy<0,ux};
  }
  const settings=s=>s.angle+'°   ·   '+num(s.speed/10,1)+' m/s';
  function draw(){
    const {t,land,at,error,vy,hit,ux}=solve(state);
    c.clearRect(0,0,960,422);
    for(let j=0;j<=6;j+=2){
      line(c,50,Y(j),595,Y(j),rgba(d,.35),1);
      fitText(c,''+j,27,Y(j),22,d);
    }
    for(let j=0;j<=9;j+=3){
      line(c,X(j),390,X(j),30,rgba(d,.25),1);
      fitText(c,j+' m',X(j),405,22,d);
    }
    fitText(c,'y (m)',55,32,22,d);
    line(c,50,390,595,390,d,2);
    const rim=Y(3.05),D=X(6);
    line(c,D,30,D,389,b,2,true);line(c,D-16,rim,D+16,rim,o,5);
    line(c,D+16,rim-44,D+16,rim+5,d,4);
    line(c,D-12,rim,D-8,rim+20,d);line(c,D+12,rim,D+8,rim+20,d);
    if(saved){
      const alt=solve(saved);
      path(c,alt.at,0,Math.min(alt.land,10/alt.ux),b,3,true);
    }
    path(c,at,0,Math.min(land,10/ux),hit?g:y,4);
    dot(c,...at(0),w,7);dot(c,...at(Math.min(t,land)),hit?g:y,8);
    line(c,613,32,613,392,rgba(d,.35));
    const row=(i,s,col=w)=>fitText(c,s,786,47+i*54,25,col,316);
    row(0,settings(state),hit?g:y);
    row(1,t>land?tr('落地位置','Landing position'):tr('到達籃框正上或正下方','At the hoop’s x position'),d);
    if(t>land){
      row(2,'x = '+num(land*ux)+' m',o);
      row(3,'y = 0 m');
    }else{
      row(2,'y = '+num(error+3.05,3)+' m');row(3,'vᵧ = '+num(vy)+' m/s',o);
    }
    row(4,'g = 9.8 m/s²',d);
    if(saved){
      row(5,tr('保留的軌跡（虛線）','Saved path (dashed)'),b);
      row(6,settings(saved),b);
    }
    const label=t>land?tr('球在籃框前已落地','The ball lands short'):
      vy>=0?tr('球還沒開始下降','The ball has not started descending'):
      hit?tr('命中','Basket'):error>0?tr('太高','Too high'):tr('太低','Too low');
    $('readout').textContent=label+(t>land?'':'　'+tr('高度誤差 ','Height error ')+(error>0?'+':'')+num(error*100,1)+' cm');
    $('readout').style.color=hit?g:y;
    $('angle').textContent=state.angle+'°';$('speed').textContent=num(state.speed/10,1)+' m/s';
    $('clearShot').disabled=!saved;
    document.querySelectorAll('#basket .adjust').forEach(el=>{
      const {key,delta}=el.dataset;
      el.disabled=state[key]===bounds[key][+delta>0?1:0];
      el.setAttribute('aria-label',(key==='angle'?tr('仰角','Angle'):tr('速率','Speed'))+' '+el.textContent+(key==='speed'?' m/s':''));
    });
  }
  document.querySelectorAll('#basket .adjust').forEach(el=>el.onclick=()=>{
    state[el.dataset.key]+=Number(el.dataset.delta);draw();
  });
  $('saveShot').onclick=()=>{saved={...state};draw()};
  $('clearShot').onclick=()=>{saved=null;draw()};
  $('resetShot').onclick=()=>{saved=null;Object.assign(state,initial);draw()};
  document.addEventListener('langchange',draw);
  document.addEventListener('motiontab',draw);
  document.fonts.ready.then(draw);
  draw();
})();
