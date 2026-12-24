(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,spring,axes,TAU}=Object.assign({TAU:2*Math.PI},P11);
  const K=200,M=2,SC=300,WX=70,XN=WX+300;
  function wall(c,x,z0,z1){line(c,x,z0,x,z1,d,5);for(let z=z0+8;z<z1;z+=20)line(c,x,z,x-11,z+10,rgba(d,.5),2)}
  function block(c,x,z,wid,col,label){c.fillStyle=rgba(col,.3);c.fillRect(x,z-60,wid,60);c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x,z-60,wid,60);if(label)t(c,label,x+wid/2,z-30,24,col,wid-10)}
  mount('spe',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('壓縮量加倍，力加倍','Double the compression, double the force'),tr('F–x 圖的三角形面積就是彈力位能','The area under F–x is the spring energy'),tr('彈簧位能變成動能','Spring energy becomes kinetic energy'),tr('垂直彈簧：先找平衡點，再看最低點','Vertical spring: find equilibrium, then the lowest point')][n-1],
      ['F = k x　　U = ½ k x²','U = ½ k x²','½ k x² = ½ m v²',tr('m g d = ½ k d²（由釋放點到最低點）','m g d = ½ k d² (release to lowest point)')][n-1]);
    if(n===1){
      ground(c,400);wall(c,WX,300,400);
      const x=.4*q,xe=XN-x*SC;
      spring(c,WX,370,xe,370,10,18);
      block(c,xe,400,90,k,'');
      line(c,XN,300,XN,410,rgba(d,.7),2,true);t(c,tr('自然長度','natural length'),XN,286,20,d,160);
      if(x>.005){vec(c,xe+90+60,370,xe+90,370,y,6);t(c,'F',xe+90+78,350,24,y,40)}
      row(0,'k = 200 N/m',w,28);row(1,'x = '+num(x,2)+' m',w,28);
      row(2,'F = k x = '+num(K*x,0)+' N',y,28);row(3,'U = ½ k x²',k,26);row(4,'= '+num(.5*K*x*x,1)+' J',k,30);
      row(5,tr('x 加倍 → F 加倍、U 四倍','2x → 2F, 4U'),g,23);
      return;
    }
    if(n===2){
      const X0=90,Z0=392,PW=420,PH=250;
      axes(c,X0,Z0,PW+70,PH+30,'x（m）','F（N）');
      const fx=x=>X0+x/.4*PW,fz=F=>Z0-F/80*PH;
      const x=.4*q,F=K*x;
      c.save();c.beginPath();c.moveTo(fx(0),fz(0));c.lineTo(fx(x),fz(0));c.lineTo(fx(x),fz(F));c.closePath();c.fillStyle=rgba(k,.4);c.fill();c.restore();
      line(c,fx(0),fz(0),fx(.4),fz(80),y,4);
      [.1,.2,.3,.4].forEach(v=>{line(c,fx(v),Z0,fx(v),Z0+8,d,2);t(c,num(v,1),fx(v),Z0+22,20,d,50)});
      [20,40,60,80].forEach(v=>{line(c,X0-8,fz(v),X0,fz(v),d,2);t(c,String(v),X0-28,fz(v),20,d,50)});
      dot(c,fx(x),fz(F),y,9);
      row(0,'x = '+num(x,2)+' m',w,28);row(1,'F = '+num(F,0)+' N',y,28);
      row(2,tr('面積 = ½ · x · F','Area = ½ · x · F'),k,25);row(3,'= ½ k x² = '+num(.5*K*x*x,1)+' J',k,28);
      row(4,tr('壓到 0.4 m：16 J','At 0.4 m: 16 J'),g,26);row(5,tr('變力作功 = F–x 面積','Work by a varying force = area'),d,22);
      return;
    }
    if(n===3){
      ground(c,400);wall(c,WX,300,400);
      const a=phase(p,0,.45),b2=phase(p,.45,1);
      const th=Math.PI/2*a;
      let xc=a<1?.4*Math.cos(th):0,xe=XN-xc*SC,v=a<1?4*Math.sin(th):4;
      let bx=xe;
      if(a>=1)bx=XN+b2*170;
      spring(c,WX,370,Math.min(xe,XN),370,10,18);
      if(a>=1){bx=XN+b2*170}
      block(c,bx,400,90,y,'2 kg');
      if(v>.05)vec(c,bx+90+4,330,bx+90+4+v*14,330,g,6);
      const Us=.5*K*xc*xc,Kk=.5*M*v*v;
      line(c,XN,300,XN,410,rgba(d,.7),2,true);
      row(0,'U = '+num(Us,1)+' J',k,28);row(1,'K = '+num(Kk,1)+' J',y,28);row(2,tr('U + K = 16.0 J','U + K = 16.0 J'),g,28);
      row(3,'v = '+num(v,2)+' m/s',w,28);row(4,tr('離開彈簧時 v = 4 m/s','Leaves the spring at 4 m/s'),y,22);row(5,'√(2 × 16 / 2) = 4',d,24);
      return;
    }
    {
      const L0=.5,sc=400,x0=.098,ang=TAU*q*1.25,xx=x0*(1-Math.cos(ang))*1.0,zb=400;
      ground(c,zb);
      const topN=zb-L0*sc;
      line(c,200,topN+x0*sc,400,topN+x0*sc,rgba(g,.9),2,true);t(c,tr('平衡 0.098 m','equilibrium 0.098 m'),520,topN+x0*sc,20,g,150);
      line(c,200,topN+2*x0*sc,400,topN+2*x0*sc,rgba(k,.9),2,true);t(c,tr('最低 0.196 m','lowest 0.196 m'),520,topN+2*x0*sc,20,k,150);
      line(c,200,topN,400,topN,rgba(d,.8),2,true);t(c,tr('自然長度','natural length'),520,topN,20,d,150);
      const zt=topN+xx*sc;
      spring(c,300,zb,300,zt,10,22);
      c.fillStyle=rgba(y,.3);c.fillRect(250,zt-60,100,60);c.strokeStyle=y;c.lineWidth=3;c.strokeRect(250,zt-60,100,60);t(c,'2 kg',300,zt-30,24,y,90);
      const dd=xx;
      row(0,'k = 200 N/m　m = 2 kg',w,24);row(1,tr('平衡：mg = kx₀ → 0.098 m','Equilibrium: mg = kx₀ → 0.098 m'),g,22);
      row(2,tr('由自然長度放開','Released at natural length'),w,23);row(3,tr('最低點 d = 2mg/k = 0.196 m','Lowest: d = 2mg/k = 0.196 m'),k,22);
      row(4,'x = '+num(dd,3)+' m',w,26);row(5,tr('mgd = ½kd² = 3.84 J','mgd = ½kd² = 3.84 J'),y,24);
    }
  });
})();
