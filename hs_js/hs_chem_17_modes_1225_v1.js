/* hs_chem_17（化學平衡與沉澱溶解）「學生操作／老師講解」（AGENTS 3.3；只做頁面層，不改動畫檔）。
   學生操作：一次播一步，播完停住。
   老師講解：整個分頁連播到底；第 2 分頁的濃度→壓力→溫度自動接力；可暫停、從頭重播、點步驟編號跳轉。
   要接在 work_5_kit、anim_progress_bar 之後、各動畫檔之前。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const GAP = 1800;                                   /* 一個子頁播完到接下一頁的間隔（毫秒） */
  const SUBS = ['conc', 'press', 'temp'];             /* 第 2 分頁的子頁順序 */
  const fill = $('teach-fill'), pause = $('teach-pause');
  const key = () => currentTab === 'tab2' ? currentSub : TAB_ANIM[currentTab];
  let done = false, timer = 0, waiting = null;        /* waiting：等著接播的下一個子頁 */

  W5.mode = 'step';
  const register = W5.register;
  W5.register = (name, spec) => {
    const draw = spec.draw, starts = [];
    let total = 0;
    spec.steps.forEach(d => { starts.push(total); total += d; });
    register(name, {...spec, draw(c, s) {
      draw(c, s);
      AnimBar.draw(c, 960, starts, total, s.t);
      if (W5.mode !== 'tour' || name !== key()) return;
      const p = s.t / total, i = SUBS.indexOf(name);
      fill.style.width = (100 * (i < 0 ? p : (i + p) / SUBS.length)).toFixed(2) + '%';
    }});
  };

  const teaching = () => W5.mode === 'tour';
  function label() {
    const held = waiting ? !timer : W5.isPaused(key());
    pause.textContent = done ? tr('再播一次', 'Play again') : held ? tr('▶ 繼續', '▶ Resume') : tr('⏸ 暫停', '⏸ Pause');
  }
  function clear() { clearTimeout(timer); timer = 0; waiting = null; done = false; }

  const switchTabBase = window.switchTab, setSubBase = window.setSub;
  window.setSub = k => { clear(); setSubBase(k); label(); };
  window.switchTab = tab => {
    clear(); fill.style.width = '0';
    switchTabBase(tab);
    if (teaching() && tab === 'tab2') setSubBase(SUBS[0]);   /* 老師講解從第一個子頁開始 */
    label();
  };

  function next() {
    const k = waiting; clear(); setSubBase(k); label();
    const stage = $('cvs-' + k).parentElement, r = stage.getBoundingClientRect();
    if (r.top < 0 || r.bottom > window.innerHeight) stage.scrollIntoView({behavior: 'smooth', block: 'start'});
  }
  W5.onEnd = name => {
    if (name !== key()) return;
    const i = SUBS.indexOf(name);
    if (currentTab === 'tab2' && i < SUBS.length - 1) { waiting = SUBS[i + 1]; timer = setTimeout(next, GAP); }
    else done = true;
    setTimeout(label, 0);                             /* 等播放器把狀態設好 */
  };

  function restart() {
    clear();
    if (currentTab === 'tab2') setSubBase(teaching() ? SUBS[0] : currentSub);
    else startCurrent();
    label();
  }
  for (const id of ['student', 'teacher']) {
    $('mode-' + id).addEventListener('click', () => {
      W5.mode = id === 'student' ? 'step' : 'tour';
      document.body.classList.toggle('mode-teacher', id === 'teacher');
      document.querySelectorAll('.mode-pill').forEach(b => {
        const on = b.id === 'mode-' + id;
        b.classList.toggle('active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      fill.style.width = '0';
      restart();
    });
  }
  pause.addEventListener('click', () => {
    if (done) return restart();
    if (waiting) {                                    /* 換子頁的空檔按暫停 */
      if (timer) { clearTimeout(timer); timer = 0; } else return next();
    } else if (W5.isPaused(key())) W5.resume(key());
    else W5.pause(key());
    label();
  });
  $('teach-replay').addEventListener('click', restart);
  document.querySelectorAll('.step-btn').forEach(b => b.addEventListener('click', () => { clear(); setTimeout(label, 0); }));
  document.addEventListener('langchange', () => setTimeout(label, 0));
})();
