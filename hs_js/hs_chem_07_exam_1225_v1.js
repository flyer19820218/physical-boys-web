/* 歷屆試題：保留原題 A～E 順序，點選後回饋 */
(() => {
  'use strict';
  const boxes = [...document.querySelectorAll('.exam-opts')];
  const show = box => {
    const fb = box.nextElementSibling, pick = box.dataset.pick;
    if (pick === undefined) { fb.textContent = ''; return; }
    fb.textContent = pick === box.dataset.answer ? tr('答對了！展開解析核對想法。', 'Correct! Open the solution to check your reasoning.') : tr('再想一下，可以換一個選項。', 'Not yet. Try another choice.');
  };
  boxes.forEach(box => [...box.children].forEach((b, i) => b.addEventListener('click', () => {
    [...box.children].forEach(x => x.classList.remove('right', 'wrong'));
    b.classList.add(String(i) === box.dataset.answer ? 'right' : 'wrong');
    box.dataset.pick = String(i); show(box);
  })));
  document.addEventListener('langchange', () => boxes.forEach(show));
})();
