(()=>{
  'use strict';
  const {w,d,b,y,o,g,num,phase,rgba,t,line,vec,dot,board,mount,arc,pi,tau,ring}=P06;
  mount('disc',(c,{n,p})=>{
    const f=phase(p),omega=n===4?pi:pi/2,a=[pi/2,tau,pi/2,2*tau][n-1]*f;
    const row=board(c,[tr('弧長除以半徑，得到弧度','Arc length divided by radius gives radians'),tr('同轉一圈，週期相同','Both marks complete one turn together'),tr('同一秒內，外圈走得更遠','The outer mark travels farther in one second'),tr('轉速改為每分鐘 30 轉','Double the rate to 30 rpm')][n-1],
      ['s = rθ      90° = π/2 rad','T = 4 s      f = 0.25 Hz      ω = 2πf','v = rω      v(B) = 2v(A)','ω = π rad/s      T = 2 s'][n-1]);
    const x=285,z=271,u=Math.cos(a),v=Math.sin(a);
    dot(c,x,z,rgba(b,.05),143);
    for(let i=0;i<24;i++){
      const h=i*pi/12,r=i%6?146:154;
      line(c,x+138*Math.cos(h),z+138*Math.sin(h),x+r*Math.cos(h),z+r*Math.sin(h),d,2);
    }
    line(c,x,z,x+145,z,d,2,true);
    ring(c,x,z,140);ring(c,x,z,70);
    arc(c,x,z,36,0,-a,y);
    line(c,x,z,x+140*u,z-140*v,w,3);dot(c,x,z,w,5);
    for(const [r,col] of [[70,b],[140,o]]){
      const X=x+r*u,Z=z-r*v;
      arc(c,x,z,r,0,-a,col,4);
      if(n>=3){const L=r*omega*.23;vec(c,X,Z,X-v*L,Z-u*L,col,5)}
      dot(c,X,Z,col,10);
    }
    row(0,'t = '+num(a/omega)+' s',w);row(1,'θ = '+num(a)+' rad',y);
    row(2,'A   r = 1 m',b);row(4,'B   r = 2 m',o);
    const metric=r=>n<3?'s = '+num(a*r)+' m':'v = '+num(omega*r)+' m/s';
    row(3,metric(1),b);row(5,metric(2),o);
  });
})();
