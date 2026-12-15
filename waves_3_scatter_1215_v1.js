// Wall x(y) is piecewise linear. With incoming unit vector (1,0),
// n=(-1,m)/sqrt(1+m²) and r=i−2(i·n)n. No preset bounce angles.
W5.register('scatter',{
  canvas:'cvs-scatter',steps:[5,5,5,5],
  draw(c,s){
    const {COL:C,label,pill,arrow,glow,ball}=W5;
    const {line,poly,box}=EchoScene;
    const rough=s.n===2||s.n===3, absorb=s.n===4;
    label(c,[tr('平整牆面','Flat wall'),tr('凹凸牆面','Uneven wall'),tr('沿著法線量角度','Measure from the normal'),tr('吸音板','Absorbing panel')][s.n-1],480,43,C.white,30);
    box(c,22,85,916,339);
    if(s.n===3){
      // Magnified view of the second facet of the uneven wall.
      const a=Math.atan(.25), x=645,y=245;
      poly(c,[[605,85],[879,85],[879,424],[689.75,424]],'#89634b');
      line(c,605,85,689.75,424,'#ffcb91',5);
      const ray=(theta,len)=>[x-len*Math.cos(theta),y+len*Math.sin(theta)];
      const n=ray(a,485);
      line(c,x,y,...n,C.white,2,[8,7]);
      label(c,tr('法線','Normal'),112,363,C.white,23);
      arrow(c,98,y,x,y,C.yellow,4);
      label(c,tr('入射線','Incident ray'),196,211,C.yellow,23);
      const b=ray(2*a,330*W5.clamp01(s.p*2));
      if(s.p>.02)arrow(c,x,y,...b,C.teal,4);
      label(c,tr('反射線','Reflected ray'),506,386,C.teal,23);
      for(let j=0;j<2;j++){
        c.lineWidth=4;c.strokeStyle=j?C.teal:C.yellow;
        c.beginPath();c.arc(x,y,145,Math.PI-(j+W5.clamp01(s.p*2))*a,Math.PI-j*a);c.stroke();
      }
      label(c,tr('入射角 = 反射角','Angle of incidence = angle of reflection'),480,477,C.green,27);
      return;
    }
    const edge=rough?[748,744,764,750,754]:[756,756,756,756,756];
    const pts=edge.map((x,i)=>[x,94+i*80]);
    poly(c,[...pts,[899,414],[899,94]],absorb?'#335655':'#79523f');
    for(let i=0;i<4;i++){
      const [x0,y0]=pts[i],[x1,y1]=pts[i+1];
      line(c,x0,y0,x1,y1,absorb?C.green:'#ffc791',5);
      line(c,x1,y1,899,y1,'#102e2e',3);
      if(absorb){
        for(let j=0;j<8;j++)line(c,762+16*j,y0+5,762+16*j,y1-5,'#639080',6);
      }
    }
    WV.speaker(c,92,250,{s:1.25,d:3*Math.sin(24*s.t)*(1-s.p)});
    c.save();c.beginPath();c.rect(23,87,912,332);c.clip();
    for(let i=0;i<4;i++){
      const y=134+i*80, hit=(edge[i]+edge[i+1])/2, m=(edge[i+1]-edge[i])/80;
      const rx=(m*m-1)/(1+m*m), ry=2*m/(1+m*m);
      const distance=980*s.p, incoming=hit-155;
      const length=Math.min(incoming,distance);
      if(length>12)arrow(c,155,y,155+length,y,distance<=incoming?C.yellow:'#a58f54',3);
      if(distance<=incoming){ball(c,155+length,y,7,C.yellow);continue;}
      const d=distance-incoming;
      glow(c,hit,y,42,C.yellow,Math.max(0,1-d/90));
      const ex=hit+d*rx,ey=y+d*ry;
      c.save();c.globalAlpha=absorb ? .24 : 1;
      if(d>14)arrow(c,hit,y,ex,ey,C.teal,absorb?2:4);
      ball(c,ex,ey,absorb?4:7,C.teal);
      c.restore();
      if(absorb)glow(c,799,y,48,C.green,.68);
    }
    c.restore();
    pill(c,[tr('反射線仍然平行','Reflected rays stay parallel'),tr('各處的反射方向不同','Each facet redirects the sound'),'',tr('部分能量被吸收，回聲變弱','Absorption weakens the echo')][s.n-1],480,478,C.green,25);
  }
});
