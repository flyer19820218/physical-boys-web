/* ==================================================================
   conc3_lab_sol_1209_v1.js ｜ concerntration_3 tab1「溶解度 vs 溶解量」動手做：自選水量與糖量
   依賴：work_5_kit（W5）、chem3_common（C3）、chem3_labkit（C3Lab.make）、chem_glass25d（ChemGlass）、
        conc3_sol_1209_v1.js（window.C3Sol：晶體、秤量皿、糖堆格位、糖水顏色，與上方動畫同一套畫法）。key=sol、tab=tab1。
   為什麼要有這座（AGENTS 3.5）：上方動畫只有 4 個固定情境；這裡學生自己改水量（50～200 g，每 50 g 一格）
     與糖量（0～100 g，每 5 g 一格），先預測「全溶／剛好飽和／有剩」再看結果，驗證「上限＝36×水量÷100」會跟著水量變、
     溶解度 36 g／100 g 水不變。
   操作：兩根滑桿畫在畫布內、燒杯圖正下方（cfg.pointer＋touchNone），不放固定值快捷鈕。
     拖完放開 → 秤量皿停在杯口上方等 2 秒（給學生按「我預測」）→ 自動倒入、攪拌、溶解；按了預測就立刻倒。
   版面：h2 → 小標 → 畫布 → 結果框 → 說明小字 → 操作鈕（預測三顆，縮小放最下）。
   【示意／簡化（黃區）】① 溶解度 36 g／100 g 水（20°C）為假設值；② 1 顆晶體＝0.5 g（同動畫）；
     ③ 液面高度只依水量畫（加糖後液面微升省略）；④ 糖水粉紅只是示意，深淺依「每 100 g 水溶了多少」；⑤ 無任何隨機。
   ================================================================== */
