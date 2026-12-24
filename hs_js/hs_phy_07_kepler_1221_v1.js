(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,circ,globe,kepE,ball}=P07;
  const TAU=2*Math.PI,CX=300,CZ=268,A=230,E0=.7,B=A*Math.sqrt(1-E0*E0),FX=CX+A*E0;
  const pos=M=>{const E=kepE(((M%TAU)+TAU)%TAU,E0);return [CX+A*Math.cos(E),CZ-B*Math.sin(E)]};
  function ellipse(c){c.save();c.beginPath();c.ellipse(CX,CZ,A,B,0,0,TAU);c.strokeStyle=d;c.lineWidth=2.5;c.stroke();c.restore()}
  function sector(c,m0,m1,col){
    c.save();c.beginPath();c.moveTo(FX,CZ);
    for(let j=0;j<=60;j++){const [x,z]=pos(m0+(m1-m0)*j/60);c.lineTo(x,z)}
    c.closePath();c.fillStyle=rgba(col,.35);c.fill();c.strokeStyle=col;c.lineWidth=2;c.stroke();c.restore();
  }
  mount('kepler',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('第一定律：行星軌道是橢圓','Law 1: planetary orbits are ellipses'),tr('第二定律：等時間掃過等面積','Law 2: equal areas in equal times'),tr('第三定律：週期平方與半長軸立方成正比','Law 3: T² is proportional to a³'),tr('用萬有引力推出第三定律','Deriving Law 3 from gravity')][n-1],
      ['r₁ + r₂ = 2a',tr('ΔA / Δt = 定值','ΔA / Δt = constant'),'T² / a³ = '+tr('定值','constant'),'T² = 4π² r³ / GM'][n-1]);
    if(n===1){
      ellipse(c);
      const F2=CX-A*E0;
      dot(c,F2,CZ,d,5);t(c,tr('空焦點','empty focus'),F2,CZ+26,22,d,110);
      globe(c,FX,CZ,14,y);t(c,tr('太陽','Sun'),FX+6,CZ+34,22,y,80);
      const M=TAU*q*.95+.4,[x,z]=pos(M);
      line(c,FX,CZ,x,z,o,3);line(c,F2,CZ,x,z,b,3);dot(c,x,z,g,9);
      const r1=Math.hypot(x-FX,z-CZ)/A,r2=Math.hypot(x-F2,z-CZ)/A;
      row(0,tr('兩個焦點，一顆太陽','Two foci, one Sun'),w,26);
      row(1,'r₁ = '+num(r1,2)+' a',o);row(2,'r₂ = '+num(r2,2)+' a',b);
      row(3,'r₁ + r₂ = '+num(r1+r2,2)+' a',y);
      row(4,'e = '+num(E0,1)+tr('（愈大愈扁）','（larger is flatter）'),w,24);row(5,tr('近日點 0.3 a　遠日點 1.7 a','Perihelion 0.3 a　aphelion 1.7 a'),d,23);
      return;
    }
    if(n===2){
      ellipse(c);globe(c,FX,CZ,14,y);
      const s=phase(p,0,.5);
      const a0=-TAU/16,a1=-TAU/16+TAU/8*s,b0=Math.PI-TAU/16,b1=b0+TAU/8*s;
      sector(c,a0,a1,b);sector(c,b0,b1,o);
      const [x,z]=pos(a1);dot(c,x,z,b,9);const [X,Z]=pos(b1);dot(c,X,Z,o,9);
      t(c,tr('近日點','Perihelion'),CX+A-6,CZ-36,22,b,100);t(c,tr('遠日點','Aphelion'),CX-A+6,CZ-36,22,o,100);
      row(0,tr('兩段時間都是 T/8','Both last T/8'),w,26);
      row(1,tr('藍區　面積 = πab/8','Blue　area = πab/8'),b,25);row(2,tr('橘區　面積 = πab/8','Orange　area = πab/8'),o,25);
      row(3,tr('面積相等','Equal areas'),y);
      row(4,'v近 : v遠 = 17 : 3',g,26);row(5,tr('近日點跑得快 5.7 倍','5.7× faster at perihelion'),g,24);
      return;
    }
    if(n===3){
      const sc=100,P=[['水星 Mercury',.387,.241,d],['地球 Earth',1,1,b],['火星 Mars',1.524,1.881,o]];
      globe(c,CX,CZ,12,y);
      const yr=2*q;
      P.forEach(([nm,a,T,col],i)=>{
        circ(c,CX,CZ,a*sc,rgba(col,.55),2);
        const th=TAU*yr/T-Math.PI/2;dot(c,CX+a*sc*Math.cos(th),CZ+a*sc*Math.sin(th),col,i?9:6);
      });
      t(c,tr('半徑依比例 100 px = 1 AU','Radii to scale: 100 px = 1 AU'),CX,442,22,d,400);
      row(0,tr('a（AU）　T（年）　T²/a³','a (AU)　T (yr)　T²/a³'),d,23);
      row(1,'0.387　0.241　1.00',d,26);row(2,'1.000　1.000　1.00',b,26);row(3,'1.524　1.881　1.00',o,26);
      row(4,tr('三顆行星比值相同','Same ratio for all three'),y,26);row(5,tr('此處 K = 1 yr²/AU³','Here K = 1 yr²/AU³'),g,24);
      return;
    }
    const R=135,cx=215,cz=268;
    globe(c,cx,cz,26,y,'M');circ(c,cx,cz,R,rgba(d,.7),2,true);
    const th=-Math.PI/3+TAU*q*.9,x=cx+R*Math.cos(th),z=cz+R*Math.sin(th);
    ball(c,x,z,12,b,'m');
    const ux=Math.cos(th),uz=Math.sin(th);
    vec(c,x,z,x-ux*62,z-uz*62,o,5);vec(c,x,z,x-uz*70,z+ux*70,g,5);
    t(c,'F',x-ux*78,z-uz*78,26,o,40);t(c,'v',x-uz*86,z+ux*86,26,g,40);
    t(c,'r',cx+R/2*Math.cos(th+.3)+8,cz+R/2*Math.sin(th+.3)-12,24,w,40);
    row(0,tr('引力提供向心力','Gravity is the centripetal force'),w,25);
    row(1,'GMm / r² = m(2π/T)² r',o,24);
    row(2,'T² = 4π² r³ / GM',y,26);
    row(3,tr('只由中心天體 M 決定','Set only by the central body M'),w,24);
    row(4,tr('ISS：r = 6791 km','ISS: r = 6791 km'),b,25);row(5,tr('算得 T ≈ 92.8 分','gives T ≈ 92.8 min'),g,25);
  });
})();
