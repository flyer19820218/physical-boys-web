/* astronomy_earth_motion_2 有聲講解（外層加法）
 * 只做三件事：載入 manifest.json / stage.json、依序播放 manifest 裡的每一句音檔、依每句內容呼叫頁面原本的函式切換畫面。
 * 各分頁動畫在播放中是「受控」的：該站需要運轉的才運轉、需要定格的才定格；暫停時一起凍住；停止／結束時還原成開始前的播放狀態。
 * 不碰 Canvas/SVG、動畫、題庫；不改任何既有 js。載入失敗時整個功能隱藏，原頁面完全不受影響。
 * 音檔與網頁同一個網域（audio/astronomy_earth_motion_2/mp3/）。
 */
(function () {
  'use strict';
  var MANIFEST_URL = 'audio/astronomy_earth_motion_2/manifest.json';
  var STAGE_URL = 'audio/astronomy_earth_motion_2/stage.json';
  // 音檔與網頁同一個網域（audio/astronomy_earth_motion_2/mp3/）：iPad Safari 對 GitHub Release 的下載網址（octet-stream＋attachment）常常無法播放。
  var AUDIO_BASE = 'audio/astronomy_earth_motion_2/mp3/';
  var AUDIO_VER = '?v=20270102-1'; // 重錄音檔時改這個版本號
  var AUDIO_FALLBACK = AUDIO_BASE; // 本課沒有 GitHub Release 備援：載入失敗就直接改用字數估時，講解不中斷
  var player = null; // 全程只用同一個 Audio 元素：iOS 只在「使用者點擊」那一刻解鎖，新建的 Audio 之後自動播放會被擋
  var SEC_PER_CHAR = 0.3; // 音檔載入失敗時，依字數估一個等待秒數，讓講解不中斷

  var items = [], stage = { cuts: {}, at: {}, subs: {} }, total = 0;
  var idx = 0, state = 'idle', token = 0;
  var audio = null, timer = null, waitLeft = 0, waitStart = 0, waitDone = null, cache = {};
  var ui = {};

  var AV = { '彥君': 'assets/characters/yanjun/pointer_board.png', '曉臻': 'assets/characters/xiaozhen/normal.png' };
  var WHO = { '彥君': '彥君老師', '曉臻': '曉臻助教', '合聲': '兩人' };
  var COLOR = { '彥君': '#6db3ff', '曉臻': '#ff8fbf', '合聲': '#c9a8ff' };
  var PACE = 1.15; // 逐字變色的節奏（與試聽播放器相同）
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
      '.vx-bub{pointer-events:auto;flex:1 1 auto;min-width:0;margin-bottom:14px;padding:10px 14px 20px;border-radius:14px;background:rgba(17,38,31,.94);border:2px solid #55e9ff;color:#f2ecd9;box-shadow:0 6px 18px rgba(0,0,0,.55);font-family:inherit;position:relative}',
      '.vx-who{display:inline-block;margin-bottom:4px;padding:0 10px;border-radius:999px;font-size:14px;font-weight:700;color:#11261f;background:#6db3ff}',
      '.vx-txt{font-size:21px;line-height:1.55;min-height:3.1em;padding-top:2px}',
      '.vx-txt span{color:rgba(242,236,217,.55);transition:color .12s}',
      '.vx-txt span.on{color:#fff}',
      '.vx-ctl{position:absolute;top:2px;right:4px;display:flex;gap:0}',
      '.vx-ic{width:32px;height:32px;display:flex;align-items:center;justify-content:center;padding:0;border-radius:50%;border:0;background:transparent;color:#9af06f;font-size:18px;line-height:1;cursor:pointer;touch-action:manipulation;font-family:inherit}',
      '.vx-ic:hover:not(:disabled){background:rgba(154,240,111,.2)}.vx-ic:disabled{opacity:.3;cursor:default}',
      '.vx-line{position:absolute;left:10px;right:10px;bottom:0;height:18px;cursor:pointer;touch-action:none;user-select:none}',
      '.vx-track{position:absolute;left:0;right:0;bottom:7px;height:4px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden}',
      '.vx-fill{height:100%;width:0;background:#fde047}',
      '.vx-pin{pointer-events:none;position:relative;margin:0 auto 10px;max-width:min(560px,100%);box-sizing:border-box;padding:8px 14px;border-radius:12px;background:#fde047;color:#11261f;font-size:19px;font-weight:700;line-height:1.4;text-align:center;box-shadow:0 6px 18px rgba(0,0,0,.5);display:none}',
      '.vx-pin.show{display:block}',
      'body.vx-show{padding-bottom:280px}',
      // 播放中收起固定在角落的按鈕，動畫才不會被蓋住（暫停／停止就出現）
      'body.vx-playing .home-fab,body.vx-playing .back-fab,body.vx-playing .floating-lang-container,body.vx-playing .language-switcher,body.vx-playing .language-switch,body.vx-playing .sf-fab,body.vx-playing .tv-fab,body.vx-playing #pt-fab{visibility:hidden!important}',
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
    var tr = el('div', 'vx-line', null, bub);
    tr.setAttribute('role', 'slider'); tr.setAttribute('aria-label', '拖曳或點選，跳到某一句');
    var track = el('div', 'vx-track', null, tr);
    ui.fill = el('div', 'vx-fill', null, track);
    bindBar(tr);
    ui.count = { textContent: '' };
    ui.avR = el('img', 'vx-av', null, cap); ui.avR.src = AV['曉臻']; ui.avR.alt = '曉臻助教';
    ui.who.style.display = 'none';

    ui.open.addEventListener('click', function () {
      var show = !ui.panel.classList.contains('show');
      if (!show) stop();
      ui.panel.classList.toggle('show', show);
      document.body.classList.toggle('vx-show', show); // 面板打開時頁尾留白，讓底部的按鈕（例如接線練習）捲得上來
      ui.open.classList.toggle('on', show);
      ui.open.setAttribute('aria-pressed', String(show));
      if (show && state === 'idle') start();   // 打開面板就自動開始播（這一下點擊就是瀏覽器要的「使用者操作」，不必再按 ▶）
    });
    // 老師講解模式的自動導覽會自己換分頁，和語音同時跑就會對不上：語音播放中一律留在學生操作。
    // 播放中若有人按了「老師講解」，就切回學生操作，並把目前這一句的畫面重新套上。
    new MutationObserver(function () {
      if (state === 'idle' || !document.body.classList.contains('mode-teacher')) return;
      var sb = document.getElementById('mode-student'); if (sb) sb.click();
      if (cur.tab) goto(cur.tab, cur.sub, cur.step, false);
      if (state === 'paused') freezeRun();      // 頁面切模式時會把動畫全部重設成播放；暫停中就再凍住
    }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
    ui.start.addEventListener('click', start);
    ui.pause.addEventListener('click', pause);
    ui.stop.addEventListener('click', stop);
    ui.back.addEventListener('click', function () { seek(-5); });
    ui.fwd.addEventListener('click', function () { seek(5); });
    refresh();
  }

  // 進度條：點一下或拖曳，就從該句開始播（畫面會依前面的切頁、動畫、釘選還原）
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
      try { bar.setPointerCapture(ev.pointerId); } catch (e) {}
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

  // 從第 n 句（0 起算）開始播：先停掉目前的音檔，再把前面的設定還原，然後接著播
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
    document.body.classList.toggle('vx-playing', state === 'playing');
    ui.start.disabled = state === 'playing';
    ui.pause.disabled = state !== 'playing';
    ui.stop.disabled = state === 'idle';
    ui.back.disabled = ui.fwd.disabled = state === 'idle';
  }

  function lineNo() { // 目前播到第幾句說話行
    var n = 0;
    for (var i = 0; i < idx && i < items.length; i++) if (items[i].kind === 'line') n++;
    return n;
  }

  function progress(doneLines) {
    ui.fill.style.width = (total ? (doneLines / total) * 100 : 0) + '%';
  }

  // ─── 切頁與畫面場景（本課專用）───
  // 本課（astronomy_earth_motion_2）頁面的分頁用 switchTab(idx)（按鈕 .tab-btn[data-tab=tab1…tab5]）。各畫面的狀態照頁面「老師講解模式」
  // TOUR 每一站的做法設定（呼叫頁面原本的全域狀態與函式：dn/dnUI、ck/ckSlide/ckPick/ckReveal、sv/svUI、ob/obUI、ss/stageA/stageB/ssAngleSet/ssSeason/ssTiltZero、g3d），
  // 不改任何畫法。每一步的內容見下面 DN／CK／SV／OB／SS 五張表（與 lessons/astronomy_earth_motion_2.json 的 _note 相同）；
  // 「接續」＝前一步剛好是指定的那一步時不重設起點，只換速度，畫面不會跳。會考題的步驟接在各分頁一般步驟後面（CAPS）。
  var cur = { tab: null, sub: null, step: 0 };
  function $(id) { return document.getElementById(id); }
  var CVS = { tab1: 'dayCanvas', tab2: 'clockCanvas', tab3: 'sunCanvas', tab4: 'orbitCanvas', tab5: 'seasonCanvas' };
  var drive = null;                       // 播放器自己推動的動畫（時鐘轉一圈、入射角放斜）；暫停時不推
  // 頁面上方 ①～⑤ 的亮格（頁面老師模式的 mark）：每一站對應到哪一格
  var MARK = {
    tab1: [0, 0, 2, 3, 3, 4, 1, 2, 4, 3, 3],
    tab2: [0, 1, 3, 2, 3, 1, 2, 2, 3, 3, 3, 4, 3, 3, 3, 3, 4, 4, 4, 4, 1, 4, 2, 4],
    tab3: [0, 0, 1, 1, 1, 3, 3, 3],
    tab4: [0, 2, 4, 4, 4, 3, 2, 2],
    tab5: [3, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 2, 2]
  };
  function mark(tabNo, idx) {
    document.querySelectorAll('.panel').forEach(function (p, pi) {
      p.querySelectorAll('.mission-step').forEach(function (s, si) { s.classList.toggle('scale-active', si === (pi === tabNo ? idx : 0)); });
    });
  }
  // 第二分頁「先自己判斷」那句的原文（還原用）：頁面載入當下就記下來，之後 auSet 會改掉屬性
  var CK_INIT = null;
  function ckClear() {
    ck.selected = null; ck.reveal = false;
    document.querySelectorAll('.clock-choice').forEach(function (x) { x.classList.remove('active'); });
    if (CK_INIT) auSet('clockResult', CK_INIT[0], CK_INIT[1]);
  }
  function ckSet(h) { ckSlide(h); var r = $('clock-range'); if (r) r.value = h; }
  var ssAng = -1;

  // 分頁一：[起始角度, 速度（度／毫秒）, 轉動, 顯示日夜分界, 接續哪一步]
  var DN_S = [
    [25, .035, true, false],        // 1 開場：自轉（先不顯示日夜分界）
    [25, .035, false, false],       // 2 認識畫面＋猜一猜：定格、不顯示日夜分界（不先露答案）
    [25, .035, false, true],        // 3 公布：顯示日夜分界，照亮半個地球
    [25, .008, true, true, 3],      // 4 按播放：台灣由亮面慢慢轉進暗面
    [195, .018, true, true, 4],     // 5 台灣由暗面轉回亮面
    [87, .06, true, true, 5],       // 6 晝夜交替（較快）
    [25, .018, true, true],         // 7 右上小窗：北極俯視，逆時鐘
    [25, .035, true, true, 7],      // 8 永夜／永晝：轉整圈看北極圈
    [79, .035, false, true],        // 9 晨昏線：台灣正好在分界線上（定格）
    [245, .018, true, true],        // 10 黑夜轉進白天：越過晨線
    [45, .018, true, true]          // 11 白天轉進黑夜：越過昏線
  ];
  // 分頁二：[觀測點時刻, 選的位置, 公布四個時刻, 每秒走幾小時, 接續哪一步]
  var CK_S = [
    [3, null, false], [3, 'A', false], [3, 'B', false], [3, 'C', false], [3, 'D', false],            // 1 先猜、2～5 指出 A B C D
    [12, 'A', false], [12, 'C', false], [0, 'C', false],                                             // 6 A 中午、7 問 C、8 C 午夜
    [0, 'B', false], [0, 'D', false], [0, null, false],                                              // 9 指 B、10 指 D、11 猜日出日落
    [8, null, false, 1.2], [17, 'B', false, .6], [18, 'B', false], [5, 'D', false, .6], [6, 'D', true], // 12 看自轉方向、13 B 轉進暗面、14 B 日落、15 D 轉進亮面、16 D 日出（公布全部）
    [0, null, true, 1], [6, null, true, 3.2, 17], [12, null, true, 3.6], [12, null, true, 1],        // 17 觀測點開始轉、18 日出到午夜、19 一圈、20 每小時 15 度
    [12, 'A', true], [13, null, true], [0, 'C', true], [2, null, true, 2, 18]                        // 21 中午、22 下午一點、23 午夜、24 繼續轉
  ];
  // 分頁三：[時刻, 運轉]
  var SV_S = [[9, false], [9, true], [6, false], [12, false], [18, false], [6, true], [19, true], [21, false]];
  // 分頁四：[公轉角度, 運轉, 地軸改 0 度]
  var OB_S = [[270, true], [270, false], [0, false], [90, false], [180, false], [180, true], [270, false, true], [270, true, true]];
  // 分頁五 A 階段：{步驟: [起始入射角, 結束入射角, 每秒幾度, 接續哪一步]}；B 階段：{步驟: [節氣, 起始公轉角或 null（定格）, 地軸改 0 度]}
  var SS_A = { 2: [90], 3: [90, 60, 5], 4: [60, 45, 7.5, 3], 5: [66.5], 6: [43], 14: [90, 30, 10], 15: [30] };
  var SS_B = { 1: ['spring', 270], 7: ['spring', 330], 8: ['autumn', null], 9: ['summer', null], 10: ['winter', null], 11: ['spring', null], 12: ['summer', 0], 13: ['summer', 0, true] };

  // 會考題畫面：{ 分頁: { 步驟: [題號, {mark:[[種類,x,y,寬,高]], out:['A'], reveal:false}] } }（座標＝原題圖像素）
  var CAPS = { tab1: {}, tab3: {}, tab4: {} };
  (function () {
    // 113-8（答案 C）
    var US = ['hl', 845, 95, 300, 32], FR = ['hl', 545, 135, 334, 32], ASK = ['hl', 122, 296, 594, 38];
    var XA = ['x', 84, 455, 180, 180], XB = ['x', 397, 455, 180, 180], XD = ['x', 1034, 445, 180, 180];
    function sun(x) { return ['ring', x, 424, 92, 210]; }
    var t1 = {
      12: [[]], 13: [[US]], 14: [[US, FR]], 15: [[US, FR, ASK]],
      16: [[sun(272), sun(587), sun(897), sun(1219)]],
      17: [[['ring', 204, 508, 60, 74], ['ring', 517, 508, 60, 74], ['ring', 832, 508, 58, 74], ['ring', 1154, 508, 58, 74]]],
      18: [[US, ['ring', 204, 508, 60, 74], ['ring', 517, 508, 60, 74]]],
      19: [[US, XA, XB], 'AB'],
      20: [[XA, XB, ['ring', 744, 510, 66, 42], ['ring', 1072, 510, 66, 42]], 'AB'],
      21: [[XA, XB, XD, ['ring', 744, 510, 66, 42]], 'ABD'],
      22: [[XA, XB, XD, ['ring', 698, 385, 202, 252]], 'ABD'],
      23: [[FR, XA, XB, XD, ['ring', 748, 444, 74, 50]], 'ABD'],
      24: [[XA, XB, XD, ['ring', 698, 385, 202, 252]], 'ABD', true]
    };
    Object.keys(t1).forEach(function (k) { CAPS.tab1[k] = ['113-8', { mark: t1[k][0], out: (t1[k][1] || '').split(''), reveal: !!t1[k][2] }]; });
    // 110-14（答案 A）
    var TOP = ['hl', 484, 12, 616, 34], H4 = ['hl', 1136, 12, 134, 34], GONE = ['hl', 622, 58, 340, 34], WAY = ['hl', 300, 105, 436, 34];
    var B = ['x', 84, 200, 700, 36], C = ['x', 84, 248, 808, 36], D = ['x', 84, 296, 808, 36];
    var t3 = {
      9: [[]], 10: [[TOP]], 11: [[TOP, H4, GONE]], 12: [[H4, WAY]],
      13: [[['ring', 204, 152, 76, 38], ['ring', 204, 248, 76, 38]]],
      14: [[B, D, ['ring', 204, 152, 76, 38], ['ring', 204, 248, 76, 38]], 'BD'],
      15: [[B, D, ['ring', 530, 152, 156, 38], ['ring', 530, 248, 260, 38]], 'BD'],
      16: [[H4, B, D, ['ring', 530, 248, 260, 38]], 'BD'],
      17: [[H4, B, C, D], 'BCD'],
      18: [[H4, B, C, D, ['ring', 78, 150, 712, 42]], 'BCD', true]
    };
    Object.keys(t3).forEach(function (k) { CAPS.tab3[k] = ['110-14', { mark: t3[k][0], out: (t3[k][1] || '').split(''), reveal: !!t3[k][2] }]; });
    // 104-33（答案 D）
    var ICE = ['hl', 150, 12, 356, 34], AREA1 = ['hl', 538, 12, 140, 34], AREA2 = ['hl', 88, 60, 484, 34], YL = ['ring', 704, 16, 38, 278];
    var Q1 = ['hl', 574, 106, 104, 34], Q2 = ['hl', 88, 154, 484, 34], XAX = ['ring', 798, 288, 508, 82];
    var L1 = ['ring', 858, 194, 38, 38], L2 = ['ring', 970, 194, 38, 38], GAP = ['line', 877, 238, 113, 7];
    var A4 = ['x', 84, 200, 192, 38], B4 = ['x', 84, 248, 192, 38], C4 = ['x', 84, 297, 296, 38], D4 = ['ring', 78, 342, 306, 42];
    var t4 = {
      9: [[]], 10: [[ICE]], 11: [[ICE, AREA1, AREA2, YL]], 12: [[Q1, Q2]],
      13: [[XAX]], 14: [[XAX, L1, L2]], 15: [[L1, L2, GAP]],
      16: [[L1, L2, GAP, A4], 'A'], 17: [[L1, L2, GAP, A4, B4], 'AB'], 18: [[L1, L2, GAP, A4, B4, C4], 'ABC'],
      19: [[L1, L2, GAP, A4, B4, C4, D4], 'ABC', true], 20: [[XAX, D4], 'ABC', true]
    };
    Object.keys(t4).forEach(function (k) { CAPS.tab4[k] = ['104-33', { mark: t4[k][0], out: (t4[k][1] || '').split(''), reveal: !!t4[k][2] }]; });
  })();

  // 接續：正常播放、同一分頁、前一步剛好是 from，就不重設起點
  function follows(tab, from, anim) { return !!from && anim && cur.tab === tab && cur.step === from; }
  var SCENES = {
    tab1: function (step, anim) {
      var S = DN_S[step - 1];
      if (!follows('tab1', S[4], anim)) dn.angle = S[0];
      dn.speed = S[1]; dn.running = S[2]; dn.axis = true; dn.term = S[3]; dn.last = 0; dnUI();
    },
    tab2: function (step, anim) {
      var S = CK_S[step - 1], go = follows('tab2', S[4], anim);
      ckClear();
      if (!go) ckSet(S[0]);
      if (S[1]) ckPick(S[1]);
      if (S[2]) ckReveal();
      if (S[3]) drive = function (dt) { ckSet((ck.time + dt * S[3]) % 24); };   // 觀測點跟著地球轉（同頁面拖曳「轉動模式」滑桿）
    },
    tab3: function (step) {
      var S = SV_S[step - 1];
      sv.time = S[0]; sv.running = S[1]; sv.last = 0; svUI();
    },
    tab4: function (step) {
      var S = OB_S[step - 1];
      ob.zeroTilt = !!S[2]; ob.labels = true; ob.last = 0; ob.deg = S[0]; ob.running = S[1]; obUI();
    },
    tab5: function (step, anim) {
      var A = SS_A[step], B = SS_B[step];
      ss.tilt0 = false; g3d.last = 0;
      if (A) {
        g3d.isPlaying = false; stageA();
        if (!follows('tab5', A[3], anim)) ssAng = A[0];
        ssAngleSet(A[2] ? Math.round(ssAng) : ssAng);
        if (A[2]) drive = function (dt) { if (ssAng > A[1]) { ssAng = Math.max(A[1], ssAng - dt * A[2]); ssAngleSet(Math.round(ssAng)); } };   // 入射角慢慢放斜
      } else {
        stageB(); ssSeason(B[0]);
        if (B[2]) ssTiltZero();
        if (B[1] !== null) { g3d.orbitDeg = B[1]; g3d.isPlaying = true; ssUI(); }
      }
    }
  };

  function viewOf(key, step) {
    if (!key) return null;
    if (capOf(key, step)) return capView(key, step);
    var e = CVS[key] && $(CVS[key]);
    return e ? { k: CVS[key], a: e, b: e, anchor: 'top' } : null;
  }
  function clearTimers() { drive = null; }
  function unfitWire() {}

  function sceneOf(tab, sub, stepNo, anim) {
    stepNo = stepNo || 1;
    if (anim === undefined) anim = true;
    var btn = document.querySelector('.tab-btn[data-tab="' + tab + '"]');
    var changedTab = false;
    if (btn && !btn.classList.contains('active')) { btn.click(); changedTab = true; }
    var prev = cur;                                            // 先記下「原本的畫面」，再比較：換了分頁或要露出的範圍，就捲過去
    var same = prev.tab === tab && prev.step === stepNo;
    drive = null;
    var isCap = false;
    try {
      isCap = capShow(tab, stepNo);
      if (!isCap && SCENES[tab]) SCENES[tab](stepNo, anim, changedTab, same);
    } catch (e) { if (window.console) console.warn('[有聲講解] 場景失敗', tab, e); }
    try { mark(+tab.slice(3) - 1, (MARK[tab] || [])[stepNo - 1] || 0); } catch (e) {}
    cur = { tab: tab, sub: null, step: stepNo };
    var nv = viewOf(tab, stepNo), pv = viewOf(prev.tab, prev.step);
    if (nv && (isCap || changedTab || !pv || pv.k !== nv.k)) bringIntoView(nv, changedTab || !pv || pv.k !== nv.k);   // 會考題公布答案時整張卡會重畫，要重新縮放
  }
  var goto = sceneOf;

  // 播放器自己推的動畫：只在播放中推
  var lastMs = 0;
  function loop(ms) {
    var dt = lastMs ? Math.min(0.05, (ms - lastMs) / 1000) : 0; lastMs = ms;
    if (state === 'playing' && drive) { try { drive(dt); } catch (e) {} }
    requestAnimationFrame(loop);
  }

  // 還原成「剛進頁面」的樣子（同頁面老師模式離開時的 reset）；暫停時連轉動中的動畫一起凍住、繼續時還原播放狀態
  var runSaved = null, pauseSaved = null;
  function snapRun() { return { on: 1 }; }
  function refreshUI() { dnUI(); svUI(); obUI(); ssUI(); }
  function resetAll() {
    dn.angle = 25; dn.speed = .035; dn.running = false; dn.axis = true; dn.term = true; dn.last = 0; dnUI();
    ckClear(); ckSlide(12); var r = $('clock-range'); if (r) r.value = 12;
    sv.time = 9; sv.running = false; sv.last = 0; svUI();
    ob.deg = 270; ob.running = false; ob.zeroTilt = false; ob.labels = true; ob.last = 0; obUI();
    ss.stage = 'A'; ss.angle = 90; ss.season = 'spring'; ss.tilt0 = false; ssAng = -1;
    g3d.camTheta = G3D_NORTH_VIEW_THETA; g3d.camPhi = G3D_NORTH_VIEW_PHI; g3d.orbitDeg = 270; g3d.earthRot = 0;
    g3d.isPlaying = true; g3d.dragging = false; g3d.last = 0; G3D_LAST = ''; ssUI();
    mark(-1, 0);
  }
  function freezeRun() {
    pauseSaved = { dn: dn.running, sv: sv.running, ob: ob.running, g: g3d.isPlaying };
    dn.running = sv.running = ob.running = false; g3d.isPlaying = false; refreshUI();
  }
  function thawRun() {
    var s = pauseSaved; pauseSaved = null; if (!s) return;
    dn.running = s.dn; sv.running = s.sv; ob.running = s.ob; g3d.isPlaying = s.g;
    dn.last = sv.last = ob.last = g3d.last = 0; refreshUI();
  }
  function restoreRun() { pauseSaved = null; drive = null; runSaved = null; resetAll(); }

  // 畫布／原題圖一定要整張在字幕框（含釘選黃條）上方：放不下就縮小（停止時還原），不是捲動遷就
  function topPad() { return state === 'playing' ? 6 : 56; }   // 播放中角落按鈕收起來，畫面可以貼到頂端
  // 畫布可用區的下緣：字幕框上緣，再固定替釘選黃條留一條（黃條出現、消失時畫面不跳）
  function visBottom() {
    var t = ui.panel.querySelector('.vx-cap').getBoundingClientRect().top;   // 含兩側頭像（可能比字幕框高）
    return t - (ui.pin.classList.contains('show') ? Math.max(56, ui.pin.offsetHeight + 12) : 56);
  }
  var fitted = [], goalY = null, goalT = 0;
  function unfitAll() { fitted.forEach(function (e) { e.style.width = e.style.height = e.style.marginLeft = e.style.marginRight = e.style.maxWidth = ''; }); fitted = []; }
  function fitEl(e) {
    if (!e || (e.tagName !== 'CANVAS' && e.tagName !== 'IMG')) return;
    e.style.width = e.style.height = e.style.marginLeft = e.style.marginRight = e.style.maxWidth = '';
    var room = visBottom() - topPad() - 14;
    var r = e.getBoundingClientRect();
    if (!r.height || r.height <= room + 1) return;
    var h = Math.max(room, window.innerHeight * 0.4), ratio = r.width / r.height;
    e.style.maxWidth = '100%'; e.style.width = Math.round(h * ratio) + 'px'; e.style.height = Math.round(h) + 'px';
    e.style.marginLeft = 'auto'; e.style.marginRight = 'auto';
    if (fitted.indexOf(e) < 0) fitted.push(e);
    window.dispatchEvent(new Event('vx-fit'));
  }
  function bringIntoView(v, now) {   // now＝換了分頁或換了主畫面：直接到位，不要慢慢捲（捲動途中畫布會露不完整）
    var a = v && v.a, b = v && (v.b || a);
    if (!a || !b || !a.getBoundingClientRect) return;
    if (v.fit) v.fit();
    fitEl(a);
    var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    var base = !now && (goalY != null && Date.now() - goalT < 900) ? goalY : window.pageYOffset; // 平滑捲動半路上時用目的地判斷
    var dy = base - window.pageYOffset;
    var top = ra.top - dy, bot = Math.max(ra.bottom, rb.bottom) - dy;
    var panelTop = visBottom(), TP = topPad();
    if (top >= TP && bot <= panelTop - 8) return; // 已完整在畫面內，不動
    var room = panelTop - 8 - TP - (bot - top);
    var y;
    if (room >= 0) y = base + top - TP - room / 2;
    else if (bot - top <= panelTop - 8 || v.anchor === 'bottom') y = base + bot - (panelTop - 8);
    else y = base + top - TP;
    goalY = Math.max(0, y); goalT = Date.now();
    try { window.scrollTo({ top: goalY, behavior: now ? 'instant' : 'smooth' }); } catch (e) { window.scrollTo(0, goalY); }
  }

  // ─── 會考原題卡（window.CapCards）：CAPS[分頁][步驟]＝[題號, {mark, out, reveal}] ───
  var capEls = null, capSaved = null;
  function capRestore() { if (window.CapCards && capSaved) CapCards.restore(capSaved); capSaved = null; capEls = null; }
  function capOf(tab, step) { var t = CAPS[tab]; return t && t[step]; }
  function capShow(tab, step) {
    var c = capOf(tab, step);
    if (!window.CapCards) return false;
    if (!c) { if (capEls) { CapCards.clear(); capEls = null; } return false; }
    capEls = CapCards.show(c[0], c[1] || {});
    if (capEls && capEls.img && !capEls.img.complete) capEls.img.addEventListener('load', function () { var v = capView(tab, step); if (v) bringIntoView(v); }, { once: true });
    return true;
  }
  function capView(tab, step) {
    if (!capEls || !capEls.img) return null;
    return { k: 'cap-' + capOf(tab, step)[0], a: capEls.img, b: capEls.img, anchor: 'top' };
  }

  // 句中換畫面：依音檔播放比例（0～1）觸發，例如「電量越大…距離越遠…」說到哪就換到哪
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

  // 字幕：逐字包 span，播放時依音檔進度逐字變色
  var chars = [];
  function showSub(item) {
    var text = displayText(stage.subs[item.id] || item.text);
    ui.sub.textContent = '';
    chars = [];
    for (var i = 0; i < text.length; i++) chars.push(el('span', '', text[i], ui.sub));
    var who = item.speaker;
    ui.who.style.display = '';
    ui.who.textContent = WHO[who] || who;
    ui.who.style.background = COLOR[who] || '#6db3ff';
    var avs = stage.avatars && stage.avatars[item.id];  // 頭像圖庫：每句各顯示哪一張（AGENTS_VOICE 2-1）
    if (avs) { if (avs['彥君']) ui.avL.src = avs['彥君']; if (avs['曉臻']) ui.avR.src = avs['曉臻']; }
    ui.avL.classList.toggle('on', who === '彥君' || who === '合聲');
    ui.avR.classList.toggle('on', who === '曉臻' || who === '合聲');
    keepInView();
  }

  // 字幕行數會讓字幕框變高：每一句的字幕放好後，再確認一次畫布整張都在字幕框上方
  function keepInView() { if (state === 'playing' && cur.tab) { var v = viewOf(cur.tab, cur.step); if (v) bringIntoView(v); } }
  window.addEventListener('resize', function () { keepInView(); });

  function trackChars(a) {
    cancelAnimationFrame(raf);
    (function tick() { // 只依音檔的實際播放位置變色；長度未知或還沒開始播時不動，避免先跑快再回彈
      var d = a.duration, p = 0;
      if (d && isFinite(d) && a.currentTime > 0) p = Math.min(1, a.currentTime * PACE / d);
      var n = p > 0 ? Math.min(chars.length, Math.floor(p * chars.length) + 1) : 0;
      for (var i = 0; i < chars.length; i++) chars[i].className = i < n ? 'on' : '';
      raf = requestAnimationFrame(tick);
    })();
  }

  // 讀音稿的「恩極／艾斯極」螢幕上顯示成 N極／S極（念的字不變）
  function displayText(t) {
    return String(t || '').replace(/恩極/g, 'N極').replace(/艾斯極/g, 'S極');
  }

  function setPin(text) {
    text = (stage.pins && stage.pins[text]) || displayText(text);   // 釘選黃條的數字也轉阿拉伯數字（stage.pins）
    ui.pin.textContent = text || '';
    ui.pin.classList.toggle('show', !!text);
    if (text && cur.tab) bringIntoView(viewOf(cur.tab, cur.step));   // 釘選條出現後，畫面若被它擋到就再往上捲
  }

  // ─── 計時（＊停）可暫停 ───
  function wait(sec, done) {
    waitLeft = sec * 1000; waitDone = done; waitStart = Date.now();
    timer = setTimeout(function () { timer = null; waitDone = null; done(); }, waitLeft);
  }
  function clearWait() { if (timer) { clearTimeout(timer); timer = null; } }

  // ─── 主迴圈 ───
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
        if (c) goto(c.tab, c.sub, c.step);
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

  function preloadNext() { // 先把下一句抓進瀏覽器快取
    for (var i = idx + 1; i < items.length; i++) {
      if (items[i].kind === 'line') {
        try { fetch(AUDIO_BASE + encodeURIComponent(items[i].file) + AUDIO_VER, { cache: 'force-cache' }).catch(function () {}); } catch (e) {}
        return;
      }
    }
  }

  function playLine(it, my) {
    var at = stage.at[it.id];
    stopActs();
    if (at) goto(at.tab, at.sub, at.step, true);
    showSub(it);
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
    function fallback() { // 音檔讀不到：先改試 Release 備援，還是不行就照字數等一下再繼續
      if (advanced || my !== token) return;
      if (!a.dataset.tried) {
        a.dataset.tried = '1';
        a.src = AUDIO_FALLBACK + encodeURIComponent(it.file) + AUDIO_VER;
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
    try { a.currentTime = 0; } catch (e) { /* 尚未載入，忽略 */ }
    var p = a.play();
    trackChars(a);
    if (p && p.catch) p.catch(function (err) {
      if (my !== token) return;
      if (err && err.name === 'NotAllowedError') { pause(); ui.sub.textContent = '瀏覽器擋住自動播放，請再按 ▶。'; }
      else fallback();
    });
    preloadNext();
  }

  // ─── 控制 ───
  function start() {
    if (state === 'playing') return;
    if (state === 'paused') {
      state = 'playing'; refresh(); thawRun();
      if (audio && audio.paused) {
        var p = audio.play(); if (p && p.catch) p.catch(function () {});
      } else if (waitDone) {
        var d = waitDone; wait(waitLeft / 1000, d);
      } else { step(); }
      return;
    }
    // 老師講解模式若開著，先切回學生操作，避免兩邊同時自動換頁
    if (document.body.classList.contains('mode-teacher')) {
      var sb = document.getElementById('mode-student'); if (sb) sb.click();
    }
    if ($('introScreen') && typeof dismissIntro === 'function') { try { dismissIntro(); } catch (e) {} }   // 開場封面還在就先收起
    if (!runSaved) runSaved = snapRun();
    if (window.CapCards) capSaved = CapCards.snapshot();
    pauseSaved = null;
    idx = 0; token++; state = 'playing'; setPin(''); progress(0); refresh();
    cur = { tab: null, sub: null, step: 0 }; // 從頭播：第一個畫面一定要捲到電路圖，不管上次停在哪
    step();
  }

  // 跳句子（快轉／倒退）後，把畫面還原成「這一句之前最後一次的設定」：切頁、動畫步驟、釘選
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
        var ac = stage.acts && stage.acts[it.id]; // 前面的句子已經播完，句中換的畫面也都換過了
        if (ac && ac.length) { var z = ac[ac.length - 1]; want = { tab: z[1], sub: z[2], step: z[3] }; }
      }
    }
    setPin(pin);
    stopActs();
    if (want) goto(want.tab, want.sub, want.step, false);
  }

  // 快轉／倒退：同一句內移動；超出範圍就跳到下一句／上一句開頭
  function seek(sec) {
    if (state === 'idle') return;
    var a = audio;
    if (!a) { return; } // ＊停 計時中不處理
    var ct = a.currentTime || 0, d = a.duration;
    if (sec > 0) {
      if (d && isFinite(d) && ct + sec < d - 0.2) { a.currentTime = ct + sec; return; }
      var was = state; halt(); idx++; progress(lineNo()); state = 'playing'; refresh(); syncTo(idx); step();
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
    freezeRun();
    if (audio && !audio.paused) audio.pause();
    if (timer) { waitLeft = Math.max(0, waitLeft - (Date.now() - waitStart)); clearWait(); }
    refresh();
  }

  function halt() {
    cancelAnimationFrame(raf);
    token++; clearWait(); waitDone = null; stopActs(); clearTimers(); pauseSaved = null;
    if (audio) { audio.onended = audio.onerror = null; try { audio.pause(); } catch (e) {} }
    audio = null;
  }

  function stop() {
    halt(); state = 'idle'; idx = 0; unfitWire(); unfitAll(); restoreRun(); capRestore();
    setPin(''); progress(0);
    if (ui.sub) ui.sub.textContent = '按 ▶ 聽彥君老師與曉臻助教講解。';
    refresh();
  }

  function finish() {
    halt(); state = 'idle'; idx = 0; setPin(''); unfitWire(); unfitAll(); restoreRun(); capRestore();
    progress(total);
    ui.sub.textContent = '講解結束，可以按 ▶ 重聽。';
    refresh();
  }

  // ─── 載入：任何一步失敗就不顯示按鈕 ───
  function getJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return r.json();
    });
  }

  function init() {
    var cr = document.getElementById('clockResult'); if (cr) CK_INIT = [cr.getAttribute('data-zh'), cr.getAttribute('data-en')];   // 第二分頁「先自己判斷」原文（還原用）
    Promise.all([getJSON(MANIFEST_URL), getJSON(STAGE_URL)]).then(function (r) {
      items = (r[0].items || []).filter(function (i) {
        return i.kind === 'marker' || (i.kind === 'line' && i.file);
      });
      stage = r[1] || stage;
      stage.cuts = stage.cuts || {}; stage.at = stage.at || {}; stage.subs = stage.subs || {};
      total = items.filter(function (i) { return i.kind === 'line'; }).length;
      if (!total) return;
      buildUI();
      requestAnimationFrame(loop);
    }).catch(function (e) {
      if (window.console) console.info('[有聲講解] 未啟用：', e && e.message);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
