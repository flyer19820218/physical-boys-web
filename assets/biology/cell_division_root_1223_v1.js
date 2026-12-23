/* Growing root tip (tab 1 “變大，還是變多？”) · 2026-12-23. Needs cell_division_kit_1223_v1.js.
 * draw(c,s,t) is a pure function of time and s.region; it runs on without a restart.
 * How it moves: the picture follows the tip. Every cross wall is a point of tissue that drifts away from the tip along one path S(age):
 * slowly in the growing point, faster through the elongation region, then at the speed of the soil, that is, no longer moving in the ground.
 * New walls are born in the middle of a mother cell, so cells near the tip stay small while they keep multiplying.
 */
(()=>{'use strict';
const K=window.CellDivisionKit,{P,C,TAU,clamp,mix,win,rnd,rgba,blend}=K;
const BOOK='assets/biology/ch7_reproduction_1009_v1/',AI='assets/biology/cell_division_ai_1019/';
const BOX=[328,16,616,568],FLOOR=514,CX=580,Y0=440,R=92;                 // scene panel, explanation strip, root axis, height of the youngest cells, half width
const STEP=2.7,KAP=.12,SM=125,V=78,LONG_END=268;                          // seconds per unit of age; growth rate and length of the growing point; drift of finished cells per unit
const PALE='#e6e8bf',WALL='#7d8f55',TRACK='#ffb84d',NUC='#7e62c4',WATER='#a9dbe8';
const smooth=u=>{u=clamp(u);return u*u*(3-2*u);};

// ── where tissue is, from its age ──────────────────────────────────────────
const TAB=(()=>{const a=[SM];for(let i=0;i<1200;i++){const s=a[i],v=mix(KAP*s,V,smooth((s-SM*.92)/150));a.push(s+v*.02);}return a;})();
const place=age=>{if(age<=0)return SM*Math.exp(KAP*age);const i=age/.02,j=Math.floor(i);return j>=1199?TAB[1199]+(age-24)*V:mix(TAB[j],TAB[j+1],i-j);};
const FILES=[-1,1].flatMap(h=>[[0,.13],[.13,.27],[.27,.5],[.5,.75],[.75,1]].map(([a,b],i)=>({l:h<0?-b:a,r:h<0?-a:b,ring:i,h})));   // central strands → skin
const OPEN=8,SHOWN=3;                                                       // files used for the magnifier and for the followed cell
const val=n=>{let v=0;if(n===0)return 6;while(n%2===0&&v<6){n/=2;v++;}return v;};
const bornAt=(f,n)=>{const v=val(n+f*5);return v>=5?-99:Math.log(.8*(f===OPEN&&v===0?1:.9+.2*rnd(n*7.3+f))/Math.pow(2,v))/KAP;};
const phase=f=>f===OPEN?0:rnd(f+.5)*.9;
function wallsOf(f,T){const o=[],b=T+phase(f);for(let n=Math.floor(b)-9;n<b+38;n++){const age=b-n,born=bornAt(f,n);if(age>born)o.push({n,age,s:place(age)});}return o;}   // from old (high) to young
const halfWidth=s=>R*Math.pow(1-Math.pow(1-clamp((s+5)/118),2.3),.5);
const at=(u,s)=>[CX+u*halfWidth(s),Y0-s-24*u*u*Math.exp(-s/85)];

// ── soil ───────────────────────────────────────────────────────────────────
let soil=null;const DEPTH=V*10;
function soilTile(){if(soil)return soil;soil=document.createElement('canvas');soil.width=BOX[2];soil.height=DEPTH;const g=soil.getContext('2d');g.fillStyle='#33261c';g.fillRect(0,0,BOX[2],DEPTH);
  const each=(n,k,fn)=>{for(let i=0;i<n;i++){const x=rnd(i+k)*BOX[2],y=rnd(i+k+.37)*DEPTH;for(const d of [-DEPTH,0,DEPTH])fn(x,y+d,i+k);}};
  each(90,1000,(x,y,i)=>{const r=30+60*rnd(i+.7),q=g.createRadialGradient(x,y,0,x,y,r),a=rnd(i+.2)>.5?'rgba(92,68,46,':'rgba(24,17,13,';q.addColorStop(0,a+'.35)');q.addColorStop(1,a+'0)');g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);});
  each(1700,3000,(x,y,i)=>{g.fillStyle=['#4b3827','#5b4430','#271c14','#6a5038'][i%4];g.globalAlpha=.55;g.beginPath();g.ellipse(x,y,1+2.6*rnd(i+.1),1+1.7*rnd(i+.4),rnd(i)*3,0,TAU);g.fill();});g.globalAlpha=1;
  each(46,6000,(x,y,i)=>{const r=6+13*Math.pow(rnd(i+.3),2),turn=rnd(i)*3,path=k=>{g.beginPath();for(let j=0;j<=9;j++){const a=j%9/9*TAU,q=r*k*(.82+.3*rnd(i+j%9*.11));g.lineTo(q*Math.cos(a)*1.25,q*Math.sin(a)*.85);}g.closePath();};
    g.save();g.translate(x,y);g.rotate(turn);g.lineJoin='round';path(1.16);g.fillStyle='rgba(16,11,8,.6)';g.fill();path(1);const q=g.createLinearGradient(-r,-r,r,r);q.addColorStop(0,['#8d7b66','#7d7468','#86694c'][i%3]);q.addColorStop(1,'#40342a');g.fillStyle=q;g.fill();g.restore();});
  return soil;}

// ── cells ──────────────────────────────────────────────────────────────────
let nucleus=null;
function nucleusSprite(){if(!nucleus){nucleus=document.createElement('canvas');nucleus.width=nucleus.height=48;const g=nucleus.getContext('2d'),q=g.createRadialGradient(18,16,2,24,24,22);q.addColorStop(0,'#c3aef0');q.addColorStop(.5,NUC);q.addColorStop(1,'#4c3690');g.fillStyle=q;g.beginPath();g.arc(24,24,22,0,TAU);g.fill();g.fillStyle='#3d2a7c';g.beginPath();g.arc(28,27,6,0,TAU);g.fill();}return nucleus;}
function rounded(c,p,r){c.beginPath();const n=p.length,to=(a,b)=>{const m=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=Math.min(r,m*.48)/m;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};
  for(let i=0;i<n;i++){const q=to(p[i],p[(i+n-1)%n]),o=to(p[i],p[(i+1)%n]);c.lineTo(q[0],q[1]);c.quadraticCurveTo(p[i][0],p[i][1],o[0],o[1]);}c.closePath();}
/* One cell of file F between heights lo and hi. mid: the coming division {s: height of the new wall, d: 0…1}. */
function cell(c,F,f,lo,hi,id,mid,hot){
  const len=hi-lo,g=.9,inner=(m,n)=>{const w0=halfWidth(lo),w1=halfWidth(hi),bl=at(F.l,lo+n),br=at(F.r,lo+n),tr=at(F.r,hi-n),tl=at(F.l,hi-n);const bulge=Math.min(2.4,len*.05)*(rnd(id+f)-.35),ml=at(F.l,(lo+hi)/2),mr=at(F.r,(lo+hi)/2);
      return[[bl[0]+m,bl[1]],[br[0]-m,br[1]],[mr[0]-m+bulge,mr[1]],[tr[0]-m,tr[1]],[tl[0]+m,tl[1]],[ml[0]+m+bulge,ml[1]]];};
  const wide=(F.r-F.l)*halfWidth((lo+hi)/2),rad=Math.min(6,wide*.3,len*.32),tone=.05*(rnd(id*3+f)-.5),base=F.ring<2?'#d3dba6':F.ring===4?'#eadfb0':PALE,fill=hot>0?blend(base,TRACK,.62*hot):base;
  rounded(c,inner(g,g),rad);c.fillStyle=blend(fill,tone>0?'#ffffff':'#8f9c62',Math.abs(tone)*3);c.fill();
  if(wide>9&&len>9){rounded(c,inner(g+2.2,g+2.2),rad*.8);c.fillStyle=blend(fill,'#ffffff',.28);c.fill();}
  if(hot>0){rounded(c,inner(g,g),rad);c.strokeStyle=rgba('#ff8a1f',hot);c.lineWidth=2.6;c.stroke();}
  // growing vacuole pushes the nucleus to the side wall
  const e=smooth((len-27)/34),where=(u,v)=>at(mix(F.l,F.r,u),mix(lo,hi,v)),pv=mix(.5,.32+.36*rnd(id*5+f),e),nr=Math.min(6.4,wide*.33,len*.33),pad=Math.min(.5,(nr*.82+4.6)/wide),pu=mix(.5,rnd(id+f*9)>.5?1-pad:pad,e);
  if(e>.02&&F.ring>0){const m=mix(wide*.42,3.6,e),n=mix(len*.38,4.5,e);rounded(c,inner(m,n),Math.min(6,wide*.25));c.fillStyle=WATER;c.save();c.globalAlpha*=.85*clamp(e*2);c.fill();c.restore();
    const q=where(pu,pv);c.beginPath();c.ellipse(q[0],q[1],nr+2.6,nr+4,0,0,TAU);c.fillStyle=fill;c.fill();}
  const d=mid?mid.d:0;
  if(d<=0){const q=where(pu,pv);c.drawImage(nucleusSprite(),q[0]-nr*mix(1,.82,e),q[1]-nr*mix(1,1.12,e),nr*2*mix(1,.82,e),nr*2*mix(1,1.12,e));return;}
  // dividing: nucleus → chromosomes → single row → two groups → two nuclei, and a new wall grows from the middle outward
  const ps=mid.s,up=(ps+hi)/2,dn=(lo+ps)/2,cu=(F.l+F.r)/2,M=at(cu,ps),A=at(cu,up),B=at(cu,dn),gone=smooth(d/.16),back=smooth((d-.8)/.18),line=smooth((d-.18)/.18),part=smooth((d-.46)/.22),w=wide*.5;
  c.save();if(gone<1){c.save();c.globalAlpha*=1-gone;const q=where(.5,.5);c.drawImage(nucleusSprite(),q[0]-nr,q[1]-nr,nr*2,nr*2);c.restore();}
  c.globalAlpha*=gone*(1-back);c.lineCap='round';c.lineJoin='round';
  const o=where(.5,.5),lw=Math.max(1.5,wide*.085);
  if(line>0&&part<1.01){c.save();c.globalAlpha*=.6*line*(1-smooth((d-.66)/.12));c.strokeStyle='#8a7d3c';c.lineWidth=.7;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(M[0]+i*1,A[1]-2);c.quadraticCurveTo(M[0]+i*w*.36,M[1],M[0]+i*1,B[1]+2);c.stroke();}c.restore();}
  for(let i=0;i<6;i++)for(const h of [-1,1]){const x0=(rnd(i+id)-.5)*w*.9,y0=(rnd(i+3.3+id)-.5)*nr*1.3,x=mix(x0,(i-2.5)/2.5*w*.5*mix(1,.72,part),line),y=mix(o[1]+y0,mix(M[1],h<0?A[1]:B[1],part),line),a=mix(rnd(i*2.7+id)*3,0,line),l=wide*.12,v=l*.9*part*h;
    c.strokeStyle='#4a2f9e';c.lineWidth=lw;c.beginPath();c.moveTo(M[0]+x-l*Math.cos(a),y-l*Math.sin(a)-v);c.lineTo(M[0]+x,y);c.lineTo(M[0]+x+l*Math.cos(a),y+l*Math.sin(a)-v);c.stroke();}
  c.restore();
  if(back>0)for(const q of [A,B]){const k=nr*.92*back;c.drawImage(nucleusSprite(),q[0]-k,q[1]-k,k*2,k*2);}
  const wallK=smooth((d-.66)/.34);if(wallK>0){const l=at(mix(cu,F.l,wallK),ps),r=at(mix(cu,F.r,wallK),ps);c.strokeStyle=WALL;c.lineWidth=1.8;c.lineCap='round';c.beginPath();c.moveTo(...l);c.quadraticCurveTo(M[0],M[1]+(l[1]-M[1])*-.0,...r);c.stroke();}}
