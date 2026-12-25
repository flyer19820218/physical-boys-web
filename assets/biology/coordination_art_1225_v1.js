/* 協調與感應四課共用畫圖工具（window.CoordArt），2026-12-25。
 * 畫風：寫實圖庫圖片＋虛線框放大窗＋程式手繪立體構造＋深色膠囊標籤＋流程卡（同呼吸課 respiration_species_1223_v1.js）。
 * 載入順序：coordination_book_1009_v1.js →（coordination_models）→ 本檔 → 該課 <課>_1225_v1.js。
 * 只加函式、不改既有函式的行為（四課共用）。座標一律是畫布邏輯座標 960×600；全部是純函式，不開 requestAnimationFrame。
 * 用法：const A=window.CoordArt;  文字參數 p 可給 [中文,英文] 或字串。
 *
 * ── 圖片與靜態層 ──
 * A.img(path)                      取圖（'brain_reflex_ai_1018/x.png' 以 assets/biology/ 為根；'assets/...' 為全路徑）。載好會自動重畫。
 * A.ready(path)                    圖是否已載入。
 * A.still(c,key,[x,y,w,h],paint,imgs)  靜態層：paint(k) 用畫布座標畫在 [x,y,w,h] 內，結果以 2 倍解析度快取後貼上。
 *                                  imgs 是 paint 用到的圖片路徑；圖還沒載好前不快取。key 要全課唯一；內容會變就換 key。
 * A.stillAt(c,key,[x,y,w,h],px,py,k,paint,imgs)  同上，但 paint 以 (0,0) 為原點，貼到 (px,py) 並縮放 k 倍（小圖重複使用）。
 * A.pic(c,path,[x,y,w,h],{crop:[px,py,pw,ph],fit:'contain'|'cover',alpha,flip})
 *                                  貼圖；回傳 F：F.pt(px,py) 把「原圖像素」換成畫布座標、F.rect([px,py,pw,ph])、F.k 倍率。沒載好也回傳 F。
 * A.frame([圖寬,圖高],dest,opt)      只算 F 不畫圖（動態層要對位時用）。
 *
 * ── 版面 ──
 * A.panel(c,x,y,w,h)               深綠圓角面板。
 * A.win(c,[x,y,w,h],fn,{color,r})  放大窗：圓角裁切後呼叫 fn()，再描黃框（color:null 不描）。
 * A.dashed(c,[x,y,w,h],color,w)    虛線選取框；A.link(c,小框,大框,alpha) 小框連到放大窗的兩條虛線。
 * A.tissue(c,[x,y,w,h],[上色,中色,下色],seed)  放大窗的組織底色（漸層＋柔光斑）。
 *
 * ── 文字 ──
 * A.text(c,p,x,y,size,color,align) A.wrap(c,p,x,y,w,size,color) A.measure(c,p,size)
 * A.tag(c,p,x,y,color,{to:[x,y],right,center,size})  深色膠囊標籤（高 36，y 是上緣）；to＝引線終點圓點。回傳 [x,y,w,h]。
 * A.card(c,p,x,y,w,h,active,color) 流程卡（亮色＝目前步驟，字太長自動換行）。
 * A.flow(c,names,[[x,w],...],y,h,active,colors)      橫向流程卡＋箭頭。
 * A.arrow(c,x1,y1,x2,y2,color,w)
 *
 * ── 立體畫法 ──
 * A.ramp(暗,中,亮,階數)            色階。 A.curve(點,step) 平滑曲線（等距點）；A.at(path,u) 取 0～1 位置；A.normal(path,i)。
 * A.tube(c,path,w0,w1,ramp,{edge,shadow})  一條圓管（w0→w1 漸細）。
 * A.mass(c,tubes,blobs,ramp,{edge,shadow}) 多條管子＋團塊一起上色，接頭會融合。tubes=[{path,w0,w1,pow}]、blobs=[[點,...],...]。
 * A.blob(x,y,rx,ry,rand,{n,j,lobes,depth}) 產生團塊點；A.closed(pts) 轉 Path2D。
 * A.cell(c,pts,{light,mid,dark,edge,rim,wall,shadow,gloss,inside})  立體細胞；A.nucleus(c,x,y,r,color)；A.mito(c,x,y,r,rot) 粒線體。
 * A.sheetCell(xa,xb,top,bot,gap,rand) 上下邊沿函式曲線的一格表皮細胞；A.speckle(c,x,y,w,h,n,colors,rand,r)。
 * A.sphere(c,x,y,r,color)          小球（分子、激素）；A.drop(c,x,y,r) 水滴；A.glow(c,x,y,r,color,a) 光暈。
 * A.heat(c,x,y,w,n,t,color,dir)    熱（氣味）波紋。
 *
 * ── 神經 ──
 * A.PAL                            神經元色階：blue 一般、sense 感覺（紫）、motor 運動（橘）、gold 強調、nerve 神經（黃）、lit 發亮。
 * A.neuron({x,y,r,dend:[角度],len,w,depth,seed,axon:[點],axonW,terms,termLen,spread})
 *                                  算出神經元模型 M（同一參數永遠同形）：M.axon 路徑、M.tips 樹突尖→細胞本體路徑、M.terms 末梢路徑、M.fibre(末梢編號) 整條訊息路徑。
 * A.drawNeuron(c,M,{pal,fibrePal,nucleus})  畫神經元（請包在 A.still 內）。fibrePal＝突起另用一色。
 * A.somaCut(c,x,y,r,dend,seed,pal) 細胞本體剖面大圖（細胞質、粒線體、內質網、細胞核）。回傳 {nucleus:[x,y,r]}。
 * A.pulse(c,path,u,r,color)        沿路徑前進的神經訊息光點（u 超出 0～1 不畫）。訊息，不是物質。
 * A.brain(c,x,y,w,active,t)        腦的正中剖面圖（圖庫），active 時發亮。x,y 是中心。
 * ── 血液（第三課內分泌加入）──
 * A.derive(name,path,fn)           把圖庫圖片處理成另一張（不改原檔）：fn(像素陣列,寬,高)；之後 A.pic／A.still 直接用 name。可重複呼叫，只做一次。
 * A.redVeins(data)                 給 derive 用：藍色靜脈改暗紅。 A.softEdge(data,w,h) 去背圖的鋸齒白邊修成柔邊。
 * A.redCell(c,x,y,r,rot,ox)        紅血球（雙凹圓盤，r 是長半徑；ox 0～1＝含氧少→多，永遠是紅色）。
 * A.vessel(c,key,[x0,x1,y,r],{gaps:[x],inside:fn})  微血管縱切：管腔→inside()（裁切在管內）→上下兩排內皮細胞；gaps 是下壁開口、gapsTop 上壁開口。
 * A.star(c,x,y,r,rot,color)        立體星形（激素辨識符號）；A.sugar(c,x,y,r) 葡萄糖六角形。
 * A.organCell(c,x,y,a,b,{light,mid,dark,edge,rim},{seed,box,nuc:[u,v,k],mitos,er,inside})  有胞器的立體細胞（靜態層用；box＝肝細胞那種方塊形）。
 */
