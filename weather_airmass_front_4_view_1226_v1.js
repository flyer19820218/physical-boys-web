/* weather_airmass_front_4_view_1226_v1.js ｜ 頁面層：決定現在播哪一支 W5 動畫。
   學生操作（AGENTS 3.2）：切入自動播第 1 步、播完停住；按編號才播下一步。
   同一分頁有兩支動畫時，只播畫面上露出最多的那一支（全站只有一條 RAF）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined') return;
  W5.mode = 'step';
  const ANIMS = [
    ['wfAir', 'afCanvas'], ['wfSeason', 'amCanvas'], ['wfMonsoon', 'moCanvas'],
    ['wfRidge', 'twCanvas'], ['wfFront', 'cfCanvas'], ['wfStay', 'sfCanvas']
  ];
  let cur = null, queued = false;
  /* 畫布在視窗裡露出的比例（0～1）；不在目前分頁＝0 */
  function shown(id) {
    const cv = document.getElementById(id); if (!cv) return 0;
    const r = cv.getBoundingClientRect(); if (!r.height) return 0;
    return Math.max(0, Math.min(r.bottom, innerHeight) - Math.max(r.top, 0)) / Math.min(r.height, innerHeight);
  }
  const drawn = new Set();   /* 還沒輪到播放的畫布先畫第一格，捲動時不會看到空白框 */
  function pick() {
    queued = false;
    if (document.getElementById('introScreen')) return;
    let best = null, bv = 0.35;
    ANIMS.forEach(([name, id]) => {
      const v = shown(id); if (v > bv) { bv = v; best = name; }
      if (v > 0 && !drawn.has(name) && name !== cur) { drawn.add(name); W5.seek(name, 0.8); }
    });
    if (best === cur) return;
    /* 目前這支還大致看得到就不要搶走，避免捲動時來回重播 */
    if (cur) { const now = shown(ANIMS.find(a => a[0] === cur)[1]); if (now > 0.35 && bv - now < 0.2) return; if (!best && now > 0) return; }
    if (cur) W5.stop(cur);
    cur = best;
    if (cur) { drawn.add(cur); W5.start(cur); }
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(pick); } }
  addEventListener('scroll', queue, { passive: true, capture: true });
  addEventListener('resize', queue);
  /* 切分頁、進出全螢幕、按鈕與封面點擊之後重新判斷 */
  document.addEventListener('click', () => { setTimeout(queue, 60); setTimeout(queue, 850); });
  document.addEventListener('keyup', () => setTimeout(queue, 850));
  addEventListener('load', queue);
  /* 換語言時，停著沒在播的畫布要重畫 */
  document.addEventListener('click', e => {
    if (!(e.target.closest && e.target.closest('.lang-pill'))) return;
    ANIMS.forEach(([name]) => { if (name !== cur && drawn.has(name)) W5.seek(name, 0.8); });
  });
  /* 點步驟鈕＝這支就是目前播放的動畫 */
  const go = W5.go;
  W5.go = function (name, n) { cur = name; go(name, n); };
})();
