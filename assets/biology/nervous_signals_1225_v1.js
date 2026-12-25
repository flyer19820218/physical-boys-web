/* 神經訊息：刺激到反應 · 六個分頁動畫重畫，2026-12-25。
 * 分頁、控制項、說明文字、題庫、步驟時間與判定邏輯沿用 nervous_signals_1014_v1.js（舊檔保留）；只重畫畫面。
 * 主角圖片取自生物圖庫（*_ai_*，老師用 Gemini 生成），放大窗與剖面由 coordination_art_1225_v1.js 的工具手繪。
 * 反應時間的手沿用 ruler_hands_1017_v1.js（老師提供的線稿）；水盆的手用 assets/hands/hands_1128_v1/open_palm.png。
 * 時間、大小與路徑都是教學示意，不是實測。
 */
(()=>{'use strict';
const B=window.LivingBook,D=B.D,A=window.CoordArt,P=(zh,en)=>[zh,en];
const C=A.C,TAU=Math.PI*2,{clamp,mix,mod,smooth,rgba,tint,rng,fade}=A;
const choice=(label,key,items)=>({label,items:items.map(([value,text])=>({key,value,label:text}))});
const stepControls=names=>choice(P('訊息位置','Signal position'),'step',[[-1,P('連續觀察','Continuous')],...names.map((p,i)=>[i,p])]);
const wash=(c,stops,x0,y0,x1,y1)=>{const g=c.createLinearGradient(x0,y0,x1,y1);stops.forEach(([p,col])=>g.addColorStop(p,col));return g;};
const stroke=(c,pts,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.lineCap=c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.stroke();};
const EL=(c,x,y,rx,ry,fill,rot=0)=>{c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.fill();};

// ── Tab 1: stimuli and receptors ───────────────────────────────────────────
const senses=[
 {name:P('眼','Eye'),stim:P('光','Light'),rec:P('視網膜受器','Retinal receptors'),loc:P('視網膜上的受器接收光刺激。眼是感覺器官，受器不是整顆眼睛。','Receptors in the retina detect light. The eye is a sense organ; receptors are not the entire eye.')},
 {name:P('耳','Ear'),stim:P('聲音','Sound'),rec:P('內耳受器','Inner-ear receptors'),loc:P('聲波使耳內構造振動，內耳的受器接收刺激，再傳送神經訊息。','Sound causes vibrations. Receptors in the inner ear detect them and send nerve signals.')},
 {name:P('鼻','Nose'),stim:P('氣味','Odour'),rec:P('嗅覺受器','Smell receptors'),loc:P('鼻腔上方嗅黏膜中的受器，接收氣味物質的化學刺激。','Receptors in the olfactory lining at the top of the nasal cavity detect odour chemicals.')},
 {name:P('舌','Tongue'),stim:P('味道','Taste'),rec:P('味蕾受器','Taste-bud receptors'),loc:P('味蕾中的受器接收溶在唾液中的物質，不是舌頭每個部位只能感覺一種味道。','Taste-bud receptors detect substances dissolved in saliva. Tongue regions are not restricted to single tastes.')},
 {name:P('皮膚','Skin'),stim:P('溫度、觸碰與壓力','Heat, touch, pressure'),node:P('冷熱觸壓','Heat, touch'),rec:P('皮膚受器','Skin receptors'),loc:P('皮膚中有不同的受器，能接收溫度、碰觸、壓力及傷害等刺激。','Different skin receptors detect temperature, touch, pressure and potentially damaging stimuli.')}
];
const TILES=[[24,62,202,146],[236,62,202,146],[24,218,202,146],[236,218,202,146],[24,374,414,110]];
const TILE_PIC=[['brain_reflex_ai_1018/eye_bright.png',[70,85,860,560]],['human_ai_1021/ear_free.png',[34,52,392,283]],['human_ai_1021/dimples_no.png',[150,22,268,172]],['human_ai_1021/tongue_flat.png',[95,150,370,330]],['responses_ai_1018/painting_hands.jpg',[545,95,560,230]]];
const TILE_BOX=[[92,88,66,66],[300,100,62,62],[91,250,68,58],[298,285,46,42],[112,404,62,44]];
const WIN=[452,62,484,326],BRAIN=[884,112];
function tile(c,i,sel){
  const [x,y,w,h]=TILES[i],q=senses[i],[file,crop]=TILE_PIC[i];
  A.still(c,'tile'+i,[x,y,w,h],k=>{
    k.beginPath();k.roundRect(x,y,w,h,14);k.clip();k.fillStyle=wash(k,[[0,'#24493f'],[1,'#15302a']],0,y,0,y+h);k.fillRect(x,y,w,h);
    if(i===4){A.pic(k,file,[x,y,206,h],{crop,fit:'cover'});k.fillStyle=wash(k,[[0,'rgba(24,53,46,0)'],[1,'#1b3a32']],x+140,0,x+206,0);k.fillRect(x+140,y,68,h);}
    else A.pic(k,file,[x,y,w,h],{crop,fit:'cover'});
  },[file]);
  c.save();c.beginPath();c.roundRect(x,y,w,h,14);if(sel){c.shadowColor=rgba(C.yellow,.6);c.shadowBlur=16;}c.strokeStyle=sel?C.yellow:C.edge;c.lineWidth=sel?4:2;c.stroke();c.restore();
  D.hit(x,y,w,h,'sense',i);
  if(i<4){const str=D.tr(q.name)+D.tr(P('：',': '))+D.tr(q.stim);A.tag(c,str,x+w/2,y+h-41,sel?C.yellow:C.white,{center:true});}
  else{A.text(c,q.name,x+212,y+38,24,sel?C.yellow:C.white);A.wrap(c,q.stim,x+212,y+70,196,22,C.yellow);}
}
// One shared clock for every sense, so the four cards under the picture light up
// exactly when the picture reaches that step: stimulus → receptor → nerve signal → brain.
const SENSE_PERIOD=4.8,SENSE_AT=[0,.3,.5,.8];
function senseCycle(t){const u=mod(t/SENSE_PERIOD);return{u,stage:u<SENSE_AT[1]?0:u<SENSE_AT[2]?1:u<SENSE_AT[3]?2:3};}
const stimulusFade=u=>u<SENSE_AT[1]?1:clamp(1-(u-SENSE_AT[1])/.12);   // stimulus shown in step 1, then fades
const receptorOn=u=>u>=SENSE_AT[1];
const nerveProgress=u=>(u-SENSE_AT[2])/(SENSE_AT[3]-SENSE_AT[2]);      // 0→1 only during step 3
const stain=(c,seed,cols)=>A.tissue(c,WIN,cols,seed);
const nervePath=pts=>A.curve(pts,3);
const cable=(c,path,w=13,w2=w*.75)=>A.tube(c,path,w,w2,A.PAL.nerve,{edge:A.EDGE.nerve,shadow:'rgba(10,8,4,.6)'});
// 1a · the eyeball in section
const EY=[672,238],ER=106,FOV=.07;
const eyePt=(a,r)=>[EY[0]+Math.cos(a)*r,EY[1]+Math.sin(a)*r];
const N_EYE=nervePath([eyePt(FOV,ER-15),eyePt(.2,ER-9),eyePt(.31,ER-1),[800,288],[838,278],[866,226],[882,162],[886,128]]);
const RODS=Array.from({length:41},(_,i)=>mix(-1.2,1.28,i/40));
function eyeStill(c){
  stain(c,3,['#1c4038','#27382c','#1b2720']);
  // fat and muscle of the orbit behind the eyeball
  const back=c.createRadialGradient(EY[0]+60,EY[1],60,EY[0]+60,EY[1],230);back.addColorStop(0,'#c98a6a');back.addColorStop(.6,'#7a4636');back.addColorStop(1,'rgba(60,34,28,0)');c.fillStyle=back;c.fillRect(452,62,490,330);
  const rand=rng(5);for(let i=0;i<80;i++){const x=752+rand()*190,y=140+rand()*250;if(Math.hypot(x-EY[0],y-EY[1])<ER+12)continue;const r=6+rand()*8;A.cell(c,A.blob(x,y,r,r*.85,rand,{n:8}),{light:'#ffeab0',mid:'#e8bd62',dark:'#a8742c',edge:'#7a4d1a',rim:'#fbe2a0',wall:.7,gloss:.3});}
  for(const s of [-1,1])A.tube(c,A.curve([[944,EY[1]+s*92],[830,EY[1]+s*124],[760,EY[1]+s*116],[700,EY[1]+s*(ER-1)]]),34,14,A.ramp('#6d1f1d','#c2524a','#f3a898',9),{edge:'#3d0f0e',shadow:'rgba(0,0,0,.5)'});
  cable(c,N_EYE.slice(8),22,13);
  // the wall: sclera, choroid, retina; the front is the clear cornea
  c.save();c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=20;c.shadowOffsetY=8;EL(c,...EY,ER+5,ER+5,'#d9cdb8');c.restore();
  const wall=c.createRadialGradient(EY[0]-20,EY[1]-30,ER*.75,...EY,ER+7);wall.addColorStop(0,'#fffdf4');wall.addColorStop(.7,'#efe6d2');wall.addColorStop(1,'#b8a88c');EL(c,...EY,ER+6,ER+6,wall);
  EL(c,...EY,ER-5,ER-5,'#8c2f2a');
  const cg=c.createRadialGradient(EY[0]+20,EY[1]-20,ER*.8,...EY,ER-9);cg.addColorStop(0,'#fbd0a0');cg.addColorStop(1,'#d98a5c');EL(c,...EY,ER-9,ER-9,cg);
  const vit=c.createRadialGradient(EY[0]-34,EY[1]-44,8,EY[0],EY[1],ER);vit.addColorStop(0,'#eef8f5');vit.addColorStop(.55,'#b5d2d2');vit.addColorStop(1,'#5f8b90');EL(c,...EY,ER-23,ER-23,vit);
  // fine blood vessels on the inner surface
  c.save();c.beginPath();c.arc(...EY,ER-23,0,TAU);c.clip();for(const s of [-1,1])for(let j=0;j<3;j++){const a0=.31,pts=[];for(let k=0;k<=12;k++)pts.push(eyePt(a0+s*(.12+j*.05)*k,ER-25-Math.sin(k*.5+j)*3-j*5));stroke(c,pts,'rgba(176,44,44,.5)',2.2-j*.5);}c.restore();
  // cornea and front chamber
  const cx=EY[0]-78,cr=60,p=new Path2D();p.arc(cx,EY[1],cr,Math.PI-1.12,Math.PI+1.12);p.lineTo(604,EY[1]-56);p.lineTo(604,EY[1]+56);p.closePath();
  
  const aq=c.createLinearGradient(cx-cr,0,cx,0);aq.addColorStop(0,'#d9f3f7');aq.addColorStop(1,'#7fb4be');c.fillStyle=aq;c.fill(p);
  for(const [col,w] of [['#5d8f9b',9],['#c5ebf2',6],['rgba(255,255,255,.8)',1.6]]){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.arc(cx,EY[1],cr+1,Math.PI-1.1,Math.PI+1.1);c.stroke();}
  // iris (cut in two), ciliary body and the lens hung on fine threads
  for(const s of [-1,1]){const Y=v=>EY[1]+s*v;
    A.tube(c,A.curve([[600,Y(62)],[592,Y(44)],[588,Y(22)]]),17,8,A.ramp('#4a2510','#a4642c','#f0be78',9),{edge:'#2c1406'});
    A.tube(c,A.curve([[612,Y(74)],[620,Y(62)],[618,Y(50)]]),24,9,A.ramp('#4d1a18','#a34a3c','#e9a58c',8),{edge:'#2c0c0a'});
    for(let i=0;i<6;i++)stroke(c,[[617+i,Y(51)],[604+i*4,Y(36-Math.abs(i-2)*1.2)]],'rgba(250,244,220,.75)',1);}
  const lg=c.createRadialGradient(604,226,3,612,238,42);lg.addColorStop(0,'#ffffff');lg.addColorStop(.5,'#dcecc9');lg.addColorStop(1,'#93b39a');
  c.save();c.shadowColor='rgba(12,34,34,.6)';c.shadowBlur=10;c.fillStyle=lg;c.beginPath();c.moveTo(612,198);c.quadraticCurveTo(584,238,612,278);c.quadraticCurveTo(646,238,612,198);c.fill();c.restore();
  for(const k of [.72,.45]){c.strokeStyle='rgba(255,255,255,.55)';c.lineWidth=1.2;c.beginPath();c.ellipse(613,238,15*k*1.1,38*k,0,0,TAU);c.stroke();}c.strokeStyle='#6d8c74';c.lineWidth=1.6;c.beginPath();c.moveTo(612,198);c.quadraticCurveTo(584,238,612,278);c.quadraticCurveTo(646,238,612,198);c.stroke();
  rods(c,false);
}
function rods(c,on){for(const a of RODS){if(Math.abs(a-.31)<.045)continue;const p=eyePt(a,ER-24),q=eyePt(a,ER-11);A.tube(c,A.even([p,q],2),5.4,3.6,on?A.PAL.lit:A.ramp('#7a3f1e','#f0a25e','#fff0d0',6),{edge:on?A.EDGE.lit:'#4d230c',edgeW:.8});}}
function zoomEye(c,t){
  A.still(c,'zEye',WIN,eyeStill);const {u}=senseCycle(t);
  // a glowing lamp: rays spread, then the lens gathers them on the retina
  const S=[490,238],F=eyePt(FOV,ER-24);A.glow(c,...S,52,C.yellow,.75+.08*Math.sin(t*5));A.sphere(c,...S,17,'#ffe36b');
  c.save();c.globalCompositeOperation='screen';c.globalAlpha=.34;c.fillStyle='#ffe978';c.beginPath();c.moveTo(...S);c.lineTo(608,216);c.lineTo(...F);c.lineTo(608,260);c.closePath();c.fill();c.restore();
  for(const dy of [-20,0,20]){const r=A.even([S,[550,238+dy*.62],[610,238+dy],F],3);stroke(c,r,'rgba(255,226,92,.9)',2.6);if(u<SENSE_AT[2]){const v=Math.min(1,u/SENSE_AT[1]);A.glow(c,...A.at(r,v),13,C.yellow,.9);A.sphere(c,...A.at(r,v),4.5,'#ffe978');}}
  if(receptorOn(u))fade(c,smooth((u-SENSE_AT[1])/.05),()=>{A.still(c,'zEyeOn',WIN,k=>rods(k,true));A.glow(c,...F,30,C.cyan,.6);});
  A.pulse(c,N_EYE,nerveProgress(u),8);
}
// 1b · outer, middle and inner ear
const COCH=[800,262];
const SPIRAL=(()=>{const p=[];for(let i=0;i<=110;i++){const u=i/110,a=2.75+u*TAU*2.3,r=mix(52,7,Math.pow(u,.85));p.push([COCH[0]+Math.cos(a)*r,COCH[1]+Math.sin(a)*r*.92]);}return A.curve(p,2);})();
const N_EAR=nervePath([[806,262],[828,246],[850,214],[870,172],[884,132]]);
const canalY=x=>250-Math.sin(clamp((x-500)/170)*Math.PI)*12;
function earStill(c){
  const rand=rng(8);stain(c,4,['#1d3f38','#1c332c','#17251f']);
  // temporal bone, spongy inside
  const bone=A.closed([[566,48],[700,54],[960,40],[960,410],[720,404],[590,400],[552,350],[566,300],[560,220],[548,130]]);
  c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=16;c.fillStyle=wash(c,[[0,'#f3e6c6'],[.5,'#e2cb9c'],[1,'#b2935f']],560,62,900,390);c.fill(bone);c.restore();
  c.save();c.clip(bone);for(let i=0;i<150;i++){const x=570+rand()*380,y=62+rand()*330;if(y>150&&y<326&&x>560)continue;const r=3+rand()*6;const pts=A.blob(x,y,r*1.2,r,rand,{n:7,j:.2});c.fillStyle='#8a6a40';c.fill(A.closed(pts));c.save();c.translate(1.2,1.6);c.fillStyle='#b8945c';c.fill(A.shrink(pts,.7));c.restore();}c.restore();
  // skin and cartilage of the outer ear
  const flesh=A.closed([[474,96],[506,86],[556,104],[592,150],[600,212],[600,226],[540,222],[508,212],[492,176],[474,150]]),low=A.closed([[600,272],[600,330],[584,388],[548,404],[506,388],[482,340],[484,302],[506,284],[545,276]]);
  for(const f of [flesh,low]){c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=14;c.shadowOffsetY=5;c.fillStyle=wash(c,[[0,'#ffe2c8'],[.5,'#eeb18c'],[1,'#b87351']],470,90,610,400);c.fill(f);c.restore();c.save();c.clip(f);c.strokeStyle='rgba(120,56,34,.35)';c.lineWidth=16;c.stroke(f);A.speckle(c,470,80,140,330,220,['rgba(255,240,222,.3)','rgba(140,70,46,.2)'],rand,1.2);c.restore();c.strokeStyle='#8a4a30';c.lineWidth=2;c.stroke(f);}
  A.tube(c,A.curve([[500,120],[532,128],[560,166],[570,206]]),22,12,A.ramp('#8fa3a4','#cfdedd','#fdffff',8),{edge:'#6d7f80'});
  // ear canal
  const canal=A.curve(Array.from({length:9},(_,i)=>{const x=mix(486,660,i/8);return[x,canalY(x)];}));
  A.tube(c,canal,64,54,['#8a4a34','#d99a78'],{edge:'#5c2c1c'});A.mass(c,[{path:canal,w0:50,w1:42}],[],['#4b241a','#3a1c16','#2c1512']);
  // middle-ear cavity
  const cav=A.closed([[664,206],[700,186],[744,196],[764,232],[758,274],[722,298],[682,292],[664,276]]);c.fillStyle='#c98a78';c.save();c.lineWidth=9;c.strokeStyle='#d9a08c';c.stroke(cav);c.restore();c.fillStyle=wash(c,[[0,'#4a2320'],[1,'#7a3f38']],0,190,0,300);c.fill(cav);
  // cochlea: one tapering tube wound up like a snail shell
  c.save();c.shadowColor='rgba(40,20,10,.7)';c.shadowBlur=14;c.shadowOffsetY=6;EL(c,...COCH,60,56,'#7d3f3a');c.restore();
  A.tube(c,A.curve([[790,212],[776,186],[798,166],[820,180],[812,212]]),12,12,A.ramp('#7a3838','#d98a80','#ffe0d2',9),{edge:'#4a1e1e',cap:true});
  A.tube(c,A.curve([[772,232],[748,206],[752,176],[776,176],[792,206]]),12,12,A.ramp('#7a3838','#d98a80','#ffe0d2',9),{edge:'#4a1e1e',cap:true});
  cable(c,N_EAR,17,12);
  for(let i=0;i<9;i++){const p=A.at(SPIRAL,.06+i*.09);stroke(c,[p,[mix(p[0],COCH[0],.6),mix(p[1],COCH[1],.6)]],'rgba(236,194,87,.7)',2);}
  A.tube(c,SPIRAL,27,9,A.ramp('#7a3838','#dc8f84','#ffe6d8',11),{edge:'#4a1e1e',cap:true});
}
const HAIR=Array.from({length:26},(_,i)=>A.at(SPIRAL,.03+i/26*.93));
function zoomEar(c,t){
  A.still(c,'zEar',WIN,earStill);const {u}=senseCycle(t),k=stimulusFade(u),v=Math.sin(t*22)*2.4*k;
  c.save();c.beginPath();c.rect(456,212,206,72);c.clip();for(let i=0;i<5;i++){const w=mod(t*.42+i/5),x=mix(452,650,w),r=26;c.strokeStyle=rgba(C.yellow,k*.95*smooth(w/.12)*(1-w*.45));c.lineWidth=4;c.beginPath();c.arc(x-14,canalY(x),r,-.72,.72);c.stroke();}c.restore();
  // eardrum and the three small bones move together
  const drum=[[662+v*.2,224],[671+v,250],[660+v*.2,276]];A.tube(c,A.curve(drum),7,7,A.ramp('#9a5c50','#f0b9a4','#fff4e6',6),{edge:'#5c2c24',cap:true});
  const B2=A.ramp('#9c8152','#eadab0','#fffdf0',8),O={edge:'#5f4a26',shadow:'rgba(20,8,6,.5)',cap:true};
  A.tube(c,A.curve([[674+v,254],[684+v,232],[692+v,214]]),7,15,B2,O);A.tube(c,A.curve([[692+v,212],[712+v,216],[724+v,238]]),15,6,B2,O);
  for(const s of [-1,1])A.tube(c,A.curve([[727+v,242],[738+v,242+s*8],[752+v,242+s*7]]),4.5,4,B2,{edge:'#5f4a26',cap:true});A.tube(c,A.even([[754+v,231],[754+v,254]]),6,6,B2,O);
  const on=receptorOn(u);HAIR.forEach((p,i)=>{if(on)A.glow(c,...p,12,C.cyan,.8);A.sphere(c,...p,on?4.2:3.4,on?'#7deefc':'#f6cf7a');});
  A.pulse(c,N_EAR,nerveProgress(u),8);
}
// 1c · nose: the head section from the picture library, plus the smell receptors at the roof of the cavity
const HEAD='respiration_ai_1019/airway_section.png',HCROP=[40,46,594,400],HF=A.frame([900,1031],WIN,{crop:HCROP,fit:'cover'}),hp=(x,y)=>HF.pt(x,y);
const LENS=[846,318,76],PATCH=[hp(292,143)[0],hp(292,143)[1]];
const N_NOSE=nervePath([hp(322,146),hp(330,128),hp(352,112),hp(392,104),hp(430,72)]);
const AIR=A.curve([[520,366],[534,330],hp(182,283),hp(205,232),hp(250,178),hp(318,160)],3);
function smellCell(c,x,y,h,on,rand){ // slender receptor cell: hairs hang into the mucus, the fibre leaves upward
  const pal=on?A.PAL.lit:A.ramp('#7d5c14','#eebf4d','#fff6d0',8),e=on?A.EDGE.lit:'#4a340a';
  for(const d of [-7,-3.5,0,3.5,7])stroke(c,[[x,y+h*.5],[x+d*.5,y+h*.5+7],[x+d,y+h*.5+15]],on?'#a5f6ff':'#fbe6a4',1.7);
  A.mass(c,[{path:A.curve([[x,y],[x+1,y+h*.28],[x,y+h*.5]]),w0:7,w1:5,cap:true},{path:A.curve([[x,y],[x-1,y-h*.35],[x+1,y-h*.75]]),w0:5,w1:3}],[A.blob(x,y,8,12,rand,{n:9,j:.04})],pal,{edge:e});A.nucleus(c,x,y+1,4.6,'#8b5fc4');
}
function lensStill(on){return c=>{const [x,y,r]=LENS,rand=rng(12);c.save();c.beginPath();c.arc(x,y,r,0,TAU);c.clip();c.fillStyle=wash(c,[[0,'#f0dcb2'],[.2,'#d3ac74'],[.24,'#c9736a'],[.72,'#e0988c'],[.76,'#7fb8b0'],[1,'#2f5d5c']],0,y-r,0,y+r);c.fillRect(x-r,y-r,2*r,2*r);
  for(let i=0;i<40;i++){const px=x-r+rand()*2*r,py=y-r+rand()*28;EL(c,px,py,2+rand()*3,1.5+rand()*2,'rgba(120,84,44,.5)');}
  A.speckle(c,x-r,y-40,2*r,80,120,['rgba(255,230,216,.35)','rgba(120,40,44,.25)'],rand,1);
  for(let i=-4;i<5;i++){A.cell(c,A.blob(x+i*17+8,y+6,7,26,rand,{n:10,j:.04}),{light:'#ffd9cb',mid:'#e09a8c',dark:'#a5564e',edge:'#7a3a36',rim:'#ffdccf',wall:.8,gloss:.1,inside:(k,a,b)=>A.nucleus(k,a,b+9,4,'#9a6a8c')});}
  for(let i=-3;i<4;i++)smellCell(c,x+i*20,y+(i%2?5:-3),56,on,rand);
  c.restore();};}
function noseStill(c){
  stain(c,6,['#1f453b','#1a3a32','#142a24']);A.pic(c,HEAD,WIN,{crop:HCROP,fit:'cover'});
  // a bowl of warm rice below the nose
  c.save();c.translate(502,368);EL(c,0,14,42,7,'rgba(0,0,0,.4)');const rand=rng(4);EL(c,0,-6,36,13,'#fff7e4');for(let i=0;i<120;i++){const a=rand()*TAU,q=Math.sqrt(rand());EL(c,Math.cos(a)*q*33,-8+Math.sin(a)*q*11-(1-q)*7,3.2,1.6,rand()<.5?'#fffdf4':'#e4d6b8',rand()*3);}
  c.fillStyle=wash(c,[[0,'#8e2f24'],[.35,'#dc6a4a'],[1,'#6d1f18']],-38,0,38,0);c.beginPath();c.moveTo(-39,-6);c.quadraticCurveTo(-34,20,-14,20);c.lineTo(14,20);c.quadraticCurveTo(34,20,39,-6);c.quadraticCurveTo(0,12,-39,-6);c.fill();c.strokeStyle='#f6b08c';c.lineWidth=2;c.beginPath();c.moveTo(-39,-6);c.quadraticCurveTo(0,12,39,-6);c.stroke();c.restore();
}
const ODOUR=['#fb923c','#f472b6','#a78bfa','#fde047','#4ade80'];
function zoomNose(c,t){
  A.still(c,'zNose',WIN,noseStill,[HEAD]);const {u}=senseCycle(t),on=receptorOn(u),[lx,ly,lr]=LENS;
  A.still(c,on?'patchOn':'patch',WIN,k=>{const rand=rng(2);for(let i=0;i<11;i++){const [x,y]=hp(284+i*8,146+Math.abs(i-5)*.3);stroke(k,[[x,y+4],[x-1.5,y+13]],on?'#a5f6ff':'#fbe6a4',1.6);stroke(k,[[x,y+4],[x+2,y+13]],on?'#a5f6ff':'#fbe6a4',1.6);A.mass(k,[],[A.blob(x,y,3.4,6,rand,{n:8,j:.03})],on?A.PAL.lit:A.PAL.gold,{edge:on?A.EDGE.lit:A.EDGE.gold,edgeW:.9});}});
  A.tube(c,N_NOSE.slice(0,18),7,5,A.PAL.nerve,{edge:A.EDGE.nerve});
  if(u<SENSE_AT[2])for(let i=0;i<8;i++){const w=clamp((u-i*.02)/(SENSE_AT[1]-.14)),p=A.at(AIR,w);if(w>0&&w<1||u<SENSE_AT[2]&&w===1)A.sphere(c,p[0]+(w===1?(i-4)*9+8:Math.sin(i*2.1+t*3)*9),p[1]+Math.cos(i*1.7+t*2.4)*5*(w===1?.6:1),5,ODOUR[i%5]);}
  A.heat(c,502,350,44,3,t,'#f2ecd9',-1);
  // lens on the receptor cells
  A.dashed(c,[PATCH[0]-12,PATCH[1]-12,96,30],C.yellow,2.4);c.save();c.setLineDash([7,6]);c.strokeStyle=rgba(C.yellow,.75);c.lineWidth=2;c.beginPath();c.moveTo(PATCH[0]+84,PATCH[1]-12);c.lineTo(lx+22,ly-lr+3);c.moveTo(PATCH[0]-12,PATCH[1]+18);c.lineTo(lx-lr+14,ly+42);c.stroke();c.restore();
  A.still(c,on?'lensOn':'lens',[lx-lr,ly-lr,lr*2,lr*2],lensStill(on));
  if(u<SENSE_AT[2])for(let i=0;i<5;i++){const w=clamp((u-.12-i*.02)/.14);if(w>0)A.sphere(c,lx-34+i*17,mix(ly+lr+6,ly+47+(i%2)*6,w),5,ODOUR[i]);}
  c.strokeStyle=C.ink;c.lineWidth=6;c.beginPath();c.arc(lx,ly,lr,0,TAU);c.stroke();c.strokeStyle='#e3cf52';c.lineWidth=3;c.stroke();
  const np=nerveProgress(u);if(np>=0&&np<=1)for(let i=-1;i<2;i++)A.pulse(c,A.even([[lx+i*40,ly+24],[lx+i*40,ly-lr]],3),np,6);
  A.pulse(c,N_NOSE,np,8);
}
// 1d · a taste bud in the lining of the tongue
const BUD=[640,250],budTop=x=>172+smooth((Math.abs(x-BUD[0])-40)/190)*44+Math.sin(x*.05)*2+7*Math.exp(-Math.pow((x-BUD[0])/9,2));
const N_TONGUE=nervePath([[640,304],[650,336],[700,354],[780,350],[838,318],[872,238],[884,130]]);
function budCells(c,on){const rand=rng(21);for(const i of [-4,4,-3,3,-2,2,-1,1,0]){const x=BUD[0]+i*14.5,top=[BUD[0]+i*2.6,190],bot=[BUD[0]+i*8,306];const taste=i%2===0,pal=on&&taste?A.PAL.lit:taste?A.ramp('#8a5a16','#f3c867','#fffbe2',9):A.ramp('#8d3f3c','#e59a88','#ffe6da',9);
  A.mass(c,[{path:A.curve([[x,250],[mix(x,top[0],.45),216],top]),w0:20,w1:4.4,pow:.9},{path:A.curve([[x,250],[mix(x,bot[0],.4),284],bot]),w0:20,w1:6,pow:.9}],[A.blob(x,252,10.5,26,rand,{n:10,j:.02})],pal,{edge:on&&taste?A.EDGE.lit:'#5d2a18'});A.nucleus(c,x,262,5.6,'#8b5fc4');
  if(taste)for(const d of [-2,1])stroke(c,[[top[0],191],[top[0]+d,178]],on?'#c9fbff':'#fff2c4',1.8);}}
function tongueStill(c){
  const rand=rng(14);stain(c,9,['#17424a','#4a2426','#2f1518']);
  c.fillStyle=wash(c,[[0,'#1c4a55'],[1,'#3d8492']],0,62,0,240);c.fillRect(452,62,484,190);
  const area=(top,bot,x0=446,x1=942)=>{const p=new Path2D();p.moveTo(x0,top(x0));for(let x=x0;x<=x1;x+=3)p.lineTo(x,top(x));for(let x=x1;x>=x0;x-=3)p.lineTo(x,bot(x));p.closePath();return p;};
  const base=x=>324+Math.sin(x*.05)*10;c.save();c.shadowColor='rgba(0,0,0,.6)';c.shadowBlur=16;c.fillStyle='#b8525c';c.fill(area(budTop,()=>400));c.restore();
  c.fillStyle=wash(c,[[0,'#c25a62'],[1,'#6d2430']],0,310,0,390);c.fill(area(base,()=>400));A.speckle(c,452,325,484,70,260,['rgba(255,190,180,.3)','rgba(80,14,24,.3)'],rand,1.6);
  // layered lining: living cells below, flatter cells toward the surface
  const rows=5,yy=j=>x=>mix(base(x),budTop(x),j/rows);for(let j=0;j<rows;j++){let x=440+j*9;while(x<940){const w=(j<2?27:j<4?34:46)*(.9+rand()*.2);if(!(x+w>572+Math.abs(j-2)*7&&x<708-Math.abs(j-2)*7))A.cell(c,A.sheetCell(x,x+w,yy(j+1),yy(j),.4,rand),{light:tint('#f7a9a4','#ffd2c8',j/5),mid:tint('#d66a72','#ee9f98',j/5),dark:tint('#8f3040','#b45c60',j/5),edge:'#6d2030',rim:'#ffc6bd',wall:1,gloss:.12,inside:(k,a,b)=>{if(j<4)A.nucleus(k,a,b,j<2?5.4:4.4,'#8d5a96');}});x+=w;}}
  // hollow that holds the taste bud
  c.fillStyle='#7d2c38';c.fill(A.closed([[640,184],[668,196],[708,236],[712,270],[684,308],[640,318],[596,308],[568,270],[572,236],[612,196]]));
  cable(c,N_TONGUE,15,12);for(const d of [-34,-17,17,34])A.tube(c,A.curve([[640+d,300],[640+d*.6,316],[646,334]]),4,6,A.PAL.nerve,{edge:A.EDGE.nerve});
  budCells(c,false);
  // thin film of saliva over the surface
  c.fillStyle='rgba(150,226,240,.28)';c.fill(area(x=>132+Math.sin(x*.03)*4,budTop));c.strokeStyle='rgba(215,248,255,.75)';c.lineWidth=2.5;c.beginPath();for(let x=446;x<=942;x+=4)c.lineTo(x,132+Math.sin(x*.03)*4);c.stroke();
}
function sugarCube(c,x,y,s){for(const [pts,col] of [[[[0,-1],[1,-.5],[0,0],[-1,-.5]],'#ffffff'],[[[-1,-.5],[0,0],[0,1.05],[-1,.5]],'#dfe7ea'],[[[1,-.5],[0,0],[0,1.05],[1,.5]],'#b4c6cc']]){c.fillStyle=col;c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](x+p[0]*s,y+p[1]*s));c.closePath();c.fill();c.strokeStyle='#8fa5ad';c.lineWidth=1;c.stroke();}const r=rng(3);A.speckle(c,x-s*.8,y-s*.3,s*1.6,s*.8,46,['rgba(255,255,255,.8)','rgba(120,146,156,.45)'],r,1.3);}
function zoomTongue(c,t){
  A.still(c,'zTongue',WIN,tongueStill);const {u}=senseCycle(t),on=receptorOn(u);
  A.still(c,'cube',[660,82,64,64],k=>sugarCube(k,692,110,23));
  if(u<SENSE_AT[2])for(let i=0;i<9;i++){const w=clamp((u-i*.016)/(SENSE_AT[1]-.14)),p=[[692+(i-4)*4,128],[676-i*3,146],[640+(i-4)*3.4,176]],a=A.curve(p,2),q=A.at(a,w);if(w>0)A.sphere(c,q[0]+Math.sin(t*3+i)*2,q[1],4.6,'#ffe08a');}
  if(on)fade(c,smooth((u-SENSE_AT[1])/.05),()=>{A.still(c,'budOn',WIN,k=>budCells(k,true));A.glow(c,640,190,34,C.cyan,.55);});
  A.pulse(c,N_TONGUE,nerveProgress(u),8);
}
// 1e · skin: three kinds of receptor in the skin block
// Veins in the skin picture are shown dark red; the source picture is unchanged.
function noBlue(k){try{const im=k.getImageData(0,0,k.canvas.width,k.canvas.height),d=im.data;for(let i=0;i<d.length;i+=4){const v=d[i+2]-d[i];if(v>-14){const u=clamp((v+14)/40),l=(d[i]+d[i+1]+d[i+2])/3;d[i]=mix(d[i],l*.95+28,u);d[i+1]=mix(d[i+1],l*.3,u);d[i+2]=mix(d[i+2],l*.34,u);}}k.putImageData(im,0,0);}catch(e){/* file:// blocks pixel access; the picture stays as it is */}}
const SKIN='temperature_ai_1018/skin_section.png',SF=A.frame([687,596],[452,112,410,276],{crop:[130,24,557,375],fit:'cover'}),sp=(x,y)=>SF.pt(x,y);
const N_SKIN=nervePath([sp(338,212),sp(342,300),sp(372,372),sp(520,384),sp(640,372),[884,330],[892,236],[886,130]]);
const FREE=[[288,170],[306,154],[326,142],[346,146],[366,156],[388,172],[334,168]];
function skinReceptors(c,on){
  const rand=rng(7),pal=on?A.PAL.lit:A.PAL.gold,e=on?A.EDGE.lit:A.EDGE.gold,r0=sp(338,232);
  // free endings: bare branches reaching into the outer skin (temperature)
  A.mass(c,FREE.map(([x,y])=>({path:A.curve([r0,[mix(r0[0],sp(x,y)[0],.6),mix(r0[1],sp(x,y)[1],.45)],sp(x,y)],2),w0:5,w1:2})),[],pal,{edge:e});
}
function skinStill(c){
  A.pic(c,SKIN,[452,112,410,276],{crop:[130,24,557,375],fit:'cover'});noBlue(c);c.save();c.globalCompositeOperation='destination-over';stain(c,16,['#20463c','#1a372f','#13241f']);c.restore();
  const E={edge:A.EDGE.nerve},rand=rng(7);cable(c,N_SKIN.slice(6),6,11);
  // touch corpuscle just under the outer skin, and a layered pressure corpuscle deep down
  const m=sp(214,222);A.tube(c,A.curve([[m[0],m[1]+18],[m[0]+14,sp(0,300)[1]],sp(290,352),sp(372,374)]),5,6,A.PAL.nerve,E);
  A.cell(c,A.blob(m[0],m[1],12,21,rand,{n:12,j:.03}),{light:'#fff3d0',mid:'#e9c886',dark:'#a57638',edge:'#5f3c14',rim:'#fbe6b4',wall:1.2,gloss:.3,inside:(k,x,y,w,h)=>{for(let i=-3;i<4;i++){stroke(k,[[x-w*.42,y+i*5.4],[x,y+i*5.4+2.6],[x+w*.42,y+i*5.4-1]],'#a06a2c',1.5);}}});
  const q=sp(566,322);A.tube(c,A.curve([[q[0]-26,q[1]+6],[q[0]-44,q[1]+14],sp(480,384)]),5,6,A.PAL.nerve,E);
  for(let i=0;i<8;i++){const f=1-i/8.6;EL(c,q[0],q[1],32*f+1.4,22*f+1.4,'#8a5c2c',-.2);const g=c.createRadialGradient(q[0]-10*f,q[1]-9*f,1,q[0],q[1],34*f);g.addColorStop(0,'#fffaea');g.addColorStop(1,i%2?'#e2bd84':'#f3d9a8');EL(c,q[0],q[1],32*f,22*f,g,-.2);}
  A.tube(c,A.even([[q[0]-28,q[1]+7],[q[0]+12,q[1]-3]]),4,3.4,A.PAL.gold,{edge:A.EDGE.gold});
  skinReceptors(c,false);
}
function zoomSkin(c,t){
  A.still(c,'zSkin',WIN,skinStill,[SKIN]);const {u}=senseCycle(t),k=stimulusFade(u),s=sp(334,118);
  fade(c,.35+.65*k,()=>{A.glow(c,s[0],s[1]-24,96,C.orange,.6);A.heat(c,s[0],s[1]-54,120,4,t,'#ffb066');});
  if(k>0)for(let i=0;i<4;i++){const w=clamp(u/SENSE_AT[1]*1.15-i*.05);A.glow(c,s[0]-24+i*16,mix(s[1],sp(0,180)[1],w),15,C.orange,.8*k);}
  if(receptorOn(u))fade(c,smooth((u-SENSE_AT[1])/.05),()=>{A.still(c,'skinOn',WIN,q=>skinReceptors(q,true));A.glow(c,...sp(334,184),42,C.cyan,.6);});
  A.pulse(c,N_SKIN,nerveProgress(u),8);
}
const ZOOMS=[zoomEye,zoomEar,zoomNose,zoomTongue,zoomSkin];
const REC_TO=[()=>eyePt(1.05,ER-17),()=>A.at(SPIRAL,.13),()=>[LENS[0]-42,LENS[1]+22],()=>[620,268],()=>sp(322,200)];
function drawSenses(c,s,t){
  const q=senses[s.sense],{stage}=senseCycle(t);
  A.text(c,P('點一個感覺器官，看受器怎麼接收','Tap an organ to see its receptors'),26,40,24,C.yellow);
  const box=TILE_BOX[s.sense];senses.forEach((_,i)=>tile(c,i,i===s.sense));
  A.win(c,WIN,()=>{ZOOMS[s.sense](c,t);if(s.sense===2){if(stage===3){const p=hp(430,70);A.glow(c,p[0]+20,p[1]+4,110,C.cyan,.5+.12*Math.sin(t*6));}}else A.brain(c,...BRAIN,84,stage===3,t);});
  A.dashed(c,box);
  A.tag(c,q.stim,464,72,C.yellow);A.tag(c,q.rec,s.sense===2?556:464,342,C.cyan,{to:REC_TO[s.sense]()});
  const names=[q.node||q.stim,P('受器接收','Receptor detects'),P('神經訊息','Nerve signal'),P('腦','Brain')];
  A.flow(c,names,[[452,106],[584,118],[728,112],[866,70]],408,84,stage,[C.yellow]);
  A.wrap(c,P('感覺器官把刺激變成神經訊息，不是把東西送進腦。','Sense organs turn stimuli into nerve signals; they do not send the thing itself to the brain.'),26,548,908,22,C.cyan);
}

