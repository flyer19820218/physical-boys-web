/* hs_phy_35 分頁 3：熔化熱與加熱曲線（五步；純函式，p 為該步進度）
   設定：冰水共 6 kg（冰 0.6、水 5.4），供熱 1.2 kcal/min → 40 分鐘融完，再 15 分鐘升 3°C。
   冰塊畫面積＝水的 10%；浮冰融化時水面高度不變。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, phase, lerp, rgba, fitText, line, vec, ball, box, circ} = P35;
  const ease = W5.ease, TAU = Math.PI * 2, ICE = '#d6f1ff';
  const ph = (p, a, z) => ease(phase(p, a, z));
  const lin = (p, a, z) => clamp((p - a) / (z - a));
  const tempAt = t => Math.max(0, (t - 40) / 5);
  const iceAt = t => clamp(1 - t / 40);

  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 52, 28, w, 880);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  function heat(c, x, z, a, al, L = 40) {
    if (al <= 0.01) return;
    c.save();
    c.globalAlpha *= clamp(al); c.translate(x, z); c.rotate(a);
    c.strokeStyle = c.fillStyle = y; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 20; i++) c.lineTo(i / 20 * (L - 9), 4.5 * Math.sin(i / 20 * TAU * 1.5));
    c.stroke();
    c.beginPath(); c.moveTo(L + 3, 0); c.lineTo(L - 9, -7); c.lineTo(L - 9, 7); c.closePath(); c.fill();
    c.restore();
  }
  /* 從 x0 往 x1 等速流動的熱箭頭 */
  function flow(c, x0, x1, zs, u) {
    const a = x1 > x0 ? 0 : Math.PI, s = Math.sign(x1 - x0), run = Math.abs(x1 - x0) - 40;
    zs.forEach((z, i) => {
      const v = (u * 0.7 + i * 0.34) % 1;
      heat(c, x0 + s * run * v, z, a, Math.min(1, v * 5, (1 - v) * 4 + 0.3));
    });
  }
  function cube(c, x, z, s, a) {
    c.save(); c.translate(x, z); c.rotate(a);
    W5.rr(c, -s / 2, -s / 2, s, s, s * 0.18);
    c.fillStyle = rgba(ICE, 0.8); c.fill();
    c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
    if (s > 10) line(c, -s * 0.25, -s * 0.2, s * 0.08, -s * 0.28, '#ffffff', 2.5);
    c.restore();
  }

  /* 左：桶、冰、溫度計、計時 */
  const BX = 110, BR = 340, SURF = 242;
  function bucket(c, t, u) {
    const f = iceAt(t), T = tempAt(t), side = 28 * Math.sqrt(f);
    c.fillStyle = rgba(b, 0.3); W5.rr(c, BX + 4, SURF, BR - BX - 8, 171, 10); c.fill();
    line(c, BX + 4, SURF, BR - 4, SURF, b, 3);
    [132, 167, 202, 237, 271].forEach((x, i) => {
      W5.rr(c, x - 14, SURF - 3, 28, 28, 5);
      c.save(); c.setLineDash([4, 4]); c.strokeStyle = rgba(w, 0.35 * clamp((1 - f) * 4)); c.lineWidth = 1.5; c.stroke(); c.restore();
      if (side > 2) cube(c, x, SURF + 0.4 * side + 1.2 * Math.sin(u * 2 + i), side, 0.07 * Math.sin(u * 1.5 + i * 2));
    });
    c.save(); c.strokeStyle = d; c.lineWidth = 6; c.lineCap = c.lineJoin = 'round';
    c.beginPath(); c.moveTo(BX, 218); c.lineTo(BX, 416); c.lineTo(BR, 416); c.lineTo(BR, 218); c.stroke(); c.restore();
    /* 溫度計：0°C 在 z=198，每 1°C 27 px */
    const X = 304, z0 = 198, top = z0 - 27 * T;
    box(c, X - 9, 96, 18, 280, w, '#13352e', 9, 2);
    c.fillStyle = '#ff6b6b'; c.fillRect(X - 4, top, 8, 380 - top);
    circ(c, X, 382, 15, w, 2, false, '#ff6b6b');
    for (let i = 0; i <= 3; i++) line(c, X + 9, z0 - 27 * i, X + (i % 3 ? 16 : 22), z0 - 27 * i, w, 2);
    fitText(c, '0', X + 28, z0, 22, w, 40, 'left');
    fitText(c, '3', X + 28, z0 - 81, 22, w, 40, 'left');
    fitText(c, T.toFixed(1) + '°C', 368, 158, 34, T > 0.02 ? o : b, 130, 'left');
    /* 計時 */
    circ(c, 98, 140, 25, d, 3, false, '#13352e');
    const a = t / 60 * TAU - Math.PI / 2;
    line(c, 98, 140, 98 + 18 * Math.cos(a), 140 + 18 * Math.sin(a), y, 3.5);
    fitText(c, Math.round(t) + ' min', 136, 140, 28, y, 140, 'left');
    /* 熱從兩側流入 */
    flow(c, 30, 104, [270, 325, 380], u);
    flow(c, 426, 348, [270, 325, 380], u);
    fitText(c, tr('熱', 'Heat'), 436, 325, 24, y, 70, 'left');
  }

  /* 右：溫度－時間圖。0°C 線下方留一條帶子，面積＝功率×時間＝熱量 */
  const X0 = 540, K = 6.3, Z0 = 325, KZ = 50, BASE = 395;
  const gx = t => X0 + K * t, gz = T => Z0 - KZ * T;
  function graph(c, t, ticks, t0 = 0) {
    line(c, X0, BASE, 910, BASE, d, 2.5); vec(c, 900, BASE, 922, BASE, d, 2.5);
    line(c, X0, BASE, X0, 122, d, 2.5); vec(c, X0, 130, X0, 112, d, 2.5);
    line(c, X0, Z0, 910, Z0, rgba(d, 0.4), 1.5, true);
    fitText(c, tr('溫度 (°C)', 'Temp. (°C)'), X0 + 12, 110, 22, d, 200, 'left');
    fitText(c, tr('時間 (min)', 'Time (min)'), 922, 444, 22, d, 200, 'right');
    fitText(c, '0', X0 - 12, Z0, 22, w, 40, 'right');
    fitText(c, '3', X0 - 12, gz(3), 22, w, 40, 'right');
    line(c, X0 - 6, gz(3), X0 + 6, gz(3), w, 2);
    ticks.forEach(v => { line(c, gx(v), BASE - 5, gx(v), BASE + 5, w, 2); fitText(c, String(v), gx(v), 414, 22, w, 50); });
    if (t > t0) line(c, gx(0), Z0, gx(Math.min(t, 40)), Z0, b, 6);
    if (t > 40) line(c, gx(40), Z0, gx(t), gz(tempAt(t)), o, 6);
  }
  const pen = (c, t) => ball(c, gx(t), gz(tempAt(t)), 9, y);

  function s1(c, p, u) {
    const t = 5 * lin(p, 0.04, 0.84), H = 46;
    bucket(c, t, u);
    line(c, X0, BASE, 910, BASE, d, 2.5); vec(c, 900, BASE, 922, BASE, d, 2.5);
    line(c, X0, BASE, X0, 122, d, 2.5); vec(c, X0, 130, X0, 112, d, 2.5);
    fitText(c, tr('吸收的熱', 'Heat absorbed'), X0 + 12, 110, 22, d, 250, 'left');
    fitText(c, tr('時間 (min)', 'Time (min)'), 922, 444, 22, d, 200, 'right');
    for (let i = 1; i <= 5; i++) {
      const x = X0 + 20 + (i - 1) * 68, q = clamp(t - i + 1);
      fitText(c, String(i), x + 28, 413, 22, w, 50);
      if (q <= 0) continue;
      for (let j = 0; j < i; j++) {
        const h = (H - 4) * (j === i - 1 ? q : 1), z = BASE - 3 - j * H - h;
        c.fillStyle = j === i - 1 ? y : rgba(y, 0.3);
        if (h > 1) { W5.rr(c, x, z, 56, h, 5); c.fill(); }
        if (j === i - 1) fade(c, (q - 0.7) * 4, () => fitText(c, '+P', x + 28, z + h / 2 + 1, 24, '#17332a', 52));
      }
    }
    frameOf(c, tr('環境穩定供熱：每分鐘流入一樣多', 'Steady heating: the same heat every minute'),
      tr('Q = P × t：時間越長，吸收的熱按比例變多', 'Q = P × t: heat absorbed grows in step with time'), ph(p, 0.3, 0.45));
  }

  function s2(c, p, u) {
    const t = 30 * lin(p, 0.04, 0.84);
    bucket(c, t, u);
    graph(c, t, [10, 20, 30, 40, 50]);
    pen(c, t);
    fade(c, ph(p, 0.4, 0.55), () => fitText(c, tr('溫度不變', 'No temperature change'), 725, 285, 26, b, 340));
    frameOf(c, tr('冰還沒融完，溫度停在 0°C', 'While ice remains, it stays at 0°C'),
      tr('一直吸熱，冰變少，溫度計卻不動', 'Heat keeps coming in, ice shrinks, thermometer holds still'), ph(p, 0.4, 0.55));
  }

  /* 粒子：蜂巢晶格（冰，較空）→ 亂排（水，總面積約 0.92 倍） */
  const PX = 62, PW = 350, PB = 420, A = 48;
  const LAT = (() => {
    const r = [], hw = A * Math.sqrt(3);
    for (let k = 0; k < 6; k++) {
      const z = PB - 30 - Math.floor(k / 2) * 1.5 * A - (k % 2) * A / 2;
      const off = [0, 1, 1, 0][k % 4] * hw / 2;
      for (let i = 0; i < 4; i++) r.push([PX + 24 + off + i * hw, z]);
    }
    return r.sort((m, n) => n[1] - m[1] || m[0] - n[0]);
  })();
  const LIQ = (() => {
    const N = LAT.length, top = PB - 200, q = LAT.map((_, i) => [PX + 20 + W5.hash(i + 3) * (PW - 40), top + W5.hash(i + 90) * 182]);
    for (let it = 0; it < 500; it++) for (let i = 0; i < N; i++) for (let j = 0; j < i; j++) {
      const dx = q[i][0] - q[j][0], dz = q[i][1] - q[j][1], r = Math.hypot(dx, dz) || 1;
      if (r < 60) {
        const m = (60 - r) / r * 0.25;
        q[i][0] += dx * m; q[i][1] += dz * m; q[j][0] -= dx * m; q[j][1] -= dz * m;
      }
      [i, j].forEach(k => { q[k][0] = clamp(q[k][0], PX + 20, PX + PW - 20); q[k][1] = clamp(q[k][1], top, PB - 20); });
    }
    /* 兩兩交換到總路程最短，粒子只走短路、不互相穿越 */
    const cost = (i, j) => (LAT[i][0] - q[j][0]) ** 2 + (LAT[i][1] - q[j][1]) ** 2;
    for (let it = 0; it < 20; it++) for (let i = 0; i < N; i++) for (let j = 0; j < i; j++)
      if (cost(i, j) + cost(j, i) < cost(i, i) + cost(j, j) - 1e-6) [q[i], q[j]] = [q[j], q[i]];
    return q;
  })();
  const BOND = [];
  LAT.forEach((m, i) => LAT.forEach((n, j) => { if (j < i && Math.hypot(m[0] - n[0], m[1] - n[1]) < A * 1.05) BOND.push([i, j]); }));

  function s3(c, p, u) {
    const q = lin(p, 0.12, 0.82), N = LAT.length;
    const free = LAT.map((_, i) => ease(clamp((q * 1.25 - (N - 1 - i) / N) / 0.25)));
    box(c, PX - 6, 150, PW + 12, PB - 144, rgba(d, 0.6), '#13352e', 12, 2);
    const pos = LAT.map((m, i) => {
      const a = lerp(2, 5, free[i]);
      return [lerp(m[0], LIQ[i][0], free[i]) + a * Math.sin(u * 3.1 + i * 2.3), lerp(m[1], LIQ[i][1], free[i]) + a * Math.cos(u * 2.7 + i * 1.7)];
    });
    BOND.forEach(([i, j]) => {
      const al = 1 - clamp(Math.max(free[i], free[j]) * 4);
      if (al > 0) line(c, ...pos[i], ...pos[j], rgba(ICE, 0.75 * al), 4);
    });
    pos.forEach((m, i) => ball(c, m[0], m[1], 14, free[i] > 0.5 ? b : ICE));
    fade(c, 1 - ph(p, 0.14, 0.24), () => fitText(c, tr('冰：整齊排列', 'Ice: ordered'), 237, 118, 26, ICE, 350));
    fade(c, ph(p, 0.74, 0.84), () => fitText(c, tr('水：散亂可流動', 'Water: disordered, free to move'), 237, 118, 26, b, 390));
    fade(c, ph(p, 0.26, 0.36) * (1 - ph(p, 0.64, 0.72)), () => fitText(c, tr('結合被拆開', 'Bonds are breaking'), 237, 118, 26, y, 350));
    /* 熱 */
    if (q < 1) flow(c, 530, 426, [235, 295, 355], u);
    /* 右：1 g 冰，量條 0→80 cal；冰塊剩餘比例＝1−q */
    const wx = 610, bz = 330, s = 96;
    fitText(c, tr('1 g 冰 → 1 g 水', '1 g ice → 1 g water'), 730, 118, 26, w, 370);
    const wh = 60 * q;                                /* 杯寬 142：142×60 ≈ 96²×0.92 */
    if (wh > 0.5) { c.fillStyle = rgba(b, 0.4); c.fillRect(wx + 3, bz - wh, 142, wh); line(c, wx + 3, bz - wh, wx + 145, bz - wh, b, 3); }
    const cs = s * Math.sqrt(1 - q);
    if (cs > 3) cube(c, wx + 74, bz - Math.max(cs / 2, wh - 0.4 * cs) - 2, cs, 0);
    c.save(); c.strokeStyle = d; c.lineWidth = 5; c.lineJoin = c.lineCap = 'round';
    c.beginPath(); c.moveTo(wx, 200); c.lineTo(wx, bz); c.lineTo(wx + 148, bz); c.lineTo(wx + 148, 200); c.stroke(); c.restore();
    /* 溫度計 */
    box(c, 815, 160, 18, 150, w, '#13352e', 9, 2);
    c.fillStyle = '#ff6b6b'; c.fillRect(820, 245, 8, 75);
    circ(c, 824, 322, 15, w, 2, false, '#ff6b6b');
    line(c, 833, 245, 845, 245, w, 2);
    fitText(c, '0°C', 852, 245, 28, b, 80, 'left');
    /* 量條 */
    fitText(c, tr('吸收', 'Absorbed'), 610, 374, 24, y, 130, 'left');
    fitText(c, Math.round(80 * q) + ' cal', 890, 374, 28, y, 150, 'right');
    box(c, 610, 396, 280, 26, d, '#13352e', 13, 2);
    if (q > 0.04) { c.fillStyle = y; W5.rr(c, 614, 400, 272 * q, 18, 9); c.fill(); }
    frameOf(c, tr('熱量拿去拆開冰晶，不是用來升溫', 'Heat breaks up the crystal instead of warming it'),
      tr('熔化熱 L = 80 cal/g：每 1 g 冰要 80 cal', 'Latent heat L = 80 cal/g: 80 cal for every 1 g of ice'), ph(p, 0.6, 0.76));
  }

  function s4(c, p, u) {
    const t = lerp(30, 55, lin(p, 0.04, 0.84));
    bucket(c, t, u);
    graph(c, t, [40, 55]);
    pen(c, t);
    const m = ph(p, 0.4, 0.48);
    line(c, gx(40), Z0 + 5, gx(40), BASE - 6, rgba(w, 0.5 * m), 2, true);
    fade(c, m, () => {
      fitText(c, tr('冰融完', 'Ice gone'), gx(40) - 12, 285, 24, b, 200, 'right');
      fitText(c, tr('6 kg 全是水', '6 kg, all water'), 202, 325, 26, w, 158);
    });
    frameOf(c, tr('冰融完了，溫度才開始上升', 'Only when the ice is gone does it warm'),
      tr('全部 6 kg 的水一起升溫：Q = m c ΔT', 'All 6 kg of water warms together: Q = m c ΔT'), m);
  }

  function s5(c, p, u) {
    const a = lin(p, 0.05, 0.26), a2 = ph(p, 0.26, 0.34), q = lin(p, 0.4, 0.64), q2 = ph(p, 0.64, 0.72), m = ph(p, 0.74, 0.84);
    /* 帶子：高＝功率，寬＝時間，面積＝熱量 */
    const band = (t0, f, col) => { c.fillStyle = rgba(col, 0.32); c.fillRect(gx(t0), Z0, f * K, BASE - Z0); };
    band(40, 15 * a, o); band(0, 40 * q, b);
    graph(c, 55, [40, 55]);
    line(c, gx(40), Z0, gx(40), BASE, rgba(w, 0.5), 2, true);
    if (q <= 0) pen(c, 40 + 15 * a); else pen(c, 40 * q);
    fade(c, ph(p, 0.05, 0.12), () => {
      line(c, gx(55) + 14, gz(3), gx(55) + 14, Z0, o, 3);
      fitText(c, '3°C', gx(55) - 4, gz(3) - 26, 24, o, 80);
    });
    fade(c, a2, () => fitText(c, '18 kcal', gx(47.5), 361, 24, w, 90));
    fade(c, q2, () => fitText(c, '48 kcal', gx(20), 361, 26, w, 200));
    /* 左：兩張算式卡 */
    const card = (z, al, col, s1, s2, r) => {
      box(c, 40, z, 430, 118, al > 0.01 ? col : rgba(d, 0.4), rgba(col, 0.1), 12, 2.5);
      fitText(c, s1, 60, z + 32, 24, col, 390, 'left');
      fade(c, r, () => fitText(c, s2, 255, z + 82, 28, w, 395));
    };
    card(92, 1, o, tr('① 斜線段 → 功率', '1. Slope → power'), '6 × 1 × 3 ÷ 15 = 1.2 kcal/min', a2);
    fade(c, ph(p, 0.34, 0.42), () => card(224, 1, b, tr('② 水平段 → 冰（80 kcal/kg）', '2. Flat → ice (80 kcal/kg)'), '1.2 × 40 ÷ 80 = 0.6 kg', q2));
    /* 總質量條：430 px ＝ 6 kg */
    const ix = 43 * m;
    fade(c, ph(p, 0.66, 0.74), () => {
      c.fillStyle = rgba(b, 0.45); c.fillRect(40, 362, 430, 38);
      c.fillStyle = ICE; c.fillRect(40, 362, ix, 38);
      box(c, 40, 362, 430, 38, d, null, 3, 2.5);
      fade(c, 1 - m, () => fitText(c, tr('總共 6 kg', '6 kg in total'), 255, 381, 24, w, 300));
      fade(c, m, () => {
        fitText(c, tr('冰 0.6 kg', 'Ice 0.6 kg'), 40, 426, 24, ICE, 160, 'left');
        fitText(c, tr('水 6 − 0.6 = 5.4 kg', 'Water 6 − 0.6 = 5.4 kg'), 470, 426, 24, b, 290, 'right');
      });
    });
    frameOf(c, tr('用時間換質量：先求功率，再求冰', 'Time to mass: find the power, then the ice'),
      tr('水平段越長，代表原本的冰越多', 'The longer the flat part, the more ice there was'), m);
  }

  const S = [s1, s2, s3, s4, s5];
  P35.mount('melt', (c, {n, p, u}) => S[n - 1](c, p, u), [8, 8, 9, 8, 10]);
})();
