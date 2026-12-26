(async () => {
'use strict';
/* ========== 1. 課程資料：之後新增單元，只要在 UNITS 加一行 ========== */
const BASE = '%%BASE%%';
%%UNITS%%
// 網站上以「舊版清單」的高中區（index_classic.html #advanced）為準：那邊加一張卡片，古城就跟著多一課。
// 讀不到（離線、單獨開檔）就用上面那份內建清單。
async function syncUnits(){
  if(BASE||!/^https?:$/.test(location.protocol))return;
  try{
    const c=new AbortController(),t=setTimeout(()=>c.abort(),2500),r=await fetch('index_classic.html',{signal:c.signal,cache:'no-cache'});
    if(!r.ok)return;const doc=new DOMParser().parseFromString(await r.text(),'text/html');clearTimeout(t);
    const list=[];
    for(const sec of doc.querySelectorAll('#advanced section.category')){
      const head=(sec.querySelector('h2')||{}).textContent||'';
      const hall=/化學/.test(head)?'chem':/地科|地球|天文/.test(head)?'earth':/生物/.test(head)?'bio':'phys';
      const tab=hall==='phys'?head.replace(/^[^\u4e00-\u9fff]+/,'').trim():'';
      for(const a of sec.querySelectorAll('a.card[href]')){
        const q=k=>((a.querySelector(k)||{}).textContent||'').trim(),href=a.getAttribute('href'),title=q('.card-title');
        if(!title||!/^[\w\-./]+\.html(#[\w\-]*)?$/.test(href))continue;
        const known=UNITS.find(u=>u[2]===href); // 已經排好館別、頁籤的課沿用原本的分法（熱學獨立一頁籤）
        list.push([known?known[0]:hall,known?known[1]:tab,href,title,q('.card-sub'),q('.elite-badge'),a.classList.contains('card-tcfsh')]);
      }
    }
    if(list.length){UNITS.length=0;UNITS.push(...list)}
  }catch(e){}
}
await syncUnits();
const CITY = {
  phys:  { name:'物理館', sub:'力學、熱學、波動與光', color:'#ffcf6b' },
  chem:  { name:'化學館', sub:'物質的組成與變化',     color:'#ff9d74' },
  bio:   { name:'生物館', sub:'生命的構造與演化',     color:'#86e6c0' },
  earth: { name:'地科館', sub:'地球與星空',           color:'#b9bcff' },
};
// 還沒有課的館：燈暗、門關、名牌寫「施工中」。UNITS 裡一有它的課，就自動亮燈開放。
const OPEN = n => UNITS.some(u => u[0] === n);
/* ========== 2. 小工具 ========== */
const $ = s => document.querySelector(s), TAU = Math.PI*2;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}, rnd=(a,b)=>a+Math.random()*(b-a);
const seeded=s=>()=>{s=(s*16807)%2147483647;return s/2147483647};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);return c};
const store={get(){try{return sessionStorage.getItem('undersea-dived')}catch(e){return null}},set(){try{sessionStorage.setItem('undersea-dived','1')}catch(e){}}};
const calm=matchMedia('(prefers-reduced-motion: reduce)');
const lib=BakeLib(), SPEC=lib.SPEC, noise=lib.noise;

/* ========== 3. 貼圖：城堡在 Web Worker 烤好；瀏覽器不給用 Worker 時改在主執行緒分段烤 ========== */
const SP={}, waits=[];
function gotSprite(r){r.name=r.name.replace('biolit','bio');if(r.name in CITY||r.name==='vent'){const d=new Uint8Array(r.data);r.alpha=new Uint8Array(r.w*r.h);for(let i=0;i<r.alpha.length;i++)r.alpha[i]=d[i*4+3]} // 給「有沒有點到磚牆」用
  const c=cv(r.w,r.h);c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(r.data),r.w,r.h),0,0);SP[r.name]=Object.assign(r,{img:c,data:null});
  for(let i=waits.length-1;i>=0;i--)if(waits[i].need.every(n=>SP[n])){const f=waits.splice(i,1)[0].fn;f()}}
const when=(need,fn)=>(need=need.map(n=>n.replace('biolit','bio'))).every(n=>SP[n])?fn():waits.push({need,fn});
const BIO=OPEN('bio')?'lit':'';
const ORDER=['wall','phys','chem','earth','bio'+BIO,'door','vent','door_phys','door_chem','door_earth','door_bio'+BIO,'door_vent','gear24','gear14','bob','rock1','rock2','coralA','coralB','sponge','brain','ruin','arch','dome'];
const FISHQ=[0,10,5,8,3,9,1,2,4,6,7,11,12,13].map(i=>'shark_'+i); // 小鯊魚各角度
(function startBake(){const q=ORDER.concat(FISHQ),alive=[];let fell=false;
  const local=()=>{if(fell)return;fell=true;const rest=ORDER.concat(FISHQ).filter(n=>!SP[n.replace('biolit','bio')]);
    const step=()=>{const n=rest.shift();if(!n)return;if(!SP[n])gotSprite(lib.bake(n));setTimeout(step,16)};step()};
  try{const src='const L=('+BakeLib.toString()+')();onmessage=e=>{const r=L.bake(e.data);postMessage(r,[r.data])}';
    const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
    for(let i=0;i<Math.min(3,Math.max(2,(navigator.hardwareConcurrency||4)-1));i++){const w=new Worker(url);const next=()=>{const n=q.shift();if(n)w.postMessage(n);else w.terminate()};
      w.onmessage=e=>{if(!fell)gotSprite(e.data);next()};w.onerror=e=>{if(e.preventDefault)e.preventDefault();alive.forEach(x=>x.terminate());local()};alive.push(w);next()}
  }catch(e){local()}})();

/* 柔光點、氣泡、光束等小貼圖 */
function dot(rgb,p){const c=cv(128,128),g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);for(let i=0;i<=10;i++){const t=i/10;r.addColorStop(t,`rgba(${rgb},${Math.pow(1-t,p||2.2).toFixed(3)})`)}g.fillStyle=r;g.fillRect(0,0,128,128);return c}
const glowCache={};const glowDot=c=>{const k=c.map(x=>Math.round(clamp(x,0,1)*255)).join();return glowCache[k]||(glowCache[k]=dot(k,2.4))};
/* 氣泡：逐像素算一顆球。邊緣入射角大於臨界角會全反射，所以是亮的一圈；中央透明；左上高光、右下是折射後的亮弧 */
function bubbleSprite(N,warm,o){o=o||{};const c=cv(N,N),g=c.getContext('2d'),im=g.createImageData(N,N),d=im.data,R=N/2-1.5;
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x+.5-N/2)/R,v=(y+.5-N/2)/R,q=Math.sqrt(u*u+v*v);if(q>1.02)continue;
    const nz=Math.sqrt(Math.max(0,1-q*q)),a=Math.atan2(v,u),edge=clamp((1-q)*R*.75,0,1);
    const tir=sm(.70,.95,q), rim=Math.pow(q,14);
    const dirn=.55+.45*Math.cos(a-2.25);                         // 環的亮度不均勻，像映著城堡的燈
    let al=.05+.10*Math.pow(q,3)+tir*(.20+.30*dirn)+rim*(.30+.35*dirn), w=.0;
    const inner=sm(.52,.62,q)*(1-sm(.70,.80,q));al-=inner*.05;   // 臨界角內側的暗環
    const h1=Math.exp(-(Math.pow((u+.40)*.92+(v+.44)*.40,2)/.010+Math.pow((v+.44)*.92-(u+.40)*.40,2)/.034));
    const h2=Math.exp(-(Math.pow(u-.30,2)+Math.pow(v+.56,2))/.0035)*.6;
    const cres=Math.exp(-Math.pow((q-.80)/.075,2))*Math.pow(Math.max(0,Math.cos(a-.86)),3)*.85;
    w=clamp(h1*1.1+h2+cres*.7,0,1);al=clamp(al+h1+h2+cres*.6,0,1)*edge;
    const t=sm(-.5,.9,v)*(warm||0),base=[lerp(120,255,t),lerp(222,206,t),lerp(226,140,t)],i=(y*N+x)*4;
    d[i]=lerp(base[0],255,w);d[i+1]=lerp(base[1],255,w);d[i+2]=lerp(base[2],250,w);d[i+3]=al*255*(o.a||1)}
  g.putImageData(im,0,0);return c}
const BUB=[bubbleSprite(256,.15),bubbleSprite(256,.75),bubbleSprite(80,.1),bubbleSprite(80,.7),bubbleSprite(28,.2)];
const TINT=[[.10,1,.62],[1,.30,.62],[1,.80,.16]].map(c=>{const k=cv(96,96),g=k.getContext('2d');g.globalAlpha=.75;g.drawImage(dot(c.map(v=>v*255|0).join(),.9),8,8,80,80);g.globalAlpha=1;g.drawImage(BUB[2],0,0,96,96);return k}); // 燒瓶冒出來的彩色氣泡
const SOFTBUB=(()=>{const c=cv(192,192),g=c.getContext('2d'),r=g.createRadialGradient(96,96,0,96,96,94);[[0,.03],[.5,.06],[.70,.16],[.82,.42],[.90,.26],[1,0]].forEach(q=>r.addColorStop(q[0],`rgba(150,232,232,${q[1]})`));g.fillStyle=r;g.fillRect(0,0,192,192);
  const h=g.createRadialGradient(62,58,0,62,58,26);h.addColorStop(0,'rgba(240,255,252,.6)');h.addColorStop(1,'rgba(240,255,252,0)');g.fillStyle=h;g.fillRect(0,0,192,192);return c})();
const SNOW=dot('205,236,228',1.6), SMOKE=dot('120,140,132',1.3), WHITE=dot('255,255,255',2);
/* 探照光：光束沿路被海水吸收、散射，越遠越淡越藍綠 */
const BEAM=(()=>{const w=512,h=192,c=cv(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const s=(x+1)/w,hw=5+s*70,v=(y+.5-h/2)/hw,i=(y*w+x)*4,a=Math.exp(-v*v*2.6)*Math.exp(-s*3.0)*(1-sm(.7,1,s))*Math.min(1,14/hw+.35);d[i]=lerp(255,90,sm(0,.6,s));d[i+1]=lerp(226,230,s);d[i+2]=lerp(160,214,sm(0,.5,s));d[i+3]=a*235}g.putImageData(im,0,0);return c})();
/* 淺水光柱：中間亮、兩側柔 */
const SHAFT=(()=>{const w=96,h=256,c=cv(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const f=y/h,v=(x+.5-w/2)/(w*(.13+.30*f)),i=(y*w+x)*4;d[i]=214;d[i+1]=255;d[i+2]=238;d[i+3]=255*.42*Math.exp(-v*v*2.2)*Math.pow(1-f,1.4)*sm(0,.05,f)}g.putImageData(im,0,0);return c})();
/* 特殊氣體的字：老師自創字，只用 SVG 路徑畫，不用別的字代替 */
const QI=%%QIPATHS%%;
function drawQi(g,cx,cy,size,color,glow){g.save();g.translate(cx,cy);const k=size/1000;g.scale(k,k);g.translate(-490,-487);const base=g.getTransform();
  const go=()=>{for(const q of QI){g.setTransform(base);g.transform(1,0,0,-1,0,900);for(const t of q.t)g.transform(t[0],0,0,t[1],t[2],t[3]);g.fill(q.p)}};
  g.fillStyle=color;if(glow){g.shadowColor='#5effc6';g.shadowBlur=glow;go();go()}g.shadowBlur=0;go();g.restore()}
QI.forEach(q=>q.p=new Path2D(q.d));
const YCB=(()=>{const c=cv(300,300),g=c.getContext('2d');g.globalAlpha=.55;g.drawImage(dot('80,255,196',1.5),12,12,276,276);g.globalAlpha=1;drawQi(g,150,152,158,'#d8ffee',26);g.drawImage(BUB[0],8,8,284,284);return c})();
{const c=$('#ball canvas'),g=c.getContext('2d');g.globalAlpha=.6;g.drawImage(dot('80,255,196',1.3),20,20,600,600);g.globalAlpha=1;g.drawImage(bubbleSprite(620,.1),10,10)}

