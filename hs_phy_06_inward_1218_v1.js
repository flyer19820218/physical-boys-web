(()=>{
  'use strict';
  const {w,d,b,y,o,g,num,phase,t,line,vec,dot,board,mount,arc,pi,tau,ring}=P06;
  mount('inward',(c,{n,p})=>{
    const f=phase(p),a=pi/6*(n===3?1-.96*f:1),u=Math.cos(a),v=Math.sin(a);
    const row=board(c,[tr('兩個速度都垂直於半徑','Both velocities are tangent'),tr('從藍箭頭尖端指向橘箭頭尖端','Subtract the blue vector from the orange one'),tr('讓兩次取樣的時間愈來愈近','Bring the two samples closer in time'),tr('固定半徑，比較不同的等速率運動','Compare uniform speeds at the same radius')][n-1],
      ['r = 2 m     v = 4 m/s     Δθ = 60°','|Δv| / v = |Δr| / r','Δt → 0      |Δv| / Δt → v² / r','a = v² / r      ΣF(rad) = ma'][n-1]);
    if(n===4){
      const speed=4+4*f,x=258,z=270,r=119;
      ring(c,x,z,r);line(c,x,z,x+r,z,d,2,true);
      vec(c,x+r,z,x+r,z-speed*18,b,5);
      vec(c,x+r,z,x+r-speed*speed/2*3.6,z,y,5);dot(c,x+r,z,w,8);
      t(c,'v',414,160,25,b);t(c,'a',307,301,25,y);t(c,'r = 2 m',252,425,24,w);
      row(0,'v = '+num(speed)+' m/s',b);row(1,'a = '+num(speed*speed/2)+' m/s²',y);
      row(3,'m = 0.5 kg',d);row(4,'ΣF(rad) = '+num(speed*speed/4)+' N',g);return;
    }
    const x=146,z=286,r=107,X=x+r*u;
    ring(c,x,z,r);
    for(const sign of [-1,1]){
      const Z=z-sign*r*v,col=sign<0?b:o;
      line(c,x,z,X,Z,d,2);const k=n===1?f:1;
      vec(c,X,Z,X-sign*v*97*k,Z-u*97*k,col);dot(c,X,Z,col,6);
    }
    line(c,X,z+r*v,X,z-r*v,g,3,true);dot(c,x,z,w,4);arc(c,x,z,42,-a,a,y);
    t(c,tr('位置','Position'),146,422,23,d);
    if(n>1){
      const h=455,j=368,L=155;
      for(const sign of [-1,1]){
        const k=n===2?f:1;vec(c,h,j,h-sign*L*v*k,j-L*u*k,sign<0?b:o);
      }
      if(n===3||f>.95)vec(c,h+L*v,j-L*u,h-L*v,j-L*u,y,5);
      t(c,'Δv',h,j-L*u-32,24,y);
      t(c,tr('速度','Velocity'),h,422,23,d);
    }
    row(0,'Δθ = '+num(a*360/pi,1)+'°');row(1,'Δt = '+num(a,3)+' s');
    row(2,'|Δr| = '+num(4*v,3)+' m',g);
    if(n>1){row(3,'|Δv| = '+num(8*v,3)+' m/s',y);row(4,tr('平均加速度大小','Avg. acceleration |a|'),d,23);row(5,num(8*v/a,3)+' m/s²',y)}
    else{row(4,tr('藍：較早','Blue · earlier'),b);row(5,tr('橘：較晚','Orange · later'),o)}
  });
})();
