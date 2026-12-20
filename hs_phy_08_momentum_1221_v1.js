(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,cart,ball}=P08;
  mount('momentum',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('同樣速率，質量大的動量大','Same speed, larger mass, larger momentum'),tr('動量有方向：先選正向','Momentum has a sign: choose a positive direction'),tr('碰牆反彈：Δp = pf − pi','Rebound from a wall: Δp = pf − pi'),tr('同動量、不同動能','Equal momentum, unequal kinetic energy')][n-1],
      ['p = m v','p = m v　　向右為正，向左為負','Δp = pf − pi','同動量 → 同停止時間　　K = p² / 2m'][n-1]);
    if(n===1){
      ground(c,330);
      const xa=150+36*q,xb=380+36*q;
      ball(c,xa,330-42,42,b,'A');ball(c,xb,330-24,24,o,'B');
      vec(c,xa,330-100,xa+60*q,330-100,w);vec(c,xb,330-70,xb+60*q,330-70,w);
      t(c,'v = 3',xa+30,330-124,24,w,110);t(c,'v = 3',xb+30,330-94,24,w,110);
      vec(c,xa-40,376,xa-40+144*q,376,g,7);vec(c,xb-24,376,xb-24+48*q,376,g,7);
      t(c,'p = 18',xa+30,408,24,g,120);t(c,'p = 6',xb,408,24,g,120);
      row(0,'A   m = 6 kg',b);row(1,'B   m = 2 kg',o);row(2,tr('速率相同 3 m/s','Both 3 m/s'),w);
      row(3,'p = m v',y);row(4,'pA = 18 kg·m/s',g);row(5,'pB = 6 kg·m/s',g);
      return;
    }
    if(n===2){
      ground(c,330);
      const xl=120+110*q,xr=480-110*q;
      cart(c,xl,330,86,50,tr('左車','L'),b);cart(c,xr,330,86,50,tr('右車','R'),o);
      vec(c,xl,255,xl+80,255,b,6);vec(c,xr,255,xr-80,255,o,6);
      t(c,'+8',xl+40,228,26,b,100);t(c,'−8',xr-40,228,26,o,100);
      vec(c,80,400,150,400,d,2);t(c,tr('正向','+'),190,400,24,d,80);
      row(0,tr('向右為正','Right is positive'),w);row(1,tr('左車  2×(+4) = +8','L  2×(+4) = +8'),b,26);row(2,tr('右車  2×(−4) = −8','R  2×(−4) = −8'),o,26);
      row(3,tr('合動量 = 0','Total p = 0'),y);row(4,tr('動能各 16 J，並非靜止','K = 16 J each, not at rest'),g,24);
      return;
    }
    if(n===3){
      ground(c,226);
      line(c,520,120,520,226,w,5);for(let z=130;z<226;z+=16)line(c,520,z,532,z-10,d,2);
      const hit=.5,xx=q<hit?100+(504-100-18)*(q/hit):504-18-(504-100-18)*.4*((q-hit)/(1-hit));
      ball(c,xx,226-18,18,o);
      if(q<hit)vec(c,xx,170,xx+50,170,w);else vec(c,xx,170,xx-34,170,w);
      t(c,q<hit?'+6 m/s':'−4 m/s',xx,144,24,w,120);
      const ox=300,oz=380,s=22,u=phase(p,.3,.8);
      t(c,tr('把兩個動量箭頭擺在同一起點','Draw both momenta from one origin'),310,285,23,d,520);
      vec(c,ox,oz,ox+3*s,oz,b,5);t(c,'pi = +3',ox+3*s+36,oz+4,23,b,110,'left');
      vec(c,ox,oz,ox-2*s*u-.01,oz,o,5);t(c,'pf = −2',ox-2*s-12,oz+4,23,o,110,'right');
      if(u>.9){vec(c,ox+3*s,oz-34,ox-2*s,oz-34,g,6);t(c,'Δp = −5',ox-14,oz-62,25,g,130);
        line(c,ox+3*s,oz-4,ox+3*s,oz-34,rgba(d,.5),1.5,true);line(c,ox-2*s,oz-4,ox-2*s,oz-34,rgba(d,.5),1.5,true)}
      row(0,tr('球 0.5 kg','Ball 0.5 kg'),w);row(1,tr('碰前 +6 m/s','Before +6 m/s'),b);row(2,tr('碰後 −4 m/s','After −4 m/s'),o);
      row(3,'Δp = (−2) − (+3)',y);row(4,'Δp = −5 kg·m/s',g);row(5,tr('方向朝左','Points left'),g);
      return;
    }
    const tt=2*q,xa=70+50*(2*tt-.5*tt*tt),xb=70+50*(6*tt-1.5*tt*tt);
    ground(c,260);ground(c,380);
    ball(c,xa,260-30,30,b,'A');ball(c,xb,380-18,18,o,'B');
    line(c,70,426,70+100*q,426,y,6);t(c,'t = '+num(tt,1)+' s',70+100*q+10,426,24,y,120,'left');
    if(q>.995){
      for(const [x,z,col,l] of [[170,260,b,'2 m'],[370,380,o,'6 m']]){line(c,x+(l==='2 m'?30:18),z-62,x+(l==='2 m'?30:18),z,col,2,true);t(c,l,x+(l==='2 m'?30:18),z-76,24,col,80)}
    }
    row(0,tr('p 都是 12 kg·m/s','Both p = 12 kg·m/s'),w);row(1,tr('同樣用 6 N 煞車','Same 6 N braking force'),w);
    row(2,'t = p / F = 2 s',y);row(3,tr('KA = 12 J，停 2 m','KA = 12 J, stops in 2 m'),b);row(4,tr('KB = 36 J，停 6 m','KB = 36 J, stops in 6 m'),o);row(5,'K = p² / 2m',g);
  });
})();
