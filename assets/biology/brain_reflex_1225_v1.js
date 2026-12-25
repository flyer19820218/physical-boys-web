/* 腦與反射 · 五個分頁動畫重畫，2026-12-25。
 * 分頁、控制項、說明文字、題庫、步驟時間與路徑沿用 brain_reflex_1018_v1.js（舊檔保留）；只重畫畫面。
 * 主角圖片取自生物圖庫（*_ai_*，老師用 Gemini 生成）；神經、脊髓橫切面、肌梭、眼球等由程式手繪。
 * 載入順序：coordination_art_1225_v1.js（共用工具，用法見檔頭）→ 本檔。大小、時間都是教學示意。
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,A=window.CoordArt,P=(zh,en)=>[zh,en];
const C=A.C,TAU=Math.PI*2,{clamp,mix,mod,rgba,tint,rng,fade,text,wrap,measure,glow,arrow,panel}=A,ease=u=>1-Math.pow(1-clamp(u),3);
const choice=(label,key,items)=>({label,items:items.map(([value,text])=>({key,value,label:text}))});
const stepControls=names=>choice(P('訊息位置','Signal position'),'step',[[-1,P('連續觀察','Continuous')],...names.map((p,i)=>[i,p])]);
const BR='brain_reflex_ai_1018/',BRAIN=BR+'brain_sagittal.png',BODY=BR+'nervous_system_body.png',HEAD='respiration_ai_1019/airway_section.png',CHEST='respiration_ai_1019/chest_diaphragm.png';
const wash=(c,stops,x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g;};
const stroke=(c,pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();};
const EL=(c,x,y,rx,ry,fill,rot=0)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fill();};
// Label capsule: dark by default, filled with its colour while active; `hit` makes it tappable.
function lab(c,p,x,y,o={}){
  const col=o.color||C.yellow,b=A.tag(c,p,x,y,o.active?col:o.dim?C.muted:col,o);
  if(o.active){c.save();c.beginPath();c.roundRect(...b,b[3]/2);c.shadowColor=rgba(col,.6);c.shadowBlur=14;c.fillStyle=wash(c,[[0,tint(col,'#ffffff',.3)],[1,col]],0,b[1],0,b[1]+b[3]);c.fill();c.shadowBlur=0;c.strokeStyle=C.white;c.lineWidth=2;c.stroke();c.restore();text(c,p,b[0]+13,b[1]+b[3]/2+(o.size||22)*.36,o.size||22,C.deep);}
  if(o.hit)D.hit(b[0],b[1],b[2],b[3],...o.hit);return b;
}
function legend(c,items,x,y,w){for(const [col,p] of items){A.sphere(c,x+10,y-7,9,col);y+=wrap(c,p,x+28,y,w-28,22,C.white)+4;}return y;}

// ── neurons of the reflex arcs: sensory cyan, interneuron green, motor pink; dim until the signal is there ──
const NUC='#8b5fc4',NUC_HI='#d3c1ff';
Object.assign(A.PAL,{rSens:A.ramp('#0d5a6c','#4fdcf4','#f2ffff',10),rSensDim:A.ramp('#133d48','#3b8c9c','#a9dbe4',10),rInt:A.ramp('#11572c','#48d67c','#effff4',10),rIntDim:A.ramp('#153f27','#3b8f5b','#abdcbc',10),rMot:A.ramp('#7d1d50','#f274b6','#fff2f9',10),rMotDim:A.ramp('#54213e','#a95a85','#e6bcd2',10)});
Object.assign(A.EDGE,{rSens:'#06262e',rSensDim:'#08222a',rInt:'#06240f',rIntDim:'#08200f',rMot:'#34081f',rMotDim:'#260b1a'});
const palOf=(kind,on)=>on?kind:kind+'Dim',memo=new WeakMap();
const smoothPath=pts=>{let p=memo.get(pts);if(!p)memo.set(pts,p=A.curve(pts,2.5));return p;};
function fibre(c,pts,kind,on,w=7,o={}){
  if(o.key){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),x=Math.min(...xs)-16,y=Math.min(...ys)-16;A.still(c,o.key+on,[x,y,Math.max(...xs)-x+16,Math.max(...ys)-y+16],k=>fibre(k,pts,kind,on,w));return;} // fixed fibre: drawn once per state
  const k=palOf(kind,on),path=smoothPath(pts);if(on)stroke(c,path,rgba(o.glow||{rSens:C.cyan,rInt:C.green,rMot:C.pink}[kind],.2),w+10);
  A.tube(c,path,w,o.w1||w,A.PAL[k],{edge:A.EDGE[k],cap:o.cap});
}
const pulse=(c,pts,u,r=8,col=C.cyan)=>{if(u<0||u>1)return;const p=smoothPath(pts);A.pulse(c,p,u,r,col);if(col!==C.cyan){const q=A.at(p,u);A.sphere(c,...q,r*.8,tint(col,'#ffffff',.35));}};
const nerveCells={};
// A cell body with short dendrites (motor neuron, interneuron).
function nerveCell(c,x,y,r,kind,on,dend,len=r*1.1){
  const id=[x,y,r].join(),M=nerveCells[id]||(nerveCells[id]=A.neuron({x,y,r,dend,len,w:r*.26,depth:1,seed:Math.round(x+y)})),pal=palOf(kind,on),R=r*3;
  if(on)glow(c,x,y,r*2.6,{rInt:C.green,rMot:C.pink}[kind],.5);
  A.still(c,'nc'+id+pal,[x-R,y-R,2*R,2*R],k=>A.drawNeuron(k,M,{pal,shadow:'rgba(20,8,6,.5)'}));
}
// Sensory neuron: its cell body sits beside the fibre on a short stalk, inside a swelling of the nerve root.
// Draw the swelling first, then the fibre through (x,y), then the cell body, so fibre and cell stay one neuron.
function ganglionBag(c,x,y,rot){
  A.still(c,`gbag${x},${y}`,[x-46,y-46,92,92],k=>{k.translate(x,y);k.rotate(rot);
    const g=k.createRadialGradient(-8,-20,2,0,-10,32);g.addColorStop(0,'rgba(255,236,176,.92)');g.addColorStop(1,'rgba(176,122,44,.88)');EL(k,0,-10,31,24,'rgba(60,34,8,.9)');EL(k,0,-10,29.5,22.5,g);});
}
function ganglionCell(c,x,y,rot,on){
  A.still(c,`gcell${x},${y}${on}`,[x-46,y-46,92,92],k=>{const pal=A.PAL[palOf('rSens',on)],e=A.EDGE[palOf('rSens',on)];k.translate(x,y);k.rotate(rot);
    A.mass(k,[{path:A.curve([[0,0],[0,-18]],1),w0:5.5,w1:5}],[A.blob(0,-21,11.5,9.5,rng(3),{n:12,j:.03})],pal,{edge:e});A.nucleus(k,0,-21,4.6,NUC);});
}
const synapse=(c,x,y,kind,on,r=5.5)=>{const k=palOf(kind,on);A.mass(c,[],[A.blob(x,y,r,r,rng(4),{n:9,j:.04})],A.PAL[k],{edge:A.EDGE[k]});};
function chevron(c,pts,u,col,size=7){const p=smoothPath(pts),a=A.at(p,u-.02),b=A.at(p,u+.02),[x,y]=A.at(p,u),r=Math.atan2(b[1]-a[1],b[0]-a[0]);c.save();c.translate(x,y);c.rotate(r);for(const [k,w] of [[C.ink,6.5],[col,3]])stroke(c,[[-size*.6,-size],[size*.6,0],[-size*.6,size]],k,w);c.restore();}
// Motor endings: the fibre splits and each branch ends in a button on the muscle.
function endings(c,end,dir,on,L=15){const k=palOf('rMot',on),t=[],b=[];for(const d of [-.85,-.25,.35,.9]){const tip=[end[0]+Math.cos(dir+d)*L,end[1]+Math.sin(dir+d)*L];t.push({path:A.curve([end,[end[0]+Math.cos(dir+d*.5)*L*.5,end[1]+Math.sin(dir+d*.5)*L*.5],tip],1.5),w0:4,w1:2.6});b.push(A.blob(...tip,3.8,3.4,rng(2),{n:8,j:.05}));}A.mass(c,t,b,A.PAL[k],{edge:A.EDGE[k]});}

// Spinal cord cut across, drawn round (0,0): back (dorsal) side up, front (ventral) side down; 128×104.
// [tx,ty] is the direction in which the cut piece has thickness.
const HALF=[[0,-7],[6,-9],[11,-18],[15,-30],[21,-41],[28,-42],[31,-35],[28,-24],[24,-12],[24,-1],[33,8],[39,20],[37,31],[28,37],[18,34],[11,25],[7,15],[0,8]];
const butterfly=()=>{const L=HALF.slice(1,-1).reverse().map(([x,y])=>[-x,y]);return A.closed([...HALF,...L]);};
function cordArt(k,tx=5,ty=11){
  const rand=rng(23),n=12;k.save();k.shadowColor='rgba(0,0,0,.65)';k.shadowBlur=16;EL(k,tx,ty,65,53,'#8b6430');k.restore();
  for(let i=n;i>0;i--){const u=i/n;EL(k,tx*u,ty*u,65,53,tint('#c8955a','#6d4722',u));}
  EL(k,0,0,65.5,53.5,'#5d3a1c');EL(k,0,0,64,52,'#f6d6c0');
  const g=k.createRadialGradient(-20,-20,6,0,0,66);g.addColorStop(0,'#fffaf0');g.addColorStop(.6,'#f6e6c4');g.addColorStop(1,'#d3b077');EL(k,0,0,61.5,49.5,g);
  k.save();k.beginPath();k.ellipse(0,0,61.5,49.5,0,0,TAU);k.clip();
  for(let i=0;i<900;i++){const a=rand()*TAU,q=Math.sqrt(rand()),x=Math.cos(a)*60*q,y=Math.sin(a)*48*q,r=.7+rand()*.9;k.strokeStyle='rgba(150,106,48,.42)';k.lineWidth=.45;k.beginPath();k.arc(x,y,r,0,TAU);k.stroke();}
  // front fissure (deep) and back groove (shallow)
  k.fillStyle='#6d4524';k.beginPath();k.moveTo(-4.5,54);k.quadraticCurveTo(-1.4,34,0,15);k.quadraticCurveTo(1.4,34,4.5,54);k.fill();EL(k,0,43,2.6,3,'#a8242c');stroke(k,[[0,-52],[.4,-30],[0,-12]],'rgba(120,80,36,.8)',1.3);
  const b=butterfly();k.save();k.shadowColor='rgba(90,40,30,.6)';k.shadowBlur=4;k.fillStyle='#c98f84';k.fill(b);k.restore();const g2=k.createRadialGradient(-6,-8,4,0,0,50);g2.addColorStop(0,'#eac4b6');g2.addColorStop(1,'#b87a72');k.fillStyle=g2;k.fill(b);
  k.save();k.clip(b);for(let i=0;i<260;i++){const x=(rand()-.5)*80,y=(rand()-.5)*84;EL(k,x,y,.5+rand()*.9,.5+rand()*.7,rand()<.6?'rgba(120,58,70,.45)':'rgba(255,240,228,.55)');}k.restore();
  k.strokeStyle='#8d5048';k.lineWidth=1.2;k.stroke(b);k.restore();
  EL(k,0,0,3.2,2.6,'#5d2f33');k.strokeStyle='rgba(255,250,236,.85)';k.lineWidth=1.2;k.beginPath();k.ellipse(0,0,62.5,50.5,0,Math.PI*1.02,Math.PI*1.72);k.stroke();
}

// ── brain picture, one part bright (outlines traced on the original 2000×1492 picture) ──
const STEM=[[1012,787],[1062,790],[1112,815],[1150,860],[1180,920],[1195,1000],[1205,1080],[1220,1160],[1232,1240],[1240,1320],[1266,1436],[1206,1440],[1180,1385],[1150,1330],[1110,1265],[1095,1192],[1050,1182],[1005,1120],[976,1050],[972,980],[995,928],[1048,916],[1026,872],[1008,832]];
const CEREBELLUM=[[1212,920],[1232,888],[1246,850],[1300,802],[1345,786],[1410,793],[1450,814],[1482,850],[1524,872],[1572,890],[1620,930],[1655,975],[1670,1040],[1656,1110],[1622,1180],[1572,1240],[1500,1285],[1400,1298],[1330,1312],[1274,1296],[1262,1210],[1254,1150],[1264,1080],[1304,1036],[1288,1015],[1250,990],[1224,955]];
const partPath=(pts,x,y,k)=>A.closed(pts.map(p=>[x+p[0]*k,y+p[1]*k]));
function drawBrain(c,x,y,k,hl,t=0){
  const box=[x,y,2000*k,1492*k];
  A.still(c,`brain${x},${y},${hl||''}`,box,q=>{A.pic(q,BRAIN,box);if(!hl)return;q.globalCompositeOperation='source-atop';q.fillStyle='rgba(14,32,27,.66)';const m=new Path2D();
    if(hl==='cerebrum'){m.addPath(partPath(STEM,x,y,k));m.addPath(partPath(CEREBELLUM,x,y,k));q.fill(m);q.fill(partPath([[1244,1296],[1256,1230],[1276,1300],[1284,1370],[1308,1440],[1266,1440]],x,y,k));}
    else{m.rect(...box);m.addPath(partPath(hl==='stem'?STEM:CEREBELLUM,x,y,k));q.fill(m,'evenodd');}},[BRAIN]);
  if(hl==='stem'||hl==='cerebellum'){const p=partPath(hl==='stem'?STEM:CEREBELLUM,x,y,k);c.save();c.lineJoin='round';for(const [w,a] of [[13,.13],[8,.2],[3,.95]]){c.strokeStyle=rgba(C.yellow,a*(w>3?.8+.3*Math.sin(t*4):1));c.lineWidth=w;c.stroke(p);}c.restore();}
}

// ── Tab 1: three control centres ───────────────────────────────────────────
const parts=[
 {key:'cerebrum',name:P('大腦','Cerebrum'),text:P('大腦負責感覺、意識活動、思考、記憶，並控制許多隨意運動。左右半球通常控制身體對側的隨意運動。','The cerebrum supports perception, conscious activities, thinking and memory, and controls many voluntary movements. Each hemisphere generally controls voluntary movement on the opposite side.'),
  rows:[['bulb',P('思考、記憶','Thinking, memory')],['eye',P('產生感覺與意識','Senses, awareness')],['hand',P('控制許多隨意運動','Voluntary movement')]]},
 {key:'cerebellum',name:P('小腦','Cerebellum'),text:P('小腦協調肌肉運動、維持身體平衡；不是主導思考與記憶的構造。','The cerebellum coordinates muscle movements and balance; it is not the main centre for thinking and memory.'),
  rows:[['balance',P('維持身體平衡','Keeps the body balanced')],['run',P('協調肌肉運動，動作才流暢','Coordinates muscles for smooth movement')],['nobulb',P('不是主導思考與記憶的地方','Not the main centre for thinking or memory')]]},
 {key:'stem',name:P('腦幹','Brainstem'),text:P('腦幹連接腦與脊髓，參與心跳、呼吸等生命功能，也參與部分頭部反射。','The brainstem connects the brain and spinal cord, helps regulate vital functions such as breathing and heart rate, and mediates some head reflexes.'),
  rows:[['heart',P('調節心跳','Regulates heart rate')],['lungs',P('調節呼吸','Regulates breathing')],['updown',P('連接腦與脊髓','Links the brain and spinal cord')],['eye',P('參與部分頭部反射（如瞳孔）','Some head reflexes (pupils)')]]}
];
const THUMBS=[[92,68],[146,124],[128,104]];
// Small framed picture for one job of a brain part; everything is a library picture, with light motion.
function thumb(c,kind,x,y,[w,h],t){
  const r=[x,y,w,h],pic=(p,o,d=r)=>A.pic(c,p,d,o),mid=[x+w/2,y+h/2];
  const about=(fn,a=0,s=1)=>{c.save();c.translate(...mid);c.rotate(a);c.scale(s,s);c.translate(-mid[0],-mid[1]);fn();c.restore();};
  A.win(c,r,()=>{A.still(c,`tb${x},${y},${w}`,r,k=>{A.tissue(k,r,['#2c5a50','#1f443b','#15302a'],5);});
    if(kind==='bulb'||kind==='nobulb')fade(c,kind==='bulb'?1:.45,()=>pic('environment_ai_1024/CV9_notebook.png',{},[x+8,y+6,w-16,h-12]));
    else if(kind==='eye')pic(BR+'eye_bright.png',{crop:[70,130,860,520],fit:'cover'});
    else if(kind==='hand')pic('responses_ai_1018/painting_hands.jpg',{crop:[330,60,760,420],fit:'cover'});
    else if(kind==='balance')about(()=>pic('environment_ai_1024/CV8_bicycle.png',{},[x+7,y+5,w-14,h-10]),Math.sin(t*2)*.09);
    else if(kind==='run'){const F=A.frame([1000,558],r,{crop:[290,130,470,347],fit:'cover'}),e=F.pt(545,287);c.save();c.translate(...e);c.rotate(.12+.12*Math.sin(t*2.4));c.translate(-e[0],-e[1]);c.drawImage(...full(BR+'arm_forearm.png',F));c.restore();c.drawImage(...full(BR+'arm_upper.png',F));}
    else if(kind==='heart')about(()=>pic('glucose_1224_v1/heart.png',{},[x+4,y+3,w-8,h-6]),0,1+.09*Math.max(0,Math.sin(t*7)));
    else if(kind==='lungs')about(()=>pic(CHEST,{crop:[120,60,840,620],fit:'cover'}),0,1.03+.05*Math.sin(t*2.2));
    else if(kind==='updown'){const crop=[415,95,330,244],F=A.frame([900,1031],r,{crop,fit:'cover'});pic(HEAD,{crop,fit:'cover'});const p=[[545,130],[548,200],[572,262],[574,345]].map(q=>F.pt(...q)),o=[...p].reverse();A.pulse(c,A.curve(p),mod(t*.5),4,C.pink);A.pulse(c,A.curve(o),mod(t*.5+.5),4);}
  },{color:C.edge,r:12});
  if(kind==='nobulb')for(const [col,lw] of [[C.ink,8],[C.orange,4.5]])stroke(c,[[x+16,y+h-13],[x+w-16,y+13]],col,lw);
}
const BLANK=(()=>{const e=document.createElement('canvas');e.width=e.height=1;return e;})();
function full(path,F){const im=A.img(path);return im.ok?[im,F.ox,F.oy,im.width*F.k,im.height*F.k]:[BLANK,0,0,1,1];}
// Brain seen from above, so left is on the left, with the two pathways crossing on their way down.
const HS=[765,0],HAND='assets/hands/hands_1128_v1/open_top.png';
function topBrain(k){
  for(const s of [-1,1]){k.save();k.scale(s,1);const rand=rng(s<0?31:47),outline=[[3,-46],[16,-50],[33,-42],[46,-24],[51,0],[48,22],[36,40],[20,49],[4,46],[2.5,0]],p=A.closed(outline);
    k.save();k.shadowColor='rgba(0,0,0,.6)';k.shadowBlur=10;k.shadowOffsetY=6;k.fillStyle='#8a3f43';k.fill(p);k.restore();k.save();k.clip(p);
    for(let i=0;i<30;i++){const y=-49+(i%10)*10.8+rand()*3,x=4+Math.floor(i/10)*16+rand()*4,a=(rand()-.5)*1.5,pts=[[x,y]];let b=a;for(let j=0;j<4;j++){b+=(rand()-.5)*2;const q=pts[pts.length-1];pts.push([q[0]+Math.cos(b)*6.2,q[1]+Math.sin(b)*6.2]);}A.tube(k,A.curve(pts,1.5),9.5,8.5,A.ramp('#a8565a','#e8a297','#ffe0d3',8),{edge:'#7c363b',cap:true});}
    const g=k.createRadialGradient(14,-16,6,22,0,54);g.addColorStop(0,'rgba(255,240,226,.18)');g.addColorStop(1,'rgba(74,20,28,.5)');k.fillStyle=g;k.fillRect(0,-60,60,120);k.restore();k.strokeStyle='#5d2529';k.lineWidth=1.4;k.stroke(p);k.restore();}
}
function drawCross(c,t,y0){
  const h=wrap(c,P('左右半球通常控制身體對側','Each half controls the opposite side'),606,y0+22,322,22,C.cyan),cx=765,cy=y0+h+52,hy=500;
  const L=[[cx-24,cy+30],[cx-16,cy+62],[cx+20,cy+92],[cx+72,hy+42],[cx+112,hy+30]],R=L.map(([x,y])=>[2*cx-x,y]);
  A.still(c,'cross'+cy,[606,cy-60,322,hy+122-cy],k=>{
    for(const [p,pal] of [[R,'rSensDim'],[L,'gold']])A.tube(k,A.curve(p,2),7,5.5,pal==='gold'?A.ramp('#5f4816','#c9a43c','#fff2b8',9):A.PAL[pal],{edge:C.ink,shadow:'rgba(0,0,0,.4)'});
    k.save();k.translate(cx,cy);topBrain(k);k.restore();
    for(const s of [-1,1]){k.save();k.translate(cx+s*110,hy);k.scale(s,1);k.rotate(-Math.PI/2);A.pic(k,HAND,[-52,-36,104,72],{crop:[180,180,575,390]});k.restore();}
  },[HAND]);
  A.pulse(c,A.curve(L,2),mod(t*.6),6,C.yellow);A.pulse(c,A.curve(R,2),mod(t*.6+.5),6);
  for(const [s,p] of [[-1,P('左','L')],[1,P('右','R')]]){EL(c,cx+s*25,cy,17,17,'rgba(11,26,21,.82)');text(c,p,cx+s*25,cy+8,22,s<0?C.yellow:C.cyan,'center');}
  text(c,P('左側身體','Left side'),cx-92,572,22,C.cyan,'center');text(c,P('右側身體','Right side'),cx+92,572,22,C.yellow,'center');
}
function drawBrainTab(c,s,t){
  panel(c,20,20,552,560);A.still(c,'t1bg',[22,22,548,556],k=>{const g=k.createRadialGradient(300,290,30,300,290,320);g.addColorStop(0,'rgba(120,180,160,.2)');g.addColorStop(1,'rgba(120,180,160,0)');k.fillStyle=g;k.fillRect(22,22,548,556);});
  drawBrain(c,36,110,.26,parts[s.part].key,t);
  stroke(c,[[398,540],[366,494]],C.ink,5);stroke(c,[[398,540],[366,494]],C.muted,2.5);text(c,P('脊髓','Spinal cord'),400,560,22,C.muted);
  text(c,P('◀ 前方（臉）','◀ Front (face)'),40,560,22,C.muted);
  D.hit(60,120,480,200,'part',0);D.hit(285,318,90,167,'part',2);D.hit(350,316,120,130,'part',1);
  lab(c,parts[0].name,48,40,{size:24,active:s.part===0,dim:s.part!==0,to:[218,214],hit:['part',0]});
  lab(c,parts[1].name,558,470,{size:24,right:true,active:s.part===1,dim:s.part!==1,to:[413,409],hit:['part',1]});
  lab(c,parts[2].name,270,470,{size:24,right:true,active:s.part===2,dim:s.part!==2,to:[322,396],hit:['part',2]});
  const p=parts[s.part];panel(c,590,20,350,560);text(c,p.name,612,66,32,C.yellow);
  const step=[76,160,122][s.part],size=THUMBS[s.part],lx=610+size[0]+14;let y=[80,92,86][s.part];
  p.rows.forEach(([kind,label])=>{thumb(c,kind,610,y,size,t);const rows=A.splitLines(c,D.tr(label),932-lx);rows.forEach((r,i)=>text(c,r,lx,y+size[1]/2+8+(i-(rows.length-1)/2)*28,22));y+=step;});
  if(s.part===0)drawCross(c,t,y-4);
}

// ── Tab 2: central and peripheral systems ──────────────────────────────────
// Full-body picture (original 1493×2000): k canvas px per original px, placed at (x,y).
const BODY_AT={wide:{k:.275,x:28,y:22},narrow:{k:.25,x:-57,y:42}};
const BM=(b,x,y)=>[b.x+x*b.k,b.y+y*b.k];
const BODY_CNS=[[757,75],[815,95],[835,150],[815,210],[770,228],[762,500],[757,1090],[740,1090],[735,500],[728,228],[690,210],[675,150],[695,95]];
const ARM_O=[[714,429],[600,471],[529,543],[486,686],[457,857],[429,1000],[407,1114],[386,1200]],LEG_O=[[743,1000],[700,1086],[664,1171],[650,1357],[657,1514],[650,1643],[643,1786],[636,1871]];
const flipO=pts=>pts.map(([x,y])=>[1494-x,y]),LIMBS=[ARM_O,flipO(ARM_O),LEG_O,flipO(LEG_O)].map(p=>p.map(q=>BM(BODY_AT.narrow,...q)).reverse());
// brain + spinal cord traced on the head picture (900×1031)
const HEAD_CNS=[[284,-20],[288,60],[300,100],[340,130],[400,140],[440,132],[458,168],[490,150],[514,150],[514,190],[530,225],[552,252],[561,300],[561,360],[556,420],[560,480],[575,560],[592,630],[606,690],[642,690],[622,600],[602,520],[592,460],[589,400],[593,340],[600,290],[612,272],[660,277],[706,250],[736,200],[768,170],[779,120],[778,60],[764,-20]];
const HW=[498,86,424,392],HC=[130,0,700,647];
function drawCnsZoom(c,t){
  text(c,P('腦＋脊髓','Brain + spinal cord'),500,64,28,C.yellow);
  const F=A.frame([900,1031],HW,{crop:HC,fit:'cover'}),cns=A.closed(HEAD_CNS.map(p=>F.pt(...p)));
  A.win(c,HW,()=>{A.still(c,'cnsHead',HW,k=>{A.tissue(k,HW,['#2a564c','#1c4038','#132c26'],4);A.pic(k,HEAD,HW,{crop:HC,fit:'cover'});const m=new Path2D();m.rect(...HW);m.addPath(cns);k.fillStyle='rgba(12,30,25,.7)';k.fill(m,'evenodd');},[HEAD]);
    c.save();c.lineJoin='round';for(const [w,a] of [[16,.1],[9,.16],[3,.95]]){c.strokeStyle=rgba(C.yellow,a*(w>3?.8+.3*Math.sin(t*3):1));c.lineWidth=w;c.stroke(cns);}c.restore();
    const up=A.curve([[614,650],[590,560],[574,480],[572,400],[577,320],[566,250],[545,180],[530,120],[560,60]].map(p=>F.pt(...p)));A.pulse(c,up,mod(t*.35),7);A.pulse(c,CNS_DOWN||(CNS_DOWN=up.slice().reverse()),mod(t*.35+.5),7,C.pink);});
  lab(c,P('腦','Brain'),906,104,{size:24,right:true,active:true,to:F.pt(660,60)});
  lab(c,P('脊髓','Spinal cord'),906,424,{size:24,right:true,active:true,to:F.pt(576,455)});
  wrap(c,P('中樞負責整合訊息','The CNS integrates signals'),500,528,420,26,C.cyan);
}
let CNS_DOWN=null;
// A nerve: fibres of several neurons side by side in one wrapping (same geometry as the 神經訊息 lesson).
const BUN=[352,744,214,40],NK=.785,NX=182,NY=46,NP=(x,y)=>[NX+x*NK,NY+y*NK],PW=[246,70,680,300];
const NCELLS=[[150,116],[226,164],[116,214],[218,270],[128,320]].map(([x,y],i)=>{
  const lane=BUN[2]+(i-2)*13,ty=98+i*58,axon=[[x,y],[x+38,y+(lane-y)*.14],[mix(x+38,BUN[0]-8,.55),mix(y,lane,.6)],[BUN[0]+10,lane]];for(let x2=430;x2<=700;x2+=68)axon.push([x2,lane+Math.sin(x2/40+i*1.4)*2.4]);axon.push([BUN[1]-6,lane],[mix(BUN[1],826,.5),mix(lane,ty,.5)],[818,ty]);
  return A.neuron({x,y,r:23,dend:[2.3,2.95,3.6,4.3,1.75],len:22,w:5,depth:1,seed:20+i,axon,axonW:6.5,terms:4,termLen:27,spread:.62});});
const NLONG=NCELLS.map(M=>M.fibre(1).map(p=>NP(...p)));
function muscleBit(c,x,y){A.mass(c,[{path:A.even([[x-6,y],[x+72,y]]),w0:40,w1:40,cap:true}],[],A.ramp('#6d1a20','#cf5a55','#ffb8a6',10),{edge:'#3c0a0e',shadow:'rgba(0,0,0,.6)'});c.save();c.beginPath();c.roundRect(x-26,y-19,118,38,19);c.clip();for(let i=0;i<26;i++)stroke(c,[[x-26+i*5.2,y-20],[x-24+i*5.2,y+20]],i%2?'rgba(110,20,26,.3)':'rgba(255,214,200,.16)',2);c.restore();}
function nerveStill(k){
  A.tissue(k,PW,['#2b5147','#1c3b33','#122923'],37);k.save();k.translate(NX,NY);k.scale(NK,NK);const [x0,x1,by,hh]=BUN;for(let i=0;i<5;i++)muscleBit(k,864,98+i*58);NCELLS.forEach(M=>A.drawNeuron(k,M,{pal:'blue'}));
  const body=new Path2D();body.moveTo(x0,by-hh);body.lineTo(x1,by-hh);body.ellipse(x1,by,13,hh,0,-Math.PI/2,Math.PI/2);body.lineTo(x0,by+hh);body.ellipse(x0,by,13,hh,0,Math.PI/2,-Math.PI/2,true);
  k.fillStyle=wash(k,[[0,'rgba(190,146,74,.95)'],[.14,'rgba(255,236,186,.72)'],[.34,'rgba(244,214,150,.3)'],[.7,'rgba(224,180,104,.4)'],[1,'rgba(122,82,30,.96)']],0,by-hh,0,by+hh);k.fill(body);
  const rand=rng(6);k.save();k.clip(body);for(let i=0;i<46;i++){const y=by-hh+rand()*hh*2,x=x0+rand()*(x1-x0);stroke(k,[[x,y],[x+40+rand()*70,y+(rand()-.5)*5]],rand()<.5?'rgba(255,248,220,.24)':'rgba(110,70,20,.2)',1.2);}
  A.tube(k,A.curve([[x0,by-28],[470,by-33],[600,by-27],[x1,by-31]]),4,4,['#b8323a','#ef7a72']);A.tube(k,A.curve([[x0,by+31],[480,by+34],[610,by+29],[x1,by+33]]),4,4,['#5d1a22','#a34a50']);k.restore();
  k.strokeStyle='#f8e6b4';k.lineWidth=4;k.beginPath();k.ellipse(x0,by,13,hh,0,0,TAU);k.stroke();k.beginPath();k.ellipse(x1,by,13,hh,0,-Math.PI/2,Math.PI/2);k.stroke();stroke(k,[[x0,by-hh-2],[x1,by-hh-2]],'#6d4a18',1.4);stroke(k,[[x0,by+hh+2],[x1,by+hh+2]],'#6d4a18',1.4);k.restore();
}
const DISC=[346,482,76];
function discStill(c){const [x,y,r]=DISC,rand=rng(17);c.save();c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=14;c.shadowOffsetY=6;EL(c,x,y,r,r,'#c79a4e');c.restore();const g=c.createRadialGradient(x-24,y-30,20,x,y,r);g.addColorStop(0,'#fff0c4');g.addColorStop(.8,'#ddb466');g.addColorStop(1,'#94692a');EL(c,x,y,r,r,g);EL(c,x,y,r-9,r-9,'#7d4a3c');EL(c,x,y,r-11,r-11,'#c98a76');
  const put=[];for(let n=0;n<2600&&put.length<56;n++){const a=rand()*TAU,q=Math.sqrt(rand())*(r-19),s=6+rand()*4,px=x+Math.cos(a)*q,py=y+Math.sin(a)*q;if(put.every(o=>Math.hypot(o[0]-px,o[1]-py)>o[2]+s+1.2))put.push([px,py,s]);}
  for(const [px,py,s] of put)A.cell(c,A.blob(px,py,s,s,rand,{n:9,j:.05}),{light:'#f4faff',mid:'#a8cbee',dark:'#456f9e',edge:'#22405f',rim:'#f2f8ff',wall:1.5,gloss:.3});
  for(const [dx,dy,col] of [[-28,53,'#d23c42'],[-13,59,'#7c1f28']]){EL(c,x+dx,y+dy,6,5,'#ffe4dc');EL(c,x+dx,y+dy,5,4,col);}}
function drawPnsZoom(c,t){
  wrap(c,P('神經：很多條神經纖維包在一起','A nerve: many fibres wrapped together'),254,54,680,24,C.yellow);
  A.win(c,PW,()=>{A.still(c,'nerve',PW,nerveStill);NLONG.forEach((p,i)=>A.pulse(c,p,mod(t*.3+i*.21),6.5));});
  c.save();c.setLineDash([7,6]);c.strokeStyle=rgba(C.yellow,.7);c.lineWidth=2;c.beginPath();const a=NP(478,254),b=NP(502,254);c.moveTo(...a);c.lineTo(DISC[0]-22,DISC[1]-DISC[2]+4);c.moveTo(...b);c.lineTo(DISC[0]+60,DISC[1]-48);c.stroke();c.restore();
  A.dashed(c,[...NP(478,170),24*NK,86*NK],C.yellow,2.5);
  lab(c,P('神經元','Neurons'),378,80,{color:'#cfe4fb',to:NP(165,106)});
  lab(c,P('神經纖維','Nerve fibres'),380,322,{color:'#cfe4fb',to:A.at(NLONG[3],.17)});
  lab(c,P('神經（外面有膜包住）','Nerve (wrapped together)'),600,128,{center:true,to:NP(560,176)});
  A.still(c,'disc',[DISC[0]-90,DISC[1]-90,180,186],discStill);
  const h=wrap(c,P('橫切面：一條神經裡有很多條神經纖維','Cross-section: one nerve holds many nerve fibres'),446,418,484,22,C.yellow);
  wrap(c,P('神經：許多神經元的神經纖維集合成束',"Nerve: many neurons' fibres in one bundle"),446,424+h,484,22,C.white);
  lab(c,P('亮起＝訊息傳到，不是物質整顆移動','Glow = signal arriving, not a substance moving'),D.tr(['z','e'])==='e'?940:446,516,{color:C.cyan,right:D.tr(['z','e'])==='e',size:22});
}
const VW=[498,96,424,330];
function drawBoneZoom(c,t){
  wrap(c,P('脊椎是骨骼，脊髓藏在裡面','Vertebrae are bone; the cord sits inside'),500,48,430,24,C.yellow);
  const K=.42,F=A.frame([1000,746],[710-500*K,118,1000*K,746*K]);
  A.win(c,VW,()=>{A.still(c,'vertebra',VW,k=>{A.tissue(k,VW,['#5d2a2c','#46201f','#2c1413'],9);k.save();k.shadowColor='rgba(0,0,0,.7)';k.shadowBlur=22;k.shadowOffsetY=8;A.pic(k,BR+'vertebra_section.png',[710-500*K,118,1000*K,746*K]);k.restore();},[BR+'vertebra_section.png']);
    glow(c,...F.pt(500,388),62,C.cyan,.22+.1*Math.sin(t*3));
    const nL=[[150,350],[230,392],[300,402],[380,395]].map(p=>F.pt(...p)),nR=nL.map(([x,y])=>[1420-x,y]);A.pulse(c,A.curve(nL),mod(t*.5),6);A.pulse(c,A.curve(nR),mod(t*.5+.5),6);});
  lab(c,P('脊椎骨：骨骼，在外保護','Vertebra: bone that protects'),710,102,{center:true,color:'#f3e2b8',to:F.pt(400,130)});
  lab(c,P('脊髓：神經組織，在內傳訊','Spinal cord: nervous tissue'),930,444,{right:true,color:C.cyan,to:F.pt(520,430)});
  lab(c,P('脊神經：由脊髓發出，從骨縫穿出','Spinal nerves: exit between bones'),500,496,{color:C.yellow,to:F.pt(268,405)});
}
// The vertebral column on the body: a stack of small bones from neck to waist.
function columnStill(k,b){
  const y0=BM(b,0,245)[1],y1=BM(b,0,1085)[1],n=22,x=BM(b,748,0)[0];for(let i=0;i<n;i++){const u=i/(n-1),y=mix(y0,y1,u),s=mix(.62,1.12,u),h=(y1-y0)/n;
    for(const d of [-1,1])A.cell(k,A.blob(x+d*8.5*s,y+1,5*s,2.6,rng(i),{n:8,j:.06}),{light:'#fff3d2',mid:'#d9bf8e',dark:'#8a6c42',edge:'#4d381f',rim:'#f6e6c2',wall:.8,gloss:0});
    A.cell(k,[[x-7*s,y-h*.4],[x,y-h*.34],[x+7*s,y-h*.4],[x+6*s,y],[x+7*s,y+h*.38],[x,y+h*.32],[x-7*s,y+h*.38],[x-6*s,y]],{light:'#fff6dc',mid:'#e4cb9a',dark:'#94764a',edge:'#4d381f',rim:'#fbeed0',wall:1,gloss:.3});}
}
function drawSystem(c,s,t){
  const cns=s.view==='central',pns=s.view==='peripheral',b=BODY_AT[pns?'narrow':'wide'],PX=pns?234:480,box=[20,20,PX-(pns?4:18)-20,560];
  panel(c,...box);
  A.win(c,box,()=>{A.still(c,'body-'+s.view,box,k=>{const m=BM(b,747,700),g=k.createRadialGradient(...m,20,...m,300);g.addColorStop(0,'rgba(130,190,170,.24)');g.addColorStop(1,'rgba(130,190,170,0)');k.fillStyle=g;k.fillRect(...box);
      const im=A.img(BODY),e=document.createElement('canvas');e.width=1493*b.k*2;e.height=2000*b.k*2;const q=e.getContext('2d');q.imageSmoothingQuality='high';if(im.ok)q.drawImage(im,0,0,e.width,e.height);
      if(cns){q.globalCompositeOperation='source-atop';q.fillStyle='rgba(17,40,33,.62)';const m2=new Path2D();m2.rect(0,0,e.width,e.height);m2.addPath(partPath(BODY_CNS,0,0,b.k*2));q.fill(m2,'evenodd');}
      k.drawImage(e,b.x,b.y,1493*b.k,2000*b.k);if(s.view==='bone')columnStill(k,b);},[BODY]);
    if(cns){const p=A.curve([BM(b,748,1080),BM(b,748,600),BM(b,748,230)]);stroke(c,p,rgba(C.yellow,.16+.07*Math.sin(t*3)),16);stroke(c,p,'#ffe58a',4);glow(c,...BM(b,752,150),44,C.yellow,.35+.1*Math.sin(t*3));A.pulse(c,p,mod(t*.35),6);}
    if(pns)LIMBS.forEach((p,i)=>A.pulse(c,smoothPath(p),mod(t*.45+i*.25),6));},{color:C.edge,r:16});
  if(pns){const [x,y]=BM(b,457,857),r=[x-20,y-24,40,48];A.link(c,r,PW,.5);A.dashed(c,r,C.yellow,2.5);drawPnsZoom(c,t);return;}
  const r=cns?[...BM(b,640,38),BM(b,860,0)[0]-BM(b,640,0)[0],BM(b,0,470)[1]-BM(b,0,38)[1]]:[...BM(b,690,560),32,38];
  {const w=cns?HW:VW;c.save();c.setLineDash([7,6]);c.strokeStyle=rgba(C.yellow,.6);c.lineWidth=2;for(const u of [0,1]){c.beginPath();c.moveTo(r[0]+r[2],r[1]+u*r[3]);c.lineTo(w[0],w[1]+u*w[3]);c.stroke();}c.restore();}A.dashed(c,r,C.yellow,2.5);
  if(cns)drawCnsZoom(c,t);else drawBoneZoom(c,t);
}

// ── Tab 3: withdrawal reflex and later awareness (geometry and timing as in brain_reflex_1018_v1.js) ──
const reflex=[P('受器接收熱刺激','Receptors detect heat'),P('感覺神經元','Sensory neuron'),P('脊髓整合訊息','Spinal cord integrates'),P('運動神經元','Motor neuron'),P('肌肉收縮、縮手','Muscle contracts: withdraw')];
const aware=[P('脊髓：上傳訊息','Spinal cord: sends upward'),P('大腦：感覺與決定','Cerebrum: perception and decision'),P('脊髓：傳下控制訊息','Spinal cord: relays commands'),P('運動神經元','Motor neuron'),P('動器：肌肉','Effector: muscle')];
// Arm picture (AI, original 2000×1116) split at the elbow; the forearm layer turns about the elbow.
const AK=.253,AX=38.4,AY=188.5,AM=(x,y)=>[AX+x*AK,AY+y*AK],ELBOW=AM(1090,575),SHOULDER=AM(1480,215),BICEPS=AM(1270,420),CORD=[520,318];
// upper-arm muscle outline, measured on the arm picture; it shortens toward its shoulder end W_P
const W_MUS=[[1030,512],[1074,488],[1117,457],[1157,417],[1196,381],[1236,354],[1275,330],[1315,310],[1354,296],[1394,294],[1433,294],[1465,300],[1485,306],
  [1461,342],[1433,377],[1398,421],[1358,457],[1319,484],[1279,512],[1240,532],[1200,547],[1160,555],[1121,532],[1077,512]].map(p=>AM(...p));
const W_D=AM(1030,512),W_P=AM(1485,306),W_MEND=AM(1326,453);
// spinal-cord inset drawn upright: back (dorsal) side up, front (ventral) side down
const CS=1.15,W_GANG=[458,247],W_SYN=[492,281],W_ISOMA=[501,309],W_MSOMA=[488,350],W_IEND=[490,333];
const UPPER=[[322,294.5],[342,276],[362,259],[382,248],[404,240],[430,238],W_GANG,[478,259],W_SYN]; // sensory route along the top of the upper arm to the dorsal root
const INTER=[W_SYN,[497,296],W_ISOMA,[497,328],W_IEND],MOTOR=[W_MSOMA,[486,374],[470,390],[440,389],[414,366],[397,338],[385,318]];
const UP=[[494,279],[503,266],[509,252],[514,232],[521,205],[528,178],[531,158],[527,130],[521,100]],DOWN=[[537,100],[542,130],[546,158],[548,190],[546,222],[538,256],[531,290],[528,322],[518,342],[497,350]];
function armPose(lift){const a=lift*.8,R=q=>rotAbout(AM(...q),ELBOW,a);return{a,tip:R([345,1070]),palm:R([470,930]),wrist:R([575,775]),top:R([939,504])};}
function sensoryPath(pose){return[pose.tip,pose.palm,pose.wrist,pose.top,...UPPER];}
// muscle-axis transform about the shoulder end: along×fa, across×fp
function wMusPt(p,fa,fp){const ux=W_D[0]-W_P[0],uy=W_D[1]-W_P[1],L=Math.hypot(ux,uy),ax=ux/L,ay=uy/L,dx=p[0]-W_P[0],dy=p[1]-W_P[1],al=dx*ax+dy*ay,pe=-dx*ay+dy*ax;return[W_P[0]+ax*al*fa-ay*pe*fp,W_P[1]+ay*al*fa+ax*pe*fp];}
const CIN=[424,212,202,204];
const PALM=[[26,26,214,136],[60,100,330,210]]; // skin window and its crop of the skin picture
function drawPot(c,t){
  const k=.36,X=46,Y=409;glow(c,120,533,74+6*Math.sin(t*9),C.orange,.34+.08*Math.sin(t*13));
  A.pic(c,BR+'hot_pot.png',[X,Y,460*k,498*k]);
  for(let i=0;i<22;i++){const u=mod(t*.2+i/22),s=i%2,x=64+s*26+Math.sin(u*6+s*2+t*.8)*8;glow(c,x,462-u*100,9+u*12,'#dfeee8',.26*Math.sin(Math.PI*u));}
}
function drawArm(c,pose){
  c.save();c.globalAlpha=.9;EL(c,...ELBOW,15,19,'#e8c2b2');c.restore();
  const F=[AX,AY,2000*AK,1116*AK];
  c.save();c.translate(...ELBOW);c.rotate(pose.a);c.translate(-ELBOW[0],-ELBOW[1]);A.pic(c,BR+'arm_forearm.png',F);c.restore();A.pic(c,BR+'arm_upper.png',F);
}
// The effector: the upper-arm muscle of the picture itself, drawn shorter and thicker while it contracts.
function drawMuscle(c,Ct,fa,fp,acting){
  const mus=W_MUS.map(p=>wMusPt(p,fa,fp)),path=A.closed(mus),mid=wMusPt(BICEPS,fa,fp),dir=Math.atan2(W_D[1]-W_P[1],W_D[0]-W_P[0]);
  if(Ct>0)glow(c,...mid,84,C.pink,.45*Ct);
  c.save();c.clip(path);
  c.save();c.translate(...W_P);c.rotate(dir);c.scale(fa,fp);c.rotate(-dir);c.translate(-W_P[0],-W_P[1]);A.pic(c,BR+'arm_upper.png',[AX,AY,2000*AK,1116*AK]);c.restore();
  c.translate(...mid);c.rotate(dir);c.scale(1,.42);const g=c.createRadialGradient(-10,-26,4,0,0,70);g.addColorStop(0,`rgba(255,226,214,${.12+.3*Ct})`);g.addColorStop(.55,`rgba(244,114,182,${.28*Ct})`);g.addColorStop(1,`rgba(110,16,46,${.12+.4*Ct})`);c.fillStyle=g;c.fillRect(-90,-120,180,240);c.restore();
  c.save();c.lineJoin='round';c.strokeStyle='rgba(11,26,21,.75)';c.lineWidth=4.5;c.stroke(path);c.strokeStyle=Ct>0?C.pink:'#ffe9dc';c.lineWidth=2;c.stroke(path);c.restore();
  if(acting&&Ct>.1){const Q=u=>wMusPt([mix(W_D[0],W_P[0],u),mix(W_D[1],W_P[1],u)],fa,fp);fade(c,Math.min(1,Ct*1.5),()=>{for(const [w,col] of [[8,C.ink],[4,C.white]]){arrow(c,...Q(.05),...Q(.3),col,w);arrow(c,...Q(.95),...Q(.7),col,w);}});}
  return mus;
}
// The site never shows blood in blue: the blue vessels of the picture become dark red.
function noBlue(k){try{const im=k.getImageData(0,0,k.canvas.width,k.canvas.height),d=im.data;for(let i=0;i<d.length;i+=4){const v=d[i+2]-d[i];if(v>-14){const u=clamp((v+14)/40),l=(d[i]+d[i+1]+d[i+2])/3;d[i]=mix(d[i],l*.95+28,u);d[i+1]=mix(d[i+1],l*.3,u);d[i+2]=mix(d[i+2],l*.34,u);}}k.putImageData(im,0,0);}catch(e){/* file:// blocks pixel access; the picture stays as it is */}}
// Skin at the fingertip, enlarged: free nerve endings are the heat receptors.
const NERVE_IN=[[[96,82],[104,94],[118,106],[132,124]],[[120,74],[122,90],[128,106],[132,124]],[[146,76],[142,92],[134,108],[132,124]],[[172,84],[160,98],[144,110],[132,124]]];
function skinWindow(c,rec,on,t){
  const [r,crop]=PALM,b=[rec[0]-17,rec[1]-17,34,34];A.link(c,b,r,.55);A.dashed(c,b,C.yellow,2.5);
  A.win(c,r,()=>{A.still(c,'skinTip'+on,r,k=>{k.fillStyle=wash(k,[[0,'#5b2e16'],[1,'#3a2018']],0,26,0,90);k.fillRect(...r);A.pic(k,'temperature_ai_1018/skin_section.png',r,{crop,fit:'cover'});noBlue(k);
      const pal=A.PAL[palOf('rSens',on)],e=A.EDGE[palOf('rSens',on)],y=on?A.PAL.gold:A.ramp('#6b5418','#cdb050','#fff0b8',9);
      A.tube(k,A.curve([[132,120],[136,142],[150,168]]),7,8,pal,{edge:e});
      NERVE_IN.forEach(p=>A.tube(k,A.curve([...p].reverse(),1.5),5,2.4,y,{edge:'#40300a'}));NERVE_IN.forEach(p=>A.mass(k,[],[A.blob(...p[0],4,4,rng(1),{n:8})],y,{edge:'#40300a'}));},['temperature_ai_1018/skin_section.png']);
    if(on){A.heat(c,132,34,150,3,t,C.orange,1);NERVE_IN.forEach((p,i)=>glow(c,...p[0],16,C.yellow,.5+.35*Math.sin(t*8+i)));}});
}
function drawWithdraw(c,s,t){
  const isReflex=s.mode==='reflex',names=isReflex?reflex:aware,color=isReflex?C.cyan:C.pink;
  const phase=t*.7,i=s.step<0?Math.floor(phase)%5:s.step,u=phase%1;
  // reflex: the forearm lifts at step 5. Awareness: the hand is already withdrawn; at step 5 the muscle
  // contracts once more on the brain's command
  const pl=!isReflex&&i===4?Math.sin(Math.PI*clamp(u*1.25)):0;
  const lift=isReflex?(i===4?ease(u*2):0):1+.08*pl,Ct=isReflex?(i===4?ease(u*2):0):.35+.65*pl;
  const pose=armPose(lift),sens=sensoryPath(pose),fa=1-.12*Ct,fp=1+.28*Ct,mEnd=wMusPt(W_MEND,fa,fp),motor=[...MOTOR,mEnd];
  panel(c,12,12,624,576);
  c.save();c.beginPath();c.roundRect(13,13,622,574,15);c.clip();drawPot(c,t);c.restore();
  if(!isReflex&&i===1)glow(c,520,92,100,C.pink,.5+.2*Math.sin(t*6));
  drawBrain(c,453,49,.07,!isReflex&&i===1?'cerebrum':null,t);
  if(isReflex)A.splitLines(c,D.tr(P('稍後才上傳大腦','Reaches the brain later')),176).forEach((r,n)=>text(c,r,436,74+n*28,22,C.muted,'right'));
  else if(i===1)lab(c,P('好燙！好痛！','Ouch, hot!'),420,46,{active:true,color:C.pink,size:24,right:true});
  else text(c,P('大腦：感覺與決定','Cerebrum: feel and decide'),436,74,22,C.pink,'right');
  drawArm(c,pose);
  const mus=drawMuscle(c,Ct,fa,fp,i===4);
  // the spinal cord, cut across and enlarged
  const cordGlow=isReflex?(i===2?C.green:null):(i===0?C.cyan:i===2?C.pink:null);
  if(cordGlow)glow(c,CORD[0],CORD[1],150,cordGlow,.5+.2*Math.sin(t*6));
  A.win(c,CIN,()=>A.still(c,'cordIn',CIN,k=>{A.tissue(k,CIN,['#3d2a26','#2c1e1b','#1b1311'],6);k.translate(...CORD);k.scale(CS,CS);cordArt(k);}),{color:cordGlow||'#e3cf52'});
  text(c,P('脊髓（橫切面放大）','Spinal cord (section)'),CORD[0]+2,CIN[1]+CIN[3]+26,22,C.white,'center');
  const sOn=isReflex&&i===1,iOn=isReflex&&i===2,mOn=i>=3;
  // the pathways between spinal cord and brain
  if(isReflex){const p=smoothPath(UP);c.save();c.setLineDash([9,8]);stroke(c,p,C.ink,8);stroke(c,p,rgba(C.cyan,.6),4);c.restore();chevron(c,UP,.62,'#8fd9e4');}
  else{fibre(c,UP,'rSens',i===0,6,{key:'up'});fibre(c,DOWN,'rMot',i===2,6,{key:'down'});chevron(c,UP,.62,C.cyan);chevron(c,DOWN,.34,C.pink);
    text(c,P('上傳','Up'),510,196,22,C.cyan,'right');text(c,P('傳下','Down'),560,196,22,C.pink);}
  // the three neurons: bright while the message is on them
  fibre(c,motor,'rMot',mOn,6.5);endings(c,mEnd,Math.atan2(mEnd[1]-318,mEnd[0]-385),mOn);
  ganglionBag(c,...W_GANG,.42);
  fibre(c,sens,'rSens',sOn,6.5);
  ganglionCell(c,...W_GANG,.42,sOn);
  fibre(c,INTER,'rInt',iOn,5.5,{key:'inter'});
  nerveCell(c,...W_ISOMA,10,'rInt',iOn,[2.6,3.6,.2,-.7],10);
  nerveCell(c,...W_MSOMA,11.5,'rMot',mOn,[3.3,-.1,.7,-2.6],11);
  synapse(c,...W_SYN,'rSens',sOn);synapse(c,...W_IEND,'rInt',iOn,4.5);
  chevron(c,[pose.palm,pose.wrist],.5,C.cyan);chevron(c,UPPER,.32,C.cyan);chevron(c,MOTOR,.62,C.pink);
  // receptor and the travelling message
  const rec=pose.tip,r0=isReflex&&i===0;
  if(isReflex)skinWindow(c,rec,r0,t);
  if(r0)glow(c,...rec,48,C.yellow,.6+.3*Math.sin(t*8));A.sphere(c,...rec,9,C.yellow);
  if(isReflex){if(i===1)pulse(c,sens,u);if(i===2)pulse(c,INTER,u,7,C.green);if(i===3)pulse(c,motor,u,8,C.pink);}
  else{if(i===0)pulse(c,UP,u);if(i===2)pulse(c,DOWN,u,8,C.pink);if(i===3)pulse(c,motor,u,8,C.pink);}
  lab(c,P('受器','Receptor'),24,330,{active:r0,to:rec});
  lab(c,P('肌肉（動器）','Muscle (effector)'),134,184,{active:i===4,color:C.pink,to:mus[5]});
  if(!isReflex)wrap(c,P('手已先縮回，之後才覺得痛','The hand has already pulled back. The pain comes later.'),30,118,410,24,C.yellow);
  const kx=250;c.save();c.beginPath();c.roundRect(kx-12,448,386,136,14);c.fillStyle='rgba(11,26,21,.55)';c.fill();c.restore();
  legend(c,[[C.cyan,P('感覺神經元：傳入','Sensory neuron: in')],[C.green,P('中間神經元：整合','Interneuron: integrates')],[C.pink,P('運動神經元：傳出','Motor neuron: out')]],kx,472,300);
  legend(c,[[NUC,P('細胞核','Nucleus')]],510,472,120);
  text(c,P('動畫已放慢，不能比較真實傳導速度','Slowed: not a real conduction speed'),431,576,22,C.cyan,'center');
  // the pathway as a vertical chain
  names.forEach((p,k)=>{const y=30+k*114;if(k)arrow(c,797,y-28,797,y-3,k<=i?color:C.edge,4);A.card(c,p,654,y,286,84,k===i,color);});
}

