/* Shared drawing kit for cell-division animations (mitosis and meiosis) · 2026-12-23.
 * Everything here is a pure drawing or geometry function: the caller passes positions and time, nothing is remembered.
 * Coordinates are lesson-canvas pixels (960 × 600). Colours pink / cyan mark parental origin.
 */
(()=>{'use strict';
const D=window.LivingBook.D,P=(zh,en)=>[zh,en],TAU=Math.PI*2;
const C={white:'#f2ecd9',yellow:'#fde047',cyan:'#55e9ff',green:'#4ade80',orange:'#fb923c',pink:'#f472b6',panel:'#1c3d34',deep:'#0b1a15',muted:'#b9cbbd',edge:'#47675d',ink:'#0b1a15',membrane:'#9fd8b8',wall:'#a9c777',fibre:'#f1e3a4',envelope:'#d9b8ff'};

// ── numbers ────────────────────────────────────────────────────────────────
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d;
const mix2=(a,b,u)=>[mix(a[0],b[0],u),mix(a[1],b[1],u)];
// Smooth 0→1 while p moves from a to b.
const win=(p,a,b)=>{const u=clamp((p-a)/(b-a));return u*u*u*(u*(u*6-15)+10);};
// Sudden start, then slowing down: chromatids letting go of each other.
const snap=(p,a,b)=>{const u=clamp((p-a)/(b-a)),v=u*u*1.05/(u+.05);return 1-Math.pow(1-clamp(v),2.4);};
/* Restless movement of a chromosome while fibres catch and tug it, between p = a and b: [dx, dy, turn]. It dies out before b. */
function jostle(p,a,b,seed){const e=win(p,a,a+.12)*(1-win(p,b-.24,b));if(e<=0)return[0,0,0];
  return[e*(9*Math.sin(p*41+seed*2.3)+5*Math.sin(p*73+seed*5)),e*(8*Math.sin(p*36+seed*3.1)+6*Math.sin(p*67+seed)),e*(.3*Math.sin(p*31+seed*1.7)+.17*Math.sin(p*59+seed*4))];}
// Shown between a and b, with short fades: for labels only, never for structures.
const during=(p,a,b,f=.06)=>clamp((p-a)/f)*clamp((b-p)/f);
const rnd=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];};
const rgba=(h,a)=>`rgba(${hex(h).join(',')},${a})`;
const blend=(a,b,u)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(mix(v,q[i],clamp(u))).toString(16).padStart(2,'0')).join('');};

// ── text and labels ────────────────────────────────────────────────────────
const FONT=size=>`700 ${size}px "Noto Sans TC", "JetBrains Mono", sans-serif`;
function text(c,p,x,y,{size=22,color=C.white,align='left',alpha=1}={}){c.save();c.globalAlpha*=alpha;c.font=FONT(size);c.fillStyle=color;c.textAlign=align;c.fillText(D.tr(p),x,y);c.restore();}
function measure(c,p,size=22){c.save();c.font=FONT(size);const w=c.measureText(D.tr(p)).width;c.restore();return w;}
function stroke(c,pts,color,w){if(pts.length<2)return;c.save();c.lineCap='round';c.lineJoin='round';c.strokeStyle=color;c.lineWidth=w;c.beginPath();pts.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.stroke();c.restore();}
function arrow(c,a,b,color=C.yellow,w=4,alpha=1){
  const g=Math.atan2(b[1]-a[1],b[0]-a[0]),h=13;c.save();c.globalAlpha*=alpha;
  stroke(c,[a,[b[0]-h*.7*Math.cos(g),b[1]-h*.7*Math.sin(g)]],color,w);
  c.fillStyle=color;c.beginPath();c.moveTo(b[0],b[1]);for(const s of [.5,-.5])c.lineTo(b[0]-h*1.25*Math.cos(g+s),b[1]-h*1.25*Math.sin(g+s));c.fill();c.restore();}
/* A label capsule at (x,y) with an optional leader line. align: which side of the capsule x refers to.
 * area = [x0,x1] keeps the capsule inside its panel. */
function label(c,p,x,y,{anchor=null,color=C.yellow,alpha=1,align='left',area=[24,680]}={}){
  if(alpha<=0)return null;
  const w=measure(c,p)+26,h=38;if(align==='right')x-=w;else if(align==='center')x-=w/2;x=Math.max(area[0],Math.min(area[1]-w,x));
  c.save();c.globalAlpha*=alpha;
  if(anchor){const sx=Math.max(x+16,Math.min(x+w-16,anchor[0])),sy=anchor[1]>y+h?y+h:anchor[1]<y?y:y+h/2;
    stroke(c,[[sx,sy],anchor],C.ink,5);stroke(c,[[sx,sy],anchor],color,2.5);
    c.beginPath();c.arc(anchor[0],anchor[1],4.5,0,TAU);c.fillStyle=color;c.fill();c.strokeStyle=C.ink;c.lineWidth=1.5;c.stroke();}
  D.round(c,x,y,w,h,h/2,'rgba(11,26,21,.92)',rgba(color,.85));text(c,p,x+w/2,y+27,{color,align:'center'});c.restore();
  return{x,y,w,h};}
// Up to two lines, broken by hand with \n, centred on x; one line sits in the middle of the strip.
function lines(c,p,x,y,o={}){const rows=D.tr(p).split('\n');rows.forEach((row,i)=>text(c,row,x,y+(i-(rows.length-1)/2)*29,{align:'center',...o}));}
function panel(c,x,y,w,h){const g=c.createLinearGradient(x,y,x,y+h);g.addColorStop(0,'#1c3d34');g.addColorStop(1,'#16332b');D.round(c,x,y,w,h,16,g,C.edge);}

