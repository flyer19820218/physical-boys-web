/* 「氮廢物，怎麼排？」分頁的動畫：氨、尿素、尿酸，立體剖面版（2026-12-24）。
 * 由 excretion_water_1019_v1.js 的 window.ExcArt 掛勾呼叫，參數與原本的 drawNitrogen 相同；同一個 t 一定畫出同一個畫面。
 * 沿用現有的圖：草履蟲、鴿子（excretion_ai_1019）、全身圖與腎臟縱切面（urinary3d_1224_v1）、肝臟與心臟（glucose_1224_v1）。
 * 細胞膜剖面、血管、膀胱、鳥的內臟與排出物由這裡畫，是示意模型：大小、數量、快慢都不是實際比例。血液只有鮮紅與暗紅，不畫藍色。
 * 不動的部分先畫在快取圖層，每一格只重畫會動的東西與標籤。
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,P=(zh,en)=>[zh,en],TAU=Math.PI*2;
const C={white:'#f2ecd9',yellow:'#fde047',cyan:'#55e9ff',green:'#4ade80',red:'#ff9a9e',orange:'#fb923c',muted:'#b9cbbd',edge:'#47675d',ink:'#0b1a15',panel:'#16332b',urine:'#f5c542',nh3:'#a78bfa',urea:'#c4b5fd',uric:'#fff6e2',tan:'#d9a873',water:'#7dd3fc'};
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,smooth=u=>{u=clamp(u);return u*u*(3-2*u);};
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];},rgba=(h,a)=>`rgba(${hex(h).join(',')},${a})`;
const tint=(a,b,u)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(mix(v,q[i],clamp(u))).toString(16).padStart(2,'0')).join('');};
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let r=Math.imul(seed^seed>>>15,1|seed);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
const BIO='assets/biology/',PIC={cell:BIO+'excretion_ai_1019/paramecium.png',bird:BIO+'excretion_ai_1019/pigeon_ledge.jpg',body:BIO+'urinary3d_1224_v1/over.webp?v=20261224-f',kidney:BIO+'urinary3d_1224_v1/kidney_section.webp?v=20261224-f',liver:BIO+'glucose_1224_v1/liver_pancreas.png',heart:BIO+'glucose_1224_v1/heart.png',residue:BIO+'excretion_waste3d_1224_v1/residue.webp?v=20261224-b'};
const PICS={};
function pic(k){let im=PICS[k];if(!im){im=PICS[k]=new Image();im.onload=()=>B.draw();im.src=PIC[k];}return im.complete&&im.naturalWidth?im:null;}
const store={},once=(key,make)=>store[key]||(store[key]=make());
function canvasOf(w,h,k,paint){const e=document.createElement('canvas');e.width=Math.ceil(w*k);e.height=Math.ceil(h*k);const c=e.getContext('2d');c.scale(k,k);c.lineCap=c.lineJoin='round';paint(c);return e;}
// 一塊面板的靜態圖層；needs 裡的圖都載入後才快取
function layer(c,key,R,needs,paint){if(!needs.every(k=>pic(k)))return;c.drawImage(once(key,()=>canvasOf(R[2],R[3],2,k=>{k.translate(-R[0],-R[1]);k.beginPath();k.roundRect(...R,16);k.clip();paint(k);})),...R);}
const fade=(c,a,fn)=>{if(a<=0)return;c.save();c.globalAlpha*=Math.min(1,a);fn();c.restore();};
const inPanel=(c,R,fn)=>{c.save();c.beginPath();c.roundRect(...R,16);c.clip();fn();c.restore();};
const ends=u=>smooth(u/.07)*smooth((1-u)/.07);

// ── 曲線與立體管（畫法同 excretion_kidney_1224_v1.js）──
function even(raw,step=2){const out=[raw[0]];let left=step;for(let i=1;i<raw.length;i++){let a=raw[i-1];const b=raw[i];let d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d>=left){const u=left/d;a=[mix(a[0],b[0],u),mix(a[1],b[1],u)];out.push(a);d-=left;left=step;}left-=d;}out.push(raw[raw.length-1]);return out;}
function curve(pts,step=2){const raw=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<20;k++){const u=k/20,u2=u*u,u3=u2*u;raw.push([0,1].map(m=>.5*(2*b[m]+(d[m]-a[m])*u+(2*a[m]-5*b[m]+4*d[m]-e[m])*u2+(3*b[m]-a[m]-3*d[m]+e[m])*u3)));}}raw.push(pts[pts.length-1]);return even(raw,step);}
function at(p,u){const f=clamp(u)*(p.length-1),i=Math.min(p.length-2,Math.floor(f)),k=f-i,a=p[i],b=p[i+1];return[mix(a[0],b[0],k),mix(a[1],b[1],k),Math.atan2(b[1]-a[1],b[0]-a[0])];}
function stroke(c,p,col,w,dx=0,dy=0,cap='round'){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0]+dx,q[1]+dy):c.moveTo(q[0]+dx,q[1]+dy));c.strokeStyle=col;c.lineWidth=w;c.lineCap=cap;c.lineJoin='round';c.stroke();}
const ramp=(a,b,d,n=9)=>Array.from({length:n},(_,i)=>{const u=i/(n-1);return u<.55?tint(a,b,u/.55):tint(b,d,(u-.55)/.45);});
function tube(c,p,w,cols,{concave=false,cap='round'}={}){const n=cols.length,s=concave?.09:-.11;cols.forEach((col,i)=>{const f=i/(n-1||1);stroke(c,p,col,w*(1-f*(concave?.72:.86)),w*s*f,w*s*1.5*f,cap);});}
function closed(pts){const p=new Path2D(),n=pts.length;p.moveTo(...pts[0]);for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}p.closePath();return p;}
const poly=pts=>{const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p;};
// 有亮面、暗面的實心器官
function solid(c,path,[x,y,r],[hi,midc,lo],edge){c.save();c.save();c.translate(3,6);c.fillStyle='rgba(12,6,5,.4)';c.fill(path);c.restore();const g=c.createRadialGradient(x-r*.35,y-r*.45,r*.06,x,y,r*1.15);g.addColorStop(0,hi);g.addColorStop(.45,midc);g.addColorStop(1,lo);c.fillStyle=g;c.fill(path);c.clip(path);c.strokeStyle=rgba(lo,.6);c.lineWidth=r*.12;c.stroke(path);c.restore();c.strokeStyle=edge;c.lineWidth=1.8;c.stroke(path);}
const ball=(c,x,y,r,hi,midc,lo)=>{const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.08,x,y,r*1.05);g.addColorStop(0,hi);g.addColorStop(.45,midc);g.addColorStop(1,lo);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
const VWALL=u=>ramp(tint('#4a1420','#6e1620',u),tint('#a8515c','#e2656a',u),tint('#e7aab0','#ffd0c8',u),7),VIN=u=>ramp(tint('#2c0a12','#5a0f16',u),tint('#6e2430','#b02f36',u),tint('#94404c','#d2585a',u),7);
// 切開的血管：外壁亮、內腔凹；ox＝0 暗紅、1 鮮紅
function vessel(c,p,r,ox){stroke(c,p,'rgba(6,14,12,.5)',r*2+8,2,5);tube(c,p,r*2+6,VWALL(ox));tube(c,p,r*2-1,VIN(ox),{concave:true});}

// ── 小圖 ──
const sprite=(key,s,paint)=>once('s-'+key,()=>canvasOf(s,s,5,k=>{k.translate(s/2,s/2);k.shadowColor='rgba(8,18,15,.85)';k.shadowBlur=9;paint(k);k.shadowColor='transparent';paint(k);}));
const stamp=(c,im,s,x,y,a,k,rot=0)=>fade(c,a,()=>{c.translate(x,y);c.rotate(rot);c.scale(k,k);c.drawImage(im,-s/2,-s/2,s,s);});
const ammonia=(c,x,y,a=1,k=1,rot=0)=>stamp(c,sprite('nh3',40,q=>{for(const v of [-.5,1.6,3.7])ball(q,Math.cos(v)*8.4,Math.sin(v)*8.4,4.2,'#ffffff','#efe9da','#a39c8a');ball(q,0,0,7.4,'#efe9ff','#a78bfa','#5b3fb8');}),40,x,y,a,k,rot);
const urea=(c,x,y,a=1,k=1,rot=0)=>stamp(c,sprite('urea',40,q=>{q.beginPath();q.roundRect(-11,-6.6,22,13.2,6.6);const g=q.createLinearGradient(0,-7,0,7);g.addColorStop(0,'#f6f2ff');g.addColorStop(.45,'#c4b5fd');g.addColorStop(1,'#7459cf');q.fillStyle=g;q.fill();q.strokeStyle='#f3eeff';q.lineWidth=1.1;q.stroke();}),40,x,y,a,k,rot);
const uric=(c,x,y,a=1,k=1,rot=0)=>stamp(c,sprite('uric',40,q=>{for(const [dx,dy,r] of [[-6,2.5,6],[5,4,5.8],[0,-5,6],[-.5,1,4.6]])ball(q,dx,dy,r,'#ffffff','#f6efdc','#a89c7f');}),40,x,y,a,k,rot);
const water=(c,x,y,a=1,k=1,rot=0)=>stamp(c,sprite('h2o',40,q=>D.water(q,0,2,9.5)),40,x,y,a,k,rot);
const rbc=(c,x,y,rot,ox,k=1)=>{const v=Math.round(clamp(ox)*6);stamp(c,sprite('rbc'+v,40,q=>{const u=v/6,g=q.createRadialGradient(-4,-5,1,0,0,13);g.addColorStop(0,tint('#a8424c','#ff8f86',u));g.addColorStop(.5,tint('#7d1f2c','#ee3a42',u));g.addColorStop(1,tint('#45101a','#a81722',u));q.fillStyle=g;q.beginPath();q.ellipse(0,0,8.6,11.2,0,0,TAU);q.fill();q.fillStyle=tint('#4a101b','#a3161f',u);q.beginPath();q.ellipse(.3,.2,3.4,5.4,0,0,TAU);q.fill();}),40,x,y,1,k,rot);};
const drop=(c,x,y,r,a=1,col=C.urine)=>fade(c,a,()=>{c.beginPath();c.moveTo(x,y-r*1.7);c.bezierCurveTo(x+r*.5,y-r*.8,x+r,y-r*.4,x+r,y+r*.15);c.arc(x,y+r*.15,r,0,Math.PI);c.bezierCurveTo(x-r,y-r*.4,x-r*.5,y-r*.8,x,y-r*1.7);const g=c.createRadialGradient(x-r*.35,y-r*.3,r*.08,x,y,r*1.25);g.addColorStop(0,'#ffffff');g.addColorStop(.35,tint(col,'#ffffff',.25));g.addColorStop(1,tint(col,'#0b1a15',.35));c.fillStyle=g;c.fill();c.strokeStyle=rgba(C.ink,.8);c.lineWidth=1.4;c.stroke();});
const residue=(c,x,y,w,rot=0,a=1)=>{const im=pic('residue');if(im)fade(c,a,()=>{c.translate(x,y);c.rotate(rot);c.drawImage(im,-w/2,-w*.393,w,w*.786);});};
function flow(p,t,n,speed,draw){for(let i=0;i<n;i++){const u=mod(t*speed+i/n),q=at(p,u);draw(q[0],q[1],ends(u),q[2],u,i);}}

// ── 標籤 ──
const FONT='700 22px "Noto Sans TC", "JetBrains Mono", sans-serif';
function text(c,p,x,y,col=C.white,align='left'){c.save();c.font=FONT;c.textAlign=align;c.fillStyle=col;c.fillText(D.tr(p),x,y);c.restore();}
function measure(c,p){c.save();c.font=FONT;const w=c.measureText(D.tr(p)).width;c.restore();return w;}
function pill(c,p,x,y,{color=C.yellow,active=false,anchor=null,right=false}={}){
  const w=measure(c,p)+26,h=36;if(right)x-=w;
  if(anchor){const q=[Math.max(x+14,Math.min(x+w-14,anchor[0])),Math.max(y,Math.min(y+h,anchor[1]))];stroke(c,[q,anchor],C.ink,5);stroke(c,[q,anchor],color,2.5);c.beginPath();c.arc(...anchor,5,0,TAU);c.fillStyle=color;c.fill();c.strokeStyle=C.ink;c.lineWidth=1.5;c.stroke();}
  D.round(c,x,y,w,h,h/2,active?color:'rgba(11,26,21,.92)',active?C.white:rgba(color,.8));text(c,p,x+w/2,y+26,active?C.ink:color,'center');return x+w;
}
function badge(c,n,x,y,on){c.save();c.beginPath();c.arc(x,y,15,0,TAU);c.fillStyle=on?C.yellow:C.ink;c.fill();c.strokeStyle=on?C.white:C.yellow;c.lineWidth=2;c.stroke();c.restore();text(c,P(n,n),x,y+8,on?C.ink:C.yellow,'center');}
function legend(c,x,y,items){let w=12;const ws=items.map(q=>measure(c,q[1])+44);w+=ws.reduce((a,b)=>a+b,0);D.round(c,x,y,w,36,12,'rgba(11,26,21,.9)',C.edge);let u=x+22;items.forEach(([d,p],i)=>{d(u,y+18);text(c,p,u+17,y+26);u+=ws[i];});return x+w;}
function dashed(c,r){c.save();c.setLineDash([8,5]);c.strokeStyle=C.yellow;c.lineWidth=3;c.strokeRect(...r);c.restore();}
function flare(c,x,y,r,a){fade(c,a,()=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(255,244,190,.95)');g.addColorStop(1,'rgba(255,224,102,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();});}
function bigArrow(c,x1,y1,x2,y2,w,col,a=1){fade(c,a,()=>{const L=Math.hypot(x2-x1,y2-y1),h=w*1.5;c.translate(x1,y1);c.rotate(Math.atan2(y2-y1,x2-x1));c.beginPath();c.moveTo(0,-w/2);c.lineTo(L-h,-w/2);c.lineTo(L-h,-w*1.1);c.lineTo(L,0);c.lineTo(L-h,w*1.1);c.lineTo(L-h,w/2);c.lineTo(0,w/2);c.closePath();c.strokeStyle=C.ink;c.lineWidth=3;c.stroke();c.fillStyle=col;c.fill();});}
const frame=(c,R)=>D.round(c,...R,16,null,C.edge),spot=(t,n)=>Math.floor(mod(t/2.6,n));

// ── 氨：草履蟲 ──
const TANK=[20,20,360,382],ZOOM=[394,20,546,382];
const skin=y=>640-Math.pow((y-215)/190,2)*46;   // 細胞膜（剖面）的位置
const SKIN=Array.from({length:112},(_,i)=>{const y=-10+i*4;return[skin(y),y];}),DX=54,DY=-30;
const pond=(c,R,deep)=>{const g=c.createLinearGradient(0,R[1],0,R[1]+R[3]);g.addColorStop(0,'#2b7e8c');g.addColorStop(.5,'#175564');g.addColorStop(1,deep);c.fillStyle=g;c.fillRect(...R);for(let i=0;i<5;i++){const x=R[0]+R[2]*(.1+i*.22),q=c.createLinearGradient(0,R[1],0,R[1]+R[3]*.8);q.addColorStop(0,'rgba(210,250,255,.16)');q.addColorStop(1,'rgba(210,250,255,0)');c.fillStyle=q;c.beginPath();c.moveTo(x,R[1]);c.lineTo(x+34,R[1]);c.lineTo(x-20,R[1]+R[3]);c.lineTo(x-90,R[1]+R[3]);c.closePath();c.fill();}};
function cellStill(c){
  const r=rng(11),[X,Y,W,H]=ZOOM;pond(c,ZOOM,'#0b3440');
  // 細胞外表面：往右後方退的曲面
  for(let i=20;i>=0;i--){const f=i/20;stroke(c,SKIN.map(q=>[q[0]+DX*Math.sin(f*Math.PI/2),q[1]+DY*f]),tint('#dfeef0','#48808d',Math.pow(f,.8)),7,0,0,'butt');}
  // 剖面：細胞質
  const face=new Path2D();face.moveTo(X,Y-20);SKIN.forEach(q=>face.lineTo(...q));face.lineTo(X,Y+H+20);face.closePath();
  let g=c.createRadialGradient(470,170,20,470,220,260);g.addColorStop(0,'#e6e3dd');g.addColorStop(.55,'#c3d3cd');g.addColorStop(1,'#87a9ab');c.fillStyle=g;c.fill(face);
  c.save();c.clip(face);for(let i=0;i<190;i++){c.fillStyle=`rgba(62,84,84,${.12+r()*.3})`;c.beginPath();c.arc(X+r()*250,Y+r()*H,.7+r()*1.6,0,TAU);c.fill();}
  // 內質網與食泡，切面有厚度
  for(let i=0;i<3;i++){const y=318+i*17,p=curve([[390,y],[430,y-9],[470,y+3],[512,y-5]]);stroke(c,p,'rgba(40,58,60,.3)',11,2,4);tube(c,p,9,ramp('#5f7f86','#a9c2c4','#eaf2ee',6));}
  const mito=(x,y,a,s)=>{c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);c.fillStyle='rgba(30,40,40,.3)';c.beginPath();c.ellipse(3,7,46,23,0,0,TAU);c.fill();let q=c.createRadialGradient(-14,-12,3,0,0,48);q.addColorStop(0,'#ffe9cf');q.addColorStop(.5,'#e39b76');q.addColorStop(1,'#8d4a3c');c.fillStyle=q;c.beginPath();c.ellipse(0,0,46,23,0,0,TAU);c.fill();q=c.createRadialGradient(8,8,2,0,0,40);q.addColorStop(0,'#c56f55');q.addColorStop(1,'#7a3a32');c.fillStyle=q;c.beginPath();c.ellipse(0,0,38,16.5,0,0,TAU);c.fill();c.save();c.clip();for(let i=-3;i<4;i++){const p=curve([[i*11,i%2?17:-17],[i*11+3,0],[i*11,i%2?-6:6]]);tube(c,p,6.5,ramp('#8d4a3c','#eab08c','#ffe6cb',5));}c.restore();c.restore();};
  mito(448,104,-.35,.92);mito(566,346,.3,.72);
  ball(c,560,132,25,'#ffffff','#bcd2cf','#638a8c');ball(c,560,132,20,'#e3ece4','#a9c3bd','#7d9f9e');for(const q of [[553,128,6],[566,137,5],[562,122,4]])ball(c,...q,'#c5b88a','#7d7a4d','#43462c');
  c.restore();
  // 細胞膜：兩層小球夾著尾巴
  stroke(c,SKIN,'rgba(20,40,44,.35)',30,-3,4,'butt');stroke(c,SKIN,'#dcc48a',24,0,0,'butt');stroke(c,SKIN,'#f3e3b4',12,0,0,'butt');
  for(let i=0;i<48;i++){const y=6+i*8.6,x=skin(y),a=Math.atan2(1,(skin(y+1)-skin(y-1))/2)-Math.PI/2,nx=Math.cos(a),ny=Math.sin(a);for(const s of [-1,1]){stroke(c,[[x+s*nx*10,y+s*ny*10-1.4],[x+s*nx*1.5,y+s*ny*1.5-1.8]],'rgba(130,98,44,.75)',1.3);stroke(c,[[x+s*nx*10,y+s*ny*10+1.4],[x+s*nx*1.5,y+s*ny*1.5+1.8]],'rgba(130,98,44,.75)',1.3);ball(c,x+s*nx*13,y+s*ny*13,4.9,'#ffffff','#8fc7c4','#35706f');}}
}
function cilia(c,t){for(let row=2;row>=0;row--)for(let i=0;i<11;i++){const f=.28+row*.32,y=18+i*40+row*13,x=skin(y)+DX*Math.sin(f*Math.PI/2),y0=y+DY*f,b=Math.sin(t*3.2-i*.55-row*.5),p=curve([[x,y0],[x+16,y0-5+b*2],[x+31,y0-8+b*8],[x+42,y0-8+b*16]],3);stroke(c,p,'rgba(10,40,48,.55)',6);stroke(c,p,tint('#d5e8ea','#6ea3ad',row*.3),4);stroke(c,p,'rgba(255,255,255,.65)',1.3,-.5,-1);}}
// 一個氨分子：在細胞裡晃 → 穿過細胞膜 → 在水裡越散越開
function escape(i,t){const u=mod(t*.075+i*.61803),y0=62+(i*83)%300,x0=412+(i*47)%120,ym=mix(y0,215,.12),out=930+(i%3)*12,yo=215+(y0-215)*1.18+((i*29)%50-25);let x,y;
  if(u<.42){const k=u/.42;x=mix(x0,skin(ym)-22,smooth(k));y=mix(y0,ym,k);}else if(u<.54){const k=(u-.42)/.12;x=mix(skin(ym)-22,skin(ym)+22,k);y=ym;}else{const k=(u-.54)/.46;x=mix(skin(ym)+22,out,Math.pow(k,.85));y=mix(ym,yo,k);}
  const j=Math.abs(x-skin(ym))>24?1:.2;return[x+Math.sin(t*2.1+i*3)*5*j,y+Math.cos(t*1.8+i*2)*6*j,smooth(u/.05)*(u>.72?1-smooth((u-.72)/.28)*.85:1)*smooth((1-u)/.03),t*.5+i];}
function drawAmmonia(c,t){
  layer(c,'tank',TANK,['cell'],k=>{pond(k,TANK,'#0b3440');k.save();k.shadowColor='rgba(3,20,26,.8)';k.shadowBlur=26;k.shadowOffsetY=16;k.drawImage(pic('cell'),0,0,1400,590,30,126,340,143.3);k.restore();});
  const k=340/1400,box=[30+1235*k,126+130*k,150*k,240*k];
  inPanel(c,TANK,()=>{for(let i=0;i<24;i++){const x=34+(i*89)%336,y=[66,86,106,292,316,340][i%6]+(i*17)%14;water(c,x+Math.sin(t*.8+i)*5,y+Math.cos(t*.7+i*2)*5,.8,.62,t*.3+i);}
    for(let i=0;i<20;i++){const u=mod(t*.13+i*.618),a=i/20*TAU+.15,ex=1/Math.hypot(Math.cos(a)/160,Math.sin(a)/58),r=mix(ex*.55,ex*(1.15)+60,u);ammonia(c,200+Math.cos(a)*r,198+Math.sin(a)*r,ends(u)*(1-u*.35),.62,t+i);}});
  dashed(c,box);frame(c,TANK);pill(c,P('草履蟲，住在水中','Paramecium, in water'),200-(measure(c,P('草履蟲，住在水中','Paramecium, in water'))+26)/2,30,{color:C.white});
  legend(c,32,356,[[(x,y)=>ammonia(c,x,y,1,.85),P('氨','Ammonia')],[(x,y)=>water(c,x,y,1,.75),P('水分子','Water')]]);
  layer(c,'cellZoom',ZOOM,[],cellStill);
  inPanel(c,ZOOM,()=>{
    for(let i=0;i<34;i++){const y=30+(i*67)%366,x=Math.max(skin(y)+92,720+(i*97)%214);water(c,x+Math.sin(t*.9+i)*6,y+Math.cos(t*.8+i*1.7)*6,.85,.82,t*.3+i);}
    cilia(c,t);for(let i=0;i<26;i++){const q=escape(i,t);ammonia(c,q[0],q[1],q[2],.95,q[3]);}
    const b=Math.sin(t*2.4)*5;for(const y of [160,232,304])bigArrow(c,668+b,y,742+b,y,11,C.yellow,.92);});
  frame(c,ZOOM);c.save();c.setLineDash([7,6]);stroke(c,[[box[0]+box[2],box[1]],[ZOOM[0],ZOOM[1]+8]],rgba(C.yellow,.55),2);stroke(c,[[box[0]+box[2],box[1]+box[3]],[ZOOM[0],ZOOM[1]+ZOOM[3]-8]],rgba(C.yellow,.55),2);c.restore();
  pill(c,P('細胞內：氨較多','Inside: more NH₃'),404,30,{color:C.white});
  pill(c,P('細胞膜','Membrane'),404,194,{color:'#f3e3b4',anchor:[skin(212)-12,212]});
  pill(c,P('氨直接擴散到水中','Ammonia diffuses out'),930,30,{active:true,right:true});
  pill(c,P('周圍大量的水，把氨沖淡','Plenty of water dilutes it'),930,356,{color:C.cyan,right:true});
}

// ── 尿素：哺乳類（以人為例）──
const BODY=[20,20,230,382],MAP=[264,20,676,382],bk=.46,onBody=(x,y)=>[20+x*bk,20+(y-110)*bk];
const LIVER=[[305,60],[360,55],[450,72],[520,90],[640,98],[740,120],[782,148],[760,175],[695,200],[640,250],[590,290],[540,308],[490,308],[458,298],[436,322],[400,352],[330,385],[270,410],[230,460],[190,473],[165,455],[168,380],[162,270],[170,200],[195,140],[240,90]];
const liver=(c,x,y,k)=>{const im=pic('liver');if(!im)return;c.save();c.translate(x,y);c.scale(k,k);c.translate(-160,-55);const p=closed(LIVER);c.save();c.shadowColor='rgba(4,12,10,.8)';c.shadowBlur=14;c.shadowOffsetY=8;c.fillStyle='#6d241d';c.fill(p);c.restore();c.clip(p);c.drawImage(im,0,0);c.restore();};
const KD=[676,112,162,198],kx=x=>KD[0]+(1-x/852)*KD[2],ky=y=>KD[1]+y/1040*KD[3],kp=l=>curve(l.map(q=>[kx(q[0]),ky(q[1])]));   // 腎臟圖左右翻轉，血管朝向肝臟這邊
const V={in:curve([[252,352],[300,340],[330,306],[356,250],[392,186]]),a:curve([[440,148],[474,216],[516,252],[556,254]]),b:curve([[590,226],[606,196],[636,186],[kx(845),ky(405)]]),out:curve([[kx(838),ky(462)],[652,222],[640,262],[638,320],[638,420]])};
const K_IN=kp([[845,405],[700,395],[560,405],[440,385],[350,380]]),K_OUT=kp([[410,470],[520,480],[650,470],[838,462]]),K_URINE=[[[300,300],[350,420],[430,560],[505,680],[525,1010]],[[230,480],[340,500],[450,600],[510,700],[528,1010]],[[300,650],[380,600],[470,620],[515,720],[530,1010]]].map(kp);
const INSIDE=[curve([[390,192],[374,158],[396,132],[442,152]]),curve([[390,192],[404,166],[424,144],[442,152]])];   // 肝臟裡面
const UX=kx(527),BL=[UX,356,43,34];
function mammalStill(c){
  c.fillStyle=C.panel;c.fillRect(...MAP);const g=c.createRadialGradient(600,190,30,600,200,360);g.addColorStop(0,'rgba(80,130,112,.35)');g.addColorStop(1,'rgba(80,130,112,0)');c.fillStyle=g;c.fillRect(...MAP);
  vessel(c,V.in,11,.1);vessel(c,V.out,10,.1);vessel(c,V.a,12,.15);vessel(c,V.b,12,1);
  liver(c,286,104,.33);
  const h=pic('heart');c.save();c.shadowColor='rgba(4,12,10,.8)';c.shadowBlur=10;c.shadowOffsetY=6;c.drawImage(h,542,190,62,86);c.restore();
  c.save();c.shadowColor='rgba(4,12,10,.8)';c.shadowBlur=14;c.shadowOffsetY=8;c.translate(KD[0]+KD[2],KD[1]);c.scale(-1,1);c.drawImage(pic('kidney'),0,0,KD[2],KD[3]);c.restore();
  // 膀胱：切開的厚壁
  const [x,y,rx,ry]=BL;tube(c,[[x,300],[x,330]],11,ramp('#8f7355','#e3cba4','#f7e9cd',6));
  c.save();c.translate(3,7);c.fillStyle='rgba(6,14,12,.5)';c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();c.restore();
  let q=c.createRadialGradient(x-18,y-18,4,x,y,rx);q.addColorStop(0,'#ffe0d4');q.addColorStop(.5,'#e2938a');q.addColorStop(1,'#94473f');c.fillStyle=q;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();
  q=c.createRadialGradient(x+10,y+10,4,x,y,rx);q.addColorStop(0,'#c9796f');q.addColorStop(1,'#7a3831');c.fillStyle=q;c.beginPath();c.ellipse(x,y,rx-9,ry-8,0,0,TAU);c.fill();
}
function drawUrea(c,t){
  const s=spot(t,4);
  layer(c,'human',BODY,['body','liver'],k=>{k.fillStyle=C.panel;k.fillRect(...BODY);k.drawImage(pic('body'),0,110,500,830.4,...BODY);const q=onBody(132,292);liver(k,q[0],q[1],.155);});
  frame(c,BODY);[['1',...onBody(98,340)],['2',...onBody(262,268)],['3',...onBody(415,462)],['4',...onBody(350,742)]].forEach((q,i)=>badge(c,...q,i===s));
  const cap=P('以人為例','Example: human');text(c,cap,135,390,C.white,'center');
  layer(c,'mammal',MAP,['liver','kidney','heart'],mammalStill);
  if(!pic('kidney')||!pic('heart')||!pic('liver')){frame(c,MAP);return;}
  inPanel(c,MAP,()=>{
    // 進肝臟的血液帶著氨；在肝臟裡變成尿素
    flow(V.in,t,6,.13,(x,y,a,r,u,i)=>fade(c,a,()=>i%2?ammonia(c,x,y,1,.86,t):rbc(c,x,y,r,.2,.72)));
    for(let i=0;i<4;i++){const u=mod(t*.16+i/4),q=at(INSIDE[i%2],u),x=q[0],y=q[1],k=smooth((u-.42)/.16);flare(c,x,y,24,1-Math.abs(u-.5)/.13);ammonia(c,x,y,(1-k)*ends(u),1.05,t);urea(c,x,y,k*ends(u),1.05,Math.sin(t+i)*.4);}
    flow(V.a,t,6,.16,(x,y,a,r,u,i)=>fade(c,a,()=>i%2?urea(c,x,y,1,.88,r):rbc(c,x,y,r,.15,.78)));
    flow(V.b,t,6,.16,(x,y,a,r,u,i)=>fade(c,a,()=>i%2?urea(c,x,y,1,.88,r):rbc(c,x,y,r,1,.78)));
    flow(K_IN,t,5,.2,(x,y,a,r,u,i)=>fade(c,a,()=>i%2?urea(c,x,y,1,.7,r):rbc(c,x,y,r,1,.55)));
    flow(K_OUT,t,4,.2,(x,y,a,r)=>fade(c,a,()=>rbc(c,x,y,r,.2,.55)));flow(V.out,t,8,.13,(x,y,a,r)=>fade(c,a,()=>rbc(c,x,y,r,.2,.7)));
    K_URINE.forEach((p,j)=>flow(p,t+j*.7,3,.12,(x,y,a,r,u,i)=>{drop(c,x,y,5,a);if((i+j)%2)urea(c,x+8,y+2,a,.62);}));
    // 膀胱：慢慢裝，滿了再重新開始（淡出淡入）
    const [x,y,rx,ry]=BL,w=mod(t/13),lv=mix(ry-12,-ry*.35,smooth(w/.86)),a=smooth(w/.04)*smooth((1-w)/.08);
    c.save();c.beginPath();c.ellipse(x,y,rx-9,ry-8,0,0,TAU);c.clip();fade(c,a,()=>{const g=c.createLinearGradient(0,y+lv,0,y+ry);g.addColorStop(0,'#fbe08a');g.addColorStop(1,'#c98d1c');c.fillStyle=g;c.fillRect(x-rx,y+lv,rx*2,ry*2);const e=Math.sqrt(Math.max(0,1-Math.pow(lv/(ry-8),2)))*(rx-9);c.fillStyle='#ffefb0';c.beginPath();c.ellipse(x,y+lv,e,4,0,0,TAU);c.fill();for(let i=0;i<4;i++)if(lv<ry-26-(i>1?8:0))urea(c,x-21+i*14+Math.sin(t+i)*3,y+16-(i%2)*5,1,.62,Math.sin(t*.7+i));});c.restore();
    const f=mod(t*.8);drop(c,x,mix(332,y+Math.min(lv,10),f*f),5,ends(f));});
  frame(c,MAP);
  pill(c,P('① 肝臟：把氨變成尿素','① Liver: NH₃ → urea'),278,54,{active:s===0,anchor:[352,132]});
  pill(c,P('② 血液：運送尿素','② Blood carries urea'),430,308,{active:s===1,color:C.red,anchor:[506,250]});
  pill(c,P('③ 腎臟：形成尿液','③ Kidney makes urine'),930,54,{active:s===2,color:'#ffc2a3',right:true,anchor:[kx(200),ky(150)]});
  const on=s===3,bw=Math.max(measure(c,P('④ 膀胱','④ Bladder')),measure(c,P('暫存尿液','stores urine')))+22;D.round(c,932-bw,322,bw,68,14,on?C.urine:'rgba(11,26,21,.92)',on?C.white:rgba(C.urine,.8));text(c,P('④ 膀胱','④ Bladder'),932-bw/2,349,on?C.ink:C.urine,'center');text(c,P('暫存尿液','stores urine'),932-bw/2,378,on?C.ink:C.urine,'center');
  text(c,P('心臟','Heart'),573,184,C.red,'center');
  legend(c,276,356,[[(x,y)=>ammonia(c,x,y,1,.85),P('氨','Ammonia')],[(x,y)=>urea(c,x,y,1,.9),P('尿素','Urea')],[(x,y)=>drop(c,x,y+3,7),P('尿液','Urine')]]);
}

// ── 尿酸：鳥類（鴿子）。下面的座標都是 pigeon_ledge.jpg 的像素 ──
const SIDE=[20,20,322,382],BIRD=[356,20,584,382],bs=.76,bo=[22,-40],W=(x,y)=>[x*bs+bo[0],y*bs+bo[1]];
const OUTLINE=[[484,105],[478,119],[477,129],[488,138],[485,148],[481,152],[470,152],[454,162],[448,170],[447,177],[451,179],[468,172],[491,173],[506,185],[512,198],[512,214],[499,293],[500,326],[505,363],[526,430],[532,442],[546,454],[560,476],[599,508],[632,526],[667,538],[692,553],[704,569],[704,586],[708,590],[723,589],[732,599],[743,597],[759,584],[764,576],[767,563],[776,554],[808,547],[819,541],[830,540],[852,529],[881,532],[887,529],[942,522],[972,528],[1024,533],[1077,549],[1088,549],[1110,556],[1125,551],[1126,549],[1121,542],[1102,533],[1062,514],[1095,502],[1095,493],[1078,483],[993,453],[943,430],[917,407],[895,393],[883,381],[847,360],[794,317],[764,299],[723,279],[677,250],[649,221],[637,196],[631,172],[612,130],[601,113],[585,97],[560,85],[527,82],[498,92]];
const CUT=[[530,345],[562,284],[628,254],[700,280],[776,326],[846,378],[908,432],[930,478],[912,512],[850,515],[776,532],[700,530],[630,502],[566,440]];
const GUT=curve([[560,300],[566,350],[590,410],[640,466],[690,490],[728,470],[704,436],[728,410],[770,432],[756,478],[784,508],[822,486],[806,450],[834,432],[862,456],[884,480]]);
const VV=curve([[652,392],[634,366],[612,352]]),VA=curve([[604,328],[630,300],[672,304],[716,330]]),URT=curve([[730,366],[762,396],[806,418],[850,440],[884,470]]),VENT=curve([[886,474],[894,500],[899,530]]),CLO=[886,476];
const KID=[[672,322],[700,300],[730,312],[748,330],[776,336],[794,356],[816,364],[834,390],[832,416],[804,416],[784,404],[756,400],[738,382],[712,378],[694,360],[676,348]];
const LIV=[[592,388],[626,372],[672,378],[704,402],[700,440],[676,470],[650,466],[622,440],[598,418]];
function birdStill(c){
  c.fillStyle=C.panel;c.fillRect(...BIRD);let g=c.createRadialGradient(640,190,30,640,210,330);g.addColorStop(0,'rgba(96,146,130,.4)');g.addColorStop(1,'rgba(96,146,130,0)');c.fillStyle=g;c.fillRect(...BIRD);
  c.save();c.translate(...bo);c.scale(bs,bs);const out=poly(OUTLINE),cut=closed(CUT);
  c.save();c.shadowColor='rgba(3,10,8,.8)';c.shadowBlur=24;c.shadowOffsetY=12;c.fillStyle='#4a5058';c.fill(out);c.restore();c.save();c.clip(out);c.drawImage(pic('bird'),0,0);c.restore();
  // 切開的體壁：羽毛 → 皮膚與肌肉的厚度 → 凹進去的體腔
  c.save();c.shadowColor='rgba(10,8,8,.9)';c.shadowBlur=12;c.strokeStyle='#5d2c2a';c.lineWidth=22;c.stroke(cut);c.restore();c.strokeStyle='#f3cdb4';c.lineWidth=18;c.stroke(cut);c.strokeStyle='#c9695c';c.lineWidth=11;c.stroke(cut);
  c.save();c.clip(cut);g=c.createRadialGradient(740,430,20,720,400,230);g.addColorStop(0,'#a35a50');g.addColorStop(.6,'#74352f');g.addColorStop(1,'#3a1614');c.fillStyle=g;c.fillRect(480,220,480,340);
  // 背側的脊椎
  const sp=curve([[590,276],[650,274],[710,298],[780,342],[850,396],[910,450]]);for(let i=6;i<sp.length;i+=11){const q=sp[i];ball(c,q[0],q[1],10,'#fffbe9','#d9caa2','#86754e');}
  c.strokeStyle='rgba(20,6,6,.55)';c.lineWidth=16;c.translate(3,7);c.stroke(cut);c.restore();
  // 消化道
  stroke(c,GUT,'rgba(18,6,6,.5)',31,3,7);tube(c,GUT,29,ramp('#7c3a34','#e09a88','#ffe0cf'));tube(c,GUT,17,ramp('#5a2f22','#a4684c','#cf9a76',7),{concave:true});
  // 腎臟（一長條三葉，貼在背側）
  const kid=closed(KID);solid(c,kid,[750,352,86],['#e39a86','#9c3f38','#54191a'],'#3c1112');c.save();c.clip(kid);for(const q of [[[742,322],[750,346],[740,376]],[[798,350],[798,376],[786,402]]])stroke(c,curve(q),'rgba(50,14,14,.6)',4);for(const q of [[694,316],[762,346],[812,376]]){c.fillStyle='rgba(255,230,215,.35)';c.beginPath();c.ellipse(q[0],q[1],15,5,.5,0,TAU);c.fill();}c.restore();
  // 肝臟、心臟、血管
  vessel(c,VA,8,1);const lv=closed(LIV);solid(c,lv,[648,418,62],['#f0a08a','#a83a2e','#5a1714'],'#3f0f0e');c.fillStyle='rgba(255,235,220,.4)';c.beginPath();c.ellipse(636,392,20,6,.25,0,TAU);c.fill();stroke(c,curve([[690,398],[664,424],[656,462]]),'rgba(60,14,12,.5)',3);
  vessel(c,VV,8,.1);const ht=closed([[582,330],[602,318],[622,328],[628,350],[612,374],[590,380],[576,356]]);solid(c,ht,[600,348,32],['#ffb3a2','#cf4038','#741a1c'],'#4c0f12');
  // 輸尿管（裡面是白色的尿酸）→ 泄殖腔 → 出口
  stroke(c,URT,'rgba(18,6,6,.5)',14,2,5);tube(c,URT,13,ramp('#8a6e48','#ecd9ae','#fff8e4',7));stroke(c,URT,'#fffaf0',4.5);
  tube(c,VENT,30,ramp('#7c3a34','#dd9484','#ffdccb',7));ball(c,...CLO,31,'#ffe3d4','#dc9181','#83403a');ball(c,CLO[0]+2,CLO[1]+2,23,'#8a4a3e','#74382f','#4a1f1b');tube(c,VENT,17,ramp('#4a1f1b','#74382f','#8a4a3e',6),{concave:true});
  c.restore();
}
// 白色糊狀（尿酸）包著深色糞便的排出物
function dropping(c,x,y,k,a=1){fade(c,a,()=>{c.translate(x,y);c.scale(k,k);c.drawImage(once('dropping',()=>canvasOf(180,110,4,q=>{q.translate(90,58);
  const w=closed([[-74,8],[-60,-16],[-34,-24],[-8,-34],[26,-28],[52,-20],[74,-2],[66,20],[38,26],[10,34],[-26,28],[-54,26]]);solid(q,w,[0,2,80],['#ffffff','#f7f0df','#b3a88c'],'#8f8468');
  q.save();q.clip(w);const r=rng(4);for(let i=0;i<90;i++)ball(q,-74+r()*148,-32+r()*66,1.2+r()*3,'#ffffff','#fdf8ea','#d8ceb4');q.restore();
  const p=curve([[-30,-4],[-12,-14],[10,-8],[2,6],[-16,8],[-6,16],[20,10],[30,-2]]);stroke(q,p,'rgba(60,50,30,.45)',17,2,5);tube(q,p,15,ramp('#2f2613','#6f5a2c','#b79a5c',8));})),0,0,720,440,-90,-58,180,110);});}
function drawUric(c,t){
  const s=spot(t,3);
  // 左：照片原圖＋排出物放大
  D.round(c,...SIDE,16,C.panel,C.edge);const im=pic('bird');if(im){c.save();c.beginPath();c.roundRect(28,28,306,196,12);c.clip();c.drawImage(im,410,56,800,512.4,28,28,306,196);c.restore();}D.round(c,28,28,306,196,12,null,C.edge);
  let g=c.createLinearGradient(0,236,0,394);g.addColorStop(0,'#5d6a63');g.addColorStop(1,'#2c3b35');D.round(c,28,234,306,160,12,null,C.edge);c.save();c.beginPath();c.roundRect(28,234,306,160,12);c.clip();c.fillStyle=g;c.fillRect(28,234,306,160);c.restore();
  text(c,P('排出物放大','Droppings, close up'),40,262,C.yellow);
  c.save();c.fillStyle='rgba(8,18,14,.45)';c.beginPath();c.ellipse(96,346,62,17,0,0,TAU);c.fill();c.restore();dropping(c,94,328,.78);drop(c,142,372,6,1,C.water);
  const rows=[[P('白色糊狀：尿酸','White: uric acid'),C.uric,[128,318],298],[P('深色：糞便','Dark: faeces'),C.tan,[112,330],336],[P('水分很少','Little water'),C.water,[150,372],374]];rows.forEach(([p,col,q,y])=>{const x=332-10-measure(c,rows[0][0]);stroke(c,[[Math.min(x-6,x-6),y-7],q],rgba(C.ink,.8),4);stroke(c,[[x-6,y-7],q],col,2);text(c,p,x,y,col);});
  // 右：同一隻鴿子的剖面
  layer(c,'birdCut',BIRD,['bird'],birdStill);
  if(im)inPanel(c,BIRD,()=>{c.translate(...bo);c.scale(bs,bs);
    flow(GUT,t,15,.035,(x,y,a,r,u)=>residue(c,x,y,mix(17,20,u),r+u*9,a));
    flow(VV,t,3,.35,(x,y,a,r,u,i)=>fade(c,a,()=>i%2?uric(c,x,y,1,.55):rbc(c,x,y,r,.2,.55)));flow(VA,t,6,.17,(x,y,a,r,u,i)=>fade(c,a,()=>i%2?uric(c,x,y,1,.62):rbc(c,x,y,r,1,.6)));
    for(let i=0;i<3;i++){const u=mod(t*.17+i/3),x=mix(688,646,u),y=mix(446,400,u),k=smooth((u-.4)/.2);flare(c,x,y,26,1-Math.abs(u-.5)/.14);ammonia(c,x,y,(1-k)*ends(u),1,t);uric(c,x,y,k*ends(u),1,t*.3);}
    flow(URT,t,7,.1,(x,y,a)=>uric(c,x,y,a,.62));
    // 泄殖腔裡會合，一起由同一個出口離開
    const w=mod(t/5.2),h=smooth(w/.72),go=smooth((w-.76)/.08);fade(c,(1-go)*smooth(w/.1),()=>{for(let i=0;i<6;i++){const a=i*2.4+t*.25,r=i?14*h:0;if(i%2)residue(c,CLO[0]+Math.cos(a)*r,CLO[1]+Math.sin(a)*r,16,a);else uric(c,CLO[0]+Math.cos(a)*r,CLO[1]+Math.sin(a)*r,1,.72);}});
    if(w>.76){const u=(w-.76)/.24,y=u<.3?mix(492,526,u/.3):526+Math.pow((u-.3)/.7,2)*70;dropping(c,897+u*3,y,.26,smooth((u-.0)/.1)*smooth((1-u)/.08));}});
  frame(c,BIRD);
  const a1=W(622,420),a2=W(778,362),a3=W(...CLO);
  const list=[P('① 肝臟：把氨變成尿酸','① Liver: NH₃ → uric acid'),P('② 腎臟：把尿酸送出血液','② Kidney removes it'),P('③ 泄殖腔：和糞便會合','③ Cloaca: joins faeces')],cw=Math.max(...list.map(p=>measure(c,p)))+28,cx=930-cw;
  list.forEach((p,i)=>{const y=30+i*40,on=i===s;D.round(c,cx,y,cw,36,12,on?C.yellow:'rgba(11,26,21,.9)',on?C.white:C.edge);text(c,p,cx+14,y+26,on?C.ink:C.white);});
  [['1',a1],['2',a2],['3',a3]].forEach(([n,q],i)=>badge(c,n,q[0],q[1],i===s));
  pill(c,P('消化道：食物殘渣','Gut: food residue'),366,356,{color:C.tan,anchor:W(690,496)});
  pill(c,P('同一個出口','One shared exit'),930,356,{color:C.white,right:true,anchor:W(908,527)});
  const lx=[P('氨','NH₃'),P('尿酸','Uric acid')],lw=lx.reduce((q,p)=>q+measure(c,p)+44,12);legend(c,930-lw,160,[[(x,y)=>ammonia(c,x,y,1,.85),lx[0]],[(x,y)=>uric(c,x,y,1,.85),lx[1]]]);
}

// ── 下方：定性比較 ──
const COLS=[['ammonia',P('氨','Ammonia'),ammonia,3,3,P('水生生物','Aquatic life')],['urea',P('尿素','Urea'),urea,2,2,P('哺乳類','Mammals')],['uric',P('尿酸','Uric acid'),uric,1,1,P('鳥類、多數昆蟲','Birds, most insects')]];
function socket(c,x,y,r,lit,shape){c.save();if(shape==='drop'){if(lit)drop(c,x,y+3,r,1,C.water);else{c.beginPath();const b=y+3;c.moveTo(x,b-r*1.7);c.bezierCurveTo(x+r*.5,b-r*.8,x+r,b-r*.4,x+r,b+r*.15);c.arc(x,b+r*.15,r,0,Math.PI);c.bezierCurveTo(x-r,b-r*.4,x-r*.5,b-r*.8,x,b-r*1.7);c.fillStyle='#0c1f19';c.fill();c.strokeStyle=C.edge;c.lineWidth=2;c.stroke();}}
  else if(lit)ball(c,x,y,r,'#fff3d8','#fb923c','#a3420f');else{c.beginPath();c.arc(x,y,r-1,0,TAU);c.fillStyle='#0c1f19';c.fill();c.strokeStyle=C.edge;c.lineWidth=2;c.stroke();}c.restore();}
function compare(c,id,t){
  D.round(c,20,412,920,170,16,C.panel,C.edge);
  text(c,P('定性比較','Compare'),38,446,C.muted);text(c,P('毒性','Toxicity'),38,484,C.orange);text(c,P('排出需要的水','Water needed'),38,524,C.water);
  COLS.forEach(([k,name,icon,tox,wet,eg],i)=>{const x=250+i*228,on=k===id,g=c.createLinearGradient(0,420,0,574);g.addColorStop(0,on?'#4b5a33':'#1f4338');g.addColorStop(1,on?'#26351f':'#10271f');c.save();c.shadowColor='rgba(4,12,10,.7)';c.shadowBlur=8;c.shadowOffsetY=4;D.round(c,x,420,214,154,14,g,null);c.restore();D.round(c,x,420,214,154,14,null,on?C.yellow:C.edge);
    const w=measure(c,name),x0=x+107-(w+30)/2;icon(c,x0+8,438,1,1,on?Math.sin(t)*.2:0);text(c,name,x0+30,446,on?C.yellow:C.white);
    for(let j=0;j<3;j++){socket(c,x+57+j*50,476,12.5,j<tox,'ball');socket(c,x+57+j*50,518,12,j<wet,'drop');}
    text(c,eg,x+107,562,on?C.white:C.muted,'center');});
}
window.ExcArt=window.ExcArt||{};
window.ExcArt.nitrogen=function(c,s,t){
  const id={ammonia:drawAmmonia,urea:drawUrea,uric:drawUric}[s.animal]?s.animal:'ammonia';
  ({ammonia:drawAmmonia,urea:drawUrea,uric:drawUric})[id](c,t);compare(c,id,t);
};
})();
