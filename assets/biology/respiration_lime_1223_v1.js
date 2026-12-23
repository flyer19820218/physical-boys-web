/* 呼吸與氣體「透明怎麼變混濁？」：課本實驗裝置（示範動畫＋動手做），2026-12-23。window.RespLime
 * 裝置：錐形瓶＋雙孔橡皮塞＋薊頭漏斗（管口近瓶底）＋短導管（剛過橡皮塞）→ 橡皮管 → 試管裡的澄清石灰水。
 *       靜置約 30 分鐘後沿玻璃棒從薊頭漏斗加水：水封住漏斗管口，並把瓶內氣體擠進石灰水。
 * 畫法：試管、桌面陰影、圓柱明暗用 assets/chem_glass25d_1207_v1.js（ChemGlass），沿玻璃棒倒水用 assets/chem_pour_rod_1207_v1.js（ChemPour）；
 *       錐形瓶、薊頭漏斗、橡皮塞、導管、橡皮管移植自 conc4_co2_1210_v1.js（原檔沒有匯出，沒有改動化學檔）。
 * 簡化：靜置、加水、沉澱的時間縮短；CO₂ 分子符號與數目只是示意；水與石灰水都無色，淡藍只為了看得見。
 * 匯出：RespLime.demo(c, s, t)      畫 drawLime 右半邊（x 340～940）；s.trial 'sprout'｜'human'，s.started 開始時間或 null
 *       RespLime.explain(s)         圖下說明
 *       動手做自己掛在概念收束之後、選擇題之前，只在 evidence 分頁出現；自己只有一條 rAF，需要動時才跑。
 * 換成真照片：把 PHOTOS.wet、PHOTOS.dry 各填 4 張（第 0～3 天）圖檔路徑，縮時畫面就改用照片（相鄰兩天淡入淡出）。
 */
