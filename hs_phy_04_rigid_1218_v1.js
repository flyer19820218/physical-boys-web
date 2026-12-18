(()=>{
  'use strict';
  const {d,b,y,o,g,w,num,phase,fitText:t,line,dot,vec,board,mount}=P04;
  mount('rigid',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('梯腳取矩，只剩三個力有力矩','Take moments about the foot'),tr('沿梯往上，地面摩擦力增加','Friction grows as the climber ascends'),tr('人往右走，左索張力變小','Moving right unloads the left cable'),tr('左索無法向下推橋板','The left cable cannot push down')][n-1],
      ['4R = 200 × 1.5 + 600 × (3s / 5)','f = 75 + 90s ≤ 320 N','4T(L) = 180 × 2 + 600 × (5 − x)','T(L) = 0    ⇒    x = 5.60 m'][n-1]);
    if(n<=2){
      const s=n===1?1.5:1.5+(245/90-1.5)*q,R=75+90*s,x=152,z=362,X=x+36*s,Z=z-48*s;
      line(c,45,z,400,z,d,5);line(c,332,85,332,z,d,5);
      for(let i=0;i<=11;i++)line(c,334,100+i*22,350,89+i*22,d,2);
      line(c,x,z,332,122,y,8);
      for(let i=1;i<10;i++)dot(c,x+i*18,z-i*24,w,3);
      line(c,x,402,332,402,d,2);t(c,'3 m',242,427,23,d);t(c,'4 m',396,244,23,d);
      vec(c,332,122,332-.19*R,122,b);t(c,'R',257,123,24,b);
      vec(c,x,z,x,z-152,g);vec(c,x,z,x+.19*R,z,g);
      t(c,'N',126,207,23,g);t(c,'f',x+.19*R+17,z-15,24,g);
      vec(c,242,242,242,280,y);t(c,'200 N',290,328,22,y);
      const force=n===1?q:1;
      const k=.19*600*force;
      vec(c,X,Z,X,Z+k,o);dot(c,X,Z,o,7);
      line(c,99,279,X-8,Z-7,d,1,true);
      t(c,'600 N',76,268,22,o);dot(c,x,z,y,6);
      t(c,'O',121,378,24,y);
      row(0,'s = '+num(s)+' m',y);row(1,'N = 800 N',g);
      row(2,'R = '+num(R,1)+' N',b);row(3,'f = '+num(R,1)+' N',g);
      row(4,tr('靜摩擦上限','Static limit'),d,24);row(5,'0.40 × 800 = 320 N',w);
    }else{
      const x=n===3?3+2*q:5+.6*q,L=Math.max(0,90+150*(5-x)),R=780-L;
      const X=56+78*x,z=276;
      line(c,59,99,520,99,d,5);
      for(const [at,f,col] of [[134,L,b],[446,R,g]]){
        line(c,at,100,at,z,d,2,f<1e-6);
        vec(c,at,z,at,z-f*.202,col,6);
        t(c,(at===134?'L':'R'),at-25,141,24,col);
      }
      line(c,56,z,524,z,w,9);
      vec(c,290,z,290,z+180*.202,y);
      t(c,'180 N',227,333,22,y);
      vec(c,X,z,X,z+600*.202,o,5);dot(c,X,z,o,7);
      t(c,'600 N',X,423,23,o);
      for(let j=0;j<=6;j++){line(c,56+78*j,z-12,56+78*j,z,d,2);t(c,String(j),56+78*j+([1,5].includes(j)?18:0),z-32,22,d)}
      t(c,'x (m)',287,181,23,w);
      row(0,'x = '+num(x)+' m',o);row(1,'T(L) = '+num(L,1)+' N',b);row(2,'T(R) = '+num(R,1)+' N',g);
      row(3,'T(L) + T(R) = 780 N',w);
      row(5,L<1e-6?tr('左索剛好鬆弛','Left cable just slack'):tr('兩索仍有張力','Both cables taut'),y,24);
    }
  });
})();
