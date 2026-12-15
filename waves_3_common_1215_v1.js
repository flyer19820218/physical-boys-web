// Shared landscape and instruments. All coordinates are in the W5 960 × 540 frame.
window.EchoScene = (() => {
  const {COL:C, rr, label, glow, ball}=W5;
  function line(c,x,y,u,v,color,w=2,dash=[]){
    c.save(); c.strokeStyle=color; c.lineWidth=w; c.setLineDash(dash);
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v); c.stroke(); c.restore();
  }
  function poly(c,points,color){
    c.beginPath(); points.forEach(([x,y])=>c.lineTo(x,y)); c.closePath(); c.fillStyle=color; c.fill();
  }
  function box(c,x,y,w,h,color=C.panel){
    rr(c,x,y,w,h,14); c.fillStyle=color; c.fill();
  }
  function valley(c,left,right){
    c.save(); rr(c,18,75,924,307,15); c.clip();
    const sky=c.createLinearGradient(0,75,0,382);
    sky.addColorStop(0,'#102e39'); sky.addColorStop(.65,'#326367'); sky.addColorStop(1,'#e6ac75');
    c.fillStyle=sky; c.fillRect(18,75,924,307);
    glow(c,637,182,120,'#ffd494',.45);
    c.fillStyle='#ffeac1'; c.beginPath(); c.arc(637,182,25,0,W5.TAU); c.fill();
    for(let i=0;i<3;i++){
      const ridge=[[0,400]];
      for(let x=0;x<=1000;x+=10){
        const y=258+48*i+27*Math.sin(x/61+i)+13*Math.cos(x/27)+5*Math.sin(x*37);
        ridge.push([x,y]);
      }
      poly(c,[...ridge,[1000,400]],['#386064','#23484b','#153837'][i]);
    }
    for(let i=0;i<70;i++){
      const x=20+i*14, y=370+11*Math.sin(i/4), h=18+28*Math.sin(i*42)**2;
      for(let j=0;j<3;j++){
        const w=h*(.14+j*.04), t=y-h+j*h*.2;
        poly(c,[[x,t],[x-w,t+h*.59],[x+w,t+h*.59]],'#102f2c');
      }
    }
    c.fillStyle='#102f2c';c.fillRect(0,369,960,20);
    for(const [x,d] of [[left,-1],[right,1]]){
      if(x==null)continue;
      c.save(); c.translate(x,0); c.scale(d,1);
      const g=c.createLinearGradient(0,0,150,0);
      g.addColorStop(0,'#ba8961');g.addColorStop(.15,'#805944');g.addColorStop(1,'#352e32');
      poly(c,[[0,382],[0,143],[22,116],[56,124],[89,83],[160,65],[180,382]],g);
      for(let i=0;i<8;i++){
        const y=158+i*29;
        poly(c,[[0,y],[31,y-7],[59,y+2],[156,y-26],[156,y-17],[65,y+10],[28,y-3],[0,y+7]],'#36272e66');
      }
      line(c,0,143,0,382,'#f1c895',3);c.restore();
    }
    c.restore();
  }
  function source(c,x,y){
    line(c,x,y,x,359,C.white,3);
    line(c,x-19,359,x+19,359,C.white,4);
    glow(c,x,y,38,C.yellow,.55);ball(c,x,y,10,C.yellow);
    label(c,tr('聲源','Source'),x,y-43,C.white,23);
  }
  // Visual envelope only. Use cumulative path length, including the return
  // trip, so neither the amplitude nor the stroke resets at reflection.
  // This is a qualitative illustration, not a calibrated loudness scale.
  const envelope = fraction => 1 / (1 + 1.15 * W5.clamp01(fraction));
  // Mirror source across the plane. Clip both wavefronts at the barrier.
  function pulse(c,x,y,wall,r,color=C.yellow,back=C.teal){
    const d=wall-x;
    c.save();c.beginPath();c.rect(x,77,d,300);c.clip();
    for(let j=0;j<3;j++){
      const radius=r-j*19;
      if(radius<=0)continue;
      for(const reflected of [false,true]){
        if(reflected && radius<d)continue;
        const a=reflected ? Math.PI : 0;
        const gain=envelope(radius/(2*d));
        c.strokeStyle=reflected?back:color;c.lineWidth=1+4*gain;
        c.globalAlpha=(.25+.75*gain)*(1-j*.16);c.beginPath();
        c.arc(reflected?2*wall-x:x,y,radius,a-.48,a+.48);c.stroke();
      }
    }
    c.restore();

  }
  function stopwatch(c, ts, unit, places, stopped) {
    const COL=C, TAU=W5.TAU, T=M3.T;
    const tag=stopped ? tr('定格','paused') : tr('慢動作','slow-mo');
    const turns=ts/unit;
    const x = 18, y = 13, w = 276, h = 56, cx = 46, cy = y + h / 2 + 2;
    c.save(); W5.rr(c, x, y, w, h, 12); c.fillStyle = 'rgba(11,26,21,0.75)'; c.fill();
    c.strokeStyle = 'rgba(77,210,255,0.55)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = COL.teal; c.fillRect(cx - 4, cy - 25, 8, 5);
    c.beginPath(); c.arc(cx, cy, 17, 0, TAU); c.fillStyle = '#10302a'; c.fill(); c.strokeStyle = COL.teal; c.lineWidth = 3; c.stroke();
    // Period dial from waves_1: shade the current turn, retain completed turn.
    const phase=turns>1 ? turns-1 : turns;
    const ang=-Math.PI/2+TAU*phase;
    c.beginPath(); c.moveTo(cx,cy); c.arc(cx,cy,15,-Math.PI/2,ang); c.fillStyle=W5.rgba(C.teal,.42); c.fill();
    if(turns>1){
      c.beginPath(); c.arc(cx,cy,21,0,TAU); c.strokeStyle=C.green; c.lineWidth=2; c.stroke();
    }
    for(let i=0;i<4;i++){
      const a=i*Math.PI/2;
      line(c,cx+13*Math.cos(a),cy+13*Math.sin(a),cx+17*Math.cos(a),cy+17*Math.sin(a),C.white);
    }
    c.strokeStyle = COL.white; c.lineWidth = 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx + 12 * Math.cos(ang), cy + 12 * Math.sin(ang)); c.stroke();
    c.restore();
    const shown = Math.floor(ts * 10**places + 1e-6) / 10**places;
    T(c, 1, shown.toFixed(places) + ' s', 74, y + h / 2, COL.white, 30, 'left', true);
    if (tag) T(c, 1, tag, 194, y + h / 2, COL.dim, 22, 'left');
  }
  return {envelope,stopwatch,line,box,poly,valley,source,pulse};
})();
