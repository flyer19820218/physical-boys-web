(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,axes}=P10;
  const Z0=400;
  function area(c,x0,z0,fx,fz,a,b2,col,steps=60){
    c.save();c.beginPath();c.moveTo(fx(a),z0);
    for(let i=0;i<=steps;i++){const x=a+(b2-a)*i/steps;c.lineTo(fx(x),fz(x))}
    c.lineTo(fx(b2),z0);c.closePath();c.fillStyle=rgba(col,.35);c.fill();c.restore();
  }
  const F3=x=>2/3*x*(6-x);
  mount('varwork',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('定力：F-x 圖是長方形','Constant force: a rectangle on the F–x graph'),tr('彈簧力：面積是三角形','Spring force: the area is a triangle'),tr('任意變力：切成細條再加總','Any varying force: slice into strips and add'),tr('面積有正負：往回的力作負功','Area has a sign: opposing force does negative work')][n-1],
      ['W = F x','W = ½ k x²','W = ∑ F Δx → ∫ F dx','ΣW = A正 − A負'][n-1]);
    const X0=80;
    if(n===1){
      const fx=x=>X0+x*70,fz=f=>Z0-f*28;
      axes(c,X0,Z0,450,240,'x（m）','F（N）');
      [0,2,4,6].forEach(x=>t(c,String(x),fx(x),Z0+22,20,d,40));
      const xe=4*q;
      area(c,X0,Z0,fx,()=>fz(5),0,xe,y);
      c.strokeStyle=y;c.lineWidth=4;c.strokeRect(fx(0),fz(5),fx(xe)-fx(0),Z0-fz(5));
      line(c,fx(0),fz(5),fx(6),fz(5),rgba(y,.5),2,true);
      row(0,'F = 5 N',y,28);row(1,'x = '+num(xe,1)+' m',w,28);row(2,'W = '+num(5*xe,1)+' J',g,30);
      row(3,tr('面積 = 底 × 高','Area = base × height'),w,26);row(4,tr('= F × x','= F × x'),w,26);row(5,tr('單位：N·m = J','Unit: N·m = J'),d,25);
      return;
    }
    if(n===2){
      const fx=x=>X0+x*1000,fz=f=>Z0-f*3.2;
      axes(c,X0,Z0,450,260,'x（m）','F（N）');
      [0,.1,.2,.3,.4].forEach(x=>t(c,String(x),fx(x),Z0+22,20,d,50));
      const xe=.3*q,Fe=200*xe;
      area(c,X0,Z0,fx,x=>fz(200*x),0,xe,y);
      line(c,fx(0),fz(0),fx(.4),fz(80),rgba(b,.9),4);
      dot(c,fx(xe),fz(Fe),y,8);line(c,fx(xe),Z0,fx(xe),fz(Fe),rgba(y,.6),2,true);
      row(0,'k = 200 N/m',w,26);row(1,'x = '+num(xe,2)+' m',w,26);row(2,'F = k x = '+num(Fe,0)+' N',b,27);
      row(3,'W = ½ F x = '+num(.5*Fe*xe,1)+' J',g,28);row(4,tr('x 變 2 倍，W 變 4 倍','Double x, W is 4×'),y,24);row(5,'x = 0.3 m：W = 9 J',y,26);
      return;
    }
    if(n===3){
      const fx=x=>X0+x*70,fz=f=>Z0-f*34;
      axes(c,X0,Z0,450,260,'x（m）','F（N）');
      [0,2,4,6].forEach(x=>t(c,String(x),fx(x),Z0+22,20,d,40));
      c.save();c.beginPath();for(let i=0;i<=120;i++){const x=6*i/120;i?c.lineTo(fx(x),fz(F3(x))):c.moveTo(fx(x),fz(F3(x)))}c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      const N=[2,4,8,16][Math.min(3,Math.floor(q*4))],wd=6/N;let s=0;
      for(let i=0;i<N;i++){const xm=(i+.5)*wd,f=F3(xm);s+=f*wd;c.fillStyle=rgba(y,.3);c.fillRect(fx(i*wd),fz(f),fx(wd)-fx(0),Z0-fz(f));c.strokeStyle=y;c.lineWidth=1.5;c.strokeRect(fx(i*wd),fz(f),fx(wd)-fx(0),Z0-fz(f))}
      row(0,tr('F = (2/3) x (6 − x)','F = (2/3) x (6 − x)'),b,24);row(1,tr('細條數 N = ','Strips N = ')+N,w,27);
      row(2,tr('面積和 = ','Sum = ')+num(s,2)+' J',y,28);row(3,tr('N 愈大愈接近 24 J','Larger N approaches 24 J'),g,24);
      row(4,'W = ∫ F dx = 24 J',g,28);row(5,tr('微積分給精確值','Calculus gives the exact value'),d,24);
      return;
    }
    const fx=x=>X0+x*42,fz=f=>Z0-130-f*28,zero=Z0-130;
    axes(c,X0,Z0-130,450,150,'x（m）','F（N）');line(c,X0,zero+110,X0,zero,d,2);
    [0,4,10].forEach(x=>t(c,String(x),fx(x),zero-18,20,d,40));
    const s=phase(p,0,.9),xe=10*s;
    const Ff=x=>x<4?6:-3;
    c.save();
    const a1=Math.min(xe,4);c.fillStyle=rgba(g,.4);c.fillRect(fx(0),fz(6),fx(a1)-fx(0),zero-fz(6));
    if(xe>4){c.fillStyle=rgba(o,.4);c.fillRect(fx(4),zero,fx(xe)-fx(4),fz(-3)-zero)}
    c.restore();
    line(c,fx(0),fz(6),fx(4),fz(6),g,4);line(c,fx(4),fz(6),fx(4),fz(-3),d,2,true);line(c,fx(4),fz(-3),fx(10),fz(-3),o,4);
    row(0,tr('0～4 m：F = +6 N','0–4 m: F = +6 N'),g,25);row(1,tr('面積 +24 J','Area +24 J'),g,27);
    row(2,tr('4～10 m：F = −3 N','4–10 m: F = −3 N'),o,25);row(3,tr('面積 −18 J','Area −18 J'),o,27);
    row(4,'ΣW = 24 − 18 = 6 J',y,28);row(5,tr('x 軸下方的面積要扣掉','Area below the axis is subtracted'),d,22);
  });
})();
