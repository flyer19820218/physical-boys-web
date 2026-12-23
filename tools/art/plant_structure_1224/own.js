// 2026-12-24：依老師意見改用呼吸作用那一課的畫法（立體細胞、厚壁、管子、光影）。載入順序 kit.js → own.js。
const BL=['#0b4152','#2790ab','#74d3e4','#e6fdff'],OR=['#6d3a0b','#c67920','#f5b55c','#fff1cf'],GN=['#163d1c','#337233','#69aa46','#c3ea8e'],RT=['#6e5029','#b08b54','#e2c690','#fff2d0'];
const P={green:{light:'#f4ffd2',mid:'#a9d96e',dark:'#3f8033',wall:'#1f4d22',rim:'#d8f6a8'},pale:{light:'#fffef2',mid:'#ecf2c6',dark:'#a9bd76',wall:'#66813c',rim:'#fbffdc'},
  cream:{light:'#fffdf2',mid:'#f4e6b6',dark:'#c2a566',wall:'#8c7036',rim:'#fff6d4'},epi:{light:'#f2ffe8',mid:'#b9e2a6',dark:'#5f9a66',wall:'#2a5a38',rim:'#dff7c8'},
  phl:{light:'#fff0cf',mid:'#f3ac52',dark:'#a0601a',wall:'#70400c',rim:'#ffdca4'},fib:{light:'#eadcf8',mid:'#a584c6',dark:'#5a3d80',wall:'#392456',rim:'#d8c2f0'},
  cam:{light:'#ffe6f1',mid:'#f08cba',dark:'#a8416f',wall:'#7a2a50',rim:'#ffc6de'},xyl:{light:'#e2fbff',mid:'#6fc6da',dark:'#23718a',wall:'#0f4a5e',rim:'#c8f4fc'}};
const C=(c,x,y,rx,ry,s,o={})=>cell(c,x,y,rx,ry,{w:2.4,j:.09,gloss:.3,...s,...o});
function pipe(c,pts,w,cols,smoothIt=true){const s=smoothIt?spline(pts,20):pts,p=new Path2D();s.forEach((q,i)=>i?p.lineTo(...q):p.moveTo(...q));c.lineCap=c.lineJoin='round';cols.forEach((col,i)=>{const k=i/(cols.length-1);c.save();c.translate(-w*.15*k,-w*.12*k);c.strokeStyle=col;c.lineWidth=w*(1-k*.8);c.stroke(p);c.restore();});}
function rings_(c,pts,w,col,step){const s=spline(pts,30);let acc=0;for(let i=1;i<s.length;i++){acc+=Math.hypot(s[i][0]-s[i-1][0],s[i][1]-s[i-1][1]);if(acc<step)continue;acc=0;const a=Math.atan2(s[i][1]-s[i-1][1],s[i][0]-s[i-1][0]);c.strokeStyle=col;c.lineWidth=Math.max(2,w*.09);c.beginPath();c.ellipse(s[i][0],s[i][1],w*.18,w*.46,a,-Math.PI/2,Math.PI/2);c.stroke();}}
function leaf(c,x,y,len,ang,w){c.save();c.translate(x,y);c.rotate(ang);const p=new Path2D();p.moveTo(0,0);p.bezierCurveTo(len*.18,-w*1.08,len*.68,-w*.98,len,0);p.bezierCurveTo(len*.7,w*.98,len*.2,w*1.08,0,0);
  shadow(c,p,'rgba(0,20,8,.6)',22,12,'#2c6128');fill(c,p,lin(c,0,-w,0,w,['#c2ea86','#62a743','#285f26']));
  clip(c,p,()=>{for(let i=0;i<len*w/70;i++){const px=R()*len,py=(R()-.5)*w*2;C(c,px,py,7+R()*4,6+R()*3,{light:'rgba(232,255,170,.5)',mid:'rgba(130,190,70,.25)',dark:'rgba(40,100,40,.2)',wall:'rgba(35,85,35,.35)'},{w:1,gloss:0});}});
  line(c,p,'#235020',3);pipe(c,[[0,0],[len*.5,-w*.07],[len*.95,0]],w*.11,['#4d8a34','#a6d870','#eaffc4']);
  for(let i=1;i<7;i++){const u=i/7.4;for(const s of [-1,1])pipe(c,[[len*u,-w*.05],[len*(u+.1),s*w*.32],[len*(u+.19),s*w*.68*Math.sin(u*2.3+.55)]],w*.04,['#70ab4a','#dcf7ae']);}c.restore();}

