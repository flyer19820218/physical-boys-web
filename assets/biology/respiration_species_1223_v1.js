/* Respiration tab 5 · five gas-exchange close-ups (gills, tracheae, moist skin, stoma, lenticel), 2026-12-23.
 * window.RespSpeciesZoom = {fish, insect, skin, stoma, lenticel}; each is draw(c, R, t), a pure function of t.
 * All art is drawn here as teaching models, not to scale. Still layers are cached at 2x; only gases, blood,
 * water and labels are redrawn each frame. Alpha is always multiplied so the caller's fade-in keeps working.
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
// Fish and amphibian red cells are oval and keep a nucleus. Dark red = little oxygen, bright red = much.
function redCell(c,x,y,ox,s=1,rot=0){
  const q=Math.round(clamp(ox)*10),im=once('rbc-'+q,()=>canvasOf(32,22,4,k=>{const u=q/10,g=k.createRadialGradient(12,7,1,16,11,14);g.addColorStop(0,tint('#b0525a','#ff9c93',u));g.addColorStop(.45,tint('#84222f','#f0444a',u));g.addColorStop(1,tint('#4d101b','#b51f2b',u));
    k.fillStyle=g;k.beginPath();k.ellipse(16,11,13,8,0,0,TAU);k.fill();k.strokeStyle=tint('#a8505a','#ffb3ac',u);k.lineWidth=.9;k.stroke();k.fillStyle=tint('#360b1c','#6e1230',u);k.beginPath();k.ellipse(16,11,4.4,3,0,0,TAU);k.fill();k.fillStyle='rgba(255,235,225,.4)';k.beginPath();k.ellipse(11,7,4,1.5,-.4,0,TAU);k.fill();}));
  c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,-16*s,-11*s,32*s,22*s);c.restore();
}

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
function legend(c,xr,y){c.save();c.font=FONT;const a=D.tr(P('氧氣','Oxygen')),b=D.tr(P('二氧化碳','CO₂')),wa=c.measureText(a).width,wb=c.measureText(b).width,w=wa+wb+112,x=xr-w;
  plate(c,x,y,w,36,CHALK);gas(c,'o2',x+25,y+18);gas(c,'co2',x+wa+72,y+18);c.fillStyle=CHALK;c.textAlign='left';c.fillText(a,x+42,y+26);c.fillText(b,x+wa+94,y+26);c.restore();}
function flowArrow(c,x,y,len,col,a=1){fade(c,a,()=>{c.strokeStyle=c.fillStyle=col;c.lineCap='round';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.lineTo(x+len-9,y);c.stroke();c.beginPath();c.moveTo(x+len,y);c.lineTo(x+len-13,y-8);c.lineTo(x+len-13,y+8);c.closePath();c.fill();});}
const stage=(c,R,fn)=>{c.save();c.translate(R[0],R[1]);c.scale(R[2]/W,R[3]/H);fn();c.restore();};

// ── 1 · Fish gill ──────────────────────────────────────────────────────────
// Left: one gill arch with its filaments. Right: a length of one filament with its lamellae.
const GX=334,LAM=[58,93,128,163,198].map(y=>y-4),LX=[478,770];
const lamY=(y,x,k=.5)=>{const u=(x-LX[0])/(LX[1]-LX[0]);return y+Math.sin(clamp(u)*Math.PI)*24*k;};
const gillArch=()=>once('gillArch',()=>curve([[70,-14],[112,40],[128,104],[120,168],[78,268]]));
function gillStill(c){
  const rand=rng(11);c.fillStyle=wash(c,[[0,'#17566a'],[.55,'#0f3f50'],[1,'#0b2c39']]);c.fillRect(0,0,W,H);
  c.save();c.filter='none';for(let i=0;i<7;i++){c.fillStyle='rgba(170,230,240,.045)';c.beginPath();c.moveTo(20+i*50,0);c.lineTo(52+i*50,0);c.lineTo(-10+i*50,H);c.lineTo(-60+i*50,H);c.fill();}c.restore();
  const arch=gillArch(),n=27;
  // two rows of filaments: the far row is darker, the near row lies in front
  for(const row of [0,1]){for(let i=0;i<n;i++){const k=Math.round((i+.5+(row?0:.5))/(n+.5)*(arch.length-1)),b=arch[Math.min(k,arch.length-1)],nn=normal(arch,k),ang=Math.atan2(-nn[1],-nn[0])*.8+(row?.05:-.1),L=(row?150:166)*(1-.18*Math.abs(i/n-.5)),f=(d,s)=>[b[0]+Math.cos(ang)*d-Math.sin(ang)*s,b[1]+Math.sin(ang)*d+Math.cos(ang)*s];
      const p=curve([f(4,0),f(L*.4,-3),f(L*.75,-1),f(L,5)]),m=row?0:.42;
      // lamellae seen edge-on, as a fine fringe on both sides
      for(let q=5;q<p.length-2;q+=1){const nr=normal(p,q),w=mix(6.4,2.4,q/p.length);c.strokeStyle=tint(q%2?'#ff8f86':'#d8414a','#3b1220',m);c.lineWidth=1.3;c.beginPath();c.moveTo(p[q][0]+nr[0]*w,p[q][1]+nr[1]*w);c.lineTo(p[q][0]-nr[0]*w,p[q][1]-nr[1]*w);c.stroke();}
      tubes(c,[{path:p,w0:6.4,w1:2}],ramp(tint('#7c1522','#2a0d18',m),tint('#d83a44','#4a1524',m),tint('#ffb0a2','#7c2b36',m),6));}
  }
  // gill rakers on the front edge, then the bony arch
  for(let i=1;i<15;i++){const k=Math.round(i/15*(arch.length-1)),b=arch[k],nn=normal(arch,k),e=[b[0]+nn[0]*30-3,b[1]+nn[1]*30-4];tubes(c,[{path:curve([[b[0]+nn[0]*6,b[1]+nn[1]*6],[mix(b[0],e[0],.6),mix(b[1],e[1],.6)-2],e]),w0:8,w1:2.4}],ramp('#8d7446','#dcc793','#fff6dc',6));}
  c.save();c.shadowColor='rgba(5,18,24,.7)';c.shadowBlur=12;c.shadowOffsetX=6;c.fillStyle='#8d7446';c.fill(ribbon(arch,26,26,1,0,0));c.restore();
  tubes(c,[{path:arch,w0:26,w1:26}],ramp('#7d6338','#dcc48c','#fff7e2',11));
  arch.forEach((q,i)=>{if(rand()<.6){c.fillStyle='rgba(120,88,42,.28)';c.beginPath();c.ellipse(q[0]+(rand()-.5)*17,q[1],1.8*rand()+.5,.8,1.3,0,TAU);c.fill();}});
  // the enlarged field
  c.save();c.shadowColor='rgba(3,14,18,.8)';c.shadowBlur=16;c.fillStyle='#0e4152';c.fillRect(GX,-20,W,H+40);c.restore();
  const g=c.createLinearGradient(GX,0,W,H);g.addColorStop(0,'#1f6b7e');g.addColorStop(.5,'#12495b');g.addColorStop(1,'#0b2f3d');c.fillStyle=g;c.fillRect(GX,0,W-GX,H);
  c.save();c.beginPath();c.rect(GX,0,W-GX,H);c.clip();
  // the next filament on the same arch, further back
  c.globalAlpha=.34;for(let i=-1;i<8;i++){c.fillStyle=wash(c,[[0,'#a8323d'],[1,'#4e1a28']],520,0,860,0);c.beginPath();c.ellipse(690,24+i*35,166,10,0,0,TAU);c.fill();}c.globalAlpha=1;
  // filament core between its two vessels
  const core=c.createLinearGradient(LX[0],0,LX[1],0);core.addColorStop(0,'#a8424a');core.addColorStop(.18,'#dd8f86');core.addColorStop(.5,'#c9716e');core.addColorStop(.85,'#8c3c49');core.addColorStop(1,'#5e2433');c.fillStyle=core;c.fillRect(LX[0]-4,-6,LX[1]-LX[0]+8,H+12);
  speckle(c,LX[0],0,LX[1]-LX[0],H,420,['rgba(255,214,200,.16)','rgba(90,22,36,.2)'],rand,1.2);
  // vessels: oxygen-rich on the side where water arrives, oxygen-poor on the side where it leaves
  tubes(c,[{path:curve([[LX[0]-4,-14],[LX[0]-7,80],[LX[0]-3,170],[LX[0]-6,270]]),w0:38,w1:38}],ramp('#7e1420','#e23a42','#ffaca2',12));
  tubes(c,[{path:curve([[LX[1]+5,-14],[LX[1]+8,80],[LX[1]+4,170],[LX[1]+7,270]]),w0:38,w1:38}],ramp('#2f0a14','#74202e','#b5636a',12));
  for(const y of LAM){
    const edge=(d,rev)=>{const a=[];for(let i=0;i<=24;i++){const x=mix(LX[0]-2,LX[1]+2,i/24);a.push([x,lamY(y,x,1)+d]);}return rev?a.reverse():a;};
    const top=[];for(let i=0;i<=24;i++){const x=mix(LX[0]-2,LX[1]+2,i/24);top.push([x,y-Math.sin(i/24*Math.PI)*4]);}
    const shape=(A,B)=>{const p=new Path2D();A.concat(B).forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p;};
    c.save();c.shadowColor='rgba(40,6,18,.85)';c.shadowBlur=14;c.shadowOffsetY=10;c.fillStyle='#5c1826';c.fill(shape(top,edge(4,true)));c.restore();
    // thin epithelium along the front rim, then the blood-filled face
    c.fillStyle=wash(c,[[0,'#ffd6cb'],[.5,'#e8a79f'],[1,'#ad6d72']],LX[0],0,LX[1],0);c.fill(shape(top,edge(4,true)));
    const face=shape(top,edge(-1,true));c.fillStyle=wash(c,[[0,'#f2525a'],[.35,'#d83d49'],[.7,'#a02c3b'],[1,'#74202e']],LX[0],0,LX[1],0);c.fill(face);
    c.save();c.clip(face);
    c.fillStyle=wash(c,[[0,'rgba(60,8,20,.42)'],[.45,'rgba(60,8,20,0)']],0,y-5,0,y+24);c.fillRect(LX[0]-4,y-6,310,34);
    // pillar cells hold the two walls apart; blood runs in the gaps between them
    for(let r=0;r<4;r++)for(let i=0;i<24;i++){const x=LX[0]+12+(i+(r%2)*.5)*11.8,yy=lamY(y,x,.14+r*.235);const q=(x-LX[0])/292;c.fillStyle=rgba(tint('#ffc3b6','#c07a80',q),.62);c.beginPath();c.ellipse(x,yy,2.2,1.15,0,0,TAU);c.fill();}
    c.restore();
    c.strokeStyle='rgba(255,236,226,.65)';c.lineWidth=1.3;c.beginPath();edge(-1).slice(1,20).forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();
  }
  c.restore();
  c.strokeStyle='rgba(170,226,236,.55)';c.lineWidth=2;c.beginPath();c.moveTo(GX,0);c.lineTo(GX,H);c.stroke();
  // where the enlargement comes from
  c.strokeStyle=rgba(YELLOW,.9);c.setLineDash([6,4]);c.strokeRect(222,99,34,18);c.strokeStyle=rgba(YELLOW,.55);c.beginPath();c.moveTo(256,99);c.lineTo(GX,0);c.moveTo(256,117);c.lineTo(GX,H);c.stroke();c.setLineDash([]);
}
function fish(c,R,t){stage(c,R,()=>{
  show(c,layer('gill',gillStill));
  c.lineCap='round';
  const streak=(x0,x1,y,u,len,a,bend)=>{const x=mix(x0-len,x1,u);fade(c,a*smooth(u/.15)*smooth((1-u)/.15),()=>{const g=c.createLinearGradient(x,0,x+len,0);g.addColorStop(0,'rgba(200,244,250,0)');g.addColorStop(1,'rgba(214,248,252,.9)');c.strokeStyle=g;c.lineWidth=2.4;c.beginPath();for(let i=0;i<=8;i++){const px=x+len*i/8,py=y+Math.sin(px*.021+y)*bend;i?c.lineTo(px,py):c.moveTo(px,py);}c.stroke();});};
  c.save();c.beginPath();c.rect(0,0,GX-1,H);c.clip();for(let i=0;i<9;i++)streak(0,GX,16+i*28,mod(t*.2+i*.37),64,.5,4);c.restore();
  c.save();c.beginPath();c.rect(GX+1,0,W-GX,H);c.clip();
  // blood in the two vessels: up the oxygen-poor one, down the oxygen-rich one
  for(let i=0;i<7;i++){const u=mod(t*.13+i/7);redCell(c,LX[1]+6+Math.sin(i*2.4)*6,mix(H+16,-16,u),.05,.62,1.3+Math.sin(i)*.4);redCell(c,LX[0]-5+Math.sin(i*2.1)*6,mix(-16,H+16,u),1,.62,1.5+Math.cos(i)*.4);}
  // blood in each lamella runs against the water and brightens on the way
  LAM.forEach((y,r)=>{for(let i=0;i<7;i++){const u=mod(t*.12+i/7+r*.13),x=mix(LX[1]-4,LX[0]+6,u);fade(c,smooth(u/.06)*smooth((1-u)/.06),()=>redCell(c,x,lamY(y,x,.3+.36*(i%2)),smooth(u*1.15),.5,.08*Math.sin(i+t)));}});
  const lanes=[34].concat(LAM.slice(0,4).map(y=>y+29),[230]);
  lanes.forEach((y,r)=>{for(let i=0;i<3;i++)streak(GX,W,y,mod(t*.17+i/3+r*.21),96,.62,1.6);});
  LAM.forEach((y,r)=>{
    for(let i=0;i<3;i++){const u=mod(t*.11+i/3+r*.27),xe=536+((i*83+r*47)%170),gy=y-9,cut=.74;let x,yy;if(u<cut){x=mix(GX-6,xe,u/cut);yy=gy+Math.sin(t*2+i*3+r)*1.5;}else{const v=(u-cut)/(1-cut);x=xe+v*8;yy=mix(gy,lamY(y,xe,.55),smooth(v));}gas(c,'o2',x,yy,smooth(u/.06)*smooth((1-u)/.1),.92);}
    for(let i=0;i<2;i++){const u=mod(t*.1+i/2+r*.31+.2),xs=580+((i*97+r*61)%150),cut=.24;let x,yy;if(u<cut){const v=u/cut;x=xs+v*8;yy=mix(lamY(y,xs,.6),y-10,smooth(v));}else{x=mix(xs+8,W+14,(u-cut)/(1-cut));yy=y-10+Math.sin(t*1.8+i*2+r)*1.5;}gas(c,'co2',x,yy,smooth(u/.1),.92);}
  });
  c.restore();
  label(c,P('鰓絲','Filaments'),GX-10,6,BLOOD,{right:true,to:[236,64]});
  label(c,P('鰓弓','Gill arch'),8,H-42,'#f3deb0',{to:[116,184]});
  const x=label(c,P('水流方向','Water flow'),GX+10,6,CYAN);flowArrow(c,x+8+Math.sin(t*2.4)*3,24,34,CYAN);
  legend(c,W-8,6);
  label(c,P('含氧多的血','O₂-rich blood'),GX+10,H-42,'#ff8a8f',{to:[LX[0]-6,196]});
  label(c,P('鰓小片','Lamellae'),624,H-42,'#ffd0c6',{center:true,to:[624,LAM[4]+7]});
  label(c,P('含氧少的血','O₂-poor blood'),W-8,H-42,'#d98a92',{right:true,to:[LX[1]+6,196]});
});}

// ── 2 · Insect trachea ─────────────────────────────────────────────────────
const SPX=150;
const insectModel=()=>once('insectModel',()=>{
  const rand=rng(29),trunk=curve([[SPX,46],[SPX+2,78],[SPX+22,108],[SPX+76,122],[330,121],[480,126],[640,121],[790,126],[930,122]]),cells=[],list=[{path:trunk,w0:42,w1:34,ring:6.5}],routes=[];
  for(let r=0;r<2;r++)for(let i=-1;i<11;i++){const x=48+i*88+r*44,y=208+r*48;cells.push({x,y,pts:blob(x,y,43,r?27:26,rand,{n:12,j:.05})});}
  // main branches leave the trunk, then split into tracheoles that end on the cells
  [[268,250],[402,408],[540,532],[676,690],[812,806]].forEach(([bx,tx],b)=>{const i0=trunk.findIndex(p=>p[0]>=bx),j=trunk[i0],fork=[tx,164+(b%2)*5],stem=curve([[j[0]-4,j[1]+2],[mix(j[0],tx,.35),j[1]+20],fork]);list.push({path:stem,w0:17,w1:9,ring:4.4});
    [[-54,24],[-17,34],[22,32],[58,21]].forEach(([dx,dy],k)=>{const w=k%2?1:-1,fy=fork[1],twig=curve([[fork[0]+dx*.02,fy-2],[tx+dx*.2+w*2,fy+dy*.34],[tx+dx*.52-w*4,fy+dy*.5],[tx+dx*.82+w*3,fy+dy*.8],[tx+dx+w*2,fy+dy+7],[tx+dx*1.06-w*3,fy+dy+17]]),mid=twig[Math.floor(twig.length*.52)],e=twig[twig.length-1];
      list.push({path:twig,w0:7,w1:1.5,ring:0},{path:curve([mid,[mid[0]+w*7,mid[1]+7],[mid[0]+w*10,mid[1]+19],[mid[0]+w*18,mid[1]+27]]),w0:3.4,w1:1.1,ring:0});
      routes.push(even([[SPX,-6],[SPX,22]].concat(trunk.slice(0,i0),stem,twig,[[e[0]+w*3,e[1]+12]]),3));});});
  return{cells,list,routes,trunk};
});
function insectStill(c){
  const M=insectModel(),rand=rng(31);
  c.fillStyle=wash(c,[[0,'#24483f'],[.12,'#1b352d'],[.3,'#3d3a20'],[1,'#29260f']]);c.fillRect(0,0,W,H);
  // blurred tissue behind, for depth
  for(let i=0;i<26;i++){const x=rand()*W,y=90+rand()*80,r=16+rand()*22,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(196,176,96,.1)');g.addColorStop(1,'rgba(196,176,96,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
  for(const q of M.cells)cell(c,q.pts,{light:'#f0dfa6',mid:'#c7a964',dark:'#79592c',edge:'#4a3418',rim:'#ead9a4',wall:1.7,shadow:'rgba(20,14,4,.7)',gloss:.22,inside:(k,x,y,w,h)=>{speckle(k,x-w/2,y-h/2,w,h,70,['rgba(255,244,200,.3)','rgba(96,62,24,.28)'],rand,1);for(let i=0;i<7;i++){const a=i*.9+rand(),mx=x+Math.cos(a)*w*.31,my=y+Math.sin(a)*h*.27;k.save();k.translate(mx,my);k.rotate(a+1);k.fillStyle='#b9623a';k.strokeStyle='#7c3a20';k.lineWidth=.9;k.beginPath();k.ellipse(0,0,5.4,2.6,0,0,TAU);k.fill();k.stroke();k.strokeStyle='#f0b48a';k.beginPath();k.moveTo(-3.4,0);k.lineTo(-1.6,-1.2);k.lineTo(0,1);k.lineTo(1.8,-1);k.lineTo(3.4,.4);k.stroke();k.restore();}nucleus(k,x+3,y+1,9,'#8a6a9c');}});
  // body wall: hard layered cuticle above, one sheet of living skin cells below
  const top=x=>25+Math.sin(x*.012+.6)*3+Math.sin(x*.05)*.8-9*Math.exp(-Math.pow((x-SPX)/44,2)),mid=x=>top(x)+22+5*Math.exp(-Math.pow((x-SPX)/50,2)),bot=x=>mid(x)+12;
  for(const [a,b] of [[-20,SPX-20],[SPX+20,W+20]]){
    sheet(a,b,27,.12,rand,(p,q)=>{q=Math.min(q,b);if(q-p<9)return;cell(c,sheetCell(p,q,mid,bot,.5,rand),{light:'#e9cf9a',mid:'#c09a5a',dark:'#7a5728',edge:'#4a3214',rim:'#e6cd98',wall:1,gloss:0,inside:(k,x,y)=>nucleus(k,x,y,3.8,'#7f5f92')});});
    const p=new Path2D(),st=[];for(let x=a;x<=b;x+=5)st.push(x);if(st[st.length-1]<b)st.push(b);st.forEach((x,i)=>i?p.lineTo(x,top(x)):p.moveTo(x,top(x)));st.slice().reverse().forEach(x=>p.lineTo(x,mid(x)));p.closePath();
    c.save();c.shadowColor='rgba(16,10,2,.7)';c.shadowBlur=8;c.shadowOffsetY=3;c.fillStyle='#6d4619';c.fill(p);c.restore();c.save();c.clip(p);
    for(let k=0;k<11;k++){c.strokeStyle=['#4f2f0f','#8a5a20','#a87430','#b98440','#a9742f','#c8964e','#b27d38','#d0a05a','#b9863f','#d6a964','#b48442'][k];c.lineWidth=3;c.beginPath();st.forEach((x,i)=>{const y=mix(top(x),mid(x),(k+.5)/11);i?c.lineTo(x,y):c.moveTo(x,y);});c.stroke();}
    speckle(c,a,14,b-a,44,Math.round((b-a)*.5),['rgba(60,32,8,.28)','rgba(255,224,160,.2)'],rand,1);
    c.strokeStyle='rgba(255,232,176,.75)';c.lineWidth=1.6;c.beginPath();st.forEach((x,i)=>i?c.lineTo(x,top(x)+1.6):c.moveTo(x,top(x)+1.6));c.stroke();c.restore();
  }
  // tubes: pale chitin wall, hollow and air-filled inside
  c.save();c.shadowColor='rgba(14,12,2,.75)';c.shadowBlur=10;c.shadowOffsetY=5;c.fillStyle='#6f7a72';M.list.forEach(q=>c.fill(ribbon(q.path,q.w0,q.w1,1,0,0)));c.restore();
  c.fillStyle='#e9efe6';M.list.forEach(q=>c.fill(ribbon(q.path,q.w0,q.w1,1,0,0)));
  M.list.forEach(q=>{if(!q.ring)return;[['#5d7a78',.86],['#4d6a6a',.7],['#3f5b5d',.5]].forEach(([k,f])=>{c.fillStyle=k;c.fill(ribbon(q.path,q.w0,q.w1,f,0,0));});});
  tubes(c,M.list.filter(q=>!q.ring),ramp('#75857c','#c9d5ca','#fbfff6',6));
  // spiracle: a dark funnel through the wall with thick lips
  c.fillStyle=wash(c,[[0,'#26443f'],[1,'#4d6a6a']],0,14,0,56);c.beginPath();c.moveTo(SPX-20,17);c.quadraticCurveTo(SPX-12,34,SPX-17,58);c.lineTo(SPX+17,58);c.quadraticCurveTo(SPX+12,34,SPX+20,17);c.fill();
  for(const s of [-1,1]){tubes(c,[{path:curve([[SPX+s*25,18],[SPX+s*19,27],[SPX+s*17,40],[SPX+s*19,56]]),w0:15,w1:8}],ramp('#3f230a','#9a662a','#f0cc88',9));
    c.strokeStyle='#d9b26c';c.lineWidth=1.4;for(let i=0;i<5;i++){c.beginPath();c.moveTo(SPX+s*15,24+i*5);c.quadraticCurveTo(SPX+s*11,22+i*5,SPX+s*(7-(i%2)*2),19+i*5);c.stroke();}}
}
// The near wall of each tube: spiral rings and shine, drawn over the gas so it reads as inside.
function insectFront(c){
  const M=insectModel();
  for(const q of M.list){if(!q.ring)continue;const step=Math.max(1,Math.round(q.ring/3));for(let i=q.w0>20?3:4;i<q.path.length-1;i+=step){const p=q.path[i],n=normal(q.path,i),w=mix(q.w0,q.w1,i/q.path.length)*.48,tx=n[1],ty=-n[0],b=w*.42;
      const arc=(o,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(p[0]+n[0]*w+tx*o,p[1]+n[1]*w+ty*o);c.quadraticCurveTo(p[0]+tx*(b*2+o),p[1]+ty*(b*2+o),p[0]-n[0]*w+tx*o,p[1]-n[1]*w+ty*o);c.stroke();};
      arc(1.3,'rgba(30,48,48,.36)',q.w0>20?2:1.4);arc(0,'rgba(236,244,236,.46)',q.w0>20?2:1.3);}
    c.fillStyle='rgba(255,255,248,.2)';c.fill(ribbon(q.path.slice(6),q.w0,q.w1,.2,-.3,-.42));}
}
function insect(c,R,t){stage(c,R,()=>{
  const M=insectModel(),n=M.routes.length;show(c,layer('insect',insectStill));
  const go=(kind,i,u,side)=>{const p=M.routes[i],k=Math.round(clamp(u)*(p.length-1)),nn=normal(p,k),x=at(p,u),far=clamp((p.length-1-k)*3/150),o=side*8*far;gas(c,kind,x[0]+nn[0]*o+Math.sin(t*2.4+i)*1.2,x[1]+nn[1]*o+Math.cos(t*2+i*2)*1.2,smooth(u/.04)*smooth((1-u)/.05),mix(.72,1,far));};
  for(let i=0;i<20;i++)go('o2',(i*7)%n,mod(t*.085+i*.618),-1);
  for(let i=0;i<13;i++)go('co2',(i*11+3)%n,1-mod(t*.075+i*.618+.3),1);
  show(c,layer('insectFront',insectFront));
  label(c,P('氣門：空氣的入口','Spiracle: air inlet'),208,58,YELLOW,{to:[SPX+18,48]});
  label(c,P('氣管：環紋撐住管子','Trachea: rings hold it open'),486,58,CHALK,{to:[600,116]});
  legend(c,W-8,6);
  label(c,P('微氣管把氧直接送到細胞','Tracheoles bring O₂ to cells'),8,H-42,CYAN,{to:[262,190]});
  label(c,P('管內是空氣，不是血液','Air inside the tubes, not blood'),W-8,H-42,PINK,{right:true});
});}

// ── 3 · Moist amphibian skin ───────────────────────────────────────────────
const skinTop=x=>74+Math.sin(x*.013+1)*4+Math.sin(x*.031)*1.6,skinBase=x=>skinTop(x)+40+Math.sin(x*.045)*2.5;
const GLANDS=[250,716];
const skinModel=()=>once('skinModel',()=>{
  const N=[[-24,176],[92,160],[96,208],[196,144],[206,186],[318,150],[322,196],[432,142],[440,184],[552,150],[556,202],[660,192],[788,150],[800,196],[924,172]];
  const E=[[0,1],[0,2],[1,3],[1,4],[2,4],[3,5],[4,5],[4,6],[5,7],[6,8],[5,8],[7,9],[8,9],[8,10],[9,11],[10,11],[9,12],[11,12],[11,13],[12,14],[13,14]];
  const rand=rng(5),bend=E.map(()=>(rand()-.5)*22),path=([a,b],i)=>{const p=N[a],q=N[b];const g=Math.sign(q[1]-p[1]);return[p,[p[0]+17,p[1]+g*4],[(p[0]+q[0])/2,(p[1]+q[1])/2+bend[i]*.5],[q[0]-17,q[1]-g*4],q];};
  // the arch over a gland would run into it: keep that link low
  const segs=E.map((e,i)=>{const p=path(e,i);return{path:curve(p),w0:17,w1:17};});
  const walks=[[0,1,3,5,7,9,12,14],[0,2,4,6,8,10,11,13,14],[0,1,4,5,8,9,11,12,14],[0,2,4,5,7,9,11,13,14]].map(ns=>{let p=[];for(let i=1;i<ns.length;i++)p=p.concat(segs[E.findIndex(e=>e[0]===ns[i-1]&&e[1]===ns[i])].path);return even(p,3);});
  const spots=[92,196,318,432,552,788,370,496,140,840].map(x=>{let best=null;segs.forEach(s=>s.path.forEach(p=>{if(Math.abs(p[0]-x)<5&&(!best||p[1]<best[1]))best=p;}));return best;});
  return{segs,walks,spots};
});
function skinStill(c){
  const M=skinModel(),rand=rng(17);
  c.fillStyle=wash(c,[[0,'#28584c'],[.3,'#1d4338'],[1,'#14291f']]);c.fillRect(0,0,W,H);
  // dermis
  const area=(a,b)=>{const p=new Path2D();for(let x=-5;x<=W+5;x+=5)x<0?p.moveTo(x,a(x)):p.lineTo(x,a(x));for(let x=W+5;x>=-5;x-=5)p.lineTo(x,b(x));p.closePath();return p;};
  c.fillStyle=wash(c,[[0,'#b57f6c'],[.35,'#8f5a50'],[1,'#552f33']],0,112,0,H);c.fill(area(skinBase,()=>H+4));
  c.save();c.clip(area(skinBase,()=>H+4));
  for(let i=0;i<130;i++){const x=rand()*W-40,y=120+rand()*140,l=60+rand()*90,b=(rand()-.5)*20;c.strokeStyle=rand()<.5?'rgba(240,204,178,.17)':'rgba(70,30,34,.2)';c.lineWidth=1+rand()*2.4;c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+l*.3,y+b,x+l*.7,y-b,x+l,y+b*.4);c.stroke();}
  c.restore();
  // the wet upper surface of the skin block, seen at a slant
  const back=x=>skinTop(x)-24+Math.sin(x*.02)*1.5;c.save();const surf=area(back,skinTop);c.fillStyle=wash(c,[[0,'#1f1d1a'],[1,'#4b4034']],0,46,0,78);c.fill(surf);c.clip(surf);
  [[70,60,56],[210,66,34],[402,58,64],[600,67,42],[842,60,60]].forEach(([x,y,r])=>{const g=c.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'#f3b53a');g.addColorStop(.7,'#d58a1e');g.addColorStop(1,'rgba(150,86,20,0)');c.save();c.translate(0,y*.72);c.scale(1,.28);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();});
  c.fillStyle='rgba(150,220,240,.2)';c.fill(surf);for(let i=0;i<30;i++){const x=rand()*W,y=back(x)+4+rand()*16;c.fillStyle=`rgba(236,252,255,${.2+rand()*.4})`;c.beginPath();c.ellipse(x,y,10+rand()*22,.8+rand()*1.2,.03,0,TAU);c.fill();}
  c.restore();
  // epidermis: only a few cells thick
  const lay=k=>x=>mix(skinTop(x)+7,skinBase(x),k),rows=[[0,.24,38],[.24,.58,30],[.58,1,23]];
  c.fillStyle='#4a3528';c.fill(area(lay(0),skinBase));
  rows.forEach(([a,b,size],r)=>{[[-20-r*9,GLANDS[0]-8],[GLANDS[0]+8,GLANDS[1]-8],[GLANDS[1]+8,W+20]].forEach(([from,to])=>sheet(from,to,size,.12,rand,(p,q)=>{q=Math.min(q,to);if(to-q<size*.45)q=to;if(q-p<size*.4)return;cell(c,sheetCell(p,q,lay(a),lay(b),.3,rand),{light:['#e6c79c','#efc9a4','#f3c6ab'][r],mid:['#b88e63','#c78f6d','#cf8d78'][r],dark:['#6f4d33','#7a4c3c','#844a44'][r],edge:'#543426',rim:'#f0d6b4',wall:1,gloss:r?.16:0,inside:(k,x,y,w,h)=>{speckle(k,x-w/2,y-h/2,w,h,14,['rgba(255,240,214,.3)','rgba(60,32,22,.3)'],rand,.9);nucleus(k,x,y,r?4.6:3.4,'#7d5c90',0);}});}));});
  c.strokeStyle='rgba(255,226,196,.6)';c.lineWidth=1.8;c.beginPath();for(let x=0;x<=W;x+=6)x?c.lineTo(x,skinBase(x)+1):c.moveTo(x,skinBase(x)+1);c.stroke();
  // capillary network: thin pale wall, blood dark on the left and bright on the right
  const all=f=>M.segs.forEach(s=>c.fill(ribbon(s.path,s.w0,s.w1,f,0,0))),joints=f=>M.segs.forEach(s=>[s.path[0],s.path[s.path.length-1]].forEach(p=>{c.beginPath();c.arc(p[0],p[1],8.5*f,0,TAU);c.fill();}));
  c.save();c.shadowColor='rgba(34,8,14,.8)';c.shadowBlur=12;c.shadowOffsetY=6;c.fillStyle='#4e1822';all(1.18);c.restore();
  c.fillStyle='#4e1822';all(1.2);joints(1.2);c.fillStyle='#f0b3a6';all(1.06);joints(1.06);
  const band=(a,b)=>wash(c,[[0,a],[.2,a],[.8,b],[1,b]],0,0,W,0);
  c.fillStyle=band('#4a121d','#a81d29');all(.8);joints(.8);c.fillStyle=band('#6b1d2a','#d63440');all(.58);joints(.58);
  M.segs.forEach(s=>{const n=s.path.length,p=s.path.slice(Math.floor(n*.2),Math.ceil(n*.8));c.lineWidth=2;c.lineCap='butt';for(let i=1;i<p.length;i++){c.strokeStyle=`rgba(255,226,214,${.42*Math.sin(i/p.length*Math.PI)})`;c.beginPath();c.moveTo(p[i-1][0]-.8,p[i-1][1]-3.6);c.lineTo(p[i][0]-.8,p[i][1]-3.6);c.stroke();}c.lineCap='round';});
  // film of mucus and water along the cut front edge
  c.fillStyle=wash(c,[[0,'rgba(206,246,252,.92)'],[1,'rgba(98,186,208,.8)']],0,68,0,88);c.fill(area(x=>skinTop(x)-2,x=>skinTop(x)+8));
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.5;c.beginPath();for(let x=0;x<=W;x+=5)x?c.lineTo(x,skinTop(x)-1.6):c.moveTo(x,skinTop(x)-1.6);c.stroke();
}
// Glands sit in front of the vessels, so they are laid over the moving blood.
function skinGlands(c){
  // mucus glands with a duct to the surface
  for(const x of GLANDS){const y0=skinTop(x)+3,cy=skinBase(x)+36,ry=32,rx=34,pts=[];
    c.save();c.shadowColor='rgba(34,10,14,.8)';c.shadowBlur=12;c.shadowOffsetY=6;c.fillStyle='#7a5a3e';c.beginPath();c.ellipse(x,cy,rx+3,ry+3,0,0,TAU);c.fill();c.restore();
    c.fillStyle='#8a6446';c.beginPath();c.moveTo(x-9,y0+4);c.lineTo(x-9,cy-ry+6);c.lineTo(x+9,cy-ry+6);c.lineTo(x+9,y0+4);c.fill();
    for(let i=0;i<13;i++){const a=-Math.PI/2+.3+i/12*(TAU-.6);pts.push(a);}
    pts.forEach(a=>{const x1=x+Math.cos(a)*rx*.79,y1=cy+Math.sin(a)*ry*.79;c.save();c.translate(x1,y1);c.rotate(a);cell(c,[[-8,-6],[0,-7.4],[8,-7.6],[9.5,0],[8,7.6],[0,7.4],[-8,6],[-9.5,0]],{light:'#f6e6c0',mid:'#d9b98a',dark:'#94704a',edge:'#5f4128',rim:'#f3e0b8',wall:.9,gloss:0,inside:k=>nucleus(k,4,0,3,'#7d5c90',0)});c.restore();});
    const g=c.createRadialGradient(x-5,cy-6,2,x,cy,22);g.addColorStop(0,'#e2f8f6');g.addColorStop(1,'#7fc4cc');c.fillStyle=g;c.beginPath();c.ellipse(x,cy,rx*.53,ry*.5,0,0,TAU);c.fill();c.beginPath();c.moveTo(x-4.5,y0);c.lineTo(x-4,cy-6);c.lineTo(x+4,cy-6);c.lineTo(x+4.5,y0);c.fill();
    c.strokeStyle='rgba(95,65,40,.8)';c.lineWidth=1.2;c.beginPath();c.moveTo(x-4.8,y0+6);c.lineTo(x-4.6,cy-14);c.moveTo(x+4.8,y0+6);c.lineTo(x+4.6,cy-14);c.stroke();}
}
function skin(c,R,t){stage(c,R,()=>{
  const M=skinModel();show(c,layer('skin',skinStill));
  // light travels slowly along the wet film
  c.lineCap='round';for(let i=0;i<6;i++){const x=mod(t*16+i*157,W+80)-40;fade(c,.55+.3*Math.sin(t*1.3+i*2),()=>{c.strokeStyle='#ffffff';c.lineWidth=2.2;c.beginPath();for(let k=0;k<=5;k++)k?c.lineTo(x+k*7,skinTop(x+k*7)+2):c.moveTo(x,skinTop(x)+2);c.stroke();});}
  for(let i=0;i<26;i++){const p=M.walks[i%4],u=mod(t*.042+i/26),a=at(p,u),b=at(p,Math.min(1,u+.008));redCell(c,a[0],a[1],smooth((a[0]-140)/600),.58,Math.atan2(b[1]-a[1],b[0]-a[0]));}
  show(c,layer('skinGlands',skinGlands));
  M.spots.forEach((s,i)=>{const side=i%2?1:-1,film=skinTop(s[0])+3;
    const u=mod(t*.13+i*.618),x=s[0]-9;let gx,gy;
    if(u<.36){const v=u/.36;gx=x-side*46*(1-v);gy=mix(26,film,smooth(v));}else if(u<.5){gx=x+(u-.36)*20;gy=film+Math.sin((u-.36)/.14*Math.PI)*1;}else{const v=(u-.5)/.5;gx=x+2.8+v*6;gy=mix(film,s[1],smooth(v));}
    if(u>.34&&u<.5)fade(c,1-(u-.34)/.16,()=>{c.strokeStyle='#ffffff';c.lineWidth=1.8;c.beginPath();c.ellipse(x,film-1,6+(u-.34)*110,1.6+(u-.34)*12,0,0,TAU);c.stroke();});
    gas(c,'o2',gx+Math.sin(t*2+i)*1.2,gy,smooth(u/.08)*smooth((1-u)/.09));
    if(i%5!==4){const w=mod(t*.12+i*.618+.45),xx=s[0]+13;gas(c,'co2',xx+(w>.6?(w-.6)*70*side:0)+Math.sin(t*1.8+i)*1.2,w<.6?mix(s[1],film,smooth(w/.6)):mix(film,24,(w-.6)/.4),smooth(w/.09)*smooth((1-w)/.13));}
  });
  label(c,P('溼潤的黏液層：氧先溶進去','Moist mucus: O₂ dissolves first'),8,6,CYAN,{to:[300,skinTop(300)+3]});
  legend(c,W-8,6);
  label(c,P('黏液腺','Mucus gland'),GLANDS[0]-20,H-42,'#f6e0b0',{center:true,to:[GLANDS[0],skinBase(GLANDS[0])+48]});
  label(c,P('皮下微血管網','Capillary network'),492,H-42,BLOOD,{center:true,to:[552,200]});
  label(c,P('表皮很薄','Thin epidermis'),W-8,H-42,'#f3cdb0',{right:true,to:[846,skinTop(846)+28]});
});}

// ── 4 · Leaf stoma, cross-section ──────────────────────────────────────────
const CX=450,leafLow=x=>184+Math.sin(x*.016)*1.6,leafOut=x=>leafLow(x)+23;
const guard=s=>[[CX+s*72,194],[CX+s*58,179],[CX+s*38,172],[CX+s*20,177],[CX+s*13,190],[CX+s*15,203],[CX+s*28,213],[CX+s*50,212],[CX+s*67,206]];
const leafModel=()=>once('leafModel',()=>{
  const rand=rng(41),spongy=[],used=[];
  // irregular cells that touch here and there and leave connected air spaces
  [[111,58,0],[139,62,31],[166,60,4]].forEach(([y,step,off],r)=>{for(let i=-1;i<17;i++){const x=i*step+off+(rand()-.5)*14,yy=y+(rand()-.5)*8,d=Math.hypot((x-CX)/1.35,(yy-184));if(d<54)continue;const rx=25+rand()*6,ry=13+rand()*3;spongy.push({x,y:yy,pts:blob(x,yy,rx,ry,rand,{n:18,j:.025,lobes:3+Math.floor(rand()*2),depth:.13})});}});
  const solid=spongy.map(q=>q.pts).concat([guard(-1),guard(1),[[-20,186],[CX-62,184],[CX-20,212],[CX-20,264],[-20,264]],[[CX+62,184],[920,186],[920,264],[CX+20,264],[CX+20,212]],[[-20,-10],[920,-10],[920,92],[-20,92]]]);
  const near=[[330,166],[570,166],[392,139],[508,139],[300,139],[610,139],[420,111],[486,111],[250,166],[660,166],[210,139],[700,139]].map(([x,y])=>spongy.reduce((b,q)=>{const d=Math.hypot(q.x-x,q.y-y)+(used.includes(q)?99:0);return d<b[0]?[d,q]:b;},[1e9,null])[1]).map(q=>(used.push(q),[q.x,q.y]));
  const inner=airRoutes(solid,[CX,196],near),routes=inner.map((p,i)=>even([[CX+((i*37)%90)-45,H+8],[CX+((i*17)%20)-10,226]].concat(p.slice(0,1),p),3));
  return{spongy,routes};
});
const GREEN={light:'#cdeb9c',mid:'#82bf5e',dark:'#3a7a38',edge:'#24532a',rim:'#d3eeae'};
function chloroRing(c,x,y,w,h,n,r,rand,k=.36){for(let i=0;i<n;i++){const a=(i+rand()*.4)/n*TAU,cx=x+Math.cos(a)*(w/2-r-1.5)*(1-rand()*.12),cy=y+Math.sin(a)*(h/2-r*.75-1.5);chloroplast(c,cx,cy,r,a+Math.PI/2+(rand()-.5)*k);}}
function stomaStill(c){
  const M=leafModel(),rand=rng(43);
  c.fillStyle=wash(c,[[0,'#24503f'],[.36,'#1a4231'],[.74,'#10291f'],[.83,'#214c42'],[1,'#2c6052']]);c.fillRect(0,0,W,H);
  // deeper cells, out of focus, behind the air spaces
  for(let i=0;i<46;i++){const x=rand()*W,y=100+rand()*74,r=16+rand()*14;if(Math.hypot((x-CX)/1.3,y-186)<44)continue;const g=c.createRadialGradient(x,y,r*.2,x,y,r);g.addColorStop(0,'rgba(92,146,78,.42)');g.addColorStop(.7,'rgba(66,116,64,.3)');g.addColorStop(1,'rgba(50,96,54,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
  const top=x=>8+Math.sin(x*.014)*1.6,ep=x=>top(x)+22,pal=x=>ep(x)+58+Math.sin(x*.07)*3;
  // palisade: tall cells, many chloroplasts pressed against the walls
  sheet(-10,W+10,29,.08,rand,(a,b)=>{const e=(rand()-.5)*9;cell(c,sheetCell(a,b,ep,x=>pal(x)+e,.7,rand),{...GREEN,light:'#bfe58a',mid:'#73b350',dark:'#2f6e32',wall:1.5,gloss:.14,inside:(k,x,y,w,h)=>{for(let i=0;i<7;i++){const yy=y-h/2+7+i*(h-13)/6;for(const s of [-1,1])chloroplast(k,x+s*(w/2-5.2-rand()*1.4),yy+(rand()-.5)*3,4.6,Math.PI/2+(rand()-.5)*.5);}nucleus(k,x,y+(rand()-.5)*22,4.4,'#93a86e');}});});
  // spongy cells
  M.spongy.slice().sort((a,b)=>a.y-b.y).forEach(q=>cell(c,q.pts,{...GREEN,wall:1.7,shadow:'rgba(6,22,14,.8)',gloss:.24,inside:(k,x,y,w,h)=>{speckle(k,x-w/2,y-h/2,w,h,16,['rgba(240,255,210,.3)'],rand,.9);chloroRing(k,x,y,w*.92,h*.88,8,4.4,rand);if(rand()<.6)nucleus(k,x+(rand()-.5)*8,y,4.6,'#9aac74');}}));
  // both epidermis sheets: clear living cells without chloroplasts
  const clear={light:'#f4f8dc',mid:'#cfe0ae',dark:'#87a56e',edge:'#4f6f42',rim:'#f3f8dc',wall:1.7,gloss:.34,inside:(k,x,y,w,h)=>{k.fillStyle='rgba(214,240,232,.5)';k.beginPath();k.ellipse(x,y,w*.36,h*.27,0,0,TAU);k.fill();nucleus(k,x+w*.32,y+h*.1,4,'#a9a06f');}};
  sheet(-24,W+20,47,.14,rand,(a,b)=>cell(c,sheetCell(a,b,top,ep,.5,rand),clear));
  for(const s of [-1,1]){let x=CX+s*69;while(x>-60&&x<W+60){const w=46+rand()*10,n=x+s*w;cell(c,sheetCell(Math.min(x,n),Math.max(x,n),leafLow,leafOut,.5,rand),clear);x=n;}}
  // waxy cuticle on both faces
  const wax=(f,o,a,b,lw)=>{for(const [col,w] of [['#7f9a4e',lw+1.6],['#eef3b4',lw]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let x=a;x<=b;x+=6)x===a?c.moveTo(x,f(x)+o):c.lineTo(x,f(x)+o);c.stroke();}};
  wax(top,-2,-6,W+6,4);wax(leafOut,1.4,-6,CX-66,2.2);wax(leafOut,1.4,CX+66,W+6,2.2);
  // guard cells
  for(const s of [-1,1]){const g=guard(s);cell(c,g,{light:'#dcf7a2',mid:'#8bd05a',dark:'#38883a',edge:'#1d4f28',rim:'#e2f5bd',wall:2.4,shadow:'rgba(6,22,14,.85)',gloss:.28,inside:(k,x,y,w,h)=>{[[-19,-7],[-7,-10],[7,-9],[18,-4],[-18,6],[-5,10],[8,10],[18,5]].forEach(([dx,dy],i)=>chloroplast(k,x+dx,y+dy,5.4,i*.7));nucleus(k,x,y+1,6.4,'#93a878');}});
    // thick inner wall and the two ledges beside the pore
    for(const [col,w] of [['#5d7f3e',6.6],['#eef6c4',4.4]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(CX+s*24,176.5);c.quadraticCurveTo(CX+s*14,181,CX+s*14.5,192);c.quadraticCurveTo(CX+s*15,204,CX+s*27,211);c.stroke();}
    for(const [y,dy] of [[178,-3],[209,4]]){c.fillStyle='#eef3b4';c.strokeStyle='#6f8d45';c.lineWidth=1;c.beginPath();c.moveTo(CX+s*25,y-2.4);c.quadraticCurveTo(CX+s*16,y+dy*.6,CX+s*11,y+dy);c.quadraticCurveTo(CX+s*14,y+2.5,CX+s*24,y+2.6);c.closePath();c.fill();c.stroke();}}
}
function stoma(c,R,t){stage(c,R,()=>{
  const M=leafModel(),n=M.routes.length;show(c,layer('stoma',stomaStill));
  for(let i=0;i<11;i++)drift(c,'o2',M.routes[(i*5)%n],mod(t*.1+i*.618),t,i,{s:.95});
  for(let i=0;i<8;i++)drift(c,'co2',M.routes[(i*7+2)%n],1-mod(t*.09+i*.618+.3),t,i+20,{s:.95});
  label(c,P('葉肉細胞','Leaf cells'),84,46,'#c4f09a',{to:[162,140]});
  label(c,P('葉內的空隙','Air space'),548,46,CYAN,{to:[466,150]});
  label(c,P('保衛細胞','Guard cell'),262,H-42,'#a9ee7c',{to:[398,203]});
  label(c,P('氣孔','Stoma'),510,H-42,YELLOW,{to:[CX+3,214]});
  label(c,P('日夜都在呼吸','Respires day & night'),8,H-42,PINK);
  legend(c,W-8,H-42);
});}

// ── 5 · Lenticel in woody bark, cross-section ──────────────────────────────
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
function lenticel(c,R,t){stage(c,R,()=>{
  const M=lentModel(),n=M.routes.length;show(c,layer('lenticel',lentStill));
  for(let i=0;i<14;i++)drift(c,'o2',M.routes[(i*4)%n],mod(t*.085+i*.618),t,i,{s:.9,jit:1.2});
  for(let i=0;i<9;i++)drift(c,'co2',M.routes[(i*7+3)%n],1-mod(t*.075+i*.618+.3),t,i+20,{s:.9,jit:1.2});
  label(c,P('皮孔：細胞疏鬆有空隙','Lenticel: loose cells, gaps'),8,6,'#f6d6a4',{to:[CX-62,74]});
  legend(c,W-8,6);
  label(c,P('木栓層：緊密的死細胞','Cork: tightly packed dead cells'),W-8,H-42,'#f0a878',{right:true,to:[800,112]});
  label(c,P('莖內的活細胞','Living cells in the stem'),8,H-42,'#d3ec9c',{to:[150,172]});
});}

window.RespSpeciesZoom={fish,insect,skin,stoma,lenticel};
})();
