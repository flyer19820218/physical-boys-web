(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,circ,globe,ball,sg}=P07;
  const TAU=2*Math.PI;
  mount('orbit',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('圓軌道：引力就是向心力','Circular orbit: gravity is the centripetal force'),tr('軌道愈高，速率愈小、週期愈長','Higher orbit: slower and longer period'),tr('太空站內的人為什麼漂浮？','Why do people float in a space station?'),tr('★ 升高軌道：動能減少，總能量增加','★ Raising an orbit: less K, more total E')][n-1],
      ['v = √( G M / r )',tr('T² ∝ r³　　v ∝ 1/√r','T² ∝ r³　　v ∝ 1/√r'),tr('自由落下 → 視重為零','Free fall → zero apparent weight'),'E = K + U = − G M m / 2r'][n-1]);
    if(n===1){
      const cx=215,cz=268,R=150;
      globe(c,cx,cz,56,b,'M');circ(c,cx,cz,R,rgba(d,.7),2,true);
      const th=-Math.PI/3+TAU*q*.9,x=cx+R*Math.cos(th),z=cz+R*Math.sin(th);
      ball(c,x,z,11,y);
      vec(c,x,z,x-Math.cos(th)*58,z-Math.sin(th)*58,o,5);vec(c,x,z,x-Math.sin(th)*66,z+Math.cos(th)*66,g,5);
      t(c,'F',x-Math.cos(th)*74,z-Math.sin(th)*74,26,o,40);t(c,'v',x-Math.sin(th)*82,z+Math.cos(th)*82,26,g,40);
      row(0,'G M m / r² = m v² / r',o,25);row(1,'v = √( G M / r )',y,28);
      row(2,tr('m 約掉：與衛星質量無關','m cancels: no mass dependence'),w,23);
      row(3,tr('ISS：r = 6791 km','ISS: r = 6791 km'),b,25);row(4,'v = 7.66 km/s',g,28);row(5,'T = 2πr / v = 92.8 min',g,25);
      return;
    }
    if(n===2){
      const cx=290,cz=268;
      globe(c,cx,cz,26,b);
      const O=[[28,15,y],[108,2,g],[172,1,o]];
      O.forEach(([r,rev,col])=>{circ(c,cx,cz,r,rgba(col,.55),2);const th=-Math.PI/2+TAU*rev*q;dot(c,cx+r*Math.cos(th),cz+r*Math.sin(th),col,8)});
      t(c,tr('半徑依比例（地球 = 26 px）','Radii to scale (Earth = 26 px)'),cx,426,21,d,520);
      row(0,tr('軌道　　v　　T','Orbit　　v　　T'),d,24);
      row(1,tr('近地 7.66 km/s 92.8 分','LEO 7.66 km/s 92.8 min'),y,22);
      row(2,tr('GPS 3.87 km/s 12.0 時','GPS 3.87 km/s 12.0 h'),g,22);
      row(3,tr('同步 3.07 km/s 23.9 時','GEO 3.07 km/s 23.9 h'),o,22);
      row(4,tr('愈遠愈慢','Farther is slower'),w,28);row(5,tr('一天繞幾圈：15.5、2、1','Revolutions per day: 15.5, 2, 1'),d,22);
      return;
    }
    if(n===3){
      const cx=300,cz=268,s=phase(p,0,.9);
      c.save();c.beginPath();c.arc(cx,700,360,0,TAU);c.clip();c.restore();
      c.fillStyle=rgba(b,.12);c.beginPath();c.moveTo(35,426);c.lineTo(575,426);c.lineTo(575,380);c.quadraticCurveTo(300,330,35,380);c.closePath();c.fill();
      c.strokeStyle=b;c.lineWidth=3;c.beginPath();c.moveTo(35,380);c.quadraticCurveTo(300,330,575,380);c.stroke();
      W5.rr(c,cx-150,cz-90,300,160,16);c.fillStyle=rgba(w,.06);c.fill();c.strokeStyle=w;c.lineWidth=3;c.stroke();
      const fl=Math.sin(s*TAU)*6;
      P07.person(c,cx-50,cz+60+fl,w,.8);ball(c,cx+70,cz-30-fl,14,o);
      vec(c,cx-30,cz-30,cx-30,cz+26,y,5);vec(c,cx+70,cz-4,cx+70,cz+50,y,5);
      t(c,"g′",cx-4,cz-6,24,y,40);t(c,tr('太空站','Station'),cx,cz-110,24,w,120);
      row(0,tr('引力沒有消失','Gravity has not vanished'),w,25);row(1,tr('g′ ≈ 8.6 m/s²（ISS）','g′ ≈ 8.6 m/s² (ISS)'),y,23);
      row(2,tr('人、站、球同樣下墜','Person, station and ball fall alike'),o,22);row(3,tr('互相不擠壓 → N = 0','No mutual pushing → N = 0'),g,22);
      row(4,tr('視重為零 ≠ 重力為零','Zero apparent weight ≠ zero gravity'),w,22);row(5,tr('每秒向地面落約 4.3 m','Falls about 4.3 m toward Earth each second'),d,22);
      return;
    }
    const r=1+q,K=.5/r,U=-1/r,E=-.5/r,z0=268,sc=150,xs=[130,250,370];
    line(c,60,z0,560,z0,d,2);
    [[K,b,'K'],[U,o,'U'],[E,y,'E']].forEach(([v,col,nm],i)=>{
      const h=v*sc;c.fillStyle=rgba(col,.45);c.fillRect(xs[i],h>=0?z0-h:z0,84,Math.abs(h));c.strokeStyle=col;c.lineWidth=3;c.strokeRect(xs[i],h>=0?z0-h:z0,84,Math.abs(h));
      t(c,nm,xs[i]+42,h>=0?z0+24:z0-18,26,col,60);
    });
    t(c,'0',46,z0,22,d,30);
    row(0,'r = '+num(r,2)+' r₀',w,28);row(1,'K = +GMm/2r = '+sg(K,2),b,24);row(2,'U = −GMm/r = '+num(U,2),o,24);
    row(3,'E = '+num(E,2),y,28);row(4,tr('單位：G M m / r₀','Unit: G M m / r₀'),d,23);row(5,tr('升高：K 降、E 升','Higher: K falls, E rises'),g,25);
  });
})();
