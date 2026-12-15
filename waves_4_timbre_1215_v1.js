(() => {
  const {B,Y,O,M,L,tau,clamp,scene,grid,trace,text,box,line}=Sound4;
  // Same model partials as the original instrument selector.
  const shapes=[Math.sin,
    a=>.7*Math.sin(a)+.3*Math.sin(2*a-.5)+.1*Math.cos(3*a),
    a=>.6*Math.sin(a)-.3*Math.sin(3*a)+.2*Math.sin(5*a)-.1*Math.cos(7*a)];
  W5.register('wtimbre',{canvas:'cvs-wtimbre',steps:[4,4,4,6],draw(c,{n,p}){
    const t=clamp(p*1.22);
    scene(c,L('同一音調　｜　三種聲音的波形','Same pitch • three model waveforms'),
      [L('純音的波形接近正弦曲線','A pure tone has a sinusoidal shape'),L('一個週期裡多了小起伏','More detail within each cycle'),L('找出一再重複的尖峰','Find the repeating sharp peaks'),L('重複的時間相同，形狀不同','Same period • different shapes')][n-1]);
    const names=[L('音叉','Fork'),L('鋼琴','Piano'),L('小提琴','Violin')];
    shapes.forEach((fn,i)=>{
      const y=142+119*i,col=[B,Y,O][i],a=n===4||i<n-1?1:i===n-1?t:0;
      grid(c,182,y-51,744,102,12);
      text(c,names[i],93,y,col,26);
      if(n===4){
        const x=182+496*t;
        box(c,x,y-50,248,100,'rgba(255,224,102,.10)',6,Y);
      }
      if(a)trace(c,182,y,744,36,z=>fn(tau*3*z),a,col);
      for(let k=1;k<3;k++)line(c,182+248*k,y-47,182+248*k,y+47,M);
    });
    text(c,n===4?L('黃框寬度＝一個週期','Yellow frame = one period'):L('時間','Time'),554,446,M,22);
  }});
})();