const SPLIT=1.35;                                                           // how long a division takes, in units of age
function cellsOf(f,T){const w=wallsOf(f,T),b=T+phase(f),o=[];
  for(let i=0;i<w.length;i++){const hi=w[i],lo=w[i+1]||{n:hi.n+40,s:0};if(lo.s>470)continue;let next=null;for(let n=hi.n+1;n<Math.min(lo.n,b+38);n++){const wait=bornAt(f,n)-(b-n);if(!next||wait<next.wait)next={wait,n};}
    o.push({lo:lo.s,hi:hi.s,id:hi.n,from:hi.n,to:lo.n,mid:next&&next.wait<SPLIT?{s:place(b-next.n),d:1-next.wait/SPLIT}:null});}
  return o;}
// The followed cell: one piece of tissue, marked from the growing point until it is fully grown. A new one is chosen every 16 units.
function followed(T){const b=T+phase(SHOWN);for(let k=Math.floor((b-12)/16);k<=Math.ceil((b+14)/16);k++){const m=k*16+.5,s=place(b-m);if(s>38&&s<440)return{m,s,a:smooth((s-38)/10)*(1-smooth((s-395)/40))};}return null;}
function outline(c,grow=0){c.beginPath();const o=[];for(let s=470;s>=0;s-=10)o.push(at(-1,s));for(let u=-.9;u<1;u+=.1)o.push(at(u,0));for(let s=0;s<=470;s+=10)o.push(at(1,s));o.forEach((q,i)=>c.lineTo(q[0]+(q[0]<CX?-grow:grow),q[1]));c.closePath();}
function hairs(c,cells,F,f,T){ // a hair is part of one skin cell: its inside opens into that cell
  cells.forEach(v=>{const s=(v.lo+v.hi)/2;if(rnd(v.id*1.7+f)<.12)return;const g=smooth((s-LONG_END+6)/62);if(g<=0)return;const L=(F.h<0?44:62)*(.75+.4*rnd(v.id+f*3))*g,b=at(F.h,v.lo+(v.hi-v.lo)*.42),bend=(rnd(v.id*4+f)-.5)*26,h=F.h,
      pts=[];for(let i=0;i<=14;i++){const u=i/14;pts.push([b[0]+h*(-5+(L+5)*u),b[1]+bend*u*u+1.6*Math.sin(u*7+v.id)*u]);}
    c.save();c.lineCap='round';c.lineJoin='round';const run=(from,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.slice(from).forEach(q=>c.lineTo(q[0],q[1]));c.stroke();};
    run(1,10,'rgba(18,12,8,.45)');run(1,7.6,WALL);
    c.fillStyle='#f3ebc6';c.strokeStyle=WALL;c.lineWidth=1.4;c.beginPath();c.moveTo(b[0]-h*1.5,b[1]-9);c.quadraticCurveTo(b[0]+h*1.5,b[1]-3,b[0]+h*9*g,b[1]-2.4);c.lineTo(b[0]+h*9*g,b[1]+2.4);c.quadraticCurveTo(b[0]+h*1.5,b[1]+3,b[0]-h*1.5,b[1]+9);c.stroke();c.fill();
    run(0,4.8,'#f3ebc6');c.restore();});}
