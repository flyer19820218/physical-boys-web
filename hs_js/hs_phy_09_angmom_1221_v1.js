(()=>{
  'use strict';
  const {w,d,b,y,o,g,rgba,num,phase,clamp,fitText:t,line,vec,dot,board,mount,arc}=P09;
  const PI=Math.PI;
  /* 轉盤：圓周 + 一根輻條，角度 a（逆時針為正） */
  function wheel(c,x,z,r,a,col){
    c.save();c.strokeStyle=col;c.lineWidth=5;c.beginPath();c.arc(x,z,r,0,2*PI);c.stroke();
    c.lineWidth=3;for(let i=0;i<3;i++){const A=-a+i*2*PI/3;c.beginPath();c.moveTo(x,z);c.lineTo(x+r*Math.cos(A),z+r*Math.sin(A));c.stroke()}c.restore();
    dot(c,x,z,col,7);
  }
  mount('angmom',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('圓周運動：L = m v r','Circular motion: L = m v r'),tr('L = Iω：離軸愈遠，I 愈大','L = Iω: farther from the axis, larger I'),tr('力矩改變角動量：τ = ΔL ÷ Δt','Torque changes L: τ = ΔL ÷ Δt'),tr('直線運動的質點也有角動量','A particle on a straight line has L too')][n-1],
      ['L = r p sinθ　　r ⊥ v 時 L = m v r','I = Σ m r²　　L = I ω','τ = dL/dt = I α　　τ Δt = ΔL','L = m v d　　d 是到直線的垂直距離'][n-1]);
    if(n===1){
      const X=230,Z=275,R=105,a=2*4*q;
      c.save();c.strokeStyle=rgba(d,.5);c.lineWidth=2;c.setLineDash([6,6]);c.beginPath();c.arc(X,Z,R,0,2*PI);c.stroke();c.restore();
      const px=X+R*Math.cos(-a),pz=Z+R*Math.sin(-a);
      line(c,X,Z,px,pz,w,3);
      vec(c,px,pz,px+60*Math.sin(-a),pz-60*Math.cos(-a),y,6);
      dot(c,px,pz,b,15);t(c,'2 kg',px,pz-30,21,b,70);
      dot(c,X,Z,w,6);
      c.save();c.strokeStyle=g;c.lineWidth=4;c.beginPath();c.arc(X+170,Z-120,22,0,2*PI);c.stroke();c.restore();dot(c,X+170,Z-120,g,6);t(c,'L',X+206,Z-120,26,g,40);
      t(c,'r = 1.5 m',X,Z+R+34,23,w,140);
      row(0,tr('m = 2 kg，r = 1.5 m','m = 2 kg, r = 1.5 m'),w);row(1,tr('v = 3 m/s，沿切線','v = 3 m/s along the tangent'),y,25);row(2,'p = m v = 6 kg·m/s',y);
      row(3,'L = r × p = 1.5 × 6',g);row(4,'L = 9 kg·m²/s',g);row(5,tr('逆時針轉 → L 朝外 ⊙','Counterclockwise → L out of page ⊙'),w,22);
      return;
    }
    if(n===2){
      const S=45,a=3*4*q;
      for(const [X,r,col,lab] of [[150,1,b,'r = 1 m'],[400,2,o,'r = 2 m']]){
        const R=r*S,Z=290;
        c.save();c.strokeStyle=rgba(d,.5);c.lineWidth=2;c.setLineDash([6,6]);c.beginPath();c.arc(X,Z,R,0,2*PI);c.stroke();c.restore();
        const px=X+R*Math.cos(-a),pz=Z+R*Math.sin(-a);
        line(c,X,Z,px,pz,w,3);dot(c,px,pz,col,12);dot(c,X,Z,w,5);
        vec(c,px,pz,px+r*42*Math.sin(-a),pz-r*42*Math.cos(-a),y,5);
        t(c,lab,X,Z+R+34,23,col,120);
      }
      t(c,'ω = 3 rad/s',275,128,24,w,160);
      row(0,tr('兩個 1 kg 的質點','Two 1 kg particles'),w);row(1,tr('同樣 ω = 3 rad/s','Same ω = 3 rad/s'),w);row(2,tr('v = ωr：3 與 6 m/s','v = ωr: 3 and 6 m/s'),y);
      row(3,'I = m r²：1 與 4',y);row(4,'L = Iω：3 與 12',g);row(5,tr('r 加倍，L 變 4 倍','Double r, L × 4'),g);
      return;
    }
    if(n===3){
      const tau=3*q,om=2*tau,ang=tau*tau,X=150,Z=270,R=80;
      wheel(c,X,Z,R,ang,b);
      arc(c,X,Z,R+26,-.6,-2.4,o,7);t(c,'τ = 6 N·m',X,Z+R+44,23,o,150);
      t(c,'ω = '+num(om,1)+' rad/s',X,Z-R-62,23,y,170);
      const ox=350,oz=385,gx=200/3,gy=240/18;
      line(c,ox,oz,ox+210,oz,d,2);line(c,ox,oz,ox,oz-250,d,2);
      t(c,'t (s)',ox+100,oz+48,21,d,70);t(c,'L',ox+16,oz-262,21,d,40);
      for(let i=1;i<=3;i++){line(c,ox+i*gx,oz,ox+i*gx,oz+6,d,2);t(c,String(i),ox+i*gx,oz+22,20,d,30)}
      for(const v of [6,12,18]){line(c,ox-6,oz-v*gy,ox,oz-v*gy,d,2);t(c,String(v),ox-12,oz-v*gy,20,d,40,'right')}
      line(c,ox,oz,ox+tau*gx,oz-6*tau*gy,g,6);dot(c,ox+tau*gx,oz-6*tau*gy,g,7);
      t(c,'L = '+num(6*tau,1),ox+tau*gx-12,oz-6*tau*gy-4,21,g,110,'right');
      row(0,tr('I = 3 kg·m²，τ = 6 N·m','I = 3 kg·m², τ = 6 N·m'),w,25);row(1,'α = τ ÷ I = 2 rad/s²',y,25);row(2,tr('3 s 後 ω = 6 rad/s','After 3 s, ω = 6 rad/s'),y);
      row(3,'L = Iω = 18 kg·m²/s',g,25);row(4,'τ Δt = 6 × 3 = 18',g);row(5,tr('斜率就是力矩 τ','The slope is the torque'),w);
      return;
    }
    const Ox=300,Oz=400,Zl=295,x=90+450*q,dd=105;
    line(c,60,Zl,555,Zl,rgba(d,.5),2,true);
    line(c,Ox,Zl,Ox,Oz,rgba(y,.8),2,true);t(c,'d = 1.5 m',Ox-12,(Zl+Oz)/2,22,y,110,'right');
    dot(c,Ox,Oz,w,8);t(c,'O',Ox-16,Oz+4,22,w,30);
    c.save();c.beginPath();c.moveTo(Ox,Oz);c.lineTo(90,Zl);c.lineTo(x,Zl);c.closePath();c.fillStyle=rgba(g,.16);c.fill();c.restore();
    line(c,Ox,Oz,x,Zl,w,3);dot(c,x,Zl,b,14);t(c,'2 kg',x,Zl-30,21,b,70);vec(c,x+18,Zl,x+78,Zl,y,6);t(c,'4 m/s',x+48,Zl+28,22,y,80);
    row(0,tr('m = 2 kg，v = 4 m/s','m = 2 kg, v = 4 m/s'),w);row(1,tr('到直線的距離 d = 1.5 m','Distance to the line d = 1.5 m'),y,24);row(2,'L = m v d = 12',g);
    row(3,tr('r 與 θ 都在變','Both r and θ change'),w);row(4,tr('r sinθ 永遠 = d','r sinθ is always d'),y);row(5,tr('L 沿途不變，掃面積 3 m²/s','L fixed; area rate 3 m²/s'),g,22);
  });
})();
