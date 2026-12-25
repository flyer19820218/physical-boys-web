/* hs_chem_20 分頁 1：酸給出 H⁺，鹼收下 H⁺（布忍斯特－洛瑞，五步；純函式，p 為該步進度）
   球棍模型：粒子整體顏色＝帶電（橘正、藍負、灰白中性）；黃圈橘球＝搬家的那顆 H⁺。
   棍子只表示「相連」，不表示單鍵或雙鍵。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, box, circ} = C20;
  const ease = W5.ease, TAU = Math.PI * 2, RAD = Math.PI / 180, HR = 18;
  const NEU = [208, 219, 213], POS = [251, 146, 60], NEG = [77, 210, 255], DARK = [11, 26, 21];
  const ph = (p, a, z) => ease(phase(p, a, z));
  const blend = (A, B, t) => A.map((v, i) => Math.round(lerp(v, B[i], t)));
  const css = A => 'rgb(' + A.join(',') + ')';
  const tint = q => q >= 0 ? blend(NEU, POS, clamp(q)) : blend(NEU, NEG, clamp(-q));

  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };

  function atom(c, x, z, r, rgb, s, mark) {
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.4, r * 0.08, x, z, r);
    gr.addColorStop(0, css(blend(rgb, [255, 255, 255], 0.75)));
    gr.addColorStop(0.35, css(rgb));
    gr.addColorStop(1, css(blend(rgb, DARK, 0.4)));
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = gr; c.fill();
    if (mark) circ(c, x, z, r + 1.5, y, 3);
    fitText(c, s, x, z + 1, r > 26 ? 26 : 22, '#0d201a', r * 2);
  }
  const stick = (c, x, z, X, Z) => line(c, x, z, X, Z, '#8fa39b', 9);
  const markH = (c, x, z, s = 'H') => atom(c, x, z, HR + 1, POS, s, true);
  const arm = (x, z, R, deg) => [x + (R + 13) * Math.cos(deg * RAD), z + (R + 13) * Math.sin(deg * RAD)];

  /* 中心原子＋一圈 H */
  function mol(c, x, z, core, R, angs, q) {
    const col = tint(q), P = angs.map(a => arm(x, z, R, a));
    P.forEach(([X, Z]) => stick(c, x, z, X, Z));
    P.forEach(([X, Z]) => atom(c, X, Z, HR, col, 'H'));
    atom(c, x, z, R, blend(col, DARK, 0.12), core);
  }

  /* H⁺ 由 A 搬到 B；ca、cb 是兩邊中心原子的位置 */
  function hop(c, ca, A, B, cb, q, front, lift = 34) {
    if (q < 0.15) fade(c, 1 - q / 0.15, () => stick(c, ...ca, ...A));
    if (q > 0.85) fade(c, (q - 0.85) / 0.15, () => stick(c, ...cb, ...B));
    if (q > 0.2) fade(c, (q - 0.2) * 3, () => circ(c, A[0], A[1], HR - 2, rgba(y, 0.75), 2, true));
    front();
    markH(c, lerp(A[0], B[0], q), lerp(A[1], B[1], q) - lift * Math.sin(Math.PI * q), q > 0.04 && q < 0.96 ? 'H⁺' : 'H');
  }

  /* 兩個反應：xa 左邊粒子、xb 右邊粒子、q 搬家進度 */
  function hclWater(c, xa, xb, z, q) {
    const e = clamp((q - 0.1) / 0.8);
    hop(c, [xa, z], arm(xa, z, 38, 0), arm(xb, z, 30, 180), [xb, z], q, () => {
      mol(c, xa, z, 'Cl', 38, [], -e);
      const a = lerp(52, 60, e);
      mol(c, xb, z, 'O', 30, [-a, a], e);
    });
  }
  function ammoniaWater(c, xa, xb, z, q) {
    const e = clamp((q - 0.1) / 0.8), a = lerp(107, 90, e);
    hop(c, [xb, z], arm(xb, z, 30, 180), arm(xa, z, 30, 0), [xa, z], q, () => {
      mol(c, xa, z, 'N', 30, [a, 180, -a], e);
      mol(c, xb, z, 'O', 30, [-75.5], -e);
    });
  }

  /* 名牌：先淡出舊的、再淡入新的，不疊字 */
  function swap(c, x, z, s0, c0, s1, c1, q, size = 30) {
    fade(c, 1 - q * 2.2, () => fitText(c, s0, x, z, size, c0));
    fade(c, q * 2.2 - 1.2, () => fitText(c, s1, x, z, size, c1));
  }

  /* 反應式：[字, 色, 透明度]；'>' 單向、'=' 可逆箭頭。回傳各項中心 x */
  function eq(c, cx, z, size, parts) {
    c.save();
    c.font = '600 ' + size + 'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
    const gap = size * 0.34, ws = parts.map(([s]) => s === '>' || s === '=' ? size * 1.6 : c.measureText(s).width);
    c.restore();
    let x = cx - (ws.reduce((m, v) => m + v, 0) + gap * (ws.length - 1)) / 2;
    return parts.map(([s, col, al = 1], i) => {
      const X = x + ws[i], m = (x + X) / 2, x0 = x;
      fade(c, al, () => {
        if (s === '>') vec(c, x0, z, X, z, col, 3.5);
        else if (s === '=') { vec(c, x0, z - 6, X, z - 6, col, 3); vec(c, X, z + 7, x0, z + 7, col, 3); }
        else fitText(c, s, m, z, size, col);
      });
      x = X + gap;
      return m;
    });
  }
  const eq1 = (a, r = 1) => [['HCl', w, r], ['+', d, r], ['H₂O', w, r], ['>', y, a], ['Cl⁻', b, a], ['+', d, a], ['H₃O⁺', o, a]];
  const eq2 = (a, r = 1) => [['NH₃', w, r], ['+', d, r], ['H₂O', w, r], ['=', y, a], ['NH₄⁺', o, a], ['+', d, a], ['OH⁻', b, a]];

  function chip(c, s, x, z, col, size = 24) {
    c.save();
    c.font = '600 ' + size + 'px "Noto Sans TC",Arial,"Heiti TC","Arial Unicode MS",sans-serif';
    const W = c.measureText(s).width + 28;
    c.restore();
    box(c, x - W / 2, z - size / 2 - 7, W, size + 14, col, '#0b1a15', 19, 2.5);
    fitText(c, s, x, z + 1, size, col);
  }
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 52, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  const give = () => tr('給出 H⁺', 'Donates H⁺'), take = () => tr('收下 H⁺', 'Accepts H⁺');
  const acid = () => tr('酸', 'Acid'), base = () => tr('鹼', 'Base');

  /* 靠近 → 搬家 → 分開 */
  const near = p => ph(p, 0.06, 0.22) * (1 - ph(p, 0.6, 0.78));

  function s1(c, p) {
    const n = near(p), q = ph(p, 0.26, 0.56), xa = lerp(240, 330, n), xb = lerp(720, 610, n), z = 225;
    hclWater(c, xa, xb, z, q);
    fade(c, ph(p, 0.2, 0.28), () => { chip(c, give(), xa, 122, o); chip(c, take(), xb, 122, g); });
    const t = phase(p, 0.42, 0.56);
    swap(c, xa, 322, 'HCl', w, 'Cl⁻', b, t);
    swap(c, xb, 322, 'H₂O', w, 'H₃O⁺', o, t);
    eq(c, 480, 405, 34, eq1(ph(p, 0.62, 0.74)));
    frameOf(c, tr('HCl 把 H⁺ 交給水', 'HCl hands H⁺ to water'),
      tr('HCl 少了 H⁺ 變成 Cl⁻，水多了 H⁺ 變成 H₃O⁺', 'HCl loses H⁺ → Cl⁻; water gains H⁺ → H₃O⁺'), ph(p, 0.68, 0.82));
  }

  function s2(c, p) {
    const n = near(p), q = ph(p, 0.26, 0.56), xa = lerp(240, 340, n), xb = lerp(720, 620, n), z = 225;
    ammoniaWater(c, xa, xb, z, q);
    fade(c, ph(p, 0.2, 0.28), () => { chip(c, take(), xa, 114, g); chip(c, give(), xb, 114, o); });
    const t = phase(p, 0.42, 0.56);
    swap(c, xa, 322, 'NH₃', w, 'NH₄⁺', o, t);
    swap(c, xb, 322, 'H₂O', w, 'OH⁻', b, t);
    fade(c, ph(p, 0.78, 0.84), () => fitText(c, tr('水留下的', 'left by water'), xb + 40, 322, 24, b, 200, 'left'));
    eq(c, 480, 405, 34, eq2(ph(p, 0.62, 0.74)));
    frameOf(c, tr('NH₃ 從水拿走 H⁺（可逆）', 'NH₃ takes H⁺ from water (reversible)'),
      tr('NH₃ 自己沒有 OH；OH⁻ 是水少了 H⁺ 後留下的', 'NH₃ has no OH; OH⁻ is what water leaves after losing H⁺'), ph(p, 0.68, 0.82));
  }

  function s3(c, p) {
    const hi = ph(p, 0.62, 0.72);
    [[250, 0.08, eq1, hclWater, acid, base, give, take, o, g], [710, 0.34, eq2, ammoniaWater, base, acid, take, give, g, o]]
      .forEach(([cx, t, E, R, ra, rb, ta, tb, ca, cb]) => {
        box(c, cx - 215, 84, 430, 304, rgba(d, 0.5), '#11291f', 14, 2);
        const q = ph(p, t, t + 0.22), a = ph(p, t + 0.18, t + 0.26);
        const X = eq(c, cx, 120, 28, E(1));
        R(c, cx - 105, cx + 105, 268, q);
        fade(c, ph(p, t - 0.04, t + 0.04), () => {
          fitText(c, ta(), cx - 105, 360, 24, ca, 200);
          fitText(c, tb(), cx + 105, 360, 24, cb, 200);
        });
        fade(c, a, () => { chip(c, ra(), X[0] - 8, 166, ca, 22); chip(c, rb(), X[2] + 8, 166, cb, 22); });
        fade(c, hi, () => {                       /* 圈出兩式裡的水 */
          c.save(); W5.rr(c, X[2] - 34, 101, 68, 38, 10); c.strokeStyle = y; c.lineWidth = 3; c.stroke(); c.restore();
        });
      });
    fade(c, hi, () => fitText(c, tr('水遇到 HCl 當鹼，遇到 NH₃ 當酸', 'Water is a base with HCl, an acid with NH₃'), 480, 426, 26, w, 880));
    frameOf(c, tr('誰給、誰收，決定誰是酸、誰是鹼', 'Who gives? Who accepts?'),
      tr('給 H⁺ 的是酸，收 H⁺ 的是鹼', 'Acid: donates H⁺.  Base: accepts H⁺.'), ph(p, 0.74, 0.84));
  }

  /* 沿折線依進度畫線 */
  function trace(c, pts, q, col) {
    const L = pts.slice(1).map((P, i) => Math.hypot(P[0] - pts[i][0], P[1] - pts[i][1]));
    let left = q * L.reduce((m, v) => m + v, 0);
    c.save(); c.strokeStyle = col; c.lineWidth = 4; c.lineJoin = c.lineCap = 'round';
    c.beginPath(); c.moveTo(...pts[0]);
    for (let i = 0; i < L.length && left > 0; i++) {
      const t = Math.min(1, left / L[i]);
      c.lineTo(lerp(pts[i][0], pts[i + 1][0], t), lerp(pts[i][1], pts[i + 1][1], t));
      left -= L[i];
    }
    c.stroke(); c.restore();
  }

  function s4(c, p) {
    const z = 238, A = 130, B = 345, C = 605, D = 835;
    const q = ph(p, 0.08, 0.32), done = ph(p, 0.32, 0.4), l1 = ph(p, 0.42, 0.56), l2 = ph(p, 0.6, 0.74);
    /* 左：反應前；右：反應後（H⁺ 由水搬到氨） */
    mol(c, A, z, 'N', 30, [107, 180, -107], 0);
    const Hw = arm(B, z, 30, 180);
    stick(c, B, z, ...Hw);
    mol(c, B, z, 'O', 30, [-75.5], 0);
    markH(c, ...Hw);
    ammoniaWater(c, C, D, z, q);
    fitText(c, '+', 236, z, 32, d);
    fade(c, done, () => fitText(c, '+', 735, z, 32, d));
    vec(c, 440, z - 7, 505, z - 7, y, 3.5);
    vec(c, 505, z + 8, 440, z + 8, y, 3.5);
    fitText(c, 'NH₃', A, 328, 28, w); fitText(c, 'H₂O', B, 328, 28, w);
    fade(c, done, () => { fitText(c, 'NH₄⁺', C, 328, 28, o); fitText(c, 'OH⁻', D, 328, 28, b); });
    /* 上線接 NH₃／NH₄⁺，下線接 H₂O／OH⁻ */
    if (l1 > 0) trace(c, [[A, 156], [A, 108], [C, 108], [C, 156]], l1, g);
    fade(c, ph(p, 0.5, 0.58), () => chip(c, tr('差一個 H⁺', 'Differ by one H⁺'), (A + C) / 2, 108, g));
    fade(c, l1, () => { fitText(c, base(), A, 362, 24, g); });
    fade(c, ph(p, 0.5, 0.58), () => fitText(c, acid(), C, 362, 24, o));
    if (l2 > 0) trace(c, [[B, 382], [B, 424], [D, 424], [D, 382]], l2, y);
    fade(c, l2, () => fitText(c, acid(), B, 362, 24, o));
    fade(c, ph(p, 0.68, 0.76), () => {
      chip(c, tr('差一個 H⁺', 'Differ by one H⁺'), (B + D) / 2, 424, y);
      fitText(c, base(), D, 362, 24, g);
    });
    frameOf(c, tr('共軛酸鹼對：連起來的兩個是一對', 'Conjugate pairs: linked partners'),
      tr('NH₄⁺／NH₃ 一對，H₂O／OH⁻ 一對：都只差一個 H⁺', 'NH₄⁺/NH₃ and H₂O/OH⁻: each pair differs by one H⁺'), ph(p, 0.74, 0.84));
  }

  /* 碳酸根骨架：C 接三個 O；左上、右上的 O 可以接 H */
  const OX = [[-46, -26], [46, -26], [0, 53]];
  const hAt = (x, z, sg) => [x + sg * 80, z - 40];
  function carb(c, x, z, q) {
    const col = tint(q);
    OX.forEach(([X, Z]) => stick(c, x, z, x + X, z + Z));
    OX.forEach(([X, Z]) => atom(c, x + X, z + Z, 24, col, 'O'));
    atom(c, x, z, 22, blend(col, DARK, 0.25), 'C');
  }
  const oAt = (x, z, sg) => [x + sg * 46, z - 26];

  function s5(c, p) {
    const z = 205, M = 480, L = 185, R = 775;
    const sl = ph(p, 0.08, 0.16), ql = ph(p, 0.18, 0.38), sr = ph(p, 0.46, 0.54), qr = ph(p, 0.56, 0.76);
    /* 左：給出 H⁺ */
    const x1 = L, x2 = R;
    fade(c, sl, () => {
      const h = hAt(x1, z, -1), ox = oAt(x1, z, -1);
      hop(c, ox, h, [62, 118], ox, Math.min(ql, 0.84), () => carb(c, x1, z, -1), 0);
      const t = phase(p, 0.3, 0.44);
      swap(c, L, 306, 'HCO₃⁻', b, 'CO₃²⁻', b, t, 28);
    });
    /* 右：收下 H⁺ */
    fade(c, sr, () => {
      const h = hAt(x2, z, -1), ox = oAt(x2, z, -1), r = oAt(x2, z, 1);
      stick(c, ...ox, ...h);
      fade(c, (qr - 0.85) / 0.15, () => stick(c, ...r, ...hAt(x2, z, 1)));
      carb(c, x2, z, -(1 - clamp((qr - 0.2) / 0.8)));
      atom(c, ...h, HR, tint(-(1 - clamp((qr - 0.2) / 0.8))), 'H');
      const e = hAt(R, z, 1);
      fade(c, ph(p, 0.46, 0.54), () => markH(c, lerp(910, e[0], qr), lerp(105, e[1], qr), qr < 0.96 ? 'H⁺' : 'H'));
      swap(c, R, 306, 'HCO₃⁻', b, 'H₂CO₃', w, phase(p, 0.68, 0.82), 28);
    });
    /* 中間：HCO₃⁻ 本尊 */
    const hm = hAt(M, z, -1);
    stick(c, ...oAt(M, z, -1), ...hm);
    carb(c, M, z, -1);
    atom(c, ...hm, HR, NEG, 'H');
    fitText(c, 'HCO₃⁻', M, 306, 30, b);
    [[ph(p, 0.02, 0.1), 362, 282, 322, give, o], [ph(p, 0.4, 0.48), 572, 652, 612, take, g]].forEach(([a, x, X, m, s, col]) =>
      fade(c, a, () => { vec(c, x, 238, X, 238, col, 5); fitText(c, s(), m, 272, 22, col, 150); }));
    fade(c, ph(p, 0.34, 0.42), () => {
      chip(c, tr('當酸', 'As an acid'), L, 352, o);
      eq(c, 210, 415, 26, [['HCO₃⁻', b], ['>', y], ['CO₃²⁻', b], ['+', d], ['H⁺', o]]);
    });
    fade(c, ph(p, 0.72, 0.8), () => {
      chip(c, tr('當鹼', 'As a base'), R, 352, g);
      eq(c, 750, 415, 26, [['HCO₃⁻', b], ['+', d], ['H⁺', o], ['>', y], ['H₂CO₃', w]]);
    });
    fade(c, ph(p, 0.76, 0.84), () => chip(c, tr('兩性物質', 'Amphiprotic'), M, 352, y));
    frameOf(c, tr('HCO₃⁻ 兩種角色都能當', 'HCO₃⁻ can play both roles'),
      tr('遇到鹼就給出 H⁺，遇到酸就收下 H⁺', 'Donates H⁺ to a base, accepts H⁺ from an acid'), ph(p, 0.76, 0.84));
  }

  const S = [s1, s2, s3, s4, s5];
  C20.mount('def', (c, {n, p}) => S[n - 1](c, p), [7, 8, 8, 8, 8]);
})();
