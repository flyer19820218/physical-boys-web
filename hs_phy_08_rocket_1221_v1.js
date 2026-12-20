(()=>{
  'use strict';
  const {w,d,b,y,o,g,rgba,num,phase,clamp,fitText:t,line,vec,dot,board,mount,ball,person,axes}=P08;
  /* 火箭朝右；(x,z) 是箭身中心 */
  function rocket(c,x,z,s=1,col=b){
    c.save();c.translate(x,z);c.scale(s,s);
    c.beginPath();c.moveTo(60,0);c.quadraticCurveTo(30,-26,-44,-24);c.lineTo(-44,24);c.quadraticCurveTo(30,26,60,0);c.closePath();
    c.fillStyle=rgba(col,.2);c.fill();c.strokeStyle=col;c.lineWidth=3;c.stroke();
    c.beginPath();c.moveTo(-44,-24);c.lineTo(-62,-44);c.lineTo(-22,-24);c.moveTo(-44,24);c.lineTo(-62,44);c.lineTo(-22,24);c.stroke();
    c.beginPath();c.arc(12,0,9,0,Math.PI*2);c.stroke();
    c.restore();
  }
  const stars=(c)=>{for(let i=0;i<26;i++){const h=W5.hash(i);dot(c,45+h*520,100+W5.hash(i+40)*330,rgba(w,.28),1.6)}};
  mount('rocket',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('在冰上丟球，人會往反方向滑','Throw a ball on ice and you recoil'),tr('火箭噴出一小團氣體','A rocket expels a small puff of gas'),tr('持續噴氣：推力與質量減少','Steady exhaust: thrust and falling mass'),tr('★ 火箭方程式：Δv = u ln(m0 / m)','★ The rocket equation: Δv = u ln(m0 / m)')][n-1],
      ['m1 v1 + m2 v2 = 0','M v = Δm u','F = u ( dm / dt )','Δv = u ln ( m0 / m )'][n-1]);
    if(n===1){
      const z=330,rel=clamp((q-.3)/.7),tm=rel*1.2;
      line(c,35,z,575,z,rgba(b,.6),5);
      const xp=270-10*tm,xb=282+105*tm;
      person(c,xp,z,w,1.15,.3);
      ball(c,xb,z-70+(rel?0:0),14,o);
      if(rel>0){
        vec(c,xb,z-100,xb+8*10*Math.min(1,rel*4),z-100,o,5);
        vec(c,xp,z-120,xp-8*10*Math.min(1,rel*4)*.3,z-120,w,5);
        t(c,'+8 m/s',xb+30,z-124,22,o,100);t(c,'−0.4 m/s',xp-70,z-146,22,w,120);
      }
      vec(c,330,z+52,330+72*Math.min(1,rel*3),z+52,o,7);vec(c,330,z+52,330-72*Math.min(1,rel*3),z+52,w,7);
      t(c,tr('動量一樣大，方向相反','Equal momentum, opposite directions'),330,z+86,22,g,380);
      row(0,tr('人 60 kg，球 3 kg','Person 60 kg, ball 3 kg'),w);row(1,tr('丟球前 p總 = 0','Before: total p = 0'),w);
      row(2,tr('球  3 × 8 = +24','Ball  3 × 8 = +24'),o);row(3,tr('人  p = −24','Person  p = −24'),w);
      row(4,'v = −24 / 60',y);row(5,'v = −0.4 m/s',g);
      return;
    }
    stars(c);
    if(n===2){
      const z=280,rel=clamp((q-.35)/.65),tm=rel*1.0;
      const xr=230+20*tm*3.5;
      rocket(c,xr,z,1.1);
      if(rel>0){
        const xg=xr-72-105*rel;
        ball(c,xg,z,11,o);
        vec(c,xg,z-48,xg-70*Math.min(1,rel*4),z-48,o,5);vec(c,xr,z-62,xr+30*Math.min(1,rel*4),z-62,b,5);
        t(c,'−1980 m/s',xg-8,z-76,21,o,110);t(c,'+20',xr+22,z-84,22,b,60);
      }
      t(c,tr('噴氣相對火箭 2000 m/s','Gas leaves at 2000 m/s relative to the rocket'),300,390,23,d,520);
      row(0,tr('火箭 1000 kg，靜止','Rocket 1000 kg, at rest'),w,25);row(1,tr('噴出 10 kg 氣體','Expels 10 kg of gas'),o);
      row(2,tr('相對火箭 2000 m/s','2000 m/s relative'),o);row(3,'M v = Δm u',y);
      row(4,'v = 10 × 2000 / 1000',w);row(5,'v = +20 m/s',g);
      return;
    }
    if(n===3){
      const z=250,tt=100*q,m=1000-5*tt,a=10000/m;
      rocket(c,360,z,1.1);
      for(let i=0;i<14;i++){
        const f=((i/14+q*3)%1),x=288-f*190,r=3+f*3;
        dot(c,x,z+(W5.hash(i)-.5)*30*f,rgba(o,.9-f*.6),r);
      }
      vec(c,360,z-70,450,z-70,b,6);t(c,'F = 10000 N',410,z-96,23,b,150);
      line(c,90,350,90+380,350,rgba(d,.4),12);line(c,90,350,90+380*m/1000,350,y,12);
      t(c,'m = '+num(m,0)+' kg',90,322,24,y,200,'left');
      t(c,'a = '+num(a,1)+' m/s²',470,322,24,b,180,'right');
      t(c,'t = '+num(tt,0)+' s',90,390,22,d,140,'left');
      row(0,'u = 2000 m/s',w);row(1,'dm/dt = 5 kg/s',w);row(2,'F = u dm/dt = 10000 N',y,25);
      row(3,'m = 1000 − 5t',w);row(4,'a = F / m',g);row(5,tr('a 由 10 增加到 20','a grows from 10 to 20'),g,24);
      return;
    }
    const ox=100,oz=400,sx=22,sy=.042;
    axes(c,ox-14,oz,470,300,'','Δv (m/s)');t(c,'m0 / m',520,oz+52,22,d,100);
    const R=r=>[ox+(r-1)*sx,oz-2000*Math.log(r)*sy];
    c.save();c.beginPath();c.strokeStyle=y;c.lineWidth=4;
    const rmax=1+19*q;
    for(let i=0;i<=80;i++){const r=1+(rmax-1)*i/80,[X,Z]=R(r);i?c.lineTo(X,Z):c.moveTo(X,Z)}
    c.stroke();c.restore();
    for(const r of [1,3,5,10,20])t(c,String(r),R(r)[0],oz+24,21,d,50);
    if(q>.2){const [X,Z]=R(3);dot(c,X,Z,o,8);line(c,X,Z,X,oz,rgba(o,.6),2,true);line(c,ox-14,Z,X,Z,rgba(o,.6),2,true);t(c,'2197',X+44,Z+26,23,o,90)}
    row(0,'★ 資優高中',o);row(1,'Δv = u ln ( m0 / m )',y);row(2,'u = 2000 m/s',w);
    row(3,'m0 / m = 3',w);row(4,'ln 3 ≈ 1.099',w);row(5,'Δv ≈ 2197 m/s',g);
  });
})();
