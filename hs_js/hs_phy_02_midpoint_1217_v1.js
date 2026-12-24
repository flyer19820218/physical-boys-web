/* One trajectory and two inequivalent ways to split it. */
(() => {
  'use strict';
  const {w,d,b,y,o,g,lerp,phase,show,text,line,point,graph,title,result,eq,mount}=P02Art;
  const f=t=>t*t,half=Math.sqrt(18);
  mount('midpoint',(c,{n,p})=>{
    const q=phase(p),t=[6*q,3*q,Math.sqrt(18*q),lerp(3,half,q)][n-1];
    title(c,[
      tr('從靜止出發，等加速運動 6 秒','Six seconds of constant acceleration from rest'),
      tr('時間過一半，走了多遠？','How far has it travelled at half the time?'),
      tr('走完一半路程，經過幾秒？','How long does it take to cover half the distance?'),
      tr('時間中點與位置中點的瞬時速度','Instantaneous speeds at half time and half distance')
    ][n-1]);
    const {X,Y,curve,project}=graph(c,'x (m)',6,36,[0,1,2,3,4,5,6],[9,18,27,36]);
    curve(f,0,n===1?t:6,b);
    text(c,'x = t²',179,163,27,b);
    if(n<4)project(t,f(t),n===3?o:y);
    else{
      project(3,9,y);
      const tangent=(u,col)=>{
        const start=Math.max(0,u-1.25),end=Math.min(6,u+1.25);
        curve(s=>2*u*s-f(u),start,end,col,3);
      };
      tangent(3,y);project(t,f(t),o);tangent(t,o);
    }
    if(n===1){
      eq(c,'v(0) = 0',0);eq(c,'a = 2 m/s²',1);
      eq(c,'x = ½at² = t²',2,b);
      eq(c,'t = '+show(t)+' s',3);
      eq(c,'x = '+show(f(t))+' m',4,y);
    }else if(n===2){
      eq(c,'t = 6 / 2 = 3 s',0,y);
      eq(c,'x = 3² = 9 m',1);
      eq(c,'9 / 36 = ¼',2,b);
      eq(c,'v = at',3);
      eq(c,'= 2 × 3 = 6 m/s',4,y);
    }else if(n===3){
      eq(c,'x = 36 / 2 = 18 m',0,o);
      eq(c,'t² = 18',1);
      eq(c,'t = √18 s ≈ 4.24 s',2);
      eq(c,'v = 2√18 m/s',3);
      eq(c,'≈ 8.49 m/s',4,o);
    }else{
      eq(c,tr('時間中點','Half time'),0,y);
      eq(c,'v = 6 m/s',1,y,34);
      eq(c,tr('位置中點','Half distance'),2.3,o);
      eq(c,'v ≈ 8.49 m/s',3.3,o,34);
    }
    result(c,[
      'x(6) = 36 m      v(6) = 12 m/s',
      't = 3 s      x = 9 m      v = 6 m/s',
      'x = 18 m      t ≈ 4.24 s      v ≈ 8.49 m/s',
      'v(√18) / v(3) = √18 / 3 = √2'
    ][n-1],n===3?o:n===4?g:y);
  });
})();