// ── Tab 4: knee-jerk reflex: left WHERE (leg), right HOW (muscle zoom + cord section; one synapse, no interneuron) ──
const KS=.64,KX=-92,KY=130,KM=(x,y)=>[KX+x*KS,KY+y*KS],PIVOT=KM(645,255);
// leg-picture anchors, given in the original 1000×746 picture coordinates
const K_QUAD=[[360,134],[400,124],[450,121],[500,124],[550,134],[595,150],[630,168],[650,186],[657,198],[630,201],[590,195],[540,187],[480,176],[420,163],[380,152]].map(p=>KM(...p));
const K_QA=KM(380,143),K_QB=KM(645,186),K_SPINDLE=KM(506,151),K_RING=KM(528,158),K_CORDLEG=[KM(249,2),KM(252,60)];
const K_ROUTE=[[506,151],[470,142],[420,132],[372,122],[334,105],[298,85],[270,66],[252,54]].map(p=>KM(...p));
const K_QT=[KM(634,195),KM(652,201),KM(667,209)],K_PAT=KM(673,227),K_PT_TOP=KM(678,246),K_PT_BOT=KM(673,305),K_TAP=KM(688,284);
// right panel: muscle zoom block, then the spinal-cord section (turned so its back side faces left, like the body)
const KB={x:604,y:66,w:328,h:166,cx:768},K_FIB=[[86,12],[112,12],[184,12],[210,12]],K_SPX=730,K_SPY=148;
const KCX=766,KCY=470,KCS=1.2,K_SYN=[777,441],K_SOMA=[795,435];
const K_SENS_PANEL=[[702,180],[652,214],[628,238],[628,382],[642,402],[672,414],[700,428],[718,437],[740,445],[762,446],K_SYN];
const K_MOT_PANEL=[K_SOMA,[810,426],[838,410],[884,400],[910,384],[910,236],[910,100]];
// slowed timeline after the tap (seconds): start/end of each step, and the loop used when stepping by hand
const K_STEPS=[[0,.8],[.8,1.8],[1.8,2.9],[2.9,3.6],[3.6,4.7],[4.7,6.6]],K_LOOP=[[0,.8],[.05,1.85],[1.8,2.9],[2.9,3.6],[3.6,4.7],[4.6,6.6]],K_END=6.6;
const K_TEXT=[P('輕敲膝蓋下方的髕腱','A gentle tap on the patellar tendon below the kneecap'),
 P('股四頭肌被拉長，肌梭產生訊息','The quadriceps is stretched: its muscle spindles send a signal'),
 P('感覺神經元把訊息傳入脊髓','The sensory neuron carries the signal into the spinal cord'),
 P('在脊髓內直接連到運動神經元','In the spinal cord it passes straight to a motor neuron'),
 P('運動神經元把訊息傳回同一塊肌肉','The motor neuron carries it back to the same muscle'),
 P('股四頭肌收縮，經肌腱拉動小腿踢出','The quadriceps contracts; its tendon pulls the lower leg forward')];
