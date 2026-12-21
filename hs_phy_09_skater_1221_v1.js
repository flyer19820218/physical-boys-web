(()=>{
  'use strict';
  const {w,d,b,y,o,g,rgba,num,phase,clamp,fitText:t,line,vec,dot,board,mount,arc}=P09;
  const PI=Math.PI,sm=u=>u*u*(3-2*u);
  /* 對 u∈[0,1] 的角速度函數積分，時間尺度 TT 秒 */
  const spinAng=(fn,s,TT=4,N=160)=>{let a=0;for(let i=0;i<N;i++){const u=s*(i+.5)/N;a+=fn(u)*TT*s/N}return a};
  const ZH=(v,k=0)=>num(v,k).replace('-','−');
  /* 俯視：中心 (x,z)、轉角 a、兩端重物半徑 r */
  function top(c,x,z,a,r,mr=14,col=b){
    dot(c,x,z,rgba(col,.35),26);c.save();c.strokeStyle=col;c.lineWidth=3;c.beginPath();c.arc(x,z,26,0,2*PI);c.stroke();c.restore();
    for(const s of [1,-1]){
      const px=x+s*r*Math.cos(-a),pz=z+s*r*Math.sin(-a);
      line(c,x,z,px,pz,w,5);dot(c,px,pz,o,mr);
    }
  }
  mount('skater',(c,{n,p})=>{
    const q=phase(p);
    const row=board(c,[tr('收手：I 變小，ω 變大','Pull in the arms: smaller I, larger ω'),tr('守恆條件：外力矩為零','The condition: no external torque'),tr('拉近重物：L 不變，拉力在作功','Pull weights inward: L fixed, the pull does work'),tr('轉盤版的黏合碰撞','A rotational sticky collision')][n-1],
      ['I₁ ω₁ = I₂ ω₂','τ外 = 0　⇒　L = I ω = 定值','L = 2mr²ω 不變　　W = ΔK','I₁ω₁ + I₂ω₂ = (I₁ + I₂) ω′'][n-1]);
    if(n===1){
      const rr=u=>u<.3?100:u>.55?58:100-42*sm((u-.3)/.25),I=u=>1+3*(rr(u)/100)**2,om=u=>8/I(u);
      const a=spinAng(om,q),r=rr(q);
      top(c,230,270,a,r,15);
      t(c,tr('俯視','Top view'),230,128,22,d,100);
      t(c,'I = '+num(I(q),1)+'　ω = '+num(om(q),1),230,404,24,y,300);
      row(0,tr('手伸開：I = 4，ω = 2','Arms out: I = 4, ω = 2'),w,25);row(1,'L = Iω = 8',g);row(2,tr('手收回：I = 2','Arms in: I = 2'),w);
      row(3,'ω = L ÷ I = 4 rad/s',g,25);row(4,tr('K：8 J → 16 J','K: 8 J → 16 J'),o);row(5,tr('多的 8 J 來自肌肉作功','The extra 8 J is muscle work'),w,22);
      return;
    }
    if(n===2){
      const ox=90,oz=395,sx=78,sy=24;
      line(c,ox,oz,ox+440,oz,d,2);line(c,ox,oz,ox,oz-255,d,2);
      t(c,'I (kg·m²)',ox+440,oz+26,21,d,120,'right');t(c,'ω (rad/s)',ox+10,oz-266,21,d,130,'left');
      for(const i of [1,2,4])t(c,String(i),ox+i*sx,oz+22,20,d,30);
      for(const v of [2,4,8])t(c,String(v),ox-8,oz-v*sy,20,d,30,'right');
      c.save();c.strokeStyle=y;c.lineWidth=4;c.beginPath();
      for(let i=0;i<=120;i++){const I=.8+4.6*i/120,X=ox+I*sx,Z=oz-8/I*sy;i?c.lineTo(X,Z):c.moveTo(X,Z)}c.stroke();c.restore();
      const stops=[[4,2],[2,4],[1,8]];
      stops.forEach(([I,om],i)=>{if(q>i*.3||i===0){dot(c,ox+I*sx,oz-om*sy,g,9);t(c,'('+I+', '+om+')',ox+I*sx+14,oz-om*sy-16,21,g,100,'left')}});
      row(0,tr('τ外 = 0','External torque = 0'),w);row(1,tr('冰面光滑，重力與支持力抵消','Smooth ice; weight and support cancel'),w,21);row(2,'L = Iω = 8',g);
      row(3,tr('I：4 → 2 → 1','I: 4 → 2 → 1'),y);row(4,tr('ω：2 → 4 → 8','ω: 2 → 4 → 8'),y);row(5,tr('ω 與 I 成反比','ω is inversely proportional to I'),g,23);
      return;
    }
    if(n===3){
      const rr=u=>u<.25?100:u>.65?50:100-50*sm((u-.25)/.4),I=u=>2*(rr(u)/100)**2,om=u=>4/I(u);
      const a=spinAng(om,q,3),r=rr(q),F=(r/100)*om(q)**2;
      line(c,230,270,230+r*Math.cos(-a),270+r*Math.sin(-a),w,5);line(c,230,270,230-r*Math.cos(-a),270-r*Math.sin(-a),w,5);
      for(const s of [1,-1]){
        const px=230+s*r*Math.cos(-a),pz=270+s*r*Math.sin(-a);
        dot(c,px,pz,o,15);
        const f=Math.min(70,F*1.5);vec(c,px,pz,px-s*f*Math.cos(-a),pz-s*f*Math.sin(-a),g,5);
      }
      dot(c,230,270,w,9);
      t(c,'r = '+num(r/100,2)+' m',230,404,23,y,200);
      t(c,'ω = '+num(om(q),1),420,200,24,y,150);t(c,'F = '+num(F,0)+' N',420,240,24,g,150);
      row(0,tr('兩個 1 kg 重物','Two 1 kg weights'),w);row(1,tr('r：1.0 → 0.5 m','r: 1.0 → 0.5 m'),w);row(2,tr('I = 2mr²：2 → 0.5','I = 2mr²: 2 → 0.5'),y,25);
      row(3,tr('ω：2 → 8 rad/s','ω: 2 → 8 rad/s'),y);row(4,tr('每條繩 F：4 → 32 N','Each cord F: 4 → 32 N'),g,24);row(5,tr('K：4 J → 16 J，W = 12 J','K: 4 → 16 J, W = 12 J'),o,22);
      return;
    }
    const merged=q>.62,mv=sm(clamp((q-.35)/.27)),omA=u=>u<.62?6:4;
    const a=spinAng(omA,q,3.4),aB=merged?a:0,bx=460-230*mv;
    c.save();c.strokeStyle=b;c.lineWidth=5;c.beginPath();c.arc(230,280,86,0,2*PI);c.stroke();c.restore();
    for(let i=0;i<3;i++){const A=-a+i*2*PI/3;line(c,230,280,230+86*Math.cos(A),280+86*Math.sin(A),rgba(b,.8),3)}
    c.save();c.fillStyle=rgba(o,.22);c.strokeStyle=o;c.lineWidth=5;c.beginPath();c.arc(bx,280,56,0,2*PI);c.fill();c.stroke();c.restore();
    for(let i=0;i<3;i++){const A=-aB+i*2*PI/3;line(c,bx,280,bx+56*Math.cos(A),280+56*Math.sin(A),rgba(o,.9),3)}
    if(merged)t(c,'A + B  I = 6',230,170,23,y,200);else{t(c,'A  I = 4',230,170,23,b,140);t(c,'B  I = 2',bx,204,23,o,140)}
    t(c,merged?'ω′ = 4 rad/s':'ω = 6 rad/s',230,404,24,y,240);
    row(0,tr('A：I = 4，ω = 6','A: I = 4, ω = 6'),b);row(1,tr('B：I = 2，靜止','B: I = 2, at rest'),o);row(2,tr('L = 24 = (4 + 2) ω′','L = 24 = (4 + 2) ω′'),g,25);
    row(3,'ω′ = 4 rad/s',g);row(4,tr('K：72 J → 48 J','K: 72 J → 48 J'),o);row(5,tr('損失 24 J（摩擦生熱）','24 J lost to friction'),o,23);
  });
})();
