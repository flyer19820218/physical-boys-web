/* ==================================================================
   cells_mount_0101_v1.js｜玻片製作實驗桌（2027-01-01）
   學生自己用手指（滑鼠）拖：滴液 → 取材、放置、攤平／攪散 → 蓋玻片一邊先碰液滴再慢慢放 → 吸水紙 → 低倍觀察
   液體、步驟順序與原頁相同：洋蔥／口腔＝亞甲藍，水蘊草＝清水。
   做壞也走得下去：沒攤平→皺摺重疊；沒攪散→細胞擠在一起；直接平放／放太快→氣泡，最後在低倍視野看得到。
   老師講解＝teach(n)：用同一套拖曳路徑「示範」，學生作品先存起來，離開後還原。
   滴管：assets/chem_dropper_1207_v1.js（ChemDropper）
   ================================================================== */
(function(root){
'use strict';
const K=root.CellsKit,{TAU,clamp,lerp,ease,seg,tr,rnd,fit,fontPx,bake,tag,radial}=K,CD=root.ChemDropper;
const LAY={
  wide:{id:'wide',W:1000,H:620,cx:500,cy:418,src:[112,436],mb:[330,292],wa:[462,292],waste:[640,296],twz:[806,372],box:[888,456],paper:[888,560],scope:[108,604]},
  narrow:{id:'narrow',W:640,H:930,cx:320,cy:520,src:[128,752],mb:[118,356],wa:[290,356],waste:[500,360],twz:[262,874],box:[508,716],paper:[508,860],scope:[126,914]}
};
const STEP={drop:0,snap:1,peel:1,scrape:1,pick:1,place:1,spread:1,stir:1,cover:2,touch:2,lower:2,blot:3,stage:4,view:5};
const FIRST={onion:'snap',cheek:'scrape',elodea:'pick'};
const PHOTO={onion:'onion',cheek:'cheek',elodea:'elodea'};
const fresh=material=>({material,phase:'drop',note:null,liquid:0,snap:0,peel:0,scrape:0,grip:false,placed:false,flat:0,stain:0,
  hover:0,touchMode:null,tilt:0,front:0,covered:false,bubbles:0,bubbleKind:'',excess:0,wick:0,paperAt:null,staged:false,view:0,focus:0,lowerTime:0,pop:0,anim:null});

function create(cv,opt={}){
  const DEG=Math.PI/180;
  let L=LAY.wide,S=fresh('onion'),drag=null,tool={x:0,y:0,tx:0,ty:0,home:true},item=null,time=0,scale=.6,k=1,baked={},demo=null,saved=null,paused=false,pointerId=null,field=null,noteAge=0;
  const photos={};for(const m in PHOTO){const im=new Image();im.src=root.CellsPhotosV4?root.CellsPhotosV4.records[PHOTO[m]].file:`assets/biology/photos/${{onion:'onion_clear_v2',cheek:'cheek_v2',elodea:'elodea_clear_v2'}[m]}.jpg`;photos[m]=im;}
  const proj=(x,y,z=0)=>{const s=1/(1-y*.0008);return [L.cx+x*s,L.cy+y*.66*s-z*.9];};
  const poly=(c,pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();};
  const wpoly=(c,pts)=>poly(c,pts.map(p=>proj(...p)));
  const SP=1.34,sproj=(x,y,z)=>proj(x*SP,y*SP,z),spoly=(c,pts)=>poly(c,pts.map(p=>sproj(...p)));
  const blue=()=>S.material!=='elodea',flapPt=()=>S.material==='elodea'?[L.src[0]+66,L.src[1]-22]:[L.src[0]+4,L.src[1]-6];
  const scopeStage=()=>[L.scope[0]+34,L.scope[1]-104];
  const toolHome=()=>S.material==='cheek'?[L.twz[0]-4,L.twz[1]-6]:L.twz;
  const usesTool=()=>['peel','pick','scrape','place','spread','stir'].includes(S.phase);
  const change=()=>opt.onChange&&opt.onChange();
  function note(zh,en,warn=false){S.note=zh?{zh,en,warn}:null;noteAge=0;change();}
  function go(phase){S.phase=phase;S.note=null;if(phase==='view')field=null;if(STEP[phase]>=2)tool.home=true;change();}

  /* ───────── 靜態畫面（一次畫好） ───────── */
  function benchBg(c){
    const {W,H,cy}=L,hz=L.id==='wide'?250:300;
    let g=c.createLinearGradient(0,0,0,hz);g.addColorStop(0,'#13241f');g.addColorStop(1,'#1d362e');c.fillStyle=g;c.fillRect(0,0,W,hz);
    g=c.createLinearGradient(0,hz,0,H);g.addColorStop(0,'#3a4b4b');g.addColorStop(.12,'#435656');g.addColorStop(1,'#26332f');c.fillStyle=g;c.fillRect(0,hz,W,H-hz);
    c.fillStyle='rgba(222,240,234,.16)';c.fillRect(0,hz-1,W,3);
    for(let i=0;i<700;i++){c.fillStyle=i%2?'rgba(255,255,255,.035)':'rgba(8,18,14,.08)';c.fillRect(rnd(i)*W,hz+rnd(i+999)*(H-hz),1+rnd(i+5)*2.4,1);}
    g=c.createRadialGradient(W*.5,cy-40,40,W*.5,cy,W*.62);g.addColorStop(0,'rgba(236,250,240,.20)');g.addColorStop(1,'rgba(236,250,240,0)');c.fillStyle=g;c.fillRect(0,hz,W,H-hz);
    /* 白色吸水墊紙 */
    c.save();c.shadowColor='rgba(6,16,12,.55)';c.shadowBlur=18;c.shadowOffsetY=9;wpoly(c,[[-284,-128,0],[284,-128,0],[284,132,0],[-284,132,0]]);g=c.createLinearGradient(0,cy-90,0,cy+95);g.addColorStop(0,'#cfd6cd');g.addColorStop(1,'#eceee4');c.fillStyle=g;c.fill();c.restore();
    c.save();wpoly(c,[[-284,-128,0],[284,-128,0],[284,132,0],[-284,132,0]]);c.clip();for(let y=-120;y<130;y+=9)for(let x=-280+(y%2?4:0);x<284;x+=11){const p=proj(x,y);c.fillStyle='rgba(120,140,128,.13)';c.fillRect(p[0],p[1],2.4,1.4);}c.restore();
    shadow(c,L.mb[0]+8,L.mb[1]+2,44,10);shadow(c,L.wa[0]+8,L.wa[1]+2,44,10);
    waste(c,...L.waste);coverBox(c,...L.box);
  }
  function shadow(c,x,y,rx,ry,a=.5){c.save();c.translate(x,y);c.scale(1,ry/rx);const g=c.createRadialGradient(0,0,rx*.2,0,0,rx*1.15);g.addColorStop(0,`rgba(5,14,11,${a})`);g.addColorStop(1,'rgba(5,14,11,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,rx*1.15,0,TAU);c.fill();c.restore();}
  function waste(c,x,y){ // 廢棄物燒杯
    shadow(c,x+8,y+2,52,12);const g=c.createLinearGradient(x-42,0,x+42,0);g.addColorStop(0,'rgba(214,240,238,.42)');g.addColorStop(.2,'rgba(214,240,238,.10)');g.addColorStop(.8,'rgba(214,240,238,.12)');g.addColorStop(1,'rgba(214,240,238,.44)');
    c.beginPath();c.moveTo(x-42,y-90);c.lineTo(x-42,y-6);c.ellipse(x,y-6,42,10,0,Math.PI,0,true);c.lineTo(x+42,y-90);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='rgba(232,250,247,.75)';c.lineWidth=2;c.stroke();
    c.beginPath();c.ellipse(x,y-90,42,9,0,0,TAU);c.fillStyle='rgba(214,240,238,.12)';c.fill();c.lineWidth=3;c.stroke();
    c.strokeStyle='rgba(255,255,255,.45)';c.lineWidth=3;c.beginPath();c.moveTo(x-33,y-76);c.lineTo(x-33,y-20);c.stroke();
  }
  function coverBox(c,x,y){ // 蓋玻片盒
    shadow(c,x+6,y+24,66,16);const g=c.createLinearGradient(0,y-30,0,y+34);g.addColorStop(0,'#2f6d8c');g.addColorStop(1,'#1c4560');
    c.beginPath();c.roundRect(x-58,y-22,116,56,8);c.fillStyle=g;c.fill();c.fillStyle='#173a50';c.beginPath();c.roundRect(x-58,y+16,116,18,[0,0,8,8]);c.fill();c.strokeStyle='#76b8d6';c.lineWidth=2;c.beginPath();c.roundRect(x-58,y-22,116,56,8);c.stroke();
    c.beginPath();c.roundRect(x-48,y-14,96,28,4);c.fillStyle='#0f2a3a';c.fill();
  }
  function source(c){
    const [x,y]=L.src;
    if(S.material==='elodea'){ // 培養皿裡的水蘊草
      shadow(c,x+6,y+42,104,26);c.beginPath();c.ellipse(x,y+22,98,48,0,0,TAU);c.fillStyle='rgba(180,220,222,.25)';c.fill();c.strokeStyle='rgba(230,250,250,.6)';c.lineWidth=2;c.stroke();
      c.beginPath();c.ellipse(x,y+8,98,48,0,0,TAU);const g=radial(c,x,y+8,100,[[0,'rgba(206,238,240,.62)'],[1,'rgba(128,178,184,.5)']]);c.fillStyle=g;c.fill();
      c.save();c.beginPath();c.ellipse(x,y+6,95,46,0,0,TAU);c.clip();
      c.strokeStyle='#5f8f3c';c.lineWidth=6;c.lineCap='round';c.beginPath();c.moveTo(x-88,y+26);c.quadraticCurveTo(x-10,y+22,x+58,y-14);c.stroke();
      for(let i=0;i<13;i++){const q=i/12,px=lerp(x-82,x+52,q),py=y+26-34*q*q-2*q;for(let j=-1;j<2;j++){const a=j*1.15-.5+(j===0?(i%2?1.2:-1.4):0),len=36-10*q;leaf(c,px,py,a-.2,len,7.5,j);}}
      c.restore();c.beginPath();c.ellipse(x,y+8,98,48,0,0,TAU);c.strokeStyle='#e4f8f6';c.lineWidth=3.5;c.stroke();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.beginPath();c.ellipse(x,y+8,88,41,0,3.5,4.4);c.stroke();
    }else if(S.material==='cheek'){ // 口腔內側（局部放大）
      c.save();c.shadowColor='rgba(5,14,11,.6)';c.shadowBlur=14;c.beginPath();c.arc(x,y,98,0,TAU);c.fillStyle='#8f3a40';c.fill();c.restore();
      c.save();c.beginPath();c.arc(x,y,98,0,TAU);c.clip();
      let g=c.createLinearGradient(x-98,y-98,x+70,y+98);g.addColorStop(0,'#e79a95');g.addColorStop(.45,'#d4736f');g.addColorStop(1,'#8f3a40');c.fillStyle=g;c.fillRect(x-98,y-98,196,196);
      c.strokeStyle='rgba(158,40,50,.35)';c.lineWidth=2;for(let i=0;i<9;i++){c.beginPath();const a=y-80+i*17;c.moveTo(x-98,a);c.bezierCurveTo(x-40,a+14*rnd(i),x+10,a-16*rnd(i+3),x+98,a+8);c.stroke();}
      c.fillStyle='rgba(255,236,230,.30)';for(const h of [[-44,-46,30,9,-.5],[10,-24,40,7,-.2],[-30,14,20,5,-.4],[48,-60,16,5,-.3]]){c.beginPath();c.ellipse(x+h[0],y+h[1],h[2],h[3],h[4],0,TAU);c.fill();}
      /* 下排牙齒 */
      g=c.createLinearGradient(0,y+50,0,y+98);g.addColorStop(0,'#fbf6e6');g.addColorStop(1,'#cfc4a4');c.fillStyle='#b14c51';c.beginPath();c.moveTo(x-98,y+82);c.quadraticCurveTo(x,y+66,x+98,y+82);c.lineTo(x+98,y+100);c.lineTo(x-98,y+100);c.fill();c.fillStyle=g;for(let i=0;i<5;i++){c.beginPath();c.roundRect(x-92+i*37,y+56+Math.abs(i-2)*4,34,44,[11,13,4,4]);c.fill();c.strokeStyle='rgba(120,100,70,.4)';c.lineWidth=1.5;c.stroke();}
      c.restore();c.beginPath();c.arc(x,y,98,0,TAU);c.strokeStyle='#f0c9c2';c.lineWidth=4;c.stroke();
    }else shadow(c,x+4,y+48,92,18);
  }
  function leaf(c,x,y,a,len,w,shade){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(len*.25,-w,len*.75,-w*.8,len,0);c.bezierCurveTo(len*.75,w*.8,len*.25,w,0,0);c.fillStyle=shade>0?'#5f9f3e':shade<0?'#4c8a38':'#7dbb4b';c.fill();c.strokeStyle='rgba(206,238,140,.75)';c.lineWidth=1.3;c.beginPath();c.moveTo(0,0);c.lineTo(len*.92,0);c.stroke();c.restore();}
  function scaleSprite(c){ // 洋蔥鱗葉（凹面朝上、兩端尖），中心在 (110,70)
    c.translate(110,70);let g=c.createLinearGradient(0,-10,0,44);g.addColorStop(0,'#fbf6f2');g.addColorStop(.5,'#ead6de');g.addColorStop(1,'#a8749a');
    c.beginPath();c.moveTo(-104,-22);c.bezierCurveTo(-72,26,-34,42,0,42);c.bezierCurveTo(36,42,74,26,104,-22);c.bezierCurveTo(60,12,-60,12,-104,-22);c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='#b98aae';c.lineWidth=1.8;c.stroke();
    c.strokeStyle='rgba(140,84,130,.42)';c.lineWidth=1.3;for(let i=0;i<5;i++){c.beginPath();c.moveTo(-100,-19);c.bezierCurveTo(-60,10+i*7,60,10+i*7,100,-19);c.stroke();}
    const rim=()=>{c.beginPath();c.moveTo(-104,-22);c.bezierCurveTo(-58,-52,58,-52,104,-22);c.bezierCurveTo(60,14,-60,14,-104,-22);c.closePath();};
    rim();g=c.createLinearGradient(0,-46,0,8);g.addColorStop(0,'#c9bcc4');g.addColorStop(.45,'#ece5e6');g.addColorStop(1,'#fffefb');c.fillStyle=g;c.fill();
    c.save();c.clip();c.strokeStyle='rgba(158,136,152,.42)';c.lineWidth=1.2;for(let i=-4;i<=5;i++){c.beginPath();c.moveTo(-104,-22);c.quadraticCurveTo(0,-20+i*11,104,-22);c.stroke();}c.fillStyle='rgba(255,255,255,.7)';c.beginPath();c.ellipse(-40,-24,26,4,-.1,0,TAU);c.fill();c.restore();
    rim();c.strokeStyle='#fffdf8';c.lineWidth=4.5;c.stroke();c.strokeStyle='#c7a5bf';c.lineWidth=1.3;c.stroke();
  }
  function bottleSprite(c,liquid,rim){ // 中心 x=50, 底 y=110
    c.translate(50,110);const p=()=>{c.beginPath();c.moveTo(-14,-100);c.lineTo(-14,-86);c.bezierCurveTo(-16,-76,-38,-76,-38,-58);c.lineTo(-38,-8);c.quadraticCurveTo(-38,0,-28,0);c.lineTo(28,0);c.quadraticCurveTo(38,0,38,-8);c.lineTo(38,-58);c.bezierCurveTo(38,-76,16,-76,14,-86);c.lineTo(14,-100);};
    p();c.closePath();c.fillStyle='rgba(220,244,244,.14)';c.fill();c.save();c.clip();c.fillStyle=liquid;c.fillRect(-40,-46,80,48);c.fillStyle=rim;c.beginPath();c.ellipse(0,-46,38,5,0,0,TAU);c.fill();
    const g=c.createLinearGradient(-38,0,38,0);g.addColorStop(0,'rgba(8,20,24,.45)');g.addColorStop(.18,'rgba(255,255,255,.34)');g.addColorStop(.32,'rgba(255,255,255,0)');g.addColorStop(.8,'rgba(255,255,255,.04)');g.addColorStop(1,'rgba(8,20,24,.4)');c.fillStyle=g;c.fillRect(-40,-100,80,102);c.restore();
    p();c.strokeStyle='rgba(232,250,250,.85)';c.lineWidth=2;c.stroke();c.beginPath();c.ellipse(0,-100,15,4,0,0,TAU);c.lineWidth=3;c.stroke();
  }
  function scopeSprite(c){ // 顯微鏡側面，底座中心在 (110,300)
    c.translate(110,300);const metal=(x0,x1,a='#f3f5f0',b='#8d9b97')=>{const g=c.createLinearGradient(x0,0,x1,0);g.addColorStop(0,b);g.addColorStop(.35,a);g.addColorStop(1,'#5d6b68');return g;};
    shadow(c,4,-4,88,16,.6);
    c.fillStyle=metal(-70,80,'#48585a','#26312f');c.beginPath();c.roundRect(-70,-24,150,24,[12,10,6,6]);c.fill();c.strokeStyle='#8ea29e';c.lineWidth=1.5;c.stroke();
    c.fillStyle=metal(-62,-20,'#e9ece6');c.beginPath();c.moveTo(-58,-22);c.lineTo(-62,-120);c.bezierCurveTo(-64,-190,-44,-206,0,-210);c.lineTo(8,-180);c.bezierCurveTo(-26,-176,-32,-160,-30,-120);c.lineTo(-24,-22);c.closePath();c.fill();c.strokeStyle='#c8d2cd';c.stroke();
    c.fillStyle='#2b3836';c.beginPath();c.roundRect(18,-44,34,20,5);c.fill();c.fillStyle='#fff2b8';c.beginPath();c.ellipse(35,-45,13,4,0,0,TAU);c.fill();const lg=c.createLinearGradient(0,-92,0,-45);lg.addColorStop(0,'rgba(255,240,170,.15)');lg.addColorStop(1,'rgba(255,240,170,.55)');c.fillStyle=lg;c.beginPath();c.moveTo(24,-46);c.lineTo(46,-46);c.lineTo(42,-94);c.lineTo(28,-94);c.fill();
    c.fillStyle=metal(-34,86,'#4c5d5c','#273331');c.beginPath();c.roundRect(-34,-102,122,11,3);c.fill();c.strokeStyle='#a9bab5';c.stroke();
    for(const q of [[-52,-70,17],[-52,-70,9]]){c.fillStyle=q[2]>10?'#2a3634':'#7f8f8b';c.beginPath();c.arc(q[0],q[1],q[2],0,TAU);c.fill();c.strokeStyle='#b7c6c1';c.stroke();}
    c.save();c.translate(34,-186);c.fillStyle='#39484a';c.beginPath();c.roundRect(-22,-8,44,16,6);c.fill();c.strokeStyle='#a9bab5';c.stroke();
    const ob=(a,l,col)=>{c.save();c.rotate(a);c.fillStyle=metal(-9,9,'#f4f6f1','#75837f');c.beginPath();c.moveTo(-9,6);c.lineTo(9,6);c.lineTo(8,l-9);c.lineTo(4,l);c.lineTo(-4,l);c.lineTo(-8,l-9);c.closePath();c.fill();c.fillStyle=col;c.fillRect(-9,l*.5,18,4);c.restore();};ob(-.75,46,'#e5c23c');ob(.75,50,'#3f8fd0');ob(0,34,'#d9483f');c.restore();
    c.save();c.translate(20,-206);c.rotate(-.62);c.fillStyle=metal(-14,14,'#eef0ea');c.beginPath();c.roundRect(-14,-64,28,72,4);c.fill();c.strokeStyle='#c8d2cd';c.stroke();c.fillStyle='#202b29';c.beginPath();c.roundRect(-12,-88,24,28,5);c.fill();c.strokeStyle='#8ea29e';c.stroke();c.restore();
    c.fillStyle='#e9ece6';c.beginPath();c.roundRect(-14,-214,60,26,9);c.fill();c.strokeStyle='#c8d2cd';c.stroke();
  }
  function getBake(name,w,h,fn){const key=name+'|'+L.id+'|'+S.material+'|'+k.toFixed(2);if(!baked[name]||baked[name].key!==key)baked[name]={key,img:bake(w,h,k,fn)};return baked[name].img;}

  /* ───────── 會動的物件 ───────── */
  function tweezers(c,x,y,open=0,a=-.72){
    c.save();c.translate(x,y);c.rotate(a);
    for(const s of [1,-1]){c.save();c.scale(1,s);c.beginPath();c.moveTo(0,.6+open*4);c.bezierCurveTo(40,2+open*7,70,8+open*5,120,11);c.lineTo(196,5);c.quadraticCurveTo(206,2,204,0);c.lineTo(190,0);c.bezierCurveTo(130,4,80,3+open*4,40,open*4);c.closePath();const g=c.createLinearGradient(0,-2,0,13);g.addColorStop(0,s>0?'#8fa09d':'#f8fbf8');g.addColorStop(1,s>0?'#53625f':'#a8b7b3');c.fillStyle=g;c.fill();c.strokeStyle='rgba(20,34,30,.6)';c.lineWidth=1;c.stroke();c.strokeStyle='rgba(30,46,42,.45)';c.lineWidth=1.6;for(let i=0;i<7;i++){c.beginPath();c.moveTo(92+i*6,6);c.lineTo(92+i*6,10.6);c.stroke();}c.restore();}
    c.restore();
  }
  function toothpick(c,x,y,load=0,a=-.62){c.save();c.translate(x,y);c.rotate(a);const g=c.createLinearGradient(0,-4,0,4);g.addColorStop(0,'#f6e2b3');g.addColorStop(1,'#a97f45');c.fillStyle=g;c.beginPath();c.moveTo(3,-4.4);c.lineTo(150,-3);c.lineTo(178,0);c.lineTo(150,3);c.lineTo(3,4.4);c.quadraticCurveTo(-3,0,3,-4.4);c.fill();c.strokeStyle='rgba(90,60,24,.6)';c.lineWidth=1;c.stroke();if(load>0){c.globalAlpha=.4+.6*load;c.fillStyle='#f3ece0';c.beginPath();c.ellipse(4,1,5+6*load,4+5*load,0,0,TAU);c.fill();c.strokeStyle='rgba(180,150,140,.8)';c.stroke();}c.restore();}
  function slideGlass(c){
    const X=250,Y=88;c.save();
    wpoly(c,[[-X+6,-Y+8,0],[X+8,-Y+8,0],[X+8,Y+10,0],[-X+6,Y+10,0]]);c.fillStyle='rgba(40,62,56,.24)';c.fill();
    wpoly(c,[[-X,Y,0],[X,Y,0],[X,Y,8],[-X,Y,8]]);let g=c.createLinearGradient(L.cx-X,0,L.cx+X,0);g.addColorStop(0,'#5fa59e');g.addColorStop(.5,'#a7dcd4');g.addColorStop(1,'#5fa59e');c.fillStyle=g;c.fill();
    wpoly(c,[[-X,-Y,8],[X,-Y,8],[X,Y,8],[-X,Y,8]]);c.fillStyle='rgba(206,236,232,.42)';c.fill();c.strokeStyle='rgba(120,176,168,.95)';c.lineWidth=2;c.stroke();
    /* 磨砂端：標本名稱寫在這裡 */
    wpoly(c,[[-X,-Y,8],[-X+74,-Y,8],[-X+74,Y,8],[-X,Y,8]]);c.fillStyle='rgba(250,252,248,.72)';c.fill();
    c.save();wpoly(c,[[-X,-Y,8],[X,-Y,8],[X,Y,8],[-X,Y,8]]);c.clip();c.fillStyle='rgba(255,255,255,.34)';wpoly(c,[[96,-Y,8],[136,-Y,8],[86,Y,8],[46,Y,8]]);c.fill();wpoly(c,[[150,-Y,8],[160,-Y,8],[110,Y,8],[100,Y,8]]);c.fill();c.restore();
    const e=proj(-X+4,-Y+2,8),f=proj(X-4,-Y+2,8);c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=2;c.beginPath();c.moveTo(...e);c.lineTo(...f);c.stroke();c.restore();
  }
  function liquidBlob(c,rx,ry,al,bulge){
    const p=proj(0,0,9),b=blue();c.save();c.globalAlpha=al;c.beginPath();c.ellipse(p[0],p[1],rx,ry*.66,0,0,TAU);
    const g=c.createRadialGradient(p[0]-rx*.2,p[1]-ry*.2,rx*.1,p[0],p[1],rx);if(b){g.addColorStop(0,'rgba(70,128,222,.62)');g.addColorStop(.75,'rgba(34,84,186,.74)');g.addColorStop(1,'rgba(18,52,138,.86)');}else{g.addColorStop(0,'rgba(226,246,250,.42)');g.addColorStop(.8,'rgba(150,200,212,.46)');g.addColorStop(1,'rgba(84,140,156,.7)');}
    c.fillStyle=g;c.fill();c.strokeStyle=b?'rgba(16,44,120,.75)':'rgba(84,136,150,.85)';c.lineWidth=1.8;c.stroke();
    if(bulge){c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(p[0]-rx*.42,p[1]-ry*.3,rx*.24,ry*.08,-.25,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.ellipse(p[0]+rx*.4,p[1]+ry*.32,rx*.3,ry*.07,-.2,0,TAU);c.fill();}
    c.restore();
  }
  function specimen(c){
    const z=10,f=S.flat,st=S.stain;c.save();c.lineJoin='round';
    if(S.material==='onion'){
      const n=Math.SQRT1_2,cc=14,ref=(x,y,q)=>{const d=x*n+y*n-cc;return [x-2*d*n*(1-q),y-2*d*n*(1-q),z+Math.sin(q*Math.PI)*26];};
      const main=[[-42,-34,z],[-6,-37,z],[42,-35,z],[41,-21,z],[-20,38,z],[-43,36,z]],flap=[[41,-21,z],ref(42,37,f),[-20,38,z]];
      const fill=`rgba(${lerp(246,108,st)|0},${lerp(240,146,st)|0},${lerp(236,220,st)|0},${lerp(.62,.66,st)})`;
      spoly(c,f>.97?[main[0],main[1],main[2],[42,37,z],main[4],main[5]]:main);c.fillStyle=fill;c.fill();c.strokeStyle=st>.4?'rgba(24,52,130,.8)':'rgba(150,130,150,.8)';c.lineWidth=1.8;c.stroke();
      c.save();c.clip();c.strokeStyle=st>.4?'rgba(24,48,126,.5)':'rgba(140,124,146,.5)';c.lineWidth=1.1;for(let r=0;r<9;r++){const y=-36+r*9;let a=sproj(-44,y,z),b=sproj(44,y,z);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();for(let q=0;q<5;q++){const x=-40+q*20+(r%2)*10;a=sproj(x,y,z);b=sproj(x,y+9,z);c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();}}c.restore();
      if(f<=.97){spoly(c,flap);c.fillStyle=f<.6?`rgba(${lerp(224,72,st)|0},${lerp(212,104,st)|0},${lerp(216,190,st)|0},.82)`:fill;c.fill();c.strokeStyle=st>.4?'rgba(18,40,110,.9)':'rgba(130,108,132,.9)';c.stroke();}
      if(f<.95){c.globalAlpha=1-f;c.strokeStyle=st>.4?'rgba(14,34,100,.85)':'rgba(120,100,124,.85)';c.lineWidth=2.6;for(const w of [[-36,-20,10,-6],[-34,4,-2,22],[-6,-34,20,-4]]){const a=sproj(w[0],w[1],z+2),b=sproj(w[2],w[3],z+2);c.beginPath();c.moveTo(...a);c.quadraticCurveTo((a[0]+b[0])/2+6,(a[1]+b[1])/2-8,...b);c.stroke();}}
    }else if(S.material==='elodea'){
      const N=12,hw=x=>16*Math.sqrt(Math.max(0,1-(x/60)**2))*(1-.12*x/60);
      const half=(s,q)=>{const pts=[];for(let i=0;i<=N;i++)pts.push([i/N*60,-1]);for(let i=N;i>=0;i--)pts.push([i/N*60,1]);return pts.map(([x,d])=>{const zz=z+(s>0?Math.sin(q*Math.PI)*30*x/60:0);return [s>0?lerp(-x*.96,x,q):-x,d*hw(x)+(s>0?(1-q)*9*x/60:0),zz];});};
      const paint=(pts,a)=>{spoly(c,pts);c.fillStyle=a;c.fill();c.strokeStyle='#cfee9c';c.lineWidth=1.8;c.stroke();};
      paint(half(-1,1),'rgba(82,148,58,.92)');paint(half(1,f),f<.6?'rgba(54,112,42,.94)':'rgba(82,148,58,.92)');
      c.strokeStyle='rgba(208,238,150,.85)';c.lineWidth=2;c.beginPath();c.moveTo(...sproj(-56,0,z));c.lineTo(...sproj(0,0,z));c.lineTo(...sproj(lerp(-54,56,f),(1-f)*8,z+1));c.stroke();
      c.fillStyle='rgba(170,220,110,.4)';for(let i=0;i<34;i++){const x=-54+rnd(i)*108;if(f<.6&&x>0)continue;const p=sproj(x,(rnd(i+50)-.5)*1.5*hw(x),z+1);c.beginPath();c.arc(p[0],p[1],1.3,0,TAU);c.fill();}
    }else{
      for(let i=0;i<34;i++){const a=i*2.399,r=lerp(5+rnd(i)*9,8+Math.sqrt(i/34)*52,ease(f)),p=sproj(Math.cos(a)*r,Math.sin(a)*r*.9,z+(1-f)*(i%5));const s=st;c.fillStyle=`rgba(${lerp(248,120,s)|0},${lerp(238,164,s)|0},${lerp(228,232,s)|0},.85)`;c.beginPath();c.ellipse(p[0],p[1],6+rnd(i+7)*2.6,4+rnd(i+9)*1.7,a,0,TAU);c.fill();c.strokeStyle=s>.4?'rgba(22,54,140,.8)':'rgba(170,140,130,.8)';c.lineWidth=1;c.stroke();if(s>.4){c.fillStyle='rgba(16,34,104,.9)';c.beginPath();c.arc(p[0],p[1],1.7,0,TAU);c.fill();}}
    }
    c.restore();
  }
  /* 蓋玻片四角（世界座標） */
  function coverQuad(){
    let lz,rz,len;
    if(S.covered){lz=rz=11;}
    else if(S.phase==='lower'){const a=45*DEG*(1-S.tilt);lz=11;rz=11+150*Math.sin(a);}
    else if(S.touchMode==='flat'){lz=rz=11+66*(1-S.hover);}
    else{lz=11+66*(1-S.hover);rz=lerp(77,11+150*Math.sin(45*DEG),S.hover);}
    const dz=rz-lz;len=Math.sqrt(Math.max(0,150*150-dz*dz));return [[-75,-75,lz],[-75+len,-75,rz],[-75+len,75,rz],[-75,75,lz]];
  }
  function coverGlass(c,pts,screen=false){
    const q=screen?pts:pts.map(p=>proj(...p));c.save();poly(c,q);c.fillStyle='rgba(214,244,244,.26)';c.fill();c.strokeStyle='rgba(120,178,176,1)';c.lineWidth=3;c.stroke();c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=1.4;c.stroke();
    c.clip();c.fillStyle='rgba(255,255,255,.30)';const m=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];poly(c,[m(q[0],q[1],.62),m(q[0],q[1],.78),m(q[3],q[2],.46),m(q[3],q[2],.30)]);c.fill();c.restore();
  }
  const BUB=[[-30,-22,13],[24,-34,9],[38,14,14],[-12,30,10],[-48,20,7],[8,-6,8],[52,-14,6],[-4,54,8],[-56,-46,8]];
  function bubbles(c){for(let i=0;i<S.bubbles;i++){const b=BUB[i],p=proj(b[0],b[1],11);c.save();c.beginPath();c.ellipse(p[0],p[1],b[2],b[2]*.72,0,0,TAU);c.fillStyle='rgba(246,252,250,.78)';c.fill();c.strokeStyle='rgba(20,40,60,.85)';c.lineWidth=2.6;c.stroke();c.fillStyle='#ffffff';c.beginPath();c.ellipse(p[0]-b[2]*.3,p[1]-b[2]*.24,b[2]*.24,b[2]*.14,0,0,TAU);c.fill();c.restore();}}
  function slideSet(c){ // 載玻片與上面的一切
    slideGlass(c);
    if(S.liquid>0){
      if(S.covered){const e=S.excess*(1-ease(S.wick));if(e>.01){liquidBlob(c,78+34*e,76+30*e,.9*Math.min(1,e*1.6),false);}
        wpoly(c,[[-74,-74,9],[74,-74,9],[74,74,9],[-74,74,9]]);c.fillStyle=blue()?'rgba(66,122,214,.42)':'rgba(170,214,222,.34)';c.fill();}
      else if(S.phase==='lower'){const fr=S.front,w=44+30*fr;liquidBlob(c,lerp(62,68,fr),lerp(62,72,fr),1-.45*fr,true);
        wpoly(c,[[-74,-w,10],[-74+150*fr,-w,10],[-74+150*fr+9,0,10],[-74+150*fr,w,10],[-74,w,10]]);c.fillStyle=blue()?'rgba(44,96,200,.5)':'rgba(160,208,218,.5)';c.fill();}
      else liquidBlob(c,62*Math.sqrt(S.liquid),62*Math.sqrt(S.liquid),1,true);
    }
    if(S.placed)specimen(c);
    if(S.covered){bubbles(c);coverGlass(c,coverQuad());}
  }
  function paper(c,x,y,wet){ // (x,y)＝左邊緣中點
    c.save();shadow(c,x+48,y+30,56,9,.35);const g=c.createLinearGradient(x,0,x+100,0);g.addColorStop(0,'#fffdf4');g.addColorStop(1,'#ddd6c0');poly(c,[[x,y-24],[x+96,y-30],[x+104,y+22],[x+4,y+26]]);c.fillStyle=g;c.fill();c.strokeStyle='#b9b093';c.lineWidth=1.4;c.stroke();c.clip();
    for(let i=0;i<60;i++){c.fillStyle='rgba(160,146,110,.22)';c.fillRect(x+rnd(i)*102,y-28+rnd(i+80)*54,3+rnd(i)*4,1);}
    if(wet>0){const r=8+wet*62,w=c.createRadialGradient(x,y,2,x,y,r);const rgb=blue()?'52,104,206':'132,158,150';w.addColorStop(0,`rgba(${rgb},.85)`);w.addColorStop(.75,`rgba(${rgb},.5)`);w.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=w;c.fillRect(x-4,y-40,112,80);}c.restore();
  }
  function onionScale(c){
    const [x,y]=L.src,img=getBake('scale',220,140,scaleSprite),half=(right,a)=>{c.save();c.translate(x,y+20);if(right){c.translate(0,14);c.rotate(a);c.translate(0,-14);}c.beginPath();right?c.rect(0,-90,130,180):c.rect(-130,-90,130,180);c.clip();c.drawImage(img,-110,-70,220,140);c.restore();};
    const cut=()=>{c.fillStyle='#fffdf6';c.strokeStyle='#d9bccb';c.lineWidth=1.5;c.beginPath();c.ellipse(x+1,y+48,4.5,14,0,0,TAU);c.fill();c.stroke();};
    if(S.phase==='drop'||S.phase==='snap'){half(false,0);half(true,-ease(S.snap)*.85);if(S.snap>.05){c.strokeStyle='rgba(120,70,110,.6)';c.lineWidth=2;c.beginPath();c.moveTo(x,y-20);c.lineTo(x,y+60);c.stroke();}return;}
    /* 已折斷：右半落下，薄膜連在斷口 */
    half(false,0);cut();c.save();c.translate(18,8);half(true,-.24);c.restore();
    const F=flapPt();
    if(S.phase==='peel'){const T=S.grip?[tool.x,tool.y]:[F[0]+16,F[1]-14];c.save();const d=Math.hypot(T[0]-F[0],T[1]-F[1]),a=Math.atan2(T[1]-F[1],T[0]-F[0]),w=24;c.translate(...F);c.rotate(a);c.beginPath();c.moveTo(0,-w);c.quadraticCurveTo(d*.5,-w*.55,d,-7);c.lineTo(d,7);c.quadraticCurveTo(d*.5,w*.55,0,w);c.closePath();c.fillStyle='rgba(252,246,250,.62)';c.fill();c.strokeStyle='rgba(230,204,224,.95)';c.lineWidth=1.8;c.stroke();c.strokeStyle='rgba(180,150,176,.45)';c.lineWidth=1;for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(0,i*9);c.quadraticCurveTo(d*.5,i*5,d,i*2.4);c.stroke();}c.restore();}
  }
  function heldPiece(c){ // 夾在鑷子尖端的標本
    const x=tool.x,y=tool.y;c.save();c.translate(x,y);
    if(S.material==='onion'){c.beginPath();c.moveTo(0,-3);c.bezierCurveTo(-30,-6,-44,14,-40,40);c.bezierCurveTo(-24,34,-14,48,2,40);c.bezierCurveTo(12,30,6,12,4,2);c.closePath();c.fillStyle='rgba(252,246,250,.66)';c.fill();c.strokeStyle='rgba(214,186,210,1)';c.lineWidth=2;c.stroke();c.strokeStyle='rgba(180,150,176,.5)';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(-2,2);c.quadraticCurveTo(-22+i*7,14,-34+i*11,38);c.stroke();}}
    else leaf(c,2,0,2.35,62,10,0);
    c.restore();
  }
  function mouthLabelY(){return L.src[1]-116;}
  function sideInset(c,fs){ // 側面放大：看角度、液體怎麼鋪開
    const [x,y]=L.src,w=204,h=176,x0=x-w/2,y0=y-h/2;c.save();c.beginPath();c.roundRect(x0,y0,w,h,14);c.fillStyle='#0f211b';c.fill();c.strokeStyle='#4dd2ff';c.lineWidth=2.5;c.stroke();c.clip();
    const base=y0+h-34,L0=x-68,len=120,b=blue(),col=b?'rgba(58,116,220,.85)':'rgba(170,214,224,.7)';
    c.fillStyle='#8fc9c1';c.fillRect(x0+8,base,w-16,10);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x0+8,base,w-16,2);
    let a=0,lift=0;if(!S.covered){if(S.phase==='lower')a=45*(1-S.tilt);else if(S.touchMode==='flat')lift=52*(1-S.hover);else{lift=52*(1-S.hover);a=45*S.hover;}}
    const ang=a*DEG;
    /* 液體 */
    c.fillStyle=col;c.beginPath();
    if(S.covered){c.rect(L0-2-5*S.excess*(1-S.wick),base-9,len+4+10*S.excess*(1-S.wick),9);c.fill();}
    else if(S.phase==='lower'){const fr=L0+len*Math.cos(ang)*clamp(.42+.58*S.front,0,1),hh=Math.min(40,(fr-L0)*Math.tan(ang)+8);c.moveTo(L0-4,base);c.lineTo(L0,base-8);c.lineTo(fr,base-hh);c.quadraticCurveTo(fr+10,base-hh*.4,fr+8,base);c.closePath();c.fill();}
    else{c.ellipse(x-8,base,46,24,0,Math.PI,0);c.fill();}
    c.fillStyle=S.material==='elodea'?'#76b84c':b&&S.material==='onion'?'#cfdcff':'#e8edff';if(S.placed){c.beginPath();c.roundRect(x-42,base-5,66,3.6,2);c.fill();}
    if(S.covered&&S.bubbles)for(let i=0;i<Math.min(4,S.bubbles);i++){c.fillStyle='#f6fcfa';c.beginPath();c.ellipse(L0+18+i*27,base-5,8,4,0,0,TAU);c.fill();c.strokeStyle='#14283c';c.lineWidth=1.6;c.stroke();}
    c.save();c.translate(L0,base-9-lift);c.rotate(-ang);c.fillStyle='rgba(220,248,248,.92)';c.fillRect(0,-4,len,4.5);c.restore();
    if(a>1){c.strokeStyle='#ffe066';c.lineWidth=2.5;c.beginPath();c.arc(L0,base-9-lift,46,-ang,0);c.stroke();tag(c,tr('約 ','about ')+Math.round(a)+'°',L0+(a>14?92:96),base-9-lift-(a>14?16:34),fs*.9,{col:'#ffe066',bg:'rgba(11,26,21,.6)'});}
    if(S.phase==='lower'&&S.tilt<.97){const q=(time*1.1)%1;c.strokeStyle=`rgba(190,240,255,${1-q})`;c.lineWidth=3;const ax=L0+len*.72+q*26,ay=base-15-10*(1-S.tilt);c.beginPath();c.moveTo(ax-16,ay);c.lineTo(ax,ay);c.lineTo(ax-6,ay-5);c.moveTo(ax,ay);c.lineTo(ax-6,ay+5);c.stroke();}
    c.restore();tag(c,tr('側面放大','Side view'),x,y0+fs*.72,fs*.9,{col:'#9be8ff',bg:'rgba(11,26,21,0)'});
  }
  /* 低倍視野：真實照片＋這一次做出來的缺點 */
  function buildField(){
    const im=photos[S.material];if(!im.complete||!im.naturalWidth)return null;const Z=620;
    const draw=(c,rot=0,sc=1,dx=0,dy=0)=>{const b=Z*1.36/Math.min(im.naturalWidth,im.naturalHeight)*sc,w=im.naturalWidth*b,h=im.naturalHeight*b;c.save();c.translate(Z/2+dx,Z/2+dy);c.rotate(rot);c.drawImage(im,-w/2,-h/2,w,h);c.restore();};
    const sharp=bake(Z,Z,1,c=>{
      draw(c);
      if(S.flat<.9){c.save();c.globalCompositeOperation='multiply';
        if(S.material==='cheek'){c.globalAlpha=.6;draw(c,.9,.92,-20,16);c.globalAlpha=.42;draw(c,2.3,1.05,24,10);c.globalAlpha=1;}
        else{c.beginPath();c.moveTo(Z*.40,0);c.bezierCurveTo(Z*.30,Z*.3,Z*.46,Z*.6,Z*.30,Z);c.lineTo(Z,Z);c.lineTo(Z,0);c.closePath();c.clip();c.globalAlpha=.78;draw(c,1.0,1.0,40,-20);c.globalAlpha=1;c.fillStyle='rgba(196,202,210,.35)';c.fillRect(0,0,Z,Z);}
        c.restore();
        if(S.material!=='cheek'){c.lineCap='round';for(const w of [[26,.18],[14,.3],[5,.6]]){c.strokeStyle=`rgba(30,34,40,${w[1]})`;c.lineWidth=w[0];c.beginPath();c.moveTo(Z*.40,-10);c.bezierCurveTo(Z*.30,Z*.3,Z*.46,Z*.6,Z*.30,Z+10);c.moveTo(Z*.62,-10);c.bezierCurveTo(Z*.70,Z*.3,Z*.58,Z*.5,Z*.82,Z*.86);c.stroke();}}}
      const B=[[.33,.34,78],[.66,.28,50],[.70,.66,88],[.40,.72,56],[.52,.50,34],[.24,.56,38],[.82,.46,30],[.55,.86,40]];
      for(let i=0;i<Math.min(S.bubbles,8);i++){const [u,v,r]=B[i],x=u*Z,y=v*Z;const g=c.createRadialGradient(x-r*.06,y-r*.06,0,x,y,r);g.addColorStop(0,'rgba(255,255,255,.62)');g.addColorStop(.55,'rgba(238,244,240,.42)');g.addColorStop(.72,'rgba(120,130,130,.6)');g.addColorStop(.84,'rgba(18,22,24,.96)');g.addColorStop(.95,'rgba(30,36,38,.92)');g.addColorStop(1,'rgba(226,234,230,.5)');c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.arc(x-r*.2,y-r*.2,r*.12,0,TAU);c.fill();}
    });
    const small=n=>bake(n,n,1,c=>{c.imageSmoothingQuality='high';c.drawImage(sharp,0,0,n,n);});
    return {sharp,b1:small(20),b2:small(64)};
  }
  const viewGeo=()=>L.id==='wide'?{x:L.cx,y:352,r:246}:{x:L.cx,y:530,r:296};
  function eyepiece(c,fs){
    if(!field)field=buildField();const v=ease(S.view),g=viewGeo(),st=scopeStage(),x=lerp(st[0],g.x,v),y=lerp(st[1],g.y,v),r=g.r*v;
    c.fillStyle=`rgba(8,20,16,${.86*v})`;c.fillRect(0,0,L.W,L.H);if(r<4)return;
    c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.fillStyle='#e3e9dc';c.fillRect(x-r,y-r,2*r,2*r);
    if(field){const f=ease(S.focus),put=(im,a)=>{if(a<=0)return;c.globalAlpha=a;c.drawImage(im,x-r,y-r,2*r,2*r);};put(field.b1,1);put(field.b2,seg(f,.15,.55));put(field.sharp,seg(f,.55,1));c.globalAlpha=1;}
    const s=c.createRadialGradient(x,y,r*.66,x,y,r);s.addColorStop(0,'rgba(11,26,21,0)');s.addColorStop(1,'rgba(11,26,21,.45)');c.fillStyle=s;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
    c.strokeStyle='#8da99e';c.lineWidth=8;c.beginPath();c.arc(x,y,r+4,0,TAU);c.stroke();
    if(S.focus>=1){
      if(S.material==='onion')tag(c,tr('照片的染液未註明，顏色和亞甲藍不同','Photo stain not stated; color differs from methylene blue'),x,y+r-34,fs*.9,{W:L.W,H:L.H,col:'#f6f3ea',bg:'rgba(11,26,21,.9)',maxW:L.id==='wide'?440:520});
      const mark=(zh,en,px,py,tx,ty)=>{c.strokeStyle='#ffe066';c.lineWidth=3;c.beginPath();c.moveTo(tx,ty);c.lineTo(px,py);c.stroke();c.fillStyle='#ffe066';c.beginPath();c.arc(px,py,5,0,TAU);c.fill();tag(c,tr(zh,en),tx,ty,fs,{W:L.W,H:L.H,col:'#ffe066',bg:'rgba(11,26,21,.92)',edge:'#ffe066',maxW:L.id==='wide'?210:480});};
      const at=(u,w)=>[x+(u-.5)*2*r,y+(w-.5)*2*r],wd=L.id==='wide';
      if(S.bubbles){const p=at(.66,.28);mark('氣泡，不是細胞','Air bubbles, not cells',p[0],p[1],wd?860:470,wd?210:y-r-34);}
      if(S.flat<.9){const p=S.material==='cheek'?at(.42,.58):at(.35,.62);mark(...(S.material==='cheek'?['細胞擠在一起、互相重疊','Cells clumped and overlapping']:['皺摺：細胞重疊、看不清','Fold: overlapping, unclear cells']),p[0],p[1],wd?136:210,wd?440:y+r+40);}
    }
  }
  const BAN={
    drop:()=>blue()?['拿「亞甲藍」滴管，拖到載玻片中央再放開','Drag the methylene blue dropper over the slide center, then let go']:['拿「清水」滴管，拖到載玻片中央再放開','Drag the water dropper over the slide center, then let go'],
    snap:()=>['按住洋蔥鱗葉往上拉，對折折斷','Hold the onion scale and pull up to fold and snap it'],
    peel:()=>S.grip?['夾住了，往外慢慢拉，撕下薄膜','Got it. Pull away slowly to peel the thin skin']:['拖曳鑷子，夾住斷口的透明薄膜','Drag the tweezers to the clear skin at the break'],
    scrape:()=>['拖曳牙籤，用鈍端來回輕刮口腔內側','Drag the toothpick; gently rub the inner cheek with its blunt end'],
    pick:()=>S.grip?['夾住了，往外拉下一片葉子','Got it. Pull away to take one leaf']:['拖曳鑷子，夾住一片薄葉','Drag the tweezers to one thin leaf'],
    place:()=>['拖到液滴上，再放開','Drag it onto the drop, then let go'],
    spread:()=>['在標本上來回撥，把皺摺攤平','Brush back and forth over the specimen to flatten it'],
    stir:()=>['在液滴裡攪一攪，讓細胞散開','Stir in the drop to spread the cells out'],
    cover:()=>['從盒子拿蓋玻片，拖到標本上方','Take a coverslip from the box and drag it above the specimen'],
    touch:()=>['把左邊往下拖，先碰到液滴','Drag the left edge down until it touches the drop'],
    lower:()=>['按住右邊，慢慢往下放','Hold the right side and lower it slowly'],
    blot:()=>S.paperAt?['吸水紙正在吸走多餘液體','The paper is soaking up the extra liquid']:['拖曳吸水紙，碰到蓋玻片右邊緣','Drag the absorbent paper to the right edge of the coverslip'],
    stage:()=>['把玻片拖到顯微鏡的載物臺上','Drag the slide onto the microscope stage'],
    view:()=>S.focus<1?['低倍對焦中','Focusing at low power']:S.bubbles||S.flat<.9?['低倍看到了：這片玻片哪裡沒做好？','At low power: what went wrong with this slide?']:['低倍看到了：細胞輪廓清楚','At low power: clear cell outlines']
  };
  function banner(c,fs){const t=BAN[S.phase]();tag(c,tr(...t),L.W/2,L.id==='wide'?44:62,fs*(L.id==='wide'?1.12:1),{W:L.W,maxW:L.W-50,col:'#ffe066',bg:'rgba(11,26,21,.86)'});}
  function hint(c,x,y,tx,ty){ // 目標環＋拖曳方向
    const pul=.5+.5*Math.sin(time*4);c.save();c.strokeStyle=`rgba(255,224,102,${.55+.45*pul})`;c.lineWidth=4;c.beginPath();c.arc(x,y,30+5*pul,0,TAU);c.stroke();
    if(tx!=null){c.setLineDash([9,9]);c.lineDashOffset=-time*34;c.lineWidth=3;const d=Math.hypot(tx-x,ty-y)||1,ux=(tx-x)/d,uy=(ty-y)/d;c.beginPath();c.moveTo(x+ux*38,y+uy*38);c.lineTo(tx-ux*10,ty-uy*10);c.stroke();c.setLineDash([]);c.fillStyle='#ffe066';c.beginPath();c.moveTo(tx,ty);c.lineTo(tx-ux*18-uy*9,ty-uy*18+ux*9);c.lineTo(tx-ux*18+uy*9,ty-uy*18-ux*9);c.fill();}
    c.restore();}

  function draw(){
    const w=cv.parentElement?.clientWidth||0;if(!w)return;const want=w<560?LAY.narrow:LAY.wide;
    if(want!==L){L=want;baked={};drag=null;item=null;const h=toolHome();tool={x:h[0],y:h[1],tx:h[0],ty:h[1],home:true};if(S.phase==='place'){const p=proj(150,-60,40);Object.assign(tool,{x:p[0],y:p[1],tx:p[0],ty:p[1],home:false});}cv.style.setProperty('--mount-ar',String(L.W/L.H));opt.onLayout&&opt.onLayout(L);}
    const f=fit(cv,L.W,L.H),c=f.c;k=f.k;scale=f.scale;const fs=fontPx(scale,15.5,21,33),{W}=L,st=STEP[S.phase];
    c.drawImage(getBake('bg',L.W,L.H,benchBg),0,0,L.W,L.H);
    /* 瓶子與滴管 */
    const wrongDim=st>0;
    for(const id of ['wa','mb']){const p=L[id],col=id==='mb'?'rgba(24,70,180,.9)':'rgba(180,222,234,.55)',held=item&&item.what==='dropper'&&item.id===id;
      if(!held)CD.draw(c,{x:p[0],y:p[1]-12,len:56,scale:1.02,hw:6,fill:.35,col});
      c.drawImage(getBake('b_'+id,100,114,b=>bottleSprite(b,id==='mb'?'rgba(20,58,160,.86)':'rgba(176,218,230,.4)',id==='mb'?'rgba(74,120,214,.9)':'rgba(222,244,250,.7)')),p[0]-50,p[1]-110,100,114);
      if(st===0||L.id==='wide')tag(c,id==='mb'?tr('亞甲藍','Methylene blue'):tr('清水','Water'),p[0],p[1]+(L.id==='wide'?16:22),fs*.92,{maxW:L.id==='wide'?230:170,alpha:wrongDim?.6:1});
    }
    if(S.covered||st>1&&S.material==='cheek'){ // 用過的牙籤丟進廢棄杯
      if(S.material==='cheek'){c.save();c.beginPath();c.rect(L.waste[0]-46,L.waste[1]-170,120,166);c.clip();toothpick(c,L.waste[0]-16,L.waste[1]-12,.3,-1.25);c.restore();}}
    if(S.wick>=1){c.save();c.translate(L.waste[0]-24,L.waste[1]-52);c.scale(.5,.5);c.rotate(.5);paper(c,0,0,1);c.restore();}
    if(L.id==='wide')tag(c,tr('用過的器材','Used items'),L.waste[0],L.waste[1]+16,fs*.92,{alpha:.65});
    /* 取材區 */
    if(st<2){
      c.drawImage(getBake('src',240,240,b=>{b.translate(120-L.src[0],120-L.src[1]);source(b);}),L.src[0]-120,L.src[1]-120,240,240);
      if(S.material==='onion')onionScale(c);
      if(S.material==='elodea'&&(st===0||S.phase==='pick')){const F=flapPt();if(!S.grip)leaf(c,F[0]-14,F[1]+10,-.62,34,8,0);else{leaf(c,F[0]-14,F[1]+10,Math.atan2(tool.y-F[1]-10,tool.x-F[0]+14),Math.min(58,Math.hypot(tool.x-F[0]+14,tool.y-F[1]-10)),9,0);}}
      if(S.material==='cheek'&&S.scrape>0&&S.phase==='scrape'){c.save();c.globalAlpha=.35*S.scrape;c.fillStyle='#fff3ec';c.beginPath();c.ellipse(L.src[0]-4,L.src[1]-14,54,20,-.3,0,TAU);c.fill();c.restore();}
      tag(c,S.material==='onion'?tr('洋蔥鱗葉（凹面朝上）','Onion scale (concave side up)'):S.material==='cheek'?tr('自己的口腔內側（放大）','Your own inner cheek (enlarged)'):tr('水蘊草','Elodea'),L.src[0],L.src[1]+(S.material==='onion'?92:S.material==='cheek'?118:84),fs*.92,{W,maxW:L.id==='wide'?190:250});
    }else if(st<4)sideInset(c,fs);
    if(L.id==='wide'||st>=1&&st<3)tag(c,tr('蓋玻片','Coverslips'),L.box[0],L.box[1]+(L.id==='wide'?50:56),fs*.92,{W,alpha:st===2||st===1?1:.65});
    if(!(st===2&&S.phase!=='cover')&&!S.covered&&!(item&&item.what==='cover')){const [x,y]=L.box;coverGlass(c,[[x-34,y-24],[x+44,y-24],[x+36,y+10],[x-42,y+10]],true);}
    /* 吸水紙 */
    if(S.wick<1&&!S.paperAt&&!(item&&item.what==='paper'))paper(c,L.paper[0]-50,L.paper[1]-8,0);
    if((L.id==='wide'||st===3)&&!S.paperAt&&S.wick<1)tag(c,tr('吸水紙','Absorbent paper'),L.paper[0],L.paper[1]+(L.id==='wide'?40:48),fs*.92,{W,alpha:st===3?1:.65,maxW:260});
    /* 顯微鏡 */
    if(st>=4){c.drawImage(getBake('scope',230,320,scopeSprite),L.scope[0]-110,L.scope[1]-300,230,320);}
    /* 載玻片 */
    if(st>=4){const T=scopeStage(),pos=item&&item.what==='slide'?[item.x,item.y]:S.staged?T:[L.cx,L.cy],d0=Math.hypot(L.cx-T[0],L.cy-T[1]),q=1-clamp((Math.hypot(pos[0]-T[0],pos[1]-T[1])-20)/(d0-60),0,1),s=lerp(1,.21,ease(q));c.save();c.translate(...pos);c.scale(s,s);c.translate(-L.cx,-L.cy);slideSet(c);c.restore();}
    else slideSet(c);
    if(S.phase==='blot'&&S.paperAt){const p=proj(78,8,9);paper(c,p[0],p[1],ease(S.wick));}
    /* 工具 */
    const toolDraw=()=>S.material==='cheek'?toothpick(c,tool.x,tool.y,S.phase==='scrape'?S.scrape*.9:S.phase==='place'?1:S.phase==='stir'?.4*(1-S.flat):0):tweezers(c,tool.x,tool.y,S.grip||S.phase==='place'?0:.9);
    if(S.phase==='place'&&S.material!=='cheek')heldPiece(c);
    if(st<2)toolDraw();
    if(st<2&&tool.home&&(L.id==='wide'||st===1))tag(c,S.material==='cheek'?tr('牙籤（鈍端朝下）','Toothpick (blunt end down)'):tr('鑷子','Tweezers'),L.twz[0]+(L.id==='wide'?74:120),L.twz[1]-(L.id==='wide'?158:-14),fs*.92,{W,alpha:st===1?1:.65,maxW:L.id==='wide'?200:220});
    if((S.phase==='touch'||S.phase==='lower')){const q=coverQuad(),a=proj(q[1][0]-3,0,q[1][2]);coverGlass(c,q);tweezers(c,a[0],a[1],.15,-.5);}
    if(item){if(item.what==='dropper'){const col=item.id==='mb'?'rgba(24,70,180,.9)':'rgba(180,222,234,.75)';const q=S.anim&&S.anim.type==='drip'?S.anim.q:0,p=proj(0,0,10);if(q>0)CD.drip(c,{x:item.x,tipY:item.y,surfY:p[1],q,r:9,col:item.id==='mb'?'rgba(28,78,190,.95)':'rgba(190,230,240,.95)'});CD.draw(c,{x:item.x,y:item.y,len:56,scale:1.02,hw:6,fill:.55-.12*q,col,squeeze:q>0?CD.squeezeAt(q):0});}
      if(item.what==='cover'){const {x,y}=item;coverGlass(c,[[x-70,y-46],[x+72,y-46],[x+78,y+46],[x-76,y+46]],true);}
      if(item.what==='paper')paper(c,item.x,item.y,0);}
    if(S.pop>0){const [x,y]=S.popAt||[0,0];c.save();c.strokeStyle=`rgba(255,236,170,${S.pop})`;c.lineWidth=4;for(let i=0;i<9;i++){const a=i/9*TAU,r=24+(1-S.pop)*34;c.beginPath();c.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.lineTo(x+Math.cos(a)*(r+13),y+Math.sin(a)*(r+13));c.stroke();}c.restore();}
    /* 進度：攤平／刮取 */
    const bar={spread:S.flat,stir:S.flat,scrape:S.scrape,blot:S.paperAt?S.wick:0}[S.phase];
    if(bar>0&&bar<1){const x=S.phase==='scrape'?L.src[0]:L.cx,y=S.phase==='scrape'?L.src[1]-(L.id==='wide'?112:110):L.cy+76;c.fillStyle='rgba(11,26,21,.8)';c.beginPath();c.roundRect(x-70,y-8,140,16,8);c.fill();c.fillStyle='#ffe066';c.beginPath();c.roundRect(x-66,y-4,132*bar,8,4);c.fill();}
    if(!drag&&!S.anim&&!demo)hints(c);
    if(S.phase==='touch'){const e=proj(-75,0,coverQuad()[0][2]),ld=L.id==='wide';tag(c,tr('先碰這一邊','This edge first'),e[0]-(ld?82:88),e[1]-(ld?46:62),fs*.95,{W,col:'#ffe066',maxW:ld?300:170});}
    if(S.phase==='view')eyepiece(c,fs);
    banner(c,fs);
    if(demo&&demo.show){c.save();c.globalAlpha=demo.down?.95:.5;c.fillStyle='rgba(85,233,255,.28)';c.strokeStyle='#55e9ff';c.lineWidth=4;c.beginPath();c.arc(demo.x,demo.y,demo.down?20:27,0,TAU);c.fill();c.stroke();c.restore();}
  }
  function hints(c){
    const F=flapPt(),D=proj(0,0,10);
    if(S.phase==='drop'){const p=blue()?L.mb:L.wa;hint(c,p[0],p[1]-122,L.cx-14,L.cy-34);}
    else if(S.phase==='snap')hint(c,L.src[0]+56,L.src[1]+8,L.src[0]+52,L.src[1]-74);
    else if(S.phase==='peel'||S.phase==='pick'){if(!S.grip)hint(c,tool.x,tool.y,F[0]+12,F[1]-8);else hint(c,tool.x,tool.y,tool.x+80,tool.y-46);}
    else if(S.phase==='scrape')hint(c,tool.x,tool.y,...(S.scrape?[L.src[0]-20,L.src[1]-10]:[L.src[0]+30,L.src[1]-10]));
    else if(S.phase==='place')hint(c,tool.x,tool.y,D[0]+20,D[1]-10);
    else if(S.phase==='spread'||S.phase==='stir'){const a=Math.sin(time*2.4)*34;hint(c,D[0]+a,D[1]-2);}
    else if(S.phase==='cover')hint(c,L.box[0],L.box[1]-6,L.cx+70,L.cy-40);
    else if(S.phase==='touch'){const e=proj(-70,0,coverQuad()[0][2]);hint(c,e[0],e[1],e[0],e[1]+72);}
    else if(S.phase==='lower'){const q=coverQuad(),e=proj(q[1][0]-6,0,q[1][2]);if(S.tilt<.8)hint(c,e[0],e[1],e[0]+26,e[1]+74);else hint(c,e[0],e[1]);}
    else if(S.phase==='blot'&&!S.paperAt)hint(c,L.paper[0]-30,L.paper[1]-8,L.cx+96,L.cy+6);
    else if(S.phase==='stage'){const T=scopeStage();hint(c,L.cx,L.cy,T[0]+28,T[1]);}
  }

  /* ───────── 操作 ───────── */
  const R=r=>Math.max(r,27/scale),near=(x,y,a,r)=>Math.hypot(x-a[0],y-a[1])<R(r);
  const onSlide=(x,y)=>Math.abs(x-L.cx)<235&&y>L.cy-150&&y<L.cy+72;
  function hitTool(x,y){const a=S.material==='cheek'?-.62:-.72,len=190;const dx=x-tool.x,dy=y-tool.y,u=clamp(dx*Math.cos(a)+dy*Math.sin(a),0,len);return Math.hypot(dx-u*Math.cos(a),dy-u*Math.sin(a))<R(30);}
  const canHit=(x,y)=>{ // 手指落點會不會抓到東西（決定要不要擋住頁面捲動）
    if(S.anim)return false;
    switch(S.phase){case 'drop':return ['mb','wa'].some(id=>Math.abs(x-L[id][0])<R(40)&&y>L[id][1]-165&&y<L[id][1]+R(10));
      case 'snap':return near(x,y,L.src,100);
      case 'peel':case 'pick':case 'scrape':return hitTool(x,y)||near(x,y,L.src,100);
      case 'place':return hitTool(x,y)||onSlide(x,y);
      case 'spread':case 'stir':return hitTool(x,y)||onSlide(x,y)||near(x,y,L.box,66);
      case 'cover':return near(x,y,L.box,70);
      case 'touch':case 'lower':return Math.abs(x-L.cx)<190&&y>L.cy-200&&y<L.cy+90;
      case 'blot':return !S.paperAt&&near(x,y,L.paper,70);
      case 'stage':return !S.staged&&onSlide(x,y);}
    return false;};
  function down(x,y){
    if(!canHit(x,y))return false;const ph=S.phase;
    if(ph==='drop'){const id=Math.abs(x-L.mb[0])<Math.abs(x-L.wa[0])?'mb':'wa',p=L[id];item={what:'dropper',id,x:p[0],y:p[1]-12};drag={kind:'item',ox:p[0]-x,oy:p[1]-12-y};note(null);}
    else if(ph==='snap')drag={kind:'snap',x,y,s:S.snap};
    else if(ph==='touch'){drag={kind:'touch',y,q:S.hover};S.touchMode=x<L.cx-14?'left':'flat';}
    else if(ph==='lower')drag={kind:'lower',y,q:S.tilt};
    else if(ph==='stage'){item={what:'slide',x:L.cx,y:L.cy};drag={kind:'item',ox:L.cx-x,oy:L.cy-y};}
    else if(ph==='blot'){item={what:'paper',x:L.paper[0]-50,y:L.paper[1]-8};drag={kind:'item',ox:item.x-x,oy:item.y-y};}
    else if(ph==='cover'||((ph==='spread'||ph==='stir')&&near(x,y,L.box,66)&&!hitTool(x,y))){if(ph!=='cover'){const f=S.flat;go('cover');if(f<.9)note(...(S.material==='cheek'?['還沒攪散就蓋上：等一下看看細胞會怎樣。','Covering before stirring: watch what happens to the cells.']:['還有皺摺就蓋上：等一下在低倍看看會怎樣。','Covering while folded: see what it looks like at low power.']));}item={what:'cover',x:L.box[0],y:L.box[1]-6};drag={kind:'item',ox:item.x-x,oy:item.y-y};}
    else{const on=hitTool(x,y);drag={kind:'tool',ox:on?tool.tx-x:0,oy:on?tool.ty-y:0,px:x,py:y,pt:time};tool.home=false;if(!on){tool.tx=x;tool.ty=y;}}
    return true;
  }
  function move(x,y){
    if(!drag)return;x=clamp(x,4,L.W-4);y=clamp(y,4,L.H-4);
    if(drag.kind==='item'){item.x=x+drag.ox;item.y=y+drag.oy;
      if(item.what==='cover'&&Math.abs(item.x-L.cx)<62&&Math.abs(item.y-(L.cy-46))<72){item=null;drag=null;const n=S.note;S.hover=0;S.touchMode=null;go('touch');if(n)S.note=n;change();}
      else if(item.what==='paper'){const p=proj(78,8,9);if(Math.abs(item.x-p[0])<42&&Math.abs(item.y-p[1])<60){item=null;drag=null;S.paperAt=true;change();}}
      return;}
    if(drag.kind==='snap'){S.snap=clamp(drag.s+Math.hypot(x-drag.x,y-drag.y)/88,0,1);if(S.snap>=1){S.pop=1;S.popAt=[L.src[0]+2,L.src[1]-10];drag=null;go('peel');}return;}
    if(drag.kind==='touch'){S.hover=clamp((y-drag.y)/62,0,1);if(S.hover>=1){drag=null;if(S.touchMode==='flat')slam();else{S.tilt=0;S.front=.0;S.lowerTime=0;go('lower');}}return;}
    if(drag.kind==='lower'){const q=clamp(drag.q+(y-drag.y)/104,0,1);if(q>S.tilt)S.tilt=q;else{drag.y=y;drag.q=S.tilt;}if(S.tilt>=1){drag=null;landed(S.lowerTime<.55?3:0);}return;}
    if(drag.kind==='tool'){
      const nx=x+drag.ox,ny=y+drag.oy,d=Math.hypot(x-drag.px,y-drag.py),dt=Math.max(.008,time-drag.pt),v=d/dt;tool.tx=clamp(nx,6,L.W-6);tool.ty=clamp(ny,20,L.H-6);drag.px=x;drag.py=y;drag.pt=time;
      const F=flapPt();
      if((S.phase==='peel'||S.phase==='pick')){if(!S.grip){if(Math.hypot(tool.tx-F[0]-8,tool.ty-F[1]+6)<R(30)){S.grip=true;change();}}else if(Math.hypot(tool.tx-F[0],tool.ty-F[1])>(S.phase==='peel'?118:84)){S.grip=false;S.pop=1;S.popAt=[F[0],F[1]];go('place');}}
      else if(S.phase==='scrape'){if(Math.hypot(tool.tx-L.src[0],tool.ty-L.src[1]+6)<94){S.scrape=clamp(S.scrape+Math.min(d,30)/330,0,1);if(v>2600&&d>40&&!S.note)note('輕輕刮就好，不要弄傷口腔。','Rub gently; do not hurt the inside of your mouth.',true);if(S.scrape>=1)go('place');}}
      else if(S.phase==='spread'||S.phase==='stir'){const p=proj(0,0,10);if(Math.hypot((tool.tx-p[0])/82,(tool.ty-p[1])/56)<1){S.flat=clamp(S.flat+Math.min(d,30)/(S.phase==='stir'?420:340),0,1);if(S.flat>=1){drag=null;S.pop=1;S.popAt=p;go('cover');}}}
    }
  }
  function up(){
    if(!drag)return;const kind=drag.kind;drag=null;
    if(kind==='snap'){if(S.snap<1)S.snap=Math.min(S.snap,.4);return;}
    if(kind==='touch'){if(S.hover<1)S.anim={type:'spring',q:0,from:S.hover};return;}
    if(kind==='item'&&item){
      if(item.what==='dropper'){
        const right=item.id===(blue()?'mb':'wa'),over=onSlide(item.x,item.y);
        if(!over){note(null);sendHome();}
        else if(!right){note(...(blue()?['這裡要用亞甲藍，才容易看清細胞核。換一支滴管。','Use methylene blue here so the nuclei show clearly. Switch droppers.']:['水蘊草用清水，才看得到葉綠體原本的綠色。換一支滴管。','Use water for Elodea to keep its natural green chloroplasts. Switch droppers.']),true);sendHome();}
        else if(Math.abs(item.x-L.cx)>58){note('偏了，液滴要滴在載玻片中央。','Off center. The drop belongs in the middle of the slide.',true);sendHome();}
        else S.anim={type:'drip',q:0,fx:item.x,fy:item.y};
      }else if(item.what==='slide'){const T=scopeStage();if(Math.hypot(item.x-T[0],item.y-T[1])<R(80)){item=null;S.staged=true;S.view=0;S.focus=0;go('view');}else sendHome();}
      else sendHome();
      return;}
    if(kind==='tool'){const p=proj(0,0,10);
      if(S.phase==='place'){if(Math.abs(tool.tx-p[0])<92&&Math.abs(tool.ty-p[1])<62){S.placed=true;S.flat=0;S.stain=0;go(S.material==='cheek'?'stir':'spread');}else if(onSlide(tool.tx,tool.ty))note('要放進中央的液滴裡。','Put it into the drop at the center.',true);}
      else if((S.phase==='peel'||S.phase==='pick'||S.phase==='scrape')&&!S.grip&&tool.ty>0){/* 留在原地，方便接著拿 */}
    }
  }
  function sendHome(){const h={dropper:()=>[L[item.id][0],L[item.id][1]-12],cover:()=>[L.box[0],L.box[1]-6],paper:()=>[L.paper[0]-50,L.paper[1]-8],slide:()=>[L.cx,L.cy]}[item.what]();S.anim={type:'home',q:0,fx:item.x,fy:item.y,tx:h[0],ty:h[1]};}
  function landed(n){S.covered=true;S.tilt=1;S.excess=1;S.wick=0;S.paperAt=null;S.bubbles=n;S.bubbleKind=n?'fast':'';go('blot');if(n)note('放得太快，有空氣來不及跑出去。可以重放，也可以繼續看看。','Lowered too fast; some air was trapped. Redo it, or continue and see.',true);}
  function slam(){S.covered=true;S.excess=1;S.wick=0;S.paperAt=null;S.bubbles=8;S.bubbleKind='flat';S.pop=1;S.popAt=proj(0,0,10);go('blot');note('直接平放可能包住空氣；圓圈示意氣泡，不是細胞。可以重放，也可以繼續看看。','Dropping flat can trap air. The circles represent bubbles, not cells. Redo it, or continue and see.',true);}
  function animate(dt){
    const a=S.anim;if(!a)return;
    if(a.type==='drip'){a.t=(a.t||0)+dt;const al=clamp(a.t/.3,0,1);if(item){item.x=lerp(a.fx,L.cx,ease(al));item.y=lerp(a.fy,L.cy-78,ease(al));}if(al>=1)a.q=clamp((a.t-.3)/1.35,0,1);S.liquid=ease(seg(a.q,CD.SPLASH,.98));if(a.q>=1){S.liquid=1;S.anim=null;go(FIRST[S.material]);if(item)sendHome();}}
    else if(a.type==='home'){a.q=Math.min(1,a.q+dt/.4);const e=ease(a.q);if(item){item.x=lerp(a.fx,a.tx,e);item.y=lerp(a.fy,a.ty,e);}if(a.q>=1){item=null;S.anim=null;change();}}
    else if(a.type==='spring'){a.q=Math.min(1,a.q+dt/.25);S.hover=a.from*(1-ease(a.q));if(a.q>=1){S.anim=null;S.touchMode=null;}}
    else if(a.type==='flat'){a.q=Math.min(1,a.q+dt/.5);S.touchMode='flat';S.hover=a.q*a.q;if(a.q>=1){S.anim=null;S.hover=1;slam();}}
  }
  function tick(dt){
    if(paused)dt=0;time+=dt;if(demo&&dt)runDemo(dt);animate(dt);
    if(tool.home){const h=toolHome();tool.tx=h[0];tool.ty=h[1];}
    const m=1-Math.exp(-dt*(drag?26:9));tool.x+=(tool.tx-tool.x)*m;tool.y+=(tool.ty-tool.y)*m;
    if(S.pop>0)S.pop=Math.max(0,S.pop-dt*2.2);
    if(S.placed&&blue()&&S.stain<1)S.stain=Math.min(1,S.stain+dt/2.4);
    if(drag&&drag.kind==='lower')S.lowerTime+=dt;
    if(S.phase==='lower'){const w=ease(S.tilt);S.front+=(w-S.front)*(1-Math.exp(-dt*9));}
    if(S.phase==='blot'&&S.paperAt){S.wick=Math.min(1,S.wick+dt/1.9);if(S.wick>=1){S.paperAt=null;S.excess=0;const n=S.bubbles;go('stage');if(n)note('多餘的液體吸走了，但氣泡還在。','The extra liquid is gone, but the bubbles remain.');}}
    if(S.phase==='view'){if(S.view<1)S.view=Math.min(1,S.view+dt/.7);else if(S.focus<1){S.focus=Math.min(1,S.focus+dt/1.7);if(S.focus>=1)change();}}
    draw();
  }
  const pt=e=>{const r=cv.getBoundingClientRect();return [(e.clientX-r.left)*L.W/r.width,(e.clientY-r.top)*L.H/r.height];};
  cv.addEventListener('touchstart',e=>{const t=e.changedTouches[0];if(!saved&&canHit(...pt(t)))e.preventDefault();},{passive:false}); // 抓到東西才擋捲動
  cv.addEventListener('touchmove',e=>{if(drag&&!demo)e.preventDefault();},{passive:false});
  cv.addEventListener('pointerdown',e=>{if(saved||pointerId!==null||(e.pointerType==='mouse'&&e.button!==0))return;if(down(...pt(e))){pointerId=e.pointerId;try{cv.setPointerCapture(e.pointerId);}catch{}if(e.pointerType==='mouse')e.preventDefault();}});
  cv.addEventListener('pointermove',e=>{if(e.pointerId===pointerId)move(...pt(e));else if(e.pointerType==='mouse'&&!saved)cv.style.cursor=canHit(...pt(e))?'grab':'default';});
  for(const n of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(n,e=>{if(e.pointerId===pointerId){pointerId=null;up();}});

  /* ───────── 老師示範：走和學生相同的拖曳 ───────── */
  function runDemo(dt){
    if(!demo.q.length){demo.show=false;demo=null;return;}
    let a=demo.q[0];if(typeof a==='function'){demo.q.shift();const more=a();if(more)demo.q.unshift(...more);return;}
    a.t=(a.t||0)+dt;
    if(a.wait){demo.show=false;if(a.t>=a.wait&&!S.anim)demo.q.shift();return;}
    if(a.down){if(S.anim)return;demo.show=true;demo.down=true;[demo.x,demo.y]=a.down;down(demo.x,demo.y);demo.q.shift();return;}
    if(a.to){if(!a.from)a.from=[demo.x,demo.y];const q=ease(a.t/a.sec);demo.x=lerp(a.from[0],a.to[0],q);demo.y=lerp(a.from[1],a.to[1],q);if(drag)move(demo.x,demo.y);if(a.t>=a.sec)demo.q.shift();return;}
    if(a.up){demo.down=false;up();demo.q.shift();}
  }
  const dn=(x,y)=>({down:[x,y]}),to=(x,y,sec)=>({to:[x,y],sec}),UP={up:1},wt=s=>({wait:s});
  const rub=(p,rx,ry,n)=>Array.from({length:n},(_,i)=>to(p[0]+(i%2?-rx:rx),p[1]+(i%3-1)*ry,.34));
  const SCRIPT=[
    ()=>{const p=blue()?L.mb:L.wa,gy=p[1]-116;return [dn(p[0],gy),to(L.cx,L.cy-184,1.4),{...UP},wt(1.8)];},
    ()=>{const out=[],F=flapPt(),D=proj(0,0,10);
      if(S.material==='onion')out.push(dn(L.src[0]+56,L.src[1]+8),to(L.src[0]+52,L.src[1]-86,1.1),{...UP},wt(.5));
      out.push(()=>{const T=[tool.tx,tool.ty];return S.material==='cheek'?[dn(...T),to(L.src[0],L.src[1]-10,1),...rub([L.src[0]-6,L.src[1]-10],44,14,9),to(D[0],D[1],1),{...UP},wt(.4)]:[dn(...T),to(F[0]+8,F[1]-6,1),wt(.3),to(F[0]+130,F[1]-60,1.4),to(D[0]+4,D[1]-4,1.1),{...UP},wt(.5)];});
      out.push(()=>[dn(D[0]-10,D[1]),...rub(D,40,10,7),{...UP},wt(.2)]);return out;},
    ()=>[dn(L.box[0],L.box[1]-6),to(L.cx,L.cy-50,1.2),{...UP},wt(.7),()=>{const e=proj(-68,0,77);return [dn(e[0],e[1]),to(e[0],e[1]+66,1.1),{...UP},wt(.6)];},()=>{const q=coverQuad(),e=proj(q[1][0]-6,0,q[1][2]);return [dn(e[0],e[1]),to(e[0]+30,e[1]+110,2.6),{...UP},wt(.2)];}],
    ()=>[dn(L.paper[0]-30,L.paper[1]-8),to(L.cx+104,L.cy+8,1.3),{...UP},wt(2)],
    ()=>{const T=scopeStage();return [dn(L.cx,L.cy),to(T[0],T[1],1.5),{...UP}];}
  ];
  function play(n){if(!demo)demo={q:[],x:L.cx,y:L.cy,show:false,down:false};const add=()=>SCRIPT[n]();demo.q.push(add);}
  const clearAct=()=>{drag=null;item=null;demo=null;pointerId=null;S.anim=null;const h=toolHome();Object.assign(tool,{tx:h[0],ty:h[1],home:true});};
  const settle=()=>{if(S.phase==='place'){const p=proj(150,-60,40);Object.assign(tool,{x:p[0],y:p[1],tx:p[0],ty:p[1],home:false});}};
  const api={
    tick,draw,
    get state(){return S;},get step(){return STEP[S.phase];},get layout(){return L;},
    get canFlat(){return (S.phase==='cover'||S.phase==='touch')&&!S.anim;},get canRedo(){return S.covered&&S.bubbles>0&&!S.anim&&!item;},
    set(material){clearAct();S=fresh(material);field=null;const h=toolHome();tool.x=h[0];tool.y=h[1];change();draw();},
    reset(){api.set(S.material);},
    flat(){if(!api.canFlat)return;drag=null;item=null;pointerId=null;if(S.phase==='cover')go('touch');S.hover=0;S.touchMode='flat';S.anim={type:'flat',q:0};change();},
    redo(){if(!api.canRedo)return;drag=null;S.covered=false;S.bubbles=0;S.staged=false;S.view=S.focus=0;S.wick=0;S.excess=0;S.paperAt=null;S.hover=0;S.touchMode=null;S.tilt=0;go('touch');},
    cancel(){if(pointerId!==null){pointerId=null;up();}if(S.anim){for(let i=0;i<60&&S.anim;i++)animate(.1);}},
    beginTeach(){if(!saved){api.cancel();saved=S;}paused=false;clearAct();S=fresh('onion');field=null;const h=toolHome();tool.x=h[0];tool.y=h[1];change();},
    endTeach(){if(!saved)return;clearAct();S=saved;S.anim=null;saved=null;paused=false;field=null;settle();change();draw();},
    teach(n){play(n);},
    teachFlat(){if(!saved)return;demo=null;clearAct();Object.assign(S,fresh('onion'),{phase:'touch',liquid:1,placed:true,flat:1,stain:1});change();demo={q:[wt(1.4),()=>{const e=proj(30,0,77);return [dn(e[0],e[1]),to(e[0],e[1]+70,.35),{...UP}];},wt(3),()=>{S.wick=1;S.excess=0;S.staged=true;S.view=S.focus=0;go('view');}],x:L.cx,y:L.cy-60,show:false,down:false};},
    pause(v){paused=!!v;},get teaching(){return !!saved;},get busy(){return !!demo;}
  };
  const h=toolHome();tool.x=h[0];tool.y=h[1];
  return api;
}
root.CellsMount={create,STEP};
})(window);
