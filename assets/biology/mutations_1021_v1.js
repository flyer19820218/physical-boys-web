/* Mutations · teacher-requested V5 remake, 2026-10-21.
 * Four tabs: albinism as a mutation (the teacher's Gemini buffalo, sparrow and peacock pictures, a magnified
 * hair-and-skin model of melanin, and whether a mutation harms or helps), gene vs chromosome mutations (the real
 * haemoglobin sequence with its one-letter sickle-cell change; trisomy 21 on the karyotype layout of the
 * human-inheritance unit), causes and body-cell vs germ-cell mutations, and carriers / genetic diseases /
 * genetic counselling (a buffalo family, Aa × Aa).
 * Pictures: mutations_ai_1021/ (AI illustrations, not photographs; the dark calf is the albino calf recoloured in
 * code). Changed DNA is orange everywhere; sperm-borne cyan and egg-borne pink, dominant green and recessive orange,
 * as in the other genetics units. Multiple-choice checks: genetics_quiz_1020_v1.js.
 * 2026-12-24: teacher-requested redraw of the hand-drawn animations (skin and hair, red cell, chromosomes, cells,
 * gametes, icons). Pictures, wording, sequences, controls and stage lengths are unchanged.
 * Replaces the mutations entry of genetics_lessons_1010_v1.js (left in that file, unused).
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,P=(zh,en)=>[zh,en];
const C={white:'#f2ecd9',yellow:'#fde047',cyan:'#55e9ff',green:'#4ade80',orange:'#fb923c',pink:'#f472b6',panel:'#1c3d34',deep:'#0b1a15',muted:'#b9cbbd',edge:'#47675d',ink:'#0b1a15'};
const TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,ease=u=>1-Math.pow(1-clamp(u),3);
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
const mixHex=(a,b,u)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),f=s=>[s>>16&255,s>>8&255,s&255],A=f(p),Bq=f(q);return `rgb(${A.map((v,i)=>Math.round(mix(v,Bq[i],clamp(u)))).join(',')})`;};

// ── drawing kit (same helpers as the other genetics units) ─────────────────
function line(c,pts,color,w=3){D.line(c,pts,color,w);}
function sline(c,pts,color,w){c.save();c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.strokeStyle=color;c.lineWidth=w;c.stroke();c.restore();}
function circle(c,x,y,r,fill,stroke,w=3){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function ellipse(c,x,y,rx,ry,fill,stroke,w=3,rot=0){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
const FONT=size=>`700 ${size}px "Noto Sans TC", "JetBrains Mono", sans-serif`;
const MONO=size=>`700 ${size}px "JetBrains Mono", "Noto Sans TC", monospace`;
function text(c,p,x,y,size=22,color=C.white,align='left',font=FONT){c.save();c.font=font(size);c.fillStyle=color;c.textAlign=align;c.fillText(D.tr(p),x,y);c.restore();}
function measure(c,p,size,font=FONT){c.save();c.font=font(size);const w=c.measureText(D.tr(p)).width;c.restore();return w;}
function splitLines(c,str,maxW,size=22){
  c.save();c.font=FONT(size);
  const isEn=/[A-Za-z]/.test(str)&&!/[一-鿿]/.test(str),tokens=isEn?(str.match(/[A-Za-z0-9₁₂]+(?:['–-][A-Za-z0-9₁₂]+)*|\s+|[^A-Za-z0-9₁₂\s]/g)||[]):Array.from(str);
  const rows=[];let row='';
  for(const tk of tokens){if(c.measureText(row+tk).width>maxW&&row.trim()){rows.push(row.trimEnd());row=tk.trimStart();}else row+=tk;}
  if(row.trim())rows.push(row.trimEnd());
  c.restore();return rows;
}
function wrap(c,p,x,y,w,size=22,color=C.white,lh=Math.round(size*1.38),align='left'){
  const rows=splitLines(c,D.tr(p),w,size),PUNCT=/^[，。、；：！？）」』,.;:!?)]/;
  for(let i=1;i<rows.length;i++)while(PUNCT.test(rows[i])&&rows[i-1].length>1){
    if(/[A-Za-z]/.test(rows[i-1])&&!/[一-鿿]/.test(rows[i-1])){rows[i-1]+=rows[i][0];rows[i]=rows[i].slice(1).trimStart();}else{rows[i]=rows[i-1].slice(-1)+rows[i];rows[i-1]=rows[i-1].slice(0,-1);}}
  rows.filter(r=>r).forEach((r,i)=>text(c,r,x,y+i*lh,size,color,align));return rows.length*lh;}
function glow(c,x,y,r,color=C.cyan,a=.55){c.save();const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(color,1));g.addColorStop(1,rgba(color,0));c.globalAlpha*=a;c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.restore();}
function arrow(c,x1,y1,x2,y2,color,w=3.5){
  const a=Math.atan2(y2-y1,x2-x1),dist=Math.hypot(x2-x1,y2-y1),hl=Math.min(16,Math.max(8,dist*.46)),hw=hl*.66;
  line(c,[[x1,y1],[x2-hl*.7*Math.cos(a),y2-hl*.7*Math.sin(a)]],color,w);
  c.save();c.beginPath();c.moveTo(x2,y2);
  c.lineTo(x2-hl*Math.cos(a)+hw*Math.sin(a),y2-hl*Math.sin(a)-hw*Math.cos(a));
  c.lineTo(x2-hl*Math.cos(a)-hw*Math.sin(a),y2-hl*Math.sin(a)+hw*Math.cos(a));
  c.closePath();c.fillStyle=color;c.fill();c.restore();
}
function panel(c,x,y,w,h,fill='#16332b'){D.round(c,x,y,w,h,16,fill,C.edge);}
function pill(c,p,x,y,{active=false,color=C.yellow,size=22,maxX=940,minX=24}={}){
  const w=measure(c,p,size)+28,h=size+18;x=Math.max(minX,Math.min(x,maxX-w));
  D.round(c,x,y,w,h,h/2,active?color:'rgba(11,26,21,.9)',active?C.white:rgba(color,.8));
  text(c,p,x+w/2,y+h/2+size*.36,size,active?C.deep:color,'center');
  return{x,y,w,h};
}
function pulse(c,x,y,t,color=C.yellow,r=16){const u=mod(t*.8);circle(c,x,y,r+u*16,null,rgba(color,.9*(1-u)),3);}
const choice=(label,key,items)=>({label,items:items.map(([value,text])=>({key,value,label:text}))});
const steps=(short)=>choice(P('步驟','Step'),'phase',[[-1,P('連續播放','Play all')],...short.map((n,i)=>[i,n])]);
// A stage clock: loops through n stages, or eases into a held stage.
function stageClock(s,t,n,per=5){
  if(s.phase>=0)return{k:s.phase,u:ease((t-(s.start||0))/1.6),held:true,tau:t-(s.start||0)};
  const q=mod(t-(s.start||0),n*per)/per;return{k:Math.floor(q),u:q%1,held:false,tau:(q%1)*per};
}
function rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296;};}
const SPERM=C.cyan,EGG=C.pink,MUT=C.orange;

// ── pictures ───────────────────────────────────────────────────────────────
const AI='assets/biology/mutations_ai_1021/',PICS={};
const SIZE={'buffalo_cow.png':[865,590],'buffalo_calf_albino.png':[431,349],'buffalo_calf_dark.png':[431,349],'sparrow_normal.png':[598,573],'sparrow_albino.png':[598,573],
 'peacock_blue.png':[656,618],'peacock_white.png':[586,612],'rbc_normal.png':[438,398],'rbc_sickle.png':[399,405],'eye_peacock_blue.png':[120,120],'eye_peacock_white.png':[120,120],'eye_sparrow_albino.png':[128,128]};
function pic(path){let im=PICS[path];if(!im){im=new Image();im.onload=()=>B.draw();im.onerror=()=>{im.failed=true;};im.src=path;PICS[path]=im;}return im.complete&&im.naturalWidth?im:null;}
// The box an image (or a crop of it) fills; known before the image loads, so layouts never jump.
function fitRect(file,bx,by,bw,bh,crop=[0,0,1,1]){const [W,H]=SIZE[file],sw=W*crop[2],sh=H*crop[3],k=Math.min(bw/sw,bh/sh),w=sw*k,h=sh*k;return{x:bx+(bw-w)/2,y:by+(bh-h)/2,w,h};}
function drawIn(c,file,r,{crop=[0,0,1,1],alpha=1,flip=false}={}){
  const im=pic(AI+file);
  if(!im){c.save();c.setLineDash([6,6]);D.round(c,r.x,r.y,r.w,r.h,10,null,rgba(C.muted,.4));c.restore();return r;}
  const W=im.naturalWidth,H=im.naturalHeight;c.save();c.globalAlpha*=alpha;if(flip){c.translate(r.x*2+r.w,0);c.scale(-1,1);}
  c.drawImage(im,W*crop[0],H*crop[1],W*crop[2],H*crop[3],r.x,r.y,r.w,r.h);c.restore();return r;}
const place=(c,file,bx,by,bw,bh,o={})=>drawIn(c,file,fitRect(file,bx,by,bw,bh,o.crop),o);

// ── small shared marks ─────────────────────────────────────────────────────
function marker(c,x,y,n,t,r=13){if(t!=null)pulse(c,x,y,t,C.yellow,r+2);circle(c,x,y,r,C.yellow,C.ink,2);c.save();c.font=MONO(20);c.fillStyle=C.ink;c.textAlign='center';c.textBaseline='middle';c.fillText(String(n),x,y+1);c.restore();}
function tile(c,x,y,ch,fill,w=24,h=30,sx=1){c.save();c.translate(x+w/2,y+h/2);c.scale(Math.max(.04,sx),1);D.round(c,-w/2,-h/2,w,h,6,fill,C.ink);c.font=MONO(20);c.fillStyle=C.ink;c.textAlign='center';c.textBaseline='middle';c.fillText(ch,0,1);c.restore();}
function strip(c,str,cx,y,changed=-1,w=24,gap=4){const x0=cx-(str.length*(w+gap)-gap)/2;[...str].forEach((ch,i)=>tile(c,x0+i*(w+gap),y,ch,i===changed?MUT:C.white,w));return x0;}
// ── hand-drawn kit (2026-12-24 redraw) ─────────────────────────────────────
// Still parts are painted once into a sprite at twice the size and reused, so every frame stays light on an iPad.
const smooth=u=>{u=clamp(u);return u*u*(3-2*u);},span=(g,a,b)=>clamp((g-a)/(b-a));
const SPR=new Map();
function sprite(key,w,h,paint,k=2){let v=SPR.get(key);if(!v){v=document.createElement('canvas');v.width=Math.ceil(w*k);v.height=Math.ceil(h*k);const g=v.getContext('2d');g.scale(k,k);paint(g);SPR.set(key,v);}return v;}
// Progress inside a stage: a held step takes `sec` seconds, continuous play uses the first 1/play of the stage.
const pace=(q,sec,play=1.3)=>q.held?clamp(q.tau/sec):clamp(q.u*play);
// Soft entrance after the view, kind, animal or cause changes. Never applied while paused, so nothing can stay hidden.
const SEEN=new WeakMap();
function entrance(c,s,t,key){let q=SEEN.get(s);if(!q){q={key,t:-9};SEEN.set(s,q);}if(q.key!==key){q.key=key;q.t=t;}if(s.running)c.globalAlpha*=mix(.25,1,smooth((t-q.t)/.45));}
function radial(c,x,y,r,stops,fx=-.3,fy=-.35){const g=c.createRadialGradient(x+r*fx,y+r*fy,r*.05,x,y,r);stops.forEach(([o,col])=>g.addColorStop(o,col));return g;}
function granule(c,x,y,a=1,s=1){c.save();c.globalAlpha*=a;ellipse(c,x,y,4.2*s,3*s,'#3b2414','#b57b50',1.2);ellipse(c,x-1.2*s,y-.9*s,1.3*s,.8*s,'rgba(255,220,180,.55)',null);c.restore();}
function nucleus(c,x,y,r,mark=false,a=1){c.save();c.globalAlpha*=a;
  circle(c,x,y,r,radial(c,x,y,r,mark?[[0,'#ffd2a8'],[.45,MUT],[1,'#c4560f']]:[[0,'#dcd3f7'],[.5,'#9d8fcf'],[1,'#5f4f98']]),mark?'#7a3408':'#3f3270',Math.max(1,r*.12));
  if(r>6){c.globalAlpha*=.5;[[-.35,.25,.2],[.3,.35,.16],[.25,-.3,.18],[-.1,-.05,.24]].forEach(([dx,dy,q])=>circle(c,x+dx*r,y+dy*r,q*r,mark?'#8f3d08':'#4b3c86',null));}c.restore();}
// Pigment cell: a rounded body with branching arms that taper to points.
function melCell(c,x,y,s=1,mark=false,t=0){
  const im=sprite('mel',76,66,g=>{g.translate(38,44);const arm=(pts,w)=>{for(let i=0;i<pts.length-1;i++)sline(g,[pts[i],pts[i+1]],'#7d5c48',w*(1-i/pts.length)+2.4);for(let i=0;i<pts.length-1;i++)sline(g,[pts[i],pts[i+1]],'#eed6bd',w*(1-i/pts.length));};
    [[[0,0],[13,-8],[22,-12],[31,-10]],[[4,-4],[14,-20],[20,-28],[22,-37]],[[14,-20],[24,-24],[31,-28]],[[-3,-4],[-10,-18],[-14,-27],[-13,-37]],[[-10,-18],[-20,-22],[-28,-30]],[[-4,0],[-18,-4],[-31,-6]]].forEach(p=>arm(p,6.5));
    ellipse(g,0,0,14,11.5,radial(g,0,0,14,[[0,'#fff3e2'],[.6,'#eed6bd'],[1,'#c79f80']]),'#7d5c48',1.6);});
  c.save();c.translate(x,y);c.scale(s,s);c.drawImage(im,-38,-44,76,66);nucleus(c,0,0,6.4,mark);c.restore();if(mark)pulse(c,x,y,t,MUT,9*s);}
// Chromosome: two rounded arms joined at a narrow centromere, with bands. L, cen and w keep the lesson's proportions.
function rod(c,x,y,L,cen,color,{w=10,rot=0,alpha=1,seed=1}={}){
  if(alpha<=0)return;const up=Math.max(3,L*cen),dn=Math.max(3,L-up),W=w+8,H=up+dn+8;
  const im=sprite(['rod',L.toFixed(2),cen,color,w,seed].join('_'),W,H,g=>{
    g.translate(W/2,up+4);const r=w/2,z=r*.5,path=new Path2D(),arm=(n,d)=>{const q=Math.min(r,n*.6),a=Math.min(r*.9,n-q);
      path.moveTo(-z,0);path.bezierCurveTo(-z,d*a*.5,-r,d*a*.4,-r,d*a);path.lineTo(-r,d*(n-q));path.bezierCurveTo(-r,d*(n+q*.32),r,d*(n+q*.32),r,d*(n-q));path.lineTo(r,d*a);path.bezierCurveTo(r,d*a*.4,z,d*a*.5,z,0);path.closePath();};
    arm(up,-1);arm(dn,1);const gr=g.createLinearGradient(-r,0,r,0);gr.addColorStop(0,mixHex(color,'#0b1a15',.38));gr.addColorStop(.32,mixHex(color,'#ffffff',.5));gr.addColorStop(.6,color);gr.addColorStop(1,mixHex(color,'#0b1a15',.5));
    g.strokeStyle=C.ink;g.lineWidth=2.6;g.stroke(path);g.fillStyle=gr;g.fill(path);g.save();g.clip(path);
    const R=rng(seed*7919);for(let i=0;i<Math.round(L/12);i++){const yy=-up+3+R()*(L-6),h=1.8+R()*(w>14?4:1.8);if(Math.abs(yy)>3){g.beginPath();g.moveTo(-r,yy);g.quadraticCurveTo(0,yy+w*.12,r,yy);g.strokeStyle='rgba(11,26,21,.42)';g.lineWidth=h;g.stroke();}}
    g.restore();},3);
  c.save();c.globalAlpha*=alpha;c.translate(x,y);c.rotate(rot);c.drawImage(im,-W/2,-up-4,W,H);c.restore();
}
const CH='#c8d6cc';
// DNA double helix, seen from the side: right-handed, unequal grooves, near strand bright, far strand dim.
function helix(c,x0,x1,yc,ph,amp=18,per=94,{gap=9,w=3.5,bad=null,badU=0}={}){
  const OFF=2.5,k=TAU/per,A=x=>(x-x0)*k+ph,ys=(x,o)=>yc+amp*Math.sin(A(x)+o),cols=['#f2ecd9','#8ec5d6'];
  const strand=(o,col,front)=>{let run=[];const put=()=>{if(run.length>1){if(front)sline(c,run,'rgba(8,22,17,.75)',w+2.4);sline(c,run,front?col:mixHex(col,'#16332b',.52),front?w:w*.72);}run=[];};
    for(let x=x0;x<=x1;x+=2){if((Math.cos(A(x)+o)>=0)===front)run.push([x,ys(x,o)]);else put();}put();};
  strand(0,cols[0],false);strand(OFF,cols[1],false);
  for(let x=x0+gap*.5;x<x1;x+=gap){const a=ys(x,0),b=ys(x,OFF),m=(a+b)/2,hit=bad!=null&&Math.abs(x-bad)<gap*.5,u=hit?badU:0;
    c.save();c.globalAlpha*=mix(.62,1,u);sline(c,[[x,a],[x,m]],u>.5?MUT:'#dcd3b4',w*mix(.7,1.7,u));sline(c,[[x,m],[x,b]],u>.5?MUT:'#7fb0bf',w*mix(.7,1.7,u));c.restore();
    if(u>0)glow(c,x,m,amp*.9*u,MUT,.45);}
  strand(0,cols[0],true);strand(OFF,cols[1],true);
}
// A generic round cell with a membrane and grainy cytoplasm.
function cellBody(c,x,y,rx,ry,edge,a=1){c.save();c.globalAlpha*=a;c.translate(x,y);c.scale(rx/50,ry/50);
  c.drawImage(sprite('cell',104,104,g=>{g.translate(52,52);circle(g,0,0,50,radial(g,0,0,50,[[0,'#6f9184'],[.55,'#41635a'],[1,'#27443b']]),null);const R=rng(9);for(let i=0;i<70;i++){const q=Math.sqrt(R())*45,b=R()*TAU;circle(g,q*Math.cos(b),q*Math.sin(b),.7+R()*1.5,`rgba(235,240,220,${.07+R()*.12})`,null);}}),-52,-52,104,104);
  c.restore();c.save();c.globalAlpha*=a;ellipse(c,x,y,rx,ry,null,edge,3);ellipse(c,x,y,rx-4,ry-4,null,'rgba(242,236,217,.22)',1.3);c.restore();}
// Egg: thick clear coat, grainy cytoplasm. Before fertilization: one polar body, second division stopped at metaphase.
function ovum(c,x,y,r,{pb=1,spindle=0,core=null}={}){const k=r/50;c.save();c.translate(x,y);c.scale(k,k);
  c.drawImage(sprite('egg',132,132,g=>{g.translate(66,66);const z=g.createRadialGradient(0,0,46,0,0,62);z.addColorStop(0,'rgba(244,150,196,.10)');z.addColorStop(.35,'rgba(244,150,196,.30)');z.addColorStop(1,'rgba(244,114,182,.34)');circle(g,0,0,61,z,null);
    circle(g,0,0,61,null,'#f9b3d6',1.8);circle(g,0,0,54,null,'rgba(249,179,214,.4)',1.2);circle(g,0,0,48,radial(g,0,0,48,[[0,'#c98a96'],[.55,'#96566d'],[1,'#5f3049']]),'#f3a9c6',1.6);
    const R=rng(41);for(let i=0;i<130;i++){const q=Math.sqrt(R())*44,b=R()*TAU;circle(g,q*Math.cos(b),q*Math.sin(b),.6+R()*1.5,`rgba(255,226,214,${.10+R()*.2})`,null);}},3),-66,-66,132,132);
  const body=(b,a)=>{if(a<=0)return;c.save();c.globalAlpha*=a;const px=Math.cos(b)*49,py=Math.sin(b)*49;circle(c,px,py,8.5,radial(c,px,py,8.5,[[0,'#ffe0d8'],[.6,'#d98f9f'],[1,'#8d4c62']]),'#ffd0e0',1.2);circle(c,px,py,2.6,'#6a4b93',null);c.restore();};
  body(-.95,clamp(pb));body(-.42,clamp(pb-1));
  if(spindle>0){c.save();c.globalAlpha*=spindle;c.translate(Math.cos(-.95)*33,Math.sin(-.95)*33);c.rotate(-.95);for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(-10,0);c.quadraticCurveTo(0,i*4.6,10,0);c.strokeStyle='rgba(255,240,215,.75)';c.lineWidth=1;c.stroke();}
    for(let i=-2;i<=2;i++){sline(c,[[-1.6,i*2.9],[1.6,i*2.9]],'#4a3b85',2.3);}c.restore();}
  if(core)core(c);c.restore();}
// Sperm: head (facing `ang`), middle piece and a beating tail. `grow` lengthens the tail as the cell matures.
function spermCell(c,x,y,ang,s,t,{mark=null,grow=1,seed=0,a=1}={}){if(a<=0)return;c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(ang);c.scale(s,s);
  if(grow>0){const pts=[];for(let i=0;i<=26;i++){const v=i/26;pts.push([-10-v*74*grow,Math.sin(v*8-t*8+seed)*8*Math.pow(v,.8)*grow]);}sline(c,pts,'rgba(8,24,30,.55)',4);sline(c,pts,'#bdf4ff',2.1);sline(c,pts.slice(0,6),SPERM,4.6);}
  const h=new Path2D();const q=mix(13,17,grow),b=mix(13,10.5,grow);h.moveTo(q,0);h.bezierCurveTo(q*.92,-b*1.05,-q*.3,-b*1.12,-q*.8,-b*.4);h.quadraticCurveTo(-q*.98,0,-q*.8,b*.4);h.bezierCurveTo(-q*.3,b*1.12,q*.92,b*1.05,q,0);
  c.fillStyle=radial(c,0,0,17,[[0,'#e9fcff'],[.5,'#6fd3e6'],[1,'#1f7f99']]);c.fill(h);c.save();c.clip(h);ellipse(c,q*.95,0,q*.62,b*1.4,'rgba(255,255,255,.3)',null);c.restore();c.strokeStyle='#0c3a4a';c.lineWidth=1.4;c.stroke(h);
  if(mark!=null)nucleus(c,-2.5,0,5.6,mark);c.restore();}

// ── Tab 1: albinism ────────────────────────────────────────────────────────
const ANIMALS=[
 {name:P('水牛','Water buffalo'),sub:P('白化小水牛','Albino calf'),normal:'buffalo_cow.png',white:'buffalo_calf_albino.png',nLabel:P('水牛媽媽','Mother'),wLabel:P('白化小水牛','Albino calf'),albino:true,
  nNote:P('皮膚和毛都有黑色素','Skin and hair have melanin'),
  clues:[[.75,.12,P('毛色很淡','Very pale hair'),26,-14],[.43,.93,P('皮膚、蹄是粉紅色','Pink skin and hooves'),-30,4],[.16,.145,P('眼睛顏色很淡','Very pale eyes'),-22,-30]],
  spot:[[.56,.14],[.6,.13]],res:[P('毛和皮膚是灰黑色','Dark hair and skin'),P('毛白、皮膚粉紅','White hair, pink skin')],hair:P('毛','Hair'),coat:P('毛','hair')},
 {name:P('麻雀','Tree sparrow'),sub:P('白化麻雀','Albino'),normal:'sparrow_normal.png',white:'sparrow_albino.png',nLabel:P('一般麻雀','Normal sparrow'),wLabel:P('白化麻雀','Albino sparrow'),albino:true,
  nNote:P('羽毛有褐色和黑色的花紋','Brown and black feather patterns'),
  clues:[[.42,.42,P('羽毛全白','All-white feathers'),0,0],[.33,.72,P('嘴和腳是粉紅色','Pink beak and feet'),-34,0],[.167,.10,P('眼睛是紅色的','Red eyes'),-26,-26]],
  spot:[[.3,.45],[.3,.45]],res:[P('羽毛有花紋','Patterned feathers'),P('羽毛白、腳粉紅','White feathers, pink feet')],hair:P('羽毛','Feather'),coat:P('羽毛','feathers')},
 {name:P('孔雀（補充）','Peafowl'),sub:P('白孔雀','White (extra)'),normal:'peacock_blue.png',white:'peacock_white.png',nLabel:P('藍孔雀','Blue peacock'),wLabel:P('白孔雀','White peacock'),albino:false,
  nNote:P('羽毛有藍、綠色和眼狀斑','Blue and green feathers with eyespots'),
  clues:[[.36,.36,P('羽毛全白','All-white feathers'),0,0],[.78,.86,P('長尾羽也是白的','White train too'),0,0],[.075,.078,P('眼睛還有顏色','Eyes still coloured'),-28,20]]}
];
const ALB_SUM=P('白化：控制黑色素的基因發生突變，身體做不出黑色素。不是曬白的，也不會傳染。','Albinism: a gene for melanin is mutated, so the body cannot make melanin. It is not caused by the sun and cannot be caught.');
const PEA_SUM=P('白孔雀的眼睛還有顏色，所以不是白化；牠是另一種突變（白變），只有羽毛缺少色素。','The white peacock\'s eyes still have colour, so it is not albino: a different mutation (leucism) leaves only its feathers without pigment.');
const ZOOM_NAMES=[P('放大毛和皮膚','Zoom in on hair and skin'),P('照著基因做黑色素','Making melanin from the gene'),P('毛和皮膚的顏色','The colour of hair and skin')];
const ZOOM_SHORT=[P('放大','Zoom'),P('做黑色素','Melanin'),P('顏色','Colour')];
const IMPACT_SHORT=[P('白化麻雀','Albino sparrow'),P('白孔雀','White peacock'),P('鐮形血球','Sickle cells')];
function drawAlbKey(c,s){
  panel(c,20,20,300,560);
  text(c,P('突變','Mutation'),36,52,22,C.yellow);
  wrap(c,P('遺傳物質（DNA）發生改變，叫做突變；性狀可能跟著改變。','A mutation is a change in the genetic material (DNA). It may change a trait.'),36,86,250,22,C.white,28);
  ANIMALS.forEach((a,i)=>{const y=186+i*104,on=i===s.animal&&s.view!==2;
    D.round(c,30,y,280,96,10,on?rgba(C.yellow,.16):'rgba(11,26,21,.45)',on?C.yellow:C.edge);
    place(c,a.white,36,y+6,104,84);
    text(c,a.name,150,y+38,22,on?C.yellow:C.white);text(c,a.sub,150,y+72,22,C.muted);D.hit(30,y,280,96,'animal',i);});
  D.round(c,30,500,280,76,10,'rgba(11,26,21,.45)',C.edge);
  granule(c,52,524,1,1.6);text(c,P('黑色素','Melanin'),72,532,22,C.white);
  melCell(c,50,563,.46);text(c,P('製造黑色素的細胞','Melanin-making cell'),72,566,22,C.white);
}
function cmpLayout(a){
  if(a.normal==='buffalo_cow.png'){const k=Math.min(568/(865+30+431),290/590),cw=865*k,ch=590*k,kw=431*k,kh=349*k,yb=352;return[{x:356,y:yb-ch,w:cw,h:ch},{x:356+cw+30*k,y:yb-kh,w:kw,h:kh}];}
  return[fitRect(a.normal,362,86,266,266),fitRect(a.white,652,86,266,266)];
}
function drawCompare(c,s,t){
  const a=ANIMALS[s.animal],[rn,rw]=cmpLayout(a),since=t-(s.since||0);
  drawIn(c,a.normal,rn);drawIn(c,a.white,rw);
  text(c,a.nLabel,rn.x+rn.w/2,rn.y-14,22,C.white,'center');text(c,a.wLabel,rw.x+rw.w/2,rw.y-14,22,C.yellow,'center');
  wrap(c,a.nNote,366,400,262,22,C.muted,30);
  a.clues.forEach(([fx,fy,p,dx,dy],i)=>{const v=clamp((since-.4-i*.6)/.4);if(v<=0)return;c.save();c.globalAlpha*=v;const x=rw.x+fx*rw.w,y=rw.y+fy*rw.h;
    if(dx||dy){circle(c,x,y,8,null,C.yellow,2.5);const d=Math.hypot(dx,dy);line(c,[[x+dx*8/d,y+dy*8/d],[x+dx*(d-13)/d,y+dy*(d-13)/d]],C.yellow,2);pulse(c,x,y,t+i*.3,C.yellow,8);marker(c,x+dx,y+dy,i+1,null);}
    else marker(c,x,y,i+1,t+i*.3);
    marker(c,664,392+i*30,i+1,null,12);text(c,p,684,400+i*30,22,C.white);c.restore();});
  D.round(c,352,476,576,100,12,'rgba(11,26,21,.55)',rgba(a.albino?MUT:C.cyan,.75));
  wrap(c,a.albino?ALB_SUM:PEA_SUM,368,506,530,22,C.white,30);
}
// Magnified skin with a hair (or feather) growing out of it. Local coordinates; the lens radius is ZR.
const ZX=[490,790],ZY=294,ZR=124,SURF=-34;
const surfY=x=>SURF+2*Math.sin(x/15)+1.4*Math.sin(x/6+1),baseY=x=>SURF+33+5*Math.sin(x/9.5)+2*Math.sin(x/5);
const EPI=(()=>{const R=rng(17),o=[];for(let i=0;i<70;i++){const x=-ZR+6+R()*(2*ZR-12),v=Math.pow(R(),.75);if(Math.abs(x-29)<17)continue;o.push([x,mix(SURF+9,baseY(x)-4,v)]);}return o;})();
const AX=[14,72],AD=[.147,-.989],axis=(s,o=0)=>[AX[0]+AD[0]*s-AD[1]*o,AX[1]+AD[1]*s+AD[0]*o];   // s: up the hair from its root, o: to the right
const MEL_PATH=[[-19,58],[-8,56],axis(4,-3),axis(26,1),axis(70,-1),axis(206,0)];
const SKINCELL=[[-78,SURF+27,.5],[74,SURF+28,.5]];
function taper(g,s0,s1,w0,w1,extra=0){const L=[],R=[];for(let i=0;i<=16;i++){const v=i/16,s=mix(s0,s1,v),w=mix(w0,w1,v)+extra;L.push(axis(s,-w));R.unshift(axis(s,w));}g.beginPath();[...L,...R].forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();}
function skinArt(alb,bird){return sprite(`skin${alb}${bird}`,2*ZR,2*ZR,g=>{
  g.translate(ZR,ZR);const R=rng(33),dark=!alb&&!bird;
  const sky=g.createLinearGradient(0,-ZR,0,SURF);sky.addColorStop(0,'#0c1c17');sky.addColorStop(1,'#17332b');g.fillStyle=sky;g.fillRect(-ZR,-ZR,2*ZR,2*ZR);
  // dermis: collagen strands and blood vessels that reach up into each fold
  const area=(f,b)=>{g.beginPath();g.moveTo(-ZR,f(-ZR));for(let x=-ZR;x<=ZR;x+=3)g.lineTo(x,f(x));if(b)for(let x=ZR;x>=-ZR;x-=3)g.lineTo(x,b(x));else{g.lineTo(ZR,ZR);g.lineTo(-ZR,ZR);}g.closePath();};
  area(surfY);const de=g.createLinearGradient(0,SURF,0,ZR);de.addColorStop(0,alb?'#f6c8bb':'#ddac92');de.addColorStop(1,alb?'#dd9789':'#b67d66');g.fillStyle=de;g.fill();
  for(let i=0;i<60;i++){const x=-ZR+R()*2*ZR,y=10+R()*112,l=16+R()*26,b=(R()-.5)*.7;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5,y+b*20-5,x+l,y+b*l);g.strokeStyle=`rgba(255,238,220,${.10+R()*.14})`;g.lineWidth=1.4+R()*1.8;g.stroke();}
  const va=alb?1:.62;g.save();g.globalAlpha=va;
  const v=(pts,w)=>{sline(g,pts,'#8d1f2c',w+2);sline(g,pts,'#d24351',w);sline(g,pts.map(([x,y])=>[x,y-w*.2]),'rgba(255,170,160,.55)',w*.3);};
  const main=[];for(let x=-ZR;x<=ZR;x+=6)main.push([x,98+5*Math.sin(x/24)]);v(main,9);
  [-100,-58,66,102].forEach((x,i)=>{const top=baseY(x)+9;v([[x-5,96],[x-6,60],[x-6,top+7],[x-3,top],[x+2,top],[x+5,top+7],[x+5,62],[x+7,97]],2.8);});
  v([[AX[0]-3,99],[AX[0]-4,84],[AX[0]-1,74],[AX[0]+3,75],[AX[0]+5,86],[AX[0]+6,99]],2.4);g.restore();
  // epidermis: tall cells at the base, flat cells on top, a flaky dead layer outside
  area(surfY,baseY);const ep=g.createLinearGradient(0,SURF,0,SURF+36);if(dark){ep.addColorStop(0,'#7d6355');ep.addColorStop(1,'#5a4238');}else if(alb){ep.addColorStop(0,'#fde3d8');ep.addColorStop(1,'#f3b9aa');}else{ep.addColorStop(0,'#f0d6bf');ep.addColorStop(1,'#d6a688');}g.fillStyle=ep;g.fill();
  g.save();area(surfY,baseY);g.clip();[[27,8,7.5],[17.5,10,5.4],[9.5,13,3.6]].forEach(([d,w,h],r)=>{for(let x=-ZR+(r%2)*w*.5;x<ZR;x+=w){const y=(r===0?baseY(x)-7.5:mix(surfY(x),baseY(x),d/34));g.beginPath();g.ellipse(x,y,w*.49,h,0,0,TAU);g.strokeStyle=dark?'rgba(255,226,200,.20)':'rgba(120,60,50,.28)';g.lineWidth=.9;g.stroke();if(r<2)ellipse(g,x,y,2,r?1.3:2.2,dark?'rgba(40,24,36,.7)':'rgba(120,84,140,.6)',null);}});g.restore();
  for(let q=0;q<3;q++){g.beginPath();for(let x=-ZR;x<=ZR;x+=4)g[x===-ZR?'moveTo':'lineTo'](x,surfY(x)+q*2.1+Math.sin(x/7+q*2)*.7);g.strokeStyle=dark?`rgba(190,165,145,${.75-q*.2})`:`rgba(255,246,235,${.9-q*.25})`;g.lineWidth=1.5;g.stroke();}
  // oil gland beside a hair (birds have none here)
  if(!bird)[[34,28,9],[43,22,8],[44,34,9],[52,28,8],[40,41,7]].forEach(([x,y,r])=>circle(g,x,y,r,radial(g,x,y,r,[[0,'#fff3c9'],[.7,'#eecb86'],[1,'#cd9d5c']]),'rgba(120,76,40,.6)',1));
  // follicle: a sleeve of skin around the root, swelling into a bulb over a blood-fed papilla
  const sleeve=alb?'#f7cdbd':dark?'#8d6a59':'#e2b596';taper(g,34,112,13,14.5);g.fillStyle=sleeve;g.fill();ellipse(g,...axis(6),25,29,sleeve,null,1,.147);taper(g,20,60,21,12.5);g.fill();
  const edge=[];for(let i=0;i<=26;i++){const s=mix(108,-14,i/26),w=s>44?mix(12.5,14.5,(s-44)/64):13+12*Math.sin(clamp((44-s)/58)*Math.PI*.86);edge.push([s,w]);}
  [-1,1].forEach(d=>sline(g,edge.map(([s,w])=>axis(s,d*w)),alb?'#b9786a':'#5b3c30',1.6));
  ellipse(g,...axis(-7),9,14,alb?'#f0a497':'#cf8f7c','rgba(110,50,45,.7)',1.4,.147);sline(g,[axis(-20,-3),axis(-4,-3),axis(1,0),axis(-4,3),axis(-20,3)],alb?'#d24351':'#b13a47',2.2);
  // the hair or feather itself
  const pale='#f6efe0',col=alb?pale:bird?'#7b4c2c':'#33251f',lite=alb?'#ffffff':bird?'#c08a5c':'#7a6152',shade=alb?'#cdbfa6':bird?'#432612':'#17100d';
  const shaft=(s0,s1,w0,w1,a,b,d)=>{taper(g,s0,s1,w0,w1);const p=axis(60,-w0),q=axis(60,w0),gr=g.createLinearGradient(...p,...q);gr.addColorStop(0,d);gr.addColorStop(.35,b);gr.addColorStop(.62,a);gr.addColorStop(1,d);g.fillStyle=gr;g.fill();g.strokeStyle=alb?'rgba(120,96,70,.75)':'rgba(232,206,180,.55)';g.lineWidth=1.2;g.stroke();};
  if(bird){for(let s=116;s<250;s+=4.2)[-1,1].forEach(d=>{const l=Math.min(d<0?47:62,(s-108)*1.5),p=axis(s,d*2.5),e=axis(s+l*.62,d*l),m=axis(s+l*.2,d*l*.55),band=!alb&&Math.sin(s/9.5)>.35;g.beginPath();g.moveTo(...p);g.quadraticCurveTo(...m,...e);g.strokeStyle=alb?'rgba(150,138,120,.9)':'rgba(30,16,8,.8)';g.lineWidth=4.4;g.stroke();g.strokeStyle=alb?'#fbf6ea':band?'#2c1a10':'#9a6239';g.lineWidth=3;g.stroke();});
    shaft(-2,250,6.5,2.6,alb?pale:'#b48a63',alb?'#ffffff':'#ecd2b0',alb?'#cdbfa6':'#6d4a2e');}
  else{shaft(18,250,9.5,8.5,col,lite,shade);for(let s=24;s<240;s+=6.5){g.beginPath();g.moveTo(...axis(s,-8.8));g.quadraticCurveTo(...axis(s+4.5,0),...axis(s,8.8));g.strokeStyle=alb?'rgba(150,126,96,.45)':'rgba(214,186,160,.28)';g.lineWidth=1;g.stroke();}
    g.beginPath();g.moveTo(...axis(24,-9.4));g.bezierCurveTo(...axis(12,-15),...axis(-4,-17),...axis(-11,-12));g.bezierCurveTo(...axis(-2,-10),...axis(6,-8),...axis(8,0));g.bezierCurveTo(...axis(6,8),...axis(-2,10),...axis(-11,12));g.bezierCurveTo(...axis(-4,17),...axis(12,15),...axis(24,9.4));g.closePath();g.fillStyle=alb?'#f1e2cd':'#4a362c';g.fill();g.strokeStyle='rgba(110,70,55,.7)';g.lineWidth=1.2;g.stroke();
    for(let i=0;i<16;i++){const o=(R()-.5)*22,s=10+R()*8-Math.abs(o)*.75;circle(g,...axis(s,o),1.5,alb?'rgba(140,100,150,.55)':'rgba(20,10,14,.6)',null);}}
},3);}
function lens(c,cx,cy,rr,alb,k,u,t,a){
  const sc=rr/ZR,bird=a.normal!=='buffalo_cow.png',run=k===0?0:k===1?smooth(u*1.4):1;c.save();c.translate(cx,cy);c.scale(sc,sc);
  c.beginPath();c.arc(0,0,ZR,0,TAU);c.clip();c.drawImage(skinArt(alb,bird),-ZR,-ZR,2*ZR,2*ZR);
  const inHair=(n,fn)=>{for(let i=0;i<n;i++){const v=mod(i/n+t*.035),f=v*(MEL_PATH.length-1),j=Math.min(MEL_PATH.length-2,Math.floor(f)),w=f-j,p=MEL_PATH[j],q=MEL_PATH[j+1];fn(mix(p[0],q[0],w)+Math.sin(i*2.4)*2.6*clamp(v*6),mix(p[1],q[1],w),v,i);}};
  if(!alb&&run>0){const lim=bird?.34:1;EPI.forEach(([x,y],i)=>{const q=clamp((run*lim-i/EPI.length)*8);if(q>0)granule(c,x,y,q,mix(.4,.86,q));});inHair(24,(x,y,v)=>{const q=clamp((run*1.05-v)*9);if(q>0)granule(c,x,y,q,1);});}
  if(alb&&k>=1)inHair(24,(x,y,v)=>{const q=run*clamp((.42-v)*6);if(q>0){c.save();c.globalAlpha*=q*.9;c.setLineDash([2.4,2]);ellipse(c,x,y,4.2,3,'rgba(255,255,255,.35)','#a47f68',1.2);c.restore();}});
  const mk=alb&&k>=1;SKINCELL.forEach(([x,y,s])=>melCell(c,x,y,s,mk,t));melCell(c,42,64,.62,mk,t+.5);melCell(c,-24,62,1,mk,t);
  if(mk){c.save();c.globalAlpha*=run*(.75+.25*Math.sin(t*3));circle(c,...axis(48),13,'rgba(60,24,8,.82)',MUT,2);const [qx,qy]=axis(48);line(c,[[qx-6,qy-6],[qx+6,qy+6]],MUT,3.4);line(c,[[qx+6,qy-6],[qx-6,qy+6]],MUT,3.4);c.restore();}
  c.save();c.globalAlpha*=smooth((sc-.85)/.15);const tag=(p,x,y,col,ed)=>{c.save();c.font=FONT(22);c.lineJoin='round';c.lineWidth=5;c.strokeStyle=ed;c.strokeText(D.tr(p),x,y);c.restore();text(c,p,x,y,22,col);};
  tag(a.hair,-94,-56,C.white,'rgba(12,28,23,.85)');tag(P('皮膚','Skin'),-108,42,C.deep,alb?'rgba(255,226,214,.85)':'rgba(240,206,184,.85)');c.restore();
  const rim=c.createRadialGradient(0,0,ZR*.82,0,0,ZR);rim.addColorStop(0,'rgba(8,22,17,0)');rim.addColorStop(1,'rgba(8,22,17,.45)');c.fillStyle=rim;c.fillRect(-ZR,-ZR,2*ZR,2*ZR);
  c.restore();circle(c,cx,cy,rr,null,alb?C.yellow:rgba(C.white,.75),4);
}
function drawZoom(c,s,t){
  const a=ANIMALS[s.animal];if(!a.albino)return drawEyes(c,s,t);
  const {k,u,held,tau}=stageClock(s,t,3,5);s.shown=k;
  const grow=k===0?smooth(held?tau/1.3:u*3):1,g=held?clamp(tau/2.2):clamp(u*1.3);
  [0,1].forEach(j=>{const alb=j===1,file=alb?a.white:a.normal,x=ZX[j],r=place(c,file,x-125,30,250,100),col=alb?C.yellow:C.white;
    const [fx,fy]=a.spot[j],sx=r.x+fx*r.w,sy=r.y+fy*r.h,bs=22,rr=ZR*grow;
    c.save();c.strokeStyle=col;c.lineWidth=2.5;c.strokeRect(sx-bs/2,sy-bs/2,bs,bs);c.restore();
    if(rr>2){c.beginPath();c.moveTo(sx-bs/2,sy+bs/2);c.lineTo(x-rr*.71,ZY-rr*.71);c.lineTo(x+rr*.71,ZY-rr*.71);c.lineTo(sx+bs/2,sy+bs/2);c.closePath();c.fillStyle=rgba(col,.07);c.fill();}
    c.save();c.setLineDash([6,5]);line(c,[[sx-bs/2,sy+bs/2],[x-rr*.71,ZY-rr*.71]],rgba(col,.6),2);line(c,[[sx+bs/2,sy+bs/2],[x+rr*.71,ZY-rr*.71]],rgba(col,.6),2);c.restore();
    if(rr>2)lens(c,x,ZY,rr,alb,k,g,t,a);
    text(c,P('黑色素基因（示意）','Melanin gene (model)'),x,442,22,C.muted,'center');
    strip(c,alb?'CTGTCGT':'CTGACGT',x,452,alb?3:-1);
    if(k>=1){const v=k===1?clamp(g*2):1;c.save();c.globalAlpha*=v;text(c,alb?P('做不出黑色素','No melanin made'):P('做得出黑色素','Melanin made'),x,514,24,alb?MUT:C.green,'center');c.restore();}
    if(k>=2){const v=held?u:clamp(u*2);c.save();c.globalAlpha*=v;text(c,a.res[j],x,552,22,C.white,'center');c.restore();}
  });
}
const EYES=[{file:'eye_peacock_blue.png',name:P('藍孔雀','Blue peacock'),note:P('眼睛有色素','Pigmented eyes'),col:C.green},
 {file:'eye_peacock_white.png',name:P('白孔雀','White peacock'),note:P('眼睛也有色素','Also pigmented'),col:C.cyan},
 {file:'eye_sparrow_albino.png',name:P('白化麻雀','Albino sparrow'),note:P('沒有黑色素','No melanin'),col:MUT}];
function drawEyes(c,s,t){
  text(c,P('看眼睛分辨：是不是白化？','Check the eyes: albino or not?'),640,66,24,C.yellow,'center');
  EYES.forEach((e,i)=>{const x=450+i*190,y=226,r=82;
    c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.fillStyle='#0d1f19';c.fillRect(x-r,y-r,2*r,2*r);place(c,e.file,x-r,y-r,2*r,2*r);c.restore();
    circle(c,x,y,r,null,e.col,4);pulse(c,x,y,t+i*.4,e.col,24);
    text(c,e.name,x,y+r+38,22,C.white,'center');text(c,e.note,x,y+r+72,22,e.col,'center');});
  wrap(c,P('白化：全身做不出黑色素，連眼睛也沒有，透出血色而呈紅色。白孔雀的眼睛有色素，只有羽毛是白的，所以不是白化，是另一種突變（白變）。','Albinism: no melanin anywhere, not even in the eyes, so they look red. The white peacock\'s eyes are pigmented and only its feathers are white, so it is not albino but a different mutation (leucism).'),360,440,540,22,C.white,30);
}
const IMPACT=[
 {file:'sparrow_albino.png',title:P('白化麻雀','Albino sparrow'),tag:P('在野外：不利','Harmful'),col:MUT,text:P('太顯眼，容易被老鷹等天敵發現；眼睛也怕強光。','Easy for hawks to spot; bright light hurts its eyes.')},
 {file:'peacock_white.png',title:P('白孔雀','White peacock'),tag:P('被人類留下','Kept by people'),col:C.green,text:P('在野外一樣顯眼，但人們喜歡牠，特地飼養、繁殖。','Easy to spot too, but people like it and breed it.')},
 {file:'rbc_sickle.png',title:P('鐮形血球','Sickle cells (extra)'),tag:P('補充：看環境','Depends'),col:C.cyan,text:P('只帶一個鐮形基因的人，在瘧疾流行的地方，比較不容易得重症。','One sickle gene protects against malaria.')}];
function hawk(c,x,y,s=1,t=0){const f=Math.sin(t*2.2)*.5+Math.sin(t*.7)*.5;c.save();c.translate(x,y);c.rotate(.12*Math.sin(t*.9));c.scale(s,s);
  [-1,1].forEach(d=>{c.save();c.scale(d,1);const up=-10-6*f;c.beginPath();c.moveTo(2,-7);c.bezierCurveTo(14,-14,26,up-12,40,up-6);[[52,-9],[47,-3],[54,0],[47,4],[51,9],[42,9]].forEach(([a,b])=>c.lineTo(a,up+b));c.bezierCurveTo(30,up+14,16,9,3,9);c.closePath();
    const g=c.createLinearGradient(0,0,52,0);g.addColorStop(0,'#8a5a34');g.addColorStop(.6,'#b98553');g.addColorStop(1,'#4a2d1a');c.fillStyle=g;c.fill();c.strokeStyle='#f0d9b8';c.lineWidth=1.3;c.stroke();
    for(let i=0;i<4;i++)sline(c,[[12+i*8,mix(-6,up,i/4)+2],[13+i*8,mix(6,up+9,i/4)]],'rgba(50,28,14,.55)',1.4);c.restore();});
  c.beginPath();c.moveTo(-4,8);c.lineTo(-9,25);c.quadraticCurveTo(0,29,9,25);c.lineTo(4,8);c.closePath();c.fillStyle='#a06f43';c.fill();c.strokeStyle='#f0d9b8';c.lineWidth=1.2;c.stroke();sline(c,[[-7,20],[0,22],[7,20]],'#4a2d1a',2.4);
  ellipse(c,0,1,6,13,'#d9b588','#5b3a20',1.2);circle(c,0,-13,5,'#8a5a34','#f0d9b8',1);c.beginPath();c.moveTo(-2,-17);c.lineTo(0,-22);c.lineTo(2,-17);c.closePath();c.fillStyle=C.yellow;c.fill();c.restore();}
function drawImpact(c,s,t){
  const {k}=stageClock(s,t,3,5);s.shown=k;
  IMPACT.forEach((q,i)=>{const x=350+i*198,y=32,w=186,h=440,on=i===k;
    c.save();c.globalAlpha*=on?1:.55;D.round(c,x,y,w,h,14,on?rgba(q.col,.12):'rgba(11,26,21,.55)',on?q.col:C.edge);
    const r=place(c,q.file,x+8,y+10,w-16,150);
    if(i===0&&on){hawk(c,r.x+r.w*.74+10*Math.sin(t*.9),r.y+24+5*Math.sin(t*2),.62,t);pulse(c,r.x+r.w*.42,r.y+r.h*.42,t,MUT,18);}
    if(i===1&&on)pulse(c,r.x+r.w*.25,r.y+r.h*.3,t,C.green,18);
    if(i===2&&on)pulse(c,r.x+r.w*.3,r.y+r.h*.24,t,C.cyan,14);
    let yy=y+192;yy+=wrap(c,q.title,x+12,yy,w-40,22,C.white,28)-14;
    const pw=measure(c,q.tag,22)+28;pill(c,q.tag,x+w/2-pw/2,yy,{color:q.col,active:on,minX:x+4,maxX:x+w-4});
    wrap(c,q.text,x+12,yy+74,w-46,22,C.white,28);c.restore();});
  wrap(c,P('突變可能有害、有利，也可能沒有明顯影響；好不好，常常要看生活的環境。','A mutation may harm, help or make no clear difference; whether it is good often depends on where the organism lives.'),360,506,540,22,C.yellow,30);
}
function drawAlbino(c,s,t){drawAlbKey(c,s);panel(c,340,20,600,560);c.save();entrance(c,s,t,s.view+'|'+s.animal);if(s.view===1)drawZoom(c,s,t);else if(s.view===2)drawImpact(c,s,t);else drawCompare(c,s,t);c.restore();}
const ZOOM_TEXT=(a,k)=>[
  P(`把${a.hair[0]}和皮膚放大：每根${a.hair[0]}都從皮膚裡長出來，根部有會製造黑色素的細胞。`,`Zoom in: each ${a.hair[1].toLowerCase()} grows out of the skin, and at its root sit cells that make melanin.`),
  P('一般的動物：基因正常，細胞做出黑色素（褐色小顆粒），送進毛和皮膚。白化的動物：這個基因有一個地方改變了（橘色），做不出黑色素。','Normal animal: the gene works, and the cell makes melanin (brown grains) and passes it into hair and skin. Albino animal: one spot in this gene has changed (orange), so no melanin is made.'),
  P('有黑色素，毛和皮膚就是深色的；沒有黑色素，毛是白的，皮膚和眼睛透出血管的顏色，看起來粉紅。','With melanin, hair and skin are dark; without it, hair is white and the skin and eyes show the colour of the blood vessels, so they look pink.')][k];
const IMPACT_TEXT=[
  P('白化麻雀：在野外太顯眼，容易被天敵發現；沒有黑色素保護，眼睛也怕強光。這個突變在野外是不利的。','Albino sparrow: it stands out in the wild, so predators find it easily, and without melanin bright light hurts its eyes. In the wild this mutation is harmful.'),
  P('白孔雀：在野外一樣顯眼，但人們喜歡白色的孔雀，特地飼養、繁殖，所以被保留下來。人類也會利用突變，培育新品種。','White peacock: just as easy to spot in the wild, but people like white peafowl and breed them, so the mutation is kept. People also use mutations to breed new varieties.'),
  P('補充：鐮形血球的基因若只帶一個，在瘧疾流行的地方比較不容易得重症；兩個都帶，卻會得鐮形血球貧血症。同一個突變，好不好要看環境。','Extra: carrying one sickle-cell gene protects against severe malaria where malaria is common, yet two copies cause sickle-cell anaemia. Whether a mutation is good depends on the environment.')];

// ── Tab 2: gene and chromosome mutations ───────────────────────────────────
const HB='CTGACTCCTGAGGAGAAGTCT',HBI=10; // HBB codons 3–9; codon 6 GAG → GTG gives sickle-cell haemoglobin
const GENE_NAMES=[P('正常的血紅素基因','The normal haemoglobin gene'),P('一個字母換了','One letter changes'),P('血紅素跟著改變','The haemoglobin changes'),P('紅血球變成鐮刀形','Sickle-shaped red cells')];
const GENE_SHORT=[P('正常','Normal'),P('換一個字','One letter'),P('血紅素','Haemoglobin'),P('鐮刀形','Sickle')];
const CHR_NAMES=[P('正常：46 條','Normal: 46'),P('多了一條第 21 號','An extra chromosome 21'),P('為什麼會多一條？','Why is there an extra one?'),P('兩種突變比一比','The two kinds compared')];
const CHR_SHORT=[P('46 條','46'),P('47 條','47'),P('原因','Why'),P('比一比','Compare')];
function drawScaleKey(c,s,t){
  panel(c,20,20,300,560);
  text(c,P('突變有大有小','Big and small mutations'),36,52,22,C.yellow);
  rod(c,52,170,124,.42,CH,{w:18,seed:4});
  c.save();c.strokeStyle=C.yellow;c.lineWidth=2;c.strokeRect(40,126,24,22);c.restore();
  c.save();c.setLineDash([5,5]);line(c,[[64,126],[100,96]],rgba(C.yellow,.6),2);line(c,[[64,148],[100,146]],rgba(C.yellow,.6),2);c.restore();
  D.round(c,166,98,74,46,8,rgba(C.yellow,.16),C.yellow);
  helix(c,100,304,121,t*.8);
  text(c,'DNA',202,86,22,C.white,'center');
  text(c,P('基因','Gene'),203,176,22,C.yellow,'center');text(c,P('DNA 上的一段','a stretch of DNA'),203,206,22,C.white,'center');
  text(c,P('染色體','Chromosome'),30,270,22,C.white);
  const on=s.kind==='gene';
  [[286,136,'gene',P('基因突變','Gene mutation'),P('DNA 上的一小段改變，可能只差一個字母。例：鐮形血球','A small part of DNA changes, e.g. sickle cells.')],
   [432,144,'chrom',P('染色體突變','Chromosome mutation'),P('染色體的數目或結構改變。例：唐氏症','Chromosome number or shape changes, e.g. Down syndrome.')]].forEach(([y,h,key,title,desc])=>{const act=key===s.kind;
    D.round(c,30,y,280,h,10,act?rgba(C.yellow,.16):'rgba(11,26,21,.45)',act?C.yellow:C.edge);
    text(c,title,44,y+32,22,act?C.yellow:C.white);wrap(c,desc,44,y+64,240,22,C.white,28);D.hit(30,y,280,h,'kind',key);});
  return on;
}
// Red-cell outline in local coordinates: disc (g = 0) morphing into a crescent (g = 1); same point count both ways.
const NPT=44,RR=104,SR=172,SPAN=1.1,TH=66,SCY=132,TILT=-.24;
function cellPts(g){const o=[];
  for(let i=0;i<NPT;i++){const w=i/(NPT-1),ca=Math.PI+w*Math.PI,sa=-Math.PI/2+(w-.5)*2*SPAN;o.push([mix(RR*Math.cos(ca),SR*Math.cos(sa),g),mix(RR*Math.sin(ca),SCY+SR*Math.sin(sa),g)]);}
  for(let i=0;i<NPT;i++){const w=1-i/(NPT-1),ca=(i/(NPT-1))*Math.PI,sa=-Math.PI/2+(w-.5)*2*SPAN,sr=SR-TH*Math.sin(Math.PI*w);o.push([mix(RR*Math.cos(ca),sr*Math.cos(sa),g),mix(RR*Math.sin(ca),SCY+sr*Math.sin(sa),g)]);}
  return o;}
const HBD=(()=>{const R=rng(61),o=[],n=[14,17,17,14],at=[];let tries=0;
  while(at.length<62&&tries++<9000){const x=(R()*2-1)*90,y=(R()*2-1)*90;if(x*x+y*y<90*90&&at.every(p=>Math.hypot(p[0]-x,p[1]-y)>16))at.push([x,y]);}
  at.sort((a,b)=>a[1]-b[1]);let i=0;for(let f=0;f<4;f++){const row=at.slice(i,i+n[f]).sort((a,b)=>a[0]-b[0]);i+=n[f];row.forEach(([x,y],j)=>{const m=Math.max(1,row.length-1),a=-Math.PI/2+(j/m-.5)*2*SPAN*(.58+.2*Math.sin(Math.PI*(f+.5)/4)),w=.5+(a+Math.PI/2)/(2*SPAN),r=SR-TH*Math.sin(Math.PI*w)*(.17+.22*f);o.push({x,y,fx:r*Math.cos(a),fy:SCY+r*Math.sin(a),f,j,ph:R()*TAU});});}return o;})();
const hbArt=bad=>sprite('hb'+bad,18,18,g=>{g.translate(9,9);[[-2.9,-2.9],[2.9,-2.9],[-2.9,2.9],[2.9,2.9]].forEach(([x,y])=>circle(g,x,y,4,radial(g,x,y,4,bad?[[0,'#ffe2bd'],[.5,MUT],[1,'#c2570f']]:[[0,'#fff1ec'],[.5,'#ffc0b6'],[1,'#d97f7a']]),bad?'#6d2c06':'#7a2430',.9));},4);
// dots: null = no haemoglobin drawn, 0 = normal, up to 1 = all changed
function redCell(c,g,t,dots,cx=640,cy=302,s=1){
  const pts=cellPts(g),path=new Path2D();pts.forEach((p,i)=>i?path.lineTo(...p):path.moveTo(...p));path.closePath();
  c.save();c.translate(cx,cy);c.scale(s,s);c.rotate(TILT*g);
  c.fillStyle='#d2404d';c.fill(path);c.save();c.clip(path);
  // rounded rim, light from the upper left
  [[46,.10],[30,.12],[16,.16],[7,.22]].forEach(([w,a])=>{c.strokeStyle=`rgba(92,12,28,${a})`;c.lineWidth=w;c.stroke(path);});
  c.save();c.translate(5,7);c.strokeStyle='rgba(255,176,164,.42)';c.lineWidth=9;c.stroke(path);c.restore();
  if(g<1){c.save();c.globalAlpha*=1-g;const d=c.createRadialGradient(6,8,4,0,0,60);d.addColorStop(0,'rgba(240,142,136,.85)');d.addColorStop(.55,'rgba(206,66,78,.55)');d.addColorStop(.85,'rgba(128,20,38,.30)');d.addColorStop(1,'rgba(128,20,38,0)');circle(c,0,0,60,d,null);c.restore();}
  c.restore();c.strokeStyle='#5c1520';c.lineWidth=2.6/Math.sqrt(s);c.stroke(path);
  if(dots!=null){const link=smooth(g/.7);
    const at=HBD.map(d=>[mix(d.x+2.4*Math.sin(t*1.6+d.ph),d.fx,link),mix(d.y+2.4*Math.cos(t*1.3+d.ph),d.fy,link)]);
    if(link>.45)for(let f=0;f<4;f++){const fib=at.filter((_,i)=>HBD[i].f===f);c.save();c.globalAlpha*=clamp((link-.45)/.4);sline(c,fib,'rgba(92,30,4,.7)',8);sline(c,fib,'#f9a45c',5);c.restore();}
    const z=mix(9,7,link);at.forEach(([x,y],i)=>{const q=clamp(dots*1.6-i/HBD.length*.6);if(q<1)c.drawImage(hbArt(false),x-z,y-z,2*z,2*z);if(q>0){c.save();c.globalAlpha*=q;c.drawImage(hbArt(true),x-z,y-z,2*z,2*z);c.restore();}});}
  c.restore();
}
function drawGene(c,s,t){
  const q=stageClock(s,t,4,6),{k,u,held}=q;s.shown=k;const g=pace(q,k===2?2.5:1.7,1.4);
  text(c,P('血紅素基因的一小段（真實序列）','Part of the haemoglobin gene (real sequence)'),640,56,22,C.muted,'center');
  const w=24,gap=3,x0=640-(HB.length*(w+gap)-gap)/2,tx=x0+HBI*(w+gap)+w/2;
  D.round(c,x0-9,72,HB.length*(w+gap)-gap+18,38,12,'rgba(142,197,214,.16)',null);sline(c,[[x0-4,109],[x0+HB.length*(w+gap)+1,109]],'rgba(142,197,214,.65)',4);
  [...HB].forEach((ch,i)=>{if(i===HBI&&k>=1)return;tile(c,x0+i*(w+gap),76,ch,C.white,w,30);});
  if(k>=1){const out=k===1?smooth(g/.3):1,inn=k===1?smooth((g-.3)/.45):1,v=k===1?smooth(g/.3):1;
    c.save();c.globalAlpha*=v;arrow(c,tx,136,tx,114,MUT,3);const pw=measure(c,'A → T',22)+28;pill(c,P('A → T','A → T'),tx-pw/2,138,{color:MUT,active:true});c.restore();
    if(out<1){c.save();c.globalAlpha*=1-out;tile(c,tx-w/2,76-12*out,'A',C.white,w,30);c.restore();}
    if(inn>0){c.save();c.globalAlpha*=clamp(inn*2);glow(c,tx,91,26,MUT,.45);tile(c,tx-w/2,mix(140,76,inn),'T',MUT,w,30);c.restore();}
    if(k===1&&inn>=1)pulse(c,tx,91,t,MUT,18);}
  if(k<=2){
    redCell(c,k===2?smooth((g-.3)/.7):0,t,k===2?clamp(g/.32):0);
    const cap=k===2?P('缺氧時，改變的血紅素黏成一長條（橘色），把紅血球拉成鐮刀形。','With little oxygen the changed haemoglobin (orange) sticks into long strands and pulls the cell into a sickle.'):P('紅血球：裡面裝滿血紅素（小圓點），負責運送氧。','A red blood cell is full of haemoglobin (dots), which carries oxygen.');
    wrap(c,cap,640,478,540,22,k===2?C.yellow:C.white,30,'center');
  }else{
    place(c,'rbc_normal.png',356,212,276,220);place(c,'rbc_sickle.png',648,212,276,220);
    text(c,P('正常：圓盤狀','Normal discs'),494,204,22,C.green,'center');text(c,P('鐮刀形','Sickle-shaped'),786,204,22,MUT,'center');
    [P('① 很硬、容易破 → 貧血','① Stiff and fragile → anaemia'),P('② 容易卡在微血管 → 疼痛、器官受傷','② Gets stuck in capillaries → pain, organ damage'),P('③ 隱性遺傳疾病：鐮形血球貧血症','③ A recessive disease: sickle-cell anaemia')].forEach((p,i)=>{const v=held?clamp(u*2-i*.3):clamp(u*3-i*.4);c.save();c.globalAlpha*=v;text(c,p,372,462+i*32,22,C.white);c.restore();});
    text(c,P('只改了一個字母！','Just one letter changed!'),640,566,24,C.yellow,'center');
  }
}
// Karyotype (female, 44+XX) with room for a third chromosome 21. Sizes as in the human-inheritance unit.
const CHR=[[249,.5],[242,.39],[198,.46],[190,.26],[182,.27],[171,.35],[159,.38],[145,.31],[138,.32],[134,.3],[135,.39],[133,.27],[114,.15],[107,.16],[102,.17],[90,.4],[83,.29],[80,.22],[59,.45],[64,.43],[47,.25],[51,.27]];
const XC=[156,.39],KS=.4,KROWS=[[0,5],[5,12],[12,18],[18,23]];
const KARYO=(()=>{const out=[];let top=84;
  KROWS.forEach(([a,b])=>{const ids=[];for(let i=a;i<b;i++)ids.push(i);const spec=i=>i<22?CHR[i]:XC;
    const ups=ids.map(i=>spec(i)[0]*KS*spec(i)[1]),dns=ids.map(i=>spec(i)[0]*KS*(1-spec(i)[1]));
    const cy=top+Math.max(...ups),bottom=cy+Math.max(...dns),x0=640-((ids.length-1)*74)/2;
    ids.forEach((i,j)=>out.push({i,x:x0+j*74,y:cy,L:spec(i)[0]*KS,cen:spec(i)[1],label:i<22?String(i+1):'XX',ly:bottom+26,top:cy-spec(i)[0]*KS*spec(i)[1]}));
    top=bottom+44;});return out;})();
function drawKaryo(c,s,t,k,g){
  const extra=k===1?smooth(g*1.1):1;
  text(c,k===0?P('46 條＝23 對（女生 44＋XX）','46 = 23 pairs (female, 44+XX)'):P('47 條：第 21 號有三條','47: three copies of chromosome 21'),640,56,24,k===0?C.white:C.yellow,'center');
  KARYO.forEach(q=>{const is21=q.i===20,sh=is21&&k>=1?8*extra:0,dim=k>=1&&!is21?mix(1,.62,extra):1;   // both chromosomes of a pair carry the same bands
    rod(c,q.x-8-sh,q.y,q.L,q.cen,CH,{seed:q.i*2+1,alpha:dim});rod(c,q.x+8-sh,q.y,q.L,q.cen,CH,{seed:q.i*2+1,alpha:dim});
    text(c,q.label,q.x,q.ly,22,is21&&k>=1?C.yellow:C.muted,'center');});
  const q=KARYO[20];if(k<1)return;
  const ex=mix(900,q.x+16,extra),ey=mix(110,q.y,extra)-70*Math.sin(Math.PI*extra),big=mix(2.6,1,extra);
  glow(c,ex,ey,mix(48,30,extra),MUT,.35+.15*Math.sin(t*3));c.save();c.translate(ex,ey);c.scale(big,big);rod(c,0,0,q.L,q.cen,MUT,{seed:q.i*2+1,rot:.8*(1-extra)});c.restore();
  const v=clamp((extra-.85)/.15);if(v>0){c.save();c.globalAlpha*=v;c.strokeStyle=C.yellow;c.lineWidth=2.5;c.beginPath();c.roundRect(q.x-34,q.top-8,68,q.ly+10-q.top+8,10);c.stroke();c.restore();}
}
// A cell pulled into two: one outline around both halves and the neck, until they part.
function twoCells(c,x1,x2,y,r,e1,e2){const d=x2-x1,lim=2*r+14;if(d>=lim){cellBody(c,x1,y,r,r,e1);cellBody(c,x2,y,r,r,e2);return;}
  const u=clamp(d/lim),h=r*Math.sqrt(1-u*u),p=new Path2D();p.arc(x1,y,r,0,TAU);p.moveTo(x2+r,y);p.arc(x2,y,r,0,TAU);
  const n=new Path2D(),q=r*.5*u;n.moveTo(x1+q,y-r*Math.sqrt(1-.25*u*u));n.quadraticCurveTo((x1+x2)/2,y-h*.75,x2-q,y-r*Math.sqrt(1-.25*u*u));n.lineTo(x2-q,y+r*Math.sqrt(1-.25*u*u));n.quadraticCurveTo((x1+x2)/2,y+h*.75,x1+q,y+r*Math.sqrt(1-.25*u*u));n.closePath();p.addPath(n);
  c.save();c.lineJoin='round';c.strokeStyle=e1;c.lineWidth=5;c.stroke(p);c.fillStyle='#38584f';c.fill(p);c.clip(p);const g=c.createRadialGradient((x1+x2)/2-r*.4,y-r*.4,4,(x1+x2)/2,y,r+d/2);g.addColorStop(0,'rgba(140,176,162,.6)');g.addColorStop(1,'rgba(30,54,46,.45)');c.fillStyle=g;c.fillRect(x1-r,y-r,d+2*r,2*r);
  const R=rng(9);for(let i=0;i<70;i++)circle(c,mix(x1-r,x2+r,R()),y-r+R()*2*r,.8+R()*1.4,'rgba(235,240,220,.13)',null);c.restore();}
// A point part of the way along a path of points.
function along(pts,m){const ls=pts.slice(1).map((p,i)=>Math.hypot(p[0]-pts[i][0],p[1]-pts[i][1]));let d=clamp(m)*ls.reduce((a,b)=>a+b,0),i=0;while(i<ls.length-1&&d>ls[i])d-=ls[i++];const f=ls[i]?d/ls[i]:0;return[mix(pts[i][0],pts[i+1][0],f),mix(pts[i][1],pts[i+1][1],f)];}
function drawWhy(c,s,t,g){
  const p1=clamp(g/.44),p2=smooth(span(g,.44,.58)),p3=span(g,.62,1),L=58,seed=41,bob=i=>1.2*Math.sin(t*1.4+i*2);
  const chr=(x,y,i,o={})=>rod(c,x,y+bob(i)-L*.25*(o.k||1),L*(o.k||1),.25,CH,{w:o.w||12,seed,...o});
  text(c,P('形成配子的細胞（只畫第 21 號）','A cell making gametes (only chromosome 21 shown)'),640,56,22,C.muted,'center');
  // parent outline stays as a faint memory while the real cell divides
  c.save();c.globalAlpha*=.4*smooth(span(p1,.35,.8));cellBody(c,520,150,58,58,C.edge,.7);[506,534].forEach((x,i)=>chr(x,150,i,{alpha:.5}));c.restore();
  const pull=smooth(span(p1,.08,.42)),part=smooth(span(p1,.3,.62)),go=smooth(span(p1,.56,1));
  const ax=mix(520-52*part,430,go),bx=mix(520+52*part,610,go),y=mix(150,306,go),r=mix(mix(58,50,part),48,go);
  if(go>.5){c.save();c.globalAlpha*=clamp((go-.5)*2);arrow(c,488,205,452,250,C.muted,3);arrow(c,552,205,588,250,C.muted,3);c.restore();}
  if(part<=0)cellBody(c,520,150,58,58,C.edge);else twoCells(c,ax,bx,y,r,go>.6?MUT:C.edge,C.edge);
  const c1=[mix(506,ax-14,pull),y],c2=[mix(534,ax+14,pull),y];
  // spindle fibres: both copies are drawn to the same end
  const sp=smooth(span(p1,0,.1))*(1-smooth(span(p1,.42,.6)));if(sp>0){c.save();c.globalAlpha*=sp;const lx=520-54-34*part,rx=520+54+34*part;[-30,-15,0,15,30].forEach(h=>{c.beginPath();c.moveTo(lx,150);c.quadraticCurveTo(520,150+h*1.5,rx,150);c.strokeStyle='rgba(242,236,217,.38)';c.lineWidth=1.4;c.stroke();});[c1,c2].forEach(p=>line(c,[[lx,150],[p[0],p[1]]],C.yellow,1.8));circle(c,lx,150,4,C.yellow,null);circle(c,rx,150,4,C.yellow,null);c.restore();}
  chr(...c1,0);chr(...c2,1);
  c.save();c.globalAlpha*=smooth(span(p1,.8,1));text(c,P('兩條沒有分開','Did not separate'),430,384,22,MUT,'center');text(c,P('少了一條','None'),610,384,22,C.muted,'center');c.restore();
  if(p2>0){c.save();c.globalAlpha*=p2;text(c,P('另一個正常的配子','A normal gamete'),mix(850,830,p2),238,22,C.white,'center');cellBody(c,830,306,48,48,C.edge);chr(830,306,2);text(c,P('（一條）','(one copy)'),830,384,22,C.muted,'center');c.restore();}
  if(p3>0){const a=smooth(p3/.35),m=smooth(span(p3,.2,.85));c.save();c.globalAlpha*=a;arrow(c,484,342,586,426,C.white,3);arrow(c,790,346,684,430,C.white,3);glow(c,634,466,74,MUT,.22+.06*Math.sin(t*2.4));cellBody(c,634,466,56,56,C.yellow);c.restore();
    c.save();c.globalAlpha*=a;const sm=Math.sin(Math.PI*m),k=mix(1,.92,m)-.45*sm,left=along([[430,306],[486,343],[584,424],[634,466]],m),right=along([[830,306],[788,348],[686,428],[634,466]],m);
    [[left,-14,-22],[left,14,0],[right,0,22]].forEach(([p,from,to],i)=>chr(p[0]+mix(from,to,m)*(1-.35*sm),p[1],i+3,{k,w:Math.round(12-4*sm)}));c.restore();
    c.save();c.globalAlpha*=smooth(span(p3,.7,1));text(c,P('受精卵：三條 → 唐氏症','Zygote: three copies → Down syndrome'),634,552,22,C.yellow,'center');c.restore();}
}
function drawCompareScale(c,s,t,g){
  D.round(c,352,76,280,380,14,'rgba(11,26,21,.55)',C.edge);D.round(c,648,76,280,380,14,'rgba(11,26,21,.55)',C.edge);
  text(c,P('基因突變','Gene mutation'),492,114,24,C.yellow,'center');text(c,P('染色體突變','Chromosome mutation'),788,114,22,C.yellow,'center');
  helix(c,372,612,160,Math.PI-1.25-148*TAU/80+.25*Math.sin(t*.9),15,80,{gap:8,w:3,bad:520,badU:1});c.save();c.setLineDash([5,4]);line(c,[[516,176],[506,192]],rgba(MUT,.8),2);line(c,[[524,176],[534,192]],rgba(MUT,.8),2);c.restore();
  strip(c,'CCTGTGG',492,194,4);pulse(c,520,209,t,MUT,16);
  text(c,P('只改一個字母','One letter changes'),492,268,22,C.white,'center');text(c,P('例：鐮形血球','e.g. sickle cells'),492,302,22,C.muted,'center');
  const bend=smooth(g*1.3);redCell(c,0,t,null,428,380,.44);c.save();c.globalAlpha*=smooth(g*2);arrow(c,482,380,512,380,MUT,3);redCell(c,bend,t,null,566,380,mix(.44,.36,bend));c.restore();
  [-38,0,38].forEach((dx,i)=>{const v=i===2?smooth(g*1.4):1;if(i===2)glow(c,788+dx,250,70,MUT,.18*v);rod(c,788+dx+(1-v)*60,230+1.5*Math.sin(t*1.3+i),150,.25,i===2?MUT:CH,{w:24,seed:41,alpha:v,rot:(1-v)*.3});});
  text(c,P('多了一整條','One extra chromosome'),788,376,22,C.white,'center');text(c,P('上面有兩百多個基因','with over 200 genes'),788,408,22,C.muted,'center');text(c,P('例：唐氏症','e.g. Down syndrome'),788,440,22,C.muted,'center');
  wrap(c,P('染色體突變一次改變很多基因；基因突變只改一小段，但改到重要的地方，一樣會造成嚴重的疾病。','A chromosome mutation changes many genes at once; even a one-letter gene mutation can cause serious disease.'),640,494,540,22,C.white,30,'center');
}
function drawChrom(c,s,t){const q=stageClock(s,t,4,7),{k}=q;s.shown=k;const g=pace(q,k===2?2.5:1.7,1.3);
  if(k<=1)drawKaryo(c,s,t,k,g);else if(k===2)drawWhy(c,s,t,g);else drawCompareScale(c,s,t,g);}
function drawScale(c,s,t){drawScaleKey(c,s,t);panel(c,340,20,600,560);c.save();entrance(c,s,t,s.kind);if(s.kind==='gene')drawGene(c,s,t);else drawChrom(c,s,t);c.restore();}
const GENE_TEXT=[
  P('紅血球裡裝滿血紅素，負責運送氧。上面是製造血紅素的基因其中一小段：DNA 上 A、T、C、G 的排列順序，就是遺傳訊息。','Red blood cells are full of haemoglobin, which carries oxygen. Above is a small part of the gene for haemoglobin: the order of A, T, C and G in DNA is the inherited information.'),
  P('這一段只有一個字母改變：A 變成 T。DNA 上一小段的改變，叫做基因突變。','Only one letter changes: A becomes T. A change in a small part of the DNA is a gene mutation.'),
  P('照著改變的基因做出來的血紅素不一樣：缺氧時會黏成一長條，把紅血球拉長、變形。','Haemoglobin made from the changed gene is different: with little oxygen it sticks into long strands that stretch and bend the cell.'),
  P('紅血球變成鐮刀形：很硬、容易破，造成貧血；還會卡在微血管，讓身體疼痛、器官受傷。這就是鐮形血球貧血症，一種隱性遺傳疾病。','The red cells become sickle-shaped: stiff and fragile, causing anaemia, and they get stuck in capillaries, causing pain and organ damage. This is sickle-cell anaemia, a recessive genetic disease.')];
const CHR_TEXT=[
  P('這是一個女生體細胞的染色體圖譜：46 條，兩兩成對，共 23 對。','This is the karyotype of a female body cell: 46 chromosomes in 23 pairs.'),
  P('唐氏症的人，第 21 號染色體有三條，體細胞共 47 條。染色體的數目或結構改變，叫做染色體突變。','In Down syndrome there are three copies of chromosome 21, 47 chromosomes in all. A change in the number or structure of chromosomes is a chromosome mutation.'),
  P('大多是形成卵或精子時，第 21 號染色體沒有分開，一個配子拿到兩條；它和正常的配子（一條）受精，受精卵就有三條。','Usually chromosome 21 fails to separate while an egg or sperm forms, so one gamete gets two copies; when it joins a normal gamete (one copy), the zygote has three.'),
  P('基因突變可能只改一個字母；染色體突變卻是一整條，第 21 號上就有兩百多個基因，所以會影響身體很多地方。','A gene mutation may change one letter; a chromosome mutation involves a whole chromosome, and chromosome 21 carries over 200 genes, so many parts of the body are affected.')];

// ── Tab 3: causes, and whether the change is passed on ─────────────────────
const CAUSES=[{name:P('紫外線','Ultraviolet (UV)'),sub:P('陽光裡就有','in sunlight'),col:'#a78bfa',phrase:P('太陽的紫外線','Sunlight\'s UV')},
 {name:P('X 光等輻射','X-rays, radiation'),sub:P('照射太多','too much of it'),col:C.white,phrase:P('X 光等輻射','Radiation such as X-rays')},
 {name:P('某些化學物質','Some chemicals'),sub:P('例：香菸的煙','e.g. in smoke'),col:'#9fb3a6',phrase:P('香菸的煙裡的化學物質','A chemical in cigarette smoke')},
 {name:P('自然發生','By chance'),sub:P('複製 DNA 時抄錯','a DNA copying slip'),col:C.yellow,phrase:P('細胞複製 DNA 時抄錯','A copying slip as the cell copied its DNA')}];
const CAUSE_NAMES=[P('DNA 改變了','The DNA changes'),P('細胞分裂','The cell divides'),P('受精','Fertilization'),P('下一代','The next generation')];
const CAUSE_SHORT=[P('改變','Change'),P('分裂','Divide'),P('受精','Fertilize'),P('下一代','Next gen.')];
function causeIcon(c,i,x,y,s=1,t=0){c.save();c.translate(x,y);c.scale(s,s);
  if(i===0){glow(c,0,0,26,C.yellow,.35);for(let k=0;k<10;k++){const a=k*TAU/10+t*.25,l=k%2?17:21;c.beginPath();c.moveTo(Math.cos(a-.16)*12,Math.sin(a-.16)*12);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.lineTo(Math.cos(a+.16)*12,Math.sin(a+.16)*12);c.closePath();c.fillStyle='#ffc93c';c.fill();}circle(c,0,0,11.5,radial(c,0,0,12,[[0,'#fffbe0'],[.6,C.yellow],[1,'#f2a51c']]),'#d98a12',1.2);}
  else if(i===1){circle(c,0,0,18,radial(c,0,0,20,[[0,'#fff6a8'],[.6,C.yellow],[1,'#d9a91a']]),C.ink,2);c.fillStyle=C.ink;for(let k=0;k<3;k++){const a=-Math.PI/2+k*TAU/3;c.beginPath();c.arc(0,0,14.5,a-.52,a+.52);c.arc(0,0,4.6,a+.52,a-.52,true);c.closePath();c.fill();}circle(c,0,0,2.8,C.ink,null);}
  else if(i===2){   // a burning cigarette and its smoke
    c.save();c.translate(0,12);c.rotate(-.16);const g=c.createLinearGradient(0,-4.5,0,4.5);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#c9c3b2');c.fillStyle=g;c.fillRect(-11,-4.5,26,9);c.fillStyle='#d99a52';c.fillRect(-22,-4.5,12,9);c.fillStyle='#8d8a84';c.fillRect(15,-4.2,4,8.4);c.fillStyle='#ff6a2b';c.fillRect(18,-3.8,3.4,7.6);c.strokeStyle=C.ink;c.lineWidth=1.3;c.strokeRect(-22,-4.5,43.4,9);c.restore();glow(c,20,8,8,'#ff6a2b',.5+.3*Math.sin(t*3));
    for(let k=0;k<3;k++){const v=mod(t*.22+k/3);circle(c,19-v*12+4*Math.sin(v*7+k),3-v*26,2.5+v*5.5,`rgba(200,212,204,${.5*(1-v)*clamp(v*6)})`,null);}}
  else{[-12,0,12].forEach((dx,k)=>{const bad=k===1;sline(c,[[dx,-8],[dx,8]],bad?MUT:'#dcd3b4',3);D.round(c,dx-5,-16,10,10,2.5,C.white,C.ink);D.round(c,dx-5,6,10,10,2.5,bad?MUT:'#8ec5d6',C.ink);});sline(c,[[-20,-17],[20,-17]],C.white,2.4);sline(c,[[-20,17],[20,17]],'#8ec5d6',2.4);}
  c.restore();}
function drawCauseKey(c,s,t){
  panel(c,20,20,300,560);
  text(c,P('突變的原因','Causes of mutation'),36,52,22,C.yellow);
  CAUSES.forEach((q,i)=>{const y=70+i*92,on=i===s.cause;
    D.round(c,30,y,280,84,10,on?rgba(C.yellow,.16):'rgba(11,26,21,.45)',on?C.yellow:C.edge);
    causeIcon(c,i,64,y+42,1,t);text(c,q.name,100,y+34,22,on?C.yellow:C.white);text(c,q.sub,100,y+66,22,C.muted);D.hit(30,y,280,84,'cause',i);});
  wrap(c,P('紫外線、輻射和某些化學物質，會讓突變更容易發生。','UV, radiation and some chemicals make mutations more likely.'),36,466,250,22,C.white,28);
  circle(c,44,549,8,MUT,C.ink,1.5);text(c,P('DNA 改變的地方','DNA changed here'),60,556,22,C.white);
}
// Layout of the right panel
const SOMA={x:352,y:72,w:290,h:228},GERM={x:654,y:72,w:274,h:228},CLOSE={x:352,y:314,w:576,h:254};
const SKIN=(()=>{const o=[],x0=SOMA.x+15;for(let r=0;r<4;r++)for(let j=0;j<6;j++)o.push({x:x0+j*44+(r%2?31:11)+9,y:SOMA.y+42+r*36});return o;})();
const SKIN_HIT=[2,3,8,9],GC=[[712,162],[791,162],[870,162]],EGGP=[470,386],EGR=44;
const SPM=[[704,352],[812,336],[704,404],[812,388]];
const KID=(()=>{const o=[];for(let r=0;r<2;r++)for(let j=0;j<6;j++)o.push({x:664+j*44+(r?14:-8),y:506+r*38});return o;})();
// One cell of a tissue sheet. Neighbours share their corners, so the sheet has no gaps.
function sheetCell(c,x,y,mark){const W=22,H=12,j=(a,b)=>{const q=Math.sin(Math.round(a)*12.9+Math.round(b)*78.2)*43758.5;return(q-Math.floor(q)-.5)*7;};
  const v=[[0,-2*H],[W,-H],[W,H],[0,2*H],[-W,H],[-W,-H]].map(([a,b])=>[x+a+j(x+a,y+b),y+b+j(y+b,x+a)*.7]),n=v.length;
  c.beginPath();for(let i=0;i<=n;i++){const a=v[i%n],b=v[(i+1)%n],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],p=[mix(m[0],x,.05),mix(m[1],y,.05)];i?c.quadraticCurveTo(mix(a[0],x,.05),mix(a[1],y,.05),...p):c.moveTo(...p);}c.closePath();
  c.fillStyle=radial(c,x,y,28,mark?[[0,'#ffe2c4'],[.6,'#eeb083'],[1,'#c47c4e']]:[[0,'#f6d3c1'],[.6,'#dda58f'],[1,'#b1776a']]);c.fill();c.strokeStyle='#6a3f3a';c.lineWidth=1.8;c.stroke();}
const skinSheet=()=>sprite('sheet',SOMA.w,SOMA.h,g=>{g.translate(-SOMA.x,-SOMA.y);g.beginPath();g.roundRect(SOMA.x+2,SOMA.y+2,SOMA.w-4,186,[12,12,4,4]);g.clip();g.fillStyle='#5b3532';g.fillRect(SOMA.x,SOMA.y,SOMA.w,SOMA.h);
  for(let r=-1;r<5;r++)for(let j=-2;j<8;j++)sheetCell(g,SOMA.x+15+j*44+(mod(r,2)?31:11)+9,SOMA.y+42+r*36,false);
  for(let i=0;i<4;i++){g.beginPath();for(let x=SOMA.x;x<=SOMA.x+SOMA.w;x+=5)g[x===SOMA.x?'moveTo':'lineTo'](x,SOMA.y+4+i*4+1.8*Math.sin(x/11+i*2));g.strokeStyle=i%2?'#d9b49c':'#f3dcc8';g.lineWidth=4;g.stroke();}
  g.beginPath();g.moveTo(SOMA.x,300);for(let x=SOMA.x;x<=SOMA.x+SOMA.w;x+=5)g.lineTo(x,250+4*Math.sin(x/13));g.lineTo(SOMA.x+SOMA.w,300);g.closePath();g.fillStyle='#8d4a48';g.fill();});
const gonadWall=()=>sprite('gonad',GERM.w,GERM.h,g=>{g.translate(-GERM.x,-GERM.y);g.beginPath();g.roundRect(GERM.x+2,GERM.y+2,GERM.w-4,186,[12,12,4,4]);g.clip();const bg=g.createLinearGradient(0,GERM.y,0,GERM.y+190);bg.addColorStop(0,'#1b2f35');bg.addColorStop(1,'#4d3a48');g.fillStyle=bg;g.fillRect(GERM.x,GERM.y,GERM.w,190);
  for(let i=0;i<4;i++){const x=GERM.x+18+i*79;g.beginPath();g.moveTo(x-24,216);g.bezierCurveTo(x-16,170,x-10,120,x-3,88);g.bezierCurveTo(x+10,120,x+16,170,x+24,216);g.closePath();g.fillStyle='rgba(190,140,150,.34)';g.fill();ellipse(g,x,196,8,6,'rgba(120,98,170,.7)',null);}
  const y=x=>212+4*Math.sin((x-GERM.x)/40);const m=[];for(let x=GERM.x-4;x<=GERM.x+GERM.w+4;x+=6)m.push([x,y(x)]);sline(g,m,'#e9b9a8',5);sline(g,m.map(([a,b])=>[a,b+8]),'#a86a66',4);for(let i=0;i<5;i++)ellipse(g,GERM.x+30+i*56,230,15,4,'rgba(168,106,102,.8)',null);
  sline(g,m.map(([a,b])=>[a,b+30]),'#c23f4c',7);});
function germCell(c,x,y,mark,r=30){circle(c,x,y,r,radial(c,x,y,r,[[0,'#f3e6d6'],[.6,'#c9ab9f'],[1,'#8d6f70']]),mark?MUT:'#e9d3c4',2.4);nucleus(c,x,y,r*.46,mark);if(mark)glow(c,x,y,r*1.1,MUT,.28);}
// The hazard at the skin or gonad: a small sun, X-ray source, cigarette or copying slip, and what it sends out.
function hazard(c,s,t,tx,ty,box,g){
  const i=s.cause,ix=box.x+box.w-34,iy=48;causeIcon(c,i,ix,iy,1.05,t);if(i===3)return;
  rays(c,i,ix-(i===2?-18:12),iy+(i===2?0:10),tx,ty,smooth(g/.45),t,1);}
function rays(c,i,x0,y0,x1,y1,v,t,s){if(v<=0)return;const L=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/L,ny=(x1-x0)/L;
  if(i===0)[-1,0,1].forEach(k=>{const pts=[];for(let q=0;q<=60;q++){const w=q/60*v,o=(k*9*(1-.6*w)+4.5*Math.sin(w*L/9/s-t*9))*s;pts.push([mix(x0,x1,w)+nx*o,mix(y0,y1,w)+ny*o]);}sline(c,pts,'rgba(167,139,250,.28)',7*s);sline(c,pts,'#c4b1ff',2.4*s);});
  else if(i===1)[-1,0,1].forEach(k=>{const p=[x0+nx*k*8*s,y0+ny*k*8*s],e=[mix(p[0],x1+nx*k*3*s,v),mix(p[1],y1+ny*k*3*s,v)];line(c,[p,e],'rgba(242,236,217,.25)',6*s);c.save();c.setLineDash([12*s,8*s]);c.lineDashOffset=-t*60*s;line(c,[p,e],C.white,2.4*s);c.restore();});
  else for(let k=0;k<11;k++){const w=mod(k/11+t*.12);if(w>v)continue;const o=Math.sin(w*6+k*1.7)*12*s*(1-w*.7),x=mix(x0,x1,w)+nx*o,y=mix(y0,y1,w)+ny*o;circle(c,x,y,(9-4*w)*s,'rgba(190,204,196,.16)',null);molecule(c,x,y,.55*s,t+k);}}
function molecule(c,x,y,s,r){c.save();c.translate(x,y);c.rotate(r*.6);c.scale(s,s);[[-7.8,0],[7.8,0]].forEach(([dx])=>{c.beginPath();for(let i=0;i<6;i++)c.lineTo(dx+9*Math.cos(i*TAU/6+Math.PI/6),9*Math.sin(i*TAU/6+Math.PI/6));c.closePath();c.fillStyle='rgba(214,226,218,.4)';c.fill();c.strokeStyle='#dfe9e2';c.lineWidth=2.4;c.stroke();});c.restore();}
// Close-up of the DNA in the nucleus that was hit.
function dnaClose(c,s,t,g){const R=CLOSE,i=s.cause,cx=640,cy=R.y+146,hit=smooth(span(g,.5,.72));
  D.round(c,R.x,R.y,R.w,R.h,16,'#14242b',C.yellow);c.save();c.beginPath();c.roundRect(R.x+1,R.y+1,R.w-2,R.h-2,15);c.clip();
  const bg=c.createRadialGradient(cx,cy,30,cx,cy,330);bg.addColorStop(0,'rgba(120,102,176,.42)');bg.addColorStop(1,'rgba(60,48,100,.1)');c.fillStyle=bg;c.fillRect(R.x,R.y,R.w,R.h);
  if(i===3){copySlip(c,t,g,cx,cy);}
  else{const per=232,x0=R.x-8,ph=Math.PI/2-1.25-(cx-x0)*TAU/per+.1*Math.sin(t*.8);
    helix(c,x0,R.x+R.w+8,cy,ph+Math.PI/2+.0,58,per,{gap:21.7,w:8,bad:cx,badU:hit});
    rays(c,i,R.x+R.w-70,R.y-6,cx+6,cy-14,smooth(span(g,.12,.55)),t,1.7);
    if(i===2&&hit>0){c.save();c.globalAlpha*=hit;molecule(c,cx+20,cy-2,1.25,.4);c.restore();}
    const fl=Math.sin(Math.PI*span(g,.5,.8));if(fl>0){glow(c,cx,cy,80,'#ffe9b0',.6*fl);for(let k=0;k<9;k++){const a=k*TAU/9+.3,q=26+34*fl;line(c,[[cx+Math.cos(a)*q*.7,cy+Math.sin(a)*q*.7],[cx+Math.cos(a)*q,cy+Math.sin(a)*q]],C.yellow,3);}}
    if(hit>=1)pulse(c,cx,cy,t,MUT,34);}
  c.restore();text(c,'DNA',R.x+20,R.y+34,22,C.white);
}
// Copying: a new strand is built letter by letter against the old one; one wrong letter goes in.
const OLD_STRAND='TACGGATCTA',NEW_STRAND='ATGCTTAGAT';   // the fifth new letter should be C
function copySlip(c,t,g,cx,cy){const n=OLD_STRAND.length,w=46,x0=cx-(n*w)/2,done=smooth(span(g,.05,.9))*n,big=(x,y,ch,fill)=>{D.round(c,x-17,y-20,34,40,8,fill,C.ink);c.save();c.font=MONO(26);c.fillStyle=C.ink;c.textAlign='center';c.textBaseline='middle';c.fillText(ch,x,y+1);c.restore();};
  sline(c,[[x0-14,cy-48],[x0+n*w+14,cy-48]],C.white,7);sline(c,[[x0-14,cy+48],[x0-14+Math.max(1,(done/n)*(n*w+20)),cy+48]],'#8ec5d6',7);
  const px=x0+Math.min(done,n-.2)*w+8;c.save();c.globalAlpha*=1-smooth(span(g,.86,1));ellipse(c,px,cy+4,48,74,radial(c,px,cy,74,[[0,'rgba(150,222,178,.55)'],[1,'rgba(70,140,104,.45)']]),'rgba(178,240,200,.7)',2);c.restore();
  for(let i=0;i<n;i++){const x=x0+(i+.5)*w,v=clamp(done-i),bad=i===4;big(x,cy-24,OLD_STRAND[i],C.white);if(v<=0)continue;const e=smooth(v);c.save();c.globalAlpha*=clamp(v*3);
    if(bad&&e>=1)glow(c,x,cy+24,36,MUT,.5);big(x+(1-e)*30,cy+24+(1-e)*54,NEW_STRAND[i],bad?MUT:'#b5dbe6');c.restore();}
  if(done>5){const x=x0+4.5*w,v=clamp(done-5);pulse(c,x,cy+24,t,MUT,24);c.save();c.globalAlpha*=v;text(c,P('抄錯了','A slip!'),x,cy+88,22,C.yellow,'center');c.restore();}
}
// A cell on its way to becoming two; nothing is drawn outside v = 0…1.
function splitting(c,p,q,v){const e=smooth(v),x1=p.x,y1=p.y,x2=mix(p.x,q.x,e),y2=mix(p.y,q.y,e),r=mix(19,17,e);c.save();c.globalAlpha*=clamp(v*5);
  [[x1,y1],[x2,y2]].forEach(([x,y])=>circle(c,x,y,r+2.4,'#6a3f3a',null));const L=Math.hypot(x2-x1,y2-y1);if(L<44)sline(c,[[x1,y1],[x2,y2]],'#eeb083',Math.max(2,2*r*(1-smooth(L/44))));
  [[x1,y1],[x2,y2]].forEach(([x,y])=>{circle(c,x,y,r,radial(c,x,y,r,[[0,'#ffe2c4'],[.6,'#eeb083'],[1,'#c98455']]),null);nucleus(c,x,y,7,true);});c.restore();}
// Cleavage inside the egg's coat: 2 cells, 4 cells, then a ball of many.
const EMB=[[396,524,[[-.42,.03,.56],[.42,-.03,.56]]],[487,524,[[-.4,-.38,.46],[.4,-.36,.46],[-.38,.42,.46],[.42,.4,.46]]],[578,524,[[-.5,-.4,.36],[.02,-.6,.36],[.5,-.36,.36],[-.6,.2,.36],[.6,.22,.36],[-.24,.58,.36],[.32,.56,.36],[0,0,.4]]]];
function cleavage(c,i,mark,a,t){const [x,y,cells]=EMB[i],r=36;c.save();c.globalAlpha*=a;circle(c,x,y,r+3,'rgba(244,150,196,.16)','#f9b3d6',2);
  cells.forEach(([dx,dy,q],k)=>{const cx=x+dx*r+.5*Math.sin(t+k),cy=y+dy*r+.5*Math.cos(t*.9+k),R=q*r;circle(c,cx,cy,R,radial(c,cx,cy,R,[[0,'#f3cbc0'],[.6,'#c98a96'],[1,'#814a62']]),'#f7c3d4',1.2);nucleus(c,cx,cy,i===0?6.4:i===1?6:5.2,mark);});c.restore();}
function drawCause(c,s,t){
  drawCauseKey(c,s,t);panel(c,340,20,600,560);c.save();entrance(c,s,t,s.cause+s.where);
  const q=stageClock(s,t,4,5.5),{k}=q;s.shown=k;const g=pace(q,2.4,1.3),germ=s.where==='germ',tgt=germ?{x:GC[0][0],y:GC[0][1]}:SKIN[SKIN_HIT[0]];
  [[SOMA,!germ],[GERM,germ]].forEach(([b])=>D.round(c,b.x,b.y,b.w,b.h,14,'rgba(11,26,21,.45)',null));
  c.save();c.globalAlpha*=germ?.72:1;c.drawImage(skinSheet(),SOMA.x,SOMA.y,SOMA.w,SOMA.h);
  // the hit skin cell divides twice; its copies take the places of cells beside it
  const hit=k>0||g>.62,born=n=>k>1?1:k<1?0:n===1?span(g,.05,.45):span(g,.52,.95),mk=[hit?1:0,born(1),born(2),born(3)];
  SKIN.forEach((p,i)=>{const n=SKIN_HIT.indexOf(i),on=!germ&&n>=0&&mk[n]>=1;if(on){sheetCell(c,p.x,p.y,true);glow(c,p.x,p.y,20,MUT,.3);}nucleus(c,p.x,p.y,7.5,on);});
  if(!germ&&k===1)[[0,1],[0,2],[1,3]].forEach(([a,b])=>{const v=mk[b];if(v>0&&v<1)splitting(c,SKIN[SKIN_HIT[a]],SKIN[SKIN_HIT[b]],v);});
  c.restore();
  c.save();c.globalAlpha*=germ?1:.72;c.save();c.translate(0,2*GERM.y+188);c.scale(1,-1);c.drawImage(gonadWall(),GERM.x,GERM.y,GERM.w,GERM.h);c.restore();   // supply side on top, hollow of the tubule below
  GC.forEach(([x,y],i)=>germCell(c,x,y+.8*Math.sin(t*1.2+i),germ&&i===0&&hit));c.restore();
  const close=k===0?smooth(g/.12):k===1?1-smooth(g/.14):0;
  if(close>0){const b=germ?GERM:SOMA;c.save();c.globalAlpha*=close*.75;c.setLineDash([6,5]);line(c,[[tgt.x-9,tgt.y+8],[b.x+14,CLOSE.y]],C.yellow,2);line(c,[[tgt.x+9,tgt.y+8],[b.x+b.w-14,CLOSE.y]],C.yellow,2);c.restore();}
  [[SOMA,P('體細胞（例：皮膚）','Body cells (skin)'),!germ],[GERM,P('生殖細胞（睪丸、卵巢）','Germ cells (gonads)'),germ]].forEach(([b,lab,on])=>{c.beginPath();c.roundRect(b.x,b.y+188,b.w,b.h-188,[0,0,14,14]);c.fillStyle='#0f211b';c.fill();D.round(c,b.x,b.y,b.w,b.h,14,null,on?C.yellow:C.edge);text(c,lab,b.x+b.w/2,b.y+b.h-12,22,on?C.yellow:C.muted,'center');});
  if(close>0){c.save();c.globalAlpha*=close;if(k===0)hazard(c,s,t,tgt.x,tgt.y,germ?GERM:SOMA,g);dnaClose(c,s,t,k===0?g:1);c.restore();}
  if(k===0){if(hit)pulse(c,tgt.x,tgt.y,t,C.yellow,14);c.restore();return;}
  // one germ cell makes four sperm: round first, then a tail grows. A changed cell passes the change to half of them.
  const low=k<3?50:50*(1-smooth(g/.22)),src=(q=>[q[0],q[1]-low])(germ?GC[0]:GC[1]),spMark=j=>germ&&(j===0||j===2),show=k===1?smooth(span(g,.1,.26)):1,fert=k===2?g:k>2?1:0;
  c.save();c.translate(0,low);   // sits lower until the next generation needs the space below
  c.save();c.globalAlpha*=show;text(c,P('精子','Sperm'),672,387,22,SPERM,'right');c.restore();
  c.save();if(k===1){c.beginPath();c.rect(340,-60,600,640);c.rect(GERM.x,GERM.y+188-low,GERM.w,GERM.h-188);c.clip('evenodd');}   // they leave behind the label
  SPM.forEach((p,j)=>{if(k>=2&&j===0)return;const v=k===1?smooth(span(g,.14+j*.05,.62+j*.05)):1,m=k===1?smooth(span(g,.58+j*.04,.88+j*.04)):1;if(v<=0)return;
    spermCell(c,mix(src[0],p[0],v)+1.5*Math.sin(t+j),mix(src[1],p[1],v)+1.5*Math.cos(t*.8+j),Math.PI,mix(.75,1,v),t,{mark:spMark(j),grow:m,seed:j*1.7,a:clamp(v*5)});});c.restore();
  // the egg waits with one polar body, second division stopped at metaphase; the sperm's entry finishes it
  const swim=smooth(span(fert,0,.42)),inn=smooth(span(fert,.4,.52)),pb2=smooth(span(fert,.5,.66)),meet=smooth(span(fert,.66,.92)),mark=germ,[ex,ey]=EGGP;
  c.save();c.globalAlpha*=show;text(c,P('卵','Egg'),ex-64,ey+8,22,EGG,'right');
  if(k>1&&germ&&meet>=1)glow(c,ex,ey,70,MUT,.18);
  ovum(c,ex,ey,EGR,{pb:1+pb2,spindle:1-smooth(span(fert,.46,.56)),core:cc=>{if(fert<=.44)return;const a=smooth(span(fert,.46,.6)),mx=mix(30,7,meet),fx=mix(20,-7,meet),fy=mix(-26,0,meet),one=smooth(span(fert,.9,1));
    if(one<1){cc.save();cc.globalAlpha*=1-one;nucleus(cc,fx,fy,8.5,false,smooth(span(fert,.54,.68)));nucleus(cc,mx,mix(2,0,meet),mix(5.5,9.5,smooth(span(fert,.48,.66))),mark,a);cc.restore();}
    if(one>0)nucleus(cc,0,0,13,mark,one);}});
  c.restore();
  if(k===2&&inn<1){const a=[SPM[0][0],SPM[0][1]],e=[ex+EGR*1.02,ey+2],b=[mix(a[0],e[0],swim),mix(a[1],e[1],swim)-24*Math.sin(Math.PI*swim)];spermCell(c,b[0]-inn*18,b[1],Math.PI-.12*Math.cos(Math.PI*swim),mix(1,.8,swim),t*1.5,{mark:spMark(0),grow:1-.4*inn,a:1-inn});}
  const zy=k>2?1:smooth(span(fert,.86,1));if(k>1&&zy>0){c.save();c.globalAlpha*=zy;text(c,P('受精卵','Zygote'),ex+64,ey+38,22,C.white);c.restore();}
  c.restore();
  if(k===3){c.save();c.globalAlpha*=smooth(span(g,.16,.28));text(c,P('下一代：受精卵分裂出全身的細胞','Next generation: every cell comes from the zygote'),640,472,22,C.muted,'center');c.restore();
    EMB.forEach((_,i)=>{const a=smooth(span(g,.2+i*.14,.36+i*.14));if(a>0)cleavage(c,i,germ,a,t);if(i&&a>0){c.save();c.globalAlpha*=a;arrow(c,EMB[i][0]-52,524,EMB[i][0]-41,524,C.muted,3);c.restore();}});
    KID.forEach((p,i)=>{const a=smooth(span(g,.62+(i%6)*.04,.76+(i%6)*.04));if(a>0){c.save();c.globalAlpha*=a;sheetCell(c,p.x,p.y,germ);nucleus(c,p.x,p.y,7.5,germ);c.restore();}});
    const a=smooth(span(g,.58,.7));if(a>0){c.save();c.globalAlpha*=a;arrow(c,619,524,631,524,C.muted,3);c.restore();}}
  c.restore();
}
const CAUSE_TEXT=(s,k)=>{const q=CAUSES[s.cause],germ=s.where==='germ';
  return[
   germ?P(`${q.phrase[0]}，讓睪丸裡一個會形成精子的細胞，DNA 改變了（橘點）。卵巢裡形成卵的細胞也一樣可能發生。`,`${q.phrase[1]} changed the DNA of one sperm-making cell in the testes (orange dot). The same can happen in egg-making cells in the ovaries.`)
       :P(`${q.phrase[0]}，讓一個皮膚細胞的 DNA 改變了（橘點）。${s.cause===0?'紫外線照不進身體裡面，所以照不到生殖細胞。':''}`,`${q.phrase[1]} changed the DNA of one skin cell (orange dot).${s.cause===0?' UV cannot reach inside the body, so it cannot reach germ cells.':''}`),
   germ?P('這個細胞形成精子時，改變也被複製下來：一部分精子帶著改變（橘點），一部分沒有。','As this cell makes sperm, the change is copied: some sperm carry it (orange dot) and some do not.')
       :P('這個皮膚細胞分裂，新的皮膚細胞也帶著同樣的改變；但是形成精子的細胞沒有改變，做出的精子都正常。','The skin cell divides and its new cells carry the same change; but the sperm-making cells are unchanged, so all the sperm are normal.'),
   germ?P('如果剛好是帶著改變的精子受精，受精卵就帶有這個突變；若是別的精子受精，就不會。','If a sperm carrying the change fertilizes the egg, the zygote has the mutation; if another sperm does, it does not.')
       :P('精子和卵受精，受精卵沒有這個改變。','Sperm and egg meet, and the zygote does not have the change.'),
   germ?P('受精卵分裂出全身的細胞，每個細胞都帶有這個突變：生殖細胞的突變可能遺傳給下一代。','The zygote divides into all the cells of the body, and every one carries the mutation: a germ-cell mutation can be passed on.')
       :P('下一代全身的細胞都沒有這個改變：體細胞的突變不會遺傳。不過皮膚細胞的突變累積太多，可能變成皮膚癌，所以要防曬。','None of the next generation\'s cells has the change: body-cell mutations are not inherited. But too many mutations in skin cells can lead to skin cancer, so protect your skin from the sun.')][k];};

// ── Tab 4: carriers, genetic diseases and counselling ──────────────────────
const FAM_NAMES=[P('爸媽都是帶因者 Aa','Both parents are carriers (Aa)'),P('形成配子：A、a 分開','Gametes: A and a separate'),P('精卵隨機結合','Random fertilization'),P('小牛的四種可能','Four possible calves')];
const FAM_SHORT=[P('爸媽','Parents'),P('配子','Gametes'),P('受精','Fertilize'),P('小牛','Calves')];
const KIDS=[['A','A'],['A','a'],['a','A'],['a','a']];
const PAR=[{x:352,label:P('爸爸','Father'),col:SPERM,gx:[462,570],flip:true},{x:648,label:P('媽媽','Mother'),col:EGG,gx:[748,858],flip:false}];
const KX=[415,565,715,865],GY=216,KY=256,HEAD=[0,0,.43,.6];
function chip(c,x,y,letter,fill,size=30){D.round(c,x-size/2,y-size/2,size,size,7,fill,C.ink);c.save();c.font=MONO(Math.max(22,Math.round(size*.78)));c.fillStyle=C.ink;c.textAlign='center';c.textBaseline='middle';c.fillText(letter,x,y+1);c.restore();}
// A gamete that carries one allele: a sperm with a large head, or an egg in its coat with one polar body.
function gamete(c,x,y,letter,col,r=24,{t=0,ang=Math.PI,k=1,pb=1,a=1}={}){if(a<=0)return;c.save();c.globalAlpha*=a;const s=r*k/24;
  if(col===SPERM)spermCell(c,x,y,ang,s*1.5,t,{grow:.44,seed:x*.02});else ovum(c,x,y,r*k*.98,{pb});
  c.font=MONO(Math.max(22,28*k));c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=5;c.strokeStyle=col===SPERM?'rgba(6,40,52,.9)':'rgba(64,22,44,.9)';c.strokeText(letter,x,y+1);c.fillStyle=C.white;c.fillText(letter,x,y+1);c.restore();}
function pairChips(c,x,y,items,size=30,gap=4){const list=items[0][0]==='A'||items[1][0]!=='A'?items:[items[1],items[0]];const w=2*size+gap;list.forEach(([l,col],i)=>chip(c,x-w/2+size/2+i*(size+gap),y,l,col,size));}
function dashed(c,x,y,w,h,label){c.save();c.setLineDash([8,6]);D.round(c,x,y,w,h,12,'rgba(11,26,21,.35)',rgba(C.muted,.5));c.restore();if(label)text(c,label,x+w/2,y+h/2+8,22,C.muted,'center');}
function drawCarrierKey(c,s){
  panel(c,20,20,300,560);
  text(c,P('白化基因','The albinism gene'),36,52,22,C.yellow);
  chip(c,50,90,'A',C.white,30);text(c,P('正常的基因（顯性）','Normal (dominant)'),74,98,22,C.green);
  chip(c,50,132,'a',C.white,30);text(c,P('突變的基因（隱性）','Mutated (recessive)'),74,140,22,MUT);
  [['AA',P('灰黑色','Dark grey'),null,'buffalo_calf_dark.png'],['Aa',P('灰黑色','Dark grey'),P('帶因者','carrier'),'buffalo_calf_dark.png'],['aa',P('白化','Albino'),null,'buffalo_calf_albino.png']].forEach(([g,lab,sub,file],i)=>{const y=162+i*96;
    D.round(c,30,y,280,88,10,'rgba(11,26,21,.45)',g==='aa'?rgba(MUT,.7):C.edge);
    pairChips(c,70,y+44,[[g[0],C.white],[g[1],C.white]],28);place(c,file,106,y+8,84,72);
    text(c,lab,198,sub?y+36:y+52,22,g==='aa'?MUT:C.white);if(sub)text(c,sub,198,y+68,22,C.cyan);});
  D.round(c,30,456,280,120,10,'rgba(85,233,255,.08)',rgba(C.cyan,.65));
  text(c,P('帶因者','Carrier'),44,484,22,C.cyan);
  wrap(c,P('帶有隱性的突變基因，自己卻沒有表現出來。','Has the recessive allele but does not show it.'),44,512,240,22,C.white,26);
}
function drawFamily(c,s,t){
  const q=stageClock(s,t,4,5),{k}=q;s.shown=k;const g=pace(q,k===2?2.5:1.9,k===1?1.4:1.3),CY=KY+118;
  PAR.forEach(p=>{D.round(c,p.x,32,280,148,14,'rgba(11,26,21,.55)',rgba(p.col,.7));
    drawIn(c,'buffalo_cow.png',fitRect('buffalo_cow.png',p.x+8,38,160,136,HEAD),{crop:HEAD,flip:p.flip,alpha:k>=2?.55:1});
    text(c,p.label,p.x+222,66,22,p.col,'center');
    c.save();c.globalAlpha*=k>1?.35:k===1?mix(1,.35,smooth(g*3)):1;chip(c,p.x+204,110,'A',C.white,32);chip(c,p.x+240,110,'a',C.white,32);c.restore();
    text(c,P('帶因者','Carrier'),p.x+222,160,22,C.cyan,'center');});
  if(k>=1){c.save();c.globalAlpha*=k===1?smooth(g*2.4):1;text(c,P('精子','Sperm'),PAR[0].gx[0]-34,GY+8,22,SPERM,'right');text(c,P('卵','Eggs'),PAR[1].gx[0]-34,GY+8,22,EGG,'right');c.restore();}
  if(k===0){PAR.forEach((p,j)=>{const u=mod(t*.5+j*.5);c.save();c.beginPath();c.roundRect(p.x+182-u*6,88-u*5,80+u*12,44+u*10,14);c.strokeStyle=rgba(p.col,.9*(1-u));c.lineWidth=3;c.stroke();c.restore();});dashed(c,420,GY-26,480,52,P('形成配子時，A 和 a 會怎樣？','What happens to A and a?'));}
  else PAR.forEach(p=>['A','a'].forEach((l,j)=>{const v=k===1?smooth(span(g,j*.14,.62+j*.14)):1,m=k===1?smooth(span(g,.56+j*.14,.84+j*.14)):1,from=[p.x+204+j*36,110],to=[p.gx[j],GY],x=mix(from[0],to[0],v),y=mix(from[1],to[1],v)-14*Math.sin(Math.PI*v);
    if(m<1){c.save();c.globalAlpha*=1-m;if(v<1)line(c,[from,[x,y]],rgba(p.col,.35),2);chip(c,x,y,l,p.col,30);c.restore();}
    if(m>0)gamete(c,to[0],to[1],l,p.col,24,{t,a:m,k:mix(.7,1,m)});}));
  const fly=[];
  KX.forEach((x,i)=>{const [fs,fe]=KIDS[i],rec=fs==='a'&&fe==='a',het=fs!==fe;
    if(k<2){dashed(c,x-68,KY,136,264,P('？','?'));return;}
    D.round(c,x-68,KY,136,264,14,'rgba(11,26,21,.55)',k===3&&rec?rgba(MUT,.8):C.edge);
    const v=k===2?span(g,i*.13,.61+i*.13):1,sx=PAR[0].gx[fs==='A'?0:1],ex=PAR[1].gx[fe==='A'?0:1],dom1=fs==='A'||fe!=='A';
    // the egg settles in the card, the sperm swims down to it and goes in: a zygote with both alleles
    const eg=smooth(span(v,0,.42)),sw=smooth(span(v,.05,.62)),inn=smooth(span(v,.6,.76)),two=smooth(span(v,.74,1)),up=k===3?smooth(span(g,i*.06,.42+i*.06)):0;
    const zy=(cc)=>{const ox=mix(ex,x,eg),oy=mix(GY,CY,eg),R=mix(24,42,eg);if(v<=0)return;cc.save();cc.globalAlpha*=(1-up);
      if(inn<=0)gamete(cc,ox,oy,fe,EGG,R,{t,a:clamp(v*8)});else ovum(cc,ox,oy,R*.98,{pb:1+two});cc.restore();
      if(inn>0){const sS=dom1?-17:17,yy=mix(CY,KY+26,up);chip(cc,x+mix(0,-sS,two),yy,fe,EGG,30);cc.save();cc.globalAlpha*=inn;chip(cc,x+sS*mix(.4,1,two),mix(yy-26*(1-two),yy,two),fs,SPERM,30);cc.restore();}
      if(inn<1){const tx=x,ty=CY-58,px=mix(sx,tx,sw),py=mix(GY,ty,sw),ang=mix(Math.PI,Math.PI/2,smooth(sw*1.4));gamete(cc,px,py+inn*22,fs,SPERM,24,{t:t*1.4,ang,k:mix(1,.92,sw),a:clamp(v*8)*(1-inn)});}};
    if(v<1&&v>0)fly.push(zy);else zy(c);
    if(k===3){const a=smooth(span(g,.3+i*.08,.62+i*.08));if(rec&&a>.9)glow(c,x,KY+110,74,MUT,.22+.08*Math.sin(t*3));
      place(c,rec?'buffalo_calf_albino.png':'buffalo_calf_dark.png',x-62,KY+50,124,120,{alpha:a});
      c.save();c.globalAlpha*=a;text(c,rec?P('白化','Albino'):P('灰黑色','Dark grey'),x,KY+208,22,rec?MUT:C.white,'center');text(c,het?P('帶因者 1/4','carrier 1/4'):'1/4',x,KY+244,22,het?C.cyan:C.muted,'center');c.restore();}
    else text(c,P('？','?'),x,KY+224,26,C.muted,'center');
  });
  fly.forEach(f=>f(c));   // travelling gametes pass in front of every card
  if(k===3)text(c,P('灰黑色：白化＝3：1','Dark grey : albino = 3 : 1'),640,560,24,C.yellow,'center');
  else text(c,P('精子帶的是青色，卵帶的是粉紅色。','Cyan came in the sperm, pink in the egg.'),640,560,22,C.muted,'center');
}
const COUNSEL_NAMES=[P('人類的遺傳疾病','Human genetic diseases'),P('隱性遺傳疾病','Recessive diseases'),P('染色體異常','A chromosome change'),P('遺傳諮詢','Genetic counselling')];
const COUNSEL_SHORT=[P('疾病','Diseases'),P('隱性','Recessive'),P('染色體','Chromosome'),P('諮詢','Counselling')];
const DISEASES=[
 {name:P('白化症','Albinism'),tag:P('隱性遺傳','Recessive'),text:P('做不出黑色素：皮膚、毛髮很白，怕強光。','No melanin: pale skin and hair.'),rec:true},
 {name:P('鐮形血球貧血症','Sickle cells'),tag:P('隱性遺傳','Recessive'),text:P('紅血球變成鐮刀形，容易破。','Red cells bend into sickles and break.'),rec:true},
 {name:P('地中海型貧血','Thalassaemia'),tag:P('隱性遺傳','Recessive'),text:P('血紅素做得不夠；臺灣較常見。','Low haemoglobin; common in Taiwan.'),rec:true},
{name:P('唐氏症','Down syndrome'),tag:P('染色體多一條','Chromosomes'),text:P('第 21 號染色體有三條。','Three copies of chromosome 21.'),rec:false}];
function diseaseIcon(c,i,x,y,t){
  if(i===0){   // an eye without melanin: pale lashes, light iris with blood showing through
    c.save();const lid=new Path2D();lid.moveTo(x-30,y+2);lid.bezierCurveTo(x-14,y-20,x+14,y-20,x+30,y);lid.bezierCurveTo(x+14,y+17,x-14,y+18,x-30,y+2);c.save();c.translate(0,0);ellipse(c,x,y,33,23,'#f6cfc0',null);c.restore();c.fillStyle='#fdf6f0';c.fill(lid);c.save();c.clip(lid);circle(c,x,y-1,13.5,radial(c,x,y-1,14,[[0,'#f3b4b4'],[.55,'#c9b3cf'],[1,'#8f9fc4']],0,0),'#7d86ab',1.4);for(let k=0;k<16;k++){const a=k*TAU/16;line(c,[[x+Math.cos(a)*6,y-1+Math.sin(a)*6],[x+Math.cos(a)*12,y-1+Math.sin(a)*12]],'rgba(255,255,255,.45)',1);}circle(c,x,y-1,5.4,'#9c2f3b',null);circle(c,x-4,y-6,2.6,'#ffffff',null);c.fillStyle='rgba(120,60,60,.18)';c.fillRect(x-32,y-22,64,9);c.restore();c.strokeStyle='#b97a6c';c.lineWidth=2;c.stroke(lid);
    for(let k=0;k<8;k++){const u=k/7,px=mix(x-24,x+25,u),py=y-3-11.5*Math.sin(Math.PI*u);line(c,[[px,py],[px+(u-.5)*9,py-8]],'#fff8ea',1.8);}c.restore();}
  else if(i===1){redCell(c,1,t,null,x,y+2,.21);}
  else if(i===2){   // small, pale red cells
    [[-15,-9,12],[13,-13,9.5],[-3,13,10.5],[18,10,11.5]].forEach(([dx,dy,r],k)=>{const px=x+dx,py=y+dy+.8*Math.sin(t+k);circle(c,px,py,r,radial(c,px,py,r,[[0,'#fdeae6'],[.5,'#f7cfca'],[.72,'#e2878a'],[1,'#b9505b']],0,0),'#7a2a33',1.4);});}
  else[-15,0,15].forEach((dx,k)=>rod(c,x+dx,y-9,46,.25,k===2?MUT:CH,{w:11,seed:41}));
}
// Counselling step pictures (about 150 × 38): a family tree, a blood sample with chromosomes, one child in four.
function counselIcon(c,i,x,y,v,t){const man=(px,py,on)=>{c.beginPath();c.roundRect(px-7,py-7,14,14,2);c.fillStyle=on?MUT:C.deep;c.fill();c.strokeStyle=C.white;c.lineWidth=2;c.stroke();},lady=(px,py,on)=>circle(c,px,py,7.5,on?MUT:C.deep,C.white,2);
  if(i===0){const cx=x+78;line(c,[[cx-24,y+8],[cx+24,y+8]],C.muted,2);line(c,[[cx,y+8],[cx,y+20],[cx-38,y+20],[cx-38,y+26]],C.muted,2);line(c,[[cx,y+20],[cx+38,y+20],[cx+38,y+26]],C.muted,2);line(c,[[cx,y+20],[cx,y+26]],C.muted,2);man(cx-24,y+8);lady(cx+24,y+8);lady(cx-38,y+32);man(cx,y+32,v>.6);lady(cx+38,y+32);}
  else if(i===1){const tx=x+34;c.save();c.translate(tx,y+20);c.rotate(.18);c.beginPath();c.roundRect(-7,-17,14,37,[2,2,7,7]);c.fillStyle='rgba(242,236,217,.18)';c.fill();c.save();c.clip();const h=mix(0,24,clamp(v));c.fillStyle='#c9303f';c.fillRect(-7,20-h,14,h);c.restore();c.strokeStyle=C.white;c.lineWidth=2;c.stroke();D.round(c,-9,-22,18,8,3,'#a78bfa',C.ink);c.restore();
    arrow(c,x+56,y+20,x+74,y+20,C.cyan,3);const mx=x+104;line(c,[[mx+14,y+31],[mx+26,y+41]],C.muted,5);circle(c,mx,y+18,20,'#16332b',C.white,2.5);[-9,0,9].forEach((d,k)=>rod(c,mx+d,y+12,22,.3,CH,{w:6,seed:41,alpha:clamp(v*2-k*.3)}));}
  else{for(let k=0;k<4;k++){const px=x+24+k*36,on=k===3&&v>.6;const col=on?MUT:'#9fb8ad';circle(c,px,y+9,7,col,C.ink,1.2);c.beginPath();c.moveTo(px-12,y+38);c.quadraticCurveTo(px-12,y+18,px,y+18);c.quadraticCurveTo(px+12,y+18,px+12,y+38);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle=C.ink;c.lineWidth=1.2;c.stroke();if(on)pulse(c,px,y+22,t,MUT,14);}}
}
function drawCounsel(c,s,t){
  const {k,u,held}=stageClock(s,t,4,6);s.shown=k;const g=held?u:clamp(u*1.4);
  DISEASES.forEach((q,i)=>{const x=352+(i%2)*294,y=34+Math.floor(i/2)*170,on=(k===1&&q.rec)||(k===2&&!q.rec),a=k===0?clamp(g*2.2-i*.3):(k===3?.5:on?1:.45);
    c.save();c.globalAlpha*=a;D.round(c,x,y,282,160,12,on?rgba(C.yellow,.12):'rgba(11,26,21,.55)',on?C.yellow:C.edge);
    diseaseIcon(c,i,x+42,y+52,t);text(c,q.name,x+82,y+42,22,on?C.yellow:C.white);text(c,q.tag,x+82,y+74,22,q.rec?MUT:C.cyan);
    wrap(c,q.text,x+16,y+108,236,22,C.white,26);c.restore();});
  if(k===1||k===2){const v=held?u:clamp(u*2),p=k===1?P('爸媽都是帶因者（Aa × Aa）→ 孩子 1/4','Aa × Aa → 1/4 each child'):P('大多不是從爸媽遺傳來的','Usually not inherited'),w=measure(c,p,22)+28;
    c.save();c.globalAlpha*=v;pill(c,p,932-w,370,{color:k===1?MUT:C.cyan,active:true,minX:470});c.restore();}
  const on3=k===3;c.save();c.globalAlpha*=k===3?1:.55;
  text(c,P('遺傳諮詢','Genetic counselling'),360,414,24,on3?C.cyan:C.white);
  [[P('① 家族病史','① History'),P('家裡有沒有人得過遺傳疾病','Any genetic disease in the family?')],
   [P('② 做檢查','② Tests'),P('婚前健康檢查、產前檢查','Before marriage or in pregnancy')],
   [P('③ 推算機率','③ The chances'),P('說明風險，討論怎麼準備','Explain the risk and how to prepare')]].forEach(([h,d],i)=>{const x=352+i*196,v=on3?clamp(g*2-i*.35):1;
    D.round(c,x,428,184,148,12,on3&&v>=1?rgba(C.cyan,.12):'rgba(11,26,21,.55)',on3&&v>0?C.cyan:C.edge);
    text(c,h,x+12,458,22,C.cyan);if(490+wrap(c,d,x+12,490,156,22,C.white,26)<=544)counselIcon(c,i,x+14,528,v,t);if(i<2)arrow(c,x+184,500,x+196,500,on3?C.cyan:C.edge,3);});
  c.restore();
}
function drawCarrier(c,s,t){drawCarrierKey(c,s);panel(c,340,20,600,560);c.save();entrance(c,s,t,s.view);if(s.view===1)drawCounsel(c,s,t);else drawFamily(c,s,t);c.restore();}
const FAM_TEXT=[
  P('水牛爸爸、媽媽都是灰黑色，基因型都是 Aa：A 讓牠們做得出黑色素，突變的 a 藏在身上沒有表現，所以牠們是帶因者。','Both buffalo parents are dark grey and Aa: A lets them make melanin, while the mutated a is carried but not shown. They are carriers.'),
  P('形成精子和卵時，成對的 A 和 a 分開：每個精子、每個卵只帶一個，帶 A 或帶 a 的機率各一半。','When sperm and eggs form, the pair separates: each sperm or egg carries A or a, half and half.'),
  P('精子和卵隨機結合，有四種機率相同的組合：AA、Aa、aA、aa。','Sperm and egg meet at random, giving four equally likely combinations: AA, Aa, aA and aa.'),
  P('只有 aa 的小牛做不出黑色素，是白化，機率 1/4；Aa 的小牛看起來正常，但和爸媽一樣是帶因者。所以兩隻灰黑色的水牛，也可能生出白化小牛。','Only an aa calf cannot make melanin and is albino, with chance 1/4; Aa calves look normal but are carriers like their parents. So two dark grey buffalo can have an albino calf.')];
const COUNSEL_TEXT=[
  P('由突變造成、可以從爸媽遺傳給孩子的疾病，叫做遺傳疾病。這裡是幾個例子。','Diseases caused by mutations that can pass from parents to children are genetic diseases. Here are a few examples.'),
  P('白化症、鐮形血球貧血症、地中海型貧血都是隱性遺傳疾病：爸媽都是帶因者時看起來都正常，孩子仍有 1/4 的機率得病。','Albinism, sickle-cell anaemia and thalassaemia are recessive: two carrier parents look healthy, yet each child has a 1/4 chance of the disease.'),
  P('唐氏症是第 21 號染色體多了一條，大多不是從爸媽遺傳來的，而是形成卵或精子時染色體沒有分開；媽媽年紀越大，機率越高。產前檢查可以檢查胎兒的染色體。','Down syndrome is an extra chromosome 21. It is usually not inherited but happens when chromosomes fail to separate as an egg or sperm forms; the chance rises with the mother\'s age. Prenatal tests can check the baby\'s chromosomes.'),
  P('遺傳諮詢：醫師依家族病史和檢查結果，推算孩子得到遺傳疾病的機率，說明可以怎麼準備，再由家人自己決定。','Genetic counselling: a doctor uses the family history and test results to work out the chance of a genetic disease and explains the options; the family then decides.')];

// ── tabs ───────────────────────────────────────────────────────────────────
const tabs=[
{id:'albino',title:P('小水牛怎麼是白的？','Why is the calf white?'),sub:P('突變與白化','Mutation and albinism'),
 hook:P('水牛媽媽全身灰黑，生下的小水牛卻是粉白色的，眼睛的顏色也很淡。牠是曬太陽曬白的嗎？還是身上少了什麼？','The mother buffalo is dark grey, yet her calf is pinkish white with very pale eyes. Did the sun bleach it, or is something missing from its body?'),
 body:P('先選一種動物「比一比」，找出白化的線索；再「放大看」毛和皮膚裡的黑色素；最後想想，這個突變是好是壞。','Pick an animal and compare to find the clues of albinism; then zoom in on the melanin in hair and skin; finally, think about whether the mutation helps or harms.'),
 reading:P('白化：控制黑色素的基因發生突變，身體做不出黑色素。毛、皮膚很白；皮膚和眼睛透出血管的顏色，所以常看起來粉紅。沒有黑色素擋光，白化的動物和人都怕強光、視力較差。人類也有白化症，要特別防曬、保護眼睛。\n\n補充：白色不一定是白化。白孔雀的眼睛還有顏色，只有羽毛缺少色素，是另一種突變（白變）。封面的白老虎做不出橘色的色素，但黑色條紋還在、眼睛是藍色的，也是一種突變，不是白化。\n\n補充：人類也會利用突變。用輻射或化學物質讓作物發生突變，再從中挑出產量高、抗病的新品種，叫做誘變育種。','Albinism: a gene for melanin is mutated, so the body cannot make melanin. Hair and skin are very pale, and the skin and eyes show the colour of the blood vessels, so they often look pink. Without melanin to block light, albino animals and people are sensitive to bright light and see less well. People with albinism need extra sun protection for their skin and eyes.\n\nExtra: white is not always albino. A white peacock\'s eyes still have colour and only its feathers lack pigment: a different mutation (leucism). The white tiger on the cover cannot make orange pigment, but its black stripes remain and its eyes are blue: also a mutation, but not albinism.\n\nExtra: people use mutations too. Crops are exposed to radiation or chemicals to cause mutations, and the useful ones (higher yield, disease resistance) are selected as new varieties: mutation breeding.'),
 closure:P('突變是遺傳物質（DNA）的改變。控制黑色素的基因突變，身體就做不出黑色素，毛、皮膚變白，眼睛顏色變淡：這就是白化。突變對生物可能有害、有利，或沒有明顯影響。','A mutation is a change in the genetic material (DNA). When a gene for melanin is mutated, the body cannot make melanin: hair and skin turn white and the eyes pale. This is albinism. A mutation may harm, help, or make no clear difference.'),
 quiz:[
  {q:P('白化動物的毛色很白，主要是因為？','Why is an albino animal\'s coat so white?'),options:[P('黑色素基因突變，做不出色素','A melanin gene mutated, so no melanin'),P('曬太陽曬得太久，毛就漂白了','Too much sunshine bleached its coat white'),P('吃的食物缺少色素，毛變白了','Its food lacked the pigment it needs'),P('被其他白化動物傳染，變白了','It caught it from another albino animal')],answer:0,why:P('白化是遺傳物質的改變：控制黑色素的基因突變，身體就做不出黑色素。','Albinism is a change in genetic material: with the melanin gene mutated, no melanin is made.'),hint:P('切到「放大看」，看兩邊的黑色素基因有什麼不同。','Switch to "Zoom in" and compare the two melanin genes.')},
  {q:P('下列哪一個是「突變」？','Which of these is a mutation?'),options:[P('鳥長大後換了一身新的羽毛','New feathers as a young bird grows up'),P('毛被人用染髮劑染成了白色','A fur coat that was dyed white by hand'),P('遺傳物質（DNA）改變了','A change in the genetic material (DNA)'),P('曬了太陽以後皮膚變得很黑','Skin tanning after a day in the sun')],answer:2,why:P('突變是遺傳物質的改變；染色、換羽、曬黑都沒有改變 DNA。','A mutation changes the genetic material; dyeing, moulting and tanning do not change the DNA.'),hint:P('想一想：哪一個改變了 DNA？','Which one changes the DNA?')},
  {q:P('關於突變對生物的影響，哪一個說法正確？','Which statement about the effects of mutations is correct?'),options:[P('可能有害、有利或沒有影響','It may harm, help, or do nothing'),P('對生物來說一定都是有害的','It always harms the living things'),P('對生物來說一定都是有利的','It always helps the living things'),P('每一種突變都能馬上看得出來','It can always be seen right away')],answer:0,why:P('白化麻雀在野外不利，白孔雀卻被人類留下；好不好常常要看環境。','The albino sparrow is harmed in the wild, yet people keep white peafowl; it often depends on the environment.'),hint:P('切到「好還是壞」，比一比三張卡片。','Switch to "Good or bad?" and compare the three cards.')}
 ],
 sources:[],init:()=>({running:true,animal:0,view:0,since:0,phase:-1,start:0}),
 controls:s=>{const out=[];if(s.view!==2)out.push(choice(P('選一種動物','Pick an animal'),'animal',ANIMALS.map((a,i)=>[i,a.name])));
   out.push(choice(P('觀察','View'),'view',[[0,P('比一比','Compare')],[1,P('放大看','Zoom in')],[2,P('好還是壞','Good or bad?')]]));
   if(s.view===1&&ANIMALS[s.animal].albino)out.push(steps(ZOOM_SHORT));if(s.view===2)out.push(steps(IMPACT_SHORT));return out;},
 act(s,k,v){s[k]=v;s.since=s.elapsed;if(k==='view'){s.phase=-1;s.start=s.elapsed;}if(k==='phase'||k==='animal')s.start=s.elapsed;},
 explain:s=>{const a=ANIMALS[s.animal];
   if(s.view===2){const k=s.phase<0?(s.shown||0):s.phase;return{title:P('突變是好是壞？','Is a mutation good or bad?'),text:IMPACT_TEXT[k]};}
   if(s.view===1){if(!a.albino)return{title:P('看眼睛分辨','Check the eyes'),text:P('藍孔雀和白孔雀的眼睛都有色素；白化麻雀的眼睛沒有黑色素。要判斷是不是白化，眼睛是重要的線索。','Both the blue and the white peacock have pigmented eyes; the albino sparrow\'s eyes have no melanin. The eyes are a key clue to albinism.')};
     const k=s.phase<0?(s.shown||0):s.phase;return{title:ZOOM_NAMES[k],text:ZOOM_TEXT(a,k)};}
   return{title:P(`${a.nLabel[0]}和${a.wLabel[0]}`,`${a.nLabel[1]} and ${a.wLabel[1].toLowerCase()}`),text:a.albino?P(`${a.wLabel[0]}：${a.hair[0]}很白，皮膚透出血色而呈粉紅，眼睛顏色很淡；全身都缺少黑色素，這就是白化。`,`The ${a.wLabel[1].toLowerCase()} has very pale ${a.coat[1]}, pink skin where blood shows through and very pale eyes: its whole body lacks melanin. This is albinism.`):P('白孔雀的羽毛全白，但眼睛還有顏色，所以不是白化；牠是另一種突變（白變），只有羽毛缺少色素。','The white peacock\'s feathers are all white, but its eyes still have colour, so it is not albino: a different mutation (leucism) leaves only its feathers without pigment.')};},
 draw:drawAlbino},
{id:'scale',title:P('改一個字差多少？','One letter, big change?'),sub:P('基因與染色體的突變','Gene and chromosome mutations'),
 hook:P('「我要吃麵」改一個字，變成「我要吃藥」，意思就差很多。遺傳訊息只改一個字母，也會差那麼多嗎？','Change one character in a sentence and the meaning can change completely. If inherited information changes by one letter, can it matter that much?'),
 body:P('選「基因突變」或「染色體突變」，按連續播放：看一個字母的改變怎麼讓紅血球變形，多一條染色體又是什麼樣子。','Choose gene or chromosome mutation and play: see how one changed letter reshapes a red blood cell, and what an extra chromosome looks like.'),
 reading:P('基因是 DNA 上的一段，DNA 上 A、T、C、G 的排列順序就是遺傳訊息。\n\n鐮形血球貧血症：血紅素基因裡只有一個字母改變（A 變成 T），做出的血紅素在缺氧時會黏在一起，把紅血球拉成鐮刀形。鐮形紅血球很硬、容易破（貧血），還會卡在微血管。這是隱性遺傳疾病。\n\n唐氏症：第 21 號染色體有三條，體細胞共 47 條。大多是形成卵或精子時，第 21 號染色體沒有分開；媽媽年齡越大，機率越高。唐氏症的人學習、發展通常比較慢，有些人有心臟等健康問題；經過早期療育和家人、學校的支持，很多人可以上學、工作。\n\n補充：本頁的 DNA 字母是血紅素基因的真實序列（只畫一條、一小段）。高中會學到，每三個字母決定一個胺基酸，這個突變把一個胺基酸換掉了。','A gene is a stretch of DNA, and the order of A, T, C and G is the inherited information.\n\nSickle-cell anaemia: a single letter in the haemoglobin gene changes (A to T). With little oxygen, the haemoglobin made from it sticks together and pulls the red cell into a sickle. Sickle cells are stiff and fragile (anaemia) and get stuck in capillaries. It is a recessive genetic disease.\n\nDown syndrome: three copies of chromosome 21, 47 chromosomes in all. Usually chromosome 21 fails to separate while an egg or sperm forms; the chance rises with the mother\'s age. People with Down syndrome usually learn and develop more slowly, and some have heart or other health problems; with early support from family and school, many go to school and work.\n\nExtra: the DNA letters here are the real sequence of the haemoglobin gene (one strand, a short stretch). In senior high you will learn that every three letters stand for one amino acid; this mutation swaps one amino acid.'),
 closure:P('突變有大有小：基因突變是 DNA 上一小段改變，像鐮形血球只改了一個字母；染色體突變是染色體的數目或結構改變，像唐氏症多了一條第 21 號染色體。','Mutations can be small or large: a gene mutation changes a small part of the DNA, as in sickle cells where one letter changed; a chromosome mutation changes the number or structure of chromosomes, as in Down syndrome with an extra chromosome 21.'),
 quiz:[
  {q:P('鐮形血球貧血症是哪一種改變造成的？','What causes sickle-cell anaemia?'),options:[P('被細菌感染而造成的疾病','A bacterial infection of the blood cells'),P('多一條第 21 號染色體','An extra copy of chromosome 21 in cells'),P('少了一條性染色體造成的','A missing sex chromosome in the cells'),P('血紅素基因的一個字母改變','A haemoglobin gene letter was changed')],answer:3,why:P('血紅素基因裡 A 變成 T，這是基因突變。','In the haemoglobin gene A became T: a gene mutation.'),hint:P('選「基因突變」，看第二步換了什麼。','Choose "Gene mutation" and look at step 2.')},
  {q:P('唐氏症的人，體細胞有幾條染色體？','How many chromosomes are in a body cell of a person with Down syndrome?'),options:[P('47 條','47'),P('46 條','46'),P('45 條','45'),P('23 條','23')],answer:0,why:P('第 21 號染色體多了一條：46＋1＝47。','One extra chromosome 21: 46 + 1 = 47.'),hint:P('選「染色體突變」，數一數第 21 號有幾條。','Choose "Chromosome mutation" and count the copies of 21.')},
  {q:P('關於基因突變和染色體突變，哪一個正確？','Which is true about gene and chromosome mutations?'),options:[P('一條染色體有很多基因，多一條影響大','A chromosome has many genes, so an extra one matters'),P('基因的大小一定比染色體大很多很多倍','A gene is always much bigger than a whole chromosome'),P('只改變一個字母，一定是完全不會有影響','Changing one letter can never matter at all in a gene'),P('突變只會發生在染色體的數目變化上面','Mutations only ever change the chromosome number')],answer:0,why:P('第 21 號染色體上就有兩百多個基因；但只改一個字母也可能造成鐮形血球貧血症。','Chromosome 21 carries over 200 genes; yet one letter can still cause sickle-cell anaemia.'),hint:P('看左邊的圖：染色體、DNA、基因誰包含誰？','Look at the diagram on the left: which contains which?')}
 ],
 sources:[],init:()=>({running:true,kind:'gene',phase:-1,start:0}),
 controls:s=>[choice(P('看哪一種','Which kind'),'kind',[['gene',P('基因突變','Gene mutation')],['chrom',P('染色體突變','Chromosome mutation')]]),steps(s.kind==='gene'?GENE_SHORT:CHR_SHORT)],
 act(s,k,v){s[k]=v;if(k==='kind'){s.phase=-1;s.start=s.elapsed;}if(k==='phase')s.start=s.elapsed;},
 explain:s=>{const k=s.phase<0?(s.shown||0):s.phase;return s.kind==='gene'?{title:GENE_NAMES[k],text:GENE_TEXT[k]}:{title:CHR_NAMES[k],text:CHR_TEXT[k]};},
 draw:drawScale},
{id:'cause',title:P('曬傷會遺傳嗎？','Is sunburn inherited?'),sub:P('突變的原因與遺傳','Causes and inheritance'),
 hook:P('在海邊曬了一整天，紫外線會讓皮膚細胞的 DNA 受傷、改變。那這個改變，會不會傳給以後的孩子？','A whole day on the beach: UV damages and changes the DNA in skin cells. Will that change be passed on to your future children?'),
 body:P('選一種原因，再選突變發生在皮膚細胞還是生殖細胞，看這個改變會不會傳到下一代。','Choose a cause, then whether the mutation happens in a skin cell or a germ cell, and see whether the change reaches the next generation.'),
 reading:P('突變可能自然發生：細胞分裂前要複製 DNA，偶爾會抄錯。紫外線、X 光等輻射，以及某些化學物質（例如香菸的煙裡的物質），會讓突變更容易發生。\n\n體細胞（皮膚、肺、肝……）的突變只留在自己身上，不會傳給孩子；但是突變累積太多，細胞可能不受控制地一直分裂，變成癌症。所以要防曬、不吸菸；醫院照 X 光的劑量很低，但也不必要時就不照。\n\n生殖細胞（睪丸裡形成精子、卵巢裡形成卵的細胞）的突變，可能進入精子或卵；剛好是那個精子或卵受精，突變就會傳給下一代，而且下一代全身的細胞都有。','Mutations can happen by chance: before dividing, a cell copies its DNA and sometimes makes a slip. UV, radiation such as X-rays, and some chemicals (such as those in cigarette smoke) make mutations more likely.\n\nA mutation in a body cell (skin, lung, liver…) stays in that person and is not passed to children; but if mutations build up, cells may divide out of control and become cancer. So protect your skin from the sun and do not smoke; hospital X-rays use a low dose, but avoid them when they are not needed.\n\nA mutation in a germ cell (the cells in the testes that make sperm, or in the ovaries that make eggs) can enter a sperm or egg; if that sperm or egg is the one at fertilization, the mutation is passed on, and every cell of the child carries it.'),
 closure:P('突變可能自然發生，紫外線、輻射、某些化學物質會增加突變的機會。體細胞的突變不會遺傳；生殖細胞的突變進入精子或卵，才可能傳給下一代。','Mutations can happen by chance, and UV, radiation and some chemicals make them more likely. Body-cell mutations are not inherited; only a germ-cell mutation that enters a sperm or egg can be passed to the next generation.'),
 quiz:[
  {q:P('下列哪一種突變，可能遺傳給下一代？','Which mutation could be passed to the next generation?'),options:[P('睪丸裡形成精子的細胞突變','A mutated sperm-making cell in the testes'),P('曬太陽使皮膚細胞發生突變','A skin cell that was mutated by sunlight'),P('照 X 光使肺部細胞突變了','A lung cell that was mutated by an X-ray'),P('抽菸使口腔的細胞發生突變','A mouth cell that was mutated by cigarettes')],answer:0,why:P('只有生殖細胞的突變能進入精子或卵；皮膚、肺、口腔都是體細胞。','Only germ-cell mutations can enter sperm or eggs; skin, lung and mouth cells are body cells.'),hint:P('切換「發生在」，看看哪一種會傳到下一代。','Switch where it happens and see which one reaches the next generation.')},
  {q:P('下列哪一個「不是」會增加突變機會的因素？','Which of these does NOT make mutations more likely?'),options:[P('喝足夠的水','Drinking enough water every day'),P('紫外線','Ultraviolet light from the sun'),P('X 光等輻射','Strong radiation such as X-rays'),P('香菸的煙','Smoke from burning cigarettes')],answer:0,why:P('紫外線、輻射和香菸的煙裡的化學物質都會增加突變的機會；喝水不會。','UV, radiation and chemicals in smoke make mutations more likely; drinking water does not.'),hint:P('看左邊的「突變的原因」。','Look at "Causes of mutation" on the left.')},
  {q:P('完全沒有紫外線、輻射和化學物質，還會發生突變嗎？','With no UV, radiation or chemicals at all, can mutations still happen?'),options:[P('會，細胞複製 DNA 偶爾抄錯','Yes: a cell sometimes slips copying its DNA'),P('不會，突變全部都是環境所造成的','No: mutations always come from the outside'),P('只有人在生病的時候才會發生突變','Only when the animal is ill or very old'),P('只有在剛剛出生之前才會發生突變','Only before the animal is born, never after')],answer:0,why:P('突變也可能自然發生：細胞分裂前複製 DNA，偶爾會抄錯。','Mutations also happen by chance: a cell copying its DNA sometimes makes a slip.'),hint:P('選「自然發生」看看。','Choose "By chance" and watch.')}
 ],
 sources:[],init:()=>({running:true,cause:0,where:'soma',phase:-1,start:0}),
 controls:s=>[choice(P('原因','Cause'),'cause',CAUSES.map((q,i)=>[i,q.name])),choice(P('發生在','Where'),'where',[['soma',P('皮膚細胞（體細胞）','A skin cell (body cell)')],['germ',P('生殖細胞','A germ cell')]]),steps(CAUSE_SHORT)],
 act(s,k,v){s[k]=v;if(k==='where'&&v==='germ'&&s.cause===0)s.cause=1;if(k==='cause'&&v===0&&s.where==='germ')s.where='soma';if(k==='phase'||k==='cause'||k==='where')s.start=s.elapsed;},
 explain:s=>{const k=s.phase<0?(s.shown||0):s.phase;return{title:CAUSE_NAMES[k],text:CAUSE_TEXT(s,k)};},
 draw:drawCause},
{id:'carrier',title:P('爸媽都正常，為什麼？','Normal parents, albino calf?'),sub:P('遺傳疾病與遺傳諮詢','Genetic disease and counselling'),
 hook:P('白化小水牛的爸爸、媽媽都是灰黑色的。牠的白化基因是從哪裡來的？人類有沒有像這樣的疾病，醫生又能幫上什麼忙？','The albino calf\'s father and mother are both dark grey. Where did its albinism gene come from? Do people have diseases like this, and how can doctors help?'),
 body:P('先看「一家人」：兩隻帶因者水牛怎麼生出白化小牛；再看「遺傳諮詢」：人類的遺傳疾病，以及醫生能幫上什麼忙。','First watch "A family": how two carrier buffalo can have an albino calf; then "Counselling": human genetic diseases and how doctors can help.'),
 reading:P('白化基因（a）是隱性的。Aa 的水牛有一個正常的 A，做得出黑色素，看起來是灰黑色，但身上帶著 a，叫做帶因者。兩隻帶因者生下的小牛，每一胎都有 1/4 的機率是 aa，表現白化。\n\n遺傳諮詢：醫師或遺傳諮詢人員會了解家族裡有沒有遺傳疾病，必要時安排檢查（婚前健康檢查、產前檢查，例如抽羊水檢查胎兒的染色體），推算孩子得病的機率，再和家人一起討論。\n\n補充：法律規定近親不能結婚。血緣越近，越可能帶有相同的隱性突變基因，孩子表現隱性遺傳疾病的機率就比較高。','The albinism allele (a) is recessive. An Aa buffalo has one normal A, makes melanin and looks dark grey, but carries a: it is a carrier. Each calf of two carriers has a 1/4 chance of being aa and albino.\n\nGenetic counselling: a doctor or genetic counsellor asks whether genetic diseases run in the family, arranges tests if needed (health checks before marriage, prenatal tests such as testing the baby\'s chromosomes from amniotic fluid), works out the chances and talks the options through with the family.\n\nExtra: the law does not allow close relatives to marry. The closer the relationship, the more likely both carry the same recessive mutation, so a child is more likely to show a recessive genetic disease.'),
 closure:P('許多遺傳疾病是隱性的：帶因者（Aa）看起來正常，兩個帶因者的孩子有 1/4 的機率得病。遺傳諮詢可以依家族病史和檢查推算機率，幫助家庭做準備。','Many genetic diseases are recessive: carriers (Aa) look healthy, but each child of two carriers has a 1/4 chance of the disease. Genetic counselling uses the family history and tests to work out the chances and help families prepare.'),
 quiz:[
  {q:P('兩隻灰黑色的水牛生出白化小牛，爸媽的基因型最可能是？','Two dark grey buffalo have an albino calf. What are the parents\' genotypes most likely to be?'),options:[P('都是 Aa（帶有隱性基因）','Both Aa (each carries one a)'),P('都是 AA（兩個顯性基因）','Both AA (two dominant genes)'),P('都是 aa（兩個隱性基因）','Both aa (two recessive genes)'),P('一隻 AA、一隻 aa（各一）','One AA and one aa (one each)')],answer:0,why:P('白化小牛是 aa，爸媽各給一個 a；爸媽又是灰黑色，所以都是 Aa（帶因者）。','The albino calf is aa, with one a from each parent; the parents are dark grey, so both are Aa (carriers).'),hint:P('小牛的兩個 a，分別從哪裡來？','Where did each of the calf\'s two a alleles come from?')},
  {q:P('爸媽都是白化基因的帶因者（Aa），孩子白化的機率是多少？','Both parents are carriers (Aa). What is the chance a child has albinism?'),options:[P('1/4','1/4'),P('1/2','1/2'),P('3/4','3/4'),P('0','0')],answer:0,why:P('四種組合中只有 aa 一種是白化，機率 1/4。','Of the four combinations only aa is albino: 1/4.'),hint:P('看「一家人」最後一步，數一數白化的小牛。','In "A family", count the albino calves at the last step.')},
  {q:P('遺傳諮詢主要在做什麼？','What does genetic counselling mainly do?'),options:[P('依病史推算孩子得遺傳病的機率','Works out disease chances and gives advice'),P('保證能把所有遺傳疾病全部治好','Guarantees a cure for every genetic disease'),P('替爸媽決定下一個孩子的性別','Chooses the sex of the parents\' next baby'),P('直接修改爸媽身上全部的基因','Rewrites the genes of both parents\' cells')],answer:0,why:P('遺傳諮詢是推算機率、提供建議，幫助家庭做準備，決定仍由家人自己做。','Counselling works out the chances and advises, so the family can prepare; the family makes the decision.'),hint:P('切到「遺傳諮詢」，看最後三個步驟。','Switch to "Counselling" and read the three steps.')}
 ],
 sources:[],init:()=>({running:true,view:0,phase:-1,start:0}),
 controls:s=>[choice(P('觀察','View'),'view',[[0,P('一家人','A family')],[1,P('遺傳諮詢','Counselling')]]),steps(s.view===1?COUNSEL_SHORT:FAM_SHORT)],
 act(s,k,v){s[k]=v;if(k==='view'){s.phase=-1;s.start=s.elapsed;}if(k==='phase')s.start=s.elapsed;},
 explain:s=>{const k=s.phase<0?(s.shown||0):s.phase;return s.view===1?{title:COUNSEL_NAMES[k],text:COUNSEL_TEXT[k]}:{title:FAM_NAMES[k],text:FAM_TEXT[k]};},
 draw:drawCarrier}
];
B.register({id:'mutations',title:P('突變：遺傳訊息改了一點之後','Mutations: when inherited information changes'),subtitle:P('從白化動物、鐮形血球，到遺傳諮詢','From albino animals and sickle cells to genetic counselling'),cover:'assets/covers/biology_mutations_1019_v1.jpg',
 assetDir:'assets/biology/genetics_originals_1010_v1/',family:P('遺傳與生物技術','Inheritance and biotechnology'),bookName:P('遺傳','Inheritance'),tabs});
})();