function cap(c,T){
  const base=[];for(let s=78;s>0;s-=6)base.push([...at(-1,s),0]);for(let u=-1;u<=1.001;u+=.1)base.push([...at(u,0),0]);for(let s=6;s<=78;s+=6)base.push([...at(1,s),0]);
  // from the surface of the root (k = 0) to a smooth bullet-shaped outside (k = 1)
  const N=base.length,W=at(1,78)[0]-CX+3,top=at(1,78)[1],out=base.map((q,i)=>{const a=(i/(N-1)-.5)*Math.PI,x=Math.sin(a);return[CX+W*Math.sign(x)*Math.pow(Math.abs(x),.9),top+(Y0+42-top)*Math.pow(Math.max(0,Math.cos(a)),.86)];}),
    off=k=>base.map((q,i)=>[mix(q[0],out[i][0],k),mix(q[1],out[i][1],k)]),LAY=5,ph=T*.42,fr=ph-Math.floor(ph),lay=[];
  for(let j=LAY-1;j>=0;j--)lay.push({k:(j+fr)/LAY+.0,id:j-Math.floor(ph)});
  c.save();c.lineJoin='round';const curves=lay.map(l=>off(Math.min(1,l.k+.2*(l.k>.8?1:1))));
  curves.forEach((p,i)=>{const l=lay[i],a=i===0?1-fr:1;c.save();c.globalAlpha*=a;c.beginPath();p.forEach(q=>c.lineTo(q[0],q[1]));for(let j=N-1;j>=0;j--)c.lineTo(base[j][0],base[j][1]);c.closePath();c.fillStyle=blend('#f0cf8c','#a8743a',clamp(l.k));c.fill();c.strokeStyle='#8a5f2e';c.lineWidth=1.6;c.stroke();c.restore();});
  const prev=curves.concat([off(0)]);lay.forEach((l,i)=>{const p=prev[i],q=prev[i+1],a=(i===0?1-fr:1)*clamp((l.k+.2)*4);c.save();c.globalAlpha*=a;const n=9+((l.id%2+2)%2);for(let j=0;j<=n;j++){const x=(j+.25*(rnd(l.id*3+j)-.5))/n*(N-1),m=Math.floor(clamp(x/(N-1))*(N-2)),f=clamp(x-m),A=[mix(p[m][0],p[m+1][0],f),mix(p[m][1],p[m+1][1],f)],B=[mix(q[m][0],q[m+1][0],f),mix(q[m][1],q[m+1][1],f)];
      c.strokeStyle='#8a5f2e';c.lineWidth=1.4;c.beginPath();c.moveTo(...A);c.lineTo(...B);c.stroke();
      if(j<n&&Math.hypot(A[0]-B[0],A[1]-B[1])>5){const m2=Math.min(N-1,Math.round((j+.5)/n*(N-1))),X=(p[m2][0]+q[m2][0])/2,Y=(p[m2][1]+q[m2][1])/2;c.fillStyle='#6b4a9a';c.beginPath();c.arc(X,Y-.6,1.9,0,TAU);c.fill();if(Math.abs(X-CX)<30){c.fillStyle='#fff3cf';for(const e of [-3,0,3]){c.beginPath();c.arc(X+e,Y+2.6,1.3,0,TAU);c.fill();}}}}c.restore();});
  c.restore();}
