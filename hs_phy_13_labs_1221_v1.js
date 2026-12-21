/* 五座動手做：每座都要學生自己調整變因，再比對預測。 */
(()=>{
  'use strict';
  const {b,o,y,g,d,w,num,rgba,fitText:t,line,vec,dot,parts,rnd}=P13;
  const $=id=>document.getElementById(id);
  const ctx=id=>$(id).getContext('2d');
  const clear=(c,h)=>{c.fillStyle=W5.COL.bg;c.fillRect(0,0,960,h)};
  function spin(key,list,state,repaint,fmt){
    const down=$(key+'-down'),up=$(key+'-up'),val=$(key+'-value');
    const upd=()=>{val.textContent=fmt(list[state[key]]);down.disabled=state[key]<=0;up.disabled=state[key]>=list.length-1};
    down.onclick=()=>{state[key]--;upd();repaint()};up.onclick=()=>{state[key]++;upd();repaint()};
    upd();return upd;
  }
  const resets=[];
  document.getElementById('mode-student').addEventListener('click',()=>resets.forEach(f=>f()));
  document.addEventListener('motiontab',()=>resets.forEach(f=>f()));
  const goals=(c,seen,items,x=500,z=222)=>items.forEach(([kk,lab],i)=>t(c,(seen.has(kk)?'✓ ':'□ ')+lab,x+(i%2)*210,z+Math.floor(i/2)*38,22,seen.has(kk)?g:d,200,'left'));
  const divider=c=>line(c,470,30,470,300,rgba(d,.3),2);

  /* ── 1 數分子撞牆：找出壓力是基準 4 倍的組合 ── */
  (()=>{
    const c=ctx('lab1'),NL=[5,10,20,40],VL=[250,500,1000],S={n1:1,v1:1};let seen=new Set(),upds;
    function paint(){
      const N=NL[S.n1],v=VL[S.v1],P=N/10*(v/500)*(v/500);
      if(Math.abs(P-4)<1e-9)seen.add(N+','+v);
      clear(c,330);
      c.save();c.strokeStyle=d;c.lineWidth=3;c.strokeRect(40,50,260,220);c.restore();
      c.save();c.fillStyle=rgba(o,.7);c.fillRect(300,47,10,226);c.restore();
      parts(c,44,54,296,266,N,0,b,N+v,5,v/500);
      t(c,'N = '+N,170,298,22,b,200);
      t(c,tr('基準 N = 10、v = 500 → P = 1','Baseline N = 10, v = 500 → P = 1'),170,24,20,d,300);
      divider(c);
      t(c,'N = '+N+tr('　　v = ','   v = ')+v+' m/s',500,50,24,w,450,'left');
      t(c,'P = (N / 10) × (v / 500)² = '+num(P,3).replace(/\.?0+$/,''),500,98,24,Math.abs(P-4)<1e-9?g:y,450,'left');
      t(c,tr('盒子體積與溫度不變，只改 N 與 v','Volume and T are fixed; only N and v change'),500,140,22,d,450,'left');
      t(c,tr('目標：找出 P = 4 的兩組','Goal: find both pairs with P = 4'),500,184,22,d,450,'left');
      goals(c,seen,[['40,500','N = 40，v = 500'],['10,1000','N = 10，v = 1000']],500,226);
      $('out1').textContent=tr('N = '+N+'、v = '+v+' m/s：壓力是基準的 '+num(P,3).replace(/\.?0+$/,'')+' 倍。','N = '+N+', v = '+v+' m/s: the pressure is '+num(P,3).replace(/\.?0+$/,'')+' times the baseline.');
    }
    upds=[spin('n1',NL,S,paint,x=>'N = '+x),spin('v1',VL,S,paint,x=>'v = '+x+' m/s')];
    resets.push(()=>{S.n1=1;S.v1=1;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 2 P = ⅓ρv²：找出 120 kPa ── */
  (()=>{
    const c=ctx('lab2'),RL=[.5,1,2,4],VL=[300,400,600,900],S={r2:0,v2:0};let seen=new Set(),upds;
    function paint(){
      const r=RL[S.r2],v=VL[S.v2],P=r*v*v/3000;
      if(Math.abs(P-120)<1e-9)seen.add(r+','+v);
      clear(c,330);
      const sc=Math.min(1,P/300)*230;
      c.fillStyle=rgba(Math.abs(P-120)<1e-9?g:y,.45);c.fillRect(120,270-sc,110,sc);c.strokeStyle=Math.abs(P-120)<1e-9?g:y;c.lineWidth=3;c.strokeRect(120,270-sc,110,sc);
      line(c,60,270-120/300*230,330,270-120/300*230,o,2,true);t(c,'120',40,270-120/300*230,20,o,50);
      line(c,60,270,330,270,d,3);t(c,'P',175,296,22,d,60);
      divider(c);
      t(c,'ρ = '+r+' kg/m³　v = '+v+' m/s',500,50,24,w,450,'left');
      t(c,'P = ⅓ × '+r+' × '+v+'² = '+num(P,1).replace(/\.0$/,'')+' kPa',500,98,26,Math.abs(P-120)<1e-9?g:y,450,'left');
      t(c,tr('v 是方均根速率；1 atm ≈ 101 kPa','v is the rms speed; 1 atm ≈ 101 kPa'),500,140,22,d,450,'left');
      t(c,tr('目標：找出 P = 120 kPa 的兩組','Goal: find both pairs with P = 120 kPa'),500,184,22,d,450,'left');
      goals(c,seen,[['4,300','ρ = 4，v = 300'],['1,600','ρ = 1，v = 600']],500,226);
      $('out2').textContent=tr('ρ = '+r+'、v = '+v+' m/s：P = '+num(P,1).replace(/\.0$/,'')+' kPa。','ρ = '+r+', v = '+v+' m/s: P = '+num(P,1).replace(/\.0$/,'')+' kPa.');
    }
    upds=[spin('r2',RL,S,paint,x=>'ρ = '+x+' kg/m³'),spin('v2',VL,S,paint,x=>'v = '+x+' m/s')];
    resets.push(()=>{S.r2=0;S.v2=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 3 平動動能：找出 U = 7483 J 的四組 ── */
  (()=>{
    const c=ctx('lab3'),NL=[.5,1,2,4],TL=[150,300,600,1200],S={n3:0,t3:0};let seen=new Set(),upds;
    function paint(){
      const n=NL[S.n3],T=TL[S.t3],K=1.5*1.38e-23*T,U=1.5*n*8.314*T;
      if(Math.abs(U-7483)<1){seen.add(n+','+T)}
      clear(c,330);
      const h=Math.min(1,U/20000)*220;
      c.fillStyle=rgba(Math.abs(U-7483)<1?g:y,.45);c.fillRect(160,270-h,80,h);c.strokeStyle=Math.abs(U-7483)<1?g:y;c.lineWidth=3;c.strokeRect(160,270-h,80,h);
      line(c,50,270-7483/20000*220,330,270-7483/20000*220,o,2,true);t(c,'7483 J',50,270-7483/20000*220-14,20,o,100,'left');
      line(c,50,270,330,270,d,3);t(c,'U',200,296,22,d,60);
      parts(c,258,70,330,260,Math.round(4*n),0,Math.abs(U-7483)<1?g:b,3,4,Math.sqrt(T/300));
      divider(c);
      t(c,'n = '+n+' mol　T = '+T+' K',500,50,24,w,450,'left');
      t(c,'K̄ = 3/2 k T = '+num(K*1e21,2)+'×10⁻²¹ J',500,92,24,b,450,'left');
      t(c,'U = 3/2 n R T = '+num(U,0)+' J',500,136,26,Math.abs(U-7483)<1?g:y,450,'left');
      t(c,tr('K̄ 只看 T；U 還看分子總數','K̄ depends on T only; U also on the amount'),500,176,22,d,450,'left');
      t(c,tr('目標：找出 U = 7483 J 的四組','Goal: find all four pairs with U = 7483 J'),500,210,22,d,450,'left');
      goals(c,seen,[['2,300','2 mol · 300 K'],['1,600','1 mol · 600 K'],['4,150','4 mol · 150 K'],['0.5,1200','0.5 mol · 1200 K']],500,248);
      $('out3').textContent=tr('n = '+n+' mol、T = '+T+' K：每個分子 K̄ = '+num(K*1e21,2)+'×10⁻²¹ J，總平動動能 '+num(U,0)+' J。','n = '+n+' mol, T = '+T+' K: K̄ per molecule = '+num(K*1e21,2)+'×10⁻²¹ J; total translational energy '+num(U,0)+' J.');
    }
    upds=[spin('n3',NL,S,paint,x=>'n = '+x+' mol'),spin('t3',TL,S,paint,x=>'T = '+x+' K')];
    resets.push(()=>{S.n3=0;S.t3=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 4 方均根速率：找出 1368 m/s 與 < 300 m/s ── */
  (()=>{
    const c=ctx('lab4'),G=[['H₂',2],['He',4],['N₂',28],['CO₂',44]],TL=[75,150,300,600,1200],S={g4:0,t4:0};let seen=new Set(),upds;
    function paint(){
      const [nm,M]=G[S.g4],T=TL[S.t4],v=Math.sqrt(3*8.314*T/(M/1000));
      const hit=Math.abs(v-1367.7)<.5;
      if(hit)seen.add(nm+','+T);if(v<300)seen.add('slow');
      clear(c,330);
      c.save();c.strokeStyle=d;c.lineWidth=3;c.strokeRect(40,60,280,200);c.restore();
      parts(c,44,64,316,256,8,0,hit?g:b,S.g4+1,6,v/700);
      const L=v/2000*270;vec(c,50,284,50+L,284,y,5);
      t(c,nm+'　'+Math.round(v)+' m/s',170,40,24,w,300);
      divider(c);
      t(c,nm+'（M = '+M+' g/mol）　T = '+T+' K',500,50,24,w,450,'left');
      t(c,'v_rms = √(3 × 8.31 × '+T+' / '+num(M/1000,3)+')',500,94,22,d,450,'left');
      t(c,'= '+Math.round(v)+' m/s',500,136,30,hit?g:y,450,'left');
      t(c,tr('目標：1368 m/s 的兩組','Goal: two pairs at 1368 m/s'),500,176,22,d,450,'left');t(c,tr('另外找出一組 < 300 m/s','Plus one pair below 300 m/s'),500,206,22,d,450,'left');
      goals(c,seen,[['He,300','He · 300 K'],['H₂,150','H₂ · 150 K'],['slow','v < 300 m/s']],500,248);
      $('out4').textContent=tr(nm+'，T = '+T+' K：v_rms = '+Math.round(v)+' m/s。',nm+' at '+T+' K: v_rms = '+Math.round(v)+' m/s.');
    }
    upds=[spin('g4',G,S,paint,x=>x[0]),spin('t4',TL,S,paint,x=>'T = '+x+' K')];
    const two=new Set();document.addEventListener('langchange',paint);
    resets.push(()=>{S.g4=0;S.t4=0;seen=new Set();upds.forEach(f=>f());paint()});paint();void two;
  })();

  /* ── 5 縮到分子大小：平均自由徑 ── */
  (()=>{
    const c=ctx('lab5'),PL=[.5,1,2,4],TL=[150,300,600,1200],S={p5:1,t5:1};let seen=new Set(),upds;
    function paint(){
      const P=PL[S.p5],T=TL[S.t5],lam=67.18*(T/300)/P;
      if(Math.abs(lam-134.4)<.5)seen.add('134');if(Math.abs(lam-16.8)<.5)seen.add('17');
      clear(c,330);
      c.save();c.strokeStyle=rgba(d,.5);c.lineWidth=2;c.strokeRect(30,40,410,235);c.restore();
      const nd=Math.round(14*P/(T/300));
      for(let i=0;i<nd;i++){dot(c,40+rnd(i*3+1)*390,50+rnd(i*3+2)*215,rgba(d,.7),4)}
      const L=Math.max(8,lam*1.2),ang=[.35,-.55,.5,-.4,.45,-.5];
      let x=40,z=165,k=0;dot(c,x,z,b,6);
      while(x<430&&k<6){let X=x+L*Math.cos(ang[k]),Z=z+L*Math.sin(ang[k]);
        if(X>430){const u=(430-x)/(X-x);Z=z+(Z-z)*u;X=430}
        line(c,x,z,X,Z,b,3);x=X;z=Z;if(X<430)dot(c,x,z,o,7);k++}
      line(c,40,298,40+120,298,w,3);t(c,'100 nm',100,316,18,w,110);
      divider(c);
      t(c,'P = '+P+' atm　T = '+T+' K',500,50,24,w,450,'left');
      t(c,'λ = 67 × (T / 300) / P',500,92,22,d,450,'left');
      t(c,'λ = '+num(lam,1)+' nm ≈ '+Math.round(lam/.37)+tr(' 個直徑',' diameters'),500,136,26,(Math.abs(lam-134.4)<.5||Math.abs(lam-16.8)<.5)?g:y,450,'left');
      t(c,tr('藍線：兩次碰撞之間；橘點：碰撞','Blue: between collisions; orange: a collision'),500,176,20,d,450,'left');
      t(c,tr('目標：找出 λ = 134 nm 與 17 nm','Goal: find λ = 134 nm and λ = 17 nm'),500,208,22,d,450,'left');
      goals(c,seen,[['134','λ = 134 nm'],['17','λ = 17 nm']],500,248);
      $('out5').textContent=tr('P = '+P+' atm、T = '+T+' K：平均自由徑 '+num(lam,1)+' nm。','P = '+P+' atm, T = '+T+' K: mean free path '+num(lam,1)+' nm.');
    }
    upds=[spin('p5',PL,S,paint,x=>'P = '+x+' atm'),spin('t5',TL,S,paint,x=>'T = '+x+' K')];
    resets.push(()=>{S.p5=1;S.t5=1;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();
})();
