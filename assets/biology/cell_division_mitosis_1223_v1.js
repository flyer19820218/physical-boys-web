/* Mitosis, 細胞分裂（有絲分裂）, animation (tab “複製一回，分一回”) · 2026-12-23. Needs cell_division_kit_1223_v1.js.
 * One number p runs the whole story: 0 母細胞 → 1 複製一次 → 2 排在中央 → 3 分向兩端 → 4 兩個子細胞 → 5 one daughter grows into the next 母細胞.
 * Every structure is a smooth function of p, so nothing jumps. draw(c,s,t) keeps no state of its own; it only reports s.shown and s.p.
 * s.view: 'film' imitates a time-lapse recording (labelled as simulated), 'diagram' is the drawn version; both show the same moment.
 * Science checked against OpenStax Biology 2e, 10.2: DNA copies while loose, then condenses; chromosomes line up in single file.
 */
(()=>{'use strict';
const K=window.CellDivisionKit,{P,C,TAU,clamp,mix,mix2,win,snap,jostle,during,rnd,rgba,VIEW}=K;
const NAMES=[P('母細胞','Parent cell'),P('複製一次','Copy once'),P('排在中央','Line up'),P('分向兩端','Pull apart'),P('兩個子細胞','Two daughters')];
const CX=VIEW.cx,CY=VIEW.cy,W=15,RN=98,RD=70,PAN=-112;                       // cell centre, chromatid width, parent and daughter nucleus radius
// Two homologous pairs. home: territory in the nucleus; plate: place in the single file (homologues are not neighbours).
const CHR=[
  {col:C.pink,L:78,cu:.42,seed:1.3,home:[37,-39],rot:.84,plate:-120},
  {col:C.cyan,L:78,cu:.42,seed:2.9,home:[-26,30],rot:-.94,plate:42},
  {col:C.pink,L:50,cu:.5,seed:4.1,home:[45,45],rot:-.8,plate:129},
  {col:C.cyan,L:50,cu:.5,seed:5.7,home:[-46,-41],rot:-.7,plate:-34}];
CHR.forEach(q=>q.loose=q.L>70?50:39);

// ── time → p ───────────────────────────────────────────────────────────────
const TIME={move:[8.5,7.5,4.8,8.5,3],hold:[2.4,2.6,2.8,1.4,3],close:'grow',last:4};

// ── p → where everything is ────────────────────────────────────────────────
function pose(p,plant,t){
  const q={p,plant,t},g=win(p,4,5),up=win(p,.53,.95),down=win(p,3.12,3.72);
  q.rep=clamp((p-.1)/.37);q.cond=up*(1-down);q.pan=PAN*(win(p,0,.1)-win(p,1.02,1.2));q.lens=win(p,.03,.13)-win(p,1,1.11);
  q.env=p<2?1-win(p,1.05,1.42):0;q.env2=win(p,3.24,3.72);q.grow=win(p,1.16,1.62);q.hold=1-win(p,3.02,3.34);
  q.gather=win(p,3.02,3.5);q.next=g;
  const dc=plant?107.5:150,dn=plant?107:mix(128,150,win(p,3.1,3.98));                      // daughter cell and nucleus offsets
  q.cell=[-1,1].map(h=>h<0?[CX+mix(-dc,0,g),CY]:[CX+dc+g*430,CY]);
  q.nuc=[-1,1].map(h=>h<0?[CX+mix(-dn,0,g),CY]:[CX+dn+g*430,CY]);q.nr=[mix(RD,RN,g),RD];q.fade=[1,1-win(p,4.1,4.8)];
  // animal outline: spread out and uneven → rounds up before dividing → stretches → waist closes to a thin bridge → splits
  const pinch=win(p,3.14,3.9);q.r=mix(mix(185,162,win(p,2.18,3)),137,pinch);q.d=mix(mix(12*win(p,1.5,2),100,win(p,2.18,3)),150,pinch);q.soft=.42*(1-win(p,3.62,3.9))+.0005;
  q.bridge=p>3?8*(1-win(p,3.66,3.93)):0;q.rough=2+7*(1-win(p,1,1.45)+win(p,3.93,4.4));q.bleb=9*win(p,2.2,2.6)*(1-win(p,3.7,4));
  // poles: around the nucleus to the two sides, then outward
  const sp=win(p,1.04,1.46),out=win(p,1.4,1.75),reach=plant?150:150;
  q.poles=[-1,1].map((h,i)=>{
    if(plant)return[CX+h*mix(reach,176,win(p,2.25,3)),CY+3*Math.sin(t*.5+h)*sp];
    const a0=-Math.PI/2+h*.2*win(p,.2,.48),a=mix(a0,h<0?-Math.PI:0,sp),R=mix(RN+17,reach,out),x=CX+R*Math.cos(a)+h*28*win(p,2.25,3),y=CY+R*Math.sin(a)+4*Math.sin(t*.55+h)*out*(1-win(p,3,3.2));
    if(p<=3)return[x,y];
    const n=q.nuc[i],w=win(p,3.05,3.4),b=mix(h<0?-Math.PI:0,-Math.PI/2,win(p,3.1,3.75)),rr=mix(Math.abs(x-(CX+h*128)),q.nr[i]+17,w);
    return[n[0]+rr*Math.cos(b),n[1]+rr*Math.sin(b)];});
  // chromosomes
  q.chr=CHR.map((k,i)=>{
    const late=[0,.1,.04,.14][i],line=win(p,1.5+late*.6,1.82+late),sepAt=2.05+[.02,0,.035,.012][i],part=.8*snap(p,sepAt,2.5)+.2*win(p,2.4,3),pull=snap(p,sepAt,2.24),pair=clamp(q.rep)*(1-win(p,2.05,2.5)),
      jig=jostle(p,1.34,2,k.seed),tug=(i%2?-1:1)*14*win(p,1.42,1.54)*(1-win(p,1.6,1.84));
    const home=[CX+k.home[0],CY+k.home[1]],sway=(1-line)*win(p,.5,1);
    return[-1,1].map((sd,j)=>{
      const n=q.nuc[j],f=q.nr[j]/RN,gather=q.gather;let at=[mix(home[0],CX,line),mix(home[1],CY+k.plate,win(p,1.4,1.68+late))];
      at=[at[0]+jig[0]+tug+sway*3*Math.sin(t*.8+i)+line*(1-part)*2.4*Math.sin(t*(1.3+.2*i)+i*2),at[1]+jig[1]+sway*3*Math.cos(t*.7+i*2)];
      at=[at[0]+sd*(122+5*Math.sin(k.seed*3+sd))*part,mix(at[1],CY+k.plate*(.64+.03*Math.sin(k.seed+sd)),part)];
      const to=[n[0]+k.home[0]*f,n[1]+k.home[1]*f];at=p>3?mix2(at,to,gather):at;
      const lean=sd*Math.atan2(k.plate*.62,150)*part*.8;
      return{seed:k.seed,t,L:k.L*(1-.06*part),cu:k.cu,W,sd,cond:q.cond,rep:pair,off:3.7,
        rot:mix(mix(k.rot,0,line)+lean,k.rot,gather)+jig[2]+sway*.06*Math.sin(t*.6+i)+line*(1-part)*.035*Math.sin(t*1.1+i*3)+sd*.09*Math.sin(k.seed*5)*pull*(1-gather),
        bend:mix(-.17+.03*Math.sin(t*1.2+i)*(1-part),.86+.1*Math.sin(k.seed*2+sd),pull)*(1-.75*gather),curve:.4,at,z:.95*Math.sin(k.seed*2+t*.22)*(1-.7*line*(1-gather)),
        loose:p>3?[n[0]+k.home[0]*f,n[1]+k.home[1]*f,k.loose*f]:[home[0],home[1],k.loose]};});});
  q.pts=q.chr.map(a=>a.map(K.strandPoints));
  q.mid=q.pts.map((a,i)=>a.map(s=>K.centromere(s,CHR[i].cu)));
  q.shape=K.animalOutline({x:CX,y:CY,d:q.d,r:q.r,soft:q.soft,t,rough:q.rough,bridge:q.bridge,bleb:q.bleb});
  q.arrive=win(p,3.1,3.6);q.plate=clamp((p-3.42)/.44);q.plate=q.plate*q.plate*(3-2*q.plate);
  q.split=plant?q.plate>=1:q.shape.split;q.apart=p>2.1;
  return q;}

// ── painting ───────────────────────────────────────────────────────────────
// Organelles sit near the cell edge, clear of nucleus and spindle; each half keeps its own when the cell divides.
const PARTS={animal:[['mito',-108,-97,.7,-42,-94,-.35],['mito',-92,116,-.6,58,96,-.5],['mito',-144,52,1.3,-92,52,1],['vac',-64,-138,0,64,-92,0],['vac',-128,86,0,-36,102,0],['mito',112,-92,-.7,42,-94,.35],['mito',96,113,.5,-56,98,.4],['mito',146,54,-1.2,93,52,-1],['vac',62,136,0,36,102,0],['vac',140,-60,0,82,-60,0]],
  plant:[['vac',-168,-112,0,-62,-118,0],['vac',-172,116,0,-60,122,0],['mito',-104,-136,.1,34,-134,.2],['mito',-112,134,-.1,38,132,-.1],['mito',-180,50,1.5,-78,74,1.2],['vac',168,-116,0,62,-116,0],['vac',170,114,0,62,120,0],['mito',104,-138,-.1,-34,-134,-.2],['mito',114,134,.1,-36,134,.1],['mito',180,-46,1.5,78,-76,1.2]]};
function organelles(c,q,B){
  const {p,t}=q,go=win(p,2.9,3.6),lobe=q.plant?1:q.r/185*mix(1,.82,clamp(q.d/100)*clamp(q.soft/.42)),dd=q.plant?0:q.d,snug=mix(1,.86,clamp(q.soft/.42));
  PARTS[q.plant?'plant':'animal'].forEach(([kind,x,y,r,dx,dy,dr],i)=>{const j=x<0?0:1,ce=q.cell[j],wx=2.2*Math.sin(t*.5+i*1.7),wy=2.2*Math.cos(t*.43+i*2.3),vs=q.plant&&kind==='vac'?1.35:1;
    let at=q.plant?mix2([CX+x,CY+y],[ce[0]+dx,ce[1]+dy],go):[CX+(j?dd:-dd)+mix(x*lobe,dx*snug,go),CY+mix(y*lobe,dy*snug,go)],rot=mix(r,dr,go);
    if(p>4){if(j)return B.organelle(c,kind,ce[0]+dx+wx,ce[1]+dy+wy,rot,vs,q.fade[1]);at=mix2([ce[0]+dx,ce[1]+dy],[CX+x,CY+y],q.next);rot=mix(dr,r,q.next);}
    B.organelle(c,kind,at[0]+wx,at[1]+wy,rot,vs);});
  // the growing daughter makes new organelles for its other half
  if(p>4)PARTS[q.plant?'plant':'animal'].forEach(([kind,x,y,r],i)=>{if(x>0)B.organelle(c,kind,CX+x+2.2*Math.sin(t*.5+i*1.7),CY+y+2.2*Math.cos(t*.43+i*2.3),r,(q.plant&&kind==='vac'?1.35:1)*win(p,4.55,5));});
  c.save();if(q.plant){c.beginPath();if(p>4){const w=mix(215,430,q.next);c.rect(q.cell[0][0]-w/2+14,CY-161,w-28,322);c.rect(q.cell[1][0]-93,CY-161,186,322);}else c.rect(CX-201,CY-161,402,322);c.clip();}
  else{c.beginPath();const rings=p>4?q.rings:q.shape.rings;rings.forEach(r=>r.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1])));c.clip();}
  for(let i=0;i<70;i++){const a=rnd(i)*TAU,m=.55+.45*Math.sqrt(rnd(i+90)),x=Math.cos(a)*m*(q.plant?205:182),y=Math.sin(a)*m*(q.plant?200:182),h=x<0?-1:1;
    B.organelle(c,'dot',CX+x*(q.plant?1:mix(lobe,1,q.next))+h*(q.plant?0:dd*(1-q.next))+1.5*Math.sin(t*.4+i),CY+y*(q.plant?1:mix(lobe,1,q.next))+1.5*Math.cos(t*.5+i));}
  c.restore();}
