/* 五座動手做：每座都要學生自己調整變因，再比對預測。 */
(()=>{
  'use strict';
  const {b,o,y,g,d,w,num,rgba,fitText:t,line,vec,dot,ball,cart,ground}=P10;
  const $=id=>document.getElementById(id);
  const ctx=id=>$(id).getContext('2d');
  const clear=(c,h)=>{c.fillStyle=W5.COL.bg;c.fillRect(0,0,960,h)};
  const RAD=Math.PI/180;
  function spin(key,list,state,repaint,fmt){
    const down=$(key+'-down'),up=$(key+'-up'),val=$(key+'-value');
    const upd=()=>{val.textContent=fmt(list[state[key]]);down.disabled=state[key]<=0;up.disabled=state[key]>=list.length-1};
    down.onclick=()=>{state[key]--;upd();repaint()};up.onclick=()=>{state[key]++;upd();repaint()};
    upd();return upd;
  }
  const resets=[];
  document.getElementById('mode-student').addEventListener('click',()=>resets.forEach(f=>f()));
  document.addEventListener('motiontab',()=>resets.forEach(f=>f()));

  /* ── 1 斜拉箱子：找出正功、零功、負功 ── */
  (()=>{
    const c=ctx('lab1'),A=[0,30,37,53,60,90,120,150,180],S={a1:0};let seen=new Set(),upds;
    function paint(){
      const a=A[S.a1],W=500*Math.cos(a*RAD);
      if(a===0)seen.add('max');if(a===90)seen.add('zero');if(a>90)seen.add('neg');if(a===60)seen.add('250');
      clear(c,330);
      ground(c,250,35,440);cart(c,170,250,110,60,'',b);
      const px=225,pz=222,L=120;
      vec(c,px,pz,px+L*Math.cos(a*RAD),pz-L*Math.sin(a*RAD),y,6);
      t(c,'F = 50 N',px+L*Math.cos(a*RAD)*.5,pz-L*Math.sin(a*RAD)-18,22,y,120);
      vec(c,120,300,300,300,d,3);t(c,'d = 10 m',210,322,20,d,100);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,'θ = '+a+'°',500,56,28,w,260,'left');
      t(c,'W = 50 × 10 × cos'+a+'°',500,106,23,y,420,'left');
      t(c,'W = '+num(W,0)+' J',500,160,32,W>1?g:W<-1?o:w,420,'left');
      [['max',tr('W 最大','W maximum')],['zero',tr('W = 0','W = 0')],['neg',tr('W 為負','W negative')],['250',tr('W = 250 J','W = 250 J')]].forEach(([kk,lab],i)=>t(c,(seen.has(kk)?'✓ ':'□ ')+lab,500+(i%2)*200,222+Math.floor(i/2)*38,23,seen.has(kk)?g:d,190,'left'));
      $('out1').textContent=tr('θ = '+a+'°：W = '+num(W,0)+' J。','θ = '+a+'°: W = '+num(W,0)+' J.');
    }
    upds=[spin('a1',A,S,paint,x=>'θ = '+x+'°')];
    resets.push(()=>{S.a1=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 2 彈簧：找出作功 8 J 的組合 ── */
  (()=>{
    const c=ctx('lab2'),K=[100,200,400],X=[.1,.2,.3,.4,.5],S={k2:0,x2:0};let seen=new Set(),upds;
    function paint(){
      const kk=K[S.k2],x=X[S.x2],W=.5*kk*x*x;
      if(Math.abs(W-8)<1e-9)seen.add(kk+','+x);
      clear(c,330);
      const X0=70,Z0=270,fx=v=>X0+v*700,fz=f=>Z0-f*.9;
      line(c,X0,Z0,X0+380,Z0,d,2);line(c,X0,Z0,X0,Z0-230,d,2);
      t(c,'x（m）',X0+360,Z0+26,20,d,80);t(c,'F（N）',X0+36,Z0-236,20,d,80);
      [0,.2,.4].forEach(v=>t(c,String(v),fx(v),Z0+22,18,d,40));
      c.save();c.beginPath();c.moveTo(fx(0),Z0);c.lineTo(fx(x),fz(kk*x));c.lineTo(fx(x),Z0);c.closePath();c.fillStyle=rgba(y,.35);c.fill();c.restore();
      line(c,fx(0),Z0,fx(.5),fz(kk*.5),rgba(b,.9),3);dot(c,fx(x),fz(kk*x),y,8);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,'k = '+kk+' N/m　x = '+x+' m',500,56,24,w,440,'left');
      t(c,'F = kx = '+num(kk*x,0)+' N',500,104,24,b,440,'left');
      t(c,'W = ½ k x² = '+num(W,1)+' J',500,156,30,Math.abs(W-8)<1e-9?g:w,440,'left');
      t(c,tr('目標：找出作功 8 J 的兩組','Goal: find both pairs giving 8 J'),500,214,22,d,440,'left');
      [...seen].forEach((s,i)=>{const [a,b2]=s.split(',');t(c,'✓ k = '+a+'，x = '+b2,500,254+i*34,22,g,300,'left')});
      $('out2').textContent=Math.abs(W-8)<1e-9?tr('W = 8 J：三角形面積剛好是 8。','W = 8 J: the triangle area is exactly 8.'):tr('W = '+num(W,2)+' J。','W = '+num(W,2)+' J.');
    }
    upds=[spin('k2',K,S,paint,x=>'k = '+x),spin('x2',X,S,paint,x=>'x = '+x+' m')];
    resets.push(()=>{S.k2=0;S.x2=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 3 煞車：30 m/s 要多大的力才停得下來？ ── */
  (()=>{
    const c=ctx('lab3'),V=[10,15,20,25,30],F=[5000,10000,20000,30000],S={v3:0,f3:0};let ok=false,upds;
    function paint(){
      const v=V[S.v3],f=F[S.f3],K=.5*1000*v*v,dd=K/f;
      if(v===30&&dd<=20)ok=true;
      clear(c,330);
      const sc=Math.min(9,300/Math.max(dd,1));
      ground(c,230,35,440);
      const x0=60;line(c,x0+70,236,x0+70+Math.min(300,dd*sc),236,o,4);
      cart(c,x0+70,230,90,44,'1000 kg',b);
      line(c,x0+70+20*sc,200,x0+70+20*sc,248,w,3);t(c,'20 m',x0+70+20*sc,184,20,w,60);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,'v = '+v+' m/s　F = '+f+' N',500,56,23,w,460,'left');
      t(c,'K = ½ m v² = '+num(K/1000,0)+' kJ',500,104,23,y,460,'left');
      t(c,'d = K / F = '+num(dd,1)+' m',500,156,30,dd<=20?g:o,460,'left');
      t(c,(ok?'✓ ':'□ ')+tr('v = 30 m/s 在 20 m 內停下','Stop within 20 m from 30 m/s'),500,226,22,ok?g:d,460,'left');
      $('out3').textContent=tr('停車距離 '+num(dd,1)+' m。','Stopping distance '+num(dd,1)+' m.');
    }
    upds=[spin('v3',V,S,paint,x=>'v = '+x+' m/s'),spin('f3',F,S,paint,x=>'F = '+x+' N')];
    resets.push(()=>{S.v3=0;S.f3=0;ok=false;upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 4 斜面滑下：找出末速約 5.7 m/s ── */
  (()=>{
    const c=ctx('lab4'),TH=[15,30,45,60],MU=[0,.1,.2,.3],S={t4:0,m4:0};let ok=false,upds;
    function paint(){
      const th=TH[S.t4],mu=MU[S.m4],net=Math.sin(th*RAD)-mu*Math.cos(th*RAD),slide=net>0,v=slide?Math.sqrt(2*9.8*5*net):0;
      if(slide&&Math.abs(v-5.66)<=.1)ok=true;
      clear(c,330);
      const bx=40,bz=280,L=300,Lx=L*Math.cos(th*RAD),Lz=L*Math.sin(th*RAD);
      line(c,bx,bz,bx+Lx,bz,d,3);line(c,bx,bz-Lz,bx+Lx,bz,w,4);line(c,bx,bz-Lz,bx,bz,rgba(d,.5),2,true);
      ball(c,bx+Lx*.25,bz-Lz*.75-16,14,b);
      t(c,th+'°',bx+Lx-40,bz-10,20,d,60);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,'θ = '+th+'°　μ = '+mu,500,56,26,w,440,'left');
      t(c,'ΣW = m g L (sinθ − μ cosθ)',500,104,21,y,460,'left');
      t(c,slide?'v = '+num(v,2)+' m/s':tr('摩擦太大，不會滑下','Friction too large: no sliding'),500,156,slide?30:24,slide?g:o,460,'left');
      t(c,(ok?'✓ ':'□ ')+tr('找到 v ≈ 5.7 m/s','Found v ≈ 5.7 m/s'),500,226,22,ok?g:d,460,'left');
      t(c,'m = 2 kg　L = 5 m',500,272,20,d,460,'left');
      $('out4').textContent=slide?tr('θ = '+th+'°，μ = '+mu+'：v = '+num(v,2)+' m/s。','θ = '+th+'°, μ = '+mu+': v = '+num(v,2)+' m/s.'):tr('這組條件不會滑下。','No sliding with these values.');
    }
    upds=[spin('t4',TH,S,paint,x=>'θ = '+x+'°'),spin('m4',MU,S,paint,x=>'μ = '+x)];
    resets.push(()=>{S.t4=0;S.m4=0;ok=false;upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 5 引擎功率：誰能跑到 40 m/s？ ── */
  (()=>{
    const c=ctx('lab5'),PW=[10,20,40,60,80,100],S={p5:0};let ok=false,upds;
    function paint(){
      const P=PW[S.p5],vm=Math.cbrt(P/.00125)*1;
      if(vm>=39.999)ok=true;
      clear(c,330);
      const X0=60,Z0=270,fx=v=>X0+v*8,fz=pw=>Z0-pw*1.9;
      line(c,X0,Z0,X0+380,Z0,d,2);line(c,X0,Z0,X0,Z0-240,d,2);
      t(c,'v（m/s）',X0+350,Z0+48,20,d,100);t(c,'P（kW）',X0+40,Z0-246,20,d,90);
      [10,20,30,40].forEach(v=>t(c,String(v),fx(v),Z0+22,18,d,40));
      c.save();c.beginPath();for(let v=0;v<=46;v+=.5){const X=fx(v),Z=fz(.00125*v*v*v);v?c.lineTo(X,Z):c.moveTo(X,Z)}c.strokeStyle=o;c.lineWidth=4;c.stroke();c.restore();
      line(c,X0,fz(P),fx(vm),fz(P),y,3,true);dot(c,fx(vm),fz(P),y,8);line(c,fx(vm),Z0,fx(vm),fz(P),rgba(y,.6),2,true);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,'P = '+P+' kW',500,56,28,w,440,'left');
      t(c,tr('阻力 f = 1.25 v²','Drag f = 1.25 v²'),500,104,23,o,440,'left');
      t(c,'v<sub>max</sub> = '.replace(/<\/?sub>/g,'')+num(vm,1)+' m/s',500,156,30,vm>=39.999?g:w,440,'left');
      t(c,'= '+num(vm*3.6,0)+' km/h',500,196,24,d,440,'left');
      t(c,(ok?'✓ ':'□ ')+tr('找到能跑到 40 m/s 的功率','Found a power reaching 40 m/s'),500,262,21,ok?g:d,470,'left');
      $('out5').textContent=tr('功率 '+P+' kW：極速約 '+num(vm,1)+' m/s。','Power '+P+' kW: top speed about '+num(vm,1)+' m/s.');
    }
    upds=[spin('p5',PW,S,paint,x=>'P = '+x+' kW')];
    resets.push(()=>{S.p5=0;ok=false;upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();
})();
