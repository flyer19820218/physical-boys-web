/* DNA packing, 纏繞過程 (view in tab “同一套，先認清”) · 2026-12-23. Needs cell_division_kit_1223_v1.js.
 * One number p runs the story: 0 DNA 雙螺旋 → 1 繞上蛋白質 → 2 不規則摺疊 → 3 DNA 複製 → 4 收成環圈 → 5 X 形染色體. The same thread is followed all the way.
 * draw(c,s,t) keeps no state of its own; it only reports s.shown and s.p.
 * Science: about 1.7 turns of DNA per histone spool; in human cells the beaded thread folds irregularly (Ou et al. 2017) (no regular 30 nm solenoid is drawn);
 * DNA is copied while loose, each old strand serving as the template for a new one, and wraps on proteins again at once; condensin then gathers loops along an axis, giving two identical chromatids joined at the centromere.
 */
(()=>{'use strict';
const K=window.CellDivisionKit,{P,C,TAU,clamp,mix,win,during,rnd,blend,VIEW}=K;
const NAMES=[P('DNA 雙螺旋','DNA double helix'),P('繞上蛋白質','Wrap on proteins'),P('不規則摺疊','Irregular folding'),P('DNA 複製','DNA is copied'),P('收成環圈','Gather in loops'),P('X 形染色體','X shape')];
const TIME={move:[4.2,4.6,5,15,5,4.8],hold:[1.6,1.6,1.6,2.2,1.8,3.4],close:2.2,last:5};
const CX=VIEW.cx,CY=266;
// Close-up units: R spool radius to the middle of the DNA, H half-width of the DNA, PITCH one twist (about 10.5 base pairs).
const R=58,H=11,PITCH=45,TURNS=1.7,STEP=44,TILT=1.02,N=420,LOOPS=15,PER=N/LOOPS,CU=.42;

const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],
  cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const m=Math.hypot(...a)||1;return[a[0]/m,a[1]/m,a[2]/m];};

// ── close-up: helix and spools ─────────────────────────────────────────────
function spools(p){
  const M=5,w=[],x=[];for(let i=-M;i<=M;i++)w.push(win(p,.36+.03*Math.abs(i),.9+.015*Math.abs(i)));
  const gap=v=>mix(760,176,v);x[M]=0;for(let i=M+1;i<=2*M;i++)x[i]=x[i-1]+gap((w[i]+w[i-1])/2);for(let i=M-1;i>=0;i--)x[i]=x[i+1]-gap((w[i]+w[i+1])/2);
  return w.map((v,i)=>{const n=i-M,roll=v*(n===0?.06:(rnd(i+3)-.5)*.75),tilt=TILT+v*(rnd(i+11)-.5)*.3,co=Math.cos(roll),si=Math.sin(roll),turn=q=>[q[0]*co-q[1]*si,q[0]*si+q[1]*co,q[2]];
    return{w:v,c:[x[i],v*(n%2?20:-16)*(n?1:.4),0],e:turn([1,0,0]),top:turn([0,-Math.cos(tilt),-Math.sin(tilt)]),ax:turn([0,-Math.sin(tilt),Math.cos(tilt)]),come:(1-win(p,.14+.02*Math.abs(n),.4+.02*Math.abs(n)))*330};});}
const onSpool=(b,f)=>{const s=R*Math.sin(f),u=R*Math.cos(f),h=STEP*b.w*f/TAU;return[0,1,2].map(i=>b.c[i]+b.e[i]*s+b.top[i]*u+b.ax[i]*h);};
const alongSpool=(b,f)=>unit([0,1,2].map(i=>b.e[i]*Math.cos(f)-b.top[i]*Math.sin(f)+b.ax[i]*b.w*STEP/TAU/R));
function thread(B,zoom,x0,x1){
  const d=Math.max(2.2,Math.min(7,4.6/zoom)),mid=B.length>>1,half=b=>TURNS*Math.PI*b.w,
    arc=(b,f0,f1)=>{const n=Math.max(1,Math.ceil(Math.abs(f1-f0)*R/d)),o=[];for(let i=1;i<=n;i++)o.push(onSpool(b,mix(f0,f1,i/n)));return o;},
    link=(a,b,dir)=>{const p0=onSpool(a,dir*half(a)),p1=onSpool(b,-dir*half(b)),m=Math.hypot(...sub(p1,p0)),T0=alongSpool(a,dir*half(a)),T1=alongSpool(b,-dir*half(b)),k=dir*m*mix(1,1.12,a.w),n=Math.max(4,Math.ceil(m*1.15/d)),o=[];
      for(let i=1;i<=n;i++){const u=i/n,u2=u*u,u3=u2*u;o.push([0,1,2].map(j=>(2*u3-3*u2+1)*p0[j]+(u3-2*u2+u)*T0[j]*k+(3*u2-2*u3)*p1[j]+(u3-u2)*T1[j]*k));}return o;};
  // walk outward from the middle of the central spool, so the twist stays put there
  const walk=dir=>{const o=[onSpool(B[mid],0)];if(B[mid].w>0)o.push(...arc(B[mid],0,dir*half(B[mid])));
    for(let i=mid;B[i+dir];i+=dir){const a=B[i],b=B[i+dir];if(dir>0?a.c[0]-150>x1:a.c[0]+150<x0)break;o.push(...link(a,b,dir));if(b.w>0)o.push(...arc(b,-dir*half(b),dir*half(b)));}
    let s=0,T=unit(sub(o[1],o[0])),n=unit(cross(cross(T,[0,-1,.2]),T));return o.map((q,i)=>{const nx=o[i+1]||q,pv=o[i-1]||q;if(i)s+=Math.hypot(...sub(q,pv));T=unit(sub(nx,pv));n=unit(add(n,T,-dot(n,T)));const b=cross(T,n);return{q,s:s*dir,n,b:dir>0?b:[-b[0],-b[1],-b[2]]};});};
  const right=walk(1),left=walk(-1);left.shift();return left.reverse().concat(right);}