function cells(c,q,B){const t=q.t;
  if(q.plant){const h=350;
    if(q.p<=4)B.plantCell(c,CX-215,CY-h/2,430,h);
    else{if(q.fade[1]>0)B.plantCell(c,q.cell[1][0]-107.5,CY-h/2,215,h,{alpha:q.fade[1],corner:[4,26]});const w=mix(215,430,q.next);B.plantCell(c,q.cell[0][0]-w/2,CY-h/2,w,h,{corner:[26,mix(4,26,q.next)]});}
  }else if(q.p<=4)q.shape.rings.forEach(r=>B.animalCell(c,r));
  else{const a=K.animalOutline({x:q.cell[0][0],y:CY,r:mix(137,185,q.next),t,rough:q.rough}),b=K.animalOutline({x:q.cell[1][0],y:CY,r:137,t,rough:q.rough});q.rings=[...a.rings,...b.rings];
    if(q.fade[1]>0)B.animalCell(c,b.rings[0],{alpha:q.fade[1]});B.animalCell(c,a.rings[0]);}}
function chromosomes(c,q,B){
  q.pts.forEach((pair,i)=>{const k=CHR[i],o={color:k.col,W,cu:k.cu,cond:q.cond};
    pair.forEach((pts,j)=>{if(j&&q.rep===0&&q.p<2)return;c.save();c.globalAlpha*=q.fade[j];B.strand(c,pts,{...o,z:q.chr[i][j].z});c.restore();});});}
