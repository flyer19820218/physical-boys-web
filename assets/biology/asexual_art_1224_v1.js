/* Asexual reproduction · shared hand-coded art, 2026-12-24. window.AsexualArt
 * The lesson script keeps the timing, labels and captions; this file only draws the organisms from the numbers it is given:
 *   hiRes            1920x1200 backing store for the 960x600 lesson canvas (coordinates stay 960x600)
 *   paramecium       cilia, pellicle, oral groove, food and contractile vacuoles, macro- and micronucleus; pinches into two
 *   yeast            wall, vacuole, mitochondria; the nucleus stretches through the neck; septum, then a bud scar
 *   starfish         computed picture sheet (tools/art/asexual_1224/render.py) with moving tube feet
 *   spirogyra        cylindrical cells, helical chloroplast with pyrenoids, nucleus on strands, new cross walls
 *   blackMould / penicillium   two different fungi: sporangia on bread, brush-like conidiophores on orange peel
 * Everything is a pure function of time. Teaching models, not to scale, time compressed.
 */
(()=>{'use strict';
const DIR='assets/biology/asexual_hand_1224_v1/',V='?v=20261224a',TAU=Math.PI*2;
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,sm=u=>{u=clamp(u);return u*u*(3-2*u);};
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];},rgba=(h,a)=>`rgba(${rgb(h)},${a})`;
const tint=(a,b,u)=>{const p=rgb(a),q=rgb(b);return '#'+p.map((v,i)=>Math.round(mix(v,q[i],clamp(u))).toString(16).padStart(2,'0')).join('');};
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let r=Math.imul(seed^seed>>>15,1|seed);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
const PICS={};
function im(name){let q=PICS[name];if(!q){q=new Image();q.onload=()=>window.LivingBook&&window.LivingBook.draw();q.src=DIR+name+'.webp'+V;PICS[name]=q;}return q.complete&&q.naturalWidth?q:null;}
const store={},once=(k,f)=>store[k]||(store[k]=f());
function sprite(key,w,h,k,paint){return once(key,()=>{const e=document.createElement('canvas');e.width=Math.ceil(w*k);e.height=Math.ceil(h*k);const c=e.getContext('2d');c.scale(k,k);c.lineCap=c.lineJoin='round';paint(c);return e;});}
function trace(c,pts){c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);}
function stroke(c,pts,col,w){c.beginPath();trace(c,pts);c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function disc(c,x,y,rx,ry=rx,rot=0){c.beginPath();c.ellipse(x,y,Math.max(0,rx),Math.max(0,ry),rot,0,TAU);}
function closed(pts){const p=new Path2D(),n=pts.length;p.moveTo(...pts[0]);for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}p.closePath();return p;}
// a small lit ball or drop
function ball(c,x,y,rx,ry,light,midc,dark,rot=0){if(rx<=.2)return;c.save();c.translate(x,y);c.rotate(rot);c.scale(1,ry/rx);const g=c.createRadialGradient(-rx*.36,-rx*.42,rx*.04,0,0,rx*1.04);g.addColorStop(0,light);g.addColorStop(.42,midc);g.addColorStop(1,dark);c.fillStyle=g;c.beginPath();c.arc(0,0,rx,0,TAU);c.fill();c.restore();}
function glow(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}

function hiRes(){const e=document.getElementById('lessonCanvas');if(!e||e.dataset.hires)return;const c=e.getContext('2d'),k=2,raw=c.setTransform.bind(c);e.width=960*k;e.height=600*k;e.dataset.hires=k;
  c.setTransform=(a,b,d,f,x,y)=>typeof a==='number'?raw(a*k,b*k,d*k,f*k,x*k,y*k):raw(a);window.LivingBook.draw();}

// ── Nucleus shared by paramecium and yeast: one body that stretches, thins in the middle and becomes two ──
// p,q: centres; r1,r2: radii; neck: 1 = still joined … 0 = parted
function nucleus(c,p,q,r1,r2,neck,{flat=.72,bean=0}={}){
  const d=Math.hypot(q[0]-p[0],q[1]-p[1]),ang=d>1?Math.atan2(q[1]-p[1],q[0]-p[0]):0,parts=[];c.save();c.translate(p[0],p[1]);c.rotate(ang);
  const hAt=(x,o,r)=>{const u=(x-o)/r;return Math.abs(u)<1?Math.sqrt(1-u*u)*r*flat:0;};
  if(neck<=.02&&d>r1+r2)parts.push([-r1,r1,x=>hAt(x,0,r1)],[d-r2,d+r2,x=>hAt(x,d,r2)]);
  else parts.push([-r1,d+r2,x=>{const a=hAt(x,0,r1),b=hAt(x,d,r2),inn=x>0&&x<d?Math.min(r1,r2)*flat*neck*(.45+.5*Math.pow(Math.abs(2*x/d-1),1.6)):0,k=5,m=Math.max(a,b,inn);return m+(m>1?k*.5*Math.exp(-Math.abs(a-inn)/k)*(inn>0?.5:0):0);}]);
  for(const [x0,x1,f] of parts){const up=[],dn=[],n=26;for(let i=0;i<=n;i++){const x=mix(x0,x1,.5-.5*Math.cos(i/n*Math.PI)),h=f(x),s=bean*Math.sin((x-x0)/(x1-x0)*Math.PI)*3;up.push([x,-h+s]);dn.push([x,h*(1-bean*.28*Math.exp(-(((x-(x0+x1)/2)/9)**2)))+s]);}
    const path=new Path2D();up.forEach((q,i)=>i?path.lineTo(...q):path.moveTo(...q));dn.reverse().forEach(q=>path.lineTo(...q));path.closePath();
    const R=Math.max(r1,r2)*flat;c.save();c.rotate(0);const g=c.createLinearGradient(0,-R,0,R);g.addColorStop(0,'#d3b9f2');g.addColorStop(.38,'#9a78cb');g.addColorStop(1,'#4b3277');c.fillStyle=g;c.fill(path);c.clip(path);
    c.strokeStyle='rgba(43,24,78,.42)';c.lineWidth=7;c.stroke(path);const rd=rng(7);for(let i=0;i<70;i++){const x=mix(x0,x1,rd()),y=mix(-R,R,rd()),r=.7+rd()*1.7;c.fillStyle=i%3?'rgba(48,26,88,.42)':'rgba(236,222,255,.40)';disc(c,x,y,r);c.fill();}
    c.restore();c.strokeStyle='#e4d5fb';c.lineWidth=1.5;c.stroke(path);}
  c.restore();}

