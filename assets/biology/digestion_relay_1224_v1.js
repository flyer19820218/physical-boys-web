/* Digestion relay, 2026-12-24. Two batons, four differently shaped enzymes.
 *   starch  --amylase-->  maltose  --maltase-->   glucose
 *   protein --protease--> peptides --peptidase--> amino acids
 * window.DigestRelay = { draw, drawSite }. Both are pure functions of their arguments (no clock, no state).
 * Every active site is carved by the outline of the substrate it holds, so the fit is geometric. When a
 * wrong substrate arrives, the place where it gets stuck is computed from the same outlines.
 * Teaching shapes only: not molecular structures, counts, sizes or speeds.
 */
(function(root){'use strict';
const TAU=Math.PI*2,INK='#0b1a15',CHALK='#f2ecd9',YELLOW='#fde047',TEAL='#55e9ff',GREEN='#4ade80',PINK='#f472b6',ORANGE='#fb923c',MUTED='#b6c9bf';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,u)=>a+(b-a)*u,smooth=u=>{u=clamp(u);return u*u*(3-2*u);},ease=(p,a,b)=>smooth((p-a)/(b-a));
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];};
const rgba=(h,a)=>`rgba(${hex(h).join(',')},${a})`;
const tint=(a,b,u)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(mix(v,q[i],u)).toString(16).padStart(2,'0')).join('');};
const fade=(c,a,fn)=>{if(a<=.01)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore();};

// ── geometry shared by substrates and pockets (unit scale) ─────────────────
const STEP=44,HEX=20,AA=17.5;
const hexagon=(x,y)=>Array.from({length:6},(_,i)=>{const a=i*Math.PI/3-Math.PI/6;return[x+Math.cos(a)*HEX,y+Math.sin(a)*HEX];});
function aminoShape(x,y,i,r=AA){
  const k=((i%3)+3)%3,out=[];
  if(k!==1){for(let j=0;j<40;j++){const a=j/40*TAU;out.push([x+Math.cos(a)*r,y+Math.sin(a)*r]);}return out;}
  const h=r*.9,q=5,rot=.2;                                   // rounded, slightly turned square
  for(const [cx,cy,a] of [[h-q,h-q,0],[-h+q,h-q,Math.PI/2],[-h+q,-h+q,Math.PI],[h-q,-h+q,Math.PI*1.5]])for(let j=0;j<=5;j++){const b=a+j*Math.PI/10,px=cx+Math.cos(b)*q,py=cy+Math.sin(b)*q;out.push([x+px*Math.cos(rot)-py*Math.sin(rot),y+px*Math.sin(rot)+py*Math.cos(rot)]);}
  return out;
}
const link=(a,b)=>{const lo=a[0]<b[0]?a:b,hi=a[0]<b[0]?b:a;return[[lo[0],lo[1]-4],[hi[0],hi[1]-4],[hi[0],hi[1]+4],[lo[0],lo[1]+4]];};
// Bound poses. Starch lies flat in a long groove; a protein chain folds into a cleft.
const RISE=[[0,0],[44,0],[88,0],[130,-14],[168,-36],[204,-61],[242,-83],[284,-97]];
const groove=j=>{const q=RISE[Math.min(7,Math.abs(j))];return[Math.sign(j)*q[0],q[1]];};   // cut lies between j=-1 and j=0
const FOLD=[[22,0],[49,-35],[76,-70],[114,-92],[157,-97],[201,-97],[245,-97]];
const cleft=j=>{const q=FOLD[Math.min(6,j<0?-j-1:j)];return[j<0?-q[0]:q[0],q[1]];};        // cut lies between j=-1 and j=0
const LEG_CURVES=side=>[[-10,-3,-16,20,side*12-17,31,side*12-11,51],[side*12-11,51,side*12-8,68,side*12+15,64,side*12+12,48],[side*12+12,48,side*12+8,31,16,20,10,-3]];
function legShape(side){const out=[];for(const [a,b,d,e,f,g,h,k] of LEG_CURVES(side))for(let i=0;i<=20;i++){const t=i/20,u=1-t;out.push([side*30+u*u*u*a+3*u*u*t*d+3*u*t*t*f+t*t*t*h,u*u*u*b+3*u*u*t*e+3*u*t*t*g+t*t*t*k]);}return out;}
const bodyShape=[[-48,6],[-46,-26],[-30,-52],[-5,-60],[24,-56],[44,-32],[49,6],[24,12],[0,13],[-24,12]];

const SUB={                                                  // short pieces used on the specificity tab
  starch:{units:[-2,-1,0,1,2].map(groove),centre:[0,0],scale:1,kind:'starch',cut:1},
  maltose:{units:[[-22,0],[22,0]],centre:[0,0],scale:1.4,kind:'starch',cut:0},
  protein:{units:[-3,-2,-1,0,1,2].map(cleft),centre:[0,-35],scale:.98,kind:'protein',cut:2},
  peptide:{units:[[-132,0],[-88,0],[-44,0],[0,0]],centre:[-66,0],scale:1.12,kind:'protein',cut:2},
  fat:{units:[],centre:[0,2],scale:1.05,kind:'fat'}
};
for(const s of Object.values(SUB))s.shapes=s.kind==='fat'?[-1,0,1].map(legShape).concat([bodyShape]):[...s.units.map((q,i)=>s.kind==='starch'?hexagon(...q):aminoShape(...q,i)),...s.units.slice(1).map((q,i)=>link(s.units[i],q))];