/* ───── 整株與三個放大處：座標對齊原本的指示框與分子路線 ───── */
function atlas(){R=rng(91);const c=sheet(2045,2514);
  // 土壤與根
  const soil=new Path2D();soil.moveTo(430,2300);for(let x=430;x<2030;x+=100)soil.quadraticCurveTo(x+50,2262+R()*40,x+100,2298);soil.lineTo(2040,2500);soil.quadraticCurveTo(1200,2540,420,2500);soil.closePath();
  fill(c,soil,lin(c,0,2270,0,2510,['#5a3a22','#2e1b0e','#170d07']));clip(c,soil,()=>{for(let i=0;i<420;i++){const x=430+R()*1600,y=2280+R()*230;C(c,x,y,5+R()*14,4+R()*10,[{light:'#c9a179',mid:'#855c39',dark:'#3c2515',wall:'#2a1a0e'},{light:'#b9aa98',mid:'#6e5f50',dark:'#2f261f',wall:'#211a14'}][i%2],{w:1,gloss:.12});}});
  for(const [a,b,d,e,w] of [[1466,2290,780,2430,40],[1474,2300,1980,2440,40],[1470,2320,1180,2500,34],[1476,2330,1700,2500,34],[900,2400,520,2440,18]]){pipe(c,[[a,b],[mix(a,d,.5),mix(b,e,.35)],[d,e]],w,RT);for(let i=1;i<11;i++){const x=mix(a,d,i/11),y=mix(b,e,i/11)-8;pipe(c,[[x,y],[x+(R()-.5)*60,y+22],[x+(R()-.5)*110,y+40+R()*55]],7,RT);}}
  // 主莖
  pipe(c,[[1470,2320],[1466,1700],[1478,1000],[1470,500],[1474,-40]],108,GN);
  pipe(c,[[1456,2300],[1452,1700],[1464,1000],[1456,500],[1460,-40]],17,BL);pipe(c,[[1492,2300],[1488,1700],[1500,1000],[1492,500],[1496,-40]],17,OR);
  // 右側與上方葉片
  for(const [sx,sy,x,y,len,ang,w] of [[1488,330,1580,240,330,-.25,104],[1496,780,1610,640,340,-.12,112],[1488,1300,1606,1180,290,-.3,94],[1490,2010,1640,1900,330,.28,100]]){pipe(c,[[sx,sy+90],[mix(sx,x,.6),sy],[x,y]],30,GN);leaf(c,x,y,len,ang,w);}
  pipe(c,[[1450,480],[1330,360],[1220,330]],30,GN);leaf(c,1225,330,350,Math.PI+.2,110);pipe(c,[[1450,1620],[1300,1500],[1190,1470]],28,GN);leaf(c,1195,1470,340,Math.PI+.12,100);
  // ── 放大葉：左側切開的立體葉片 ──
  pipe(c,[[1225,682],[1340,700],[1462,800]],52,GN);
  const blade=path('M320 650C420 480 700 455 900 500C1060 530 1170 610 1235 678C1190 830 1040 1010 705 1112C640 1000 420 760 320 650Z');
  shadow(c,blade,'rgba(0,22,10,.7)',40,22,'#2c6128');fill(c,blade,lin(c,400,500,900,1100,['#c6ec8a','#68ad46','#2c6429']));
  clip(c,blade,()=>{for(const q of honey([300,450,1260,1130],30,()=>true,.3))C(c,q[0],q[1],19,17,{light:'rgba(240,255,180,.55)',mid:'rgba(135,196,72,.3)',dark:'rgba(40,104,42,.28)',wall:'rgba(34,82,34,.42)'},{w:1.6,gloss:0});});
  line(c,blade,'#21491f',5);
  for(const pts of [[[1080,690],[960,590],[760,530]],[[930,712],[800,610],[560,545]],[[1100,712],[1010,850],[880,985]],[[900,750],[810,900],[730,1010]],[[760,760],[610,640],[450,610]]])pipe(c,pts,17,['#5f9a40','#a9dc70','#efffcc']);
  // 切面：上表皮、柵狀、海綿、下表皮
  const cut=spline([[320,650],[462,790],[590,950],[705,1112]],40),N=cut.length;
  const at=(u,d)=>{const i=Math.min(N-2,Math.floor(u*(N-1))),a=cut[i],b=cut[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1])||1,k=u*(N-1)-i;return[mix(a[0],b[0],k)-(b[1]-a[1])/L*d,mix(a[1],b[1],k)+(b[0]-a[0])/L*d,Math.atan2(b[1]-a[1],b[0]-a[0])];};
  const face=new Path2D();for(let i=0;i<=40;i++){const q=at(i/40,0);i?face.lineTo(q[0],q[1]):face.moveTo(q[0],q[1]);}for(let i=40;i>=0;i--){const q=at(i/40,158);face.lineTo(q[0],q[1]);}face.closePath();
  shadow(c,face,'rgba(0,20,8,.8)',26,14,'#1d3f20');
  for(let i=0;i<19;i++){const q=at((i+.5)/19,15);C(c,q[0],q[1],19,15,P.epi,{rot:q[2]});}
  for(let i=0;i<24;i++){const q=at((i+.5)/24,60);C(c,q[0],q[1],13,34,P.green,{rot:q[2],n:10});for(let k=-2;k<=2;k++){const g=at((i+.5)/24+(k%2)*.008,60+k*12);C(c,g[0],g[1],5.5,4,{light:'#c2f284',mid:'#4fae34',dark:'#1d6324',wall:'#174d1f'},{w:1,gloss:0});}}
  for(let i=0;i<30;i++){const q=at((i%15+.5+(i>14?.5:0))/15.5,i>14?131:108);C(c,q[0]+(R()-.5)*8,q[1]+(R()-.5)*8,17,13,P.green,{rot:q[2]+R()-.5,j:.18});C(c,q[0],q[1],4.5,4,{light:'#c2f284',mid:'#4fae34',dark:'#1d6324',wall:'#174d1f'},{w:1,gloss:0});}
  for(let i=0;i<19;i++){const q=at((i+.5)/19,158);C(c,q[0],q[1],19,13,P.epi,{rot:q[2]});}
  // 主脈：束鞘＋木質部（上）＋韌皮部（下）
  const w=[[1231,679],[963,711],[809,722],[649,766],[499,787]],s=[[1227,686],[1065,706],[883,762],[752,801],[643,839],[522,850]];
  pipe(c,[[1235,690],[1000,730],[800,765],[640,808],[520,822]],128,['rgba(30,70,34,.95)','rgba(80,130,60,.95)','rgba(130,180,90,.9)'],true);
  for(let i=0;i<34;i++){const a=i/34*TAU;C(c,522+Math.cos(a)*40,818+Math.sin(a)*78,13,13,P.pale,{w:1.6});}
  pipe(c,s,42,OR);pipe(c,w,48,BL);rings_(c,w,48,'rgba(222,252,255,.8)',26);
  for(const [x,y,ro,cols] of [[499,787,24,['#c8f4fc','#08333f']],[522,850,21,['#ffdca4','#5a2f08']]]){c.fillStyle=cols[1];c.beginPath();c.ellipse(x,y,ro*.6,ro,-.15,0,TAU);c.fill();c.strokeStyle=cols[0];c.lineWidth=6;c.stroke();}
  // ── 放大莖：剖開的立體圓柱 ──
  const cx=645,top=1505,bot=1985,rx=205,ry=64;
  c.setLineDash([16,14]);c.strokeStyle='rgba(200,240,170,.6)';c.lineWidth=5;c.beginPath();c.moveTo(cx+rx-10,top-30);c.lineTo(1418,1800);c.moveTo(cx+rx-10,bot+20);c.lineTo(1418,1900);c.stroke();c.setLineDash([]);c.beginPath();c.rect(1416,1800,110,100);c.stroke();
  const side=new Path2D();side.moveTo(cx-rx,top);side.lineTo(cx-rx,bot);side.ellipse(cx,bot,rx,ry,0,Math.PI,0,true);side.lineTo(cx+rx,top);side.closePath();
  shadow(c,side,'rgba(0,15,5,.8)',40,22,'#3d7030');fill(c,side,lin(c,cx-rx,0,cx+rx,0,['#2a5522','#7db455','#bfec8c','#5d9440','#234a1d']));
  const front=path(`M${cx-180} ${top+22}V${bot+26}Q${cx} ${bot+78} ${cx+180} ${bot+26}V${top+22}Z`);fill(c,front,'#cfd596');
  clip(c,front,()=>{const col=(x0,n,cw,ch,st)=>{for(let k=0;k<n;k++)for(let y=top+(k%2)*ch/2;y<bot+90;y+=ch)C(c,x0+k*cw+cw/2,y,cw*.55,ch*.54,st,{w:1.4,j:.05,gloss:.2});};
    col(cx-180,2,15,44,P.green);col(cx+150,2,15,44,P.green);col(cx-72,6,24,30,P.cream);});
  for(const [x,cols,rc] of [[500,OR],[544,BL,1],[746,BL,1],[790,OR]]){const pts=[[x,1845],[x,1600],[x,1368]];pipe(c,[[x,2040],[x,1700],[x,1368]],32,cols,false);if(rc)rings_(c,[[x,2040],[x,1372]],32,'rgba(225,253,255,.75)',22);else for(let y=1420;y<2030;y+=90){c.strokeStyle='#6d3a0e';c.lineWidth=5;c.setLineDash([4,4]);c.beginPath();c.moveTo(x-14,y);c.lineTo(x+14,y+4);c.stroke();c.setLineDash([]);}}
  line(c,front,'#3b6a2a',4);
  const disc=new Path2D();disc.ellipse(cx,top,rx,ry,0,0,TAU);fill(c,disc,'#66a044');c.save();c.translate(cx,top);c.scale(1,ry/rx);
  const inner=new Path2D();inner.arc(0,0,rx-18,0,TAU);fill(c,inner,'#d9cf95');clip(c,inner,()=>{for(const q of honey([-rx,-rx,rx,rx],24,()=>true,.25))C(c,q[0],q[1],13,13,P.cream,{w:1});});
  for(let i=0;i<10;i++){c.save();c.rotate(i/10*TAU);C(c,166,0,19,22,P.phl,{w:2});for(const [x,y,r] of [[132,-11,11],[132,11,11],[115,0,10]])lumen(c,x,y,r,r,{wall:'#2790ab',rim:'#d9fbff',deep:'#0b4152',floor:'#061f29',w:4});c.restore();}
  c.restore();line(c,disc,'#dcf5b0',6);
  for(const [x,cols] of [[500,OR],[544,BL],[746,BL],[790,OR]]){const y=top-Math.sqrt(1-((x-cx)/rx)**2)*ry*.55;pipe(c,[[x,y],[x,1368]],32,cols,false);c.fillStyle=cols[0];c.beginPath();c.ellipse(x,1368,16,8,0,0,TAU);c.fill();c.strokeStyle=cols[3];c.lineWidth=4;c.stroke();}
  return c.canvas;
}
/* ───── 橫切面 ───── */
function disc_(c,p){shadow(c,p,'rgba(0,15,5,.75)',30,14,'#4f8a36');}
function tinyBundle(c,x,y,r,a){c.save();c.translate(x,y);c.rotate(a+Math.PI/2);
  for(const q of honey([-r,-r*.9,r,-r*.2],r*.3,(px,py)=>ell(px,py,0,-r*.55,r*.8,r*.45)<1,.1))C(c,q[0],q[1],r*.17,r*.17,P.fib,{w:1,gloss:0});
  for(const q of honey([-r*.7,-r*.28,r*.7,r*.14],r*.24,()=>true,.1))C(c,q[0],q[1],r*.15,r*.15,P.phl,{w:1,gloss:0});
  for(let i=-3;i<=3;i++)C(c,i*r*.2,r*.22,r*.11,r*.06,P.cam,{w:.8,gloss:0});
  for(const [dx,dy,k] of [[-.34,.52,.2],[.1,.5,.23],[.45,.68,.15],[-.08,.84,.15],[-.45,.8,.11]])lumen(c,dx*r,dy*r,k*r,k*r,{wall:'#2790ab',rim:'#d9fbff',deep:'#0b4152',floor:'#061f29',w:Math.max(2,k*r*.32)});c.restore();}
