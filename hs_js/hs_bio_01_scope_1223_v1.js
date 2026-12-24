(() => {
  const {scene,C,G,Y,D,W,ink}=Bio01;
  // Gaussian light profiles. The two equal peaks merge at separation = 2 sigma.
  function pair(c,x,y,scale,limit,spacing=.15){
    const {oval,path,txt}=ink(c),d=spacing*scale,sd=limit*scale/2;
    const I=u=>Math.exp(-.5*(u/sd)**2);
    const profile=u=>I(u-d/2)+I(u+d/2);
    const R=130;
    c.save();oval(x,y,R,R,'#092021',C,3);c.clip();
    c.globalCompositeOperation='lighter';
    for(const cx of [x-d/2,x+d/2]){
      const g=c.createRadialGradient(cx,y,0,cx,y,sd*4);
      for(let j=0;j<=32;j++)g.addColorStop(j/32,'rgba(69,192,148,'+.77*I(sd*j/8)+')');
      c.fillStyle=g;c.fillRect(x-R,y-R,R*2,R*2);
    }
    c.restore();
    const base=y+108;
    path(Array.from({length:201},(_,i)=>[x+i-100,base-46*profile(i-100)]),Y,3);
    path([[x-44,y-95],[x+44,y-95]],D,2);
    for(let dx of [-d/2,d/2])path([[x+dx,y-101],[x+dx,y-89]],W,3);
  }
  Bio01.pair=pair;
  scene('scope',[
    ['兩點逐漸靠近，何時分不開？','When do two approaching spots merge?','白線標出光源位置，黃線表示亮度分布。','White ticks locate the sources. Yellow traces intensity.'],
    ['同一張圖，數位放大兩倍','Double the image size','亮斑和間距一起放大，仍只有一個亮度峰。','Both spots and spacing grow. Only one peak remains.'],
    ['改用能分辨更小間距的成像系統','Improve the imaging system','最小可分辨間距降到 0.10 μm，出現兩個峰。','At a 0.10 μm limit, two intensity peaks appear.'],
    ['用比例尺測量細胞長度','Measure a cell with the scale bar','細胞長度等於三段比例尺，實長為 3 × 5 μm = 15 μm。','Three scale bars span the cell. Its length is 3 × 5 μm = 15 μm.']
  ],(c,{txt,path,oval,bead},n,p)=>{
    if(n===4){
      oval(480,224,270,78,'#215549',G,5);
      oval(430,220,51,43,'#173f47',C,3);bead(419,225,13,C);
      for(let j=0;j<24;j++)oval(480+218*Math.cos(j*.262),224+58*Math.sin(j*.262),13,6,'#87c98c');
      for(let x of [210,750])path([[x,226],[x,346]],D,2);
      path([[210,390],[390,390]],W,6);txt('5 μm',300,422,160);
      for(let i=0;i<3;i++){
        const x=210+180*i,w=180*W5.clamp01(3*p-i);
        if(w>0)path([[x,322],[x,345],[x+w,345],[x+w,322]],Y,4);
      }
      return;
    }
    const scale=n===1?210:n===2?210+210*p:420;
    const limit=n<3?.2:.2-.1*p;
    pair(c,242,260,scale,limit,n===1?.36-.21*p:.15);
    txt(tr('兩點間距','Point spacing'),654,140,440,D);
    txt((n===1?.36-.21*p:.15).toFixed(2)+' μm',654,190,400,Y,36);
    txt(tr('最小可分辨間距','Resolution limit'),654,261,450,D);
    txt(limit.toFixed(2)+' μm',654,312,400,C,36);
    txt(tr('影像放大 ','Image zoom ')+(scale/210).toFixed(1)+'×',654,392,440,W);
  });
})();