const K_SHORT=[P('① 輕敲髕腱','① Tap the tendon'),P('② 肌肉被拉長','② Muscle stretched'),P('③ 傳入脊髓','③ Into the cord'),P('④ 突觸相連','④ Synapse'),P('⑤ 傳回肌肉','⑤ Back to the muscle'),P('⑥ 收縮踢腿','⑥ Contract and kick')];
function rotAbout(p,o,a){const dx=p[0]-o[0],dy=p[1]-o[1];return[o[0]+dx*Math.cos(a)-dy*Math.sin(a),o[1]+dx*Math.sin(a)+dy*Math.cos(a)];}
const kSmooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
// T = seconds into the slowed timeline (-1 before any tap); k = highlighted step (6 = finished)
function kTime(s,t){
  if(!s.tapped)return{T:-1,k:-1};
  const dt=Math.max(0,t-s.start);
  if(s.step>=0){const [a,b]=K_LOOP[s.step],len=b-a;return{T:a+Math.min(dt%(len+.7),len),k:s.step};}
  const T=Math.min(dt,K_END);return{T,k:T>=K_END?6:K_STEPS.findIndex(([a,b])=>T>=a&&T<b)};
}
function kState(T){
  const hammer=T<0?0:T<.12?T/.12:Math.max(0,1-(T-.12)/.4);
  const stretch=T<0?0:kSmooth(.12,.45,T)*(1-kSmooth(1.55,1.85,T));
  const fire=T>=.9&&T<1.85?.65+.35*Math.sin((T-.9)*18):0;
  const u=clamp((T-4.75)/1.8),kick=T<0?0:Math.sin(Math.PI*u);
  const contract=T<0?0:clamp(1.4*Math.sin(Math.PI*clamp((T-4.65)/1.85)));
  return{hammer,stretch,fire,angle:-.75*kick,contract,sens:(T-1.85)/1.0,syn:T>=2.85&&T<3.65,mot:(T-3.6)/1.05};
}
function kOffset(pts,d){return pts.map((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dx,dy)||1;return[p[0]-dy/L*d,p[1]+dx/L*d];});}
// muscle-axis transform for the quadriceps overlay: along×fa, across×fp (about the hip end)
function kQuadPt(p,fa,fp){const ux=K_QB[0]-K_QA[0],uy=K_QB[1]-K_QA[1],L=Math.hypot(ux,uy),ax=ux/L,ay=uy/L,dx=p[0]-K_QA[0],dy=p[1]-K_QA[1],al=dx*ax+dy*ay,pe=-dx*ay+dy*ax;return[K_QA[0]+ax*al*fa-ay*pe*fp,K_QA[1]+ay*al*fa+ax*pe*fp];}
function kChev(c,pts,u,col){chevron(c,pts,u,col,7);}
function kBadge(c,n,x,y,st){ // st: 0 not yet, 1 now, 2 done
  if(st===1)glow(c,x,y,36,C.yellow,.6);const g=c.createRadialGradient(x-5,y-6,1,x,y,17);
  (st===1?['#fffbe0','#fde047']:st===2?['#d3c678','#8f8a4a']:['#1f3b33','#0b1a15']).forEach((k,i)=>g.addColorStop(i,k));
  c.beginPath();c.arc(x,y,16,0,TAU);c.fillStyle=g;c.fill();c.strokeStyle=st===1?C.white:rgba(C.yellow,.85);c.lineWidth=2.2;c.stroke();
  text(c,String(n),x,y+8,22,st===0?C.yellow:C.deep,'center');D.hit(x-20,y-20,40,40,'step',n-1);
}
const RED=A.ramp('#5a141a','#c4524c','#f7b8a4',10);
// Muscle cells lying side by side: long, striped, nuclei at the edge. Drawn once, then stretched or shortened.
const MB=[-226,-86,452,172];
function fibresStill(k){
  const rand=rng(14);k.fillStyle=wash(k,[[0,'#3a1215'],[.5,'#2a0d10'],[1,'#3a1215']],0,-86,0,86);k.fillRect(...MB);
  for(let i=0;i<70;i++)stroke(k,[[-226+rand()*452,-86+rand()*172],[-226+rand()*452,-86+rand()*172]].map((p,j,a)=>[p[0],a[0][1]+(j?(rand()-.5)*10:0)]),'rgba(236,190,170,.12)',1.1);
  for(const y of [-76,-50,-24,24,50,76].filter(v=>Math.abs(v)>30)){A.tube(k,A.even([[-230,y],[230,y]]),25,25,RED,{edge:'#2c070b',shadow:'rgba(0,0,0,.55)'});
    k.save();k.beginPath();k.rect(-230,y-12.5,460,25);k.clip();for(let i=0;i<66;i++){const x=-230+i*7;stroke(k,[[x,y-13],[x+1.6,y],[x,y+13]],'rgba(92,14,22,.42)',2.5);stroke(k,[[x+3.4,y-13],[x+5,y],[x+3.4,y+13]],'rgba(255,220,200,.13)',1.6);}
    k.fillStyle=wash(k,[[0,'rgba(40,4,8,.5)'],[.28,'rgba(255,226,208,.22)'],[.6,'rgba(0,0,0,0)'],[1,'rgba(30,2,6,.6)']],0,y-12.5,0,y+12.5);k.fillRect(-230,y-12.5,460,25);
    for(let i=0;i<6;i++)EL(k,-200+i*76+rand()*30,y+(rand()<.5?-8:8),7.5,2.8,'#5c3d86');k.restore();}
}
// Muscle spindle: a thin capsule holding a few fine fibres; the sensory ending winds round their middle.
function spindleStill(k){
  const cap=A.curve([[-112,0],[-70,-9],[-30,-18],[0,-20],[30,-18],[70,-9],[112,0]]),low=cap.map(([x,y])=>[x,-y]).reverse(),p=new Path2D();[...cap,...low].forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();
  k.save();k.shadowColor='rgba(0,0,0,.6)';k.shadowBlur=12;k.shadowOffsetY=5;const g=k.createLinearGradient(0,-20,0,20);g.addColorStop(0,'#fff3e6');g.addColorStop(.45,'#e9c4b2');g.addColorStop(1,'#a87466');k.fillStyle=g;k.fill(p);k.restore();
  k.save();k.clip(p);const inn=k.createLinearGradient(0,-15,0,15);inn.addColorStop(0,'#8e5148');inn.addColorStop(.5,'#c8938a');inn.addColorStop(1,'#7c4138');k.fillStyle=inn;k.beginPath();k.ellipse(0,0,88,14.5,0,0,TAU);k.fill();
  for(const d of [-1,0,1]){A.tube(k,A.curve([[-112,d*1],[-55,d*6],[0,d*8.5],[55,d*6],[112,d*1]]),6.4,6.4,A.ramp('#7a2a28','#d98878','#ffe0d0',8),{edge:'#4a1514'});for(const s of [-1,1])for(let i=0;i<7;i++){const x=s*(46+i*8);stroke(k,[[x,d*6-3],[x,d*6+3]],'rgba(92,20,24,.5)',1.6);}}
  k.restore();k.strokeStyle='#6d3a30';k.lineWidth=1.6;k.stroke(p);
}
function kMuscleZoom(c,st,t){
  const S=st.stretch,Ct=st.contract,f=1+.12*S-.1*Ct,X=x=>KB.cx+(x-KB.cx)*f,cy=KB.y+KB.h/2,win=[KB.x,KB.y,KB.w,KB.h];
  A.win(c,win,()=>{
    c.save();c.translate(KB.cx,cy);c.scale(f*(1-.0),1-.05*S+.08*Ct);A.still(c,'fibres',MB,fibresStill);c.restore();
    if(Ct>0){c.fillStyle=rgba(C.pink,.2*Ct);c.fillRect(...win);}
    const spx=X(K_SPX);if(st.fire>0)glow(c,spx,K_SPY,86,C.yellow,.55*st.fire);
    const mOn=st.mot>=0&&st.mot<1.15||Ct>0,sOn=st.sens>=-.1&&st.sens<1.1;
    fibre(c,[[spx+6,K_SPY+10],[spx-6,K_SPY+24],...K_SENS_PANEL.slice(0,3)],'rSens',sOn,6.5);
    c.save();c.translate(spx,K_SPY);c.scale(f*.92,1);A.still(c,'spindle',[-124,-34,248,72],spindleStill);c.restore();
    // coils of the sensory ending: they spread apart when the muscle is stretched
    const w=30*(1+.5*S),pal=st.fire>0||S>.3?['#6b5210',C.yellow,'#fffbe0']:['#5f4a16','#d9bb45','#fff2b0'];
    for(let i=0;i<7;i++){const x=spx-w+2*w*i/6,arc=[];for(let n=0;n<=12;n++){const a=-Math.PI/2+n/12*Math.PI;arc.push([x+Math.cos(a)*4.5+n*.42*(w/30),K_SPY+Math.sin(a)*13.5]);}stroke(c,arc,C.ink,6);stroke(c,arc,pal[0],4.6);stroke(c,arc,pal[1],3.4);stroke(c,arc.slice(2,7).map(p=>[p[0]-.6,p[1]]),pal[2],1.1);}
    // motor endings on the ordinary muscle fibres (the effector side)
    const rows=[82,108,188,214],k=palOf('rMot',mOn);
    fibre(c,[[910,KB.y+KB.h+6],[910,150],[909,96]],'rMot',mOn,6.5,{key:'kTrunk'});
    rows.forEach((y,i)=>{const e=[X([876,862,854,872][i]),y+(i<2?1:-1)],b=[910,y+(i<2?13:-9)];fibre(c,[b,[mix(b[0],e[0],.5),y+(i<2?5:-4)],e],'rMot',mOn,4.4);A.mass(c,[],[-1,0,1].map(d=>A.blob(e[0]+d*6-3,e[1]+(d?2:-1),4.6,3.8,rng(3+d),{n:8,j:.06})),A.PAL[k],{edge:A.EDGE[k]});});
  });
  // what the muscle is doing now: arrows outward = stretched, inward = shortening
  if(S>.05||Ct>.05){const on=S>.05,p=on?P('被拉長','Stretched'):P('收縮變短','Shortening'),col=on?C.white:C.pink,a=on?S:Ct;
    fade(c,Math.min(1,a*1.5),()=>{const b=A.tag(c,p,KB.cx,KB.y+KB.h-42,col,{center:true}),y=b[1]+b[3]/2;for(const sd of [-1,1]){const x0=sd<0?b[0]-6:b[0]+b[2]+6,x1=x0+sd*44;for(const [k,w] of [[C.ink,9],[col,5]])on?arrow(c,x0,y,x1,y,k,w):arrow(c,x1,y,x0,y,k,w);}});}
}
function kCord(c,st,t){
  if(st.syn)glow(c,...K_SYN,110,C.yellow,.5+.2*Math.sin(t*10));
  A.still(c,'kcord',[KCX-92,KCY-100,184,206],k=>{k.translate(KCX,KCY);k.rotate(-Math.PI/2);k.scale(KCS,KCS);cordArt(k,-9,4);});
  if(st.syn)glow(c,...K_SYN,52,C.yellow,.5+.25*Math.sin(t*10));
  const sOn=st.sens>=-.1&&st.sens<1.1,mOn=st.mot>=-.1&&st.mot<1.15;
  ganglionBag(c,672,414,.42);
  fibre(c,K_SENS_PANEL.slice(2),'rSens',sOn||st.syn,6.5,{key:'kSens'});
  ganglionCell(c,672,414,.42,sOn||st.syn);
  fibre(c,K_MOT_PANEL.slice(0,-1),'rMot',mOn,6.5,{key:'kMot'});
  nerveCell(c,...K_SOMA,13,'rMot',st.syn||mOn,[2.3,1.5,-1.6,-2.3],13); // motor neuron cell body
  synapse(c,...K_SYN,'rSens',sOn||st.syn,6.5); // sensory ending touching the motor neuron = the one synapse
}
function kLines(c,p,x,y,size,color,lh){D.tr(p).split('\n').forEach((r,i)=>text(c,r,x,y+i*lh,size,color));}
const TBOX=[6,84,268,512];
function tableStill(k){
  const leg=(x,y0,w)=>{k.fillStyle=wash(k,[[0,'#3d4c4a'],[.3,'#e6efec'],[.55,'#a3b3af'],[1,'#2f3c3a']],x-w/2,0,x+w/2,0);k.fillRect(x-w/2,y0,w,584-y0);k.fillStyle='#16201e';k.beginPath();k.roundRect(x-w/2-4,578,w+8,12,4);k.fill();};
  k.save();k.shadowColor='rgba(0,0,0,.5)';k.shadowBlur=10;leg(32,320,12);leg(236,320,12);k.restore();
  k.fillStyle=wash(k,[[0,'#dfe9e6'],[.5,'#8b9c98'],[1,'#3c4a48']],0,466,0,474);k.fillRect(38,466,192,8);
  k.fillStyle=wash(k,[[0,'#aebcb8'],[1,'#4b5a57']],0,312,0,324);k.fillRect(20,312,232,11);
  k.save();k.shadowColor='rgba(0,0,0,.6)';k.shadowBlur=12;k.shadowOffsetY=5;k.beginPath();k.roundRect(12,287,250,28,[10,14,9,9]);k.fillStyle=wash(k,[[0,'#8fc4b6'],[.22,'#4f8d7f'],[.75,'#2d6257'],[1,'#1b423a']],0,287,0,315);k.fill();k.restore();
  stroke(k,[[20,308],[254,308]],'rgba(190,232,220,.35)',1.2);k.setLineDash([5,4]);stroke(k,[[20,303],[254,303]],'rgba(214,244,236,.4)',1.1);k.setLineDash([]);
}
// Lower back seen from the side: the cord runs behind the bodies of the vertebrae (the back is on the left).
function lumbarStill(k){
  const bone={light:'#fff4d6',mid:'#dfc694',dark:'#8f7146',edge:'#4d381f',rim:'#f8e8c6',wall:1.2,gloss:.25};
  for(let i=0;i<4;i++){const y=132+i*18,x=67+i*.5;A.cell(k,[[x-8,y-4],[x-22,y+2],[x-25,y+8],[x-19,y+10],[x-8,y+5]],bone);}
  A.tube(k,A.curve([[66,112],[67,140],[69,170],[74,196]]),11,8,A.PAL.nerve,{edge:'#40300a',cap:true});
  for(let i=0;i<4;i++){const y=132+i*18,x=67+i*.5;A.cell(k,[[x+8,y-7],[x+19,y-5.5],[x+31,y-7],[x+29,y],[x+31,y+7],[x+19,y+5.5],[x+8,y+7],[x+10,y]],bone);if(i<3)EL(k,x+20,y+9,10.5,2,'#a9c6d8');}
}
function drawKnee(c,s,t){
  const {T,k}=kTime(s,t),st=kState(T),angle=st.angle,S=st.stretch,Ct=st.contract,R=p=>rotAbout(p,PIVOT,angle);
  const stepOf=n=>k<0?0:k===6||n<k?2:n===k?1:0,box=[KX,KY,1000*KS,746*KS];
  A.still(c,'table',TBOX,tableStill);
  // the leg: lower leg turns about the knee; the thigh layer on top hides the joint seam
  c.save();c.globalAlpha=.9;EL(c,PIVOT[0]-14,PIVOT[1]+8,26,30,'#e8c2b2');c.restore();
  c.save();c.translate(...PIVOT);c.rotate(angle);c.translate(-PIVOT[0],-PIVOT[1]);A.pic(c,BR+'leg_lower.png',box);c.restore();
  A.still(c,'lumbar',[34,104,80,100],lumbarStill);A.pic(c,BR+'leg_thigh.png',box);
  // quadriceps = the effector and home of the receptor: the muscle of the picture, stretched or bulging
  const fa=1+.05*S-.05*Ct,fp=1-.06*S+.16*Ct,quad=A.closed(K_QUAD.map(p=>kQuadPt(p,fa,fp))),qd=Math.atan2(K_QB[1]-K_QA[1],K_QB[0]-K_QA[0]);
  if(Ct>0)glow(c,...K_RING,120,C.pink,.4*Ct);
  c.save();c.clip(quad);c.save();c.translate(...K_QA);c.rotate(qd);c.scale(fa,fp);c.rotate(-qd);c.translate(-K_QA[0],-K_QA[1]);A.pic(c,BR+'leg_thigh.png',box);c.restore();
  c.fillStyle=Ct>0?rgba(C.pink,.32*Ct):S>0?rgba(C.yellow,.16*S):rgba(C.white,.04);c.fillRect(100,150,300,140);c.restore();
  c.save();c.lineJoin='round';c.strokeStyle='rgba(11,26,21,.75)';c.lineWidth=4.5;c.stroke(quad);c.strokeStyle=Ct>0?C.pink:S>0?C.yellow:'#ffe9dc';c.lineWidth=2.2;c.stroke(quad);c.restore();
  const Q=u=>kQuadPt([mix(K_QA[0],K_QB[0],u),mix(K_QA[1],K_QB[1],u)],fa,fp);
  // pull chain, drawn when it matters: the tapped tendon (step 1) and the pull on the shin (step 6)
  const ptBot=R(K_PT_BOT),dent=st.hammer>.6?(st.hammer-.6)*8:0,ptMid=[mix(K_PT_TOP[0],ptBot[0],.55)-dent,mix(K_PT_TOP[1],ptBot[1],.55)],TEND=A.ramp('#8c7a52','#efe3c2','#ffffff',8);
  if(T>=0&&T<.8)fade(c,1-kSmooth(.55,.8,T),()=>{const p=A.curve([K_PT_TOP,ptMid,ptBot],2);stroke(c,p,rgba(C.yellow,.35),16);A.tube(c,p,9,8,A.PAL.gold,{edge:'#40300a',cap:true});});
  if(Ct>.1)fade(c,Math.min(1,Ct*1.5),()=>{
    A.tube(c,A.curve(K_QT,2),10,8,TEND,{edge:'#4a3c20',cap:true});A.tube(c,A.even([K_PT_TOP,ptBot],2),9,8,TEND,{edge:'#4a3c20',cap:true});
    A.cell(c,A.blob(...K_PAT,7.5,13,rng(2),{n:10,j:.03}),{light:'#fff6dc',mid:'#e6cf9f',dark:'#94764a',edge:'#4d381f',rim:'#fbeed0',wall:1.4});
    for(const [col,w] of [[C.ink,8],[C.pink,4.5]]){arrow(c,...K_QT[2],K_QT[0][0]-4,K_QT[0][1]-2,col,w);arrow(c,...ptBot,K_PT_TOP[0],K_PT_TOP[1]+8,col,w);}
    for(const [col,w] of [[C.ink,8],[C.white,4]]){arrow(c,...Q(.95),...Q(.7),col,w);arrow(c,...Q(.05),...Q(.3),col,w);}
    c.setLineDash([9,7]);c.strokeStyle=C.white;c.lineWidth=3;c.beginPath();c.arc(...PIVOT,300,1.2,.66,true);c.stroke();c.setLineDash([]);
    const e=[PIVOT[0]+300*Math.cos(.66),PIVOT[1]+300*Math.sin(.66)];arrow(c,e[0]-9,e[1]+12,e[0]+3,e[1]-5,C.white,4);});
  // the two separate routes along the thigh, between the muscle and the cord in the lower back
  const sOn=st.sens>=-.1&&st.sens<1.1,mOn=st.mot>=-.1&&st.mot<1.15||Ct>0,mEnd=MOT_LEG[MOT_LEG.length-1];
  fibre(c,SENS_LEG,'rSens',sOn,5,{key:'legS'});fibre(c,MOT_LEG,'rMot',mOn,5,{key:'legM'});endings(c,mEnd,qd,mOn,14);
  chevron(c,SENS_LEG,.42,sOn?C.cyan:'#8fd9e4',6);chevron(c,MOT_LEG,.42,mOn?C.pink:'#eab0cf',6);
  // the receptor: a muscle spindle inside the quadriceps belly (magnified on the right)
  c.save();c.translate(...K_SPINDLE);c.rotate(qd);if(st.fire>0)glow(c,0,0,34,C.yellow,.8*st.fire);c.scale(.17*(1+.25*S),.3);A.still(c,'spindle',[-124,-34,248,72],spindleStill);c.restore();
  c.save();c.translate(...K_SPINDLE);c.rotate(qd);for(let i=-2;i<=2;i++){const x=i*3.2*(1+.35*S);stroke(c,[[x-.8,-4.6],[x+1.6,0],[x+.4,4.6]],C.ink,3.4);stroke(c,[[x-.8,-4.6],[x+1.6,0],[x+.4,4.6]],C.yellow,1.9);}c.restore();
  pulse(c,SENS_LEG,st.sens,6);pulse(c,MOT_LEG,st.mot,6,C.pink);
  const rb=[K_RING[0]-32,K_RING[1]-25,56,46];A.link(c,rb,[KB.x,KB.y,KB.w,KB.h],.65);A.dashed(c,rb,C.yellow,2.5);
  // reflex hammer taps the patellar tendon below the kneecap
  const tap=R(K_TAP),hk=st.hammer,tip=[mix(tap[0]+78,tap[0]+2,hk),mix(tap[1]-6,tap[1],hk)],tilt=mix(-.9,-.35,hk);
  if(T<0)glow(c,...tap,28,C.yellow,.5+.2*Math.sin(t*4));
  if(T>=.1&&T<.4)glow(c,...tap,44,C.white,.8*(1-(T-.1)/.3));
  c.save();c.translate(...tip);c.rotate(tilt);c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=10;c.shadowOffsetY=6;A.pic(c,BR+'reflex_hammer.png',[0,-29,66,195]);c.restore();
  D.hit(tip[0]-20,tip[1]-80,110,120,'tap',true);
  if(T<0){for(const [col,w] of [[C.ink,5],[C.yellow,2.5]])stroke(c,[[392,440],[tap[0]+4,tap[1]+6]],col,w);A.sphere(c,tap[0]+4,tap[1]+6,5,C.yellow);kLines(c,P('輕敲：\n膝蓋下方的肌腱','Tap: the tendon\nbelow the kneecap'),382,466,22,C.white,30);}
  // ── right panel: the reflex arc, magnified ──
  panel(c,592,12,352,580);
  kMuscleZoom(c,st,t);kCord(c,st,t);
  // fibres between the two pictures
  if(st.sens>=0&&st.sens<=1)pulse(c,SENS_ALL,st.sens,8);
  if(st.mot>=0&&st.mot<=1)pulse(c,MOT_ALL,st.mot,8,C.pink);
  chevron(c,[[628,250],[628,300]],.5,C.cyan,8);chevron(c,[[910,300],[910,250]],.5,C.pink,8);
  legend(c,[[C.yellow,P('肌梭：肌肉內的受器','Receptor in muscle')],[C.cyan,P('感覺神經元：傳入','Sensory neuron: in')],[C.pink,P('運動神經元：傳出','Motor neuron: out')]],648,262,250);
  lab(c,P('肌梭（受器）','Muscle spindle (receptor)'),KB.x+35,20,{active:stepOf(1)===1,to:[K_SPX+6,K_SPY-14]});
  lab(c,P('脊髓：反射中樞','Spinal cord: reflex centre'),KCX,551,{active:true,center:true});
  lab(c,P('細胞核','Nucleus'),940,504,{right:true,color:NUC_HI,to:[K_SOMA[0]+2,K_SOMA[1]+3]});
  const sy=lab(c,P('突觸','Synapse'),KCX+24,346,{center:true,active:!!st.syn,color:st.syn?C.yellow:C.white,to:[K_SYN[0],K_SYN[1]-3]});
  lab(c,P('脊髓','Spinal cord'),14,78,{color:C.yellow,to:[66,122]});
  lab(c,P('股四頭肌（動器）','Quadriceps (effector)'),208,100,{active:Ct>0,color:C.pink,to:K_QUAD[2]});
  // numbered steps on the picture, and the current step written at the top
  kBadge(c,1,tap[0]+44,tap[1]-46,stepOf(0));kBadge(c,2,KB.x+17,38,stepOf(1));kBadge(c,3,628,350,stepOf(2));kBadge(c,4,sy[0]-20,364,stepOf(3));kBadge(c,5,910,350,stepOf(4));kBadge(c,6,190,118,stepOf(5));
  if(k<0)wrap(c,P('先預測：輕敲髕腱後，小腿會怎麼動？','Predict: after a gentle tap on the tendon, how will the lower leg move?'),20,40,550,24,C.white);
  else{const done=k===6,g=c.createRadialGradient(30,28,2,36,36,21);g.addColorStop(0,'#ffffff');g.addColorStop(.5,done?C.green:C.yellow);g.addColorStop(1,done?'#1f9d53':'#d9b51f');EL(c,36,36,21,21,C.white);EL(c,36,36,19,19,g);
    if(done)stroke(c,[[26,37],[33,45],[47,28]],C.deep,4.5);else text(c,String(k+1),36,45,24,C.deep,'center');
    wrap(c,done?P('被拉長的股四頭肌，就是收縮、踢腿的那一塊','The stretched quadriceps is the very muscle that contracts and kicks'):K_TEXT[k],66,done||D.tr(K_TEXT[k]).length>44?36:45,518,24,done?C.green:C.yellow);}
  kLines(c,P('動畫已放慢\n非真實比例','Slowed model,\nnot to scale'),50,512,22,C.muted,30);
}
const SENS_LEG=kOffset(K_ROUTE,5),MOT_LEG=[...kOffset(K_ROUTE,-5).reverse(),KM(548,168)];
const SENS_ALL=[[K_SPX,K_SPY+12],...K_SENS_PANEL],MOT_ALL=[...K_MOT_PANEL.slice(0,-1),[910,116],[866,109]];