// ── chromosomes ────────────────────────────────────────────────────────────
/* A chromosome is one flexible thread, u = 0…1 from end to end, with its centromere at u = cu.
 * cond 0 = loose chromatin, 1 = condensed; the same points move, so a thread can always be followed. */
const WAVES=[.6,1.05,1.7,2.6,3.5,4.6];
function looseAt(u,seed,t,simple=false){
  if(simple)return[(u-.5)*1.62,.34*Math.sin(u*TAU*1.35+.5+.12*Math.sin(t*.7))+.09*Math.sin(u*TAU*3.1+t*.35)];
  let x=0,y=0;
  WAVES.forEach((f,i)=>{const a=.72/Math.pow(i+1,.62),d=.3*Math.sin(t*(.22+.06*i)+seed*3+i);
    x+=a*Math.sin(TAU*(f*u+rnd(seed*13+i))+d);y+=a*Math.sin(TAU*(f*1.07*u+rnd(seed*29+i+50))-d);});
  const r=Math.hypot(x,y),k=1/Math.pow(1+Math.pow(r,4),.25);return[x*k,y*k];}
/* How far the copying has run at u. Copying starts at two places on the thread and spreads both ways. */
const ORIGINS=[.24,.76],forkReach=rep=>rep*.34;
function copied(u,rep){if(rep<=0)return 0;if(rep>=1)return 1;const d=Math.min(...ORIGINS.map(o=>Math.abs(u-o)));return clamp((forkReach(rep)-d)/.05);}
/* Points of one sister. o: {seed,t, loose:[x,y,r], at:[x,y] centromere, rot, L, cu, W, sd:±1, cond, rep, bend, gap, off, simple}
 * bend < 0 splays the arms away from the other sister (X shape); bend > 0 makes the arms trail behind the centromere (V shape).
 * sweep bends both sisters to the same side: a whole X being pulled along. */
function strandPoints(o){
  const N=o.N||110,{seed,t,L,cu,sd}=o,cond=o.cond,[lx,ly,lr]=o.loose,out=[];
  const ax=Math.sin(o.rot),ay=Math.cos(o.rot),nx=ay,ny=-ax,bend=o.bend||0,gap=o.gap??o.W*.36,off=o.off??3.6;
  const raw=[];if(cond<1)for(let i=0;i<=N;i++){const q=looseAt(i/N,seed,t,o.simple);raw.push([lx+q[0]*lr,ly+q[1]*lr]);}
  for(let i=0;i<=N;i++){const u=i/N,s=(u-cu)*L,trail=Math.sqrt(s*s+110)-10.5;
    const al=s*Math.cos(bend),la=sd*(gap*clamp(o.rep||0)-Math.sin(bend)*trail)+(o.sweep||0)*trail+.00045*s*s*(o.curve||0)*L/88;
    let x=o.at[0]+ax*al+nx*la,y=o.at[1]+ay*al+ny*la;
    if(cond<1){const a=raw[Math.max(0,i-1)],b=raw[Math.min(N,i+1)],m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,pinch=1-Math.exp(-Math.pow((u-cu)/.05,2)),
        d=sd*off*copied(u,o.rep||0)*pinch,coil=Math.sin(Math.PI*cond)*o.W*.34*Math.sin(u*TAU*8);
      x=mix(raw[i][0]-(b[1]-a[1])/m*d,x,cond)+nx*coil;y=mix(raw[i][1]+(b[0]-a[0])/m*d,y,cond)+ny*coil;}
    out.push([x,y]);}
  return out;}
// color: one hex colour, or a function of u (for exchanged segments). range: which part of the thread pts covers.
function inkStrand(c,pts,{color,W,cu,cond,thin=3,bands=[.14,.3,.66,.84],range=[0,1]}){
  const N=pts.length-1,w=mix(thin,W,Math.pow(cond,1.3)),at=typeof color==='function'?color:()=>color;
  const width=u=>w*(1-.36*cond*Math.exp(-Math.pow((u-cu)/.06,2)));
  const pass=(scale,add,tone,dx=0,dy=0)=>{c.lineCap='round';c.lineJoin='round';let open=false,pw=0,pc='';
    for(let i=0;i<N;i++){const u=mix(range[0],range[1],(i+.5)/N),lw=Math.round((width(u)*scale+add)*2.5)/2.5,col=tone(at(u));
      if(!open||lw!==pw||col!==pc){if(open)c.stroke();c.beginPath();c.lineWidth=lw;c.strokeStyle=col;c.moveTo(pts[i][0]+dx,pts[i][1]+dy);open=true;pw=lw;pc=col;}
      c.lineTo(pts[i+1][0]+dx,pts[i+1][1]+dy);}
    if(open)c.stroke();};
  c.save();
  pass(1,mix(2.4,3.6,cond),()=>C.ink);
  pass(1,0,h=>blend(h,'#5b2a55',.34*cond));
  if(w>5){const k=clamp((w-5)/5);
    pass(.72,0,h=>blend(blend(h,'#5b2a55',.34*cond),h,k),-w*.06,-w*.08);
    if(cond>.5){c.save();c.lineCap='butt';c.globalAlpha*=(cond-.5)*2*.3;for(const b of bands){const i=Math.round((b-range[0])/(range[1]-range[0])*N);if(i<1||i>N-1)continue;const q=pts[i-1],r=pts[i+1],m=Math.hypot(r[0]-q[0],r[1]-q[1])||1,h=width(b)*.46;c.beginPath();c.lineWidth=w*.24;c.strokeStyle='#3b1238';c.moveTo(pts[i][0]-(r[1]-q[1])/m*h,pts[i][1]+(r[0]-q[0])/m*h);c.lineTo(pts[i][0]+(r[1]-q[1])/m*h,pts[i][1]-(r[0]-q[0])/m*h);c.stroke();}c.restore();}
    c.save();c.globalAlpha*=.75*k;pass(.22,0,h=>blend(h,'#ffffff',.62),-w*.17,-w*.2);c.restore();}
  c.restore();}
