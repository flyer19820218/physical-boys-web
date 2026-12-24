(()=>{
  'use strict';
  const {d,b,y,o,g,w,phase,num,fitText:t,line,vec,wheel,block,arc,board,mount}=P04;
  mount('pulley',(c,{n,p})=>{
    const q=phase(p),rise=n===1?0:n===2?q:n===3?1:q*q;
    const row=board(c,[tr('辨認隨輪軸移動的兩段繩','Identify both strands supporting the axle'),tr('左、右繩段各縮短 0.30 m','Each support shortens by 0.30 m'),tr('把動滑輪與負載視為一體','Isolate the moving pulley with its load'),tr('自由端的加速度是兩倍','The free end accelerates twice as fast')][n-1],
      ['L = 2y + x + C','2Δy + Δx = 0','2T − Mg = Ma       mg − T = 2ma','(2m − M)g = (M + 4m)a'][n-1]);
    const h=62*rise,z=320-h,f=216+2*h,r=34,fx=282;
    line(c,78,99,348,99,d,6);line(c,248,100,248,141,d,7);
    wheel(c,180,z,r,-h/r);wheel(c,248,141,r,2*h/r);
    line(c,146,99,146,z,y,3);arc(c,180,z,r,0,Math.PI,y);
    line(c,214,z,214,141,y,3);arc(c,248,141,r,Math.PI,2*Math.PI,y);
    line(c,fx,141,fx,f,y,3);line(c,180,z,180,z+66,d,5);
    block(c,180,z+78,0,'M',b);block(c,fx,f+24,0,'m',o,60);
    if(n===1){
      for(const [x,top,col] of [[146,100,b],[214,141,b],[fx,141,o]])line(c,x,top,x,top+(x===fx?f-top:z-top)*q,col,6);
      t(c,'y',105,218,28,b);t(c,'x',317,177,28,o);
      t(c,tr('固定端','Anchor'),417,121,23,d);line(c,351,117,146,101,d,1,true);
      row(0,'M = 3 kg',b);row(1,'m = 2 kg',o);row(3,tr('支撐段 × 2','Two supports'),b);row(4,tr('自由端 × 1','One free end'),o);
    }else if(n===2||n===4){
      line(c,65,320,141,320,d,2,true);line(c,322,216,512,216,d,2,true);
      vec(c,99,320,99,z,b);vec(c,366,216,366,f,o);
      t(c,'M ↑',97,228,24,b);t(c,'m ↓',426,180,24,o);
      t(c,num(.3*rise)+' m',103,369,22,b);t(c,num(.6*rise)+' m',445,286,22,o);
      if(n===2){row(0,'Δy = −'+num(.3*rise)+' m',b);row(1,'Δx = +'+num(.6*rise)+' m',o);
        row(3,'2vᵧ + vₓ = 0',w);row(4,'2aᵧ + aₓ = 0',g)}
      else{row(0,'g = 9.8 m/s²');row(1,'a = 9.8 / 11',b);row(2,'≈ 0.891 m/s²',b);row(3,'2a ≈ 1.782 m/s²',o);row(5,'T ≈ 16.04 N',y)}
    }else{
      // Separate force diagrams for M + axle and for the end mass.
      const T=2*(9.8-2*9.8/11),k=3.5*q;
      for(const [x,wt,col,lbl] of [[393,29.4,b,'M'],[520,19.6,o,'m']]){
        block(c,x,260,0,lbl,col,64,46);
        for(const off of x===393?[-23,23]:[0]){
          vec(c,x+off,237,x+off,237-k*T,y);t(c,'T',x+off,151,23,y);
        }
        vec(c,x,283,x,283+k*wt,col);t(c,lbl+'g',x,415,24,col);
      }
      row(0,'M ↑',b);row(1,'2T − Mg = Ma',b);row(3,'m ↓',o);row(4,'mg − T = 2ma',o);
    }
  });
})();
