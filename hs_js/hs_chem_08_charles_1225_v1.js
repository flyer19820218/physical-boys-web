(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,axes,cyl}=C08;
  mount('charles',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('定壓：V 與 T 成正比','Constant P: V is proportional to T'),tr('300 K 加熱到 600 K，體積加倍','Heating 300 K to 600 K doubles V'),tr('定容：P 與 T 成正比','Constant V: P is proportional to T'),tr('噴霧罐受熱，壓力升高','A heated spray can gains pressure')][n-1],
      ['V / T = 常數（P、n 固定）','V₁ / T₁ = V₂ / T₂','P / T = 常數（V、n 固定）','P₁ / T₁ = P₂ / T₂'][n-1]);
    const X0=90,Z0=390;
    if(n===1){
      const fx=T=>X0+T*1.05,fz=V=>Z0-V*30;
      axes(c,X0,Z0,450,290,'T（K）','V（L）');
      [100,200,300,400].forEach(v=>t(c,String(v),fx(v),Z0+22,20,d,50));[2,4,6,8].forEach(v=>t(c,String(v),X0-20,fz(v),20,d,30));
      const te=400*Math.min(1,q*1.3);line(c,fx(0),fz(0),fx(te),fz(.02*te),b,4);
      [[150,3],[300,6],[400,8]].forEach(([T,V],i)=>{if(q>.25+i*.22){dot(c,fx(T),fz(V),y,7);line(c,fx(T),fz(V),fx(T),Z0,rgba(y,.5),2,true);line(c,X0,fz(V),fx(T),fz(V),rgba(y,.5),2,true)}});
      row(0,'V / T = 0.02 L/K',b,26);row(1,'150 K：3.0 L',y,25);row(2,'300 K：6.0 L',y,25);row(3,'400 K：8.0 L',y,25);row(4,'V ∝ T',g,28);
      return;
    }
    if(n===2){
      const s=phase(p,0,.8);
      cyl(c,150,405,120,120,260,b,14,p*5,1,1);
      cyl(c,420,405,120,120+120*s,260,o,14,p*9,2,1+.41*s);
      vec(c,285,300,350,300,y,6);t(c,'+ ' + tr('加熱','heat'),318,270,22,y,90);
      t(c,'300 K · 6 L',150,440,22,b,170);t(c,num(300+300*s,0)+' K · '+num(6+6*s,0)+' L',420,440,22,o,190);
      row(0,tr('P 不變（活塞重量不變）','P fixed (same piston weight)'),w,23);row(1,'V₂ = V₁ × T₂ / T₁',y,25);row(2,'6 × 600 / 300 = 12 L',b,25);row(3,tr('分子變快，活塞被推高','Faster molecules push the piston up'),o,22);row(4,'600 K = 327°C',g,26);
      return;
    }
    if(n===3){
      const fx=T=>X0+T*.85,fz=P=>Z0-P*70;
      axes(c,X0,Z0,450,290,'T（K）','P（atm）');
      [100,200,300,400,500].forEach(v=>t(c,String(v),fx(v),Z0+22,20,d,50));[1,2,3].forEach(v=>t(c,String(v),X0-20,fz(v),20,d,30));
      const te=500*Math.min(1,q*1.3);line(c,fx(0),fz(0),fx(te),fz(te/150),b,4);
      [[300,2],[360,2.4],[450,3]].forEach(([T,P],i)=>{if(q>.25+i*.22){dot(c,fx(T),fz(P),y,7);line(c,fx(T),fz(P),fx(T),Z0,rgba(y,.5),2,true);line(c,X0,fz(P),fx(T),fz(P),rgba(y,.5),2,true)}});
      row(0,tr('剛性容器，V 不變','Rigid tank, fixed V'),w,25);row(1,'P / T = 2.0 / 300',b,25);row(2,'360 K：P = 2.4 atm',y,24);row(3,'450 K：P = 3.0 atm',y,24);row(4,'P ∝ T',g,28);
      return;
    }
    const z0=400;
    line(c,60,z0,570,z0,d,2);line(c,60,z0-5*40,570,z0-5*40,o,2,true);t(c,tr('安全上限 5 atm','Safe limit 5 atm'),70,z0-5*40-16,22,o,200,'left');
    [[130,'27°C','300 K',3,b],[290,'127°C','400 K',4,y],[450,'327°C','600 K',6,o]].forEach(([x,tc,K,P,col],i)=>{
      const s=phase(p,i*.2,.55+i*.2),h=P*40*s;
      c.fillStyle=rgba(col,.45);c.fillRect(x-45,z0-h,90,h);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x-45,z0-h,90,h);
      t(c,num(P*s,1)+' atm',x,z0-h-16,22,w,100);t(c,tc,x,z0+22,22,col,90);t(c,K,x,z0+46,22,col,90);
    });
    row(0,tr('密閉罐 V 不變、27°C 時 3 atm','Sealed can, 3 atm at 27°C'),w,22);row(1,'P₂ = 3 × 600 / 300',y,25);row(2,'= 6 atm > 5 atm',o,26);row(3,tr('近火會爆裂','Near a fire it bursts'),o,26);row(4,tr('T 要用 K 代入','Use kelvin in the formula'),g,24);
  });
})();
