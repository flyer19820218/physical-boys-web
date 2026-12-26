/* 一中科學班考題藍框（2026-12-26）：放了考題解析卡（.exq）的分頁與子分頁，按鈕加藍框並在分頁列下方附一行說明。
   執行時看頁面上的考題卡在哪裡，之後增減考題不用改這支。 */
(() => {
  'use strict';
  const BLUE = '#4a9bff';
  const style = document.createElement('style');
  style.textContent =
    `.tab-btn.cap-exam,.tab-btn.cap-exam.active,.tab-btn.cap-exam:hover{border:4px solid ${BLUE};box-shadow:0 0 0 2px ${BLUE},0 0 14px rgba(74,155,255,.6)}` +
    `.sub-tab-btn.cap-exam,.sub-tab-btn.cap-exam.active,.sub-tab-btn.cap-exam:hover{border:3px solid ${BLUE};border-radius:10px}` +
    `.cap-legend{display:flex;justify-content:center;align-items:center;gap:10px;margin:-8px 0 20px;font-size:22px;color:#f6f3ea}` +
    `.cap-legend i{flex:none;width:30px;height:20px;border:4px solid ${BLUE};border-radius:6px}`;
  document.head.appendChild(style);

  const subButton = (panel, view) => [...panel.querySelectorAll('.sub-tab-btn[data-sub]')]
    .find(b => view.id === b.dataset.sub || view.id.endsWith('-' + b.dataset.sub));

  function mark() {
    let found = false;
    document.querySelectorAll('.exq').forEach(card => {
      const panel = card.closest('.tab-view');
      if (!panel) return;
      const tab = document.querySelector(`.tab-btn[data-tab="${panel.id}"]`);
      if (tab) { tab.classList.add('cap-exam'); found = true; }
      const view = card.closest('.sub-view');
      const sub = view && subButton(panel, view);
      if (sub) sub.classList.add('cap-exam');
    });
    const tabs = document.querySelector('.tabs');
    if (!found || !tabs || document.querySelector('.cap-legend')) return;
    const zh = '藍框分頁有臺中一中科學班考題', en = 'Blue frame: TCFSH science class exam questions';
    const legend = document.createElement('div');
    legend.className = 'cap-legend';
    legend.innerHTML = '<i aria-hidden="true"></i><span></span>';
    const span = legend.querySelector('span');
    span.dataset.zh = zh;
    span.dataset.en = en;
    span.textContent = document.documentElement.lang === 'en' ? en : zh;
    tabs.insertAdjacentElement('afterend', legend);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mark);
  else mark();
  addEventListener('load', mark);
})();
