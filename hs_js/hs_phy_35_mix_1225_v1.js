/* hs_phy_35 分頁 2：比熱與熱平衡——判斷王冠摻銀（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, num, fitText, line, vec, dot, axes, box, beaker} = P35;
  const ease = W5.ease, TAU = Math.PI * 2, SV = '#d9e2dd', INK = '#0d201a';
  const ph = (p, a, z) => ease(phase(p, a, z));
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  const hex = (A, B, t) => '#' + [1, 3, 5].map(i =>
    Math.round(lerp(parseInt(A.slice(i, i + 2), 16), parseInt(B.slice(i, i + 2), 16), clamp(t))).toString(16).padStart(2, '0')).join('');
  /* 溫度色：冷藍 → 綠 → 黃 → 熱橘；同溫必同色 */
  const tcol = v => v < 0.25 ? hex(b, g, v * 4) : v < 0.55 ? hex(g, y, (v - 0.25) / 0.3) : hex(y, o, (v - 0.55) / 0.45);

  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 54, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  function heat(c, x, z, a, al, L = 38, col = y) {
    if (al <= 0.01) return;
    c.save();
    c.globalAlpha *= clamp(al); c.translate(x, z); c.rotate(a);
    c.strokeStyle = c.fillStyle = col; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 20; i++) c.lineTo(i / 20 * (L - 9), 4.5 * Math.sin(i / 20 * TAU * 1.5));
    c.stroke();
    c.beginPath(); c.moveTo(L + 3, 0); c.lineTo(L - 9, -7); c.lineTo(L - 9, 7); c.closePath(); c.fill();
    c.restore();
  }
  /* 立體金屬塊：正面中心 (x,z)、邊長 W×H */
  function block(c, x, z, W, H, col, label) {
    const e = Math.min(W, H) * 0.2, X = x - W / 2, Z = z - H / 2;
    c.save(); c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = 1.5;
    const face = (pts, f) => { c.beginPath(); pts.forEach(q => c.lineTo(q[0], q[1])); c.closePath(); c.fillStyle = f; c.fill(); c.stroke(); };
    face([[X, Z], [X + e, Z - e], [X + W + e, Z - e], [X + W, Z]], hex(col, '#ffffff', 0.35));
    face([[X + W, Z], [X + W + e, Z - e], [X + W + e, Z + H - e], [X + W, Z + H]], hex(col, INK, 0.4));
    face([[X, Z], [X + W, Z], [X + W, Z + H], [X, Z + H]], col);
    c.restore();
    if (label) fitText(c, label, x, z, 26, INK, W - 8);
  }
  /* 皇冠：中心 (x,z)、寬 W；高約 0.72W */
  function crown(c, x, z, W, col) {
    const H = W * 0.62, X = x - W / 2, B = z + H / 2, T = z - H / 2;
    const tips = [[0, 0.16], [0.25, 0.05], [0.5, -0.06], [0.75, 0.05], [1, 0.16]];
    c.save(); c.lineJoin = 'round';
    const gr = c.createLinearGradient(X, 0, X + W, 0);
    gr.addColorStop(0, hex(col, INK, 0.25)); gr.addColorStop(0.35, hex(col, '#ffffff', 0.35)); gr.addColorStop(1, hex(col, INK, 0.3));
    c.beginPath(); c.moveTo(X + W * 0.08, B);
    tips.forEach(([u, v], i) => {
      c.lineTo(X + W * u, T + H * v);
      if (i < 4) c.lineTo(X + W * (u + 0.125), T + H * 0.52);
    });
    c.lineTo(X + W * 0.92, B); c.closePath();
    c.fillStyle = gr; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
    line(c, X + W * 0.07, B - H * 0.24, X + W * 0.93, B - H * 0.24, hex(col, INK, 0.5), 2);
    tips.forEach(([u, v]) => dot(c, X + W * u, T + H * v, hex(col, '#ffffff', 0.3), W * 0.036));
    [0.27, 0.5, 0.73].forEach(u => dot(c, X + W * u, B - H * 0.12, hex(col, INK, 0.55), W * 0.028));
    c.restore();
  }
  function thermo(c, x, z, H, f, col) {
    box(c, x - 12, z, 24, H, d, '#13352e', 12, 2.5);
    const top = lerp(z + H - 8, z + 12, f);
    c.fillStyle = col; c.fillRect(x - 6, top, 12, z + H + 8 - top);
    dot(c, x, z + H + 10, d, 21); dot(c, x, z + H + 10, col, 18);
  }
  const bar = (c, x, z, W, H, col) => { if (W > 1) { c.fillStyle = col; c.fillRect(x, z, W, H); } };

  /* 1 熱的流向：水的熱容量設為金屬的 3 倍，放熱＝吸熱 */
  function s1(c, p) {
    const fall = clamp((p - 0.04) / 0.14), q = phase(p, 0.2, 0.86), E = Math.exp(-4);
    const f = x => (Math.exp(-4 * x) - E) / (1 - E), M = x => 0.25 + 0.75 * f(x), A = x => 0.25 - 0.25 * f(x);
    const tm = M(q), ta = A(q), cx = 220, cz = lerp(130, 372, fall * fall), sub = clamp((cz - 262) / 80);
    beaker(c, 70, 190, 300, 245, lerp(0.56, 0.64, sub), tcol(ta));
    block(c, cx, cz, 96, 70, tcol(tm), tr('金屬', 'Metal'));
    fitText(c, tr('水', 'Water'), 114, lerp(340, 317, sub), 24, w, 80);
    const al = Math.min(1, 1.7 * Math.sqrt(f(q))) * ph(p, 0.18, 0.22);
    [[-1, Math.PI, 56], [1, 0, 68]].forEach(([sg, a, r]) => [-20, 20].forEach((h, i) => {
      const v = (p * 9 + i * 0.5) % 1;
      heat(c, cx + sg * lerp(r, r + 24, v), cz + h, a, al * Math.min(1, v * 5, (1 - v) * 4), 34);
    }));
    [-32, 22].forEach((h, i) => {
      const v = (p * 9 + i * 0.4) % 1;
      heat(c, cx + h, cz - lerp(54, 62, v), -Math.PI / 2, al * Math.min(1, v * 5, (1 - v) * 4), 24);
    });
    /* 溫度－時間圖 */
    const X = x => 510 + 350 * x, Z = v => 390 - 235 * v;
    axes(c, 510, 420, 400, 300, tr('時間', 'Time'), tr('溫度', 'Temperature'));
    [[M, o], [A, b]].forEach(([F, col]) => {
      c.save(); c.strokeStyle = col; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath();
      for (let i = 0; i <= 80; i++) c.lineTo(X(q * i / 80), Z(F(q * i / 80)));
      c.stroke(); c.restore();
      dot(c, X(q), Z(F(q)), col, 9);
    });
    fade(c, ph(p, 0.2, 0.3), () => {
      fitText(c, tr('金屬降溫', 'Metal cools'), 610, 222, 24, o, 220, 'left');
      fitText(c, tr('水升溫', 'Water warms'), 610, 388, 24, b, 220, 'left');
    });
    fade(c, ph(p, 0.78, 0.86), () => {
      dot(c, X(1), Z(0.25), tcol(0.25), 12);
      fitText(c, tr('溫度相同', 'Same temperature'), 905, Z(0.25) - 54, 24, g, 230, 'right');
    });
    frameOf(c, tr('熱由高溫的金屬流向低溫的水', 'Heat flows from hot metal to cold water'),
      tr('溫度相同時，熱停止流動：達到熱平衡', 'Equal temperatures: net heat flow stops (thermal equilibrium)'), ph(p, 0.76, 0.86));
  }

  /* 2 熱容量：同樣快慢供熱，看誰先升 1°C */
  function s2(c, p) {
    const Q = 50 * phase(p, 0.1, 0.84), K = 7.2;
    [[250, y, tr('金', 'Gold'), 30, 88], [710, SV, tr('銀', 'Silver'), 50, 107]].forEach(([cx, col, nm, C, S]) => {
      const q = Math.min(Q, C), x0 = cx - 180, on = Q > 0 && Q < C;
      const bz = 262 - S / 2;
      block(c, cx - 70, bz, S, S, col, nm);
      fitText(c, '1000 g', cx - 70, 106, 24, w, 140);
      if (on) [-28, 0, 28].forEach((h, i) => {
        const v = (p * 10 + i * 0.33) % 1;
        heat(c, cx - 70 + h, lerp(318, 304, v), -Math.PI / 2, Math.min(1, v * 5, (1 - v) * 4), 34, o);
      });
      thermo(c, cx + 85, 118, 150, 0.12 + 0.7 * q / C, o);
      const lo = lerp(260, 130, 0.12), hi = lerp(260, 130, 0.82);
      [[lo, '0'], [hi, '+1°C']].forEach(([z, s]) => {
        line(c, cx + 99, z, cx + 113, z, d, 2.5);
        fitText(c, s, cx + 120, z, 24, s === '0' ? d : o, 90, 'left');
      });
      box(c, x0, 336, 50 * K, 36, null, '#13352e', 0);
      bar(c, x0, 336, q * K, 36, col);
      for (let i = 0; i <= 5; i++) line(c, x0 + i * 10 * K, 336, x0 + i * 10 * K, 372, rgba(INK, 0.55), 2);
      box(c, x0, 336, 50 * K, 36, d, null, 0, 2);
      const done = Q >= C;
      fitText(c, done ? tr('升或降 1°C：', '±1°C: ') + C + ' cal' : tr('已吸熱 ', 'Absorbed ') + num(q, 0) + ' cal', cx, 408, 26, done ? col : d, 360);
    });
    line(c, 480, 100, 480, 435, rgba(d, 0.28), 2);
    frameOf(c, tr('同樣 1000 g、升高 1°C，銀需要較多熱', 'Same 1000 g, same 1°C: silver needs more heat'),
      tr('C = mc：金 1000×0.03 = 30，銀 1000×0.05 = 50 cal/°C', 'C = mc: gold 1000×0.03 = 30, silver 1000×0.05 = 50 cal/°C'), ph(p, 0.76, 0.86));
  }

  /* 3 混合金屬：兩條熱容量條接起來 */
  function s3(c, p) {
    const K = 20, x0 = 100, m = ph(p, 0.18, 0.4), gA = ph(p, 0.02, 0.14), j = ph(p, 0.5, 0.68), H = 48;
    const AL = hex(y, SV, 0.4), go = ph(p, 0.52, 0.72);
    /* 金塊、銀塊併入王冠 */
    fade(c, gA, () => {
      block(c, 185, 156, 104, 76, y, tr('金', 'Gold')); block(c, 445, 156, 100, 80, SV, tr('銀', 'Silver'));
      fitText(c, '600 g', 185, 222, 24, y, 160); fitText(c, '400 g', 445, 222, 24, SV, 160);
      fitText(c, '+', 320, 156, 38, w); 
    });
    if (go > 0 && go < 1) [[185, y], [445, SV]].forEach(([x, col]) => fade(c, Math.sin(Math.PI * go) * 0.9, () =>
      block(c, lerp(x, 750, go), 156 - 30 * Math.sin(Math.PI * go), lerp(100, 50, go), lerp(78, 40, go), col)));
    fade(c, ph(p, 0.48, 0.56), () => vec(c, 545, 156, 625, 156, w, 5));
    fade(c, ph(p, 0.62, 0.74), () => {
      crown(c, 750, 156, 140, AL);
      fitText(c, tr('合金王冠 1000 g', 'Alloy crown, 1000 g'), 750, 222, 24, w, 300);
    });
    /* 熱容量條 */
    const z1 = 270, sx = lerp(x0, x0 + 18 * K, j), sz = lerp(z1 + 72, z1, j);
    bar(c, x0, z1, 18 * K * m, H, y); bar(c, sx, sz, 20 * K * m, H, SV);
    fade(c, ph(p, 0.32, 0.42), () => {
      fitText(c, '600×0.03 = 18', x0 + 9 * K, z1 + H / 2, 26, INK, 340);
      fitText(c, '400×0.05 = 20', sx + 10 * K, sz + H / 2, 26, INK, 380);
    });
    const r = ph(p, 0.68, 0.8), X = x0 + 38 * K;
    fade(c, r, () => {
      const mid = (x0 + X) / 2, hw = 19 * K * r;
      line(c, mid - hw, 346, mid + hw, 346, g, 4);
      line(c, mid - hw, 334, mid - hw, 358, g, 4); line(c, mid + hw, 334, mid + hw, 358, g, 4);
      fitText(c, tr('合金熱容量 38 cal/°C', 'Alloy heat capacity: 38 cal/°C'), mid, 398, 32, g, 760);
    });
    frameOf(c, tr('合金的熱容量＝金的份＋銀的份', 'Alloy heat capacity = gold part + silver part'),
      'C = m₁c₁ + m₂c₂ = 18 + 20 = 38 cal/°C', ph(p, 0.76, 0.86));
  }

  /* 4 熱平衡：寬＝熱容量、高＝溫度、面積＝熱量 */
  function s4(c, p) {
    const fall = clamp((p - 0.06) / 0.14), q = phase(p, 0.22, 0.8), e = (1 - Math.exp(-3 * q)) / (1 - Math.exp(-3));
    const Tm = 200 - 150 * e, Tw = 20 + 30 * e, cx = 195, cz = lerp(130, 376, fall * fall), v = T => (T - 20) / 180;
    const cc = T => tcol(T <= 50 ? 0.25 * (T - 20) / 30 : 0.25 + 0.75 * (T - 50) / 150);
    beaker(c, 60, 190, 270, 245, lerp(0.54, 0.6, clamp((cz - 262) / 80)), cc(Tw));
    W5.glow(c, cx, cz, 85, o, 0.5 * v(Tm));
    crown(c, cx, cz, 120, hex(y, SV, 0.4));
    const al = Math.min(1, 1.7 * Math.sqrt(1 - e)) * ph(p, 0.2, 0.24);
    [[-1, Math.PI], [1, 0]].forEach(([sg, a]) => [-14, 22].forEach((h, i) => {
      const t = (p * 9 + i * 0.5) % 1;
      heat(c, cx + sg * lerp(70, 86, t), cz + h, a, al * Math.min(1, t * 5, (1 - t) * 4), 30);
    }));
    fitText(c, tr('王冠', 'Crown'), 420, 170, 24, o, 150);
    fitText(c, num(Tm, 0) + '°C', 420, 206, 32, o, 150);
    fitText(c, tr('水 190 g', 'Water 190 g'), 420, 310, 24, b, 150);
    fitText(c, num(Tw, 0) + '°C', 420, 346, 32, b, 150);
    /* 面積圖 */
    const K = 1.25, x0 = 600, x1 = x0 + 38 * K, x2 = x1 + 190 * K, Z = T => 415 - 1.35 * T;
    fitText(c, tr('寬：熱容量　高：溫度　面積：熱量', 'Width: C   Height: T   Area: heat'), 750, 102, 22, d, 340);
    bar(c, x0, Z(Tm), 38 * K, 415 - Z(Tm), rgba(o, 0.75));
    bar(c, x1, Z(20), 190 * K, 415 - Z(20), rgba(b, 0.3));
    bar(c, x1, Z(Tw), 190 * K, Z(20) - Z(Tw), rgba(b, 0.75));
    c.save(); c.strokeStyle = o; c.lineWidth = 2.5; c.setLineDash([6, 6]); c.strokeRect(x0, Z(200), 38 * K, Z(Tm) - Z(200)); c.restore();
    line(c, x0 - 12, 415, x2 + 12, 415, d, 2.5);
    fitText(c, '200°C', x0 - 10, Z(200), 22, o, 90, 'right');
    fitText(c, '20°C', x2 + 8, Z(20), 22, b, 70, 'left');
    fitText(c, '38', (x0 + x1) / 2, 438, 24, o, 60);
    fitText(c, '190 cal/°C', (x1 + x2) / 2, 438, 24, b, 220);
    const cal = num(5700 * e, 0) + ' cal';
    if (e > 0) {
      fitText(c, tr('放熱 ', 'Lost ') + cal, x1 + 14, 220, 26, o, 230, 'left');
      fitText(c, tr('吸熱 ', 'Gained ') + cal, x1 + 14, 312, 26, b, 230, 'left');
    }
    fade(c, ph(p, 0.78, 0.86), () => {
      line(c, x0 - 14, Z(50), x2, Z(50), y, 3);
      fitText(c, '50°C', x0 - 20, Z(50), 26, y, 90, 'right');
    });
    frameOf(c, tr('放熱＝吸熱，決定平衡溫度', 'Heat lost = heat gained sets the final temperature'),
      '38 × (200 − T) = 190 × (T − 20)   →   T = 50°C', ph(p, 0.76, 0.86));
  }

  /* 5 反推成分：銀 0→1000 g 掃描，再由 50°C 反查 */
  function s5(c, p) {
    const cap = m => 30 + 0.02 * m, T = m => (cap(m) * 200 + 190 * 20) / (cap(m) + 190);
    const sw = ph(p, 0.06, 0.46), back = ph(p, 0.58, 0.72), m = lerp(1000 * sw, 400, back), C = cap(m);
    const X = v => 480 + 0.4 * v, Z = t => 415 - 13 * (t - 40);
    crown(c, 200, 166, 160, hex(y, SV, m / 1000));
    const sp = lerp(340, 60, m / 1000);
    bar(c, 60, 262, sp - 60, 42, y); bar(c, sp, 262, 340 - sp, 42, SV);
    box(c, 60, 262, 280, 42, d, null, 0, 2);
    fitText(c, tr('金 ', 'Gold ') + num(1000 - m, 0) + ' g', 60, 330, 24, y, 160, 'left');
    fitText(c, tr('銀 ', 'Silver ') + num(m, 0) + ' g', 340, 330, 24, SV, 160, 'right');
    fitText(c, 'C = ' + num(C, 0) + ' cal/°C', 200, 372, 26, w, 280);
    fitText(c, tr('平衡 ', 'Final ') + num(T(m), 1) + '°C', 200, 416, 30, g, 300);
    /* 圖 */
    axes(c, 480, 415, 435, 310, '', tr('平衡溫度 (°C)', 'Final temperature (°C)'));
    fitText(c, tr('銀的質量 (g)', 'Silver mass (g)'), 908, 391, 22, d, 220, 'right');
    fitText(c, '40', 470, 413, 22, d, 60, 'right');
    fitText(c, '0', 480, 438, 22, d); fitText(c, '1000', X(1000), 438, 22, d);
    line(c, X(1000), 409, X(1000), 421, d, 2.5);
    c.save(); c.strokeStyle = g; c.lineWidth = 5; c.lineJoin = 'round'; c.beginPath();
    for (let i = 0; i <= 60; i++) c.lineTo(X(1000 * sw * i / 60), Z(T(1000 * sw * i / 60)));
    c.stroke(); c.restore();
    fitText(c, '44.5', 470, Z(T(0)), 22, y, 60, 'right');
    fade(c, ph(p, 0.42, 0.5), () => {
      dot(c, X(1000), Z(57.5), SV, 7);
      fitText(c, '57.5', X(1000), Z(57.5) - 26, 22, SV, 80);
    });
    const h = ph(p, 0.5, 0.6), dn = ph(p, 0.72, 0.82);
    if (h > 0) {
      line(c, 480, Z(50), lerp(480, X(400), h), Z(50), y, 3, true);
      fade(c, h, () => {
        fitText(c, '50', 470, Z(50), 26, y, 60, 'right');
        fitText(c, tr('量到 50°C', 'Measured 50°C'), 494, Z(50) - 36, 24, y, 175, 'left');
      });
    }
    if (dn > 0) {
      vec(c, X(400), Z(50), X(400), lerp(Z(50), 412, dn), y, 4);
      fade(c, dn, () => fitText(c, '400', X(400), 438, 26, y, 80));
    }
    dot(c, X(0), Z(T(0)), y, 7);
    dot(c, X(m), Z(T(m)), w, 9);
    frameOf(c, tr('銀越多，平衡溫度越高；量溫度就能反推成分', 'More silver, higher final temperature: work backwards'),
      tr('T = 50°C → C = 38 → 銀 400 g、金 600 g', 'T = 50°C → C = 38 → silver 400 g, gold 600 g'), ph(p, 0.78, 0.86));
  }

  const S = [s1, s2, s3, s4, s5];
  P35.mount('mix', (c, {n, p}) => S[n - 1](c, p), [8, 8, 8, 9, 9]);
})();
