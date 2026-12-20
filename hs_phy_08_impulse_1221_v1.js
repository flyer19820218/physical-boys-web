(()=>{
  'use strict';
  const {w,d,b,y,o,g,rgba,num,phase,fitText:t,line,vec,dot,board,mount,axes}=P08;
  /* 三角形力脈衝：底 base px、峰高 peak px，只填到 frac */
  function tri(c,x0,z0,base,peak,col,frac=1,alpha=.28){
    const poly=()=>{c.beginPath();c.moveTo(x0,z0);c.lineTo(x0+base/2,z0-peak);c.lineTo(x0+base,z0);c.closePath()};
    c.save();c.beginPath();c.rect(x0-1,z0-peak-30,base*frac+1,peak+40);c.clip();poly();c.fillStyle=rgba(col,alpha);c.fill();c.restore();
    c.save();poly();c.strokeStyle=col;c.lineWidth=3;c.stroke();c.restore();
  }
  const S=u=>u<.5?2*u*u:1-2*(1-u)*(1-u);
  mount('impulse',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('衝量 J = F Δt，就是 F-t 圖的面積','Impulse J = FΔt is the area under F-t'),tr('衝量等於動量變化：J = Δp','Impulse equals momentum change: J = Δp'),tr('同樣的 Δp，拉長時間，力就變小','Same Δp, longer time, smaller force'),tr('平均力：把面積壓成等高的長方形','Average force: the same area as a rectangle')][n-1],
      ['J = ∫ F dt = ½ × 0.10 × 18000 = 900 N·s','J = Δp = pf − pi = 0 − 900 = −900 N·s','氣囊：Δt 變成 5 倍，力變成 1/5','F均 = Δp / Δt'][n-1]);
    if(n===1){
      const x0=100,z0=400,K=3600,H=.0125;
      axes(c,x0-10,z0,430,290,'t (s)','F (N)');
      tri(c,x0,z0,.10*K,18000*H,o,q);
      for(const [v,l] of [[0,'0'],[.05,'0.05'],[.10,'0.10']])t(c,l,x0+v*K,z0+24,21,d,70);
      t(c,'18000',x0+.05*K+74,z0-18000*H+4,23,o,100);
      if(q>.9)t(c,'J = 900',x0+.05*K,z0-70,28,y,150);
      row(0,tr('人 60 kg，速度 15 m/s','60 kg at 15 m/s'),w,25);row(1,tr('撞擊 Δt = 0.10 s','Impact Δt = 0.10 s'),o);row(2,tr('峰值 F = 18000 N','Peak F = 18000 N'),o);
      row(3,'J = ½ × 0.10 × 18000',y,25);row(4,'J = 900 N·s',y);row(5,'1 N·s = 1 kg·m/s',g);
      return;
    }
    if(n===2){
      const x0=100,K=3200,u=q,tm=u*.10;
      axes(c,x0-10,250,430,140,'','F (N)');axes(c,x0-10,418,430,150,'t (s)','p (kg·m/s)');
      tri(c,x0,250,.10*K,18000*.006,o,u,.25);
      line(c,x0+tm*K,130,x0+tm*K,418,rgba(w,.35),1.5,true);
      c.save();c.beginPath();c.strokeStyle=b;c.lineWidth=4;
      for(let i=0;i<=60;i++){const uu=i/60*u,X=x0+uu*.10*K,Z=418-130*(900*(1-S(uu)))/900;i?c.lineTo(X,Z):c.moveTo(X,Z)}
      c.stroke();c.restore();
      dot(c,x0+tm*K,418-130*(1-S(u)),b,7);
      t(c,'900',x0-34,288,21,d,50);t(c,'0',x0-22,418,21,d,40);
      row(0,tr('J = Δp = pf − pi','J = Δp = pf − pi'),y);row(1,'pi = 60 × 15 = 900',w);row(2,'pf = 0',w);
      row(3,'Δp = −900 N·s',g);row(4,tr('力把動量一路取走','The force drains momentum'),o);row(5,tr('p 曲線的斜率就是 F','Slope of p-t is F'),b);
      return;
    }
    const x0=90,z0=400,K=1600,H=.006;
    axes(c,x0-10,z0,470,290,'t (s)','F (N)');
    tri(c,x0,z0,.04*K,45000*H,o,q);tri(c,x0,z0,.20*K,9000*H,b,q);
    t(c,'45000',x0+.02*K+66,z0-45000*H+8,23,o,100);t(c,'9000',x0+.10*K,z0-9000*H-18,23,b,100);
    for(const [v,l] of [[.04,'0.04'],[.20,'0.20']])t(c,l,x0+v*K,z0+24,21,d,70);
    if(n===3){
      row(0,tr('兩次面積都是 900 N·s','Both areas are 900 N·s'),y,25);row(1,tr('硬撞  Δt = 0.04 s','Hard stop  Δt = 0.04 s'),o);row(2,tr('峰值 45000 N','Peak 45000 N'),o);
      row(3,tr('氣囊  Δt = 0.20 s','Airbag  Δt = 0.20 s'),b);row(4,tr('峰值 9000 N','Peak 9000 N'),b);row(5,tr('Δt ×5　F ÷5','Δt ×5, F ÷5'),g);
    }else{
      const fb=Math.min(1,q*1.4);
      for(const [Dt,F,col] of [[.04,22500,o],[.20,4500,b]]){
        c.save();c.setLineDash([8,6]);c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.rect(x0,z0-F*H*fb,Dt*K,F*H*fb);c.stroke();c.restore();
      }
      row(0,'F均 = Δp / Δt',y);row(1,tr('氣囊  900 / 0.20','Airbag  900 / 0.20'),b);row(2,'F均 = 4500 N',b);
      row(3,tr('硬撞  900 / 0.04','Hard stop  900 / 0.04'),o);row(4,'F均 = 22500 N',o);row(5,'F = dp / dt',g);
    }
  });
})();