(()=>{'use strict';
const L=window.LivingBook,D=L.D,TAU=Math.PI*2;
const C={ink:'#0b1a15',bg:'#11261f',panel:'#1c3d34',edge:'#47675d',white:'#f2ecd9',yellow:'#fde047',cyan:'#55e9ff',green:'#4ade80',orange:'#fb923c',pink:'#f472b6',muted:'#b9cbbd',sense:'#b3bffd',motor:'#fdba74',deep:'#0b1a15'};
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,smooth=u=>{u=clamp(u);return u*u*(3-2*u);};
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];};
const rgba=(h,a)=>`rgba(${hex(h).join(',')},${a})`;
const tint=(a,b,u)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(mix(v,q[i],clamp(u))).toString(16).padStart(2,'0')).join('');};
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let r=Math.imul(seed^seed>>>15,1|seed);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
const fade=(c,a,fn)=>{if(a<=0)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore();};

// ── pictures and still layers ──────────────────────────────────────────────
const pics={},store={};
function img(path){
  if(!pics[path]){const im=new Image();pics[path]=im;im.onload=()=>{im.ok=true;L.draw();};im.onerror=()=>{im.bad=true;L.draw();};im.src=path.startsWith('assets/')?path:'assets/biology/'+path;}
  return pics[path];
}
const ready=path=>!!img(path).ok;
function canvasOf(w,h,k,paint){const e=document.createElement('canvas');e.width=Math.ceil(w*k);e.height=Math.ceil(h*k);const c=e.getContext('2d');c.scale(k,k);c.lineCap=c.lineJoin='round';c.imageSmoothingQuality='high';paint(c);return e;}
function still(c,key,[x,y,w,h],paint,imgs=[]){
  if(!store[key]){const im=canvasOf(w,h,2,k=>{k.translate(-x,-y);paint(k);});if(!imgs.map(ready).every(Boolean)){if(!imgs.every(p=>img(p).ok||img(p).bad)){c.drawImage(im,x,y,w,h);return;}}store[key]=im;}
  c.drawImage(store[key],x,y,w,h);
}
// Same cache, but the picture has its own origin: paint in [x,y,w,h] around 0,0, then place it at (px,py) with scale k.
function stillAt(c,key,box,px,py,k,paint,imgs){c.save();c.translate(px,py);c.scale(k,k);still(c,key,box,paint,imgs);c.restore();}
const sprite=(key,w,h,k,paint)=>store['sp-'+key]||(store['sp-'+key]=canvasOf(w,h,k,paint));
function frame([iw,ih],[x,y,w,h],o={}){
  const [sx,sy,sw,sh]=o.crop||[0,0,iw,ih],k=o.fit==='cover'?Math.max(w/sw,h/sh):Math.min(w/sw,h/sh),ox=x+(w-sw*k)/2-sx*k,oy=y+(h-sh*k)/2-sy*k,f=o.flip,mid=x+w/2;
  const X=px=>f?2*mid-(ox+px*k):ox+px*k;
  return{k,ox,oy,crop:[sx,sy,sw,sh],mid,flip:f,pt:(px,py)=>[X(px),oy+py*k],rect:([a,b,cw,ch])=>[f?X(a+cw):X(a),oy+b*k,cw*k,ch*k]};
}
function pic(c,path,dest,o={}){
  const im=img(path),F=frame(im.ok?[im.width,im.height]:o.crop?[o.crop[0]+o.crop[2],o.crop[1]+o.crop[3]]:[dest[2],dest[3]],dest,o);
  if(im.ok){const [sx,sy,sw,sh]=F.crop;c.save();c.globalAlpha*=o.alpha??1;c.imageSmoothingQuality='high';
    if(o.fit==='cover'){c.beginPath();c.rect(...dest);c.clip();}
    if(F.flip){c.translate(2*F.mid,0);c.scale(-1,1);}
    c.drawImage(im,sx,sy,sw,sh,F.ox+sx*F.k,F.oy+sy*F.k,sw*F.k,sh*F.k);c.restore();}
  return F;
}

