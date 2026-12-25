/* 物11 學生操作／老師講解（AGENTS 3.3）。只做頁面層，不改動畫檔。
   老師講解：W5.mode='tour' 連播到底；分頁 1 的三個子頁自動接力；可暫停、從頭重播、點步驟跳轉。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const SUBS = {tab1: ['drift', 'ohm', 'emf']};              /* 有子頁的分頁，依序接力 */
  const seq = () => SUBS[currentTab] || [TAB_ANIM[currentTab]];
  const key = () => TAB_ANIM[currentTab];
  const teaching = () => W5.mode === 'tour';
  const fill = $('teach-fill'), pause = $('teach-pause');
  const subBtn = name => document.querySelector('.sub-tab-btn[data-sub="sub-' + name + '"]');
  let done = false, lastTab = 'tab1';

  W5.mode = 'step';
  const register = W5.register;                      /* 本檔要排在場景檔之前：順便畫整個分頁的進度條 */
  W5.register = (name, spec) => {
    const draw = spec.draw, total = spec.steps.reduce((a, d) => a + d, 0);
    register(name, {...spec, draw(c, s) {
      draw(c, s);
      if (teaching() && name === key()) {
        const all = seq();
        fill.style.width = (100 * (all.indexOf(name) + s.t / total) / all.length).toFixed(2) + '%';
      }
    }});
  };

  function label() {
    pause.textContent = done ? tr('↺ 再播一次', '↺ Play again') : W5.isPaused(key()) ? tr('▶ 繼續', '▶ Resume') : tr('⏸ 暫停', '⏸ Pause');
  }
  /* 換子頁時讓畫布留在螢幕原來的位置 */
  function goSub(name) {
    const old = $('cvs-' + key()).getBoundingClientRect().top;
    switchSub(subBtn(name));
    const now = $('cvs-' + name).getBoundingClientRect().top;
    if (old < window.innerHeight) window.scrollBy({top: now - old, behavior: 'instant'});
  }
  function restart() {
    done = false;
    if (teaching() && key() !== seq()[0]) switchSub(subBtn(seq()[0]));
    else startCurrent();
    label();
  }
  function setMode(mode) {
    W5.mode = mode === 'teacher' ? 'tour' : 'step';
    document.body.classList.toggle('mode-teacher', teaching());
    for (const id of ['student', 'teacher']) {
      const on = id === mode, b = $('mode-' + id);
      b.classList.toggle('active', on); b.setAttribute('aria-pressed', String(on));
    }
    if (!teaching()) fill.style.width = '0%';
    restart();
  }

  W5.onEnd = name => {
    if (!teaching() || name !== key()) return;
    const tab = currentTab, all = seq(), next = all[all.indexOf(name) + 1];
    if (!next) { done = true; label(); return; }
    /* 等 W5 排完這一格再換時鐘 */
    queueMicrotask(() => { if (teaching() && currentTab === tab && key() === name) goSub(next); });
  };

  $('mode-student').onclick = () => setMode('student');
  $('mode-teacher').onclick = () => setMode('teacher');
  pause.onclick = () => {
    if (done) return restart();
    if (W5.isPaused(key())) W5.resume(key()); else W5.pause(key());
    label();
  };
  $('teach-replay').onclick = restart;
  /* 切分頁：講解模式從該分頁第一個子頁開始（切子頁也會發 motiontab，不能拉回第一頁） */
  document.addEventListener('motiontab', () => {
    const changed = currentTab !== lastTab;
    lastTab = currentTab; done = false;
    if (changed && teaching() && key() !== seq()[0]) switchSub(subBtn(seq()[0]));
    label();
  });
  document.querySelectorAll('.step-btn, .sub-tab-btn').forEach(b => b.addEventListener('click', () => { done = false; label(); }));
  document.addEventListener('langchange', label);
})();