/* Two neighbouring strands trade their ends beyond u = at. k 0…1: cut, glide across, join. a keeps colour A up to the cut. */
function swapEnds(c,a,b,at,k,A,B,o,strand=inkStrand){
  const N=a.length-1,m=Math.round(at*N),ua=m/N;
  if(k<=0){strand(c,a,{...o,color:A});strand(c,b,{...o,color:B});return;}
  if(k>=1){strand(c,a,{...o,color:u=>u<ua?A:B});strand(c,b,{...o,color:u=>u<ua?B:A});return;}
  strand(c,a.slice(0,m+1),{...o,color:A,range:[0,ua]});strand(c,b.slice(0,m+1),{...o,color:B,range:[0,ua]});
  const e=win(k,0,1),open=Math.sin(Math.PI*k),dx=a[N][0]-a[m][0],dy=a[N][1]-a[m][1],d=Math.hypot(dx,dy)||1,way=(p,q,lift)=>p.slice(m).map((v,i)=>{const w=q[m+i];return[mix(v[0],w[0],e)+dx/d*lift,mix(v[1],w[1],e)+dy/d*lift];});
  strand(c,way(b,a,open*o.W*.35),{...o,color:B,range:[ua,1]});strand(c,way(a,b,open*o.W*1.05),{...o,color:A,range:[ua,1]});}
const centromere=(pts,cu)=>pts[Math.round(cu*(pts.length-1))];
function attachment(c,q,alpha=1,r=4){if(alpha<=0)return;c.save();c.globalAlpha*=alpha;c.beginPath();c.arc(q[0],q[1],r,0,TAU);c.fillStyle='#fff6c9';c.fill();c.strokeStyle='#8a6d1e';c.lineWidth=1.5;c.stroke();c.restore();}

// ── nuclear envelope ───────────────────────────────────────────────────────
/* amount 1 = closed double envelope with pores, 0 = gone. In between, separate pieces drift outward and shrink. */
function envelope(c,x,y,r,amount,t,{pieces=15,spread=30,fill=true}={}){
  if(amount<=.002)return;const k=clamp(amount),wob=a=>1+.012*Math.sin(3*a+t*.6)+.008*Math.sin(5*a-t*.45);
  c.save();
  if(fill){c.save();c.globalAlpha*=k*k;const g=c.createRadialGradient(x-r*.25,y-r*.3,r*.1,x,y,r);g.addColorStop(0,'rgba(120,98,168,.40)');g.addColorStop(1,'rgba(70,58,120,.46)');c.fillStyle=g;c.beginPath();
  for(let i=0;i<=60;i++){const a=i/60*TAU,q=r*wob(a);c.lineTo(x+q*Math.cos(a),y+q*Math.sin(a));}c.fill();c.restore();}
  c.globalAlpha*=clamp(k*2.2);c.lineCap=k>.995?'butt':'round';
  const half=Math.PI/pieces*(k>.995?1.03:mix(.22,1,k)),out=(1-k);
  for(let i=0;i<pieces;i++){const mid=(i+.5)/pieces*TAU+out*(rnd(i+7)-.5)*.5,push=out*spread*(.55+.9*rnd(i+3)),turn=out*(rnd(i+21)-.5)*1.5;
    for(const [dr,lw,col] of [[3.5,2.6,C.envelope],[-3,2,rgba(C.envelope,.62)]]){c.beginPath();c.strokeStyle=col;c.lineWidth=lw;
      for(let j=0;j<=8;j++){const da=mix(-half,half,j/8),a=mid+da,q=(r+dr)*wob(a)+push+turn*da*r*.7;c.lineTo(x+q*Math.cos(a),y+q*Math.sin(a));}c.stroke();}
    if(fill&&k>.6){const a=i/pieces*TAU+.21,q=r*wob(a);c.save();c.globalAlpha*=(k-.6)*2.5;c.beginPath();c.arc(x+q*Math.cos(a),y+q*Math.sin(a),3.4,0,TAU);c.fillStyle='#4b3f78';c.fill();c.strokeStyle=C.envelope;c.lineWidth=1.3;c.stroke();c.restore();}}
  c.restore();}

// ── spindle ────────────────────────────────────────────────────────────────
// A bowed fibre from a to b, drawn only for the first `len` of its way: this is how fibres grow and shorten.
function fibre(c,a,b,bow,len,{w=2,alpha=.8,color=C.fibre}={}){
  if(len<=.01||alpha<=.01)return a;const dx=b[0]-a[0],dy=b[1]-a[1],m=Math.hypot(dx,dy)||1,q=[(a[0]+b[0])/2-dy/m*bow,(a[1]+b[1])/2+dx/m*bow],pts=[],n=16;
  for(let i=0;i<=n;i++){const u=i/n*Math.min(1,len),v=1-u;pts.push([v*v*a[0]+2*u*v*q[0]+u*u*b[0],v*v*a[1]+2*u*v*q[1]+u*u*b[1]]);}
  c.save();c.globalAlpha*=alpha;stroke(c,pts,color,w);c.restore();return pts[n];}