// Enzymes, drawn with the pocket opening upward. Peptidase is then turned so that its mouth faces left.
const ENZ={
  amylase:{name:['澱粉酶','Amylase'],col:['#c9f6ff','#3fb4d6','#14506b'],shine:[[-172,8,24,9,-.55],[-128,36,9,5,-.3]],raise:20,
    top:[[-216,34],[-202,-8],[-162,-27],[-108,-19],[0,-14],[108,-19],[162,-27],[204,-6],[217,38]],bottom:[[196,80],[146,88],[98,113],[42,103],[-10,117],[-70,103],[-124,111],[-182,86]],
    carve:()=>{const u=[-7,-6,-5,-4,-3,-2,-1,0,1,2,3,4,5,6,7].map(groove);return[...u.map(q=>hexagon(...q)),...u.slice(1).map((q,i)=>link(u[i],q))];},site:106},
  maltase:{name:['麥芽糖酶','Maltase'],col:['#e2ffc4','#6cc04a','#22592b'],shine:[[-62,-24,8,20,.12],[-56,10,5,8,.1]],raise:7,
    top:[[-84,16],[-80,-32],[-62,-53],[-42,-45],[0,-40],[42,-45],[62,-53],[80,-32],[84,16]],bottom:[[64,56],[34,92],[0,104],[-34,92],[-64,56]],carve:()=>SUB.maltose.shapes,site:41},
  protease:{name:['蛋白酶','Protease'],col:['#e3defc','#8478dc','#37307a'],shine:[[-128,-44,24,10,-.45],[-146,-16,6,9,.3]],raise:7,
    top:[[-172,0],[-160,-52],[-118,-74],[-72,-68],[0,-58],[72,-68],[118,-74],[160,-52],[172,0]],bottom:[[152,50],[106,80],[52,76],[0,98],[-52,76],[-106,80],[-152,50]],
    carve:()=>{const u=[-5,-4,-3,-2,-1,0,1,2,3,4].map(cleft);return[...u.map(q=>aminoShape(q[0],q[1],0)),...u.slice(1).map((q,i)=>link(u[i],q))];},site:84},
  peptidase:{name:['胜肽酶','Peptidase'],col:['#fff3c0','#c9a13a','#69501b'],shine:[[22,-54,26,9,.12],[62,-44,8,5,.5]],raise:7,turn:true,
    top:[[-82,22],[-76,-22],[-48,-42],[-20,-34],[0,-34],[20,-36],[50,-66],[82,-38],[88,18]],bottom:[[72,66],[32,106],[-22,112],[-66,72]],carve:()=>[aminoShape(0,0,0,AA+1),aminoShape(0,0,1,AA+1)],site:20},
  lipase:{name:['脂肪酶','Lipase'],col:['#ffe0d2','#cf6a5a','#6b2a2c'],shine:[[-104,4,17,8,-.4],[-116,28,5,8,.2]],raise:7,
    top:[[-136,36],[-128,-6],[-98,-16],[-62,-2],[0,0],[62,-2],[98,-16],[128,-6],[137,38]],bottom:[[122,78],[72,108],[0,96],[-72,110],[-122,80]],carve:()=>SUB.fat.shapes,site:62}
};
const PAIR={amylase:'starch',maltase:'maltose',protease:'protein',peptidase:'peptide',lipase:'fat'};
function spline(pts){const out=[],n=pts.length;for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];for(let k=0;k<20;k++){const u=k/20,u2=u*u,u3=u2*u;out.push([0,1].map(m=>.5*(2*b[m]+(d[m]-a[m])*u+(2*a[m]-5*b[m]+4*d[m]-e[m])*u2+(3*b[m]-a[m]-3*d[m]+e[m])*u3)));}}return out;}
function crossings(poly,x){const ys=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length];if((x>=a[0]&&x<=b[0]||x<=a[0]&&x>=b[0])&&Math.abs(a[0]-b[0])>1e-9)ys.push(a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]));}return ys;}
const lowest=(shapes,x)=>{let y=-Infinity;for(const s of shapes)for(const v of crossings(s,x))if(v>y)y=v;return y;};
const GEO={};
function geometry(id){
  if(GEO[id])return GEO[id];
  const e=ENZ[id],ring=spline([...e.top,...e.bottom]);let l=0,r=0;ring.forEach((q,i)=>{if(q[0]<ring[l][0])l=i;if(q[0]>ring[r][0])r=i;});
  const walk=(a,b)=>{const out=[];for(let i=a;;i=(i+1)%ring.length){out.push(ring[i]);if(i===b)return out;}};
  const arc=walk(l,r),under=walk(r,l),shapes=e.carve(),edge=[],pocket=[];
  const x0=ring[l][0],x1=ring[r][0];
  for(let x=x0+.02;x<x1;x+=.75){let y=Infinity;for(let i=1;i<arc.length;i++){const a=arc[i-1],b=arc[i];if(x>=a[0]&&x<=b[0])y=Math.min(y,a[1]+(b[1]-a[1])*(x-a[0])/((b[0]-a[0])||1));}
    if(y===Infinity)continue;const low=Math.max(lowest(shapes,x),lowest(shapes,x-1),lowest(shapes,x+1))+1.2,carved=Math.max(y,low);edge.push([x,carved]);if(Math.abs(x)<=e.site+3)pocket.push([x,carved]);}
  return GEO[id]={ring,front:[...edge,...under],edge,pocket,deep:pocket.reduce((a,b)=>b[1]>a[1]?b:a)};
}
const topAt=(edge,x)=>{const i=Math.round((x-edge[0][0])/.75);return i<0||i>=edge.length?null:edge[i][1];};
// Screen offset -> enzyme frame. The peptidase frame is turned a quarter to the left.
const toLocal=(id,x,y)=>ENZ[id].turn?[-y,x]:[x,y],toScreen=(id,x,y)=>ENZ[id].turn?[y,-x]:[x,y];
const STUCK={};
function stuck(enzyme,substrate){                             // how far a wrong substrate can get, and where it touches
  const key=enzyme+substrate;if(STUCK[key])return STUCK[key];
  const e=geometry(enzyme),ke=SUB[PAIR[enzyme]].scale,s=SUB[substrate],shapes=s.shapes.map(p=>p.map(([x,y])=>toLocal(enzyme,(x-s.centre[0])*s.scale/ke,(y-s.centre[1])*s.scale/ke)));
  let best=Infinity;const gaps=[];
  for(const [x,y] of e.edge){const low=lowest(shapes,x);if(low>-Infinity){gaps.push([x,y,y-low]);best=Math.min(best,y-low);}}
  const hits=gaps.filter(g=>g[2]<best+1.6);
  const marks=[hits[0],hits[hits.length-1]].map(g=>toScreen(enzyme,g[0]*ke,g[1]*ke));
  return STUCK[key]={offset:toScreen(enzyme,0,(best-1.5)*ke),marks:Math.hypot(marks[0][0]-marks[1][0],marks[0][1]-marks[1][1])>34?marks:marks.slice(0,1)};
}