/* ========== 4. 版面 ========== */
const world=$('#world'),C=[0,1,2,3,4].map(i=>$('#c'+i)),G=C.map(c=>c.getContext('2d'));
let W=0,H=0,DF=1,D=1,D1=1,Q=1,L=null;
function layout(){const P=W/H<1.12,L={P,u:P?Math.min(W*.0375,H*.0288):Math.min(W*.0238,H*.0405),c:{}};const u=L.u;
  L.hz=P?.30*H:.55*H;
  const set=(n,x,y,k,col)=>L.c[n]={x:x*W,y:y*H,f:u*k/SPEC[n][2],u:u*k,col};
  const bio=OPEN('bio')?[.55,1,.62]:[.10,.24,.20];
  if(P){set('phys',.262,.450,.86,[1,.66,.26]);set('chem',.735,.450,.86,[1,.46,.2]);set('bio',.265,.872,.86,bio);set('earth',.735,.872,.84,[.52,.56,1]);set('vent',.505,.640,.34,[1,.5,.25])}
  else{set('phys',.128,.745,.84,[1,.66,.26]);set('chem',.376,.715,.86,[1,.46,.2]);set('bio',.628,.745,.85,bio);set('earth',.872,.715,.80,[.52,.56,1]);set('vent',.258,.820,.34,[1,.5,.25])}
  L.gaps=P?[.5,.52]:[.252,.502,.752];
  return L}
const at=(n,x,y)=>{const c=L.c[n],s=SPEC[n];return[c.x+(x-s[0]/2)*c.f,c.y+(y-s[3])*c.f]};

/* 靜態層：水色、遠景遺蹟、沙床（只畫一次） */
function tinted(s,col,a){const c=cv(s.w,s.h),g=c.getContext('2d');g.drawImage(s.img,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,s.w,s.h);return c}
let floorImg=null;
function makeFloor(){ // 沙床：真的把每個像素投影回海床平面，算沙紋與各城燈光的照亮範圍
  const k=Math.min(1,900/W),w=Math.ceil(W*k),y0=L.hz-H*.06,h=Math.ceil((H-y0)*k),c=cv(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data;
  const li=Object.values(L.c).map(c=>({x:c.x,y:c.y+c.u*.3,u:c.u,c:c.col}));
  for(let x=0;x<w;x++){const X=x/k,hill=(noise(X/W*3.2+4,1.5,0)-.5)*H*.055+(noise(X/W*9,7.5,0)-.5)*H*.012;
    for(let y=0;y<h;y++){const Y=y0+y/k,v=(Y-L.hz-hill)/(H-L.hz);const i=(y*w+x)*4;if(v<0)continue;
      const z=1/(v+.085),wx=(X/W-.5)*z*2.4*(W/H),wz=z*2.2,n=noise(wx*1.1+9,wz*1.1,2),ph=wz*7.5+wx*1.1+n*7+noise(wx*4,wz*4,5)*1.3;
      const amp=sm(.05,.42,v)*.62,s=Math.sin(ph),sl=Math.cos(ph),gr=noise(X*.45,Y*.9,1)*.5+noise(X*1.3,Y*1.9,3)*.5;
      let r=.004+.004*v,G=.056+.030*v,b=.072+.034*v;const t=(.72+.28*s*amp)*(.72+.35*n)*(.86+.28*gr);r*=t;G*=t;b*=t;
      for(const l of li){const dx=(X-l.x)/(l.u*7.2),dy=(Y-l.y)/(l.u*(Y>l.y?2.9:1.4)),d2=dx*dx+dy*dy;if(d2>9)continue;const dd=Math.sqrt(d2),I=2.3/(1+d2*5.5)/(1+d2*.4)*(1-sm(2,3,dd)),sg=clamp((l.y-Y)/(l.u*1.6),-1,1);
        const f=I*(.60+.40*sl*amp*sg*1.5)*(.70+.45*gr);r+=l.c[0]*f*.56*Math.exp(-dd*.55);G+=l.c[1]*f*.40;b+=l.c[2]*f*.36}
      const fog=Math.exp(-v*5.2);r=lerp(r,.012,fog);G=lerp(G,.090,fog);b=lerp(b,.118,fog);
      d[i]=255*Math.pow(1-Math.exp(-r*1.5),.48);d[i+1]=255*Math.pow(1-Math.exp(-G*1.5),.48);d[i+2]=255*Math.pow(1-Math.exp(-b*1.5),.48);d[i+3]=255*sm(0,.13,v)}}
  g.putImageData(im,0,0);floorImg={c,y0}}
function blit(g,n,x,y,s,img,flip){const sp=SP[n];g.save();g.translate(x,y);g.scale(flip?-s:s,s);g.drawImage(img||sp.img,-sp.w/2,-SPEC[n][3]);g.restore()}
function paintBack(){const g=G[0];g.setTransform(D1,0,0,D1,0,0);const a=g.createLinearGradient(0,0,0,H);a.addColorStop(0,'#0a3b4a');a.addColorStop(.3,'#0a4353');a.addColorStop(L.hz/H,'#0d5160');a.addColorStop(1,'#06262f');g.fillStyle=a;g.fillRect(0,0,W,H);
  // 頂部壓暗：這個深度已經幾乎沒有陽光
  const b=g.createRadialGradient(W/2,L.hz,0,W/2,L.hz,Math.max(W,H)*.75);b.addColorStop(0,'rgba(24,120,130,.34)');b.addColorStop(.5,'rgba(10,66,80,.05)');b.addColorStop(1,'rgba(3,20,28,.62)');g.fillStyle=b;g.fillRect(0,0,W,H);
  const fogged=(n,x,y,s,al,flip)=>{if(!SP[n])return;const w=SP[n];const t=tinted(w,'#0d4b5a',al),q=cv(w.w*.5,w.h*.5);const qg=q.getContext('2d');qg.drawImage(t,0,0,q.width,q.height);g.save();g.translate(x,y);g.scale(flip?-s:s,s);g.drawImage(q,-w.w/2,-SPEC[n][3],w.w,w.h);g.restore()};
  const R=L.u/44, hz=L.hz;
  if(L.P){fogged('dome',W*.5,hz+H*.03,R*1.25,.80);fogged('ruin',W*.12,hz+H*.02,R*.95,.86);fogged('arch',W*.86,hz+H*.03,R*1.15,.82,1);fogged('ruin',W*.70,hz+H*.012,R*.7,.90,1)}
  else{fogged('ruin',W*.07,hz-H*.01,R*1.0,.88,1);fogged('dome',W*.275,hz+H*.0,R*1.15,.86);fogged('ruin',W*.545,hz-H*.004,R*1.15,.84);fogged('arch',W*.80,hz+H*.01,R*1.4,.80);fogged('dome',W*.93,hz-H*.005,R*1.35,.88,1);fogged('arch',W*.43,hz-H*.01,R*.8,.92)}
  // 水中的燈光暈
  g.globalCompositeOperation='lighter';for(const n in L.c){const c=L.c[n],r=c.u*(n=='vent'?8:12.5);g.globalAlpha=n=='vent'?.12:.30;g.drawImage(glowDot([c.col[0]*.42,c.col[1]*.62,c.col[2]*.55]),c.x-r,c.y-c.u*5-r,r*2,r*2)}
  g.globalAlpha=1;g.globalCompositeOperation='source-over';
  g.drawImage(floorImg.c,0,floorImg.y0,W,H-floorImg.y0)}
/* 城堡層（透明底，蓋在遠處氣泡與魚群前面） */
let castlesOn=false;
function paintCity(){const g=G[2];g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,C[2].width,C[2].height);g.setTransform(D,0,0,D,0,0);g.imageSmoothingQuality='high';
  const soft=(x,y,rx,ry,col,a)=>{g.save();g.translate(x,y);g.scale(rx,ry);g.globalAlpha=a;g.drawImage(glowDot(col),-1,-1,2,2);g.restore()};
  for(const n of Object.keys(L.c).sort((a,b)=>L.c[a].y-L.c[b].y)){if(!SP[n])continue;const c=L.c[n];
    soft(c.x,c.y+c.u*.7,c.u*7.2,c.u*1.9,[.01,.06,.075],.75);
    blit(g,n,c.x,c.y,c.f);
    g.globalCompositeOperation='lighter';for(const q of SP[n].glows){const p=at(n,q.x,q.y),r=q.r*c.f*1.15;g.globalAlpha=.40*q.k;g.drawImage(glowDot(q.c.map(v=>v*.9)),p[0]-r,p[1]-r,r*2,r*2)}
    g.globalCompositeOperation='source-over';g.globalAlpha=1;
    // 沙子淤到基座邊
    soft(c.x,c.y+c.u*(n=='phys'?1.75:n=='earth'?2.0:1.55),c.u*7.4,c.u*.62,[.02+c.col[0]*.30,.06+c.col[1]*.24,.05+c.col[2]*.22],.85)}
  for(const r of L.rocks)if(SP[r.n])blit(g,r.n,r.x,r.y,r.s,null,r.flip);
  castlesOn=true}

/* ========== 5. 海裡的東西 ========== */
let kelp=[],corals=[],snow=[],vents=[],schools=[],puffs=[],bubbles=[],gases=[];
function populate(){const R=seeded(P2(77)),u=L.u;kelp=[];corals=[];snow=[];vents=[];
  function P2(x){return x}
  // 前景岩石
  L.rocks=L.P?[{n:'rock2',x:W*.015,y:H*1.0,s:u/34},{n:'rock1',x:W*.985,y:H*1.0,s:u/38,flip:1},{n:'rock1',x:W*.02,y:H*.575,s:u/80},{n:'rock2',x:W*.985,y:H*.60,s:u/70,flip:1}]
    :[{n:'rock2',x:W*.005,y:H*1.0,s:u/27},{n:'rock1',x:W*.30,y:H*1.035,s:u/30},{n:'rock1',x:W*.985,y:H*1.05,s:u/28,flip:1},{n:'rock2',x:W*.60,y:H*1.04,s:u/40,flip:1},{n:'rock2',x:W*.502,y:H*.775,s:u/120,flip:1},{n:'rock1',x:W*.752,y:H*.785,s:u/125,flip:1}];
  const K=(x,y,n,len,sp)=>{for(let i=0;i<n;i++){const t=(R()-.5);kelp.push({x:x+t*sp,y:y+Math.abs(t)*u*.5+R()*u*.3,l:len*(.62+R()*.5),w:u*(.26+R()*.16),ph:R()*6,sp:.55+R()*.25,hue:R(),leaf:R()<.35,b:(R()-.5)*.25})}};
  if(L.P){K(W*.05,H*.985,8,u*8.5,u*4.5);K(W*.95,H*.99,7,u*7.5,u*4.5);K(W*.03,H*.60,4,u*4.5,u*2);K(W*.97,H*.62,4,u*4.5,u*2);K(W*.535,H*.99,4,u*3,u*2.6)}
  else{K(W*.035,H*1.0,9,u*7.8,u*5.5);K(W*.985,H*1.01,6,u*4.6,u*4.0);K(W*.502,H*.80,4,u*4.2,u*1.3);K(W*.752,H*.80,4,u*4.0,u*1.3);K(W*.315,H*1.0,5,u*3.4,u*3.2);K(W*.615,H*1.01,5,u*3.6,u*3.2)}
  const Cc=(n,x,y,s,f)=>corals.push({n,x,y,s:s*u,f,ph:R()*6});
  if(L.P){Cc('coralB',W*.085,H*1.0,1/44);Cc('sponge',W*.505,H*1.0,1/70);Cc('coralA',W*.955,H*1.0,1/50,1);Cc('brain',W*.61,H*1.01,1/58);Cc('coralA',W*.37,H*.655,1/90);Cc('coralB',W*.62,H*.665,1/95,1)}
  else{Cc('coralB',W*.115,H*1.0,1/40);Cc('sponge',W*.215,H*1.0,1/58);Cc('coralA',W*.385,H*1.0,1/50,1);Cc('brain',W*.475,H*1.01,1/56);Cc('coralB',W*.70,H*1.005,1/46,1);Cc('coralA',W*.775,H*.985,1/62);Cc('sponge',W*.510,H*.82,1/100);Cc('coralB',W*.752,H*.83,1/100)}
  const m=Math.round(clamp(W*H/9500,50,150));for(let i=0;i<m;i++)snow.push({x:Math.random()*W,y:Math.random()*H,z:i<m*.6?0:1,s:Math.pow(Math.random(),2)*1.7+.7,v:rnd(3,9),ph:Math.random()*6});
  // 會冒泡的地方：熱泉口、海床裂縫
  const v=(x,y,rate,r,z,warm)=>vents.push({x,y,rate,r,z,warm,t:Math.random()*2,burst:0});
  if(L.P){v(W*.60,H*.655,.6,5,1);v(W*.50,H*.93,.8,6,1);v(W*.09,H*.93,.5,6,1);v(W*.93,H*.94,.5,6,1);v(W*.42,H*.36,.5,2.4,0);v(W*.62,H*.36,.4,2.2,0)}
  else{v(W*.500,H*.80,.7,5.5,1);v(W*.06,H*.93,.45,7,1);v(W*.445,H*.96,.5,6,1);v(W*.755,H*.80,.7,5,1);v(W*.24,H*.57,.5,2.2,0);v(W*.52,H*.57,.5,2.4,0);v(W*.80,H*.58,.4,2.2,0)}
  L.vv=[];if(SP.vent)for(const k of['v1','v2','v3']){const q=SP.vent.marks[k],p=at('vent',q.x,q.y);const o={x:p[0],y:p[1],rate:3.4,r:3.2*L.c.vent.u/18,z:1,warm:1,t:0,burst:0,hot:1};vents.push(o);L.vv.push(o)}
  if(SP.chem)['f1','f2','f3'].forEach((k,i)=>{const q=SP.chem.marks[k],p=at('chem',q.x,q.y);vents.push({x:p[0],y:p[1],rate:1,r:[8,6,6][i]*L.u/28,z:1,warm:0,t:i*.6,burst:0,tint:i+1})});
  schools=[school(0),school(1)];schools[0].x=W*(schools[0].dir>0?.45:.6)}
