/* Photosynthesis tabs 1-4 · hand-drawn canvas art, 2026-12-26 (teacher request: whole-plant cutaway, 3-D leaf block,
 * chloroplast and open/closed stoma pair redrawn in the style of the respiration close-ups).
 * Overrides PhotosynthesisDraw.plant / photo('diagram') / chloroplast / guardComparison / focus only.
 * Real micrographs, the lab and the evidence tab still use the earlier layers. Teaching models, not to scale.
 * Still art is cached; every frame only redraws molecules, light, arrows and labels. No animation loop of its own.
 */
(()=>{'use strict';
const base=window.PhotosynthesisDraw;if(!base)return;
const W=960,H=620,TAU=Math.PI*2;
const C={white:'#f2ecd9',yellow:'#fde047',green:'#4ade80',blue:'#55e9ff',orange:'#fb923c',pink:'#f472b6',muted:'#b6c9bf',ink:'#0b1a15'};
const tr=(l,z,e)=>l==='zh'?z:e,T=(c,s,x,y,col,size=22)=>base.label(c,s,x,y,col,size);
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,smooth=u=>{u=clamp(u);return u*u*(3-2*u);};
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];};
const rgba=(h,a)=>`rgba(${hex(h).join(',')},${a})`;
const tint=(a,b,u)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(mix(v,q[i],clamp(u))).toString(16).padStart(2,'0')).join('');};
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let r=Math.imul(seed^seed>>>15,1|seed);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
const fade=(c,a,fn)=>{if(a<=.004)return;c.save();c.globalAlpha*=a;fn();c.restore();};

// ── still layers and sprites ───────────────────────────────────────────────
const store={},once=(key,make)=>store[key]||(store[key]=make());
function canvasOf(w,h,k,paint){const e=document.createElement('canvas');e.width=Math.ceil(w*k);e.height=Math.ceil(h*k);const c=e.getContext('2d');c.scale(k,k);c.lineCap=c.lineJoin='round';paint(c);return e;}
const layer=(key,paint,k=2)=>once(key,()=>canvasOf(W,H,k,paint)),show=(c,im)=>c.drawImage(im,0,0,W,H);
const spr=(type,k)=>once('m-'+type+k,()=>canvasOf(80,48,k,c=>base.molecule(c,type,40,24,1)));
function mol(c,type,x,y,s=1,a=1,rot=0){if(a<=.004)return;c.save();c.globalAlpha*=a;const e=s*Math.abs(c.getTransform().a||1);c.translate(x,y);if(rot)c.rotate(rot);c.drawImage(spr(type,e<.55?1:e<.95?2:4),-40*s,-24*s,80*s,48*s);c.restore();}

// ── shapes ─────────────────────────────────────────────────────────────────
function closed(pts){const p=new Path2D(),n=pts.length;p.moveTo(...pts[0]);for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}p.closePath();return p;}
function poly(pts){const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();return p;}
function blob(x,y,rx,ry,rand,{n=10,j=.1,lobes=0,depth=0}={}){const ph=rand()*TAU,out=[];for(let i=0;i<n;i++){const a=i/n*TAU,k=1+(rand()-.5)*2*j+(lobes?Math.cos(a*lobes+ph)*depth:0);out.push([x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k]);}return out;}
function even(raw,step=3){const out=[raw[0]];let left=step;for(let i=1;i<raw.length;i++){let a=raw[i-1];const b=raw[i];let d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d>=left){const u=left/d;a=[mix(a[0],b[0],u),mix(a[1],b[1],u)];out.push(a);d-=left;left=step;}left-=d;}out.push(raw[raw.length-1]);return out;}
function curve(pts,step=3){const raw=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<16;k++){const u=k/16,u2=u*u,u3=u2*u;raw.push([0,1].map(m=>.5*(2*b[m]+(d[m]-a[m])*u+(2*a[m]-5*b[m]+4*d[m]-e[m])*u2+(3*b[m]-a[m]-3*d[m]+e[m])*u3)));}}raw.push(pts[pts.length-1]);return even(raw,step);}
function at(path,u){const f=clamp(u)*(path.length-1),i=Math.min(path.length-2,Math.floor(f)),k=f-i;return[mix(path[i][0],path[i+1][0],k),mix(path[i][1],path[i+1][1],k)];}
function normal(path,i){const a=path[Math.max(0,i-1)],b=path[Math.min(path.length-1,i+1)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/L,(b[0]-a[0])/L];}
// A round tube whose width follows wf(0..1); k<1 gives the lighter inner bands that make it look solid.
function ribbon(path,wf,k=1,dx=0,dy=0,cap=true){const p=new Path2D(),A=[],B=[],L=path.length-1;path.forEach((q,i)=>{const w=wf(i/L)*.5,n=normal(path,i),ox=q[0]+dx*w,oy=q[1]+dy*w;A.push([ox+n[0]*w*k,oy+n[1]*w*k]);B.push([ox-n[0]*w*k,oy-n[1]*w*k]);});p.moveTo(...A[0]);A.forEach(q=>p.lineTo(...q));B.reverse().forEach(q=>p.lineTo(...q));p.closePath();
  if(cap)for(const i of [0,L]){const w=wf(i/L)*.5,q=path[i],r=w*k;p.moveTo(q[0]+dx*w+r,q[1]+dy*w);p.arc(q[0]+dx*w,q[1]+dy*w,r,0,TAU);}return p;}
function tubes(c,list,cols){const n=cols.length;cols.forEach((col,i)=>{const f=i/(n-1||1);c.fillStyle=col;for(const q of list)c.fill(ribbon(q.path,q.wf||(u=>mix(q.w0,q.w1,u)),1-f*.84,-.22*f,-.34*f,q.cap));});}
const ramp=(a,b,d,n=9)=>Array.from({length:n},(_,i)=>{const u=i/(n-1);return u<.55?tint(a,b,u/.55):tint(b,d,(u-.55)/.45);});
const wash=(c,stops,x0=0,y0=0,x1=0,y1=H)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g;};
const glow=(c,x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);};
function ball(c,x,y,rx,ry,cols,rot=0){const r=Math.max(rx,ry);c.save();c.translate(x,y);c.rotate(rot);c.scale(1,ry/rx);const g=c.createRadialGradient(-rx*.32,-rx*.4,rx*.06,0,0,rx*1.1);cols.forEach((s,i)=>g.addColorStop(i/(cols.length-1),s));c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore();return r;}
// A living cell: cast shadow, volume shading, soft inner shadow and a wall with real thickness.
function cell(c,pts,o){
  const path=closed(pts),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),x=(x0+x1)/2,y=(y0+y1)/2,r=Math.max(x1-x0,y1-y0)/2;
  if(o.shadow){c.save();c.shadowColor=o.shadow;c.shadowBlur=o.blur||14;c.shadowOffsetY=o.drop||6;c.fillStyle=o.dark;c.fill(path);c.restore();}
  const g=c.createRadialGradient(x-(x1-x0)*.16,y-(y1-y0)*.28,r*.08,x,y,r*1.12);g.addColorStop(0,o.light);g.addColorStop(.5,o.mid);g.addColorStop(1,o.dark);c.fillStyle=g;c.fill(path);
  c.save();c.clip(path);
  for(const k of [1,.62,.34]){c.strokeStyle=rgba(o.dark,.26);c.lineWidth=Math.min(r,18)*k*1.3;c.stroke(path);}
  if(o.inside)o.inside(c,x,y,x1-x0,y1-y0);
  c.restore();
  const w=o.wall||2;c.strokeStyle=o.edge;c.lineWidth=w+(o.out||1.6);c.stroke(path);c.strokeStyle=o.rim;c.lineWidth=w*.62;c.stroke(path);
  if(o.gloss!==0){c.save();c.clip(path);c.fillStyle=`rgba(255,252,235,${o.gloss||.2})`;c.beginPath();c.ellipse(x-(x1-x0)*.17,y0+(y1-y0)*.2,(x1-x0)*.2,(y1-y0)*.075,-.12,0,TAU);c.fill();c.restore();}
  return path;
}
function nucleus(c,x,y,r,col='#d98a4a',rot=.3){ball(c,x,y,r,r*.86,[tint(col,'#fff4e6',.7),col,tint(col,'#2a1210',.5)],rot);c.strokeStyle=tint(col,'#2a1210',.55);c.lineWidth=Math.max(.6,r*.09);c.beginPath();c.ellipse(x,y,r,r*.86,rot,0,TAU);c.stroke();ball(c,x+r*.2,y+r*.14,r*.3,r*.28,[tint(col,'#2a1210',.35),tint(col,'#2a1210',.7)]);}
// A chloroplast in cross-section: envelope, stroma and three little grana with their connecting membranes.
function plastid(c,x,y,r,rot,dim=0){const k=h=>dim?tint(h,'#16352a',dim):h;c.save();c.translate(x,y);c.rotate(rot);const g=c.createRadialGradient(-r*.3,-r*.28,r*.05,0,0,r*1.1);g.addColorStop(0,k('#caf58a'));g.addColorStop(.45,k('#62bd3f'));g.addColorStop(1,k('#1d6126'));c.fillStyle=g;c.beginPath();c.ellipse(0,0,r,r*.6,0,0,TAU);c.fill();c.strokeStyle=k('#14471d');c.lineWidth=r*.11;c.stroke();
  c.strokeStyle=k('#1c6a2a');c.lineWidth=r*.07;for(const y0 of [-.1,.12]){c.beginPath();c.moveTo(-r*.68,r*y0);c.lineTo(r*.68,r*y0);c.stroke();}
  c.fillStyle=k('#175a24');for(const [q,h] of [[-.46,.27],[0,.35],[.45,.26]])for(let i=-1;i<2;i++){c.beginPath();c.ellipse(r*q,i*r*h*.62,r*.17,r*.085,0,0,TAU);c.fill();}
  c.fillStyle='rgba(250,255,220,.42)';c.beginPath();c.ellipse(-r*.3,-r*.36,r*.36,r*.07,-.1,0,TAU);c.fill();c.restore();}
