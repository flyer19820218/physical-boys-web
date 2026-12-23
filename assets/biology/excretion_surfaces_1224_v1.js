/* 「外衣，幫誰留住水？」分頁的動畫：體表保護與植物泌液，立體剖面版（2026-12-24）。
 * 由 excretion_water_1019_v1.js 的 window.ExcArt 掛勾呼叫，參數與原本的 drawSurface 相同；同一個 t 一定畫出同一個畫面。
 * 細胞、管子、標籤的畫法與皮孔、氣孔剖面沿用 respiration_species_1223_v1.js（複製過來，原檔不動）。
 * 水分子碰到防水層會彈回，另有極少量穿過去；數量與厚度只是示意，不照真實比例，也不是防水百分比。
 * 不動的部分先畫在快取圖層，每一格只重畫分子、液滴與標籤。
 */
(()=>{'use strict';
const D=window.LivingBook.D,P=(zh,en)=>[zh,en],W=900,H=254,TAU=Math.PI*2;
const INK='#0b1a15',CHALK='#f2ecd9',CYAN='#55e9ff',YELLOW='#fde047',PINK='#f472b6',BLOOD='#ff9a9e';
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,smooth=u=>{u=clamp(u);return u*u*(3-2*u);};
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];};
const rgba=(h,a)=>`rgba(${hex(h).join(',')},${a})`;
const tint=(a,b,u)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(mix(v,q[i],clamp(u))).toString(16).padStart(2,'0')).join('');};
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let r=Math.imul(seed^seed>>>15,1|seed);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
const fade=(c,a,fn)=>{if(a<=0)return;c.save();c.globalAlpha*=a;fn();c.restore();};

// ── still layers and sprites ───────────────────────────────────────────────
const store={};
const once=(key,make)=>store[key]||(store[key]=make());
function canvasOf(w,h,k,paint){const e=document.createElement('canvas');e.width=Math.ceil(w*k);e.height=Math.ceil(h*k);const c=e.getContext('2d');c.scale(k,k);c.lineCap=c.lineJoin='round';paint(c);return e;}
const layer=(key,paint)=>once(key,()=>canvasOf(W,H,2,paint));
const show=(c,im)=>c.drawImage(im,0,0,W,H);
const gasSprite=kind=>once('gas-'+kind,()=>canvasOf(40,20,4,c=>{c.shadowColor='rgba(8,20,18,.75)';c.shadowBlur=7;kind==='o2'?D.oxygen(c,20,10,5):D.co2(c,20,10,4);}));
function gas(c,kind,x,y,a=1,s=1){if(a<=0)return;fade(c,a,()=>c.drawImage(gasSprite(kind),x-20*s,y-10*s,40*s,20*s));}

// ── shapes ─────────────────────────────────────────────────────────────────
function closed(pts){const p=new Path2D(),n=pts.length;p.moveTo(...pts[0]);for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}p.closePath();return p;}
function blob(x,y,rx,ry,rand,{n=10,j=.1,lobes=0,depth=0}={}){const ph=rand()*TAU,out=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=1+(rand()-.5)*2*j+(lobes?Math.cos(a*lobes+ph)*depth:0);out.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]);}return out;}
// Catmull-Rom curve, resampled to even steps so motion along it has constant speed.
function curve(pts,step=3){const raw=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<16;k++){const u=k/16,u2=u*u,u3=u2*u;raw.push([0,1].map(m=>.5*(2*b[m]+(d[m]-a[m])*u+(2*a[m]-5*b[m]+4*d[m]-e[m])*u2+(3*b[m]-a[m]-3*d[m]+e[m])*u3)));}}raw.push(pts[pts.length-1]);return even(raw,step);}
function even(raw,step=3){const out=[raw[0]];let left=step;for(let i=1;i<raw.length;i++){let a=raw[i-1];const b=raw[i];let d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d>=left){const u=left/d;a=[mix(a[0],b[0],u),mix(a[1],b[1],u)];out.push(a);d-=left;left=step;}left-=d;}out.push(raw[raw.length-1]);return out;}
function at(path,u){const f=clamp(u)*(path.length-1),i=Math.min(path.length-2,Math.floor(f)),k=f-i;return[mix(path[i][0],path[i+1][0],k),mix(path[i][1],path[i+1][1],k)];}
function normal(path,i){const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/L,(b[0]-a[0])/L];}
// Tapered round tubes. Every tube is laid down one shade at a time, so branches melt into their parents.
function ribbon(path,w0,w1,k,dx,dy){const p=new Path2D(),A=[],B=[];path.forEach((q,i)=>{const w=mix(w0,w1,i/(path.length-1))*.5,n=normal(path,i),ox=q[0]+dx*w,oy=q[1]+dy*w;A.push([ox+n[0]*w*k,oy+n[1]*w*k]);B.push([ox-n[0]*w*k,oy-n[1]*w*k]);});p.moveTo(...A[0]);A.forEach(q=>p.lineTo(...q));B.reverse().forEach(q=>p.lineTo(...q));p.closePath();const r=w1*.5*k,e=path[path.length-1];p.moveTo(e[0]+dx*w1*.5+r,e[1]+dy*w1*.5);p.arc(e[0]+dx*w1*.5,e[1]+dy*w1*.5,r,0,TAU);return p;}
function tubes(c,list,ramp){const n=ramp.length;ramp.forEach((col,i)=>{const f=i/(n-1||1);c.fillStyle=col;for(const q of list)c.fill(ribbon(q.path,q.w0,q.w1,1-f*.84,-.22*f,-.34*f));});}
const ramp=(a,b,d,n=9)=>Array.from({length:n},(_,i)=>{const u=i/(n-1);return u<.55?tint(a,b,u/.55):tint(b,d,(u-.55)/.45);});

// A living or dead cell: volume shading, soft inner shadow, and a wall or membrane with real thickness.
function cell(c,pts,o){
  const path=closed(pts),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),x=(x0+x1)/2,y=(y0+y1)/2,r=Math.max(x1-x0,y1-y0)/2;
  if(o.shadow){c.save();c.shadowColor=o.shadow;c.shadowBlur=14;c.shadowOffsetY=6;c.fillStyle=o.dark;c.fill(path);c.restore();}
  const g=c.createRadialGradient(x-r*.3,y-(y1-y0)*.28,r*.08,x,y,r*1.12);g.addColorStop(0,o.light);g.addColorStop(.5,o.mid);g.addColorStop(1,o.dark);c.fillStyle=g;c.fill(path);
  c.save();c.clip(path);
  for(const k of [1,.62,.34]){c.strokeStyle=rgba(o.dark,.26);c.lineWidth=Math.min(r,18)*k*1.3;c.stroke(path);}
  if(o.inside)o.inside(c,x,y,x1-x0,y1-y0);
  c.restore();
  const w=o.wall||2;c.strokeStyle=o.edge;c.lineWidth=w+1.6;c.stroke(path);c.strokeStyle=o.rim;c.lineWidth=w*.62;c.stroke(path);
  if(o.gloss!==0){c.save();c.clip(path);c.fillStyle=`rgba(255,252,235,${o.gloss||.2})`;c.beginPath();c.ellipse(x-(x1-x0)*.17,y0+(y1-y0)*.2,(x1-x0)*.2,(y1-y0)*.075,-.12,0,TAU);c.fill();c.restore();}
  return path;
}
function nucleus(c,x,y,r,col='#8b6bb0',rot=.3){const g=c.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r*1.1);g.addColorStop(0,tint(col,'#fff4e6',.55));g.addColorStop(.6,col);g.addColorStop(1,tint(col,'#1c1230',.45));c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.8,rot,0,TAU);c.fill();c.strokeStyle=tint(col,'#1c1230',.45);c.lineWidth=.9;c.stroke();c.fillStyle=tint(col,'#1c1230',.6);c.beginPath();c.arc(x+r*.2,y+r*.12,r*.27,0,TAU);c.fill();}
function chloroplast(c,x,y,r,rot){c.save();c.translate(x,y);c.rotate(rot);const g=c.createRadialGradient(-r*.3,-r*.25,.3,0,0,r*1.1);g.addColorStop(0,'#b4ec74');g.addColorStop(.5,'#4fab35');g.addColorStop(1,'#1f6323');c.fillStyle=g;c.beginPath();c.ellipse(0,0,r,r*.6,0,0,TAU);c.fill();c.strokeStyle='#195020';c.lineWidth=.7;c.stroke();c.strokeStyle='rgba(20,78,30,.6)';c.lineWidth=.9;for(const k of [-.42,0,.42]){c.beginPath();c.moveTo(r*k,-r*.3);c.lineTo(r*k,r*.3);c.stroke();}c.restore();}
function speckle(c,x,y,w,h,n,cols,rand,r=1){for(let i=0;i<n;i++){c.fillStyle=cols[Math.floor(rand()*cols.length)];c.beginPath();c.arc(x+rand()*w,y+rand()*h,r*(.4+rand()),0,TAU);c.fill();}}
function wash(c,stops,x0=0,y0=0,x1=0,y1=H){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g;}
// A cell in a sheet: its top and bottom follow curves, its corners stay rounded.
function sheetCell(xa,xb,top,bot,gap,rand){const w=xb-xa,j=()=>(rand()-.5)*Math.min(2.4,w*.06),a=xa+gap,b=xb-gap,h=bot((a+b)/2)-top((a+b)/2),k=Math.min(w*.16,h*.3);
  return[[a+k,top(a)+gap+j()*.4],[(a+b)/2,top((a+b)/2)+gap-.5+j()*.5],[b-k,top(b)+gap+j()*.4],[b,top(b)+gap+k],[b+j()*.4,(top(b)+bot(b))/2],[b,bot(b)-gap-k],[b-k,bot(b)-gap+j()*.4],[(a+b)/2,bot((a+b)/2)-gap+.5],[a+k,bot(a)-gap+j()*.4],[a,bot(a)-gap-k],[a+j()*.4,(top(a)+bot(a))/2],[a,top(a)+gap+k]];}
