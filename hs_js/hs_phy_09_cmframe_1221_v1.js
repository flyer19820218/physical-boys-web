(()=>{
  'use strict';
  const {w,d,b,y,o,g,rgba,num,phase,clamp,fitText:t,line,vec,dot,board,mount,ground,cart,collide,velTag}=P09;
  const WA=84,WB=72,SC=14;
  mount('cmframe',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('實驗室看：質心一直等速前進','Lab frame: the CM moves at constant velocity'),tr('換到質心上看：總動量為零','CM frame: total momentum is zero'),tr('彈性碰撞：速率不變，方向反向','Elastic: speeds unchanged, directions reversed'),tr('損失的動能只來自相對運動','Lost energy comes only from relative motion')][n-1],
      ['vcm = (m1u1 + m2u2) ÷ (m1 + m2)','p′總 = m1(u1 − vcm) + m2(u2 − vcm) = 0','碰後速度 = 質心系反向後，再加回 vcm','ΔK = ½ μ v相對² (1 − e²)　μ = m1m2 ÷ (m1+m2)'][n-1]);
    const R=collide(2,1,6,0,1,3.0*q,90,300,(WA+WB)/2,SC),xcm=(2*R.xa+R.xb)/3;
    if(n===1){
      ground(c,330);
      cart(c,R.xa,330,WA,52,'A 2 kg',b);cart(c,R.xb,330,WB,52,'B 1 kg',o);
      velTag(c,R.xa,230,R.va,b,8);velTag(c,R.xb,230,R.vb,o,8,Math.abs(R.xa-R.xb)<150?30:0);
      line(c,xcm,150,xcm,340,rgba(y,.8),2.5,true);dot(c,xcm,150,y,8);t(c,tr('質心 4 m/s','CM 4 m/s'),xcm,124,22,y,120);
      row(0,tr('A 2 kg，+6 m/s','A 2 kg, +6 m/s'),b);row(1,tr('B 1 kg，靜止','B 1 kg, at rest'),o);row(2,'vcm = 12 ÷ 3 = 4 m/s',y,25);
      row(3,'vA′ = 2，vB′ = 8',g);row(4,tr('K總 = 36 J 不變','Total K = 36 J, unchanged'),g,25);row(5,tr('質心不受碰撞影響','CM ignores the collision'),w,25);
      return;
    }
    if(n===2){
      const X0=300,xa=X0+R.xa-xcm,xb=X0+R.xb-xcm,va=R.va-4,vb=R.vb-4;
      ground(c,330);
      cart(c,xa,330,WA,52,'A 2 kg',b);cart(c,xb,330,WB,52,'B 1 kg',o);
      velTag(c,xa,230,va,b,10);velTag(c,xb,230,vb,o,10,Math.abs(xa-xb)<150?30:0);
      line(c,X0,150,X0,340,rgba(y,.8),2.5,true);dot(c,X0,150,y,8);t(c,tr('質心不動','CM at rest'),X0,124,22,y,120);
      /* 動量箭頭：大小相等、方向相反 */
      const pa=2*va,pb=1*vb;
      vec(c,xa,396,xa+pa*9,396,b,7);vec(c,xb,396,xb+pb*9,396,o,7);
      t(c,'pA = '+num(pa,0).replace('-','−'),xa+pa*4.5,426,22,b,100);t(c,'pB = '+num(pb,0).replace('-','−'),xb+pb*4.5,426,22,o,100);
      row(0,tr('以質心為參考：減 4 m/s','Subtract 4 m/s'),w,25);row(1,tr('A：6 − 4 = +2 m/s','A: 6 − 4 = +2 m/s'),b);row(2,tr('B：0 − 4 = −4 m/s','B: 0 − 4 = −4 m/s'),o);
      row(3,tr('pA = +4，pB = −4','pA = +4, pB = −4'),y);row(4,tr('p′總 = 0','p′ total = 0'),g);row(5,tr('K相對 = 4 + 8 = 12 J','K rel = 4 + 8 = 12 J'),g,25);
      return;
    }
    if(n===3){
      const k=clamp(q*2),k2=clamp(q*2-1);
      t(c,tr('碰前（質心系）','Before (CM frame)'),300,112,23,d,260);
      ground(c,235,35,575);cart(c,170,235,WA,48,'A',b);cart(c,430,235,WB,48,'B',o);
      vec(c,170,160,170+24*k,160,b,6);vec(c,430,160,430-48*k,160,o,6);
      t(c,'+2',170+12*k,136,22,b,60);t(c,'−4',430-24*k,136,22,o,60);
      t(c,tr('碰後（質心系）','After (CM frame)'),300,276,23,d,260);
      ground(c,395,35,575);cart(c,210,395,WA,48,'A',b);cart(c,390,395,WB,48,'B',o);
      vec(c,210,322,210-24*k2,322,b,6);vec(c,390,322,390+48*k2,322,o,6);
      if(k2>.5){t(c,'−2',210-12,298,22,b,60);t(c,'+4',390+24,298,22,o,60)}
      row(0,tr('速率各自不變','Each speed unchanged'),w);row(1,tr('方向都反向','Both directions flip'),w);row(2,tr('K相對：12 → 12 J','K rel: 12 → 12 J'),g);
      row(3,tr('A：−2 + 4 = +2 m/s','A: −2 + 4 = +2 m/s'),b,25);row(4,tr('B：+4 + 4 = +8 m/s','B: +4 + 4 = +8 m/s'),o,25);row(5,tr('與公式結果相同','Matches the formula'),g);
      return;
    }
    /* n===4：e 與損失 */
    const S=24,x0=70,rows=[[1,12,0,g],[.5,3,9,y],[0,0,12,o]];
    t(c,tr('相對運動的動能 12 J 剩多少？','How much of the 12 J of relative K survives?'),310,128,24,d,500);
    rows.forEach(([e,keep,lost,col],i)=>{
      const z=190+i*86,u=phase(p,i*.1,.5+i*.1);
      t(c,'e = '+e,x0,z-30,24,col,100,'left');
      line(c,x0,z,x0+12*S,z,'#29453c',26);
      if(keep>0)line(c,x0,z,x0+keep*S*u,z,col,26);
      if(lost>0)line(c,x0+keep*S,z,x0+(keep+lost*u)*S,z,rgba(o,.9),26);
      if(u>.95){t(c,tr('剩 '+keep+' J','keep '+keep),x0+keep*S/2+(keep?0:34),z,22,'#0d201a',90);
        if(lost)t(c,tr('損失 '+lost,'lost '+lost),x0+(keep+lost/2)*S,z,22,'#0d201a',100)}
    });
    row(0,'μ = 2 × 1 ÷ 3 = 2/3 kg',w,25);row(1,tr('v相對 = 6 − 0 = 6 m/s','v rel = 6 m/s'),w);row(2,'K相對 = ½ μ v² = 12 J',y,25);
    row(3,tr('e = 1：損失 0','e = 1: lose 0'),g);row(4,tr('e = 0.5：損失 9 J','e = 0.5: lose 9 J'),y);row(5,tr('e = 0：損失 12 J','e = 0: lose 12 J'),o);
  });
})();
