(()=>{
  'use strict';
  const {b,o,y,g,d,w,num,fitText:t,line,vec,ramp,model}=P04;
  const $=id=>document.getElementById(id),c=$('rig').getContext('2d');
  const settings={mass:2,angle:30};
  let pick=null;
  function paint(){
    const {mass:m,angle:a}=settings, {dir,diff,T,a:acc}=model(m,a);
    const chosen=pick!==null;
    c.fillStyle=W5.COL.bg;c.fillRect(0,0,960,350);
    c.save();c.translate(10,-72);const {bx,bz}=ramp(c,a);
    if(chosen&&dir)vec(c,bx+60,bz-45*dir,bx+60,bz+45*dir,y);
    c.restore();
    t(c,'A = 4 kg',118,36,26,b);t(c,'B = '+num(m,1)+' kg',343,36,26,o);
    t(c,'θ = '+a+'°',157,316,25,w);
    line(c,563,28,563,322,d);
    t(c,tr('沿繩比較','Along the cord'),755,52,27,w);
    for(const [j,f,col,lbl] of [[0,39.2*Math.sin(a*Math.PI/180),b,'A  ·  mg sin θ'],[1,9.8*m,o,'B  ·  mg']]){
      t(c,lbl,596,105+95*j,23,col,180,'left');
      t(c,chosen?num(f)+' N':'?',920,105+95*j,24,col,138,'right');
      line(c,595,145+95*j,918,145+95*j,'#29453c',14);
      if(chosen)line(c,595,145+95*j,595+f*6.5,145+95*j,col,14);
    }
    t(c,chosen?'ΔF = '+num(diff)+' N':'g = 9.8 m/s²',755,294,25,y);
    $('mass-value').textContent='B = '+num(m,1)+' kg';$('angle-value').textContent='θ = '+a+'°';
    const msg=dir===0?tr('靜止','At rest'):dir>0?tr('B 下降','B falls'):tr('B 上升','B rises');
    $('result').textContent=chosen? (pick===dir?tr('答對了！','Correct! '):tr('再看兩邊的力。','Compare the forces. '))+msg+'　a = '+num(acc)+' m/s²　T = '+num(T)+' N':tr('B 向下為正。選擇方向，查看加速度和張力。','Take down as positive for B. Predict its motion to reveal a and T.');
    document.querySelectorAll('[data-pick]').forEach(btn=>{
      const on=Number(btn.dataset.pick)===pick;
      btn.classList.toggle('right',on&&pick===dir);btn.classList.toggle('wrong',on&&pick!==dir);
    });
    for(const [key,min,max] of [['mass',.5,5],['angle',10,65]]){
      $(key+'-down').disabled=settings[key]<=min;$(key+'-up').disabled=settings[key]>=max;
    }
  }
  for(const [key,step] of [['mass',.5],['angle',5]])for(const sign of [1,-1]){
    $(key+(sign>0?'-up':'-down')).onclick=()=>{settings[key]+=sign*step;pick=null;paint()};
  }
  document.querySelectorAll('[data-pick]').forEach(btn=>btn.onclick=()=>{pick=Number(btn.dataset.pick);paint()});
  document.addEventListener('langchange',paint);
  document.addEventListener('motiontab',()=>{pick=null;paint()});
  document.getElementById('mode-student').addEventListener('click',()=>{settings.mass=2;settings.angle=30;pick=null;paint()});
  paint();
})();

// Static feasibility: never display a negative tension as an actual cable force.
(()=>{
  'use strict';
  const {b,o,y,g,d,w,num,fitText:t,line,vec,dot}=P04;
  const $=id=>document.getElementById(id),c=$('bridge').getContext('2d');
  const pos={load:56,support:50};
  function draw(){
    const x=pos.load/10,r=pos.support/10;
    const moment=180*(r-3)+600*(r-x),left=moment/(r-1),right=780-left;
    const ok=moment>=-1e-8,slack=moment<=1e-8;
    const X=m=>60+96*m;
    c.fillStyle=W5.COL.bg;c.fillRect(0,0,960,300);
    line(c,60,33,636,33,d,5);
    for(const [m,col,label,F] of [[1,b,'L',left],[r,g,'R',right]]){
      line(c,X(m),33,X(m),156,d,3,label==='L'&&slack);
      t(c,label,X(m)-22,60,23,col);
      if(ok)vec(c,X(m),156,X(m),156-.15*F,col,5);
    }
    line(c,X(0),156,X(6),156,w,8);
    for(let j=0;j<=6;j++){
      line(c,X(j),146,X(j),156,d);
      if(j!==1&&Math.abs(r-j)>.24)t(c,String(j),X(j),125,22,d);
    }
    vec(c,X(3),156,X(3),183,y);t(c,'180 N',234,204,23,y);
    dot(c,X(x),156,o,7);vec(c,X(x),156,X(x),246,o,5);
    t(c,'600 N',X(x),270,23,o);
    line(c,688,23,688,278,d,2);
    t(c,tr('以右吊點取矩','Pivot at R'),819,54,26,w,239);
    if(ok){
      t(c,'T(L) = '+num(Math.max(0,left),1)+' N',818,124,23,b,241);
      t(c,'T(R) = '+num(right,1)+' N',818,180,23,g,241);
    }else{
      t(c,tr('右端將下傾','Right end tips'),818,122,25,o,237);
      t(c,num(-moment,1)+' N·m ↻',818,179,24,y,239);
    }
    t(c,'x = '+num(x,1)+' m',818,247,24,o);
    $('bridge-answer').textContent=!ok?tr('無法平衡。左索無法提供向下的力。','No balance. The left cable cannot push down.'):slack?tr('臨界位置，左索張力為零。','At the tipping threshold, left tension is zero.'):tr('兩索都有張力，橋板能保持水平。','Both cables are taut. The deck can stay level.');
    for(const [key,min,max,symbol] of [['load',30,60,'x'],['support',40,60,'R']]){
      $(key+'-value').textContent=symbol+' = '+num(pos[key]/10,1)+' m';
      $(key+'-down').disabled=pos[key]<=min;$(key+'-up').disabled=pos[key]>=max;
    }
  }
  for(const key of ['load','support'])for(const sign of [-1,1])$(key+(sign>0?'-up':'-down')).onclick=()=>{pos[key]+=sign;draw()};
  document.addEventListener('langchange',draw);
  $('mode-student').addEventListener('click',()=>{pos.load=56;pos.support=50;draw()});
  draw();
})();