function speckle(c,x,y,w,h,n,cols,rand,r=1){for(let i=0;i<n;i++){c.fillStyle=cols[Math.floor(rand()*cols.length)];c.beginPath();c.arc(x+rand()*w,y+rand()*h,r*(.4+rand()),0,TAU);c.fill();}}
// Interlocking "jigsaw" epidermis: Voronoi cells whose shared borders carry the same wave.
function voronoi(seeds,B){return seeds.map((s,i)=>{let p=[[B[0],B[1]],[B[2],B[1]],[B[2],B[3]],[B[0],B[3]]];seeds.forEach((q,j)=>{if(i===j||!p.length)return;const mx=(s[0]+q[0])/2,my=(s[1]+q[1])/2,nx=q[0]-s[0],ny=q[1]-s[1],f=v=>(v[0]-mx)*nx+(v[1]-my)*ny,o=[];p.forEach((a,k)=>{const b=p[(k+1)%p.length],fa=f(a),fb=f(b);if(fa<=0)o.push(a);if(fa*fb<0){const u=fa/(fa-fb);o.push([mix(a[0],b[0],u),mix(a[1],b[1],u)]);}});p=o;});return{seed:s,poly:p};});}
function jigsaw(p,amp,wave){const out=[];p.forEach((a,k)=>{const b=p[(k+1)%p.length],rev=a[0]>b[0]+1e-4||(Math.abs(a[0]-b[0])<=1e-4&&a[1]>b[1]),A=rev?b:a,B=rev?a:b,L=Math.hypot(B[0]-A[0],B[1]-A[1]);if(L<2){out.push(a);return;}const nx=-(B[1]-A[1])/L,ny=(B[0]-A[0])/L,m=Math.max(1,Math.round(L/wave)),n=Math.max(2,m*6),pts=[];for(let i=0;i<=n;i++){const u=i/n,o=amp*Math.min(1,L/wave)*Math.sin(u*Math.PI*2*m*.5+Math.sin(A[0]*.01)*.02)*Math.pow(Math.sin(u*Math.PI),.35)*(m%2?1:1);pts.push([mix(A[0],B[0],u)+nx*o,mix(A[1],B[1],u)+ny*o]);}if(rev)pts.reverse();pts.pop();out.push(...pts);});return out;}
const shrink=(pts,d)=>{const n=pts.length;return pts.map((p,i)=>{const a=pts[(i+n-1)%n],b=pts[(i+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[p[0]-(b[1]-a[1])/L*d,p[1]+(b[0]-a[0])/L*d];});};

// ── labels ─────────────────────────────────────────────────────────────────
const FONT='700 22px "Noto Sans TC","JetBrains Mono",sans-serif';
function plate(c,x,y,w,h,col,r=h/2){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle='rgba(11,26,21,.9)';c.fill();c.strokeStyle=rgba(col,.85);c.lineWidth=2;c.stroke();}
function leader(c,x,y,to,col){c.lineCap='round';for(const [k,lw] of [[C.ink,5],[col,2.5]]){c.strokeStyle=k;c.lineWidth=lw;c.beginPath();c.moveTo(x,y);c.lineTo(...to);c.stroke();}c.fillStyle=col;c.strokeStyle=C.ink;c.lineWidth=1.5;c.beginPath();c.arc(to[0],to[1],5,0,TAU);c.fill();c.stroke();}
// Capsule label with optional leader lines; the plate itself is kept inside the canvas.
function tag(c,str,x,y,col,{to=null,align='left',a=1}={}){fade(c,a,()=>{c.font=FONT;const w=c.measureText(str).width+26,h=36;if(align==='right')x-=w;if(align==='center')x-=w/2;x=Math.max(8,Math.min(W-8-w,x));y=Math.max(14,Math.min(H-8-h,y));
  for(const q of to?(Array.isArray(to[0])?to:[to]):[]){const side=q[1]>y-6&&q[1]<y+h+6,sx=side?(q[0]>x+w/2?x+w-6:x+6):Math.max(x+18,Math.min(x+w-18,q[0]));leader(c,sx,y+h/2,q,col);}
  plate(c,x,y,w,h,col);c.fillStyle=col;c.textAlign='left';c.textBaseline='alphabetic';c.fillText(str,x+13,y+26);});}
function box(c,x,y,w,h,col){plate(c,x,y,w,h,col,14);}
function line(c,p,col,w){c.beginPath();p.forEach((a,i)=>i?c.lineTo(...a):c.moveTo(...a));c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.stroke();}
function head(c,b,ang,col,L=24,h=11){c.beginPath();c.moveTo(...b);c.lineTo(b[0]-L*Math.cos(ang)+h*Math.sin(ang),b[1]-L*Math.sin(ang)-h*Math.cos(ang));c.lineTo(b[0]-L*Math.cos(ang)-h*Math.sin(ang),b[1]-L*Math.sin(ang)+h*Math.cos(ang));c.closePath();c.fillStyle=col;c.fill();}
// Curved flow arrow for gases; molecules travel on the same line.
function stream(c,path,type,col,t,{on=true,count=2,width=11,strong=true,scale=.9}={}){const k=on?col:C.muted,b=path[path.length-1],a=path[Math.max(0,path.length-7)],ang=Math.atan2(b[1]-a[1],b[0]-a[0]),cut=path.slice(0,Math.max(2,path.length-5));
  fade(c,strong?1:.68,()=>{fade(c,on?.42:.3,()=>line(c,cut,k,width));fade(c,on?.95:.55,()=>head(c,b,ang,k,25,12));if(on)for(let i=0;i<count;i++){const u=mod(t*.105+i/count),p=at(path,u);mol(c,type,p[0],p[1],scale,smooth(u/.08)*smooth((1-u)/.08));}});}
function backdrop(c,x=480,y=300,r=600){c.clearRect(0,0,W,H);const g=c.createRadialGradient(x,y,20,x,y,r);g.addColorStop(0,'#21483b');g.addColorStop(.55,'#132e25');g.addColorStop(1,'#0a1713');c.fillStyle=g;c.fillRect(0,0,W,H);}

const LEAFY={light:'#d8f4a4',mid:'#86c65c',dark:'#34743a',edge:'#1c4a28',rim:'#d6f0ac'};
const CLEAR={light:'#f7fbe2',mid:'#cfe6bd',dark:'#7fa983',edge:'#3d6a4c',rim:'#f3f9dc'};
const BLUE=ramp('#0b4254','#2f9cb8','#d9fbff'),GOLD=ramp('#6d430c','#d99a2c','#fff0bd'),ROOT=ramp('#6f5230','#c9a66c','#fff1cf'),STEM=ramp('#1f4d24','#5c9f41','#d2f29a');

// ═══ 1 · Whole plant ═══════════════════════════════════════════════════════
// Vascular strands: xylem inside, phloem outside in the stem; the same strands turn into the leaf with xylem on top.
const PX=235,SOIL=410;
const plantModel=()=>once('plantModel',()=>{const mid=[[22,226],[36,196],[66,176],[108,165],[154,168],[196,190]];
  const side=s=>{const M=curve(mid.map(([x,y])=>[PX+s*x,y]),2),n=i=>{const q=normal(M,i);return q[1]>0?[-q[0],-q[1]]:q;}; // n points to the upper face
    const F=(u,w)=>{const i=Math.round(clamp(u)*(M.length-1)),q=M[i],m=n(i);return[q[0]+m[0]*w,q[1]+m[1]*w];};
    const half=u=>u<.4?mix(9,31,smooth(u/.4)):31*Math.pow(Math.cos(Math.PI/2*clamp((u-.4)/.6)),.8);
    const vein=(off,x)=>{const p=[[PX+s*x*.14-1,484],[PX+s*x*.42,464],[PX+s*x*.78,438],[PX+s*x,404],[PX+s*x,330],[PX+s*x*1.02,266]];for(const u of [.1,.2,.32,.46,.6,.7])p.push(F(u,off*(1-u*.25)));return curve(p,2);};
    return{s,M,F,half,xylem:vein(4.6,8),phloem:vein(-4.6,17)};};
  const L=side(-1),R=side(1);
  // stomata sit in the lower epidermis of each cut leaf
  const pore=q=>q.F(.52,-q.half(.52)),pl=pore(L),pr=pore(R);
  const co2=curve([[46,96],[34,146],[40,200],[pl[0]-24,226],[pl[0]-1,pl[1]+14],[pl[0]+3,pl[1]-15]],3),o2=curve([[pr[0]-3,pr[1]-14],[pr[0]+1,pr[1]+14],[pr[0]+24,pr[1]+34],[428,248]],3);
  return{L,R,co2,o2,pl,pr};});
const LATERAL=[[-1,428,[-60,446],[-128,446],[-196,470]],[1,424,[58,440],[124,438],[204,462]],[-1,452,[-44,470],[-96,482],[-150,498]],[1,450,[50,466],[104,480],[168,494]],[-1,470,[-16,488],[-40,498],[-62,506]],[1,470,[18,488],[44,496],[74,506]]];
const rootPath=r=>curve([[PX+r[0]*12,r[1]],...r.slice(2).map(([x,y])=>[PX+x,y])],3);
function blade(c,x,y,len,ang,w,seed,dark=0){const R=rng(seed),k=h=>tint(h,'#0f3322',dark);c.save();c.translate(x,y);c.rotate(ang);const f=Math.abs(ang)>Math.PI/2?-1:1;c.scale(1,f);
  const edge=[];const n=26;for(let i=0;i<=n;i++){const u=i/n;edge.push([len*u,-w*Math.pow(Math.sin(Math.PI*Math.pow(u,.78)),.86)*(1+(i%2?.045:-.02))]);}for(let i=n-1;i>0;i--){const u=i/n;edge.push([len*u,w*.94*Math.pow(Math.sin(Math.PI*Math.pow(u,.78)),.86)*(1+(i%2?.045:-.02))]);}const p=poly(edge);
  c.save();c.shadowColor='rgba(2,14,8,.75)';c.shadowBlur=12;c.shadowOffsetY=7;c.fillStyle=k('#2c6128');c.fill(p);c.restore();
  c.fillStyle=wash(c,[[0,k('#a9dc72')],[.47,k('#5fa845')],[.5,k('#3b7f35')],[1,k('#215a2a')]],0,-w,0,w);c.fill(p);c.save();c.clip(p);
  for(let i=1;i<8;i++){const u=i/8.4;for(const s of [-1,1]){c.fillStyle=s<0?'rgba(232,255,176,.13)':'rgba(190,240,130,.1)';c.beginPath();c.moveTo(len*u,0);c.quadraticCurveTo(len*(u+.1),s*w*.42,len*(u+.24),s*w);c.lineTo(len*(u+.16),s*w);c.quadraticCurveTo(len*(u+.04),s*w*.4,len*(u-.03),0);c.fill();}}
  for(let i=0;i<150;i++){c.fillStyle=i%2?'rgba(230,255,170,.13)':'rgba(8,50,20,.16)';c.beginPath();c.arc(R()*len,(R()-.5)*w*2,.6+R()*1.6,0,TAU);c.fill();}
  c.strokeStyle=k('#d4f0a2');for(let i=1;i<8;i++){const u=i/8.4;for(const s of [-1,1]){c.lineWidth=1.3;c.beginPath();c.moveTo(len*u,0);c.quadraticCurveTo(len*(u+.09),s*w*.42,len*(u+.2),s*w*.9);c.stroke();}}c.restore();
  c.strokeStyle=k('#1d4d22');c.lineWidth=1.4;c.stroke(p);c.strokeStyle=k('#e4f8ba');c.lineWidth=2.8;c.beginPath();c.moveTo(-1,0);c.quadraticCurveTo(len*.5,-w*.06,len*.97,0);c.stroke();c.restore();}
function cutLeaf(c,q,seed){const R=rng(seed),{F,half,M,s}=q,N=40;
  // far half of the blade, seen behind the cut
  const back=[];for(let i=0;i<=N;i++){const u=.1+.9*i/N;back.push(F(u,half(u)*.8));}for(let i=N;i>=0;i--){const u=.1+.9*i/N,p=F(u,half(u));back.push([p[0]+s*(10-22*u),p[1]-46*Math.pow(Math.sin(Math.PI*Math.pow((u-.1)/.9,.86)),.8)*(1+(i%2?.03:-.02))]);}
  const bp=poly(back);c.save();c.shadowColor='rgba(2,14,8,.8)';c.shadowBlur=14;c.shadowOffsetY=8;c.fillStyle='#2c6128';c.fill(bp);c.restore();c.fillStyle=wash(c,[[0,'#2a6a30'],[.6,'#5da447'],[1,'#a8da74']],0,88,0,170);c.fill(bp);c.save();c.clip(bp);
  c.strokeStyle='rgba(216,244,166,.7)';c.lineWidth=1.3;for(let i=1;i<9;i++){const u=.1+i*.09,a=F(u,half(u)*.6);c.beginPath();c.moveTo(...a);c.quadraticCurveTo(a[0]+s*10,a[1]-30,a[0]+s*30,a[1]-56);c.stroke();}c.restore();c.strokeStyle='#1d4d22';c.lineWidth=1.4;c.stroke(bp);
  // cut face
  const face=[];for(let i=0;i<=N;i++)face.push(F(i/N,half(i/N)));for(let i=N;i>=0;i--)face.push(F(i/N,-half(i/N)));const fp=poly(face);
  c.save();c.shadowColor='rgba(2,14,8,.85)';c.shadowBlur=12;c.shadowOffsetY=7;c.fillStyle='#1a4430';c.fill(fp);c.restore();c.fillStyle='#17402f';c.fill(fp);c.save();c.clip(fp);
  const LEN=M.length*2,quad=(u0,u1,w0,w1,j=0)=>{const g=.0035;u0+=g;u1-=g;const m=(u0+u1)/2,k=(u1-u0)*.2,dw=(w1-w0)*.12,h=u=>half(u);return[[u0+k,w0],[m,w0],[u1-k,w0],[u1,w0+dw],[u1,(w0+w1)/2],[u1,w1-dw],[u1-k,w1],[m,w1],[u0+k,w1],[u0,w1-dw],[u0,(w0+w1)/2],[u0,w0+dw]].map(([u,w])=>F(u,w*h(u)+(R()-.5)*j));};
  const row=(px,w0,w1,o,j=0,ua=.02,ub=.985)=>{for(let u=ua;u<ub;){const d=px*(.88+R()*.24)/LEN;cell(c,quad(u,Math.min(ub,u+d),w0,w1,j),o);u+=d;}};
  const dots=(k,x,y,w,h,n=4)=>{for(let i=0;i<n;i++)plastid(k,x+(i%2?1:-1)*w*.24,y+(i/(n-1)-.5)*h*.62,2.3,1.4+R()*.5);};
  // spongy cells first, then palisade, veins, and the two clear epidermal sheets
  for(const [w,off] of [[-.1,0],[-.36,.5],[-.62,0]])for(let i=0;i<21;i++){const u=.13+(i+off)*.04+(R()-.5)*.012,h=half(u);if(h<7||u>.93||(Math.abs(u-.52)<.04&&w<-.3))continue;const p=F(u,w*h+(R()-.5)*2),k=Math.min(1,h/27);cell(c,blob(p[0],p[1],5.6*k+1,4.2*k+.6,R,{n:9,j:.1}),{...LEAFY,light:'#e8fbbc',mid:'#a2d873',dark:'#4b8f45',wall:1.1,out:.9,gloss:.2,shadow:'rgba(4,20,12,.8)',blur:4,drop:2,inside:(k,x,y,a,b)=>{for(let m=0;m<4;m++)plastid(k,x+Math.cos(m*1.6+i)*a*.28,y+Math.sin(m*1.6+i)*b*.26,1.9,m);}});}
  row(11.5,.8,.17,{...LEAFY,light:'#e8fbbc',mid:'#a2d873',dark:'#4b8f45',wall:1.3,out:1,gloss:0,inside:(k,x,y,w,h)=>dots(k,x,y,10,h,6)},0,.1,.95);
  const EP={...CLEAR,wall:.8,out:.8,gloss:.2};row(14,.99,.81,EP);for(const [a,b] of [[.02,.497],[.543,.985]])row(14,-.79,-.98,EP,0,a,b);
  c.restore();
  // guard cells around the pore
  for(const d of [-1,1]){const p=F(.52+d*.021,-half(.52)*.88);cell(c,blob(p[0],p[1],4.4,4.6,R,{n:9,j:.02}),{light:'#e6fbab',mid:'#8fd45a',dark:'#357f36',edge:'#174423',rim:'#eafac6',wall:1.1,out:1,gloss:.2});}
  c.strokeStyle='#f3f7bd';c.lineWidth=2;c.beginPath();for(let i=0;i<=N;i++){const p=F(i/N,half(i/N));i?c.lineTo(...p):c.moveTo(...p);}c.stroke();
}
function plantStill(c){const M=plantModel(),R=rng(61);
  // soil block
  c.save();const soil=new Path2D();soil.moveTo(16,SOIL+4);for(let x=16;x<466;x+=30)soil.quadraticCurveTo(x+15,SOIL-5+R()*8,Math.min(466,x+30),SOIL+3);soil.lineTo(466,494);soil.quadraticCurveTo(466,510,450,510);soil.lineTo(32,510);soil.quadraticCurveTo(16,510,16,494);soil.closePath();
  c.fillStyle=wash(c,[[0,'#6b4627'],[.25,'#4a2e1a'],[1,'#22140c']],0,SOIL,0,512);c.fill(soil);c.clip(soil);
  for(let i=0;i<620;i++){c.fillStyle=['rgba(198,148,96,.34)','rgba(16,8,4,.36)','rgba(150,118,84,.32)'][i%3];c.beginPath();c.ellipse(16+R()*450,SOIL+R()*102,.8+R()*3.4,.7+R()*2.2,R()*3,0,TAU);c.fill();}
  for(let i=0;i<15;i++)ball(c,24+R()*436,SOIL+16+R()*86,4+R()*6,3+R()*4,['#b79a78','#7a6049','#3a2a1f'],R());
  c.strokeStyle='rgba(222,176,122,.6)';c.lineWidth=2.4;c.stroke(soil);
  // lateral roots with branching rootlets and fine root hairs
  LATERAL.forEach((r,k)=>{const p=rootPath(r),w=k<2?12:k<4?10:8;for(let i=10;i<p.length-1;i+=1){const u=i/p.length,n=normal(p,i);if(u>.42)for(const s of [-1,1]){const L=5+R()*8;c.strokeStyle='rgba(255,240,206,.62)';c.lineWidth=.8;c.beginPath();c.moveTo(...p[i]);c.quadraticCurveTo(p[i][0]+n[0]*s*L*.6,p[i][1]+n[1]*s*L*.6,p[i][0]+n[0]*s*L+(R()-.5)*5,p[i][1]+n[1]*s*L);c.stroke();}}
    for(let i=1;i<5;i++){const q=at(p,i/5.4),s=i%2?1:-1;tubes(c,[{path:curve([q,[q[0]+r[0]*12,q[1]+s*7],[q[0]+r[0]*26,q[1]+s*13+4]]),w0:3.4,w1:.9}],ROOT);}
    c.save();c.shadowColor='rgba(12,6,2,.8)';c.shadowBlur=6;c.shadowOffsetY=3;c.fillStyle='#6f5230';c.fill(ribbon(p,u=>mix(w,1.6,u)));c.restore();tubes(c,[{path:p,w0:w,w1:1.6}],ROOT);});
  c.restore();
  // whole leaves behind the stem
  const pet=(pts,w=6)=>tubes(c,[{path:curve(pts),w0:w,w1:w*.62}],STEM);
  blade(c,PX+2,122,58,-1.72,17,5,.12);blade(c,PX+4,140,66,-.98,17,6,.1);blade(c,PX-4,140,52,-2.2,14,7,.16);
  pet([[PX-22,322],[PX-42,306],[PX-58,302]]);blade(c,PX-56,302,138,2.98,33,11);
  pet([[PX+22,336],[PX+44,322],[PX+62,320]]);blade(c,PX+60,320,142,.13,33,12);
  const shoot=()=>tubes(c,[{path:curve([[PX,226],[PX,190],[PX+1,150],[PX+2,118]]),wf:u=>u<.3?mix(4,14,Math.sqrt(u/.3)):mix(14,5,(u-.3)/.7)}],STEM);
  // petioles first, so that the stem grows out of the same Y-shaped joint
  const petiole=q=>curve([[PX+q.s*11,306],[PX+q.s*13,268],[PX+q.s*20,236],q.F(.07,0),q.F(.17,-1)]);
  for(const q of [M.L,M.R]){const p=petiole(q);c.save();c.shadowColor='rgba(2,14,8,.8)';c.shadowBlur=12;c.shadowOffsetY=6;c.fillStyle='#2b5f2b';c.fill(ribbon(p,u=>mix(34,20,u),1,0,0,false));c.restore();tubes(c,[{path:p,w0:34,w1:20,cap:false}],STEM);}
  // stem, cut lengthwise
  const st=curve([[PX-2,504],[PX,SOIL+40],[PX,SOIL-10],[PX,300],[PX,204]]),wf=u=>{const y=mix(504,204,u);return y>404?mix(56,6,Math.pow((y-404)/100,.8)):y>286?mix(56,52,(404-y)/118):mix(52,13,smooth((286-y)/76));};
  c.save();c.shadowColor='rgba(2,14,8,.85)';c.shadowBlur=14;c.shadowOffsetX=4;c.shadowOffsetY=5;c.fillStyle='#2b5f2b';c.fill(ribbon(st,wf));c.restore();
  c.fillStyle=wash(c,[[0,'#275a2a'],[.12,'#8cc85c'],[.3,'#4f8f3c'],[.8,'#3f7f35'],[1,'#1b4822']],PX-28,0,PX+28,0);c.fill(ribbon(st,wf));
  c.save();const soilTint=wash(c,[[0,'rgba(190,152,98,0)'],[.4,'rgba(196,158,104,.9)'],[1,'#c9a66c']],0,SOIL-14,0,SOIL+20);c.fillStyle=soilTint;c.clip(ribbon(st,wf));c.fillRect(PX-40,SOIL-14,80,116);c.restore();
  const face=ribbon(st,u=>Math.max(1,wf(u)-9));c.fillStyle=wash(c,[[0,'#c6dd9a'],[.5,'#f1f6d2'],[1,'#b3cd88']],PX-26,0,PX+26,0);c.fill(face);c.save();c.clip(face);
  for(let y=210;y<500;y+=7)for(let x=PX-24;x<PX+24;x+=8){c.strokeStyle='rgba(98,132,66,.4)';c.lineWidth=.9;c.beginPath();c.roundRect(x+(y/7%2|0)*4,y,8,7,2.6);c.stroke();}c.fillStyle=wash(c,[[0,'rgba(236,214,160,0)'],[1,'rgba(236,214,160,.85)']],0,SOIL-6,0,SOIL+34);c.fillRect(PX-30,SOIL-6,60,110);c.restore();
  c.strokeStyle='#e7f4bd';c.lineWidth=1.4;c.stroke(face);
  // petioles and cut leaves, then the strands inside everything
  for(const q of [M.L,M.R]){c.fillStyle='#dcebb4';c.fill(ribbon(petiole(q),u=>mix(24,13,u),1,0,0,false));}
  shoot();
  cutLeaf(c,M.L,21);cutLeaf(c,M.R,22);
  for(const q of [M.L,M.R]){c.save();c.shadowColor='rgba(4,20,12,.8)';c.shadowBlur=4;c.shadowOffsetY=2;c.fillStyle=wash(c,[[0,'#d9efb4'],[1,'#ecdcae']],0,SOIL-10,0,SOIL+30);c.fill(ribbon(even(q.xylem.map((p,i)=>[(p[0]+q.phloem[Math.round(i/(q.xylem.length-1)*(q.phloem.length-1))][0])/2,(p[1]+q.phloem[Math.round(i/(q.xylem.length-1)*(q.phloem.length-1))][1])/2]),2),u=>u<.12?mix(3,18,u/.12):mix(18,9,(u-.12)/.88),1,0,0,false));c.restore();}
  for(const q of [M.L,M.R]){tubes(c,[{path:q.phloem,w0:6.6,w1:2.6}],GOLD);tubes(c,[{path:q.xylem,w0:8.6,w1:3}],BLUE);
    for(let i=4;i<q.xylem.length-2;i+=3){const p=q.xylem[i],n=normal(q.xylem,i),w=mix(4,1.5,i/q.xylem.length);c.strokeStyle='rgba(8,58,76,.6)';c.lineWidth=1;c.beginPath();c.moveTo(p[0]+n[0]*w,p[1]+n[1]*w);c.lineTo(p[0]-n[0]*w,p[1]-n[1]*w);c.stroke();}}
}
const TB={x0:602,x1:676,top:196,bot:468,s0:740,s1:804,c1:838};
function tissueStill(c){const R=rng(83),B=TB,h=B.bot-B.top;
  c.beginPath();c.roundRect(480,74,464,430,22);c.fillStyle='rgba(8,22,17,.78)';c.fill();c.strokeStyle='#6f9a6c';c.lineWidth=2;c.stroke();
  c.save();c.shadowColor='rgba(0,8,5,.9)';c.shadowBlur=20;c.shadowOffsetY=8;c.fillStyle='#2f5a38';c.beginPath();c.roundRect(B.x0-6,B.top-2,B.c1-B.x0+12,h+4,18);c.fill();c.restore();
  // living cells between the two pipes: xylem parenchyma, then thin cambium cells
  const col=(x0,x1,len,o)=>{for(let y=B.top-len*R();y<B.bot;){const k=len*(.86+R()*.3),y1=Math.min(y+k,B.bot+30),q=(x1-x0)*.2,m=(x0+x1)/2;const v=[[x0+q,y+1],[m,y+.4],[x1-q,y+1],[x1-.6,y+q],[x1-.4+(R()-.5),(y+y1)/2],[x1-.6,y1-q],[x1-q,y1-1],[m,y1-.4],[x0+q,y1-1],[x0+.6,y1-q],[x0+.4+(R()-.5),(y+y1)/2],[x0+.6,y+q]];cell(c,v,o);y=y1;}};
  c.save();c.beginPath();c.roundRect(B.x0-4,B.top,B.c1-B.x0+8,h,14);c.clip();
  const live={light:'#eaf8c0',mid:'#a9d77e',dark:'#4d8a48',edge:'#234f2c',rim:'#e2f4bd',wall:1.6,gloss:.2};
  col(B.x1,B.x1+27,62,{...live,inside:(k,x,y,w,q)=>{nucleus(k,x,y+4,6,'#c98452');for(let i=0;i<3;i++)plastid(k,x-6+i*6,y-q*.3+i*3,4,.6+i);}});
  col(B.x1+27,B.x1+45,40,{...live,light:'#f6fbd8',mid:'#c6e39c',inside:(k,x,y)=>nucleus(k,x,y,5,'#c98452')});
  col(B.x1+45,B.s0,48,{...live,light:'#f6f8cc',mid:'#cadb92',dark:'#7d8f45',inside:(k,x,y)=>nucleus(k,x,y,5,'#c98452')});
  // companion cells: dense, with a clear nucleus
  col(B.s1,B.c1,72,{light:'#fff4c4',mid:'#e8cf79',dark:'#8d6a24',edge:'#5a3d10',rim:'#fff0b8',wall:1.8,gloss:.2,inside:(k,x,y,w,q)=>{speckle(k,x-w/2,y-q/2,w,q,70,['rgba(120,74,16,.35)','rgba(255,250,214,.5)'],R,1.1);nucleus(k,x,y-6,9,'#c8703c');for(const [a,b] of [[-6,18],[6,24],[-4,-26],[6,-22]]){ball(k,x+a,y+b,5,3,['#ffd0a4','#d5783c','#7a3816'],.6);}}});
  c.restore();
  // xylem vessel: dead, hollow, thick ringed wall. The near half is cut away.
  const wide=B.x1-B.x0,cx=(B.x0+B.x1)/2;
  c.save();c.shadowColor='rgba(2,20,28,.8)';c.shadowBlur=10;c.shadowOffsetX=3;c.fillStyle='#1c6277';c.fillRect(B.x0,B.top+4,wide,h-8);c.restore();
  c.fillStyle=wash(c,[[0,'#d9f8f4'],[.07,'#7cc9d2'],[.13,'#17566a'],[.3,'#0c3a4b'],[.52,'#11495c'],[.8,'#1b6377'],[.88,'#4aa3b4'],[.94,'#b9eef0'],[1,'#3b8496']],B.x0,0,B.x1,0);c.fillRect(B.x0,B.top,wide,h);
  for(let y=B.top+12;y<B.bot+6;y+=15.5){const a=wide/2-8;for(const [d,col,lw] of [[3.2,'rgba(3,28,40,.75)',5],[0,'#4fa9bd',5.4],[-1,'#b9f0f2',2.4],[-1.6,'#f0ffff',.9]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.ellipse(cx,y+d,a,7.5,0,Math.PI,TAU);c.stroke();}
    for(const s of [-1,1])ball(c,cx+s*(wide/2-4.6),y,4.6,3.6,['#f4ffff','#8dd6de','#2a7488']);}
  for(let y=B.top+20;y<B.bot-6;y+=15.5)for(let k=-2;k<3;k++){c.fillStyle='rgba(2,22,32,.65)';c.beginPath();c.ellipse(cx+k*10+(y/15.5%2|0)*3,y-1-Math.abs(k)*-1,1.9,1.3,0,0,TAU);c.fill();}
  const rim=(x0,x1,y,cols,hole)=>{const m=(x0+x1)/2,a=(x1-x0)/2;c.fillStyle=wash(c,cols.map((k,i)=>[i/(cols.length-1),k]),x0,0,x1,0);c.beginPath();c.ellipse(m,y,a,11,0,0,TAU);c.fill();c.strokeStyle=cols[0];c.lineWidth=1.4;c.stroke();c.fillStyle=hole;c.beginPath();c.ellipse(m,y+.6,a-8,7,0,0,TAU);c.fill();};
  rim(B.x0,B.x1,B.top,['#e6fdfb','#8bd3db','#d2f6f4','#5aaabb'],'#0a303f');
  // sieve tube: living pipe with a thin wall, divided by perforated sieve plates
  const sw=B.s1-B.s0,sx=(B.s0+B.s1)/2;c.save();c.shadowColor='rgba(24,12,0,.75)';c.shadowBlur=9;c.shadowOffsetX=-2;c.fillStyle='#8a5a16';c.fillRect(B.s0,B.top+4,sw,h-8);c.restore();
  c.fillStyle=wash(c,[[0,'#fff3c4'],[.07,'#dca63c'],[.13,'#6f470f'],[.35,'#4f310a'],[.6,'#654210'],[.86,'#94661c'],[.93,'#f3cf72'],[1,'#a87424']],B.s0,0,B.s1,0);c.fillRect(B.s0,B.top,sw,h);
  for(const x of [B.s0+9,B.s1-9]){c.strokeStyle='rgba(255,226,140,.35)';c.lineWidth=2;c.beginPath();for(let y=B.top+8;y<B.bot;y+=6)c.lineTo(x+Math.sin(y*.11)*1.6,y);c.stroke();}
  for(const y of [B.top+68,B.top+138,B.top+208]){ball(c,sx,y+4,sw/2-3,10,['#5a3a0c','#3a2406']);ball(c,sx,y,sw/2-3,9.5,['#fff4c8','#f0c765','#a56f1e']);c.strokeStyle='#7a4e12';c.lineWidth=1.2;c.beginPath();c.ellipse(sx,y,sw/2-3,9.5,0,0,TAU);c.stroke();
    c.fillStyle='#4a2c06';for(const [ny,r] of [[-.5,3],[0,4],[.5,3]])for(let k=-r;k<=r;k++){c.beginPath();c.ellipse(sx+k*6.2+(ny?3.1*0:0),y+ny*9.4,2,1.4,0,0,TAU);c.fill();}}
  rim(B.s0,B.s1,B.top,['#fff6cf','#efc562','#ffe9a6','#b98228'],'#432a08');
}
const transportPaths={water:[[639,452],[639,212]],sugar:[[772,212],[772,452]],get co2(){return plantModel().co2;},get oxygen(){return plantModel().o2;}};
function sun(c,x,y,r,on,t){if(on){glow(c,x,y,r*3.2,'#fde047',.3);for(let i=0;i<12;i++){const a=i*TAU/12+t*.08,q=r+6,e=r+13+Math.sin(t*2+i*2)*2;line(c,[[x+Math.cos(a)*q,y+Math.sin(a)*q],[x+Math.cos(a)*e,y+Math.sin(a)*e]],C.yellow,3);}}ball(c,x,y,r,r,on?['#fffbe0','#fde047','#d99a1c']:['#93a39b','#5d6d65','#38463f']);}
function legend(c,l){const types=['water','co2','oxygen','glucose','sucrose','mineral'],names=[['水','Water'],['CO₂','CO₂'],['O₂','O₂'],['葡萄糖','Glucose'],['蔗糖','Sucrose'],['礦物質','Minerals']];plate(c,28,518,904,92,C.muted,14);types.forEach((type,i)=>{const x=104+i*150;mol(c,type,x,544,type==='mineral'?1.5:1);T(c,tr(l,...names[i]),x,581,C.white,22);});}
function plain(c,lines,x,y,col,to,max=100){c.save();c.font=FONT;c.textAlign='left';c.textBaseline='middle';leader(c,x-4<to[0]?x+Math.min(max,c.measureText(lines[0]).width)+5:x-5,y,to,col);lines.forEach((s,i)=>{const yy=y+(i-(lines.length-1)/2)*25,w=Math.min(max,c.measureText(s).width);c.strokeStyle=C.ink;c.lineWidth=5;c.lineJoin='round';c.strokeText(s,x,yy,w);c.fillStyle=col;c.fillText(s,x,yy,w);});c.restore();}
function plant(c,u,l){const t=u.t,M=plantModel(),active=u.light&&u.water&&u.co2;backdrop(c,300,260,640);show(c,layer('plant',plantStill,2.5));
  if(!u.light){c.fillStyle='rgba(5,14,16,.5)';c.beginPath();c.roundRect(12,56,458,456,18);c.fill();}
  T(c,tr(l,'剖開植物，追蹤內部的物質運輸','Inside a plant: trace transport through its tissues'),480,32,C.white,26);
  // light on the leaves
  sun(c,418,92,15,u.light,t);if(u.light)for(const [a,b] of [[[394,102],[352,130]],[[404,114],[376,144]]]){const k=.55+.35*Math.sin(t*2.2+a[0]);fade(c,k,()=>{line(c,[a,b],C.yellow,3);head(c,[mix(a[0],b[0],1.12),mix(a[1],b[1],1.12)],Math.atan2(b[1]-a[1],b[0]-a[0]),C.yellow,11,5);});}
  // small-scale traffic inside the plant: water up the inner strands, sugar down the outer strands
  const hot=k=>u.route===k?1:.6;
  if(u.water){LATERAL.slice(0,4).forEach((r,k)=>{const p=once('rootin'+k,()=>rootPath(r).slice().reverse());for(let i=0;i<4;i++){const v=mod(t*.09+i/4+k*.13),q=at(p,v),n=k%2?1:-1;if(v<.12)q[1]+=n*(1-v/.12)*14;mol(c,'water',q[0],q[1],.4,hot('water')*smooth(v/.06)*smooth((1-v)/.06));}});
    for(const q of [M.L,M.R])for(let i=0;i<11;i++){const v=mod(t*.055+i/11),p=at(q.xylem,.03+v*.97);mol(c,'water',p[0],p[1],.4,hot('water')*smooth(v/.05)*smooth((1-v)/.05));}}
  else fade(c,.62,()=>{for(const q of [M.L,M.R]){c.fillStyle='#8d9a94';c.fill(ribbon(q.xylem,v=>mix(8.6,3,v)));}});
  if(active)for(const q of [M.L,M.R])for(let i=0;i<8;i++){const v=mod(t*.055+i/8),p=at(q.phloem,1-v*.98);mol(c,'sucrose',p[0],p[1],.3,hot('sugar')*smooth(v/.05)*smooth((1-v)/.05));}
  else fade(c,.62,()=>{for(const q of [M.L,M.R]){c.fillStyle='#8d9a94';c.fill(ribbon(q.phloem,v=>mix(6.6,2.6,v)));}});
  // each leaf takes in CO₂ and gives off O₂; the big arrows show one of each
  stream(c,M.co2,'co2',C.orange,t,{on:u.co2,count:2,strong:u.route==='co2',scale:.72});
  stream(c,M.o2,'oxygen',C.pink,t,{on:active,count:2,strong:u.route==='oxygen',scale:.8});
  const mini=(type,p,on,k)=>{if(on)for(let i=0;i<2;i++){const v=mod(t*.11+i/2);const q=at(p,v);mol(c,type,q[0],q[1],k,.95*smooth(v/.12)*smooth((1-v)/.12));}};
  mini('oxygen',once('miniO',()=>curve([[M.pl[0]+4,M.pl[1]-14],[M.pl[0],M.pl[1]+10],[M.pl[0]+26,M.pl[1]+36],[M.pl[0]+48,M.pl[1]+48]])),active,.5);
  mini('co2',once('miniC',()=>curve([[M.pr[0]-46,M.pr[1]+50],[M.pr[0]-26,M.pr[1]+36],[M.pr[0],M.pr[1]+10],[M.pr[0]-4,M.pr[1]-14]])),u.co2,.42);
  // where the enlargement comes from
  c.save();c.setLineDash([6,6]);line(c,[[264,362],[480,312]],'rgba(253,224,71,.6)',1.8);line(c,[[263,394],[480,470]],'rgba(253,224,71,.6)',1.8);c.strokeStyle=C.yellow;c.lineWidth=2;c.beginPath();c.roundRect(PX-29,360,58,36,7);c.stroke();c.restore();
  show(c,layer('tissue',tissueStill));
  T(c,tr(l,'放大：莖的運輸組織','Enlarged: stem transport tissues'),706,106,C.white,24);
  T(c,tr(l,'木質部','Xylem'),633,158,C.blue,25);T(c,tr(l,'韌皮部','Phloem'),791,158,C.yellow,25);
  if(!u.water){c.fillStyle='rgba(60,72,70,.55)';c.fillRect(TB.x0,TB.top,TB.x1-TB.x0,TB.bot-TB.top);}
  if(!active){c.fillStyle='rgba(60,72,70,.55)';c.fillRect(TB.s0,TB.top,TB.s1-TB.s0,TB.bot-TB.top);}
  base.flow(c,transportPaths.water,'water',C.blue,t,{enabled:u.water,count:5,width:13,selected:u.route==='water',minerals:true});
  base.flow(c,transportPaths.sugar,'sucrose',C.yellow,t,{enabled:active,count:4,width:11,selected:u.route==='sugar',scale:.74});
  T(c,tr(l,'CO₂ 進葉片','CO₂ into leaf'),143,79,C.orange,22);T(c,tr(l,'O₂ 逸出','O₂ out'),419,274,C.pink,22);
  if(l==='zh'){T(c,'往葉片 ↑',543,279,C.blue,22);T(c,'往根部 ↓',891,345,C.yellow,22);}else{T(c,'To',541,267,C.blue,22);T(c,'leaves ↑',541,293,C.blue,22);T(c,'To',890,333,C.yellow,22);T(c,'roots ↓',890,359,C.yellow,22);}
  plain(c,l==='zh'?['導管環紋']:['Vessel','rings'],490,392,'#c4f3f5',[614,392],92);
  plain(c,l==='zh'?['篩板']:['Sieve','plate'],850,250,'#ffe9a6',[794,265],88);
  plain(c,l==='zh'?['伴細胞']:['Companion','cell'],848,428,'#ffe9a6',[828,428],92);
  T(c,tr(l,'本例：成熟葉製糖 → 根利用或儲藏','This example: mature leaf → root sink'),704,488,C.white,22);
  legend(c,l);
}

// ═══ 2 · Leaf block ════════════════════════════════════════════════════════
// Art coordinates equal canvas coordinates at zoom 1. The controller's camera is a 562-px square centred on (480, 295).
const LX0=250,LX1=818,DX=104,DY=-76,SX=606,VX=340,VY=372,DEEP=150;
const Y={top:x=>152+Math.sin(x*.013)*2.4,wax:x=>Y.top(x)+11,ep:x=>Y.top(x)+49,pal:x=>Y.top(x)+166,low:x=>456+Math.sin(x*.012+1)*1.6,out:x=>Y.low(x)+34};
const foc=(x,y,z)=>({x:240+800*((x-480)/562+.5),y:800*((y-295)/562+.5),z,ax:x,ay:y});
const focus=[null,foc(640,170,2.3),foc(552,323,1.6),foc(590,262,2.25),foc(506,388,2.15),foc(SX,462,2.95)];
function sheet(x0,x1,size,vary,rand,visit){let x=x0;while(x<x1){const w=size*(1-vary+rand()*vary*2);visit(x,x+w);x+=w;}}
function sheetCell(xa,xb,top,bot,gap,rand,r=.18){const w=xb-xa,j=()=>(rand()-.5)*Math.min(2.2,w*.05),a=xa+gap,b=xb-gap,h=bot((a+b)/2)-top((a+b)/2),k=Math.min(w*r,h*.3);
  return[[a+k,top(a)+gap],[(a+b)/2,top((a+b)/2)+gap-.4+j()*.4],[b-k,top(b)+gap],[b,top(b)+gap+k],[b+j()*.4,(top(b)+bot(b))/2],[b,bot(b)-gap-k],[b-k,bot(b)-gap],[(a+b)/2,bot((a+b)/2)-gap+.4],[a+k,bot(a)-gap],[a,bot(a)-gap-k],[a+j()*.4,(top(a)+bot(a))/2],[a,top(a)+gap+k]];}
const guardSec=s=>[[72,0],[58,-15],[38,-22],[20,-17],[12.5,-4],[14.5,9],[28,19],[50,18],[67,12]].map(([x,y])=>[SX+s*x*.98,Y.low(SX)+17+y]);
const leafModel=()=>once('leafModel',()=>{const rand=rng(41),near=[],far=[];
  const clear=(x,y,p)=>Math.hypot((x-SX)/1.25,y-(Y.low(SX)-2))>p&&Math.hypot((x-VX)/72,(y-VY)/64)>1;
  [[346,62,0],[388,66,30],[430,64,8]].forEach(([y,step,off])=>{for(let i=-1;i<13;i++){const x=LX0-10+i*step+off+(rand()-.5)*15,yy=y+(rand()-.5)*9;if(x>LX1+30||!clear(x,yy,52))continue;near.push({x,y:yy,pts:blob(x,yy,27+rand()*6,17+rand()*3.5,rand,{n:20,j:.02,lobes:3+Math.floor(rand()*2),depth:.14})});}});
  for(let i=0;i<54;i++){const x=LX0+rand()*(LX1-LX0),y=332+rand()*112;if(clear(x,y,38))far.push({x,y,pts:blob(x,y,25+rand()*8,17+rand()*5,rand,{n:16,j:.03,lobes:3,depth:.12})});}
  const box=(a,b,d,e)=>[[a,b],[d,b],[d,e],[a,e]],y0=Y.low(SX);
  const solid=near.map(q=>q.pts).concat([guardSec(-1),guardSec(1),box(-10,y0,SX-68,y0+36),box(SX+68,y0,970,y0+36),box(-10,-10,970,326),blob(VX,VY,62,54,rand,{j:0}),box(-10,-10,LX0+4,630),box(LX1-4,-10,970,630)]);
  const used=[],pick=[[540,430],[676,430],[560,390],[650,388],[500,392],[716,394],[600,350],[470,430],[760,430],[690,348],[520,346],[430,392]].map(([x,y])=>near.reduce((b,q)=>{const d=Math.hypot(q.x-x,q.y-y)+(used.includes(q)?99:0);return d<b[0]?[d,q]:b;},[1e9,null])[1]).map(q=>(used.push(q),[q.x,q.y]));
  const inner=airRoutes(solid,[SX,y0+6],pick),routes=inner.map((p,i)=>even([[SX+((i*37)%110)-55,y0+104],[SX+((i*17)%16)-8,y0+46]].concat(p),2));
  return{near,far,routes};});
// Gas routes through the real air spaces: cheapest path on a coarse map where cells are expensive to cross.
function airRoutes(cells,start,targets){const s=5,nx=Math.ceil(W/s)+1,ny=Math.ceil(H/s)+1,e=document.createElement('canvas');e.width=nx;e.height=ny;
  const m=e.getContext('2d',{willReadFrequently:true});m.fillStyle='#010101';m.fillRect(0,0,nx,ny);m.scale(1/s,1/s);const paths=cells.map(closed);m.strokeStyle='#300000';m.lineWidth=14;paths.forEach(p=>m.stroke(p));m.fillStyle='#ff0000';paths.forEach(p=>m.fill(p));
  const px=m.getImageData(0,0,nx,ny).data,cost=i=>1+Math.pow(px[i*4]/255,1.4)*42,dist=new Float64Array(nx*ny).fill(1e9),prev=new Int32Array(nx*ny).fill(-1),heap=[],id=p=>Math.max(0,Math.min(ny-1,Math.round(p[1]/s)))*nx+Math.max(0,Math.min(nx-1,Math.round(p[0]/s)));
  const push=q=>{let i=heap.push(q)-1;while(i){const p=i-1>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}};
  const pop=()=>{const top=heap[0],z=heap.pop();if(heap.length){heap[0]=z;let i=0;for(;;){let k=i*2+1;if(k>=heap.length)break;if(k+1<heap.length&&heap[k+1][0]<heap[k][0])k++;if(heap[i][0]<=heap[k][0])break;[heap[i],heap[k]]=[heap[k],heap[i]];i=k;}}return top;};
  const a=id(start);dist[a]=0;push([0,a]);
  while(heap.length){const [d,i]=pop();if(d>dist[i])continue;const x=i%nx,y=(i-x)/nx;for(let dy=-1;dy<2;dy++)for(let dx=-1;dx<2;dx++){if(!dx&&!dy)continue;const X=x+dx,Q=y+dy;if(X<0||Q<0||X>=nx||Q>=ny)continue;const k=Q*nx+X,v=d+Math.hypot(dx,dy)*cost(k);if(v<dist[k]){dist[k]=v;prev[k]=i;push([v,k]);}}}
  return targets.map(g=>{let i=id(g),p=[];while(i>=0){p.push([i%nx*s,Math.floor(i/nx)*s]);i=prev[i];}p.reverse();p[0]=start;p.push(g);for(let n=0;n<5;n++)p=p.map((q,k)=>k&&k<p.length-1?[(p[k-1][0]+2*q[0]+p[k+1][0])/4,(p[k-1][1]+2*q[1]+p[k+1][1])/4]:q);return even(p,3);});}
const band=(f,g,a,b)=>{const p=new Path2D();p.moveTo(a,f(a));for(let x=a+4;x<b;x+=4)p.lineTo(x,f(x));p.lineTo(b,f(b));for(let x=b;x>a;x-=4)p.lineTo(x,g(x));p.lineTo(a,g(a));p.closePath();return p;};
const glassy={...CLEAR,wall:1.9,gloss:.4,inside:(k,x,y,w,h)=>{const g=k.createRadialGradient(x-w*.1,y-h*.12,1,x,y,w*.42);g.addColorStop(0,'rgba(240,253,250,.85)');g.addColorStop(1,'rgba(176,222,214,.45)');k.fillStyle=g;k.beginPath();k.roundRect(x-w*.36,y-h*.29,w*.72,h*.56,h*.24);k.fill();k.strokeStyle='rgba(120,176,160,.55)';k.lineWidth=.8;k.stroke();nucleus(k,x+w*.33,y+h*.22,4.4,'#cf9a62');}};
// One cut face, x from a to b. The same painter makes the front and (sheared) the side of the block.
function cutFace(c,a,b,F,rand,front){const M=leafModel();
  c.save();c.clip(band(F.top,x=>F.out(x)+5,a,b));
  c.fillStyle=wash(c,[[0,'#2a5a44'],[.45,'#143a2c'],[.72,'#0c2720'],[1,'#17443a']],0,150,0,495);c.fillRect(a-5,140,b-a+10,370);
  const soft={light:'#6d9d5c',mid:'#3f7443',dark:'#1d4630',edge:'#16382a',rim:'#6f9c60',wall:1.4,gloss:.06};
  if(front)M.far.forEach(q=>cell(c,q.pts,{...soft,inside:(k,x,y,w,h)=>{for(let i=0;i<6;i++)plastid(k,x+Math.cos(i*1.05)*w*.3,y+Math.sin(i*1.05)*h*.28,4.4,i,.45);}}));
  else for(let i=0;i<12;i++)cell(c,blob(a+rand()*(b-a),330+rand()*112,24,17,rand,{n:14,j:.04,lobes:3,depth:.1}),soft);
  // spongy mesophyll: loose, lobed cells that touch only here and there
  const sp=front?M.near:[[18,346],[82,352],[140,342],[46,390],[112,394],[14,432],[80,434],[142,430]].map(([x,y])=>({x:a+x,y,pts:blob(a+x,y,28,18,rand,{n:18,j:.03,lobes:3,depth:.12})}));
  sp.slice().sort((p,q)=>p.y-q.y).forEach(q=>cell(c,q.pts,{...LEAFY,wall:2,shadow:'rgba(4,18,12,.85)',blur:26,drop:12,gloss:.26,inside:(k,x,y,w,h)=>{k.fillStyle='rgba(222,246,226,.5)';k.beginPath();k.ellipse(x,y,w*.27,h*.24,0,0,TAU);k.fill();k.strokeStyle='rgba(120,176,120,.5)';k.lineWidth=.8;k.stroke();for(let i=0;i<9;i++){const g=(i+rand()*.4)/9*TAU;plastid(k,x+Math.cos(g)*(w/2-8.5),y+Math.sin(g)*(h/2-7),5.8,g+Math.PI/2+(rand()-.5)*.4);}nucleus(k,x+w*.09*(rand()<.5?-1:1),y+2,4.8,'#cf9a62');}}));
  // palisade: tall upright cells, packed with chloroplasts along the walls, large pale vacuole in the middle
  sheet(a-8,b+8,34.5,.06,rand,(p,q)=>{const e=(rand()-.5)*9;cell(c,sheetCell(p,q,F.ep,x=>F.pal(x)+e,1,rand,.3),{...LEAFY,light:'#dcf5a6',mid:'#8ecb62',wall:2.1,shadow:'rgba(4,18,12,.7)',blur:14,drop:3,gloss:.1,inside:(k,x,y,w,h)=>{
    const g=k.createLinearGradient(x-8,0,x+9,0);g.addColorStop(0,'rgba(244,255,232,.75)');g.addColorStop(1,'rgba(172,220,160,.5)');k.fillStyle=g;k.beginPath();k.roundRect(x-5.4,y-h*.36,10.8,h*.74,5.4);k.fill();k.strokeStyle='rgba(98,156,92,.55)';k.lineWidth=.8;k.stroke();
    for(let i=0;i<10;i++){const yy=y-h/2+11+i*(h-21)/9;for(const s of [-1,1])plastid(k,x+s*(w/2-6.6-rand()*1),yy+(rand()-.5)*3,5.7,Math.PI/2+(rand()-.5)*.36);}for(const yy of [y-h/2+7.4,y+h/2-7.4])plastid(k,x,yy,5.6,(rand()-.5)*.3);nucleus(k,x,y+(rand()-.5)*40,4.8,'#cf9a62');}});});
  // vein: bundle sheath around xylem (above) and phloem (below)
  if(front){c.save();c.shadowColor='rgba(3,16,10,.9)';c.shadowBlur=30;c.shadowOffsetY=10;ball(c,VX,VY,60,52,['#8fb86a','#5d8d4a','#2c5a33']);c.restore();
    for(let i=0;i<15;i++){const g=i/15*TAU,x=VX+Math.cos(g)*50,y=VY+Math.sin(g)*43;cell(c,blob(x,y,11.6,10.2,rand,{n:10,j:.03}),{light:'#f0f9ca',mid:'#b5da86',dark:'#5c9250',edge:'#2b5a30',rim:'#e6f6c2',wall:1.8,gloss:.25,inside:(k,X,Q)=>{for(let m=0;m<3;m++)plastid(k,X+Math.cos(m*2+i)*5.4,Q+Math.sin(m*2+i)*4.8,3.2,m);}});}
    c.save();c.beginPath();c.ellipse(VX,VY,40,33.5,0,0,TAU);c.fillStyle='#e6e3b4';c.fill();c.strokeStyle='#5d7a3e';c.lineWidth=1.6;c.stroke();c.clip();
    for(let i=0;i<46;i++){const x=VX-40+rand()*80,y=VY+3+rand()*31;cell(c,blob(x,y,4.6+rand()*1.6,4.2+rand()*1.4,rand,{n:8,j:.08}),{light:'#fff1b4',mid:'#e8b64a',dark:'#9b6a1c',edge:'#6f470f',rim:'#fff0bd',wall:1.1,out:1,gloss:.25});}
    for(const [x,y,r] of [[-24,-9,7.4],[-9,-17,8.4],[8,-18,8.6],[24,-10,7.6],[-14,-2,6.4],[1,-3,8],[15,-2.4,6.6],[-31,1,4.6],[31,1,4.8],[0,-28,4.4],[-18,-24,4.6],[18,-25,4.8]]){ball(c,VX+x,VY+y,r,r*.94,['#f2ffff','#7cc9d8','#1f6d85']);c.strokeStyle='#0e4355';c.lineWidth=.9;c.beginPath();c.ellipse(VX+x,VY+y,r,r*.94,0,0,TAU);c.stroke();ball(c,VX+x+.4,VY+y+.6,r*.62,r*.58,['#0a3646','#0c4152','#1b6379']);}
    c.restore();}
  // epidermis: clear cells, tightly joined, no chloroplasts
  sheet(a-16,b+10,54,.12,rand,(p,q)=>cell(c,sheetCell(p,q,F.wax,F.ep,.6,rand),glassy));
  if(front)for(const s of [-1,1]){let x=SX+s*68;while(x>a-50&&x<b+50){const w=52+rand()*10,n=x+s*w;cell(c,sheetCell(Math.min(x,n),Math.max(x,n),F.low,F.out,.6,rand),glassy);x=n;}}
  else sheet(a-10,b+10,52,.1,rand,(p,q)=>cell(c,sheetCell(p,q,F.low,F.out,.6,rand),glassy));
  // cuticle: a layered waxy film, thick above and thin below
  const wx=band(F.top,F.wax,a,b);c.fillStyle='#e9d98a';c.fill(wx);c.save();c.clip(wx);for(let i=0;i<7;i++){c.strokeStyle=['#fffce0','#f5eba6','#e3cf74','#f3e59a','#d9c163','#ecda84','#b99a45'][i];c.lineWidth=1.9;c.beginPath();for(let x=a;x<=b+4;x+=4)c.lineTo(x,mix(F.top(x),F.wax(x),(i+.4)/7));c.stroke();}c.restore();c.strokeStyle='#8d7430';c.lineWidth=1;c.beginPath();for(let x=a;x<=b+4;x+=4)c.lineTo(x,F.wax(x));c.stroke();
  for(const [p,q] of front?[[a,SX-64],[SX+64,b]]:[[a,b]]){c.fillStyle='#d6c676';c.fill(band(x=>F.out(x),x=>F.out(x)+4,p,q));}
  if(front){
    for(const s of [-1,1]){const g=guardSec(s),y0=Y.low(SX)+17;cell(c,g,{light:'#e6fbab',mid:'#8fd45a',dark:'#357f36',edge:'#174423',rim:'#e6f8c2',wall:2.4,shadow:'rgba(4,18,12,.9)',blur:18,drop:4,gloss:.26,inside:(k,x,y)=>{k.fillStyle='rgba(120,214,238,.72)';k.beginPath();k.ellipse(x+s*3,y+1,15,8,0,0,TAU);k.fill();k.strokeStyle='rgba(28,112,140,.7)';k.lineWidth=.9;k.stroke();[[-21,-4],[-13,-12],[0,-14.5],[13,-12],[23,-3],[-15,9],[-2,13],[12,11]].forEach(([dx,dy],i)=>plastid(k,x+dx*s,y+dy,4.9,Math.atan2(dy,dx*s)+Math.PI/2));nucleus(k,x-s*18,y+3,4.8,'#d9823f');}});
      // thick wall and ledges on the pore side
      for(const [col,w] of [['#567a3a',7],['#f4facc',4.6]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(SX+s*25,y0-17.5);c.quadraticCurveTo(SX+s*14,y0-13,SX+s*14.4,y0-1);c.quadraticCurveTo(SX+s*15,y0+10,SX+s*27,y0+17.4);c.stroke();}
      for(const [y,dy] of [[y0-16,-3],[y0+15.4,4]]){c.fillStyle='#f3efae';c.strokeStyle='#6f8d45';c.lineWidth=1;c.beginPath();c.moveTo(SX+s*25,y-2.4);c.quadraticCurveTo(SX+s*16,y+dy*.6,SX+s*10.6,y+dy);c.quadraticCurveTo(SX+s*14,y+2.5,SX+s*24,y+2.6);c.closePath();c.fill();c.stroke();}}
  }
  c.restore();
}
const S=(x,d)=>[x+DX*d,Y.top(x)+DY*d];
const topPath=()=>{const p=new Path2D();p.moveTo(...S(LX0,0));for(let x=LX0;x<=LX1;x+=4)p.lineTo(...S(x,0));p.lineTo(...S(LX1,1));for(let x=LX1;x>=LX0;x-=4)p.lineTo(...S(x,1));p.closePath();return p;};
const sidePath=(f,g)=>poly([[LX1,f(LX1)],[LX1+DX,f(LX1)+DY],[LX1+DX,g(LX1)+DY],[LX1,g(LX1)]]);
function leafStill(c){const R=rng(17);
  // soft contact shadow under the block
  c.save();c.filter='none';for(let i=0;i<8;i++){c.fillStyle='rgba(2,10,8,.09)';c.beginPath();c.ellipse(560+i*2,498,330-i*14,20-i*1.6,0,0,TAU);c.fill();}c.restore();
  // side face, sheared from a flat strip
  c.save();c.transform(DX/DEEP,DY/DEEP,0,1,LX1,0);const flat={};for(const k of Object.keys(Y))flat[k]=()=>Y[k](LX1);c.save();c.beginPath();c.rect(0,100,DEEP,440);c.clip();cutFace(c,0,DEEP,flat,rng(91),false);c.restore();c.restore();
  c.fillStyle='rgba(4,20,16,.46)';c.fill(sidePath(Y.top,x=>Y.out(x)+4));
  cutFace(c,LX0,LX1,Y,rng(43),true);
  // upper surface under its glossy film
  const top=topPath();c.save();c.clip(top);c.fillStyle=wash(c,[[0,'#2f7a37'],[.55,'#57a544'],[1,'#8fd05e']],0,72,0,154);c.fillRect(200,60,760,110);
  const seeds=[];for(let j=0;j<7;j++)for(let i=0;i<20;i++)seeds.push([LX0-20+i*32+(j%2)*16+(R()-.5)*13,j*24-6+(R()-.5)*9]);
  voronoi(seeds,[LX0-60,-40,LX1+60,190]).forEach(v=>{const p=jigsaw(v.poly,3.2,13).map(([x,y])=>S(x,y/150));const q=closed(p);c.fillStyle=R()<.5?'rgba(214,246,150,.12)':'rgba(16,70,30,.1)';c.fill(q);c.strokeStyle='rgba(24,84,36,.5)';c.lineWidth=1.1;c.stroke(q);c.strokeStyle='rgba(226,250,178,.32)';c.lineWidth=.5;c.stroke(q);});
  const ridge=(pts,w)=>{const p=curve(pts.map(([x,d])=>S(x,d)),3);c.fillStyle='rgba(12,60,26,.4)';c.save();c.translate(2,2.4);c.fill(ribbon(p,()=>w+1));c.restore();tubes(c,[{path:p,w0:w,w1:w*.8}],ramp('#4f9440','#b6e283','#f4ffd0',6));};
  ridge([[VX,-.05],[VX+4,.3],[VX-4,.7],[VX+2,1.05]],8);for(const [a,d,pts] of [[1,.12,[[430,.3],[540,.34],[660,.55],[840,.62]]],[1,.62,[[420,.76],[520,.8],[620,1.05]]],[-1,.4,[[300,.55],[250,.62]]]])ridge([[VX+a*2,d],...pts],3.6);
  ridge([[540,.34],[600,.18],[700,.12],[830,.2]],2.6);
  // sheen of the wax
  c.globalCompositeOperation='screen';const g=c.createLinearGradient(430,60,560,170);g.addColorStop(0,'rgba(255,252,214,0)');g.addColorStop(.42,'rgba(255,252,214,.07)');g.addColorStop(.52,'rgba(255,253,226,.5)');g.addColorStop(.62,'rgba(255,252,214,.07)');g.addColorStop(1,'rgba(255,252,214,0)');c.fillStyle=g;c.fillRect(200,60,760,110);const g2=c.createLinearGradient(690,60,780,170);g2.addColorStop(.35,'rgba(255,252,214,0)');g2.addColorStop(.5,'rgba(255,253,226,.3)');g2.addColorStop(.62,'rgba(255,252,214,0)');c.fillStyle=g2;c.fillRect(200,60,760,110);c.restore();
  c.strokeStyle='#fffbd2';c.lineWidth=1.8;c.beginPath();for(let x=LX0;x<=LX1;x+=4)c.lineTo(...S(x,0));c.lineTo(...S(LX1,1));c.stroke();c.strokeStyle='rgba(255,251,210,.6)';c.lineWidth=1;c.beginPath();c.moveTo(...S(LX0,0));c.lineTo(...S(LX0,1));for(let x=LX0;x<=LX1;x+=4)c.lineTo(...S(x,1));c.stroke();
}
// Which part of the block stays bright at each step
const region=k=>once('region'+k,()=>{const p=new Path2D(),add=(f,g)=>{p.addPath(band(f,g,LX0,LX1));p.addPath(sidePath(f,g));};
  if(k===1){p.addPath(band(Y.top,Y.wax,LX0,LX1));p.addPath(sidePath(Y.top,Y.wax));p.addPath(topPath());}
  if(k===2){add(Y.wax,Y.ep);p.addPath(band(Y.low,Y.out,LX0,SX-68));p.addPath(band(Y.low,Y.out,SX+68,LX1));p.addPath(sidePath(Y.low,Y.out));}
  if(k===3)add(Y.ep,x=>Y.pal(x)+4);if(k===4){p.addPath(band(x=>Y.pal(x)+4,Y.low,LX0,LX1));p.addPath(sidePath(x=>Y.pal(x)+4,Y.low));}
  if(k===5){const y=Y.low(SX)+17;p.addPath(closed([[SX-76,y],[SX-60,y-19],[SX-36,y-27],[SX,y-26],[SX+36,y-27],[SX+60,y-19],[SX+76,y],[SX+68,y+15],[SX+48,y+24],[SX,y+26],[SX-48,y+24],[SX-68,y+15]]));}
  return p;});
const veil=k=>once('veil'+k,()=>canvasOf(W,H,2,c=>{c.fillStyle='rgba(4,14,11,.66)';c.fillRect(0,0,W,H);c.globalCompositeOperation='destination-out';c.fillStyle='#fff';c.fill(region(k));c.globalCompositeOperation='source-over';}));
const tour={part:-1,prev:0,at:-1e9};
const PARTS=[
 [['角質層','Cuticle',C.yellow,[12,104],[258,157]],['上表皮','Upper epidermis','#e6f5cd',[12,160],[268,184]],['柵狀葉肉','Palisade mesophyll','#b9f08a',[12,238],[268,256]],['葉脈','Vein',C.blue,[12,326],[300,362]],['海綿狀葉肉','Spongy mesophyll','#b9f08a',[12,396],[276,408]],['下表皮','Lower epidermis','#e6f5cd',[12,466],[274,474]],['保衛細胞','Guard cells','#a9ee7c',[398,536],[[SX-40,476],[SX+34,484]]],['氣孔','Stoma',C.yellow,[690,536],[SX+2,489]]],
 [['角質層（蠟質）','Cuticle (waxy)',C.yellow,[24,60],[[530,118],[560,157.4]]],['上表皮','Upper epidermis','#e6f5cd',[24,560],[500,183]]],
 [['上表皮','Upper epidermis','#e6f5cd',[24,120],[378,186]],['下表皮','Lower epidermis','#e6f5cd',[24,572],[380,474]],['細胞透明、沒有葉綠體','Clear cells, no chloroplasts',C.white,[936,120,'right'],[712,186]]],
 [['柵狀葉肉','Palisade mesophyll','#b9f08a',[24,60],[471,232]],['葉綠體很多','Many chloroplasts',C.green,[936,560,'right'],[669.6,288]]],
 [['海綿狀葉肉','Spongy mesophyll','#b9f08a',[24,50],null],['葉綠體','Chloroplast',C.green,[24,566],null],['氣室（細胞間隙）','Air space',C.blue,[936,50,'right'],null]],
 [['保衛細胞','Guard cells','#a9ee7c',[24,66],[[SX-46,464],[SX+30,461]]],['葉綠體','Chloroplast',C.green,[24,558],null],['氣孔＝孔隙','Stoma = pore',C.yellow,[936,558,'right'],[SX+1,474]]]
];
function photo(c,u,l,images){if(u.photo!=='diagram')return base.photo(c,u,l,images);
  const now=performance.now()/1000,t=u.t;if(tour.part!==u.part){tour.prev=tour.part<0?u.part:tour.part;tour.part=u.part;tour.at=now;}const q=smooth((now-tour.at)/.9),lab=smooth((now-tour.at-.7)/.6);
  const f=focus[u.part],z=(f?f.z:1)*u.zoom,ax=f?f.ax:480,ay=f?f.ay:295,ox=480+u.pan.x,oy=295+u.pan.y,P=(x,y)=>[ox+(x-ax)*z,oy+(y-ay)*z],M=leafModel();
  backdrop(c,540,280,640);
  c.save();c.translate(ox,oy);c.scale(z,z);c.translate(-ax,-ay);
  // sunlight falling on the upper surface
  for(let i=0;i<5;i++){const x=400+i*96,a=.2+.1*Math.sin(t*1.4+i*1.3),g=c.createLinearGradient(x+54,20,x,150);g.addColorStop(0,'rgba(253,224,71,0)');g.addColorStop(1,rgba(C.yellow,a));c.fillStyle=g;c.beginPath();c.moveTo(x+70,10);c.lineTo(x+104,10);c.lineTo(x+34,122);c.lineTo(x,122);c.fill();}
  c.imageSmoothingQuality='high';show(c,layer('leaf',leafStill,3));
  // gases drift through the real air spaces
  const n=M.routes.length,near=u.part===5,gas=(type,i,v)=>{const p=at(M.routes[i],v),a=smooth(v/.07)*smooth((1-v)/.09),side=type==='co2'?-6:6;mol(c,type,p[0]+side+Math.sin(t*2.1+i*3)*1.2,p[1]+Math.cos(t*1.8+i*2)*1.5,near?.23:u.part===4?.25:.3,a,type==='co2'?Math.sin(t*.7+i)*.6:t*.4+i);};
  const drawGas=()=>{const k=near?6:8;for(let i=0;i<k;i++)gas('co2',(i*7)%n,mod(t*.075+i/k));for(let i=0;i<k;i++)gas('oxygen',(i*5+2)%n,1-mod(t*.075+(i+.5)/k));};
  if(u.part!==4&&u.part!==5)drawGas();
  fade(c,1-q,()=>{if(tour.prev>0)show(c,veil(tour.prev));});fade(c,q,()=>{if(u.part>0)show(c,veil(u.part));});
  if(u.part===4||u.part===5)drawGas();
  if(u.part>0)fade(c,q*(.75+.2*Math.sin(t*2.6)),()=>{if(u.part===4||u.part===2||u.part===3||u.part===1){c.save();c.lineWidth=2.4/z;c.strokeStyle=C.yellow;const k=u.part,F=k===1?[Y.top,Y.wax]:k===2?[Y.wax,Y.ep]:k===3?[Y.ep,x=>Y.pal(x)+4]:[x=>Y.pal(x)+4,Y.low];const edge=g=>{c.beginPath();for(let x=LX0;x<=LX1;x+=4)c.lineTo(x,g(x));c.lineTo(LX1+DX,g(LX1)+DY);c.stroke();};if(k!==1)edge(F[0]);edge(F[1]);if(k===2){edge(Y.low);edge(Y.out);}c.restore();}else{c.strokeStyle=C.yellow;c.lineWidth=2.4/z;c.stroke(region(5));}});
  c.restore();
  // labels live in screen space, so they never scale with the camera
  if(u.part===0)fade(c,lab,()=>T(c,tr(l,'葉片的立體剖面（示意，未按比例）','Leaf in 3-D section (model, not to scale)'),480,34,C.white,24));
  const auto=k=>u.part===4?[pickSpongy().wall,pickSpongy().chl,pickSpongy().air][k]:[SX-52,461.5];
  PARTS[u.part].forEach(([zh,en,col,[x,y,al],to],k)=>{const g=to||auto(k),list=(Array.isArray(g[0])?g:[g]).map(p=>P(...p)).filter(p=>p[0]>6&&p[0]<954&&p[1]>12&&p[1]<612);tag(c,tr(l,zh,en),x,y,col,{to:list.length?list:null,align:al||'left',a:lab});});
  if(u.part===0||u.part>3)fade(c,lab,()=>{c.save();c.font=FONT;const A=tr(l,'CO₂ 進','CO₂ in'),B=tr(l,'O₂ 出','O₂ out'),wide=l==='zh'?262:290,x=u.part===0?W-8-wide:u.part===4?480-wide/2:480-wide/2,y=u.part===0?578:u.part===4?568:22;plate(c,x,y,wide,36,C.muted);mol(c,'co2',x+34,y+18,.62);T(c,A,x+94+(l==='zh'?0:6),y+19,C.orange,22);mol(c,'oxygen',x+(l==='zh'?164:178),y+18,.8);T(c,B,x+(l==='zh'?216:240),y+19,C.pink,22);c.restore();});
}
const pickSpongy=()=>once('pickSpongy',()=>{const M=leafModel(),near=(x,y)=>M.near.reduce((a,b)=>Math.hypot(b.x-x,b.y-y)<Math.hypot(a.x-x,a.y-y)?b:a),a=near(455,346),b=near(470,430);const p=at(M.routes[2],.62);return{wall:[a.x-6,a.y-3],chl:[b.x-18,b.y+4],air:[SX+2,418]};});

// ═══ 3 · Chloroplast ═══════════════════════════════════════════════════════
const teacherFlowPaths=base.teacherFlowPaths,OX=506,OY=344,RX=332,RY=162,TILT=-.05;
const egg=(k,dx=0,dy=0)=>{const p=[];for(let i=0;i<48;i++){const a=i/48*TAU,e=1+.035*Math.cos(a*2+.6)+.02*Math.sin(a*3),x=Math.cos(a)*(RX-k)*e,y=Math.sin(a)*(RY-k)*e;p.push([OX+dx+x*Math.cos(TILT)-y*Math.sin(TILT),OY+dy+x*Math.sin(TILT)+y*Math.cos(TILT)]);}return p;};
// Grana: [x, y of the lowest disc, disc radius, number of discs]
const GRANA=[[232,398,36,8],[336,448,46,10],[338,268,40,3],[438,298,38,5],[446,440,44,6],[552,262,38,4],[554,446,42,6],[238,296,28,2]];
function disc(c,x,y,rx,ry,h,cols){c.fillStyle=cols[2];c.beginPath();c.ellipse(x,y+h,rx,ry,0,0,Math.PI);c.lineTo(x-rx,y);c.ellipse(x,y,rx,ry,0,Math.PI,0,true);c.closePath();c.fillStyle=wash(c,[[0,cols[3]],[.22,cols[1]],[.55,cols[2]],[1,cols[4]]],x-rx,0,x+rx,0);c.fill();c.strokeStyle=cols[4];c.lineWidth=.9;c.stroke();
  const g=c.createRadialGradient(x-rx*.35,y-ry*.5,1,x,y,rx);g.addColorStop(0,cols[0]);g.addColorStop(.6,cols[1]);g.addColorStop(1,cols[2]);c.fillStyle=g;c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fill();c.strokeStyle=cols[0];c.lineWidth=1;c.beginPath();c.ellipse(x,y,rx-.6,ry-.6,0,Math.PI*.95,Math.PI*1.75);c.stroke();}
function chloroStill(c){const R=rng(29);
  // outer body: a thick, glossy green shell with the near side sliced off
  const out=closed(egg(0));c.save();c.shadowColor='rgba(1,10,6,.85)';c.shadowBlur=60;c.shadowOffsetY=26;c.fillStyle='#255c2c';c.fill(closed(egg(0,0,9)));c.restore();
  c.fillStyle=wash(c,[[0,'#9ede66'],[.4,'#4a9a3d'],[1,'#143f22']],300,180,560,520);c.fill(closed(egg(0,0,9)));
  c.fillStyle=wash(c,[[0,'#e4fbb0'],[.35,'#93d160'],[1,'#3f8a3c']],280,180,600,510);c.fill(out);
  // the cut rim shows two separate membranes with a gap between them
  c.fillStyle='#1b4d2a';c.fill(closed(egg(8)));c.fillStyle=wash(c,[[0,'#d3f39a'],[.5,'#78bd52'],[1,'#3d863a']],280,180,600,510);c.fill(closed(egg(13)));
  const inn=closed(egg(21));const g=c.createRadialGradient(560,300,20,506,360,340);g.addColorStop(0,'#8cc569');g.addColorStop(.45,'#4d8d4a');g.addColorStop(1,'#1c4c31');c.fillStyle=g;c.fill(inn);
  c.save();c.clip(inn);for(const [w,a] of [[46,.22],[28,.22],[14,.28]]){c.strokeStyle=`rgba(5,30,18,${a})`;c.lineWidth=w;c.stroke(inn);}
  // stroma: a watery gel full of enzymes and tiny grains
  for(let i=0;i<34;i++)glow(c,220+R()*580,220+R()*250,24+R()*44,R()<.5?'#c8f09a':'#0f3a26',.12);
  speckle(c,180,180,660,330,900,['rgba(236,255,196,.32)','rgba(12,56,30,.3)','rgba(255,240,160,.24)'],R,1.15);
  for(let i=0;i<70;i++){const x=590+R()*210,y=215+R()*245;for(let k=0;k<4;k++)ball(c,x+(k%2)*4.4,y+(k>>1)*4.2,2.8,2.7,['#fff3c0','#d6bd62','#7f6a28']);}
  // starch grains and oil droplets
  for(const [x,y,a,b,r] of [[742,410,33,21,-.25],[640,470,17,10,.1],[806,336,17,24,.1],[640,232,20,12,-.1]]){c.save();c.shadowColor='rgba(4,24,14,.8)';c.shadowBlur=16;c.shadowOffsetY=8;ball(c,x,y,a,b,['#ffffff','#f3ecd2','#a99f7d'],r);c.restore();c.save();c.translate(x,y);c.rotate(r);c.strokeStyle='rgba(150,136,96,.5)';c.lineWidth=1.1;for(const k of [.74,.5,.26]){c.beginPath();c.ellipse(-a*.14*(1-k),0,a*k,b*k,0,0,TAU);c.stroke();}c.restore();}
  for(const [x,y,r] of [[770,262,7],[610,476,6],[500,222,5],[790,372,5],[392,214,5]])ball(c,x,y,r,r,['#fffbd8','#f2cf4c','#93701a']);
  c.restore();
  c.strokeStyle='rgba(16,64,32,.9)';c.lineWidth=1.6;for(const k of [0,8,13,21])c.stroke(closed(egg(k)));c.strokeStyle='rgba(250,255,222,.75)';c.lineWidth=2.4;for(const k of [2.6,15.4]){const p=egg(k);c.beginPath();for(let i=25;i<41;i++)c.lineTo(...p[i]);c.stroke();}
}
const LIT=['#e6ffa0','#7ccf45','#358a2c','#a6e565','#14501e'],OFF=['#62776a','#3f5a4a','#2a4437','#4d6557','#1a3026'];
const thylakoids=on=>c=>{const K=on?LIT:OFF;c.save();c.clip(closed(egg(22)));
  // stroma lamellae: flat sacs that join one stack to the next
  const link=(a,b,dy)=>{const A=GRANA[a],B=GRANA[b],p=curve([[A[0],A[1]-dy],[mix(A[0],B[0],.35),mix(A[1],B[1],.3)-dy+4],[mix(A[0],B[0],.65),mix(A[1],B[1],.7)-dy-3],[B[0],B[1]-dy]]);c.save();c.shadowColor='rgba(4,24,14,.7)';c.shadowBlur=8;c.shadowOffsetY=5;c.fillStyle=K[4];c.fill(ribbon(p,()=>10));c.restore();tubes(c,[{path:p,w0:9,w1:9}],[K[4],K[2],K[1],K[3],K[0]]);};
  for(const [a,b,d] of [[7,2,14],[2,3,10],[3,5,22],[0,1,34],[0,7,8],[1,4,22],[1,4,48],[4,6,14],[3,4,30],[6,4,40]])link(a,b,d);
  GRANA.slice().sort((p,q)=>p[1]-q[1]).forEach(([x,y,r,n])=>{c.save();c.shadowColor='rgba(3,20,12,.8)';c.shadowBlur=18;c.shadowOffsetY=8;c.fillStyle=K[4];c.beginPath();c.ellipse(x,y+4,r,r*.3,0,0,TAU);c.fill();c.restore();for(let i=0;i<n;i++)disc(c,x+Math.sin(i*2.1)*1.6,y-i*13,r*(1-(i===n-1?.05:0)),r*.29,8.6,K);});
  c.restore();};
function pillText(c,s,x,y,col,size){c.save();c.font=`700 ${size}px "Noto Sans TC",Arial,sans-serif`;const w=c.measureText(s).width+24;c.beginPath();c.roundRect(x-w/2,y-size*.78,w,size*1.5,size*.75);c.fillStyle='rgba(11,26,21,.84)';c.fill();c.restore();T(c,s,x,y,col,size);}
const ease={lit:1,co2:1,at:0};
function chloroplast(c,u,l){const t=u.t,active=u.light&&u.water&&u.co2,now=performance.now()/1000,dt=Math.min(.1,Math.max(0,now-ease.at));ease.at=now;
  const go=(k,to)=>{ease[k]+=(to-ease[k])*Math.min(1,dt*4);if(Math.abs(to-ease[k])<.01)ease[k]=to;};go('lit',u.light?1:0);go('co2',u.co2?1:0);
  backdrop(c);show(c,layer('chloro',chloroStill));
  if(ease.lit<1)show(c,layer('thyOff',thylakoids(false)));fade(c,ease.lit,()=>show(c,layer('thyOn',thylakoids(true))));
  // light energy caught by the membranes
  if(ease.lit>0&&u.light)fade(c,ease.lit*(u.water?1:.45),()=>{c.save();c.clip(once('eggClip',()=>closed(egg(22))));c.globalCompositeOperation='screen';GRANA.forEach(([x,y,r,n],i)=>glow(c,x,y-n*6,r*1.7,'#e8ff6a',.17+.1*Math.sin(t*2.4+i*1.1)));for(let i=0;i<16;i++){const g=GRANA[i%GRANA.length],v=mod(t*.5+i*.37),a=i*2.4;glow(c,g[0]+Math.cos(a)*g[2]*.7,g[1]-g[3]*11*(i*.29%1),9,'#fff6a8',.75*Math.sin(v*Math.PI));}c.restore();});
  if(ease.lit<1)fade(c,(1-ease.lit)*.6,()=>{const g=c.createLinearGradient(170,0,640,0);g.addColorStop(0,'rgba(4,14,11,.85)');g.addColorStop(1,'rgba(4,14,11,0)');c.fillStyle=g;c.fill(once('eggAll',()=>closed(egg(-2))));});
  if(ease.co2<1)fade(c,(1-ease.co2)*.65,()=>{const g=c.createLinearGradient(520,0,820,0);g.addColorStop(0,'rgba(4,14,11,0)');g.addColorStop(.6,'rgba(4,14,11,.85)');c.fillStyle=g;c.fill(once('eggAll',()=>closed(egg(-2))));});
  T(c,tr(l,'葉綠體','Chloroplast'),510,35,C.green,28);
  T(c,tr(l,'水','Water')+' H₂O',326,79,C.blue,28);T(c,tr(l,'二氧化碳','Carbon dioxide')+' CO₂',698,79,C.orange,26);
  base.flow(c,teacherFlowPaths.water,'water',C.blue,t,{enabled:u.water,count:2});
  base.flow(c,teacherFlowPaths.co2,'co2',C.orange,t,{enabled:u.co2,count:1});
  // light waves
  {const col=u.light?C.yellow:C.muted,s=u.light?t:0;fade(c,u.light?1:.5,()=>{for(const y of [299,349]){const p=[];for(let i=0;i<=54;i++){const f=i/54;p.push([38+212*f,y+Math.sin(f*8*Math.PI-s*2)*5*Math.min(1,(1-f)*6)]);}if(u.light)fade(c,.22,()=>line(c,p,col,11));line(c,p,col,4);head(c,[264,y],0,col,22,10);}});T(c,tr(l,'光','Light'),99,258,col,30);}
  const gc=u.light?C.green:C.muted,yc=u.co2&&u.light&&u.water?C.yellow:C.muted;
  box(c,264,272,136,95,gc);T(c,tr(l,'葉綠素','Chlorophyll'),332,l==='zh'?306:294,gc,l==='zh'?26:22);if(l==='zh')T(c,'吸收光',332,342,C.white,22);else{T(c,'Absorbs',332,321,C.white,22);T(c,'light',332,347,C.white,22);}
  box(c,612,272,172,95,yc);T(c,tr(l,'酵素','Enzymes'),698,306,yc,28);T(c,tr(l,'合成醣類','Build sugars'),698,342,C.white,22);
  {const on=u.light&&u.water,p=teacherFlowPaths.energy,col=on?C.orange:C.muted;line(c,[p[0],[592,330]],col,10);head(c,[611,330],0,col,24,13);if(on)for(let i=0;i<2;i++){const v=mod(t*.105+i/2),x=mix(p[0][0]+14,p[1][0]-30,v);fade(c,smooth(v/.07)*smooth((1-v)/.07),()=>{glow(c,x,330,34,'#fb923c',.5);box(c,x-18,312,36,36,C.orange);T(c,'H',x,330,C.orange,24);});}
   pillText(c,tr(l,'能量＋H','Energy + H'),504,274,on?C.orange:C.muted,26);pillText(c,tr(l,'由載體傳遞','Carried between stages'),504,397,C.white,22);}
  base.flow(c,teacherFlowPaths.oxygen,'oxygen',C.pink,t,{enabled:active,count:2});
  base.flow(c,teacherFlowPaths.glucose,'glucose',C.yellow,t,{enabled:active,count:2});
  base.flow(c,teacherFlowPaths.productWater,'water',C.blue,t,{enabled:active,count:2});
  T(c,tr(l,'氧氣','Oxygen')+' O₂',326,549,C.pink,28);T(c,tr(l,'醣類（葡萄糖）','Sugar (glucose)'),601,549,C.yellow,26);T(c,tr(l,'水','Water')+' H₂O',832,549,C.blue,28);
  T(c,tr(l,'水 → 氧氣；CO₂ → 醣類中的碳','Water supplies oxygen; CO₂ supplies the carbon in sugars'),480,600,C.white,24);
}

// ═══ 4 · Open and closed stoma, seen from the leaf surface ═════════════════
const GY=316,PAIR={open:{x:270,O:112,H:142,g:36,open:true},shut:{x:711,O:78,H:136,g:0,open:false}};
const inner=(q,y)=>{const v=y/(q.H*.62);return 1.4+(Math.abs(v)<1?q.g*Math.pow(1-v*v,.72):0);},outer=(q,y)=>q.O*Math.pow(Math.max(0,1-Math.pow(Math.abs(y)/q.H,2.15)),.52);
function kidney(q,s){const p=[],N=22;for(let i=0;i<=N;i++){const a=-Math.PI/2+Math.PI*i/N,y=Math.sin(a)*q.H;p.push([q.x+s*Math.max(inner(q,y)+4,outer(q,y)),GY+y]);}for(let i=N-1;i>0;i--){const y=(-1+2*i/N)*q.H*.985;p.push([q.x+s*inner(q,y),GY+y]);}return p;}
const midline=(q,s,a,b)=>{const p=[];for(let i=0;i<=16;i++){const y=mix(a,b,i/16)*q.H;p.push([q.x+s*(inner(q,y)*.52+outer(q,y)*.48+1),GY+y]);}return curve(p,2);};
const NUC={open:[-.66,.5],shut:[-.66,.5]};
function pairStill(c,key){const q=PAIR[key],R=rng(key==='open'?7:19);
  const seeds=[];const ring=(n,rx,ry,ph,j)=>{for(let i=0;i<n;i++){const a=ph+i/n*TAU;seeds.push([q.x+Math.cos(a)*rx+(R()-.5)*j,GY+Math.sin(a)*ry+(R()-.5)*j,1]);}};
  const k=q.O+38;ring(9,k,q.H+20,.2,10);ring(15,k+92,q.H+112,.1,10);seeds.push([q.x-20,GY,0],[q.x+20,GY,0]);
  const cells=voronoi(seeds,[q.x-330,GY-330,q.x+330,GY+330]);
  const EP={light:'#eefad2',mid:'#b0d798',dark:'#558a66',edge:'#1f4636',rim:'#eef8da',wall:4,out:2.4,gloss:0,shadow:'rgba(1,10,7,.85)',blur:26,drop:12};
  // outside cells: jigsaw borders, clear, no chloroplasts
  cells.filter(v=>v.seed[2]).forEach(v=>cell(c,jigsaw(v.poly,10,27),{...EP,inside:(e,x,y,w,h)=>{const cx=v.seed[0],cy=v.seed[1];glow(e,cx-10,cy-14,66,'#ffffff',.4);speckle(e,x-w/2,y-h/2,w,h,46,['rgba(255,255,236,.4)','rgba(60,110,88,.2)'],R,1.2);nucleus(e,cx+8,cy+6,8.5,'#c9b08a');}}));
  // the sheet of cells simply fades out: it carries on beyond the picture
  c.globalCompositeOperation='destination-in';c.save();c.translate(q.x,GY);c.scale(1,.94);const m0=c.createRadialGradient(0,0,150,0,0,206);m0.addColorStop(0,'#fff');m0.addColorStop(.55,'rgba(255,255,255,.86)');m0.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=m0;c.fillRect(-W,-H,W*2,H*2);c.restore();c.globalCompositeOperation='source-over';
  // the pore: a real hole, dark, with leaf-inside glimpsed far below
  c.save();c.shadowColor='rgba(0,8,6,.9)';c.shadowBlur=30;c.fillStyle='#0a1f19';c.beginPath();c.ellipse(q.x,GY,q.O*.8,q.H*.9,0,0,TAU);c.fill();c.restore();
  if(q.open){c.save();c.beginPath();c.ellipse(q.x,GY,q.g+6,q.H*.66,0,0,TAU);c.clip();c.fillStyle=wash(c,[[0,'#06120e'],[.5,'#0f2a22'],[1,'#081712']],0,GY-90,0,GY+90);c.fillRect(q.x-60,GY-110,120,220);for(const [x,y,r] of [[-24,-52,20],[20,-20,18],[-20,26,20],[22,60,20]]){glow(c,q.x+x,GY+y,r*1.4,'#4c8c4e',.3);}c.restore();}
  for(const s of [-1,1]){const pts=kidney(q,s),cols=q.open?{light:'#e9fbb0',mid:'#a4da62',dark:'#3f8a3a'}:{light:'#dff0a6',mid:'#9ec866',dark:'#4a7f3e'};
    cell(c,pts,{...cols,edge:'#153f20',rim:'#eafac0',wall:4.4,out:2.8,shadow:'rgba(1,12,7,.95)',blur:30,drop:10,gloss:0,inside:k=>{speckle(k,q.x+s*60-70,GY-q.H,140,q.H*2,190,['rgba(250,255,206,.36)','rgba(40,96,40,.2)'],R,1.1);
      // one continuous large vacuole
      const m=even(midline(q,s,-.45,.8),1),w=u=>.4+(q.open?53:25)*Math.pow(Math.sin(Math.PI*clamp(u)),.5)*(q.open?1:1+.1*Math.sin(u*26));
      k.save();k.shadowColor='rgba(10,60,50,.7)';k.shadowBlur=12;k.shadowOffsetY=4;k.fillStyle='#1c7f9c';k.fill(ribbon(m,w));k.restore();
      const V=q.open?ramp('#1f8fb0','#6fd8f2','#f0ffff',22):ramp('#1c6d88','#58b4cc','#cdeef4',22);V.forEach((col,i)=>{const f=i/21;k.fillStyle=col;k.fill(ribbon(m,w,1-f*.84,-.24*f,0,false));});
      // nucleus above it, chloroplasts in the thin cytoplasm
      const ny=-.62*q.H,nx=q.x+s*(inner(q,ny)*.5+outer(q,ny)*.5);nucleus(k,nx,GY+ny,q.open?14.5:12.5,'#f08a3c',s*.4);
      for(const [f,on] of [[-.34,1],[-.16,1],[.03,1],[.22,1],[.41,1],[.6,1],[-.2,0],[.02,0],[.25,0],[.47,0]]){const y=f*q.H,i=inner(q,y),o=outer(q,y),r=q.open?9:7.6,x=on?o-r*.6-7:i+r*.6+9,dy=4,j=on?outer(q,y+dy)-outer(q,y-dy):inner(q,y+dy)-inner(q,y-dy);plastid(k,q.x+s*x,GY+y,r,Math.atan2(dy*2,s*j));}
      for(const f of [-.86,.84]){const y=f*q.H;plastid(k,q.x+s*(outer(q,y)*.5+2),GY+y,q.open?8.4:7.4,s*.5*Math.sign(f)*-1);}
    }});
    // much thicker wall on the pore side
    c.save();c.clip(closed(pts));{const e=[];for(let i=0;i<=60;i++){const y=mix(-.74,.74,i/60)*q.H;e.push([q.x+s*inner(q,y),GY+y]);}for(const [col,w] of [['#3f6e2f',q.open?23:18],['#b9d878',q.open?19:14],['#f3fbc8',q.open?11:8]]){c.fillStyle=col;c.fill(ribbon(e,u=>w*Math.pow(Math.sin(Math.PI*clamp(u)),.5),1,0,0,false));}}c.restore();
    c.strokeStyle='rgba(255,255,236,.55)';c.lineWidth=3;c.beginPath();for(let i=0;i<=12;i++){const y=mix(-.72,-.2,i/12)*q.H;c.lineTo(q.x+s*(outer(q,y)-6),GY+y);}if(s<0)c.stroke();
  }
}
function waterArrow(c,x,y,dir,a){fade(c,a,()=>{for(const [k,w] of [[C.ink,8],[C.blue,4.5]]){line(c,[[x-dir*15,y],[x+dir*7,y]],k,w);head(c,[x+dir*(k===C.ink?19:17),y],dir>0?0:Math.PI,k,k===C.ink?16:13,k===C.ink?10:7.5);}});}
function guardComparison(c,u,l){const t=u.t,z=u.guardOriginalZoom||1,p=u.guardOriginalPan||{x:0,y:0};backdrop(c);
  c.save();c.translate(480+p.x,310+p.y);c.scale(z,z);c.translate(-480,-310);
  c.imageSmoothingQuality='high';for(const k of ['open','shut'])show(c,layer('pair-'+k,e=>pairStill(e,k),2.2));
  // water moves into the left cells and out of the right cells, across the outer wall
  for(const [key,dir] of [['open',1],['shut',-1]]){const q=PAIR[key];for(const s of [-1,1])[-.28,.1,.46].forEach((f,i)=>{const y=f*q.H,o=outer(q,y),a=o+34,b=o-(q.open?42:32);
    waterArrow(c,q.x+s*(o+3),GY+y,-s*dir,.9);for(let k=0;k<2;k++){const v=mod(t*.16+k/2+i*.21+(s>0?.13:0)),e=dir>0?v:1-v,x=mix(a,b,smooth(e));mol(c,'water',q.x+s*x,GY+y+14+Math.sin(t*1.7+i+k*3)*2,.62,smooth(v/.12)*smooth((1-v)/.12));}});}
  // gases pass straight through the open pore, away from or towards the viewer
  {const q=PAIR.open;for(let i=0;i<6;i++){const into=i%2===0,v=mod(t*.13+i/6),e=into?v:1-v,s=mix(.82,.3,e),x=q.x+[-9,10,8,-10,-6,9][i]*(1-e*.4)+Math.sin(t+i*2)*2,y=GY+[-58,-34,-6,18,44,66][i]*(1-e*.25);mol(c,into?'co2':'oxygen',x,y,s,smooth(v/.12)*smooth((1-v)/.12)*mix(1,.65,e),into?.5*Math.sin(i):t*.3+i);}}
  T(c,tr(l,'張開：吸水、膨脹','Open: water uptake'),270,40,C.blue,26);T(c,tr(l,'關閉：失水、膨壓下降','Closed: water loss'),711,40,C.orange,26);
  T(c,tr(l,'兩個保衛細胞','Two guard cells'),270,76,C.green,22);T(c,tr(l,'兩個保衛細胞','Two guard cells'),711,76,C.green,22);
  fade(c,1-smooth((z-1.05)/.4),()=>{leader(c,392,112,[330,150],C.white);leader(c,568,112,[664,150],C.white);});box(c,384,93,192,38,C.white);T(c,tr(l,'表皮細胞','Epidermal cells'),480,113,C.white,l==='zh'?24:22);
  const lg=[[160,'液胞','Vacuole',C.blue],[372,'細胞核','Nucleus',C.orange],[597,'葉綠體','Chloroplast',C.green],[818,'氣孔＝孔隙','Stoma = pore',C.white]];
  lg.forEach(([x,zh,en,col],i)=>{const s=tr(l,zh,en);c.save();c.font='700 24px "Noto Sans TC",Arial,sans-serif';const k=x-c.measureText(s).width/2-22;c.restore();if(i===0)ball(c,k,549,9,13,['#f0ffff','#6fd8f2','#1f8fb0']);if(i===1)nucleus(c,k,549,12,'#f08a3c');if(i===2)plastid(c,k-2,549,14,0);if(i===3){ball(c,k,549,8,13,['#0a1f19','#0a1f19']);c.strokeStyle='#eafac0';c.lineWidth=3;c.beginPath();c.ellipse(k,549,8,13,0,0,TAU);c.stroke();}T(c,s,x,549,col,24);});
  T(c,tr(l,'每個保衛細胞：一個連續的大液胞','Each guard cell: one continuous large vacuole'),480,598,C.blue,26);c.restore();
  // close-ups: labels in screen space, only once the camera has arrived
  const near=smooth((z-1.45)/.35);if(near>0){const key=p.x>0?'open':'shut',q=PAIR[key],P=(x,y)=>[480+p.x+(x-480)*z,310+p.y+(y-310)*z],m=midline(q,-1,-.42,.76),ny=-.62*q.H,cy=.22*q.H;
    tag(c,key==='open'?tr(l,'張開：吸水、膨脹','Open: water uptake'):tr(l,'關閉：失水、膨壓下降','Closed: water loss'),480,20,key==='open'?C.blue:C.orange,{align:'center',a:near});
    tag(c,tr(l,'細胞核','Nucleus'),20,112,C.orange,{to:P(q.x-(inner(q,ny)+outer(q,ny))*.5,GY+ny),a:near});
    tag(c,tr(l,'大液胞','Large vacuole'),20,250,C.blue,{to:P(...at(m,.4)),a:near});
    tag(c,tr(l,'葉綠體','Chloroplast'),20,500,C.green,{to:P(q.x-(outer(q,.6*q.H)-12),GY+.6*q.H),a:near});
    tag(c,tr(l,'表皮細胞','Epidermal cell'),940,112,C.white,{align:'right',to:P(q.x+q.O*.86+34,GY-q.H*.62),a:near});
    tag(c,tr(l,'氣孔＝孔隙','Stoma = pore'),940,558,C.yellow,{align:'right',to:P(q.x+1,GY+(key==='open'?.5:.3)*q.H),a:near});}
}
window.PhotosynthesisDraw={...base,plant,photo,chloroplast,guardComparison,focus,transportPaths};
})();
