(() => {
  const {B,Y,O,M,L,tau,clamp,scene,string,grid,trace,line,text,dot}=Sound4;
  W5.register('wloud',{canvas:'cvs-wloud',steps:[5,5,5,6],draw(c,{n,p}){
    const fade=n===4, compare=n===3, t=clamp(p*1.18);
    const amp=z=>n===1?42:fade?112*Math.exp(-3*z):112;
    const wave=z=>Math.sin(tau*4*z);
    scene(c,[L('輕撥琴弦','Pluck gently'),L('用力撥同一條弦','Pluck the same string harder'),L('兩次紀錄疊在一起','Overlay both traces'),L('讓琴弦自然停下來','Let the string ring out')][n-1],
      fade?L('振幅逐漸縮小，波峰間隔不變','Amplitude fades. Crest spacing stays the same.')
      :compare?L('兩列波峰對齊，音調相同','The crests line up. Pitch stays the same.')
      :n===1?L('振幅小，聲音較小','Small amplitude • softer sound'):L('振幅大，聲音較大','Large amplitude • louder sound'));
    text(c,L('琴弦慢動作','String in slow motion'),150,130,M,22);
    string(c,150,255,amp(t)*0.44,t*tau*4,Y);
    grid(c,310,110,608,288,16);
    if(n===2||compare)trace(c,310,254,608,42,wave,1,B);
    trace(c,310,254,608,1,z=>amp(z)*wave(z),t,n===1?B:Y);
    if(compare)for(let i=0;i<4;i++){
      if(t<(i+.25)*.25)continue;
      const x=348+i*152;line(c,x,142,x,212,O,3);dot(c,x,142,6,Y);dot(c,x,212,6,B);
    }
    if(!compare&&!fade&&t>.08){
      line(c,348,254,348,254-amp(0),O,4);dot(c,348,254-amp(0),6,O);
      text(c,L('振幅','Amplitude'),383,426,O,22);
    }
    text(c,compare?L('青色為輕撥','Blue • gentle'):L('振動示意','Model'),150,393,B,23);
    text(c,L('時間','Time'),614,426,M,22);
  }});
})();
