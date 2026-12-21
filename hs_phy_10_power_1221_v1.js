(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,cart,ball,axes,sg}=P10;
  mount('power',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('功率 = 作功的快慢','Power = how fast work is done'),tr('P = F v：功率固定，力與速率成反比','P = F v: at fixed power, F ∝ 1/v'),tr('空氣阻力下，功率與速率三次方成正比','With drag, power grows as v³'),tr('輸出功率 = 輸入功率 × 效率','Output power = input power × efficiency')][n-1],
      ['P = W / t','P = F v','P = k v³','η = P輸出 / P輸入'.replace('P輸出 / P輸入','P(out) / P(in)')][n-1]);
    if(n===1){
      const z0=420,H=22;
      [[170,20,b],[400,10,o]].forEach(([x,T,col])=>{
        const tt=Math.min(1,q*20/T),h=10*tt;
        line(c,x,z0,x,z0-250,rgba(d,.6),3);line(c,x,z0-250,x+60,z0-250,rgba(d,.6),3);
        line(c,x+60,z0-250,x+60,z0-H*h-40,rgba(col,.8),2,true);
        c.fillStyle=rgba(col,.5);c.fillRect(x+16,z0-H*h-40,88,40);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x+16,z0-H*h-40,88,40);
        t(c,'200 kg',x+60,z0-H*h-20,22,col,80);
        t(c,T+' s',x+10,z0+22,24,col,80);
      });
      row(0,'W = mgh = 200 × 9.8 × 10',w,22);row(1,'= 19600 J',y,28);
      row(2,tr('慢的：P = 19600 / 20','Slow: P = 19600 / 20'),b,24);row(3,'= 980 W',b,28);
      row(4,tr('快的：P = 19600 / 10','Fast: P = 19600 / 10'),o,24);row(5,'= 1960 W',o,28);
      return;
    }
    if(n===2){
      const X0=80,Z0=400,fx=v=>X0+v*10,fz=f=>Z0-f*.04;
      axes(c,X0,Z0,450,280,'v（m/s）','F（N）');
      [10,20,30,40].forEach(v=>t(c,String(v),fx(v),Z0+22,20,d,40));
      c.save();c.beginPath();for(let v=10;v<=40.01;v+=.5){const X=fx(v),Z=fz(60000/v);v<10.1?c.moveTo(X,Z):c.lineTo(X,Z)}c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      const v=10+30*q,F=60000/v;dot(c,fx(v),fz(F),y,9);line(c,fx(v),Z0,fx(v),fz(F),rgba(y,.6),2,true);line(c,X0,fz(F),fx(v),fz(F),rgba(y,.6),2,true);
      row(0,'P = 60 kW',y,28);row(1,'v = '+num(v,1)+' m/s',w,27);row(2,'F = P / v = '+num(F,0)+' N',b,26);
      row(3,tr('速率愈大，牽引力愈小','Faster means smaller pull'),w,24);row(4,tr('爬坡換低速檔：增大 F','Low gear on hills: larger F'),d,22);row(5,'P = F v',y,28);
      return;
    }
    if(n===3){
      const X0=80,Z0=400,fx=v=>X0+v*10,fz=pw=>Z0-pw*3.1;
      axes(c,X0,Z0,450,280,'v（m/s）','P（kW）');
      [10,20,30,40].forEach(v=>t(c,String(v),fx(v),Z0+22,20,d,40));
      c.save();c.beginPath();for(let v=0;v<=40.01;v+=.5){const X=fx(v),Z=fz(.00125*v*v*v);v?c.lineTo(X,Z):c.moveTo(X,Z)}c.strokeStyle=o;c.lineWidth=4;c.stroke();c.restore();
      const v=10+30*q,pw=.00125*v*v*v;dot(c,fx(v),fz(pw),y,9);line(c,fx(v),Z0,fx(v),fz(pw),rgba(y,.6),2,true);
      row(0,'f = 1.25 v²（'+tr('阻力','drag')+'）',o,24);row(1,'v = '+num(v,1)+' m/s',w,27);row(2,'P = f v = '+num(pw,1)+' kW',y,27);
      row(3,tr('20 m/s：500 N，10 kW','20 m/s: 500 N, 10 kW'),w,23);row(4,tr('40 m/s：2000 N，80 kW','40 m/s: 2000 N, 80 kW'),w,23);row(5,tr('速率 ×2　→　功率 ×8','Speed × 2 → power × 8'),g,25);
      return;
    }
    const z=268,s=phase(p,0,.5),a=phase(p,.4,.5);
    c.fillStyle=rgba(y,.4);c.fillRect(60,z-60,170*s,120);c.strokeStyle=y;c.lineWidth=3;c.strokeRect(60,z-60,170*s,120);
    if(s>.5)t(c,tr('輸入','In'),145,z,24,w,80);
    if(a>0){
      c.fillStyle=rgba(g,.45);c.fillRect(260,z-60,230*a,96);c.strokeStyle=g;c.strokeRect(260,z-60,230*a,96);
      c.fillStyle=rgba(o,.45);c.fillRect(260,z+36,230*a,24);c.strokeStyle=o;c.strokeRect(260,z+36,230*a,24);
      if(a>.6){t(c,tr('有用 80%','Useful 80%'),375,z-12,22,w,200);t(c,tr('熱 20%','Heat 20%'),375,z+48,20,w,200)}
    }
    row(0,tr('輸入 10 kW','Input 10 kW'),y,26);row(1,tr('輸出 8 kW（做功）','Output 8 kW (useful)'),g,24);row(2,tr('廢熱 2 kW','Waste heat 2 kW'),o,26);
    row(3,'η = 8 / 10 = 80%',g,28);row(4,'1 kWh = 3.6×10⁶ J',w,24);row(5,tr('1.5 kW 用 2 小時 = 3 度','1.5 kW for 2 h = 3 kWh'),d,23);
  });
})();