function shed(c,T){for(let i=Math.floor(T/1.6)-4;i<=Math.floor(T/1.6);i++){const a=T-i*1.6,h=i%2?1:-1,y=Y0+22-V*a*.98,s=Y0-y,x=CX+h*(halfWidth(Math.max(0,s))+7+7*rnd(i+.4)),al=clamp(a*3)*(1-smooth((a-1)/2.6));if(al<=0||y<200)continue;c.save();c.globalAlpha*=al;c.translate(x,y);c.rotate(rnd(i)*3);c.beginPath();c.ellipse(0,0,7,4.4,0,0,TAU);c.fillStyle='#c08c4c';c.fill();c.strokeStyle='#7a5328';c.lineWidth=1.3;c.stroke();c.restore();}}
function root(c,T,only=null){
  const all=FILES.map((F,f)=>only&&!only.includes(f)?null:cellsOf(f,T)),mark=followed(T);
  if(!only){c.save();outline(c,3);c.strokeStyle='rgba(14,9,6,.55)';c.lineWidth=12;c.lineJoin='round';c.stroke();c.restore();}
  cap(c,T);outline(c,1.2);c.fillStyle=WALL;c.fill();
  all.forEach((cells,f)=>{if(cells)cells.forEach(v=>cell(c,FILES[f],f,v.lo,v.hi,v.id,v.mid,mark&&f===SHOWN&&mark.m>v.from&&mark.m<v.to?mark.a:0));});
  if(only)return;
  c.save();outline(c,1.2);c.clip();const g=c.createLinearGradient(CX-R,0,CX+R,0);g.addColorStop(0,'rgba(52,40,20,.5)');g.addColorStop(.2,'rgba(52,40,20,.12)');g.addColorStop(.42,'rgba(255,255,240,.12)');g.addColorStop(.75,'rgba(52,40,20,.08)');g.addColorStop(1,'rgba(40,30,18,.55)');c.fillStyle=g;c.fillRect(CX-R-4,0,2*R+8,Y0+4);c.restore();
  [4,9].forEach(f=>hairs(c,all[f],FILES[f],f,T));}

