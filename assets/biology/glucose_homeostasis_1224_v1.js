/* Blood glucose regulation · animations redrawn 2026-12-24.
 * Tabs, hooks, closures, readings and controls are those of glucose_homeostasis_1019_v1.js.
 * Reused: the villus view (human_transport_exchanges_1013), the 3D animal cell and mitochondrion of the
 * respiration lesson (cell_cutaway_1224), and the teacher's Gemini illustrations (endocrine_ai_1018,
 * temperature_ai_1018, glucose_ai_1019; glucose_1224_v1 holds copies whose blue veins are now dark red).
 * Liver tissue, muscle fibres, adrenal section, vessels, glucose and hormones are drawn here, not to scale.
 * Every picture is a function of state and t. Levels are relative, never diagnostic values.
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,CELL=window.CellCutaway,P=(zh,en)=>[zh,en];
const C={white:'#f2ecd9',yellow:'#fde047',cyan:'#55e9ff',green:'#4ade80',orange:'#fb923c',pink:'#f472b6',panel:'#1c3d34',deep:'#0b1a15',muted:'#b9cbbd',edge:'#47675d',ink:'#0b1a15'};
const TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,ease=u=>1-Math.pow(1-clamp(u),3);
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
const mixHex=(a,b,u)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),ch=s=>Math.round(mix(p>>s&255,q>>s&255,clamp(u)));return `rgb(${ch(16)},${ch(8)},${ch(0)})`;};
const src=(file,name,page,figure)=>({file,name,page,figure});

// ── drawing kit ────────────────────────────────────────────────────────────
function line(c,pts,color,w=3){D.line(c,pts,color,w);}
function circle(c,x,y,r,fill,stroke,w=3){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function ellipse(c,x,y,rx,ry,fill,stroke,w=3,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
const FONT=size=>`700 ${size}px "Noto Sans TC", "JetBrains Mono", sans-serif`;
function text(c,p,x,y,size=22,color=C.white,align='left'){c.save();c.font=FONT(size);c.fillStyle=color;c.textAlign=align;c.fillText(D.tr(p),x,y);c.restore();}
function wrap(c,p,x,y,w,size=22,color=C.white){return D.wrap(c,p,x,y,w,{size,color,line:Math.round(size*1.38)});}
function measure(c,p,size){c.save();c.font=FONT(size);const w=c.measureText(D.tr(p)).width;c.restore();return w;}
function pathLength(pts){let L=0;for(let i=1;i<pts.length;i++)L+=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);return L;}
function along(pts,u){const L=pathLength(pts);let d=clamp(u)*L;for(let i=1;i<pts.length;i++){const s=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);if(d<=s||i===pts.length-1){const f=s?Math.min(1,d/s):0;return[mix(pts[i-1][0],pts[i][0],f),mix(pts[i-1][1],pts[i][1],f)];}d-=s;}return pts[pts.length-1];}
function arrow(c,x1,y1,x2,y2,color,w=3.5){
  const a=Math.atan2(y2-y1,x2-x1),dist=Math.hypot(x2-x1,y2-y1),hl=Math.min(16,Math.max(8,dist*.46)),hw=hl*.66;
  line(c,[[x1,y1],[x2-hl*.7*Math.cos(a),y2-hl*.7*Math.sin(a)]],color,w);
  c.save();c.beginPath();c.moveTo(x2,y2);
  c.lineTo(x2-hl*Math.cos(a)+hw*Math.sin(a),y2-hl*Math.sin(a)-hw*Math.cos(a));
  c.lineTo(x2-hl*Math.cos(a)-hw*Math.sin(a),y2-hl*Math.sin(a)+hw*Math.cos(a));
  c.closePath();c.fillStyle=color;c.fill();c.restore();
}
function splitLines(c,str,maxW,size=22){
  c.save();c.font=FONT(size);
  const isEn=/[A-Za-z]/.test(str),tokens=isEn?(str.match(/[A-Za-z0-9₂]+(?:['’–-][A-Za-z0-9₂]+)*|\s+|[^A-Za-z0-9₂\s]/g)||[]):Array.from(str);
  const rows=[];let row='';
  for(const tk of tokens){if(c.measureText(row+tk).width>maxW&&row.trim()){rows.push(row.trimEnd());row=tk.trimStart();}else row+=tk;}
  if(row.trim())rows.push(row.trimEnd());
  c.restore();return rows;
}
function panel(c,x,y,w,h,fill='#16332b'){D.round(c,x,y,w,h,16,fill,C.edge);}
// A label capsule with an optional leader line to the structure it names.
function pill(c,p,x,y,{active=false,color=C.yellow,size=22,anchor=null,maxX=940,minX=24,hit=null}={}){
  const w=measure(c,p,size)+28,h=size+18;x=Math.max(minX,Math.min(x,maxX-w));
  if(anchor){const sx=Math.max(x,Math.min(x+w,anchor[0])),sy=Math.max(y,Math.min(y+h,anchor[1]));const col=active?color:rgba(color,.9);line(c,[[sx,sy],anchor],C.ink,5);line(c,[[sx,sy],anchor],col,2.5);circle(c,anchor[0],anchor[1],5,col,C.ink,1.5);}
  D.round(c,x,y,w,h,h/2,active?color:'rgba(11,26,21,.9)',active?C.white:rgba(color,.8));
  text(c,p,x+w/2,y+h/2+size*.36,size,active?C.deep:color,'center');
  if(hit)D.hit(x,y,w,h,hit[0],hit[1]);
  return{x,y,w,h};
}
function legendRow(c,items,x,y,size=22){for(const [draw,p] of items){draw(x+10,y-7);text(c,p,x+30,y,size,C.white);x+=measure(c,p,size)+62;}}
const choice=(label,key,items)=>({label,items:items.map(([value,text])=>({key,value,label:text}))});
function dashedBox(c,r,color=C.yellow,w=3){c.save();c.strokeStyle=color;c.lineWidth=w;c.setLineDash([8,5]);c.strokeRect(...r);c.restore();}
// Dashed lines join the small source box to its enlargement, so students see where it came from.
function connectors(c,a,b,alpha=.6){c.save();c.setLineDash([7,6]);const col=rgba(C.yellow,alpha);
  if(b[0]>=a[0]+a[2]-1){line(c,[[a[0]+a[2],a[1]],[b[0],b[1]]],col,2);line(c,[[a[0]+a[2],a[1]+a[3]],[b[0],b[1]+b[3]]],col,2);}
  else{line(c,[[a[0],a[1]+a[3]],[b[0],b[1]]],col,2);line(c,[[a[0]+a[2],a[1]+a[3]],[b[0]+b[2],b[1]]],col,2);}
  c.restore();}
function bolt(c,x,y,s,a=1){c.save();c.globalAlpha=a;c.beginPath();c.moveTo(x+s*.15,y-s);c.lineTo(x-s*.45,y+s*.1);c.lineTo(x-s*.02,y+s*.1);c.lineTo(x-s*.18,y+s);c.lineTo(x+s*.5,y-s*.15);c.lineTo(x+s*.05,y-s*.15);c.closePath();c.fillStyle=C.yellow;c.fill();c.strokeStyle=C.ink;c.lineWidth=1.5;c.stroke();c.restore();}

// ── pictures ───────────────────────────────────────────────────────────────
const PICS={};
function pic(path){let im=PICS[path];if(!im){im=new Image();im.onload=()=>B.draw();im.src=path;PICS[path]=im;}return im.complete&&im.naturalWidth?im:null;}
// Fit a picture in a box; returns where it landed, or null while it loads.
function place(c,path,bx,by,bw,bh,{alpha=1,cover=false,radius=14}={}){
  const im=pic(path);if(!im)return null;const f=cover?Math.max:Math.min,k=f(bw/im.naturalWidth,bh/im.naturalHeight),w=im.naturalWidth*k,h=im.naturalHeight*k,x=bx+(bw-w)/2,y=by+(bh-h)/2;
  c.save();if(cover){c.beginPath();c.roundRect(bx,by,bw,bh,radius);c.clip();}c.globalAlpha=alpha;c.drawImage(im,x,y,w,h);c.restore();
  return{x,y,k,map:(px,py)=>[x+px*k,y+py*k],rect:([px,py,pw,ph])=>[x+px*k,y+py*k,pw*k,ph*k]};
}
function crop(c,path,box,dst){const im=pic(path);if(!im)return;c.drawImage(im,box[0],box[1],box[2],box[3],...dst);}

const E_DIR='assets/biology/endocrine_ai_1018/',T_DIR='assets/biology/temperature_ai_1018/',G_DIR='assets/biology/glucose_ai_1019/',N_DIR='assets/biology/glucose_1224_v1/',MARCH='assets/characters/march/';
// Hormone colours follow the endocrine unit: insulin cyan, glucagon orange; adrenaline pink.
const INS=C.cyan,GLU=C.orange,ADR=C.pink;
function clock(c,x,y,r,t){circle(c,x,y,r,'#16302a',C.white,4);for(let i=0;i<12;i++){const a=i*TAU/12;line(c,[[x+Math.cos(a)*r*.82,y+Math.sin(a)*r*.82],[x+Math.cos(a)*r*.94,y+Math.sin(a)*r*.94]],C.muted,2.5);}
  const a1=-Math.PI/2+t*.6,a2=-Math.PI/2+t*.05;line(c,[[x,y],[x+Math.cos(a1)*r*.72,y+Math.sin(a1)*r*.72]],C.white,3.5);line(c,[[x,y],[x+Math.cos(a2)*r*.48,y+Math.sin(a2)*r*.48]],C.yellow,5);circle(c,x,y,5,C.yellow);}

// ── still layers and sprites (drawn once, then reused every frame) ─────────
const store={},once=(key,make)=>store[key]||(store[key]=make());
function canvasOf(w,h,k,paint){const e=document.createElement('canvas');e.width=Math.ceil(w*k);e.height=Math.ceil(h*k);const g=e.getContext('2d');g.scale(k,k);g.lineCap=g.lineJoin='round';paint(g,w,h);return e;}
const smooth=u=>{u=clamp(u);return u*u*(3-2*u);};
const hexOf=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];};
const tint=(a,b,u)=>{const p=hexOf(a),q=hexOf(b);return '#'+p.map((v,i)=>Math.round(mix(v,q[i],clamp(u))).toString(16).padStart(2,'0')).join('');};
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let r=Math.imul(seed^seed>>>15,1|seed);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
const fade=(c,a,fn)=>{if(a<=.01)return;c.save();c.globalAlpha*=Math.min(1,a);fn();c.restore();};
function stamp(c,im,x,y,w,h,a=1,rot=0){if(a<=.01)return;c.save();c.globalAlpha*=Math.min(1,a);c.translate(x,y);if(rot)c.rotate(rot);c.drawImage(im,-w/2,-h/2,w,h);c.restore();}
const glowDot=color=>once('glow'+color,()=>canvasOf(80,80,2,g=>{const q=g.createRadialGradient(40,40,0,40,40,40);q.addColorStop(0,rgba(color,.95));q.addColorStop(.4,rgba(color,.4));q.addColorStop(1,rgba(color,0));g.fillStyle=q;g.fillRect(0,0,80,80);}));
const halo=(c,x,y,r,color,a=.5)=>stamp(c,glowDot(color),x,y,r*2,r*2,a);

// Glucose: one yellow hexagon. r is the corner radius.
function sugar(c,x,y,r=11,a=1){stamp(c,once('sugar',()=>canvasOf(48,48,4,g=>{
  const p=new Path2D();for(let i=0;i<6;i++){const q=i*TAU/6+Math.PI/6;p[i?'lineTo':'moveTo'](24+Math.cos(q)*18,24+Math.sin(q)*18);}p.closePath();
  g.save();g.shadowColor='rgba(8,20,18,.8)';g.shadowBlur=9;g.fillStyle='#b07d10';g.fill(p);g.restore();
  const q=g.createRadialGradient(17,15,1,24,24,21);q.addColorStop(0,'#fffbd2');q.addColorStop(.4,C.yellow);q.addColorStop(1,'#c98f12');g.fillStyle=q;g.fill(p);g.strokeStyle='#fff3a8';g.lineWidth=2.2;g.stroke(p);g.strokeStyle='#8a5c06';g.lineWidth=.8;g.stroke(p);})),x,y,r*48/18,r*48/18,a);}
// Hormone: a round messenger with its own colour and a soft glow.
function messenger(c,x,y,color,a=1,r=8){halo(c,x,y,r*2.5,color,a*.55);stamp(c,once('msg'+color,()=>canvasOf(24,24,5,g=>{const q=g.createRadialGradient(8.5,8,.5,12,12,10);q.addColorStop(0,'#ffffff');q.addColorStop(.35,color);q.addColorStop(1,tint(color,'#0b1a15',.45));g.fillStyle=q;g.beginPath();g.arc(12,12,9.5,0,TAU);g.fill();g.strokeStyle=C.ink;g.lineWidth=1.2;g.stroke();})),x,y,r*2.5,r*2.5,a);}
// Human red cell: a biconcave disc seen at a slant, no nucleus. Dark red = little oxygen, never blue.
function redCell(c,x,y,r,ox,rot){const q=Math.round(clamp(ox)*6);stamp(c,once('rbc'+q,()=>canvasOf(48,34,4,g=>{const u=q/6;
  const o=g.createRadialGradient(18,10,1,24,17,22);o.addColorStop(0,tint('#b85d63','#ff9f95',u));o.addColorStop(.5,tint('#872534','#ea3d45',u));o.addColorStop(1,tint('#4a0f1a','#a51824',u));
  g.fillStyle=o;g.beginPath();g.ellipse(24,17,21,14,0,0,TAU);g.fill();g.strokeStyle=tint('#a8505a','#ffb0a8',u);g.lineWidth=1;g.stroke();
  const d=g.createRadialGradient(25,19,1,24,17,12);d.addColorStop(0,tint('#4c101c','#a81c28',u));d.addColorStop(.7,tint('#6b1a28','#cc2c36',u));d.addColorStop(1,rgba(tint('#872534','#ea3d45',u),0));g.fillStyle=d;g.beginPath();g.ellipse(24,17,12,7,0,0,TAU);g.fill();
  g.fillStyle='rgba(255,235,225,.42)';g.beginPath();g.ellipse(15,9.5,6,2,-.45,0,TAU);g.fill();})),x,y,r*2.3,r*1.63,1,rot);}

// ── shapes ─────────────────────────────────────────────────────────────────
function closed(pts){const p=new Path2D(),n=pts.length;p.moveTo(...pts[0]);for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}p.closePath();return p;}
// Smooth curve through the points, resampled to even steps, so motion along it has constant speed.
function curve(pts,step=4){const raw=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<14;k++){const u=k/14,u2=u*u,u3=u2*u;raw.push([0,1].map(m=>.5*(2*b[m]+(d[m]-a[m])*u+(2*a[m]-5*b[m]+4*d[m]-e[m])*u2+(3*b[m]-a[m]-3*d[m]+e[m])*u3)));}}raw.push(pts[pts.length-1]);
  const out=[raw[0]];let left=step;for(let i=1;i<raw.length;i++){let a=raw[i-1];const b=raw[i];let d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d>=left){const u=left/d;a=[mix(a[0],b[0],u),mix(a[1],b[1],u)];out.push(a);d-=left;left=step;}left-=d;}out.push(raw[raw.length-1]);return out;}
const pathOf=(key,pts)=>once('path'+key,()=>curve(pts));
function at(path,u){const f=clamp(u)*(path.length-1),i=Math.min(path.length-2,Math.floor(f)),k=f-i;return[mix(path[i][0],path[i+1][0],k),mix(path[i][1],path[i+1][1],k)];}
function ribbon(path,w0,w1,k,s){const p=new Path2D(),A=[],B=[];path.forEach((q,i)=>{const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,w=mix(w0,w1,i/(path.length-1))*.5,nx=-(b[1]-a[1])/L,ny=(b[0]-a[0])/L,x=q[0]-w*s,y=q[1]-w*s*.8;A.push([x+nx*w*k,y+ny*w*k]);B.push([x-nx*w*k,y-ny*w*k]);});A.concat(B.reverse()).forEach((q,i)=>p[i?'lineTo':'moveTo'](...q));p.closePath();return p;}
// A tapered round tube: a wall with thickness, then the dark blood space inside it.
function tube(c,path,w0,w1,wall=7){[['#5d2a30',1,0],['#8f4a50',.9,.05],['#c98084',.72,.14],['#e7aaa8',.5,.24]].forEach(([col,k,s])=>{c.fillStyle=col;c.fill(ribbon(path,w0,w1,k,s));});
  [['#3b0d15',1,0],['#64202b',.82,.05],['#84303b',.5,.12]].forEach(([col,k,s])=>{c.fillStyle=col;c.fill(ribbon(path,w0-wall*2,w1-wall*2,k,s));});}
// A cell with volume: shading, soft inner shadow, a membrane with thickness and a wet highlight.
function solidCell(c,pts,o){const path=closed(pts),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),x=(x0+x1)/2,y=(y0+y1)/2,r=Math.max(x1-x0,y1-y0)/2;
  c.save();c.shadowColor='rgba(8,12,12,.65)';c.shadowBlur=14;c.shadowOffsetY=5;c.fillStyle=o.dark;c.fill(path);c.restore();
  const g=c.createRadialGradient(x-r*.3,y-(y1-y0)*.28,r*.08,x,y,r*1.2);g.addColorStop(0,o.light);g.addColorStop(.5,o.mid);g.addColorStop(1,o.dark);c.fillStyle=g;c.fill(path);
  c.save();c.clip(path);for(const k of [1,.62,.34]){c.strokeStyle=rgba(o.dark,.3);c.lineWidth=26*k;c.stroke(path);}if(o.inside)o.inside();c.restore();
  c.strokeStyle=o.edge;c.lineWidth=6;c.stroke(path);c.strokeStyle=o.rim;c.lineWidth=3;c.stroke(path);
  c.save();c.clip(path);c.fillStyle='rgba(255,246,232,.16)';c.beginPath();c.ellipse(x-(x1-x0)*.16,y0+(y1-y0)*.1,(x1-x0)*.24,(y1-y0)*.04,-.05,0,TAU);c.fill();c.restore();return path;}
function nucleus(c,x,y,r){c.fillStyle='rgba(30,10,20,.4)';c.beginPath();c.ellipse(x+3,y+4,r+1,r*.94,0,0,TAU);c.fill();const g=c.createRadialGradient(x-r*.35,y-r*.35,r*.1,x,y,r*1.1);g.addColorStop(0,'#d9c8f5');g.addColorStop(.5,'#8b6bc0');g.addColorStop(1,'#3a2468');c.fillStyle=g;c.beginPath();c.ellipse(x,y,r,r*.93,0,0,TAU);c.fill();c.strokeStyle='#cdbcf0';c.lineWidth=2;c.stroke();
  c.strokeStyle='rgba(235,220,255,.25)';c.lineWidth=1.4;for(let i=0;i<5;i++){c.beginPath();c.arc(x+Math.cos(i*1.4)*r*.25,y+Math.sin(i*1.4)*r*.25,r*(.3+i%3*.12),i,i+2);c.stroke();}circle(c,x+r*.2,y+r*.12,r*.27,'#4c2a86','#a184dc',1);}

// ── blood vessel, cut open lengthwise ──────────────────────────────────────
// Slots for glucose keep a fixed place in the stream; n says how many of them are filled, so the
// picture shows the concentration itself. front (optional) = how far newly absorbed glucose has got.
function vessel(c,v,t,{n=10,base=99,front=null,speed=42,ox=.62,slots=26}={}){
  const {x0,x1,y,r}=v,W=x1-x0,id=[W,r].join('_');
  c.drawImage(once('lumen'+id,()=>canvasOf(W,2*r+20,2,g=>{const q=g.createLinearGradient(0,10,0,2*r+10);q.addColorStop(0,'#2f0a11');q.addColorStop(.22,'#5c1a25');q.addColorStop(.52,'#8a2c38');q.addColorStop(.8,'#5c1a25');q.addColorStop(1,'#2f0a11');g.fillStyle=q;g.fillRect(0,10,W,2*r);
    g.strokeStyle='rgba(255,190,180,.07)';g.lineWidth=2;for(let i=0;i<9;i++){const yy=16+i*(2*r-12)/8;g.beginPath();g.moveTo(0,yy);g.bezierCurveTo(W*.3,yy+5,W*.6,yy-5,W,yy);g.stroke();}})),x0,y-r-10,W,2*r+20);
  c.save();c.beginPath();c.rect(x0,y-r+3,W,2*r-6);c.clip();
  // Capillary: a red cell nearly fills the bore, so they pass one at a time, in single file and never overtaking.
  const bore=2*r-6,L=W+80,m=Math.max(1,Math.round(L/150)),rad=bore*.46;for(let i=0;i<m;i++){const x=x0-40+mod(i*L/m+t*speed,L);redCell(c,x,y+Math.sin(t*1.1+i*2)*1.2,rad,ox,Math.PI/2+Math.sin(i*2.1+t*.8)*.07);}
  const N=slots;for(let i=0;i<N;i++){const rank=(i*11)%N,x=x0-14+mod(i*(W+28)/N+t*speed*.9,W+28);let a=clamp(n-rank);if(front!==null&&rank>=base)a*=clamp((front-(x-x0))/60);a*=clamp((x-x0+14)/20)*clamp((x1+14-x)/20);sugar(c,x,y+(((i*7)%5)-2)/2*(r>30?r*.44:r*.36)+Math.sin(t*1.6+i)*2,r>30?10.5:9.5,a);}
  c.restore();
  // walls: flat lining cells with narrow gaps between them
  c.drawImage(once('wall'+id,()=>canvasOf(W,2*r+20,2,g=>{for(const top of [true,false]){const yy=top?7:2*r+5,rand=rng(top?5:9);for(let x=-20;x<W;x+=70){const p=new Path2D();p.roundRect(x+3,yy,64,8,4);const q=g.createLinearGradient(0,yy,0,yy+8);q.addColorStop(0,'#f3c0b8');q.addColorStop(.5,'#cf8485');q.addColorStop(1,'#8a4148');g.fillStyle=q;g.fill(p);g.strokeStyle='#5d2a30';g.lineWidth=1;g.stroke(p);const nx=x+22+rand()*22;g.fillStyle='#7d5aa8';g.strokeStyle='#cbb4ea';g.beginPath();g.ellipse(nx,yy+(top?3:5),9,4.6,0,0,TAU);g.fill();g.stroke();}}
    const q=g.createLinearGradient(0,15,0,r);q.addColorStop(0,'rgba(20,4,8,.55)');q.addColorStop(1,'rgba(20,4,8,0)');g.fillStyle=q;g.fillRect(0,15,W,10);})),x0,y-r-10,W,2*r+20);
}

// ── glycogen: glucose units held together in one store ─────────────────────
const lattice=(rows=9)=>once('lat'+rows,()=>{const out=[];for(let j=-4;j<=4;j++)for(let i=-6;i<=6;i++){const x=(i+(Math.abs(j)%2)*.5)*1.76,y=j*1.53;if(Math.abs(j)<=(rows-1)/2||(rows===2&&(j===0||j===1)))out.push([x,rows===2?y-.76:y]);}const k=rows===2?.45:1;return out.sort((a,b)=>Math.hypot(a[0]*k,a[1])-Math.hypot(b[0]*k,b[1]));});
const slotAt=(g,i)=>{const q=lattice(g.rows||9)[i];return[g.x+q[0]*g.r,g.y+q[1]*g.r];};
function store0(c,g,n,skip=null){if(n>0)halo(c,g.x,g.y,g.r*5,C.yellow,.2);for(let i=0;i<n;i++)if(!skip||!skip(i)){const p=slotAt(g,i);sugar(c,p[0],p[1],g.r);}}

// ── liver tissue: a plate of liver cells lying against the blood vessel ────
const blockPts=(x,y,a,b,rand)=>{const out=[],k=.86;for(const [u,v] of [[-1,-.55],[-k,-k-.04],[-.5,-1],[0,-1.01],[.5,-1],[k,-k-.04],[1,-.55],[1.015,0],[1,.55],[k,k+.04],[.5,1],[0,1.01],[-.5,1],[-k,k+.04],[-1,.55],[-1.015,0]])out.push([x+u*a+(rand()-.5)*5,y+v*b+(rand()-.5)*5]);return out;};
const LIVER={light:'#d98d76',mid:'#a2503f',dark:'#5c2320',edge:'#3c1415',rim:'#f0b9a2'},LIVER_IN={light:'#8f4a3e',mid:'#6b2f2b',dark:'#431a1b',edge:'#3c1415',rim:'#ffd0b8'};
function liverGeo([x,y,w,h]){const a=Math.min(138,w*.36),b=Math.min(142,h*.44),cx=x+w*.5,cy=y+h-b-13;return{a,b,cx,cy,bottom:cy+b,store:{x:cx+a*.34,y:cy-b*.02,r:11},dock:[-.72,-.5,-.28].map(k=>cx+a*k),gate:[.05,.25,.45,.65].map(k=>cx+a*k)};}
function liverTissue(c,vp){const g=liverGeo(vp),[X,Y,w,h]=vp,cx=g.cx-X,cy=g.cy-Y,{a,b}=g,im=once('liver'+w+'_'+h,()=>canvasOf(w,h,2,k=>{
    k.fillStyle='#2b1213';k.fillRect(0,0,w,h);const rand=rng(41),gran=(x,y,n,r)=>{for(let i=0;i<n;i++){const q=lattice()[i];k.globalAlpha=.75;sugar(k,x+q[0]*r,y+q[1]*r,r);k.globalAlpha=1;}};
    const plain=(x,y,nx,ny,gx,gy,n)=>solidCell(k,blockPts(x,y,a,b,rand),{...LIVER,inside(){for(let i=0;i<70;i++){k.fillStyle=i%3?'rgba(255,205,180,.16)':'rgba(60,15,20,.22)';k.beginPath();k.arc(x+(rand()-.5)*2*a,y+(rand()-.5)*2*b,1+rand()*2,0,TAU);k.fill();}for(let i=0;i<7;i++)CELL.drawMito(k,x+(rand()-.5)*1.6*a,y+(rand()-.5)*1.6*b,rand()*3,.085,0,0,false);nucleus(k,x+nx,y+ny,b*.2);gran(x+gx,y+gy,n,7);}});
    plain(cx-a-3,cy-2*b-7,10,b*.62,a*.55,b*.6,5);plain(cx+a+3,cy-2*b-7,-10,b*.62,-a*.5,b*.6,4);
    plain(cx-2*a-6,cy+4,a*.55,-b*.3,a*.62,b*.35,6);plain(cx+2*a+6,cy+4,-a*.55,-b*.34,-a*.62,b*.3,6);
    // bile canaliculi: the tiny green channels where liver cells meet
    for(const s of [-1,1]){k.fillStyle='#1c3a1c';k.beginPath();k.ellipse(cx+s*(a+3),cy-b*.2,6,11,0,0,TAU);k.fill();k.fillStyle='#8fae3c';k.beginPath();k.ellipse(cx+s*(a+3),cy-b*.2,3.4,8,0,0,TAU);k.fill();}
    // the cell in front is cut open
    solidCell(k,blockPts(cx,cy,a,b,rng(8)),{...LIVER_IN,inside(){
      for(let i=0;i<110;i++){k.fillStyle=i%3?'rgba(255,214,190,.13)':'rgba(30,6,10,.25)';k.beginPath();k.arc(cx+(rand()-.5)*2*a,cy+(rand()-.5)*2*b,.8+rand()*1.8,0,TAU);k.fill();}
      const nx=cx-a*.46,ny=cy-b*.36,nr=b*.25;for(let q=0;q<4;q++){const R=nr+9+q*8.5;for(const [col,wd] of [['rgba(24,40,70,.8)',6],[q%2?'#6fb7d6':'#9ad3e8',2.6]]){k.beginPath();for(let s=0;s<=30;s++){const u=s/30,an=mix(.15*Math.PI,1.12*Math.PI,u),R1=R+Math.sin(u*15+q)*2;k[s?'lineTo':'moveTo'](nx+Math.cos(an)*R1,ny+Math.sin(an)*R1);}k.strokeStyle=col;k.lineWidth=wd;k.stroke();}}
      nucleus(k,nx,ny,nr);
      for(const [u,v,r] of [[-.05,-.76,.3],[.3,-.74,-.2],[.68,-.72,.5],[.84,-.3,1.4],[-.82,.5,.3],[-.42,.62,-.3],[-.08,.7,.2],[.86,.5,1.2],[-.1,-.42,1]])CELL.drawMito(k,cx+a*u,cy+b*v,r,.13,0,0,false);}});
    // fine folds on the side facing the blood
    k.strokeStyle='#ffd0b8';k.lineWidth=2.4;for(let x=cx-a*.84;x<cx+a*.84;x+=7){k.beginPath();k.moveTo(x,cy+b);k.lineTo(x+1,cy+b+6);k.stroke();}}));
  c.drawImage(im,X,Y,w,h);return g;}

// ── muscle: a bundle of fibres; the front fibre is cut open ────────────────
function muscleGeo([x,y,w,h]){const R=Math.min(92,h*.4),fy=y+h-R-10,x0=x+w*.1;return{R,fy,bottom:fy+R,win:[x0+R*.62,fy-R*.68,x+w-(x0+R*.62)-16,R*1.36],store:{x:x+w*.56,y:fy,r:R>70?11:8.5,rows:R>70?3:2},dock:[.2,.27,.34].map(k=>x+w*k),gate:[.42,.5,.58,.66].map(k=>x+w*k)};}
function fibre(k,x0,x1,y,r,seed){const rand=rng(seed),g=k.createLinearGradient(0,y-r,0,y+r);[[0,'#5a1a22'],[.2,'#b54a50'],[.36,'#e58f88'],[.6,'#ab3c45'],[1,'#3f1018']].forEach(q=>g.addColorStop(...q));
  k.fillStyle=g;k.beginPath();k.rect(x0,y-r,x1-x0,2*r);k.fill();k.save();k.clip();k.lineWidth=2.4;for(let x=x0+6;x<x1+r;x+=8){k.strokeStyle='rgba(70,14,24,.28)';k.beginPath();k.ellipse(x,y,r*.32,r,0,Math.PI/2,Math.PI*1.5);k.stroke();}
  for(let i=0;i<(x1-x0)/120;i++){const nx=x0+70+i*120+rand()*30,ny=y+(rand()>.5?-1:1)*r*.72;k.fillStyle='#6d4b98';k.strokeStyle='#c7b0e8';k.lineWidth=1;k.beginPath();k.ellipse(nx,ny,12,3.8,0,0,TAU);k.fill();k.stroke();}k.restore();
  k.strokeStyle='#ffc4ba';k.lineWidth=1.6;k.beginPath();k.moveTo(x0,y-r);k.lineTo(x1,y-r);k.stroke();
  const f=k.createRadialGradient(x0-r*.1,y-r*.3,1,x0,y,r);f.addColorStop(0,'#f0a39c');f.addColorStop(1,'#a63d47');k.fillStyle=f;k.beginPath();k.ellipse(x0,y,r*.32,r,0,0,TAU);k.fill();k.save();k.clip();for(let j=-9;j<=9;j++)for(let i=-3;i<=3;i++){const s=r/8;k.fillStyle=(i+j)%2?'#7c2430':'#8f3039';k.beginPath();k.ellipse(x0+(i+(j&1)*.5)*s*.8,y+j*s*.95,s*.27,s*.4,0,0,TAU);k.fill();}k.restore();k.strokeStyle='#ffd3c8';k.lineWidth=2;k.beginPath();k.ellipse(x0,y,r*.32,r,0,0,TAU);k.stroke();}
function muscleTissue(c,vp,squeeze=0){const g=muscleGeo(vp),[X,Y,w,h]=vp,{R}=g,fy=g.fy-Y,x0=w*.1,[wx,wy,ww,wh]=[g.win[0]-X,g.win[1]-Y,g.win[2],g.win[3]];
  c.drawImage(once('mus'+w+'_'+h,()=>canvasOf(w,h,2,k=>{k.fillStyle='#241012';k.fillRect(0,0,w,h);const r=Math.min(46,R*.55);
    for(let row=2;row>=0;row--){const y=fy-R-r*.72-row*r*1.55;if(y>-r)for(const e of [0])fibre(k,x0+16+(row%2?34:62)+e,w+20,y,r,30+row);}
    k.strokeStyle='rgba(240,205,180,.35)';k.lineWidth=2;k.beginPath();k.moveTo(0,fy-R-3);k.lineTo(w,fy-R-3);k.stroke();
    fibre(k,x0,w+20,fy,R,7);k.save();k.shadowColor='rgba(0,0,0,.01)';const p=new Path2D();p.roundRect(wx,wy,ww,wh,wh*.3);const q=k.createLinearGradient(0,wy,0,wy+wh);q.addColorStop(0,'#2d0b12');q.addColorStop(.5,'#5a1b25');q.addColorStop(1,'#3a0f17');k.fillStyle=q;k.fill(p);k.restore();})),X,Y,w,h);
  // contractile threads: their bands draw closer when the muscle works
  const [gx,gy,gw,gh]=g.win;c.save();c.beginPath();c.roundRect(gx,gy,gw,gh,gh*.3);c.clip();
  const rods=once('rods'+ww+'_'+wh,()=>canvasOf(ww*1.2,wh,2,(k,W)=>{const lanes=g.store.rows===3?[.1,.25,.75,.9]:[.12,.28,.72,.88],rr=wh*.066;for(const u of lanes){const y=wh*u,q=k.createLinearGradient(0,y-rr,0,y+rr);q.addColorStop(0,'#8f2f3b');q.addColorStop(.35,'#f2aaa2');q.addColorStop(1,'#7a2230');k.fillStyle=q;k.fillRect(0,y-rr,W,rr*2);for(let x=0;x<W;x+=26){k.fillStyle='rgba(96,18,34,.72)';k.fillRect(x,y-rr,12,rr*2);k.fillStyle='#ffe1d6';k.fillRect(x+18.4,y-rr,1.8,rr*2);}}
    for(let i=0;i<W/90;i++)for(const u of [.38,.62])CELL.drawMito(k,30+i*90+(u>.5?44:0),wh*u,0,wh*.0009,0,0,false);}));
  c.drawImage(rods,gx-squeeze*gw*.02,gy,gw*1.2*(1-.09*squeeze),gh);c.restore();
  c.save();c.strokeStyle='#ffd3c8';c.lineWidth=3;c.beginPath();c.roundRect(gx,gy,gw,gh,gh*.3);c.stroke();c.restore();return g;}

// ── an ordinary body cell (the cutaway shared with the respiration lesson) ─
const cellAt=(cx,cy,k)=>(x,y)=>[cx+(x-CELL.CELL_C[0])*k,cy+(y-CELL.CELL_C[1])*k];
function bodyCell(c,cx,cy,k){const im=once('cell',()=>canvasOf(430,320,2.4,g=>{g.translate(215-CELL.CELL_C[0],160-CELL.CELL_C[1]);CELL.drawCell(g,1,0,true);}));c.drawImage(im,cx-215*k,cy-160*k,430*k,320*k);return cellAt(cx,cy,k);}
function cellGeo([x,y,w,h]){const k=1.0,cx=x+w*.55,cy=y+h-144*k-12,m=cellAt(cx,cy,k);return{cx,cy,k,bottom:cy+140*k,mitos:[0,3,10,6,1,11].map(i=>m(CELL.MITO_LIST[i][0],CELL.MITO_LIST[i][1])),dock:[-.52,-.38,-.24].map(q=>cx+196*k*q),gate:[-.08,0,.08,.16].map(q=>cx+196*k*q)};}

// A receptor: the cup on the cell surface that a hormone fits into.
function receptor(c,x,y,color,lit){c.save();c.translate(x,y);c.lineCap='round';for(const [col,w] of [[C.ink,9],[lit>.05?color:'#8fa79d',5]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(0,-14);c.lineTo(0,-5);c.moveTo(-9,7);c.quadraticCurveTo(-8,-4,0,-4);c.quadraticCurveTo(8,-4,9,7);c.stroke();}c.restore();if(lit>.05)halo(c,x,y,26,color,.5*lit);}

// ── shared stage: cause → effect, left to right ────────────────────────────
const LP=N_DIR+'liver_pancreas.png',KA=N_DIR+'kidneys_adrenals.png',HEART=N_DIR+'heart.png',ISLET=E_DIR+'islet.png',FOOD=G_DIR+'food_board.png';
const LP_BOX=[159,54,674,651],KA_BOX=[150,91,697,564],ISLET_CROP=[250,115,480,480];
// One run of T seconds, repeated. The veil hides the jump back to the beginning.
const runOf=(t,start,T)=>{const e=Math.max(0,t-(start||0)),tt=mod(e,T);return{tt,veil:1-Math.min(1,(T-tt)/.5,e<T?1:tt/.5)};};
const veilOver=(c,r,a)=>fade(c,a,()=>{c.fillStyle='#16332b';c.fillRect(...r);});
function strip(c,items,now,color){let x=32;const gap=24;items.forEach(([p,w,art],i)=>{const on=i===now,past=i<now;D.round(c,x,30,w,62,12,on?color:past?'#24483d':'#142c25',on?C.white:past?rgba(color,.75):C.edge);
    const pad=art?100:0;if(art)art(x+54,61);const rows=D.tr(p).split('\n').flatMap(q=>splitLines(c,q,w-pad-14,22)),y0=61-(rows.length-1)*13+8;rows.forEach((r,j)=>text(c,r,x+pad+(w-pad)/2-(art?4:0),y0+j*26,22,on?C.deep:past?C.white:C.muted,'center'));
    if(i<items.length-1)arrow(c,x+w+3,61,x+w+gap-3,61,i<now?color:C.edge,3.5);x+=w+gap;});}
// Blood-glucose gauge: a glass tube; the fill is relative, never a number.
function gauge(c,x,y,h,level,{title=true}={}){
  const w=52,cx=x+w/2,lv=clamp(level),ok=lv>.41&&lv<.6,fy=y+h-8-(h-16)*lv;
  if(title){const rows=D.tr(P('相對\n血糖','Relative\nglucose')).split('\n');rows.forEach((r,i)=>text(c,r,cx,y-42+i*27,22,C.yellow,'center'));}
  D.round(c,x,y,w,h,24,'#0c1f19','#7fa598');c.save();c.beginPath();c.roundRect(x+5,y+5,w-10,h-10,20);c.clip();
  const g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'#a8780c');g.addColorStop(.35,'#ffe97a');g.addColorStop(1,'#b8860f');c.fillStyle=g;c.fillRect(x,fy,w,y+h-fy);c.fillStyle='#fff6bf';c.beginPath();c.ellipse(cx,fy,w/2-5,5,0,0,TAU);c.fill();c.restore();
  D.round(c,x-7,y+h*.41,w+14,h*.18,8,ok?'rgba(74,222,128,.34)':'rgba(74,222,128,.12)',C.green);
  D.round(c,x+10,y+12,5,h-24,3,'rgba(255,255,255,.2)');
  const tag=(p,yy,col)=>{const tw=measure(c,p,22)+14;D.round(c,cx-tw/2,yy-15,tw,30,9,'rgba(11,26,21,.86)');text(c,p,cx,yy+8,22,col,'center');};
  tag(P('適當','normal'),y+h*.5,C.green);tag(P('高','high'),y+26,lv>.62?C.yellow:C.muted);tag(P('低','low'),y+h-26,lv<.38?C.yellow:C.muted);
}
// The islet window: the teacher's illustration, with the cells that release this hormone lighting up.
const ISLET_CELLS={ins:[[.42,.42],[.55,.36],[.48,.52],[.6,.5],[.38,.56],[.52,.64],[.44,.7],[.62,.62]],glu:[[.33,.36],[.66,.36],[.3,.6],[.62,.72],[.46,.29],[.38,.74]]};
function isletWindow(c,IX,IY,R,kind,lit,t){
  c.save();c.beginPath();c.arc(IX,IY,R,0,TAU);c.fillStyle='#2a1420';c.fill();c.clip();crop(c,ISLET,ISLET_CROP,[IX-R,IY-R,2*R,2*R]);
  const col=kind==='ins'?INS:GLU;ISLET_CELLS[kind].forEach(([u,v],i)=>{const x=IX-R+u*2*R,y=IY-R+v*2*R,p=lit*(.72+.28*Math.sin(t*4+i*1.7));halo(c,x,y,R*.2,col,p);if(p>.05)circle(c,x,y,R*.075,rgba(col,.75*p),rgba('#ffffff',.6*p),1.2);});c.restore();
  circle(c,IX,IY,R,null,C.yellow,4);}
const isletCell=(IX,IY,R,kind,i)=>{const q=ISLET_CELLS[kind][i%ISLET_CELLS[kind].length];return[IX-R+q[0]*2*R,IY-R+q[1]*2*R];};
// Venule that carries the hormone from the gland window down into the vessel.
function venule(c,key,pts){const p=pathOf('ven'+key,pts);c.save();c.lineCap='butt';tube(c,p,22,30,5);c.restore();return p;}
function tissueFrame(c,vp,fn){c.save();c.beginPath();c.rect(...vp);c.clip();const g=fn();c.restore();return g;}

// ── Tab 1: food → gut → blood → cell ───────────────────────────────────────
const VIL_SRC=[96,112,742,404];
function villusView(c,t,dst){const off=once('villusCanvas',()=>{const e=document.createElement('canvas');e.width=960;e.height=600;return e;}),g=off.getContext('2d'),step=Math.round(t*30);
  // the shared view's label leaders are left out here, because its labels are not used
  if(!off.quiet){off.quiet=true;const draw=g.stroke;g.stroke=function(...a){if(!/, 0\.53/.test(this.strokeStyle))draw.apply(this,a);};}
  // same rule for the villus capillaries: enlarge the shared view's red cells to fill the bore (loop: r 6.4, zoom: r 8.4)
  if(!off.bigCells){off.bigCells=true;const oval=g.ellipse;g.ellipse=function(x,y,rx,ry,...a){if(x===0&&y===0&&Math.abs(ry-rx*.69)<1e-6){if(rx>5.8&&rx<7.1)this.scale(1.45,1.95);else if(rx>7.6&&rx<9.3)this.scale(1.5,2.9);}return oval.call(this,x,y,rx,ry,...a);};}
  if(off.step!==step){off.step=step;g.setTransform(1,0,0,1,0,0);window.HumanTransportExchanges.draw(g,{exchange:'intestine',substance:'glucose'},t,{...D,tr:()=>'',hit(){},status(){}});}
  c.save();c.beginPath();c.roundRect(...dst,14);c.clip();c.drawImage(off,...VIL_SRC,...dst);c.restore();}
function drawFuel(c,s,t){
  panel(c,20,20,222,560);panel(c,254,20,686,560);
  // food → mouth → gullet → intestine: the starch chain comes apart
  place(c,FOOD,36,30,190,112);
  const BK=.545,BX=44,BY=150,BC=[60,0,320,620];crop(c,T_DIR+'body_digestive.png',BC,[BX,BY,BC[2]*BK,BC[3]*BK]);
  const b=(x,y)=>[BX+(x-BC[0])*BK,BY+(y-BC[1])*BK],gut=[...b(148,425),148*BK,130*BK];
  const way=pathOf('gullet',[[148,112],[134,150],b(218,92),b(218,180),b(218,300),b(232,360),b(196,430)]);
  for(let i=0;i<2;i++){const u=mod(t/8+i/2),e=clamp(u/.62),d=clamp((u-.62)/.38);if(d<=0)for(let k=0;k<5;k++){const q=at(way,e*.94-(4-k)*.034+.06);sugar(c,q[0]+(k%2?3:-3),q[1],6.5,clamp(u*12));}
    else for(let k=0;k<5;k++){const q=at(way,1-(4-k)*.034),a=k*TAU/5+1,rr=smooth(d)*24;sugar(c,q[0]+Math.cos(a)*rr+smooth(d)*10,q[1]+Math.sin(a)*rr*.8+smooth(d)*8,6.5,clamp((1-d)*3));}}
  dashedBox(c,gut);wrap(c,P('澱粉在消化道變成葡萄糖','Starch is digested to glucose'),38,524,196,22,C.yellow);
  const VD=[268,34,466,254];villusView(c,t,VD);
  const SX=VD[2]/VIL_SRC[2],SY=VD[3]/VIL_SRC[3],vx=x=>VD[0]+(x-VIL_SRC[0])*SX,vy=y=>VD[1]+(y-VIL_SRC[1])*SY;
  c.save();c.setLineDash([7,6]);line(c,[[gut[0]+gut[2],gut[1]],[VD[0],VD[1]+8]],rgba(C.yellow,.55),2);line(c,[[gut[0]+gut[2],gut[1]+gut[3]],[VD[0],VD[1]+VD[3]-4]],rgba(C.yellow,.55),2);c.restore();
  // the capillary of the villus empties into the vessel below
  const V={x0:256,x1:938,y:322,r:27},drain=pathOf('drain',[[vx(555),vy(498)-12],[vx(555),vy(498)+6],[vx(555)+10,V.y-6]]);
  c.save();c.beginPath();c.rect(256,22,682,556);c.clip();vessel(c,V,t,{n:13,slots:22,speed:46,ox:.6});tube(c,drain,28,34,5);
  for(let i=0;i<2;i++){const u=mod(t/1.6+i/2),q=at(drain,u);sugar(c,q[0],q[1],8.5,Math.min(1,u*5,(1-u)*5));}c.restore();
  text(c,P('小腸絨毛','Villi of the'),748,64,22,C.white);if(D.tr(['zh','en'])==='en')text(c,'small intestine',748,92,22,C.white);
  wrap(c,P('葡萄糖穿過上皮細胞，進入血液','Glucose crosses the lining into blood'),748,132,186,22,C.yellow);
  text(c,P('血液','Blood'),928,284,22,'#ff9a9e','right');
  if(s.delivery){
    const CC=[404,470],K=.68,m=bodyCell(c,CC[0],CC[1],K),M0=m(...CELL.MITO_LIST[0]),MW=[606,372,318,132],T=6;
    const go=pathOf('fuel-in',[[348,V.y+4],[392,V.y+8],[420,V.y+38],m(478,262),[M0[0]-4,M0[1]-3]]);
    const mb=[M0[0]-15,M0[1]-11,30,22];
    c.save();c.beginPath();c.roundRect(...MW,14);c.fillStyle='#143c32';c.fill();c.clip();const ph=[0,1,2].map(i=>mod(t/T+i/3)),burn=Math.max(...ph.map(u=>u>.68?Math.sin(clamp((u-.68)/.3)*Math.PI):0));
    if(burn>0)halo(c,MW[0]+176,MW[1]+66,150,C.yellow,.35*burn);CELL.drawMito(c,MW[0]+176,MW[1]+66,-.05,.8,t,burn,true);
    for(const u of ph){if(u>.44&&u<=.7){const v=(u-.44)/.26;sugar(c,mix(MW[0]-14,MW[0]+168,smooth(v)),MW[1]+mix(46,62,v),13,clamp((1-v)*4));}
      if(u>.7)for(let k=0;k<3;k++){const v=(u-.7)/.3,a=[-.55,.02,.6][k];bolt(c,MW[0]+176+Math.cos(a)*mix(24,150,v),MW[1]+66+Math.sin(a)*mix(24,96,v),13,Math.min(1,v*6,(1-v)*4));}}
    c.restore();D.round(c,...MW,14,null,C.yellow);
    dashedBox(c,mb,C.yellow,2.4);connectors(c,mb,MW,.6);
    for(let i=0;i<3;i++){const u=mod(t/T+i/3);if(u<.46){const v=u/.46,q=at(go,v);sugar(c,q[0],q[1],mix(10,6,v),Math.min(1,v*8,(1-v)*8));}}
    text(c,P('細胞','Cell'),264,380,22,'#8ce8c8');text(c,P('粒線體（放大）','Mitochondrion (enlarged)'),MW[0],532,22,C.orange);
    text(c,P('葡萄糖被利用，釋出能量','Glucose is used; energy out'),MW[0],563,22,C.green);
  }else{
    const cols=[[P('太少','Too little'),2.6,C.muted],[P('適當','Suitable'),7,C.green],[P('太多','Too much'),14.5,C.muted]];
    text(c,P('把血管放大比一比：血中的葡萄糖濃度','Enlarged blood: compare glucose levels'),272,388,22,C.yellow);
    cols.forEach(([p,n,col],i)=>{const x=272+i*222,ok=i===1,v={x0:x,x1:x+208,y:450,r:42};c.save();c.beginPath();c.roundRect(x,402,208,96,18);c.clip();vessel(c,v,t,{n,slots:16,speed:30,ox:.6});if(!ok){c.fillStyle='rgba(11,26,21,.3)';c.fillRect(x,402,208,96);}c.restore();D.round(c,x,402,208,96,18,null,col);if(ok)D.round(c,x-4,398,216,104,21,null,rgba(C.green,.5+.4*Math.sin(t*2.4)));text(c,p,x+104,528,22,col,'center');});
    text(c,P('維持在適當範圍就好，不是越高越好','Kept in range: higher is not better'),605,564,22,C.white,'center');
  }
}

// ── Tabs 2–3: islet → hormone → liver, muscle or cell → back in range ──────
const RT=18,RV={x0:22,x1:824,y:486,r:34},RVP=[322,104,502,350],RI=[226,352,76];
const TARGET_NAME={liver:P('肝臟組織（放大）','Liver tissue (enlarged)'),muscle:P('肌肉纖維（放大）','Muscle fibres (enlarged)'),cell:P('身體細胞（放大）','Body cell (enlarged)')};
const geoOf={liver:liverGeo,muscle:muscleGeo,cell:cellGeo};
// Glucose moves one unit at a time: unit j starts at 6.9 + .5j s. Up = stored or used, down = released.
const UNITS=10,unitAt=(tt,j)=>clamp((tt-6.9-j*.5)/1.9);
const mealLevel=tt=>.5+.33*smooth((tt-.6)/2.8)-.33*smooth((tt-7.4)/6);
const fastLevel=tt=>.5-.3*smooth((tt-.6)/2.8)+.3*smooth((tt-7.8)/6);
function hormones(c,tt,key,start,geo,V,gland,color,{n=13,dock=true}={}){
  // start(i) = a cell in the gland; each messenger leaves at 3.4 + .5i s and needs 3.2 s to arrive
  const lit=[0,0,0];
  for(let i=0;i<n;i++){const u=(tt-3.4-i*.5)/3.2;if(u<=0)continue;const k=i%3,lane=V.y+[-9,5,14][k],end=dock?[[geo.dock[k]-34,lane],[geo.dock[k]-4,V.y-V.r+4],[geo.dock[k],geo.bottom+8]]:[[V.x1+30,lane]];
    const p=pathOf(key+i,[start(i),...gland,[gland[gland.length-1][0]+34,lane],...end]);
    if(u<1){const q=at(p,u);messenger(c,q[0],q[1],color,Math.min(1,u*8));}else if(dock&&u<1.5){lit[k]=Math.max(lit[k],1-(u-1)*2);messenger(c,geo.dock[k],geo.bottom+8,color,(1.5-u)*3,7);}}
  return lit;}
function drawRegulate(c,s,t,kind){
  const meal=kind==='meal',dest=meal?s.dest:s.inspect,{tt,veil}=runOf(t,s.start,RT),level=meal?mealLevel(tt):fastLevel(tt),color=meal?INS:GLU,hk=meal?'ins':'glu',own=!meal&&dest==='muscle';
  const now=tt<3?0:tt<6.6?1:tt<13.9?2:3;
  panel(c,20,20,920,560);
  const last=own?P('留給肌肉自己用','The muscle keeps it'):P('回到適當範圍','Back in the normal range');
  strip(c,meal?[[P('吃完飯\n血糖升高','After food:\nit rises'),248,(x,y)=>place(c,FOOD,x-46,y-27,92,54)],[P('胰島分泌胰島素','Islet releases insulin'),192],[dest==='liver'?P('肝臟接成肝糖','Liver stores glycogen'):dest==='muscle'?P('肌肉接成肝糖','Muscle stores glycogen'):P('細胞取用葡萄糖','Cells take in glucose'),192],[last,192]]
    :[[P('沒吃東西\n血糖下降','No food: glucose falls'),248,(x,y)=>clock(c,x-4,y,26,t)],[P('胰島分泌升糖素','Islet releases glucagon'),192],[own?P('肌肉活動時\n分解肝糖','Working muscle breaks glycogen'):P('肝糖分解成葡萄糖','Liver glycogen breaks down'),192],[last,192]],now,color);
  c.save();c.beginPath();c.rect(22,102,802,430);c.clip();
  c.fillStyle='#12291f';c.fillRect(22,102,300,360);
  // organ → islet window
  const k=.255,OX=38,OY=106,o=(x,y)=>[OX+(x-LP_BOX[0])*k,OY+(y-LP_BOX[1])*k];crop(c,LP,LP_BOX,[OX,OY,LP_BOX[2]*k,LP_BOX[3]*k]);
  const [IX,IY,R]=RI,pb=[...o(545,340),36,30];dashedBox(c,pb,C.yellow,2.6);c.save();c.setLineDash([7,6]);line(c,[[pb[0],pb[1]+30],[IX-R*.98,IY-R*.2]],rgba(C.yellow,.6),2);line(c,[[pb[0]+36,pb[1]+30],[IX+R*.55,IY-R*.84]],rgba(C.yellow,.6),2);c.restore();
  // target tissue
  const geo=geoOf[dest](RVP),work=own&&tt>6.4&&tt<14?.5+.5*Math.sin(t*5):0;let cellMap=null;
  tissueFrame(c,RVP,()=>{if(dest==='liver')liverTissue(c,RVP);else if(dest==='muscle')muscleTissue(c,RVP,work);else{const g=c.createRadialGradient(573,280,40,573,280,330);g.addColorStop(0,'#1b4538');g.addColorStop(1,'#0f2620');c.fillStyle=g;c.fillRect(...RVP);cellMap=bodyCell(c,geo.cx,geo.cy,geo.k);}});
  c.strokeStyle=C.edge;c.lineWidth=2;line(c,[[322,102],[322,453]],C.edge,2);
  if(dest==='liver'){const lb=[...o(655,120),24,20];dashedBox(c,lb,C.yellow,2.4);c.save();c.setLineDash([7,6]);line(c,[[lb[0]+24,lb[1]],[322,104]],rgba(C.yellow,.6),2);line(c,[[lb[0]+24,lb[1]+20],[322,300]],rgba(C.yellow,.6),2);c.restore();}
  // blood
  const n=Math.round(level*24*10)/10,base=12;vessel(c,RV,t,{n,base,front:meal&&tt<5?tt/3.2*RV.x1:null});
  const lit=clamp((tt-2.7)/.7)*clamp((11.4-tt)/1.6);isletWindow(c,IX,IY,R,hk,lit,t);
  const vx=IX-R*.24;venule(c,'islet',[[vx,IY+R*.86],[vx-3,IY+R+10],[vx+6,RV.y-16]]);
  // stored glucose
  const done=[...Array(UNITS).keys()].map(j=>unitAt(tt,j)),START=meal?4:14;
  if(dest!=='cell'){const gone=j=>!meal&&j>=START-UNITS&&done[START-1-j]>0;store0(c,geo.store,START,gone);}
  const recep=own?null:geo;if(recep)geo.dock.forEach((x,i)=>receptor(c,x,geo.bottom+4,color,0));
  const seen=hormones(c,tt,kind+dest+'h',i=>isletCell(IX,IY,R,hk,i),geo,RV,[[IX+R*.1,IY+R*.45],[vx,IY+R*.86],[vx-3,IY+R+10],[vx+4,RV.y-20]],color,{dock:!own});
  if(recep)geo.dock.forEach((x,i)=>{if(seen[i]>0)receptor(c,x,geo.bottom+4,color,seen[i]);});
  done.forEach((u,j)=>{if(u<=0)return;const gx=geo.gate[j%4],bl=RV.y-RV.r;
    if(meal){const to=dest==='cell'?geo.mitos[j%6]:slotAt(geo.store,START+j),p=pathOf('in'+dest+j,[[gx-58,RV.y+4],[gx-20,RV.y-4],[gx,bl-2],[gx+(to[0]-gx)*.35,mix(geo.bottom,to[1],.42)],to]),e=smooth(u),q=at(p,e);
      if(dest==='cell'){if(u<1)sugar(c,q[0],q[1],11,Math.min(1,u*8));const v=clamp((tt-6.9-j*.5-1.9)/1.5);if(u>=1&&v<1){halo(c,to[0],to[1],34,C.yellow,.8*(1-v));bolt(c,to[0]+8,to[1]-10-26*v,14,(1-v)*1.6);}}
      else{sugar(c,q[0],q[1],geo.store.r,Math.min(1,u*8));const v=clamp((tt-6.9-j*.5-1.9)/.6);if(u>=1&&v<1)halo(c,to[0],to[1],24,C.yellow,.8*(1-v));}}
    else{const from=slotAt(geo.store,START-1-j);if(own){const m=[from[0]+(j%2?-1:1)*(70+j*9),geo.fy+(j%2?-1:1)*geo.R*.36],p=pathOf('own'+j,[from,[from[0]+(j%2?-26:26),geo.fy+(j%2?-6:6)],m]),q=at(p,smooth(u));if(u<1)sugar(c,q[0],q[1],geo.store.r,Math.min(1,(1-u)*8));const v=clamp((tt-6.9-j*.5-1.9)/1.6);if(u>=1&&v<1){halo(c,m[0],m[1],34,C.yellow,.8*(1-v));bolt(c,m[0],m[1]-6,15,(1-v)*1.8);}}
      else{const p=pathOf('out'+dest+j,[from,[mix(from[0],gx,.7),mix(from[1],geo.bottom,.55)],[gx,bl-2],[gx+24,RV.y-6],[gx+150,RV.y+2]]),q=at(p,smooth(u));sugar(c,q[0],q[1],geo.store.r,Math.min(1,(1-u)*6));}}});
  // names
  pill(c,P('胰臟','Pancreas'),32,280,{anchor:o(560,425),color:C.white,minX:32,maxX:168});
  pill(c,P('胰島','Islet'),32,368,{anchor:[IX-R*.42,IY+6],color:C.yellow,minX:32});
  text(c,P('血液','Blood'),40,444,22,'#ff9a9e');
  pill(c,TARGET_NAME[dest],336,112,{color:C.white,minX:332,maxX:814});
  if(dest!=='cell'){const sp=slotAt(geo.store,3);pill(c,P('肝糖','Glycogen'),720,dest==='liver'?176:206,{anchor:[geo.store.x+(dest==='liver'?26:20),geo.store.y-(dest==='liver'?20:14)],color:C.yellow,maxX:814});}
  else pill(c,P('粒線體','Mitochondrion'),720,402,{anchor:cellMap(556,410),color:C.orange,maxX:814});
  veilOver(c,[22,102,802,430],veil);c.restore();
  legendRow(c,[[(x,y)=>messenger(c,x,y,color),meal?P('胰島素','Insulin'):P('升糖素','Glucagon')],[(x,y)=>sugar(c,x,y,10),P('葡萄糖','Glucose')]],40,564);
  const say=meal?[P('小腸把葡萄糖送進血液','The gut sends glucose into blood'),P('胰島素順著血液送到全身','Insulin travels in the blood'),dest==='cell'?P('葡萄糖進細胞，用來釋出能量','Glucose enters cells for energy'):P('葡萄糖離開血液，接成肝糖','Glucose leaves blood: glycogen'),P('血糖回來了，胰島素變少','Back in range: less insulin')]
    :[P('細胞一直在用血中的葡萄糖','Cells keep using blood glucose'),own?P('升糖素流過，肌肉沒有反應','Glucagon passes; no response'):P('升糖素順著血液送到肝臟','Glucagon travels in the blood'),own?P('葡萄糖留在肌肉裡，不進血液','Glucose stays in the muscle'):P('肝糖拆開，葡萄糖回到血液','Glucose returns to the blood'),own?P('補血糖的是肝臟，不是肌肉','The liver refills blood glucose'):P('血糖回來了，升糖素變少','Back in range: less glucagon')];
  text(c,say[now],816,564,22,C.white,'right');
  // gauge column
  if(own){D.round(c,834,112,100,310,14,'#12291f',C.edge);crop(c,LP,[159,54,625,430],[841,124,86,59]);wrap(c,P('血糖由肝臟補充','Blood glucose comes from the liver'),842,216,80,22,C.white);}
  else gauge(c,860,160,390,level);
}

// ── Tab 4: adrenaline mobilises fuel ───────────────────────────────────────
const SV={x0:22,x1:938,y:486,r:34},SL=[322,104,290,350],SM=[622,290,316,164],ST=18;
function adrenalWindow(c,IX,IY,R,lit,t){const im=once('adrenal'+R,()=>canvasOf(2*R,2*R,3,k=>{
    const kg=k.createRadialGradient(R*.8,R*2.2,4,R,R*2.7,R*1.7);kg.addColorStop(0,'#d98570');kg.addColorStop(.6,'#a04c3e');kg.addColorStop(1,'#6b2a26');k.fillStyle=kg;k.beginPath();k.ellipse(R*.95,R*2.75,R*1.45,R*1.4,0,0,TAU);k.fill();k.strokeStyle='#f0b09a';k.lineWidth=2;k.stroke();
    // the gland, cut open: golden outer layer, dark red core
    const shape=q=>closed([[-.02,-.72],[.24,-.34],[.52,.02],[.8,.36],[.52,.47],[.1,.4],[-.32,.5],[-.72,.42],[-.6,.14],[-.34,-.26]].map(([x,y])=>[R+x*R*q,R*.98+y*R*q+(1-q)*R*.12]));
    const o=shape(1),g=k.createLinearGradient(0,R*.3,0,R*1.5);g.addColorStop(0,'#ffd98a');g.addColorStop(.6,'#e0a03a');g.addColorStop(1,'#a56a1c');k.save();k.shadowColor='rgba(10,10,10,.6)';k.shadowBlur=9;k.shadowOffsetY=4;k.fillStyle=g;k.fill(o);k.restore();
    k.save();k.clip(o);const rand=rng(3);for(let i=0;i<260;i++){const x=rand()*2*R,y=rand()*2*R;k.fillStyle=i%2?'rgba(255,236,170,.55)':'rgba(150,88,20,.35)';k.beginPath();k.arc(x,y,1.2+rand()*2.6,0,TAU);k.fill();}k.restore();k.strokeStyle='#fff0c4';k.lineWidth=2;k.stroke(o);
    const m=shape(.56),q=k.createRadialGradient(R*.9,R*.95,2,R,R*1.05,R*.6);q.addColorStop(0,'#c9686a');q.addColorStop(1,'#6e2434');k.fillStyle=q;k.fill(m);k.save();k.clip(m);for(let i=0;i<90;i++){k.fillStyle=i%3?'rgba(255,190,200,.22)':'rgba(60,10,30,.35)';k.beginPath();k.arc(rand()*2*R,rand()*2*R,1.5+rand()*2,0,TAU);k.fill();}k.restore();k.strokeStyle='#f3a9b4';k.lineWidth=1.6;k.stroke(m);}));
  c.save();c.beginPath();c.arc(IX,IY,R,0,TAU);c.fillStyle='#16241f';c.fill();c.clip();c.drawImage(im,IX-R,IY-R,2*R,2*R);
  [[-.12,0],[.1,.1],[-.2,.2],[.26,.24],[.02,.24]].forEach(([u,v],i)=>halo(c,IX+u*R,IY+v*R,R*.24,ADR,lit*(.55+.3*Math.sin(t*5+i))));c.restore();circle(c,IX,IY,R,null,C.yellow,4);}
function heartBeat(c,x,y,h,t,rate){const p=mod(t*rate),b=p<.16?Math.sin(p/.16*Math.PI):p>.26&&p<.42?.55*Math.sin((p-.26)/.16*Math.PI):0,im=pic(HEART);if(!im)return;const k=h/im.naturalHeight,w=im.naturalWidth*k;if(b>0)halo(c,x,y+h*.08,h*.62,'#ff5a5f',.3*b);c.save();c.translate(x,y);c.scale(1-.055*b,1-.045*b);c.drawImage(im,-w/2,-h/2,w,h);c.restore();}
function ground(c,x0,x1,y,t,speed){const g=c.createLinearGradient(0,y-4,0,y+20);g.addColorStop(0,'#6f8f5a');g.addColorStop(1,'#2a4a35');c.fillStyle=g;c.fillRect(x0,y-3,x1-x0,24);c.save();c.beginPath();c.rect(x0,y-3,x1-x0,24);c.clip();for(let i=0;i<8;i++){const x=x1+30-mod(t*speed+i*52,x1-x0+60);line(c,[[x,y+9],[x+20,y+9]],'rgba(242,236,217,.55)',3);}c.restore();}
function drawStress(c,s,t){
  const fast=s.demand,{tt,veil}=runOf(t,s.start,ST),now=fast?(tt<3?0:tt<6.6?1:tt<9.4?2:3):99;
  panel(c,20,20,920,560);
  if(fast)strip(c,[[P('突然要跑起來','Suddenly you must run'),205],[P('腎上腺分泌\n腎上腺素','Adrenals release adrenaline'),210],[P('肝臟分解肝糖','Liver breaks down glycogen'),205],[P('肌肉得到燃料','Muscles get more fuel'),205]],now,ADR);
  else strip(c,[[P('平常休息時','At rest'),205],[P('腎上腺素很少','Little adrenaline'),210],[P('肝臟少量供應','Liver supplies a little'),205],[P('細胞仍在用','Cells still use it'),205]],99,C.green);
  c.save();c.beginPath();c.rect(22,102,916,430);c.clip();c.fillStyle='#12291f';c.fillRect(22,102,300,360);
  const k=.262,OX=36,OY=108,o=(x,y)=>[OX+(x-KA_BOX[0])*k,OY+(y-KA_BOX[1])*k];crop(c,KA,KA_BOX,[OX,OY,KA_BOX[2]*k,KA_BOX[3]*k]);
  const [IX,IY,R]=RI,ab=[...o(262,86),44,42];dashedBox(c,ab,C.yellow,2.6);c.save();c.setLineDash([7,6]);line(c,[[ab[0],ab[1]+42],[IX-R*.96,IY-R*.28]],rgba(C.yellow,.6),2);line(c,[[ab[0]+44,ab[1]+42],[IX+R*.3,IY-R*.95]],rgba(C.yellow,.6),2);c.restore();
  const lg=liverGeo(SL),mg=muscleGeo(SM),run=fast?smooth((tt-.2)/1):0,push=fast?smooth((tt-9)/1.5)*clamp((ST-tt)/.8):0;
  tissueFrame(c,SL,()=>liverTissue(c,SL));tissueFrame(c,SM,()=>muscleTissue(c,SM,fast?(.5+.5*Math.sin(t*9))*Math.max(.45*run,push):0));
  // scene: 瑪爾斯 and the heart
  const SC=[622,104,316,176];c.save();c.beginPath();c.rect(...SC);c.clip();const sky=c.createLinearGradient(0,104,0,280);sky.addColorStop(0,'#1d4a4a');sky.addColorStop(1,'#2d5a48');c.fillStyle=sky;c.fillRect(...SC);ground(c,622,938,262,t,fast?190:0);
  const im=pic(MARCH+(fast?'running.png':'reading.png'));if(im){const src=fast?[0,0,357,349]:[143,34,198,345],h=fast?146:138,w=src[2]*h/src[3],x=fast?792:832;c.fillStyle='rgba(8,24,18,.35)';c.beginPath();c.ellipse(x+w*(fast?.72:.5),264,fast?34:46,5,0,0,TAU);c.fill();c.drawImage(im,...src,x-(fast?8:0),264-h,w,h);}
  c.restore();heartBeat(c,690,164,108,t,fast?2.3:1.05);text(c,fast?P('心跳加快','Beats faster'):P('心跳一般','Usual beat'),630,246,22,fast?'#ffb3cf':C.white);
  line(c,[[322,102],[322,453]],C.edge,2);line(c,[[617,102],[617,453]],C.edge,2);line(c,[[622,285],[938,285]],C.edge,2);
  vessel(c,SV,t,{n:fast?mix(11,14,smooth((tt-7.5)/3)):11,speed:fast?82:34,slots:30,ox:.7});
  adrenalWindow(c,IX,IY,R,fast?clamp((tt-2.7)/.7):.12,t);const vx=IX-R*.24;venule(c,'islet',[[vx,IY+R*.86],[vx-3,IY+R+10],[vx+6,SV.y-16]]);
  const START=fast?16:14,OUT=fast?12:4,g0=fast?7:3,gd=fast?.62:2.8,uu=j=>clamp((tt-g0-j*gd)/4.6);
  store0(c,lg.store,START,j=>j>=START-OUT&&uu(START-1-j)>0);
  lg.dock.forEach(x=>receptor(c,x,lg.bottom+4,ADR,0));mg.dock.slice(1,2).forEach(x=>receptor(c,x-14,mg.bottom+2,ADR,0));
  const gland=[[vx,IY+R*.5],[vx,IY+R*.86],[vx-3,IY+R+10],[vx+4,SV.y-20]],src=i=>[IX+[-.12,.1,-.2,.26,.02][i%5]*R,IY+[0,.1,.2,.24,.24][i%5]*R];
  const seen=hormones(c,tt,'adr'+fast,src,lg,SV,gland,ADR,{n:fast?20:2});
  if(fast)for(let i=0;i<8;i++){const u=(tt-4.1-i*1.25)/4.4,q=at(pathOf('adrm'+i,[src(i),...gland,[vx+60,SV.y+16],[mg.dock[1]-60,SV.y+14],[mg.dock[1]-14,SV.y-SV.r],[mg.dock[1]-14,mg.bottom+6]]),u);if(u>=.96&&u<1.3)receptor(c,mg.dock[1]-14,mg.bottom+2,ADR,(1.3-u)*3);if(u>0&&u<1.12)messenger(c,q[0],q[1],ADR,Math.min(1,u*8,(1.12-u)*8));}
  lg.dock.forEach((x,i)=>{if(seen[i]>0)receptor(c,x,lg.bottom+4,ADR,seen[i]);});
  for(let j=0;j<OUT;j++){const u=uu(j);if(u<=0)continue;const from=slotAt(lg.store,START-1-j),gx=lg.gate[j%4],mx=mg.gate[j%4],to=[mg.win[0]+mg.win[2]*(.4+.13*(j%4)),mg.fy],p=pathOf('mob'+fast+j,[from,[mix(from[0],gx,.7),mix(from[1],lg.bottom,.55)],[gx,SV.y-SV.r-2],[gx+34,SV.y-2],[mx-40,SV.y+2],[mx,SV.y-SV.r-2],to]),q=at(p,smooth(u));
    if(u<1)sugar(c,q[0],q[1],10.5,Math.min(1,(1-u)*10));const v=clamp((tt-g0-j*gd-4.6)/1.5);if(u>=1&&v<1){halo(c,to[0],to[1],34,C.yellow,.8*(1-v));bolt(c,to[0],to[1]-22*v,15,(1-v)*1.7);}}
  pill(c,P('腎臟','Kidney'),168,196,{anchor:o(700,480),color:C.white,minX:32,maxX:316});pill(c,P('腎上腺','Adrenal'),32,368,{anchor:[IX-R*.46,IY+R*.2],color:C.yellow,minX:32});
  text(c,P('血液','Blood'),40,444,22,'#ff9a9e');pill(c,P('肝臟','Liver'),334,112,{color:C.white,minX:332});pill(c,P('肌肉','Muscle'),850,294,{color:C.white,maxX:930});
  pill(c,P('肝糖','Glycogen'),500,176,{anchor:[lg.store.x+22,lg.store.y-22],color:C.yellow,maxX:608});
  veilOver(c,[22,102,916,430],veil);c.restore();
  legendRow(c,[[(x,y)=>messenger(c,x,y,ADR),P('腎上腺素','Adrenaline')],[(x,y)=>sugar(c,x,y,10),P('葡萄糖','Glucose')]],40,564);
  text(c,fast?[P('心跳立刻加快，血流得更快','The heart beats faster; blood speeds up'),P('腎上腺素順著血液送出去','Adrenaline travels in the blood'),P('肝糖拆開，葡萄糖進入血液','Glycogen splits; glucose enters blood'),P('葡萄糖送到肌肉，釋出能量','Muscles use the glucose for energy')][now]:P('休息時細胞也需要葡萄糖，供應不會停','Cells need glucose at rest too'),928,564,22,C.white,'right');
}

// ── Tab 5: one goal, two opposite responses ────────────────────────────────
const BV={x0:22,x1:938,y:486,r:34},BI=[222,356,76],BL=[570,218,368,236];
function drawBalance(c,s,t){
  const high=s.condition==='high',asked=!!s.answer,store=s.answer==='store',correct=asked?high===store:null,tt=asked?Math.max(0,t-s.answerAt):0,u01=asked?smooth((tt-4)/5):0;
  const start=high?.83:.18,level=!asked?start+.012*Math.sin(t*3):mix(start,correct?.5:high?.96:.05,u01),color=store?INS:GLU;
  panel(c,20,20,920,560);
  for(const [cond,x,p] of [['high',32,P('剛吃飽：血糖偏高','Just ate: glucose high')],['low',604,P('兩餐之間：血糖偏低','Between meals: low')]]){const on=s.condition===cond;D.round(c,x,30,324,176,16,on?'#2c4a2f':'#12291f',on?C.yellow:C.edge);D.hit(x,30,324,176,'condition',cond);
    fade(c,on?1:.5,()=>{if(cond==='high')place(c,FOOD,x+22,38,280,122);else{clock(c,x+162,99,56,t);}});text(c,p,x+162,192,22,on?C.yellow:C.muted,'center');}
  c.save();c.beginPath();c.rect(22,214,916,318);c.clip();
  const [IX,IY,R]=BI,geo=liverGeo(BL);tissueFrame(c,BL,()=>liverTissue(c,BL));D.round(c,...BL,4,null,C.edge);
  vessel(c,BV,t,{n:level*28,slots:30});
  // organ badge: where the two enlargements sit
  const k=.17,OX=36,OY=224;crop(c,LP,LP_BOX,[OX,OY,LP_BOX[2]*k,LP_BOX[3]*k]);const pb=[OX+(545-LP_BOX[0])*k,OY+(340-LP_BOX[1])*k,26,22];dashedBox(c,pb,C.yellow,2.4);c.save();c.setLineDash([7,6]);line(c,[[pb[0]+26,pb[1]],[IX-R*.05,IY-R]],rgba(C.yellow,.6),2);line(c,[[pb[0],pb[1]+22],[IX-R*.98,IY+R*.15]],rgba(C.yellow,.6),2);c.restore();
  isletWindow(c,IX,IY,R,store||!asked?'ins':'glu',asked?clamp(tt/.5)*clamp((correct?9:1e9)-tt):0,t);const vx=IX-R*.24;venule(c,'bal',[[vx,IY+R*.86],[vx-3,IY+R+10],[vx+6,BV.y-16]]);
  const START=12,U=7,un=j=>asked?clamp((tt-3.6-j*.55)/1.9):0;store0(c,geo.store,START,j=>asked&&!store&&j>=START-U&&un(START-1-j)>0);
  geo.dock.forEach(x=>receptor(c,x,geo.bottom+4,color,0));
  if(asked){const seen=hormones(c,tt+3.2,'bal'+s.answer,i=>isletCell(IX,IY,R,store?'ins':'glu',i),geo,BV,[[IX+R*.1,IY+R*.45],[vx,IY+R*.86],[vx-3,IY+R+10],[vx+4,BV.y-20]],color,{n:12});geo.dock.forEach((x,i)=>{if(seen[i]>0)receptor(c,x,geo.bottom+4,color,seen[i]);});
    for(let j=0;j<U;j++){const u=un(j);if(u<=0)continue;const gx=geo.gate[j%4],bl=BV.y-BV.r;if(store){const to=slotAt(geo.store,START+j),q=at(pathOf('bin'+j,[[gx-58,BV.y+4],[gx-20,BV.y-4],[gx,bl-2],[gx+(to[0]-gx)*.35,mix(geo.bottom,to[1],.42)],to]),smooth(u));sugar(c,q[0],q[1],geo.store.r,Math.min(1,u*8));}
      else{const from=slotAt(geo.store,START-1-j),q=at(pathOf('bout'+j,[from,[mix(from[0],gx,.7),mix(from[1],geo.bottom,.55)],[gx,bl-2],[gx+24,BV.y-6],[gx+130,BV.y+2]]),smooth(u));sugar(c,q[0],q[1],geo.store.r,Math.min(1,(1-u)*6));}}}
  text(c,P('血液','Blood'),40,444,22,'#ff9a9e');pill(c,P('胰島','Islet'),32,350,{anchor:[IX-R*.42,IY+6],minX:32});pill(c,P('肝臟','Liver'),582,226,{color:C.white,minX:580});pill(c,P('肝糖','Glycogen'),820,226,{anchor:[geo.store.x+20,geo.store.y-22],maxX:930});
  if(!asked){D.round(c,328,300,84,96,16,'rgba(11,26,21,.8)',C.yellow);text(c,'?',370,368,56,C.yellow,'center');}
  else pill(c,store?P('胰島素','Insulin'):P('升糖素','Glucagon'),310,330,{active:true,color,minX:304});
  c.restore();
  gauge(c,454,88,340,level);
  if(!asked)text(c,P('先預測：要把血糖降下來，還是補上去？請按上方的回應。','Predict: lower the glucose or raise it? Choose a response above.'),480,564,22,C.white,'center');
  else{const p=tt<4?(store?P('胰島素送到肝臟，葡萄糖要存起來','Insulin reaches the liver: store glucose'):P('升糖素送到肝臟，葡萄糖要放出來','Glucagon reaches the liver: release glucose')):correct?P('方向正確：血糖回到適當範圍','Right direction: back in the normal range'):P('方向相反：離適當範圍更遠了','Wrong way: further from the normal range');text(c,p,480,564,22,tt<4?C.white:correct?C.green:C.orange,'center');}
}

const tabs=[
{id:'fuel',title:P('細胞需要燃料','Cells need fuel'),sub:P('葡萄糖與能量','Glucose and energy'),hook:P('早餐吃進去了，為什麼還需要血液把養分送到全身？','Why must blood deliver the nutrients from breakfast?'),body:P('葡萄糖是細胞可利用的養分。左邊從食物到小腸，右邊放大看葡萄糖進入血液、送到細胞，細胞利用養分釋出能量。','Glucose is a nutrient used by cells. The left side goes from food to the small intestine; the enlargement shows glucose entering blood and reaching cells, which release energy from it.'),closure:P('葡萄糖是養分，不是能量本身；能量在細胞利用養分時釋出。','Glucose is a nutrient, not energy itself; cells release energy when they use nutrients.'),sources:[],init:()=>({running:true,delivery:true}),controls:()=>[choice(P('觀察','Observe'),'delivery',[[true,P('送進細胞','Deliver to cells')],[false,P('看血中養分','Inspect blood')]])],explain:s=>({title:P('養分先運到，再由細胞利用','Deliver nutrients, then use them'),text:s.delivery?P('六角形代表放大的葡萄糖辨識符號；它由血液到達細胞。細胞呼吸的完整原料與產物，請和呼吸單元對照。','Hexagons are enlarged glucose symbols, delivered from blood to cells. Compare the respiratory lesson for all reactants and products.'):P('血液中的葡萄糖濃度需要維持適當範圍；不是把所有葡萄糖一次送完，也不是血糖越高越好。','Blood glucose must stay within a suitable range. It is neither emptied in one delivery nor better when always higher.')}),draw:drawFuel},
{id:'meal',title:P('吃完，不會一直升高','After a meal, not endless rise'),sub:P('胰島素與儲存','Insulin and storage'),hook:P('餐後葡萄糖進入血液，身體要怎麼把這一批養分用好、收好？','How does the body use and store glucose after a meal?'),body:P('血糖偏高時，胰島分泌胰島素，促進細胞攝取葡萄糖，也促進肝臟與肌肉把葡萄糖合成肝糖儲存。看右邊的血糖計怎麼回到適當範圍。','When blood glucose is high, the islets release insulin, which promotes glucose uptake and glycogen storage in liver and muscle. Watch the gauge return to the suitable range.'),closure:P('胰島素促進利用與儲存，使偏高的血糖回到適當範圍。','Insulin promotes use and storage, bringing high glucose toward its suitable range.'),reading:P('動畫把回應時間壓縮，只用相對高低，不提供診斷用的血糖數值。肝臟與肌肉都能儲存肝糖，但調節血糖時兩者的任務並不相同。','This time-compressed model uses relative levels, not diagnostic glucose values. Liver and muscle both store glycogen, but their roles in blood-glucose control differ.'),sources:[],init:()=>({running:true,dest:'liver',start:0}),controls:()=>[choice(P('葡萄糖去哪裡','Destination'),'dest',[['liver',P('肝臟儲存','Liver storage')],['muscle',P('肌肉儲存','Muscle storage')],['cell',P('細胞利用','Cell use')]]),{label:P('重播','Replay'),items:[{label:P('再吃一餐','Eat again'),key:'replay',value:true}]}],act(s,k,v){if(k!=='replay')s[k]=v;s.start=s.elapsed;},explain:s=>({title:P('胰島素：促進攝取與儲存','Insulin promotes uptake and storage'),text:s.dest==='cell'?P('許多細胞增加攝取並利用葡萄糖。不是胰島素變成葡萄糖，也不是胰島素自己把能量送到細胞。','Many cells increase glucose uptake and use. Insulin does not become glucose or deliver energy as a substance.'):s.dest==='muscle'?P('肌肉把葡萄糖合成肝糖，供肌肉自己日後利用。肌肉儲存的肝糖不直接當成升糖素釋回血糖的來源。','Muscle stores glycogen for its own later use. Muscle glycogen is not a direct blood-glucose source released by glucagon.'):P('肝臟把葡萄糖合成肝糖儲存，血液中的葡萄糖因此減少。連在一起的六角形表示儲存型態，不畫化學鍵線。','Liver stores glucose as glycogen, reducing glucose in blood. Joined hexagons identify storage without chemical-bond diagrams.')}),draw:(c,s,t)=>drawRegulate(c,s,t,'meal')},
{id:'fasting',title:P('沒吃飯，誰來補？','Who supplies between meals?'),sub:P('升糖素與肝臟','Glucagon and liver'),hook:P('兩餐之間腸道沒有一直送新養分，血糖為什麼不會馬上降到零？','Why does blood glucose not fall to zero between meals?'),body:P('血糖偏低時，胰島分泌升糖素，促進肝臟把儲存的肝糖分解為葡萄糖，釋入血液。','When blood glucose is low, the islets release glucagon, which promotes liver-glycogen breakdown and glucose release into blood.'),closure:P('升糖素調節血糖的主要儲存來源是肝臟；肌肉的肝糖主要留給肌肉自己用。','Liver glycogen supplies blood glucose in this glucagon response; muscle glycogen serves the muscle itself.'),sources:[],init:()=>({running:true,inspect:'liver',start:0}),controls:()=>[choice(P('比較儲存場所','Compare stores'),'inspect',[['liver',P('肝臟補血糖','Liver supplies blood')],['muscle',P('肌肉自己用','Muscle uses its store')]]),{label:P('重播','Replay'),items:[{label:P('重新開始','Start again'),key:'replay',value:true}]}],act(s,k,v){if(k!=='replay')s[k]=v;s.start=s.elapsed;},explain:s=>({title:s.inspect==='liver'?P('肝糖分解，葡萄糖進入血液','Liver glycogen supplies blood glucose'):P('肌肉肝糖不是直接補血糖的來源','Muscle glycogen does not directly supply blood glucose'),text:s.inspect==='liver'?P('看葡萄糖從肝臟到血液，方向和餐後儲存相反；供應增加可讓偏低血糖回到適當範圍。','Glucose moves from liver to blood, opposite the storage direction. This supply brings low glucose toward the suitable range.'):P('比較圖讓葡萄糖留在肌肉內利用，不畫肌肉把肝糖直接送到血液。肝糖是葡萄糖的聚合儲存型態。','In this comparison, glucose remains for muscle use; muscle glycogen is not sent directly into blood. Glycogen is a glucose polymer.')}),draw:(c,s,t)=>drawRegulate(c,s,t,'fast')},
{id:'stress',title:P('緊急時快速動員','Mobilize in an emergency'),sub:P('腎上腺素與能量需求','Adrenaline and demand'),hook:P('突然需要跑起來，身體除了加快心跳，還會怎樣動員燃料？','When you suddenly need to run, how does the body mobilize fuel?'),body:P('腎上腺素可在運動或緊急情境中促進肝糖分解；肝臟釋出的葡萄糖可供組織利用。切換情境比較心跳與葡萄糖的供應。','During exercise or emergencies, adrenaline can promote glycogen breakdown; liver glucose can supply tissues. Switch situations to compare heartbeat and glucose supply.'),closure:P('血糖調節不是只看胰島素；升糖素與腎上腺素等訊息也會依情境參與。','Glucose regulation involves insulin, glucagon and other context-dependent signals such as adrenaline.'),sources:[],init:()=>({running:true,demand:true,start:0}),act(s,k,v){s[k]=v;s.start=s.elapsed;},controls:()=>[choice(P('情境','Situation'),'demand',[[false,P('一般情境','Usual conditions')],[true,P('需求增加','Demand increases')]])],explain:s=>({title:s.demand?P('動員燃料，供應組織','Mobilize fuel for tissues'):P('維持適當供應','Maintain suitable supply'),text:s.demand?P('模型加快肝臟到組織的葡萄糖供應，用來比較需求變化；不代表腎上腺素永遠越多越好，也不模擬個人的血糖。','The model increases liver-to-tissue supply to compare demand. It does not imply more adrenaline is always better or predict personal glucose levels.'):P('即使休息，細胞仍需要能量；維持生命活動不是把燃料供應全部關掉。','Cells still require energy at rest; fuel supply does not switch off completely.')}),draw:drawStress},
{id:'balance',title:P('讓偏高、偏低都回來','Bring both extremes back'),sub:P('整合血糖調節','Integrated glucose control'),hook:P('同樣要維持血糖，吃飽和空腹時的回應方向，應該一樣嗎？','Should the response after a meal match the response between meals?'),body:P('選情境，再預測主要調節方向。按答案看血糖計往哪裡走；圖中的適當範圍不是醫療判讀刻度。','Choose a situation and predict the main response. Select an answer and watch the gauge; the range is not a diagnostic scale.'),closure:P('偏高促進利用與儲存；偏低促進肝臟供應葡萄糖。方向相反，目的都是維持恆定。','High glucose promotes use and storage; low glucose promotes liver supply. Opposite responses serve homeostasis.'),sources:[],init:()=>({running:true,condition:'high',answer:'',answerAt:0}),act(s,k,v){s[k]=v;if(k==='condition')s.answer='';if(k==='answer')s.answerAt=s.elapsed;},controls:()=>[choice(P('情境','Situation'),'condition',[['high',P('血糖偏高','High glucose')],['low',P('血糖偏低','Low glucose')]]),choice(P('預測主要回應','Predict'),'answer',[['store',P('促進利用與儲存','Use and store')],['release',P('肝臟釋出葡萄糖','Liver releases glucose')]])],explain:s=>({title:!s.answer?P('先預測，再看解說','Predict before feedback'):(s.condition==='high'?s.answer==='store':s.answer==='release')?P('方向正確','Correct direction'):P('再想想回應的方向','Reconsider the direction'),text:!s.answer?P('選下面的回應：目前需要把血中葡萄糖降低，還是增加供應？','Select a response: should blood glucose be reduced, or should supply increase?'):s.condition==='high'?P('偏高時以胰島素促進細胞攝取和儲存，使血糖下降回適當範圍。','For high glucose, insulin promotes uptake and storage, returning glucose toward the range.'):P('偏低時，升糖素促進肝臟分解肝糖並釋出葡萄糖，增加血液供應。','For low glucose, glucagon promotes liver-glycogen breakdown and glucose release into blood.')}),draw:drawBalance}
];
B.register({id:'glucose_homeostasis',title:P('血糖調節：燃料如何供應？','Blood glucose: how is fuel supplied?'),subtitle:P('葡萄糖從哪裡來、往哪裡去，胰島素、升糖素與腎上腺素怎麼調節','Where glucose comes from and goes, and how insulin, glucagon and adrenaline regulate it'),cover:'assets/covers/biology_glucose_1009_v1.jpg',tabs});
})();