function sheet(x0,x1,size,vary,rand,visit){let x=x0;while(x<x1){const w=size*(1-vary+rand()*vary*2);visit(x,x+w);x+=w;}}

// Gas routes through the real air spaces: cheapest path on a coarse map where cells are expensive to cross.
function airRoutes(cells,start,targets){
  const s=5,nx=Math.ceil(W/s)+1,ny=Math.ceil(H/s)+1,e=document.createElement('canvas');e.width=nx;e.height=ny;
  const m=e.getContext('2d',{willReadFrequently:true});m.fillStyle='#000';m.fillRect(0,0,nx,ny);m.scale(1/s,1/s);
  const paths=cells.map(closed);m.strokeStyle='#300000';m.lineWidth=14;paths.forEach(p=>m.stroke(p));m.fillStyle='#ff0000';paths.forEach(p=>m.fill(p));
  const px=m.getImageData(0,0,nx,ny).data,cost=i=>1+Math.pow(px[i*4]/255,1.4)*42;
  const dist=new Float64Array(nx*ny).fill(1e9),prev=new Int32Array(nx*ny).fill(-1),heap=[],id=p=>Math.max(0,Math.min(ny-1,Math.round(p[1]/s)))*nx+Math.max(0,Math.min(nx-1,Math.round(p[0]/s)));
  const push=q=>{let i=heap.push(q)-1;while(i){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
  const pop=()=>{const top=heap[0],z=heap.pop();if(heap.length){heap[0]=z;let i=0;for(;;){let k=i*2+1;if(k>=heap.length)break;if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;if(heap[i][0]<=heap[k][0])break;[heap[i],heap[k]]=[heap[k],heap[i]];i=k;}}return top;};
  const a=id(start);dist[a]=0;push([0,a]);
  while(heap.length){const [d,i]=pop();if(d>dist[i])continue;const x=i%nx,y=(i-x)/nx;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=nx||Y>=ny)continue;const k=Y*nx+X,v=d+Math.hypot(dx,dy)*cost(k);if(v<dist[k]){dist[k]=v;prev[k]=i;push([v,k]);}}}
  return targets.map(g=>{let i=id(g),p=[];while(i>=0){p.push([i%nx*s,Math.floor(i/nx)*s]);i=prev[i];}p.reverse();p[0]=start;p.push(g);for(let n=0;n<5;n++)p=p.map((q,k)=>k&&k<p.length-1?[(p[k-1][0]+2*q[0]+p[k+1][0])/4,(p[k-1][1]+2*q[1]+p[k+1][1])/4]:q);return even(p,3);});
}
// Molecules drift along a route with a little thermal jitter, easing in and out of view.
function drift(c,kind,path,u,t,seed,{s=1,jit=1.6,a=1}={}){const [x,y]=at(path,u);gas(c,kind,x+Math.sin(t*2.3+seed*5.1)*jit,y+Math.cos(t*1.9+seed*3.7)*jit,a*smooth(u/.07)*smooth((1-u)/.09),s);}

// ── labels ─────────────────────────────────────────────────────────────────
const FONT='700 22px "Noto Sans TC", "JetBrains Mono", sans-serif';
function plate(c,x,y,w,h,col){c.beginPath();c.roundRect(x,y,w,h,h/2);c.fillStyle='rgba(11,26,21,.9)';c.fill();c.strokeStyle=rgba(col,.8);c.lineWidth=2;c.stroke();}
function label(c,p,x,y,col,{to=null,right=false,center=false}={}){
  c.save();c.font=FONT;const str=D.tr(p),w=c.measureText(str).width+26,h=36;if(right)x-=w;if(center)x-=w/2;x=Math.max(8,Math.min(W-8-w,x));
  if(to){const sx=Math.max(x+18,Math.min(x+w-18,to[0])),sy=y+h/2;c.lineCap='round';for(const [k,lw] of [[INK,5],[col,2.5]]){c.strokeStyle=k;c.lineWidth=lw;c.beginPath();c.moveTo(sx,sy);c.lineTo(...to);c.stroke();}c.fillStyle=col;c.strokeStyle=INK;c.lineWidth=1.5;c.beginPath();c.arc(to[0],to[1],5,0,TAU);c.fill();c.stroke();}
  plate(c,x,y,w,h,col);c.fillStyle=col;c.textAlign='left';c.fillText(str,x+13,y+26);c.restore();return x+w;
}
const stage=(c,R,fn)=>{c.save();c.translate(R[0],R[1]);c.scale(R[2]/W,R[3]/H);fn();c.restore();};

// ── 上半部：照片、框選、因果流程（與原分頁相同）──────────────────────────────
const ORANGE='#fb923c',X_DIR='assets/biology/excretion_ai_1019/',R_DIR='assets/biology/respiration_ai_1019/',PICS={};
function pic(path){let im=PICS[path];if(!im){im=new Image();im.onload=()=>window.LivingBook.draw();im.src=path;PICS[path]=im;}return im.complete&&im.naturalWidth?im:null;}
function place(c,path,bx,by,bw,bh,cover){const im=pic(path);if(!im)return null;const k=(cover?Math.max:Math.min)(bw/im.naturalWidth,bh/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,x=bx+(bw-w)/2,y=by+(bh-h)/2;c.save();if(cover){c.beginPath();c.roundRect(bx,by,bw,bh,14);c.clip();}c.drawImage(im,x,y,w,h);c.restore();return{rect:([px,py,pw,ph])=>[x+px*k,y+py*k,pw*k,ph*k]};}
const panel=(c,x,y,w,h)=>D.round(c,x,y,w,h,16,'#16332b','#47675d');
function text(c,p,x,y,size,color){c.save();c.font=`700 ${size}px "Noto Sans TC", "JetBrains Mono", sans-serif`;c.fillStyle=color;c.textAlign='center';c.fillText(D.tr(p),x,y);c.restore();}
function node(c,p,x,y,w,h,active,color){D.round(c,x,y,w,h,12,active?color:'#1c3d34',active?CHALK:'#47675d');c.save();c.font=FONT;const words=D.tr(p),rows=[];let row='';for(const k of /[A-Za-z]/.test(words)?words.split(/(?<= )/):Array.from(words)){if(row&&c.measureText(row+k).width>w-20){rows.push(row.trim());row='';}row+=k;}rows.push(row.trim());c.restore();rows.forEach((r,i)=>text(c,r,x+w/2,y+h/2-(rows.length-1)*13+8+i*26,22,active?INK:CHALK));}
function arrowDown(c,x,y0,y1){c.strokeStyle=c.fillStyle=CYAN;c.lineWidth=4;c.beginPath();c.moveTo(x,y0);c.lineTo(x,y1-6);c.stroke();c.beginPath();c.moveTo(x,y1);c.lineTo(x-5.5,y1-8);c.lineTo(x+5.5,y1-8);c.closePath();c.fill();}
function connectors(c,a,b){c.save();c.setLineDash([7,6]);c.strokeStyle=rgba(YELLOW,.55);c.lineWidth=2;c.beginPath();c.moveTo(a[0],a[1]+a[3]);c.lineTo(b[0],b[1]);c.moveTo(a[0]+a[2],a[1]+a[3]);c.lineTo(b[0]+b[2],b[1]);c.stroke();c.restore();}
const SURFACES=[
 {id:'scales',name:P('蛇的鱗片','Snake scales'),file:X_DIR+'snake_scales.jpg',cover:true,box:[870,220,300,180],points:[P('鱗片重疊、表面乾燥','Overlapping, dry scales'),P('減少水分散失','Less water loss'),P('仍需要喝水補充','Still needs to drink')]},
 {id:'insect',name:P('昆蟲外骨骼','Insect exoskeleton'),file:X_DIR+'beetle_leaf.jpg',cover:true,box:[700,200,320,180],points:[P('外骨骼＋表面蠟質','Exoskeleton + wax'),P('減少水分散失','Less water loss'),P('氣門仍可交換氣體','Spiracles still exchange gas')]},
 {id:'bark',name:P('樹皮','Bark'),file:R_DIR+'lenticel_branch.png',box:[610,195,150,90],points:[P('樹皮的木栓層','Cork layers of bark'),P('減少水分散失、保護莖','Less water loss, protects'),P('皮孔仍可交換氣體','Lenticels still exchange gas')]},
 {id:'cuticle',name:P('葉表面角質層','Leaf cuticle'),file:X_DIR+'waxy_leaf.png',box:[620,150,300,200],points:[P('葉表面的角質層','Waxy cuticle on the leaf'),P('減少水分散失','Less water loss'),P('氣孔仍可交換氣體','Stomata still exchange gas')]},
 {id:'guttation',name:P('葉緣泌液','Guttation at leaf margins'),file:X_DIR+'guttation_leaf.png',box:[1180,380,220,220],points:[P('根吸水多、蒸散弱','Much root water, little transpiration'),P('液態水從葉緣水孔排出','Liquid leaves pores at the edge'),P('不是露水或水蒸氣','Not dew or vapour')]}
];
// ── 水分子：碰到防水層彈回、極少量散失 ──────────────────────────────────────
const waterSprite=()=>once('h2o',()=>canvasOf(48,48,4,c=>{const g=c.createRadialGradient(24,24,3,24,24,20);g.addColorStop(0,'rgba(85,233,255,.62)');g.addColorStop(1,'rgba(85,233,255,0)');c.fillStyle=g;c.fillRect(0,0,48,48);c.shadowColor='rgba(6,18,22,.8)';c.shadowBlur=5;D.water(c,24,24,8);}));
function water(c,x,y,a=1,s=1,rot=0){if(a<=0)return;fade(c,a,()=>{c.translate(x,y);c.rotate(rot);c.drawImage(waterSprite(),-24*s,-24*s,48*s,48*s);});}
// 一顆水分子：從 y0 斜斜往上走到 x、碰到 wall(x) 彈回；碰到的那一下，防水層內側亮一道弧
const HIT=.44;
function bounce(c,x,y0,wall,dx,u,seed,t){
  const yb=wall(x)+13,v=u<HIT?u/HIT:(u-HIT)/(1-HIT),px=u<HIT?mix(x-dx,x,v):mix(x,x+dx,v),py=u<HIT?mix(y0,yb,v):mix(yb,y0,1-(1-v)*(1-v)*.4-(1-v)*.6);
  const f=(u-HIT)/.2;if(f>-.05&&f<1)fade(c,(1-clamp(f))*.95,()=>{const w=11+clamp(f)*17;for(const [col,lw] of [[INK,6],[CYAN,3]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();for(let i=-5;i<=5;i++){const q=x+i/5*w,y=wall(q)+2+i*i*.13;i>-5?c.lineTo(q,y):c.moveTo(q,y);}c.stroke();}});
  water(c,px,py,smooth(u/.1)*smooth((1-u)/.12),.92,Math.sin(t*1.7+seed)*.5);
}
// xs＝碰撞點；每一顆的時間錯開
function bounces(c,xs,y0,wall,t,rate=.21){xs.forEach((x,i)=>bounce(c,x,y0+(i*7)%12,wall,(i%2?-1:1)*(15+(i*5)%9),mod(t*rate+i*.618),i,t));}
function leak(c,path,u,seed,t,{s=.86,a=.95}={}){const [x,y]=at(path,u);water(c,x+Math.sin(t*2+seed*3)*1.8,y+Math.cos(t*1.7+seed)*1.4,a*smooth(u/.12)*smooth((1-u)/.28),s,t*.6+seed);}
const KEYS={h2o:[P('水分子','Water'),(c,x,y)=>water(c,x,y,1,.82)],o2:[P('氧氣','Oxygen'),(c,x,y)=>gas(c,'o2',x,y)],co2:[P('二氧化碳','CO₂'),(c,x,y)=>gas(c,'co2',x,y)]};
function keys(c,xr,y,list){c.save();c.font=FONT;const ws=list.map(k=>c.measureText(D.tr(KEYS[k][0])).width),w=ws.reduce((a,b)=>a+b+46,14);let x=xr-w;plate(c,x,y,w,36,CHALK);x+=8;list.forEach((k,i)=>{KEYS[k][1](c,x+18,y+18);c.fillStyle=CHALK;c.textAlign='left';c.fillText(D.tr(KEYS[k][0]),x+38,y+26);x+=ws[i]+46;});c.restore();}
const band=(a,b,x0=-6,x1=W+6,step=4)=>{const p=new Path2D();p.moveTo(x0,a(x0));for(let x=x0+step;x<x1;x+=step)p.lineTo(x,a(x));p.lineTo(x1,a(x1));for(let x=x1;x>x0;x-=step)p.lineTo(x,b(x));p.lineTo(x0,b(x0));p.closePath();return p;};
const trace=(c,f,col,w,x0=-6,x1=W+6,step=4)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x0,f(x0));for(let x=x0+step;x<x1;x+=step)c.lineTo(x,f(x));c.lineTo(x1,f(x1));c.stroke();};
const softBlobs=(c,n,x0,y0,w,h,r0,r1,col,a,rand)=>{for(let i=0;i<n;i++){const x=x0+rand()*w,y=y0+rand()*h,r=mix(r0,r1,rand()),g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}};

