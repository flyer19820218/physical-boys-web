// Water of crystallization is part of the solid. A separate change occurs on the cool wall.
(()=>{
  'use strict';
  const H=Heat5,{ice,paper,mint,gold,warm,ease,box,line,oval,glow,fitText:txt,gradient:G}=H;
  let cobalt=false,ready=false;
  function tint(f){
    const start=cobalt?[255,149,178]:[58,163,253],end=cobalt?[66,126,236]:[245,247,238];
    return 'rgb('+start.map((v,i)=>Math.round(lerp(v,end[i],f))).join(',')+')';
  }
  function crystal(c,x,y,r,angle,col){
    c.save();c.translate(x,y);c.rotate(angle);c.scale(r,r);
    const facet=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d))};
    facet('M-1 0L-.5 -.76L.52 -.9L1 .02L.45 .77L-.69 .65Z',col);
    facet('M-1 0L-.5 -.76L.52 -.9L.18 -.05Z','#ffffff65');
    facet('M-1 0L.18 -.05L.45 .77L-.69 .65Z','#17294040');
    facet('M.52 -.9L.18 -.05L1 .02Z','#faffff26');
    facet('M.18 -.05L1 .02L.45 .77Z','#0b1d354a');c.restore();
  }
  function grains(c,f,t){
    for(let j=0;j<7;j++)for(let i=0;i<8;i++){
      const x=251+i*12+Math.cos(j*19+i)*3,y=348-j*10+Math.sin(i*18+j)*3;
      crystal(c,x,y,8+i%3,i*j+1.2,tint(clamp(f*1.4-.4*j/6)));
    }
  }
  function substance(){return cobalt?tr('氯化亞鈷','Cobalt chloride'):tr('硫酸銅','Copper sulfate')}
  function colour(dry){return cobalt?(dry?tr('藍色','Blue'):tr('粉紅色','Pink')):(dry?tr('白色','White'):tr('藍色','Blue'))}
  H.register('salt',[4,7,5,7],(c,{n,p,t,u})=>{
    const q=clamp((u-1.1)/2.7),f=n===1?0:n===2?ease(p):n===3?1:1-ease((u-3.05)/2.8);
    const lit=n===2?ease(p*6):0,drip=n===4;
    ChemGlass.bench(c,502,960,540);
    ChemGlass.stand(c,{x:128,y:500,h:364,clampY:212,clampX:254});
    ChemGlass.lamp(c,{x:293,y:499,s:1.01,lit,t,burnt:n>1});
    ChemGlass.tube(c,{x:293,y:151,len:227,r:53,inner(ctx){
      grains(ctx,f,t);
      if(n===2)for(let i=0;i<10;i++){
        const a=(i*.39+u*.38)%1;
        ctx.save();ctx.globalAlpha=Math.sin(Math.PI*a)*ease(u*2);
        Water5.drawMol(ctx,292+30*Math.sin(i*31+a*5),281-104*a,i+a*3,.57);ctx.restore();
      }
      if(n>=2)for(let i=0;i<10;i++){
        const r=(4+i%4)*ease((t-7.4-i*.41)/3);
        if(r>.1){
          const x=293+(i%2?1:-1)*(30+9*Math.sin(i)),y=173+(i*19)%83+ease((t-11)/7)*14;
          oval(ctx,x,y,r,r*1.34,'#77caf4a3','#c0ecf6',1.2);
          oval(ctx,x-r*.27,y-r*.54,r*.29,r*.28,'#f4ffff');
        }
      }
    }});
    box(c,223,203,38,17,5,G(c,0,203,0,220,'#cdd8db','#647684','#334657'));
    if(drip){
      const alpha=ease(u*2)*(1-ease((u-4)/.9));
      ChemDropper.draw(c,{x:293,y:131,scale:.79,len:45,alpha,fill:.75-.6*q,squeeze:ChemDropper.squeezeAt(q)});
      if(q>0&&q<1)ChemDropper.drip(c,{x:293,tipY:131,surfY:284,q,r:7});
    }
    const droplet=n===3;
    const lx=droplet?327:318,ly=droplet?203:308;
    line(c,lx,ly,453,ly,gold,2);line(c,453,ly,545,245,gold,2);
    oval(c,lx,ly,23,23,null,gold,3);
    txt(c,substance(),694,77,ice,32);
    oval(c,689,243,132,132,'#0b2023',gold,3);c.save();c.clip();
    if(droplet){
      c.fillStyle=G(c,550,243,813,243,'#285468','#3a7582','#173741');c.fillRect(549,102,278,278);
      for(let j=0;j<6;j++){
        const x=609+j*83%162,y=163+j*73%147+9*p,r=16+9*ease(p*1.5+j*.05);
        oval(c,x,y,r,r*1.25,G(c,x,y-r,x,y+r,'#337489','#193444','#8adeff'),'#bdeaff',2);
        oval(c,x-r*.38,y-r*.55,r*.26,r*.31,'#ffffffcd');
      }
    }else{
      for(let j=0;j<6;j++)for(let i=0;i<6;i++){
        const k=i+j*6;
        crystal(c,566+i*49+10*Math.cos(k),129+j*48+4*Math.sin(t+k),35+.8*Math.sin(k+t),k*.67,
          tint(clamp((f-.15*(k%3))/.7)));
      }
      if(n===1||n===2)glow(c,621+128*Math.sin(t*.8),192,110,'#fffde68a');
    }
    c.restore();oval(c,689,243,132,132,null,gold,3);
    const label=droplet?tr('管壁上的水滴','Droplets on the wall'):n===2?tr('失去結晶水','Losing crystal water'):n===4&&q<.72?tr('冷卻後加水','Add water after cooling'):tr('含水晶體','Hydrated crystals');
    txt(c,label,687,410,paper,25,490);
    txt(c,colour(false)+'  →  '+colour(true)+(n===4?'  →  '+colour(false):''),687,468,gold,29);
    if(n===2)txt(c,tr('加熱','Heat'),76,426,warm,24);
    if(n===3)txt(c,tr('冷卻','Cooling'),76,426,ice,24);
  });
  const scene=H.scenes.get('salt');
  scene.reset=()=>{cobalt=false;ready=false};
  scene.controls=({step,time,playing})=>{
    ready=step===2||step===1&&!playing&&time>=scene.starts[2];
    $('rehydrate').disabled=!ready;
    $('copper').classList.toggle('active',!cobalt);
    $('cobalt').classList.toggle('active',cobalt);
    $('chemStatus').textContent=substance()+' · '+(ready?tr('脫水完成，冷卻後可加水。','Dehydration complete. Cool, then add water.'):
      step===1?tr('觀察晶體顏色和管壁。','Watch the colour and tube wall.'):
      step===3?tr('加水後，觀察原來的顏色是否恢復。','Check whether the original colour returns.'):
      tr('選一種含水鹽加熱，再試著讓顏色恢復。','Heat one salt, then try to restore its original colour.'));
  };
  function heat(other){cobalt=other;H.seek(1);H.focus()}
  $('copper').onclick=()=>heat(false);
  $('cobalt').onclick=()=>heat(true);
  $('rehydrate').onclick=()=>{if(ready){H.seek(3);H.focus()}};
})();