// ── painting ───────────────────────────────────────────────────────────────
function trace(c,pts,close=true){c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));if(close)c.closePath();}
function background(c,w,h){                                   // deep water-green with a soft light and out-of-focus glows
  c.clearRect(0,0,w,h);const g=c.createRadialGradient(w*.5,h*.42,20,w/2,h*.5,w*.62);g.addColorStop(0,'#2f6153');g.addColorStop(.45,'#1d4337');g.addColorStop(1,INK);c.fillStyle=g;c.fillRect(0,0,w,h);
  for(const [x,y,r,a,col] of [[.10,.22,120,.10,'#6fd6b4'],[.90,.30,150,.09,'#7fd0e0'],[.30,.88,170,.08,'#8fdca0'],[.74,.80,130,.08,'#6fd6b4'],[.56,.16,90,.06,'#e8f0b8'],[.03,.70,80,.08,'#7fd0e0'],[.97,.90,95,.08,'#8fdca0']]){const k=c.createRadialGradient(x*w,y*h,0,x*w,y*h,r);k.addColorStop(0,rgba(col,a));k.addColorStop(.62,rgba(col,a*.7));k.addColorStop(1,rgba(col,0));c.fillStyle=k;c.fillRect(x*w-r,y*h-r,2*r,2*r);}
  const v=c.createLinearGradient(0,h*.80,0,h);v.addColorStop(0,rgba(INK,0));v.addColorStop(1,rgba(INK,.6));c.fillStyle=v;c.fillRect(0,h*.80,w,h*.20);c.lineJoin=c.lineCap='round';
}
function drop(c,r){const g=c.createRadialGradient(2,8,r*.4,2,8,r*1.35);g.addColorStop(0,'rgba(4,14,11,.5)');g.addColorStop(1,'rgba(4,14,11,0)');c.fillStyle=g;c.beginPath();c.arc(2,8,r*1.35,0,TAU);c.fill();}
function glucose(c,x,y,s=1){                                  // a cut amber crystal: six facets round a bright table
  const o=HEXAGON,t=o.map(q=>[q[0]*.60-.6,q[1]*.60-1]);c.save();c.translate(x,y);c.scale(s,s);drop(c,HEX);
  trace(c,o);c.fillStyle='#e2b32a';c.fill();
  o.forEach((q,i)=>{const n=(i+1)%6;trace(c,[q,o[n],t[n],t[i]]);c.fillStyle=FACET[i];c.fill();});
  const g=c.createLinearGradient(-11,-13,11,13);g.addColorStop(0,'#fffbe0');g.addColorStop(.45,'#ffe75e');g.addColorStop(1,'#e9b423');trace(c,t);c.fillStyle=g;c.fill();
  c.fillStyle='rgba(255,255,255,.85)';c.beginPath();c.ellipse(-4.5,-7,4.6,2.1,-.5,0,TAU);c.fill();
  trace(c,o);c.strokeStyle='#fff3c4';c.lineWidth=1.7;c.stroke();c.restore();
}
const HEXAGON=hexagon(0,0),FACET=['#d79f1f','#a8741a','#c08a1d','#ffe98a','#fff6c8','#f6cf46'];
const AMINO=[[PINK,'#7b335b'],['#cfa9ed','#65458a'],['#eeab76','#8a4d24']];
function amino(c,x,y,i,s=1){                                  // a glossy bead: key light, shaded side, reflected rim
  const [mid,dark]=AMINO[i%3],pts=aminoShape(0,0,i);c.save();c.translate(x,y);c.scale(s,s);drop(c,AA);
  const g=c.createRadialGradient(-6,-7,1,1,1,AA*1.3);g.addColorStop(0,tint(mid,'#ffffff',.72));g.addColorStop(.38,mid);g.addColorStop(1,dark);trace(c,pts);c.fillStyle=g;c.fill();
  c.save();c.clip();const k=c.createRadialGradient(5,12,1,5,12,13);k.addColorStop(0,rgba(tint(mid,'#ffffff',.5),.75));k.addColorStop(1,rgba(mid,0));c.fillStyle=k;c.fillRect(-AA*1.2,-AA*1.2,AA*2.4,AA*2.4);c.restore();
  c.fillStyle='rgba(255,255,255,.88)';c.beginPath();c.ellipse(-5.5,-8,5.2,2.9,-.55,0,TAU);c.fill();
  trace(c,pts);c.strokeStyle='#fff4ea';c.lineWidth=1.6;c.stroke();c.restore();
}
function stick(c,a,b,kind,s,hot){c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.strokeStyle=kind==='starch'?'#8a6a1c':'#7a4566';c.lineWidth=9*s;c.stroke();c.strokeStyle=hot>0?tint(kind==='starch'?'#efcb63':'#e4a3c8','#ffffff',hot):kind==='starch'?'#efcb63':'#e4a3c8';c.lineWidth=(5.5+3*hot)*s;c.stroke();}
function spark(c,x,y,d,s=1){                                  // d = phase since the link opened: flash, rays, then a few drifting motes
  const flash=1-Math.abs(d-.004)/.022,u=clamp(d/.045);
  fade(c,flash,()=>{c.translate(x,y);const g=c.createRadialGradient(0,0,1,0,0,46*s);g.addColorStop(0,'rgba(255,255,250,1)');g.addColorStop(.22,'rgba(255,246,190,.75)');g.addColorStop(.55,'rgba(253,224,71,.25)');g.addColorStop(1,'rgba(253,224,71,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,46*s,0,TAU);c.fill();
    c.fillStyle='#fffef2';for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);const L=(i%2?46:30)*s;c.beginPath();c.moveTo(0,-3.2*s);c.quadraticCurveTo(L*.3,-1,L,0);c.quadraticCurveTo(L*.3,1,0,3.2*s);c.fill();c.restore();}});
  if(d>0&&u<1)for(let i=0;i<12;i++){const a=i/12*TAU+.26,r=(16+(26+(i*7)%19)*(1-(1-u)*(1-u)))*s;fade(c,1-u,()=>{c.fillStyle=i%3?'#fff3b0':'#ffffff';c.beginPath();c.arc(x+Math.cos(a)*r,y+Math.sin(a)*r+u*u*8*s,(i%3?2.6:3.6)*(1-u*.5)*s,0,TAU);c.fill();});}
}
function lipid(c,x,y,s,split,glow=0){                         // body = glycerol, three legs = fatty acids
  const q=clamp(split);c.save();c.translate(x,y);c.scale(s,s);c.lineJoin=c.lineCap='round';
  const g=c.createLinearGradient(-50,-60,50,65);g.addColorStop(0,'#ffe3b8');g.addColorStop(.5,ORANGE);g.addColorStop(1,'#b9541f');
  for(const side of [-1,0,1]){c.save();c.translate(side*30+(18+(side+1)*37-side*30)*q,-27*q);c.beginPath();LEG_CURVES(side).forEach((v,i)=>{if(!i)c.moveTo(v[0],v[1]);c.bezierCurveTo(...v.slice(2));});c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#824622';c.lineWidth=3;c.stroke();c.strokeStyle='rgba(255,246,220,.55)';c.lineWidth=3;c.beginPath();c.moveTo(-4,8);c.quadraticCurveTo(-5,24,side*12-5,44);c.stroke();c.restore();}
  c.translate(-55*q,0);const body=()=>{c.beginPath();c.moveTo(-48,6);c.bezierCurveTo(-48,-22,-39,-59,-5,-60);c.bezierCurveTo(29,-64,49,-42,49,6);};
  body();c.bezierCurveTo(34,14,-33,14,-48,6);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#824622';c.lineWidth=3;if(!(q>0||glow>0))body();c.stroke();
  c.fillStyle='rgba(255,252,235,.4)';c.beginPath();c.ellipse(-17,-44,13,5,-.5,0,TAU);c.fill();
  c.strokeStyle='#653b29';c.lineWidth=3.6;c.beginPath();c.moveTo(-26,-20);c.bezierCurveTo(-22,-29,-14,-29,-10,-20);c.moveTo(11,-20);c.bezierCurveTo(15,-29,23,-29,27,-20);c.moveTo(-12,-5);c.bezierCurveTo(-4,2,8,2,16,-6);c.stroke();c.restore();
}
function enzyme(c,id,x,y,s,{edge=YELLOW,glow=0}={}){
  const e=ENZ[id],g=geometry(id),[light,mid,dark]=e.col,xs=g.ring.map(q=>q[0]),ys=g.ring.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),w=x1-x0,h=y1-y0;
  c.save();c.translate(x,y);c.scale(s,s);
  // Shapes are painted in the pocket's own frame; light always comes from the upper left of the screen.
  const L=e.turn?[.55,-.83]:[-.55,-.83],cx=0,cy=y0+h*.55,R=Math.max(w,h)/2;
  c.save();const sh=c.createRadialGradient(0,0,.2,0,0,1);sh.addColorStop(0,'rgba(3,12,9,.55)');sh.addColorStop(.6,'rgba(3,12,9,.3)');sh.addColorStop(1,'rgba(3,12,9,0)');c.translate(e.turn?cy:0,e.turn?w*.52:y1+4);c.scale((e.turn?h:w)*.52,20);c.fillStyle=sh;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore();
  if(e.turn)c.rotate(-Math.PI/2);
  // inner wall of the pocket: lit at the rim, dark at the bottom
  c.save();c.translate(0,-e.raise);trace(c,g.ring);const b=c.createLinearGradient(0,y0,0,g.deep[1]+e.raise);b.addColorStop(0,tint(mid,dark,.30));b.addColorStop(.35,tint(mid,dark,.85));b.addColorStop(1,tint(dark,INK,.72));c.fillStyle=b;c.fill();c.strokeStyle=tint(mid,light,.35);c.lineWidth=2.6;c.stroke();c.restore();
  // near body
  trace(c,g.front);const f=c.createRadialGradient(cx+L[0]*w*.42,cy+L[1]*h*.42,6,cx+L[0]*w*.1,cy+L[1]*h*.1,R*1.25);f.addColorStop(0,light);f.addColorStop(.30,tint(light,mid,.62));f.addColorStop(.62,mid);f.addColorStop(1,dark);c.fillStyle=f;c.fill();
  c.save();c.clip();
  // rounded folds of the protein chain
  const n=Math.max(2,Math.round(w/62));for(let row=1;row>=0;row--)for(let i=0;i<=n;i++){const px=x0+(i+(row%2)*.5)*w/n,py=y1-22-row*46+Math.sin(i*2.3+row*1.7)*9,r=36+(i*7+row*5)%10,k=c.createRadialGradient(px+L[0]*r*.38,py+L[1]*r*.38,1,px,py,r);k.addColorStop(0,rgba(light,.42));k.addColorStop(.45,rgba(light,.10));k.addColorStop(.8,rgba(dark,.05));k.addColorStop(1,rgba(dark,0));c.fillStyle=k;c.beginPath();c.arc(px,py,r,0,TAU);c.fill();}
  // shaded underside, then a cool reflected rim inside it
  const off=(dx,dy,col,lw)=>{c.save();c.translate(dx,dy);trace(c,g.front);c.strokeStyle=col;c.lineWidth=lw;c.stroke();c.restore();};
  for(let lw=36;lw>5;lw-=3)off(L[0]*7,L[1]*7,rgba(dark,.055),lw);
  off(L[0]*3,L[1]*3,rgba(tint(mid,'#dffcff',.6),.55),2.6);
  // lit upper-left edge
  for(const [lw,al] of [[13,.13],[7,.2]])off(-L[0]*4,-L[1]*4,rgba(light,al),lw);
  c.restore();
  trace(c,g.front);c.strokeStyle=tint(mid,light,.75);c.lineWidth=2.8;c.stroke();
  // wet highlights
  c.save();if(e.turn)c.rotate(Math.PI/2);for(const [px,py,rx,ry,q] of e.shine){const k=c.createRadialGradient(0,0,0,0,0,1);k.addColorStop(0,'rgba(255,255,255,.88)');k.addColorStop(.55,'rgba(255,255,255,.42)');k.addColorStop(1,'rgba(255,255,255,0)');c.save();c.translate(px,py);c.rotate(q);c.scale(rx,ry);c.fillStyle=k;c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore();}c.restore();
  if(glow>0){trace(c,g.pocket,false);for(const [lw,al] of [[20,.14],[12,.28]]){c.strokeStyle=rgba(edge,al*glow);c.lineWidth=lw;c.stroke();}}
  trace(c,g.pocket,false);c.strokeStyle=rgba(INK,.45);c.lineWidth=8;c.stroke();trace(c,g.pocket,false);c.strokeStyle=edge;c.lineWidth=4.4;c.stroke();c.restore();
}