(()=>{'use strict';
const PHOTOS={wet:[],dry:[]};
const B=window.LivingBook,D=B.D,G=window.ChemGlass,Pour=window.ChemPour,P=(zh,en)=>[zh,en],TAB='evidence';
const C={white:'#f2ecd9',yellow:'#fde047',cyan:'#55e9ff',green:'#4ade80',orange:'#fb923c',muted:'#b9cbbd',edge:'#47675d',deep:'#0b1a15'};
const TAU=Math.PI*2,mix=(a,b,u)=>a+(b-a)*u,cl=u=>Math.max(0,Math.min(1,u)),ss=(a,b,v)=>{const u=cl((v-a)/(b-a));return u*u*(3-2*u);},seg=(a,b,v)=>cl((v-a)/(b-a));
const hash=n=>{const x=Math.sin(n*127.1+11.7)*43758.5453;return x-Math.floor(x);};
const EDGE='rgba(214,240,250,.92)',LIQ='150,210,240',POUR='rgba(150,210,240,.72)';

// ── text ──
const FONT=s=>`700 ${s}px "Noto Sans TC","JetBrains Mono",sans-serif`;
function text(c,p,x,y,col=C.white,align='center',size=22){c.save();c.font=FONT(size);c.fillStyle=col;c.textAlign=align;c.fillText(D.tr(p),x,y);c.restore();}
function width(c,p,size=22){c.save();c.font=FONT(size);const w=c.measureText(D.tr(p)).width;c.restore();return w;}
function pill(c,p,x,y,col=C.yellow,{to=null,solid=false,min=8,max=952}={}){
  const w=width(c,p)+28,h=38,l=Math.max(min,Math.min(max-w,x-w/2));
  if(to){const sx=Math.max(l+12,Math.min(l+w-12,to[0])),sy=to[1]>y?y+h/2:y-h/2;for(const [k,q] of [[C.deep,5],[col,2.2]])D.line(c,[[sx,sy],to],k,q);c.fillStyle=col;c.beginPath();c.arc(to[0],to[1],4.5,0,TAU);c.fill();}
  D.round(c,l,y-h/2,w,h,19,solid?col:'rgba(11,26,21,.92)',solid?C.white:col);text(c,p,l+w/2,y+8,solid?C.deep:col);
}
function arrow(c,x1,y1,x2,y2,col,w=4){const a=Math.atan2(y2-y1,x2-x1),L=13;D.line(c,[[x1,y1],[x2-9*Math.cos(a),y2-9*Math.sin(a)]],col,w);c.save();c.fillStyle=col;c.translate(x2,y2);c.rotate(a);c.beginPath();c.moveTo(0,0);c.lineTo(-L,-L*.62);c.lineTo(-L,L*.62);c.fill();c.restore();}
const ell=(c,x,y,rx,ry,a=0,b=TAU)=>{c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,a,b);};
const co2=(c,x,y,a=1,s=3.7)=>{if(a<=.02)return;c.save();c.globalAlpha*=a;D.co2(c,x,y,s);c.restore();};

// ── beans: g = days of germination (0 = dry seed) ──
function coat(c,s,g,dry){
  const b=s*.71,gr=c.createRadialGradient(-s*.32,-b*.42,s*.06,0,0,s*1.12),k=ss(0,.8,g);
  const col=dry||k<.02?['#aeb06a','#6c7434','#3a4219']:k<.5?['#bcc877','#718a34','#3b531c']:['#d3e08c','#82a63e','#446620'];
  gr.addColorStop(0,col[0]);gr.addColorStop(.42,col[1]);gr.addColorStop(1,col[2]);
  c.fillStyle=gr;c.beginPath();c.moveTo(-s,0);c.bezierCurveTo(-s,-b*.66,-s*.56,-b,0,-b);c.bezierCurveTo(s*.6,-b,s,-b*.6,s,.04*b);c.bezierCurveTo(s,b*.68,s*.56,b*.97,0,b*.95);c.bezierCurveTo(-s*.58,b*.98,-s,b*.66,-s,0);c.fill();
  c.strokeStyle='rgba(28,38,12,.75)';c.lineWidth=Math.max(.7,s*.05);c.stroke();
  c.fillStyle=`rgba(255,255,236,${dry||k<.02?.24:.5})`;c.beginPath();c.ellipse(-s*.36,-b*.5,s*.3,b*.13,-.25,0,TAU);c.fill();
}
const hilum=(c,s)=>{c.fillStyle='#4c5522';c.beginPath();c.ellipse(s*.12,s*.3,s*.31,s*.13,-.08,0,TAU);c.fill();c.fillStyle='#f4efdc';c.beginPath();c.ellipse(s*.12,s*.3,s*.23,s*.07,-.08,0,TAU);c.fill();};
// A tapered root or stem along a cubic curve; w(u) gives half its width.
function shoot(c,p,w,shade='#b9a878'){
  const L=[],R=[],n=22,q=[];
  for(let i=0;i<=n;i++){const u=i/n,v=1-u,k=[v*v*v,3*v*v*u,3*v*u*u,u*u*u],x=k.reduce((a,b,j)=>a+b*p[j][0],0),y=k.reduce((a,b,j)=>a+b*p[j][1],0);q.push([x,y]);}
  q.forEach(([x,y],i)=>{const a=q[Math.max(0,i-1)],b=q[Math.min(n,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=-(b[1]-a[1])/l,ny=(b[0]-a[0])/l,h=w(i/n);L.push([x+nx*h,y+ny*h]);R.unshift([x-nx*h,y-ny*h]);});
  const path=()=>{c.beginPath();L.concat(R).forEach((a,i)=>i?c.lineTo(...a):c.moveTo(...a));c.closePath();};
  c.save();c.lineJoin='round';path();c.fillStyle='#fbf6e2';c.fill();c.strokeStyle=shade;c.lineWidth=1;c.stroke();
  path();c.clip();c.translate(0,w(.2)*.95);path();c.fillStyle='rgba(196,178,120,.42)';c.fill();c.restore();return q;
}
// x,y: where the seed rests. s: half length of the dry seed.
function seedling(c,x,y,s0,rot,g,{dir=1,dry=false,seed=0}={}){
  const G0=dry?0:g,s=s0*(1+.36*ss(0,.85,G0)),L=s0*5*Math.pow(seg(.72,3.1,G0),.95),up=s0*3.1*ss(1.9,3.05,G0),bx=x-dir*up*.18,by=y-up,open=ss(.8,1.4,G0),slip=ss(1.7,3,G0);
  const a=rot*(1-ss(1.6,2.6,G0))+dir*.5*ss(2,3,G0);
  c.save();c.fillStyle='rgba(40,52,50,.28)';ell(c,x+2,y+s*.62,s*1.02,s*.3);c.fill();
  const root=()=>{
    const ex=bx+dir*s*.42,ey=by+s*mix(.18,.42,slip),wob=(hash(seed+3)-.5)*s0*2.4,tx=x+dir*(s*.6+L*.82),ty=y+s*.55+wob*seg(1,3,G0);
    const w0=s0*(.17+.05*ss(1.4,3,G0)),mid=up>1?[[ex,ey],[ex+dir*s*.5,ey+up*.55],[x+dir*s*.1,y+s*.75],[tx,ty]]:[[ex,ey],[ex+dir*(s*.3+L*.2),ey-s*.12],[ex+dir*L*.5,ty-wob*1.3],[tx,ty]];
    c.save();c.translate(2,4);c.strokeStyle='rgba(60,76,74,.2)';c.lineWidth=w0*1.7;c.lineCap='round';c.beginPath();c.moveTo(x+dir*s*.7,y+s*.4);c.quadraticCurveTo(x+dir*L*.5,y+s*.5,tx,ty);c.stroke();c.restore();
    const q=shoot(c,mid,u=>w0*(1-.8*Math.pow(u,1.5))+.4);
    if(G0>1.9){c.strokeStyle=`rgba(255,253,240,${.75*ss(1.9,2.5,G0)})`;c.lineWidth=.8;for(let i=13;i<20;i++)for(const k of [-1,1]){c.beginPath();c.moveTo(...q[i]);c.lineTo(q[i][0]-dir*2,q[i][1]+k*(5+hash(i+seed)*4));c.stroke();}}
  };
  c.save();c.translate(bx,by);c.rotate(a);if(dir<0)c.scale(-1,1);
  if(open>.02){ // cream cotyledons show through the split coat
    c.save();c.translate(s*.13*open,s*.1*open);const b=s*.7,gr=c.createRadialGradient(-s*.2,-b*.4,1,0,0,s*1.05);gr.addColorStop(0,'#fbf8cf');gr.addColorStop(.6,slip>.5?'#dbe08c':'#eadf9f');gr.addColorStop(1,'#a59a4c');c.fillStyle=gr;ell(c,0,0,s*.97,b);c.fill();c.strokeStyle='rgba(110,98,40,.7)';c.lineWidth=.9;c.stroke();
    c.strokeStyle='rgba(120,108,44,.65)';c.beginPath();c.moveTo(-s*.85,b*.2);c.quadraticCurveTo(0,b*.5,s*.9,b*.1);c.stroke();c.restore();
    c.save();c.beginPath();c.moveTo(-s*1.3,-s*1.3);c.lineTo(s*mix(1.3,.55,slip),-s*1.3);c.quadraticCurveTo(s*mix(.75,.1,slip),-s*.1,s*mix(.9,.0,open*.6+slip*.4),s*mix(.75,.3,open));c.quadraticCurveTo(-s*.1,s*mix(1.1,.35,open),-s*.6,s*1.2);c.lineTo(-s*1.3,s*1.2);c.closePath();c.clip();coat(c,s,G0,dry);c.restore();
  }else{coat(c,s,G0,dry);hilum(c,s);}
  c.restore();if(L>1)root();c.restore();
}

// ── glassware (local units, bench at y 0, flask centre at x 0) ──
const F={NT:-280,NB:-194,NR:34,BY:-32,BR:104,BASE:-14,BRX:96,BRY:11,RIM:7},FX=-15,PX=15,STEM=6.5,CUP=-374,CRX=34,STOP=-296,STOB=-254,TX=196,TT=-208,TL=194,TR=25,TILT_FILL=.62;
const TIP={deep:-26,high:-114},END={short:-240,deep:-28},S0=-10,S1=-90,LIME_END=-44;
const surfAt=w=>mix(S0,S1,Math.pow(cl(w),1.06)),half=y=>y<=F.NB?F.NR:F.NR+(Math.min(y,F.BY)-F.NB)*(F.BR-F.NR)/(F.BY-F.NB);
function outline(c,k,open){const n=F.NR-k;c.beginPath();c.moveTo(-n,F.NT+1);c.lineTo(-n,F.NB-5);c.quadraticCurveTo(-n,F.NB+2,-n-4,F.NB+9);c.lineTo(-F.BR+k*1.1,F.BY);c.quadraticCurveTo(-F.BR-8+k*1.2,F.BASE-2,-F.BRX+k,F.BASE-k*.2);c.ellipse(0,F.BASE-k*.2,F.BRX-k,F.BRY-k*.45,0,Math.PI,0,true);c.quadraticCurveTo(F.BR+8-k*1.2,F.BASE-2,F.BR-k*1.1,F.BY);c.lineTo(n+4,F.NB+9);c.quadraticCurveTo(n,F.NB+2,n,F.NB-5);c.lineTo(n,F.NT+1);if(!open){c.ellipse(0,F.NT,n,F.RIM,0,0,Math.PI,true);c.closePath();}}
function flaskBack(c){G.shadow(c,0,0,250,.95);c.fillStyle=G.cylGrad(c,-F.BR,F.BR,'170,215,235',.15);outline(c,0);c.fill();c.fillStyle='rgba(190,230,245,.16)';ell(c,0,F.BASE-3,F.BRX-7,F.BRY-3);c.fill();c.strokeStyle='rgba(200,235,248,.5)';c.lineWidth=1.6;ell(c,0,F.NT,F.NR,F.RIM,Math.PI,TAU);c.stroke();}
function flaskLiquid(c,y){
  if(y>S0-1)return;c.save();outline(c,3);c.clip();const g=c.createLinearGradient(-F.BR,0,F.BR,0);[[0,.5],[.3,.3],[.6,.34],[1,.55]].forEach(([p,a])=>g.addColorStop(p,`rgba(${LIQ},${a})`));c.fillStyle=g;c.fillRect(-120,y,240,140);
  const rx=half(y)-4,ry=Math.max(2,rx*.13);c.fillStyle=`rgba(${LIQ},.4)`;ell(c,0,y,rx,ry);c.fill();c.strokeStyle='rgba(235,250,255,.8)';c.lineWidth=1.5;ell(c,0,y,rx,ry,0,Math.PI);c.stroke();c.strokeStyle='rgba(235,250,255,.35)';c.lineWidth=1;ell(c,0,y,rx,ry,Math.PI,TAU);c.stroke();c.restore();
}
function flaskFront(c){
  c.save();c.lineJoin=c.lineCap='round';outline(c,0,1);c.strokeStyle=EDGE;c.lineWidth=3.2;c.stroke();outline(c,3.4,1);c.strokeStyle='rgba(214,240,250,.32)';c.lineWidth=1.2;c.stroke();
  const h=c.createLinearGradient(0,F.NB,0,F.BY);[[0,0],[.2,.5],[.9,.3],[1,0]].forEach(([p,a])=>h.addColorStop(p,`rgba(255,255,255,${a})`));c.strokeStyle=h;c.lineWidth=6;c.beginPath();c.moveTo(-F.NR+4,F.NB+18);c.lineTo(-F.BR+28,F.BY-8);c.stroke();
  c.strokeStyle='rgba(255,255,255,.16)';c.lineWidth=3;c.beginPath();c.moveTo(F.NR-2,F.NB+22);c.lineTo(F.BR-28,F.BY-10);c.stroke();
  c.strokeStyle='rgba(255,255,255,.4)';c.lineWidth=2;ell(c,0,F.BASE-1,F.BRX-9,F.BRY-2,Math.PI*.62,Math.PI*.86);c.stroke();
  c.strokeStyle='rgba(245,250,252,.5)';c.lineWidth=1.4;[-100,-75,-50].forEach((y,i)=>{const w=half(y);c.beginPath();c.moveTo(w*.42,y);c.lineTo(w*(i===1?.7:.6),y);c.stroke();});
  c.strokeStyle=EDGE;c.lineWidth=3.4;ell(c,0,F.NT,F.NR+2.6,F.RIM+1,0,Math.PI);c.stroke();c.restore();
}
function stopper(c,dy,a){
  if(a<=.02)return;const t=STOP+dy,b=STOB+dy,g=c.createLinearGradient(-42,0,42,0);[[0,'#6e241b'],[.32,'#c2523f'],[.55,'#a83a2c'],[1,'#5e1d15']].forEach(q=>g.addColorStop(...q));
  c.save();c.globalAlpha*=a;c.fillStyle=g;c.beginPath();c.moveTo(-42,t);c.lineTo(-32,b);c.ellipse(0,b,32,5,0,Math.PI,0,true);c.lineTo(42,t);c.closePath();c.fill();c.fillStyle='#c0584a';ell(c,0,t,42,7.5);c.fill();c.strokeStyle='rgba(255,190,170,.5)';c.lineWidth=1.2;c.stroke();c.fillStyle='rgba(255,255,255,.16)';c.fillRect(-34,t+6,4,b-t-8);
  for(const x of [FX,PX]){c.fillStyle='#3a120d';ell(c,x,t,8.5,2.8);c.fill();}c.restore();
}
function funnelLine(c,tip){const d=tip-TIP.deep,t=CUP+d,x=FX;c.moveTo(x-CRX,t);c.bezierCurveTo(x-CRX-9,t+16,x-23,t+35,x-STEM-2,t+39);c.quadraticCurveTo(x-STEM,t+41,x-STEM,t+47);c.lineTo(x-STEM,tip-9);c.lineTo(x-STEM+2,tip);c.lineTo(x+STEM,tip-5);c.lineTo(x+STEM,t+47);c.quadraticCurveTo(x+STEM,t+41,x+STEM+2,t+39);c.bezierCurveTo(x+23,t+35,x+CRX+9,t+16,x+CRX,t);}
// stem: y of the water inside the stem (null = none); full: water running down the whole stem; cup: water in the bowl
function funnel(c,{tip,stem=null,full=false,cup=0}){
  const t=CUP+tip-TIP.deep,x=FX;c.save();c.lineJoin=c.lineCap='round';
  c.beginPath();funnelLine(c,tip);c.ellipse(x,t,CRX,8,0,0,Math.PI,true);c.closePath();c.fillStyle=G.cylGrad(c,x-CRX,x+CRX,'170,215,235',.16);c.fill();
  c.strokeStyle='rgba(200,235,248,.5)';c.lineWidth=1.4;ell(c,x,t,CRX,8,Math.PI,TAU);c.stroke();
  c.save();c.clip();c.beginPath();funnelLine(c,tip);c.closePath();c.clip();const g=c.createLinearGradient(x-6,0,x+6,0);g.addColorStop(0,`rgba(${LIQ},.9)`);g.addColorStop(.4,`rgba(${LIQ},.55)`);g.addColorStop(1,`rgba(${LIQ},.95)`);c.fillStyle=g;
  if(full)c.fillRect(x-4.5,t+38,9,tip-t-38);else if(stem!=null&&stem<tip)c.fillRect(x-4.5,stem,9,tip-stem);
  if(cup>.02){const y=mix(t+40,t+17,cup),rx=y<t+36?6+(t+36-y)*1.25:5;c.fillStyle=`rgba(${LIQ},.55)`;c.fillRect(x-44,y,88,t+42-y);c.fillStyle=`rgba(${LIQ},.5)`;ell(c,x,y,rx,Math.max(1.5,rx*.22));c.fill();c.strokeStyle='rgba(240,252,255,.8)';c.lineWidth=1.2;ell(c,x,y,rx,Math.max(1.5,rx*.22),0,Math.PI);c.stroke();}
  c.restore();
  c.strokeStyle=EDGE;c.lineWidth=2.6;c.beginPath();funnelLine(c,tip);c.stroke();c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.7;c.beginPath();c.moveTo(x-CRX+3,t+7);c.quadraticCurveTo(x-CRX+2,t+20,x-19,t+31);c.stroke();
  c.strokeStyle=EDGE;c.lineWidth=3.2;ell(c,x,t,CRX+1.5,8.6,0,Math.PI);c.stroke();c.strokeStyle='rgba(214,240,250,.7)';c.lineWidth=1.6;ell(c,x,t,CRX+1.5,8.6,Math.PI,TAU);c.stroke();c.restore();
}
function glassPipe(c,path,w=9,a=1){c.save();c.lineCap='butt';c.lineJoin='round';path();c.strokeStyle=`rgba(190,226,240,${.95*a})`;c.lineWidth=w;c.stroke();path();c.strokeStyle='rgba(44,84,84,.92)';c.lineWidth=w-3.2;c.stroke();path();c.strokeStyle='rgba(180,222,238,.3)';c.lineWidth=w-3.2;c.stroke();c.translate(-w*.2,-w*.2);path();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=1.2;c.stroke();c.restore();}
function hose(c,p){
  const path=o=>{c.beginPath();c.moveTo(p[0][0],p[0][1]+o);c.bezierCurveTo(p[1][0],p[1][1]+o,p[2][0],p[2][1]+o,p[3][0],p[3][1]+o);};
  c.save();c.lineCap='butt';for(const [o,k,w] of [[0,'#27332f',14],[0,'#7f918b',10],[-2.5,'rgba(255,255,255,.28)',2.5]]){path(o);c.strokeStyle=k;c.lineWidth=w;c.stroke();}
  for(const [q,r] of [[p[0],p[1]],[p[3],p[2]]]){c.save();c.translate(...q);c.rotate(Math.atan2(q[1]-r[1],q[0]-r[0]));c.fillStyle='#27332f';c.fillRect(-5,-8.5,6,17);c.restore();}c.restore();
}
const HY=-318,pipeA=(c,end,dy=0)=>()=>{c.beginPath();c.moveTo(PX,end+dy);c.lineTo(PX,HY+16+dy);c.arcTo(PX,HY+dy,PX+20,HY+dy,14);c.lineTo(72,HY+dy);},pipeB=(c,dy=0)=>()=>{c.beginPath();c.moveTo(142,HY+dy);c.lineTo(TX-18,HY+dy);c.arcTo(TX,HY+dy,TX,HY+22+dy,16);c.lineTo(TX,LIME_END+dy);};
const HOSE=[[60,HY],[86,HY],[128,HY],[154,HY]];
// Points along the gas route, from the lower end of the delivery tube to its end in the limewater.
const route=end=>[[PX,end],[PX,HY],[TX,HY],[TX,LIME_END]];
function along(p,u){let d=p.slice(1).map((q,i)=>Math.hypot(q[0]-p[i][0],q[1]-p[i][1])),L=cl(u)*d.reduce((a,b)=>a+b,0);for(let i=0;i<d.length;i++){if(L<=d[i]||i===d.length-1){const f=d[i]?Math.min(1,L/d[i]):0;return[mix(p[i][0],p[i+1][0],f),mix(p[i][1],p[i+1][1],f)];}L-=d[i];}}
function rack(c,x,front,k=1){
  const w=88*k,wood=(y,h)=>{const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#c8965c');g.addColorStop(1,'#8a5d33');return g;};
  if(!front){G.shadow(c,x,2,w*1.35,.8);for(const s of [-1,1]){const g=c.createLinearGradient(x+s*(w/2-7)-6,0,x+s*(w/2-7)+6,0);g.addColorStop(0,'#a06f3e');g.addColorStop(.4,'#cf9f66');g.addColorStop(1,'#7c522c');c.fillStyle=g;c.fillRect(x+s*(w/2-7)-6,-174*k,12,174*k);}c.fillStyle='#b07d48';c.fillRect(x-w/2,-182*k,w,9);c.fillStyle=wood(-13,13);c.fillRect(x-w/2-6,-12,w+12,14);}
  else{c.fillStyle=wood(-174*k,9);c.fillRect(x-w/2,-174*k,w,9);c.fillStyle='rgba(255,232,190,.4)';c.fillRect(x-w/2,-174*k,w,1.6);}
}
const milkCol=m=>`${Math.round(mix(178,243,m))},${Math.round(mix(226,243,m))},${Math.round(mix(244,236,m))}`;
// Limewater test tube. cloud 0–1; bubbles: list of [progress 0–1, seed]; pipe: draws the glass tube that dips in
function limeTube(c,{x=TX,top=TT,len=TL,r=TR,fill=TILT_FILL,cloud=0,bubbles=[],pipe=null,end=LIME_END,t=0,k=1}){
  rack(c,x,false,k);
  if(pipe){c.save();c.beginPath();c.rect(x-300,top-400,600,400);c.clip();pipe();c.restore();}
  const m=cl(cloud);
  G.tube(c,{x,y:top,len,r,fill,col:milkCol(m),colA:mix(.34,.93,Math.pow(m,.8)),t,inner:(q,g)=>{
    const y0=g.surfY,h=top+len-y0;
    if(pipe){pipe();if(m>.01){q.fillStyle=`rgba(243,243,236,${.8*Math.pow(m,.7)})`;q.fillRect(x-r,y0,2*r,h);}else{q.fillStyle='rgba(178,226,244,.14)';q.fillRect(x-r,y0,2*r,h);}}
    const n=Math.round(90*Math.min(1,m*1.5));for(let i=0;i<n;i++){const px=x+(hash(i*3.1)-.5)*2*(r-4)+Math.sin(t*.7+i)*1.5,py=y0+5+((hash(i*7.7)+t*.012*(1+i%3))%1)*(h-9);q.fillStyle=`rgba(255,255,250,${.35+.6*m})`;q.beginPath();q.arc(px,py,1.1+(i%3)*.45,0,TAU);q.fill();}
    if(m>.3){q.fillStyle=`rgba(255,255,250,${.75*ss(.3,1,m)})`;ell(q,x,top+len-3,r*.8,3+7*ss(.3,1,m));q.fill();}
    bubbles.forEach(([u,s])=>{const y=mix(end+4,y0+3,u),px=x+(s%2?1:-1)*(5+8*u)+Math.sin(s*2+u*9)*2.5,rr=2.6+(s%3)*.8+u*1.2;if(y<y0+2)return;q.fillStyle='rgba(240,250,255,.28)';q.strokeStyle=m>.5?'rgba(120,150,150,.9)':'rgba(242,250,255,.95)';q.lineWidth=1.4;q.beginPath();q.arc(px,y,rr,0,TAU);q.fill();q.stroke();});
  }});
  rack(c,x,true,k);
}

// ── one flask: everything follows from the seconds since pouring began ──
const PT={app:.9,p0:1,p1:7,off:7.9,end:10.5},N=20;
const PILE=(()=>{const a=[];[[9,19,-19],[7,20,-32],[4,21,-44]].forEach(([n,d,y],r)=>{for(let i=0;i<n;i++)a.push({x:(i-(n-1)/2)*d+(hash(i+r*9)-.5)*5,y:y+(hash(i*2+r*7)-.5)*3,r:(hash(i*5+r*3)-.5)*1.5,d:hash(i*3+r)>.5?1:-1});});return a;})();
function outcome(tip,end){return tip==='high'?'leak':end==='deep'?'water':'ok';}
/* o: kind 'dry'|'sprout'; beans, stop, fun, pipe, lime: 0–1 how far each part is in place; tip, end: heights;
 * result 'ok'|'leak'|'water'; wait 0–1; tp seconds since the pour began (negative = not yet); t clock */
function unit(c,X,Y,S,o){
  const {kind,beans=1,stop=1,fun=1,pipe=1,lime=1,tip=TIP.deep,end=END.short,result='ok',wait=0,tp=-1,t=0}=o,germ=kind==='sprout';
  const w=seg(PT.p0,PT.p1,tp),flow=tp>PT.p0&&tp<PT.p1,base=surfAt(w),surf=result==='water'?base+16*ss(.25,1,w):base,sealed=surf<tip-1;
  const inPipe=result==='water'?ss(.12,.36,w):0,moved=result==='water'?ss(.36,1,w):0;
  const cloud=result!=='ok'?0:germ?ss(PT.p0+.8,PT.end,tp):.07*ss(PT.p0+1,PT.end,tp);
  const fall=(k,h=90)=>-(1-k)*h,A=k=>cl(k*2.2);
  c.save();c.translate(X,Y);c.scale(S,S);
  flaskBack(c);
  c.save();outline(c,3);c.clip();if(beans>0){c.globalAlpha=A(beans);PILE.slice(0,N).sort((a,b)=>a.y-b.y).forEach((p,i)=>{const y=p.y+fall(cl(beans*1.5-i*.02),150);germ?seedling(c,p.x,y,8.6,p.r,1.85,{dir:p.d,seed:i}):seedling(c,p.x,y,8.6,p.r,0,{dry:true,seed:i});});}c.restore();
  const cup=flow?cl((tp-PT.p0)*3):tp>=PT.p1?cl(1-(tp-PT.p1)/.5):0,head=sealed&&result==='ok'&&w>.05?76:0;
  const stem=tp<0||surf>=tip?null:Math.max(surf-head,CUP+44+tip-TIP.deep),dyF=fall(fun,100),dyP=fall(pipe,80);
  const parts=()=>{
    if(fun>0){c.save();c.globalAlpha=A(fun);c.translate(0,dyF);funnel(c,{tip,stem,full:cup>.02,cup});c.restore();}
    if(pipe>0){c.save();c.globalAlpha=A(pipe);glassPipe(c,pipeA(c,end,dyP));c.restore();if(inPipe>0){c.save();const p=route(end),L=along(p,inPipe);c.beginPath();c.moveTo(PX,end);if(inPipe>0){const n=30;for(let i=1;i<=n;i++)c.lineTo(...along(p,inPipe*i/n));}c.strokeStyle='rgba(96,190,240,.95)';c.lineWidth=4.6;c.stroke();c.restore();}}
  };
  const lid=STOP+Math.min(0,fall(stop));
  c.save();c.beginPath();c.rect(-200,lid,400,400);c.clip();parts();c.restore();
  if(result==='leak'&&cup>.02&&tip<surf){c.strokeStyle=POUR;c.lineWidth=4;c.beginPath();c.moveTo(FX,tip);c.lineTo(FX,surf);c.stroke();c.strokeStyle='rgba(235,250,255,.8)';c.lineWidth=1.3;ell(c,FX,surf,8+6*((t*2)%1),2.5+1.5*((t*2)%1));c.stroke();}
  flaskLiquid(c,surf);
  // carbon dioxide: a trace in room air, more where the seeds respire. The rising water drives the gas out.
  const gas=[];if(wait>0||tp>0){const n=germ?11:1;for(let i=0;i<n;i++){const born=i?ss(i/n*.8,i/n*.8+.2,wait):1;gas.push({i,born,out:PT.p0+.5+(i+.4)/n*(PT.p1-PT.p0-1)});}}
  const loose=[];
  gas.forEach(({i,born,out})=>{const hy=mix(-196,-66,(i*.618+.3)%1),y0=Math.min(surf-16,hy-(S0-surf)*.32),h=half(Math.max(-215,y0))-24,x=((i*.414+.72)%1-.5)*2*h+Math.sin(t*.9+i*2)*4,y=Math.max(-226,y0)+Math.cos(t*.8+i)*3-(1-born)*-26,u=result==='water'?0:seg(out,out+2.2,tp);
    if(!u){co2(c,x,y,born);return;}
    if(result==='ok'){const p=[[x,y]].concat(route(end)),[gx,gy]=along(p,u);loose.push([gx,gy,u>.94?(1-u)/.06:1]);}
    else{const top=CUP+tip-TIP.deep,p=[[x,y],[FX,tip+4],[FX,top-10],[FX+((i%3)-1)*34,top-62]],[gx,gy]=along(p,u);loose.push([gx,gy,u>.8?(1-u)/.2:1]);}});
  if(stop>0)stopper(c,fall(stop),A(stop));
  flaskFront(c);
  if(lime>0){c.save();c.globalAlpha=A(lime);c.translate(fall(lime,-120),0);
    const bub=[];if(result==='ok'&&tp>PT.p0)for(let j=0;j<44;j++){const s=PT.p0+.35+j*.13,u=(tp-s)/.85;if(s<PT.p1&&u>0&&u<1)bub.push([u,j]);}
    limeTube(c,{fill:TILT_FILL+.13*moved,cloud,bubbles:bub,t,pipe:pipe>=1||lime>=1&&pipe>0?()=>{glassPipe(c,pipeB(c,dyP));if(inPipe>=1){c.beginPath();c.moveTo(TX,HY+14);c.lineTo(TX,LIME_END);c.strokeStyle='rgba(96,190,240,.95)';c.lineWidth=4.6;c.stroke();}}:null});
    if(moved>0&&moved<1)for(let i=0;i<5;i++){const u=(t*1.1+i/5)%1;c.fillStyle='rgba(120,205,245,.8)';ell(c,TX+(i%2?1:-1)*(4+u*12),LIME_END+4+u*14,3*(1-u)+1,2*(1-u)+1);c.fill();}
    c.restore();}
  c.save();c.beginPath();c.rect(-200,-900,400,900+lid);c.clip();parts();c.restore();
  if(pipe>0){c.save();c.globalAlpha=A(pipe);c.translate(0,dyP);if(lime>0)hose(c,HOSE);else{glassPipe(c,pipeB(c));hose(c,HOSE);}if(inPipe>.5){c.strokeStyle='rgba(96,190,240,.95)';c.lineWidth=4.6;c.beginPath();c.moveTo(60,HY);c.lineTo(154,HY);c.stroke();}c.restore();}
  loose.forEach(q=>co2(c,...q));
  // pour along the glass rod into the bowl
  if(tp>0&&tp<PT.off){const y=CUP+tip-TIP.deep,app=tp<PT.p1?seg(0,PT.app,tp):1-seg(PT.p1+.1,PT.off,tp);if(app>.01)Pour.pourAlongRod(c,{rod:{tx:FX-46,ty:y-42,bx:FX+21,by:y+24},u:.24,R:20,H:46,f0:.82,f1:.03,pour:w,app,from:{x:FX-74,y:y-22},surfY:y+19,col:POUR,t,rodA:app});}
  c.restore();
  return{at:(x,y)=>[X+x*S,Y+y*S],surf,w,cloud,flow,sealed};
}

// ── demonstration (right half of drawLime) ──
const WAIT=[.6,4.6],POUR_AT=5;
function clockIcon(c,x,y,r,u){c.save();c.fillStyle='#0f241e';c.strokeStyle=C.yellow;c.lineWidth=3;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.stroke();c.fillStyle='rgba(253,224,71,.32)';c.beginPath();c.moveTo(x,y);c.arc(x,y,r-4,-Math.PI/2,-Math.PI/2+Math.PI*u);c.fill();D.line(c,[[x,y],[x+Math.sin(Math.PI*u)*(r-6),y-Math.cos(Math.PI*u)*(r-6)]],C.white,2.6);D.line(c,[[x,y],[x,y-r*.45]],C.white,3);c.restore();}
function bench(c,x,y,w,h){c.save();c.beginPath();c.rect(x,y,w,h);c.clip();const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#8a6a49');g.addColorStop(.14,'#6d5037');g.addColorStop(1,'#4b3524');c.fillStyle=g;c.fillRect(x,y,w,h);c.fillStyle='rgba(255,230,190,.35)';c.fillRect(x,y,w,2);c.restore();}
function stateTag(c,p,x,y,col,clock=null){const w=width(c,p)+(clock==null?0:46);if(clock!=null)clockIcon(c,x-w/2+16,y,17,clock);text(c,p,x+(clock==null?0:23),y+8,col);}
function demoSeeds(c,s,t){
  const e=s.started===null?-1:t-s.started,tp=e<0?-1:e-POUR_AT,wait=e<0?0:seg(...WAIT,e),Y=512,S=.83,X=[437,727];
  const U=X.map((x,i)=>unit(c,x,Y,S,{kind:i?'sprout':'dry',wait:wait||(e<0?0:.001),tp,t}));
  text(c,P('乾燥綠豆','Dry beans'),X[0]+30,556);text(c,P('萌芽綠豆','Germinating beans'),X[1]+30,556);
  if(e<0){
    stateTag(c,P('豆子一樣多，石灰水一樣多','Equal beans, equal limewater'),640,54,C.yellow);
    pill(c,P('薊頭漏斗','Thistle funnel'),434,130,C.cyan,{to:U[0].at(FX-10,CUP+4),min:350});
    pill(c,P('導管','Delivery tube'),610,176,C.cyan,{to:U[0].at(166,HY-6),max:690});
    pill(c,P('雙孔橡皮塞','Two-hole stopper'),800,130,C.orange,{to:U[1].at(30,STOP+8),max:932});
    pill(c,P('澄清石灰水','Limewater'),862,216,C.cyan,{to:U[1].at(TX+15,-110),max:932});
  }else if(tp<0)stateTag(c,P('靜置約 30 分鐘','Leave for about 30 minutes'),640,54,C.yellow,wait);
  else if(tp<PT.p1+.4)stateTag(c,P('沿玻璃棒加水：水把瓶內氣體擠進石灰水','Water pushes the gas into the limewater'),640,54,C.cyan);
  else{stateTag(c,P('同樣的做法，結果不同','Same method, different results'),640,54,C.yellow);if(tp>PT.end-1.4){pill(c,P('幾乎澄清','Nearly clear'),U[0].at(TX,0)[0]-4,176,C.cyan,{to:U[0].at(TX+15,-110),max:660});pill(c,P('明顯混濁','Clearly cloudy'),U[1].at(TX,0)[0]-4,176,C.white,{to:U[1].at(TX+15,-110),solid:true,max:934});}}
}
const BLOW=8.4;
function breathTube(c,x,Y,human,e,t){
  const on=e>0&&e<BLOW&&(e%2.1)<1.55,squeeze=on?Math.sin((e%2.1)/1.55*Math.PI):0,end=-62,top=-262,bub=[];
  if(e>0)for(let j=0;j<70;j++){const s=j*.12+.1,u=(e-s)/.8;if(s<BLOW&&(s%2.1)<1.55&&u>0&&u<1)bub.push([u,j]);}
  const cloud=(human?1:.07)*ss(.7,9,e),sx=x-140,sy=-330,ex=x;
  c.save();c.translate(0,Y);
  const straw=()=>{c.beginPath();c.moveTo(sx,sy+30);c.lineTo(ex-30,sy);c.quadraticCurveTo(ex,sy-8,ex,sy+26);c.lineTo(ex,end);};
  const glass=()=>{c.beginPath();c.moveTo(ex-44,sy);c.lineTo(ex-16,sy);c.arcTo(ex,sy,ex,sy+20,15);c.lineTo(ex,end);};
  const pipe=human?()=>{c.save();c.lineJoin='round';straw();c.strokeStyle='#5f7f86';c.lineWidth=13;c.stroke();straw();c.strokeStyle='#f3f1e6';c.lineWidth=10.5;c.stroke();straw();c.setLineDash([9,13]);c.strokeStyle='#ff9d7a';c.lineWidth=10.5;c.stroke();c.setLineDash([]);c.translate(-2,-2);straw();c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=2;c.stroke();c.restore();}:()=>glassPipe(c,glass,10);
  limeTube(c,{x,top,len:248,r:34,fill:.6,cloud,bubbles:bub,pipe,end,t,k:1.27});
  if(human){
    // breath enters the straw; no face is drawn
    ell(c,sx,sy+30,3.5,6.5);c.fillStyle='#2b4a48';c.fill();
    if(on)for(let i=0;i<3;i++){const u=(t*1.5+i/3)%1;co2(c,mix(sx-62,sx-12,u),sy+44-u*12+(i-1)*9*(1-u),Math.sin(u*Math.PI),3.6);}
    arrow(c,sx-64,sy+76,sx-8,sy+58,on?C.yellow:C.muted,5);
  }else{
    const bx=x-128,by=sy,k=1-.24*squeeze,g=c.createRadialGradient(bx-12,by-14,3,bx,by,46);g.addColorStop(0,'#f08a78');g.addColorStop(.45,'#c03c30');g.addColorStop(1,'#6d1914');
    c.fillStyle=g;c.beginPath();c.moveTo(bx+58,by-7);c.bezierCurveTo(bx+40,by-8,bx+34,by-34*k,bx,by-36*k);c.bezierCurveTo(bx-48,by-34*k,bx-48,by+34*k,bx,by+36*k);c.bezierCurveTo(bx+34,by+34*k,bx+40,by+8,bx+58,by+7);c.closePath();c.fill();c.strokeStyle='#4f100c';c.lineWidth=2;c.stroke();c.fillStyle='rgba(255,255,255,.35)';ell(c,bx-14,by-20*k,13,5);c.fill();
    hose(c,[[bx+54,by],[bx+62,by],[bx+76,by],[ex-30,by]]);
    if(squeeze>.05){arrow(c,bx,by-66,bx,by-42*k,C.yellow,5);arrow(c,bx,by+66,bx,by+42*k,C.yellow,5);}
  }
  c.restore();return{surf:Y-160};
}
function demoBreath(c,s,t){
  const e=s.started===null?-1:t-s.started,Y=512,X=[528,826];
  breathTube(c,X[0],Y,false,e,t);breathTube(c,X[1],Y,true,e,t);
  text(c,P('周圍空氣','Room air'),X[0],556);text(c,P('呼出的氣體','Exhaled air'),X[1],556);
  text(c,P('擠壓打氣球','Pump air'),X[0]-118,292,C.muted);text(c,P('用吸管吹氣','Blow gently'),X[1]-128,292,C.muted);
  if(e<0){stateTag(c,P('石灰水一樣多，都是澄清的','Equal limewater, both clear'),640,54,C.yellow);c.save();c.setLineDash([8,6]);D.line(c,[[X[0]+36,346],[X[1]-36,346]],C.yellow,2.5);c.restore();}
  else if(e<BLOW)stateTag(c,P('通入一樣多的氣體','Same amount of gas each'),640,54,C.cyan);
  else{stateTag(c,P('只有氣體不同，結果不同','Only the gas differs'),640,54,C.yellow);pill(c,P('幾乎澄清','Nearly clear'),X[0]-104,404,C.cyan,{min:346,to:[X[0]-16,430]});pill(c,P('明顯混濁','Clearly cloudy'),X[1]-132,404,C.white,{solid:true,to:[X[1]-16,430]});}
}
function demo(c,s,t){D.round(c,340,20,600,560,16,'#16332b',C.edge);c.save();c.beginPath();c.roundRect(341,21,598,558,15);c.clip();bench(c,340,506,600,76);s.trial==='human'?demoBreath(c,s,t):demoSeeds(c,s,t);c.restore();}
function explain(s){
  const on=s.started!==null&&s.started!==undefined;
  if(s.trial==='human')return on?{title:P('呼出的氣體讓石灰水變混濁','Exhaled air turns limewater cloudy'),text:P('兩支試管通入一樣多的氣體，只有氣體來源不同。呼出的氣體含較多二氧化碳，很快產生白色沉澱；周圍空氣也有一點點二氧化碳，所以是「幾乎澄清」。混濁表示含有二氧化碳，不代表只有二氧化碳。','Both tubes receive the same amount of gas; only its source differs. Exhaled air holds more carbon dioxide and soon forms a white precipitate. Room air holds a little too, so that tube stays nearly clear. Cloudiness shows CO₂ is present, not that it is the only gas.')}:{title:P('先確認起始條件一樣','Check that both start the same'),text:P('兩支試管的石灰水一樣多、一樣澄清，管口都伸到液面下。按「開始教師示範」，看吹氣與打氣的結果。','Both tubes hold equal, clear limewater, with the tube end below the surface. Start the demonstration to compare blowing with pumping air.')};
  return on?{title:P('加水把瓶內氣體擠進石灰水','Water drives the gas into the limewater'),text:P('先靜置約 30 分鐘，讓氣體累積。再沿玻璃棒把水倒進薊頭漏斗：水封住漏斗管口，氣體跑不掉，只能經導管冒進石灰水。萌芽綠豆呼吸作用旺盛，石灰水變混濁；乾燥綠豆的呼吸作用很微弱（不是沒有），幾乎保持澄清。CO₂ 符號只是示意，時間也縮短了。','Leave it about 30 minutes for gas to collect. Then pour water along a glass rod into the thistle funnel: water seals its tip, so the gas can only bubble through the delivery tube. Germinating beans respire strongly and the limewater turns cloudy. Dry beans respire very weakly (not zero), so it stays nearly clear. CO₂ symbols are a model and time is shortened.')}:{title:P('兩套裝置，只有豆子不同','Two set-ups; only the beans differ'),text:P('一瓶放萌芽綠豆，一瓶放等量的乾燥綠豆。薊頭漏斗的管口接近瓶底；導管只剛穿過橡皮塞，另一端伸到石灰水的液面下。想一想：為什麼兩根管子要一長一短？','One flask holds germinating beans, the other the same amount of dry beans. The funnel reaches near the bottom; the delivery tube ends just under the stopper, and its far end dips below the limewater. Why is one tube long and the other short?')};
}

// ══ 動手做 ══
const W=960,H=530,LAB={stage:1,day:0,play:false,seen:false,on:{},at:{},tip:null,end:null,waitAt:null,waited:false,pourAt:null,clock:0,msg:null};
const PARTS=['beans','stop','fun','pipe','lime'],NAMES={beans:P('萌芽綠豆','Germinating beans'),stop:P('雙孔橡皮塞','Two-hole stopper'),fun:P('薊頭漏斗','Thistle funnel'),pipe:P('導管','Delivery tube'),lime:P('石灰水試管','Limewater tube')};
const SL={x0:210,x1:790,y:466};let ui=null,ctx=null,raf=0,last=0,drag=false;const photo={};
const ready=()=>PARTS.every(k=>LAB.on[k])&&LAB.tip&&LAB.end;
const cotton=(()=>{let cv;return()=>{if(cv)return cv;cv=document.createElement('canvas');cv.width=800;cv.height=400;const c=cv.getContext('2d');c.scale(2,2);c.save();ell(c,200,100,170,58);c.clip();c.fillStyle='#dfe7e6';c.fillRect(0,0,400,200);
  for(let i=0;i<420;i++){const a=hash(i)*TAU,r=Math.sqrt(hash(i+.5)),x=200+Math.cos(a)*r*168,y=100+Math.sin(a)*r*56,q=7+hash(i*3)*15,g=c.createRadialGradient(x-q*.2,y-q*.3,0,x,y,q);g.addColorStop(0,'rgba(255,255,255,.75)');g.addColorStop(.6,'rgba(240,246,245,.35)');g.addColorStop(1,'rgba(168,186,186,0)');c.fillStyle=g;c.fillRect(x-q,y-q,2*q,2*q);}
  c.lineWidth=.7;for(let i=0;i<260;i++){const a=hash(i*9)*TAU,r=Math.sqrt(hash(i*4+.2)),x=200+Math.cos(a)*r*166,y=100+Math.sin(a)*r*55;c.strokeStyle=i%2?'rgba(255,255,255,.7)':'rgba(140,162,162,.32)';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(hash(i)-.5)*30,y+(hash(i+7)-.5)*16,x+(hash(i+2)-.5)*40,y+(hash(i+4)-.5)*20);c.stroke();}c.restore();return cv;};})();
const BEDS=[[-92,-26],[-22,-34],[50,-32],[112,-20],[-126,6],[-54,0],[18,0],[84,8],[-86,34],[-8,38],[64,38]].map(([x,y],i)=>({x:x+(hash(i+1)-.5)*10,y:y+(hash(i+20)-.5)*5,r:(hash(i+40)-.5)*2.2,d:x<-70?1:x>60?-1:hash(i+61)>.45?1:-1,lag:(hash(i+80)-.5)*.5}));
function dish(c,X,Y,k,wet,day){
  const rx=194,ry=70,h=34;c.save();c.translate(X,Y);c.scale(k,k);G.shadow(c,0,h+ry*.55,480,1);
  c.fillStyle=G.cylGrad(c,-rx,rx,'170,215,235',.2);c.beginPath();c.moveTo(-rx,0);c.lineTo(-rx+4,h);c.ellipse(0,h,rx-4,ry,0,Math.PI,0,true);c.lineTo(rx,0);c.ellipse(0,0,rx,ry,0,0,Math.PI,true);c.fill();
  c.strokeStyle='rgba(214,240,250,.5)';c.lineWidth=2;ell(c,0,0,rx,ry,Math.PI,TAU);c.stroke();
  c.drawImage(cotton(),-212,-92,424,212);
  if(wet){c.save();ell(c,0,14,178,61);c.clip();c.fillStyle='rgba(120,176,196,.26)';c.fillRect(-200,-80,400,180);for(let i=0;i<46;i++){const a=hash(i*11)*TAU,r=Math.sqrt(hash(i*6)),x=Math.cos(a)*r*160,y=13+Math.sin(a)*r*52;c.fillStyle='rgba(255,255,255,.75)';ell(c,x,y,2.6,1.2);c.fill();}c.restore();}
  BEDS.slice().sort((a,b)=>a.y-b.y).forEach((b,i)=>{const g=wet?Math.max(0,day+b.lag*Math.min(1,day)):0;seedling(c,b.x,b.y+6,16,b.r,Math.min(3.1,g),{dir:b.d,dry:!wet,seed:i*3});});
  c.strokeStyle=EDGE;c.lineWidth=3.4;ell(c,0,0,rx,ry,0,Math.PI);c.stroke();c.lineWidth=2.6;c.beginPath();c.moveTo(-rx,0);c.lineTo(-rx+4,h);c.ellipse(0,h,rx-4,ry,0,Math.PI,0,true);c.lineTo(rx,0);c.stroke();
  c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=4;ell(c,0,h*.5,rx-6,ry,Math.PI*.62,Math.PI*.8);c.stroke();c.restore();
}
function photoDish(c,set,x,y,w,h,day){const i=Math.min(2,Math.floor(day)),f=day-i;[[i,1],[i+1,f]].forEach(([k,a])=>{const p=set[k];let m=photo[p];if(!m){m=photo[p]=new Image();m.onload=draw;m.src=p;}if(m.complete&&m.naturalWidth&&a>0){const s=Math.min(w/m.naturalWidth,h/m.naturalHeight);c.save();c.globalAlpha=a;c.drawImage(m,x+(w-m.naturalWidth*s)/2,y+(h-m.naturalHeight*s)/2,m.naturalWidth*s,m.naturalHeight*s);c.restore();}});}
const dayText=d=>{const n=Math.round(d*10)/10;return P(`第 ${n} 天`,`Day ${n}`);};
function stage1(c){
  const d=LAB.day;bench(c,0,330,W,H-330);
  text(c,dayText(d),480,62,C.yellow,'center',44);
  [[PHOTOS.wet,252,true,P('溼棉花＋綠豆','Beans on wet cotton')],[PHOTOS.dry,708,false,P('乾棉花＋綠豆','Beans on dry cotton')]].forEach(([set,x,wet,p])=>{set.length===4?photoDish(c,set,x-210,110,420,260,d):dish(c,x,250,1.12,wet,d);text(c,p,x,118,wet?C.cyan:C.white,'center',26);});
  // slider inside the picture
  D.round(c,24,410,912,108,16,'rgba(11,26,21,.88)',C.edge);const x=mix(SL.x0,SL.x1,d/3);
  D.line(c,[[SL.x0,SL.y],[SL.x1,SL.y]],'#3a5a50',12);D.line(c,[[SL.x0,SL.y],[x,SL.y]],C.yellow,12);
  for(let i=0;i<4;i++){const q=mix(SL.x0,SL.x1,i/3);D.line(c,[[q,SL.y-13],[q,SL.y+13]],C.white,3);text(c,P(`第 ${i} 天`,`Day ${i}`),q,SL.y+42,i===Math.round(d)?C.yellow:C.muted);}
  text(c,P('拖曳時間','Drag time'),106,SL.y+8,C.white);c.fillStyle=C.yellow;c.strokeStyle=C.white;c.lineWidth=4;c.beginPath();c.arc(x,SL.y,18,0,TAU);c.fill();c.stroke();
}
const CARD=i=>[20,22+i*98,286,88];
function icon(c,k,x,y){
  c.save();c.translate(x,y);
  if(k==='beans'){[[-15,8,.3,1],[14,10,-.4,-1],[0,-8,.1,1]].forEach(([a,b,r,d],i)=>seedling(c,a,b,9,r,1.8,{dir:d,seed:i}));}
  else if(k==='stop'){c.scale(.72,.72);c.translate(0,274);stopper(c,0,1);}
  else if(k==='fun'){c.beginPath();c.rect(-40,-39,80,78);c.clip();c.scale(.62,.62);c.translate(-FX,-CUP-34);funnel(c,{tip:TIP.deep});}
  else if(k==='pipe'){c.scale(.46,.46);c.translate(-104,262);glassPipe(c,pipeA(c,-230));glassPipe(c,()=>{c.beginPath();c.moveTo(142,HY);c.lineTo(TX-18,HY);c.arcTo(TX,HY,TX,HY+22,16);c.lineTo(TX,-190);});hose(c,HOSE);}
  else{c.scale(.36,.36);G.tube(c,{x:0,y:-98,len:194,r:26,fill:.62,col:milkCol(0),colA:.4});}
  c.restore();
}
const LX=512,LY=496,LS=.93;
const heightOf=(k,now)=>{const hang=k==='tip'?-172:END.short,v=LAB[k];if(k==='tip'&&!v)return hang;const to=k==='tip'?TIP[v]:END[v||'short'],a=LAB.at[k];return a?mix(a[0],to,ss(0,.6,now-a[1])):to;};
const partK=(k,now)=>LAB.on[k]?1-Math.pow(1-cl((now-LAB.at[k])/.7),3)||.001:0;
function stage2(c,t){
  bench(c,0,LY-6,W,H-LY+6);
  PARTS.forEach((k,i)=>{const [x,y,w,h]=CARD(i),on=LAB.on[k];D.round(c,x,y,w,h,14,on?'#14302a':'#21483c',on?C.edge:C.yellow);c.save();if(on)c.globalAlpha=.42;icon(c,k,x+52,y+h/2);c.restore();const rows=D.tr(NAMES[k]);
    if(width(c,rows)<w-112)text(c,rows,x+102,y+h/2+8,on?C.muted:C.white,'left');else{const a=rows.split(' '),b=a.pop();text(c,a.join(' '),x+102,y+h/2-6,on?C.muted:C.white,'left');text(c,b,x+102,y+h/2+24,on?C.muted:C.white,'left');}
    if(on)text(c,'✓',x+84,y+30,C.green,'center',24);});
  const pk=k=>partK(k,t),tip=heightOf('tip',t),end=heightOf('end',t);
  const u=unit(c,LX,LY,LS,{kind:'sprout',beans:pk('beans'),stop:pk('stop'),fun:pk('fun'),pipe:pk('pipe'),lime:pk('lime'),tip,end,t:0});
  if(LAB.on.fun)pill(c,!LAB.tip?P('管口要多深？','How deep?'):LAB.tip==='deep'?P('漏斗管口：近瓶底','Funnel tip: near bottom'):P('漏斗管口：停在上方','Funnel tip: high up'),LX,508,LAB.tip?C.cyan:C.yellow,{to:u.at(FX+6,tip-3),max:954});
  if(LAB.on.pipe)pill(c,!LAB.end?P('導管要伸多深？','Tube: how deep?'):LAB.end==='short'?P('導管：剛過橡皮塞','Tube: just under stopper'):P('導管：伸到瓶底','Tube: near the bottom'),776,118,LAB.end?C.orange:C.yellow,{to:LAB.on.fun&&LAB.end==='deep'?u.at(PX+4,-215):u.at(PX+4,end-3),max:954});
}
function simNow(t){return{wait:LAB.waited?1:LAB.waitAt===null?0:seg(0,3.4,t-LAB.waitAt),tp:LAB.pourAt===null?-1:t-LAB.pourAt};}
function stage3(c,t){
  bench(c,0,LY-6,W,H-LY+6);const {wait,tp}=simNow(t),r=outcome(LAB.tip,LAB.end),X=[158,640],S=.84,Y=482;
  const U=X.map((x,i)=>unit(c,x,Y,S,{kind:i?'sprout':'dry',tip:TIP[LAB.tip],end:END[LAB.end],result:r,wait:wait||.001,tp,t}));
  X.forEach((x,i)=>text(c,i?P('萌芽綠豆','Germinating beans'):P('乾燥綠豆','Dry beans'),x+8,519));
  if(tp<0){const w=LAB.waitAt!==null;stateTag(c,w?LAB.waited?P('30 分鐘到了，可以倒水','30 minutes passed: pour now'):P('靜置 30 分鐘','Waiting 30 minutes'):P('先靜置，讓氣體累積','First wait for gas to collect'),480,38,C.yellow,w?wait:null);}
  else if(r==='ok'){if(tp>PT.end-1.2)U.forEach((u,i)=>pill(c,i?P('明顯混濁','Clearly cloudy'):P('幾乎澄清','Nearly clear'),u.at(TX,0)[0]+18,130,i?C.white:C.cyan,{to:u.at(TX+15,-110),solid:!!i,min:X[i]+40}));}
  else if(r==='leak'){if(tp>1.6)U.forEach((u,i)=>{const p=u.at(FX,CUP+TIP.high-TIP.deep);if(tp<PT.p1+1.2)for(const s of [0,1])arrow(c,p[0]+(s?10:34),p[1]-14,p[0]+(s?18:56),p[1]-(s?42:32),C.orange,4);pill(c,P('氣體從漏斗跑掉','Gas escapes here'),p[0]+176,46,C.orange,{to:[p[0]+34,p[1]+2]});if(tp>4)pill(c,P('石灰水沒變化','No change'),u.at(TX,0)[0]+18,150,C.cyan,{to:u.at(TX+15,-110),min:X[i]+40});});}
  else if(tp>3.2)U.forEach((u,i)=>pill(c,P('擠過去的是水','Water is pushed over'),u.at(106,0)[0]+12,150,C.orange,{to:u.at(108,HY-4),min:X[i]+20}));
}
const HOW={
  ok:P('成功！水封住漏斗管口，氣體只能走導管，冒進石灰水。萌芽綠豆那一支變混濁：瓶內累積了較多二氧化碳。乾燥綠豆那一支幾乎澄清：呼吸作用很微弱（不是沒有），空氣中也有一點二氧化碳。混濁表示「有」二氧化碳，不代表只有二氧化碳。','It works! Water seals the funnel, so gas must bubble through the limewater. The germinating side turns cloudy: more CO₂ had collected. The dry side stays nearly clear: dry seeds respire very weakly (not zero) and air holds a little CO₂. Cloudiness shows CO₂ is present, not that it is the only gas.'),
  leak:P('漏斗管口太高，水面碰不到它，沒有「水封」。氣體從漏斗跑掉，石灰水沒有變化。這不表示豆子沒有產生二氧化碳。回去把漏斗管口往下伸吧！','The funnel tip is above the water, so nothing seals it. Gas escapes through the funnel and the limewater does not change. This does not mean the beans made no CO₂. Go back and lower the tip.'),
  water:P('導管伸得太深，管口被上升的水淹住。瓶內氣體出不去，被擠進石灰水的是水，所以看不出差別。導管只要剛穿過橡皮塞就好。','The delivery tube reaches too deep, and the rising water covers its end. The gas is trapped, and water is pushed into the limewater instead, so no difference shows. The tube should end just under the stopper.')};
function result(){
  if(LAB.stage===1){const d=LAB.day;return d<.25?P('兩盤豆子一樣多，只差在有沒有水。拖曳時間，看哪一盤會改變。','Equal beans in both dishes; only water differs. Drag time and see which dish changes.'):d<.95?P('溼棉花上的綠豆吸水膨脹，種皮撐開。乾燥的綠豆沒有變化。','On wet cotton the beans take in water and swell. The dry beans do not change.'):d<1.95?P('種皮裂開，胚根先鑽出來。種子開始萌芽，呼吸作用變旺盛。','The seed coat splits and the radicle comes out first. Germination has begun and respiration speeds up.'):P('胚根變長，下胚軸伸長，把豆子抬起來。乾燥的綠豆仍沒有變化：它還活著，只是呼吸作用很微弱。','The radicle grows and the hypocotyl lengthens, lifting the bean. The dry beans look the same: still alive, but respiring very weakly.');}
  if(LAB.stage===2){if(LAB.msg)return LAB.msg;const n=PARTS.filter(k=>LAB.on[k]).length;if(ready())return P('裝好了。乾燥綠豆那一瓶會用一模一樣的裝法。你選的深度對不對？倒水就知道。','Assembled. The dry-bean flask is set up exactly the same way. Are your depths right? Pour water to find out.');if(LAB.on.fun&&!LAB.tip)return P('漏斗要插多深？用下面的按鈕決定。','How deep should the funnel go? Choose below.');if(LAB.on.pipe&&!LAB.end)return P('導管在瓶子裡要伸多深？用下面的按鈕決定。','How far should the delivery tube reach into the flask? Choose below.');return n?P('繼續點左邊的零件。','Tap the next part on the left.'):P('點左邊的零件，把裝置裝起來。想一想：哪一個要最先放？','Tap the parts on the left to build the set-up. Which one must go in first?');}
  const {tp}=simNow(LAB.clock);
  if(LAB.pourAt===null)return LAB.waited?P('瓶內氣體累積了 30 分鐘。沿玻璃棒倒水，看看氣體往哪裡去。','Gas has collected for 30 minutes. Pour water along the rod and see where the gas goes.'):P('兩瓶裝法一樣，只有豆子不同。先靜置 30 分鐘，再倒水。','Both flasks are set up alike; only the beans differ. Wait 30 minutes, then pour.');
  return tp<PT.end-1.2?P('水沿著玻璃棒流進漏斗，瓶內水面上升。注意看氣體往哪裡去。','Water runs down the rod into the funnel and rises in the flask. Watch where the gas goes.'):HOW[outcome(LAB.tip,LAB.end)];
}
function busy(){const t=LAB.clock;if(LAB.play)return true;if(LAB.stage===2)return Object.values(LAB.at).some(a=>t-(Array.isArray(a)?a[1]:a)<.8);if(LAB.stage===3)return LAB.waitAt!==null&&!LAB.waited||LAB.pourAt!==null&&t-LAB.pourAt<PT.end+.6;return false;}
const active=()=>B.getTab().id===TAB&&!document.hidden;
function draw(){
  if(!ui||ui.root.hidden)return;const cv=ui.canvas,k=Math.max(1,Math.min(2.6,cv.getBoundingClientRect().width/W*(window.devicePixelRatio||1))),w=Math.round(W*k);if(cv.width!==w){cv.width=w;cv.height=Math.round(H*k);}
  const c=ctx;c.setTransform(cv.width/W,0,0,cv.height/H,0,0);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#17382f');g.addColorStop(1,'#11261f');c.fillStyle=g;c.fillRect(0,0,W,H);
  [0,stage1,stage2,stage3][LAB.stage](c,LAB.clock);const r=D.tr(result());if(ui.result.textContent!==r)ui.result.textContent=r;
}
function frame(now){
  raf=0;if(!active()){last=0;return;}const dt=last?Math.min(.1,(now-last)/1000):0;last=now;LAB.clock+=dt;
  if(LAB.play){LAB.day=Math.min(3,LAB.day+dt*.5);if(LAB.day>=3){LAB.play=false;buttons();}}
  if(LAB.stage===3&&LAB.waitAt!==null&&!LAB.waited&&LAB.clock-LAB.waitAt>3.4){LAB.waited=true;buttons();}
  draw();if(busy())raf=requestAnimationFrame(frame);else{last=0;buttons();}
}
function run(){draw();if(!raf&&active()&&busy()){last=0;raf=requestAnimationFrame(frame);}}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0;last=0;}
function go(n){LAB.stage=n;LAB.play=false;LAB.msg=null;if(n===3){LAB.waitAt=LAB.pourAt=null;LAB.waited=false;}buttons();run();}
function clearParts(){LAB.on={};LAB.at={};LAB.tip=LAB.end=null;LAB.msg=null;}
function add(k){
  LAB.msg=null;if(LAB.on[k])return;
  if(k==='beans'&&LAB.on.stop)LAB.msg=P('瓶口已經塞住，豆子放不進去。按「拆掉重裝」，先放豆子。','The flask is already closed. Press “Take apart” and add the beans first.');
  else if((k==='fun'||k==='pipe')&&!LAB.on.stop)LAB.msg=P('漏斗和導管要穿過橡皮塞的孔。先塞上雙孔橡皮塞。','The funnel and delivery tube pass through the stopper holes. Fit the two-hole stopper first.');
  else{LAB.on[k]=true;LAB.at[k]=LAB.clock;}
  buttons();run();
}
function depth(k,v){const from=heightOf(k,LAB.clock);LAB[k]=v;LAB.at[k]=[from,LAB.clock];LAB.msg=null;buttons();run();}
function buttons(){
  if(!ui)return;const s=LAB.stage,full=ready(),has=PARTS.some(k=>LAB.on[k]),pouring=LAB.pourAt!==null;
  const rows=[[P('步驟','Stage'),[[P('① 縮時觀察','① Time-lapse'),()=>go(1),{on:s===1}],[P('② 組裝裝置','② Assemble'),()=>go(2),{on:s===2}],[P('③ 倒水觀察','③ Pour water'),()=>go(3),{on:s===3,off:!full}]]]];
  if(s===1)rows.push([null,[[LAB.play?P('停住','Stop'):P('縮時播放','Play time-lapse'),()=>{if(LAB.play)LAB.play=false;else{if(LAB.day>=3)LAB.day=0;LAB.play=true;}buttons();run();}]]]);
  if(s===2){rows.push([P('漏斗管口','Funnel tip'),[[P('接近瓶底','Near the bottom'),()=>depth('tip','deep'),{on:LAB.tip==='deep',off:!LAB.on.fun}],[P('停在瓶子上方','High in the flask'),()=>depth('tip','high'),{on:LAB.tip==='high',off:!LAB.on.fun}]]]);
    rows.push([P('導管在瓶內','Delivery tube'),[[P('剛過橡皮塞','Just under stopper'),()=>depth('end','short'),{on:LAB.end==='short',off:!LAB.on.pipe}],[P('伸到瓶底附近','Near the bottom'),()=>depth('end','deep'),{on:LAB.end==='deep',off:!LAB.on.pipe}]]]);}
  if(s===3)rows.push([null,[[P('靜置 30 分鐘','Wait 30 minutes'),()=>{LAB.waitAt=LAB.clock;buttons();run();},{off:LAB.waitAt!==null}],[P('沿玻璃棒倒水','Pour water'),()=>{LAB.pourAt=LAB.clock;buttons();run();},{off:!LAB.waited||pouring}],[P('回去改裝置','Change the set-up'),()=>go(2)]]]);
  rows.push([null,[...(s===2?[[P('拆掉重裝','Take apart'),()=>{clearParts();buttons();run();},{off:!has}]]:[]),[P('全部重來','Reset all'),()=>{clearParts();LAB.day=0;go(1);}]]]);
  const focus=document.activeElement&&ui.controls.contains(document.activeElement)?document.activeElement.dataset.zh:null;
  ui.controls.replaceChildren(...rows.map(([label,items])=>{const g=document.createElement('div');g.className='lime-group';if(label){const l=document.createElement('span');l.textContent=D.tr(label);g.append(l);}items.forEach(([p,fn,o={}])=>{const b=document.createElement('button');b.type='button';b.dataset.zh=p[0];b.dataset.en=p[1];b.textContent=D.tr(p);b.disabled=!!o.off;if('on' in o){b.classList.toggle('active',o.on);b.setAttribute('aria-pressed',o.on);}b.addEventListener('click',fn);g.append(b);});return g;}));
  if(focus){const b=[...ui.controls.querySelectorAll('button')].find(n=>n.dataset.zh===focus&&!n.disabled);if(b)b.focus({preventScroll:true});}
}
function mount(){
  const css=document.createElement('style');css.textContent=`.lime-lab{display:flex;flex-direction:column;gap:10px;margin:24px 0;padding:16px;background:var(--bg-panel);border:2px solid var(--rule-color);border-radius:16px}.lime-lab h2{color:var(--chalk-teal);margin:0}.lime-lab .lime-sub{margin:0}.lime-lab canvas{display:block;margin:0 auto;aspect-ratio:${W}/${H};width:min(100%,calc((100vh / var(--tvz,1) - 150px) * ${W/H}));min-width:min(100%,620px);border-radius:12px;touch-action:pan-y;-webkit-user-select:none;user-select:none}.lime-result{border-left:5px solid var(--chalk-yellow);background:#21483c;padding:10px 16px;border-radius:10px;font-size:22px;line-height:1.5;min-height:86px}.lime-controls{display:flex;flex-wrap:wrap;gap:8px 18px}.lime-group{display:flex;flex-wrap:wrap;align-items:center;gap:6px}.lime-group span{font-size:22px;color:var(--chalk-muted)}.lime-controls button{font-size:18px;min-height:44px;padding:6px 12px}.lime-note{margin:0;font-size:22px;color:var(--chalk-muted)}`;document.head.append(css);
  const root=document.createElement('section');root.id='limeLab';root.className='lime-lab lab-panel';root.hidden=true;
  const el=(tag,cls,p)=>{const n=document.createElement(tag);n.className=cls;if(p){n.dataset.zh=p[0];n.dataset.en=p[1];n.textContent=D.tr(p);}root.append(n);return n;};
  el('h2','',P('動手做：從種豆子到石灰水','Hands-on: from beans to limewater'));el('p','lime-sub',P('先看綠豆萌芽，再自己裝儀器、倒水。裝錯也沒關係，看看會發生什麼事。','Watch beans germinate, then build the set-up and pour. Mistakes are fine: see what they do.'));
  const canvas=el('canvas','');const res=el('div','lime-result');res.setAttribute('aria-live','polite');const controls=el('div','lime-controls');
  el('p','lime-note',P('模型圖：時間縮短，CO₂ 符號不是實際大小或數量。真實操作由老師帶領。','Model: time is shortened; CO₂ symbols are not to scale or count. Real work is teacher-led.'));
  ui={root,canvas,result:res,controls};ctx=canvas.getContext('2d');
  const pos=e=>{const r=canvas.getBoundingClientRect();return[(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];},slide=x=>{LAB.day=3*cl((x-SL.x0)/(SL.x1-SL.x0));draw();};
  canvas.addEventListener('pointerdown',e=>{const [x,y]=pos(e);if(LAB.stage===1&&y>404){drag=true;canvas.setPointerCapture(e.pointerId);if(LAB.play){LAB.play=false;buttons();}slide(x);}});
  canvas.addEventListener('pointermove',e=>{const [x,y]=pos(e);if(drag)slide(x);else canvas.style.cursor=LAB.stage===1&&y>404||LAB.stage===2&&PARTS.some((k,i)=>!LAB.on[k]&&inside(CARD(i),x,y))?'pointer':'';});
  const inside=([a,b,w,h],x,y)=>x>=a&&x<=a+w&&y>=b&&y<=b+h;for(const n of ['pointerup','pointercancel'])canvas.addEventListener(n,()=>{drag=false;});
  canvas.addEventListener('click',e=>{if(LAB.stage!==2)return;const [x,y]=pos(e),i=PARTS.findIndex((k,j)=>inside(CARD(j),x,y));if(i>=0)add(PARTS[i]);});
  function sync(){const on=B.getTab().id===TAB;const quiz=document.getElementById('quizBlock');if(quiz?quiz.previousElementSibling!==root:!root.parentNode)(quiz?quiz.before(root):document.querySelector('.closure').after(root));root.hidden=!on;canvas.setAttribute('aria-label',D.tr(P('動手做：綠豆萌芽與石灰水實驗','Hands-on: bean germination and limewater')));if(on){buttons();run();}else stop();}
  new MutationObserver(sync).observe(document.getElementById('lessonTabs'),{childList:true});document.addEventListener('visibilitychange',()=>document.hidden?stop():run());addEventListener('resize',draw);if(document.fonts)document.fonts.ready.then(draw);
  sync();
}
window.RespLime={demo,explain};
// The lesson registers itself in a later script, so wait until it exists.
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
})();
