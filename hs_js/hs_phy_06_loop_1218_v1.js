(()=>{
  'use strict';
  const {w,d,b,y,o,g,num,phase,t,line,vec,dot,board,mount,pi,G,atAngle,angleAt,orbit}=P06;
  mount('loop',(c,{n,p})=>{
    const f=phase(p),q=n===4?4:5;
    const row=board(c,[tr('最高點的最低速率','Minimum speed at the top'),tr('由上往下，動能增加 2mgr','From top to bottom, kinetic energy gains 2mgr'),tr('最低點以 7.00 m/s 出發','Launch at 7.00 m/s from the bottom'),tr('高度夠，張力卻提前歸零','Enough energy for the height, but the cord goes slack')][n-1],
      ['F(H) = 0     v(H) = √(gr)','v(B)² = v(H)² + 4gr','v(B) = √(5gr) = 7.00 m/s','q = 4      cos θ = −2/3      θ ≈ 131.81°'][n-1]);
    const a=n===1?pi:n===2?angleAt(5,.5+.5*f):angleAt(q,f);
    const h=atAngle(q,a),x=278,z=268,R=133,[X,Z]=orbit(c,x,z,R,a);
    const k=n===1?f:1;
    vec(c,X,Z,X+Math.cos(a)*13*h.v*k,Z-Math.sin(a)*13*h.v*k,b,5);
    if(n===1)vec(c,X,Z,X,Z+68*f,o,5);
    if(n===2){line(c,469,z-R,469,Z,g,3);line(c,452,Z,486,Z,g,3);t(c,'2r',504,z,25,g)}
    if(n>=3){
      vec(c,X,Z,X-Math.sin(a)*1.9*h.tension,Z-Math.cos(a)*1.9*h.tension,y,5);
      if(n===4&&f===1)t(c,tr('張力歸零','Slack'),463,130,23,y);
    }
    dot(c,X,Z,w,6);
    row(0,'r = 1 m     m = 1 kg');row(1,'g = 9.8 m/s²',d);
    row(2,'h = '+num(h.h)+' m',g);row(3,'v = '+num(h.v)+' m/s',b);
    row(4,'F = '+num(h.tension,1)+' N',y);
    row(5,n===1?'mg = 9.8 N':'θ = '+num(a*180/pi)+'°',n===1?o:w);
  });
})();
