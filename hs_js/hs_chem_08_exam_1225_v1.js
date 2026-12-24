/* 科學班考題卡：原題五選項，點選後按「核對」。 */
(()=>{
  'use strict';
  document.querySelectorAll('.exq[data-answer]').forEach(card=>{
    const opts=[...card.querySelectorAll('.sc-opt')],multi=card.dataset.multi==='1';
    const check=card.querySelector('.sc-check'),out=card.querySelector('.sc-result');
    let state='';
    const say=()=>{out.textContent=state===''?'':state==='ok'?tr('✓ 答對了','✓ Correct'):state==='none'?tr('先點選一個選項','Pick an option first'):tr('✗ 再想想看，也可以打開解析','✗ Try again, or open the solution');};
    opts.forEach(b=>b.addEventListener('click',()=>{
      if(!multi)opts.forEach(x=>{if(x!==b)x.setAttribute('aria-pressed','false')});
      b.setAttribute('aria-pressed',String(b.getAttribute('aria-pressed')!=='true'));
      state='';say();
    }));
    check.addEventListener('click',()=>{
      const pick=opts.filter(x=>x.getAttribute('aria-pressed')==='true').map(x=>x.dataset.key).join('');
      state=!pick?'none':pick===card.dataset.answer?'ok':'no';say();
    });
    document.addEventListener('langchange',say);
  });
})();
/* 老師講解：第二分頁兩個子頁自動接播。 */
(()=>{
  'use strict';
  const end=W5.onEnd;
  W5.onEnd=(...a)=>{
    if(W5.mode==='tour'&&currentTab==='tab2'&&TAB_ANIM.tab2==='kelvin')switchSub('sub-charles');
    else if(end)end(...a);
  };
})();
