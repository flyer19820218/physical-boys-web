(function(root){
'use strict';
function newtonFilm(pics){
'use strict'
const len=[5.1,5.4,2.1,3.2],tau=2*Math.PI,white='#fff8e4',yellow='#ffe197',blue='#92e7f3',amber='#ffb465',mint='#a7ecce';
let c,cn=1,info=false,lesson=null;
const L=(z,e)=>cn?z:e,clip=t=>Math.max(0,Math.min(1,t)),ease=t=>(t=clip(t),t*t*(3-2*t)),mod=(t,l)=>t-l*Math.floor(t/l);
function poly(path,col,line,width=1.25){const p=new Path2D(path);if(col){c.fillStyle=col;c.fill(p)}if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke(p)}}
function square(x,y,w,h,f){c.fillStyle=f;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,col){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);c.fillStyle=col;c.fill()}
function grad(x,y,x1,y1,...cs){let g=c.createLinearGradient(x,y,x1,y1);cs.forEach((t,i)=>g.addColorStop(i/(cs.length-1),t));return g}
function label(q,x,y,size,col=white,a='left',w=500){
 c.save();c.textBaseline='middle';c.textAlign=a;c.fillStyle=col;c.font='bold '+size+'px "PingFang TC","Heiti TC","Noto Sans CJK TC","Microsoft JhengHei",sans-serif';
 c.shadowColor='rgba(0,0,0,.55)';c.shadowBlur=5;c.shadowOffsetY=1.8;c.fillText(q,x,y,w);c.restore()
}
function arrow(x,y,w,col){
 c.save();c.translate(x,y);c.beginPath();c.moveTo(0,-3);c.lineTo(w-14,-3);c.lineTo(w-14,-8);c.lineTo(w,0);c.lineTo(w-14,8);c.lineTo(w-14,3);c.lineTo(0,3);c.closePath();c.fillStyle=col;c.fill();c.restore();
}
function shadow(x,y,w,h,a=.5){
 c.save();c.translate(x,y);c.scale(w,h);let g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba(24,14,17,'+a+')');g.addColorStop(.66,'rgba(22,18,16,'+a*.59+')');g.addColorStop(1,'rgba(17,9,6,0)');square(-1,-1,2,2,g);c.restore();
}
function part(i,x,y,w,h){c.drawImage(pics[i],x,y,w,h,x,y,w,h)}
function room(off=0,h=540,ground=470){
 const dy=Math.round(ground-h*.087),bottom=h-dy;
 c.save();c.beginPath();c.rect(0,0,960,h);c.clip();
 function tile(w,offset,y,Y,b,H){
  for(let s=Math.floor(offset/w);s<=Math.floor((960+offset)/w);s++){
   c.save();c.translate(s*w-offset,0);if(s%2){c.translate(w,0);c.scale(-1,1)}
   c.drawImage(pics.room,0,y,975,b,-.35,Y,w+.7,H);c.restore()
  }
 }
 tile(796,off,0,0,773,dy+.1)
 tile(582,off,772,dy,169,bottom)
 square(0,0,960,h,grad(0,0,0,h,'rgba(0,17,15,.50)','rgba(0,28,21,.13)','rgba(0,15,11,.02)'));
 square(0,dy-8,960,20,grad(0,dy-8,0,dy+12,'rgba(3,22,18,0)','rgba(19,20,14,.34)','rgba(42,27,13,0)'));
 c.restore()
}
// The toe rolls on a point fixed in the room until it leaves the floor.
// Phase in units of half-strides, coordinates in the original cel's pixels.
function shoePose(phase,step,root,level){
 const q=mod(phase,2),start=1.115;
 const f=clip((q-start)/(2-start));
 const s=ease(f);
 const x=root+step*(.43-q+2*s),lift=26*Math.sin(Math.PI*f)**1.63;
 const toe=.46*ease((q-.91)/.34)*(1-ease((f-.22)/.55));
 const heel=-.126*(1-ease(q/.18)+ease((f-.7)/.30));
 const a=toe+heel;
 const r=a>0?60:-20;
 return [x+r*(1-Math.cos(a))+31*Math.sin(a),level-31-lift-r*Math.sin(a)+31*(1-Math.cos(a)),a,lift];
}
function shoe(f,far){
 c.save();c.translate(f[0],f[1]);c.rotate(f[2]);
 c.drawImage(pics.cart,292,417,111,61,-29,-18,100,55);
 if(far){poly('M-21 0Q6 0 37 12L56 18L55 28Q32 31 -20 27Z','rgba(11,20,34,.15)')}
 c.restore()
}
function leg(h,f,far){
 const [x,y]=h,[u,v]=f,dx=u-x,dy=v-y,r=Math.max(1,Math.hypot(dx,dy)),radius=101;
 // Soft knee limit at full extension keeps the stride from snapping straight.
 const bend=Math.sqrt(68+141*Math.log1p(Math.exp((radius*radius-r*r*.25-68)/141)));
 const kx=(x+u)*.5+dy/r*bend,ky=(y+v)*.5-dx/r*bend;
 const ink='#151e2a',pale=far?'#788399':'#a4a2a6',low=far?'#24354a':'#2b4158',dark=far?'#1d2a3c':'#20334a',base=far?'#384d64':'#48617d',sun=far?'#516981':'#6a8299';
 function bone(x,y,tx,ty,fn){
  c.save();c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x)-Math.PI/2);c.scale(1,Math.hypot(tx-x,ty-y)/100);fn();c.restore()
 }
 shoe(f,far)
 bone(x,y,kx,ky,()=>{
  poly('M-32 -9 Q-40 0 -34 24 Q-31 40 -28 59 L-26 78 L-29 84 L-25 91 Q-28 98 -21 108 Q-11 123 9 120 Q19 118 23 107 L27 85 Q32 63 33 35 L34 24 Q40 -5 24 -19 Q16 -26 -3 -26 Q-23 -26 -32 -9Z',grad(-32,0,34,0,low,base,base,sun),ink,1.5)
  poly('M-34 1Q-21 14 4 20L-18 19L-9 25L-27 19Q-18 41 -14 47L-21 43L-15 66Q-10 90 -4 94L-22 99L-25 90L-27 84L-24 79Q-28 46 -34 20Z',low)
  poly('M-33 -6Q-33 13 -28 27L-28 16L-20 22L-23 16L-13 18L-26 6L-9 13L-18 -7Z',dark)
  poly('M29 9L26 20L31 18Q30 46 24 64L24 45L15 68L22 39L20 33L26 25L11 31L22 17Z',sun)
  poly('M31 6Q35 28 30 48L30 33L27 39L29 27L18 30L29 22Z',pale)
  poly('M29 52L21 82L22 97L25 82Z',sun)
  poly('M-7 0L-8 18Q1 66 0 80',null,'rgba(19,33,56,.38)',1)
  poly('M-23 72L-2 80L-13 79L-5 86L-24 83L-16 88L-24 88L-26 84L-23 79Z',low)
  poly('M24 79L10 80L17 77L-2 79L16 83L5 83Q15 88 23 84Z',sun)
 });
 bone(kx,ky,u,v,()=>{
  poly('M-24 -4 Q-26 3 -23 11L-25 18 Q-25 41 -20 64 L-20 77L-23 85L-20 90L-22 96L-19 101Q-4 106 19 100L22 94L19 88L21 78L19 76 Q19 52 23 18L23 6Q23 -2 20 -6',grad(-23,0,23,0,low,base,base,sun),ink,1.4)
  poly('M-23 -7Q-12 -3 16 -12L8 -5L18 -7L7 0L20 -2L0 6L5 8L-13 10L-7 15L-18 16L-13 36L-20 33L-12 67L-14 59L-17 76L-21 85L-19 89Q-1 85 10 89L-16 90L-20 96L-18 100L-4 101L1 99L-10 96L12 90L0 85L-12 81L-10 83L-17 78Q-19 50 -24 24L-21 10Z',low)
  poly('M-22 -3Q-2 1 5 -6L-2 1L-20 7L-12 11L-22 13Z',dark)
  poly('M-19 -10L7 -17L-7 -10L-16 -9L-1 -9L-14 -5L-23 -7Z',sun)
  poly('M21 -4L2 10L17 6L8 12L15 11Q20 27 12 71L18 61Q20 19 21 20Z',sun)
  poly('M22 2L15 10L21 9L18 36Z',pale)
  poly('M-23 18L-10 22L2 17L-8 25L-3 28L-20 26Z',low)
  poly('M-15 28Q-8 52 -13 81',null,'rgba(10,33,52,.48)',1)
  poly('M-19 76L-9 72L0 75L-12 76L11 83L-13 81L-22 85L-10 77Z',sun)
  poly('M17 75L10 81L19 80L18 86L7 91L16 91L-3 98L-13 97L-8 101L17 99L20 94L18 89L19 80Z',low)
  poly('M-20 92L-11 88L7 88L-1 90L-12 90L-18 95Z',sun)
 })
}
function stride(d,ground,piv,hip){
 const step=156,phase=d/step+.075,[px,py]=piv;
 const a=.036*Math.sin(phase*Math.PI)**2;
 const hx=px+(hip[0]-px)*Math.cos(a)-(hip[1]-py)*Math.sin(a);
 const hy=py+(hip[0]-px)*Math.sin(a)+(hip[1]-py)*Math.cos(a);
 const root=187;
 const near=shoePose(phase+1,step,root,ground);
 const far=shoePose(phase,step,root,ground-5);
 for(const [shoe,off] of [[near,0],[far,-5]])shadow(shoe[0]+20,ground+off-1,72,7,.62-.42*clip(shoe[3]/23));
 leg([hx+10,hy],far,true);
 c.save();c.translate(hx,hy);c.rotate(a);
 poly('M-34 -25Q-10 -37 27 -23L34 -15L25 -2L18 11L15 17L0 22L-26 9L-32 -8Z','#394c65','#1b283b',1.2)
 poly('M-38 -14L0 7L34 -14L1 16L-27 17Z','#233952')
 c.restore();
 leg([hx-7,hy+1],near,false)
 c.save();c.translate(px,py);c.rotate(a);c.translate(-px,-py);
 // Separate at the two rolled cuffs. Both hands and both forearms stay
 // in the handle's coordinate system, even when the upper body rises.
 c.clip(new Path2D('M112 1H345V167L320 183L309 194L289 249L271 243L243 253L223 253L210 283L144 249Z'));
 part('cart',119,4,244,286);
 c.restore();
 c.save();
 c.clip(new Path2D('M295 197L307 177L318 165L330 155H430V223H296Z'));
 part('cart',294,150,138,75);
 c.restore();
}
function groceries(d){
 c.save();const s=289/400;
 c.translate(413,203);c.scale(s,s);c.translate(-312,-591);
 for(const i of [342,686])shadow(i+1,991,50,9,.71)
 c.save();c.clip(new Path2D('M342 514H780V1020H250V644H347V620H342Z'));part('cart',243,523,530,475);c.restore();
 for(const i of [342,686]){
  c.save();c.translate(i,959);
  // A paint mark rolls with the tire while the metal bracket stays still.
  c.clip(new Path2D('M-35 -36H-4L-8 0Q-6 15 7 6L32 -31L36 -31V36H-35Z'));
  c.rotate(d/(s*32));
  for(let j=0;j<6;j++){
   c.rotate(tau/6);
   poly('M-2 23L-1 28L1 28L2 23Z',j===0?'#fff1c5':'#38323385');
   oval(0,15.9,1.38,1.26,'#963424');oval(.35,15.6,.89,.84,'#ffc482');
  }
  c.restore()
 }
 c.restore()
 // Continuous steel joins from both ends of the handle to the frame.
 const stems=['M411 191C421 199 428 201 431 215L438.9 244','M386 207C404 215 421 215 426 233L429 244'];
 c.save();c.lineCap="butt";
 for(const tube of stems){
  for(const [col,w] of [['#51443a',9.7],['#d1b298',8.2],['#726760',6.9],['#b7a899',4.95],['#f2e4d1',3.1],['#fff9ef',1.2]]){
   poly(tube,null,col,w)
  }
 }
 for(const x of [438.9,429]){
  c.save();c.translate(x,244);c.rotate(-.27);
  metalBlock(-5.1,-2.3,10.2,4.7,1,grad(-5,0,5,0,'#504744','#e5d3b8','#fff5dd','#87786e','#b49a81'),'#53483e',.65);
  c.restore()
 }
 c.restore();
}
function cart(t){
 const sec=3*clip(t/len[0]),distance=.25*sec*sec,d=distance*278;
 // The camera follows 57% of the motion. The cart and March share the rest.
 const s=.866,lead=359+.43*s*d,offset=(1-.43)*s*d;
 room(offset);shadow(lead-17,474,356,18,.4);shadow(lead+137,472,192,14,.43)
 c.save();c.translate(lead,471);c.scale(s,s);c.translate(-383,-492);
 groceries(d);stride(d,492,[318,176],[201,263]);
 c.restore()
 if(info){
  label(L('持續向右推','Steady push'),38,37,23,yellow);arrow(195,37,80,amber);
  label('a = 0.5 m/s²',923,40,22,mint,'right');
  label('v = '+(.5*sec).toFixed(2)+' m/s',925,76,22,white,'right');if(lesson){square(0,497,960,43,'rgba(5,25,24,.86)');label('t = '+sec.toFixed(2)+' s',34,519,21,yellow);label('x = '+distance.toFixed(2)+' m',923,519,21,white,'right');label(L('每秒增加 0.5 m/s','Speed increases by 0.5 m/s each second'),480,519,20,white,'center',460)}
 }
}
function leather(x,y,r,heavy){
 c.save();c.translate(x,y);c.scale(r/246,r/246);
 const gr=c.createRadialGradient(-85,-132,14,-25,-49,291);
 const cols=heavy?['#ffcb85','#dc7c4b','#b85331','#873320','#4a191b','#34161a']:['#90d3e8','#418dbc','#285f92','#1c4774','#102947','#0a1b30'];
 [0,.32,.60,.83,.965,1].forEach((t,i)=>gr.addColorStop(t,cols[i]))
 oval(0,0,246,246,gr);
 c.beginPath();c.arc(0,0,246,0,tau);c.clip();
 const outer=heavy?'#411516':'#071a33';
 for(let s of [-1,1]){
  c.save();c.scale(1,s);
  const d='M-226 136 Q-14 38 241 120';
  for(let [dy,col,lw] of [[-3,'rgba(255,248,215,.43)',6],[1,outer,6],[2,'rgba(20,17,10,.4)',2]]){
   c.save();c.translate(0,dy);poly(d,null,col,lw);c.restore()
  }
  c.setLineDash([5.8,6.2]);c.save();c.translate(0,10);poly(d,null,'rgba(255,247,195,.49)',1.9);c.restore();c.setLineDash([]);
  c.restore()
 }
 poly('M-216 -100Q-192 -189 -89 -224C-139 -197 -194 -158 -216 -100Z','rgba(250,246,209,.4)')
 c.lineWidth=4;c.strokeStyle='rgba(16,13,20,.64)';c.beginPath();c.arc(0,0,246,0,tau);c.stroke();
 c.lineWidth=2.5;c.strokeStyle='rgba(250,221,164,.68)';c.beginPath();c.arc(0,0,242,3.34,5.17);c.stroke();
 c.restore()
}
// Both force-controlled actuators start together. There is no sliding friction
// in this demonstration and the push is through the center, so there is no spin.
const raceScale=68, raceOrigin=354, ballRadius=69, runway=217;
function raceState(t,j){
 const elapsed=clip(t/len[1]),mass=j?7:3,force=42,a=force/mass;
 const v=a*elapsed,dist=.5*v*elapsed,x=raceOrigin+raceScale*dist;
 return {mass,force,elapsed,v,dist,x,contact:x-ballRadius}
}
function metalBlock(x,y,w,h,r,fill,stroke='#15212b',lw=1.2){
 c.beginPath();c.roundRect(x,y,w,h,r);
 c.fillStyle=fill;c.fill();
 if(stroke){c.strokeStyle=stroke;c.lineWidth=lw;c.stroke()}
}
function bolt(x,y,r=3.3){
 oval(x+.35,y+.7,r+.7,r+.7,'#09141e');
 oval(x,y,r,r,grad(x,y-r,x,y+r,'#f3ead5','#8093a4','#425369'));
 poly('M'+(x-.48*r)+' '+(y+.38*r)+'l'+(.96*r)+' '+(-.76*r),null,'#2a3a4a',1.34)
}
function actuator(p,cy){
 const end=p.contact;
 const alloy=(y,r)=>grad(0,y-r,0,y+r,'#647988','#fffae0','#c3cdd0','#738997','#405360','#6e8293','#d6dbd6');
 const jacket=(y,r)=>grad(0,y-r,0,y+r,'#576b7d','#8ca0ab','#485e76','#253e53','#142a3a','#405571');
 const brass=(y,r)=>grad(0,y-r,0,y+r,'#d58d3e','#ffdf8b','#ffbd4e','#df7b26','#904416','#e0974c');
 const black=(y,r)=>grad(0,y-r,0,y+r,'#4a5d66','#253744','#101e28','#26343b');
 const foot=runway-1;
 shadow(113,foot,127,7,.72);
 // Bolted base and the two triangular saddles supporting the cylinder.
 for(const x of [57,154]){
  c.save();c.translate(x,foot);
  poly('M-25 -8L-13 -53H14L24 -8Z',grad(-22,0,25,0,'#8999a2','#5e7488','#394d5a','#344550','#1f2e3f'),'#111c23',1.6);
  poly('M-20 -9L-12 -43H-10L-14 -9Z','#d5c79f');
  poly('M-7 -8L-5 -32H7L13 -8Z','#142332');
  c.restore();
 }
 metalBlock(16,foot-10,181,11,2.6,grad(0,foot-10,0,foot,'#b5c3c1','#536775','#324657','#1c2c37'));
 for(const x of [25,88,126,188])bolt(x,foot-5.2,2.1);
 // A set of telescoping steel stages. Each exposed length is coupled to
 // the actual displacement of this piston, never to the other lane.
 const root=190,n=5,plunger=end-19,span=(plunger-root)/n;
 for(let i=n-1;i>=0;i--){
  const x=root+span*i,rr=22.8-3.54*i,l=x+span;
  metalBlock(x-2,cy-rr,span+3,rr*2,1.15,alloy(cy,rr),'#263e47',1);
  square(x,cy-rr*.65,span,1.2,'#fff7dc9c');
  square(x,cy-rr+1,Math.min(15,span),2*rr-2,grad(x,0,x+Math.min(15,span),0,'#111e31a6','#24405300'));
  if(i!==n-1){
   metalBlock(l-5.5,cy-rr-1.1,6.7,2*rr+2.2,1.3,jacket(cy,rr), '#182a34',1);
   square(l-4.3,cy-rr,1.35,2*rr,'#e4edee75');
  }
 }
 // The rubber contact face is tangent to the sphere at its equator.
 metalBlock(end-24,cy-13,14,26,2,brass(cy,13));
 metalBlock(end-16,cy-33,10.1,66,3,alloy(cy,33),'#182632',1.35);
 metalBlock(end-8.4,cy-31,8.4,62,2,grad(0,cy-31,0,cy+31,'#f9e399','#e3a13d','#c7702b','#9a531f'),'#341f15',.65);
 square(end-2,cy-29,2,58,'#ffd891');
 square(end-9.1,cy-30,1.8,60,'#2c2726');
 for(const k of [-23,23])bolt(end-11.6,cy+k,2);
 // Fixed cylinder, end caps, two tie rods and an inset force display.
 metalBlock(22,cy-35,161,70,10,jacket(cy,35),'#152330',2);
 metalBlock(13,cy-23,19,46,4,black(cy,23));
 metalBlock(170,cy-28,25,56,4,alloy(cy,28));
 metalBlock(184,cy-26,10,52,2,black(cy,26));
 for(const s of [-1,1]){
  const yy=cy+s*32;
  metalBlock(29,yy-3.4,143,6.8,2.5,alloy(yy,3.4),'#213241',.8);
 }
 for(const x of [25,153]){
  metalBlock(x,cy-40,20,80,4.5,brass(cy,40),'#152531',1.45);
  square(x+3,cy-37,1.4,74,'#ffeab970');
  square(x+16,cy-37,1.65,74,'#532d1a66');
  for(const h of [-30,30])bolt(x+10,cy+h,3.85)
 }
 for(let k=0;k<3;k++)metalBlock(50+4.1*k,cy-16,2.65,32,1.25,'#0f202e','#627889',.48);
 metalBlock(65,cy-22,82,44,6,grad(0,cy-22,0,cy+22,'#16232e','#718492'),'#122533',1.5);
 metalBlock(68,cy-19,76,38,4,grad(0,cy-19,0,cy+19,'#102528','#061b1e'),'#02141a',.7);
 label(p.force+' N',106,cy+.9,22,'#ffda77','center',68);
}
function race(t){
 const cy=runway-ballRadius;
 for(let j=0;j<2;j++){
  const p=raceState(t,j),accent=j?'#ffb478':'#82d9ff';
  c.save();c.translate(0,j*270);
  room(0,270,runway);
  square(0,0,960,runway,grad(0,0,0,runway,'#04191ec2','#06222554','#09262c3b'));
  for(let k=0;k<=8;k++){
   const xx=raceOrigin+raceScale*k;
   square(xx,61,1,runway-61,k?'#d5ffe616':'#e2ffdf45');
  }
  // Brushed metal rail, engraved metre marks and moving center marker.
  square(0,runway,960,54,grad(0,runway,0,runway+54,'#31494e','#132831','#0d1c25'));
  square(0,runway,960,7,grad(0,runway,0,runway+7,'#f8e4be','#9faead','#4b5b63','#101a26'));
  for(let k=0;k<=34;k++){
   const xx=raceOrigin+raceScale*k/4,h=k%4===0?12:k%2===0?7:4;
   square(xx-.66,runway+7,1.32,h,k%4===0?'#f3f6eaba':'#cee5eb74');
   if(k%4===0)label(k/4+' m',xx,runway+34,16,'#d8e8e9','center');
  }
  actuator(p,cy);
  shadow(p.x,runway,78,5.8,.78);
  c.save();c.translate(p.x,cy);c.scale(ballRadius/246,ballRadius/246);
  leather(0,0,246,j);
  c.restore();
  label(p.mass+' kg',p.x,cy,27,white,'center');
  c.save();c.translate(p.x,runway+1);
  poly('M-7.5 0H7.5L0 11Z',accent,'#14313f',.8);
  c.restore();
  // Force is horizontal and identical throughout both strokes.
  c.save();c.translate(p.contact-89,cy);
  poly('M0 -4.3 H49 V-11 L68 0 L49 11 V4.3 H0Z','#ffcd57','#452e18',1.8);
  poly('M1 -3 H50 V-9 L65 0 L49 -1 H1Z','#ffe698');
  c.restore();
  if(info){
   label('t = '+p.elapsed.toFixed(2)+' s',26,34,23,white,'left');
   label('v = '+p.v.toFixed(2)+' m/s',931,34,27,accent,'right');
   label('x = '+p.dist.toFixed(2)+' m',26,runway+30,21,accent,'left');
  }
  c.restore()
 }
 square(0,268.5,960,3,'#031619')
}

