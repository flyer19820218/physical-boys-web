(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,parts,tri}=P13;
  /* 方盒：左 (x0)、右牆 (x1)、頂 z0、底 z1 */
  const box=(c,x0,z0,x1,z1,col=d)=>{line(c,x0,z0,x0,z1,col,3);line(c,x0,z1,x1,z1,col,3);line(c,x0,z0,x1,z0,col,3);
    c.save();c.fillStyle=rgba(o,.7);c.fillRect(x1,z0-3,10,z1-z0+6);c.restore()};
  mount('wall',(c,{n,p})=>{
    const row=board(c,[tr('一個分子撞牆：動量改變 2 m vₓ','One molecule hits the wall: Δp = 2 m vₓ'),tr('往返一趟 2L / vₓ，平均力 m vₓ² / L','A round trip takes 2L / vₓ; mean force m vₓ² / L'),tr('分子愈多，撞牆愈頻繁，壓力愈大','More molecules, more collisions, more pressure'),tr('分子愈快，每撞一次更重、撞得更勤','Faster molecules hit harder and more often')][n-1],
      ['F = Δp / Δt = 2 m vₓ / Δt','F̄ = m vₓ² / L',tr('P ∝ N（V、T 不變）','P ∝ N (V, T fixed)'),tr('P ∝ v²（N、V 不變）','P ∝ v² (N, V fixed)')][n-1]);
    if(n===1){
      box(c,70,150,500,360);
      const u=p*1.6,ph=u%1,x=90+(500-90-12)*tri(ph/2+.0),dir=(ph<.5)?1:-1;
      const mx=90+(500-90-12)*(ph<.5?ph*2:2-ph*2),right=ph<.5;
      line(c,70,255,500,255,rgba(d,.3),2,true);
      dot(c,mx,255,b,12);
      vec(c,mx+(right?14:-14),255,mx+(right?74:-74),255,y,4);
      if(Math.abs(ph-.5)<.07||ph>.95||ph<.05){c.save();c.strokeStyle=rgba(o,.9);c.lineWidth=4;c.beginPath();c.arc(500,255,24,-1.2,1.2);c.stroke();c.restore()}
      void x;void dir;
      t(c,tr('向右撞牆','Rightward'),160,190,22,y,170);t(c,tr('牆受向右的推力','Wall pushed right'),400,320,22,o,230);
      row(0,'m = 4.65×10⁻²⁶ kg',w,25);row(1,'vₓ = 500 m/s',b,26);row(2,tr('撞前 p = +2.33×10⁻²³','Before p = +2.33×10⁻²³'),y,24);row(3,tr('撞後 p = −2.33×10⁻²³','After p = −2.33×10⁻²³'),y,24);row(4,'Δp = 2 m vₓ = 4.65×10⁻²³',g,24);row(5,tr('牆受衝量，方向向右','Impulse on the wall: rightward'),o,24);
      return;
    }
    if(n===2){
      box(c,70,125,500,255);
      const u=p*3,ph=u%1,mx=90+(500-90-12)*(ph<.5?ph*2:2-ph*2);
      dot(c,mx,190,b,10);
      t(c,'L = 0.1 m',285,278,22,d,160);
      line(c,70,372,500,372,d,2);line(c,70,372,70,300,d,2);
      t(c,'F',54,300,22,d,40);t(c,'t',512,372,22,d,30);
      const Tt=Math.floor(u);
      for(let i=0;i<3;i++){const X=170+i*120;if(i<=Tt||p>.99){line(c,X,372,X,312,o,6);}}
      line(c,70,342,500,342,rgba(y,.9),2,true);t(c,tr('平均力 F̄','Mean force F̄'),400,328,22,y,150);
      row(0,tr('往返時間 2L / vₓ','Round trip 2L / vₓ'),w,24);row(1,'= 0.2 / 500 = 4.0×10⁻⁴ s',b,24);row(2,tr('每秒撞 2500 次','2500 hits per second'),b,25);row(3,'F̄ = Δp / (2L/vₓ)',y,25);row(4,'= m vₓ² / L',y,26);row(5,'= 1.16×10⁻¹⁹ N',g,27);
      return;
    }
    if(n===3){
      [[2,1],[4,2],[8,4]].forEach(([N,P],i)=>{
        const x=60+i*180,s=phase(p,i*.12,.5+i*.12);
        box(c,x,150,x+130,300);
        parts(c,x+4,152,x+126,298,N,p*6,b,i+1,6,1.1);
        t(c,'N = '+N,x+65,128,24,b,110);
        c.fillStyle=rgba(o,.5);c.fillRect(x+30,402-P*14*s,70,P*14*s);c.strokeStyle=o;c.lineWidth=3;c.strokeRect(x+30,402-P*14*s,70,P*14*s);
        t(c,'P × '+P,x+65,380-P*14*s,22,w,110);
      });
      row(0,tr('同體積、同溫度','Same V and T'),w,25);row(1,'N：2 → 4 → 8',b,26);row(2,tr('撞牆次數 ×2 ×4','Hits ×2, ×4'),y,25);row(3,'P：1 → 2 → 4',o,26);row(4,'P ∝ N',g,28);row(5,tr('也就是 P ∝ 密度','So P ∝ density'),d,24);
      return;
    }
    [[1,1],[2,4]].forEach(([s,P],i)=>{
      const x=80+i*250,sp=phase(p,i*.12,.5+i*.12);
      box(c,x,150,x+170,300);
      parts(c,x+4,152,x+166,298,7,p*6,i?o:b,3,6,s);
      t(c,i?tr('速率 2v','Speed 2v'):tr('速率 v','Speed v'),x+85,128,24,i?o:b,150);
      c.fillStyle=rgba(i?o:b,.5);c.fillRect(x+50,402-P*15*sp,70,P*15*sp);c.strokeStyle=i?o:b;c.lineWidth=3;c.strokeRect(x+50,402-P*15*sp,70,P*15*sp);
      t(c,'P × '+P,x+85,380-P*15*sp,22,w,110);
    });
    row(0,tr('每次撞牆：Δp ×2','Each hit: Δp × 2'),b,25);row(1,tr('撞牆次數：×2','Hit rate: × 2'),b,25);row(2,tr('合起來：力 ×4','Together: force × 4'),y,25);row(3,'P ∝ vₓ² ∝ v²',g,27);row(4,tr('速率 ×2 → P ×4','Speed ×2 → P ×4'),o,26);row(5,tr('（動能也 ×4）','(K also × 4)'),d,24);
  });
})();
