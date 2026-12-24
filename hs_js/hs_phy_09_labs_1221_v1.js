/* 五座動手做：每座都要學生自己調整變因，再比對預測。 */
(()=>{
  'use strict';
  const {b,o,y,g,d,w,num,clamp,rgba,fitText:t,line,vec,dot,cart,ball,collide,velTag}=P09;
  const $=id=>document.getElementById(id);
  const ctx=id=>$(id).getContext('2d');
  const clear=(c,h)=>{c.fillStyle=W5.COL.bg;c.fillRect(0,0,960,h)};
  const M=v=>String(v).replace('-','−');
  function spin(key,list,state,repaint,fmt){
    const down=$(key+'-down'),up=$(key+'-up'),val=$(key+'-value');
    const upd=()=>{val.textContent=fmt(list[state[key]]);down.disabled=state[key]<=0;up.disabled=state[key]>=list.length-1};
    down.onclick=()=>{state[key]--;upd();repaint()};up.onclick=()=>{state[key]++;upd();repaint()};
    upd();return upd;
  }
  const resets=[];
  document.getElementById('mode-student').addEventListener('click',()=>resets.forEach(f=>f()));
  document.addEventListener('motiontab',()=>resets.forEach(f=>f()));
  const G=9.8;

  /* ── 1 碰撞慢動作 ── */
  (()=>{
    const c=ctx('lab1'),M1=[1,2,3,4],M2=[1,2,3,4],U=[2,3,4,5,6],SP=[1,.5,.25],S={a1:1,b1:1,u1:2,sp1:1},SC=14,TOT=3.6;
    let upds,t0=null,tt=0,raf=0;
    function paint(){
      const m1=M1[S.a1],m2=M2[S.b1],u=U[S.u1],wa=56+10*m1,wb=56+10*m2;
      const r=collide(m1,m2,u,0,1,tt,80,330,(wa+wb)/2,SC),z=250;
      clear(c,330);
      line(c,30,z,640,z,d,3);
      cart(c,r.xa,z,wa,50,'A '+m1+' kg',b);cart(c,r.xb,z,wb,50,'B '+m2+' kg',o);
      velTag(c,r.xa,z-100,r.va,b,12);velTag(c,r.xb,z-100,r.vb,o,12);
      t(c,tr('時間 ','t = ')+num(tt,2)+' s',335,296,22,d,200);
      line(c,660,30,660,300,rgba(d,.3),2);
      const hit=r.after,K0=.5*m1*u*u,K1=.5*m1*r.v1**2+.5*m2*r.v2**2;
      t(c,'p：'+num(m1*u,0)+' → '+(hit?num(m1*r.v1+m2*r.v2,0):'?'),680,60,25,y,260,'left');
      t(c,"vA′ = "+(hit?M(num(r.v1,2)):'?'),680,112,25,b,260,'left');
      t(c,"vB′ = "+(hit?M(num(r.v2,2)):'?'),680,164,25,o,260,'left');
      t(c,'K：'+num(K0,1)+' → '+(hit?num(K1,1):'?')+' J',680,216,25,g,260,'left');
      t(c,hit?tr(r.v1>.005?'A 繼續前進':r.v1<-.005?'A 被彈回':'A 停下來','A '+(r.v1>.005?'keeps going':r.v1<-.005?'bounces back':'stops')):tr('先預測碰後的 A','Predict A first'),680,268,24,w,260,'left');
      const end=tt>=TOT;
      $('out1').textContent=end?tr('碰後 vA′ = '+M(num(r.v1,2))+'，vB′ = '+M(num(r.v2,2))+' m/s；動量與動能都沒有改變。','After: vA′ = '+M(num(r.v1,2))+', vB′ = '+M(num(r.v2,2))+' m/s. Momentum and kinetic energy are unchanged.'):tr('播放中…','Playing…');
    }
    function loop(ts){
      if(t0===null)t0=ts;tt=Math.min(TOT,(ts-t0)/1000*SP[S.sp1]*1.2);paint();
      raf=tt<TOT?requestAnimationFrame(loop):0;
    }
    function play(){cancelAnimationFrame(raf);t0=null;tt=0;paint();raf=requestAnimationFrame(loop)}
    const rep=$('lab1-replay');rep.onclick=play;
    const rp=()=>play();
    upds=[spin('a1',M1,S,rp,x=>'mA = '+x+' kg'),spin('b1',M2,S,rp,x=>'mB = '+x+' kg'),spin('u1',U,S,rp,x=>'uA = '+x+' m/s'),spin('sp1',SP,S,rp,x=>tr('速度 ','Speed ')+x+'×')];
    resets.push(()=>{S.a1=1;S.b1=1;S.u1=2;S.sp1=1;upds.forEach(f=>f());tt=TOT;paint()});
    document.addEventListener('langchange',paint);tt=TOT;paint();
  })();

  /* ── 2 量出恢復係數 ── */
  (()=>{
    const c=ctx('lab2'),MAT=[['黏土球','Clay ball',0],['硬塑膠球','Hard plastic ball',.5],['網球','Tennis ball',.7],['橡膠球','Rubber ball',.9]],HH=[.5,1,1.6,2],S={k2:1,h2:1},SCL=100,SPEED=.6;
    let upds,t0=null,tau=-1,done=null,raf=0;
    function hgt(tt,e,h0){
      const v0=Math.sqrt(2*G*h0),tf=v0/G;
      if(tt<tf)return h0*(1-(tt/tf)**2);
      let s=tt-tf,v=v0;
      for(let i=0;i<60;i++){v*=e;const T=2*v/G;if(!(T>1e-4))return 0;if(s<T)return v*s-.5*G*s*s;s-=T}
      return 0;
    }
    function paint(){
      const [nz,ne,e]=MAT[S.k2],nm=tr(nz,ne),h0=HH[S.h2],zg=300,r=14;
      clear(c,330);
      line(c,40,zg,560,zg,d,3);
      const hh=tau<0?h0:hgt(tau,e,h0);
      line(c,60,zg-r-h0*SCL,120,zg-r-h0*SCL,rgba(d,.6),2,true);t(c,'h = '+num(h0,1)+' m',142,zg-r-h0*SCL,21,d,100,'left');
      if(tau>=0){
        c.save();c.strokeStyle=rgba(b,.5);c.lineWidth=2;c.beginPath();
        const tf=Math.sqrt(2*h0/G),tmax=Math.min(tau,tf*2+4);
        for(let i=0;i<=200;i++){const tx=tmax*i/200,X=260+260*(tx/(tf*2.6)),Z=zg-r-hgt(tx,e,h0)*SCL;i?c.lineTo(X,Z):c.moveTo(X,Z)}
        c.stroke();c.restore();
        const X=260+260*(Math.min(tau,tf*2.6*1.0)/(tf*2.6));ball(c,Math.min(X,540),zg-r-hh*SCL,r,b);
      }else ball(c,260,zg-r-hh*SCL,r,b);
      line(c,580,30,580,300,rgba(d,.3),2);
      t(c,nm,600,52,25,w,330,'left');
      t(c,tr('落下 h = ','Drop h = ')+num(h0,1)+' m',600,100,24,w,330,'left');
      if(done){
        t(c,tr("彈起 h′ = ",'Rebound h′ = ')+num(done.hp,3)+' m',600,148,24,y,340,'left');
        t(c,'e = √(h′ ÷ h) = '+num(done.e,2),600,196,25,g,340,'left');
        t(c,tr('第 2 次彈起 = e⁴h = ','2nd rebound = e⁴h = ')+num(done.e**4*h0,3),600,244,22,o,350,'left');
      }else t(c,tr('按「放球」量出彈起高度','Press “Drop” to measure the rebound'),600,170,22,d,340,'left');
      $('out2').textContent=done?tr(nm+'：e ≈ '+num(done.e,2)+'。換一個高度再放一次，e 會不會改變？','The '+nm.toLowerCase()+': e ≈ '+num(done.e,2)+'. Change the height and drop again: does e change?'):tr('先預測彈起的高度，再放球驗證。','Predict the rebound height, then drop it.');
    }
    function loop(ts){
      if(t0===null)t0=ts;tau=(ts-t0)/1000*SPEED;
      const e=MAT[S.k2][2],h0=HH[S.h2],tf=Math.sqrt(2*h0/G);
      if(tau>=tf*2.6){tau=tf*2.6;done={hp:e*e*h0,e:e};paint();raf=0;return}
      paint();raf=requestAnimationFrame(loop);
    }
    function drop(){cancelAnimationFrame(raf);done=null;t0=null;tau=0;paint();raf=requestAnimationFrame(loop)}
    $('lab2-drop').onclick=drop;
    const rp=()=>{cancelAnimationFrame(raf);done=null;tau=-1;paint()};
    upds=[spin('k2',MAT,S,rp,x=>tr(x[0],x[1])),spin('h2',HH,S,rp,x=>'h = '+num(x,1)+' m')];
    resets.push(()=>{S.k2=1;S.h2=1;upds.forEach(f=>f());rp()});
    document.addEventListener('langchange',()=>{upds.forEach(f=>f());paint()});paint();
  })();

  /* ── 3 質心系看損失的動能 ── */
  (()=>{
    const c=ctx('lab3'),A=[1,2,3],B=[1,2,3,4],U=[2,3,4,6],E=[1,.5,0],S={a3:1,b3:1,u3:2,e3:0};let seen=new Map(),upds;
    function paint(){
      const m1=A[S.a3],m2=B[S.b3],u=U[S.u3],e=E[S.e3],Mt=m1+m2,mu=m1*m2/Mt;
      const K=.5*m1*u*u,Kc=m1*m1*u*u/(2*Mt),Kr=.5*mu*u*u,Kr2=Kr*e*e,lost=Kr-Kr2,hit=Math.abs(lost-9)<1e-9;
      if(hit)seen.set([m1,m2,u,e].join(','),[m1,m2,u,e]);
      clear(c,330);
      const sc=7,x0=40;
      t(c,tr('碰前','Before'),x0,60,23,d,80,'left');t(c,tr('碰後','After'),x0,150,23,d,80,'left');
      line(c,x0+80,60,x0+80+Kc*sc,60,b,26);line(c,x0+80+Kc*sc,60,x0+80+K*sc,60,y,26);
      line(c,x0+80,150,x0+80+Kc*sc,150,b,26);line(c,x0+80+Kc*sc,150,x0+80+(Kc+Kr2)*sc,150,y,26);
      if(lost>0)line(c,x0+80+(Kc+Kr2)*sc,150,x0+80+K*sc,150,o,26);
      t(c,tr('K總 = ','K total = ')+num(K,1)+' J',x0+80+K*sc+14,60,22,w,200,'left');
      t(c,tr('損失 ','Lost ')+num(lost,2)+' J',x0+80+K*sc+14,150,24,lost>0?o:g,200,'left');
      t(c,tr('質心整體 ','CM bulk ')+num(Kc,1),x0+80,100,21,b,200,'left');t(c,tr('相對 ','Relative ')+num(Kr,1),x0+80+Kc*sc+(Kr*sc>140?0:0)+160,100,21,y,200,'left');
      line(c,40,200,700,200,rgba(d,.3),2);
      t(c,'μ = '+m1+'×'+m2+' ÷ '+Mt+' = '+num(mu,2)+' kg',40,236,24,w,360,'left');
      t(c,'ΔK = ½ μ u² (1 − e²) = '+num(lost,2)+' J',40,284,25,y,520,'left');
      line(c,730,30,730,300,rgba(d,.3),2);
      t(c,tr('目標：損失 9 J','Goal: lose 9 J'),750,50,24,g,200,'left');
      t(c,tr('已找到 ','Found ')+seen.size,750,92,22,d,200,'left');
      [...seen.values()].slice(0,6).forEach(([a,b2,uu,ee],i)=>t(c,a+', '+b2+', '+uu+', e='+ee,750,132+i*32,21,w,200,'left'));
      $('out3').textContent=hit?tr('損失剛好 9 J！','Exactly 9 J lost!'):tr('損失 '+num(lost,2)+' J。調整 mA、mB、uA 與 e，找出 9 J 的組合。','Lost '+num(lost,2)+' J. Tune mA, mB, uA and e to find 9 J.');
    }
    upds=[spin('a3',A,S,paint,x=>'mA = '+x+' kg'),spin('b3',B,S,paint,x=>'mB = '+x+' kg'),spin('u3',U,S,paint,x=>'uA = '+x+' m/s'),spin('e3',E,S,paint,x=>'e = '+x)];
    resets.push(()=>{S.a3=1;S.b3=1;S.u3=2;S.e3=0;seen=new Map();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 4 轉盤與角動量 ── */
  (()=>{
    const c=ctx('lab4'),I=[2,3,4,6],T=[2,4,6,8],D=[1,2,3,4,5,6],S={i4:0,t4:0,d4:0};let upds,seen=new Map(),ang=0,tl=0;
    function paint(){
      const Iv=I[S.i4],tau=T[S.t4],dt=D[S.d4],L=tau*dt,om=L/Iv,hit=Math.abs(om-4)<1e-9;
      if(hit)seen.set([Iv,tau,dt].join(','),[Iv,tau,dt]);
      clear(c,330);
      const X=170,Z=170,R=50+12*Iv;
      c.save();c.strokeStyle=b;c.lineWidth=6;c.beginPath();c.arc(X,Z,R,0,2*Math.PI);c.stroke();c.restore();
      for(let i=0;i<3;i++){const a=-ang+i*2*Math.PI/3;line(c,X,Z,X+R*Math.cos(a),Z+R*Math.sin(a),b,4)}
      dot(c,X,Z,w,8);t(c,'I = '+Iv,X,Z+R+30,23,w,120);
      line(c,370,30,370,300,rgba(d,.3),2);
      t(c,tr('力矩 τ = ','Torque τ = ')+tau+' N·m',390,56,24,o,260,'left');t(c,tr('作用 Δt = ','Duration Δt = ')+dt+' s',390,100,24,o,260,'left');
      t(c,'L = τ Δt = '+L+' kg·m²/s',390,156,25,g,320,'left');
      t(c,'ω = L ÷ I = '+num(om,2)+' rad/s',390,206,25,y,320,'left');
      line(c,390,276,390+om*20,276,y,16);line(c,390+4*20,256,390+4*20,296,w,3);t(c,tr('目標 4','Goal 4'),390+80+40,246,21,w,90);
      line(c,720,30,720,300,rgba(d,.3),2);
      t(c,tr('已找到 ','Found ')+seen.size,740,52,22,d,200,'left');
      [...seen.values()].slice(0,7).forEach(([a,b2,cc],i)=>t(c,'I='+a+' τ='+b2+' Δt='+cc,740,92+i*34,21,w,210,'left'));
      $('out4').textContent=hit?tr('ω 剛好 4 rad/s！','ω is exactly 4 rad/s!'):tr('現在 ω = '+num(om,2)+' rad/s。預測要怎麼調，才會到 4 rad/s。','ω = '+num(om,2)+' rad/s now. Predict how to reach 4 rad/s.');
      return om;
    }
    function frame(ts){const om=paint();const dtm=tl?(ts-tl)/1000:0;tl=ts;ang+=om*dtm*.5;requestAnimationFrame(frame)}
    upds=[spin('i4',I,S,()=>{},x=>'I = '+x),spin('t4',T,S,()=>{},x=>'τ = '+x+' N·m'),spin('d4',D,S,()=>{},x=>'Δt = '+x+' s')];
    resets.push(()=>{S.i4=0;S.t4=0;S.d4=0;seen=new Map();upds.forEach(f=>f())});
    requestAnimationFrame(frame);
  })();

  /* ── 5 滑冰者收手 ── */
  (()=>{
    const c=ctx('lab5'),MM=[0,1,2,3],RR=[1,.75,.5,.25],S={m5:2,r5:0},W0=2;let upds,ang=0,tl=0,cyc=0,seen=new Map();
    function calc(){
      const m=MM[S.m5],r1=RR[S.r5],I0=1+2*m,L=I0*W0,I1=1+2*m*r1*r1,w1=L/I1;
      return {m,r1,I0,L,I1,w1,K0:.5*I0*W0*W0,K1:.5*I1*w1*w1};
    }
    function paint(ts){
      const o5=calc();
      if(o5.w1>=6)seen.set(o5.m+','+o5.r1,[o5.m,o5.r1]);
      const T=(cyc%5),r=T<1?1:T<2?1+(o5.r1-1)*(T-1):o5.r1,Iv=1+2*o5.m*r*r,om=o5.L/Iv;
      clear(c,330);
      const X=150,Z=170,S0=80;
      dot(c,X,Z,rgba(b,.35),22);c.save();c.strokeStyle=b;c.lineWidth=3;c.beginPath();c.arc(X,Z,22,0,2*Math.PI);c.stroke();c.restore();
      for(const s of [1,-1]){const px=X+s*r*S0*Math.cos(-ang),pz=Z+s*r*S0*Math.sin(-ang);line(c,X,Z,px,pz,w,5);dot(c,px,pz,o,6+4*o5.m)}
      t(c,'r = '+num(r,2)+' m',X,Z+S0+34,22,w,140);t(c,'ω = '+num(om,1)+' rad/s',X,Z-S0-30,22,y,160);
      line(c,330,30,330,300,rgba(d,.3),2);
      const X1=350;
      t(c,tr('手持重物 ','Weights ')+o5.m+' kg × 2',X1,50,23,w,300,'left');
      t(c,'I：'+num(o5.I0,2)+' → '+num(o5.I1,2),X1,98,24,y,300,'left');
      t(c,'L = Iω = '+num(o5.L,1)+tr('（不變）',' (unchanged)'),X1,146,24,g,330,'left');
      t(c,'ω：2 → '+num(o5.w1,2)+' rad/s',X1,194,25,y,300,'left');
      t(c,'K：'+num(o5.K0,1)+' → '+num(o5.K1,1)+' J',X1,242,24,o,300,'left');
      t(c,tr('肌肉作功 ','Muscle work ')+num(o5.K1-o5.K0,1)+' J',X1,284,22,d,300,'left');
      line(c,700,30,700,300,rgba(d,.3),2);
      t(c,tr('目標：ω ≥ 6','Goal: ω ≥ 6'),720,52,23,g,220,'left');t(c,tr('已找到 ','Found ')+seen.size,720,92,21,d,200,'left');
      [...seen.values()].slice(0,6).forEach(([a,b2],i)=>t(c,tr('重物 ','Mass ')+a+' kg，r = '+b2,720,132+i*32,20,w,220,'left'));
      $('out5').textContent=o5.w1>=6?tr('收手後 ω = '+num(o5.w1,2)+' rad/s，達到 6 以上。','ω = '+num(o5.w1,2)+' rad/s after pulling in; goal reached.'):tr('收手後 ω = '+num(o5.w1,2)+' rad/s。重物更重、手收得更近，ω 會更大。','ω = '+num(o5.w1,2)+' rad/s. A heavier weight and a closer pull give a larger ω.');
      return om;
    }
    function frame(ts){const om=paint(ts);const dtm=tl?Math.min(.1,(ts-tl)/1000):0;tl=ts;ang+=om*dtm*.35;cyc+=dtm;requestAnimationFrame(frame)}
    upds=[spin('m5',MM,S,()=>{cyc=0},x=>'m = '+x+' kg'),spin('r5',RR,S,()=>{cyc=0},x=>'r = '+x+' m')];
    resets.push(()=>{S.m5=2;S.r5=0;seen=new Map();cyc=0;upds.forEach(f=>f())});
    requestAnimationFrame(frame);
  })();
})();
