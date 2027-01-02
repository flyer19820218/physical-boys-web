/* 會考原題區（2027-01-01）：接在各課分頁內容下方，跟著目前分頁換題；題目用原卷圖呈現。
 * 2027-01-02：字卡加全國答對率（資料在 cap_data 的 r）；沒有分頁題目的課只幫舊題卡補答對率。
 * 掛法：三支共用腳本之前
 *   <script defer src="assets/cap/cap_data_0101_v1.js?v=…"></script>
 *   <script defer src="assets/cap/cap_cards_0101_v1.js?v=…" data-lesson="<課名>"></script>
 * 只做外加：不改原有動畫、題目、計分與有聲講解。所有 class 用 cap- 前綴。 */
(()=>{'use strict';
const me=document.currentScript,lesson=me&&me.dataset.lesson,D=window.CAP_DATA;
const tabs=D&&D.lessons[lesson],R=D&&D.r||{};if(!D)return;
const BASE=me.src.replace(/[^/]*$/,''),L='ABCD';
const picked=new Map(),cur={};
const css=document.createElement('link');css.rel='stylesheet';
css.href=me.src.replace('cap_cards_0101_v1.js','cap_cards_0101_v1.css');document.head.append(css);

const isEn=()=>{const b=document.getElementById('btn-lang-en');
  if(b&&(b.classList.contains('active')||b.getAttribute('aria-pressed')==='true'))return true;
  return (document.documentElement.lang||'').toLowerCase().startsWith('en')||document.body.classList.contains('lang-en');};
const tr=(zh,en)=>isEn()?en:zh;
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const btn=(cls,text,fn)=>{const b=el('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;};

/* 全國答對率（＝心測中心公布的通過率）：本課原有的手做會考題卡，在標題後面補一個標籤。
   用 data 屬性＋CSS 顯示，不改原文字；補考／試辦題沒有可套用的數字，略過；改寫題標「原題」。 */
const OLD='.exq-tag,.var-tag,h3,p.quiz-stem';
function oldRate(n){
  const s=(n.dataset.zh||n.textContent).replace(/<[^>]*>/g,'').replace(/\s+/g,' ');
  if(!/會考|CAP/i.test(s)||/補考|試辦|make-?up|pilot/i.test(s))return '';
  let m=s.match(/(?<!\d)(1[01]\d)\s*年?[^0-9。]{0,18}?第\s*(\d{1,2})\s*題/)||
    s.match(/(?<!\d)(20[12]\d|1[01]\d)(?!\d)[^。.]{0,40}?Q\s*(\d{1,2})(?!\d)/);
  if(!m)return '';
  const v=R[(m[1]>1911?m[1]-1911:+m[1])+'-'+(+m[2])];if(v===undefined)return '';
  const adapted=/改寫|改編|adapted/i.test(s);
  return tr(`${adapted?'原題':''}全國答對率 ${v}%`,`${adapted?'Original question: n':'N'}ational pass rate ${v}%`);
}
function tagOld(){
  document.querySelectorAll(OLD).forEach(n=>{
    if(n.closest('div.cap-exam'))return;
    const t=oldRate(n);
    if(!t)delete n.dataset.capRate;else if(n.dataset.capRate!==t)n.dataset.capRate=t;
  });
}
let timer=0;
const tagSoon=()=>{if(!timer)timer=setTimeout(()=>{timer=0;tagOld();},200);};
tagOld();
new MutationObserver(tagSoon).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','data-zh']});
new MutationObserver(tagSoon).observe(document.documentElement,{attributes:true,attributeFilter:['lang','class']});
document.addEventListener('click',tagSoon);
if(!tabs)return;

const old=document.querySelector('nav.tab-container > .tab-button');
const first=old||document.querySelector('.tab-btn');if(!first)return;
const nav=first.parentElement,sel=old?'tab-button':'tab-btn';
const buttons=()=>[...nav.children].filter(b=>b.classList.contains(sel));
const activeTab=()=>Math.max(0,buttons().findIndex(b=>b.classList.contains('active')))+1;

const host=el('div','cap-exam');host.setAttribute('role','region');host.setAttribute('aria-label','會考原題');
const parent=nav.parentElement;
if(parent===document.body){
  const box=document.querySelector('body > .container');
  box?box.after(host):document.body.append(host);
}else{
  const tail=parent.querySelector(':scope > footer, :scope > .chapter-nav, :scope > .page-foot, :scope > details.source-board, :scope > details.notes');
  parent.insertBefore(host,tail);
}

function parts(k){const [y,n]=k.split('-').map(Number),[ans,file,w,h,g]=D.q[k];return {y,n,ans,file,w,h,g};}
function figure(src,w,h,alt){
  const img=el('img','cap-img');img.loading='lazy';img.decoding='async';img.alt=alt;
  img.width=w;img.height=h;img.style.width=Math.round(w*.8)+'px';img.src=BASE+src;
  return img;
}
let shown='';
function draw(){
  const tab=activeTab(),list=tabs[tab];
  shown=tab+'|'+isEn();
  host.hidden=!list;if(!list){host.replaceChildren();return;}
  const i=Math.min(cur[tab]||0,list.length-1),k=list[i],q=parts(k);
  const go=j=>{cur[tab]=(j+list.length)%list.length;draw();};

  const head=el('div','cap-head');
  head.append(el('h3','',tr('會考原題','Past CAP exam questions')),
    el('span','cap-count',tr(`本分頁 ${list.length} 題`,`${list.length} on this tab`)));
  const chips=el('div','cap-chips');
  list.forEach((id,j)=>{
    const c=parts(id),p=picked.get(id);
    const b=btn('cap-chip'+(p===undefined?'':p===c.ans?' right':' wrong'),`${c.y}-${c.n}`,()=>go(j));
    b.setAttribute('aria-pressed',j===i?'true':'false');
    b.setAttribute('aria-label',tr(`${c.y} 年第 ${c.n} 題`,`Year ${c.y}, question ${c.n}`)+(p===undefined?'':p===c.ans?' ✓':' ✗'));
    chips.append(b);
  });

  const title=tr(`${q.y} 年國中教育會考自然科｜第 ${q.n} 題`,`${q.y+1911} CAP Science · Question ${q.n}`);
  const art=el('article','cap-q'),top=el('div','cap-top');top.append(el('div','cap-title',title));
  if(R[k]!==undefined)top.append(el('span','cap-rate',tr(`全國答對率 ${R[k]}%`,`National pass rate ${R[k]}%`)));
  art.append(top);
  if(isEn())art.append(el('p','cap-note','The question is shown as printed in the original Chinese paper.'));
  if(q.g){
    const [gy,a,b]=q.g.split('-'),[gw,gh]=D.g[q.g];
    art.append(el('div','cap-sub',tr(`題組引文（第 ${a}～${b} 題）`,`Shared passage (Q${a}–${b})`)),
      figure(`${gy}/g${a}-${b}.webp`,gw,gh,title+tr(' 題組引文',' passage')));
  }
  art.append(figure(`${q.y}/${q.file}.webp`,q.w,q.h,title));

  const p=picked.get(k),opts=el('div','cap-opts');opts.setAttribute('role','group');opts.setAttribute('aria-label',title);
  [...L].forEach((ch,j)=>{
    const b=btn('cap-opt'+(p===j?(j===q.ans?' right':' wrong'):p!==undefined&&j===q.ans&&p===-1?' right':''),ch,()=>{picked.set(k,j);draw();});
    b.setAttribute('aria-pressed',p===j?'true':'false');opts.append(b);
  });
  const fb=el('p','cap-fb');fb.setAttribute('aria-live','polite');
  if(p===q.ans){fb.classList.add('right');fb.textContent=tr('✓ 答對了！','✓ Correct!');}
  else if(p===-1){fb.classList.add('right');fb.textContent=tr(`答案：${L[q.ans]}`,`Answer: ${L[q.ans]}`);}
  else if(p!==undefined){fb.classList.add('wrong');fb.textContent=tr('✗ 再想想。','✗ Not quite. Try again.');}

  const row=el('div','cap-nav');
  row.append(btn('cap-move',tr('← 上一題','← Previous'),()=>go(i-1)),
    btn('cap-move cap-show',tr('看答案','Show answer'),()=>{picked.set(k,-1);draw();}),
    el('span','cap-pos',`${i+1} / ${list.length}`),
    btn('cap-move',tr('下一題 →','Next →'),()=>go(i+1)));
  art.append(opts,fb,row);
  const keep=host.offsetHeight;host.style.minHeight=keep?keep+'px':'';
  host.replaceChildren(head,chips,art);
  paint();
  requestAnimationFrame(()=>{host.style.minHeight='';});
}
/* 有聲講解用（2027-01-02）：指定題目、公布／收起答案、在原題圖上畫記號。學生自己操作時完全不受影響。
 * 記號座標＝原圖像素 [種類, x, y, 寬, 高]；種類 hl＝螢光筆、ring＝圈起來、line＝描線、x＝刪掉。 */
let marks=[],outs=[],ro=null;
const paint=()=>{
  host.querySelectorAll('.cap-layer').forEach(n=>n.remove());
  const art=host.querySelector('.cap-q');if(!art)return;
  const img=[...art.querySelectorAll('img.cap-img')].pop();
  art.querySelectorAll('.cap-opts button').forEach(b=>b.classList.toggle('cap-out',outs.includes(b.textContent)));
  if(!marks.length||!img)return;
  const cs=getComputedStyle(img),pl=parseFloat(cs.paddingLeft),pt=parseFloat(cs.paddingTop);
  const w=img.clientWidth-pl*2,h=img.clientHeight-pt*2,nw=+img.getAttribute('width'),nh=+img.getAttribute('height');
  const layer=el('div','cap-layer');
  layer.style.cssText=`left:${img.offsetLeft+pl}px;top:${img.offsetTop+pt}px;width:${w}px;height:${h}px`;
  marks.forEach(([t,x,y,mw,mh])=>{
    const m=el('i','cap-mark cap-m-'+t);
    m.style.cssText=`left:${x/nw*100}%;top:${y/nh*100}%;width:${mw/nw*100}%;height:${mh/nh*100}%`;
    layer.append(m);
  });
  art.append(layer);
};
window.CapCards={
  show(key,{reveal=false,out=[],mark=[]}={}){
    const tab=activeTab(),list=tabs[tab];if(!list||!list.includes(key))return null;
    const same=cur[tab]===list.indexOf(key)&&(picked.get(key)===-1)===reveal;
    cur[tab]=list.indexOf(key);
    if(reveal)picked.set(key,-1);else picked.delete(key);
    marks=mark;outs=out;
    if(!same||shown!==tab+'|'+isEn()||!host.querySelector('.cap-q'))draw();else paint();
    const art=host.querySelector('.cap-q'),img=art&&[...art.querySelectorAll('img.cap-img')].pop();
    if(img&&!ro&&window.ResizeObserver){ro=new ResizeObserver(()=>paint());}
    if(ro&&img){ro.disconnect();ro.observe(img);}
    return art?{img,opts:art.querySelector('.cap-opts')}:null;
  },
  clear(){marks=[];outs=[];paint();},
  snapshot(){return {p:new Map(picked),c:Object.assign({},cur)};},
  restore(s){if(!s)return;marks=[];outs=[];picked.clear();s.p.forEach((v,k)=>picked.set(k,v));
    Object.keys(cur).forEach(k=>delete cur[k]);Object.assign(cur,s.c);draw();}
};
const refresh=()=>{if(shown!==activeTab()+'|'+isEn())draw();};
draw();
const watch=new MutationObserver(refresh);
watch.observe(nav,{attributes:true,attributeFilter:['class'],subtree:true});
watch.observe(document.documentElement,{attributes:true,attributeFilter:['lang','class']});
watch.observe(document.body,{attributes:true,attributeFilter:['class']});
document.addEventListener('click',()=>setTimeout(refresh,0));
})();
