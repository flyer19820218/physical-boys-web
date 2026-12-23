// Micrograph-style and macro plates. Hand-drawn teaching illustrations, not photographs.
const ST={cortex:{light:'#fbfff4',mid:'#e3f3dc',dark:'#b9d9b4',wall:'#3f9a78'},green:{light:'#eefbea',mid:'#c3e6c0',dark:'#8fc596',wall:'#2f8566'},
  epi:{light:'#b9d5ee',mid:'#4f7fb4',dark:'#27487c',wall:'#1d3462'},fibre:{light:'#c9aede',mid:'#7a5496',dark:'#47306a',wall:'#2b1c4a'},
  phloem:{light:'#dff2ff',mid:'#96c8dc',dark:'#5a92b4',wall:'#27607e'},cambium:{light:'#f4ffe6',mid:'#cfecae',dark:'#96c480',wall:'#4a8a4a'},vessel:{light:'#f3cfa6',mid:'#c07c4c',dark:'#7e4228',wall:'#5c2a18'}};
function ell(x,y,cx,cy,rx,ry){return((x-cx)/rx)**2+((y-cy)/ry)**2;}
function vesselHole(c,x,y,r,rim='#a45a34'){lumen(c,x,y,r,r*.95,{wall:rim,rim:'#eeb98a',deep:'#f2e4d6',floor:'#fffaf2',w:Math.max(2,r*.19)});}
// one vascular bundle seen small (for whole sections)
function miniBundle(c,x,y,r,a){
  c.save();c.translate(x,y);c.rotate(a+Math.PI/2);
  const clus=(cy,rx,ry,style,s)=>mosaic(c,honey([-rx,cy-ry,rx,cy+ry],s,(px,py)=>ell(px,py,0,cy,rx,ry)<1,.2),[-rx,cy-ry,rx,cy+ry],()=>style,1);
  clus(-r*.55,r*.82,r*.55,ST.fibre,r*.19);clus(0,r*.6,r*.2,ST.phloem,r*.15);clus(r*.62,r*.66,r*.42,ST.green,r*.2);
  for(const [dx,dy,k] of [[-.28,.5,.17],[.14,.46,.2],[.4,.72,.13],[-.05,.82,.13],[-.38,.78,.1]])vesselHole(c,dx*r,dy*r,k*r);
  c.restore();
}
function slideBg(w,h){return sheet(w,h);} // transparent: shown on black
function sunflower(){
  R=rng(21);const c=slideBg(1068,1054),cx=526,cy=533,rad0=250;
  const edge=[];for(let i=0;i<72;i++){const a=i/72*TAU,k=1+.035*Math.cos(a*4+.6)+.018*Math.sin(a*9)+(R()-.5)*.018;edge.push([cx+Math.cos(a)*rad0*k,cy+Math.sin(a)*rad0*k]);}
  const o=smooth(edge);shadow(c,o,'rgba(30,70,50,.25)',26,10,'#cfe8cb');
  clip(c,o,()=>{const box=[cx-270,cy-270,cx+270,cy+270];
    const pts=honey(box,13,(x,y)=>Math.hypot(x-cx,y-cy)<275,.2).map(p=>{const d=Math.hypot(p[0]-cx,p[1]-cy);return[p[0],p[1],p[2]*(d<150?1.25:.8)];});
    mosaic(c,pts,box,q=>Math.hypot(q.x-cx,q.y-cy)<150?ST.cortex:ST.green,1.5);
    c.strokeStyle='rgba(45,130,100,.45)';c.lineWidth=20;c.stroke(o);
    for(let i=0;i<15;i++){const a=i/15*TAU+.12,big=i%2===0;const d=big?198:208;miniBundle(c,cx+Math.cos(a)*d,cy+Math.sin(a)*d,big?40:27,a);}
  });
  for(let i=0;i<150;i++){const a=i/150*TAU,k=1+.035*Math.cos(a*4+.6)+.018*Math.sin(a*9)-.022;cell(c,cx+Math.cos(a)*rad0*k,cy+Math.sin(a)*rad0*k,5.6,5,{...ST.epi,w:1.2,rot:a,gloss:.25});}
  for(let i=0;i<190;i++){const a=R()*TAU,k=1+.035*Math.cos(a*4+.6)+.018*Math.sin(a*9);if(i%3)continue;c.strokeStyle='rgba(55,110,100,.7)';c.lineWidth=1.3;c.beginPath();c.moveTo(cx+Math.cos(a)*rad0*k,cy+Math.sin(a)*rad0*k);c.lineTo(cx+Math.cos(a+.012)*(rad0*k+9+R()*8),cy+Math.sin(a+.012)*(rad0*k+9+R()*8));c.stroke();}
  return c.canvas;
}
function corn(){
  R=rng(31);const c=slideBg(787,787),cx=400,cy=408,rx=282,ry=243;
  const o=smooth(blob(cx,cy,rx,ry,.014,24));shadow(c,o,'rgba(30,70,50,.25)',22,9,'#cfe8cb');
  const tiny=(x,y,r,a)=>{c.save();c.translate(x,y);c.rotate(a+Math.PI/2);
    mosaic(c,honey([-r,-r*1.2,r,r*1.2],r*.3,(px,py)=>ell(px,py,0,0,r*.95,r*1.15)<1,.2),[-r,-r*1.2,r,r*1.2],q=>({...ST.green,light:'#9fd0c0',mid:'#3f8a86',dark:'#1d4f62',wall:'#12354a'}),1);
    mosaic(c,honey([-r*.4,-r*.8,r*.4,-r*.2],r*.2,()=>true),[-r*.4,-r*.8,r*.4,-r*.2],()=>ST.phloem,.8);
    for(const [dx,dy,k] of [[-.42,.06,.27],[.42,.06,.27],[0,.48,.17]])vesselHole(c,dx*r,dy*r,k*r);c.restore();};
  const spots=[];for(const [k,n,s,off] of [[.91,30,9,0],[.78,19,11,.1],[.6,12,13,.3],[.4,8,13,.1],[.17,4,13,.7]])for(let i=0;i<n;i++){const a=i/n*TAU+off+(R()-.5)*.14,d=k+(R()-.5)*.05;spots.push([cx+Math.cos(a)*rx*d,cy+Math.sin(a)*ry*d,s,a]);}
  clip(c,o,()=>{const box=[cx-rx-10,cy-ry-10,cx+rx+10,cy+ry+10];
    mosaic(c,honey(box,12.5,(x,y)=>ell(x,y,cx,cy,rx+12,ry+12)<1,.2),box,q=>ell(q.x,q.y,cx,cy,rx,ry)>.8?ST.green:ST.cortex,1.4);
    c.strokeStyle='rgba(38,110,95,.55)';c.lineWidth=16;c.stroke(o);spots.forEach(s=>tiny(...s));});
  for(let i=0;i<190;i++){const a=i/190*TAU;cell(c,cx+Math.cos(a)*(rx-4),cy+Math.sin(a)*(ry-4),4.8,4.3,{...ST.epi,w:1,rot:a,gloss:.2});}
  return c.canvas;
}
function sunflowerBundle(){
  R=rng(41);const c=sheet(595,596),W=595,H=596;
  const top=x=>100+Math.sin(x*.012)*14+(x-300)**2*.00028;
  const inXy=(x,y)=>ell(x,y,295,398,98,52)<1,inPh=(x,y)=>ell(x,y,298,276,84,42)<1,inFib=(x,y)=>ell(x,y,298,214,86,54)<1&&!inPh(x,y),inCam=(x,y)=>Math.abs(y-(327+((x-296)/88)**2*7))<14&&Math.abs(x-296)<104;
  const free=(x,y)=>y>top(x)+30&&!inXy(x,y)&&!inPh(x,y)&&!inFib(x,y)&&!inCam(x,y);
  const box=[-20,0,W+20,H+20];
  const big=honey(box,37,(x,y)=>y>top(x)+4,.3).map(p=>{const d=Math.hypot(p[0]-298,p[1]-310),k=p[1]<190?.55:d<150?.6:p[1]>440?1.2:.95;return[p[0],p[1],p[2]*k*(.85+R()*.3)];});
  clip(c,path(`M-30 ${H+30}V${top(0)}`+Array.from({length:31},(_,i)=>`L${i*20} ${top(i*20)}`).join('')+`L${W+30} ${top(W)}V${H+30}Z`),()=>{
    mosaic(c,big,box,q=>q.y<top(q.x)+48?ST.green:ST.cortex,3.2);
    for(const q of big)if(free(q[0],q[1])&&R()<.28)for(let k=0;k<4;k++)cell(c,q[0]+(R()-.5)*q[2],q[1]+(R()-.5)*q[2],3,2.4,{light:'#a9dd86',mid:'#55a064',dark:'#2c6c4c',wall:'#2c6c4c',w:.8,gloss:0});
    const grp=(test,bx,s,st,w,fillBg)=>{const pts=honey(bx,s,test,.18);mosaic(c,pts,bx,q=>test(q.x,q.y)?st:null,w);return pts;};
    const under=(x,y,rx,ry,col)=>{const p=new Path2D();p.ellipse(x,y,rx,ry,0,0,TAU);fill(c,p,col);};
    under(298,214,86,54,'#5b3d80');grp(inFib,[200,155,396,275],13,ST.fibre,2.4);
    for(const p of honey([205,160,392,270],13,inFib,.18))cell(c,p[0],p[1],3.1,3,{light:'#fbe4d6',mid:'#d9a89c',dark:'#9a6274',wall:'#3b2458',w:1,gloss:0});
    under(298,276,84,42,'#8fc0d8');const ph=grp(inPh,[212,232,384,320],14,ST.phloem,1.6);for(const p of ph)if(R()<.45)cell(c,p[0]+4,p[1]+3,3.6,3.4,{light:'#7ea6d8',mid:'#31549a',dark:'#1e3470',wall:'#1e3470',w:.8,gloss:0});
    for(let row=0;row<3;row++)for(let x=196+row*5;x<398;x+=17){const y=315+row*10+((x-296)/88)**2*7;const p=rounded([[x,y],[x+15.5,y],[x+15.5,y+8.6],[x,y+8.6]],.3);fill(c,p,lin(c,0,y,0,y+9,['#f2ffe2','#b7dc9a']));line(c,p,'#3f7f4c',1.4);if(R()<.4){c.fillStyle='#5a7fb0';c.beginPath();c.ellipse(x+8,y+4.3,3,2,0,0,TAU);c.fill();}}
    under(295,398,96,50,'#c99b78');grp(inXy,[194,344,396,452],13,{light:'#f7e3cf',mid:'#d6a886',dark:'#a8704e',wall:'#77432a'},1.6);
    for(const [x,y,r] of [[232,392,16],[262,377,19],[266,416,15],[298,388,20],[304,428,13],[336,379,18],[334,415,19],[366,395,14],[233,417,10],[362,423,10]])vesselHole(c,x,y,r);
    for(const [bx,by,k] of [[24,318,.62],[558,292,.9]]){c.save();c.translate(bx,by);c.rotate(bx<200?-.5:.45);under(0,-34*k,42*k,56*k,'#5b3d80');mosaic(c,honey([-45*k,-92*k,45*k,26*k],12*k+2,(x,y)=>ell(x,y,0,-34*k,42*k,56*k)<1),[-45*k,-92*k,45*k,26*k],()=>ST.fibre,1.8);
      for(const [x,y,r] of [[-18,54,17],[14,48,21],[4,80,15],[34,74,12],[-22,84,11]])vesselHole(c,x*k,y*k,r*k);c.restore();}
  });
  for(const [dy,s] of [[9,10],[26,9]])for(let x=4;x<W;x+=s*1.75)cell(c,x+R()*3,top(x)+dy,s,s*.95,{...(dy<15?ST.epi:{light:'#d5ead8',mid:'#7fb0a8',dark:'#48808c',wall:'#264f66'}),w:2.4,gloss:.3,j:.06});
  c.strokeStyle='#1d3462';c.lineWidth=3;c.beginPath();for(let x=-5;x<=W+5;x+=12)x<0?c.moveTo(x,top(x)):c.lineTo(x,top(x)-1);c.stroke();
  return c.canvas;
}
function cornBundle(){
  R=rng(51);const c=sheet(566,565),W=566,H=565;
  const top=x=>30+(x-283)**2*.00022;
  const sheath=(x,y)=>ell(x,y,283,282,172,158)<1,inPh=(x,y)=>ell(x,y,283,203,52,46)<1,holes=[[180,276,52],[386,278,52],[268,292,19],[298,280,17],[283,336,25]];
  const clear=(x,y)=>holes.every(([hx,hy,r])=>Math.hypot(x-hx,y-hy)>r+3);
  const box=[-25,0,W+25,H+25];
  const big=honey(box,56,(x,y)=>y>top(x)+40&&ell(x,y,283,282,190,176)>1,.28).map(p=>[p[0],p[1],p[2]*(p[1]<150?.55:.72+R()*.45)]);
  const small=honey(box,19,(x,y)=>y>top(x)+10&&ell(x,y,283,282,190,176)<=1&&clear(x,y),.25).map(p=>[p[0],p[1],p[2]*(.75+R()*.5)]);
  mosaic(c,big.concat(small),box,q=>{if(q.y<top(q.x))return null;if(inPh(q.x,q.y))return{light:'#eefce8',mid:'#c3e8cb',dark:'#8cc3a6',wall:'#2f7c78',w:2};
    if(sheath(q.x,q.y)){const rim=ell(q.x,q.y,283,282,172,158);return rim>.3||q.y>345?{light:'#cfe2f2',mid:'#5b80b4',dark:'#26467c',wall:'#182e60',w:3.6}:{light:'#eef8ea',mid:'#bcdccd',dark:'#86adab',wall:'#2c5a78',w:2.4};}
    return R()<.14?{light:'#eefcf6',mid:'#bfe8dc',dark:'#8cc8bc',wall:'#439a62',w:4}:{light:'#fffdfb',mid:'#f8e9e6',dark:'#e2cbc4',wall:'#4f9a4c',w:4};});
  for(const [x,y,r] of holes){vesselHole(c,x,y,r,'#98512e');if(r>30){c.strokeStyle='rgba(140,75,40,.55)';c.lineWidth=2;for(let i=0;i<22;i++){const a=i/22*TAU;c.beginPath();c.arc(x+Math.cos(a)*(r-5),y+Math.sin(a)*(r-5),2.4,0,TAU);c.stroke();}}}
  for(const p of honey([238,165,330,242],19,inPh,.2))cell(c,p[0]+5,p[1]+4,3.8,3.6,{light:'#7ea6d8',mid:'#31549a',dark:'#1e3470',wall:'#1e3470',w:.8,gloss:0});
  for(const [dy,s] of [[8,11],[28,10]])for(let x=6;x<W;x+=s*1.8)cell(c,x+R()*3,top(x)+dy,s,s,{...ST.epi,w:2.6,gloss:.3,j:.07});
  return c.canvas;
}
const BARK=['#3a2618','#6b4830','#a7784e'];
function bark(c,p,box,n){fill(c,p,lin(c,box[0],0,box[2],0,['#3f2a1b','#85603f','#5a3d28']));clip(c,p,()=>{for(let i=0;i<n;i++){const x=mix(box[0],box[2],R()),y=mix(box[1],box[3],R()),w=4+R()*7,h=14+R()*34;const q=smooth(blob(x,y,w,h,.3,8,(R()-.5)*.3));shadow(c,q,'rgba(20,10,0,.75)',5,3,rad(c,x-w*.4,y-h*.4,1,x,y,h,['#c79a6d','#7d5737','#452d1c']));}grain(c,box[0],box[1],box[2]-box[0],box[3]-box[1],700,['rgba(30,18,8,.4)','rgba(225,190,140,.3)'],1.3);});line(c,p,'#2e1d10',2);}
function trunkCutaway(){
  R=rng(61);const c=sheet(656,519),cx=330,cy=128,rx=298,ry=100,H=272;
  const E=(k,a)=>[cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k];
  const side=(k,a0,a1,top=0,bot=H)=>{const p=new Path2D();p.ellipse(cx,cy+top,rx*k,ry*k,0,a0,a1);p.ellipse(cx,cy+bot,rx*k,ry*k,0,a1,a0,true);p.closePath();return p;};
  const grainSide=(p,k,a0,a1,dark,light,n,bot)=>clip(c,p,()=>{for(let i=0;i<n;i++){const [x,y]=E(k,mix(a0,a1,(i+R())/n));c.strokeStyle=i%3?dark:light;c.lineWidth=.8+R()*2.4;c.beginPath();c.moveTo(x,y-6);c.bezierCurveTo(x+R()*7-3,y+90,x+R()*7-3,y+180,x+R()*5-2,y+bot+8);c.stroke();}});
  shadow(c,side(.9,0,Math.PI),'rgba(60,40,20,.3)',24,14,'#d9b47c');
  const wood=side(.9,0,Math.PI);fill(c,wood,lin(c,cx-rx,0,cx+rx,0,['#a9763f','#d9b179','#f1d6a0','#e6c189','#b78650']));grainSide(wood,.9,0,Math.PI,'rgba(128,82,36,.28)','rgba(255,238,200,.55)',200,H);
  const disc=(k,col)=>{const p=new Path2D();p.ellipse(cx,cy,rx*k,ry*k,0,0,TAU);fill(c,p,col);return p;};
  disc(1,'#5a3d28');disc(.962,'#d98f48');disc(.928,'#8fb865');const top=disc(.9,rad(c,cx-20,cy-10,4,cx,cy,rx,['#c79a62','#efd8a8','#e9cc96']));
  clip(c,top,()=>{let k=.05,i=0;while(k<.87){k+=.028+R()*.03;const w=(2+R()*3.4)*(i%2?1:.8);c.strokeStyle=k<.45?'rgba(140,82,38,.78)':'rgba(160,104,52,.6)';c.lineWidth=w;c.beginPath();for(let j=0;j<=90;j++){const a=j/90*TAU,q=E(k*(1+.014*Math.sin(a*3+i)),a);j?c.lineTo(...q):c.moveTo(...q);}c.stroke();i++;}
    for(let j=0;j<110;j++){const a=R()*TAU;c.strokeStyle='rgba(255,243,215,.38)';c.lineWidth=1;c.beginPath();c.moveTo(...E(.05+R()*.3,a));c.lineTo(...E(.55+R()*.34,a));c.stroke();}
    c.fillStyle='#6e3c1c';c.beginPath();c.ellipse(cx,cy,6,3,0,0,TAU);c.fill();});
  c.lineWidth=2;c.strokeStyle='#2e1d10';c.beginPath();c.ellipse(cx,cy,rx,ry,0,0,TAU);c.stroke();
  const at=x=>Math.acos((x-cx)/rx);
  // nested layers, each peeled back a step further: cambium, then phloem, then bark
  const layer=(k,x0,x1,drop,paint,edge)=>{const a0=at(x1),a1=at(x0),p=side(k,a0,a1,0,H+drop);shadow(c,p,'rgba(45,25,8,.6)',15,4,'#c99b62');paint(p,a0,a1);line(c,p,edge,1.8);const [x,y]=E(k,a0);c.strokeStyle='rgba(255,240,205,.8)';c.lineWidth=4;c.beginPath();c.moveTo(x-1,y+3);c.lineTo(x-1,y+H+drop-3);c.stroke();};
  layer(.925,100,404,3,(p,a0,a1)=>{fill(c,p,lin(c,100,0,404,0,['#7a9a50','#d8ecab','#b4d183']));grainSide(p,.925,a0,a1,'rgba(70,110,45,.35)','rgba(248,255,210,.6)',80,H+3);},'#4f7436');
  layer(.962,70,312,7,(p,a0,a1)=>{fill(c,p,lin(c,70,0,312,0,['#8a481f','#e59a50','#f2b86e','#c77a3c']));grainSide(p,.962,a0,a1,'rgba(110,50,15,.45)','rgba(255,218,160,.55)',90,H+7);},'#6d3814');
  const ba=at(142),bp=side(1,ba,Math.PI,0,H+12);shadow(c,bp,'rgba(30,15,0,.65)',16,6,BARK[1]);bark(c,bp,[32,140,145,490],150);
  const [ex,ey]=E(1,ba);c.strokeStyle='#e0ac72';c.lineWidth=5;c.beginPath();c.moveTo(ex,ey+3);c.lineTo(ex,ey+H+9);c.stroke();
  bark(c,side(1,0,.5,0,H+6),[cx+rx*.86,cy,cx+rx,cy+H],46);
  return c.canvas;
}
function rings(){
  R=rng(71);const c=sheet(963,1204),cx=482,cy=682,px=505,py=662,rr=392;
  const out=[];for(let i=0;i<120;i++){const a=i/120*TAU,k=1+.028*Math.sin(a*3+1)+.016*Math.sin(a*7)+(R()-.5)*.012;out.push([cx+Math.cos(a)*rr*k,cy+Math.sin(a)*rr*k]);}
  const o=smooth(out);shadow(c,o,'rgba(60,35,15,.35)',30,16,'#7b3f28');
  const at=(k,i)=>{const [x,y]=out[i%120];return[mix(px,cx+(x-cx)*.935,k),mix(py,cy+(y-cy)*.935,k)];};
  const loop=k=>smooth(Array.from({length:120},(_,i)=>at(k,i)));
  fill(c,loop(1),rad(c,px,py,10,cx,cy,rr,['#d9925a','#dc9c66','#f2d3a4','#f6dcae']));
  const ks=[];let k=.025;while(k<.975){k+=.022+R()*.028*(1-k*.5);ks.push(Math.min(.985,k));}
  ks.forEach((k,i)=>{const p=loop(k);line(c,p,'rgba(255,232,190,.55)',9);c.save();line(c,p,k<.5?'rgba(160,72,34,.85)':'rgba(172,96,48,.72)',2.2+R()*3.4);c.restore();});
  clip(c,o,()=>{for(let i=0;i<420;i++){const a=R()*TAU,d0=R()*330,d1=d0+15+R()*80;c.strokeStyle='rgba(255,245,218,.34)';c.lineWidth=1;c.beginPath();c.moveTo(px+Math.cos(a)*d0,py+Math.sin(a)*d0);c.lineTo(px+Math.cos(a)*d1,py+Math.sin(a)*d1);c.stroke();}
    grain(c,cx-rr,cy-rr,rr*2,rr*2,9000,['rgba(130,66,30,.22)','rgba(255,240,205,.22)'],1.6);
    c.strokeStyle='rgba(95,48,20,.65)';c.lineWidth=2.5;for(const [a,d] of [[.5,300],[.62,326],[2.4,250]]){c.beginPath();c.moveTo(cx+Math.cos(a)*d,cy+Math.sin(a)*d);c.lineTo(cx+Math.cos(a)*(d+44),cy+Math.sin(a)*(d+44));c.stroke();}});
  const ring=new Path2D();ring.addPath(o);ring.addPath(smooth(out.map(([x,y])=>[cx+(x-cx)*.945,cy+(y-cy)*.945])));
  c.save();c.clip(ring,'evenodd');fill(c,o,'#6d3a26');for(let i=0;i<520;i++){const a=R()*TAU,d=rr*(.95+R()*.09),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d;cell(c,x,y,5+R()*9,4+R()*6,{light:'#b4774e',mid:'#77422a',dark:'#44241a',wall:'#3a1f14',w:1,rot:a+1.57,gloss:0});}c.restore();
  line(c,o,'#3a2014',3);c.fillStyle='#8a3c1a';c.beginPath();c.ellipse(px,py,7,8,0,0,TAU);c.fill();
  return c.canvas;
}
function woodCells(){
  R=rng(81);const c=sheet(904,605,'#d9e2ea'),H=605;
  const edge=y=>590+Math.sin(y*.045)*5+Math.sin(y*.013)*9-y*.02;
  const bands=[[30,66],[168,220],[316,334],[430,446]];const bx=(x,y)=>x+y*(-.09);
  const late=(x,y)=>{const u=x+y*.11;return bands.some(([a,b])=>u>a&&u<b+0);};
  // wood: cells in radial files, small and thick-walled in late wood
  for(let y=-4;y<H+8;y+=10.6){let x=-6+R()*4;while(x<edge(y)-4){const u=x+y*.11;const lateW=bands.some(([a,b])=>u>a&&u<b),after=bands.some(([a,b])=>u>=b&&u<b+40);const w=lateW?6.4:after?14:11,h=10.2;const yy=y+Math.sin(x*.03+y*.002)*2.5;
      const p=rounded([[x,yy],[x+w,yy],[x+w,yy+h],[x,yy+h]],.36);fill(c,p,lateW?'#e8a196':'#f4eef6');line(c,p,lateW?'#b4473f':'#8f7fb0',lateW?2.6:1.4);x+=w+.3;}}
  for(let y=22;y<H;y+=36+R()*26){c.strokeStyle='rgba(75,75,135,.75)';c.lineWidth=3;c.beginPath();c.moveTo(0,y);let x=0;while(x<edge(y)){x+=26;c.lineTo(x,y+Math.sin(x*.05+y)*2);}c.stroke();
    for(let i=0;i<14;i++){const xx=R()*edge(y);c.fillStyle='#4a5a92';c.beginPath();c.ellipse(xx,y+Math.sin(xx*.05+y)*2,7+R()*9,2.6,0,0,TAU);c.fill();}}
  for(const [x,y,r] of [[90,160,13],[282,56,11],[292,150,9],[118,452,8],[506,300,10],[548,462,12],[262,520,8]])lumen(c,x,y,r,r*1.15,{wall:'#7d6aa4',rim:'#cbbbe0',deep:'#eef4f8',floor:'#ffffff',w:3.6});
  // cambium, phloem and bark to the right
  const right=new Path2D();right.moveTo(edge(0),-5);for(let y=0;y<=H;y+=10)right.lineTo(edge(y),y);right.lineTo(910,H+5);right.lineTo(910,-5);right.closePath();
  clip(c,right,()=>{c.fillStyle='#b9d3d6';c.fillRect(540,0,370,H);const pts=honey([560,-10,920,H+10],13,(x,y)=>x>edge(y)-8,.3).map(p=>[p[0],p[1],p[2]*(.75+R()*.6)]);
    mosaic(c,pts,[560,-10,920,H+10],q=>{const d=q.x-edge(q.y);if(d>290)return{light:'#eef4f8',mid:'#d5e2ec',dark:'#b3c4d6',wall:'#8796ae',w:1.4};const t=R();
      return t<.2?{light:'#e7bcae',mid:'#a95f56',dark:'#6f3436',wall:'#4e2a34',w:1.6}:t<.42?{light:'#bfd6e6',mid:'#5d87a4',dark:'#2f5478',wall:'#203c5e',w:1.8}:{light:'#eefaf4',mid:'#a9d6c8',dark:'#6fae9e',wall:'#2e6e70',w:1.8};});
    for(let y=-5;y<H;y+=8.6)for(let k=0;k<4;k++){const x=edge(y)+k*7.4;const p=rounded([[x,y],[x+6.6,y],[x+6.6,y+8],[x,y+8]],.3);fill(c,p,'#dff2e2');line(c,p,'#3f8a74',1.2);}
    for(let i=0;i<9;i++){const y=R()*H;lumen(c,edge(y)+80+R()*190,y,7+R()*7,8+R()*7,{wall:'#557f96',rim:'#bcd8e4',deep:'#f4fafc',floor:'#ffffff',w:2.6});}});
  c.fillStyle='rgba(225,235,245,.12)';c.fillRect(0,0,904,605);
  return c.canvas;
}
function leafCluster(c,x,y,r,n,cols){for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R())*r,lx=x+Math.cos(a)*d*1.3,ly=y+Math.sin(a)*d*.75,s=6+R()*8,rot=R()*TAU,up=(y-ly)/r;const col=cols[Math.max(0,Math.min(cols.length-1,Math.floor((up*.6+.5+(R()-.5)*.6)*cols.length)))];
  c.save();c.translate(lx,ly);c.rotate(rot);c.fillStyle=col;c.beginPath();c.moveTo(-s,0);c.quadraticCurveTo(-s*.2,-s*.75,s,0);c.quadraticCurveTo(-s*.2,s*.75,-s,0);c.fill();c.strokeStyle='rgba(235,255,200,.35)';c.lineWidth=1;c.beginPath();c.moveTo(-s*.8,0);c.lineTo(s*.7,0);c.stroke();c.restore();}}