// One second of motion, filmed in slow motion. The boots are restrained
// against the station deck, independently of the sliding chair.
const cabin={scale:.68,x:10,y:116,origin:610,pixelsPerMetre:240,rail:462};
function orbitPose(t){
 const time=clip(t/len[3]),acc=.5,dx=.5*acc*time*time*cabin.pixelsPerMetre;
 const palm=cabin.origin+dx/cabin.scale;
 const pitch=-.16+.315*dx/60;
 const cs=Math.cos(pitch),sn=Math.sin(pitch);
 function shoulder(x,y){return [370+(x-370)*cs-(y-276)*sn,276+(x-370)*sn+(y-276)*cs]}
 // The two elbow circles intersect on the lower side of each reach.
 function reach(far){
  const [sx,sy]=far?shoulder(484,141):shoulder(447,148);
  const wx=palm-21,wy=far?120:207;
  const a=far?97:116,b=far?92:103;
  const x=wx-sx,y=wy-sy,r=Math.hypot(x,y);
  const proj=(a*a+r*r-b*b)/(2*r),lift=Math.sqrt(Math.max(0,a*a-proj*proj));
  return {sx,sy,ex:sx+(x*proj-y*lift)/r,ey:sy+(y*proj+x*lift)/r,wx,wy,a,b,far};
 }
 return {time,dx,pitch,palm,edge:cabin.x+cabin.scale*palm,front:reach(false),back:reach(true)}
}
function deck(){
 // The rear footrests are fastened to the cabin, the forward rail is clear.
 const y=cabin.rail;
 square(0,y,960,29,grad(0,y,0,y+29,'#d9e1e3','#788e9c','#142131','#213849','#536878','#142231'));
 square(0,y+5,960,6,'#0f1c28');square(0,y+12,960,1,'#98a6af');
 square(0,y+21,960,4,'#081321');
 for(let i=0;i<25;i++){
  const x=26+40*i;
  square(x,y+6,10,1.4,'#547081');bolt(x+1.7,y+16.3,2.3)
 }
 square(0,y+29,960,49,grad(0,y+29,0,540,'rgba(1,15,28,.89)','rgba(8,26,40,.69)','rgba(5,18,34,.82)'));
 for(const [x,yy,w] of [[76,452,81],[312,448,91]]){
  shadow(x+w/2,461,w*.87,7,.75);
  metalBlock(x,yy,w,463-yy,3,grad(0,yy,0,464,'#a0afbc','#465f72','#162333'));
  metalBlock(x+5,yy-3,w-10,5,1.6,'#263b48');
  square(x+17,458,w-34,2,'#81e1dd');
  for(const xx of [x+7,x+w-7])bolt(xx,yy+5,2)
 }
}
function footClamps(){
 // Forefoot harnesses over the shoes.
 for(const [x,y] of [[124,451],[367,447]]){
  c.save();c.translate(x,y);
  poly('M-11 -24Q-1 -24 4 -16L10 -1L-1 2Q-2 -13 -14 -17Z',grad(-10,-20,5,-5,'#6f8997','#293e50','#192435'),'#101929',1.4);
  poly('M-11 -21Q1 -19 6 -2',null,'#70d6ce',2.5);
  metalBlock(-5.5,-5,17,8,2,grad(0,-5,0,3,'#b4cccf','#415568','#2b3847'));
  square(-1,-2,7,1.8,'#72e1da');c.restore();
 }
}
function drawSeat(p){
 const x=p.edge;
 shadow(x+180,464,242,17,.72);
 c.save();c.translate(x+4.6,465);c.scale(.68,.68);c.translate(-478,-1011);
 c.clip(new Path2D('M443 512H574V481H733V508H1076V1020H443Z'));
 part('seat',447,482,620,534);c.restore();
 // Padded, flat contact surface at shoulder height. It belongs to the chair.
 metalBlock(x+.6,149,8.2,126,3.3,grad(x,0,x+9,0,'#7a8d9d','#304761','#152435'));
 metalBlock(x,151,4.45,122,2.1,'#223044','#142033',1);
 square(x+3.4,160,1.6,103,'#e6a351');
 for(let d of [24,346])metalBlock(x+d,458,32,6,2,'#0a1927');
}
function pushArm(g){
 const {sx,sy,ex,ey,wx,wy,far,a,b}=g;
 const taper=far?.91:1;
 const ink='#56352c';
 // Forearm: place the elbow under the cuff, then taper to the wrist.
 c.save();c.translate(ex,ey);c.rotate(Math.atan2(wy-ey,wx-ex));
 const l=Math.hypot(wx-ex,wy-ey);
 const tip=l-1;
 const form='M-10 -13 C8 -21 '+(.55*l)+' -10 '+tip+' -8.8 Q'+(l+9)+' -6 '+(l+10)+' 1.5 L'+(l+2)+' 10 Q'+(.54*l)+' 15 21 16.2 Q-11 19 -13 7 Q-15 -2 -10 -13Z';
 const skin=grad(0,-15,0,17,'#ffd8a3','#ffc38b','#f7b87c','#d88556');
 poly(form,skin,ink,1.22);
 c.save();c.clip(new Path2D(form));
 poly('M-15 5 Q7 12 20 11 Q'+(.47*l)+' 12 '+(l+3)+' 5 L'+(l+1)+' 20 H-16Z','#b4614277');
 poly('M-9 -10 Q6 -18 40 -12 Q11 -13 -8 -5Z','#ffe2b8');
 poly('M2 -8 Q10 -1 23 0 Q10 2 7 -1Z','#ca795178');
 if(far)square(-15,-22,l+35,49,'rgba(91,40,24,.11)');
 c.restore();c.restore();
 // Upper sleeve and rolled cuff follow the shoulder to elbow segment.
 c.save();c.translate(sx,sy);c.rotate(Math.atan2(ey-sy,ex-sx));c.scale(a/110,taper);
 const cloth=grad(0,-28,0,28,'#645a74','#393e60','#2e3550','#1c243c','#141c32');
 const sleeve='M-22 -8Q-14 -35 14 -32 Q32 -30 52 -25L69 -27 L75 -23L94 -23Q110 -5 98 20Q77 27 51 27L14 26Q-26 22 -22 -8Z';
 poly(sleeve,cloth,'#171c30',1.55);
 poly('M-20 3Q-13 -27 8 -30Q-1 -29 -12 -12L-8 -14Z','#907583');
 poly('M-7 -15Q9 -39 42 -24Q26 -28 11 -22 Q16 -24 19 -24Z','#c69883a6');
 poly('M-14 10Q-5 19 30 16Q62 13 75 2Q55 26 21 22Q-9 22 -14 10Z','#10192e');
 poly('M4 -1Q33 -12 56 -10L78 -16Q45 -4 4 -1Z','#191e35');
 poly('M0 -2Q13 -6 39 -8Q13 -4 0 -2Z','#65607e');
 poly('M58 -24L72 -26L92 -14L81 -10L75 -14L69 -14Z','#535371');
 poly('M37 7Q70 8 83 -9L73 2L75 13L49 18Z','#242943');
 poly('M68 22Q72 3 73 -16 Q72 -29 81 -29 L87 -26 Q94 -29 99 -24 Q107 -28 109 -19 L108 15 Q109 30 98 26 L92 28 L84 26 Q74 30 68 22Z',grad(73,0,111,2,'#474866','#2d344f','#20273e','#414766','#1e253e'),'#171e30',1.5);
 poly('M74 -16Q77 -32 85 -25L80 -23Z M89 -21Q95 -28 99 -23Z M99 -19Q105 -29 108 -18Z','#b58d81');
 poly('M78 25Q90 9 85 -17 Q92 9 78 25 M94 26 Q99 11 98 -11 Q105 10 94 26','#11192c');
 if(far)poly(sleeve,'#111a2744');
 c.restore();
}
function plantedPalm(p,far){
 // Use the illustrated, closed-up fingers as a fixed hand. The wrist follows
 // the arm, while the whole palm stays parallel to the padded backrest.
 const edge=far?1378.9:1382.35,y=far?96:179;
 const line=(far?p.back:p.front).wy;
 c.save();c.translate(p.palm+(far?1.35:2.65),line);c.translate(-edge,-y);
 const shape=far?'M1353 89Q1356 87 1356 66 L1363 29L1387 20V111 H1356 Q1350 103 1353 89Z':
 'M1357 171L1358 139L1366 112L1392 103V196H1359 Q1356 187 1357 171Z';
 c.clip(new Path2D(shape));
 part('seat',1346,far?18:105,53,far?92:92);
 c.restore();
}
function aprilPush(p){
 c.save();c.translate(cabin.x,cabin.y);c.scale(cabin.scale,cabin.scale);
 // The boots and legs stay on the fixed deck, with the hip as the pivot.
 poly("M309 285L314 262L343 240L408 235L449 271L378 300L346 295Z",grad(325,255,350,289,"#1a1c30","#242d40","#43566f"));
 c.save();c.clip(new Path2D('M90 283H305L324 266L385 283L415 271L440 268H576V494H445V421H274V501H90Z'));
 part('seat',99,236,483,265);c.restore();
 // The jacket overlaps the belt even when the shoulder is behind the hip.
 const edgeX = 370 + 87*Math.cos(p.pitch) + 22*Math.sin(p.pitch);
 const edgeY = 276 + 87*Math.sin(p.pitch) - 22*Math.cos(p.pitch);
 poly('M381 243 L'+edgeX+' '+edgeY+' L440 270 L412 274 L381 263Z','#1b2034');
 poly('M380 242 L422 242 L411 270 L385 285Z','#333033');
 poly('M379 280 L402 273 L422 266 L405 279 L377 299Z','#243348');

 pushArm(p.back);
 c.save();c.translate(370,276);c.rotate(p.pitch);c.translate(-370,-276);
 // Jacket, collar, neck, head and ponytail.
 c.save();c.clip(new Path2D('M275 0H565V112L536 119L499 117L495 143L479 181L491 198Q481 244 460 268L432 267L392 319L344 286L325 263L294 271Z'));
 part('seat',283,5,286,319);c.restore();
 c.restore();
 pushArm(p.front);
 plantedPalm(p,true);plantedPalm(p,false);
 c.restore();footClamps()
}
function seat(t){
 const p=orbitPose(t);
 c.save();
 c.drawImage(pics.station,0,0,1672,941,0,0,960,540);
 square(0,0,960,540,grad(0,0,0,532,'rgba(1,11,26,.48)','rgba(10,22,38,.03)','rgba(0,14,30,.14)'));
 deck();drawSeat(p);aprilPush(p);
 seatLabels(p);
 c.restore()
}
function seatLabels(p){
 if(!info)return;
 const step=lesson?.n||0;
 const note=(z,e)=>label(L(z,e),480,516,21,white,'center',890);
 square(0,0,960,113,grad(0,0,0,113,'rgba(4,18,32,.84)','rgba(4,18,32,.43)','rgba(4,18,32,0)'));
 if(step===1){
  label(L('失重時，磅秤讀數為零','A scale reads zero in free fall'),35,50,30,yellow,'left',830);
  note('人和磅秤一起繞地球自由落下，人的質量仍然存在。','The person and scale fall together in orbit. Mass stays the same.');
 }else if(step===3){
  label('a = Δv ÷ Δt',35,50,31,yellow);
  label('0.50 m/s ÷ 1.00 s = 0.50 m/s²',924,50,27,mint,'right',600);
  note('從靜止開始，1 秒內速度增加了 0.50 m/s。','Starting from rest, the speed increased by 0.50 m/s in 1.00 s.');
 }else if(step===4){
  label('m = F ÷ a',35,50,31,yellow);
  label('30 N ÷ 0.50 m/s² = 60 kg',924,31,26,white,'right');
  if(lesson.p>=.43)label('60 N ÷ 1.00 m/s² = 60 kg',924,76,26,mint,'right');
  if(lesson.p>=.43)note('推力加倍，加速度也加倍，算出的質量相同。','Double the force and the acceleration doubles. The mass is unchanged.');
  else note('已扣除座椅的質量，算出 March 的質量為 60 kg。','With the chair mass excluded, March has a mass of 60 kg.');
 }else{
  label('t = '+p.time.toFixed(2)+' s',36,32,26,white);
  label('x = '+(100*p.dx/cabin.pixelsPerMetre).toFixed(1)+' cm',36,76,23,blue);
  label('30 N',p.edge+27,32,28,amber,'center');
  arrow(p.edge-28,69,110,amber);
  label('v = '+(.5*p.time).toFixed(2)+' m/s',924,32,26,'#ffab9c','right');
  if(!lesson)label('a = 0.50 m/s²',924,76,23,mint,'right');
  note('慢動作　｜　已扣除座椅質量，忽略滑軌摩擦力','Slow motion   ·   Chair mass excluded, friction neglected');
 }
}