// ── words, zones, insets ───────────────────────────────────────────────────
const sy=s=>Y0-s,ZONES=[
  {a:LONG_END,b:412,p:P('成熟部位','Mature part'),q:P('長出根毛吸水','Has root hairs'),col:C.green},
  {a:SM,b:LONG_END,p:P('延長部位','Elongation'),q:P('細胞變長、變大','Cells lengthen'),col:C.cyan,region:1},
  {a:4,b:SM,p:P('生長點','Growth zone'),q:P('細胞分裂變多','Cells divide'),col:C.yellow,region:0},
  {a:-44,b:4,p:P('根冠','Root cap'),q:P('保護根尖','Protects tip'),col:'#e6b36c'}];
function zones(c,region){
  ZONES.forEach((z,i)=>{const on=z.region===region,x=762,y0=sy(z.b)+3,y1=sy(z.a)-3,m=(y0+y1)/2,top=i===3?y0-7:i===1?y0+8:m-34;
    c.save();c.globalAlpha*=on?1:.8;K.stroke(c,[[x-6,y0],[x,y0],[x,y1],[x-6,y1]],z.col,on?5:3);c.restore();
    const w=K.measure(c,z.p)+22,yy=i===3?FLOOR-66:top;K.D.round(c,x+9,yy,w,34,17,on?z.col:'rgba(11,26,21,.9)',on?C.white:rgba(z.col,.9));K.text(c,z.p,x+9+w/2,yy+25,{align:'center',color:on?C.deep:z.col});
    K.text(c,z.q,x+11,yy+(i===3?55:60),{color:C.white});if(z.region!==undefined)K.D.hit(x+9,yy,w,34,'region',z.region);});
  // colour key, inside the tallest zone
  const y=sy(LONG_END)+100;c.drawImage(nucleusSprite(),774,y-17,18,18);K.text(c,P('細胞核','Nucleus'),800,y,{});c.fillStyle=WATER;c.beginPath();c.roundRect(774,y+15,18,18,5);c.fill();K.text(c,P('液泡（存水）','Vacuole'),800,y+32,{});}