const MAXB=230;
/* 氣泡上升：水壓變小 → 體積變大（這裡只做「略微」變大）；越大的浮得越快 */
function bub(x,y,r,z,warm,must,tint){if(!must&&bubbles.length>(lite?110:MAXB))return;bubbles.push({x,y,y0:y,r0:r,r,z,tint:tint||0,warm:warm?1:0,ph:Math.random()*TAU,w:rnd(1.4,2.8),amp:rnd(.4,1.3)*(3+r*.55),v:(34+Math.sqrt(r)*22)*(z==0?.55:z==2?1.5:1),x0:x,a:0})}
function seedBubbles(){bubbles=[];for(let i=0;i<64;i++){const big=Math.random()<.26;bub(Math.random()*W,Math.random()*H,big?rnd(12,30):Math.pow(Math.random(),2)*7+1.6,Math.random()<.36?0:1,Math.random()<.3)}for(let i=0;i<4;i++)bub(Math.random()*W,Math.random()*H,rnd(34,60),2)}
function stepBubbles(dt,t){for(const v of vents){v.t-=dt;if(v.t<=0){if(v.burst<=0){v.burst=v.hot?3:3+Math.random()*7|0;v.t=v.hot?.25:rnd(.6,2.6)/v.rate}else{v.burst--;v.t=v.hot?rnd(.05,.2):rnd(.07,.2);const big=!v.hot&&!v.tint&&v.z&&Math.random()<.13;bub(v.x+rnd(-1,1)*v.r*(v.hot?1:2.6),v.y,big?rnd(14,26):v.r*rnd(.35,1.25),v.z,v.warm||Math.random()<.25,0,v.tint)}}}
  if(Math.random()<dt*.75)bub(Math.random()*W,H+30,rnd(14,30),1,Math.random()<.4);
  if(Math.random()<dt*.2)bub(Math.random()*W,H+80,rnd(34,64),2);
  for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];if(b.wait>0){b.wait-=dt;continue}b.a=Math.min(1,b.a+dt*(b.kid?16:4));if(b.vx||b.vy){const q=Math.exp(-dt*5.5);b.vx*=q;b.vy*=q;b.x0+=b.vx*dt;b.y+=b.vy*dt}b.y-=b.v*dt;const up=clamp((b.y0-b.y)/H,0,1);b.r=b.r0*(1+.38*up);b.x=b.x0+Math.sin(t*b.w+b.ph)*b.amp+Math.sin(t*.35+b.y*.006)*7;if(b.y<-b.r*2)bubbles.splice(i,1)}}
/* 戳破氣泡：水裡的氣泡不會變成水滴掉下去，而是薄膜從觸點裂開，分裂成許多小氣泡，繼續往上升 */
const pops=[],refill=[];
const swayAt=(b,t)=>Math.sin(t*b.w+b.ph)*b.amp+Math.sin(t*.35+b.y*.006)*7;
function bubbleAt(x,y,slack,minR,x1,y1){let best=null,bd=1e9;const X=x1==null?x:x1,Y=y1==null?y:y1,dx=X-x,dy=Y-y,q=dx*dx+dy*dy;
  for(const list of[bubbles,burst])for(const b of list){if(b.r<minR||b.wait>0)continue;const k=q?clamp(((b.x-x)*dx+(b.y-y)*dy)/q,0,1):0,d=Math.hypot(b.x-x-dx*k,b.y-y-dy*k);if(d>Math.max(b.r,slack))continue;
    if(b.z===0&&Object.keys(L.c).some(n=>solidCastle(n,b.x,b.y)))continue; // 躲在城堡後面、看不到的不算
    const s=d-b.r;if(s<bd){bd=s;best={b,list,px:x+dx*k,py:y+dy*k}}}
  return best}
function popBubble(h){const{b,list}=h,R=b.r;list.splice(list.indexOf(b),1);let ox=h.px-b.x,oy=h.py-b.y;const d=Math.hypot(ox,oy);if(d>R*.9){ox*=R*.9/d;oy*=R*.9/d}
  const z=b.z==null?1:b.z,n=bubbles.length>MAXB+50?3:R<6?3:Math.round(clamp(5+R*.22,6,15)),kids=[];
  for(let i=0;i<n;i++){const a=i/n*TAU+rnd(-.3,.3),q=rnd(.45,.88)*R,x=Math.cos(a)*q,y=Math.sin(a)*q,v=R*rnd(1.6,3.6)+26,kr=Math.max(1.3,R*(R<6?rnd(.34,.52):.13+.27*Math.pow(Math.random(),1.8)));
    const c={x:b.x+x*(calm.matches?1.5:1),y:b.y+y*(calm.matches?1.5:1),y0:b.y,r0:kr,r:kr,z:z==2?1:z,warm:b.warm||0,tint:b.tint||0,ph:Math.random()*TAU,w:rnd(1.4,2.8),amp:rnd(.4,1.1)*(2+kr*.5),v:(34+Math.sqrt(kr)*22)*(z==0?.55:1),a:0,kid:1,vx:Math.cos(a)*v-ox*.8,vy:Math.sin(a)*v-oy*.8,wait:calm.matches?0:Math.hypot(x-ox,y-oy)/(R*2)*.13};c.x0=c.x-swayAt(c,T);bubbles.push(c);kids.push(c)}
  if(calm.matches){setTimeout(()=>{bubbles=bubbles.filter(c=>!kids.includes(c));if(!b.kid)bub(Math.random()*W,Math.random()*H*.8,R,z,b.warm);still()},2600);still();return}
  pops.push({x:b.x,y:b.y,ox,oy,r:R,t:0,z,s:Math.random()*6,img:b.tint?TINT[b.tint-1]:z==2?SOFTBUB:BUB[R<5?4:(R<20?2:0)+(b.warm||0)]});
  if(!b.kid&&list===bubbles)refill.push({t:rnd(.8,3),r:b.r0,z,warm:b.warm})}
function stepPops(dt){for(let i=pops.length-1;i>=0;i--)if((pops[i].t+=dt)>.32)pops.splice(i,1);
  // 破一顆，海床就再補一顆，不會越點越少
  for(let i=refill.length-1;i>=0;i--){const q=refill[i];if((q.t-=dt)<=0){refill.splice(i,1);bub(Math.random()*W,H+q.r*1.2,q.r,q.z,q.warm,1)}}}
function drawPops(g){for(const p of pops){const q=p.t/.32,R=p.r,h=R*2.05*sm(0,.62,q);
    const edge=()=>{for(let i=0;i<=48;i++){const a=i%48/48*TAU,e=h*(1+.05*Math.sin(a*3+p.s)+.025*Math.sin(a*5-p.s));g[i?'lineTo':'moveTo'](p.ox+Math.cos(a)*e,p.oy+Math.sin(a)*e)}};
    g.save();g.translate(p.x,p.y);
    if(q<.66){const sh=R*(1-.10*q);g.save();g.beginPath();g.rect(-R*1.2,-R*1.2,R*2.4,R*2.4);edge();g.clip('evenodd');g.globalAlpha=(p.z==0?.5:.95)*(1-sm(.42,.66,q));g.drawImage(p.img,-sh,-sh,sh*2,sh*2);g.restore();
      g.save();g.beginPath();g.arc(0,0,R*.98,0,TAU);g.clip();g.beginPath();edge();g.lineWidth=Math.max(1,R*.035);g.strokeStyle='#dffcf4';g.globalAlpha=.6*(1-sm(.3,.62,q));g.stroke();g.restore()}
    g.globalAlpha=.26*Math.pow(1-q,1.4);g.strokeStyle='#cffff4';g.lineWidth=1+1.6*(1-q);g.beginPath();g.arc(0,0,R+(R*.75+12)*(1-Math.pow(1-q,2)),0,TAU);g.stroke();g.restore()}g.globalAlpha=1}
function drawBubble(g,b,t){if(b.wait>0)return;const r=b.r;if(b.z==2){g.globalAlpha=.42*b.a;g.drawImage(SOFTBUB,b.x-r,b.y-r,r*2,r*2);return}
  g.globalAlpha=(b.z==0?.42:.92)*b.a;if(b.tint){g.drawImage(TINT[b.tint-1],b.x-r,b.y-r,r*2,r*2);return}if(r<5){g.drawImage(BUB[4],b.x-r,b.y-r,r*2,r*2);return}
  const k=r>13?.075:.045,q=Math.sin(t*5.2+b.ph*3)*k+(r>13?.05:.02),w=r*(1+q),h=r*(1-q);g.drawImage(BUB[(r<20?2:0)+b.warm],b.x-w,b.y-h,w*2,h*2)}

/* 特殊氣體氣泡：最多同時兩顆，各配一個透明按鈕，手指點得到 */
function addGas(y){if(gases.length>=2)return;const used=gases.map(g=>g.lane);const free=L.gaps.map((_,i)=>i).filter(i=>!used.includes(i));const lane=free[Math.random()*free.length|0];const r=clamp(Math.min(W,H)*.056,34,64);
  const b=document.createElement('button');b.type='button';b.className='gas';b.setAttribute('aria-label','特殊氣體氣泡，點開看看');b.style.width=b.style.height=r*2.1+'px';$('#spots').appendChild(b);
  const o={x0:L.gaps[lane]*W,x:0,y,y0:y,r0:r,r,lane,ph:Math.random()*6,el:b,a:0};b.addEventListener('click',e=>{e.stopPropagation();openGas(o)});gases.push(o);return o}
let gasT=1;
function stepGas(dt,t){gasT-=dt;if(gasT<=0){addGas(L.P?H*.72:H*.80);gasT=rnd(11,17)}
  for(let i=gases.length-1;i>=0;i--){const o=gases[i];if(o.held)continue;o.a=Math.min(1,o.a+dt*1.2);o.y-=(20+H*.012)*dt;o.r=o.r0*(1+.16*clamp((o.y0-o.y)/H,0,1));o.x=o.x0+Math.sin(t*.7+o.ph)*o.r0*.32;o.el.style.transform=`translate(${(o.x-o.r0*1.05).toFixed(1)}px,${(o.y-o.r0*1.05).toFixed(1)}px)`;const top=H*(L.P?.19:.235);o.out=clamp((o.y-top+40)/60,0,1);if(o.out<=0){for(let j=0;j<9;j++)bub(o.x+rnd(-.7,.7)*o.r,o.y+rnd(-.7,.7)*o.r,rnd(2,8),1);o.el.remove();gases.splice(i,1)}}}
function drawGas(g,t){for(const o of gases){if(o.held)continue;const q=Math.sin(t*2.3+o.ph)*.03,w=o.r*(1+q)*1.056,h=o.r*(1-q)*1.056;const p=o.r*2.1*(1+.05*Math.sin(t*1.7+o.ph));g.globalCompositeOperation='lighter';const al=o.a*(o.out==null?1:o.out);g.globalAlpha=.20*al;g.drawImage(glowDot([.3,1,.78]),o.x-p,o.y-p,p*2,p*2);g.globalCompositeOperation='source-over';g.globalAlpha=al;g.drawImage(YCB,o.x-w,o.y-h,w*2,h*2)}g.globalAlpha=1}

