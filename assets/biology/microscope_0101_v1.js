/* V5 microscope teaching model. Coordinates are specimen-space, not calibrated micrometres.
   2027-01-01：由 microscope.js 複製改寫。倍率、視野、亮度、調焦、倒像、移動方向的公式不變；
   標本改用「透光率」底圖（microscope_0101/，程式算繪的教學示意，非照片）疊在照明上，
   載物臺與玻片改為畫布，且與目鏡共用同一組座標。 */
(()=>{
  'use strict';
  let lang='zh',currentTab='scopeTypes',trackingRaf=0,lastTime=0;
  const RES=1.6,SIZE=640*RES,ASSET='assets/biology/microscope_0101/',VER='?v=20270101-a';
  const $=id=>document.getElementById(id);
  const tr=(zh,en)=>lang==='en'?en:zh;
  const keys=['scopeLab','scopeInversion','scopeTracking'];
  let specimen='plant',glyph='F',toolIndex=0,toolAnswer=null;
  const states=Object.fromEntries(keys.map(id=>[id,{objective:4,lamp:50,coarse:id==='scopeLab'?2:0,fine:0,x:0,y:0,time:0,paused:false}]));
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const scale=s=>s.objective/4*2.7;
  const imagePoint=(s,x,y)=>({x:320-(x+s.x)*scale(s),y:320-(y+s.y)*scale(s)});
  const organism=s=>({x:-20+16*Math.sin(s.time*.48),y:12+12*Math.sin(s.time*.73),angle:Math.atan2(12*.73*Math.cos(s.time*.73),16*.48*Math.cos(s.time*.48))});
  // 載物臺畫面：1 單位＝幾 CSS px。目鏡 4 倍視野（半徑 101.5 單位）要整圈看得到。
  const stageFactor=stage=>Math.max(.4,Math.min(stage.clientWidth||400,stage.clientHeight||240)/226);
  const FIELD=274/2.7;
  function labels(el,zh,en){el.dataset.zh=zh;el.dataset.en=en;el.textContent=tr(zh,en);return el;}
  function button(zh,en,handler,className='action-btn'){
    const b=labels(document.createElement('button'),zh,en);b.type='button';b.className=className;b.addEventListener('click',handler);return b;
  }
  function makeControls(id){
    const host=$(id+'Controls'),s=states[id];
    const mag=document.createElement('div');mag.className='scope-control';
    const label=labels(document.createElement('label'),'更換物鏡（目鏡固定 10 倍）','Change objective (10× eyepiece)');label.htmlFor=id+'Objective';mag.append(label);
    const sel=document.createElement('select');sel.id=id+'Objective';
    [4,10,40].forEach(n=>{const opt=labels(document.createElement('option'),n+' 倍物鏡 → '+n*10+' 倍',n+'× objective → '+n*10+'×');opt.value=n;sel.append(opt);});
    sel.className='scope-objective-select';sel.tabIndex=-1;sel.setAttribute('aria-hidden','true');
    const turret=document.createElement('div');turret.className='scope-objectives';turret.id=id+'Turret';turret.setAttribute('role','group');
    [4,10,40].forEach(n=>{const b=document.createElement('button');b.type='button';b.className='scope-obj obj-'+n;b.dataset.mag=n;b.innerHTML='<i aria-hidden="true"></i>'+n+'×';
      b.addEventListener('click',()=>{sel.value=String(n);sel.dispatchEvent(new Event('change',{bubbles:true}));});turret.append(b);});
    mag.classList.add('scope-control-objective');mag.append(turret);
    sel.addEventListener('change',()=>{s.objective=Number(sel.value);syncLock(id);draw(id);});mag.append(sel);host.append(mag);
    function range(name,zh,en,min,max,step,value,noteZh,noteEn){
      const box=document.createElement('div');box.className='scope-control';
      const lab=labels(document.createElement('label'),zh,en);lab.htmlFor=id+name;
      const inp=document.createElement('input');inp.id=id+name;inp.type='range';inp.min=min;inp.max=max;inp.step=step;inp.value=value;
      inp.addEventListener('input',()=>{s[name.toLowerCase()]=Number(inp.value);draw(id);});
      if(name!=='Lamp'){
        box.classList.add('scope-knob');box.dataset.knob=name;
        const row=document.createElement('div');row.className='scope-knob-row';
        const nudge=(sign,zhN,enN)=>{const b=document.createElement('button');b.type='button';b.textContent=sign<0?'−':'+';b.dataset.ariaZh=zh+zhN;b.dataset.ariaEn=en+enN;b.setAttribute('aria-label',tr(b.dataset.ariaZh,b.dataset.ariaEn));
          holdRepeat(b,()=>{if(inp.disabled)return;inp.value=String(Number(inp.value)+sign*(name==='Fine'?.1:1));inp.dispatchEvent(new Event('input',{bubbles:true}));},name==='Fine'?70:160);return b;};
        row.append(nudge(-1,'：往回轉',': turn back'),inp,nudge(1,'：往前轉',': turn forward'));
        box.append(lab,row,labels(document.createElement('small'),noteZh,noteEn));host.append(box);return;
      }
      box.append(lab,inp,labels(document.createElement('small'),noteZh,noteEn));host.append(box);
    }
    range('Lamp','光源／光圈：調整入射光','Light / diaphragm: adjust illumination',10,100,1,s.lamp,'先保持同樣照明，比較低倍與高倍。','Keep the same illumination first; compare low and high power.');
    range('Coarse','粗調節輪','Coarse focus',-6,6,1,s.coarse,'40 倍物鏡下鎖定粗調，避免撞壞玻片。','Coarse focus is locked with the 40× objective to protect the slide.');
    range('Fine','細調節輪','Fine focus',-4,4,.1,s.fine,'微調至輪廓清楚；高倍只使用細調。','Adjust until outlines are sharp; at high power use fine focus only.');
    const actions=document.createElement('div');actions.className='control-row';
    actions.append(button('重新開始','Reset',()=>reset(id)));
    if(id==='scopeTracking')actions.append(button('暫停游動','Pause swimming',()=>{s.paused=!s.paused;syncPause();stopTracking();draw(id);startTracking();},'action-btn primary'));
    host.after(actions);
  }
  // 按一下動一格；按住連續動（手指也適用）。.click() 仍只動一格，老師講解照常可用。
  function holdRepeat(b,fn,every){
    let wait=0,loop=0,held=false;
    const stop=()=>{clearTimeout(wait);clearInterval(loop);wait=loop=0;};
    b.addEventListener('pointerdown',e=>{if(e.button!==0)return;held=false;stop();wait=setTimeout(()=>{held=true;loop=setInterval(()=>{if(document.hidden||!b.isConnected||!b.getClientRects().length)stop();else fn();},every);},380);});
    for(const t of ['pointerup','pointerleave','pointercancel','blur'])b.addEventListener(t,stop);
    b.addEventListener('contextmenu',e=>e.preventDefault());
    b.addEventListener('click',e=>{if(held&&e.detail){held=false;return;}held=false;fn();});
  }
  function syncLock(id){
    const s=states[id],lock=s.objective===40,c=$(id+'Coarse');c.disabled=lock;
    const box=c.closest('.scope-control');box.classList.toggle('is-locked',lock);box.querySelectorAll('button').forEach(b=>b.disabled=lock);
    $(id+'Turret').querySelectorAll('button').forEach(b=>{const on=Number(b.dataset.mag)===s.objective;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});
  }
  function syncPause(){
    const b=$('scopeTrackingControls').nextElementSibling.querySelector('.primary');
    labels(b,states.scopeTracking.paused?'繼續游動':'暫停游動',states.scopeTracking.paused?'Resume swimming':'Pause swimming');
  }
  function reset(id){
    const s=states[id];Object.assign(s,{objective:4,lamp:50,coarse:id==='scopeLab'?2:0,fine:0,x:0,y:0,time:0,paused:false});
    ['Objective','Lamp','Coarse','Fine'].forEach(name=>{const el=$(id+name);el.value=s[name.toLowerCase()];});syncLock(id);s.arrow=null;
    if(id==='scopeTracking'){syncPause();stopTracking();startTracking();}draw(id);
  }
  function place(id,x,y){
    const s=states[id],ox=s.x,oy=s.y;s.x=clamp(x,-55,55);s.y=clamp(y,-45,45);const dx=s.x-ox,dy=s.y-oy,L=Math.hypot(dx,dy);
    if(L>.05){const a=s.arrow,keep=a&&performance.now()<a.until?.7:0,vx=(a?a.x:0)*keep+dx/L*(1-keep),vy=(a?a.y:0)*keep+dy/L*(1-keep),l=Math.hypot(vx,vy)||1;
      s.arrow={x:vx/l,y:vy/l,until:performance.now()+1100};clearTimeout(s.arrowTimer);s.arrowTimer=setTimeout(()=>{if(currentTab===id)draw(id);},1150);}
    draw(id);
  }
  // 高倍視野小：方向鍵每次的實際位移也縮小，才有辦法置中。
  function move(id,dx,dy){const s=states[id],f=s.objective===40?.3:s.objective===10?.6:1;place(id,s.x+dx*f,s.y+dy*f);}
  function makeStage(id){
    const stage=$(id+'Stage'),host=$(id+'Moves');
    const dirs=[['up','↑ 玻片向上','↑ Slide up',0,-4],['left','← 玻片向左','← Slide left',-4,0],['down','↓ 玻片向下','↓ Slide down',0,4],['right','→ 玻片向右','→ Slide right',4,0]];
    dirs.forEach(([cls,zh,en,dx,dy])=>{const b=labels(document.createElement('button'),zh,en);b.type='button';b.className=cls;holdRepeat(b,()=>move(id,dx,dy),70);host.append(b);});
    let drag=null;
    stage.addEventListener('pointerdown',e=>{if(e.button!==0)return;const s=states[id];drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,sx:s.x,sy:s.y,factor:stageFactor(stage)*(stage.getBoundingClientRect().width/(stage.offsetWidth||1)||1)};stage.setPointerCapture(e.pointerId);e.preventDefault();});
    stage.addEventListener('pointermove',e=>{
      if(!drag||drag.pointer!==e.pointerId)return;
      place(id,drag.sx+(e.clientX-drag.x)/drag.factor,drag.sy+(e.clientY-drag.y)/drag.factor);
    });
    const end=e=>{if(drag&&drag.pointer===e.pointerId)drag=null;};
    stage.addEventListener('pointerup',end);stage.addEventListener('pointercancel',end);stage.addEventListener('lostpointercapture',()=>drag=null);
    stage.addEventListener('keydown',e=>{const d={ArrowUp:[0,-4],ArrowDown:[0,4],ArrowLeft:[-4,0],ArrowRight:[4,0]}[e.key];if(d){e.preventDefault();move(id,...d);}});
  }
  /* ---------- 底圖與模糊 ---------- */
  const images={};
  function image(name){
    let im=images[name];if(im)return im;
    im=images[name]=new Image();im.decoding='async';
    im.onload=()=>{im.ok=true;stageCache.scopeInversion=null;if(states[currentTab])draw(currentTab);};im.src=ASSET+name+VER;return im;
  }
  const preload=name=>[4,10,40].forEach(n=>image(name+'_'+n+'.jpg'));
  const makeCanvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;};
  const nativeBlur=typeof document.createElement('canvas').getContext('2d').filter==='string';
  const scratch={};
  const layerOf=(key,n)=>{const c=scratch[key]||(scratch[key]=makeCanvas(n,n));if(c.width!==n)c.width=c.height=n;return c;};
  /* 把 src 模糊後畫進 to（整張）。iPhone／iPad 的 Safari 沒有 ctx.filter，改用縮小後的加權位移疊圖，效果相當。 */
  function blurInto(src,to,px,key){
    const c=to.getContext('2d'),n=to.width;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,n,n);c.imageSmoothingQuality='high';
    if(px<.12){c.drawImage(src,0,0,n,n);return;}
    if(nativeBlur){c.filter=`blur(${px}px)`;c.drawImage(src,0,0,n,n);c.filter='none';return;}
    const m=px>2.4?Math.round(n/2):n,a=layerOf(key+'A',m),b=layerOf(key+'B',m),r=px*m/n,w=[1,4,6,4,1];
    const ac=a.getContext('2d');ac.clearRect(0,0,m,m);ac.drawImage(src,0,0,m,m);
    const pass=(from,dest,dx,dy,step)=>{const q=dest.getContext('2d');q.clearRect(0,0,m,m);q.globalCompositeOperation='lighter';
      for(let t=-2;t<=2;t++){q.globalAlpha=w[t+2]/16;q.drawImage(from,t*dx*step,t*dy*step);}q.globalAlpha=1;q.globalCompositeOperation='source-over';};
    for(const f of [.81,.50,.31]){const st=Math.max(.3,r*f);pass(a,b,1,0,st);pass(b,a,0,1,st);} // 三輪位移不同，避免細紋路出現疊影
    c.drawImage(a,0,0,n,n);
  }
  window.ScopeOptics={blurInto,makeCanvas,image};

  /* ---------- 水中／膠片上的細小雜質：固定在標本座標，玻片一動就跟著動 ---------- */
  const hash=(a,b,c)=>{const v=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return v-Math.floor(v);};
  function specks(ctx,s,grid,size,alpha,seed,jitter){
    const k=scale(s),r=FIELD*4/s.objective+grid,x0=Math.floor((-s.x-r)/grid),x1=Math.ceil((-s.x+r)/grid),y0=Math.floor((-s.y-r)/grid),y1=Math.ceil((-s.y+r)/grid);
    for(let i=x0;i<=x1;i++)for(let j=y0;j<=y1;j++){
      const h=hash(i,j,seed);if(h>.62)continue;
      let x=(i+hash(i,j,seed+1))*grid,y=(j+hash(i,j,seed+2))*grid;
      if(jitter){x+=Math.sin(s.time*5.1+h*40)*jitter;y+=Math.cos(s.time*4.3+h*70)*jitter;}
      const p=imagePoint(s,x,y),q=Math.max(.45,size*(.45+hash(i,j,seed+3))*k);
      ctx.beginPath();ctx.ellipse(p.x,p.y,q,q*(.45+.5*hash(i,j,seed+4)),h*20,0,Math.PI*2);
      ctx.fillStyle=`rgba(96,92,66,${alpha*(.45+h)})`;ctx.fill();
      if(q>2.2){ctx.strokeStyle=`rgba(70,66,48,${alpha*.9})`;ctx.lineWidth=Math.min(1.4,q*.16);ctx.stroke();}
    }
  }
  // 絲狀藻：一節一節的細胞，給學生一個「固定在玻片上」的參考物。
  const FILAMENTS=[[-78,-34,.35,9],[34,52,-.5,11],[58,-40,1.15,8],[-60,58,-.12,8],[8,-66,.1,9]];
  function filaments(ctx,s){
    const k=scale(s),reach=FIELD*4/s.objective;
    for(const [x,y,a,n] of FILAMENTS){
      if(Math.hypot(x+s.x,y+s.y)>reach+n*5)continue;
      const p=imagePoint(s,x,y);ctx.save();ctx.translate(p.x,p.y);ctx.rotate(a+Math.PI);ctx.scale(k,k);
      for(let i=0;i<n;i++){
        const cx=(i-n/2)*4.3,cy=.09*(i-n/2)**2*(a>0?.5:-.4),rot=.18*(i-n/2)*(a>0?.5:-.4)*.23;
        ctx.save();ctx.translate(cx,cy);ctx.rotate(rot);
        ctx.beginPath();ctx.roundRect(-2.1,-1.25,4.2,2.5,.35);ctx.fillStyle='rgba(176,204,128,.42)';ctx.fill();ctx.strokeStyle='rgba(62,92,52,.75)';ctx.lineWidth=.2;ctx.stroke();
        ctx.beginPath();for(let u=-1.75;u<=1.76;u+=.25){const v=Math.sin(u*3.4+i)*.72;u===-1.75?ctx.moveTo(u,v):ctx.lineTo(u,v);}ctx.strokeStyle='rgba(66,122,48,.85)';ctx.lineWidth=.42;ctx.lineJoin='round';ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }
  }

  /* ---------- 概念性的游動小生物（不代表特定物種）：身體會彎、會沿長軸自轉、纖毛成波擺動 ---------- */
  const N=44,OX=new Float32Array(N*2),OY=new Float32Array(N*2);
  const halfWidth=u=>.40*Math.pow(Math.max(0,1-Math.pow(Math.abs(u),2.5)),.62)*(1-.13*u);
  function swimBody(ctx,r,t,detail){
    const bend=u=>.085*Math.sin(t*3.1-u*2.1)*(.35+.65*(1-u)/2)+.03*Math.sin(t*1.3);
    for(let i=0;i<N;i++){
      const u=-Math.cos(Math.PI*i/(N-1)),y=bend(u),w=halfWidth(u);
      OX[i]=u*r;OY[i]=(y-w)*r;OX[2*N-1-i]=u*r;OY[2*N-1-i]=(y+w)*r;
    }
    const outline=()=>{ctx.beginPath();ctx.moveTo(OX[0],OY[0]);for(let i=1;i<2*N;i++)ctx.lineTo(OX[i],OY[i]);ctx.closePath();};
    ctx.lineCap='round';ctx.lineJoin='round';
    // 纖毛：相鄰纖毛有相位差，形成向後傳的波
    if(r>7){
      ctx.beginPath();
      const each=r>40?1:2,M=2*N;
      for(let i=0;i<M;i+=each)for(let h=0;h<(r>40?2:1);h++){
        const j=(i+1)%M,f=h*.5,x=OX[i]+(OX[j]-OX[i])*f,y=OY[i]+(OY[j]-OY[i])*f;
        const pr=(i+M-1)%M,tx=OX[j]-OX[pr],ty=OY[j]-OY[pr],L=Math.hypot(tx,ty)||1,nx=ty/L,ny=-tx/L;
        const beat=.62*Math.sin(t*13-(i+f)*.62*(i<N?-1:1)),back=-.45+beat,len=r*.135;
        const dx=nx+back,dy=ny,l=Math.hypot(dx,dy)||1;
        ctx.moveTo(x,y);ctx.quadraticCurveTo(x+nx*len*.6,y+ny*len*.6,x+dx/l*len,y+dy/l*len);
      }
      ctx.strokeStyle='rgba(74,92,66,.62)';ctx.lineWidth=Math.max(.7,r*.011);ctx.stroke();
    }
    outline();ctx.fillStyle='rgba(188,206,150,.80)';ctx.fill();
    ctx.save();ctx.clip();
    // 邊緣較厚、較暗；中央較透光
    ctx.lineWidth=r*.17;ctx.strokeStyle='rgba(112,140,84,.30)';ctx.stroke();ctx.lineWidth=r*.075;ctx.strokeStyle='rgba(84,112,66,.34)';ctx.stroke();
    const at=(u,v)=>[u*r,(bend(u)+v*halfWidth(u))*r],roll=t*1.25;
    const dot=(u,v,q,fill)=>{const [x,y]=at(u,v);ctx.beginPath();ctx.arc(x,y,q*r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();};
    if(detail||r>14)for(let i=0;i<(r>40?90:26);i++){
      const u=-.86+1.74*hash(i,3,1),v=Math.sin(roll*.55+hash(i,5,2)*6.28)*.8;dot(u+.02*Math.sin(t*.7+i),v,.010+.013*hash(i,7,3),i%4?'rgba(94,112,62,.42)':'rgba(250,252,226,.6)');
    }
    // 大核：半透明、腎形
    {const [x,y]=at(-.10,.10*Math.sin(roll));ctx.save();ctx.translate(x,y);ctx.rotate(.18+bend(.2)-bend(-.4));
      ctx.beginPath();ctx.ellipse(0,0,r*.25,r*.135,0,0,Math.PI*2);ctx.fillStyle='rgba(108,116,122,.52)';ctx.fill();ctx.strokeStyle='rgba(72,80,88,.42)';ctx.lineWidth=r*.014;ctx.stroke();
      ctx.beginPath();ctx.arc(r*.18,-r*.12,r*.038,0,Math.PI*2);ctx.fillStyle='rgba(76,82,96,.7)';ctx.fill();ctx.restore();}
    // 食泡：隨細胞質緩慢繞行
    for(let i=0;i<6;i++){const a=t*.22+i*1.047,u=.02+.60*Math.cos(a),v=.52*Math.sin(a);dot(u,v,.056+.014*(i%3),i%2?'rgba(120,132,52,.72)':'rgba(140,104,56,.62)');if(r>14)dot(u-.012,v-.05,.022,'rgba(240,240,200,.35)');}
    // 口溝：自轉時轉到正面才明顯
    {const f=Math.max(0,Math.cos(roll))*.75+.12,v=.55*Math.sin(roll);ctx.beginPath();for(let i=0;i<=8;i++){const u=.80-i*.10,[x,y]=at(u,v*(1-i*.04)+.10*Math.sin(i*.5));i?ctx.lineTo(x,y):ctx.moveTo(x,y);}
      ctx.strokeStyle=`rgba(78,96,58,${f*.7})`;ctx.lineWidth=r*.055;ctx.stroke();ctx.strokeStyle=`rgba(240,246,214,${f*.5})`;ctx.lineWidth=r*.018;ctx.stroke();}
    // 前後兩個伸縮泡輪流脹大、排空
    for(const [u,ph] of [[-.62,0],[.55,.5]]){
      const c=(t*.42+ph)%1,q=c<.82?.035+.075*Math.sqrt(c/.82):.11*(1-(c-.82)/.18)+.01,[x,y]=at(u,-.12);
      if(r>14){ctx.beginPath();for(let i=0;i<7;i++){const a=i*.9+u,g=.21*(1-.55*c);ctx.moveTo(x+Math.cos(a)*q*r,y+Math.sin(a)*q*r);ctx.lineTo(x+Math.cos(a)*(q+g*.6)*r,y+Math.sin(a)*(q+g*.6)*r*.8);}ctx.strokeStyle='rgba(238,248,232,.6)';ctx.lineWidth=r*.020;ctx.stroke();}
      ctx.beginPath();ctx.arc(x,y,q*r,0,Math.PI*2);ctx.fillStyle='rgba(244,250,240,.82)';ctx.fill();ctx.strokeStyle='rgba(86,106,78,.6)';ctx.lineWidth=r*.014;ctx.stroke();
    }
    ctx.restore();
    outline();ctx.strokeStyle='rgba(58,80,46,.85)';ctx.lineWidth=Math.max(.8,r*.017);ctx.stroke();
  }

  /* ---------- 載物臺與玻片（俯視特寫）---------- */
  const stageCache={},stageCanvas={};
  function buildStageCanvas(){
    for(const id of ['scopeInversion','scopeTracking']){
      const stage=$(id+'Stage'),c=document.createElement('canvas');c.className='stage-canvas';c.id=id+'StageCanvas';c.setAttribute('aria-hidden','true');stage.prepend(c);stageCanvas[id]=c;stage.classList.add('has-canvas');
      const legend=labels(document.createElement('div'),'黃圈＝目前物鏡看得到的範圍（倍率愈高，圈愈小）','Yellow ring = area seen with this objective (higher power, smaller ring)');legend.className='stage-legend';stage.after(legend);
      if(typeof ResizeObserver!=='undefined')new ResizeObserver(()=>{if(currentTab===id)draw(id);}).observe(stage);
    }
  }
  const SLIDE_W=215,SLIDE_H=108,COVER=106;
  function stageLayers(id,w,h,q,sc){
    const old=stageCache[id];if(old&&old.w===w&&old.h===h&&old.q===q&&(id!=='scopeInversion'||old.glyph===glyph))return old;
    const cx=w/2,cy=h/2,mk=()=>{const c=makeCanvas(w*q,h*q),x=c.getContext('2d');x.scale(q,q);return[c,x];};
    // 1 載物臺（黑色霧面金屬）與通光孔
    const [plate,p]=mk();let g=p.createLinearGradient(0,0,w*.7,h);g.addColorStop(0,'#3b4547');g.addColorStop(.45,'#272f31');g.addColorStop(1,'#1a2123');p.fillStyle=g;p.fillRect(0,0,w,h);
    for(let i=0;i<h*2.2;i++){p.fillStyle=hash(i,1,9)>.5?'rgba(255,255,255,.022)':'rgba(8,14,15,.06)';p.fillRect(0,hash(i,2,9)*h,w,.7);}
    const hole=118*sc;p.beginPath();p.arc(cx,cy,hole+7*sc,0,Math.PI*2);g=p.createLinearGradient(cx-hole,cy-hole,cx+hole,cy+hole);g.addColorStop(0,'#11181a');g.addColorStop(1,'#6d7a7c');p.fillStyle=g;p.fill();
    p.beginPath();p.arc(cx,cy,hole,0,Math.PI*2);p.fillStyle='#20282a';p.fill();
    // 2 通光孔裡的照明（亮度隨光源改變）
    const [glow,l]=mk();g=l.createRadialGradient(cx,cy,hole*.1,cx,cy,hole);g.addColorStop(0,'#fffbe9');g.addColorStop(.72,'#f3ecd0');g.addColorStop(.94,'#c8bf9e');g.addColorStop(1,'rgba(150,142,112,.25)');l.beginPath();l.arc(cx,cy,hole,0,Math.PI*2);l.fillStyle=g;l.fill();
    // 3 玻片：可整張搬移，所以畫在較大的圖層
    const SW=(SLIDE_W+8)*2*sc,SH=(SLIDE_H+8)*2*sc,slide=makeCanvas(SW*q,SH*q),s=slide.getContext('2d');s.scale(q,q);s.translate(SW/2,SH/2);s.scale(sc,sc);
    s.save();s.shadowColor='rgba(6,12,12,.6)';s.shadowBlur=9*sc*q;s.shadowOffsetY=4*sc*q;s.fillStyle='rgba(206,232,226,.13)';s.beginPath();s.roundRect(-SLIDE_W,-SLIDE_H,SLIDE_W*2,SLIDE_H*2,4);s.fill();s.restore();
    g=s.createLinearGradient(-SLIDE_W,-SLIDE_H,SLIDE_W,SLIDE_H);g.addColorStop(0,'rgba(226,248,242,.20)');g.addColorStop(.5,'rgba(190,226,220,.07)');g.addColorStop(1,'rgba(214,242,236,.17)');s.fillStyle=g;s.beginPath();s.roundRect(-SLIDE_W,-SLIDE_H,SLIDE_W*2,SLIDE_H*2,4);s.fill();
    s.strokeStyle='rgba(150,206,196,.95)';s.lineWidth=2.4;s.stroke();s.strokeStyle='rgba(240,255,252,.75)';s.lineWidth=.9;s.beginPath();s.roundRect(-SLIDE_W+2.4,-SLIDE_H+2.4,SLIDE_W*2-4.8,SLIDE_H*2-4.8,3);s.stroke();
    s.fillStyle='rgba(232,240,236,.62)';s.fillRect(-SLIDE_W+3,-SLIDE_H+3,54,SLIDE_H*2-6);s.fillStyle='rgba(120,140,136,.28)';for(let i=0;i<130;i++)s.fillRect(-SLIDE_W+3+hash(i,1,4)*53,-SLIDE_H+3+hash(i,2,4)*(SLIDE_H*2-7),1,1);
    // 蓋玻片
    s.beginPath();s.roundRect(-COVER,-COVER+6,COVER*2,COVER*2-12,1.5);s.fillStyle='rgba(236,250,248,.10)';s.fill();s.strokeStyle='rgba(116,160,152,.75)';s.lineWidth=1.3;s.stroke();
    if(id==='scopeTracking'){ // 蓋玻片下的水
      s.beginPath();for(let i=0;i<=60;i++){const a=i*Math.PI/30,r=90+4*Math.sin(a*3+1)+3*Math.sin(a*5);i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r*.97):s.moveTo(Math.cos(a)*r,Math.sin(a)*r*.97);}s.fillStyle='rgba(142,200,206,.20)';s.fill();s.strokeStyle='rgba(84,140,146,.5)';s.lineWidth=1.1;s.stroke();
      s.strokeStyle='rgba(66,112,52,.75)';s.lineWidth=2.3;s.lineCap='round';for(const [x,y,a,n] of FILAMENTS){s.save();s.translate(x,y);s.rotate(a);s.beginPath();for(let i=0;i<n;i++){const u=(i-n/2)*4.3,v=.09*(i-n/2)**2*(a>0?.5:-.4);i?s.lineTo(u,v):s.moveTo(u,v);}s.stroke();s.restore();}
    }else{
      const im=image('glyph_'+glyph+'.webp'),d=glyph==='digital';if(im.ok){s.imageSmoothingQuality='high';d?s.drawImage(im,-24-22,12-11,44,22):s.drawImage(im,-24-14,12-14,28,28);}
    }
    // 玻璃斜向反光
    s.save();s.beginPath();s.roundRect(-SLIDE_W,-SLIDE_H,SLIDE_W*2,SLIDE_H*2,4);s.clip();s.fillStyle='rgba(255,255,255,.055)';for(const x of [-150,108]){s.beginPath();s.moveTo(x,-SLIDE_H);s.lineTo(x+34,-SLIDE_H);s.lineTo(x-26,SLIDE_H);s.lineTo(x-60,SLIDE_H);s.fill();}s.restore();
    // 4 壓片夾：固定在載物臺上，玻片在它下面滑動
    const [clips,c]=mk();c.translate(cx,cy);c.scale(sc,sc);
    for(const m of [-1,1]){
      c.save();c.scale(m,1);c.shadowColor='rgba(6,12,12,.65)';c.shadowBlur=6*sc*q;c.shadowOffsetY=4*sc*q;
      c.beginPath();c.moveTo(176,-128);c.bezierCurveTo(172,-60,166,-30,137,14);c.quadraticCurveTo(131,26,141,29);c.quadraticCurveTo(150,29,155,20);c.bezierCurveTo(184,-26,193,-62,196,-128);c.closePath();
      g=c.createLinearGradient(140,0,196,0);g.addColorStop(0,'#eef3f2');g.addColorStop(.4,'#98a5a6');g.addColorStop(.62,'#dfe7e6');g.addColorStop(1,'#6b787a');c.fillStyle=g;c.fill();c.shadowColor='transparent';c.strokeStyle='rgba(34,44,46,.75)';c.lineWidth=.9;c.stroke();c.restore();
    }
    return stageCache[id]={w,h,q,glyph,plate,glow,slide,clips,SW,SH};
  }
  function arrow(ctx,x,y,dx,dy,len,color,width){
    const x1=x-dx*len/2,y1=y-dy*len/2,x2=x+dx*len/2,y2=y+dy*len/2,h=width*2.6;
    const path=()=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2-dx*h*.8,y2-dy*h*.8);ctx.stroke();ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-dx*h-dy*h*.72,y2-dy*h+dx*h*.72);ctx.lineTo(x2-dx*h+dy*h*.72,y2-dy*h-dx*h*.72);ctx.closePath();ctx.fill();ctx.stroke();};
    ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=ctx.fillStyle='rgba(17,38,31,.85)';ctx.lineWidth=width+4;path();ctx.strokeStyle=ctx.fillStyle=color;ctx.lineWidth=width;path();ctx.restore();
  }
  function drawStage(id){
    const stage=$(id+'Stage'),c=stageCanvas[id],w=stage.clientWidth,h=stage.clientHeight;if(!c||!w||!h)return;
    const s=states[id],sc=stageFactor(stage),q=Math.min(3,Math.max(1.5,(window.devicePixelRatio||1)*(window.__tvZoom||1)));
    if(c.width!==Math.round(w*q)||c.height!==Math.round(h*q)){c.width=Math.round(w*q);c.height=Math.round(h*q);}
    const L=stageLayers(id,w,h,q,sc),x=c.getContext('2d');x.setTransform(q,0,0,q,0,0);x.clearRect(0,0,w,h);
    x.drawImage(L.plate,0,0,w,h);x.globalAlpha=.18+.82*s.lamp/100;x.drawImage(L.glow,0,0,w,h);x.globalAlpha=1;
    const px=w/2+s.x*sc,py=h/2+s.y*sc;x.drawImage(L.slide,px-L.SW/2,py-L.SH/2,L.SW,L.SH);
    if(id==='scopeTracking'){const o=organism(s);x.save();x.translate(px+o.x*sc,py+o.y*sc);x.rotate(o.angle);x.scale(1.25,1.25);swimBody(x,8*sc,s.time,false);x.restore();}
    x.drawImage(L.clips,0,0,w,h);
    // 物鏡正下方、目前看得到的範圍
    const r=FIELD*4/s.objective*sc;x.beginPath();x.arc(w/2,h/2,r,0,Math.PI*2);x.strokeStyle='rgba(17,38,31,.7)';x.lineWidth=4.5;x.stroke();x.strokeStyle='#fde047';x.lineWidth=2.2;x.stroke();
    if(s.arrow&&performance.now()<s.arrow.until)arrow(x,w/2,h*.80,s.arrow.x,s.arrow.y,46,'#fde047',6);
  }
  let fieldMask=null;
  function mask(){ // 目鏡內筒、視野邊緣與四周漸暗：只算一次
    if(fieldMask)return fieldMask;const c=makeCanvas(SIZE,SIZE),x=c.getContext('2d'),R=274;x.scale(RES,RES);
    let g=x.createRadialGradient(320,320,R*.55,320,320,R);g.addColorStop(0,'rgba(20,24,16,0)');g.addColorStop(.75,'rgba(20,24,16,.10)');g.addColorStop(1,'rgba(20,24,16,.34)');x.fillStyle=g;x.beginPath();x.arc(320,320,R,0,Math.PI*2);x.fill();
    x.beginPath();x.rect(0,0,640,640);x.arc(320,320,R-1,0,Math.PI*2,true);g=x.createRadialGradient(320,320,R,320,320,450);g.addColorStop(0,'#1c2622');g.addColorStop(.06,'#0f1815');g.addColorStop(.18,'#0b1310');g.addColorStop(1,'#0b1a15');x.fillStyle=g;x.fill();
    // 視野光闌：邊緣清楚，但帶一點點柔邊與色差
    x.lineWidth=5;x.strokeStyle='rgba(11,19,16,.55)';x.beginPath();x.arc(320,320,R-2,0,Math.PI*2);x.stroke();
    x.lineWidth=1.6;x.strokeStyle='rgba(206,132,62,.30)';x.beginPath();x.arc(320,320,R-5,0,Math.PI*2);x.stroke();x.strokeStyle='rgba(84,140,190,.28)';x.beginPath();x.arc(320,320,R-6.8,0,Math.PI*2);x.stroke();
    x.lineWidth=2;x.strokeStyle='rgba(150,176,166,.20)';x.beginPath();x.arc(320,320,R+9,0,Math.PI*2);x.stroke();
    return fieldMask=c;
  }
  let labKey='';
  function draw(id){
    const s=states[id],cv=$(id+'Canvas');if(cv.width!==SIZE)cv.width=cv.height=SIZE;
    if(id===currentTab||!drawn[id])paintField(id,s,cv);drawn[id]=true;
    const focus=Math.abs(s.coarse+s.fine)<.35,sig=[lang,s.objective,focus].join();
    if(readoutSig[id]!==sig){
      readoutSig[id]=sig;const host=$(id+'Readout');host.replaceChildren();
      [tr('總倍率：','Total: ')+s.objective*10+'×',tr('相對視野直徑：','Relative field diameter: ')+Math.round(4/s.objective*100)+'%',focus?tr('已對焦','In focus'):tr('調整至清楚','Adjust focus')].forEach((text,i)=>{const el=document.createElement('span');el.textContent=text;if(i===2)el.className=focus?'is-focus':'is-blur';host.append(el);});
    }
    if(id==='scopeLab')return;
    drawStage(id);
    if(id==='scopeTracking'){
      const o=organism(s),p=imagePoint(s,o.x,o.y),distance=Math.hypot(p.x-320,p.y-320),k=scale(s);
      const message=s.paused?tr('游動已暫停；可以先練習把影像移到中央。','Swimming is paused; practice centering the image.'):distance>274+8*k?tr('離開視野了！先換低倍找回，再把影像移到中央。','Out of view! Switch to low power to find it, then center the image.'):distance<36?tr('已靠近中央！可以試換高倍，觀察追蹤是否變難。','Near the center! Try high power and compare tracking difficulty.'):tr('小生物正在游動；移動玻片，讓倒像保持在中央附近。','The organism is swimming; move the slide to keep its inverted image near the center.');
      if($('trackingStatus').textContent!==message)$('trackingStatus').textContent=message;
    }
  }
  function paintField(id,s,cv){
    const ctx=cv.getContext('2d'),k=scale(s),R=274;ctx.setTransform(RES,0,0,RES,0,0);ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.imageSmoothingQuality='high';
    const illumination=s.lamp/100*Math.sqrt(4/s.objective),shade=Math.round(55+190*illumination);
    ctx.fillStyle='#0b1a15';ctx.fillRect(0,0,640,640);
    ctx.save();ctx.beginPath();ctx.arc(320,320,R,0,Math.PI*2);ctx.clip();
    // 先用滿光畫背景與標本，最後整個視野一起乘上亮度：標本和背景同步變暗，像真的調光
    const g=ctx.createRadialGradient(306,300,40,320,320,R);g.addColorStop(0,'#fffcee');g.addColorStop(1,'#ebe7d4');ctx.fillStyle=g;ctx.fillRect(0,0,640,640);
    const blurPx=Math.min(12,Math.abs(s.coarse+s.fine)*1.25*Math.sqrt(s.objective/4));
    if(id==='scopeLab'){
      const name=specimen+'_'+s.objective+'.jpg',im=image(name);
      if(im.ok){
        const out=layerOf('lab',SIZE),key=name+blurPx.toFixed(2);if(labKey!==key){labKey=key;blurInto(im,out,blurPx*RES,'lab');}
        // 底圖是「標本座標」；複式顯微鏡的像轉半圈。底圖白點為 0.9，疊亮度時補回。
        ctx.globalCompositeOperation='multiply';ctx.translate(320,320);ctx.rotate(Math.PI);ctx.drawImage(out,-320,-320,640,640);
        ctx.rotate(-Math.PI);ctx.translate(-320,-320);ctx.globalCompositeOperation='source-over';
      }
    }else{
      const direct=blurPx<.08,layer=direct?null:layerOf(id+'Layer',SIZE),c=direct?ctx:layer.getContext('2d');
      if(!direct){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,SIZE,SIZE);c.setTransform(RES,0,0,RES,0,0);c.imageSmoothingQuality='high';}
      if(id==='scopeInversion'){
        specks(c,s,23,.55,.24,3);if(s.objective>4)specks(c,s,5.5,.13,.26,13);if(s.objective===40)specks(c,s,1.7,.035,.3,23);
        const im=image('glyph_'+glyph+'.webp'),p=imagePoint(s,-24,12);
        if(im.ok){c.save();c.translate(p.x,p.y);c.rotate(Math.PI);const d=glyph==='digital',w=(d?44:28)*k,h=(d?22:28)*k;c.globalAlpha=.94;c.drawImage(im,-w/2,-h/2,w,h);c.restore();}
      }else{
        specks(c,s,19,.42,.30,5,.05);if(s.objective>4)specks(c,s,4.6,.11,.34,15,.05);if(s.objective===40)specks(c,s,1.6,.035,.4,25,.04);
        filaments(c,s);
        const o=organism(s),p=imagePoint(s,o.x,o.y);
        if(Math.hypot(p.x-320,p.y-320)<R+10*k){c.save();c.translate(p.x,p.y);c.rotate(o.angle+Math.PI);swimBody(c,8*k,s.time,true);c.restore();}
      }
      if(!direct){const out=layerOf(id+'Out',SIZE);blurInto(layer,out,blurPx*RES,id);ctx.drawImage(out,0,0,640,640);}
    }
    const b=Math.min(255,Math.round(shade*(id==='scopeLab'?1.18:1.06)));
    if(b<255){ctx.globalCompositeOperation='multiply';ctx.fillStyle=`rgb(${b},${b},${Math.round(b*.97)})`;ctx.fillRect(0,0,640,640);ctx.globalCompositeOperation='source-over';}
    ctx.restore();ctx.drawImage(mask(),0,0,640,640);
    // Reticle is a fixed eyepiece reference; it is not part of the specimen.
    for(const [col,w] of [['rgba(246,246,232,.55)',3.4],['rgba(34,36,28,.85)',1.5]]){ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(300,320);ctx.lineTo(314,320);ctx.moveTo(326,320);ctx.lineTo(340,320);ctx.moveTo(320,300);ctx.lineTo(320,314);ctx.moveTo(320,326);ctx.lineTo(320,340);ctx.stroke();}
    if(s.arrow&&performance.now()<s.arrow.until)arrow(ctx,320,496,-s.arrow.x,-s.arrow.y,74,'#55e9ff',9);
  }
  const drawn={},readoutSig={};
  function stopTracking(){if(trackingRaf)cancelAnimationFrame(trackingRaf);trackingRaf=0;lastTime=0;}
  function startTracking(){
    if(trackingRaf||currentTab!=='scopeTracking'||states.scopeTracking.paused||document.hidden)return;
    function frame(now){
      trackingRaf=0;if(currentTab!=='scopeTracking'||states.scopeTracking.paused||document.hidden)return;
      if(lastTime)states.scopeTracking.time+=Math.min(.05,(now-lastTime)/1000);lastTime=now;draw('scopeTracking');trackingRaf=requestAnimationFrame(frame);
    }
    trackingRaf=requestAnimationFrame(frame);
  }
  document.querySelectorAll('.tab-btn').forEach(btn=>btn.addEventListener('click',()=>{
    stopTracking();currentTab=btn.dataset.tab;
    document.querySelectorAll('.tab-btn').forEach(b=>{b.classList.toggle('active',b===btn);b.setAttribute('aria-selected',String(b===btn));});
    document.querySelectorAll('.lesson').forEach(p=>p.hidden=p.id!==currentTab);
    if(states[currentTab]){draw(currentTab);if(currentTab==='scopeLab')preload(specimen);}startTracking();
  }));
  document.addEventListener('visibilitychange',()=>{stopTracking();startTracking();});
  window.addEventListener('pagehide',stopTracking);
  window.addEventListener('pageshow',startTracking);
  const parts=[
    ['目鏡','Eyepiece','眼睛靠近觀察的鏡片。本模型目鏡為 10 倍。','The lens you look through. This model uses a 10× eyepiece.'],
    ['物鏡','Objective','靠近標本的鏡片；轉動旋轉盤選擇低倍或高倍。總倍率＝目鏡倍率 × 物鏡倍率。','The lens near the specimen; use the nosepiece to select low or high power. Total magnification = eyepiece × objective.'],
    ['載物臺','Stage','放置並固定玻片。移動玻片時，目鏡中的影像向相反方向移動。','Holds the slide. Moving it makes the eyepiece image move in the opposite direction.'],
    ['調節輪','Focus knobs','粗調改變較大，細調作微調；高倍只能使用細調節輪。','Coarse focus makes larger changes; fine focus makes smaller adjustments. Use fine focus only at high power.'],
    ['光源與光圈','Light and diaphragm','調整進入標本的光線。高倍變暗時可增加照明；不是把標本染得更亮。','Control light passing through the specimen. Increase illumination if the high-power field is dark; this does not dye the specimen.']
  ];
  let selectedPart=0;
  function paintPart(){const p=parts[selectedPart];$('partStatus').textContent=tr(p[2],p[3]);$('partButtons').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',i===selectedPart);b.setAttribute('aria-pressed',String(i===selectedPart));});}
  parts.forEach((p,i)=>$('partButtons').append(button(p[0],p[1],()=>{selectedPart=i;paintPart();},'choice')));
  const specimens=[
    ['plant','植物細胞','Plant cells','先觀察規則排列的細胞，再提高倍率。示意圖中的細胞壁與內部構造，下一小單元會仔細介紹。','Observe regularly arranged cells, then increase magnification. Cell walls and internal structures are explored in the next unit.'],
    ['algae','球形綠藻群體','Spherical algal colonies','先找一個完整群體，再放大表面的小細胞。大球不是一個細胞；小球示意子群體。','Find a whole colony, then enlarge its surface cells. The large sphere is not one cell; the smaller spheres depict daughter colonies.'],
    ['diatoms','矽藻','Diatoms','低倍比較圓盤與舟形，高倍看外殼紋路。圖案只呈現典型特徵，不能用來鑑定物種。','Compare discs and boat-shaped forms at low power; inspect shell patterns at high power. Typical features are shown, not enough to identify a species.']
  ];
  function paintSpecimen(){const p=specimens.find(p=>p[0]===specimen);$('specimenNote').textContent=tr(p[3],p[4]);$('specimenButtons').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',specimens[i][0]===specimen);b.setAttribute('aria-pressed',String(specimens[i][0]===specimen));});}
  specimens.forEach(p=>$('specimenButtons').append(button(p[1],p[2],()=>{specimen=p[0];paintSpecimen();draw('scopeLab');preload(p[0]);},'choice')));
  const glyphs=[['F','字母 F','Letter F'],['b','字母 b','Letter b'],['digital','電子數字 2:50','Digital digits 2:50']];
  function paintGlyph(){
    $('glyphButtons').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',glyphs[i][0]===glyph);b.setAttribute('aria-pressed',String(glyphs[i][0]===glyph));});
    stageCache.scopeInversion=null;
  }
  glyphs.forEach(p=>$('glyphButtons').append(button(p[1],p[2],()=>{glyph=p[0];paintGlyph();draw('scopeInversion');},'choice')));
  const tools=[
    ['觀察蕨類葉背上的孢子囊堆外形。','Observe the surface shape of fern sori on a leaf.',0,'標本不透明，想看表面與立體形態，選解剖顯微鏡。','Choose a dissecting microscope for the opaque surface and its depth.'],
    ['觀察薄玻片中一滴池水裡的綠藻。','Observe green algae in a drop of pond water on a thin slide.',1,'標本薄且能透光，想看細胞與微小生物，選複式顯微鏡。','Choose a compound microscope for thin, light-transmitting specimens and microscopic organisms.'],
    ['研究光學顯微鏡難以分辨的細微構造。','Study fine structures beyond the resolving ability of a light microscope.',2,'需要更高解析度與特殊標本處理，使用電子顯微鏡。','Use an electron microscope when finer resolution and special specimen preparation are needed.']
  ];
  function paintTool(){const q=tools[toolIndex];$('toolQuestion').textContent=(toolIndex+1)+' / 3　'+tr(q[0],q[1]);$('toolFeedback').textContent=toolAnswer===null?tr('先選擇一種工具，再讀理由。','Select a tool, then read the reason.'):tr(toolAnswer===q[2]?'選對了！':'再比較一次：',toolAnswer===q[2]?'Good choice! ':'Compare again: ')+tr(q[3],q[4]);$('toolChoices').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('active',i===toolAnswer);b.setAttribute('aria-pressed',String(i===toolAnswer));});}
  [['解剖顯微鏡','Dissecting microscope'],['複式顯微鏡','Compound microscope'],['電子顯微鏡','Electron microscope']].forEach((p,i)=>$('toolChoices').append(button(p[0],p[1],()=>{toolAnswer=i;paintTool();},'choice')));
  $('toolNext').append(button('換一個觀察目標','Next observation target',()=>{toolIndex=(toolIndex+1)%tools.length;toolAnswer=null;paintTool();}));
  function setLang(next){
    lang=next;document.documentElement.lang=next==='zh'?'zh-Hant':'en';document.title=tr('顯微鏡與微小世界｜Physical-Boys','Microscopy and the Microscopic World | Physical-Boys');
    document.querySelectorAll('[data-zh][data-en]').forEach(el=>el.textContent=el.dataset[next]);
    $('langZh').classList.toggle('active',next==='zh');$('langEn').classList.toggle('active',next==='en');$('langZh').setAttribute('aria-pressed',String(next==='zh'));$('langEn').setAttribute('aria-pressed',String(next==='en'));
    $('introScreen').setAttribute('aria-label',tr('進入顯微鏡與微小世界','Enter Microscopy and the Microscopic World'));
    for(const [id,zh,en] of [
      ['scopeLabCanvas','倍率、亮度與調焦互動視野','Interactive field: magnification, light, and focus'],
      ['scopeInversionCanvas','玻片與影像的相反移動','Opposite movement of the slide and its image'],
      ['scopeTrackingCanvas','移動小生物的追蹤視野','Field for tracking a swimming organism'],
      ['scopeInversionStage','拖曳或按方向鍵移動玻片','Drag or use arrow keys to move the slide'],
      ['scopeTrackingStage','移動玻片追蹤小生物','Move the slide to track the organism']
    ])$(id).setAttribute('aria-label',tr(zh,en));
    document.querySelectorAll('[data-alt-zh][data-alt-en]').forEach(el=>el.alt=el.dataset[next==='zh'?'altZh':'altEn']);
    document.querySelectorAll('[data-aria-zh]').forEach(el=>el.setAttribute('aria-label',next==='zh'?el.dataset.ariaZh:el.dataset.ariaEn));
    paintPart();paintSpecimen();paintGlyph();paintTool();syncPause();keys.forEach(draw);
  }
  keys.forEach(makeControls);makeStage('scopeInversion');makeStage('scopeTracking');keys.forEach(syncLock);buildStageCanvas();
  $('langZh').addEventListener('click',()=>setLang('zh'));$('langEn').addEventListener('click',()=>setLang('en'));
  $('introScreen').addEventListener('click',()=>{$('introScreen').hidden=true;document.body.style.overflow='';$('langZh').focus();});
  document.body.style.overflow='hidden';setLang('zh');
})();
