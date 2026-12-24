/* 五座動手做：每座都要學生自己調整變因，再比對預測。 */
(()=>{
  'use strict';
  const {b,o,y,g,d,w,num,rgba,fitText:t,line,vec,dot,cyl,parts}=C08;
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

  /* ── 1 體積加倍要升到幾度？ ── */
  (()=>{
    const c=ctx('lab1'),C=[-173,-73,0,27,54,127,273,327],S={c1:3};let seen=new Set(),upds;
    function paint(){
      const tc=C[S.c1],T=tc+273,V=.02*T;
      [[4,'4'],[8,'8'],[12,'12']].forEach(([v,kk])=>{if(Math.abs(V-v)<1e-9)seen.add(kk)});
      clear(c,330);
      cyl(c,150,285,130,V*18,240,tc>100?o:b,12,0,1,Math.sqrt(T/300));
      t(c,'V = '+num(V,2)+' L',150,312,22,w,200);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,'t = '+tc+'°C',500,50,26,w,440,'left');
      t(c,'T = '+tc+' + 273 = '+T+' K',500,96,24,y,440,'left');
      t(c,'V = 0.02 × '+T+' = '+num(V,2)+' L',500,146,28,Math.abs(V-12)<1e-9?g:w,440,'left');
      t(c,tr('27°C 時 6 L，P、n 不變','6 L at 27°C; P and n fixed'),500,186,22,d,440,'left');
      goals(c,seen,[['4','V = 4 L'],['8','V = 8 L'],['12','V = 12 L']],500,232);
      $('out1').textContent=tr('t = '+tc+'°C（'+T+' K）：V = '+num(V,2)+' L。','t = '+tc+'°C ('+T+' K): V = '+num(V,2)+' L.');
    }
    upds=[spin('c1',C,S,paint,x=>x+' °C')];
    resets.push(()=>{S.c1=3;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 2 水中的氣泡：找出浮到水面是 40 mL 的組合 ── */
  (()=>{
    const c=ctx('lab2'),D=[0,10,20,30,40],VD=[5,10,15,20],S={d2:0,v2:0};let seen=new Set(),upds;
    function paint(){
      const dd=D[S.d2],vd=VD[S.v2],P=1+dd/10,vs=vd*P;
      if(Math.abs(vs-40)<1e-9)seen.add(dd+','+vd);
      clear(c,330);
      c.save();c.fillStyle=rgba(b,.14);c.fillRect(40,60,150,250);c.strokeStyle=b;c.lineWidth=3;c.strokeRect(40,60,150,250);c.restore();
      t(c,tr('水面','Surface'),215,60,20,d,70,'left');
      const zz=60+dd*5.5+22;
      dot(c,115,zz,rgba(w,.8),Math.cbrt(vd)*6);
      t(c,dd+' m',115,zz+Math.cbrt(vd)*6+16,20,w,80);
      vec(c,200,zz,300,100,y,3);
      dot(c,350,100,rgba(y,.7),Math.cbrt(vs)*6);
      t(c,num(vs,0)+' mL',350,100+Math.cbrt(vs)*6+18,22,w,100);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,tr('深度 '+dd+' m：P = '+num(P,0)+' atm','Depth '+dd+' m: P = '+num(P,0)+' atm'),500,50,24,w,450,'left');
      t(c,tr('水下氣泡 '+vd+' mL','Bubble at depth: '+vd+' mL'),500,96,24,b,450,'left');
      t(c,tr('水面：'+vd+' × '+num(P,0)+' / 1 = '+num(vs,0)+' mL','Surface: '+vd+' × '+num(P,0)+' / 1 = '+num(vs,0)+' mL'),500,146,26,Math.abs(vs-40)<1e-9?g:y,450,'left');
      t(c,tr('目標：找出到水面剛好 40 mL 的兩組','Goal: find both pairs reaching 40 mL'),500,194,22,d,450,'left');
      goals(c,seen,[['10,20','10 m · 20 mL'],['30,10','30 m · 10 mL']],500,246);
      $('out2').textContent=tr('深 '+dd+' m、'+vd+' mL：到水面變成 '+num(vs,0)+' mL。','At '+dd+' m with '+vd+' mL, it becomes '+num(vs,0)+' mL at the surface.');
    }
    upds=[spin('d2',D,S,paint,x=>tr('深度 '+x+' m','Depth '+x+' m')),spin('v2',VD,S,paint,x=>tr('氣泡 '+x+' mL','Bubble '+x+' mL'))];
    resets.push(()=>{S.d2=0;S.v2=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 3 密閉罐：溫度升到多高會爆？ ── */
  (()=>{
    const c=ctx('lab3'),PI=[2,3,4],TC=[27,67,127,177,227,327],S={p3:0,t3:0};let seen=new Set(),upds;
    function paint(){
      const p0=PI[S.p3],tc=TC[S.t3],T=tc+273,P=p0*T/300;
      if(Math.abs(P-5)<1e-9)seen.add('5');if(P>5.5)seen.add('burst');
      clear(c,330);
      const gx=150,gz=190,R=100,ang=a=>Math.PI*(1+a/8);
      c.save();c.lineWidth=14;c.strokeStyle=rgba(g,.6);c.beginPath();c.arc(gx,gz,R,ang(0),ang(5));c.stroke();
      c.strokeStyle=rgba(o,.75);c.beginPath();c.arc(gx,gz,R,ang(5),ang(8));c.stroke();c.restore();
      const a=ang(Math.min(P,8));line(c,gx,gz,gx+(R-18)*Math.cos(a),gz+(R-18)*Math.sin(a),w,5);dot(c,gx,gz,w,8);
      t(c,num(P,1)+' atm',gx,gz+44,26,P>5.5?o:w,180);
      t(c,tr('安全上限 5 atm','Limit 5 atm'),gx,gz+84,22,o,190);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,tr('27°C 時 '+p0+' atm','At 27°C: '+p0+' atm'),500,50,24,w,450,'left');
      t(c,'t = '+tc+'°C = '+T+' K',500,96,24,y,450,'left');
      t(c,'P = '+p0+' × '+T+' / 300 = '+num(P,2)+' atm',500,146,26,P>5.5?o:Math.abs(P-5)<1e-9?g:w,450,'left');
      t(c,tr('罐子容積不變','The can volume is fixed'),500,188,22,d,450,'left');
      goals(c,seen,[['5','P = 5.0 atm'],['burst',tr('P > 5.5 atm（爆）','P > 5.5 atm (burst)')]],500,240);
      $('out3').textContent=tr('27°C 時 '+p0+' atm，升到 '+tc+'°C：'+num(P,2)+' atm。','From '+p0+' atm at 27°C to '+tc+'°C: '+num(P,2)+' atm.');
    }
    upds=[spin('p3',PI,S,paint,x=>tr('原壓力 '+x+' atm','Start '+x+' atm')),spin('t3',TC,S,paint,x=>x+' °C')];
    resets.push(()=>{S.p3=0;S.t3=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 4 活塞與 P–V–T 圖：找出 1 mol 為 12.3 L 的組合 ── */
  (()=>{
    const c=ctx('lab4'),PL=[1,2,4],TL=[150,200,300,400,600],S={p4:0,t4:0};let seen=new Set(),upds;
    function paint(){
      const P=PL[S.p4],T=TL[S.t4],V=.082*T/P;
      if(Math.abs(V-12.3)<1e-9)seen.add(P+','+T);
      clear(c,330);
      cyl(c,70,310,70,30+V*3.6,265,T>300?o:b,8,0,1,Math.sqrt(T/300));
      const fx=v=>170+v*5.4,fz=p=>290-p*50;
      line(c,170,290,440,290,d,2);line(c,170,290,170,70,d,2);
      t(c,'V（L）',405,324,18,d,70);t(c,'P（atm）',215,56,18,d,90);
      [10,20,30,40,50].forEach(v=>t(c,String(v),fx(v),304,16,d,30));
      [150,300,600].forEach(TT=>{c.save();c.beginPath();for(let v=3;v<=50;v+=.5){const X=fx(v),Z=fz(.082*TT/v);if(Z<70)continue;c.lineTo(X,Z)}c.strokeStyle=rgba(TT===T?y:d,TT===T?.9:.45);c.lineWidth=TT===T?3:2;c.stroke();c.restore()});
      c.save();c.beginPath();for(let v=3;v<=50;v+=.5){const X=fx(v),Z=fz(.082*T/v);if(Z<70)continue;c.lineTo(X,Z)}c.strokeStyle=y;c.lineWidth=3;c.stroke();c.restore();
      dot(c,fx(V),fz(P),Math.abs(V-12.3)<1e-9?g:y,8);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,'P = '+P+' atm　T = '+T+' K',500,50,24,w,450,'left');
      t(c,'V = 0.082 × '+T+' / '+P+' = '+num(V,1)+' L',500,100,26,Math.abs(V-12.3)<1e-9?g:y,450,'left');
      t(c,tr('n = 1 mol；活塞高度為示意','n = 1 mol; piston height is schematic'),500,142,20,d,450,'left');
      t(c,tr('目標：找出 V = 12.3 L 的三組','Goal: find the three pairs with V = 12.3 L'),500,184,22,d,450,'left');
      goals(c,seen,[['2,300','2 atm · 300 K'],['1,150','1 atm · 150 K'],['4,600','4 atm · 600 K']],500,226);
      $('out4').textContent=tr('P = '+P+' atm、T = '+T+' K：V = '+num(V,1)+' L。','P = '+P+' atm, T = '+T+' K: V = '+num(V,1)+' L.');
    }
    upds=[spin('p4',PL,S,paint,x=>'P = '+x+' atm'),spin('t4',TL,S,paint,x=>'T = '+x+' K')];
    resets.push(()=>{S.p4=0;S.t4=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 5 打開閥門：混合後的總壓 ── */
  (()=>{
    const c=ctx('lab5'),PA=[1,2,3,4],PB=[1,2,3],S={a5:0,b5:0};let seen=new Set(),upds;
    const box=(x0,z0,x1,z1,col)=>{c.save();c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x0,z0,x1-x0,z1-z0);c.restore()};
    function paint(){
      const pa=PA[S.a5],pb=PB[S.b5],P=(2*pa+3*pb)/5;
      [[2,'2'],[2.4,'2.4'],[3,'3']].forEach(([v,kk])=>{if(Math.abs(P-v)<1e-9)seen.add(kk)});
      clear(c,330);
      box(40,40,140,110,b);box(170,40,320,110,o);line(c,140,75,170,75,d,4);
      parts(c,42,42,138,108,pa*2,0,b,1,4,1);parts(c,172,42,318,108,pb*3,0,o,2,4,1);
      t(c,'A 2 L',90,128,20,b,80);t(c,'B 3 L',245,128,20,o,80);
      box(40,190,290,260,w);
      parts(c,42,192,288,258,pa*2,0,b,1,4,1);parts(c,42,192,288,258,pb*3,0,o,2,4,1);
      t(c,tr('打開閥門：5 L','Valve open: 5 L'),165,282,20,w,240);
      line(c,470,30,470,300,rgba(d,.3),2);
      t(c,tr('A：'+pa+' atm，B：'+pb+' atm','A: '+pa+' atm, B: '+pb+' atm'),500,50,24,w,450,'left');
      t(c,'P′ᴀ = '+pa+' × 2 / 5 = '+num(pa*2/5,1),500,96,23,b,450,'left');
      t(c,'P′ʙ = '+pb+' × 3 / 5 = '+num(pb*3/5,1),500,134,23,o,450,'left');
      t(c,'P總 = '+num(P,1)+' atm',500,184,30,Math.abs(P-2)<1e-9||Math.abs(P-2.4)<1e-9||Math.abs(P-3)<1e-9?g:y,450,'left');
      goals(c,seen,[['2','P總 = 2.0 atm'],['2.4','P總 = 2.4 atm'],['3','P總 = 3.0 atm']],500,236);
      $('out5').textContent=tr('A '+pa+' atm、B '+pb+' atm：混合後 P總 = '+num(P,1)+' atm。','A '+pa+' atm, B '+pb+' atm: total after mixing '+num(P,1)+' atm.');
    }
    upds=[spin('a5',PA,S,paint,x=>tr('A 瓶 '+x+' atm','Flask A '+x+' atm')),spin('b5',PB,S,paint,x=>tr('B 瓶 '+x+' atm','Flask B '+x+' atm'))];
    resets.push(()=>{S.a5=0;S.b5=0;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();
})();