function sunflower(){R=rng(21);const c=sheet(1068,1054),cx=526,cy=533,rad0=262;
  const edge=[];for(let i=0;i<72;i++){const a=i/72*TAU,k=1+.03*Math.cos(a*4+.6)+(R()-.5)*.016;edge.push([cx+Math.cos(a)*rad0*k,cy+Math.sin(a)*rad0*k]);}
  const o=smooth(edge);disc_(c,o);clip(c,o,()=>{fill(c,o,'#d9cf95');for(const q of honey([cx-280,cy-280,cx+280,cy+280],17,()=>true,.22)){const d=Math.hypot(q[0]-cx,q[1]-cy);C(c,q[0],q[1],d<150?10.5:8.5,d<150?10.5:8.5,d<150?P.cream:d>238?P.green:P.pale,{w:1});}
    for(let i=0;i<15;i++){const a=i/15*TAU+.12,big=i%2===0,d=big?202:212;tinyBundle(c,cx+Math.cos(a)*d,cy+Math.sin(a)*d,big?46:32,a);}});
  for(let i=0;i<120;i++){const a=i/120*TAU,k=1+.03*Math.cos(a*4+.6)-.012;C(c,cx+Math.cos(a)*rad0*k,cy+Math.sin(a)*rad0*k,8,7,P.epi,{w:1.4,rot:a});}
  return c.canvas;}