/* 魚群剪影 */
function school(k){const dir=Math.random()<.5?1:-1,n=k?9:20,s=L.u*(k?.62:.36),f=[];for(let i=0;i<n;i++)f.push({dx:(Math.random()-.5)*s*(k?11:15),dy:(Math.random()-.5)*s*(k?5:6.5),ph:Math.random()*6,s:s*rnd(.75,1.2)});return{k,dir,x:dir>0?-W*.2:W*1.2,y:L.P?H*rnd(.12,.26):H*rnd(.16,.42),f,v:(k?38:30)*(W/1180*.5+.5),wait:k?rnd(9,16):0,ph:Math.random()*6}}
function drawSchool(g,o,t,dt){if(o.wait>0){o.wait-=dt;return}o.x+=o.dir*o.v*dt;if(o.dir>0?o.x>W*1.25:o.x<-W*.25){Object.assign(o,school(o.k));o.wait=rnd(4,12);return}
  g.fillStyle=o.k?'#04212a':'#052833';g.globalAlpha=o.k?.88:.85;
  for(const f of o.f){const x=o.x+f.dx+Math.sin(t*.5+f.ph)*f.s*.8,y=o.y+f.dy+Math.sin(t*.8+f.ph)*f.s*.35+Math.sin(x*.006+o.ph)*H*.03,s=f.s,w=Math.sin(t*8+f.ph)*.28,d=o.dir;
    g.beginPath();g.moveTo(x+d*s,y);g.quadraticCurveTo(x+d*s*.25,y-s*.42,x-d*s*.72,y-s*.04+w*s*.12);g.lineTo(x-d*s*1.22,y-s*.32+w*s*.55);g.lineTo(x-d*s*1.06,y+w*s*.4);g.lineTo(x-d*s*1.22,y+s*.32+w*s*.55);g.lineTo(x-d*s*.72,y+s*.06+w*s*.12);g.quadraticCurveTo(x+d*s*.25,y+s*.44,x+d*s,y);g.fill()}g.globalAlpha=1}
/* 海草：一條帶子，擺動由根部往尖端傳 */
function drawKelp(g,k,t){const n=11,seg=k.l/n;let x=k.x,y=k.y,A=k.b;const Lx=[],Rx=[],cx=[];for(let i=0;i<=n;i++){const f=i/n,a=A+(Math.sin(t*k.sp-i*.34+k.ph)*.26+Math.sin(t*.31+k.x*.004)*.16)*f*1.25,w=k.w*(k.leaf?.22:1)*Math.sin(Math.PI*(.16+.84*f))*(1-f*.35),c=Math.cos(a),s=Math.sin(a);Lx.push(x-c*w,y-s*w);Rx.push(x+c*w,y+s*w);cx.push(x,y,a);x+=s*seg;y-=c*seg}
  if(!k.g){k.g=g.createLinearGradient(0,k.y,0,k.y-k.l);const h=k.hue<.5?['#04222a','#0a4a48','#1f8a72']:['#05262b','#17503c','#5c8f4a'];k.g.addColorStop(0,h[0]);k.g.addColorStop(.45,h[1]);k.g.addColorStop(1,h[2])}
  g.fillStyle=k.g;g.beginPath();g.moveTo(Lx[0],Lx[1]);for(let i=2;i<Lx.length;i+=2)g.lineTo(Lx[i],Lx[i+1]);for(let i=Rx.length-2;i>=0;i-=2)g.lineTo(Rx[i],Rx[i+1]);g.closePath();
  if(k.leaf)for(let i=2;i<=n;i++){const X=cx[i*3],Y=cx[i*3+1],a=cx[i*3+2],l=k.w*(4.2-2.4*i/n);for(const s of[-1,1]){const b=a+s*(1.05-.35*i/n),ex=X+Math.sin(b)*l,ey=Y-Math.cos(b)*l,px=Math.cos(b)*l*.2,py=Math.sin(b)*l*.2;g.moveTo(X,Y);g.quadraticCurveTo((X+ex)/2+px,(Y+ey)/2+py,ex,ey);g.quadraticCurveTo((X+ex)/2-px,(Y+ey)/2-py,X,Y)}}
  g.fill();if(!k.leaf){g.strokeStyle='rgba(150,226,190,.20)';g.lineWidth=1.2;g.beginPath();g.moveTo(cx[0],cx[1]);for(let i=1;i<=n;i++)g.lineTo(cx[i*3],cx[i*3+1]);g.stroke()}}

/* ---------- 會動的機械：依 3D 模型的平面投影畫，所以角度與城堡一致 ---------- */
const DARK={};const dark=n=>DARK[n]||(DARK[n]=tinted(SP[n],'#1a0f08',.62));
function plane(g,city,mk,dpr){const c=L.c[city],m=SP[city].marks[mk],p=at(city,m.x,m.y),f=c.f;return{p,m:[m.u[0]*f,m.u[1]*f,-m.v[0]*f,-m.v[1]*f],n:[m.n[0]*f,m.n[1]*f],set(ox,oy,oz){g.setTransform(dpr,0,0,dpr,0,0);g.transform(this.m[0],this.m[1],this.m[2],this.m[3],p[0]+this.n[0]*oz,p[1]+this.n[1]*oz);g.translate(ox,oy)}}}
function gear(g,pl,sp,ox,oy,R,a,th){if(!SP[sp])return;const s=SP[sp],k=R/SPEC[sp][2],dk=dark(sp);for(let i=3;i>=0;i--){pl.set(ox,oy,-i*th/3);g.rotate(a);g.scale(k,k);g.drawImage(i?dk:s.img,-s.w/2,-s.h/2)}}
// 嚙合：轉速與齒數成反比、方向相反；phi 是第二顆齒輪在第一顆的哪個方向（畫布角度）
const mesh=(a,Ta,Tb,phi)=>phi+Math.PI+.75*TAU/Tb-(Ta/Tb)*(a-(phi+.25*TAU/Ta));
function doors(g,city,open,dpr){const s=SP['door_'+city],m=SP[city].marks.gate;if(!s)return;const pl=plane(g,city,'gate',dpr),w=m.w*1.02,h=m.h*1.01,a=open*1.45,c=Math.cos(a),q=Math.sin(a),M=pl.m,f=L.c[city].f;
  for(const e of[-1,1]){const ux=M[0]*c-m.n[0]*f*q*(1),uy=M[1]*c-m.n[1]*f*q,hx=pl.p[0]+M[0]*e*w/2,hy=pl.p[1]+M[1]*e*w/2;
    g.setTransform(dpr,0,0,dpr,0,0);g.transform(ux*w/140*1,uy*w/140,M[2]*h/200,M[3]*h/200,hx,hy);if(e<0)g.drawImage(s.img,0,0,70,200,0,-200,70,200);else{ // 右門鏡射開啟
      g.setTransform(dpr,0,0,dpr,0,0);const vx=M[0]*c+m.n[0]*f*q,vy=M[1]*c+m.n[1]*f*q;g.transform(vx*w/140,vy*w/140,M[2]*h/200,M[3]*h/200,hx,hy);g.drawImage(s.img,70,0,70,200,-70,-200,70,200)}}
  g.setTransform(dpr,0,0,dpr,0,0)}

/* ========== 小大白鯊：在近處快速巡游，會靠過來看手指，偶爾「叩」一下撞上來 ========== */
const SK=lib.SHARK,ANG=SK.ang.map(a=>a*Math.PI/180),SIZES=[1,.84,1.14],TURN=1.02; // TURN：平常最多轉到側前方約 58 度，正面只在迴轉時一閃而過
const fishes=[],burst=[],rings=[];let bumpIn=rnd(40,55),peekIn=18,touch=null,lastSp=-1;
const frameOf=i=>SP['shark_'+i],hasShark=()=>FISHQ.every(n=>SP[n]);
const band=()=>L.P?[.17,.40]:[.17,.40];
const unitAt=z=>Math.min(W,H)*.0135*Math.pow(15.5,z);       // z：0 很遠，1 貼到畫面
const unitOf=f=>unitAt(f.z)*f.size;
function spawnFish(){if(!hasShark())return;const ks=[0,1,2].filter(k=>!fishes.some(f=>f.k===k));if(!ks.length)return;const k=ks[Math.random()*ks.length|0],dir=Math.random()<.5?1:-1,b=band();
  fishes.push({k,size:SIZES[k],x:dir>0?-W*.08:W*1.08,y:H*rnd(b[0],b[1]),z:.22,vx:dir*W*.10,vy:0,vz:0,phi:dir>0?.2:Math.PI-.2,w:Math.random()*6,roll:0,bank:0,st:'cruise',tx:W*(.5+dir*.34),ty:H*rnd(b[0],b[1]),tz:rnd(.54,.64),tm:6,life:rnd(34,60),c:0,dz:0,a:0,gx:0,gy:0})}
const fishFree=()=>!openCity&&!dive&&!held;
function chargeFish(f){if(!f||!fishFree()||!['cruise','peek','curious'].includes(f.st))return false;f.st='charge';f.c=0;f.x0=f.x;f.y0=f.y;f.z0=f.z;f.side=Math.cos(f.phi)>=0?1:-1;{const o=f.side*1.1*unitAt(1)*f.size;f.ix=clamp(f.x+o*.6,W*.36,W*.64)-o}f.iy=clamp(f.y,H*.34,H*.54);bumpIn=rnd(20,40);return true}
/* 吻尖在畫面上的位置：撞的是鼻子，水波與氣泡從那裡散開 */
const nose=f=>{const U=unitOf(f),c=Math.cos(f.phi);return[f.x+c*SK.nose*U,f.y+Math.sin(f.roll)*SK.nose*U*c-Math.sin(f.phi)*SK.nose*.15*U]};
function hitFx(f){const M=Math.min(W,H),[nx,ny]=nose(f);for(let i=0;i<3;i++)rings.push({x:nx,y:ny,t:-i*.09,m:M*(.62-.09*i)});
  for(let i=0;i<34;i++){const a=Math.random()*TAU,v=M*rnd(.22,.95);burst.push({x:nx+Math.cos(a)*M*.05,y:ny+Math.sin(a)*M*.05,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8-M*.08,r:Math.pow(Math.random(),1.7)*M*.026+2.5,l:0,ph:Math.random()*6})}
  // iPad 沒有震動馬達，改讓整個畫面短暫晃動 0.36 秒
  if(!calm.matches&&document.body.animate){const s=clamp(M/80,7,14),kf=[[0,0],[-1,.7],[.9,-.6],[-.65,-.45],[.5,.4],[-.3,.2],[.14,-.1],[0,0]].map((p,i)=>({transform:`translate3d(${p[0]*s}px,${p[1]*s}px,0) scale(${i&&i<7?1.02:1})`}));document.body.animate(kf,{duration:360,easing:'linear'})}}
