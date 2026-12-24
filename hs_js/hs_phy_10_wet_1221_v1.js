(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,cart,ball,axes,sg}=P10;
  const F3=x=>2/3*x*(6-x),A3=x=>2*x*x-2/9*x*x*x;
  mount('wet',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('合力作的功 = 動能的改變量','Net work = change in kinetic energy'),tr('斜面滑下：重力正功、摩擦負功','Down a ramp: gravity positive, friction negative'),tr('用 F-x 圖面積算末速','Use the F–x area to find the final speed'),tr('彈簧把球彈出去','A spring launches a ball')][n-1],
      ['ΣW = ΔK = ½mv² − ½mv₀²','ΣW = 49 − 17.0 = 32.0 J','W = 24 J = ½ (3) v²','W = ½ k x² = ½ m v²'][n-1]);
    if(n===1){
      const z0=250;
      line(c,50,z0,560,z0,d,2);
      [[400,y,'F'],[-100,o,'f'],[300,g,'ΣW']].forEach(([v,col,lab],i)=>{
        const s=phase(p,i*.15,.5+i*.15),h=v*.3*s,x=90+i*130;
        c.fillStyle=rgba(col,.45);c.fillRect(x,v>=0?z0-h:z0,70,Math.abs(h));c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x,v>=0?z0-h:z0,70,Math.abs(h));
        t(c,lab,x+35,v>=0?z0+22:z0-14,22,col,70);t(c,sg(v,0)+' J',x+35,v>=0?z0-h-14:z0+Math.abs(h)+34,22,w,90);
      });
      ground(c,424);
      const s=phase(p,0,.9);cart(c,120+s*340,424,110,50,'6 kg',b);
      row(0,'ΣW = 400 − 100 = 300 J',y,25);row(1,'ΣW = ΔK = ½ m v²',w,26);row(2,'300 = ½ (6) v²',w,28);row(3,'v² = 100',w,28);row(4,'v = 10 m/s',g,30);row(5,tr('從靜止出發','Starts from rest'),d,24);
      return;
    }
    if(n===2){
      const bx=60,bz=400,Lx=286,Lz=165;
      line(c,bx,bz-Lz,bx+Lx,bz,w,4);line(c,bx,bz,bx+Lx,bz,d,3);line(c,bx,bz-Lz,bx,bz,rgba(d,.5),2,true);
      t(c,'30°',bx+Lx-52,bz-10,22,d,60);t(c,'L = 5 m',bx+130,bz-Lz/2-30,22,d,100);
      const s=phase(p,0,.9);
      ball(c,bx+Lx*s+4,bz-Lz*(1-s)-34,18,b);
      row(0,'m = 2 kg　μ = 0.2',w,25);row(1,'W<sub>g</sub> = mg sin30° · L = 49 J'.replace(/<\/?sub>/g,''),g,22);
      row(2,'f = μ m g cos30° = 3.40 N',o,22);row(3,'W<sub>f</sub> = −3.40 × 5 = −17.0 J'.replace(/<\/?sub>/g,''),o,22);
      row(4,'ΣW = 32.0 J = ½ (2) v²',y,24);row(5,'v = 5.66 m/s',g,30);
      return;
    }
    if(n===3){
      const X0=80,Z0=400,fx=x=>X0+x*70,fz=f=>Z0-f*34;
      axes(c,X0,Z0,450,260,'x（m）','F（N）');
      [0,2,4,6].forEach(x=>t(c,String(x),fx(x),Z0+22,20,d,40));
      const xe=6*q;
      c.save();c.beginPath();c.moveTo(fx(0),Z0);for(let i=0;i<=60;i++){const x=xe*i/60;c.lineTo(fx(x),fz(F3(x)))}c.lineTo(fx(xe),Z0);c.closePath();c.fillStyle=rgba(y,.35);c.fill();c.restore();
      c.save();c.beginPath();for(let i=0;i<=120;i++){const x=6*i/120;i?c.lineTo(fx(x),fz(F3(x))):c.moveTo(fx(x),fz(F3(x)))}c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      const W=A3(xe),v=Math.sqrt(2*W/3);
      row(0,'m = 3 kg　x = '+num(xe,1)+' m',w,24);row(1,'W = '+num(W,1)+' J',y,28);row(2,'v = √(2W / m) = '+num(v,2),g,26);
      row(3,tr('x = 6 m：W = 24 J','x = 6 m: W = 24 J'),y,25);row(4,'24 = ½ (3) v²',w,26);row(5,'v = 4 m/s',g,30);
      return;
    }
    const z0=380,sc=300;
    ground(c,z0);
    const s=q;
    let ballX,comp;
    if(s<.4){comp=.3*(1-s/.4);ballX=140-comp*sc*0+(.3-comp)*sc}else{comp=0;ballX=140+.3*sc+(s-.4)/.6*190}
    // wall
    c.fillStyle=rgba(d,.5);c.fillRect(70,z0-70,14,70);
    const spEnd=s<.4?ballX-18:140+.3*sc-18+0;
    c.save();c.beginPath();c.moveTo(84,z0-35);const segs=10,x1=Math.min(spEnd,ballX-18);for(let i=1;i<=segs;i++){c.lineTo(84+(x1-84)*i/segs,z0-35+(i%2?-14:14))}c.strokeStyle=k;c.lineWidth=4;c.stroke();c.restore();
    ball(c,ballX+4,z0-18,18,b);
    row(0,'k = 200 N/m　x = 0.3 m',w,24);row(1,'W = ½ k x² = 9 J',y,27);row(2,'m = 0.5 kg',w,26);
    row(3,'9 = ½ (0.5) v²',w,27);row(4,'v = 6 m/s',g,30);row(5,tr('離開彈簧後速率不變','Speed is constant after leaving'),d,23);
  });
})();
