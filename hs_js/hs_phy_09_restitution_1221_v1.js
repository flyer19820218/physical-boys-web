(()=>{
  'use strict';
  const {w,d,b,y,o,g,rgba,num,phase,clamp,fitText:t,line,vec,dot,board,mount,ground,cart,ball,collide,velTag}=P09;
  const G=9.8,H=1.6,E=.5,V0=Math.sqrt(2*G*H),T0=V0/G;     /* 5.6 m/s，0.571 s */
  /* 高度（m）隨時間；e = .5 */
  function hgt(tau,e=E,h0=H){
    const v0=Math.sqrt(2*G*h0),t0=v0/G;
    if(tau<t0)return h0*(1-(tau/t0)**2);
    let s=tau-t0,v=v0;
    for(let i=0;i<40;i++){v*=e;const T=2*v/G;if(s<T)return v*s-.5*G*s*s;s-=T}
    return 0;
  }
  mount('restitution',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('掉落彈跳：e 是速率的比','A drop and bounce: e is a speed ratio'),tr('兩車碰撞：分離速度是接近的 e 倍','Two carts: separation is e times approach'),tr('同一次碰撞，e 不同，結果不同','One collision, three values of e'),tr('連續彈跳：高度每次乘 e²','Repeated bounces: height × e² each time')][n-1],
      ['e = 分離速率 ÷ 接近速率　　h′ = e² h','e = (v2′ − v1′) ÷ (u1 − u2)　　p 守恆','e = 1 彈性　0 < e < 1 一般　e = 0 完全非彈性','hn = e^(2n) h　　速率每次 × e'][n-1]);
    if(n===1){
      const zg=410,r=18,S=150,tau=1.143*q,hh=hgt(tau);
      ground(c,zg,35,575);
      line(c,80,zg-r*2-H*S+r,500,zg-r*2-H*S+r,rgba(d,.5),2,true);t(c,'h = 1.6 m',534,zg-2*r-H*S+r-2,22,w,90);
      line(c,80,zg-r*2-.4*S+r,500,zg-r*2-.4*S+r,rgba(d,.5),2,true);t(c,"h′ = 0.4 m",534,zg-2*r-.4*S+r-2,22,y,100);
      ball(c,230,zg-r-hh*S,r,b);
      if(tau<T0){vec(c,330,200,330,276,w,6);t(c,'5.6 m/s',390,238,23,w,90)}
      else{vec(c,330,276,330,200,y,6);t(c,'2.8 m/s',390,238,23,y,90)}
      row(0,tr('落下高度 h = 1.6 m','Drop height h = 1.6 m'),w);row(1,tr('撞地速率 5.6 m/s','Impact speed 5.6 m/s'),w);row(2,tr('彈起速率 2.8 m/s','Rebound speed 2.8 m/s'),y);
      row(3,'e = 2.8 ÷ 5.6 = 0.5',g);row(4,tr('彈起高度 0.4 m','Rebound height 0.4 m'),y);row(5,"h′ = e² h = 0.25 h",g);
      return;
    }
    if(n===2){
      const wa=84,r=collide(2,2,6,0,.5,3.2*q,100,350,wa,18);
      ground(c,330);
      cart(c,r.xa,330,wa,52,'A 2 kg',b);cart(c,r.xb,330,wa,52,'B 2 kg',o);
      velTag(c,r.xa,220,r.va,b,8);velTag(c,r.xb,220,r.vb,o,8,Math.abs(r.xa-r.xb)<150?30:0);
      row(0,tr('A 2 kg，+6 m/s','A 2 kg, +6 m/s'),b);row(1,tr('B 2 kg，靜止','B 2 kg, at rest'),o);row(2,'e = 0.5',y);
      row(3,'vA′ = 1.5，vB′ = 4.5',g);row(4,tr('分離 3 = 0.5 × 接近 6','Separate 3 = 0.5 × approach 6'),g,25);row(5,tr('K：36 → 22.5 J','K: 36 → 22.5 J'),o);
      return;
    }
    if(n===3){
      const lanes=[[1,185,g,0,6],[.5,290,y,1.5,4.5],[0,395,o,3,3]];
      for(const [e,z,col,va,vb] of lanes){
        const r=collide(2,2,6,0,e,3.2*q,100,310,66,14);
        ground(c,z,35,575);
        cart(c,r.xa,z,66,38,'',b);cart(c,r.xb,z,66,38,'',o);
        t(c,'e = '+e,76,z-66,24,col,90,'left');
        t(c,num(r.va,r.va%1?1:0)+'  |  '+num(r.vb,r.vb%1?1:0)+' m/s',470,z-66,22,col,180);
      }
      row(0,tr('e = 1：0，6 m/s','e = 1: 0, 6 m/s'),g);row(1,tr('e = 0.5：1.5，4.5','e = 0.5: 1.5, 4.5'),y);row(2,tr('e = 0：3，3 m/s','e = 0: 3, 3 m/s'),o);
      row(3,'K = 36 J',g);row(4,'K = 22.5 J',y);row(5,'K = 18 J',o);
      return;
    }
    const zg=410,r=14,S=150,tau=1.714*q,X=tt=>160+380*(tt/1.714);
    ground(c,zg,35,575);
    c.save();c.strokeStyle=rgba(b,.5);c.lineWidth=2;c.beginPath();
    for(let i=0;i<=240;i++){const tt=1.714*q*i/240,x=X(tt),z=zg-r-hgt(tt)*S;i?c.lineTo(x,z):c.moveTo(x,z)}
    c.stroke();c.restore();
    ball(c,X(tau),zg-r-hgt(tau)*S,r,b);
    for(const [h,l,col] of [[1.6,'1.6 m',w],[.4,'0.4 m',y],[.1,'0.1 m',o],[.025,'0.025 m',g]]){
      line(c,112,zg-r-h*S,142,zg-r-h*S,col,2);
      if(h>.05)t(c,l,106,zg-r-h*S,21,col,70,'right');
    }
    row(0,tr('第 1 次彈起 0.4 m','1st rebound 0.4 m'),y);row(1,tr('第 2 次彈起 0.1 m','2nd rebound 0.1 m'),o);row(2,tr('第 3 次彈起 0.025 m','3rd rebound 0.025 m'),g,25);
    row(3,tr('高度每次 × 0.25','Height × 0.25 each time'),w);row(4,tr('速率每次 × 0.5','Speed × 0.5 each time'),w);row(5,tr('間隔每次 × 0.5','Interval × 0.5 each time'),w);
  });
})();
