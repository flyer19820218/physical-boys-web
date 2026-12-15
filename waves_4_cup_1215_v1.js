(() => {
  const {Y,B,G,O,M,W,L,scene,box,line,dot,text,trace,tau,clamp}=Sound4;
  function glass(c,x,level,action,cycles,t){
    const tap=action===1, blow=action===2, f=t*cycles*tau;
    const swing=tap?5*Math.sin(f)*Math.exp(-t):0;
    c.save();c.translate(x,136);
    const w=80+swing,water=188-level;
    const fill=c.createLinearGradient(0,water,0,188);
    fill.addColorStop(0,'#48d2ff');fill.addColorStop(1,'#126493');
    box(c,-74,water,148,level,fill,5);
    if(blow){
      box(c,-74,0,148,water,'rgba(255,224,102,.16)',5);
      for(let j=1;j<=5;j++){
        const r=j/6;
        for(let i=-3;i<=3;i++)dot(c,i*20,water*r+Math.sin(f)*(1-r)*7,3.5,Y);
      }
      for(let j=0;j<3;j++)for(let k=0;k<4;k++){
        const X=-162+((t*420+42*k)%168);
        line(c,X,-20+j*9,X+26,-20+j*9,B,4);
      }
    }
    const edge=tap?Y:'#c5ecf0';
    c.beginPath();c.moveTo(-w,0);c.lineTo(-79,181);c.quadraticCurveTo(-79,194,-65,194);
    c.lineTo(65,194);c.quadraticCurveTo(79,194,79,181);c.lineTo(w,0);
    c.lineWidth=7;c.strokeStyle=edge;c.stroke();
    line(c,-w+13,14,-66,165,'rgba(255,255,255,.48)',5);
    line(c,-72,water,72,water,'#b3f8ff',3);
    c.beginPath();c.ellipse(0,0,w,7,0,0,tau);c.lineWidth=4;c.strokeStyle=edge;c.stroke();
    if(tap){
      const X=-102-46*clamp(t*6);
      line(c,X,64,X-57,129,'#da985d',11);dot(c,X,64,21,'#ecb973');dot(c,X-6,58,8,'#ffe5be');
    }
    if(!action){
      for(let j=1;j<9;j++)line(c,48,188-20*j,68,188-20*j,W,2);
      const yy=water-8+4*Math.cos(t*tau*2);
      line(c,-145,yy,-92,yy,G,4);line(c,-102,yy-8,-92,yy,G,4);line(c,-102,yy+8,-92,yy,G,4);
    }
    c.restore();
  }
  W5.register('wcup',{canvas:'cvs-wcup',steps:[4,6,6,9],draw(c,{n,p}){
    const a=n===4?(p<.5?1:2):n-1,t=clamp((n===4?(p<.5?p*2:p*2-1):p)*1.18);
    scene(c,[L('同樣的杯子，不同的水量','Identical glasses • different water levels'),L('敲杯身　｜　杯壁和水振動','Tap • glass and water vibrate'),L('吹杯口　｜　空氣柱振動','Blow • the air column vibrates')][a],
      !a?L('先猜猜，敲哪杯的音調較高？','Predict which glass sounds higher when tapped.')
      :L('水多的 B 杯　｜　敲出低音，吹出高音','Fuller glass B • lower when tapped, higher when blown'));
    line(c,480,95,480,440,'#385648');
    for(const i of [0,1]){
      const x=246+i*468,high=a===1?!i:!!i,cycles=high?5:3;
      glass(c,x,i?133:48,a,cycles,t);
      text(c,i?L('B　水多','B • More water'):L('A　水少','A • Less water'),x,361,B);
      if(a){
        line(c,x-162,412,x+48,412,'#57786c');
        trace(c,x-162,412,210,22,z=>Math.sin(z*tau*cycles),t,Y);
        if(t>.58)text(c,high?L('較高','Higher'):L('較低','Lower'),x+118,412,high?O:G,24);
      } else text(c,i?L('空氣柱短','Short air column'):L('空氣柱長','Long air column'),x,412,M);
    }
  }});
})();