/* poles: two points. links: [{pole:0|1,to:[x,y]}] go to centromeres. free: fibres that pass the middle without touching a chromosome.
 * grow 0…1 = fibre length, hold 0…1 = visibility while the spindle is taken apart. broad = no centrosome (plant pole). */
function spindle(c,{poles,links,grow=1,hold=1,free=1,spread=130,broad=false,aster=true,many=2,tone=['#c9dca8',C.fibre],t=0}){
  if(grow<=0||hold<=0)return;const [a,b]=poles,g=Math.atan2(b[1]-a[1],b[0]-a[0]),n=[-Math.sin(g),Math.cos(g)],start=(p,v)=>broad?[p[0]+n[0]*v*15,p[1]+n[1]*v*15]:p;
  for(let i=-many;i<=many;i++){const v=i/many+(many>2?.05*Math.sin(i*7+t*.5):0);[[a,b,1],[b,a,-1]].forEach(([p,q,s],j)=>{const vv=v+(j?.09:-.09);fibre(c,start(p,vv),start(q,vv),s*vv*spread,grow*mix(.5,.64,free)*(many>2?.82+.36*rnd(i*3+j+20):1)*hold,{w:1.7,alpha:.42*hold,color:tone[0]});});}
  if(aster&&!broad)[[a,g],[b,g+Math.PI]].forEach(([p,dir])=>{for(let i=0;i<9;i++){const an=dir+Math.PI+(i-4)*.36,l=(20+7*rnd(i+2))*grow*hold;fibre(c,p,[p[0]+Math.cos(an)*l,p[1]+Math.sin(an)*l],0,1,{w:1.5,alpha:.5*hold,color:tone[1]});}});
  links.forEach((k,i)=>{const p=poles[k.pole],off=k.to[0]*n[0]+k.to[1]*n[1]-(p[0]*n[0]+p[1]*n[1]),s=start(p,Math.max(-1,Math.min(1,off/110))),bow=(k.pole?-1:1)*off*.16;
    for(const e of [-1,1])fibre(c,[s[0],s[1]],[k.to[0],k.to[1]+e*2.4],bow+e*3,grow*hold,{w:2.1,alpha:.92*hold,color:tone[1]});});}
