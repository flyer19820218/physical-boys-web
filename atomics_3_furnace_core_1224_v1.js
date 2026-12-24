/* 創世丹爐：核種判定與衰變（純邏輯，不碰畫面）。資料見 assets/atomics/nuclides_1224_v1.js。
   Furnace.lookup(Z,N)          → 這個原子核是什麼
   Furnace.decay(Z,N,rng)       → 衰變一次（依真實分支比例抽籤）
   Furnace.chain(Z,N,rng)       → 一路衰變到穩定
   Furnace.halfLifeText(t,lang) → 半衰期的白話寫法 */
(function(g){
'use strict';
var DATA=g.NUCLIDES||(typeof require!=='undefined'?require('./assets/atomics/nuclides_1224_v1.js'):{});
var YEAR=31556926, FOREVER=1e15*YEAR;

/* kind: empty／none（資料裡沒有，組不起來）／stable／long（半衰期≥1年）／short（≥1秒）／flash（<1秒）／unmade（只有理論預測或沒量到） */
function lookup(Z,N){
  if(Z===0&&N===0)return {kind:'empty',Z:Z,N:N,A:0,t:null,modes:[]};
  var r=DATA[Z+','+N];
  if(!r)return {kind:'none',Z:Z,N:N,A:Z+N,t:null,modes:[]};
  var f=r[2]||{}, t=r[0], kind;
  var modes=r[1].map(function(m){return {m:m[0],pct:m[1]};});
  if(t===0||t>=FOREVER)kind='stable';
  else if(f.p&&(t<0||f.e))kind='unmade';
  else if(t<0)kind=modes.some(function(x){return /^[0-9]?[pn]$/.test(x.m);})?'flash':'unmade';
  else if(t>=YEAR)kind='long';
  else if(t>=1)kind='short';
  else kind='flash';
  return {kind:kind,Z:Z,N:N,A:Z+N,t:t<0?null:t,modes:modes,predicted:!!f.p,estimated:!!f.e,abundance:f.is||0,sub:f.s||{},nearlyStable:t>=FOREVER};
}

/* 依比例抽一種衰變方式（比例相對值；極小的分支照真實機率，幾乎抽不到） */
function pick(modes,rng){
  var sum=modes.reduce(function(a,m){return a+m.pct;},0), x=rng()*sum;
  for(var i=0;i<modes.length;i++){x-=modes[i].pct;if(x<0)return modes[i].m;}
  return modes[modes.length-1].m;
}

/* 自發分裂：每次碎片都不一樣，這裡抽一組「重的一塊 Z≈54、N≈83」的典型分法（示意） */
function fission(Z,N,rng){
  var nu=2+Math.floor(rng()*3);
  var zh=Math.min(Z-1,52+Math.floor(rng()*5)), nh=81+Math.floor(rng()*5);
  if(Z<80){zh=Math.floor(Z/2);nh=Math.floor((N-nu)/2);}
  var zl=Z-zh, nl=N-nu-nh;
  return {to:[{Z:zh,N:nh},{Z:zl,N:nl}],neutrons:nu};
}

var SHIFT={'A':[-2,-2],'B-':[1,-1],'B+':[-1,1],'EC':[-1,1],'p':[-1,0],'2p':[-2,0],'3p':[-3,0],'n':[0,-1],'2n':[0,-2],'3n':[0,-3],'2B-':[2,-2],'2B+':[-2,2]};

function decay(Z,N,rng){
  rng=rng||Math.random;
  var info=lookup(Z,N);
  if(!info.modes.length||info.kind==='stable'&&!info.modes.length)return null;
  var mode=pick(info.modes,rng), emit=[], to=[], illustrative=false, delayed=null;
  if(mode==='SF'){
    var s=fission(Z,N,rng); to=s.to; emit=[{k:'n',count:s.neutrons}]; illustrative=true;
  }else{
    var d=SHIFT[mode], nz=Z+d[0], nn=N+d[1];
    if(mode==='A'){emit=[{k:'alpha',count:1}];}
    else if(mode==='B-'){emit=[{k:'e-',count:1},{k:'nu',count:1}];}
    else if(mode==='2B-'){emit=[{k:'e-',count:2},{k:'nu',count:2}];}
    else if(mode==='2B+'){emit=[{k:'e+',count:2},{k:'nu',count:2}];}
    else if(mode==='EC'){emit=[{k:'nu',count:1}];}
    else if(mode==='B+'){
      var sub=info.sub, ec=sub.EC||0, ep=sub['e+']||0, useEC=ec+ep>0&&rng()<ec/(ec+ep);
      if(useEC){mode='EC';emit=[{k:'nu',count:1}];}else emit=[{k:'e+',count:1},{k:'nu',count:1}];
    }
    else if(/p$/.test(mode)){emit=[{k:'p',count:-d[0]}];}
    else {emit=[{k:'n',count:-d[1]}];}
    /* β 衰變後立刻再丟出中子／質子（緩發） */
    if(mode==='B-'&&info.sub['B-n']&&rng()*100<info.sub['B-n']&&nn>0){nn-=1;delayed='n';emit.push({k:'n',count:1});}
    if((mode==='B+'||mode==='EC')&&info.sub['B+p']&&rng()*100<info.sub['B+p']&&nz>0){nz-=1;delayed='p';emit.push({k:'p',count:1});}
    to=[{Z:nz,N:nn}];
  }
  return {mode:mode,from:{Z:Z,N:N},to:to,emit:emit,illustrative:illustrative,delayed:delayed};
}

/* 一路衰變：遇到穩定（或資料裡沒有、沒有衰變方式）就停；分裂只追較重的那一塊 */
function chain(Z,N,rng,max){
  var steps=[], z=Z, n=N;
  for(var i=0;i<(max||40);i++){
    var info=lookup(z,n);
    if(info.kind==='stable'||!info.modes.length)break;
    var s=decay(z,n,rng); if(!s)break;
    steps.push(s);
    if(s.mode==='SF')break;
    z=s.to[0].Z; n=s.to[0].N;
  }
  return steps;
}

function num(x){return x>=100?String(Math.round(x)):String(+x.toPrecision(x>=10?3:2));}
function halfLifeText(t,lang){
  var en=lang==='en';
  if(t===null||t===undefined)return en?'not measured':'還量不出來';
  if(t===0)return en?'stable':'穩定';
  var y=t/YEAR, u;
  if(y>=1e8)return en?num(y/1e9)+' billion years':num(y/1e8)+' 億年';
  if(y>=1e4)return en?(y>=1e6?num(y/1e6)+' million years':num(y/1e3)+' thousand years'):num(y/1e4)+' 萬年';
  if(y>=1)return num(y)+(en?' years':' 年');
  if(t>=86400)return num(t/86400)+(en?' days':' 天');
  if(t>=3600)return num(t/3600)+(en?' hours':' 小時');
  if(t>=60)return num(t/60)+(en?' minutes':' 分鐘');
  if(t>=1)return num(t)+(en?' seconds':' 秒');
  if(t>=1e-3)return num(t*1e3)+(en?' ms':' 毫秒');
  if(t>=1e-6)return num(t*1e6)+(en?' microseconds':' 微秒');
  return en?'less than a millionth of a second':'不到百萬分之一秒';
}

var API={lookup:lookup,decay:decay,chain:chain,halfLifeText:halfLifeText,YEAR:YEAR};
g.Furnace=API;
if(typeof module!=='undefined')module.exports=API;
})(typeof window!=='undefined'?window:globalThis);
