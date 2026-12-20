(()=>{
  'use strict';
  const {w,d,b,y,o,g,rgba,num,phase,clamp,fitText:t,line,vec,dot,board,mount,ground,cart,ball}=P08;
  function spring(c,x0,x1,z,amp,col=y){
    c.save();c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.moveTo(x0,z);
    const N=8;for(let i=1;i<=N;i++){const x=x0+(x1-x0)*i/(N+1);c.lineTo(x,z+(i%2?-amp:amp))}
    c.lineTo(x1,z);c.stroke();c.restore();
  }
  mount('conserve',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('彈簧推開兩車：動量各自改變，總和不變','A spring pushes carts apart: total momentum stays'),tr('什麼情況下，總動量才守恆？','When is total momentum conserved?'),tr('黏在一起的碰撞','A perfectly sticky collision'),tr('二維碎裂：x、y 分量各自守恆','Two dimensions: x and y are separate')][n-1],
      ['pA + pB = 0 → 0 = (2)(vA) + (1)(vB)','ΣF外 = 0　⇒　p總 = 定值','m1 v1 + m2 v2 = (m1 + m2) v','Σpx 守恆　Σpy 守恆'][n-1]);
    if(n===1){
      const z=330,T=1.5,rel=clamp((q-.35)/.65),tm=rel*T;
      ground(c,z);
      const xa=215-2*18*tm,xb=355+4*18*tm;
      if(q<.35)spring(c,263,315,z-38,12);else if(rel<.1)spring(c,xa+48,xb-40,z-38,Math.max(3,12-90*rel),y);
      cart(c,xa,z,96,56,'A  2 kg',b);cart(c,xb,z,80,56,'B  1 kg',o);
      if(q<.35){
        vec(c,xa+8,z-118,xa-58,z-118,b,6);vec(c,xb-8,z-118,xb+58,z-118,o,6);
        t(c,'F',xa-24,z-142,26,b,60);t(c,"F′",xb+24,z-142,26,o,60);
      }else{
        vec(c,xa,z-118,xa-50*rel,z-118,b,5);vec(c,xb,z-118,xb+100*rel,z-118,o,5);
        vec(c,xa,z+46,xa-40*rel,z+46,b,7);vec(c,xb,z+46,xb+40*rel,z+46,o,7);
        if(rel>.8){t(c,'pA = −4',xa-26,z+78,23,b,110);t(c,'pB = +4',xb+22,z+78,23,o,110)}
      }
      row(0,tr('A 2 kg　B 1 kg','A 2 kg, B 1 kg'),w);row(1,tr('釋放前 p總 = 0','Before: total p = 0'),w);
      row(2,tr('彈簧力成對  F = F′','Spring forces: F = F′'),y,25);row(3,'ΔpA = −ΔpB',y);
      row(4,tr('pA + pB = 0','pA + pB = 0'),g);row(5,'vA = −2，vB = +4 m/s',g);
      return;
    }
    if(n===2){
      const z=300;
      ground(c,z);
      c.save();c.setLineDash([9,7]);c.strokeStyle=g;c.lineWidth=3;W5.rr(c,120,104,310,222,16);c.stroke();c.restore();
      t(c,tr('系統','System'),180,128,24,g,80);
      spring(c,245,305,z-38,10);cart(c,200,z,90,56,'A',b);cart(c,350,z,90,56,'B',o);
      for(const x of [200,350]){vec(c,x-14,z-76,x-14,z-130,g,3);vec(c,x+14,z-130,x+14,z-76,g,3)}
      t(c,'N',186,z-146,22,g,40);t(c,'W',214,z-146,22,g,40);
      const ext=q>.5?clamp((q-.5)/.4):0;
      if(q<.5){vec(c,262,z-94,244,z-94,y,4);vec(c,288,z-94,306,z-94,y,4);t(c,tr('內力成對','Internal pair'),275,z-118,22,y,130)}
      if(ext>0){vec(c,52,z-30,120+30*ext,z-30,o,8);t(c,tr('外力','External'),70,z-58,24,o,90)}
      line(c,80,380,80+280,380,rgba(d,.4),2);
      t(c,'p總',48,404,24,w,50);
      const pt=ext*120;
      line(c,80,404,80+pt,404,o,12);
      t(c,pt>1?'p總 增加':'p總 = 0',80+pt+16,404,24,pt>1?o:g,120,'left');
      row(0,tr('系統 = A + B','System = A + B'),g);row(1,tr('內力成對，互相抵消','Internal forces cancel'),y,25);
      row(2,tr('N 與 W 互相抵消','N and W cancel'),g);row(3,'ΣF外 = 0',y);
      row(4,tr('→ p總 不變','→ total p constant'),g);row(5,tr('ΣF外 ≠ 0 → J外 = Δp總','ΣF ≠ 0 → J = Δp total'),o,24);
      return;
    }
    if(n===3){
      const z=330,tt=3.2*q,tc=1.6,xs=118;
      const xa=tt<tc?xs+75*tt:238+50*(tt-tc),xb=tt<tc?330:xa+92;
      ground(c,z);
      cart(c,xa,z,100,56,'A  2 kg',b);cart(c,xb,z,84,56,'B  1 kg',o);
      if(tt<tc){vec(c,xa,z-112,xa+90,z-112,b,6);t(c,'+3 m/s',xa+46,z-136,24,b,100)}
      else{vec(c,xa+40,z-112,xa+40+60,z-112,g,6);t(c,'+2 m/s',xa+70,z-136,24,g,100)}
      t(c,tr('碰前','Before'),90,376,22,d,60);
      line(c,80,400,80+60,400,b,12);t(c,'pA = 6',230,400,24,b,100,'right');
      t(c,tr('碰後','After'),330,376,22,d,60);
      if(tt>=tc)line(c,330,400,330+60,400,g,12),t(c,'p = 6',470,400,24,g,100,'right');
      row(0,tr('A 2 kg，+3 m/s','A 2 kg, +3 m/s'),b);row(1,tr('B 1 kg，靜止','B 1 kg, at rest'),o);
      row(2,'pi = 6 + 0 = 6',w);row(3,'pf = (2 + 1) v',y);row(4,'v = 2 m/s',g);row(5,tr('動能 9 J → 6 J','K: 9 J → 6 J'),o);
      return;
    }
    const T=2.2*q,tb=1,sc=24;
    ground(c,440);
    let pieces;
    if(T<tb)pieces=[[110+3*sc*T,280,20,w,'2 kg']];
    else{const s=T-tb;pieces=[[110+3*sc*tb+3*sc*s,280-4*sc*s,14,b,'1 kg'],[110+3*sc*tb+3*sc*s,280+4*sc*s,14,o,'1 kg']]}
    if(T>=tb){
      {const bx=110+3*sc*tb,s=T-tb;line(c,bx,280,bx+3*sc*s,280-4*sc*s,rgba(b,.35),2,true);line(c,bx,280,bx+3*sc*s,280+4*sc*s,rgba(o,.35),2,true)}
    }
    for(const [x,z,r,col,l] of pieces)ball(c,x,z,r,col);
    if(T<tb)vec(c,pieces[0][0],246,pieces[0][0]+60,246,w,5);
    else{
      const [[x1,z1],[x2,z2]]=pieces;
      vec(c,x1,z1,x1+36,z1-48,b,5);vec(c,x2,z2,x2+36,z2+48,o,5);
      vec(c,60,400,60+3*20,400,d,3);vec(c,60,400,60,400-4*20,d,3);t(c,'x',140,404,22,d,40);t(c,'y',48,310,22,d,40);
    }
    row(0,'x:  6 = 3 + 3',y);row(1,'y:  0 = 4 + (−4)',y);row(2,tr('兩個分量各自守恆','Each component is conserved'),w,25);
    row(3,tr('碎片速率 5 m/s','Pieces move at 5 m/s'),g);row(4,tr('動能 9 J → 25 J','K: 9 J → 25 J'),o);row(5,tr('多的 16 J 來自內能','The extra 16 J is internal'),o,24);
  });
})();
