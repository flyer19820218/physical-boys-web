(() => {
  const {B,Y,M,G,tau,L,clamp,scene,string,grid,trace,line,text}=Sound4;
  W5.register('wpitch',{canvas:'cvs-wpitch',steps:[5,5,6],draw(c,{n,p}){
    const t=clamp(p*1.25);
    scene(c,L('慢動作　｜　同樣觀察 0.01 秒','Slow motion • same 0.01 s interval'),
      n===3?L('振動次數加倍，頻率加倍','Twice as many cycles • twice the frequency'):
      n===1?'2 ÷ 0.01 = 200 Hz':'4 ÷ 0.01 = 400 Hz');
    for(const [i,count,col] of [[1,2,B],[2,4,Y]]){
      const y=i===1?171:355, a=n===3||n===i?t:n>i?1:0;
      grid(c,312,y-69,600,138,8);
      text(c,i===1?L('較鬆','Looser'):L('較緊','Tighter'),78,y,col);
      c.save();c.translate(202,y);c.scale(.71,.71);string(c,0,0,44,a*tau*count,col);c.restore();
      trace(c,312,y,600,41,z=>Math.sin(z*tau*count),a,col);
      for(let k=1;k<=count;k++)if(a>=k/count){
        const x=312+600*k/count;line(c,x,y-60,x,y+60,col);
        text(c,String(k),x-600/count/2,y-42,col,22);
      }
      if(a>0)line(c,312+a*600,y-66,312+a*600,y+66,G,3);
    }
    text(c,'0',312,443,M,22);text(c,'0.01 s',885,443,M,22);
  }});
})();