// ── Tab 5: pupil light reflex ──────────────────────────────────────────────
function bulb(c,x,y,on,t){
  if(on){glow(c,x,y-4,84,C.yellow,.6+.08*Math.sin(t*3));glow(c,x,y-4,40,'#fff6c8',.9);}
  A.still(c,'bulb'+on,[x-34,y-36,68,82],k=>{const p=new Path2D();p.arc(x,y-6,21,Math.PI*.78,Math.PI*.22);p.bezierCurveTo(x+13,y+14,x+9,y+18,x+9,y+23);p.lineTo(x-9,y+23);p.bezierCurveTo(x-9,y+18,x-13,y+14,x-14.8,y+8.9);
    const g=k.createRadialGradient(x-6,y-13,2,x,y-6,24);(on?[[0,'#ffffff'],[.5,'#fff0a0'],[1,'#f6bf2c']]:[[0,'rgba(226,240,236,.75)'],[.6,'rgba(120,150,144,.45)'],[1,'rgba(150,180,172,.6)']]).forEach(q=>g.addColorStop(...q));k.fillStyle=g;k.fill(p);k.strokeStyle=on?'#fff6d0':'#a9beb8';k.lineWidth=1.6;k.stroke(p);
    stroke(k,[[x-4,y+22],[x-5,y+2],[x-7,y-5],[x-3.5,y-9],[x,y-4],[x+3.5,y-9],[x+7,y-5],[x+5,y+2],[x+4,y+22]],on?'#d9781a':'#5d7068',1.5);
    k.fillStyle=wash(k,[[0,'#5c6664'],[.35,'#f3f6f5'],[.7,'#9ba6a3'],[1,'#454e4c']],x-10,0,x+10,0);k.beginPath();k.roundRect(x-9.5,y+22,19,14,3);k.fill();for(let i=0;i<3;i++)stroke(k,[[x-9.5,y+26+i*4],[x+9.5,y+24.5+i*4]],'rgba(20,28,26,.55)',1.1);EL(k,x,y+37,5,3,'#2b3331');
    k.save();k.globalAlpha=.8;k.strokeStyle='#ffffff';k.lineWidth=2.4;k.beginPath();k.arc(x,y-6,15.5,Math.PI*1.08,Math.PI*1.4);k.stroke();k.restore();});
}
// Small eyeball cut lengthwise, looking left; a = half-height of the pupil opening.
function eyeball(c,x,y,r,a){
  A.still(c,'ball',[x-r*1.5,y-r*1.4,r*3.1,r*2.8],k=>{
    EL(k,x+r*.1,y,r*1.32,r*1.28,'rgba(58,26,20,.55)');
    A.tube(k,A.curve([[x+r*.8,y+2],[x+r*1.25,y+3],[x+r*1.5,y+2]]),r*.44,r*.4,A.PAL.nerve,{edge:'#40300a'});
    const cor=new Path2D();cor.ellipse(x-r*.72,y,r*.52,r*.6,0,Math.PI*.5,Math.PI*1.5);k.fillStyle='rgba(196,232,240,.9)';k.fill(cor);k.strokeStyle='#eafcff';k.lineWidth=2.2;k.stroke(cor);
    EL(k,x,y,r,r,'#4a3b30');EL(k,x,y,r-1.2,r-1.2,'#f7f1e6');EL(k,x,y,r*.88,r*.88,'#8c2f28');EL(k,x,y,r*.83,r*.83,'#f0a45c');const g=k.createRadialGradient(x-r*.3,y-r*.3,1,x,y,r*.8);g.addColorStop(0,'#f0fbfb');g.addColorStop(1,'#86bcc4');EL(k,x,y,r*.77,r*.77,g);
    const l=k.createLinearGradient(x-r*.7,0,x-r*.25,0);l.addColorStop(0,'#fffdf0');l.addColorStop(1,'#d8cf9c');EL(k,x-r*.45,y,r*.2,r*.42,'#7d744c');EL(k,x-r*.45,y,r*.18,r*.4,l);});
  for(const s of [-1,1]){const p=[[x-r*.72,y+s*r*.68],[x-r*.74,y+s*a]];stroke(c,p,'#2c1408',6.5);stroke(c,p,'#a4642c',4.2);}
}
const PH=[536,84,388,292],PHC=[70,0,660,496.7];
const BRAINSTEM=[[512,122],[530,112],[556,114],[580,140],[590,190],[594,240],[592,290],[590,330],[562,330],[558,290],[548,248],[528,228],[513,190],[514,150]];
function drawPupil(c,s,t){
  const p=clamp((t-s.start)/1.2),r=s.fromRadius+((s.bright?37:80)-s.fromRadius)*p,pr=r*140/170,open=(r-37)/43;
  panel(c,20,20,480,560);
  A.win(c,[20,20,480,560],()=>{A.still(c,'eyeBg'+s.bright,[20,20,480,560],k=>{const g=k.createRadialGradient(62,64,10,220,300,470);(s.bright?[[0,'#8a7a34'],[.35,'#3f5a3a'],[1,'#1b3a31']]:[[0,'#142a24'],[.5,'#0d1f1a'],[1,'#081511']]).forEach(q=>g.addColorStop(...q));k.fillStyle=g;k.fillRect(20,20,480,560);});
    if(s.bright){c.save();c.globalCompositeOperation='lighter';for(let i=0;i<3;i++){const a=[[62,62],[150+i*66,238-i*20],[196+i*66,226-i*20]],g=c.createLinearGradient(62,62,200+i*60,240);g.addColorStop(0,`rgba(255,226,110,${.42+.08*Math.sin(t*2.4+i)})`);g.addColorStop(1,'rgba(255,226,110,0)');c.fillStyle=g;c.beginPath();a.forEach((q,n)=>n?c.lineTo(...q):c.moveTo(...q));c.fill();}c.restore();}},{color:C.edge,r:16});
  // eye: bright-light picture as base; the pupil disc grows over it, and the dim-light picture fades in when fully dilated
  const ES=.5,box=[260-508*ES,320-380*ES,1000*ES,746*ES],pImg=52+(r-37)/(80-37)*(114-52),prC=pImg*ES;
  c.save();c.beginPath();c.roundRect(21,21,478,558,15);c.clip();
  if(A.ready(BR+'eye_bright.png')){A.pic(c,BR+'eye_bright.png',box);
    const g=c.createRadialGradient(260,320,prC*.86,260,320,prC+2);g.addColorStop(0,'rgba(16,10,8,1)');g.addColorStop(1,'rgba(16,10,8,0)');EL(c,260,320,prC+2,prC+2,g);
    fade(c,(pImg-98)/16,()=>A.pic(c,BR+'eye_dim.png',box));
    const h=c.createRadialGradient(235,295,1,237,297,10);h.addColorStop(0,'rgba(255,255,255,.95)');h.addColorStop(1,'rgba(255,255,255,0)');EL(c,237,297,10,10,h);}else A.img(BR+'eye_dim.png');
  c.restore();
  bulb(c,64,68,s.bright,t);text(c,s.bright?P('較亮','Brighter'):P('較暗','Dimmer'),106,76,24,s.bright?C.yellow:C.muted);
  lab(c,P('虹膜','Iris'),470,42,{size:24,right:true,active:true,color:'#f3b774',to:[322,242]});
  lab(c,P('中央開口＝瞳孔','Central opening = pupil'),260,524,{size:24,center:true,active:true,to:[260,320+prC-3]});
  // the reflex pathway through the brainstem, on the head picture
  panel(c,520,20,420,560);text(c,P('反射路徑：經過腦幹','Reflex path: via the brainstem'),540,62,24,C.yellow);
  const F=A.frame([900,1031],PH,{crop:PHC,fit:'cover'}),stem=A.closed(BRAINSTEM.map(q=>F.pt(...q))),E=F.pt(262,160),R=30,Q=(x,y)=>F.pt(x,y),T=(t*.6)%1,a=mix(4.5,13,open);
  const sens=[[E[0]+R*1.3,E[1]+1],Q(390,158),Q(470,150),Q(540,146)],motor=[Q(545,176),Q(470,196),Q(380,206),[E[0]+R*.7,E[1]+R*1.28],[E[0]-R*.35,E[1]+R*1.18],[E[0]-R*.72,E[1]+R*.74]];
  A.win(c,PH,()=>{A.still(c,'pupHead',PH,k=>{A.tissue(k,PH,['#2a564c','#1c4038','#132c26'],4);A.pic(k,HEAD,PH,{crop:PHC,fit:'cover'});const m=new Path2D();m.rect(...PH);m.addPath(stem);k.fillStyle='rgba(12,30,25,.6)';k.fill(m,'evenodd');},[HEAD]);
    c.save();c.lineJoin='round';for(const [w,al] of [[13,.13],[7,.2],[2.6,.95]]){c.strokeStyle=rgba(C.yellow,al*(w>3?.8+.3*Math.sin(t*4):1));c.lineWidth=w;c.stroke(stem);}c.restore();
    if(s.bright){const g=c.createLinearGradient(536,0,E[0]-R*.6,0);g.addColorStop(0,'rgba(255,226,110,.75)');g.addColorStop(1,'rgba(255,226,110,.2)');c.fillStyle=g;c.beginPath();c.moveTo(536,E[1]-34);c.lineTo(E[0]-R,E[1]-a);c.lineTo(E[0]-R,E[1]+a);c.lineTo(536,E[1]+34);c.fill();for(const dy of [-20,0,20]){const x=536+mod(t*30+dy,18);arrow(c,x,E[1]+dy,x+26,E[1]+dy*.72,C.yellow,3);}}
    eyeball(c,...E,R,a);
    fibre(c,sens,'rSens',T<.5,6.5,{key:'pS'});fibre(c,motor,'rMot',T>=.5,6.5,{key:'pM'});endings(c,motor[motor.length-1],-1.9,T>=.5,8);
    synapse(c,...sens[3],'rSens',T<.5,5);nerveCell(c,...motor[0],8.5,'rMot',T>=.5,[-1.4,-.3,.7],8);});
  if(T<.5)pulse(c,sens,T*2,7);else pulse(c,motor,(T-.5)*2,7,C.pink);
  text(c,P('光','Light'),546,E[1]-44,22,s.bright?C.yellow:C.muted);
  lab(c,P('眼','Eye'),E[0]+16,92,{center:true,color:C.white,to:[E[0]+4,E[1]-R+3]});
  lab(c,P('腦幹：反射中樞','Brainstem: reflex centre'),916,332,{right:true,active:true,to:F.pt(572,262)});
  const yy=legend(c,[[C.cyan,P('光的訊息傳到腦幹','Light signal to the brainstem')],[C.pink,P('控制虹膜肌肉','Command to the iris muscles')]],545,416,375);
  c.beginPath();c.roundRect(536,yy-14,388,86,14);c.fillStyle='rgba(11,26,21,.6)';c.fill();c.strokeStyle=rgba(C.yellow,.5);c.lineWidth=2;c.stroke();
  const rows=A.splitLines(c,D.tr(s.bright?P('較亮：瞳孔縮小，進入的光變少','Brighter: the pupil shrinks and lets in less light'):P('較暗：瞳孔放大，進入的光變多','Dimmer: the pupil widens and lets in more light')),364,23);rows.forEach((q,i)=>text(c,q,730,yy+38+(i-(rows.length-1)/2)*31,23,C.yellow,'center'));
}

