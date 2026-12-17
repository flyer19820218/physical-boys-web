/* optics_basic_4_modes_1217_v1.js ｜ 光學四「學生操作／老師講解」＋動手做開關（改自 optics_basic_2_modes_1216_v1）
   分頁 1～4 是 W5 動畫（照舊）；分頁 5「虹與霓」由 OB4Rainbow 驅動：老師講解把四個子分頁的所有步驟依序連播（每步停留 4.2 秒＋該步 ms），可暫停、重播、點步驟編號或子分頁跳轉。
   學生操作：W5.mode='step'（每步播完停住，按步驟編號才看下一步）。
   老師講解：W5.mode='tour'（從第 1 步連續播到底、不循環）；可暫停／繼續、從頭重播、點步驟編號跳轉。不顯示字幕。
   頁面要提供：TAB_ANIM、currentTab、startCurrent()、OB4RB、window.OB1_LABS = { 分頁: [labKey] }（lab 檔不存在時安全略過）。 */
(function () {
  'use strict';
  let tourOn = false, paused = false, raf = 0;
  const $ = id => document.getElementById(id);
  const T = (zh, en) => (typeof LANG !== 'undefined' && LANG === 'en') ? en : zh;
  const anim = () => TAB_ANIM[currentTab];

  /* ───────── 分頁 5：虹與霓（OB4Rainbow）的老師講解連播 ───────── */
  const RB_ORDER = ['rainbow_trace', 'rainbow_radar', 'rainbow_identity', 'rainbow_circle'], HOLD = 4200;
  let rbFlat = null, rbPos = 0, rbTimer = 0, rbT0 = 0;
  const isRb = () => currentTab === 'rainbow';
  function flat() {
    if (rbFlat) return rbFlat;
    rbFlat = []; const S = (window.OB4Rainbow && OB4Rainbow.scenes) || {};
    RB_ORDER.forEach(sub => (S[sub] ? S[sub].steps : []).forEach((st, i) => rbFlat.push({ sub, step: i + 1, st })));
    return rbFlat;
  }
  function rbShow() {
    const it = flat()[rbPos]; if (!it) return;
    note(it.st.zh + '（' + it.step + '／' + OB4Rainbow.scenes[it.sub].steps.length + '）', it.st.en);
  }
  function rbGoPos(i, animate) {
    const F = flat(); if (!F.length) return;
    rbPos = Math.max(0, Math.min(F.length - 1, i)); const it = F[rbPos];
    if (OB4RB.sub !== it.sub) OB4RB.setSub(it.sub, 1);
    OB4RB.go(it.sub, it.step, animate ? (it.st.ms || 1300) : 0);
    rbShow(); rbT0 = performance.now();
  }
  function rbSchedule() {
    clearTimeout(rbTimer); if (!tourOn || paused || !isRb()) return;
    const F = flat(), it = F[rbPos]; if (!it) return;
    rbTimer = setTimeout(() => {
      if (rbPos >= F.length - 1) { note('這個分頁講完了 ✔', 'This tab is done ✔'); return; }
      rbGoPos(rbPos + 1, true); rbSchedule();
    }, HOLD + (it.st.ms || 0));
  }
  function rbDisarm() { clearTimeout(rbTimer); rbTimer = 0; }
  function rbArm(fromStart) { if (fromStart) { rbGoPos(0, false); } rbSchedule(); ensureLoop(); }
  window.teachOnSub = function (sub) {
    if (!tourOn || !isRb()) return; paused = false; updatePauseBtn();
    rbGoPos(flat().findIndex(x => x.sub === sub), true); rbSchedule();
  };

  function note(zh, en) { const n = $('teach-note'); if (n) { n.setAttribute('data-zh', zh); n.setAttribute('data-en', en); n.textContent = T(zh, en); } }
  function fill(p) { const f = $('teach-fill'); if (f) f.style.width = Math.max(0, Math.min(1, p)) * 100 + '%'; }
  function loop() { raf = 0; if (!tourOn) return;
    if (isRb()) { const F = flat(); fill(F.length ? (rbPos + (paused ? 0 : Math.min(1, (performance.now() - rbT0) / HOLD))) / F.length : 0); }
    else if (window.W5 && anim()) fill(W5.progress(anim()));
    raf = requestAnimationFrame(loop); }
  function ensureLoop() { if (!raf && tourOn) raf = requestAnimationFrame(loop); }

  function updatePauseBtn() {
    const b = $('teach-pause'); if (!b) return;
    const zh = paused ? '▶ 繼續' : '⏸ 暫停', en = paused ? '▶ Resume' : '⏸ Pause';
    b.setAttribute('data-zh', zh); b.setAttribute('data-en', en); b.textContent = T(zh, en);
  }
  function arm() {
    if (!tourOn) return;
    if (isRb()) { note('老師講解中：連續播放', 'Teacher mode: playing'); rbArm(true); return; }
    rbDisarm();
    note('老師講解中：連續播放', 'Teacher mode: playing');
    W5.onEnd = name => { if (name === anim()) note('這個分頁講完了 ✔', 'This tab is done ✔'); };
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
    if (!teacher) { W5.onEnd = null; fill(0); rbDisarm(); }
    updatePauseBtn();
    if (!document.getElementById('introScreen')) window.startCurrent();
  }
  function togglePause() {
    if (!tourOn) return;
    if (isRb()) { paused = !paused; if (paused) { rbDisarm(); if (window.OB4Rainbow) OB4Rainbow.stop(); } else { rbT0 = performance.now(); rbSchedule(); } updatePauseBtn(); return; }
    if (!anim()) return; paused = !paused;
    if (paused) W5.pause(anim()); else W5.resume(anim());
    updatePauseBtn();
  }
  function replay() { if (!tourOn) return; paused = false; updatePauseBtn(); if (isRb()) { rbArm(true); note('老師講解中：連續播放', 'Teacher mode: playing'); } else window.startCurrent(); }
  window.teachOnTab = function () { if (!tourOn) return; paused = false; updatePauseBtn(); fill(0); if (!isRb()) rbDisarm(); arm(); };

  /* 點步驟編號：老師模式下從那一步接著連播（kit 的 go 已處理），並解除暫停 */
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.step-btn'); if (!b || !tourOn) return;
    paused = false; updatePauseBtn();
    if (isRb()) { const m = /^btn-(rainbow_\w+)-(\d+)$/.exec(b.id || ''); if (m) { const i = flat().findIndex(x => x.sub === m[1] && x.step === +m[2]); if (i >= 0) { rbPos = i; rbShow(); rbT0 = performance.now(); rbSchedule(); } } return; }
    arm();
  });

  /* 動手做：只在所屬分頁啟動 */
  function syncLabs() {
    const L = window.W5Lab || {}, MAP = window.OB1_LABS || {};
    Object.keys(MAP).forEach(t => MAP[t].forEach(k => {
      const lab = L[k]; if (!lab) return;
      /* 順序：內容 → 概念收束 → 動手做 → 隨堂練習（AGENTS 3.5） */
      const desk = $('lab-' + k), q = desk && desk.parentElement.querySelector(':scope > .exam, :scope > .exam-slot:not(:empty), :scope > .quiz-block');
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