// ── Tab 2: neuron, nerve fibres, nerve ─────────────────────────────────────
const NEURON=A.neuron({x:222,y:326,r:56,dend:[2.45,3.0,3.55,4.15,1.85,4.75],len:72,w:12,depth:2,seed:11,axon:[[222,326],[300,348],[400,382],[520,372],[640,388],[780,376]],axonW:14,terms:6,termLen:96,spread:.8});
const ROUTE=(()=>{const a=NEURON.tips.slice().sort((p,q)=>q.length-p.length)[2];return A.even([...a,...NEURON.fibre(2).slice(1)],3);})();
const FIELD=[14,56,932,490],LENS2=[486,66,448,232];
const field=(c,seed)=>{c.save();c.beginPath();c.roundRect(...FIELD,18);c.clip();A.tissue(c,FIELD,['#1b3d3b','#1d3434','#14231f'],seed);
  // faint neighbouring cells out of focus
  const rand=rng(seed+3);for(let i=0;i<13;i++){const x=40+rand()*880,y=80+rand()*440,r=10+rand()*16,g=c.createRadialGradient(x,y,1,x,y,r*2);g.addColorStop(0,'rgba(140,180,210,.2)');g.addColorStop(1,'rgba(140,180,210,0)');c.fillStyle=g;c.fillRect(x-r*2,y-r*2,r*4,r*4);for(let k=0;k<4;k++){const a=rand()*TAU;c.strokeStyle='rgba(140,180,210,.07)';c.lineWidth=4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*40,y+Math.sin(a)*40,x+Math.cos(a+.4)*90,y+Math.sin(a+.4)*90);c.stroke();}}
  c.restore();c.strokeStyle=C.edge;c.lineWidth=2;c.beginPath();c.roundRect(...FIELD,18);c.stroke();};