function stepFish(dt,t){const free=fishFree();
  if(free){if(fishes.length<(lite?2:3)){spawnIn-=dt;if(spawnIn<=0){spawnFish();spawnIn=rnd(2.5,6)}}
    const idle=fishes.filter(f=>f.st=='cruise'&&f.z>.44&&f.x>W*.12&&f.x<W*.88);
    if(!calm.matches){bumpIn-=dt;if(bumpIn<=0&&idle.length&&!touch){chargeFish(idle[0])}}
    peekIn-=dt;if(peekIn<=0&&idle.length&&!touch){const f=idle[idle.length-1];f.st='peek';f.c=0;f.tx=f.vx>0?W*.80:W*.20;f.ty=H*(L.P?.36:.34);f.tz=.80;peekIn=rnd(11,17)}
    if(down&&!touch&&performance.now()-popT>450)touch={x:sx,y:sy,t:0,on:true,keep:4}; // 戳破氣泡後手指還停著，鯊魚一樣會過來
    if(touch){touch.t+=dt;if(!touch.on&&touch.t>touch.keep)touch=null;else fishes.forEach((f,i)=>{if(i<2&&(f.st=='cruise'||f.st=='peek')&&(Math.hypot(f.x-touch.x,f.y-touch.y)<Math.max(W,H)*.62)&&f.life>0){f.st='curious';f.oa=Math.atan2((f.y-touch.y)*2,f.x-touch.x);f.od=f.vx*(f.y-touch.y)<0?1:-1}})}}
  for(let i=fishes.length-1;i>=0;i--){const f=fishes[i],U=unitOf(f);f.life-=dt;f.a=Math.min(1,f.a+dt*1.2);let want=null,sp=1,b=band();
    if(f.st=='charge'&&!free){f.st='cruise';f.tm=0}
    if(f.st=='cruise'){f.tm-=dt;if(f.life<0){f.st='leave'}else if(f.tm<0||Math.hypot(f.tx-f.x,f.ty-f.y)<W*.05){f.tm=rnd(4,7);f.tx=W*(f.x<W/2?rnd(.66,.97):rnd(.03,.34));f.ty=H*rnd(b[0],b[1]);f.tz=rnd(.44,.66)}}
    if(f.st=='peek'){f.c+=dt;f.tz=.80;sp=.9;if(f.c>3.2||Math.hypot(f.tx-f.x,f.ty-f.y)<U*.5){f.st='cruise';f.tm=0}}
    if(f.st=='curious'){if(!touch){f.st='cruise';f.tm=0}else{ // 鯊魚停不下來：繞著手指打轉，愈靠愈近
      const q=fishes.find(o=>o!==f&&o.st=='curious'),lead=!q||fishes.indexOf(f)<fishes.indexOf(q);f.tz=lead?.68:.55;f.oa+=f.od*dt*1.0;if(!lead){f.od=q.od;f.oa+=Math.atan2(Math.sin(q.oa+Math.PI-f.oa),Math.cos(q.oa+Math.PI-f.oa))*Math.min(1,dt*2.5)} // 兩隻同時來就各佔一邊，不疊在一起
      const V=unitAt(.68)*f.size;f.tx=clamp(touch.x+Math.cos(f.oa)*V*2.5,V,W-V);f.ty=clamp(touch.y+Math.sin(f.oa)*V*.85+(lead?.35:-.55)*V,V*.9,H-V*.9);sp=1.2}}
    if(f.st=='leave'){const r=f.x>W/2;f.tx=r?W*1.5:-W*.5;f.ty=f.y;f.tz=Math.min(f.z,.62);if(f.x<-U*2.4||f.x>W+U*2.4){fishes.splice(i,1);continue}}
    if(f.st=='daze'){f.dz=Math.max(0,f.dz-dt);want=Math.PI/2+0;want=(f.side>0?.62:Math.PI-.62)+Math.sin(t*3.4)*.22*f.dz/2;f.tx=f.x-f.side*U*.5;f.ty=f.y+Math.sin(t*2)*8+4;sp=.5;f.tz=.76;if(f.dz<=0){f.st='leave';f.life=0}}
    if(f.st=='charge'){f.c+=dt/.85;const q=clamp(f.c,0,1),back=Math.sin(clamp(q/.30,0,1)*Math.PI)*.05,e=Math.pow(clamp((q-.26)/.74,0,1),2.2);f.z=lerp(f.z0,1,e)-back;const m=sm(.15,1,q);f.x=lerp(f.x0,f.ix,m);f.y=lerp(f.y0,f.iy,m);want=f.side>0?.88:Math.PI-.88;f.w+=dt*(10+17*e);f.tr=(f.tr||0)-dt;if(q>.25&&f.tr<=0){f.tr=.022;const u=unitOf(f),c=Math.cos(f.phi);burst.push({x:f.x-c*u*rnd(.3,1.6),y:f.y+rnd(-.4,.4)*u,vx:-f.side*u*rnd(.6,1.6),vy:rnd(-.2,.2)*u,r:rnd(1.6,5),l:1.6,ph:Math.random()*6})}if(q>=1){f.st='hit';f.c=0;f.x=f.ix;f.y=f.iy;hitFx(f)}}
    else if(f.st=='hit'){f.c+=dt;f.z=1-.22*sm(.07,.7,f.c);want=f.side>0?.88:Math.PI-.88;const bk=sm(.05,.7,f.c);f.x=f.ix-f.side*U*.75*bk;f.y=f.iy-Math.sin(bk*Math.PI)*U*.12;f.w+=dt*4;if(f.c>.9){f.st='daze';f.dz=2;f.vx=f.vy=f.vz=0}}
    else{const mx=Math.min(W,H*1.6)*.165*sp*(.62+f.z*.6)*(f.st=='leave'?1.7:1),dx=f.tx-f.x,dy=f.ty-f.y,d=Math.hypot(dx,dy)||1,s=f.st=='daze'?mx*.25:mx,k=1-Math.exp(-dt*2.6);f.vx+=(dx/d*s-f.vx)*k;f.vy+=(dy/d*s*.8-f.vy)*k;f.vz+=(clamp((f.tz-f.z)*.8,-.13,.20)*Math.max(1,sp*.8)-f.vz)*k;f.x+=f.vx*dt;f.y+=f.vy*dt+Math.sin(t*1.1+f.w*.02)*dt*3;f.z=clamp(f.z+f.vz*dt,.05,.95);
      if(want==null){const Z=Math.max(0,f.vz)*W*.9;want=Math.atan2(Z+Math.abs(f.vx)*.04+1,f.vx)}
      f.w+=dt*(3.2+Math.min(7,Math.hypot(f.vx,f.vy)/U*2.4))}
    // 側面 ↔ 側前方慢慢轉；要掉頭時快速甩過正面，並往轉彎方向側傾
    want=want>Math.PI/2?Math.max(want,Math.PI-TURN):Math.min(want,TURN);const p0=f.phi,mid=f.phi>TURN&&f.phi<Math.PI-TURN,rate=mid?11:Math.sign(want-Math.PI/2)!==Math.sign(f.phi-Math.PI/2)?5.2:f.st=='charge'?7:2.8;f.phi=clamp(f.phi+clamp(want-f.phi,-rate*dt,rate*dt),0,Math.PI);
    const om=dt?(f.phi-p0)/dt:0;f.bank+=(clamp(om*.11,-.62,.62)-f.bank)*(1-Math.exp(-dt*8));
    const cs=Math.cos(f.phi),r0=(f.st=='daze'?Math.sin(t*4.4)*.24*(f.dz/2):f.st=='charge'||f.st=='hit'?0:clamp(f.vy/(Math.abs(f.vx)+W*.03),-.42,.42)*.8*(cs>=0?1:-1)*Math.abs(cs))+f.bank*(.35+.65*Math.sin(f.phi));f.roll+=(r0-f.roll)*(1-Math.exp(-dt*9));
    // 眼睛看手指；沒有手指就看觀眾
    let gx=0,gy=0,gz=1;if(touch){gx=(touch.x-f.x)/(U*2.2);gy=(touch.y-f.y)/(U*2.2)}else if(f.st=='cruise'&&Math.sin(t*.55+f.life*.1)<-.2){gx=Math.cos(f.phi)*1.2;gz=.6}const n=Math.hypot(gx,gy,gz),e=1-Math.exp(-dt*7);f.gx+=(gx/n-f.gx)*e;f.gy+=(gy/n-f.gy)*e}
  for(let i=burst.length-1;i>=0;i--){const b=burst[i];b.l+=dt;const q=Math.exp(-dt*3.4);b.vx*=q;b.vy=b.vy*q-H*.34*dt;b.x+=b.vx*dt+Math.sin(t*5+b.ph)*.5;b.y+=b.vy*dt;if(b.y<-40||b.l>4)burst.splice(i,1)}
  for(let i=rings.length-1;i>=0;i--){rings[i].t+=dt;if(rings[i].t>.95)rings.splice(i,1)}}
let spawnIn=.6;
function drawFish(g,f,t){const M=Math.cos(f.phi)>=0?1:-1,th=Math.min(Math.PI/2,Math.asin(clamp(Math.sin(f.phi),0,1))),U=unitOf(f);let k=0;for(let i=1;i<ANG.length;i++)if(Math.abs(ANG[i]-th)<Math.abs(ANG[k]-th))k=i;const sp=frameOf(k);if(!sp)return;
  const S=SK.S,by=SPEC[sp.name][3],tk=ANG[k],ct=Math.cos(th),st=Math.sin(th),al=f.a*sm(.05,.42,f.z),pit=Math.sin(SK.pitch);
  // 衝刺時身後的水流線
  if(f.st=='charge'&&f.c>.3){g.setTransform(DF,0,0,DF,f.x*DF,f.y*DF);g.strokeStyle='#d6fff6';g.lineCap='round';for(let i=0;i<7;i++){const y=(i-3)*.19*U,x0=-M*U*(.7+((i*37)%10)*.06),l=M*U*(1.1+((i*53)%10)*.12)*sm(.3,.8,f.c);g.globalAlpha=.20*sm(.3,.6,f.c);g.lineWidth=1.2+U*.012;g.beginPath();g.moveTo(x0,y);g.lineTo(x0-l,y*1.1);g.stroke()}}
  let sq=0;if(f.st=='hit')sq=Math.exp(-6*f.c)*Math.cos(f.c*17)*(calm.matches?.5:1);
  g.setTransform(DF,0,0,DF,0,0);g.translate(f.x,f.y);g.rotate(f.roll);g.scale(M*U*(1-.05*sq),U*(1+.03*sq));const base=g.getTransform();g.globalAlpha=al;
  const amp=f.st=='charge'?.72:f.st=='daze'?.34:.62,yaw=s=>{const q=Math.max(0,(.55-s)/2.4);return amp*(1-.35*st)*Math.pow(q,1.15)*Math.sin(f.w-q*2.6)-.045*Math.sin(f.w+.5)};
  let warp=(px,py)=>[(px-sp.w/2)/S,(py-by)/S]; // 貼圖上的點 → 彎曲、壓扁後的位置（眼神光要跟著眼睛走）
  if(k<11){ // 身體分段彎曲：波從肩膀往後傳，尾鰭擺幅最大；貼圖是從略低處看，所以側擺也看得出來
    const n=Math.abs(sq)>.02?152:100,w=sp.w/n,ck=Math.cos(tk),head=Math.floor((sp.w/2+.5*ck*S)/w),xs=[],ys=[];let x=((head*w-sp.w/2)/S)*ct/ck,z=0;xs[head]=x;ys[head]=0;
    for(let i=head-1;i>=0;i--){const s=((i+.5)*w-sp.w/2)/(S*ck),a=yaw(s),ds=w/S/ck;x-=ds*clamp(Math.cos(th+a),.40,1.3);z+=ds*Math.sin(a);xs[i]=x;ys[i]=z*ct*pit*-2.1}
    x=xs[head];for(let i=head;i<n;i++){const s=((i+.5)*w-sp.w/2)/(S*ck),f1=1-.52*sq*sm(.75,1.55,s);x+=w/S*ct/ck*f1;xs[i+1]=x;ys[i+1]=0}
    // 吻尖頂住畫面不動，身體往前擠
    if(sq){let q=0;for(let i=head;i<n;i++){const s=((i+.5)*w-sp.w/2)/(S*ck);if(s<SK.nose)q+=w/S*ct/ck*.52*sq*sm(.75,1.55,s)}for(let i=0;i<=n;i++)xs[i]+=q}
    warp=(px,py)=>{const u=clamp(px/w,0,n-.001),i=u|0,s=(px-sp.w/2)/(S*ck),v=1+.42*Math.max(-.3,sq)*sm(.75,1.55,s);return[lerp(xs[i],xs[i+1],u-i),((py-by)/S-.03)*v+.03+(ys[i]+ys[i+1])/2]};
    // 撞上時只有吻部壓扁：前端縮短、上下鼓開
    for(let i=0;i<n;i++){const s=((i+.5)*w-sp.w/2)/(S*ck),v=1+.42*Math.max(-.3,sq)*sm(.75,1.55,s),y=(ys[i]+ys[i+1])/2,c=.03+Math.sin(tk)*0;g.drawImage(sp.img,i*w,0,w,sp.h,xs[i],(-by/S-c)*v+c+y,xs[i+1]-xs[i]+.006,sp.h/S*v)}
  }else g.drawImage(sp.img,-sp.w/2/S,-by/S,sp.w/S,sp.h/S);
  // 黑眼睛裡的眼神光會跟著手指走；暈的時候打轉
  const E=SK.eye,cp=Math.cos(SK.pitch);for(const s of[1,-1]){const sk=Math.sin(tk),ck=Math.cos(tk),no=.30*sk+s*.92*ck;if(no<.22)continue;const [ex,ey]=warp(sp.w/2+(E[0]*ck-E[2]*s*sk)*S,by-(E[1]*cp-(E[0]*sk+E[2]*s*ck)*pit)*S),r=E[3];let gx=f.gx*M,gy=f.gy;if(f.st=='daze'){gx=Math.cos(t*10*s);gy=Math.sin(t*10*s)}
    g.fillStyle='#fff';g.globalAlpha=al*.95;g.beginPath();g.arc(ex+gx*r*.42-r*.12,ey+gy*r*.42-r*.18,r*.27,0,TAU);g.fill();g.globalAlpha=al*.35;g.fillStyle='#8fd8e6';g.beginPath();g.arc(ex-gx*r*.35+r*.15,ey-gy*r*.35+r*.3,r*.16,0,TAU);g.fill()}
  // 暈頭轉向：小氣泡繞著頭轉
  if(f.st=='daze'&&f.dz>.1){g.setTransform(DF,0,0,DF,f.x*DF,f.y*DF);g.globalAlpha=Math.min(1,f.dz*1.4);const cx=Math.cos(f.phi)*U*1.15;for(let i=0;i<6;i++){const a=t*4.6+i/6*TAU,r=U*(.045+.018*(i%3));g.drawImage(BUB[r<16?2:0],cx+Math.cos(a)*U*.42-r,-U*.50+Math.sin(a)*U*.11-r,r*2,r*2)}}
  g.globalAlpha=1}
