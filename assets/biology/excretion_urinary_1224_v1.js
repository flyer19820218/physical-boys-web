/* 「尿液不是膀胱做的」分頁的動畫：泌尿器官 3D 版（2026-12-24）。
 * 由 excretion_water_1019_v1.js 的 window.ExcArt 掛勾呼叫，參數與原本的 drawUrinary 相同；同一個 t 一定畫出同一個畫面。
 * 圖：assets/biology/urinary3d_1224_v1/（Z-Anatomy 等開源網格改作，CC BY-SA 4.0，見該資料夾 sources.md）；
 * 腎臟縱切面是 excretion_ai_1019/kidney_section.png 的改色副本。動脈鮮紅、靜脈暗紅，不畫藍色。血球、尿液與箭頭由這裡畫，數量與快慢只是示意。
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,A=window.URINARY3D,P=(zh,en)=>[zh,en];
const C={white:'#f2ecd9',yellow:'#fde047',cyan:'#55e9ff',red:'#ff8a8f',vein:'#c9808a',panel:'#1c3d34',deep:'#0b1a15',muted:'#b9cbbd',edge:'#47675d',ink:'#0b1a15',urine:'#f5c542'};
const TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,ease=u=>1-Math.pow(1-clamp(u),3),sm=u=>{u=clamp(u);return u*u*(3-2*u);};
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
const DIR='assets/biology/urinary3d_1224_v1/',V='?v=20261224-j',SECTION=DIR+'kidney_section.webp'+V;

// ── 圖片：第一次用到才載入，載完重畫 ──
const PICS={};
function pic(path){let im=PICS[path];if(!im){im=new Image();im.onload=()=>B.draw();im.src=path;PICS[path]=im;}return im.complete&&im.naturalWidth?im:null;}
const file=n=>DIR+n+'.webp'+V,num=i=>String(i).padStart(2,'0');
// 最接近第 i 格、已經載入的那一格，載入途中畫面不會空掉
function frame(tag,i,n){for(let j=0;j<n;j++)pic(file(tag+num(j)));for(let d=0;d<n;d++)for(const j of [i-d,i+d])if(j>=0&&j<n){const im=pic(file(tag+num(j)));if(im)return im;}return null;}

// ── 小工具 ──
const line=(c,pts,color,w=3)=>D.line(c,pts,color,w);
const FONT=size=>`700 ${size}px "Noto Sans TC", "JetBrains Mono", sans-serif`;
function text(c,p,x,y,size=22,color=C.white,align='left',halo=false){c.save();c.font=FONT(size);c.textAlign=align;if(halo){c.lineJoin='round';c.lineWidth=6;c.strokeStyle='rgba(11,26,21,.85)';c.strokeText(D.tr(p),x,y);}c.fillStyle=color;c.fillText(D.tr(p),x,y);c.restore();}
function measure(c,p,size=22){c.save();c.font=FONT(size);const w=c.measureText(D.tr(p)).width;c.restore();return w;}
function circle(c,x,y,r,fill,stroke,w=2){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function pill(c,p,x,y,{color=C.yellow,fill=null,active=false,anchor=null,maxX=932,minX=300}={}){
  const w=measure(c,p)+26,h=38;x=Math.max(minX,Math.min(x,maxX-w));
  if(anchor){const s=[Math.max(x+12,Math.min(x+w-12,anchor[0])),Math.max(y,Math.min(y+h,anchor[1]))];line(c,[s,anchor],C.ink,5);line(c,[s,anchor],color,2.5);circle(c,anchor[0],anchor[1],5,color,C.ink,1.5);}
  D.round(c,x,y,w,h,h/2,active?color:fill||'rgba(11,26,21,.9)',active?C.white:rgba(color,.8));text(c,p,x+w/2,y+27,22,active?C.deep:fill?C.white:color,'center');
}
function arrow(c,x1,y1,x2,y2,color,w=5){const go=(col,w,g)=>{const a=Math.atan2(y2-y1,x2-x1),L=15+g*2,H=9+g*1.4,ex=x2+Math.cos(a)*g,ey=y2+Math.sin(a)*g;line(c,[[x1,y1],[ex-L*.7*Math.cos(a),ey-L*.7*Math.sin(a)]],col,w);c.beginPath();c.moveTo(ex,ey);c.lineTo(ex-L*Math.cos(a)+H*Math.sin(a),ey-L*Math.sin(a)-H*Math.cos(a));c.lineTo(ex-L*Math.cos(a)-H*Math.sin(a),ey-L*Math.sin(a)+H*Math.cos(a));c.closePath();c.fillStyle=col;c.fill();};go(C.ink,w+5,3);go(color,w,0);}
function dashed(c,r,color=C.yellow,w=3){c.save();c.setLineDash([8,5]);c.strokeStyle=color;c.lineWidth=w;c.strokeRect(...r);c.restore();}
const lerpRect=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
function joinBoxes(c,a,b,alpha=.5){c.save();c.setLineDash([7,6]);const col=rgba(C.yellow,alpha);line(c,[[a[0]+a[2],a[1]],[b[0],b[1]]],col,2);line(c,[[a[0]+a[2],a[1]+a[3]],[b[0],b[1]+b[3]]],col,2);c.restore();}
const at=(box,q)=>[box[0]+q[0]*box[2],box[1]+q[1]*box[3]],map=(box,ps)=>ps.map(q=>at(box,q)),sub=(box,r)=>[...at(box,r),r[2]*box[2],r[3]*box[3]];
function lengths(ps){const d=[0];for(let i=1;i<ps.length;i++)d.push(d[i-1]+Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]));return d;}
function along(ps,u,d=lengths(ps)){const x=clamp(u)*d[d.length-1];let i=1;while(i<ps.length-1&&d[i]<x)i++;const f=(x-d[i-1])/((d[i]-d[i-1])||1);return[mix(ps[i-1][0],ps[i][0],f),mix(ps[i-1][1],ps[i][1],f)];}
function piece(ps,a,b){a=clamp(a);b=clamp(b);if(b<=a)return[];const d=lengths(ps),L=d[d.length-1],r=[along(ps,a,d)];ps.forEach((q,i)=>{if(d[i]>a*L&&d[i]<b*L)r.push(q);});r.push(along(ps,b,d));return r;}
// 氧氣較多的血鮮紅、較少的暗紅，不畫成藍色
function rbc(c,x,y,r,bright,a=1){c.save();c.globalAlpha=a;const e=(rx,ry,f,s)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=1.6;c.stroke();}};e(r,r*.66,bright?'#ef3e46':'#7a1f2b',bright?'#ffd0d0':'#e0a0a6');e(r*.42,r*.26,bright?'#c42f39':'#5e1520');c.restore();}
function drop(c,x,y,r,a=1){c.save();c.globalAlpha=a;c.beginPath();c.moveTo(x,y-r*1.6);c.bezierCurveTo(x+r*1.1,y-r*.4,x+r,y+r,x,y+r);c.bezierCurveTo(x-r,y+r,x-r*1.1,y-r*.4,x,y-r*1.6);c.fillStyle=C.urine;c.fill();c.strokeStyle=C.ink;c.lineWidth=1.5;c.stroke();circle(c,x-r*.3,y-r*.2,r*.25,'rgba(255,255,255,.7)');c.restore();}
function flow(c,ps,t,n,speed,draw){const d=lengths(ps);for(let i=0;i<n;i++){const u=mod(t*speed+i/n),[x,y]=along(ps,u,d);draw(x,y,u<.06?u/.06:u>.94?(1-u)/.06:1);}}
// 輸尿管裡一團一團往下走的尿液
function boluses(c,ps,t,n,speed,w,len=.07){for(let i=0;i<n;i++){const u=mod(t*speed+i/n)*(1+len)-len,q=piece(ps,u,u+len);if(q.length){line(c,q,C.ink,w+3);line(c,q,C.urine,w);}}}
function inside(p,poly){let r=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){const a=poly[i],b=poly[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])r=!r;}return r;}

const ORGANS=[['kidney',P('腎臟','Kidneys'),P('形成尿液','Makes urine')],['ureter',P('輸尿管','Ureters'),P('輸送尿液','Carries urine')],['bladder',P('膀胱','Bladder'),P('暫時儲存尿液','Stores urine')],['urethra',P('尿道','Urethra'),P('排出體外','Leads out of the body')]];
const BODY=[20,20,250,560],WIDE=[290,76,650,436],AREA={kidney:[296,92,300,388],ureter:[296,90,300,407.3],bladder:WIDE,urethra:WIDE},PLATE={kidney:'kidney',ureter:'ureter',bladder:'front',urethra:'side'};
const HIT={kidney:A.over.kidney,ureter:A.over.ureter,bladder:A.over.bladder,urethra:A.over.urethraBox};

// 左邊：全身圖，點器官就放大
function body(c,id,t){
  D.round(c,...BODY,16,'#16332b',C.edge);c.save();c.beginPath();c.roundRect(...BODY,16);c.clip();const im=pic(file('over'));if(im)c.drawImage(im,...BODY);
  for(const k of ['ureterL','ureterR'])flow(c,map(BODY,A.over[k]),t,3,.16,(x,y,a)=>drop(c,x,y,4.5,a));flow(c,map(BODY,A.over.urethra),t,2,.4,(x,y,a)=>drop(c,x,y,4.5,a));c.restore();
  D.round(c,...BODY,16,null,C.edge);for(const k of ['ureter','urethra','bladder','kidney'])D.hit(...sub(BODY,HIT[k]),'organ',k);dashed(c,sub(BODY,HIT[id]));
}
// 膀胱場景裡的輸尿管：依中心線畫成有明暗的管，下端跟著膀胱
function tube(c,ps,w){line(c,ps,'#8f7355',w+2.5);line(c,ps,'#e3cba4',w);line(c,ps.map(q=>[q[0]-w*.18,q[1]]),'#f7e9cd',w*.35);}
// 膀胱：b＝0 扁、1 脹滿，相鄰兩格內插
function drawBladder(c,tag,S,b,w){const n=S.frames.length,u=clamp(b)*(n-1),i=Math.min(n-2,Math.floor(u)),f=u-i,a=frame(tag,i,n),z=f>.01&&frame(tag,i+1,n),blend=k=>S.frames[i][k].map((q,j)=>at(WIDE,[mix(q[0],S.frames[i+1][k][j][0],f),mix(q[1],S.frames[i+1][k][j][1],f)])),ureters=['urL','urR'].filter(k=>S.frames[i][k]).map(blend);c.save();c.beginPath();c.rect(...WIDE);c.clip();for(const u of ureters)tube(c,u,w);c.restore();
  // 兩格先各自縮放到「現在」的外框再淡化，邊緣才不會出現重影
  const box=o=>{const x=o.map(q=>q[0]),y=o.map(q=>q[1]);return[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)];},now=box(blend('outline')),put=(im,j,al)=>{const k=box(map(WIDE,S.frames[j].outline)),kx=(now[2]-now[0])/(k[2]-k[0]),ky=(now[3]-now[1])/(k[3]-k[1]);c.save();c.beginPath();c.rect(...WIDE);c.clip();c.globalAlpha=al;c.drawImage(im,now[0]+(WIDE[0]-k[0])*kx,now[1]+(WIDE[1]-k[1])*ky,WIDE[2]*kx,WIDE[3]*ky);c.restore();};
  if(a)put(a,i,1);if(z&&z!==a)put(z,i+1,f);
  const p=k=>at(WIDE,[mix(S.frames[i][k][0],S.frames[i+1][k][0],f),mix(S.frames[i][k][1],S.frames[i+1][k][1],f)]);return{at:p,outline:blend('outline'),ureters};}
// 流動中的尿液：琥珀色的流體加上往前走的亮點
function stream(c,ps,a,b,t,w){const q=piece(ps,a,b);if(!q.length)return;line(c,q,'rgba(11,26,21,.55)',w+3);line(c,q,C.urine,w);c.save();c.beginPath();c.lineCap='round';c.setLineDash([w*1.1,w*2.6]);c.lineDashOffset=-t*70;c.strokeStyle='#fff3b8';c.lineWidth=w*.42;c.moveTo(...q[0]);q.slice(1).forEach(p=>c.lineTo(...p));c.stroke();c.restore();}

const K_ART=[[845,405],[700,395],[560,405],[440,385],[350,380]],K_VEIN=[[410,470],[520,480],[650,470],[830,460]];
const K_URINE=[[[300,300],[350,420],[430,560],[505,680],[525,1010]],[[230,480],[340,500],[450,600],[510,700],[528,1010]],[[300,650],[380,600],[470,620],[515,720],[530,1010]]];
// 尿道側視圖的陰囊與內部構造（示意；睪丸實際位在中線兩側）。座標沿用 side 底圖的 960×644 像素
function scrotum(c,t){
  const X=x=>WIDE[0]+x*WIDE[2]/960,Y=y=>WIDE[1]+y*WIDE[3]/644,M=(x,y)=>[X(x),Y(y)];
  const curve=ps=>{const r=[];for(let i=0;i<ps.length-1;i++){const a=ps[Math.max(0,i-1)],b=ps[i],d=ps[i+1],e=ps[Math.min(ps.length-1,i+2)];for(let k=0;k<10;k++){const u=k/10;r.push(M(...[0,1].map(j=>.5*(2*b[j]+(d[j]-a[j])*u+(2*a[j]-5*b[j]+4*d[j]-e[j])*u*u+(3*b[j]-a[j]-3*d[j]+e[j])*u*u*u))));}}r.push(M(...ps[ps.length-1]));return r;};
  const duct=(ps,w,col)=>{line(c,ps,'rgba(11,26,21,.7)',w+3);line(c,ps,col,w);};
  const skin=curve([[343,460],[350,510],[352,565],[332,618],[292,641],[250,632],[224,592],[217,530],[232,458]]);
  c.save();c.lineJoin=c.lineCap='round';c.beginPath();skin.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.quadraticCurveTo(...M(290,440),...M(343,460));c.fillStyle='#5b5a4a';c.fill();line(c,skin,'#dca892',2.5);
  // 睪丸：外膜＋裡面彎彎曲曲的細精管
  c.beginPath();c.ellipse(X(272),Y(568),X(36)-X(0),Y(48)-Y(0),-.25,0,TAU);c.fillStyle='#e9c3a4';c.fill();c.strokeStyle='#8d5f48';c.lineWidth=2.5;c.stroke();
  c.save();c.clip();for(let i=-2;i<=2;i++){const ps=[];for(let k=0;k<=24;k++){const u=k/24;ps.push(M(240+u*62,568+i*17*(1-u*.55)+Math.sin(u*19+i)*4.5));}line(c,ps,'#b06f5c',1.8);}c.restore();
  const epi=curve([[270,518],[297,524],[313,548],[316,578],[308,603],[290,619]]);duct(epi,9,'#c9a0e8');
  const vas=curve([[290,619],[318,610],[332,570],[322,505],[284,455],[258,400],[256,335],[285,262],[350,195],[450,158],[550,172],[618,240],[622,320],[570,375],[478,390]]);duct(vas,4.5,'#c9a0e8');
  // 雄性激素不經導管，直接進入血液
  const blood=curve([[280,548],[318,522],[345,488],[385,468],[430,462]]);duct(blood,6,'#8e2434');
  flow(c,blood,t,5,.22,(x,y,a)=>{c.globalAlpha=a;circle(c,x,y,4.5,'#ffa53d','#3b1d08',1.5);});c.globalAlpha=1;c.restore();
  pill(c,P('輸精管','Sperm duct'),304,196,{color:'#dcc0f5',anchor:M(262,318)});
  pill(c,P('攝護腺','Prostate'),932,370,{color:'#e8c3ac',anchor:M(490,380)});
  pill(c,P('雄性激素 → 血液','Male hormone → blood'),600,396,{color:'#ffc27a',anchor:M(425,462)});
  pill(c,P('副睪','Epididymis'),600,437,{color:'#dcc0f5',anchor:M(312,549)});
  pill(c,P('睪丸：製造精子、內分泌腺','Testis: sperm; endocrine gland'),574,478,{color:'#ffc27a',anchor:M(290,582)});
  pill(c,P('陰囊','Scrotum'),304,484,{color:C.white,anchor:M(246,628)});
}
const SCENE={
 kidney(c,R,t,tt){
  const S=A.kidney,ivc=S.ivcX.map(q=>R[0]+q*R[2]);
  c.save();c.beginPath();c.rect(...R);c.clip();
  flow(c,map(R,S.artery),t,9,.1,(x,y,a)=>{if(x<ivc[0]-4||x>ivc[1]-4)rbc(c,x,y,8,true,a);});   // 腎動脈從下腔靜脈後面穿過，那一段看不到
  flow(c,map(R,S.vein),t,8,.1,(x,y,a)=>rbc(c,x,y,8,false,a));flow(c,map(R,S.ureter),t,4,.2,(x,y,a)=>drop(c,x,y,6,a));c.restore();
  pill(c,P('下腔靜脈','Inferior vena cava'),0,478,{color:C.vein,fill:'#5e1624',anchor:[at(R,S.ivc)[0],448],maxX:518});pill(c,P('主動脈','Aorta'),524,478,{color:C.red,fill:'#b8202b',anchor:[at(R,S.aorta)[0]-6,448],maxX:618});
  // 腎臟縱切面：從 3D 腎臟的位置長出來
  const from=sub(R,S.box),z=ease((tt-1)/.9),to=[612,78,270,330],im=pic(SECTION);dashed(c,from,C.yellow,2.5);if(!im||z<=0)return;
  const cur=lerpRect(from,to,z);joinBoxes(c,from,cur,.45);c.save();c.globalAlpha=clamp(z*1.4);c.drawImage(im,...cur);c.restore();if(z<.98)return;
  const m=([x,y])=>[to[0]+x/852*to[2],to[1]+y/1040*to[3]];
  flow(c,K_ART.map(m),t,5,.25,(x,y,a)=>rbc(c,x,y,7.5,true,a));flow(c,K_VEIN.map(m),t,5,.25,(x,y,a)=>rbc(c,x,y,7.5,false,a));K_URINE.forEach((p,j)=>flow(c,p.map(m),t+j*.7,4,.1,(x,y,a)=>drop(c,x,y,5.5,a)));
  pill(c,P('腎動脈','Renal artery'),932,132,{color:C.red,fill:'#b8202b',anchor:m([790,398])});pill(c,P('腎靜脈','Renal vein'),932,262,{color:C.vein,fill:'#5e1624',anchor:m([790,470])});pill(c,P('腎盂','Renal pelvis'),606,376,{color:C.urine,anchor:m([400,560]),minX:600});
  [[C.red,P('血液：腎動脈進、腎靜脈出','Blood: artery → vein'),(x,y)=>rbc(c,x,y,9,true)],[C.urine,P('尿液：腎盂 → 輸尿管','Urine: pelvis → ureter'),(x,y)=>drop(c,x,y+2,7)]].forEach(([col,p,icon],i)=>{const y=422+i*46;D.round(c,624,y,308,40,12,rgba(col,.14),rgba(col,.7));icon(642,y+20);text(c,p,658,y+28,22,col);});
 },
 ureter(c,R,t,tt){
  const S=A.ureter,W=A.wave,cut=ps=>map(R,ps.filter(q=>q[1]<.805)),L=cut(S.L),Q=cut(S.R);   // 進膀胱的最後一小段在膀胱後面
  boluses(c,L,t,2,.13,6);boluses(c,Q,t+3,2,.13,6);
  pill(c,P('腎臟','Kidneys'),300,82,{color:C.white,anchor:at(R,[.235,.2])});pill(c,P('血管','Blood vessels'),400,82,{color:C.white,anchor:at(R,[.505,.16]),minX:420});pill(c,P('輸尿管','Ureters'),300,318,{anchor:Q[Math.floor(Q.length*.62)]});pill(c,P('膀胱','Bladder'),300,452,{color:C.white,anchor:at(R,[.44,.87])});
  const mid=along(L,.4),from=[mid[0]-16,mid[1]-24,32,48],to=[672,112,208,312],z=ease((tt-1)/.9),cur=lerpRect(from,to,z);dashed(c,from,C.yellow,2.5);if(z<=0)return;
  joinBoxes(c,from,cur,.45);D.round(c,...cur,12,'#10271f',rgba(C.yellow,.85));
  const u=mod(t/2.8)*W.n,i=Math.floor(u),a=frame('wave',i,W.n),b=frame('wave',(i+1)%W.n,W.n);c.save();c.beginPath();c.roundRect(...cur,12);c.clip();c.globalAlpha=clamp(z*1.4);if(a)c.drawImage(a,...cur);if(b){c.globalAlpha*=u-i;c.drawImage(b,...cur);}c.restore();if(z<.98)return;
  text(c,P('輸尿管的一小段','A piece of ureter'),776,100,22,C.yellow,'center');
  c.save();c.beginPath();c.rect(...to);c.clip();for(let k=-1;k<3;k++){const y0=W.bolus0+(u/W.n+k-1)*W.period,yr=to[1]+(y0+W.ring)*to[3],yb=to[1]+y0*to[3];arrow(c,to[0]+18,yr,to[0]+66,yr,C.cyan);arrow(c,to[0]+190,yr,to[0]+142,yr,C.cyan);arrow(c,to[0]+104,yb-14,to[0]+104,yb+16,C.white,4);}c.restore();
  arrow(c,622,452,644,452,C.cyan,4);arrow(c,668,452,646,452,C.cyan,4);text(c,P('管壁收縮','The wall squeezes'),682,460,22,C.cyan);drop(c,646,488,8);text(c,P('把尿液一團團往下推','pushing urine down'),682,494,22,C.urine);
 },
 bladder(c,R,t,tt){
  // 一輪 13 秒：慢慢裝滿 → 存著 → 收縮排出
  const S=A.front,x=mod(Math.max(0,tt-.9),13),fill=x<7.5,hold=!fill&&x<9.5,out=!fill&&!hold&&x<12.2,b=fill?x/7.5:hold?1:out?1-sm((x-9.5)/2.7):0;
  const q=drawBladder(c,'bf',S,b,11),empty=map(WIDE,S.frames[0].outline);
  c.save();c.beginPath();c.rect(...WIDE);c.clip();for(const u of q.ureters)flow(c,u,t,4,.16,(px,py,a)=>{if(!inside([px,py+10],q.outline))drop(c,px,py,8,a);});
  c.setLineDash([8,7]);c.beginPath();empty.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();c.strokeStyle=rgba(C.ink,.7);c.lineWidth=5;c.stroke();c.strokeStyle=C.white;c.lineWidth=2.5;c.stroke();c.setLineDash([]);
  if(out){const p=[q.at('bottom'),...map(WIDE,S.urethra)];stream(c,p,0,(x-9.5)/.4,t,12);}c.restore();
  if(out){const m=q.at('mid'),s=q.at('side'),w=Math.abs(s[0]-m[0])+22;for(const d of [-1,1])arrow(c,m[0]+d*(w+36),m[1],m[0]+d*w,m[1],C.cyan);}
  pill(c,P('輸尿管送來尿液','Urine comes in'),304,92,{color:C.urine,anchor:along(q.ureters[1],.3)});pill(c,P('膀胱壁','Bladder wall'),932,150,{color:'#ffb4a8',anchor:q.at('wall')});pill(c,P('尿道','Urethra'),932,452,{color:C.white,anchor:at(WIDE,S.urethra[1])});
  pill(c,fill?P('裝尿液，慢慢脹大','Filling and stretching'):hold?P('暫時存著','Storing'):out?P('收縮，排出尿液','Squeezing urine out'):P('排空了','Emptied'),304,408,{active:true,color:out?C.cyan:C.urine});
  c.save();c.setLineDash([7,6]);line(c,[[310,476],[346,476]],C.white,3);c.restore();text(c,P('剛排空時的大小','Size when empty'),356,484,22,C.white,'left',true);
 },
 urethra(c,R,t,tt){
  // 一輪 9 秒：滿 → 收縮、尿液由尿道排出 → 停 → 重新裝滿（快轉）
  const S=A.side,x=mod(Math.max(0,tt-.9),9),b=x<1.2?1:x<5.8?1-sm((x-1.2)/4.6)*.97:x<6.8?.03:mix(.03,1,sm((x-6.8)/2.2)),out=x>=1.2&&x<6.2,q=drawBladder(c,'bs',S,b,8);
  const p=[q.at('bottom'),...map(WIDE,S.urethra)],tip=p[p.length-1];c.save();c.beginPath();c.rect(290,76,650,446);c.clip();
  scrotum(c,t);
  if(x>=6.8)flow(c,q.ureters[0],t,4,.5,(px,py,a)=>{if(!inside([px,py+8],q.outline))drop(c,px,py,6,a);});
  if(out){stream(c,p,(x-5.6)/.6,(x-1.2)/.7,t,7);if(x>1.9)for(let i=0;i<2;i++){const g=mod(t*2+i/2);drop(c,tip[0]-g*3,tip[1]+8+g*28,5.5,1-g*.4);}}c.restore();
  if(out){const m=q.at('mid');for(const a of [-2.5,-1.57,-.6]){let r=20;while(r<140&&inside([m[0]+Math.cos(a)*r,m[1]+Math.sin(a)*r],q.outline))r+=2;arrow(c,m[0]+Math.cos(a)*(r+44),m[1]+Math.sin(a)*(r+44),m[0]+Math.cos(a)*(r+8),m[1]+Math.sin(a)*(r+8),C.cyan);}}
  pill(c,P('膀胱','Bladder'),932,240,{color:'#ffb4a8',anchor:q.at('wall')});pill(c,P('尿道','Urethra'),304,300,{active:true,anchor:along(p,.55)});pill(c,P('體外','Outside'),304,398,{color:C.urine,anchor:[tip[0]-2,tip[1]]});
  pill(c,x<1.2?P('出口關著','Outlet closed'):x<5.8?P('膀胱收縮，尿液排出','Bladder squeezes, urine leaves'):x<6.8?P('排空了','Emptied'):P('重新裝尿液','Filling again'),932,300,{active:true,color:out?C.cyan:C.urine});
  text(c,P('從側面看','Side view'),924,108,22,C.white,'right',true);text(c,P('← 身體前面','← Front of body'),306,108,22,C.white,'left',true);
 }
};
function chain(c,id){let x=310;ORGANS.forEach(([k,p],i)=>{const on=k===id,w=measure(c,p)+26;D.round(c,x,526,w,40,12,on?C.yellow:'rgba(11,26,21,.75)',on?C.white:C.edge);text(c,p,x+w/2,554,22,on?C.deep:C.white,'center');D.hit(x,526,w,40,'organ',k);x+=w;if(i<3){arrow(c,x+5,546,x+30,546,C.urine,3.5);x+=36;}});}

window.ExcArt=window.ExcArt||{};
window.ExcArt.urinary=function(c,s,t){
  const [id,name,role]=ORGANS.find(o=>o[0]===s.organ)||ORGANS[0],tt=Math.max(0,t-(s.start||0)),z=ease(tt/.9);
  body(c,id,t);D.round(c,290,20,650,560,16,'#16332b',C.edge);
  const from=sub(BODY,HIT[id]),R=AREA[id],cur=lerpRect(from,R,z),im=pic(file(PLATE[id]));
  if(z<.98)joinBoxes(c,from,cur,.5*(1-z));
  if(im){c.save();c.globalAlpha=clamp(z*1.3);c.drawImage(im,...cur);c.restore();}
  if(im&&z>=.98)SCENE[id](c,R,t,tt);
  text(c,name,310,60,28,C.yellow);text(c,role,920,60,24,C.cyan,'right');chain(c,id);
};
})();