// ── geometry ───────────────────────────────────────────────────────────────
function closed(pts){const p=new Path2D(),n=pts.length;p.moveTo(...pts[0]);for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}p.closePath();return p;}
function blob(x,y,rx,ry,rand,{n=10,j=.1,lobes=0,depth=0}={}){const ph=rand()*TAU,out=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=1+(rand()-.5)*2*j+(lobes?Math.cos(a*lobes+ph)*depth:0);out.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]);}return out;}
function even(raw,step=3){const out=[raw[0]];let left=step;for(let i=1;i<raw.length;i++){let a=raw[i-1];const b=raw[i];let d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d>=left){const u=left/d;a=[mix(a[0],b[0],u),mix(a[1],b[1],u)];out.push(a);d-=left;left=step;}left-=d;}const z=raw[raw.length-1],y=out[out.length-1];if(out.length>2&&Math.hypot(z[0]-y[0],z[1]-y[1])<step*.4)out.pop();out.push(z);return out;}
function curve(pts,step=3){const raw=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<16;k++){const u=k/16,u2=u*u,u3=u2*u;raw.push([0,1].map(m=>.5*(2*b[m]+(d[m]-a[m])*u+(2*a[m]-5*b[m]+4*d[m]-e[m])*u2+(3*b[m]-a[m]-3*d[m]+e[m])*u3)));}}raw.push(pts[pts.length-1]);return even(raw,step);}
function at(path,u){const f=clamp(u)*(path.length-1),i=Math.min(path.length-2,Math.floor(f)),k=f-i;return[mix(path[i][0],path[i+1][0],k),mix(path[i][1],path[i+1][1],k)];}
function normal(path,i){const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/l,(b[0]-a[0])/l];}
const widthAt=(q,u)=>q.w1+(q.w0-q.w1)*Math.pow(1-u,q.pow||1);
function ribbon(q,k,dx=0,dy=0,extra=0){const p=new Path2D(),A=[],B=[],n=q.path.length;q.path.forEach((s,i)=>{const w=widthAt(q,i/(n-1))*.5,v=normal(q.path,i),ox=s[0]+dx*w,oy=s[1]+dy*w,r=w*k+extra;A.push([ox+v[0]*r,oy+v[1]*r]);B.push([ox-v[0]*r,oy-v[1]*r]);});p.moveTo(...A[0]);A.forEach(s=>p.lineTo(...s));B.reverse().forEach(s=>p.lineTo(...s));p.closePath();
  const e=q.path[n-1],w=q.w1*.5,r=w*k+extra;p.moveTo(e[0]+dx*w+r,e[1]+dy*w);p.arc(e[0]+dx*w,e[1]+dy*w,r,0,TAU,true);
  if(q.cap){const s=q.path[0],v=q.w0*.5,t=v*k+extra;p.moveTo(s[0]+dx*v+t,s[1]+dy*v);p.arc(s[0]+dx*v,s[1]+dy*v,t,0,TAU,true);}return p;}
function shrink(pts,k,dx=0,dy=0,extra=0){const n=pts.length,x=pts.reduce((a,p)=>a+p[0],0)/n,y=pts.reduce((a,p)=>a+p[1],0)/n,r=pts.reduce((a,p)=>a+Math.hypot(p[0]-x,p[1]-y),0)/n,s=k+extra/r;return closed(pts.map(p=>[x+(p[0]-x)*s+dx*r,y+(p[1]-y)*s+dy*r]));}
const ramp=(a,b,d,n=9)=>Array.from({length:n},(_,i)=>{const u=i/(n-1);return u<.55?tint(a,b,u/.55):tint(b,d,(u-.55)/.45);});
function mass(c,tubes,blobs,cols,o={}){
  const each=(k,dx,dy,ex)=>{for(const q of tubes)c.fill(ribbon(q,k,dx,dy,ex));for(const b of blobs)c.fill(shrink(b,k,dx,dy,ex));};
  if(o.shadow){c.save();c.shadowColor=o.shadow;c.shadowBlur=20;c.shadowOffsetY=10;c.fillStyle=cols[0];each(1,0,0,0);c.restore();}
  if(o.edge){c.fillStyle=o.edge;each(1,0,0,o.edgeW||1.3);}
  cols.forEach((col,i)=>{const f=i/(cols.length-1||1);c.fillStyle=col;each(1-f*.84,-.2*f,-.32*f,0);});
}
const tube=(c,path,w0,w1,cols,o={})=>mass(c,[{path,w0,w1,cap:o.cap}],[],cols,o);

// ── cells ──────────────────────────────────────────────────────────────────
function cell(c,pts,o){
  const path=closed(pts),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),x=(x0+x1)/2,y=(y0+y1)/2,r=Math.max(x1-x0,y1-y0)/2;
  if(o.shadow){c.save();c.shadowColor=o.shadow;c.shadowBlur=14;c.shadowOffsetY=6;c.fillStyle=o.dark;c.fill(path);c.restore();}
  const g=c.createRadialGradient(x-r*.3,y-(y1-y0)*.28,r*.08,x,y,r*1.12);g.addColorStop(0,o.light);g.addColorStop(.5,o.mid);g.addColorStop(1,o.dark);c.fillStyle=g;c.fill(path);
  c.save();c.clip(path);for(const k of [1,.62,.34]){c.strokeStyle=rgba(o.dark,.26);c.lineWidth=Math.min(r,18)*k*1.3;c.stroke(path);}if(o.inside)o.inside(c,x,y,x1-x0,y1-y0);c.restore();
  const w=o.wall||2;c.strokeStyle=o.edge;c.lineWidth=w+1.6;c.stroke(path);c.strokeStyle=o.rim;c.lineWidth=w*.62;c.stroke(path);
  if(o.gloss!==0){c.save();c.clip(path);c.fillStyle=`rgba(255,252,235,${o.gloss||.2})`;c.beginPath();c.ellipse(x-(x1-x0)*.17,y0+(y1-y0)*.2,(x1-x0)*.2,(y1-y0)*.075,-.12,0,TAU);c.fill();c.restore();}
  return path;
}
function nucleus(c,x,y,r,col='#8b6bb0',rot=.3){const g=c.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r*1.1);g.addColorStop(0,tint(col,'#fff4e6',.55));g.addColorStop(.6,col);g.addColorStop(1,tint(col,'#1c1230',.45));c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.86,rot,0,TAU);c.fill();c.strokeStyle=tint(col,'#1c1230',.45);c.lineWidth=Math.max(.9,r*.05);c.stroke();
  const n=[x+r*.2,y+r*.1],g2=c.createRadialGradient(n[0]-r*.1,n[1]-r*.1,0,n[0],n[1],r*.3);g2.addColorStop(0,tint(col,'#1c1230',.35));g2.addColorStop(1,tint(col,'#1c1230',.75));c.fillStyle=g2;c.beginPath();c.arc(n[0],n[1],r*.27,0,TAU);c.fill();}
