/* 原子與週期表單元（atomics_1～4）的「老師講解」劇本，2026-12-24。引擎：assets/electrolyte_modes_1207_v1.js（AGENTS 3.3）。
 * 劇本只按頁面原本的按鈕，不改動畫。猜一猜的步驟會先停 8 秒（讓老師問全班），再選正確答案。老師講解不顯示字幕。 */
(() => {
  'use strict';
  const lesson = (location.pathname.match(/atomics_(\d)/) || [])[1]; if (!lesson) return;
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const press = s => { const b = typeof s === 'string' ? $(s) : s; if (b && !b.disabled) b.click(); };
  /* 按一下按鈕、停幾秒 */
  const tap = (sel, wait, scroll) => ({ scroll, wait: wait || 4, act: () => press(sel) });
  const labs = () => (typeof LABS !== 'undefined' ? LABS : {});

  /* 一座「按鈕實驗台」的所有步驟。ans＝猜一猜的正確選項代號。
   * 引擎在 again.done() 成立前，每當 ready() 就再呼叫一次 act：按鈕步驟用它重按（動畫還沒跑完時），猜一猜步驟用它在 8 秒後作答。 */
  function benchSteps(id, ans) {
    const L = labs()[id]; if (!L) return [];
    return L.cfg.flow.map((f, i) => {
      let settled = 0, shown = 0;
      const done = () => {
        const l = labs()[id];
        if (l.cur || l.i <= i) { settled = 0; return false; }
        if (!settled) settled = performance.now();
        return performance.now() - settled > 2500;
      };
      const free = () => !labs()[id].cur && labs()[id].i === i;
      const act = () => {
        const now = performance.now(); settled = 0;
        if (f.guess) { if (!shown || now - shown < 7500 || now - shown > 30000) { shown = now; return; } if (free()) labGuess(id, ans); return; }
        if (free()) labGo(id);
      };
      return { scroll: `#${id}-stage`, wait: 3, act, again: { done, gap: 1, ready: () => free() && (!f.guess || performance.now() - shown > 8000) } };
    });
  }
  /* 切回學生操作／重播時，動畫可能正跑到一半：先停掉排隊中的動畫，labReset 才會生效 */
  const resetBench = id => { const L = labs()[id]; if (!L) return; L.cur = null; L.q = []; L.done = null; labReset(id); };

  /* 第一課第二分頁：煉丹家密語卡 */
  const hideCards = () => { if (!$('.alc-card.open')) return; if ($$('.alc-card.open').length < $$('.alc-card').length) press('.alc-all'); press('.alc-all'); };
  const cardSteps = () => $$('.alc-card').map((_, i) => ({ scroll: '.alc', wait: 4, act: () => { const c = $$('.alc-card')[i]; if (c && !c.classList.contains('open')) c.click(); } }));
  const panelButtons = (i, sel, wait) => $$('.panel')[i] ? [...$$('.panel')[i].querySelectorAll(sel)].map(b => tap(b, wait)) : [];

  /* 第三課第五分頁：創世丹爐 */
  const vat = (k, n) => { for (let j = 0; j < n; j++) press(`#fz-root .fz-vat[data-k="${k}"] button[data-d="1"]`); };
  const load = (p, n) => ({ scroll: '#fz-root', wait: 5, act: () => { press('#fz-root .fz-clear'); vat('p', p); vat('n', n); vat('e', p); } });
  const idle = () => { const f = $('#fz-root .fz-fire'); return !!f && !f.disabled; };
  const fire = () => ({ wait: 8, act: () => press('#fz-root .fz-fire'), until: idle });
  const FURNACE = () => [
    load(2, 2), fire(),                                                   // 氦-4：穩定
    load(6, 8), fire(), { wait: 8, act: () => press('#fz-root .fz-acts button.pri'), until: idle }, // 碳-14：快轉看衰變
    load(2, 0), fire(),                                                   // 兩個質子：組不起來
    load(92, 146), fire(),                                                // 鈾-238
  ];

  const tab = (reset, steps) => ({ reset, get steps() { return steps(); } });
  const benches = (...list) => tab(() => list.forEach(([id]) => resetBench(id)), () => list.flatMap(([id, ans]) => benchSteps(id, ans)));
  const TABS = {
    1: {
      0: benches(['lv', 'h2'], ['wt', 'neg'], ['hg', 'split']),
      1: tab(hideCards, () => [...panelButtons(1, '.interactive-box .btn-group .action-btn', 5), ...cardSteps()]),
    },
    2: {
      0: tab(() => { resetBench('cr'); resetBench('au'); }, () => [
        ...['dalton', 'thomson', 'rutherford', 'chadwick'].map(k => tap('#mv-' + k, 8, '#mvCanvas')),
        ...benchSteps('cr', 'up'), tap('#cr-mag', 7, '#cr-stage'), tap('#cr-flip', 7), tap('#cr-mag', 3),
        ...benchSteps('au', 'most'), tap('#au-view', 7, '#au-stage'),
      ]),
      2: tab(() => { press('#pt3-root [data-mode="all"]'); press($$('#pt3-root .pt3-colors button')[0]); }, () => [
        tap('#pt3-root [data-mode="all"]', 6, '#pt3-root .pt3-stage'), tap('#pt3-root [data-mode="row"]', 8), tap('#pt3-root [data-mode="col"]', 8), tap('#pt3-root [data-mode="all"]', 3),
        { wait: 8, act: () => press($$('#pt3-root .pt3-colors button')[1]) }, { wait: 8, act: () => press($$('#pt3-root .pt3-colors button')[2]) }, { wait: 3, act: () => press($$('#pt3-root .pt3-colors button')[0]) },
      ]),
      3: benches(['ak', 'k']),
    },
    3: {
      1: tab(() => {}, () => panelButtons(1, '.interactive-box .action-btn', 6)),
      2: benches(['ic', 'sink']),
      3: benches(['gd', 'gr']),
      4: tab(() => press('#fz-root .fz-clear'), FURNACE),
    },
    4: {
      0: benches(['cd', 'cusw']),
      1: tab(() => { press('#fm-eth'); press('#fm-mf'); }, () => ['eth', 'dme'].flatMap(m => [tap('#fm-' + m, 3, '#fm-stage'), ...['mf', 'ef', 'rf', 'sf'].map(k => tap('#fm-' + k, 6))])),
      2: tab(() => {}, () => [['na', 'cl'], ['ca', 'oh'], ['al', 'so4'], ['nh4', 'so4']].flatMap(([c, a]) => [tap('#ip-c-' + c, 2, '#ip-stage'), tap('#ip-a-' + a, 7)])),
      3: tab(() => press('#mb-a'), () => Object.entries({ a: 'el', b: 'cp', c: 'mx', d: 'el', e: 'mx' }).flatMap(([k, ans]) => [tap('#mb-' + k, 8, '#mb-stage'), tap('#mb-ans-' + ans, 7)])),
    },
  };

  const current = () => String($$('.panel').findIndex(p => p.classList.contains('active')));
  window.EL_TOUR = {
    tabFn: 'switchTab', nav: '.tabs', stop: '.panel button, .panel canvas', hold: /^(animate|frame)/, current,
    tabs: TABS[lesson] || {},
    resetAll: () => Object.values(TABS[lesson] || {}).forEach(t => t.reset()),
  };

  /* 模式列樣式（和 lesson_ui_organics 的同一套） */
  const style = document.createElement('style');
  style.textContent = `.mode-bar{display:flex;flex-direction:column;align-items:center;gap:8px;margin:0 0 20px}.mode-bar .mode-row{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
.mode-pill{min-height:52px;padding:8px 26px;border-radius:999px;cursor:pointer;font-size:22px;font-weight:700;font-family:inherit;line-height:1.3;background:transparent;color:var(--chalk-muted,#b8c7bf);border:2px dashed #3b6e52;touch-action:manipulation}
.mode-pill.active{background:var(--chalk-yellow);color:var(--bg-base,#11261f);border:2px solid var(--chalk-yellow);box-shadow:0 0 14px rgba(255,224,102,.35)}.mode-hint{font-size:18px;color:var(--chalk-muted,#b8c7bf);text-align:center;line-height:1.5;max-width:900px}
.teach-bar{display:none;width:100%;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap}body.mode-teacher .teach-bar{display:flex}
.teach-btn{min-height:44px;padding:6px 18px;border-radius:8px;cursor:pointer;font-size:18px;font-weight:700;font-family:inherit;background:transparent;color:#33cc99;border:2px solid #33cc99;touch-action:manipulation}
.teach-track{flex:1 1 180px;min-width:120px;height:10px;border-radius:6px;background:rgba(255,255,255,.14);overflow:hidden}.teach-fill{height:100%;width:0;background:var(--chalk-yellow);border-radius:6px}`;
  document.head.append(style);
})();
