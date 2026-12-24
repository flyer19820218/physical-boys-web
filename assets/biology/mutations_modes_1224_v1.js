/* mutations_modes_1224_v1.js ｜ biology_mutations 的「✋ 學生操作／👩‍🏫 老師講解」（AGENTS 3.3；只做外層加法）
   只透過 window.LivingBook 的 setTab／action／getState／getTab 操作，不改框架與課程檔。
   學生操作（預設）：按哪一步播哪一步，播完停住（state.running=false）；切入分頁／子頁就播第一步。
   老師講解：照 PLAN 從第一個分頁一路播到最後；沒有步驟的畫面停 10 秒。不顯示字幕（圖下說明框暫時收起）。
   計時一律用框架的 state.elapsed：封面沒關、分頁切到背景、暫停時都不會走。 */
(() => {
  'use strict';
  const B = window.LivingBook;
  const tabsNav = document.getElementById('lessonTabs');
  if (!B || !tabsNav) return;
  const $ = id => document.getElementById(id);
  const T = (zh, en) => document.documentElement.lang === 'en' ? en : zh;

  const HOLD = 10;                 /* 沒有步驟的畫面停留秒數 */
  const tabButtons = () => Array.from(tabsNav.querySelectorAll('.tab-btn'));
  const tabIndex = () => tabButtons().findIndex(b => b.dataset.tab === B.getTab().id);

  /* 一步的秒數＝課程檔 stageClock(s,t,n,per) 的 per（連續播放時每一步的長度） */
  function per(id, s) {
    if (id === 'scale') return s.kind === 'gene' ? 6 : 7;
    if (id === 'cause') return 5.5;
    if (id === 'carrier') return s.view === 1 ? 6 : 5;
    return 5;
  }
  const stepCount = () => {
    const g = B.getTab().controls(B.getState()).find(x => x.items.some(i => i.key === 'phase'));
    return g ? g.items.filter(i => i.value >= 0).length : 0;
  };

  /* ── 老師講解的播放順序：[分頁, 子頁設定（依序呼叫 action）, 步驟數, 每步秒數] ── */
  const PLAN = [
    [0, [['view', 0], ['animal', 0]], 0], [0, [['view', 1], ['animal', 0]], 3, 5],
    [0, [['view', 0], ['animal', 1]], 0], [0, [['view', 1], ['animal', 1]], 3, 5],
    [0, [['view', 0], ['animal', 2]], 0], [0, [['view', 1], ['animal', 2]], 0],
    [0, [['view', 2]], 3, 5],
    [1, [['kind', 'gene']], 4, 6], [1, [['kind', 'chrom']], 4, 7],
    ...[0, 1, 2, 3].map(c => [2, [['where', 'soma'], ['cause', c]], 4, 5.5]),
    ...[1, 2, 3].map(c => [2, [['where', 'germ'], ['cause', c]], 4, 5.5]),   /* 紫外線照不到生殖細胞 */
    [3, [['view', 0]], 4, 5], [3, [['view', 1]], 4, 6]
  ];
  const SEG = [];
  PLAN.forEach(([tab, set, n, sec]) => {
    if (!n) SEG.push({ tab, set, step: -1, dur: HOLD });
    else for (let k = 0; k < n; k++) SEG.push({ tab, set, step: k, dur: sec });
  });
  const TOTAL = SEG.reduce((a, g) => a + g.dur, 0);

  let teacher = false, paused = false, done = false, at = 0;
  let watch = null;   /* {state, from, dur, cb}：state.elapsed 走到 from+dur 就呼叫 cb */

  const run = on => { B.getState().running = on; };
  function arm(dur, cb, from) { const s = B.getState(); watch = { state: s, from: from ?? (s.elapsed || 0), dur, cb }; }

  /* ── 學生操作 ── */
  function studentPlay() {
    const s = B.getState(), n = stepCount();
    watch = null; run(true);
    if (!n) { B.draw(); return; }
    if (s.phase >= 0) arm(per(B.getTab().id, s), () => run(false));
    else arm(n * per(B.getTab().id, s) - .12, () => run(false), s.start || 0);   /* 連續播放：播一輪停在最後一步 */
  }
  /* 切入分頁／子頁：有步驟就播第一步，沒有步驟照原本畫面 */
  function studentEnter() {
    const s = B.getState();
    if (B.getTab().id === 'albino') B.action('view', s.view);    /* 比一比的線索重新出現 */
    if (stepCount()) B.action('phase', 0);
    studentPlay();
  }

  /* ── 老師講解 ── */
  function play(i) {
    const g = SEG[i], prev = SEG[at];
    const same = i > 0 && at === i - 1 && !done && prev.set === g.set;   /* 同一子頁的下一步 */
    at = i; done = false;
    if (!same) {
      if (tabIndex() !== g.tab) B.setTab(g.tab);
      g.set.forEach(([k, v]) => B.action(k, v));
      showStage();                 /* 換子頁時控制列高度會變，重新對齊畫布 */
    }
    if (g.step >= 0) B.action('phase', g.step);
    run(!paused);
    arm(g.dur, () => {
      if (at < SEG.length - 1) play(at + 1);
      else { done = true; run(false); watch = null; updateBar(); }
    });
    updateBar();
  }
  function jump(i) { paused = false; at = -1; play(i); }
  /* 老師講解中點了子頁／步驟：找到對應的段落，從那裡接著播 */
  function syncFromPage(toFirstStep) {
    const s = B.getState(), tab = tabIndex();
    const match = g => g.tab === tab && g.set.every(([k, v]) => s[k] === v);
    let i = SEG.findIndex(g => match(g) && (toFirstStep || g.step < 0 || g.step === s.phase));
    if (i < 0) i = SEG.findIndex(g => g.tab === tab);
    jump(i);
  }

  function setMode(m) {
    const t = m === 'teacher';
    if (t === teacher) return;
    teacher = t; paused = false; done = false; watch = null;
    document.body.classList.toggle('mm-teacher', t);
    [['mode-student', !t], ['mode-teacher', t]].forEach(([id, on]) => { $(id).classList.toggle('active', on); $(id).setAttribute('aria-pressed', String(on)); });
    if (t) { jump(0); }
    else restore();
  }
  /* 回學生模式：四個分頁的子頁、步驟、時間全部回到剛進來的樣子（留在目前分頁） */
  function restore() {
    const here = tabIndex();
    tabButtons().forEach((_, i) => {
      B.setTab(i);
      const s = B.getState();
      Object.assign(s, B.getTab().init(), { elapsed: 0, shown: 0, notes: s.notes });
    });
    B.setTab(here);
    studentEnter();
  }

  function togglePause() {
    if (!teacher || done) return;
    paused = !paused; run(!paused); updateBar();
  }
  function showStage() {
    requestAnimationFrame(() => $('media').scrollIntoView({ behavior: 'smooth', block: 'end' }));
  }

  /* ── 模式列（外觀照 work_5） ── */
  const css = document.createElement('style');
  css.textContent = `
  #modeBar{display:flex;flex-direction:column;align-items:center;gap:8px;margin:0 0 20px}
  #modeBar .mode-row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
  #modeBar .mode-pill{min-height:52px;padding:8px 26px;border-radius:999px;font-size:21px;font-weight:700;line-height:1.3;background:transparent;color:var(--chalk-muted);border:2px dashed #3b6e52;touch-action:manipulation;transition:all .2s}
  #modeBar .mode-pill.active{background:var(--chalk-yellow);color:var(--bg-base);border:2px solid var(--chalk-yellow);box-shadow:0 0 14px rgba(255,224,102,.35)}
  #modeBar .mode-hint{font-size:17px;color:var(--chalk-muted);text-align:center;line-height:1.5;max-width:900px}
  #teachBar{display:none;position:sticky;top:6px;z-index:17000;width:min(600px,100%);margin:0 auto 14px;padding:8px 12px;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;background:var(--bg-panel,#17332a);border:1px solid var(--rule-color,#3b6e52);border-radius:12px}
  body.mm-teacher #teachBar{display:flex}
  #teachBar .teach-btn{min-height:44px;padding:6px 18px;border-radius:8px;font-size:18px;font-weight:700;line-height:1.3;background:transparent;color:#33cc99;border:2px solid #33cc99;touch-action:manipulation}
  #teachBar .teach-track{flex:1 1 120px;min-width:100px;height:10px;border-radius:6px;background:rgba(255,255,255,.14);overflow:hidden}
  #teachBar .teach-fill{height:100%;width:0;background:var(--chalk-yellow);border-radius:6px}
  #teachBar .teach-note{flex:1 1 100%;text-align:center;font-size:18px;line-height:1.5;color:var(--chalk-yellow)}
  #teachBar .teach-note:empty{display:none}
  #playButton{display:none}
  body.mm-teacher #resetButton,body.mm-teacher .workspace>.caption{display:none}
  body.mm-teacher .bench:not(.expanded) .media canvas{max-width:min(100%,var(--mm-fit,100%))}`;
  document.head.append(css);

  const el = (tag, cls, id, zh, en) => {
    const n = document.createElement(tag); n.className = cls; if (id) n.id = id;
    if (tag === 'button') n.type = 'button';
    if (zh !== undefined) { n.dataset.zh = zh; n.dataset.en = en; n.textContent = T(zh, en); }
    return n;
  };
  const bar = el('div', 'mode-bar', 'modeBar'); bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', '使用模式');
  const row = el('div', 'mode-row');
  const bS = el('button', 'mode-pill active', 'mode-student', '✋ 學生操作', '✋ Student: hands-on');
  const bT = el('button', 'mode-pill', 'mode-teacher', '👩‍🏫 老師講解', '👩‍🏫 Teacher: guided tour');
  bS.setAttribute('aria-pressed', 'true'); bT.setAttribute('aria-pressed', 'false');
  row.append(bS, bT);
  bar.append(row, el('div', 'mode-hint', '',
    '老師講解：從第一個分頁開始一路播到最後，可暫停、從頭重播，也可以點分頁或步驟跳著看。學生操作：每個步驟播完就停住，想看下一步請按步驟鈕。',
    'Teacher: plays from the first tab to the end; pause, replay, or press a tab or step to jump. Student: each step plays once and stops; press a step button to see the next.'));
  const teach = el('div', 'teach-bar', 'teachBar');
  const bP = el('button', 'teach-btn', 'teach-pause', '⏸ 暫停', '⏸ Pause');
  const bR = el('button', 'teach-btn', 'teach-replay', '↺ 從頭重播', '↺ Replay');
  const track = el('div', 'teach-track'), fill = el('div', 'teach-fill', 'teach-fill'), note = el('div', 'teach-note', 'teach-note', '', '');
  track.append(fill); teach.append(bP, bR, track, note);
  tabsNav.before(bar, teach);

  function label(n, zh, en) { n.dataset.zh = zh; n.dataset.en = en; n.textContent = T(zh, en); }
  function updateBar() {
    label(bP, paused ? '▶ 繼續' : '⏸ 暫停', paused ? '▶ Resume' : '⏸ Pause');
    bP.disabled = done;
    label(note, done ? '全部播完 ✔' : '', done ? 'All done ✔' : '');
  }

  bS.addEventListener('click', () => setMode('student'));
  bT.addEventListener('click', () => setMode('teacher'));
  bP.addEventListener('click', togglePause);
  bR.addEventListener('click', () => { if (teacher) jump(0); });

  /* 框架自己的按鈕處理完之後（冒泡到 document）才輪到這裡 */
  document.addEventListener('click', e => {
    const hit = sel => e.target.closest && e.target.closest(sel);
    if (hit('.tab-btn')) {
      if (teacher) jump(SEG.findIndex(g => g.tab === tabIndex())); else studentEnter();
    } else if (hit('#resetButton')) { if (!teacher) studentEnter(); }
    else {
      const b = hit('button[data-key]');   /* 控制列按完就重畫，按鈕已離開 #controls */
      if (b) pageChanged(b.dataset.key);
    }
  });
  function pageChanged(key) {
    if (teacher) syncFromPage(key !== 'phase' || B.getState().phase < 0);
    else if (key === 'phase') studentPlay();
    else { if (stepCount()) B.action('phase', 0); studentPlay(); }
  }
  /* 點畫布裡的卡片（選動物、原因、突變種類）也算換子頁 */
  const canvas = $('lessonCanvas');
  const sig = () => { const s = B.getState(); return [s.view === 2 ? '' : s.animal, s.view, s.kind, s.cause, s.where].join('|'); };
  let before = '';
  canvas.addEventListener('pointerdown', () => { before = sig(); });
  canvas.addEventListener('pointerup', () => { if (before && sig() !== before) pageChanged('canvas'); before = ''; });

  /* 老師講解：畫布＋控制列（暫停鈕）要同時看得到；螢幕不夠高（電視模式）就把畫布縮小一點 */
  let shownDone = -1, shownFit = 0;
  function fitStage() {
    const fit = Math.round((window.innerHeight / (window.__tvZoom || 1) - 84) * 1.6);
    if (fit === shownFit) return;
    shownFit = fit; $('bench').style.setProperty('--mm-fit', fit + 'px');
    if (teacher) showStage();
  }
  function loop() {
    fitStage();
    const w = watch, s = B.getState();
    let elapsed = 0;
    if (w && w.state === s) {
      elapsed = (s.elapsed || 0) - w.from;
      if (elapsed >= w.dur && !paused) { watch = null; w.cb(); elapsed = teacher && !done ? 0 : w.dur; }
    }
    if (teacher) {
      const p = done ? 1 : (SEG.slice(0, at).reduce((a, g) => a + g.dur, 0) + Math.min(elapsed, SEG[at].dur)) / TOTAL;
      if (p !== shownDone) { fill.style.width = p * 100 + '%'; shownDone = p; }
    }
    requestAnimationFrame(loop);
  }

  window.MutationModes = { total: TOTAL, segments: SEG, where: () => ({ at, done, paused, teacher }) };
  studentEnter();
  requestAnimationFrame(loop);
})();