// Key drawings registered to the planted front heel and the rear toe.
// x, y, width, height, back toe, front heel, sole line, first exposure (30 fps).
const drawings=[
 [11,8,337,346,65,229,345,0],
 [370,8,301,346,426,590,345,8],
 [726,8,306,346,785,957,346,12],
 [1082,8,316,346,1138,1315,347,16],
 [17,364,305,352,72,243,708,19],
 [368,371,303,345,421,590,707,22],
 [661,6,509,587,758,1035,583,26,1],
 [64,614,518,616,158,441,1221,28,1],
 [658,634,532,596,758,1044,1219,28.6,1],
 [708,373,342,343,761,937,709,32.28],
 [1060,375,386,343,1119,1294,710,34.86],
 [3,738,356,339,60,229,1070,37.4],
 [358,743,310,335,414,577,1070,41],
 [704,747,312,333,767,931,1071,46],
 [1067,750,312,329,1126,1290,1071,52]
]
function baseball(x,y,r,t){
 c.save();c.translate(x,y);c.rotate(-.22-t*.36);
 let g=c.createRadialGradient(-r*.3,-r*.5,0,0,0,r);
 g.addColorStop(0,'#fffefa');g.addColorStop(.55,'#fff9eb');g.addColorStop(.88,'#d8d1c7');g.addColorStop(1,'#726058');
 oval(0,0,r,r,g);c.beginPath();c.arc(0,0,r,0,tau);c.clip();
 for(let a of [-1,1]){
  c.beginPath();c.arc(a*r*1.17,0,.8*r,0,tau);c.strokeStyle='#b85e53';c.lineWidth=.67;c.stroke();
  c.lineWidth=1.7;c.setLineDash([.5,2.5]);c.stroke();c.setLineDash([])
 }
 c.restore()
}
// The release instant is shared with the boundary between lesson steps 3 and 4.
// Animation ticks index the slow motion drawings. Flight uses the lesson's 40 m/s.
const releaseTick=31, launchX=414, launchY=58, speedPx=34;
function ballCentre(d){
 const pre=Math.min(0,d), dx=d*speedPx+(5/3)*pre*pre;
 const sec=Math.max(0,dx)/218/40;
 return [launchX+dx,launchY+.78*pre*pre+218*4.9*sec*sec];
}
// Wrist space, +y down. The thumb peels away first as the ball rolls toward
// the index and middle finger pads. The wrist turns over in the follow-through.
const roll=[
 // tick relative to separation, ball offset, wrist angle, finger extension
 [-3,10,24,0,0],[-2,10.5,27,0,.09],[-1,12.5,34,0,.40],
 [-.5,14.5,39,4,.69],[0,17.5,44.5,10,1],
 [.5,28.5,47.5,19,1],[1,32,52,30,1],[2,36,64,51,1],
 [3,40,81,70,1],[4,44,102,88,1]
];
function handPose(d){
 let j=1;while(j<roll.length-1&&roll[j][0]<d)j++;
 const a=roll[j-1],b=roll[j],p=clip((d-a[0])/(b[0]-a[0]));
 const [x,y]=ballCentre(d),[,dx,dy,deg,f]=a.map((v,i)=>v+(b[i]-v)*p);

 const ang=deg*Math.PI/180;
 if(d<=0){
  return {x,y,wx:x-dx*Math.cos(ang)-dy*Math.sin(ang),wy:y+dy*Math.cos(ang)-dx*Math.sin(ang),ang,f};
 }
 // The first free-flight key is in world space. Continue from the exact
 // last contact point to avoid a subframe pop when stepping backwards.
 const settle=1-clip(d/.5),phi=10*Math.PI/180;
 const u=17.5*Math.cos(phi)+44.5*Math.sin(phi),v=44.5*Math.cos(phi)-17.5*Math.sin(phi);
 return {x,y,wx:x-dx-(u-17.5)*settle,wy:y+dy+(v-44.5)*settle,ang,f};
}
const outline='#50312b';
// The elbow advances across the two turning torso drawings. Keep the cuff,
// elbow, wrist and hand linked even when scrubbing between whole frames.
function throwingArm(ix,{wx,wy,ang},d){
 const early=ix===8;
 const pos=d+2.4;
 const ex=337+7.2*pos+1.25*pos*pos,ey=142+1.4*pos+.56*pos*pos;
 const theta=Math.atan2(wy-ey,wx-ex),r=Math.hypot(wx-ex,wy-ey);
 const root=early?309:342;
 const top=early?171:182,low=early?192:201;
 const a=ex-11,b=ey-15;
 const shade=grad(ex-10,ey-17,ex-5,ey+19,'#52506a','#373c59','#242b43');
 // A narrow folded cuff and a continuous upper sleeve underneath the elbow.
 if(early){
   poly('M344 133 Q347 131 350 132 Q351 135 356 138.5 Q357 140 353 141.5 L351 149 L327 159 L325 145 L335 137Z',grad(331,137,335,149,'#fec996','#f9c18c'));
   poly('M350 132 Q351 135 356 138.5 Q357 140 353 141.5 L351 149',null,'#532e22',.92);
   poly('M345 131.8Q347 130 348.7 131Q351.2 131 350.2 134.6M350 133.8L348 135',null,'#362925',1.69);
   oval(340.2,133.7,3.35,5.6,'#ffdfb2');oval(341,131.8,1.46,4.57,'#3c2a27');
   poly('M335.4 130.4C335.5 137.7 336.9 140.2 340.3 140.2C343.8 140 345.5 137.3 344.6 130.5',null,'#362728',1.81);
   poly('M324 145 Q324 142 326 141 Q328 145 325 146','#ffdeaf','#eab889',.59);
   poly('M330 171 Q332 174 337 184 L326 185Z','#27314a');
 }
 const topEdge='M'+root+' '+top+' Q'+(root+18)+' '+(top-22)+' '+a+' '+b+
   ' Q'+(ex+10)+' '+(ey-22)+' '+(ex+12)+' '+(ey-4);
 const lowEdge='M'+(ex+12)+' '+(ey-4)+' Q'+(ex+13)+' '+(ey+12)+' '+(ex-4)+' '+(ey+19)+
    ' Q'+(root+26)+' '+low+' '+(root-2)+' '+(low+4);
 const sleeve=topEdge+lowEdge.slice(lowEdge.indexOf(' Q'))+' Q'+(root-8)+' '+(low-13)+' '+root+' '+top+'Z';
 poly(sleeve,shade);
 poly(topEdge,null,'#232031',1.12);poly(lowEdge,null,'#202033',1.02);
 c.save();c.clip(new Path2D(sleeve));
 poly('M'+root+' '+(top+8)+' Q'+(root+16)+' '+(top-15)+' '+(a-1)+' '+(b+4)+' L'+(root+8)+' '+(top+3)+'Z','#20243990');
 poly('M'+(root+1)+' '+(top+2)+' Q'+(root+16)+' '+(top-20)+' '+(a-1)+' '+(b+1)+' Q'+(root+21)+' '+(top-17)+' '+(root+1)+' '+(top+2),'#efb59391');
 poly('M'+(root-4)+' '+(low-3)+' L'+(ex-20)+' '+(ey+4)+' Q'+(root+15)+' '+(low-1)+' '+(root-4)+' '+(low+3),'#181c2e66');
 c.restore();
 c.save();c.translate(ex,ey);
 poly('M-9 -14 Q-22 -8 -17 9 Q-13 21 0 18 Q10 16 13 8 Q16 -16 4 -17 Q-6 -20 -9 -14Z',grad(-12,-14,-6,16,'#484c65','#252b44','#1b2032'),'#222439',1);
 poly('M-8 -14 Q-21 0 -10 12 Q-17 2 -8 -14','#70718a');
 poly('M-10 -12 Q-15 -10 -17 -3 L-16 -10Z','#d09a79');
 c.restore();
 c.save();c.translate(ex,ey);c.rotate(theta);
 oval(-3,0,12.5,16.1,'#1d2031');
 const cs=Math.cos(ang-theta),sn=Math.sin(ang-theta);
 const ax=r-7.65*cs+1.3*sn,ay=-7.65*sn-1.3*cs,bx=r+6.3*cs-2.5*sn,by=6.3*sn+2.5*cs;
 const upper='M-8 -10.6 C'+(.12*r)+' -20.7 '+(.60*r)+' -9.4 '+ax+' '+ay;
 const lower='M'+bx+' '+by+' C'+(.50*r)+' 8.6 '+(.32*r)+' 17.4 -6 13.2 Q-14 6 -8 -10.6';
 const arm=upper+' L'+lower.slice(1)+'Z';
 poly(arm,grad(0,-15,0,16,'#ffdaaa','#ffc894','#fbc089','#eead78'));
 c.save();c.clip(new Path2D(arm));
 poly(lower,null,'#b5654688',8.5);
 poly(upper,null,'#ffebc2af',4.4);
 poly('M-10 -4 Q-3 -7 6 -7 Q-5 -5 -11 0','#b56a4559');
 poly('M1 8 L10 4 Q3 11 1 8','#e8a06d78');
 c.restore();
 poly(upper,null,outline,1.12);poly(lower,null,outline,1.15);
 c.restore()
}
function followFingers(s){
 // Pairs of coordinates describe the same joints from curl to extension.
 const xy=(a,b)=>a.map((v,i)=>v+(b[i]-v)*s).join(' ');
 const pt=(a,b,x,y)=>xy([a,b],[x,y])+' ';
 const skin=grad(-8,-21,9,-18,'#ffdaaa','#ffcb96','#f4af7a');
 // Far short finger seen under the ring finger.
 poly('M4 -13 Q'+xy([5,-23,8,-19],[10,-29,12,-30])+' Q'+xy([11,-14,6,-14],[16,-34,17,-31])+
 ' C'+xy([5,-14,5,-14,4,-13],[17.3,-29,14,-27,13,-25])+' L7 -15Z','#e9a56f','#854a32',.88);
 const contour='M-7.65 -1.3 C-7 -8 -8 -17 -6.7 -24 C'+
 xy([-5,-31,-3,-35,2,-35.6],[-6,-29,-7,-32,-4,-36])+
 ' C'+xy([8,-36.5,13,-35,14.5,-29.5],[-2,-38,1,-45,3.4,-45.6])+
 ' Q'+xy([15.3,-26,11.6,-26],[6.6,-46.3,6,-43.2])+
 ' Q'+xy([4,-29,.6,-22],[2.8,-35,2,-22])+
 ' Q11 -17 8 -10 Q9 -4 6.3 2.5';
 poly(contour+' Q0 5 -7.65 -1.3Z',skin);
 poly(contour,null,outline,1);
 poly('M-5.5 -22 Q-5 -30 '+pt(0,-33,-4.5,-33)+' Q-5 -27 -5.5 -22','#ffe6bc');
 poly('M1 -20 Q9 -12 6.1 1.5 L3 5 Q6 -6 1 -20','#d99562');
 // Each visible finger is described by its bend and pad. Keep the pad rounded
 // while the finger uncoils, instead of interpolating a pointed silhouette.
 function finger(start,joint,pad,width,fill,line,bulge){
  const [x0,y0]=start,[x1,y1]=joint,[x2,y2]=pad;
  const a=Math.atan2(y1-y0,x1-x0),b=Math.atan2(y2-y1,x2-x1),mid=(a+b)/2;
  function q(x,y,t,r){return [x+r*Math.sin(t),y-r*Math.cos(t)]}
  const s=q(x0,y0,a,width+.3),j=q(x1,y1,mid,width),tip=q(x2,y2,b,width-.58);
  const bot=q(x2,y2,b,.58-width),k=q(x1,y1,mid,-width),u=q(x0,y0,a,-width-.25);
  const bend=(v,t,r)=>[v[0]+r*Math.cos(t),v[1]+r*Math.sin(t)];
  const push=(p,n)=>p.map((v,i)=>(v+n[i])/2);
  const path=['M',s,'Q',bend(push(j,s),a,-.33),j,'Q',bend(j,mid,bulge),tip,
    'C',bend(tip,b,(width-.58)*1.32),bend(bot,b,(width-.58)*1.32),bot,
    'Q',bend(k,mid,bulge*.84),k,'Q',push(u,k),u].join(' ');
  poly(path,fill,line,.83);
 }
 const move=(a,b,x,y)=>[a+(x-a)*s,b+(y-b)*s];
 finger([-1.65,-23.2],move(5,-29.25,2,-34),move(10.63,-25.6,7,-43.35),2.69,'#ffcd96','#75422f',3.1);
 finger([2,-19.7],move(5.1,-21.5,7,-30.8),move(8.3,-18.1,11.6,-37.15),2.43,grad(0,-31,0,-16,'#ffc892','#edac75'),'#854c34',2.3);
 if(s<.46){
  c.save();c.globalAlpha=1-ease((s-.06)/.4);
  poly('M2 -17.7 Q7 -19.6 8 -15.5 Q9.6 -12 6 -12.8 L4.7 -14.2','#efb079','#915739',.72);
  c.restore()
 }
 poly('M-4 -8 Q-1 -8 1 -5 Q-2 -7 -4 -8','#d89260');
}
function throwingHand(p,d){
 const {wx,wy,ang,f}=p,turn=ease(d/1.04),open=ease((d-1.04)/2.6);
 const blend=(a,b)=>a+f*(b-a);
 const shade='#d99562',tone='#ffcb96';
 c.save();c.translate(wx,wy);c.rotate(ang);
 // Thumb is farthest from the viewer and leaves the seam first.
 const ty=blend(-24,-18)+turn*4-open*6,tx=blend(21,18)-turn*3+open*5;
 const thumb='M-5 -7 Q-4 -17 4 -18 Q9 -12 '+(tx-5)+' '+(ty+2.7)+
  ' C'+(tx-1.3)+' '+(ty-4.1)+' '+(tx+3.2)+' '+(ty-2.6)+' '+tx+' '+(ty+2.3)+
  ' Q'+(tx-4)+' '+(ty+10)+' 8 -3 L5 1 L-1 2Z';
 poly(thumb,grad(3,-21,13,-4,'#bf7c50','#edac72','#d68c58'),outline,.95);
 poly('M'+(tx-2.6)+' '+(ty+.7)+' q1.2 -2 2.55 -1.45 q-.25 1.4 -2.8 3.1Z','#ffd197');
 if(d>=1.04){followFingers(open);c.restore();return}
 // The visible back of the hand and both leading fingers form one silhouette.
 const raise=Math.sin(Math.PI*f);
 const tipX=10.2-7*raise+f*1.6+turn*1.8,tipY=-36.4+f*5.6-2*raise+turn*2.7;
 const archX=-5+f*6,archY=-35.85+f*1.1-2*raise-turn;
 const outer=blend(-13.2,-6.7);
 const hand='M-7.65 -1.3 C-7 -8 '+(outer-1.5)+' -17 '+outer+' -24 Q'+(outer+2)+' '+(-33)+' '+archX+' '+archY+
 ' Q'+(tipX-3)+' '+(archY-4.2)+' '+(tipX+1.1)+' '+(tipY-1.4)+
 ' Q'+(tipX+3.7)+' '+(tipY+2.6)+' '+(tipX-1.6)+' '+(tipY+2)+
 ' L'+(tipX-4)+' '+(tipY+1.8)+' Q'+(archX+1)+' '+(archY+4)+' '+(outer+7.1)+' -22.5'+
 ' Q'+blend(2,11)+' -17 8 -10 Q9 -4 6.3 2.5';
 poly(hand+' L3 5 Q-4 6 -7.65 -1.3Z',grad(-10,-18,9,-18,'#ffdaaa',tone,'#f4af7a'));
 poly(hand,null,outline,1);
 poly('M'+(outer+1.2)+' -22 Q'+(outer+2)+' -31 '+archX+' '+(archY+.9)+' Q'+(outer+3.5)+' -29 '+(outer+1.2)+' -22','#ffe6bc');
 poly('M1 -20 Q9 -12 6.1 1.5 L3 5 Q6 -6 1 -20',shade);
 const ft=tipX-1.4, fy=tipY+4.65-4.7*f+turn*2.1;
 const ridge='M'+(outer+2.5)+' -24 Q'+(outer+8.5)+' '+(archY+2.4)+' '+(ft-4)+' '+(fy-2.8)+
 ' Q'+(ft+3.7)+' '+(fy-2.2)+' '+(ft+1.3)+' '+(fy+1.7)+
 ' Q'+ft+' '+(fy+3.1)+' '+(ft-4)+' '+(fy+2)+' Q'+(outer+8.6)+' '+(archY+7.8)+' '+(outer+7.5)+' -21';
 poly(ridge,tone,'#75422f',.81);
 poly('M'+(ft-3)+' '+(fy-1.8)+' q4 -.5 3.55 1.9 q-1.1 .5 -3.7 -.16Z','#ffe1bc');
 // Bends are staggered across the shorter fingers, keeping the tips together.
 const kn=blend(-6,1),ry=-20,py=-15.5;
 poly('M'+kn+' -22 C'+(kn+3)+' '+(ry-5)+' '+(kn+7.5)+' '+(ry-4.3)+' '+(kn+9)+' '+ry+
 ' Q'+(kn+10)+' '+(ry+3.7)+' '+(kn+7.2)+' '+(ry+4.2)+
 ' Q'+(kn+5.4)+' '+(ry+4)+' '+(kn+5)+' '+(ry+2)+' Q'+(kn+4)+' '+(-19)+' '+(kn+3)+' -18',grad(0,ry-3,0,-16,tone,'#e8a66f'),'#7c4834',.8);
 poly('M'+(kn+1)+' -17.7 Q'+(kn+6)+' '+(py-4.1)+' '+(kn+7)+' '+py+
 ' Q'+(kn+8.6)+' '+(py+3.5)+' '+(kn+5)+' '+(py+2.7)+' L'+(kn+3.7)+' -14.2',grad(0,py-1,0,-12,tone,'#e8a46d'),'#915739',.72);
 poly('M-4 -8 Q-1 -8 1 -5 Q-2 -7 -4 -8','#d89260');
 c.restore();
}
function flight(d){
 const [x,y]=ballCentre(d);
 if(x>995)return;
 const len=37*ease(d/2.5);
 if(len>.1){
  const fog=grad(x-11-len,y,x-9,y,'rgba(255,252,240,0)','rgba(255,245,219,.24)');
  poly('M'+(x-11-len)+' '+(y-1.6)+' L'+(x-9)+' '+(y-7.6)+' v15.2 L'+(x-11-len)+' '+(y+1.6)+'Z',fog);
 }
 baseball(x,y,12.25,d);
}

