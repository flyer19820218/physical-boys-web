W5.register('sonar',{
  canvas:'cvs-sonar',steps:[5,3,3,6],
  draw(c,s){
    const {COL:C,label,pill,arrow}=W5;
    if(s.n===4){
      const {poly,line}=EchoScene;
      const surf=x=>5*Math.sin((x-480)/38)*Math.cos(2*s.u);
      const sky=c.createLinearGradient(0,0,0,175);
      sky.addColorStop(0,'#133043');sky.addColorStop(1,'#537c85');
      c.fillStyle=sky;c.fillRect(0,6,960,188);
      W5.glow(c,820,88,76,C.yellow,.4);W5.ball(c,820,88,24,C.yellow);
      // Fishing vessel and keel-mounted transducer
      c.save();c.translate(480,173);
      line(c,3,-124,3,-42,C.white,4);line(c,-10,-106,17,-106,C.white,3);
      poly(c,[[-70,-42],[-64,-88],[19,-88],[35,-42]],C.white);
      c.fillStyle='#274454';
      for(let i=0;i<3;i++)c.fillRect(-55+26*i,-79,19,22);
      poly(c,[[-139,-44],[149,-44],[96,19],[-94,19]],'#b44e35');
      line(c,-140,-44,149,-44,C.white,7);c.restore();
      WV.sea(c,{y0:173,surf});
      poly(c,[[0,456],[122,433],[273,457],[370,444],[621,444],[778,409],[960,429],[960,540],[0,540]],'#977453');
      poly(c,[[0,491],[171,466],[420,485],[766,451],[960,481],[960,540],[0,540]],'#664e3c');
      for(let i=0;i<6;i++){
        const x=130+72*(i%3)+24*Math.sin(s.u),y=300+43*(i%2)+6*Math.sin(s.u*2+i);
        c.fillStyle='#9ed7d9';c.beginPath();c.ellipse(x,y,24,10,0,0,W5.TAU);c.fill();
        poly(c,[[x-18,y],[x-36,y-11],[x-36,y+11]],'#77bbbf');
        c.fillStyle=C.deep;c.beginPath();c.arc(x+12,y-2,3,0,W5.TAU);c.fill();
      }
      const p=W5.clamp01((s.p-.07)/.82),back=p>=.5;
      const col=back?C.teal:C.yellow;
      c.save();c.translate(674,191);c.rotate(Math.PI/2);
      EchoScene.pulse(c,0,194,253,506*p);c.restore();
      W5.ball(c,480,191,9,col);
      label(c,tr('漁船聲納','Sonar'),158,79,C.white,30);
      label(c,tr('海底','Seabed'),720,469,C.white,25);
      pill(c,back?tr('接收回聲','Receive echo'):tr('發射聲波','Send pulse'),752,278,col,24);
      arrow(c,610,back?387:235,610,back?235:387,col,4);
      return;
    }
    label(c,tr('人耳可聽範圍','Human hearing'),315,53,C.teal,26);
    label(c,tr('超聲波','Ultrasound'),740,53,C.yellow,26);
    // Categorical frequency bands, not a linear scale.
    c.fillStyle=C.teal; c.fillRect(90,88,450,13);
    c.fillStyle=C.yellow; c.fillRect(540,88,318,13);
    arrow(c,850,94,890,94,C.yellow,6,21);
    label(c,'20 Hz',90,133,C.white,23);
    label(c,'20,000 Hz',540,133,C.white,23);
    label(c,tr('頻率升高','Higher frequency'),800,133,C.dim,22);
    if(s.n===1){
      const x=90+760*s.p;
      W5.ball(c,x,94,12,C.white);
      const high=x>540, color=high?C.yellow:C.teal;
      c.lineWidth=4; c.strokeStyle=color; c.beginPath();
      for(let j=0;j<=780;j++) c.lineTo(90+j,300-WV.wave(j,0,{A:55,lambda:W5.TAU/(0.018+0.13*s.p),T:1,x0:390}));
      c.stroke();
      pill(c,high?tr('高於人耳聽覺上限','Above the human hearing limit'):tr('人耳聽得見','Within human hearing'),480,453,color,26);
      return;
    }
    EchoScene.box(c,22,164,916,265,'#152b3c');
    // Side view of the pulse between a bat and a fixed rock face.
    c.fillStyle='#496459';
    c.beginPath(); c.moveTo(820,187); c.lineTo(894,167); c.lineTo(877,284);
    c.lineTo(910,390); c.lineTo(820,419); c.closePath(); c.fill();
    c.strokeStyle=C.dim; c.lineWidth=4; c.beginPath(); c.moveTo(820,187); c.lineTo(820,419); c.stroke();
    c.save(); c.translate(146,298); c.fillStyle='#9f91d8'; c.strokeStyle='#dacfff'; c.lineWidth=3;
    for(const sign of [-1,1]){
      c.save(); c.scale(sign,1); c.rotate(.23*Math.sin(2*W5.TAU*s.u)); c.beginPath(); c.moveTo(0,-6);
      c.quadraticCurveTo(44,-69,105,-49); c.quadraticCurveTo(70,-39,73,-4);
      c.quadraticCurveTo(45,-15,43,18); c.quadraticCurveTo(27,7,0,39);
      c.closePath(); c.fill(); c.stroke(); c.restore();
    }
    c.beginPath(); c.moveTo(-21,-43); c.lineTo(-6,-27); c.lineTo(6,-27); c.lineTo(21,-43);
    c.quadraticCurveTo(26,26,0,38); c.quadraticCurveTo(-26,26,-21,-43); c.fill(); c.stroke();
    c.fillStyle=C.deep;
    for(const x of [-8,8]){c.beginPath(); c.arc(x,-13,4,0,Math.PI*2); c.fill();}
    c.restore();
    label(c,tr('蝙蝠','Bat'),146,394,C.white,24);
    const back=s.n===3, col=back?C.teal:C.yellow;
    c.save();c.beginPath();c.rect(24,166,910,259);c.clip();
    EchoScene.pulse(c,255,298,820,565*(s.n-2+s.p));
    c.restore();
    arrow(c,back?690:390,203,back?390:690,203,col);
    pill(c,back?tr('接收回聲，判斷距離','Receive the echo to judge distance'):tr('發出超聲波','Emit ultrasound'),480,477,col,26);
  }
});