// Animal-cell centrosome: two short barrels at right angles in a soft cloud.
function centrosome(c,x,y,rot=0,alpha=1,s=1){
  if(alpha<=0)return;c.save();c.globalAlpha*=alpha;c.translate(x,y);c.scale(s,s);
  const g=c.createRadialGradient(0,0,2,0,0,20);g.addColorStop(0,'rgba(251,146,60,.5)');g.addColorStop(1,'rgba(251,146,60,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,20,0,TAU);c.fill();
  for(const [dx,dy,r] of [[-3.5,-2,rot],[5,4,rot+Math.PI/2]]){c.save();c.translate(dx,dy);c.rotate(r);D.round(c,-7.5,-3.6,15,7.2,2.6,'#ffc98f','#8f4a14');c.strokeStyle='rgba(143,74,20,.7)';c.lineWidth=1;for(const y of [-1.2,1.2]){c.beginPath();c.moveTo(-5.5,y);c.lineTo(5.5,y);c.stroke();}c.restore();}
  c.restore();}

// ── cells ──────────────────────────────────────────────────────────────────
/* Outline of an animal cell that can stretch and pinch: two round lobes, centres ±d, radius r, joined by a soft waist (soft).
 * d = 0 is one cell. bridge: half-thickness of the thin thread that still joins the lobes after the waist has closed; at 0 the cell has split.
 * rough: how uneven the edge is (spread-out cell high, rounded cell low). bleb: size of small bulges on the outer ends. */
function animalOutline({x,y,d=0,r,soft=0,t=0,rot=0,rough=2,bridge=0,bleb=0}){
  const k=Math.max(1e-3,soft)*r*r,f=v=>{const a=r*r-(v-d)*(v-d),b=r*r-(v+d)*(v+d),m=Math.max(a,b);return m+k*(Math.log1p(Math.exp(-Math.abs(a-b)/k))-Math.LN2);};
  const root=(inside,outside)=>{for(let i=0;i<26;i++){const m=(inside+outside)/2;f(m)>0?inside=m:outside=m;}return inside;};
  const apart=d>=r,split=apart&&bridge<.5,x1=root(d,d+r+1),x0=split?root(d,0):-x1,co=Math.cos(rot),si=Math.sin(rot),b2=bridge*bridge;
  const high=v=>{const q=Math.max(0,f(v));return Math.sqrt(bridge>0&&Math.abs(v)<d?Math.hypot(q,b2*clamp((d-Math.abs(v))/20)):q);};
  const place=([u,v])=>{if(bleb>.05){const sg=u<0?-1:1,ou=Math.abs(u)-d,a=Math.atan2(v,ou);let m=0;for(let i=0;i<4;i++){const at=[-.95,-.35,.3,.88][i],g=Math.max(0,Math.sin(t*(.8+.17*i)+i*2.1+sg*1.3));m+=g*g*Math.exp(-Math.pow((a-at)/.15,2));}m*=bleb;u+=sg*Math.cos(a)*m;v+=Math.sin(a)*m;}
    const X=x+u*co-v*si,Y=y+u*si+v*co;return[X+rough*(Math.sin(Y*.021+t*.6)+.28*Math.sin(Y*.043+X*.012+t*.45)),Y+rough*(Math.sin(X*.023+t*.5)+.28*Math.sin(X*.039-Y*.011+t*.38))];};
  const ring=(a,b)=>{const top=[],bot=[],n=96;for(let i=0;i<=n;i++){const v=(a+b)/2-(b-a)/2*Math.cos(i/n*Math.PI),h=high(v);top.push([v,-h]);if(i&&i<n)bot.unshift([v,h]);}return top.concat(bot).map(place);};
  return{split,waist:split?0:high(0),rings:split?[ring(-x1,-x0),ring(x0,x1)]:[ring(x0,x1)]};}
function tracePath(c,ring){c.beginPath();ring.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();}
function cytoplasm(c,x,y,r){const g=c.createRadialGradient(x-r*.2,y-r*.3,r*.1,x,y,r*1.15);g.addColorStop(0,'rgba(74,138,115,.72)');g.addColorStop(.7,'rgba(45,97,80,.74)');g.addColorStop(1,'rgba(33,76,63,.82)');return g;}
function animalCell(c,ring,{alpha=1}={}){
  const xs=ring.map(q=>q[0]),ys=ring.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
  c.save();c.globalAlpha*=alpha;tracePath(c,ring);c.fillStyle=cytoplasm(c,(x0+x1)/2,(y0+y1)/2,Math.max(x1-x0,y1-y0)/2);c.fill();
  c.save();c.clip();c.strokeStyle='rgba(159,216,184,.16)';c.lineWidth=26;c.stroke();c.strokeStyle='rgba(159,216,184,.45)';c.lineWidth=11;c.stroke();c.restore();
  c.lineJoin='round';c.strokeStyle=C.membrane;c.lineWidth=4;c.stroke();c.restore();}
/* Plant cell: rigid wall outside, membrane just inside. corner: radius for left and right corners. */
function plantCell(c,x,y,w,h,{alpha=1,corner=[26,26]}={}){
  const [l,r]=corner,rr=i=>[Math.max(2,l-i),Math.max(2,r-i),Math.max(2,r-i),Math.max(2,l-i)];
  c.save();c.globalAlpha*=alpha;c.beginPath();c.roundRect(x,y,w,h,rr(0));c.fillStyle='#5f7f43';c.fill();
  c.strokeStyle='#d3e5a2';c.lineWidth=2.5;c.stroke();c.beginPath();c.roundRect(x+5,y+5,w-10,h-10,rr(4));c.strokeStyle='rgba(211,229,162,.35)';c.lineWidth=2;c.stroke();
  c.beginPath();c.roundRect(x+11,y+11,w-22,h-22,rr(9));c.fillStyle='#1c3d34';c.fill();c.fillStyle=cytoplasm(c,x+w/2,y+h/2,Math.max(w,h)/2);c.fill();
  c.strokeStyle=C.membrane;c.lineWidth=2.5;c.stroke();c.restore();}
// Cell plate: vesicles gather at the middle first, fuse, and the plate grows outward to the old walls. arrive, grow: 0…1.
function cellPlate(c,x,y,halfH,arrive,grow,t){
  if(arrive<=0)return;const n=12,len=grow*(halfH-6);c.save();
  for(let i=0;i<n*2;i++){const side=i%2?1:-1,f=(Math.floor(i/2)+.5)/n,yy=f*(halfH-14),ready=clamp((arrive*1.55-f*.42-.22*rnd(i+40))/.72),e=ready*ready*(3-2*ready);if(ready<=0)continue;
    if(yy<len-4)continue;const from=(i%4<2?-1:1),stir=(1-e)*9+(1-grow)*2,px=x+from*(1-e)*(48+44*rnd(i))+stir*Math.sin(t*1.7+i*2.1),py=y+side*(yy+(1-e)*46*(rnd(i+9)-.5))+stir*.7*Math.cos(t*1.4+i);
    c.save();c.globalAlpha*=clamp(ready*3);c.beginPath();c.arc(px,py,4+2.4*rnd(i+60),0,TAU);c.fillStyle='rgba(211,229,162,.75)';c.fill();c.strokeStyle='#eef7cf';c.lineWidth=1.6;c.stroke();c.restore();}
  if(len>1){const done=win(grow,.72,1),w=mix(7,22,done),y0=y-len,h=len*2,edge=blend('#eef7cf','#d3e5a2',done);
    c.fillStyle=blend('#86a75b','#5f7f43',done);c.beginPath();c.roundRect(x-w/2,y0,w,h,done<1?Math.min(w/2,(1-done)*8):0);c.fill();
    for(const s of [-1,1])stroke(c,[[x+s*w/2,y0+5],[x+s*w/2,y0+h-5]],edge,2);
    if(done<1){c.fillStyle='#d3e5a2';for(const s of [-1,1]){c.beginPath();c.arc(x,y+s*len,(1-done)*5,0,TAU);c.fill();}}
    c.globalAlpha*=win(grow,.85,1);stroke(c,[[x,y0-2],[x,y0+h+2]],'#d3e5a2',2.5);}
  c.restore();}
// Small parts that make the cytoplasm look alive. kind: 'mito' | 'vac' | 'dot'.
function organelle(c,kind,x,y,rot=0,s=1,alpha=1){
  if(alpha<=0||s<=0)return;c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(rot);c.scale(s,s);
  if(kind==='mito'){const g=c.createLinearGradient(0,-9,0,9);g.addColorStop(0,'#c98a5a');g.addColorStop(1,'#8d5636');c.beginPath();c.ellipse(0,0,18,9,0,0,TAU);c.fillStyle=g;c.fill();c.strokeStyle='#e8b78e';c.lineWidth=1.8;c.stroke();
    c.beginPath();for(let i=0;i<=20;i++){const u=i/20,xx=-13+26*u;c.lineTo(xx,4.6*Math.sin(u*TAU*3.2)*Math.sin(Math.PI*u*.9+.15));}c.strokeStyle='rgba(255,224,190,.75)';c.lineWidth=1.6;c.stroke();}
  else if(kind==='vac'){c.beginPath();c.ellipse(0,0,17,14,0,0,TAU);c.fillStyle='rgba(137,196,214,.28)';c.fill();c.strokeStyle='rgba(190,228,238,.7)';c.lineWidth=1.8;c.stroke();c.beginPath();c.arc(-6,-5,3,0,TAU);c.fillStyle='rgba(255,255,255,.4)';c.fill();}
  else{c.beginPath();c.arc(0,0,2.1,0,TAU);c.fillStyle='rgba(200,232,212,.42)';c.fill();}
  c.restore();}

// ── magnifier ──────────────────────────────────────────────────────────────
/* Opens from a small ring on the structure to a big round window. draw(c) paints in window coordinates (0,0 = centre). */
function magnifier(c,from,fr,to,tr,open,draw,{color=C.yellow,glass=['#3b3560','#28264a']}={}){
  if(open<=.001)return;const x=mix(from[0],to[0],open),y=mix(from[1],to[1],open),r=mix(fr,tr,open),dx=x-from[0],dy=y-from[1],d=Math.hypot(dx,dy);
  c.save();
  if(d>r-fr){const a=Math.atan2(dy,dx),b=Math.acos(Math.max(-1,Math.min(1,(fr-r)/d)));c.strokeStyle=rgba(color,.7);c.lineWidth=2;c.setLineDash([7,6]);for(const s of [-1,1]){c.beginPath();c.moveTo(from[0]+fr*Math.cos(a+s*b),from[1]+fr*Math.sin(a+s*b));c.lineTo(x+r*Math.cos(a+s*b),y+r*Math.sin(a+s*b));c.stroke();}c.setLineDash([]);}
  c.beginPath();c.arc(from[0],from[1],fr,0,TAU);c.strokeStyle=color;c.lineWidth=2.5;c.stroke();
  c.beginPath();c.arc(x,y,r,0,TAU);const g=c.createRadialGradient(x,y-r*.3,r*.1,x,y,r);g.addColorStop(0,glass[0]);g.addColorStop(1,glass[1]);c.fillStyle=g;c.fill();
  c.save();c.clip();c.translate(x,y);c.scale(r/tr,r/tr);draw(c);c.restore();
  c.beginPath();c.arc(x,y,r,0,TAU);c.strokeStyle=C.ink;c.lineWidth=8;c.stroke();c.strokeStyle=color;c.lineWidth=4;c.stroke();c.restore();}

// ── two ways to show the same cell ────────────────────────────────────────
/* ink: the labelled diagram. film: imitates a fluorescence time-lapse. Both brushes take the same calls, so one scene serves both views.
 * The film view is painted on a small canvas (half size) and enlarged: that softness replaces blur filters, which are slow on tablets. */
const ink={film:false,strand:inkStrand,swapEnds,envelope,spindle,centrosome,attachment,animalCell,plantCell,cellPlate,organelle};
const board=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v;},sprites={},plates={};
function glowSprite(color){let v=sprites[color];if(!v){v=board(64,64);const g=v.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,rgba(color,1));q.addColorStop(.35,rgba(color,.42));q.addColorStop(1,rgba(color,0));g.fillStyle=q;g.fillRect(0,0,64,64);sprites[color]=v;}return v;}
function spark(c,x,y,r,color,a){if(a<=0)return;c.save();c.globalAlpha*=Math.min(1,a);c.drawImage(glowSprite(color),x-r,y-r,r*2,r*2);c.restore();}
function cloud(){if(!sprites.cloud){const v=board(256,256),g=v.getContext('2d');for(let i=0;i<70;i++){const r=14+34*rnd(i+5),x=256*rnd(i+300),y=256*rnd(i+600);g.globalAlpha=.10+.16*rnd(i+900);g.drawImage(glowSprite('#6ff0a4'),x-r,y-r,r*2,r*2);}sprites.cloud=v;}return sprites.cloud;}
function grain(){if(!sprites.grain){const v=board(256,256),g=v.getContext('2d'),d=g.createImageData(256,256);let n=20261223;for(let i=0;i<d.data.length;i+=4){n=(n*1103515245+12345)&0x7fffffff;const q=(n>>12&255);d.data[i]=q*.75;d.data[i+1]=q;d.data[i+2]=q*.82;d.data[i+3]=255;}g.putImageData(d,0,0);sprites.grain=v;}return sprites.grain;}
const FILM={[C.pink]:'#f0389a',[C.cyan]:'#1fb4e4'};
const film={film:true,
  strand(c,pts,{color,W,cu,cond,thin=3,range=[0,1],z=0}){
    const N=pts.length-1,w=mix(thin*.85,W*.56,Math.pow(cond,1.3)),far=Math.min(1,Math.abs(z)),at=typeof color==='function'?color:()=>color,U=i=>mix(range[0],range[1],i/N),runs=[];
    for(let i=0;i<N;i++){const h=FILM[at(U(i+.5))]||at(U(i+.5)),l=runs[runs.length-1];l&&l.h===h?l.to=i+1:runs.push({h,from:i,to:i+1});}
    // halo is added as light; the body covers what lies behind it, so parental colours never burn out to white
    c.save();c.lineCap='round';c.lineJoin='round';const live=c.globalAlpha;
    for(const [k,a,white,op] of [[2.6+far*1.4,.13+.05*far,0,'lighter'],[1.18+far*.45,.9-.3*far,0,'source-over'],[.56,.85-.4*far,.5,'source-over']])for(const {h,from,to} of runs){c.globalCompositeOperation=op;c.beginPath();for(let i=from;i<=to;i++)c.lineTo(pts[i][0],pts[i][1]);c.globalAlpha=live*a;c.strokeStyle=white?blend(h,'#ffffff',white):h;c.lineWidth=w*k;c.stroke();}
    c.globalAlpha=live;c.globalCompositeOperation='lighter';if(cond>.3)for(let j=0;j<9;j++){const u=(j+.5)/9+.05*(rnd(j+W)-.5);if(u<range[0]||u>range[1])continue;const i=Math.round((u-range[0])/(range[1]-range[0])*N),h=FILM[at(u)]||at(u);spark(c,pts[i][0],pts[i][1],w*(1+.6*rnd(j+3)),h,(cond-.3)*(.08+.42*rnd(j*3+1)));}
    c.restore();},
  swapEnds:(c,a,b,at,k,A,B,o)=>swapEnds(c,a,b,at,k,A,B,o,film.strand),
  envelope(c,x,y,r,amount,t,o={}){if(amount<=.002)return;c.save();c.globalCompositeOperation='destination-out';c.globalAlpha=.8*amount;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();
    c.save();c.globalAlpha*=.62;envelope(c,x,y,r,amount,t,{...o,fill:false});c.restore();},
  spindle(c,o){c.save();c.globalCompositeOperation='lighter';spindle(c,{...o,many:6,tone:['#46d98a','#8dffb4']});if(!o.broad)o.poles.forEach(p=>spark(c,p[0],p[1],46*o.grow,'#49d98a',.4*o.grow*o.hold));c.restore();},
  centrosome(c,x,y,rot,alpha=1){c.save();c.globalCompositeOperation='lighter';spark(c,x,y,20,'#ffb066',.75*alpha);spark(c,x,y,8,'#fff0cf',alpha);c.restore();},
  attachment(c,q,alpha=1){c.save();c.globalCompositeOperation='lighter';spark(c,q[0],q[1],9,'#ffe98a',.9*alpha);c.restore();},
  body(c,x,y,w,h){c.save();c.clip();const g=c.createRadialGradient(x+w/2,y+h/2,10,x+w/2,y+h/2,Math.max(w,h)*.56);g.addColorStop(0,'rgba(70,190,120,.30)');g.addColorStop(1,'rgba(40,130,84,.20)');c.fillStyle=g;c.fillRect(x-4,y-4,w+8,h+8);c.globalAlpha*=.34;c.drawImage(cloud(),x-20,y-20,w+40,h+40);c.restore();},
  animalCell(c,ring,{alpha=1}={}){const xs=ring.map(q=>q[0]),ys=ring.map(q=>q[1]),x0=Math.min(...xs),y0=Math.min(...ys);c.save();c.globalAlpha*=alpha;tracePath(c,ring);film.body(c,x0,y0,Math.max(...xs)-x0,Math.max(...ys)-y0);tracePath(c,ring);c.lineJoin='round';
    for(const [w,a] of [[13,.13],[6,.22],[2.4,.5]]){c.lineWidth=w;c.strokeStyle=`rgba(120,240,168,${a})`;c.stroke();}c.restore();},
  plantCell(c,x,y,w,h,{alpha=1,corner=[26,26]}={}){const [l,r]=corner;c.save();c.globalAlpha*=alpha;c.beginPath();c.roundRect(x+9,y+9,w-18,h-18,[Math.max(2,l-8),Math.max(2,r-8),Math.max(2,r-8),Math.max(2,l-8)]);film.body(c,x,y,w,h);
    c.beginPath();c.roundRect(x+5.5,y+5.5,w-11,h-11,[Math.max(2,l-5),Math.max(2,r-5),Math.max(2,r-5),Math.max(2,l-5)]);for(const [q,a] of [[20,.12],[11,.3],[3,.45]]){c.lineWidth=q;c.strokeStyle=`rgba(150,214,130,${a})`;c.stroke();}c.restore();},
  cellPlate(c,x,y,h,arrive,grow,t){c.save();c.globalAlpha*=.72;cellPlate(c,x,y,h,arrive,grow,t);c.restore();if(grow>.02){c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.3*(1-win(grow,.8,1));stroke(c,[[x,y-grow*(h-8)],[x,y+grow*(h-8)]],'#d9ff9a',20);c.restore();}},
  organelle(c,kind,x,y,rot=0,s=1,alpha=1){if(alpha<=0)return;c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(rot);
    if(kind==='vac'){c.globalCompositeOperation='destination-out';c.globalAlpha*=.5;c.beginPath();c.ellipse(0,0,17*s,14*s,0,0,TAU);c.fill();}
    else if(kind==='mito'){c.globalCompositeOperation='lighter';c.lineCap='round';for(const [w,a] of [[13,.10],[6,.2]]){c.lineWidth=w*s;c.strokeStyle=`rgba(226,178,104,${a})`;c.beginPath();c.moveTo(-11*s,0);c.quadraticCurveTo(0,-5*s,11*s,1);c.stroke();}}
    else{c.beginPath();c.arc(0,0,2.2,0,TAU);c.fillStyle='rgba(150,255,190,.30)';c.fill();}c.restore();}};