function mito(c,x,y,r,rot=0){c.save();c.translate(x,y);c.rotate(rot);const g=c.createLinearGradient(0,-r*.5,0,r*.5);g.addColorStop(0,'#f0a070');g.addColorStop(1,'#a04a28');c.fillStyle=g;c.strokeStyle='#6f2f18';c.lineWidth=Math.max(.8,r*.1);c.beginPath();c.ellipse(0,0,r,r*.48,0,0,TAU);c.fill();c.stroke();c.strokeStyle='#ffd2ac';c.lineWidth=Math.max(.7,r*.09);c.beginPath();for(let i=0;i<=6;i++)c[i?'lineTo':'moveTo'](mix(-r*.68,r*.68,i/6),(i%2?-1:1)*r*.22);c.stroke();c.restore();}
function speckle(c,x,y,w,h,n,cols,rand,r=1){for(let i=0;i<n;i++){c.fillStyle=cols[Math.floor(rand()*cols.length)];c.beginPath();c.arc(x+rand()*w,y+rand()*h,r*(.4+rand()),0,TAU);c.fill();}}
function sheetCell(xa,xb,top,bot,gap,rand){const w=xb-xa,j=()=>(rand()-.5)*Math.min(2.4,w*.06),a=xa+gap,b=xb-gap,h=bot((a+b)/2)-top((a+b)/2),k=Math.min(w*.16,h*.3);
  return[[a+k,top(a)+gap+j()*.4],[(a+b)/2,top((a+b)/2)+gap-.5+j()*.5],[b-k,top(b)+gap+j()*.4],[b,top(b)+gap+k],[b+j()*.4,(top(b)+bot(b))/2],[b,bot(b)-gap-k],[b-k,bot(b)-gap+j()*.4],[(a+b)/2,bot((a+b)/2)-gap+.5],[a+k,bot(a)-gap+j()*.4],[a,bot(a)-gap-k],[a+j()*.4,(top(a)+bot(a))/2],[a,top(a)+gap+k]];}