// ── 1 · 蛇的鱗片：一片蓋一片的角質板，縱切面 ────────────────────────────────
const SP=214,S0=-150,TIP=258,HINGE=138;
const sOut=u=>HINGE-52*(1-Math.pow(1-Math.min(1,Math.max(0,u)/172),2.2))+(u>190?10*Math.pow((u-190)/68,2):0);
const sUnder=u=>HINGE-(HINGE-99)*Math.pow(clamp((u-SP)/(TIP-SP)),.6);
const sThick=u=>mix(5,16,smooth(u/70));
const sIn=u=>{const y=sOut(u)+sThick(u);return u>SP?Math.min(y,sUnder(u)-1):y;};
const snakeIn=x=>sIn(mod(x-S0,SP));
function snakeStill(c){
  const rand=rng(7),n=6;c.fillStyle=wash(c,[[0,'#2a5a4c'],[.4,'#1e4438'],[1,'#2a1a18']]);c.fillRect(0,0,W,H);
  // 後面一排排鱗片的上表面：每排錯開半片，後緣是圓的
  const row=(x0,y0,d0,depth,dark)=>{for(let i=n;i>=-1;i--){const X=x0+i*SP;for(let k=26;k>=0;k--){const q=k/26,d=mix(d0,1,1-(1-q)),e=TIP-44*Math.pow(Math.abs(mix(1,d0,1-q)),2.4),ox=q*depth*.55,oy=-q*depth;
      const g=c.createLinearGradient(X,0,X+TIP,0),m=dark+.22*Math.abs(d);g.addColorStop(0,tint('#4a3723','#1d1710',m));g.addColorStop(.3,tint('#8d7147','#2b2116',m));g.addColorStop(.62,tint('#c9ab74','#3a2d1c',m));g.addColorStop(.8,tint(i%3===1?'#5a452c':'#d9bd86','#3a2d1c',m));g.addColorStop(1,tint('#6b5231','#1d1710',m));
      c.strokeStyle=g;c.lineWidth=2.6;c.beginPath();for(let u=4;u<=e;u+=6)u===4?c.moveTo(X+u+ox,y0+sOut(u)+oy):c.lineTo(X+u+ox,y0+sOut(u)+oy);c.stroke();
      if(k===0||k===26){c.strokeStyle=k?'rgba(20,14,8,.55)':'rgba(255,240,205,.35)';c.lineWidth=1.2;c.stroke();}
      if(k%6===3){c.strokeStyle='rgba(40,26,12,.22)';c.lineWidth=1;c.stroke();}}
      // 鱗片後緣的厚度
      c.strokeStyle='rgba(255,236,196,.35)';c.lineWidth=1.3;c.beginPath();for(let k=0;k<=26;k++){const q=k/26,e=TIP-44*Math.pow(Math.abs(mix(1,d0,1-q)),2.4),a=[X+e+q*depth*.55,y0+sOut(e)-q*depth];k?c.lineTo(...a):c.moveTo(...a);}c.stroke();}};
  row(S0-SP/2+12,-20,-1,20,.34);
  // 真皮
  c.fillStyle=wash(c,[[0,'#c98f78'],[.25,'#a8685c'],[1,'#5b2f34']],0,HINGE,0,H);c.fillRect(0,HINGE-1,W,H);
  c.save();c.beginPath();c.rect(0,HINGE,W,H);c.clip();for(let i=0;i<230;i++){const x=rand()*(W+80)-60,y=150+rand()*110,l=50+rand()*90,b=(rand()-.5)*18;c.strokeStyle=rand()<.55?'rgba(255,222,198,.2)':'rgba(70,26,30,.22)';c.lineWidth=.9+rand()*2.2;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+l*.3,y+b,x+l*.7,y-b,x+l,y+b*.4);c.stroke();}c.restore();
  const vess=[curve([[-20,196],[120,190],[260,201],[420,193],[600,202],[760,192],[920,199]]),curve([[300,199],[340,214],[420,226],[520,232]]),curve([[690,196],[650,212],[600,224],[560,240]])];
  c.save();c.shadowColor='rgba(40,8,14,.7)';c.shadowBlur=9;c.shadowOffsetY=4;c.fillStyle='#5e1822';vess.forEach((p,i)=>c.fill(ribbon(p,i?9:14,i?5:14,1,0,0)));c.restore();
  tubes(c,vess.map((p,i)=>({path:p,w0:i?9:14,w1:i?5:14})),ramp('#7e1420','#d63a42','#ffb5a8',9));
  row(S0,0,0,20,.05);
  // 切面，由右往左疊：左邊鱗片的後緣蓋住右邊鱗片的前端
  for(let i=n-1;i>=0;i--){const X=S0+i*SP,line=(f,a,b)=>{const p=[];for(let u=a;u<b;u+=3)p.push([X+u,f(u)]);p.push([X+b,f(b)]);return p;};
    const poly=(A,B)=>{const p=new Path2D();A.concat(B).forEach((q,k)=>k?p.lineTo(...q):p.moveTo(...q));p.closePath();return p;};
    const outer=line(sOut,0,TIP),under=line(sUnder,SP,TIP).reverse(),flesh=poly(outer,under);
    c.save();c.beginPath();c.rect(-10,0,W+20,HINGE);c.clip();c.shadowColor='rgba(18,10,6,.75)';c.shadowBlur=9;c.shadowOffsetX=3;c.shadowOffsetY=6;c.fillStyle='#8a5148';c.fill(flesh);c.restore();
    c.fillStyle=wash(c,[[0,'#d49a80'],[1,'#c98f78']],0,90,0,HINGE);c.fill(flesh);
    c.fillStyle='#b67a66';c.fill(poly(line(u=>sIn(u)+10,0,SP),line(u=>sIn(u)+26,0,SP).reverse()));
    // 活的表皮細胞：鱗片內側一整排，翻到下面的那段變薄
    sheet(1,SP+12,23,.1,rand,(a,b)=>{b=Math.min(b,SP+16);if(b-a<9)return;const top=x=>sIn(x-X),bot=x=>Math.min(sIn(x-X)+19,x-X>SP?sUnder(x-X)-4:999);cell(c,sheetCell(X+a,X+b,top,bot,.4,rand),{light:'#ffe0c6',mid:'#e6a98c',dark:'#95564a',edge:'#653430',rim:'#ffdcc4',wall:1.1,gloss:.2,inside:(k,x,y,w,h)=>{speckle(k,x-w/2,y-h/2,w,h,14,['rgba(255,244,226,.35)','rgba(90,36,36,.25)'],rand,.9);nucleus(k,x,y+1,4.3,'#7d5c90',0);}});});
    // 角質：上面厚而硬、一層層；鉸鏈處與下面薄而軟
    const inner=line(sIn,0,TIP).reverse(),ker=poly(outer,inner);c.fillStyle='#6b4d28';c.fill(ker);c.save();c.clip(ker);
    for(let k=0;k<8;k++){c.strokeStyle=['#5b4022','#c6a163','#8f6c3b','#dcbb7e','#a78046','#e6c990','#b78f52','#ecd4a0'][k];c.lineWidth=2.6;c.beginPath();line(u=>mix(sOut(u),sIn(u),(k+.4)/8),0,TIP).forEach((q,j)=>j?c.lineTo(...q):c.moveTo(...q));c.stroke();}
    speckle(c,X,80,TIP,60,90,['rgba(60,34,10,.3)','rgba(255,240,200,.3)'],rand,.9);c.restore();
    c.strokeStyle='#c9a56a';c.lineWidth=4.5;c.beginPath();under.forEach((q,j)=>j?c.lineTo(...q):c.moveTo(...q));c.stroke();c.strokeStyle='#5b4022';c.lineWidth=1.2;c.beginPath();under.forEach((q,j)=>j?c.lineTo(q[0],q[1]+2.4):c.moveTo(q[0],q[1]+2.4));c.stroke();
    c.strokeStyle='#4a3218';c.lineWidth=1.3;c.stroke(ker);c.strokeStyle='rgba(255,246,216,.85)';c.lineWidth=1.8;c.beginPath();outer.slice(8,-2).forEach((q,j)=>j?c.lineTo(q[0],q[1]+1.4):c.moveTo(q[0],q[1]+1.4));c.stroke();}
}
function scales(c,R,t){stage(c,R,()=>{
  show(c,layer('snake',snakeStill));
  bounces(c,[150,205,345,470,560,612,666,770,824,872],196,snakeIn,t);
  const X=S0+SP*2+138,path=once('snakeLeak',()=>curve([[X-26,200],[X-8,150],[X,110],[X+4,84],[X+16,48],[X+34,20]]));leak(c,path,mod(t*.1+.1),1,t);
  label(c,P('角質鱗片：層層重疊','Overlapping keratin scales'),8,6,'#f0d9a4',{to:[180,sOut(180-S0-SP)+7]});
  keys(c,W-8,6,['h2o']);
  label(c,P('仍有極少量散失','A little still escapes'),X+44,6,PINK);
  label(c,P('活的表皮細胞','Living skin cells'),8,H-42,'#ffcfb6',{to:[78,snakeIn(78)+11]});
  label(c,P('水碰到角質層，彈回體內','Water hits keratin, turns back'),W-8,H-42,CYAN,{right:true,to:[612,snakeIn(612)+5]});
});}