const glowNote=c=>A.tag(c,P('亮起＝訊息傳到，不是物質整顆移動','Glow = signal arriving, not a substance moving'),24,556,C.cyan);
function drawNeuronTab(c,s,t){
  if(s.part==='nerve'){A.text(c,P('神經：很多條神經纖維包在一起','A nerve: many fibres wrapped together'),26,40,24,C.yellow);drawNerve(c,t);glowNote(c);return;}
  const hi=s.part==='fibre',u=mod(t*.35);
  A.text(c,P('神經元：一顆會傳訊的細胞','A neuron: one cell that carries signals'),26,40,24,C.yellow);
  A.still(c,'neuron-'+hi,[0,50,960,502],k=>{field(k,31);A.drawNeuron(k,NEURON,{fibrePal:hi?'gold':'blue'});});
  A.pulse(c,ROUTE,u,9);
  if(!hi){
    const box=[150,252,144,148];A.link(c,box,LENS2,.6);A.dashed(c,box);
    A.win(c,LENS2,()=>A.still(c,'somaLens',LENS2,k=>{A.tissue(k,LENS2,['#234a4c','#1d3b40','#142a2a'],5);A.somaCut(k,686,184,88,[2.45,3.0,3.7,4.4,1.85,.18],3);}));
    // the same message lights the enlarged cell as it passes through the cell body
    const at=NEURON.tips.length?ROUTE.findIndex(p=>Math.hypot(p[0]-NEURON.x,p[1]-NEURON.y)<6)/ROUTE.length:.2,near=Math.exp(-Math.pow((u-at)/.05,2));c.save();c.beginPath();c.roundRect(...LENS2,14);c.clip();A.glow(c,686,184,130,C.cyan,.45*near);c.restore();
    A.tag(c,P('細胞本體','Cell body'),922,76,C.yellow,{right:true,to:[722,146]});A.tag(c,P('細胞核','Nucleus'),922,252,'#d3c1ff',{right:true,to:[706,200]});
  }else{
    // part of the long fibre, enlarged: a thin membrane around cell fluid
    const box=[540,350,92,56];A.link(c,box,[486,66,448,170],.6);A.dashed(c,box);
    const W=[486,66,448,170];A.win(c,W,()=>{A.still(c,'axonLens',W,k=>{A.tissue(k,W,['#2a4a42','#22392f','#16261f'],8);const p=A.curve([[470,150],[600,158],[760,144],[950,152]]);A.tube(k,p,112,112,A.ramp('#7d5c14','#f0c84a','#fff6cf',12),{edge:'#3f2c08',shadow:'rgba(0,0,0,.7)'});
        const rand=rng(4);k.save();k.beginPath();k.roundRect(540,112,340,78,38);k.fillStyle='#7d5c14';k.fill();k.clip();k.fillStyle=wash(k,[[0,'#8a6a24'],[.5,'#f3e2a8'],[1,'#c79d40']],0,108,0,192);k.beginPath();k.roundRect(545,117,330,69,34);k.fill();for(let i=0;i<6;i++){const y=125+i*10;stroke(k,[[540,y+3],[660,y+5],[780,y-2],[890,y+1]],'rgba(120,84,20,.5)',4);stroke(k,[[540,y+2],[660,y+4],[780,y-3],[890,y]],'rgba(255,248,214,.8)',1.8);}A.speckle(k,545,117,330,69,90,['rgba(255,255,255,.6)','rgba(120,80,20,.35)'],rand,1.4);k.restore();A.mito(k,640,140,13,.1);A.mito(k,800,164,13,-.15);k.strokeStyle='#fff3c4';k.lineWidth=2;k.beginPath();k.roundRect(540,112,340,78,38);k.stroke();});
      const v=(u-.42)/.3;if(v>-.2&&v<1.2){const x=mix(486,934,v);c.save();c.beginPath();c.rect(486,96,448,110);c.clip();A.glow(c,x,150,100,C.cyan,.85);A.glow(c,x,150,40,'#ffffff',.5);c.restore();}});
    A.tag(c,P('樹突','Dendrites'),30,74,'#fde68a',{to:A.at(NEURON.tubes.filter(q=>q.kind==='dend')[0]&&NEURON.tips.slice().sort((p,q)=>p[0][1]-q[0][1])[0],.35)});
    A.tag(c,P('軸突（長的神經纖維）','Axon (a long nerve fibre)'),400,284,'#fde68a',{to:A.at(NEURON.axon,.42)});
    A.wrap(c,P('樹突、軸突都是同一顆細胞的突起，不是別的細胞。','Dendrites and the axon are extensions of the same cell, not other cells.'),386,470,540,22,C.white);
  }
  glowNote(c);
}
// A nerve: the long fibres of several neurons run side by side inside one wrapping. Cell bodies lie outside
// the bundle; each fibre carries its own signal, so the dots travel at different times.
const BUN=[352,744,214,40];
const NCELLS=[[150,116],[226,164],[116,214],[218,270],[128,320]].map(([x,y],i)=>{
  const lane=BUN[2]+(i-2)*13,ty=98+i*58,axon=[[x,y],[x+38,y+(lane-y)*.14],[mix(x+38,BUN[0]-8,.55),mix(y,lane,.6)],[BUN[0]+10,lane]];for(let x2=430;x2<=700;x2+=68)axon.push([x2,lane+Math.sin(x2/40+i*1.4)*2.4]);axon.push([BUN[1]-6,lane],[mix(BUN[1],826,.5),mix(lane,ty,.5)],[818,ty]);
  return A.neuron({x,y,r:23,dend:[2.3,2.95,3.6,4.3,1.75],len:22,w:5,depth:1,seed:20+i,axon,axonW:6.5,terms:4,termLen:27,spread:.62});});
