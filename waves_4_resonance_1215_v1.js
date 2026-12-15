(() => {
  const {B,Y,G,O,M,L,tau,clamp,scene,box,line,text,dot,fork}=Sound4;
  W5.register('wresonance',{canvas:'cvs-wresonance',steps:[4,4,6,6],draw(c,{n,p,t}){
    const u=n-1+p,phase=t*tau*2;
    const a=clamp((u-.12)*7)*(1-clamp((u-3)*11));
    const b=clamp((u-2)*1.25)*.86*Math.exp(-3*Math.max(0,u-3));
    scene(c,[L('只敲音叉 A','Strike only fork A'),L('空氣傳遞振動','Sound travels through air'),L('相同自然頻率　｜　B 共振','Matching natural frequencies • B resonates'),L('按停 A，觀察 B','Stop A and watch B')][n-1],
      [L('兩支音叉的自然頻率都是 256 Hz','Both forks have a natural frequency of 256 Hz'),L('聲波由 A 傳向 B','Sound travels from A to B'),L('B 從聲波獲得能量，振幅逐漸增大','B gains energy and its amplitude grows'),L('B 繼續振動，聲音逐漸變小','B keeps vibrating as its sound fades')][n-1]);
    // Schematic wavefronts. The leading front meets B at the start of step 3.
    const front=462*clamp((u-.12)/1.88)+Math.max(0,u-2)*560;
    c.save();c.beginPath();c.rect(249,94,462,208);c.clip();
    for(let r=front;r>0;r-=52){
      if(r>520||u>3&&r<560*(u-3))continue;
      c.beginPath();c.arc(249,185,r,-.8,.8);c.strokeStyle='rgba(77,210,255,.6)';c.lineWidth=4;c.stroke();
    }
    c.restore();
    for(const i of [0,1]){
      const x=i?760:200,amp=i?b:a,col=i?G:Y;
      fork(c,x,244,amp*10*Math.sin(phase-i*Math.PI/2),.9);
      text(c,(i?'B':'A')+'   256 Hz',x,400,col);
      box(c,x-95,425,190,12,'#385449',6);
      if(amp>.01)box(c,x-95,425,190*amp,12,col,6);
    }
    text(c,L('相對振幅','Relative amplitude'),480,428,M,22);
    if(n===1){
      const x=134-Math.min(1,Math.abs(p-.12)*6)*72;
      line(c,x,155,x-39,226,'#ac7641',10);dot(c,x,155,22,'#f0c580');
    }
    if(n===4){
      for(const k of [-1,1])box(c,200+k*(59+28*a)-16,100,32,74,'#b96138',8,O);
      text(c,L('止振墊','Dampers'),200,203,O,22);
    }
  }});
})();