// ── 2 · 昆蟲外骨骼：蠟質層＋幾丁質層＋表皮細胞；氣門與氣管另外開路 ──────────
const IX=500,iTop=x=>66+Math.sin(x*.011+.5)*3-7*Math.exp(-Math.pow((x-IX)/50,2)),iWax=x=>iTop(x)+8,iChi=x=>iTop(x)+50,iEpi=x=>iTop(x)+72;
const bugModel=()=>once('bugModel',()=>{
  const rand=rng(83),cells=[],trunk=curve([[IX,62],[IX+1,104],[IX+16,142],[IX+66,160],[IX+150,158],[IX+290,163],[IX+430,158]]),left=curve([[IX+3,124],[IX-22,154],[IX-76,164],[IX-150,162]]),list=[{path:trunk,w0:34,w1:27,ring:6},{path:left,w0:22,w1:13,ring:5}],routes=[];
  for(let r=0;r<2;r++)for(let i=-1;i<12;i++)cells.push({pts:blob(36+i*86+r*43,206+r*42,42,24,rand,{n:12,j:.05})});
  const twig=(par,px,dx)=>{let i0=0;par.forEach((p,i)=>{if(Math.abs(p[0]-px)<Math.abs(par[i0][0]-px)&&p[1]>140)i0=i;});const j=par[i0],w=Math.sign(dx),p=curve([[j[0],j[1]+3],[j[0]+dx*.25,j[1]+16],[j[0]+dx*.6-w*3,j[1]+24],[j[0]+dx,j[1]+40]]);list.push({path:p,w0:8,w1:1.8,ring:0});const from=par===left?trunk.slice(0,trunk.findIndex(q=>q[1]>122)):[];routes.push(even([[IX+(routes.length*13)%30-15,-6],[IX,30]].concat(from,par.slice(0,i0),p),3));};
  [[IX+70,-24],[IX+96,26],[IX+150,-22],[IX+176,28],[IX+228,20],[IX+272,-20],[IX+300,24],[IX+356,-20]].forEach(([x,d])=>twig(trunk,x,d));[[IX-70,26],[IX-96,-26],[IX-146,-34],[IX-140,18]].forEach(([x,d])=>twig(left,x,d));
  return{cells,list,routes};
});
function bugStill(c){
  const M=bugModel(),rand=rng(89);c.fillStyle=wash(c,[[0,'#2b5d50'],[.25,'#1f473b'],[.5,'#5b5a2c'],[1,'#2c2b12']]);c.fillRect(0,0,W,H);
  softBlobs(c,40,0,140,W,80,16,40,'#cdbd6c',.13,rand);
  M.cells.forEach(q=>cell(c,q.pts,{light:'#f3e3ae',mid:'#cbae6a',dark:'#7b5c2e',edge:'#4a3418',rim:'#ead9a4',wall:1.6,shadow:'rgba(20,14,4,.7)',gloss:.22,inside:(k,x,y,w,h)=>{speckle(k,x-w/2,y-h/2,w,h,60,['rgba(255,244,200,.3)','rgba(96,62,24,.28)'],rand,1);nucleus(k,x+(rand()-.5)*16,y,8,'#8b6bb0');}}));
  for(const [a,b] of [[-10,IX-19],[IX+19,W+10]]){
    // 甲蟲背面的金屬光澤，往後退的外表面
    for(let k=24;k>=0;k--){const q=k/24,g=c.createLinearGradient(0,0,W,0);[[0,'#17404a'],[.18,'#2f7f78'],[.3,'#7ccaa0'],[.42,'#256a70'],[.62,'#1d4a66'],[.8,'#4b9a92'],[1,'#183c4c']].forEach(([p,col])=>g.addColorStop(p,tint(col,'#0c1f24',.12+q*.5)));trace(c,x=>iTop(x)-q*22,g,2.4,a+q*6,b+q*6);}
    c.save();c.beginPath();c.rect(a,0,b-a,H);c.clip();for(let i=0;i<Math.round((b-a)/9);i++){const x=a+rand()*(b-a),q=.1+rand()*.8;c.fillStyle='rgba(6,22,26,.4)';c.beginPath();c.ellipse(x,iTop(x)-q*22,3.2,1.1,0,0,TAU);c.fill();c.fillStyle='rgba(200,250,235,.35)';c.beginPath();c.ellipse(x+.6,iTop(x)-q*22+1.4,2.6,.6,0,0,TAU);c.fill();}c.restore();
    sheet(a,b,28,.1,rand,(p,q)=>{q=Math.min(q,b);if(b-q<10)q=b;if(q-p<10)return;cell(c,sheetCell(p,q,iChi,iEpi,.5,rand),{light:'#ffe9bd',mid:'#dcb274',dark:'#8a6030',edge:'#54381a',rim:'#fae3b4',wall:1.2,gloss:.18,shadow:'rgba(20,12,2,.6)',inside:(k,x,y,w,h)=>{speckle(k,x-w/2,y-h/2,w,h,14,['rgba(255,246,214,.4)','rgba(100,60,20,.25)'],rand,.9);nucleus(k,x,y+1,5,'#7f5f92',0);}});});
    const chi=band(iWax,iChi,a,b);c.fillStyle='#6d4619';c.fill(chi);c.save();c.clip(chi);
    // 幾丁質像膠合板一層層疊起來，外側較深較硬
    for(let k=0;k<13;k++){const u=k/12;trace(c,x=>mix(iWax(x),iChi(x),(k+.5)/13),tint(k%2?'#6b3f16':'#4a2a0e',k%2?'#e2b46c':'#b98544',Math.pow(u,.8)),3.5,a,b);}
    for(let x=a+4;x<b;x+=7+rand()*5){c.strokeStyle=rand()<.5?'rgba(255,226,166,.17)':'rgba(48,24,6,.22)';c.lineWidth=1.1;c.beginPath();c.moveTo(x,iWax(x));c.quadraticCurveTo(x+5,(iWax(x)+iChi(x))/2,x-1,iChi(x));c.stroke();}
    c.restore();trace(c,iChi,'#5b3a16',1.4,a,b);
    const wax=band(iTop,iWax,a,b);c.fillStyle=wash(c,[[0,'#fffce6'],[.5,'#f3e59a'],[1,'#c9ae54']],0,60,0,78);c.fill(wax);trace(c,iWax,'#8a6a24',1.2,a,b);trace(c,x=>iTop(x)+1.6,'rgba(255,255,255,.95)',1.8,a,b);
    for(let x=a+8;x<b-8;x+=17+rand()*20){c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(x,iTop(x)+4,5+rand()*4,1.2,0,0,TAU);c.fill();}
  }
  c.save();c.shadowColor='rgba(14,12,2,.75)';c.shadowBlur=10;c.shadowOffsetY=5;c.fillStyle='#6f7a72';M.list.forEach(q=>c.fill(ribbon(q.path,q.w0,q.w1,1,0,0)));c.restore();
  c.fillStyle='#e9efe6';M.list.forEach(q=>c.fill(ribbon(q.path,q.w0,q.w1,1,0,0)));
  [['#5d7a78',.84],['#4d6a6a',.7],['#3f5b5d',.5]].forEach(([k,f])=>{c.fillStyle=k;M.list.forEach(q=>{if(q.ring)c.fill(ribbon(q.path,q.w0,q.w1,f,0,0));});});
  tubes(c,M.list.filter(q=>!q.ring),ramp('#75857c','#c9d5ca','#fbfff6',6));
  c.fillStyle=wash(c,[[0,'#26443f'],[1,'#4d6a6a']],0,40,0,120);c.beginPath();c.moveTo(IX-19,50);c.quadraticCurveTo(IX-11,72,IX-14,116);c.lineTo(IX+14,116);c.quadraticCurveTo(IX+11,72,IX+19,50);c.fill();
  for(const s of [-1,1])tubes(c,[{path:curve([[IX+s*25,53],[IX+s*19,66],[IX+s*17,90],[IX+s*19,126]]),w0:16,w1:8}],ramp('#3f230a','#9a662a','#f0cc88',9));
}
function bugFront(c){for(const q of bugModel().list){if(!q.ring)continue;for(let i=Math.round(q.w0>30?18:7);i<q.path.length-1;i+=2){const p=q.path[i],n=normal(q.path,i),w=mix(q.w0,q.w1,i/q.path.length)*.46,tx=n[1],ty=-n[0];for(const [o,col] of [[1.3,'rgba(30,48,48,.36)'],[0,'rgba(236,244,236,.5)']]){c.strokeStyle=col;c.lineWidth=1.6;c.beginPath();c.moveTo(p[0]+n[0]*w+tx*o,p[1]+n[1]*w+ty*o);c.quadraticCurveTo(p[0]+tx*(w*.8+o),p[1]+ty*(w*.8+o),p[0]-n[0]*w+tx*o,p[1]-n[1]*w+ty*o);c.stroke();}}c.fillStyle='rgba(255,255,248,.2)';c.fill(ribbon(q.path.slice(6),q.w0,q.w1,.2,-.3,-.42));}}
function insect(c,R,t){stage(c,R,()=>{
  const M=bugModel(),n=M.routes.length;show(c,layer('bug',bugStill));
  for(let i=0;i<11;i++)drift(c,'o2',M.routes[(i*4)%n],mod(t*.1+i*.618),t,i,{s:.8,jit:1.4});
  for(let i=0;i<7;i++)drift(c,'co2',M.routes[(i*5+2)%n],1-mod(t*.09+i*.618+.3),t,i+20,{s:.8,jit:1.4});
  leak(c,M.routes[1],1-mod(t*.08+.2),2,t,{s:.8});
  show(c,layer('bugFront',bugFront));
  // 水先被蠟質層擋下：表皮細胞與幾丁質都還是濕的，水走到蠟質層下緣才彈回
  bounces(c,[46,104,162,220,278],198,iWax,t,.19);bounces(c,[600,690,780,860],132,iWax,t+2.6,.19);
  const path=once('bugLeak',()=>curve([[352,146],[346,120],[350,90],[354,66],[362,46],[376,36]]));leak(c,path,mod(t*.08+.5),4,t);
  label(c,P('蠟質層：擋住水分','Wax blocks water'),8,6,'#fff3b0',{to:[150,iTop(150)+4]});
  label(c,P('氣門：氣體進出','Spiracle: gas in, out'),IX-26,6,YELLOW,{right:true,to:[IX-10,60]});
  keys(c,W-8,6,['h2o','o2','co2']);
  label(c,P('幾丁質層','Chitin layer'),8,H-42,'#f0c27c',{to:[88,iChi(88)-16]});
  label(c,P('表皮細胞','Skin cells'),206,H-42,'#ffe0ac',{to:[266,iEpi(266)-9]});
  label(c,P('氣管：把氧送到細胞','Tracheae bring O₂ to cells'),W-8,H-42,CHALK,{right:true,to:[IX+130,160]});
});}