// ── Paramecium ─────────────────────────────────────────────────────────────
// s runs -1 (front, blunt) … 1 (rear, tapered); v -1 (back) … 1 (mouth side)
const slipT=s=>(s<0?Math.pow(1-Math.pow(-s,2.7),.55):Math.pow(1-Math.pow(s,1.85),.62))*(1+.14*s*(1-s*s)*1.6);
const slipB=s=>slipT(s)*(1.0-.15*Math.exp(-(((s+.34)/.28)**2)));
// each half seen as a daughter; while they are still joined the inner ends run smoothly into the neck
const halfOf=(f,s,k)=>{const u=s<0?Math.min(1,2*s+1):Math.max(-1,2*s-1),inner=s<0?u>0:u<0,v=Math.abs(u),e=.95*f(u);if(!inner||k>=1)return e;const soft=.95*Math.pow(.5+.5*Math.cos(v*Math.PI),.8)*(1+.1*Math.abs(u));return Math.hypot(mix(soft,e,Math.pow(k,3)),.10*(1-k)*v);};
const GRAN=once('gran',()=>{const r=rng(41);return Array.from({length:420},()=>[r()*2-1,(r()*2-1),.5+r()*r()*1.5,r()]);});
function body(cx,cy,a,b,k=0,rot=0){const T=s=>mix(slipT(s),halfOf(slipT,s,k),k),B=s=>mix(slipB(s),halfOf(slipB,s,k),k);return{cx,cy,a,b,k,rot,at:(s,v)=>{const x=a*s,y=v<0?v*b*T(s):v*b*B(s),q=Math.cos(rot),w=Math.sin(rot);return[cx+x*q-y*w,cy+x*w+y*q];}};}
function outline(B){const S=[],n=B.k>.01?22:34;if(B.k>.01){for(let i=0;i<=n;i++)S.push(-.5-.5*Math.cos(i/n*Math.PI));for(let i=1;i<=n;i++)S.push(.5-.5*Math.cos(i/n*Math.PI));}else for(let i=0;i<=n*1.4;i++)S.push(-Math.cos(i/(n*1.4)*Math.PI));
  const up=S.map(s=>B.at(s,-1)),dn=S.slice(1,-1).reverse().map(s=>B.at(s,1));return up.concat(dn);}
function resample(pts,step){const out=[];let left=0;for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length],L=Math.hypot(b[0]-a[0],b[1]-a[1]);while(left<L){const u=left/L;out.push([mix(a[0],b[0],u),mix(a[1],b[1],u),(b[1]-a[1])/L,-(b[0]-a[0])/L]);left+=step;}left-=L;}return out;}
// Cilia beat in waves that run along the body (each one slightly behind its neighbour).
function edgeCilia(c,ring,t,len,col,w,ph,rear){c.beginPath();const n=ring.length;ring.forEach(([x,y,nx,ny],i)=>{const beat=Math.sin(t*10-i*.27+ph),k=.42+beat*.40,L=len*(1+.10*Math.sin(i*2.7))*(rear?1+.45*Math.max(0,nx):1);const tx=-ny,ty=nx,sg=tx>0?1:-1;   // lean towards the rear
    const dx=nx*Math.cos(k)+tx*sg*Math.sin(k),dy=ny*Math.cos(k)+ty*sg*Math.sin(k),bend=k*.55,ex=nx*Math.cos(k+bend)+tx*sg*Math.sin(k+bend),ey=ny*Math.cos(k+bend)+ty*sg*Math.sin(k+bend);
    c.moveTo(x+nx,y+ny);c.quadraticCurveTo(x+dx*L*.55,y+dy*L*.55,x+dx*L*.5+ex*L*.55,y+dy*L*.5+ey*L*.55);});c.strokeStyle=col;c.lineWidth=w;c.stroke();}
function contractile(c,[x,y],size,ph){if(size<.05)return;const p=mod(ph),full=p<.74?sm(p/.74):1-sm((p-.74)/.10),r=(1.5+10.5*full)*size,canal=p<.74?mix(1,.42,p/.74):p<.84?.35:mix(.4,1,(p-.84)/.16);
  c.save();c.translate(x,y);for(let i=0;i<7;i++){c.save();c.rotate(i/7*TAU+.35+.12*Math.sin(i*5));const r0=r+.5,L=(15+3*Math.sin(i*3.1))*size,w=3.7*canal*size;c.beginPath();c.moveTo(r0,0);c.bezierCurveTo(r0+L*.18,-w*1.15,r0+L*.42,-w,r0+L,0);c.bezierCurveTo(r0+L*.42,w,r0+L*.18,w*1.15,r0,0);c.fillStyle='rgba(232,252,255,.88)';c.fill();c.strokeStyle='rgba(16,60,66,.55)';c.lineWidth=.8;c.stroke();c.restore();}
  const g=c.createRadialGradient(-r*.3,-r*.35,r*.05,0,0,r);g.addColorStop(0,'#ffffff');g.addColorStop(.35,'rgba(200,240,250,.92)');g.addColorStop(.82,'rgba(98,178,196,.88)');g.addColorStop(1,'rgba(240,255,255,.98)');disc(c,0,0,r);c.fillStyle=g;c.fill();c.strokeStyle='rgba(14,62,70,.6)';c.lineWidth=.9;c.stroke();c.restore();}
