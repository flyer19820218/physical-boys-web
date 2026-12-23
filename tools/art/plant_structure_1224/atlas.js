// Root-stem-leaf cutaway, same 2045x2514 layout and tissue positions the lesson overlays use.
const G={o:'#1f5a2c',d:'#2f7a3c',m:'#57a753',l:'#a6da7d',vein:'#d6efac'};
const XY={wall:'#1667b0',rim:'#8fd4ff',deep:'#0a3460',floor:'#1b5c98'};
const PH={wall:'#e07a18',rim:'#ffd08a',deep:'#8a3a08',floor:'#bd5f12'};
function leaf(c,base,tip,half,bend,flip=1){
  const dx=tip[0]-base[0],dy=tip[1]-base[1],L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,nx=-uy,ny=ux;
  const P=(t,s)=>{const b=Math.sin(t*Math.PI)*bend;return[base[0]+dx*t+nx*(s+b),base[1]+dy*t+ny*(s+b)];};
  const prof=t=>half*Math.pow(Math.max(0,Math.sin(Math.PI*Math.min(1,t*.975+.025))),.85)*(1-.28*t);
  const edge=sg=>{const a=[];for(let i=0;i<=44;i++){const t=i/44,tooth=1+(i%3===1?.09:i%3===2?-.05:0)*(t>.1&&t<.94?1:0);a.push(P(t,sg*prof(t)*tooth));}return a;};
  const up=edge(1),dn=edge(-1),p=new Path2D();p.moveTo(...base);up.forEach(q=>p.lineTo(...q));p.lineTo(...tip);dn.reverse().forEach(q=>p.lineTo(...q));p.closePath();
  shadow(c,p,'rgba(20,60,30,.22)',22,12,G.d);
  const a=P(.5,half),b=P(.5,-half);
  clip(c,p,()=>{fill(c,p,lin(c,a[0],a[1],b[0],b[1],flip>0?['#3f8f45','#86c568','#4e9e4b','#2f7a3c']:['#2f7a3c','#4e9e4b','#8fcb6c','#4a9548']));
    for(let i=1;i<=6;i++){const t=i/7.2;for(const sg of [1,-1]){const s=spline([P(t,0),P(t+.09,sg*prof(t+.09)*.52),P(t+.17,sg*prof(t+.17)*.97)],14);
      fill(c,ribbon(s,13,2,sg*1.6,1.5),'rgba(24,82,38,.2)');fill(c,ribbon(s,8,1.5),G.vein);}}
    const m=spline([P(0,0),P(.35,0),P(.7,0),P(.99,0)]);fill(c,ribbon(m,20,4,1.1,1.6),'rgba(24,82,38,.22)');fill(c,ribbon(m,17,3),'#e4f5bd');
    grain(c,Math.min(base[0],tip[0])-half,Math.min(base[1],tip[1])-half,Math.abs(dx)+half*2,Math.abs(dy)+half*2,900,['rgba(225,250,190,.16)','rgba(20,80,35,.13)'],2.4);});
  line(c,p,G.o,3);
}
function stalk(c,pts,w=30){tube(c,pts,w*1.25,w*.8,'#3d7a35','#83b958','#e2f5b4',false);}
function stemBody(c,x0,x1,y0,y1,top=false){
  const w=x1-x0,p=new Path2D();p.moveTo(x0,y0);p.lineTo(x1,y0);p.bezierCurveTo(x1-3,mix(y0,y1,.35),x1+2,mix(y0,y1,.7),x1+8,y1);p.quadraticCurveTo((x0+x1)/2,y1+(top?0:24),x0-8,y1);p.bezierCurveTo(x0-2,mix(y0,y1,.7),x0+3,mix(y0,y1,.35),x0,y0);
  fill(c,p,lin(c,x0,0,x1,0,['#3f8040','#8fc466','#e0f3b0','#9bcd70','#57974a','#2f6b37']));
  clip(c,p,()=>{for(let i=0;i<13;i++){const x=x0+8+R()*(w-16);c.strokeStyle=i%2?'rgba(230,250,190,.45)':'rgba(40,100,45,.28)';c.lineWidth=1.5+R()*2.5;c.beginPath();c.moveTo(x,y0+R()*200);c.bezierCurveTo(x+4,mix(y0,y1,.4),x-4,mix(y0,y1,.6),x+R()*6,y1-R()*150);c.stroke();}
    for(let i=0;i<(y1-y0)*.16;i++){const x=x0+R()*w,y=y0+R()*(y1-y0),sg=x<(x0+x1)/2?-1:1;c.strokeStyle='rgba(232,248,200,.55)';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+sg*3,y-4);c.stroke();}});
  line(c,p,'#2b5c30',2.5);
}
function ringTop(c,cx,cy,rx,ry){
  const disk=new Path2D();disk.ellipse(cx,cy,rx,ry,0,0,TAU);fill(c,disk,rad(c,cx-rx*.3,cy-ry*.4,2,cx,cy,rx,['#fffdea','#efe9bd','#b9d38a']));line(c,disk,'#3d7a35',4);
  for(let i=0;i<10;i++){const a=i/10*TAU;for(const [k,col] of [[.78,'#e8821c'],[.54,'#1d72bd']]){c.fillStyle=col;c.beginPath();c.ellipse(cx+Math.cos(a)*rx*k,cy+Math.sin(a)*ry*k,rx*.14,ry*.14,a,0,TAU);c.fill();c.strokeStyle='rgba(255,245,220,.7)';c.lineWidth=1.2;c.stroke();}}
  c.strokeStyle='#b7a94f';c.lineWidth=2;c.beginPath();c.ellipse(cx,cy,rx*.66,ry*.66,0,0,TAU);c.stroke();
}
function vessels(c,s,w,kind){const P=kind==='x'?XY:PH;tube(c,s,w,w,P.deep,P.wall,P.rim,false);}
function bundleEnd(c,cx,cy,rx,ry,cellR){
  const o=new Path2D();o.ellipse(cx,cy,rx+7,ry+7,0,0,TAU);shadow(c,o,'rgba(0,30,10,.45)',14,6,'#dff0ac');line(c,o,'#3f7f3a',3);
  c.save();const i=new Path2D();i.ellipse(cx,cy,rx,ry,0,0,TAU);c.clip(i);c.fillStyle='#16324a';c.fillRect(cx-rx,cy-ry,rx*2,ry);c.fillStyle='#7a3608';c.fillRect(cx-rx,cy,rx*2,ry);
  for(const [x,y,r] of pack((x,y)=>((x-cx)/(rx+4))**2+((y-cy)/(ry+4))**2<1,[cx-rx,cy-ry,cx+rx,cy+ry],cellR*.6,cellR,0,2600))lumen(c,x,y,r*1.08,r*1.08,{...(y<cy?XY:PH),w:r*.34});
  c.restore();line(c,i,'#f4f0b8',3);
}
function grass(c){
  for(const [col,n,hh,base] of [['#c4e297',900,85,0],['#98cc6a',800,62,8],['#6fae48',700,40,16]])for(let i=0;i<n;i++){const x=R()*2045,y=2404-x*.075+base+R()*10+Math.sin(x*.011)*9,h=hh*(.35+R()*.75);c.strokeStyle=col;c.lineWidth=1.6+R()*2;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+(R()-.5)*14,y-h*.6,x+(R()-.5)*34,y-h);c.stroke();}
}
function soil(c){
  const p=new Path2D();p.moveTo(0,2416);for(let x=0;x<=2045;x+=45)p.lineTo(x,2410-x*.075+Math.sin(x*.011)*9+R()*6);p.lineTo(2045,2514);p.lineTo(0,2514);p.closePath();
  fill(c,p,lin(c,0,2260,0,2514,['#8a6a50','#66493a','#43302a']));
  clip(c,p,()=>{grain(c,0,2260,2045,254,5200,['rgba(40,25,18,.4)','rgba(190,150,110,.3)','rgba(20,12,10,.3)'],3.2);for(let i=0;i<90;i++)cell(c,R()*2045,2440-R()*0+R()*70-0,5+R()*11,4+R()*7,{light:'#c2ab91',mid:'#8d735e',dark:'#544034',wall:'#41302a',w:1.2,gloss:.2});});
}
const RT=['#8f6c43','#d5b383','#fff0cf'];
function rootT(c,pts,w0,w1){tube(c,pts,w0,w1,...RT);}
function roots(c){
  const main=[[[1485,2330],[1530,2400],[1640,2430],[1780,2420],[1900,2470],[2040,2500]],[[1500,2340],[1600,2375],[1720,2385],[1850,2440],[1990,2450]],[[1470,2350],[1440,2420],[1380,2470],[1290,2540]],[[1500,2350],[1520,2440],[1600,2530]],[[1480,2360],[1482,2450],[1455,2530]],
    [[1320,2355],[1190,2385],[1060,2375],[930,2420],[790,2405],[640,2450],[520,2500],[430,2520]]];
  const widths=[48,40,52,46,66,66];
  main.forEach((m,i)=>{for(let k=1;k<m.length-1;k++)for(const sg of [1,-1]){if(R()<.25)continue;const [x,y]=m[k],ex=x+sg*(30+R()*70),ey=y+25+R()*85;rootT(c,[[x,y],[mix(x,ex,.5)+R()*20,mix(y,ey,.45)],[ex,ey]],widths[i]*(1-k/m.length)*.45+7,3);
      rootT(c,[[mix(x,ex,.6),mix(y,ey,.6)],[mix(x,ex,.6)-sg*25,mix(y,ey,.6)+30],[mix(x,ex,.6)-sg*48,mix(y,ey,.6)+34]],6,2);}
    rootT(c,m,widths[i],5);});
  // severed lateral root with its core pulled out so the bundles show
  rootT(c,[[1455,2318],[1420,2326],[1388,2338]],72,70);
  for(const [dy,col,l] of [[-13,'#e07a18','#ffd08a'],[10,'#1667b0','#8fd4ff']])tube(c,[[1388,2338+dy],[1356,2349+dy]],19,19,tint(col,'#000000',.3),col,l,false);
  const e=new Path2D();e.ellipse(1352,2352,27,39,.25,0,TAU);fill(c,e,'#f3e2bc');line(c,e,'#8f6c43',4);
  c.fillStyle='#e8821c';for(const [x,y] of [[1340,2334],[1366,2342],[1337,2370],[1362,2373]]){c.beginPath();c.ellipse(x,y,8,9,0,0,TAU);c.fill();}
  const st=new Path2D();st.moveTo(1352,2322);st.quadraticCurveTo(1354,2348,1376,2351);st.quadraticCurveTo(1354,2356,1352,2383);st.quadraticCurveTo(1348,2356,1328,2353);st.quadraticCurveTo(1350,2347,1352,2322);fill(c,st,'#1d72bd');line(c,st,'#8fd4ff',2);
}
function leafBlade(c){
  const up=spline([[405,465],[560,452],[720,448],[880,468],[1010,520],[1110,590],[1180,648]],12),rt=spline([[1180,648],[1206,720],[1195,830],[1150,915],[1080,985],[990,1062],[975,1040],[940,1075],[908,1106]],10);
  const prof=[[905,1106],[862,1092],[830,1066],[790,1045],[752,1008],[700,1006],[660,975],[622,935],[566,912],[520,880],[480,842],[442,800],[398,770],[372,725],[336,680],[302,622],[276,580],[270,535]];
  const p=new Path2D();p.moveTo(272,522);p.bezierCurveTo(310,495,370,495,420,488);p.lineTo(405,465);up.forEach(q=>p.lineTo(...q));rt.forEach(q=>p.lineTo(...q));prof.forEach(q=>p.lineTo(...q));p.closePath();
  shadow(c,p,'rgba(20,60,30,.28)',30,18,G.m);
  clip(c,p,()=>{fill(c,p,lin(c,500,440,900,1080,['#86c06c','#5ea65c','#77b764','#438c4a','#33763f']));
    for(const [x,y,a,rx,ry,col] of [[720,520,.18,300,48,'rgba(220,245,180,.35)'],[800,610,.1,330,36,'rgba(25,80,45,.3)'],[1000,860,-.9,250,55,'rgba(205,238,160,.3)'],[1060,950,-.8,220,42,'rgba(25,80,45,.3)'],[760,820,-.45,220,40,'rgba(210,242,170,.26)']]){c.save();c.translate(x,y);c.rotate(a);c.scale(rx,ry);c.fillStyle=rad(c,0,0,0,0,0,1,[col,col.replace(/[\d.]+\)$/,'0)')]);c.beginPath();c.arc(0,0,1,0,TAU);c.fill();c.restore();}
    const veins=[[[1180,672],[1040,628],[860,580],[640,545],[360,565]],[[1180,676],[1000,700],[860,695],[700,710],[520,640],[420,600]],[[1180,680],[1000,690],[890,720],[810,765],[660,790],[560,780]],[[1180,680],[1080,780],[1000,880],[900,975],[830,1040]],[[1010,695],[920,790],[830,840],[720,915]],[[960,600],[920,520],[840,470]],[[1090,720],[1100,850],[1040,960]]];
    veins.forEach((v,i)=>{const s=spline(v),w=i<5?38:18;fill(c,ribbon(s,w*1.7,6),'rgba(215,244,170,.42)');fill(c,ribbon(s,w,4,-.42,.55),'rgba(42,124,184,.85)');fill(c,ribbon(s,w,4,.45,.42),'rgba(214,130,74,.8)');
      for(let k=20;k<s.length-6;k+=17){const [x,y]=s[k];for(const sg of [1,-1]){c.strokeStyle='rgba(214,240,170,.42)';c.lineWidth=2.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-38,y+sg*16,x-66-R()*30,y+sg*(46+R()*22));c.stroke();}}});
    grain(c,260,440,960,680,5200,['rgba(225,250,190,.15)','rgba(18,74,34,.13)'],2.6);});
  line(c,p,G.o,3.5);
  crossSection(c);
}
// The cut face: upper epidermis, palisade, spongy mesophyll with air spaces, lower epidermis.
function crossSection(c){
  const top=spline([[272,523],[300,532],[345,548],[380,585],[425,620],[465,640],[500,690],[550,706],[600,716],[645,748],[680,815],[705,852],[745,866],[785,890],[830,935],[860,980],[885,1030],[908,1105]],16);
  const bot=spline([[270,545],[276,580],[302,622],[336,680],[372,725],[398,770],[442,800],[480,842],[520,880],[566,912],[622,935],[660,975],[700,1006],[752,1008],[790,1045],[830,1066],[862,1092],[903,1108]],16);
  const at=(s,u)=>{const f=u*(s.length-1),i=Math.min(s.length-2,f|0),k=f-i;return[mix(s[i][0],s[i+1][0],k),mix(s[i][1],s[i+1][1],k)];};
  const Q=(u,v)=>{const a=at(top,u),b=at(bot,u);return[mix(a[0],b[0],v),mix(a[1],b[1],v)];};
  const th=u=>{const a=at(top,u),b=at(bot,u);return Math.hypot(a[0]-b[0],a[1]-b[1]);};
  const face=new Path2D();face.moveTo(...top[0]);top.forEach(q=>face.lineTo(...q));bot.slice().reverse().forEach(q=>face.lineTo(...q));face.closePath();
  shadow(c,face,'rgba(0,40,10,.4)',12,7,'#d5eaa0');
  clip(c,face,()=>{fill(c,face,lin(c,300,520,860,1090,['#d9eda8','#bfdc8a']));
    for(let i=0;i<62;i++){const u=(i+.5)/62,a=Q(u,.14),b=Q(u,.53),L=Math.hypot(b[0]-a[0],b[1]-a[1]),m=[(a[0]+b[0])/2,(a[1]+b[1])/2],rot=Math.atan2(b[1]-a[1],b[0]-a[0]);if(L<8)continue;
      cell(c,m[0],m[1],L/2,8.2,{light:'#c6ea85',mid:'#5aaa41',dark:'#246a2a',wall:'#e9f6bc',w:2.2,rot,j:.04,n:10,gloss:0});
      for(let k=0;k<4;k++){c.fillStyle='#1d5f24';c.beginPath();c.ellipse(m[0]+(b[0]-a[0])*(k/4-.36),m[1]+(b[1]-a[1])*(k/4-.36)+(k%2?3:-3),4.2,3,rot,0,TAU);c.fill();}}
    const sponge=pack((x,y)=>c.isPointInPath(face,x,y),[260,510,915,1110],6,15,1.5,26000);
    for(const [x,y,r] of sponge){let best=1e9,u=0;for(let k=0;k<=60;k++){const q=Q(k/60,.72),d=Math.hypot(q[0]-x,q[1]-y);if(d<best){best=d;u=k/60;}}if(best>th(u)*.21)continue;
      cell(c,x,y,r,r*.82,{light:'#b7e27a',mid:'#4f9c3c',dark:'#22602a',wall:'#e4f4b4',w:2.4,rot:R()*3,j:.16,gloss:.25});}
    for(const v of [.055,.945])for(let i=0;i<88;i++){const u=(i+.5)/88,q=Q(u,v),q2=Q(Math.min(1,u+.01),v);cell(c,q[0],q[1],7.6,7,{light:'#fdffe0',mid:'#dcefa6',dark:'#a7c768',wall:'#5f9442',w:1.8,rot:Math.atan2(q2[1]-q[1],q2[0]-q[0]),j:.05,gloss:.3});}
  });
  line(c,face,'#2c6a31',4);
  bundleEnd(c,329,582,13,30,6.5);bundleEnd(c,431,679,21,48,8);bundleEnd(c,736,928,23,52,8.5);bundleEnd(c,848,1031,15,33,7);
  midBundle(c);
}
// The big bundle pulled forward: xylem above, phloem below, one conduit of each drawn out.
function midBundle(c){
  const hole=smooth([[432,778],[470,722],[545,712],[610,740],[628,800],[600,865],[520,884],[445,872],[424,825]]);shadow(c,hole,'rgba(0,35,10,.55)',20,9,'#1d5227');line(c,hole,'#d9eda8',7);
  const rows=(x0,x1,y0,y1,P,n)=>{for(let i=0;i<n;i++){const y=mix(y0,y1,(i+.5)/n),h=(y1-y0)/n*1.18,bul=Math.sin((i+.5)/n*Math.PI)*14;tube(c,[[x0,y],[x1+bul,y-3]],h,h,P.deep,P.wall,P.rim,false);}};
  rows(505,598,730,826,XY,8);rows(500,590,826,872,PH,4);
  const face=smooth([[442,778],[462,740],[505,724],[545,738],[562,778],[556,820],[540,866],[500,877],[455,866],[436,830]]);
  clip(c,face,()=>{c.fillStyle=XY.deep;c.fillRect(420,700,170,108);c.fillStyle=PH.deep;c.fillRect(420,808,170,90);
    const cells=pack((x,y)=>c.isPointInPath(face,x,y),[436,722,564,878],6,13.5,0,5000);
    for(const [x,y,r] of cells){const P=y<806?XY:PH;lumen(c,x,y,r*1.12,r*1.12,{...P,w:P===XY?r*.34:r*.28});}});
  line(c,face,'#f4f0b8',3.5);
  for(const [x0,y,x1,P] of [[387,762,478,XY],[383,848,470,PH]]){tube(c,[[x0,y],[x1,y+(P===XY?1:-4)]],24,26,P.deep,P.wall,P.rim,false);lumen(c,x0,y,9,13,{...P,w:4});}
}
function stemBlock(c){
  const cx=646,ty=1600,rx=221,ry=113,by=1940;
  const body=new Path2D();body.moveTo(cx-rx,ty);body.lineTo(cx-rx,by);body.ellipse(cx,by,rx,ry,0,Math.PI,0,true);body.lineTo(cx+rx,ty);body.ellipse(cx,ty,rx,ry,0,0,Math.PI,true);
  shadow(c,body,'rgba(30,60,30,.3)',34,20,'#8cc474');
  fill(c,body,lin(c,cx-rx,0,cx+rx,0,['#5c9c58','#a9d48a','#d9efb6','#9fcd80','#6fab64','#46864a']));
  clip(c,body,()=>{for(let i=0;i<70;i++){const x=cx-rx+R()*rx*2;c.strokeStyle=i%2?'rgba(240,252,210,.4)':'rgba(45,105,50,.22)';c.lineWidth=1+R()*3;c.beginPath();c.moveTo(x,ty);c.lineTo(x+R()*8-4,by+ry);c.stroke();}});
  line(c,body,'#2f6a36',3);
  const top=new Path2D();top.ellipse(cx,ty,rx,ry,0,0,TAU);
  const parench=(clipP,box,s,tone)=>clip(c,clipP,()=>{c.fillStyle='#d9d39c';c.fillRect(box[0],box[1],box[2]-box[0],box[3]-box[1]);mosaic(c,honey(box,s,()=>true),box,()=>({light:'#fffdf0',mid:tone||'#f3eec8',dark:'#d8d39a',wall:'#a9a867',w:1.4}));});
  parench(top,[cx-rx,ty-ry,cx+rx,ty+ry],12);
  c.strokeStyle='#8fb96a';c.lineWidth=12;c.stroke(top);c.strokeStyle='#f7fbdc';c.lineWidth=4;c.beginPath();c.ellipse(cx,ty,rx-9,ry-6,0,0,TAU);c.stroke();
  // wedge removed from the front: floor deep down, two walls
  const floorY=1850;
  const wedge=new Path2D();wedge.moveTo(468,1667);wedge.lineTo(468,1868);wedge.bezierCurveTo(540,1918,660,1925,730,1908);wedge.bezierCurveTo(790,1892,822,1850,818,1790);wedge.lineTo(820,1610);wedge.lineTo(668,1610);wedge.lineTo(560,1612);wedge.closePath();
  clip(c,wedge,()=>{const wall=(x0,y0,x1,y1,x2,y2,x3,y3,stops)=>{const p=new Path2D();p.moveTo(x0,y0);p.lineTo(x1,y1);p.lineTo(x2,y2);p.lineTo(x3,y3);p.closePath();fill(c,p,lin(c,x0,0,x1,0,stops));clip(c,p,()=>{for(let i=0;i<=13;i++){const u=i/13,xa=mix(x0,x1,u),ya=mix(y0,y1,u),xb=mix(x3,x2,u),yb=mix(y3,y2,u);c.strokeStyle='rgba(150,140,80,.6)';c.lineWidth=1.5;c.beginPath();c.moveTo(xa,ya);c.lineTo(xb,yb);c.stroke();const xc=mix(x0,x1,u+1/13),yc=mix(y0,y1,u+1/13),xd=mix(x3,x2,u+1/13),yd=mix(y3,y2,u+1/13);for(let t=R()*.08;t<1;t+=.07+R()*.04){c.beginPath();c.moveTo(mix(xa,xb,t),mix(ya,yb,t));c.lineTo(mix(xc,xd,t),mix(yc,yd,t));c.stroke();}}});};
    wall(468,1665,668,1608,668,1795,468,1868,['#e9e3b4','#c9c28c']);wall(668,1608,826,1632,826,1860,668,1795,['#b8b07c','#ddd6a4']);
    const floor=new Path2D();floor.moveTo(468,1868);floor.lineTo(668,1795);floor.lineTo(830,1850);floor.lineTo(830,1940);floor.lineTo(468,1940);floor.closePath();parench(floor,[468,1795,830,1940],11,'#f0eac0');});
  line(c,wedge,'#8a8a50',2.5);
  // cambium ring, then arc-shaped bundles: orange outside, blue inside
  const arc=(yy,a0,a1,r0,r1,col,rimC,dark)=>{const p=new Path2D();p.ellipse(cx,yy,rx*r1,ry*r1,0,a0,a1);p.ellipse(cx,yy,rx*r0,ry*r0,0,a1,a0,true);p.closePath();shadow(c,p,'rgba(60,40,0,.3)',6,3,col);clip(c,p,()=>{for(const [x,y,r] of honey([cx-rx,yy-ry,cx+rx,yy+ry],10,(x,y)=>c.isPointInPath(p,x,y)))lumen(c,x,y,r*1.05,r*.95,{wall:col,rim:rimC,deep:dark,floor:col,w:r*.36});});line(c,p,dark,2);};
  c.strokeStyle='#bba846';c.lineWidth=5;c.beginPath();c.ellipse(cx,ty,rx*.68,ry*.68,0,0,TAU);c.stroke();
  for(const m of [-104,-66,-28,-142]){const a=m*Math.PI/180;arc(ty,a-.14,a+.14,.72,.9,PH.wall,PH.rim,PH.deep);arc(ty,a-.14,a+.14,.45,.63,XY.wall,XY.rim,XY.deep);}
  for(const m of [52,90,128]){const a=m*Math.PI/180;arc(1812,a-.16,a+.16,.72,.9,PH.wall,PH.rim,PH.deep);arc(1812,a-.16,a+.16,.45,.63,XY.wall,XY.rim,XY.deep);}
  c.strokeStyle='#bba846';c.lineWidth=5;c.beginPath();c.moveTo(495,1650);c.lineTo(507,1790);c.quadraticCurveTo(520,1850,646,1855);c.quadraticCurveTo(775,1850,784,1770);c.lineTo(786,1612);c.stroke();
  const strands=(x0,x1,y0,y1,P,n,sl=0)=>{const w=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+w*(i+.5);tube(c,[[x,y0+R()*6],[x+sl,y1-R()*8]],w*1.3,w*1.3,P.deep,P.wall,P.rim,false);lumen(c,x,y0+3,w*.62,w*.38,{...P,w:w*.2});}};
  strands(501,529,1662,1850,PH,3,10);strands(530,566,1652,1836,XY,3,8);strands(752,788,1598,1800,XY,3);strands(793,820,1592,1806,PH,3,-2);
  // pulled-out vascular strands above the block
  strands(482,515,1466,1645,PH,3);strands(517,551,1470,1640,XY,3);
  for(const [x,y,P] of [[499,1466,PH],[534,1470,XY]]){const e=smooth(blob(x,y-18,18,32,.07,10));clip(c,e,()=>{c.fillStyle=P.deep;c.fillRect(x-25,y-60,50,90);for(const [a,b,r] of honey([x-20,y-52,x+20,y+18],10,()=>true))lumen(c,a,b,r*1.05,r*1.05,{...P,w:r*.4});});line(c,e,P.deep,2);}
  for(const [x,P] of [[506,PH],[548,XY]]){tube(c,[[x,1455],[x,1366]],13,13,P.deep,P.wall,P.rim,false);lumen(c,x,1366,6.5,4,{...P,w:2});}
}
function atlas(){
  R=rng(11);const c=sheet(2045,2514);
  soil(c);grass(c);
  stalk(c,[[1478,395],[1420,330],[1370,250],[1305,190],[1260,170]]);stalk(c,[[1525,775],[1570,690],[1600,620],[1640,560]]);
  stalk(c,[[1555,1265],[1580,1180],[1610,1120],[1660,1080]]);stalk(c,[[1448,1545],[1380,1495],[1330,1440],[1270,1400]]);stalk(c,[[1515,2090],[1570,2020],[1610,1950],[1680,1915]]);
  leaf(c,[1290,185],[955,252],112,-24,1);leaf(c,[1590,590],[1520,430],105,26,-1);leaf(c,[1590,500],[1942,570],108,-60,1);
  leaf(c,[1620,1095],[1930,902],150,18,1);leaf(c,[1320,1425],[915,1356],112,-30,-1);leaf(c,[1650,1925],[1992,2068],118,-36,1);
  roots(c);
  stemBody(c,1463,1553,0,1612,true);
  c.fillStyle='#d9eda8';c.beginPath();c.ellipse(1500,1608,52,12,0,0,TAU);c.fill();c.strokeStyle='#2b5c30';c.lineWidth=2.5;c.stroke();
  // stem below the cut, merging into the root crown
  const low=new Path2D();low.moveTo(1446,1690);low.lineTo(1556,1690);low.bezierCurveTo(1548,1950,1548,2200,1566,2300);low.quadraticCurveTo(1576,2340,1625,2372);low.quadraticCurveTo(1500,2420,1395,2355);low.quadraticCurveTo(1440,2325,1444,2290);low.bezierCurveTo(1455,2150,1446,1900,1446,1690);
  fill(c,low,lin(c,1444,0,1562,0,['#4a8a46','#93c768','#dcf0ac','#96c96c','#4c8e45']));
  clip(c,low,()=>{fill(c,low,lin(c,0,2210,0,2350,['rgba(226,196,148,0)','rgba(226,196,148,1)']));clip(c,low,()=>{c.globalCompositeOperation='multiply';fill(c,low,lin(c,1420,0,1590,0,['#c9bda6','#ffffff','#ffffff','#c9bda6']));});
    for(let i=0;i<10;i++){const x=1455+R()*90;c.strokeStyle='rgba(250,255,220,.4)';c.lineWidth=2;c.beginPath();c.moveTo(x,1700);c.lineTo(x+R()*8-4,2150+R()*120);c.stroke();}});
  line(c,low,'#4d6f34',2);
  ringTop(c,1502,1690,53,27);
  const small=new Path2D();small.moveTo(1256,1662);small.lineTo(1256,1750);small.ellipse(1311,1750,55,26,0,Math.PI,0,true);small.lineTo(1366,1662);shadow(c,small,'rgba(30,60,30,.25)',18,10,'#8cc474');fill(c,small,lin(c,1256,0,1366,0,['#4f9150','#cbe8a4','#90c474','#46864a']));line(c,small,'#2f6a36',2.5);ringTop(c,1311,1662,55,27);
  for(const [x,col,l] of [[1464,'#e07a18','#ffd08a'],[1473,'#1667b0','#8fd4ff']])tube(c,[[x,1606],[x,1688]],9,9,tint(col,'#000000',.3),col,l,false);
  // bundles seen through the stem and petiole
  for(const [dx,col] of [[-6,'rgba(214,130,74,.75)'],[6,'rgba(42,124,184,.75)']]){fill(c,ribbon(spline([[1181,678+dx],[1280,696+dx],[1372,762+dx],[1430,832+dx*.5],[1476+dx,872],[1474+dx,1100],[1472+dx,1590]]),9,9),col);}
  stalk(c,[[1180,668],[1262,690],[1350,740],[1415,812],[1475,868]],36);
  for(const [dy,col] of [[-7,'rgba(42,124,184,.9)'],[7,'rgba(214,130,74,.9)']])fill(c,ribbon(spline([[1178,668+dy],[1262,690+dy],[1350,740+dy],[1415,812+dy],[1475,868+dy*.6]]),8,7),col);
  leafBlade(c);
  stemBlock(c);
  return c.canvas;
}