// ── 3 · 樹皮：緊密的木栓死細胞＋疏鬆的皮孔（構造沿用呼吸單元的皮孔剖面）──────
const CX=450,leafLow=x=>184+Math.sin(x*.016)*1.6,leafOut=x=>leafLow(x)+23;
const guard=s=>[[CX+s*72,194],[CX+s*58,179],[CX+s*38,172],[CX+s*20,177],[CX+s*13,190],[CX+s*15,203],[CX+s*28,213],[CX+s*50,212],[CX+s*67,206]];
const barkTop=x=>84+Math.sin(x*.017)*2-30*Math.exp(-Math.pow((Math.abs(x-CX)-100)/46,2)),camb=x=>136+Math.sin(x*.015)*2+30*Math.exp(-Math.pow((x-CX)/92,4));
const lentModel=()=>once('lentModel',()=>{
  const rand=rng(61),fill=[],cortex=[],dome=x=>36+46*Math.pow(Math.abs(x-CX)/104,2.4);
  for(let r=0;r<6;r++)for(let i=-5;i<6;i++){const y=48+r*22,x=CX+(i+(r%2)*.5)*27+(rand()-.5)*9,yy=y+(rand()-.5)*8,lim=104-r*3;if(Math.abs(x-CX)>lim-8||yy<dome(x)+4||yy>camb(x)-13)continue;const k=9+rand()*3.4;fill.push({x,y:yy,pts:blob(x,yy,k+.8,k-.4,rand,{n:9,j:.07})});}
  for(let r=0;r<3;r++)for(let i=-1;i<20;i++){const x=i*48+(r%2)*24+(rand()-.5)*10,y=171+r*37+(rand()-.5)*9,rx=20.5+rand()*4,ry=16.6+rand()*1.6;if(y-ry<camb(x)+7)continue;cortex.push({x,y,pts:blob(x,y,rx,ry,rand,{n:11,j:.05})});}
  const side=s=>[[CX+s*108,40],[CX+s*98,100],[CX+s*96,142],[CX+s*150,137],[CX+s*500,137],[CX+s*500,40]];
  const pick=[[330,206],[570,206],[264,170],[636,170],[450,206],[400,206],[504,206],[210,206],[690,206],[170,170],[738,170]].map(([x,y])=>cortex.reduce((a,b)=>Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a)).map(q=>[q.x,q.y]);
  const starts=[-66,-27,13,52],solid=fill.concat(cortex).map(q=>q.pts).concat([side(-1),side(1)]);
  const sets=starts.map(d=>airRoutes(solid,[CX+d,30],pick)),routes=pick.map((p,i)=>{const k=(i*3)%4,q=sets[k][i];return even([[CX+starts[k]*1.9,-8],[CX+starts[k]*1.3,14]].concat(q),3);});
  return{fill,cortex,routes};
});
function lentStill(c){
  const M=lentModel(),rand=rng(67);
  c.fillStyle=wash(c,[[0,'#2b5d50'],[.3,'#1f473b'],[1,'#16281c']]);c.fillRect(0,0,W,H);
  const area=(a,b,x0=-5,x1=W+5)=>{const p=new Path2D();p.moveTo(x0,a(x0));for(let x=x0+4;x<x1;x+=4)p.lineTo(x,a(x));p.lineTo(x1,a(x1));for(let x=x1;x>x0;x-=4)p.lineTo(x,b(x));p.lineTo(x0,b(x0));p.closePath();return p;};
  // outer bark surface running back from the cut edge
  const surf=area(x=>barkTop(x)-20+Math.sin(x*.03)*2,x=>barkTop(x)+(Math.abs(x-CX)<112?44:0));c.fillStyle=wash(c,[[0,'#5a2f24'],[.5,'#8d4d38'],[1,'#b57351']],0,34,0,86);c.fill(surf);c.save();c.clip(surf);for(let i=0;i<240;i++){const x=rand()*W,y=barkTop(x)-20+rand()*20;c.strokeStyle=rand()<.5?'rgba(255,206,166,.24)':'rgba(50,20,14,.34)';c.lineWidth=.8+rand();c.beginPath();c.moveTo(x,y);c.lineTo(x+8+rand()*22,y+(rand()-.5)*3);c.stroke();}c.restore();
  // air-filled hollow behind the loose cells, and the living bark below
  c.fillStyle=wash(c,[[0,'#50351f'],[1,'#2a2114']],0,40,0,170);c.fill(area(x=>38+46*Math.pow(Math.abs(x-CX)/108,2.4),camb,CX-106,CX+106));
  c.fillStyle=wash(c,[[0,'#2f4526'],[1,'#1a2b18']],0,130,0,H);c.fill(area(camb,()=>H+4));
  for(let i=0;i<60;i++){const x=rand()*W,y=160+rand()*100,r=12+rand()*12,g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'rgba(130,158,84,.32)');g.addColorStop(1,'rgba(110,140,76,0)');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);}
  M.cortex.forEach(q=>cell(c,q.pts,{light:'#e4efb2',mid:'#a3bf6e',dark:'#587c3f',edge:'#33512a',rim:'#e3eeb8',wall:1.9,shadow:'rgba(10,20,8,.75)',gloss:.25,inside:(k,x,y,w,h)=>{speckle(k,x-w/2,y-h/2,w,h,20,['rgba(255,255,220,.3)','rgba(60,90,40,.25)'],rand,.9);for(let i=0;i<4;i++){const a=rand()*TAU;chloroplast(k,x+Math.cos(a)*w*.35,y+Math.sin(a)*h*.32,3.8,a+1.5);}nucleus(k,x+(rand()-.5)*10,y+1,5.4,'#8d7f9c');}}));
  // cork: dead, empty, flattened cells in tight rows; the rows bend up and stop at the split
  const rows=5;for(const s of [-1,1])for(let j=rows-1;j>=0;j--){const f=k=>x=>mix(barkTop(x),camb(x)-5,k),a=f(j/rows),b=f((j+1)/rows),lim=100-j*1.5;let d=lim+(j%2)*5;while(d<480){const w=Math.min(33,22+(d-90)*.12)*(.88+rand()*.24),x0=CX+s*d,x1=CX+s*(d+w);cell(c,sheetCell(Math.min(x0,x1),Math.max(x0,x1),a,b,.35,rand),{light:tint('#d79a6c','#a35f42',j?0:.7),mid:tint('#a5653f','#7c4230',j?0:.7),dark:'#5a3020',edge:'#3c1e14',rim:'#dca678',wall:1.3,gloss:.1,inside:(k,x,y,w2,h)=>{k.fillStyle='rgba(58,28,18,.42)';k.beginPath();k.ellipse(x,y+.6,w2*.36,h*.24,0,0,TAU);k.fill();}});d+=w;}}
  // cork cambium: one row of small living cells that dips under the lenticel
  sheet(-8,W+8,19,.1,rand,(a,b)=>cell(c,sheetCell(a,b,x=>camb(x)-5,x=>camb(x)+5,.2,rand),{light:'#fdf0c4',mid:'#dfc585',dark:'#a08045',edge:'#5f4823',rim:'#fbeec2',wall:.9,gloss:0,inside:(k,x,y)=>nucleus(k,x,y,2.7,'#8d6f9c',0)}));
  // loose rounded filling cells
  M.fill.slice().sort((a,b)=>b.y-a.y).forEach(q=>cell(c,q.pts,{light:'#fbeccb',mid:'#dcb988',dark:'#94683f',edge:'#5b3a20',rim:'#f7e2ba',wall:1.5,shadow:'rgba(26,14,6,.8)',gloss:.34,inside:(k,x,y,w,h)=>speckle(k,x-w/2,y-h/2,w,h,10,['rgba(120,78,40,.28)','rgba(255,246,220,.4)'],rand,.8)}));
}
function bark(c,R,t){stage(c,R,()=>{
  const M=lentModel(),n=M.routes.length,wall=x=>camb(x)-6;show(c,layer('lenticel',lentStill));
  for(let i=0;i<9;i++)drift(c,'o2',M.routes[(i*4)%n],mod(t*.085+i*.618),t,i,{s:.85,jit:1.2});
  for(let i=0;i<6;i++)drift(c,'co2',M.routes[(i*7+3)%n],1-mod(t*.075+i*.618+.3),t,i+20,{s:.85,jit:1.2});
  for(let i=0;i<2;i++)leak(c,M.routes[i?6:3],1-mod(t*.075+i*.5+.15),i+3,t,{s:.8});
  bounces(c,[40,96,152,208,264,640,698,756,812,866],204,wall,t);
  label(c,P('皮孔：細胞疏鬆，氣體進出','Lenticel: loose cells, gas passes'),8,6,'#f6d6a4',{to:[CX-62,74]});
  keys(c,W-8,6,['h2o','o2','co2']);
  label(c,P('莖內的活細胞','Living stem cells'),8,H-42,'#d3ec9c',{to:[150,172]});
  label(c,P('木栓層：緊密的死細胞，擋住水分','Cork: packed dead cells block water'),W-8,H-42,'#f0a878',{right:true,to:[728,112]});
});}

