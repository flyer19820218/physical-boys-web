/* hs_bio_12 ｜ 第 4 支動畫：轉譯（零件來自 hs_bio_12_dna_1225_v1.js 的 Bio12）
   mRNA 5′ 在左、鹼基朝上；tRNA 在上方，反密碼子由左到右是 3′→5′（反向配對）。
   tRNA 坐在固定的密碼子上，往 3′ 移動的是核糖體：r＝P 位對到第幾個密碼子（0 起算）。 */
(() => {
  'use strict';
  if (!window.W5 || !window.Bio12) return;
  const { COL, TAU, ease, lerp, seg, clamp01, mix, rgba, rr, label, pill, ball, glow, arrow, font } = W5;
  const { BASE, PHOS, INK, DARK, SEQ, PUR, V, solid, glyph, basePts, hbonds, fade } = Bio12;
  const PI = Math.PI, N = SEQ.length, RIB = '#f3b3d1', GREY = '#7f948b', TRNA = '#e6c27a', BIG = '#5f7fae', SMALL = '#8fa4c9', RF = '#c98bdb';
  const R = i => (SEQ[i] === 'T' ? 'U' : SEQ[i]), RP = { A: 'U', U: 'A', G: 'C', C: 'G' };
  const bEnd = b => (PUR(b) ? 57 : 44), NHR = b => (b === 'A' || b === 'U' ? 2 : 3);
  const AA = [['甲硫', 'Met', '#f2c14e'], ['丙', 'Ala', '#9ad17b'], ['麩', 'Glu', '#ff9aa2'], ['色', 'Trp', '#b9a0f5'], ['離', 'Lys', '#7fd3e6']];
  const codon = k => [0, 1, 2].map(j => R(3 * k + j));

  /* ── 零件 ── */
  function tube(c, pts, color, w) {
    if (pts.length < 2) return;
    const run = (dy, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy))); c.stroke(); };
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    run(0, w + 4, mix(color, DARK, 0.62)); run(0, w, color); run(-w * 0.2, w * 0.28, mix(color, '#ffffff', 0.6)); c.restore();
  }
  function unit(c, x, y, dir, b, color, shape) {       /* dir：+1 鹼基朝下、-1 朝上；b 為 null＝不寫出的序列 */
    const s = b || shape;
    solid(c, basePts(s, 13, 8, bEnd(s)).map(p => [x + p[0], y + dir * p[1]]), 4, b ? BASE[b] : GREY);
    if (b) glyph(c, b, x, y + dir * (bEnd(b) - (PUR(b) ? 15 : 17)), 23, 1);
    solid(c, V.map(v => [x + v[0] * 10, y + dir * v[1] * 10]), 2, color);
  }
  function protein(c, x, y, lobes, color, a, k) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); if (k) c.scale(k, k);
    const path = g => { c.beginPath(); lobes.forEach(([lx, ly, r]) => { c.moveTo(lx + r + g, ly); c.arc(lx, ly, r + g, 0, TAU); }); };
    path(3); c.fillStyle = mix(color, DARK, 0.6); c.fill();
    const t = Math.min(...lobes.map(l => l[1] - l[2])), h = Math.max(...lobes.map(l => l[1] + l[2])), q = c.createLinearGradient(-12, t, 12, h);
    q.addColorStop(0, mix(color, '#ffffff', 0.35)); q.addColorStop(0.5, color); q.addColorStop(1, mix(color, DARK, 0.4));
    path(0); c.fillStyle = q; c.fill(); c.restore();
  }
  function amino(c, j, x, y, r) {
    r = r || 24; c.fillStyle = 'rgba(5,16,12,0.38)'; c.beginPath(); c.arc(x + 3, y + 4, r, 0, TAU); c.fill();
    ball(c, x, y, r, AA[j][2]); const s = tr(AA[j][0], AA[j][1]);
    c.save(); c.font = font(22); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = rgba(AA[j][2], 0.75); c.strokeText(s, x, y + 1); c.fillStyle = INK; c.fillText(s, x, y + 1); c.restore();
  }
  const peptide = (c, a, b) => { c.save(); c.lineCap = 'round'; c.strokeStyle = DARK; c.lineWidth = 11; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.strokeStyle = COL.white; c.lineWidth = 6; c.stroke(); c.restore(); };

  /* tRNA 三葉草形（一條 RNA 折成）：5′ 端在右上，往下繞過反密碼子，回到左上的 3′ 端 */
  const LEAF = (() => {
    const p = [[9, -118], [9, -92], [20, -90], [36, -92], [44, -79], [36, -66], [20, -68], [9, -64], [9, -38], [22, -26], [38, -14], [32, 0], [0, 0], [-32, 0], [-38, -14], [-22, -26], [-9, -38], [-9, -64], [-20, -68], [-36, -66], [-44, -79], [-36, -92], [-20, -90], [-9, -92], [-9, -140]], o = [];
    for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], d = p[i + 1], e = p[Math.min(p.length - 1, i + 2)]; for (let k = 0; k < 6; k++) { const t = k / 6, t2 = t * t, t3 = t2 * t; o.push([0, 1].map(m => 0.5 * (2 * b[m] + (d[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * d[m] - e[m]) * t2 + (3 * b[m] - a[m] - 3 * d[m] + e[m]) * t3))); } }
    o.push(p[p.length - 1]); return o;
  })();
  const TIP = [-9, -160];                              /* 胺基酸中心（相對於反密碼子骨架） */
  function trna(c, x, y, cod, a) {                     /* cod：對應的密碼子（5′→3′） */
    c.save(); c.globalAlpha *= a == null ? 1 : a; c.translate(x, y); c.lineCap = 'round';
    c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 3;
    for (const [x0, y0, x1, y1] of [[-8, -98, 8, -98], [-8, -107, 8, -107], [-8, -116, 8, -116], [-8, -58, 8, -58], [-8, -49, 8, -49], [-8, -40, 8, -40], [24, -87, 24, -71], [-24, -87, -24, -71]]) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); }
    tube(c, LEAF, TRNA, 7); cod.forEach((b, j) => unit(c, (j - 1) * 32, 0, 1, RP[b], TRNA)); c.restore();
  }

  /* mRNA：第 0～17 個是密碼子區，前後各 3 個灰色 */
  const YM = 405, YS = YM - 120, X = q => 208 + 32 * q, CX = k => X(3 * k + 1);
  function mrna(c, y, q0, q1, ends) {
    const p = []; for (let q = q0 - 0.5; q <= q1 + 1e-6; q += 0.5) p.push([X(q), y]); tube(c, p, RIB, 10);
    for (let i = q0; i <= q1; i++) { const g = i >= 0 && i < N; unit(c, X(i), y, -1, g ? R(i) : null, RIB, (i + 9) % 2 ? 'C' : 'A'); ball(c, X(i - 0.5), y, 6.5, PHOS); }
    if (ends !== false) { label(c, '5′', X(q0) - 44, y, COL.white, 26); label(c, '3′', X(q1) + 36, y, COL.white, 26); }
  }
  function pairs(c, k, g, a) { codon(k).forEach((b, j) => hbonds(c, X(3 * k + j), YS + bEnd(RP[b]) + 2, YM - bEnd(b) - 1, NHR(b), g, 8, 2.6, a == null ? 1 : a)); }
  function frame(c, k, y, col, a) { fade(c, a, () => { c.strokeStyle = col; c.lineWidth = 3.5; rr(c, CX(k) - 46, y - 64, 92, 80, 12); c.stroke(); }); }

  const LL = [[-95, -30, 68], [0, -66, 86], [95, -30, 68], [-62, 32, 66], [62, 32, 66], [0, 0, 90]], SL = [[-118, 0, 34], [-60, 4, 36], [0, 6, 36], [60, 4, 36], [118, 0, 34]];
  const large = (c, x, y, a, k) => protein(c, x, y, LL, BIG, a == null ? 0.62 : a, k), small = (c, x, y, a, k) => protein(c, x, y, SL, SMALL, a == null ? 0.8 : a, k);
  const YL = 246, YSM = 421;
  const sites = (c, x, a) => fade(c, a, () => ['E', 'P', 'A'].forEach((s, i) => label(c, tr(s + ' 位', s + ' site'), x + (i - 1) * 96, 438, COL.white, 22)));

  /* ── 第 1 步：密碼子 ── */
  function step1(c, u) {
    const y = 178; mrna(c, y, 0, 17);
    for (let k = 0; k < 6; k++) {
      const e = ease(seg(u, 0.5 + k * 0.35, 0.9 + k * 0.35)), col = k < 5 ? AA[k][2] : COL.red;
      frame(c, k, y, col, e); fade(c, e, () => {
        label(c, k < 5 ? tr(['甲硫胺酸', '丙胺酸', '麩胺酸', '色胺酸', '離胺酸'][k], AA[k][1]) : tr('停止', 'Stop'), CX(k), 216, col, k === 0 ? 23 : 24);
        if (k === 0) label(c, tr('（起始）', '(start)'), CX(k), 245, COL.white, 22);
      });
    }
    /* 4×4×4：三個位置，每個位置四種字母 */
    const L = ['A', 'U', 'G', 'C'], sx = [120, 272, 424];
    sx.forEach((x, s) => {
      L.forEach((b, i) => { const e = ease(seg(u, 3 + s * 0.5 + i * 0.08, 3.5 + s * 0.5 + i * 0.08)); if (e <= 0) return; const tx = x + (i % 2 ? 24 : -24), ty = 340 + (i > 1 ? 48 : 0), py = lerp(620, ty, e); solid(c, [[tx - 20, py - 20], [tx + 20, py - 20], [tx + 20, py + 20], [tx - 20, py + 20]], 8, BASE[b]); glyph(c, b, tx, py, 28, 1); });
      fade(c, seg(u, 3.4 + s * 0.5, 3.8 + s * 0.5), () => { label(c, tr('第 ' + (s + 1) + ' 個', ['1st', '2nd', '3rd'][s]), x, 440, COL.white, 24); label(c, tr('4 種', '4 kinds'), x, 292, COL.dim, 22); });
      if (s) fade(c, seg(u, 3 + s * 0.5, 3.4 + s * 0.5), () => label(c, '×', x - 76, 364, COL.white, 34));
    });
    fade(c, seg(u, 4.9, 5.3), () => label(c, tr('＝64 種', '= 64'), 566, 364, COL.white, 34));
    const f = ease(seg(u, 5.4, 6)), g = ease(seg(u, 5.9, 6.5));
    if (f > 0) { arrow(c, 634, 350, lerp(636, 678, f), lerp(350, 324, f), COL.white, 4, 14); fade(c, f, () => label(c, tr('61 種指定胺基酸', '61 code for amino acids'), 690, 318, AA[1][2], tr(26, 22), 'left')); }
    if (g > 0) { arrow(c, 634, 378, lerp(636, 678, g), lerp(378, 404, g), COL.white, 4, 14); fade(c, g, () => { label(c, tr('3 種是停止', '3 mean stop'), 690, 400, COL.red, 26, 'left'); label(c, 'UAA UAG UGA', 690, 436, COL.white, 24, 'left', true); }); }
  }

  /* ── 第 2 步：tRNA ── */
  function step2(c, u) {
    const K = 1.15, x0 = 240, ym = 432, ys = ym - 120 * K, cod = ['G', 'C', 'U'];
    const at = q => x0 + (q - 4) * 32 * K;              /* 第 3～5 格是 GCU */
    c.save(); c.translate(x0, ym); c.scale(K, K); const p = []; for (let q = 0.5; q <= 7; q += 0.5) p.push([(q - 4) * 32, 0]); tube(c, p, RIB, 10);
    for (let i = 1; i <= 7; i++) { unit(c, (i - 4) * 32, 0, -1, 'AUGGCUGAG'[i], RIB); ball(c, (i - 4.5) * 32, 0, 6.5, PHOS); } c.restore();
    label(c, '5′', at(0.5) - 26, ym, COL.white, 26); label(c, '3′', at(7) + 36, ym, COL.white, 26);
    const a = ease(seg(u, 0.7, 1.6)), d = ease(seg(u, 2.2, 3.2)), ty = lerp(ys - 34, ys, d), dx = lerp(-60, 0, d);
    const tipx = x0 + dx + TIP[0] * K, tipy = ty + TIP[1] * K + 4;
    c.save(); c.translate(x0 + dx, ty); c.scale(K, K); trna(c, 0, 0, cod); c.restore();
    if (a > 0) amino(c, 1, lerp(560, tipx, a), lerp(90, tipy, a), 26);
    const h = Math.sin(PI * seg(u, 1.5, 2.1)); if (h > 0) glow(c, tipx, tipy + 24, 40, COL.white, 0.8 * h);
    cod.forEach((b, j) => hbonds(c, at(3 + j), ys + bEnd(RP[b]) * K + 2, ym - bEnd(b) * K - 1, NHR(b), seg(u, 3.2, 3.6), 9, 3, 1));
    fade(c, seg(u, 1.7, 2.1), () => { label(c, tr('胺基酸接在 3′ 端', 'Amino acid on the 3′ end'), tipx + 44, tipy, AA[1][2], 24, 'left'); label(c, '5′', x0 + dx + 30, ty - 128 * K + 6, COL.white, 24); });
    fade(c, seg(u, 3.5, 3.9), () => {
      label(c, '3′', x0 - 68, ys + 12, COL.white, 24); label(c, '5′', x0 + 68, ys + 12, COL.white, 24);
      label(c, tr('反密碼子 3′-CGA-5′', 'Anticodon 3′-CGA-5′'), x0 + 96, ys + 12, TRNA, 24, 'left');
      label(c, tr('密碼子 5′-GCU-3′', 'Codon 5′-GCU-3′'), x0, 470, RIB, 24);
      c.strokeStyle = RIB; c.lineWidth = 3.5; rr(c, at(3) - 20, ym - 70, at(5) - at(3) + 40, 86, 12); c.stroke();
    });
    /* 好幾個密碼子 → 同一種胺基酸 */
    fade(c, seg(u, 4.3, 4.7), () => label(c, tr('不同密碼子，同一種胺基酸', 'Four codons, one amino acid'), 775, 178, COL.white, 22));
    ['GCU', 'GCC', 'GCA', 'GCG'].forEach((s, i) => { const e = ease(seg(u, 4.5 + i * 0.25, 5 + i * 0.25)); if (e <= 0) return; const y = 222 + i * 46, x = lerp(1040, 704, e);
      [...s].forEach((b, j) => { const q = x + (j - 1) * 36; solid(c, [[q - 16, y - 18], [q + 16, y - 18], [q + 16, y + 18], [q - 16, y + 18]], 7, BASE[b]); glyph(c, b, q, y, 25, 1); });
      const l = ease(seg(u, 5.6 + i * 0.1, 6 + i * 0.1)); if (l > 0.05) arrow(c, 764, y, lerp(766, 822, l), lerp(y, 291 + (i - 1.5) * 13, l), COL.white, 3.5, 12); });
    const m = ease(seg(u, 5.5, 6)); if (m > 0) amino(c, 1, lerp(1020, 862, m), 291, 30);
    fade(c, seg(u, 6.3, 6.7), () => { label(c, tr('61 種密碼子', '61 codons'), 672, 424, COL.white, 24); arrow(c, 742, 424, 774, 424, COL.white, 4, 13); label(c, tr('20 種胺基酸', '20 amino acids'), 866, 424, COL.white, 23); });
  }

  /* ── 第 3 步：起始 ── */
  function step3(c, u) {
    const b = ease(seg(u, 0.7, 1.4)), sc = ease(seg(u, 1.5, 2.7)), x = lerp(lerp(40, X(-2), b), CX(0), sc), y = lerp(560, YSM, b);
    const t = ease(seg(u, 3, 4.1)), g = ease(seg(u, 4.8, 5.8));
    large(c, CX(0), lerp(-170, YL, g)); small(c, x, y); mrna(c, YM, -3, 20);
    frame(c, 0, YM, AA[0][2], seg(u, 2.6, 2.9));
    if (t > 0) { const tx = lerp(1070, CX(0), t), ty = YS - 34 * Math.sin(PI * t); trna(c, tx, ty, codon(0)); amino(c, 0, tx + TIP[0], ty + TIP[1]); pairs(c, 0, seg(u, 4.1, 4.5)); }
    const h = Math.sin(PI * seg(u, 5.6, 6.2)); if (h > 0) glow(c, CX(0), 350, 170, COL.white, 0.3 * h);
    fade(c, seg(u, 1.1, 1.5), () => label(c, tr('小次單元', 'Small subunit'), Math.min(x + 168, 410), 448, '#c3d1ea', 24, 'left'));
    fade(c, seg(u, 2.7, 3.1), () => label(c, tr('AUG：起始密碼子', 'AUG: start codon'), CX(0), 477, AA[0][2], 24));
    fade(c, seg(u, 4, 4.4), () => label(c, tr('起始 tRNA，帶甲硫胺酸', 'Initiator tRNA carrying Met'), 440, 118, AA[0][2], 24, 'left'));
    fade(c, seg(u, 5.6, 6), () => { label(c, tr('大次單元', 'Large subunit'), 440, 240, '#9fbbe6', 24, 'left'); });
    sites(c, CX(0), seg(u, 6, 6.4));
  }

  /* ── 第 4 步：延長 ── */
  const T0 = 0.45, TC = 1.95, tc = k => T0 + (k - 1) * TC, LINK = 54;
  const tip = k => [CX(k) + TIP[0], YS + TIP[1]];
  function chain(c, n, e) {                            /* 鏈上最後一個是第 n 個；e<1 時正從 n-1 的 tRNA 轉到第 n 個上 */
    const T = tip(n), O = n ? tip(n - 1) : T, pos = j => { if (j === n) return T; const d = n - j; return [lerp(O[0] - LINK * (d - 1), T[0] - LINK * d, e), T[1] - (d > 1 ? 12 : 12 * e) + (d % 2 ? 0 : 6)]; };
    for (let j = 1; j <= n; j++) if (j < n || e > 0.6) peptide(c, pos(j - 1), pos(j));
    for (let j = 0; j <= n; j++) amino(c, j, ...pos(j));
  }
  function step4(c, u) {
    let r = 0; for (let k = 1; k <= 4; k++) r += ease(seg(u, tc(k) + 1.05, tc(k) + 1.5));
    const px = lerp(CX(0), CX(4), r / 4); large(c, px, YL); small(c, px, YSM); mrna(c, YM, -3, 20);
    let n = 0, e = 1;
    for (let k = 0; k <= 4; k++) {
      const inn = k ? ease(seg(u, tc(k) - 0.35, tc(k) + 0.45)) : 1; if (inn <= 0) continue;
      const out = k < 4 ? seg(u, tc(k + 1) + 1.45, tc(k + 1) + 2.25) : 0; if (out >= 1) continue;
      const x = lerp(1060, CX(k), inn) - (CX(k) + 80) * out * out, y = YS - 34 * Math.sin(PI * Math.min(1, inn)) * (inn < 1 ? 1 : 0) - 26 * ease(clamp01(out * 4));
      trna(c, x, y, codon(k)); pairs(c, k, seg(u, k ? tc(k) + 0.45 : -1, k ? tc(k) + 0.6 : 0), 1 - seg(out, 0, 0.12));
      if (k && inn < 1) amino(c, k, x + TIP[0], y + TIP[1]);
      if (inn >= 1) { n = k; e = k ? ease(seg(u, tc(k) + 0.6, tc(k) + 0.95)) : 1; }
    }
    chain(c, n, e); if (n && e > 0 && e < 1 || (n && u < tc(n) + 1.3 && e >= 1)) { const T = tip(n); glow(c, T[0] - 24, T[1] - 6, 46, COL.white, 0.75 * Math.sin(PI * seg(u, tc(n) + 0.7, tc(n) + 1.3))); }
    sites(c, px, 1);
    /* 三個動作，亮的是現在這一步 */
    const v = (u - T0 + 0.35) % TC, on = u < T0 - 0.35 || u > tc(4) + 1.5 ? 0 : v < 0.95 ? 1 : v < 1.4 ? 2 : 3;
    [['1 tRNA 進 A 位', '1 tRNA enters A site', 170], ['2 肽鍵生成，鏈轉過去', '2 Peptide bond forms', 480], ['3 往 3′ 移一個密碼子', '3 Shift one codon', 790]].forEach(([z, en, x], i) => label(c, tr(z, en), x, 477, on === i + 1 ? COL.white : COL.dim, 23));
  }

  /* ── 第 5 步：停止 ── */
  const FOLD = [[-40, 16], [-32, -32], [14, -46], [46, -8], [16, 30]], RFL = [[0, 24, 26], [0, -14, 34], [-6, -62, 36], [4, -108, 32]];
  function step5(c, u) {
    const f = ease(seg(u, 1, 2.2)), rel = ease(seg(u, 2.8, 3.8)), fold = ease(seg(u, 4.2, 5.8)), sp = ease(seg(u, 3.8, 5.4)), gone = seg(u, 3.8, 5);
    const lx = lerp(CX(4), 175, sp), ly = lerp(YL, 215, sp), sx = lerp(CX(4), 800, sp), sy = lerp(YSM, 215, sp), k = lerp(1, 0.78, sp);
    large(c, lx, ly, lerp(0.62, 0.9, sp), k); if (sp < 0.02) small(c, sx, sy, 0.8, k);
    mrna(c, YM, -3, 20); if (sp >= 0.02) small(c, sx, sy, 0.9, k);
    frame(c, 5, YM, COL.red, seg(u, 0.2, 0.5));
    if (gone < 1) { trna(c, CX(4) + 420 * gone * gone, YS - 60 * gone - 260 * gone * gone, codon(4)); pairs(c, 4, 1, 1 - seg(gone, 0, 0.15)); }
    if (f > 0 && gone < 1) protein(c, lerp(1040, CX(5), f) + 330 * gone * gone, 282 - 40 * Math.sin(PI * f) - 120 * gone, RFL, RF, 1);
    /* 肽鏈：放開 → 往上飄 → 摺起來 */
    const T = tip(4), P = j => { const d = 4 - j, a = [T[0] - LINK * d, T[1] - (d ? 12 : 0) + (d && d % 2 === 0 ? 6 : 0)], b = [380 + 54 * j, 196 + 12 * Math.sin(j * 1.7)], q = [488 + FOLD[j][0] * 1.17, 184 + FOLD[j][1] * 1.17]; return [0, 1].map(m => lerp(lerp(a[m], b[m], rel), q[m], fold)); };
    for (let j = 1; j < 5; j++) peptide(c, P(j - 1), P(j)); for (let j = 0; j < 5; j++) amino(c, j, ...P(j));
    const h = Math.sin(PI * seg(u, 2.4, 3.1)); if (h > 0) glow(c, T[0], T[1] + 24, 50, COL.white, 0.8 * h);
    sites(c, CX(4), 1 - seg(u, 3.5, 3.8));
    fade(c, seg(u, 0.4, 0.8), () => label(c, tr('UAA：停止密碼子', 'UAA: stop codon'), CX(5), 477, COL.red, 24));
    fade(c, seg(u, 2, 2.4) * (1 - seg(u, 3.7, 4)), () => label(c, tr('釋放因子', 'Release factor'), 862, 150, '#e3b7ef', 24));
    fade(c, seg(u, 5.6, 6), () => {
      label(c, tr('大次單元', 'Large subunit'), 175, 222, COL.white, 24); label(c, tr('小次單元', 'Small subunit'), 800, 272, '#c3d1ea', 24);
      label(c, tr('肽鏈摺疊', 'The chain folds'), 488, 272, COL.white, 26); label(c, tr('示意；真實多為上百個胺基酸', 'Schematic; often hundreds of units'), 488, 306, COL.dim, 22);
    });
  }

  function slide(c, u, prev, next) {
    const e = ease(seg(u, 0, 0.6));
    if (e < 1) { c.save(); c.translate(-980 * e, 0); prev(); c.restore(); }
    c.save(); c.translate(980 * (1 - e), 0); next(); c.restore();
  }
  const TOP = [
    ['三個字母一組：密碼子', 'Three letters at a time: codons'],
    ['tRNA：一端認密碼子，一端帶胺基酸', 'tRNA: reads a codon, carries an amino acid'],
    ['起始：在 AUG 組裝核糖體', 'Initiation: assembling at AUG'],
    ['延長：接成長鏈', 'Elongation: building the chain'],
    ['停止：放出肽鏈', 'Termination: releasing the chain']
  ];
  const KEY = [
    ['每三個鹼基是一個密碼子，從 AUG 開始讀', 'Every three bases form one codon; reading starts at AUG'],
    ['反密碼子和密碼子反向配對，決定帶來哪一種胺基酸', 'Anticodon and codon pair antiparallel, so the right amino acid comes'],
    ['小次單元找到 AUG，起始 tRNA 就位，大次單元合上', 'Small subunit finds AUG, the first tRNA docks, the large one closes'],
    ['核糖體往 3′ 走，每移一個密碼子多接一個胺基酸', 'Moving toward 3′, the ribosome adds one amino acid per codon'],
    ['沒有 tRNA 對應 UAA；釋放因子讓肽鏈放開', 'No tRNA matches UAA; a release factor frees the chain']
  ];
  W5.register('tln', {
    canvas: 'cvs-tln',
    steps: [8, 8, 8, 9, 8],
    draw(c, s) {
      const u = s.u; Bio12.backdrop(c);
      if (s.n === 1) step1(c, u); else if (s.n === 2) slide(c, u, () => step1(c, 8), () => step2(c, u));
      else if (s.n === 3) slide(c, u, () => step2(c, 8), () => step3(c, u)); else if (s.n === 4) step4(c, u); else step5(c, u);
      Bio12.caption(c, TOP[s.n - 1], KEY[s.n - 1]);
    }
  });
})();