function farView(c,t){ // seen from far away the ground stands still and the root gets longer
  const x=338,y=54,w=66,h=128,u=(t/36)%1,a=clamp(u*14)*clamp((1-u)*14),tip=y+42+70*u;c.save();c.beginPath();c.roundRect(x,y,w,h,8);c.fillStyle='#17332a';c.fill();c.save();c.clip();c.fillStyle='#4a3726';c.fillRect(x,y+30,w,h);c.fillStyle='#6b5038';for(let i=0;i<34;i++){c.beginPath();c.arc(x+rnd(i)*w,y+34+rnd(i+.5)*(h-34),1.4,0,TAU);c.fill();}
  c.globalAlpha*=a;c.lineCap='round';c.strokeStyle='#efe9cc';c.lineWidth=6;c.beginPath();c.moveTo(x+w/2,y+30);c.lineTo(x+w/2,tip);c.stroke();c.fillStyle='#e6b36c';c.beginPath();c.arc(x+w/2,tip+1.5,3.4,0,TAU);c.fill();c.globalAlpha=1;c.fillStyle='#b86a34';c.beginPath();c.ellipse(x+w/2,y+22,15,12,0,0,TAU);c.fill();c.strokeStyle='#5da04c';c.lineWidth=3;for(const d of [-6,0,6]){c.beginPath();c.moveTo(x+w/2+d*.3,y+12);c.lineTo(x+w/2+d*1.4,y+1);c.stroke();}
  c.globalAlpha=a;c.strokeStyle=C.yellow;c.lineWidth=2.5;c.strokeRect(x+w/2-14,tip-18,28,27);c.restore();c.strokeStyle=C.edge;c.lineWidth=2;c.stroke();c.restore();
  K.text(c,P('遠看','Far view'),x,44,{color:C.yellow});}
