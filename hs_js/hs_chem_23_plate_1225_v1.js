/* hs_chem_23：電鍍，穿上金屬外衣（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, TAU, ph, clamp, lerp, rgba, fade, fitText, line, vec, dot, ball, electron, box, chip, wire, along, flow, source, plate, frame, mount} = C23;
  const ZN = '#b4c8d4', FE = '#6f7a80', SN = '#d8d3c4', RUST = '#a5532a', O2 = '#e8615a', INK = '#0d201a';
  const hash = W5.hash;
  /* 沿路徑走、頭尾淡入淡出的透明度 */
  const edge = q => clamp(Math.min(q / 0.1, (1 - q) / 0.1));
  const loop = v => ((v % 1) + 1) % 1;

  function poly(c, pts, fill) { c.beginPath(); pts.forEach((P, i) => i ? c.lineTo(P[0], P[1]) : c.moveTo(P[0], P[1])); c.closePath(); c.fillStyle = fill; c.fill(); }
  function o2(c, x, z, r = 13) { ball(c, x - r * 0.72, z, r, O2); ball(c, x + r * 0.72, z, r, O2); }
  function h2o(c, x, z, r = 13) { ball(c, x - r * 0.9, z + r * 0.75, r * 0.62, '#f6f3ea'); ball(c, x + r * 0.9, z + r * 0.75, r * 0.62, '#f6f3ea'); ball(c, x, z, r, O2); }

  /* 斜放的金屬板：正面 (x,340)～(x+350,392)，上表面往右後方退 */
  const SW = 330, DX = 46, SZ = 338, BZ = 282, TH = 50;
  const top = (x, q, v) => [x + q * SW + v * DX, lerp(SZ, BZ, v)];
  function slab(c, x, col) {
    poly(c, [[x, SZ], [x + SW, SZ], [x + SW + DX, BZ], [x + DX, BZ]], W5.mix(col, '#ffffff', 0.28));
    poly(c, [[x + SW, SZ], [x + SW + DX, BZ], [x + SW + DX, BZ + TH], [x + SW, SZ + TH]], W5.mix(col, '#0b1a15', 0.45));
    const gr = c.createLinearGradient(x, 0, x + SW, 0);
    gr.addColorStop(0, W5.mix(col, '#0b1a15', 0.15)); gr.addColorStop(0.4, W5.mix(col, '#ffffff', 0.16)); gr.addColorStop(1, W5.mix(col, '#0b1a15', 0.2));
    c.fillStyle = gr; c.fillRect(x, SZ, SW, TH);
    line(c, x, SZ, x + SW, SZ, rgba(w, 0.45), 2);
  }
  function drop(c, x, z, r) {
    c.save(); c.beginPath(); c.ellipse(x, z, r, r * 0.62, 0, 0, TAU); c.fillStyle = 'rgba(120,195,235,0.62)'; c.fill();
    c.strokeStyle = 'rgba(225,245,255,0.8)'; c.lineWidth = 1.5; c.stroke();
    c.beginPath(); c.ellipse(x - r * 0.35, z - r * 0.22, r * 0.24, r * 0.13, 0, 0, TAU); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill(); c.restore();
  }

  /* 1. 鐵會生鏽 */
  function s1(c, p, u) {
    const rust = clamp((p - 0.14) / 0.5), two = ph(p, 0.34, 0.42), coat = ph(p, 0.52, 0.7);
    const A = 60, B = 530;
    fade(c, ph(p, 0.24, 0.34), () => fitText(c, tr('鐵 ＋ 氧氣 ＋ 水 → 鐵鏽（Fe₂O₃·xH₂O）', 'Iron + oxygen + water → rust (Fe₂O₃·xH₂O)'), 480, 100, 28, w, 860));
    slab(c, A, FE);
    /* 鏽從水滴附近開始，往外擴大；正面往下流一點 */
    for (let i = 0; i < 230; i++) {
      const s = clamp((rust - hash(i) * 0.7) / 0.3); if (!s) continue;
      const ctr = [0.2, 0.48, 0.66, 0.86][i % 4], front = i % 4 === 3 || i % 7 === 0;
      const q = clamp(ctr + (hash(i + 300) - 0.5) * 0.42, 0.02, 0.98), P = front ? [A + q * SW, SZ + 4 + hash(i + 600) * (TH - 10)] : top(A, q, 0.06 + 0.88 * hash(i + 600));
      c.beginPath(); c.ellipse(P[0], P[1], s * (5 + 8 * hash(i + 900)), s * (3 + 4.5 * hash(i + 900)), 0, 0, TAU);
      c.fillStyle = [RUST, '#8a3f1f', '#bf6a34', '#74351b'][i % 4]; c.fill();
    }
    /* 水滴留在鏽的上面 */
    [[0.2, 0.35, 15], [0.48, 0.7, 13], [0.66, 0.25, 17], [0.86, 0.62, 13]].forEach(([q, v, r]) => { const P = top(A, q, v); drop(c, P[0], P[1], r); });
    /* 空氣中的氧與水分子，落到鐵上 */
    const air = (x0, bounce, a) => fade(c, a, () => {
      for (let i = 0; i < 6; i++) {
        const q = loop(u * 0.16 + i / 6), x = x0 + (bounce ? 26 : 40) + i * (bounce ? 58 : 61) + 8 * Math.sin(u * 1.4 + i);
        const z = bounce ? 180 + 92 * Math.sin(Math.PI * q) : lerp(180, 300, q);
        fade(c, edge(q), () => (i % 2 ? h2o : o2)(c, x, z));
      }
    });
    air(A, false, 1);
    o2(c, 100, 146); fitText(c, tr('氧氣', 'Oxygen'), 126, 147, 22, w, 110, 'left');
    h2o(c, 262, 143); fitText(c, tr('水', 'Water'), 288, 147, 22, w, 110, 'left');
    fade(c, ph(p, 0.4, 0.48), () => fitText(c, tr('沒保護：紅褐色鐵鏽越長越多', 'Bare iron: red-brown rust spreads'), 240, 425, 24, '#f0a070', 420));
    fade(c, two, () => {
      slab(c, B, FE);
      if (coat > 0) {   /* 外層由左往右包上去 */
        c.save(); c.beginPath(); c.rect(B - 10, 240, (SW + DX + 20) * coat, 170); c.clip();
        c.translate(0, -7); slab(c, B, ZN); c.translate(0, 7);
        c.fillStyle = W5.mix(ZN, '#0b1a15', 0.05); c.fillRect(B, SZ + TH - 8, SW, 8); c.restore();
      }
      air(B, true, ph(p, 0.7, 0.78));
      fitText(c, coat > 0.5 ? tr('外層金屬', 'Outer metal') : tr('鐵', 'Iron'), B + SW / 2, SZ + 20, 24, INK, 280);
    });
    fade(c, ph(p, 0.72, 0.8), () => fitText(c, tr('包起來：氧和水碰不到鐵', 'Covered: O₂ and water kept out'), 715, 425, 24, g, 420));
    frame(c, tr('鐵片放在潮濕的空氣裡', 'An iron sheet in damp air'),
      tr('想法：在鐵的外面，包一層別的金屬', 'Idea: wrap the iron in a layer of another metal'), ph(p, 0.76, 0.84));
  }

  /* ── 電鍍槽：左邊鋅塊（陽極）、右邊鐵片（陰極） ── */
  const AX = 320, KX = 652, WZ = 112, IRW = 24, KZ = 0.45;
  const PA = [[AX, 192], [AX, WZ], [400, WZ]], PK = [[560, WZ], [KX, WZ], [KX, 192]];
  const part = (pts, q) => { if (q <= 0) return null; const R = [pts[0]]; for (let i = 1; i <= 40; i++) R.push(along(pts, q * i / 40)); return R; };
  /* 鋅塊：eat 0..1 右側（面向鐵片）慢慢被溶掉 */
  function zinc(c, off, eat) {
    const x = AX - 32, z = 185 + off, L = 225;
    c.save(); c.beginPath(); c.moveTo(x, z); c.lineTo(x + 64, z);
    for (let i = 0; i <= 24; i++) { const v = i / 24, zz = z + v * L, wet = clamp((zz - 262 - off) / 12); c.lineTo(x + 64 - eat * wet * (17 + 7 * hash(i + 50)), zz); }
    c.lineTo(x + eat * 6, z + L); c.lineTo(x + eat * 6, z + 92); c.lineTo(x, z + 78); c.closePath(); c.clip();
    plate(c, x, z, 64, L, ZN); c.restore();
  }
  /* 鐵片＋鋅層：grow 0..1 */
  function iron(c, off, grow) {
    const x = KX - IRW / 2, z = 185 + off, L = 225;
    if (grow > 0) {
      const T = 13 * grow;
      c.save(); c.fillStyle = '#dbe6ec'; W5.rr(c, x - T, z + 80, IRW + 2 * T, L - 80 + T * 0.6, 5); c.fill();
      for (let i = 0; i < 60; i++) {
        const s = clamp((grow - hash(i) * 0.6) / 0.4), sd = i % 2 ? 1 : -1; if (!s) continue;
        dot(c, KX + sd * (IRW / 2 + T - 1), z + 84 + hash(i + 70) * (L - 88), i % 3 ? '#dbe6ec' : '#f4f9fb', 1.5 + 3.2 * s);
      }
      c.restore();
    }
    plate(c, x, z, IRW, L, FE);
  }
  function cell(c, {offA = 0, offK = 0, showA = 1, showK = 1, wa = 1, wk = 1, eat = 0, grow = 0, liq = 0.32}, inside) {
    const P = part(PA.slice().reverse(), wa), Q = part(PK, wk);
    if (P) wire(c, P); if (Q) wire(c, Q);
    const body = () => { fade(c, showA, () => zinc(c, offA, eat)); fade(c, showK, () => iron(c, offK, grow)); };
    body();
    /* 寬口電鍍槽：直向壓扁再畫，槽口橢圓才不會蓋到上方電源；槽內東西再還原比例 */
    c.save(); c.translate(0, 450); c.scale(1, KZ);
    ChemGlass.beaker(c, {x: 480, y: 0, w: 460, h: 218 / KZ, level: 0.81, col: '168,206,222', colA: liq, ticks: false, spout: false,
      inner: () => { c.save(); c.scale(1, 1 / KZ); c.translate(0, -450); body(); if (inside) inside(); c.restore(); }});
    c.restore();
    source(c, 480, WZ, true, tr('電源', 'Supply'));
  }
  const current = (c, u, a = 1) => fade(c, a, () => { flow(c, PA, u, 5, 0.16); flow(c, PK, u, 5, 0.16); });

  /* 溶液中的離子：Zn²⁺ 由鋅塊往鐵片，SO₄²⁻ 往鋅塊 */
  function drift(c, u, react) {
    [[304, 0], [418, 0.42]].forEach(([z, f]) => [0, 0.5].forEach(h => {
      const q = loop(u * 0.13 + f + h), m = clamp((q - 0.1) / 0.78), x = lerp(384, 604, m);
      const atomA = react && q < 0.1, atomK = react && q > 0.88;
      fade(c, edge(q) , () => ball(c, x, z, 26, atomA || atomK ? ZN : o, atomA || atomK ? 'Zn' : 'Zn²⁺', 22));
    }));
    [0, 0.5].forEach(h => { const q = loop(u * 0.08 + 0.2 + h); fade(c, edge(q), () => ball(c, lerp(596, 394, q), 361, 30, k, 'SO₄²⁻', 22)); });
  }
  function side(c, x, col, head, s1, s2) {
    chip(c, head, x, 226, col, 24, 200);
    fitText(c, s1, x, 274, 24, w, 214); if (s2) fitText(c, s2, x, 312, 22, d, 214);
  }

  /* 2. 誰接哪一極 */
  function s2(c, p, u) {
    const kIn = ph(p, 0.04, 0.16), kW = ph(p, 0.18, 0.28), aIn = ph(p, 0.32, 0.44), aW = ph(p, 0.46, 0.56), sol = ph(p, 0.6, 0.7), on = ph(p, 0.8, 0.88);
    cell(c, {offK: -60 * (1 - kIn), showK: kIn, wk: kW, offA: -60 * (1 - aIn), showA: aIn, wa: aW, liq: lerp(0.18, 0.34, sol)}, () => {
      fade(c, sol * (1 - on), () => {
        [[410, 304, 0], [548, 318, 1], [440, 412, 2], [566, 408, 3]].forEach(([x, z, f]) => ball(c, x + 6 * Math.sin(u * 1.5 + f), z + 4 * Math.cos(u * 1.8 + f), 26, o, 'Zn²⁺', 22));
        ball(c, 488 + 6 * Math.cos(u * 1.3), 361 + 4 * Math.sin(u * 1.6), 30, k, 'SO₄²⁻', 22);
      });
      fade(c, on, () => drift(c, u, true));
    });
    current(c, u, on);
    fade(c, kW, () => side(c, 830, b, tr('陰極（接負極）', 'Cathode (−)'), tr('要鍍的鐵片', 'Iron to be plated'), tr('電子送到這裡', 'Electrons arrive')));
    fade(c, aW, () => side(c, 130, o, tr('陽極（接正極）', 'Anode (+)'), tr('鋅塊', 'Zinc block'), tr('要鍍上去的金屬', 'The coating metal')));
    fade(c, sol, () => { fitText(c, tr('電鍍液 ZnSO₄', 'ZnSO₄ solution'), 830, 380, 24, y, 214); fitText(c, tr('含有 Zn²⁺', 'contains Zn²⁺'), 830, 416, 22, w, 214); });
    frame(c, tr('電鍍的接法：三樣東西各就各位', 'Setting up: three things in place'),
      tr('要鍍的接負極，鍍層金屬接正極', 'Object to the negative, coating metal to the positive'), ph(p, 0.74, 0.82));
  }

  /* 3. 鋅長上去 */
  function s3(c, p, u) {
    const q = clamp((p - 0.06) / 0.9);
    cell(c, {eat: q, grow: q}, () => drift(c, u, true));
    current(c, u);
    vec(c, 298, 176, 298, 108, b, 4); fitText(c, tr('電子', 'Electrons'), 284, 142, 22, b, 130, 'right');
    vec(c, 674, 108, 674, 176, b, 4); fitText(c, tr('電子', 'Electrons'), 688, 142, 22, b, 130, 'left');
    fade(c, ph(p, 0.12, 0.2), () => {
      chip(c, tr('陽極：氧化', 'Anode: oxidation'), 128, 226, o, 24, 200);
      fitText(c, 'Zn → Zn²⁺ + 2e⁻', 128, 276, 24, o, 214);
      fitText(c, tr('鋅塊變小', 'Block shrinks'), 128, 316, 24, w, 214);
    });
    fade(c, ph(p, 0.3, 0.38), () => {
      chip(c, tr('陰極：還原', 'Cathode: reduction'), 832, 226, g, 24, 200);
      fitText(c, 'Zn²⁺ + 2e⁻ → Zn', 832, 276, 24, g, 214);
      fitText(c, tr('鐵片長出鋅層', 'Zinc coat grows'), 832, 316, 24, w, 214);
    });
    fade(c, ph(p, 0.52, 0.6), () => {
      fitText(c, tr('溶進 1 個 Zn²⁺', '1 Zn²⁺ enters'), 128, 384, 24, y, 214);
      fitText(c, tr('就用掉 1 個 Zn²⁺', '1 Zn²⁺ is used'), 832, 384, 24, y, 214);
    });
    frame(c, tr('通電：鋅從左邊搬到右邊', 'Power on: zinc moves from left to right'),
      tr('一邊溶、一邊長，Zn²⁺ 濃度大致不變', 'One side dissolves, one side grows: Zn²⁺ stays about constant'), ph(p, 0.64, 0.74));
  }

  /* 4. 鍍多厚 */
  function s4(c, p, u) {
    const run = clamp((p - 0.02) / 0.74), thick = run, live = Math.min(u, 0.76 * 12), sec = Math.round(965 * run);
    /* 碼錶 */
    const X = 118, Z = 152, R = 50, an = -Math.PI / 2 + TAU * (965 * run / 60);
    box(c, X - 9, Z - R - 15, 18, 14, '#c9d6d0', '#8b9a94', 3, 2);
    dot(c, X, Z, '#13352e', R); c.save(); c.strokeStyle = '#c9d6d0'; c.lineWidth = 5; c.beginPath(); c.arc(X, Z, R, 0, TAU); c.stroke(); c.restore();
    for (let i = 0; i < 12; i++) { const a = TAU * i / 12; line(c, X + 38 * Math.cos(a), Z + 38 * Math.sin(a), X + 44 * Math.cos(a), Z + 44 * Math.sin(a), d, 2.5); }
    line(c, X, Z, X + 34 * Math.cos(an), Z + 34 * Math.sin(an), y, 4); dot(c, X, Z, y, 5);
    fitText(c, 't = ' + sec + ' s', X, 224, 24, y, 170);
    /* 安培計＋電子流 */
    const LN = [[196, 152], [412, 152]]; wire(c, LN); flow(c, LN, live, 5, 0.22);
    dot(c, 304, 152, '#13352e', 38); c.save(); c.strokeStyle = y; c.lineWidth = 3.5; c.beginPath(); c.arc(304, 152, 38, 0, TAU); c.stroke(); c.restore();
    fitText(c, 'A', 304, 153, 32, w, 60); fitText(c, 'I = 2.0 A', 304, 224, 24, y, 190);
    /* 鐵片表面放大：鋅層變厚 */
    const x0 = 40, x1 = 412, zt = 250, zb = 448, fe = 392, H = 62 * thick;
    c.save(); W5.rr(c, x0, zt, x1 - x0, zb - zt, 12); c.fillStyle = '#28505c'; c.fill(); c.clip();
    c.fillStyle = FE; c.fillRect(x0, fe, x1 - x0, 60);
    if (H > 0.5) {
      c.fillStyle = '#c3d3dc'; c.fillRect(x0, fe - H, x1 - x0, H);
      for (let i = 0; i < 40; i++) dot(c, x0 + 6 + i * 9.6, fe - H + 1, '#e4eef3', 3 + 3 * hash(i));
    }
    /* 離子一直落到表面 */
    for (let i = 0; i < 4; i++) { const q = loop(u * 0.32 + i / 4), end = fe - H - 26; fade(c, edge(q) * (1 - ph(p, 0.74, 0.77)), () => ball(c, 82 + (i * 2 % 5) * 58, lerp(250, end, q), 25, o, 'Zn²⁺', 22)); }
    c.restore(); box(c, x0, zt, x1 - x0, zb - zt, d, null, 12, 2);
    fitText(c, tr('鐵片（表面放大）', 'Iron (magnified)'), 226, 421, 24, w, 340);
    fade(c, ph(p, 0.56, 0.62), () => fitText(c, tr('鋅層', 'Zinc'), 160, 374, 24, INK, 200));
    fade(c, ph(p, 0.78, 0.84), () => {
      vec(c, 300, 361, 300, 331, INK, 3); vec(c, 300, 361, 300, 391, INK, 3);
      fitText(c, '9.2 µm', 350, 362, 24, INK, 90);
      W5.glow(c, 350, 362, 60, y, 0.2 + 0.1 * Math.sin(u * 4));
    });
    /* 右邊一條龍計算 */
    [[tr('電量 Q ＝ I × t', 'Charge Q = I × t'), '2.0 × 965 = 1930 C', b, 0.1],
      [tr('電子莫耳數（1 mol 電子＝96500 C）', 'Moles of electrons (96500 C per mol)'), '1930 ÷ 96500 = 0.020 mol', b, 0.24],
      [tr('鋅的莫耳數（1 個 Zn 要 2 個電子）', 'Moles of Zn (2 electrons per Zn)'), '0.020 ÷ 2 = 0.010 mol', g, 0.38],
      [tr('鋅的質量（65.4 g/mol）', 'Mass of Zn (65.4 g/mol)'), '0.010 × 65.4 = 0.654 g', g, 0.52],
      [tr('厚度（÷ 7.14 g/cm³ ÷ 100 cm²）', 'Thickness (÷ 7.14 g/cm³ ÷ 100 cm²)'), '0.654 ÷ 7.14 ÷ 100 ≈ 9.2×10⁻⁴ cm', y, 0.68]
    ].forEach(([cap, eq, col, t], i) => {
      const z = 113 + i * 75, a = ph(p, t, t + 0.06);
      if (i) fade(c, a, () => vec(c, 682, z - 43, 682, z - 32, d, 3));
      fade(c, a, () => {
        box(c, 440, z - 32, 485, 64, col, '#13352e', 10, 2.5);
        fitText(c, cap, 682, z - 14, 22, d, 462); fitText(c, eq, 682, z + 14, 25, col, 462);
      });
    });
    frame(c, tr('通電 965 秒，鋅層有多厚？', 'After 965 s, how thick is the zinc?'),
      tr('約 9 µm，不到頭髮粗細的五分之一', 'About 9 µm: less than one fifth of a hair\'s width'), ph(p, 0.8, 0.88));
  }

  /* 5. 刮破也保護：同一個剖面畫兩次 */
  const CT = 246, FT = 280, FB = 362;
  function wound(c, x0, zn, q, u) {
    const W = 435, col = zn ? ZN : SN, shrink = zn ? 16 * q : 0, L = x0 + 170 - shrink, Rr = x0 + 265 + shrink, mid = x0 + 217;
    c.save(); W5.rr(c, x0, 78, W, FB - 78, 14); c.fillStyle = '#12302a'; c.fill(); c.clip();
    /* 水滴 */
    c.beginPath(); c.moveTo(x0 + 62, CT); c.bezierCurveTo(x0 + 80, 118, x0 + 355, 118, x0 + 373, CT); c.lineTo(Rr, CT); c.lineTo(Rr, FT); c.lineTo(L, FT); c.lineTo(L, CT); c.closePath();
    c.fillStyle = 'rgba(95,170,215,0.42)'; c.fill(); c.strokeStyle = 'rgba(215,240,250,0.8)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x0 + 62, CT); c.bezierCurveTo(x0 + 80, 118, x0 + 355, 118, x0 + 373, CT); c.stroke();
    /* 鐵 */
    const gr = c.createLinearGradient(0, FT, 0, FB); gr.addColorStop(0, W5.mix(FE, '#ffffff', 0.12)); gr.addColorStop(1, W5.mix(FE, '#0b1a15', 0.3));
    c.fillStyle = gr; c.fillRect(x0, FT, W, FB - FT);
    /* 鍍層（鋅會慢慢被吃掉） */
    [[x0, L], [Rr, x0 + W]].forEach(([a, z]) => { c.fillStyle = col; c.fillRect(a, CT, z - a, FT - CT); line(c, a, CT + 1, z, CT + 1, '#ffffff', 2); });
    if (!zn && q > 0) {   /* 鐵被挖出凹洞、旁邊堆鏽 */
      c.beginPath(); c.ellipse(mid, FT, 44, 20 * q, 0, 0, Math.PI); c.fillStyle = '#1f4a58'; c.fill();
      for (let i = 0; i < 90; i++) {
        const s = clamp((q - hash(i) * 0.6) / 0.4), a = Math.PI * hash(i + 40); if (!s) continue;
        dot(c, mid + 46 * Math.cos(a), FT + (20 * q) * Math.sin(a) - 2, [RUST, '#8a3f1f', '#bf6a34'][i % 3], s * (3.5 + 5 * hash(i + 80)));
      }
    }
    c.restore(); box(c, x0, 78, W, FB - 78, zn ? g : k, null, 14, 2.5);
    /* 氧氣：在得到電子的地方 */
    const ox = zn ? [mid] : [x0 + 128, x0 + 307];
    ox.forEach((x, i) => o2(c, x + 3 * Math.sin(u * 2 + i), (zn ? 238 : 226) + 2 * Math.cos(u * 2.3 + i), 12));
    ox.forEach(x => fitText(c, 'O₂', x, zn ? 208 : 200, 22, w, 50));
    /* 離子離開、電子換地方 */
    fade(c, clamp(q * 6), () => {
      [0, 0.5].forEach((h, i) => {
        const v = loop(u * 0.22 + h), sd = i ? 1 : -1;
        const A = zn ? [mid + sd * 72, CT - 8] : [mid + sd * 22, FT - 14], B = zn ? [mid + sd * 72, 184] : [mid + sd * 30, 184];
        fade(c, edge(v), () => ball(c, lerp(A[0], B[0], v), lerp(A[1], B[1], v), 25, o, zn ? 'Zn²⁺' : 'Fe²⁺', 22));
      });
      [-1, 1].forEach(sd => {
        const P = zn ? [[mid + sd * 80, CT + 18], [mid + sd * 80, FT + 14], [mid + sd * 26, FT + 14], [mid + sd * 26, FT - 6]]
          : [[mid + sd * 34, FT + 24], [mid + sd * 89, FT + 24], [mid + sd * 89, CT + 6]];
        flow(c, P, u, 3, 0.2, 8);
      });
    });
    fitText(c, zn ? 'Zn −0.76 V' : 'Sn −0.14 V', x0 + (zn ? 8 : 8), CT + 18, 22, INK, 96, 'left');
    fitText(c, 'Fe  E° = −0.44 V', mid, FT + 60, 22, w, 300);
  }
  function s5(c, p, u) {
    const q1 = clamp((p - 0.08) / 0.8), q2 = clamp((p - 0.46) / 0.46), two = ph(p, 0.4, 0.47);
    wound(c, 35, true, q1, u);
    chip(c, tr('鍍鋅鐵，刮破了', 'Zinc-coated, scratched'), 252, 108, g, 24, 380);
    fade(c, ph(p, 0.14, 0.2), () => fitText(c, tr('鋅先氧化：Zn → Zn²⁺ + 2e⁻', 'Zinc first: Zn → Zn²⁺ + 2e⁻'), 252, 392, 24, w, 430));
    fade(c, ph(p, 0.24, 0.3), () => fitText(c, tr('電子送給鐵，鐵不鏽（犧牲陽極）', 'Iron is safe (sacrificial anode)'), 252, 430, 24, g, 430));
    fade(c, two, () => {
      wound(c, 490, false, q2, u);
      chip(c, tr('鍍錫鐵，刮破了', 'Tin-coated, scratched'), 707, 108, k, 24, 380);
    });
    fade(c, ph(p, 0.52, 0.58), () => fitText(c, tr('鐵先氧化：Fe → Fe²⁺ + 2e⁻', 'Iron first: Fe → Fe²⁺ + 2e⁻'), 707, 392, 24, w, 430));
    fade(c, ph(p, 0.62, 0.68), () => fitText(c, tr('電子跑到錫，鐵反而先鏽', 'Electrons go to tin; iron rusts'), 707, 430, 24, k, 430));
    frame(c, tr('鍍層刮破、又沾到水，誰先被氧化？', 'Scratched and wet: which metal is oxidized first?'),
      tr('E° 比較負的先氧化：鋅會保護鐵，錫不會', 'More negative E° is oxidized first: zinc protects iron, tin does not'), ph(p, 0.72, 0.82));
  }

  const S = [s1, s2, s3, s4, s5];
  mount('plate', (c, {n, p, u}) => S[n - 1](c, p, u), [10, 11, 11, 12, 12]);
})();
