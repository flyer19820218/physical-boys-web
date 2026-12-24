(() => {
  'use strict';
  const {b,o,y,g,d,w,phase,num,rgba,fitText,line,vec,dot,path,grid,board,projection,mount}=P03;
  mount('horizontal',(c,{n,p})=>{
    const q=phase(p),u=n===1?10:20;
    const row=board(c,[
      tr('落下與平拋，逐秒對照','Drop and launch at the same time'),
      tr('同一時刻，三球同高','Three balls at the same instant'),
      tr('都走到 x = 20 m 時，高度一樣嗎？','Compare heights at x = 20 m'),
      tr('快球落地前的速度','Impact velocity of the faster ball')
    ][n-1],['u = 0, 10 m/s     g = 9.8 m/s²','u = 0, 10, 20 m/s     g = 9.8 m/s²',
      'x = ut     →     y = 19.6 − 4.9 (x/u)²','vₓ = u      vᵧ = −gt      g = 9.8 m/s²'][n-1]);
    const [X,Y]=grid(c,80,n===4?340:407,10,[0,10,20,30,40],[5,10,15,20],558,n===4?116:162,n===4?99:23);
    const H=t=>19.6-4.9*t*t,at=v=>t=>[X(v*t),Y(H(t))];
    const t=n===3?q:2*q, x=u*t;
    if(n===3){
      for(const speed of [10,20]){
        const end=x/speed,col=speed===10?g:y;
        path(c,at(speed),0,end,col);dot(c,...at(speed)(end),col,8);
      }
      line(c,X(x),Y(H(q)),X(x),Y(0),d,2,true);
      row(0,'x = '+num(x,1)+' m');row(1,'u = 10 m/s',g);
      row(2,'t = '+num(2*q)+' s',g);row(3,'y = '+num(H(2*q))+' m',g);
      row(4,'u = 20 m/s',y);row(5,'t = '+num(q)+' s   y = '+num(H(q))+' m',y,23);
      return;
    }
    if(n===2)path(c,at(10),0,t,g,3);
    path(c,at(u),0,t,y);
    for(let s=0;s<=t;s+=.5){
      dot(c,...at(u)(s),y,4);dot(c,X(u*s),Y(0),b,4);
      dot(c,X(0),Y(H(s)),o,4);
    }
    const [a,z]=at(u)(t);
    projection(c,a,z,X(0),Y(0));
    row(0,'t = '+num(t)+' s');row(1,'y = '+num(H(t))+' m',o);
    if(n<4){
      if(n===2)dot(c,...at(10)(t),g,8);
      row(2,'x₁ = '+num(10*t,1)+' m',n===1?b:g);
      if(n===2)row(3,'x₂ = '+num(20*t,1)+' m',b);
      row(4,tr('每 0.5 s 標一點','Dots every 0.5 s'),d,23);
      row(5,'y = 19.6 − 4.9t²  (SI)',o);
    }else{
      const vx=20,vy=-9.8*t,k=3.6;
      vec(c,a,z,a+vx*k,z,b);vec(c,a,z,a,z-vy*k,o);
      vec(c,a,z,a+vx*k,z-vy*k,y);dot(c,a,z,w,5);
      row(2,'vₓ = 20 m/s',b);row(3,'vᵧ = '+num(vy)+' m/s',o);
      row(4,'|v| = '+num(Math.hypot(vx,vy))+' m/s',y);
      row(5,'β = '+num(Math.atan2(-vy,vx)*180/Math.PI,1)+'°');
    }
  });
})();
