/* ==================================================================
   cells_shapes_0101_v1.js｜細胞與玻片製作：共用畫筆＋「看形狀，想功能」動態示意＋「操作模型」（2027-01-01）
   ・CellsKit：畫布解析度、字級換算、滑順函式（本課兩支新動畫共用）
   ・CellsShapes.create(canvas)：五種細胞的動態示意，外部每幀呼叫 tick(dt)
   ・CellsStructure.draw：動植物細胞操作模型（構造位置沿用 CellsDrawV1.parts，不改）
   不改 cells_draw_v1.js 的構造座標與肌肉長度公式（長 560−170p、面積守恆）。
   ================================================================== */
(function(root){
'use strict';
const TAU=Math.PI*2;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t;
const ease=p=>{p=clamp(p,0,1);return p*p*(3-2*p);};
const seg=(t,a,b)=>clamp((t-a)/(b-a),0,1);
const isEn=()=>document.documentElement.lang==='en';
const tr=(zh,en)=>isEn()?en:zh;
const FONT="'Noto Sans TC',sans-serif";
const rnd=i=>{const s=Math.sin(i*127.1+11.7)*43758.5453;return s-Math.floor(s);};
/* 依顯示大小決定畫布解析度；回傳 {c, scale(顯示px/畫布單位), dpr} */
function fit(cv,W,H,cap=2.2){
  const r=cv.getBoundingClientRect(),scale=r.width?r.width/W:1;
  const k=clamp(scale*(root.devicePixelRatio||1),1,cap),w=Math.round(W*k),h=Math.round(H*k);
  if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  const c=cv.getContext('2d');c.setTransform(w/W,0,0,h/H,0,0);
  return {c,scale:scale/(root.__tvZoom||1),k}; // 字級以 CSS px 計，電視放大時字也跟著放大
}
const fontPx=(scale,css,min=22,max=44)=>clamp(css/Math.max(.2,scale),min,max);
function bake(w,h,k,fn){const n=document.createElement('canvas');n.width=Math.ceil(w*k);n.height=Math.ceil(h*k);const c=n.getContext('2d');c.scale(k,k);fn(c);return n;}
function wrap(c,text,maxW){ // 先照寬度斷行，再讓各行長度接近，不留孤字
  const a=wrap0(c,text,maxW);if(a.length<2)return a;for(let f=1.04;f<1.5;f+=.06){const b=wrap0(c,text,Math.min(maxW,c.measureText(text).width/a.length*f));if(b.length<=a.length)return b;}return a;
}
function wrap0(c,text,maxW){
  const parts=/[\u4e00-\u9fff]/.test(text)?text.match(/（[^）]{1,4}|[\s\S]/g):text.match(/\S+\s*/g)||[text],out=[];let line='';
  for(const p of parts){if(c.measureText(line+p).width>maxW&&line){if('，。：；！？、）'.includes(p)){out.push(line+p);line='';continue;}out.push(line.trimEnd());line=p;}else line+=p;}
  if(line)out.push(line);return out;
}
function tag(c,text,x,y,px,o={}){
  c.save();c.font=`700 ${px}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';
  const lines=wrap(c,text,o.maxW||9999),w=Math.max(...lines.map(l=>c.measureText(l).width))+px*.8,h=lines.length*px*1.28+px*.3;
  if(o.W)x=clamp(x,w/2+6,o.W-w/2-6);if(o.H)y=clamp(y,h/2+6,o.H-h/2-6);
  c.globalAlpha*=o.alpha==null?1:o.alpha;
  if(o.box!==false){c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,px*.35);c.fillStyle=o.bg||'rgba(11,26,21,.78)';c.fill();if(o.edge){c.strokeStyle=o.edge;c.lineWidth=2;c.stroke();}}
  c.fillStyle=o.col||'#f6f3ea';lines.forEach((l,i)=>c.fillText(l,x,y+(i-(lines.length-1)/2)*px*1.28+px*.04));
  c.restore();return {w,h};
}
function glowSprite(rgb){return bake(64,64,1,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.22,`rgba(${rgb},.85)`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.fillRect(0,0,64,64);});}
function radial(c,x,y,r,stops,fx=-.3,fy=-.35){const g=c.createRadialGradient(x+r*fx,y+r*fy,r*.05,x,y,r);stops.forEach(s=>g.addColorStop(s[0],s[1]));return g;}
root.CellsKit={TAU,clamp,lerp,ease,seg,isEn,tr,FONT,rnd,fit,fontPx,bake,wrap,tag,glowSprite,radial};

/* 沿折線取點 */
function track(pts){const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));
  const T=L.at(-1);return q=>{const d=clamp(q,0,1)*T;let i=1;while(i<L.length-1&&L[i]<d)i++;const f=(d-L[i-1])/(L[i]-L[i-1]||1);return [lerp(pts[i-1][0],pts[i][0],f),lerp(pts[i-1][1],pts[i][1],f)];};}

const W=900,H=520;
/* ── 神經細胞：沿用原構造圖（assets/biology/neuron_long_fibers_1011_v2.png）── */
const N={w:880,x:10,y:104,k:880/2098};
const NP=a=>track(a.map(p=>[N.x+p[0]*N.k,N.y+p[1]*N.k]));
const BODY=[1730,367];
const dend=[
  [[1435,140],[1500,197],[1535,243],[1620,295],BODY],[[1800,45],[1745,120],[1740,190],[1738,280],BODY],
  [[2060,235],[1980,255],[1890,290],[1810,325],BODY],[[2050,558],[1932,503],[1860,450],[1800,405],BODY],
  [[1915,688],[1830,622],[1760,530],[1740,450],BODY],[[1364,201],[1475,230],[1535,243],[1620,295],BODY]].map(NP);
const axon=NP([BODY,[1650,408],[1570,440],[1510,460],[1415,487],[1350,501],[1300,510],[1200,521],[1100,522],[1000,514],[900,496],[800,471],[700,444],[600,422],[500,412],[400,418],[300,438],[200,473],[140,515]]);
const term=[[[140,515],[100,535],[55,530]],[[140,515],[100,535],[28,567]],[[140,515],[122,550],[68,597]],[[140,515],[118,570],[81,630]],[[140,515],[120,565],[116,612]],[[140,515],[122,565],[135,600],[165,618]]].map(NP);

/* ── 紅血球：真實雙凹曲面（Evans–Fung 厚度）逐像素打光，先算好各傾角 ── */
const RB={n:32,size:190,frames:[]};
function rbcFrame(i){
  if(RB.frames[i])return RB.frames[i];
  const S=RB.size,b=i/RB.n*Math.PI,cb=Math.cos(b),sb=Math.sin(b);
  const F=(x,y,z)=>{const r2=x*x+y*y;if(r2>=1)return Math.abs(z)+Math.sqrt(r2)-1+.001;const h=.5*Math.sqrt(1-r2)*(.207+2.003*r2-1.123*r2*r2);return Math.abs(z)-h;};
  const mk=()=>{const n=document.createElement('canvas');n.width=n.height=S;return n;};
  const A=mk(),B=mk(),ca=A.getContext('2d'),cb2=B.getContext('2d'),da=ca.createImageData(S,S),db=cb2.createImageData(S,S);
  const lx=-.45,ly=-.62,lz=.64;
  for(let py=0;py<S;py++)for(let px=0;px<S;px++){
    const X=(px+.5)/S*2.12-1.06,Y=(py+.5)/S*2.12-1.06;if(X*X+Y*Y>1.02)continue;
    let hit=null,p=1.05;
    for(let j=0;j<52;j++){const zz=1.05-j*.041,x=X,y=Y*cb-zz*sb,z=Y*sb+zz*cb;if(F(x,y,z)<=0){let hi=p,lo=zz;for(let q=0;q<6;q++){const m=(hi+lo)/2;if(F(X,Y*cb-m*sb,Y*sb+m*cb)<=0)lo=m;else hi=m;}hit=lo;break;}p=zz;}
    if(hit==null)continue;
    const x=X,y=Y*cb-hit*sb,z=Y*sb+hit*cb,e=.02;
    let nx=F(x+e,y,z)-F(x-e,y,z),ny=F(x,y+e,z)-F(x,y-e,z),nz=F(x,y,z+e)-F(x,y,z-e);
    const wy=ny*cb+nz*sb,wz=-ny*sb+nz*cb,l=Math.hypot(nx,wy,wz)||1;nx/=l;const vy=wy/l,vz=wz/l;
    const dif=Math.max(0,nx*lx+vy*ly+vz*lz),rim=Math.pow(1-Math.max(0,vz),2.4),hx=lx,hy=ly,hz=lz+1,hl=Math.hypot(hx,hy,hz),sp=Math.pow(Math.max(0,(nx*hx+vy*hy+vz*hz)/hl),38);
    const v=.2+.86*dif+.2*rim,k=(py*S+px)*4,edge=clamp((1.0-Math.hypot(X,Y))*S/2.12+.6,0,1);
    const put=(d,R,G,Bv)=>{d.data[k]=Math.min(255,R*v+215*sp*.55);d.data[k+1]=Math.min(255,G*v+190*sp*.55);d.data[k+2]=Math.min(255,Bv*v+185*sp*.55);d.data[k+3]=255*edge;};
    put(da,150,26,46);put(db,226,48,42);
  }
  ca.putImageData(da,0,0);cb2.putImageData(db,0,0);
  return RB.frames[i]=[A,B];
}

function backdrop(c,a,b){const g=c.createRadialGradient(W*.5,H*.42,30,W*.5,H*.5,W*.62);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,0,W,H);}
function chloro(c,x,y,rx,ry,a){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.ellipse(0,0,rx,ry,0,0,TAU);c.fillStyle='#3f8f3f';c.fill();c.beginPath();c.ellipse(-rx*.15,-ry*.25,rx*.72,ry*.55,0,0,TAU);c.fillStyle='#7cc653';c.fill();c.fillStyle='#2f7434';for(let i=-1;i<2;i++){c.beginPath();c.ellipse(i*rx*.48,ry*.1,rx*.17,ry*.42,0,0,TAU);c.fill();}c.restore();}

function create(cv,opt={}){
  let type='neuron',t=0,amount=0,userMuscle=false,feature='',bg=null,bgKey='',guardWant=1,guardOpen=0,guardHold=0,scale=.6,k=1;
  const img=new Image();img.src='assets/biology/neuron_long_fibers_1011_v2.png';
  const glowY=glowSprite('255,214,90'),glowC=glowSprite('110,225,255');
  const dot=(c,s,x,y,r,a=1)=>{c.globalAlpha=a;c.drawImage(s,x-r,y-r,2*r,2*r);c.globalAlpha=1;};
  function background(c,key,fn){const kk=key+k.toFixed(2);if(bgKey!==kk){bg=bake(W,H,k,fn);bgKey=kk;}c.drawImage(bg,0,0,W,H);}

  function neuron(c,fs){
    background(c,'neuron'+img.complete,b=>{backdrop(b,'#1d3a44','#0e1f1e');for(let i=0;i<40;i++){b.fillStyle=`rgba(150,200,220,${.03+.05*rnd(i)})`;b.beginPath();b.arc(rnd(i+3)*W,rnd(i+90)*H,2+rnd(i+7)*9,0,TAU);b.fill();}if(img.complete&&img.naturalWidth)b.drawImage(img,N.x,N.y,N.w,749*N.k);});
    const T=7.6,u=t%T,go=seg(u,.2,1.5),ax=seg(u,1.7,4.6),te=seg(u,4.6,5.5);
    c.save();c.globalCompositeOperation='lighter';
    if(go>0&&go<1)dend.forEach((f,i)=>{const q=clamp(go*1.25-i*.04,0,1);if(q>0&&q<1)for(let j=0;j<7;j++){const p=f(q-j*.035);dot(c,glowC,p[0],p[1],13-j*1.4,.85-j*.11);}});
    const bodyP=[N.x+BODY[0]*N.k,N.y+BODY[1]*N.k],pulse=u>1.2&&u<2.5?Math.sin(seg(u,1.2,2.5)*Math.PI):0;
    if(pulse>0)dot(c,glowY,bodyP[0],bodyP[1],78,.55*pulse);
    if(ax>0&&ax<1)for(let j=0;j<16;j++){const q=ax-j*.011;if(q<0)break;const p=axon(q);dot(c,glowY,p[0],p[1],26-j*1.3,.5-j*.03);}
    if(te>0)term.forEach(f=>{const q=Math.min(1,te*1.5);if(te<.66)for(let j=0;j<5;j++){const p=f(q-j*.07);dot(c,glowY,p[0],p[1],14-j*2,.6-j*.11);}else{const p=f(1),m=seg(te,.66,1);dot(c,glowY,p[0],p[1],12+18*m,1-m);}});
    c.restore();
    if(feature){
      const a=feature==='fiber'?null:feature==='nucleus'?22:52,pul=.75+.25*Math.sin(t*4);c.strokeStyle=`rgba(255,224,102,${pul})`;c.lineWidth=4;
      if(a){c.beginPath();c.arc(bodyP[0],bodyP[1],a,0,TAU);c.stroke();}
      else{c.save();c.setLineDash([14,9]);c.lineWidth=3;for(const o of [-20,20]){c.beginPath();for(let i=0;i<=40;i++){const p=axon(.1+.9*i/40);i?c.lineTo(p[0],p[1]+o):c.moveTo(p[0],p[1]+o);}c.stroke();}c.restore();}
    }
    const y1=74,y2=H-56;
    if(u>.2&&u<1.7)tag(c,tr('許多突起接收訊息','Many extensions receive signals'),690,y1,fs,{W,H,col:'#9be8ff',alpha:ease(seg(u,.2,.5))});
    else if(u>=1.7&&u<4.6)tag(c,tr('長突起把訊息傳向遠方','The long extension carries the signal far away'),430,y2,fs,{W,H,col:'#ffe066',maxW:W-60});
    else if(u>=4.6&&u<6.9)tag(c,tr('末端傳給下一個細胞','The ends pass it to the next cell'),240,y2,fs,{W,H,col:'#ffe066',maxW:W-60,alpha:1-seg(u,6.5,6.9)});
  }

  function muscle(c,fs){
    background(c,'muscle',b=>backdrop(b,'#33282c','#141a19'));
    if(!userMuscle){const u=t%5.2;amount=100*(u<.8?0:u<2.2?ease(seg(u,.8,2.2)):u<3.2?1:u<4.6?1-ease(seg(u,3.2,4.6)):0);opt.onAmount&&opt.onAmount(amount);}
    const p=clamp(amount/100,0,1),len=560-170*p,h=108*560/len,cy=226,x0=150,x1=x0+len;
    /* 左端固定、右端拉動：兩端肌腱 */
    const bone=(x,dir)=>{c.save();c.translate(x,cy);c.scale(dir,1);const g=c.createLinearGradient(0,-120,0,120);g.addColorStop(0,'#f1e6cb');g.addColorStop(.5,'#dccaa1');g.addColorStop(1,'#8f7f5f');c.fillStyle=g;c.beginPath();c.moveTo(0,-104);c.bezierCurveTo(-30,-126,-64,-110,-62,-74);c.bezierCurveTo(-40,-50,-40,50,-62,74);c.bezierCurveTo(-64,110,-30,126,0,104);c.bezierCurveTo(14,70,14,-70,0,-104);c.fill();c.restore();
      const tg=c.createLinearGradient(0,cy-40,0,cy+40);tg.addColorStop(0,'#f3efe2');tg.addColorStop(1,'#a79f8d');c.fillStyle=tg;};
    bone(90,1);c.beginPath();c.moveTo(92,cy-30);c.quadraticCurveTo(140,cy-h*.3,x0+30,cy-h*.4);c.lineTo(x0+30,cy+h*.4);c.quadraticCurveTo(140,cy+h*.3,92,cy+30);c.fill();
    bone(x1+60,-1);c.beginPath();c.moveTo(x1+58,cy-30);c.quadraticCurveTo(x1+12,cy-h*.3,x1-30,cy-h*.4);c.lineTo(x1-30,cy+h*.4);c.quadraticCurveTo(x1+12,cy+h*.3,x1+58,cy+30);c.fill();
    /* 肌纖維本體：明暗橫紋；收縮時明帶變窄、暗帶不變 */
    const y=cy-h/2,shape=()=>{c.beginPath();c.moveTo(x0+16,y+h*.1);c.quadraticCurveTo(x0+40,y,x0+90,y);c.lineTo(x1-90,y);c.quadraticCurveTo(x1-40,y,x1-16,y+h*.1);c.quadraticCurveTo(x1+8,cy,x1-16,y+h*.9);c.quadraticCurveTo(x1-40,y+h,x1-90,y+h);c.lineTo(x0+90,y+h);c.quadraticCurveTo(x0+40,y+h,x0+16,y+h*.9);c.quadraticCurveTo(x0-8,cy,x0+16,y+h*.1);c.closePath();};
    c.save();shape();c.fillStyle='#d98a80';c.fill();c.clip();
    const n=28,s=len/n,A=11,bend=h*.07;
    for(let i=0;i<n;i++){const xx=x0+i*s+s/2;c.strokeStyle='#96363f';c.lineWidth=A;c.beginPath();c.moveTo(xx-bend*.4,y-4);c.quadraticCurveTo(xx+bend,cy,xx-bend*.4,y+h+4);c.stroke();const zx=x0+i*s;c.strokeStyle='rgba(92,28,40,.55)';c.lineWidth=1.4;c.beginPath();c.moveTo(zx-bend*.4,y-4);c.quadraticCurveTo(zx+bend,cy,zx-bend*.4,y+h+4);c.stroke();}
    c.strokeStyle='rgba(70,18,30,.28)';c.lineWidth=1.6;for(let i=1;i<8;i++){c.beginPath();c.moveTo(x0,y+h*i/8);c.lineTo(x1,y+h*i/8);c.stroke();}
    const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(60,12,24,.62)');g.addColorStop(.2,'rgba(255,214,200,.25)');g.addColorStop(.36,'rgba(255,240,232,.34)');g.addColorStop(.62,'rgba(120,30,40,.05)');g.addColorStop(1,'rgba(50,8,20,.72)');c.fillStyle=g;c.fillRect(x0-10,y,len+20,h);
    c.restore();
    for(let i=0;i<6;i++){const nx=x0+len*(i+.7)/6.4,ny=i%2?y+h-13:y+12;c.fillStyle='#5b3a72';c.beginPath();c.ellipse(nx,ny,17-4*p,6,0,0,TAU);c.fill();c.fillStyle='rgba(214,180,235,.55)';c.beginPath();c.ellipse(nx-4,ny-2,7,2,0,0,TAU);c.fill();}
    shape();c.strokeStyle='rgba(255,196,186,.6)';c.lineWidth=2.5;c.stroke();
    /* 長度比較 */
    const ry=cy+h/2+46;c.lineCap='round';c.strokeStyle='rgba(246,243,234,.35)';c.lineWidth=3;c.setLineDash([4,9]);c.beginPath();c.moveTo(x0,ry);c.lineTo(x0+560,ry);c.stroke();c.setLineDash([]);
    c.strokeStyle='#ffe066';c.lineWidth=5;c.beginPath();c.moveTo(x0,ry);c.lineTo(x1,ry);c.moveTo(x0,ry-11);c.lineTo(x0,ry+11);c.moveTo(x1,ry-11);c.lineTo(x1,ry+11);c.stroke();
    tag(c,p<.06?tr('舒張：細長','Relaxed: long and thin'):p>.9?tr('收縮：變短、變粗','Contracted: shorter and thicker'):tr('長度改變中','Length is changing'),440,H-48,fs,{W,H,col:'#ffe066'});
  }

  const drift=Array.from({length:9},(_,i)=>({x:rnd(i)*W,y:40+rnd(i+20)*(H-110),r:26+rnd(i+40)*26,v:16+rnd(i+60)*22,p:rnd(i+80)*RB.n,s:.6+rnd(i+5)*.9,a:rnd(i+9)*TAU}));
  let rbcNext=0;
  function redblood(c,fs){
    if(rbcNext<RB.n)rbcFrame(rbcNext++);
    background(c,'rbc',b=>{backdrop(b,'#5a2a28','#25100f');b.strokeStyle='rgba(240,150,130,.12)';b.lineWidth=40;b.beginPath();b.moveTo(0,8);b.bezierCurveTo(300,34,600,-10,W,14);b.moveTo(0,H-8);b.bezierCurveTo(300,H-36,600,H+8,W,H-14);b.stroke();});
    const u=t%9,oxy=u<3.4?ease(seg(u,1,3)):u<5.4?1:1-ease(seg(u,5.6,7.6));
    const ready=i=>RB.frames[i]||RB.frames[0];
    drift.forEach(d=>{const x=(d.x+t*d.v)%(W+140)-70,f=ready(Math.floor(d.p+t*d.s*2)%RB.n);if(!f)return;c.save();c.globalAlpha=.42;c.translate(x,d.y+Math.sin(t*.5+d.a)*9);c.rotate(d.a);c.drawImage(f[0],-d.r,-d.r,2*d.r,2*d.r);c.restore();});
    /* 主角：來回翻動，看得到正面凹陷與側面啞鈴形 */
    const tilt=(.36+.30*Math.sin(t*.55)),fi=clamp(Math.round(tilt*RB.n),0,RB.n-1),f=ready(fi),cx=330,cy=235,R=158;
    if(f){c.save();c.translate(cx,cy);c.rotate(-.18);c.drawImage(f[0],-R*1.06,-R*1.06,R*2.12,R*2.12);c.globalAlpha=oxy;c.drawImage(f[1],-R*1.06,-R*1.06,R*2.12,R*2.12);c.restore();}
    /* 氧氣進出 */
    for(let i=0;i<20;i++){const a=i/20*TAU+rnd(i)*.4,sy=.35+.6*Math.abs(Math.cos(tilt*Math.PI));let q,al;if(u<3.4){q=1-seg(u,.2+rnd(i+3)*1.2,1.6+rnd(i+3)*1.6);al=q>0?1:0;if(u<.2)al=0;al*=seg(u,0,.5);}else if(u>5.4){q=seg(u,5.5+rnd(i+3)*1.1,7.4+rnd(i+3)*1.3);al=q>0?1-seg(q,.75,1):0;}else al=0;
      if(al<=0)continue;const r=R*(.62+q*.78),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*lerp(sy,1,q);c.globalAlpha=al;c.fillStyle='#bff3ff';c.beginPath();c.arc(x-4,y,6,0,TAU);c.arc(x+4.5,y+1.5,6,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(x-6,y-2,2,0,TAU);c.fill();c.globalAlpha=1;}
    /* 右側：對切剖面 */
    const qx=700,qy=215,qr=120,prof=r=>.5*Math.sqrt(Math.max(0,1-r*r))*(.207+2.003*r*r-1.123*r**4);
    c.beginPath();for(let i=0;i<=60;i++){const r=-1+i/30,X=qx+r*qr,Y=qy-prof(r)*qr;i?c.lineTo(X,Y):c.moveTo(X,Y);}for(let i=60;i>=0;i--){const r=-1+i/30;c.lineTo(qx+r*qr,qy+prof(r)*qr);}c.closePath();
    c.fillStyle=`rgb(${lerp(140,214,oxy)|0},${lerp(34,56,oxy)|0},${lerp(52,50,oxy)|0})`;c.fill();c.strokeStyle='#ffb3a4';c.lineWidth=4;c.stroke();
    c.strokeStyle='#ffe066';c.fillStyle='#ffe066';c.lineWidth=3;for(const d of [-1,1]){c.beginPath();c.moveTo(qx,qy+d*74);c.lineTo(qx,qy+d*26);c.stroke();c.beginPath();c.moveTo(qx,qy+d*18);c.lineTo(qx-8,qy+d*32);c.lineTo(qx+8,qy+d*32);c.fill();}
    tag(c,tr('對切：中間薄、兩面凹','Cut in half: thin center, both sides concave'),qx,qy+150,fs*.94,{W,H,maxW:360});
    tag(c,u<3.6?tr('接上氧氣','Picking up oxygen'):u<5.4?tr('帶著氧氣前進','Carrying oxygen'):tr('放出氧氣','Releasing oxygen'),cx,H-46,fs,{W,H,col:'#bff3ff'});
  }

  function guard(c,fs,dt){
    guardHold+=dt;if(guardHold>4.2){guardHold=0;guardWant=1-guardWant;}
    guardOpen+=clamp(guardWant-guardOpen,-dt*.75,dt*.75);const o=ease(guardOpen),cx=450,cy=236;
    background(c,'guard',b=>{ // 周圍表皮細胞
      b.fillStyle='#4d7560';b.fillRect(0,0,W,H);const pts=[];for(let r=0;r<5;r++)for(let q=0;q<6;q++)pts.push([q*190-60+(r%2)*95,r*140-50]);
      pts.forEach((p,i)=>{b.beginPath();for(let j=0;j<=24;j++){const a=j/24*TAU,rr=1+.07*Math.sin(a*6+i*1.7)+.05*Math.sin(a*3+i);const X=p[0]+Math.cos(a)*102*rr,Y=p[1]+Math.sin(a)*78*rr;j?b.lineTo(X,Y):b.moveTo(X,Y);}b.closePath();b.fillStyle=radial(b,p[0],p[1],110,[[0,'#a9c9a3'],[.7,'#86ae88'],[1,'#6d9775']]);b.fill();b.strokeStyle='#d9e7bd';b.lineWidth=5;b.stroke();b.strokeStyle='rgba(60,95,70,.55)';b.lineWidth=1.5;b.stroke();
        b.fillStyle='rgba(120,130,110,.35)';b.beginPath();b.ellipse(p[0]+30,p[1]-14,13,10,0,0,TAU);b.fill();});
      const g=b.createRadialGradient(cx,cy,150,cx,cy,520);g.addColorStop(0,'rgba(11,26,21,0)');g.addColorStop(1,'rgba(11,26,21,.72)');b.fillStyle=g;b.fillRect(0,0,W,H);});
    const gap=2+34*o,out=112+20*o,top=148;
    /* 氣孔裡面：葉內的空隙 */
    c.beginPath();c.moveTo(cx,cy-top*.72);c.bezierCurveTo(cx+gap*1.3,cy-top*.4,cx+gap*1.3,cy+top*.4,cx,cy+top*.72);c.bezierCurveTo(cx-gap*1.3,cy+top*.4,cx-gap*1.3,cy-top*.4,cx,cy-top*.72);c.closePath();c.fillStyle='#10231c';c.fill();
    for(const s of [-1,1]){
      c.save();c.translate(cx,cy);c.scale(s,1);
      const path=()=>{c.beginPath();c.moveTo(0,-top);c.bezierCurveTo(out*1.02,-top*1.16,out*1.22,-top*.3,out*1.2,0);c.bezierCurveTo(out*1.22,top*.3,out*1.02,top*1.16,0,top);c.lineTo(0,top*.7);c.bezierCurveTo(gap*1.3,top*.42,gap*1.3,-top*.42,0,-top*.7);c.closePath();};
      path();const g=c.createLinearGradient(0,0,out*1.2,0);g.addColorStop(0,'#5d8f4c');g.addColorStop(.35,'#a6cf7a');g.addColorStop(.7,'#c6e39b');g.addColorStop(1,'#6e9c5c');c.fillStyle=g;c.fill();
      c.save();c.clip();
      for(let i=0;i<13;i++){const a=(i/12-.5)*2.3,rr=.58+.17*((i*7)%3-1),mx=gap+ (out*1.2-gap)*rr*Math.cos(a*.72),my=Math.sin(a)*top*.86;chloro(c,mx,my+Math.sin(t*.7+i)*1.6,13,8.5,a+i);}
      c.fillStyle='#d8d9b0';c.beginPath();c.ellipse(gap+(out*1.2-gap)*.5,4,19,25,0,0,TAU);c.fill();c.fillStyle='#9a9b6a';c.beginPath();c.ellipse(gap+(out*1.2-gap)*.5+3,6,7,8,0,0,TAU);c.fill();
      c.restore();
      path();c.strokeStyle='#e9f2c4';c.lineWidth=5;c.stroke();
      c.beginPath();c.moveTo(0,-top*.7);c.bezierCurveTo(gap*1.3,-top*.42,gap*1.3,top*.42,0,top*.7);c.strokeStyle='#f6ffd6';c.lineWidth=11;c.stroke(); // 內側細胞壁較厚
      c.restore();
    }
    /* 氣體進出、水分散失 */
    if(o>.35)for(let i=0;i<18;i++){const u=(t*.32+rnd(i))%1,inn=i%3===0,a=rnd(i+30)*TAU,r=inn?(1-u)*210:u*210;const x=cx+Math.cos(a)*r*(.18+.82*(r/210)),y=cy+Math.sin(a)*r*.9;c.globalAlpha=(o-.35)/.65*Math.sin(u*Math.PI);c.fillStyle=inn?'#ffe066':'#c9f4ff';c.beginPath();c.arc(x,y,inn?7:5.5,0,TAU);c.fill();c.globalAlpha=1;}
    tag(c,tr('保衛細胞','Guard cell'),cx-215,120,fs,{W,H});c.strokeStyle='#f6f3ea';c.lineWidth=2.5;c.beginPath();c.moveTo(cx-175,144);c.lineTo(cx-96,190);c.stroke();
    tag(c,tr('保衛細胞','Guard cell'),cx+215,120,fs,{W,H});c.beginPath();c.moveTo(cx+175,144);c.lineTo(cx+96,190);c.stroke();
    tag(c,guardWant?tr('氣孔打開：氣體進出、水分散失','Pore open: gases exchange, water escapes'):tr('氣孔關閉：減少水分散失','Pore closed: less water escapes'),cx,H-46,fs,{W,H,maxW:W-50,col:guardWant?'#c9f4ff':'#ffe066'});
  }

  const PR=(x,y,z)=>{const s=1/(1-y*.0009);return [450+(x+y*.18)*s,262+y*.62*s-z*.95];};
  const poly=(c,pts)=>{c.beginPath();pts.forEach((p,i)=>{const q=PR(p[0],p[1],p[2]);i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]);});c.closePath();};
  const tiles=[];for(let r=0;r<4;r++)for(let q=0;q<5;q++)tiles.push({r,q,x:-382+q*138+(r%2)*56-28,y:-170+r*86});
  tiles.sort((a,b)=>a.y-b.y||a.x-b.x);
  function epidermis(c,fs){
    const u=t%11;
    background(c,'epi',b=>{backdrop(b,'#20433a','#0d1c18');
      for(let r=0;r<5;r++)for(let q=0;q<(r%2?9:10);q++){const p=PR(-400+q*80+(r%2)*36,-150+r*74,-50),R=46*(1+(r-2)*.06);b.fillStyle=radial(b,p[0],p[1],R,[[0,'#8cc46c'],[.65,'#4f8f4c'],[1,'#2c5f3a']]);b.beginPath();b.ellipse(p[0],p[1],R,R*.72,0,0,TAU);b.fill();b.strokeStyle='rgba(190,226,150,.45)';b.lineWidth=2;b.stroke();for(let i=0;i<5;i++)chloro(b,p[0]+Math.cos(i*1.3+q)*R*.6,p[1]+Math.sin(i*1.3+q)*R*.4,7,4.5,i);}});
    tiles.forEach((T,i)=>{
      const q=ease(seg(u,.3+i*.13,1.0+i*.13))*(1-ease(seg(u,10.3,10.9)));if(q<=.01)return;
      const w=136,d=84,z=(1-q)*110,h=11,j=(a)=>5*Math.sin(a*3.1+i);
      const A=[T.x+j(1)*.6,T.y,z],B=[T.x+w,T.y+j(2)*.6,z],C2=[T.x+w,T.y+d,z],D=[T.x,T.y+d,z],up=p=>[p[0],p[1],p[2]+h];
      c.globalAlpha=q;poly(c,[D,C2,up(C2),up(D)]);c.fillStyle='rgba(196,214,178,.75)';c.fill();
      poly(c,[A,B,C2,D].map(up));c.fillStyle='rgba(226,236,214,.40)';c.fill();c.strokeStyle='#eef3d8';c.lineWidth=3.4;c.lineJoin='round';c.stroke();
      const n=PR(T.x+42+rnd(i)*50,T.y+42,z+h);c.fillStyle='rgba(150,124,160,.8)';c.beginPath();c.ellipse(n[0],n[1],11,7,0,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.35)';c.beginPath();c.ellipse(n[0]-3,n[1]-2,4,2.4,0,0,TAU);c.fill();c.globalAlpha=1;
    });
    if(u>3.8&&u<10.3)for(let i=0;i<12;i++){const s0=3.9+i*.42,a=(u-s0)/1.7;if(a<0||a>1)continue;const x=-300+rnd(i+4)*600,y=-120+rnd(i+14)*260,dir=x<0?-1:1;let X=x,z;if(a<.42){z=300*(1-(a/.42)**2);}else{const b=(a-.42)/.58;z=70*4*b*(1-b)*.6;X=x+dir*150*b;}
      const p=PR(X,y,z+14),g=PR(X,y,12);c.globalAlpha=(1-seg(a,.82,1))*.35;c.fillStyle='#0b1a15';c.beginPath();c.ellipse(g[0],g[1],10,5,0,0,TAU);c.fill();c.globalAlpha=1-seg(a,.82,1);c.fillStyle=i%3?'#c9a36a':'#8a6f55';c.beginPath();for(let k2=0;k2<7;k2++){const an=k2/7*TAU+i,r=8+3*rnd(i*7+k2);c.lineTo(p[0]+Math.cos(an)*r,p[1]+Math.sin(an)*r);}c.closePath();c.fill();c.globalAlpha=1;}
    tag(c,u<3.7?tr('扁平的細胞一片接一片','Flat cells join edge to edge'):tr('形成薄層，覆蓋並保護裡面','A thin layer covers and protects what is inside'),450,H-44,fs,{W,H,maxW:W-50,col:'#ffe066'});
  }

  function draw(dt=0){
    const f=fit(cv,W,H);k=f.k;scale=f.scale;const c=f.c,fs=fontPx(scale,15.5,22,40);c.clearRect(0,0,W,H);
    ({neuron,muscle,redblood,guard,epidermis})[type](c,fs,dt);
  }
  img.onload=()=>{if(type==='neuron')draw();};
  return {
    W,H,draw,tick(dt){t+=dt;draw(dt);},
    setType(v){if(v!==type){type=v;t=0;amount=0;userMuscle=false;guardOpen=0;guardWant=1;guardHold=0;bgKey='';}draw();},
    setAmount(v){amount=+v;userMuscle=true;draw();},
    setFeature(v){feature=v;draw();},
    poke(){if(type==='guard'){guardWant=1-guardWant;guardHold=0;}else if(type!=='muscle')t=0;},
    get type(){return type;},get amount(){return amount;}
  };
}
root.CellsShapes={create,W,H};

/* ── 操作模型：同一組構造座標（CellsDrawV1.parts），畫得更立體 ── */
const P=()=>root.CellsDrawV1.parts;
let sBake=null,sKey='';
function mito(c,x,y,a,s){c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.shadowColor='rgba(40,20,5,.45)';c.shadowBlur=8;c.shadowOffsetY=4;c.beginPath();c.roundRect(-36,-17,72,34,17);c.fillStyle=radial(c,0,0,42,[[0,'#ffcf8e'],[.6,'#ee8f45'],[1,'#b4531f']]);c.fill();c.shadowColor='transparent';c.strokeStyle='#ffd9a0';c.lineWidth=2.5;c.stroke();c.beginPath();c.roundRect(-30,-11,60,22,11);c.fillStyle='#c9632c';c.fill();c.strokeStyle='#ffc487';c.lineWidth=3;c.lineCap='round';for(let i=0;i<6;i++){const xx=-22+i*9;c.beginPath();if(i%2){c.moveTo(xx,-10);c.lineTo(xx+2,4);}else{c.moveTo(xx,10);c.lineTo(xx+2,-4);}c.stroke();}c.restore();}
function chl(c,x,y,a){c.save();c.translate(x,y);c.rotate(a);c.shadowColor='rgba(10,40,10,.45)';c.shadowBlur=8;c.shadowOffsetY=4;c.beginPath();c.ellipse(0,0,32,19,0,0,TAU);c.fillStyle=radial(c,0,0,36,[[0,'#b6e67d'],[.6,'#62b04c'],[1,'#2b7038']]);c.fill();c.shadowColor='transparent';c.strokeStyle='#c8f09a';c.lineWidth=2.2;c.stroke();for(const g of [[-17,1],[-6,-6],[-5,7],[7,0],[18,-3],[17,7]])for(let i=0;i<3;i++){c.fillStyle=i%2?'#3f8a3c':'#256a30';c.beginPath();c.ellipse(g[0],g[1]+2-i*3.2,5.4,2.4,0,0,TAU);c.fill();}c.restore();}
function nuc(c,x,y,r){c.save();c.shadowColor='rgba(30,10,60,.5)';c.shadowBlur=14;c.shadowOffsetY=6;c.beginPath();c.ellipse(x,y,r,r*.88,0,0,TAU);c.fillStyle=radial(c,x,y,r,[[0,'#d9c0f7'],[.55,'#9a72cf'],[1,'#563588']]);c.fill();c.shadowColor='transparent';c.lineWidth=5;c.strokeStyle='#cbb0f0';c.stroke();c.lineWidth=2;c.strokeStyle='#5e3e92';c.setLineDash([8,5]);c.stroke();c.setLineDash([]);
  c.strokeStyle='rgba(66,36,110,.55)';c.lineWidth=2.4;c.lineCap='round';for(let i=0;i<11;i++){const a=i*2.4,q=r*(.35+.42*rnd(i));c.beginPath();c.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q*.85);c.quadraticCurveTo(x+Math.cos(a+.5)*q*.8,y+Math.sin(a+.2)*q,x+Math.cos(a+.7)*q,y+Math.sin(a+.7)*q*.8);c.stroke();}
  c.beginPath();c.arc(x-r*.12,y+r*.08,r*.25,0,TAU);c.fillStyle=radial(c,x-r*.12,y+r*.08,r*.27,[[0,'#7f55b8'],[1,'#3d2268']]);c.fill();c.restore();}
function bg2(c){const g=c.createRadialGradient(450,270,40,450,300,560);g.addColorStop(0,'#27483f');g.addColorStop(1,'#0d1c18');c.fillStyle=g;c.fillRect(0,0,900,600);}
function cytoDots(c,n,fn){for(let i=0;i<n;i++){const p=fn(i);c.fillStyle=i%3?'rgba(150,130,80,.4)':'rgba(255,250,220,.55)';c.beginPath();c.arc(p[0],p[1],1.4+rnd(i)*1.8,0,TAU);c.fill();}}
function plantCell(c){
  bg2(c);
  c.fillStyle='rgba(5,14,11,.5)';c.beginPath();c.ellipse(470,530,310,28,0,0,TAU);c.fill();
  /* 壁的厚度（右、下兩側面） */
  c.beginPath();c.moveTo(706,96);c.lineTo(742,126);c.quadraticCurveTo(748,132,748,146);c.lineTo(748,508);c.quadraticCurveTo(748,532,724,532);c.lineTo(228,532);c.lineTo(188,496);c.lineTo(706,496);c.closePath();let g=c.createLinearGradient(0,96,0,532);g.addColorStop(0,'#b98d52');g.addColorStop(1,'#6e4f2a');c.fillStyle=g;c.fill();
  c.strokeStyle='rgba(60,38,15,.4)';c.lineWidth=1.3;for(let i=0;i<34;i++){c.beginPath();c.moveTo(712+rnd(i)*4,120+i*12);c.lineTo(744,140+i*11.4);c.stroke();c.beginPath();c.moveTo(206+i*15.4,500);c.lineTo(236+i*15,530);c.stroke();}
  /* 壁正面 */
  c.beginPath();c.roundRect(170,75,540,422,30);c.fillStyle='#dcb673';c.fill();c.strokeStyle='#f8dca4';c.lineWidth=4;c.stroke();
  c.save();c.clip();c.strokeStyle='rgba(122,84,38,.32)';c.lineWidth=1.5;for(let i=0;i<80;i++){const x=170+rnd(i)*540,y=75+rnd(i+200)*422,a=rnd(i+9)*Math.PI;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*36,y+Math.sin(a)*36);c.stroke();}c.restore();
  /* 膜＋質 */
  c.beginPath();c.roundRect(190,95,500,382,24);c.fillStyle=radial(c,430,280,330,[[0,'#e4ecbb'],[.7,'#bcd29a'],[1,'#93b482']],0,0);c.fill();
  c.strokeStyle='#1899ad';c.lineWidth=8;c.stroke();c.strokeStyle='#8ff3ff';c.lineWidth=3;c.stroke();
  cytoDots(c,150,i=>[200+rnd(i)*480,105+rnd(i+300)*362]);
  /* 中央大液胞 */
  c.save();c.shadowColor='rgba(20,60,70,.4)';c.shadowBlur=16;c.beginPath();c.moveTo(365,205);c.bezierCurveTo(375,155,470,150,530,160);c.bezierCurveTo(592,170,590,250,584,300);c.bezierCurveTo(582,380,570,420,500,420);c.bezierCurveTo(420,424,356,420,354,345);c.bezierCurveTo(352,290,358,245,365,205);c.closePath();c.fillStyle=radial(c,470,285,190,[[0,'#eefafd'],[.45,'#a9d8e6'],[1,'#5e9fb8']],-.35,-.4);c.fill();c.shadowColor='transparent';c.strokeStyle='#d9f5fb';c.lineWidth=4;c.stroke();c.restore();
  c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(415,212,34,13,-.45,0,TAU);c.fill();c.beginPath();c.ellipse(550,385,12,22,.5,0,TAU);c.fillStyle='rgba(255,255,255,.22)';c.fill();
  nuc(c,290,235,50);
  [[273,130,-.3],[459,122,.1],[632,152,.45],[646,254,1.4],[640,345,1.3],[307,445,-.1],[440,450,.05]].forEach(p=>chl(c,...p));
  mito(c,615,428,.2,.95);mito(c,262,356,-1.1,.75);
}
function animalCell(c){
  bg2(c);c.fillStyle='rgba(5,14,11,.5)';c.beginPath();c.ellipse(470,508,270,26,0,0,TAU);c.fill();
  const path=()=>{c.beginPath();c.moveTo(214,285);c.bezierCurveTo(214,150,352,92,480,116);c.bezierCurveTo(590,112,690,196,684,300);c.bezierCurveTo(690,400,610,452,520,452);c.bezierCurveTo(420,492,300,452,262,396);c.bezierCurveTo(226,370,212,330,214,285);c.closePath();};
  c.save();c.translate(12,24);path();c.fillStyle='#5f8791';c.fill();c.restore();
  path();c.fillStyle=radial(c,450,285,300,[[0,'#f5ecc6'],[.65,'#e0d3a2'],[1,'#b7b083']],-.15,-.2);c.fill();c.strokeStyle='#1899ad';c.lineWidth=10;c.stroke();c.strokeStyle='#8ff3ff';c.lineWidth=4;c.stroke();
  c.save();path();c.clip();cytoDots(c,170,i=>[210+rnd(i)*480,110+rnd(i+300)*360]);c.restore();
  nuc(c,370,255,72);[[550,330,.4,1],[523,180,-.2,1],[272,350,1.1,.85],[483,410,.35,.95]].forEach(p=>mito(c,...p));
  for(const v of [[370,374,24],[630,253,17],[600,400,13]]){c.beginPath();c.arc(v[0],v[1],v[2],0,TAU);c.fillStyle=radial(c,v[0],v[1],v[2],[[0,'#eefafd'],[.6,'#9fd0e0'],[1,'#5e9fb8']]);c.fill();c.strokeStyle='#d9f5fb';c.lineWidth=2.5;c.stroke();}
}
root.CellsStructure={W:900,H:600,draw(cv,type,part,time,names){
  const f=fit(cv,900,600),key=type+f.k.toFixed(2);if(sKey!==key){sBake=bake(900,600,f.k,type==='plant'?plantCell:animalCell);sKey=key;}
  const c=f.c;c.clearRect(0,0,900,600);c.drawImage(sBake,0,0,900,600);
  const p=P()[part]?.[type];if(!p)return;const pul=.5+.5*Math.sin(time*3.2),r=part==='nucleus'?(type==='animal'?82:60):part==='vacuole'&&type==='plant'?70:44;
  c.strokeStyle='#ffe066';c.lineWidth=5;c.beginPath();c.arc(p[0],p[1],r,0,TAU);c.stroke();c.strokeStyle=`rgba(255,224,102,${.65*(1-pul)})`;c.lineWidth=4;c.beginPath();c.arc(p[0],p[1],r+5+pul*13,0,TAU);c.stroke();
  const fs=fontPx(f.scale,17,24,42),ly=568;c.strokeStyle='#ffe066';c.lineWidth=3;c.beginPath();c.moveTo(p[0],p[1]+r);c.lineTo(p[0],ly-fs*.7);c.stroke();tag(c,names,p[0],ly-4,fs,{W:900,col:'#ffe066',bg:'rgba(11,26,21,.92)',edge:'#ffe066'});
}};
})(window);
