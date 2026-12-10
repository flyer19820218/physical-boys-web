/* conc4_anim_boot_1210_v1.js ｜ concerntration_4 步驟動畫（W5）的頁面層接線
 * 分頁 → 動畫名稱（之後各分頁做好一支就加一行）。學生操作＝W5.mode 'step'（一步播完停住）。
 * 只做：切分頁時啟動該分頁動畫、停掉其他；進頁面時啟動目前分頁動畫。不改動畫、不開新 rAF。 */
(function () {
  'use strict';
  const MAP = { tab1: 'air', tab2: 'o2', tab3: 'co2', tab4: 'ice' };
  let sub4 = 'ice';   /* 分頁 4 的子分頁：ice（乾冰）／noble（惰性氣體） */
  function activeTab() { const t = document.querySelector('.tab-content.active'); return t ? t.id : 'tab1'; }
  function startFor(id) {
    const name = id === 'tab4' ? sub4 : MAP[id];
    if (!window.W5) return;
    if (!name || !W5.info(name)) { W5.stopAll(); return; }
    W5.start(name);
  }
  function boot() {
    if (!window.W5) return;
    W5.mode = 'step';
    const orig = window.switchTab;
    if (typeof orig === 'function' && !orig.__c4wrapped) {
      const wrapped = function (id) { const r = orig.apply(this, arguments); startFor(id); return r; };
      wrapped.__c4wrapped = true;
      window.switchTab = wrapped;
    }
    startFor(activeTab());
  }
  window.setSub4 = function (sub) {
    const p = document.getElementById('tab4'); if (!p) return;
    sub4 = sub;
    p.querySelectorAll('.sub-view').forEach(v => v.classList.toggle('active', v.id === 'sv-' + sub));
    p.querySelectorAll('.sub-tab-btn').forEach(b => b.classList.toggle('active', b.dataset.sub === sub));
    if (p.classList.contains('active')) startFor('tab4');
  };
  window.c4AnimStart = startFor;
  if (document.readyState === 'complete') boot(); else window.addEventListener('load', boot);
})();