const tabs=[
 {id:'brain',title:P('指揮不是一人包辦','Different control centres'),sub:P('大腦、小腦與腦幹','Cerebrum, cerebellum, brainstem'),hook:P('騎腳踏車保持平衡、記住路線、持續呼吸，都是大腦同一個地方做的嗎？','Do balance, remembering a route and breathing use the same part of the brain?'),body:P('點選構造或圖上的標籤：左邊看它在腦的哪個位置，右邊看它負責什麼。','Tap a part or its label: the left shows where it sits in the brain, the right shows what it does.'),closure:P('大腦處理許多意識活動；小腦協調與平衡；腦幹參與維持生命的功能。','The cerebrum supports many conscious activities; the cerebellum coordinates and balances; the brainstem supports vital functions.'),sources:[],init:()=>({running:true,part:0}),controls:s=>[choice(P('選擇構造','Select a part'),'part',parts.map((p,i)=>[i,p.name]))],explain:s=>({title:parts[s.part].name,text:parts[s.part].text}),draw:drawBrainTab},
 {id:'system',title:P('脊髓不是脊椎','Spinal cord is not bone'),sub:P('中樞與周圍神經','Central and peripheral systems'),hook:P('背後一節一節的骨頭，和裡面傳訊息的構造，是同一種東西嗎？','Are the segmented bones in your back the same structure as the signal-carrying cord inside?'),body:P('神經系統依構造與功能分為中樞神經系統、周圍神經系統。切換觀察，分清保護構造和傳訊構造。','Distinguish the central and peripheral nervous systems, then compare protective bones with signal-carrying tissue.'),closure:P('中樞是腦與脊髓；周圍是腦神經與脊神經。脊椎是骨骼，保護脊髓。','The CNS is the brain and spinal cord; the PNS includes cranial and spinal nerves. Vertebrae are bones that protect the spinal cord.'),reading:P('周圍神經連接中樞與受器、動器。脊髓既能傳遞訊息，也能整合一些反射；腦神經不等於中樞神經。課本把神經分成腦神經與脊神經，是依它們從哪裡發出，不是說神經本身就是腦或脊髓。','Peripheral nerves connect the CNS with receptors and effectors. The spinal cord relays signals and integrates some reflexes. Cranial nerves are not the CNS: the names cranial and spinal nerves refer to where the nerves emerge, not to being the brain or cord themselves.'),sources:[],init:()=>({running:true,view:'central'}),controls:s=>[choice(P('觀察','View'),'view',[['central',P('腦與脊髓','Brain and cord')],['peripheral',P('周圍神經','Peripheral nerves')],['bone',P('脊椎保護','Vertebral protection')]])],explain:s=>({title:s.view==='bone'?P('骨骼在外，神經組織在內','Bone outside, nervous tissue inside'):s.view==='central'?P('中樞神經系統','Central nervous system'):P('周圍神經系統','Peripheral nervous system'),text:s.view==='bone'?P('脊椎骨圍成保護通道，脊髓在其中；兩者的組成與功能不同。','Vertebrae form a protective canal around the spinal cord. Their tissues and functions differ.'):s.view==='central'?P('腦與脊髓負責整合訊息；脊髓也把許多身體訊息傳向腦、傳回身體。','The brain and spinal cord integrate signals. The spinal cord also relays many signals between brain and body.'):P('腦神經、脊神經把受器的訊息帶往中樞，並把控制訊息帶向肌肉或腺體。','Cranial and spinal nerves carry receptor signals toward the CNS and control signals toward muscles or glands.')}),draw:drawSystem},
 {id:'withdraw',title:P('先縮手，再覺得痛','Withdraw, then feel pain'),sub:P('反射與意識活動','Reflex and conscious actions'),hook:P('碰到燙物時，還沒想好「要縮手」，手就縮回來了。大腦沒收到訊息嗎？','A hand withdraws from heat before you decide to move. Does that mean the brain receives no signal?'),body:P('只觀察模型，不要故意碰燙物。比較快速縮手的脊髓反射，以及之後傳向大腦的感覺與處理。','Observe the model only; never deliberately touch hot objects. Compare spinal withdrawal with later awareness and conscious action.'),closure:P('反射不必先由大腦作意識決定；訊息仍可傳向大腦，形成感覺與後續反應。','A reflex does not require a conscious cerebral decision first. Signals can still reach the brain for awareness and later responses.'),reading:P('縮手反射的途徑：皮膚受器、感覺神經元、脊髓、運動神經元、肌肉。在脊髓內，訊息通常先經過中間神經元整合，再交給運動神經元（膝跳反射則是兩者直接相連）。訊息也可從脊髓上傳到大腦，使人感覺疼痛，並決定後續處理。不是所有反射都由脊髓負責；例如瞳孔對光反射涉及腦幹。動畫用較慢速度分解，不能用播放時間比較真實神經傳導速度。','Withdrawal involves skin receptors, sensory neurons, the spinal cord, motor neurons and muscles. Inside the cord the signal usually passes through an interneuron, which integrates it before it reaches the motor neuron (in the knee jerk the two connect directly). Signals also ascend to the cerebrum for pain perception and later decisions. Not every reflex is spinal: the pupil light reflex involves the brainstem. Slowed teaching animations do not measure real conduction speeds.'),sources:[],init:()=>({running:true,step:-1,mode:'reflex'}),controls:s=>[choice(P('途徑','Pathway'),'mode',[['reflex',P('縮手反射','Withdrawal reflex')],['aware',P('意識與後續處理','Awareness and action')]]),stepControls(s.mode==='reflex'?reflex:aware)],explain:s=>({title:s.mode==='reflex'?P('脊髓先整合，手先縮回','Spinal integration: hand withdraws first'):P('訊息仍會上傳大腦','Signals also ascend to the cerebrum'),text:s.mode==='reflex'?P('依序追蹤受器、感覺神經元、脊髓、運動神經元、動器；不把大腦排在縮手反射的必經順序內。','Trace receptor, sensory neuron, spinal cord, motor neuron and effector. A conscious cerebral decision is not a required step before withdrawal.'):P('脊髓把訊息上傳大腦；感覺疼痛並決定處理後，控制訊息可經脊髓與運動神經元到肌肉。','The spinal cord sends signals to the cerebrum. After pain perception and a decision, commands can travel via the cord and motor neurons to muscles.')}),draw:drawWithdraw},
 {id:'knee',title:P('敲一下，腿自己動','A tap makes the leg move'),sub:P('膝跳反射','Knee-jerk reflex'),hook:P('坐好、讓小腿懸空，輕敲膝蓋下方，為什麼小腿會抬起？','With the lower leg hanging freely, why can a gentle tap below the knee make it kick?'),body:P('老師示範輕敲髕腱：股四頭肌被拉長，肌肉裡的肌梭（受器）產生訊息，經脊髓直接傳回同一塊肌肉，使它收縮、小腿踢出。可用「逐步看」一步一步觀察。','A teacher gently taps the patellar tendon. The quadriceps is stretched, muscle spindles (receptors) inside it send a signal, and the spinal cord sends it straight back to the same muscle, which contracts and kicks the lower leg. Use "Step through" to watch one step at a time.'),closure:P('膝跳反射由脊髓整合：受器（肌梭）在被拉長的股四頭肌內，不是髕腱本身；訊息傳回同一塊肌肉，使它收縮。','The knee jerk is integrated in the spinal cord. Its receptors (muscle spindles) are inside the stretched quadriceps, not in the tendon itself, and the signal returns to that same muscle, which contracts.'),reading:P('膝跳反射的路徑：輕敲髕腱，股四頭肌瞬間被拉長 → 肌梭（肌肉裡的受器）產生訊息 → 感覺神經元把訊息傳入腰部的脊髓 → 在脊髓內直接與運動神經元相接，只經過一個突觸，中間沒有中間神經元 → 運動神經元把訊息傳回同一塊股四頭肌 → 肌肉收縮，經肌腱拉動小腿向前。同時，脊髓裡另有抑制性的中間神經元讓大腿後側的肌肉放鬆，小腿才踢得出去（圖中沒有畫出）。動畫已放慢，大小也不是真實比例。','The knee-jerk pathway: a tap on the patellar tendon briefly stretches the quadriceps → muscle spindles (receptors inside the muscle) send a signal → a sensory neuron carries it into the spinal cord in the lower back → there it connects directly to a motor neuron across a single synapse, with no interneuron in between → the motor neuron carries the signal back to the same quadriceps → the muscle contracts and, through the tendon, pulls the lower leg forward. At the same time, separate inhibitory interneurons in the cord relax the muscles at the back of the thigh so the leg can kick (not drawn). The animation is slowed and sizes are not to scale.'),sources:[],init:()=>({running:true,tapped:false,start:0,step:-1}),controls:s=>[{label:P('示範','Demonstration'),items:[{label:P('輕敲一次','Tap gently once'),key:'tap',value:true}]},choice(P('逐步看','Step through'),'step',K_SHORT.map((p,i)=>[i,p]))],act(s,k,v){if(k==='tap'){s.tapped=true;s.step=-1;s.start=s.elapsed;}else if(k==='step'){s.tapped=true;s.step=v;s.start=s.elapsed;}},explain:s=>{const k=kTime(s,s.elapsed||0).k;return{title:k<0?P('小腿懸空，先預測','Lower leg free: predict first'):k===6?P('股四頭肌收縮，小腿向前','The quadriceps contracts: the lower leg moves forward'):P('訊息走一圈，回到同一塊肌肉','The signal loops back to the same muscle'),text:P('這是放慢的機制示意，不是反射速度測量；大小也不是真實比例。實作由老師指導，輕敲即可，不能用力敲骨頭或當作診斷。','This is a slowed mechanism model, not a reflex-speed measurement, and sizes are not to scale. A teacher supervises gentle tapping; do not hit bones forcefully or use it diagnostically.')};},draw:drawKnee},
 {id:'pupil',title:P('光強了，入口縮小','Bright light, smaller opening'),sub:P('瞳孔對光反射','Pupil light reflex'),hook:P('眼睛的黑色開口大小會變，是你刻意思考後才動的嗎？','Do you consciously decide to change the size of the dark opening in your eye?'),body:P('切換環境光，觀察放慢的瞳孔變化模型，並追蹤訊息經過腦幹的反射路徑；瞳孔是虹膜中央的開口。','Switch the light, watch a slowed model of the pupil, and trace the reflex path through the brainstem. The pupil is an opening in the iris.'),closure:P('瞳孔對光反射涉及腦幹，並非所有反射都由脊髓負責。','The pupil light reflex involves the brainstem; not every reflex is integrated in the spinal cord.'),sources:[],init:()=>({running:true,bright:false,fromRadius:80,start:0}),act(s,k,v){const p=Math.min(Math.max((s.elapsed-s.start)/1.2,0),1),target=s.bright?37:80;s.fromRadius=s.fromRadius+(target-s.fromRadius)*p;s.bright=v;s.start=s.elapsed;},controls:s=>[choice(P('環境光','Light'),'bright',[[false,P('較暗','Dimmer')],[true,P('較亮','Brighter')]])],explain:s=>({title:s.bright?P('較亮：瞳孔縮小','Brighter: pupil constricts'):P('較暗：瞳孔較大','Dimmer: pupil enlarges'),text:P('改變瞳孔大小的是虹膜的肌肉；中央開口不是一塊黑色組織。請不要用強光直照眼睛做實驗。','Iris muscles change the opening\'s size; the pupil is not a piece of black tissue. Do not shine intense light into eyes as an experiment.')}),draw:drawPupil}
];
B.register({id:'brain',title:P('腦與反射：訊息怎麼走？','Brain and reflexes: where do signals go?'),subtitle:P('大腦、小腦、腦幹怎麼分工，反射為什麼比「想」還快','How the brain shares the work, and why reflexes beat thinking'),cover:'assets/covers/biology_brain_1018_v1.jpg',tabs});
})();
