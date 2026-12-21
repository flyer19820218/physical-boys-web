(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,circ,globe,ball}=P07;
  const TAU=2*Math.PI;
  /* 牛頓大砲：GM = 1、R = 1，自頂端水平射出（單位長度 80 px） */
  const CC=[230,270],RR=80;
  function path(v){
    let x=0,z=-1,vx=v,vz=0,out=[[x,z]];const dt=.004;
    for(let i=0;i<9000;i++){
      let r=Math.hypot(x,z);let ax=-x/r**3,az=-z/r**3;
      vx+=ax*dt/2;vz+=az*dt/2;x+=vx*dt;z+=vz*dt;
      r=Math.hypot(x,z);ax=-x/r**3;az=-z/r**3;vx+=ax*dt/2;vz+=az*dt/2;
      if(r<.97)break;
      const px=CC[0]+x*RR,pz=CC[1]+z*RR;if(px>760||px<-200||pz>700||pz<-200)break;
      if(i%3===0)out.push([x,z]);
      if(v>=.99&&v<1.01&&i>1700)break;
      if(v>1.01&&v<1.2&&i>2400)break;
    }
    return out;
  }
  const PATHS=[[.7,o,'5.5'],[1,y,'7.9'],[1.1,g,'8.7'],[1.45,b,'11.5']].map(([v,col,lab])=>({v,col,lab,pts:path(v)}));
  mount('escape',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('同步衛星：週期等於地球自轉','Geostationary satellite: period equals Earth’s spin'),tr('牛頓大砲：愈射愈快，終於不落地','Newton’s cannon: faster until it never lands'),tr('脫離速率：總能量剛好為零','Escape speed: total energy exactly zero'),tr('★ 各天體的脫離速率','★ Escape speed of different bodies')][n-1],
      ['r³ = G M T² / 4π²','v₁ = 7.9 km/s　v₂ = 11.2 km/s','v₂ = √(2GM / R) = √2 · v₁','v₂ = √( 2 G M / R )'][n-1]);
    if(n===1){
      const cx=290,cz=268,R=26,rg=172;
      circ(c,cx,cz,rg,rgba(o,.6),2,true);circ(c,cx,cz,40,rgba(d,.5),1.5,true);
      const th=-Math.PI/2+TAU*q;
      globe(c,cx,cz,R,b);
      const mx=cx+R*Math.cos(th),mz=cz+R*Math.sin(th);dot(c,mx,mz,w,6);
      const sx=cx+rg*Math.cos(th),sz=cz+rg*Math.sin(th);
      line(c,mx,mz,sx,sz,rgba(y,.55),2,true);dot(c,sx,sz,y,9);
      const t2=-Math.PI/2+TAU*q*8;dot(c,cx+40*Math.cos(t2),cz+40*Math.sin(t2),d,5);
      t(c,tr('地面上的人','Observer'),mx+(mx-cx)*.0,mz+(mz-cz)*.0-22,20,w,100);
      row(0,'T = 23 h 56 min',y,28);row(1,'r = 42164 km = 6.62 R',o,24);
      row(2,'h = r − R ≈ 35800 km',o,24);row(3,'v = 3.07 km/s',g,28);
      row(4,tr('在赤道上空，由西向東','Above the equator, moving west to east'),w,21);row(5,tr('永遠停在同一點上空','Hangs over one spot'),d,24);
      return;
    }
    if(n===2){
      c.save();c.beginPath();c.rect(35,105,540,321);c.clip();
      globe(c,CC[0],CC[1],RR*.97,b);
      PATHS.forEach(P=>{
        const m=Math.max(2,Math.floor(P.pts.length*q));
        c.beginPath();for(let i=0;i<m;i++){const [x,z]=P.pts[i];const X=CC[0]+x*RR,Z=CC[1]+z*RR;i?c.lineTo(X,Z):c.moveTo(X,Z)}
        c.strokeStyle=P.col;c.lineWidth=3.5;c.stroke();
        const [x,z]=P.pts[m-1];dot(c,CC[0]+x*RR,CC[1]+z*RR,P.col,7);
      });
      c.restore();
      ball(c,CC[0],CC[1]-RR-4,5,w);
      row(0,tr('從山頂水平射出','Fired horizontally from a peak'),w,24);
      row(1,'5.5 km/s　'+tr('落回地面','lands'),o,26);row(2,'7.9 km/s　'+tr('圓軌道','circle'),y,26);
      row(3,'8.7 km/s　'+tr('橢圓軌道','ellipse'),g,26);row(4,'11.5 km/s　'+tr('脫離','escapes'),b,26);
      row(5,tr('忽略空氣阻力','No air drag'),d,24);
      return;
    }
    if(n===3){
      const X0=80,Z0=160,sx=110,sz=230;
      const fx=r=>X0+(r-1)*sx,fz=u=>Z0-u*sz*-1;
      line(c,X0-6,Z0,560,Z0,d,2);
      
      c.save();c.beginPath();for(let r=1;r<=4.9;r+=.04){const X=fx(r),Z=Z0+(1/r)*sz;r<1.01?c.moveTo(X,Z):c.lineTo(X,Z)}
      c.strokeStyle=rgba(w,.9);c.lineWidth=4;c.stroke();c.restore();
      t(c,'U = − GMm / r',440,272,22,w,200);
      [[-.5,y,tr('圓 −0.5','circle −0.5')],[-.395,g,tr('橢圓 −0.4','ellipse −0.4')],[0,b,tr('脫離 0','escape 0')]].forEach(([E,col,lab],i)=>{
        const z=Z0-E*sz,s=phase(p,i*.15,.6+i*.15);
        const rmax=E<0?(1/-E)>=4.9?4.9:1/-E:4.9;
        line(c,fx(1),z,fx(1+(rmax-1)*s),z,col,3);
        if(i<2)dot(c,fx(rmax),z,col,5);
        t(c,lab,fx(1.06),z-17,21,col,120,'left');
      });
      line(c,fx(1),Z0-20,fx(1),Z0+sz+10,d,2);t(c,'R',fx(1),Z0+sz+30,22,d,30);
      row(0,'E = K + U',w,30);row(1,tr('E < 0：被束縛，會折返','E < 0: bound, turns back'),y,22);
      row(2,tr('E = 0：剛好到無窮遠','E = 0: just reaches infinity'),b,22);
      row(3,'½ m v² = G M m / R',w,24);row(4,'v₂ = 11.2 km/s',b,28);row(5,'v₂ = √2 × 7.9',g,26);
      return;
    }
    const names=[tr('月球','Moon'),tr('火星','Mars'),tr('地球','Earth'),tr('木星','Jupiter')],vals=[2.38,5.03,11.19,59.5],cols=[d,o,b,y];
    const z0=404,s=5.0;
    line(c,50,z0,560,z0,d,2);
    vals.forEach((v,i)=>{
      const x=70+i*125,h=v*s*Math.min(1,phase(p,i*.1,.5+i*.12));
      c.fillStyle=rgba(cols[i],.45);c.fillRect(x,z0-h,84,h);c.strokeStyle=cols[i];c.lineWidth=3;c.strokeRect(x,z0-h,84,h);
      t(c,names[i],x+42,z0+24,24,cols[i],100);t(c,num(v,v<10?2:1),x+42,z0-h-16,24,w,80);
    });
    t(c,'km/s',535,z0-14,22,d,60);
    row(0,'v₂ = √( 2GM / R )',y,28);row(1,tr('月球 2.38 km/s','Moon 2.38 km/s'),d,25);row(2,tr('火星 5.03 km/s','Mars 5.03 km/s'),o,25);
    row(3,tr('地球 11.19 km/s','Earth 11.19 km/s'),b,25);row(4,tr('木星 59.5 km/s','Jupiter 59.5 km/s'),y,25);row(5,tr('逃得愈難，愈留得住大氣','Harder to escape, better at holding air'),d,21);
  });
})();
