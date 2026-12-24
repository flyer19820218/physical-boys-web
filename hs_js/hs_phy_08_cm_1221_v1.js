(()=>{
  'use strict';
  const {w,d,b,y,o,g,rgba,num,phase,clamp,fitText:t,line,vec,dot,board,mount,ground,cart,ball}=P08;
  const ease=v=>{v=clamp(v);return v*v*(3-2*v)};
  const cross=(c,x,z,col,r=9)=>{line(c,x-r,z-r,x+r,z+r,col,4);line(c,x-r,z+r,x+r,z-r,col,4)};
  mount('cm',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('質心：質量加權的平均位置','Center of mass: the mass-weighted position'),tr('內力推開兩車，質心不動','Internal forces cannot move the center of mass'),tr('炮彈在最高點炸成兩塊','A shell breaks apart at the top'),tr('碎片落地時，質心沿原軌跡前進','The center of mass keeps the original path')][n-1],
      ['xcm = (m1 x1 + m2 x2) / (m1 + m2)','M vcm = Σ m v = Σ p','水平：3 × 10 = 1.5 × 0 + 1.5 × 20','M acm = ΣF外　質心像一個質點'][n-1]);
    if(n===1){
      const zb=310,xf=265+(210-265)*ease(q),ang=-.12*(xf-210)/55;
      c.save();c.translate(xf,zb);c.rotate(ang);
      line(c,70-xf,0,470-xf,0,w,7);
      for(const [x,m,col,l,a] of [[100,2,b,'2 kg','A'],[430,1,o,'1 kg','B']]){
        const s=m===2?62:44;
        W5.rr(c,x-xf-s/2,-s-4,s,s,6);c.fillStyle=rgba(col,.22);c.fill();c.strokeStyle=col;c.lineWidth=3;c.stroke();
        t(c,a,x-xf,-s/2-4,26,col,s-8);t(c,l,x-xf,-s-26,22,col,80);
      }
      c.restore();
      c.beginPath();c.moveTo(xf,zb+4);c.lineTo(xf-22,zb+46);c.lineTo(xf+22,zb+46);c.closePath();c.fillStyle=rgba(y,.3);c.fill();c.strokeStyle=y;c.lineWidth=3;c.stroke();
      for(const [x,l] of [[100,'0'],[430,'3 m']])t(c,l,x,zb+80,22,d,60);
      line(c,100,zb+62,430,zb+62,rgba(d,.4),2);
      if(q>.9)t(c,tr('支點在 x = 1 m','Pivot at x = 1 m'),210,zb+110,24,y,230);
      row(0,tr('A 2 kg 在 x = 0','A 2 kg at x = 0'),b);row(1,tr('B 1 kg 在 x = 3 m','B 1 kg at x = 3 m'),o);row(2,'M = 3 kg',w);
      row(3,'xcm = Σ m x / M',y);row(4,'= (0 + 3) / 3 = 1 m',g);row(5,tr('比中點更靠近重的一邊','Closer to the heavier mass'),g,24);
      return;
    }
    if(n===2){
      const z=330,T=1.0*q,ox=300,sc=40;
      ground(c,z);
      const xa=ox+(-.9-2*T)*sc,xb=ox+(1.8+4*T)*sc;
      cart(c,xa,z,100,56,'A  2 kg',b);cart(c,xb,z,84,56,'B  1 kg',o);
      line(c,ox,150,ox,z+30,y,2,true);cross(c,ox,z-96,y);t(c,tr('質心','CM'),ox,z-128,24,y,80);
      vec(c,xa,z+60,xa-40*q,z+60,b,6);vec(c,xb,z+60,xb+40*q,z+60,o,6);
      const xcm=(2*(xa-ox)/sc+(xb-ox)/sc)/3;
      t(c,'t = '+num(T,1)+' s',90,160,24,d,120,'left');
      row(0,'M vcm = pA + pB',y);row(1,'= −4 + 4 = 0',w);row(2,'vcm = 0',g);
      row(3,'xcm = '+num(xcm,1)+' m',y);row(4,tr('兩車互相遠離','The carts move apart'),w);row(5,tr('質心始終在原點','CM stays at the origin'),g);
      return;
    }
    const gz=410,X=s=>50+300*s,Y=s=>gz-840*s*(1-s);
    ground(c,gz);
    c.save();c.setLineDash([7,7]);c.strokeStyle=rgba(y,.45);c.lineWidth=2;c.beginPath();
    for(let i=0;i<=40;i++){const s=i/40;i?c.lineTo(X(s),Y(s)):c.moveTo(X(s),Y(s))}c.stroke();c.restore();
    if(n===3){
      const s=.5*q;
      if(q<.88)ball(c,X(s),Y(s),22,w,'3 kg');
      else{const e=(q-.88)/.12;ball(c,200-16*e,Y(.5),15,b);ball(c,200+16*e,Y(.5),15,o);
        vec(c,200+16*e,Y(.5)-30,200+16*e+80*e,Y(.5)-30,o,5);t(c,'20 m/s',270,Y(.5)-52,22,o,100);t(c,'0',178,Y(.5)-52,22,b,40)}
      if(q<.88){vec(c,X(s),Y(s)-34,X(s)+50,Y(s)-34-0,w,4);t(c,'10 m/s',X(s)+90,Y(s)-34,22,w,90)}
      row(0,tr('炮彈 3 kg','Shell 3 kg'),w);row(1,tr('最高點水平 10 m/s','Top: 10 m/s sideways'),w,25);row(2,tr('炸成兩塊各 1.5 kg','Splits into 2 × 1.5 kg'),y,25);
      row(3,tr('A 的水平速度變 0','A: horizontal v = 0'),b);row(4,tr('B 的水平速度變 20 m/s','B: horizontal v = 20 m/s'),o,24);row(5,tr('Σp 水平 = 30 守恆','Horizontal Σp = 30'),g);
      return;
    }
    const s=.5+.5*q,u=s-.5,yy=200+840*u*u;
    line(c,350,gz-6,350,gz+10,y,3);t(c,tr('原落點','Original landing'),350,gz+34,22,y,150);
    ball(c,200,yy,15,b);ball(c,200+600*u,yy,15,o);
    const cx=200+300*u;cross(c,cx,Y(s),y);
    if(q>.97)t(c,tr('同時落地','Land together'),cx+10,gz-40,22,g,130);
    row(0,tr('外力只剩重力','Only gravity acts'),w);row(1,tr('質心照原拋物線','CM follows the old arc'),y);row(2,'xcm = (xA + xB) / 2',w,25);
    row(3,tr('A、B 同時落地','A and B land together'),g);row(4,tr('質心落在原落點','CM lands at the old spot'),y);row(5,'M acm = ΣF外',g);
  });
})();
