W5.register('echo',{
  canvas:'cvs-echo', steps:[4,4,5],
  draw(c,s){
    const {COL:C,label,pill}=W5,{line,box,valley,source,pulse}=EchoScene;
    const x=153, wall=809, d=wall-x;
    label(c,[tr('原聲到達山壁','Sound reaches the cliff'),tr('反射波回到聲源','The echo returns'),tr('比較原聲與回聲的波形','Compare the wave profiles')][s.n-1],480,40,C.white,30);
    valley(c,null,wall);
    if(s.n===3) source(c,x,233);
    label(c,tr('山壁','Cliff'),wall+67,109,C.white,23);
    const r=d*(s.p>.9997 ? Math.min(2,s.n) : Math.min(2,s.t/4));
    if(s.n<3){
      pulse(c,x,233,wall,r);
      source(c,x,233);
      const out=s.n===1;
      W5.arrow(c,out?322:620,127,out?620:322,127,out?C.yellow:C.teal,4);
      pill(c,out?tr('原聲','Original'):tr('回聲','Echo'),480,334,out?C.yellow:C.teal,23);
    }else{
      box(c,204,104,566,239,'#0b1a15ee');
      label(c,tr('介質相同，山壁靜止','Same medium, stationary cliff'),487,151,C.white,25);
      label(c,tr('頻率和週期不變','Frequency and period stay the same'),487,220,C.green,24);
      label(c,tr('波速和波長不變','Speed and wavelength stay the same'),487,283,C.green,24);
    }
    for(let i=0;i<2;i++){
      const y=425+i*71,col=i?C.teal:C.yellow,A=i?13:28;
      label(c,i?tr('回聲','Echo'):tr('原聲','Original'),90,y,col,24);
      line(c,180,y,900,y,C.dim,1);
      const portion=W5.clamp01(s.t/4-i);
      c.strokeStyle=col;c.lineWidth=3;c.beginPath();
      for(let dx=0;dx<=720*portion;dx++){
        const dy=WV.wave(dx,0,{A,lambda:144,T:1,dir:i?-1:1,phase0:Math.PI/2});
        c.lineTo(180+dx,y-dy);
      }
      c.stroke();
      if(s.n===3){
        const k=W5.ease(s.p);
        for(let j=0;j<5;j++)line(c,180+j*144,y,180+j*144,y-A*k,C.white,3);
      }
    }
    if(s.n===3){
      const x0=180+720*s.p;
      line(c,x0,391,x0,526,C.green,2,[5,4]);
    }
  }
});
