/* 顯微鏡操作五步驟動畫「先低倍找，再高倍看」（2027-01-01）
   側面看複式顯微鏡：觀察者在左、鏡臂在右。三支物鏡裝在傾斜的旋轉盤上（真的 3D 圓錐轉動再投影）；
   對焦＝載物臺沿鏡臂上下移動；三支物鏡「齊焦」，換鏡時載物臺高度不變，高倍物鏡較長、離玻片很近。
   側視圖的左右＝載物臺的前後；玻片往後（畫面右）推，目鏡裡的倒像往下移。
   draw 是 (步驟, 秒) 的純函式；只有一條 rAF，看不到就停。*/
(function(){
  'use strict';
  const $=id=>document.getElementById(id),host=$('scopeStepsAnim');if(!host)return;
  const en=()=>document.documentElement.lang==='en',tr=(a,b)=>en()?b:a;
  const DUR=[6,7,10,9,7.5],START=DUR.map((_,i)=>DUR.slice(0,i).reduce((a,b)=>a+b,0)),TOTAL=DUR.reduce((a,b)=>a+b,0);
  const NAMES=[['搬運放穩','Carry & set'],['低倍、放片','Low power'],['粗調→細調','Focus'],['置中→高倍','Center, 40×'],['高倍細調','Fine focus']];
  const TAU=Math.PI*2,rad=Math.PI/180,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
  const ease=(u,a,b)=>{const t=clamp((u-a)/(b-a),0,1);return t*t*(3-2*t);};
  /* ---------- 介面 ---------- */
  const cv=document.createElement('canvas');cv.id='scopeStepsCanvas';cv.setAttribute('role','img');
  const row=document.createElement('div');row.className='steps-anim-row';host.className='steps-anim';host.append(cv,row);
  const btns=NAMES.map((n,i)=>{const b=document.createElement('button');b.type='button';b.className='step-btn';b.addEventListener('click',()=>play(i));row.append(b);return b;});
  const items=[...host.parentElement.querySelectorAll('.scope-procedure li')];
  const ctx=cv.getContext('2d');let step=0,t=0,playing=false,raf=0,last=0,visible=false,paused=false,started=false,tall=false,Q=1,W=1000,H=600;
  /* ---------- 圖 ---------- */
  const V='?v=20270101-a',BASE='assets/biology/microscope_0101/',imgs={};
  const load=(k,src)=>{const im=new Image();im.onload=()=>{im.ok=true;if(k in FIELDS)build(k);paint();};im.src=src;imgs[k]=im;};
  const FIELDS={lo:1200/330,mid:10/4*2.7*1.6,hi:40/4*2.7*1.6},LV=[0,2.2,5,10],levels={}; // px／單位；各級模糊（以 640 圖計）
  function build(k){levels[k]=LV.map(px=>{const c=document.createElement('canvas');c.width=c.height=k==='lo'?900:640;window.ScopeOptics.blurInto(imgs[k],c,px*(c.width/640),'steps');return c;});}
  load('lo',BASE+'anim_wide.jpg'+V);load('mid',BASE+'diatoms_10.jpg'+V);load('hi',BASE+'diatoms_40.jpg'+V);
  load('grip','assets/hands/hands_1128_v1/grip_side.png');load('hold','assets/hands/hands_1128_v1/hold_flat_side.png');
  /* ---------- 狀態（純函式） ---------- */
  function state(i,u){
    const s={dx:0,dy:0,hands:0,handBase:0,az:240,d:70,slide:1,sx:0,lamp:.8,coarse:0,fine:0,blur:10,panel:1,view:'eye',tag:null,off:0,eye:0,labels:{}};
    // 進到各步時的狀態一律由前一步的結尾算出，跳步不會不連貫
    if(i===0){const p=ease(u,.7,3.2),down=ease(u,3.5,4.0);s.slide=0;s.lamp=0;s.panel=0;s.dx=mix(210,0,p);s.dy=mix(-52,-16,p)+16*down;s.dy-=Math.sin(p*Math.PI)*10;
      s.hands=1-ease(u,4.5,5.5);s.handBase=1-ease(u,3.1,3.7);s.labels.carry=ease(u,.1,.5)*(1-ease(u,4.3,4.7));return s;}
    if(i===1){s.az=mix(240,360,ease(u,.5,2.2));s.slide=ease(u,2.7,4.3);s.lamp=.8*ease(u,4.7,5.6);s.panel=ease(u,4.4,5.2);s.blur=12;s.labels.low=ease(u,1.9,2.4);s.labels.lamp=ease(u,4.8,5.2);s.spin=u>.5&&u<2.2;s.off=46;return s;}
    s.az=360;s.off=46;
    if(i===2){const up=ease(u,.7,3.2),dn=ease(u,4.4,6.8),f=ease(u,7.6,9.2);s.d=mix(mix(70,-46,up),5,dn)-5*f;s.coarse=(70-mix(mix(70,-46,up),5,dn))/26;s.fine=f*3.2;
      s.eye=ease(u,.2,.6)*(1-ease(u,3.5,3.9));s.view=u<3.8?'side':'eye';s.flip=1-Math.abs(ease(u,3.5,4.1)*2-1);if(u<.7)s.flip=0;
      s.blur=Math.min(12,Math.abs(s.d)*.42+(1-f)*.6*dn);s.labels.coarse=Math.max(ease(u,.5,.8)*(1-ease(u,3.2,3.5)),ease(u,4.2,4.5)*(1-ease(u,6.9,7.2)));s.labels.fine=ease(u,7.2,7.6);return s;}
    s.d=0;s.coarse=65/26;s.fine=3.2;s.blur=0;
    if(i===3){const c=ease(u,.7,3);s.off=46*(1-c);s.sx=11*c;const a=ease(u,3.8,4.9),b=ease(u,6.1,7.2);s.az=360+120*a+120*b;s.spin=(u>3.8&&u<4.9)||(u>6.1&&u<7.2);
      s.dark=Math.max(Math.sin(Math.PI*a),Math.sin(Math.PI*b));s.obj=b>=.5?40:a>=.5?10:4;s.blur=s.obj===40?4.4:s.obj===10?.6:0;s.labels.center=ease(u,.3,.7)*(1-ease(u,3.3,3.6));s.labels.high=ease(u,7,7.4);return s;}
    s.sx=11;s.off=0;s.az=600;s.obj=40;const f=ease(u,.9,3.4);s.fine=3.2+f*2.6;s.d=0;s.blur=4.4*(1-f);s.lamp=mix(.8,1,ease(u,4.4,5.8));s.boost=ease(u,4.4,5.8);
    s.labels.fine=ease(u,.3,.7)*(1-ease(u,4.0,4.3));s.labels.no=ease(u,.3,.7);s.labels.lamp=ease(u,4.2,4.6);return s;
  }
  /* ---------- 畫法 ---------- */
  const grads=new Map();
  function lin(key,x0,y0,x1,y1,stops){let g=grads.get(key);if(!g){g=ctx.createLinearGradient(x0,y0,x1,y1);stops.forEach(([o,c])=>g.addColorStop(o,c));grads.set(key,g);}return g;}
  const rr=(x,y,w,h,r)=>{ctx.beginPath();ctx.roundRect(x,y,w,h,r);};
  const SHELL=[[0,'#cfd8d5'],[.25,'#f4f6f2'],[.7,'#d3dbd7'],[1,'#94a19d']],DARK=[[0,'#23292b'],[.28,'#66717380'.slice(0,7)],[.6,'#2b3335'],[1,'#161c1e']],METAL=[[0,'#7d898b'],[.3,'#eef3f2'],[.62,'#a3afb0'],[1,'#5b676a']];
  const edge=(w=1.4,c='rgba(28,38,38,.8)')=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();};
  function knob(x,y,r,ang,hot,fine){
    if(hot>0){ctx.beginPath();ctx.arc(x,y,r+9,0,TAU);ctx.strokeStyle=`rgba(253,224,71,${hot})`;ctx.lineWidth=5;ctx.stroke();}
    ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fillStyle=lin('k'+r,x-r,y-r,x+r,y+r,fine?METAL:[[0,'#5c686a'],[.4,'#30393b'],[1,'#171d1f']]);ctx.fill();edge();
    ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.beginPath();const n=fine?18:30;for(let i=0;i<n;i++){const a=i*TAU/n;ctx.moveTo(Math.cos(a)*r*.86,Math.sin(a)*r*.86);ctx.lineTo(Math.cos(a)*r*.99,Math.sin(a)*r*.99);}ctx.strokeStyle=fine?'rgba(40,50,52,.75)':'rgba(214,226,224,.5)';ctx.lineWidth=1.5;ctx.stroke();
    ctx.beginPath();ctx.arc(0,-r*.68,fine?2.6:3.6,0,TAU);ctx.fillStyle='#fde047';ctx.fill();ctx.restore();
  }
  // 三支物鏡：O＝各物鏡軸線交點，a＝旋轉盤的軸，方向在圓錐面上
  const AL=28*rad,OXY=[220,85],SEAT=78,OBJ=[{m:4,len:62,r:17,c:'#e2574c'},{m:10,len:88,r:16,c:'#f2c83a'},{m:40,len:122,r:15,c:'#3f9be8'}];
  function dirOf(az){const s=Math.sin(AL),c=Math.cos(AL),q=Math.cos(az*rad),z=s*Math.sin(az*rad);return[c*s-s*q*c+z*.26,c*c+s*q*s,z];}
  function objective(o,az){
    const [dx,dy,z]=dirOf(az),L=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)-Math.PI/2,k=L; // 前後傾斜時長度縮短
    ctx.save();ctx.translate(OXY[0]+dx*SEAT,OXY[1]+dy*SEAT);ctx.rotate(ang);const r=o.r,l=o.len*k;
    ctx.beginPath();ctx.moveTo(-r-3,-6);ctx.lineTo(r+3,-6);ctx.lineTo(r+3,7);ctx.lineTo(r,9);ctx.lineTo(r,l*.66);ctx.lineTo(r*.62,l*.88);ctx.lineTo(r*.44,l);ctx.lineTo(-r*.44,l);ctx.lineTo(-r*.62,l*.88);ctx.lineTo(-r,l*.66);ctx.lineTo(-r,9);ctx.lineTo(-r-3,7);ctx.closePath();
    ctx.fillStyle=lin('o'+r,-r-2,0,r+2,0,[[0,'#8f9b9c'],[.26,'#f3f7f5'],[.55,'#b9c4c4'],[1,'#4e5a5d']]);ctx.fill();edge(1.2);
    ctx.fillStyle='rgba(38,48,50,.55)';ctx.fillRect(-r,l*.13,r*2,2);ctx.fillStyle=o.c;ctx.fillRect(-r,l*.48,r*2,7);ctx.fillStyle='rgba(255,255,255,.35)';ctx.fillRect(-r*.55,l*.48,r*.35,7);
    ctx.fillStyle='#243033';ctx.font="700 12px 'JetBrains Mono',monospace";ctx.textAlign='center';ctx.textBaseline='middle';if(z>-.12)ctx.fillText(o.m+'×',0,l*.32);
    ctx.fillStyle='#8fd0dc';ctx.fillRect(-r*.4,l-1.5,r*.8,2.5);ctx.restore();
  }
  function scope(s,close){
    const top=290+s.d; // 載物臺上方玻片面
    ctx.lineJoin='round';ctx.lineCap='round';
    // 桌面影子由外層畫。鏡座
    if(!close){
      ctx.beginPath();ctx.moveTo(74,520);ctx.lineTo(74,500);ctx.quadraticCurveTo(76,484,100,480);ctx.lineTo(330,470);ctx.lineTo(456,470);ctx.quadraticCurveTo(470,472,470,488);ctx.lineTo(470,520);ctx.closePath();ctx.fillStyle=lin('base',0,468,0,520,[[0,'#eef2ee'],[.35,'#cbd4d0'],[1,'#87938f']]);ctx.fill();edge();
      ctx.beginPath();ctx.moveTo(74,506);ctx.lineTo(470,506);ctx.lineTo(470,520);ctx.lineTo(74,520);ctx.closePath();ctx.fillStyle='#3c4648';ctx.fill();
      rr(92,518,36,7,3);ctx.fillStyle='#20282a';ctx.fill();rr(416,518,36,7,3);ctx.fill();
      // 鏡臂（含齒軌座）
      ctx.beginPath();ctx.moveTo(386,474);ctx.lineTo(386,214);ctx.bezierCurveTo(386,150,352,128,290,128);ctx.lineTo(290,72);ctx.bezierCurveTo(392,66,446,112,448,212);ctx.lineTo(452,474);ctx.closePath();ctx.fillStyle=lin('arm',384,0,452,0,SHELL);ctx.fill();edge();
      ctx.beginPath();ctx.moveTo(438,466);ctx.lineTo(436,214);ctx.bezierCurveTo(432,130,388,86,300,82);ctx.strokeStyle='rgba(120,134,130,.55)';ctx.lineWidth=5;ctx.stroke();
      rr(374,262,16,186,4);ctx.fillStyle=lin('rail',374,0,390,0,METAL);ctx.fill();edge(1);
    }
    // 照明燈座
    if(!close){rr(184,446,72,30,7);ctx.fillStyle=lin('lamp',184,0,256,0,DARK);ctx.fill();edge();ctx.beginPath();ctx.ellipse(220,447,28,6,0,0,TAU);ctx.fillStyle=s.lamp>0?`rgb(${mix(110,255,s.lamp)|0},${mix(112,247,s.lamp)|0},${mix(96,206,s.lamp)|0})`:'#5d6a6a';ctx.fill();edge(1);
      if(s.lamp>0){ctx.beginPath();ctx.moveTo(196,446);ctx.lineTo(244,446);ctx.lineTo(236,top+82);ctx.lineTo(204,top+82);ctx.closePath();ctx.fillStyle=`rgba(255,240,170,${.34*s.lamp})`;ctx.fill();}}
    if(s.lamp>0){ctx.beginPath();ctx.moveTo(208,top+14);ctx.lineTo(232,top+14);ctx.lineTo(222,top);ctx.lineTo(218,top);ctx.closePath();ctx.fillStyle=`rgba(255,240,170,${.8*s.lamp})`;ctx.fill();}
    // 載物臺、聚光器、支架：一起上下
    ctx.save();ctx.translate(0,top);
    if(!close){ctx.beginPath();ctx.moveTo(300,22);ctx.lineTo(378,22);ctx.lineTo(378,8);ctx.lineTo(396,8);ctx.lineTo(396,82);ctx.lineTo(374,82);ctx.lineTo(300,36);ctx.closePath();ctx.fillStyle=lin('brk',0,8,0,82,DARK);ctx.fill();edge();}
    rr(192,21,56,34,4);ctx.fillStyle=lin('cond',192,0,248,0,DARK);ctx.fill();edge(1.2);rr(186,55,68,12,3);ctx.fillStyle=lin('cond2',186,0,254,0,METAL);ctx.fill();edge(1);rr(198,67,44,14,3);ctx.fillStyle=lin('cond3',198,0,242,0,DARK);ctx.fill();edge(1);
    ctx.beginPath();ctx.moveTo(186,61);ctx.lineTo(160,66);ctx.strokeStyle='#cbd5d4';ctx.lineWidth=5;ctx.stroke();ctx.beginPath();ctx.arc(158,66,5,0,TAU);ctx.fillStyle='#e8eeec';ctx.fill();edge(1);
    // 臺面（中央是通光孔）
    rr(112,6,262,15,3);ctx.fillStyle=lin('stage',0,6,0,21,[[0,'#6b7779'],[.25,'#2f383a'],[1,'#181f21']]);ctx.fill();edge(1.2);ctx.fillStyle=s.lamp>0?`rgba(255,240,180,${.75*s.lamp})`:'#5a6668';ctx.fillRect(206,6.5,28,14);
    // 玻片＋蓋玻片＋標本
    if(s.slide>0){const x=mix(-250,0,s.slide)+s.sx,y=-(1-s.slide)*34*Math.min(1,(1-s.slide)*4);ctx.save();ctx.translate(x,y);ctx.globalAlpha=Math.min(1,s.slide*6);
      rr(138,1,164,5,1);ctx.fillStyle='rgba(178,232,226,.92)';ctx.fill();edge(1,'rgba(60,120,116,.9)');ctx.fillStyle='rgba(240,246,242,.9)';ctx.fillRect(278,1.4,23,4.2);rr(192,-1.6,56,2.6,.6);ctx.fillStyle='rgba(226,250,248,.95)';ctx.fill();edge(.7,'rgba(60,120,116,.8)');
      ctx.fillStyle='#b87b24';ctx.beginPath();ctx.ellipse(209,-.2,4.6,1.5,0,0,TAU);ctx.fill();ctx.restore();}
    // 壓片夾
    ctx.beginPath();ctx.moveTo(352,5);ctx.lineTo(344,-5);ctx.lineTo(292,-1);ctx.strokeStyle='#3e4a4c';ctx.lineWidth=5;ctx.stroke();ctx.strokeStyle='#d8e1df';ctx.lineWidth=2.6;ctx.stroke();
    ctx.restore();
    // 物鏡：後面的先畫，再畫旋轉盤，再畫前面的
    const list=OBJ.map((o,i)=>({o,az:i*120-s.az})).sort((p,q)=>dirOf(p.az)[2]-dirOf(q.az)[2]);
    list.filter(q=>dirOf(q.az)[2]<-.05).forEach(q=>objective(q.o,q.az));
    ctx.save();ctx.translate(OXY[0]+Math.sin(AL)*76,OXY[1]+Math.cos(AL)*76);ctx.rotate(-AL);
    ctx.beginPath();ctx.moveTo(-56,2);ctx.quadraticCurveTo(-54,-26,-24,-32);ctx.lineTo(24,-32);ctx.quadraticCurveTo(54,-26,56,2);ctx.quadraticCurveTo(0,16,-56,2);ctx.closePath();ctx.fillStyle=lin('tur',-56,0,56,0,METAL);ctx.fill();edge();
    ctx.save();ctx.clip();ctx.beginPath();for(let i=0;i<34;i++){const a=(i*TAU/34-s.az*rad);if(Math.sin(a)<-.05)continue;const x=-Math.cos(a)*56;ctx.moveTo(x,-13+4*Math.sin(a));ctx.lineTo(x,-1+7*Math.sin(a));}ctx.strokeStyle='rgba(44,56,58,.6)';ctx.lineWidth=1.6;ctx.stroke();ctx.restore();
    ctx.restore();
    list.filter(q=>dirOf(q.az)[2]>=-.05).forEach(q=>objective(q.o,q.az));
    if(close)return;
    if(s.spin){ctx.save();ctx.translate(OXY[0]+Math.sin(AL)*76,OXY[1]+Math.cos(AL)*76);ctx.rotate(-AL);ctx.beginPath();ctx.ellipse(0,2,82,20,0,.3,Math.PI-.3);ctx.strokeStyle='#fde047';ctx.lineWidth=4.5;ctx.stroke();ctx.beginPath();const x=-82*Math.cos(.3),y=2+20*Math.sin(.3);ctx.moveTo(x-8,y-13);ctx.lineTo(x+13,y);ctx.lineTo(x-6,y+9);ctx.closePath();ctx.fillStyle='#fde047';ctx.fill();ctx.restore();} // 前側由右往左轉
    // 鏡頭座與傾斜鏡筒（蓋在旋轉盤上緣）
    ctx.save();ctx.translate(206,92);ctx.rotate(-45*rad);rr(-24,-112,48,120,5);ctx.fillStyle=lin('tube',-24,0,24,0,DARK);ctx.fill();edge();rr(-29,-134,58,28,6);ctx.fillStyle=lin('eyep',-29,0,29,0,DARK);ctx.fill();edge();ctx.beginPath();ctx.ellipse(0,-134,22,5.5,0,0,TAU);ctx.fillStyle='#77b9c6';ctx.fill();edge(1.4,'#0f1719');rr(-25,-92,50,5,1);ctx.fillStyle='#c9d3d1';ctx.fill();
    ctx.fillStyle='#e6ecea';ctx.font="700 13px 'JetBrains Mono',monospace";ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('10×',0,-114);ctx.restore();
    ctx.beginPath();ctx.moveTo(172,76);ctx.lineTo(214,56);ctx.quadraticCurveTo(252,66,304,70);ctx.lineTo(304,130);ctx.lineTo(288,142);ctx.lineTo(196,112);ctx.closePath();ctx.fillStyle=lin('head',180,60,300,140,[[0,'#f6f8f4'],[.5,'#dbe2de'],[1,'#a7b3af']]);ctx.fill();edge();
    // 同軸粗細調節輪
    knob(418,392,36,-s.coarse,s.labels.coarse||0,false);knob(418,392,19,-s.fine*1.6,s.labels.fine||0,true);
    if(s.labels.no>0){ctx.save();ctx.globalAlpha=s.labels.no;ctx.beginPath();ctx.arc(418,392,29,-.95,1.75);ctx.strokeStyle='#ff8040';ctx.lineWidth=6;ctx.setLineDash([9,9]);ctx.stroke();ctx.restore();}
  }
  function hands(s){
    const K=.5,one=(im,ax,ay,x,y,a,wy,far)=>{if(a<=0||!im||!im.ok)return;const slide=(1-a)*520;ctx.save();ctx.translate(x+slide,y);
      // 袖子由手腕一路延伸到畫面右緣外，手不會憑空出現
      const wx=(ax-187)*K,t=(330-ay)*K,b=(470-ay)*K;ctx.beginPath();ctx.moveTo(wx-6,t-7);ctx.lineTo(1300,t-56+far);ctx.lineTo(1300,b+72+far);ctx.lineTo(wx-6,b+7);ctx.quadraticCurveTo(wx-13,(t+b)/2,wx-6,t-7);ctx.closePath();
      const g=lin('sl'+ax,0,t-30,0,b+50,[[0,'#f3f5f0'],[.5,'#d9e0db'],[1,'#9aa8a3']]);ctx.save();ctx.scale(-1,1);ctx.drawImage(im,-ax*K,-ay*K,800*K,800*K);ctx.restore();ctx.fillStyle=g;ctx.fill();edge(1.6);
      ctx.beginPath();ctx.moveTo(wx+18,t-8);ctx.quadraticCurveTo(wx+11,(t+b)/2,wx+18,b+9);ctx.strokeStyle='rgba(110,126,120,.7)';ctx.lineWidth=2;ctx.stroke();ctx.restore();};
    one(imgs.hold,411,339,352,517,s.handBase,0,30);one(imgs.grip,464,400,419,262,s.hands,0,-40);
  }
  const text=(str,x,y,size,color,align='center',a=1)=>{if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.font=`700 ${size}px 'Noto Sans TC',sans-serif`;ctx.textAlign=align;ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=size*.24;ctx.strokeStyle='#17332a';ctx.strokeText(str,x,y);ctx.fillStyle=color;ctx.fillText(str,x,y);ctx.restore();};
  function lead(x0,y0,x1,y1,a,c='#fde047'){if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.strokeStyle='#17332a';ctx.lineWidth=6;ctx.stroke();ctx.strokeStyle=c;ctx.lineWidth=2.6;ctx.stroke();ctx.beginPath();ctx.arc(x1,y1,4.5,0,TAU);ctx.fillStyle=c;ctx.fill();ctx.restore();}
  function eyeIcon(x,y,a){if(a<=0)return;ctx.save();ctx.globalAlpha=a;ctx.translate(x,y);ctx.beginPath();ctx.moveTo(-26,0);ctx.quadraticCurveTo(0,-24,26,0);ctx.quadraticCurveTo(0,24,-26,0);ctx.closePath();ctx.fillStyle='#f6f3ea';ctx.fill();ctx.strokeStyle='#4dd2ff';ctx.lineWidth=3;ctx.stroke();ctx.beginPath();ctx.arc(4,0,10,0,TAU);ctx.fillStyle='#6b4a2c';ctx.fill();ctx.beginPath();ctx.arc(5,0,4.6,0,TAU);ctx.fillStyle='#17201e';ctx.fill();ctx.restore();}
  function field(s,R){ // 目鏡視野：以圓心為原點
    const m=s.obj||4,k=R/(274/2.7)*(m/4),key=m===40?'hi':m===10?'mid':'lo',lv=levels[key];
    const bright=(m===40?mix(.44,.84,s.boost||0):m===10?.66:Math.min(1,.22+.88*s.lamp))*(1-(s.dark||0)*.94);
    ctx.save();ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.clip();ctx.fillStyle='#e8e6d6';ctx.fillRect(-R,-R,2*R,2*R);
    if(lv&&s.lamp>0){let i=0;while(i<LV.length-2&&s.blur>LV[i+1])i++;const f=clamp((s.blur-LV[i])/(LV[i+1]-LV[i]),0,1),size=imgs[key].width/FIELDS[key]*k;
      ctx.save();ctx.translate(0,-s.off*k*.98);ctx.rotate(Math.PI);ctx.drawImage(lv[i],-size/2,-size/2,size,size);if(f>.02){ctx.globalAlpha=f;ctx.drawImage(lv[i+1],-size/2,-size/2,size,size);}ctx.restore();}
    ctx.globalCompositeOperation='multiply';const b=bright*255|0;ctx.fillStyle=`rgb(${b},${b},${b*.95|0})`;ctx.fillRect(-R,-R,2*R,2*R);ctx.globalCompositeOperation='source-over';
    ctx.fillStyle=radial('vig'+R,R);ctx.fillRect(-R,-R,2*R,2*R);
    ctx.strokeStyle='rgba(40,42,34,.75)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-13,0);ctx.lineTo(13,0);ctx.moveTo(0,-13);ctx.lineTo(0,13);ctx.stroke();ctx.restore();
    ctx.beginPath();ctx.arc(0,0,R+4,0,TAU);ctx.strokeStyle='#0b1a15';ctx.lineWidth=12;ctx.stroke();ctx.beginPath();ctx.arc(0,0,R+11,0,TAU);ctx.strokeStyle='#6f8a80';ctx.lineWidth=3;ctx.stroke();
  }
  function radial(key,R){let g=grads.get(key);if(!g){g=ctx.createRadialGradient(0,0,R*.6,0,0,R);g.addColorStop(0,'rgba(20,24,16,0)');g.addColorStop(1,'rgba(20,24,16,.36)');grads.set(key,g);}return g;}
  function paint(){
    if(!cv.width)return;ctx.setTransform(Q,0,0,Q,0,0);const s=state(step,t),K=tall?.88:.89,F=(tall?32:24)/22/K,X0=tall?.3:1; // 直式畫布 660×990：字放大
    ctx.fillStyle='#17332a';ctx.fillRect(0,0,W,H);
    const ox=tall?66:18,oy=tall?88:574-524*K,floor=oy+524*K,L=s.labels;
    ctx.fillStyle='#24483c';ctx.fillRect(0,floor,W,tall?22:H-floor);ctx.fillStyle='rgba(246,243,234,.28)';ctx.fillRect(0,floor,W,2);
    const lift=clamp(-s.dy/52,0,1);ctx.save();ctx.translate(ox+(s.dx*X0+272)*K,floor+6);ctx.scale(K,.055*K);ctx.beginPath();ctx.arc(0,0,214-40*lift,0,TAU);ctx.fillStyle=`rgba(8,18,14,${.5-.34*lift})`;ctx.fill();ctx.restore();
    ctx.save();ctx.beginPath();ctx.rect(0,0,W,tall?floor+22:H);ctx.clip();ctx.translate(ox+s.dx*X0*K,oy+s.dy*K);ctx.scale(K,K);scope(s,false);if(step===0)hands(s);ctx.restore();
    ctx.save();ctx.translate(ox,oy);ctx.scale(K,K);
    const z=22*F;
    if(step===0){const x=474+s.dx;if(tall){text(tr('一手握鏡臂','One hand on the arm'),300,680,z,'#fde047','center',L.carry);text(tr('一手托鏡座','Other hand under the base'),300,740,z,'#fde047','center',L.carry);}
      else{text(tr('一手握鏡臂','One hand on the arm'),x+8,176+s.dy,z,'#fde047','left',L.carry);text(tr('一手托鏡座','Other hand under the base'),x+14,452+s.dy,z,'#fde047','left',L.carry);}}
    if(step===1){lead(118,222,200,214,L.low);text(tr('先用 4×','Start: 4×'),tall?50:72,tall?196:222,z,'#fde047','center',L.low);lead(110,436,190,452,L.lamp);text(tr('開燈','Light on'),tall?44:62,428,z,'#fde047','center',L.lamp);}
    if(step===2||step===4){const lx=tall?474:478;if(L.coarse>0){lead(lx+10,352,452,376,L.coarse);text(tr('粗調節輪','Coarse'),lx,tall?326:334,z,'#fde047','left',L.coarse);}
      if(L.fine>0){lead(lx+10,352,434,386,L.fine);text(tr('細調節輪','Fine'),lx,tall?326:334,z,'#fde047','left',L.fine);}
      if(L.no>0)text(tr('粗調不用','No coarse'),lx,tall?452:448,z,'#ff8040','left',L.no);if(step===4){lead(110,436,190,452,L.lamp);text(tr('調亮','Brighter'),tall?44:62,428,z,'#fde047','center',L.lamp);}}
    if(s.eye>0){const y=254+s.d*.4;eyeIcon(tall?10:40,y,s.eye);ctx.save();ctx.globalAlpha=s.eye;ctx.setLineDash([9,8]);ctx.beginPath();ctx.moveTo(tall?40:72,y);ctx.lineTo(196,y+4);ctx.strokeStyle='#4dd2ff';ctx.lineWidth=3;ctx.stroke();ctx.restore();text(tr('從側面看','From the side'),tall?-52:-6,y+44,z,'#4dd2ff','left',s.eye);}
    if(L.center>0){ctx.save();ctx.globalAlpha=L.center;ctx.translate(0,290);ctx.beginPath();ctx.moveTo(96,-24);ctx.lineTo(150,-24);ctx.strokeStyle='#fde047';ctx.lineWidth=6;ctx.stroke();ctx.beginPath();ctx.moveTo(166,-24);ctx.lineTo(146,-35);ctx.lineTo(146,-13);ctx.closePath();ctx.fillStyle='#fde047';ctx.fill();ctx.restore();text(tr('移動玻片','Move slide'),tall?64:84,238,z,'#fde047','center',L.center);}
    if(L.high>0){lead(118,250,204,262,L.high);text(tr('離玻片很近','Very close'),tall?50:62,tall?220:228,z,'#fde047','center',L.high);}
    ctx.restore();
    // 右側（直式在下方）圓窗
    if(s.panel>0){const R=tall?148:190,cx=tall?R+34:776,cy=tall?H-R-34:288;ctx.save();ctx.globalAlpha=s.panel;ctx.translate(cx,cy);
      const fl=s.flip?1-.96*s.flip:1;
      if(s.view==='side'){ctx.save();ctx.beginPath();ctx.arc(0,0,R,0,TAU);ctx.fillStyle='#20443a';ctx.fill();ctx.clip();ctx.scale(2.1,2.1);ctx.translate(-224,-262);scope(s,true);ctx.restore();ctx.beginPath();ctx.arc(0,0,R+5,0,TAU);ctx.strokeStyle='#4dd2ff';ctx.lineWidth=5;ctx.stroke();
        const gap=clamp(1-(s.d+46)/70,0,1);if(!tall)text(tr('別撞到玻片！','Do not hit the slide!'),0,R-44,26,'#ff8040','center',gap);else text(tr('別撞到玻片！','Avoid the slide!'),R+30,0,32,'#ff8040','left',gap);}
      else field(s,R);
      ctx.globalAlpha=s.panel*(s.view==='side'?1:1);
      if(fl<1&&s.view){ctx.globalAlpha=s.flip*.98;ctx.beginPath();ctx.arc(0,0,R+8,0,TAU);ctx.fillStyle='#17332a';ctx.fill();}
      ctx.restore();ctx.save();ctx.globalAlpha=s.panel;
      const m=s.obj||4,title=s.view==='side'?tr('側面放大看','Side close-up'):tr('目鏡中的視野','Eyepiece view'),sum=`10 × ${m} = ${10*m}`+tr(' 倍','×');
      if(tall){const x=cx+R+30;text(title,x,cy-70,32,'#4dd2ff','left',s.panel);if(s.view!=='side'){text(sum,x,cy-10,34,'#f6f3ea','left',s.panel);note(s,x,cy+48,30,'left');}}
      else{text(title,cx,58,26,'#4dd2ff','center',s.panel);if(s.view!=='side'){text(sum,cx,514,28,'#f6f3ea','center',s.panel);note(s,cx,549,24,'center');}}
      ctx.restore();}
    if(window.AnimBar)window.AnimBar.draw(ctx,W,START,TOTAL,START[step]+Math.min(t,DUR[step]-.0001));
  }
  function note(s,x,y,size,al){const m=s.obj||4,blurry=s.blur>1.2;let a;
    if(s.lamp<.3||s.dark>.3)return;if(blurry)a=tr('模糊','Blurry');else a=tr('清楚','Sharp');if(m===40)a+=tr(s.boost>.5?'、變亮':'、較暗',s.boost>.5?', brighter':', darker');text(a,x,y,size,blurry?'#ff8040':'#33cc99',al,1);}
  /* ---------- 尺寸與播放 ---------- */
  function resize(){
    const w=host.clientWidth;if(!w)return;const next=w<620;if(next!==tall||!cv.width){tall=next;host.classList.toggle('is-tall',tall);W=tall?660:1000;H=tall?990:600;}
    const px=Math.min(2200,Math.round(w*Math.min(3,window.devicePixelRatio||1)*(window.__tvZoom||1)));if(cv.width!==px){cv.width=px;cv.height=Math.round(px*H/W);grads.clear();}Q=cv.width/W;paint();
  }
  const canRun=()=>visible&&!document.hidden&&playing&&!paused;
  function loop(now){raf=0;if(!canRun()){last=0;return;}if(last)t+=Math.min(.05,(now-last)/1000);last=now;
    if(t>=DUR[step]){t=DUR[step];playing=false;last=0;ui();}paint();if(playing)raf=requestAnimationFrame(loop);}
  const kick=()=>{if(!raf&&canRun()){last=0;raf=requestAnimationFrame(loop);}};
  function ui(){btns.forEach((b,i)=>{b.classList.toggle('active',i===step);b.classList.toggle('next',!playing&&t>=DUR[step]&&i===(step+1)%5);b.setAttribute('aria-pressed',String(i===step));});items.forEach((li,i)=>li.classList.toggle('now',started&&i===step));}
  function play(i){step=i;t=0;playing=true;paused=false;started=true;ui();paint();kick();}
  function label(){btns.forEach((b,i)=>{b.innerHTML='';b.append(String(i+1));const sp=document.createElement('span');sp.textContent=' '+tr(...NAMES[i]);b.append(sp);b.setAttribute('aria-label',(i+1)+' '+tr(...NAMES[i]));});cv.setAttribute('aria-label',tr('複式顯微鏡操作五步驟動畫：側面構造與目鏡視野','Five-step compound microscope procedure: side view and eyepiece view'));paint();}
  new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(resize).observe(host);window.addEventListener('resize',resize);
  new IntersectionObserver(es=>{const e=es[es.length-1];visible=e.isIntersecting&&e.intersectionRatio>.35;
    if(!e.isIntersecting&&!host.getClientRects().length){started=false;playing=false;step=0;t=0;ui();} // 離開分頁：下次進來從頭播
    if(visible&&!started&&$('introScreen')?.hidden!==false)play(0);kick();},{threshold:[0,.36,.7]}).observe(cv);
  document.addEventListener('visibilitychange',kick);
  $('introScreen')?.addEventListener('click',()=>setTimeout(()=>{if(visible&&!started)play(0);},50));
  if(document.fonts?.ready)document.fonts.ready.then(()=>paint());
  window.ScopeSteps={play,pause(p){paused=!!p;if(!paused)kick();},reset(){step=0;t=0;playing=false;paused=false;started=false;ui();paint();},durations:DUR,get state(){return{step,t,playing,paused,raf:!!raf,s:state(step,t)};},seek(i,u){step=i;t=u;playing=false;started=true;ui();paint();},host};
  label();ui();resize();
})();