function sphere(c,x,y,r,col){const im=sprite('ball-'+col,40,40,3,k=>{k.shadowColor='rgba(6,16,14,.6)';k.shadowBlur=6;const g=k.createRadialGradient(15,14,1,20,20,15);g.addColorStop(0,'#fffaf0');g.addColorStop(.35,tint(col,'#ffffff',.18));g.addColorStop(1,tint(col,'#14100c',.4));k.fillStyle=g;k.beginPath();k.arc(20,20,15,0,TAU);k.fill();});const s=r/15*20;c.drawImage(im,x-s,y-s,2*s,2*s);}
function glow(c,x,y,r,col=C.cyan,a=.55){if(a<=0)return;const im=sprite('glow-'+col,64,64,2,k=>{const g=k.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,rgba(col,1));g.addColorStop(.4,rgba(col,.45));g.addColorStop(1,rgba(col,0));k.fillStyle=g;k.fillRect(0,0,64,64);});fade(c,a,()=>c.drawImage(im,x-r,y-r,r*2,r*2));}
function drop(c,x,y,r){const im=sprite('drop',40,56,3,k=>{const p=new Path2D();p.moveTo(20,3);p.bezierCurveTo(30,20,36,28,36,37);p.arc(20,37,16,0,Math.PI);p.bezierCurveTo(4,28,10,20,20,3);const g=k.createRadialGradient(14,32,1,20,36,20);g.addColorStop(0,'#ffffff');g.addColorStop(.35,'#a5e4fb');g.addColorStop(1,'#2f8fc4');k.fillStyle=g;k.fill(p);k.strokeStyle='#1c5f88';k.lineWidth=1.6;k.stroke(p);k.fillStyle='rgba(255,255,255,.85)';k.beginPath();k.ellipse(13,33,3,6,.35,0,TAU);k.fill();});const s=r/16;c.drawImage(im,x-20*s,y-37*s,40*s,56*s);}
function heat(c,x,y,w,n,t,col=C.orange,dir=1){c.save();c.lineCap='round';for(let i=0;i<n;i++){const u=mod(t*.35+i/n),yy=y+dir*u*46;c.strokeStyle=rgba(col,.85*smooth(u/.2)*smooth((1-u)/.3));c.lineWidth=4;c.beginPath();for(let k=0;k<=14;k++){const px=x-w/2+w*k/14,py=yy+Math.sin(k*.95+t*3)*3.4;k?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();}c.restore();}

// ── type and layout ────────────────────────────────────────────────────────
const FONT=s=>`700 ${s}px "Noto Sans TC", "JetBrains Mono", sans-serif`;
function text(c,p,x,y,size=22,color=C.white,align='left'){c.save();c.font=FONT(size);c.fillStyle=color;c.textAlign=align;c.fillText(D.tr(p),x,y);c.restore();}
const wrap=(c,p,x,y,w,size=22,color=C.white)=>D.wrap(c,p,x,y,w,{size,color,line:size*1.38});
function measure(c,p,size=22){c.save();c.font=FONT(size);const w=c.measureText(D.tr(p)).width;c.restore();return w;}
function splitLines(c,str,maxW,size=22){c.save();c.font=FONT(size);const en=/[A-Za-z]/.test(str),tk=en?(str.match(/[A-Za-z0-9]+(?:['’–-][A-Za-z0-9]+)*|\s+|[^A-Za-z0-9\s]/g)||[]):Array.from(str),rows=[];let row='';for(const k of tk){if(c.measureText(row+k).width>maxW&&row.trim()){rows.push(row.trimEnd());row=k.trimStart();}else row+=k;}if(row.trim())rows.push(row.trimEnd());c.restore();return rows;}
function panel(c,x,y,w,h,fill){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,fill||'#20443a');g.addColorStop(1,fill||'#18352c');c.beginPath();c.roundRect(x,y,w,h,16);c.fillStyle=g;c.fill();c.strokeStyle=C.edge;c.lineWidth=2;c.stroke();}
function win(c,[x,y,w,h],fn,o={}){const r=o.r??14;c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();fn(c);c.restore();if(o.color!==null){c.save();c.strokeStyle=C.ink;c.lineWidth=5;c.beginPath();c.roundRect(x,y,w,h,r);c.stroke();c.strokeStyle=o.color||'#e3cf52';c.lineWidth=2.5;c.stroke();c.restore();}}
function dashed(c,r,col=C.yellow,w=3){c.save();c.setLineDash([8,5]);c.strokeStyle=rgba(C.ink,.8);c.lineWidth=w+2.5;c.strokeRect(...r);c.strokeStyle=col;c.lineWidth=w;c.strokeRect(...r);c.restore();}
// From the small box to the window: the two outer tangents, so the lines never cross either box.
function link(c,a,b,alpha=.6){const A=[[a[0],a[1]],[a[0]+a[2],a[1]],[a[0]+a[2],a[1]+a[3]],[a[0],a[1]+a[3]]],B=[[b[0],b[1]],[b[0]+b[2],b[1]],[b[0]+b[2],b[1]+b[3]],[b[0],b[1]+b[3]]];
  const all=A.concat(B);c.save();c.setLineDash([7,6]);c.strokeStyle=rgba(C.yellow,alpha);c.lineWidth=2;
  for(let i=0;i<4;i++){const p=A[i],q=B[i],s=all.filter(r=>r!==p&&r!==q).map(r=>Math.sign(((q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0])))).filter(Boolean);if(s.every(v=>v===s[0])){c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke();}}c.restore();}
function tissue(c,[x,y,w,h],[a,b,d],seed=1){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(.5,b);g.addColorStop(1,d);c.fillStyle=g;c.fillRect(x,y,w,h);const rand=rng(seed);for(let i=0;i<34;i++){const px=x+rand()*w,py=y+rand()*h,r=18+rand()*46,q=c.createRadialGradient(px,py,0,px,py,r);q.addColorStop(0,rgba(tint(b,'#ffe9c9',.4),.16));q.addColorStop(1,rgba(tint(b,'#ffe9c9',.4),0));c.fillStyle=q;c.fillRect(px-r,py-r,r*2,r*2);}}
function tag(c,p,x,y,col=C.white,o={}){
  c.save();const size=o.size||22;c.font=FONT(size);const str=D.tr(p),w=c.measureText(str).width+26,h=size+14;if(o.right)x-=w;if(o.center)x-=w/2;x=Math.max(6,Math.min(954-w,x));
  if(o.to){const sx=Math.max(x+18,Math.min(x+w-18,o.to[0])),sy=y+h/2;c.lineCap='round';for(const [k,lw] of [[C.ink,5],[col,2.5]]){c.strokeStyle=k;c.lineWidth=lw;c.beginPath();c.moveTo(sx,sy);c.lineTo(...o.to);c.stroke();}c.fillStyle=col;c.strokeStyle=C.ink;c.lineWidth=1.5;c.beginPath();c.arc(o.to[0],o.to[1],5.5,0,TAU);c.fill();c.stroke();}
  c.beginPath();c.roundRect(x,y,w,h,h/2);c.fillStyle='rgba(11,26,21,.92)';c.fill();c.strokeStyle=rgba(col,.8);c.lineWidth=2;c.stroke();c.fillStyle=col;c.textAlign='left';c.fillText(str,x+13,y+h/2+size*.36);c.restore();return[x,y,w,h];
}
function card(c,p,x,y,w,h,active,col=C.cyan){
  c.save();c.beginPath();c.roundRect(x,y,w,h,14);if(active){c.shadowColor=rgba(col,.55);c.shadowBlur=18;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,tint(col,'#ffffff',.25));g.addColorStop(1,col);c.fillStyle=g;}else c.fillStyle='#20403a';c.fill();c.shadowBlur=0;c.strokeStyle=active?C.white:C.edge;c.lineWidth=2;c.stroke();c.restore();
  const rows=splitLines(c,D.tr(p),w-12,22),lh=27,y0=y+h/2-(rows.length-1)*lh/2+8;rows.forEach((r,i)=>text(c,r,x+w/2,y0+i*lh,22,active?C.deep:C.white,'center'));
}
function arrow(c,x1,y1,x2,y2,col,w=3.5){const a=Math.atan2(y2-y1,x2-x1),d=Math.hypot(x2-x1,y2-y1),hl=Math.min(12+w,Math.max(8,d*.5)),hw=hl*.62;c.save();c.lineCap='round';c.strokeStyle=c.fillStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2-hl*.7*Math.cos(a),y2-hl*.7*Math.sin(a));c.stroke();c.beginPath();c.moveTo(x2,y2);c.lineTo(x2-hl*Math.cos(a)+hw*Math.sin(a),y2-hl*Math.sin(a)-hw*Math.cos(a));c.lineTo(x2-hl*Math.cos(a)-hw*Math.sin(a),y2-hl*Math.sin(a)+hw*Math.cos(a));c.closePath();c.fill();c.restore();}
function flow(c,names,boxes,y,h,active,cols=[]){names.forEach((p,i)=>{const [x,w]=boxes[i];card(c,p,x,y,w,h,i===active,cols[i]||C.cyan);if(i){const q=boxes[i-1];arrow(c,q[0]+q[1]+3,y+h/2,x-3,y+h/2,C.cyan,4);}});}

// ── neurons ────────────────────────────────────────────────────────────────
const PAL={blue:ramp('#28486f','#86b2e2','#f2f9ff',10),sense:ramp('#37397f','#98a6f5','#f3f3ff',10),motor:ramp('#7c3a12','#f3a45c','#fff2df',10),gold:ramp('#7d5c14','#f3cc4e','#fffce4',10),nerve:ramp('#7a5a1a','#ecc257','#fff8d8',10),lit:ramp('#176a7d','#5fe6fa','#f4ffff',10)};
const EDGE={blue:'#142842',sense:'#1c1d4a',motor:'#451d07',gold:'#40300a',nerve:'#40300a',lit:'#0a3540'};
function neuron(o){
  const rand=rng(o.seed||1),r=o.r,tubes=[],tips=[],depth=o.depth??2,x=o.x,y=o.y;
  const grow=(p,a,len,w,d,trail)=>{const n=4,pts=[p];let q=p,b=a;for(let i=0;i<n;i++){b+=(rand()-.5)*.38;q=[q[0]+Math.cos(b)*len/n,q[1]+Math.sin(b)*len/n];pts.push(q);}
    const path=curve(pts,2),end=w*(d<depth?.62:.3);tubes.push({path,w0:w*(d?1:1.9),w1:end,pow:d?1:2.4,kind:'dend'});const whole=trail.concat(path);
    if(d<depth){const s=rand()<.5?1:-1;grow(q,b+s*(.32+rand()*.22),len*(.6+rand()*.16),end,d+1,whole);grow(q,b-s*(.4+rand()*.25),len*(.5+rand()*.18),end*.9,d+1,whole);
      if(d===0&&depth>1){const m=path[Math.floor(path.length*.55)];grow(m,a+s*(.75+rand()*.2),len*.42,w*.5,depth,trail.concat(path.slice(0,Math.floor(path.length*.55))));}}
    else tips.push(whole.slice().reverse());};
  for(const a of o.dend)grow([x+Math.cos(a)*r*.74,y+Math.sin(a)*r*.74],a,o.len,o.w,0,[[x,y]]);
  const ax=o.axon&&curve(o.axon,3),dirs=o.dend.slice();if(ax)dirs.push(Math.atan2(ax[Math.min(12,ax.length-1)][1]-y,ax[Math.min(12,ax.length-1)][0]-x));
  const soma=[];for(let i=0;i<44;i++){const a=i/44*TAU;let k=.84;for(const d of dirs){const v=Math.abs(Math.atan2(Math.sin(a-d),Math.cos(a-d)));k+=.24*Math.exp(-v*v/.05);}soma.push([x+Math.cos(a)*r*Math.min(1.12,k),y+Math.sin(a)*r*Math.min(1.12,k)]);}
  const terms=[],knobs=[];
  if(ax){tubes.push({path:ax,w0:(o.axonW||o.w)*1.9,w1:(o.axonW||o.w)*.86,pow:14,kind:'axon'});const e=ax[ax.length-1],q=ax[ax.length-6],dir=Math.atan2(e[1]-q[1],e[0]-q[0]),n=o.terms??5,L0=o.termLen||60,sp=o.spread||.7;
    for(let i=0;i<n;i++){const d=n>1?mix(-sp,sp,i/(n-1)):0,l=L0*(1-.12*Math.abs(d)),pt=(u,k)=>[e[0]+Math.cos(dir+d*k)*l*u,e[1]+Math.sin(dir+d*k)*l*u],path=curve([e,pt(.35,.45),pt(.7,.85),pt(1,1)],2),w=(o.axonW||o.w)*.52;tubes.push({path,w0:w*1.3,w1:w*.8,kind:'axon'});terms.push(path);const t=path[path.length-1],k=w*1.05;knobs.push(blob(t[0]+Math.cos(dir+d)*k*.6,t[1]+Math.sin(dir+d)*k*.6,k*1.1,k,rand,{n:8,j:.05}));}}
  return{...o,soma,tubes,axon:ax,terms,knobs,tips,fibre:(i=0)=>(ax||[]).concat(terms[i]||[])};
}
function drawNeuron(c,M,o={}){
  const pal=o.pal||'blue',fp=o.fibrePal||pal,sh=o.shadow===undefined?'rgba(4,12,16,.75)':o.shadow;
  if(fp===pal)mass(c,M.tubes,[M.soma,...M.knobs],PAL[pal],{edge:EDGE[pal],shadow:sh});
  else{mass(c,M.tubes,M.knobs,PAL[fp],{edge:EDGE[fp],shadow:sh});mass(c,[],[M.soma],PAL[pal],{edge:EDGE[pal]});}
  if(o.nucleus!==false){const rand=rng(9),r=M.r;c.save();c.clip(closed(M.soma));const P2=PAL[pal],g=c.createRadialGradient(M.x-r*.28,M.y-r*.32,r*.05,M.x,M.y,r);g.addColorStop(0,P2[P2.length-2]);g.addColorStop(.42,P2[5]);g.addColorStop(.8,rgba(P2[3],.75));g.addColorStop(1,rgba(P2[2],0));c.fillStyle=g;c.fillRect(M.x-r*1.2,M.y-r*1.2,r*2.4,r*2.4);speckle(c,M.x-r*.8,M.y-r*.7,r*1.6,r*1.4,Math.round(r*1.3),[rgba(EDGE[pal],.2),'rgba(255,255,255,.35)'],rand,Math.max(.6,r*.022));c.restore();nucleus(c,M.x+r*.04,M.y+r*.1,r*.36,'#8b5fc4');}
}
function somaCut(c,x,y,r,dend,seed=3,pal='blue'){
  const M=neuron({x,y,r,dend,len:r*1.5,w:r*.24,depth:1,seed}),rand=rng(seed+40);
  mass(c,M.tubes,[M.soma],PAL[pal],{edge:EDGE[pal],shadow:'rgba(4,12,16,.8)'});
  // the front of the cell is cut away: cytoplasm lies inside a membrane of visible thickness
  const cut=shrink(M.soma,.88);const g=c.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r*1.05);g.addColorStop(0,'#fbf1d4');g.addColorStop(.6,'#cfdbe0');g.addColorStop(1,'#6f93b8');c.fillStyle=g;c.fill(cut);
  c.save();c.clip(cut);for(const k of [.34,.2,.1]){c.strokeStyle='rgba(28,52,88,.2)';c.lineWidth=r*k;c.stroke(cut);}
  speckle(c,x-r,y-r,2*r,2*r,420,['rgba(255,255,255,.55)','rgba(70,96,140,.28)','rgba(150,110,170,.28)'],rand,r*.013);
  const nx=x+r*.03,ny=y+r*.05,nr=r*.36;
  for(let i=0;i<4;i++){c.lineCap='round';const rr=nr*(1.28+i*.2);for(const [col,w] of [['rgba(58,70,130,.75)',r*.052],['#aebbe8',r*.026]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let k=0;k<=26;k++){const a=2.1+i*.12+k/26*(2.3-i*.25),q=rr+Math.sin(k*1.1+i)*r*.012;c[k?'lineTo':'moveTo'](nx+Math.cos(a)*q,ny+Math.sin(a)*q*.92);}c.stroke();}}
  [[.62,-.34,.5],[.68,.1,-.6],[.5,.48,.4],[.1,.66,0],[-.36,.6,.5],[.24,-.62,-.2],[-.3,-.6,.4]].forEach(([dx,dy,a])=>mito(c,x+dx*r,y+dy*r,r*.12,a));
  c.restore();c.strokeStyle='rgba(240,248,255,.85)';c.lineWidth=2;c.stroke(cut);nucleus(c,nx,ny,nr,'#8b5fc4');
  return{nucleus:[nx,ny,nr]};
}
function pulse(c,path,u,r=8,col=C.cyan){if(u<0||u>1)return;const n=path.length;for(let i=7;i>0;i--){const v=u-i*(9/ (n*3||1));if(v>0){const p=at(path,v);glow(c,...p,r*(1.5-i*.1),col,.34-i*.035);}}const p=at(path,u);glow(c,...p,r*3,col,.75);sphere(c,...p,r*.8,'#b9f6ff');}
function brain(c,x,y,w,active,t=0){if(active)glow(c,x,y,w*.85,C.cyan,.7+.15*Math.sin(t*6));pic(c,'brain_reflex_ai_1018/brain_sagittal.png',[x-w/2,y-w*.4,w,w*.8],{crop:[95,15,820,720]});if(active)glow(c,x,y-w*.06,w*.42,C.cyan,.4+.15*Math.sin(t*6));}

// ── blood, hormones and picture clean-up (added for the endocrine lesson) ──
function derive(name,path,fn){
  if(pics[name])return name;const e=document.createElement('canvas'),im=new Image();pics[name]=e;
  im.onload=()=>{e.width=im.width;e.height=im.height;const g=e.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);try{const d=g.getImageData(0,0,e.width,e.height);fn(d.data,e.width,e.height);g.putImageData(d,0,0);}catch(err){/* opened from a file: keep the picture as it is */}e.ok=true;L.draw();};
  im.onerror=()=>{e.bad=true;L.draw();};im.src=path.startsWith('assets/')?path:'assets/biology/'+path;return name;
}
function redVeins(d){for(let i=0;i<d.length;i+=4){const r=d[i],g=d[i+1],b=d[i+2],u=clamp((b-r+26)/26)*clamp((b-g-6)/16);if(u<=0)continue;const l=clamp((r*.3+g*.5+b*.2-30)/190);d[i]=mix(r,mix(74,214,l),u);d[i+1]=mix(g,mix(12,128,l),u);d[i+2]=mix(b,mix(24,134,l),u);}}
function softEdge(d,w,h){const n=w*h;let a=new Float32Array(n),b=new Float32Array(n);for(let i=0;i<n;i++)a[i]=d[i*4+3];
  for(let p=0;p<2;p++){for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;b[i]=((x?a[i-1]:0)+a[i]*2+(x<w-1?a[i+1]:0))/4;}for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;a[i]=((y?b[i-w]:0)+b[i]*2+(y<h-1?b[i+w]:0))/4;}}
  for(let i=0;i<n;i++)d[i*4+3]=Math.min(d[i*4+3],255*smooth((a[i]/255-.5)/.42));}