const NBODY='brain_reflex_ai_1018/nervous_system_body.png';
function muscleBit(c,x,y){A.mass(c,[{path:A.even([[x-6,y],[x+52,y]]),w0:40,w1:40,cap:true}],[],A.ramp('#6d1a20','#cf5a55','#ffb8a6',10),{edge:'#3c0a0e',shadow:'rgba(0,0,0,.6)'});c.save();c.beginPath();c.roundRect(x-26,y-19,98,38,19);c.clip();for(let i=0;i<22;i++)stroke(c,[[x-26+i*5.2,y-20],[x-24+i*5.2,y+20]],i%2?'rgba(110,20,26,.3)':'rgba(255,214,200,.16)',2);c.restore();}
function nerveStill(c){
  field(c,37);const [bx0,bx1,by,hh]=BUN;
  for(let i=0;i<5;i++)muscleBit(c,864,98+i*58);
  NCELLS.forEach(M=>A.drawNeuron(c,M,{pal:'blue'}));
  // the wrapping: a see-through sleeve with a cut rim at both ends
  const body=new Path2D();body.moveTo(bx0,by-hh);body.lineTo(bx1,by-hh);body.ellipse(bx1,by,13,hh,0,-Math.PI/2,Math.PI/2);body.lineTo(bx0,by+hh);body.ellipse(bx0,by,13,hh,0,Math.PI/2,-Math.PI/2,true);
  c.fillStyle=wash(c,[[0,'rgba(190,146,74,.95)'],[.14,'rgba(255,236,186,.72)'],[.34,'rgba(244,214,150,.3)'],[.7,'rgba(224,180,104,.4)'],[1,'rgba(122,82,30,.96)']],0,by-hh,0,by+hh);c.fill(body);
  const rand=rng(6);c.save();c.clip(body);for(let i=0;i<46;i++){const y=by-hh+rand()*hh*2,x=bx0+rand()*(bx1-bx0);stroke(c,[[x,y],[x+40+rand()*70,y+(rand()-.5)*5]],rand()<.5?'rgba(255,248,220,.24)':'rgba(110,70,20,.2)',1.2);}
  A.tube(c,A.curve([[bx0,by-28],[470,by-33],[600,by-27],[bx1,by-31]]),4,4,['#b8323a','#ef7a72']);A.tube(c,A.curve([[bx0,by+31],[480,by+34],[610,by+29],[bx1,by+33]]),4,4,['#2f52a4','#7fa2ea']);c.restore();
  c.strokeStyle='#f8e6b4';c.lineWidth=4;c.beginPath();c.ellipse(bx0,by,13,hh,0,0,TAU);c.stroke();c.beginPath();c.ellipse(bx1,by,13,hh,0,-Math.PI/2,Math.PI/2);c.stroke();c.strokeStyle='#6d4a18';c.lineWidth=1.4;c.beginPath();c.moveTo(bx0,by-hh-2);c.lineTo(bx1,by-hh-2);c.moveTo(bx0,by+hh+2);c.lineTo(bx1,by+hh+2);c.stroke();
}
const DISC=[470,444,82];
function discStill(c){const [x,y,r]=DISC,rand=rng(17);c.save();c.shadowColor='rgba(0,0,0,.7)';c.shadowBlur=16;c.shadowOffsetY=7;EL(c,x,y,r,r,'#c79a4e');c.restore();const g=c.createRadialGradient(x-24,y-30,20,x,y,r);g.addColorStop(0,'#fff0c4');g.addColorStop(.8,'#ddb466');g.addColorStop(1,'#94692a');EL(c,x,y,r,r,g);EL(c,x,y,r-9,r-9,'#7d4a3c');EL(c,x,y,r-11,r-11,'#c98a76');
  const put=[];for(let n=0;n<2600&&put.length<62;n++){const a=rand()*TAU,q=Math.sqrt(rand())*(r-20),s=6.4+rand()*4.2,px=x+Math.cos(a)*q,py=y+Math.sin(a)*q;if(put.every(o=>Math.hypot(o[0]-px,o[1]-py)>o[2]+s+1.2))put.push([px,py,s]);}
  for(const [px,py,s] of put)A.cell(c,A.blob(px,py,s,s,rand,{n:9,j:.05}),{light:'#f4faff',mid:'#a8cbee',dark:'#456f9e',edge:'#22405f',rim:'#f2f8ff',wall:1.5,gloss:.3});
  for(const [dx,dy,col] of [[-30,58,'#c83a40'],[-14,64,'#3f62b4']]){EL(c,x+dx,y+dy,6,5,'#fff',0);EL(c,x+dx,y+dy,5,4,col);}}
function drawNerve(c,t){
  A.still(c,'nerve',[0,50,960,502],nerveStill);
  NCELLS.forEach((M,i)=>A.pulse(c,M.long||(M.long=M.fibre(1)),mod(t*.3+i*.21),7));
  A.tag(c,P('神經元','Neurons'),266,64,'#cfe4fb',{to:[163,104]});
  A.tag(c,P('神經纖維','Nerve fibres'),262,306,'#cfe4fb',{to:A.at(NCELLS[3].axon,.15)});
  A.tag(c,P('神經（外面有膜包住）','Nerve (wrapped together)'),548,122,C.yellow,{center:true,to:[590,176]});
  // where such a nerve lies in the body, and the same nerve cut across
  const BW=[30,372,214,166],F=A.frame([746,1000],BW,{crop:[180,470,390,302],fit:'cover'});A.win(c,BW,()=>A.still(c,'nbody',BW,k=>{A.tissue(k,BW,['#234a42','#1b3a33','#142a25'],3);A.pic(k,NBODY,BW,{crop:[180,470,390,302],fit:'cover'});},[NBODY]),{color:C.edge});
  const nb=F.rect([414,640,34,48]);A.link(c,nb,[DISC[0]-34,DISC[1]-DISC[2]+4,40,DISC[2]*2-8],.6);A.dashed(c,nb,C.yellow,2.5);
  c.save();c.setLineDash([7,6]);c.strokeStyle=rgba(C.yellow,.7);c.lineWidth=2;c.beginPath();c.moveTo(500,258);c.lineTo(DISC[0]-40,DISC[1]-72);c.moveTo(520,258);c.lineTo(DISC[0]+40,DISC[1]-72);c.stroke();c.restore();A.dashed(c,[498,170,24,88],C.yellow,2.5);
  A.still(c,'disc',[DISC[0]-96,DISC[1]-96,192,196],discStill);
  A.wrap(c,P('橫切面：一條神經裡有很多條神經纖維','Cross-section: one nerve holds many nerve fibres'),578,418,350,22,C.yellow);
  A.wrap(c,P('神經：許多神經元的神經纖維集合成束',"Nerve: many neurons' fibres in one bundle"),578,496,350,22,C.white);
}

// ── Tab 3: receptor → nervous system → effector ────────────────────────────
const journey=[P('受器：接收刺激','Receptor: detects'),P('神經系統：傳導與整合','Nerves relay, CNS integrates'),P('動器：產生反應','Effector: responds')];
const SKIN3=[26,362,286,146],S3=A.frame([687,596],SKIN3,{crop:[128,44,559,285],fit:'cover'}),RECEPTOR=[150,424],HANDOVER=[486,192];
const CNS=[316,84,330,180];
// Sensory neuron: one unbroken fibre from the skin to the spinal cord, with the cell body on a short
// side stalk just outside the cord (no dendrites around the cell body).
const JOIN=[308,240];
const SKIN_IN=A.curve([RECEPTOR,[158,452],[204,472],[262,452],[288,400],[297,340],[299,284],JOIN,[336,210],[384,196],[442,193]],3);
const SOMA=A.neuron({x:262,y:198,r:23,dend:[],seed:5,axon:[[262,198],[286,206],[301,220],JOIN],axonW:6,terms:0});
const ENDS=A.neuron({x:384,y:196,r:1,dend:[],seed:5,axon:[[384,196],[412,193],[442,193]],axonW:6.5,terms:5,termLen:27,spread:.72});
const SENSORY={...SOMA,tubes:[...SOMA.tubes,...ENDS.tubes.slice(1)],knobs:ENDS.knobs};
const RECEPT_TIPS=[[112,398],[132,392],[152,388],[172,392],[188,402]];
const motor=(axon,o={})=>A.neuron({x:572,y:192,r:24,dend:[2.5,2.85,3.2,3.6,4.3,1.9],len:30,w:5,depth:1,seed:8,axon,axonW:6.5,terms:4,termLen:24,spread:.75,...o});
const ARM=[600,322],AK=.35,armPt=(x,y)=>[ARM[0]+x*AK,ARM[1]+y*AK],ELBOW=armPt(530,275);
const MOTOR=motor([[572,192],[612,218],[650,262],[694,304],[752,330],[800,352]]);
const GL=[656,336,280,172],G3=A.frame([687,596],GL,{crop:[128,112,559,344],fit:'cover'}),gp=(x,y)=>G3.pt(x,y);
const MOTOR_GLAND=motor([[572,192],[612,218],[638,264],[644,340],[654,410],[674,452]]);
const DUCT=A.curve([[264,400],[246,350],[250,320],[272,286],[256,232],[262,186],[250,140]].map(p=>gp(...p)),3);
const BODY3='brain_reflex_ai_1018/nervous_system_body.png';
const ARM_UP='brain_reflex_ai_1018/arm_upper.png',ARM_LO='brain_reflex_ai_1018/arm_forearm.png';
function litNeuron(c,key,M,pal,on,box,extra){
  A.still(c,key,box,k=>{if(extra)extra(k,pal);A.drawNeuron(k,M,{pal});});
  if(on)A.still(c,key+'-on',box,k=>{if(extra)extra(k,'gold');A.drawNeuron(k,M,{pal:'gold'});});
}
function effector(c,t,effect,active){
  if(effect==='muscle'){
    const k=active?(Math.sin(t*5)+1)/2:0,up=A.img(ARM_UP),lo=A.img(ARM_LO);
    // the forearm turns about the elbow as the front muscle of the upper arm shortens and thickens
    if(lo.ok&&up.ok){EL(c,ELBOW[0]+2,ELBOW[1]+3,15,17,'#d9a694');c.save();c.translate(...ELBOW);c.rotate(.27*k);c.translate(-ELBOW[0],-ELBOW[1]);c.drawImage(lo,...ARM,lo.width*AK,lo.height*AK);c.restore();}
    if(up.ok)c.drawImage(up,...ARM,up.width*AK,up.height*AK);
    const a=armPt(700,92),b=armPt(545,232),m=[mix(a[0],b[0],.5),mix(a[1],b[1],.5)],L=Math.hypot(a[0]-b[0],a[1]-b[1])*mix(1,.84,k),th=mix(24,35,k),an=Math.atan2(b[1]-a[1],b[0]-a[0]);
    if(active)A.glow(c,...m,74,C.pink,.5*k+.2);
    c.save();c.translate(...m);c.rotate(an);c.translate(0,th*.05);const p=A.closed([[-L/2,0],[-L*.3,-th*.4],[0,-th*.56],[L*.3,-th*.4],[L/2,0],[L*.3,th*.36],[0,th*.46],[-L*.3,th*.36]]),g=c.createLinearGradient(0,-th*.5,0,th*.5);[[0,'#8f2a26'],[.3,'#ef8f7c'],[.6,'#c9493f'],[1,'#6f1816']].forEach(([q,col])=>g.addColorStop(q,active?tint(col,'#ff7ab0',.25):col));c.fillStyle=g;c.fill(p);c.save();c.clip(p);for(let i=-4;i<5;i++){c.strokeStyle=i%2?'rgba(96,14,14,.45)':'rgba(255,206,190,.4)';c.lineWidth=1.3;c.beginPath();c.moveTo(-L/2,0);c.quadraticCurveTo(0,i*th*.13,L/2,0);c.stroke();}c.restore();c.strokeStyle='#4d0f10';c.lineWidth=1.4;c.stroke(p);c.restore();
    A.tag(c,P('肌肉','Muscle'),926,470,C.pink,{right:true,to:[m[0]+8,m[1]+6]});
  }else{
    A.still(c,'gland',[GL[0]-4,GL[1]-4,GL[2]+8,GL[3]+8],k=>{k.beginPath();k.roundRect(...GL,12);k.clip();A.pic(k,SKIN,GL,{crop:[128,112,559,344],fit:'cover'});noBlue(k);},[SKIN]);
    const coil=gp(262,400);if(active){A.glow(c,...coil,52,'#7dd3fc',.75+.15*Math.sin(t*6));for(let i=0;i<7;i++){const p=A.at(DUCT,mod(t*.55+i/7));A.sphere(c,...p,3.6,'#8fdcff');}}
    // sweat gathers on the skin surface at the opening
    const o=gp(250,137);for(let i=0;i<3;i++){const u=active?mod(t*.7+i/3):0,x=o[0]+(i-1)*24;fade(c,active?smooth(u/.2)*(1-u*.35):.3,()=>A.drop(c,x,mix(o[1]+2,o[1]-14,active?u:0),active?mix(4,9,u):5));}
    A.tag(c,P('汗腺','Sweat gland'),926,466,'#a5e4fb',{right:true,to:[coil[0]+22,coil[1]]});
  }
}
// One clock drives the cards and the signal. The "nervous system" card covers the whole
// trip through both neurons; the effector card lights only when the signal arrives.
const JOURNEY_PERIOD=6,JOURNEY_AT=[0,.18,.76];
const J_SENSE=[.18,.42],J_HAND=[.42,.52],J_MOTOR=[.52,.76];
function journeyClock(s,t){
  if(s.step<0){const U=mod(t/JOURNEY_PERIOD);return{U,stage:U<JOURNEY_AT[1]?0:U<JOURNEY_AT[2]?1:2};}
  const a=JOURNEY_AT[s.step],b=s.step<2?JOURNEY_AT[s.step+1]:1;   // a chosen step loops on its own part
  return{U:a+mod(t/((b-a)*JOURNEY_PERIOD))*(b-a),stage:s.step};
}
const within=(U,[a,b])=>U>=a&&U<b,frac=(U,[a,b])=>(U-a)/(b-a);
function drawJourney(c,s,t){
  const {U,stage}=journeyClock(s,t),gland=s.effect==='gland',sOn=within(U,J_SENSE),mOn=within(U,J_MOTOR),hand=within(U,J_HAND);
  // skin block with a warm source above it
  A.glow(c,92,312,64,C.orange,.55);A.glow(c,92,312,34,C.yellow,.6+.1*Math.sin(t*4));A.sphere(c,92,312,20,'#ffcf4a');
  A.still(c,'skin3',[SKIN3[0]-4,SKIN3[1]-4,SKIN3[2]+8,SKIN3[3]+8],k=>{k.beginPath();k.roundRect(...SKIN3,12);k.clip();A.pic(k,SKIN,SKIN3,{crop:[128,44,559,285],fit:'cover'});noBlue(k);},[SKIN]);
  A.heat(c,96,336,84,3,t,'#ffb066');
  // central nervous system: where the two neurons hand the message over
  if(stage===1)A.still(c,'cnsGlow',[CNS[0]-34,CNS[1]-34,CNS[2]+68,CNS[3]+68],k=>{k.shadowColor=rgba(C.cyan,.7);k.shadowBlur=36;k.fillStyle='#1c3d34';k.beginPath();k.roundRect(...CNS,14);k.fill();});
  A.win(c,CNS,()=>A.still(c,'cns',CNS,k=>A.tissue(k,CNS,['#3f4a5c','#4b4356','#2c2838'],12)),{color:stage===1?C.cyan:'#5c8a7c'});
  // where the central nervous system lies in the body
  const BD=[398,300,176,206],crop=[128,0,490,574],BF=A.frame([746,1000],BD,{crop,fit:'cover'});A.win(c,BD,()=>A.still(c,'body3',BD,k=>{A.tissue(k,BD,['#234a42','#1b3a33','#142a25'],3);A.pic(k,BODY3,BD,{crop,fit:'cover'});},[BODY3]),{color:C.edge});
  if(stage===1){const h=BF.pt(373,75),n=BF.pt(373,330);A.glow(c,...h,34,C.cyan,.6+.15*Math.sin(t*5));A.glow(c,...n,46,C.cyan,.4);}
  const nb=BF.rect([318,22,112,500]);A.link(c,nb,[CNS[0]+20,CNS[1]+CNS[3]-20,CNS[2]-40,20],.4);A.dashed(c,nb,C.yellow,2.2);
  effector(c,t,s.effect,stage===2);
  litNeuron(c,'sense3',SENSORY,'sense',sOn,[84,140,412,372],(k,pal)=>{A.mass(k,[{path:SKIN_IN,w0:7,w1:6},...RECEPT_TIPS.map(p=>({path:A.curve([RECEPTOR,[mix(RECEPTOR[0],p[0],.6),mix(RECEPTOR[1],p[1],.45)],p],2),w0:6,w1:2.6}))],[],A.PAL[pal],{edge:A.EDGE[pal],shadow:'rgba(20,6,4,.6)'});});
  litNeuron(c,gland?'motorG':'motor3',gland?MOTOR_GLAND:MOTOR,'motor',mOn,[492,118,360,396]);
  A.brain(c,350,116,52,hand,t);A.text(c,P('中樞神經（腦、脊髓）','CNS (brain, spinal cord)'),382,122,22,C.white);
  c.save();c.setLineDash([5,5]);c.strokeStyle=C.yellow;c.lineWidth=2.5;c.beginPath();c.arc(...HANDOVER,31,0,TAU);c.stroke();c.restore();
  A.glow(c,150,396,stage===0?48:20,C.yellow,stage===0?.8:.3);
  const sf=SENSORY.long||(SENSORY.long=A.even([...SKIN_IN,...ENDS.terms[2]],3)),M=gland?MOTOR_GLAND:MOTOR,mf=M.long||(M.long=A.even([[518,192],...M.fibre(1)],3));
  if(sOn)A.pulse(c,sf,frac(U,J_SENSE));
  // the message crosses the small gap to the next neuron; the two cells stay apart
  if(hand){const k=frac(U,J_HAND);A.glow(c,...HANDOVER,38,C.cyan,.6);for(let i=0;i<7;i++){const dy=(i-3)*5.4;A.sphere(c,mix(472,508,clamp(k*1.25-Math.abs(dy)*.012)),HANDOVER[1]+dy,3.6,'#8ff2ff');}}
  if(mOn)A.pulse(c,mf,frac(U,J_MOTOR));
  A.tag(c,P('感覺神經元（傳入）','Sensory neuron (in)'),24,128,C.sense,{to:[248,184]});
  A.tag(c,P('運動神經元（傳出）','Motor neuron (out)'),936,262,C.motor,{right:true,to:A.at(M.axon,gland?.36:.45)});
  A.tag(c,P('交接處','Hand-over'),HANDOVER[0],226,C.yellow,{center:true});
  A.card(c,journey[0],26,518,286,46,stage===0,C.yellow);
  A.card(c,journey[1],316,20,330,50,stage===1,C.cyan);
  A.card(c,journey[2],650,518,286,46,stage===2,C.motor);
  A.panel(c,664,20,272,94);A.still(c,'legend3',[676,34,50,70],k=>{A.tube(k,A.even([[682,50],[718,50]]),9,9,A.PAL.sense,{edge:A.EDGE.sense,cap:true});A.tube(k,A.even([[682,86],[718,86]]),9,9,A.PAL.motor,{edge:A.EDGE.motor,cap:true});});
  A.text(c,P('感覺神經元','Sensory neuron'),734,58);A.text(c,P('運動神經元','Motor neuron'),734,94);
  A.wrap(c,P('是兩條不同的神經元：在中樞交接訊息，不是同一條來回。','Two different neurons meet in the CNS; not one neuron going there and back.'),26,592,910,22,C.cyan);
}

