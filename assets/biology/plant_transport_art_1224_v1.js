/* 4-2 植物體內物質的運輸：蒸散葉片剖面、根毛吸水兩張原創放大圖（2026-12-24）。
 * window.PTArt = {transpire(c,s,t,D), root(c,s,t,D)}。全部程式手繪、示意非比例；靜態層快取 2 倍，只重畫分子與標籤。 */
(()=>{'use strict';
const TAU=Math.PI*2,W=960,H=600;
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,ease=u=>{u=clamp(u);return u*u*(3-2*u);};
const rng=s=>()=>{s=(s+0x6D2B79F5)|0;let r=Math.imul(s^s>>>15,1|s);r=r+Math.imul(r^r>>>7,61|r)^r;return((r^r>>>14)>>>0)/4294967296;};
const store={};
function layer(key,paint){return store[key]||(store[key]=(()=>{const e=document.createElement('canvas');e.width=W*2;e.height=H*2;const c=e.getContext('2d');c.scale(2,2);c.lineCap=c.lineJoin='round';paint(c);return e;})());}
function closed(pts){const p=new Path2D(),n=pts.length;p.moveTo(...pts[0]);for(let i=0;i<n;i++){const a=pts[(i+n-1)%n],b=pts[i],d=pts[(i+1)%n],e=pts[(i+2)%n];p.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,d[0],d[1]);}p.closePath();return p;}
function blob(x,y,rx,ry,R,j=.08,n=12){return Array.from({length:n},(_,i)=>{const a=i/n*TAU,k=1+(R()-.5)*2*j;return[x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k];});}
// 圓角方細胞的輪廓點
function box(x,y,w,h,R,j=1.6){const k=Math.min(w,h)*.3,q=()=>(R()-.5)*j;return[[x+k,y+q()],[x+w/2,y-1+q()],[x+w-k,y+q()],[x+w,y+k],[x+w+1+q(),y+h/2],[x+w,y+h-k],[x+w-k,y+h+q()],[x+w/2,y+h+1+q()],[x+k,y+h+q()],[x,y+h-k],[x-1+q(),y+h/2],[x,y+k]];}
function rad(c,x,y,r,stops){const g=c.createRadialGradient(x-r*.32,y-r*.4,r*.06,x,y,r*1.15);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;}
function lin(c,x0,y0,x1,y1,stops){const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g;}
// 有厚度的活細胞：投影、體積漸層、內緣陰影、雙層細胞壁、高光
function cell(c,pts,o,inside){const p=closed(pts),xs=pts.map(q=>q[0]),ys=pts.map(q=>q[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),x=(x0+x1)/2,y=(y0+y1)/2,r=Math.max(x1-x0,y1-y0)/2;
  c.save();c.shadowColor=o.shadow||'rgba(3,16,10,.7)';c.shadowBlur=12;c.shadowOffsetY=5;c.fillStyle=o.dark;c.fill(p);c.restore();
  c.fillStyle=rad(c,x,y,r,[o.light,o.mid,o.dark]);c.fill(p);
  c.save();c.clip(p);for(const k of [1,.55]){c.strokeStyle='rgba(10,45,20,.18)';c.lineWidth=14*k;c.stroke(p);}if(inside)inside(x,y,x1-x0,y1-y0);c.restore();
  c.strokeStyle=o.edge;c.lineWidth=(o.wall||2)+1.6;c.stroke(p);c.strokeStyle=o.rim;c.lineWidth=(o.wall||2)*.65;c.stroke(p);
  c.fillStyle='rgba(255,253,235,.26)';c.beginPath();c.ellipse(x-(x1-x0)*.14,y0+(y1-y0)*.16,(x1-x0)*.2,Math.max(1.5,(y1-y0)*.06),-.1,0,TAU);c.fill();return p;}
function chloroplast(c,x,y,r,a){c.save();c.translate(x,y);c.rotate(a);c.fillStyle=rad(c,0,0,r,['#c2f284','#55b238','#1d6324']);c.beginPath();c.ellipse(0,0,r,r*.62,0,0,TAU);c.fill();c.strokeStyle='#174d1f';c.lineWidth=.8;c.stroke();c.strokeStyle='rgba(16,70,26,.55)';for(const k of [-.4,0,.4]){c.beginPath();c.moveTo(r*k,-r*.3);c.lineTo(r*k,r*.3);c.stroke();}c.restore();}
function nucleus(c,x,y,r){c.fillStyle=rad(c,x,y,r,['#eadcf6','#9b78bd','#4d3468']);c.beginPath();c.ellipse(x,y,r,r*.85,.3,0,TAU);c.fill();c.strokeStyle='#432c5c';c.lineWidth=1;c.stroke();c.fillStyle='#3d2756';c.beginPath();c.arc(x+r*.2,y+r*.1,r*.28,0,TAU);c.fill();}
function along(path,u){const L=path.slice(1).map((p,i)=>Math.hypot(p[0]-path[i][0],p[1]-path[i][1])),S=L.reduce((a,b)=>a+b,0);let d=clamp(u)*S,i=0;while(i<L.length-1&&d>L[i])d-=L[i++];const f=L[i]?d/L[i]:0;return[mix(path[i][0],path[i+1][0],f),mix(path[i][1],path[i+1][1],f)];}
function tag(c,D,p,x,y,col,{to,align='left',size=22}={}){c.save();c.font=`700 ${size}px "Noto Sans TC",sans-serif`;const s=D.tr(p),w=c.measureText(s).width+24,h=size+14;let X=align==='right'?x-w:align==='center'?x-w/2:x;X=clamp((X-6)/(W-12-w))*(W-12-w)+6;
  if(to){const sx=Math.max(X+16,Math.min(X+w-16,to[0]));c.lineCap='round';for(const [k,lw] of [['#06110c',5],[col,2.2]]){c.strokeStyle=k;c.lineWidth=lw;c.beginPath();c.moveTo(sx,y+h/2);c.lineTo(...to);c.stroke();}c.fillStyle=col;c.beginPath();c.arc(to[0],to[1],4.5,0,TAU);c.fill();}
  c.beginPath();c.roundRect(X,y,w,h,h/2);c.fillStyle='rgba(5,15,11,.9)';c.fill();c.strokeStyle=col;c.lineWidth=1.8;c.stroke();c.fillStyle=col;c.textAlign='left';c.textBaseline='middle';c.fillText(s,X+12,y+h/2+1);c.restore();}

/* ───────── 蒸散：葉片立體剖面 ───────── */
const VEIN_Y=292,STOMA={x:690,y:506},XY=[[14,276],[330,276],[356,278]];
function leafStill(c){
  const R=rng(5);c.fillStyle=lin(c,0,0,0,H,['#0d2c22','#08160f','#030806']);c.fillRect(0,0,W,H);
  // 後方失焦的葉肉，做出景深
  for(let i=0;i<60;i++){const x=R()*W,y=90+R()*400,r=24+R()*34,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(108,190,92,.17)');g.addColorStop(1,'rgba(108,190,92,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
  // 角質層與上表皮
  c.fillStyle=lin(c,0,46,0,66,['#f4ffd8','#9fcf78']);c.beginPath();c.moveTo(-10,58);for(let x=0;x<=W;x+=60)c.quadraticCurveTo(x+30,44+R()*5,x+60,56);c.lineTo(W+10,70);c.lineTo(-10,70);c.fill();
  for(let x=-8;x<W;){const w=54+R()*26;cell(c,box(x+1,62,w-3,40,R),{light:'#f3ffe9',mid:'#c4e8bb',dark:'#77ae80',edge:'#2f6141',rim:'#e4f7cf',wall:2});x+=w;}
  // 柵狀組織：直立長細胞、葉綠體貼著邊
  for(let x=-6;x<W;){const w=38+R()*9,h=110+R()*24;cell(c,box(x+3,108,w-7,h,R),{light:'#e8fbc4',mid:'#9fd46a',dark:'#3f7f37',edge:'#1f4e25',rim:'#c9ec98',wall:2},(cx,cy,bw,bh)=>{for(let k=0;k<13;k++){const side=k%2?1:-1;chloroplast(c,cx+side*(bw*.3+R()*2),cy-bh*.42+k*bh*.066+R()*5,7.2,side*1.3+R()*.4);}chloroplast(c,cx+R()*6-3,cy+bh*.4,7,.2);});x+=w;}
  // 海綿組織：不規則、彼此留下空氣間隙
  const spongy=[[70,392,52,38],[176,412,46,44],[268,384,40,34],[330,436,54,32],[452,404,50,42],[96,462,44,24],[226,466,56,24],[430,470,42,22],[548,386,44,36],[566,452,52,34],[822,388,56,40],[906,446,50,44],[806,466,40,22],[500,330,38,42],[470,262,40,48],[880,286,42,46],[932,358,34,34]];
  for(const [x,y,rx,ry] of spongy)cell(c,blob(x,y,rx,ry,R,.13),{light:'#ecfcca',mid:'#a6d873',dark:'#4a8a3d',edge:'#24552a',rim:'#d2f0a6',wall:2.2},(cx,cy,bw,bh)=>{for(let k=0;k<11;k++){const a=k/11*TAU+R();chloroplast(c,cx+Math.cos(a)*bw*.36,cy+Math.sin(a)*bh*.34,7,a+1.6);}nucleus(c,cx+R()*10-5,cy+R()*8-4,7);});
  // 葉脈：束鞘細胞包住上方木質部、下方韌皮部
  c.save();c.shadowColor='rgba(2,12,8,.85)';c.shadowBlur=22;c.shadowOffsetY=10;c.fillStyle='#3f6b3c';c.beginPath();c.roundRect(-30,236,420,130,62);c.fill();c.restore();
  for(const y of [240,362]) for(let x=-6;x<356;x+=44)cell(c,blob(x+20,y,23,17,R,.08),{light:'#f4ffd9',mid:'#bfe390',dark:'#6a9c52',edge:'#2f5a2a',rim:'#e2f6bd',wall:1.8});
  for(const y of [262,292]){ // 導管：中空、環紋
    c.save();c.shadowColor='rgba(3,20,28,.8)';c.shadowBlur=8;c.shadowOffsetY=4;c.fillStyle=lin(c,0,y-15,0,y+15,['#d9fbff','#4fb4ca','#12566b','#3f9fb5','#aeeef7']);c.beginPath();c.roundRect(-30,y-15,390,30,6);c.fill();c.restore();
    c.fillStyle='rgba(4,38,52,.5)';c.fillRect(-30,y-9,390,18);
    for(let x=-6;x<352;x+=17){c.strokeStyle='rgba(212,250,255,.75)';c.lineWidth=3;c.beginPath();c.ellipse(x,y,5,14,.18,-Math.PI/2,Math.PI/2);c.stroke();c.strokeStyle='rgba(10,70,90,.6)';c.lineWidth=1.2;c.beginPath();c.ellipse(x+3,y,5,14,.18,-Math.PI/2,Math.PI/2);c.stroke();}
    c.fillStyle='#08333f';c.beginPath();c.ellipse(360,y,6,14,0,0,TAU);c.fill();c.strokeStyle='#c9f7ff';c.lineWidth=2.5;c.stroke();}
  for(const y of [318,338]){ // 篩管：篩板
    c.fillStyle=lin(c,0,y-10,0,y+10,['#ffe9b8','#eaa24a','#8a4f17','#d58e3c','#ffd58f']);c.beginPath();c.roundRect(-30,y-10,388,20,7);c.fill();
    for(let x=40;x<340;x+=74){c.strokeStyle='#6d3a0e';c.lineWidth=4;c.setLineDash([3,3]);c.beginPath();c.moveTo(x,y-9);c.lineTo(x+4,y+9);c.stroke();c.setLineDash([]);}}
  // 下表皮，氣孔位置留空
  for(let x=-8;x<W;){let w=52+R()*22;const gapL=STOMA.x-62,gapR=STOMA.x+62;if(x<gapL&&x+w>gapL-22)w=gapL-x;if(x>=gapL-1&&x<gapR){x=gapR;continue;}cell(c,box(x+1,488,w-3,36,R),{light:'#effde4',mid:'#bde0b2',dark:'#6d9f76',edge:'#2b5a3b',rim:'#dcf3c8',wall:2});x+=w;}
  c.fillStyle=lin(c,0,524,0,534,['#a7d484','#4e7a40']);c.fillRect(-4,524,STOMA.x-54,7);c.fillRect(STOMA.x+54,524,W,7);
}
function guard(c,open){const R=rng(9);for(const side of [-1,1]){const gap=4+open*20,x=STOMA.x+side*(gap+27);
  cell(c,blob(x,STOMA.y,28,27,R,.03,14),{light:'#f0ffc6',mid:'#a4dc62',dark:'#3f8133',edge:'#1d4a22',rim:'#dcf79f',wall:2.4},()=>{for(let k=0;k<6;k++){const a=k+side;chloroplast(c,x+side*4+Math.cos(a)*13,STOMA.y+Math.sin(a*1.7)*14,6.5,a);}});
  c.strokeStyle='#1f5a2a';c.lineWidth=6;c.beginPath();c.arc(x,STOMA.y,25,side<0?-.9:Math.PI-.9,side<0?.9:Math.PI+.9);c.stroke();}}
function transpire(c,s,t,D){
  const rate={baseline:1,wind:1.6,humid:.5,drought:.2}[s.condition],shut=s.condition==='drought',open=shut?0:1;
  c.drawImage(layer('leaf',leafStill),0,0,W,H);c.drawImage(layer('guard'+open,k=>guard(k,open)),0,0,W,H);
  // 木質部裡連成一串的水：一個拉一個
  for(const [row,y] of [[0,262],[1,292]]){const pts=[];for(let i=0;i<9;i++){const x=mod(t*rate*26+i*42+row*21,378)-8;pts.push([x,y+Math.sin(t*3+i*1.7)*1.5]);}
    pts.sort((a,b)=>a[0]-b[0]);c.strokeStyle='rgba(235,252,255,.6)';c.lineWidth=2;c.setLineDash([3,4]);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();c.setLineDash([]);for(const p of pts)D.water(c,p[0],p[1],10);}
  // 出木質部 → 葉肉細胞 → 在細胞表面蒸發 → 空氣間隙 → 氣孔
  const liquid=[[360,280],[408,286],[448,300],[488,324],[512,354],[548,386],[590,412]];
  for(let i=0;i<6;i++){const u=mod(t*rate*.13+i/6),p=along(liquid,u);c.save();c.globalAlpha=ease(u/.08)*ease((1-u)/.08);D.water(c,p[0],p[1],11);c.restore();}
  const out=[[[606,414],[650,398],[700,428],[672,462],[STOMA.x-4,488],[STOMA.x-6,534],[700,590]],[[380,452],[430,444],[500,424],[610,432],[668,476],[STOMA.x,500],[708,540],[786,590]],[[770,388],[730,372],[700,414],[712,462],[STOMA.x+3,496],[STOMA.x-8,538],[640,592]]];
  out.forEach((path,k)=>{for(let i=0;i<4;i++){const u=mod(t*rate*.1+i/4+k*.09);if(shut&&u>.55)continue;const [x,y]=along(path,u);c.save();c.globalAlpha=ease(u/.1)*ease((1-u)/.12)*(shut?ease((.55-u)/.2):1);c.shadowColor='#bdf3ff';c.shadowBlur=9;D.water(c,x+Math.sin(t*2.2+i*3+k)*5,y+Math.cos(t*1.8+i*2+k)*4,8.5);c.restore();}});
  if(!shut){const wind=s.condition==='wind';c.save();c.strokeStyle='rgba(190,235,255,.5)';c.lineWidth=2.5;if(wind)for(let i=0;i<4;i++){const x=mod(t*190+i*260,1100)-100,y=548+i*13;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+40,y-6,x+86,y);c.stroke();}
    if(s.condition==='humid'){const R=rng(3);for(let i=0;i<46;i++){const x=560+R()*280,y=536+R()*58+Math.sin(t+i)*3;c.globalAlpha=.35;D.water(c,x,y,4.5);}}c.restore();}
  tag(c,D,['葉的立體剖面（示意）','Leaf cutaway (model)'],12,8,'#f2ecd9');
  tag(c,D,['上表皮','Upper epidermis'],948,8,'#d9f5c4',{align:'right',to:[880,82]});
  tag(c,D,['柵狀組織','Palisade layer'],560,8,'#c9ec98',{align:'center',to:[560,132]});
  tag(c,D,['木質部：水一個拉一個','Xylem: water pulls water'],12,190,'#8fe4f7',{to:[110,262]});
  tag(c,D,['韌皮部','Phloem'],12,392,'#ffc774',{to:[60,338]});
  tag(c,D,['在葉肉細胞表面蒸發','Evaporates from cell surfaces'],948,230,'#bdf3ff',{align:'right',to:[628,414]});
  tag(c,D,['空氣間隙','Air space'],370,536,'#c9ded0',{align:'center',to:[385,455]});
  tag(c,D,shut?['保衛細胞靠攏：氣孔關閉','Guard cells close the stoma']:['氣孔：水蒸氣出去','Stoma: vapour leaves'],948,546,shut?'#ffb4a8':'#fde68a',{align:'right',to:[STOMA.x+40,516]});
  tag(c,D,{baseline:['基準','Reference'],wind:['風強：散得快','Wind: faster'],humid:['濕度高：散得慢','Humid: slower'],drought:['缺水：幾乎停','Water stress: nearly stops']}[s.condition],12,546,'#f2ecd9');
}

/* ───────── 根毛吸水 ───────── */
// 三根根毛：和表皮細胞是同一顆細胞，一個外框畫到底
const HAIRS=[{y:150,tip:828,bend:-10},{y:300,tip:902,bend:16},{y:450,tip:790,bend:2}];
const BODY=[214,330];
function hairPath(h){const [a,b]=BODY,y=h.y,e=h.tip,m=y+h.bend;return new Path2D(`M${a} ${y-58}Q${a} ${y-68} ${a+12} ${y-68}H${b-12}Q${b} ${y-68} ${b} ${y-52}C${b+4} ${y-22} ${b+30} ${y-19} ${b+78} ${y-18}C${b+220} ${y-30} ${e-150} ${m-10} ${e-24} ${m-17}C${e+14} ${m-17} ${e+14} ${m+19} ${e-24} ${m+19}C${e-150} ${m+28} ${b+220} ${y+8} ${b+78} ${y+18}C${b+30} ${y+19} ${b+4} ${y+22} ${b} ${y+52}Q${b} ${y+68} ${b-12} ${y+68}H${a+12}Q${a} ${y+68} ${a} ${y+58}Z`);}
const mid=(h,x)=>h.y+h.bend*ease((x-BODY[1]-120)/(h.tip-BODY[1]-140));
function crumb(c,x,y,rx,ry,R){const pts=Array.from({length:8},(_,i)=>{const a=i/8*TAU,k=.75+R()*.45;return[x+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k];}),p=closed(pts);
  c.strokeStyle='rgba(92,196,232,.5)';c.lineWidth=9;c.stroke(p);c.strokeStyle='rgba(205,244,255,.55)';c.lineWidth=1.4;c.save();c.translate(x,y);c.scale(1+4.5/rx,1+4.5/ry);c.translate(-x,-y);c.stroke(p);c.restore();
  const col=[['#c9a179','#855c39','#3c2515'],['#b9aa98','#77685a','#342b23'],['#d6b27c','#9a7440','#4a3418']][Math.floor(R()*3)];
  c.fillStyle=rad(c,x,y,Math.max(rx,ry),col);c.fill(p);c.save();c.clip(p);for(let i=0;i<14;i++){c.fillStyle=i%2?'rgba(255,225,180,.3)':'rgba(35,18,8,.35)';c.beginPath();c.arc(x+(R()-.5)*rx*1.7,y+(R()-.5)*ry*1.7,.8+R()*2.2,0,TAU);c.fill();}c.restore();}
function rootStill(c,damaged,salty){
  const R=rng(21);c.fillStyle=lin(c,0,0,W,H,['#2b1b10','#190f09','#0e0805']);c.fillRect(0,0,W,H);
  for(let i=0;i<900;i++){c.fillStyle=['rgba(170,120,76,.18)','rgba(0,0,0,.28)','rgba(120,150,120,.12)'][i%3];c.beginPath();c.arc(R()*W,R()*H,1+R()*4,0,TAU);c.fill();}
  // 土壤顆粒與包住顆粒的水膜（避開根毛）
  for(const [x,y,rx,ry] of [[402,78,34,24],[506,86,52,30],[640,70,36,26],[760,80,58,34],[916,96,46,40],[392,225,30,26],[486,222,46,30],[610,238,34,26],[716,214,52,32],[870,205,40,30],[418,376,40,28],[540,368,30,24],[660,388,56,32],[806,372,36,28],[922,392,42,36],[452,528,48,34],[590,540,34,26],[716,520,52,36],[872,520,58,38],[948,278,30,40],[896,28,40,24],[352,560,34,26]])crumb(c,x,y,rx,ry,R);
  // 根的內部：木質部導管
  c.fillStyle=lin(c,0,0,214,0,['#5c4a2c','#8d7548','#6a5430']);c.fillRect(0,0,214,H);
  c.fillStyle=lin(c,10,0,58,0,['#0f5266','#8fe0f0','#d9fbff','#3b9db4','#0d4456']);c.fillRect(10,-5,48,H+10);
  c.fillStyle='rgba(5,45,60,.45)';c.fillRect(19,-5,30,H+10);
  for(let y=4;y<H;y+=24){c.strokeStyle='rgba(224,252,255,.8)';c.lineWidth=4;c.beginPath();c.ellipse(34,y,23,6,0,0,Math.PI);c.stroke();}
  // 皮層細胞
  for(let col=0;col<2;col++)for(let i=-1;i<8;i++){const x=64+col*74,y=i*86+col*40+6;cell(c,box(x,y,70,80,R,3),{light:'#fff6da',mid:'#e8cd94',dark:'#a5824a',edge:'#5f4420',rim:'#f8e6b8',wall:2.2},(cx,cy)=>{c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.ellipse(cx+4,cy+6,22,26,0,0,TAU);c.fill();nucleus(c,cx-18,cy-22,8);});}
  // 表皮細胞（根毛之間）
  for(const y of [-6,225,375,525])cell(c,box(BODY[0]+2,y,BODY[1]-BODY[0]-6,y<0?84:y>500?80:6,R),{light:'#fff3d2',mid:'#e6c78c',dark:'#a07c46',edge:'#5f4420',rim:'#f8e6b8',wall:2.2},(cx,cy,w,h)=>{if(h>40)nucleus(c,cx-18,cy,9);});
  // 根毛
  for(const h of HAIRS){
    if(damaged){const stub=new Path2D(`M${BODY[0]} ${h.y-58}Q${BODY[0]} ${h.y-68} ${BODY[0]+12} ${h.y-68}H${BODY[1]-12}Q${BODY[1]} ${h.y-68} ${BODY[1]} ${h.y-52}Q${BODY[1]+10} ${h.y} ${BODY[1]} ${h.y+52}Q${BODY[1]} ${h.y+68} ${BODY[1]-12} ${h.y+68}H${BODY[0]+12}Q${BODY[0]} ${h.y+68} ${BODY[0]} ${h.y+58}Z`);
      c.save();c.setLineDash([8,8]);c.strokeStyle='rgba(255,226,180,.4)';c.lineWidth=2;c.stroke(hairPath(h));c.restore();c.fillStyle=rad(c,272,h.y,70,['#fff3d2','#e6c78c','#9a7542']);c.fill(stub);c.strokeStyle='#5f4420';c.lineWidth=4;c.stroke(stub);nucleus(c,256,h.y+6,13);continue;}
    const p=hairPath(h);c.save();c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=16;c.shadowOffsetY=8;c.fillStyle='#8a6c3e';c.fill(p);c.restore();
    c.fillStyle=lin(c,0,h.y-36,0,h.y+36,['#fffaea','#f1d9a4','#c9a466']);c.fill(p);
    c.save();c.clip(p);
    // 大液泡與細胞質顆粒
    c.fillStyle=salty?'rgba(190,226,240,.35)':'rgba(190,226,240,.62)';const v=new Path2D();v.moveTo(240,h.y-30);v.bezierCurveTo(330,h.y-44,300,h.y-7,420,h.y-8);v.bezierCurveTo(560,h.y-16,h.tip-170,mid(h,h.tip-170)-7,h.tip-70,mid(h,h.tip)-6);v.bezierCurveTo(h.tip-40,mid(h,h.tip)+10,h.tip-200,mid(h,h.tip-200)+14,420,h.y+8);v.bezierCurveTo(300,h.y+8,330,h.y+44,240,h.y+34);v.closePath();c.fill(v);c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.4;c.stroke(v);
    for(let i=0;i<150;i++){const x=220+R()*(h.tip-220),y=mid(h,x)+(R()-.5)*(x<330?110:30);c.fillStyle=['#e9b96a','#c98f58','#fff2c4'][i%3];c.beginPath();c.arc(x,y,1+R()*1.8,0,TAU);c.fill();}
    c.restore();
    c.strokeStyle='#6a4a20';c.lineWidth=4.5;c.stroke(p);c.strokeStyle='#ffeab8';c.lineWidth=1.8;c.stroke(p);
    c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=3;c.beginPath();c.moveTo(440,h.y-17);c.quadraticCurveTo((440+h.tip)/2,mid(h,(440+h.tip)/2)-19,h.tip-60,mid(h,h.tip)-11);c.stroke();
    nucleus(c,262,h.y+2,15);
  }
  if(salty){for(let i=0;i<190;i++){const x=345+R()*600,y=10+R()*580;if(HAIRS.some(h=>Math.abs(y-mid(h,x))<32&&x<h.tip+20))continue;c.save();c.translate(x,y);c.rotate(R()*TAU);c.fillStyle='rgba(235,244,255,.85)';c.fillRect(-3.5,-3.5,7,7);c.fillStyle='rgba(150,170,200,.8)';c.fillRect(0,0,3.5,3.5);c.restore();}}
}
// 跨膜點：根毛上下兩面與尖端（受損時只剩表皮表面）
function sites(damaged){const out=[];if(damaged){for(const h of HAIRS)for(const d of [-38,0,38])out.push([BODY[1]+3,h.y+d,1,0]);return out;}
  for(const h of HAIRS){for(const f of [.1,.34,.58,.82]){const x=mix(BODY[1]+70,h.tip-30,f);out.push([x,mid(h,x)-20,0,-1],[x+38,mid(h,x+38)+21,0,1]);}out.push([h.tip+6,h.y+h.bend,1,0]);}return out;}
function root(c,s,t,D){
  const damaged=s.hairs==='damaged',salty=s.soil==='salty';
  c.drawImage(layer(`root${+damaged}${+salty}`,k=>rootStill(k,damaged,salty)),0,0,W,H);
  sites(damaged).forEach((p,i)=>{const phase=mod(t*.3+i*.618),q=salty?phase:1-phase,far=44,near=-9,d=mix(near,far,q),side=Math.sin(i*2.7+phase*3)*7;c.save();c.globalAlpha=Math.pow(Math.sin(Math.PI*phase),.4);D.water(c,p[0]+p[2]*d-p[3]*side*q,p[1]+p[3]*d+p[2]*side*q,9.5);c.restore();});
  // 進到細胞後橫越皮層，再進導管往上送
  if(!salty)for(const h of HAIRS){if(!damaged)for(let i=0;i<5;i++){const u=mod(t*.085+i/5),x=mix(h.tip-60,330,u);c.save();c.globalAlpha=.9*ease(u/.1)*ease((1-u)/.1);D.water(c,x,mid(h,x),7.5);c.restore();}
    for(let i=0;i<(damaged?1:3);i++){const u=mod(t*.16+i/(damaged?1:3)),x=mix(206,36,u);c.save();c.globalAlpha=ease(u/.1)*ease((1-u)/.08);D.water(c,x,h.y+Math.sin(u*9)*7,8.5);c.restore();}}
  for(let i=0;i<(damaged?3:8);i++){const n=damaged?3:8,u=mod(t*(salty?.03:.11)+i/n);D.water(c,34,mix(H+12,-12,u),10);}
  tag(c,D,['木質部導管：往上送','Xylem: up to the shoot'],12,8,'#8fe4f7');
  tag(c,D,['皮層','Cortex'],136,552,'#f3d99a',{align:'center'});
  tag(c,D,['表皮細胞','Epidermal cell'],300,14,'#f8e6b8',{to:[282,HAIRS[0].y-52]});
  tag(c,D,damaged?['根毛斷了（虛線是原本位置）','Hairs lost (dashed outline)']:['根毛：同一顆細胞伸出去','Hair: part of the same cell'],948,150,'#ffeab8',{align:'right',to:damaged?[640,HAIRS[1].y-20]:[700,mid(HAIRS[1],700)-16]});
  tag(c,D,['細胞核留在本體','Nucleus stays in the body'],345,546,'#e3cdf5',{to:[262,HAIRS[2].y+6]});
  tag(c,D,['土壤顆粒外的水膜','Water film on soil'],948,546,'#9fe0fb',{align:'right',to:[860,506]});
  if(salty)tag(c,D,['外液過濃：水往外跑','Concentrated: water moves out'],948,14,'#ffb4a8',{align:'right'});
}

/* ───────── 共用：管子、葉、土 ───────── */
function bg(c,soilY){c.fillStyle=lin(c,0,0,0,H,['#123529','#0a1d15','#040a07']);c.fillRect(0,0,W,H);const R=rng(31);
  for(let i=0;i<34;i++){const x=R()*W,y=R()*(soilY||H),r=20+R()*50,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba(120,190,100,.13)');g.addColorStop(1,'rgba(120,190,100,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}
  if(soilY){c.fillStyle=lin(c,0,soilY,0,H,['#4a2f1c','#23150c','#100904']);c.beginPath();c.moveTo(0,soilY+8);for(let x=0;x<=W;x+=80)c.quadraticCurveTo(x+40,soilY-10+R()*14,x+80,soilY+6);c.lineTo(W,H);c.lineTo(0,H);c.fill();
    for(let i=0;i<520;i++){const x=R()*W,y=soilY+10+R()*(H-soilY);c.fillStyle=['rgba(186,136,88,.4)','rgba(0,0,0,.35)','rgba(140,110,80,.35)'][i%3];c.beginPath();c.arc(x,y,1+R()*4.5,0,TAU);c.fill();}}}
function pipe(c,pts,w,stops){const p=new Path2D();pts.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));c.lineCap=c.lineJoin='round';
  stops.forEach((col,i)=>{const k=i/(stops.length-1);c.strokeStyle=col;c.lineWidth=w*(1-k*.82);c.save();c.translate(-w*.16*k,-w*.1*k);c.stroke(p);c.restore();});}
const GREEN=['#1f4a22','#3c7a32','#72ad4a','#bfe58c'],ROOT=['#7a5c34','#b9965e','#e6cc97','#fff3d2'],BLUE=['#0c4556','#2a8ba4','#7fd6e6','#e4fdff'],ORANGE=['#6d3b0c','#c57a22','#f4b45c','#fff0cc'];
function leafShape(c,x,y,len,ang,w,seed){const R=rng(seed);c.save();c.translate(x,y);c.rotate(ang);
  const p=new Path2D();p.moveTo(0,0);p.bezierCurveTo(len*.2,-w*1.05,len*.7,-w*.95,len,0);p.bezierCurveTo(len*.72,w*.95,len*.22,w*1.05,0,0);
  c.save();c.shadowColor='rgba(0,14,6,.75)';c.shadowBlur=16;c.shadowOffsetY=8;c.fillStyle='#2c6128';c.fill(p);c.restore();c.fillStyle=lin(c,0,-w,0,w,['#b4e07a','#62a743','#2b6327']);c.fill(p);
  c.save();c.clip(p);for(let i=0;i<260;i++){c.fillStyle=i%2?'rgba(225,255,160,.17)':'rgba(10,60,20,.2)';c.beginPath();c.arc(R()*len,(R()-.5)*w*2,1+R()*2.6,0,TAU);c.fill();}c.restore();
  c.strokeStyle='#245020';c.lineWidth=2;c.stroke(p);
  c.strokeStyle='#d8f2a8';c.lineWidth=4;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(len*.5,-w*.1,len*.95,0);c.stroke();c.lineWidth=1.8;
  for(let i=1;i<6;i++){const u=i/6.4;for(const s of [-1,1]){c.beginPath();c.moveTo(len*u,-w*.05*Math.sin(u*3));c.quadraticCurveTo(len*(u+.11),s*w*.3,len*(u+.19),s*w*.66*Math.sin(u*2.4+.5));c.stroke();}}c.restore();}
function sugars(c,D,path,t,n,size){for(let i=0;i<n;i++){const u=mod(t*.11+i/n),p=along(path,u);c.save();c.globalAlpha=ease(u/.06)*ease((1-u)/.06);D.sugar(c,p[0],p[1],size);c.restore();}}
function waters(c,D,path,t,n,size){for(let i=0;i<n;i++){const u=mod(t*.1+i/n),p=along(path,u);c.save();c.globalAlpha=ease(u/.05)*ease((1-u)/.05);D.water(c,p[0],p[1],size);c.restore();}}

/* ───────── 糖送去哪裡：篩管放大 ───────── */
function sieveStill(c,fromLeaf){bg(c,492);const R=rng(43);
  // 木質部（旁邊、淡）與伴細胞
  c.save();c.globalAlpha=.55;pipe(c,[[372,70],[372,530]],46,BLUE);for(let y=86;y<520;y+=20){c.strokeStyle='#d8fbff';c.lineWidth=3;c.beginPath();c.ellipse(372,y,21,6,0,0,Math.PI);c.stroke();}c.restore();
  for(let i=0;i<5;i++)cell(c,box(538,84+i*88,62,82,R,2),{light:'#f6ffd9',mid:'#bfe48c',dark:'#63974a',edge:'#2f5a28',rim:'#e4f8b8',wall:2},(x,y)=>nucleus(c,x+4,y,12));
  // 篩管：一節一節，節間是篩板
  c.save();c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=20;c.shadowOffsetY=8;c.fillStyle='#8a5016';c.beginPath();c.roundRect(428,70,104,460,26);c.fill();c.restore();
  c.fillStyle=lin(c,428,0,532,0,['#a8661c','#f0ae55','#ffe6b6','#eda446','#8a4f12']);c.beginPath();c.roundRect(428,70,104,460,26);c.fill();
  c.fillStyle='rgba(84,42,6,.55)';c.beginPath();c.roundRect(442,76,76,448,18);c.fill();
  for(let y=170;y<500;y+=106){c.fillStyle=lin(c,0,y-9,0,y+9,['#ffe9b8','#d8912f','#8a5016']);c.beginPath();c.ellipse(480,y,40,10,0,0,TAU);c.fill();c.fillStyle='#4a2606';for(let k=0;k<14;k++){c.beginPath();c.arc(480+Math.cos(k*2.4)*(8+k*1.9),y+Math.sin(k*2.4)*(2+k*.4),3,0,TAU);c.fill();}}
  // 上下兩端的器官
  if(fromLeaf){pipe(c,[[428,104],[330,96],[276,110]],13,ORANGE);leafShape(c,290,112,250,Math.PI+.06,76,3);
    pipe(c,[[480,524],[480,548]],40,ROOT);for(const [a,b,d,e] of [[480,540,330,588],[480,540,620,586],[480,546,470,598],[470,536,240,560],[492,536,720,566]]){pipe(c,[[a,b],[(a+d)/2,b+(e-b)*.2],[d,e]],17,ROOT);for(let i=1;i<7;i++){const x=mix(a,d,i/7),y=mix(b,e,i/7);pipe(c,[[x,y],[x+(R()-.5)*60,y+10+R()*30]],4,ROOT);}}}
  else{pipe(c,[[480,76],[470,46],[430,34]],16,GREEN);leafShape(c,436,36,120,Math.PI+.25,34,5);leafShape(c,486,40,110,-.35,30,6);leafShape(c,478,46,70,-1.5,20,7);
    const p=new Path2D('M414 512C420 486 540 486 546 512C560 548 510 586 484 600C452 590 402 552 414 512Z');c.fillStyle=rad(c,480,536,80,['#ffd9a0','#e9833a','#9c4612']);c.fill(p);c.strokeStyle='#7a3a10';c.lineWidth=2.5;c.stroke(p);
    for(let i=0;i<9;i++){c.strokeStyle='rgba(120,50,10,.6)';c.beginPath();const y=512+i*9;c.moveTo(428+i*4,y);c.quadraticCurveTo(455,y+5,470,y);c.stroke();}
    for(const [a,b] of [[-70,20],[80,30],[-40,48],[52,52]])pipe(c,[[480+a*.3,548],[480+a,552+b]],5,ROOT);}
}
function sugarRoute(c,s,t,D){const leaf=s.case==='leaf';c.drawImage(layer('sieve'+leaf,k=>sieveStill(k,leaf)),0,0,W,H);
  const path=leaf?[[280,110],[336,96],[430,108],[480,140],[480,536]]:[[480,556],[480,120],[472,52],[430,36]];sugars(c,D,path,t,9,11);
  tag(c,D,leaf?['成熟葉：做糖（供應）','Mature leaf: source']:['新芽：要糖（需求）','New shoot: sink'],14,leaf?214:14,'#fde68a',leaf?{to:[150,150]}:{to:[356,28]});
  tag(c,D,leaf?['根：用糖、存糖（需求）','Root: sink']:['儲藏根：放糖出來（供應）','Storage root: source'],14,546,'#fde68a',{to:[leaf?340:430,leaf?574:540]});
  tag(c,D,['韌皮部的篩管','Phloem sieve tube'],948,150,'#ffc774',{align:'right',to:[522,200]});
  tag(c,D,['篩板：糖水穿過小孔','Sieve plate'],948,258,'#ffe6b6',{align:'right',to:[516,276]});
  tag(c,D,['伴細胞','Companion cell'],948,390,'#d9f5a8',{align:'right',to:[598,390]});
  tag(c,D,['旁邊是木質部','Xylem beside it'],14,330,'#8fe4f7',{to:[352,340]});
  D.hit(420,70,120,460,'case',leaf?'root':'leaf');
}

/* ───────── 整株植物 ───────── */
const WX=[[300,540],[318,470],[330,430],[330,330],[326,220],[318,140]];
function plantStill(c){bg(c,438);const R=rng(61);
  // 根：中央肥大的儲藏根加側根
  for(const [a,b,d,e,w] of [[330,478,150,556,18],[336,486,540,548,18],[330,520,210,590,13],[334,524,470,592,13],[320,460,100,492,11],[344,462,580,488,11]]){pipe(c,[[a,b],[mix(a,d,.55),mix(b,e,.3)],[d,e]],w,ROOT);for(let i=2;i<9;i++){const x=mix(a,d,i/9),y=mix(b,e,i/9)-4;pipe(c,[[x,y],[x+(R()-.5)*56,y+6+R()*30]],3.5,ROOT);}}
  const tap=new Path2D('M296 432C300 420 364 420 368 432C386 470 356 540 332 582C310 540 278 470 296 432Z');c.fillStyle=rad(c,330,478,90,['#ffe0ac','#e08a42','#94430f']);c.fill(tap);c.strokeStyle='#743608';c.lineWidth=2.5;c.stroke(tap);
  // 葉柄與葉
  pipe(c,[[326,296],[270,262],[216,250]],15,GREEN);pipe(c,[[332,236],[392,196],[440,186]],13,GREEN);pipe(c,[[332,370],[392,350],[436,348]],12,GREEN);
  leafShape(c,224,252,208,Math.PI+.2,70,11);leafShape(c,430,188,168,-.22,58,12);leafShape(c,428,348,140,.16,44,13);
  leafShape(c,318,142,104,-2.45,32,14);leafShape(c,320,140,110,-.8,32,15);leafShape(c,318,136,74,-1.6,22,16);
  // 莖：半透明外皮，裡面兩條路
  pipe(c,[[330,434],[330,330],[326,220],[318,140]],54,GREEN);
  c.fillStyle='rgba(8,34,16,.55)';c.beginPath();c.moveTo(310,434);c.lineTo(310,240);c.lineTo(308,156);c.lineTo(336,156);c.lineTo(346,240);c.lineTo(348,434);c.closePath();c.fill();
  pipe(c,[[320,470],[318,430],[318,240],[316,160]],11,BLUE);pipe(c,[[340,470],[341,430],[339,240],[328,160]],11,ORANGE);
}
function wholePlant(c,s,t,D){c.drawImage(layer('plant',plantStill),0,0,W,H);
  const water=[[150,556],[260,510],[318,470],[318,296],[262,262],[120,224]],down=[[120,232],[262,268],[340,310],[341,470],[332,552]],up=[[332,556],[341,460],[339,240],[328,160],[318,120]];
  if(s.path==='water'){waters(c,D,water,t,11,10);waters(c,D,[[318,296],[318,236],[392,196],[540,152]],t+2,5,9);for(let i=0;i<5;i++){const u=mod(t*.18+i/5);c.save();c.globalAlpha=(1-u)*.8;D.water(c,108+i*34+u*14,206-u*92,8);c.restore();}}
  else sugars(c,D,s.path==='sugarDown'?down:up,t,8,10);
  if(s.path==='sugarDown')sugars(c,D,[[520,166],[392,200],[340,240],[340,340]],t+3,4,10);
  const steps=s.path==='water'?[['根毛吸水','Root uptake'],['木質部往上','Up the xylem'],['葉面蒸散','Transpiration']]:s.path==='sugarDown'?[['成熟葉做糖','Leaves make sugar'],['韌皮部往下','Down the phloem'],['根使用或儲藏','Roots use or store']]:[['儲藏根放出糖','Stores release sugar'],['韌皮部往上','Up the phloem'],['新芽長大','Shoots grow']];
  const col=s.path==='water'?'#8fe4f7':'#fde68a',pos=s.path==='water'?[[470,520],[470,388],[470,60]]:s.path==='sugarDown'?[[470,60],[470,388],[470,520]]:[[470,520],[470,388],[470,60]],to=s.path==='water'?[[240,520],[318,388],[180,190]]:s.path==='sugarDown'?[[150,228],[341,388],[334,520]]:[[336,520],[340,388],[320,130]];
  steps.forEach((p,i)=>tag(c,D,[`${i+1}　${p[0]}`,`${i+1}  ${p[1]}`],pos[i][0]+150,pos[i][1],col,{to:to[i],size:26}));
  tag(c,D,['藍管：木質部（水）','Blue: xylem (water)'],948,250,'#8fe4f7',{align:'right'});tag(c,D,['橘管：韌皮部（糖）','Orange: phloem (sugar)'],948,300,'#ffc774',{align:'right'});
}

/* ───────── 紅色染液：莖的立體切塊 ───────── */
function stemStill(c,red){bg(c);const R=rng(71),cx=640,top=150,bot=500,rx=190,ry=70;
  const E=(a,k=1,y=top)=>[cx+Math.cos(a)*rx*k,y+Math.sin(a)*ry*k];
  const side=new Path2D();side.moveTo(cx-rx,top);side.lineTo(cx-rx,bot);side.ellipse(cx,bot,rx,ry,0,Math.PI,0,true);side.lineTo(cx+rx,top);side.closePath();
  c.save();c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=30;c.shadowOffsetY=14;c.fillStyle='#3d7030';c.fill(side);c.restore();c.fillStyle=lin(c,cx-rx,0,cx+rx,0,['#2a5522','#7db455','#b9e287','#5d9440','#234a1d']);c.fill(side);
  for(let i=0;i<70;i++){const x=cx-rx+R()*rx*2,y=top+30+R()*(bot-top);c.strokeStyle='rgba(225,255,180,.3)';c.lineWidth=1.2;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+10+R()*30);c.stroke();}
  // 剖開的正面
  const face=new Path2D();face.moveTo(cx-166,top+18);face.lineTo(cx-166,bot+22);face.quadraticCurveTo(cx,bot+66,cx+166,bot+22);face.lineTo(cx+166,top+18);face.closePath();
  c.fillStyle='#d8d9a0';c.fill(face);c.save();c.clip(face);
  const column=(x0,x1,cw,ch,cols,edge)=>{for(let x=x0,k=0;x<x1;x+=cw,k++)for(let y=top-20+(k%2)*ch/2;y<bot+70;y+=ch){const p=new Path2D();p.roundRect(x+.5,y+.5,cw-1,ch-1,Math.min(cw,ch)*.34);c.fillStyle=cols[Math.floor(R()*cols.length)];c.fill(p);c.strokeStyle=edge;c.lineWidth=1;c.stroke(p);}};
  column(cx-166,cx-140,13,30,['#b5da80','#a2cc6e'],'#5c8a3c');column(cx+140,cx+166,13,30,['#b5da80','#a2cc6e'],'#5c8a3c');
  column(cx-62,cx+62,21,23,['#fffaea','#f6ecc8','#eee1b4'],'#c4ac6c');
  for(const d of [-1,1]){const xo=cx+d*124,xi=cx+d*86;column(xo-14,xo+14,7,46,['#f7c27a','#e9a44e','#ffd497'],'#8a5416');
    for(const [off,w] of [[-17,14],[0,17],[18,13]]){const x=xi+off;pipe(c,[[x,top-10],[x,bot+70]],w,red?['#6d0b10','#c22620','#ee6a55','#ffd0c4']:BLUE);for(let y=top;y<bot+60;y+=15){c.strokeStyle=red?'rgba(255,215,200,.75)':'rgba(225,253,255,.75)';c.lineWidth=2.2;c.beginPath();c.ellipse(x,y,w*.46,4,0,0,Math.PI);c.stroke();}}}
  c.restore();c.strokeStyle='#3b6a2a';c.lineWidth=2.5;c.stroke(face);
  // 上方橫切面
  const disc=new Path2D();disc.ellipse(cx,top,rx,ry,0,0,TAU);c.fillStyle='#5f9a41';c.fill(disc);
  c.save();c.translate(cx,top);c.scale(1,ry/rx);
  const inner=new Path2D();inner.arc(0,0,rx-14,0,TAU);c.fillStyle='#d9cf95';c.fill(inner);c.save();c.clip(inner);
  for(let y=-rx,row=0;y<rx;y+=19,row++)for(let x=-rx+(row%2)*10;x<rx;x+=21)cell(c,blob(x,y,10.5,10.5,R,.14,7),{light:'#fffdf0',mid:'#f3e6b8',dark:'#d3b874',edge:'#b0934e',rim:'#fff3cc',wall:.8,shadow:'rgba(0,0,0,0)'});c.restore();
  for(let i=0;i<12;i++){const a=i/12*TAU+.26;c.save();c.rotate(a);cell(c,blob(150,0,24,19,R,.06,10),{light:'#ffe2b0',mid:'#f0a94f',dark:'#a8641c',edge:'#7a460e',rim:'#ffd9a0',wall:2});
    for(const [x,y,r] of [[116,-10,11],[114,11,10],[99,0,9],[129,1,9]]){c.fillStyle=red?'#c9261f':'#4cc1d8';c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle=red?'#ff9d8c':'#d9fbff';c.lineWidth=3;c.stroke();c.fillStyle=red?'#5c070b':'#093c4c';c.beginPath();c.arc(x+1,y+1,r*.45,0,TAU);c.fill();}c.restore();}
  c.restore();c.strokeStyle='#d6efac';c.lineWidth=4;c.stroke(disc);
}
function celery(c,s,t,D,flask){
  const done=s.step>=4,rise=s.step<2?0:done?1:clamp((t-s.start)/8);
  c.drawImage(layer('stem0',k=>stemStill(k,false)),0,0,W,H);
  if(rise>0){c.save();c.beginPath();c.rect(0,done?0:566-rise*416,W,H);c.clip();c.drawImage(layer('stem1',k=>stemStill(k,true)),0,0,W,H);c.restore();}
  if(s.step>=3)for(const d of [-1,1])waters(c,D,[[640+d*86,520],[640+d*86,176]],t+d,5,8);
  if(flask)D.image(c,flask,30,55,260,500);
  tag(c,D,['金魚草：切莖浸紅色液','Snapdragon stem in red dye'],14,12,'#f2ecd9');
  tag(c,D,['橫切面：維管束排成一圈','Cross section: ring of bundles'],640,12,'#d9f5a8',{align:'center',to:[640+120,128]});
  tag(c,D,['木質部（內側）','Xylem: inside'],948,292,done||rise>0?'#ffb4a8':'#8fe4f7',{align:'right',to:[640+86,330]});
  tag(c,D,['韌皮部（外側）','Phloem: outside'],948,388,'#ffc774',{align:'right',to:[640+124,412]});
  tag(c,D,['髓','Pith'],640,330,'#f6ecc8',{align:'center'});
  tag(c,D,['染液走木質部，不是整根都紅','Dye follows the xylem only'],640,552,'#fde68a',{align:'center'});
}

/* ───────── 移植比較：三株一樣的苗 ───────── */
function seedlingStill(c){bg(c,398);for(let i=0;i<3;i++){const cx=167+i*313,R=rng(90),hairs=i===0,leaves=i===2?2:6;
  if(i){c.fillStyle='rgba(255,255,255,.1)';c.fillRect(10+i*313,0,2,H);}
  // 主根、側根、根毛
  const roots=[[cx,430,cx-96,452],[cx,436,cx+98,462],[cx,462,cx-80,500],[cx,468,cx+84,508],[cx,496,cx-38,532],[cx,498,cx+42,538]];
  pipe(c,[[cx,392],[cx,540]],13,ROOT);
  for(const [a,b,d,e] of roots){pipe(c,[[a,b],[mix(a,d,.55),mix(b,e,.35)],[d,e]],8,ROOT);
    if(hairs){c.strokeStyle='rgba(255,240,200,.8)';c.lineWidth=1.3;for(let k=1;k<15;k++){const u=k/15,x=mix(a,d,u),y=mix(b,e,u)-(1-u)*u*8;for(const side of [-1,1]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(R()-.5)*8,y+side*9,x+(R()-.5)*14,y+side*(13+R()*7));c.stroke();}}}}
  pipe(c,[[cx,398],[cx,280],[cx-3,150]],17,GREEN);
  const set=[[190,-1,106,35],[212,1,110,36],[262,-1,112,38],[284,1,108,37],[336,-1,96,32],[356,1,92,31]].slice(0,leaves);
  set.forEach(([y,d,len,w],k)=>{pipe(c,[[cx,y+24],[cx+d*24,y+6]],6,GREEN);leafShape(c,cx+d*22,y+7,len,d>0?-.3:Math.PI+.3,w,100+k);});
  leafShape(c,cx-3,154,48,-2.2,15,120);leafShape(c,cx-3,154,48,-.9,15,121);
}}
function transplant(c,s,t,D){c.drawImage(layer('seedling',seedlingStill),0,0,W,H);
  [['根毛完整','Intact root hairs'],['根毛受損','Hairs lost'],['受損＋剪葉','Hairs lost, less leaf']].forEach((p,i)=>{const cx=167+i*313,id=['before','after','lessLeaf'][i],hairs=i===0,leaves=i===2?2:6,on=s.compare===id;
    for(let j=0;j<(hairs?10:3);j++){const d=j%2?-1:1,u=mod(t*.22+j*.618),x=mix(cx+d*(96-(j%3)*24),cx+d*8,u),y=mix(450+(j%4)*24,440+(j%4)*20,u);c.save();c.globalAlpha=Math.sin(Math.PI*u);D.water(c,x,y,8.5);c.restore();}
    waters(c,D,[[cx,500],[cx,398],[cx,280],[cx-3,160]],t*(hairs?1:.45),hairs?7:2,8);
    [[190,-1],[212,1],[262,-1],[284,1],[336,-1],[356,1]].slice(0,leaves).forEach(([y,d],j)=>{const u=mod(t*.2+j*.618);c.save();c.globalAlpha=Math.sin(Math.PI*u)*.9;D.water(c,cx+d*(96+u*26),y-18-u*52,7.5);c.restore();});
    if(on){c.save();c.strokeStyle='#fde047';c.lineWidth=3;c.shadowColor='#fde047';c.shadowBlur=14;c.beginPath();c.roundRect(14+i*313,60,305,534,18);c.stroke();c.restore();}
    tag(c,D,p,cx,12,on?'#fde047':'#d9f5c4',{align:'center'});
    tag(c,D,[['供水跟得上失水','Balanced'],['供水不足，易萎蔫','Wilting risk'],['失水減少','Less water loss']][i],cx,552,i===1?'#ffb4a8':'#8fe4f7',{align:'center'});
    D.hit(14+i*313,10,305,110,'compare',id);
  });
}
/* ───────── 莖的橫切與縱切（正面） ───────── */
function sectionStill(c){bg(c);const R=rng(77),cx=250,cy=312;
  c.save();c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=26;c.shadowOffsetY=12;c.fillStyle='#4f8a36';c.beginPath();c.arc(cx,cy,210,0,TAU);c.fill();c.restore();
  for(let i=0;i<64;i++){const a=i/64*TAU;cell(c,blob(cx+Math.cos(a)*200,cy+Math.sin(a)*200,11,11,R,.08,8),{light:'#efffd0',mid:'#a9d670',dark:'#4f8a36',edge:'#2f5c22',rim:'#d8f4a8',wall:1,shadow:'rgba(0,0,0,0)'});}
  c.save();c.beginPath();c.arc(cx,cy,188,0,TAU);c.clip();c.fillStyle='#d9cf95';c.fillRect(0,0,W,H);
  for(let y=cy-200,row=0;y<cy+200;y+=21,row++)for(let x=cx-200+(row%2)*11;x<cx+200;x+=23)cell(c,blob(x,y,11.5,11.5,R,.16,7),{light:'#fffdf0',mid:'#f3e6b8',dark:'#d3b874',edge:'#a8894a',rim:'#fff3cc',wall:.8,shadow:'rgba(0,0,0,0)'});c.restore();
  for(let i=0;i<10;i++){const a=i/10*TAU;c.save();c.translate(cx,cy);c.rotate(a);
    for(let k=-2;k<=2;k++)cell(c,blob(168-Math.abs(k)*3,k*11,9,7,R,.1,8),{light:'#ffe2b0',mid:'#f0a94f',dark:'#a8641c',edge:'#7a460e',rim:'#ffd9a0',wall:1});
    for(const [x,y,r] of [[140,-11,11],[140,11,11],[121,-7,10],[121,9,9],[105,0,8]]){c.fillStyle=rad(c,x,y,r,['#ffb0a0','#cf2c22','#7a0d0d']);c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.strokeStyle='#ffd0c4';c.lineWidth=1.8;c.stroke();c.fillStyle='#3d0306';c.beginPath();c.arc(x+1,y+1,r*.45,0,TAU);c.fill();}c.restore();}
  // 縱切
  const face=new Path2D();face.roundRect(548,88,356,448,20);c.save();c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=26;c.shadowOffsetY=12;c.fillStyle='#4f8a36';c.fill(face);c.restore();c.save();c.clip(face);
  const column=(x0,x1,cw,ch,cols,edge)=>{for(let x=x0,k=0;x<x1-1;x+=cw,k++)for(let y=70+(k%2)*ch/2;y<560;y+=ch){const p=new Path2D();p.roundRect(x+.6,y+.6,cw-1.2,ch-1.2,Math.min(cw,ch)*.34);c.fillStyle=cols[Math.floor(R()*cols.length)];c.fill(p);c.strokeStyle=edge;c.lineWidth=1;c.stroke(p);}};
  column(548,578,15,36,['#b5da80','#a2cc6e'],'#4f7c32');column(874,904,15,36,['#b5da80','#a2cc6e'],'#4f7c32');column(578,604,13,54,['#f7c27a','#e9a44e','#ffd497'],'#8a5416');column(848,874,13,54,['#f7c27a','#e9a44e','#ffd497'],'#8a5416');column(668,784,29,30,['#fffaea','#f6ecc8','#eee1b4'],'#bfa766');column(604,612,8,40,['#cfe29a'],'#7a9a4a');column(840,848,8,40,['#cfe29a'],'#7a9a4a');
  c.fillStyle='#d8d9a0';c.fillRect(612,70,56,500);c.fillRect(784,70,56,500);
  for(const [x,w] of [[622,16],[641,20],[660,13],[792,13],[811,20],[830,16]]){pipe(c,[[x,70],[x,560]],w,['#6d0b10','#c22620','#ee6a55','#ffd0c4']);for(let y=80;y<550;y+=16){c.strokeStyle='rgba(255,215,200,.75)';c.lineWidth=2.4;c.beginPath();c.ellipse(x,y,w*.46,4.5,0,0,Math.PI);c.stroke();}}
  c.restore();c.strokeStyle='#d6efac';c.lineWidth=3;c.stroke(face);
}
function section(c,s,t,D){c.drawImage(layer('section',sectionStill),0,0,W,H);
  for(const x of [641,811])waters(c,D,[[x,522],[x,104]],t+x,6,8);
  tag(c,D,['橫切：紅點排成一圈','Cross section: a red ring'],250,16,'#f2ecd9',{align:'center'});
  tag(c,D,['縱切：紅線貫穿整段莖','Long section: red lines'],726,16,'#f2ecd9',{align:'center'});
  tag(c,D,['木質部','Xylem'],500,108,'#ffb4a8',{align:'center',to:[366,230]});
  tag(c,D,['韌皮部','Phloem'],500,520,'#ffc774',{align:'center',to:[398,420]});
  tag(c,D,['髓','Pith'],250,294,'#f6ecc8',{align:'center'});
  tag(c,D,['髓','Pith'],726,540,'#f6ecc8',{align:'center'});
}
window.PTArt={transplant,section,transpire,root,sites,sugarRoute,wholePlant,celery};
})();