function kinetochores(q){return q.pts.map((pair,i)=>pair.map((pts,j)=>{const m=q.mid[i][j],o=q.chr[i][j],h=j?1:-1;return[m[0]+h*W*.3*Math.cos(o.rot),m[1]-h*W*.3*Math.sin(o.rot)];}));}
function paintCell(c,q,B){
  const {p,t}=q;cells(c,q,B);organelles(c,q,B);
  if(p<2)B.envelope(c,CX,CY,RN,q.env,t);
  if(p>3)q.nuc.forEach((n,j)=>{c.save();c.globalAlpha*=q.fade[j];B.envelope(c,n[0],n[1],q.nr[j],q.env2,t,{spread:16});c.restore();});
  const kin=kinetochores(q);
  if(q.grow>0&&q.hold>0){const links=[];kin.forEach(a=>a.forEach((to,j)=>links.push({pole:j,to})));B.spindle(c,{poles:q.poles,links,grow:q.grow,hold:q.hold,free:win(p,1.5,2),spread:q.plant?150:128,broad:q.plant,t});}
  if(!q.plant)q.poles.forEach(([x,y],j)=>{if(p>4)c.save(),c.globalAlpha*=q.fade[j];B.centrosome(c,x,y,j?-.5:.4);if(p>4)c.restore();});
  if(q.plant&&p<=4)B.cellPlate(c,CX,CY,175,q.arrive,q.plate,t);
  chromosomes(c,q,B);
  const hold=win(p,1.5,1.62)*(1-win(p,3.02,3.12));if(hold>0)kin.forEach(a=>a.forEach(v=>B.attachment(c,v,hold)));
}
// Drawn over either view: the middle line and the arrows that show where the membrane moves.
function marks(c,q){const {p,t}=q;
  const eq=during(p,1.45,2.12,.12)*.5;if(eq>0){c.save();c.setLineDash([9,9]);c.strokeStyle=rgba(C.yellow,eq);c.lineWidth=2;c.beginPath();c.moveTo(CX,CY-168);c.lineTo(CX,CY+168);c.stroke();c.restore();}
  if(!q.plant){const a=during(p,3.3,3.7,.05);if(a>0){const y=q.shape.waist,b=5*Math.sin(t*4);[-1,1].forEach(h=>K.arrow(c,[CX,CY+h*(y+62+b)],[CX,CY+h*(y+14+b)],C.orange,5,a));}}}