// ── text ───────────────────────────────────────────────────────────────────
const setFont=(c,size)=>{c.font=`700 ${size}px "Noto Sans TC","Noto Sans CJK TC",sans-serif`;};
function wrap(c,t,max){const words=String(t).match(/[\u3000-\u9fff\uff00-\uffef]|[^\s\u3000-\u9fff\uff00-\uffef]+|\s+/gu)||[],lines=[];let line='';for(const w of words){const stops=/^[，。；：、！？）]$/.test(w);if(line.trim()&&!stops&&c.measureText(line+w).width>max){lines.push(line.trim());line=w;}else line+=w;}if(line.trim())lines.push(line.trim());return lines;}
function fit(c,t,size,max){let z=size;setFont(c,z);while(z>22&&c.measureText(t).width>max)setFont(c,--z);return{z,lines:wrap(c,t,max)};}
function text(c,t,x,y,size=24,color=CHALK,max=900){const {z,lines}=fit(c,t,size,max);c.textAlign='center';c.textBaseline='middle';c.fillStyle=color;lines.forEach((l,i)=>c.fillText(l,x,y+(i-(lines.length-1)/2)*z*1.25));}
function capsule(c,t,x,y,max,color,{to=null,size=24,fill=false}={}){
  const {z,lines}=fit(c,t,size,max-28),w=Math.max(...lines.map(l=>c.measureText(l).width))+28,h=lines.length*z*1.25+12;
  if(to){const dx=to[0]-x,dy=to[1]-y,side=Math.abs(dx)>w/2,sx=side?x+Math.sign(dx)*w/2:clamp(to[0],x-w/2+14,x+w/2-14),sy=side?y:y+Math.sign(dy)*h/2;
    for(const [col,lw] of [[rgba(INK,.7),6],[color,2.6]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(sx,sy);c.lineTo(to[0],to[1]);c.stroke();}c.fillStyle=color;c.beginPath();c.arc(to[0],to[1],5,0,TAU);c.fill();c.strokeStyle=INK;c.lineWidth=1.5;c.stroke();}
  c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,Math.min(20,h/2));if(fill){const g=c.createLinearGradient(0,y-h/2,0,y+h/2);g.addColorStop(0,tint(color,'#ffffff',.5));g.addColorStop(1,color);c.fillStyle=g;}else c.fillStyle='rgba(11,26,21,.90)';c.fill();c.strokeStyle=fill?tint(color,'#ffffff',.6):color;c.lineWidth=2;c.stroke();
  c.fillStyle=fill?INK:color;c.textAlign='center';c.textBaseline='middle';lines.forEach((l,i)=>c.fillText(l,x,y+1+(i-(lines.length-1)/2)*z*1.25));
}
// substrate -> enzyme -> product ... on one line
function relayLine(c,parts,y){
  let z=25,widths;do{setFont(c,z);widths=parts.map(p=>c.measureText(p.t).width+(p.e?24:0));}while(widths.reduce((a,b)=>a+b,0)+(parts.length-1)*34>900&&--z>=22);
  let x=480-(widths.reduce((a,b)=>a+b,0)+(parts.length-1)*34)/2;c.textBaseline='middle';
  parts.forEach((p,i)=>{const w=widths[i];if(p.e){c.beginPath();c.roundRect(x,y-20,w,40,20);c.fillStyle=p.col;c.fill();}c.fillStyle=p.e?INK:p.col;c.textAlign='center';c.fillText(p.t,x+w/2,y+1);x+=w;
    if(i<parts.length-1){c.strokeStyle=CHALK;c.lineWidth=3;c.beginPath();c.moveTo(x+7,y);c.lineTo(x+27,y);c.moveTo(x+20,y-6);c.lineTo(x+27,y);c.lineTo(x+20,y+6);c.stroke();x+=34;}});
}

