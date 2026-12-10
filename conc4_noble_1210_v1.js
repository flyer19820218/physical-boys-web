/* ==================================================================
   conc4_noble_1210_v1.js ｜ concerntration_4 tab4 子分頁「惰性氣體」步驟動畫（cvs-noble，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：背景、原子、H₂O、放大鏡、面板、火焰、標題）。
         本檔不改任何共用庫。
   五步（steps [14,16,15,16,13]）：
     1 很安定：左＝He、Ne、Ar 都是單一原子，在容器裡飛、互相碰撞彈開、不結合；點火棒打出火花也沒有反應。
       右＝對照：H₂ 和 O₂ 遇到火花立刻反應（爆燃）生成 H₂O。結論：惰性氣體很安定，不容易和其他物質反應。
     2 氦：氫氣球、氦氣球都比空氣輕而上飄（繩子綁在桌上的砝碼）；升降台把蠟燭往上送到氣球下方：
       氫氣球爆燃成火球；氦氣球只是破掉，不燃燒。結論：氦氣輕又不會燃燒，比氫氣安全。
     3 氖：低壓氖氣玻璃管彎成「OPEN」字樣，兩端電極接高壓電源；通電後發出橘紅色光；
       放大鏡：電子撞擊氖原子 → 原子發出橘紅色的光。結論：氖氣通電發出橘紅色光，用在霓虹燈。
     4 氬：焊槍沿兩塊鋼板接縫焊接，氬氣從噴嘴周圍吹出罩住熔池，O₂、N₂ 被擋在外面；
       右上對照焊道：有氬氣＝光亮、沒有保護氣＝變黑氧化；右下：燈泡內填氬氣保護燈絲。
     5 整理：He／Ne／Ar 三欄比較（單一原子、很安定；用途：氣球飛船／霓虹燈／焊接與燈泡），結論一句。
   【示意／簡化】
     ① 原子、分子大小與速度不按比例；He、Ne、Ar 的顏色只為區分（Ne 用橘紅、Ar 用淡紫，接近它們通電時的光色）。
     ② 第 1 步的碰撞是預先算好的彈性碰撞（載入時算一次，之後只查表）；H₂＋O₂ 的反應只畫最後結果，不畫中間步驟。
     ③ 第 2 步用升降台送蠟燭（不畫手）；氫氣球爆燃、氦氣球破掉的時間、火球大小是示意。實際上不可以拿火靠近氫氣球。
     ④ 第 3 步「OPEN」字母之間的黑色段是霓虹燈常見的塗黑跳線；電源只標「高壓電源」，不畫實際電路；
       放大鏡中電子撞擊原子、原子發光為示意（實際是電子把原子激發，原子回到低能量時放出光）。
     ⑤ 第 4 步焊槍不畫人手、直接懸在鋼板上方移動；氬氣罩、O₂／N₂ 被彈開是示意；氬氣鋼瓶只畫外形。
     ⑥ 第 5 步表格中的用途只列課本常見的例子。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random、無 Date.now（亂數用 W5.hash）；不開自己的 requestAnimationFrame。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L;
  const E = (u, a, b) => ease(seg(u, a, b));
  const frac = v => v - Math.floor(v);
  const WHITE = '#f6f3ea', YEL = '#ffe066', TEAL = '#4dd2ff', CORAL = '#ff8040', DIM = '#a3b8b0', GOOD = '#33cc99';
  const INK = '#0b1a15';
  const HE = '#fde68a', NE = '#ff7a4d', AR = '#b59cff';
  const STEPS = [14, 16, 15, 16, 13];
  const TITLES = [
    ['惰性氣體：很安定', 'Noble gases are very stable'],
    ['氦：輕又不會燃燒', 'Helium: light and non-flammable'],
    ['氖：通電發出橘紅色光', 'Neon glows orange-red'],
    ['氬：焊接時的保護氣體', 'Argon: a shielding gas'],
    ['惰性氣體整理', 'Noble gases: summary']
  ];
  const MINF = 22;

  /* ══════════════ 文字（寬度超過 maxW 時縮字，但不低於 22px） ══════════════ */
  function T(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = maxW ? Math.max(MINF, C3.fitSize(c, str, maxW, size || 22, MINF, mono)) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return w;
  }
  function P(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return null;
    const sz = maxW ? Math.max(MINF, C3.fitSize(c, str, maxW - 28, size || 22, MINF, mono)) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const r = W5.pill(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return r;
  }
  function caption(c, a, str, col, y) {
    if (a <= 0.02 || !str) return;
    const yy = y || 508, sz = Math.max(MINF, C3.fitSize(c, str, 884, 22, MINF, false));
    const w = Math.min(930, W5.tw(c, str, sz, false) + 42), h = 42;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.93)'; W5.rr(c, 480 - w / 2, yy - h / 2, w, h, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = col || YEL; c.stroke();
    W5.label(c, str, 480, yy, col || YEL, sz, 'center', false);
    c.restore();
  }
  function ptr(c, a, x0, y0, x1, y1, col) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.fillStyle = col; c.beginPath(); c.arc(x1, y1, 4, 0, TAU); c.fill();
    c.restore();
  }
  function ell(c, x, y, rx, ry, a0, a1) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1); }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function refl(v, lo, hi) { const Lr = hi - lo, m = (((v - lo) % (2 * Lr)) + 2 * Lr) % (2 * Lr); return lo + (m < Lr ? m : 2 * Lr - m); }
  /* 單原子球（惰性氣體）：沒有鍵、單顆球 */
  const RIM = { He: '#8a6d1c', Ne: '#7a2410', Ar: '#4b3592' };
  const COLS = { He: HE, Ne: NE, Ar: AR };
  function noble(c, x, y, el, r, a) {
    if (a != null && a <= 0.02) return;
    C3.atom(c, x, y, 'C', r, { col: COLS[el], rim: RIM[el], label: false, a: a == null ? 1 : a });
  }
  function h2(c, x, y, ang, a) {
    const dx = Math.cos(ang) * 9, dy = Math.sin(ang) * 9;
    C3.bond(c, x - dx, y - dy, x + dx, y + dy, { lw: 3, a });
    C3.atom(c, x - dx, y - dy, 'H', 9, { a }); C3.atom(c, x + dx, y + dy, 'H', 9, { a });
  }
  function o2(c, x, y, ang, a, el) {
    const dx = Math.cos(ang) * 12, dy = Math.sin(ang) * 12, e = el || 'O';
    C3.bond(c, x - dx, y - dy, x + dx, y + dy, { lw: 2.6, order: e === 'N' ? 3 : 2, gap: 4, a });
    C3.atom(c, x - dx, y - dy, e, 12, { a }); C3.atom(c, x + dx, y + dy, e, 12, { a });
  }
  function sparks(c, x, y, t, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.lineCap = 'round';
    W5.glow(c, x, y, 26, '#fff4b0', 0.8);
    for (let i = 0; i < 9; i++) {
      const k = frac(t * 3 + hash(i * 3.1)), an = -Math.PI / 2 + (hash(i * 7.7) - 0.5) * 2.6, d = 6 + k * 34;
      c.strokeStyle = 'rgba(255,236,140,' + (1 - k) + ')'; c.lineWidth = 2.2;
      c.beginPath(); c.moveTo(x + Math.cos(an) * d, y + Math.sin(an) * d); c.lineTo(x + Math.cos(an) * (d + 7), y + Math.sin(an) * (d + 7)); c.stroke();
    }
    c.restore();
  }
  /* 點火棒：從容器底部伸上來的金屬棒，頂端兩根電極之間打火花 */
  function igniter(c, x, yTop, yBot, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.lineCap = 'round';
    c.strokeStyle = '#3c4a4f'; c.lineWidth = 9; c.beginPath(); c.moveTo(x, yBot); c.lineTo(x, yTop + 10); c.stroke();
    c.strokeStyle = '#9aa8ad'; c.lineWidth = 5; c.beginPath(); c.moveTo(x, yBot); c.lineTo(x, yTop + 10); c.stroke();
    c.strokeStyle = '#c8d2d6'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(x - 3, yTop + 10); c.lineTo(x - 7, yTop); c.moveTo(x + 3, yTop + 10); c.lineTo(x + 7, yTop); c.stroke();
    c.restore();
  }

  /* ══════════════ 第 1 步：很安定（預先算好的彈性碰撞） ══════════════ */
  const BOX = { x0: 50, x1: 450, y0: 128, y1: 384 };
  const ATOMS = ['He', 'He', 'He', 'Ne', 'Ne', 'Ne', 'Ar', 'Ar', 'Ar'].map((el, i) => {
    const r = el === 'He' ? 13 : el === 'Ne' ? 16 : 19, m = el === 'He' ? 4 : el === 'Ne' ? 20 : 40;
    const sp = el === 'He' ? 190 : el === 'Ne' ? 120 : 90, an = hash(i * 5.3 + 1) * TAU;
    return { el, r, m, x: 90 + (i % 3) * 130 + hash(i * 2.1) * 30, y: 160 + Math.floor(i / 3) * 80 + hash(i * 3.7) * 20, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp };
  });
  const SIM_FPS = 60, SIM_T = 14.2;
  const SIM = (function () {
    const A = ATOMS.map(a => Object.assign({}, a)), n = A.length, sub = 4, dt = 1 / (SIM_FPS * sub);
    const FLOOR = BOX.y1 - 16;   /* 盒底裝了點火電極（高 8px）：原子在電極上方就彈回，不會穿過電極 */
    const frames = [];
    for (let f = 0; f <= SIM_T * SIM_FPS; f++) {
      frames.push(A.map(a => [a.x, a.y]));
      for (let s = 0; s < sub; s++) {
        A.forEach(a => {
          a.x += a.vx * dt; a.y += a.vy * dt;
          if (a.x < BOX.x0 + a.r) { a.x = BOX.x0 + a.r; a.vx = Math.abs(a.vx); }
          if (a.x > BOX.x1 - a.r) { a.x = BOX.x1 - a.r; a.vx = -Math.abs(a.vx); }
          if (a.y < BOX.y0 + a.r) { a.y = BOX.y0 + a.r; a.vy = Math.abs(a.vy); }
          if (a.y > FLOOR - a.r) { a.y = FLOOR - a.r; a.vy = -Math.abs(a.vy); }
        });
        for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
          const p = A[i], q = A[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy), md = p.r + q.r;
          if (d >= md || d < 1e-6) continue;
          const nx = dx / d, ny = dy / d, ov = md - d;
          p.x -= nx * ov * q.m / (p.m + q.m); p.y -= ny * ov * q.m / (p.m + q.m);
          q.x += nx * ov * p.m / (p.m + q.m); q.y += ny * ov * p.m / (p.m + q.m);
          const rv = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
          if (rv >= 0) continue;
          const jj = 2 * rv / (p.m + q.m);
          p.vx += jj * q.m * nx; p.vy += jj * q.m * ny; q.vx -= jj * p.m * nx; q.vy -= jj * p.m * ny;
        }
      }
    }
    return frames;
  })();
  function simAt(u) {
    const f = u * SIM_FPS, i = Math.max(0, Math.min(SIM.length - 2, Math.floor(f))), k = clamp01(f - i);
    return SIM[i].map((p, j) => [lerp(p[0], SIM[i + 1][j][0], k), lerp(p[1], SIM[i + 1][j][1], k)]);
  }
  /* 右邊對照：4 個 H₂、2 個 O₂ → 4 個 H₂O（2H₂ + O₂ → 2H₂O） */
  const RB = { x0: 510, x1: 910, y0: 128, y1: 384 };
  const TR = 7.2, TR2 = 8.4;                        /* 火花→反應開始、反應完成 */
  /* 每個分子在自己的格子裡漂（3 欄 × 2 列），格子留邊＝分子半長＋12px，所以任何時刻分子之間至少隔一顆原子直徑 */
  const CX = [RB.x0, RB.x0 + 133, RB.x0 + 267, RB.x1], CY = [RB.y0, RB.y0 + 114, RB.y0 + 228];
  const cellOf = (col, row, pad) => ({ x0: CX[col] + pad, x1: CX[col + 1] - pad, y0: CY[row] + pad, y1: CY[row + 1] - pad });
  /* H₂：四角格（左、右欄）；O₂：中間欄 */
  const HM = [[0, 0], [2, 0], [0, 1], [2, 1]].map(([col, row], i) => ({ col, row, box: cellOf(col, row, 30), x0: CX[col] + 66 + (hash(i * 3.3) - 0.5) * 30, y0: CY[row] + 57 + (hash(i * 4.4) - 0.5) * 20, vx: (hash(i * 5.5) < 0.5 ? -1 : 1) * (26 + hash(i * 1.1) * 18), vy: (hash(i * 6.6) < 0.5 ? -1 : 1) * (16 + hash(i * 2.2) * 12), a0: hash(i * 7.1) * TAU, w: (hash(i * 8.2) - 0.5) * 3 }));
  const OM = [0, 1].map(row => ({ col: 1, row, box: cellOf(1, row, 36), x0: CX[1] + 66 + (hash(row * 9.3 + 1) - 0.5) * 30, y0: CY[row] + 57 + (hash(row * 2.9 + 2) - 0.5) * 14, vx: (row ? -1 : 1) * 22, vy: (row ? 1 : -1) * 14, a0: hash(row * 4.9) * TAU, w: (hash(row * 5.9) - 0.5) * 2 }));
  const mPos = (m, u) => ({ x: refl(m.x0 + m.vx * u, m.box.x0, m.box.x1), y: refl(m.y0 + m.vy * u, m.box.y0, m.box.y1), ang: m.a0 + m.w * u });
  function chamber(c, B, a) {
    c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(160,215,240,0.06)'; W5.rr(c, B.x0, B.y0, B.x1 - B.x0, B.y1 - B.y0, 12); c.fill();
    c.strokeStyle = 'rgba(214,240,250,0.75)'; c.lineWidth = 2.4; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; c.beginPath(); c.moveTo(B.x0 + 10, B.y0 + 22); c.lineTo(B.x0 + 10, B.y1 - 40); c.stroke();
    c.restore();
  }
  function rightMix(c, u, t, a) {
    if (u < TR) {
      HM.forEach(m => { const p = mPos(m, u); h2(c, p.x, p.y, p.ang, a); });
      OM.forEach(m => { const p = mPos(m, u); o2(c, p.x, p.y, p.ang, a); });
      return;
    }
    /* 2H₂ + O₂ → 2H₂O：同一列的 O₂ 拆開，左邊的 O 走到左格的 H₂、右邊的 O 走到右格的 H₂（只在同一列移動，不穿過別的分子） */
    const k = ease(seg(u, TR, TR2)), du = Math.max(0, u - TR2);
    for (let i = 0; i < 4; i++) {
      const m = HM[i], hp = mPos(m, TR), om = mPos(OM[m.row], TR);
      const oa = [om.x - Math.cos(om.ang) * 12, om.y - Math.sin(om.ang) * 12], ob = [om.x + Math.cos(om.ang) * 12, om.y + Math.sin(om.ang) * 12];
      const left = oa[0] < ob[0] ? oa : ob, right = oa[0] < ob[0] ? ob : oa, from = m.col === 0 ? left : right;
      const wb = cellOf(m.col, m.row, 32), wang0 = -Math.PI / 2 + (m.col ? 0.5 : -0.5);
      const wx = refl(clamp(hp.x, wb.x0, wb.x1) + m.vx * 0.6 * du, wb.x0, wb.x1), wy = refl(clamp(hp.y, wb.y0, wb.y1) + m.vy * 0.6 * du, wb.y0, wb.y1), wang = wang0 + 0.3 * Math.sin(du * 1.3 + i);
      if (k >= 1) { C3.h2o(c, wx, wy, 12, wang, { a }); continue; }
      [-1, 1].forEach(sg => {
        const hx0 = hp.x + Math.cos(hp.ang) * 9 * sg, hy0 = hp.y + Math.sin(hp.ang) * 9 * sg;
        const hx1 = wx + Math.cos(wang + 0.91 * sg) * 12.2, hy1 = wy + Math.sin(wang + 0.91 * sg) * 12.2;
        C3.atom(c, lerp(hx0, hx1, k), lerp(hy0, hy1, k), 'H', lerp(9, 7.4, k), { a });
      });
      C3.atom(c, lerp(from[0], wx, k), lerp(from[1], wy, k), 'O', 12, { a });
    }
  }
  function step1(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c);
    const pa = E(u, 0, 0.6);
    chamber(c, BOX, pa); chamber(c, RB, pa);
    T(c, pa, L('氦 He、氖 Ne、氬 Ar', 'He, Ne, Ar'), (BOX.x0 + BOX.x1) / 2, 104, YEL, 24, 'center', false, 400);
    T(c, pa, L('對照：氫氣 H₂＋氧氣 O₂', 'Compare: H₂ + O₂'), (RB.x0 + RB.x1) / 2, 104, CORAL, 24, 'center', false, 400);
    /* 點火棒 */
    const ig = E(u, 4.6, 5.6), igTop = lerp(384, 376, ig), spk = seg(u, 6.0, 7.4) > 0 && u < 7.4 ? 1 : 0;
    igniter(c, 250, igTop, 388, ig); igniter(c, 710, igTop, 388, ig);   /* 電極從盒底下方穿過底板，只露出盒內一小段 */
    const pos = simAt(u);
    ATOMS.forEach((a, i) => noble(c, pos[i][0], pos[i][1], a.el, a.r, pa));
    rightMix(c, u, t, pa);
    if (spk) { sparks(c, 250, igTop - 2, t, 1); sparks(c, 710, igTop - 2, t, 1); }
    /* 右邊爆燃 */
    const fl = u >= TR ? Math.exp(-(u - TR) * 2.2) : 0;
    if (fl > 0.02) {
      c.save(); c.beginPath(); W5.rr(c, RB.x0, RB.y0, RB.x1 - RB.x0, RB.y1 - RB.y0, 12); c.clip();
      W5.glow(c, 710, 300, 80 + 200 * (1 - fl), '#ffb347', 0.75 * fl);
      W5.glow(c, 710, 300, 50 + 90 * (1 - fl), '#fff2c0', 0.8 * fl);
      c.restore();
    }
    /* 圖例 */
    const lg = E(u, 0.8, 1.4);
    [['He', HE, 13], ['Ne', NE, 16], ['Ar', AR, 19]].forEach((q, i) => {
      const x = 104 + i * 118;
      noble(c, x, 410, q[0], q[2], lg); T(c, lg, q[0], x + 28, 410, q[1], 22, 'left', true);
    });
    const lh = E(u, 0.8, 1.4) * (1 - E(u, 8.4, 8.9));
    if (lh > 0.02) { h2(c, 600, 410, 0, lh); o2(c, 744, 410, 0, lh); }
    T(c, lh, 'H₂', 626, 410, WHITE, 22, 'left', true); T(c, lh, 'O₂', 774, 410, CORAL, 22, 'left', true);
    P(c, E(u, 8.8, 9.4), '2H₂ + O₂ → 2H₂O', 710, 410, CORAL, 22, 'center', true);
    P(c, E(u, 2.2, 2.8) * (1 - E(u, 7.2, 7.6)), L('單一原子：撞到就彈開，不結合', 'Single atoms: they bounce apart, never bond'), 250, 456, YEL, 22, 'center', false, 440);
    P(c, E(u, 7.6, 8.2), L('火花：沒有反應', 'Spark: no reaction'), 250, 456, GOOD, 22, 'center', false, 300);   /* 放在盒子外，不蓋住原子 */
    P(c, E(u, 7.4, 8.0), L('遇火爆燃，生成水', 'Burns explosively → water'), 710, 456, CORAL, 22, 'center', false, 420);
    caption(c, E(u, 10.6, 11.2), L('惰性氣體很安定：不容易和其他物質反應', 'Noble gases are very stable: they hardly react with anything'), YEL);
  }

  /* ══════════════ 第 2 步：氦氣球 vs 氫氣球 ══════════════ */
  const B2 = 450;
  const BAL = [
    { x: 290, col: '#f87171', hi: '#fecaca', name: ['氫氣球 H₂', 'H₂ balloon'], up: 3.5, burst: 6.7, fire: true },
    { x: 670, col: '#93c5fd', hi: '#e0f2fe', name: ['氦氣球 He', 'He balloon'], up: 8.6, burst: 11.6, fire: false }
  ];
  const BRX = 42, BRY = 52, KNOT_UP = 250;
  function balloon(c, x, cy, col, hi) {
    c.save();
    const g = c.createRadialGradient(x - BRX * 0.35, cy - BRY * 0.4, 4, x, cy, BRY * 1.05);
    g.addColorStop(0, hi); g.addColorStop(0.45, col); g.addColorStop(1, W5.mix(col, INK, 0.45));
    c.fillStyle = g;
    c.beginPath(); c.moveTo(x, cy + BRY);
    c.bezierCurveTo(x - BRX * 0.5, cy + BRY * 0.9, x - BRX * 1.1, cy + BRY * 0.3, x - BRX, cy - BRY * 0.15);
    c.bezierCurveTo(x - BRX * 0.95, cy - BRY * 0.85, x - BRX * 0.45, cy - BRY, x, cy - BRY);
    c.bezierCurveTo(x + BRX * 0.45, cy - BRY, x + BRX * 0.95, cy - BRY * 0.85, x + BRX, cy - BRY * 0.15);
    c.bezierCurveTo(x + BRX * 1.1, cy + BRY * 0.3, x + BRX * 0.5, cy + BRY * 0.9, x, cy + BRY);
    c.fill();
    c.fillStyle = 'rgba(255,255,255,0.55)'; ell(c, x - BRX * 0.4, cy - BRY * 0.45, 8, 14); c.fill();
    c.fillStyle = W5.mix(col, INK, 0.3); c.beginPath(); c.moveTo(x, cy + BRY - 2); c.lineTo(x - 6, cy + BRY + 8); c.lineTo(x + 6, cy + BRY + 8); c.closePath(); c.fill();
    c.restore();
  }
  function labJack(c, x, top, a) {
    const bot = B2, w = 70;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(0,10,6,0.3)'; ell(c, x, bot + 2, w * 0.8, 6); c.fill();
    c.fillStyle = '#5d6b70'; c.fillRect(x - w / 2, bot - 8, w, 8); c.fillRect(x - w / 2, top, w, 7);
    c.strokeStyle = '#8b989e'; c.lineWidth = 4; c.lineCap = 'round';
    const n = 2, hh = (bot - 8 - (top + 7)) / n;
    for (let i = 0; i < n; i++) {
      const y0 = top + 7 + i * hh, y1 = y0 + hh;
      c.beginPath(); c.moveTo(x - w * 0.42, y0); c.lineTo(x + w * 0.42, y1); c.moveTo(x + w * 0.42, y0); c.lineTo(x - w * 0.42, y1); c.stroke();
    }
    c.fillStyle = '#c8d2d6'; c.beginPath(); c.arc(x, top + 7 + hh / 2, 3.5, 0, TAU); c.arc(x, top + 7 + hh * 1.5, 3.5, 0, TAU); c.fill();
    c.restore();
  }
  function candle(c, x, base, t, a, seed) {
    c.save(); c.globalAlpha *= a;
    const h = 44, w = 18;
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, '#e8e2d2'); g.addColorStop(0.4, '#fffaf0'); g.addColorStop(1, '#cfc7b4');
    c.fillStyle = g; c.fillRect(x - w / 2, base - h, w, h);
    c.fillStyle = '#f6efe0'; ell(c, x, base - h, w / 2, 3); c.fill();
    c.strokeStyle = '#2a2420'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, base - h); c.lineTo(x, base - h - 7); c.stroke();
    c.restore();
    C3.flame(c, x, base - h - 5, 30, t, { a, seed, w: 11 });
  }
  function step2(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: B2 });
    const rise = E(u, 0.4, 3.0);
    BAL.forEach((b, i) => {
      const wx = b.x + 64, sway = Math.sin(t * 1.1 + i * 2) * 5;
      const knotY = lerp(380, KNOT_UP, rise), kx = lerp(wx, b.x, rise) + sway * rise, cy = knotY - BRY - 8;
      /* 砝碼 */
      c.save(); c.fillStyle = 'rgba(0,10,6,0.3)'; ell(c, wx, B2 + 2, 22, 5); c.fill();
      c.fillStyle = '#6b7a80'; c.fillRect(wx - 16, B2 - 22, 32, 22); c.fillStyle = '#8f9ea4'; c.fillRect(wx - 16, B2 - 22, 32, 5);
      c.fillStyle = '#4a575c'; c.fillRect(wx - 3, B2 - 28, 6, 6); c.restore();
      /* 升降台＋蠟燭：把火焰送到氣球左下方 */
      const cxp = b.x - 30, contact = cy + BRY * 0.7, top0 = 400, top1 = contact + 30 + 44 + 5 + 7;
      const lift = E(u, b.up, b.up + 3.0), jt = lerp(top0, top1, lift);
      labJack(c, cxp, jt, 1); candle(c, cxp, jt, t, 1, i * 3);
      const burst = u >= b.burst;
      /* 繩子：綁在砝碼上；破掉後鬆落 */
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(wx, B2 - 28);
      if (!burst) c.quadraticCurveTo(lerp(wx, kx, 0.5) + 10, lerp(B2 - 28, knotY + 8, 0.5), kx, knotY + 8);
      else { const k = E(u, b.burst, b.burst + 1.2); const ex = lerp(kx, wx - 40, k), ey = lerp(knotY + 8, B2 - 4, k); c.quadraticCurveTo(lerp(wx, ex, 0.5) - 20 * k, lerp(B2 - 28, ey, 0.5) - 30 * (1 - k), ex, ey); }
      c.stroke(); c.restore();
      if (!burst) balloon(c, kx, cy, b.col, b.hi);
      else {
        const k = u - b.burst;
        /* 碎片往下掉 */
        c.save(); c.fillStyle = b.col;
        for (let j = 0; j < 7; j++) {
          const an = hash(j * 3.3 + i) * TAU, d = 30 + 40 * Math.min(1, k * 3);
          const fx = kx + Math.cos(an) * d, fy = cy + Math.sin(an) * d * 0.7 + 120 * k * k;
          if (fy > B2 - 4) continue;
          c.save(); c.translate(fx, fy); c.rotate(an + k * 4); c.fillRect(-6, -3, 12, 6); c.restore();
        }
        c.restore();
        if (b.fire) {        /* 氫氣：爆燃成火球 */
          const f = Math.exp(-k * 1.4), R = 50 + 90 * (1 - Math.exp(-k * 5));
          W5.glow(c, kx, cy, R * 1.6, '#ff6a2a', 0.6 * f);
          W5.glow(c, kx, cy, R, '#ffb347', 0.85 * f);
          W5.glow(c, kx, cy, R * 0.55, '#fff2c0', 0.9 * f);
        } else {             /* 氦氣：只是破掉 */
          const p = Math.max(0, 1 - k * 2.5);
          if (p > 0) {
            c.save(); c.strokeStyle = 'rgba(246,243,234,' + p + ')'; c.lineWidth = 3; c.lineCap = 'round';
            for (let j = 0; j < 8; j++) { const an = j / 8 * TAU, r0 = 30 + (1 - p) * 30; c.beginPath(); c.moveTo(kx + Math.cos(an) * r0, cy + Math.sin(an) * r0); c.lineTo(kx + Math.cos(an) * (r0 + 14), cy + Math.sin(an) * (r0 + 14)); c.stroke(); }
            c.restore();
          }
        }
      }
      T(c, E(u, 0.2, 0.8), L(b.name[0], b.name[1]), b.x, 102, b.fire ? '#ff9d9d' : TEAL, 24, 'center', false, 300);
    });
    /* 比空氣輕 */
    const aUp = E(u, 1.2, 1.8) * (1 - E(u, 3.4, 3.9));
    if (aUp > 0.02) {
      c.save(); c.globalAlpha *= aUp;
      BAL.forEach(b => { const k = frac(t * 0.6); W5.arrow(c, b.x + 80, 300 - k * 20, b.x + 80, 240 - k * 20, TEAL, 4, 12); });
      c.restore();
    }
    P(c, E(u, 1.2, 1.8) * (1 - E(u, 6.2, 6.7)), L('兩個都比空氣輕，會往上飄', 'Both are lighter than air: they float'), 480, 470, TEAL, 22, 'center', false, 520);
    P(c, E(u, 7.0, 7.6), L('氫氣：遇火爆燃！', 'Hydrogen: explodes in flame!'), BAL[0].x, 470, CORAL, 22, 'center', false, 360);
    P(c, E(u, 11.9, 12.5), L('氦氣：只破掉，不燃燒', 'Helium: just pops, no fire'), BAL[1].x, 470, GOOD, 22, 'center', false, 360);
    caption(c, E(u, 13.2, 13.8), L('氦氣輕又不會燃燒：氣球、飛船用氦氣比氫氣安全', 'Helium is light and won’t burn: safer than hydrogen for balloons and airships'), YEL);
  }

  /* ══════════════ 第 3 步：氖燈管「OPEN」 ══════════════ */
  const BD = { x0: 40, y0: 120, x1: 570, y1: 380 };
  const ELL = { x: 66, y: 342 }, ELR = { x: 546, y: 342 };
  function letters(c) {   /* 每個字母各自一段路徑 */
    return [
      () => { c.beginPath(); c.ellipse(138, 260, 44, 70, 0, Math.PI / 2 + 0.12, Math.PI / 2 + TAU - 0.12); },
      () => { c.beginPath(); c.moveTo(214, 330); c.lineTo(214, 190); c.lineTo(250, 190); c.bezierCurveTo(300, 190, 300, 262, 250, 262); c.lineTo(214, 262); },
      () => { c.beginPath(); c.moveTo(384, 190); c.lineTo(322, 190); c.lineTo(322, 330); c.lineTo(384, 330); c.moveTo(322, 260); c.lineTo(372, 260); },
      () => { c.beginPath(); c.moveTo(420, 330); c.lineTo(420, 190); c.lineTo(500, 330); c.lineTo(500, 190); }
    ];
  }
  function jumpers(c) {   /* 塗黑的跳線段（不發光）＋接到兩端電極 */
    c.beginPath();
    c.moveTo(ELL.x, ELL.y); c.lineTo(126, ELL.y); c.lineTo(132, 330);
    c.moveTo(150, 330); c.lineTo(156, ELL.y); c.lineTo(208, ELL.y); c.lineTo(214, 330);
    c.moveTo(214, 262); c.lineTo(214, 300); c.quadraticCurveTo(214, ELL.y, 250, ELL.y); c.lineTo(316, ELL.y); c.lineTo(322, 330);
    c.moveTo(384, 330); c.lineTo(390, ELL.y); c.lineTo(414, ELL.y); c.lineTo(420, 330);
    c.moveTo(500, 190); c.quadraticCurveTo(500, 172, 520, 172); c.quadraticCurveTo(ELR.x, 172, ELR.x, 200); c.lineTo(ELR.x, ELR.y);
  }
  function neonSign(c, on, t) {
    const L4 = letters(c);
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    /* 跳線：塗黑的玻璃管 */
    c.strokeStyle = '#2a3236'; c.lineWidth = 9; jumpers(c); c.stroke();
    c.strokeStyle = 'rgba(160,180,186,0.35)'; c.lineWidth = 2; jumpers(c); c.stroke();
    const fl = on * (0.94 + 0.06 * Math.sin(t * 37) * Math.sin(t * 13));
    if (fl > 0.02) {
      c.globalAlpha = 0.22 * fl; c.strokeStyle = '#ff5a2a'; c.lineWidth = 34; L4.forEach(p => { p(); c.stroke(); });
      c.globalAlpha = 0.4 * fl; c.lineWidth = 18; L4.forEach(p => { p(); c.stroke(); });
      c.globalAlpha = 1;
    }
    c.strokeStyle = fl > 0.02 ? W5.mix('#b8c4c8', '#ff7a4d', fl) : 'rgba(200,215,220,0.6)'; c.lineWidth = 9; L4.forEach(p => { p(); c.stroke(); });
    c.strokeStyle = fl > 0.02 ? W5.mix('#e8eef0', '#fff0d0', fl) : 'rgba(240,248,250,0.55)'; c.lineWidth = 3; L4.forEach(p => { p(); c.stroke(); });
    c.restore();
    /* 電極（金屬帽） */
    [ELL, ELR].forEach(e => { c.fillStyle = '#9aa8ad'; c.fillRect(e.x - 7, e.y - 4, 14, 16); c.fillStyle = '#5d6b70'; c.fillRect(e.x - 7, e.y + 10, 14, 4); });
  }
  const LP3 = { x: 770, y: 250, r: 150 };
  const LANES = [-58, 0, 58];
  const NEA = [[-80, -58], [30, -58], [-30, 0], [80, 0], [-90, 58], [20, 58]];
  const EV = 260, EPER = 1.5;
  function micro3(c, u, t, on) {
    const cx = LP3.x, cy = LP3.y, r = LP3.r;
    c.fillStyle = '#1a1210'; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    c.fillStyle = 'rgba(255,120,70,' + (0.12 * on) + ')'; c.fillRect(cx - r, cy - r, 2 * r, 2 * r);
    /* 管壁 */
    c.strokeStyle = 'rgba(214,240,250,0.6)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(cx - r, cy - 104); c.lineTo(cx + r, cy - 104); c.moveTo(cx - r, cy + 104); c.lineTo(cx + r, cy + 104); c.stroke();
    /* 電子：由左往右跑（只在通電時） */
    const x0 = cx - r - 20, span = 2 * r + 40;
    const elec = LANES.map((dy, i) => ({ x: x0 + frac((u * EV) / span + i * 0.31) * span, y: cy + dy + 14 }));
    NEA.forEach((q, j) => {
      const ax = cx + q[0], ay = cy + q[1], lane = LANES.indexOf(q[1]);
      /* 電子經過這顆原子後多久 */
      const per = span / EV, tp = ((ax - x0) / span - lane * 0.31) * per;
      const since = on > 0.5 ? (((u - tp) % per) + per) % per : 99;
      const glow = since < 0.6 ? Math.exp(-since * 4) : 0;
      if (glow > 0.02) W5.glow(c, ax, ay, 46, '#ff7a3d', 0.75 * glow);
      noble(c, ax + Math.sin(t * 7 + j) * 1.5, ay + Math.cos(t * 6 + j) * 1.5, 'Ne', 16, 1);
      /* 放出的光（橘紅色波浪） */
      if (since < 0.9) {
        const k = since / 0.9, an = -Math.PI / 2 + (j % 2 ? 0.7 : -0.7), d0 = 20 + k * 52;
        c.save(); c.globalAlpha *= 1 - k; c.strokeStyle = '#ff9a5c'; c.lineWidth = 2.6; c.beginPath();
        for (let m = 0; m <= 14; m++) {
          const dd = d0 + m * 2, off = Math.sin(m * 1.3 - t * 20) * 4;
          const px = ax + Math.cos(an) * dd - Math.sin(an) * off, py = ay + Math.sin(an) * dd + Math.cos(an) * off;
          if (m) c.lineTo(px, py); else c.moveTo(px, py);
        }
        c.stroke(); c.restore();
      }
    });
    if (on > 0.5) elec.forEach(e => { W5.glow(c, e.x, e.y, 14, TEAL, 0.6); c.fillStyle = TEAL; c.beginPath(); c.arc(e.x, e.y, 5, 0, TAU); c.fill(); });
  }
  function step3(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c);
    const on = u < 3.0 ? 0 : E(u, 3.0, 3.3);
    /* 背板 */
    C3.panel(c, BD.x0, BD.y0, BD.x1 - BD.x0, BD.y1 - BD.y0, { bg: '#121a1c', col: 'rgba(246,243,234,0.25)', r: 12 });
    if (on > 0.02) { c.save(); c.globalAlpha = 0.18 * on; W5.glow(c, 300, 260, 300, '#ff5a2a', 1); c.restore(); }
    neonSign(c, on, t);
    /* 電源與導線 */
    const PB = { x0: 70, y0: 400, w: 200, h: 52 };
    c.save(); c.strokeStyle = '#c8d2d6'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(ELL.x, ELL.y + 14); c.lineTo(ELL.x, 392); c.lineTo(PB.x0 + 30, 392); c.lineTo(PB.x0 + 30, PB.y0);
    c.moveTo(ELR.x, ELR.y + 14); c.lineTo(ELR.x, 392); c.lineTo(PB.x0 + PB.w - 30, 392); c.lineTo(PB.x0 + PB.w - 30, PB.y0); c.stroke();
    c.fillStyle = '#2b3a40'; W5.rr(c, PB.x0, PB.y0, PB.w, PB.h, 8); c.fill(); c.strokeStyle = '#6f8288'; c.lineWidth = 2; c.stroke();
    c.fillStyle = on > 0.5 ? '#33cc99' : '#4a575c'; c.beginPath(); c.arc(PB.x0 + PB.w - 22, PB.y0 + PB.h / 2, 7, 0, TAU); c.fill();
    c.restore();
    T(c, 1, L('高壓電源', 'HV supply'), PB.x0 + PB.w / 2 - 12, PB.y0 + PB.h / 2, WHITE, 22, 'center', false, 150);
    T(c, E(u, 0.4, 1.0), L('低壓氖氣玻璃管', 'Low-pressure neon tube'), 306, 150, WHITE, 22, 'center', false, 480);
    T(c, E(u, 1.2, 1.8), L('電極', 'Electrode'), 480, 424, DIM, 22, 'center', false, 130);
    ptr(c, E(u, 1.2, 1.8), 500, 410, 540, 358, DIM);
    P(c, E(u, 3.2, 3.8), L('通電！', 'Power on!'), 340, 426, GOOD, 22, 'center', false, 160);
    /* 放大鏡 */
    const pa = E(u, 5.0, 5.7);
    C3.loupe(c, LP3.x, LP3.y, LP3.r, pa, cc => micro3(cc, u, t, on), { from: [500, 262], handle: false });
    T(c, E(u, 6.0, 6.6), L('電子', 'Electron'), LP3.x - 112, 96, TEAL, 22, 'center', false, 120);
    T(c, E(u, 6.0, 6.6), L('氖原子', 'Ne atom'), LP3.x + 112, 96, NE, 22, 'center', false, 130);
    P(c, E(u, 8.0, 8.6), L('電子撞擊氖原子 → 發出橘紅色光', 'Electrons hit Ne → orange-red light'), 706, 462, NE, 22, 'center', false, 440);
    caption(c, E(u, 10.6, 11.2), L('氖氣通電會發出橘紅色的光：用在霓虹燈', 'Neon gives off orange-red light when electrified: neon signs'), YEL);
  }

  /* ══════════════ 第 4 步：氬氣保護焊接 ══════════════ */
  const B4 = 440, SEAM = 405;
  const AXIS = (function () { const x = -0.42, y = -1, d = Math.hypot(x, y); return [x / d, y / d]; })();
  function plates(c) {
    const x0 = 80, x1 = 590, yb = 392, yf = 418, sk = 16;
    c.save();
    c.fillStyle = 'rgba(0,10,6,0.3)'; ell(c, (x0 + x1) / 2, B4, (x1 - x0) / 2 + 30, 8); c.fill();
    const g = c.createLinearGradient(0, yb, 0, yf); g.addColorStop(0, '#9aa6ab'); g.addColorStop(1, '#7d8a90');
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, yf); c.lineTo(x0 + sk, yb); c.lineTo(x1 + sk, yb); c.lineTo(x1, yf); c.closePath(); c.fill();
    c.fillStyle = '#5b666b'; c.fillRect(x0, yf, x1 - x0, B4 - yf);
    c.fillStyle = '#4b555a'; c.beginPath(); c.moveTo(x1, yf); c.lineTo(x1 + sk, yb); c.lineTo(x1 + sk, B4 - (yf - yb)); c.lineTo(x1, B4); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(40,48,52,0.9)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x0 + sk / 2, SEAM); c.lineTo(x1 + sk / 2, SEAM); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(x0 + sk, yb, x1 - x0, 1.5);
    c.restore();
  }
  function bead(c, xa, xb, y, shiny, tipX) {
    if (xb <= xa) return;
    c.save(); c.lineCap = 'round';
    const g = c.createLinearGradient(xa, 0, Math.max(xa + 1, xb), 0);
    if (shiny) { g.addColorStop(0, '#c9d3d8'); g.addColorStop(Math.max(0, 1 - 60 / Math.max(60, xb - xa)), '#dfe7ea'); g.addColorStop(1, tipX != null ? '#ff8a3a' : '#c9d3d8'); }
    else { g.addColorStop(0, '#2a2522'); g.addColorStop(0.5, '#3b2f28'); g.addColorStop(1, '#1f1b19'); }
    c.strokeStyle = shiny ? '#6f7a80' : '#14110f'; c.lineWidth = 12; c.beginPath(); c.moveTo(xa, y); c.lineTo(xb, y); c.stroke();
    c.strokeStyle = g; c.lineWidth = 9; c.beginPath(); c.moveTo(xa, y); c.lineTo(xb, y); c.stroke();
    /* 魚鱗紋 */
    c.strokeStyle = shiny ? 'rgba(255,255,255,0.55)' : 'rgba(120,80,60,0.5)'; c.lineWidth = 1.2;
    for (let x = xa + 4; x < xb - 3; x += 6) { c.beginPath(); c.arc(x, y + 1, 4, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); }
    if (!shiny) { c.fillStyle = 'rgba(70,90,120,0.6)'; for (let x = xa; x < xb; x += 9) { c.beginPath(); c.arc(x + 3, y - 4 + (x % 3), 2.4, 0, TAU); c.fill(); } }
    c.restore();
  }
  function torch(c, tx, ty) {
    const [ax, ay] = AXIS, nx = -ay, ny = ax;
    const P = (d, o) => [tx + ax * d + nx * o, ty + ay * d + ny * o];
    c.save(); c.lineJoin = 'round';
    /* 鎢棒 */
    c.strokeStyle = '#d7dde0'; c.lineWidth = 3; c.beginPath(); c.moveTo(tx, ty); c.lineTo(...P(14, 0)); c.stroke();
    /* 陶瓷噴嘴（粉紅陶土色） */
    const nz = [P(10, -12), P(10, 12), P(46, 15), P(46, -15)];
    c.fillStyle = '#e8b9a6'; c.beginPath(); nz.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
    c.strokeStyle = '#9c6f5e'; c.lineWidth = 1.4; c.stroke();
    /* 槍身與握把 */
    const bd = [P(46, -17), P(46, 17), P(120, 15), P(120, -15)];
    c.fillStyle = '#2f3437'; c.beginPath(); bd.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.18)'; c.lineWidth = 3; c.beginPath(); c.moveTo(...P(52, -9)); c.lineTo(...P(116, -9)); c.stroke();
    const cap = [P(120, -12), P(120, 12), P(150, 9), P(150, -9)];
    c.fillStyle = '#3d4447'; c.beginPath(); cap.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill();
    c.restore();
    return P(150, 0);
  }
  function step4(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: B4 });
    plates(c);
    const go = seg(u, 1.4, 12.0), tx = lerp(230, 480, go), arcOn = u > 1.0 ? 1 : 0, ty = SEAM - 12;
    /* 焊道：有氬氣保護＝光亮 */
    bead(c, 230, tx - 6, SEAM, true, tx);
    /* 氬氣鋼瓶與管子 */
    const cyX = 46;
    c.save();
    const cg = c.createLinearGradient(cyX - 22, 0, cyX + 22, 0); cg.addColorStop(0, '#5a5f8a'); cg.addColorStop(0.4, '#8c90c4'); cg.addColorStop(1, '#45496e');
    c.fillStyle = cg; W5.rr(c, cyX - 22, 200, 44, B4 - 200, 18); c.fill();
    c.fillStyle = '#9aa8ad'; c.fillRect(cyX - 7, 184, 14, 18); c.fillStyle = '#5d6b70'; c.fillRect(cyX - 12, 178, 24, 8);
    c.restore();
    T(c, 1, 'Ar', cyX, 300, WHITE, 22, 'center', true);
    const tail = torch(c, tx, ty);
    /* 軟管：從鋼瓶閥門右側的出口水平接出，另一端沿焊槍軸線接進槍尾；兩端切線連續，控制點長度隨距離縮放，焊槍靠近鋼瓶時也不打結 */
    const OUT = [cyX + 18, 192], dH = Math.hypot(tail[0] - OUT[0], tail[1] - OUT[1]), kH = dH * 0.38;
    c.save(); c.fillStyle = '#9aa8ad'; c.fillRect(cyX + 6, 188, 14, 8); c.restore();
    c.save(); c.strokeStyle = '#26292b'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(OUT[0], OUT[1]); c.bezierCurveTo(OUT[0] + kH, OUT[1] + kH * 0.15, tail[0] + AXIS[0] * kH, tail[1] + AXIS[1] * kH, tail[0], tail[1]); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.15)'; c.lineWidth = 2; c.stroke(); c.restore();
    /* 氬氣罩：從噴嘴口往下罩住熔池 */
    const sa = E(u, 0.4, 1.0);
    const mx = tx + AXIS[0] * 46, my = ty + AXIS[1] * 46;
    if (sa > 0.02) {
      c.save(); c.globalAlpha *= sa;
      const sg = c.createLinearGradient(0, my, 0, SEAM);
      sg.addColorStop(0, 'rgba(181,156,255,0.35)'); sg.addColorStop(1, 'rgba(181,156,255,0.18)');
      c.fillStyle = sg; c.beginPath(); c.moveTo(mx - 15, my + 4); c.quadraticCurveTo(tx - 50, SEAM - 30, tx - 64, SEAM + 6); c.lineTo(tx + 64, SEAM + 6); c.quadraticCurveTo(tx + 50, SEAM - 30, mx + 15, my + 4); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(200,180,255,0.6)'; c.lineWidth = 1.5; c.setLineDash([5, 5]); c.stroke(); c.setLineDash([]);
      /* Ar 原子往下、往外流 */
      /* Ar：單一原子，左右各 2 顆、同側相位差 1/2、兩側再錯開 1/4；起點分在噴嘴口兩側，彼此至少隔一顆原子直徑 */
      for (let i = 0; i < 4; i++) {
        const sd = i % 2 ? 1 : -1, j = i >> 1, k = frac(t * 0.7 + j / 2 + (sd > 0 ? 0.25 : 0)), lane = [0.62, 0.9][j] * sd;
        const x = lerp(mx + lane * 20, tx + lane * 62, k), y = lerp(my + 8, SEAM - 4, k);
        noble(c, x, y, 'Ar', 5, 1 - k * 0.6);
      }
      c.restore();
    }
    /* 電弧＋熔池 */
    if (arcOn) {
      const fl = 0.85 + 0.15 * Math.sin(t * 40);
      W5.glow(c, tx, SEAM - 4, 70 * fl, '#cfe8ff', 0.75);
      W5.glow(c, tx, SEAM, 26, '#ff9a3a', 0.9);
      c.save(); c.fillStyle = '#ffd27a'; ell(c, tx, SEAM, 9, 4); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx + Math.sin(t * 50) * 2, (ty + SEAM) / 2); c.lineTo(tx, SEAM - 2); c.stroke(); c.restore();
    }
    /* 空氣分子（O₂、N₂）想靠近，被氬氣罩擋開 */
    const ma = E(u, 2.2, 2.8);
    if (ma > 0.02) {
      /* 3 個雙原子分子，各走自己的方向（避開左上方的焊槍）：只沿著方向一進一退，彼此距離遠大於一顆原子直徑 */
      /* 角度、距離範圍都避開左邊的鋼瓶、右邊的說明框與焊槍本身 */
      [[-150, 'O', 100, 128], [-80, 'N', 140, 170], [-45, 'O', 100, 124]].forEach(([deg, el, d0, d1], i) => {
        const an = deg * Math.PI / 180, tri = Math.abs(frac(t * (0.32 + 0.08 * i) + i * 0.37) * 2 - 1);
        const d = lerp(d0, d1, tri), x = tx + Math.cos(an) * d * 1.1, y = SEAM - 10 + Math.sin(an) * d * 0.95;
        o2(c, x, y, t * (0.8 + 0.3 * i) + i, ma, el);
      });
    }
    T(c, E(u, 0.3, 0.9), L('焊槍', 'Torch'), tail[0] - 14, tail[1] - 16, WHITE, 22, 'right', false, 120);
    T(c, sa, L('氬氣 Ar', 'Argon Ar'), Math.min(tx + 70, 508), SEAM - 24, AR, 22, 'left', false, 104);   /* 不碰右邊的說明框（x 626） */
    T(c, E(u, 2.8, 3.4), L('空氣（O₂、N₂）被擋在外面', 'Air (O₂, N₂) is kept out'), 330, 112, CORAL, 22, 'center', false, 420);
    /* 右上：焊道比一比 */
    const ca = E(u, 6.0, 6.6), CX = 626, CW = 316;
    C3.panel(c, CX, 84, CW, 214, { a: ca, bg: 'rgba(11,26,21,0.94)', col: 'rgba(246,243,234,0.35)' });
    T(c, ca, L('焊道比一比', 'Compare the welds'), CX + CW / 2, 110, YEL, 24, 'center', false, CW - 20);
    if (ca > 0.02) {
      c.save(); c.globalAlpha *= ca;
      c.fillStyle = '#7d8a90'; c.fillRect(CX + 20, 146, CW - 40, 26); c.fillRect(CX + 20, 226, CW - 40, 26);
      bead(c, CX + 30, CX + CW - 30, 159, true); bead(c, CX + 30, CX + CW - 30, 239, false);
      c.restore();
    }
    T(c, ca, L('有氬氣：光亮', 'With argon: shiny'), CX + CW / 2, 196, GOOD, 22, 'center', false, CW - 24);
    T(c, E(u, 6.8, 7.4), L('沒有保護氣：變黑氧化', 'No shield: black, oxidized'), CX + CW / 2, 276, CORAL, 22, 'center', false, CW - 24);
    /* 右下：燈泡 */
    const la = E(u, 9.0, 9.6);
    C3.panel(c, CX, 310, CW, 120, { a: la, bg: 'rgba(11,26,21,0.94)', col: 'rgba(181,156,255,0.55)' });
    if (la > 0.02) {
      c.save(); c.globalAlpha *= la;
      const bx = CX + 52, by = 358;
      W5.glow(c, bx, by, 40, '#ffe8a0', 0.5);
      c.fillStyle = 'rgba(181,156,255,0.22)'; c.beginPath(); c.arc(bx, by, 28, Math.PI * 0.78, Math.PI * 2.22); c.lineTo(bx + 12, by + 40); c.lineTo(bx - 12, by + 40); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(230,245,255,0.9)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#9aa8ad'; c.fillRect(bx - 12, by + 40, 24, 16);
      c.strokeStyle = '#ffd27a'; c.lineWidth = 2; c.beginPath(); c.moveTo(bx - 8, by + 38); c.lineTo(bx - 8, by + 2);
      for (let i = 0; i < 5; i++) c.lineTo(bx - 6 + i * 3.2, by + (i % 2 ? 6 : -2));
      c.lineTo(bx + 8, by + 2); c.lineTo(bx + 8, by + 38); c.stroke();
      c.restore();
    }
    T(c, la, L('燈泡裡填氬氣', 'Bulbs hold argon'), CX + 104, 346, AR, 22, 'left', false, CW - 116);
    T(c, la, L('保護燈絲', 'to guard the filament'), CX + 104, 384, WHITE, 22, 'left', false, CW - 116);
    P(c, E(u, 12.2, 12.8), L('氬氣把空氣隔開，高溫金屬不氧化', 'Argon keeps air away: hot metal won’t oxidize'), 330, 466, AR, 22, 'center', false, 580);
    caption(c, E(u, 13.6, 14.2), L('氬氣很安定：焊接時當保護氣體，也填在燈泡裡', 'Stable argon shields welds and fills light bulbs'), YEL);
  }

  /* ══════════════ 第 5 步：整理 ══════════════ */
  const TB = { x: 40, y: 84, c0: 168, c1: 244, hh: 52, r1: 104, r2: 64, r3: 72 };
  function miniBalloon(c, x, y) {
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y + 26); c.quadraticCurveTo(x + 6, y + 36, x, y + 44); c.stroke();
    const g = c.createRadialGradient(x - 6, y - 8, 2, x, y, 26); g.addColorStop(0, '#e0f2fe'); g.addColorStop(0.5, '#93c5fd'); g.addColorStop(1, '#4b6a8c');
    c.fillStyle = g; ell(c, x, y, 20, 26); c.fill(); c.restore();
  }
  function step5(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c);
    const x0 = TB.x, x1 = x0 + TB.c0, xs = [x1, x1 + TB.c1, x1 + 2 * TB.c1, x1 + 3 * TB.c1], yH = TB.y, y1 = yH + TB.hh, y2 = y1 + TB.r1, y3 = y2 + TB.r2, y4 = y3 + TB.r3;
    const ah = E(u, 0, 0.6);
    C3.panel(c, x0, yH, xs[3] - x0, y4 - yH, { a: ah, bg: 'rgba(16,37,30,0.94)', col: 'rgba(246,243,234,0.35)', r: 12 });
    c.save(); c.globalAlpha *= ah;
    [HE, NE, AR].forEach((col, i) => { c.fillStyle = W5.rgba(col, 0.09); c.fillRect(xs[i], yH + 2, TB.c1, y4 - yH - 4); });
    c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 1.5; c.beginPath();
    xs.slice(0, 3).forEach(x => { c.moveTo(x, yH + 6); c.lineTo(x, y4 - 6); });
    [y1, y2, y3].forEach(y => { c.moveTo(x0 + 8, y); c.lineTo(xs[3] - 8, y); });
    c.stroke(); c.restore();
    const names = [['氦 He', 'Helium He'], ['氖 Ne', 'Neon Ne'], ['氬 Ar', 'Argon Ar']], cols = [HE, NE, AR], els = ['He', 'Ne', 'Ar'];
    names.forEach((n, i) => T(c, ah, L(n[0], n[1]), xs[i] + TB.c1 / 2, yH + TB.hh / 2, cols[i], 24, 'center', false, TB.c1 - 16));
    const ra = [E(u, 0.8, 1.4), E(u, 2.6, 3.2), E(u, 4.4, 5.0)];
    T(c, ra[0], L('粒子', 'Particle'), x0 + TB.c0 / 2, y1 + TB.r1 / 2, YEL, 22, 'center', false, TB.c0 - 16);
    T(c, ra[1], L('性質', 'Property'), x0 + TB.c0 / 2, y2 + TB.r2 / 2, YEL, 22, 'center', false, TB.c0 - 16);
    T(c, ra[2], L('用途', 'Uses'), x0 + TB.c0 / 2, y3 + TB.r3 / 2, YEL, 22, 'center', false, TB.c0 - 16);
    const uses = [['氣球、飛船', 'Balloons, airships'], ['霓虹燈', 'Neon signs'], ['焊接、燈泡', 'Welding, bulbs']];
    els.forEach((el, i) => {
      const cx = xs[i] + TB.c1 / 2, r = [16, 19, 22][i];
      if (ra[0] > 0.02) {
        const j = C3.jig(i * 3 + 1, t, 3);
        noble(c, cx - 66 + j.x, y1 + TB.r1 / 2 + j.y, el, r, ra[0]);
      }
      T(c, ra[0], L('單一原子', 'single atom'), cx + 32, y1 + TB.r1 / 2, WHITE, 22, 'center', false, 140);
      T(c, ra[1], L('很安定', 'very stable'), cx, y2 + TB.r2 / 2, GOOD, 22, 'center', false, TB.c1 - 20);
      const ux = cx + 28, uy = y3 + TB.r3 / 2;
      T(c, ra[2], L(uses[i][0], uses[i][1]), ux, uy, WHITE, 22, 'center', false, TB.c1 - 70);
      if (ra[2] > 0.02) {
        c.save(); c.globalAlpha *= ra[2];
        const ix = xs[i] + 30;
        if (i === 0) miniBalloon(c, ix, uy - 10);
        else if (i === 1) {
          c.lineCap = 'round'; c.lineJoin = 'round';
          const zig = () => { c.beginPath(); c.moveTo(ix - 14, uy + 14); c.lineTo(ix - 14, uy - 14); c.lineTo(ix + 10, uy + 14); c.lineTo(ix + 10, uy - 14); };
          c.globalAlpha *= 0.35; c.strokeStyle = '#ff5a2a'; c.lineWidth = 14; zig(); c.stroke();
          c.globalAlpha /= 0.35; c.strokeStyle = '#ff9a6a'; c.lineWidth = 5; zig(); c.stroke();
        } else {
          W5.glow(c, ix, uy - 4, 26, '#ffe8a0', 0.5);
          c.strokeStyle = 'rgba(230,245,255,0.9)'; c.lineWidth = 2; c.beginPath(); c.arc(ix, uy - 6, 13, Math.PI * 0.75, Math.PI * 2.25); c.lineTo(ix + 6, uy + 14); c.lineTo(ix - 6, uy + 14); c.closePath(); c.stroke();
          c.fillStyle = '#9aa8ad'; c.fillRect(ix - 6, uy + 14, 12, 7);
        }
        c.restore();
      }
    });
    P(c, E(u, 6.4, 7.0), L('不容易和其他物質反應', 'They hardly react with anything'), 480, 452, GOOD, 22, 'center', false, 600);
    caption(c, E(u, 8.0, 8.6), L('惰性氣體很安定，各有用途：氦—氣球，氖—霓虹燈，氬—焊接與燈泡', 'Stable noble gases: He for balloons, Ne for signs, Ar for welding and bulbs'), YEL, 506);
  }

  function draw(c, s) {
    const n = s.n;
    if (n === 1) step1(c, s);
    else if (n === 2) step2(c, s);
    else if (n === 3) step3(c, s);
    else if (n === 4) step4(c, s);
    else step5(c, s);
    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('noble', { canvas: 'cvs-noble', steps: STEPS, draw });
})();
