// 4-2 植物體內物質的運輸：原創手繪圖（透明背景）。
function rootHair(){R=rng(12);const c=sheet(641,478);
  const soil=smooth(blob(320,345,292,118,.09,18));shadow(c,soil,'rgba(70,40,15,.45)',24,8,'#3a2617');
  clip(c,soil,()=>{fill(c,soil,lin(c,0,230,0,470,['#6b4a2f','#3b2618','#1d120b']));for(let i=0;i<520;i++){const x=20+R()*600,y=220+R()*250,r=3+R()*11;cell(c,x,y,r,r*.75,{light:['#a9825c','#8b6442','#6d4c33'][i%3],mid:'#553823',dark:'#2a1a0f',wall:'#22150c',w:.8,j:.35,n:7,gloss:0});}});
  const root=spline([[345,150],[332,215],[322,290],[330,350],[318,420]]);
  // hairs: each grows sideways from the epidermis, longest in the middle of the hair zone
  for(let i=0;i<620;i++){const u=.2+R()*.68,q=root[Math.round(u*(root.length-1))],sg=i%2?1:-1,len=(30+R()*95)*Math.sin((u-.12)*3.7),bx=q[0]+sg*9,by=q[1]+(R()-.5)*8,dy=(R()-.35)*52;
    c.strokeStyle=rgba(['#ffffff','#e9f1ef','#cfdedc'][i%3],.35+R()*.5);c.lineWidth=.6+R()*1.1;c.beginPath();c.moveTo(bx,by);c.bezierCurveTo(bx+sg*len*.4,by+dy*.1,bx+sg*len*.75,by+dy*.45+(R()-.5)*14,bx+sg*len,by+dy);c.stroke();}
  tube(c,[[345,150],[332,215],[322,290],[330,350],[318,420]],28,13,'#b9a878','#efe6c4','#fffdf0');
  tube(c,[[303,62],[318,92],[342,122],[345,158]],30,28,'#a8ae62','#e6eab0','#fbfde0');
  const seed=smooth([[252,58],[266,24],[304,12],[344,28],[348,62],[322,88],[280,90]]);shadow(c,seed,'rgba(30,15,0,.4)',12,5,'#e9cf8e');fill(c,seed,rad(c,282,38,4,300,55,62,['#fff0bd','#e8c97f','#a9813f']));
  const coat=smooth([[254,52],[268,20],[306,8],[346,26],[350,52],[322,40],[290,44],[268,62]]);fill(c,coat,rad(c,286,20,3,300,36,60,['#a9764a','#6f4527','#3f2414']));line(c,coat,'#3a2010',1.5);
  return c;}
function stoma(open){R=rng(open?22:23);const c=sheet(328,377);
  fill(c,path('M0 0H328V377H0Z'),'#8fb98a');
  const pts=honey([-50,-50,378,427],92,(x,y)=>((x-164)/128)**2+((y-188)/170)**2>1,.34);
  mosaic(c,pts,[-50,-50,378,427],q=>((q.x-164)/100)**2+((q.y-188)/140)**2>1?{light:'#eef8e6',mid:'#c9e4bd',dark:'#a2c99a',wall:'#4f8a55',w:5}:null);
  const hole=new Path2D();hole.ellipse(164,188,115,157,0,0,TAU);fill(c,hole,'#6f9f6c');
  const gap=open?22:2;
  for(const s of [-1,1]){const g=new Path2D();g.moveTo(164,36);g.bezierCurveTo(164+s*75,34,164+s*116,108,164+s*114,188);g.bezierCurveTo(164+s*116,268,164+s*75,342,164,340);g.bezierCurveTo(164+s*6,312,164+s*gap,260,164+s*gap,188);g.bezierCurveTo(164+s*gap,116,164+s*6,64,164,36);g.closePath();
    shadow(c,g,'rgba(10,50,20,.45)',12,5,'#b7db8a');fill(c,g,rad(c,164+s*55,150,8,164+s*60,188,165,['#eefbc9','#bfe08c','#6fa852']));line(c,g,'#3b7a3a',4);
    clip(c,g,()=>{const nu=new Path2D();nu.ellipse(164+s*66,190,24,30,0,0,TAU);fill(c,nu,rad(c,164+s*58,178,2,164+s*66,190,32,['#e8d8f4','#a98cc8','#745896']));
      for(const [x,y] of pack((x,y)=>Math.abs(x-164)>gap+14&&((x-164)/100)**2+((y-188)/138)**2<1&&Math.hypot(x-164-s*66,y-190)>40&&(x-164)*s>0,[40,50,290,330],7,10,1,1400))cell(c,x,y,9,6.5,{light:'#b4e477',mid:'#57a83a',dark:'#2a6b27',wall:'#245c22',w:1,rot:R()*3,gloss:.25});});
    // thick inner wall facing the pore
    const w=new Path2D();w.moveTo(164+s*4,58);w.bezierCurveTo(164+s*(gap+3),120,164+s*(gap+4),150,164+s*(gap+4),188);w.bezierCurveTo(164+s*(gap+4),226,164+s*(gap+3),256,164+s*4,318);line(c,w,'#2f6b39',9);line(c,w,'#cfeea0',2.5);}
  const pore=new Path2D();pore.moveTo(164,70);pore.bezierCurveTo(164+gap*1.3,130,164+gap*1.3,246,164,306);pore.bezierCurveTo(164-gap*1.3,246,164-gap*1.3,130,164,70);fill(c,pore,open?'#06150c':'#1c4526');
  return c;}
