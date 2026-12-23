/* 「丟掉之前，先回收」分頁的動畫：過濾與再吸收，立體剖面版（2026-12-24）。
 * 由 excretion_water_1019_v1.js 的 window.ExcArt 掛勾呼叫，參數與原本的 drawKidney 相同；同一個 t 一定畫出同一個畫面。
 * 左：腎臟縱切面（urinary3d_1224_v1/kidney_section.webp）→ 一個腎元；右：同一張立體模型，三個階段用三種鏡頭看。
 *   all＝整條路線、filter＝拉近腎絲球與過濾膜、recover＝拉近腎小管、微血管與集尿管。
 * 腎小管拉直畫；微血管一次只過一顆紅血球；血液只有鮮紅與暗紅，不畫藍色。數量與快慢只是示意，不是回收百分比。
 * 不動的部分先畫在快取圖層，每一格只重畫血球、蛋白質、成分與標籤。
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,P=(zh,en)=>[zh,en],TAU=Math.PI*2;
const C={white:'#f2ecd9',yellow:'#fde047',cyan:'#55e9ff',green:'#4ade80',red:'#ff9a9e',muted:'#b9cbbd',edge:'#47675d',ink:'#0b1a15',urine:'#f5c542',leave:'#ff8a4c',cream:'#f0d9a0',protein:'#8fd6a8'};
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,smooth=u=>{u=clamp(u);return u*u*(3-2*u);};
const hex=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];},rgba=(h,a)=>`rgba(${hex(h).join(',')},${a})`;
const tint=(a,b,u)=>{const p=hex(a),q=hex(b);return '#'+p.map((v,i)=>Math.round(mix(v,q[i],clamp(u))).toString(16).padStart(2,'0')).join('');};
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let r=Math.imul(seed^seed>>>15,1|seed);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
const DIR='assets/biology/urinary3d_1224_v1/kidney_section.webp?v=20261224-e';
let IMG=null;
function section(){if(!IMG){IMG=new Image();IMG.onload=()=>B.draw();IMG.src=DIR;}return IMG.complete&&IMG.naturalWidth?IMG:null;}
const store={},once=(key,make)=>store[key]||(store[key]=make());
function canvasOf(w,h,k,paint){const e=document.createElement('canvas');e.width=Math.ceil(w*k);e.height=Math.ceil(h*k);const c=e.getContext('2d');c.scale(k,k);c.lineCap=c.lineJoin='round';paint(c);return e;}

// ── 曲線與立體管 ──
function even(raw,step=2){const out=[raw[0]];let left=step;for(let i=1;i<raw.length;i++){let a=raw[i-1];const b=raw[i];let d=Math.hypot(b[0]-a[0],b[1]-a[1]);while(d>=left){const u=left/d;a=[mix(a[0],b[0],u),mix(a[1],b[1],u)];out.push(a);d-=left;left=step;}left-=d;}out.push(raw[raw.length-1]);return out;}
function curve(pts,step=2){const raw=[];for(let i=0;i<pts.length-1;i++){const a=pts[Math.max(0,i-1)],b=pts[i],d=pts[i+1],e=pts[Math.min(pts.length-1,i+2)];for(let k=0;k<20;k++){const u=k/20,u2=u*u,u3=u2*u;raw.push([0,1].map(m=>.5*(2*b[m]+(d[m]-a[m])*u+(2*a[m]-5*b[m]+4*d[m]-e[m])*u2+(3*b[m]-a[m]-3*d[m]+e[m])*u3)));}}raw.push(pts[pts.length-1]);return even(raw,step);}
const len=p=>{let L=0;for(let i=1;i<p.length;i++)L+=Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]);return L;};
function at(p,u){const f=clamp(u)*(p.length-1),i=Math.min(p.length-2,Math.floor(f)),k=f-i,a=p[i],b=p[i+1];return[mix(a[0],b[0],k),mix(a[1],b[1],k),Math.atan2(b[1]-a[1],b[0]-a[0])];}
function normal(p,i){const a=p[Math.max(0,i-2)],b=p[Math.min(p.length-1,i+2)],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[-(b[1]-a[1])/L,(b[0]-a[0])/L];}
const off=(p,i,d)=>{i=Math.max(0,Math.min(p.length-1,Math.round(i)));const n=normal(p,i);return[p[i][0]+n[0]*d,p[i][1]+n[1]*d];};
function stroke(c,p,col,w,dx=0,dy=0,cap='round'){c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0]+dx,q[1]+dy):c.moveTo(q[0]+dx,q[1]+dy));c.strokeStyle=col;c.lineWidth=w;c.lineCap=cap;c.lineJoin='round';c.stroke();}
const ramp=(a,b,d,n=9)=>Array.from({length:n},(_,i)=>{const u=i/(n-1);return u<.55?tint(a,b,u/.55):tint(b,d,(u-.55)/.45);});
// 圓管：由暗到亮一層層疊，亮面偏左上；concave 時亮面偏右下，看起來是凹進去的內壁
function tube(c,p,w,cols,{concave=false,cap='round'}={}){const n=cols.length,s=concave?.09:-.11;cols.forEach((col,i)=>{const f=i/(n-1||1);stroke(c,p,col,w*(1-f*(concave?.72:.86)),w*s*f,w*s*1.5*f,cap);});}
function closed(pts){const p=new Path2D(),n=pts.length;p.moveTo(...pts[0]);for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}p.closePath();return p;}
function nucleus(c,x,y,r,rot,squash=.8){c.save();c.translate(x,y);c.rotate(rot);const g=c.createRadialGradient(-r*.35,-r*.35,r*.1,0,0,r*1.1);g.addColorStop(0,'#d9c3e8');g.addColorStop(.55,'#8b6bb0');g.addColorStop(1,'#46305f');c.fillStyle=g;c.beginPath();c.ellipse(0,0,r,r*squash,0,0,TAU);c.fill();c.fillStyle='#3a2652';c.beginPath();c.arc(r*.2,r*.1,r*.25,0,TAU);c.fill();c.restore();}
// 管壁：沿著中心線排一顆顆細胞（side＝±1 哪一側），內側是朝向管腔的那一面
function wallCells(c,p,side,rin,rout,size,pal,rand,{from=0,to=p.length-1,brush=0,step=2,nuc=.27}={}){
  const total=(to-from)*step,count=Math.max(1,Math.round(total/size)),w=(to-from)/count;
  for(let k=0;k<count;k++){const a=from+k*w,q=(f,d)=>off(p,a+w*f,side*d),bulge=(rand()-.5)*1.6,h=rout-rin;
    const pts=[q(.09,rout),q(.5,rout+.5),q(.91,rout),q(.97,rout-h*.28),q(.96,rin+h*.28),q(.86,rin+.8),q(.5,rin-1.4+bulge),q(.14,rin+.8),q(.04,rin+h*.28),q(.03,rout-h*.28)],path=closed(pts),m=q(.5,(rin+rout)/2),r=Math.max(h,w*step)/2;
    if(brush){c.strokeStyle=pal.brush;c.lineWidth=1.1;for(let j=1;j<10;j++){const f=j/10,s=q(f,rin+1),e=q(f,rin-brush);c.beginPath();c.moveTo(...s);c.lineTo(...e);c.stroke();}}
    c.save();c.translate(1.5,3);c.fillStyle='rgba(20,8,6,.45)';c.fill(path);c.restore();
    const g=c.createRadialGradient(m[0]-r*.35,m[1]-r*.45,r*.08,m[0],m[1],r*1.25);g.addColorStop(0,pal.light);g.addColorStop(.5,pal.mid);g.addColorStop(1,pal.dark);c.fillStyle=g;c.fill(path);
    c.save();c.clip(path);c.strokeStyle=rgba(pal.dark,.4);c.lineWidth=5;c.stroke(path);for(let j=0;j<5;j++){const s=q(.15+rand()*.7,rin+h*(.15+rand()*.7));c.fillStyle=rgba(pal.dark,.5);c.beginPath();c.arc(s[0],s[1],.6+rand()*.7,0,TAU);c.fill();}c.restore();
    c.strokeStyle=pal.edge;c.lineWidth=1.5;c.stroke(path);
    const n=q(.5+(rand()-.5)*.12,mix(rin,rout,.55)),dir=at(p,(a+w/2)/(p.length-1))[2];nucleus(c,n[0],n[1],h*nuc,dir,h<13?.55:.82);
    c.fillStyle='rgba(255,250,235,.38)';c.beginPath();c.ellipse(m[0]-r*.28,m[1]-r*.42,r*.26,r*.1,dir,0,TAU);c.fill();
  }
}

// ── 右邊模型的座標（all 鏡頭下就是畫布座標）──
const G=[412,204],RO=104,RI=93,VR=12,TIN=20,TOUT=37,DIN=23,DOUT=41,POLE=Math.PI/4;
const polar=(r,a)=>[G[0]+Math.cos(a)*r,G[1]+Math.sin(a)*r],rel=ps=>ps.map(q=>[G[0]+q[0]*.93,G[1]+q[1]*.93]);
const AFF=curve([[338,4],[352,44],[376,84],[401,124]]);
const LOOPS=[[[-12,-86],[-50,-66],[-70,-20],[-62,26],[-34,50],[-14,20],[-30,-20],[0,-52],[13,-86]],[[-12,-86],[0,-50],[34,-30],[20,14],[40,50],[66,22],[68,-26],[44,-66],[13,-86]],[[-12,-86],[-34,-52],[-52,-6],[-24,20],[14,10],[42,-14],[34,-52],[13,-86]],[[-12,-86],[-20,-50],[-42,-10],[-42,36],[-8,68],[34,60],[46,30],[14,18],[0,-16],[16,-56],[13,-86]]].map(p=>curve(rel(p)));
const EFF={long:curve([[424,124],[434,86],[472,58],[522,68],[546,124],[556,190],[584,246],[634,266],[700,268],[766,264],[808,236],[822,180],[822,90],[822,0]]),up:curve([[424,124],[434,88],[454,50],[462,4]])};
const TUB=curve([polar(82,POLE),[500,296],[528,324],[576,339],[640,340],[760,340],[890,340]]),DUCT=curve([[890,0],[890,300],[890,610]]);
const JOIN=340,capX=x=>{const p=EFF.long;let b=0,m=1e9;p.forEach((q,i)=>{if(q[1]<215||q[0]<570||q[0]>815)return;const d=Math.abs(q[0]-x);if(d<m){m=d;b=i;}});return b;};
const CAM={all:{s:1,x:0,y:0},filter:{s:1.75,x:496-G[0]*1.75,y:292-G[1]*1.75},recover:{s:1.6,x:296-556*1.6,y:150-266*1.6}};
const W=[296,20,644,560];

// ── 血流：紅血球一顆接一顆，距離 S、速度 V；在腎絲球分成四條，走得比較慢 ──
const S=44,V=40,DT=S/V,LA=len(AFF),L0=420,LE={long:len(EFF.long),up:len(EFF.up)};
function vesselAt(d,loop,eff){if(d<LA)return[...at(AFF,d/LA),-1];if(d<LA+L0)return[...at(LOOPS[loop],(d-LA)/L0),loop];return[...at(EFF[eff],(d-LA-L0)/LE[eff]),-1];}
const oxygen=d=>1-.85*smooth((d-LA-L0-190)/330);

// ── 小圖 ──
function rbc(c,x,y,rot,ox,s=1){
  const q=Math.round(clamp(ox)*10),im=once('rbc'+q,()=>canvasOf(30,30,5,k=>{const u=q/10;k.translate(15,15);const g=k.createRadialGradient(-4,-5,1,0,0,13);g.addColorStop(0,tint('#a8424c','#ff8f86',u));g.addColorStop(.5,tint('#7d1f2c','#ee3a42',u));g.addColorStop(1,tint('#45101a','#a81722',u));k.fillStyle=g;k.beginPath();k.ellipse(0,0,8.6,11.2,0,0,TAU);k.fill();k.strokeStyle=tint('#c0707a','#ffc4bd',u);k.lineWidth=.9;k.stroke();
    const d=k.createRadialGradient(1,2,.5,0,0,6.4);d.addColorStop(0,tint('#5a1420','#c9222d',u));d.addColorStop(1,tint('#350b14','#8f121c',u));k.fillStyle=d;k.beginPath();k.ellipse(.3,.2,3.5,5.6,0,0,TAU);k.fill();k.fillStyle='rgba(255,240,230,.5)';k.beginPath();k.ellipse(-4.6,-5,1.4,3.2,.5,0,TAU);k.fill();}));
  c.save();c.translate(x,y);c.rotate(rot);s*=1.16;c.drawImage(im,-15*s,-15*s,30*s,30*s);c.restore();
}
function protein(c,x,y,s=1,rot=0){
  const im=once('protein',()=>canvasOf(28,28,5,k=>{k.translate(14,14);const b=[[-4,-2.5,4.6],[3.6,-3.6,4.4],[.4,3.6,5],[5,2.4,3.6],[-5,3,3.4]];k.fillStyle='#14382a';b.forEach(q=>{k.beginPath();k.arc(q[0],q[1],q[2]+1.1,0,TAU);k.fill();});b.forEach(q=>{const g=k.createRadialGradient(q[0]-1.5,q[1]-1.6,.4,q[0],q[1],q[2]);g.addColorStop(0,'#eafff0');g.addColorStop(.45,'#8fd6a8');g.addColorStop(1,'#3f8c62');k.fillStyle=g;k.beginPath();k.arc(q[0],q[1],q[2],0,TAU);k.fill();});}));
  c.save();c.translate(x,y);c.rotate(rot);c.drawImage(im,-14*s,-14*s,28*s,28*s);c.restore();
}
const ART={
 water:k=>D.water(k,0,1.6,8.4),
 salt:k=>D.sphere(k,0,0,5.6,'#fb923c'),
 glucose:k=>{k.beginPath();for(let i=0;i<6;i++){const q=i*TAU/6+Math.PI/6;k[i?'lineTo':'moveTo'](Math.cos(q)*7.6,Math.sin(q)*7.6);}k.closePath();const g=k.createLinearGradient(-6,-7,6,7);g.addColorStop(0,'#fffbd0');g.addColorStop(.5,'#fde047');g.addColorStop(1,'#d39a12');k.fillStyle=g;k.fill();k.strokeStyle='#fff7c2';k.lineWidth=1.3;k.stroke();},
 urea:k=>{k.beginPath();k.roundRect(-9,-5.6,18,11.2,5.6);const g=k.createLinearGradient(0,-6,0,6);g.addColorStop(0,'#f3efff');g.addColorStop(.45,'#c4b5fd');g.addColorStop(1,'#7c63d6');k.fillStyle=g;k.fill();k.strokeStyle='#f1ecff';k.lineWidth=1.1;k.stroke();}
};
function solute(c,id,x,y,a=1,s=1){if(a<=0)return;const im=once('sol-'+id,()=>canvasOf(36,36,5,k=>{k.translate(18,18);k.shadowColor='#0b1a15';k.shadowBlur=14;ART[id](k);ART[id](k);}));c.save();c.globalAlpha*=a;c.drawImage(im,x-18*s,y-18*s,36*s,36*s);c.restore();}

// ── 不動的底圖 ──
const PINK=ramp('#6e222b','#d9807c','#ffd9cb',7),PLASMA=ramp('#8d4544','#d59c86','#f6d6b8',7);
function vessel(c,p,shade=0){
  const dim=l=>l.map(x=>tint(x,'#3a1418',shade));
  stroke(c,p,'rgba(6,14,12,.5)',VR*2+9,2,5);tube(c,p,VR*2+8,dim(PINK));tube(c,p,VR*2,dim(PLASMA),{concave:true});
  for(let i=16,k=0;i<p.length-6;i+=21,k++){const q=off(p,i,(k%2?1:-1)*(VR+1.6)),a=at(p,i/(p.length-1))[2];c.save();c.translate(...q);c.rotate(a);c.fillStyle=tint('#a3485c','#3a1418',shade);c.beginPath();c.ellipse(0,0,5.4,2.3,0,0,TAU);c.fill();c.fillStyle='rgba(255,225,225,.4)';c.beginPath();c.ellipse(-1,-.7,2.6,.8,0,0,TAU);c.fill();c.restore();}
}
const PAL={tub:{light:'#ffe3cf',mid:'#e9a183',dark:'#9c4d3c',edge:'#6b2f28',brush:'rgba(255,226,205,.8)'},distal:{light:'#fff0dc',mid:'#e6b48c',dark:'#a0694a',edge:'#6f4430'},duct:{light:'#fff6dc',mid:'#e8c98d',dark:'#a57f46',edge:'#6e532c'},cap:{light:'#fff7e2',mid:'#ead3a0',dark:'#a78a58',edge:'#74603a'}};
function backWall(c,p,r,size,col){for(let i=size/2;i<p.length;i+=size){const a=off(p,i,r),b=off(p,i,-r),m=off(p,Math.min(p.length-1,i+4),0);c.beginPath();c.moveTo(...a);c.quadraticCurveTo(m[0],m[1],...b);c.strokeStyle=col;c.lineWidth=1.3;c.stroke();}}
function still(c,stage){
  const rand=rng(7),filter=stage==='filter';
  // 鮑氏囊：切開的碗，內壁凹進去，裡面是濾出液
  c.save();c.fillStyle='rgba(5,14,12,.55)';c.beginPath();c.ellipse(G[0]+4,G[1]+11,RO+1,RO+1,0,0,TAU);c.fill();c.restore();
  let g=c.createRadialGradient(G[0]-34,G[1]-44,20,G[0],G[1],RO+4);g.addColorStop(0,'#fff3d2');g.addColorStop(.7,'#c9ab70');g.addColorStop(1,'#80673c');c.fillStyle=g;c.beginPath();c.arc(G[0],G[1],RO+2,0,TAU);c.fill();
  stroke(c,TUB,'rgba(5,14,12,.5)',TOUT*2+5,3,9);if(!filter)stroke(c,DUCT,'rgba(5,14,12,.5)',DOUT*2+5,3,9,'butt');
  tube(c,TUB,TOUT*2+3,ramp('#6b2f28','#c9826a','#f5c9ac'));if(!filter)tube(c,DUCT,DOUT*2+3,ramp('#6e532c','#cbab6e','#f7e6bb'),{cap:'butt'});
  g=c.createRadialGradient(G[0]+22,G[1]+30,8,G[0],G[1],RI+2);g.addColorStop(0,'#f8ecc4');g.addColorStop(.62,'#dcc487');g.addColorStop(1,'#8a6d3f');c.fillStyle=g;c.beginPath();c.arc(G[0],G[1],RI+1,0,TAU);c.fill();
  // 管腔：越往後尿液越濃，顏色越黃
  tube(c,TUB,TIN*2,ramp('#8e6a3e','#dcbf7d','#f8e8b6'),{concave:true});backWall(c,TUB,TIN,12,'rgba(120,78,40,.28)');
  if(!filter){tube(c,DUCT,DIN*2,ramp('#8a5f16','#dba52f','#f6cf5e'),{concave:true,cap:'butt'});backWall(c,DUCT,DIN,12,'rgba(110,70,16,.3)');
    const f=c.createLinearGradient(690,0,905,0);f.addColorStop(0,'rgba(230,174,48,0)');f.addColorStop(.86,'rgba(230,174,48,.7)');f.addColorStop(1,'rgba(240,190,70,0)');c.fillStyle=f;c.fillRect(690,JOIN-TIN+2,215,TIN*2-4);
    const h=c.createLinearGradient(0,60,0,JOIN+60);h.addColorStop(0,'rgba(250,232,180,.5)');h.addColorStop(1,'rgba(250,232,180,0)');c.fillStyle=h;c.fillRect(890-DIN,0,DIN*2,JOIN+60);}
  // 鮑氏囊壁：扁平細胞一圈，留兩個開口（上：血管；右下：腎小管）
  const ring=(a0,a1)=>{const p=even(Array.from({length:121},(_,i)=>polar(RI+.5,mix(a0,a1,i/120))));wallCells(c,p,-1,0,RO-RI,27,PAL.cap,rand,{nuc:.42});};
  ring(POLE+.43,Math.PI*1.5-.25);ring(-Math.PI/2+.25,POLE-.43);
  // 腎小管、集尿管的管壁細胞
  const first=TUB.findIndex(q=>Math.hypot(q[0]-G[0],q[1]-G[1])>RO-9),mid=TUB.findIndex(q=>q[0]>715),last=TUB.findIndex(q=>q[0]>=890-DIN);
  for(const s of [1,-1]){wallCells(c,TUB,s,TIN,TOUT,23,PAL.tub,rand,{from:first,to:mid,brush:5});wallCells(c,TUB,s,TIN,TOUT,25,PAL.distal,rand,{from:mid,to:last});}
  if(!filter){const y=v=>v/2;wallCells(c,DUCT,-1,DIN,DOUT,25,PAL.duct,rand);wallCells(c,DUCT,1,DIN,DOUT,25,PAL.duct,rand,{from:0,to:y(JOIN-TOUT)});wallCells(c,DUCT,1,DIN,DOUT,25,PAL.duct,rand,{from:y(JOIN+TOUT),to:DUCT.length-1});}
  vessel(c,AFF);vessel(c,EFF[filter?'up':'long']);
}
const layer=(key,stage,paint)=>once(key+stage,()=>canvasOf(W[2],W[3],1.5,c=>{const m=CAM[stage];c.translate(m.x-W[0],m.y-W[1]);c.scale(m.s,m.s);paint(c);}));
const show=(c,im)=>c.drawImage(im,...W);

// ── 一顆成分的旅程：血液 → 濾出 → 腎小管 → 回收進微血管，或從集尿管離開 ──
// fate：每 10 顆裡有幾顆回收（只是示意，不是比例）；xs：回收的位置
const KIND={
 water:{name:P('水','Water'),back:8,xs:[612,660,704,744,784],arrows:[620,668,716,764],out:4,end:P('大部分回收，少量排出','mostly recovered, a little leaves'),color:'#f9a8d4'},
 salt:{name:P('鹽類','Salts'),back:8,xs:[620,664,708,752,786],arrows:[620,668,716,764],out:4,end:P('大部分回收，少量排出','mostly recovered, a little leaves'),color:'#fb923c'},
 glucose:{name:P('葡萄糖','Glucose'),back:10,xs:[604,626,648,670,692],arrows:[616,652,688],out:0,end:P('全部回收，正常尿液中沒有','normally all recovered'),color:'#fde047'},
 urea:{name:P('尿素','Urea'),back:5,xs:[748,772],arrows:[760],out:7,end:P('部分回收，其餘隨尿液排出','some returns, the rest leaves'),color:'#c4b5fd'}
};
const EXITS=[[0,.4],[3,.46],[1,.6],[3,.4],[0,.47],[1,.54],[3,.52],[0,.33]],VF=62,CYCLE=28;
const ORDER=[0,9,2,4,1,6,8,3,5,7],isBack=(id,i)=>ORDER[i%10]<KIND[id].back;
const journey=(id,i,eff)=>once(`j-${id}-${i}-${eff}`,()=>{
  const [loop,f]=EXITS[i%EXITS.length],d1=LA+f*L0,p=at(LOOPS[loop],f),a0=mod(Math.atan2(p[1]-G[1],p[0]-G[0])+Math.PI/2,TAU)-Math.PI/2,r=84+(i%3)*2,lat=((i*5)%7-3)*2.6,pts=[[p[0],p[1]],polar(r,a0)];
  for(let k=1;k<5;k++)pts.push(polar(r,mix(a0,POLE,k/5)));
  const back=isBack(id,i),K=KIND[id],x=K.xs[i%K.xs.length],j=back?capX(x+5):0,stop=back?x-14:892;
  TUB.forEach((q,k)=>{if(k%14===0&&k>8&&q[0]<stop-10)pts.push(off(TUB,k,lat));});
  if(back)pts.push([x-6,JOIN+lat*.4],[x+1,JOIN-TIN-6],[x+4,JOIN-TOUT-4],EFF.long[j]);else pts.push([882,JOIN+10],[890+lat,JOIN+56],[890+lat,480],[890+lat,606]);
  const free=curve(pts),t1=(d1-S/2)/V,d2=LA+L0+LE.long*j/(EFF.long.length-1);let t2=t1+len(free)/VF;
  if(back)t2+=mod((d2-S/2)/V-t2,DT);   // 剛好進到兩顆紅血球中間，不疊在血球上
  return{loop,d1,d2,t1,t2,free,back,side:i%2?4:-4,end:back?t2+(LA+L0+LE.long-d2)/V:t2};
});
function where(j,tau,eff){
  if(tau<j.t1){const q=vesselAt(S/2+V*tau,j.loop,eff);return[q[0]-Math.sin(q[2])*j.side,q[1]+Math.cos(q[2])*j.side,smooth(tau/.4)];}
  if(tau<j.t2){const u=(tau-j.t1)/(j.t2-j.t1),q=at(j.free,u);return[q[0],q[1],1];}
  if(!j.back||tau>j.end)return null;
  const q=vesselAt(j.d2+V*(tau-j.t2),0,'long'),k=smooth((tau-j.t2)/.5)*j.side;return[q[0]-Math.sin(q[2])*k,q[1]+Math.cos(q[2])*k,1];
}
function model(c,s,t,stage){
  const m=CAM[stage],eff=stage==='filter'?'up':'long',L=LA+L0+LE[eff],tuft=stage!=='recover';
  c.save();c.beginPath();c.roundRect(W[0]+1,W[1]+1,W[2]-2,W[3]-2,15);c.clip();
  show(c,layer('still',stage,k=>still(k,stage)));
  const cells=[[],[],[],[],[]];
  for(let n=Math.ceil(-V*t/S)-1;;n++){const d=V*t+n*S;if(d>L)break;if(d<0)continue;const q=vesselAt(d,mod(n,4),eff);cells[q[3]+1].push(()=>rbc(c,q[0],q[1],q[2]+Math.sin(n*2.3)*.14,oxygen(d)));
    if(mod(n,2)===0){const e=d+S/2;if(e<L){const r=vesselAt(e,mod(n,4),eff);cells[r[3]+1].push(()=>protein(c,r[0]+Math.sin(r[2])*3,r[1]-Math.cos(r[2])*3,.82,n));}}}
  const world=fn=>{c.save();c.translate(m.x,m.y);c.scale(m.s,m.s);fn();c.restore();};
  if(tuft)[0,1,2,3].forEach(k=>{show(c,layer('loop'+k,stage,q=>vessel(q,LOOPS[k],[.34,.26,.16,0][k])));world(()=>cells[k+1].forEach(f=>f()));});
  world(()=>{cells[0].forEach(f=>f());if(stage!=='filter')routes(c,s.solute,t,stage==='recover'?1:.8);
    for(let i=0;i<CYCLE;i++){const j=journey(s.solute,i,eff),q=where(j,mod(t+i*DT,CYCLE*DT),eff);if(q&&!(stage==='filter'&&q[0]>560))solute(c,s.solute,q[0],q[1],q[2],.86);}});
  c.restore();
}
// 綠箭頭＝回收、橘箭頭＝排出；粗細與多寡只表示「多／少」
function bigArrow(c,x1,y1,x2,y2,w,col){const a=Math.atan2(y2-y1,x2-x1),L=Math.hypot(x2-x1,y2-y1),h=Math.min(L*.5,w*1.5);c.save();c.translate(x1,y1);c.rotate(a);c.beginPath();c.moveTo(0,-w/2);c.lineTo(L-h,-w/2);c.lineTo(L-h,-w*1.15);c.lineTo(L,0);c.lineTo(L-h,w*1.15);c.lineTo(L-h,w/2);c.lineTo(0,w/2);c.closePath();c.strokeStyle=C.ink;c.lineWidth=3;c.stroke();c.fillStyle=col;c.fill();c.restore();}
function routes(c,id,t,a){const K=KIND[id];c.save();c.globalAlpha*=a;K.arrows.forEach((x,i)=>{const b=Math.sin(t*3-i)*1.5;bigArrow(c,x+12,JOIN-TIN+1+b,x+12,284+b,id==='urea'?4:7,C.green);});if(K.out){const b=Math.sin(t*3)*3;bigArrow(c,890,JOIN+66+b,890,JOIN+66+(K.out>6?84:52)+b,K.out*1.7,C.leave);}c.restore();}

// ── 標籤 ──
const FONT='700 22px "Noto Sans TC", "JetBrains Mono", sans-serif';
function text(c,p,x,y,col=C.white,align='left'){c.save();c.font=FONT;c.textAlign=align;c.fillStyle=col;c.fillText(D.tr(p),x,y);c.restore();}
function measure(c,p){c.save();c.font=FONT;const w=c.measureText(D.tr(p)).width;c.restore();return w;}
function pill(c,p,x,y,{color=C.yellow,active=false,anchor=null,right=false,minX=306,maxX=932}={}){
  const w=measure(c,p)+26,h=36;if(right)x-=w;x=Math.max(minX,Math.min(x,maxX-w));
  if(anchor){const q=[Math.max(x+14,Math.min(x+w-14,anchor[0])),Math.max(y,Math.min(y+h,anchor[1]))];stroke(c,[q,anchor],C.ink,5);stroke(c,[q,anchor],color,2.5);c.beginPath();c.arc(...anchor,5,0,TAU);c.fillStyle=color;c.fill();c.strokeStyle=C.ink;c.lineWidth=1.5;c.stroke();}
  D.round(c,x,y,w,h,h/2,active?color:'rgba(11,26,21,.92)',active?C.white:rgba(color,.8));text(c,p,x+w/2,y+26,active?C.ink:color,'center');return x+w;
}
const world=(stage,x,y)=>[x*CAM[stage].s+CAM[stage].x,y*CAM[stage].s+CAM[stage].y];
const join=(a,b,sep=P('：',': '))=>P(a[0]+sep[0]+b[0],a[1]+sep[1]+b[1]);
function tracking(c,id){const p=P('正在追蹤：','Tracking: ');solute(c,id,324,559,1,1);text(c,p,344,566);text(c,KIND[id].name,346+measure(c,p),566,C.yellow);}
const LABEL={
 all(c,id){const K=KIND[id];
  pill(c,P('鮑氏囊','Capsule'),308,386,{color:C.cream,anchor:polar(98,2.25)});
  pill(c,P('腎絲球：過濾','Glomerulus: filtering'),428,386,{color:C.red,anchor:[436,262]});
  pill(c,P('腎小管','Tubule'),836,386,{color:'#ffc2a3',anchor:[782,JOIN+29],right:true});
  pill(c,P('微血管：回收到血液','Back to a capillary'),806,150,{color:C.green,anchor:[700,257],right:true,minX:576});
  pill(c,P('流回腎靜脈','To the renal vein'),806,44,{color:C.red,anchor:[816,62],right:true});
  pill(c,join(K.name,K.end),308,432,{active:true,color:K.color});
  pill(c,P('集尿管','Collecting duct'),836,480,{color:C.cream,anchor:[858,499],right:true});
  pill(c,P('尿液','Urine'),836,526,{color:C.urine,anchor:[884,545],right:true});
  rbc(c,322,507,.4,1,.95);protein(c,348,507,.95);text(c,P('紅血球、蛋白質太大，留在血液中','Cells, proteins stay'),370,515);},
 filter(c,id,t){const K=KIND[id];membrane(c,id,t);
  pill(c,P('鮑氏囊','Capsule'),308,52,{color:C.cream,anchor:world('filter',...polar(98,3.75))});
  pill(c,P('腎絲球：過濾','Glomerulus: filtering'),308,492,{color:C.red,anchor:world('filter',398,262)});
  card(c,696,318,236,K.color,()=>solute(c,id,718,338,1,1.1),join(K.name,P('可濾出','passes')));
  card(c,696,366,236,C.red,()=>{rbc(c,716,388,.4,1,.95);protein(c,716,420,.95);},P('紅血球、蛋白質','Cells, proteins:'),738,74);text(c,P('太大，留在血液中','too big to pass'),738,428,C.red);
  pill(c,P('濾出液流進腎小管','Filtrate enters tubule'),932,536,{color:'#ffc2a3',right:true});},
 recover(c,id){const K=KIND[id],y=[376,424],n=[K.back,10-K.back];
  pill(c,P('微血管：回收到血液','Back to a capillary'),420,44,{color:C.green,anchor:world('recover',672,256)});
  pill(c,P('腎小管','Tubule'),308,330,{color:'#ffc2a3',anchor:world('recover',588,JOIN+28)});
  pill(c,P('集尿管','Collecting duct'),932,44,{color:C.cream,anchor:world('recover',922,240),right:true});
  pill(c,P('尿液','Urine'),932,534,{color:C.urine,right:true});
  [[C.green,P('回到血液','Back to blood')],[C.leave,P('隨尿液排出','Out in urine')]].forEach(([col,p],i)=>{D.round(c,308,y[i],446,42,12,rgba(col,.13),rgba(col,.75));text(c,p,320,y[i]+29,col);for(let k=0;k<n[i];k++)solute(c,id,496+k*27,y[i]+21,1,.95);if(!n[i])text(c,P('沒有','None'),484,y[i]+29,C.white);});
  pill(c,join(K.name,K.end),308,482,{active:true,color:K.color});
  text(c,P('數量為示意','Counts: schematic'),750,566,C.muted,'right');}
};
function card(c,x,y,w,col,icon,p,tx=x+42,h=40){D.round(c,x,y,w,h,12,'rgba(11,26,21,.88)',rgba(col,.8));icon();text(c,p,tx,y+28,col);}
// 過濾膜放大：小分子穿過小孔，紅血球與大分子蛋白質過不去
function membrane(c,id,t){
  const [x,y,w,h]=[706,34,226,272],my=y+158,cx=x+w/2,from=world('filter',470,238);
  c.save();c.setLineDash([7,6]);c.strokeStyle=C.yellow;c.lineWidth=2.5;c.beginPath();c.arc(...from,20,0,TAU);c.stroke();stroke(c,[[from[0]+8,from[1]-18],[x,y+10]],rgba(C.yellow,.6),2);stroke(c,[[from[0]+16,from[1]+12],[x,y+h-10]],rgba(C.yellow,.6),2);c.restore();
  c.save();c.beginPath();c.roundRect(x,y,w,h,14);c.clip();
  c.drawImage(once('membrane',()=>canvasOf(w,h,2,k=>{const m=my-y;let g=k.createLinearGradient(0,0,0,m);g.addColorStop(0,'#a45a52');g.addColorStop(1,'#eabf9f');k.fillStyle=g;k.fillRect(0,0,w,m);g=k.createLinearGradient(0,m,0,h);g.addColorStop(0,'#f6e6b4');g.addColorStop(1,'#a98a4e');k.fillStyle=g;k.fillRect(0,m,w,h-m);
    // 上：微血管壁（有小孔）　中：基底膜　下：囊壁細胞的足突；三層的縫對齊，方便看穿過去的路
    k.fillStyle='rgba(20,10,8,.35)';k.fillRect(0,m+20,w,8);
    k.fillStyle='#d8b878';k.fillRect(0,m-3,w,9);k.fillStyle='rgba(255,248,220,.7)';k.fillRect(0,m-3,w,2);
    for(let i=-1;i<6;i++){const X=i*46+7,block=(yy,hh,l,d)=>{const q=k.createLinearGradient(0,yy,0,yy+hh);q.addColorStop(0,l);q.addColorStop(1,d);k.fillStyle=q;k.beginPath();k.roundRect(X,yy,30,hh,6);k.fill();k.strokeStyle='#5d2a2c';k.lineWidth=1.4;k.stroke();k.fillStyle='rgba(255,250,240,.45)';k.beginPath();k.ellipse(X+11,yy+4,7,1.6,0,0,TAU);k.fill();};block(m-18,15,'#ffc7bd','#b1545a');block(m+6,17,'#fff0c9','#b28a4c');}
    for(let i=0;i<5;i++){k.fillStyle='rgba(246,230,180,.75)';k.fillRect(i*46+38,m-3,14,9);}})),x,y,w,h);
  for(let i=0;i<2;i++){const u=mod(t*.09+i/2);rbc(c,x-60+u*(w+120),y+72,0,1,2.7);}
  for(let i=0;i<2;i++){const u=mod(t*.05+i/2+.2),X=x-20+u*(w+40);protein(c,X,my-32-Math.abs(Math.sin(t*1.5+i*2))*20,1.15,Math.sin(t+i));}
  for(let i=0;i<8;i++){const u=mod(t*.17+i*.381),k=(i*3)%5,X=x+k*46+45;if(X>x+w-8)continue;const Y=u<.45?mix(y+116,my-24,u/.45):mix(my-24,y+h-20,(u-.45)/.55);solute(c,id,X+Math.sin(i*4+u*7)*9*(Math.abs(Y-my)>28?1:.12),Y,smooth(u/.1)*smooth((1-u)/.1),1);}
  c.restore();D.round(c,x,y,w,h,14,null,rgba(C.yellow,.85));
  c.save();c.fillStyle='rgba(11,26,21,.8)';c.beginPath();c.roundRect(x+1,y+1,w-2,33,[13,13,0,0]);c.fill();c.beginPath();c.roundRect(x+1,y+h-34,w-2,33,[0,0,13,13]);c.fill();c.restore();
  text(c,P('微血管內','Inside capillary'),cx,y+26,C.red,'center');text(c,P('鮑氏囊內','Inside capsule'),cx,y+h-9,C.cream,'center');
}

// ── 左欄：腎臟 → 一個腎元 ──
const LEFT=[20,20,260,560],NG=[62,384];
const N={tubule:curve([[82,388],[96,376],[104,352],[120,346],[130,362],[118,380],[106,396],[116,412],[132,402],[142,376],[150,352],[166,350],[172,372],[178,410],[180,470],[184,500],[193,508],[202,500],[205,470],[206,410],[202,376],[210,352],[226,350],[230,366],[220,380],[228,394],[240,392],[254,398]],1.5),duct:curve([[254,330],[254,450],[254,512]],1.5)};
function nephron(c){
  const RED=ramp('#6b1119','#d8383f','#ff9c90',6),DARK=ramp('#380a14','#7d1f2e','#c0606c',6),v=(p,w,k)=>tube(c,curve(p,1.5),w,k);
  c.save();c.shadowColor='rgba(3,12,10,.7)';c.shadowBlur=7;c.shadowOffsetY=4;stroke(c,N.tubule,'#6b2f28',15);stroke(c,N.duct,'#6e532c',19);c.restore();
  v([[176,366],[162,420],[164,490],[188,524],[214,498],[218,420],[212,384]],3.4,DARK);
  tube(c,N.duct,19,ramp('#7a5c30','#dfbf82','#fff2cf'));for(const [x,y] of [[268,356],[268,440]]){tube(c,curve([[254,y+12],[260,y+4],[x,y]],1.5),8,ramp('#7a5c30','#dfbf82','#fff2cf',6));}
  tube(c,N.tubule,15,ramp('#7c372c','#e39877','#ffe0c8'));
  for(let i=8;i<N.tubule.length-6;i+=7){const a=off(N.tubule,i,6),b=off(N.tubule,i,-6);stroke(c,[a,b],'rgba(122,54,44,.22)',1);}
  // 纏在腎小管外面的微血管：前段鮮紅、後段暗紅
  v([[70,362],[82,336],[108,330],[134,334],[142,356],[126,372],[104,374]],3.6,RED);v([[134,334],[160,336],[182,352],[178,384],[166,400]],3.4,RED);v([[126,372],[136,392],[126,418],[106,412]],3,RED);
  v([[182,352],[204,336],[232,336],[240,356],[232,376],[212,372]],3.2,DARK);
  for(let i=0;i<4;i++)v([[166,418+i*21],[182,424+i*21],[204,416+i*21],[217,424+i*21]],2.4,i%2?DARK:RED);
  // 鮑氏囊與腎絲球
  let g=c.createRadialGradient(NG[0]-8,NG[1]-10,4,...NG,29);g.addColorStop(0,'#fffaf0');g.addColorStop(.7,'#d9bf88');g.addColorStop(1,'#7d6338');c.fillStyle=g;c.beginPath();c.arc(...NG,28,0,TAU);c.fill();
  g=c.createRadialGradient(NG[0]+5,NG[1]+7,3,...NG,24);g.addColorStop(0,'#efe0b2');g.addColorStop(1,'#967846');c.fillStyle=g;c.beginPath();c.arc(...NG,23,0,TAU);c.fill();
  v([[32,336],[40,350],[56,366]],6,RED);v([[60,368],[64,358],[70,362]],4.4,RED);
  for(const q of [[[-6,-17],[-17,-6],[-15,9],[-4,7],[-2,-15]],[[0,-17],[4,0],[8,13],[17,5],[13,-10],[2,-17]],[[-4,-17],[-7,0],[-5,16],[6,16],[6,2],[1,-16]]])v(q.map(p=>[NG[0]+p[0],NG[1]+p[1]]),6.2,RED);
}
function left(c,stage,t){
  D.round(c,...LEFT,16,'#16332b',C.edge);text(c,P('腎臟縱切面','Kidney section'),34,50,C.muted);
  const im=section(),k=.213,X=62,Y=62;if(im)c.drawImage(im,X,Y,852*k,1040*k);
  const box=[X+66*k,Y+440*k,150*k,230*k];
  c.save();c.setLineDash([7,6]);stroke(c,[[box[0],box[1]+box[3]],[28,322]],rgba(C.yellow,.55),2);stroke(c,[[box[0]+box[2],box[1]+box[3]],[272,322]],rgba(C.yellow,.55),2);c.setLineDash([8,5]);c.strokeStyle=C.yellow;c.lineWidth=2.5;c.strokeRect(...box);c.restore();
  c.save();c.fillStyle='rgba(22,51,43,.9)';c.fillRect(30,286,measure(c,P('其中一個腎元','One nephron'))+8,30);c.restore();text(c,P('其中一個腎元','One nephron'),34,309,C.muted);
  c.drawImage(once('nephron',()=>canvasOf(260,240,3,q=>{q.translate(-20,-320);nephron(q);})),20,320,260,240);
  // 右邊正在看哪一段
  const pulse=.7+.3*Math.sin(t*3);c.save();c.setLineDash([8,5]);c.strokeStyle=rgba(C.yellow,pulse);c.lineWidth=3;c.beginPath();
  if(stage==='filter')c.arc(...NG,35,0,TAU);else if(stage==='recover')c.roundRect(94,326,180,198,12);if(stage!=='all')c.stroke();c.restore();
  const o={minX:26,maxX:274};
  pill(c,P('腎絲球','Glomerulus'),26,432,{...o,color:C.red,anchor:[58,398]});pill(c,P('腎小管','Tubule'),26,480,{...o,color:'#ffc2a3',anchor:[180,470]});pill(c,P('集尿管','Collecting duct'),274,532,{...o,color:C.cream,anchor:[254,502],right:true});
}

window.ExcArt=window.ExcArt||{};
window.ExcArt.kidney=function(c,s,t){
  const stage=CAM[s.stage]?s.stage:'all',id=KIND[s.solute]?s.solute:'water';
  left(c,stage,t);D.round(c,...W,16,'#16332b',C.edge);model(c,{solute:id},t,stage);D.round(c,...W,16,null,C.edge);
  LABEL[stage](c,id,t);tracking(c,id);
};
})();
