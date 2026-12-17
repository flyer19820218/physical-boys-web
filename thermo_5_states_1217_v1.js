// The selected array index follows one intact molecule, including through phase changes.
(()=>{
  'use strict';
  const {ice,gold,mint,paper,warm,oval,line,box,glow,fitText:txt}=Heat5,W=Water5;
  const steps=[
    ['冰晶','Ice','在原位附近振動','Vibrates in place'],
    ['熔化','Melting','晶格逐漸鬆開','The lattice breaks up'],
    ['液態水','Liquid water','鄰近分子互相滑動','Neighbours slide past'],
    ['汽化','Vaporization','氣泡裡也有水分子','Vapour fills the bubbles'],
    ['水蒸氣','Water vapour','壓縮後間距變小','Less space when compressed']
  ];
  let frame;
  Heat5.register('states',W.DUR,(c,{n,t,u})=>{
    const f=frame=W.frameAt(t),m=f.tracked,s=steps[n-1];
    c.save();c.translate(-32,10);c.scale(.97,.97);
    W.vessel(c,f,{lit:n>1&&n<5,track:true,piston:n===5,stand:true});
    // Leave a fading, time-based trail that also reproduces on a step jump.
    if(n>=2){
      const dt=m.st==='gas' ? .027 : .11;
      c.save();
      for(let j=1;j<=12;j++){
        const q=W.frameAt(t-j*dt).tracked;
        const dist=Math.hypot(q.x-m.x,q.y-m.y);
        if(dist<21)continue;
        c.globalAlpha=(13-j)/15;
        oval(c,q.x,q.y,3,3,gold);
      }
      c.restore();
    }
    if(n===1){
      const v=W.VOID;
      oval(c,v.x,v.y,10,10,'#62d7ff44',ice,2);
      line(c,v.x,v.y-10,v.x,198,ice,2);
      txt(c,tr('空隙','Gap'),v.x,174,ice,26);
    }
    if(n===5&&u>1&&u<6)arrow(c,180,f.piston-100,180,f.piston-40,warm,5);
    c.restore();
    txt(c,tr(s[0],s[1]),702,69,ice,34);
    const bubble=f.molecules.find(m=>m.st==='bub');
    if(n===4&&bubble){
      const bx=bubble.x*.97-32,by=bubble.y*.97+10;
      oval(c,bx,by,25,25,null,ice,3);
      line(c,bx+23,by-12,492,268,ice,2);
      txt(c,tr('氣泡','Bubble'),497,245,ice,23);
    }
    txt(c,n===4&&u<4.6?tr('蒸發從液面發生','Evaporation at the surface'):tr(s[2],s[3]),702,113,paper,26,448);
    // Magnification centred on the ring, with the same orientation and neighbours.
    const x=702,y=265,r=120;
    oval(c,x,y,r,r,'#092020',gold,3);
    c.save();c.clip();c.translate(x,y);c.scale(3.6,3.6);c.translate(-m.x,-m.y);
    c.save();c.globalAlpha=.11;W.drawInner(c,f.molecules,f,false);c.restore();
    W.drawMol(c,m.x,m.y,m.th);c.restore();
    oval(c,x,y,r,r,null,gold,3);
    txt(c,tr('黃圈內的分子','Molecule in the ring'),x,415,gold,24);
    txt(c,'H₂O',x,460,paper,37);
    txt(c,tr('2 個氫原子 ＋ 1 個氧原子','2 H atoms + 1 O atom'),x,504,ice,23);
    const phase=m.st==='ice'?tr('固態','Solid'):m.st==='liq'?tr('液態','Liquid'):tr('氣態','Gas');
    box(c,20,57,188,46,13,'#09211f',gold);
    txt(c,tr('黃圈','Ring')+' · '+phase,114,81,gold,24,174);
  });
  const scene=Heat5.scenes.get('states');
  scene.reset=()=>W.track(Math.floor(W.N*.56));
  scene.canvas.addEventListener('click',e=>{
    if(!frame||document.body.classList.contains('mode-teacher'))return;
    const r=scene.canvas.getBoundingClientRect(),x=((e.clientX-r.left)*960/r.width+32)/.97,y=((e.clientY-r.top)*540/r.height-10)/.97;
    let best=35;
    frame.molecules.forEach((m,i)=>{
      const d=Math.hypot(m.x-x,m.y-y);
      if(d<best){best=d;W.track(i)}
    });
    Heat5.render();
  });
})();
