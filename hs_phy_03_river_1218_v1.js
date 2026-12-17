(() => {
  'use strict';
  const {w,d,b,o,g,y,phase,num,rgba,fitText,line,vec,dot,board,mount}=P03;
  mount('river',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[
      tr('船對水 ＋ 水對岸 ＝ 船對岸','Boat through water + current = ground velocity'),
      tr('船頭直指對岸，船身向下游漂','Aim straight across and drift downstream'),
      tr('往上游偏轉，抵消水流','Turn upstream to cancel the current'),
      tr('同時出發，哪一艘先到？','Start both boats at the same instant')
    ][n-1],[
      'v = (0, 5) + (3, 0) = (3, 5) m/s',
      'T = 60 / 5 = 12 s      Δx = 3 × 12 = 36 m',
      'sin α = 3 / 5      v = (−3, 4) + (3, 0) = (0, 4) m/s',
      'T₁ = 12 s      T₂ = 15 s      ΔT = 3 s'
    ][n-1]);
    if(n===1||n===3){
      const a=n===1?0:Math.asin(.6)*q,vx=-5*Math.sin(a),vy=5*Math.cos(a);
      const x=265,z=399,k=50,X=x+k*vx,Z=z-k*vy;
      for(let i=-4;i<=5;i++)line(c,x+k*i,z,x+k*i,108,rgba(d,.16),1);
      for(let j=1;j<=5;j++)line(c,50,z-k*j,527,z-k*j,rgba(d,.16),1);
      vec(c,41,z,539,z,d,2);vec(c,x,423,x,96,d,2);
      fitText(c,'+y',230,102,23,d);fitText(c,'+x',532,427,23,d);
      const f=n===1?phase(p,0,.33):1,h=n===1?phase(p,.28,.58):1,r=n===1?phase(p,.53,.84):1;
      vec(c,x,z,x+k*vx*f,z-k*vy*f,b,6);
      vec(c,X,Z,X+3*k*h,Z,o,6);
      vec(c,x,z,x+(vx+3)*k*r,z-k*vy*r,y,5);dot(c,x,z,w,5);
      if(n===3 && a>.05){
        c.beginPath();c.arc(x,z,80,-Math.PI/2-a,-Math.PI/2);c.strokeStyle=w;c.lineWidth=2;c.stroke();
        if(a>.45)fitText(c,'α',x-32,z-108,24,w);
      }
      row(0,tr('船對水','Boat / water'),b,23);
      row(1,'('+num(vx,1)+', '+num(vy,1)+') m/s',b);
      row(2,tr('水對岸','Water / shore'),o,23);row(3,'(3, 0) m/s',o);
      row(4,tr('船對岸','Boat / shore'),y,23);
      row(5,'('+num(vx+3,1)+', '+num(vy,1)+') m/s',y);
      return;
    }
    const t=(n===2?12:15)*q,x=182,z=411,k=4.7;
    c.fillStyle=rgba(b,.08);c.fillRect(28,129,524,282);
    for(const h of [129,411])line(c,28,h,552,h,d,4);
    for(const h of [184,265,346])vec(c,435,h,510,h,o,3);
    line(c,x,z,x,129,rgba(d,.6),2,true);
    line(c,x,129,x,94,w,2);
    c.fillStyle=g;c.beginPath();c.moveTo(x,94);c.lineTo(x+32,104);c.lineTo(x,114);c.fill();
    fitText(c,'60 m',87,268,24,w);fitText(c,'3 m/s',475,224,23,o);
    function boat(vx,vy,end,col,angle){
      const u=Math.min(t,end),X=x+vx*u*k,Z=z-vy*u*k;
      line(c,x,z,X,Z,col,4);
      c.save();c.translate(X,Z);c.rotate(angle);
      c.beginPath();c.moveTo(0,-19);c.quadraticCurveTo(14,-10,9,16);c.lineTo(-9,16);
      c.quadraticCurveTo(-14,-10,0,-19);c.fillStyle=col;c.fill();
      c.fillStyle=COL_HULL;c.fillRect(-5,-3,10,12);c.restore();
    }
    const COL_HULL='#17332a';
    boat(3,5,12,y,0);
    if(n===4)boat(0,4,15,g,-Math.asin(.6));
    row(0,'t = '+num(t,1)+' s');
    row(1,'α = 0°',y);row(2,'x = '+num(3*Math.min(t,12),1)+' m',y);
    row(3,'y = '+num(5*Math.min(t,12),1)+' m',y);
    if(n===4){
      row(4,'α ≈ 36.87°',g);
      row(5,'y = '+num(4*t,1)+' m',g);
    }else row(5,'vᵧ = 5 m/s',b);
  });
})();
