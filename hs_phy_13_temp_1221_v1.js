(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,phase,fitText:t,line,vec,dot,board,mount,parts,axes}=P13;
  mount('temp',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('兩條關係比一比：K̄ = 3/2 kT','Compare the two relations: K̄ = 3/2 kT'),tr('溫度加倍，動能加倍，速率只 ×√2','Double T: K doubles, speed only × √2'),tr('同溫度：動能相同，輕分子跑得快','Same T: same K, lighter molecules are faster'),tr('K̄ 與絕對溫度成正比','K̄ is proportional to absolute temperature')][n-1],
      ['K̄ = ½ m v² = 3/2 k T','K̄ ∝ T　　v_rms ∝ √T',tr('同溫：K̄ 相同，v_rms ∝ 1/√m','Same T: equal K̄, v_rms ∝ 1/√m'),'T → 0 K，K̄ → 0'][n-1]);
    if(n===1){
      const lines=[['P V = ⅔ N K̄',b,130],['P V = N k T',y,200],['⅔ K̄ = k T',w,270],['K̄ = 3/2 k T',g,345]];
      lines.forEach(([s,col,z],i)=>{const a=phase(p,i*.16,.4+i*.16);c.globalAlpha=a;t(c,s,310,z,34,col,520);c.globalAlpha=1});
      t(c,'k = 1.38×10⁻²³ J/K',310,404,24,d,500);
      row(0,'T = 300 K',w,27);row(1,'K̄ = 1.5 × 1.38×10⁻²³ × 300',b,22);row(2,'= 6.21×10⁻²¹ J',g,27);row(3,'T = 600 K',w,27);row(4,'K̄ = 1.24×10⁻²⁰ J',g,27);row(5,tr('溫度是平均動能的標尺','Temperature measures mean K'),y,23);
      return;
    }
    if(n===2){
      [[300,517,b,60],[600,731,o,330]].forEach(([T,v,col,x],i)=>{
        line(c,x,150,x,380,d,3);line(c,x,380,x+200,380,d,3);line(c,x,150,x+200,150,d,3);line(c,x+200,150,x+200,380,d,3);
        parts(c,x+4,154,x+196,376,10,p*6,col,i+10,6,v/517);
        t(c,T+' K',x+100,408,24,col,150);
        const s=phase(p,i*.1,.5+i*.1);vec(c,x+100,265,x+100+v/731*100*s,265,y,5);
        t(c,'v = '+v+' m/s',x+100,128,22,w,190);
      });
      row(0,'T：300 → 600 K',w,26);row(1,'K̄：6.21 → 12.4 ×10⁻²¹ J',b,22);row(2,tr('K̄ 變 2 倍','K̄ doubles'),y,26);row(3,'v：517 → 731 m/s',o,25);row(4,'731 / 517 = 1.41 = √2',g,25);row(5,tr('v ∝ √T，不是 ∝ T','v ∝ √T, not ∝ T'),d,24);
      return;
    }
    if(n===3){
      const Z=330;
      [[100,'He',1368,b],[330,'N₂',517,o]].forEach(([x,l,v,col],i)=>{
        const s=phase(p,i*.1,.5+i*.1);
        c.fillStyle=rgba(y,.45);c.fillRect(x,Z-100*s,70,100*s);c.strokeStyle=y;c.lineWidth=3;c.strokeRect(x,Z-100*s,70,100*s);
        t(c,l,x+35,Z+26,24,col,90);
        vec(c,x-6,Z-170,x-6+v/1368*150*s,Z-170,col,5);t(c,v+' m/s',x+80,Z-198,22,col,150);
      });
      t(c,tr('K̄ = 6.21×10⁻²¹ J（相同）','K̄ = 6.21×10⁻²¹ J (equal)'),290,Z+64,22,y,520);
      row(0,'T = 300 K',w,27);row(1,'He：M = 4',b,26);row(2,'N₂：M = 28',o,26);row(3,'v_He / v_N₂ = √(28/4)',y,24);row(4,'= √7 = 2.65',g,26);row(5,tr('質量小的，速率大','Lighter means faster'),d,24);
      return;
    }
    const X0=100,Z0=380,fx=T=>X0+T*.32,fz=K=>Z0-K*9.4;
    axes(c,X0,Z0,470,260,'T（K）','K̄（10⁻²¹ J）');
    [300,600,900,1200].forEach(T=>{t(c,String(T),fx(T),Z0+22,20,d,50);line(c,fx(T),Z0,fx(T),Z0+6,d,2)});
    [10,20].forEach(K=>t(c,String(K),X0-22,fz(K),20,d,36));
    const Te=1200*Math.min(1,q*1.3);line(c,fx(0),fz(0),fx(Te),fz(1.5*1.38*Te/100),b,4);
    [[300,6.21],[600,12.4]].forEach(([T,K],i)=>{if(q>.35+i*.25){dot(c,fx(T),fz(K),y,7);line(c,fx(T),fz(K),fx(T),Z0,rgba(y,.5),2,true);t(c,K+'',fx(T)-22,fz(K)-14,20,y,50)}});
    row(0,'K̄ = 3/2 k T',b,28);row(1,tr('過原點的直線','A line through the origin'),w,24);row(2,tr('斜率 = 3/2 k','Slope = 3/2 k'),y,25);row(3,'= 2.07×10⁻²³ J/K',y,24);row(4,tr('T → 0：K̄ → 0','T → 0: K̄ → 0'),g,26);row(5,tr('這是理想氣體的模型','The ideal-gas model'),d,23);
  });
})();
