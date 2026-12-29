/* 會考考題卡渲染器。題庫檔呼叫 ExamCards.add('<lesson>', {<第幾個分頁>: [題目, ...]})。
 * 卡片接在該分頁內容之後、「隨堂選擇題」之前；不碰動畫與有聲講解。
 * 選項順序與原卷相同（圖片式選項的圖上已印 A–D，不可打亂）。 */
(()=>{'use strict';
const LETTERS='ABCD',IMG='assets/exam_earth_1229/q',picked=new Map(),opened=new Set(),mounts=[];
const isEn=()=>document.documentElement.lang==='en'||document.body.classList.contains('lang-en');
const tr=p=>isEn()?p[1]:p[0];
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
function fig(name,label){
  const img=el('img','exq-fig');img.src=IMG+name+'.png';img.alt=label;img.loading='lazy';
  img.addEventListener('load',()=>{img.style.width=Math.round(img.naturalWidth*.9)+'px';});
  return img;
}
function tag(q){
  const y=Number(q.y),pilot=y===102;
  return tr([`${q.y} 年${pilot?'試辦':''}會考｜自然第 ${q.no} 題${q.group?'（題組節錄）':''}`,
             `${y+1911} ${pilot?'Pilot ':''}CAP · Science Q${q.no}${q.group?' (from a question set)':''}`]);
}
function card(q,key){
  const art=el('article','exq'),name=tag(q);
  art.append(el('div','exq-tag',name));
  if(q.passage)art.append(el('p','exq-passage',tr(q.passage)));
  (q.pfigs||[]).forEach(f=>art.append(fig(f,name)));
  art.append(el('p','exq-stem',tr(q.stem)));
  (q.figs||[]).forEach(f=>art.append(fig(f,name)));
  if(q.optFig)art.append(fig(q.optFig,name+tr([' 選項',' options'])));
  const opts=el('div','quiz-options'+(q.opts?'':' letters')),fb=el('p','quiz-feedback');
  opts.setAttribute('role','group');opts.setAttribute('aria-label',name);fb.setAttribute('aria-live','polite');
  const buttons=[...LETTERS].map((L,i)=>{
    const b=el('button','',q.opts?`(${L}) ${tr(q.opts[i])}`:L);b.type='button';
    b.addEventListener('click',()=>{picked.set(key,i);show();});
    opts.append(b);return b;
  });
  function show(){
    const p=picked.get(key);
    buttons.forEach((b,i)=>{b.classList.toggle('right',p===i&&i===q.ans);b.classList.toggle('wrong',p===i&&i!==q.ans);b.setAttribute('aria-pressed',p===i?'true':'false');});
    fb.className='quiz-feedback';fb.textContent='';
    if(p===undefined)return;
    const ok=p===q.ans;fb.classList.add(ok?'right':'wrong');
    fb.textContent=ok?tr(['✓ 答對了！','✓ Correct!']):'✗ '+tr(['再想想：','Not quite. '])+tr(q.hint);
  }
  const det=el('details'),ol=el('ol');
  det.open=opened.has(key);
  det.addEventListener('toggle',()=>{det.open?opened.add(key):opened.delete(key);});
  det.append(el('summary','',tr(['看解析','Show solution'])));
  q.why.forEach(s=>ol.append(el('li','',tr(s))));
  ol.append(el('li','',tr([`答案：${LETTERS[q.ans]}`,`Answer: ${LETTERS[q.ans]}`])));
  det.append(ol);art.append(opts,fb,det);show();
  return art;
}
function draw(m){
  m.host.replaceChildren(el('h3','',tr(['會考考題','Past exam questions'])),
    el('p','exq-hint',tr(['先選答案，再展開「看解析」。','Choose an answer first, then open the solution.'])),
    ...m.qs.map(q=>card(q,`${m.unit}:${q.y}-${q.no}`)));
}
function mount(m){
  const panel=document.querySelectorAll('.panel')[m.tab-1];if(!panel)return;
  if(!m.host){m.host=el('section','exam');m.host.dataset.exam=m.unit+':'+m.tab;draw(m);}
  if(m.host.parentElement!==panel)panel.insertBefore(m.host,panel.querySelector(':scope > .quiz-block'));
}
window.ExamCards={add(unit,bank){
  Object.entries(bank).forEach(([tab,qs])=>{const m={unit,tab:Number(tab),qs,host:null};mounts.push(m);mount(m);});
  window.addEventListener('load',()=>mounts.forEach(mount));
}};
new MutationObserver(()=>mounts.forEach(m=>{if(m.host)draw(m);})).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
