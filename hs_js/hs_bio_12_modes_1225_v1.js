/* 生2 學生操作／老師講解（AGENTS 3.3）。只做頁面層，不改動畫檔。
   老師講解：W5.mode='tour' 連播本分頁到底；可暫停、從頭重播、點步驟跳轉。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const key = () => TAB_ANIM[currentTab];
  const teaching = () => W5.mode === 'tour';
  const fill = $('teach-fill'), pause = $('teach-pause');
  let done = false;

  W5.mode = 'step';
  const register = W5.register;                      /* 本檔要排在場景檔之前：順便畫整個分頁的進度條 */
  W5.register = (name, spec) => {
    const draw = spec.draw, total = spec.steps.reduce((a, d) => a + d, 0);
    register(name, {...spec, draw(c, s) {
      draw(c, s);
      if (teaching() && name === key()) fill.style.width = (100 * s.t / total).toFixed(2) + '%';
    }});
  };

  function label() {
    pause.textContent = done ? tr('↺ 再播一次', '↺ Play again') : W5.isPaused(key()) ? tr('▶ 繼續', '▶ Resume') : tr('⏸ 暫停', '⏸ Pause');
  }
  function restart() {
    done = false;
    startCurrent();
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
    done = true; label();
  };

  $('mode-student').onclick = () => setMode('student');
  $('mode-teacher').onclick = () => setMode('teacher');
  pause.onclick = () => {
    if (done) return restart();
    if (W5.isPaused(key())) W5.resume(key()); else W5.pause(key());
    label();
  };
  $('teach-replay').onclick = restart;
  document.addEventListener('motiontab', () => { done = false; label(); });
  document.querySelectorAll('.step-btn').forEach(b => b.addEventListener('click', () => { done = false; label(); }));
  document.addEventListener('langchange', label);
})();