// ── 4 · 葉的角質層：蠟質在最外面，氣孔另外開路 ──────────────────────────────
const lTop=x=>60+Math.sin(x*.012+1)*2.4,lEp=x=>lTop(x)+22,lPal=x=>lEp(x)+42+Math.sin(x*.07)*3;
const leafModel=()=>once('leafModel',()=>{
  const rand=rng(41),spongy=[],used=[];
  // irregular cells that touch here and there and leave connected air spaces
  [[142,62,31],[167,60,4]].forEach(([y,step,off],r)=>{for(let i=-1;i<17;i++){const x=i*step+off+(rand()-.5)*14,yy=y+(rand()-.5)*8,d=Math.hypot((x-CX)/1.35,(yy-184));if(d<54)continue;const rx=25+rand()*6,ry=13+rand()*3;spongy.push({x,y:yy,pts:blob(x,yy,rx,ry,rand,{n:18,j:.025,lobes:3+Math.floor(rand()*2),depth:.13})});}});
  const solid=spongy.map(q=>q.pts).concat([guard(-1),guard(1),[[-20,186],[CX-62,184],[CX-20,212],[CX-20,264],[-20,264]],[[CX+62,184],[920,186],[920,264],[CX+20,264],[CX+20,212]],[[-20,-10],[920,-10],[920,124],[-20,124]]]);
  const near=[[330,166],[570,166],[392,139],[508,139],[300,139],[610,139],[356,142],[546,142],[250,166],[660,166],[210,139],[700,139]].map(([x,y])=>spongy.reduce((b,q)=>{const d=Math.hypot(q.x-x,q.y-y)+(used.includes(q)?99:0);return d<b[0]?[d,q]:b;},[1e9,null])[1]).map(q=>(used.push(q),[q.x,q.y]));
  const inner=airRoutes(solid,[CX,196],near),routes=inner.map((p,i)=>even([[CX+((i*37)%90)-45,H+8],[CX+((i*17)%20)-10,226]].concat(p.slice(0,1),p),3));
  return{spongy,routes};
});
const GREEN={light:'#cdeb9c',mid:'#82bf5e',dark:'#3a7a38',edge:'#24532a',rim:'#d3eeae'};
function chloroRing(c,x,y,w,h,n,r,rand,k=.36){for(let i=0;i<n;i++){const a=(i+rand()*.4)/n*TAU,cx=x+Math.cos(a)*(w/2-r-1.5)*(1-rand()*.12),cy=y+Math.sin(a)*(h/2-r*.75-1.5);chloroplast(c,cx,cy,r,a+Math.PI/2+(rand()-.5)*k);}}
function leafStill(c){
  const M=leafModel(),rand=rng(43);c.fillStyle=wash(c,[[0,'#2f6757'],[.22,'#24503f'],[.4,'#1a4231'],[.74,'#10291f'],[.83,'#214c42'],[1,'#2c6052']]);c.fillRect(0,0,W,H);
  softBlobs(c,60,0,128,W,54,14,26,'#5c924e',.36,rand);
  // 光亮的葉面往後退
  for(let k=24;k>=0;k--){const q=k/24,g=c.createLinearGradient(0,0,W,0);[[0,'#1f5a34'],[.2,'#2f7d43'],[.34,'#9fd6a4'],[.42,'#3b8a4c'],[.68,'#246a3b'],[.8,'#8ccb96'],[.88,'#2f7d43'],[1,'#1c5230']].forEach(([p,col])=>g.addColorStop(p,tint(col,'#123020',.05+q*.5)));trace(c,x=>lTop(x)-6-q*20,g,2.4);}
  for(let x=-30;x<W;x+=58){c.strokeStyle='rgba(214,240,196,.3)';c.lineWidth=1.6;c.beginPath();c.moveTo(x,lTop(x)-7);c.quadraticCurveTo(x+14,lTop(x)-16,x+36,lTop(x)-26);c.stroke();}
  sheet(-10,W+10,28,.08,rand,(a,b)=>{const e=(rand()-.5)*8;cell(c,sheetCell(a,b,lEp,x=>lPal(x)+e,.7,rand),{...GREEN,light:'#bfe58a',mid:'#73b350',dark:'#2f6e32',wall:1.5,gloss:.14,inside:(k,x,y,w,h)=>{for(let i=0;i<5;i++){const yy=y-h/2+7+i*(h-13)/4;for(const s of [-1,1])chloroplast(k,x+s*(w/2-5.4-rand()*1.4),yy+(rand()-.5)*3,4.6,Math.PI/2+(rand()-.5)*.5);}nucleus(k,x,y+(rand()-.5)*14,4.2,'#93a86e');}});});
  M.spongy.slice().sort((a,b)=>a.y-b.y).forEach(q=>cell(c,q.pts,{...GREEN,wall:1.7,shadow:'rgba(6,22,14,.8)',gloss:.24,inside:(k,x,y,w,h)=>{speckle(k,x-w/2,y-h/2,w,h,16,['rgba(240,255,210,.3)'],rand,.9);chloroRing(k,x,y,w*.92,h*.88,8,4.4,rand);if(rand()<.6)nucleus(k,x+(rand()-.5)*8,y,4.6,'#9aac74');}}));
  sheet(-24,W+20,46,.14,rand,(a,b)=>cell(c,sheetCell(a,b,lTop,lEp,.5,rand),CLEAR));
  for(const s of [-1,1]){let x=CX+s*69;while(x>-60&&x<W+60){const w=46+rand()*10,n=x+s*w;cell(c,sheetCell(Math.min(x,n),Math.max(x,n),leafLow,leafOut,.5,rand),CLEAR);x=n;}}
  cuticleBand(c,lTop,11,-6,W+6,rand);trace(c,x=>leafOut(x)+1.4,'#7f9a4e',4.4,-6,CX-66);trace(c,x=>leafOut(x)+1.4,'#eef3b4',2.6,-6,CX-66);trace(c,x=>leafOut(x)+1.4,'#7f9a4e',4.4,CX+66,W+6);trace(c,x=>leafOut(x)+1.4,'#eef3b4',2.6,CX+66,W+6);
  for(const s of [-1,1]){cell(c,guard(s),{light:'#dcf7a2',mid:'#8bd05a',dark:'#38883a',edge:'#1d4f28',rim:'#e2f5bd',wall:2.4,shadow:'rgba(6,22,14,.85)',gloss:.28,inside:(k,x,y)=>{[[-19,-7],[-7,-10],[7,-9],[18,-4],[-18,6],[-5,10],[8,10],[18,5]].forEach(([dx,dy],i)=>chloroplast(k,x+dx,y+dy,5.4,i*.7));nucleus(k,x,y+1,6.4,'#93a878');}});
    for(const [col,w] of [['#5d7f3e',6.6],['#eef6c4',4.4]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(CX+s*24,176.5);c.quadraticCurveTo(CX+s*14,181,CX+s*14.5,192);c.quadraticCurveTo(CX+s*15,204,CX+s*27,211);c.stroke();}}
}
const CLEAR={light:'#f4f8dc',mid:'#cfe0ae',dark:'#87a56e',edge:'#4f6f42',rim:'#f3f8dc',wall:1.7,gloss:.34,inside:(k,x,y,w,h)=>{k.fillStyle='rgba(214,240,232,.5)';k.beginPath();k.ellipse(x,y,w*.36,h*.27,0,0,TAU);k.fill();nucleus(k,x+w*.32,y+h*.1,4,'#a9a06f');}};
// 角質層：貼在表皮外面、半透明帶光澤的一層，厚度看得見
function cuticleBand(c,f,h,a,b,rand){const p=band(x=>f(x)-h,x=>f(x)+1,a,b);c.fillStyle=wash(c,[[0,'#fffde8'],[.45,'#f2eda6'],[1,'#b9b75a']],0,f((a+b)/2)-h,0,f((a+b)/2)+1);c.fill(p);trace(c,x=>f(x)+.5,'#7f8f3e',1.4,a,b);trace(c,x=>f(x)-h*.45,'rgba(150,146,60,.45)',1,a,b);trace(c,x=>f(x)-h+1.4,'rgba(255,255,255,.95)',2,a,b);for(let x=a+10;x<b-12;x+=20+rand()*26){c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(x,f(x)-h*.6,7+rand()*6,1.2,0,0,TAU);c.fill();}}
function cuticle(c,R,t){stage(c,R,()=>{
  const M=leafModel(),n=M.routes.length;show(c,layer('leaf',leafStill));
  for(let i=0;i<5;i++)drift(c,'co2',M.routes[(i*5)%n],mod(t*.1+i*.618),t,i,{s:.86});
  for(let i=0;i<5;i++)drift(c,'o2',M.routes[(i*7+2)%n],1-mod(t*.09+i*.618+.3),t,i+20,{s:.86});
  for(let i=0;i<5;i++)leak(c,M.routes[(i*5+1)%n],1-mod(t*.095+i*.618+.1),i,t,{s:.8});
  bounces(c,[46,112,178,244,310,376,520,586,652,718,784,850],146,x=>lTop(x)-1,t);
  const path=once('leafLeak',()=>curve([[424,140],[430,100],[434,70],[438,50],[446,30],[458,14]]));leak(c,path,mod(t*.08+.3),5,t);
  label(c,P('角質層：擋住大部分水分','Cuticle blocks most water'),8,6,'#fbf6b4',{to:[190,lTop(190)-6]});
  keys(c,W-8,6,['h2o','o2','co2']);
  label(c,P('表皮細胞','Epidermis'),8,H-42,'#eef6cc',{to:[60,194]});
  label(c,P('葉肉細胞','Leaf cells'),172,H-42,'#c4f09a',{to:[236,166]});
  label(c,P('氣孔：氣體交換與蒸散','Stoma: gas exchange, transpiration'),W-8,H-42,YELLOW,{right:true,to:[CX+18,206]});
});}

// ── 5 · 葉緣泌液：導管 → 水孔 → 液滴 ────────────────────────────────────────
const interp=pts=>x=>{let i=0;while(i<pts.length-2&&x>pts[i+1][0])i++;const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(pts.length-1,i+2)],h=d[0]-b[0],u=clamp((x-b[0])/h),m0=(d[1]-a[1])/(d[0]-a[0])*h,m1=(e[1]-b[1])/(e[0]-b[0])*h,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b[1]+(u3-2*u2+u)*m0+(-2*u3+3*u2)*d[1]+(u3-u2)*m1;};
const gUp=interp([[-30,60],[200,58],[380,63],[480,80],[540,104],[572,130]]),gLo=interp([[-30,203],[200,203],[360,198],[460,186],[520,175],[554,164]]);
const PORE=[575,150],ST=196;
const gutModel=()=>once('gutModel',()=>{
  const rand=rng(97),lanes=[curve([[-20,120],[160,119],[330,122],[424,120]]),curve([[-20,137],[200,136],[440,142]]),curve([[-20,154],[180,154],[330,154],[426,164]])],epi=[];
  for(let r=0;r<6;r++)for(let i=0;i<8;i++){const x=418+i*17+(r%2)*8.5+(rand()-.5)*4,y=92+r*16+(rand()-.5)*4;if(y<gUp(x)+28||y>gLo(x)-26||Math.hypot((x-548)/1.5,y-149)<17||x>532)continue;epi.push({x,y,pts:blob(x,y,7.4,6.6,rand,{n:9,j:.09})});}
  const ends=[[[446,116],[478,121],[508,137]],[[466,144],[498,142],[520,148]],[[448,166],[482,160],[512,154]]],routes=lanes.map((p,i)=>even(p.concat(curve([p[p.length-1],...ends[i],[548,149],PORE])),3));
  return{lanes,epi,routes};
});
function gutStill(c){
  const M=gutModel(),rand=rng(101);c.fillStyle=wash(c,[[0,'#24503f'],[.5,'#1b4034'],[1,'#122c23']]);c.fillRect(0,0,W,H);softBlobs(c,14,600,20,300,220,30,70,'#4b8a78',.13,rand);
  // 葉面往後退，後面還有兩個鋸齒
  for(let k=26;k>=0;k--){const q=k/26,g=c.createLinearGradient(0,0,600,0);[[0,'#2c6f35'],[.3,'#4d9a4a'],[.5,'#7cc068'],[.75,'#3f8a42'],[1,'#5aa552']].forEach(([p,col])=>g.addColorStop(p,tint(col,'#12301e',.04+q*.5)));trace(c,x=>gUp(x)-q*20,g,2.6,-20,572-44*Math.sin(q*Math.PI),3);}
  for(let x=-10;x<500;x+=64){c.strokeStyle='rgba(206,238,170,.34)';c.lineWidth=2;c.beginPath();c.moveTo(x,gUp(x)-1);c.quadraticCurveTo(x+16,gUp(x)-11,x+40,gUp(x+40)-19);c.stroke();}
  const body=band(gUp,gLo,-10,556);c.save();c.shadowColor='rgba(4,16,10,.8)';c.shadowBlur=14;c.shadowOffsetY=7;c.fillStyle='#17392a';c.fill(body);c.restore();c.fillStyle=wash(c,[[0,'#1f4a31'],[1,'#12291d']],0,60,0,204);c.fill(body);
  c.save();c.clip(body);
  // 水孔後方浸滿水的疏鬆組織
  const g=c.createLinearGradient(390,0,470,0);g.addColorStop(0,'rgba(38,128,150,0)');g.addColorStop(1,'rgba(52,150,176,.95)');c.fillStyle=g;c.fillRect(390,60,190,140);
  softBlobs(c,26,0,160,380,26,10,20,'#5c924e',.4,rand);
  const fit=x=>Math.min(1,(430-x)/60);
  sheet(-10,396,25,.08,rand,(a,b)=>{const e=(rand()-.5)*4;if(b>404)return;cell(c,sheetCell(a,b,x=>gUp(x)+18,x=>107+e,.7,rand),{...GREEN,light:'#bfe58a',mid:'#73b350',dark:'#2f6e32',wall:1.4,gloss:.14,inside:(k,x,y,w,h)=>{for(let i=0;i<3;i++)for(const s of [-1,1])chloroplast(k,x+s*(w/2-5.4),y-h/2+7+i*(h-13)/2,4.3,Math.PI/2+(rand()-.5)*.5);}});});
  for(let i=0;i<10;i++){const x=14+i*42+(rand()-.5)*8;if(Math.abs(x-ST)<27||x>392)continue;cell(c,blob(x,174,20,9.5,rand,{n:14,j:.04,lobes:3,depth:.08}),{...GREEN,wall:1.5,shadow:'rgba(6,22,14,.7)',gloss:.22,inside:(k,x,y,w,h)=>chloroRing(k,x,y,w*.9,h*.86,7,3.8,rand)});}
  M.epi.forEach(q=>cell(c,q.pts,{light:'#fbfde8',mid:'#d8e9c4',dark:'#86ab8c',edge:'#4b7566',rim:'#f3fae4',wall:1,shadow:'rgba(6,34,40,.6)',gloss:.35,inside:(k,x,y)=>nucleus(k,x+1,y+1,2.4,'#9aa07a')}));
  c.restore();
  // 導管：中空的管子，裡面是連續的水
  c.save();c.shadowColor='rgba(6,20,12,.8)';c.shadowBlur=8;c.shadowOffsetY=4;c.fillStyle='#8d7a45';M.lanes.forEach(p=>c.fill(ribbon(p,17,14,1,0,0)));c.restore();
  tubes(c,M.lanes.map(p=>({path:p,w0:17,w1:14})),ramp('#7c6a38','#d9c585','#f7ecc4',4));
  [['#1c5f78',.76],['#2a86a2',.58],['#4fb3cc',.3]].forEach(([k,f])=>{c.fillStyle=k;M.lanes.forEach(p=>c.fill(ribbon(p,17,14,f,0,0)));});
  sheet(-24,548,40,.12,rand,(a,b)=>{b=Math.min(b,566);cell(c,sheetCell(a,b,gUp,x=>gUp(x)+18,.5,rand),CLEAR);});
  for(const [a,b] of [[-24,ST-22],[ST+22,546]])sheet(a,b,38,.12,rand,(p,q)=>{q=Math.min(q,b);if(b-q<12)q=b;if(q-p<12)return;cell(c,sheetCell(p,q,x=>gLo(x)-18,gLo,.5,rand),CLEAR);});
  cuticleBand(c,gUp,6,-6,564,rand);for(const [a,b] of [[-6,ST-20],[ST+20,542]]){trace(c,x=>gLo(x)+1.6,'#7f9a4e',4,a,b);trace(c,x=>gLo(x)+1.6,'#eef3b4',2.2,a,b);}
  const G={light:'#dcf7a2',mid:'#8bd05a',dark:'#38883a',edge:'#1d4f28',rim:'#e2f5bd',wall:2,shadow:'rgba(6,22,14,.8)',gloss:.28};
  // 一般氣孔：保衛細胞靠攏，只留一條細縫
  for(const s of [-1,1])cell(c,blob(ST+s*13.5,194,11.5,9.5,rng(5),{n:10,j:.03}),{...G,inside:(k,x,y)=>{for(let i=0;i<5;i++)chloroplast(k,x+Math.cos(i*1.26)*6,y+Math.sin(i*1.26)*4.6,3,i);nucleus(k,x,y,3,'#93a878');}});
  // 水孔：兩側細胞不會開合，中間是一直開著的大開口
  c.fillStyle='#3a9db8';c.beginPath();c.moveTo(538,112);c.lineTo(560,122);c.lineTo(574,138);c.quadraticCurveTo(579,148,572,158);c.lineTo(548,166);c.lineTo(538,168);c.closePath();c.fill();
  for(const [x,y,r] of [[572,130,.75],[557,168,-.35]]){c.save();c.translate(x,y);c.rotate(r);cell(c,blob(0,0,15,9,rng(9),{n:11,j:.03}),{...G,light:'#eef8b8',mid:'#b3d873',inside:(k,x,y)=>{for(let i=0;i<4;i++)chloroplast(k,x-7+i*4.6,y+(i%2?3:-3),2.6,i);nucleus(k,x,y,3.4,'#93a878');}});c.restore();}
}
function gutFront(c){for(const p of gutModel().lanes)for(let i=2;i<p.length-1;i+=3){const q=p[i],n=normal(p,i),w=mix(17,14,i/p.length)*.44;for(const [o,col] of [[1.2,'rgba(60,44,12,.4)'],[0,'rgba(255,240,190,.62)']]){c.strokeStyle=col;c.lineWidth=1.3;c.beginPath();c.moveTo(q[0]+n[0]*w+o,q[1]+n[1]*w);c.quadraticCurveTo(q[0]+w*.8+o,q[1],q[0]-n[0]*w+o,q[1]-n[1]*w);c.stroke();}}}
// 液滴：hang＝還掛在水孔上，頸部連著開口；落下後變圓
function bead(c,x,y,r,hang){
  if(hang&&r<9){x=PORE[0]-1;y=PORE[1]+1;}
  c.save();c.beginPath();if(hang&&r<9)c.ellipse(x,y,r*1.1,r*1.35,-.25,0,TAU);else if(hang){const nx=PORE[0]-3,ny=PORE[1]-5;c.moveTo(nx-3,ny);c.bezierCurveTo(nx-2,y-r*.9,x-r,y-r*.7,x-r,y);c.arc(x,y,r,Math.PI,0,true);c.bezierCurveTo(x+r,y-r*.8,nx+9,y-r,nx+6,ny-2);c.closePath();}else c.ellipse(x,y,r*.95,r*1.05,0,0,TAU);
  const g=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r*1.15);g.addColorStop(0,'#f2fdff');g.addColorStop(.35,'#a9e6f4');g.addColorStop(.75,'#4fb2d0');g.addColorStop(1,'#1f6f90');c.fillStyle=g;c.shadowColor='rgba(4,18,24,.7)';c.shadowBlur=8;c.shadowOffsetY=4;c.fill();c.shadowColor='transparent';c.strokeStyle='rgba(224,250,255,.9)';c.lineWidth=1.5;c.stroke();
  c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.ellipse(x-r*.4,y-r*.35,r*.24,r*.15,-.6,0,TAU);c.fill();c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=1.6;c.beginPath();c.arc(x,y,r*.72,.35,1.3);c.stroke();c.restore();
}
const CYC=5,OFF=.8;
function guttation(c,R,t){stage(c,R,()=>{
  const M=gutModel();show(c,layer('gut',gutStill));
  for(let i=0;i<30;i++){const u=mod(t*.075+i/30),p=at(M.routes[i%3],u);water(c,p[0],p[1]+Math.sin(t*2+i*2)*1.2,smooth(u/.03)*smooth((1-u)/.05),.58,Math.sin(t+i)*.6);}
  show(c,layer('gutFront',gutFront));
  // 氣孔只有零星水蒸氣散出，看不到液滴
  {const u=mod(t*.13+.3);water(c,ST+Math.sin(u*5)*5+u*16,mix(180,250,u),.8*smooth(u/.15)*smooth((1-u)/.4),.62,t);}
  const g=mod(t/CYC),x=PORE[0]+6,yc=r=>PORE[1]+r*1.02+3;
  if(g<OFF){const r=mix(5,20,Math.pow(g/OFF,.55));bead(c,x,yc(r)+(g>OFF-.06?(g-OFF+.06)*50:0),r,true);}
  else{const s=(g-OFF)*CYC;bead(c,x,yc(4),mix(3,5,(g-OFF)/(1-OFF)),true);bead(c,x,yc(20)+3+140*s*s,19,false);}
  label(c,P('導管：送水到葉緣','Xylem brings water to the edge'),8,6,'#a8ecff',{to:[330,122]});
  label(c,P('水孔：流出液態水','Water pore: liquid water out'),D.tr(['z','e'])==='z'?600:520,6,CYAN,{to:[PORE[0]+3,PORE[1]-9]});
  label(c,P('不是露水，也不是水蒸氣','Not dew, not vapour'),W-8,92,ORANGE,{right:true});
  label(c,P('水滴長大，就滴落','The drop grows and falls'),W-8,150,CHALK,{right:true});
  label(c,P('氣孔：走氣體，這時蒸散弱','Stoma: little vapour now'),226,H-42,'#bdf08a',{to:[ST,204]});
});}