function stomaOpen(){return stoma(true);}
function stomaClosed(){return stoma(false);}
function leaf(c,x,y,len,ang,w){c.save();c.translate(x,y);c.rotate(ang);const p=new Path2D();p.moveTo(0,0);p.bezierCurveTo(len*.3,-w,len*.72,-w*.8,len,0);p.bezierCurveTo(len*.7,w*.75,len*.3,w*.9,0,0);shadow(c,p,'rgba(0,30,10,.3)',8,3,'#4d8a3c');fill(c,p,lin(c,0,-w,0,w,['#97c96a','#5c9a45','#35692f']));line(c,p,'#2f5c2a',1.2);const m=new Path2D();m.moveTo(2,0);m.quadraticCurveTo(len*.5,-w*.12,len*.93,0);line(c,m,'#cfe8a4',1.8);c.restore();}
function flower(c,x,y,s,ang){c.save();c.translate(x,y);c.rotate(ang);const petal=(px,py,rx,ry,rot)=>{const p=smooth(blob(px*s,py*s,rx*s,ry*s,.14,9,rot));shadow(c,p,'rgba(120,60,80,.3)',5,2,'#fff');fill(c,p,rad(c,px*s-3,py*s-4,1,px*s,py*s,rx*s*1.3,['#ffffff','#fdf1f3','#eccbd4']));line(c,p,'#d9a9b6',.8);};
  petal(-13,-9,13,11,-.6);petal(8,-11,13,11,.6);petal(-9,8,14,9,.3);petal(11,7,14,9,-.3);const t=new Path2D();t.ellipse(0,0,7*s,9*s,0,0,TAU);fill(c,t,rad(c,0,0,1,0,0,9*s,['#fff2a8','#f3c9cf','#f7dfe3']));c.restore();}
function celery(){R=rng(32);const c=sheet(346,1083);
  const flask=path('M135 688H211V770C222 815 292 940 300 990Q306 1042 252 1046H94Q40 1042 46 990C54 940 124 815 135 770Z');
  fill(c,flask,'rgba(200,230,240,.14)');
  const liquid=path('M84 902H262C282 940 297 970 300 990Q306 1042 252 1046H94Q40 1042 46 990C49 970 64 940 84 902Z');
  fill(c,liquid,lin(c,46,0,300,0,['#8c0f14','#e4342c','#f26a55','#d42a26','#7e0c12']));
  const top=new Path2D();top.ellipse(173,902,89,9,0,0,TAU);fill(c,top,'#ff8676');
  const stem=[[170,1020],[174,880],[180,720],[176,560],[172,420],[186,290],[178,180],[166,60]];
  tube(c,stem,15,7,'#2f5f28','#5f9a44','#b6dc85');
  // dye climbing the stem
  c.save();c.globalAlpha=.55;tube(c,[[170,1018],[172,940],[174,900]],8,7,'#7c0d12','#b2241f','#e4675a');c.restore();
  for(const [x,y,l,a,w] of [[174,830,86,-2.45,17],[180,745,80,-.75,17],[180,715,104,-2.7,19],[178,690,100,-.35,19],[178,650,96,-2.9,16],[178,610,110,.18,17],[176,560,92,-.55,15],[175,545,76,-2.55,14],[174,470,58,-.9,11],[173,430,50,-2.3,10]])leaf(c,x,y,l,a,w);
  for(const [x,y,s,a] of [[120,262,1.25,-.5],[236,268,1.2,.5],[222,214,1.3,.2],[132,205,1.25,-.3],[136,158,1.15,-.4],[226,142,1.2,.4],[190,118,1.2,0],[140,98,1,-.5],[202,82,.95,.3]]){tube(c,[[176,y+22],[x,y]],4,3,'#2f5f28','#5f9a44','#b6dc85');flower(c,x,y,s,a);}
  for(let i=0;i<9;i++){const x=166+(R()-.5)*22,y=38+i*7;cell(c,x,y,5,8,{light:'#dff3b0',mid:'#8fbe5c',dark:'#4c7d35',wall:'#3c6a2c',w:1});}
  line(c,flask,'#cfe6ee',3.5);const lip=new Path2D();lip.ellipse(173,688,42,8,0,0,TAU);line(c,lip,'#e4f3f8',4);
  c.strokeStyle='rgba(255,255,255,.65)';c.lineWidth=7;c.beginPath();c.moveTo(147,705);c.lineTo(147,768);c.bezierCurveTo(132,822,84,900,68,968);c.stroke();
  c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=1.6;c.fillStyle='#fff';c.font='15px sans-serif';for(let i=0;i<4;i++){const y=850+i*38;c.beginPath();c.moveTo(214+i*13,y);c.lineTo(236+i*13,y);c.stroke();}
  return c;}
