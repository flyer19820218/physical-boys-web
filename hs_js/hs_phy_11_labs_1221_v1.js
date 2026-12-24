/* 五座動手做：每座都要學生自己調整變因，再比對預測。 */
(()=>{
  'use strict';
  const {b,o,y,g,d,w,k,num,rgba,fitText:t,line,vec,dot,ball,ground,spring}=P11;
  const $=id=>document.getElementById(id);
  const ctx=id=>$(id).getContext('2d');
  const clear=(c,h)=>{c.fillStyle=W5.COL.bg;c.fillRect(0,0,960,h)};
  const G=9.8;
  function spin(key,list,state,repaint,fmt){
    const down=$(key+'-down'),up=$(key+'-up'),val=$(key+'-value');
    const upd=()=>{val.textContent=fmt(list[state[key]]);down.disabled=state[key]<=0;up.disabled=state[key]>=list.length-1};
    down.onclick=()=>{state[key]--;upd();repaint()};up.onclick=()=>{state[key]++;upd();repaint()};
    upd();return upd;
  }
  const resets=[];
  document.getElementById('mode-student').addEventListener('click',()=>resets.forEach(f=>f()));
  document.addEventListener('motiontab',()=>resets.forEach(f=>f()));
  const bar=(c,x,z,wd,val,scale,col,label,txt)=>{
    c.fillStyle='#29453c';c.fillRect(x,z-24,wd,24);
    const L=Math.max(0,Math.min(wd,val*scale));c.fillStyle=col;c.fillRect(x,z-24,L,24);
    t(c,label,x-12,z-12,22,col,70,'right');t(c,txt,x+wd+14,z-12,22,col,130,'left');
  };

  /* ── 1 零點與位能 ── */
  (()=>{
    const c=ctx('lab1'),Z=[0,1,2,3],H=[0,1,2,3,4],S={z1:0,h1:2};let seen=new Set(),upds;
    function paint(){
      const z0=Z[S.z1],h=H[S.h1],U=2*G*(h-z0);
      if(Math.abs(U)<1e-9)seen.add('zero');if(U<-1e-9)seen.add('neg');if(Math.abs(U-39.2)<1e-6)seen.add('39');
      clear(c,330);
      const gz=300,sc=52,hz=m=>gz-m*sc;
      ground(c,gz,35,440);
      line(c,60,hz(z0),360,hz(z0),y,3,true);t(c,tr('零點 ','zero level ')+z0+' m',210,hz(z0)-14,20,y,200);
      ball(c,200,hz(h)-18,18,o,'2');
      line(c,100,hz(h),100,hz(z0),b,3);
      t(c,'h = '+h+' m',130,hz(h),22,d,110,'left');
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,'U = m g (h − h₀)',500,56,26,w,420,'left');
      t(c,'= 2 × 9.8 × ('+h+' − '+z0+')',500,106,25,d,430,'left');
      t(c,'U = '+num(U,1)+' J',500,160,32,U<0?k:o,420,'left');
      [['zero',tr('讓 U = 0','Make U = 0')],['neg',tr('讓 U 為負','Make U negative')],['39',tr('讓 U = 39.2 J','Make U = 39.2 J')]].forEach(([kk,lb],i)=>t(c,(seen.has(kk)?'✓ ':'□ ')+lb,500,214+i*38,23,seen.has(kk)?g:d,420,'left'));
      $('out1').textContent=tr('零點在 '+z0+' m，高度 '+h+' m：U = '+num(U,1)+' J。換零點，U 會變，位能差不變。','Zero at '+z0+' m, height '+h+' m: U = '+num(U,1)+' J. A new zero changes U, not the difference.');
    }
    upds=[spin('z1',Z,S,paint,x=>tr('零點 ','zero ')+x+' m'),spin('h1',H,S,paint,x=>'h = '+x+' m')];
    resets.push(()=>{S.z1=0;S.h1=2;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',()=>{upds.forEach(f=>f());paint()});paint();
  })();

  /* ── 2 彈力位能 8 J ── */
  (()=>{
    const c=ctx('lab2'),K=[100,200,400],X=Array.from({length:11},(_,i)=>i*.05),S={k2:0,x2:0};let seen=new Set(),upds;
    function paint(){
      const kk=K[S.k2],x=X[S.x2],U=.5*kk*x*x;
      if(Math.abs(U-8)<1e-9)seen.add(kk+','+num(x,2));
      clear(c,330);
      const wall=60,sc=300,bx=wall+60+(.5-x)*sc*0.8+x*0;
      const blockL=wall+200-x*sc*.9;
      line(c,wall,70,wall,230,w,6);ground(c,230,35,440);
      spring(c,wall,170,blockL,170,12,22,k,4);
      c.fillStyle=rgba(b,.5);c.fillRect(blockL,130,70,80);c.strokeStyle=b;c.lineWidth=3;c.strokeRect(blockL,130,70,80);
      t(c,'x = '+num(x,2)+' m',blockL+35,262,22,d,150);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,'U = ½ k x²',500,56,26,w,420,'left');
      t(c,'k = '+kk+' N/m',500,104,24,d,420,'left');
      t(c,'U = '+num(U,2)+' J',500,156,32,Math.abs(U-8)<1e-9?g:k,420,'left');
      bar(c,500,214,300,U,300/20,k,'U',num(U,1)+' J');
      line(c,500+300*8/20,186,500+300*8/20,222,w,3);t(c,'8 J',500+300*8/20,240,19,w,60);
      t(c,tr('目標：U = 8 J，找出兩組 (k, x)','Goal: U = 8 J, find both (k, x)'),500,262,22,d,440,'left');
      [...seen].forEach((s,i)=>{const [a,xx]=s.split(',');t(c,'✓ k = '+a+'，x = '+xx+' m',500+i*210,298,22,g,200,'left')});
      $('out2').textContent=Math.abs(U-8)<1e-9?tr('k = '+kk+'、x = '+num(x,2)+' m：U = 8 J。','k = '+kk+', x = '+num(x,2)+' m: U = 8 J.'):tr('U = '+num(U,2)+' J。壓縮量加倍，U 變 4 倍。','U = '+num(U,2)+' J. Doubling x gives 4 times U.');
    }
    upds=[spin('k2',K,S,paint,x=>'k = '+x),spin('x2',X,S,paint,x=>'x = '+num(x,2)+' m')];
    resets.push(()=>{S.k2=0;S.x2=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',()=>{upds.forEach(f=>f());paint()});paint();
  })();

  /* ── 3 即時能量長條圖 ── */
  (()=>{
    const hT=P11.simData.hT;
    const H0=[2,3,4,5],POS=[0,1,2,3,3.8,5,6,7.2,8,9,10],S={h3:3,p3:0};let upds;
    function paint(){
      const h0=H0[S.h3],x=POS[S.p3],hh=hT(x),E=2*G*h0,U=2*G*hh,K=E-U,ok=K>=-1e-9;
      clear(c3,330);const c=c3;
      const px=xx=>40+xx*30,pz=hv=>290-hv*42;
      c.beginPath();for(let i=0;i<=200;i++){const xx=i*.05;const X=px(xx),Z=pz(hT(xx));i?c.lineTo(X,Z):c.moveTo(X,Z)}
      c.strokeStyle=w;c.lineWidth=4;c.stroke();
      line(c,30,pz(h0),340,pz(h0),rgba(g,.6),2,true);t(c,tr('起點高度 ','start ')+h0+' m',185,pz(h0)-12,19,g,200);
      if(ok)ball(c,px(x),pz(hh)-14,12,y);else{ball(c,px(x),pz(hh)-14,12,k);}
      line(c,380,30,380,310,rgba(d,.3),2);
      const bx=470,sc=240/(2*G*5);
      t(c,'x = '+num(x,1)+' m，h = '+num(hh,2)+' m',bx,48,22,w,440,'left');
      bar(c,bx,110,300,Math.max(0,K),sc,y,'K',num(Math.max(0,K),1)+' J');
      bar(c,bx,160,300,U,sc,o,'U',num(U,1)+' J');
      bar(c,bx,210,300,E,sc,g,'E',num(E,1)+' J');
      t(c,ok?'K = E − U = '+num(K,1)+' J':tr('✗ K < 0：到不了這裡','✗ K < 0: unreachable'),bx,262,24,ok?y:k,440,'left');
      t(c,tr('目標：找出能越過山頂（x = 7.2 m, h = 3 m）的最低起點','Goal: lowest start that clears the hilltop (7.2 m, h = 3 m)'),bx-20,300,19,d,470,'left');
      $('out3').textContent=ok?tr('起點 '+h0+' m，x = '+num(x,1)+' m：K = '+num(K,1)+' J，U = '+num(U,1)+' J，E = '+num(E,1)+' J。','Start '+h0+' m, x = '+num(x,1)+' m: K = '+num(K,1)+' J, U = '+num(U,1)+' J, E = '+num(E,1)+' J.'):tr('起點 '+h0+' m 的 E 不夠，到不了 x = '+num(x,1)+' m。','E from '+h0+' m is too small to reach x = '+num(x,1)+' m.');
    }
    const c3=ctx('lab3');
    upds=[spin('h3',H0,S,paint,x=>tr('起點 ','start ')+x+' m'),spin('p3',POS,S,paint,x=>'x = '+x+' m')];
    resets.push(()=>{S.h3=3;S.p3=0;upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',()=>{upds.forEach(f=>f());paint()});paint();
  })();

  /* ── 4 mgh 的誤差 ── */
  (()=>{
    const c=ctx('lab4'),Hs=[.01,.1,.25,.5,1,2,4],S={h4:0};let seen=new Set(),upds;
    function paint(){
      const h=Hs[S.h4],ex=h/(1+h),ap=h,err=(ap/ex-1)*100,hit=Math.abs(h-.1)<1e-9;
      if(hit)seen.add(1);
      clear(c,330);
      const cx=200,cz=480,R=300;
      c.save();c.beginPath();c.arc(cx,cz,R,0,2*Math.PI);c.fillStyle=rgba(b,.25);c.fill();c.strokeStyle=b;c.lineWidth=3;c.stroke();c.restore();
      const bz=Math.max(20,cz-R-Math.min(h,1.2)*120);ball(c,cx,bz,12,y);t(c,'h = '+h+' R',cx+90,bz,20,d,150,'left');
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,tr('準確：ΔU = mgR · h/(1+h)','Exact: ΔU = mgR · h/(1+h)'),500,52,22,y,440,'left');
      t(c,tr('近似：ΔU ≈ mgR · h','Approx.: ΔU ≈ mgR · h'),500,96,22,o,440,'left');
      t(c,'ΔU 準確 = '+num(ex,3)+' mgR',500,146,24,y,440,'left');
      t(c,'ΔU 近似 = '+num(ap,3)+' mgR',500,186,24,o,440,'left');
      t(c,tr('誤差 ','error ')+num(err,1)+' %',500,238,30,err<5?g:k,440,'left');
      t(c,(seen.size?'✓ ':'□ ')+tr('找出誤差約 10% 的高度','Find the height with about 10% error'),500,288,22,seen.size?g:d,440,'left');
      $('out4').textContent=tr('h = '+h+' R：mgh 比準確值大 '+num(err,1)+' %。','h = '+h+' R: mgh overestimates by '+num(err,1)+' %.');
    }
    upds=[spin('h4',Hs,S,paint,x=>'h = '+x+' R')];
    resets.push(()=>{S.h4=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',()=>{upds.forEach(f=>f());paint()});paint();
  })();

  /* ── 5 質能互換 ── */
  (()=>{
    const sci=v=>{const e=Math.floor(Math.log10(v));const sup='⁰¹²³⁴⁵⁶⁷⁸⁹';return num(v/Math.pow(10,e),2)+'×10'+String(e).split('').map(ch=>ch==='-'?'⁻':sup[+ch]).join('')};
    const c=ctx('lab5'),M=[.01,.05,.1,1,10,100],S={m5:0};let seen=new Set(),upds;
    function paint(){
      const m=M[S.m5],E=m*1e-3*9e16,kt=E/4.184e12;
      if(Math.abs(m-.05)<1e-9)seen.add(1);
      clear(c,330);
      c.fillStyle=rgba(y,.5);const r=34+12*Math.log10(m*100);c.beginPath();c.arc(150,165,r,0,2*Math.PI);c.fill();
      t(c,m+' g',150,165,22,'#0d201a',r*1.7);
      vec(c,150+r+10,165,350,165,y,6);t(c,'× c²',275,140,22,y,80);
      line(c,420,30,420,300,rgba(d,.3),2);
      t(c,'E = m c²',450,52,26,w,440,'left');
      t(c,'= '+num(m*1e-3,6)+' kg × 9×10¹⁶',450,100,22,d,480,'left');
      t(c,'E = '+sci(E)+' J',450,152,28,y,480,'left');
      t(c,'≈ '+num(kt,kt<10?2:0)+tr(' 千噸 TNT',' kt of TNT'),450,206,28,o,480,'left');
      t(c,(seen.size?'✓ ':'□ ')+tr('找出約 1 千噸 TNT 的質量','Find the mass worth about 1 kt of TNT'),450,262,22,seen.size?g:d,480,'left');
      $('out5').textContent=tr(m+' g 完全轉成能量，約 '+sci(E)+' J。','Converting '+m+' g fully gives about '+sci(E)+' J.');
    }
    upds=[spin('m5',M,S,paint,x=>x+' g')];
    resets.push(()=>{S.m5=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',()=>{upds.forEach(f=>f());paint()});paint();
  })();
})();
