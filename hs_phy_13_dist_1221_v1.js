(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,phase,fitText:t,line,vec,dot,board,mount,axes,tri}=P13;
  /* 麥克斯威爾分布（歸一化，單位 1/(m/s)） */
  const f=(v,T)=>{const vp=Math.sqrt(2*8.314*T/.028),x=v/vp;return 4/Math.sqrt(Math.PI)*x*x*Math.exp(-x*x)/vp};
  const X0=90,Z0=390,fx=v=>X0+v*.3,fz=y_=>Z0-y_*120000;
  mount('dist',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('分子速率各不相同，碰撞只是重新分配','Speeds differ; collisions only redistribute them'),tr('三個代表速率：v_p、平均、v_rms','Three typical speeds: v_p, mean, v_rms'),tr('溫度升高：分布變寬、變矮、右移','Higher T: wider, lower, shifted right'),tr('平均自由徑：每走多遠才撞一次','Mean free path: how far between collisions')][n-1],
      [tr('速率有分布：v_p < 平均 < v_rms','Speeds are spread: v_p < mean < v_rms'),tr('v_p : 平均 : v_rms = 1 : 1.13 : 1.22','v_p : mean : v_rms = 1 : 1.13 : 1.22'),tr('曲線下面積 = 1（分子總數不變）','Area under the curve = 1 (N is fixed)'),'λ = k T / (√2 π d² P)'][n-1]);
    if(n===1){
      const sp=[90,160,230,300,350,400,450,490,520,560,600,660,720,800,880,1000,300,420,480,540];
      c.save();c.strokeStyle=d;c.lineWidth=3;c.strokeRect(60,140,500,250);c.restore();
      sp.forEach((v,i)=>{const a=((i*53+7)%100)/100,bb=((i*37+19)%100)/100;
        const x=80+440*tri(a+p*.9*(v/500)*.3+i*.01),z=160+210*tri(bb+p*.9*(v/500)*.37);
        const ang=(i*2.4+p*1.2*(i%2?1:-1));
        dot(c,x,z,i%5===0?o:b,7);vec(c,x,z,x+v/1000*50*Math.cos(ang),z+v/1000*50*Math.sin(ang),y,2);});
      row(0,tr('N₂，300 K','N₂, 300 K'),w,26);row(1,tr('最慢：接近 0','Slowest: near 0'),b,25);row(2,tr('最快：> 1000 m/s','Fastest: > 1000 m/s'),o,25);row(3,tr('平均動能固定','Mean K is fixed'),y,25);row(4,tr('互撞：動能互相轉移','Collisions pass K around'),w,24);row(5,tr('形成穩定的分布','A steady distribution'),g,25);
      return;
    }
    if(n!==4){axes(c,X0,Z0,470,270,'v（m/s）','f(v)');
    [400,800,1200,1600].forEach(v=>t(c,String(v),fx(v),Z0+22,20,d,50));}
    if(n===2){
      c.save();c.beginPath();for(let v=0;v<=1600;v+=10){const X=fx(v),Z=fz(f(v,300));v?c.lineTo(X,Z):c.moveTo(X,Z)}c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      [[422,'v_p',y],[476,'平均',g],[517,'v_rms',o]].forEach(([v,l,col],i)=>{if(q>.2+i*.2){line(c,fx(v),Z0,fx(v),fz(f(v,300))-4,col,3,true);dot(c,fx(v),Z0,col,6);t(c,String(v),fx(v)+(i-1)*44,Z0-20-(i===1?30:0)+(i===1?0:0),20,col,60)}});
      t(c,tr('v_p：最可能','v_p: most probable'),430,166,22,y,200);
      row(0,'v_p = √(2kT/m) = 422',y,24);row(1,tr('平均 = √(8kT/πm) = 476','Mean = √(8kT/πm) = 476'),g,22);row(2,'v_rms = √(3kT/m) = 517',o,24);row(3,'1 : 1.128 : 1.225',w,26);row(4,tr('單位 m/s，N₂ 300 K','m/s, N₂ at 300 K'),d,23);row(5,tr('都 ∝ √T','All ∝ √T'),g,25);
      return;
    }
    if(n===3){
      [[300,b],[600,o]].forEach(([T,col],i)=>{c.save();c.beginPath();const ve=1600*Math.min(1,phase(p,i*.25,.55+i*.25));for(let v=0;v<=ve;v+=10){const X=fx(v),Z=fz(f(v,T));v?c.lineTo(X,Z):c.moveTo(X,Z)}c.strokeStyle=col;c.lineWidth=4;c.stroke();c.restore();
        if(q>.7){const vp=Math.sqrt(2*8.314*T/.028);dot(c,fx(vp),fz(f(vp,T)),y,6)}});
      t(c,'300 K',fx(430),fz(f(422,300))-18,22,b,80);t(c,'600 K',fx(780),fz(f(597,600))-14,22,o,80);
      row(0,'v_p：422 → 597 m/s',y,25);row(1,tr('峰值：下降','Peak: lower'),w,26);row(2,tr('曲線：右移、變寬','Curve: right and wider'),w,24);row(3,tr('面積都等於 1','Both areas are 1'),g,26);row(4,tr('高速分子比例大增','Many more fast ones'),o,25);row(5,tr('N₂，300 K 與 600 K','N₂ at 300 K and 600 K'),d,23);
      return;
    }
    const pts=[[80,300],[210,190],[270,250],[430,210],[500,300]];
    const pa=q;
    c.save();c.strokeStyle=rgba(d,.4);c.lineWidth=1;c.restore();
    dot(c,pts[0][0],pts[0][1],b,8);
    let acc=0;const segs=[];for(let i=1;i<pts.length;i++){segs.push(Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]))}const tot=segs.reduce((a,b_)=>a+b_,0);
    let rem=pa*tot;
    for(let i=1;i<pts.length&&rem>0;i++){const sl=segs[i-1],u=Math.min(1,rem/sl);const X=pts[i-1][0]+(pts[i][0]-pts[i-1][0])*u,Z=pts[i-1][1]+(pts[i][1]-pts[i-1][1])*u;line(c,pts[i-1][0],pts[i-1][1],X,Z,b,3);rem-=sl;acc=i;dot(c,pts[i][0],pts[i][1],u>=1?o:b,u>=1?9:6)}
    [[150,230],[330,160],[390,320],[250,330]].forEach(([x,z])=>dot(c,x,z,rgba(d,.7),9));
    t(c,tr('每段平均 λ ≈ 180 個分子直徑','Each leg averages λ ≈ 180 diameters'),310,126,22,y,500);
    row(0,'N₂，1 atm，300 K',w,25);row(1,tr('分子直徑 d = 0.37 nm','Diameter d = 0.37 nm'),b,24);row(2,'λ = kT / (√2 π d² P)',y,23);row(3,'= 6.7×10⁻⁸ m = 67 nm',g,25);row(4,tr('撞擊 7.1×10⁹ 次/秒','7.1×10⁹ collisions/s'),o,24);row(5,'λ ∝ T / P',w,26);
  });
})();