// The window follows the long pink chromosome: one loose thread → two identical ones, still joined → coils up into an X.
function lens(c,q,B){
  if(q.lens<=.001)return;const k=CHR[0],{p,t,rep}=q,to=[572,246],R=106,from=[CX+q.pan+k.home[0]+6,CY+k.home[1]];
  const scene=cc=>{
    const o={seed:1,t,simple:true,loose:[0,-6,110],at:[0,-8],rot:.1+.02*Math.sin(t*.7),L:142,cu:k.cu,W:25,cond:q.cond,rep,bend:-.2,gap:9,off:10,curve:.2};
    const pts=[-1,1].map(sd=>K.strandPoints({...o,sd}));pts.forEach(v=>B.strand(cc,v,{color:k.col,W:25,cu:k.cu,cond:q.cond,thin:7}));
    if(rep>.01&&rep<.99)K.ORIGINS.forEach(u0=>[-1,1].forEach(h=>{const u=u0+h*(K.forkReach(rep)-.02),near=h*(u0-.5)<0;if(u<.01||u>.99||(near&&h*(u-.5)>-.012))return;const a=pts[0][Math.round(u*110)];cc.save();const g=cc.createRadialGradient(a[0],a[1],1,a[0],a[1],17);g.addColorStop(0,'rgba(253,224,71,.95)');g.addColorStop(1,'rgba(253,224,71,0)');cc.fillStyle=g;cc.beginPath();cc.arc(a[0],a[1],17,0,TAU);cc.fill();cc.restore();}));
    const a=win(p,.47,.53);if(a>0)B.attachment(cc,K.centromere(pts[0],k.cu).map((v,i)=>(v+K.centromere(pts[1],k.cu)[i])/2),a,6);};
  K.magnifier(c,from,30,to,R,q.lens,cc=>B.film?K.shoot(cc,'lens',[-R,-R,2*R,2*R],scene):scene(cc),B.film?{glass:['#10231c','#081510']}:{});
  const a=clamp((q.lens-.85)/.15),x=to[0];
  K.text(c,P('放大其中一條','Zoom: one thread'),x,to[1]-R-16,{align:'center',color:C.yellow,alpha:a});
  const say=(t0,t1,s)=>K.text(c,s,x,to[1]+R+36,{align:'center',alpha:a*during(p,t0,t1,.02)});
  say(-1,.12,P('1 條細絲','1 loose thread'));say(.12,.47,P('複製中……','Copying…'));say(.47,.6,P('相同的 2 份，相連','2 copies, joined'));
  say(.6,.93,P('濃縮變粗中……','Condensing…'));say(.93,2,P('仍是 1 條，有 2 份','Still one (2 copies)'));
  K.label(c,P('白點＝中節','Dot = centromere'),x,to[1]+R+56,{align:'center',alpha:a*during(p,.5,2,.03)});}

