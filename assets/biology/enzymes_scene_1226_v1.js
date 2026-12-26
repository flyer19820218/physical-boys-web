/* 酵素課：分解與合成／溫度／酸鹼 的手繪動畫（2026-12-26）。
 * 沿用消化單元 digestion_relay 的酵素與受質畫法（DigestRelay.kit），覆蓋 EnzymesDraw.molecular（只改分頁 0）與 EnzymesDraw.chart。
 * 專一性分頁與實驗分頁不在這裡，維持原樣。形狀、速率皆為教學示意。
 * 動畫時間只吃 state.clock（控制器在老師暫停時不累加），所以暫停會定格。 */
(function(root){'use strict';
const D=root.EnzymesDraw,M=root.EnzymesModel,G=root.EnzymesGeometry,R=root.DigestRelay;if(!D||!M||!R||!R.kit)return;
const K=R.kit,{ENZ,SUB,enzyme,glucose,amino,stick,spark,lipid,capsule,text,background,tint,groove,cleft,hexagon,link,aminoShape}=K;
const TAU=Math.PI*2,INK='#0b1a15',CHALK='#f2ecd9',YELLOW='#fde047',TEAL='#55e9ff',GREEN='#4ade80',PINK='#f472b6',ORANGE='#fb923c',MUTED='#b6c9bf';
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,u)=>a+(b-a)*u,smooth=u=>{u=clamp(u);return u*u*(3-2*u);},ease=(p,a,b)=>smooth((p-a)/(b-a));
const fade=(c,a,fn)=>{if(a<=.01)return;c.save();c.globalAlpha*=clamp(a);fn();c.restore();};

/* ── 合成作用：另一種形狀的酵素，把兩段短鏈接成一段 ── */
ENZ.synthase={name:['合成酵素','Synthesizing enzyme'],col:['#ffe1ee','#d8669c','#6e2149'],shine:[[-150,-30,22,10,-.5],[-168,4,6,9,.3]],raise:18,
  top:[[-204,20],[-184,-42],[-134,-58],[-98,-22],[0,-12],[98,-22],[134,-58],[184,-42],[204,20]],bottom:[[178,72],[118,96],[52,84],[0,112],[-52,84],[-118,96],[-178,72]],
  carve:()=>{const u=[-3,-2,-1,0,1,2,3].map(groove);return[...u.map(q=>hexagon(...q)),...u.slice(1).map((q,i)=>link(u[i],q))];},site:100};
function drawJoin(c,state,l){
  const zh=l==='zh',tr=(z,e)=>zh?z:e,p=clamp(+state.phase||0),stage=p<.30?0:p<.50?1:p<.66?2:3,CUT=.58,SITE=[480,360];
  c.save();background(c,960,620);
  text(c,tr('合成酵素：把小分子接成大分子','A synthesizing enzyme joins small molecules'),480,58,28,YELLOW,880);
  const lift=ease(p,.66,.86),joined=p>=CUT;
  enzyme(c,'synthase',SITE[0],SITE[1],1,{glow:ease(p,.28,.32)*(1-ease(p,.62,.68))});
  // 兩個受質從左右進來，先到溝的上方再落下
  const part=(ids,from,t0)=>{const goal=ids.map(j=>{const q=groove(j);return[SITE[0]+q[0],SITE[1]+q[1]];}),cx=goal.reduce((a,q)=>a+q[0],0)/goal.length;
    const u=clamp((p-t0)/(.30-t0)),x=mix(from,cx,smooth(u/.6)),y=mix(232,SITE[1],smooth((u-.45)/.55));
    return goal.map(q=>[q[0]-cx+x,y]);};
  let at=[...part([-2,-1],170,0),...part([0,1,2],780,.04)];
  if(p>.66)at=at.map(q=>[q[0],mix(q[1],198,lift)]);
  for(let i=0;i<at.length-1;i++){if(i===1){if(joined)stick(c,at[1],at[2],'starch',1,1-clamp((p-CUT)/.06));}else stick(c,at[i],at[i+1],'starch',1,0);}
  for(const q of at)glucose(c,q[0],q[1],1);
  if(joined&&p<CUT+.07)spark(c,(at[1][0]+at[2][0])/2,(at[1][1]+at[2][1])/2,p-CUT,1);
  fade(c,1-ease(p,.60,.68),()=>{capsule(c,tr('受質 ①：短鏈','Substrate 1: short piece'),172,112,300,ORANGE,{});capsule(c,tr('受質 ②：短鏈','Substrate 2: short piece'),788,112,300,ORANGE,{});});
  fade(c,ease(p,.76,.86),()=>capsule(c,tr('合成產物：一條較長的鏈','Product: one longer chain'),480,128,520,GREEN,{size:26}));
  const g=K.geometry('synthase');
  capsule(c,tr('合成酵素','Synthesizing enzyme'),128,436,226,'#ff9cc6',{fill:true,to:[SITE[0]-188,SITE[1]+22],size:26});
  capsule(c,tr('活性區','Active site'),835,412,210,YELLOW,{to:[SITE[0]+100,SITE[1]+18]});
  if(stage===3)fade(c,ease(p,.66,.72),()=>capsule(c,tr('酵素沒有被用掉','Enzyme is not used up'),828,470,240,TEAL,{size:22}));
  const names=[['靠近','Approach'],['吻合','Bind'],['接合','Join'],['釋放','Release']];
  names.forEach((v,i)=>{const nx=132+i*232,on=i===stage;text(c,tr(...v),nx,536,26,on?YELLOW:'#afc6bb',210);if(on){c.strokeStyle=YELLOW;c.lineWidth=4;c.beginPath();c.moveTo(nx-34,558);c.lineTo(nx+34,558);c.stroke();}});
  text(c,tr('原創形狀配對示意 · 非真實分子構造或比例','Original shape-fit model · not molecular structures or scale'),480,594,22,MUTED,925);
  c.restore();
}
const oldMolecular=D.molecular;
function molecular(c,u,l){
  if(u.tab!==0)return oldMolecular(c,u,l);
  if(u.mode==='join')return drawJoin(c,u,l);
  R.drawSite(c,{enzyme:'amylase',substrate:'starch',phase:u.phase},l);
}

/* ── 變形酵素：同一個酵素依變形程度產生扭曲的外形與活性區 ── */
const BASE={temp:{id:'amylase'},saliva:{id:'amylase'},stomach:{id:'protease',col:['#ffe6cc','#e8893a','#76360f']},intestine:{id:'lipase',col:['#dcffd4','#4cb868','#175229']}};
const LEVELS=10;
function shaped(key,warp){
  const k=Math.round(clamp(warp)*LEVELS),name=`ez_${key}_${k}`;if(ENZ[name])return name;
  const b=BASE[key],e=ENZ[b.id],w=k/LEVELS,col=(b.col||e.col).map((h,i)=>tint(h,['#d9d6cc','#8d8a80','#3f3d38'][i],w*.82));
  const bend=([x,y],i)=>[x*(1-.16*w)+w*34*Math.sin(y*.045+i*1.9),y*(1+.22*w)+w*40*Math.sin(x*.029+1.1+i*.7)];
  ENZ[name]={...e,col,top:e.top.map(bend),bottom:e.bottom.map((q,i)=>bend(q,i+3)),
    // 活性區跟著歪掉：挖出的形狀往旁邊錯位、深淺不一
    carve:!k?e.carve:()=>e.carve().map((s,i)=>{const dx=w*(58+22*Math.sin(i*2.3)),dy=w*(30*Math.sin(i*1.7+.6)-20);return s.map(([x,y])=>[x*(1-.3*w)+dx,y+dy]);})};
  return name;
}

/* ── 共用：分子熱運動的背景粒子、時間推進 ── */
/* 規則：外形完整（intact）才能分解；外形一變就完全不分解。
 * 外形切換時催化循環從頭開始，避免「切到一半」留在變形的酵素上。換另一種酵素＝換一份新的，直接用當下的外形。 */
function clockOf(u,key,id,speed,jig,intact,fresh){
  const now=u.clock||0,target=intact?0:1;let s=u[key];
  if(!s||s.id!==id)s=u[key]={id,last:now,rx:.04,mol:s?s.mol:0,warp:target,intact};
  const dt=clamp(now-s.last,0,.2);s.last=now;
  if(s.intact!==intact){s.intact=intact;s.rx=.04;if(intact&&fresh)s.warp=0;}
  s.rx+=dt*speed;s.mol+=dt*jig;s.warp+=clamp(target-s.warp,-dt*.9,dt*.9);
  return s;
}
/* 右側小圖：一群同樣的酵素裡，還有幾個能作用（定性示意） */
function crowd(c,key,n,l){
  capsule(c,l==='zh'?'還能作用的酵素':'Enzymes still working',812,236,230,n?GREEN:PINK,{size:22});
  for(let i=0;i<5;i++){const x=730+i*41;c.save();if(i>=n)c.globalAlpha=.8;enzyme(c,shaped(key,i<n?0:1),x,272,.098,{});c.restore();}
}
function jiggle(c,t,n,x0,y0,w,h,amp,color,label){
  for(let i=0;i<n;i++){const bx=x0+((i*173.3)%w),by=y0+((i*97.7+i*i*13)%h),x=bx+Math.sin(t*(2.1+i%5*.4)+i*2.6)*amp+Math.sin(t*.9+i)*amp*.6,y=by+Math.cos(t*(1.7+i%7*.3)+i*1.3)*amp;
    if(label){c.fillStyle=color;c.font='700 22px "Noto Sans TC",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(label,x,y);}
    else{c.fillStyle=color;c.beginPath();c.arc(x,y,3.2+(i%3),0,TAU);c.fill();}}
}
/* 一次催化循環：完整的酵素：受質進來 → 嵌入 → 斷開 → 產物離開。變形的酵素：受質靠近後彈開，絕不分解。 */
function cycle(c,key,s,site,sc){
  const fit=s.intact&&s.warp<.02,q=((s.rx%1)+1)%1,[sx,sy]=site,name=shaped(key,s.warp);
  const glow=fit?ease(q,.30,.36)*(1-ease(q,.60,.68)):0;
  enzyme(c,name,sx,sy,sc,{glow,edge:s.warp>.3?PINK:YELLOW});
  const inX=sx-270,inY=sy-92;let x,y;
  if(fit){x=mix(inX,sx,smooth(q/.26));y=mix(inY,sy,smooth((q-.14)/.20));}
  else if(q<.30){x=mix(inX,sx,smooth(q/.30));y=mix(inY,sy-100*sc,smooth(q/.30));}
  else{const b=(q-.30)/.70;x=mix(sx,sx+300,smooth((b-.2)/.8));y=sy-100*sc-26*Math.abs(Math.sin(Math.min(b,.4)*Math.PI*5))*(1-b)-30*smooth((b-.2)/.8);}
  const split=fit?ease(q,.50,.56):0,out=fit?ease(q,.62,.96):0,alpha=ease(q,0,.05)*(1-ease(q,.94,1));
  fade(c,alpha,()=>{
    if(BASE[key].id==='lipase'){const cy=SUB.fat.centre[1];
      lipid(c,x+out*260,y-cy*sc-out*92,sc,fit?ease(q,.56,.80):0,split);}
    else{const prot=BASE[key].id==='protease',units=prot?[-3,-2,-1,0,1,2].map(cleft):[-2,-1,0,1,2].map(groove),cut=prot?2:1,cy=prot?-35:0,k=prot?.98:1;
      const at=units.map((v,i)=>{const side=i<=cut?0:1,lift=ease(q,.60,.74);return[x+v[0]*k*sc+out*260+(side?1:-1)*(10*split+28*out),y+(v[1]-cy)*k*sc-(fit?lift*40*sc:0)-out*(side?70:92)];});
      for(let i=0;i<at.length-1;i++)if(!(i===cut&&split>=1))stick(c,at[i],at[i+1],prot?'protein':'starch',k*sc,i===cut?split:0);
      at.forEach((v,i)=>prot?amino(c,v[0],v[1],i,k*sc):glucose(c,v[0],v[1],sc));
      if(split>0&&q<.60)spark(c,(at[cut][0]+at[cut+1][0])/2,(at[cut][1]+at[cut+1][1])/2,q-.53,sc);}
  });
}
function panel(c,paint){c.save();c.beginPath();c.roundRect(20,22,920,320,22);c.clip();paint();c.restore();c.beginPath();c.roundRect(20,22,920,320,22);c.strokeStyle='rgba(182,201,191,.45)';c.lineWidth=2;c.stroke();}
function wash(c,top,bottom){const g=c.createLinearGradient(0,18,0,340);g.addColorStop(0,top);g.addColorStop(1,bottom);c.fillStyle=g;c.fillRect(20,22,920,320);}
function meter(c,x,frac,stops,readout,color){          // 左側的溫度計／酸鹼尺
  const top=78,bottom=268;c.save();c.beginPath();c.roundRect(x-13,top-10,26,bottom-top+20,13);c.fillStyle='rgba(5,15,11,.85)';c.fill();c.strokeStyle='#cfe4d8';c.lineWidth=2.5;c.stroke();
  const g=c.createLinearGradient(0,bottom,0,top);stops.forEach(([p,col])=>g.addColorStop(p,col));
  c.beginPath();c.roundRect(x-7,mix(bottom,top,clamp(frac)),14,bottom-mix(bottom,top,clamp(frac))+4,7);c.fillStyle=g;c.fill();
  c.beginPath();c.arc(x,bottom+14,19,0,TAU);c.fillStyle=color;c.fill();c.strokeStyle='#cfe4d8';c.stroke();
  for(let i=0;i<=4;i++){const y=mix(bottom,top,i/4);c.beginPath();c.moveTo(x+15,y);c.lineTo(x+24,y);c.stroke();}c.restore();
  capsule(c,readout,x+22,318,150,color,{size:24});
}
function plot(c,u,l,ph){
  const zh=l==='zh',tr=(z,e)=>zh?z:e,left=108,right=862,top=394,bottom=522,max=ph?14:70,X=v=>left+(right-left)*v/max,Y=r=>bottom-r*(bottom-top);
  c.strokeStyle='rgba(242,236,217,.16)';c.lineWidth=1;for(let i=0;i<4;i++){c.beginPath();c.moveTo(left,top+i*(bottom-top)/4);c.lineTo(right,top+i*(bottom-top)/4);c.stroke();}
  c.strokeStyle=CHALK;c.lineWidth=3;c.beginPath();c.moveTo(left,top-8);c.lineTo(left,bottom);c.lineTo(right,bottom);c.stroke();
  c.font='700 22px "JetBrains Mono",monospace';c.textAlign='center';c.textBaseline='alphabetic';
  for(let i=0;i<=7;i++){const v=max*i/7;c.beginPath();c.moveTo(X(v),bottom);c.lineTo(X(v),bottom+8);c.stroke();c.fillStyle=CHALK;c.fillText(Math.round(v),X(v),bottom+32);}
  capsule(c,tr('相對活性','Relative activity'),160,366,260,TEAL,{});
  const list=ph?M.phSpecs:[{id:'temp',color:YELLOW}];
  for(const s of list){c.beginPath();for(let i=0;i<=max*6;i++){const v=i/6,y=Y(ph?M.phRate(v,s.id):M.tempRate(v));i?c.lineTo(X(v),y):c.moveTo(X(v),y);}
    const on=!ph||s.id===u.phEnzyme;c.strokeStyle=s.color;c.globalAlpha=on?1:.55;c.lineWidth=on?6:3;c.stroke();c.globalAlpha=1;}
  if(ph)M.phSpecs.forEach((s,i)=>{const on=s.id===u.phEnzyme;capsule(c,tr(s.zh.replace('示例',''),s.id==='saliva'?'Saliva':s.id==='stomach'?'Stomach':'Intestine'),[440,640,830][i],366,200,s.color,{size:22,fill:on});});
  const val=ph?u.ph:u.temp,rate=ph?M.phRate(val,u.phEnzyme):u.damaged?0:M.tempRate(val),x=X(val),y=Y(rate),col=u.damaged&&!ph?PINK:TEAL;
  c.strokeStyle=col;c.setLineDash([7,6]);c.lineWidth=2;c.beginPath();c.moveTo(x,bottom);c.lineTo(x,top-6);c.stroke();c.setLineDash([]);
  const g=c.createRadialGradient(x-4,y-4,1,x,y,12);g.addColorStop(0,'#fffef2');g.addColorStop(.35,col);g.addColorStop(1,col);c.fillStyle=g;c.beginPath();c.arc(x,y,12,0,TAU);c.fill();c.strokeStyle=INK;c.lineWidth=2;c.stroke();
  capsule(c,ph?'pH '+val.toFixed(1):val+' °C',300,589,190,YELLOW,{size:24});capsule(c,ph?'pH':tr('溫度（°C）','Temperature (°C)'),720,589,330,CHALK,{size:24});
}
function temperature(c,u,l){
  const zh=l==='zh',tr=(z,e)=>zh?z:e,t=u.temp,rate=u.damaged?0:M.tempRate(t);
  // 低溫只是慢，外形不變；超過適溫才會有酵素變形，剩下能作用的比例隨活性下降
  const working=u.damaged?0:t<=37?5:rate>=.1?Math.max(1,Math.round(rate*5)):0,intact=working>0;
  const s=clockOf(u,'_fxT','temp',intact?Math.max(.045,rate*.3):.2+t/260,.25+t/17,intact,true);
  panel(c,()=>{
    const cold=clamp((37-t)/32),hot=clamp((t-37)/30);
    wash(c,tint(tint('#2b5a4c','#24536e',cold),'#6a3f2c',hot),tint(tint('#10261f','#0d2436',cold),'#2a1712',hot));
    jiggle(c,s.mol,46,30,70,900,236,1.5+t/7,'rgba(190,232,255,.42)');
    if(cold>.5)fade(c,(cold-.5)*2,()=>{c.strokeStyle='rgba(220,244,255,.6)';c.lineWidth=2;for(let i=0;i<14;i++){const x=150+(i*211)%760,y=80+(i*67)%220,r=6+i%3*3;for(let k=0;k<3;k++){const a=k*Math.PI/3+i;c.beginPath();c.moveTo(x-Math.cos(a)*r,y-Math.sin(a)*r);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r);c.stroke();}}});
    cycle(c,'temp',s,[500,196],.68);
    crowd(c,'temp',working,l);
  });
  text(c,tr('溫度愈高，反應一定愈快？','Is hotter always faster?'),480,52,28,YELLOW,700);
  meter(c,70,(t-5)/65,[[0,'#5fc8ff'],[.45,'#4ade80'],[.7,'#fbbf24'],[1,'#f43f5e']],t+' °C',t>45?'#fb7185':t<25?'#7dd3fc':GREEN);
  const state=u.damaged?[tr('形狀被破壞，接不上了','Shape destroyed: no fit'),PINK]:t<30?[tr('分子動得慢 → 反應慢','Slow motion → slow reaction'),'#9fdcff']:t<=42?[tr('接近體溫 → 反應最快','Near body heat → fastest'),GREEN]:intact?[tr('部分酵素變形 → 反應變慢','Some enzymes deformed → slower'),ORANGE]:[tr('幾乎都變形了 → 接不上','Nearly all deformed → no fit'),PINK];
  capsule(c,state[0],520,318,520,state[1],{});
  capsule(c,tr('唾液澱粉酶','Salivary amylase'),224,262,200,u.damaged?'#c9c6bb':TEAL,{size:22});
  plot(c,u,l,false);
}
function phScene(c,u,l){
  const zh=l==='zh',tr=(z,e)=>zh?z:e,v=u.ph,id=u.phEnzyme,sp=M.phSpecs.find(p=>p.id===id),rate=M.phRate(v,id);
  const working=rate>=.1?Math.max(1,Math.round(rate*5)):0,intact=working>0;
  const s=clockOf(u,'_fxP',id,intact?Math.max(.06,rate*.28):.22,2.2,intact,false);
  panel(c,()=>{
    const acid=clamp((7-v)/6),base=clamp((v-7)/6);
    wash(c,tint(tint('#2b5a4c','#74402f',acid),'#3d3a78',base),tint(tint('#10261f','#2c1712',acid),'#17152f',base));
    jiggle(c,s.mol,30,30,70,900,236,5,'rgba(190,232,255,.32)');
    if(v<6)jiggle(c,s.mol+9,Math.round((6-v)*3.2),150,76,760,215,6,'#ffc9a3','H⁺');
    if(v>8)jiggle(c,s.mol+4,Math.round((v-8)*3.2),150,76,760,215,6,'#cbc8ff','OH⁻');
    cycle(c,id,s,[500,196],id==='intestine'?.74:.68);
    crowd(c,id,working,l);
  });
  text(c,tr('不同酵素，適合不同酸鹼環境','Different enzymes, different pH'),480,52,28,YELLOW,700);
  meter(c,70,v/14,[[0,'#f0603c'],[.3,'#fbbf24'],[.5,'#4ade80'],[.72,'#3aa0e8'],[1,'#7c5ce0']],'pH '+v.toFixed(1),v<6?'#fb8a5c':v<=8?GREEN:'#a99bff');
  const state=rate>=.7?[tr('形狀吻合 → 活性高','Shape fits → high activity'),GREEN]:intact?[tr('能作用的酵素變少 → 活性下降','Fewer working enzymes → less active'),ORANGE]:[tr('很不合適 → 接不上，幾乎沒有活性','Very unsuitable → hardly any activity'),PINK];
  capsule(c,state[0],520,318,560,state[1],{});
  capsule(c,tr(sp.zh,id==='saliva'?'Salivary amylase':id==='stomach'?'Stomach protease':'Intestinal enzyme'),224,262,220,sp.color,{size:22});
  plot(c,u,l,true);
}
function chart(c,u,l,ph=false){c.save();background(c,960,620);c.textBaseline='middle';(ph?phScene:temperature)(c,u,l);c.restore();}
Object.assign(D,{molecular,chart});
})(typeof window!=='undefined'?window:globalThis);
