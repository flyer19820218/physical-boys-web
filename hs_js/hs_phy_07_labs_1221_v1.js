/* 五座動手做：每座都要學生自己調整變因，再比對預測。 */
(()=>{
  'use strict';
  const {b,o,y,g,d,w,num,rgba,fitText:t,line,vec,dot,circ,globe,ball}=P07;
  const $=id=>document.getElementById(id);
  const ctx=id=>$(id).getContext('2d');
  const clear=(c,h)=>{c.fillStyle=W5.COL.bg;c.fillRect(0,0,960,h)};
  const TAU=2*Math.PI,GM=3.986e14,RE=6371;
  function spin(key,list,state,repaint,fmt){
    const down=$(key+'-down'),up=$(key+'-up'),val=$(key+'-value');
    const upd=()=>{val.textContent=fmt(list[state[key]]);down.disabled=state[key]<=0;up.disabled=state[key]>=list.length-1};
    down.onclick=()=>{state[key]--;upd();repaint()};up.onclick=()=>{state[key]++;upd();repaint()};
    upd();return upd;
  }
  const resets=[];
  document.getElementById('mode-student').addEventListener('click',()=>resets.forEach(f=>f()));
  document.addEventListener('motiontab',()=>resets.forEach(f=>f()));

  /* ── 1 找出 T = 8 年的軌道 ── */
  (()=>{
    const c=ctx('lab1'),A=[.25,.5,1,2,4,5,9],S={a1:2};let upds;
    function paint(){
      const a=A[S.a1],T=Math.pow(a,1.5),ok=Math.abs(T-8)<1e-9;
      clear(c,330);
      const cx=190,cz=168,sc=16;
      globe(c,cx,cz,8,y);circ(c,cx,cz,Math.max(3,a*sc),b,3);
      circ(c,cx,cz,sc,rgba(d,.6),1.5,true);t(c,tr('地球軌道 1 AU','Earth’s orbit 1 AU'),cx,cz+sc+22,20,d,200);
      dot(c,cx+a*sc*Math.cos(-.9),cz+a*sc*Math.sin(-.9),o,8);
      line(c,400,30,400,300,rgba(d,.3),2);
      t(c,'a = '+a+' AU',430,64,28,b,300,'left');
      t(c,'a³ = '+num(a*a*a,a*a*a<10?3:1),430,120,26,w,300,'left');
      t(c,'T² = a³ → T = '+num(T,T<10?2:1)+tr(' 年',' yr'),430,176,26,y,500,'left');
      t(c,'T² = '+num(T*T,T*T<10?3:1),430,232,26,w,300,'left');
      t(c,ok?tr('✓ 週期剛好 8 年','✓ Exactly 8 years'):tr('目標：找出週期 8 年的軌道','Goal: find the 8-year orbit'),430,288,25,ok?g:d,480,'left');
      $('out1').textContent=ok?tr('a = 4 AU，T = 8 年。T² = 64 = a³。','a = 4 AU, T = 8 yr. T² = 64 = a³.'):tr('a = '+a+' AU，T = '+num(T,2)+' 年。T² 與 a³ 永遠相等。','a = '+a+' AU, T = '+num(T,2)+' yr. T² always equals a³.');
    }
    upds=[spin('a1',A,S,paint,x=>'a = '+x+' AU')];
    resets.push(()=>{S.a1=2;upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 2 讓引力回到原來大小 ── */
  (()=>{
    const c=ctx('lab2'),K=[1,2,3,4,9,16],D=[1,2,3,4],S={k2:0,d2:0};let seen=new Set(),upds;
    function paint(){
      const k=K[S.k2],dd=D[S.d2],F=k/(dd*dd);
      if(Math.abs(F-1)<1e-9)seen.add(k+','+dd);
      clear(c,330);
      const gap=60+60*dd,x1=80,x2=x1+gap;
      globe(c,x1,150,30,b,'M');globe(c,x2,150,16+8*Math.cbrt(k),o,k+'m');
      line(c,x1,215,x2,215,d,2);t(c,tr('距離 ','distance ')+dd+' r',(x1+x2)/2,240,22,d,260);
      const L=Math.min(120,60*F);vec(c,x1+36,150,x1+36+L,150,y,6);vec(c,x2-16-8*Math.cbrt(k)-4,150,x2-16-8*Math.cbrt(k)-4-L,150,y,6);
      line(c,490,30,490,300,rgba(d,.3),2);
      t(c,'F = k / d² × F₀',515,62,26,y,420,'left');
      t(c,'k = '+k+'　d = '+dd,515,110,26,w,420,'left');
      t(c,'F = '+num(F,F<.1?3:2)+' F₀',515,160,30,Math.abs(F-1)<1e-9?g:w,420,'left');
      t(c,tr('F = F₀ 的組合：','Combos with F = F₀:'),515,214,22,d,300,'left');
      [...seen].map(s=>s.split(',')).sort((a,b)=>a[0]-b[0]).forEach(([kk,ddd],i)=>t(c,'k = '+kk+'，d = '+ddd,515+(i%2)*200,250+Math.floor(i/2)*32,22,g,190,'left'));
      $('out2').textContent=Math.abs(F-1)<1e-9?tr('F = F₀。質量乘 '+k+'，距離乘 '+dd+'，剛好抵消。','F = F₀. Mass × '+k+' and distance × '+dd+' cancel.'):tr('F = '+num(F,3)+' F₀。找出所有讓 F 回到 F₀ 的組合。','F = '+num(F,3)+' F₀. Find every pair that restores F₀.');
    }
    upds=[spin('k2',K,S,paint,x=>'k = '+x),spin('d2',D,S,paint,x=>'d = '+x)];
    resets.push(()=>{S.k2=0;S.d2=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 3 g 減半的高度 ── */
  (()=>{
    const c=ctx('lab3'),H=Array.from({length:21},(_,i)=>i/10),S={h3:0};let upds;
    function paint(){
      const h=H[S.h3],gg=9.8/((1+h)*(1+h)),half=Math.abs(gg/9.8-.5)<=.02;
      clear(c,330);
      const cx=210,cz=470,R=230;
      c.save();c.beginPath();c.arc(cx,cz,R,0,TAU);c.fillStyle=rgba(b,.25);c.fill();c.strokeStyle=b;c.lineWidth=3;c.stroke();c.restore();
      const hz=cz-R*(1+h)*0.62-R*.38;
      ball(c,cx,Math.max(18,cz-R-h*130),12,y);
      vec(c,cx,Math.max(18,cz-R-h*130)+14,cx,Math.max(18,cz-R-h*130)+14+Math.max(10,gg*5),o,5);
      line(c,cx-110,cz-R,cx-70,cz-R,d,2);t(c,tr('地面','ground'),cx-110,cz-R-18,20,d,80,'left');
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,'h = '+num(h,1)+' R',500,56,26,w,260,'left');t(c,'= '+num(h*RE,0)+' km',760,56,24,d,180,'left');
      t(c,'g = 9.8 / (1 + h/R)²',500,108,24,y,420,'left');
      t(c,'g = '+num(gg,2)+' m/s²',500,160,30,half?g:w,420,'left');
      const bx=500;line(c,bx,214,bx+400,214,'#29453c',18);line(c,bx,214,bx+400*gg/9.8,214,half?g:b,18);
      line(c,bx+200,190,bx+200,238,w,3);t(c,tr('一半 4.9','half: 4.9'),bx+200,254,21,w,120);
      t(c,half?tr('✓ g 約為地面的一半','✓ g is about half of the surface value'):tr('目標：找出 g 約為 4.9 的高度','Goal: find the height where g ≈ 4.9'),500,290,24,half?g:d,440,'left');
      $('out3').textContent=tr('h = '+num(h,1)+' R 時，g = '+num(gg,2)+' m/s²（地面的 '+num(gg/9.8*100,0)+'%）。','At h = '+num(h,1)+' R, g = '+num(gg,2)+' m/s² ('+num(gg/9.8*100,0)+'% of the surface value).');
    }
    upds=[spin('h3',H,S,paint,x=>'h = '+num(x,1)+' R')];
    resets.push(()=>{S.h3=0;upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 4 找出 12 小時與 24 小時軌道 ── */
  (()=>{
    const c=ctx('lab4'),Rr=[6.8,7,8,10,15,20,26.6,35,42.2,50],S={r4:0};let seen=new Set(),upds;
    function paint(){
      const r=Rr[S.r4]*1e6,v=Math.sqrt(GM/r)/1000,T=TAU*Math.sqrt(r*r*r/GM)/3600;
      if(Math.abs(T-12)<=.3)seen.add('12');if(Math.abs(T-24)<=.3)seen.add('24');
      clear(c,330);
      const cx=210,cz=165,sc=3.1;
      globe(c,cx,cz,RE/1000*sc,b);circ(c,cx,cz,Rr[S.r4]*sc,y,3);dot(c,cx+Rr[S.r4]*sc*Math.cos(-.8),cz+Rr[S.r4]*sc*Math.sin(-.8),o,8);
      line(c,420,30,420,300,rgba(d,.3),2);
      t(c,'r = '+num(Rr[S.r4]*1000,0)+' km',450,56,26,w,300,'left');
      t(c,'v = √(GM / r) = '+num(v,2)+' km/s',450,106,25,y,470,'left');
      t(c,'T = 2π√(r³ / GM) = '+num(T,T<10?2:1)+' h',450,156,25,y,470,'left');
      t(c,(seen.has('12')?'✓ ':'□ ')+tr('找到 12 小時軌道（GPS）','12-hour orbit found (GPS)'),450,222,23,seen.has('12')?g:d,470,'left');
      t(c,(seen.has('24')?'✓ ':'□ ')+tr('找到 24 小時軌道（同步）','24-hour orbit found (geostationary)'),450,262,23,seen.has('24')?g:d,470,'left');
      $('out4').textContent=tr('r = '+num(Rr[S.r4]*1000,0)+' km：v = '+num(v,2)+' km/s，T = '+num(T,2)+' 小時。','r = '+num(Rr[S.r4]*1000,0)+' km: v = '+num(v,2)+' km/s, T = '+num(T,2)+' h.');
    }
    upds=[spin('r4',Rr,S,paint,x=>'r = '+num(x*1000,0)+' km')];
    resets.push(()=>{S.r4=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 5 牛頓大砲：要多快才能繞地球或離開 ── */
  (()=>{
    const c=ctx('lab5'),V=[5,6.5,7.9,8.5,10,11.2,12],S={v5:0},V1=7.905;let seen=new Set(),upds;
    function trace(v){
      let x=0,z=-1,vx=v/V1,vz=0;const pts=[[x,z]],dt=.004;let landed=false;
      for(let i=0;i<7000;i++){
        let r=Math.hypot(x,z);vx+=-x/r**3*dt/2;vz+=-z/r**3*dt/2;x+=vx*dt;z+=vz*dt;
        r=Math.hypot(x,z);vx+=-x/r**3*dt/2;vz+=-z/r**3*dt/2;
        if(r<.97){landed=true;break}
        if(i%4===0)pts.push([x,z]);
        if(Math.abs(v-V1)<.06&&i>1750)break;
        if(v>V1*1.01&&v<11.1&&i>(v<9?2300:4500))break;
        if(x>6||x<-6||z>6||z<-6)break;
      }
      return {pts,landed};
    }
    function paint(){
      const v=V[S.v5],E=(v/V1)**2/2-1,kind=Math.abs(v-V1)<.06?'circle':v>=11.18?'escape':v<V1?'fall':'ellipse';
      seen.add(kind);
      const tr0=trace(v),cx=230,cz=168,R=40;
      clear(c,330);
      c.save();c.beginPath();c.rect(0,0,960,330);c.clip();
      globe(c,cx,cz,R*.97,b);
      c.beginPath();tr0.pts.forEach(([x,z],i)=>{const X=cx+x*R,Z=cz+z*R;i?c.lineTo(X,Z):c.moveTo(X,Z)});
      const col={fall:o,circle:y,ellipse:g,escape:b}[kind];c.strokeStyle=col;c.lineWidth=3.5;c.stroke();c.restore();
      ball(c,cx,cz-R-4,4,w);
      line(c,520,30,520,300,rgba(d,.3),2);
      t(c,'v₀ = '+v+' km/s',550,56,28,w,360,'left');
      t(c,'E / (GMm/R) = '+num(E,2),550,106,24,y,380,'left');
      t(c,{fall:tr('落回地面','Falls back to the ground'),circle:tr('剛好繞地球一圈的圓軌道','A circular orbit'),ellipse:tr('橢圓軌道（能繞地球）','An elliptical orbit'),escape:tr('E ≥ 0，離開地球','E ≥ 0: escapes Earth')}[kind],550,160,26,col,400,'left');
      [['fall',tr('落地','falls')],['circle',tr('圓','circle')],['ellipse',tr('橢圓','ellipse')],['escape',tr('脫離','escape')]].forEach(([kk,lab],i)=>t(c,(seen.has(kk)?'✓ ':'□ ')+lab,550+(i%2)*200,222+Math.floor(i/2)*38,23,seen.has(kk)?g:d,190,'left'));
      t(c,tr('軌道超出畫面時只畫出一部分','Only part of a large orbit fits on screen'),550,300,19,d,380,'left');
      $('out5').textContent=tr('v₀ = '+v+' km/s：'+{fall:'落回地面',circle:'圓軌道',ellipse:'橢圓軌道',escape:'脫離地球'}[kind]+'。','v₀ = '+v+' km/s: '+{fall:'falls back',circle:'circular orbit',ellipse:'elliptical orbit',escape:'escapes Earth'}[kind]+'.');
    }
    upds=[spin('v5',V,S,paint,x=>'v₀ = '+x+' km/s')];
    resets.push(()=>{S.v5=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();
})();