/* Paint scene(g) through the "microscope": rect in lesson pixels, key names the reusable canvas. */
function shoot(c,key,[x,y,w,h],scene){
  const k=.5,W=Math.ceil(w*k),H=Math.ceil(h*k);let p=plates[key];if(!p||p.a.width!==W||p.a.height!==H)p=plates[key]={a:board(W,H),b:board(Math.ceil(W/6),Math.ceil(H/6))};
  const g=p.a.getContext('2d'),b=p.b.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.clearRect(0,0,W,H);g.setTransform(k,0,0,k,-x*k,-y*k);scene(g);
  b.clearRect(0,0,p.b.width,p.b.height);b.imageSmoothingEnabled=true;b.drawImage(p.a,0,0,p.b.width,p.b.height);
  c.save();c.imageSmoothingEnabled=true;c.drawImage(p.a,x,y,w,h);c.imageSmoothingQuality='medium';c.globalCompositeOperation='lighter';c.globalAlpha*=.42;c.drawImage(p.b,x,y,w,h);c.restore();}
function darkField(c,x,y,w,h){const g=c.createRadialGradient(x+w/2,y+h/2,60,x+w/2,y+h/2,w*.62);g.addColorStop(0,'#0a1c15');g.addColorStop(1,'#050f0b');c.fillStyle=g;c.fillRect(x,y,w,h);}
// Camera noise: one ready-made tile, moved to a new place about ten times a second.
function noise(c,x,y,w,h,t){const n=Math.floor(t*10),dx=Math.floor(rnd(n+.5)*256),dy=Math.floor(rnd(n+77.5)*256);c.save();c.beginPath();c.rect(x,y,w,h);c.clip();c.globalCompositeOperation='lighter';c.globalAlpha=.055;for(let X=x-dx;X<x+w;X+=256)for(let Y=y-dy;Y<y+h;Y+=256)c.drawImage(grain(),X,Y);c.restore();}

