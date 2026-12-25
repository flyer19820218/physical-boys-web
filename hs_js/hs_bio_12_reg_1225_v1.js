/* hs_bio_12 ｜ 第 5 支動畫：基因調控與缺氧反應（零件來自 hs_bio_12_dna_1225_v1.js 的 Bio12）
   DNA＝天藍、被打開的基因＝黃、組蛋白＝紫、HIF-1α＝粉紅、HIF-1β＝亮紫（和「動手做」一致）。 */
(() => {
  'use strict';
  if (!window.W5 || !window.Bio12) return;
  const { COL, TAU, ease, lerp, seg, clamp01, mix, rgba, rr, label, ball, glow, arrow, font } = W5;
  const { INK, DARK, OXY, fade } = Bio12;
  const PI = Math.PI, DNA = '#4dd2ff', ON = '#ffe066', OFF = '#7f948b', HIST = '#8a6fbf', HA = '#f472b6', HB = '#c084fc';
  const RNA = '#f3b3d1', RNAP = '#6f9fa6', TF = '#8fd17a', VHL = '#5fc9a8', UB = '#ffb454', PROT = '#9aa7b8', SITE = '#f6f3ea';

  /* ── 零件 ── */
  function tube(c, pts, color, w) {
    if (pts.length < 2) return;
    const run = (dy, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy))); c.stroke(); };
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; run(0, w + 3, mix(color, DARK, 0.62)); run(0, w, color); run(-w * 0.2, w * 0.28, mix(color, '#ffffff', 0.6)); c.restore();
  }
  function protein(c, x, y, lobes, color, a, k) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; c.translate(x, y); if (k) c.scale(k, k);
    const path = g => { c.beginPath(); lobes.forEach(([lx, ly, r]) => { c.moveTo(lx + r + g, ly); c.arc(lx, ly, r + g, 0, TAU); }); };
    c.translate(3, 5); path(1); c.fillStyle = 'rgba(5,16,12,0.32)'; c.fill(); c.translate(-3, -5);
    path(3); c.fillStyle = mix(color, DARK, 0.6); c.fill();
    const t = Math.min(...lobes.map(l => l[1] - l[2])), h = Math.max(...lobes.map(l => l[1] + l[2])), q = c.createLinearGradient(-10, t, 10, h);
    q.addColorStop(0, mix(color, '#ffffff', 0.42)); q.addColorStop(0.5, color); q.addColorStop(1, mix(color, DARK, 0.36)); path(0); c.fillStyle = q; c.fill(); c.restore();
  }
  function ink(c, s, x, y, size) {                     /* 寫在零件上的深色字 */
    c.save(); c.font = font(size || 22); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; const w = c.measureText(s).width; c.fillText(s, x, y + 1); c.restore();
    if (W5.debug) W5.boxes.push({ str: s, x0: x - w / 2, x1: x + w / 2, y0: y - 12, y1: y + 12, size: size || 22 });
  }
  /* 橫放的右手雙螺旋；col(x) 決定每一段顏色 */
  function helix(c, x0, x1, y, h, per, col) {
    const st = 4, w = Math.max(3.5, h * 0.36), f = x => x / per * TAU;
    c.save();
    for (const front of [false, true]) {
      for (const pass of [0, 1]) for (const sg of [1, -1]) for (let x = x0; x < x1; x += st) {
        if ((sg * Math.sin(f(x + st / 2)) >= 0) !== front) continue; const e = Math.min(x1, x + st);
        c.lineCap = pass ? 'round' : 'butt'; c.lineWidth = pass ? w : w + 3; c.strokeStyle = pass ? mix(col(x), DARK, front ? 0 : 0.38) : DARK;
        c.beginPath(); c.moveTo(x, y - sg * h * Math.cos(f(x))); c.lineTo(e, y - sg * h * Math.cos(f(e))); c.stroke();
      }
      if (!front) for (let x = x0 + 4; x < x1; x += 8) { const d = h * Math.cos(f(x)); if (Math.abs(d) < h * 0.35) continue; c.strokeStyle = 'rgba(217,226,221,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - d); c.lineTo(x, y + d); c.stroke(); }
    }
    c.restore();
  }
  const wave = (x0, x1, y, a, L) => { const p = []; const n = Math.max(2, Math.ceil(Math.abs(x1 - x0) / 4)); for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n); p.push([x, y + a * Math.sin((x - x0) / L * TAU)]); } return p; };
  const POLY = [[-30, -16, 32], [4, -30, 34], [34, -8, 30], [-24, 18, 30], [16, 20, 34], [0, 0, 32]];

  /* ── 第 1 步：同一套 DNA，不同的基因打開 ── */
  function step1(c, u) {
    const cells = [
      { x: 246, wall: '#8fc9b0', name: ['胰臟 β 細胞', 'Pancreatic β cell'], on: 0, out: ['做出胰島素', 'Makes insulin'], col: '#9ad17b' },
      { x: 714, wall: '#e59a9a', name: ['紅血球前驅細胞', 'Red blood cell precursor'], on: 1, out: ['做出血紅素', 'Makes hemoglobin'], col: '#f0767a' }];
    cells.forEach((o, k) => {
      const e = ease(seg(u, 0, 0.8)), x = lerp(k ? 1200 : -240, o.x, e), lit = ease(seg(u, 2, 2.8)), g = [x - 72, x + 72], gx = g[o.on];
      c.save(); c.beginPath(); c.ellipse(x, 282, 222, 186, 0, 0, TAU); let q = c.createRadialGradient(x - 60, 200, 30, x, 282, 230); q.addColorStop(0, rgba(o.wall, 0.3)); q.addColorStop(1, rgba(o.wall, 0.12)); c.fillStyle = q; c.fill(); c.lineWidth = 6; c.strokeStyle = rgba(o.wall, 0.8); c.stroke();
      c.beginPath(); c.ellipse(x, 222, 172, 84, 0, 0, TAU); c.fillStyle = 'rgba(14,30,44,0.72)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(163,184,216,0.8)'; c.stroke(); c.restore();
      if (lit > 0) glow(c, gx, 218, 74, ON, 0.42 * lit);
      const col = i => (i === o.on ? mix2(OFF, ON, lit) : OFF);
      helix(c, x - 150, x + 150, 218, 14, 50, q2 => (Math.abs(q2 - g[0]) < 46 ? col(0) : Math.abs(q2 - g[1]) < 46 ? col(1) : DNA));
      label(c, tr(...o.name), x, 76, COL.white, 26);
      fade(c, seg(u, 0.9, 1.4), () => [['胰島素基因', 'Insulin'], ['血紅素基因', 'Hemoglobin']].forEach((s, i) => label(c, tr(...s), g[i], 176, i === o.on && lit > 0.5 ? ON : COL.dim, 22)));
      fade(c, seg(u, 2.4, 2.8), () => [0, 1].forEach(i => label(c, i === o.on ? tr('開', 'on') : tr('關', 'off'), g[i], 262, i === o.on ? ON : COL.dim, 24)));
      /* mRNA 出核，做出蛋白質 */
      const m = ease(seg(u, 3, 4.2)); if (m > 0) { const my = lerp(222, 338, m), mx = lerp(gx, x, m); tube(c, wave(mx - 40, mx + 40, my, 6, 30), RNA, 6); }
      for (let i = 0; i < 5; i++) {
        const t = ease(seg(u, 4.2 + i * 0.35, 4.9 + i * 0.35)); if (t <= 0) continue; const px = lerp(x, x + (i - 2) * 58, t), py = lerp(338, 384 + (i % 2 ? 10 : 0), t), kk = lerp(0.3, 1, t);
        protein(c, px, py, k ? [[-8, -8, 10], [8, -8, 10], [-8, 8, 10], [8, 8, 10]] : [[-6, -4, 9], [7, 4, 10]], o.col, 1, kk);
      }
      fade(c, seg(u, 5.4, 5.9), () => label(c, tr(...o.out), x, 432, o.col, 24));
    });
  }
  function mix2(a, b, t) { const m = mix(a, b, t).match(/\d+/g); return '#' + m.map(v => (+v).toString(16).padStart(2, '0')).join(''); }

  /* ── 第 2 步：轉錄因子 ── */
  function step2(c, u) {
    const y = 318, on = ease(seg(u, 5.6, 6.2));
    const st = [190, 290], pr = [330, 450], ge = [500, 880];
    c.save(); c.strokeStyle = rgba(SITE, 0.6); c.lineWidth = 2.5; c.setLineDash([7, 6]); for (const [a, b] of [st, pr]) { rr(c, a, y - 30, b - a, 60, 12); c.stroke(); } c.restore();
    if (on > 0) glow(c, 690, y, 200, ON, 0.16 * on);
    /* 先演沒有轉錄因子：聚合酶碰一下就滑走 */
    const a = seg(u, 0.7, 1.5), b = seg(u, 1.6, 2.7), t = ease(seg(u, 3, 3.9)), p = ease(seg(u, 4.2, 5.1)), mv = ease(seg(u, 5.4, 7.5));
    const second = u >= 2.8, px = second ? lerp(1060, 392, p) + 400 * mv : lerp(560, 392, ease(a)) + 60 * Math.sin(PI * b) + 520 * b * b, py = second ? lerp(150, y - 8, p) : lerp(60, y - 14, ease(a)) + (b > 0 ? -330 * b * b : 0);
    const back = second ? p >= 1 : a >= 1 && b <= 0;
    if (back) protein(c, px, py, POLY, RNAP, 0.85);
    helix(c, 40, 920, y, 16, 56, x => (x > ge[0] && x < ge[1] ? mix2(OFF, ON, on) : x > st[0] && x < st[1] ? '#b8f0a4' : DNA));
    if (!back) protein(c, px, py, POLY, RNAP, 0.85);
    if (second || a > 0.4) fade(c, second ? seg(p, 0.6, 1) : 1 - seg(b, 0.2, 0.5), () => label(c, tr('RNA 聚合酶', 'RNA polymerase'), px + 6, py - 104, '#a9d3d9', 24));
    if (t > 0) { const tx = lerp(-80, 240, t), ty = lerp(120, y - 46, t); protein(c, tx, ty, [[-24, -10, 30], [22, -12, 32], [-30, 24, 17], [30, 24, 17], [0, 2, 28]], TF, 1); const h = Math.sin(PI * seg(u, 3.8, 4.4)); if (h > 0) glow(c, 240, y - 20, 64, COL.white, 0.6 * h); fade(c, seg(u, 3.4, 3.8), () => label(c, tr('轉錄因子', 'Transcription factor'), tx, ty - 98, TF, 24)); }
    label(c, tr('特定序列', 'Specific site'), 236, y + 56, SITE, 24); label(c, tr('啟動子', 'Promoter'), 390, y + 56, SITE, 24); label(c, tr('基因', 'Gene'), 690, y + 56, on > 0.5 ? ON : COL.dim, 24);
    if (mv > 0.03) { const x1 = px - 10, L = 330 * mv; tube(c, wave(x1 - L, x1, y - 78, 8, 60).map((q, i, A) => [q[0], q[1] + 62 * Math.pow(i / (A.length - 1), 5)]), RNA, 8); fade(c, seg(u, 6.6, 7), () => label(c, 'mRNA', x1 - L * 0.55, y - 116, RNA, 24)); }
    fade(c, seg(u, 0.5, 0.9) * (1 - seg(u, 2.8, 3)), () => label(c, tr('沒有轉錄因子：停不住', 'No transcription factor: it slips away'), 480, 440, COL.dim, 26));
    fade(c, seg(u, 4.9, 5.3), () => label(c, tr('有轉錄因子：停得穩，開始轉錄', 'With it: the polymerase stays and starts'), 480, 440, COL.white, 26));
  }

  /* ── 第 3 步：染色質 ── */
  const LOOSE = [84, 206, 328, 632, 754, 876];
  function step3(c, u) {
    const o = ease(seg(u, 3.5, 5.1)), y0 = 262, r = 40, P = i => [lerp(480 + (i - 2.5) * 62, LOOSE[i], o), y0 + (i % 2 ? 36 : -36) * (1 - 0.75 * o)];
    const tfIn = ease(seg(u, 5.2, 6.1)), plIn = ease(seg(u, 5.7, 6.7));
    /* 連接的 DNA（在後面） */
    for (let i = -1; i < 6; i++) {
      const a = i < 0 ? [P(0)[0] - 200, y0] : [P(i)[0] + r, P(i)[1] - 14], b = i > 4 ? [P(5)[0] + 200, y0] : [P(i + 1)[0] - r, P(i + 1)[1] + 14], pts = [];
      for (let k = 0; k <= 30; k++) { const t = k / 30, s = t * t * (3 - 2 * t); pts.push([lerp(a[0], b[0], t), lerp(a[1], b[1], s)]); }
      if (i === 2 && o > 0.2) { if (plIn >= 1) protein(c, 508, y0 - 6, POLY, RNAP, 0.85, 0.9); tube(c, pts, DNA, 9); const g = seg(o, 0.2, 0.6); fade(c, g, () => tube(c, pts.slice(8, 24), ON, 9)); } else tube(c, pts, DNA, 9);
    }
    for (let i = 0; i < 6; i++) {
      const [x, y] = P(i);
      /* 組蛋白尾端與乙醯基 */
      [-118, -62, 62, 118].forEach((d, j) => {
        const a = d * PI / 180, n = [Math.cos(a), Math.sin(a)], pts = []; for (let k = 0; k <= 12; k++) { const s = 30 + k * 2.9, w = 5 * Math.sin(k / 12 * TAU); pts.push([x + n[0] * s - n[1] * w, y + n[1] * s + n[0] * w]); } tube(c, pts, '#c9b3ee', 5);
        const t0 = 1.6 + ((i * 5 + j * 3) % 11) * 0.12, e = ease(seg(u, t0, t0 + 0.7)); if (e > 0) { const q = pts[12], s = j < 2 ? -1 : 1; ball(c, lerp(q[0] + 60 * (j % 2 ? 1 : -1), q[0], e), lerp(q[1] + s * 80, q[1], e), 9, UB); }
      });
      protein(c, x, y, [[-15, -14, 24], [15, -14, 24], [-15, 14, 24], [15, 14, 24]], HIST, 1);
      for (const dy of [-14, 10]) { const pts = []; for (let k = 0; k <= 16; k++) { const t = k / 16; pts.push([x - r + 2 * r * t, y + dy + 4 - 8 * t + 11 * Math.sin(PI * t)]); } tube(c, pts, DNA, 9); }
    }
    if (plIn > 0 && plIn < 1) protein(c, lerp(640, 508, plIn), lerp(-70, y0 - 6, plIn), POLY, RNAP, 0.85, 0.9);
    if (tfIn > 0) protein(c, lerp(300, 424, tfIn), lerp(-60, y0 - 30, tfIn), [[-9, -8, 17], [10, -9, 18], [-10, 13, 9], [11, 13, 9]], TF, 1);
    const pre = 1 - seg(u, 3.4, 3.7);
    fade(c, seg(u, 0.5, 0.9) * pre, () => { label(c, tr('組蛋白', 'Histones'), 190, 206, '#c9b3ee', 26); arrow(c, 250, 214, 284, 222, '#c9b3ee', 3.5, 12); label(c, 'DNA', 740, 320, DNA, 26); arrow(c, 704, 314, 668, 302, DNA, 3.5, 12); });
    fade(c, seg(u, 0.5, 0.9) * (1 - seg(u, 1.9, 2.1)), () => label(c, tr('纏得緊，啟動子被蓋住', 'Tightly packed: promoter hidden'), 480, 420, COL.white, 26));
    fade(c, seg(u, 2.2, 2.6) * pre, () => label(c, tr('乙醯基接上組蛋白尾端', 'Acetyl groups join the histone tails'), 480, 420, UB, 26));
    fade(c, seg(u, 5, 5.4), () => { label(c, tr('啟動子露出來', 'Promoter exposed'), 480, 356, ON, 26); label(c, tr('染色質鬆開', 'Chromatin loosens'), 480, 420, COL.white, 26); });
    fade(c, seg(u, 6.2, 6.6), () => { label(c, tr('轉錄因子', 'Factor'), 404, 154, TF, 24); label(c, tr('RNA 聚合酶', 'RNA polymerase'), tr(560, 570), 154, '#a9d3d9', 24); });
  }

  /* ── 第 4、5 步：HIF ── */
  const HL = [[-28, 1, 24], [0, -4, 28], [28, 1, 24]], YH = 128;
  const hifA = (c, x, y, k, a) => { protein(c, x, y, HL, HA, a == null ? 1 : a, k); if ((k || 1) > 0.95) fade(c, a == null ? 1 : a, () => ink(c, 'HIF-1α', x, y - 2)); };
  const hifB = (c, x, y) => { protein(c, x, y, HL, HB, 1); ink(c, 'HIF-1β', x, y - 2); };
  function hydroxyl(c, x, y) { c.save(); c.strokeStyle = COL.white; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y + 20); c.lineTo(x, y + 34); c.stroke(); c.restore(); ball(c, x, y + 44, 17, '#ff9d92'); ink(c, 'OH', x, y + 43); }
  function vhl(c, x, y) { protein(c, x, y, [[-24, 6, 22], [24, 6, 22], [-28, -10, 13], [28, -10, 13], [0, 10, 24]], VHL, 1); ink(c, 'VHL', x, y + 10); }
  function maker(c) { tube(c, wave(22, 150, YH + 46, 5, 50), RNA, 6); protein(c, 84, YH + 40, [[-14, -14, 22], [14, -14, 22], [0, -22, 22]], '#5f7fae', 1); protein(c, 84, YH + 64, [[-14, 0, 13], [14, 0, 13], [0, 2, 13]], '#8fa4c9', 1); }
  function proteasome(c, dx) { for (const [x, h] of [[-54, 38], [-18, 46], [18, 46], [54, 38]]) protein(c, 806 + x + dx, YH, [[0, -h + 16, 19], [0, -h / 3, 19], [0, h / 3, 19], [0, h - 16, 19]], PROT, 1); }
  const BITS = [[-52, 74], [-22, 86], [8, 72], [36, 88], [62, 74], [-8, 100]];
  /* 一個 HIF-1α 從製造到分解；t＝它自己的時間（秒） */
  function doomed(c, t, dx) {
    if (t <= 0) return;
    const m1 = ease(seg(t, 0.5, 1.2)), m2 = ease(seg(t, 2.3, 3.1)), m3 = ease(seg(t, 4.9, 5.7)), x = lerp(lerp(lerp(96, 290, m1), 510, m2), 742, m3), k = lerp(0.3, 1, ease(seg(t, 0, 0.5))) * lerp(1, 0.55, ease(seg(t, 5.4, 5.7)));
    const oh = ease(seg(t, 1.5, 2.1)), v = ease(seg(t, 2.9, 3.5)), vo = ease(seg(t, 4.6, 5.1));
    if (t < 5.75) {
      if (v > 0 && vo < 1) vhl(c, x - 40 * vo, lerp(YH + 160, YH + 74, v));
      if (m3 < 0.75) { if (oh >= 1) hydroxyl(c, x, YH); else if (oh > 0) { const q = 1 - oh; ball(c, x + 70 * q, YH + 44 + 50 * q, 17, '#ff9d92'); ink(c, 'OH', x + 70 * q, YH + 43 + 50 * q); } }
      hifA(c, x, YH, k);
      for (let i = 0; i < 4; i++) { const e = ease(seg(t, 3.5 + i * 0.27, 3.9 + i * 0.27)); if (e <= 0 || m3 > 0.7) continue; ball(c, x + lerp(150, 50 + i * 21, e), YH - 14 - lerp(28, i % 2 ? 16 : 4, e), 12, UB); }
    }
    const b = ease(seg(t, 5.8, 6.7)); if (b > 0) BITS.forEach(([bx, by], i) => ball(c, 806 + dx + bx * lerp(0.4, 1, b), YH + lerp(20, by, b), 8 - (i % 3), HA));
  }
  /* 細胞核：左右各一段 DNA（結合處＋基因） */
  const GENE = [{ s: 146, g: [262, 452], n: ['EPO（紅血球生成素）基因', 'EPO gene'] }, { s: 594, g: [710, 900], n: ['血管新生基因', 'Blood-vessel growth genes'] }], YD = 424;
  function nucleus(c, on) {
    c.save(); rr(c, 22, 288, 916, 200, 36); c.fillStyle = 'rgba(14,30,44,0.72)'; c.fill(); c.lineWidth = 4; c.strokeStyle = 'rgba(163,184,216,0.8)'; c.stroke(); c.restore();
    label(c, tr('細胞核', 'Nucleus'), 872, 312, '#a9bede', 24);
  }
  const strips = (c, on) => GENE.forEach(o => { if (on > 0) glow(c, (o.g[0] + o.g[1]) / 2, YD, 100, ON, 0.3 * on); helix(c, o.s - 98, o.g[1] + 10, YD, 13, 50, x => (x > o.g[0] && x < o.g[1] ? mix2(OFF, ON, on) : Math.abs(x - o.s) < 44 ? '#d9e2dd' : DNA)); });
  const names = (c, on, a) => GENE.forEach(o => fade(c, a, () => label(c, tr(...o.n) + tr('：', ': ') + (on ? tr('開', 'on') : tr('關', 'off')), (o.s - 98 + o.g[1] + 10) / 2, 464, on ? ON : COL.dim, 22)));

  function step4(c, u) {
    nucleus(c); strips(c, 0); names(c, 0, 1);
    maker(c); proteasome(c, 0);
    /* 飄著的 O₂ */
    const o2 = (x, y) => { ball(c, x - 9, y, 11, OXY); ball(c, x + 9, y, 11, OXY); };
    const S = [0.3, 4.4];
    [[212, 84], [388, 92], [662, 196], [196, 214]].forEach(([x, y], i) => o2(x + 5 * Math.sin(u * 1.3 + i * 2), y + 4 * Math.cos(u * 1.1 + i)));
    S.forEach(s => { const q = seg(u, s + 1.1, s + 1.6); if (q > 0 && q < 1) o2(lerp(380, 312, q), lerp(80, YH + 38, q)); });
    S.forEach(s => doomed(c, u - s, 0));
    label(c, 'O₂', 442, 92, '#ffb3a8', 26);
    label(c, tr('一直製造', 'Always made'), 100, 262, COL.white, 22);
    fade(c, seg(u, 1.4, 1.8), () => label(c, tr('脯胺酸加上 –OH', 'Proline gets –OH'), 296, 262, '#ffb3a8', 22));
    fade(c, seg(u, 3.4, 3.8), () => label(c, tr('VHL 認出，加泛素', 'VHL tags it: ubiquitin'), 540, 262, UB, 22));
    fade(c, seg(u, 5.6, 6), () => label(c, tr('蛋白酶體分解', 'Proteasome: broken down'), tr(806, 802), 262, COL.white, 22));
  }

  const SPOT = [[272, 116], [392, 116], [512, 116], [332, 178], [452, 178]];
  function step5(c, u) {
    const on = ease(seg(u, 5.9, 6.6)), out = ease(seg(u, 1.2, 1.9));
    nucleus(c); maker(c);
    /* 上一步剩下的那個先走完，蛋白酶體與 O₂ 退場 */
    if (out < 1) { proteasome(c, 360 * out); doomed(c, 4.6 + 2 * u, 360 * out); }
    const q = seg(u, 0, 0.9); if (q < 1) [[212, 84], [388, 92], [662, 196], [196, 214]].forEach(([x, y], i) => { ball(c, x - 9 + 5 * Math.sin(11.7 + i * 2), y - 330 * q * q + 4 * Math.cos(9.9 + i), 11, OXY); ball(c, x + 9 + 5 * Math.sin(11.7 + i * 2), y - 330 * q * q + 4 * Math.cos(9.9 + i), 11, OXY); });
    label(c, tr('一直製造', 'Always made'), 100, 262, COL.white, 22);
    fade(c, seg(u, 0.8, 1.2), () => label(c, tr('O₂ 不足', 'Low O₂'), 100, 84, '#ffb3a8', 26));
    /* VHL 靠過來，認不得，退開 */
    const va = ease(seg(u, 1.9, 2.8)), vb = ease(seg(u, 2.9, 3.6)); if (va > 0) vhl(c, lerp(1040, 612, va) + 170 * vb, 160 - 20 * vb);
    fade(c, seg(u, 3.2, 3.6), () => label(c, tr('沒有 –OH，VHL 不認得', 'No –OH: VHL ignores it'), 782, 218, VHL, 24));
    /* 聚合酶在 DNA 後面，β 先在核內等 */
    const mv = ease(seg(u, 6.1, 8.2)), pin = ease(seg(u, 5.2, 5.9)), go = i => ease(seg(u, 3.7 + i * 0.15, 4.8 + i * 0.15)), jb = ease(seg(u, 4.5, 5.1));
    GENE.forEach(o => { if (pin >= 1) protein(c, o.g[0] + 26 + 118 * mv, YD - 4, POLY, RNAP, 0.85, 0.6); });
    strips(c, on); names(c, 0, 1 - seg(u, 5.8, 6.1)); names(c, 1, seg(u, 6.2, 6.6));
    GENE.forEach((o, i) => {
      if (pin > 0 && pin < 1) protein(c, o.g[0] + 26 + 140 * (1 - pin), YD - 4 - 80 * (1 - pin), POLY, RNAP, 0.85 * seg(pin, 0, 0.3), 0.6);
      hifB(c, lerp(o.s + 110, o.s + 48, jb), lerp(352, YD - 38, jb));
      if (mv > 0.05) { const x1 = o.g[0] + 22 + 118 * mv, L = 104 * mv; tube(c, wave(x1 - L, x1, YD - 58, 5, 40).map((p, k, A) => [p[0] + 14, p[1] + 34 * Math.pow(k / (A.length - 1), 5)]), RNA, 6); }
      const h = Math.sin(PI * seg(u, 4.9, 5.5)); if (h > 0) glow(c, o.s, YD - 30, 80, COL.white, 0.5 * h);
    });
    fade(c, seg(u, 7.4, 7.8), () => GENE.forEach(o => label(c, 'mRNA', o.g[0] + 76, YD - 86, RNA, 22)));
    for (let i = 4; i >= 0; i--) {
      const s = 1.1 + i * 0.38, e = ease(seg(u, s, s + 0.9)); if (e <= 0) continue; const [sx, sy] = SPOT[i]; let x = lerp(96, sx, e), y = lerp(YH, sy, e);
      const j = i === 3 ? 0 : i === 4 ? 1 : -1; if (j >= 0) { const g = go(j); x = lerp(x, GENE[j].s - 48, g); y = lerp(y, YD - 38, g); }
      hifA(c, x, y, lerp(0.3, 1, seg(e, 0, 0.4)));
    }
    fade(c, seg(u, 3, 3.4) , () => label(c, tr('HIF-1α 累積', 'HIF-1α builds up'), 392, 226, HA, 24));
  }

  function slide(c, u, prev, next) {
    const e = ease(seg(u, 0, 0.6));
    if (e < 1) { c.save(); c.translate(-980 * e, 0); prev(); c.restore(); }
    c.save(); c.translate(980 * (1 - e), 0); next(); c.restore();
  }
  const TOP = [
    ['同樣的基因，不同的用法', 'Same genes, used differently'],
    ['轉錄因子招來 RNA 聚合酶', 'Transcription factors bring in the polymerase'],
    ['鬆開染色質', 'Loosening chromatin'],
    ['氧氣充足：HIF-1α 一做好就被分解', 'Enough O₂: HIF-1α is destroyed'],
    ['缺氧：HIF-1α 留下來，打開基因', 'Low O₂: HIF-1α stays and turns genes on']
  ];
  const KEY = [
    ['幾乎是同一套 DNA，打開的基因不同，做出的蛋白質就不同', 'Nearly the same DNA, but different genes on, so different proteins'],
    ['轉錄因子認出特定序列，幫 RNA 聚合酶停在啟動子', 'The factor binds its site and helps the polymerase stay'],
    ['組蛋白加上乙醯基後染色質變鬆，通常比較容易轉錄', 'Acetylated histones loosen chromatin; transcription is usually easier'],
    ['有 O₂ 才加得上 –OH；VHL 認得它，基因不開', 'With O₂, –OH is added, VHL recognises it, and the genes stay off'],
    ['HIF-1α 和 HIF-1β 結合到 DNA，啟動 EPO 與血管新生基因', 'HIF-1α joins HIF-1β on DNA and starts EPO and vessel genes']
  ];
  W5.register('reg', {
    canvas: 'cvs-reg',
    steps: [8, 8, 8, 9, 9],
    draw(c, s) {
      const u = s.u; Bio12.backdrop(c);
      if (s.n === 1) step1(c, u); else if (s.n === 2) slide(c, u, () => step1(c, 8), () => step2(c, u));
      else if (s.n === 3) slide(c, u, () => step2(c, 8), () => step3(c, u)); else if (s.n === 4) slide(c, u, () => step3(c, 8), () => step4(c, u)); else step5(c, u);
      Bio12.caption(c, TOP[s.n - 1], KEY[s.n - 1]);
    }
  });
})();
