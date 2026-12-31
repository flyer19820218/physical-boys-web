/* 摩擦力 | March 推衣櫃。沿用牛頓第二運動定律推書櫃的 March 原畫、手掌與關節。
 * 兩個分頁共用這個畫法。距離由課程時鐘給定，不用累加畫格，允許倒帶、跳步與暫停。
 */
(function(M3){
'use strict';
if(!M3||!window.W5)return;
const load=name=>{const im=new Image();im.src='assets/newton_2_march_1231/'+name;return im};
const room=load('room.jpg'),palms=load('palms.jpg'),march=load('march0.webp');
const drawings=[room,palms,march];
const ready=()=>drawings.every(im=>im.complete&&im.naturalWidth>0);
const smooth=W5.ease;
const farElbow=[184,89,183,106],nearElbow=[178,110,173,126];
const clamp=W5.clamp01;
function paint(c,d,col,stroke=null,w=.5){const path=new Path2D(d);c.fillStyle=col;c.fill(path);if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke(path)}}
function forearm(c,j,far,pose){
 let [a,b,l,k]=j;a-=6+shift;l-=6+shift;
 const tension=clamp((b-(far?89:110))/38);
 b-=1.2*tension;k+=3.6*tension;l+=3.1*tension;
 if(far&&a+shift>197){a-=9;l-=3;b+=4;k+=7;}

 const h=far?215:226,v=far?82:122.5;
 const cs=Math.cos(pose.rot),sn=Math.sin(pose.rot);
 const endpoint=(x,y)=>[h+pose.x+(x-h)*cs-(y-v)*sn,v+pose.y+(x-h)*sn+(y-v)*cs];
 const [endX,endT]=endpoint(far?215.2:226.55,far?79.25:117.6);
 const relax=smooth(pose.rot/1.4);
 const [endL,endB]=endpoint((far?215.2:226.55)+relax*6.7,(far?88.8:127.8)-relax*(far?2.2:1.1));
 const f=(n,m,r)=>n+(m-n)*r;
 const p=(x,y,z,w,u,off=0)=>f(x,z,u)+' '+(f(y,w,u)+off);
 const up=(u,off)=>p(a,b,endX,endT,u,off),bt=(u,off)=>p(l,k,endL,endB,u,off);
 const outline='M'+a+' '+b+' C'+up(.28,0)+' '+(endX-7)+' '+(endT+(far?2:0)-pose.rot*6)+' '+up(1,0)+' L'+bt(1,0)+' C'+(endL-8)+' '+(endB+(far?3:0)-pose.rot*6)+' '+bt(.32,3.7+tension*6)+' '+bt(0,0)+'Z';
 const tone=c.createLinearGradient(a,b,endX,endT);
 tone.addColorStop(0,'#e89960');tone.addColorStop(.29,'#fcc088');tone.addColorStop(1,'#fdbb7e');
 paint(c,outline,tone,'#391e19',.78);
 c.save();c.clip(new Path2D(outline));paint(c,'M'+bt(0,-.2)+' Q'+bt(.24,3.1+tension*4)+' '+bt(.7,.26)+' L'+bt(1,-.3)+' L'+bt(1,far?-4.5:-2.45)+' Q'+bt(.40,-1.5)+' '+bt(.15,-5.6)+' L'+bt(0,-8)+'Z','#d0804c');
 paint(c,'M'+bt(0,-8.5)+' Q'+bt(.1,-4)+' '+bt(.32,-5.7)+' Q'+bt(.12,-6)+' '+bt(0,-12)+'Z','#da8c60');
 paint(c,'M'+up(.16,1)+' L'+up(.74,1.05)+' L'+up(.32,1.9)+' Z','#ffd49e');c.restore()
}
function hands(c,im,far,pose){
 const [x,y,ox,oy,sc]=far?[215,82,989,236,.306]:[226,122.5,1020,364,.306];
 const mix=smooth(pose.rot/1.4);
 const clip=far?'M987 230L988 228Q991 218 991 187L994 175L994 160L1006 131L1010 126Q1014 117 1019 121Q1025 124 1021 144L1018 160L1019 182Q1025 171 1031 180Q1035 184 1025 203L1023 226Q1022 247 1008 251L'+(987+21*mix)+' '+(259-8*mix)+'Z':'M1020 349L1020 348L1026 302L1029 285L1041 249L1048 245Q1053 234 1058 242Q1067 245 1060 263L1059 273Q1069 266 1069 277L1061 313L1061 349Q1060 374 1045 379L'+(1020+24*mix)+' '+(381-2*mix)+'Z';
 c.save();c.translate(x+pose.x,y+pose.y);c.rotate(pose.rot);c.scale(sc,sc);c.translate(-ox,-oy);
 let path=new Path2D(clip);
 c.save();c.globalAlpha=pose.occlusion;c.shadowColor='rgba(49,18,9,.45)';c.shadowBlur=6;c.shadowOffsetX=5;c.shadowOffsetY=8;c.fillStyle='#9b5937';c.fill(path);c.restore();
 c.clip(path);c.drawImage(im,952,104,144,302);c.restore()
}
const shift=7;
function cuff(c,points,far){
 let [x,y,u,v]=points;
 x-=shift;u-=shift;
 if(far){x+=.4;u+=.2;v-=1;}
 else {x+=.3;u+=.65;v+=1.6;}
 const ix=x+2.4,iy=y-.8;
 const ux=u+2.4,uy=v+1;
 const g=c.createLinearGradient(x-4,iy,u,uy);
 g.addColorStop(0,'#73626b');g.addColorStop(.12,'#374263');g.addColorStop(.61,'#27304b');g.addColorStop(1,'#101727');
 const path='M'+(x-6.7)+' '+(y-1)+' Q'+(x-2)+' '+(y-2.6)+' '+ix+' '+iy+' C'+(ix+1.3)+' '+(iy+1.8)+' '+(ux+1.9)+' '+(uy-2.8)+' '+ux+' '+uy+' Q'+(u+.5)+' '+(v+3)+' '+(u-6.4)+' '+(v+2.3)+' Q'+(x-3.1)+' '+(y+3.2)+' '+(x-6.7)+' '+(y-1)+'Z';
 c.save();c.lineJoin='round';paint(c,path,g,'#14192a',.76);c.clip(new Path2D(path));
 paint(c,'M'+(x-4)+' '+(y-1.4)+' C'+(x-2)+' '+(y+3.5)+' '+(u+.8)+' '+(v-8)+' '+(u-8)+' '+(v+1)+' L'+(u-7)+' '+(v+4)+' L'+(x-8)+' '+(y+6)+'Z','#212840');
 paint(c,'M'+(x-3.8)+' '+(y-1)+' L'+(x+.7)+' '+(y-.6)+' L'+(x+.8)+' '+(y+3.6)+' Q'+(x-1.9)+' '+(y+.3)+' '+(x-3.8)+' '+(y-1),'#48506a');c.restore()
}
// Distance in the original drawing. After leaving the stance, alternate
// every 80 units. A planted shoe stays at the same point on the floor.
function gait(d,front,short){
 // In the short static-friction demonstration the lead foot stays planted.
 if(short&&front)return {x:156-d,y:276,angle:0};
 const initial=front?80:0;
 const step=Math.max(0,Math.floor((d-initial+23)/160));
 const start=initial+160*step;
 const from=step?start+68:front?156:4, to=short?96:start+228;
 const q=clamp((d-start)/(short?54:77));
 const angle=.55*smooth((d-start+23)/23)*(1-smooth(q/.78))-.12*Math.sin(Math.PI*q);
 const pivot=angle>=0?33:-14;
 const roll=pivot*(1-Math.cos(angle))+17*Math.sin(angle);
 const lift=16*Math.sin(Math.PI*q)**1.5+pivot*Math.sin(angle)-17*(1-Math.cos(angle));
 return {x:from+(to-from)*smooth(q)+roll-d,y:(front?276:281)-lift,angle};
}
function drawLeg(c,hip,foot,far){
 const ink='#111b28',lit=far?'#566786':'#7283a0',navy=far?'#30415b':'#3f526e',dark=far?'#1c283b':'#23354a';
 const hx=hip[0],hy=hip[1],dx=foot.x-hx,dy=foot.y-hy,dist=Math.max(Math.hypot(dx,dy),.1);
 const k=Math.sqrt(Math.max(1,57.2*57.2-dist*dist/4));
 const knee=[hx+dx/2+k*dy/dist,hy+dy/2-k*dx/dist];
 const ankle=[foot.x,foot.y];
 const segment=(a,b,fn)=>{
  c.save();c.translate(...a);c.rotate(Math.atan2(b[1]-a[1],b[0]-a[0])-Math.PI/2);
  c.scale(1,Math.hypot(b[0]-a[0],b[1]-a[1])/64);fn();c.restore()
 };
 const P=(d,fill,col=null,w=1)=>paint(c,d,fill,col,w);
 c.save();c.lineJoin='round';c.lineCap='round';
 c.save();c.translate(...ankle);c.rotate(foot.angle);
 P('M-11 -7 L8 -7 Q11 1 24 5 Q33 6 34 11 L33 17 Q8 19 -14 17 L-14 6Z','#26282a','#0d141e',1.5);
 P('M-12 4 Q3 9 12 6 L23 10 L33 11 L32 14 L-13 13Z','#171a1e');
 P('M-14 12 Q13 15 34 12 L34 16 Q21 19 -14 17Z','#39383b','#15191e',1);
 P('M-9 -3 L-13 10 L-9 11 L-7 0 L9 6 L14 5 L8 -4Z','#484346');
 P('M6 2L12 0L13 1L7 3ZM11 5L17 3L18 4L12 6ZM16 7L21 5L22 6L18 8Z','#827162');
 c.restore();
 segment(hip,knee,()=>{
   P('M-18 -3 Q-21 15 -17 32 L-12 64 Q-7 78 6 75 Q16 71 15 62 Q16 47 18 20 Q19 -8 13 -10 Q6 -15 -18 -3Z',navy,ink,1.4);
   P('M-18 3Q-18 19 -13 35L-8 52L-4 53L-10 20L-10 0Z',dark);
   P('M14 -1Q19 12 14 32 L12 55 L8 58 L10 13Z',lit);
   P('M-14 11 Q3 13 11 20L7 22L-9 19Z',dark);
   P('M12 11Q13 16 8 40L9 17Z','#91929c');
   P('M-9 11Q-5 10 6 20L-1 18L-12 14ZM-11 54L6 49L-2 53Z',dark);
   P('M-11 58L7 53L3 57L10 56L-6 62Z',dark);
 });
 segment(knee,ankle,()=>{
   P('M-12 0L-9 54L-12 59L-10 65L10 65L12 60L10 55Q14 20 13 6Q13 -4 10 -7L1 -10L-10 -7Z',navy);
   P('M-12 -1 Q-12 18 -10 46L-9 54L-12 59L-10 65L10 65L12 60L10 55Q14 19 13 6Q14 1 11 -6L11 3L10 13L7 50L4 57L-5 59L-7 48Z',dark,ink,.64);
   P('M9 3Q9 35 6 47L4 52L3 30L5 9Z',lit);
   P('M-10 3Q6 1 10 -4L5 2L-6 7L-3 3L-11 4ZM-8 47L7 53L-5 53L2 58L-9 55Z',dark);
   P('M-10 60Q-1 62 10 59L9 63L-9 64Z',navy);
   P('M-10 16Q-6 17 0 14L-5 19L-10 20ZM-7 49L2 47L-3 49L6 52Z',dark);
   P('M-7 58L2 59L5 57L-3 57Z',lit);
 });
 c.restore()
}
function walk(c,d,u,strain,short){
 const front=gait(d,true,short),near=gait(d,false,short),rhythm=d*Math.PI/80;
 const pulse=Math.sin(rhythm),bob=-4.8*pulse*pulse+1.35*Math.sin(rhythm*2);
 const breath=(.85*Math.sin(u*6.6)+.6*Math.sin(u*9.3))*strain;
 const dx=-6+10*strain+1.6*pulse+breath;
 const dy=bob+10*strain+.65*breath-13*smooth(d/52);
 c.save();
 c.imageSmoothingQuality='high';
 for(const f of [front,near]){
 c.save();c.fillStyle='rgba(27,16,15,'+(.18+.31*clamp((f.y-250)/27))+')';
 c.beginPath();c.ellipse(f.x+10-shift, f===near?298:293,27,2.35,0,0,2*Math.PI);c.fill();c.restore()
 }
 c.save();c.translate(-shift,0);
 const h=[99+dx,185+dy];
 drawLeg(c,[h[0]+9,h[1]],front,true);
 paint(c,'M'+(h[0]-18)+' '+(h[1]-11)+'h42l6 15l-13 12l-24 -1Z','#324660','#172335',1);
 drawLeg(c,[h[0]-4,h[1]],near,false);
 c.restore();
 c.save();c.translate(dx,dy);
 const A=farElbow,B=nearElbow,pose={x:-dx,y:-dy,rot:0,occlusion:1};
 forearm(c,A,true,pose);hands(c,palms,true,pose);
 forearm(c,B,false,pose);hands(c,palms,false,pose);
 c.save();c.translate(-shift,0);
 c.clip(new Path2D('M0 0H245V161H143L140 176L125 178L110 198Q80 171 65 176L41 162H0Z'));
 c.drawImage(march,0,0,312,312);c.restore();
 cuff(c,A,true);cuff(c,B,false);
 c.restore();c.restore();
}
// The chalkboard stays in the classroom frame. Floorboards and foot plants
// follow the same camera, even when the graph takes over the screen.
function roomLayer(c,gy,cam){
 if(!ready())return;
 c.save();
 const offset=cam%960;
 const tile=(x,flip)=>{
  if(x+(flip?0:481)<0||x-(flip?481:0)>960)return;
  c.save();c.translate(x,0);if(flip)c.scale(-1,1);
  c.drawImage(room,0,0,971,941,0,gy-428,481,488);
  c.restore();
 };
 tile(-offset,false);tile(960-offset,true);tile(960-offset,false);tile(1920-offset,true);
 const shadow=c.createLinearGradient(0,27,0,516);
 for(const [t,a] of [[0,.97],[.24,.82],[.46,.34],[.78,.1],[.87,.25],[.93,.88],[1,1]]){
  shadow.addColorStop(t,'rgba(13,32,26,'+a+')')
 }
 c.fillStyle=shadow;c.fillRect(0,27,960,490);
 c.restore();
}
function wardrobe(c,face,gy,w,h,contact){
 c.save();
 const x=face,top=gy-h;
 c.translate(x,top);c.scale(w/622,h/883);c.translate(-998,-15);
 // The edge on the left is exactly at face. Keep the original silhouette,
 // cover the book shelves with two inset doors made of the same oak.
 const outline=new Path2D('M988 79L989 66L1078 15L1629 27L1631 41L1625 45L1624 52L1619 53L1619 834L1624 837L1624 841L1629 848L1629 894L1082 898L989 871L989 826L993 824L993 817L998 815L998 90L993 87L993 83Z');
 c.save();c.shadowColor='rgba(27,14,3,.77)';c.shadowBlur=9;c.shadowOffsetX=5;c.shadowOffsetY=4;
 c.fillStyle='#321e12';c.fill(outline);c.restore();
 c.clip(outline);
 c.drawImage(room,982,10,660,894,982,10,660,894);
 c.fillStyle='#361c0c';c.fillRect(1100,48,504,793);
 for(let j=0;j<2;j++){
  const left=1106+j*249;
  c.save();c.translate(left,54);
  if(j){c.translate(242,0);c.scale(-1,1)}
  const oak=(x,y,w,h,s)=>{
    c.drawImage(room,1000+s,100,76,680,x,y,w,h);
    const g=c.createLinearGradient(0,y,0,y+h);
    g.addColorStop(0,'rgba(69,27,8,.38)');g.addColorStop(.22,'rgba(110,57,16,.23)');
    g.addColorStop(.76,'rgba(119,46,1,.28)');g.addColorStop(1,'rgba(65,26,4,.6)');
    c.fillStyle=g;c.fillRect(x,y,w,h);
  };
  oak(0,0,242,779,0);
  c.lineWidth=5;c.strokeStyle='#eaa454';c.strokeRect(4,4,234,771);
  for(const [y,height] of [[27,486],[546,205]]){
   c.fillStyle='#f1ae65';c.fillRect(25,y,189,height);
   c.fillStyle='#6b3414';c.fillRect(23,y-4,189,height-2);
   oak(31,y+5,173,height-21,5);
   c.strokeStyle='#b46525';c.lineWidth=3;c.strokeRect(42,y+16,151,height-42);
  }
  c.shadowColor='rgba(49,18,6,.65)';c.shadowBlur=3;c.shadowOffsetY=2;
  c.fillStyle='#4e2910';c.fillRect(208,351,22,104);
  const brass=c.createLinearGradient(208,0,230,0);
  ['#8a4814','#ffdb8b','#db933f','#784315'].forEach((v,k)=>brass.addColorStop(k/3,v));
  c.fillStyle=brass;c.fillRect(211,354,16,96);
  c.restore()
 }
 c.restore();
 if(contact){
  c.save();c.fillStyle=M3.FC.friction;c.shadowColor=c.fillStyle;c.shadowBlur=7;
  c.fillRect(x+3,gy-1,w-5,3);c.restore()
 }
}
function draw(c,o){
 const {face,gy,w,h,F,f,distance,t}=o;
 if(!ready()){
  M3.wardrobe(c,face+w/2,gy,w,h,{seed:31,contact:f > .5 ? .9 : 0,contactCol:M3.FC.friction});
  return M3.marchPush(c,face,gy,'right',{}).hand.y;
 }
 wardrobe(c,face,gy,w,h,f>.5);
 const scale=.805, travel=distance/scale;
 // Far fingers touch the back edge. The near palm sits across the visible
 // side panel. Both are fixed in wardrobe coordinates as the sleeves move.
 c.save();c.translate(face-224*scale,gy-298*scale);c.scale(scale,scale);
 const effort=clamp(F/60)*(1-.46*smooth(travel/52));
 walk(c,travel,t,effort,o.short);
 c.restore();
 return gy-201*scale;
}
M3.pushWardrobe={draw,roomLayer};
})(window.M3);
