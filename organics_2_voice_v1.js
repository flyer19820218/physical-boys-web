/* ==================================================================
   organics_2_voice_v1.js ｜ 常見有機物（烴、醇、酸、酯）有聲講解（外層加法）
   載入 audio/organics_2/{manifest.json, stage.json}，依序播放彥君老師 × 曉臻助教對話音檔，
   自動切換分頁、子頁、W5 動畫步驟與 5 座動手做實驗台，並嚴格遵守 AGENTS_VOICE.md 0-1「畫面第一原則」：
     - 動畫畫布／動手做畫布在 FIX_PAD(92px) 與字幕框／釘選黃條上緣之間 100% 完整可見；
     - 矮螢幕（如 iPad 橫式 1180×820、1180×740）放不下時自動縮小畫布寬度置中，停止／結束時完全還原。
   ================================================================== */
(function () {
  'use strict';
  var MANIFEST_URL = 'audio/organics_2/manifest.json';
  var STAGE_URL = 'audio/organics_2/stage.json';
  var AUDIO_BASE = 'audio/organics_2/mp3/';
  var AUDIO_VER = '?v=20261129-o2v2';
  var AUDIO_FALLBACK = AUDIO_BASE;
  var player = null;
  var SEC_PER_CHAR = 0.3;

  var items = [], stage = { cuts: {}, at: {}, subs: {} }, total = 0;
  var idx = 0, state = 'idle', token = 0;
  var audio = null, timer = null, waitLeft = 0, waitStart = 0, waitDone = null;
  var ui = {};

  var AV = { '彥君': 'assets/characters/yanjun/pointer_board.png', '曉臻': 'assets/characters/xiaozhen/normal.png' };
  var WHO = { '彥君': '彥君老師', '曉臻': '曉臻助教', '合聲': '兩人' };
  var COLOR = { '彥君': '#6db3ff', '曉臻': '#ff8fbf', '合聲': '#c9a8ff' };
  var PACE = 1.15;
  var raf = 0;

  function css() {
    var s = document.createElement('style');
    s.textContent = [
      '.vx-open{min-height:52px;padding:8px 26px;border-radius:999px;cursor:pointer;font-size:21px;font-weight:700;font-family:inherit;line-height:1.3;background:transparent;color:#55e9ff;border:2px solid #55e9ff;touch-action:manipulation;transition:all .2s}',
      '.vx-open:hover,.vx-open.on{background:#55e9ff;color:#11261f}',
      '.vx-panel{position:fixed;left:50%;bottom:0;transform:translateX(-50%);z-index:9000;width:min(900px,100vw);box-sizing:border-box;padding:0 8px;pointer-events:none;display:none}',
      '.vx-panel.show{display:block}',
      '.vx-cap{position:relative;display:flex;align-items:flex-end;justify-content:space-between;gap:6px}',
      '.vx-av{flex:0 0 auto;height:130px;width:auto;transition:opacity .25s,filter .25s;opacity:.35;filter:grayscale(.6);pointer-events:none}',
      '.vx-av.on{opacity:1;filter:none}',
      '.vx-bub{pointer-events:auto;flex:1 1 auto;min-width:0;margin-bottom:14px;padding:10px 14px 20px;border-radius:14px;background:rgba(17,38,31,.94);border:2px solid #55e9ff;color:#f2ecd9;box-shadow:0 6px 18px rgba(9,20,16,.65);font-family:inherit;position:relative}',
      '.vx-who{display:inline-block;margin-bottom:4px;padding:0 10px;border-radius:999px;font-size:14px;font-weight:700;color:#11261f;background:#6db3ff}',
      '.vx-txt{font-size:21px;line-height:1.55;min-height:2.4em;padding-top:2px}',
      '.vx-txt span{color:rgba(242,236,217,.55);transition:color .12s}',
      '.vx-txt span.on{color:#fff}',
      '.vx-ctl{position:absolute;top:2px;right:4px;display:flex;gap:0}',
      '.vx-ic{width:32px;height:32px;display:flex;align-items:center;justify-content:center;padding:0;border-radius:50%;border:0;background:transparent;color:#9af06f;font-size:18px;line-height:1;cursor:pointer;touch-action:manipulation;font-family:inherit}',
      '.vx-ic:hover:not(:disabled){background:rgba(154,240,111,.2)}.vx-ic:disabled{opacity:.3;cursor:default}',
      '.vx-line{position:absolute;left:10px;right:10px;bottom:0;height:18px;cursor:pointer;touch-action:none;user-select:none}',
      '.vx-track{position:absolute;left:0;right:0;bottom:7px;height:4px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden}',
      '.vx-fill{height:100%;width:0;background:#fde047}',
      '.vx-pin{pointer-events:none;position:relative;margin:0 auto 10px;max-width:min(560px,100%);box-sizing:border-box;padding:8px 14px;border-radius:12px;background:#fde047;color:#11261f;font-size:19px;font-weight:700;line-height:1.4;text-align:center;box-shadow:0 6px 18px rgba(9,20,16,.55);display:none}',
      '.vx-pin.show{display:block}',
      'body.vx-show{padding-bottom:280px}',
      '@media (max-width:620px){.vx-av{height:78px}.vx-txt{font-size:17px}.vx-bub{padding:8px 10px 12px}body.vx-show{padding-bottom:240px}}'
    ].join('\n');
    document.head.appendChild(s);
  }

  function el(tag, cls, text, parent) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  function buildUI() {
    css();
    var host = document.querySelector('#modeBar .mode-row') || document.querySelector('#modeBar');
    ui.open = el('button', 'vx-open', '🔊 有聲講解');
    ui.open.type = 'button';
    ui.open.setAttribute('aria-pressed', 'false');
    ui.open.setAttribute('data-zh', '🔊 有聲講解');
    ui.open.setAttribute('data-en', '🔊 Voice Lecture');
    if (host) host.appendChild(ui.open); else document.body.appendChild(ui.open);

    ui.panel = el('div', 'vx-panel', null, document.body);
    ui.pin = el('div', 'vx-pin', '', ui.panel);
    ui.panel.setAttribute('role', 'region');
    ui.panel.setAttribute('aria-label', '有聲講解');
    var cap = el('div', 'vx-cap', null, ui.panel);
    ui.avL = el('img', 'vx-av', null, cap); ui.avL.src = AV['彥君']; ui.avL.alt = '彥君老師';
    var bub = el('div', 'vx-bub', null, cap);
    ui.who = el('span', 'vx-who', '', bub);
    ui.sub = el('div', 'vx-txt', '按 ▶ 聽彥君老師與曉臻助教講解。', bub);
    ui.sub.setAttribute('aria-live', 'polite');
    var ctl = el('div', 'vx-ctl', null, bub);
    var IC = {
      back: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 5V2L7 6l5 4V7a5 5 0 1 1-5 5H5a7 7 0 1 0 7-7z"/><text x="12" y="16.5" font-size="7.5" font-weight="700" text-anchor="middle" font-family="sans-serif">5</text></svg>',
      fwd: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M12 5V2l5 4-5 4V7a5 5 0 1 0 5 5h2a7 7 0 1 1-7-7z"/><text x="12" y="16.5" font-size="7.5" font-weight="700" text-anchor="middle" font-family="sans-serif">5</text></svg>',
      play: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M7 4v16l13-8z"/></svg>',
      pause: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/></svg>',
      stop: '<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><rect x="5" y="5" width="14" height="14" rx="2"/></svg>'
    };
    function mk(ic, title) { var b = el('button', 'vx-ic', null, ctl); b.innerHTML = IC[ic]; b.title = title; b.setAttribute('aria-label', title); b.type = 'button'; return b; }
    ui.back = mk('back', '倒退 5 秒');
    ui.start = mk('play', '開始／繼續');
    ui.pause = mk('pause', '暫停');
    ui.fwd = mk('fwd', '快轉 5 秒');
    ui.stop = mk('stop', '停止');
    var trBar = el('div', 'vx-line', null, bub);
    trBar.setAttribute('role', 'slider'); trBar.setAttribute('aria-label', '拖曳或點選，跳到某一句');
    var track = el('div', 'vx-track', null, trBar);
    ui.fill = el('div', 'vx-fill', null, track);
    bindBar(trBar);
    ui.avR = el('img', 'vx-av', null, cap); ui.avR.src = AV['曉臻']; ui.avR.alt = '曉臻助教';
    ui.who.style.display = 'none';

    ui.open.addEventListener('click', function () {
      var show = !ui.panel.classList.contains('show');
      if (!show) stop();
      ui.panel.classList.toggle('show', show);
      document.body.classList.toggle('vx-show', show);
      ui.open.classList.toggle('on', show);
      ui.open.setAttribute('aria-pressed', String(show));
      if (show && state === 'idle') start();
    });

    new MutationObserver(function () {
      if ((state === 'idle' && !(ui.panel && ui.panel.classList.contains('show'))) || !document.body.classList.contains('mode-teacher')) return;
      var sb = document.getElementById('mode-student'); if (sb) sb.click();
      if (cur.tab) goto(cur.tab, cur.sub, cur.step, false);
      var v = viewOf(cur.tab, cur.sub, cur.step); if (v) bringIntoView(v);
      if (state === 'paused') { thaw(); freeze(); }
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });

    if (window.ResizeObserver) new ResizeObserver(function () { if (state === 'playing' || state === 'paused') reView(); }).observe(ui.panel);
    else [ui.avL, ui.avR].forEach(function (im) { im.addEventListener('load', function () { if (state === 'playing') reView(); }); });
    window.addEventListener('resize', function () { if (state !== 'idle') reView(); });

    ui.start.addEventListener('click', start);
    ui.pause.addEventListener('click', pause);
    ui.stop.addEventListener('click', stop);
    ui.back.addEventListener('click', function () { seek(-5); });
    ui.fwd.addEventListener('click', function () { seek(5); });
    refresh();
  }

  function bindBar(bar) {
    var dragging = false;
    function valueAt(ev) {
      var r = bar.getBoundingClientRect();
      var f = Math.max(0, Math.min(1, (ev.clientX - r.left) / (r.width || 1)));
      return { n: Math.min(total - 1, Math.floor(f * total)), f: f };
    }
    bar.addEventListener('pointerdown', function (ev) {
      if (!total) return;
      dragging = true;
      try { bar.setPointerCapture(ev.pointerId); } catch (_) {}
      var v = valueAt(ev); ui.fill.style.width = (v.f * 100) + '%';
      ev.preventDefault();
    });
    bar.addEventListener('pointermove', function (ev) {
      if (!dragging) return;
      var v = valueAt(ev); ui.fill.style.width = (v.f * 100) + '%';
    });
    bar.addEventListener('pointerup', function (ev) {
      if (!dragging) return;
      dragging = false;
      jumpToLine(valueAt(ev).n);
    });
    bar.addEventListener('pointercancel', function () { dragging = false; progress(lineNo()); });
  }

  function jumpToLine(n) {
    var k = -1, cnt = 0;
    for (var i = 0; i < items.length; i++) {
      if (items[i].kind === 'line') { if (cnt === n) { k = i; break; } cnt++; }
    }
    if (k < 0) return;
    halt();
    state = 'playing'; idx = k; progress(n); refresh();
    syncTo(k);
    step();
  }

  function refresh() {
    ui.start.disabled = state === 'playing';
    ui.pause.disabled = state !== 'playing';
    ui.stop.disabled = state === 'idle';
    ui.back.disabled = ui.fwd.disabled = state === 'idle';
  }

  function lineNo() {
    var n = 0;
    for (var i = 0; i < idx && i < items.length; i++) if (items[i].kind === 'line') n++;
    return n;
  }

  function progress(doneLines) {
    ui.fill.style.width = (total ? (doneLines / total) * 100 : 0) + '%';
  }

  /* ── 場景與 5 座動手做實驗台控制 ── */
  var cur = { tab: null, sub: null, step: 0 };
  var ANIM = { hydro: 1, burn: 1, fuels: 1, alcohol: 1, acid: 1, ester: 1, esexp: 1, fats: 1, summary: 1 };
  function $(id) { return document.getElementById(id); }
  function W5L(key) { return window.W5Lab && W5Lab[key]; }
  function labRoot(key) { return $('lab-' + key); }

  var ramps = [];
  function stopRamps() { ramps.forEach(function (r) { clearInterval(r); }); ramps = []; }

  var LABS = {
    fuels: {
      tab: 'tab2', key: 'burner',
      states: { 5: 'soot', 6: 'open', 7: 'clean' },
      reset: function () { var Lb = W5L('burner'); if (Lb) { Lb.S.reset(); Lb.request(); } },
      apply: function (act, live) {
        var Lb = W5L('burner'); if (!Lb) return;
        var S = Lb.S;
        if (act === 'soot') {
          S.reset(); S.lit = true; S.air = 15; S.dishOn = true;
          if (!live) S.soot = 0.85;
          Lb.request();
        } else if (act === 'open') {
          S.lit = true; S.dishOn = true; S.run('air100', !live);
        } else if (act === 'clean') {
          S.lit = true; S.air = 100; S.run('cleanDish', !live);
        }
      }
    },
    acid: {
      tab: 'tab3', key: 'acid',
      states: { 5: 'litmus', 6: 'bulb0', 7: 'bulb1mg', 8: 'bulb2' },
      reset: function () { var Lb = W5L('acid'); if (Lb) { Lb.S.reset(); Lb.request(); } },
      apply: function (act, live) {
        var Lb = W5L('acid'); if (!Lb) return;
        var S = Lb.S;
        if (act === 'litmus') { S.reset(); S.run('litmus', !live); }
        else if (act === 'bulb0') { S.litmusDone = true; S.litP = 1; S.run('bulb0', !live); }
        else if (act === 'bulb1mg') { S.litmusDone = true; S.litP = 1; S.run('bulb1', !live); S.run('mg', !live); }
        else if (act === 'bulb2') { S.litmusDone = true; S.litP = 1; S.mgOn = true; S.mgP = 1; S.run('bulb2', !live); }
      }
    },
    esexp: {
      tab: 'tab4', key: 'ester',
      states: { 5: 'h2so4', 6: 'bath', 7: 'pour', 8: 'waft' },
      reset: function () { var Lb = W5L('ester'); if (Lb) { Lb.S.reset(); Lb.request(); } },
      apply: function (act, live) {
        var Lb = W5L('ester'); if (!Lb) return;
        var S = Lb.S;
        if (act === 'h2so4') { S.rec = 'banana'; S.reset(); S.run('h2so4', !live); }
        else { S.run(act, !live); }
      }
    },
    summary: {
      tab: 'tab5', key: 'identify',
      states: { 5: 'water', 6: 'litmus', 7: 'waft', 8: 'reveal' },
      reset: function () { var Lb = W5L('identify'); if (Lb) { Lb.S.reset(); Lb.request(); } },
      apply: function (act, live) {
        var Lb = W5L('identify'); if (!Lb) return;
        var S = Lb.S;
        if (act === 'water') { S.reset(); S.run('water', !live); }
        else if (act === 'litmus') { S.waterDone = true; S.waterP = 1; S.run('litmus', !live); }
        else if (act === 'waft') { S.waterDone = true; S.waterP = 1; S.litmusDone = true; S.waftDone = false; S.run('waft', !live); }
        else if (act === 'reveal') { S.run('reveal', !live); }
      }
    }
  };

  var labCur = {};
  function isLabStep(tab, sub, stepNo) { var L = LABS[sub]; return !!(L && L.tab === tab && stepNo >= 5 && L.states[stepNo] != null); }
  function labTo(sub, stepNo, live) {
    var L = LABS[sub];
    stopRamps();
    try {
      if (W5L(L.key) && !W5L(L.key)._state().on) W5L(L.key).activate();
      L.apply(L.states[stepNo], live);
    } catch (e) { if (window.console) console.warn('[有聲講解] 動手做失敗', sub, stepNo, e); }
    labCur[sub] = stepNo;
  }
  function labResetAll() {
    stopRamps();
    if (window.twSetPaused) window.twSetPaused(false);
    if (window.labReset) window.labReset('tw', true);
    Object.keys(LABS).forEach(function (sub) {
      if (!W5L(LABS[sub].key)) return;
      try { LABS[sub].reset(); } catch (_) {}
    });
    labCur = {};
  }

  /* ── 公式自動螢光筆（僅在公式本來就露在可視區內時繪製，絕不把畫布捲出畫面！） ── */
  var HL = {
    '14': { id: 'fbox-alkane', a: 0.12, b: 0.85 },
    '39': { id: 'fbox-burn',   a: 0.10, b: 0.82 },
    '66': { id: 'fbox-acid',   a: 0.12, b: 0.86 },
    '76': { id: 'fbox-ester',  a: 0.10, b: 0.86 }
  };
  var hlTimer = 0, hlEl = null, hlLayer = null;
  function hlClear() {
    if (hlTimer) { clearInterval(hlTimer); hlTimer = 0; }
    if (hlEl && hlEl.parentNode) hlEl.parentNode.removeChild(hlEl);
    hlEl = null;
  }
  function hlStart(it, a, my) {
    hlClear();
    var spec = HL[it.id]; if (!spec) return;
    if (!hlLayer) {
      hlLayer = document.createElement('div'); hlLayer.id = 'vx-hl-layer';
      hlLayer.style.cssText = 'position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;z-index:60';
      document.body.appendChild(hlLayer);
    }
    var box = $(spec.id); if (!box) return;
    hlEl = document.createElement('div'); hlEl.className = 'vx-hl';
    hlEl.style.cssText = 'position:absolute;display:none;border-radius:9px;background:rgba(255,224,102,.32);box-shadow:0 0 8px rgba(255,224,102,.3);pointer-events:none';
    hlLayer.appendChild(hlEl);
    hlTimer = setInterval(function () {
      if (my !== token || !hlEl) { hlClear(); return; }
      var target = box.querySelector('.mono') || box;
      var r = target.getBoundingClientRect();
      if (!r.width || r.bottom > visBottom() - 4 || r.top < FIX_PAD) { hlEl.style.display = 'none'; return; }
      var d = a.duration, ct = a.currentTime || 0;
      var f = (d && isFinite(d) && d > 0) ? ct / d : ct / Math.max(1.5, it.text.length * SEC_PER_CHAR);
      var p = Math.max(0, Math.min(1, (f - spec.a) / (spec.b - spec.a)));
      if (p <= 0) { hlEl.style.display = 'none'; return; }
      hlEl.style.display = 'block';
      hlEl.style.left = (r.left + window.pageXOffset - 6) + 'px';
      hlEl.style.top = (r.top + window.pageYOffset - 2) + 'px';
      hlEl.style.width = ((r.width + 12) * p) + 'px';
      hlEl.style.height = (r.height + 4) + 'px';
    }, 45);
  }

  /* ── 畫面第一原則：FIX_PAD = 92px 與 visBottom() 之間 100% 露出畫布 ── */
  var TOP_PAD = 56, BOT_PAD = 8, FIX_PAD = 92;
  var fitted = [];

  function viewOf(tab, sub, stepNo) {
    if (!tab) return null;
    if (sub === 'tower') {
      var twCv = document.querySelector('#tw-stage .v5-cv') || $('twCanvas');
      if (twCv) return { k: 'tw', topEl: twCv, fit: twCv, pad: FIX_PAD };
    }
    if (isLabStep(tab, sub, stepNo || 1)) {
      var key = LABS[sub].key, lab = labRoot(key);
      if (lab) {
        var cw = lab.querySelector('.canvas-wrap') || lab;
        return { k: 'lab-' + key, topEl: cw, fit: cw, pad: FIX_PAD };
      }
    }
    if (!sub) return null;
    var cv = $('cvs-' + sub);
    if (cv) {
      var p = cv.parentElement, ce = p && /stage-container/.test(p.className) ? p : cv;
      return { k: sub, topEl: ce, fit: ce, pad: FIX_PAD };
    }
    return null;
  }

  function visBottom() {
    if (!ui.panel || !ui.panel.classList.contains('show')) return window.innerHeight - 12;
    var bub = ui.panel.querySelector('.vx-bub');
    var t = bub ? bub.getBoundingClientRect().top : window.innerHeight - 12;
    if (ui.pin && ui.pin.classList.contains('show')) t = Math.min(t, ui.pin.getBoundingClientRect().top);
    return t;
  }

  function unfitAll(except) {
    fitted = fitted.filter(function (e) {
      if (e === except) return true;
      e.style.maxWidth = ''; e.style.marginLeft = ''; e.style.marginRight = '';
      return false;
    });
  }

  function fitView(v) {
    var e = v && v.fit;
    unfitAll(e);
    if (!e || !e.getBoundingClientRect) return;
    e.style.maxWidth = ''; e.style.marginLeft = ''; e.style.marginRight = '';
    var pad = v.pad || FIX_PAD;
    var avail = visBottom() - BOT_PAD - pad;
    var r = e.getBoundingClientRect();
    if (avail < 160 || r.height <= avail) return;
    var targetW = Math.max(240, Math.floor(r.width * (avail - 4) / r.height));
    e.style.maxWidth = targetW + 'px';
    e.style.marginLeft = 'auto';
    e.style.marginRight = 'auto';
    if (fitted.indexOf(e) < 0) fitted.push(e);
  }

  function bringIntoView(v, instant) {
    if (!v || !v.topEl) return;
    fitView(v);
    var a = v.topEl;
    var ra = a.getBoundingClientRect();
    var pad = v.pad || FIX_PAD;
    var limit = visBottom() - BOT_PAD;
    var h = ra.height;
    var desiredTop = h <= (limit - pad) ? (pad + (limit - pad - h) / 2) : pad;
    var delta = ra.top - desiredTop;
    if (Math.abs(delta) > 2) {
      var targetY = Math.max(0, window.pageYOffset + delta);
      if (instant) window.scrollTo(0, targetY);
      else {
        try { window.scrollTo({ top: targetY, behavior: 'smooth' }); } catch (_) { window.scrollTo(0, targetY); }
      }
    }
  }

  function reView(instant) {
    if (!cur.tab || state === 'idle') return;
    var v = viewOf(cur.tab, cur.sub, cur.step);
    if (v) bringIntoView(v, instant);
  }

  var sceneTimer = 0;
  function sceneOf(tab, sub, stepNo, anim) {
    stepNo = stepNo || 1;
    if (anim === undefined) anim = true;
    if (window.W5) W5.mode = 'step';
    var changedTab = false;
    var intro = $('introScreen');
    if (intro && window.dismissIntro) {
      try {
        intro.parentNode && intro.parentNode.removeChild(intro);
        if (window.startCurrent) startCurrent();
      } catch (_) {}
    }
    var btn = document.querySelector('.tab-btn[data-tab="' + tab + '"]');
    if (btn && !btn.classList.contains('active')) { btn.click(); changedTab = true; }
    try {
      var subChanged = false;
      if (sub && typeof CUR_SUB !== 'undefined' && CUR_SUB[tab] !== sub) { window.setSub(tab, sub); subChanged = true; }
      else if (sub && changedTab) { window.setSub(tab, sub); subChanged = true; }
      if (sub === 'tower' && window.twDriveStep) {
        if (window.twSetPaused) window.twSetPaused(false);
        if (window.twEnsureLoop) window.twEnsureLoop();
        /* stepNo: 1 初始 | 2 加熱原油 | 3 顯示猜測 | 4 選石油氣＋蒸氣上升 | 5 放大鏡看柴油塔板 | 6 開啟四閥收集 */
        var twMap = { 1: 0, 2: 1, 3: 1, 4: 3, 5: 4, 6: 5 };
        if (stepNo === 1) window.twDriveStep(0, true);
        else if (stepNo === 3) window.twDriveStep(1, true);
        else if (stepNo === 4) { window.twDriveStep(2, false); window.twDriveStep(3, !anim); }
        else window.twDriveStep(twMap[stepNo] || 0, !anim);
      } else if (isLabStep(tab, sub, stepNo)) labTo(sub, stepNo, anim);
      else if (sub && ANIM[sub] && window.W5) W5.go(sub, stepNo);
    } catch (e) { if (window.console) console.warn('[有聲講解] 場景失敗', tab, sub, stepNo, e); }

    var prev = cur;
    cur = { tab: tab, sub: sub, step: stepNo };
    var nv = viewOf(tab, sub, stepNo), pv = viewOf(prev.tab, prev.sub, prev.step);
    if (nv && (changedTab || !pv || pv.k !== nv.k || !anim)) {
      bringIntoView(nv, !anim || changedTab);
      clearTimeout(sceneTimer);
      sceneTimer = setTimeout(function () { if (state !== 'idle' && cur.tab === tab) reView(true); }, 280);
    }
  }
  var goto = sceneOf;

  /* ── 暫停凍結／解凍 ── */
  var frozen = null;
  function freeze() {
    if (frozen) return;
    frozen = { w5: null, lab: null, tw: false };
    try {
      if (cur.sub === 'tower' && window.twSetPaused) { window.twSetPaused(true); frozen.tw = true; }
      var a = cur.sub && ANIM[cur.sub] ? cur.sub : null;
      if (a && window.W5 && W5.info(a) && W5.info(a).running && !W5.isPaused(a)) { W5.pause(a); frozen.w5 = a; }
      var L = cur.sub && cur.step >= 5 && LABS[cur.sub];
      if (L && W5L(L.key) && W5L(L.key)._state().on) { W5L(L.key).deactivate(); frozen.lab = L.key; }
    } catch (_) {}
  }
  function thaw() {
    var f = frozen; frozen = null;
    if (!f) return;
    try {
      if (f.tw && window.twSetPaused) window.twSetPaused(false);
      if (f.w5 && window.W5) W5.resume(f.w5);
      if (f.lab && W5L(f.lab)) W5L(f.lab).activate();
    } catch (_) {}
  }

  /* ── 句中換畫面 acts ── */
  var actTimer = 0;
  function stopActs() { if (actTimer) { clearInterval(actTimer); actTimer = 0; } }
  function runActs(it, a, my) {
    stopActs();
    var acts = stage.acts && stage.acts[it.id];
    if (!acts || !acts.length) return;
    var fired = [];
    actTimer = setInterval(function () {
      if (my !== token) { stopActs(); return; }
      var d = a.duration, ct = a.currentTime || 0;
      var f = (d && isFinite(d) && d > 0) ? ct / d : ct / Math.max(1.5, it.text.length * SEC_PER_CHAR);
      var left = 0;
      for (var i = 0; i < acts.length; i++) {
        if (fired[i]) continue;
        if (f >= acts[i][0]) { fired[i] = 1; goto(acts[i][1], acts[i][2], acts[i][3], true); }
        else left++;
      }
      if (!left) stopActs();
    }, 50);
  }

  /* ── 字幕與頭像切換 ── */
  var chars = [];
  function displayText(t) { return String(t || '').replace(/恩極/g, 'N極').replace(/艾斯極/g, 'S極'); }

  function showSub(item) {
    var text = displayText(stage.subs[item.id] || item.text);
    ui.sub.textContent = '';
    chars = [];
    for (var i = 0; i < text.length; i++) chars.push(el('span', '', text[i], ui.sub));
    var who = item.speaker;
    ui.who.style.display = '';
    ui.who.textContent = WHO[who] || who;
    ui.who.style.background = COLOR[who] || '#6db3ff';
    var avs = stage.avatars && stage.avatars[item.id];
    if (avs) {
      if (avs['彥君']) ui.avL.src = avs['彥君'];
      if (avs['曉臻']) ui.avR.src = avs['曉臻'];
    }
    ui.avL.classList.toggle('on', who === '彥君' || who === '合聲');
    ui.avR.classList.toggle('on', who === '曉臻' || who === '合聲');
  }

  function trackChars(a) {
    cancelAnimationFrame(raf);
    (function tick() {
      var d = a.duration, p = 0;
      if (d && isFinite(d) && a.currentTime > 0) p = Math.min(1, a.currentTime * PACE / d);
      var n = p > 0 ? Math.min(chars.length, Math.floor(p * chars.length) + 1) : 0;
      for (var i = 0; i < chars.length; i++) chars[i].className = i < n ? 'on' : '';
      raf = requestAnimationFrame(tick);
    })();
  }

  function setPin(text) {
    text = (stage.pins && stage.pins[text]) || displayText(text);
    ui.pin.textContent = text || '';
    ui.pin.classList.toggle('show', !!text);
    if (text) reView();
  }

  function wait(sec, done) {
    waitLeft = sec * 1000; waitDone = done; waitStart = Date.now();
    timer = setTimeout(function () { timer = null; waitDone = null; done(); }, waitLeft);
  }
  function clearWait() { if (timer) { clearTimeout(timer); timer = null; } }

  function step() {
    if (state !== 'playing') return;
    if (idx >= items.length) { finish(); return; }
    var it = items[idx], my = token;
    if (it.kind === 'marker') {
      var m = /^[＊*]\s*(切頁|停|釘選)\s*[：:]\s*(.+)$/.exec(it.text || '');
      idx++;
      if (m && m[1] === '切頁') {
        var c = stage.cuts[m[2].trim()];
        setPin('');
        if (c) goto(c.tab, c.sub, c.step || 1);
      } else if (m && m[1] === '釘選') {
        setPin(m[2].trim());
      } else if (m && m[1] === '停') {
        var sec = parseFloat(m[2]);
        if (sec > 0) { wait(sec, function () { if (my === token) step(); }); return; }
      }
      step();
      return;
    }
    playLine(it, my);
  }

  function getAudio(it) {
    if (!player) { player = new Audio(); player.preload = 'auto'; }
    var a = player;
    a.onended = a.onerror = null;
    a.dataset.tried = '';
    a.src = AUDIO_BASE + encodeURIComponent(it.file) + AUDIO_VER;
    return a;
  }

  function preloadNext() {
    for (var i = idx + 1; i < items.length; i++) {
      if (items[i].kind === 'line') {
        try { fetch(AUDIO_BASE + encodeURIComponent(items[i].file) + AUDIO_VER, { cache: 'force-cache' }).catch(function () {}); } catch (_) {}
        return;
      }
    }
  }

  function playLine(it, my) {
    var at = stage.at[it.id];
    stopActs(); hlClear();
    if (at) goto(at.tab, at.sub, at.step, true);
    showSub(it);
    reView();
    var n = lineNo() + 1;
    progress(n - 1);
    var a = audio = getAudio(it);
    var advanced = false;
    function next() {
      if (advanced || my !== token) return;
      advanced = true;
      a.onended = a.onerror = null;
      for (var k = 0; k < chars.length; k++) chars[k].className = 'on';
      if (audio === a) audio = null;
      idx++;
      progress(n);
      step();
    }
    function fallback() {
      if (advanced || my !== token) return;
      if (!a.dataset.tried) {
        a.dataset.tried = '1';
        a.src = AUDIO_FALLBACK + encodeURIComponent(it.file);
        var q = a.play(); if (q && q.catch) q.catch(function () {});
        return;
      }
      ui.sub.appendChild(document.createTextNode('（音檔載入失敗）'));
      audio = null;
      wait(Math.max(1.5, it.text.length * SEC_PER_CHAR), next);
    }
    a.onended = next;
    a.onerror = fallback;
    runActs(it, a, my);
    hlStart(it, a, my);
    try { a.currentTime = 0; } catch (_) {}
    var p = a.play();
    trackChars(a);
    if (p && p.catch) p.catch(function (err) {
      if (my !== token) return;
      if (err && err.name === 'NotAllowedError') { pause(); ui.sub.textContent = '瀏覽器擋住自動播放，請再按 ▶。'; }
      else fallback();
    });
    preloadNext();
  }

  function start() {
    if (state === 'playing') return;
    if (state === 'paused') {
      state = 'playing'; refresh(); thaw();
      if (audio && audio.paused) {
        var p = audio.play(); if (p && p.catch) p.catch(function () {});
      } else if (waitDone) {
        var d = waitDone; wait(waitLeft / 1000, d);
      } else { step(); }
      return;
    }
    if (document.body.classList.contains('mode-teacher')) {
      var sb = document.getElementById('mode-student'); if (sb) sb.click();
    }
    idx = 0; token++; state = 'playing'; setPin(''); progress(0); refresh();
    labResetAll();
    cur = { tab: null, sub: null, step: 0 };
    step();
  }

  function syncTo(upto) {
    var want = null, pin = '';
    for (var i = 0; i < upto && i < items.length; i++) {
      var it = items[i];
      if (it.kind === 'marker') {
        var m = /^[＊*]\s*(切頁|停|釘選)\s*[：:]\s*(.+)$/.exec(it.text || '');
        if (m && m[1] === '切頁') { var c = stage.cuts[m[2].trim()]; if (c) want = { tab: c.tab, sub: c.sub, step: 1 }; pin = ''; }
        else if (m && m[1] === '釘選') pin = m[2].trim();
      } else if (it.kind === 'line') {
        var a = stage.at[it.id];
        if (a) want = { tab: a.tab, sub: a.sub, step: a.step };
        var ac = stage.acts && stage.acts[it.id];
        if (ac && ac.length) { var z = ac[ac.length - 1]; want = { tab: z[1], sub: z[2], step: z[3] }; }
      }
    }
    setPin(pin);
    stopActs(); hlClear();
    if (want) goto(want.tab, want.sub, want.step, false);
  }

  function seek(sec) {
    if (state === 'idle') return;
    var a = audio;
    if (!a) return;
    var ct = a.currentTime || 0, d = a.duration;
    if (sec > 0) {
      if (d && isFinite(d) && ct + sec < d - 0.2) { a.currentTime = ct + sec; return; }
      halt(); idx++; progress(lineNo()); state = 'playing'; refresh(); syncTo(idx); step();
    } else {
      if (ct + sec > 0) { a.currentTime = ct + sec; return; }
      var j = idx - 1;
      while (j >= 0 && items[j].kind !== 'line') j--;
      if (ct > 1.5 || j < 0) { a.currentTime = 0; return; }
      halt(); idx = j; progress(lineNo()); state = 'playing'; refresh(); syncTo(idx); step();
    }
  }

  function pause() {
    if (state !== 'playing') return;
    state = 'paused';
    if (audio && !audio.paused) audio.pause();
    freeze();
    if (timer) { waitLeft = Math.max(0, waitLeft - (Date.now() - waitStart)); clearWait(); }
    refresh();
  }

  function halt() {
    cancelAnimationFrame(raf);
    token++; clearWait(); waitDone = null; stopActs(); hlClear(); stopRamps(); thaw();
    if (audio) { audio.onended = audio.onerror = null; try { audio.pause(); } catch (_) {} }
    audio = null;
  }

  function stop() {
    halt(); state = 'idle'; idx = 0;
    labResetAll();
    unfitAll();
    setPin(''); progress(0);
    if (ui.sub) ui.sub.textContent = '按 ▶ 聽彥君老師與曉臻助教講解。';
    refresh();
  }

  function finish() {
    halt(); state = 'idle'; idx = 0; setPin('');
    labResetAll();
    unfitAll();
    progress(total);
    ui.sub.textContent = '講解結束，可以按 ▶ 重聽。';
    refresh();
  }

  /* ── 暴露模擬測試鉤子（給 QA 逐句驗證 iPad 1180×820 / 1180×740 / 820×1180 畫布 100% 可見度） ── */
  window.__vxJumpLine = function (n) {
    if (!ui.panel) return null;
    if (!ui.panel.classList.contains('show')) {
      ui.panel.classList.add('show');
      document.body.classList.add('vx-show');
      ui.open.classList.add('on');
    }
    var k = -1, cnt = 0;
    for (var i = 0; i < items.length; i++) {
      if (items[i].kind === 'line') { if (cnt === n) { k = i; break; } cnt++; }
    }
    if (k < 0) return null;
    halt(); state = 'paused'; idx = k;
    syncTo(k);
    var it = items[k];
    var at = stage.at[it.id];
    if (at) goto(at.tab, at.sub, at.step, false);
    showSub(it);
    reView(true);
    var v = viewOf(cur.tab, cur.sub, cur.step);
    return v ? { tab: cur.tab, sub: cur.sub, step: cur.step, el: v.topEl, visBottom: visBottom() } : null;
  };
  window.__vxStop = stop;

  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return r.json();
    });
  }

  function init() {
    Promise.all([getJSON(MANIFEST_URL), getJSON(STAGE_URL)]).then(function (r) {
      items = (r[0].items || []).filter(function (i) {
        return i.kind === 'marker' || (i.kind === 'line' && i.file);
      });
      stage = r[1] || stage;
      stage.cuts = stage.cuts || {}; stage.at = stage.at || {}; stage.subs = stage.subs || {};
      total = items.filter(function (i) { return i.kind === 'line'; }).length;
      if (!total) return;
      buildUI();
    }).catch(function (e) {
      if (window.console) console.info('[有聲講解] 未啟用：', e && e.message);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
