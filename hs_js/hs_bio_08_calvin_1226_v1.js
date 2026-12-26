/* hs_bio_08 ｜ 第 5 支動畫：卡爾文循環與限制因子
   第 1～3 步是同一個循環（一輪固定 3 個 CO₂），每顆灰白球＝1 個碳，全程 15＋3＝18＝15＋3；空心圈＝原本的位置。
   第 4、5 步是曲線圖：同一條「光照—速率」函式算出來的，不是手畫。 */
(() => {
  'use strict';
  if (!window.W5) return;
  const { COL, TAU, ease, lerp, seg, rgba, rr, label, pill, ball, glow, arrow, font } = W5;
  const PI = Math.PI, INK = '#12302a', CC = '#c9d6cf', isEN = () => tr('z', 'e') === 'e';
  const E = (u, a, b) => ease(seg(u, a, b));
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  const hx = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16).padStart(2, '0')).join('');
  const glyph = (c, t, x, y, size, col) => { c.save(); c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col || INK; c.fillText(t, x, y); c.restore(); };
  const OLT = hx(COL.red, COL.white, 0.35), LEAF = hx(COL.green, COL.panel, 0.2);

  /* ── 零件 ── */
  const R = 13, G = 26, ROW = 31;
  const carbon = (c, x, y) => { ball(c, x, y, R, CC); glyph(c, 'C', x, y + 1, 20); };
  const ring = (c, x, y) => { c.save(); c.strokeStyle = rgba(CC, 0.4); c.lineWidth = 2; c.setLineDash([4, 5]); c.beginPath(); c.arc(x, y, R - 1, 0, TAU); c.stroke(); c.restore(); };
  function tok(c, t, x, y, col, e) { pill(c, t, x, y, col, 22); if (e) for (const s of [-10, 10]) { glow(c, x + s, y - 20, 17, COL.electron, 0.5); ball(c, x + s, y - 20, 8, COL.electron); c.save(); c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x + s - 4, y - 20); c.lineTo(x + s + 4, y - 20); c.stroke(); c.restore(); } }
  /* 位置：A＝3 個五碳（5×3）、M＝酵素上的 6 碳（6×3）、B／C＝6 個三碳（兩欄三列） */
  const AX = 142, AY = 285, MX = 420, MY = 205, BX = 690, BY = 181, CY = 388, NX = 430, NY = 396;
  const pA = (r, i) => [AX + (i - 2) * G, AY + (r - 1) * ROW], pM = (r, i) => [MX + (i - 2.5) * G, MY + (r - 1) * ROW], pN = (r, i) => [NX + (i - 2) * G, NY + (r - 1) * ROW];
  const p3 = (y0, m, i) => [BX + (m % 2 ? 1 : -1) * 48 + (i - 1) * G, y0 + ((m >> 1) - 1) * ROW];
  const mixP = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const put = (c, p) => carbon(c, p[0], p[1]), hole = (c, p) => ring(c, p[0], p[1]);
  function track(c, on) {                                              /* 循環的四段路；on＝正在走的那一段 */
    const seg4 = [[[218, 238], [240, 194], [292, 192]], [[534, 196], [560, 186], [584, 184]], [[BX, 236], [BX, 286], [BX, 328]], [[596, 392], [560, 396], [518, 396]], [[338, 392], [230, 392], [AX + 24, 338]]];
    seg4.forEach((p, i) => { const col = on.includes(i) ? COL.yellow : hx(COL.dim, COL.panel, 0.35); c.save(); c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(p[0][0], p[0][1]); c.quadraticCurveTo(p[1][0], p[1][1], p[2][0], p[2][1]); c.stroke(); c.restore(); const d = Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) || 1; arrow(c, p[2][0], p[2][1], p[2][0] + (p[2][0] - p[1][0]) / d * 12, p[2][1] + (p[2][1] - p[1][1]) / d * 12, col, 5, 18); });
  }
  function rubisco(c, hot) {
    if (hot > 0) glow(c, MX, MY, 150, COL.yellow, 0.4 * hot);
    const g = c.createLinearGradient(MX - 100, MY - 70, MX + 100, MY + 70); g.addColorStop(0, hx(COL.teal, COL.panel, 0.4)); g.addColorStop(1, hx(COL.teal, COL.deep, 0.65));
    c.save(); rr(c, MX - 106, MY - 58, 212, 116, 44); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = hx(COL.teal, COL.white, 0.25); c.stroke(); c.restore();
  }
  function base(c, on, hot, a) {
    c.fillStyle = rgba(COL.green, 0.05); c.fillRect(0, 56, 960, 434);
    label(c, tr('葉綠體的基質', 'Stroma of the chloroplast'), 24, 82, COL.white, 24, 'left'); track(c, on); rubisco(c, hot);
    label(c, 'RuBisCO', MX, MY + 78, COL.teal, 24); label(c, tr('RuBP（5 個碳）', 'RuBP (5 C)'), isEN() ? 100 : 122, 212, COL.white, 24);
    label(c, tr('卡爾文循環', 'Calvin cycle'), MX, 326, COL.yellow, 26);
  }
  const ledger = (c, a, z, e) => fade(c, a, () => label(c, tr(z, e), 936, 82, CC, 24, 'right'));
  const nameB = (c, a) => fade(c, a, () => label(c, tr('三碳酸 6 個', '6 three-carbon acids'), BX, 115, COL.white, 24));
  const nameC = (c, a) => fade(c, a, () => label(c, tr('三碳糖 6 個', '6 G3P (3-C sugar)'), BX, 452, COL.yellow, 24));
  const each = f => { for (let m = 0; m < 6; m++) for (let i = 0; i < 3; i++) f(m, i); };

  /* ── 第 1 步：固定 CO₂ ── */
  function step1(c, u) {
    const a = E(u, 1.2, 2.6), j = E(u, 2.8, 3.8), hot = Math.sin(PI * seg(u, 3.4, 5)), sp = E(u, 4.9, 6.6);
    base(c, u > 1 && u < 2.8 ? [0] : u > 4.7 && u < 6.8 ? [1] : [], hot); ledger(c, seg(u, 6.6, 7), '碳：15 + 3 → 18', 'Carbon: 15 + 3 → 18');
    if (a > 0) for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) hole(c, pA(r, i));
    /* 第 r 列的 6 顆 → 兩個三碳：左三顆去左欄、右三顆去右欄 */
    const at = (r, i) => { const s = i < 5 ? mixP(pA(r, i), pM(r, i), a) : null, t = p3(BY, r * 2 + (i > 2 ? 1 : 0), i % 3); return sp > 0 ? mixP(pM(r, i), t, sp) : s; };
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) put(c, at(r, i));
    for (let r = 0; r < 3; r++) {                                      /* CO₂：從右上依序進來 */
      const h = [360 + r * 92, 116], v = [MX + 128, MY + (r - 1) * ROW], q = E(u, 2.8 + (2 - r) * 0.12, 3.3 + (2 - r) * 0.12), w = E(u, 3.3 + (2 - r) * 0.12, 3.9 + (2 - r) * 0.12), p = sp > 0 ? at(r, 5) : mixP(mixP(h, v, q), pM(r, 5), w), k = 1 - w;
      fade(c, k, () => { for (const s of [-1, 1]) { ball(c, p[0] + s * 21, p[1], 11, COL.red); glyph(c, 'O', p[0] + s * 21, p[1] + 1, 20, COL.white); } }); put(c, p);
    }
    fade(c, seg(u, 0.4, 0.8) * (1 - seg(u, 2.6, 2.9)), () => label(c, '3 CO₂', 638, 116, OLT, 26));
    fade(c, seg(u, 0.2, 0.6), () => label(c, tr('3 個', '× 3'), 98, 354, COL.white, 24)); nameB(c, seg(u, 6.4, 6.8));
    fade(c, seg(u, 7, 7.4), () => pill(c, tr('3 個五碳＋3 CO₂ → 6 個三碳', '3 RuBP + 3 CO₂ → 6 (3 C each)'), 700, 452, COL.yellow, 24));
    fade(c, seg(u, 4, 4.4) * (1 - seg(u, 4.9, 5.2)), () => label(c, tr('CO₂ 接上 RuBP', 'CO₂ joins RuBP'), MX, 122, COL.white, 24));
  }

  /* ── 第 2 步：還原成糖 ── */
  function step2(c, u) {
    const mv = E(u, 3.1, 5.4), hot = Math.sin(PI * seg(u, 2.4, 5)); base(c, u > 2.6 && u < 5.6 ? [2] : [], 0); nameB(c, 1);
    ledger(c, seg(u, 5.6, 6), '碳：18 → 18', 'Carbon: 18 → 18'); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) hole(c, pA(r, i));
    if (hot > 0) glow(c, BX, 278, 120, COL.yellow, 0.45 * hot);
    if (mv > 0) each((m, i) => hole(c, p3(BY, m, i))); each((m, i) => { const d = E(u, 3.1 + (m >> 1 ? 0 : 0) + (2 - (m >> 1)) * 0.35, 4.7 + (2 - (m >> 1)) * 0.35); put(c, mixP(p3(BY, m, i), p3(CY, m, i), d)); });
    /* 6 ATP、6 NADPH 由光反應送來，用完變回 ADP、NADP⁺ */
    const inn = E(u, 0.7, 2.2), back = E(u, 5.2, 6.6), used = u > 3.7;
    [['6 ATP', '6 ADP', COL.yellow, 0], ['6 NADPH', '6 NADP⁺', COL.green, 1]].forEach(([p, q, col, k]) => { const x = lerp(lerp(886, 850, inn), 868, back), y = lerp(250 + k * 56, 380 + k * 52, back); fade(c, seg(u, 0.6, 0.9), () => { if (!used) glow(c, x, y, 60, col, 0.25); tok(c, used ? q : p, x, y, used ? COL.dim : col, k && !used); }); });
    fade(c, seg(u, 1.4, 1.8), () => label(c, tr('光反應送來', 'Light reactions'), isEN() ? 860 : 850, 208, COL.white, isEN() ? 22 : 24));
    fade(c, seg(u, 6.4, 6.8), () => label(c, tr('回去再用', 'Sent back'), 868, 470, COL.white, 24)); nameC(c, seg(u, 5.6, 6));
    if (back > 0.8) fade(c, seg(back, 0.8, 1), () => { fade(c, 0.55, () => { tok(c, '6 ATP', 850, 250, COL.yellow); tok(c, '6 NADPH', 850, 306, COL.green); }); });
  }

  /* ── 第 3 步：再生 RuBP ── */
  const REGEN = (() => { const L = []; for (let m = 0; m < 5; m++) for (let i = 0; i < 3; i++) L.push([m, i]); return L; })();
  function step3(c, u) {
    const out = E(u, 0.6, 2), g = E(u, 2.2, 3.8), h = Math.sin(PI * seg(u, 3.8, 5.2)), hm = E(u, 5, 6.6);
    base(c, u > 2 && u < 4 ? [3] : u > 4.8 && u < 6.8 ? [4] : u > 7.4 ? [0, 1, 2, 3, 4] : [], 0); each((m, i) => { hole(c, p3(BY, m, i)); if (u > 0.6) hole(c, p3(CY, m, i)); });
    nameB(c, 1); fade(c, 1, () => nameC(c, 1)); for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) hole(c, pA(r, i));
    ledger(c, seg(u, 6.6, 7), '碳：18 → 3 + 15', 'Carbon: 18 → 3 + 15');
    if (h > 0) glow(c, NX, NY, 130, COL.yellow, 0.45 * h);
    /* 5 個三碳（15 個碳）重排成 3 個五碳 */
    REGEN.forEach(([m, i], n) => { const s = p3(CY, m, i), q = pN((n / 5) | 0, n % 5), t = pA((n / 5) | 0, n % 5), k = E(u, 2.2 + (n % 5) * 0.05, 3.6 + (n % 5) * 0.05); put(c, hm > 0 ? mixP(q, t, hm) : mixP(s, q, k)); });
    if (out > 0.9) glow(c, 874, 352, 70, COL.yellow, 0.35 * seg(out, 0.9, 1));
    for (let i = 0; i < 3; i++) { const q = p3(CY, 5, i); put(c, [lerp(q[0], 874 + (i - 1) * G, E(u, 0.6, 1.5)), lerp(q[1], 352, E(u, 1.2, 2))]); }
    fade(c, seg(u, 1.7, 2.1), () => { label(c, tr('1 個離開', '1 leaves'), 874, 308, COL.yellow, 24); label(c, tr('去做葡萄糖', 'for glucose'), 874, 392, COL.white, 24); });
    const e = E(u, 3, 3.9), used = u > 4.5; fade(c, seg(u, 2.9, 3.2), () => tok(c, used ? '3 ADP' : '3 ATP', lerp(222, 272, e) - (used ? 20 * E(u, 4.8, 5.4) : 0), 452, used ? COL.dim : COL.yellow));
    fade(c, seg(u, 3.6, 4), () => label(c, tr('5 個三碳 → 3 個五碳', '5 × 3 C → 3 × 5 C'), 440, 456, COL.white, 24));
    fade(c, seg(u, 7.2, 7.6), () => pill(c, tr('兩輪 → 1 個葡萄糖', '2 rounds → glucose'), 828, 252, COL.yellow, isEN() ? 22 : 24));
  }

  /* ── 光照—速率曲線：a·I 與上限 P 之間平滑轉折 ── */
  const curveF = (I, P, a, th) => { const s = a * I + P; return (s - Math.sqrt(s * s - 4 * th * a * I * P)) / (2 * th); };
  function plot(c, fx, fy, F, to, col, w, dash) { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); const n = 160; for (let i = 0; i <= n; i++) { const I = to[0] + (to[1] - to[0]) * i / n, x = fx(I), y = fy(F(I)); i ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.restore(); }
  const dashed = (c, x0, y0, x1, y1, col) => { c.save(); c.strokeStyle = col; c.lineWidth = 2.5; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); };
  function sun(c, x, y, r, k) { glow(c, x, y, r * (1.6 + 1.4 * k), COL.yellow, 0.25 + 0.5 * k); c.save(); c.strokeStyle = hx(COL.panel, COL.yellow, 0.3 + 0.7 * k); c.fillStyle = c.strokeStyle; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r * 0.55, 0, TAU); c.fill(); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * TAU / 8, m = r * (0.8 + 0.35 * k); c.moveTo(x + r * 0.75 * Math.cos(a), y + r * 0.75 * Math.sin(a)); c.lineTo(x + m * Math.cos(a), y + m * Math.sin(a)); } c.stroke(); c.restore(); }

  /* ── 第 4 步：限制因子 ── */
  const X4 = I => lerp(110, 770, I), Y4 = v => lerp(430, 116, v), LOW = I => curveF(I, 0.42, 1.65, 0.975), HIGH = I => curveF(I, 0.84, 1.65, 0.975), K1 = 0.42 / 1.65, K2 = 0.84 / 1.65;
  function step4(c, u) {
    const a = 0.98 * seg(u, 0.5, 2.8), b = 0.98 * seg(u, 4.9, 7), CO = COL.orange;
    arrow(c, 110, 431, 110, 88, COL.dim, 3, 12); arrow(c, 109, 430, 808, 430, COL.dim, 3, 12); label(c, tr('光合作用速率', 'Rate of photosynthesis'), 24, 72, COL.white, 24, 'left'); label(c, tr('光照強度', 'Light intensity'), 440, 466, COL.white, 24); sun(c, 140, 464, 13, 0.1); sun(c, 760, 462, 15, 1);
    const two = (F, k, end) => { if (end <= 0) return; plot(c, X4, Y4, F, [0, Math.min(end, k)], COL.yellow, 7); if (end > k) plot(c, X4, Y4, F, [k, end], CO, 7); ball(c, X4(end), Y4(F(end)), 10, end > k ? CO : COL.yellow); };
    if (b > 0) two(HIGH, K2, b); two(LOW, K1, a);
    if (a > K1) { dashed(c, X4(K1), Y4(LOW(K1)), X4(K1), 430, COL.dim); } if (b > K2) dashed(c, X4(K2), Y4(HIGH(K2)), X4(K2), Y4(LOW(K2)) - 8, COL.dim);
    fade(c, seg(u, 1.2, 1.6), () => { label(c, tr('缺光', 'Light limits'), isEN() ? 126 : 146, 222, COL.yellow, 26, 'left'); label(c, tr('加光就變快', 'more light helps'), isEN() ? 126 : 146, 254, COL.white, isEN() ? 20 : 22, 'left'); });
    fade(c, seg(u, 2.9, 3.3), () => { label(c, tr('缺 CO₂', 'CO₂ limits'), 520, 340, CO, 26); label(c, tr('再加光也沒用', 'more light does not help'), 520, 374, COL.white, 24); label(c, tr('CO₂ 少', 'Low CO₂'), 776, Y4(LOW(1)), CO, 26, 'left'); });
    fade(c, seg(u, 4.2, 4.6), () => { arrow(c, 868, Y4(LOW(1)) - 26, 868, lerp(Y4(LOW(1)) - 40, Y4(HIGH(1)) + 26, E(u, 4.4, 6)), CO, 5, 16); });
    fade(c, seg(u, 7, 7.4), () => { label(c, tr('CO₂ 多', 'High CO₂'), 776, Y4(HIGH(1)), CO, 26, 'left'); label(c, tr('上限變高', 'Higher ceiling'), 620, Y4(HIGH(0.8)) - 32, COL.white, 24); });
  }

  /* ── 第 5 步：光補償點與光飽和點 ── */
  const RS = 0.2, NET = I => curveF(I, 1.0, 2.05, 0.988) - RS, X5 = I => lerp(150, 850, I), Y5 = v => lerp(314, 114, v / 0.8), IC = (() => { let I = 0; while (NET(I) < 0) I += 0.0005; return I; })(), IS = 0.6;
  /* 小葉片：in 進、out 出（0～1 粗細） */
  function leaf(c, x, y, k, inn, out) {
    c.save(); c.translate(x, y); const g = c.createLinearGradient(-40, -18, 40, 18); g.addColorStop(0, hx(COL.green, COL.white, 0.25 * k)); g.addColorStop(1, hx(LEAF, COL.deep, 0.55 - 0.4 * k)); c.fillStyle = k > 0 ? g : hx(LEAF, COL.deep, 0.5);
    c.beginPath(); c.moveTo(-42, 0); c.quadraticCurveTo(-8, -34, 42, 0); c.quadraticCurveTo(-8, 34, -42, 0); c.fill(); c.strokeStyle = hx(COL.green, COL.white, 0.4); c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(-54, 0); c.lineTo(34, 0); c.stroke(); c.restore();
    if (inn) arrow(c, x - 108, y, x - 62, y, OLT, 3 + 5 * inn, 13 + 6 * inn);
    if (out) arrow(c, x + 50, y, x + 72 + 34 * out, y, COL.green, 3 + 9 * out, 13 + 14 * out);
  }
  function step5(c, u) {
    const f = u < 0.9 ? 0 : seg(u, 0.9, 5.8) * 0.98, zero = Y5(0);
    c.fillStyle = rgba(COL.red, 0.1); c.fillRect(150, zero, X5(IC) - 150, Y5(-RS) - zero + 6); fade(c, seg(f, IC, IC + 0.12), () => { c.fillStyle = rgba(COL.green, 0.1); c.fillRect(X5(IC), 108, 850 - X5(IC), zero - 108); });
    arrow(c, 150, Y5(-RS) + 14, 150, 88, COL.dim, 3, 12); arrow(c, 149, zero, 884, zero, COL.dim, 3, 12); label(c, tr('淨放出的 O₂', 'Net O₂ released'), 24, 72, COL.white, 24, 'left'); label(c, '0', 132, zero, COL.white, 24, 'right'); label(c, tr('光照強度', 'Light intensity'), 936, zero + 28, COL.white, 24, 'right'); label(c, tr('不照光', 'Dark'), 138, Y5(-RS), OLT, 22, 'right');
    if (f > 0) plot(c, X5, Y5, NET, [0, f], COL.green, 6);
    fade(c, seg(f, IC, IC + 0.03), () => { dashed(c, X5(IC), zero, X5(IC), 408, COL.dim); ball(c, X5(IC), zero, 10, COL.yellow); label(c, tr('光補償點', 'Compensation point'), X5(IC) + 18, zero + 28, COL.yellow, 26, 'left'); });
    fade(c, seg(f, IS, IS + 0.03), () => { dashed(c, X5(IS), Y5(NET(IS)), X5(IS), zero, COL.dim); dashed(c, X5(IS) + 0, zero, 744, 402, COL.dim); ball(c, X5(IS), Y5(NET(IS)), 10, COL.yellow); label(c, tr('光飽和點', 'Saturation point'), X5(IS) - 6, Y5(NET(IS)) - 30, COL.yellow, 26); });
    fade(c, seg(u, 5.8, 6.2), () => label(c, tr('再加光也不變', 'No further rise'), 760, Y5(NET(0.9)) + 32, COL.white, 24));
    ball(c, X5(f), Y5(NET(f)), 11, NET(f) < 0 ? OLT : COL.green);
    /* 三片葉子 */
    const cap = (x, z, e) => label(c, tr(z, e), x, 474, COL.white, 24), Y = 430;
    fade(c, seg(u, 0.3, 0.7), () => { leaf(c, 142, Y, 0, 0.45, 0); cap(130, '只吸收 O₂', 'O₂ in only'); });
    fade(c, seg(f, IC, IC + 0.05), () => { leaf(c, 440, Y, 0.5, 0.45, 0.45); cap(440, '吸收＝放出', 'in = out'); if (f > IC) { fade(c, 0.9, () => dashed(c, X5(IC), 408, 326, 424, COL.dim)); } });
    fade(c, seg(f, IS, IS + 0.05), () => { leaf(c, 758, Y, 1, 0.45, 1); cap(758, '放出多很多', 'much more out'); });
  }

  const HEAD = [['固定 CO₂：接到 RuBP 上', 'Fixing CO₂: it is joined to RuBP'], ['還原：變成三碳糖', 'Reduction: making a three-carbon sugar'], ['再生 RuBP，循環接回起點', 'RuBP is remade and the cycle closes'], ['最缺的那一項，決定速率', 'The scarcest factor sets the rate'], ['光補償點與光飽和點', 'Compensation and saturation points']];
  const KEY = [['RuBisCO 把 CO₂ 接到五碳的 RuBP，再分成兩個三碳', 'RuBisCO joins CO₂ to 5-carbon RuBP, which splits into two 3-carbon acids'], ['ATP 給能量、NADPH 給電子，把三碳酸變成三碳糖', 'ATP gives energy and NADPH gives electrons to turn acid into sugar'], ['6 個三碳糖：1 個離開，5 個變回 RuBP', 'Of 6 sugars, 1 leaves and 5 turn back into RuBP'], ['光不夠時加光有用；光夠了，就要加 CO₂', 'In dim light, add light; in bright light, add CO₂'], ['補償點：光合放出的 O₂＝呼吸用掉的 O₂', 'Compensation point: O₂ made = O₂ used in respiration']];
  const LEN = [9, 8.5, 9.5, 9, 8.5], STEPS = [step1, step2, step3, step4, step5];
  function page(c, n, u) { STEPS[n - 1](c, u); label(c, tr(...HEAD[n - 1]), 480, 34, COL.white, 28); label(c, tr(...KEY[n - 1]), 480, 513, COL.yellow, 25); }
  W5.register('calvin', {
    canvas: 'cvs-calvin', steps: LEN,
    draw(c, s) {
      const g = c.createRadialGradient(480, 250, 60, 480, 270, 620); g.addColorStop(0, '#17382d'); g.addColorStop(1, '#0c1e18'); const bg = () => { c.fillStyle = g; c.fillRect(0, 0, 960, 540); }; bg();
      if (s.n === 1) { fade(c, Math.max(0.02, seg(s.u, 0, 0.4)), () => page(c, 1, s.u)); return; }
      const a = seg(s.u, 0, 0.35); if (a < 1) page(c, s.n - 1, LEN[s.n - 2]);
      fade(c, a, () => { bg(); page(c, s.n, s.u); });
    }
  });
})();
