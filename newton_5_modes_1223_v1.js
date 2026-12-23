/* newton_5_modes_1223_v1.js ｜ 學生操作／老師講解＋動手做開關（改自 newton_3_modes，子分頁依序接力）
   學生操作：W5.mode='step'。老師講解：'tour'，連續播放、可暫停／重播／點編號跳步，同分頁子頁自動接力，不顯示字幕。 */
(function () {
  'use strict';
  let tourOn = false, paused = false, raf = 0, relay = 0;
  const $ = id => document.getElementById(id);
  const T = (zh, en) => (typeof LANG !== 'undefined' && LANG === 'en') ? en : zh;
  const anim = () => animName();

  function note(zh, en) { const n = $('teach-note'); if (n) { n.setAttribute('data-zh', zh); n.setAttribute('data-en', en); n.textContent = T(zh, en); } }
  function fill(p) { const f = $('teach-fill'); if (f) f.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; }
  function loop() { raf = 0; if (!tourOn) return; if (window.W5 && anim()) fill(W5.progress(anim())); raf = requestAnimationFrame(loop); }
  function updatePauseBtn() {
    const b = $('teach-pause'); if (!b) return;
    const zh = paused ? '▶ 繼續' : '⏸ 暫停', en = paused ? '▶ Resume' : '⏸ Pause';
    b.setAttribute('data-zh', zh); b.setAttribute('data-en', en); b.textContent = T(zh, en);
  }
  function cancelRelay() { if (relay) { clearTimeout(relay); relay = 0; } }
  const nextSub = () => { const a = SUBS[currentTab]; return a[a.indexOf(currentSub) + 1]; };
  function goRelay() { relay = 0; if (!tourOn) return; if (paused) { relay = setTimeout(goRelay, 500); return; } const n = nextSub(); if (n) setSub(n); }
  function arm() {
    if (!tourOn) return;
    cancelRelay();
    note('老師講解中：連續播放', 'Teacher mode: playing');
    W5.onEnd = name => {
      if (name !== anim()) return;
      if (nextSub()) { if (!relay) relay = setTimeout(goRelay, 2500); }
      else note('這個分頁講完了 ✔', 'This tab is done ✔');
    };
    if (!raf) raf = requestAnimationFrame(loop);
  }

  const origStart = window.startCurrent;
  window.startCurrent = function () { origStart(); syncLabs(); arm(); };

  function setMode(m) {
    const teacher = m === 'teacher';
    cancelRelay();
    document.body.classList.toggle('mode-teacher', teacher);
    $('mode-student').classList.toggle('active', !teacher); $('mode-student').setAttribute('aria-pressed', String(!teacher));
    $('mode-teacher').classList.toggle('active', teacher); $('mode-teacher').setAttribute('aria-pressed', String(teacher));
    tourOn = teacher; paused = false; W5.mode = teacher ? 'tour' : 'step';
    if (!teacher) { W5.onEnd = null; fill(0); }
    updatePauseBtn();
    if (teacher) markSub(SUBS[currentTab][0]);
    if (!document.getElementById('introScreen')) window.startCurrent();
  }
  function togglePause() {
    if (!tourOn || !anim()) return; paused = !paused;
    if (paused) W5.pause(anim()); else W5.resume(anim());
    updatePauseBtn();
  }
  function replay() {
    if (!tourOn) return; paused = false; updatePauseBtn(); cancelRelay();
    markSub(SUBS[currentTab][0]);
    window.startCurrent();
  }
  window.teachOnTab = function () { syncLabs(); if (!tourOn) return; paused = false; updatePauseBtn(); fill(0); arm(); };

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.step-btn'); if (!b || !tourOn) return;
    paused = false; updatePauseBtn(); arm();
  });

  /* 動手做：由 newton_5_labs 依目前子頁重畫／啟動 */
  function syncLabs() { if (typeof n5LabDraw === 'function') n5LabDraw(); }

  $('mode-student').addEventListener('click', () => setMode('student'));
  $('mode-teacher').addEventListener('click', () => setMode('teacher'));
  $('teach-pause').addEventListener('click', togglePause);
  $('teach-replay').addEventListener('click', replay);
  W5.mode = 'step';
  document.addEventListener('langchange', () => updatePauseBtn());
})();
