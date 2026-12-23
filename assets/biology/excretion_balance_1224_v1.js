/* 「少一點，還是多排？」分頁的動畫：水分的恆定（2026-12-24）。
 * 由 excretion_water_1019_v1.js 的 window.ExcArt 掛勾呼叫，參數與原本的 drawWater 相同；同一個 t 一定畫出同一個畫面。
 * 因果鏈（切換後約 13 秒走完一次，之後停在動態平衡）：1 體內水分偏離 → 2 腦中調節中樞 → 3 口渴感＋腎臟保留或排出 → 4 回到適當範圍。
 * 圖都是沿用、沒有改檔：excretion_waste3d_1224_v1/body_urea、urinary3d_1224_v1/（ureter、bf00～bf12，CC BY-SA 4.0）、
 * brain_reflex_ai_1018/brain_sagittal.png（AI 教學插圖）、characters/march/（瑪爾斯）。
 * 水位、水滴數量、尿量與顏色只表示多少與方向，不是測量值。
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,U3=window.URINARY3D,W3=window.WASTE3D,P=(zh,en)=>[zh,en];
const C={white:'#f2ecd9',yellow:'#fde047',cyan:'#55e9ff',orange:'#fb923c',green:'#4ade80',panel:'#16332b',deep:'#0b1a15',muted:'#b9cbbd',edge:'#47675d',ink:'#0b1a15'};
const TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,sm=u=>{u=clamp(u);return u*u*(3-2*u);},ramp=(t,a,b)=>sm((t-a)/(b-a));
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
const mixHex=(a,b,u)=>{const p=parseInt(a.slice(1),16),q=parseInt(b.slice(1),16),h=s=>Math.round(mix(p>>s&255,q>>s&255,clamp(u)));return '#'+((1<<24)|(h(16)<<16)|(h(8)<<8)|h(0)).toString(16).slice(1);};
const BIO='assets/biology/',BODY_IM=BIO+'excretion_waste3d_1224_v1/body_urea.webp?v=20261224-b',uri=n=>`${BIO}urinary3d_1224_v1/${n}.webp?v=20261224-f`,BRAIN=BIO+'brain_reflex_ai_1018/brain_sagittal.png',MARCH='assets/characters/march/';

// ── 圖片：第一次用到才載入，載完重畫 ──
const PICS={};
function pic(path){let im=PICS[path];if(!im){im=new Image();im.onload=()=>B.draw();im.src=path;PICS[path]=im;}return im.complete&&im.naturalWidth?im:null;}
const NF=U3.front.frames.length,num=i=>String(i).padStart(2,'0');
function bladderPic(i){for(let j=0;j<NF;j++)pic(uri('bf'+num(j)));for(let d=0;d<NF;d++)for(const j of [i-d,i+d])if(j>=0&&j<NF){const im=pic(uri('bf'+num(j)));if(im)return im;}return null;}

// ── 小工具（沿用 excretion_urinary_1224_v1.js）──
const line=(c,pts,color,w=3)=>D.line(c,pts,color,w);
const FONT=size=>`700 ${size}px "Noto Sans TC", "JetBrains Mono", sans-serif`;
function text(c,p,x,y,size=22,color=C.white,align='left'){c.save();c.font=FONT(size);c.textAlign=align;c.lineJoin='round';c.lineWidth=5;c.strokeStyle='rgba(11,26,21,.8)';c.strokeText(D.tr(p),x,y);c.fillStyle=color;c.fillText(D.tr(p),x,y);c.restore();}
function measure(c,p,size=22){c.save();c.font=FONT(size);const w=c.measureText(D.tr(p)).width;c.restore();return w;}
function circle(c,x,y,r,fill,stroke,w=2){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
// at：'l' x 是左緣、'c' 中央、'r' 右緣；on 0～1 亮起
function pill(c,p,x,y,{color=C.white,on=0,at='l',n=0}={}){
  const b=n?30:0,w=measure(c,p)+24+b,h=38;x=at==='c'?x-w/2:at==='r'?x-w:x;
  D.round(c,x,y,w,h,h/2,'rgba(11,26,21,.92)',rgba(color,.8));if(on>0){c.save();c.globalAlpha*=on;D.round(c,x,y,w,h,h/2,color,C.white);c.restore();}
  const lit=on>.5;if(n){circle(c,x+21,y+19,14,lit?C.deep:rgba(color,.25));c.save();c.font=FONT(22);c.textAlign='center';c.fillStyle=color;c.fillText(String(n),x+21,y+27);c.restore();}
  c.save();c.font=FONT(22);c.textAlign='center';c.fillStyle=lit?C.deep:color;c.fillText(D.tr(p),x+(n?14:0)+w/2,y+27);c.restore();return[x,y,w,h];
}
function arrow(c,x1,y1,x2,y2,color,w=5){const go=(col,w,g)=>{const a=Math.atan2(y2-y1,x2-x1),L=14+g*2,H=8+w*.3+g,ex=x2+Math.cos(a)*g,ey=y2+Math.sin(a)*g;line(c,[[x1,y1],[ex-L*.7*Math.cos(a),ey-L*.7*Math.sin(a)]],col,w);c.beginPath();c.moveTo(ex,ey);c.lineTo(ex-L*Math.cos(a)+H*Math.sin(a),ey-L*Math.sin(a)-H*Math.cos(a));c.lineTo(ex-L*Math.cos(a)-H*Math.sin(a),ey-L*Math.sin(a)+H*Math.cos(a));c.closePath();c.fillStyle=col;c.fill();};go(C.ink,w+4,2);go(color,w,0);}
function glow(c,x,y,r,color,a){if(a<=0)return;c.save();const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,rgba(color,1));g.addColorStop(1,rgba(color,0));c.globalAlpha*=a;circle(c,x,y,r,g);c.restore();}
const at=(r,q)=>[r[0]+q[0]*r[2],r[1]+q[1]*r[3]],map=(r,ps)=>ps.map(q=>at(r,q));
function lengths(ps){const d=[0];for(let i=1;i<ps.length;i++)d.push(d[i-1]+Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]));return d;}
function along(ps,u,d=lengths(ps)){const x=clamp(u)*d[d.length-1];let i=1;while(i<ps.length-1&&d[i]<x)i++;const f=(x-d[i-1])/((d[i]-d[i-1])||1);return[mix(ps[i-1][0],ps[i][0],f),mix(ps[i-1][1],ps[i][1],f)];}
function piece(ps,a,b){a=clamp(a);b=clamp(b);if(b<=a)return[];const d=lengths(ps),L=d[d.length-1],r=[along(ps,a,d)];ps.forEach((q,i)=>{if(d[i]>a*L&&d[i]<b*L)r.push(q);});r.push(along(ps,b,d));return r;}
const curve=(a,m,b)=>Array.from({length:21},(_,i)=>{const u=i/20,v=1-u;return[v*v*a[0]+2*u*v*m[0]+u*u*b[0],v*v*a[1]+2*u*v*m[1]+u*u*b[1]];});
function drop(c,x,y,r,color,a=1){if(a<=0)return;c.save();c.globalAlpha*=a;c.beginPath();c.moveTo(x,y-r*1.6);c.bezierCurveTo(x+r*1.1,y-r*.4,x+r,y+r,x,y+r);c.bezierCurveTo(x-r,y+r,x-r*1.1,y-r*.4,x,y-r*1.6);c.fillStyle=color;c.fill();c.strokeStyle=C.ink;c.lineWidth=1.5;c.stroke();circle(c,x-r*.3,y-r*.1,r*.26,'rgba(255,255,255,.8)');c.restore();}
// 每顆水滴各有出現的門檻：n 可以是小數，慢慢變多或變少時不會跳動
function flow(c,ps,t,n,speed,r,color,max=8){const d=lengths(ps);for(let i=0;i<max;i++){const show=clamp(n-[0,4,2,6,1,5,3,7][i%8]);if(!show)continue;const u=mod(t*speed+i/max),[x,y]=along(ps,u,d);drop(c,x,y,r,color,show*(u<.1?u/.1:u>.9?(1-u)/.1:1));}}
// 調節訊息：虛線路徑上往前跑的亮點
function signal(c,ps,t,on,color){c.save();c.setLineDash([3,9]);c.lineCap='round';line(c,ps,rgba(color,.55),4);c.restore();const q=ps[ps.length-1],p=ps[ps.length-3],a=Math.atan2(q[1]-p[1],q[0]-p[0]);c.save();c.translate(...q);c.rotate(a);c.beginPath();c.moveTo(8,0);c.lineTo(-8,-8);c.lineTo(-8,8);c.closePath();c.fillStyle=color;c.fill();c.restore();if(on<=0)return;const d=lengths(ps);for(let i=0;i<3;i++){const u=mod(t*.75+i/3),[x,y]=along(ps,u,d),v=on*Math.sin(Math.PI*u);glow(c,x,y,17,color,v*.9);c.save();c.globalAlpha=v;circle(c,x,y,5.5,'#fffbe0');c.restore();}}

// ── 三種狀態：level 起點與終點、尿液顏色、最後收集到的尿量 ──
const WATER='#7dd3fc',MID=.61;
const STATE={
 low:{from:.35,color:C.orange,name:P('太少','Too low'),urine:'#c57f14',cup:.17,keep:7,pee:1,bladder:.16,keepT:P('多留水','Keep more'),cupT:P('尿少、色深','Less, darker'),thirst:P('口渴，想喝水','Thirsty: drink')},
 normal:{from:MID,color:C.green,name:P('適當範圍','Suitable range'),urine:'#efc02f',cup:.42,keep:4.5,pee:3,bladder:.5,keepT:P('適量留水','Keep some'),cupT:P('尿量適中','Medium'),thirst:P('不太口渴','Not very thirsty')},
 high:{from:.87,color:C.cyan,name:P('太多','Too high'),urine:'#fbe98c',cup:.84,keep:2,pee:7,bladder:.95,keepT:P('少留水','Keep less'),cupT:P('尿多、色淺','More, paler'),thirst:P('不渴，先不喝','Not thirsty')}
};

const BOX=[20,20,370,560],BODY=[122,48,193,470],lvY=v=>BODY[1]+BODY[3]*(1-.92*v);
let TANK=null;
function tank(c,level,t,im){
  // 水裝在身體輪廓裡：先把輪廓疊實當遮罩，再填到水位
  const w=BODY[2]*2,h=BODY[3]*2;if(!TANK){TANK=document.createElement('canvas');TANK.width=w;TANK.height=h;}
  const o=TANK.getContext('2d'),top=(lvY(level)-BODY[1])*2;o.globalCompositeOperation='source-over';o.clearRect(0,0,w,h);for(let i=0;i<4;i++)o.drawImage(im,0,0,w,h);o.globalCompositeOperation='source-in';
  const g=o.createLinearGradient(0,top,0,h);g.addColorStop(0,'rgba(56,189,248,.72)');g.addColorStop(1,'rgba(14,116,190,.62)');o.fillStyle=g;o.beginPath();o.moveTo(0,h);for(let i=0;i<=40;i++)o.lineTo(w*i/40,top+Math.sin(i*.55+t*2.2)*6);o.lineTo(w,h);o.closePath();o.fill();
  o.globalCompositeOperation='source-atop';o.strokeStyle='#d8f7ff';o.lineWidth=6;o.beginPath();for(let i=0;i<=40;i++)o.lineTo(w*i/40,top+Math.sin(i*.55+t*2.2)*6);o.stroke();
  c.drawImage(TANK,...BODY);
}
function body(c,S,id,t,q){
  D.round(c,...BOX,16,C.panel,C.edge);const im=pic(BODY_IM);
  // 適當範圍：綠色帶
  const y0=lvY(.7),y1=lvY(.52);c.fillStyle='rgba(74,222,128,.16)';c.fillRect(BODY[0]-10,y0,BODY[2]+20,y1-y0);
  if(im){tank(c,q.level,t,im);c.save();c.globalAlpha=.8;c.drawImage(im,...BODY);c.restore();}
  c.save();c.setLineDash([8,6]);for(const y of [y0,y1])line(c,[[BODY[0]-10,y],[BODY[0]+BODY[2]+10,y]],C.green,2.5);c.restore();
  c.save();c.globalAlpha=id==='normal'?1:1-q.done;text(c,P('適當','Suitable'),384,(y0+y1)/2-4,22,C.green,'right');text(c,P('範圍','range'),384,(y0+y1)/2+24,22,C.green,'right');c.restore();
  // 水位指針
  const y=lvY(q.level),k=6*q.alert*Math.abs(Math.sin(t*4));c.beginPath();c.moveTo(BODY[0]+4,y);c.lineTo(BODY[0]-20-k,y-12);c.lineTo(BODY[0]-20-k,y+12);c.closePath();c.fillStyle=mixHex(S.color,C.green,q.done);c.fill();c.strokeStyle=C.ink;c.lineWidth=2;c.stroke();glow(c,BODY[0]-14,y,30,S.color,q.alert*.6);
  // 進：喝水與食物、代謝；出：呼吸、流汗、尿、糞
  const mouth=at(BODY,[.5,.193]);pill(c,P('喝水、食物','Drink, food'),28,98,{color:WATER,on:q.drinking});flow(c,[[150,150],[186,152],mouth,[mouth[0],Math.max(mouth[1]+50,y)]],t,q.intake,.42,5.5,WATER);
  pill(c,P('代謝','Metabolism'),28,338,{color:WATER});for(let i=0;i<2;i++){const u=mod(t*.3+i/2),a=measure(c,P('代謝','Metabolism'))+58;drop(c,Math.max(a,150)+u*34,357,4.5,WATER,Math.sin(Math.PI*u));}
  const nose=at(BODY,[.6,.165]);pill(c,P('呼吸','Breath'),384,82,{at:'r',color:C.white});for(let i=0;i<3;i++){const u=mod(t*.4+i/3);drop(c,nose[0]+u*42,nose[1]+6+Math.sin(u*5+i)*4,3.6,WATER,1-u);}
  pill(c,P('流汗','Sweat'),384,338,{at:'r',color:C.white});for(let i=0;i<4;i++){const u=mod(t*.28+i*.27),q2=[[.9,.56],[.84,.68],[.93,.62],[.8,.75]][i],[x,yy]=at(BODY,q2);drop(c,x+u*3,yy+u*26,1.5+3*sm(u*2),WATER,u>.8?(1-u)/.2:1);}
  const ux=at(BODY,[.5,.92]);flow(c,[ux,[ux[0]-22,536]],t,Math.max(1,q.pee),.55,5,q.urineCol);pill(c,P('尿液','Urine'),ux[0]-14,537,{at:'r',color:mixHex(q.urineCol,'#ffffff',.25),on:q.act*(id==='high'?1:0)*(1-q.done)});
  const fx=ux[0]+16;c.save();for(let i=0;i<2;i++){const u=mod(t*.22+i/2);c.globalAlpha=Math.sin(Math.PI*u);c.beginPath();c.ellipse(fx+2+u*18,ux[1]+8+u*52,7,5,.5,0,TAU);c.fillStyle='#8a5a33';c.fill();c.strokeStyle=C.ink;c.lineWidth=1.5;c.stroke();}c.restore();pill(c,P('糞便','Faeces'),ux[0]+20,537,{color:C.white});
  circle(c,42,44,14,rgba(WATER,.25));text(c,P('1','1'),42,52,22,WATER,'center');text(c,P('體內水分','Body water'),62,52,22,WATER);const dn=q.done>.5&&id!=='normal';text(c,dn?P('回到範圍','In range'):id==='normal'?P('剛好','In range'):S.name,30,82,22,dn||id==='normal'?C.green:S.color);
}

function glass(c,x,y,level){ // x,y 杯底中央
  const h=36,w=13,b=10,top=y-h,lv=mix(y-3,top+7,level),half=v=>mix(b,w,(y-v)/h);
  c.beginPath();c.moveTo(x-w,top);c.lineTo(x-b,y);c.lineTo(x+b,y);c.lineTo(x+w,top);c.closePath();c.fillStyle='rgba(220,240,255,.22)';c.fill();
  if(level>.01){c.beginPath();c.moveTo(x-half(lv),lv);c.lineTo(x-b+1,y-2);c.lineTo(x+b-1,y-2);c.lineTo(x+half(lv),lv);c.closePath();c.fillStyle='rgba(56,189,248,.85)';c.fill();c.beginPath();c.ellipse(x,lv,half(lv),2.6,0,0,TAU);c.fillStyle='#bdeeff';c.fill();}
  c.strokeStyle='rgba(235,248,255,.95)';c.lineWidth=2;c.beginPath();c.moveTo(x-w,top);c.lineTo(x-b,y);c.lineTo(x+b,y);c.lineTo(x+w,top);c.stroke();c.beginPath();c.ellipse(x,top,w,3.2,0,0,TAU);c.stroke();
}
// 瑪爾斯：缺水時手上的杯子用吸管喝；其餘雙手叉腰站著，水杯放在旁邊小桌上
const GROUND=246;
function mars(c,S,id,t,q){
  c.fillStyle='rgba(8,24,18,.45)';c.beginPath();c.ellipse(822,GROUND-1,64,7,0,0,TAU);c.fill();line(c,[[690,GROUND],[928,GROUND]],C.edge,3);
  const H=172,sad=id==='low'?1-q.done:0,put=(im,src,x,a)=>{if(!im||a<=0)return;c.save();c.globalAlpha=a;const k=H/src[3];c.drawImage(im,...src,x-src[2]*k/2,GROUND-H,src[2]*k,H);c.restore();};
  put(pic(MARCH+'full_front.png'),[260,8,510,1506],824,1-sad);
  if(id==='low'&&sad>0){
    const im=pic(MARCH+'touch_water.png');put(im,[0,0,220,471],812,sad);const k=H/471,X=812-110*k,Y=GROUND-H,pt=(x,y)=>[X+x*k,Y+y*k],hand=pt(27,248),mouth=pt(112,126),g=ramp(t,4.4,5);
    if(im&&g>0){c.save();c.globalAlpha=sad*g;const st=[[hand[0]+1,hand[1]-6],[hand[0]-3,hand[1]-46],[hand[0]+3,hand[1]-51],mouth];glass(c,...hand,1-ramp(t,5.6,11.6)*.95);line(c,st,C.ink,6);line(c,st,'#ffd6e4',3.6);
      if(q.drinking>.2){const d=lengths(st);for(let i=0;i<5;i++){const [x,y]=along(st,mod(t*.9+i/5),d);circle(c,x,y,2.6,'#38bdf8');}}c.restore();}
  }else if(id!=='low'){ // 小桌與水杯
    c.save();line(c,[[736,GROUND-2],[736,GROUND-46]],'#6b4a2c',6);line(c,[[718,GROUND-2],[754,GROUND-2]],'#6b4a2c',5);D.round(c,708,GROUND-54,56,9,4,'#a9774a',C.ink);glass(c,736,GROUND-55,.85);c.restore();
  }
  // 口渴的感覺：想到水
  if(sad>0&&q.thirst>0){const a=q.thirst*sad;c.save();c.globalAlpha=a;const x=895,y=112+Math.sin(t*2)*2;circle(c,861,119,3.5,C.white);circle(c,868,110,5,C.white);D.round(c,874,y-32,48,48,22,'rgba(242,236,217,.95)',C.ink);drop(c,x+3,y-3,10,'#38bdf8');c.restore();}
  pill(c,id==='low'&&q.done>.5?P('喝夠，不渴了','No longer thirsty'):S.thirst,812,26,{at:'c',color:id==='low'&&q.done<=.5?C.orange:C.white,on:id==='low'?q.thirst*sad:0,n:3});
}

// 腎臟、輸尿管、膀胱（底圖挖掉原本的膀胱，換成會脹縮的剖面）
const R=[500,280,214,290.6],FR=(()=>{const a=U3.front.rect,b=U3.ureter.rect;return[R[0]+(a[0]-b[0])/b[2]*R[2],R[1]+(b[1]+b[3]-a[1]-a[3])/b[3]*R[3],a[2]/b[2]*R[2],a[3]/b[3]*R[3]];})();
let HOLE=null;
function base(im){if(HOLE)return HOLE;const [w,h]=U3.ureter.size;HOLE=document.createElement('canvas');HOLE.width=w;HOLE.height=h;const o=HOLE.getContext('2d');o.drawImage(im,0,0,w,h);o.globalCompositeOperation='destination-out';o.beginPath();o.ellipse(w*.5,h*.882,w*.158,h*.082,0,0,TAU);o.fill();o.lineWidth=24;o.lineCap='butt';o.lineJoin='round';for(const k of ['L','R']){o.beginPath();U3.ureter[k].filter(p=>p[1]>.79).forEach(p=>o.lineTo(p[0]*w,p[1]*h));o.stroke();}return HOLE;}
function kidneys(c,S,id,t,q){
  const im=pic(uri('ureter'));if(im)c.drawImage(base(im),...R);
  for(const [x,y] of [[.235,.2],[.755,.155]])glow(c,...at(R,[x,y]),58,id==='high'?C.yellow:C.cyan,q.kid*(.34+.12*Math.sin(t*4)));
  const u=clamp(q.bladder)*(NF-1),i=Math.min(NF-2,Math.floor(u)),f=u-i,F=U3.front.frames,bl=k=>F[i][k].map((p,j)=>at(FR,[mix(p[0],F[i+1][k][j][0],f),mix(p[1],F[i+1][k][j][1],f)])),A=bladderPic(i),Z=bladderPic(i+1);
  c.save();c.beginPath();c.rect(R[0],R[1]+R[3]*.79,R[2],R[3]*.3);c.clip();for(const k of ['urL','urR']){const p=bl(k);line(c,p,'#8f7355',6.5);line(c,p,'#e3cba4',5);}c.restore();
  for(const k of ['L','R']){const ps=map(R,U3.ureter[k].filter(p=>p[1]<.8));for(let j=0;j<7;j++){const show=clamp(q.pee-[0,3,1,5,2,6,4][j]);if(!show)continue;const v=mod(t*.16+j/7+(k==='L'?.07:0))*1.09-.09,s=piece(ps,v,v+.075);if(s.length){c.save();c.globalAlpha=show;line(c,s,C.ink,8);line(c,s,q.urineCol,5.5);c.restore();}}}
  const ur=map(FR,U3.front.urethra),end=[ur[0][0],ur[3][1]+6];line(c,[ur[0],end],'#8f7355',9);line(c,[ur[0],end],'#e3cba4',7);if(q.void>0)line(c,[ur[0],end],q.urineCol,4);
  if(A)c.drawImage(A,...FR);if(Z&&Z!==A){c.save();c.globalAlpha=f;c.drawImage(Z,...FR);c.restore();}
  const o=bl('outline'),xs=o.map(p=>p[0]),ys=o.map(p=>p[1]),cx=(Math.min(...xs)+Math.max(...xs))/2,cy=(Math.min(...ys)+Math.max(...ys))/2,ry=(Math.max(...ys)-Math.min(...ys))/2,kx=.84,ky=Math.max(.3,1-7/ry);
  c.save();c.beginPath();o.forEach((p,j)=>c[j?'lineTo':'moveTo'](cx+(p[0]-cx)*kx,cy+(p[1]-cy)*ky));c.closePath();const g=c.createLinearGradient(0,cy-ry,0,cy+ry);g.addColorStop(0,mixHex(q.urineCol,'#ffffff',.18));g.addColorStop(1,mixHex(q.urineCol,'#5b3a08',.18));c.fillStyle=g;c.globalAlpha=.88;c.fill();c.restore();
  // 留住的水：從腎臟回到身體裡
  const back=curve([R[0]+38,R[1]+62],[430,R[1]+58],[318,R[1]+42]);flow(c,back,t,q.keep,.3,6,WATER);
  pill(c,q.done>.5?STATE.normal.keepT:S.keepT,402,366,{color:WATER,on:id==='low'?q.kid*(1-q.done):0});
  pill(c,P('腎臟','Kidneys'),716,272,{color:C.yellow,on:id==='normal'?0:q.kid*(1-q.done),n:3});
  {const b=pill(c,P('膀胱','Bladder'),408,528,{color:C.white});line(c,[[b[0]+b[2]+2,547],[Math.min(...xs)-2,Math.min(cy,547)]],C.white,2);}
}
// 排出的尿液：同一段時間收集到的量與顏色
const CUP=[752,332,170,238];
function cup(c,S,id,t,q){
  const [x0,y0,w0,h0]=CUP,cx=x0+w0/2,top=y0+66,bot=y0+h0-50,w=42;D.round(c,...CUP,14,'#10271f',rgba(C.yellow,.7));
  const p=curve([FR[0]+FR[2]/2+34,556],[728,556],[CUP[0]-6,500]);c.save();c.setLineDash([7,6]);line(c,p,rgba(C.yellow,.7),3);c.restore();if(q.void>0)flow(c,p,t,5*q.void,.9,5,S.urine);
  const v=S.cup*q.cup,lv=bot-v*(bot-top-10);
  if(q.void>0){const n=id==='low'?3:0,a=y0+8;if(n)for(let i=0;i<n;i++){const u=mod(t*1.5+i/n);drop(c,cx,a+8+u*(lv-a-10),5,S.urine);}else{c.save();c.globalAlpha=q.void;line(c,[[cx,a],[cx,lv]],S.urine,id==='high'?9:5);c.restore();}}
  if(v>.004){c.save();c.beginPath();c.moveTo(cx-w,lv);c.lineTo(cx-w,bot-4);c.quadraticCurveTo(cx-w,bot+7,cx,bot+7);c.quadraticCurveTo(cx+w,bot+7,cx+w,bot-4);c.lineTo(cx+w,lv);c.closePath();const g=c.createLinearGradient(cx-w,0,cx+w,0);g.addColorStop(0,mixHex(S.urine,'#5b3a08',.2));g.addColorStop(.35,mixHex(S.urine,'#ffffff',.15));g.addColorStop(1,mixHex(S.urine,'#5b3a08',.12));c.fillStyle=g;c.globalAlpha=.94;c.fill();c.beginPath();c.ellipse(cx,lv,w,8,0,0,TAU);c.fillStyle=mixHex(S.urine,'#ffffff',.35);c.fill();c.restore();}
  c.strokeStyle='rgba(235,248,255,.95)';c.lineWidth=3;c.beginPath();c.moveTo(cx-w,top);c.lineTo(cx-w,bot-4);c.quadraticCurveTo(cx-w,bot+8,cx,bot+8);c.quadraticCurveTo(cx+w,bot+8,cx+w,bot-4);c.lineTo(cx+w,top);c.stroke();c.lineWidth=2.5;c.beginPath();c.ellipse(cx,top,w,8,0,0,TAU);c.stroke();line(c,[[cx-w+10,top+18],[cx-w+10,bot-14]],'rgba(255,255,255,.4)',4);
  const a=q.cup>.6?S.cupT:P('排出尿液','Urine out');text(c,a,cx,y0+h0-13,22,q.cup>.6?mixHex(S.urine,'#ffffff',.25):C.white,'center');
}
function brain(c,S,id,t,q){
  const r=[436,34,186,138.8],im=pic(BRAIN);if(im)c.drawImage(im,...r);const h=at(r,[.445,.53]);glow(c,...h,34+5*Math.sin(t*4),C.yellow,.25+.75*q.brain);circle(c,...h,7,C.yellow,C.ink,2);
  pill(c,P('腦中調節中樞','Brain centre'),529,180,{at:'c',color:C.yellow,on:q.brain*(1-q.done)*(id==='normal'?0:1),n:2});
}

window.ExcArt=window.ExcArt||{};
window.ExcArt.water_balance=function(c,s,t){
  const id=STATE[s.balance]?s.balance:'normal',S=STATE[id],u=Math.max(0,t-(s.changedAt||0)),nor=id==='normal';
  const act=ramp(u,4.6,5.8),done=nor?1:ramp(u,12.6,13.6),N=STATE.normal,sway=.012*Math.sin(u*.9);
  const q={act,done,alert:nor?0:1-ramp(u,2,4),level:nor?MID+sway:mix(S.from,MID,ramp(u,5.2,13))+sway*done,
    brain:nor?.35:ramp(u,2,2.8),thirst:id==='low'?ramp(u,3.8,4.6):0,kid:nor?.3:ramp(u,3.8,4.6)*(1-.6*done),
    drinking:id==='low'?ramp(u,5.4,5.8)*(1-ramp(u,11.4,12)):0,
    void:ramp(u,9.4,9.7)*(1-ramp(u,id==='low'?10.6:12.2,id==='low'?10.9:12.5)),cup:ramp(u,9.6,id==='low'?10.9:12.5)};
  q.intake=nor?2.5:id==='low'?mix(mix(1,7,q.drinking),2.5,done):mix(1,2.5,done);
  q.keep=mix(mix(N.keep,S.keep,act),N.keep,done);q.pee=mix(mix(N.pee,S.pee,nor?0:act),N.pee,done);
  q.urineCol=mixHex(mixHex(N.urine,S.urine,act),N.urine,ramp(u,13,15));
  // 膀胱：裝尿 → 排出 → 再慢慢裝（少尿不是零）
  q.bladder=u<9.6?mix(.05,S.bladder,sm((u-(nor?0:3.5))/(nor?9:6))):mix(mix(S.bladder,.04,ramp(u,9.6,id==='low'?10.9:12.5)),.5,1-Math.exp(-Math.max(0,u-13)/25));
  D.round(c,400,20,540,560,16,C.panel,C.edge);body(c,S,id,t,q);
  const sig=nor?.45:1;
  signal(c,id==='high'?curve([330,150],[410,150],[434,122]):curve([322,314],[424,304],[434,122]),t,sig*(nor?1:ramp(u,1,1.6)*(1-done*.6)),C.yellow);
  signal(c,curve([626,104],[655,92],[690,104]),t,sig*(nor?1:ramp(u,2.8,3.4)*(1-done*.6)),C.yellow);
  brain(c,S,id,t,q);mars(c,S,id,u,q);kidneys(c,S,id,t,q);
  signal(c,curve([600,222],[616,244],[607,276]),t,sig*(nor?1:ramp(u,2.8,3.4)*(1-done*.6)),C.yellow);
  cup(c,S,id,t,q);
  if(!nor&&done>0){c.save();c.globalAlpha=done;pill(c,P('回到適當範圍','Back in range'),BODY[0]+BODY[2]/2,(lvY(.7)+lvY(.52))/2-19,{at:'c',color:C.green,on:1,n:4});c.restore();}
};
})();