let fishDirty=false;
function frameFish(t){const g=G[4];g.setTransform(1,0,0,1,0,0);if(fishDirty)g.clearRect(0,0,C[4].width,C[4].height);const show=!openCity&&(!dive||dive.t>2.9);fishDirty=show&&(fishes.length||burst.length||rings.length)>0;if(!fishDirty)return;
  for(const f of fishes.slice().sort((a,b)=>a.z-b.z))drawFish(g,f,t);g.setTransform(DF,0,0,DF,0,0);
  for(const r of rings){if(r.t<0)continue;const q=r.t/.95,R=r.m*(1-Math.pow(1-q,2.6)),a=Math.pow(1-q,1.5);g.lineWidth=2+16*(1-q);g.globalAlpha=a*.30;g.strokeStyle='#7fe6e0';g.beginPath();g.ellipse(r.x,r.y,R,R*.94,0,0,TAU);g.stroke();g.lineWidth=1.5+3.5*(1-q);g.globalAlpha=a*.85;g.strokeStyle='#eafffa';g.beginPath();g.ellipse(r.x,r.y,R*1.012,R*.952,0,0,TAU);g.stroke()}
  for(const b of burst){g.globalAlpha=1-sm(2.6,4,b.l);const r=b.r;g.drawImage(BUB[r<13?2:0],b.x-r,b.y-r,r*2,r*2)}g.globalAlpha=1}
function fishAt(x,y){let hit=null;for(const f of fishes){const U=unitOf(f),w=U*(.7+1.25*Math.abs(Math.cos(f.phi)));if(Math.abs(x-f.x)<Math.max(w,34)&&Math.abs(y-f.y)<Math.max(U*.75,34)&&(!hit||f.z>hit.z))hit=f}return hit}
/* 城堡與名牌優先：手指真的點在城堡的磚牆上就進城；點在城堡旁透明的水裡、而那裡有魚，才算點魚 */
function solidCastle(n,x,y){const s=SP[n],c=L.c[n];if(!s)return true;const px=Math.round((x-c.x)/c.f+s.w/2),py=Math.round((y-c.y)/c.f+SPEC[n][3]);for(const[a,b]of[[0,0],[-9,0],[9,0],[0,-9],[0,9]]){const X=px+a,Y=py+b;if(X>=0&&Y>=0&&X<s.w&&Y<s.h&&s.alpha[Y*s.w+X]>40)return true}return false}

/* ========== 6. 每一幀 ========== */
let T=0,openCity=null,openAmt=0,tapRings=[];
function frameFar(t,dt){const g=G[1];g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,C[1].width,C[1].height);g.setTransform(D1,0,0,D1,0,0);
  for(const o of schools)drawSchool(g,o,t,dt);
  g.globalCompositeOperation='lighter';
  if(SP.phys&&castlesOn){const m=SP.phys.marks.beacon,p=at('phys',m.x,m.y+SPEC.phys[2]*2.6),w=t*.42;for(const k of[0,Math.PI]){const c=Math.cos(w+k),s=Math.sin(w+k),l=Math.min(W,1500)*.62*Math.max(.12,Math.abs(c)),h=L.u*(5+3*Math.max(0,s));g.save();g.translate(p[0],p[1]);g.rotate(c>0?-.10:Math.PI+.10);g.globalAlpha=(.34+.16*Math.max(0,s))*sm(.05,.35,Math.abs(c));g.drawImage(BEAM,0,-h/2,l,h);g.restore()}}
  g.globalCompositeOperation='source-over';g.globalAlpha=1;
  for(const s of snow)if(!s.z){g.globalAlpha=.34;g.drawImage(SNOW,s.x-s.s,s.y-s.s,s.s*2,s.s*2)}
  for(const b of bubbles)if(b.z==0)drawBubble(g,b,t);g.globalAlpha=1}
function frameNear(t,dt){const g=G[3];g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,C[3].width,C[3].height);g.setTransform(D,0,0,D,0,0);
  if(castlesOn){
    if(SP.phys){let pl=plane(g,'phys','pend',D);if(SP.bob){pl.set(0,0,0);g.rotate(.25*Math.sin(t*TAU/2.5));g.scale(1/145,1/145);g.drawImage(SP.bob.img,-50,-20)}
      const a=t*.22,pg=plane(g,'phys','g1',D);if(SP.gear14)gear(g,plane(g,'phys','g2',D),'gear14',0,0,1.35*14/24,mesh(a,24,14,-Math.PI/2),.2);gear(g,pg,'gear24',0,0,1.35,a,.24)}
    if(SP.earth){g.setTransform(D,0,0,D,0,0);g.globalCompositeOperation='lighter';['l1','l2','l3','l4'].forEach((k,i)=>{const q=SP.earth.marks[k],p=at('earth',q.x,q.y),r=L.c.earth.u*1.9;g.globalAlpha=.20+.14*Math.sin(t*1.1+i*1.7);g.drawImage(glowDot([1,.30,.07]),p[0]-r,p[1]-r*.8,r*2,r*1.6)});g.globalAlpha=1;g.globalCompositeOperation='source-over'} // 熔岩裂縫緩緩明滅
    for(const n in L.c)if(SP[n])doors(g,n,openCity==n?Math.max(.10,openAmt):n in CITY&&!OPEN(n)?0:.10,D);
    g.setTransform(D,0,0,D,0,0);
    if(openCity&&openAmt>.05){const m=SP[openCity].marks.gate,p=at(openCity,m.x,m.y),c=L.c[openCity],r=c.u*(2+openAmt*4.5);g.globalCompositeOperation='lighter';g.globalAlpha=openAmt*.75;g.drawImage(glowDot(c.col),p[0]-r,p[1]-c.u*1.1-r,r*2,r*2);g.globalCompositeOperation='source-over';g.globalAlpha=1}
  }
  // 熱泉煙柱：富含礦物的熱水遇冷變濁
  for(const v of L.vv||[]){v.pt=(v.pt||0)-dt;if(v.pt<=0){v.pt=.16;puffs.push({x:v.x,y:v.y,l:0,ph:Math.random()*6,k:v.r/3})}}
  for(let i=puffs.length-1;i>=0;i--){const p=puffs[i];p.l+=dt/4.2;if(p.l>1){puffs.splice(i,1);continue}const r=(5+p.l*26)*p.k,x=p.x+Math.sin(t*.5+p.l*4+p.ph*.2)*p.l*16*p.k,y=p.y-p.l*120*p.k;g.globalAlpha=.34*(1-p.l)*sm(0,.08,p.l);g.drawImage(SMOKE,x-r,y-r,r*2,r*2)}
  g.globalCompositeOperation='lighter';for(const v of L.vv||[]){const r=v.r*(7+Math.sin(t*3+v.x)*.6);g.globalAlpha=.6;g.drawImage(glowDot([1,.42,.14]),v.x-r,v.y-r*.8,r*2,r*1.6)}g.globalCompositeOperation='source-over';g.globalAlpha=1;
  for(const k of kelp)drawKelp(g,k,t);
  for(const c of corals){const s=SP[c.n];if(!s)continue;const sway=c.n=='brain'?0:Math.sin(t*.62+c.ph)*.045+Math.sin(t*.31+c.x*.004)*.03;g.save();g.translate(c.x,c.y);g.transform(c.f?-1:1,0,-sway*(c.n=='sponge'?.4:1),1,0,0);g.scale(c.s,c.s);g.drawImage(s.img,-s.w/2,-SPEC[c.n][3]);g.restore()}
  for(const s of snow){s.y+=s.v*dt;s.x+=Math.sin(t*.4+s.ph)*dt*5;if(s.y>H+4){s.y=-4;s.x=Math.random()*W}if(s.z){g.globalAlpha=.5;const q=s.s*1.35;g.drawImage(SNOW,s.x-q,s.y-q,q*2,q*2)}}
  for(const b of bubbles)if(b.z==1)drawBubble(g,b,t);drawGas(g,t);for(const b of bubbles)if(b.z==2)drawBubble(g,b,t);drawPops(g);g.globalAlpha=1}
let __fz=false,raf=0,last=0,slow=0,cnt=0,half=0,lite=0;
function tick(now){raf=requestAnimationFrame(tick);const raw=(now-last)/1000;last=now;const dt=clamp(raw,0,.05);
  if(dive){diveFrame(now);if(!dive||dive.t<2.4)return}
  if(calm.matches&&!dive){T+=dt;stepFish(dt,T);frameFish(T);return} // 減少動態效果：海景靜止，只有魚慢慢游
  if(panelOn&&(half^=1))return;
  T+=dt;if(openCity){const go=closing?0:1;openAmt=clamp(openAmt+(go?dt/.55:-dt/.4),0,1)}
  stepBubbles(dt,T);stepPops(dt);if(!panelOn&&!dive)stepGas(dt,T);frameFar(T,dt);frameNear(T,dt);if(!__fz)stepFish(dt,T);frameFish(T);
  // 太慢就自動降解析度，寧可少一點細節也不要卡
  if(!dive&&!panelOn&&raw<.5){slow+=raw;if(++cnt>=50){const a=slow/cnt;slow=cnt=0;if(a>.026&&D>1){Q*=.75;sizeNear()}else if(a>.026)lite=1}}}
const start=()=>{if(!raf&&!document.hidden){last=performance.now();raf=requestAnimationFrame(tick)}},stop=()=>{cancelAnimationFrame(raf);raf=0};
document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
const still=()=>{if((!raf||calm.matches)&&L){if(!gases.length)addGas(H*.40);stepGas(0,1);if(gases[0])gases[0].a=1;bubbles.forEach(b=>b.a=1);frameFar(8,0);frameNear(8,0)}};
calm.addEventListener&&calm.addEventListener('change',()=>{if(calm.matches&&!dive)still();start()});
function sizeNear(){D=Math.min(2,window.devicePixelRatio||1)*Q;C[3].width=Math.round(W*D);C[3].height=Math.round(H*D);kelp.forEach(k=>k.g=null)}
function resize(){W=world.clientWidth||innerWidth;H=world.clientHeight||innerHeight;if(!W||!H)return;const d=Math.min(2,window.devicePixelRatio||1);D1=Math.min(1.25,d);L=layout();DF=Math.min(1.5,d);C[4].width=Math.round(W*DF);C[4].height=Math.round(H*DF);
  C[0].width=Math.round(W*D1);C[0].height=Math.round(H*D1);C[1].width=Math.round(W*D1);C[1].height=Math.round(H*D1);C[2].width=Math.round(W*d);C[2].height=Math.round(H*d);
  gases.forEach(o=>o.el.remove());gases=[];gasT=.4;puffs=[];populate();sizeNear();seedBubbles();makeFloor();const q=D;D=d;paintBack();paintCity();D=q;placeSpots();document.documentElement.style.setProperty('--k2',clamp(Math.min(W,H*1.4)/1150,.6,1.4));
  if(openCity)zoomTo(openCity,true);still()}
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{if(world.clientWidth!==W||world.clientHeight!==H)resize()},140)});
const repaint=()=>{const q=D;D=Math.min(2,window.devicePixelRatio||1);paintBack();paintCity();D=q;still()};
when(['phys','chem','earth','bio','vent'],()=>{populate();repaint()});when(ORDER,repaint);

/* ========== 7. 城堡按鈕、推近、面板 ========== */
const spots=$('#spots'),btns={};
for(const n in CITY){const b=document.createElement('button');b.type='button';b.className='castle';b.dataset.city=n;b.style.setProperty('--c',CITY[n].color);const tag=OPEN(n)?CITY[n].sub:'施工中';b.setAttribute('aria-label',`${CITY[n].name}：${tag}`);
  b.innerHTML=`<span class="plate"><svg viewBox="0 0 ${CITY[n].name.length*1040-40} 1000" aria-hidden="true"><use href="#t-${n}"/></svg><span>${tag}</span></span>`;b.addEventListener('click',()=>enter(n));spots.appendChild(b);btns[n]=b}
const EXT={phys:[10.8,14.2],chem:[11.2,12.2],bio:[11.4,10.2],earth:[11.8,13.2]};
function placeSpots(){for(const n in CITY){const c=L.c[n],[w,h]=EXT[n],b=btns[n],pw=c.u*w,ph=c.u*h,gap=c.u*(n=='phys'?1.85:n=='earth'?2.1:1.6);b.style.cssText+=`;left:${c.x-pw/2}px;top:${c.y-ph}px;width:${pw}px;height:${ph+gap+70}px`;const p=b.firstChild;p.style.top=ph+gap+'px';
    // 名牌不超出畫面
    p.style.marginLeft='0px';const r=p.offsetWidth/2,dx=Math.max(0,10-(c.x-r))-Math.max(0,c.x+r-(W-10));p.style.marginLeft=dx+'px';const over=c.y+gap+p.offsetHeight-(H-10);if(over>0)p.style.top=ph+gap-over+'px'}}