function pitch(t){
 const tick=t*30,ix=drawings.reduce((a,b,i)=>tick>=b[7]-1e-5?i:a,0);
 const [x,y,w,h,toe,heel,base,at,mid]=drawings[ix],k=mid?.722:1.204;
 const lead=391,gy=474;
 const left=lead-(heel-toe)*k;
 room();shadow(298,gy-1,248,11,.52);shadow(left-13,gy-1,50,7,.83);shadow(lead+40,gy-5,67,7,.83);
 const d=tick-releaseTick,rolling=ix===8||ix===9;
 c.save();
 if(rolling)c.clip(new Path2D(ix===8?
 'M0 0H351V131L330 145L330 171L337 184H960V540H0Z':
 'M0 0H400V153L378 159L375 192L372 196H960V540H0Z'));
 c.translate(lead,gy);c.scale(k,k);c.translate(-heel,-base);
 part(mid?'mid':'pitch',x,y,w,h);c.restore();
 if(rolling){
  const p=handPose(d);
  throwingArm(ix,p,d);
  flight(d);throwingHand(p,d);
 }
 if(!rolling&&d>0)flight(d);
 if(info){
  const gone=d>=0;
  if(lesson){const n=lesson.n,u=lesson.p;let lines=n===2?['a = F ÷ m','30 N ÷ 0.15 kg','= 200 m/s²']:n===3?[L('水平推力  30 N','Horizontal push  30 N'),'t = '+(.2*u).toFixed(2)+' s','v = '+(40*u).toFixed(1)+' m/s']:[L('水平推力  0 N','Horizontal push  0 N'),L('水平速度  40 m/s','Horizontal speed  40 m/s'),L('每 0.1 秒前進 4 m','4 m every 0.1 s')];lines.forEach((q,i)=>label(q,916,243+i*49,25,[yellow,white,mint][i],'right',333));return}
  label(gone?L('球已離手','In flight'):L('握球出手','Overhand throw'),925,264,27,yellow,'right')
  label(gone?L('水平推力  0 N','Horizontal push  0 N'):L('平均水平推力  30 N','Mean horizontal push  30 N'),925,309,21,white,'right')
  label(gone?L('水平速度  40 m/s','Horizontal speed  40 m/s'):L('施力時間  0.20 s','Push time  0.20 s'),925,345,21,mint,'right')
 }
}