const FOODCOL=[['#ffe1a0','#c98a35','#6b3d10'],['#d8ef9c','#7ea33a','#36520f'],['#ffd2a0','#b5702e','#5a2c0c']];
function food(c,[x,y],r,i,t){if(r<.6)return;const q=FOODCOL[i%3];disc(c,x,y,r+1.7);c.fillStyle='rgba(224,250,242,.55)';c.fill();ball(c,x,y,r,r,q[0],q[1],q[2]);const rd=rng(90+i);for(let j=0;j<9;j++){const a=rd()*TAU+t*.4,d=Math.sqrt(rd())*r*.72;disc(c,x+Math.cos(a)*d,y+Math.sin(a)*d,r*(.10+rd()*.13));c.fillStyle=j%2?q[2]:q[0];c.globalAlpha*=.75;c.fill();c.globalAlpha/=.75;}}
// m: 1 = finished cell with one mouth; while dividing, features slide from whole-cell to daughter positions
function paramBody(c,B,t,o){
  const {k}=B,ring=resample(outline(B),2.5),path=new Path2D();ring.forEach((q,i)=>i?path.lineTo(q[0],q[1]):path.moveTo(q[0],q[1]));path.closePath();const b=B.b;
  c.save();c.lineCap=c.lineJoin='round';
  for(const [w,a] of [[34,.035],[20,.05],[10,.08]]){c.strokeStyle=`rgba(170,240,224,${a})`;c.lineWidth=w;c.stroke(path);}
  edgeCilia(c,ring,t,16,'rgba(150,205,196,.38)',.8,1.3,true);
  // body
  let g=c.createLinearGradient(0,B.cy-b,0,B.cy+b*1.05);g.addColorStop(0,'#c4eee2');g.addColorStop(.30,'#84c4b7');g.addColorStop(.66,'#468f88');g.addColorStop(1,'#1f5557');c.fillStyle=g;c.fill(path);
  c.save();c.clip(path);
  for(const [w,a] of [[b*.62,.10],[b*.36,.13],[b*.17,.18]]){c.strokeStyle=`rgba(8,48,54,${a})`;c.lineWidth=w;c.stroke(path);}
  const run=(v,a=-.985,e=.985,n=44)=>Array.from({length:n+1},(_,i)=>B.at(mix(a,e,i/n),v));
  c.beginPath();for(let r=-7;r<=7;r++)trace(c,run(Math.sin(r/8*Math.PI/2)));c.strokeStyle='rgba(222,250,240,.13)';c.lineWidth=1;c.stroke();
  stroke(c,run(-.60),'rgba(240,255,250,.10)',b*.30);stroke(c,run(-.68,-.93,.93),'rgba(246,255,252,.17)',b*.13);
  // cytoplasm: fine grains carried round by streaming
  const cols=['rgba(236,255,248,.62)','rgba(18,66,68,.50)','rgba(214,164,82,.62)'];for(let q=0;q<3;q++){c.beginPath();GRAN.forEach(([s,v,r,h],i)=>{if((i%7===0?2:i%2)!==q)return;const half=k>.01||o.half?1:0,w=.035*Math.sin(t*.7+h*TAU),ss=half&&k>.3&&Math.abs(s)<.05?s*2:s+w*(1-k),[x,y]=B.at(Math.max(-.97,Math.min(.97,ss)),v*.93+.05*Math.cos(t*.7+h*TAU));c.moveTo(x+r,y);c.arc(x,y,r,0,TAU);});c.fillStyle=cols[q];c.fill();}
  // oral groove: a hollow that runs in from the front of the mouth side and ends in the gullet
  for(const m of o.mouths){if(m.a<=.02)continue;c.save();c.globalAlpha*=m.a;const P=(s,v)=>B.at(m.f(s),v),A=[],E=[];for(let i=0;i<=18;i++){const u=i/18,s=mix(-.80,.06,u),mid=mix(.90,.30,Math.pow(u,1.25)),w=mix(.10,.20,Math.sin(u*Math.PI))*(u>.85?1-(u-.85)*3:1);A.push(P(s,mid-w));E.push(P(s+.03,Math.min(1.02,mid+w*1.15)));}
    const gp=new Path2D();A.forEach((q,i)=>i?gp.lineTo(...q):gp.moveTo(...q));E.slice().reverse().forEach(q=>gp.lineTo(...q));gp.closePath();const p0=P(-.5,.3),p1=P(-.35,.95);g=c.createLinearGradient(...p0,...p1);g.addColorStop(0,'rgba(6,38,46,.80)');g.addColorStop(.6,'rgba(14,66,70,.62)');g.addColorStop(1,'rgba(40,104,104,.55)');c.fillStyle=g;c.fill(gp);
    stroke(c,E,'rgba(232,255,247,.80)',1.8);stroke(c,A,'rgba(4,34,40,.55)',1.6);
    // gullet
    const gu=[];for(let i=0;i<=10;i++){const u=i/10;gu.push(P(mix(.03,.20,u),mix(.30,.02,u)+.08*Math.sin(u*Math.PI)));}for(const [cl,w] of [['rgba(222,250,242,.55)',b*.17],['rgba(8,44,52,.92)',b*.115]])stroke(c,gu,cl,w);
    c.beginPath();for(let i=1;i<18;i++){const [x,y]=A[i],[u,v]=E[i],w=.5+.28*Math.sin(t*12-i*.7);c.moveTo(x,y);c.quadraticCurveTo(mix(x,u,.3)+3,mix(y,v,.3),mix(x,u,w)+5*w,mix(y,v,w*.85));}c.strokeStyle='rgba(222,252,244,.72)';c.lineWidth=1;c.stroke();c.restore();}
  o.food.forEach(([s,v,r],i)=>food(c,B.at(s,v),r,i,t));
  o.cv.forEach(([s,v,z,ph])=>contractile(c,B.at(s,v),z*b/62,ph));
  c.restore();
  o.nuclei.forEach(n=>nucleus(c,...n));
  // cilia rows on the near surface
  c.save();c.clip(path);for(let r=-5;r<=5;r++){const v=Math.sin(r/6*Math.PI/2)*.98;c.beginPath();const n=Math.round(B.a/4.6);for(let i=1;i<n;i++){const s=-1+2*(i+(r&1?.5:0))/n;if(Math.abs(s)>.96)continue;const [x,y]=B.at(s,v),w=Math.sin(t*10-i*.55-r*.8);c.moveTo(x,y);c.quadraticCurveTo(x+3,y+v*2.5,x+5.5+w*2.2,y+v*5-w*1.6);}c.strokeStyle=`rgba(230,253,246,${.40-.02*Math.abs(r)})`;c.lineWidth=.85;c.stroke();}
  c.restore();
  // pellicle: refracting bright edge
  c.strokeStyle='rgba(8,40,44,.85)';c.lineWidth=4.2;c.stroke(path);c.strokeStyle='#dff6e4';c.lineWidth=2.3;c.stroke(path);
  edgeCilia(c,ring,t,14.5,'rgba(226,250,242,.72)',.8,0,true);c.restore();
}
const orbit=(i,t)=>{const a=i*2.1+t*.22;return[.06+Math.cos(a)*.52,.12+Math.sin(a)*.34];};
/* st: {cx,cy,a,b,nuc 0..1 nuclei parted, k 0..1 pinch, two:false|{a,b,d}} ; returns label anchors */
function paramecium(c,t,st){
  const R=34,wob=.012*Math.sin(t*1.3),cy=st.cy+2*Math.sin(t*1.1);
  const cvs=(f,z,o)=>[[f(-.56),-.42,z[0],t/3.4+o],[f(.60),-.34,z[1],t/3.4+.5+o]];
  if(!st.two){const k=st.k,B=body(st.cx,cy,st.a,st.b,k,wob),f1=s=>mix(s,(s-1)/2,k),f2=s=>(s+1)/2,nd=mix(0,.5,st.nuc),p=B.at(-nd,.06*(1-k)-.02),q=B.at(nd,.06*(1-k)-.02),r=mix(38,28,st.nuc),neck=1-sm((st.nuc-.35)/.5);
    const mp=B.at(-mix(.02,.53,sm(st.nuc*1.25)),.44),mq=B.at(mix(.02,.53,sm(st.nuc*1.25)),.44),foods=[];
    for(let i=0;i<6;i++){const h=i<3?-1:1,[s,v]=orbit(i,t),w=[h*.5+s*.62,v*1.1];foods.push([mix(w[0],h*.5+s*.5,k),v,[10,7.5,8.6][i%3]*.94]);}
    paramBody(c,B,t,{mouths:[{f:f1,a:1},{f:f2,a:sm((k-.2)/.6)}],food:foods,cv:[[mix(-.56,-.20,k),-.42,1,t/3.4],[mix(.60,.80,k),-.36,1,t/3.4+.5],[-.78,-.44,sm((k-.25)/.6)*.9,t/3.4+.3],[.22,-.44,sm((k-.25)/.6)*.9,t/3.4+.8]],nuclei:[[p,q,r,r,st.nuc<.02?1:neck,{bean:1-st.nuc}],[mp,mq,6.2,6.2,1-sm((st.nuc-.3)/.4)]]});
    const ci=B.at(k>.5?.62:.30,-1);return{nucleus:p,cilia:[ci[0]+2,ci[1]-9],bodies:[B]};}
  const out=[];for(const h of [-1,1]){const B=body(st.cx+h*st.two.d,cy+h*1.5*Math.sin(t*1.7),st.two.a,st.two.b,0,wob+h*.02*Math.sin(t*.9));out.push(B);const n=B.at(0,.02),m=B.at(-.06+.0,.44),foods=[];for(let i=0;i<3;i++){const j=h<0?i:i+3,[s,v]=orbit(j,t);foods.push([s,v,[10,7.5,8.6][i]*.94]);}
    const old=h<0?[t/3.4+.3,t/3.4]:[t/3.4+.8,t/3.4+.5];paramBody(c,B,t,{half:true,mouths:[{f:s=>s,a:1}],food:foods,cv:[[-.56,h<0?-.44:-.44,.95,old[0]],[.60,h<0?-.42:-.36,.95,old[1]]],nuclei:[[n,n,28,28,1,{bean:st.two.g}],[m,m,6.2,6.2,1]]});}
  const ci=out[1].at(.30,-1);return{nucleus:out[0].at(0,.02),cilia:[ci[0]+2,ci[1]-9],bodies:out};
}
// small still picture for the 1 → 2 → 4 → 8 boxes
function paramIcon(c,x,y,w=24){const q=sprite('pIcon',60,28,6,k=>{k.translate(30,14);const B=body(0,0,24,8.6),ring=resample(outline(B),1.7);k.beginPath();ring.forEach(([a,b,nx,ny])=>{k.moveTo(a,b);k.lineTo(a+nx*2.8+1.1,b+ny*2.8);});k.strokeStyle='rgba(214,244,235,.8)';k.lineWidth=.5;k.stroke();const p=closed(outline(B));const g=k.createLinearGradient(0,-9,0,9);g.addColorStop(0,'#d4f5ea');g.addColorStop(.4,'#84c4b7');g.addColorStop(1,'#2a686a');k.fillStyle=g;k.fill(p);k.strokeStyle='#e8fbf0';k.lineWidth=1;k.stroke(p);ball(k,1,.5,6,4,'#d3b9f2','#9a78cb','#4b3277');stroke(k,[[-18,5],[-9,4],[1,2]],'rgba(8,48,54,.6)',1.3);});c.drawImage(q,x-w*.6,y-w*.28,w*1.2,w*.56);}

