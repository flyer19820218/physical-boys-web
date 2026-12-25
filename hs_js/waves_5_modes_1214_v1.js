/* waves_5_modes_1214_v1.js ｜ 駐波、共鳴與都卜勒效應「學生操作／老師講解」＋動手做開關
   頁面提供：TAB_ANIM、currentTab、startCurrent()、window.WAV5_LABS = { tab: [labKey] }。 */
(function () {
  'use strict';
  let tourOn = false, paused = false, raf = 0;
  const $ = id => document.getElementById(id);
  const T = (zh, en) => (typeof LANG !== 'undefined' && LANG === 'en') ? en : zh;
  const anim = () => TAB_ANIM[currentTab];

  function fill(p) { const f = $('teach-fill'); if (f) f.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; }
  function loop() { raf = 0; if (!tourOn) return; if (window.W5 && anim()) fill(W5.progress(anim())); raf = requestAnimationFrame(loop); }
  function ensureLoop() { if (!raf && tourOn) raf = requestAnimationFrame(loop); }

  function updatePauseBtn() {
    const b = $('teach-pause'); if (!b) return;
    const zh = paused ? '▶ 繼續' : '⏸ 暫停', en = paused ? '▶ Resume' : '⏸ Pause';
    b.setAttribute('data-zh', zh); b.setAttribute('data-en', en); b.textContent = T(zh, en);
  }
  function arm() {
    if (!tourOn) return;
    /* 分頁 1：第一個子頁播完，自動接第二個子頁 */
    W5.onEnd = name => {
      if (name !== 'wyxt') return;
      setTimeout(() => { if (tourOn && !paused && currentTab === 'tab1' && TAB_ANIM.tab1 === 'wyxt') window.setSub('front'); }, 900);
    };
    ensureLoop();
  }

  const origStart = window.startCurrent;
  window.startCurrent = function () { origStart(); syncLabs(); arm(); };

  function setMode(m) {
    const teacher = m === 'teacher';
    document.body.classList.toggle('mode-teacher', teacher);
    $('mode-student').classList.toggle('active', !teacher); $('mode-student').setAttribute('aria-pressed', String(!teacher));
    $('mode-teacher').classList.toggle('active', teacher); $('mode-teacher').setAttribute('aria-pressed', String(teacher));
    tourOn = teacher; paused = false; W5.mode = teacher ? 'tour' : 'step';
    if (!teacher) { W5.onEnd = null; fill(0); }
    updatePauseBtn();
    if (!document.getElementById('introScreen')) window.startCurrent();
  }
  function togglePause() {
    if (!tourOn || !anim()) return; paused = !paused;
    if (paused) W5.pause(anim()); else W5.resume(anim());
    updatePauseBtn();
  }
  function replay() { if (!tourOn) return; paused = false; updatePauseBtn(); window.startCurrent(); }
  window.teachOnTab = function () { if (!tourOn) return; paused = false; updatePauseBtn(); fill(0); arm(); };

  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.step-btn'); if (!b || !tourOn) return;
    paused = false; updatePauseBtn(); arm();
  });

  function syncLabs() {
    const L = window.W5Lab || {}, MAP = window.WAV5_LABS || {};
    Object.keys(MAP).forEach(t => MAP[t].forEach(k => {
      const lab = L[k]; if (!lab) return;
      const desk = $('lab-' + k), q = desk && desk.parentElement.querySelector(':scope > .quiz-block');
      if (q && (desk.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_PRECEDING)) q.parentElement.insertBefore(desk, q);
      try { if (t === currentTab) lab.activate(); else lab.deactivate(); } catch (e) { console.warn('[lab]', k, e); }
    }));
  }

  $('mode-student').addEventListener('click', () => setMode('student'));
  $('mode-teacher').addEventListener('click', () => setMode('teacher'));
  $('teach-pause').addEventListener('click', togglePause);
  $('teach-replay').addEventListener('click', replay);
  document.querySelectorAll('.lang-btn').forEach(b => b.addEventListener('click', () => setTimeout(() => {
    const L = window.W5Lab || {}; Object.keys(L).forEach(k => { try { L[k].relang(); } catch (_) {} });
  }, 0)));
  window.addEventListener('load', () => { setTimeout(syncLabs, 300); setTimeout(syncLabs, 1500); });
  W5.mode = 'step';
  document.addEventListener('langchange', () => updatePauseBtn());
})();
