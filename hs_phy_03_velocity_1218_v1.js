(() => {
  'use strict';
  const {w,b,o,y,g,d,phase,num,lerp,rgba,fitText,line,vec,dot,path,grid,board,mount}=P03;
  mount('velocity',(c,{n,p})=>{
    const q=phase(p),h=n<=2?2:n===3?lerp(2,.1,q):0,t=1+h;
    const row=board(c,[
      tr('位置從原點量，位移從 A 量','Position starts at O, displacement at A'),
      tr('平均速度沿著弦 AB','Average velocity follows chord AB'),
      tr('固定 A，逐步移近 B','Keep A fixed as B approaches'),
      tr('瞬時速度沿 A 點切線','Instantaneous velocity is tangent at A')
    ][n-1],['r(t) = (4t, t²)     (SI)','Δr / Δt = (8, 8) / 2 = (4, 4) m/s',
      'Δr / h = (4, 2 + h) m/s','v(1) = (4, 2) m/s      |v(1)| = 2√5 m/s'][n-1]);
    const [X,Y]=grid(c,64,414,31,[0,4,8,12],[3,6,9],551,118);
    const at=t=>[X(4*t),Y(t*t)],A=at(1),B=at(t);
    path(c,at,0,n===1?1+2*q:3,b,4);
    dot(c,...A,w); fitText(c,'A',A[0]-9,A[1]-32,24,w);
    if(n===1){
      const u=1+2*q;
      vec(c,X(0),Y(0),...A,d,3);vec(c,X(0),Y(0),...at(u),o,3);
      dot(c,...at(u),y,8);
      if(q>.8)fitText(c,'B',B[0]+24,B[1],24,y);
      row(0,'A  (4, 1) m');row(1,'t = '+num(u)+' s',y);
      row(2,'x = '+num(4*u)+' m',b);row(3,'y = '+num(u*u)+' m',o);
      if(q===1)row(5,'B  (12, 9) m',y);
      return;
    }
    if(n<4){
      const f=n===2?q:1;
      line(c,...A,B[0],A[1],b,2,true);line(c,B[0],A[1],...B,o,2,true);
      vec(c,...A,lerp(A[0],B[0],f),lerp(A[1],B[1],f),y);
      dot(c,...B,y,5);
      if(h>.6)fitText(c,'B',B[0]+24,B[1],24,y);
      row(0,'Δt = '+num(h)+' s',y);
      row(1,'Δx = '+num(4*h)+' m',b);
      row(2,'Δy = '+num(2*h+h*h)+' m',o);
      row(3,tr('平均速度分量','Mean components'),d,24);
      row(4,'Δx / Δt = 4 m/s',b);
      row(5,'Δy / Δt = '+num(2+h)+' m/s',o);
    }else{
      line(c,X(2),Y(0),X(14),Y(6),g,3,true);
      line(c,...A,X(8),A[1],b,3);line(c,X(8),A[1],X(8),Y(3),o,3);
      vec(c,...A,X(4+4*q),Y(1+2*q),y,5);
      row(0,'h → 0',g);row(1,'vₓ = 4 m/s',b);row(2,'vᵧ = 2 m/s',o);
      row(4,tr('切線斜率','Tangent slope'),g);row(5,'vᵧ / vₓ = 0.5',g);
    }
  });
})();
