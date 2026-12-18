(()=>{
  'use strict';
  const {d,b,y,o,g,w,phase,num,rad,fitText:t,line,vec,block,arc,board,mount}=P04;
  mount('limit',(c,{n,p})=>{
    const q=phase(p),critical=Math.atan(.5),a=[rad(20*q),rad(20)+(critical-rad(20))*q,rad(30),q<.48?critical*q/.48:q<.7?critical:critical+(rad(45)-critical)*(q-.7)/.3][n-1];
    const u=Math.cos(a),v=Math.sin(a),pull=n===4;
    const row=board(c,[tr('每個角度都由靜止測試','Test from rest at each angle'),tr('需要的摩擦力追上最大值','Required friction reaches the limit'),tr('固定在 30°，釋放箱子','Release the box on a 30° slope'),tr('水平地面上，求剛好能拉動的力','Level ground · find the threshold pull')][n-1],
      ['W = 100 N     μs = 0.50','tan θ = μs = 0.50','a = 9.8 (sin 30° − 0.30 cos 30°) ≈ 2.35 m/s²','F = μsW / (cos α + μs sin α)'][n-1]);
    if(!pull){
      const dist=n===3?348-186*q*q:246,x=56+dist*u-26*v,z=362-dist*v-26*u;
      const required=100*v,max=50*u,fr=n===3?30*u:required;
      line(c,56,362,534,362,d,2,true);line(c,56,362,56+463*u,362-463*v,w,5);
      arc(c,56,362,70,-a,0,y);block(c,x,z,a,'',w,92,52);
      vec(c,x,z,x,z+106,o);vec(c,x,z,x-106*u*v,z-106*u*u,b);
      vec(c,x,z,x+fr*1.06*u,z-fr*1.06*v,g);
      t(c,'W',x+26,z+99,23,o);t(c,'N',x-106*u*v-25,z-106*u*u,23,b);
      if(fr>1)t(c,n===3?'fk':'fs',x+82*u,z-82*v-12,23,g);
      t(c,'θ = '+num(a*180/Math.PI)+'°',154,414,24,y);
      row(0,'N = '+num(100*u)+' N',b);row(1,'W sin θ = '+num(required)+' N',o);
      row(2,tr('靜摩擦上限','Static limit'),d,24);row(3,'μsN = '+num(max)+' N',y);
      row(4,(n===3?'fk':'fs')+' = '+num(fr)+' N',g);
      row(5,n===3?tr('向下滑動','Sliding down'):n===2&&q===1?tr('恰達上限','At the limit'):tr('保持靜止','At rest'),g);
    }else{
      const F=50/(u+.5*v),N=100-F*v,x=237,z=264,k=1.47;
      line(c,54,300,534,300,w,5);block(c,x,z,0,'',w,120,70);
      line(c,x,z,519,z,d,2,true);
      vec(c,x,z,x+F*k*u,z-F*k*v,y,5);vec(c,x,z,x,z-1.47*N,b);
      vec(c,x,z,x,z+147,o);vec(c,x,z,x-F*k*u,z,g);
      arc(c,x,z,59,-a,0,y);
      t(c,'F',x+F*k*u+41,z-F*k*v-14,25,y);t(c,'N',204,z-1.47*N,24,b);
      t(c,'W',207,407,24,o);t(c,'fs',110,221,24,g);
      t(c,'α = '+num(a*180/Math.PI,1)+'°',423,351,25,y);
      row(0,'N = W − F sin α',b);row(1,'= '+num(N)+' N',b);
      row(2,'F cos α = μsN',g);row(3,'= '+num(.5*N)+' N',g);
      row(4,'F = '+num(F)+' N',y);row(5,tr('最低 44.72 N','Minimum 44.72 N'),d,24);
    }
  });
})();