// ── Tab 4: reaction-time practice ─────────────────────────────────────────
// 手沿用老師線稿的向量描摹（ruler_hands_1017_v1.js），輪廓與手指關係不變；只把上色改成有明暗的立體膚色。直尺由程式畫，刻度才準。
const RH={s:.64,x0:196,y0:140,top:40,rw:36.4},rhX=(x,rl)=>RH.x0+(x-rl)*RH.s,rhY=(y,dy)=>RH.y0+(y-RH.top+(dy||0))*RH.s;
function rhPath(polys,rl,dy){const p=new Path2D();for(const q of polys){p.moveTo(rhX(q[0],rl),rhY(q[1],dy));for(let k=2;k<q.length;k+=2)p.lineTo(rhX(q[k],rl),rhY(q[k+1],dy));p.closePath();}return p;}
function hand(c,layer,rl,dy){
  const T=globalThis.RulerHandsTrace&&globalThis.RulerHandsTrace[layer];if(!T)return;
  A.still(c,'rh-'+layer+dy,[20,76,390,424],k=>{
    const s=rhPath(T.s,rl,dy),f=rhPath(T.f.flat(),rl,dy),i=rhPath(T.i,rl,dy),top=layer.startsWith('top'),y0=rhY(top?40:400,dy),y1=rhY(top?190:580,dy);
    k.save();k.shadowColor='rgba(0,0,0,.6)';k.shadowBlur=20;k.shadowOffsetY=10;k.fillStyle='#c98a66';k.fill(s,'evenodd');k.restore();
    k.fillStyle=wash(k,[[0,'#ffe9d6'],[.45,'#f0bd98'],[1,'#c47f5c']],rhX(rl,rl)-60,y0,rhX(rl,rl)+40,y1);k.fill(s,'evenodd');
    k.save();k.clip(s,'evenodd');
    // rounded edges: soft darker bands that follow the outline, then reflected light
    for(const [w,a] of [[26,.1],[18,.11],[11,.13],[5,.16]]){k.strokeStyle=`rgba(138,66,38,${a})`;k.lineWidth=w;k.stroke(s);}
    k.save();k.shadowColor='rgba(132,58,32,.75)';k.shadowBlur=9;k.fillStyle='rgba(188,112,78,.55)';k.fill(f,'evenodd');k.restore();
    const rand=rng(layer.length+dy);A.speckle(k,30,y0,360,y1-y0+20,420,['rgba(255,244,232,.22)','rgba(170,90,60,.13)'],rand,1.2);
    for(const [w,a] of [[7,.12],[4,.2]]){k.strokeStyle=`rgba(120,50,28,${a})`;k.lineWidth=w;k.stroke(i);}
    k.restore();k.fillStyle='#5d2c1a';k.fill(i,'evenodd');
  });
}
function ruler(c,top,bottom,skip){
  const xl=RH.x0,xr=RH.x0+RH.rw*RH.s,yt=rhY(top),yb=rhY(bottom),cm=(yb-yt)/30;
  A.still(c,'ruler-'+top,[xl-60,yt-14,150,yb-yt+34],k=>{
    k.save();k.shadowColor='rgba(0,0,0,.65)';k.shadowBlur=12;k.shadowOffsetX=5;k.shadowOffsetY=6;k.fillStyle='#b98436';k.fillRect(xl,yt,xr-xl,yb-yt);k.restore();
    k.fillStyle=wash(k,[[0,'#a87328'],[.12,'#f0cf86'],[.5,'#e2b45e'],[.88,'#f6dda0'],[1,'#94601e']],xl,0,xr,0);k.fillRect(xl,yt,xr-xl,yb-yt);
    k.save();k.beginPath();k.rect(xl,yt,xr-xl,yb-yt);k.clip();const rand=rng(3);for(let i=0;i<34;i++){const x=xl+rand()*(xr-xl),y=yt+rand()*(yb-yt);stroke(k,[[x,y],[x+(rand()-.5)*2,y+24+rand()*46]],rand()<.6?'rgba(134,84,26,.28)':'rgba(255,240,200,.35)',.9);}k.restore();
    k.strokeStyle='#5f3c10';k.lineWidth=1.6;k.strokeRect(xl,yt,xr-xl,yb-yt);
    for(let i=1;i<30;i++){const ty=yb-i*cm,len=i%10===0?14:i%5===0?10:6;stroke(k,[[xr-len,ty],[xr,ty]],'#3b2214',1.5);}
  });
  for(const i of [10,20])if(!(skip&&skip.includes(i)))A.text(c,String(i),xr+8,yb-i*cm+8,22);
  stroke(c,[[RH.x0-26,yb],[xl,yb]],C.muted,2);A.text(c,'0 cm',RH.x0-30,yb+8,22,C.white,'right');
}
const EYE='brain_reflex_ai_1018/eye_dim.png';
function drawReaction(c,s,t){
  A.panel(c,20,76,390,424);A.text(c,P('實體接尺：量落下距離','Ruler drop: measure the distance'),36,110,22,C.yellow);
  const RA=188.2,RC=508.3;
  if(s.phase==='done'){ruler(c,247.7,572,[10]);for(const lx of [510,520.5,531,541.5]){const x=rhX(lx,RC);stroke(c,[[x,rhY(196)],[x,rhY(236)]],'rgba(200,220,232,.7)',2.4);}hand(c,'topC',RC,0);hand(c,'botC',RC,0);A.arrow(c,130,300,130,360,C.cyan,4.5);}
  else if(s.phase==='go'){ruler(c,130.5,454.8);hand(c,'topC',RC,-26);hand(c,'botA',RA,0);}
  else{ruler(c,130.5,454.8);hand(c,'topA',RA,0);hand(c,'botA',RA,0);}
  // the signal panel: a screen in a metal frame; the whole screen turns green
  const go=s.phase==='go',wait=s.phase==='wait',X=436,Y=76,W=504,H=424;
  A.still(c,'scr-'+(go?'go':s.phase==='early'?'early':'dark'),[X-6,Y-6,W+12,H+12],k=>{k.beginPath();k.roundRect(X,Y,W,H,26);k.fillStyle=wash(k,[[0,'#8fa09b'],[.08,'#4b5d58'],[.92,'#2a3a35'],[1,'#141f1b']],0,Y,0,Y+H);k.fill();k.strokeStyle='#0b1a15';k.lineWidth=2;k.stroke();
    const g=k.createRadialGradient(X+W/2,Y+H*.36,30,X+W/2,Y+H/2,350),q=go?['#a8ffc0','#4ade80','#17a34a']:s.phase==='early'?['#a8532c','#7c3a1d','#43190a']:['#2b594c','#1a3d33','#0f2620'];q.forEach((v,i)=>g.addColorStop(i/2,v));k.beginPath();k.roundRect(X+13,Y+13,W-26,H-26,16);k.fillStyle=g;k.fill();k.save();k.clip();k.fillStyle='rgba(255,255,255,.07)';k.beginPath();k.moveTo(X,Y);k.lineTo(X+W*.62,Y);k.lineTo(X+W*.3,Y+H);k.lineTo(X,Y+H);k.fill();k.restore();k.beginPath();k.roundRect(X+13,Y+13,W-26,H-26,16);k.strokeStyle='#07120e';k.lineWidth=3;k.stroke();});
  if(go||wait){c.save();c.strokeStyle=go?C.white:C.orange;c.lineWidth=go?6:4;if(go){c.shadowColor=C.green;c.shadowBlur=26;}c.beginPath();c.roundRect(X+3,Y+3,W-6,H-6,24);c.stroke();c.restore();}
  const mid=X+W/2,msg=go?P('現在！','NOW!'):wait?P('等待……','Wait…'):s.phase==='early'?P('太早了','Too soon'):s.phase==='done'?P(`${s.response} 毫秒`,`${s.response} ms`):P('先按開始','Press start');
  if(!go)A.still(c,'eye4',[mid-92,Y+34,184,126],k=>A.pic(k,EYE,[mid-92,Y+34,184,126],{crop:[60,75,880,600]}),[EYE]);
  if(go){A.glow(c,mid,240,220,'#ffffff',.35+.1*Math.sin(t*12));}
  A.text(c,msg,mid,go?288:286,go?76:48,go?C.deep:C.yellow,'center');
  if(s.scores.length){const max=Math.max(...s.scores,400),x0=mid-(s.scores.length*76-20)/2;s.scores.forEach((v,i)=>{const h=Math.max(8,78*v/max),x=x0+i*76,y=442-h;c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=8;c.shadowOffsetY=3;c.beginPath();c.roundRect(x,y,56,h,[8,8,2,2]);c.fillStyle=wash(c,go?[[0,'#1d5c38'],[1,'#0b2a1a']]:[[0,'#d6fbff'],[.25,'#55e9ff'],[1,'#1d8ea6']],x,0,x+56,0);c.fill();c.restore();});stroke(c,[[x0-14,443],[x0+s.scores.length*76-6,443]],go?C.deep:C.muted,2);A.text(c,P('最近幾次','Recent tries'),mid,474,22,go?C.deep:C.muted,'center');}
  D.hit(X,Y,W,H,'respond',true);
  A.text(c,P('螢幕反應練習，非實體接尺測量','On-screen task, not a physical ruler measurement'),30,552,22,C.cyan);
}

