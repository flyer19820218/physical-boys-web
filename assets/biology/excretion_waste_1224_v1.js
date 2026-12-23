/* 「都是排出去，一樣嗎？」分頁的動畫：排泄與排遺，3D 器官版（2026-12-24）。
 * 由 excretion_water_1019_v1.js 的 window.ExcArt 掛勾呼叫，參數與原本的 drawWaste 相同；同一個 t 一定畫出同一個畫面。
 * 流程不變：全身位置 → 放大器官 → 從哪裡來、怎麼出去 → 掉進「排泄」或「排遺」分類箱。
 * 圖：excretion_waste3d_1224_v1/（本頁預算）、chest3d_1223_v1/（呼吸頁的胸腔畫格）、urinary3d_1224_v1/（泌尿頁），原檔都沒有改。
 * 血液鮮紅或暗紅，不畫藍色。分子、尿滴、血球、殘渣的數量、大小與快慢只是示意。
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,W3=window.WASTE3D,U3=window.URINARY3D,CH=window.CHEST3D,P=(zh,en)=>[zh,en];
const C={white:'#f2ecd9',yellow:'#fde047',cyan:'#55e9ff',red:'#ff8a8f',pink:'#f9a8c4',orange:'#fb923c',panel:'#1c3d34',deep:'#0b1a15',muted:'#b9cbbd',edge:'#47675d',ink:'#0b1a15',urine:'#f5c542',urea:'#c4b5fd',tan:'#d4a373'};
const TAU=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,ease=u=>1-Math.pow(1-clamp(u),3),sm=u=>{u=clamp(u);return u*u*(3-2*u);};
const rgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return `rgba(${n>>16&255},${n>>8&255},${n&255},${a})`;};
const BIO='assets/biology/',mine=n=>`${BIO}excretion_waste3d_1224_v1/${n}.webp?v=20261224-b`,uri=n=>`${BIO}urinary3d_1224_v1/${n}.webp?v=20261224-f`,chest=i=>`${BIO}chest3d_1223_v1/f${String(i).padStart(2,'0')}.webp?v=20261223-clear`;

// ── 圖片：第一次用到才載入，載完重畫 ──
const PICS={};
function pic(path){let im=PICS[path];if(!im){im=new Image();im.onload=()=>B.draw();im.src=path;PICS[path]=im;}return im.complete&&im.naturalWidth?im:null;}
const put=(c,path,r,a=1)=>{const im=pic(path);if(!im||a<=0)return;c.save();c.globalAlpha*=a;c.drawImage(im,...r);c.restore();};
// 最接近第 i 格、已經載入的胸腔畫格，載入途中不會空掉
function chestFrame(i){const n=CH.frames.length;for(const k of [24,12,6,3,1])for(let j=0;j<n;j+=k)pic(chest(j));for(let d=0;d<n;d++)for(const j of [i-d,i+d])if(j>=0&&j<n){const im=pic(chest(j));if(im)return im;}return null;}

// ── 小工具（多數沿用 excretion_urinary_1224_v1.js）──
const line=(c,pts,color,w=3)=>D.line(c,pts,color,w);
const FONT=size=>`700 ${size}px "Noto Sans TC", "JetBrains Mono", sans-serif`;
function text(c,p,x,y,size=22,color=C.white,align='left',halo=false){c.save();c.font=FONT(size);c.textAlign=align;if(halo){c.lineJoin='round';c.lineWidth=6;c.strokeStyle='rgba(11,26,21,.85)';c.strokeText(D.tr(p),x,y);}c.fillStyle=color;c.fillText(D.tr(p),x,y);c.restore();}
function measure(c,p,size=22){c.save();c.font=FONT(size);const w=c.measureText(D.tr(p)).width;c.restore();return w;}
function circle(c,x,y,r,fill,stroke,w=2){c.beginPath();c.arc(x,y,r,0,TAU);if(fill){c.fillStyle=fill;c.fill();}if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke();}}
function pill(c,p,x,y,{color=C.yellow,fill=null,active=false,anchor=null,maxX=708,minX=284}={}){
  const w=measure(c,p)+26,h=38;x=Math.max(minX,Math.min(x,maxX-w));
  if(anchor){const s=[Math.max(x+12,Math.min(x+w-12,anchor[0])),Math.max(y,Math.min(y+h,anchor[1]))];line(c,[s,anchor],C.ink,5);line(c,[s,anchor],color,2.5);circle(c,anchor[0],anchor[1],5,color,C.ink,1.5);}
  D.round(c,x,y,w,h,h/2,active?color:fill||'rgba(11,26,21,.9)',active?C.white:rgba(color,.8));text(c,p,x+w/2,y+27,22,active?C.deep:fill?C.white:color,'center');
}
function arrow(c,x1,y1,x2,y2,color,w=5){const go=(col,w,g)=>{const a=Math.atan2(y2-y1,x2-x1),L=15+g*2,H=9+g*1.4,ex=x2+Math.cos(a)*g,ey=y2+Math.sin(a)*g;line(c,[[x1,y1],[ex-L*.7*Math.cos(a),ey-L*.7*Math.sin(a)]],col,w);c.beginPath();c.moveTo(ex,ey);c.lineTo(ex-L*Math.cos(a)+H*Math.sin(a),ey-L*Math.sin(a)-H*Math.cos(a));c.lineTo(ex-L*Math.cos(a)-H*Math.sin(a),ey-L*Math.sin(a)+H*Math.cos(a));c.closePath();c.fillStyle=col;c.fill();};go(C.ink,w+5,3);go(color,w,0);}
function dashed(c,r,color=C.yellow,w=3){c.save();c.setLineDash([8,5]);c.strokeStyle=color;c.lineWidth=w;c.strokeRect(...r);c.restore();}
function joinBoxes(c,a,b,alpha=.5){c.save();c.setLineDash([7,6]);const col=rgba(C.yellow,alpha);line(c,[[a[0]+a[2],a[1]],[b[0],b[1]]],col,2);line(c,[[a[0]+a[2],a[1]+a[3]],[b[0],b[1]+b[3]]],col,2);c.restore();}
function lengths(ps){const d=[0];for(let i=1;i<ps.length;i++)d.push(d[i-1]+Math.hypot(ps[i][0]-ps[i-1][0],ps[i][1]-ps[i-1][1]));return d;}
function along(ps,u,d=lengths(ps)){const x=clamp(u)*d[d.length-1];let i=1;while(i<ps.length-1&&d[i]<x)i++;const f=(x-d[i-1])/((d[i]-d[i-1])||1);return[mix(ps[i-1][0],ps[i][0],f),mix(ps[i-1][1],ps[i][1],f)];}
function piece(ps,a,b){a=clamp(a);b=clamp(b);if(b<=a)return[];const d=lengths(ps),L=d[d.length-1],r=[along(ps,a,d)];ps.forEach((q,i)=>{if(d[i]>a*L&&d[i]<b*L)r.push(q);});r.push(along(ps,b,d));return r;}
function rbc(c,x,y,r,bright,a=1){c.save();c.globalAlpha=a;const e=(rx,ry,f,s)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,TAU);c.fillStyle=f;c.fill();if(s){c.strokeStyle=s;c.lineWidth=1.6;c.stroke();}};e(r,r*.66,bright?'#ef3e46':'#7a1f2b',bright?'#ffd0d0':'#e0a0a6');e(r*.42,r*.26,bright?'#c42f39':'#5e1520');c.restore();}
function drop(c,x,y,r,a=1){c.save();c.globalAlpha=a;c.beginPath();c.moveTo(x,y-r*1.6);c.bezierCurveTo(x+r*1.1,y-r*.4,x+r,y+r,x,y+r);c.bezierCurveTo(x-r,y+r,x-r*1.1,y-r*.4,x,y-r*1.6);c.fillStyle=C.urine;c.fill();c.strokeStyle=C.ink;c.lineWidth=1.5;c.stroke();circle(c,x-r*.3,y-r*.2,r*.25,'rgba(255,255,255,.7)');c.restore();}
function flow(c,ps,t,n,speed,draw){const d=lengths(ps);for(let i=0;i<n;i++){const u=mod(t*speed+i/n),[x,y]=along(ps,u,d);draw(x,y,u<.06?u/.06:u>.94?(1-u)/.06:1);}}
function boluses(c,ps,t,n,speed,w,len=.07){for(let i=0;i<n;i++){const u=mod(t*speed+i/n)*(1+len)-len,q=piece(ps,u,u+len);if(q.length){line(c,q,C.ink,w+3);line(c,q,C.urine,w);}}}
const lerpRect=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
const at=(r,q)=>[r[0]+q[0]*r[2],r[1]+q[1]*r[3]],map=(r,ps)=>ps.map(q=>at(r,q)),sub=(r,b)=>[...at(r,b),b[2]*r[2],b[3]*r[3]];
// 「|」＝指定的斷行處，避免把詞拆開
function rows(c,p,w,size=22){const str=D.tr(p),out=[];if(str.includes('|'))return str.split('|');c.save();c.font=FONT(size);let row='';for(const k of /[A-Za-z]/.test(str)?str.split(/(?<= )/):Array.from(str)){if(row&&c.measureText((row+k).trimEnd()).width>w){out.push(row.trim());row='';}row+=k;}out.push(row.trim());c.restore();return out;}
const center=(c,list,x,y,color,lh=26)=>list.forEach((r,i)=>text(c,r,x,y+i*lh,22,color,'center'));
const fade=(c,a,fn)=>{if(a<=0)return;c.save();c.globalAlpha*=a;fn();c.restore();};
// 物質符號：與本課其他分頁相同（尿素淡紫、鹽橘色）
const CO2=(c,x,y,s=5,a=1)=>fade(c,a,()=>{c.shadowColor='rgba(8,20,18,.8)';c.shadowBlur=6;D.co2(c,x,y,s);});
const H2O=(c,x,y,s=8,a=1)=>fade(c,a,()=>D.water(c,x,y,s));
const salt=(c,x,y,a=1)=>fade(c,a,()=>D.sphere(c,x,y,5.5,C.orange));
const urea=(c,x,y,a=1,k=1)=>fade(c,a,()=>{D.round(c,x-10*k,y-6.5*k,20*k,13*k,6.5*k,C.urea,C.ink);circle(c,x-4*k,y-2*k,2*k,'rgba(255,255,255,.75)');});
const residue=(c,x,y,w,rot=0,a=1)=>fade(c,a,()=>{c.translate(x,y);c.rotate(rot);put(c,mine('residue'),[-w/2,-w*.393,w,w*.786]);});
const sweatDrop=(c,x,y,r,a=1)=>fade(c,a,()=>{const g=c.createRadialGradient(x-r*.35,y-r*.4,0,x,y,r*1.3);g.addColorStop(0,'#fff');g.addColorStop(.35,'#bfe9ff');g.addColorStop(1,'#4fa9d8');circle(c,x,y,r,g,'rgba(11,26,21,.6)',1.5);});
function legend(c,x,y,w,items){D.round(c,x,y,w,38,12,'rgba(11,26,21,.88)',C.edge);const ws=items.map(q=>measure(c,q[1])+34),gap=(w-ws.reduce((a,b)=>a+b,0))/(items.length+1);let u=x+gap;items.forEach(([draw,p],i)=>{draw(u+12,y+19);text(c,p,u+30,y+27);u+=ws[i]+gap;});}

// ── 四種排出物 ──
const BODY=[20,20,230,560],AREA=[284,70,424,372],BLUEISH='#7dd3fc';
const WASTE={
 co2:{name:P('呼出二氧化碳','Exhaled carbon dioxide'),kind:'ex',origin:P('細胞呼吸產生','Made by cellular respiration'),exit:P('由肺呼出','Breathed out by the lungs'),box:W3.body.co2,main:[297,70,398,372],icon:(c,x,y)=>CO2(c,x,y,5.5)},
 urea:{name:P('尿液中的尿素','Urea in urine'),kind:'ex',origin:P('蛋白質代謝產生','Made from protein metabolism'),exit:P('腎臟形成|尿液排出','Kidneys remove it in urine'),box:W3.body.urea,main:[461,70,243,330],icon:(c,x,y)=>urea(c,x,y,1,1.35)},
 sweat:{name:P('汗液排出','Sweat loss'),kind:'ex',origin:P('水、鹽和|少量尿素','Water, salts, a little urea'),exit:P('由汗腺經|皮膚排出','Out through sweat glands in the skin'),box:[.03,.5,.17,.075],main:[284,72,424,368],icon:(c,x,y)=>sweatDrop(c,x,y,11)},
 faeces:{name:P('未吸收殘渣排出','Unabsorbed food residue'),kind:'eg',origin:P('沒有被吸收|的食物','Food that was never absorbed'),exit:P('由肛門排出','Out through the anus'),box:W3.body.faeces,main:[288,70,264,366],icon:(c,x,y)=>residue(c,x,y,34)}
};

// 左邊全身圖上的路線：離開身體的方向
const BODY_FLOW={
 co2(c,t){for(const k of ['airL','airR'])flow(c,map(BODY,W3.body[k]),t,3,.16,(x,y,a)=>CO2(c,x,y,2.6,a));const [x,y]=at(BODY,W3.body.nose);for(let i=0;i<3;i++){const g=mod(t*.45+i/3);CO2(c,x+14+g*34,y+4+Math.sin(g*5+i)*4,2.8,(1-g)*Math.min(1,g*6));}},
 urea(c,t){for(const k of ['ureterL','ureterR'])flow(c,map(BODY,W3.body[k]),t,3,.16,(x,y,a)=>drop(c,x,y,4,a));flow(c,map(BODY,W3.body.urethra),t,2,.4,(x,y,a)=>drop(c,x,y,4,a));},
 sweat(c,t){for(let i=0;i<16;i++){const g=mod(t*.22+i*.381),q=[[.42,.105],[.52,.09],[.58,.115],[.36,.33],[.62,.34],[.5,.4],[.1,.4],[.9,.41],[.09,.53],[.92,.55],[.4,.52],[.6,.55],[.3,.72],[.7,.74],[.13,.47],[.5,.62]][i],[x,y]=at(BODY,q);sweatDrop(c,x,y+sm((g-.5)/.5)*16,1.5+3*sm(g/.5),g<.85?1:(1-g)/.15);}},
 faeces(c,t){const p=map(BODY,W3.body.colon);flow(c,p,t,8,.05,(x,y,a)=>residue(c,x,y,9,x*.1,a));}
};
const SCENE={
 co2(c,R,tt){
  // 一輪 6 秒：先呼氣 3.2 秒（肺裡的二氧化碳經支氣管、氣管離開），再吸氣 2.8 秒（血液送來的二氧化碳又進到肺裡）
  const x=mod(tt-.9,6),out=x<3.2,b=out?.5+.5*Math.cos(Math.PI*x/3.2):.5-.5*Math.cos(Math.PI*(x-3.2)/2.8),u=b*(CH.frames.length-1),i=Math.min(CH.frames.length-2,Math.floor(u)),f=u-i,F=CH.frames,A=chestFrame(i),Z=chestFrame(i+1),pt=k=>at(R,[0,1].map(m=>mix(F[i][k][m],F[i+1][k][m],f)));
  c.save();c.beginPath();c.roundRect(...R,12);c.clip();if(A)c.drawImage(A,...R);if(Z&&Z!==A){c.globalAlpha=f;c.drawImage(Z,...R);c.globalAlpha=1;}
  const S=[[.3,.5],[.7,.5],[.36,.36],[.64,.34],[.4,.46],[.61,.46],[.29,.4],[.72,.4],[.37,.27],[.63,.24],[.33,.44],[.67,.42]];
  S.forEach((q,j)=>{const air=F[i].air[j%2],path=map(R,[q,...air.slice().reverse(),[air[0][0],.0]]),v=out?sm((x/3.2-(j*.37%1)*.42)/.58):0,p=along(path,v);CO2(c,p[0]+Math.sin(tt*2+j*2)*2,p[1]+Math.cos(tt*1.7+j)*2,4.6,out?(v>.93?(1-v)/.07:1):sm((x-3.2)/1.8-(j%4)*.12));});c.restore();
  const top=at(R,F[i].air[0][0]);if(out)arrow(c,top[0]+26,top[1]+26,top[0]+26,top[1]-10,C.cyan);
  pill(c,P('由口鼻呼出','Nose, mouth'),706,76,{color:C.cyan,anchor:[top[0]+32,top[1]+8]});
  pill(c,P('肺','Lungs'),288,128,{color:C.pink,anchor:pt('lung')});pill(c,P('橫膈','Diaphragm'),706,400,{color:C.yellow,anchor:pt('diaphragm')});
  pill(c,out?P('呼氣：排出二氧化碳','Exhale: CO₂ leaves'):P('吸氣：肺再充氣','Inhale: lungs refill'),288,400,{active:true,color:out?C.cyan:C.muted});
 },
 urea(c,R,tt){
  const A=U3.ureter;for(const k of ['L','R'])boluses(c,map(R,A[k].filter(q=>q[1]<.805)),tt,2,.13,5);
  flow(c,map(R,A.R.filter(q=>q[1]<.8)),tt,2,.13,(x,y,a)=>urea(c,x,y,a,.8));flow(c,map(R,A.L.filter(q=>q[1]<.8)),tt+2,2,.13,(x,y,a)=>urea(c,x,y,a,.8));
  // 膀胱下方：尿液由尿道離開
  const m=at(R,[.5,.955]);line(c,[m,[m[0],m[1]+20]],C.ink,11);line(c,[m,[m[0],m[1]+20]],'#e3cba4',8);flow(c,[[m[0],m[1]+4],[m[0],m[1]+54]],tt,3,.55,(x,y,a)=>drop(c,x,y,6,a));
  // 腎臟縱切面：從 3D 腎臟的位置長出來
  const from=sub(R,[.14,.07,.23,.28]),to=[288,76,148,181],z=ease((tt-1)/.9),cur=lerpRect(from,to,z);dashed(c,from,C.yellow,2.5);
  if(z>0){joinBoxes(c,cur,from,.45);put(c,uri('kidney_section'),cur,clamp(z*1.4));}
  if(z>.98){const M=ps=>ps.map(([x,y])=>[to[0]+x/852*to[2],to[1]+y/1040*to[3]]);
   flow(c,M([[845,405],[700,395],[560,405],[440,385],[350,380]]),tt,4,.2,(x,y,a)=>{rbc(c,x,y,6,true,a);urea(c,x-3,y-9,a,.65);});flow(c,M([[410,470],[520,480],[650,470],[830,460]]),tt,3,.2,(x,y,a)=>rbc(c,x,y,6,false,a));
   [[[300,300],[350,420],[430,560],[505,680],[525,1010]],[[300,650],[380,600],[470,620],[515,720],[530,1010]]].forEach((p,j)=>flow(c,M(p),tt+j*.7,3,.12,(x,y,a)=>{drop(c,x,y,5,a);urea(c,x+9,y,a,.65);}));}
  pill(c,P('腎臟','Kidney'),288,266,{color:C.red,anchor:[322,236]});pill(c,P('輸尿管','Ureter'),288,310,{anchor:along(map(R,A.R),.7)});pill(c,P('膀胱','Bladder'),288,354,{color:C.pink,anchor:at(R,[.4,.88])});
  legend(c,288,400,206,[[(x,y)=>urea(c,x,y),P('尿素','Urea')],[(x,y)=>drop(c,x,y+2,7),P('尿液','Urine')]]);
  pill(c,P('尿道','Urethra'),706,402,{color:C.white,anchor:[m[0]+3,m[1]+14]});
 },
 sweat(c,R,tt){
  const M=(x,y)=>[R[0]+x/687*R[2],R[1]+y/596*R[3]],ps=l=>l.map(q=>M(...q));put(c,mine('skin_section'),R);
  // 汗腺旁的微血管（示意）：血液送來水、鹽與少量尿素
  const cap=ps([[196,246],[190,300],[196,360],[204,420],[226,466],[268,480],[308,464],[326,420],[330,360],[326,300],[332,240]]),smo=[];for(let i=0;i<=60;i++){let q=[0,0],w=0;for(let k=-4;k<=4;k++){const g=Math.exp(-k*k/6),p=along(cap,(i+k)/60);q=[q[0]+p[0]*g,q[1]+p[1]*g];w+=g;}smo.push([q[0]/w,q[1]/w]);}
  const a=clamp((tt-.9)/.7);fade(c,a,()=>{line(c,smo,'#3a0b14',10);line(c,smo.slice(0,34),'#b9242c',7.5);line(c,smo.slice(33),'#7a1f2b',7.5);line(c,smo.map(q=>[q[0]-1.5,q[1]-1.5]),'rgba(255,190,190,.4)',2.5);flow(c,smo,tt,8,.09,(x,y,q)=>rbc(c,x,y,4.6,x<R[0]+R[2]*.42,q));});
  const DUCT=ps([[262,426],[240,408],[262,388],[286,404],[270,430],[250,392],[258,362],[265,330],[273,300],[265,270],[258,235],[262,205],[252,170],[248,140]]);
  line(c,piece(DUCT,.38,1),'rgba(125,211,252,.55)',5);
  const kinds=[(x,y,q)=>H2O(c,x,y,7,q),(x,y,q)=>H2O(c,x,y,7,q),(x,y,q)=>salt(c,x,y,q),(x,y,q)=>H2O(c,x,y,7,q),(x,y,q)=>H2O(c,x,y,7,q),(x,y,q)=>salt(c,x,y,q),(x,y,q)=>H2O(c,x,y,7,q),(x,y,q)=>urea(c,x,y,q,.75)];
  const gland=M(264,410);kinds.forEach((k,i)=>{const u=mod(tt*.11+i/8),s=along(smo,.25+.4*mod(i*.618)),q=u<.25?[mix(s[0],gland[0],sm(u/.25)*.75),mix(s[1],gland[1],sm(u/.25)*.75)]:along(DUCT,.3+.7*(u-.25)/.75);k(q[0],q[1],a*(u<.04?u/.04:u<.22?1:u<.25?(.25-u)/.03:u<.3?(u-.25)/.05:u>.96?(1-u)/.04:1));});
  // 汗孔：汗珠長大，再往下流
  const pore=M(248,130),g=mod(tt*.3),r=mix(3,12,sm(g/.6)),s=sm((g-.62)/.38);sweatDrop(c,pore[0]-s*34,pore[1]-4+s*20,r*(1-s*.3),1-s);for(const [x,y,k] of [[120,112,.2],[352,96,.55],[430,84,.8]]){const h=mod(tt*.2+k),q=M(x,y);sweatDrop(c,q[0],q[1],2+6*sm(h/.8),h>.85?(1-h)/.15:1);}
  pill(c,P('汗孔','Sweat pore'),288,76,{color:BLUEISH,anchor:M(246,140)});pill(c,P('汗腺','Gland'),288,268,{color:C.cyan,anchor:M(238,418)});pill(c,P('微血管','Capillary'),706,290,{color:C.red,anchor:M(329,360)});
  legend(c,288,402,416,[[(x,y)=>H2O(c,x,y,8),P('水','Water')],[(x,y)=>salt(c,x,y),P('鹽類','Salts')],[(x,y)=>urea(c,x,y),P('少量尿素','A little urea')]]);
 },
 faeces(c,R,tt){
  const pt=map(R,W3.colon.path);put(c,mine('colon_bg'),R);put(c,mine('colon'),R);
  const end=pt[pt.length-1],path=[...pt,[end[0],end[1]+26]];
  flow(c,path,tt,20,.035,(x,y,a)=>residue(c,x,y,27,x*.05+y*.04,a));
  c.save();c.beginPath();c.rect(R[0],R[1],R[2],end[1]-R[1]-2);c.clip();put(c,mine('colon'),R,.5);c.restore();   // 蓋回半透明的腸壁，殘渣看起來在管子裡
  // 降結腸的一小段縱剖面：由上往下送
  const from=sub(R,W3.colon.box),to=[578,78,124,216],z=ease((tt-1)/.9),cur=lerpRect(from,to,z);dashed(c,from,C.yellow,2.5);
  if(z>0){joinBoxes(c,from,cur,.45);put(c,mine('colon_cut'),cur,clamp(z*1.4));dashed(c,cur,rgba(C.yellow,.8),2);}
  if(z>.98){const mx=to[0]+to[2]/2;c.save();c.beginPath();c.rect(...to);c.clip();
   for(let i=0;i<4;i++){const u=mod(tt*.07+i/4),y=to[1]-34+u*(to[3]+68);residue(c,mx+Math.sin(i*2.4)*5,y,64+6*Math.sin(i*3),Math.sin(i*1.9)*.5+tt*.05);}
   for(let i=0;i<6;i++){const u=mod(tt*.22+i/6),d=i%2?1:-1,y=to[1]+24+i*33;H2O(c,mx+d*mix(24,58,sm(u)),y+u*8,6.5,Math.min(1,u*5,(1-u)*4));}c.restore();}
  pill(c,P('小腸','Small bowel'),R[0]+R[2]/2-measure(c,P('小腸','Small bowel'))/2-20,206,{color:C.muted});pill(c,P('大腸','Large bowel'),288,76,{color:C.pink,anchor:at(R,[.4,.165])});pill(c,P('肛門','Anus'),288,396,{color:C.white,anchor:[end[0]-4,end[1]-2]});
  pill(c,P('未吸收的殘渣','Not absorbed'),706,306,{color:C.tan,anchor:z>.98?[640,250]:null});
  if(z>.98)pill(c,P('水分被大腸吸收','Water absorbed'),706,354,{color:BLUEISH});
 }
};

// ── 右欄：東西沿著軌道往下走，先看從哪裡來，再看怎麼出去 ──
function node(c,p,y,on,col){D.round(c,750,y,180,88,12,on?col:C.panel,on?C.white:C.edge);const r=rows(c,p,164);center(c,r,840,y+52-(r.length-1)*13,on?C.deep:C.white);}
// 分類箱：後緣、掉進去的東西、前板依序畫，東西會落到箱子裡
function bin(c,x,on,col,item){
  const y=462,w=330;c.beginPath();c.moveTo(x+18,y);c.lineTo(x+w-18,y);c.lineTo(x+w,y+22);c.lineTo(x,y+22);c.closePath();const g=c.createLinearGradient(0,y,0,y+22);g.addColorStop(0,'#07120e');g.addColorStop(1,on?rgba(col,.35):'#142b24');c.fillStyle=g;c.fill();c.strokeStyle=on?col:C.edge;c.lineWidth=2.5;c.stroke();
  item();const f=c.createLinearGradient(0,y+20,0,y+118);f.addColorStop(0,on?'#2c5b4f':'#1d3d34');f.addColorStop(1,'#10271f');D.round(c,x,y+20,w,98,10,f,on?col:C.edge);line(c,[[x+10,y+23],[x+w-10,y+23]],on?C.white:rgba(C.white,.3),2);
}
const BINS=[['ex',270,P('排泄','Excretion'),P('細胞代謝產生的廢物','Waste made by cell metabolism'),C.cyan],['eg',610,P('排遺','Egestion'),P('沒有被吸收的食物殘渣','Food residue never absorbed'),C.tan]];

window.ExcArt=window.ExcArt||{};
window.ExcArt.waste_origin=function(c,s,t){
  const id=WASTE[s.case]?s.case:'co2',q=WASTE[id],tt=Math.max(0,t-(s.start||0)),z=ease(tt/.9);
  D.round(c,...BODY,16,'#16332b',C.edge);c.save();c.beginPath();c.roundRect(...BODY,16);c.clip();put(c,mine('body_'+id),BODY);BODY_FLOW[id](c,t);c.restore();D.round(c,...BODY,16,null,C.edge);
  const from=sub(BODY,q.box);dashed(c,from);text(c,P('全身位置','Body view'),135,570,22,C.white,'center',true);
  D.round(c,270,20,670,430,16,'#16332b',C.edge);text(c,q.name,288,54,26,C.yellow);
  // 放大：全身圖上的那一塊長大成右邊的圖
  if(z<.98){const cur=lerpRect(from,q.main,z);joinBoxes(c,from,cur,.5);c.save();c.globalAlpha=clamp(z*1.3);if(id==='co2'){const im=chestFrame(24);if(im)c.drawImage(im,...cur);}else for(const p of {urea:[uri('ureter')],sweat:[mine('skin_section')],faeces:[mine('colon_bg'),mine('colon')]}[id])put(c,p,cur);c.restore();}
  else{joinBoxes(c,from,AREA,.28);if(id==='urea')put(c,uri('ureter'),q.main);SCENE[id](c,q.main,tt);}
  // 時間：1.0 從哪裡來 → 2.6 怎麼出去 → 4.0 掉下去 → 5.0 進箱
  const col=q.kind==='ex'?C.cyan:C.tan,s1=tt>=1,s2=tt>=2.6,s3=tt>=4,done=tt>=5,X=730;
  line(c,[[X,96],[X,428]],rgba(C.white,.22),5);
  text(c,P('從哪裡來？','Where from?'),840,84,22,s1?C.yellow:C.muted,'center');node(c,q.origin,96,s1&&!s2,C.yellow);
  text(c,P('怎麼出去？','How out?'),840,226,22,s2?C.yellow:C.muted,'center');node(c,q.exit,238,s2&&!s3,C.yellow);arrow(c,X,196,X,214,C.yellow,4);arrow(c,X,340,X,358,C.yellow,4);
  D.round(c,750,362,180,68,12,s3?C.yellow:'rgba(11,26,21,.6)',s3?C.white:C.edge);{const r=rows(c,P('分類看來源','Sort by where it came from'),164);center(c,r,840,404-(r.length-1)*13,s3?C.deep:C.muted);}
  const tx=q.kind==='ex'?435:775,ride=[X,tt<2.6?mix(140,282,sm((tt-2)/.6)):mix(282,396,sm((tt-3.4)/.6))],v=clamp(tt-4),p=v<=0?ride:[mix(X,tx,sm(v)),mix(396,467,v*v)-Math.sin(v*Math.PI)*14];
  BINS.forEach(([kind,x,name,note,k])=>{const on=done&&q.kind===kind;bin(c,x,on,k,()=>{if(on)q.icon(c,...p);});text(c,on?P('✓ '+name[0],'✓ '+name[1]):name,x+165,515,28,on?k:C.muted,'center');center(c,rows(c,note,306),x+165,543,on?C.white:C.muted,25);});
  if(s1&&!done){circle(c,p[0],p[1],20,'rgba(11,26,21,.85)',col,2.5);q.icon(c,...p);}
};
})();
