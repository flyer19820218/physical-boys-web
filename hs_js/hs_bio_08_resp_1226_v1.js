/* hs_bio_08 ｜ 第 3 支動畫：一顆葡萄糖的旅程（有氧與發酵）
   每一顆灰白球＝1 個碳，從頭到尾不會多也不會少；空心圈＝它原本的位置。
   一律以「1 個葡萄糖」計帳：2 個丙酮酸同時走上下兩條。電子（藍）兩個一組，由 NADH／FADH₂ 帶著。 */
(() => {
  'use strict';
  if (!window.W5) return;
  const { COL, TAU, ease, lerp, seg, rgba, rr, label, pill, ball, glow, arrow, font } = W5;
  const PI = Math.PI, INK = '#12302a', CC = '#c9d6cf', isEN = () => tr('z', 'e') === 'e';
  const E = (u, a, b) => ease(seg(u, a, b));
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  const hx = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16).padStart(2, '0')).join('');
  const glyph = (c, t, x, y, size, col) => { c.save(); c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col || INK; c.fillText(t, x, y); c.restore(); };
  function kf(t, K) { if (t <= K[0][0]) return [K[0][1], K[0][2]]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], e = E(t, a[0], b[0]); return [lerp(a[1], b[1], e), lerp(a[2], b[2], e)]; } const z = K[K.length - 1]; return [z[1], z[2]]; }

  /* ── 零件 ── */
  const R = 16, GAP = 31, OX = COL.red, LIP = hx(COL.yellow, COL.dim, 0.62);
  const carbon = (c, x, y) => { ball(c, x, y, R, CC); glyph(c, 'C', x, y + 1, 20); };
  const ring = (c, x, y) => { c.save(); c.strokeStyle = rgba(CC, 0.4); c.lineWidth = 2; c.setLineDash([4, 5]); c.beginPath(); c.arc(x, y, R - 1, 0, TAU); c.stroke(); c.restore(); };
  const bond = (c, a, b) => { c.save(); c.strokeStyle = hx(CC, COL.deep, 0.35); c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); c.restore(); };
  const cx = (x, n, i) => x + (i - (n - 1) / 2) * GAP;
  function chain(c, x, y, n, ghost) { if (ghost) { for (let i = 0; i < n; i++) ring(c, cx(x, n, i), y); return; } bond(c, [cx(x, n, 0), y], [cx(x, n, n - 1), y]); for (let i = 0; i < n; i++) carbon(c, cx(x, n, i), y); }
  function co2(c, x, y, k) { k = k == null ? 1 : k; fade(c, k, () => { for (const s of [-1, 1]) { ball(c, x + s * 24 * k, y, 12, OX); glyph(c, 'O', x + s * 24 * k, y + 1, 20, COL.white); } }); carbon(c, x, y); }
  function electron(c, x, y, a) { fade(c, a == null ? 1 : a, () => { glow(c, x, y, 17, COL.electron, 0.5); ball(c, x, y, 8, COL.electron); c.strokeStyle = INK; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x + 4, y); c.stroke(); }); }
  const TC = { 'NADH': COL.green, 'FADH₂': COL.green, 'NAD⁺': COL.dim, 'ATP': COL.yellow, 'ADP': COL.dim, 'CoA': COL.orange };
  function tok(c, t, x, y, noE) { pill(c, t, x, y, TC[t], 22); if (!noE && (t === 'NADH' || t === 'FADH₂')) { electron(c, x - 10, y - 20); electron(c, x + 10, y - 20); } }
  const place = (c, z, e) => label(c, tr(z, e), 24, 82, COL.white, 24, 'left');
  const ledger = (c, a, z, e) => fade(c, a, () => label(c, tr(z, e), 936, 82, CC, 24, 'right'));

  /* ── 第 1 步：糖解作用 ── */
  const LA = [205, 345];
  function step1(c, u) {
    place(c, '細胞質', 'Cytoplasm'); ledger(c, seg(u, 4.6, 5), '碳：6 → 3 + 3', 'Carbon: 6 → 3 + 3');
    chain(c, 140, 275, 6, true); label(c, tr('葡萄糖', 'Glucose'), 140, 322, COL.white, 26);
    fade(c, seg(u, 0.2, 0.6), () => pill(c, tr('不需要 O₂', 'No O₂ needed'), 140, 180, COL.teal, 24));
    const m = E(u, 0.9, 2), sp = E(u, 3, 3.8), go = E(u, 3.9, 5.8), X = lerp(140, 380, m), hot = Math.sin(PI * seg(u, 2.3, 3.6));
    if (hot > 0) glow(c, 380, 275, 130, COL.yellow, 0.4 * hot);
    /* 先花 2 個 ATP */
    for (const s of [-1, 1]) { const e = E(u, 1.8, 2.5), v = E(u, 2.6, 3.2); if (u < 3.2) fade(c, seg(u, 1.4, 1.8) * (1 - v), () => tok(c, u < 2.5 ? 'ATP' : 'ADP', 380 + s * 50, lerp(170, 226, e))); }
    fade(c, seg(u, 1.5, 1.9) * (1 - seg(u, 3.1, 3.4)), () => label(c, tr('先花 2 個 ATP', 'Spend 2 ATP first'), 380, 128, COL.yellow, 24));
    if (sp <= 0) chain(c, X, 275, 6); else LA.forEach((y, k) => { const x = lerp(lerp(380 + (k ? 1 : -1) * 1.5 * GAP, 400, sp), 810, go); chain(c, x, lerp(275, y, sp), 3); });
    /* 每條：1 NAD⁺ → NADH、2 ADP → 2 ATP */
    LA.forEach((y, k) => {
      const sg = -1, t = 4.6, e = E(u, t, t + 0.6), y0 = y - 54;
      fade(c, seg(u, 3.6, 4), () => { tok(c, u < t + 0.55 ? 'NAD⁺' : 'NADH', 505, y0, true); });
      if (e > 0) for (const s of [-1, 1]) electron(c, lerp(568 + s * 10, 505 + s * 10, e) + 16 * Math.sin(PI * e), lerp(y - 14, y0 - 20, e), seg(u, t, t + 0.15));
      for (const j of [0, 1]) { const q = t + 0.35 + j * 0.25; fade(c, seg(u, 3.6, 4), () => { if (u >= q) glow(c, 610 + j * 84, y0, 46, COL.yellow, 0.7 * (1 - seg(u, q, q + 0.8)) + 0.08); tok(c, u < q ? 'ADP' : 'ATP', 610 + j * 84, y0); }); }
    });
    fade(c, seg(u, 5.6, 6), () => { LA.forEach(y => label(c, tr('丙酮酸', 'Pyruvate'), 810, y + 42, COL.white, 26)); });
    fade(c, seg(u, 3.6, 4), () => LA.forEach(y => { fade(c, 0.6, () => arrow(c, 460, y, 744, y, COL.dim, 3, 12)); }));
    if (go > 0 && go < 1) LA.forEach(y => chain(c, lerp(400, 810, go), y, 3));
    fade(c, seg(u, 6.4, 6.8), () => pill(c, tr('花 2、做 4 → 淨得 2 ATP', 'Spend 2, make 4 → net 2 ATP'), isEN() ? 330 : 350, 455, COL.yellow, 26));
    fade(c, seg(u, 6.9, 7.3), () => pill(c, '2 NADH', isEN() ? 650 : 620, 455, COL.green, 26));
  }

  /* ── 粒線體的膜 ── */
  function membranes(c) {
    c.save(); c.fillStyle = rgba(COL.teal, 0.09); c.fillRect(318, 56, 642, 434); c.fillStyle = rgba(COL.proton, 0.13); c.fillRect(268, 56, 50, 434);
    c.lineWidth = 9; c.strokeStyle = hx(COL.dim, COL.teal, 0.25); c.beginPath(); c.moveTo(268, 56); c.lineTo(268, 490); c.stroke(); c.strokeStyle = LIP; c.beginPath(); c.moveTo(318, 56); c.lineTo(318, 490); c.stroke();
    for (const y of LB) for (const x of [268, 318]) { for (const s of [-1, 1]) { rr(c, x - 13, y + s * 30 - 9, 26, 18, 8); c.fillStyle = hx(COL.teal, COL.panel, 0.4); c.fill(); c.strokeStyle = hx(COL.teal, COL.white, 0.3); c.lineWidth = 2; c.stroke(); } c.fillStyle = hx(COL.panel, COL.teal, 0.12); c.fillRect(x - 6, y - 21, 12, 42); }
    c.restore();
  }
  const LB = [215, 335];
  function step2(c, u) {
    membranes(c); place(c, '細胞質', 'Cytoplasm'); label(c, tr('粒線體基質', 'Mitochondrial matrix'), 342, 82, COL.white, 24, 'left');
    ledger(c, seg(u, 5.4, 5.8), '碳：3 + 3 → 2 + 2 + 2 CO₂', 'C: 3 + 3 → 2 + 2 + 2 CO₂');
    fade(c, seg(u, 0.2, 0.6), () => pill(c, tr('有 O₂ 時', 'With O₂'), 120, 275, COL.teal, 24));
    LB.forEach((y, k) => {
      const d = k * 0.35, sg = k ? 1 : -1, m1 = E(u, 0.8 + d, 2.8 + d), cut = E(u, 3.2 + d, 4.3 + d), m2 = E(u, 4.6 + d, 6 + d), yo = y + sg * 78;
      chain(c, 120, y, 3, true); label(c, tr('丙酮酸', 'Pyruvate'), 120, y + sg * 42, COL.white, 26);
      const x = lerp(120, 460, m1), rest = lerp(x + GAP / 2, 740, m2);
      if (cut <= 0) chain(c, x, y, 3); else { chain(c, rest, y, 2); co2(c, lerp(460 - GAP, 420, cut), lerp(y, yo, cut), seg(cut, 0.2, 0.9)); }
      /* NAD⁺ 接走電子 */
      const t = 3.5 + d, e = E(u, t, t + 0.6); fade(c, seg(u, 2.4 + d, 2.8 + d), () => tok(c, u < t + 0.55 ? 'NAD⁺' : 'NADH', 560, yo, true));
      if (e > 0) for (const s of [-1, 1]) electron(c, lerp(475 + s * 10, 560 + s * 10, e) - 44 * Math.sin(PI * e), lerp(y - 14, yo - 20, e), seg(u, t, t + 0.15));
      /* CoA 接上 */
      const j = E(u, 4.4 + d, 5 + d); fade(c, seg(u, 3.8 + d, 4.3 + d), () => tok(c, 'CoA', lerp(690, rest + 66, j) , lerp(y, y, j)));
      fade(c, seg(u, 6 + d, 6.4 + d), () => label(c, tr('乙醯 CoA', 'Acetyl CoA'), 775, y + sg * 42, COL.white, 26));
    });
    fade(c, seg(u, 6.7, 7.1), () => { pill(c, tr('一個葡萄糖：2 CO₂、2 NADH', 'Per glucose: 2 CO₂, 2 NADH'), 740, 275, COL.yellow, 24); });
  }

  /* ── 第 3 步：克氏循環 ── */
  const KX = 390, KY = 300, KR = 106, DA = 0.29, F0 = 249 * PI / 180, TURN = 3.2, TS = [0.95, 4.75];
  const onRing = (a, r) => [KX + (r || KR) * Math.cos(a), KY + (r || KR) * Math.sin(a)];
  const phi = p => F0 + p * (TAU + 2 * DA);
  const OUT = [[0.12, 'C', 0], [0.15, 'NADH', 0], [0.24, 'C', 1], [0.27, 'NADH', 1], [0.36, 'ATP', 0], [0.5, 'FADH₂', 3], [0.6, 'NADH', 2]];
  const PX = [768, 658], PY = [146, 216, 286, 356], CX4 = [306, 392, 478, 564], ACY = [300, 400];
  function step3(c, u) {
    c.save(); c.fillStyle = rgba(COL.teal, 0.09); c.fillRect(0, 56, 960, 434); c.fillStyle = rgba(COL.proton, 0.13); c.fillRect(900, 112, 60, 330);
    c.fillStyle = rgba(LIP, 0.25); c.fillRect(858, 112, 42, 330); for (let y = 118; y < 442; y += 16) for (const x of [858, 900]) ball(c, x, y, 7, LIP);
    for (const [y, col] of [[165, COL.green], [240, COL.dim], [310, COL.pink], [385, COL.red]]) { rr(c, 850, y - 24, 58, 48, 14); c.fillStyle = hx(col, COL.panel, 0.4); c.fill(); c.lineWidth = 2; c.strokeStyle = hx(col, COL.white, 0.3); c.stroke(); } c.restore();
    place(c, '粒線體基質', 'Mitochondrial matrix'); label(c, tr('電子傳遞鏈', 'Transport chain'), isEN() ? 856 : 872, 466, COL.white, 24);
    ledger(c, seg(u, 8, 8.3), '碳：進 2 + 2，出 4 CO₂', 'C: 2 + 2 in, 4 CO₂ out');
    /* 環與方向 */
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 5; c.beginPath(); c.arc(KX, KY, KR, 0, TAU); c.stroke(); c.restore();
    for (const a of [-0.1, PI * 0.5, PI * 0.88]) { const p = onRing(a), q = onRing(a + 0.18); arrow(c, p[0], p[1], q[0], q[1], COL.dim, 4, 17); }
    label(c, tr('克氏循環', 'Krebs cycle'), KX, KY - 16, COL.yellow, 26); label(c, u < 4.4 ? tr('第 1 圈', 'Turn 1') : tr('第 2 圈', 'Turn 2'), KX, KY + 20, COL.white, 24);
    /* 環上的碳：原有 4 個，每圈加入 2、放出 2 */
    TS.forEach((t0, n) => {
      if (n === 0 ? u >= TS[1] : u < TS[1]) return; const p = E(u, t0, t0 + TURN), lin = p, f = phi(lin); const show = [];
      for (let j = 0; j < 6; j++) { if (j > 3 && u < t0) continue; if (j < 2 && lin >= OUT[j * 2][0]) continue; show.push(onRing(f - j * DA)); }
      for (let i = 1; i < show.length; i++) bond(c, show[i - 1], show[i]); show.forEach(q => carbon(c, q[0], q[1]));
    });
    /* 乙醯 CoA 加入 */
    TS.forEach((t0, n) => {
      const e = E(u, t0 - 0.75, t0), y0 = n && u < 3.9 ? ACY[1] : lerp(ACY[n], ACY[0], n ? E(u, 3.6, 4) : 1), home = [96, n ? lerp(ACY[1], ACY[0], E(u, 3.3, 3.9)) : ACY[0]];
      if (u < t0) { const a = [0, 1].map(j => { const q = onRing(F0 - (4 + (1 - j)) * DA), h = [home[0] + (j - 0.5) * GAP, home[1]]; return [lerp(h[0], q[0], e), lerp(h[1], q[1], e)]; }); bond(c, a[0], a[1]); a.forEach(q => carbon(c, q[0], q[1])); }
      fade(c, 1 - seg(u, t0 - 0.5, t0 - 0.1), () => tok(c, 'CoA', home[0] - 32 + (e > 0 ? 0 : 0), home[1] + 36));
      fade(c, (n ? seg(u, 3.5, 3.9) : 1) * (1 - seg(u, t0 - 0.6, t0 - 0.2)), () => label(c, tr('乙醯 CoA', 'Acetyl CoA'), isEN() ? 90 : 84, ACY[0] - 40, COL.white, 24));
    });
    /* 產物 */
    TS.forEach((t0, n) => OUT.forEach(([at, what, i]) => {
      let t = t0; while (E(t, t0, t0 + TURN) < at) t += 0.02; const v = u - t; if (v < 0) return; const w0 = 1 - seg(v, 0, 0.9), e = 1 - w0 * w0 * w0;
      const a = phi(at) - (what === 'C' ? i * DA : 0), s = onRing(a, what === 'C' ? KR : KR + 14);
      if (what === 'C') co2(c, lerp(s[0], CX4[n * 2 + i], e), lerp(s[1], 128, e), seg(v, 0.1, 0.6));
      else if (what === 'ATP') fade(c, seg(v, 0, 0.2), () => { const x = lerp(s[0], 536 - n * 86, e), y = lerp(s[1], 456, e); glow(c, x, y, 46, COL.yellow, 0.5 * (1 - e) + 0.08); tok(c, 'ATP', x, y); });
      else fade(c, seg(v, 0, 0.2), () => {                            /* 停在內膜前；電子交給內膜 */
        const x = lerp(s[0], PX[n], e), y = lerp(s[1], PY[i], e), g = E(v, 0.95, 1.5); pill(c, what, x, y, TC[what], 22);
        for (const k of [-1, 1]) electron(c, lerp(x + k * 10, 878 + k * 10, g), lerp(y - 20, [165, 310, 385, 240][i], g), v < 1.5 ? 1 : 1 - seg(v, 1.7, 2));
      });
    }));
    fade(c, seg(u, 7.9, 8.2), () => { label(c, tr('6 NADH、2 FADH₂', '6 NADH, 2 FADH₂'), 714, 414, COL.green, 24); label(c, '2 ATP', 618, 456, COL.yellow, 24); label(c, '4 CO₂', 210, 128, hx(COL.red, COL.white, 0.4), 24); });
  }

  /* ── 第 4、5 步：發酵 ── */
  const LC = [205, 275], LX = 460, LY = 398, LRX = 190, LRY = 57, OFF = 0.46, P3 = 460, P2 = 625, PE = 806;
  const loopPt = a => [LX + LRX * Math.cos(a), LY + LRY * Math.sin(a)];
  function ferm(c, u, alc) {
    place(c, '細胞質，沒有 O₂', 'Cytoplasm, no O₂');
    ledger(c, seg(u, 5.6, 6), alc ? '碳：3 + 3 → 2 + 2 + 2 CO₂' : '碳：3 + 3 → 3 + 3', alc ? 'C: 3 + 3 → 2 + 2 + 2 CO₂' : 'Carbon: 3 + 3 → 3 + 3');
    /* 迴圈：上半 NADH 往右、下半 NAD⁺ 往左 */
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.4)'; c.lineWidth = 4; c.beginPath(); c.ellipse(LX, LY, LRX, LRY, 0, 0, TAU); c.stroke(); c.restore();
    for (const a of [-1.75, 1.25]) { const p = loopPt(a), q = loopPt(a + 0.1); arrow(c, p[0], p[1], q[0], q[1], COL.dim, 4, 18); }
    /* 糖解的盒子 */
    const run = Math.max(Math.sin(PI * seg(u, 1.2, 2.6)), E(u, 6.9, 7.5) * (0.75 + 0.25 * Math.sin(u * 4)));
    const x3 = E(u, 1.7, 2.7), sh = E(u, 3.4, 4.2), tE = alc ? 4.7 : 4.3, fin = E(u, tE + 0.6, tE + 1.5), cut = alc ? E(u, 3.1, 4) : 0;
    const gl = E(u, 0.4, 1.6); chain(c, 106, 240, 6, true); label(c, tr('葡萄糖', 'Glucose'), 106, 195, COL.white, 26);
    if (u < 1.7) chain(c, lerp(106, 280, gl), 240, 6);
    LC.forEach(y => { if (u >= 1.7) {
      if (!alc) chain(c, lerp(lerp(280, P3, x3), PE, fin), y, 3);
      else { const x = lerp(280, P3, x3); if (cut <= 0) chain(c, x, y, 3); else chain(c, lerp(lerp(P3 + GAP / 2, P2, cut), PE, fin), y, 2); }
    } if (u > 3.6) chain(c, P3, y, 3, true); });
    if (run > 0) glow(c, 278, 240, 125, COL.yellow, 0.4 * run);
    c.save(); rr(c, 214, 168, 128, 144, 18); c.fillStyle = hx(COL.panel, COL.yellow, 0.14); c.fill(); c.strokeStyle = hx(COL.yellow, COL.panel, 0.25); c.lineWidth = 3; c.stroke(); c.restore();
    label(c, tr('糖解', 'Glyco-'), 278, isEN() ? 226 : 226, COL.yellow, 28); label(c, tr('作用', 'lysis'), 278, isEN() ? 258 : 260, COL.yellow, 28);
    fade(c, seg(u, 2, 2.4), () => { for (const k of [0, 1]) tok(c, 'ATP', 236 + k * 84, 134); });
    fade(c, seg(u, 2.4, 2.8), () => label(c, tr('丙酮酸', 'Pyruvate'), P3, 160, COL.white, 26));
    if (alc && cut > 0) LC.forEach((y, k) => { const q = kf(u - k * 0.3, [[3.1, P3 - GAP, y], [3.4, 392, y], [3.8, 392, 116], [4.2, k ? 432 : 524, 116]]); co2(c, q[0], q[1], seg(u, 3.75 + k * 0.3, 4 + k * 0.3)); });
    if (alc) fade(c, seg(u, 4.4, 4.7), () => { label(c, '2 CO₂', 604, 116, hx(COL.red, COL.white, 0.4), 24); label(c, tr('乙醛', isEN() ? 'Acetaldehyde' : ''), isEN() ? 640 : P2, 160, COL.white, isEN() ? 24 : 26); });
    if (alc && fin > 0.5) fade(c, seg(fin, 0.5, 1), () => LC.forEach(y => chain(c, P2, y, 2, true)));
    fade(c, seg(u, tE + 1.3, tE + 1.7), () => label(c, alc ? tr('乙醇（酒精）', 'Ethanol') : tr('乳酸', 'Lactate'), alc && !isEN() ? 826 : PE, 160, COL.white, 26));
    /* NADH ⇄ NAD⁺：在糖解裝上電子，到右端交出去，再繞下半圈回來 */
    const go = E(u, 2.5, 4.1), back = E(u, tE + 0.8, tE + 2.4), got = alc ? P2 : P3, ex = alc ? P2 : lerp(P3, 625, sh);
    for (const k of [0, 1]) {
      const a = PI + go * PI + back * PI + (k ? OFF : -OFF), p = loopPt(a), has = u > 2.4 && u < tE, on = seg(u, 0.1, 0.5);
      fade(c, on, () => tok(c, has ? 'NADH' : 'NAD⁺', p[0], p[1], true));
      const e = E(u, tE, tE + 0.6); if (u > 2.1) for (const s of [-1, 1]) {
        const y = LC[k], mol = [lerp(got, PE, fin) + s * 10, y - 19], src = [278 + s * 10, 318], q = u < tE ? (() => { const l = E(u, 2.1, 2.5); return [lerp(src[0], p[0] + s * 10, l), lerp(src[1], p[1] - 20, l)]; })() : [lerp(p[0] + s * 10, mol[0], e), lerp(p[1] - 20, mol[1], e)];
        electron(c, q[0], q[1], seg(u, 2.1, 2.3));
      }
    }
    fade(c, seg(u, 3.1, 3.5) * (1 - seg(u, tE + 0.7, tE + 1)), () => label(c, tr('送電子過去', 'carrying e⁻'), LX - 20, LY + 4, COL.electron, 24));
    fade(c, seg(u, tE + 1.6, tE + 2), () => label(c, tr('NAD⁺ 回去再用', 'NAD⁺ is reused'), LX + 30, LY + 4, COL.white, 24));
    if (!alc) fade(c, seg(u, 7, 7.4), () => { pill(c, tr('沒有放出 CO₂', 'No CO₂ released'), 806, 336, COL.white, 24); pill(c, tr('只得 2 ATP', 'Only 2 ATP'), 806, 400, COL.yellow, 24); });
    else fade(c, seg(u, 7.2, 7.6), () => {                               /* 小比較：長度照 31：2 */
      c.save(); rr(c, 700, 322, 244, 160, 16); c.fillStyle = 'rgba(11,26,21,0.92)'; c.fill(); c.strokeStyle = COL.yellow; c.lineWidth = 2; c.stroke();
      const g = E(u, 7.4, 8.4); c.fillStyle = COL.teal; rr(c, 716, 370, Math.max(2, 210 * g), 16, 5); c.fill(); c.fillStyle = COL.orange; rr(c, 716, 446, Math.max(2, 13.5 * g), 16, 5); c.fill(); c.restore();
      label(c, tr('有氧：約 30–32 ATP', 'With O₂: ~30–32 ATP'), 716, 348, COL.teal, isEN() ? 21 : 22, 'left'); label(c, tr('發酵：只有 2 ATP', 'Fermenting: 2 ATP'), 716, 424, COL.orange, 22, 'left');
    });
  }

  const HEAD = [['糖解作用：葡萄糖拆成兩半', 'Glycolysis: glucose is split in two'], ['有氧時，丙酮酸進入粒線體', 'With O₂, pyruvate enters the mitochondrion'], ['克氏循環：把碳全部變成 CO₂', 'Krebs cycle: the carbon all leaves as CO₂'], ['乳酸發酵', 'Lactic acid fermentation'], ['酒精發酵', 'Alcoholic fermentation']];
  const KEY = [['1 個葡萄糖（6 個碳）→ 2 個丙酮酸（各 3 個碳）', '1 glucose (6 carbons) → 2 pyruvate (3 carbons each)'], ['每個丙酮酸放出 1 個 CO₂，剩 2 個碳接上 CoA', 'Each pyruvate loses 1 CO₂; the other 2 carbons join CoA'], ['NADH 和 FADH₂ 把電子交給內膜上的電子傳遞鏈', 'NADH and FADH₂ hand electrons to the chain in the inner membrane'], ['丙酮酸接下 NADH 的電子變成乳酸，NAD⁺ 才能回去', 'Pyruvate takes electrons from NADH, so NAD⁺ can go back'], ['先放出 CO₂ 變成乙醛，再接電子變成乙醇', 'CO₂ leaves first; then acetaldehyde takes electrons']];
  const LEN = [9, 8.5, 9.5, 8.5, 9.5], STEPS = [step1, step2, step3, (c, u) => ferm(c, u, false), (c, u) => ferm(c, u, true)];
  function page(c, n, u) { STEPS[n - 1](c, u); label(c, tr(...HEAD[n - 1]), 480, 34, COL.white, 28); label(c, tr(...KEY[n - 1]), 480, 513, COL.yellow, 25); }
  W5.register('resp', {
    canvas: 'cvs-resp', steps: LEN,
    draw(c, s) {
      const g = c.createRadialGradient(480, 250, 60, 480, 270, 620); g.addColorStop(0, '#17382d'); g.addColorStop(1, '#0c1e18'); const bg = () => { c.fillStyle = g; c.fillRect(0, 0, 960, 540); }; bg();
      if (s.n === 1) { fade(c, Math.max(0.02, seg(s.u, 0, 0.4)), () => page(c, 1, s.u)); return; }
      const a = seg(s.u, 0, 0.35); if (a < 1) page(c, s.n - 1, LEN[s.n - 2]);
      fade(c, a, () => { bg(); page(c, s.n, s.u); });
    }
  });
})();
