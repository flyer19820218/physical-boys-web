/* hs_bio_08 ｜ 第 4 支動畫：類囊體膜上的光反應（畫法與第 2 支 etc 一致）
   第 1 步由葉綠體放大到類囊體膜；第 2～5 步都在同一段膜上：上＝基質、下＝類囊體腔。
   顏色固定：電子藍、H⁺ 橘、ATP 黃、氧紅、NADPH 綠。數量照比例：2 H₂O → O₂＋4 H⁺＋4 e⁻；
   4 個電子經 b₆f 再送 8 個 H⁺ 進腔；葉綠體 ATP 合酶轉子 14 個位子，一圈 3 個 ATP（這裡走 10 格，做 2 個）。 */
(() => {
  'use strict';
  if (!window.W5) return;
  const { COL, TAU, ease, lerp, seg, hash, rgba, rr, label, pill, ball, glow, arrow, tw, font } = W5;
  const PI = Math.PI, INK = '#12302a', HP = COL.proton, EL = COL.electron, isEN = () => tr('z', 'e') === 'e';
  const E = (u, a, b) => ease(seg(u, a, b));
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  const hx = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16).padStart(2, '0')).join('');
  const glyph = (c, t, x, y, size, col) => { c.save(); c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col || INK; c.fillText(t, x, y); c.restore(); };
  function kf(t, K) { if (t <= K[0][0]) return [K[0][1], K[0][2]]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], e = E(t, a[0], b[0]); return [lerp(a[1], b[1], e), lerp(a[2], b[2], e)]; } const z = K[K.length - 1]; return [z[1], z[2]]; }

  const LIP = hx(COL.yellow, COL.dim, 0.62), CR = hx(COL.teal, COL.panel, 0.35), CF = hx(COL.dim, COL.teal, 0.3);
  const P2C = hx(COL.green, COL.panel, 0.5), P1C = hx(hx(COL.green, COL.yellow, 0.45), COL.panel, 0.5), BFC = hx(COL.pink, COL.panel, 0.4), VIO = hx(COL.teal, COL.pink, 0.5), OLT = hx(COL.red, COL.white, 0.35);

  /* ── 小零件 ── */
  function proton(c, x, y, a, r) { fade(c, a == null ? 1 : a, () => { ball(c, x, y, r || 17, HP); glyph(c, 'H⁺', x + 1, y + 1, 20); }); }
  function electron(c, x, y, a) { fade(c, a == null ? 1 : a, () => { glow(c, x, y, 20, EL, 0.55); ball(c, x, y, 9.5, EL); c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 4.5, y); c.lineTo(x + 4.5, y); c.stroke(); }); }
  function body(c, x0, y0, x1, y1, col, hot) {
    if (hot > 0) glow(c, (x0 + x1) / 2, (y0 + y1) / 2, 120, COL.yellow, 0.45 * hot);
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, hx(col, COL.white, 0.28)); g.addColorStop(0.45, col); g.addColorStop(1, hx(col, COL.deep, 0.42));
    c.save(); rr(c, x0, y0, x1 - x0, y1 - y0, 34); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = hx(col, COL.white, 0.5); c.stroke(); c.restore();
  }
  /* 光：一段波浪線，head 0→1 前進 */
  function wave(c, x0, y0, x1, y1, head, col, a) {
    if (head <= 0) return; const L = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / L, dy = (y1 - y0) / L, P = s => { const w = 6 * Math.sin(s / 5.2) * Math.min(1, s / 12, (L - s) / 14 + 0.05); return [x0 + dx * s - dy * w, y0 + dy * s + dx * w]; };
    fade(c, a == null ? 1 : a, () => { c.save(); c.strokeStyle = col; c.lineWidth = 4.5; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let s = 0; s <= L * head; s += 2) { const p = P(s); s ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); c.restore(); const h = L * head; arrow(c, x0 + dx * (h - 2), y0 + dy * (h - 2), x0 + dx * (h + 9), y0 + dy * (h + 9), col, 4, 15); });
  }

  /* ── 類囊體膜舞台 ── */
  const MT = 240, MB = 308, MID = 274, XA = 140, XB = 360, XC = 570, CX = 820, YC = 260;
  function lipids(c) {
    c.save(); c.lineCap = 'round'; c.fillStyle = rgba(LIP, 0.2); c.fillRect(0, MT, 960, MB - MT);
    for (let i = 0; i <= 56; i++) { const x = 4 + i * 17; for (const [y, d] of [[MT, 1], [MB, -1]]) { c.strokeStyle = rgba(LIP, 0.55); c.lineWidth = 2; c.beginPath(); for (const o of [-3, 3]) { c.moveTo(x + o, y + d * 6); c.lineTo(x + o, y + d * 31); } c.stroke(); ball(c, x, y, 7.5, LIP); } }
    c.restore();
  }
  const PIG = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const a = -PI / 2 + PI / 8 + i * TAU / 8; return [44 * Math.cos(a), 32 * Math.sin(a)]; });
  /* 光系統：外圈色素＋反應中心；lit＝亮起的色素（-1 沒有，8＝反應中心） */
  function photosystem(c, x, col, name, lit, hot) {
    body(c, x - 65, 212, x + 65, 344, col, hot);
    c.save(); c.strokeStyle = rgba(COL.white, 0.25); c.lineWidth = 2; PIG.forEach((p, i) => { const q = PIG[(i + 1) % 8]; c.beginPath(); c.moveTo(x + p[0], YC + p[1]); c.lineTo(x + q[0], YC + q[1]); c.stroke(); }); c.restore();
    PIG.forEach((p, i) => { const on = lit(i); if (on > 0) glow(c, x + p[0], YC + p[1], 26, COL.yellow, 0.95 * on); ball(c, x + p[0], YC + p[1], 9, on > 0.4 ? COL.yellow : COL.green); });
    const m = lit(8); if (m > 0) glow(c, x, YC, 46, COL.yellow, 0.95 * m); ball(c, x, YC, 13, m > 0.4 ? COL.yellow : hx(COL.green, COL.deep, 0.35)); c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 2.5; c.beginPath(); c.arc(x, YC, 14, 0, TAU); c.stroke(); c.restore();
    label(c, name, x, 326, COL.white, 26);
  }
  /* ATP 合酶：同 etc 的零件轉 180°（頭朝基質）；rot＝轉子角度 */
  function synthase(c, rot, on) {
    c.save(); c.translate(CX, MID); c.rotate(PI); c.lineCap = c.lineJoin = 'round';
    for (const [w, col] of [[13, hx(CF, COL.deep, 0.5)], [8, CF]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(72, 38); c.lineTo(72, 130); c.lineTo(36, 142); c.stroke(); }
    c.restore(); body(c, CX - 84, MID - 54, CX - 34, MID + 54, CF, 0);
    c.save(); c.translate(CX, MID); c.rotate(PI);
    c.strokeStyle = rgba(COL.deep, 0.75); c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(50, -46); c.lineTo(50, -12); c.moveTo(64, 14); c.lineTo(64, 46); c.stroke();
    const g = c.createLinearGradient(-9, 0, 9, 0); g.addColorStop(0, hx(CR, COL.deep, 0.4)); g.addColorStop(0.5, CR); g.addColorStop(1, hx(CR, COL.deep, 0.5)); c.fillStyle = g; rr(c, -9, 38, 18, 92, 6); c.fill();
    c.save(); c.beginPath(); c.rect(-9, 42, 18, 76); c.clip(); c.strokeStyle = hx(CR, COL.white, 0.65); c.lineWidth = 4; c.beginPath(); for (let k = -4; k < 7; k++) { const y = 38 + k * 26 + ((rot / TAU) * 26 * 3) % 26; c.moveTo(12, y); c.lineTo(-12, y + 14); } c.stroke(); c.restore();
    c.save(); rr(c, -35, -50, 70, 100, 16); c.fillStyle = hx(CR, COL.deep, 0.45); c.fill(); c.clip();
    for (let i = 0; i < 14; i++) { const a = rot + (i + 0.5) * TAU / 14, cs = Math.cos(a); if (cs <= 0.05) continue; const x = -30 * Math.sin(a); rr(c, x - 6.5 * cs, -48, 13 * cs, 96, 5); c.fillStyle = hx(CR, COL.white, 0.12 + 0.28 * cs); c.fill(); c.strokeStyle = hx(CR, COL.deep, 0.5); c.lineWidth = 1.5; c.stroke(); if (on) { c.save(); c.translate(x, 0); c.scale(Math.max(0.2, cs), 1); ball(c, 0, 0, 5.5, HP); c.restore(); } }
    c.restore(); rr(c, -35, -50, 70, 100, 16); c.strokeStyle = hx(CR, COL.white, 0.5); c.lineWidth = 2.5; c.stroke(); c.restore();
    for (const [x, y, k] of [[CX - 30, 128, 0.25], [CX + 30, 128, 0.25], [CX, 122, 0]]) { const q = c.createRadialGradient(x - 8, y - 16, 4, x, y, 40); q.addColorStop(0, hx(COL.yellow, COL.white, 0.35)); q.addColorStop(1, hx(hx(COL.yellow, COL.panel, 0.45), COL.deep, k)); c.fillStyle = q; c.beginPath(); c.ellipse(x, y, 22, 35, 0, 0, TAU); c.fill(); c.strokeStyle = hx(COL.yellow, COL.panel, 0.3); c.lineWidth = 2; c.stroke(); }
  }
  const carrier = (c, x, y, r, t, col) => { ball(c, x, y, r, col); glyph(c, t, x, y + 2, 20); };
  const NOLIT = () => 0;
  function stage(c, o) {
    o = o || {}; const n = o.low || 0, hot = o.hot || [0, 0, 0];
    c.fillStyle = rgba(COL.green, 0.05); c.fillRect(0, 56, 960, MT - 56); c.fillStyle = rgba(HP, 0.05 + 0.011 * n); c.fillRect(0, MB, 960, 490 - MB);
    lipids(c); photosystem(c, XA, P2C, 'II', o.litA || NOLIT, hot[0]); body(c, XB - 42, 220, XB + 42, 336, BFC, hot[1]); label(c, 'b₆f', XB, 312, COL.white, 26); photosystem(c, XC, P1C, 'I', o.litB || NOLIT, hot[2]); synthase(c, o.rot || 0, o.on);
    label(c, tr('基質', 'Stroma'), isEN() ? 6 : 14, 196, COL.white, isEN() ? 20 : 24, 'left'); label(c, tr('類囊體腔', 'Thylakoid lumen'), 20, 470, COL.white, 24, 'left');
    label(c, tr('ATP 合酶', 'ATP synthase'), 868, 346, COL.yellow, 22);
    const q = o.pq || [262, 262], p = o.pc || [424, 328]; carrier(c, q[0], q[1], 19, 'PQ', COL.white); carrier(c, p[0], p[1], 17, 'PC', COL.orange);
  }
  const psNames = (c, a) => fade(c, a, () => { label(c, tr('光系統 II', 'Photosystem II'), XA, 368, COL.white, 24); label(c, tr('光系統 I', 'Photosystem I'), XC, 368, COL.white, 24); });

  /* ── 第 1 步：葉綠體 → 放大 ── */
  const GX = 480, GY = 272, DW = 92, DH = 17, DG = 21, STACKS = [[-222, 5], [-111, 7], [0, 7], [111, 7], [222, 5]];
  const topY = n => -((n - 1) * DG) / 2;
  function chloro(c, z) {
    const s = lerp(1, 19, z * z), f = ease(Math.min(1, z * 1.6)), ty = topY(7) - DH / 2;
    c.save(); c.translate(GX, lerp(GY, MID - ty * s, f)); c.scale(s, s);
    c.beginPath(); c.ellipse(0, 0, 340, 164, 0, 0, TAU); c.fillStyle = hx(COL.panel, COL.green, 0.14); c.fill(); c.lineWidth = 6; c.strokeStyle = hx(COL.green, COL.dim, 0.45); c.stroke();
    c.beginPath(); c.ellipse(0, 0, 326, 150, 0, 0, TAU); c.fillStyle = hx(COL.panel, COL.green, 0.24); c.fill(); c.lineWidth = 4; c.stroke();
    c.strokeStyle = hx(COL.green, COL.white, 0.15); c.lineWidth = 5; c.beginPath(); for (const [a, b, y] of [[-222, -111, -DG], [-111, 0, DG], [0, 111, -DG], [111, 222, DG]]) { c.moveTo(a, y); c.lineTo(b, y); } c.stroke();
    for (const [x, n] of STACKS) for (let i = 0; i < n; i++) { const y = topY(n) + i * DG; rr(c, x - DW / 2, y - DH / 2, DW, DH, 8); c.fillStyle = hx(COL.panel, HP, 0.25); c.fill(); c.lineWidth = 3.6; c.strokeStyle = hx(COL.green, COL.white, 0.12); c.stroke(); }
    c.restore();
  }
  function step1(c, u) {
    const z = E(u, 5, 7), st = seg(u, 6.1, 6.7), lab = 1 - seg(u, 4.8, 5.1);
    if (st < 1) {
      c.save(); c.beginPath(); c.rect(0, 56, 960, 434); c.clip(); chloro(c, z); c.restore();
      const tag = (t, x, y, tx, ty, txt, col, al, sx) => fade(c, seg(u, t, t + 0.4) * lab, () => { arrow(c, sx, y + (y < 270 ? 20 : -20), tx, ty, COL.white, 3, 12); label(c, txt, x, y, col, 26, al); });
      tag(0.6, 26, 92, 214, 165, tr('兩層膜', 'Double membrane'), hx(COL.green, COL.white, 0.35), 'left', 90);
      tag(1.3, 934, 92, 716, 180, tr('基質', 'Stroma'), COL.white, 'right', 890);
      tag(2, 26, 466, 330, 336, tr('葉綠餅（一疊）', 'Granum (a stack)'), COL.green, 'left', 150);
      tag(2.7, 934, 466, 748, 318, tr('類囊體（一片）', 'Thylakoid (one disc)'), COL.green, 'right', 850);
      fade(c, seg(u, 3.6, 4) * (1 - seg(u, 5.1, 5.4)), () => { const y = GY + topY(7) - DH / 2, q = 3 * Math.sin(u * 5); c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 4; rr(c, GX - 34 - q, y - 13 - q / 2, 68 + 2 * q, 26 + q, 8); c.stroke(); c.restore(); fade(c, lab, () => { arrow(c, 480, 104, 480, y - 20, COL.yellow, 3, 13); label(c, tr('放大這層膜', 'Zoom in on this membrane'), 480, 84, COL.yellow, 26); }); });
    }
    fade(c, st, () => { stage(c); psNames(c, 1); });
    fade(c, seg(u, 7.1, 7.6), () => { pill(c, tr('類囊體膜上的四組蛋白質', 'Four protein groups in the membrane'), 520, 430, COL.white, 24); });
  }

  /* ── 第 2 步：色素吸光 ── */
  const hopLit = (u, t, P) => i => { let m = 0; P.forEach((k, j) => { if (k === i) m = Math.max(m, j === P.length - 1 ? E(u, t + j * 0.26, t + j * 0.26 + 0.2) * (1 - seg(u, t + j * 0.26 + 1, t + j * 0.26 + 1.6)) : Math.sin(PI * seg(u, t + j * 0.26, t + j * 0.26 + 0.42))); }); return m; };
  function step2(c, u) {
    const a = hopLit(u, 2.6, [7, 6, 5, 4, 8]), a2 = hopLit(u, 2.6, [0, 1, 2, 8]), b = hopLit(u, 5.9, [7, 6, 5, 8]), b2 = hopLit(u, 5.9, [0, 1, 2, 8]);
    stage(c, { litA: i => Math.max(a(i), a2(i)), litB: i => Math.max(b(i), b2(i)) }); psNames(c, 1);
    const dim = 1 - 0.45 * seg(u, 3.4, 4);
    label(c, tr('藍紫光', 'Blue-violet'), isEN() ? 72 : 58, 82, VIO, 24); label(c, tr('紅光', 'Red'), 172, 82, COL.red, 24); label(c, tr('綠光', 'Green'), 252, 82, COL.green, 24);
    wave(c, 66, 102, 108, 212, E(u, 0.5, 1.4), VIO, dim); wave(c, 168, 102, 146, 208, E(u, 0.8, 1.7), COL.red, dim);
    wave(c, 246, 102, 192, 208, E(u, 1.2, 2), COL.green, dim); wave(c, 206, 204, 322, 118, E(u, 2, 2.9), COL.green, 1);
    fade(c, seg(u, 2.7, 3.1), () => label(c, tr('被反射，所以葉子看起來是綠的', 'Reflected, so leaves look green'), 342, 106, COL.green, 24, 'left'));
    /* 電子被激發：從反應中心跳到高處 */
    const j = E(u, 3.8, 4.5), j2 = E(u, 6.8, 7.5); electron(c, lerp(XA, XA + 122, j), lerp(YC, 200, j) - 20 * Math.sin(PI * j)); electron(c, XC, lerp(YC, 180, j2));
    fade(c, seg(u, 4.4, 4.8), () => label(c, tr('電子被激發', 'Excited electron'), XA + 142, 200, EL, 24, 'left'));
    wave(c, 540, 134, 552, 208, E(u, 5.1, 5.7), VIO, 1 - 0.45 * seg(u, 6.7, 7.2)); wave(c, 612, 134, 592, 208, E(u, 5.2, 5.8), COL.red, 1 - 0.45 * seg(u, 6.7, 7.2));
    fade(c, seg(u, 3.4, 3.8), () => { label(c, tr('反應中心', 'Reaction centre'), 292, 412, COL.yellow, 24); arrow(c, 264, 396, 160, 272, COL.yellow, 3, 12); });
  }

  /* ── H⁺ 的位置（腔內 16 個：原有 4、拆水 4、b₆f 送入 8） ── */
  const SLOTS = [[300, 376], [425, 384], [500, 374], [650, 380], [735, 384], [62, 408], [235, 412], [345, 418], [462, 424], [560, 416], [690, 424], [900, 400], [268, 458], [390, 462], [520, 464], [800, 424]].map((p, i) => [p[0] + 8 * (hash(i) - 0.5), p[1] + 4 * (hash(i + 40) - 0.5)]);
  const START = [0, 3, 11, 15], FROMW = [5, 12, 13, 14], FROMB = SLOTS.map((_, i) => i).filter(i => !START.includes(i) && !FROMW.includes(i));
  const jig = (i, u) => [SLOTS[i][0] + 2.5 * Math.sin(u * 1.6 + i * 2.3), SLOTS[i][1] + 2 * Math.cos(u * 1.9 + i * 1.7)];
  const rest = (c, u, L, a) => L.forEach(i => { const q = jig(i, u); proton(c, q[0], q[1], a); });
  const HA = [110, 130, 150, 170], HB = [540, 560, 580, 600], YR = 303;
  function row(c, x, y, z, T) { const w = T.map(t => tw(c, t[0], z)); T.forEach((t, i) => { fade(c, t[2], () => label(c, t[0], x, y, t[1], z, 'left')); x += w[i] + 11; }); }

  /* ── 第 3 步：分解水 ── */
  function step3(c, u) {
    const m = E(u, 0.4, 1.7), br = u >= 2, sp = E(u, 4.3, 4.9), go = E(u, 4.9, 6.3);
    const n = 4 + (u > 4.4 ? 4 : 0), W = [[106, 402], [174, 402]];
    stage(c, { low: n, hot: [Math.sin(PI * seg(u, 1.8, 4)), 0, 0] }); rest(c, u, START, seg(u, 0.1, 0.5));
    const O = k => { const s = [lerp([-40, 330][k], W[k][0], m), lerp([440, 440][k], W[k][1], m)], j = [140 + (k ? 19 : -19), 402]; return [lerp(lerp(s[0], j[0], sp), 560 + (k ? 19 : -19), go), lerp(lerp(s[1], j[1], sp), 420, go) - 0]; };
    /* 四個 H：先接在氧上，交出電子後變成 H⁺ 離開 */
    const o0 = O(0), o1 = O(1); if (sp > 0 && go < 1) glow(c, (o0[0] + o1[0]) / 2, o0[1], 80, COL.red, 0.5 * (1 - go));
    [o0, o1].forEach(p => { ball(c, p[0], p[1], 23, COL.red); glyph(c, 'O', p[0], p[1] + 1, 24, COL.white); });
    for (let k = 0; k < 4; k++) {
      const w = W[k >> 1], p = O(k >> 1), t = 2 + k * 0.45, h0 = [w[0] + (k % 2 ? 21 : -21), w[1] + 20], e = E(u, t + 0.25, t + 1.15), q = jig(FROMW[k], u);
      if (u < t) { ball(c, p[0] + (k % 2 ? 21 : -21), p[1] + 20, 13, COL.white); glyph(c, 'H', p[0] + (k % 2 ? 21 : -21), p[1] + 21, 20); }
      else { const r = E(u, t, t + 0.25); proton(c, lerp(h0[0], q[0], e), lerp(h0[1], q[1], e) + (k === 0 ? 0 : 14 * Math.sin(PI * e)), 1, lerp(13, 17, r)); }
      if (u >= t) { const f = E(u, t, t + 0.8); electron(c, lerp(w[0] + (k % 2 ? 14 : -14), HA[k], f), lerp(w[1] - 12, YR - 7, f), seg(u, t, t + 0.12)); }
    }
    fade(c, seg(u, 1.4, 1.7) * (1 - seg(u, 2.1, 2.4)), () => label(c, '2 H₂O', 258, 420, COL.white, 26));
    fade(c, seg(u, 6.1, 6.5), () => label(c, tr('O₂ 離開', 'O₂ leaves'), 616, 422, OLT, 24, 'left'));
    row(c, isEN() ? 262 : 262, 96, 32, [['2 H₂O', COL.white, seg(u, 0.9, 1.3)], ['→', COL.white, seg(u, 2, 2.4)], ['O₂', OLT, seg(u, 4.6, 5)], ['+', COL.white, seg(u, 4.6, 5)], ['4 H⁺', HP, seg(u, 3.4, 3.8)], ['+', COL.white, seg(u, 3.4, 3.8)], ['4 e⁻', EL, seg(u, 3.4, 3.8)]]);
    fade(c, seg(u, 6.6, 7), () => pill(c, tr('O₂ 的氧來自水，不是 CO₂', 'The O in O₂ comes from water, not CO₂'), 460, 156, OLT, 26));
    fade(c, seg(u, 3.8, 4.2), () => label(c, tr('補回電子', 'e⁻ refilled'), 216, 326, EL, 22, 'left'));
  }

  /* ── 第 4 步：電子接力 ── */
  const TP = [0.7, 4.05], D = 1.15;
  const eP = (p, k) => { const o = k ? 9 : -9, d = k * D, i = p * 2 + k; return [[0, HA[i], YR - 7], [0.45, XA + o, 238], [0.9, 226 + o, 250], [1.1, 226 + o, 250], [1.7, 297 + o, 250], [2, 344, 254 + k * 24], [2.1 + d, 344, 254 + k * 24], [2.35 + d, 432, 315], [2.45 + d, 432, 315], [2.95 + d, 496, 315], [3.2 + d, HB[i], YR - 7]]; };
  const EPS = [[eP(0, 0), eP(0, 1)], [eP(1, 0), eP(1, 1)]];
  const PQK = [[0, 262, 262]], PCK = [[0, 424, 328]];
  TP.forEach(t => { PQK.push([t + 0.3, 262, 262], [t + 0.85, 226, 262], [t + 1.1, 226, 262], [t + 1.7, 297, 262], [t + 2.1, 297, 262], [t + 2.6, 262, 262]); for (const d of [0, D]) PCK.push([t + 2.45 + d, 424, 328], [t + 2.95 + d, 488, 328], [t + 3.05 + d, 488, 328], [t + 3.35 + d, 424, 328]); });
  function step4(c, u) {
    const ev = []; TP.forEach((t, p) => { for (let i = 0; i < 4; i++) ev.push([t + 1.85 + i * 0.3, FROMB[p * 4 + i]]); });
    const n = 8 + ev.filter(e => u > e[0] + 0.7).length, hot = [0, 0, 0]; TP.forEach(t => { hot[1] = Math.max(hot[1], Math.sin(PI * seg(u, t + 1.7, t + 3.4))); });
    const lit = i => (i === 8 ? Math.max(...TP.map(t => Math.sin(PI * seg(u, t - 0.35, t + 0.5)))) : 0);
    stage(c, { low: n, hot, pq: kf(u, PQK), pc: kf(u, PCK), litA: lit }); rest(c, u, START.concat(FROMW));
    TP.forEach(t => { const a = seg(u, t - 0.6, t - 0.4) * (1 - seg(u, t + 0.2, t + 0.6)); wave(c, 100, 102, 128, 208, E(u, t - 0.6, t - 0.1), COL.yellow, a); });
    fade(c, 1, () => label(c, tr('光', 'Light'), 96, 82, COL.yellow, 24));
    ev.forEach(([t, s]) => { const v = u - t; if (v <= 0) return; const q = jig(s, u), e = E(v, 0.55, 1.1), p = v < 0.55 ? [382, lerp(206, 356, v / 0.55)] : [lerp(382, q[0], e), lerp(356, q[1], e)]; proton(c, p[0], p[1], seg(v, 0, 0.15)); });
    TP.forEach((t, p) => EPS[p].forEach(P => { const q = kf(u - t, P); electron(c, q[0], q[1]); }));
    fade(c, seg(u, 0.4, 0.8), () => label(c, tr('細胞色素 b₆f', 'Cytochrome b₆f'), XB, 186, BF, 24));
    fade(c, seg(u, 8.2, 8.6), () => label(c, tr('腔內 H⁺ 變多', 'More H⁺ inside'), isEN() ? 632 : 650, 140, HP, isEN() ? 24 : 26));
    row(c, isEN() ? 250 : 262, 96, 26, [['II', COL.green, 1], ['→', COL.white, seg(u, 1.4, 1.7)], ['PQ', COL.white, seg(u, 1.4, 1.7)], ['→', COL.white, seg(u, 2.4, 2.7)], ['b₆f', BF, seg(u, 2.4, 2.7)], ['→', COL.white, seg(u, 3, 3.3)], ['PC', COL.orange, seg(u, 3, 3.3)], ['→', COL.white, seg(u, 3.8, 4.1)], ['I', COL.green, seg(u, 3.8, 4.1)]]);
  }
  const BF = hx(COL.pink, COL.white, 0.25);

  /* ── 第 5 步：NADPH 與 ATP ── */
  const HT = i => 3 + i * 0.44, NH = 10, ROT = u => { let r = 0; for (let i = 0; i < NH; i++) r += E(u, HT(i) + 0.42, HT(i) + 0.86); return r * TAU / 14; };
  const FLOW = SLOTS.map((p, i) => [Math.hypot(p[0] - 770, p[1] - 340), i]).sort((a, b) => a[0] - b[0]).slice(0, NH).map(p => p[1]), STAY = SLOTS.map((_, i) => i).filter(i => !FLOW.includes(i));
  const TATP = [1, 2].map(m => { let t = 0; while (ROT(t) < m * TAU / 3 - 0.02 && t < 10) t += 0.01; return t; });
  const NX = [440, 556], NT = [0.6, 1.9];
  function step5(c, u) {
    const rot = ROT(u), gone = FLOW.filter((_, i) => u > HT(i)).length;
    stage(c, { low: 16 - gone, rot, on: true, litB: i => (i === 8 ? Math.max(...NT.map(t => Math.sin(PI * seg(u, t + 0.2, t + 1)))) : 0) }); rest(c, u, STAY);
    /* 光系統 I 再吃一次光；NADP⁺ 接 2 個電子和 1 個 H⁺ */
    NT.forEach((t, p) => {
      wave(c, 668, 92, 606, 206, E(u, t - 0.4, t + 0.1), COL.yellow, seg(u, t - 0.4, t - 0.2) * (1 - seg(u, t + 0.5, t + 0.9)));
      const done = u > t + 1.55, h = E(u, t + 1, t + 1.55); if (done) glow(c, NX[p], 146, 70, COL.green, 0.6 * (1 - seg(u, t + 1.6, t + 2.4)));
      pill(c, done ? 'NADPH' : 'NADP⁺', NX[p], 146, done ? COL.green : COL.dim, 22); if (!done) proton(c, NX[p] + lerp(0, 30, h), lerp(92, 134, h), 1 - seg(u, t + 1.45, t + 1.55), 15);
      for (const k of [0, 1]) { const o = k ? 10 : -10, q = kf(u - t, [[0, HB[p * 2 + k], YR - 7], [0.4, XC + o, YC], [0.6, XC + o, YC], [1.05, XC + o, 192], [1.55, NX[p] + o, 126]]); electron(c, q[0], q[1]); }
    });
    fade(c, seg(u, 0.1, 0.4) * (1 - seg(u, 2.6, 2.9)), () => label(c, tr('光', 'Light'), 676, 76, COL.yellow, 24));
    FLOW.forEach((s, i) => {
      const t = HT(i), j = jig(s, u), v = u - t;
      if (v < 0.5) { const p = v < 0 ? j : kf(v, [[0, j[0], j[1]], [0.26, 770, 334], [0.48, 784, MID + 6]]); proton(c, p[0], p[1], 1 - seg(v, 0.38, 0.47)); }
      const w = v - 0.45; if (w > 0) { const z = [i % 2 ? 662 : 698, 86 + Math.floor(i / 2) * 32 + 1.2 * Math.sin(u * 1.8 + i)], p = kf(w, [[0, 770, MID - 8], [0.22, 756, 214], [0.65, z[0], z[1]]]); proton(c, p[0], p[1], seg(w, 0, 0.1), 15.5); }
    });
    if (rot > 0.02 && u < HT(NH - 1) + 0.86) { c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.ellipse(CX, 192, 25, 10, 0, PI * 0.14, PI - 0.1); c.stroke(); c.restore(); arrow(c, CX + 18, 200, CX + 27, 190, COL.yellow, 4, 13); }
    TATP.forEach((t, m) => {
      const st = m ? TATP[0] + 0.7 : 2.6, e = E(u, t - 0.7, t - 0.2), y1 = m ? 134 : 88;
      if (u < t) fade(c, seg(u, st, st + 0.3) * (1 - seg(u, t - 0.35, t - 0.2)), () => pill(c, 'ADP + Pi', lerp(900, 850, e), lerp(202, 140, e), COL.dim, 20));
      if (u >= t) { const o = E(u, t, t + 0.7), x = lerp(846, 914, o), y = lerp(132, y1, o); glow(c, x, y, 46, COL.yellow, 0.6 * (1 - o) + 0.12); fade(c, seg(u, t, t + 0.15), () => pill(c, 'ATP', x, y, COL.yellow, 24)); }
    });
    row(c, 22, 84, 23, [['NADP⁺ + H⁺ + 2 e⁻', COL.white, seg(u, 0.8, 1.2)], ['→', COL.white, seg(u, 2, 2.4)], ['NADPH', COL.green, seg(u, 2, 2.4)]]);
    row(c, 22, 128, 23, [['ADP + Pi', COL.white, seg(u, 3.4, 3.8)], ['→', COL.white, seg(u, TATP[0], TATP[0] + 0.3)], ['ATP', COL.yellow, seg(u, TATP[0], TATP[0] + 0.3)]]);
  }

  const HEAD = [['葉綠體裡的類囊體膜', 'The thylakoid membrane in a chloroplast'], ['色素吸光，把能量傳給反應中心', 'Pigments absorb light and pass the energy on'], ['分解水：補電子、放出 O₂', 'Splitting water: electrons in, O₂ out'], ['電子接力，把 H⁺ 送進腔內', 'The electron relay moves H⁺ into the lumen'], ['做出 NADPH 和 ATP', 'Making NADPH and ATP']];
  const KEY = [['類囊體膜隔開基質和類囊體腔，光反應就在這層膜上', 'This membrane separates stroma and lumen; light reactions happen here'], ['葉綠素主要吸收藍紫光和紅光，反射綠光', 'Chlorophyll absorbs mainly blue-violet and red, and reflects green'], ['光系統 II 送走電子後，由水的電子補上', 'Water replaces the electrons that photosystem II gives away'], ['電子由光系統 II 傳到光系統 I，H⁺ 在腔內越積越多', 'Electrons go from photosystem II to I; H⁺ builds up in the lumen'], ['H⁺ 流回基質，推動 ATP 合酶', 'H⁺ flows back to the stroma and drives ATP synthase']];
  const LEN = [9, 9, 8.5, 9.5, 9.5], STEPS = [step1, step2, step3, step4, step5];
  function page(c, n, u) {
    STEPS[n - 1](c, u); label(c, tr(...HEAD[n - 1]), 480, 34, COL.white, 28);
    const sw = n === 5 ? seg(u, 8, 8.3) : 0; fade(c, 1 - sw * 1.01, () => label(c, tr(...KEY[n - 1]), 480, 513, COL.yellow, 25));
    if (n === 5) { const T = [[tr('ATP、NADPH 送去做糖', 'ATP and NADPH go to make sugar'), COL.yellow, 8.2], [tr('；', ';'), COL.white, 8.6], [tr('O₂ 放出', 'O₂ is released'), OLT, 8.6]], w = T.map(t => tw(c, t[0], 26)); let x = 480 - w.reduce((a, b) => a + b, 0) / 2 - 8; T.forEach((t, i) => { fade(c, seg(u, t[2], t[2] + 0.3), () => label(c, t[0], x, 513, t[1], 26, 'left')); x += w[i] + 8; }); }
  }
  W5.register('light', {
    canvas: 'cvs-light', steps: LEN,
    draw(c, s) {
      const g = c.createRadialGradient(480, 250, 60, 480, 270, 620); g.addColorStop(0, '#17382d'); g.addColorStop(1, '#0c1e18'); const bg = () => { c.fillStyle = g; c.fillRect(0, 0, 960, 540); }; bg();
      if (s.n === 1) { fade(c, Math.max(0.02, seg(s.u, 0, 0.4)), () => page(c, 1, s.u)); return; }
      const a = seg(s.u, 0, 0.35); if (a < 1) page(c, s.n - 1, LEN[s.n - 2]);
      fade(c, a, () => { bg(); page(c, s.n, s.u); });
    }
  });
})();
