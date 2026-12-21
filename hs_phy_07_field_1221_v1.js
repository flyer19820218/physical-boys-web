(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,ball,axes}=P07;
  const G0=9.8;
  mount('field',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('同一處，所有物體的 g 一樣','At one place every body has the same g'),tr('離地愈高，g 愈小','Higher up, smaller g'),tr('不同天體的 g 不同','Different bodies, different g'),tr('★ 地球內部：g 與 r 成正比','★ Inside Earth: g grows with r')][n-1],
      ['g = G M / R²','g = g₀ / (r / R)²',tr('g = G M / R²　質量大、半徑小，g 就大','g = G M / R²'),tr('r < R：g = g₀ r / R','r < R: g = g₀ r / R')][n-1]);
    if(n===1){
      ground(c,380);
      const z=130+200*q*q,zb=z;
      ball(c,170,zb,14,b,'1');ball(c,330,zb,26,o,'4');
      vec(c,170,zb+30,170,zb+30+20,y,5);vec(c,330,zb+42,330,zb+42+80*0+80,y,5);
      t(c,'m g',215,zb+44,22,y,50);t(c,'m g',375,zb+80,22,y,50);
      row(0,tr('1 kg：F = 9.8 N','1 kg: F = 9.8 N'),b,26);row(1,tr('4 kg：F = 39.2 N','4 kg: F = 39.2 N'),o,26);
      row(2,'a = F / m',w,28);row(3,tr('兩者都是 9.8 m/s²','Both 9.8 m/s²'),y,26);
      row(4,tr('同時落地','Land together'),g,26);row(5,tr('m 在 GMm/R² 與 ma 中約掉','m cancels in GMm/R² = ma'),d,22);
      return;
    }
    const X0=90,Z0=392,PW=400,PH=250;
    if(n===2){
      axes(c,X0,Z0,PW+90,PH+30,'r / R','g（m/s²）');
      const fx=r=>X0+(r-1)/3*PW,fz=gg=>Z0-gg*PH/10.5;
      c.save();c.beginPath();for(let r=1;r<=4.001;r+=.05){const gg=G0/(r*r);r<1.01?c.moveTo(fx(r),fz(gg)):c.lineTo(fx(r),fz(gg))}
      c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      [1,2,3,4].forEach(r=>{line(c,fx(r),Z0,fx(r),Z0+8,d,2);t(c,String(r),fx(r),Z0+22,22,d,40)});
      const r=1+3*q,gg=G0/(r*r);
      line(c,fx(r),Z0,fx(r),fz(gg),rgba(y,.6),2,true);line(c,X0,fz(gg),fx(r),fz(gg),rgba(y,.6),2,true);dot(c,fx(r),fz(gg),y,9);
      t(c,'9.8',X0-24,fz(9.8),22,d,50);
      row(0,'r = '+num(r,2)+' R',w,28);row(1,tr('離地 h = ','h = ')+num((r-1)*6371,0)+' km',w,25);
      row(2,'g = '+num(gg,2),y,30);row(3,'g / g₀ = 1 / '+num(r*r,2),b,26);
      row(4,tr('r = 2R：g = 2.45','r = 2R: g = 2.45'),g,25);row(5,tr('ISS 高度：g ≈ 8.6','At ISS height: g ≈ 8.6'),d,24);
      return;
    }
    if(n===3){
      const names=[tr('月球','Moon'),tr('火星','Mars'),tr('地球','Earth'),tr('木星','Jupiter')],vals=[1.62,3.71,9.8,24.8],cols=[d,o,b,y];
      const z0=400,s=9.4;
      line(c,50,z0,560,z0,d,2);
      vals.forEach((v,i)=>{
        const x=70+i*125,h=v*s*Math.min(1,phase(p,i*.1,.5+i*.12));
        c.fillStyle=rgba(cols[i],.45);c.fillRect(x,z0-h,84,h);c.strokeStyle=cols[i];c.lineWidth=3;c.strokeRect(x,z0-h,84,h);
        t(c,names[i],x+42,z0+24,24,cols[i],100);t(c,num(v,v<10?2:1),x+42,z0-h-16,24,w,80);
      });
      t(c,'m/s²',545,z0+24,22,d,60);
      row(0,tr('月球 M ≈ M地/81','Moon: M ≈ M⊕/81'),d,24);row(1,tr('月球 R ≈ 0.27 R地','Moon: R ≈ 0.27 R⊕'),d,24);
      row(2,tr('→ g月 ≈ g地 / 6','→ g(Moon) ≈ g⊕ / 6'),y,26);
      row(3,tr('木星 M ≈ 318 M地','Jupiter: M ≈ 318 M⊕'),y,24);row(4,tr('木星 R ≈ 11 R地','Jupiter: R ≈ 11 R⊕'),y,24);
      row(5,tr('→ g ≈ 2.5 g地','→ g ≈ 2.5 g⊕'),g,26);
      return;
    }
    axes(c,X0,Z0,PW+90,PH+30,'r / R','g（m/s²）');
    const fx=r=>X0+r*PW/3,fz=gg=>Z0-gg*PH/10.5,gf=r=>r<1?G0*r:G0/(r*r);
    c.save();c.beginPath();for(let r=0;r<=3.001;r+=.02){r<.01?c.moveTo(fx(r),fz(gf(r))):c.lineTo(fx(r),fz(gf(r)))}c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
    line(c,fx(1),Z0,fx(1),fz(G0),rgba(d,.6),2,true);t(c,'R',fx(1),Z0+22,22,d,40);t(c,'2R',fx(2),Z0+22,22,d,40);t(c,'3R',fx(3),Z0+22,22,d,40);
    const r=3*q,gg=gf(r);dot(c,fx(r),fz(gg),y,9);line(c,fx(r),Z0,fx(r),fz(gg),rgba(y,.6),2,true);
    row(0,'r = '+num(r,2)+' R',w,28);row(1,'g = '+num(gg,2),y,30);
    row(2,tr('r < R：g = g₀ r / R','r < R: g = g₀ r / R'),b,25);row(3,tr('r > R：g = g₀ R² / r²','r > R: g = g₀ R² / r²'),o,24);
    row(4,tr('r = R/2　g = 4.9','r = R/2　g = 4.9'),g,26);row(5,tr('假設密度均勻的簡化模型','Uniform-density model'),d,23);
  });
})();