let panelOn=false,closing=false,timers=[];const later=(f,ms)=>timers.push(setTimeout(f,calm.matches?0:ms));
function zoomTo(n,now){const m=SP[n]&&SP[n].marks.gate,c=L.c[n],p=m?at(n,m.x,m.y):[c.x,c.y-c.u*2],k=3.3,gy=p[1]-c.u*1.3;if(now)world.classList.remove('zoom');world.style.transform=`translate(${clamp(W/2-p[0]*k,W-W*k,0)}px,${clamp(H*.52-gy*k,H-H*k,0)}px) scale(${k})`}
let tipT=0;
function tellClosed(n){const e=$('#tip'),c=L.c[n];e.textContent=CITY[n].name+'施工中';e.style.setProperty('--c',CITY[n].color);e.classList.add('on');const w=e.offsetWidth/2+12;e.style.left=clamp(c.x,w,W-w)+'px';e.style.top=c.y-c.u*4.6+'px';clearTimeout(tipT);tipT=setTimeout(()=>e.classList.remove('on'),2600)}
function enter(n){if(openCity||dive)return;if(!OPEN(n)){tellClosed(n);return}$('#tip').classList.remove('on');timers.forEach(clearTimeout);timers=[];openCity=n;openAmt=0;closing=false;world.classList.add('zoom','away');world.inert=true;zoomTo(n);if(calm.matches){openAmt=1;still()}
  const p=$('#panel');p.style.setProperty('--c',CITY[n].color);$('#ptitle').innerHTML=`<svg viewBox="0 0 ${CITY[n].name.length*1040-40} 1000" role="img" aria-label="${CITY[n].name}"><use href="#t-${n}"/></svg>`;$('#psub').textContent=CITY[n].sub;
  const list=UNITS.filter(u=>u[0]===n),names=[...new Set(list.map(u=>u[1]))],tabs=$('#tabs');tabs.textContent='';tabs.hidden=names.length<2;
  const show=t=>{for(const b of tabs.children){const on=b.dataset.t===t;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1}lastTab[n]=t;reshow=()=>fillUnits(n,list.filter(u=>u[1]===t),t);reshow()};
  if(names.length>1)names.forEach((t,i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-controls','scroll');b.dataset.t=t;b.textContent=t;b.addEventListener('click',()=>show(t));b.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){const q=(i+d+names.length)%names.length;show(names[q]);tabs.children[q].focus()}});tabs.append(b)});
  show(lastTab[n]||names[0]);
  later(()=>{p.classList.add('on');$('#back').focus({preventScroll:true})},760);later(()=>{panelOn=true},1150)}
const lastTab={},scr=$('#scroll');
const edge=()=>{const m=scr.scrollHeight-scr.clientHeight;scr.classList.toggle('more',m-scr.scrollTop>6);scr.classList.toggle('past',scr.scrollTop>6)};scr.addEventListener('scroll',edge,{passive:true});addEventListener('resize',edge);
const phone=matchMedia('(max-width:600px)');let reshow=null;phone.addEventListener('change',()=>{if(openCity&&reshow)reshow()});
function fillUnits(n,list,tab){const ul=$('#units'),mini=phone.matches;ul.className=mini?'mini':list.length<2?'few one':list.length<3?'few':list.length>6?'many':'';ul.textContent='';
  const card=([,,href,title,sub,star,cap])=>{const li=document.createElement('li'),a=document.createElement('a');a.className=cap?'unit cap':'unit';a.href=BASE+href;a.target='_blank';a.rel='noopener';a.innerHTML=`<svg class="ico" aria-hidden="true"><use href="#i-${n}"/></svg>`;
    const h=document.createElement('h3'),s=document.createElement('span'),d=document.createElement('p');s.textContent=title.replace(/^[A-Z]\d+\s+/,'');h.append(s);if(star){const i=document.createElement('i');i.textContent=star;h.append(i)}d.textContent=sub;a.append(h,d);li.append(a);ul.append(li)};
  const groups=mini&&PHONE_GROUPS[tab?n+'/'+tab:n];
  if(!groups)list.forEach(card);
  else{const rest=new Map(list.map(u=>[u[2].replace(/\.html.*$/,''),u]));
    const block=(name,items)=>{if(!items.length)return;const li=document.createElement('li'),h=document.createElement('h4');li.className='grp';h.textContent=name;li.append(h);ul.append(li);items.forEach(card)};
    for(const[name,ids]of groups)block(name,ids.filter(id=>rest.has(id)).map(id=>{const u=rest.get(id);rest.delete(id);return u}));
    block('其他',[...rest.values()])}
  scr.scrollTop=0;edge()}
function leave(){if(!openCity||closing)return;timers.forEach(clearTimeout);timers=[];panelOn=false;closing=true;const n=openCity;$('#panel').classList.remove('on');world.style.transform='';world.classList.remove('away');world.inert=false;btns[n].focus({preventScroll:true});btns[n].blur();
  later(()=>{world.classList.remove('zoom');openCity=null;closing=false;openAmt=0;bumpIn=Math.max(bumpIn,9);if(calm.matches)still()},880)}
$('#back').addEventListener('click',leave);

/* 特殊氣體放大 */
let held=null;
function openGas(o){held=o;o.held=true;$('#ycard').style.setProperty('--fx',o.x-W/2+'px');$('#ycard').style.setProperty('--fy',o.y-H/2+'px');$('#yc').offsetWidth;$('#yc').classList.add('on');$('#ycclose').focus({preventScroll:true});still()}
function closeGas(){if(!held)return;$('#yc').classList.remove('on');held.held=false;held=null;bumpIn=Math.max(bumpIn,9);still()}
$('#yc').addEventListener('click',closeGas);
addEventListener('keydown',e=>{if(e.key==='Escape'){if(dive)endDive();else if(held)closeGas();else leave()}});

/* 手指點、劃水 */
let lx=0,ly=0,down=false;
const puff=(x,y,n)=>{for(let i=0;i<n;i++)bub(x+rnd(-10,10),y+rnd(-8,12),Math.pow(Math.random(),1.8)*11+2,1,Math.random()<.3)};
const noteTouch=(e,on,keep)=>{if(e.target.closest&&e.target.closest('.plate,.gas'))return;touch={x:e.clientX,y:e.clientY,t:0,on,keep}};
world.addEventListener('click',e=>{if(!e.detail||!fishFree()||e.target.closest('.plate,.gas'))return;const f=fishAt(e.clientX,e.clientY),c=e.target.closest('.castle');if(c&&solidCastle(c.dataset.city,e.clientX,e.clientY))return;const popped=performance.now()-popT<900;if(!f&&!(c&&popped))return; // 在城堡旁的水裡戳破氣泡，不要順便進城
  e.preventDefault();e.stopPropagation();if(f){touch=null;chargeFish(f)}},true);
let popT=-1e9,sx=0,sy=0;
world.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;
  if(!e.target.closest('.plate,.gas')){const h=bubbleAt(sx,sy,22,0);if(h){popBubble(h);popT=performance.now();down=true;lx=sx;ly=sy;touch=null;return}} // 戳到氣泡：只破掉，不再冒一串新的蓋住它
  noteTouch(e,true,4);down=true;lx=e.clientX;ly=e.clientY;puff(lx,ly,9);still()});
world.addEventListener('pointermove',e=>{
  if(down){const h=e.target.closest('.plate,.gas')?null:bubbleAt(sx,sy,0,11,e.clientX,e.clientY);sx=e.clientX;sy=e.clientY;if(h){popBubble(h);popT=performance.now();lx=sx;ly=sy}
    if(performance.now()-popT<260)return;if(!touch&&Math.hypot(e.clientX-lx,e.clientY-ly)>16)noteTouch(e,true,4)}
  if(down&&touch){touch.x=e.clientX;touch.y=e.clientY}else if(e.pointerType==='mouse'&&!down)noteTouch(e,false,2.5);if(!down&&e.pointerType!=='mouse')return;const d=Math.hypot(e.clientX-lx,e.clientY-ly);if(d>(down?16:46)){lx=e.clientX;ly=e.clientY;puff(lx,ly,down?3:1)}});
for(const n of['pointerup','pointercancel','pointerleave'])world.addEventListener(n,()=>{down=false;if(touch){touch.on=false;touch.t=0}});

/* ========== 8. 下潛過場 ========== */
const DV=$('#dive'),dc=$('#dive canvas'),dg=dc.getContext('2d');let dive=null;
/* 海水顏色：紅光最先被吸收，再來是綠，最後是藍 */
const water=(d,k)=>{const r=.26*Math.exp(-d/16)+.018,g=.50*Math.exp(-d/130)+.135,b=.50*Math.exp(-d/230)+.175;return`rgb(${r*255*k|0},${g*255*k|0},${b*255*k|0})`};
const depthAt=t=>t<.45?0:t<1.05?28*Math.pow((t-.45)/.6,1.5):lerp(28,1000,(x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2)(clamp((t-1.05)/1.6,0,1)));
let CAU=null,PLANET=null;
function caustic(){const N=256,c=cv(N,N),g=c.getContext('2d'),im=g.createImageData(N,N),R=seeded(5),P=[];for(let i=0;i<26;i++)P.push([R()*N,R()*N]);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let a=1e9,b=1e9;for(const p of P){let dx=Math.abs(x-p[0]),dy=Math.abs(y-p[1]);if(dx>N/2)dx=N-dx;if(dy>N/2)dy=N-dy;const d=Math.sqrt(dx*dx+dy*dy);if(d<a){b=a;a=d}else if(d<b)b=d}const v=Math.pow(1-clamp((b-a)/20,0,1),3),i=(y*N+x)*4;im.data[i]=225;im.data[i+1]=255;im.data[i+2]=240;im.data[i+3]=v*230}
  // 投影成從水下仰望水面的透視
  const src=im.data,w=1280,h=420,o=cv(w,h),og=o.getContext('2d'),om=og.createImageData(w,h);for(let y=0;y<h;y++){const f=(y+.5)/h,z=1/(f+.10),al=Math.pow(1-f,1.7)*sm(0,.03,f);for(let x=0;x<w;x++){const u=(((x-w/2)*z*.30)%N+N)%N,v=(z*150)%N,x0=u|0,y0=v|0,fx=u-x0,fy=v-y0,x1=(x0+1)%N,y1=(y0+1)%N,A=(X,Y)=>src[(Y*N+X)*4+3],i=(y*w+x)*4;om.data[i]=205;om.data[i+1]=255;om.data[i+2]=238;om.data[i+3]=((A(x0,y0)*(1-fx)+A(x1,y0)*fx)*(1-fy)+(A(x0,y1)*(1-fx)+A(x1,y1)*fx)*fy)*al}}og.putImageData(om,0,0);return o}
function planet(){const N=420,c=cv(N,N),g=c.getContext('2d'),im=g.createImageData(N,N),R=N/2-2;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=(x-N/2)/R,v=(y-N/2)/R,q=u*u+v*v;if(q>1)continue;const z=Math.sqrt(1-q),vv=v+.05*(noise(u*3+z,v*9,2)-.5),b=.5+.5*Math.sin(vv*17+Math.sin(vv*7)*1.6),s=Math.exp(-(Math.pow((u-.32)/.17,2)+Math.pow((v-.34)/.085,2))),l=Math.pow(clamp(u*-.62+v*-.35+z*.72,0,1),.8),i=(y*N+x)*4;
    im.data[i]=lerp(lerp(196,246,b),214,s)*l+8;im.data[i+1]=lerp(lerp(140,222,b),112,s)*l+38;im.data[i+2]=lerp(lerp(104,184,b),78,s)*l+50;im.data[i+3]=255*clamp((1-Math.sqrt(q))*R*.7,0,1)}g.putImageData(im,0,0);return c}
function startDive(){if(openCity)return;CAU=CAU||caustic();PLANET=PLANET||planet();const R=seeded(31),k=Math.min(1.5,window.devicePixelRatio||1);
  dive={t:0,last:0,k,ring:[],fall:[],stars:[],w:0};for(let i=0;i<90;i++){const a=i/90*TAU+R()*.2;dive.ring.push({a,v:.35+R()*.5,r:3+Math.pow(R(),2)*26,q:R(),ph:R()*6})}
  for(let i=0;i<70;i++)dive.fall.push({x:R(),y:R(),z:.35+R()*1.1,r:R()});for(let i=0;i<80;i++)dive.stars.push([R(),R()*.5,R()]);
  document.body.classList.add('diving');DV.hidden=false;DV.style.opacity=1;$('#skip').style.opacity=1;$('#depth').style.opacity=0;$('#world').inert=true;stop();start();store.set()}
