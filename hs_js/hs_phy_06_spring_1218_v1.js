(()=>{
  'use strict';
  const {w,d,b,y,o,g,num,phase,t,line,vec,dot,board,mount,pi,tau,G}=P06;
  function spring(c,x,z,len,vertical,col){
    c.save();c.translate(x,z);if(vertical)c.rotate(pi/2);
    line(c,0,-47,0,47,d,6);
    const end=len-21;
    c.beginPath();c.moveTo(0,0);c.lineTo(10,0);
    for(let j=0;j<20;j++)c.lineTo(10+(end-20)*(j+.5)/20,j%2?13:-13);
    c.lineTo(end-10,0);c.lineTo(end,0);c.lineWidth=4;c.strokeStyle=col;c.stroke();
    W5.rr(c,end,-21,42,42,7);c.fillStyle=col;c.fill();dot(c,len,0,W5.COL.bg,4);
    c.restore();
  }
  mount('spring',(c,{n:step,p})=>{
    if(step===2)return P06.matchPeriod(c,p,false);
    const n=step>2?step-1:step;
    const f=phase(p),angle=tau*f,k=25,eq=G/k,scale=208;
    const x=n===2?0:n===3?.2*f:.2*Math.cos(angle);
    const row=board(c,[tr('水平彈簧：原長處即平衡點','Horizontal · equilibrium at natural length'),tr('緩慢掛重，找靜止時的伸長量','Load slowly to locate equilibrium'),tr('從平衡點再往下拉，準備放手','Pull below equilibrium before release'),tr('由相同位移同時釋放','Release both from equal displacements')][n-1],
      ['ma = −kx    ⇒    a = −(k/m)x','kd = mg      d = 0.392 m','mg − k(d + x) = −kx','T = 2π√(m/k) ≈ 1.257 s'][n-1]);
    if(n===1||n===4){
      const xo=n===1?276:195,z=n===1?272:290;
      line(c,xo,z-104,xo,z+65,d,2,true);line(c,50,z+23,n===1?528:302,z+23,w,3);
      spring(c,60,z,xo-60+x*scale,false,b);
      t(c,'x = 0',xo,z-131,23,d);
      vec(c,xo+x*scale,z-53,xo-x*scale*.7,z-53,y);
      t(c,'x = '+num(x,3)+' m',xo,z+97,23,b);
    }
    if(n!==1){
      const cx=n===4?447:318,az=110,rest=158,offset=scale*(n===2?eq*f:eq+x);
      const left=n===4?355:95;
      line(c,left,az+rest,547,az+rest,d,2,true);
      line(c,left,az+rest+scale*eq,547,az+rest+scale*eq,g,2,true);
      spring(c,cx,az,rest+offset,true,o);
      if(n===4){
        t(c,'x = '+num(x,3)+' m',438,435,23,o);
      }else{
        t(c,tr('原長','Natural length'),161,242,22,d);
        t(c,tr('平衡點','Equilibrium'),160,327,22,g);
        const pos=az+rest+offset;
        if(n===2)vec(c,404,az+rest,404,pos,y);
        else{
          vec(c,394,pos,394,pos-5.4*k*(eq+x),b,5);vec(c,465,pos,465,pos+5.4*G,o,5);
          t(c,'mg',513,410,22,o);t(c,'F',429,254,23,b);
        }
      }
    }
    row(0,'m = 1 kg    k = 25 N/m',w,24);
    if(n===2){
      row(1,'g = 9.8 m/s²',d);row(2,tr('已伸長','Extension'),y);
      row(3,num(eq*f,3)+' m',y);row(4,'F = '+num(G*f,2)+' N',b);
      row(5,'mg = 9.80 N',o);
    }else if(n===3){
      row(1,'x = '+num(x)+' m',y);row(2,'d + x = '+num(eq+x,3)+' m',g);
      row(3,'k(d + x) = '+num(k*(eq+x))+' N',b);
      row(4,tr('放手瞬間合力','Net force at release'),d,23);
      row(5,'−kx = '+num(-k*x)+' N',y);
    }else{
      row(1,'t = '+num(angle/5,3)+' s',d);row(2,'A = 0.20 m',b);
      row(3,'x = '+num(x,3)+' m',w);row(4,'a = '+num(-k*x)+' m/s²',y);
      if(n===1)row(5,'F = '+num(-k*x)+' N',g);
      else row(5,'T = '+num(tau/5,3)+' s',g);
    }
  },[5,14,5,5,5]);
})();
