(() => {
  'use strict';
  const {w,d,b,y,o,g,lerp,phase,show,text,line,point,graph,title,result,eq,mount}=P02Art;
  mount('tangent',(c,{n,p})=>{
    const q=phase(p),f=t=>t*t;
    const h=[2,lerp(2,.1,q),lerp(-1.5,-.1,q),0][n-1];
    const t=2+h,dx=f(t)-4,m=4+h,col=n===4?g:n===3?o:y;
    title(c,[
      tr('從 2 秒到 4 秒，割線斜率是多少？','Find the secant slope from 2 s to 4 s'),
      tr('從右側逼近 2 秒','Approach 2 s from the right'),
      tr('從左側逼近 2 秒','Approach 2 s from the left'),
      tr('兩側斜率趨向同一個值','Both slopes tend to the same value')
    ][n-1]);
    const {X,Y,curve}=graph(c,'x (m)',4.5,18,[0,1,2,3,4],[4,8,12,16]);
    curve(f,0,n===1?lerp(2,Math.sqrt(18),phase(p,0,.38)):Math.sqrt(18),b);
    text(c,'x = t²',183,157,27,b);
    const start=2-4/m,end=Math.min(4.5,2+14/m);
    if(n===1||n===4){
      const k=n===1?phase(p,.38,.8):q;
      if(k>0)curve(t=>4+m*(t-2),lerp(2,start,k),lerp(2,end,k),col,3);
    }else curve(t=>4+m*(t-2),start,end,col,3);
    if(n!==4 && (n>1||p>.36)){
      line(c,X(2),Y(4),X(t),Y(4),col,2,true);
      line(c,X(t),Y(4),X(t),Y(f(t)),col,2,true);
      point(c,X(t),Y(f(t)),col,6);
    }
    point(c,X(2),Y(4),b,6);
    eq(c,'x(2) = 4 m',0,b);
    if(n!==4){
      eq(c,'h = '+show(h)+' s',1,col);
      eq(c,'Δx = '+show(dx)+' m',2,w);
      eq(c,'Δx / h = '+show(m)+' m/s',3,col);
      eq(c,'= (4 + h) m/s',4,d,24);
      result(c,n===1?'(16 − 4) / (4 − 2) = 6 m/s':n===2?'h > 0 ,   h → 0      4 + h → 4':'h < 0 ,   h → 0      4 + h → 4',col);
    }else{
      eq(c,'Δx = (2 + h)² − 4',1);
      eq(c,'= 4h + h²',2);
      eq(c,'Δx / h = 4 + h',3,y);
      eq(c,'h ≠ 0',4,d,24);
      result(c,'v(2) = lim  (4 + h) = 4 m/s     (h → 0)',g);
    }
  });
})();