const rock=t=>.35*Math.sin(t*.5);      // while DNA is being copied the helix only rocks, so labels can stay on a strand
const ramp=(a,b)=>Array.from({length:12},(_,i)=>blend(a,b,i/11)),ONE=ramp('#6d1a4a','#ff86c2'),TWO=ramp('#77506a','#ffe3ef'),BASE=[['#7fd88a','#ffd166'],['#ffd166','#7fd88a'],['#79c3ff','#ff9f7d'],['#ff9f7d','#79c3ff']];
const plate=(w,h)=>{const v=document.createElement('canvas');v.width=w;v.height=h;return v;},made={};
function ball(name,color){let v=made[name];if(!v){v=made[name]=plate(96,96);const g=v.getContext('2d'),q=g.createRadialGradient(35,30,3,48,48,46);q.addColorStop(0,blend(color,'#ffffff',.72));q.addColorStop(.32,color);q.addColorStop(.8,blend(color,'#3a1c10',.55));q.addColorStop(1,blend(color,'#1d1210',.78));g.fillStyle=q;g.beginPath();g.arc(48,48,46,0,TAU);g.fill();}return v;}
function closeUp(c,q,{y0=0,pals=[ONE,TWO],from=1}={}){
  const {zoom,fy,t}=q,B=q.spools,sx=x=>CX+x*zoom,sy=y=>CY+y0+(y-fy)*zoom,x0=-345/zoom,x1=345/zoom,items=[],inside=(x,y,m)=>x>10-m&&x<692+m&&y>10-m&&y<520+m;
  B.forEach((b,i)=>{for(let k=0;k<8;k++){const a=k%4*Math.PI/2+(k>3?.55:0),h=k>3?14:-14,o=[0,1,2].map(j=>b.c[j]+b.e[j]*26*Math.cos(a)+b.top[j]*26*Math.sin(a)+b.ax[j]*h);o[1]+=b.come*from;
    const X=sx(o[0]),Y=sy(o[1]);if(inside(X,Y,30*zoom))items.push([o[2],0,X,Y,25*zoom,(k+(k>3))%2]);}});
  const pts=thread(B,zoom,x0,x1),spin=q.p>2?rock(t):t*.55,pos=pts.map(v=>{const a=v.s*TAU/PITCH+spin,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(a+2.55),sb=Math.sin(a+2.55),mk=(x,y)=>[v.q[0]+H*(v.n[0]*x+v.b[0]*y),v.q[1]+H*(v.n[1]*x+v.b[1]*y),v.q[2]+H*(v.n[2]*x+v.b[2]*y)],o=[mk(ca,sa),mk(cb,sb)];
    return o.map(z=>[sx(z[0]),sy(z[1]),z[2],clamp(.5+(z[2]-v.q[2])/(2.3*H))*mix(.62,1,clamp(.5+v.q[2]/(2*R)))]);});
  for(let i=1;i<pos.length;i++)for(const k of [0,1]){const a=pos[i-1][k],b=pos[i][k];if(inside(a[0],a[1],24))items.push([(a[2]+b[2])/2,1,a,b,k]);}
  const bp=PITCH/10.5,odd=win(zoom,1.3,2.2);for(let i=1;i<pts.length;i++){const n0=Math.floor(pts[i-1].s/bp),n1=Math.floor(pts[i].s/bp);if(n0===n1)continue;const f=clamp((n1*bp-pts[i-1].s)/(pts[i].s-pts[i-1].s)),al=n1%2?odd:1;if(al<.02)continue;
    const e=[0,1].map(k=>[0,1,2,3].map(j=>mix(pos[i-1][k][j],pos[i][k][j],f)));if(inside(e[0][0],e[0][1],24))items.push([(e[0][2]+e[1][2])/2-1,2,e[0],e[1],Math.floor(rnd(n1+500)*4),al]);}
  items.sort((a,b)=>a[0]-b[0]);const w=5.4*zoom;c.save();c.lineCap='round';
  const seg=(a,b,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke();};
  for(const o of items){
    if(o[1]===0)c.drawImage(ball(o[5]?'h1':'h2',o[5]?'#f2a65a':'#e58b3c'),o[2]-o[4],o[3]-o[4],o[4]*2,o[4]*2);
    else if(o[1]===1){const [, ,a,b,k]=o,sh=Math.round((a[3]+b[3])/2*11),pal=pals[k];c.lineCap='butt';seg(a,b,'#120c14',w+Math.min(4,1.6+zoom));c.lineCap='round';seg(a,b,pal[sh],w);if(sh>(zoom>1.3?4:7))seg([a[0],a[1]-w*.2],[b[0],b[1]-w*.2],pal[Math.min(11,sh+3)],w*.32);}
    else{const [, ,a,b,ty,al]=o,m=[(a[0]+b[0])/2,(a[1]+b[1])/2],lw=Math.max(1,2.5*zoom),sh=(a[3]+b[3])/2;c.globalAlpha=q.near*al*mix(.55,1,sh);c.lineCap='butt';seg(a,m,BASE[ty][0],lw);seg(m,b,BASE[ty][1],lw);c.globalAlpha=q.near;}}
  c.restore();}

