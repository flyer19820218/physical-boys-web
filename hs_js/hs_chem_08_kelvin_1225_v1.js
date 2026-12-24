(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,axes}=C08;
  mount('kelvin',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('定壓下，體積隨攝氏溫度成直線','At constant pressure, V is linear in Celsius'),tr('把零點移到 −273°C，體積就和 T 成正比','Shift the zero to −273°C and V ∝ T'),tr('攝氏溫度加倍，體積不會加倍','Doubling °C does not double V'),tr('真實氣體在絕對零度前就液化了','Real gases liquefy before absolute zero')][n-1],
      ['T = t + 273（K）','V ∝ T（T 用 K）','要用 K 來比，不能用 °C','理想氣體是理想化的模型'][n-1]);
    const X0=90,Z0=390;
    if(n===1){
      const fx=tt=>X0+(tt+300)*1.1,fz=V=>Z0-V*.62;
      axes(c,X0,Z0,450,270,'t（°C）','V（mL）');
      [-200,-100,0,100].forEach(v=>{t(c,String(v),fx(v),Z0+22,20,d,50);line(c,fx(v),Z0,fx(v),Z0+6,d,2)});
      line(c,fx(0),Z0,fx(0),fz(273),rgba(d,.5),2,true);line(c,X0,fz(273),fx(0),fz(273),rgba(d,.5),2,true);
      t(c,'273',X0-24,fz(273),20,d,40);
      const t1=Math.min(1,q*2),t2=Math.max(0,(q-.5)*2);
      const ta=100-(100+173)*t1;   // solid from 100 down to -173
      line(c,fx(100),fz(373),fx(ta),fz(273+ta),b,4);
      if(t2>0){const te=-173-100*t2;line(c,fx(-173),fz(100),fx(te),fz(273+te),b,3,true);if(t2>.99)dot(c,fx(-273),fz(0),y,8)}
      dot(c,fx(0),fz(273),y,7);dot(c,fx(100),fz(373),y,7);
      row(0,tr('每升高 1°C，V 多 1 mL','Each +1°C adds 1 mL'),w,24);row(1,'0°C：V = 273 mL',y,26);row(2,'V = 273 + t（mL）',b,27);
      row(3,'100°C：V = 373 mL',w,25);row(4,tr('延長線：V → 0','Extended line: V → 0'),o,25);row(5,t2>.99?'t = −273°C':'',y,28);
      return;
    }
    if(n===2){
      const fx=T=>X0+T*1.05,fz=V=>Z0-V*.62;
      axes(c,X0,Z0,450,270,'T（K）','V（mL）');
      [100,200,300,400].forEach(v=>{t(c,String(v),fx(v),Z0+22,20,d,50);line(c,fx(v),Z0,fx(v),Z0+6,d,2)});
      const te=400*Math.min(1,q*1.4);line(c,fx(0),fz(0),fx(te),fz(te),b,4);
      [[273,'0°C'],[373,'100°C']].forEach(([T,lab],i)=>{if(q>.5+i*.2){dot(c,fx(T),fz(T),y,7);line(c,fx(T),fz(T),fx(T),Z0,rgba(y,.5),2,true);t(c,lab,fx(T)-(i?-40:40),fz(T)+(i?26:-18),20,y,70)}});
      dot(c,fx(0),fz(0),o,7);
      row(0,'T = t + 273',y,28);row(1,tr('0°C = 273 K','0°C = 273 K'),w,25);row(2,'27°C = 300 K',w,25);row(3,'100°C = 373 K',w,25);row(4,'−273°C = 0 K',o,25);row(5,tr('V ∝ T（過原點）','V ∝ T (through origin)'),b,25);
      return;
    }
    if(n===3){
      const z0=395,B=[[130,'27°C','300 K',6,b],[290,'54°C','327 K',6.54,o],[450,'327°C','600 K',12,g]];
      line(c,60,z0,570,z0,d,2);
      B.forEach(([x,tc,K,V,col],i)=>{
        const s=phase(p,i*.18,.55+i*.18),h=V*17*s;
        c.fillStyle=rgba(col,.45);c.fillRect(x-45,z0-h,90,h);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x-45,z0-h,90,h);
        t(c,num(V,V%1?2:0)+' L',x,z0-h-16,22,w,90);t(c,tc,x,z0+22,22,col,90);t(c,K,x,z0+46,22,col,90);
      });
      row(0,tr('27 → 54°C：看似加倍','27 → 54°C looks doubled'),w,24);row(1,tr('300 K → 327 K','300 K → 327 K'),o,26);row(2,tr('V 只變 1.09 倍','V only × 1.09'),o,26);row(3,tr('300 K → 600 K：加倍','300 K → 600 K: doubled'),g,24);row(4,tr('600 K = 327°C','600 K = 327°C'),g,26);row(5,tr('比例要用 K','Ratios need kelvin'),y,26);
      return;
    }
    // n===4 溫標
    const zb=410,sc=.66,fz=K=>zb-K*sc;
    line(c,300,fz(0),300,fz(400),d,4);
    const M=[[0,tr('絕對零度','Absolute zero'),0],[4,tr('液態氦 4 K','Liquid He 4 K'),1],[77,tr('液態氮 77 K','Liquid N₂ 77 K'),0],[273,tr('冰點 273 K','Ice point 273 K'),1],[300,tr('室溫 300 K','Room 300 K'),0],[373,tr('水沸點 373 K','Water boils 373 K'),1]];
    M.forEach(([K,lab,side],i)=>{
      const s=phase(p,i*.1,.4+i*.1);if(s<=0)return;
      dot(c,300,fz(K),i?y:o,8);
      if(side){line(c,308,fz(K),340,fz(K),d,2);t(c,lab,346,fz(K)-(K===4?10:0),22,w,225,'left')}
      else{line(c,260,fz(K),292,fz(K),d,2);t(c,lab,254,fz(K)+(K===0?-10:0),22,w,215,'right')}
    });
    row(0,tr('He 在 4 K 才液化','He liquefies at 4 K'),b,24);row(1,tr('N₂ 在 77 K 液化','N₂ liquefies at 77 K'),b,24);row(2,tr('液化後 V 不再 ∝ T','After that V ≠ ∝ T'),o,24);row(3,tr('0 K 到不了，只能逼近','0 K is unreachable'),w,24);row(4,tr('理想氣體：不液化','Ideal gas: never liquefies'),g,24);
  });
})();
