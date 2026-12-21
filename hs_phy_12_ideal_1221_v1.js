(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,axes,cyl,parts}=P12;
  mount('ideal',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('三個定律合成：PV / T 為定值','The three laws combine: PV/T is constant'),tr('1 mol 的體積由 P 與 T 決定','The volume of 1 mol depends on P and T'),tr('由 P、V、T 求莫耳數與質量','Find moles and mass from P, V, T'),tr('密度 ρ = PM / RT，M 愈小愈輕','ρ = PM/RT: smaller M, lighter gas')][n-1],
      ['P₁V₁/T₁ = P₂V₂/T₂','P V = n R T','n = P V / (R T)','ρ = P M / (R T)'][n-1]);
    if(n===1){
      const s=phase(p,.1,.75),V=6-2*s;
      cyl(c,140,400,120,150,200,b,12,p*6,1,1);
      cyl(c,410,400,120,25*V,200,o,12,p*8,2,1.15);
      vec(c,235,290,315,290,y,6);
      t(c,'1 atm · 6 L · 300 K',140,432,22,b,200);t(c,'2 atm · '+num(V,1)+' L · T₂',410,432,22,o,200);
      row(0,tr('n 固定','n fixed'),w,26);row(1,'P₁V₁ / T₁ = P₂V₂ / T₂',y,23);row(2,'1×6 / 300 = 2×4 / T₂',b,24);row(3,'T₂ = 400 K',g,28);row(4,'= 127°C',g,27);
      return;
    }
    if(n===2){
      const C=[[130,22.4,'0°C · 1 atm','22.4 L',b],[300,24.6,'300 K · 1 atm','24.6 L',y],[470,12.3,'300 K · 2 atm','12.3 L',o]];
      C.forEach(([x,V,lab,txt,col],i)=>{
        const s=phase(p,i*.18,.6+i*.18);
        cyl(c,x,405,110,V*9*s,240,col,10,p*5,i+1,1);
        t(c,lab,x,425,22,col,150);t(c,txt,x,451,22,w,120);
      });
      row(0,'P V = n R T',y,28);row(1,'R = 0.082 L·atm/(mol·K)',w,22);row(2,tr('1 mol，0°C，1 atm：22.4 L','1 mol, 0°C, 1 atm: 22.4 L'),b,22);row(3,tr('300 K，1 atm：24.6 L','300 K, 1 atm: 24.6 L'),y,24);row(4,tr('300 K，2 atm：12.3 L','300 K, 2 atm: 12.3 L'),o,24);
      return;
    }
    if(n===3){
      c.save();W5.rr(c,90,150,200,250,34);c.fillStyle=rgba(b,.14);c.fill();c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      parts(c,100,170,280,390,Math.round(18*Math.min(1,q*1.5)),p*6,b,3,6,1);
      t(c,'8.2 L',190,420,22,w,150);
      t(c,'3.0 atm',420,200,26,y,200);t(c,'300 K',420,250,26,o,200);t(c,'n = ?',420,320,32,g,200);
      row(0,'n = P V / (R T)',y,26);row(1,'= 3.0 × 8.2 / (0.082 × 300)',w,22);row(2,'= 24.6 / 24.6',b,26);row(3,'n = 1.0 mol',g,30);row(4,tr('若是 O₂：m = 1.0 × 32 = 32 g','If O₂: m = 1.0 × 32 = 32 g'),o,23);
      return;
    }
    const z0=410,H=[[130,'He','M = 4',.163,b],[300,tr('空氣','Air'),'M ≈ 29',1.18,y],[470,'CO₂','M = 44',1.79,o]];
    line(c,60,z0,570,z0,d,2);
    H.forEach(([x,nm,Ms,r,col],i)=>{
      const s=phase(p,i*.18,.6+i*.18),h=r*120*s;
      c.fillStyle=rgba(col,.45);c.fillRect(x-45,z0-h,90,h);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x-45,z0-h,90,h);
      t(c,num(r*s,2)+' g/L',x,z0-h-16,22,w,110);t(c,nm+'　'+Ms,x,z0+24,22,col,150);
    });
    row(0,'ρ = m / V = P M / (R T)',y,23);row(1,tr('1 atm，300 K：RT = 24.6','1 atm, 300 K: RT = 24.6'),w,23);row(2,'He：4 / 24.6 = 0.16',b,24);row(3,tr('空氣：29 / 24.6 = 1.18','Air: 29 / 24.6 = 1.18'),y,24);row(4,tr('M 小 → 密度小 → 上升','Small M → low density → rises'),g,22);
  });
})();