// ── copying: the helix opens, each old strand gets a new partner ───────────
const NEW=ramp('#6b4a08','#ffe45c'),ROW=104,Z=2.4,COPY=['#f472b6','#a98bff'],RING='#bfe3ff',PH=-.197;       // PH: same twist as closeUp, so one picture runs into the other
const fork=u=>mix(-350,790,clamp((u-.12)/.46));                                                          // screen x (from the centre) where the helix is opening
const opened=g=>({s:win(g,0,170),flat:win(g,0,90)*(1-win(g,270,410)),pair:win(g,140,235)});
const strandAt=(x,k,g,t)=>{const a=x/Z*TAU/PITCH+rock(t)+PH,A=H*Z,o=opened(g),sd=k?1:-1,row=CY+sd*ROW*o.s,own=a+(k?2.55:0),mate=a+(k?0:2.55);
  return{row,o,old:[CX+x,mix(row-A*Math.cos(own),row+sd*A*.62,o.flat),-Math.sin(own)],mate:[CX+x,mix(row-A*Math.cos(mate),row-sd*A*.62,o.flat),-Math.sin(mate)]};};
function copying(c,u,t){
  const xf=fork(u),items=[],w=5.4*Z,d=5,light=z=>Math.round(clamp(.5+z*.42)*11),bp=PITCH/10.5*Z;
  [0,1].forEach(k=>{const pts=[];for(let x=-345;x<=345;x+=15){const g=xf-x;if(g>150)pts.push([CX+x,CY+(k?1:-1)*ROW*opened(g).s]);}c.save();c.globalAlpha*=.24;K.stroke(c,pts,COPY[k],H*Z*2+30);c.restore();});
  const land=(n,g)=>win(g,140+45*rnd(n+7),215+45*rnd(n+7));
  [0,1].forEach(k=>{let a=null;for(let x=-345;x<=345;x+=d){const g=xf-x,b=strandAt(x,k,g,t);if(a){items.push([b.old[2],1,a.old,b.old,k?TWO:ONE,1,0]);
      const e=land(Math.round(x/bp),g);if(e>.01)items.push([b.mate[2],1,a.mate,b.mate,NEW,e,(k?-1:1)*(1-e)*46]);}a=b;}});
  for(let n=Math.ceil(-345/bp);n*bp<=345;n++){const x=n*bp,g=xf-x,ty=Math.floor(rnd(n+500)*4),a=strandAt(x,0,g,t),b=strandAt(x,1,g,t);
    if(g<=8){const m=[a.old[0],(a.old[1]+b.old[1])/2];items.push([-.1,2,a.old,m,BASE[ty][0],1,0],[-.1,2,b.old,m,BASE[ty][1],1,0]);}
    else[a,b].forEach((q,k)=>{const m=[q.old[0],(q.old[1]+q.mate[1])/2],e=land(n,g);items.push([-.1,2,q.old,m,BASE[ty][k],1,0]);if(e>.01)items.push([-.1,2,q.mate,m,BASE[ty][1-k],e,(k?-1:1)*(1-e)*46]);});}
  items.sort((a,b)=>a[0]-b[0]);c.save();const base=c.globalAlpha,seg=(a,b,dy,col,lw)=>{c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.moveTo(a[0],a[1]+dy);c.lineTo(b[0],b[1]+dy);c.stroke();};
  for(const [,kind,a,b,pal,al,dy] of items){c.globalAlpha=base*al;if(kind===2){c.lineCap='butt';seg(a,b,dy,pal,6);continue;}
    const sh=light(b[2]);c.lineCap='butt';seg(a,b,dy,'#120c14',w+4);c.lineCap='round';seg(a,b,dy,pal[sh],w);if(sh>4)seg([a[0],a[1]-w*.2],[b[0],b[1]-w*.2],dy,pal[Math.min(11,sh+3)],w*.32);}
  c.restore();}
