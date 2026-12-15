W5.register('range',{
  canvas:'cvs-range',steps:[4,4,4],
  draw(c,s){
    const {COL:C,label,pill,arrow}=W5;
    const {line,source,stopwatch,box}=EchoScene;
    const p=s.n===3?2:(s.p>.9997?s.n:s.t/4);
    stopwatch(c,p*.05,.1,2,p===s.n || s.n===3);
    label(c,tr('一圈 0.10 秒','One turn = 0.10 s')+'     340 m/s',623,42,C.white,26);
    box(c,18,82,924,298);
    for(let j=0;j<9;j++){
      for(let i=0;i<2;i++){
        const x=800+i*56;
        c.fillStyle=(j+i)%2?'#a77053':'#ba8767';
        c.fillRect(x,103+j*28,53,25);
      }
    }
    source(c,120,207);
    for(let i=0;i<2;i++){
      const y=207+77*i,a=i?800:120,b=i?120:800,t=W5.clamp01(p-i),col=i?C.teal:C.yellow;
      line(c,a,y,b,y,C.dim,2,[5,6]);
      if(t===0)continue;
      const x=a+(b-a)*t;
      if(t>.02)arrow(c,a,y,x,y,col,5);
      const gain=EchoScene.envelope((i+t)/2);
      W5.glow(c,x,y,40*gain,col,.7*gain);W5.ball(c,x,y,3+7*gain,col);
      label(c,(i?tr('回程','Return'):tr('去程','Outward'))+'   '+(17*t).toFixed(1)+' m',460,y-33,col,25);
    }
    line(c,120,336,800,336,C.white);
    for(let i=0;i<=17;i++)line(c,120+i*40,336,120+i*40,i%5?346:355,C.white);
    label(c,tr('累計路程','Total path')+'   '+(17*p).toFixed(1)+' m',480,410,C.white,26);
    const k=s.n===3?W5.ease(Math.min(1,s.p*1.6)):0;
    for(let i=0;i<2;i++){
      const x=80+400*i, y=444+i*42*k;
      const col=i?C.teal:C.yellow, width=400*W5.clamp01(p-i);
      if(width>0){
        c.fillStyle=col;c.fillRect(x+200*k*(1-2*i),y,width,36);
        if(width>110)label(c,(17*W5.clamp01(p-i)).toFixed(1)+' m',x+200*k*(1-2*i)+width/2,y+18,C.white,22);
      }
    }
  }
});