// ── words ──────────────────────────────────────────────────────────────────
const TOP=26,LOW=467,LEFT=30,RIGHT=674;
function labels(c,q){
  const {p,plant}=q,E=Math.PI/180,L=(txt,x,y,anchor,a,b,o={})=>{const alpha=during(p,a,b);if(alpha>0)K.label(c,txt,x,y,{anchor:typeof anchor==='function'?anchor():anchor,alpha,...o});};
  const px=q.pan,onRing=(n,r,deg)=>[n[0]+r*Math.cos(deg*E),n[1]+r*Math.sin(deg*E)],right={align:'right'};
  const extreme=(pts,fx,fy)=>pts.reduce((m,v)=>v[0]*fx+v[1]*fy>m[0]*fx+m[1]*fy?v:m);
  // 0 parent cell (still valid while the magnifier opens)
  L(plant?P('細胞壁','Cell wall'):P('細胞膜','Cell membrane'),LEFT,TOP,plant?[CX-170,CY-172]:()=>{const v=extreme(q.shape.rings[0],-.62,-.79);return[v[0]+px,v[1]];},-1,.08,{color:plant?C.wall:C.membrane});
  L(P('核膜','Nuclear envelope'),RIGHT,TOP,onRing([CX,CY],RN+3,-42),-1,.08,{...right,color:C.envelope});
  L(P('細胞質','Cytoplasm'),RIGHT,LOW,()=>plant?[CX+168,CY+84]:[CX+124,CY+92],-1,.08,{...right,color:C.muted});
  L(P('鬆散的 DNA','Loose DNA'),LEFT,LOW,()=>{const v=extreme(q.pts[1][0],-.75,.65);return[v[0]+px,v[1]];},-1,.05,{color:C.cyan});
  // 1 copying, condensing: envelope is still there
  L(P('核膜還在','Envelope intact'),LEFT,TOP,()=>[...onRing([CX+px,CY],RN+3,-128)],.14,1.07,{color:C.envelope});
  // 2 envelope breaks, spindle forms, single file
  L(P('核膜分解成小片','Envelope breaks'),LEFT,TOP,onRing([CX,CY],RN+18,-140),1.17,1.37,{color:C.envelope});
  L(plant?P('這端沒有中心體','No centrosome'):P('中心體','Centrosome'),LEFT,TOP,()=>[q.poles[0][0]-(plant?3:4),q.poles[0][1]-(plant?10:14)],1.5,2.1,{color:'#ffc98f'});
  L(P('紡錘絲','Spindle fibres'),RIGHT,TOP,()=>{const u=.42,a=q.poles[1],b=q.mid[0][1];return[mix(a[0],b[0],u)+5,mix(a[1],b[1],u)-9];},1.56,2.1,{...right,color:C.fibre});
  L(P('排成一列','Single file'),LEFT,LOW,()=>{const v=extreme(q.pts[2][0],-.3,1);return[v[0]-3,v[1]+8];},1.88,2.1);
  L(P('紡錘絲接在中節','Fibres hold the centromere'),RIGHT,LOW,()=>{const m=q.mid[2][1];return[m[0]+13,m[1]+3];},1.88,2.1,{...right,color:C.fibre});
  // 3 apart
  L(P('中節在前','Centromere leads'),LEFT,TOP,()=>{const m=q.mid[0][0];return[m[0]-9,m[1]-5];},2.34,3.09);
  L(P('紡錘絲變短','Fibres shorten'),RIGHT,TOP,()=>{const a=q.poles[1],b=q.mid[0][1];return[mix(a[0],b[0],.5)+3,mix(a[1],b[1],.5)-6];},2.34,3.09,{...right,color:C.fibre});
  // 4 two cells
  L(P('核膜重新形成','Envelope returns'),LEFT,TOP,()=>onRing(q.nuc[0],q.nr[0]+4,-112),3.5,3.88,{color:C.envelope});
  L(P('染色體鬆開','DNA loosens'),RIGHT,TOP,()=>extreme(q.pts[0][1],.2,-1),3.5,3.88,{...right,color:C.pink});
  if(plant){L(P('細胞板','Cell plate'),CX,LOW,()=>[CX,CY+Math.max(24,q.plate*160)],3.5,3.9,{align:'center',color:C.wall});L(P('新的細胞壁','New cell wall'),LEFT,TOP,[CX,CY-166],3.94,4.07,{color:C.wall});}
  else L(P('細胞膜向內凹','Membrane pinches in'),CX,LOW,null,3.34,3.68,{align:'center',color:C.orange});
  if(!plant)L(P('只剩細細的連結','Only a thin bridge'),CX,LOW,()=>[CX,CY+q.shape.waist+3],3.71,3.9,{align:'center',color:C.orange});
  const ends=Math.max(during(p,2.34,3.09),during(p,3.94,4.07));
  if(ends>0)q.nuc.forEach((n,j)=>K.label(c,P('4 條','4 chromosomes'),n[0]+(j?24:-24),LOW,{align:'center',alpha:ends}));
}
const SAY=[
  [-1,.05,P('母細胞的核膜裡，DNA 是鬆散的細絲，\n還看不到一條一條的染色體。','Inside the nucleus, DNA is loose threads.\nSeparate chromosomes cannot be seen yet.')],
  [.05,.5,P('DNA 還鬆散的時候就先複製：\n一條細絲變成相同的兩份，在中節相連。','DNA copies while it is still loose: one thread becomes\ntwo identical copies, joined at the centromere.')],
  [.5,1.02,P('複製完，細絲再濃縮變粗，看得見染色體了。\n每條都是相同的兩份連在一起，所以像 X 形。','Then the threads condense and chromosomes can be seen.\nEach is two identical copies joined together: an X shape.')],
  [1.02,1.5,P('核膜分解成小片、消失；\n紡錘絲從細胞兩端伸出來，去接住染色體。','The nuclear envelope breaks into pieces and disappears.\nSpindle fibres grow from both ends to catch chromosomes.')],
  [1.5,2.04,P('紡錘絲接到中節，把染色體推推拉拉，\n最後在中央排成一列，兩份各連到不同端。','Fibres tug the chromosomes into single file at the middle.\nThe two copies of each are held from opposite ends.')],
  [2.04,3.03,P('相同的兩份突然分開，各自成為一條染色體。\n紡錘絲變短，中節在前，把它們拉向兩端。','The two copies suddenly part; each is now a chromosome.\nFibres shorten and pull them to the ends, centromere first.')],
  [3.03,3.3,P('染色體到達兩端後慢慢鬆開，\n核膜重新形成，紡錘絲消失。','At the ends the chromosomes loosen, nuclear envelopes\nform again, and the spindle disappears.')],
  [3.3,3.94,P('細胞膜從外往內凹，中間越來越細，\n最後斷開，分成兩個細胞。','The membrane pinches inward until only a thin bridge\nis left. It breaks, and there are two cells.'),P('細胞壁不會凹陷：小泡在中央聚成細胞板，\n往外長到舊細胞壁，隔成兩個細胞。','The wall cannot pinch: small sacs gather as a cell plate,\nwhich grows out to the old walls and makes two cells.')],
  [3.94,4.06,P('兩個子細胞各有 4 條染色體，\n數目和遺傳資料都和母細胞相同。','Each daughter cell has 4 chromosomes: the same number\nand the same information as the parent cell.')],
  [4.06,9,P('子細胞長大後，也能再當母細胞，\n重新複製，再分裂一次。','A daughter cell grows and can become a parent cell:\nit copies its DNA and divides again.')]];