(function () {
  'use strict';
  if (typeof C3Lab === 'undefined' || typeof C3 === 'undefined' || typeof W5 === 'undefined' || typeof ChemGlass === 'undefined' || !window.C3Sol) return;
  const Tz = C3Lab.T, lerp = W5.lerp, ease = W5.ease, seg = W5.seg, clamp01 = W5.clamp01, hash = W5.hash, TAU = Math.PI * 2;
  const K = window.C3Sol, SOL = K.SOL;
  const PINK = '#f472b6', TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea';
  let CTX = null;
  const T = (a, str, x, y, col, size, align, mono, maxW) => C3.T(CTX, a, str, x, y, col, size, align, mono, maxW);

  /* ── 版面 ── */
  const BENCH = 392;
  const BK = { x: 230, y: 420, w: 300, h: 240 };
  const BRY = BK.w * 0.13, BBOT = BK.y - BRY, BTOP = BBOT - BK.h;
  const levelOf = w => 0.85 * w / 200;
  const surfOf = w => BBOT - 4 - (BK.h - 14) * levelOf(w);
  const PX = 262, LIPY = BTOP - BRY - 20;
  const PILE = K.pileSlots([34, 33, 32, 31, 30, 29, 11], 8.2, 5.5);                       /* 200 格 */
  const DISH = K.dishSlots([20, 19, 18, 17, 16, 15, 14, 13, 12, 11, 10, 9, 8, 7, 6, 5], 4.6, 3.6);  /* 200 格 */
  const PANEL = { x: 476, y: 38, w: 464, h: 342 };
  const BAR = { x: PANEL.x + 20, y: 160, w: PANEL.w - 40, h: 32, max: 100 };
  const barX = g => BAR.x + 3 + (g / BAR.max) * (BAR.w - 6);
  const SL = [
    { key: 'water', y: 452, x0: 210, x1: 700, min: 50, max: 200, step: 50, zh: '水量', en: 'Water', col: TEAL },
    { key: 'sugar', y: 506, x0: 210, x1: 700, min: 0, max: 100, step: 5, zh: '糖量', en: 'Sugar', col: PINK }
  ];
  const slX = (d, v) => lerp(d.x0, d.x1, (v - d.min) / (d.max - d.min));
  const slV = (d, x) => Math.max(d.min, Math.min(d.max, Math.round(((x - d.x0) / (d.x1 - d.x0) * (d.max - d.min) + d.min) / d.step) * d.step));
  const WAIT = 2.0;

  /* ── 計算 ── */
  const limOf = w => SOL * w / 100;                         /* 水量都是 50 的倍數 → 18、36、54、72 */
  function outcome(S) {
    const lim = limOf(S.water), dis = Math.min(S.sugar, lim), sed = S.sugar - dis;
    const kind = S.sugar < lim ? 'all' : S.sugar === lim ? 'sat' : 'left';
    return { lim, dis, sed, kind };
  }
  /* 倒糖時間表（pt＝開始倒之後幾秒） */
  function sched(S) {
    const N = S.sugar * 2, r0 = 0.75, r1 = r0 + Math.min(1.6, Math.max(0.1, N * 0.008));
    const d0 = r1 + 0.9, d1 = d0 + (S.sugar > 0 ? 1.5 : 0.1);
    return { N, in1: 0.45, t0: 0.45, t1: 0.75, r0, r1, o0: r1 + 0.3, o1: r1 + 0.9, d0, d1, end: d1 + 0.3 };
  }

  function init() { return { water: 150, sugar: 60, phase: 'done', wt: 0, pt: 99, pred: null, drag: -1, tt: 0 }; }
  const NAMES = { all: ['全溶', 'all dissolves'], sat: ['剛好飽和', 'just saturated'], left: ['有剩', 'some left over'] };

  const api = C3Lab.make({
    key: 'sol', tab: 'tab1',
    titleZh: '動手做：這杯水最多能溶多少糖？', titleEn: 'Hands-on: How Much Sugar Can This Water Hold?',
    subZh: '自己選水量和糖量，先預測會「全溶、剛好飽和，還是有剩」，再看糖倒進去的結果。',
    subEn: 'Pick the amount of water and sugar, predict "all dissolves, just saturated, or some left over", then watch the sugar go in.',
    tipZh: '拖曳圖下方的兩根滑桿：水量 50～200 g、糖量 0～100 g。放開後等 2 秒會自動倒入；先按下面的「我預測」就會馬上倒。20°C，溶解度假設為 36 g／100 g 水；1 顆晶體代表 0.5 g。',
    tipEn: 'Drag the two sliders under the picture: water 50–200 g, sugar 0–100 g. After you let go, the sugar is poured in 2 s later; press a prediction button below to pour at once. 20°C, solubility assumed to be 36 g/100 g water; one crystal stands for 0.5 g.',
    init,
    touchNone: true,
    controls(S) {
      return [{ kind: 'buttons', items: [
        { id: 'pAll', zh: '我預測：全溶', en: 'I predict: all dissolves', cls: 'green', on: () => predict(S, 'all'), active: () => S.pred === 'all' },
        { id: 'pSat', zh: '剛好飽和', en: 'Just saturated', cls: 'teal', on: () => predict(S, 'sat'), active: () => S.pred === 'sat' },
        { id: 'pLeft', zh: '有剩', en: 'Some left over', cls: 'coral', on: () => predict(S, 'left'), active: () => S.pred === 'left' }
      ] }];
    },
    pointer(S, type, x, y) {
      if (type === 'down') {
        const i = SL.findIndex(d => Math.abs(y - d.y) <= 24 && x >= d.x0 - 30 && x <= d.x1 + 30);
        if (i < 0) return false;
        S.drag = i; setVal(S, SL[i], x); return;
      }
      if (type === 'move') { if (S.drag < 0) return false; setVal(S, SL[S.drag], x); return; }
      if (S.drag < 0) return false;
      S.drag = -1;
      if (S.phase === 'edit') { S.phase = 'wait'; S.wt = 0; }
    },
    step(S, dt) {
      S.tt += dt;
      if (S.phase === 'wait') { S.wt += dt; if (S.wt >= WAIT) { S.phase = 'run'; S.pt = 0; } return true; }
      if (S.phase === 'run') { S.pt += dt; if (S.pt >= sched(S).end) { S.phase = 'done'; S.pt = 99; return false; } return true; }
      return S.phase === 'edit';
    },
    result(S) {
      const o = outcome(S), show = S.phase === 'done';
      const head = `<div class="lw-big">${Tz('水', 'Water')} <span class="lw-c">${S.water} g</span>${Tz('，加糖', ', sugar')} <span style="color:#f472b6;font-weight:700">${S.sugar} g</span></div>`;
      if (!show) {
        return head + `<div>${Tz('這杯水的上限是多少？會全溶、剛好飽和，還是有剩？先按下方「我預測」，或等一下自動倒入。', 'What is the limit for this water? Will it all dissolve, be just saturated, or leave some over? Press a prediction below, or wait for the pour.')}</div>`;
      }
      const st = o.kind === 'all' ? Tz('未飽和，全溶', 'unsaturated, all dissolves') : o.kind === 'sat' ? Tz('剛好飽和', 'just saturated') : Tz('飽和，有剩', 'saturated, some left over');
      let h = head +
        `<div>${Tz('這杯水的上限', 'Limit for this water')}${Tz(' ＝ ', ' = ')}36 × ${S.water} ÷ 100${Tz(' ＝ ', ' = ')}<span class="lw-y">${o.lim} g</span>${Tz('；實際溶解量', '; dissolved')} <span class="lw-y">${o.dis} g</span>${Tz('；沉底', '; on the bottom')} <span class="${o.sed > 0 ? 'lw-bad' : 'lw-ok'}">${o.sed} g</span>${Tz('（', ' (')}${st}${Tz('）', ')')}</div>` +
        `<div>${Tz('溶解度永遠是', 'Solubility is always')} <span class="lw-y">${Tz('36 g／100 g 水', '36 g/100 g water')}</span>${Tz('（假設）：水量改變的是這杯的上限和溶解量，不是溶解度。', ' (assumed): changing the water changes this cup\'s limit and dissolved amount, not the solubility.')}</div>`;
      if (S.pred) {
        const ok = S.pred === o.kind, pn = Tz(NAMES[S.pred][0], NAMES[S.pred][1]), an = Tz(NAMES[o.kind][0], NAMES[o.kind][1]);
        const why = o.kind === 'all' ? Tz(`糖 ${S.sugar} g 比上限 ${o.lim} g 少`, `${S.sugar} g of sugar is less than the ${o.lim} g limit`)
          : o.kind === 'sat' ? Tz(`糖 ${S.sugar} g 剛好等於上限 ${o.lim} g`, `${S.sugar} g of sugar equals the ${o.lim} g limit`)
          : Tz(`糖 ${S.sugar} g 比上限 ${o.lim} g 多 ${o.sed} g`, `${S.sugar} g of sugar is ${o.sed} g more than the ${o.lim} g limit`);
        h += ok ? `<div class="lw-ok">✓ ${Tz('你預測「' + pn + '」，答對了！', 'You predicted "' + pn + '". Correct!')}${Tz('（', ' (')}${why}${Tz('）', ')')}</div>`
          : `<div class="lw-bad">✗ ${Tz('你預測「' + pn + '」，結果是「' + an + '」：', 'You predicted "' + pn + '", but it is "' + an + '": ')}${why}${Tz('。', '.')}</div>`;
      }
      return h;
    },
    snapshot(S) { const o = outcome(S); return { water: S.water, sugar: S.sugar, phase: S.phase, pred: S.pred, lim: o.lim, dis: o.dis, sed: o.sed }; },
    draw(c, S) { CTX = c; drawLab(c, S); }
  });

  function setVal(S, d, x) {
    const v = slV(d, x);
    if (v !== S[d.key] || S.phase === 'done' || S.phase === 'run') { S[d.key] = v; S.phase = 'edit'; S.pred = null; S.pt = 0; S.wt = 0; }
  }
  function predict(S, k) {
    S.pred = k;
    if (S.phase === 'edit' || S.phase === 'wait') { S.phase = 'run'; S.pt = 0; }
  }

  /* ── 畫面 ── */
  function drawLab(c, S) {
    C3.backdrop(c, { bench: BENCH });
    const o = outcome(S), sc = sched(S), N = sc.N;
    const pending = S.phase === 'edit' || S.phase === 'wait';
    const pt = pending ? -1 : S.pt;
    const surf = surfOf(S.water);
    const D = pending ? 0 : o.dis * ease(seg(pt, sc.d0, sc.d1));
    const tAir = Math.sqrt(2 * (surf - LIPY) / 1900);
    const relT = j => lerp(sc.r0, sc.r1, N > 1 ? j / (N - 1) : 0);
    const fall = j => {
      const tt = pt - relT(j); if (pending || tt < 0) return null;
      const sl = PILE[j], sx = BK.x + sl.x, sy = BBOT + sl.y, jit = (hash(j * 3.7 + 1) - 0.5) * 10;
      if (tt < tAir) return { x: PX + jit, y: LIPY + 0.5 * 1900 * tt * tt, landed: false };
      const y = Math.min(sy, surf + (tt - tAir) * 240), q = clamp01((y - surf) / Math.max(1, sy - surf));
      return { x: lerp(PX + jit, sx, ease(q)), y, landed: y >= sy - 0.01 };
    };
    const scaleOf = j => { const k = N - 1 - j; return 1 - seg(D, k * 0.5, k * 0.5 + 0.5); };
    /* 玻璃棒：溶解時攪拌 */
    let rod = null;
    if (!pending && S.sugar > 0) {
      const ra = ease(seg(pt, sc.d0 - 0.5, sc.d0)) * (1 - ease(seg(pt, sc.d1, sc.d1 + 0.3)));
      if (ra > 0.02) {
        const ph = S.tt * 5.2, lift = (1 - ra) * 60;
        const tip = { x: BK.x + 50 * Math.cos(ph), y: BBOT - 22 + 8 * Math.sin(ph) - lift }, piv = { x: BK.x + 30, y: BTOP - 34 - lift };
        const dx = piv.x - tip.x, dy = piv.y - tip.y, dl = Math.hypot(dx, dy);
        rod = { tip, top: { x: tip.x + dx / dl * 270, y: tip.y + dy / dl * 270 }, a: ra };
      }
    }
    ChemGlass.beaker(c, {
      x: BK.x, y: BK.y, w: BK.w, h: BK.h, level: levelOf(S.water), col: K.liquidCol(D / S.water * 100 / SOL), colA: 0.4,
      inner: cc => {
        for (let j = 0; j < N; j++) { const f = fall(j); if (f) K.crystal(cc, f.x, f.y, f.landed ? scaleOf(j) : 1, j, 1, 9); }
        K.drawRod(cc, rod);
      }
    });
    c.save(); c.beginPath(); c.rect(0, 0, 960, BTOP); c.clip();
    for (let j = 0; j < N; j++) { const f = fall(j); if (f && f.y < BTOP + 2) K.crystal(c, f.x, f.y, 1, j, 1, 9); }
    K.drawRod(c, rod);
    c.restore();
    /* 秤量皿：等待時停在杯口左上方；倒的時候順時針傾斜，杯嘴貼著杯口上方 */
    if (S.sugar > 0) {
      const ain = 1, aout = pending ? 0 : ease(seg(pt, sc.o0, sc.o1));
      const a = ain * (1 - aout);
      if (a > 0.02) {
        const ang = pending ? 0 : 0.62 * ease(seg(pt, sc.t0, sc.t1)) * (1 - ease(seg(pt, sc.o0, sc.o0 + 0.45)));
        const px = PX - aout * 160;
        /* 皿裡的糖：離杯嘴近、上層的先倒出 */
        const rank = rankOf(N);
        K.dishBody(c, px, LIPY, ang, a, cc => {
          for (let i = 0; i < N; i++) { if (!pending && pt >= relT(rank[i])) continue; const sl = DISH[i]; K.crystal(cc, sl.x, sl.y, 0.42, i + 40, 1); }
        });
        T(a, Tz('糖 ', 'Sugar ') + S.sugar + ' g', PX - 110, LIPY + 4, PINK, 22, 'right', false, 145);
      }
    }
    drawPanel(c, S, o, pending, D, pt, sc);
    drawSliders(c, S);
  }
  const RANK = {};
  function rankOf(N) {
    if (RANK[N]) return RANK[N];
    const ids = []; for (let i = 0; i < N; i++) ids.push(i);
    ids.sort((a, b) => (DISH[b].x - DISH[b].y * 0.6) - (DISH[a].x - DISH[a].y * 0.6));
    const r = new Array(N); ids.forEach((id, k) => { r[id] = k; });
    return (RANK[N] = r);
  }

  function drawPanel(c, S, o, pending, D, pt, sc) {
    const X = PANEL.x, W = PANEL.w;
    C3.panel(c, X, PANEL.y, W, PANEL.h, { bg: 'rgba(11,26,21,0.9)' });
    T(1, Tz('水 ', 'Water ') + S.water + ' g', X + 20, 72, TEAL, 28, 'left', false, 200);
    T(1, Tz('加糖 ', 'Sugar ') + S.sugar + ' g', X + W - 20, 72, PINK, 28, 'right', false, 200);
    const reveal = pending ? 0 : ease(seg(pt, 0.2, 0.7));
    T(1, Tz('這杯上限 ＝ 36 × ', 'Limit here = 36 × ') + S.water + Tz(' ÷ 100 ＝ ', ' ÷ 100 = ') + (reveal > 0.5 ? o.lim + ' g' : Tz('？', '?')), X + W / 2, 122, YEL, 24, 'center', false, W - 30);
    /* 量條 0～100 g */
    c.save();
    c.fillStyle = 'rgba(11,26,21,0.9)'; W5.rr(c, BAR.x, BAR.y, BAR.w, BAR.h, BAR.h / 2); c.fill();
    const fw = barX(D) - BAR.x - 3;
    if (fw > 1) { c.fillStyle = PINK; W5.rr(c, BAR.x + 3, BAR.y + 3, fw, BAR.h - 6, (BAR.h - 6) / 2); c.fill(); }
    c.lineWidth = 1.8; c.strokeStyle = 'rgba(246,243,234,0.35)'; W5.rr(c, BAR.x, BAR.y, BAR.w, BAR.h, BAR.h / 2); c.stroke();
    const done = S.phase === 'done';
    if (done && o.sed > 0) {
      c.save(); c.setLineDash([5, 4]); c.strokeStyle = CORAL; c.lineWidth = 2; c.fillStyle = 'rgba(255,128,64,0.16)';
      W5.rr(c, barX(o.lim) + 3, BAR.y + 3, barX(S.sugar) - barX(o.lim) - 3, BAR.h - 6, 6); c.fill(); c.stroke(); c.restore();
    }
    if (reveal > 0.02) {
      c.globalAlpha *= reveal; c.setLineDash([5, 4]); c.strokeStyle = YEL; c.lineWidth = 3;
      c.beginPath(); c.moveTo(barX(o.lim), BAR.y - 7); c.lineTo(barX(o.lim), BAR.y + BAR.h + 7); c.stroke();
    }
    c.restore();
    T(1, '0', BAR.x, BAR.y + BAR.h + 20, DIM, 22, 'left', true);
    T(1, '100 g', BAR.x + BAR.w, BAR.y + BAR.h + 20, DIM, 22, 'right', true);
    if (reveal > 0.02) T(reveal, o.lim + ' g', barX(o.lim), BAR.y + BAR.h + 20, YEL, 22, 'center', true);
    /* 實際溶解量、沉底 */
    const ry = 250;
    const lw = T(1, Tz('實際溶解量 ', 'Dissolved '), X + 20, ry, PINK, 22, 'left');
    T(1, pending ? Tz('？', '?') : Math.floor(D + 0.02) + ' g', X + 20 + lw + 4, ry, YEL, 24, 'left', true);
    T(1, Tz('沉底 ', 'On the bottom ') + (done ? o.sed + ' g' : Tz('？', '?')), X + W - 20, ry, CORAL, 22, 'right', false, 210);
    /* 狀態 */
    let st;
    if (S.phase === 'edit') st = [Tz('放開滑桿後，糖會倒進去', 'Let go and the sugar goes in'), WHITE];
    else if (S.phase === 'wait') st = [Tz('先按下方「我預測」！', 'Predict below first!'), WHITE];
    else if (S.phase === 'run') st = [Tz('攪拌中……', 'Stirring…'), WHITE];
    else st = o.kind === 'all' ? [Tz('未飽和：全溶', 'Unsaturated: all dissolves'), GREEN] : o.kind === 'sat' ? [Tz('剛好飽和', 'Just saturated'), YEL] : [Tz('飽和：有剩，沉底的不算', 'Saturated: extra sugar on the bottom'), CORAL];
    C3.P(c, 1, st[0], X + W / 2, 298, st[1], 22, 'center', false, W - 24);
    const sl = Tz('溶解度永遠是 36 g／100 g 水（假設）', 'Solubility is always 36 g/100 g water (assumed)');
    if (W5.tw(c, sl, 22) <= W - 24) T(1, sl, X + W / 2, 350, YEL, 22, 'center');
    else { const k = sl.lastIndexOf(' ('); T(1, sl.slice(0, k), X + W / 2, 336, YEL, 22, 'center', false, W - 24); T(1, sl.slice(k + 1), X + W / 2, 364, YEL, 22, 'center', false, W - 24); }
  }

  function drawSliders(c, S) {
    SL.forEach((d, i) => {
      const v = S[d.key], x = slX(d, v);
      c.save();
      c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 10; c.lineCap = 'round'; c.beginPath(); c.moveTo(d.x0, d.y); c.lineTo(d.x1, d.y); c.stroke();
      c.strokeStyle = d.col; c.beginPath(); c.moveTo(d.x0, d.y); c.lineTo(x, d.y); c.stroke();
      c.fillStyle = 'rgba(246,243,234,0.55)';
      for (let tv = d.min; tv <= d.max + 1e-6; tv += (d.key === 'water' ? 50 : 10)) c.fillRect(slX(d, tv) - 1, d.y + 10, 2, 7);
      c.restore();
      T(1, Tz(d.zh, d.en), d.x0 - 34, d.y, d.col, 22, 'right', false, 140);
      T(1, v + ' g', d.x1 + 34, d.y, WHITE, 24, 'left', true);
      W5.glow(c, x, d.y, 26, d.col, S.drag === i ? 0.7 : 0.35);
      c.fillStyle = d.col; c.strokeStyle = '#0b1a15'; c.lineWidth = 4; c.beginPath(); c.arc(x, d.y, 16, 0, TAU); c.fill(); c.stroke();
    });
    T(1, Tz('← 拖曳 →', '← drag →'), 880, 479, DIM, 22, 'center', false, 140);
  }

  /* ── 頁面接線：只在 tab1 啟動；切語言重畫；放在隨堂練習之前 ── */
  function onTab1() { const t = document.getElementById('tab1'); return !!(t && t.classList.contains('active')); }
  function sync() { if (onTab1()) api.activate(); else api.deactivate(); }
  function place() {
    const tab = document.getElementById('tab1'), d = document.getElementById('lab-sol');
    if (!tab || !d) return;
    const q = tab.querySelector(':scope > .quiz-block');
    if (q) { if (d.nextElementSibling !== q) tab.insertBefore(d, q); }
    else if (d.parentElement !== tab || tab.lastElementChild !== d) tab.appendChild(d);
  }
  function wire() {
    const sw = window.switchTab;
    if (typeof sw === 'function' && !sw.__solLab) {
      const g = function () { const r = sw.apply(this, arguments); try { sync(); place(); } catch (_) {} return r; };
      g.__solLab = true; Object.keys(sw).forEach(k => { g[k] = sw[k]; }); window.switchTab = g;
    }
    const sl = window.setLang;
    if (typeof sl === 'function' && !sl.__solLab) {
      const g = function () { const r = sl.apply(this, arguments); try { api.relang(); } catch (_) {} return r; };
      g.__solLab = true; window.setLang = g;
    }
    place(); sync();
  }
  if (document.readyState === 'complete') wire(); else window.addEventListener('load', wire);
  window.addEventListener('load', () => { setTimeout(place, 400); setTimeout(place, 1500); });
})();