// ── Tab 5: same water, different feel ─────────────────────────────────────
const PALM='assets/hands/hands_1128_v1/open_palm.png',BX=[30,345,660],BT=252,WATER=300;
const basinSide=(x,g=0)=>{const p=new Path2D();p.moveTo(x+g,BT);p.bezierCurveTo(x+12+g,400,x+26+g,452,x+52+g,468-g);p.quadraticCurveTo(x+135,484-g,x+218-g,468-g);p.bezierCurveTo(x+244-g,452,x+258-g,400,x+270-g,BT);p.ellipse(x+135,BT,135-g,17,0,0,Math.PI);p.closePath();return p;};
const wallAt=y=>7+Math.pow(clamp((y-BT)/216),2.2)*40;
const WCOL=[['#ffd2a0','#e08a3c','#8a4312'],['#c4f6f4','#46b4bd','#13616e'],['#cfe6ff','#6b9adb','#25477f']];
function basinBack(c,x,i){
  EL(c,x+135,474,118,13,'rgba(0,0,0,.45)');
  // back wall of the glass bowl, seen through the open rim
  const p=basinSide(x);c.fillStyle='rgba(190,224,226,.13)';c.fill(p);EL(c,x+135,BT,135,17,'rgba(206,236,238,.16)');
  const g=c.createRadialGradient(x+100,WATER-4,10,x+135,WATER,130);g.addColorStop(0,tint(WCOL[i][0],'#ffffff',.3));g.addColorStop(1,WCOL[i][1]);EL(c,x+135,WATER,127,15,g);
}
function basinFront(c,x,i){
  // water body
  c.save();const w=new Path2D();w.ellipse(x+135,WATER,127,15,0,Math.PI,0,true);w.lineTo(x+290,500);w.lineTo(x-20,500);w.closePath();c.clip(basinSide(x,6));
  const g=c.createLinearGradient(0,WATER,0,476);g.addColorStop(0,rgba(WCOL[i][1],.42));g.addColorStop(.5,rgba(WCOL[i][1],.55));g.addColorStop(1,rgba(WCOL[i][2],.86));c.fillStyle=g;c.fill(w);
  const s=c.createLinearGradient(x,0,x+270,0);s.addColorStop(0,'rgba(8,24,24,.45)');s.addColorStop(.18,'rgba(255,255,255,.1)');s.addColorStop(.8,'rgba(255,255,255,0)');s.addColorStop(1,'rgba(8,24,24,.45)');c.fillStyle=s;c.fill(w);c.restore();
  // glass: bright edges, long highlights, thick rim and base
  const p=basinSide(x);c.strokeStyle='rgba(10,26,24,.7)';c.lineWidth=6;c.stroke(p);c.strokeStyle='rgba(222,246,246,.75)';c.lineWidth=2.6;c.stroke(p);
  c.save();c.clip(p);stroke(c,[[x+24,276],[x+34,370],[x+52,440]],'rgba(255,255,255,.5)',6);stroke(c,[[x+40,280],[x+48,360]],'rgba(255,255,255,.28)',3);stroke(c,[[x+244,290],[x+234,390]],'rgba(255,255,255,.28)',5);c.restore();
  for(const [col,lw] of [['rgba(10,26,24,.7)',7],['#dff3f2',4],['rgba(255,255,255,.9)',1.4]]){c.strokeStyle=col;c.lineWidth=lw;c.beginPath();c.ellipse(x+135,BT,135,17,0,0,TAU);c.stroke();}
}
function iceCube(c,x,y,s,r){c.save();c.translate(x,y);c.rotate(r);const p=new Path2D();p.roundRect(-s,-s*.8,2*s,1.7*s,6);const g=c.createLinearGradient(-s,-s,s,s);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(196,228,248,.6)');g.addColorStop(1,'rgba(240,250,255,.85)');c.fillStyle=g;c.fill(p);c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=2;c.stroke(p);c.fillStyle='rgba(120,170,210,.35)';c.beginPath();c.moveTo(-s*.5,-s*.3);c.lineTo(s*.5,-s*.45);c.lineTo(s*.35,s*.5);c.lineTo(-s*.4,s*.4);c.fill();stroke(c,[[-s*.7,-s*.5],[-s*.2,-s*.62]],'#ffffff',2.4);c.restore();}
const HK=.28;
function arm(c,x,tip,right){
  // sleeve of cloth, then the palm picture turned to point down (thumbs toward the middle)
  const wrist=tip-576*HK,im=A.img(PALM);
  if(im.ok){c.save();c.translate(x,tip);if(!right)c.scale(-1,1);c.rotate(Math.PI/2);c.drawImage(im,-754*HK,-400*HK,800*HK,800*HK);c.restore();}
  const top=64,b=Math.max(top+26,wrist+26),col=right?['#123f3b','#2c7f74','#5aa99c']:['#6e3312','#bf6a2c','#e39a5e'],w=34,rand=rng(right?4:2),n=Math.max(3,Math.round((b-top)/18));
  // knitted cloth: matte, a slightly uneven outline, soft folds
  const L=[],R=[];for(let i=0;i<=n;i++){const y=mix(top,b-14,i/n),j=i===0||i===n?0:(rand()-.5)*4.5;L.push([x-w-4*(1-i/n)+j,y]);R.push([x+w+4*(1-i/n)+(rand()-.5)*(i===0||i===n?0:4.5),y]);}
  const LC=A.curve(L,4),RC=A.curve(R,4),p=new Path2D();LC.concat(RC.slice().reverse()).forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));p.closePath();
  const g=c.createLinearGradient(x-w,0,x+w,0);[[0,col[0]],[.22,col[1]],[.42,col[2]],[.66,col[1]],[1,col[0]]].forEach(q=>g.addColorStop(...q));
  c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=10;c.shadowOffsetY=4;c.fillStyle=g;c.fill(p);c.restore();
  c.save();c.clip(p);for(let y=top+3,i=0;y<b;y+=4,i++){c.strokeStyle=i%2?rgba(col[0],.22):rgba(col[2],.2);c.lineWidth=1.4;c.beginPath();c.moveTo(x-w-4,y);c.quadraticCurveTo(x,y+7,x+w+4,y);c.stroke();}
  for(let i=0;i<n-2;i++){const y=top+20+i*((b-top-34)/Math.max(1,n-2)),s=i%2?1:-1;for(const [k,lw,a] of [[col[0],9,.22],[col[0],4,.3]]){c.strokeStyle=rgba(k,a);c.lineWidth=lw;c.lineCap='round';c.beginPath();c.moveTo(x+s*(w+4),y);c.quadraticCurveTo(x+s*12,y+12,x-s*10,y+6);c.stroke();}}c.restore();
  c.strokeStyle=rgba(col[0],.9);c.lineWidth=1.4;c.stroke(p);
  // ribbed cuff
  const q=new Path2D();q.moveTo(x-w-2,b-18);q.quadraticCurveTo(x,b-9,x+w+2,b-18);q.quadraticCurveTo(x+w+4,b-8,x+w,b+1);q.quadraticCurveTo(x,b+11,x-w,b+1);q.quadraticCurveTo(x-w-4,b-8,x-w-2,b-18);q.closePath();c.save();c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=7;c.shadowOffsetY=3;c.fillStyle=g;c.fill(q);c.restore();c.save();c.clip(q);for(let i=-8;i<9;i++)stroke(c,[[x+i*4.4,b-20],[x+i*4.2,b+10]],i%2?rgba(col[0],.5):rgba(col[2],.4),1.7);c.restore();c.strokeStyle=col[0];c.lineWidth=1.4;c.stroke(q);
}
function feeling(c,x,y,warm,label){const w=A.measure(c,label,26)+74,col=warm?'#ffb066':'#8fd4ff';A.glow(c,x,y,64,warm?C.orange:'#38bdf8',.5);c.beginPath();c.roundRect(x-w/2,y-23,w,46,23);c.fillStyle='rgba(11,26,21,.94)';c.fill();c.strokeStyle=col;c.lineWidth=2.5;c.stroke();A.glow(c,x-w/2+27,y,17,warm?C.orange:'#38bdf8',.9);A.sphere(c,x-w/2+27,y,10,warm?'#ff8a3c':'#4db8f5');A.text(c,label,x-w/2+48,y+9,26,col);}
function thermometer(c,x,y){const p=new Path2D();p.roundRect(x-9,y,18,150,9);c.save();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=8;c.fillStyle='#e9f3f3';c.fill(p);EL(c,x,y+154,16,16,'#e9f3f3');c.restore();c.fillStyle=wash(c,[[0,'#8fa7a9'],[.3,'#ffffff'],[1,'#9fb6b8']],x-9,0,x+9,0);c.fill(p);for(let i=0;i<12;i++)stroke(c,[[x+3,y+16+i*10],[x+(i%4?7:9),y+16+i*10]],'#33474a',1.2);const g=c.createRadialGradient(x-5,y+148,1,x,y+154,14);g.addColorStop(0,'#ffc2b8');g.addColorStop(.4,'#e23a34');g.addColorStop(1,'#8a1414');EL(c,x,y+154,13,13,g);stroke(c,[[x-1,y+74],[x-1,y+150]],'#d42a28',5);stroke(c,[[x-2.4,y+76],[x-2.4,y+138]],'#ff9a8c',1.2);c.strokeStyle='rgba(20,44,44,.6)';c.lineWidth=1.2;c.stroke(p);}
const SHOWX=(x,i)=>i?mix(528,795,(x-520)/275):mix(165,413,(x-165)/260);
function drawAdaptation(c,s,t){
  A.still(c,'table',[0,380,960,112],k=>{k.fillStyle=wash(k,[[0,'rgba(96,60,34,0)'],[.18,'#6d472b'],[.75,'#553420'],[1,'#2d1a0f']],0,400,0,490);k.fillRect(0,400,960,90);const rand=rng(9);for(let i=0;i<90;i++){const x=rand()*960,y=424+rand()*62;stroke(k,[[x,y],[x+60+rand()*150,y+(rand()-.5)*3]],rand()<.5?'rgba(255,210,160,.09)':'rgba(26,12,4,.22)',1.4);}});
  A.still(c,'basinB',[0,226,960,266],k=>BX.forEach((x,i)=>basinBack(k,x,i)));
  const p=Math.min(Math.max((t-s.start)/1.5,0),1),dest=s.transfer?[425,520]:[165,795],pos=s.fromPos.map((x,i)=>x+(dest[i]-x)*p);
  const tips=pos.map(x=>{const inside=BX.some(b=>x>b+20&&x<b+250);return inside?mix(250,400,p<1&&s.transfer?Math.abs(1-2*p):1):250;});
  pos.forEach((x,i)=>arm(c,SHOWX(x,i),tips[i],i===1));
  A.still(c,'basinF',[0,226,960,266],k=>BX.forEach((x,i)=>basinFront(k,x,i)));
  // moving water surface, rings around the hands, steam and floating ice
  BX.forEach((x,i)=>{for(let k=0;k<2;k++){const u=mod(t*.3+k/2+i*.2);fade(c,.5*(1-u)*smooth(u/.2),()=>{c.strokeStyle='#f4ffff';c.lineWidth=2;c.beginPath();c.ellipse(x+135,WATER,40+u*80,5+u*9,0,0,TAU);c.stroke();});}});
  for(let i=0;i<5;i++){const u=mod(t*.16+i/5),x=62+i*50,y=294-u*62;fade(c,.55*smooth(u/.25)*(1-u),()=>{const pts=[];for(let k=0;k<=8;k++)pts.push([x+Math.sin(k*.7+t*1.4+i*2)*7,y-k*7]);stroke(c,pts,'rgba(255,240,222,.5)',9);stroke(c,pts,'rgba(255,248,236,.6)',4);});}
  for(let i=0;i<4;i++)iceCube(c,[700,738,858,892][i],WATER-2+Math.sin(t*1.5+i)*2.5,[14,12,13,14][i],.25*(i-1.5)+Math.sin(t+i)*.05);
  A.still(c,'thermo',[584,262,48,200],k=>thermometer(k,604,272));
  BX.forEach((x,i)=>{A.tag(c,['35–40°C','20–25°C','10–15°C'][i],x+135,428,['#ffcf9c','#b8f4f2','#c8e0ff'][i],{center:true});A.text(c,[P('溫水','Warm'),P('中間水','Middle'),P('涼水','Cool')][i],x+135,516,24,C.white,'center');});
  const names=[P('左手','Left hand'),P('右手','Right hand')],nx=pos.map(SHOWX),need=(A.measure(c,names[0])+A.measure(c,names[1]))/2+34,push=Math.max(0,need-(nx[1]-nx[0]))/2;
  names.forEach((p,i)=>A.tag(c,p,nx[i]+(i?push:-push),20,C.yellow,{center:true}));
  if(p>=1){const l=SHOWX(pos[0],0),r=SHOWX(pos[1],1);feeling(c,l-(s.transfer?112:0),s.transfer?150:140,!s.transfer,s.transfer?P('涼','Cool'):P('暖','Warm'));feeling(c,r+(s.transfer?112:0),s.transfer?150:140,s.transfer,s.transfer?P('暖','Warm'):P('涼','Cool'));}
  A.text(c,P('溫度計在中間水盆：讀數不變','The thermometer in the middle reads the same'),480,550,22,C.muted,'center');
  A.text(c,P('老師準備安全水溫；時間壓縮的示意','Teacher checks safe temperatures; time-compressed model'),26,584,22,C.cyan);
}