function cross(){R=rng(42);const c=sheet(224,394),cx=112,cy=197,rr=104;
  const o=smooth(blob(cx,cy,rr,rr,.02,20));shadow(c,o,'rgba(20,60,30,.4)',14,5,'#8fbf62');fill(c,o,rad(c,cx-30,cy-35,8,cx,cy,rr,['#d9efb0','#9cca6c','#4f8a3c']));line(c,o,'#376b2c',3);
  for(let a=0;a<TAU;a+=.09){c.strokeStyle='#cfe6c0';c.lineWidth=1;c.beginPath();c.moveTo(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr);c.lineTo(cx+Math.cos(a)*(rr+5),cy+Math.sin(a)*(rr+5));c.stroke();}
  const box=[cx-rr,cy-rr,cx+rr,cy+rr],d=(x,y)=>Math.hypot(x-cx,y-cy);
  fill(c,smooth(blob(cx,cy,88,88,.01,20)),'#c9a867');
  mosaic(c,honey(box,9,(x,y)=>d(x,y)<90),box,q=>({light:'#fffbe8',mid:'#f4e6bc',dark:'#dcc58c',wall:'#b99c60',w:1.1}));
  for(let i=0;i<16;i++){const a=i/16*TAU+.1,big=i%2?1:1.28,x=cx+Math.cos(a)*68,y=cy+Math.sin(a)*68;c.save();c.translate(x,y);c.rotate(a);
    cell(c,9*big,0,7*big,10*big,{light:'#e3f4c4',mid:'#a9d07c',dark:'#6c9c4e',wall:'#4c7a36',w:1.4,gloss:0});   // phloem (outer, unstained)
    const xy=smooth(blob(-6*big,0,10*big,9*big,.08,9));fill(c,xy,rad(c,-9,-3,1,-6,0,13,['#ff9a85','#d8352e','#8e1315']));line(c,xy,'#7c1012',1.4);
    for(const [a1,b1] of [[-9,-3],[-4,2],[-10,4],[-3,-4],[-7,0]])lumen(c,a1*big,b1*big,2.3*big,2.3*big,{wall:'#8e1315',rim:'#ff8a75',deep:'#e05a48',floor:'#ffd2c4',w:.9});c.restore();}
  return c;}
function longit(){R=rng(52);const c=sheet(226,394);
  const body=path('M62 40L182 26Q188 27 187 34L170 368Q169 374 163 374L52 366Q46 365 46 359V150Q22 138 30 112Q44 124 46 118Z');
  shadow(c,body,'rgba(20,60,30,.4)',14,6,'#9cc96c');
  clip(c,body,()=>{const band=(x0,x1,paint)=>{const p=new Path2D();p.moveTo(x0+16,20);p.lineTo(x1+16,20);p.lineTo(x1,380);p.lineTo(x0,380);p.closePath();fill(c,p,paint);return p;};
    band(20,200,'#8bbd5c');const cells=(x0,x1,w,h,cols,wall)=>{for(let y=18;y<384;y+=h)for(let x=x0,i=0;x<x1;x+=w,i++){const yy=y+(i%2)*h/2,dx=16*(1-(yy-20)/360);const p=new Path2D();p.roundRect(x+dx,yy,w-1,h-1,Math.min(w,h)*.3);fill(c,p,cols[Math.floor(R()*cols.length)]);line(c,p,wall,.8);}};
    cells(42,62,7,15,['#b9da84','#a5cc72','#cbe59a'],'#5f8c42');
    cells(84,146,11,13,['#fffaee','#f7eed4','#efe6c4'],'#c8b786');
    for(const x of [64,146]){cells(x,x+18,6,44,['#d8352e','#c4271f','#ea5345'],'#8e1315');   // xylem, dyed
      const s=new Path2D();for(let y=24;y<380;y+=8){const dx=16*(1-(y-20)/360);s.moveTo(x+dx+2,y+3);s.lineTo(x+dx+16,y-2);}line(c,s,'rgba(255,190,170,.65)',1.3);}
    cells(166,180,5,22,['#cfe8a0','#b4d880'],'#5f8c42');cells(180,196,7,15,['#8fc05e','#7aae4e'],'#43702f');
    for(let i=0;i<6;i++){const y=70+i*52+R()*14,x=112+(R()-.5)*22;const h=new Path2D();h.ellipse(x,y,6+R()*6,9+R()*11,0,0,TAU);fill(c,h,'rgba(150,130,90,.55)');}});
  line(c,body,'#376b2c',2.5);
  for(let y=44;y<360;y+=7){c.strokeStyle='#cfe6c0';c.lineWidth=1;c.beginPath();c.moveTo(48,y);c.lineTo(38+R()*5,y-3);c.stroke();}
  return c;}
