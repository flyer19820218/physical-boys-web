(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,axes,cyl}=P12;
  mount('boyle',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('溫度與量不變：體積減半，壓力加倍','Fixed n and T: half the volume, double the pressure'),tr('P–V 圖是一條雙曲線','The P–V graph is a hyperbola'),tr('P 對 1/V 作圖是過原點的直線','P against 1/V is a line through the origin'),tr('潛水：壓力是水面的 4 倍','Diving: four times the surface pressure')][n-1],
      ['P V = 常數（n、T 固定）','P V = 4 L·atm','P = 4 × (1/V)','空氣量 ∝ 壓力，時間 ∝ 1/壓力'][n-1]);
    const X0=90,Z0=390;
    if(n===1){
      const C=[[130,4,1],[300,2,2],[470,1,4]];
      C.forEach(([x,V,P],i)=>{
        const s=phase(p,i*.15,.6+i*.15),h=50*(4-(4-V)*s);
        cyl(c,x,380,110,h,210,b,12,p*7,i+1,1);
        const Pn=1+(P-1)*s;
        t(c,'V = '+num(h/50,1)+' L',x,402,22,w,150);t(c,'P = '+num(4/(h/50),1)+' atm',x,430,22,y,150);
        void Pn;
      });
      row(0,tr('n、T 固定','n and T fixed'),w,26);row(1,'P V = 4 L·atm',y,27);row(2,'1 × 4 = 4',b,26);row(3,'2 × 2 = 4',b,26);row(4,'4 × 1 = 4',b,26);row(5,tr('V 減半 → P 加倍','V halves → P doubles'),g,25);
      return;
    }
    if(n===2){
      const fx=V=>X0+V*85,fz=P=>Z0-P*52;
      axes(c,X0,Z0,450,290,'V（L）','P（atm）');
      [1,2,3,4,5].forEach(v=>{t(c,String(v),fx(v),Z0+22,20,d,40)});[1,2,3,4].forEach(v=>t(c,String(v),X0-20,fz(v),20,d,30));
      c.save();c.beginPath();const vmax=.9+4.1*Math.min(1,q*1.2);for(let V=.9;V<=vmax;V+=.05){const X=fx(V),Z=fz(4/V);V===.9?c.moveTo(X,Z):c.lineTo(X,Z)}c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      [[1,4],[2,2],[4,1]].forEach(([V,P],i)=>{if(q>.25+i*.22){c.fillStyle=rgba(y,.16);c.fillRect(X0,fz(P),fx(V)-X0,Z0-fz(P));line(c,fx(V),fz(P),fx(V),Z0,rgba(y,.6),2,true);line(c,X0,fz(P),fx(V),fz(P),rgba(y,.6),2,true);dot(c,fx(V),fz(P),y,7)}});
      row(0,'P = 4 / V',b,28);row(1,'(1 L, 4 atm)：面積 4',y,24);row(2,'(2 L, 2 atm)：面積 4',y,24);row(3,'(4 L, 1 atm)：面積 4',y,24);row(4,tr('面積 = P V = 定值','Area = PV = constant'),g,25);
      return;
    }
    if(n===3){
      const fx=u=>X0+u*360,fz=P=>Z0-P*52;
      axes(c,X0,Z0,450,290,'1/V（1/L）','P（atm）');
      [.25,.5,.75,1].forEach(v=>t(c,String(v),fx(v),Z0+22,20,d,50));[1,2,3,4].forEach(v=>t(c,String(v),X0-20,fz(v),20,d,30));
      const ue=1.2*Math.min(1,q*1.3);line(c,fx(0),fz(0),fx(ue),fz(4*ue),b,4);
      [[.25,1,'4 L'],[.5,2,'2 L'],[1,4,'1 L']].forEach(([u,P,lab],i)=>{if(q>.25+i*.2){dot(c,fx(u),fz(P),y,7);line(c,fx(u),fz(P),fx(u),Z0,rgba(y,.5),2,true);t(c,lab,fx(u)+(i===2?-50:44),fz(P)+(i===2?-4:-14),20,y,60)}});
      row(0,'P = 4 × (1/V)',b,27);row(1,tr('過原點的直線','A line through the origin'),w,24);row(2,tr('斜率 = nRT','Slope = nRT'),y,26);row(3,tr('斜率 = 4 L·atm','Slope = 4 L·atm'),y,26);row(4,tr('P ∝ 1/V','P ∝ 1/V'),g,27);
      return;
    }
    // n===4 潛水氣瓶
    c.save();W5.rr(c,50,170,90,230,28);c.fillStyle=rgba(b,.18);c.fill();c.strokeStyle=b;c.lineWidth=3;c.stroke();c.restore();
    t(c,'12 L',95,260,24,b,80);t(c,'200 atm',95,296,22,w,84);
    t(c,tr('可用空氣','Usable air'),360,118,22,w,380);t(c,'(200 − 50) × 12 = 1800 L',360,150,24,y,380);
    [[230,tr('水面　1 atm　20 L/min','Surface · 1 atm · 20 L/min'),90,b,'90 min'],[320,tr('30 m　4 atm　80 L/min','30 m · 4 atm · 80 L/min'),22.5,o,'22.5 min']].forEach(([z,lab,m,col,txt],i)=>{
      const s=phase(p,i*.25,.55+i*.25);
      t(c,lab,200,z-26,22,col,380,'left');
      c.fillStyle=rgba(col,.45);c.fillRect(200,z-12,4*m*s,40);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(200,z-12,4*m*s,40);
      if(s>.95)t(c,txt,200+4*m+(m>50?-60:60),z+8,24,w,110);
    });
    row(0,tr('氣瓶 12 L，200 → 50 atm','Tank 12 L, 200 → 50 atm'),w,24);row(1,tr('1800 L（折成 1 atm）','1800 L (at 1 atm)'),y,25);row(2,tr('水面：1800 / 20 = 90 min','Surface: 1800/20 = 90 min'),b,24);row(3,tr('30 m：1800 / 80 = 22.5 min','30 m: 1800/80 = 22.5 min'),o,24);row(4,tr('壓力 × 4 → 時間 ÷ 4','Pressure × 4 → time ÷ 4'),g,25);
  });
})();
