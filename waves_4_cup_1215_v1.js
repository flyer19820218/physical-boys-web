// Straight glasses, parallel projection. All lengths below are drawing units.
// Air markers sample the same central section in both glasses. Each row
// represents 28 units of air, so the 140 and 56 columns have 5 and 2 rows.
(() => {
  const {Y,B,G,O,M,W,L,scene,line,dot,text,trace,tau,clamp}=Sound4;
  const R=64, inner=59, H=188, tilt=.125, pitch=28, lengths=[140,56];
  function gradient(c,x,y,X,Z,stops){
    const g=c.createLinearGradient(x,y,X,Z);
    stops.forEach(([pos,col])=>g.addColorStop(pos,col));
    return g;
  }
  function ring(c,y,w,h,fill,edge,weight=1){
    c.beginPath();c.ellipse(0,y,w,h,0,0,tau);
    if(fill){c.fillStyle=fill;c.fill();}
    if(edge){c.lineWidth=weight;c.strokeStyle=edge;c.stroke();}
  }
  // The bottom is fixed. The rim flexes in two perpendicular directions
  // with opposite signs (first oval mode). Exaggerated to make it visible.
  function vessel(c,top,bottom,r0,r1,depth,fill,edge){
    c.beginPath();c.ellipse(0,top,r0,depth,0,0,Math.PI,true);
    c.lineTo(-r1,bottom);c.ellipse(0,bottom,r1,tilt*r1,0,Math.PI,tau,true);
    c.closePath();c.fillStyle=fill;c.fill();
    if(edge){c.strokeStyle=edge;c.lineWidth=2;c.stroke();}
  }
  function air(c,len,phase,drive,t){
    // Displacement node at the water. Keep markers at equilibrium spacing
    // across both glasses, with only small oscillations around those sites.
    const first=pitch/2+1; // Project the sample plane just in front of the axis.
    for(let y=first;y<len;y+=pitch){
      const dy=drive*1.9*Math.sin(phase)*Math.cos(Math.PI*y/(2*len));
      for(let j=-3;j<=3;j++)dot(c,j*15,y+dy,3.2,Y);
    }
    c.save();
    c.setLineDash([18,13]);c.lineDashOffset=-t*310;
    for(let j=-1;j<=1;j++){
      c.beginPath();c.moveTo(-194,-10+j*7);
      c.bezierCurveTo(-116,-10+j*7,-57,-6+j*7,46,-7+j*7);
      c.strokeStyle=B;c.lineWidth=2.7;c.stroke();
    }
    c.restore();
    line(c,45,-13,56,-7,B,3);line(c,45,-1,56,-7,B,3);
  }
  function mallet(c,progress){
    // Follow the same arc in and out. Just tangent to the wall at impact.
    const approach=clamp(progress/.13),rebound=clamp((progress-.13)/.15);
    const angle=.68*approach-.56*(1-(1-rebound)**2);
    c.save();c.translate(-R-18-105*Math.sin(.68),40+105*Math.cos(.68));
    c.rotate(angle);
    line(c,0,12,0,-105,'#955933',12);
    line(c,-2,12,-2,-105,'#f8be79',5);
    const head=c.createRadialGradient(-7,-111,1,0,-105,19);
    head.addColorStop(0,'#fff3ca');head.addColorStop(.45,'#efb264');head.addColorStop(1,'#884627');
    dot(c,0,-105,18,head);c.restore();
  }
  function glass(c,x,len,action,p,t,cycles){
    const tap=action===1, blowing=action===2, phase=tau*cycles*t;
    const drive=clamp(t*9)*clamp((1-t)*9);
    const flex=tap?4.2*Math.exp(-2.5*t)*Math.sin(phase):0;
    const rim=R+flex,depth=(R-flex)*tilt;
    const waterR=inner+flex*(1-len/H),waterD=(2*inner-waterR)*tilt;
    c.save();c.translate(x,127);
    // Contact shadow, solid glass foot and far wall.
    ring(c,202,92,15,'rgba(4,13,14,.46)');
    ring(c,197,R,tilt*R,'#466e75','#b8d9db',2);
    vessel(c,0,195,rim,R,depth,gradient(c,-R,0,R,0,[
      [0,'#799ca5'],[.06,'#2a555c'],[.24,'#1a4145'],[.6,'#123337'],[.91,'#2f555d'],[1,'#91babe']
    ]),'#a7dce4');
    ring(c,H,inner,inner*tilt,'#286276','#c3eef3',2);
    // Liquid surface and bottom share the same projected horizontal plane orientation.
    vessel(c,len,H,waterR,inner,waterD,gradient(c,0,len,0,H+12,[
      [0,'#34cfee'],[.38,'#159dd5'],[1,'#07548b']
    ]));
    ring(c,len,waterR,waterD,gradient(c,0,len-waterD,0,len+waterD,[
      [0,'#2cb9dc'],[.55,'#59dbf3'],[1,'#87edff']
    ]),'#a7f4ff',1.7);
    c.beginPath();c.ellipse(0,len,waterR-4,waterD-2,0,3.45,4.68);
    c.strokeStyle='#ddffff';c.lineWidth=1.8;c.stroke();
    // Transmitted light and narrow reflections along the near wall.
    vessel(c,0,195,rim,R,depth,gradient(c,-R,0,R,0,[
      [0,'#e4faff66'],[.05,'#143c5133'],[.12,'#caf6ff55'],[.22,'#e4ffff09'],
      [.6,'#c8f6ff05'],[.85,'#07274533'],[.95,'#b8ffff44'],[1,'#f1ffff88']
    ]));
    for(const [k,w,col,y0,y1] of [[-.80,6,'#f0ffff8c',22,160],[-.68,2,'#ccfaff70',24,92],[.89,3,'#e2ffff99',15,179]]){
      line(c,k*rim,y0,k*R,y1,col,w);
    }
    c.beginPath();c.ellipse(0,194,R-2,(R-2)*tilt,0,.17,Math.PI-.17);
    c.lineWidth=3;c.strokeStyle='#ccfaffbb';c.stroke();
    ring(c,0,rim,depth,'#92f0ff12',tap?Y:'#d8fcff',3);
    ring(c,0,rim-5,depth-2,null,tap?'#ffce6a':'#7aaeb9',1.6);
    if(action===-1){
      for(let n=1;n<=7;n++)line(c,28,H*(1-n/8),48,H*(1-n/8),W,2);
      c.restore();return;
    }
    if(blowing)air(c,len,phase,drive,t);
    if(tap)mallet(c,p);
    if(!tap){
      const col=blowing?Y:G;
      // Dimension endpoints coincide with the centres of the two ellipses.
      line(c,90,0,90,len,col,2.5);
      for(const y of [0,len])line(c,74,y,101,y,col,3);
      text(c,len===lengths[0]?L('長','Long'):L('短','Short'),145,len/2,col,24);
      if(!blowing){
        line(c,-151,len,-76,len,B,3);
        line(c,-87,len-7,-76,len,B,3);line(c,-87,len+7,-76,len,B,3);
        text(c,L('水面','Water'),-119,len-23,B,22);
        const y=clamp(p*1.6)*len;
        dot(c,90,y,5,W);
        for(let j=1;j<10;j++){
          const level=H*(1-j/10);
          line(c,28,level+7,j===5?49:41,level+6,'#d0f5ffbd',1.7);
        }
      }
    }
    c.restore();
  }
  function drawPair(c,a,p){
    // Equal observation interval within each pair. Tap frequencies illustrate
    // added liquid inertia, not measured data. For blowing, use an open-end
    // correction in the ideal closed-pipe model. Separate slow-motion scales.
    const t=a===1?clamp((p-.13)/.87):p;
    scene(c,[L('同樣的杯子，不同的水量','Same glasses, different water levels'),
      L('敲杯身　｜　杯壁帶著水振動','Tap • the vibrating glass moves water'),
      L('吹杯口　｜　空氣柱振動','Blow across the rim • the air column vibrates')][a],
      !a?L('先猜猜，敲哪杯的音調較高？','Which glass will sound higher when tapped?'):
      a===1?L('水越多，敲擊時音調越低','More water lowers the pitch when tapped'):
      L('空氣柱越短，吹氣時音調越高','Shorter air column, higher pitch when blown'));
    line(c,480,95,480,440,'#385648');
    lengths.forEach((len,i)=>{
      const x=246+i*468, high=a===1?!i:!!i;
      const cycles=a===1?(high?5:3):3*(lengths[0]+.6*inner)/(len+.6*inner);
      glass(c,x,len,a,p,t,cycles);
      text(c,i?L('B　水多','B • More water'):L('A　水少','A • Less water'),x,361,B);
      if(a){
        line(c,x-162,412,x+48,412,'#57786c');
        trace(c,x-162,412,210,23,z=>Math.sin(z*tau*cycles)*(a===1?Math.exp(-2.5*z):clamp(z*9)*clamp((1-z)*9)),t,Y);
        if(t>.57)text(c,high?L('較高','Higher'):L('較低','Lower'),x+118,412,high?O:G,24);
      }else text(c,i?L('空氣柱短','Short air column'):L('空氣柱長','Long air column'),x,412,M);
    });
  }
  Sound4.drawMusicGlass=(c,level)=>glass(c,0,H*(1-level/8),-1,0,0,0);
  Sound4.drawCupPair=drawPair;
  W5.register('wcup',{canvas:'cvs-wcup',steps:[4,6,6,9],draw(c,{n,p}){
    if(n===4)drawPair(c,p<.5?1:2,p<.5?2*p:2*p-1);
    else drawPair(c,n-1,p);
  }});
})();
