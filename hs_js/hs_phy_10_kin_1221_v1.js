(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,cart,ball}=P10;
  mount('kin',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('從 F = ma 推出 ½mv²','From F = ma to ½mv²'),tr('速率加倍，動能變四倍','Double the speed, four times the kinetic energy'),tr('停車距離與速率平方成正比','Stopping distance grows as v²'),tr('同樣動量，動能不同','Same momentum, different kinetic energy')][n-1],
      ['K = ½ m v²','K ∝ v²','d = K / F ∝ v²','K = p² / 2m'][n-1]);
    if(n===1){
      ground(c,380);
      const x=9*q,v=Math.sqrt(2*2*x),px=120+x*40;
      cart(c,px,380,100,64,'2 kg',b);
      vec(c,px-50,350,px-110,350,y,6);t(c,'F = 4 N',px-100,322,22,y,100);
      line(c,120,424,480,424,d,2);t(c,'d = 9 m',300,446,22,d,100);
      row(0,'a = F / m = 2 m/s²',w,25);row(1,'v² = 2 a d',b,27);row(2,'F d = ½ m v²',y,28);
      row(3,'x = '+num(x,1)+' m　v = '+num(v,1),w,24);row(4,'K = ½ m v² = '+num(v*v,1)+' J',g,25);row(5,'F d = 4 × '+num(x,1)+' = '+num(4*x,1),y,25);
      return;
    }
    if(n===2){
      const z0=400,sc=.0012;
      line(c,50,z0,570,z0,d,2);
      [[10,50,b,150],[20,200,o,380]].forEach(([v,K,col,x],i)=>{
        const s=phase(p,i*.2,.5+i*.2),h=K*1000*sc*s;
        c.fillStyle=rgba(col,.45);c.fillRect(x-40,z0-h,80,h);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x-40,z0-h,80,h);
        t(c,v+' m/s',x,z0+24,24,col,100);t(c,K+' kJ',x,z0-h-14,24,w,100);
      });
      row(0,'m = 1000 kg',w,26);row(1,'10 m/s：K = 50 kJ',b,26);row(2,'20 m/s：K = 200 kJ',o,26);
      row(3,tr('v × 2　→　K × 4','v × 2　→　K × 4'),y,28);row(4,'K = ½ × 1000 × v²',w,24);row(5,tr('速率的影響比質量大','Speed matters more than mass'),d,24);
      return;
    }
    if(n===3){
      ground(c,380);
      const s=phase(p,0,.9);
      [[10,5,b,150],[20,20,o,150]].forEach(([v,dd,col,zz],i)=>{
        const z=i?330:240,sc=12,x0=60;
        line(c,35,z+40,575,z+40,d,3);
        const dist=dd*sc*(1-(1-s)*(1-s));
        cart(c,x0+60+dist,z+40,90,44,v+' m/s',col);
        line(c,x0+60,z+44,x0+60+dd*sc,z+44,rgba(col,.8),3,true);
        t(c,'d = '+num(dd*s*(2-s),1)+' m',x0+60+dd*sc/2,z+74,22,col,120);
      });
      c.fillStyle=W5.COL.bg;
      row(0,'F = 10000 N（'+tr('固定','fixed')+'）',y,24);row(1,'10 m/s：d = 50000 / 10000',b,22);row(2,'= 5 m',b,28);
      row(3,'20 m/s：d = 200000 / 10000',o,22);row(4,'= 20 m',o,28);row(5,tr('速率 ×2　→　距離 ×4','Speed × 2 → distance × 4'),y,24);
      return;
    }
    const z0=400;
    line(c,50,z0,570,z0,d,2);
    const data=[['A  6 kg · 2 m/s',12,12,b,150],['B  2 kg · 6 m/s',12,36,o,400]];
    data.forEach(([lab,pp,K,col,x],i)=>{
      const s=phase(p,i*.15,.5+i*.15);
      c.fillStyle=rgba(w,.25);c.fillRect(x-70,z0-pp*5*s,50,pp*5*s);c.strokeStyle=w;c.lineWidth=2;c.strokeRect(x-70,z0-pp*5*s,50,pp*5*s);
      c.fillStyle=rgba(col,.45);c.fillRect(x-10,z0-K*5*s,50,K*5*s);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x-10,z0-K*5*s,50,K*5*s);
      t(c,lab,x-15,z0+24,22,col,200);
      t(c,'p',x-45,z0-pp*5*s-12,22,w,40);t(c,K+' J',x+15,z0-K*5*s-12,22,col,70);
    });
    row(0,'p = mv = 12 kg·m/s',w,24);row(1,tr('兩個球一樣','Identical for both'),w,26);row(2,'K = p² / 2m',y,28);
    row(3,'A：K = 144 / 12 = 12 J',b,24);row(4,'B：K = 144 / 4 = 36 J',o,24);row(5,tr('p 是向量，K 是純量','p is a vector, K a scalar'),d,24);
  });
})();