// ── page parts shared by both animations ───────────────────────────────────
const VIEW={x:16,y:16,w:670,h:568,strip:514,cx:351,cy:272,col:696,cw:252};
/* Main picture: background, scene, marks, tag, explanation strip. scene(g,brush) paints the cell in either view. */
function stage(c,{film:on,t,pan,scene,marks}){
  const V=VIEW,h=V.strip-V.y;panel(c,V.x,V.y,V.w,V.h);c.save();c.beginPath();c.roundRect(V.x+1,V.y+1,V.w-2,h-1,[15,15,0,0]);c.clip();
  if(on){darkField(c,V.x,V.y,V.w,h);shoot(c,'cell',[V.x,V.y,V.w,h],g=>{g.translate(pan,0);scene(g,film);});noise(c,V.x,V.y,V.w,h,t);}
  else{c.save();c.translate(pan,0);scene(c,ink);c.restore();}
  marks(on?film:ink);
  label(c,on?P('模擬畫面，不是實拍','Not real footage'):P('簡化示意圖','Simplified'),V.cx,24,{align:'center',color:on?'#ffb066':C.muted});c.restore();
  stroke(c,[[32,V.strip],[670,V.strip]],C.edge,2);}
function rushNote(c,rush){lines(c,rush>0?P('▶▶ 快轉到這一步','▶▶ Skipping ahead to this step'):rush<-1?P('◀◀ 倒帶，從頭再看一次','◀◀ Rewinding to watch again'):P('◀◀ 倒帶到這一步的開頭','◀◀ Rewinding to the start of this step'),VIEW.cx,557,{color:C.muted});}
function stageList(c,names,show,y0){names.forEach((n,i)=>{const y=y0+i*33,on=i===show,x=VIEW.col;D.round(c,x+8,y,VIEW.cw-16,30,9,on?C.yellow:'rgba(11,26,21,.6)',on?C.white:C.edge);text(c,`${i+1}. ${D.tr(n)}`,x+18,y+23,{color:on?C.deep:C.white});D.hit(x+8,y,VIEW.cw-16,30,'stage',i);});}
/* Time → position in the story. move[i] seconds from i to i+1, hold[i] seconds resting at i. finish(from): where a restart may go forward to instead of rewinding.
 * close: 'grow' = the last move leads back to the start by itself; a number = seconds of rewinding at the end of the loop. */