// ── Budding yeast ──────────────────────────────────────────────────────────
const WALL='#f3d9a2';
function yeastShape(M,bud,neckW,joined){
  const mp=a=>[M.x+M.rx*Math.cos(a),M.y+M.ry*Math.sin(a)],bp=a=>[bud.x+bud.r*Math.cos(a),bud.y+bud.r*1.10*Math.sin(a)],ell=(f,n=48)=>Array.from({length:n},(_,i)=>f(i/n*TAU));
  if(!bud||bud.r<2)return[ell(mp)];if(!joined)return[ell(mp),ell(bp)];
  const e=mp(M.phi),dir=Math.atan2(bud.y-e[1],bud.x-e[0]),n=72,A=[],B=[];for(let i=1;i<n;i++){const p=mp(M.phi+i/n*TAU);if(Math.hypot(p[0]-e[0],p[1]-e[1])>neckW+5)A.push(p);}
  const be=bp(dir+Math.PI);for(let i=1;i<48;i++){const p=bp(dir+Math.PI+i/48*TAU),ins=((p[0]-M.x)/(M.rx+3))**2+((p[1]-M.y)/(M.ry+3))**2<1;if(!ins&&Math.hypot(p[0]-be[0],p[1]-be[1])>neckW*.88)B.push(p);}
  if(B.length<3)return[ell(mp)];
  let o=resample(A.concat(B),5).map(p=>[p[0],p[1]]);for(let k=0;k<14;k++)o=o.map((p,i)=>{const d=Math.hypot(p[0]-e[0],p[1]-e[1]),w=.5*clamp(1.5-d/(neckW+16)),a=o[(i+o.length-1)%o.length],b=o[(i+1)%o.length];return[mix(p[0],(a[0]+b[0])/2,w),mix(p[1],(a[1]+b[1])/2,w)];});return[o];}
function yeastCell(c,pts,x,y,r){const path=closed(pts);c.save();c.lineJoin='round';
  for(const [w,a] of [[40,.03],[24,.05]]){c.strokeStyle=`rgba(255,214,140,${a})`;c.lineWidth=w;c.stroke(path);}
  c.strokeStyle='#5d3a12';c.lineWidth=13;c.stroke(path);c.strokeStyle='#d9ae66';c.lineWidth=10.5;c.stroke(path);c.save();c.translate(-1.1,-1.5);c.strokeStyle=WALL;c.lineWidth=6;c.stroke(path);c.translate(-.5,-.7);c.strokeStyle='#fff3d2';c.lineWidth=1.8;c.stroke(path);c.restore();
  const g=c.createRadialGradient(x-r*.36,y-r*.44,r*.06,x,y,r*1.15);g.addColorStop(0,'#f6cf86');g.addColorStop(.48,'#cf9345');g.addColorStop(1,'#6f4216');c.fillStyle=g;c.fill(path);c.save();c.clip(path);for(const [w,a] of [[64,.045],[52,.05],[41,.055],[31,.06],[22,.075],[14,.09],[7,.12]]){c.strokeStyle=`rgba(64,30,4,${a})`;c.lineWidth=w;c.stroke(path);}
  return path;}   // caller draws the contents, then c.restore() twice