function sentence(c,q,rush){
  if(rush)return K.rushNote(c,rush);
  const r=SAY.find(v=>q.p>=v[0]&&q.p<v[1]);K.lines(c,q.plant&&r[3]?r[3]:r[2],CX,557);}

// ── right column: where we are, how many chromosomes, the real thing ───────
function count(q){
  const {p}=q;
  if(p>4.5)return[P('1 個細胞：4 條','1 cell: 4'),P('（看其中一個）','(one daughter)')];
  if(q.split)return[P('2 個細胞：各 4 條','2 cells: 4 each'),P('和母細胞相同','Same as parent')];
  if(q.apart)return[P('兩端各 4 條','4 at each end'),P('（合計 8 條）','(8 in all)')];
  if(q.rep>=1)return[P('1 個細胞：4 條','1 cell: 4'),P('每條含相同的 2 份','Each has 2 copies')];
  if(q.rep>0)return[P('1 個細胞：4 條','1 cell: 4'),P('正在複製','Copying now')];
  return[P('1 個細胞：4 條','1 cell: 4'),P('（2 對）','(2 pairs)')];}
function tally(c,q){
  const x=VIEW.col+16,y=318,w=VIEW.cw-32,h=60,u=win(q.p,2.08,2.4)*(1-win(q.p,4.45,4.9)),gone=1-win(q.p,4.1,4.4),D=K.D,box=(a,b,al)=>{if(al<=0)return;c.save();c.globalAlpha*=al;D.round(c,a,y,b,h,10,'rgba(11,26,21,.55)',C.edge);c.restore();};
  box(x,w,1-u);box(x,w/2-3,u);box(x+w/2+3,w/2-3,q.p>4?gone:u);
  CHR.forEach((k,i)=>[-1,1].forEach((sd,j)=>{const wide=x+w/2+(i-1.5)*52,half=x+(j?w*.75+2:w*.25-2)+(i-1.5)*24,cx=mix(wide,half,u),s=mix(.5,.44,u),a=j&&q.p>4?gone:1;
    const o={...q.chr[i][j],simple:false,L:k.L*s,W:6.4,at:[cx,y+h/2+(k.cu-.5)*k.L*s],rot:0,loose:[cx,y+h/2,mix(18,11,u)*(k.L>70?1:.8)],off:1.9,bend:mix(-.16,0,u),gap:2.7,N:30,curve:0};
    c.save();c.globalAlpha*=a;K.strand(c,K.strandPoints(o),{color:k.col,W:6.4,cu:k.cu,cond:q.cond,thin:2,bands:[]});c.restore();}));}