function corn(){R=rng(31);const c=sheet(787,787),cx=400,cy=408,rx=282,ry=250,o=smooth(blob(cx,cy,rx,ry,.012,24));disc_(c,o);
  clip(c,o,()=>{fill(c,o,'#d9cf95');for(const q of honey([cx-rx,cy-ry,cx+rx,cy+ry],17,()=>true,.22))C(c,q[0],q[1],10,10,ell(q[0],q[1],cx,cy,rx,ry)>.82?P.green:P.cream,{w:1});
    for(const [k,n,s,off] of [[.89,26,15,0],[.72,16,18,.1],[.52,11,20,.3],[.3,6,21,.1],[0,1,21,0]])for(let i=0;i<n;i++){const a=i/n*TAU+off+(R()-.5)*.14,d=k+(k?(R()-.5)*.05:0),x=cx+Math.cos(a)*rx*d,y=cy+Math.sin(a)*ry*d;c.save();c.translate(x,y);c.rotate(a+Math.PI/2);
      for(let m=0;m<16;m++){const t=m/16*TAU;C(c,Math.cos(t)*s*.92,Math.sin(t)*s*1.08,s*.2,s*.2,P.fib,{w:.8,gloss:0});}
      for(const q of honey([-s*.55,-s*.85,s*.55,-s*.15],s*.3,()=>true,.1))C(c,q[0],q[1],s*.18,s*.18,P.phl,{w:.8,gloss:0});
      for(const [dx,dy,r] of [[-.42,.12,.27],[.42,.12,.27],[0,.55,.17]])lumen(c,dx*s,dy*s,r*s,r*s,{wall:'#2790ab',rim:'#d9fbff',deep:'#0b4152',floor:'#061f29',w:2});c.restore();}});
  for(let i=0;i<130;i++){const a=i/130*TAU;C(c,cx+Math.cos(a)*(rx-5),cy+Math.sin(a)*(ry-5),7.5,6.5,P.epi,{w:1.2,rot:a});}
  return c.canvas;}
