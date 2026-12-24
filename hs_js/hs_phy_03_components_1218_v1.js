(() => {
  'use strict';
  const {b,o,g,d,w,y,rad,phase,num,lerp,rgba,fitText,line,vec,dot,board,mount}=P03;
  mount('components',(c,{n,p})=>{
    const q=phase(p),a=n===4?lerp(30,150,q):30;
    const x=290,z=375,k=25,vx=10*Math.cos(rad(a)),vy=10*Math.sin(rad(a));
    const X=x+k*vx,Z=z-k*vy;
    const row=board(c,[
      tr('右為正 x，上為正 y','Right is +x and up is +y'),
      tr('讀出兩軸上的投影','Read the two projections'),
      tr('角度互餘，速度不變','Complementary angles, same velocity'),
      tr('初速轉到第二象限','Rotate into quadrant II')
    ][n-1],[
      'v = 10 m/s     θ = 30°',
      'vₓ = 10 cos 30°      vᵧ = 10 sin 30°',
      'sin 60° = cos 30°      cos 60° = sin 30°',
      'vₓ² + vᵧ² = 100 m²/s²'
    ][n-1]);
    for(let i=-5;i<=5;i++)line(c,x+i*50,z,x+i*50,108,rgba(d,.17),1);
    for(let i=1;i<=5;i++)line(c,32,z-i*50,548,z-i*50,rgba(d,.17),1);
    vec(c,22,z,555,z,d,2);vec(c,x,410,x,99,d,2);
    fitText(c,'vₓ (m/s)',497,423,22,d);fitText(c,'vᵧ (m/s)',217,105,22,d);
    fitText(c,'0',268,401,22,d);
    for(let i of [-10,-6,6,10])fitText(c,num(i,0),x+i*k,397,22,d);
    const from=n===3?-Math.PI/2:0, to=-rad(a);
    c.beginPath();c.arc(x,z,65,from,lerp(from,to,n===3?q:1),n!==3);
    c.strokeStyle=g;c.lineWidth=3;c.stroke();
    if(n!==4)fitText(c,n===3?'φ':'θ',x+95*Math.cos((from+to)/2),z+95*Math.sin((from+to)/2),24,g);
    if(n>1){
      const f=n===2?phase(p,0,.45):1,r=n===2?phase(p,.35,.84):1;
      line(c,X,Z,X,lerp(Z,z,f),b,2,true);line(c,X,Z,lerp(X,x,f),Z,o,2,true);
      vec(c,x,z,lerp(x,X,r),z,b,6);vec(c,x,z,x,lerp(z,Z,r),o,6);
    }
    const u=n===1?q:1;
    vec(c,x,z,lerp(x,X,u),lerp(z,Z,u),y,5);dot(c,x,z,w,5);
    row(0,'v = 10 m/s',y);row(1,n===3?'φ = 60°':'θ = '+num(a,1)+'°',g);
    if(n===1){row(3,tr('每格 2 m/s','2 m/s per square'),d,24);return}
    row(2,n===3?'vₓ = v sin φ':'vₓ = v cos θ',b);
    row(3,'= '+num(vx)+' m/s',b);
    row(4,n===3?'vᵧ = v cos φ':'vᵧ = v sin θ',o);
    row(5,'= '+num(vy)+' m/s',o);
  });
})();
