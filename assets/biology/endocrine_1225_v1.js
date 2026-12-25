/* 內分泌 · 五個分頁動畫重畫，2026-12-25。
 * 分頁、控制項、說明文字、步驟時間沿用 endocrine_1018_v1.js（舊檔保留）；只重畫畫面。
 * 主角圖片取自生物圖庫（*_ai_*，老師用 Gemini 生成）；血管、紅血球、細胞、接受器、神經末梢與背景由程式手繪。
 * 圖中藍色靜脈在顯示時改暗紅、去背鋸齒邊在顯示時修柔（A.derive），原檔不動。
 * 載入順序：coordination_art_1225_v1.js（共用工具，用法見檔頭）→ 本檔。大小、數量、時間都是教學示意。
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,A=window.CoordArt,P=(zh,en)=>[zh,en];
const C=A.C,TAU=Math.PI*2,{clamp,mix,mod,smooth,rgba,tint,rng,fade,text,wrap,measure,glow,arrow,panel}=A;
const choice=(label,key,items)=>({label,items:items.map(([value,text])=>({key,value,label:text}))});
const E_DIR='assets/biology/endocrine_ai_1018/',BR_DIR='assets/biology/brain_reflex_ai_1018/',AN_DIR='assets/biology/animals_ai_1023/',GL_DIR='assets/biology/glucose_1224_v1/';
const BODY=E_DIR+'endocrine_body.png',ISLET_PIC=E_DIR+'islet.png',LIVER_PIC=GL_DIR+'liver_pancreas.png';

// ── pictures prepared for display (the files themselves are not changed) ───
const TESTES=A.derive('en-testes',E_DIR+'testes.png',A.redVeins),OVARIES=A.derive('en-ovaries',E_DIR+'ovaries.png',A.redVeins);
const inside=(pts,x,y)=>{let k=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const [a,b]=pts[i],[d,e]=pts[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)k=!k;}return k;};
// Full body: the white paper left between the legs and the floor shadow at the feet become transparent.
const FULL=A.derive('en-body',E_DIR+'endocrine_body_full.png',(d,w,h)=>{
  const seen=new Uint8Array(w*h),q=[900*w+265];seen[q[0]]=1;
  while(q.length){const i=q.pop();d[i*4+3]=0;for(const n of [i+1,i-1,i+w,i-w]){const y=n/w|0;if(y<641||y>=h||seen[n])continue;if(Math.min(d[n*4],d[n*4+1],d[n*4+2])>=244){seen[n]=1;q.push(n);}}}
  for(const [x,y] of [[199,1185],[329,1185],[177,1185],[186,1186],[359,1177]])for(let j=-5;j<=5;j++)for(let i=-5;i<=5;i++){const n=((y+j)*w+x+i)*4;if(d[n+3]<200){d[n]=226;d[n+1]=231;d[n+2]=235;d[n+3]=255;}}
  const drop=[[[231,1144],[232,1162],[224,1170],[222,1182],[217,1192],[217,1204],[318,1204],[313,1187],[307,1173],[299,1162],[297,1144]],[[140,1144],[176,1142],[170,1156],[158,1168],[140,1168]],[[350,1144],[400,1144],[400,1204],[374,1192],[372,1170],[362,1160]]];
  for(let y=1140;y<h;y++)for(let x=0;x<w;x++)if(drop.some(p=>inside(p,x,y)))d[(y*w+x)*4+3]=0;
  A.softEdge(d,w,h);});
// Life-cycle pictures: soft edges, and the white paper caught between toes and legs is removed.
const life=(name,holes=[])=>A.derive('en-'+name,AN_DIR+name+'.png',(d,w,h)=>{for(const [x0,y0,x1,y1] of holes)for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){const i=(y*w+x)*4;if(Math.min(d[i],d[i+1],d[i+2])>192)d[i+3]=0;}A.softEdge(d,w,h);});

// ── small helpers ──────────────────────────────────────────────────────────
const wash=(c,stops,x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g;};
const EL=(c,x,y,rx,ry,fill,rot=0)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fill();};
const halo=(c,x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);};
// Label capsule. Long names wrap inside maxW; `active` fills it with its colour.
function lab(c,p,x,y,col=C.white,o={}){
  const rows=o.maxW?A.splitLines(c,D.tr(p),o.maxW-26,22):[D.tr(p)],lh=26,h=10+rows.length*lh,w=Math.max(...rows.map(r=>measure(c,r,22)))+26;
  if(o.right)x-=w;if(o.center)x-=w/2;x=Math.max(8,Math.min(952-w,x));if(o.up)y-=h;
  if(o.to){const sx=Math.max(x+18,Math.min(x+w-18,o.to[0])),sy=y+h/2;c.save();c.lineCap='round';for(const [k,lw] of [[C.ink,5],[col,2.5]]){c.strokeStyle=k;c.lineWidth=lw;c.beginPath();c.moveTo(sx,sy);c.lineTo(...o.to);c.stroke();}c.fillStyle=col;c.strokeStyle=C.ink;c.lineWidth=1.5;c.beginPath();c.arc(...o.to,5.5,0,TAU);c.fill();c.stroke();c.restore();}
  c.save();c.beginPath();c.roundRect(x,y,w,h,18);if(o.active){c.shadowColor=rgba(col,.6);c.shadowBlur=14;c.fillStyle=wash(c,[[0,tint(col,'#ffffff',.3)],[1,col]],0,y,0,y+h);}else c.fillStyle='rgba(11,26,21,.92)';c.fill();c.shadowBlur=0;c.strokeStyle=o.active?C.white:rgba(col,.8);c.lineWidth=2;c.stroke();c.restore();
  rows.forEach((r,i)=>text(c,r,x+w/2,y+26+i*lh,22,o.active?C.deep:col,'center'));return[x,y,w,h];
}
// Pulsing outline round a structure in a picture.
function ringOn(c,x,y,rx,ry,t,col=C.yellow){const k=1+.03*Math.sin(t*4);c.save();for(const [q,w,a] of [[C.ink,7,.7],[col,12,.16+.08*Math.sin(t*4)],[col,3,1]]){c.strokeStyle=rgba(q,a);c.lineWidth=w;c.beginPath();c.ellipse(x,y,rx*k,ry*k,0,0,TAU);c.stroke();}c.restore();}
// Names break before a bracket, never in the middle of it.
const rowsOf=(c,p,w)=>{const str=D.tr(p),i=str.search(/[（(]/);if(i>0&&measure(c,str,22)>w){const a=[str.slice(0,i).trim(),str.slice(i)];if(a.every(q=>measure(c,q,22)<=w))return a;}const o=A.splitLines(c,str,w,22);o.forEach((q,k)=>{if(/[（(]$/.test(q)&&o[k+1]){o[k+1]=q.slice(-1)+o[k+1];o[k]=q.slice(0,-1).trim();}});return o;};
const memo={},once=(k,f)=>memo[k]||(memo[k]=f());

const glands=[
 {name:P('腦垂腺','Pituitary'),at:[[352,112]],where:P('位置：腦的底部','Location: base of the brain'),file:BR_DIR+'brain_sagittal.png',spots:[[410,476,22]],
  text:P('位於腦的底部。生長激素參與生長發育；腦垂腺也分泌多種促進激素，影響其他內分泌腺。','At the base of the brain. Growth hormone contributes to growth; other pituitary hormones regulate several endocrine glands.')},
 {name:P('甲狀腺','Thyroid'),at:[[352,242]],where:P('位置：頸部，氣管前方（右圖為背面）','Location: neck, in front of the trachea (picture: back view)'),file:E_DIR+'thyroid_back.png',spots:[[300,400,120],[708,410,120]],
  text:P('在頸部、氣管附近。甲狀腺素參與調節代謝與生長發育；不是把整個頸部都叫甲狀腺。','In the neck near the trachea. Thyroid hormones help regulate metabolism, growth and development; the gland is not the whole neck.')},
 {name:P('副甲狀腺','Parathyroids'),at:[[352,242]],where:P('位置：甲狀腺背面的四小顆','Location: four small glands behind the thyroid'),file:E_DIR+'thyroid_back.png',spots:[[295,280,26],[325,525,26],[702,290,26],[672,545,26]],
  text:P('位於甲狀腺的背面，通常有四小顆。副甲狀腺素參與調節血鈣；不是甲狀腺的另一個名稱。','Usually four small glands behind the thyroid. Parathyroid hormone helps regulate blood calcium; these glands are not another name for the thyroid.')},
 {name:P('腎上腺','Adrenals'),at:[[318,470],[398,470]],where:P('位置：兩個腎臟的上方','Location: on top of the two kidneys'),file:E_DIR+'kidneys_adrenals.png',spots:[[345,185,62],[645,168,62]],
  text:P('在兩個腎臟上方。緊急狀況時，腎上腺素使心跳與呼吸加快、血糖上升，幫助身體應付變化；腎上腺不是腎臟。','Above the kidneys. During an emergency, adrenaline increases heart and breathing rates and blood glucose, helping the body respond. Adrenal glands are not kidneys.')},
 {name:P('胰島','Pancreatic islets'),at:[[368,462]],where:P('位置：散布在胰臟裡的細胞群','Location: cell groups scattered in the pancreas'),file:E_DIR+'liver_pancreas.png',spots:[[600,440,70]],islet:true,
  text:P('胰島是散布在胰臟內的細胞群。胰島素使血糖下降，升糖素使血糖上升；胰臟還有分泌消化液的外分泌部分。','Islets are groups of cells within the pancreas. Insulin lowers blood glucose; glucagon raises it. Other pancreatic cells also release digestive secretions.')},
 {name:P('卵巢','Ovaries'),at:[[318,612],[390,612]],where:P('位置：骨盆腔內，左右各一','Location: in the pelvis, one on each side'),file:E_DIR+'ovaries.png',spots:[[225,290,62],[762,290,62]],
  text:P('卵巢分泌動情素等激素，參與生殖與第二性徵的發育。發育時間與外觀有個體差異，不用拿同學互相比較。','Ovaries release hormones such as estrogens, contributing to reproduction and secondary sex characteristics. Development varies; do not compare classmates\' bodies.')},
 {name:P('睪丸','Testes'),at:[[352,706]],where:P('位置：陰囊內，左右各一','Location: in the scrotum, one on each side'),file:E_DIR+'testes.png',spots:[[330,380,90],[690,340,90]],
  text:P('睪丸分泌雄性激素，參與生殖與第二性徵的發育。人體圖上不畫生殖器官，只用圓圈標出位置；右邊是器官放大圖。','Testes produce androgens involved in reproduction and secondary sex characteristics. The body picture shows only the position; the organ is enlarged on the right.')}
];
// ── Tab 1: where the glands are ────────────────────────────────────────────
// box: the part of the body picture that is enlarged; hit: tap area on the body; ring: outlines on the organ picture (its own pixels).
const LP_AT=[440,94,292,286],VIEW=[
 {box:[322,96,64,42],hit:[322,92,64,48],pic:BR_DIR+'brain_sagittal.png',crop:[60,15,880,720],at:[446,92,340,278],small:[371,428,80,66],zoom:[318,404,190,131],spot:[411,480,24,22],tagAt:[704,540]},
 {box:[322,212,64,62],hit:[312,206,40,70],ring:[[293,350,118,282],[702,358,128,282]],tagAt:[452,100],to:[262,250],extra:[P('氣管','Trachea'),816,100,[500,150]]},
 {box:[322,212,64,62],hit:[353,206,40,70],ring:[[295,280,30,34],[325,525,30,34],[702,290,32,34],[672,545,32,34]],tagAt:[452,100],to:[295,280],dim:[P('甲狀腺','Thyroid'),800,440,[770,480]]},
 {pic:GL_DIR+'kidneys_adrenals.png',box:[294,452,120,42],hit:[288,448,44,48],hit2:[378,448,44,48],ring:[[347,186,84,78],[645,172,84,82]],tagAt:[600,100],center:true,to:[347,150],to2:[645,140],extra:[P('腎臟','Kidney'),680,440,[570,430],true]},
 {box:[322,432,102,70],hit:[334,432,42,62],pic:LIVER_PIC,crop:[150,45,692,665],at:LP_AT,small:[565,368,84,64],zoomPic:[ISLET_PIC,[208,168,548,340]],spot:null},
 {box:[296,586,112,56],hit:[290,584,50,56],hit2:[366,584,50,56],pic:OVARIES,ring:[[231,287,72,56],[771,287,72,56]],tagAt:[680,440],center:true,to:[231,300],to2:[771,300]},
 {box:[322,680,62,54],hit:[318,676,70,60],pic:TESTES,ring:[[352,450,96,128],[668,430,92,140]],tagAt:[680,450],center:true,to:[352,500],to2:[668,500]}
];
const BODY_CROP=[84,30,541,770],BODY_AT=[18,20,388,560];
const WIN1=[424,80,520,424];
function drawGlands(c,s,t){
  const q=glands[s.gland],v=VIEW[s.gland],F=A.frame([708,912],BODY_AT,{crop:BODY_CROP});
  A.still(c,'t1body',[14,14,396,572],k=>{panel(k,16,16,392,568);k.save();k.beginPath();k.roundRect(17,17,390,566,15);k.clip();halo(k,212,250,300,'#78b4a0',.22);A.pic(k,BODY,BODY_AT,{crop:BODY_CROP});k.restore();},[BODY]);
  A.still(c,'t1win',WIN1,k=>A.win(k,WIN1,()=>{A.tissue(k,WIN1,['#2b574d','#1f453b','#142f28'],7);halo(k,684,290,300,'#8fd0b8',.2);},{color:null}));
  const small=F.rect(v.box);A.link(c,small,[WIN1[0],WIN1[1],1,WIN1[3]],.55);
  A.win(c,WIN1,()=>{});
  glands.forEach((g,i)=>{for(const p of VIEW[i].hit2?[VIEW[i].hit,VIEW[i].hit2]:[VIEW[i].hit])D.hit(...F.rect(p),'gland',i);if(i!==s.gland&&!(i===1&&s.gland===2)&&i!==2)for(const p of g.at)A.sphere(c,...F.pt(...p),6,C.orange);});
  for(const p of q.at){const [x,y]=F.pt(...p);glow(c,x,y,26,C.orange,.5+.2*Math.sin(t*4));}
  A.dashed(c,small);
  text(c,q.name,428,60,32,C.yellow);
  if(v.small){ // tiny gland: whole organ first, then an enlargement of the marked part
    const M=A.pic(c,v.pic,v.at,{crop:v.crop}),a=M.rect(v.small),Z=[640,312,292,180];
    A.link(c,a,Z,.8);A.dashed(c,a);
    A.win(c,Z,()=>{const [zp,zc]=v.zoomPic||[v.pic,v.zoom];A.pic(c,zp,Z,{crop:zc,fit:'cover'});
      if(v.spot){const [x,y,rx,ry]=v.spot,G=A.frame([1000,746],Z,{crop:zc,fit:'cover'}),e=G.pt(x,y);ringOn(c,...e,rx*G.k,ry*G.k,t);}
      else{const G=A.frame([991,739],Z,{crop:zc,fit:'cover'}),e=G.pt(482,338);ringOn(c,...e,163*G.k,160*G.k,t);}});
    if(v.spot)lab(c,q.name,926,482,C.yellow,{right:true,up:true,to:A.frame([1000,746],Z,{crop:v.zoom,fit:'cover'}).pt(416,484)});
    else{lab(c,P('胰臟','Pancreas'),800,112,C.white,{to:M.pt(770,372)});lab(c,P('胰島（淺色細胞群）','Islet (pale cell group)'),922,266,C.yellow,{right:true,to:A.frame([991,739],Z,{crop:v.zoomPic[1],fit:'cover'}).pt(482,262)});}
  }else{
    const M=A.pic(c,v.pic||q.file,[440,92,488,400],{});
    for(const [x,y,rx,ry] of v.ring)ringOn(c,...M.pt(x,y),rx*M.k,ry*M.k,t);
    for(const e of [v.extra,v.dim])if(e)lab(c,e[0],e[1],e[2],C.muted,{to:M.pt(...e[3]),center:e[4]});
    if(v.to2){const b=D.tr(q.name),w=measure(c,b,22)+26;for(const p of [v.to,v.to2]){const e=M.pt(...p),x=v.tagAt[0]+(p===v.to?-w*.3:w*.3);c.save();c.lineCap='round';for(const [k,lw] of [[C.ink,5],[C.yellow,2.5]]){c.strokeStyle=k;c.lineWidth=lw;c.beginPath();c.moveTo(x,v.tagAt[1]+18);c.lineTo(...e);c.stroke();}c.restore();A.sphere(c,...e,6,C.yellow);}}
    lab(c,q.name,...v.tagAt,C.yellow,{center:v.center,to:v.to2?null:M.pt(...v.to)});
  }
  rowsOf(c,q.where,468).forEach((w,i)=>text(c,w.trim(),430,540+i*33,24,C.cyan));
}

// ── cells and receptors shared by tabs 2, 3 and 5 ──────────────────────────
const SKIN={
 gland:{light:'#ffe6c4',mid:'#e8a663',dark:'#8c4c1e',edge:'#4f260c',rim:'#ffdcae'},
 target:{light:'#dcf7d8',mid:'#7fc79a',dark:'#2c6a4c',edge:'#123726',rim:'#c9f5d6'},
 other:{light:'#e9ddd6',mid:'#b29a92',dark:'#63504d',edge:'#2f2423',rim:'#e6d5cd'},
 liver:{light:'#f0b59a',mid:'#b8614b',dark:'#642824',edge:'#3a1412',rim:'#ffcbb2'},
 back:{light:'#8d4a45',mid:'#6b3231',dark:'#401a1d',edge:'#260d10',rim:'#8f5650'}
};
// Receptor in the cell membrane. star: the pocket has the shape of the hormone; otherwise a round pocket.
function receptor(k,x,y,rot,isStar,s=1){k.save();k.translate(x,y);k.rotate(rot);k.scale(s,s);k.save();k.shadowColor='rgba(0,0,0,.5)';k.shadowBlur=6;const p=new Path2D('M-17,-13 C-20,-2 -14,6 -8,10 L-7,24 Q0,29 7,24 L8,10 C14,6 20,-2 17,-13 Q13,-18 9,-13 L-9,-13 Q-13,-18 -17,-13Z');
  k.fillStyle=wash(k,isStar?[[0,'#fff2b0'],[.5,'#e2b13c'],[1,'#8a5f12']]:[[0,'#e6eef2'],[.5,'#93a6b2'],[1,'#4a5a66']],-16,-14,12,24);k.fill(p);k.restore();k.strokeStyle=isStar?'#4a3006':'#26323a';k.lineWidth=1.6;k.stroke(p);
  k.save();k.beginPath();k.rect(-15,-20,30,22);k.clip();k.fillStyle='#1c0b0a';k.beginPath();if(isStar)for(let i=0;i<10;i++){const r=i%2?6:12.6,a=i*Math.PI/5+Math.PI/2;k.lineTo(Math.cos(a)*r,-10+Math.sin(a)*r);}else k.arc(0,-11,8.5,0,TAU);k.closePath();k.fill();k.restore();k.restore();}
// Dim cells of the surrounding tissue, so that a scene looks like the inside of the body.
function backTissue(k,[x,y,w,h],seed,ys,skin=SKIN.back){A.tissue(k,[x,y,w,h],['#4a2422','#3a1a1b','#240f12'],seed);const rand=rng(seed);for(const yy of ys)for(let xx=x-30+rand()*30;xx<x+w+60;xx+=104+rand()*14)A.organCell(k,xx,yy+(rand()-.5)*12,54,40,skin,{seed:Math.round(xx+yy),er:false,nuc:[rand()*.4-.2,0,.3],mitos:[[-.6,.1,.4],[.6,-.2,-.5]]});k.fillStyle='rgba(32,12,14,.42)';k.fillRect(x,y,w,h);}

// ── Tab 2: hormones travel in blood ────────────────────────────────────────
const S2=[222,16,722,474],V2=[222,944,214,45],GATE2=356,OTHER=[404,372],TARGET=[742,372];
const gland2=k=>{const rand=rng(12);
  for(const [x,y] of [[274,62],[344,58],[414,64]])A.organCell(k,x,y,39,36,{...SKIN.gland,light:'#dca873',mid:'#a86a38',dark:'#5e3014'},{seed:x,er:false,mitos:[[-.6,.1,.4]]});
  for(const [x,sd] of [[262,3],[333,4],[404,6]])A.organCell(k,x,112,36,42,SKIN.gland,{box:true,seed:sd,nuc:[0,-.28,.36],mitos:[[-.62,-.1,1.4],[.64,-.05,1.5]],er:false,inside(q){for(let i=0;i<7;i++){const px=x+(rand()-.5)*46,py=128+rand()*18;EL(q,px,py,6.2,6.2,'rgba(255,248,214,.85)');A.star(q,px,py,4.6,rand()*3);}}});};
function drawMessenger(c,s,t){
  // where in the body
  A.still(c,'t2body',[14,14,196,478],k=>{panel(k,16,16,190,474);k.save();k.beginPath();k.roundRect(17,17,188,472,15);k.clip();halo(k,111,130,130,'#78b4a0',.25);A.pic(k,BODY,[20,24,182,250],{crop:[84,30,541,743]});k.restore();},[BODY]);
  const F=A.frame([708,912],[20,24,182,250],{crop:[84,30,541,743]}),small=F.rect([310,196,88,86]);
  A.link(c,small,[S2[0],S2[1],1,270],.6);A.dashed(c,small);
  let y=316;for(const [mark,p,w] of [[yy=>A.star(c,38,yy,12),P('星形＝激素（辨識符號）','Star = hormone (symbol)'),138],[yy=>A.redCell(c,38,yy,16,-.2,.7),P('紅色扁圓＝紅血球','Red disc = red blood cell'),126]]){mark(y-8);for(const q of rowsOf(c,p,w)){text(c,q,60,y);y+=28;}y+=20;}
  const cyc=mod(t*.5),docked=cyc>.45;
  A.win(c,S2,()=>{
    A.still(c,'t2bg',S2,k=>{backTissue(k,S2,31,[300,372,446,500]);A.tissue(k,[222,16,722,150],['#53302a','#432421','#341918'],9);k.fillStyle=wash(k,[[0,'rgba(20,6,8,0)'],[1,'rgba(20,6,8,.55)']],0,280,0,490);k.fillRect(222,280,722,210);gland2(k);});
    // blood: hormones ride in the plasma between the red cells
    const [vx,x1,vy,r]=V2,gap=(x1-GATE2)/.86/7,ride=u=>GATE2+(u-.14)/.86*(x1-GATE2);
    A.vessel(c,'t2',V2,{gapsTop:[GATE2],gaps:[TARGET[0]],inside:()=>{
      const x0=ride(mod(t*.12))+gap/2;for(let i=-9;i<9;i++){const x=x0+i*gap;if(x>vx-50&&x<x1+50)A.redCell(c,x,vy+Math.sin(x*.012+i)*2,r*.86,Math.PI/2+Math.sin(x*.01+i*2)*.12,.72);}}});
    for(let i=0;i<7;i++){const u=mod(t*.12+i/7);let p;if(u<.14){const v=u/.14;p=[mix(338,GATE2,smooth(v*1.6)),mix(142,vy-14,v)];}else p=[ride(u),vy-14+Math.sin(i*2.1+u*9)*13];const a=clamp(u/.02);fade(c,a,()=>{glow(c,...p,24,C.yellow,.4);A.star(c,...p,12.5,t*.6+i);});}
    for(const m of [false,true]){
      const [x,y]=m?TARGET:OTHER,chosen=m===s.match,on=m&&docked;
      if(chosen)glow(c,x,y,170,m?C.green:'#d9cfc8',on?.55:.3);
      fade(c,1,()=>{A.still(c,'t2cell'+m+chosen,[x-130,y-90,260,180],k=>{for(const dx of [-44,0,44])receptor(k,x+dx,y-61+Math.abs(dx)*.12,dx*.004,m,.95);A.organCell(k,x,y,106,64,m?SKIN.target:SKIN.other,{seed:m?21:9,nuc:[.02,.12,.4]});for(const dx of [-44,0,44]){k.save();k.beginPath();k.rect(x+dx-22,y-90,44,34+Math.abs(dx)*.1);k.clip();receptor(k,x+dx,y-61+Math.abs(dx)*.12,dx*.004,m,.95);k.restore();}if(!chosen){k.globalCompositeOperation='source-atop';k.fillStyle='rgba(34,16,18,.55)';k.fillRect(x-130,y-90,260,180);}});
        if(on){const e=(cyc-.45)/.55;A.star(c,x,y-71,11);glow(c,x,y-68,36,C.yellow,.7);c.save();c.beginPath();c.ellipse(x,y,104,62,0,0,TAU);c.clip();for(let i=0;i<3;i++){const q=e*1.5-i*.2;if(q>0&&q<1){c.strokeStyle=rgba(C.yellow,.8*(1-q));c.lineWidth=4;c.beginPath();c.arc(x,y-58,14+q*92,.12*Math.PI,.88*Math.PI);c.stroke();}}c.restore();glow(c,x+2,y+8,52,C.green,.6*smooth(e*3));}});
      if(chosen){c.save();c.setLineDash([9,6]);for(const [col,w] of [[C.ink,6],[C.yellow,3]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.ellipse(x,y-6,122,86,0,0,TAU);c.stroke();}c.restore();}
    }
    // the hormone that leaves the vessel and fits the matching receptor
    if(cyc>.3&&!docked){const u=(cyc-.3)/.15;fade(c,u*5,()=>{const yy=mix(vy+20,TARGET[1]-71,u);glow(c,TARGET[0],yy,26,C.yellow,.5);A.star(c,TARGET[0],yy,12,(1-u)*1.2);});}
  });
  lab(c,P('內分泌腺細胞','Endocrine gland cell'),468,26,C.orange,{to:[430,100]});
  lab(c,P('血管：激素隨血液流到全身','Blood vessel: hormones travel everywhere in blood'),934,150,C.white,{right:true,maxW:350,up:true,to:[800,V2[2]-30]});
  for(const m of [false,true]){const [x]=m?TARGET:OTHER,chosen=m===s.match;
    lab(c,m?(docked?P('有反應！','Responds!'):P('等待激素','Waiting')):P('沒有反應','No response'),x+(m?190:96),282,m?C.yellow:C.muted,{active:m&&docked&&chosen,right:m});
    lab(c,m?P('作用細胞：有對應的接受器','Target cell: matching receptors'):P('其他細胞：沒有對應的接受器','Other cell: no matching receptor'),x,484,m?C.green:C.white,{center:true,maxW:336,up:true});}
  A.flow(c,[P('內分泌腺釋出激素','Gland releases hormone'),P('血液運送','Blood carries it'),s.match?P('能辨識：產生反應','Recognized: response'):P('不能辨識：沒有反應','Not recognized: no response')],[[16,280],[330,250],[614,330]],506,76,2,[C.cyan,C.cyan,s.match?C.green:'#d3c6be']);
}

// ── Tab 3: insulin and glucagon ────────────────────────────────────────────
const M3=[304,112,500,424],V3=[304,804,207,41],LIV=[474,392],CEL=[694,392],ISW=[30,338,232,186];
const VEN=()=>once('ven',()=>A.curve([[200,452],[262,456],[306,446],[334,404],[344,330],[350,262],[352,232]],3));
const HROUTE=liver=>once('hr'+liver,()=>A.curve([[176,440],[262,456],[306,446],[334,404],[344,330],[350,262],[356,216],[392,206],...(liver?[[430,210],[442,250],[442,300]]:[[520,196],[620,208],[652,222],[662,256],[662,302]])],3));
const GROUTE={liver:()=>once('g1',()=>A.curve([[484,204],[506,244],[508,300],[500,360],[492,410]],3)),cell:()=>once('g2',()=>A.curve([[704,204],[722,244],[722,300],[716,350],[738,396]],3))};
// Glycogen: many glucose units joined in one store inside the liver cell.
const STORE=(()=>{const o=[];for(let j=-3;j<=3;j++)for(let i=-4;i<=4;i++){const x=(j&1?.5:0)+i;o.push([x*15.6,j*13.4]);}return o.sort((a,b)=>Math.hypot(a[0]*.8,a[1])-Math.hypot(b[0]*.8,b[1]));})();
function hormoneDot(c,x,y,col,a){fade(c,a,()=>{glow(c,x,y,20,col,.6);A.sphere(c,x,y,8,col);});}
function drawGlucose(c,s,t){
  const dt=Math.max(0,t-s.start),offset=(s.event==='meal'?.32:-.32)*Math.exp(-dt*.3),level=.5+offset,meal=s.event==='meal',active=Math.abs(offset)>.025,col=meal?C.cyan:C.orange;
  // organs → islet
  const F=A.frame([991,739],[24,28,248,250],{crop:[150,45,692,665]}),a=F.rect([560,352,96,78]);
  A.still(c,'t3left',[14,14,276,572],k=>{panel(k,16,16,268,568);halo(k,148,150,150,'#78b4a0',.22);A.pic(k,LIVER_PIC,[24,28,248,250],{crop:[150,45,692,665]});},[LIVER_PIC]);
  A.link(c,a,ISW,.75);A.dashed(c,a);
  // tissue window
  A.win(c,M3,()=>{A.still(c,'t3bg',M3,k=>{backTissue(k,M3,57,[300,384,468,540]);k.fillStyle='rgba(28,8,10,.4)';k.fillRect(...M3);
    A.organCell(k,LIV[0],LIV[1],96,88,SKIN.liver,{box:true,seed:14,nuc:[-.5,-.4,.27],mitos:[[.2,-.72,.2],[.62,-.66,-.4],[.84,-.2,1.3],[-.82,.4,1.2],[-.6,.72,.3],[.84,.55,1.5]]});
    A.organCell(k,CEL[0],CEL[1],98,88,SKIN.target,{seed:33,nuc:[-.3,.14,.32],mitos:[[.46,.06,.3],[.62,-.34,-.5],[.24,.6,.2],[-.68,-.22,.7],[-.1,-.66,-.1],[.62,.42,-.4],[-.5,.66,.1]]});
    for(const [x,y] of [[442,310],[662,310]])receptor(k,x,y,0,false,.9);});});
  A.still(c,'t3ven',[190,180,190,300],k=>{const p=VEN();A.tube(k,p,30,30,A.ramp('#5d2a30','#cf8a8a','#ffd9d0',9),{edge:'#2b0a10',shadow:'rgba(0,0,0,.5)'});A.tube(k,p,18,18,A.ramp('#2f0a11','#6d1f2b','#97303d',6));});
  A.vessel(c,'t3',V3,{gaps:[352,508,722],inside:()=>{
    const L=640,n=5;for(let i=0;i<n;i++){const x=V3[0]-70+mod(i*L/n+t*40,L);A.redCell(c,x,V3[2]+Math.sin(i*2+t)*1.5,V3[3]*.84,Math.PI/2+Math.sin(i*2.1+t*.7)*.1,.72);}
    // glucose keeps fixed places in the stream; how many places are filled shows the amount
    const N=22,want=level*22,W=540;for(let i=0;i<N;i++){const rank=(i*9)%N,x=V3[0]-20+mod(i*W/N+t*40,W),q=clamp(want-rank);if(q>0)fade(c,q,()=>A.sugar(c,x,V3[2]+[-25,14,-8,26,3][i%5]+Math.sin(t*1.4+i)*2,9));}}});
  A.win(c,M3,()=>{});
  // the store in the liver cell grows after a meal and shrinks in fasting
  const [lx,ly]=[LIV[0]+26,LIV[1]+20],moved=Math.round((.32-Math.abs(offset))/.32*12),n=meal?12+moved:26-moved;
  glow(c,lx,ly,74,C.yellow,.3);for(let i=n-1;i>=0;i--)A.sugar(c,lx+STORE[i][0]*.92,ly+STORE[i][1]*.92,8);
  if(active){const show=clamp((Math.abs(offset)-.025)/.05);
    for(const [x,y] of meal?[[442,302],[662,302]]:[[442,302]]){glow(c,x,y,30,col,.75*show);}
    if(meal){for(const k of ['liver','cell'])for(let i=0;i<3;i++){const u=mod(i/3+dt*.2),p=A.at(GROUTE[k](),u);fade(c,show*clamp(u*8)*clamp((1-u)*6),()=>A.sugar(c,...p,9.5));}}
    else for(let i=0;i<4;i++){const u=mod(i/4+dt*.2),p=A.at(GROUTE.liver(),1-u);fade(c,show*clamp(u*8)*clamp((1-u)*6),()=>A.sugar(c,...p,9.5));}
    for(let i=0;i<4;i++){const u=mod(i/4+dt*.1),p=A.at(HROUTE(meal?i%2===0:true),u);hormoneDot(c,...p,col,show*clamp((1-u)*10));}}
  // islet window on top: the cells that release this hormone light up
  A.win(c,ISW,()=>{A.pic(c,ISLET_PIC,ISW,{crop:[262,160,440,353],fit:'cover'});const G=A.frame([991,739],ISW,{crop:[262,160,440,353],fit:'cover'});
    if(active)(meal?[[440,295],[500,285],[535,340],[482,350],[432,365],[510,400]]:[[378,268],[560,232],[600,350],[412,440],[350,352]]).forEach(([x,y],i)=>{const p=G.pt(x,y);glow(c,...p,22,col,.75+.2*Math.sin(t*4+i*1.7));A.sphere(c,...p,6,col);});});
  lab(c,P('胰島','Islet'),40,572,C.yellow,{up:true,to:[112,484]});
  lab(c,P('肝臟','Liver'),30,28,C.white,{to:F.pt(330,240)});lab(c,P('胰臟','Pancreas'),276,262,C.white,{right:true,to:F.pt(770,375)});
  // labels in the tissue window
  lab(c,P('血液中的葡萄糖','Glucose in blood'),796,113,C.yellow,{right:true});
  lab(c,P('肝臟儲存','Liver storage'),LIV[0],530,meal||!active?C.white:col,{center:true,up:true});lab(c,P('身體細胞','Body cells'),CEL[0],530,C.white,{center:true,up:true});
  // situation → hormone → effect
  const on=active?1:2;A.flow(c,[meal?P('餐後偏高','High after meal'):P('空腹偏低','Low during fasting'),meal?P('胰島素','Insulin'):P('升糖素','Glucagon'),meal?P('細胞利用與儲存葡萄糖','Cells use and store glucose'):P('肝糖分解，釋出葡萄糖','Liver glycogen breaks down; glucose released')],[[304,112],[438,106],[566,238]],14,86,-1);
  A.card(c,meal?P('胰島素','Insulin'):P('升糖素','Glucagon'),438,14,106,86,active,col);if(active)A.card(c,meal?P('細胞利用與儲存葡萄糖','Cells use and store glucose'):P('肝糖分解，釋出葡萄糖','Liver glycogen breaks down; glucose released'),566,14,238,86,true,C.yellow);
  gauge3(c,852,96,440,level);
  text(c,active?P('偏差變小，調節刺激減弱','Imbalance shrinking'):P('回到基準帶','Back in the band'),554,572,24,active?C.cyan:C.green,'center');
}
function gauge3(c,x,y,h,level){
  const w=60,cx=x+w/2,fy=y+8+(h-16)*(1-level),ok=level>.42&&level<.58;
  const rows=A.splitLines(c,D.tr(P('相對血糖','Relative glucose')),124,22);rows.forEach((r,i)=>text(c,r,cx,y-16-(rows.length-1-i)*27,22,C.yellow,'center'));
  A.still(c,'gaugeback',[x-20,y-6,w+40,h+12],k=>{k.save();k.shadowColor='rgba(0,0,0,.6)';k.shadowBlur=12;k.fillStyle='#0a1a15';k.beginPath();k.roundRect(x,y,w,h,28);k.fill();k.restore();k.fillStyle=wash(k,[[0,'#1d3a33'],[.5,'#12291f'],[1,'#0a1814']],x,0,x+w,0);k.beginPath();k.roundRect(x+3,y+3,w-6,h-6,25);k.fill();});
  c.save();c.beginPath();c.roundRect(x+7,y+7,w-14,h-14,22);c.clip();c.fillStyle=wash(c,[[0,'#a8780c'],[.35,'#ffe97a'],[1,'#a87808']],x,0,x+w,0);c.fillRect(x,fy,w,y+h-fy);EL(c,cx,fy,w/2-7,6,'#fff6bf');c.restore();
  const bw=Math.max(80,measure(c,P('基準','Normal'),22)+38);c.beginPath();c.roundRect(cx-bw/2,y+h*.42,bw,h*.16,8);c.fillStyle=rgba(C.green,ok?.34:.14);c.fill();c.strokeStyle=C.green;c.lineWidth=2.5;c.stroke();
  c.save();c.strokeStyle='#8fb5a8';c.lineWidth=2.5;c.beginPath();c.roundRect(x,y,w,h,28);c.stroke();c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.roundRect(x+13,y+22,6,h-44,3);c.fill();c.restore();
  lab(c,P('基準','Normal'),cx,y+h*.5-18,C.green,{center:true});
}

// ── Tab 4: growth and metamorphosis ────────────────────────────────────────
const LIFE={
  frog:{stages:[P('卵','Eggs'),P('蝌蚪','Tadpole'),P('長出後腳','Hind legs'),P('幼蛙（還有短尾）','Froglet (short tail)'),P('成蛙','Adult frog')],
    pics:[life('frog_egg'),life('tadpole_1'),life('tadpole_2',[[255,108,284,128],[258,138,276,158],[276,158,300,186]]),life('froglet',[[158,186,176,204],[206,206,246,238],[352,160,378,178]]),life('frog_adult')],size:[380,560,570,440,410]},
  butterfly:{stages:[P('卵','Eggs'),P('幼蟲','Caterpillar'),P('蛹','Pupa'),P('成蟲','Adult butterfly')],pics:[life('butterfly_egg'),life('butterfly_larva'),life('butterfly_pupa'),life('butterfly_adult')],size:[390,540,190,430]}
};
const W4=[16,178,928,356];
function habitat(k,kind){
  const [x,y,w,h]=W4,rand=rng(kind.length*7+3),blur=(n,cols,r0,r1,ya,yb)=>{for(let i=0;i<n;i++)halo(k,x+rand()*w,y+h*(ya+rand()*(yb-ya)),r0+rand()*(r1-r0),cols[Math.floor(rand()*cols.length)],.1+rand()*.16);};
  const leafy=(px,py,len,a,col)=>{k.save();k.translate(px,py);k.rotate(a);const p=new Path2D(`M0,0 C${len*.25},${-len*.2} ${len*.7},${-len*.2} ${len},0 C${len*.7},${len*.2} ${len*.25},${len*.2} 0,0Z`);k.fillStyle=wash(k,[[0,tint(col,'#06140e',.35)],[.5,col],[1,tint(col,'#dff2a8',.18)]],0,len*.2,0,-len*.2);k.fill(p);k.strokeStyle='rgba(220,240,180,.16)';k.lineWidth=1.6;k.beginPath();k.moveTo(0,0);k.lineTo(len*.95,0);k.stroke();k.restore();};
  const stone=(px,py,a,b,col)=>{const pts=A.blob(px,py,a,b,rand,{n:10,j:.06});A.cell(k,pts,{light:tint(col,'#ffffff',.3),mid:col,dark:tint(col,'#06100c',.6),edge:'rgba(8,18,14,.8)',rim:'rgba(255,255,255,.08)',wall:1,gloss:.05,shadow:'rgba(0,0,0,.4)'});};
  if(kind==='water'){
    k.fillStyle=wash(k,[[0,'#3f8f8c'],[.3,'#226568'],[1,'#0d2f36']],0,y,0,y+h);k.fillRect(x,y,w,h);blur(26,['#9fe0d2','#4fa7a0','#1c5a5c'],50,130,0,1);
    for(let i=0;i<7;i++){const px=x+40+i*135+rand()*40,g=wash(k,[[0,'rgba(220,255,240,.16)'],[1,'rgba(220,255,240,0)']],0,y,0,y+h*.85);k.fillStyle=g;k.beginPath();k.moveTo(px,y);k.lineTo(px+34+rand()*26,y);k.lineTo(px-60,y+h);k.lineTo(px-150,y+h);k.fill();}
    for(let i=0;i<34;i++){const px=i<17?x+rand()*150:x+w-rand()*150,H=90+rand()*190,b=(rand()-.5)*70;A.tube(k,A.curve([[px,y+h],[px+b*.3,y+h-H*.5],[px+b,y+h-H]],3),7,1.5,A.ramp('#0c2c22',i%3?'#2c6a45':'#3f8450','#8cc07c',6));}
    for(let i=0;i<30;i++)stone(x+i*33+rand()*14,y+h-4-rand()*10,22+rand()*16,12+rand()*9,['#4d5a52','#5f6450','#3f5250'][i%3]);
  }else if(kind==='bank'){
    k.fillStyle=wash(k,[[0,'#5f8f6c'],[.5,'#3a6a50'],[1,'#1c4238']],0,y,0,y+h);k.fillRect(x,y,w,h);blur(46,['#c9e29a','#7fb070','#2c5c44','#e8efb8'],30,100,0,.7);
    for(let i=0;i<26;i++){const px=i%2?x+rand()*190:x+w-rand()*190,H=150+rand()*160,b=(rand()-.5)*90;A.tube(k,A.curve([[px,y+h],[px+b*.25,y+h-H*.55],[px+b,y+h-H]],3),9,1.5,A.ramp('#14352a',i%3?'#3a7348':'#5b8f4e','#a8cf86',6));}
    k.fillStyle=wash(k,[[0,'#2f7478'],[1,'#123c42']],0,y+h*.74,0,y+h);k.fillRect(x,y+h*.76,w,h*.24);for(let i=0;i<22;i++){k.strokeStyle=`rgba(210,250,240,${.06+rand()*.14})`;k.lineWidth=2;const px=x+rand()*w,py=y+h*(.78+rand()*.2),l=30+rand()*70;k.beginPath();k.moveTo(px,py);k.quadraticCurveTo(px+l/2,py-4,px+l,py);k.stroke();}
    const p=A.blob(480,y+h+4,350,74,rand,{n:16,j:.03});A.cell(k,p,{light:'#8c9a72',mid:'#5c6b4c',dark:'#26352a',edge:'#14211a',rim:'rgba(210,230,170,.3)',wall:2,gloss:0,shadow:'rgba(0,0,0,.5)'});k.save();k.clip(A.closed(p));A.speckle(k,130,y+h-70,700,80,620,['rgba(150,180,96,.5)','rgba(30,46,30,.45)','rgba(214,226,170,.3)'],rand,2.6);k.restore();
  }else{
    k.fillStyle=wash(k,[[0,'#7fa85a'],[.45,'#3f7446'],[1,'#173c2c']],0,y,0,y+h);k.fillRect(x,y,w,h);blur(60,['#e6f0a0','#9fce74','#2f6a3f','#f4f2c0'],26,110,0,1);
    for(let i=0;i<20;i++){const left=i%2;leafy(left?x-30+rand()*60:x+w+30-rand()*60,y+rand()*h,110+rand()*110,left?-.7+rand()*1.4:Math.PI-.7+rand()*1.4,['#2f6e3c','#3f8446','#255a36'][i%3]);}
  }
  const g=k.createRadialGradient(480,y+h*.5,120,480,y+h*.5,560);g.addColorStop(0,'rgba(8,22,18,0)');g.addColorStop(1,'rgba(8,22,18,.62)');k.fillStyle=g;k.fillRect(x,y,w,h);
}
const lifePic=(k,path,cx,cy,w)=>{const im=A.img(path);if(im.ok){const h=w*im.height/im.width;k.imageSmoothingQuality='high';k.drawImage(im,cx-w/2,cy-h/2,w,h);}};
function drawGrowth(c,s,t){
  const L=LIFE[s.animal],n=L.stages.length,frog=s.animal==='frog',cur=s.stage<0?Math.floor(t*.45)%n:s.stage,slot=940/n,cw=slot-22;
  const box=i=>[10+i*slot+11,14,cw,150];
  for(let i=0;i<n;i++){const [x,y,w,h]=box(i),on=i===cur;
    c.save();c.beginPath();c.roundRect(x,y,w,h,14);if(on){c.shadowColor=rgba(C.yellow,.6);c.shadowBlur=18;c.fillStyle='#4a5226';}else c.fillStyle='#1c3d34';c.fill();c.restore();
    A.still(c,'t4card'+s.animal+i,[x,y,w,h],k=>{k.save();k.beginPath();k.roundRect(x+4,y+4,w-8,84,11);k.clip();k.fillStyle=wash(k,frog?(i<3?[[0,'#3c8583'],[1,'#143c42']]:[[0,'#5f8f6c'],[1,'#234a3a']]):[[0,'#6f9c54'],[1,'#234e34']],0,y,0,y+88);k.fillRect(x,y,w,90);halo(k,x+w/2,y+36,80,'#e8f4c8',.25);k.restore();const im=A.img(L.pics[i]);if(im.ok){const q=Math.min((w-26)/im.width,74/im.height);lifePic(k,L.pics[i],x+w/2,y+46,im.width*q);}},[L.pics[i]]);
    c.save();c.beginPath();c.roundRect(x,y,w,h,14);if(!on){c.fillStyle='rgba(17,38,31,.35)';c.fill();}c.strokeStyle=on?C.yellow:C.edge;c.lineWidth=on?3:2;c.stroke();c.restore();
    const two=rowsOf(c,L.stages[i],w-8);
    two.forEach((r,j)=>text(c,r,x+w/2,y+(two.length>1?113+j*26:126),22,on?C.yellow:C.white,'center'));
    D.hit(x,y,w,h,'stage',i);if(i<n-1)arrow(c,x+w+3,y+50,x+slot-3,y+50,C.cyan,4);}
  const kind=frog?(cur<3?'water':'bank'):'leaf',b=box(cur);
  A.win(c,W4,()=>{
    A.still(c,'t4'+kind,W4,k=>habitat(k,kind));
    if(kind==='water')for(let i=0;i<14;i++){const u=mod(t*.09+i*.37);c.strokeStyle=`rgba(230,255,248,${.5*(1-u)})`;c.lineWidth=1.5;c.beginPath();c.arc(110+(i*173)%760+Math.sin(t+i)*6,W4[1]+W4[3]*(1-u),2.5+i%4,0,TAU);c.stroke();}
    const im=A.img(L.pics[cur]);if(!im.ok)return;let w=L.size[cur],h=w*im.height/im.width,cx=480,cy=336;
    if(kind==='bank'){cy=500-h/2;c.save();c.translate(cx,500);c.scale(1,.12);const g=c.createRadialGradient(0,0,10,0,0,w*.5);g.addColorStop(0,'rgba(6,16,10,.65)');g.addColorStop(1,'rgba(6,16,10,0)');c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w);c.restore();}
    else glow(c,cx,cy,w*.55,'#eaf6d0',.28);
    c.save();c.translate(cx,cy);
    if(kind==='water'){c.translate(Math.sin(t*.7)*(cur?16:4),Math.sin(t*1.3)*5);c.rotate(Math.sin(t*1.1)*(cur?.035:.012));}
    if(!frog&&cur===2){c.translate(0,-h/2);c.rotate(Math.sin(t*1.2)*.018);c.translate(0,h/2);}
    if(!frog&&cur===3){c.translate(0,Math.sin(t*2)*4);c.scale(1-.16*(.5+.5*Math.sin(t*3.2)),1);}
    lifePic(c,L.pics[cur],0,0,w);c.restore();
  });
  c.save();c.fillStyle=C.yellow;c.strokeStyle=C.ink;c.lineWidth=1.5;c.beginPath();c.moveTo(b[0]+b[2]/2-13,166);c.lineTo(b[0]+b[2]/2+13,166);c.lineTo(b[0]+b[2]/2,180);c.closePath();c.fill();c.restore();
  {const p=L.stages[cur],w=measure(c,p,28)+40;c.beginPath();c.roundRect(34,W4[1]+16,w,46,23);c.fillStyle='rgba(11,26,21,.92)';c.fill();c.strokeStyle=C.yellow;c.lineWidth=2;c.stroke();text(c,p,34+w/2,W4[1]+49,28,C.yellow,'center');}
  text(c,P('生長：變大　發育：構造與功能也改變','Growth: bigger   Development: structures and functions change'),480,576,24,C.cyan,'center');
}

// ── Tab 5: nervous vs endocrine ────────────────────────────────────────────
const NERVE_PIC=BR_DIR+'nervous_system_body.png',NK=.5,NX=150,NY=62,N5=(x,y)=>[NX+x*NK,NY+y*NK],EK=.396,EX0=526,EY0=NY+35*NK,E5=(x,y)=>[EX0+x*EK,EY0+y*EK];
const ROUTE5=()=>once('r5',()=>A.curve([[378,80],[374,150],[374,214],[357,214],[300,235],[264,271],[243,343],[228,428],[214,500],[203,557],[193,600]].map(p=>N5(...p)),3));
// Blood route: adrenal gland → vein to the heart → arteries to every part of the body (pixels of the full-body picture).
const HEART5=[292,318],VEIN5=[[232,440],[262,446],[276,420],[278,370],[284,330]];
const ART5=[[HEART5,[276,262],[270,190],[266,110],[265,60]],[HEART5,[250,262],[170,262],[136,300],[112,430],[82,560],[58,655]],[HEART5,[300,262],[362,262],[396,300],[420,430],[448,560],[474,655]],[HEART5,[272,400],[266,540],[240,600],[214,700],[214,900],[204,1090],[200,1160]],[HEART5,[272,400],[266,540],[292,600],[318,700],[318,900],[328,1090],[330,1160]],[HEART5,[272,400],[266,540],[240,600],[214,700],[214,880]],[HEART5,[272,400],[266,540],[292,600],[318,700],[318,880]],[HEART5]];
const path5=i=>once('p5'+i,()=>{const v=VEIN5.concat(ART5[i].length>1?ART5[i]:[HEART5]);return A.curve(v.map(p=>E5(...p)),2);});
const WN=[34,84,176,206],WH=[744,84,182,206];
function nerveWindow(k){
  A.tissue(k,WN,['#4a2a30','#3a1d24','#241017'],3);const [x,y,w,h]=WN;
  for(let i=0;i<5;i++){const yy=y+h-88+i*26,g=wash(k,[[0,'#5a1a22'],[.35,'#e08d86'],[.6,'#ab3c45'],[1,'#3f1018']],0,yy-14,0,yy+14);k.fillStyle=g;k.fillRect(x,yy-13,w,26);k.strokeStyle='rgba(70,14,24,.35)';k.lineWidth=2;for(let q=x+4;q<x+w;q+=7){k.beginPath();k.moveTo(q,yy-12);k.quadraticCurveTo(q+3,yy,q,yy+12);k.stroke();}EL(k,x+30+(i*53)%130,yy-8,9,3,'#6d4b98');}
  const M=nerveCell5();A.drawNeuron(k,M,{pal:'nerve',nucleus:false,shadow:'rgba(0,0,0,.5)'});
}
const nerveCell5=()=>once('nc5',()=>A.neuron({x:20,y:60,r:6,dend:[],len:10,w:9,seed:3,axon:[[20,70],[70,104],[112,136],[128,172]],axonW:9,terms:4,termLen:46,spread:.85}));
function drawCompare(c,s,t){
  const nerveOn=s.mode==='nerve',heart=E5(...HEART5),src=E5(...VEIN5[0]);
  for(const [x,on,col] of [[16,nerveOn,C.cyan],[486,!nerveOn,C.orange]]){panel(c,x,16,458,546);if(on){c.save();c.strokeStyle=col;c.lineWidth=3;c.shadowColor=rgba(col,.5);c.shadowBlur=12;c.beginPath();c.roundRect(x,16,458,546,16);c.stroke();c.restore();}}
  fade(c,nerveOn?1:.35,()=>{
    A.still(c,'n5',[NX,NY,373,500],k=>A.pic(k,NERVE_PIC,[NX,NY,373,500]),[NERVE_PIC]);
    const hand=ROUTE5()[ROUTE5().length-1],a=[hand[0]-24,hand[1]-26,48,46];
    A.link(c,a,WN,.7);A.dashed(c,a);A.win(c,WN,()=>{A.still(c,'n5w',WN,nerveWindow);if(nerveOn){const u=mod(t*.9),M=nerveCell5();for(let i=0;i<4;i++)A.pulse(c,M.fibre(i),u,5.5);}});
  });
  if(nerveOn){for(let k=0;k<2;k++)A.pulse(c,ROUTE5(),mod(t*.45+k*.5),8);const p=ROUTE5()[ROUTE5().length-1];glow(c,...p,30,C.cyan,.5+.2*Math.sin(t*4));}
  fade(c,nerveOn?.35:1,()=>{
    A.still(c,'e5',[EX0-4,EY0-4,220,490],k=>{A.pic(k,FULL,[EX0,EY0,529*EK,1204*EK]);
      const art=A.ramp('#6d0f18','#d63a40','#ffb0a0',8),ven=A.ramp('#36080f','#8a2634','#c9737a',8),S=pts=>A.curve(pts.map(p=>E5(...p)),2);
      A.mass(k,ART5.slice(0,5).map((p,i)=>({path:S(p),w0:7.5,w1:i?2.4:2})),[],art,{edge:'#33060b',edgeW:.9});A.tube(k,S(VEIN5),4,6,ven,{edge:'#1e0407',edgeW:.9});
    },[FULL]);
    A.pic(c,GL_DIR+'heart.png',[heart[0]-17,heart[1]-20,34,38]);
    const a=[heart[0]-23,heart[1]-26,46,48];A.link(c,a,WH,.7);A.dashed(c,a);
    A.win(c,WH,()=>{A.still(c,'e5w',WH,k=>{backTissue(k,WH,77,[250]);A.organCell(k,835,246,72,36,{light:'#f6bcae',mid:'#c25f5a',dark:'#6b2026',edge:'#3a0d12',rim:'#ffd0c4'},{seed:8,nuc:[.1,.2,.42],er:false,mitos:[[-.6,.1,.4],[.66,-.1,-.4],[-.3,.5,.1]]});receptor(k,820,205,0,false,.75);});
      A.vessel(c,'e5v',[744,926,140,34],{gaps:[820],inside:()=>{for(let i=0;i<4;i++)A.redCell(c,714+mod(i*62+(nerveOn?0:t*34),248),140,28,Math.PI/2+.08*Math.sin(i*2+t),.8);}});
      for(let i=0;i<4;i++){const x=714+mod(i*62+31+(nerveOn?0:t*34),248);glow(c,x,136,14,C.orange,.5);A.sphere(c,x,132+(i%2)*16,6.5,C.orange);}
      if(!nerveOn){const u=mod(t*.5);if(u>.3){const v=smooth((u-.3)/.35);hormoneDot(c,820,mix(152,198,v),C.orange,clamp((u-.3)*8)*clamp((1-u)*6));}}});
  });
  if(!nerveOn){glow(c,...src,24,C.orange,.6+.2*Math.sin(t*4));
    for(let i=0;i<8;i++)for(let k=0;k<2;k++){const u=mod(t*.28+k*.5+i*.13);hormoneDot(c,...A.at(path5(i),u),C.orange,clamp(u*10)*clamp((1-u)*10));}
    glow(c,...heart,30,C.green,.35+.15*Math.sin(t*3));
    lab(c,P('作用對象','Target'),835,302,C.green,{center:true,active:true});lab(c,P('腎上腺','Adrenal gland'),494,384,C.orange,{active:true,maxW:112,to:src});}
  text(c,P('神經：沿專線傳到特定對象','Nerves: a direct line to one target'),245,54,24,nerveOn?C.cyan:C.muted,'center');
  text(c,P('內分泌：激素隨血液到全身','Hormones: carried in blood'),715,54,24,nerveOn?C.muted:C.orange,'center');
  text(c,P('播放速度不代表真實快慢','Playback speed is not real speed'),480,590,22,C.muted,'center');
}

const tabs=[
 {id:'glands',title:P('小腺體，大影響','Small glands, large effects'),sub:P('內分泌腺定位','Locate endocrine glands'),hook:P('腎上腺、胰島、副甲狀腺，名稱很像附近器官，真的就是同一個構造嗎？','Adrenals, islets and parathyroids sound like nearby organs. Are they the same structures?'),body:P('點選腺體：左邊看它在身體的哪裡，右邊看放大圖；位置、名稱與功能一起看。','Select a gland: the left shows where it is, the right enlarges it. Match location, name and function.'),closure:P('內分泌腺分泌激素；分泌量與時機要適當，並不是越多越好。','Endocrine glands release hormones. Appropriate amounts and timing matter; more is not always better.'),reading:P('內分泌沒有輸送分泌物的導管，激素進入血液，由血液運送。少量激素就能產生作用。胰臟同時有內、外分泌功能：胰島分泌激素，其他細胞可經導管分泌消化液。疾病名稱與症狀只作課本背景閱讀；本教材不提供診斷或治療建議。','Endocrine secretion has no duct carrying its product: hormones enter the blood and travel in it. Small amounts can have effects. The pancreas has both endocrine and exocrine functions: islets release hormones; other cells release digestive fluid through ducts. Disease examples are textbook context, not diagnosis or treatment advice.'),sources:[],init:()=>({running:true,gland:0}),controls:s=>[choice(P('腺體','Gland'),'gland',glands.map((q,i)=>[i,q.name]))],explain:s=>({title:glands[s.gland].name,text:glands[s.gland].text}),draw:drawGlands},
 {id:'messenger',title:P('血液帶著訊息走','Messages travel in blood'),sub:P('激素與作用對象','Hormones and target cells'),hook:P('血液到處流，為什麼不是每個細胞收到激素都做一樣的反應？','Blood circulates everywhere. Why does a hormone not make every cell respond in the same way?'),body:P('激素由內分泌腺釋出，經血液運送；只有能辨識該訊息的作用對象，才會產生相應反應。','Hormones are released by endocrine glands and carried in blood. Cells able to recognize that message respond appropriately.'),closure:P('運送到附近，不等於一定能作用；激素要對應適當的作用對象。','Being carried nearby does not guarantee an effect. A hormone must reach cells that can recognize it.'),reading:P('補充模型：激素與受器具有選擇性，作用細胞要具備相應的受器。畫面使用簡化辨識符號，不是真實分子形狀，也不宣稱所有激素都在細胞表面結合。神經與內分泌不是互相獨立的兩套系統：神經訊息也能調節部分激素的釋放。','Supplementary model: target cells have receptors that recognize particular hormones. Symbols are simplified, not real molecular shapes; not every hormone binds at the cell surface. Nervous and endocrine systems interact, and neural signals can regulate hormone release.'),sources:[],init:()=>({running:true,match:true}),controls:s=>[choice(P('作用細胞','Target cell'),'match',[[true,P('可以辨識','Recognizes message')],[false,P('不能辨識','Does not recognize')]])],explain:s=>({title:s.match?P('辨識訊息，產生反應','Message recognized: response'):P('沒有相應辨識，不產生此反應','No recognition: no such response'),text:P('黃色星形是激素的辨識符號，紅色扁圓是紅血球；畫面故意放大符號，並非真實比例或濃度。細胞的表情只是擬人化裝飾。','Yellow stars identify hormones and red discs represent red cells. Symbols are enlarged and do not show actual scale or concentration. Faces are decoration only.')}),draw:drawMessenger},
 {id:'glucose',title:P('血糖不是越高越好','Glucose needs balance'),sub:P('胰島素與升糖素','Insulin and glucagon'),hook:P('吃完飯和長時間沒有吃東西，身體會送出相同的調節訊息嗎？','After a meal and during fasting, does the body send the same regulatory message?'),body:P('選一個情境，先預測需要哪種激素，再觀察相對血糖變化。模型只表示調節方向，不提供人體血糖數值。','Choose a situation, predict the hormone needed, then observe relative glucose change. The model shows direction, not clinical glucose values.'),closure:P('胰島素使血糖下降；升糖素使血糖上升。兩者協調，有助維持血糖穩定。','Insulin lowers blood glucose; glucagon raises it. Coordinated regulation helps maintain stability.'),reading:P('血糖偏高時，胰島素促進細胞利用或儲存葡萄糖；血糖偏低時，升糖素促進肝臟把儲存的肝糖分解並釋出葡萄糖。不要把肝糖和血糖當成同一個位置的物質，也不要把兩種激素想成互相消滅。畫面時間、數量與基準帶都是教學用相對示意。','When glucose is high, insulin promotes glucose use or storage. When it is low, glucagon promotes breakdown of stored liver glycogen and glucose release. Blood glucose and liver glycogen are not the same location or form. The hormones do not destroy each other. Time, quantities and the reference band are qualitative teaching symbols.'),sources:[],init:()=>({running:true,event:'meal',start:0,predict:'none'}),controls:s=>[choice(P('情境','Situation'),'event',[['meal',P('餐後偏高','High after meal')],['fast',P('空腹偏低','Low during fasting')]]),choice(P('先預測','Predict first'),'predict',[['insulin',P('胰島素','Insulin')],['glucagon',P('升糖素','Glucagon')]]),{label:P('觀察','Observe'),items:[{label:P('重播調節','Replay regulation'),key:'replay',value:true}]}],act(s,k,v){if(k==='event'){s.event=v;s.start=s.elapsed;s.predict='none';}else if(k==='replay')s.start=s.elapsed;else s[k]=v;},explain:s=>({title:s.event==='meal'?P('胰島素：血糖下降','Insulin: glucose decreases'):P('升糖素：血糖上升','Glucagon: glucose increases'),text:s.predict==='none'?P('先選你的預測；血糖回到相對基準時，促使該激素增加的刺激也減弱。','Choose a prediction. As glucose approaches the reference level, the stimulus increasing that hormone weakens.'):P(`${s.predict===(s.event==='meal'?'insulin':'glucagon')?'方向正確':'再想一想'}：激素調節的是血糖的偏差，不是讓血糖無限上升或下降。`,`${s.predict===(s.event==='meal'?'insulin':'glucagon')?'Correct direction':'Think again'}: regulation reduces the imbalance; glucose does not rise or fall without limit.`)}),draw:drawGlucose},
 {id:'growth',title:P('身體變了，不是一瞬間','Change takes time'),sub:P('生長、變態與第二性徵','Growth and development'),hook:P('蝌蚪變成青蛙、毛毛蟲變成蝴蝶，只有「越長越大」而已嗎？','Does a tadpole becoming a frog or a caterpillar becoming a butterfly merely grow bigger?'),body:P('一個階段一個階段比較外形的改變。內分泌協調不只調整當下反應，也參與長期生長與發育。','Compare body form stage by stage. Endocrine coordination contributes to long-term growth as well as short-term adjustments.'),closure:P('生長是大小增加；發育還包含構造與功能改變。激素參與協調，但不是所有變化都只由一種激素決定。','Growth increases size; development also changes structures and functions. Hormones participate, but a single hormone does not explain every change.'),reading:P('人的生長激素、甲狀腺素與性激素參與不同的發育過程。第二性徵不是每個人同時出現，也不需要拿外觀比較成熟程度。動物的變態是生命史中構造與功能的改變；圖片切換只作階段對照，不表示真實發育只需數秒。','Human growth hormone, thyroid hormones and sex hormones contribute to different developmental processes. Secondary sex characteristics appear at different times; appearance should not rank maturity. Metamorphosis changes structures and functions over a life cycle. Picture changes compare stages, not development completed in seconds.'),sources:[],init:()=>({running:true,animal:'frog',stage:-1}),act(s,k,v){s[k]=v;if(k==='animal')s.stage=-1;},controls:s=>[choice(P('動物','Animal'),'animal',[['frog',P('蛙','Frog')],['butterfly',P('蝴蝶','Butterfly')]]),choice(P('階段','Stage'),'stage',[[-1,P('連續觀察','Continuous')],...LIFE[s.animal].stages.map((p,i)=>[i,p])])],explain:s=>({title:s.animal==='frog'?P('蛙：卵、蝌蚪到成蛙','Frog: eggs, tadpole, adult'):P('蝴蝶：卵、幼蟲、蛹、成蟲','Butterfly: egg, larva, pupa, adult'),text:P('比較外形、移動與生活環境；這裡不把圖片切換速度當作發育所需時間。','Compare body form, movement and habitat. Picture switching speed does not represent development time.')}),draw:drawGrowth},
 {id:'compare',title:P('兩套訊息一起協調','Two systems cooperate'),sub:P('神經與內分泌比較','Nervous and endocrine systems'),hook:P('神經一定快、激素一定慢嗎？遇到緊急狀況，腎上腺素就能很快參與。','Must nerves always be fast and hormones always slow? Adrenaline can contribute quickly in emergencies.'),body:P('比較傳訊方式與常見時間尺度，不把「通常」背成「永遠」。','Compare delivery methods and typical timescales; do not turn “usually” into “always”.'),closure:P('神經傳訊沿特定路徑；內分泌由血液運送激素。兩者能一起維持協調。','Nervous signals follow specific pathways; endocrine hormones travel in blood. The systems work together.'),sources:[],init:()=>({running:true,mode:'nerve'}),controls:s=>[choice(P('系統','System'),'mode',[['nerve',P('神經','Nervous')],['hormone',P('內分泌','Endocrine')]])],explain:s=>({title:s.mode==='nerve'?P('沿神經傳導與整合','Signals relayed and integrated along nerves'):P('激素隨血液運送','Hormones carried in blood'),text:P('神經反應通常較快、作用時間較短；內分泌影響常較持久，但依激素與反應而異。播放速度不代表真實快慢。','Neural responses are often faster and shorter; endocrine effects often last longer, but hormones and responses vary. Playback speed does not compare real speeds.')}),draw:drawCompare}
];
B.register({id:'endocrine',title:P('內分泌：血液裡的協調訊息','Endocrine signals: coordination through blood'),subtitle:P('小腺體分泌激素，隨血液把訊息送到全身','Small glands release hormones that blood carries everywhere'),cover:'assets/covers/biology_endocrine_1009_v1.jpg',tabs});
})();