function card(c,w,h){const p=new Path2D();p.roundRect(4,4,w-8,h-8,46);return p;}
function hole(c,x,y,r){lumen(c,x,y,r,r*.96,{wall:'#35a2bd',rim:'#d9fbff',deep:'#0c465a',floor:'#041a23',w:Math.max(4,r*.24)});if(r>28){c.strokeStyle='rgba(190,244,255,.55)';c.lineWidth=3;for(const k of [.62,.46,.3]){c.beginPath();c.ellipse(x+r*.04,y+r*.08,r*k,r*k*.7,0,.2,Math.PI-.2);c.stroke();}}}
function sunflowerBundle(){R=rng(41);const W=595,H=596,c=sheet(W,H),p=card(c,W,H);disc_(c,p);
  const top=x=>88+Math.sin(x*.012)*12+(x-300)**2*.00024;
  clip(c,p,()=>{fill(c,p,lin(c,0,0,0,H,['#14301f','#0d2117']));fill(c,path(`M0 ${top(0)}`+Array.from({length:31},(_,i)=>`L${i*20} ${top(i*20)}`).join('')+`V${H}H0Z`),'#c9c58a');
    const inX=(x,y)=>ell(x,y,295,392,104,62)<1,inP=(x,y)=>ell(x,y,298,275,88,44)<1,inF=(x,y)=>ell(x,y,298,207,90,52)<1&&!inP(x,y),inC=(x,y)=>Math.abs(y-(330+((x-296)/88)**2*7))<17&&Math.abs(x-296)<108;
    for(const q of honey([-10,90,W+10,H+10],39,(x,y)=>y>top(x)+44&&!inX(x,y)&&!inP(x,y)&&!inF(x,y)&&!inC(x,y),.2)){C(c,q[0],q[1],23,22,q[1]<170?P.pale:P.cream,{j:.14});if(R()<.3)for(let k=0;k<3;k++)C(c,q[0]+(R()-.5)*22,q[1]+(R()-.5)*22,5,3.6,{light:'#c2f284',mid:'#4fae34',dark:'#1d6324',wall:'#174d1f'},{w:1,gloss:0});}
    for(const q of honey([200,150,400,262],17,inF,.14))C(c,q[0],q[1],10.5,10.5,P.fib,{w:2});
    for(const q of honey([205,228,392,322],19,inP,.16)){C(c,q[0],q[1],11.5,11.5,P.phl,{w:1.8});if(R()<.35){c.fillStyle='#6d3a0e';c.beginPath();for(let k=0;k<4;k++){c.moveTo(q[0],q[1]);c.arc(q[0]+Math.cos(k*1.6)*4,q[1]+Math.sin(k*1.6)*4,1.6,0,TAU);}c.fill();}}
    for(let row=0;row<3;row++)for(let x=196+row*7;x<398;x+=21){const y=320+row*11+((x-296)/88)**2*7;C(c,x+9,y,11,5.6,P.cam,{w:1.4,j:.04,gloss:.2});}
    for(const q of honey([190,345,402,452],17,(x,y)=>inX(x,y)&&!inC(x,y),.16))C(c,q[0],q[1],10.5,10.5,P.xyl,{w:1.4});
    for(const [x,y,r] of [[234,394,19],[264,377,21],[268,420,17],[300,390,24],[307,434,14],[338,379,20],[336,418,21],[369,397,17]])hole(c,x,y,r);
    for(const [bx,by,k,a] of [[30,322,.66,-.5],[560,296,.9,.45]]){c.save();c.translate(bx,by);c.rotate(a);for(const q of honey([-45*k,-92*k,45*k,26*k],17*k+2,(x,y)=>ell(x,y,0,-34*k,44*k,58*k)<1,.14))C(c,q[0],q[1],11*k+1,11*k+1,P.fib,{w:1.6});for(const [x,y,r] of [[-18,52,19],[18,48,23],[4,82,16],[34,76,13]])hole(c,x*k,y*k,r*k);c.restore();}
    for(const [dy,s,st] of [[11,11,P.epi],[30,11,P.green]])for(let x=6;x<W;x+=s*1.7)C(c,x+R()*3,top(x)+dy,s,s,st,{w:2});});
  line(c,p,'#d6efac',4);return c.canvas;}
