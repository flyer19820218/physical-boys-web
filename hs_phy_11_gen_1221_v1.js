(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,globe,circ}=P11;
  const V1=7.905;
  /* 從 2R 靜止落到地表（GM = R = 1） */
  const FALL=(()=>{const out=[];let r=2,v=0,tt=0;const dt=.0004;for(let i=0;i<20000;i++){out.push({r,v:Math.abs(v)});if(r<=1)break;v+=-1/(r*r)*dt;r+=v*dt;tt+=dt}return out})();
  mount('gen',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('離地面愈高，m g h 愈不準','The higher you go, the worse m g h gets'),tr('把 1 kg 送上軌道：位能加動能','Lifting 1 kg to orbit costs ΔU plus K'),tr('從 2R 落下，到地表速率剛好 7.9 km/s','Falling from 2R arrives at 7.9 km/s'),tr('力是位能曲線斜率的負值','Force is minus the slope of U')][n-1],
      ['U = − G M m / r','E = ΔU + ½ m v²','½ m v² = G M m ( 1/R − 1/2R )','F = − dU / dr'][n-1]);
    if(n===1||n===4){
      const X0=100,Z0=400,fx=r=>X0+(r-1)*146,zU=U=>170-U*215;
      line(c,X0,zU(0),565,zU(0),rgba(d,.8),2,true);line(c,X0,zU(0)-60,X0,Z0,d,2);line(c,X0,Z0,565,Z0,d,2);
      t(c,'0',X0-18,zU(0),22,d,30);t(c,'−1',X0-24,zU(-1),22,d,40);t(c,'U',X0+16,zU(0)-66,22,d,30);
      [1,2,3,4].forEach(r=>{line(c,fx(r),Z0,fx(r),Z0+8,d,2);t(c,String(r),fx(r),Z0+22,22,d,40)});t(c,'r / R',540,Z0-14,22,d,80);
      c.save();c.beginPath();for(let r=1;r<=4.001;r+=.03){const X=fx(r),Z=zU(-1/r);r<1.01?c.moveTo(X,Z):c.lineTo(X,Z)}c.strokeStyle=o;c.lineWidth=4;c.stroke();c.restore();
      const r=1+3*q,U=-1/r,X=fx(r),Z=zU(U);
      if(n===1){
        c.save();c.beginPath();c.rect(X0,110,470,300);c.clip();line(c,fx(1),zU(-1),fx(2.6),zU(.6),y,3,true);c.restore();
        line(c,X,Z,X,zU(-1+(r-1)),rgba(w,.4),2,true);dot(c,X,Z,o,8);
        t(c,tr('m g h（切線）','m g h (tangent)'),400,126,21,y,200);
        row(0,'r = '+num(r,2)+' R　h = '+num(r-1,2)+' R',w,23);row(1,tr('精確 ΔU = ','Exact ΔU = ')+num(1-1/r,3)+' mgR',o,24);
        row(2,'m g h = '+num(r-1,3)+' mgR',y,25);row(3,tr('mgh ÷ 精確 = ','mgh ÷ exact = ')+num(r,2),g,26);
        row(4,tr('h = 0.1 R：高估 10%','h = 0.1 R: 10% too high'),d,24);row(5,tr('h = R：高估一倍','h = R: twice too high'),d,24);
        return;
      }
      const sl=1/(r*r),Lf=sl*150;
      line(c,X-60,Z-sl*60,X+60,Z+sl*60,rgba(y,.7),3,true);
      vec(c,X,Z,X-Lf*.8,Z,g,6);t(c,'F',X-Lf*.8-18,Z-18,24,g,40);
      dot(c,X,Z,o,8);
      row(0,'r = '+num(r,2)+' R',w,27);row(1,'U = '+num(U,3)+' GMm/R',o,25);
      row(2,tr('斜率 dU/dr = ','Slope dU/dr = ')+num(sl,3),y,24);row(3,tr('F = −斜率 = −','F = −slope = −')+num(sl,3)+' GMm/R²',g,23);
      row(4,tr('F 指向 U 變小的方向','F points toward lower U'),d,23);row(5,tr('負號：朝地心','Minus sign: toward the center'),d,23);
      return;
    }
    if(n===2){
      const z0=410,sc=3.8;
      line(c,50,z0,560,z0,d,2);
      const B=[[tr('近地軌道','LEO'),3.86,29.35,'3.9','29.4'],[tr('同步軌道','GEO'),53.0,4.73,'53.0','4.7']];
      B.forEach(([nm,dU,K,sd,sk],i)=>{
        const x=120+i*230,a=phase(p,i*.15,.5+i*.15);
        const h1=dU*sc*a,h2=K*sc*a;
        c.fillStyle=rgba(o,.5);c.fillRect(x,z0-h1,120,h1);c.strokeStyle=o;c.lineWidth=3;c.strokeRect(x,z0-h1,120,h1);
        c.fillStyle=rgba(y,.5);c.fillRect(x,z0-h1-h2,120,h2);c.strokeStyle=y;c.lineWidth=3;c.strokeRect(x,z0-h1-h2,120,h2);
        t(c,nm,x+60,z0+24,24,w,140);t(c,num(dU+K,1)+' MJ',x+60,z0-h1-h2-16,24,g,140);
      });
      t(c,tr('單位 MJ / kg','Unit: MJ / kg'),310,128,21,d,200);
      row(0,tr('ΔU = m g R (1 − R/r)','ΔU = m g R (1 − R/r)'),o,22);row(1,tr('K = G M m / 2r','K = G M m / 2r'),y,24);
      row(2,tr('近地：ΔU 3.9 + K 29.4','LEO: ΔU 3.9 + K 29.4'),w,22);row(3,tr('= 33.2 MJ / kg','= 33.2 MJ / kg'),g,25);
      row(4,tr('同步：ΔU 53.0 + K 4.7','GEO: ΔU 53.0 + K 4.7'),w,22);row(5,tr('= 57.7 MJ / kg','= 57.7 MJ / kg'),g,25);
      return;
    }
    {
      c.save();c.beginPath();c.rect(35,105,540,321);c.clip();
      globe(c,300,570,150,b);
      const f=FALL[Math.min(FALL.length-1,Math.floor(q*(FALL.length-1)))];
      const z=570-f.r*150;
      line(c,430,420,430,270,rgba(d,.5),2,true);
      circ(c,300,570,300,rgba(d,.4),1.5,true);
      c.restore();
      line(c,220,270,380,270,rgba(d,.3),2,true);t(c,tr('起點 r = 2R','start r = 2R'),480,270,21,d,150);
      dot(c,300,z,o,11);
      vec(c,300,z+16,300,z+16+34,g,5);
      row(0,'r = '+num(f.r,2)+' R',w,27);row(1,'v = '+num(f.v*V1,2)+' km/s',y,27);
      row(2,tr('K = ','K = ')+num(f.v*f.v/2,3)+' GMm/R',y,23);row(3,tr('U = ','U = ')+num(-1/f.r,3)+' GMm/R',o,23);
      row(4,'E = '+num(f.v*f.v/2-1/f.r,3)+' GMm/R',g,25);row(5,tr('到地表 v = √(GM/R)','At the surface v = √(GM/R)'),d,23);
    }
  });
})();