const PHOTO='assets/biology/ch7_reproduction_1009_v1/Im11.png';let photo=null;
function side(c,q,show){
  const x=VIEW.col,w=VIEW.cw,m=x+w/2,mid={align:'center'};K.panel(c,x,16,w,568);
  K.text(c,P('細胞分裂（有絲分裂）','Cell division (mitosis)'),m,45,{...mid,color:C.yellow});K.stageList(c,NAMES,show,57);
  const [a,b]=count(q);K.text(c,P('染色體數目','Chromosomes'),m,249,{...mid,color:C.muted});K.text(c,a,m,278,{...mid,color:C.yellow});K.text(c,b,m,307,mid);tally(c,q);
  if(q.plant){   // the micrograph shows a plant (onion root tip), so it belongs to the plant cell only
    if(!photo){photo=new Image();photo.onload=()=>window.LivingBook.draw();photo.src=PHOTO;}
    if(photo.complete&&photo.naturalWidth){c.save();c.beginPath();c.roundRect(x+16,390,w-32,120,10);c.clip();c.drawImage(photo,0,150,650,355,x+16,390,w-32,120);c.restore();K.D.round(c,x+16,390,w-32,120,10,null,C.edge);}
    K.text(c,P('真實照片：洋蔥根尖','Real photo: onion root'),m,536,{...mid,color:C.muted});
  }else{
    [[C.pink,P('來自一個親代','From one parent')],[C.cyan,P('來自另一個親代','From the other')]].forEach(([col,p],i)=>{const y=413+i*30;K.strand(c,[0,1,2,3,4].map(n=>[x+36,y-17+n*4.5]),{color:col,W:8,cu:.5,cond:1,bands:[]});K.text(c,p,x+54,y);});
    K.D.line(c,[[x+18,456],[x+w-18,456]],C.edge,2);
    // Real durations of a typical animal cell, so that nobody takes the seconds on screen for the real ones.
    K.text(c,P('真正的細胞：','In a real cell:'),m,482,{...mid,color:C.muted});K.text(c,P('複製要好幾個小時','copying takes hours'),m,509,{...mid,color:q.p>.05&&q.p<1.02?C.yellow:C.muted});K.text(c,P('分裂大約 1 小時','dividing: about 1 hour'),m,536,{...mid,color:q.p>=1.02&&q.p<4?C.yellow:C.muted});}
  K.text(c,P('複製一次、分裂一次','1 copy, 1 division'),m,568,mid);}

function draw(c,s,t){
  const k=K.clock(s,t,TIME),q=pose(k.p,s.cell==='plant',t);s.shown=k.show;s.p=k.p;
  K.stage(c,{film:s.view!=='diagram',t,pan:q.pan,scene:(g,B)=>paintCell(g,q,B),marks:B=>{marks(c,q);lens(c,q,B);if(!k.rush)labels(c,q);}});
  sentence(c,q,k.rush);side(c,q,k.show);}
// Choosing a stage plays from the very moment on screen; changing the cell type replays the current stage.
function act(s,key,v){
  if(key==='view')s.view=v;
  else if(key==='cell'){s.cell=v;if(s.stage>0){s.fromP=s.stage-1;s.start=s.elapsed;}}
  else{s.fromP=s.p??0;s[key]=v;s.start=s.elapsed;}
  if(key!=='view')s.running=true;}
window.CellDivisionMitosis={draw,act,names:NAMES,pose};
})();
