/* 一中科學班考題卡：原題五選項，單選或多選；先作答、按「對答案」才標示對錯。 */
(() => {
  'use strict';
  const tr_ = (zh, en) => (document.documentElement.lang === 'en' ? en : zh);
  document.querySelectorAll('.exq').forEach(card => {
    const answer = card.dataset.answer, multi = card.dataset.multi === '1';
    const buttons = [...card.querySelectorAll('.ex-opts button')];
    const result = card.querySelector('.ex-result');
    let checked = false;
    const picked = () => buttons.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.dataset.k).join('');
    function paint() {
      buttons.forEach(b => {
        const on = b.getAttribute('aria-pressed') === 'true', ok = answer.includes(b.dataset.k);
        b.classList.toggle('right', checked && ok);
        b.classList.toggle('wrong', checked && on && !ok);
      });
      if (!checked) { result.textContent = ''; return; }
      const list = [...answer].join(tr_('、', ', '));
      result.textContent = picked() === answer
        ? tr_('答對了！答案 ', 'Correct! Answer: ') + list
        : tr_('再想想。本頁解答 ', 'Not quite. Answer: ') + list;
    }
    buttons.forEach(b => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      if (!multi) buttons.forEach(o => o.setAttribute('aria-pressed', 'false'));
      b.setAttribute('aria-pressed', String(on));
      checked = false; paint();
    }));
    card.querySelector('.ex-check').addEventListener('click', () => {
      if (!picked()) { result.textContent = tr_('請先選答案。', 'Pick an answer first.'); return; }
      checked = true; paint();
    });
    document.addEventListener('langchange', paint);
  });
})();
