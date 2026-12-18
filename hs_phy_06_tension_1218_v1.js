(()=>{
  'use strict';
  const {w,d,b,y,o,g,num,phase,t,line,vec,dot,board,mount,pi,tau,G,atAngle,angleAt,orbit}=P06;
  mount('tension',(c,{n,p})=>{
    const f=phase(p),a=n===1?0:n===2?angleAt(6,f,pi/2):n===3?angleAt(6,.5*f):angleAt(6,f);
    const h=atAngle(6,a),row=board(c,[tr('最低點：向上才是向內','Bottom · inward is up'),tr('右側：重力沿著切線','Right side · gravity is tangential'),tr('最高點：重力和張力都向內','Top · weight and tension both point inward'),tr('整圈張力的最大值與最小值','Maximum and minimum tensions')][n-1],
      ['F(B) − mg = mv² / r','F = mv² / r      |a(tan)| = g    (θ = 90°)','F(H) + mg = mv² / r','F(B) − F(H) = 6mg = 58.8 N'][n-1]);
    const x=274,z=265,R=117,[X,Z]=orbit(c,x,z,R,a),u=Math.sin(a),v=Math.cos(a);
    const k=n===1?f:1;
    // The close parallel arrows at the top are offset laterally to distinguish them.
    const shift=8*Math.max(0,-v)**8;
    vec(c,X+shift,Z,X+shift-u*1.6*h.tension*k,Z-v*1.6*h.tension*k,y,6);
    vec(c,X-shift,Z,X-shift,Z+1.6*G*k,o,6);
    vec(c,X,Z,X+v*h.v*12,Z-u*h.v*12,b);
    dot(c,X,Z,w,5);
    t(c,'mg = 9.8 N',111,110,22,o);t(c,'m = 1 kg',481,110,22,d);
    t(c,'r = 1 m',472,411,22,d);
    if(n===3 && f===1){
      // Equal downward forces at this launch speed, displayed at a larger scale.
      t(c,tr('力圖放大','Enlarged'),485,182,22,d,142);
      vec(c,451,216,451,300,o,5);vec(c,523,216,523,300,y,5);
      t(c,'mg',451,330,23,o);t(c,'F',523,330,23,y);
    }
    row(0,'θ = '+num(a*180/pi,1)+'°');row(1,'h = '+num(h.h)+' m',d);
    row(2,'v = '+num(h.v)+' m/s',b);row(3,'mv²/r = '+num(h.v*h.v,1)+' N',g);
    row(4,tr('繩張力','Tension'),y,23);row(5,'F = '+num(h.tension,1)+' N',y,30);
  });
})();
