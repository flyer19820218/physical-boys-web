/* Shared 960 × 540 diagram. Spatial axes always have equal scales. */
window.P06 = (() => {
  'use strict';
  const {COL,rgba,lerp,arrow}=W5;
  const {white:w,dim:d,teal:b,yellow:y,coral:o,green:g}=COL;
  const rad=deg=>deg*Math.PI/180;
  const num=(v,n=2)=> (Math.abs(v)<.5*10**(-n)?0:v).toFixed(n).replace('-','−');
  const phase=(p,start=0,end=.84)=>Math.min(1,Math.max(0,(p-start)/(end-start)));
  function fitText(c,s,x,z,size=26,col=w,max=900,align='center'){
    c.save(); c.textAlign=align; c.textBaseline='middle'; c.fillStyle=col;
    do { c.font='600 '+size+'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
      if(c.measureText(s).width<=max || size<=22) break;
      size--;
    } while(size>=22);
    c.fillText(s,x,z); c.restore();
  }
  function line(c,x,z,X,Z,col=d,lw=2,dash=false){
    c.save();c.strokeStyle=col;c.lineWidth=lw;
    if(dash)c.setLineDash([6,6]);
    c.beginPath();c.moveTo(x,z);c.lineTo(X,Z);c.stroke();c.restore();
  }
  function vec(c,x,z,X,Z,col,lw=4){
    const len=Math.hypot(X-x,Z-z);
    if(len>1)arrow(c,x,z,X,Z,col,lw,Math.min(len*.65,14));
  }
  function dot(c,x,z,col,r=6){
    c.beginPath();c.arc(x,z,r,0,2*Math.PI);c.fillStyle=col;c.fill();
  }
  function board(c,title,footer){
    fitText(c,title,480,58,30);
    line(c,585,105,585,426,rgba(d,.28),2);
    line(c,35,463,925,463,rgba(d,.34),2);
    fitText(c,footer,480,498,28,y,890);
    return (row,s,col=w,size=27)=>fitText(c,s,768,127+row*58,size,col,342);
  }
  const mount=(name,draw,steps=[5,5,5,5])=>W5.register(name,{canvas:'cvs-'+name,steps,draw});

  // Reveal both rows in the same columns, then extract the frequency and period.
  function matchPeriod(c,p,pendulum){
    const x=pendulum?'s':'x',om=pendulum?'ω₀':'ω',T=pendulum?'T₀':'T';
    const ratio=pendulum?'g/ℓ':'k/m',inverse=pendulum?'ℓ/g':'m/k';
    const factor=pendulum?'9.8':'25',seconds=num(tau/Math.sqrt(pendulum?G:25),3);
    const show=(start,fn)=>{
      const a=phase(p,start,start+.08);
      if(!a)return;
      c.save();c.globalAlpha=a;c.translate(0,8*(1-a));fn();c.restore();
    };
    const row=(z,label,k)=>{
      fitText(c,label,215,z,25,w,344);
      fitText(c,'a',pendulum?435:446,z,34);
      if(pendulum)fitText(c,'t',451,z+10,22);
      fitText(c,'= −',502,z,34);
      fitText(c,k,635,z,36,y);
      fitText(c,x,759,z,36,b);
    };
    fitText(c,tr('位移相同，哪兩個係數必須相等？','Same displacement. Which factors must match?'),480,64,30);
    row(130,tr('簡諧運動','Simple harmonic motion'),om+'²');
    show(.06,()=>row(198,pendulum?tr('小角度單擺','Small-angle pendulum'):tr('水平彈簧','Horizontal spring'),ratio));
    show(.18,()=>{
      W5.rr(c,568,99,134,130,12);c.strokeStyle=y;c.lineWidth=3;c.stroke();
      line(c,52,247,908,247,rgba(d,.36),2);
    });
    show(.27,()=>{
      fitText(c,tr('取正的平方根','Take the positive root'),200,292,24,d,320);
      fitText(c,om+'² = '+ratio+'    ⇒    '+om+' = √('+ratio+')',635,292,30,y,518);
    });
    show(.45,()=>{
      fitText(c,tr('一個週期的相位差為 2π','One cycle spans 2π'),200,360,24,d,320);
      fitText(c,T+' = 2π/'+om+' = 2π/√('+ratio+')',635,360,30,w,518);
    });
    show(.60,()=>{
      fitText(c,tr('根號內取倒數','Use the reciprocal'),200,422,24,d,320);
      fitText(c,T+' = 2π√('+inverse+')',635,422,32,g);
    });
    show(.75,()=>{
      const given=pendulum?'ℓ = 1 m    g = 9.8 m/s²':'m = 1 kg    k = 25 N/m';
      fitText(c,given+'      '+T+' = 2π/√'+factor+' s ≈ '+seconds+' s',480,495,26,w,900);
    });
  }
  const pi=Math.PI,tau=2*pi,G=9.8;
  function arc(c,x,z,r,a,h,col=d,lw=3){
    c.beginPath();c.arc(x,z,r,a,h,h<a);c.strokeStyle=col;c.lineWidth=lw;c.stroke();
  }
  const ring=(c,x,z,r)=>arc(c,x,z,r,0,tau,rgba(d,.55),2);
  function curve(c,end,at,col,lw=3,dashed=false){
    c.save();c.strokeStyle=col;c.lineWidth=lw;c.beginPath();
    if(dashed)c.setLineDash([7,6]);
    const n=Math.max(2,Math.ceil(300*end));
    for(let i=0;i<=n;i++)c.lineTo(...at(i*end/n));
    c.stroke();c.restore();
  }
  // q is bottom speed squared divided by gr. Stop at the first failed constraint.
  function limit(q){
    if(q<=2)return {kind:'turn',end:Math.acos(1-q/2)};
    if(q<5)return {kind:'slack',end:Math.acos((2-q)/3)};
    return {kind:'loop',end:tau};
  }
  function atAngle(q,a,r=1){
    const h=r*(1-Math.cos(a)),v2=G*(r*q-2*h);
    return {h,v:Math.sqrt(Math.max(0,v2)),tension:Math.max(0,v2/r+G*Math.cos(a))};
  }
  // Invert t(θ) = ∫ r/v dθ for the three reference launches at r = 1 m.
  const tables=new Map();
  function angleAt(q,f,end=limit(q).end){
    const key=q+":"+end;
    if(!tables.has(key)){
      const n=1200,dx=end/n,ts=[0];
      for(let i=1;i<=n;i++)ts.push(ts[i-1]+dx/atAngle(q,(i-.5)*dx).v);
      tables.set(key,{ts,dx,n});
    }
    const {ts,dx,n}=tables.get(key),time=ts[n]*f;
    let l=0,h=n;
    while(h-l>1){let m=(l+h)>>1;if(ts[m]<time)l=m;else h=m}
    return dx*(l+(time-ts[l])/(ts[h]-ts[l]));
  }
  function orbit(c,x,z,r,a){
    ring(c,x,z,r);line(c,x,z-r-9,x,z+r+9,rgba(d,.42),2,true);
    line(c,x-r-9,z,x+r+9,z,rgba(d,.42),2,true);
    arc(c,x,z,r,pi/2,pi/2-a,rgba(b,.8),4);
    const X=x+r*Math.sin(a),Z=z+r*Math.cos(a);
    line(c,x,z,X,Z,w,3);dot(c,x,z,d,5);dot(c,X,Z,y,10);
    return [X,Z];
  }
  // Integrate θ'' = −sin θ in dimensionless time t√(g/ℓ), from rest.
  // The first zero crossing gives a quarter period by symmetry.
  const swings=new Map();
  function swing(deg){
    if(swings.has(deg))return swings.get(deg);
    const step=.002,initial=rad(deg),values=[initial];
    let a=initial,v=0,quarter=0;
    for(let i=1;i<=4000;i++){
      const k1=-Math.sin(a),v2=v+step*k1/2,k2=-Math.sin(a+step*v/2);
      const v3=v+step*k2/2,k3=-Math.sin(a+step*v2/2),v4=v+step*k3,k4=-Math.sin(a+step*v3);
      const prev=a;
      a+=step*(v+2*v2+2*v3+v4)/6;
      v+=step*(k1+2*k2+2*k3+k4)/6;
      if(!quarter&&a<=0)quarter=step*(i-1+prev/(prev-a));
      values.push(a);
    }
    const result={period:4*quarter,theta(t){
      const j=(t%(4*quarter))/step,i=Math.floor(j);
      return lerp(values[i],values[i+1],j-i);
    }};
    swings.set(deg,result);return result;
  }
  return {w,d,b,y,o,g,rad,num,phase,lerp,rgba,t:fitText,line,vec,dot,board,mount,matchPeriod,arc,pi,tau,G,ring,curve,limit,atAngle,angleAt,orbit,swing};
})();