function yeastInside(c,x,y,rx,ry,t,seed,vac,scale=1){const r=rng(seed),n=Math.round(rx*ry/42);
  for(let q=0;q<3;q++){c.beginPath();const rr=rng(seed+q*77);for(let i=0;i<n/2;i++){const a=rr()*TAU,d=Math.sqrt(rr())*.95,px=x+Math.cos(a)*d*rx+Math.sin(t*1.1+i)*.9,py=y+Math.sin(a)*d*ry+Math.cos(t*.9+i)*.9,s=.6+rr()*1.2;c.moveTo(px+s,py);c.arc(px,py,s,0,TAU);}c.fillStyle=['rgba(255,238,196,.55)','rgba(86,44,8,.42)','rgba(255,214,140,.45)'][q];c.fill();}
  const mito=scale>.7?7:3;for(let i=0;i<mito;i++){const a=i/mito*TAU+seed+.4,d=.76,px=x+Math.cos(a)*rx*d,py=y+Math.sin(a)*ry*d,L=(9+r()*8)*Math.min(1,scale*1.1),h=a+1.57+(r()-.5)*.7,pts=[];for(let j=0;j<=10;j++){const u=j/10-.5;pts.push([px+Math.cos(h)*u*L*2+Math.cos(h+1.57)*Math.sin(u*6+t*.8+i)*2.6,py+Math.sin(h)*u*L*2+Math.sin(h+1.57)*Math.sin(u*6+t*.8+i)*2.6]);}stroke(c,pts,'rgba(82,30,6,.75)',7.4*Math.min(1,scale+.15));stroke(c,pts,'#c4602a',5.4*Math.min(1,scale+.15));c.save();c.translate(-.7,-1);stroke(c,pts,'rgba(255,196,140,.75)',1.5);c.restore();}
  for(let i=0;i<Math.round(7*scale);i++){const a=r()*TAU,d=.35+r()*.5;ball(c,x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d,3+r()*1.8,3+r()*1.8,'#fffbe0','#f6d75f','#a8791a');}
  if(vac&&vac[2]>2){const [vx,vy,vr]=vac,g=c.createRadialGradient(vx-vr*.34,vy-vr*.38,vr*.05,vx,vy,vr);g.addColorStop(0,'rgba(255,253,240,.95)');g.addColorStop(.35,'rgba(250,226,176,.80)');g.addColorStop(.86,'rgba(182,124,58,.80)');g.addColorStop(1,'rgba(255,240,206,.95)');disc(c,vx,vy,vr,vr*.94);c.fillStyle=g;c.fill();c.strokeStyle='rgba(96,52,12,.7)';c.lineWidth=1.4;c.stroke();const d=rng(seed+9);for(let i=0;i<Math.max(2,Math.round(vr/7));i++){const a=d()*TAU+Math.sin(t*(1.3+d())+i)*1.1,q=vr*(.2+.5*d());ball(c,vx+Math.cos(a)*q,vy+Math.sin(a)*q,2.1,2.1,'#fff','#b87a34','#5e3510');}disc(c,vx-vr*.36,vy-vr*.46,vr*.24,vr*.11,-.6);c.fillStyle='rgba(255,255,255,.72)';c.fill();}
}
function scar(c,x,y,dir,k,r=15){if(k<=0)return;c.save();c.globalAlpha*=k;c.translate(x,y);c.rotate(dir);disc(c,0,0,r*.50,r);c.fillStyle='#7a4a18';c.fill();c.strokeStyle='#5d3a12';c.lineWidth=7;c.stroke();c.strokeStyle='#e8c07a';c.lineWidth=5;c.stroke();c.translate(-.7,-.9);disc(c,0,0,r*.50,r);c.strokeStyle='#fff1cc';c.lineWidth=1.9;c.stroke();const g=c.createRadialGradient(0,0,0,0,0,r*.8);g.addColorStop(0,'rgba(238,196,124,.95)');g.addColorStop(1,'rgba(96,54,16,0)');c.save();c.scale(.45,1);disc(c,1,1,r*.62);c.fillStyle=g;c.fill();c.restore();c.restore();}
/* st: {M:{x,y,rx,ry,phi},bud:{x,y,r}|null,neck,joined,septum,nuc:{p,q,r1,r2,neck}|{one:p},scar:0..1,scarAt,dir} */
function yeast(c,t,st){const {M,bud}=st,shapes=yeastShape(M,bud,st.neck,st.joined);
  const gloss=(x,y,rx,ry)=>{c.save();c.translate(x-rx*.42,y-ry*.52);c.rotate(-.62);c.scale(1,.42);const g=c.createRadialGradient(0,0,0,0,0,rx*.40);g.addColorStop(0,'rgba(255,252,236,.50)');g.addColorStop(1,'rgba(255,252,236,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,rx*.40,0,TAU);c.fill();c.restore();};
  const fillM=()=>{yeastInside(c,M.x,M.y,M.rx,M.ry,t,3,[M.x-26,M.y+44,42]);gloss(M.x,M.y,M.rx,M.ry);},fillB=()=>{if(bud&&bud.r>12){yeastInside(c,bud.x,bud.y,bud.r*.94,bud.r*1.02,t,11,[bud.x+bud.r*.24,bud.y-bud.r*.38,Math.max(0,(bud.r-24)*.42)],clamp(bud.r/80));gloss(bud.x,bud.y,bud.r,bud.r*1.1);}};
  if(shapes.length===1){yeastCell(c,shapes[0],M.x,M.y,M.ry);if(bud&&bud.r>4){c.save();const g=c.createRadialGradient(bud.x-bud.r*.35,bud.y-bud.r*.45,1,bud.x,bud.y,bud.r*1.05);g.addColorStop(0,'rgba(252,218,150,.95)');g.addColorStop(.6,'rgba(214,154,76,.55)');g.addColorStop(1,'rgba(150,92,34,0)');c.fillStyle=g;disc(c,bud.x,bud.y,bud.r*1.05);c.fill();c.restore();}fillM();fillB();
    if(st.septum>0){const e=st.scarAt,n=[-Math.sin(st.dir),Math.cos(st.dir)],h=st.neck+15;for(const [col,w] of [['#7a4a18',7],[WALL,4.4]])for(const s of [-1,1])stroke(c,[[e[0]+n[0]*h*s,e[1]+n[1]*h*s],[e[0]+n[0]*h*s*(1-st.septum),e[1]+n[1]*h*s*(1-st.septum)]],col,w);}c.restore();c.restore();}
  else{yeastCell(c,shapes[0],M.x,M.y,M.ry);fillM();c.restore();c.restore();yeastCell(c,shapes[1],bud.x,bud.y,bud.r);fillB();c.restore();c.restore();scar(c,...st.scarAt,st.dir,st.scar);const w=[bud.x-Math.cos(st.dir)*bud.r*.95,bud.y-Math.sin(st.dir)*bud.r*1.04];scar(c,...w,st.dir,st.scar*.55,8);}
  const n=st.nuc;nucleus(c,n.p,n.q,n.r1,n.r2,n.neck,{flat:.82});
}

// ── Starfish ───────────────────────────────────────────────────────────────
const SF={cell:600,cols:6,n:24,units:420,base:-.35};
function starfish(c,cx,cy,g,t){const q=im('starfish');
  c.save();c.translate(cx,cy);c.save();c.translate(7,13);c.globalAlpha*=.55;for(let i=0;i<5;i++){const a=SF.base+i*TAU/5,L=i?142*clamp(g*1.15-(i%2)*.1):184,W=i?8+18*g:27;c.save();c.rotate(a);const s=c.createLinearGradient(0,0,L,0);s.addColorStop(0,'rgba(2,14,12,.55)');s.addColorStop(1,'rgba(2,14,12,.25)');c.fillStyle=s;disc(c,L*.5,0,L*.52,W);c.fill();c.restore();}c.restore();
  // tube feet reach out from under the arms, each with a small sucker
  for(let i=0;i<5;i++){const a=SF.base+i*TAU/5,late=clamp(g*1.15-(i%2)*.1),L=i?6+142*late:188,W=i?9+20*Math.pow(g,.8):31,bend=[.055,-.10,.09,-.08,.11][i],sc=i?.45+.5*g:1;if(i&&late<.12)continue;c.save();c.rotate(a);const n=Math.round(L/(i?13:12));
    for(let j=2;j<n;j++){const s=(j+.4)/n;if(s*L<(i?18+14*g:24))continue;const w=W*(1-.62*Math.pow(s,1.15))*Math.sqrt(Math.max(0,1-Math.pow(s,7))),u=s*L,b=bend*u*u/L;for(const sd of [-1,1]){const ph=t*1.7+j*1.9+sd+i,ext=(1.2+4.2*(.5+.5*Math.sin(ph)))*sc,x1=u+3*Math.cos(ph)*sc,y0=b+sd*(w-3),y1=b+sd*(w+ext),R=1.9*sc;c.lineCap='round';stroke(c,[[u,y0],[mix(u,x1,.5)+sd,mix(y0,y1,.6)],[x1,y1]],'#7a3d22',3.8*sc);stroke(c,[[u,y0],[mix(u,x1,.5)+sd,mix(y0,y1,.6)],[x1,y1]],'#e8a874',2.5*sc);disc(c,x1,y1,R*1.15,R*.8);c.fillStyle='#f8cfa4';c.fill();c.strokeStyle='#9a5a36';c.lineWidth=.6;c.stroke();}}c.restore();}
  if(q){const f=clamp(g)*(SF.n-1),i=Math.min(SF.n-2,Math.floor(f)),u=f-i,H=SF.units/2,one=(k,al)=>{if(al<=.01)return;c.save();c.globalAlpha*=al;c.drawImage(q,(k%SF.cols)*SF.cell,Math.floor(k/SF.cols)*SF.cell,SF.cell,SF.cell,-H,-H,H*2,H*2);c.restore();};one(i,1);one(i+1,u);}
  c.restore();}

// ── Spirogyra ──────────────────────────────────────────────────────────────
/* one filament: n cells of width w (they lengthen to 2w and gain a cross wall as g goes 0→1); map bends it */
function filament(c,t,{x0,y,n,w,h,g,rot,j0,cap}){
  const R=h/2,len=n*w*(1+g),mx=x0+len/2,cs=Math.cos(rot),sn=Math.sin(rot),M=(x,v)=>{const u=x-len/2,b=Math.sin((x+j0*w)/95+t*.7)*3.2,yy=v+b;return[mx+u*cs-yy*sn,y+u*sn+yy*cs];};
  const along=(v,a=0,e=len)=>{const m=Math.max(2,Math.round((e-a)/9)),o=[];for(let i=0;i<=m;i++)o.push(M(mix(a,e,i/m),v));return o;};
  const bul=9*cap,end=(x,sd)=>Array.from({length:9},(_,i)=>{const q=(i/8-.5)*Math.PI;return M(x+sd*Math.cos(q)*bul,Math.sin(q)*R*sd);});
  const pts=along(-R).concat(end(len,1),along(R).reverse(),end(0,-1)),path=new Path2D();pts.forEach((q,i)=>i?path.lineTo(...q):path.moveTo(...q));path.closePath();
  c.save();c.lineCap=c.lineJoin='round';
  for(const [k,a] of [[22,.05],[13,.08]]){c.strokeStyle=`rgba(190,255,214,${a})`;c.lineWidth=k;c.stroke(path);}   // slippery sheath
  c.fillStyle='rgba(20,66,52,.92)';c.fill(path);c.save();c.clip(path);
  for(const [v,k,a] of [[.0,1.5,.09],[-.12,1.0,.10],[-.30,.55,.13],[-.42,.22,.24]])stroke(c,along(v*h,-bul,len+bul),`rgba(196,255,214,${a})`,h*k*.6);stroke(c,along(R*.86,-bul,len+bul),'rgba(4,30,24,.45)',h*.22);
  const cw=len/n,turns=2*(1+g),rr=R*.80,helix=(front)=>{const segs=[];for(let j=0;j<n;j++){let cur=[];const N=Math.round(48*(1+g));for(let i=0;i<=N;i++){const u=i/N,q=u*turns*TAU+(j+j0)*1.1,z=Math.sin(q),on=front?z>=-.2:z<=.2;if(on)cur.push([j*cw+4+u*(cw-8),Math.cos(q)*rr,q]);else if(cur.length){segs.push(cur);cur=[];}}if(cur.length)segs.push(cur);}return segs;};
  const band=(segs,layers)=>{for(const [col,k,dy] of layers){c.beginPath();for(const s of segs)if(s.length>1)trace(c,s.map(([x,v,q])=>M(x+.55*Math.sin(q*5),v+dy)));c.strokeStyle=col;c.lineWidth=k;c.stroke();}};
  band(helix(false),[['#0f4a22',7,0],['#2b8038',5.2,-.2],['#3f9a45',2,-.8]]);
  // nucleus hangs in the middle of the cell on fine strands
  for(let j=0;j<n;j++){const parts=g>.42?[.5-.25*sm((g-.42)/.4),.5+.25*sm((g-.42)/.4)]:[.5];for(const u of parts){const x=(j+u)*cw;c.beginPath();for(let i=0;i<8;i++){const a=i/8*TAU+.3,p=M(x,0),q=M(x+Math.cos(a)*15,Math.sin(a)*rr);c.moveTo(...p);c.lineTo(...q);}c.strokeStyle='rgba(214,250,226,.5)';c.lineWidth=1;c.stroke();const p=M(x,0);ball(c,p[0],p[1],7.4,6,'#f4e6ff','#a988d6','#553a86');disc(c,p[0]+.8,p[1]+.6,2.2);c.fillStyle='#432a72';c.fill();}}
  const fr=helix(true);band(fr,[['#0d3f1b',7.8,.8],['#36a53a',6,0],['#7ddc55',3,-.9],['rgba(222,255,168,.85)',1.1,-2]]);
  for(const s of fr)for(let i=6;i<s.length;i+=9){const p=M(s[i][0],s[i][1]);ball(c,p[0],p[1],2.3,2.3,'#ffffff','#d4f59a','#5f9e33');}
  stroke(c,along(-R*.66,0,len),'rgba(240,255,246,.30)',2.6);c.restore();
  c.strokeStyle='#0b2f22';c.lineWidth=5;c.stroke(path);c.strokeStyle='#c9f3d2';c.lineWidth=2.6;c.stroke(path);
  const wall=(x,k)=>{if(k<=0)return;for(const [col,lw] of [['#0b2f22',5.4],['#c9f3d2',3],['rgba(30,96,62,.9)',.9]])for(const s of [-1,1])stroke(c,[M(x,s*R),M(x,s*R*(1-k))],col,lw);};
  for(let j=1;j<n;j++)wall(j*cw,1);const k=sm((g-.5)*2);for(let j=0;j<n;j++)wall((j+.5)*cw,k);
  c.restore();}

// ── Fungi ──────────────────────────────────────────────────────────────────
function curve(p,q,bow,n=18){const o=[],dx=q[0]-p[0],dy=q[1]-p[1];for(let i=0;i<=n;i++){const u=i/n,b=Math.sin(u*Math.PI)*bow;o.push([p[0]+dx*u-dy*b,p[1]+dy*u+dx*b]);}return o;}
function hypha(c,pts,w,a=1,cols=['#38433f','#aebcae','#e9efe0','#ffffff']){c.save();c.globalAlpha*=a;c.lineCap=c.lineJoin='round';stroke(c,pts,cols[0],w+1.8);stroke(c,pts,cols[1],w);c.translate(-w*.14,-w*.10);stroke(c,pts,cols[2],w*.56);c.translate(-w*.08,-w*.06);stroke(c,pts,cols[3],w*.2);c.restore();}
// a cottony mat of threads over the food (still picture)
function mat(key,w,seed,dens,tone){return sprite(key,w,96,2,c=>{const r=rng(seed);for(let L=0;L<3;L++)for(let i=0;i<dens;i++){let x=6+r()*(w-12),y=78+r()*14-L,a=-Math.PI/2+(r()-.5)*3.3,cv=(r()-.5)*.30;const pts=[[x,y]],m=8+Math.floor(r()*13);for(let j=0;j<m;j++){a+=cv+(r()-.5)*.75;x+=Math.cos(a)*4.3;y+=Math.sin(a)*3.0;if(y>90||x<3||x>w-3||y<4)break;pts.push([x,y]);}if(pts.length<3)continue;const k=.18+L*.24;stroke(c,pts,`rgba(14,34,30,${k*.55})`,1.8);stroke(c,pts,rgba(tone,k+.12),L===2?1.05:.8);}});}
function grow(c,pts,u,w,a){if(u<=0)return;const n=Math.max(1,(pts.length-1)*clamp(u)),i=Math.floor(n),o=pts.slice(0,i+1);if(i<pts.length-1)o.push([mix(pts[i][0],pts[i+1][0],n-i),mix(pts[i][1],pts[i+1][1],n-i)]);if(o.length>1)hypha(c,o,w,a);}
// a young thread with side branches, for one germinating spore
const YOUNG=i=>once('young'+i,()=>{const r=rng(300+i*17),mk=(x,y,a,m,cv)=>{const o=[[x,y]];for(let j=0;j<m;j++){a+=cv+(r()-.5)*.35;x+=Math.cos(a)*3.6;y+=Math.sin(a)*(Math.sin(a)>0?1.2:3.4);o.push([x,y]);}return{o,a};};const main=mk(0,0,-Math.PI/2+.15+r()*.75,10+Math.floor(r()*7),(r()-.45)*.10),br=[];for(let b=0;b<3;b++){const k=3+b*3+Math.floor(r()*2),p=main.o[Math.min(k,main.o.length-1)];br.push({k:k/(main.o.length-1),o:mk(p[0],p[1],-Math.PI/2+(b%2?1:-1)*(.8+r()*.6),6+Math.floor(r()*6),(r()-.5)*.2).o});}return{main:main.o,br};});
function germinate(c,x,y,i,g){if(g<=0)return;const q=YOUNG(i);c.save();c.translate(x,y);if(x>822||(x>806&&i%2))c.scale(-1,1);grow(c,q.main,g*1.25,1.7,.95);for(const b of q.br)grow(c,b.o,(g-b.k*.7)*2.2,1.25,.85);c.restore();}
function pic(c,name,x,y,w){const q=im(name);if(q)c.drawImage(q,x,y,w,w*q.naturalHeight/q.naturalWidth);else{c.fillStyle='#d6a35c';c.beginPath();c.roundRect(x,y,w,108,16);c.fill();}}
const LAND=(i,g)=>[776+(i*29)%132,459+(i*7)%12];
/* the same flight as before: 16 spores leave the four heads, drift over and settle on the second piece of food */
function flight(i,from,fly){const [tx,ty]=LAND(i),e=u=>1-Math.pow(1-clamp(u),3),u=e(fly*(1.2-(i%4)*.05)),w=1-u;return{u,x:mix(from[0],tx,u)+Math.sin(u*Math.PI*2+i)*18,y:mix(from[1],ty,u)-Math.sin(u*Math.PI)*120,tx,ty,w};}

// Black bread mould: runner with root-like threads, tall unbranched stalks, one black round case on each
const SPO=[[502,306,24,-.09,0],[568,208,28,.07,0],[634,284,25,-.07,1],[706,236,27,.09,1]],NODE=[[538,464],[664,466]];
const darkSpore=()=>sprite('darkSpore',14,12,8,c=>{ball(c,7,6,5.4,4.4,'#c4cbd4','#4a5160','#12151d');c.beginPath();c.ellipse(7,6,5.4,4.4,0,0,TAU);c.strokeStyle='rgba(186,196,208,.85)';c.lineWidth=.7;c.stroke();c.strokeStyle='rgba(210,218,228,.35)';c.lineWidth=.45;for(const k of [-.45,0,.45]){c.beginPath();c.ellipse(7,6,5,Math.abs(k)*4.2+.4,0,k<0?Math.PI:0,k<0?TAU:Math.PI);c.stroke();}});
const caseSprite=v=>sprite('case'+v,72,72,5,c=>{const r=rng(60+v),R=29;c.translate(36,36);glow(c,0,0,35,'#8fa3b8',.20);ball(c,0,0,R,R,'#6c7686','#262b36','#07090e');c.save();disc(c,0,0,R);c.clip();
  for(let i=0;i<620;i++){const z=r(),a=r()*TAU,q=Math.sqrt(1-z*z)*R,x=Math.cos(a)*q,y=Math.sin(a)*q,lit=clamp(.5-(x*.55+y*.7)/R*.62),s=(1.0+.7*r())*(.55+.45*z);ball(c,x,y,s*1.25,s,tint('#3b4250','#dfe6ee',lit),tint('#14171f','#5b6575',lit),'#05070b',a);}
  const g=c.createRadialGradient(-R*.35,-R*.42,2,0,0,R);g.addColorStop(0,'rgba(232,240,250,.30)');g.addColorStop(.45,'rgba(120,134,152,.05)');g.addColorStop(.86,'rgba(4,6,10,.38)');g.addColorStop(1,'rgba(170,190,206,.42)');c.fillStyle=g;c.fillRect(-R,-R,2*R,2*R);c.restore();
  disc(c,0,0,R);c.strokeStyle='rgba(206,220,232,.75)';c.lineWidth=.9;c.stroke();c.beginPath();for(let i=0;i<64;i++){const a=i/64*TAU;c.moveTo(Math.cos(a)*R,Math.sin(a)*R);c.lineTo(Math.cos(a)*(R+1.6+r()),Math.sin(a)*(R+1.6+r()));}c.strokeStyle='rgba(206,220,232,.5)';c.lineWidth=.5;c.stroke();});
function blackMould(c,t,{burst,fly,germ}){
  const far=sprite('farMould',300,300,1,k=>{k.filter='blur(2.2px)';const r=rng(4);for(let i=0;i<9;i++){const x=18+i*27+r()*10,y=110+r()*110;stroke(k,curve([x,286],[x+(r()-.5)*24,y],(r()-.5)*.12),'rgba(190,206,196,.34)',2);ball(k,x+(r()-.5)*6,y,8+r()*4,8+r()*4,'#5a6470','#2c323c','#12161c');}});
  c.drawImage(far,466,166,300,308);
  pic(c,'bread',474,452,256);pic(c,'breadSmall',752,452,176);
  c.drawImage(mat('matB0',256,21,150,'#e6eadf'),474,376,256,96);
  // runner (stolon) and root-like threads (rhizoids)
  hypha(c,curve([480,470],NODE[0],-.16),4);hypha(c,curve(NODE[0],NODE[1],-.20),4.4);hypha(c,curve(NODE[1],[724,462],-.18),3.6);
  NODE.forEach(([x,y],k)=>{for(let i=0;i<6;i++){const a=.35+i*.49,L=20+((i*13+k*7)%15);hypha(c,curve([x,y],[x+Math.cos(a)*L,y+Math.sin(a)*L],(i%2?.16:-.16)),1.7,.9,['#5a3f22','#a98a5c','#dcc596','#f4e6c4']);}});
  SPO.forEach(([x,y,R,bow,k],i)=>{const sw=Math.sin(t*1.1+i*1.7)*2.6,tip=[x+sw,y+R*.86],base=[NODE[k][0]+(i%2?7:-7),NODE[k][1]];hypha(c,curve(base,tip,bow),4.6);
    const cx=x+sw,cy=y,fade=clamp(burst*1.15),shrink=sm((burst-.55)/.45);
    // columella: the dome that stays when the thin case has broken
    c.save();c.translate(cx,cy+R*.86);const h=mix(R*1.02,R*.42,shrink),w=mix(R*.56,R*.78,shrink);c.beginPath();c.moveTo(-3,2);c.bezierCurveTo(-w*1.25,-h*.05+shrink*7,-w*1.05,-h*1.15,0,-h);c.bezierCurveTo(w*1.05,-h*1.15,w*1.25,-h*.05+shrink*7,3,2);c.closePath();const g=c.createRadialGradient(-w*.35,-h*.75,1,0,-h*.35,w*1.4);g.addColorStop(0,'#fbfcf2');g.addColorStop(.5,'#b3bcae');g.addColorStop(1,'#4b5650');c.fillStyle=g;c.fill();c.strokeStyle='#2c3834';c.lineWidth=1.1;c.stroke();
    const d=rng(70+i);for(let j=0;j<11;j++){const a=-Math.PI*d(),q=.92;c.drawImage(darkSpore(),Math.cos(a)*w*q-3.2,-h*.45+Math.sin(a)*h*.5-2.8,6.4,5.6);}c.restore();
    if(fade<1){c.save();c.globalAlpha*=1-fade;const S=R/29*72*(1+.10*burst);c.drawImage(caseSprite(i%2),cx-S/2,cy-S/2,S,S);c.restore();}
    if(burst>0){const p=rng(500+i),age=fly*2.6;for(let j=0;j<46;j++){const a=p()*TAU,sp=.4+p()*.9,z=Math.sqrt(p()),life=clamp(1-age/(1.1+p()*1.3)),e=1-Math.exp(-age*2.2);if(life<=0)continue;c.save();c.globalAlpha*=Math.min(1,burst*3)*life;const s=5+p()*3;c.drawImage(darkSpore(),cx+Math.cos(a)*(R*z*.9+e*46*sp)+age*13*sp-s/2,cy+Math.sin(a)*(R*z*.9+e*36*sp)+age*age*3-s/2,s,s*.86);c.restore();}
      if(burst<1){c.save();c.globalAlpha*=.6*(1-burst);c.strokeStyle='#dfe8ee';c.lineWidth=1.4;for(let j=0;j<5;j++){c.beginPath();c.arc(cx,cy,R+2+burst*9,j*1.26+i,j*1.26+i+.7);c.stroke();}c.restore();}}});
  if(fly>0)for(let i=0;i<16;i++){const s=SPO[i%4],f=flight(i,[s[0],s[1]],fly);if(f.u>=1)germinate(c,f.tx,f.ty,i,germ);const k=11*(f.u>=1?1+.12*clamp(germ*4):1);c.save();c.translate(f.x,f.y);c.rotate(i+f.w*3);c.drawImage(darkSpore(),-k/2,-k*.43,k,k*.86);c.restore();}
}

// Penicillium: septate stalk → branches → flask-shaped cells → chains of blue-green conidia, like a brush
const conid=v=>sprite('conid'+v,14,14,8,c=>{const [a,b,d]=[['#e6fff6','#4fc0a2','#0f5a4a'],['#a8e6d2','#2f8f78','#0b4338']][v];ball(c,7,7,5.6,5.4,a,b,d);const r=rng(8+v);for(let i=0;i<30;i++){const q=r()*TAU,z=Math.sqrt(r())*5;disc(c,7+Math.cos(q)*z,7+Math.sin(q)*z,.38);c.fillStyle=i%2?'rgba(8,70,58,.30)':'rgba(236,255,248,.20)';c.fill();}disc(c,7,7,5.6,5.4);c.strokeStyle='rgba(6,48,40,.8)';c.lineWidth=.6;c.stroke();});
const PEN=[{b:[532,464],x:526,y:318,s:.94},{b:[604,466],x:612,y:290,s:1.12},{b:[690,464],x:702,y:330,s:.90}];
const GLASS=['#33524a','#a9c7b4','#e2f0dc','#ffffff'];
const BRUSH=i=>once('brush'+i,()=>{const r=rng(120+i*9),seg=[],flask=[],chain=[],P=(p,a,L)=>[p[0]+Math.sin(a)*L,p[1]-Math.cos(a)*L];[-.38,.02,.36].forEach((ra,ri)=>{const p0=[0,ri===1?0:7],p1=P(p0,ra,ri===1?17:22);seg.push([p0,p1,5]);[-.25,0,.25].forEach((ma,mi)=>{const a=ra*.72+ma+(r()-.5)*.08,p2=P(p1,a,14+r()*2);seg.push([p1,p2,4]);[-.17,.17].forEach((fa,fi)=>{const f=a*.86+fa,p3=P(p2,f,14);flask.push([p2,p3,f]);const pts=[];let q=p3,h=f;const m=7+Math.floor(r()*3);for(let k=0;k<m;k++){q=P(q,h,k?9.2:5.6);h=h*.93+(r()-.5)*.09;pts.push(q);}chain.push({pts,back:(ri+mi+fi)%2});});});});return{seg,flask,chain};});
function penicillium(c,t,{burst,fly,germ}){
  pic(c,'orange',474,452,256);pic(c,'orangeSmall',752,452,176);
  // powdery colony on the peel: white margin, blue-green middle
  c.drawImage(sprite('colony',256,34,3,k=>{const r=rng(31);k.save();k.beginPath();k.roundRect(3,2,250,24,9);k.clip();for(let i=0;i<2300;i++){const a=r()*TAU,q=Math.pow(r(),.55),x=130+Math.cos(a)*116*q,y=13+Math.sin(a)*11*q;disc(k,x,y,.7+r()*1.5,.5+r()*.8);k.fillStyle=q>.83?rgba('#f4f8ee',.75):rgba(tint('#2c8c78','#9fe0c8',r()),.62);k.fill();}k.restore();}),474,452,256,34);
  c.drawImage(mat('matP0',256,55,95,'#d6ece0'),474,376,256,96);
  PEN.forEach((q,i)=>{const sw=Math.sin(t*1.0+i*2)*.018,tip=[q.x+(q.y-q.b[1])*-sw,q.y],st=curve(q.b,tip,(i-1)*.05),k=q.s;hypha(c,st,7.4,1,GLASS);
    c.save();c.strokeStyle='rgba(40,84,72,.8)';c.lineWidth=1.3;for(const u of [.22,.47,.72]){const p=st[Math.round(u*18)];c.beginPath();c.moveTo(p[0]-3.6,p[1]);c.quadraticCurveTo(p[0],p[1]+1.6,p[0]+3.6,p[1]);c.stroke();}c.restore();
    const B=BRUSH(i);c.save();c.translate(...tip);c.rotate(sw*2.2);c.scale(k,k);
    const left=(ch,j)=>ch.pts.length-Math.ceil(clamp(burst*1.1-(j%5)*.02)*(2+j%3)),beads=back=>B.chain.forEach((ch,j)=>{if(ch.back!==back)return;const m=left(ch,j);for(let e=m-1;e>=0;e--){const p=ch.pts[e],w=Math.sin(t*1.6+j+e*.3)*.10*e,R=6.0-e*.05;c.drawImage(conid(back),p[0]+w-R,p[1]-R,2*R,2*R);}});
    const fl=B.flask;beads(1);B.seg.forEach(([a,b,w])=>hypha(c,[a,b],w,1,GLASS));fl.forEach(([a,b,f])=>{c.save();c.translate(...a);c.rotate(f);c.beginPath();c.moveTo(-1.5,1);c.bezierCurveTo(-4.4,-4,-3.8,-8,-1.2,-11);c.lineTo(-1.1,-14.5);c.lineTo(1.1,-14.5);c.lineTo(1.2,-11);c.bezierCurveTo(3.8,-8,4.4,-4,1.5,1);c.closePath();const g=c.createLinearGradient(-4,0,4,0);g.addColorStop(0,'#f4fcee');g.addColorStop(.5,'#b9d8c2');g.addColorStop(1,'#5d8a78');c.fillStyle=g;c.fill();c.strokeStyle='#2f554a';c.lineWidth=.8;c.stroke();c.restore();});beads(0);
    // the outer spores come loose and float off
    if(burst>0){const p=rng(900+i),age=fly*2.6;B.chain.forEach((ch,j)=>{for(let e=Math.max(1,left(ch,j));e<ch.pts.length;e++){const sp=.5+p(),life=clamp(1-age/(1.2+p()*1.3)),d=1-Math.exp(-age*1.7),q=ch.pts[e];if(life<=0)continue;c.save();c.globalAlpha*=life;c.drawImage(conid(0),q[0]+d*34*sp+Math.sin(age*3+j)*4-5.4,q[1]-d*24*(p()-.25)-5.4,10.8,10.8);c.restore();}});}
    c.restore();});
  if(fly>0)for(let i=0;i<16;i++){const s=PEN[i%3],f=flight(i,[s.x+((i*7)%40)-20,s.y-88*s.s],fly);if(f.u>=1)germinate(c,f.tx,f.ty,i,germ);const k=11.6*(f.u>=1?1+.12*clamp(germ*4):1);c.drawImage(conid(0),f.x-k/2,f.y-k/2,k,k);}
}
['starfish','bread','breadSmall','orange','orangeSmall'].forEach(im);
window.AsexualArt={hiRes,paramecium,paramIcon,yeast,starfish,filament,blackMould,penicillium,SF};
})();
