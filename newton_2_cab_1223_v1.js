/* 牛頓第二運動定律 | March 推書櫃，四步與原課程共用時鐘。*/
(function(){
"use strict";
if(!window.N2||!window.W5)return;
const sources=["assets/newton_2_march_1231/room.jpg","assets/newton_2_march_1231/empty.jpg","assets/newton_2_march_1231/palms.jpg","assets/newton_2_march_1231/march0.webp","assets/newton_2_march_1231/march1.webp","assets/newton_2_march_1231/march2.webp","assets/newton_2_march_1231/march3.webp","assets/newton_2_march_1231/march4.webp","assets/newton_2_march_1231/march5.webp","assets/newton_2_march_1231/march6.webp",null,null,null,null,null,null,"assets/newton_2_march_1231/march13.webp","assets/newton_2_march_1231/march14.webp","assets/newton_2_march_1231/march15.webp"];
const joints=[
[[184,89,183,106],[178,110,173,126]],
[[190,99,192,117],[185,129,178,146]],
[[193,113,195,131],[190,148,182,166]],
[[206,106,205,124],[189,156,187,174]],
[[195,116,197,133],[190,151,185,168]],
[[186,102,189,119],[186,130,180,148]],
[[183,93,183,108],[183,112,178,128]],
[[183,84,182,99],[181,97,175,112]],
[[181,82,180,96],[180,93,175,109]],
[[180,81,180,94],[180,91,174,107]],
[[180,81,180,94],[180,91,175,107]],
[[180,81,180,94],[180,91,175,107]],
[[182,84,181,99],[181,98,176,113]],
[[185,90,184,107],[183,113,177,129]],
[[185,94,184,111],[182,118,178,133]],
[[184,90,184,106],[178,111,173,126]]
];
const clamp=(t)=>Math.max(0,Math.min(1,t));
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
function cuff(c,points,far,i){
 let [x,y,u,v]=points;
 x-=shift;u-=shift;
 if(far&&i===3||far&&i===4||far&&i===2)return;
 if(!far&&i===3){v-=.8;u+=.5}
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
// Foot x is a floor coordinate until toe off. Both shoes stay in the same world as the shelf.
const gait=(d,front)=>{
  const tracks=front?[[80,157,156,305],[242,317,305,465]]:[[0,74,4,225],[162,237,225,385]];
  let x=tracks[0][2],lift=0,angle=0;
  for(const [start,end,from,to] of tracks){
    if(d>=end){x=to;continue}
    const q=clamp((d-start)/(end-start));
    const rolling=smooth((d-start+23)/23);
    angle=.55*rolling*(1-smooth(q/.78))-.12*Math.sin(Math.PI*q);
    const shift=(angle>=0?33:-14)*(1-Math.cos(angle))+17*Math.sin(angle);
    x=from+(to-from)*smooth(q)+shift;
    lift=16*Math.sin(Math.PI*q)**1.5+(angle>=0?33:-14)*Math.sin(angle)-17*(1-Math.cos(angle));
    break;
  }
  return {x:x-d, y:(front?276:281)-lift, angle};
};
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
function walk(c,images,d,u,strain){
 const front=gait(d,true),near=gait(d,false),rhythm=d*Math.PI/80;
 const pulse=Math.sin(rhythm),bob=-4.8*pulse*pulse+1.35*Math.sin(rhythm*2);
 const breath=(.85*Math.sin(u*6.6)+.6*Math.sin(u*9.3))*strain;
 const dx=1.5+1*strain+1.6*pulse+breath,dy=bob+4*strain+.65*breath-10*smooth(d/52);
 c.save();c.translate(397,59);c.scale(2.79,2.79);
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
 const i=0,[A,B]=joints[0],pose={x:-dx,y:-dy,rot:0,occlusion:1};
 forearm(c,A,true,pose);hands(c,images[2],true,pose);
 forearm(c,B,false,pose);hands(c,images[2],false,pose);
 c.save();c.translate(-shift,0);
 c.clip(new Path2D('M0 0H245V161H143L140 176L125 178L110 198Q80 171 65 176L41 162H0Z'));
 c.drawImage(images[3],0,0,312,312);c.restore();
 cuff(c,A,true,i);cuff(c,B,false,i);
 c.restore();c.restore();
}
function setDesign(c,images,shot){
 const [bg,shelves,im]=images;
 c.save();c.translate(0,42);
 const wall=(x,mirror)=>{
    c.save();c.translate(x-shot.scroll,0);if(mirror)c.scale(-1,1);
    c.drawImage(bg,0,0,971,941,0,0,971,941);
    c.save();c.scale(1,-1);
    c.drawImage(bg,0,0,971,43,0,0,971,43);
    c.drawImage(bg,0,897,971,44,0,-985,971,44);
    c.restore();c.restore()
 };
 wall(0,false);wall(1940,true);wall(1939,false);
 c.save();c.translate(-shot.scroll,0);
 for(let j=0;j<6;j++){
   c.save();c.translate(1410+j*530,0);
   if(j%2){c.translate(530,0);c.scale(-1,1)}
   c.drawImage(bg,530,0,265,767,0,-42,530,809);c.restore()
 }
 c.restore();
 for(let j=0;j<16;j++){
   const sx=j*172-shot.scroll;
   c.fillStyle='rgba(80,45,19,.29)';
   c.fillRect(sx,836+27*(j%4),1.9,26);
   c.fillStyle='rgba(255,225,170,.41)';c.fillRect(sx+2,836+27*(j%4),1.9,26)
 }
 const shade=c.createLinearGradient(965,0,1824,0);
 shade.addColorStop(0,'rgba(5,24,20,0)');shade.addColorStop(1,'rgba(3,16,16,.54)');c.fillStyle=shade;c.fillRect(965,-43,860,1027);
 c.save();c.translate(shot.move,0);
 const outer=new Path2D('M988 79L989 66L1078 15L1629 27L1631 41L1625 45L1624 52L1619 53L1619 834L1624 837L1624 841L1629 848L1629 894L1082 898L989 871L989 826L993 824L993 817L998 815L998 90L993 87L993 83Z');
 c.save();c.shadowColor='rgba(26,11,6,.41)';c.shadowBlur=16;c.shadowOffsetY=6;c.fillStyle='rgba(38,22,14,.63)';c.fill(new Path2D('M989 869L1081 898L1790 895L1920 855L1110 833Z'));c.restore();
 c.clip(outer);c.drawImage(bg,0,0);
 if(shot.books>0){
  const cuts=[0,197,389,577,775];
  for(let i=0;i<4;i++){
   const q=smooth(shot.books*4-i); if(!q)continue;
   const y=cuts[i],h=cuts[i+1]-y;
   c.globalAlpha=q;c.drawImage(shelves,0,y,480,h,1115,52+y,480,h);
  }
  c.globalAlpha=1;
 }
 c.restore();
 if(shot.n===4){c.translate(shot.move,0);walk(c,images,shot.d,shot.u,shot.strain);c.restore();return}
 const i=shot.i,[A,B]=joints[i];
 c.translate(397,59);c.scale(2.79,2.79);c.imageSmoothingQuality='high';
 for(const [x,y,w,h,opacity] of [[96,293,99,3.8,.32],[22,298,22,2,.5],[167,293,33,3,.56]]){
  c.save();c.fillStyle='rgba(33,17,18,'+opacity+')';c.beginPath();c.ellipse(x-shift,y,w,h,x===96?-.04:0,0,Math.PI*2);c.fill();c.restore()
 }
 forearm(c,A,true,shot.far);hands(c,im,true,shot.far);
 forearm(c,B,false,shot.near);hands(c,im,false,shot.near);
 c.save();
 if(i===14||i===15){
   const [x,y,u,v]=B;
   c.beginPath();c.moveTo(-40,0);c.lineTo(300,0);c.lineTo(300,y);
   c.lineTo(x-shift+.75,y);c.lineTo(u-shift+.75,v);c.lineTo(u-shift+.75,v+15);
   c.lineTo(300,v+15);c.lineTo(300,312);c.lineTo(-40,312);c.closePath();c.clip()
 }
 c.drawImage(images[3+i],-shift,0,312,312);c.restore();
 cuff(c,A,true,i);cuff(c,B,false,i);c.restore();
}
const {L}=N2;
const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
const segment=(u,a,b)=>clamp((u-a)/(b-a));
const images=sources.map(s=>{if(!s)return null;const img=new Image();img.src=s;return img});
const ready=()=>images.every(x=>!x||x.complete&&(x.naturalWidth||x.width)>0);
function shotAt(n,u){
 const load=smooth(segment(u,1,3));
 const books=n===4?1:n===3?segment(u,.8,3.6):0;
 const release=smooth(u/.68);
 const F=n===1?100*load:n===2?100:n===3?100*(1-release):u<=1.6?50*segment(u,.7,1.6):100;
 const slip=n===4&&u>1.6;
 // Spread the accelerated part over the remaining playback, preserving the 1.2 s physical duration.
 const t=n===4?1.2*segment(u,1.6,8.5):0;
 const d=1.5*t*t*150,move=d*.47;
 const f=slip?40:F;
 const strain=F/100*(1-.42*smooth(d/65));
 const pose=n===1?u<.85?0:u<1.1?1:u<1.36?2:u<1.75?3:u<2?4:u<2.26?5:u<2.6?6:u<2.94?13:14:n===2?14:u<.24?14:u<.51?15:0;
 const palm={x:0,y:0,rot:0,occlusion:1};
 return {n,u,books,F,f,slip,t,d,move,scroll:d*2.79-move,strain,i:pose,near:palm,far:palm,m:Math.round(60-40*books),limit:Math.round(150-100*books)};
}
function legend(c,p){
 const {F,f,n,u,limit,m}=p;
 c.save();
 let g=c.createLinearGradient(0,0,357,0);
 g.addColorStop(0,'rgba(5,26,22,.96)');g.addColorStop(.63,'rgba(5,26,22,.84)');g.addColorStop(1,'rgba(5,26,22,0)');
 c.fillStyle=g;c.fillRect(0,0,357,540);
 const white='#f4f8ee',gold='#ffe487',pink='#ffadcb',orange='#ffad66',pale='#c6dfd7',mint='#8cf0cc';
 function label(t,x,y,sz,color=white,align='left',w=234){
  c.font='bold '+sz+'px "PingFang TC","Heiti TC","Microsoft JhengHei",sans-serif';c.textAlign=align;c.textBaseline='middle';c.fillStyle=color;c.fillText(t,x,y,w);
 }
 const l=26,r=249;
 const rule=y=>{c.fillStyle='rgba(163,213,193,.42)';c.fillRect(l,y,r-l,1)};
 const row=(q,txt,y,col,dir)=>{
  label(txt,l,y,21,col,'left',145);label(Math.round(q)+' N',r,y,21,col,'right',76);
  rule(y+27);
  let len=(r-l)*q/100;if(len<.5)return;
  c.save();c.translate(dir===1?l:r,y+27);c.scale(dir,1);
  const tip=Math.min(16,len*.45),s=len-tip;
  c.beginPath();c.moveTo(0,-3.6);c.lineTo(s,-3.6);c.lineTo(s,-8.5);c.lineTo(len,0);c.lineTo(s,8.5);c.lineTo(s,3.6);c.lineTo(0,3.6);c.closePath();
  c.fillStyle=col;c.fill();c.restore()
 };
 label(n===3?L('拿走書本','Unload'):n===4?L('空書櫃','Empty'):L('滿書櫃','Full'),l,68,30,gold,'left',132);
 label(m+' kg',r,68,25,gold,'right',88);
 label(L('最大靜摩擦力 ','Static limit  ')+limit+' N',l,108,20,pale);
 if(n===3&&u>=.72){
  label(L('書櫃質量','Mass'),l,177,21,white);label('60 → 20 kg',l,214,27,mint);
  rule(252);label(L('靜摩擦力上限','Static limit'),l,291,21,white);
  label('150 → 50 N',l,332,27,pink);
  c.strokeStyle='#c997a8';c.lineWidth=1.6;c.setLineDash([4,4]);c.strokeRect(l,365,r-l,14);
  c.fillStyle=pink;c.fillRect(l,365,(r-l)*limit/150,14);
 }else{
  row(F,L('推力','Push'),167,orange,1);
  row(f,p.slip?L('動摩擦力','Kinetic friction'):L('靜摩擦力','Static friction'),242,pink,-1);
  rule(312);
  label(L('水平合力','Net force'),l,345,20,white,'left',106);
  label((F>f?'→ ':'')+Math.round(F-f)+' N',r,345,24,gold,'right',105);
  if(n===1&&u>3.4)label(L('100 N 未達上限','Below the limit'),l,400,20,pale);
  if(n===2||n===4&&u>2){
    label(Math.round(F)+' − '+Math.round(f)+' = '+Math.round(F-f)+' N',l,391,20,gold);
    if(u>(n===2?2.5:3.4))label(n===2?'a = 0 ÷ 60 = 0 m/s²':'a = 60 ÷ 20 = 3 m/s²',l,424,20,mint);
  }
  if(p.slip)label(L('慢動作','Slow motion')+'   '+p.t.toFixed(2)+' s',l,476,17,pale,'left',180)
 }
 c.restore()
}
W5.register('n2cab',{canvas:'cvs-n2cab',steps:[7,6.5,7.5,8.5],draw(c,s){
 if(!ready()){N2.T(c,1,images.some(im=>im&&im.complete&&!im.width)?L('書櫃圖檔載入失敗','Artwork unavailable'):L('載入動畫中…','Loading…'),480,270,N2.C.white,24);return}
 const shot=shotAt(s.n,s.u);
 c.save();c.scale(960/1824,540/1026);setDesign(c,images,shot);c.restore();legend(c,shot)
}});

})();
