/* hs_bio_08 ｜ 第 1 支動畫：酵素反應的快慢
   顏色固定：E 青、S 黃、ES 橘、P 綠、抑制劑粉紅。零件的座標都以「酵素中心」為原點，
   受質／抑制劑位移 0 就是剛好嵌進去的位置。活化位被擋住或變形的酵素，一律不畫出產物。 */
(() => {
  'use strict';
  if (!window.W5) return;
  const { COL, ease, lerp, seg, hash, mix, rgba, label, pill, ball, glow, arrow, tw, font } = W5;
  const CE = COL.teal, CS = COL.yellow, CX = COL.coral, CP = COL.green, CI = COL.pink, INK = '#12302a', GREY = '#b3c2bb';
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  const E = (u, a, b) => ease(seg(u, a, b));

  /* 文字：V_{max}、K_{m} 的下標（下標不小於 20px） */
  function rich(c, str, x, y, color, size, align) {
    const parts = str.split(/_\{(\w+)\}/), sub = Math.max(20, size * 0.74);
    const ws = parts.map((p, i) => (p ? tw(c, p, i % 2 ? sub : size) : 0)), total = ws.reduce((a, b) => a + b, 0);
    let px = align === 'left' ? x : align === 'right' ? x - total : x - total / 2;
    parts.forEach((p, i) => { if (p) label(c, p, px, y + (i % 2 ? size * 0.24 : 0), color, i % 2 ? sub : size, 'left'); px += ws[i]; });
  }
  const glyph = (c, t, x, y, size) => { c.save(); c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = INK; c.fillText(t, x, y); c.restore(); };

  /* ── 零件 ── */
  /* 酵素：open＝活化位張開（還沒接受質），def＝活化位變形，site＝底部另一個結合位的深淺 */
  function enzyme(c, x, y, k, o) {
    o = o || {}; const g = o.open || 0, d = o.def || 0, st = o.site || 0;
    const lip = lerp(60 + 16 * g, 76, d), hw = lerp(60 + 8 * g, 68, d), L = (a, b) => lerp(a, b, d);
    c.save(); c.translate(x, y); c.scale(k, k);
    c.beginPath(); c.moveTo(lip, -72); c.lineTo(hw, L(-20, -34));
    c.bezierCurveTo(hw, L(20, -18), 0, L(20, -44), 0, L(-20, -56));
    c.lineTo(-hw / 2, L(14, -32)); c.lineTo(-hw, L(-20, -46)); c.lineTo(-lip, -72);
    c.bezierCurveTo(-lip - 20, -104, -150, -84, -150, 10); c.bezierCurveTo(-150, 85, -90, 118, -30, 118);
    c.lineTo(-24, 118); c.lineTo(-15, 118 - 32 * st); c.lineTo(15, 118 - 32 * st); c.lineTo(24, 118); c.lineTo(30, 118);
    c.bezierCurveTo(90, 118, 150, 85, 150, 10); c.bezierCurveTo(150, -84, lip + 20, -104, lip, -72); c.closePath();
    const q = c.createLinearGradient(-90, -100, 90, 120);
    q.addColorStop(0, mix(CE, '#17332a', 0.3)); q.addColorStop(1, mix(CE, '#0b1a15', 0.62));
    c.fillStyle = q; c.fill(); c.lineJoin = 'round'; c.lineWidth = 2.6 / k; c.strokeStyle = mix(CE, '#ffffff', 0.25); c.stroke(); c.restore();
    if (o.name) label(c, o.name, x, y + 62 * k, COL.white, o.size || 24);
  }
  const TOP = -96;
  const pL = c => { c.moveTo(0, TOP); c.lineTo(-45, TOP); c.quadraticCurveTo(-57, TOP, -57, TOP + 12); c.lineTo(-57, -21); c.lineTo(-30, 9); c.lineTo(0, -22); c.closePath(); };
  const pR = c => { c.moveTo(0, TOP); c.lineTo(45, TOP); c.quadraticCurveTo(57, TOP, 57, TOP + 12); c.lineTo(57, -22); c.bezierCurveTo(57, 15, 0, 15, 0, -22); c.closePath(); };
  function skin(c, k, col) { c.fillStyle = col; c.fill(); c.lineJoin = 'round'; c.lineWidth = 2.2 / k; c.strokeStyle = mix2(col); c.stroke(); }
  const mix2 = col => (col[0] === '#' ? mix(col, '#0b1a15', 0.45) : INK);
  const at = (c, x, y, k, rot, fn) => { c.save(); c.translate(x, y - 44 * k); c.rotate(rot || 0); c.scale(k, k); c.translate(0, 44); fn(); c.restore(); };
  /* 受質：conv 0→1 變成產物的顏色（兩半仍靠在一起） */
  function sub(c, x, y, k, rot, conv, txt) {
    const col = conv ? mix(CS, CP, conv) : CS;
    at(c, x, y, k, rot, () => {
      c.beginPath(); c.moveTo(0, TOP); c.lineTo(-45, TOP); c.quadraticCurveTo(-57, TOP, -57, TOP + 12); c.lineTo(-57, -21); c.lineTo(-30, 9); c.lineTo(0, -22);
      c.bezierCurveTo(0, 15, 57, 15, 57, -22); c.lineTo(57, TOP + 12); c.quadraticCurveTo(57, TOP, 45, TOP); c.closePath(); skin(c, k, col);
      if (conv) { c.globalAlpha *= conv; c.beginPath(); c.moveTo(0, TOP); c.lineTo(0, -22); c.lineWidth = 3 / k; c.strokeStyle = INK; c.stroke(); }
    });
    if (txt) fade(c, 1 - conv * 2, () => glyph(c, 'S', x, y - 52 * k, txt));
  }
  /* 一塊產物：side -1 左（尖底）、1 右（圓底） */
  function prod(c, x, y, k, side, rot, txt) {
    c.save(); c.translate(x + side * 28.5 * k, y - 44 * k); c.rotate(rot || 0); c.scale(k, k); c.translate(-side * 28.5, 44);
    c.beginPath(); (side < 0 ? pL : pR)(c); skin(c, k, CP); c.restore();
    if (txt) glyph(c, 'P', x + side * 28.5 * k, y - 52 * k, txt);
  }
  /* 競爭型抑制劑：底部像受質，所以卡得進活化位；上面是圓頂 */
  function inhA(c, x, y, k, rot) {
    at(c, x, y, k, rot, () => { c.beginPath(); c.moveTo(-57, -40); c.lineTo(-57, -21); c.lineTo(-30, 9); c.lineTo(0, -22); c.bezierCurveTo(0, 15, 57, 15, 57, -22); c.lineTo(57, -40); c.bezierCurveTo(57, -108, -57, -108, -57, -40); c.closePath(); skin(c, k, CI); });
  }
  /* 另一類抑制劑：接在底部的結合位 */
  function inhB(c, x, y, k) {
    c.save(); c.translate(x, y); c.scale(k, k); c.beginPath();
    [[-12, 90], [12, 90], [21, 120], [34, 126], [34, 162], [-34, 162], [-34, 126], [-21, 120]].forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath(); skin(c, k, CI); c.restore();
  }

  /* ── 反應式（第 1、2 步共用同一個位置，逐項寫出） ── */
  const TOK = [['E', CE], ['+', COL.white], ['S', CS], ['→', COL.white], ['ES', CX], ['→', COL.white], ['E', CE], ['+', COL.white], ['P', CP]];
  function equation(c, al) {
    const z = 36, gap = 16, w = TOK.map(t => tw(c, t[0], z)), total = w.reduce((a, b) => a + b, 0) + gap * 8; let x = 480 - total / 2;
    TOK.forEach((t, i) => { fade(c, al(i), () => label(c, t[0], x + w[i] / 2, 88, t[1], z)); x += w[i] + gap; });
  }

  /* ── 第 1、2 步：一顆酵素 ── */
  const X0 = 480, Y0 = 352, K = 1.08;
  /* 受質的路線：左邊漂到活化位正上方，再往下嵌入；e1、e2 是兩段進度 */
  function approach(e1, e2, u) {
    const x = lerp(-80, X0, e1), y = lerp(330, Y0 - 108, e1) - 34 * Math.sin(Math.PI * e1) + (1 - e2) * 3 * Math.sin(u * 3);
    return [x, lerp(y, Y0, e2), -0.55 * (1 - e1)];
  }
  function step1(c, u) {
    const e1 = E(u, 0.8, 3.6), e2 = E(u, 3.6, 4.8), fit = E(u, 4.5, 5.2), p = approach(e1, e2, u);
    equation(c, i => (i === 0 ? seg(u, 0.4, 0.8) : i < 3 ? seg(u, 1.8, 2.2) : i < 5 ? seg(u, 5.1, 5.5) : 0));
    if (fit > 0) glow(c, X0, Y0 - 40, 210, CX, 0.4 * Math.sin(Math.PI * seg(u, 4.6, 6)) + 0.12 * fit);
    enzyme(c, X0, Y0, K, { open: 1 - fit, name: 'E', size: 38 });
    sub(c, p[0], p[1], K, p[2], 0, 36);
    label(c, tr('E 酵素', 'E: enzyme'), 180, 440, CE, 28); arrow(c, 254, 432, 322, 414, CE, 3, 12);
    fade(c, seg(u, 0.5, 0.9) * (1 - seg(u, 3.4, 3.8)), () => { label(c, tr('活化位', 'Active site'), 632, 176, COL.white, 28, 'left'); arrow(c, 620, 190, 506, 306, COL.white, 3, 13); });
    fade(c, seg(u, 2.4, 2.65) * (1 - seg(u, 4.5, 4.9)), () => label(c, tr('S 受質', 'S: substrate'), p[0] - 84, Math.min(p[1] - 64, 206), CS, 28, 'right'));
    fade(c, seg(u, 5.1, 5.5), () => { pill(c, tr('ES 複合體', 'ES complex'), 790, 262, CX, 28); });
    fade(c, seg(u, 5.6, 6), () => label(c, tr('活化位貼緊受質', 'Site closes on S'), 800, 316, COL.white, 24));
  }
  function step2(c, u) {
    const conv = E(u, 0.9, 1.9), up = E(u, 2, 2.9), out = E(u, 2.7, 4.1);
    const e1 = E(u, 4.7, 6.5), e2 = E(u, 6.5, 7.3), fit = E(u, 7.1, 7.6), open = Math.max(0, E(u, 2.1, 2.7) - fit), p = approach(e1, e2, u);
    equation(c, i => (i < 5 ? 1 : i === 5 ? seg(u, 1.9, 2.2) : i === 6 ? seg(u, 2.7, 3) : seg(u, 3.1, 3.5)));
    const g = Math.sin(Math.PI * seg(u, 0.7, 2.2)); if (g > 0) glow(c, X0, Y0 - 40, 210, CP, 0.5 * g);
    if (fit > 0) glow(c, X0, Y0 - 40, 210, CX, 0.14 * fit);
    enzyme(c, X0, Y0, K, { open, name: 'E', size: 38 });
    if (u < 2) sub(c, X0, Y0, K, 0, conv, 36);
    else [[-1, 762, 268], [1, 802, 268]].forEach(([sd, tx, ty]) => prod(c, lerp(X0 + sd * 4 * up, tx, out), lerp(Y0 - 104 * up, ty, out) - 26 * Math.sin(Math.PI * out), K, sd, sd * 0.14 * out, 30 * E(u, 1.9, 2.2)));
    if (u > 4.6) sub(c, p[0], p[1], K, p[2], 0, 36);
    fade(c, seg(u, 1, 1.4) * (1 - seg(u, 2.2, 2.5)), () => label(c, tr('受質變成產物', 'S becomes products'), 800, 268, CP, 26));
    fade(c, seg(u, 3.8, 4.2), () => label(c, tr('P 產物（兩個）', 'P: two products'), 782, 316, CP, 28));
    fade(c, seg(u, 4.1, 4.5), () => label(c, tr('E 沒有改變', 'E is unchanged'), 168, 440, CE, 28));
    fade(c, seg(u, 7.4, 7.8), () => pill(c, tr('又接下一個 S', 'Takes the next S'), 180, 262, CX, 26));
  }

  /* ── 第 3 步：濃度隨時間（真的解 E + S ⇌ ES → E + P，不是手畫的線） ── */
  const E0 = 0.3, TT = 6.4, SIM = (() => {
    const k1 = 14, k_1 = 0.05, k2 = 1, n = 6400, h = TT / n, out = []; let S = 1, C = 0;
    for (let i = 0; i <= n; i++) { if (i % 16 === 0) out.push([S, 1 - S - C, C, E0 - C]); const f = k1 * (E0 - C) * S, b = k_1 * C; S += h * (b - f); C += h * (f - b - k2 * C); }
    return out;
  })();
  const G = { x0: 96, x1: 690, y0: 446, y1: 112 };
  const gx = f => lerp(G.x0, G.x1, f), gy = v => lerp(G.y0, G.y1, v / 1.05);
  function axes(c, x0, y0, x1, y1) { arrow(c, x0, y0 + 1, x0, y1, COL.dim, 3, 12); arrow(c, x0 - 1, y0, x1, y0, COL.dim, 3, 12); }
  function step3(c, u) {
    const f = seg(u, 0.8, 6.4), last = f * (SIM.length - 1), band = seg(u, 4.6, 5.1);
    const b0 = 0.05, b1 = 0.34;
    fade(c, band, () => { c.fillStyle = rgba(CX, 0.13); c.fillRect(gx(b0), G.y1 + 14, gx(b1) - gx(b0), G.y0 - G.y1 - 16); });
    axes(c, G.x0, G.y0, G.x1 + 34, G.y1 - 24);
    label(c, tr('濃度', 'Conc.'), 20, 92, COL.white, 24, 'left'); label(c, tr('時間', 'Time'), G.x1 + 30, G.y0 + 26, COL.white, 24, 'right');
    fade(c, seg(u, 6.3, 6.8), () => { c.save(); c.strokeStyle = COL.dim; c.lineWidth = 2; c.setLineDash([8, 7]); c.beginPath(); c.moveTo(G.x0, gy(E0)); c.lineTo(G.x1, gy(E0)); c.stroke(); c.restore(); });
    const series = [[3, CE], [2, CX], [0, CS], [1, CP]];
    for (const [j, col] of series) {
      c.save(); c.strokeStyle = col; c.lineWidth = 5; c.lineJoin = c.lineCap = 'round'; c.beginPath();
      for (let i = 0; i <= last; i++) { const X = gx(i / (SIM.length - 1)), Y = gy(SIM[i][j]); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }
      c.stroke(); c.restore(); const q = SIM[Math.floor(last)]; if (f < 1) ball(c, gx(f), gy(q[j]), 9, col);
    }
    /* 線旁的代號，畫過之後才出現 */
    const tag = (t, j, F, dx, dy, col) => fade(c, seg(f, F + 0.03, F + 0.09), () => label(c, t, gx(F) + dx, gy(SIM[Math.round(F * (SIM.length - 1))][j]) + dy, col, 28));
    tag('S', 0, 0.22, 18, -20, CS); tag('P', 1, 0.62, -14, -24, CP); tag('ES', 2, 0.28, 0, 26, CX); tag('E', 3, 0.86, 0, 32, CE);
    fade(c, band, () => label(c, tr('ES 幾乎不變', 'ES nearly steady'), gx((b0 + b1) / 2) + 4, G.y1 + 2, CX, 24));
    [['P', '產物', 'product', CP], ['S', '受質', 'substrate', CS], ['ES', '複合體', 'complex', CX], ['E', '空的酵素', 'free enzyme', CE]].forEach((r, i) => fade(c, seg(u, 0.2 + i * 0.15, 0.6 + i * 0.15), () => {
      const y = 134 + i * 46; c.save(); c.strokeStyle = r[3]; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(738, y); c.lineTo(762, y); c.stroke(); c.restore();
      label(c, r[0] + ' ' + tr(r[1], r[2]), 774, y, r[3], 24, 'left');
    }));
    fade(c, seg(u, 6.4, 6.9), () => pill(c, tr('E ＋ ES 固定', 'E + ES constant'), 834, gy(E0), COL.white, 22));
  }

  /* ── 第 4 步：受質多寡與速率 ── */
  const K4 = 0.36, EN = [[140, 222], [360, 222], [140, 392], [360, 392]], SMAX = 11, SA = 1 / 3, SB = 3;
  const SLOT = (() => {
    const a = []; for (const y of [122, 300]) for (let i = 0; i < 7; i++) a.push([58 + i * 64, y]);
    for (const y of [216, 390]) for (const x of [50, 250, 450]) a.push([x, y]);
    const order = [16, 9, 3, 19, 0, 12, 14, 5, 7, 17, 1, 10, 15, 6, 13, 2, 18, 4, 8, 11]; return order.map(i => a[i]);
  })();
  /* 每顆酵素的「嵌入時刻、停留秒數」；第三段最後一輪停到結束 */
  const BIND = [
    [[1, 0.8], [3.6, 0.8], [4.75, 0.7], [6.2, 0.75], [7.3, 9]],
    [[3.8, 0.8], [4.95, 0.6], [6.35, 0.75], [7.45, 9]],
    [[2.05, 0.7], [3.95, 0.8], [5.1, 0.5], [6.1, 0.75], [7.2, 9]],
    [[6.45, 0.75], [7.55, 9]]
  ];
  function step4(c, u) {
    c.save(); W5.rr(c, 18, 82, 464, 364, 18); c.fillStyle = 'rgba(11,26,21,0.55)'; c.fill(); c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.stroke(); c.restore();
    EN.forEach(([x, y], n) => {
      let open = 1; for (const [t, h] of BIND[n]) open = Math.min(open, 1 - E(u, t - 0.12, t + 0.05) * (1 - E(u, t + h, t + h + 0.12)));
      enzyme(c, x, y, K4, { open, name: 'E', size: 22 });
      for (const [t, h] of BIND[n]) {
        const a = E(u, t - 0.2, t);
        if (a > 0 && u < t + h) fade(c, a * 1.6, () => sub(c, x, y - 38 * (1 - a), K4, 0, E(u, t + h - 0.3, t + h - 0.02), 20));
        const o = seg(u, t + h, t + h + 0.36);
        if (o > 0 && o < 1) fade(c, 1.7 * (1 - o), () => [-1, 1].forEach(sd => prod(c, x + sd * 34 * ease(o), y - 38 * Math.min(1, o * 2.6), K4, sd, sd * 0.3 * o)));
      }
    });
    const count = i => (i < 2 ? 0.1 + i * 0.15 : i < 7 ? 2.7 + (i - 2) * 0.13 : 5.4 + (i - 7) * 0.06);
    SLOT.forEach(([x, y], i) => { const t = count(i), a = E(u, t, t + 0.4); fade(c, a, () => sub(c, x + 3 * Math.sin(u * 1.7 + i * 2.1), y + 16 + 3 * Math.cos(u * 1.4 + i * 1.3), K4 * lerp(0.6, 1, a), 0.35 * (hash(i) - 0.5), 0, 20)); });
    /* 右：速率曲線 */
    const x0 = 560, x1 = 880, y0 = 420, yv = 142, px = s => lerp(x0, x1, s / SMAX), py = s => lerp(y0, yv, s / (1 + s));
    const s = u < 2.7 ? SA * E(u, 0.2, 1) : u < 5.4 ? lerp(SA, SB, E(u, 2.7, 3.7)) : lerp(SB, SMAX, E(u, 5.4, 7.2));
    axes(c, x0, y0, x1 + 42, 104);
    label(c, tr('速率', 'Rate'), x0 - 8, 88, COL.white, 24); label(c, tr('受質濃度 [S]', 'Substrate [S]'), x1 + 40, y0 + 28, COL.white, 24, 'right');
    c.save(); c.strokeStyle = COL.white; c.lineWidth = 2.5; c.setLineDash([10, 8]); c.beginPath(); c.moveTo(x0, yv); c.lineTo(x1 + 24, yv); c.stroke(); c.restore(); rich(c, 'V_{max}', x1 + 30, yv - 28, COL.white, 28, 'right');
    const curve = (b, col, w) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 150; i++) { const q = b * (i / 150) * (i / 150); i ? c.lineTo(px(q), py(q)) : c.moveTo(px(q), py(q)); } c.stroke(); c.restore(); };
    curve(SMAX, 'rgba(163,184,176,0.28)', 3); curve(s, CX, 6);
    [[SA, 1, '少', 'few', 20, 10], [SB, 3.7, '較多', 'more', 16, 28], [SMAX, 7.2, '很多', 'very many', -8, 34]].forEach(([q, t, z, e, dx, dy], i) => fade(c, seg(u, t, t + 0.4), () => { ball(c, px(q), py(q), 8, CS); label(c, tr(z, e), px(q) + dx, py(q) + dy, CS, 24, i < 2 ? 'left' : 'center'); }));
    glow(c, px(s), py(s), 26, CX, 0.7); ball(c, px(s), py(s), 11, CX);
    const cap = (a, b, z, e, col) => fade(c, seg(u, a, a + 0.3) * (1 - seg(u, b - 0.3, b)), () => pill(c, tr(z, e), 250, 470, col, 24));
    cap(1, 2.8, '受質少：約 1 顆在忙', 'Few S: about 1 busy', CS); cap(3.7, 5.5, '受質較多：約 3 顆在忙', 'More S: about 3 busy', CS); cap(7.5, 99, '全部占滿', 'All occupied', CX);
  }

  /* ── 第 5 步：三種抑制 ── */
  const K5 = 0.36, YE = 226, CXS = [164, 480, 796], T5 = [0.4, 3, 5.6], HI = 157 + 16 - YE;   /* HI：停在酵素上方等候的位移 */
  function scene1(c, x, v) {
    /* 左：受質少，抑制劑占住活化位 */
    let X = x - 77; const a = E(v, 0, 0.6), near = 9 * Math.sin(Math.PI * seg(v, 0.8, 1.5));
    enzyme(c, X, YE, K5, { open: 1 - a, name: 'E', size: 22 }); inhA(c, X, YE + HI * (1 - a) - 0, K5); sub(c, X - 48 * (1 - E(v, 0.45, 1)), YE + HI - 8 + near, K5, 0, 0, 20);
    /* 右：受質很多，抑制劑離開後換受質進去，反應照常 */
    X = x + 77; const off = E(v, 0.1, 0.7), i1 = E(v, 0.6, 1.1), cv = E(v, 1.15, 1.45), o = E(v, 1.5, 2), i2 = E(v, 1.95, 2.4);
    enzyme(c, X, YE, K5, { open: Math.max(0, E(v, 0.1, 0.4) - i1) + Math.max(0, E(v, 1.5, 1.7) - i2), name: 'E', size: 22 });
    inhA(c, X - 50 * E(v, 0.35, 0.75), YE + HI * off, K5);
    [-50, 50].forEach((dx, i) => sub(c, X + dx, YE + HI - 44 + 1.5 * Math.sin(v * 2 + i), K5, 0, 0, 20));
    if (v < 1.5) sub(c, X, YE + (HI - 44) * (1 - i1), K5, 0, cv, 20);
    else { [-1, 1].forEach(sd => prod(c, X + 50 * E(v, 1.68, 2.05) + sd * 2 * o, YE + HI * E(v, 1.5, 1.8), K5, sd, 0, 20)); fade(c, seg(v, 1.4, 1.7), () => sub(c, X, YE + (HI - 44) * (1 - i2), K5, 0, 0, 20)); }
  }
  function scene2(c, x, v) {
    /* 左：接在空的 E；右：接在 ES。兩邊活化位都變形，都沒有產物 */
    [[x - 77, 0.1, false], [x + 77, 1, true]].forEach(([X, t, es]) => {
      const b = E(v, t, t + 0.7), d = E(v, t + 0.6, t + 1.1);
      enzyme(c, X, YE, K5, { open: es ? 0 : 1, def: d, site: 1, name: es ? 'ES' : 'E', size: 22 });
      sub(c, X, YE + (es ? -44 * K5 * d : HI - 4), K5, es ? 0.1 * d : 0, 0, 20);
      inhB(c, X, YE + 17 * (1 - b), K5);
    });
  }
  function scene3(c, x, v) {
    /* 左：空的 E 沒有結合位，抑制劑碰了又退開；右：受質先接上，結合位才出現 */
    let X = x - 77; enzyme(c, X, YE, K5, { open: 1, name: 'E', size: 22 }); inhB(c, X + 5 * Math.sin(v * 9) * seg(v, 0.9, 1) * (1 - seg(v, 1.4, 1.8)), YE + 17 - 4 * E(v, 0.2, 0.9) , K5);
    X = x + 77; const a = E(v, 0.2, 0.9), b = E(v, 1.3, 2); enzyme(c, X, YE, K5, { open: 1 - a, site: E(v, 0.8, 1.2), name: a > 0.9 ? 'ES' : 'E', size: 22 });
    sub(c, X, YE + HI * (1 - a), K5, 0, 0, 20); inhB(c, X, YE + 18 * (1 - b), K5);
  }
  const RATE = [q => q / (2 + q), q => q / (2 * (1 + q)), q => q / (1 + 2 * q)], HALF = [[2, 0.5], [1, 0.25], [0.5, 0.25]];
  function sketch(c, cx, j, v) {
    const x0 = cx - 98, x1 = cx + 100, y0 = 458, yv = 362, px = q => lerp(x0, x1, q / 10), py = r => lerp(y0, yv, r), low = j ? 0.5 : 1;
    axes(c, x0, y0, x1 + 14, 342); label(c, tr('速率', 'Rate'), x0 - 7, 354, COL.white, 20, 'right'); label(c, '[S]', x1 + 18, y0 - 2, COL.white, 22, 'left');
    const dash = (r, col) => { c.save(); c.strokeStyle = col; c.lineWidth = 2; c.setLineDash([7, 6]); c.beginPath(); c.moveTo(x0, py(r)); c.lineTo(x1, py(r)); c.stroke(); c.restore(); };
    const curve = (f, col, w, m) => { c.save(); c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); for (let i = 0; i <= 80; i++) { const q = 10 * m * Math.pow(i / 80, 1.6); i ? c.lineTo(px(q), py(f(q))) : c.moveTo(px(q), py(f(q))); } c.stroke(); c.restore(); };
    const drop = (q, r, col) => { c.save(); c.strokeStyle = col; c.lineWidth = 2.5; c.setLineDash([4, 4]); c.beginPath(); c.moveTo(px(q), py(r)); c.lineTo(px(q), y0); c.stroke(); c.restore(); };
    dash(1, GREY); rich(c, 'V_{max}', x1 + 14, yv - 18, GREY, 22, 'right');
    const m = E(v, 1.2, 2.2), h = seg(v, 2.1, 2.4); if (low < 1) fade(c, h, () => dash(low, CI));
    curve(q => q / (1 + q), GREY, 4, 1); if (m > 0) curve(RATE[j], CI, 5, m);
    fade(c, h, () => { drop(1, 0.5, GREY); drop(HALF[j][0], HALF[j][1], CI); ball(c, px(1), py(0.5), 6, GREY); ball(c, px(HALF[j][0]), py(HALF[j][1]), 6, CI); });
  }
  const COLS = [
    [['競爭型', 'Competitive'], ['S 少：被擋住', 'Low S: blocked'], ['S 多：S 搶贏', 'High S: S wins'], ['V_{max} 不變，爬得較慢', 'Same V_{max}, slower rise'], scene1],
    [['非競爭型', 'Noncompetitive'], ['E：沒有產物', 'E: no product'], ['ES：沒有產物', 'ES: no product'], ['V_{max} 變低，半飽和點不變', 'Lower V_{max}, same K_{m}'], scene2],
    [['反競爭型', 'Uncompetitive'], ['E：接不上', 'E: cannot bind'], ['ES：沒有產物', 'ES: no product'], ['V_{max} 變低，半飽和點變小', 'Lower V_{max}, lower K_{m}'], scene3]
  ];
  function step5(c, u) {
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.3)'; c.lineWidth = 2; for (const x of [322, 638]) { c.beginPath(); c.moveTo(x, 66); c.lineTo(x, 492); c.stroke(); } c.restore();
    /* 圖例 */
    inhA(c, 556, 46, 0.26); label(c, tr('抑制劑', 'inhibitor'), 578, 36, CI, 22, 'left');
    const sw = (x, col, t) => { c.save(); c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, 36); c.lineTo(x + 28, 36); c.stroke(); c.restore(); label(c, t, x + 38, 36, col, 22, 'left'); };
    sw(692, GREY, tr('沒加', 'without')); sw(832, CI, tr('有加', 'with'));
    COLS.forEach((C, j) => {
      const v = Math.max(0, u - T5[j]), x = CXS[j];
      label(c, tr(...C[0]), x, 74, COL.white, 26); C[4](c, x, v); sketch(c, x, j, v);
      fade(c, seg(v, 0.6, 0.9), () => label(c, tr(...C[1]), x - 77, 318, COL.white, 20)); fade(c, seg(v, 1.4, 1.7), () => label(c, tr(...C[2]), x + 77, 318, COL.white, 20));
      fade(c, seg(v, 2.1, 2.4), () => rich(c, tr(...C[3]), x, 482, CI, 22));
    });
  }

  const HEAD = [
    ['受質嵌進活化位', 'The substrate fits the active site'],
    ['放出產物，酵素再接下一個', 'Products leave; the enzyme starts again'],
    ['反應途中，四種濃度怎麼變', 'How four concentrations change'],
    ['受質越多，速率越快，但有上限', 'More substrate, faster rate, up to a limit'],
    ['三種可逆抑制', 'Three reversible inhibitors']
  ];
  const KEY = [
    ['形狀相合的受質才接得上，形成 ES', 'Only a substrate that fits can bind and form ES'],
    ['酵素不會被用掉，可以一直重複使用', 'The enzyme is not used up; it works again and again'],
    ['ES 很快升高、維持一段時間，受質快用完才下降', 'ES rises fast, holds for a while, then falls as S runs out'],
    ['每顆酵素都在忙時，再加受質也快不了多少', 'Once every enzyme is busy, more S barely helps'],
    ['半飽和點：速率到該線上限一半時的 [S]（圓點）', 'K_{m}: the [S] that gives half of that curve’s maximum (dots)']
  ];
  const STEPS = [step1, step2, step3, step4, step5], LEN = [8, 9, 8.5, 9, 9];
  function page(c, n, u) {
    STEPS[n - 1](c, u);
    if (n === 5) label(c, tr(...HEAD[4]), 24, 36, COL.white, 28, 'left'); else label(c, tr(...HEAD[n - 1]), 480, 36, COL.white, 28);
    rich(c, tr(...KEY[n - 1]), 480, n === 5 ? 515 : 511, COL.yellow, n === 5 ? 23 : 25);
  }
  W5.register('enz', {
    canvas: 'cvs-enz', steps: LEN,
    draw(c, s) {
      const g = c.createRadialGradient(480, 250, 60, 480, 270, 620); g.addColorStop(0, '#17382d'); g.addColorStop(1, '#0c1e18'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
      if (s.n === 2) { page(c, 2, s.u); return; }                         /* 第 2 步接著第 1 步的畫面 */
      const out = 1 - seg(s.u, 0, 0.25); if (s.n > 1 && out > 0) fade(c, out, () => page(c, s.n - 1, LEN[s.n - 2]));
      fade(c, s.n > 1 ? seg(s.u, 0.2, 0.6) : Math.max(0.02, seg(s.u, 0, 0.4)), () => page(c, s.n, s.u));
    }
  });
})();
