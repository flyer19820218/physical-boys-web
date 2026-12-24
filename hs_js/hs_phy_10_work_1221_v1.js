(()=>{
  'use strict';
  const {w,d,b,y,o,g,k,rgba,num,phase,fitText:t,line,vec,dot,board,mount,ground,cart,ball,axes,sg}=P10;
  const RAD=Math.PI/180;
  mount('work',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('只有沿著位移的分力作功','Only the component along the displacement does work'),tr('功隨夾角變化：正、零、負','Work changes with angle: positive, zero, negative'),tr('各力的功可以相加','The work of each force can be added'),tr('重力作功只看高度差','Gravity’s work depends only on height'),][n-1],
      ['W = F d cosθ = F · d','W = 500 cosθ（F = 50 N，d = 10 m）','ΣW = W₁ + W₂ + W₃ + …','W重力 = − m g h'][n-1]);
    if(n===1){
      ground(c,380);
      const dx=170*q,x0=170+dx;
      cart(c,x0,380,110,70,'m',b);
      const px=x0+55,pz=345,L=150;
      vec(c,px,pz,px+L*Math.cos(37*RAD),pz-L*Math.sin(37*RAD),y,6);
      line(c,px,pz,px+L*Math.cos(37*RAD),pz,rgba(g,.9),4,true);line(c,px+L*Math.cos(37*RAD),pz,px+L*Math.cos(37*RAD),pz-L*Math.sin(37*RAD),rgba(o,.9),4,true);
      t(c,'F',px+L*Math.cos(37*RAD)+20,pz-L*Math.sin(37*RAD)-6,26,y,40);
      t(c,'F∥',px+L*Math.cos(37*RAD)/2,pz+24,22,g,60);t(c,'F⊥',px+L*Math.cos(37*RAD)+30,pz-L*Math.sin(37*RAD)/2,22,o,60);
      t(c,'θ = 37°',px+58,pz-18,22,w,100);
      vec(c,200,424,200+dx*.0+170,424,d,3);t(c,'d = 10 m',285,447,22,d,120);
      row(0,'F = 50 N　θ = 37°',y,26);row(1,'F∥ = F cosθ = 40 N',g,26);row(2,'F⊥ = F sinθ = 30 N',o,26);
      row(3,tr('位移 d = 10 m','Displacement d = 10 m'),w,26);row(4,'W = 40 × 10 = 400 J',y,28);row(5,tr('F⊥ 垂直位移，不作功','F⊥ is perpendicular: no work'),d,23);
      return;
    }
    if(n===2){
      const X0=80,Z0=268,sx=2.4,sz=.3;
      line(c,X0,Z0,X0+180*sx,Z0,d,2);line(c,X0,Z0-190,X0,Z0+190,d,2);
      c.save();c.beginPath();for(let a=0;a<=180;a+=2){const X=X0+a*sx,Z=Z0-500*Math.cos(a*RAD)*sz;a?c.lineTo(X,Z):c.moveTo(X,Z)}c.strokeStyle=b;c.lineWidth=4;c.stroke();c.restore();
      [0,90,180].forEach(a=>{line(c,X0+a*sx,Z0-4,X0+a*sx,Z0+6,d,2);t(c,a+'°',X0+a*sx,Z0+(a===90?-16:24),22,d,50)});
      t(c,'W（J）',X0+34,Z0-196,22,d,90);t(c,'+500',X0-32,Z0-150,20,d,60);t(c,'−500',X0-32,Z0+150,20,d,60);
      const a=180*q,W=500*Math.cos(a*RAD);
      dot(c,X0+a*sx,Z0-W*sz,y,9);line(c,X0+a*sx,Z0,X0+a*sx,Z0-W*sz,rgba(y,.6),2,true);
      row(0,'θ = '+num(a,0)+'°',w,28);row(1,'cosθ = '+num(Math.cos(a*RAD),2),b,26);
      row(2,'W = '+sg(W,0)+' J',Math.abs(W)<8?w:W>0?g:o,30);
      row(3,tr('θ < 90°：正功','θ < 90°: positive'),g,25);row(4,tr('θ = 90°：不作功','θ = 90°: zero'),w,25);row(5,tr('θ > 90°：負功','θ > 90°: negative'),o,25);
      return;
    }
    if(n===3){
      ground(c,380);
      const dx=150*q,x0=190+dx;
      cart(c,x0,380,110,70,'6 kg',b);
      const px=x0+55,pz=345;
      vec(c,px,pz,px+110,pz-80,y,6);t(c,'F = 50 N',px+138,pz-92,22,y,100);
      vec(c,x0-55,360,x0-120,360,o,6);t(c,'f = 10 N',x0-98,332,22,o,100);
      row(0,tr('F 的功：+400 J','Work by F: +400 J'),y,26);row(1,tr('摩擦力 f：−100 J','Friction f: −100 J'),o,26);
      row(2,tr('重力、正向力：0','Gravity, normal force: 0'),d,25);
      row(3,'ΣW = +300 J',g,30);row(4,'ΣF<sub>x</sub> d = (40 − 10)(10)'.replace(/<\/?sub>/g,''),w,24);row(5,'= 300 J',g,26);
      const bw=[[400,y],[-100,o],[300,g]];
      bw.forEach(([v,col],i)=>{const x=60+i*90,h=v*.2*phase(p,0,.7);c.fillStyle=rgba(col,.45);c.fillRect(x,v>=0?250-h:250,60,Math.abs(h));c.strokeStyle=col;c.lineWidth=3;c.strokeRect(x,v>=0?250-h:250,60,Math.abs(h))});
      line(c,50,250,330,250,d,2);
      return;
    }
    const bx=80,bz=380,hz=200,Lx=312;
    line(c,bx,bz,bx+Lx,bz,d,3);line(c,bx+Lx,bz,bx+Lx,bz-180,rgba(d,.5),2,true);
    line(c,bx,bz,bx+Lx,bz-180,w,4);
    t(c,'30°',bx+52,bz-12,22,d,60);t(c,'h = 3 m',bx+Lx-45,bz-40,22,y,80);
    const s=phase(p,0,.9);
    ball(c,bx+Lx*s,bz-180*s-16,16,b);
    line(c,470,bz,470,bz-180,rgba(d,.5),2,true);ball(c,470,bz-180*s-16,16,o);
    t(c,tr('斜面 6 m','slope 6 m'),bx+160,bz-110,22,b,100);t(c,tr('垂直 3 m','vertical 3 m'),515,bz-90,22,o,110);
    row(0,'m = 2 kg　mg = 19.6 N',w,25);row(1,tr('斜面：沿坡分力 9.8 N','Slope: 9.8 N along it'),b,24);
    row(2,'W = −9.8 × 6 = −58.8 J',b,24);row(3,tr('垂直：19.6 N × 3 m','Vertical: 19.6 N × 3 m'),o,24);
    row(4,'W = −58.8 J',o,26);row(5,tr('路徑不同，功相同','Different path, same work'),g,25);
  });
})();