// ── Tab 6: persistence of vision and visual fatigue ────────────────────────
const BIRD='ecology_ai_1023/EC5_sparrow.png';
const BRASS=['#4d3410','#c99a3c','#fff0b8'];
function wire(c,pts,w){stroke(c,pts,BRASS[0],w+1.6);stroke(c,pts,BRASS[1],w);stroke(c,pts.map(p=>[p[0]-w*.18,p[1]-w*.12]),BRASS[2],w*.36);}
const domeY=x=>-58+(1-Math.sqrt(Math.max(0,1-Math.pow(x/52,2))))*48;
function cage(c,cx,cy,k,part){ // part: 'back' bars behind the bird, 'front' bars before it
  c.save();c.translate(cx,cy);c.scale(k,k);
  if(part!=='front'){EL(c,0,50,58,11,'#5d4014');EL(c,0,48,54,9,'#a77c2e');c.save();c.globalAlpha*=.55;for(const x of [-38,-20,0,20,38])wire(c,A.curve([[x,40],[x,0],[x*.97,-14],[x*.6,-46],[0,-60]],3),1.5);c.restore();}
  if(part!=='back'){for(const x of [-52,-31,-10.5,10.5,31,52])wire(c,A.curve([[x,48+(1-Math.pow(x/54,2))*8],[x,10],[x,-12],[x*.72,-44],[x*.16,-59],[0,-61]],3),2.6);
    for(const y of [-10,50]){const pts=[];for(let i=0;i<=20;i++){const a=i/20*Math.PI;pts.push([Math.cos(a)*(y>0?56:52),y+Math.sin(a)*(y>0?10:7)]);}wire(c,pts,y>0?6:2.8);}
    c.strokeStyle=BRASS[0];c.lineWidth=5;c.beginPath();c.arc(0,-70,7,0,TAU);c.stroke();c.strokeStyle=BRASS[1];c.lineWidth=2.8;c.stroke();EL(c,0,-61,5,4,BRASS[1]);EL(c,-1,-62,2,1.4,BRASS[2]);}
  c.restore();
}
const bird=(c,cx,cy,k)=>A.pic(c,BIRD,[cx-52*k,cy-44*k,104*k,88*k]);
function disc(c,cx,cy,r){c.save();c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=18;c.shadowOffsetY=8;EL(c,cx,cy,r,r,'#d8c69c');c.restore();const g=c.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r*1.05);g.addColorStop(0,'#fffdf2');g.addColorStop(.75,'#f6ead0');g.addColorStop(1,'#cbb588');EL(c,cx,cy,r,r,g);const rand=rng(5);c.save();c.beginPath();c.arc(cx,cy,r-2,0,TAU);c.clip();A.speckle(c,cx-r,cy-r,2*r,2*r,Math.round(r*3),['rgba(150,120,70,.14)','rgba(255,255,255,.4)'],rand,.9);c.restore();c.strokeStyle='#8a734a';c.lineWidth=2;c.beginPath();c.arc(cx,cy,r-1,0,TAU);c.stroke();}
// One side of the card as a cached picture: 'bird', 'cage' or 'both'.
const FACE=[-120,-120,240,240];
function face(c,cx,cy,r,kind,bare){const k=r/120;c.save();c.translate(cx,cy);c.scale(k,k);A.still(c,'face-'+kind+(bare?'-b':''),FACE,q=>{if(!bare)disc(q,0,0,108);if(kind==='disc')return;if(kind!=='bird')cage(q,0,10,1.32,'back');if(kind!=='cage')bird(q,0,kind==='both'?16:4,kind==='both'?1:1.45);if(kind!=='bird')cage(q,0,10,1.32,'front');},[BIRD]);c.restore();}
function cord(c,x0,x1,y,t,vib=0){if(x1-x0<4)return;const pts=[];for(let i=0;i<=16;i++){const u=i/16;pts.push([mix(x0,x1,u),y+Math.sin(u*Math.PI)*vib*Math.sin(t*75)]);}stroke(c,pts,'#5c1420',7);stroke(c,pts,'#d6455a',4.6);c.save();c.setLineDash([3,5]);stroke(c,pts,'#ffb3bd',1.8);c.restore();}
// fruit and night-sky targets; the afterimage uses the same shapes in complementary colours, with soft edges and no detail
function target(c,kind,after){
  const rand=rng(13);
  if(kind==='apple'){
    const body=[[0,-52],[-34,-66],[-72,-42],[-80,4],[-60,56],[-26,80],[0,72],[26,80],[60,56],[80,4],[72,-42],[34,-66]],R=after?['#0f9c8e','#2dd4bf','#a8f7ec']:['#6d0a10','#e0262b','#ff8a72'],lf=after?['#c01a4a','#f43f5e','#ffb0c0']:['#14541f','#2fae48','#a8ee8c'];
    const p=A.closed(body);if(!after){EL(c,2,84,60,9,'rgba(0,0,0,.45)');}
    const g=c.createRadialGradient(-28,-26,4,0,8,100);g.addColorStop(0,R[2]);g.addColorStop(.3,R[1]);g.addColorStop(1,after?R[1]:R[0]);c.fillStyle=g;c.fill(p);
    if(!after){c.save();c.clip(p);for(let i=0;i<70;i++){const a=rand()*TAU,x=Math.cos(a)*78,y0=-50+rand()*30;c.strokeStyle=rand()<.5?'rgba(255,196,120,.2)':'rgba(110,4,14,.2)';c.lineWidth=1+rand()*1.6;c.beginPath();c.moveTo(x*.35,y0);c.quadraticCurveTo(x*1.15,y0+50,x*.9,y0+96+rand()*20);c.stroke();}A.speckle(c,-80,-60,160,140,90,['rgba(255,226,170,.55)'],rand,1);
      const d=c.createRadialGradient(0,-54,2,0,-50,34);d.addColorStop(0,'rgba(60,24,4,.9)');d.addColorStop(1,'rgba(60,24,4,0)');c.fillStyle=d;c.beginPath();c.ellipse(0,-52,34,14,0,0,TAU);c.fill();EL(c,-36,-26,13,24,'rgba(255,255,255,.35)',.45);EL(c,-40,-34,5,9,'rgba(255,255,255,.8)',.45);c.restore();}
    A.tube(c,A.curve([[0,-50],[2,-68],[10,-86]]),after?6:7,after?6:9,after?['#cbd5e1']:A.ramp('#3b1c08','#8a5224','#d9a064',7),after?{}:{edge:'#2a1204'});
    const L=new Path2D();L.moveTo(4,-66);L.bezierCurveTo(18,-98,50,-96,68,-74);L.bezierCurveTo(50,-52,22,-50,4,-66);const lg=c.createLinearGradient(10,-92,44,-52);lg.addColorStop(0,lf[2]);lg.addColorStop(.45,lf[1]);lg.addColorStop(1,after?lf[1]:lf[0]);c.fillStyle=lg;c.fill(L);
    if(!after){c.save();c.clip(L);stroke(c,A.curve([[4,-66],[34,-76],[68,-74]]),'#d4f7b8',2);for(let i=0;i<5;i++){const x=16+i*10,y=-70-i*1.4;stroke(c,[[x,y],[x+9,y-13]],'rgba(212,247,184,.6)',1);stroke(c,[[x,y],[x+11,y+11]],'rgba(212,247,184,.6)',1);}c.restore();c.strokeStyle='#0f3f18';c.lineWidth=1.4;c.stroke(L);}
  }else{
    const sky=after?['#fef9c3','#fde86a','#facc15']:['#3f74f0','#1d4ed8','#0f2a80'],mo=after?['#93c0ff','#3b82f6','#2f6ee0']:['#fffbd0','#fde047','#d99a14'];
    const g=c.createRadialGradient(-20,-22,8,0,4,84);sky.forEach((v,i)=>g.addColorStop(i/2,v));EL(c,0,4,84,84,g);
    if(!after){c.strokeStyle='#0a1c50';c.lineWidth=2.5;c.beginPath();c.arc(0,4,84,0,TAU);c.stroke();}
    const m=new Path2D(),a=.72*Math.PI;m.arc(-4,4,54,-a,a,false);m.bezierCurveTo(16,32,16,-24,-4+54*Math.cos(-a),4+54*Math.sin(-a));m.closePath();
    if(!after){c.save();c.shadowColor='rgba(255,224,90,.8)';c.shadowBlur=20;c.fillStyle=mo[1];c.fill(m);c.restore();}
    const q=c.createRadialGradient(28,-14,4,6,6,62);mo.forEach((v,i)=>q.addColorStop(i/2,v));c.fillStyle=q;c.fill(m);
    if(!after){c.save();c.clip(m);for(const [x,y,r] of [[36,-10,7],[30,18,9],[40,6,4],[12,44,6],[16,-38,5],[24,34,4],[30,-28,4]]){EL(c,x,y,r,r*.9,'rgba(176,118,16,.35)');EL(c,x+1.4,y+1.6,r*.8,r*.7,'rgba(255,248,190,.4)');}c.restore();}
    const star=(x,y,s)=>{c.beginPath();for(let i=0;i<10;i++){const r=i%2?s*.42:s,b=i*Math.PI/5-Math.PI/2;c.lineTo(x+Math.cos(b)*r,y+Math.sin(b)*r);}c.closePath();c.fill();};c.fillStyle=mo[1];star(-38,4,14);
  }
}
// One line, or two centred lines when the English text is too wide for its panel.
function centred(c,p,x,y,w,col){const rows=A.splitLines(c,D.tr(p),w);rows.forEach((r,i)=>A.text(c,r,x,y+(i-(rows.length-1)/2)*28,22,col,'center'));}
const cross=(c,x,y,col='#0f172a')=>{for(const [k,w] of [['rgba(255,255,255,.75)',6.4],[col,3.4]]){stroke(c,[[x-10,y],[x+10,y]],k,w);stroke(c,[[x,y-10],[x,y+10]],k,w);}};
function drawVision(c,s,t){
  if(s.exp==='persistence'){
    A.text(c,P('視覺暫留：影像消失後，視覺印象仍短暫停留約 0.1 秒','Persistence of vision: an image lingers for ~0.1 s after it disappears'),26,40,24,C.yellow);
    A.panel(c,24,58,442,446);A.panel(c,490,58,446,446);
    A.text(c,P('雙面旋轉卡（一面鳥、一面籠）','Two-sided spinning card'),42,92,22,C.yellow);A.text(c,P('眼睛與腦看到的畫面','What your eyes and brain perceive'),508,92,22,C.yellow);
    // the two sides of the card
    face(c,94,158,56,'bird');face(c,304,158,56,'cage');A.wrap(c,P('正面：鳥','Front: bird'),150,166,92,22);A.wrap(c,P('背面：籠','Back: cage'),360,166,92,22);
    const speed=s.speed==='fast'?72:s.speed==='slow'?3.2:0,ang=speed?t*speed:0,fs=Math.cos(ang),cx=245,cy=344,r=98,fast=s.speed==='fast';
    const w=fast?88:88*Math.max(.08,Math.abs(fs));cord(c,44,cx-w,cy,t,fast?3:0);cord(c,cx+w,446,cy,t,fast?3:0);
    if(speed){c.save();c.setLineDash([7,6]);c.strokeStyle=fast?C.cyan:rgba(C.white,.5);c.lineWidth=2.6;c.beginPath();c.ellipse(cx,cy,108,30,0,0,TAU);c.stroke();c.restore();for(const q of [0,Math.PI]){const a=(fast?t*5:ang)+q;A.glow(c,cx+Math.cos(a)*108,cy+Math.sin(a)*30,12,fast?C.cyan:C.white,.8);}}
    if(fast){
      face(c,cx,cy,r,'disc');
      for(const ph of [0,.8,1.6]){const rx=Math.max(4,88*Math.abs(Math.cos(ang+ph)));c.strokeStyle='rgba(110,86,44,.28)';c.lineWidth=2;c.beginPath();c.ellipse(cx,cy,rx,88,0,0,TAU);c.stroke();}
      fade(c,.82+.18*Math.sin(ang),()=>face(c,cx,cy,r,'cage',true));fade(c,.82-.18*Math.sin(ang),()=>face(c,cx,cy,r,'bird',true));
    }else{c.save();c.translate(cx,cy);c.scale(Math.max(.08,Math.abs(fs)),1);face(c,0,0,r,fs>=0?'bird':'cage');c.restore();}
    A.text(c,fast?P('快速旋轉中（兩面疊合！）','Spinning fast (merged!)'):s.speed==='slow'?P('慢速翻轉中','Flipping slowly'):P('靜止（正面）','Still (front)'),cx,484,22,fast?C.yellow:C.white,'center');
    const px=713,py=254;if(fast)A.glow(c,px,py,190,C.cyan,.4);face(c,px,py,146,fast?'both':fs>=0?'bird':'cage');c.strokeStyle=fast?C.cyan:C.edge;c.lineWidth=fast?5:3;c.beginPath();c.arc(px,py,133,0,TAU);c.stroke();
    A.wrap(c,fast?P('籠中鳥！（前一張影像還沒消失就疊上下一張）','Bird in the cage! (Images overlap before fading)'):s.speed==='slow'?P('鳥與鳥籠輪流出現（間隔太久，無法疊合）','Bird and cage alternate (too slow to merge)'):P('只看到單面圖案','Only one side is seen'),506,430,424,22,fast?C.yellow:C.white);
    A.panel(c,24,518,912,62);const pos=P('正片後像：視覺暫留看到的顏色與原物相同。例：雨滴成線、揮動仙女棒、卡通與電影。','Positive afterimage: same colour as the object (e.g., rain streaks, sparklers, animation).');A.wrap(c,pos,42,A.measure(c,pos)>880?543:557,880,22,C.cyan);
    return;
  }
  A.text(c,P('視覺疲勞：凝視鮮豔圖案後看白紙，浮現顏色互補的「負片後像」','Visual fatigue: staring at bright colours reveals a complementary afterimage'),26,40,24,C.yellow);
  A.panel(c,24,58,442,424);A.panel(c,490,58,446,424);
  A.text(c,P('① 凝視區：盯住中心「＋」字','1. Stare at the center + cross'),42,92,22,C.yellow);A.text(c,P('② 白紙區：移開視線看這裡','2. Look at the white paper here'),508,92,22,C.yellow);
  const white=s.step==='white';
  A.still(c,'targ-'+s.target,[40,104,410,296],k=>{k.beginPath();k.roundRect(46,108,398,286,16);k.fillStyle=wash(k,[[0,'#1b3a32'],[1,'#0f231d']],0,108,0,394);k.fill();k.strokeStyle=C.edge;k.lineWidth=2;k.stroke();k.translate(245,250);k.scale(1.38,1.38);target(k,s.target,false);});
  cross(c,245,255.5);
  const progress=white?1:clamp((t-s.stepStart)/12);
  c.beginPath();c.roundRect(46,406,398,20,10);c.fillStyle='#0c1d17';c.fill();c.strokeStyle=C.edge;c.lineWidth=2;c.stroke();const bw=Math.max(16,394*progress),bc=progress>=1?C.yellow:C.cyan;c.beginPath();c.roundRect(48,408,bw,16,8);c.fillStyle=wash(c,[[0,tint(bc,'#ffffff',.6)],[.5,bc],[1,tint(bc,'#10201a',.35)]],0,408,0,424);c.fill();
  A.text(c,white?P('受器已產生視覺疲勞 → 請看右側白紙！','Fatigue reached → look at white paper!'):P(`受器持續受刺激（疲勞累積 ${Math.round(progress*100)}%）`,`Receptors adapting (${Math.round(progress*100)}%)`),245,460,22,progress>=1?C.yellow:C.white,'center');
  A.still(c,'paper',[500,98,426,318],k=>{k.save();k.shadowColor='rgba(0,0,0,.6)';k.shadowBlur=18;k.shadowOffsetY=8;k.fillStyle='#f8fafc';k.beginPath();k.moveTo(512,108);k.lineTo(914,108);k.lineTo(914,400);k.quadraticCurveTo(700,404,512,400);k.closePath();k.fill();k.restore();k.fillStyle=wash(k,[[0,'rgba(255,255,255,0)'],[1,'rgba(150,164,172,.2)']],512,108,914,400);k.fillRect(512,108,402,292);const rand=rng(8);A.speckle(k,512,108,402,290,500,['rgba(120,136,146,.09)','rgba(255,255,255,.6)'],rand,.9);});
  if(white){
    c.strokeStyle=C.cyan;c.lineWidth=4;c.strokeRect(512,108,402,292);
    const f=.62+.16*Math.sin(t*2.5);
    // three slightly shifted copies give the soft edge of an afterimage
    for(const [dx,dy,a] of [[-2.5,0,.4],[2.5,1,.4],[0,-1.5,.55]])fade(c,f*a*1.25,()=>A.stillAt(c,'after-'+s.target,[-120,-130,240,240],713+dx,250+dy,1.38,k=>target(k,s.target,true)));
    cross(c,713,255.5,'#475569');
    centred(c,s.target==='apple'?P('浮現「青綠蘋果＋紅葉」負片後像！','A cyan-green apple with a red leaf appears!'):P('浮現「藍月亮＋黃底」負片後像！','A blue moon on a yellow background appears!'),713,452,420,C.yellow);
  }else{cross(c,713,255.5,'#334155');centred(c,P('盯完左圖後，點上方「② 看白紙」','After staring, tap "2. Look at white paper"'),713,452,420,C.muted);}
  A.panel(c,24,496,912,86);
  const lead=P('負片後像（互補色）：','Negative afterimage:'),pairs=[['#ef4444','#2dd4bf',P('紅 ⇄ 綠','Red ⇄ Green')],['#3b82f6','#fde047',P('藍 ⇄ 黃','Blue ⇄ Yellow')],['#1e293b','#f8fafc',P('黑 ⇄ 白','Black ⇄ White')]],wl=A.measure(c,lead),ws=pairs.map(q=>64+A.measure(c,q[2])),gap=(872-wl-ws.reduce((a,b)=>a+b,0))/3;
  A.text(c,lead,42,547,22,C.cyan);let x=42+wl;pairs.forEach(([a,b,l],i)=>{x+=gap;A.sphere(c,x+14,539,14,a);A.sphere(c,x+42,539,14,b);A.text(c,l,x+64,547);x+=ws[i];});
}

