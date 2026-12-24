(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,phase,fitText:t,line,vec,dot,board,mount,axes}=P13;
  mount('rms',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('方均根速率：v_rms = √(3RT / M)','Root-mean-square speed: v_rms = √(3RT / M)'),tr('v_rms 與 √T 成正比','v_rms is proportional to √T'),tr('同溫：分子愈輕，速率愈大','Same T: the lighter the molecule, the faster'),tr('與聲速同一數量級','Same order of magnitude as the speed of sound')][n-1],
      ['v_rms = √(3kT/m) = √(3RT/M)','v_rms ∝ √T',tr('同溫：v_rms ∝ 1 / √M','Same T: v_rms ∝ 1 / √M'),tr('v_聲 = v_rms √(γ/3)','v_sound = v_rms √(γ/3)')][n-1]);
    if(n===1){
      const L=[['3 R T = 3 × 8.31 × 300',b,126],['= 7483 J/mol',y,186],['÷ M = 0.028 kg/mol',w,246],['= 2.67×10⁵ m²/s²',y,306],['√ → 517 m/s',g,372]];
      L.forEach(([s,col,z],i)=>{const a=phase(p,i*.15,.4+i*.15);c.globalAlpha=a;t(c,s,310,z,i===4?32:28,col,520);c.globalAlpha=1});
      row(0,tr('N₂：M = 28 g/mol','N₂: M = 28 g/mol'),w,25);row(1,'R = 8.31 J/(mol·K)',b,23);row(2,'T = 300 K',w,26);row(3,'v_rms = 517 m/s',g,27);row(4,'≈ 1860 km/h',y,26);row(5,tr('M 要用 kg/mol','Use M in kg/mol'),o,24);
      return;
    }
    if(n===2){
      const X0=90,Z0=390,fx=T=>X0+T*.34,fz=v=>Z0-v*.2;
      axes(c,X0,Z0,470,270,'T（K）','v_rms（m/s）');
      [300,600,900,1200].forEach(T=>t(c,String(T),fx(T),Z0+22,20,d,50));[400,800,1200].forEach(v=>t(c,String(v),X0-24,fz(v),20,d,40));
      c.save();c.beginPath();const Te=1200*Math.min(1,q*1.25);for(let T=0;T<=Te;T+=10){const X=fx(T),Z=fz(Math.sqrt(890.8*T));T?c.lineTo(X,Z):c.moveTo(X,Z)}c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      [[100,298],[300,517],[600,731],[1200,1034]].forEach(([T,v],i)=>{if(q>.2+i*.18){dot(c,fx(T),fz(v),y,7);line(c,fx(T),fz(v),fx(T),Z0,rgba(y,.5),2,true);t(c,String(v),fx(T)+(i===3?-30:30),fz(v)-(i===3?16:-16),20,y,50)}});
      row(0,'v = √(890.8 T)',b,26);row(1,'100 K：298 m/s',w,25);row(2,'300 K：517 m/s',w,25);row(3,'1200 K：1034 m/s',w,25);row(4,tr('T ×4 → v ×2','T × 4 → v × 2'),g,27);row(5,tr('彎曲：不是直線','Curved: not a line'),d,24);
      return;
    }
    if(n===3){
      const G=[['H₂',1934,b],['He',1368,y],['N₂',517,o],['O₂',484,g],['CO₂',412,w]];
      G.forEach(([l,v,col],i)=>{const s=phase(p,i*.1,.5+i*.1),z=150+i*58;
        t(c,l,80,z,24,col,90);c.fillStyle=rgba(col,.45);c.fillRect(120,z-18,v/1934*380*s,36);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(120,z-18,v/1934*380*s,36);
        if(s>.9)t(c,String(v),120+v/1934*380+8,z,22,col,90,'left');});
      row(0,'T = 300 K',w,27);row(1,'v = √(3RT / M)',b,26);row(2,'H₂（M=2）1934',b,25);row(3,'N₂（M=28）517',o,25);row(4,'CO₂（M=44）412',w,25);row(5,tr('M 小 → v 大','Small M → large v'),g,26);
      return;
    }
    const Z=380;
    [[110,508,'v_rms',o],[330,347,tr('聲速','Sound'),b]].forEach(([x,v,l,col],i)=>{const s=phase(p,i*.15,.55+i*.15);
      c.fillStyle=rgba(col,.45);c.fillRect(x,Z-v*.55*s,100,v*.55*s);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x,Z-v*.55*s,100,v*.55*s);
      t(c,l,x+50,Z+26,24,col,140);if(s>.9)t(c,v+' m/s',x+50,Z-v*.55-18,22,w,150)});
    row(0,tr('空氣（M ≈ 29），300 K','Air (M ≈ 29), 300 K'),w,24);row(1,'v_rms = 508 m/s',o,25);row(2,tr('聲速 = 347 m/s','Sound = 347 m/s'),b,25);row(3,tr('v_rms / v聲 = 1.46','v_rms / v_sound = 1.46'),y,25);row(4,tr('= √(3 / γ)（γ = 1.4）','= √(3 / γ) (γ = 1.4)'),g,24);row(5,tr('聲音靠分子碰撞傳','Sound passes by collisions'),d,23);
  });
})();
