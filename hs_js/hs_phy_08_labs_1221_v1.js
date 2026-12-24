/* 五座動手做：每座都要學生自己調整變因，再比對預測。 */
(()=>{
  'use strict';
  const {b,o,y,g,d,w,num,clamp,rgba,fitText:t,line,vec,dot,cart,ball}=P08;
  const $=id=>document.getElementById(id);
  const ctx=id=>{const cv=$(id);return cv.getContext('2d')};
  const clear=(c,h)=>{c.fillStyle=W5.COL.bg;c.fillRect(0,0,960,h)};
  /* 通用：兩顆 −／＋ 鈕改變 list 裡的索引 */
  function spin(key,list,state,repaint,fmt){
    const down=$(key+'-down'),up=$(key+'-up'),val=$(key+'-value');
    const upd=()=>{val.textContent=fmt(list[state[key]]);down.disabled=state[key]<=0;up.disabled=state[key]>=list.length-1};
    down.onclick=()=>{state[key]--;upd();repaint()};up.onclick=()=>{state[key]++;upd();repaint()};
    upd();return upd;
  }
  const resets=[];
  document.getElementById('mode-student').addEventListener('click',()=>resets.forEach(f=>f()));
  document.addEventListener('motiontab',()=>resets.forEach(f=>f()));

  /* ── 1 同動量，誰的動能最大 ── */
  (()=>{
    const c=ctx('lab1'),M=[1,2,3,4,6],V=[1,2,3,4,5,6],S={m1:1,v1:1};let seen=new Set(),upds=[];
    function paint(){
      const m=M[S.m1],v=V[S.v1],pp=m*v,K=.5*m*v*v;
      if(pp===12)seen.add(m+','+v);
      clear(c,330);
      const r=16+9*Math.cbrt(m);
      line(c,40,262,300,262,d,3);ball(c,120,262-r,r,b,m+' kg');
      vec(c,120,262-2*r-18,120+22*v,262-2*r-18,w,5);t(c,'v = '+v+' m/s',120+11*v,262-2*r-44,23,w,170);
      line(c,340,30,340,300,rgba(d,.3),2);
      t(c,'p = m v',372,70,26,g,120,'left');line(c,500,70,500+8*pp,70,g,18);t(c,pp+' kg·m/s',500+8*pp+12,70,23,g,140,'left');
      t(c,'K = p² / 2m',372,140,26,y,150,'left');line(c,560,140,560+2.6*K,140,y,18);t(c,num(K,K%1?1:0)+' J',560+2.6*K+12,140,23,y,100,'left');
      line(c,500+96,52,500+96,88,rgba(w,.5),2,true);t(c,tr('目標 p = 12','Target p = 12'),500+96,38,22,w,150);
      const list=[...seen].map(s=>s.split(',').map(Number)).sort((a,b)=>a[0]-b[0]);
      t(c,tr('p = 12 的組合：','Combos with p = 12:'),372,205,23,d,200,'left');
      list.forEach(([mm,vv],i)=>t(c,mm+' kg × '+vv+' m/s → '+num(.5*mm*vv*vv,0)+' J',372+(i%2)*270,242+Math.floor(i/2)*34,22,i?w:w,260,'left'));
      $('out1').textContent=pp===12?tr('p = 12 kg·m/s，動能 K = '+num(K,0)+' J。','p = 12 kg·m/s, K = '+num(K,0)+' J.'):tr('把 p 調成 12 kg·m/s，再比較動能。目前 p = '+pp+'。','Tune p to 12 kg·m/s and compare K. Now p = '+pp+'.');
    }
    upds=[spin('m1',M,S,paint,x=>'m = '+x+' kg'),spin('v1',V,S,paint,x=>'v = '+x+' m/s')];
    resets.push(()=>{S.m1=1;S.v1=1;seen=new Set();upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 2 設計氣囊的緩衝時間 ── */
  (()=>{
    const c=ctx('lab2'),V=[10,15,20,25],DT=Array.from({length:15},(_,i)=>(i+1)*.02),S={v2:1,dt2:1};let upds;
    const LIMIT=6000;
    function paint(){
      const v=V[S.v2],dt=DT[S.dt2],J=60*v,F=J/dt,ok=F<=LIMIT;
      clear(c,330);
      const x0=70,z0=270,H=160,Bw=380*dt/.30;
      t(c,tr('F-t 圖（縱軸自動縮放）','F-t graph (auto-scaled y axis)'),250,34,23,d,380);
      line(c,x0-10,z0,x0+420,z0,d,2);line(c,x0,z0+8,x0,z0-190,d,2);
      c.save();c.beginPath();c.moveTo(x0,z0);c.lineTo(x0+Bw/2,z0-H);c.lineTo(x0+Bw,z0);c.closePath();c.fillStyle=rgba(ok?g:o,.25);c.fill();c.strokeStyle=ok?g:o;c.lineWidth=3;c.stroke();c.restore();
      line(c,x0,z0-H/2,x0+Bw,z0-H/2,y,2,true);
      t(c,'F均 = '+num(F,0)+' N',x0+Bw+10,z0-H/2,22,y,170,'left');t(c,'Δt = '+num(dt,2)+' s',x0+Bw/2,z0+26,22,w,130);
      line(c,540,30,540,300,rgba(d,.3),2);
      t(c,'Δp = 60 × '+v+' = '+J+' N·s',560,70,25,w,360,'left');
      t(c,'F均 = Δp / Δt',560,120,25,y,300,'left');
      line(c,560,190,560+300,190,'#29453c',16);line(c,560,190,560+Math.min(300,F/LIMIT*60),190,ok?g:o,16);
      line(c,560+60,168,560+60,212,w,3);t(c,tr('設計限值 6000 N','Design limit 6000 N'),560+60,150,21,w,200);
      t(c,ok?tr('達標','Within limit'):tr('超標','Over limit'),560+300,222,24,ok?g:o,100,'right');
      t(c,tr('至少需要 Δt ≥ ','Need Δt ≥ ')+num(J/LIMIT,2)+' s',560,270,24,d,340,'left');
      $('out2').textContent=ok?tr('平均力 '+num(F,0)+' N，沒有超過限值。','Average force '+num(F,0)+' N is within the limit.'):tr('平均力 '+num(F,0)+' N，超過 6000 N。把 Δt 拉長，或降低車速。','Average force '+num(F,0)+' N exceeds 6000 N. Lengthen Δt or lower the speed.');
    }
    upds=[spin('v2',V,S,paint,x=>'v = '+x+' m/s'),spin('dt2',DT,S,paint,x=>'Δt = '+num(x,2)+' s')];
    resets.push(()=>{S.v2=1;S.dt2=1;upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 3 讓黏在一起的兩車剛好停下 ── */
  (()=>{
    const c=ctx('lab3'),MB=[1,2,3],VB=[0,-1,-2,-3,-4,-5,-6],S={m3:0,v3:3};let upds;
    function paint(){
      const mb=MB[S.m3],vb=VB[S.v3],P=6+mb*vb,vf=P/(2+mb);
      clear(c,330);
      t(c,tr('碰前','Before'),70,40,23,d,80);t(c,tr('碰後','After'),70,190,23,d,80);
      line(c,40,160,500,160,d,2);line(c,40,310,500,310,d,2);
      cart(c,150,160,90,52,'A 2 kg',b);cart(c,350,160,40+mb*16,52,'B '+mb+' kg',o);
      vec(c,150,86,150+60,86,b,6);t(c,'+3',210,66,22,b,50);
      if(vb)vec(c,350,86,350+vb*20,86,o,6);else t(c,'0',350,86,22,o,50);
      t(c,String(vb).replace('-','−'),350+vb*10,66,22,o,60);
      cart(c,260,310,90+30+mb*14,52,'A + B',g);
      if(Math.abs(vf)>.01)vec(c,260,236,260+vf*40,236,g,6);
      t(c,'v = '+num(vf,2)+' m/s',260+vf*20,214,23,g,200);
      line(c,540,30,540,300,rgba(d,.3),2);
      const cx=730,sc=14;line(c,cx,60,cx,250,rgba(d,.4),2);
      for(const [row,l,val,col] of [[0,'pA',6,b],[1,'pB',mb*vb,o],[2,tr('合','Sum'),P,g]]){
        const z=84+row*52;t(c,l,560,z,23,col,60,'left');line(c,cx,z,cx+val*sc,z,col,16);
        t(c,(val>0?'+':'')+num(val,0).replace('-','−'),cx+(val>=0?val*sc+10:val*sc-10),z-22,22,col,70,val>=0?'left':'right');
      }
      t(c,'p總 = 6 + '+mb+' × ('+String(vb).replace('-','−')+') = '+num(P,0).replace('-','−'),560,250,23,y,380,'left');
      $('out3').textContent=P===0?tr('剛好停下！動量互相抵消。','They stop. The momenta cancel.'):tr('還在動，往 '+(P>0?'右':'左')+' 以 '+num(Math.abs(vf),2)+' m/s。','Still moving '+(P>0?'right':'left')+' at '+num(Math.abs(vf),2)+' m/s.');
    }
    upds=[spin('m3',MB,S,paint,x=>'mB = '+x+' kg'),spin('v3',VB,S,paint,x=>'vB = '+String(x).replace('-','−')+' m/s')];
    resets.push(()=>{S.m3=0;S.v3=3;upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 4 找出天平的支點 ── */
  (()=>{
    const c=ctx('lab4'),M=[1,2,3,4,5],S={a4:1,b4:0,f4:15};let upds;
    const PF=Array.from({length:31},(_,i)=>i/10);
    function paint(){
      const m1=M[S.a4],m2=M[S.b4],xf=PF[S.f4],cm=3*m2/(m1+m2),bal=Math.abs(xf-cm)<=.0501;
      clear(c,330);
      const X=x=>120+120*x,zb=190,ang=-clamp((xf-cm)*(m1+m2)*.025,-.3,.3);
      c.save();c.translate(X(xf),zb);c.rotate(ang);
      line(c,X(-.3)-X(xf),0,X(3.3)-X(xf),0,w,7);
      for(const [x,m,col,l] of [[0,m1,b,'A '+m1+' kg'],[3,m2,o,'B '+m2+' kg']]){
        const s=34+6*m;W5.rr(c,X(x)-X(xf)-s/2,-s-4,s,s,6);c.fillStyle=rgba(col,.22);c.fill();c.strokeStyle=col;c.lineWidth=3;c.stroke();
        t(c,l,X(x)-X(xf),-s/2-4,21,col,s+20);
      }
      c.restore();
      c.beginPath();c.moveTo(X(xf),zb+4);c.lineTo(X(xf)-24,zb+52);c.lineTo(X(xf)+24,zb+52);c.closePath();c.fillStyle=rgba(y,.3);c.fill();c.strokeStyle=y;c.lineWidth=3;c.stroke();
      line(c,X(0),zb+80,X(3),zb+80,rgba(d,.4),2);
      for(let i=0;i<=3;i++){line(c,X(i),zb+74,X(i),zb+86,d,2);t(c,i+' m',X(i),zb+106,21,d,60)}
      t(c,'x = '+num(xf,1)+' m',X(xf),zb+140,24,y,140);
      line(c,540+60,30,540+60,300,rgba(d,.3),2);
      t(c,bal?tr('平衡','Balanced'):(xf>cm?tr('左邊下沉','Left side sinks'):tr('右邊下沉','Right side sinks')),810,60,28,bal?g:o,220);
      if(bal){t(c,'xcm = (m1·0 + m2·3)/(m1 + m2)',810,130,22,y,300);t(c,'= '+num(3*m2,0)+' / '+(m1+m2)+' = '+num(cm,2)+' m',810,168,24,y,300)}
      else t(c,tr('移動支點，讓兩邊的力矩相等','Move the pivot until the torques match'),810,150,22,d,300);
      $('out4').textContent=bal?tr('支點在質心：x = '+num(xf,1)+' m，與公式 '+num(cm,2)+' m 吻合。','The pivot sits at the center of mass: x = '+num(xf,1)+' m matches '+num(cm,2)+' m.'):tr('先猜支點該往哪邊移，再按鍵檢查。','Predict which way to move the pivot, then try it.');
    }
    upds=[spin('a4',M,S,paint,x=>'A = '+x+' kg'),spin('b4',M,S,paint,x=>'B = '+x+' kg'),spin('f4',PF,S,paint,x=>'x = '+num(x,1)+' m')];
    resets.push(()=>{S.a4=1;S.b4=0;S.f4=15;upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();

  /* ── 5 要多大的質量比才到 7.9 km/s ── */
  (()=>{
    const c=ctx('lab5'),U=[2000,3000,4500],R=[1.5,2,3,4,5,6,8,10,12,15,20],S={u5:0,r5:2};let upds;
    function paint(){
      const u=U[S.u5],r=R[S.r5],dv=u*Math.log(r),ok=dv>=7900,need=Math.exp(7900/u);
      clear(c,330);
      const X0=70,K=660/10000;
      t(c,tr('末速增量 Δv（m/s）','Speed gain Δv (m/s)'),X0,36,23,d,300,'left');
      line(c,X0,80,X0+660,80,'#29453c',26);line(c,X0,80,X0+Math.min(660,dv*K),80,ok?g:o,26);
      line(c,X0+7900*K,50,X0+7900*K,110,w,3);t(c,'7900',X0+7900*K,130,22,w,80);
      t(c,num(dv,0)+' m/s',X0+Math.min(660,dv*K)+10,80,24,ok?g:o,140,'left');
      t(c,'Δv = u ln ( m0 / m )',X0,190,26,y,320,'left');
      t(c,'= '+u+' × ln '+r+' = '+num(dv,0),X0,232,26,y,420,'left');
      t(c,tr('用 u = '+u+' 達到 7900，需要 m0 / m ≥ '+num(need,1),'With u = '+u+' you need m0 / m ≥ '+num(need,1)),X0,282,23,d,700,'left');
      $('out5').textContent=ok?tr('達到 7.9 km/s（忽略重力與空氣阻力）。','Reached 7.9 km/s (ignoring gravity and drag).'):tr('還差 '+num(7900-dv,0)+' m/s。提高噴氣速率或質量比。','Short by '+num(7900-dv,0)+' m/s. Raise u or the mass ratio.');
    }
    upds=[spin('u5',U,S,paint,x=>'u = '+x+' m/s'),spin('r5',R,S,paint,x=>'m0/m = '+x)];
    resets.push(()=>{S.u5=0;S.r5=2;upds.forEach(f=>f());paint()});
    document.addEventListener('langchange',paint);paint();
  })();
})();
