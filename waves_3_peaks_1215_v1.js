// A and B are 170 m and 340 m from the same source. Scale 220 px per 170 m.
// Slow motion matches waves_2: one simulated second in five playback seconds.
W5.register('peaks',{
  canvas:'cvs-peaks',steps:[5,5,5],
  draw(c,s){
    const {COL:C,ball,glow,label,pill,arrow}=W5;
    const {valley,source,line,stopwatch}=EchoScene;
    const x=360, scale=220/170, v=340;
    const t=s.n===3?2:(s.p>.9997?s.n:s.t/5);
    stopwatch(c,t,1,1,t===s.n || s.n===3);
    label(c,[tr('第一次回聲','First echo'),tr('再過 1 秒','One more second'),tr('從同一次喊聲算起','Time from the same shout')][s.n-1],620,42,C.white,28);
    valley(c,140,800);
    source(c,x,237);
    for(const [wall,d,color,name] of [[140,170,C.teal,'A'],[800,340,C.coral,'B']]){
      const sign=Math.sign(wall-x),trip=2*d/v;
      const traveled=Math.min(v*t,2*d);
      const outX=x+sign*scale*Math.min(d,traveled);
      const backX=wall-sign*scale*Math.max(0,traveled-d);
      label(c,tr('山壁 ','Cliff ')+name,wall,107,color,24);
      line(c,x,236,wall,236,'#ffffff80',2,[6,7]);
      line(c,x,272,wall,272,'#ffffff80',2,[6,7]);
      const gain=EchoScene.envelope(traveled/680);
      c.save();
      c.globalAlpha=.36+.64*gain;
      if(Math.abs(outX-x)>10)arrow(c,x,236,outX,236,color,2+3*gain);
      if(traveled>=d){
        line(c,wall,236,wall,272,color,3);
        if(Math.abs(backX-wall)>10)arrow(c,wall,272,backX,272,color,2+3*gain);
      }
      const cx=traveled<d?outX:backX,cy=traveled<d?236:272;
      glow(c,cx,cy,38*gain,color,.75*gain);ball(c,cx,cy,3+6*gain,color);
      c.restore();
      if(t>=trip)pill(c,name+'   '+trip.toFixed(1)+' s',(wall+x)/2,325,color,23);
    }
    // Arrival marks remain fixed even while the time cursor keeps moving.
    for(let j=0;j<3;j++){
      const px=100+j*380;
      const col=[C.yellow,C.teal,C.coral][j];
      label(c,[tr('喊聲','Shout'),tr('第一次','First'),tr('第二次','Second')][j],px,411,t>=j?col:C.dim,23);
      label(c,j.toFixed(1)+' s',px,490,t>=j?col:C.dim,23);
    }
    line(c,100,451,860,451,C.dim,3);
    line(c,100,451,100+t*380,451,C.yellow,4);
    for(let i=0;i<=20;i++){
      const h=i%10===0?13:5;
      line(c,100+38*i,451-h,100+38*i,451+h,C.white,2);
    }
    ball(c,100+t*380,451,9,C.yellow);
    if(s.n===3){
      const j=s.p<.5?1:2;
      const end=100+380*j*Math.min(1,(s.p-(j-1)*.5)*2.6);
      arrow(c,100,521,end,521,j===1?C.teal:C.coral,4);
    }
  }
});