// ── 整個分頁 ────────────────────────────────────────────────────────────────
const ZOOM={scales,insect,bark,cuticle,guttation};
window.ExcArt=window.ExcArt||{};
window.ExcArt.surfaces=function(c,s,t){
  const q=SURFACES.find(o=>o.id===s.surface)||SURFACES[0],z=smooth(Math.max(0,t-s.start)/.8);
  panel(c,20,20,500,270);const f=place(c,q.file,30,30,480,250,!!q.cover),inner=[30,316,900,254];panel(c,20,306,920,274);
  if(f){const b=f.rect(q.box);c.save();c.strokeStyle=YELLOW;c.lineWidth=3;c.setLineDash([8,5]);c.strokeRect(...b);c.restore();connectors(c,b,b.map((v,i)=>mix(v,inner[i],z)));}
  panel(c,540,20,400,270);text(c,q.name,740,58,26,YELLOW);
  q.points.forEach((p,i)=>{const y=76+i*66;if(i)arrowDown(c,740,y-14,y+1);node(c,p,560,y,360,50,i===1,q.id==='guttation'?CYAN:'#4ade80');});
  c.save();c.beginPath();c.roundRect(...inner,12);c.clip();c.globalAlpha*=z;ZOOM[q.id](c,inner,t);c.restore();
  D.round(c,...inner,12,null,rgba(YELLOW,.8));
};
})();
