/* 動植物的感應 · 六個分頁動畫重畫，2026-12-25。
 * 分頁、控制項、說明文字、步驟時間沿用 responses_1018_v1.js（舊檔保留）；只重畫畫面。
 * 圖庫圖片當主角（responses_ai_1018 等，老師用 Gemini 生成）：花盆、透明花盆、枝葉、絲瓜葉、竹竿都由這些圖取出（A.derive，原檔不動）；
 * 飛蛾、燈泡、細胞、生長素、出口幫浦、根、捲鬚、紙盒由程式手繪。紙盒探究的結果仍只用課本原照片。
 * 載入順序：coordination_art_1225_v1.js（共用工具，用法見檔頭）→ 本檔。大小、數量、時間都是教學示意。
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,A=window.CoordArt,P=(zh,en)=>[zh,en];
const C=A.C,TAU=Math.PI*2,{clamp,mix,mod,smooth,rgba,tint,rng,fade,text,wrap,measure,glow,arrow,panel}=A;
const ease=u=>1-Math.pow(1-clamp(u),3);
const choice=(label,key,items)=>({label,items:items.map(([value,text])=>({key,value,label:text}))});
const R_DIR='assets/biology/responses_ai_1018/',BOOK='assets/biology/ch5_coordination_1009_v1/',FLY='assets/biology/naming_ai_1021/fly.png',SOIL='assets/biology/ecology_ai_1023/SU1_soil.png',NIGHT='assets/biology/ecology_ai_1023/HB1_forest.jpg',HAND='assets/hands/hands_1128_v1/point_top.png';
const AUXIN='#c084fc',ROOT='#f3e3c0';

// ── pictures prepared for display (the files themselves are not changed) ───
const inside=(pts,x,y)=>{let k=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[i],[d,e]=pts[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)k=!k;}return k;};
const cut=(name,file,poly,more)=>A.derive(name,R_DIR+file,(d,w,h)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(!inside(poly,x,y))d[(y*w+x)*4+3]=0;if(more)more(d,w,h);A.softEdge(d,w,h);});
const noWhite=(x0,y0,x1,y1)=>(d,w)=>{for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*w+x)*4;if(Math.min(d[i],d[i+1],d[i+2])>205)d[i+3]=0;}};
// Leafy pieces: {name, joint (picture pixel where it meets the stem)}.
const CROWN={name:cut('rs-crown','pot_sideways.png',[[620,0],[896,0],[896,170],[790,172],[768,200],[752,200],[750,166],[700,176],[645,190],[620,120]],noWhite(738,90,772,162)),at:[759,198],box:[620,0,276,202]};
const LEAF_L={name:cut('rs-leafL','pot_sideways.png',[[645,190],[690,179],[715,179],[735,166],[750,170],[745,200],[757,235],[757,250],[748,248],[725,215],[715,205],[660,243],[645,235]]),at:[754,245],box:[645,164,114,88]};
const LEAF_S={name:cut('rs-leafS','pot_sideways.png',[[606,328],[630,335],[652,352],[650,372],[628,386],[606,389],[606,381],[624,378],[626,366],[610,345]]),at:[620,386],box:[604,326,50,64]};
const LEAF_R={name:cut('rs-leafR','pot_sideways.png',[[765,330],[800,326],[862,366],[862,384],[830,367],[800,369],[775,362],[758,370],[742,384],[736,378],[745,366],[766,350]]),at:[741,380],box:[734,324,130,62]};
const LOOFAH={name:cut('rs-loofah','tendril_stake.png',[[630,223],[608,172],[585,158],[530,176],[541,196],[528,215],[521,251],[580,264],[585,295],[600,330],[611,353],[660,312],[668,305],[690,339],[760,386],[790,422],[800,420],[812,330],[790,275],[772,266],[800,267],[830,240],[800,205],[765,188],[768,145],[720,126],[690,132],[668,108],[625,130],[622,160],[638,205]]),at:[634,226],box:[518,106,314,318]};
const BAMBOO=cut('rs-bamboo','tendril_stake.png',[[338,0],[422,0],[422,157],[338,157]]);
const OXDAY=A.derive('rs-oxday',R_DIR+'oxalis_day.png',(d,w,h)=>{for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(y<78){const i=(y*w+x)*4;d[i+3]*=d[i]>165&&d[i+1]>160&&d[i+2]>120||x>318&&x<398||x>725&&y<56?0:smooth((y-4)/22);}A.softEdge(d,w,h);});
const soft=(n,f)=>A.derive('rs-'+n,R_DIR+f,A.softEdge);
const OXNIGHT=soft('oxnight','oxalis_night.png'),MIMO=soft('mimo','mimosa_open.png'),MIMC=soft('mimc','mimosa_closed.png'),TRAPO=soft('trapo','flytrap_open.png'),TRAPC=soft('trapc','flytrap_closed.png');
// Clay pot without its plant and without the strip of table left at the foot.
const CLAY=A.derive('rs-clay',R_DIR+'seedling_pot.png',(d,w,h)=>{
  const wall=[[247,247],[484,247],[481,298],[467,310],[449,405],[441,436],[425,448],[400,458],[330,458],[306,448],[290,436],[282,405],[264,310],[250,298]];
  for(let y=212;y<264;y++){const x0=Math.round(369-(y-216)*.24),im=[];for(let x=x0;x<x0+23;x++){const i=(y*w+x-23)*4;im.push([d[i],d[i+1],d[i+2],d[i+3]]);}im.forEach((q,j)=>{const i=(y*w+x0+j)*4;for(let m=0;m<4;m++)d[i+m]=q[m];});}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const e=((x-365.5)/118.5)**2+((y-248)/32.5)**2;if(!(e<=1||inside(wall,x,y)))d[(y*w+x)*4+3]=0;}
  A.softEdge(d,w,h);});
// Clear pot without its shoot: the inner wall and soil behind the shoot are filled from nearby rows.
const CLEAR=A.derive('rs-clear',R_DIR+'pot_sideways.png',(d,w,h)=>{
  const src=d.slice();for(let y=316;y<405;y++)for(let x=466;x<568;x++){if(x>=522&&y<348)continue;const wall=x>=522,sy=wall?y-60:y-82,sx=wall?Math.round(x+3+(y-355)*.1*clamp((x-522)/30)):x,i=(y*w+x)*4,j=(sy*w+sx)*4;for(let m=0;m<4;m++)d[i+m]=src[j+m];}
  for(let y=0;y<h;y++)for(let x=565;x<w;x++)d[(y*w+x)*4+3]=0;A.softEdge(d,w,h);});
// Stamp a leafy piece with its joint at (x,y); `ang` turns it, `flip` mirrors it.
function stamp(c,S,x,y,k,ang=0,flip=false){c.save();c.translate(x,y);c.rotate(ang);c.scale(flip?-k:k,k);const [bx,by,bw,bh]=S.box;A.pic(c,S.name,[bx-S.at[0],by-S.at[1],bw,bh],{crop:S.box});c.restore();}

// ── small helpers ──────────────────────────────────────────────────────────
const wash=(c,stops,x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g;};
const EL=(c,x,y,rx,ry,fill,rot=0)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fill();};
const poly=(c,pts)=>{c.beginPath();pts.forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.closePath();};
const stroke=(c,pts,col,w)=>{c.save();c.lineCap=c.lineJoin='round';c.strokeStyle=col;c.lineWidth=w;c.beginPath();pts.forEach((q,i)=>c[i?'lineTo':'moveTo'](...q));c.stroke();c.restore();};
const clipBox=(c,[x,y,w,h],r,fn)=>{c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();fn();c.restore();};
// Line breaks: English only at spaces, Chinese anywhere except before closing punctuation.
function lines(c,str,w){if(!/[A-Za-z]{3}/.test(str))return A.splitLines(c,str,w,22);const out=[];let row='';for(const k of str.split(' ')){const q=row?row+' '+k:k;if(row&&measure(c,q,22)>w){out.push(row);row=k;}else row=q;}out.push(row);return out;}
// Label capsule. Long names wrap inside maxW; `active` fills it with its colour.
function lab(c,p,x,y,col=C.white,o={}){
  const rows=o.maxW?lines(c,D.tr(p),o.maxW-26):[D.tr(p)],lh=26,h=10+rows.length*lh,w=Math.max(...rows.map(r=>measure(c,r,22)))+26;
  if(o.right)x-=w;if(o.center)x-=w/2;x=Math.max(o.minX||8,Math.min((o.maxX||952)-w,x));if(o.up)y-=h;
  if(o.to){const sx=Math.max(x+18,Math.min(x+w-18,o.to[0])),sy=y+h/2;c.save();c.lineCap='round';for(const [k,lw] of [[C.ink,5],[col,2.5]]){c.strokeStyle=k;c.lineWidth=lw;c.beginPath();c.moveTo(sx,sy);c.lineTo(...o.to);c.stroke();}c.fillStyle=col;c.strokeStyle=C.ink;c.lineWidth=1.5;c.beginPath();c.arc(...o.to,5.5,0,TAU);c.fill();c.stroke();c.restore();}
  c.save();c.beginPath();c.roundRect(x,y,w,h,18);if(o.active){c.shadowColor=rgba(col,.6);c.shadowBlur=14;c.fillStyle=wash(c,[[0,tint(col,'#ffffff',.3)],[1,col]],0,y,0,y+h);}else c.fillStyle='rgba(11,26,21,.92)';c.fill();c.shadowBlur=0;c.strokeStyle=o.active?C.white:rgba(col,.8);c.lineWidth=2;c.stroke();c.restore();
  rows.forEach((r,i)=>text(c,r,x+w/2,y+26+i*lh,22,o.active?C.deep:col,'center'));return[x,y,w,h];
}
// Short note: a new line starts at a bracket or after a colon when the whole does not fit.
function para(c,p,x,y,w,col){const str=D.tr(p),i=str.search(/（/),j=str.indexOf('：')+1,k=i>0?i:j,rows=measure(c,str,22)<=w?[str]:k>0&&[str.slice(0,k),str.slice(k)].every(q=>measure(c,q,22)<=w)?[str.slice(0,k),str.slice(k)]:lines(c,str,w);rows.forEach((q,n)=>text(c,q,x,y+n*30,22,col));}
function steps(c,names,cur,x,y,w,h,color){names.forEach((p,k)=>{const yy=y+k*(h+18);if(k)arrow(c,x+w/2,yy-16,x+w/2,yy-2,k<=cur?color:C.edge,3.5);A.card(c,p,x,yy,w,h,k===cur,color);});}
// The sun: a bright disc in a soft corona. Light: a slanted beam with brighter streaks running along it.
function sun(c,x,y,t,r=28){glow(c,x,y,r*4,'#ffd766',.42+.05*Math.sin(t*2));glow(c,x,y,r*2.1,'#fff1a8',.75);const g=c.createRadialGradient(x-r*.2,y-r*.2,r*.1,x,y,r);g.addColorStop(0,'#fffef2');g.addColorStop(.55,'#fff3a6');g.addColorStop(1,'#fdc93a');EL(c,x,y,r,r,g);}
function beam(c,a,b,w0,w1,t,n=7,str=.3){
  const dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,at=(u,k)=>{const w=mix(w0,w1,u)*k;return[a[0]+dx*u+nx*w,a[1]+dy*u+ny*w];};
  const g=c.createLinearGradient(...a,...b);g.addColorStop(0,`rgba(255,236,150,${str*.45})`);g.addColorStop(1,'rgba(255,236,150,0)');c.fillStyle=g;for(const m of [1.08,.9,.7])poly(c,[at(0,-m),at(0,m),at(1,m),at(1,-m)]),c.fill();
  for(let i=0;i<n;i++){const k=((i+.5)/n-.5)*1.8,u=mod(t*.28+i*.618),s=.16,p=at(clamp(u-s/2),k),q=at(clamp(u+s/2),k);stroke(c,[p,q],`rgba(255,246,190,${.6*Math.sin(Math.PI*u)})`,2.6);}
}
// ── plant cells ────────────────────────────────────────────────────────────
const LEAFCELL={light:'#dcf4b4',mid:'#8fc85f',dark:'#3f7c2d',edge:'#244a1b',rim:'#e2f3bd'},SHADECELL={light:'#f1ffd0',mid:'#b3e07c',dark:'#5b973c',edge:'#2b5420',rim:'#f0fbd0'},SKINCELL={light:'#eef8d0',mid:'#bcd98c',dark:'#6d9a49',edge:'#2f5522',rim:'#f2f8d6'};
const RIMPTS=[[.16,0],[.5,0],[.84,0],[1,.13],[1,.5],[1,.87],[.84,1],[.5,1],[.16,1],[0,.87],[0,.5],[0,.13]];
function chloro(c,x,y,r,rot){c.save();c.translate(x,y);c.rotate(rot);const g=c.createRadialGradient(-r*.3,-r*.25,.3,0,0,r*1.1);g.addColorStop(0,'#a8e36a');g.addColorStop(.55,'#469c30');g.addColorStop(1,'#1d5a20');c.fillStyle=g;c.beginPath();c.ellipse(0,0,r,r*.62,0,0,TAU);c.fill();c.restore();}
// One plant cell on a bent sheet: `map(u,v)` gives the canvas point, so a longer outer side really makes longer cells.
function pcell(c,map,u0,u1,v0,v1,pal,o={}){
  const M=(a,b)=>map(mix(u0,u1,a),mix(v0,v1,b)),d=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1]),W=d(M(0,.5),M(1,.5)),H=d(M(.5,0),M(.5,1)),g=o.gap??1.4,ia=g/W,ib=g/H,s=Math.min(W,H),wilt=o.wilt||0;
  const pt=(a,b,k=1)=>M(.5+(a-.5)*(1-2*ia)*k,.5+(b-.5)*(1-2*ib)*k),pts=RIMPTS.map(([a,b],i)=>pt(a,b,1-wilt*(i%3===1?.2:.04)));
  A.cell(c,pts,{wall:Math.min(2.4,s*.07),gloss:.16,...pal,inside:k=>{
    if(s>13){const v=A.closed(RIMPTS.map(([a,b])=>pt(a,b,mix(.66,.4,wilt))));k.fillStyle=o.vac||'rgba(226,250,232,.42)';k.fill(v);k.strokeStyle='rgba(255,255,255,.4)';k.lineWidth=1;k.stroke(v);
      const n=o.chl??6,r=Math.min(6,s*.12),seed=o.seed||0;for(let i=0;i<n;i++){const a=(i+.35+(seed*.37%1))/n*TAU,p=pt(.5+Math.cos(a)*.4,.5+Math.sin(a)*.41);chloro(k,p[0],p[1],r,a+1.3);}
      if(o.nuc!==false){const p=pt(.24,.26);A.nucleus(k,p[0],p[1],Math.min(8,s*.17),'#c99a5b');}}}});
  return pts;
}

// ── Tab 1: animal behaviour ────────────────────────────────────────────────
const animalExamples=[
 {name:P('飛蛾趨向燈光','Moths approach light'),file:null,answer:'innate',text:P('依課本例子，飛蛾趨光不需要先經過個別訓練，屬先天性行為。不是所有動物的所有行為都只能靠先天。','In the textbook example, moth light-seeking does not require individual training and is innate. This does not mean every animal behavior is innate.')},
 {name:P('黑猩猩用工具取食','Chimpanzees use tools'),file:R_DIR+'chimp_termites.jpg',answer:'learned',text:P('課本以黑猩猩學習用細枝取食為例；經驗與練習會影響學習行為。先天因素與學習也可能一起影響實際行為。','The textbook uses chimpanzees learning to use twigs for feeding. Experience affects learned behavior. Innate factors and learning can both influence real behavior.')},
 {name:P('人練習作畫','People practise painting'),file:R_DIR+'painting_hands.jpg',answer:'learned',text:P('作畫的技巧可經觀察、練習與經驗改善，是學習行為的例子。','Painting skills can improve through observation, practice and experience: an example of learned behavior.')}
];
// Moth seen from above, head up: one painted right wing pair (mirrored for the left) and a furry body.
const FW=[[4,-9],[22,-26],[44,-39],[64,-43],[69,-36],[63,-19],[54,-1],[42,5],[20,3],[4,0]],HW=[[4,-3],[24,0],[44,4],[50,16],[43,31],[28,39],[14,31],[5,14]];
function wing(c,pts,base,seed,fore){
  const path=A.closed(pts),rand=rng(seed),root=[4,-4];
  c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=5;c.shadowOffsetY=2;c.fillStyle=base[1];c.fill(path);c.restore();
  c.save();c.clip(path);const g=c.createRadialGradient(...root,4,...root,72);g.addColorStop(0,base[2]);g.addColorStop(.35,base[0]);g.addColorStop(.75,base[1]);g.addColorStop(1,base[2]);c.fillStyle=g;c.fillRect(0,-60,90,120);
  const band=(r,w,col,j)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();for(let i=0;i<=44;i++){const a=-1.25+i/44*2.9,q=r+Math.sin(i*j)*1.6+Math.sin(i*.37)*2;c[i?'lineTo':'moveTo'](root[0]+Math.cos(a)*q,root[1]+Math.sin(a)*q);}c.stroke();};
  for(const [r,w,col,j] of fore?[[20,3,rgba(base[2],.85),.9],[23,1.3,'rgba(255,240,208,.6)',.9],[43,4,rgba(base[2],.75),1.3],[47,1.8,'rgba(255,240,208,.75)',1.3],[60,5,rgba(base[2],.5),1.7]]:[[25,3,rgba(base[2],.6),1.1],[28,1.4,'rgba(255,240,208,.55)',1.1],[41,5,rgba(base[2],.6),1.5]])band(r,w,col,j);
  for(let i=0;i<9;i++){const a=mix(fore?-.82:-.05,fore?.12:1.35,i/8);stroke(c,[root,[root[0]+Math.cos(a)*76,root[1]+Math.sin(a)*76]],rgba(base[2],.34),.7);}
  for(let i=0;i<620;i++){const a=-1.2+rand()*2.9,r=rand()*76,x=root[0]+Math.cos(a)*r,y=root[1]+Math.sin(a)*r,l=1.5+rand()*2.4;c.strokeStyle=rand()<.5?'rgba(255,238,205,.2)':rgba(base[2],.24);c.lineWidth=.5;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke();}
  const e=fore?[38,-22,4]:[32,17,3.2];EL(c,e[0],e[1],e[2]*1.25,e[2],base[2]);EL(c,e[0],e[1],e[2]*.8,e[2]*.62,'#e9cf9a');EL(c,e[0],e[1],e[2]*.4,e[2]*.34,'#2a1c10');
  c.strokeStyle='rgba(255,240,212,.5)';c.lineWidth=2.4;c.stroke(path);c.restore();c.strokeStyle=rgba('#2c1d10',.8);c.lineWidth=.9;c.stroke(path);
}
function mothBody(c){
  const rand=rng(4);c.lineCap='round';
  for(const s of [-1,1]){const pts=A.curve([[s*2,-17],[s*7,-25],[s*15,-32],[s*24,-35]],1.5);stroke(c,pts,'#4a3620',1.1);pts.forEach((p,i)=>{if(i%1===0&&i>2){const l=3.6*Math.sin(Math.PI*i/pts.length)+.6;stroke(c,[p,[p[0]+s*l*.35,p[1]-l]],'#7a5c38',.6);stroke(c,[p,[p[0]+s*l*.6,p[1]+l*.8]],'#7a5c38',.6);}});}
  A.mass(c,[{path:A.curve([[0,0],[0,16],[0,34]],1.5),w0:13,w1:5}],[],A.ramp('#4a3620','#a98a5e','#ecd9b0',7),{edge:'#2c1d10',edgeW:.8,shadow:'rgba(0,0,0,.4)'});
  for(let i=0;i<7;i++){const y=5+i*4.4,w=mix(6.2,2.8,i/6);c.strokeStyle='rgba(58,38,20,.6)';c.lineWidth=1.2;c.beginPath();c.ellipse(0,y-1.4,w,2,0,.1*Math.PI,.9*Math.PI);c.stroke();}
  EL(c,0,-5,8.6,10.5,'#6a4e30');for(let i=0;i<420;i++){const a=rand()*TAU,r=Math.sqrt(rand())*1.02,x=Math.cos(a)*8.6*r,y=-5+Math.sin(a)*10.5*r;c.strokeStyle=['#c9aa78','#8d6c43','#5b4126','#e8d3a6'][i%4];c.lineWidth=.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*1.4,y+2.8+rand()*1.6);c.stroke();}
  EL(c,0,-17,4.6,4,'#8d6c43');for(let i=0;i<60;i++){const x=(rand()-.5)*8,y=-17+(rand()-.5)*6;stroke(c,[[x,y],[x*1.1,y+1.8]],i%2?'#d6bb8a':'#5b4126',.6);}
  for(const s of [-1,1])A.sphere(c,s*3.7,-18.2,2,'#2a1c10');
}
const MOTHS=[['#c8a878','#8f6c43','#4d3520'],['#d9cbb0','#a08c70','#5b4a38'],['#b98f5c','#7f5832','#3f2814']];
function moth(c,x,y,k,ang,flap,kind){
  c.save();c.translate(x,y);c.rotate(ang);c.scale(k,k);const m=MOTHS[kind%3],box=[-4,-50,82,96];
  for(const s of [-1,1]){c.save();c.scale(s*mix(1,.38,flap),1);c.rotate(-.1*flap);A.still(c,'mothH'+kind%3,box,q=>wing(q,HW,m,7,false));A.still(c,'mothF'+kind%3,box,q=>wing(q,FW,m,5,true));c.restore();}
  A.still(c,'mothB',[-32,-42,64,84],mothBody);c.restore();
}
const SC=[30,40,560,500];
function lampStill(c){
  A.pic(c,NIGHT,SC,{fit:'cover'});c.fillStyle='rgba(5,12,28,.84)';c.fillRect(...SC);const r=c.createRadialGradient(310,255,20,310,255,330);r.addColorStop(0,'rgba(255,214,110,.5)');r.addColorStop(.35,'rgba(196,142,58,.24)');r.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=r;c.fillRect(...SC);
}
function bulb(c){
  stroke(c,[[310,36],[310,150]],'#0c0f10',8);stroke(c,[[308.5,36],[308.5,150]],'#59605f',2);
  c.fillStyle=wash(c,[[0,'#16191a'],[.35,'#6d7472'],[.6,'#2b3030'],[1,'#0b0d0e']],282,0,338,0);c.beginPath();c.moveTo(300,138);c.lineTo(320,138);c.quadraticCurveTo(338,146,338,166);c.lineTo(338,186);c.lineTo(282,186);c.lineTo(282,166);c.quadraticCurveTo(282,146,300,138);c.fill();
  c.fillStyle=wash(c,[[0,'#5b3d12'],[.3,'#f1d083'],[.55,'#b98431'],[1,'#4a300c']],290,0,330,0);c.fillRect(290,186,40,22);for(let i=0;i<4;i++)stroke(c,[[290,189+i*5.5],[330,191+i*5.5]],'rgba(60,36,8,.75)',1.6);
  const g=new Path2D();g.moveTo(292,206);g.bezierCurveTo(292,228,250,240,250,284);g.bezierCurveTo(250,322,278,344,310,344);g.bezierCurveTo(342,344,370,322,370,284);g.bezierCurveTo(370,240,328,228,328,206);g.closePath();
  const f=c.createRadialGradient(310,276,4,310,280,72);f.addColorStop(0,'rgba(255,253,232,.98)');f.addColorStop(.4,'rgba(255,232,140,.86)');f.addColorStop(.8,'rgba(255,190,74,.55)');f.addColorStop(1,'rgba(255,220,150,.42)');c.fillStyle=f;c.fill(g);
  c.save();c.clip(g);stroke(c,[[303,206],[300,250],[286,268]],'#7a5a26',2.2);stroke(c,[[317,206],[320,250],[334,268]],'#7a5a26',2.2);stroke(c,A.curve([[286,268],[294,282],[302,266],[310,282],[318,266],[326,282],[334,268]],2),'#fff9dc',4);stroke(c,A.curve([[286,268],[294,282],[302,266],[310,282],[318,266],[326,282],[334,268]],2),'#ffb52e',1.4);
  c.lineWidth=9;c.strokeStyle='rgba(255,240,200,.22)';c.stroke(g);c.restore();c.strokeStyle='rgba(255,246,214,.85)';c.lineWidth=2;c.stroke(g);
  c.save();c.clip(g);EL(c,276,274,6,26,'rgba(255,255,255,.62)',.24);EL(c,346,306,4,14,'rgba(255,255,255,.35)',.5);c.restore();
}
function drawMothScene(c,t){
  clipBox(c,SC,16,()=>{A.still(c,'night',SC,lampStill,[NIGHT]);
    glow(c,310,280,230,'#ffd766',.5+.04*Math.sin(t*9));
    const list=[0,1,2,3,4].map(k=>{const ph=k*1.37,r=92+k*27+18*Math.sin(t*.9+ph),a=t*(1.1+k*.18)*.72+ph;return{k,a,x:310+Math.cos(a)*r*1.16,y:276+Math.sin(a)*r*.7,z:Math.sin(a)};});
    const one=q=>{const s=(1.05+.24*q.z)*(1-.05*q.k);moth(c,q.x,q.y,s*.92,q.a+Math.PI,.5-.5*Math.cos(t*19+q.k*2),q.k);};
    list.filter(q=>q.z<0).forEach(one);A.still(c,'bulb',[244,30,132,320],bulb);glow(c,310,276,64,'#fff3b0',.45);list.filter(q=>q.z>=0).forEach(one);});
}
function drawAnimal(c,s,t){
  const q=animalExamples[s.example];
  if(q.file)clipBox(c,SC,16,()=>A.pic(c,q.file,SC,{fit:'cover'}));else drawMothScene(c,t);
  c.save();c.strokeStyle='#e3cf52';c.lineWidth=2.5;c.beginPath();c.roundRect(...SC,16);c.stroke();c.restore();
  text(c,P('AI 教學插圖（非實拍）','AI teaching illustration (not a photo)'),40,570,22,C.muted);
  panel(c,610,40,330,500);
  let y=88;y+=wrap(c,q.name,632,y,290,28,C.yellow);
  const ask=P('需要個別的經驗與練習，才會這樣做嗎？','Does it need individual experience and practice?');lines(c,D.tr(ask),262).forEach((q,i)=>text(c,q,632,Math.max(150,y+16)+i*33,24,C.white));
  if(s.answer==='none'){c.save();c.setLineDash([9,7]);c.strokeStyle=rgba(C.cyan,.6);c.lineWidth=2.5;c.beginPath();c.roundRect(632,300,286,150,16);c.stroke();c.restore();
    text(c,'?',775,366,52,rgba(C.cyan,.9),'center');const rows=lines(c,D.tr(P('先在上方選「先天性」或「學習」','Choose “Innate” or “Learned” above')),262);rows.forEach((r,i)=>text(c,r,775,400+i*30,22,C.cyan,'center'));return;}
  const ok=s.answer===q.answer,kind=q.answer==='innate',col=ok?(kind?C.green:C.cyan):C.orange;
  c.save();c.shadowColor=rgba(col,.5);c.shadowBlur=20;c.fillStyle=wash(c,[[0,tint(col,'#16352c',.62)],[1,tint(col,'#10261f',.82)]],0,280,0,480);c.beginPath();c.roundRect(632,280,286,200,16);c.fill();c.shadowBlur=0;c.strokeStyle=col;c.lineWidth=3;c.stroke();c.restore();
  A.sphere(c,775,328,32,col);text(c,ok?'✓':'?',775,342,40,C.deep,'center');
  text(c,ok?(kind?P('先天性行為','Innate behavior'):P('學習行為','Learned behavior')):P('再想一想','Think again'),775,406,30,col,'center');
  text(c,ok?(kind?P('不需要先學','No learning needed'):P('經驗與練習影響','Shaped by experience')):P('它需要先學嗎？','Must it be learned?'),775,446,22,C.white,'center');
}

// ── Tab 2: phototropism — light makes auxin uneven, the shaded side elongates more ──
const LIGHT_POS={'-1':[62,66],'0':[200,62],'1':[578,66]},SEG=12;
// A seedling in normal proportion: thin stem, pot about as wide as the leaves. Its cells are shown in a close-up beside it.
function stemGeometry(base,L,theta){
  const w=[];for(let i=0;i<SEG;i++)w.push(Math.pow((i+1)/SEG,1.3));const sum=w.reduce((a,b)=>a+b,0);
  const pts=[[...base]],heads=[];let acc=0;const l=L/SEG;
  for(let i=0;i<SEG;i++){acc+=w[i]/sum;const hi=-Math.PI/2+theta*(acc-w[i]/sum/2);heads.push(hi);const p=pts[i];pts.push([p[0]+Math.cos(hi)*l,p[1]+Math.sin(hi)*l]);}
  return{pts,heads};
}
function lightTimeline(s){const tt=Math.max(0,s.elapsed-s.start);return{tt,shift:s.light===0?0:ease(clamp((tt-.8)/2.6)),grow:ease(clamp((tt-2.2)/10)),bend:s.light===0?0:ease(clamp((tt-3.4)/9))};}
const COLS=[-1,-.66,0,.66,1],ROWS=5;
// Close-up of a short length of stem. The bend is an arc, so the outer (shaded) side really is longer and its cells are longer.
function zoomStem(box,dir,grow,bend){
  const [x,y,w,h]=box,cx=x+w/2-dir*42,y0=y+h-92,len=262+50*grow,phi=.68*bend*(dir?1:0),W=64;
  const map=(u,v)=>{const f=v/ROWS,a=phi*f,R=phi>.001?len/phi:0,px=R?R*(1-Math.cos(a)):0,py=R?R*Math.sin(a):len*f,d=dir||1;
    return[cx+d*px+u*W*Math.cos(a),y0-py+d*u*W*Math.sin(a)];};
  return{map,cx,y0,len,W};
}
function zoomCells(c,Z,dir){
  const edge=[];for(let i=0;i<=ROWS*4;i++)edge.push(Z.map(1.07,i/4));for(let i=ROWS*4;i>=0;i--)edge.push(Z.map(-1.07,i/4));
  c.save();c.shadowColor='rgba(3,12,8,.7)';c.shadowBlur=16;c.shadowOffsetY=5;c.fillStyle='#2c5a22';poly(c,edge);c.fill();c.restore();
  for(let i=0;i<ROWS;i++)for(let k=0;k<4;k++){const skin=k===0||k===3,shade=dir!==0&&(COLS[k]+COLS[k+1])*dir<0;
    pcell(c,Z.map,COLS[k],COLS[k+1],i+1,i,shade?SHADECELL:skin?SKINCELL:LEAFCELL,{chl:skin?0:5,nuc:!skin,seed:i*3+k,gap:1.6});}
}
function room(c,dir,floor=true){ // a dim room; the side with the window is brighter
  const x=dir<0?20:dir>0?620:320,g=c.createRadialGradient(x,80,20,x,80,620);g.addColorStop(0,'#4d6a4a');g.addColorStop(.35,'#274a3b');g.addColorStop(1,'#10271f');c.fillStyle=g;c.fillRect(20,20,600,560);
  if(!floor)return;c.fillStyle=wash(c,[[0,'#5d4630'],[.12,'#7b5d3e'],[1,'#33251a']],0,560,0,600);c.fillRect(20,560,600,22);
}
function drawSeedling(c,s,t){
  const {tt,shift,grow,bend}=lightTimeline(s),dir=s.light,base=[dir>0?410:dir<0?230:172,400],G=stemGeometry(base,128+102*grow,dir*.92*bend),{pts,heads}=G,tip=pts[SEG],lp=LIGHT_POS[String(dir)];
  const box=[dir<0||dir===0?336:36,36,268,532],K=.78;
  clipBox(c,[20,20,600,560],16,()=>{
    A.still(c,'room'+dir,[20,20,600,560],k=>room(k,dir));sun(c,lp[0],lp[1],t,28);
    const mid=pts[Math.round(SEG*.7)];beam(c,lp,[mid[0],mid[1]],16,dir?100:110,t);
    A.still(c,'clay'+dir,[base[0]-110,base[1]-40,220,230],k=>{A.pic(k,CLAY,[base[0]-118.5*K,base[1]-34*K,236*K,246*K],{crop:[247,214,236,246]});},[CLAY]);
    // thin stem, tapering toward the tip
    const half=i=>mix(7.5,4,i/SEG),side=(i,k)=>{const h=heads[Math.min(SEG-1,i)];return[pts[i][0]-Math.sin(h)*half(i)*k,pts[i][1]+Math.cos(h)*half(i)*k];};
    const outline=[];for(let i=0;i<=SEG;i++)outline.push(side(i,1));for(let i=SEG;i>=0;i--)outline.push(side(i,-1));
    c.save();c.lineJoin='round';poly(c,outline);c.strokeStyle='#40601f';c.lineWidth=2.6;c.stroke();c.fillStyle='#9fbe58';c.fill();c.restore();
    stroke(c,pts.map((_,i)=>side(i,dir>0?-.45:.45)),'rgba(236,250,190,.8)',2.2);
    const at=(i,S,k,turn,flip)=>stamp(c,S,pts[i][0],pts[i][1],k,heads[Math.min(SEG-1,i)]+Math.PI/2+turn,flip);
    at(4,LEAF_L,.62,0);at(6,LEAF_R,.66,-.15);
    stamp(c,CROWN,tip[0],tip[1]+3,.5,heads[SEG-1]+Math.PI/2);
    A.still(c,'crumbs'+dir,[base[0]-40,base[1]-18,80,32],k=>{const r=rng(8);for(let i=0;i<30;i++){const x=base[0]-22+r()*44,y=base[1]+1+r()*7,q=1.5+r()*3;EL(k,x,y,q*1.2,q,['#2a1d14','#3b2a1d','#1c130d','#5a4431'][i%4]);}});
    // where the close-up is taken from
    const q=pts[Math.round(SEG*.5)],mark=[q[0]-22,q[1]-22,44,44];A.dashed(c,mark,C.yellow,2.5);A.link(c,mark,box,.5);
    // close-up panel
    c.save();c.beginPath();c.roundRect(...box,18);c.fillStyle='#0f261e';c.fill();c.strokeStyle=C.yellow;c.lineWidth=2.5;c.stroke();c.restore();
    clipBox(c,box,18,()=>{
      const Z=zoomStem(box,dir,grow,bend),mx=box[0]+box[2]/2;
      text(c,P('莖的局部放大','Stem close-up'),mx,box[1]+34,24,C.yellow,'center');
      const lg=P('紫點＝生長素','Purple = auxin'),lw=measure(c,lg,22);A.sphere(c,mx-lw/2-10,box[1]+62,8,AUXIN);text(c,lg,mx+10,box[1]+70,22,C.white,'center');
      if(tt>14)A.still(c,'zoomcells'+dir,[box[0],box[1],box[2],box[3]],k=>zoomCells(k,Z,dir));else zoomCells(c,Z,dir);
      // auxin comes down from the tip; one-sided light gathers it on the shaded side
      for(let k=0;k<22;k++){const u=mod(t*.11+k/22),even=((k*.618)%1-.5)*1.55,lat=mix(even,-dir*(.3+.6*((k*.37)%1)),shift)*.92,p=Z.map(lat,(1-u)*ROWS);fade(c,smooth(u/.06)*smooth((1-u)/.06),()=>A.sphere(c,p[0],p[1],6.4,AUXIN));}
      if(dir!==0){const sx=Z.cx+dir*74,ex=mx+dir*122,ay=Z.y0-52;arrow(c,ex,ay,sx+dir*6,ay,C.yellow,4);text(c,P('光','Light'),(ex+sx)/2+dir*6,ay-14,22,C.yellow,'center');}
      const by=box[1]+box[3]-76,L=box[0]+10,R=box[0]+box[2]-10;
      if(dir===0)lab(c,P('兩側伸長一樣多','Both sides grow equally'),mx,by+14,C.green,{center:true,maxW:250});
      else fade(c,.35+.65*smooth((bend-.2)/.2),()=>{
        lab(c,P('背光側：伸長多','Shaded: more'),dir>0?L:R,by,C.pink,{right:dir<0,maxW:128});
        lab(c,P('向光側：伸長少','Lit: less'),dir>0?R:L,by,C.yellow,{right:dir>0,maxW:128});});
    });
  });
  c.save();c.strokeStyle=C.edge;c.lineWidth=2;c.beginPath();c.roundRect(20,20,600,560,16);c.stroke();c.restore();
  return{tt,dir};
}
// Close-up: export pumps sit at the bottom of each cell; one-sided light moves them to the face toward the shaded side.
const pump=(c,x,y,ang)=>{c.save();c.translate(x,y);c.rotate(ang);A.still(c,'pump',[-20,-16,46,32],k=>{
  k.save();k.shadowColor='rgba(20,8,0,.6)';k.shadowBlur=5;k.shadowOffsetY=2;k.fillStyle='#a3480f';k.beginPath();k.roundRect(-13,-12,28,24,9);k.fill();k.restore();
  for(const s of [-1,1]){k.fillStyle=wash(k,s<0?[[0,'#ffe0b8'],[.5,'#fb923c'],[1,'#a84a10']]:[[0,'#d9741f'],[.5,'#fb923c'],[1,'#7a330a']],0,s<0?-12:3,0,s<0?-3:12);k.beginPath();k.roundRect(-13,s<0?-12:3,28,9,5);k.fill();k.strokeStyle='#5f2706';k.lineWidth=1.3;k.stroke();}
  k.fillStyle='#3a1705';k.fillRect(-12,-3,26,6);k.fillStyle='#ffd9a8';k.beginPath();k.moveTo(14,-6.5);k.lineTo(24,0);k.lineTo(14,6.5);k.closePath();k.fill();k.strokeStyle='#5f2706';k.stroke();});c.restore();};
function drawPumpCells(c,s,t){
  const tt=Math.max(0,t-s.start),dir=s.light,shift=dir===0?0:ease(clamp((tt-1)/4)),right=dir<0,CW=134,CH=112,GX=119,GY=92;
  const target=right?0:Math.PI,theta=Math.PI/2+shift*(target-Math.PI/2),lp=dir===0?[500,66]:dir<0?[66,150]:[574,150];
  clipBox(c,[20,20,600,560],16,()=>{
    A.still(c,'roomB'+dir,[20,20,600,560],k=>room(k,dir,false));sun(c,lp[0],lp[1],t,24);beam(c,lp,dir===0?[330,300]:[dir<0?230:410,300],10,120,t,6,.26);
    A.still(c,'pcells'+dir,[GX-14,GY-14,3*CW+28,3*CH+28],k=>{k.save();k.shadowColor='rgba(3,12,8,.7)';k.shadowBlur=16;k.fillStyle='#2c5a22';k.beginPath();k.roundRect(GX-4,GY-4,3*CW+8,3*CH+8,20);k.fill();k.restore();
      for(let r=0;r<3;r++)for(let q=0;q<3;q++){const shade=dir!==0&&(right?q===2:q===0);pcell(k,(u,v)=>[GX+u*CW,GY+v*CH],q,q+1,r,r+1,shade?SHADECELL:LEAFCELL,{gap:3,chl:9,seed:r*3+q});}});
    for(let r=0;r<3;r++)for(let k=0;k<3;k++){
      const cx=GX+(k+.5)*CW,cy=GY+(r+.5)*CH,rx=CW/2-9,ry=CH/2-9,shaded=dir!==0&&(right?k===2:k===0),lit=dir!==0&&(right?k===0:k===2);
      const n=Math.round(shaded?mix(6,12,shift):lit?mix(6,2,shift):6);
      for(let i=0;i<n;i++){const a=i*2.4+r+k+.12*Math.sin(t*1.4+i),rr=12+(i*7)%26;A.sphere(c,cx+Math.cos(a)*rr+4,cy+Math.sin(a)*rr*.7+2,5.6,AUXIN);}
      const out=[Math.cos(theta),Math.sin(theta)];
      for(const d of [-.42,0,.42]){const a=theta+d,px=cx+Math.cos(a)*(rx+3),py=cy+Math.sin(a)*(ry+3);pump(c,px,py,theta+d*.35);
        for(let j=0;j<2;j++){const u=mod(t*.7+j*.5+d+r*.13+k*.21),X=mix(px-out[0]*24,px+out[0]*36,u);if(X<GX||X>GX+3*CW)continue;fade(c,smooth(u/.15)*smooth((1-u)/.2),()=>A.sphere(c,mix(px-out[0]*24,px+out[0]*36,u),mix(py-out[1]*24,py+out[1]*36,u),5.2,AUXIN));}}}
  });
  c.save();c.strokeStyle='#e3cf52';c.lineWidth=2.5;c.beginPath();c.roundRect(20,20,600,560,16);c.stroke();c.restore();
  lab(c,P('放大：莖尖下方的細胞','Close-up: cells below the shoot tip'),34,34,C.yellow);
  const litX=GX+(right?0:2)*CW+CW/2,shX=GX+(right?2:0)*CW+CW/2;
  if(dir!==0){text(c,P('向光側','Lit side'),litX,GY+3*CH+32,24,C.yellow,'center');text(c,P('背光側','Shaded side'),shX,GY+3*CH+32,24,C.pink,'center');}
  c.save();c.translate(50,500);c.scale(.8,.8);pump(c,0,0,0);c.restore();text(c,P('橘色＝出口幫浦（PIN 蛋白，示意）','Orange = PIN pumps (symbol)'),78,508,22,C.white);
  const w=measure(c,P('紫點＝生長素','Purple = auxin'),22);A.sphere(c,594-w-16,500,8,AUXIN);text(c,P('紫點＝生長素','Purple = auxin'),594,508,22,C.white,'right');
  const msg=dir===0||shift<.35?P('幫浦在細胞底部：生長素往下送','Pumps at the cell bottom: auxin goes down'):P('幫浦轉到朝背光側那面：生長素被送往背光側','Pumps face the shaded side: auxin goes there');
  c.save();c.fillStyle='rgba(11,26,21,.9)';c.strokeStyle=rgba(C.cyan,.7);c.lineWidth=2;c.beginPath();c.roundRect(34,526,572,42,12);c.fill();c.stroke();c.restore();text(c,msg,320,555,22,C.cyan,'center');
  return{shift,dir};
}
function drawLight(c,s,t){
  let tt,dir,cellShift=0;const cells=s.view==='cells';
  panel(c,640,20,300,560);
  if(cells){const r=drawPumpCells(c,s,t);dir=r.dir;cellShift=r.shift;tt=0;}else({tt,dir}=drawSeedling(c,s,t));
  const F=A.pic(c,R_DIR+'seedling_pot.png',[652,28,276,136],{flip:dir<0,crop:[230,0,500,456]});
  if(cells){const r=F.rect([396,96,64,64]);A.dashed(c,r,C.yellow,2.5);A.link(c,r,[20,34,600,130],.55);}
  wrap(c,P('生活中：窗邊的植物彎向光（AI 插圖）','Windowsill plant bends to light (AI)'),655,190,270,22,C.muted);
  const names=dir===0?[P('光從上方照射','Light from above'),P('生長素平均分布','Auxin stays even'),P('兩側伸長一樣多','Both sides elongate equally'),P('莖直直往上長','The shoot grows straight')]
    :[P('單側光照射','Light from one side'),P('生長素移到背光側','Auxin moves to the shaded side'),P('背光側細胞伸長較快','Shaded-side cells elongate faster'),P('莖彎向光','The shoot bends to light')];
  const cur=cells?(dir===0?1:cellShift<.35?0:1):tt<1.2?0:tt<3.6?1:tt<8?2:3;
  steps(c,names,cur,655,250,270,64,dir===0?C.green:AUXIN);
}

// ── Tab 3: gravitropism, a clear pot lying on its side ─────────────────────
function curvePath(start,h0,h1,len,n=22,pw=1.4){const pts=[[...start]];for(let i=0;i<n;i++){const u=(i+.5)/n,h=mix(h0,h1,Math.pow(u,pw)),p=pts[i];pts.push([p[0]+Math.cos(h)*len/n,p[1]+Math.sin(h)*len/n]);}return pts;}
const PK=.56,PX=86,PY=206,pp=(x,y)=>[PX+x*PK,PY+y*PK],SOILP=[[42,140],[75,106],[150,99],[250,90],[330,78],[385,66],[436,62],[446,150],[449,240],[455,330],[463,442],[425,449],[250,444],[92,436],[58,384],[40,300],[33,220]].map(q=>pp(...q)),SOILC=(()=>{const r=rng(31);return A.closed(A.even(SOILP.concat([SOILP[0]]),7).slice(0,-1).map(([x,y])=>[x+(r()-.5)*2,y+(r()-.5)*(y<PY+100?5:1.5)]));})();
const RR=A.ramp('#8d7448','#e6d3a4','#fffbec',7),SR=A.ramp('#33571f','#8dbb52','#f0fbc4',9);
function clearPot(c){
  EL(c,PX+270*PK,PY+474*PK,190,12,'rgba(0,0,0,.42)');A.pic(c,CLEAR,[PX,PY,896*PK,484*PK]);
  c.save();c.clip(SOILC);for(const [x,f] of [[0,false],[150,true]])A.pic(c,SOIL,[PX+x-10,PY+30,190,150],{crop:[60,50,700,250],fit:'cover',flip:f});for(const [x,f] of [[0,true],[150,false]])A.pic(c,SOIL,[PX+x-10,PY+150,190,120],{crop:[60,50,700,250],fit:'cover',flip:f});
  c.fillStyle='rgba(28,17,9,.38)';c.fillRect(PX,PY,300,280);const r=rng(6);for(let i=0;i<46;i++){const x=PX+r()*255,y=PY+40+r()*210,q=1.6+r()*2.6;EL(c,x,y+1,q*1.4,q,'rgba(0,0,0,.4)',r()*3);EL(c,x,y,q*1.3,q*.9,['#c9a878','#8d6b45','#d9c6a0'][i%3],r()*3);}c.restore();
}
function potGlass(c){ // the see-through wall in front of the soil: soft reflections and the moulded band
  c.save();c.clip(SOILC);c.fillStyle=wash(c,[[0,'rgba(235,246,250,.62)'],[.13,'rgba(235,246,250,.2)'],[.24,'rgba(235,246,250,.34)'],[.36,'rgba(235,246,250,.03)'],[.85,'rgba(235,246,250,.02)'],[1,'rgba(235,246,250,.3)']],0,PY+62*PK,0,PY+448*PK);c.fillRect(PX,PY,300,280);
  c.restore();
  const band=A.curve([pp(402,46),pp(382,120),pp(374,240),pp(386,350),pp(424,458)],3);stroke(c,band,'rgba(20,26,28,.75)',4.5);stroke(c,band,'rgba(240,248,250,.85)',2.2);stroke(c,band.map(q=>[q[0]+5,q[1]]),'rgba(240,248,250,.3)',2);
}
const ROOTS=[[0,0,1,11],[-8,-44,.92,9],[4,-86,.78,8],[2,30,.72,9],[-2,-22,.62,7],[4,58,.46,7]];
function drawGravity(c,s,t){
  const p=s.stage==='initial'?0:s.stage==='later'?1:ease(clamp((t-s.start)/11));
  panel(c,20,20,600,560);
  // gravity
  c.save();c.fillStyle=wash(c,[[0,rgba(C.cyan,.15)],[1,C.cyan]],0,150,0,410);c.shadowColor=rgba(C.cyan,.5);c.shadowBlur=12;poly(c,[[45,150],[59,150],[59,400],[72,400],[52,432],[32,400],[45,400]]);c.fill();c.restore();
  text(c,P('引力','Gravity'),30,134,26,C.cyan);text(c,P('向下','down'),30,464,22,C.cyan);
  A.still(c,'clearpot',[PX-10,PY-10,360,300],clearPot,[CLEAR,SOIL]);
  // roots inside the soil: they first point to the pot bottom, then the growing ends turn downward
  const foot=pp(452,262);c.save();c.clip(SOILC);
  const tubes=[],hairs=[];ROOTS.forEach(([dx,dy,k,w],i)=>{const st=[foot[0]-2+dx*.4,foot[1]+dy*.2],len=(128+44*p)*k+18,side=dy*.0042,path=curvePath(st,Math.PI-side,Math.PI-side*(1-p)-1.42*p*(k>.6?1:.9),len,26,1.1);tubes.push({path,w0:w,w1:2.4,pow:.8});
    for(const [u0,sg0,l] of [[.3,1,30],[.5,-1,22],[.7,1,17]]){const u=u0+(i*.37%1-.5)*.16,sg=i%2?-sg0:sg0;const q=A.at(path,u),j=Math.floor(u*25),h=Math.atan2(path[j+1][1]-path[j][1],path[j+1][0]-path[j][0])+sg*.75,h1=mix(h,Math.PI/2,.62*p);tubes.push({path:curvePath(q,h,h1,l*k*(1+.35*p),10,1),w0:3.4,w1:1.3});}
    for(let j=8;j<path.length-1;j+=1){const n=A.normal(path,j);for(const sg of [-1,1])hairs.push([path[j],[path[j][0]+n[0]*sg*(5+j%3),path[j][1]+n[1]*sg*(5+j%3)]]);}});
  if(p>0){c.save();c.setLineDash([7,6]);for(const [dx,dy,k] of ROOTS.slice(0,4)){const y=foot[1]+dy*.2,sd=dy*.0042,l=(128*k+18);stroke(c,[[foot[0]-2,y],[foot[0]-2-Math.cos(sd)*l,y+Math.sin(sd)*l]],'rgba(255,250,232,.62)',2.4);}c.restore();}
  for(const h of hairs)stroke(c,h,'rgba(255,248,226,.42)',.8);A.mass(c,tubes,[],RR,{edge:'#4a3418',edgeW:1});c.restore();
  A.still(c,'potglass',[PX-10,PY-10,360,300],potGlass);
  // shoot: leaves the opening horizontally, then curves upward
  const st=pp(500,262),sp=curvePath(st,0,-1.52*p,118+84*p,28),tip=sp[28],th=Math.atan2(tip[1]-sp[26][1],tip[0]-sp[26][0]);
  if(p>0){c.save();c.setLineDash([8,7]);stroke(c,[[st[0]+20,st[1]],[600,st[1]]],'rgba(242,236,217,.55)',2.6);c.restore();}
  const node=(j,S,sg,k,a)=>{const q=sp[j],h=Math.atan2(sp[j+1][1]-sp[j][1],sp[j+1][0]-sp[j][0]),n=A.normal(sp,j);stamp(c,S,q[0]+n[0]*sg*4,q[1]+n[1]*sg*4,k,h+a,false);};
  node(18,LEAF_L,-1,.5,Math.PI/2);node(13,LEAF_R,1,.46,Math.PI/2);node(8,LEAF_S,-1,.56,.35);
  stamp(c,CROWN,tip[0],tip[1],.46,th+Math.PI/2);
  A.tube(c,sp,12,6,SR,{edge:'#22380f'});
  const crumb=rng(3);for(let i=0;i<16;i++)EL(c,st[0]-4+crumb()*9,st[1]-14+crumb()*28,2.4+crumb()*2,2+crumb()*2,['#2a1d14','#463324','#1c130d'][i%3]);
  text(c,P('透明花盆（教學示意）','Clear pot (teaching model)'),100,196,22,C.muted);
  lab(c,P('莖：向上長（負向地性）','Shoot: up (negative)'),606,36,C.green,{right:true,active:p>.4,to:[tip[0]+Math.cos(th)*82,tip[1]+Math.sin(th)*82]});
  lab(c,P('根：向下長（正向地性）','Root: down (positive)'),110,496,ROOT,{active:p>.4,to:A.at(tubes[0].path,.8)});
  if(p>0)text(c,P('虛線＝剛側放時的方向','Dashed = first direction'),606,566,22,C.muted,'right');
  panel(c,640,20,300,560);
  A.pic(c,R_DIR+'pot_sideways.png',[650,34,280,160]);
  para(c,P('側放一段時間後的盆栽（AI 插圖）','A pot left on its side for a while (AI picture)'),655,222,270,C.muted);
  const box=(q,y,h,col)=>{c.save();c.fillStyle=rgba(col,.12);c.strokeStyle=rgba(col,.75);c.lineWidth=2;c.beginPath();c.roundRect(655,y,270,h,14);c.fill();c.stroke();c.restore();const rows=lines(c,D.tr(q),246);rows.forEach((r,i)=>text(c,r,790,y+h/2-(rows.length-1)*14+8+i*28,22,col,'center'));};
  box(P('根：朝引力方向生長','Roots: with gravity'),280,64,ROOT);box(P('莖：背著引力生長','Shoots: against gravity'),358,64,C.green);box(P('正、負不是好壞，而是和引力同向或反向','Positive / negative = with or against gravity, not good or bad'),436,124,C.cyan);
}

// ── Tab 4: thigmotropism — contact slows growth on the touching side ─────────
const STAKE_X=440,ST_R=24,TBASE=[150,470],TC=[268,270],TQ=[STAKE_X-ST_R-4,310],TR=A.ramp('#3c6a22','#a5cf62','#f6ffd2',8),VR=A.ramp('#2f5a22','#86b558','#e6f7bd',9);
function bez(u,a=TBASE,b=TC,q=TQ){const v=1-u;return[v*v*a[0]+2*v*u*b[0]+u*u*q[0],v*v*a[1]+2*v*u*b[1]+u*u*q[1]];}
function vineStill(c){
  const vine=A.curve([[52,610],[96,528],[150,470],[186,396],[206,306],[214,206],[232,100],[252,0]],3),pet=[A.curve([[204,318],[176,300],[150,272],[124,262]],3),A.curve([[222,152],[248,142],[276,120],[304,122]],3)],r=rng(5);
  for(const path of [vine,...pet])for(let i=2;i<path.length;i++){const n=A.normal(path,i),s=i%2?1:-1,w=(path===vine?8:4)+2+r()*5;stroke(c,[[path[i][0]+n[0]*s*3,path[i][1]+n[1]*s*3],[path[i][0]+n[0]*s*w,path[i][1]+n[1]*s*w-1]],'rgba(214,236,176,.75)',.9);}
  A.mass(c,[{path:vine,w0:19,w1:13},{path:pet[0],w0:8,w1:6},{path:pet[1],w0:7,w1:5}],[],VR,{edge:'#1d3a14',shadow:'rgba(3,12,8,.6)'});
  c.save();c.shadowColor='rgba(3,12,8,.55)';c.shadowBlur=12;c.shadowOffsetY=6;stamp(c,LOOFAH,122,262,.5,0,true);stamp(c,LOOFAH,304,122,.36,-.25);c.restore();
}
function stakeStill(c){const k=.8,h=143*k;for(let i=0,y=20;y<582;i++,y+=h){c.save();A.pic(c,BAMBOO,[STAKE_X-42*k,y-.4,84*k,h+.8],{crop:[338,12,84,143]});c.restore();}
  c.fillStyle=wash(c,[[0,'rgba(20,12,4,.32)'],[.35,'rgba(20,12,4,0)'],[.7,'rgba(20,12,4,.05)'],[1,'rgba(20,12,4,.42)']],STAKE_X-28,0,STAKE_X+28,0);c.fillRect(STAKE_X-25,20,50,562);}
function drawTendril(c,s,t){
  const tt=Math.max(0,t-s.start),reach=ease(clamp(tt/4)),coil=s.support?ease(clamp((tt-4)/8)):0,touched=s.support&&tt>=4,ZW=[652,250,276,196];
  panel(c,20,20,600,560);panel(c,640,20,300,560);
  // the tendril sweeps, more at the tip; after contact its free part tightens into a gentle spring
  const sway=(1-(touched?1:0))*(1-reach*.6),gmax=s.support?mix(.25,1,reach):mix(.25,1.25,reach),pts=[];
  for(let i=0;i<=40;i++){const u=i/40*gmax,base=bez(Math.min(u,1)),over=Math.max(0,u-1),q=[base[0]+over*250,base[1]+over*62],a=Math.sin(t*1.6+u*3)*28*u*u*(touched?0:sway+.25);pts.push([q[0]-a*.55,q[1]+a]);}
  if(touched)for(let i=4;i<pts.length-1;i++){const u=i/40,e=smooth((1-u)/.12);pts[i][1]+=Math.sin(u*Math.PI*6)*8*coil*e;pts[i][0]+=Math.cos(u*Math.PI*6)*4*coil*e;}
  const R=ST_R+5,ring=[];if(touched){const turns=4.2*coil,n=Math.max(2,Math.round(turns*30));for(let i=0;i<=n;i++){const a=i/n*turns*TAU,z=Math.sin(a);ring.push([STAKE_X-Math.cos(a)*R,TQ[1]-a*6.8+z*13,z]);}}
  const runs=front=>{const out=[];let run=null;for(let i=1;i<ring.length;i++){const f=ring[i][2]+ring[i-1][2]>=0;if(f===front){if(!run)out.push(run=[ring[i-1]]);run.push(ring[i]);}else run=null;}return out.filter(q=>q.length>1);};
  clipBox(c,[21,21,598,558],15,()=>{
    if(touched)for(const q of runs(false))A.tube(c,q,8,8,A.ramp('#1f3d14','#5c8a37','#8fb85c',5),{edge:'#16290d',cap:true});
    if(s.support)A.still(c,'stake',[STAKE_X-40,20,80,562],stakeStill,[BAMBOO]);
    A.tube(c,pts,11,touched?8:5,TR,{edge:'#24450f'});
    A.still(c,'vine',[20,20,400,562],vineStill,[LOOFAH.name]);
    if(touched)for(const q of runs(true)){stroke(c,q.map(v=>[v[0],v[1]+6]),'rgba(30,16,4,.4)',6);A.tube(c,q,8.4,8.4,TR,{edge:'#24450f',cap:true});}
    const e=ring.length?ring[ring.length-1]:pts[40];if(!touched)glow(c,e[0],e[1],30,C.yellow,.45+.2*Math.sin(t*5));if(touched&&coil<.25)glow(c,TQ[0]+3,TQ[1],54,C.orange,.7*(1-coil*4));
  });
  const f=touched?TQ:pts[40],bx=[f[0]-22,f[1]-22,44,44];if(bx[0]+44<618){A.dashed(c,bx,C.yellow,2.5);A.link(c,bx,ZW,.55);}
  lab(c,touched?P('碰到支架，開始纏繞','Contact: coiling begins'):s.support?P('捲鬚尖端左右擺動、尋找支撐','The tip sweeps, searching'):P('沒有支架：繼續擺動','No support: keeps sweeping'),606,528,touched?C.orange:C.yellow,{right:true,active:true});
  A.pic(c,R_DIR+'tendril_stake.png',[650,30,280,148]);
  text(c,P('絲瓜捲鬚纏繞竹竿（AI 插圖）','Tendril on bamboo (AI)'),790,204,22,C.muted,'center');
  text(c,P('放大：捲鬚的細胞','Close-up: tendril cells'),790,240,22,C.yellow,'center');
  contactZoom(c,ZW,coil,s.support,reach);
}
// A strip of tendril: the touching side keeps its length, the outer side grows longer, so the strip closes round the stake.
function contactZoom(c,Z,coil,support,reach){
  const cx=790,r0=42,cy=Z[1]+126,h=27,span=3.7*coil,len=r0*3.7,n=6,gap=support?34*(1-reach):0,base=cy-r0-gap;
  const map=(u,v)=>{const q=v*h;if(span<.02)return[cx+(u/n-.5)*len,base-q];const r=len/span,a=(u/n-.5)*span;return[cx+Math.sin(a)*(r+q),base+r-Math.cos(a)*(r+q)];};
  A.win(c,Z,()=>{A.still(c,'zoomBg',Z,k=>A.tissue(k,Z,['#2b4a3c','#1c372c','#10231b'],4));
    if(support)A.still(c,'culm',[cx-r0-10,cy-r0-10,2*r0+20,2*r0+20],k=>{k.save();k.shadowColor='rgba(0,0,0,.6)';k.shadowBlur=9;EL(k,cx,cy,r0,r0,'#8a6536');k.restore();const g=k.createRadialGradient(cx-10,cy-12,r0*.4,cx,cy,r0);g.addColorStop(0,'#f6e4b8');g.addColorStop(.75,'#ddbd80');g.addColorStop(1,'#a57a42');EL(k,cx,cy,r0-1.5,r0-1.5,g);
      const r=rng(9);for(let i=0;i<150;i++){const a=r()*TAU,q=mix(.52,.95,Math.sqrt(r()))*r0;EL(k,cx+Math.cos(a)*q,cy+Math.sin(a)*q,1.5,1.1,q>r0*.8?'#6b4720':'#a47a44',a);}
      const d=k.createRadialGradient(cx+5,cy+6,2,cx,cy,r0*.46);d.addColorStop(0,'#5a4326');d.addColorStop(1,'#241709');EL(k,cx,cy,r0*.46,r0*.46,d);k.strokeStyle='#efd9a4';k.lineWidth=1.6;k.beginPath();k.arc(cx,cy,r0*.46,0,TAU);k.stroke();});
    const paint=k=>{for(let i=0;i<n;i++)for(let row=0;row<2;row++)pcell(k,map,i,i+1,row+1,row,row?SHADECELL:LEAFCELL,{chl:4,seed:i*2+row,gap:1});};
    if(coil===0&&(reach===1||!support))A.still(c,'strip'+support,Z,paint);else if(coil===1)A.still(c,'stripC',Z,paint);else paint(c);
    if(coil>=.02){const arc=(v,col,m)=>{const q=[];for(let i=0;i<=30;i++)q.push(map(mix(m,n-m,i/30),v));stroke(c,q.slice(2,-2),C.ink,6);stroke(c,q.slice(2,-2),col,3.2);for(const [a,b] of [[q[3],q[0]],[q[27],q[30]]])arrow(c,a[0],a[1],b[0],b[1],col,3);};arc(2.36,C.pink,.1);arc(.12,C.cyan,.5);}});
  if(coil<.02)para(c,support?P('還沒碰到：兩側伸長差不多','Not touching: both sides alike'):P('沒有接觸刺激','No contact stimulus'),660,488,264,C.white);
  else{lab(c,P('外側：伸長多','Outer: elongates more'),790,466,C.pink,{center:true});lab(c,P('接觸側：伸長少','Contact side: less'),790,514,C.cyan,{center:true});}
}

// ── Tab 5: touch, sleep and trap movements ─────────────────────────────────
const NASTIC={
  mimosa:{open:'mimosa_open.png',closed:'mimosa_closed.png',steps:[P('碰觸刺激','Touch'),P('葉枕細胞失水','Pulvinus cells lose water'),P('膨壓下降、支撐變小','Turgor drops'),P('小葉閉合、葉柄下垂','Leaflets fold, stalk droops')]},
  oxalis:{open:'oxalis_day.png',closed:'oxalis_night.png',steps:[P('白天：光照','Day: light'),P('小葉展開','Leaflets open'),P('夜晚：光變暗','Night: darkness'),P('小葉下垂合起','Leaflets fold down')]},
  flytrap:{open:'flytrap_open.png',closed:'flytrap_closed.png',steps:[P('昆蟲碰觸感應毛','An insect touches trigger hairs'),P('葉片細胞迅速改變','Leaf cells change quickly'),P('兩片葉迅速閉合','The two lobes snap shut'),P('邊緣刺毛交錯','Bristles interlock')]}
};
const PIC=[40,28,560,312],NZ=[40,350,560,166];
// Pulvinus at the foot of the leaf stalk: when the cells on its lower side lose water they soften and the stalk droops.
function pulvinus(c,k){
  const map=(u,v)=>{const a=k*.26*smooth(u/8),low=v>0?mix(1,.76,k*Math.sin(Math.PI*clamp((u-.6)/6.8))):1,x=46+u*69;return[x-v*a*22,NZ[1]+62+v*22*low+a*u*u*2.9];};
  for(let i=0;i<8;i++){for(const [v0,v1,skin] of [[-2.45,-1.6,1],[-1.6,-.42],[.42,1.6],[1.6,2.45,1]]){const low=v0>0;pcell(c,map,i+(low?.2:0),i+1+(low?.2:0),v0,v1,skin?SKINCELL:low?SHADECELL:LEAFCELL,{chl:skin?0:6,nuc:!skin,seed:i*4+v1,gap:1.2,wilt:low&&!skin?.75*k*Math.sin(Math.PI*clamp((i+.3)/7.5)):0,vac:'rgba(150,220,250,.5)'});}}
  const mid=[];for(let i=0;i<=40;i++)mid.push(map(i*.215-.2,0));A.tube(c,mid,16,15,A.ramp('#5f7c3c','#d3dda0','#fffff0',6),{edge:'#2f4a1c'});for(const d of [-3.4,0,3.4])stroke(c,mid.map(q=>[q[0],q[1]+d]),'rgba(84,110,48,.55)',1.2);
  return map;
}
function mimosaZoom(c,k,s,p,t){
  A.still(c,'pulBg',NZ,q=>A.tissue(q,NZ,['#29493a','#1c382c','#11261d'],3));
  let map;if(k===0||k===1){A.still(c,'pul'+k,NZ,q=>pulvinus(q,k));map=pulvinusMap(k);}else map=pulvinus(c,k);
  // water leaves the softening cells (or comes back while the leaf recovers)
  const move=k>0&&k<1;for(let i=1;i<7;i++){const a=map(i+.7,1),b=map(i+1.1,2.9);if(move)for(let j=0;j<2;j++){const u=mod((s.closed?p:1-p)*2.2+j*.5+i*.13);fade(c,Math.sin(Math.PI*u),()=>A.drop(c,mix(a[0],b[0],u),mix(a[1],b[1],u),6.5));}else if(k===0)A.drop(c,a[0],a[1]+2,6.5);}
}
const pulvinusMap=k=>(u,v)=>{const a=k*.26*smooth(u/8),low=v>0?mix(1,.76,k*Math.sin(Math.PI*clamp((u-.6)/6.8))):1;return[46+u*69-v*a*22,NZ[1]+62+v*22*low+a*u*u*2.9];};
// Inner face of the trap in section, with two trigger hairs; the fly pushes one of them.
function lobe(c){
  A.tissue(c,NZ,['#3b2a2c','#2a1c1d','#171010'],8);const y=x=>NZ[1]+112-10*Math.sin((x-40)/560*Math.PI),r=rng(12),red={light:'#ffc0b4',mid:'#e0605f',dark:'#8e2430',edge:'#4a0f18',rim:'#ffd2c6'};
  for(let row=0;row<2;row++)for(let i=-1;i<13;i++){const m=(u,v)=>{const x=40+u*46+row*22;return[x,y(x)+v*30];};pcell(c,m,i,i+1,row,row+1,row?LEAFCELL:red,{chl:row?6:0,seed:i+row*20,gap:1.2,vac:row?undefined:'rgba(255,190,190,.35)'});}
}
function hair(c,x,y,b){const path=A.curve([[x,y],[x+b*5,y-24],[x+b*17,y-48],[x+b*36,y-70]],2);A.mass(c,[{path,w0:13,w1:2.4,pow:1.2}],[A.blob(x,y+1,14,8,rng(2),{n:9,j:.05})],A.ramp('#7d3036','#f0b49c','#fff4dd',7),{edge:'#3e1218'});return path[path.length-1];}
const T5={b:0};
function trapZoom(c,k,s,t){
  A.still(c,'lobe',NZ,lobe);const u=s.closed?smooth(k/.3):1-smooth((1-k)/.3)*1,b=s.closed?u:k,top=NZ[1]+104;
  if(s.closed||k>0)for(let i=0;i<9;i++)glow(c,110+i*46,top+22,40,C.yellow,.5*smooth((k-.2)/.4)*(.55+.45*Math.sin(t*5-i*.7)));
  T5.b=b;hair(c,455,top,-.12);hair(c,250,top,mix(.05,-.85,b));
  const fx=mix(306,262,b),im=[fx,NZ[1]-2,122,116];A.pic(c,FLY,im);
}
function sky(c,k){
  A.still(c,'day',[20,20,600,560],q=>{q.fillStyle=wash(q,[[0,'#6fb4d8'],[.6,'#bfe0d8'],[1,'#d9ecc8']],0,20,0,520);q.fillRect(20,20,600,560);meadow(q,['#6d9a3e','#3f6a26','#284a1a']);});
  fade(c,k,()=>A.still(c,'dark',[20,20,600,560],q=>{q.fillStyle=wash(q,[[0,'#081226'],[.6,'#14283f'],[1,'#1d3a42']],0,20,0,520);q.fillRect(20,20,600,560);const r=rng(4);for(let i=0;i<70;i++)EL(q,30+r()*580,28+r()*300,.7+r()*1.1,.7+r()*1.1,`rgba(240,244,255,${.35+r()*.6})`);meadow(q,['#22402e','#142a20','#0b1a14']);}));
}
function meadow(c,cols){const r=rng(21);c.fillStyle=wash(c,[[0,cols[0]],[.3,cols[1]],[1,cols[2]]],0,452,0,580);c.beginPath();c.moveTo(20,474);c.quadraticCurveTo(320,440,620,474);c.lineTo(620,580);c.lineTo(20,580);c.fill();for(let i=0;i<420;i++){const x=20+r()*600,y=462+r()*120,l=10+r()*20,d=(r()-.5)*12;c.strokeStyle=cols[i%3];c.lineWidth=1+r()*1.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+d*.3,y-l*.6,x+d,y-l);c.stroke();}}
function drawNastic(c,s,t){
  const N=NASTIC[s.plant],p=ease(clamp((t-s.start)/(s.plant==='flytrap'?.5:1.6))),k=s.closed?p:1-p;
  panel(c,20,20,600,560);
  if(s.plant==='oxalis'){
    clipBox(c,[21,21,598,558],15,()=>{sky(c,k);fade(c,1-k,()=>sun(c,548,92,t,26));
      fade(c,k,()=>{glow(c,548,92,90,'#dfe8ff',.4);A.still(c,'moon',[510,54,76,76],q=>{const g=q.createRadialGradient(538,82,4,548,92,32);g.addColorStop(0,'#fffdf2');g.addColorStop(1,'#cfd3c8');EL(q,548,92,30,30,g);for(const [x,y,r] of [[538,84,6],[556,98,8],[545,108,4],[560,80,4]])EL(q,x,y,r,r*.85,'rgba(150,156,156,.4)');});});
      EL(c,322,508,120,16,'rgba(10,20,8,.45)');A.pic(c,OXDAY,[20,96,600,420],{crop:[60,0,880,558],alpha:1-k});A.pic(c,OXNIGHT,[20,96,600,420],{crop:[60,0,880,558],alpha:k});
      fade(c,k*.22,()=>{c.fillStyle='#0a1830';c.fillRect(20,20,600,560);});});
  }else{
    const mim=s.plant==='mimosa',crop=mim?[40,10,930,545]:[0,0,1000,558],F=A.frame([1000,558],PIC,{crop}),box=mim?F.rect([58,k>.5?265:310,78,78]):F.rect(k>.5?[640,170,96,96]:[650,176,96,96]);
    A.link(c,box,NZ,.6);A.pic(c,mim?MIMO:TRAPO,PIC,{crop,alpha:1-k});A.pic(c,mim?MIMC:TRAPC,PIC,{crop,alpha:k});
    if(!mim)fade(c,1-k*2,()=>{const q=F.pt(742,206);A.pic(c,FLY,[q[0]-27+2*Math.sin(t*2),q[1]-25,54,51]);});
    A.dashed(c,box,C.yellow,2.5);
    A.win(c,NZ,()=>mim?mimosaZoom(c,k,s,p,t):trapZoom(c,k,s,t));
    if(mim)lab(c,k<.35?P('葉枕：細胞充滿水，撐得住','Pulvinus: cells full of water, firm'):P('葉枕：細胞失水、變軟','Pulvinus: cells lose water, soften'),50,NZ[1]+NZ[3]-41,k<.35?C.cyan:C.orange);
    else lab(c,P('感應毛','Trigger hair'),70,NZ[1]+10,C.yellow,{to:[mix(251,235,T5.b),NZ[1]+66]});
    if(mim&&!s.closed){const q=F.pt(352,352),b=5*Math.sin(t*2)-3,a=-.72;fade(c,smooth(p*2-1),()=>{c.save();c.translate(q[0]+Math.cos(a)*b,q[1]+Math.sin(a)*b);c.rotate(a);const z=.27;c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=8;A.pic(c,HAND,[-727.5*z,-308.5*z,800*z,800*z]);c.restore();});}
    D.hit(20,20,600,510,'closed',!s.closed);
  }
  const hint=s.plant==='oxalis'?P('切換上方的白天／夜晚狀態','Switch day / night above'):P('點一下植物，或切換上方狀態','Tap the plant, or switch above');
  if(s.plant==='oxalis')lab(c,hint,320,534,C.cyan,{center:true});else text(c,hint,320,558,22,C.cyan,'center');
  panel(c,640,20,300,560);
  text(c,P('發生了什麼？','What happens?'),790,66,26,C.yellow,'center');
  const cur=s.closed?Math.min(3,Math.floor(p*3.99)):s.plant==='oxalis'?1:-1;
  steps(c,N.steps,cur,655,92,270,88,C.green);
  text(c,P('AI 插圖（非實拍）','AI pictures (not photos)'),790,566,22,C.muted,'center');
}

// ── Tab 6: the box investigation (original textbook photos kept) ────────────
const BW=196,BH=112;
function dish(c,x,y,w){ // glass dish with moist cotton and seedlings, seen slightly from above
  EL(c,x,y+12,w*.54,9,'rgba(0,0,0,.45)');const r=rng(7);
  EL(c,x,y+3,w*.5,11,'rgba(190,220,226,.35)');for(let i=0;i<46;i++){const a=r()*TAU,q=Math.sqrt(r()),px=x+Math.cos(a)*q*w*.43,py=y-1+Math.sin(a)*q*6;const g=c.createRadialGradient(px-1.5,py-2,.5,px,py,6.5);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#cfd8d4');EL(c,px,py,7,5,g);}
  for(let i=0;i<5;i++){const sx=x-34+i*17,h=30+[2,-3,4,0,-2][i],p=A.curve([[sx,y-2],[sx+.8,y-h*.5],[sx,y-h]],2);A.tube(c,p,3.6,2.6,A.ramp('#5f8a38','#c9e89a','#fbffe6',5),{edge:'#2f4a1c',edgeW:.8});for(const s of [-1,1]){c.save();c.translate(sx,y-h);c.rotate(s*.45);const g=c.createLinearGradient(0,-4,0,4);g.addColorStop(0,'#b9e676');g.addColorStop(1,'#4b8a2e');EL(c,s*6,-1.5,6.5,3.3,g);c.restore();}EL(c,sx+3,y-1,3.2,2,'#7a5426',.4);}
  c.fillStyle=wash(c,[[0,'rgba(230,246,250,.5)'],[.2,'rgba(230,246,250,.1)'],[.8,'rgba(230,246,250,.1)'],[1,'rgba(230,246,250,.45)']],x-w/2,0,x+w/2,0);c.beginPath();c.ellipse(x,y-6,w*.5,9,0,0,Math.PI);c.lineTo(x-w*.5,y+4);c.ellipse(x,y+4,w*.5,10,0,Math.PI,0,true);c.closePath();c.fill();
  c.strokeStyle='rgba(236,250,252,.9)';c.lineWidth=1.8;c.beginPath();c.ellipse(x,y-6,w*.5,9,0,0,TAU);c.stroke();c.beginPath();c.ellipse(x,y+4,w*.5,10,0,0,Math.PI);c.stroke();
}
function boxStill(c,x,y,open){ // cardboard box with its front removed
  const w=BW,h=BH,dx=18,dy=-14,T=9,card=(pts,a,b)=>{const ys=pts.map(q=>q[1]);c.fillStyle=wash(c,[[0,a],[1,b]],0,Math.min(...ys),0,Math.max(...ys)+1);poly(c,pts);c.fill();c.strokeStyle='#3a2412';c.lineWidth=1.6;c.stroke();};
  c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=14;c.shadowOffsetY=6;card([[x,y],[x+w,y],[x+w,y+h],[x,y+h]],'#c79a62','#a4763f');c.restore();
  card([[x,y],[x+dx,y+dy],[x+w+dx,y+dy],[x+w,y]],'#e3bd88','#cfa36a');card([[x+w,y],[x+w+dx,y+dy],[x+w+dx,y+h+dy],[x+w,y+h]],'#a87a45','#7d562c');
  c.fillStyle=wash(c,[[0,'#120d08'],[1,'#2a1d11']],0,y,0,y+h);c.fillRect(x+T,y+T,w-2*T,h-2*T);c.fillStyle='rgba(90,62,34,.6)';poly(c,[[x+T,y+h-T],[x+T+14,y+h-T-16],[x+w-T-14,y+h-T-16],[x+w-T,y+h-T]]);c.fill();
  // corrugated cut edge
  c.strokeStyle='#6e4a24';c.lineWidth=1.1;c.beginPath();for(let i=0;i<=(w-4)/3;i++){const q=x+2+i*3;c[i?'lineTo':'moveTo'](q,y+(i%2?2.5:6.5));}c.stroke();c.beginPath();for(let i=0;i<=(w-4)/3;i++){const q=x+2+i*3;c[i?'lineTo':'moveTo'](q,y+h-(i%2?2.5:6.5));}c.stroke();
  for(const q of [x,x+w-T]){c.beginPath();for(let i=0;i<=(h-4)/3;i++)c[i?'lineTo':'moveTo'](q+(i%2?2.5:6.5),y+2+i*3);c.stroke();}
  const m=x+w/2,L='#fff6c2';if(open==='top'){c.fillStyle=L;poly(c,[[m-24+5,y-4],[m-24+13,y-10],[m+24+13,y-10],[m+24+5,y-4]]);c.fill();c.strokeStyle='#8a5f30';c.stroke();c.fillStyle=L;c.fillRect(m-22,y,44,T);}
  if(open==='bottom'){c.fillStyle=L;c.fillRect(m-22,y+h-T,44,T);}
  if(open==='side'){c.fillStyle=L;const a=y+h/2-24;poly(c,[[x+w+4,a],[x+w+14,a-8],[x+w+14,a+30],[x+w+4,a+38]]);c.fill();c.strokeStyle='#5f3e1c';c.stroke();c.fillStyle=L;c.fillRect(x+w-T,y+h/2-20,T,38);}
}
function drawBox(c,x,y,open,t){
  const m=x+BW/2,b=y+BH;
  if(open==='bottom')beam(c,[m,b-4],[m,b+36],20,36,-t,5,.8);
  A.still(c,'box'+open,[x-20,y-34,BW+60,BH+60],k=>boxStill(k,x,y,open));
  c.save();c.beginPath();c.rect(x+9,y+9,BW-18,BH-18);c.clip();
  if(open==='top')beam(c,[m,y],[m,b-22],20,52,t,5,.7);if(open==='side')beam(c,[x+BW-6,y+BH/2],[x+46,b-38],18,40,t,5,.7);if(open==='bottom')beam(c,[m,b-8],[m,y+20],22,60,t,5,.7);c.restore();
  if(open==='top')beam(c,[m+8,y-6],[m+18,y-52],22,40,-t,5,.8);if(open==='side')beam(c,[x+BW+10,y+BH/2-4],[x+BW+62,y+BH/2-10],18,34,-t,5,.8);
  A.still(c,'dish'+open,[m-80,b-70,160,64],k=>dish(k,m,b-26,132));
  if(open==='bottom')glow(c,m,b-14,46,'#fff1a8',.4);
}
function drawBoxes(c,s,t){
  const photos={1:['Im4289.png','Im4290.png','Im4291.png'],5:['Im4292.png','Im4293.png','Im4294.png'],7:['Im4295.png','Im4296.png','Im4297.png']}[s.day];
  const names=[P('開口朝上','Opening above'),P('開口朝下','Opening below'),P('開口朝側面','Side opening')],opens=['top','bottom','side'];
  for(let i=0;i<3;i++){const x=24+i*312;
    c.save();c.fillStyle=wash(c,[[0,'#20443a'],[1,'#18352c']],0,8,0,206);c.beginPath();c.roundRect(x,8,296,196,14);c.fill();c.strokeStyle=C.edge;c.lineWidth=2;c.stroke();c.restore();
    clipBox(c,[x,8,296,196],14,()=>drawBox(c,x+40,74,opens[i],t));lab(c,names[i],x+8,14,C.yellow);
    D.round(c,x,212,296,224,12,'#faf7eb');A.pic(c,BOOK+photos[i],[x+8,218,280,212]);
    text(c,P(`課本照片・第 ${s.day} 天`,`Textbook photo · day ${s.day}`),x+148,464,22,C.white,'center');
    A.card(c,P('種子、水、容器相同','Same seeds, water, box'),x+8,480,280,58,s.variable==='light',C.green);}
  text(c,P('上排是裝置示意；結果只看課本照片，不捏造高度或生長速率','Top row: set-up model. Results come only from the textbook photos'),480,578,22,C.cyan,'center');
}

const tabs=[
 {id:'animal',title:P('出生就會？還是學來？','Born with it, or learned?'),sub:P('動物的行為','Animal behavior'),hook:P('飛蛾朝燈飛、黑猩猩用細枝取食，都需要先上課嗎？','Must moths approaching light and chimpanzees using twigs both be taught first?'),body:P('先觀察情境，再選先天性行為或學習行為；每次選擇都附上理由。','Observe the example, then choose innate or learned behavior. Each choice provides a reason.'),closure:P('先天性行為不需個別學習才出現；學習行為受經驗影響。實際行為也可能兼有兩者。','Innate behavior does not require individual learning; learned behavior depends on experience. Real behavior can involve both.'),sources:[],init:()=>({running:true,example:0,answer:'none'}),controls:s=>[choice(P('情境','Example'),'example',animalExamples.map((q,i)=>[i,q.name])),choice(P('判斷','Classify'),'answer',[['innate',P('先天性','Innate')],['learned',P('學習','Learned')]])],act(s,k,v){s[k]=v;if(k==='example')s.answer='none';},explain:s=>({title:s.answer==='none'?P('先看證據，再判斷','Observe evidence, then decide'):s.answer===animalExamples[s.example].answer?P('判斷正確','Correct classification'):P('再看它需不需要先學','Does it require learning first?'),text:s.answer==='none'?P('圖片只是一個觀察起點；思考行為是否需要個別經驗與練習，再選擇。','The picture is a starting point. Consider whether the behavior requires individual experience and practice.'):animalExamples[s.example].text}),draw:drawAnimal},
 {id:'light',title:P('不會走，怎麼找光？','Finding light without walking'),sub:P('莖的向光性','Shoot phototropism'),hook:P('窗邊的植物偏向光，是整棵移過去，還是兩邊生長不一樣？','Does a plant near a window move its whole body, or grow differently on its two sides?'),body:P('選左側、正上方或右側光源；看光照讓生長素分布不均，背光側細胞伸長較快，莖逐漸彎向光。','Choose light from the left, above or right. Watch light make auxin uneven: shaded-side cells elongate faster, so the shoot gradually bends toward light.'),closure:P('莖的向光性是與光源方向有關的生長反應；不是整棵植物搬家。','Shoot phototropism is directional growth toward light, not relocation of the entire plant.'),reading:P('光刺激會影響植物生長。生長反應通常需要較長時間，動畫把數小時至數天的變化壓縮。單側光照使生長素分布不均，背光側生長素較多、細胞伸長較快，因此莖彎向光；光從正上方照射時兩側差不多，莖就直直生長。植物仍有根、莖和葉，不會為了指向光而把維管束或整株連根扭轉。\n\n【補充：科學觀念如何被實驗修正】早期科學家曾懷疑：是光（甚至紫外線）把向光側的生長素破壞掉，背光側才比較多。1957 年，科學家在幼苗尖端插入薄片，把向光側和背光側隔開，結果生長素就不再一邊多、一邊少；若生長素是被光破壞，隔板不應該有影響。後續實驗也發現彎曲越明顯，背光側的生長素越多。因此目前的解釋是：植物主要感受藍光，生長素被運送到背光側，而不是被光破壞。細胞膜上有運出生長素的蛋白質（PIN 蛋白，可想成「出口幫浦」），單側光會讓它們移到朝向背光側的那一面，生長素就被送往背光側（高中以上內容，供好奇時參考）。純的生長素放在試管裡照強光確實會分解，但這不是向光性的主要原因。','Light influences growth over hours to days, compressed here. One-sided light makes auxin uneven: the shaded side has more auxin and its cells elongate faster, so the shoot bends toward light. With light from above both sides are similar and the shoot grows straight. The plant remains rooted; it does not rotate or relocate the whole root system.\n\n[Extra: how experiments corrected an idea] Early scientists suspected that light (even ultraviolet) destroyed auxin on the lit side. In 1957, a thin barrier inserted between the lit and shaded halves of the shoot tip stopped the uneven distribution; if light had destroyed auxin, a barrier should not matter. Later work found more auxin on the shaded side as bending increased. Today the explanation is that plants mainly sense blue light and auxin is transported to the shaded side rather than destroyed. Membrane proteins that export auxin (PIN proteins, like export pumps) shift to the cell face toward the shaded side under one-sided light (senior-high content, for the curious). Pure auxin in a test tube can break down under strong light, but that is not the main cause of phototropism.'),sources:[],init:()=>({running:true,light:1,start:0,view:'plant'}),controls:s=>[choice(P('觀察','View'),'view',[['plant',P('整株幼苗','Whole seedling')],['cells',P('放大：細胞裡的幫浦','Close-up: pumps in cells')]]),choice(P('光源','Light source'),'light',[[-1,P('左側','Left')],[0,P('上方','Above')],[1,P('右側','Right')]]),{label:P('播放','Play'),items:[{label:P('重新播放','Play again'),key:'replay',value:true}]}],act(s,k,v){if(k==='light')s.light=v;if(k==='view')s.view=v;s.start=s.elapsed;},explain:s=>({title:s.light===0?P('兩側伸長一樣，莖直直長','Equal elongation: the shoot grows straight'):P('背光側長得快，莖彎向光','The shaded side grows faster: the shoot bends to light'),text:P('紫點是生長素的放大示意；模型起始幼苗相同，只改光源方向。播放時間不是實際生長時間，光、水、溫度等也會影響生長。','Purple dots are enlarged auxin symbols. Seedlings start the same and only light direction changes. Playback time is not real growth time; water, temperature and other conditions also matter.')}),draw:drawLight},
 {id:'gravity',title:P('盆栽躺倒了，根往哪？','A sideways pot: where do roots go?'),sub:P('根與莖的向地性','Root and shoot gravitropism'),hook:P('盆栽側放後，根和莖會一起朝同一方向長嗎？','When a pot lies sideways, do its root and shoot grow in the same direction?'),body:P('透明花盆讓你看見土裡的根：比較剛側放與生長後，或播放根向下、莖向上的生長模型。','A clear pot shows the roots in the soil. Compare the model just after placement and after growth, or play its gradual response.'),closure:P('根通常表現正向地性，莖通常表現負向地性；判斷方向要對照地球引力。','Roots usually show positive gravitropism and shoots negative gravitropism, relative to gravity.'),sources:[],init:()=>({running:true,start:0,stage:'growing'}),controls:s=>[choice(P('模型階段','Model stage'),'stage',[['initial',P('剛側放','Just placed sideways')],['growing',P('播放生長','Play growth')],['later',P('生長後','After growth')]]),{label:P('模型','Model'),items:[{label:P('重播生長','Replay growth'),key:'replay',value:true}]}],act(s,k,v){s.stage=k==='replay'?'growing':v;s.start=s.elapsed;},explain:s=>({title:P('根向下，莖向上','Roots downward, shoots upward'),text:P('正、負指生長方向與引力方向相同或相反，不是「好」或「壞」。模型不把既有枝條瞬間搬動，時間經過壓縮。','Positive and negative mean with or against gravity, not good or bad. Existing branches do not instantly relocate; time is compressed.')}),draw:drawGravity},
 {id:'tendril',title:P('碰到支架，就繞上去','Touch a support, then curl'),sub:P('向觸性','Thigmotropism'),hook:P('絲瓜捲鬚沿支架繞圈，是手指抓住，還是接觸刺激改變生長？','Does a loofah tendril grab like a finger, or does contact change its growth?'),body:P('看捲鬚尖端擺動尋找支撐，碰到支架後一圈圈纏繞；右邊放大看兩側細胞伸長的差別。','Watch the tip sweep and search, then coil after contact. The close-up compares cell elongation on the two sides.'),closure:P('向觸性是受接觸方向影響的生長反應；和含羞草迅速閉葉的機制不同。','Thigmotropism is directional growth affected by contact. It differs from the rapid folding mechanism in Mimosa.'),reading:P('捲鬚接觸支架後，接觸側生長較慢、另一側生長較快，捲鬚就彎向支架並纏繞。動畫時間經過壓縮；支架不是把植物吸過去，也不是每種攀緣植物都靠捲鬚。','After contact, the touching side grows more slowly and the other side faster, so the tendril curves around the support. Time is compressed; the support does not attract the plant, and not every climber uses tendrils.'),sources:[],init:()=>({running:true,support:true,start:0}),controls:s=>[choice(P('接觸','Contact'),'support',[[true,P('有支架','Support present')],[false,P('無支架','No support')]]),{label:P('模型','Model'),items:[{label:P('重播生長','Replay growth'),key:'replay',value:true}]}],act(s,k,v){if(k==='support')s.support=v;s.start=s.elapsed;},explain:s=>({title:s.support?P('接觸側長得慢，捲鬚纏繞','The contact side grows slower; the tendril coils'):P('沒有同樣的接觸刺激','No equivalent contact stimulus'),text:P('時間壓縮示意；細胞與捲鬚粗細都放大，不是實際比例。','Time-compressed model; cells and tendril thickness are enlarged, not to scale.')}),draw:drawTendril},
 {id:'nastic',title:P('碰一下，不是長歪了','A touch folds, not bends growth'),sub:P('觸發、睡眠與捕蟲運動','Touch, sleep and trapping movements'),hook:P('含羞草閉起來、酢漿草夜間合葉，和莖慢慢長向光一樣嗎？','Are Mimosa folding and Oxalis closing at night the same as a shoot growing toward light?'),body:P('點選植物，切換展開與合起，右邊看每一步發生了什麼。','Select a plant, switch between open and closed, and follow each step on the right.'),closure:P('這些短時間感應與方向性生長不同；課本以細胞含水量、膨壓變化解釋開合運動。','These shorter responses differ from directional growth. The textbook relates the movements to changes in cell water content and turgor.'),reading:P('含羞草葉枕處的細胞水分改變，使膨壓與支撐改變，小葉閉合、葉柄下垂；恢復需要時間。酢漿草有晝夜相關的睡眠運動。捕蠅草葉片上的感應毛被觸動後可引發閉合；這裡只是開閉階段比較，不把「碰一次就必定捕到」當成規則。不要反覆逗弄植物，會消耗能量。','Changes in water and turgor in the Mimosa pulvinus alter support, folding leaflets and lowering the petiole; recovery takes time. Oxalis exhibits day–night-related sleep movements. Stimulating Venus flytrap trigger hairs can cause closure; the stage comparison does not imply every single touch traps prey. Repeatedly triggering plants wastes energy.'),sources:[],init:()=>({running:true,plant:'mimosa',closed:false,start:-9}),controls:s=>[choice(P('植物','Plant'),'plant',[['mimosa',P('含羞草','Mimosa')],['oxalis',P('酢漿草','Oxalis')],['flytrap',P('捕蠅草','Flytrap')]]),choice(P('狀態','State'),'closed',s.plant==='oxalis'?[[false,P('白天：展開','Day: open')],[true,P('夜晚：合起','Night: closed')]]:[[false,P('展開／恢復','Open / recover')],[true,P('刺激後／合起','Stimulated / closed')]])],act(s,k,v){if(k==='plant'){s.plant=v;s.closed=false;s.start=-9;return;}s[k]=v;s.start=s.elapsed;},explain:s=>({title:s.plant==='mimosa'?P('含羞草：葉枕水分與膨壓改變','Mimosa: water and turgor in the pulvinus'):s.plant==='oxalis'?P('酢漿草：晝夜相關的睡眠運動','Oxalis: day–night sleep movement'):P('捕蠅草：感應後閉合','Flytrap: closure after stimulation'),text:P('動畫是機制示意，時間經過壓縮。植物沒有動物的神經系統。','The animation is a time-compressed model. Plants do not have an animal nervous system.')}),draw:drawNastic},
 {id:'boxes',title:P('只改光從哪裡來','Change only light direction'),sub:P('向光性探究','Phototropism investigation'),hook:P('三盒幼苗，如果一盒比較乾、一盒比較熱，還能說差別只來自光線嗎？','If one seedling box is drier and another warmer, can you blame every difference on light direction?'),body:P('依課本設置上方、下方、側方開口。先選操縱變因，再比較原照片；不捏造實驗數據。','Follow the textbook\'s top, bottom and side openings. Choose the manipulated variable, compare original photos, and use no invented data.'),closure:P('只改光源方向，控制容器、種子、水與溫度等條件；生長方向是觀察結果。','Change light direction while controlling containers, seeds, water and temperature. Growth direction is an observed outcome.'),reading:P('課本流程：三個相同培養皿各放等量濕潤棉花、約 20 mL 水和 20 顆發芽苜蓿種子。使用同樣大小、不透光的盒子，改變開口朝向；放在同樣的光照環境觀察七天，保持棉花濕潤。不要只看「彎向哪裡」：同時留意顏色、長度與時間，但沒有尺規的照片不能虛構精確長度。','Textbook setup: identical dishes with equal moist cotton, about 20 mL water and 20 germinated alfalfa seeds each. Use matching opaque boxes with different opening directions, the same light environment, and observe for seven days while keeping cotton moist. Look at direction, colour, length and time, but do not invent precise lengths from photos without a ruler.'),sources:[{name:P('光對植物生長的影響','Light and plant growth'),page:148,figure:'探究活動'},{name:P('不同開口的原始觀察照片','Original photos for each opening'),page:149,figure:'第1、5、7天'}],init:()=>({running:true,day:1,variable:'none'}),controls:s=>[choice(P('操縱變因','Manipulated variable'),'variable',[['light',P('光源方向','Light direction')],['water',P('水量','Water amount')],['seeds',P('種子數','Seed count')]]),choice(P('原照片日期','Photo day'),'day',[[1,P('第1天','Day 1')],[5,P('第5天','Day 5')],[7,P('第7天','Day 7')]])],explain:s=>({title:s.variable==='light'?P('只改光源方向，對照才公平','Change only light direction'):s.variable==='none'?P('先選這次要改的條件','Choose the factor to change'):P('這會變成另一個實驗','That would be a different experiment'),text:s.variable==='light'?P('容器、種子數、水與環境等需相同；各照片是課本的觀察，不是程式算出來的結果。','Match containers, seed counts, water and other conditions. These are textbook observations, not computer-generated results.'):P('本次問題是光源方向；若改水量或種子數，就不能把差異都歸因於光。','The question is light direction. Changing water or seed numbers would confound that comparison.')}),draw:drawBoxes}
];
B.register({id:'responses',title:P('動植物的感應：不只有移動','Responses in animals and plants'),subtitle:P('動物行為、植物的方向性生長與開合運動','Animal behavior, directional growth and plant movements'),cover:'assets/covers/biology_responses_1009_v1.jpg',tabs});
})();