// ── relay timeline: every unit owns a list of moves, evaluated at any phase ─
function timeline(kind,complete){
  const starch=kind==='starch',n=complete?8:starch?15:14,S=complete?1.22:1.1,first=starch?'amylase':'protease',second=starch?'maltase':'peptidase';
  const home={x:480,y:starch?400:complete?424:432},pose=starch?groove:cleft;
  const now=Array(n),moves=Array.from({length:n},()=>[]),breaks=[],acts=[],range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
  const go=(i,t0,t1,to,bias=0)=>{moves[i].push([t0,t1,now[i],to,bias]);now[i]=to;};
  const rest=(ids,x,y)=>ids.map((i,k)=>[x+(k-(ids.length-1)/2)*STEP*S,y+(starch?0:Math.sin(i*1.25)*7*S)]);
  const bound=(ids,cut)=>ids.map(i=>{const q=pose(i-cut);return[home.x+q[0]*S,home.y+q[1]*S];});
  const lane=(pts,y)=>{const m=pts.reduce((a,q)=>a+q[1],0)/pts.length;return pts.map(q=>[q[0],q[1]-m+y]);};
  // substrate slides over the site at its own height, then sinks straight in
  let docked=[0,0];
  const dock=(ids,cut,t0,t1)=>{docked=[t0,t1];const to=bound(ids,cut),mid=lane(to,Math.min(ids.reduce((a,i)=>a+now[i][1],0)/ids.length,250)+(starch?0:40)),tm=mix(t0,t1,.5);ids.forEach((i,k)=>{go(i,t0,tm,mid[k]);go(i,tm,t1,to[k]);});};
  const leave=(ids,slot,t0,t1,low=starch?0:40)=>{const from=ids.map(i=>now[i]),mid=lane(from,slot[1]+low),to=rest(ids,...slot),tm=mix(t0,t1,.5);ids.forEach((i,k)=>{go(i,t0,tm,mid[k]);go(i,tm,t1,to[k]);});};
  const hop=(ids,cut,t0,t1)=>{docked=[t0,t1];const to=bound(ids,cut),up=62*S;
    if(!starch){const m=to.reduce((a,v)=>a+v[1],0)/to.length-up,flat=rest(ids,to.reduce((a,v)=>a+v[0],0)/to.length+16,m+8),steps=[ids.map(i=>[now[i][0]+10,now[i][1]-up]),flat,to.map(v=>[v[0],v[1]-up]),to];steps.forEach((v,h)=>ids.forEach((i,k)=>go(i,mix(t0,t1,h/4),mix(t0,t1,(h+1)/4),v[k])));return;}
    ids.forEach((i,k)=>go(i,t0,mix(t0,t1,.36),[now[i][0]+(i>=cut?12:0),now[i][1]-up]));ids.forEach((i,k)=>go(i,mix(t0,t1,.36),mix(t0,t1,.68),[to[k][0],to[k][1]-up]));ids.forEach((i,k)=>go(i,mix(t0,t1,.68),t1,to[k]));};
  const snip=(cut,t,id,span)=>{breaks[cut-1]=t;acts.push({t,id,from:docked[0],fit:docked[1],to:t+span*.5});};
  const start=rest(range(0,n-1),480,complete?195:190);start.forEach((q,i)=>now[i]=q);
  const enz=[{id:first,at:[[0,home.x,home.y,S]]}];
  if(starch&&!complete){
    dock(range(0,14),7,.03,.13);snip(7,.19,first,.2);leave(range(0,6),[436,160],.21,.31,46);
    hop(range(7,14),9,.24,.36);snip(9,.41,first,.17);leave([7,8],[120,230],.43,.52);leave(range(9,14),[775,230],.43,.53);
    dock(range(0,6),5,.49,.572);snip(5,.60,first,.14);leave([5,6],[120,160],.615,.69);
    hop(range(0,4),2,.62,.69);snip(2,.72,first,.1);leave([0,1],[238,230],.73,.80);leave([2,3,4],[775,160],.73,.80);
    dock(range(9,14),11,.75,.83);snip(11,.86,first,.1);leave([9,10],[238,160],.87,.94);leave(range(11,14),[775,230],.87,.94);
  }else if(!starch&&!complete){
    dock(range(0,13),7,.03,.15);snip(7,.22,first,.22);leave(range(0,6),[440,160],.25,.36);
    hop(range(7,13),10,.29,.43);snip(10,.50,first,.2);leave([7,8,9],[160,232],.53,.63,62);leave(range(10,13),[800,232],.53,.63,62);
    dock(range(0,6),4,.60,.72);snip(4,.78,first,.18);leave(range(0,3),[160,160],.81,.92);leave([4,5,6],[800,160],.81,.92);
  }else{
    const out=[[832,160],[892,160],[712,160],[772,160],[832,230],[892,230],[712,230],[772,230]];
    if(starch){
      dock(range(0,7),4,.01,.07);snip(4,.105,first,.11);leave(range(0,3),[480,160],.115,.165,20);
      hop(range(4,7),6,.125,.185);snip(6,.205,first,.08);leave([4,5],[120,230],.215,.265);leave([6,7],[240,230],.215,.265);
      dock(range(0,3),2,.225,.275);snip(2,.295,first,.07);leave([0,1],[120,160],.305,.355);leave([2,3],[240,160],.305,.355);
      const at=[[-22,0],[22,0]].map(q=>[home.x+q[0]*S,home.y+q[1]*S]),times=[[.40,.56],[.56,.70],[.68,.78],[.76,.86]];
      [[6,7],[4,5],[2,3],[0,1]].forEach((ids,k)=>{const [a,b]=times[k],y=now[ids[0]][1],f=u=>mix(a,b,u);
        ids.forEach((i,m)=>{go(i,f(0),f(.2),[at[m][0],y]);go(i,f(.2),f(.4),at[m]);});breaks[ids[0]]=f(.56);acts.push({t:f(.56),id:second,from:f(0),fit:f(.4),to:f(1)});
        ids.forEach((i,m)=>{const s=out[k*2+m];go(i,f(.62),f(.80),[at[m][0]+(m?8:-8),s[1]],.45);go(i,f(.80),f(1),s);});});
    }else{
      dock(range(0,7),3,.01,.09);snip(3,.13,first,.14);leave([0,1,2],[125,160],.15,.21);
      hop(range(3,7),6,.16,.235);snip(6,.265,first,.1);leave([3,4,5],[125,230],.28,.34);leave([6,7],[298,160],.28,.34);
      const E={x:560,y:404},d=STEP*S,tray=[892,832,772,712].map(v=>[v,160]).concat([892,832,772,712].map(v=>[v,230]));let slot=0;
      const send=(i,from,t0,t1)=>{const s=tray[slot++],m=mix(t0,t1,.5);go(i,t0,mix(t0,t1,.18),from);go(i,mix(t0,t1,.18),m,[from[0],s[1]]);go(i,m,t1,s);};
      const chew=(ids,a,b,fresh)=>{const f=u=>mix(a,b,u),k=ids.length,line=dx=>ids.map((_,j)=>[E.x-(k-1-j)*d+dx,E.y]);
        if(fresh){const y=now[ids[0]][1]*.5+now[ids[k-1]][1]*.5;const near=line(-130);ids.forEach((i,j)=>{go(i,f(0),f(.14),[near[j][0],y]);go(i,f(.14),f(.30),near[j]);});}
        ids.forEach((i,j)=>go(i,f(fresh?.30:0),f(.42),line(0)[j]));
        const last=ids[k-1];breaks[last-1]=f(.54);acts.push({t:f(.54),id:second,from:f(0),fit:f(.42),to:f(1)});
        if(k===2){send(last,[E.x-104,E.y],f(.72),f(1.12));const s=tray[slot++];go(ids[0],f(.58),f(.72),[E.x-d-126,E.y]);go(ids[0],f(.74),f(.92),[E.x-d-126,s[1]]);go(ids[0],f(1.0),f(1.24),s);}
        else{ids.slice(0,-1).forEach((i,j)=>go(i,f(.58),f(.72),[line(0)[j][0]-118,E.y]));send(last,[E.x-104,E.y],f(.70),f(1.05));}};
      chew([3,4,5],.40,.55,true);chew([3,4],.55,.665,false);chew([6,7],.685,.75,true);chew([0,1,2],.75,.82,true);chew([0,1],.82,.87,false);
      enz.second=E;
    }
    const e=starch?home:enz.second,small=.42,swap=starch?[.345,.40]:[.33,.40];
    enz[0].at.push([swap[0],home.x,home.y,S],[swap[1],116,starch?440:452,small],[.90,116,starch?440:452,small],[.955,250,starch?378:400,.92]);
    enz.push({id:second,at:[[swap[0],1120,e.y,S],[swap[1],e.x,e.y,S],[.90,e.x,e.y,S],[.955,720,starch?378:388,.92]]});
    for(let i=0;i<n;i++){const v=now[i];go(i,.905,.955,[v[0]-322,v[1]<200?152:209]);}
  }
  return{kind,complete,n,S,start,moves,breaks,acts,enz,home,first,second};
}
const LINES={},plan=(kind,complete)=>LINES[kind+complete]||(LINES[kind+complete]=timeline(kind,complete));
function unitAt(q,i,p){let at=q.start[i];for(const [t0,t1,a,b,bias] of q.moves[i]){if(p<t0)break;const u=clamp((p-t0)/(t1-t0));at=[mix(a[0],b[0],smooth(bias?(u-bias)/(1-bias):u)),mix(a[1],b[1],smooth(u))];}return at;}
function enzymeAt(e,p){let v=e.at[0];for(let i=1;i<e.at.length;i++){const a=e.at[i-1],b=e.at[i];if(p<a[0])break;const u=ease(p,a[0],b[0]);v=a.map((q,k)=>mix(q,b[k],u));}return{x:v[1],y:v[2],s:v[3]};}
function chain(c,kind,at,breaks,p,s,when){
  const n=at.length;for(let i=0;i<n-1;i++){const t=breaks[i]??2;if(p<t)stick(c,at[i],at[i+1],kind,s,clamp((p-t+.045)/.045));}
  for(let i=0;i<n;i++)kind==='starch'?glucose(c,at[i][0],at[i][1],s):amino(c,at[i][0],at[i][1],i,s);
  for(let i=0;i<n-1;i++){const t=breaks[i]??2;if(t<2&&p>t-.02&&p<t+.05){const a=when?when(i,t):at[i],b=when?when(i+1,t):at[i+1];spark(c,(a[0]+b[0])/2,(a[1]+b[1])/2,p-t,s);}}
}