function redCell(c,x,y,r,rot=0,ox=.6){const q=Math.round(clamp(ox)*6),im=sprite('rbc-'+q,60,44,4,k=>{const u=q/6,m=(a,b)=>tint(a,b,u);k.shadowColor='rgba(20,2,6,.6)';k.shadowBlur=8;k.shadowOffsetY=3;
  const o=k.createRadialGradient(20,11,1,30,22,28);o.addColorStop(0,m('#c4686c','#ff9c90'));o.addColorStop(.45,m('#8d2836','#e43a42'));o.addColorStop(1,m('#430c16','#8f1420'));k.fillStyle=o;k.beginPath();k.ellipse(30,22,26,17,0,0,TAU);k.fill();k.shadowColor='transparent';
  k.strokeStyle=m('#b05c64','#ffaea4');k.lineWidth=.9;k.beginPath();k.ellipse(30,22,25.4,16.4,0,Math.PI*.95,Math.PI*1.9);k.stroke();
  const d=k.createRadialGradient(32,26,1,30,22,16);d.addColorStop(0,m('#5f1622','#c22a34'));d.addColorStop(.55,m('#4b0e19','#a01a26'));d.addColorStop(.85,rgba(m('#5a1420','#b3222c'),.6));d.addColorStop(1,rgba(m('#8d2836','#e43a42'),0));k.fillStyle=d;k.beginPath();k.ellipse(30,21.5,16,9,0,0,TAU);k.fill();
  k.strokeStyle='rgba(255,196,184,.35)';k.lineWidth=1.3;k.beginPath();k.ellipse(30,22.5,15,8.4,0,.15*Math.PI,.85*Math.PI);k.stroke();k.fillStyle='rgba(255,240,232,.5)';k.beginPath();k.ellipse(18,12.5,7,2.3,-.45,0,TAU);k.fill();}),s=r/26;
  c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,-30*s,-22*s,60*s,44*s);c.restore();}