function render(out,index,t,opt=true,ch=1,detail=null){
 c=out;cn=ch;info=opt;lesson=detail;
 c.save();c.lineJoin='round';c.lineCap='round';c.beginPath();c.rect(0,0,960,540);c.clip();c.imageSmoothingQuality='high';
 switch(index){case 0:cart(t);break;case 1:race(t);break;case 2:pitch(t);break;case 3:seat(t);break}
 c.restore()
}
return {len,render,shoePose,release:releaseTick/30};
}

const urls={
 "room": "assets/newton_2_march_1231/v5_room.webp",
 "station": "assets/newton_2_march_1231/v5_station.webp",
 "cart": "assets/newton_2_march_1231/v5_cart.webp",
 "pitch": "assets/newton_2_march_1231/v5_pitch.webp",
 "seat": "assets/newton_2_march_1231/v5_seat.webp",
 "mid": "assets/newton_2_march_1231/v5_mid.webp"
},pics={};
for(const [key,url] of Object.entries(urls)){const img=new Image();pics[key]=img;img.src=url}
const art=newtonFilm(pics);
root.N2art={len:art.len,release:art.release,show(c,i,t,showInfo=true,s=null){
 if(!Object.values(pics).every(x=>x.complete&&(x.naturalWidth||x.width)>0)){
 const err=Object.values(pics).some(x=>x.complete&&!x.width);
 N2.T(c,1,err?N2.L('圖檔無法顯示','Images unavailable'):N2.L('載入動畫中…','Loading…'),480,270,N2.C.white,24);return
 }
 art.render(c,i,t,showInfo,N2.L(1,0),s)
}};
})(window);