function draw(c,phase,tr,options={}){
  const kind=options.kind==='protein'?'protein':'starch',complete=!!options.complete,p=clamp(+phase||0),q=plan(kind,complete),starch=kind==='starch',T=v=>tr(v[0],v[1]);
  const end=ease(p,.945,.975),two=complete&&p>=q.enz[1].at[0][0],swapping=complete&&p>=q.enz[1].at[0][0]&&p<.40,A=ENZ[q.first],B=ENZ[q.second],ca=tint(A.col[1],'#ffffff',.42),cb=tint(B.col[1],'#ffffff',.38);
  c.save();background(c,960,660);
  // heading
  const long=starch?['澱粉','starch']:['蛋白質','protein'],unit=starch?['葡萄糖','glucose']:['胺基酸','amino acids'];
  const title=end>.5?complete?(starch?['接力完成：全部變成葡萄糖','Relay complete: all glucose']:['接力完成：全部變成胺基酸','Relay complete: all amino acids']):(starch?['初步分解：多數是麥芽糖，少量較短鏈','First step done: mostly maltose, a few short chains']:['初步分解：變成較短的胜肽','First step done: shorter peptides'])
    :swapping?['換酵素了！形狀不一樣','A new enzyme with a different shape']:two?(starch?['第二棒：麥芽糖酶切開雙醣','Second enzyme: maltase splits the disaccharide']:['第二棒：胜肽酶從末端切','Second enzyme: peptidase works from the end']):(starch?['第一棒：澱粉酶切長鏈的中間','First enzyme: amylase cuts within the long chain']:['第一棒：蛋白酶切長鏈的中間','First enzyme: protease cuts within the long chain']);
  text(c,T(title),480,58,29,end>.5?GREEN:two?cb:ca,900);
  const sub=end>.5&&!complete?(starch?['還不是葡萄糖，要等小腸的第二棒酵素','Not glucose yet: a second enzyme waits in the small intestine']:['還不是胺基酸，要等小腸的第二棒酵素','Not amino acids yet: a second enzyme waits in the small intestine']):starch?['一個六角形＝一個葡萄糖單元','One hexagon = one glucose unit']:['一個彩色單元＝一個胺基酸','One colored unit = one amino acid'];
  text(c,T(sub),480,97,22,end>.5&&!complete?ORANGE:CHALK,900);
  // enzymes behind, units in front; the carved outlines never overlap
  const act=q.acts.find(a=>p>=a.from&&p<a.to),glow=act?ease(p,act.fit-.02,act.fit)*(1-ease(p,act.t+.02,act.t+.05)):0,where=q.enz.map(e=>enzymeAt(e,p));
  q.enz.forEach((e,i)=>{if(where[i].x<1100)enzyme(c,e.id,where[i].x,where[i].y,where[i].s,{glow:act&&act.id===e.id?glow:0});});
  const units=Array.from({length:q.n},(_,i)=>unitAt(q,i,p));chain(c,kind,units,q.breaks,p,q.S,(i,t)=>unitAt(q,i,Math.min(p,t)));
  // enzyme labels
  const a=where[0],name=(e,k)=>complete?tr((k?'第二棒：':'第一棒：')+e.name[0],(k?'2nd: ':'1st: ')+e.name[1].toLowerCase()):T(e.name);
  if(!two){
    capsule(c,name(A,0),108,starch?448:462,204,ca,{fill:true,to:[a.x-(starch?194:146)*a.s,a.y+(starch?36:22)*a.s]});
    fade(c,1-end,()=>capsule(c,starch?tr('活性區：長溝','Active site: long groove'):tr('活性區：裂縫','Active site: cleft'),853,starch?448:462,196,YELLOW,{size:22,to:[a.x+(starch?92:30)*a.s,a.y+21*a.s]}));
  }else if(p>=.40){
    const b=where[1];
    fade(c,(1-ease(p,.895,.905))*ease(p,.40,.42),()=>{
      capsule(c,name(A,0),116,starch?524:526,210,ca,{fill:true,size:22});
      const deep=starch?[b.x+61*b.s,b.y-22*b.s]:[b.x+18*b.s,b.y];
      capsule(c,name(B,1),822,starch?474:484,232,cb,{fill:true,to:starch?[b.x+66*b.s,b.y+40*b.s]:[b.x+80*b.s,b.y+48*b.s]});
      capsule(c,starch?tr('口袋只裝得下兩個六角形','Pocket holds only two hexagons'):tr('口袋只裝得下鏈的末端','Pocket holds only the chain end'),826,starch?350:344,tr(172,228),YELLOW,{size:22,to:starch?[b.x+38*b.s,b.y-34*b.s]:deep});
    });
    fade(c,end,()=>{
      capsule(c,T([unit[0]+' × 8',unit[1][0].toUpperCase()+unit[1].slice(1)+' × 8']),480,264,300,GREEN,{});
      capsule(c,name(A,0),250,starch?526:520,250,ca,{fill:true});capsule(c,name(B,1),starch?720:752,starch?526:520,250,cb,{fill:true});
      text(c,tr('形狀不同，','Different shapes,'),starch?549:535,tr(374,372),24,YELLOW,160);text(c,tr('分工不同','different jobs'),starch?549:535,tr(410,420),24,YELLOW,160);
    });
  }
  // fragments waiting for the second enzyme
  if(complete)fade(c,ease(p,.355,.38)*(1-ease(p,starch?.56:.55,starch?.58:.57)),()=>capsule(c,starch?tr('麥芽糖（雙醣）','Maltose (disaccharide)'):tr('較短的胜肽','Shorter peptides'),starch?180:135,300,starch?300:240,GREEN,{size:22}));
  if(!complete)fade(c,end,()=>{
    if(starch){capsule(c,tr('麥芽糖（雙醣）× 4','Maltose (disaccharide) × 4'),182,290,336,GREEN,{size:22});capsule(c,tr('較短鏈 × 2','Short chains × 2'),775,290,300,ORANGE,{size:22});}
    else capsule(c,tr('較短的胜肽 × 4','Shorter peptides × 4'),480,196,310,GREEN,{});
  });
  // step caption or relay summary
  if(end<1)fade(c,1-end*2.2,()=>{
    const step=p<q.acts[0].fit?['靠近活性區','Moving to the active site']:swapping?['短鏈交給下一種酵素','The pieces go to the next enzyme']:!act?['酵素不會用掉，可以再作用','The enzyme is not used up and works again']:p<act.fit?['靠近活性區','Moving to the active site']:p<act.t-.004?['形狀吻合','The shapes match']:p<act.t+.03?['切開連結，單元沒有消失','A link breaks; every unit remains']:['放出產物，酵素再次作用','Products leave; the enzyme works again'];
    text(c,T(step),480,588,25,YELLOW,900);});
  fade(c,end*2.2-1.2,()=>{const P=(z,e,col,isE)=>({t:tr(z,e),col,e:isE});
    const parts=starch?[P('澱粉','Starch',CHALK),P('澱粉酶','amylase',ca,1),P(complete?'麥芽糖':'麥芽糖＋較短鏈',complete?'maltose':'maltose + short chains',complete?CHALK:GREEN)]:[P('蛋白質','Protein',CHALK),P('蛋白酶','protease',ca,1),P(complete?'胜肽':'較短的胜肽',complete?'peptides':'shorter peptides',complete?CHALK:GREEN)];
    if(complete)parts.push(starch?P('麥芽糖酶','maltase',cb,1):P('胜肽酶','peptidase',cb,1),starch?P('葡萄糖','glucose',GREEN):P('胺基酸','amino acids',GREEN));
    relayLine(c,parts,588);});
  text(c,tr(`單元數始終是 ${q.n} 個 · 形狀與長度為教學示意`,`Always ${q.n} units · shapes and lengths are teaching models`),480,636,22,MUTED,915);
  c.restore();
  return{phase:p,kind,complete,unitCount:q.n,units,scale:q.S,enzyme:two?q.second:q.first,bonds:Array.from({length:q.n-1},(_,i)=>p<(q.breaks[i]??2))};
}