function vessel(c,key,[x0,x1,y,r],o={}){
  const W=x1-x0,box=[x0,y-r-18,W,2*r+36];
  still(c,'ves-l'+key,box,k=>{const g=k.createLinearGradient(0,y-r,0,y+r);[[0,'#2b070e'],[.2,'#5b1722'],[.5,'#97303d'],[.8,'#611925'],[1,'#2b070e']].forEach(q=>g.addColorStop(...q));k.fillStyle=g;k.fillRect(x0,y-r,W,2*r);
    const rand=rng(17);for(let i=0;i<26;i++){const px=x0+rand()*W,py=y+(rand()-.5)*1.7*r,q=k.createRadialGradient(px,py,0,px,py,30);q.addColorStop(0,'rgba(255,170,150,.09)');q.addColorStop(1,'rgba(255,170,150,0)');k.fillStyle=q;k.fillRect(px-30,py-30,60,60);}});
  if(o.inside){c.save();c.beginPath();c.rect(x0,y-r,W,2*r);c.clip();o.inside(c);c.restore();}
  still(c,'ves-w'+key,box,k=>{for(const s of [-1,1]){const rand=rng(s+8),gaps=((s<0?o.gapsTop:o.gaps)||[]).slice().sort((a,b)=>a-b),cuts=[x0-30];
    for(const e of [...gaps,x1+30]){const a=cuts[cuts.length-1],n=Math.max(1,Math.round((e-a)/92));for(let i=1;i<=n;i++)cuts.push(mix(a,e,i/n));}
    const sh=k.createLinearGradient(0,y+s*r,0,y+s*(r-16));sh.addColorStop(0,'rgba(18,2,6,.6)');sh.addColorStop(1,'rgba(18,2,6,0)');k.fillStyle=sh;k.fillRect(x0,s<0?y-r:y+r-16,W,16);
    for(let i=0;i<cuts.length-1;i++){const ga=gaps.includes(cuts[i])?11:1.6,gb=gaps.includes(cuts[i+1])?11:1.6,a=cuts[i]+ga,b=cuts[i+1]-gb,w=b-a,m=a+w*(.38+rand()*.24),yy=y+s*(r+5),Y=v=>yy+s*v;
      cell(k,[[a+2,Y(0)],[a+w*.16,Y(-5)],[m-15,Y(-7)],[m,Y(-11)],[m+15,Y(-7)],[b-w*.16,Y(-5)],[b-2,Y(0)],[b-w*.1,Y(5)],[(a+b)/2,Y(6.5)],[a+w*.1,Y(5)]],{light:'#ffd2c4',mid:'#d98a84',dark:'#8a3c45',edge:'#4d1a22',rim:'#ffd9cd',wall:1.4,gloss:.12});nucleus(k,m,Y(-3),6.2,'#8463b4',0);}}});
}
function star(c,x,y,r,rot=0,col=C.yellow){const im=sprite('star-'+col,56,56,4,k=>{const P=[],T=28;for(let i=0;i<10;i++){const q=i%2?10.5:21,a=i*Math.PI/5-Math.PI/2;P.push([T+Math.cos(a)*q,T+Math.sin(a)*q]);}const p=new Path2D();P.forEach((q,i)=>p[i?'lineTo':'moveTo'](...q));p.closePath();
  k.lineJoin='round';k.save();k.shadowColor='rgba(6,10,8,.75)';k.shadowBlur=9;k.shadowOffsetY=3;k.strokeStyle=C.ink;k.lineWidth=7;k.stroke(p);k.restore();k.strokeStyle=tint(col,'#5a3200',.45);k.lineWidth=4.5;k.stroke(p);k.fillStyle=col;k.fill(p);
  P.forEach((q,i)=>{const n=P[(i+1)%10],a=Math.atan2((q[1]+n[1])/2-T,(q[0]+n[0])/2-T),u=Math.cos(a+Math.PI*.72);k.fillStyle=u>0?`rgba(255,255,255,${.62*u})`:`rgba(120,62,0,${-.5*u})`;k.beginPath();k.moveTo(T,T);k.lineTo(...q);k.lineTo(...n);k.closePath();k.fill();});});
  const s=r/21;c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,-28*s,-28*s,56*s,56*s);c.restore();}