/* The round window enlarges real cells of the drawing: one dividing cell, or one cell on its way through the elongation region. */
function closeUp(c,T,region){
  const X=402,Y=424,Q=58,b=T+phase(OPEN),F=FILES[OPEN];let a,s,k,say,lo,hi;
  if(region===0){ // walls of the youngest rank are born every 2 units in this file
    let n=Math.floor(b-bornRef);if((n+OPEN*5)%2===0)n++;let best=null;for(let m=n-4;m<n+6;m++){if(val(m+OPEN*5)!==0)continue;const w=bornAt(OPEN,m)-(b-m);if(w<=SPLIT&&w>SPLIT-2)best={m,w};}
    if(!best)return;const d=1-best.w/SPLIT;s=place(b-best.m);k=2.9;a=clamp((SPLIT-best.w)*9)*clamp((best.w-SPLIT+2)*9);say=d<.18?P('準備分裂','Get ready'):d<.46?P('排在中央','Lining up'):d<.68?P('分向兩端','Pull apart'):d<1?P('長出新細胞壁','New wall'):P('變成兩個','Two cells');
  }else{const n=Math.floor(b/4.6),age=b-n*4.6;a=clamp(age*5)*clamp((4.6-age)*5);const w0=place(age-.3),w1=place(age+.7);s=(w0+w1)/2;k=1.28;say=P('細胞正在拉長','Lengthening');}
  const u=(F.l+F.r)/2,from=at(u,s);c.save();c.globalAlpha*=a;
  K.magnifier(c,from,region===0?15:24,[X,Y],Q,1,g=>{g.fillStyle='#33261c';g.fillRect(-Q,-Q,2*Q,2*Q);g.save();g.scale(k,k);g.translate(-from[0],-from[1]);root(g,T,[7,8,9]);g.restore();},{color:region===0?C.yellow:C.cyan,glass:['#33261c','#33261c']});c.restore();
  const w=K.measure(c,say);K.D.round(c,X-w/2-9>334?X-w/2-9:334,327,w+18,32,16,'rgba(11,26,21,.92)');K.text(c,say,X-w/2-9>334?X-w/2:343,351,{color:region===0?C.yellow:C.cyan});}
const bornRef=Math.log(.8)/KAP;
const SAY=[
  P('生長點的細胞小、排得密，一直分裂：細胞數量變多。\n泥土沒有動，是根尖往下鑽，畫面跟著根尖走。','Small, packed cells keep dividing, so there are more.\nThe soil stays still. The tip digs down; we follow it.'),
  P('離開生長點，液泡吸水變大，細胞拉長，把根尖往下推。\n長好的細胞不再移動，留在原來的泥土旁邊。','Past the growth zone, vacuoles fill, cells lengthen and\npush the tip down. Finished cells stay put in the soil.')];
function scene(c,s,t){
  const T=t/STEP+20,[x,y,w,h]=BOX;K.panel(c,x,y,w,h);c.save();c.beginPath();c.roundRect(x+1,y+1,w-2,FLOOR-y-1,[15,15,0,0]);c.clip();
  const o=K.TAU&&((V*T)%DEPTH);c.drawImage(soilTile(),x,y-o);c.drawImage(soilTile(),x,y-o+DEPTH);
  const g=c.createLinearGradient(740,0,790,0);g.addColorStop(0,'rgba(15,30,24,0)');g.addColorStop(1,'rgba(15,30,24,.9)');c.fillStyle=g;c.fillRect(740,y,210,h);
  const z=ZONES[s.region===0?2:1],band=c.createLinearGradient(CX-160,0,CX+165,0);band.addColorStop(0,rgba(z.col,0));band.addColorStop(.3,rgba(z.col,.24));band.addColorStop(.7,rgba(z.col,.24));band.addColorStop(1,rgba(z.col,0));c.fillStyle=band;c.fillRect(CX-160,sy(z.b),325,z.b-z.a);
  shed(c,T);root(c,T);closeUp(c,T,s.region);
  const m=followed(T);if(m&&m.a>0){const p=P('追蹤細胞','Tracked'),F=FILES[SHOWN],q=at(F.l+.02,m.s),yy=Math.max(206,Math.min(276,q[1]-19)),w=K.measure(c,p)+26,al=m.a*smooth((m.s-118)/10)*(1-smooth((m.s-246)/18));K.label(c,p,336,yy,{color:TRACK,alpha:al,area:[334,600]});
    if(al>0){c.save();c.globalAlpha*=al;K.stroke(c,[[336+w,yy+19],[q[0]-3,q[1]]],C.ink,5);K.stroke(c,[[336+w,yy+19],[q[0]-3,q[1]]],TRACK,2.5);c.restore();}}
  farView(c,t);zones(c,s.region);
  const dy=4*Math.sin(t*2.2);K.arrow(c,[652,452+dy],[652,496+dy],C.white,5);K.text(c,P('往下長','Down'),668,484);
  K.label(c,P('簡化示意圖','Simplified'),936,22,{align:'right',color:C.muted,area:[760,938]});
  c.restore();K.stroke(c,[[x+16,FLOOR],[x+w-16,FLOOR]],C.edge,2);K.lines(c,SAY[s.region],x+w/2,557);}