// ── specificity tab ────────────────────────────────────────────────────────
const SUBNAME={starch:['澱粉','starch'],maltose:['麥芽糖','maltose'],protein:['蛋白質','protein'],peptide:['胜肽','peptide'],fat:['脂質','fat']};
const YIELD={                                                 // slot centre for each group of units, and its name
  starch:[[[0,1],698,['麥芽糖','Maltose']],[[2,3,4],850,['較短鏈','Short chain']]],
  maltose:[[[0],726,['葡萄糖','Glucose']],[[1],854,['葡萄糖','Glucose']]],
  protein:[[[0,1,2],714,['胜肽','Peptide']],[[3,4,5],866,['胜肽','Peptide']]],
  peptide:[[[0,1,2],742,['較短的胜肽','Shorter peptide']],[[3],886,['胺基酸','Amino acid']]]
};
function fragment(c,s,at,p,tc){const breaks=[];if(tc!==undefined)breaks[s.cut]=tc;chain(c,s.kind,at,breaks,p,s.scale);}
function drawSite(c,state={},lang='zh'){
  const id=ENZ[state.enzyme]?state.enzyme:'amylase',sid=SUB[state.substrate]?state.substrate:PAIR[id],p=clamp(+state.phase||0),match=PAIR[id]===sid,zh=lang==='zh',tr=(z,e)=>zh?z:e,T=v=>zh?v[0]:v[1];
  const e=ENZ[id],s=SUB[sid],own=SUB[PAIR[id]],k=own.scale,site=[480,360],o=[site[0]-own.centre[0]*k,site[1]-own.centre[1]*k],drag=state.dragPoint,col=tint(e.col[1],'#ffffff',.42);
  const stage=drag?0:match?(p<.30?0:p<.50?1:p<.66?2:3):(p<.30?0:p<.64?1:3),bad=!match&&!drag&&p>=.30&&p<.64,CUT=.58;
  c.save();background(c,960,620);
  text(c,match?tr(`${e.name[0]}：形狀吻合，才能分解`,`${e.name[1]}: a matching shape can react`):tr(`${e.name[0]}：形狀不合，不能分解這個受質`,`${e.name[1]}: this shape does not fit`),480,58,28,match?YELLOW:PINK,880);
  capsule(c,tr('受質：','Substrate: ')+T(SUBNAME[sid]),195,110,310,ORANGE,{});
  capsule(c,match?tr('分解產物','Products'):tr('沒有分解產物','No products'),790,110,290,match?GREEN:MUTED,{});
  enzyme(c,id,o[0],o[1],k,{edge:bad?PINK:YELLOW,glow:match&&!drag?ease(p,.28,.32)*(1-ease(p,.62,.68)):bad?1:0});
  // where the whole substrate is
  let x=195,y=235;const goal=match?site:(()=>{const v=stuck(id,sid).offset;return[o[0]+v[0],o[1]+v[1]];})();
  if(!match&&!ENZ[id].turn)goal[0]=480;if(!match&&ENZ[id].turn)goal[1]=360;
  const trip=u=>e.turn?[mix(195,330,smooth(u/.38))+(goal[0]-330)*smooth((u-.62)/.38),mix(235,goal[1],smooth((u-.28)/.40))]:[mix(195,goal[0],smooth(u/.55)),mix(235,goal[1],smooth((u-.45)/.55))];
  if(drag){x=+drag.x||0;y=+drag.y||0;}
  else if(p<.30||match)[x,y]=trip(clamp(p/.30));
  else if(p<.64){[x,y]=goal;const nudge=8*Math.pow(Math.sin((p-.30)/.34*Math.PI*2),2);if(e.turn)x-=nudge;else y-=nudge;}
  else [x,y]=trip(1-clamp((p-.64)/.33));
  const whole=(px,py)=>s.units.map(q=>[px+(q[0]-s.centre[0])*s.scale,py+(q[1]-s.centre[1])*s.scale]);
  const out=match&&!drag?ease(p,.80,.97):0,lift=match&&!drag?ease(p,.66,.80):0;
  if(s.kind==='fat'){
    const fx=mix(x,792,out),fy=mix(y,216,lift)-s.centre[1]*s.scale;lipid(c,fx,fy,s.scale,ease(p,.82,.97)*(match&&!drag?1:0),match&&!drag&&p>=CUT?1:0);
    if(match&&!drag){const hot=clamp((p-.50)/.07)*(p<CUT?1:0);if(hot>0){c.strokeStyle=rgba('#ffffff',hot);c.lineWidth=5;for(const m of [-1,0,1]){c.beginPath();c.moveTo(fx+(m*30-8)*s.scale,fy+7*s.scale);c.lineTo(fx+(m*30+8)*s.scale,fy+7*s.scale);c.stroke();}}
      for(const m of [-1,0,1])spark(c,fx+m*30*s.scale,fy+7*s.scale,p-CUT,.6);}
  }else{
    let at=whole(x,y);
    if(match&&!drag&&p>.66)for(const [ids,sx] of YIELD[sid]){
      const cx=ids.reduce((a,i)=>a+at[i][0],0)/ids.length,cy=ids.reduce((a,i)=>a+at[i][1],0)/ids.length,row=206;
      const single=e.turn&&ids[0]===3;                         // the free amino acid backs out of the closed pocket first
      let dx,dy;
      if(e.turn){const back=single?ease(p,.72,.78):ease(p,.66,.71),up=single?ease(p,.78,.85):ease(p,.71,.78),side=single?ease(p,.85,.95):ease(p,.80,.95);dx=mix(-(single?112:150)*back,sx-cx,side);dy=(row-cy)*up;}
      else{dx=mix((ids[0]?10:-10)*ease(p,.72,.80),sx-cx,out);dy=(row-cy)*lift;}
      for(const i of ids)at[i]=[at[i][0]+dx,at[i][1]+dy];
    }
    fragment(c,s,at,drag?0:p,match&&!drag?CUT:undefined);
  }
  if(bad){for(const m of stuck(id,sid).marks){const px=o[0]+m[0],py=o[1]+m[1];c.fillStyle='rgba(11,26,21,.82)';c.beginPath();c.arc(px,py,15,0,TAU);c.fill();for(const [cc,w] of [[PINK,4.5]]){c.strokeStyle=cc;c.lineWidth=w;c.beginPath();c.moveTo(px-7,py-7);c.lineTo(px+7,py+7);c.moveTo(px+7,py-7);c.lineTo(px-7,py+7);c.stroke();}}}
  if(!match&&!drag)fade(c,ease(p,.32,.38),()=>capsule(c,p<.64?tr('形狀對不上，進不了活性區','The shape cannot enter the active site'):tr('原樣離開，沒有被分解','It leaves unchanged'),800,215,p<.64?tr(178,262):262,PINK,{}));
  if(match&&!drag)fade(c,ease(p,.955,.985),()=>{
    if(sid==='fat'){capsule(c,tr('甘油','Glycerol'),708,306,150,GREEN,{size:22});capsule(c,tr('三條脂肪酸','3 fatty acids'),866,306,180,GREEN,{size:22});}
    else for(const [,sx,nm] of YIELD[sid])capsule(c,T(nm),sx,sid==='peptide'&&!zh?288:sid==='protein'?290:276,sid==='peptide'&&!zh?130:170,GREEN,{size:22});
  });
  // names and notes keep to the side columns
  const g=geometry(id),leftEdge=e.turn?[o[0]+22*k,o[1]+66*k]:[o[0]+g.ring.reduce((a,b)=>Math.min(a,b[0]),0)*k+12,o[1]+30*k];
  capsule(c,T(e.name),130,390,210,col,{fill:true,to:leftEdge,size:26});
  const pt=id==='amylase'?[99,14]:id==='maltase'?[41,-30]:id==='protease'?[50,-14]:id==='lipase'?[55,44]:[0,g.deep[1]],sp=toScreen(id,pt[0]*k,pt[1]*k);
  capsule(c,tr('活性區','Active site'),835,390,210,bad?PINK:YELLOW,{to:[o[0]+sp[0],o[1]+sp[1]]});
  if(stage===3)fade(c,ease(p,.66,.72),()=>capsule(c,tr('酵素沒有被用掉','Enzyme is not used up'),132,467,200,TEAL,{size:22}));
  const names=[['靠近','Approach'],match?['吻合','Bind']:['不吻合','No fit'],['分解','Split'],match?['釋放','Release']:['離開','Leave']];
  names.forEach((v,i)=>{const nx=132+i*232,on=i===stage,skip=!match&&i===2;text(c,skip?tr('不分解','No split'):T(v),nx,536,26,on?(match?YELLOW:PINK):skip?'#7f978a':'#afc6bb',210);if(on){c.strokeStyle=match?YELLOW:PINK;c.lineWidth=4;c.beginPath();c.moveTo(nx-62,562);c.lineTo(nx+62,562);c.stroke();}});
  text(c,tr('原創形狀配對示意 · 非真實分子構造或比例','Original shape-fit model · not molecular structures or scale'),480,594,22,MUTED,925);
  c.restore();
  return{match,stage,x,y};
}
const kit={ENZ,SUB,enzyme,geometry,glucose,amino,stick,spark,lipid,capsule,text,background,tint,groove,cleft,hexagon,link,aminoShape,lipidShapes:SUB.fat.shapes}; // 供酵素課沿用同一套畫風
const api={draw,drawSite,kit};root.DigestRelay=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof window!=='undefined'?window:globalThis);