// Rings that hold the two copies together. front: the half that passes before the threads.
function ring(c,x,y,rx,ry,front,a=1,w=6){if(a<=0)return;c.save();c.globalAlpha*=a;for(const [col,lw] of [[C.ink,w+3],[RING,w]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.ellipse(x,y,rx,ry,0,front?-Math.PI/2:Math.PI/2,front?Math.PI/2:Math.PI*1.5);c.stroke();}c.restore();}
function rewrapped(c,q){
  const r=q.rings,xs=[-88,88].map(x=>CX+x*q.zoom);[0,1].forEach(k=>{c.save();c.globalAlpha*=.24;K.stroke(c,[[0,CY+(k?1:-1)*ROW],[700,CY+(k?1:-1)*ROW]],COPY[k],mix(H*Z*2+30,150,r));c.restore();});
  xs.forEach(x=>ring(c,x,CY,17,ROW+48,false,r));
  [0,1].forEach(k=>closeUp(c,q,{y0:(k?1:-1)*ROW,pals:k?[NEW,TWO]:[ONE,NEW],from:k?1:-1}));
  xs.forEach(x=>ring(c,x,CY,17,ROW+48,true,r));}

// ── the whole thread: beads that fold, are copied, form loops and pack ─────
let FOLD=null;
/* A crumpled thread worked out once from fixed numbers: neighbours stay linked, beads do not overlap, and stretches gather in uneven clumps. */
function fold(){
  if(FOLD)return FOLD;const D=7,home=Array.from({length:D},(_,i)=>{const a=i*2.4+.6,r=(i?640+260*rnd(i+31):120);return[r*1.3*Math.cos(a),r*.92*Math.sin(a),(rnd(i+51)-.5)*620];}),x=[];
  for(let j=0;j<N;j++){const d=Math.min(D-1,Math.floor(j/N*D)),h=home[d];x.push([h[0]+(rnd(j+1)-.5)*620,h[1]+(rnd(j+1001)-.5)*620,h[2]+(rnd(j+2001)-.5)*620]);}
  for(let it=0;it<150;it++){for(let j=1;j<N;j++){const v=sub(x[j],x[j-1]),m=Math.hypot(...v)||1,k=(m-128)/m*.42;for(let i=0;i<3;i++){x[j][i]-=v[i]*k;x[j-1][i]+=v[i]*k;}}
    if(it%2===0)for(let a=0;a<N;a++)for(let b=a+2;b<N;b++){const dx=x[b][0]-x[a][0];if(dx>124||dx<-124)continue;const dy=x[b][1]-x[a][1];if(dy>124||dy<-124)continue;const dz=x[b][2]-x[a][2],m=Math.sqrt(dx*dx+dy*dy+dz*dz)||1;if(m<124){const k=(124-m)/m*.4;x[a][0]-=dx*k;x[a][1]-=dy*k;x[a][2]-=dz*k;x[b][0]+=dx*k;x[b][1]+=dy*k;x[b][2]+=dz*k;}}
    for(let j=0;j<N;j++){const h=home[Math.min(D-1,Math.floor(j/N*D))];for(let i=0;i<3;i++)x[j][i]+=(h[i]-x[j][i])*.0035;}}
  const m=[0,1,2].map(i=>(Math.min(...x.map(v=>v[i]))+Math.max(...x.map(v=>v[i])))/2);return FOLD=x.map(v=>sub(v,m));}
// Middle line of one chromatid. u from top to bottom, sd −1 / +1; pack 0 = long and open, 1 = short and thick.
function axis(u,sd,pack){const d=u-CU,y=mix(345,292,pack)*d+mix(-14,-20,pack),x=mix(14,16,pack)+mix(205,150,pack)*(Math.sqrt(d*d+.006)-.077);return[sd*x,y];}
function looped(j,sd,pack,t){
  const k=Math.floor(j/PER),f=(j%PER+.5)/PER,u=(k+.5)/LOOPS,p0=k*2.4+(sd>0?1.1:0),ph=u>CU&&Math.cos(p0)*sd<.35?(sd>0?0:Math.PI)+.9*Math.sin(p0):p0,near=mix(.62,1,clamp(Math.abs(u-CU)/.16)),[ax,ay]=axis(u+(f-.5)/LOOPS,sd,pack);
  const long=88*(.75+.45*rnd(k+71))*near,r=long*Math.pow(Math.sin(Math.PI*f),.85),side=25*near*Math.sin(TAU*f),sway=3*Math.sin(t*.9+k*1.7+f*2),a=ph+sway*.02;
  const open=[ax+r*Math.cos(a)-side*Math.sin(a)*.5+sway,ay+side*.8,r*Math.sin(a)+side*Math.cos(a)];if(pack<=0)return open;
  // packed: the same bead takes a place inside a thick rod, near its own loop; the rod is thinner at the centromere and round at its ends
  const v=(j+.5)/N+.05*(rnd(j+600)-.5),end=clamp(Math.min(v,1-v)/.075),fat=28*mix(.62,1,clamp(Math.abs(v-CU)/.13))*Math.sqrt(1-(1-end)*(1-end)),th=rnd(j+400)*TAU,rr=fat*Math.pow(rnd(j+800),.4),[bx,by]=axis(clamp(v),sd,pack);
  return[mix(open[0],bx+rr*Math.cos(th),pack),mix(open[1],by+rr*.25*Math.sin(j),pack),mix(open[2],rr*Math.sin(th),pack)];}
function beads(p,t,zoom,line){
  const f=fold(),out=[],split=win(p,2,2.5),size=71*zoom*mix(1,1,0),copies=p>2?[-1,1]:[-1],pack=win(p,3.05,3.92),sc=mix(1,.64,split),base=71*.182;
  copies.forEach(sd=>{const row=[];for(let j=0;j<N;j++){const n=j-N/2,late=.16*Math.abs(n)/N*2,k=win(p,1.3+late,1.8+late),b=line[j],q=f[j],wob=k*(1-win(p,2.5,3))*3.2;
      let x=mix(b[0],q[0],k)*zoom*sc+wob*Math.sin(t*1.1+j*1.9),y=mix(b[1],q[1],k)*zoom*sc+wob*Math.cos(t*.9+j*2.7),z=q[2]*k*zoom*sc,r=size*sc;
      if(p>2){const front=win(p,2.04+.2*j/N,2.2+.2*j/N);x+=sd*(5.5*front+132*split);y+=sd*2*front;
        const g=win(p,2.5+.16*j/N,2.8+.16*j/N);if(g>0){const l=looped(j,sd,pack,t);x=mix(x,l[0],g);y=mix(y,l[1],g);z=mix(z,l[2],g);r=mix(r,mix(6,8,pack),g);}}
      row.push([CX+x,CY+y,z,r,j]);}
    out.push(row);});
  return out;}
let JOIN=null;
// Three places where the two loose copies touch: that is where rings are drawn.
function joins(){if(JOIN)return JOIN;const f=fold(),k=.182*.64,dx=2*(5.5+132)/k,o=[];
  for(let a=0;a<N;a++)for(let b=0;b<N;b++){const v=[f[b][0]+dx-f[a][0],f[b][1]-f[a][1]],m=Math.hypot(...v);if(m<340)o.push([a,b,m-f[a][2]*.4-f[b][2]*.4,f[a][1]]);}
  o.sort((x,y)=>x[2]-y[2]);JOIN=[];for(const v of o)if(JOIN.length<3&&JOIN.every(w=>Math.abs(w[3]-v[3])>220))JOIN.push(v);return JOIN;}
const TINTS=5,SHADES=5,ANGLES=6;
function bead(copy,tint,shade,angle){const key='b'+copy+tint+shade+angle;let v=made[key];if(!v){v=made[key]=plate(44,44);const g=v.getContext('2d'),dim=(1-shade/(SHADES-1))*.66,col=q=>blend(q,'#122420',dim),body=blend('#ef9a4b',copy?'#8f6cf2':'#ea5fa6',tint/(TINTS-1)),band=blend('#ff86c2',copy?'#b9a2ff':'#ff86c2',tint/(TINTS-1)),q=g.createRadialGradient(17,14,2,22,22,21);
    q.addColorStop(0,col(blend(body,'#ffffff',.55)));q.addColorStop(.4,col(body));q.addColorStop(1,col(blend(body,'#2a1020',.66)));g.fillStyle=q;g.beginPath();g.arc(22,22,20,0,TAU);g.fill();
    g.save();g.clip();g.translate(22,22);g.rotate(angle/ANGLES*Math.PI);for(const y of [-6,6])for(const [w,h] of [[7,'#2c1034'],[4.6,blend(band,'#ffffff',.2)]]){g.lineWidth=w;g.strokeStyle=col(h);g.beginPath();g.ellipse(0,y-3,22,8,0,.1,Math.PI-.1);g.stroke();}g.restore();}
  return v;}
function wholeThread(c,q){
  const {t}=q,p=q.w,items=[],tint=Math.round(mix(0,TINTS-1,win(p,2.4,2.5))),deep=p<2.6?150:mix(120,36,win(p,2.6,3.9)),linkA=1-win(p,3.2,3.6);
  q.beads.forEach((row,copy)=>row.forEach((b,j)=>{if(b[0]<0||b[0]>700||b[1]<0||b[1]>530)return;items.push([b[2],b,j<N-1?row[j+1]:null,copy]);}));
  if(q.clips)q.clips.forEach(v=>items.push([v[2],v,'clip']));items.sort((a,b)=>a[0]-b[0]);
  c.save();c.globalAlpha=q.far;c.lineCap='round';
  for(const [z,b,n,copy] of items){
    if(n==='clip'){c.globalAlpha=q.far*q.clipA;c.drawImage(ball('green','#3fd07c'),b[0]-b[3],b[1]-b[3],b[3]*2,b[3]*2);c.globalAlpha=q.far;continue;}
    if(n&&linkA>0){c.globalAlpha=q.far*linkA;c.strokeStyle=copy?'#a88cf0':'#e06aa5';c.lineWidth=Math.max(1.3,b[3]*.26);c.beginPath();c.moveTo(b[0],b[1]);c.lineTo(n[0],n[1]);c.stroke();c.globalAlpha=q.far;}
    const sh=Math.round(clamp(.5+z/(2*deep))*(SHADES-1)),r=b[3]*1.08;c.drawImage(bead(copy,tint,sh,Math.floor(rnd(b[4]+60)*ANGLES)),b[0]-r,b[1]-r,r*2,r*2);}
  const hold=win(p,2.44,2.5)*(1-win(p,2.55,2.72));if(hold>0)joins().forEach(j=>{const a=q.beads[0][j[0]],b=q.beads[1][j[1]],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;for(const f of [false,true])ring(c,x,y,19,11,f,hold,4);});
  c.restore();}

// ── p → picture ────────────────────────────────────────────────────────────
function pose(p,t){
  const q={p,t},z0=win(p,.04,.46),z1=win(p,1.03,1.62);q.zoom=Math.exp(mix(mix(Math.log(3.3),Math.log(.95),z0),Math.log(.182),z1));
  q.fy=mix(-R*Math.cos(TILT),0,win(p,.1,.7));q.near=1-win(q.zoom,.50,.38);q.near=q.zoom>.5?1:q.zoom<.38?0:win(q.zoom,.38,.5);q.far=q.zoom>.52?0:q.zoom<.46?1:1-win(q.zoom,.46,.52);
  // w: position in the story of the whole thread (2 loose, 2.5 loose and copied, 3 loops, 4 packed)
  const u=p-2;q.w=p<=2?p:p<2.5?2:p<=3?2.5:p<=4?2.5+(p-3)/2:p-1;q.scale=1;
  if(u>0&&u<1){q.u=u;q.copy=win(u,.055,.105)*(1-win(u,.895,.93));q.scale=u<.5?1+2.6*win(u,0,.1):1+2.6*(1-win(u,.885,.965));q.far=u<.5?1-win(u,.05,.095):win(u,.9,.945);
    if(u>=.7){const v=(u-.7)/.11;q.spools=spools(clamp(v));q.zoom=Math.exp(mix(Math.log(Z),Math.log(.8),win(u,.7,.785))-1.1*win(u,.885,.95));q.fy=mix(-R*Math.cos(TILT),0,win(v,.1,.7));q.rings=win(u,.765,.8);}}
  if(q.near>0)q.spools=spools(p);
  if(q.far>0){const m=spools(1),line=[];for(let j=0;j<N;j++){const n=j-N/2,b=m[n+5];line.push(b?b.c:[Math.sign(n)*176*(Math.min(14,Math.abs(n))+.15*Math.max(0,Math.abs(n)-14)),n%2?20:-16,0]);}q.beads=beads(q.w,t,p>2?.182:q.zoom,line);
    const g=win(q.w,2.62,2.95);if(g>0){const pack=win(q.w,3.05,3.92);q.clipA=g*(1-win(q.w,3.45,3.85));if(q.clipA>.01){q.clips=[];[-1,1].forEach(sd=>{for(let k=0;k<=LOOPS;k++){const [x,y]=axis(k===0?-.045:k===LOOPS?1.045:k/LOOPS,sd,pack);q.clips.push([CX+x,CY+y,k===0||k===LOOPS?60:26,mix(8,5,pack)]);}});}}}
  return q;}

// ── words ──────────────────────────────────────────────────────────────────
const TOP=26,LOW=467,LEFT=30,RIGHT=674;
function labels(c,q){
  const {p}=q,right={align:'right'},mid={align:'center'},L=(txt,x,y,anchor,a,b,o={})=>{const al=during(p,a,b,a>2.07&&a<3?.018:.06);if(al>0)K.label(c,txt,x,y,{anchor:typeof anchor==='function'?anchor():anchor,alpha:al,...o});};
  const DNA='#ff9fce',PRO='#ffb066',GRN='#6ee7a0',spot=v=>[CX+v[0]*q.zoom,CY+(v[1]-q.fy)*q.zoom];
  const edge=(row,fx,fy)=>row.reduce((m,v)=>v[0]*fx+v[1]*fy>m[0]*fx+m[1]*fy?v:m),rim=(row,fx,fy)=>{const v=edge(row,fx,fy),m=Math.hypot(fx,fy);return[v[0]+fx/m*(v[3]+2),v[1]+fy/m*(v[3]+2)];};
  L(P('DNA：兩股互相纏繞','Two twisted strands'),LEFT,TOP,[170,CY-H*q.zoom-6],-1,.1,{color:DNA});
  L(P('寬約 2 奈米','About 2 nm wide'),RIGHT,TOP,[590,CY-H*q.zoom-6],-1,.1,{...right,color:C.muted});
  L(P('橫桿把兩股連在一起','Rungs join the two strands'),CX,LOW,[CX,CY+H*q.zoom+6],-1,.1,{...mid,color:'#ffe08a'});
  L(P('蛋白質（組蛋白）靠過來','Proteins (histones) arrive'),CX,LOW,()=>{const b=q.spools[5];return spot([b.c[0],b.c[1]+b.come+50]);},.24,.5,{...mid,color:PRO});
  L(P('DNA 繞約 1.7 圈','DNA: about 1.7 turns'),LEFT,TOP,()=>{const v=spot(onSpool(q.spools[4],-.5));return[v[0],v[1]-13*q.zoom];},.84,1.1,{color:DNA});
  L(P('蛋白質（組蛋白）','Protein (histone)'),RIGHT,TOP,()=>{const b=q.spools[6];return spot(b.c);},.84,1.1,{...right,color:PRO});
  L(P('像珠子串在線上，寬約 10 奈米','Like beads on a string, 10 nm wide'),CX,LOW,null,.84,1.12,mid);
  L(P('不規則地摺疊','Irregular folding'),LEFT,TOP,()=>rim(q.beads[0],-.6,-.8),1.86,2.06,{color:DNA});
  L(P('聚成一團一團','Uneven clumps'),RIGHT,TOP,()=>rim(q.beads[0],.65,-.76),1.86,2.06,{...right,color:DNA});
  L(P('這就是細胞核裡鬆散的染色質','This is loose chromatin in the nucleus'),CX,LOW,null,1.86,2.06,mid);
  const u=q.u||0,xf=fork(u),onOld=(k,g)=>{const x=Math.max(-300,Math.min(300,xf-g)),v=strandAt(x,k,xf-x,q.t).old;return[v[0],v[1]+(k?1:-1)*9];},crest=(turn,y)=>[CX+(turn-PH-rock(q.t)-(turn?1:2)*TAU)*PITCH*Z/TAU,y],one={color:COPY[0]},two={color:COPY[1]},OLD='#ff9fce',YEL='#ffe45c';
  const first=P('第 1 份','Copy 1'),second=P('第 2 份','Copy 2');
  L(P('雙螺旋','Double helix'),LEFT,TOP,[150,CY-H*Z-8],2.09,2.165,{color:OLD});
  L(P('舊的一股：當模板','Old strand: template'),LEFT,TOP,()=>onOld(0,105),2.22,2.375,{color:OLD});
  L(P('舊的另一股：也當模板','Other old strand: template'),LEFT,LOW,()=>onOld(1,105),2.22,2.375,{color:OLD});
  L(P('像拉鍊一樣打開','Opens like a zip'),RIGHT,TOP,()=>[CX+Math.min(300,xf+22),CY-H*Z-6],2.21,2.39,right);
  L(P('新的一股','New strand'),LEFT,CY-19,()=>crest(Math.PI-2.55,CY-ROW+H*Z+8),2.41,2.58,{color:YEL});
  L(P('舊的一股','Old strand'),LEFT,TOP,()=>crest(0,CY-ROW-H*Z-8),2.41,2.58,{color:OLD});
  L(P('A 配 T，C 配 G','A pairs with T, C with G'),RIGHT,LOW,()=>onOld(1,330),2.41,2.58,right);
  const half=P('第 1 份：半舊半新','1: half old, half new'),half2=P('第 2 份：半舊半新','2: half old, half new');
  L(half,LEFT,TOP,[150,CY-ROW-H*Z-9],2.6,2.7,one);L(half2,LEFT,LOW,[150,CY+ROW+H*Z+9],2.6,2.7,two);L(P('兩份完全相同','The two copies are identical'),CX,CY-19,null,2.6,2.7,mid);
  if(u>.7){const b=q.spools&&q.spools[6];L(first,LEFT,TOP,[70,CY-ROW-68],2.79,2.885,one);L(second,LEFT,LOW,[70,CY+ROW+70],2.79,2.885,two);
    L(P('又繞回蛋白質','Wrapped again'),RIGHT,TOP,()=>[CX+b.c[0]*q.zoom,CY-ROW+(b.c[1]-q.fy)*q.zoom-8],2.79,2.885,{...right,color:PRO});L(P('環把兩份套在一起','Rings hold both copies'),RIGHT,LOW,()=>[CX+88*q.zoom+6,CY+ROW+46],2.79,2.885,{...right,color:RING});}
  if(q.beads&&q.beads[1]){
    L(first,LEFT,TOP,()=>rim(q.beads[0],-.4,-.9),2.97,3.08,one);L(second,RIGHT,TOP,()=>rim(q.beads[1],.4,-.9),2.97,3.08,{...right,...two});
    L(P('染色質變成兩份，仍連在一起','Two copies of chromatin, still joined'),CX,LOW,null,2.97,3.08,{...mid,color:C.orange});
    L(first,LEFT,TOP,()=>rim(q.beads[0],-1,-.45),3.84,4.1,one);L(second,RIGHT,TOP,()=>rim(q.beads[1],1,-.45),3.84,4.1,{...right,...two});
    L(P('拉成環圈','Loops'),LEFT,LOW,()=>rim(q.beads[0],-1,.3),3.84,4.1,{color:DNA});
    L(P('綠色：夾子','Green: clips'),RIGHT,LOW,()=>{const v=axis(1.045,1,0);return[CX+v[0]+5,CY+v[1]+7];},3.84,4.1,{...right,color:GRN});
    L(P('兩份相連','Joined here'),CX,LOW,()=>[CX,CY+axis(CU,1,0)[1]+34],3.86,4.1,mid);
    L(first,LEFT,TOP,()=>rim(q.beads[0],-.8,-.6),4.86,5.1,one);L(P('第 2 份，完全相同','Copy 2, identical'),RIGHT,TOP,()=>rim(q.beads[1],.8,-.6),4.86,5.1,{...right,...two});
    L(P('中節：相連處','Centromere'),CX,LOW,()=>[CX,CY+axis(CU,1,1)[1]+32],4.86,5.1,mid);
    L(P('一份不到 1 微米寬','Under 1 µm each'),LEFT,LOW,()=>rim(q.beads[0],-.8,.6),4.86,5.1,{color:C.muted});
    L(P('仍是 1 條染色體','1 chromosome'),RIGHT,LOW,()=>rim(q.beads[1],.8,.6),4.86,5.1,right);}}
const SAY=[
  [-1,.12,P('DNA 是很長、很細的分子，\n兩股互相纏繞，像扭轉的梯子。','DNA is a very long, very thin molecule.\nIts two strands wind around each other like a twisted ladder.')],
  [.12,1.02,P('DNA 繞在蛋白質（組蛋白）上，每一顆大約繞 1.7 圈，\n一顆接一顆，看起來像一串珠子。','DNA winds around proteins called histones, about 1.7 turns\non each one, so it looks like a string of beads.')],
  [1.02,2.02,P('這串珠子不規則地摺疊，聚成一團一團，叫做染色質。\n2017 年《Science》：人類細胞裡沒看到整齊大螺旋。','The beaded thread folds irregularly into clumps: chromatin.\nScience, 2017: no neat giant coil in human cells.')],
  [2.02,2.17,P('細胞分裂之前，要趁 DNA 還鬆散的時候先複製。\n放大其中一小段：蛋白質先讓開。','Before dividing, the cell copies its DNA while it is loose.\nZoom in on a short piece: the proteins move aside first.')],
  [2.17,2.4,P('雙螺旋像拉鍊一樣打開，分成兩股。\n原本的兩股都留著，各自當作模板。','The double helix opens like a zip into two strands.\nBoth old strands are kept, and each one is a template.')],
  [2.4,2.59,P('新的材料照著模板配對：A 配 T，C 配 G。\n每一股舊的旁邊，都接上一股新的（黃色）。','New building blocks pair up with each template.\nEvery old strand gets a new partner strand (yellow).')],
  [2.59,2.71,P('一條 DNA 變成兩條完全相同的 DNA，\n每一條都是一半舊、一半新。','One DNA molecule has become two identical ones.\nEach is half old and half new.')],
  [2.71,2.895,P('複製好的 DNA 馬上又繞回蛋白質，變回珠串。\n兩份沒有分開，被環套在一起。','The copied DNA wraps around proteins again at once.\nThe two copies do not separate: rings hold them together.')],
  [2.895,3.03,P('鏡頭拉遠：染色質變成相同的兩份，仍然很鬆散。\n用粉紅、紫色分辨兩份，接著才開始濃縮。','Zoom out: the chromatin is now two identical loose copies,\nshown in pink and purple. Only now does it condense.')],
  [3.03,4.03,P('兩份各自收攏：綠色蛋白質像夾子一樣，\n把每一份的細絲拉成許多環圈。兩份仍然相連。','Each copy is gathered separately: green proteins act\nlike clips and pull it into loops. The two stay joined.')],
  [4.03,4.8,P('環圈越收越緊，兩份各自變得又短又粗，\n但是在中節的地方一直連在一起。','The loops tighten, and each copy becomes short and thick.\nThe two copies stay joined at the centromere.')],
  [4.8,9,P('一條 X 形染色體＝複製出來的相同兩份連在一起。\n兩份還沒有分開，所以仍然算 1 條染色體。','One X-shaped chromosome = two identical copies, joined.\nThey have not separated, so it still counts as 1 chromosome.')]];
function side(c,q,show){
  const x=VIEW.col,w=VIEW.cw,m=x+w/2,mid={align:'center'};K.panel(c,x,16,w,568);
  K.text(c,P('DNA 怎麼變成染色體','DNA to chromosome'),m,45,{...mid,color:C.yellow});K.stageList(c,NAMES,show,57);
  const key=(y,draw,p)=>{draw(x+34,y-8);K.text(c,p,x+58,y);};
  const wave=pals=>(X,Y)=>pals.forEach((pal,k)=>{const pts=[];for(let i=0;i<=16;i++)pts.push([X-15+i*1.9,Y+(pals.length>1?6:4)*Math.sin(i*.6+k*Math.PI)]);K.stroke(c,pts,pal[9],pals.length>1?3:4.5);}),dot=(name,col)=>(X,Y)=>c.drawImage(ball(name,col),X-10,Y-10,20,20),row=k=>(X,Y)=>[-9,0,9].forEach(d=>c.drawImage(bead(k,TINTS-1,SHADES-1,1),X+d-8,Y-8,16,16));
  const PROT=[dot('h1','#f2a65a'),P('蛋白質（組蛋白）','Protein (histone)')],TWOROWS=[[row(0),P('第 1 份','Copy 1')],[row(1),P('第 2 份','Copy 2')]];
  (q.p<2.1?[[wave([ONE,TWO]),P('DNA','DNA')],PROT]:q.p<2.895?[[wave([ONE]),P('舊的一股','Old strand')],[wave([NEW]),P('新的一股','New strand')],PROT]:q.p<3.05?[...TWOROWS,[(X,Y)=>{ring(c,X,Y,13,8,false,1,4);ring(c,X,Y,13,8,true,1,4);},P('套住兩份的環','Holding ring')]]:[...TWOROWS,[dot('green','#3fd07c'),P('收攏細絲的蛋白質','Clip protein')]]).forEach(([d,p],i)=>key(284+i*30,d,p));
  K.stroke(c,[[x+18,360],[x+w-18,360]],C.edge,2);K.text(c,P('真正的寬度','Real width'),m,388,{...mid,color:C.muted});
  [[P('DNA：約 2 奈米','DNA: about 2 nm'),q.p<.6||(q.p>=2.1&&q.p<2.71)],[P('珠串：約 10 奈米','Bead string: 10 nm'),(q.p>=.6&&q.p<2.1)||(q.p>=2.71&&q.p<3.05)],[P('染色體一份：','One copy of the'),q.p>=3.05],[P('不到 1 微米','chromosome: < 1 µm'),q.p>=3.05]].forEach(([p,on],i)=>K.text(c,p,m,417+i*29,{...mid,color:on?C.yellow:C.white}));
  K.text(c,P('1 微米＝1000 奈米','1 µm = 1000 nm'),m,533,{...mid,color:C.muted});K.text(c,P('各步驟的比例不同','Steps not to scale'),m,568,{...mid,color:'#ffb066'});}
function draw(c,s,t){
  const k=K.clock(s,t,TIME),q=pose(k.p,t);s.shown=k.show;s.p=k.p;
  K.stage(c,{film:false,t,pan:0,scene:g=>{if(q.far>0){g.save();g.translate(CX,CY);g.scale(q.scale,q.scale);g.translate(-CX,-CY);wholeThread(g,q);g.restore();}
    if(q.copy>0){g.save();g.globalAlpha=q.copy;q.near=q.copy;if(q.u<.7){const z=mix(.45,1,win(q.u,.05,.12));g.translate(CX,CY);g.scale(z,z);g.translate(-CX,-CY);copying(g,q.u,t);}else rewrapped(g,q);g.restore();q.near=0;}
    if(q.near>0){g.save();g.globalAlpha=q.near;closeUp(g,q);g.restore();}},marks:()=>{if(!k.rush)labels(c,q);}});
  if(k.rush)K.rushNote(c,k.rush);else K.lines(c,SAY.find(v=>q.p>=v[0]&&q.p<v[1])[2],CX,557);
  side(c,q,k.show);}
function act(s,key,v){if(key==='stage'){s.fromP=s.p??0;s.stage=v;s.start=s.elapsed;}else s[key]=v;s.running=true;}
setTimeout(joins,400);   // work the crumpled shape out early, so the animation never waits for it
window.CellDivisionCoil={draw,act,names:NAMES,pose};
})();
