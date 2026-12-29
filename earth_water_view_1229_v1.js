/* earth_water_view_1229_v1.js ｜ 水與陸地單元的 W5 頁面層：決定現在播哪一支動畫。
   學生操作（AGENTS 3.2）：切入自動播第 1 步、播完停住；按編號才播下一步；同時只播露出最多的那一支。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined') return;
  W5.mode = 'step';
  const ANIMS = [...document.querySelectorAll('canvas[data-w5]')].map(c => [c.dataset.w5, c.id]);
  let cur = null, queued = false, seen = false;
  const shown = id => {
    const r = document.getElementById(id).getBoundingClientRect(); if (!r.height) return 0;
    return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.min(r.height, innerHeight);
  };
  const drawn = new Set();
  const teaching = () => !!document.querySelector('#mode-teacher.active');
  function pick() {
    queued = false;
    if (document.getElementById('introScreen')) return;
    /* 老師講解時由頁面的導覽控制播哪一步，這裡只負責「離開畫面就停」 */
    let best = null, bv = 0.35;
    ANIMS.forEach(([name, id]) => {
      const v = shown(id); if (v > bv) { bv = v; best = name; }
      if (v > 0 && !drawn.has(name) && name !== cur) { drawn.add(name); W5.seek(name, 0.8); }
    });
    if (teaching()) {   /* 捲動途中畫面還沒到不算離開：看得到過、又看不到了才停 */
      if (cur) { const v = shown(ANIMS.find(a => a[0] === cur)[1]); if (v) seen = true; else if (seen) { W5.stop(cur); cur = null; } }
      return;
    }
    if (best === cur) return;
    if (cur) { const now = shown(ANIMS.find(a => a[0] === cur)[1]); if (now > 0.35 && bv - now < 0.2) return; if (!best && now > 0) return; W5.stop(cur); }
    cur = best;
    if (cur) { drawn.add(cur); W5.start(cur); }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(pick); } }
  addEventListener('scroll', queue, { passive: true, capture: true });
  addEventListener('resize', queue);
  document.addEventListener('click', () => { setTimeout(queue, 60); setTimeout(queue, 850); });
  document.addEventListener('keyup', () => setTimeout(queue, 850));
  addEventListener('load', queue);
  document.addEventListener('click', e => {
    if (!(e.target.closest && e.target.closest('.lang-pill, .language-switch'))) return;
    setTimeout(() => ANIMS.forEach(([name]) => { if (name !== cur && drawn.has(name)) W5.seek(name, 0.8); }), 0);
  });
  const go = W5.go;
  W5.go = function (name, n) { cur = name; seen = false; drawn.add(name); go(name, n); };
})();