function hollowMaple(){
  R=rng(91);const c=sheet(1582,1008),W=1582;
  const soilP=new Path2D();soilP.ellipse(700,935,720,105,-.02,0,TAU);fill(c,soilP,rad(c,800,920,30,780,930,700,['rgba(226,205,160,1)','rgba(205,183,138,.9)','rgba(150,160,90,0)']));
  for(let i=0;i<2600;i++){const x=R()*W,y=780+R()*230;if(((x-780)/640)**2+((y-925)/95)**2>1||R()<.7)continue;c.strokeStyle=i%2?'#86b050':'#4f7a32';c.lineWidth=2;c.beginPath();c.moveTo(x,y);c.lineTo(x+(R()-.5)*9,y-8-R()*18);c.stroke();}
  c.fillStyle='rgba(70,60,35,.28)';c.beginPath();c.ellipse(830,905,430,52,0,0,TAU);c.fill();
  const back=['#2f5a2a','#3f7434','#57903f','#73a94a'],front=['#3c7032','#579040','#79af4c','#9fcb61','#c6e183'];
  for(const [x,y,r] of [[110,90,150],[330,60,150],[560,110,140],[790,50,150],[1010,100,150],[1250,60,160],[1470,140,150],[200,250,130],[440,240,120],[690,230,110],[940,250,120],[1180,240,130],[1420,310,140],[70,330,100],[1340,450,95]])leafCluster(c,x,y,r,Math.round(r*3.4),back);
  const B=(pts,a,b)=>tube(c,pts,a,b,'#4c4638','#9d9682','#e2ddc4');
  const limbs=[[[862,640],[800,500],[650,420],[500,380],[330,250],[210,160]],[[500,380],[330,370],[180,300],[50,320]],[[866,640],[835,470],[780,300],[680,200],[650,60]],[[876,640],[870,430],[900,260],[860,120],[890,10]],[[884,640],[910,495],[1020,380],[1120,250],[1140,90]],[[1020,380],[1200,340],[1360,240],[1520,230]],[[884,660],[940,560],[1080,520],[1230,440],[1420,470],[1560,420]],[[1230,440],[1330,330],[1430,330]],[[650,420],[640,320],[520,230],[490,120]],[[1120,250],[1270,170],[1290,60]]];
  const wd=[96,30,78,72,86,32,60,18,26,22];limbs.forEach((m,i)=>B(m,wd[i],7));
  for(const m of limbs)for(let i=1;i<m.length;i++){const [x,y]=m[i],sg=i%2?1:-1;B([[x,y],[x+sg*40+R()*30,y-30-R()*30],[x+sg*80+R()*40,y-40-R()*50]],11,3);}
  // trunk with buttress roots
  const t=new Path2D();t.moveTo(752,500);t.bezierCurveTo(790,600,770,760,752,840);t.quadraticCurveTo(735,890,680,912);t.quadraticCurveTo(760,902,790,920);t.quadraticCurveTo(830,896,872,928);t.quadraticCurveTo(900,900,960,915);t.quadraticCurveTo(1010,900,1040,914);t.quadraticCurveTo(965,870,956,820);t.bezierCurveTo(940,720,935,610,985,520);t.quadraticCurveTo(1000,470,960,430);t.quadraticCurveTo(900,400,850,380);t.quadraticCurveTo(800,420,752,500);t.closePath();
  {const main=c;{const c=sheet(1582,1008);
  shadow(c,t,'rgba(40,30,15,.45)',22,8,'#8f876f');fill(c,t,lin(c,740,0,1000,0,['#57503f','#a49c84','#d8d1b6','#9c937a','#5c5443']));
  clip(c,t,()=>{for(let i=0;i<120;i++){const x=730+R()*290,y=390+R()*520,q=smooth(blob(x,y,5+R()*16,9+R()*30,.3,8,(x-860)*.001));fill(c,q,['rgba(235,230,200,.5)','rgba(120,125,90,.42)','rgba(95,80,55,.38)','rgba(190,195,150,.45)'][i%4]);}
    for(let i=0;i<70;i++){const x=740+R()*260,y=420+R()*480;c.strokeStyle='rgba(58,46,30,.55)';c.lineWidth=1+R()*2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+R()*14-7,y+30,x+R()*10-5,y+40+R()*55);c.stroke();}});
  line(c,t,'#453d2e',2.5);
  c.globalCompositeOperation='destination-out';fill(c,path('M0 0H1582V640H0Z'),lin(c,0,430,0,640,['rgba(0,0,0,1)','rgba(0,0,0,0)']));main.drawImage(c.canvas,0,0);}}
  // the hollow
  const h=smooth([[858,585],[898,620],[922,690],[924,790],[932,872],[896,896],[852,882],[836,830],[846,760],[826,680],[834,625]]);
  line(c,h,'#d5b682',26);line(c,h,'#8a6238',13);fill(c,h,rad(c,890,760,8,875,740,170,['#120a05','#2b1a0e','#5d3f24']));
  clip(c,h,()=>{for(let i=0;i<34;i++){const x=825+R()*115,y=590+R()*290;c.strokeStyle=i%2?'rgba(150,105,60,.45)':'rgba(0,0,0,.6)';c.lineWidth=2+R()*4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+R()*16-8,y+35,x+R()*10-5,y+60+R()*40);c.stroke();}});
  // foreground canopy, leaving the trunk and hollow clear
  for(const [x,y,r,n] of [[60,60,120,260],[230,130,110,230],[460,60,105,210],[620,190,80,130],[760,110,100,180],[960,40,110,200],[1080,200,85,140],[1230,130,110,230],[1400,80,120,260],[1520,260,110,240],[130,240,80,150],[350,190,80,130],[320,420,60,80],[1270,330,90,150],[1470,520,90,190],[1520,640,100,230],[50,520,95,200],[90,680,110,260],[1500,780,90,200]])leafCluster(c,x,y,r,n,front);
  return c.canvas;
}

// transparent plates: seal the hairline gaps inside the tissue, and soften the cut edges of the tree
{const under=(fn,col,pts)=>function(){const e=fn(),c=e.getContext('2d');c.save();c.globalCompositeOperation='destination-over';c.fillStyle=col;const p=new Path2D();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();c.fill(p);c.restore();return e;};
 const top=x=>100+Math.sin(x*.012)*14+(x-300)**2*.00028;
 const a=sunflowerBundle;sunflowerBundle=under(a,'#5fa878',[...Array.from({length:61},(_,i)=>[i*10,top(i*10)+14]),[600,596],[0,596]]);
 const b=cornBundle;cornBundle=under(b,'#69a562',[[0,62],[140,50],[283,45],[420,50],[566,64],[566,565],[0,565]]);
 const h=hollowMaple;hollowMaple=function(){const e=h(),c=e.getContext('2d');c.save();c.globalCompositeOperation='destination-out';
  c.globalCompositeOperation='destination-in';c.translate(791,520);c.scale(791,520);
  const g=c.createRadialGradient(0,0,0,0,0,1.12);g.addColorStop(0,'#000');g.addColorStop(.78,'#000');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore();return e;};}
