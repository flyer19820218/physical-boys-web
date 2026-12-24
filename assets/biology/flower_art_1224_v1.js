/* Flower lesson · shared hand-coded art, 2026-12-24. window.FlowerArt
 * Pictures: flower_hand_1224_v1/ (generators in tools/art/flower_1224/). This file draws the moving models that use them:
 *   soft / tube / grain   shaded cell, pollen tube and pollen grain, used by all tabs of the lesson
 *   ovule                 schematic ovule (micropyle up); same geometry as the former ovuleModel
 *   wind / insect / uv    the transfer model in the "wind or insects" tab, drawn inside the box r=[x,y,w,h]
 *   slide                 making a slide: anther → water drop → pollen → coverslip, drawn inside r; returns the step 0..3
 * Everything is a pure function of time. No code-drawn hands: tools move on their own (AGENTS.md 3.2).
 */
(()=>{'use strict';
const DIR='assets/biology/flower_hand_1224_v1/',V='?v=20261224b',TAU=Math.PI*2,INK='#0b1a15';
const clamp=n=>Math.max(0,Math.min(1,n)),mix=(a,b,u)=>a+(b-a)*u,mod=(n,d=1)=>((n%d)+d)%d,sm=u=>{u=clamp(u);return u*u*(3-2*u);},seg=(t,a,b)=>sm((t-a)/(b-a));
const rgb=h=>{const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255];},tint=(a,b,u)=>{const p=rgb(a),q=rgb(b);return '#'+p.map((v,i)=>Math.round(mix(v,q[i],clamp(u))).toString(16).padStart(2,'0')).join('');};
const PICS={};
function im(name){let q=PICS[name];if(!q){q=new Image();q.onload=()=>window.LivingBook&&window.LivingBook.draw();q.src=DIR+name+'.webp'+V;PICS[name]=q;}return q.complete&&q.naturalWidth?q:null;}
// a picture with its point (ax,ay) at (x,y); W = its width in picture units
function put(c,name,W,ax,ay,x,y,k,{rot=0,a=1,sx=1,skew=0}={}){const q=im(name);if(!q||a<=0)return;c.save();c.globalAlpha*=a;c.translate(x,y);c.rotate(rot);c.transform(sx,0,skew,1,0,0);c.scale(k,k);c.drawImage(q,-ax,-ay,W,W*q.naturalHeight/q.naturalWidth);c.restore();}
function soft(c,x,y,rx,ry,fill,edge,w=2,rot=0){c.save();c.translate(x,y);c.rotate(rot);c.scale(1,ry/rx);const g=c.createRadialGradient(-rx*.34,-rx*.40,rx*.05,0,0,rx*1.05);g.addColorStop(0,tint(fill,'#ffffff',.75));g.addColorStop(.45,fill);g.addColorStop(1,tint(fill,edge,.62));
  c.beginPath();c.arc(0,0,rx,0,TAU);c.fillStyle=g;c.fill();c.fillStyle='rgba(255,255,255,.5)';c.beginPath();c.ellipse(-rx*.36,-rx*.52,rx*.27,rx*.13,-.5,0,TAU);c.fill();c.restore();
  if(edge&&w){c.beginPath();c.ellipse(x,y,rx,ry,rot,0,TAU);c.strokeStyle=edge;c.lineWidth=w;c.stroke();}}
function poly(c,pts,col,w){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=col;c.lineWidth=w;c.stroke();}
// a round tube: shaded passes from the rim to a highlight along its upper left
function tube(c,pts,w){if(pts.length<2)return;c.save();c.lineCap=c.lineJoin='round';poly(c,pts,'rgba(20,14,4,.55)',w*1.75);[['#8a5a12',1.35],['#d59a26',1.08],['#fbd551',.78]].forEach(([col,k])=>poly(c,pts,col,w*k));c.translate(-w*.14,-w*.14);poly(c,pts,'#fff3b8',w*.34);c.restore();}
function grain(c,x,y,r,a=1,rot=0,kind='grain'){const lily=kind==='grainLily';if(a>0){if(im(kind))put(c,kind,lily?150:96,lily?75:47,lily?48:47,x,y,r/(lily?44:41),{a,rot});else{c.save();c.globalAlpha*=a;soft(c,x,y,r,r,'#fcd34d','#7a5b0c',1.2);c.restore();}}}
function glow(c,x,y,r,col,a){const g=c.createRadialGradient(x,y,0,x,y,r),q=rgb(col);g.addColorStop(0,`rgba(${q},${a})`);g.addColorStop(1,`rgba(${q},0)`);c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();}

function ovule(c,x,y,R,{zyg=0,polar=1,eggGlow=0}={}){
  put(c,'ovuleModel',660,330,340,x,y,R/260);
  const ex=x,ey=y-R*.25;if(eggGlow)glow(c,ex,ey,R*.36,'#f472b6',eggGlow);
  const w=Math.max(.8,R*.014);
  if(polar)for(const s of [-1,1])soft(c,x+s*R*.075,y+R*.20,R*.062,R*.062,'#d9b7ee','#7e3fae',w);
  soft(c,ex,ey,R*.135,R*.155,zyg?'#f3c8ea':'#f9bcd6','#b83a7c',w);soft(c,ex,ey+R*.02,R*.055,R*.055,zyg?'#8d3d86':'#c04a8c','#6b1f52',w*.7);
  return{egg:[ex,ey],micro:[x,y-R],center:[x,y+R*.20]};
}
const box=(c,r,fn)=>{c.save();c.beginPath();c.roundRect(...r,12);c.clip();fn();c.restore();};
function sky(c,r,a='#17382f',b='#0b1a15'){const g=c.createRadialGradient(r[0]+r[2]*.45,r[1]+r[3]*.35,10,r[0]+r[2]*.5,r[1]+r[3]*.5,r[2]*.8);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(...r);}
const foot=(c,r,h=62)=>{const g=c.createLinearGradient(0,r[1]+r[3]-h,0,r[1]+r[3]-h*.35);g.addColorStop(0,'rgba(11,26,21,0)');g.addColorStop(1,'rgba(11,26,21,.92)');c.fillStyle=g;c.fillRect(r[0],r[1]+r[3]-h,r[2],h);};

// ── wind: maize. Tassel (male) on top of the left plant; the ear with its silks (female) half-way up the right one ──
const ANTH=[[70,318],[98,300],[120,235],[150,250],[170,205],[196,190],[250,60],[252,130],[300,190],[318,150],[330,96],[372,190],[392,240],[410,160],[430,232],[436,330],[380,310],[110,318]];   // tassel px
const SILK=[[44,372],[78,330],[104,296],[130,268],[156,252],[180,262],[92,372],[134,318],[60,300],[212,300],[170,330],[112,346]];      // ear px
function wind(c,r,t){box(c,r,()=>{sky(c,r);
  const k=.318,ke=.354,L=[r[0]+74,r[1]+278],E=[r[0]+240,r[1]+272],gust=.5+.5*Math.sin(t*.9),sw=.020+.022*Math.sin(t*1.7)+.012*gust,se=.010*Math.sin(t*1.5+1);
  c.save();c.lineCap='round';for(let i=0;i<7;i++){const q=mod(t*(.16+.02*(i%3))+i*.37),y0=r[1]+26+((i*37)%150),x=r[0]-70+q*420,a=Math.sin(q*Math.PI);
    c.beginPath();for(let j=0;j<=20;j++){const u=j/20;c.lineTo(x+u*76,y0+Math.sin(u*4+t*1.2+i)*4);}const g=c.createLinearGradient(x,0,x+76,0);g.addColorStop(0,'rgba(140,230,255,0)');g.addColorStop(.7,`rgba(160,236,255,${.42*a})`);g.addColorStop(1,'rgba(200,246,255,0)');c.strokeStyle=g;c.lineWidth=2.4;c.stroke();}c.restore();
  put(c,'cornEar',500,332,820,E[0],E[1]+16,ke,{skew:-se});put(c,'cornTassel',500,250,820,L[0],L[1]+4,k,{skew:-sw});
  const at=(p,o,s,ax,q=k)=>{const y=(p[1]-820)*q;return[o[0]+(p[0]-ax)*q-s*y,o[1]+y];};
  const N=54;for(let i=0;i<N;i++){                     // light, plentiful pollen; only some of it meets a silk
    const h=n=>mod(Math.sin(i*12.9898+n*78.233)*43758.5453),per=5.6,q=mod(t/per+i/N),src=at(ANTH[i%ANTH.length],[L[0],L[1]+4],sw,250),hit=i%4===0,dst=hit?at(SILK[(i/4|0)%SILK.length],[E[0],E[1]+16],se,332,ke):[r[0]+r[2]+30,src[1]+20+h(1)*130];
    const fly=hit?.55:.95,u=clamp(q/fly),x=mix(src[0],dst[0],Math.pow(u,1.12)),y=mix(src[1],dst[1],u*u*(hit?1:.8)+u*(hit?0:.2))+Math.sin(u*Math.PI)*(-16+h(2)*22)+Math.sin(t*2.2+i)*5*Math.sin(u*Math.PI);
    const a=clamp(q*14)*(hit?1-clamp((q-.92)/.08):1);if(hit&&u>=1){const f=(q-fly)/.10;if(f<1)glow(c,dst[0],dst[1],11,'#fde047',.7*(1-f));}
    grain(c,x,y,hit?3.4:2.4+h(3)*1.2,a,t+i);}
  foot(c,r,58);});}

// ── insect: the bee gathers pollen on flower A and leaves some on the stigma of flower B ──
function insect(c,r,t){box(c,r,()=>{sky(c,r);
  const A=[r[0]+72,r[1]+186],Bf=[r[0]+208,r[1]+186],K=.315,q=mod(t/9)*9,sway=o=>.03*Math.sin(t*1.1+o);
  put(c,'blossom',440,220,224,...A,K,{rot:sway(0)});put(c,'blossom',440,220,224,...Bf,K,{rot:.35+sway(2)});
  const up=74,sit=o=>[o[0]+2,o[1]-38],a=sit(A),b=sit(Bf),st=[r[0]-70,r[1]+40],en=[r[0]+r[2]+80,r[1]+30];let p,tilt=0,fly=1;
  if(q<1.4){const u=sm(q/1.4);p=[mix(st[0],a[0],u),mix(st[1],a[1],u*u)];tilt=.12*(1-u);}else if(q<3.4){p=[a[0]+Math.sin(q*5)*3,a[1]+Math.abs(Math.sin(q*7))*2];fly=.15;}
  else if(q<5.4){const u=sm((q-3.4)/2);p=[mix(a[0],b[0],u),mix(a[1],b[1],u)-Math.sin(u*Math.PI)*up];tilt=mix(-.28,.24,u)*Math.sin(u*Math.PI);}else if(q<7.6){p=[b[0]+Math.sin(q*5)*3,b[1]+Math.abs(Math.sin(q*7))*2];fly=.15;}else{const u=sm((q-7.6)/1.4);p=[mix(b[0],en[0],u),mix(b[1],en[1],u)];tilt=-.18*u;}
  const load=q<1.6?0:q<3.4?sm((q-1.6)/1.8):q<5.8?1:mix(1,.55,sm((q-5.8)/1.4)),stig=[Bf[0]+9,Bf[1]-7];
  const left=q>5.8?1-seg(q,8.6,9):0;if(left>0){glow(c,...stig,17,'#fde047',.45*left);[[-3,-3],[3,-5],[1,1],[6,0],[-5,2]].forEach(([dx,dy],i)=>grain(c,stig[0]+dx,stig[1]+dy,2.9,left*clamp((q-5.8-i*.28)*3),i));}
  if(fly===1||1){c.save();c.globalAlpha*=.22;c.fillStyle='#000a06';c.beginPath();c.ellipse(p[0]+3,Math.max(p[1]+44,a[1]+42),30,6,0,0,TAU);c.fill();c.restore();}
  if(q>1.5&&q<3.4)for(let i=0;i<9;i++){const u=mod(q*.9+i/9),s=i*2.4,x=A[0]+Math.cos(s)*30,y=A[1]+Math.sin(s)*24;grain(c,mix(x,p[0]-4,sm(u)),mix(y,p[1]+16,sm(u)),2.5,Math.sin(u*Math.PI),i);}
  if(q>5.6&&q<7.4)for(let i=0;i<5;i++){const u=clamp((q-5.5-i*.28)/.5);if(u>0&&u<1)grain(c,mix(p[0]-4,stig[0],u),mix(p[1]+18,stig[1],u),2.8,1,i);}
  const bk=.205,bob=fly*Math.sin(t*6)*1.6;c.save();c.translate(p[0],p[1]+bob);c.rotate(tilt);
  const W=[(322-300)*bk,(150-205)*bk],beat=fly>.5?Math.sin(t*46):.15*Math.sin(t*9);
  put(c,'wing',330,300,250,W[0]+2,W[1],bk*1.02,{rot:.16+beat*.34,a:.55});put(c,'bee',560,300,205,0,0,bk);put(c,'beePollen',560,300,205,0,0,bk,{a:load});
  put(c,'wing',330,300,250,W[0],W[1]+2,bk*1.08,{rot:-.14+beat*.40,a:.92});if(fly>.5)put(c,'wing',330,300,250,W[0],W[1]+2,bk*1.08,{rot:-.14-beat*.40,a:.35});c.restore();
  foot(c,r,56);});}

// ── the same flower as people see it and in ultraviolet; w: 0 daylight … 1 ultraviolet ──
function uv(c,r,t,w){box(c,r,()=>{sky(c,r,'#17382f');if(w>0){c.save();c.globalAlpha*=w;sky(c,r,'#2a2a6a','#0c0d26');c.restore();}
  const x=r[0]+r[2]/2,y=r[1]+126,k=.425,o={rot:.05*Math.sin(t*.8)};glow(c,x,y,150,w>.5?'#6c7cff':'#fde047',.16);
  put(c,'marigold',560,280,286,x,y,k,o);put(c,'marigoldUV',560,280,286,x,y,k,{...o,a:w});
  if(w>.6)for(let i=0;i<10;i++){const a=o.rot-Math.PI/2+i*TAU/10+.31*0,u=mod(t*.55+(i%2)*.5),R=mix(98,40,u);c.save();c.globalAlpha*=(w-.6)*2.2*Math.sin(u*Math.PI);c.translate(x+Math.cos(a)*R,y+Math.sin(a)*R*.96);c.rotate(a+Math.PI);c.beginPath();c.moveTo(6,0);c.lineTo(-4,-5);c.lineTo(-1,0);c.lineTo(-4,5);c.closePath();c.fillStyle='#fff3a6';c.fill();c.restore();}
  foot(c,r,52);});}

// ── making a slide ──
const SLIDE=[3.2,6,9,14];
function needle(c,x,y,load,rot=-.72){c.save();c.translate(x,y);c.rotate(rot);c.lineCap='round';[['#2b3840',4],['#93a5b0',2.8],['#f4fbff',1]].forEach(([col,w],i)=>poly(c,[[0,0],[66,-i*.5]],col,w));
  [['#3a1c08',11],['#8a4a1c',9],['#c98142',6],['#f2c08a',2.2]].forEach(([col,w],i)=>poly(c,[[68,-i*.7],[128,-i*.7]],col,w));c.restore();for(let i=0;i<6;i++)if(load>i/6)grain(c,x-2+(i%3)*4.6,y-2+(i>2?4:-2),4.4,1,i,'grainLily');}
function slide(c,r,t){const q=mod(t,SLIDE[3]),k=q<SLIDE[0]?0:q<SLIDE[1]?1:q<SLIDE[2]?2:3;
  box(c,r,()=>{sky(c,r);const s=Math.min(r[2]/268,r[3]/210);c.translate(r[0]+(r[2]-268*s)/2,r[1]+r[3]-210*s);c.scale(s,s);
  // glass slide lying on the table
  c.save();c.shadowColor='rgba(0,8,6,.7)';c.shadowBlur=14;c.shadowOffsetY=9;c.beginPath();c.moveTo(12,184);c.lineTo(256,184);c.lineTo(242,140);c.lineTo(26,140);c.closePath();c.fillStyle='#33606a';c.fill();c.restore();
  let g=c.createLinearGradient(20,140,250,190);g.addColorStop(0,'#c9eff5');g.addColorStop(.35,'#7db7c2');g.addColorStop(.62,'#a7dbe4');g.addColorStop(1,'#5a97a5');c.fillStyle=g;c.globalAlpha=.62;c.beginPath();c.moveTo(12,184);c.lineTo(256,184);c.lineTo(242,140);c.lineTo(26,140);c.closePath();c.fill();c.globalAlpha=1;
  c.fillStyle='rgba(214,246,250,.85)';c.beginPath();c.moveTo(12,184);c.lineTo(256,184);c.lineTo(256,190);c.lineTo(12,190);c.closePath();c.fill();poly(c,[[26,140],[242,140],[256,184],[12,184],[26,140]],'rgba(240,254,255,.9)',1.4);
  c.fillStyle='rgba(248,252,250,.62)';c.beginPath();c.moveTo(12,184);c.lineTo(50,184);c.lineTo(59,140);c.lineTo(26,140);c.closePath();c.fill();c.fillStyle='rgba(255,255,255,.22)';c.beginPath();c.moveTo(196,184);c.lineTo(214,184);c.lineTo(206,140);c.lineTo(192,140);c.closePath();c.fill();
  const D=[146,163],drop=k===0?0:seg(q,SLIDE[0]+1.25,SLIDE[0]+1.8),th=k<3?0:seg(q,SLIDE[2]+1.2,SLIDE[2]+3.6),flat=k<3?0:seg(q,SLIDE[2]+2.4,SLIDE[2]+3.6);
  const rx=mix(8,34,drop)+flat*13,ry=mix(3,11,drop)+flat*4,hh=mix(0,9,drop)*(1-flat);
  const inDrop=n=>{for(let i=0;i<13;i++){const a=i*2.39996,R=Math.sqrt((i+.5)/13),u=clamp(n*1.6-i*.045);if(u>0)grain(c,mix(D[0]+2,D[0]+Math.cos(a)*R*(27+flat*8),sm(u)),mix(D[1]-14,D[1]+Math.sin(a)*R*(8+flat*2)-hh*.25,sm(u))+Math.sin(t*1.3+i)*.7,4.5,1,i*.9,'grainLily');}};
  if(drop>0){c.save();c.globalAlpha=drop;c.beginPath();c.ellipse(D[0]+3,D[1]+4,rx,ry,0,0,TAU);c.fillStyle='rgba(6,40,60,.35)';c.fill();c.beginPath();c.moveTo(D[0]-rx,D[1]);c.bezierCurveTo(D[0]-rx,D[1]-hh*1.9,D[0]+rx,D[1]-hh*1.9,D[0]+rx,D[1]);c.ellipse(D[0],D[1],rx,ry,0,0,Math.PI);c.closePath();g=c.createLinearGradient(D[0]-rx,D[1]-hh-6,D[0]+rx*.6,D[1]+ry);g.addColorStop(0,'rgba(236,252,255,.95)');g.addColorStop(.4,'rgba(120,205,240,.72)');g.addColorStop(1,'rgba(44,132,180,.78)');c.fillStyle=g;c.fill();c.strokeStyle='rgba(224,250,255,.9)';c.lineWidth=1.3;c.stroke();c.restore();}
  if(k>=2)inDrop(k===2?(q-SLIDE[1]-1.1)/1.6:1);
  if(drop>0&&flat<1){c.fillStyle=`rgba(255,255,255,${.75*(1-flat)*drop})`;c.beginPath();c.ellipse(D[0]-rx*.42,D[1]-hh*.75,rx*.24,2.6,-.12,0,TAU);c.fill();}
  // 1 pollen from the anther
  if(k===0){const e=seg(q,0,.7),o=1-seg(q,2.8,3.2);put(c,'lilyAnther',420,120,110,72,64,.42*(.9+.1*e),{a:e*o,rot:-.12});const n=seg(q,.5,1.4)-seg(q,2.3,3),w=q>1.3&&q<2.3?Math.sin(q*13)*5:0;c.save();c.globalAlpha=e;needle(c,mix(172,98,n)+w,mix(66,62,n),seg(q,1.4,2.2));c.restore();}
  // 2 one drop of water
  if(k===1){const u=q-SLIDE[0],a=seg(u,0,.4)*(1-seg(u,2.3,2.8)),CD=window.ChemDropper;if(CD){const tip=112+10*(1-seg(u,0,.6));c.save();const dq=clamp((u-.5)/1.05);CD.draw(c,{x:D[0],y:tip,len:56,hw:5.5,scale:1.25,fill:mix(.7,.5,dq),col:'rgba(130,210,250,.8)',squeeze:u>.4&&u<1.7?CD.squeezeAt(dq):0,alpha:a});if(u>.5&&u<1.6)CD.drip(c,{q:dq,x:D[0],tipY:tip,surfY:D[1]-2,col:'rgba(130,210,250,.95)',r:5.4});c.restore();}}
  // 3 pollen into the drop
  if(k===2){const u=q-SLIDE[1],n=seg(u,0,.9)-seg(u,2.1,2.9);c.save();c.globalAlpha=1-seg(u,2.6,3);needle(c,mix(200,D[0]+4,n)+(u>1&&u<2?Math.sin(u*12)*4:0),mix(60,D[1]-13,n),1-seg(u,1.05,1.9));c.restore();}
  // 4 coverslip: one edge in the water first, then lowered slowly
  if(k===3){const u=q-SLIDE[2],inn=seg(u,0,.9),ang=mix(.80,0,th),hx=mix(150,100,inn),hy=mix(96,176,inn),W=92,cs=Math.cos(ang),sn=Math.sin(ang),dp=[9,-24],lift=2;
    const p0=[hx,hy-lift],p1=[hx+W*cs,hy-lift-W*sn],p2=[p1[0]+dp[0]*-.3,p1[1]+dp[1]],p3=[p0[0]+dp[0],p0[1]+dp[1]];
    c.save();c.globalAlpha*=inn;c.beginPath();[p0,p1,p2,p3].forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath();g=c.createLinearGradient(...p3,...p1);g.addColorStop(0,'rgba(225,250,255,.50)');g.addColorStop(.5,'rgba(150,214,230,.22)');g.addColorStop(1,'rgba(240,254,255,.52)');c.fillStyle=g;c.fill();c.strokeStyle='rgba(244,255,255,.98)';c.lineWidth=1.5;c.stroke();poly(c,[p0,p1],'#ffffff',2.8);c.restore();
    const off=seg(u,3.7,4.5);put(c,'tweezers',620,12,150,mix(p1[0]-3,p1[0]+26,off),mix(p1[1]-9,p1[1]-46,off),.27,{rot:-.62,a:inn*(1-seg(u,4.2,4.7))});}
  });return k;}
['blossom','marigold','marigoldUV','bee','beePollen','wing','cornTassel','cornEar','tweezers','scalpel','lilyAnther','grain','grainLily','ovuleModel'].forEach(im);
window.FlowerArt={DIR,V,im,put,soft,tube,grain,ovule,wind,insect,uv,slide};
})();
