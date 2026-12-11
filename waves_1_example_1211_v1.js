/* ==================================================================
   waves_1_example_1211_v1.js ｜ waves_1 分頁 5「一張波形圖，怎麼看出下一刻往哪動？」（例題：介質怎麼動）
   5 步：1 看題目　2 波往哪走　3 畫下一刻　4 畫垂直箭頭　5 公布答案
   依賴：W5（work_5_kit）→ M3（mechanics_3_common）→ WV（waves_common）
   ------------------------------------------------------------------
   題目：橫波向右傳（和題庫 #tab5 一致），繩上 甲～戊（英文版 A～E）五個介質點，問下一刻往上還是往下。
   波形一律用同一條公式：位移 ＝ AMP × WV.wave(x, τ, {A:1, lambda:LAM, T:1, x0:XC, dir:+1, phase0:π/2})
     → τ＝0 時 XC 是波峰；τ 增加，整個波形往右移 τ·LAM。
   「下一刻」＝ τ＝DT（DT·LAM＝SHIFT＝50 px，小於 λ/4＝75 px）。
   每個點的答案 ＝ sign(位移(DT) − 位移(0))，程式算，不手填；箭頭從原位置垂直畫到 τ＝DT 的波形上（尖端剛好在虛線上）。
   第 5 步把實線繩真的從 τ＝0 播到 τ＝DT（介質點只上下動）來驗證，最後停在「下一刻」。
   和動手做（lab_dir：P Q R S、λ 340、答案列在底部）刻意不同：甲～戊／A～E、λ 300、珠串繩、答案直接寫在點旁。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.WV || !window.M3) return;
  const COL = W5.COL, clamp01 = W5.clamp01, lerp = W5.lerp, ease = W5.ease, TAU = Math.PI * 2;
  const L = WV.L, T = M3.T, P = M3.P, fin = M3.fin, seg = (u, a, b) => clamp01((u - a) / (b - a));

  /* ── 版面常數 ── */
  const STEPS = [8, 8.5, 9, 10.5, 10];
  const X0 = 40, X1 = 920;                 /* 繩的左右端（畫面外還有繩，只是不畫） */
  const Y0 = 290, AMP = 120, LAM = 300;    /* 平衡位置、振幅、波長 */
  const XC = 260;                          /* τ＝0 的一個波峰（另有 560、860；波谷 110、410、710） */
  const SHIFT = 50, DT = SHIFT / LAM;      /* 下一刻：波形右移 50 px（< λ/4） */
  const WOPT = { A: 1, lambda: LAM, T: 1, x0: XC, dir: 1, phase0: Math.PI / 2 };
  const disp = (x, tau) => AMP * WV.wave(x, tau, WOPT);
  const yAt = (x, tau) => Y0 - disp(x, tau);
  const GO_Y = 100;
  const C_DASH = WV.C.go, C_VIB = WV.C.vib;

  /* ── 五個介質點：答案用公式算 ── */
  const NAMES = ['A', 'B', 'C', 'D', 'E'], NAMES_ZH = ['甲', '乙', '丙', '丁', '戊'];   /* 中文用天干（旁白稿不放英文字母） */
  const PX = [185, 335, 560, 710, 810];    /* 上升段零點、下降段零點、波峰、波谷、波峰前的上升段 */
  const PTS = PX.map((x, i) => {
    const y = yAt(x, 0), y1 = yAt(x, DT);
    const dir = disp(x, DT) - disp(x, 0) > 0 ? 1 : -1;                /* +1 往上、−1 往下 */
    const slope = (yAt(x + 1, 0) - yAt(x - 1, 0)) / 2;              /* 畫布座標的斜率 */
    const flat = Math.abs(slope) < 0.3;                             /* 波峰／波谷 */
    const extreme = flat ? (disp(x, 0) > 0 ? 'crest' : 'trough') : null;
    /* 名字放在箭頭的反側；斜坡上的點再往「離繩比較遠」的一側偏 */
    const ly = y + dir * 38;
    const sx = flat ? 0 : (dir > 0 ? (slope > 0 ? -1 : 1) : (slope > 0 ? 1 : -1));
    return { name: NAMES[i], zh: NAMES_ZH[i], x, y, y1, dir, slope, extreme, lx: x + sx * 22, ly, align: sx < 0 ? 'right' : sx > 0 ? 'left' : 'center' };
  });
  WV._exampleAnswers = PTS.map(p => p.zh + p.name + (p.dir > 0 ? '↑' : '↓'));   /* 檢查用 */

  const nm = p => L(p.zh, p.name);

  /* ── 畫法 ── */
  function eqLine(c, a) {
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 2; c.setLineDash([8, 8]);
      c.beginPath(); c.moveTo(X0, Y0); c.lineTo(X1, Y0); c.stroke(); c.restore();
    });
  }
  /* 珠串繩（實線，τ 時刻）；beads 是一般介質點，紅點另外畫 */
  function rope(c, tau, a) {
    M3.withA(c, a, () => {
      const path = () => { c.beginPath(); for (let x = X0; x <= X1 + 0.1; x += 3) { const y = yAt(x, tau); if (x === X0) c.moveTo(x, y); else c.lineTo(x, y); } };
      c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
      path(); c.strokeStyle = 'rgba(11,26,21,0.85)'; c.lineWidth = 11; c.stroke();
      path(); c.strokeStyle = '#efe6cf'; c.lineWidth = 6; c.stroke();
      c.restore();
      for (let x = X0 + 10; x <= X1 - 5; x += 30) {
        if (PX.some(px => Math.abs(px - x) < 16)) continue;
        W5.ball(c, x, yAt(x, tau), 6, '#e9e4d6');
      }
    });
  }
  /* 下一刻的波形（虛線）：shift 是目前已經移了多少 px（0..SHIFT） */
  function dashed(c, shift, a) {
    M3.withA(c, a, () => {
      const tau = shift / LAM;
      c.save(); c.strokeStyle = C_DASH; c.lineWidth = 4.5; c.setLineDash([14, 10]); c.lineJoin = 'round';
      c.beginPath();
      for (let x = X0; x <= X1 + 0.1; x += 3) { const y = yAt(x, tau); if (x === X0) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke(); c.restore();
    });
  }
  /* 紅點＋名字（tau：紅點跟著繩在哪個時刻） */
  function points(c, s, tau, o) {
    o = o || {};
    PTS.forEach((p, i) => {
      const a = o.pop ? fin(s, 1, o.pop + i * 0.35, 0.4) : 1;
      if (a <= 0.02) return;
      if (tau > 0.001) {   /* 原位置留淡圈 */
        M3.withA(c, a * 0.8, () => { c.save(); c.strokeStyle = 'rgba(255,90,77,0.7)'; c.lineWidth = 2.5; c.setLineDash([4, 4]); c.beginPath(); c.arc(p.x, p.y, 11, 0, TAU); c.stroke(); c.restore(); });
      }
      const sc = o.pop ? 0.6 + 0.4 * ease(a) : 1;
      WV.dot(c, p.x, yAt(p.x, tau), { r: 11 * sc, a });
      const aAns = o.ans || 0;
      if (aAns < 0.98) T(c, a * (1 - aAns), nm(p), p.lx, p.ly, COL.white, 30, p.align);
      if (aAns > 0.02) P(c, aAns, nm(p) + (p.dir > 0 ? ' ↑ ' + L('往上', 'up') : ' ↓ ' + L('往下', 'down')), p.lx + (p.align === 'right' ? 12 : p.align === 'left' ? -12 : 0), p.ly + p.dir * 4, C_VIB, 26, p.align);
    });
  }
  /* 問號（第 1、2 步）：在名字的另一側（箭頭會出現的地方） */
  function marks(c, a) {
    PTS.forEach((p, i) => T(c, a * (0.75 + 0.25 * Math.sin(i * 1.3)), '?', p.x + (p.align === 'right' ? 24 : p.align === 'left' ? -24 : 26), p.y - p.dir * 34, COL.dim, 28));
  }
  /* 黃色前進方向：左上角 pill＋箭頭 */
  function goSign(c, a, grow, pulse) {
    if (a <= 0.02) return;
    const r = P(c, a, L('波往右傳', 'Wave moves right'), X0, GO_Y, WV.C.go, 26, 'left');
    const xa = X0 + (r ? r.w : 150) + 16, xb = xa + 200 * (grow == null ? 1 : grow);
    if (pulse) W5.glow(c, (xa + xb) / 2, GO_Y, 170, WV.C.go, 0.18 * pulse * a);
    if (xb - xa > 24) WV.goArrow(c, xa, GO_Y, xb, { a, lw: 8, head: 24 });
  }
  /* 垂直箭頭：從原位置長到虛線上（g＝0..1） */
  function vArrow(c, p, g, a) {
    if (g <= 0.01 || a <= 0.02) return;
    const yb = lerp(p.y, p.y1, g);
    M3.withA(c, a, () => {
      W5.glow(c, p.x, (p.y + yb) / 2, 46, C_VIB, 0.25);
      if (Math.abs(yb - p.y) > 8) W5.arrow(c, p.x, p.y, p.x, yb, C_VIB, 7, 20);
    });
  }
  function title(c, a, zh, en) { P(c, a, L(zh, en), 480, 40, COL.white, 26); }

  /* ═══════════ 第 1 步：看題目 ═══════════ */
  function step1(c, s) {
    title(c, fin(s, 1, 0.2, 0.5), '例題：波往右傳，甲～戊下一刻往上還是往下？', 'The wave moves right. Next moment: A–E up or down?');
    eqLine(c, fin(s, 1, 0.6, 0.6));
    rope(c, 0, fin(s, 1, 0.6, 0.8));
    points(c, s, 0, { pop: 1.6 });
    goSign(c, fin(s, 1, 3.8, 0.5), ease(seg(s.u, 3.9, 4.7)));
    marks(c, fin(s, 1, 5.0, 0.5));
    M3.caption(c, fin(s, 1, 5.8, 0.6), L('這是某一瞬間「拍下來」的波形，圖不會動', 'A snapshot of the wave: the picture is frozen'), COL.yellow, 480, 505, 26);
  }

  /* ═══════════ 第 2 步：波往哪走 ═══════════ */
  function step2(c, s) {
    const u = s.u;
    title(c, 0.3 + 0.7 * s.k, '第一步：先確認波往哪邊傳', 'First: which way does the wave travel?');
    eqLine(c, 1); rope(c, 0, 1);
    /* 沿著繩往右流動的黃色小箭頭（只是指方向，繩不動） */
    const aF = fin(s, 2, 1.6, 0.5) * (1 - fin(s, 2, 6.6, 0.6));
    for (let k = 0; k < 6; k++) {
      const x = X0 + 30 + ((k * 150 + (u - 1.6) * 110) % 870 + 870) % 870;
      const fade = clamp01((x - X0 - 10) / 60) * clamp01((X1 - 20 - x) / 60);
      const y = Y0 + 186;
      M3.withA(c, aF * fade, () => W5.arrow(c, x - 34, y, x + 12, y, WV.C.go, 6, 18));
    }
    points(c, s, 0);
    marks(c, 1 - fin(s, 2, 1.0, 0.5));
    goSign(c, 1, 1, 0.5 + 0.5 * Math.sin(u * 4));
    P(c, fin(s, 2, 3.0, 0.5), L('← 題目給的唯一線索', '← The only clue you get'), 944, GO_Y, WV.C.go, 24, 'right');
    M3.caption(c, fin(s, 2, 5.2, 0.6), L('波往右傳 → 等一下整個波形都往右移', 'Moves right → the whole shape will shift right'), COL.yellow, 480, 505, 26);
  }

  /* ═══════════ 第 3 步：畫下一刻 ═══════════ */
  function step3(c, s) {
    const u = s.u, g = ease(seg(u, 1.2, 4.2)), sh = SHIFT * g;
    title(c, 0.3 + 0.7 * s.k, '把整個波形往右移一小段，畫成虛線', 'Shift the whole wave a little right: dashed line');
    eqLine(c, 1);
    goSign(c, 1, 1);
    rope(c, 0, 1);
    dashed(c, sh, fin(s, 3, 0.8, 0.5));
    /* 平移量：在一個波峰、兩個波谷旁標出同樣的一小段 */
    const aM = fin(s, 3, 1.2, 0.4);
    [[XC, Y0 - AMP - 24], [XC - 150, Y0 + AMP + 24], [XC + 150, Y0 + AMP + 24]].forEach(([x, y]) => {
      M3.withA(c, aM, () => {
        c.save(); c.strokeStyle = WV.C.go; c.lineWidth = 2.5; c.globalAlpha *= 0.7;
        c.beginPath(); c.moveTo(x, y - 10); c.lineTo(x, y + 10); c.stroke(); c.restore();
        if (sh > 14) W5.arrow(c, x, y, x + sh, y, WV.C.go, 5, 14);
      });
    });
    points(c, s, 0);
    T(c, fin(s, 3, 4.4, 0.5), L('虛線＝下一刻的波形', 'Dashed = the wave a moment later'), 944, GO_Y, C_DASH, 24, 'right');
    M3.caption(c, fin(s, 3, 5.4, 0.6), L('只移一小段（不到 ¼ 波長），形狀不變', 'Only a small shift (under ¼ λ); same shape'), COL.yellow, 480, 505, 26);
  }

  /* ═══════════ 第 4 步：畫垂直箭頭 ═══════════ */
  const T4 = i => 1.0 + i * 1.25;
  function step4(c, s) {
    const u = s.u;
    title(c, 0.3 + 0.7 * s.k, '從每個點畫「垂直」箭頭，到虛線為止', 'From each point, a vertical arrow to the dashed line');
    eqLine(c, 1);
    goSign(c, 1, 1);
    rope(c, 0, 1);
    dashed(c, SHIFT, 1);
    T(c, 1 - fin(s, 4, 0.4, 0.5), L('虛線＝下一刻的波形', 'Dashed = the wave a moment later'), 944, GO_Y, C_DASH, 24, 'right');
    PTS.forEach((p, i) => {
      const t0 = T4(i), g = ease(seg(u, t0, t0 + 0.7)) * (s.n > 4 ? 1 : 1);
      /* 目前這一點的鉛直參考線 */
      const aG = fin(s, 4, t0 - 0.3, 0.3) * (1 - fin(s, 4, t0 + 1.0, 0.4));
      WV.vline(c, p.x, Math.min(p.y, p.y1) - 50, Math.max(p.y, p.y1) + 50, { a: aG, col: 'rgba(77,210,255,0.8)' });
      vArrow(c, p, g, 1);
    });
    points(c, s, 0);
    /* 波峰、波谷的點：下一刻往平衡位置走 */
    PTS.forEach((p, i) => {
      if (!p.extreme) return;
      const a = fin(s, 4, T4(i) + 0.8, 0.5);
      if (p.extreme === 'crest') T(c, a, L('波峰 → 往平衡位置走', 'Crest → to equilibrium'), p.x + 30, p.y - 42, C_VIB, 24, 'left');
      else T(c, a, L('波谷 → 往平衡位置走', 'Trough → to equilibrium'), p.x - 40, p.ly, C_VIB, 24, 'right');
    });
    M3.caption(c, fin(s, 4, 7.6, 0.6), L('介質只能上下動，所以箭頭一定垂直', 'The medium only moves up and down: arrows are vertical'), COL.yellow, 480, 505, 26);
  }

  /* ═══════════ 第 5 步：公布答案 ═══════════ */
  function step5(c, s) {
    const u = s.u;
    const run = ease(seg(u, 4.0, 6.4)), tau = DT * run;
    title(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 5, 3.4, 0.4)), '箭頭朝哪，介質下一刻就往哪動', 'The arrow shows where the medium goes next');
    title(c, fin(s, 5, 3.6, 0.4), '播放下一刻：繩真的跑到虛線上', 'Play it: the rope lands on the dashed line');
    eqLine(c, 1);
    goSign(c, 1, 1);
    dashed(c, SHIFT, 1);
    rope(c, tau, 1);
    PTS.forEach(p => vArrow(c, p, 1, 1 - 0.45 * run));
    points(c, s, tau, { ans: fin(s, 5, 0.8, 0.6) });
    const ups = PTS.filter(p => p.dir > 0).map(nm).join(L('、', ', '));
    const downs = PTS.filter(p => p.dir < 0).map(nm).join(L('、', ', '));
    M3.caption(c, fin(s, 5, 6.8, 0.6), L('往上：' + ups + '　　往下：' + downs, 'Up: ' + ups + '     Down: ' + downs), COL.yellow, 480, 505, 28);
  }

  W5.register('wexample', {
    canvas: 'cvs-wexample',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else if (s.n === 4) step4(c, s);
      else step5(c, s);
    }
  });
})();