function endDive(){if(!dive)return;dive=null;document.body.classList.remove('diving');DV.hidden=true;world.inert=false;gasT=.3;if(calm.matches)still();start()}
DV.addEventListener('click',endDive);DV.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();endDive()}});
$('#replay').addEventListener('click',startDive);
const READY=['wall','door','phys','chem','earth','bio','vent'];
function diveFrame(now){const v=dive;if(v.freeze==null){const dt=v.last?Math.min(.05,(now-v.last)/1000):0;v.last=now;v.w+=dt;
    // 城門還沒蓋好就先停在門前，最多再等幾秒
    if(!(v.t+dt>2.5&&!READY.every(n=>SP[n])&&v.w<12))v.t+=dt}else v.t=v.freeze;
  if(v.t>=4){endDive();return}drawDive(v.t,v.w)}
function drawDive(t,w){const g=dg,k=dive.k,pw=Math.round(W*k),ph=Math.round(H*k);if(dc.width!==pw||dc.height!==ph){dc.width=pw;dc.height=ph}g.setTransform(k,0,0,k,0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const d=depthAt(t),M=Math.min(W,H),X=Math.max(W,H);
  const gate=sm(2.45,2.9,t)*(SP.wall&&SP.door?1:0),covered=t>2.95;
  g.clearRect(0,0,W,H);
  if(!covered){
    const wl=lerp(H*.66,-H*.2,Math.pow(clamp((t-.12)/.62,0,1),1.7)),under=wl>-H*.1;
    // 水下
    const a=g.createLinearGradient(0,Math.max(0,wl),0,H);a.addColorStop(0,water(d,1.12));a.addColorStop(1,water(d*1.35+22,.80));g.fillStyle=a;g.fillRect(0,0,W,H);
    // 淺水光柱：很快就隨深度消失
    const sh=Math.exp(-d/75);if(sh>.02){g.save();g.beginPath();g.rect(0,Math.max(0,wl),W,H);g.clip();g.globalCompositeOperation='lighter';for(let i=0;i<9;i++){const x=W*(.02+i*.125)+Math.sin(w*.8+i*2)*W*.02,lw=W*(.10+.09*((i*7)%4)/3);g.save();g.translate(x,wl-H*.04);g.rotate(-((i-4)*.085+.04));g.globalAlpha=sh*(.35+.5*Math.abs(Math.sin(w*1.1+i*1.7)));g.drawImage(SHAFT,-lw/2,0,lw,H*1.15);g.restore()}
      // 水面光斑（用透視壓扁的焦散紋）
      for(const j of[1,-1]){const cw=Math.max(W*1.5,H*1.6);g.save();g.translate(W/2+j*Math.sin(w*.7)*W*.05+(j>0?W*.13:-W*.02),wl);g.scale(j,1);g.globalAlpha=sh*.62;g.drawImage(CAU,-cw/2,0,cw,H*.62);g.restore()}
      g.restore();g.globalAlpha=1}
    // 天空與水面（鏡頭半露在水上）
    if(under){const wave=x=>wl+Math.sin(x/W*7+w*5)*H*.012+Math.sin(x/W*17-w*7)*H*.005;g.save();g.beginPath();g.moveTo(0,-2);g.lineTo(W,-2);for(let i=40;i>=0;i--)g.lineTo(W*i/40,wave(W*i/40));g.closePath();g.clip();
      const hz=wl-H*.11,s=g.createLinearGradient(0,hz-H*.55,0,hz);s.addColorStop(0,'#08222f');s.addColorStop(.55,'#14566a');s.addColorStop(.88,'#6db7b0');s.addColorStop(1,'#f3d59a');g.fillStyle=s;g.fillRect(0,-H*.4,W,H*2);
      g.fillStyle='#eafff8';for(const q of dive.stars){g.globalAlpha=(.3+.6*q[2])*(1-q[1]*1.7);g.fillRect(q[0]*W,q[1]*H+hz-H*.55,1.4+q[2]*1.4,1.4+q[2]*1.4)}g.globalAlpha=1;
      const pr=M*.25;g.drawImage(PLANET,W*.70-pr,hz-H*.30-pr,pr*2,pr*2);[[.16,.40,.020],[.27,.335,.013],[.375,.27,.017],[.475,.21,.011]].forEach(q=>{const r=M*q[2],x=W*q[0],y=hz-H*q[1];const m=g.createRadialGradient(x-r*.4,y-r*.4,r*.1,x,y,r);m.addColorStop(0,'#fff3d8');m.addColorStop(.75,'#c9a878');m.addColorStop(1,'#5b6b66');g.fillStyle=m;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()});
      const e=g.createLinearGradient(0,hz,0,wl);e.addColorStop(0,'#d8cf9f');e.addColorStop(.12,'#3f9a9d');e.addColorStop(1,'#0f5f72');g.fillStyle=e;g.beginPath();g.moveTo(0,hz+H*.012);g.quadraticCurveTo(W/2,hz-H*.012,W,hz+H*.012);g.lineTo(W,wl+H*.1);g.lineTo(0,wl+H*.1);g.fill();
      g.fillStyle='#fff2cf';for(let i=0;i<70;i++){const f=((i*.618)%1),y=hz+H*.008+f*f*(wl-hz),x=((i*.377+Math.sin(w*2+i)*.004)%1)*W;g.globalAlpha=.55*Math.abs(Math.sin(w*4+i*2.1));g.fillRect(x,y,(6+f*46)*(W/1180),1+f*2.4)}g.globalAlpha=1;g.restore();
      g.strokeStyle='rgba(236,255,248,.92)';g.lineWidth=H*.009;g.beginPath();for(let i=0;i<=40;i++)g[i?'lineTo':'moveTo'](W*i/40,wave(W*i/40));g.stroke();g.strokeStyle='rgba(190,245,235,.30)';g.lineWidth=H*.035;g.stroke()}
    // 兩側岩壁與遺蹟往上掠過，才有下沉的速度感
    if(d>120&&SP.rock2){[['rock2',.02,190,5.2],['rock1',.99,330,5.6],['ruin',.12,520,2.3],['rock2',.985,640,5.4],['rock1',.0,800,5.6],['ruin',.88,900,2.5]].forEach(([n,x,at0,s],i)=>{if(!SP[n])return;const y=H*(.5+(at0-d)/210*1.1);if(y<-H*.6||y>H*2)return;const q=s*M/820,c=tinted.cache=tinted.cache||{},im=c[n]||(c[n]=tinted(SP[n],'#04202a',.62));g.save();g.translate(W*x,y);g.scale(i%2?-q*.55:q*.55,q*.62);g.globalAlpha=.92;g.drawImage(im,-SP[n].w/2,-SP[n].h/2);g.restore()})}
    // 潛水燈
    const lamp=sm(150,420,d);if(lamp>0){g.globalCompositeOperation='lighter';g.globalAlpha=lamp*.42;const r=M*.62;g.drawImage(glowDot([.24,.62,.58]),W/2-r,H*.5-r,r*2,r*2);g.globalCompositeOperation='source-over'}
    // 往上掠過的微粒與氣泡
    const vd=(depthAt(t+.03)-depthAt(t))/.03;for(const q of dive.fall){if(t<.5)break;const y=(((q.y*1.3-d*.0042*q.z)%1.3)+1.3)%1.3*H-H*.15,len=clamp(vd*.030*q.z,1,60);if(q.r<.62){g.globalAlpha=.30*sm(.5,1,t);g.fillStyle='#d5f3ea';g.fillRect(q.x*W,y,1.6*q.z,len*1.4)}else{const r=(q.r-.55)*46*q.z*(M/900);g.globalAlpha=.85*sm(.5,.9,t);g.drawImage(BUB[r<16?2:0],q.x*W-r,y-r,r*2,r*2)}}
    // 入水的氣泡環
    if(t>.36&&t<1.9){const e=t-.36,cy=H*.5;for(const b of dive.ring){const R=M*b.v*(1-Math.exp(-e*4.2)),x=W/2+Math.cos(b.a)*R*1.25+Math.sin(w*3+b.ph)*7,y=cy+Math.sin(b.a)*R*.62-e*e*H*(.42+b.q*.3),r=b.r*(M/900)*(1+e*.25)*sm(0,.12,e);g.globalAlpha=1-sm(1.0,1.5,e);g.drawImage(BUB[r<14?2:0],x-r,y-r,r*2,r*2)}
      const f=1-sm(0,.32,e);if(f>0){g.globalCompositeOperation='lighter';g.globalAlpha=f*.65;const r=M*(.3+e*2);g.drawImage(WHITE,W/2-r,cy-r*.6,r*2,r*1.2);g.globalCompositeOperation='source-over'}}
    g.globalAlpha=1}
  if(gate>0){const push=sm(3.42,4.0,t),grow=lerp(.80,1,sm(2.45,3.05,t))*(1+push*1.9),S=X*1.03/1040*grow,op=sm(3.05,3.72,t),cx=W/2,cy=H*.5,fade=gate*(1-sm(3.68,3.98,t)),ow=161*S,oh=460*S,top=cy-230*S;
    g.globalAlpha=fade;if(covered){ // 門後透出古城的光
      g.globalCompositeOperation='lighter';g.globalAlpha=fade*(1-op*.75);const r=oh*.8;g.drawImage(glowDot([1,.86,.52]),cx-r,cy-r*.8,r*2,r*2);g.globalCompositeOperation='source-over';g.globalAlpha=fade}
    if(op<.995){const N=36,phi=op*1.5,co=Math.cos(phi),si=Math.sin(phi),F=1000*S;for(const e of[-1,1])for(let i=0;i<N;i++){const s0=i/N,s1=(i+1)/N,z0=s0*ow*si,z1=s1*ow*si,p0=F/(F+z0),p1=F/(F+z1),x0=(ow-s0*ow*co)*p0,x1=(ow-s1*ow*co)*p1,h=oh*(p0+p1)/2;const sx=e<0?s0*165:330-(s1*165),dx=e<0?cx-x0:cx+x1;g.drawImage(SP.door.img,sx,0,165/N,460,dx,cy-h/2,Math.max(.6,x0-x1+.7),h)}}
    g.drawImage(SP.wall.img,cx-520*S,cy-470*S,1040*S,1040*S);
    // 門燈逐漸亮起
    g.globalCompositeOperation='lighter';for(const q of SP.wall.glows){const r=q.r*S*1.5;g.globalAlpha=fade*.62*q.k*sm(2.6,3.1,t);g.drawImage(glowDot(q.c),cx+(q.x-520)*S-r,cy+(q.y-470)*S-r,r*2,r*2)}
    const sl=sm(3.0,3.35,t)*(1-sm(3.4,3.8,t));if(sl>0){g.globalAlpha=sl*.9*fade;const r=oh*.62;g.drawImage(glowDot([1,.84,.5]),cx-r*(.25+op),cy-r,r*2*(.25+op),r*2)}
    g.globalCompositeOperation='source-over';g.globalAlpha=fade;
    for(const q of dive.fall)if(q.r>.62){const r=(q.r-.55)*44*q.z*(M/900),y=((q.y*1.4-w*.22*q.z)%1.4+1.4)%1.4*H-H*.2;g.drawImage(BUB[r<16?2:0],q.x*W-r,y-r,r*2,r*2)}
    g.globalAlpha=1}
  // 讀數：壓力（大氣壓）約等於 1 ＋ 深度／10
  const n=t<.5?0:Math.min(1000,Math.round(d));$('#dn').textContent=n;$('#pn').textContent=(1+n/10)<10?(1+n/10).toFixed(1):Math.round(1+n/10);$('#depth').style.opacity=t>.55&&t<2.85?1:0;if(t>3.4)$('#skip').style.opacity=0}

/* ========== 9. 開場 ========== */
resize();
if(!store.get()&&!calm.matches)startDive();else start();
document.documentElement.dataset.ready='1';
window.__sea={dive:()=>dive,seek(t){if(!dive)startDive();dive.freeze=t},gases:()=>gases,fishes:()=>fishes,bubbles:()=>bubbles,pops:()=>pops,charge:i=>chargeFish(fishes[i||0]),bumpIn:v=>v==null?bumpIn:(bumpIn=v),fz:v=>__fz=v,sprites:SP,q:()=>Q};
})();