const tabs=[
 {id:'senses',title:P('誰先收到？','Who detects it?'),sub:P('刺激與受器','Stimuli and receptors'),hook:P('聞到便當香味，是鼻子把食物送到腦裡，還是傳了一則訊息？','Does your nose send food to the brain, or a message about its smell?'),
  body:P('刺激是環境或體內的變化；受器接收刺激。點選感覺器官，放大看它接收哪一種訊息。','A stimulus is a change outside or inside the body. Select a sense organ to inspect what its receptors detect.'),
  closure:P('感覺器官內含受器；受器接收刺激，再由神經系統傳遞訊息。','Sense organs contain receptors. Receptors detect stimuli; the nervous system carries the signals.'),
  reading:P('刺激不一定來自體外，體內的變化也能被偵測。受器、神經系統與動器的分工，使動物可以協調反應。動器包括肌肉與腺體：肌肉收縮能產生動作；腺體分泌也能構成反應，例如汗腺分泌汗液。','Stimuli can arise inside the body as well as outside. Receptors, the nervous system and effectors cooperate. Effectors include muscles and glands: contraction produces movement, while secretion can also be a response, such as sweat release.'),
  sources:[],init:()=>({running:true,sense:0}),controls:()=>[choice(P('感覺器官','Sense organ'),'sense',senses.map((q,i)=>[i,q.name]))],
  explain:s=>({title:senses[s.sense].name,text:senses[s.sense].loc}),draw:drawSenses},
 {id:'neuron',title:P('一顆細胞也能傳訊','A cell carries messages'),sub:P('神經元與神經纖維','Neurons and nerve fibres'),hook:P('這麼多分枝，是很多顆細胞黏在一起嗎？','Are all these branches separate cells stuck together?'),
  body:P('神經元是傳遞訊息的基本單位。神經纖維是細胞向外延伸的突起，不是另一顆細胞。','A neuron is a basic unit for carrying signals. Its nerve fibres are extensions of the cell, not separate cells.'),
  closure:P('神經元含細胞本體和延伸的神經纖維；許多神經纖維集合成束，形成神經。','A neuron has a cell body and extending nerve fibres. Bundles of nerve fibres form nerves.'),
  reading:P('細胞本體中有細胞核，維持神經元的生長與代謝。延伸出去的神經纖維可傳遞訊息：樹突多而短，軸突通常較長。神經元、神經纖維與整條神經是不同的層級：神經是許多神經纖維集合成的一束。圖中大小為示意。','The cell body contains the nucleus and maintains growth and metabolism. Its extending fibres carry signals: dendrites are many and short, while the axon is usually longer. A neuron, a nerve fibre and a whole nerve are different levels: a nerve is a bundle of many nerve fibres. Sizes are schematic.'),
  sources:[],init:()=>({running:true,part:'body'}),controls:()=>[choice(P('放大位置','Enlarge'),'part',[['body',P('細胞本體','Cell body')],['fibre',P('神經纖維','Nerve fibres')],['nerve',P('神經','Nerve')]])],
  explain:s=>({title:s.part==='body'?P('細胞本體內有細胞核','The cell body contains a nucleus'):s.part==='fibre'?P('細長突起仍是細胞的一部分','Extensions remain part of the cell'):P('神經是一束神經纖維','A nerve is a bundle of fibres'),
   text:s.part==='body'?P('放大鏡裡是細胞本體；紫色構造是細胞核。細胞本體的臉只是擬人化裝飾。','The magnifier shows the cell body; the purple structure is the nucleus. The face is only decoration.'):s.part==='fibre'?P('沿著細胞突起傳遞訊息；發亮符號代表訊息到達，不是分子在神經裡一路跑。','Signals travel along cell extensions. The glow represents a signal arriving, not a molecule travelling along the entire nerve.'):P('許多神經元的神經纖維並排在一起，外面有膜包住，就成了一條神經；每條纖維各自傳自己的訊息。神經元的細胞本體不在這一束裡。神經不是一顆神經元。','The fibres of many neurons run side by side, wrapped together, to form a nerve; each fibre carries its own signal. The cell bodies are outside the bundle. A nerve is not a single neuron.')}),draw:drawNeuronTab},
 {id:'journey',title:P('有收到，還要有回應','Detect, then respond'),sub:P('受器、整合與動器','Receptors, integration, effectors'),hook:P('天氣熱時不只會想開冷氣，還會流汗。這兩種反應的動器相同嗎？','In heat you may move toward a fan and also sweat. Are the effectors the same?'),
  body:P('用同一套接收、整合、反應的流程，比較肌肉動作與腺體分泌。','Compare muscle movement and gland secretion using the same detect–integrate–respond model.'),
  closure:P('動器不只有肌肉，腺體也是動器。完整反應需要受器、傳訊與整合、動器共同完成。','Effectors include glands as well as muscles. A complete response requires detection, signaling and integration, then an effector.'),
  sources:[],init:()=>({running:true,effect:'muscle',step:-1}),controls:()=>[choice(P('動器','Effector'),'effect',[['muscle',P('肌肉收縮','Muscle contracts')],['gland',P('汗腺分泌','Sweat gland secretes')]]),stepControls(journey)],
  explain:s=>({title:journey[journeyClock(s,s.elapsed||0).stage],text:s.effect==='muscle'?P('皮膚受器接收溫度刺激，訊息由感覺神經元傳到中樞神經；中樞整合後，再由另一條運動神經元把訊息傳到肌肉，肌肉收縮產生動作。傳入和傳出是兩條不同的神經元。此圖只呈現分工，不等同特定反射弧。','Skin receptors detect temperature. A sensory neuron carries the message to the central nervous system; after integration, a different motor neuron carries it to a muscle, which contracts to produce movement. The incoming and outgoing paths are two different neurons. This diagram shows roles, not a specific reflex arc.'):P('一樣由感覺神經元傳入、中樞整合，再由另一條傳出的神經元把訊息送到汗腺；汗腺分泌汗液，並不是肌肉收縮。汗液蒸發有助散熱。','Again a sensory neuron carries the message in and the CNS integrates it; a different outgoing neuron then reaches the sweat gland, which secretes rather than contracts. Evaporation of sweat helps heat loss.')}),draw:drawJourney},
 {id:'reaction',title:P('看到就能立刻動？','Can you react instantly?'),sub:P('反應時間','Reaction time'),hook:P('不要預猜！等畫面真的變綠，再按「反應」。多做幾次，結果一樣嗎？','Do not guess! Wait until the panel turns green, then respond. Are repeated results identical?'),
  body:P('這是螢幕視覺反應練習。真實接尺實驗看的是直尺落下的距離；本練習量的是畫面變色到按鍵的時間。','This is an on-screen visual reaction task. The physical ruler experiment uses the falling distance; this task measures the interval from colour change to your press.'),
  closure:P('刺激接收、訊息整合與肌肉反應都需要時間。練習、注意力與測量方式可能影響結果。','Detection, integration and muscle responses take time. Practice, attention and the measurement method can affect results.'),
  reading:P('接尺時，受試者手臂平放桌上，拇指與食指對準 0 cm 但不碰尺；主試者不預告放手時刻。量落下距離，重複五次，再交換角色。不要把掉尺距離直接當成時間。這裡的毫秒數包含畫面更新與裝置輸入延遲，不是診斷工具，也不能拿不同裝置的成績當能力排名。','In the ruler task, rest the arm on the table and align thumb and index finger with 0 cm without touching the ruler. The tester releases it without warning. Measure the falling distance, repeat five times, then exchange roles. Distance is not time. On-screen milliseconds include display and input delays: they are not diagnostic and should not rank ability across devices.'),
  
  sources:[],noPause:true,init:()=>({running:true,phase:'idle',scores:[],trial:0}),
  controls:s=>[{label:P('操作','Task'),items:[{label:P('開始等待','Start waiting'),key:'start',value:true,disabled:s.phase==='wait'||s.phase==='go'},{label:P('反應！','Respond!'),key:'respond',value:true,disabled:s.phase==='idle'||s.phase==='done'||s.phase==='early'}]}],
  act(s,k){if(k==='start'){s.phase='wait';s.trial++;s.due=performance.now()+2000+Math.random()*2500;s.response=0;}if(k==='respond'){if(s.phase==='wait')s.phase='early';else if(s.phase==='go'){s.response=Math.round(performance.now()-s.onset);s.scores.push(s.response);s.scores=s.scores.slice(-5);s.phase='done';}}},
  cancel(s){if(s.phase==='wait'||s.phase==='go')s.phase='idle';},
  update(s,now){if(s.phase==='wait'&&now>=s.due){s.phase='go';s.onset=now;return true;}return false;},
  explain:s=>({title:s.phase==='go'?P('現在按下！','Respond now!'):s.phase==='wait'?P('等待變綠，不要預猜','Wait for green; do not guess'):s.phase==='early'?P('搶先了，這次不計','Too early; trial excluded'):s.phase==='done'?P(`${s.response} 毫秒`,`${s.response} ms`):P('準備好再開始','Start when ready'),text:s.scores.length?P(`最近 ${s.scores.length} 次：${s.scores.join('、')} 毫秒。結果包含裝置延遲。`,`Last ${s.scores.length}: ${s.scores.join(', ')} ms. Results include device delays.`):P('可按控制鍵，也可點右側大方塊；變綠後才反應。','Use the button or tap the large panel. Respond only after it turns green.')}),draw:drawReaction},
 {id:'adaptation',title:P('同一盆水，感覺不同','Same water, different feel'),sub:P('溫度感覺與適應','Temperature and adaptation'),hook:P('兩隻手放進同一盆水，一隻說冷、一隻說熱，誰說錯了？','Both hands enter the same water. One feels cold, one warm. Who is wrong?'),
  body:P('先讓一手接觸溫水、一手接觸涼水，再一起移到中間水盆。動畫是感覺比較模型，不是真實溫度量測。','First expose one hand to warm water and the other to cool water, then move both to the middle basin. This model compares sensations; it does not measure temperature.'),
  closure:P('感覺會受先前刺激影響；判斷水溫要靠溫度計，不能只靠手的感覺。','Prior stimulation affects sensation. Use a thermometer, not touch alone, to determine water temperature.'),
  reading:P('課本條件：溫水約 35～40°C，中間水約 20～25°C，涼水約 10～15°C；先接觸兩端水盆約 30 秒，再移到中間。由老師準備、確認水溫；不要使用極冷或極熱的水。這個活動比較的是感覺，不是證明中間水盆有兩種溫度。','Textbook conditions: warm water about 35–40°C, middle water about 20–25°C, cool water about 10–15°C. After about 30 seconds in the outer basins, move both hands to the middle. A teacher should prepare and check temperatures; avoid extreme heat or cold. The task compares sensations, not two temperatures in one basin.'),
  sources:[],init:()=>({running:true,transfer:false,fromPos:[165,795],start:0}),
  act(s,k,v){const p=Math.min(Math.max((s.elapsed-s.start)/1.5,0),1),dest=s.transfer?[425,520]:[165,795];s.fromPos=s.fromPos.map((x,i)=>x+(dest[i]-x)*p);s.transfer=v;s.start=s.elapsed;},
  controls:()=>[choice(P('手的位置','Hands'),'transfer',[[false,P('先接觸兩端','Outer basins first')],[true,P('一起移到中間','Both to the middle')]])],
  explain:s=>({title:s.transfer?P('相同水溫，感覺相對','Same temperature, relative sensations'):P('先前刺激不同','Different prior stimuli'),text:s.transfer?P('先接觸溫水的手，移到中間常覺得較冷；先接觸涼水的手，移到中間常覺得較暖。','The hand from warm water often feels cooler in the middle; the hand from cool water often feels warmer.'):P('兩手先接觸不同溫度的水；比較前先保持中間水盆的溫度相同。','The hands first encounter different temperatures. Keep the middle basin unchanged for the comparison.')}),draw:drawAdaptation},
 {id:'vision',title:P('影像怎麼還在？','Why does the image stay?'),sub:P('視覺暫留與視覺疲勞','Persistence and visual fatigue'),
  hook:P('快速翻轉一面畫鳥、一面畫鳥籠的卡片，為什麼小鳥會進到籠子裡？盯著紅蘋果看 20 秒再看白紙，為什麼會浮現「綠蘋果」？','Spin a card with a bird on one side and a cage on the other—why does the bird appear inside the cage? Stare at a red apple for 20 seconds, then look at white paper—why does a green apple appear?'),
  body:P('切換「視覺暫留」與「視覺疲勞」兩個實驗：觀察快速旋轉雙面卡如何疊合成「籠中鳥」（正片後像），以及長時間凝視鮮豔圖案後在白紙上浮現的互補色「負片後像」。','Switch between Persistence of Vision and Visual Fatigue: see how a fast-spinning card merges a bird and cage (positive afterimage), and how staring at bright colours produces a complementary negative afterimage on white paper.'),
  closure:P('視覺印象在刺激消失後仍短暫停留（視覺暫留）；若受器長時間受同一色光刺激而疲勞，移開視線看白紙會出現形狀相同、顏色互補的負片後像。','Visual impressions linger briefly after a stimulus ends (persistence of vision). When colour receptors fatigue from prolonged staring, looking at white paper reveals a complementary-colour negative afterimage.'),
  reading:P('凝視物體後移開視線，影像仍短暫留存的現象稱為後像。若只短暫觀看，因視覺暫留而出現與原物顏色相同的「正片後像」，例如快速旋轉籠中鳥卡片、雨滴連成細線、卡通與電影的連續畫面。若長時間凝視鮮豔色塊（約 20 秒），負責該色光的視覺受器產生疲勞，改看白紙時該色光反應減弱，便會看到互補色的「負片後像」：紅配綠、藍配黃、黑配白。','An image remaining briefly after looking away is an afterimage. Brief viewing produces a positive afterimage of the same colour through persistence of vision—as in a bird-in-cage thaumatrope, rain streaks, and animation. Prolonged staring (about 20 s) fatigues specific colour receptors; looking at white paper then produces a complementary negative afterimage: red with green, blue with yellow, and black with white.'),
  sources:[],
  init:()=>({running:true,exp:'persistence',speed:'fast',target:'apple',step:'stare',stepStart:0}),
  act(s,k,v){
    s[k]=v;
    if(k==='exp'||k==='target'){s.step='stare';s.stepStart=s.elapsed||0;}
    if(k==='step')s.stepStart=s.elapsed||0;
  },
  controls:s=>s.exp==='persistence'
    ?[
      choice(P('實驗切換','Experiment'),'exp',[['persistence',P('視覺暫留：籠中鳥','Persistence: Bird in cage')],['fatigue',P('視覺疲勞：互補色後像','Visual fatigue: Afterimage')]]),
      choice(P('翻轉速度','Spin speed'),'speed',[['still',P('靜止看單面','Still')],['slow',P('慢速翻轉','Slow flip')],['fast',P('快速旋轉','Fast spin')]])
    ]
    :[
      choice(P('實驗切換','Experiment'),'exp',[['persistence',P('視覺暫留：籠中鳥','Persistence: Bird in cage')],['fatigue',P('視覺疲勞：互補色後像','Visual fatigue: Afterimage')]]),
      choice(P('凝視圖案','Target'),'target',[['apple',P('紅蘋果＋綠葉','Red apple & green leaf')],['moon',P('黃月亮＋藍夜空','Yellow moon & blue sky')]]),
      choice(P('實驗步驟','Step'),'step',[['stare',P('① 凝視左圖中心','1. Stare at center')],['white',P('② 看右側白紙','2. Look at white paper')]])
    ],
  explain:s=>s.exp==='persistence'
    ?({
      title:s.speed==='fast'?P('視覺暫留：兩面影像疊合成「籠中鳥」','Persistence of vision: bird and cage merge'):P('翻轉太慢時，兩面影像不會疊合','When flipped slowly, the two sides do not merge'),
      text:s.speed==='fast'
        ?P('當卡片快速旋轉，正面「小鳥」的視覺印象還沒消失（約停留 0.1 秒），背面「鳥籠」的影像就傳到腦中，兩者疊合看起來就像小鳥關在籠子裡！','When the card spins rapidly, the impression of the bird lingers (~0.1 s) while the cage arrives, so the brain perceives the bird inside the cage.')
        :P('靜止或慢速翻轉時，前一張影像已經消失才出現下一張，因此只會輪流看到單獨的小鳥或空的鳥籠。','When still or flipping slowly, one image fades before the next arrives, so you only see the bird or the empty cage in turn.')
    })
    :({
      title:s.step==='white'?P('視覺疲勞：白紙上浮現互補色「負片後像」','Visual fatigue: complementary afterimage on white paper'):P('凝視中心「＋」字，讓特定色光受器疲勞','Stare at the + cross to fatigue colour receptors'),
      text:s.step==='white'
        ?P(s.target==='apple'
          ?'久看紅蘋果與綠葉後，接收紅光與綠光的受器分別疲勞；移到白紙（反射各種色光）時，疲勞受器反應減弱，腦中便浮現互補色「青綠蘋果＋紅葉」的負片後像。'
          :'久看黃月亮與藍底後，移到白紙時，疲勞受器反應減弱，腦中便浮現互補色「藍月亮＋黃底」的負片後像。',
          s.target==='apple'
          ?'After staring at the red apple and green leaf, those colour receptors fatigue. On white paper, the complementary cyan-green apple and red leaf appear.'
          :'After staring at the yellow moon on blue, looking at white paper reveals the complementary blue moon on yellow.')
        :P('請專心盯住左側圖案中央的「＋」字約 15～20 秒不要眨眼或移開，再點選「② 看右側白紙」觀察後像。','Fix your gaze on the center + of the left figure for 15–20 seconds, then select "2. Look at white paper" to observe the afterimage.')
    }),
  draw:drawVision}
];
const tabsHost=document.getElementById('lessonTabs');if(tabsHost)tabsHost.style.setProperty('--tab-count','3');
B.register({id:'nervous',title:P('神經訊息：刺激到反應','Nerve signals: from stimulus to response'),subtitle:P('受器、神經元、動器，與可以親自嘗試的反應練習','Receptors, neurons, effectors and a reaction task you can try yourself'),cover:'assets/covers/biology_nervous_1009_v1.jpg',tabs});
})();
