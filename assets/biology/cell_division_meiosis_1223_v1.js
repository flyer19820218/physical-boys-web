/* Meiosis, 減數分裂, animation (tab “複製一回，分兩回”) · 2026-12-23. Needs cell_division_kit_1223_v1.js.
 * One number p runs the whole story: 0 母細胞 → 1 複製一次 → 2 同源染色體並排 → 3 第一次分裂 → 4 排在中央 → 5 第二次分裂 → 6 四個子細胞.
 * Every structure is a smooth function of p. draw(c,s,t) keeps no state of its own; it only reports s.shown and s.p.
 * s.view: 'film' imitates a time-lapse recording (labelled as simulated), 'diagram' is the drawn version; both show the same moment.
 * Science checked against OpenStax Biology 2e, 11.1: one replication; pairs at the first equator, both sisters of a homologue held from one pole;
 * homologues part first, sister chromatids second. s.assort turns the short pair; s.cross (default off) exchanges ends between non-sister chromatids.
 */
(()=>{'use strict';
const K=window.CellDivisionKit,{P,C,TAU,clamp,mix,mix2,win,snap,jostle,during,rnd,rgba,VIEW}=K;
const NAMES=[P('母細胞','Parent cell'),P('複製一次','Copy once'),P('同源染色體並排','Pairs line up'),P('第一次分裂','First division'),P('排在中央','Line up'),P('第二次分裂','Second division'),P('四個子細胞','Four daughters')];
const CX=VIEW.cx,CY=VIEW.cy,W=15,RN=98,R4=55,PAN=-112,HALF=150,QUART=103,SIDE=17,PURPLE='#c4a5ff';
// hs: place inside the pair (pink −1, cyan +1). plate: first equator. rest: in the half cell. row: second equator. last: in the final nucleus. cut: where ends are exchanged.
const LONG={L:78,cu:.42,loose:50,pair:[-14,-40],plate:-62,rest:[-14,-42],row:-40,last:[-15,-11],spin:.6,cut:.7};
const SHORT={L:50,cu:.5,loose:39,pair:[16,50],plate:64,rest:[16,46],row:49,last:[21,19],spin:-.7,cut:.62};
const CHR=[{...LONG,col:C.pink,hs:-1,seed:1.3,home:[-40,-37],rot:-.8},{...LONG,col:C.cyan,hs:1,seed:2.9,home:[36,-31],rot:.9},
  {...SHORT,col:C.pink,hs:-1,seed:4.1,home:[-42,44],rot:.75},{...SHORT,col:C.cyan,hs:1,seed:5.7,home:[37,48],rot:-.9}];
const isShort=k=>k>1,sideOf=(k,assort)=>CHR[k].hs*(isShort(k)&&assort?-1:1);        // which half cell a homologue goes to
const inner=k=>CHR[k].hs<0?1:-1;                                                    // the sister that lies next to the partner
const tint=(k,sd,cross)=>cross&&sd===inner(k)?u=>u<Math.round(CHR[k].cut*110)/110?CHR[k].col:CHR[k^1].col:CHR[k].col;

// ── time → p ───────────────────────────────────────────────────────────────
const TIME={move:[8,11,7,6,4.6,7],hold:[2.4,2,3,2.6,2.6,1.4,5],close:2.4,last:6};

// ── p → where everything is ────────────────────────────────────────────────
function pose(p,assort,cross,t){
  const q={p,assort,cross,t},down=win(p,5.08,5.68);
  q.rep=clamp((p-.1)/.37);q.cond=win(p,.53,.95)*(1-down);q.pan=PAN*(win(p,0,.1)-win(p,1.54,1.68));q.lens=win(p,.03,.13)-win(p,1.52,1.62);
  q.pair=win(p,1.03,1.21);q.swap=cross?clamp((p-1.27)/.17):0;q.env=p<2.5?1-win(p,1.52,1.74):0;q.env4=win(p,5.22,5.7);
  q.grow=[win(p,1.62,1.86),win(p,3.3,3.62)];q.hold=[1-win(p,2.56,2.78),1-win(p,5.02,5.3)];
  // outlines: first one cell pinching across, then two cells each pinching the other way
  const a1=win(p,2.1,2.6),b1=win(p,2.44,2.9),a2=win(p,4.14,4.92),b2=win(p,5.06,5.86);
  q.r1=mix(mix(185,162,a1),137,b1);q.d1=mix(mix(12*win(p,1.7,2),98,a1),HALF,b1);q.soft1=.42*(1-win(p,2.7,2.9))+.0005;
  q.r2=mix(mix(137,120,a2),95,b2);q.d2=mix(mix(6*win(p,3.6,4),70,a2),QUART,b2);q.soft2=.42*win(p,3.5,4)*(1-win(p,5.6,5.86))+.0005;
  // spread out and uneven → rounds up → each waist closes to a thin bridge, which then breaks
  q.rough=2+7*(1-win(p,1.1,1.6))+3*win(p,5.9,6);q.bleb1=9*win(p,2.15,2.45)*(1-win(p,2.8,3));q.bleb2=6*win(p,4.2,4.6)*(1-win(p,5.7,5.95));
  q.shapes=p<3?[K.animalOutline({x:CX,y:CY,d:q.d1,r:q.r1,soft:q.soft1,t,rough:q.rough,bridge:p>2.4?8*(1-win(p,2.74,2.95)):0,bleb:q.bleb1})]:
    [-1,1].map(h=>K.animalOutline({x:CX+h*HALF,y:CY,d:q.d2,r:q.r2,soft:q.soft2,t,rot:Math.PI/2,rough:q.rough,bridge:p>5?6*(1-win(p,5.66,5.9)):0,bleb:q.bleb2}));
  q.rings=q.shapes.flatMap(s=>s.rings);q.split1=p>=3||q.shapes[0].split;q.split2=p>=3&&q.shapes[0].split;
  q.half=[-1,1].map(h=>[CX+h*HALF,CY]);q.nucY=mix(86,QUART,win(p,5.05,5.85));
  // four poles, [half][up,down]; before p = 3 the two of a half are one
  const sp=win(p,1.52,1.8),out=win(p,1.76,1.96);
  q.poles=[-1,1].map(h=>[-1,1].map(v=>{
    const a0=-Math.PI/2+h*.2*win(p,.2,.48),a=mix(a0,h<0?-Math.PI:0,sp),R=mix(RN+17,150,out);
    const first=[CX+R*Math.cos(a)+h*26*win(p,2.1,2.62),CY+R*Math.sin(a)];if(p<=2.55)return first;
    const c0=q.half[h<0?0:1],ang=mix(.2*win(p,3.02,3.14),Math.PI/2,win(p,3.12,3.46)),rad=mix(mix(26,110,win(p,2.55,2.92)),102,win(p,3.2,3.5));
    const y=v*Math.sin(ang)*rad+v*(20*a2+58*win(p,5.08,5.6));
    return[c0[0]+h*Math.cos(ang)*rad,c0[1]+y];}));
  // chromosomes
  q.chr=CHR.map((k,i)=>{
    const h=sideOf(i,assort),flip=isShort(i)&&assort?Math.PI:0,turn=flip*win(p,1.72,1.93),line=win(p,1.76+[.03,0][i>>1],1.92+[0,.05][i>>1]),jig=jostle(p,1.66,2,1.7+(i>>1)*2.2),jig2=jostle(p,3.4,4,k.seed);
    const lag=[0,.035][i>>1]+(k.hs>0?.012:0),part=.78*snap(p,2.05+lag,2.42)+.22*win(p,2.35,2.75),pull=snap(p,2.05+lag,2.2)*(1-win(p,2.55,2.85)),settle=win(p,2.58,2.96),row=win(p,3.52+.05*rnd(i+3),3.92),s2=4.05+[.0,.03,.045,.015][i],part2=.8*snap(p,s2,4.5)+.2*win(p,4.4,4.95),pull2=snap(p,s2,4.24),g2=win(p,5.02,5.45);
    const pc=[mix(k.pair[0],0,line),mix(k.pair[1],k.plate,win(p,1.56,1.76))],sway=.5*(win(p,.5,1)-line)+.35*win(p,2.8,3)*(1-row);
    let at=mix2(k.home,[pc[0]+k.hs*SIDE*Math.cos(turn+jig[2]),pc[1]-k.hs*SIDE*Math.sin(turn+jig[2])],q.pair),rot=mix(k.rot,0,q.pair)+turn+jig[2];
    at=[mix(at[0],h*124,part),mix(at[1],k.plate*.72,part)];
    at=mix2(at,[h*HALF+k.rest[0],k.rest[1]],settle);
    at=[mix(at[0],h*HALF+k.row,win(p,3.3,3.62)),mix(at[1],0,row)];rot=mix(rot,Math.PI/2,row);
    // a pair is tugged as one; later each chromosome is tugged on its own
    at=[CX+at[0]+jig[0]+jig2[0]*.55+sway*4*Math.sin(t*.8+i)+line*(1-part)*2.4*Math.sin(t*(1.3+.3*(i>>1))+(i>>1)*2),CY+at[1]+jig[1]*.7+jig2[1]+sway*4*Math.cos(t*.7+i*2)+row*(1-part2)*2.2*Math.sin(t*(1.3+.15*i)+i*2)];
    rot+=jig2[2]*.8+line*(1-part)*.03*Math.sin(t*1.1+(i>>1)*3)+h*.1*Math.sin(k.seed*4)*pull+row*(1-part2)*.04*Math.sin(t*1.05+i*3);
    return[-1,1].map(sd=>{
      const v=-sd,n=[CX+h*HALF,CY+v*q.nucY],to=[n[0]+k.last[0],n[1]+k.last[1]];                       // sister +1 goes up, −1 goes down
      let a=[mix(at[0],CX+h*HALF+k.row*.68,part2),at[1]+v*(84+4*Math.sin(k.seed*3+sd))*part2];a=p>5?mix2(a,to,g2):a;
      return{seed:k.seed,t,L:k.L*(1-.06*part2),cu:k.cu,W,sd,cond:q.cond,rep:clamp(q.rep)*(1-win(p,4.1,4.8)),off:3.7,at:a,
        rot:mix(rot,k.spin,g2)+sway*.05*Math.sin(t*.6+i),bend:mix(mix(-.17,-.05,q.pair*(1-part)),.84+.1*Math.sin(k.seed*2+sd),pull2)*(1-.75*g2),
        sweep:-h*Math.cos(rot)*.62*pull,curve:.4*(1-q.pair*(1-part)),z:.9*Math.sin((i>>1)*2.4+1+t*.22)*(1-.6*line),
        loose:p>5?[to[0],to[1],k.loose*.62]:[CX+k.home[0],CY+k.home[1],k.loose]};});});
  q.pts=q.chr.map(a=>a.map(K.strandPoints));q.mid=q.pts.map((a,i)=>a.map(s=>K.centromere(s,CHR[i].cu)));
  q.apart1=p>2.16;q.apart2=p>4.14;return q;}

// ── painting ───────────────────────────────────────────────────────────────
// [kind, place in the parent, turn, place in the half cell, turn, place in the final cell, turn]; the signs of x and of half-cell y pick its cells.
const PARTS=[['mito',-108,-97,.7,-84,-70,-.7,-70,-26,1.3],['vac',-64,-138,0,82,-72,0,64,-40,0],['mito',-92,116,-.6,78,80,-.7,66,38,-1],['mito',-144,52,1.3,-117,18,1.4,-72,20,1.3],['vac',-128,86,0,-82,78,0,-38,68,0],
  ['mito',112,-92,-.7,84,-70,.7,68,-32,-1.2],['mito',96,113,.5,-78,80,.7,-66,38,1],['mito',146,54,-1.2,117,18,-1.4,72,20,-1.3],['vac',62,136,0,80,80,0,36,68,0],['vac',140,-60,0,-82,-72,0,-64,-38,0]];
function organelles(c,q,B){
  const {p,t}=q,g1=win(p,2.4,2.9),g2=win(p,4.5,5.5),l1=q.r1/185*mix(1,.82,clamp(q.d1/100)*clamp(q.soft1/.42)),s1=mix(1,.86,clamp(q.soft1/.42)),l2=q.r2/137*mix(1,.86,clamp(q.d2/70)*clamp(q.soft2/.42));
  PARTS.forEach(([kind,x,y,r,hx,hy,hr,fx,fy,fr],i)=>{const h=x<0?-1:1,v=hy<0?-1:1,wx=2*Math.sin(t*.5+i*1.7),wy=2*Math.cos(t*.43+i*2.3);
    const a=[CX+h*q.d1+mix(x*l1,hx*s1,g1),CY+mix(y*l1,hy*s1,g1)],b=[CX+h*HALF+mix(hx*l2,fx,g2),CY+v*q.d2+mix(hy*l2,fy,g2)];
    const at=p<3?a:b;B.organelle(c,kind,at[0]+wx,at[1]+wy,p<3?mix(r,hr,g1):mix(hr,fr,g2),mix(1,.86,g2));});
  c.save();c.beginPath();q.rings.forEach(r=>r.forEach((v,i)=>i?c.lineTo(v[0],v[1]):c.moveTo(v[0],v[1])));c.clip();
  for(let i=0;i<76;i++){const a=rnd(i)*TAU,m=.5+.5*Math.sqrt(rnd(i+90)),x=Math.cos(a)*m,y=Math.sin(a)*m,h=x<0?-1:1,v=y<0?-1:1,r=(p<3?q.r1:q.r2)*.98,d2=p<3?0:q.d2;
    B.organelle(c,'dot',CX+x*r+h*q.d1+1.5*Math.sin(t*.4+i),CY+y*r+v*d2+1.5*Math.cos(t*.5+i));}
  c.restore();}
function chromosomes(c,q,B){
  const one=(i,j)=>B.strand(c,q.pts[i][j],{color:q.swap>=1?tint(i,j?1:-1,true):CHR[i].col,W,cu:CHR[i].cu,cond:q.cond,z:q.chr[i][0].z});
  [0,2].forEach(i=>{ // each homologous pair: outer sisters, then the two neighbours that may trade ends
    one(i,0);one(i+1,q.rep===0?0:1);
    if(q.rep===0)return;
    B.swapEnds(c,q.pts[i][1],q.pts[i+1][0],CHR[i].cut,q.swap,CHR[i].col,CHR[i+1].col,{W,cu:CHR[i].cu,cond:q.cond,z:q.chr[i][0].z});});}
// Where fibres hold on. First division: both sisters of a homologue on the side of one pole. Second: one sister to each pole.
function links(q){
  const a=[],b=[];q.mid.forEach((m,i)=>{const h=sideOf(i,q.assort),x=(m[0][0]+m[1][0])/2,y=(m[0][1]+m[1][1])/2;
    [-1,1].forEach((sd,j)=>{a.push({pole:h<0?0:1,to:[x+h*W*.66,y+sd*4.6]});b.push({cell:h<0?0:1,pole:sd>0?0:1,to:[m[j][0],m[j][1]-sd*W*.3]});});});
  return[a,b];}
function dashed(c,a,b,alpha){if(alpha<=0)return;c.save();c.setLineDash([9,9]);c.strokeStyle=rgba(C.yellow,alpha);c.lineWidth=2;c.beginPath();c.moveTo(...a);c.lineTo(...b);c.stroke();c.restore();}
function paintCell(c,q,B){
  const {p,t}=q,[one,two]=links(q);q.rings.forEach(r=>B.animalCell(c,r));organelles(c,q,B);
  B.envelope(c,CX,CY,RN,q.env,t);
  if(q.env4>0)q.half.forEach(h=>[-1,1].forEach(v=>B.envelope(c,h[0],h[1]+v*q.nucY,R4,q.env4,t,{spread:12,pieces:12})));
  if(p<3)B.spindle(c,{poles:[q.poles[0][0],q.poles[1][0]],links:one,grow:q.grow[0],hold:q.hold[0],free:win(p,1.8,2),spread:128});
  else q.half.forEach((h,j)=>B.spindle(c,{poles:q.poles[j],links:two.filter(k=>k.cell===j),grow:q.grow[1],hold:q.hold[1],free:win(p,3.6,4),spread:95}));
  q.poles.forEach((a,i)=>(p<3?[a[0]]:a).forEach(([x,y])=>B.centrosome(c,x,y,i?-.5:.4,1,p<3?1:mix(1,.86,win(p,5,6)))));
  chromosomes(c,q,B);
  const h1=win(p,1.78,1.9)*(1-win(p,2.55,2.68)),h2=win(p,3.52,3.66)*(1-win(p,5.02,5.12));
  one.forEach(k=>B.attachment(c,k.to,h1,3.6));two.forEach(k=>B.attachment(c,k.to,h2,3.6));
}
// Drawn over either view: middle lines and the arrows that show where the membrane moves.
function marks(c,q){const {p,t}=q;
  dashed(c,[CX,CY-168],[CX,CY+168],.5*during(p,1.8,2.12,.1));q.half.forEach(h=>dashed(c,[h[0]-112,CY],[h[0]+112,CY],.5*during(p,3.6,4.12,.12)));
  const b=5*Math.sin(t*4),a1=p<3?during(p,2.5,2.74,.04)*(q.split1?0:1):0,a2=p>5?during(p,5.25,5.62,.06)*(q.split2?0:1):0;
  if(a1>0){const y=q.shapes[0].waist;[-1,1].forEach(v=>K.arrow(c,[CX,CY+v*(y+62+b)],[CX,CY+v*(y+14+b)],C.orange,5,a1));}
  if(a2>0)q.half.forEach((h,j)=>{const w=q.shapes[j].waist;[-1,1].forEach(v=>{const len=v===(j?-1:1)?24:46;K.arrow(c,[h[0]+v*(w+12+len+b),CY],[h[0]+v*(w+12+b),CY],C.orange,5,v===(j?-1:1)?a2*clamp((112-w)/12):a2);});});}
// The window first follows one thread being copied; then its homologous partner comes in beside it.
function lens(c,q,B){
  if(q.lens<=.001)return;const k=CHR[0],{p,t,rep,cross}=q,to=[572,246],R=106,pc=k.pair,fr=mix(30,46,q.pair),from=[CX+q.pan+mix(k.home[0],pc[0],q.pair),CY+mix(k.home[1],pc[1]+6,q.pair)],big=25;
  const scene=cc=>{
    const make=(hs,x)=>[-1,1].map(sd=>K.strandPoints({seed:1,t,simple:true,loose:[0,-6,110],at:[x,-8],rot:.1*(1-q.pair)+.012*Math.sin(t*.7),L:140,cu:k.cu,W:big,cond:q.cond,rep,bend:mix(-.2,-.05,q.pair),gap:9,off:10,curve:.2*(1-q.pair),sd}));
    const a=make(-1,mix(0,-28,q.pair)),o={W:big,cu:k.cu,cond:q.cond,thin:7};
    if(p<1.02){a.forEach(v=>B.strand(cc,v,{...o,color:C.pink}));
      if(rep>.01&&rep<.99)K.ORIGINS.forEach(u0=>[-1,1].forEach(h=>{const u=u0+h*(K.forkReach(rep)-.02),near=h*(u0-.5)<0;if(u<.01||u>.99||(near&&h*(u-.5)>-.012))return;const v=a[0][Math.round(u*110)],g=cc.createRadialGradient(v[0],v[1],1,v[0],v[1],17);g.addColorStop(0,'rgba(253,224,71,.95)');g.addColorStop(1,'rgba(253,224,71,0)');cc.fillStyle=g;cc.beginPath();cc.arc(v[0],v[1],17,0,TAU);cc.fill();}));
    }else{const b=make(1,mix(175,28,q.pair));B.strand(cc,a[0],{...o,color:C.pink});B.strand(cc,b[1],{...o,color:C.cyan});B.swapEnds(cc,a[1],b[0],k.cut,q.swap,C.pink,C.cyan,o);
      const g=q.swap>0&&q.swap<1?Math.sin(Math.PI*q.swap):0;if(g>0){const m=Math.round(k.cut*110),x=(a[1][m][0]+b[0][m][0])/2,y=a[1][m][1],gr=cc.createRadialGradient(x,y,2,x,y,30);gr.addColorStop(0,rgba(PURPLE,.85*g));gr.addColorStop(1,rgba(PURPLE,0));cc.fillStyle=gr;cc.beginPath();cc.arc(x,y,30,0,TAU);cc.fill();}
      const d=win(p,1.03,1.06);B.attachment(cc,mix2(K.centromere(b[0],k.cu),K.centromere(b[1],k.cu),.5),d,6);}
    const d=win(p,.47,.53);if(d>0)B.attachment(cc,mix2(K.centromere(a[0],k.cu),K.centromere(a[1],k.cu),.5),d,6);};
  K.magnifier(c,from,fr,to,R,q.lens,cc=>B.film?K.shoot(cc,'lens',[-R,-R,2*R,2*R],scene):scene(cc),B.film?{glass:['#10231c','#081510']}:{});
  const a=clamp((q.lens-.85)/.15),x=to[0],say=(t0,t1,s)=>K.text(c,s,x,to[1]+R+36,{align:'center',alpha:a*during(p,t0,t1,.02)});
  K.text(c,p<1.1?P('放大其中一條','Zoom: one thread'):P('放大其中一對','Zoom: one pair'),x,to[1]-R-16,{align:'center',color:C.yellow,alpha:a});
  say(-1,.12,P('1 條細絲','1 loose thread'));say(.12,.47,P('複製中……','Copying…'));say(.47,.6,P('相同的 2 份，相連','2 copies, joined'));say(.6,.93,P('濃縮變粗中……','Condensing…'));say(.93,1.06,P('仍是 1 條，有 2 份','Still one (2 copies)'));
  say(1.06,1.2,P('同源的另一條靠過來','Partner comes in'));say(1.2,2,P('2 條並排，各有 2 份','2 side by side'));
  K.label(c,P('白點＝中節','Dot = centromere'),x,to[1]+R+56,{align:'center',alpha:a*during(p,.5,1.2,.03)});
  if(cross)K.label(c,q.swap<1?P('互換一小段','Swapping ends'):P('互換完成','Ends swapped'),x,to[1]+R+56,{align:'center',color:PURPLE,alpha:a*during(p,1.24,2,.02)});
  else K.label(c,P('大小、形狀相似','Same size, shape'),x,to[1]+R+56,{align:'center',alpha:a*during(p,1.22,2,.03)});}

// ── words ──────────────────────────────────────────────────────────────────
const TOP=26,LOW=467,LEFT=30,RIGHT=674;
function labels(c,q){
  const {p}=q,E=Math.PI/180,right={align:'right'},L=(txt,x,y,anchor,a,b,o={})=>{const alpha=during(p,a,b);if(alpha>0)K.label(c,txt,x,y,{anchor:typeof anchor==='function'?anchor():anchor,alpha,...o});};
  const onRing=(n,r,deg)=>[n[0]+r*Math.cos(deg*E),n[1]+r*Math.sin(deg*E)],extreme=(pts,fx,fy)=>pts.reduce((m,v)=>v[0]*fx+v[1]*fy>m[0]*fx+m[1]*fy?v:m);
  const at=(isLong,h)=>[0,1,2,3].find(i=>isShort(i)!==isLong&&sideOf(i,q.assort)===h),[one,two]=links(q),hold1=i=>one[i*2+1].to;
  const both=i=>[...q.pts[i][0],...q.pts[i][1]];
  L(P('細胞膜','Cell membrane'),LEFT,TOP,()=>{const v=extreme(q.rings[0],-.62,-.79);return[v[0]+q.pan,v[1]];},-1,.08,{color:C.membrane});
  L(P('核膜','Nuclear envelope'),RIGHT,TOP,onRing([CX,CY],RN+3,-42),-1,.08,{...right,color:C.envelope});
  L(P('細胞質','Cytoplasm'),RIGHT,LOW,()=>[CX+124,CY+92],-1,.08,{...right,color:C.muted});
  L(P('鬆散的 DNA','Loose DNA'),LEFT,LOW,()=>{const v=extreme(q.pts[2][0],-.75,.65);return[v[0]+q.pan,v[1]];},-1,.05,{color:C.pink});
  L(P('核膜還在','Envelope intact'),LEFT,TOP,()=>onRing([CX+q.pan,CY],RN+3,-128),.14,1.55,{color:C.envelope});
  L(P('核膜分解成小片','Envelope breaks'),LEFT,TOP,onRing([CX,CY],RN+18,-140),1.6,1.72,{color:C.envelope});
  L(P('中心體','Centrosome'),LEFT,LOW,()=>[q.poles[0][0][0]-4,q.poles[0][0][1]+14],1.76,1.93,{color:'#ffc98f'});
  // 2 pairs at the equator
  L(P('成對排在中央','Pairs line up'),LEFT,TOP,()=>{const v=extreme(both(0),0,-1),w=extreme(both(1),0,-1);return[(v[0]+w[0])/2-6,Math.min(v[1],w[1])-11];},1.93,2.1);
  L(P('紡錘絲','Spindle fibres'),RIGHT,TOP,()=>{const a=q.poles[1][0],b=one[at(true,1)*2].to;return[mix(a[0],b[0],.42)+3,mix(a[1],b[1],.42)-8];},1.86,2.1,{...right,color:C.fibre});
  L(P('同一條的 2 份，連到同一端','2 copies: the same end'),LEFT,LOW,()=>{const v=hold1(at(false,-1));return[v[0]-8,v[1]+4];},1.93,2.1,{color:C.fibre});
  L(P('同源的一對','Homologous pair'),RIGHT,LOW,()=>{const v=extreme(both(at(false,1)),.6,.8);return[v[0]+8,v[1]+6];},1.93,2.1,right);
  // 3 homologues apart, sisters still joined
  L(P('2 份仍連在一起','Copies joined'),LEFT,TOP,()=>{const v=extreme(both(at(true,-1)),-.5,-1);return[v[0]-5,v[1]-10];},2.3,3.08);
  L(P('同源的兩條分開了','Homologues apart'),RIGHT,TOP,()=>{const v=extreme(both(at(true,1)),.5,-1);return[v[0]+5,v[1]-10];},2.3,3.08,right);
  L(P('細胞膜向內凹','Membrane pinches in'),CX,LOW,null,2.48,2.74,{align:'center',color:C.orange});
  // 4 single file in each cell
  L(P('不再複製','No more copying'),LEFT,TOP,null,3.12,4.09,{color:C.orange});
  L(P('排成一列','Single file'),LEFT,LOW,()=>{const v=extreme(both(at(true,-1)),-1,.4);return[v[0]-8,v[1]+7];},3.88,4.09);
  L(P('紡錘絲','Spindle fibres'),RIGHT,TOP,()=>{const a=q.poles[1][0],b=two[at(false,1)*2+1].to;return[mix(a[0],b[0],.45)+8,mix(a[1],b[1],.45)-3];},3.6,4.09,{...right,color:C.fibre});
  L(P('2 份，連到不同端','2 copies: opposite ends'),RIGHT,LOW,()=>{const v=two[at(false,1)*2].to;return[v[0]+3,v[1]+9];},3.88,4.09,{...right,color:C.fibre});
  L(P('中心體','Centrosome'),LEFT,LOW,()=>[q.poles[0][1][0]-6,q.poles[0][1][1]+9],3.3,3.86,{color:'#ffc98f'});
  // 5 sisters apart
  L(P('中節在前','Centromere leads'),LEFT,TOP,()=>{const m=q.mid[at(true,-1)][1];return[m[0]-4,m[1]-10];},4.36,5.09);
  L(P('2 份分開了','Copies apart'),RIGHT,TOP,()=>{const m=extreme(q.pts[at(false,1)][1],1,-.3);return[m[0]+9,m[1]-4];},4.36,5.09,right);
  if(p>4.3&&p<5.1){const v=during(p,4.36,5.09);q.half.forEach(h=>K.label(c,P('上下各 2 條','2 up, 2 down'),h[0],LOW,{align:'center',alpha:v}));}
  // 6 four cells
  L(P('核膜重新形成','Envelope returns'),LEFT,TOP,()=>onRing([q.half[0][0],CY-q.nucY],R4+4,-125),5.45,5.88,{color:C.envelope});
  L(P('染色體鬆開','DNA loosens'),RIGHT,TOP,()=>extreme(q.pts[at(true,1)][1],.3,-1),5.45,5.88,{...right,color:CHR[at(true,1)].col});
  const two2=during(p,2.9,3.08);if(two2>0)q.half.forEach(h=>K.label(c,P('2 條','2 chromosomes'),h[0],LOW,{align:'center',alpha:two2}));
  const four=during(p,5.93,9);if(four>0){[-1,1].forEach(v=>{K.label(c,P('2 條','2'),62,CY+v*QUART-19,{align:'center',alpha:four});K.label(c,P('2 條','2'),640,CY+v*QUART-19,{align:'center',alpha:four});});
    K.text(c,P('四個一樣大是一般模型；人類形成卵時，大小分配不平均。','General model: human egg formation divides unequally.'),CX,502,{align:'center',color:C.muted,alpha:four});}
}
const SAY=[
  [-1,.05,P('母細胞有 2 對染色體，一共 4 條。\n這時 DNA 是鬆散的細絲，還看不到一條一條的。','The parent cell has 2 pairs: 4 chromosomes.\nTheir DNA is still loose threads, so none can be seen yet.')],
  [.05,.5,P('DNA 還鬆散的時候就先複製：一條變成相同的兩份。\n整個減數分裂只複製這一次。','DNA copies while it is loose: one thread becomes two.\nIn all of meiosis, it copies only this once.')],
  [.5,1.03,P('複製完，細絲再濃縮變粗。\n每條染色體都是相同的兩份連在一起，所以像 X 形。','Then the threads condense. Each chromosome is\ntwo identical copies joined together: an X shape.')],
  [1.03,1.24,P('同源染色體（大小、形狀相似，來自不同親代）\n一對一對靠在一起。','Homologous chromosomes, alike in size and shape but\nfrom different parents, come together in pairs.')],
  [1.24,1.52,P('同源的兩條並排，每條有 2 份，\n所以一共有 4 份緊靠在一起。','The two homologues lie side by side. Each has 2 copies,\nso 4 copies are packed together.'),P('並排的時候，同源的兩條會互換一小段，\n所以同一條的 2 份不再完全相同。','Side by side, the two homologues swap a piece,\nso the 2 copies of one chromosome are no longer identical.')],
  [1.52,1.8,P('核膜分解成小片、消失；\n紡錘絲從細胞兩端伸出來，去接住染色體。','The nuclear envelope breaks into pieces and disappears.\nSpindle fibres grow from both ends to catch chromosomes.')],
  [1.8,2.04,P('一對一對排在中央，不是排成一列。\n每一對哪條朝左、哪條朝右，是隨機的。','They line up as pairs, not in single file.\nWhich homologue faces which side is random for each pair.')],
  [2.04,2.44,P('第一次分裂：分開的是同源染色體。\n每條的 2 份仍連在一起，整個 X 一起移動。','First division: the homologues separate. The 2 copies\nof each stay joined, so each X moves as a whole.')],
  [2.44,3.04,P('細胞膜向內凹，分成 2 個細胞，各有 2 條染色體，\n每條仍有 2 份。數目在這一步減半。','The membrane pinches in: 2 cells with 2 chromosomes each,\nstill with 2 copies. The number is halved at this step.')],
  [3.04,3.55,P('兩次分裂之間不再複製 DNA。\n兩個細胞各自長出新的紡錘絲，準備再分一次。','DNA is not copied again between the two divisions.\nEach cell builds a new spindle and gets ready to divide.')],
  [3.55,4.04,P('每個細胞的 2 條染色體在中央排成一列，\n每條的 2 份各連到不同端。','In each cell the 2 chromosomes line up in single file.\nThe 2 copies of each are held from opposite ends.')],
  [4.04,5.03,P('第二次分裂：這次分開的是每條染色體的 2 份，\n像細胞分裂（有絲分裂）一樣，各成一條。','Second division: now the 2 copies of each chromosome part,\nas in cell division (mitosis).')],
  [5.03,5.93,P('染色體鬆開，核膜重新形成，紡錘絲消失。\n兩個細胞再各分成兩個。','Chromosomes loosen, nuclear envelopes form again and\nthe spindles disappear. Each cell splits in two.')],
  [5.93,9,P('四個子細胞各有 2 條：一長一短，是母細胞的一半。\n細胞分裂（有絲分裂）則是兩個子細胞，各有 4 條。','Four cells, each with 2 chromosomes: one long, one short.\nCell division (mitosis) gives two cells with 4 each.'),P('四個子細胞各有 2 條：一長一短，是母細胞的一半。\n因為互換過，四個細胞的染色體都不一樣。','Four cells, each with 2 chromosomes: one long, one short.\nBecause pieces were swapped, all four cells differ.')]];
function sentence(c,q,rush){
  if(rush)return K.rushNote(c,rush);
  const r=SAY.find(v=>q.p>=v[0]&&q.p<v[1]);K.lines(c,q.cross&&r[3]?r[3]:r[2],CX,557);}

// ── right column ───────────────────────────────────────────────────────────
function count(q){
  const {p}=q;
  if(q.split2)return[P('4 個細胞：各 2 條','4 cells: 2 each'),P('是母細胞的一半','Half the parent')];
  if(q.apart2)return[P('兩端各 2 條','2 at each end'),P('（每個細胞裡）','(in each cell)')];
  if(q.split1)return[P('2 個細胞：各 2 條','2 cells: 2 each'),P('每條仍有 2 份','Each has 2 copies')];
  if(q.apart1)return[P('兩端各 2 條','2 at each end'),P('每條仍有 2 份','Each has 2 copies')];
  if(q.pair>=1)return[P('1 個細胞：4 條','1 cell: 4'),P('同源的並排成 2 對','In 2 pairs')];
  if(q.rep>=1)return[P('1 個細胞：4 條','1 cell: 4'),P('每條有相同的 2 份','Each has 2 copies')];
  if(q.rep>0)return[P('1 個細胞：4 條','1 cell: 4'),P('正在複製','Copying now')];
  return[P('1 個細胞：4 條','1 cell: 4'),P('（2 對）','(2 pairs)')];}
const COL=VIEW.col,CW=VIEW.cw;
function box(c,x,y,w,h,a=1){if(a<=0)return;c.save();c.globalAlpha*=a;K.D.round(c,x,y,w,h,8,'rgba(11,26,21,.55)',C.edge);c.restore();}
function tally(c,q){
  const x=COL+12,y=351,w=CW-24,h=54,u=win(q.p,2.08,2.36),v=win(q.p,4.08,4.36),hw=(w-6)/2,qw=(hw-4)/2;
  box(c,x,y,w,h,1-u);[0,1].forEach(i=>{const X=x+i*(hw+6);box(c,X,y,hw,h,u*(1-v));[0,1].forEach(j=>box(c,X+j*(qw+4),y,qw,h,v));});
  CHR.forEach((k,i)=>[-1,1].forEach((sd,j)=>{
    const h1=sideOf(i,q.assort)<0?0:1,s=isShort(i)?1:0,a=x+w/2+(i-1.5)*54,b=x+h1*(hw+6)+hw/2+(s-.5)*46,d=x+h1*(hw+6)+(sd>0?0:qw+4)+qw/2+(s-.5)*22,cx=mix(mix(a,b,u),d,v),f=.48;
    const pts=K.strandPoints({...q.chr[i][j],L:k.L*f,W:6.4,at:[cx,y+h/2+(k.cu-.5)*k.L*f],rot:0,sweep:0,loose:[cx,y+h/2,mix(17,11,v)*(s?.8:1)],off:1.9,bend:mix(-.16,0,v),gap:2.7,N:110,curve:0}).filter((_,n)=>n%2===0);
    K.strand(c,pts,{color:q.swap>=1?tint(i,sd,true):k.col,W:6.4,cu:k.cu,cond:q.cond,thin:2,bands:[]});}));}
// What the four cells receive: this turn of the short pair, and the other one.
function outcomes(c,q){
  const x=COL+12,y0=425;K.text(c,P('四個細胞各得到','The four cells get'),COL+CW/2,y0,{align:'center',color:C.muted});
  [[P('這次','This'),q.assort,1],[P('另一種','Other'),!q.assort,.62]].forEach(([p,assort,al],r)=>{const y=y0+8+r*58;c.save();c.globalAlpha*=al;K.text(c,p,x,y+34,{color:r?C.white:C.yellow});
    [0,1,2,3].forEach(n=>{const h=n<2?-1:1,sd=n%2?-1:1,bx=x+78+n*38;K.D.round(c,bx,y,35,52,8,'rgba(11,26,21,.55)',r?C.edge:rgba(C.yellow,.75));
      CHR.forEach((k,i)=>{if(sideOf(i,assort)!==h)return;const X=bx+(isShort(i)?25:10.5),l=k.L*.48,pts=[];for(let m=0;m<=22;m++)pts.push([X,y+26-l/2+l*m/22]);K.strand(c,pts,{color:tint(i,sd,q.cross),W:7,cu:k.cu,cond:1,bands:[]});});});c.restore();});}
function side(c,q,show){
  const m=COL+CW/2,mid={align:'center'};K.panel(c,COL,16,CW,568);
  if(q.cross){K.text(c,P('減數分裂','Meiosis'),COL+18,46,{color:C.yellow});K.label(c,P('資優補充','Extension'),COL+CW-12,20,{align:'right',color:PURPLE,area:[COL,COL+CW-8]});}
  else K.text(c,P('減數分裂','Meiosis'),m,46,{...mid,color:C.yellow});
  K.stageList(c,NAMES,show,60);
  const [a,b]=count(q);K.text(c,a,m,314,{...mid,color:C.yellow});K.text(c,b,m,342,mid);tally(c,q);outcomes(c,q);
  K.text(c,P('複製一次、分裂兩次','1 copy, 2 divisions'),m,572,mid);}

function draw(c,s,t){
  const k=K.clock(s,t,TIME),q=pose(k.p,!!s.assort,!!s.cross,t);s.shown=k.show;s.p=k.p;
  K.stage(c,{film:s.view!=='diagram',t,pan:q.pan,scene:(g,B)=>paintCell(g,q,B),marks:B=>{marks(c,q);lens(c,q,B);if(!k.rush)labels(c,q);}});
  sentence(c,q,k.rush);side(c,q,k.show);}
/* Stage: play on from the moment on screen. Distribution: replay the current stage with the other turn.
 * Exchange on: go straight to 同源染色體並排, where it happens; off: the colours simply go back. */
function act(s,key,v){
  if(key==='stage'||(key==='cross'&&v&&!s.cross)){s.fromP=s.p??0;s.stage=key==='stage'?v:2;if(key==='cross')s.cross=true;s.start=s.elapsed;s.running=true;return;}
  s[key]=v;if(key==='assort'){if(s.stage>1){s.fromP=s.stage-1;s.start=s.elapsed;}s.running=true;}}
window.CellDivisionMeiosis={draw,act,names:NAMES,pose};
})();
