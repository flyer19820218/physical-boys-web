/* ==================================================================
   work_2_person_0101_v1.js ｜ 這一課的人物（window.W2Person），一個動作一個函式；換人物畫法只改這個檔
     push(c, o)  推木塊：老師核可的瑪爾斯推櫃原畫（assets/newton_2_march_1231/march0.webp＋palms.jpg），
                 手掌、前臂、袖口的畫法照抄 mechanics_3_march_0101_v1.js（只取用，原檔不動）。左右鏡射成往左推。
                 o { face 木塊右緣 x, floor 地面 y, back 0..1 放手後收手 }
     haul(c, o)  站在平台上拉繩提書包、放手：N2M 手繪瑪爾斯。
                 o { x, y 腳底, sc, drop, k 放手進度 0..1, near 手靠近提把 0..1, sway, start, lifting, shock, a, b 兩手的畫布座標 }
     ride(c, o)  騎腳踏車：N2M 手繪瑪爾斯，局部座標（全身 250）。o { n, f 兩腳 {at, a}, far 是否連遠側手腳一起畫 }
     helmet(c)   ride 姿勢的安全帽
   ================================================================== */
(function (root) {
'use strict';
const A=root.W2A,clamp=v=>A.cl(v,0,1),smooth=A.ease,lerp=A.lerp;
const load=name=>{const im=new Image();im.src='assets/newton_2_march_1231/'+name;return im};
const march=load('march0.webp'),palms=load('palms.jpg');
const ready=()=>[march,palms].every(im=>im.complete&&im.naturalWidth>0);
/* ── 以下到「推木塊」為止：照抄 mechanics_3_march_0101_v1.js 的前臂、手掌、袖口 ── */
const farElbow=[184,89,183,106],nearElbow=[178,110,173,126];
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

/* ── 推木塊 ── */
const PS=.8,CX=231;   /* 比例；原畫中手掌貼住物體的 x */
function push(c,o){
  const b=o.back||0;
  if(!ready()){   /* 圖還沒載完：先用 N2M 頂著 */
    const mx=o.face+80,y=o.floor-160;
    root.N2M.draw(c,{x:mx,y:o.floor,sc:1,flip:true,hip:[-12,-112],lean:.34,curve:.12,head:.14,face:'effort',handN:root.N2M.palm(80-20*b,y-o.floor,.05),handF:root.N2M.palm(80-20*b,y-o.floor+14,.02,false,true),footN:{x:-34,a:.25},footF:{x:22,a:0}});return;
  }
  const pose={x:-13*b,y:-9*b,rot:.95*b,occlusion:1-b},reach=Object.assign({},pose,{x:pose.x+6,y:pose.y+5});   /* 木塊的側面是平的：遠側手也往前貼到同一個面 */
  c.save();c.imageSmoothingQuality='high';c.translate(o.face+CX*PS,o.floor-294*PS);c.scale(-PS,PS);
  c.fillStyle='rgba(5,16,12,.45)';[[30,293],[165,289]].forEach(f=>{c.beginPath();c.ellipse(f[0],f[1],32,3.4,0,0,2*Math.PI);c.fill()});
  forearm(c,farElbow,true,reach);hands(c,palms,true,reach);
  forearm(c,nearElbow,false,pose);hands(c,palms,false,pose);
  c.save();c.translate(-shift,0);c.drawImage(march,0,0,312,312);c.restore();
  cuff(c,farElbow,true);cuff(c,nearElbow,false);c.restore();
}
/* ── 拉繩提書包、放手 ── */
function haul(c,o){
  const loc=p=>({x:(o.x-p[0])/o.sc,y:(p[1]-o.y)/o.sc}),a=loc(o.a),b=loc(o.b),k=o.k;let pose;
  if(!o.drop){
    const grip=q=>({x:q.x,y:q.y,type:'grip',bar:lerp(1.5,.1,o.near)});
    pose={hip:[-8,-114],lean:.32+o.sway+.06*o.near,curve:.2,head:o.start?.36:.3*(1-o.near)+.12,face:o.lifting?'effort':'smile',gaze:[.3,.8],handN:grip(a),handF:grip(b)};
  }else{
    const open=(p,x,y,t)=>({x:lerp(p.x,x,k),y:lerp(p.y,y,k),type:'relax',a:lerp(.1,t,k)});
    pose={hip:[lerp(-8,-10,k),-114],lean:lerp(.38,.24,k),curve:lerp(.2,.25,k),head:.12+.4*k,face:o.shock?'shout':'calm',gaze:[.4,.9],handN:open(a,52,-128,.25),handF:open(b,66,-146,-.15)};
  }
  root.N2M.draw(c,Object.assign({x:o.x,y:o.y,sc:o.sc,flip:true,footN:{x:-10,a:0},footF:{x:13,a:0}},pose));
}
/* ── 騎腳踏車 ── */
const HIP=[-25,-140];
function ride(c,o){
  const n={at:o.n.at,a:o.n.a},f={at:o.f.at,a:o.f.a};
  root.N2M.draw(c,{x:0,y:0,sc:1,shadow:false,hip:HIP,lean:.5,curve:.18,head:.02,hem:.7,face:'smile',footN:n,footF:o.far?f:n,handN:{x:56,y:-159,type:'grip',bar:.12},handF:{x:o.far?62:58,y:-159,type:'grip',bar:.12}});
}
function helmet(c){   /* 頭的位置＝N2M 的脊椎公式（lean .5、curve .18） */
  const h=39,m=[HIP[0]+Math.sin(.41)*h,HIP[1]-Math.cos(.41)*h],e=[m[0]+Math.sin(.59)*h,m[1]-Math.cos(.59)*h];
  c.save();c.translate(e[0]+8,e[1]-4);c.rotate(-.04);
  const p=new Path2D('M-23 -20 C-25 -40 -10 -50 4 -49 C18 -48 27 -38 26 -25 C22 -28 14 -29 6 -28 C-6 -26 -14 -22 -23 -20 Z');
  c.fillStyle='#ff8040';c.fill(p);c.strokeStyle='#0b1512';c.lineWidth=2.6;c.stroke(p);
  c.strokeStyle='#ffd2b5';c.lineWidth=3;c.stroke(new Path2D('M-14 -31 C-8 -41 0 -43 6 -43 M2 -34 C8 -38 14 -38 19 -35'));c.restore();
}
root.W2Person={push,haul,ride,helmet,ready};
})(window);
