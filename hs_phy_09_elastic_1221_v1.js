(()=>{
  'use strict';
  const {w,d,b,y,o,g,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,cart,ball,collide,velTag}=P09;
  const wd=m=>60+12*m,SC=18,TT=3.9;
  function onedim(c,m1,m2,u1,u2,x0a,x0b,q,z=330){
    const wa=wd(m1),wb=wd(m2),r=collide(m1,m2,u1,u2,1,TT*q,x0a,x0b,(wa+wb)/2,SC);
    ground(c,z);
    cart(c,r.xa,z,wa,52,m1+' kg',b);cart(c,r.xb,z,wb,52,m2+' kg',o);
    const near=Math.abs(r.xa-r.xb)<150;velTag(c,r.xa,z-100,r.va,b,10);velTag(c,r.xb,z-100,r.vb,o,10,near?30:0);
    return r;
  }
  mount('elastic',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('質量相同的彈性碰撞：速度互換','Equal masses, elastic: velocities swap'),tr('重的撞輕的：兩個都往前','Heavy hits light: both move forward'),tr('輕的撞重的：輕的反彈','Light hits heavy: the light one rebounds'),tr('兩個都在動：相對速度反向','Both moving: relative velocity reverses'),tr('★ 二維擦撞：等質量碰撞後夾 90°','★ Glancing hit: equal masses leave at 90°')][n-1],
      ['m1 = m2　⇒　v1′ = u2，v2′ = u1','v1′ = (m1−m2)u1/(m1+m2)　v2′ = 2m1u1/(m1+m2)','m1 < m2　⇒　v1′ 與 u1 反向','u1 − u2 = −(v1′ − v2′)','m1 = m2，u2 = 0　⇒　v1′ ⊥ v2′'][n-1]);
    if(n===1){
      onedim(c,2,2,4,0,110,350,q);
      row(0,tr('A 2 kg，+4 m/s','A 2 kg, +4 m/s'),b);row(1,tr('B 2 kg，靜止','B 2 kg, at rest'),o);row(2,tr('碰前 K = 16 J','Before: K = 16 J'),w);
      row(3,tr('碰後 vA′ = 0','After: vA′ = 0'),b);row(4,tr('碰後 vB′ = +4','After: vB′ = +4'),o);row(5,tr('碰後 K = 16 J','After: K = 16 J'),g);
      return;
    }
    if(n===2){
      onedim(c,3,1,4,0,110,370,q);
      row(0,tr('A 3 kg，+4 m/s','A 3 kg, +4 m/s'),b);row(1,tr('B 1 kg，靜止','B 1 kg, at rest'),o);row(2,'vA′ = +2，vB′ = +6',y);
      row(3,'p：12 = 6 + 6',g);row(4,'K：24 = 6 + 18 J',g);row(5,tr('A 沒有停下','A keeps moving'),w);
      return;
    }
    if(n===3){
      onedim(c,1,3,4,0,150,400,q);
      row(0,tr('A 1 kg，+4 m/s','A 1 kg, +4 m/s'),b);row(1,tr('B 3 kg，靜止','B 3 kg, at rest'),o);row(2,'vA′ = −2，vB′ = +2',y);
      row(3,'p：4 = −2 + 6',g);row(4,'K：8 = 2 + 6 J',g);row(5,tr('A 被彈回','A bounces back'),w);
      return;
    }
    if(n===4){
      const r=onedim(c,1,2,5,-1,150,450,q);
      row(0,tr('A 1 kg，+5 m/s','A 1 kg, +5 m/s'),b);row(1,tr('B 2 kg，−1 m/s','B 2 kg, −1 m/s'),o);
      row(2,tr('接近速度 5 − (−1) = 6','Approach 5 − (−1) = 6'),y,25);row(3,tr('分離速度 3 − (−3) = 6','Separation 3 − (−3) = 6'),y,25);
      row(4,'vA′ = −3，vB′ = +3',g);row(5,'K：13.5 = 4.5 + 9 J',g);
      const bl=84;line(c,40,404,40+bl,404,y,10);line(c,40+bl+36,404,40+2*bl+36,404,y,10);
      t(c,tr('接近 6','approach 6'),40+bl/2,432,21,y,110);t(c,tr('分離 6','separate 6'),40+bl*1.5+36,432,21,y,110);
      return;
    }
    /* n===5：二維擦撞 */
    const R=24,sc=16,zA=250,xB=330,zB=zA+38.4,xc=xB-28.8,x0=110,tc=(xc-x0)/(5*sc),tt=TT*q;
    let xa,za,xb,zb;
    if(tt<tc){xa=x0+5*sc*tt;za=zA;xb=xB;zb=zB}
    else{const s=tt-tc;xa=xc+.8*4*sc*s;za=zA-.6*4*sc*s;xb=xB+.6*3*sc*s;zb=zB+.8*3*sc*s}
    line(c,40,zA,570,zA,rgba(d,.28),1.5,true);
    ball(c,xa,za,R,b,'A');ball(c,xb,zb,R,o,'B');
    if(tt<tc){vec(c,xa+R+4,za,xa+R+84,za,b,6);t(c,'5 m/s',xa+R+44,za-26,23,b,100)}
    else{
      vec(c,xa+.8*(R+4),za-.6*(R+4),xa+.8*(R+4+54),za-.6*(R+4+54),b,6);t(c,'4 m/s',xa-6,za-60,23,b,90);
      vec(c,xb+.6*(R+4),zb+.8*(R+4),xb+.6*(R+4+40),zb+.8*(R+4+40),o,6);t(c,'3 m/s',xb-36,zb+54,23,o,90);
      const bx=xc+.8*0,by=zA;
      c.save();c.strokeStyle=rgba(y,.8);c.lineWidth=2.5;c.beginPath();c.arc(xc,zA,40,-37*Math.PI/180,53*Math.PI/180);c.stroke();c.restore();
      t(c,'90°',xc+70,zA+14,23,y,70);
    }
    row(0,tr('A、B 都是 2 kg','A and B are both 2 kg'),w);row(1,tr('vA′ = 4 m/s，朝上 37°','vA′ = 4 m/s at +37°'),b,25);row(2,tr('vB′ = 3 m/s，朝下 53°','vB′ = 3 m/s at −53°'),o,25);
    row(3,'x：5 = 3.2 + 1.8',g);row(4,'y：0 = 2.4 − 2.4',g);row(5,'K：25 = 16 + 9 J',g);
  },5);
})();