function sugar(c,x,y,r=9){const im=sprite('sugar',48,48,4,k=>{const p=new Path2D();for(let i=0;i<6;i++){const q=i*TAU/6;p[i?'lineTo':'moveTo'](24+Math.cos(q)*18,24+Math.sin(q)*18);}p.closePath();k.save();k.shadowColor='rgba(8,12,10,.8)';k.shadowBlur=8;k.fillStyle='#b07d10';k.fill(p);k.restore();const g=k.createRadialGradient(17,15,1,24,24,21);g.addColorStop(0,'#fffbd2');g.addColorStop(.4,C.yellow);g.addColorStop(1,'#c98f12');k.fillStyle=g;k.fill(p);k.lineJoin='round';k.strokeStyle='#6d4804';k.lineWidth=3;k.stroke(p);k.strokeStyle='#fff3a8';k.lineWidth=1.3;k.stroke(p);}),s=r/18*24;c.drawImage(im,x-s,y-s,2*s,2*s);}
function organCell(c,x,y,a,b,pal,o={}){
  const rand=rng(o.seed||5),pts=o.box?[[-1,-.5],[-.88,-.9],[-.45,-1],[0,-1.02],[.45,-1],[.88,-.9],[1,-.5],[1.02,0],[1,.5],[.88,.9],[.45,1],[0,1.02],[-.45,1],[-.88,.9],[-1,.5],[-1.02,0]].map(([u,v])=>[x+u*a+(rand()-.5)*5,y+v*b+(rand()-.5)*5]):blob(x,y,a,b,rand,{n:14,j:.035});
  const [nu,nv,nk]=o.nuc||[.08,.12,.34],nx=x+nu*a,ny=y+nv*b,nr=nk*Math.min(a,b);
  cell(c,pts,{wall:3,shadow:'rgba(10,4,4,.6)',gloss:.16,...pal,inside:k=>{
    speckle(k,x-a,y-b,2*a,2*b,Math.round(a*b/28),['rgba(255,255,255,.22)',rgba(pal.dark,.35),rgba(pal.edge,.18)],rand,1.5);
    if(o.er!==false)for(let i=0;i<3;i++){const R=nr*(1.3+i*.2);for(const [col,w] of [[rgba(pal.edge,.6),4.4],[tint(pal.light,'#9fb8f0',.45),2]]){k.strokeStyle=col;k.lineWidth=w;k.beginPath();for(let j=0;j<=24;j++){const q=2.2+i*.12+j/24*(2.1-i*.22),z=R+Math.sin(j*1.2+i)*1.3;k[j?'lineTo':'moveTo'](nx+Math.cos(q)*z,ny+Math.sin(q)*z*.9);}k.stroke();}}
    for(const [u,v,q] of o.mitos||[[-.66,.2,.5],[-.5,-.5,-.4],[.62,-.4,.6],[.68,.3,-.5],[-.3,.66,.1],[.34,.72,-.2]])mito(k,x+u*a,y+v*b,Math.min(a,b)*.15,q);
    if(o.inside)o.inside(k);nucleus(k,nx,ny,nr,'#8b5fc4');}});return{pts,nucleus:[nx,ny,nr]};
}

window.CoordArt={C,clamp,mix,mod,smooth,rgba,tint,rng,fade,img,ready,still,stillAt,frame,pic,closed,blob,even,curve,at,normal,ribbon,shrink,ramp,mass,tube,cell,nucleus,mito,speckle,sheetCell,sphere,glow,drop,heat,FONT,text,wrap,measure,splitLines,panel,win,dashed,link,tissue,tag,card,arrow,flow,PAL,EDGE,neuron,drawNeuron,somaCut,pulse,brain,derive,redVeins,softEdge,redCell,vessel,star,sugar,organCell};
})();
