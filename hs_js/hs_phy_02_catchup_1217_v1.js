/* Signed separation is D − 16 + (t − 4)². Time domain ends at the instant B stops. */
(() => {
  'use strict';
  const {w,d,b,y,o,g,arrow,rgba,lerp,phase,show,text,line,point,graph,title,result,eq,mount}=P02Art;
  function lanes(c,xA,xB,t){
    const X=x=>600+7*x;
    text(c,'x (m)',650,103,22,d);text(c,'t = '+show(t,2)+' s',827,103,23,w);
    for(const tick of [0,10,20,30,40]){
      const x=X(tick);
      line(c,x,133,x,212,rgba(d,.35),1,true);
      text(c,String(tick),x,228,22,d);
    }
    [xA,xB].forEach((x,i)=>{
      const col=i?y:b,Y=i?189:149;
      text(c,i?'B':'A',570,Y,24,col);
      arrow(c,X(0),Y,X(46),Y,d,2,10);point(c,X(x),Y,col,7);
    });
  }
  mount('catchup',(c,{n,p})=>{
    const q=phase(p,0,.84),D=[20,20,lerp(20,16,q),12][n-1];
    const t=[6*q,4*q,4,2*phase(p,0,.25)+4*phase(p,.39,.88)][n-1];
    const A=u=>D+4*u,B=u=>12*u-u*u;
    title(c,[
      tr('相距 20 m，後車能追上嗎？','Can B close an initial gap of 20 m?'),
      tr('速度相同，位置也相同嗎？','Same velocity, same position?'),
      tr('初距縮至 16 m，兩條曲線恰好相切','At a 16 m initial gap the graphs just touch'),
      tr('初距 12 m，兩次相遇','Two meetings with a 12 m initial gap')
    ][n-1]);
    const {X,Y,curve}=graph(c,'x (m)',6,48,[0,1,2,3,4,5,6],[12,24,36,48]);
    const end=n===1||n===4?t:6;
    curve(A,0,end,b);curve(B,0,end,y);
    line(c,X(t),Y(0),X(t),Y(Math.max(A(t),B(t))),d,1.5,true);
    if(n===2 || n===3){
      const slope=12-2*t;
      const start=Math.max(0,t-1.4),stop=Math.min(6,t+1.4);
      curve(z=>B(t)+slope*(z-t),start,stop,o,2.5);
      line(c,X(t),Y(A(t)),X(t),Y(B(t)),w,3);
    }
    if(n===4&&t>=2){
      line(c,X(2),Y(20),X(2),Y(0),g,2,true);
      point(c,X(2),Y(20),g,8,true);
    }
    point(c,X(t),Y(A(t)),b,6);point(c,X(t),Y(B(t)),y,6);
    if(Math.abs(A(t)-B(t))<.001)point(c,X(t),Y(A(t)),g,9,true);
    lanes(c,A(t),B(t),t);
    if(n===1){
      eq(c,'xA = 20 + 4t',2.2,b);eq(c,'xB = 12t − t²',3.1,y);
    }else if(n===2){
      eq(c,'vA = 4 m/s',2.2,b);eq(c,'vB = '+show(12-2*t,2)+' m/s',3.1,y);
    }else if(n===3){
      eq(c,'t = 4 s',2.2,w);eq(c,'D = '+show(D,2)+' m',3.1,b);
    }else{
      eq(c,'xA = xB',2.2,w);eq(c,'(t − 2)(t − 6) = 0',3.1,g);
    }
    eq(c,'xA − xB = '+show(A(t)-B(t),2)+' m',4.1,w,25);
    result(c,[
      'xA − xB = 20 − 8t + t² = (t − 4)² + 4',
      't = 4 s      vA = vB = 4 m/s      36 m − 32 m = 4 m',
      'D = 16 m      t = 4 s      xA = xB = 32 m',
      't = 2 s   →   x = 20 m           t = 6 s   →   x = 36 m'
    ][n-1],n>=3?g:y);
  });
})();