function cornBundle(){R=rng(51);const W=566,H=565,c=sheet(W,H),p=card(c,W,H);disc_(c,p);const top=x=>30+(x-283)**2*.0002;
  const holes=[[180,276,52],[386,278,52],[268,292,20],[299,280,18],[283,336,26]],clear=(x,y)=>holes.every(([hx,hy,r])=>Math.hypot(x-hx,y-hy)>r+9);
  const sh=(x,y)=>ell(x,y,283,282,174,160),inP=(x,y)=>ell(x,y,283,203,54,47)<1;
  clip(c,p,()=>{fill(c,p,'#14301f');fill(c,path(`M0 ${top(0)}`+Array.from({length:30},(_,i)=>`L${i*20} ${top(i*20)}`).join('')+`V${H}H0Z`),'#c9c58a');
    for(const q of honey([-20,30,W+20,H+20],52,(x,y)=>y>top(x)+44&&sh(x,y)>1.16,.2))C(c,q[0],q[1],31,29,P.cream,{j:.13,w:3});
    for(const q of honey([100,115,466,452],23,(x,y)=>sh(x,y)<=1.2&&!inP(x,y)&&clear(x,y),.18)){const r=sh(q[0],q[1]);C(c,q[0],q[1],14,14,r>.68?P.fib:P.pale,{w:r>.68?3:1.6});}
    for(const q of honey([228,155,340,252],20,inP,.14)){C(c,q[0],q[1],12,12,P.phl,{w:1.8});if(R()<.4){c.fillStyle='#6d3a0e';c.beginPath();c.arc(q[0]+4,q[1]+3,3,0,TAU);c.fill();}}
    for(const [x,y,r] of holes)hole(c,x,y,r);
    for(const [dy,s,st] of [[10,12,P.epi],[33,11,P.green]])for(let x=6;x<W;x+=s*1.75)C(c,x+R()*3,top(x)+dy,s,s,st,{w:2});});
  line(c,p,'#d6efac',4);return c.canvas;}