function clock(s,t,{move,hold,close,last}){
  const el=Math.max(0,t-(s.start||0)),from=s.fromP??s.from??0,base=s.stage<0?0:Math.max(0,s.stage-1),goal=close==='grow'&&base===0&&from>last-.01?last+1:base,gap=Math.abs(goal-from),lead=gap<.02?0:Math.min(1.5,.4+gap*.29);
  if(el<lead)return{p:mix(from,goal,win(el/lead,0,1)),show:s.stage<0?0:s.stage,rush:goal>=from?1:-1};
  const u=el-lead;if(s.stage>=0)return{p:s.stage===0?0:base+clamp(u/move[base]),show:s.stage,rush:0};
  const sum=a=>a.reduce((x,y)=>x+y,0);let v=mod(u,sum(move)+sum(hold)+(close==='grow'?0:close));
  for(let i=0;i<=last;i++){if(v<hold[i])return{p:i,show:i,rush:0};v-=hold[i];if(i<move.length){if(v<move[i])return{p:i+v/move[i],show:Math.min(last,i+1),rush:0};v-=move[i];}}
  return{p:last*(1-win(v/close,0,1)),show:0,rush:-2};}

window.CellDivisionKit={D,P,C,TAU,clamp,mix,mix2,mod,win,snap,jostle,during,rnd,rgba,blend,text,lines,measure,stroke,arrow,label,panel,
  strandPoints,strand:inkStrand,swapEnds,centromere,attachment,copied,ORIGINS,forkReach,envelope,fibre,spindle,centrosome,animalOutline,animalCell,plantCell,cellPlate,organelle,magnifier,
  ink,film,shoot,spark,VIEW,stage,rushNote,stageList,clock};
})();
