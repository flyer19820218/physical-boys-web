/* ==================================================================
   optics_6_super_1211_v1.js ｜ optics_6 分頁 1「兩道波撞在一起，會越撞越大嗎？」
   5 步：1 面對面來　2 同相加倍　3 一上一下　4 錯開幾個波長　5 補充：駐波
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ OW（optics_6_common）
   物理：任何一點的位移＝兩波位移直接相加（疊加原理）。
     脈波：同一個函式 pulse(ξ) 往左右兩邊平移；第 3 步的凹脈波＝ −pulse。
     連續波：y＝A sin(k(x − vt − δ))；駐波＝A sin(kx−ωt)＋A sin(kx+ωt)＝2A sin(kx) cos(ωt)，
     波節＝sin(kx)＝0 的點（程式直接用同一個 x0 算，不是手放的）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OW) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = OW.L, T = M3.T, P = M3.P, fin = M3.fin, C = OW.C;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));
  /* u 落在 [a,b] 之間時為 1，前後各 f 秒淡入淡出 */
  const win = (u, a, b, f) => { f = f || 0.35; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };
  const ROPE = '#d9e2dd';

  /* ── 脈波：半寬 PW、高度 PA；pulse 回傳 0..1 ── */
  const PW = 70, PA = 80;
  const pulse = xi => (Math.abs(xi) >= PW ? 0 : Math.pow(Math.cos(Math.PI * xi / (2 * PW)), 2));

  /* ── 連續波（第 4、5 步）：λ＝240 px ── */
  const LAM = 240, K = TAU / LAM;

  /* ═══════════ 畫法小工具 ═══════════ */
  function curve(c, x0, x1, fy, col, lw, o) {
    o = o || {};
    if (o.a != null && o.a <= 0.02) return;
    c.save(); if (o.a != null) c.globalAlpha *= o.a;
    c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.lineCap = 'round';
    if (o.dash) { c.setLineDash(o.dash); c.lineDashOffset = o.off || 0; }
    c.beginPath(); c.moveTo(x0, fy(x0));
    for (let x = x0 + 2; x < x1; x += 2) c.lineTo(x, fy(x));
    c.lineTo(x1, fy(x1)); c.stroke(); c.restore();
  }

  /* 繩子：位移＝各成分相加；只有一個成分在動的地方用那個波的顏色，兩個都在動（重疊）用黃色 */
  function rope(c, x0, x1, y0, comps) {
    const pts = [];
    for (let x = x0; x <= x1 + 0.01; x += 2) {
      let sum = 0, n = 0, who = -1;
      comps.forEach((k, i) => { const v = k.f(x); sum += v; if (Math.abs(v) > 0.6) { n++; who = i; } });
      pts.push({ x, y: y0 - sum, col: n >= 2 ? C.sum : n === 1 ? comps[who].col : ROPE });
    }
    c.save(); c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round';
    let i = 0;
    while (i < pts.length - 1) {
      const col = pts[i + 1].col; let j = i + 1;
      c.beginPath(); c.moveTo(pts[i].x, pts[i].y);
      while (j < pts.length && pts[j].col === col) { c.lineTo(pts[j].x, pts[j].y); j++; }
      c.strokeStyle = col; c.stroke(); i = j - 1;
    }
    c.restore();
  }

  /* 波源握柄（簡單圖示） */
  function handle(c, x, y) {
    W5.rr(c, x - 13, y - 34, 26, 68, 9);
    const g = c.createLinearGradient(x - 13, 0, x + 13, 0);
    g.addColorStop(0, '#46565e'); g.addColorStop(0.5, '#8d9ea6'); g.addColorStop(1, '#36434a');
    c.fillStyle = g; c.fill(); c.lineWidth = 2; c.strokeStyle = '#c9d4d8'; c.stroke();
    c.save(); c.strokeStyle = 'rgba(18,28,32,0.75)'; c.lineWidth = 2;
    for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(x - 7, y + k * 11); c.lineTo(x + 7, y + k * 11); c.stroke(); }
    c.restore();
  }

  /* 高度標線：從 yA 量到 yB，字放在 side 那一側 */
  function vbar(c, x, yA, yB, col, a, text, side) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
      c.moveTo(x, yA); c.lineTo(x, yB); c.moveTo(x - 9, yA); c.lineTo(x + 9, yA); c.moveTo(x - 9, yB); c.lineTo(x + 9, yB); c.stroke();
    });
    T(c, a, text, x + (side < 0 ? -16 : 16), (yA + yB) / 2, col, 28, side < 0 ? 'right' : 'left');
  }
  function hdash(c, x0, x1, y, col, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => { c.strokeStyle = col; c.lineWidth = 2; c.setLineDash([6, 6]); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); });
  }
  function vdash(c, x, y0, y1, col, a, lw) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => { c.strokeStyle = col; c.lineWidth = lw || 2; c.setLineDash([7, 7]); c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); });
  }
  /* 脈波上方的名牌＋速度箭頭（箭頭長度固定＝速率不變） */
  function tag(c, x, y, str, col, dir, a) {
    if (a <= 0.02) return;
    T(c, a, str, x, y, col, 24);
    M3.withA(c, a, () => W5.arrow(c, x - dir * 32, y + 32, x + dir * 36, y + 32, col, 4, 14));
  }
  /* 兩個脈波重疊時，原本的兩個脈波用淡虛線留著 */
  function ghosts(c, y0, f1, f2, x1, x2, a) {
    curve(c, x1 - PW, x1 + PW, x => y0 - f1(x), C.w1, 3, { dash: [10, 10], a: 0.8 * a });
    curve(c, x2 - PW, x2 + PW, x => y0 - f2(x), C.w2, 3, { dash: [10, 10], off: 10, a: 0.8 * a });
  }
  /* 依時間輪流出現的標題（區間不重疊，免得字壓字） */
  function titles(c, u, list, y) {
    list.forEach(it => P(c, win(u, it[0], it[1]), it[2], 480, y || 36, it[3] || COL.white, 24));
  }

  /* ═══════════ 第 1 步：面對面來 ═══════════ */
  const S1_MOVE = 7.6, S1_V = 580 / S1_MOVE;
  function step1(c, s) {
    const u = s.u, y0 = 330, tm = Math.min(u, S1_MOVE);
    const x1 = 190 + S1_V * tm, x2 = 770 - S1_V * tm;
    const f1 = x => PA * pulse(x - x1), f2 = x => PA * pulse(x - x2);
    const sep = Math.abs(x1 - x2);
    if (sep < 2 * PW) ghosts(c, y0, f1, f2, x1, x2, 1);
    rope(c, 46, 914, y0, [{ f: f1, col: C.w1 }, { f: f2, col: C.w2 }]);
    handle(c, 46, y0); handle(c, 914, y0);
    const aTag = clamp01((sep - 230) / 60);
    tag(c, x1, y0 - PA - 74, L('波一', 'Wave 1'), C.w1, 1, aTag);
    tag(c, x2, y0 - PA - 74, L('波二', 'Wave 2'), C.w2, -1, aTag);
    /* 重疊時說明 */
    const tIn = (580 - 2 * PW) / (2 * S1_V), tOut = (580 + 2 * PW) / (2 * S1_V);
    titles(c, u, [
      [-1, tIn - 0.2, L('一條繩子，兩個脈波面對面跑過來', 'Two pulses run toward each other on a rope')],
      [tIn, tOut + 0.6, L('重疊處：繩子的位移 ＝ 波一 ＋ 波二', 'Where they overlap: displacement = wave 1 + wave 2'), C.sum],
      [S1_MOVE + 0.1, 99, L('穿過以後：形狀、速率完全不變', 'After passing: same shape, same speed')]
    ]);
    P(c, win(u, tIn, tOut + 0.6), L('虛線：原來的兩個脈波　黃線：相加的結果', 'Dashed: the two pulses   Yellow: their sum'), 480, 450, COL.white, 22);
    M3.caption(c, fin(s, 1, S1_MOVE + 0.4, 0.5), L('相遇時相加，分開後各走各的', 'They add while overlapping, then go on unchanged'), COL.yellow, 480, 480, 26);
  }

  /* ═══════════ 第 2 步：同相加倍（慢動作） ═══════════ */
  function step2(c, s) {
    const u = s.u, y0 = 390, D = 170 * (1 - ease(seg(u, 0.6, 4.0)));
    const x1 = 480 - D, x2 = 480 + D;
    const f1 = x => PA * pulse(x - x1), f2 = x => PA * pulse(x - x2);
    if (2 * D < 2 * PW) ghosts(c, y0, f1, f2, x1, x2, 1);
    rope(c, 46, 914, y0, [{ f: f1, col: C.w1 }, { f: f2, col: C.w2 }]);
    handle(c, 46, y0); handle(c, 914, y0);
    /* 先量每個脈波的高度 A */
    const aA = fin(s, 2, 0.2, 0.4) * (1 - fin(s, 2, 1.9, 0.4));
    hdash(c, x1 - PW - 20, x1, y0 - PA, C.w1, aA); vbar(c, x1 - PW - 20, y0, y0 - PA, C.w1, aA, 'A', -1);
    hdash(c, x2, x2 + PW + 20, y0 - PA, C.w2, aA); vbar(c, x2 + PW + 20, y0, y0 - PA, C.w2, aA, 'A', 1);
    /* 完全重疊：量出 2A */
    const aM = fin(s, 2, 4.2, 0.5);
    hdash(c, 380, 480, y0 - PA, COL.white, aM); vbar(c, 380, y0, y0 - PA, COL.white, aM, 'A', -1);
    hdash(c, 480, 590, y0 - 2 * PA, C.sum, aM); vbar(c, 590, y0, y0 - 2 * PA, C.sum, aM, '2A', 1);
    titles(c, u, [
      [-1, 4.0, L('慢動作：兩個一樣高的向上脈波', 'Slow motion: two equal upward pulses')],
      [4.2, 99, L('完全重疊的瞬間', 'The instant they fully overlap')]
    ]);
    P(c, fin(s, 2, 4.9, 0.5), 'A + A = 2A', 760, 140, C.sum, 30, 'center', true);
    M3.caption(c, fin(s, 2, 5.6, 0.5), L('建設性干涉：疊起來振幅變大', 'Constructive interference: amplitude grows'), C.sum, 480, 480, 26);
  }

  /* ═══════════ 第 3 步：一上一下（破壞性干涉） ═══════════ */
  function step3(c, s) {
    const u = s.u, y0 = 290;
    const D = u < 4.6 ? 280 * (1 - ease(seg(u, 0.4, 3.6))) : -280 * ease(seg(u, 5.8, 8.4));
    const x1 = 480 - D, x2 = 480 + D;
    const f1 = x => PA * pulse(x - x1), f2 = x => -PA * pulse(x - x2);      /* 同一個形狀，一正一負 */
    if (Math.abs(2 * D) < 2 * PW) ghosts(c, y0, f1, f2, x1, x2, 1);
    rope(c, 46, 914, y0, [{ f: f1, col: C.w1 }, { f: f2, col: C.w2 }]);
    handle(c, 46, y0); handle(c, 914, y0);
    /* 開頭量 +A、−A */
    const aA = fin(s, 3, 0.1, 0.4) * (1 - fin(s, 3, 1.8, 0.4));
    hdash(c, x1 - PW - 20, x1, y0 - PA, C.w1, aA); vbar(c, x1 - PW - 20, y0, y0 - PA, C.w1, aA, '+A', -1);
    hdash(c, x2, x2 + PW + 20, y0 + PA, C.w2, aA); vbar(c, x2 + PW + 20, y0, y0 + PA, C.w2, aA, '−A', 1);
    /* 平的瞬間：繩子各點仍有速度 v_y ＝ −2v·pulse′（左半往下、右半往上） */
    const aV = win(u, 3.7, 5.7, 0.3);
    if (aV > 0.02) M3.withA(c, aV, () => {
      W5.arrow(c, 446, y0 + 12, 446, y0 + 58, COL.white, 4, 14);
      W5.arrow(c, 514, y0 - 12, 514, y0 - 58, COL.white, 4, 14);
    });
    titles(c, u, [
      [-1, 3.6, L('一個向上、一個向下，形狀一樣', 'One up, one down, same shape')],
      [3.7, 5.7, L('完全重疊的瞬間：繩子變平了！', 'Full overlap: the rope goes flat!')],
      [6.0, 99, L('穿過以後：兩個脈波又原樣出現', 'After passing: both pulses reappear unchanged')]
    ]);
    P(c, fin(s, 3, 3.9, 0.5), 'A + (−A) = 0', 480, 120, C.sum, 30, 'center', true);
    T(c, aV, L('平的瞬間繩子還在動（箭頭），能量沒有消失', 'Flat, yet still moving (arrows): energy is not lost'), 480, 410, COL.dim, 22);
    M3.caption(c, fin(s, 3, 4.4, 0.5), L('破壞性干涉：一上一下互相抵消', 'Destructive interference: up + down cancel'), C.sum, 480, 480, 26);
  }

  /* ═══════════ 第 4 步：錯開幾個波長 ═══════════ */
  const R1 = 120, R2 = 236, R3 = 410, WA = 55, WX0 = 178, WX1 = 934, V4 = 30;
  /* 錯開量 δ（px）：0 → ½λ → 1λ，中間平滑滑動 */
  const shift4 = u => LAM * 0.5 * (ease(seg(u, 2.4, 3.4)) + ease(seg(u, 5.6, 6.6)));
  function step4(c, s) {
    const u = s.u, dl = shift4(u), ph = V4 * u;
    const y1 = x => WA * Math.sin(K * (x - ph));
    const y2 = x => WA * Math.sin(K * (x - ph - dl));
    /* 基準線 */
    [R1, R2, R3].forEach(r => M3.withA(c, 0.35, () => { c.strokeStyle = COL.dim; c.lineWidth = 2; c.beginPath(); c.moveTo(WX0, r); c.lineTo(WX1, r); c.stroke(); }));
    curve(c, WX0, WX1, x => R1 - y1(x), C.w1, 5);
    curve(c, WX0, WX1, x => R2 - y2(x), C.w2, 5);
    curve(c, WX0, WX1, x => R3 - (y1(x) + y2(x)), C.sum, 5);
    /* 左欄：名稱、前進方向、結果 */
    T(c, 1, L('波一', 'Wave 1'), 92, R1 - 14, C.w1, 26);
    W5.arrow(c, 62, R1 + 22, 122, R1 + 22, C.w1, 4, 14);
    T(c, 1, L('波二', 'Wave 2'), 92, R2 - 14, C.w2, 26);
    W5.arrow(c, 62, R2 + 22, 122, R2 + 22, C.w2, 4, 14);
    T(c, 1, L('疊加', 'Sum'), 92, R3 - 30, C.sum, 26);
    const big = 1 - win(u, 3.0, 6.1, 0.4);
    T(c, big, L('變大', 'Bigger'), 92, R3 + 18, C.sum, 30);
    T(c, 1 - big, L('抵消', 'Cancel'), 92, R3 + 18, C.dark, 30);
    /* 一個波長 λ：跟著波一的波峰走（多個標記交棒淡入淡出，永遠只看到一組完整的） */
    const base = ph + LAM / 4;                       /* 波一波峰位置 ＝ base ＋ nλ */
    for (let n = -3; n <= 3; n++) {
      const xc = base + n * LAM;
      const a = clamp01(1 - Math.max(0, Math.abs(xc - 400) - 60) / 60);
      if (a <= 0.02) continue;
      M3.withA(c, a, () => {
        W5.arrow(c, xc + LAM / 2, R1 - WA, xc + 4, R1 - WA, COL.white, 3, 12);
        W5.arrow(c, xc + LAM / 2, R1 - WA, xc + LAM - 4, R1 - WA, COL.white, 3, 12);
        vdash(c, xc, R1 - WA, R2 - WA + 2, COL.white, 0.7, 2);
        c.fillStyle = C.w1; c.beginPath(); c.arc(xc, R1 - WA, 7, 0, TAU); c.fill();
        c.fillStyle = C.w2; c.beginPath(); c.arc(xc + dl, R2 - WA, 7, 0, TAU); c.fill();
        if (dl > 14) W5.arrow(c, xc + 2, R2 - WA - 22, xc + dl - 2, R2 - WA - 22, C.w2, 4, 14);
      });
      T(c, a, 'λ', xc + LAM / 2, R1 - WA + 26, COL.white, 26, 'center', true);
    }
    titles(c, u, [
      [-1, 2.3, L('波二錯開 0：波峰對波峰 → 變大', 'Shift 0: crest meets crest → bigger'), C.sum],
      [2.5, 3.3, L('波二往右錯開……', 'Sliding wave 2…')],
      [3.4, 5.5, L('波二錯開 ½λ：波峰對波谷 → 抵消', 'Shift ½λ: crest meets trough → cancel'), C.dark],
      [5.7, 6.5, L('再錯開……', 'Sliding more…')],
      [6.6, 8.8, L('波二錯開 1λ：又是波峰對波峰 → 變大', 'Shift 1λ: crest meets crest again → bigger'), C.sum],
      [9.0, 99, L('錯開整數個 λ → 變大；錯開半個 λ → 抵消', 'Whole λ shift → bigger; half λ → cancel'), C.sum]
    ]);
  }

  /* ═══════════ 第 5 步：補充：駐波 ═══════════ */
  const RT = 150, RS = 385, SA = 50, X0 = 150, SX0 = 110, SX1 = 910, OM = TAU / 2.4;
  function step5(c, s) {
    const u = s.u, wt = OM * u;
    const ya = x => SA * Math.sin(K * (x - X0) - wt);       /* 波一 向右 */
    const yb = x => SA * Math.sin(K * (x - X0) + wt);       /* 波二 向左 */
    const ys = x => ya(x) + yb(x);                          /* ＝ 2A sin(k(x−X0)) cos(ωt) */
    /* 波節：sin(k(x−X0))＝0 → x ＝ X0 ＋ n·λ/2 */
    const nodes = []; for (let x = X0; x <= SX1; x += LAM / 2) nodes.push(x);
    const aN = fin(s, 5, 3.6, 0.5), aB = fin(s, 5, 5.2, 0.5), aH = fin(s, 5, 6.8, 0.5);
    nodes.forEach(x => vdash(c, x, RT - SA - 8, RS + 2 * SA + 8, COL.white, 0.5 * aN, 2));
    [RT, RS].forEach(r => M3.withA(c, 0.35, () => { c.strokeStyle = COL.dim; c.lineWidth = 2; c.beginPath(); c.moveTo(SX0, r); c.lineTo(SX1, r); c.stroke(); }));
    /* 包絡線 ±2A|sin kx|（振動範圍） */
    curve(c, SX0, SX1, x => RS - 2 * SA * Math.abs(Math.sin(K * (x - X0))), C.sum, 2, { dash: [6, 7], a: 0.55 * aB });
    curve(c, SX0, SX1, x => RS + 2 * SA * Math.abs(Math.sin(K * (x - X0))), C.sum, 2, { dash: [6, 7], a: 0.55 * aB });
    curve(c, SX0, SX1, x => RT - ya(x), C.w1, 4, { a: 0.95 });
    curve(c, SX0, SX1, x => RT - yb(x), C.w2, 4, { a: 0.95 });
    curve(c, SX0, SX1, x => RS - ys(x), C.sum, 5);
    /* 波節點 */
    if (aN > 0.02) M3.withA(c, aN, () => nodes.forEach(x => {
      c.fillStyle = COL.white; c.beginPath(); c.arc(x, RS - ys(x), 8, 0, TAU); c.fill();
      c.lineWidth = 3; c.strokeStyle = '#0b1a15'; c.stroke();
    }));
    /* 方向 */
    T(c, 1, L('波一', 'Wave 1'), 160, 76, C.w1, 24, 'center');
    W5.arrow(c, 210, 76, 290, 76, C.w1, 4, 14);
    W5.arrow(c, 750, 76, 670, 76, C.w2, 4, 14);
    T(c, 1, L('波二', 'Wave 2'), 800, 76, C.w2, 24, 'center');
    /* 波腹：振幅最大處 */
    const xb = X0 + LAM / 4 + 2 * LAM;              /* 690 */
    if (aB > 0.02) M3.withA(c, aB, () => {
      W5.arrow(c, xb + 26, RS, xb + 26, RS - 2 * SA, C.sum, 3, 11);
      W5.arrow(c, xb + 26, RS, xb + 26, RS + 2 * SA, C.sum, 3, 11);
    });
    T(c, aN, L('波節（永遠不動）', 'Node (never moves)'), X0 + LAM / 2, 512, COL.white, 24);
    T(c, aB, L('波腹（振幅最大）', 'Antinode (max swing)'), xb, 512, C.sum, 24);
    /* 相鄰波節距離 λ/2 */
    const na = X0 + 1.5 * LAM, nb = X0 + 2 * LAM, yb2 = 240;
    if (aH > 0.02) M3.withA(c, aH, () => {
      W5.arrow(c, na + 34, yb2, na + 3, yb2, COL.white, 3, 12);
      W5.arrow(c, nb - 34, yb2, nb - 3, yb2, COL.white, 3, 12);
    });
    T(c, aH, 'λ/2', (na + nb) / 2, yb2, COL.white, 24, 'center', true);
    titles(c, u, [
      [-1, 2.2, L('兩個一樣的波，反方向前進', 'Two identical waves travel in opposite directions')],
      [2.4, 99, L('疊加後只上下振動，不往左右走：駐波', 'The sum only swings up and down: a standing wave'), C.sum]
    ]);
    T(c, 1, L('相加', 'Sum'), 64, RS, C.sum, 24, 'center');
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('osup', {
    canvas: 'cvs-osup',
    steps: [10, 9, 10, 11, 11],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