// ── left column: where the root tip comes from, and the real photograph ────
const PICS={},pic=f=>{let m=PICS[f];if(!m){m=PICS[f]=new Image();m.onload=()=>window.LivingBook.draw();m.src=f;}return m.complete&&m.naturalWidth?m:null;};
function fit(c,m,x,y,w,h){const k=Math.min(w/m.naturalWidth,h/m.naturalHeight),X=x+(w-m.naturalWidth*k)/2,Y=y+(h-m.naturalHeight*k)/2;c.drawImage(m,X,Y,m.naturalWidth*k,m.naturalHeight*k);return r=>[X+r[0]*k,Y+r[1]*k,r[2]*k,r[3]*k];}
function dash(c,pts,close,a=1){c.save();c.globalAlpha*=a;c.setLineDash([7,5]);c.strokeStyle=C.yellow;c.lineWidth=2.5;c.beginPath();pts.forEach(q=>c.lineTo(q[0],q[1]));if(close)c.closePath();c.stroke();c.restore();}
const frame=r=>[[r[0],r[1]],[r[0]+r[2],r[1]],[r[0]+r[2],r[1]+r[3]],[r[0],r[1]+r[3]]];
function evidence(c,s,t){
  K.panel(c,16,16,300,568);const z=win(Math.max(0,t-(s.start||0))/.9,0,1),on=pic(AI+'onion_water.png'),tips=pic(AI+'root_tips.png'),photo=pic(BOOK+(s.region===0?'Im5.png':'Im4.png')),MR=[38,216,256,256];
  K.text(c,P('洋蔥長出根','Onion roots'),28,44,{color:C.muted});K.text(c,P('根的尖端','Root tips'),206,44,{color:C.muted});
  let a=null,b=null;if(on)a=fit(c,on,22,54,118,122)([385,600,220,195]);if(tips){const f=fit(c,tips,146,58,162,112);b=f(s.region===0?[520,690,150,148]:[600,555,150,150]);if(a){dash(c,frame(a),true);const r=f([0,0,1400,838]);dash(c,[[a[0]+a[2],a[1]],[r[0],r[1]+8]],false,.55);dash(c,[[a[0]+a[2],a[1]+a[3]],[r[0],r[1]+r[3]]],false,.55);}}
  if(b){dash(c,frame(b),true);dash(c,[[b[0],b[1]+b[3]],[MR[0],MR[1]]],false,.5*z);dash(c,[[b[0]+b[2],b[1]+b[3]],[MR[0]+MR[2],MR[1]]],false,.5*z);}
  if(photo){const r=(b||MR).map((v,i)=>mix(v,MR[i],z));c.save();c.globalAlpha*=clamp(z*1.5);c.drawImage(photo,...r);c.strokeStyle=C.yellow;c.lineWidth=3;c.strokeRect(...r);c.restore();}
  const name=P('真實照片（染色）','Real photo (stained)'),w=K.measure(c,name)+20;K.D.round(c,166-w/2,178,w,32,10,'rgba(23,51,42,.94)');K.text(c,name,166,202,{align:'center'});
  K.text(c,s.region===0?P('生長點：小又密','Growing: small, dense'):P('延長部位：長又大','Longer, bigger cells'),166,502,{align:'center',color:s.region===0?C.yellow:C.cyan});
  K.lines(c,P('藍紫色是染料，\n不是細胞原本的顏色。','Blue-violet is the stain,\nnot the living colour.'),166,551,{color:C.muted});}
window.CellDivisionRoot={draw(c,s,t){evidence(c,s,t);scene(c,s,t);},place,cellsOf,FILES,at,followed,STEP};
})();
