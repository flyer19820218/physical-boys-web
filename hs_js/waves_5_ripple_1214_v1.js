/* ==================================================================
   waves_5_ripple_1214_v1.js ｜ waves_5 分頁 4「水波槽雙點波源干涉：腹線、節線與條數計算」
   5 步：1 同相圓形波前　2 雙曲線腹線 mλ　3 雙曲線節線 (m-½)λ　4 節線與腹線計數　5 ★ 反相波源對調
   依賴：W5 → M3 → WH（waves_5_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.WH) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = WH.L, T = WH.fitT, P = WH.fitP, E = WH.eq, fin = M3.fin, PAN = WH.PAN;

  const TB = { x: 32, y: 80, w: 576, h: 424, cx: 320, cy: 292 };

  function drawCircles(c, sx, sy, lam, frac, maxR, col) {
    c.save();
    for (let k = 0; k < 10; k++) {
      const rCrest = (k + frac) * lam;
      if (rCrest > 4 && rCrest < maxR) {
        c.strokeStyle = col; c.lineWidth = 1.9; c.setLineDash([]);
        c.beginPath(); c.arc(sx, sy, rCrest, 0, TAU); c.stroke();
      }
      const rTrough = (k + ((frac + 0.5) % 1)) * lam;
      if (rTrough > 4 && rTrough < maxR) {
        c.strokeStyle = 'rgba(77,210,255,0.34)'; c.lineWidth = 1.4; c.setLineDash([5, 5]);
        c.beginPath(); c.arc(sx, sy, rTrough, 0, TAU); c.stroke();
      }
    }
    c.restore();
  }

  function tankFrame(c, box) {
    c.save();
    c.fillStyle = '#0a1e24'; W5.rr(c, box.x, box.y, box.w, box.h, 12); c.fill();
    c.strokeStyle = 'rgba(142,228,255,0.42)'; c.lineWidth = 2.2; c.stroke();
    c.restore();
  }

  /* ═══════════ 第 1 步：兩同相點波源圓形波峰與波谷交織 ═══════════ */
  function step1(c, s) {
    WH.panels(c, true);
    tankFrame(c, TB);
    const lam = 64, d = 2.8 * lam, frac = (s.u * 0.7) % 1;
    const x1 = TB.cx - d / 2, x2 = TB.cx + d / 2, cy = TB.cy;

    c.save(); W5.rr(c, TB.x, TB.y, TB.w, TB.h, 12); c.clip();
    drawCircles(c, x1, cy, lam, frac, 420, 'rgba(77,210,255,0.68)');
    drawCircles(c, x2, cy, lam, frac, 420, 'rgba(77,210,255,0.68)');

    const rHit = (2 + frac) * lam;
    if (rHit > d / 2 + 12 && rHit < 230) {
      const hMid = Math.sqrt(rHit * rHit - (d / 2) * (d / 2));
      W5.ball(c, TB.cx, cy - hMid, 6.5, COL.yellow);
      T(c, 1, L('峰＋峰（+2A）', 'Crest+Crest (+2A)'), TB.cx + 14, cy - hMid - 12, COL.yellow, 18.5, 'left', false, 180);
    }
    c.restore();

    W5.ball(c, x1, cy, 7.2, COL.orange); T(c, 1, 'S₁', x1, cy + 26, COL.orange, 20, 'center', true, 44);
    W5.ball(c, x2, cy, 7.2, COL.orange); T(c, 1, 'S₂', x2, cy + 26, COL.orange, 20, 'center', true, 44);
    T(c, 1, L('實線＝波峰　虛線＝波谷（S₁, S₂ 同相點水）', 'Solid = crest, Dashed = trough (in-phase S₁, S₂)'), TB.cx, TB.y + TB.h - 20, COL.white, 18.5, 'center', false, 540);

    WH.titles(c, s.u, [
      [-1, 3.8, L('水波槽中兩根同相點水的起波針 S₁、S₂，各自向外擴散一圈圈圓形波峰（實線）與波谷（虛線）！', 'Two in-phase dippers S₁ and S₂ send out concentric circular crests (solid) and troughs (dashed)!')],
      [4.0, 99, L('波峰撞波峰（或谷撞谷）處水花振幅加倍成 2A；波峰撞波谷處則彼此抵消歸零！', 'Crest+crest (or trough+trough) doubles amplitude to 2A; crest+trough cancels flat to zero!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('水波槽雙點波源', 'Two-Point Ripple Tank'), x, 96, COL.yellow, 22);
    T(c, fin(s, 1, 0.5, 0.5), L('同相波源：同時起波峰', 'In-phase: crests together'), x, 156, COL.teal, 20);
    T(c, fin(s, 1, 1.4, 0.5), L('峰＋峰／谷＋谷：', 'Crest+Crest / Trough+Trough:'), x, 220, COL.yellow, 19.5);
    T(c, fin(s, 1, 2.0, 0.5), L('建設性干涉（振幅 2A）', 'Constructive (amp 2A)'), x, 258, COL.white, 19.5);
    T(c, fin(s, 1, 3.0, 0.5), L('峰＋谷：', 'Crest + Trough:'), x, 322, COL.coral, 20);
    P(c, fin(s, 1, 3.6, 0.5), L('破壞性干涉（水面平靜 0）', 'Destructive (calm = 0)'), x, 370, COL.green, 19.5);
  }

  /* ═══════════ 第 2 步：雙曲線腹線 Δr ＝ |PS₁ − PS₂| ＝ mλ ═══════════ */
  function step2(c, s) {
    WH.panels(c, true);
    tankFrame(c, TB);
    const lam = 64, d = 2.8 * lam, frac = (s.u * 0.7) % 1;
    const x1 = TB.cx - d / 2, x2 = TB.cx + d / 2, cy = TB.cy;

    c.save(); W5.rr(c, TB.x, TB.y, TB.w, TB.h, 12); c.clip();
    drawCircles(c, x1, cy, lam, frac, 420, 'rgba(77,210,255,0.34)');
    drawCircles(c, x2, cy, lam, frac, 420, 'rgba(77,210,255,0.34)');

    WH.drawHyperbola(c, TB.cx, cy, d, 0, 212, { col: COL.yellow, lw: 3.6 });
    WH.drawHyperbola(c, TB.cx, cy, d, 1 * lam, 212, { col: COL.yellow, lw: 3.2, a: fin(s, 2, 0.8, 0.6) });
    WH.drawHyperbola(c, TB.cx, cy, d, 2 * lam, 212, { col: COL.yellow, lw: 3.2, a: fin(s, 2, 1.8, 0.6) });
    c.restore();

    W5.ball(c, x1, cy, 7.2, COL.orange); T(c, 1, 'S₁', x1, cy + 26, COL.orange, 20, 'center', true, 44);
    W5.ball(c, x2, cy, 7.2, COL.orange); T(c, 1, 'S₂', x2, cy + 26, COL.orange, 20, 'center', true, 44);

    T(c, 1, L('中央腹線 m=0', 'Central m=0'), TB.cx, TB.y + 22, COL.yellow, 18.5, 'center', false, 150);
    T(c, fin(s, 2, 1.0, 0.5), 'm=1', TB.cx - 88, TB.y + 22, COL.yellow, 18.5, 'center', true, 64);
    T(c, fin(s, 2, 1.0, 0.5), 'm=1', TB.cx + 88, TB.y + 22, COL.yellow, 18.5, 'center', true, 64);
    T(c, fin(s, 2, 2.0, 0.5), 'm=2', TB.cx - 178, TB.y + 44, COL.yellow, 18.5, 'center', true, 64);
    T(c, fin(s, 2, 2.0, 0.5), 'm=2', TB.cx + 178, TB.y + 44, COL.yellow, 18.5, 'center', true, 64);

    WH.titles(c, s.u, [
      [-1, 3.8, L('把波程差 Δr ＝ |PS₁ − PS₂| ＝ 0, 1λ, 2λ… 的建設性干涉點連起來，就是「腹線」！', 'Connecting points with path difference Δr = 0, 1λ, 2λ... forms hyperbolic Antinodal Lines!')],
      [4.0, 99, L('到兩定點距離差為定值的曲線正是「雙曲線」（正中央 Δr ＝ 0 為直線中央腹線）！', 'Constant distance difference to two foci defines hyperbolas (with Δr = 0 a straight centre line)!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('腹線（建設性干涉）', 'Antinodal Lines'), x, 96, COL.yellow, 22);
    P(c, fin(s, 2, 0.4, 0.5), 'Δr = |PS₁ − PS₂| = mλ', x, 156, COL.yellow, 20.5);
    T(c, fin(s, 2, 1.1, 0.5), 'm = 0：中央直線腹線（1 條）', x, 214, COL.white, 19.5);
    T(c, fin(s, 2, 1.9, 0.5), L('m = 1, 2…：左右對稱雙曲線', 'm ≥ 1: symmetric hyperbolas'), x, 258, COL.teal, 19.5);
    T(c, fin(s, 2, 2.9, 0.5), L('重要觀念：腹線上的水點', 'Key fact: antinodal water'), x, 326, COL.coral, 20);
    P(c, fin(s, 2, 3.5, 0.5), L('在 +2A 與 −2A 間劇烈起伏！', 'swings between +2A & −2A!'), x, 378, COL.green, 19.5);
  }

  /* ═══════════ 第 3 步：雙曲線節線（直式分式 (m − 1/2)λ 與 λ/2） ═══════════ */
  function step3(c, s) {
    WH.panels(c, true);
    tankFrame(c, TB);
    const lam = 64, d = 2.8 * lam, frac = (s.u * 0.7) % 1;
    const x1 = TB.cx - d / 2, x2 = TB.cx + d / 2, cy = TB.cy;

    c.save(); W5.rr(c, TB.x, TB.y, TB.w, TB.h, 12); c.clip();
    drawCircles(c, x1, cy, lam, frac, 420, 'rgba(77,210,255,0.22)');
    drawCircles(c, x2, cy, lam, frac, 420, 'rgba(77,210,255,0.22)');

    [0, 1, 2].forEach(m => WH.drawHyperbola(c, TB.cx, cy, d, m * lam, 212, { col: 'rgba(255,224,102,0.25)', lw: 1.8, dash: [5, 5] }));
    [0.5, 1.5, 2.5].forEach((ord, idx) => {
      WH.drawHyperbola(c, TB.cx, cy, d, ord * lam, 212, { col: WH.C.red, lw: 3.4, a: fin(s, 3, 0.4 + idx * 0.7, 0.5) });
    });

    c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x1, cy); c.lineTo(x2, cy); c.stroke();
    [0.5, 1.5, 2.5].forEach(ord => {
      const a = (ord * lam) / 2;
      W5.ball(c, TB.cx - a, cy, 5.2, WH.C.red);
      W5.ball(c, TB.cx + a, cy, 5.2, WH.C.red);
    });
    c.restore();

    W5.ball(c, x1, cy, 7.2, COL.orange); T(c, 1, 'S₁', x1, cy + 28, COL.orange, 20, 'center', true, 44);
    W5.ball(c, x2, cy, 7.2, COL.orange); T(c, 1, 'S₂', x2, cy + 28, COL.orange, 20, 'center', true, 44);
    WH.dimH(c, TB.cx + 0.25 * lam, TB.cx + 0.75 * lam, cy - 42, [{ f: ['λ', '2'] }], COL.green, 17, fin(s, 3, 2.8, 0.5));
    T(c, 1, L('紅線＝節線（水花永遠靜止 y ≡ 0）', 'Red = Nodal lines (water permanently calm y ≡ 0)'), TB.cx, TB.y + TB.h - 20, WH.C.red, 19, 'center', false, 530);

    WH.titles(c, s.u, [
      [-1, 3.8, L('夾在相鄰兩條腹線中間的紅線，波程差為半波長的奇數倍，波峰永遠撞波谷！', 'Between antinodal lines lie red Nodal Lines at odd half-wavelengths (crest meets trough)!')],
      [4.0, 99, L('節線上的水面永遠平靜不動；在 S₁S₂ 連線上，相鄰兩條節線交點的距離恰為半個波長！', 'Nodal lines stay permanently calm; along segment S₁S₂, adjacent nodal crossings sit half-λ apart!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('節線（破壞性干涉）', 'Nodal Calm Lines'), x, 94, COL.yellow, 22);
    E(c, fin(s, 3, 0.4, 0.5), ['Δr = (m − ', { f: ['1', '2'] }, ') λ'], x, 162, WH.C.red, 20.5, { pill: true });
    T(c, fin(s, 3, 1.1, 0.5), 'm = 1, 2, 3…（左右成對）', x, 226, COL.white, 19.5);
    T(c, fin(s, 3, 2.0, 0.5), L('節線上水點振幅 ≡ 0！', 'Nodal amplitude ≡ 0!'), x, 276, COL.teal, 20);
    T(c, fin(s, 3, 2.9, 0.5), L('S₁S₂ 連線上形成駐波：', 'Along segment S₁S₂:'), x, 332, COL.white, 19.5);
    E(c, fin(s, 3, 3.5, 0.5), [L('節線交點間距 = ', 'Crossing gap = '), { f: ['λ', '2'] }], x, 400, COL.green, 19.5, { pill: true });
  }

  /* ═══════════ 第 4 步：節線與腹線總數計算 ＆ d = 2.0λ 端點退化陷阱對照！ ═══════════ */
  function step4(c, s) {
    WH.panels(c, true);
    const B1 = { x: 32, y: 78, w: 576, h: 204, cx: 320, cy: 180 };
    const B2 = { x: 32, y: 300, w: 576, h: 206, cx: 320, cy: 403 };
    const lam = 52;

    tankFrame(c, B1);
    const d1 = 2.8 * lam;
    c.save(); W5.rr(c, B1.x, B1.y, B1.w, B1.h, 12); c.clip();
    [0, 1, 2].forEach(m => WH.drawHyperbola(c, B1.cx, B1.cy, d1, m * lam, 98, { col: COL.yellow, lw: 2.6 }));
    [0.5, 1.5, 2.5].forEach(k => WH.drawHyperbola(c, B1.cx, B1.cy, d1, k * lam, 98, { col: WH.C.red, lw: 2.6 }));
    c.restore();
    W5.ball(c, B1.cx - d1 / 2, B1.cy, 6, COL.orange);
    W5.ball(c, B1.cx + d1 / 2, B1.cy, 6, COL.orange);
    T(c, 1, L('例① 同相 d ＝ 2.8λ → 6 條節線（紅）、5 條腹線（黃）', 'Ex 1: d = 2.8λ → 6 nodal (red), 5 antinodal (yellow)'), B1.cx, B1.y + 22, COL.white, 18.5, 'center', false, 550);

    tankFrame(c, B2);
    const d2 = 2.0 * lam;
    c.save(); W5.rr(c, B2.x, B2.y, B2.w, B2.h, 12); c.clip();
    [0, 1].forEach(m => WH.drawHyperbola(c, B2.cx, B2.cy, d2, m * lam, 98, { col: COL.yellow, lw: 2.8 }));
    [0.5, 1.5].forEach(k => WH.drawHyperbola(c, B2.cx, B2.cy, d2, k * lam, 98, { col: WH.C.red, lw: 2.8 }));
    c.strokeStyle = 'rgba(255,128,64,0.55)'; c.lineWidth = 2.4; c.setLineDash([6, 5]);
    c.beginPath();
    c.moveTo(B2.x + 12, B2.cy); c.lineTo(B2.cx - d2 / 2, B2.cy);
    c.moveTo(B2.cx + d2 / 2, B2.cy); c.lineTo(B2.x + B2.w - 12, B2.cy);
    c.stroke(); c.restore();
    W5.ball(c, B2.cx - d2 / 2, B2.cy, 6, COL.orange);
    W5.ball(c, B2.cx + d2 / 2, B2.cy, 6, COL.orange);
    T(c, 1, L('例② 陷阱 d ＝ 2.0λ → 4 條節線、只有 3 條腹線！', 'Ex 2 Trap: d = 2.0λ → 4 nodal, ONLY 3 antinodal!'), B2.cx, B2.y + 22, COL.yellow, 18.5, 'center', false, 550);
    T(c, 1, L('Δr＝2λ 退化在外側延伸線（✘ 不算雙曲線）', 'Δr = 2λ collapses outside sources (✘ NOT counted)'), B2.cx, B2.y + B2.h - 18, COL.coral, 18, 'center', false, 540);

    WH.titles(c, s.u, [
      [-1, 3.8, L('怎麼秒算條數？只要列出「嚴格小於 d（不含等號！）」的所有波程差 Δr ＜ d！', 'To count lines fast, list every path difference STRICTLY less than d (Δr < d, no equals)!')],
      [4.0, 99, L('當 d ＝ 2.0λ 時，m ＝ 2 剛好等於 d 退化成外側射線，故腹線只有 m ＝ 0 與 ±1 共 3 條！', 'At exact d = 2.0λ, m = 2 hits Δr = d and collapses outward — leaving only 3 antinodal lines!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('條數計算鐵則', 'Line-Counting Rule'), x, 96, COL.yellow, 22);
    P(c, fin(s, 4, 0.4, 0.5), L('嚴格不等式：0 ≤ Δr ＜ d', 'Strict bound: 0 ≤ Δr < d'), x, 156, COL.yellow, 20.5);
    T(c, fin(s, 4, 1.2, 0.5), L('d ＝ 2.8λ：', 'For d = 2.8λ:'), x, 214, COL.teal, 20);
    T(c, fin(s, 4, 1.7, 0.5), L('節 0.5, 1.5, 2.5 → 6 條', 'Nodal: 3 pairs = 6'), x, 250, WH.C.red, 19.5);
    T(c, fin(s, 4, 2.2, 0.5), L('腹 0, 1, 2 → 1+4 ＝ 5 條', 'Anti: 1 + 2 pairs = 5'), x, 286, COL.yellow, 19.5);
    T(c, fin(s, 4, 3.1, 0.5), L('d ＝ 2.0λ（端點不含！）：', 'For d = 2.0λ (exclude 2λ!):'), x, 348, COL.coral, 19.5);
    P(c, fin(s, 4, 3.7, 0.5), L('節 4 條、腹 3 條（非 5 條）', '4 nodal, 3 antinodal!'), x, 400, COL.green, 19.5);
  }

  /* ═══════════ 第 5 步：★ 資優高中 反相波源（相差 180°） ═══════════ */
  function step5(c, s) {
    WH.panels(c, true);
    tankFrame(c, TB);
    const lam = 64, d = 2.8 * lam, frac1 = (s.u * 0.7) % 1, frac2 = (frac1 + 0.5) % 1;
    const x1 = TB.cx - d / 2, x2 = TB.cx + d / 2, cy = TB.cy;

    c.save(); W5.rr(c, TB.x, TB.y, TB.w, TB.h, 12); c.clip();
    drawCircles(c, x1, cy, lam, frac1, 420, 'rgba(77,210,255,0.28)');
    drawCircles(c, x2, cy, lam, frac2, 420, 'rgba(77,210,255,0.28)');

    [0.5, 1.5, 2.5].forEach(k => WH.drawHyperbola(c, TB.cx, cy, d, k * lam, 212, { col: 'rgba(255,224,102,0.52)', lw: 2.2, dash: [5, 5] }));
    [0, 1, 2].forEach(m => WH.drawHyperbola(c, TB.cx, cy, d, m * lam, 212, { col: WH.C.red, lw: m === 0 ? 4.0 : 3.2 }));
    c.restore();

    W5.ball(c, x1, cy, 7.2, COL.teal); T(c, 1, 'S₁(+)', x1, cy + 28, COL.teal, 19, 'center', true, 70);
    W5.ball(c, x2, cy, 7.2, COL.coral); T(c, 1, 'S₂(−)', x2, cy + 28, COL.coral, 19, 'center', true, 70);
    P(c, 1, L('正中央 Δr＝0 變成「直線節線」！', 'Centre Δr = 0 becomes a NODAL line!'), TB.cx, TB.y + 26, WH.C.red, 19, 380);
    T(c, 1, L('反相 d ＝ 2.8λ：節線變 5 條（奇數）、腹線變 6 條（偶數）！', 'Anti-phase d = 2.8λ: 5 nodal lines (ODD) & 6 antinodal lines (EVEN)!'), TB.cx, TB.y + TB.h - 20, COL.yellow, 18.5, 'center', false, 550);

    WH.titles(c, s.u, [
      [-1, 3.8, L('★ 資優必考變化題：若 S₁ 往下點水時 S₂ 剛好往上抬（兩波源反相 180°）……', '★ Gifted twist: what if S₁ taps down whenever S₂ lifts up (180° out-of-phase sources)?')],
      [4.0, 99, L('正中央中垂線（Δr ＝ 0）波峰永遠撞波谷變成「中央節線」，節線與腹線公式整個互換！', 'Along Δr = 0 crest always meets trough — the centre line turns NODAL and all formulas swap!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('★ 反相波源（相差 180°）', '★ Anti-Phase Sources'), x, 94, COL.coral, 21.5);
    T(c, fin(s, 5, 0.5, 0.5), L('天生已差半個週期：', 'Inherent half-wave flip:'), x, 146, COL.white, 20);
    P(c, fin(s, 5, 1.2, 0.5), L('節線改為 Δr ＝ mλ', 'Nodal: Δr = mλ'), x, 200, WH.C.red, 20.5);
    E(c, fin(s, 5, 2.0, 0.5), [L('腹線 Δr = (m − ', 'Anti: (m − '), { f: ['1', '2'] }, ') λ'], x, 274, COL.yellow, 19.5, { pill: true });
    T(c, fin(s, 5, 3.0, 0.5), L('奇偶秒判法：', 'Instant parity check:'), x, 344, COL.teal, 20);
    T(c, fin(s, 5, 3.6, 0.5), L('同相 ⇒ 節線必偶、腹線必奇', 'In-phase: N even, A odd'), x, 384, COL.white, 19);
    T(c, fin(s, 5, 4.2, 0.5), L('反相 ⇒ 節線必奇、腹線必偶', 'Anti-phase: N odd, A even'), x, 424, COL.green, 19);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('wrip', {
    canvas: 'cvs-wrip',
    steps: [9, 9, 9, 9.5, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
