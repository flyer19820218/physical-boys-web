(() => {
  'use strict';
  const {w,d,b,o,y,g,rad,num,phase,lerp,rgba,fitText,line,vec,dot,path,grid,board,projection,mount}=P03;
  mount('oblique',(c,{n,p})=>{
    const q=phase(p),S=24.5,G=9.8;
    const row=board(c,[
      tr('初速率固定，改變出手方向','Change direction at fixed speed'),
      tr('最高點仍有水平速度','Horizontal velocity remains at the top'),
      tr('球回到出手高度','Return to launch height'),
      tr('初速分量對調，兩球同時出發','Swap components and launch together')
    ][n-1],['u = 24.5 m/s      uₓ² + uᵧ² = u²','vᵧ = 0     →     t = uᵧ / g     →     H = uᵧ² / (2g)',
      'T = 2uᵧ / g      R = uₓT','R = 2uₓuᵧ / g = 58.8 m     g = 9.8 m/s²'][n-1]);
    if(n===1){
      const a=Math.atan2(3,4)*q,ux=S*Math.cos(a),uy=S*Math.sin(a);
      const x=90+ux*17,z=393-uy*17;
      vec(c,64,393,552,393,d,2);vec(c,90,414,90,108,d,2);
      vec(c,90,393,x,393,b,5);vec(c,x,393,x,z,o,5);vec(c,90,393,x,z,y,5);
      c.beginPath();c.arc(90,393,78,-a,0);c.strokeStyle=g;c.lineWidth=3;c.stroke();
      fitText(c,'uₓ',300,422,26,b);fitText(c,'uᵧ',x+24,(393+z)/2,25,o);
      row(0,'θ ≈ '+num(a*180/Math.PI)+'°',g);
      row(1,'uₓ = u cos θ',b);row(2,'= '+num(ux,1)+' m/s',b);
      row(3,'uᵧ = u sin θ',o);row(4,'= '+num(uy,1)+' m/s',o);
      return;
    }
    const [X,Y]=grid(c,61,365,7.45,[0,15,30,45],[5,10,15,20,25],553,123,n===4?23:71);
    const shot=(ux,uy)=>t=>[X(ux*t),Y(uy*t-G*t*t/2)];
    const low=shot(19.6,14.7),high=shot(14.7,19.6);
    if(n===4){
      const t=4*q;
      for(const [at,T,col] of [[low,3,y],[high,4,g]]){
        const u=Math.min(t,T);
        path(c,at,0,u,col);
        for(let s=0;s<=u;s+=.5)dot(c,...at(s),col,4);
        dot(c,...at(u),col,8);
      }
      row(0,'t = '+num(t)+' s');
      row(1,'36.87°    T₁ = 3 s',y);
      row(2,'x₁ = '+num(19.6*Math.min(3,t),1)+' m',y);
      row(3,'53.13°    T₂ = 4 s',g);
      row(4,'x₂ = '+num(14.7*t,1)+' m',g);
      row(5,tr('落地即停止','Stop at landing'),d,23);
      return;
    }
    const t=1.5*(n-2+q),[x,z]=low(t),vy=14.7-G*t;
    path(c,low,0,3,rgba(d,.5),2,true);path(c,low,0,t,y);
    projection(c,x,z,X(0),Y(0));
    vec(c,x,z,x+56,z,b);vec(c,x,z,x,z-vy*56/19.6,o);
    vec(c,x,z,x+56,z-vy*56/19.6,w,3);
    row(0,'t = '+num(t)+' s');
    row(1,'x = '+num(19.6*t,1)+' m',b);row(2,'y = '+num(14.7*t-G*t*t/2,3)+' m',o);
    row(3,'vₓ = 19.6 m/s',b);row(4,'vᵧ = '+num(vy,1)+' m/s',o);
    row(5,'g = 9.8 m/s²',d,23);
  });
})();
