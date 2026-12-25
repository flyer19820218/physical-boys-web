/* hs_phy_35 分頁 1：熱膨脹與溫度刻度（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, clamp, num, phase, lerp, rgba, fitText, line, vec, dot, ball, box, circ} = P35;
  const ease = W5.ease, TAU = Math.PI * 2;
  const ph = (p, a, z) => ease(phase(p, a, z));
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 54, 28, w, 880);
    line(c, 35, 470, 925, 470, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 504, 26, y, 890));
  }
  /* 熱：沿 a 方向前進的小波浪箭頭 */
  function heat(c, x, z, a, al, L = 34) {
    if (al <= 0.01) return;
    c.save();
    c.globalAlpha *= clamp(al); c.translate(x, z); c.rotate(a);
    c.strokeStyle = c.fillStyle = y; c.lineWidth = 3.5; c.lineCap = 'round';
    c.beginPath();
    for (let i = 0; i <= 20; i++) c.lineTo(i / 20 * (L - 9), 4 * Math.sin(i / 20 * TAU * 1.5));
    c.stroke();
    c.beginPath(); c.moveTo(L + 3, 0); c.lineTo(L - 9, -7); c.lineTo(L - 9, 7); c.closePath(); c.fill();
    c.restore();
  }
  const pulse = v => Math.min(1, v * 5, (1 - v) * 4);
  /* 兩端有短橫線的尺寸線 */
  function dim(c, x, z0, z1, col) {
    line(c, x, z0, x, z1, col, 3);
    line(c, x - 7, z0, x + 7, z0, col, 3); line(c, x - 7, z1, x + 7, z1, col, 3);
  }

  /* 1 燒瓶＋細管；放大圈 */
  const HEX = [];
  for (let q = -2; q <= 2; q++) for (let r = -2; r <= 2; r++)
    if (Math.abs(q + r) <= 2) HEX.push([q + r / 2, r * Math.sqrt(3) / 2]);
  function s1(c, p, u) {
    const X = 235, Z = 338, R = 74, T = 10, h = ph(p, 0.16, 0.84), top = lerp(232, 124, h);
    const zN = Z - Math.sqrt(R * R - T * T), a = Math.asin(T / R);
    /* 加熱板 */
    const on = ph(p, 0.08, 0.2);
    box(c, X - 95, 424, 190, 30, d, '#13352e', 8);
    c.fillStyle = rgba(o, 0.2 + 0.75 * on); W5.rr(c, X - 78, 418, 156, 8, 4); c.fill();
    /* 液體 */
    const flask = () => {
      c.beginPath(); c.moveTo(X - T, 98); c.lineTo(X - T, zN);
      c.arc(X, Z, R, -Math.PI / 2 - a, -Math.PI / 2 + a, true); c.lineTo(X + T, 98);
    };
    c.save(); flask(); c.closePath(); c.clip();
    c.globalAlpha = lerp(0.4, 0.6, h); c.fillStyle = o; c.fillRect(X - R, top, 2 * R, 330); c.restore();
    line(c, X - T, top, X + T, top, w, 3);
    c.save(); flask(); c.strokeStyle = rgba(w, 0.8); c.lineWidth = 3; c.lineJoin = 'round'; c.stroke(); c.restore();
    for (let i = 0; i < 2; i++) {
      const v = (u * 0.7 + i * 0.4) % 1;
      heat(c, X + (i ? 116 : -116), 448 - 38 * v, -Math.PI / 2, on * pulse(v));
    }
    /* 上升量 */
    line(c, X - 62, 232, X - T - 3, 232, d, 2, true);
    fitText(c, tr('原來', 'Before'), X - 70, 232, 22, d, 120, 'right');
    if (h > 0.12) vec(c, X - 36, 232, X - 36, top, y, 4);
    fade(c, ph(p, 0.4, 0.55), () => fitText(c, tr('上升', 'Rises'), X - 52, 170, 24, y, 130, 'right'));
    /* 放大圈 */
    const mx = 670, mz = 246, mr = 146;
    circ(c, X + 30, Z, 13, w, 2);
    line(c, X + 32, Z - 13, mx - 60, mz - 133, rgba(w, 0.3), 2);
    line(c, X + 32, Z + 13, mx - 60, mz + 133, rgba(w, 0.3), 2);
    circ(c, mx, mz, mr, rgba(w, 0.75), 3, false, W5.mix('#231f1a', '#40291a', h));
    const s = lerp(39, 56, h), am = lerp(1.2, 4, h);
    HEX.forEach(([i, j], n) => {
      const f = W5.hash(n) * TAU;
      ball(c, mx + i * s + am * Math.sin(u * 9 + f), mz + j * s + am * Math.cos(u * 10.3 + f * 2), 14, o);
    });
    /* 間距比較尺：原來／現在 */
    fade(c, ph(p, 0.04, 0.14), () => fitText(c, tr('分子數', 'Molecules'), 832, 178, 22, d, 110, 'left'));
    fade(c, ph(p, 0.04, 0.14), () => fitText(c, '19', 832, 210, 28, w, 100, 'left'));
    fade(c, ph(p, 0.04, 0.14), () => {
      fitText(c, tr('間距', 'Spacing'), 832, 268, 22, d, 110, 'left');
      line(c, 832, 296, 832 + 39, 296, d, 4);
      line(c, 832, 314, 832 + s, 314, y, 6);
    });
    fitText(c, tr('放大看（間距變化誇大）', 'Zoomed in (spacing exaggerated)'), mx, 430, 22, d, 460);
    frameOf(c, tr('加熱後，細管裡的液柱上升', 'Heating pushes the liquid up the thin tube'),
      tr('分子一樣多，間距變大 → 體積變大', 'Same molecules, wider spacing → larger volume'), ph(p, 0.5, 0.64));
  }

  /* 2 同質量、體積變大、密度變小 */
  function cup(c, x, V, col, u, am) {
    const W = 140, bot = 380, H = V / 5, top = bot - H;
    c.save(); c.globalAlpha *= 0.32; c.fillStyle = col; c.fillRect(x, top, W, H); c.restore();
    line(c, x, top, x + W, top, col, 3);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) {      /* 30 顆：等比例散開 */
      const f = W5.hash(i * 7 + j) * TAU;
      dot(c, x + (i + 0.5 + (j % 2 ? 0.1 : -0.1)) * W / 5 + am * Math.sin(u * 8 + f), bot - (j + 0.5) * H / 6 + am * Math.cos(u * 9 + f), col, 6);
    }
    c.save(); c.strokeStyle = rgba(w, 0.8); c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x, 150); c.lineTo(x, bot); c.lineTo(x + W, bot); c.lineTo(x + W, 150); c.stroke(); c.restore();
    /* 秤 */
    box(c, x - 18, 384, W + 36, 9, d, d, 4);
    box(c, x - 6, 393, W + 12, 56, d, '#13352e', 8);
    fitText(c, '800 g', x + W / 2, 422, 28, g, 140);
  }
  function s2(c, p, u) {
    const h = ph(p, 0.16, 0.7), V = lerp(800, 1000, h), xa = 85, xb = 545;
    const vb = Math.round(V), on = ph(p, 0.08, 0.16) * (1 - ph(p, 0.68, 0.76));
    fitText(c, tr('加熱前', 'Before'), xa + 70, 112, 24, b, 200);
    fitText(c, h < 1 ? tr('加熱中', 'Heating') : tr('加熱後', 'After'), xb + 70, 112, 24, o, 200);
    cup(c, xa, 800, b, u, 1);
    line(c, xa + 146, 220, xb - 6, 220, rgba(d, 0.75), 2, true);
    cup(c, xb, V, o, u, lerp(1, 2.5, h));
    for (let i = 0; i < 3; i++) { const v = (u * 0.7 + i * 0.33) % 1; heat(c, xb - 78 + 24 * v, 262 + i * 40, 0, on * pulse(v)); }
    const tag = (x, n, v, r, cc) => {
      fitText(c, tr('體積', 'Volume'), x, 164, 22, d, 200, 'left');
      fitText(c, 'V' + n + ' = ' + v + ' cm³', x, 195, 25, cc, 212, 'left');
      fitText(c, tr('密度', 'Density'), x, 290, 22, d, 200, 'left');
      fitText(c, 'ρ' + n + ' = ' + r + ' g/cm³', x, 322, 25, cc, 212, 'left');
    };
    tag(xa + 160, '₁', 800, '1.00', b);
    tag(xb + 160, '₂', vb, num(800 / V), o);
    fade(c, ph(p, 0.66, 0.78), () => {
      vec(c, 808, 175, 808, 153, y, 4);
      vec(c, 808, 279, 808, 301, y, 4);
    });
    fade(c, ph(p, 0.04, 0.12), () => fitText(c, tr('質量相同', 'Same mass'), 385, 422, 26, g, 250));
    frameOf(c, tr('同一份液體：秤的讀數不變', 'Same liquid: the scale reading never changes'),
      tr('質量 = ρ₁V₁ = ρ₂V₂：體積變大，密度就變小', 'Mass = ρ₁V₁ = ρ₂V₂: larger volume, lower density'), ph(p, 0.68, 0.8));
  }

  /* 3 每 1 m³ 挪出 200 kg，湊成第 5 格 */
  function s3(c, p) {
    const x = 150, W = 250, H = 62, bot = 446, start = i => 0.14 + i * 0.1, q = i => ph(p, start(i), start(i) + 0.16);
    const cellZ = i => bot - (i + 0.5) * H, px = (n, N) => x + (n + 0.5) * W / N;
    const grow = ph(p, 0.14, 0.6), done = ph(p, 0.6, 0.7);
    for (let i = 0; i < 4; i++) {
      c.fillStyle = rgba(q(i) > 0.5 ? o : b, 0.2); c.fillRect(x, bot - (i + 1) * H, W, H);
      line(c, x, bot - (i + 1) * H, x + W, bot - (i + 1) * H, rgba(w, 0.45), 2);
    }
    c.fillStyle = rgba(y, 0.2); c.fillRect(x, bot - (4 + grow) * H, W, H * grow);
    if (grow > 0.02) line(c, x, bot - (4 + grow) * H, x + W, bot - (4 + grow) * H, y, 3);
    c.save(); c.strokeStyle = rgba(w, 0.8); c.lineWidth = 3; c.beginPath();
    c.moveTo(x, 112); c.lineTo(x, bot); c.lineTo(x + W, bot); c.lineTo(x + W, 112); c.stroke(); c.restore();
    /* 每點 100 kg：每格 10 點變 8 點 */
    for (let i = 0; i < 4; i++) {
      const v = q(i), Z = cellZ(i), zz = n => (n % 2 ? 10 : -10);
      for (let n = 0; n < 8; n++) dot(c, lerp(px(n + 1, 10), px(n, 8), v), Z + zz(n), v > 0.5 ? o : b, 7);
      [0, 9].forEach((n, m) => {
        const t = i * 2 + m, X = px(n, 10), side = m ? x + W - 10 : x + 10;
        const v1 = clamp(v * 3), v2 = clamp(v * 3 - 1), v3 = clamp(v * 3 - 2), Zt = bot - (4 + grow / 2) * H;
        const X1 = lerp(lerp(X, side, v1), px(t, 8), v3), Z1 = lerp(lerp(Z, lerp(Z, cellZ(3) - H, 1), v2), Zt + zz(t) * grow, v3);
        dot(c, X1, Z1, v > 0 ? y : b, 7);
      });
      fitText(c, (v > 0.5 ? 800 : 1000) + ' kg', x + W + 14, Z, 24, v > 0.5 ? o : b, 110, 'left');
    }
    fade(c, done, () => fitText(c, '800 kg', x + W + 14, cellZ(4), 24, y, 110, 'left'));
    dim(c, 130, bot, bot - 4 * H, b);
    fitText(c, 'V₁', 114, 306, 26, b, 90, 'right'); fitText(c, '4 m³', 114, 338, 24, b, 90, 'right');
    fade(c, done, () => {
      dim(c, 130, bot - 4 * H - 5, bot - 5 * H, y);
      fitText(c, 'ΔV', 114, 150, 26, y, 90, 'right'); fitText(c, '1 m³', 114, 182, 24, y, 90, 'right');
    });
    /* 右側 */
    dot(c, 556, 112, w, 7); fitText(c, '= 100 kg', 574, 112, 22, d, 200, 'left');
    const rx = 735;
    fitText(c, 'ρ₁ = 1000 kg/m³', 548, 156, 25, b, 370, 'left');
    fade(c, ph(p, 0.14, 0.24), () => fitText(c, 'ρ₂ = 800 kg/m³', 548, 194, 25, o, 370, 'left'));
    const nMoved = [0, 1, 2, 3].filter(i => q(i) > 0.9).length;
    fade(c, ph(p, 0.27, 0.32), () => fitText(c, tr('挪出 ', 'Moved: ') + '200 × ' + nMoved + ' = ' + 200 * nMoved + ' kg', 548, 240, 25, w, 375, 'left'));
    fade(c, ph(p, 0.66, 0.76), () => {
      box(c, 548, 274, 377, 170, rgba(y, 0.6), '#13352e', 12, 2);
      fitText(c, 'ΔV =', 618, 334, 32, w, 100);
      fitText(c, 'ρ₁ − ρ₂', rx, 310, 32, w, 170);
      line(c, rx - 72, 334, rx + 72, 334, w, 3);
      fitText(c, 'ρ₂', rx, 360, 32, o, 100);
      fitText(c, '× V₁', 860, 334, 32, w, 100);
      vec(c, rx, 404, rx, 383, o, 3);
      fitText(c, tr('分母是後來的密度', 'Divide by the later density'), rx, 422, 24, o, 350);
    });
    frameOf(c, tr('每 1 m³ 挪出 200 kg，剛好再裝滿 1 m³', '200 kg from each m³ fills one more m³'),
      tr('ΔV = (1000 − 800) / 800 × 4 = 1 m³，V₂ = 5 m³', 'ΔV = (1000 − 800) / 800 × 4 = 1 m³, so V₂ = 5 m³'), ph(p, 0.74, 0.84));
  }

  /* 4、5 共用：溫度計與直線圖同一把縱尺（45 px = 1 cm） */
  const ZY = L => 424 - 45 * L, LT = T => 2 + 0.04 * (T - 300), X0 = 330;
  function thermo(c, T, u, on) {
    const x = 165, top = ZY(LT(T));
    c.fillStyle = '#13352e'; W5.rr(c, x - 11, 128, 22, 306, 11); c.fill();
    c.fillStyle = o; c.fillRect(x - 5, top, 10, 440 - top);
    c.strokeStyle = rgba(w, 0.8); c.lineWidth = 2.5; W5.rr(c, x - 11, 128, 22, 312, 11); c.stroke();
    circ(c, x, 443, 19, rgba(w, 0.8), 2.5, false, o);
    line(c, x - 5, top, x + 5, top, w, 3);
    for (let i = 0; i <= 6; i++) line(c, x - 14, ZY(i), x - (i % 2 ? 22 : 30), ZY(i), d, 2.5);
    [0, 2, 4, 6].forEach(i => fitText(c, i + (i === 6 ? ' cm' : ''), i === 6 ? x - 36 : x - 38, ZY(i), 22, d, 80, 'right'));
    fitText(c, 'T = ' + Math.round(T) + ' K', x, 102, 26, y, 190);
    const v = (u * 0.8) % 1;
    heat(c, x + 72 - 20 * v, 443, Math.PI, on * pulse(v), 28);
    heat(c, x - 72 + 20 * v, 443, 0, on * pulse(v), 28);
  }
  function chart(c, z) {                          /* z：0 局部（270–420 K）→ 1 從 0 K 開始 */
    const lo = lerp(270, 0, z), sc = 540 / (lerp(420, 440, z) - lo), tx = T => X0 + (T - lo) * sc;
    line(c, X0, 424, 925, 424, d, 2.5); vec(c, 905, 424, 927, 424, d, 2.5);
    line(c, X0, 424, X0, 122, d, 2.5); vec(c, X0, 140, X0, 118, d, 2.5);
    fitText(c, tr('液柱長度 L (cm)', 'Column length L (cm)'), X0 + 14, 112, 22, d, 280, 'left');
    fitText(c, 'T (K)', 925, 449, 22, d, 70, 'right');
    [2, 4, 6].forEach(i => { line(c, X0 - 6, ZY(i), X0, ZY(i), d, 2); fitText(c, i, X0 - 12, ZY(i), 22, d, 30, 'right'); });
    fade(c, 1 - z * 4, () => {                    /* 橫軸省略記號 */
      c.save(); c.fillStyle = '#0d201a'; c.fillRect(X0 + 18, 414, 12, 20); c.restore();
      line(c, X0 + 14, 434, X0 + 22, 414, d, 2.5); line(c, X0 + 26, 434, X0 + 34, 414, d, 2.5);
    });
    return tx;
  }
  const tick = (c, tx, T, col = d) => { line(c, tx(T), 424, tx(T), 431, col, 2); fitText(c, T, tx(T), 449, 22, col, 60); };
  /* 溫度計液面 → 圖上的點 */
  function link(c, L, X, al) {
    fade(c, al, () => { line(c, 182, ZY(L), X0 - 34, ZY(L), rgba(y, 0.8), 2, true); line(c, X0, ZY(L), X, ZY(L), rgba(y, 0.8), 2, true); });
  }
  function s4(c, p, u) {
    const T = p < 0.3 ? lerp(270, 300, ph(p, 0.04, 0.2)) : lerp(300, 400, ph(p, 0.32, 0.6)), L = LT(T);
    const moving = p > 0.04 && p < 0.2 || p > 0.32 && p < 0.6;
    thermo(c, T, u, moving ? 1 : 0);
    const tx = chart(c, 0), A = ph(p, 0.18, 0.24), B = ph(p, 0.58, 0.64), S = ph(p, 0.64, 0.76);
    tick(c, tx, 300); tick(c, tx, 400);
    link(c, L, tx(T), 1);
    line(c, tx(T), ZY(L), tx(T), 424, rgba(y, 0.8), 2, true);
    fade(c, A, () => line(c, tx(300), ZY(2), tx(300), 424, rgba(b, 0.7), 2, true));
    if (T > 300) line(c, tx(300), ZY(2), tx(T), ZY(L), w, 4);
    if (S > 0) {
      line(c, tx(300), ZY(2), lerp(tx(300), tx(400), clamp(S * 2)), ZY(2), g, 4);
      if (S > 0.5) line(c, tx(400), ZY(2), tx(400), lerp(ZY(2), ZY(6), S * 2 - 1), g, 4);
    }
    fade(c, S, () => {
      fitText(c, '+100 K', (tx(300) + tx(400)) / 2, ZY(2) + 24, 24, g, 200);
      fitText(c, '+4.0 cm', tx(400) + 12, ZY(4), 24, g, 116, 'left');
    });
    if (A < 1 || B < 1) dot(c, tx(T), ZY(L), y, 8);
    fade(c, A, () => { dot(c, tx(300), ZY(2), b, 9); fitText(c, tr('300 K，2.0 cm', '300 K, 2.0 cm'), tx(300) + 10, 396, 24, b, 190, 'left'); });
    fade(c, B, () => { dot(c, tx(400), ZY(6), o, 9); fitText(c, tr('400 K，6.0 cm', '400 K, 6.0 cm'), tx(400) - 22, ZY(6) - 23, 24, o, 200, 'right'); });
    frameOf(c, tr('兩個定點，決定一條直線', 'Two fixed points set one straight line'),
      tr('每升高 1 K，液柱增加 4.0 ÷ 100 = 0.040 cm', 'Each 1 K adds 4.0 ÷ 100 = 0.040 cm'), ph(p, 0.74, 0.84));
  }

  function s5(c, p, u) {
    const T = lerp(300, 350, ph(p, 0.05, 0.24)), L = LT(T), z = ph(p, 0.46, 0.62), A = ph(p, 0.24, 0.32);
    thermo(c, T, u, p > 0.05 && p < 0.24 ? 1 : 0);
    const tx = chart(c, z), back = ph(p, 0.62, 0.72);
    [300, 350, 400].forEach(t => tick(c, tx, t, t === 350 ? y : d));
    if (back > 0) line(c, tx(300), ZY(2), lerp(tx(300), tx(250), back), lerp(ZY(2), ZY(0), back), w, 3, true);
    line(c, tx(300), ZY(2), tx(400), ZY(6), w, 4);
    link(c, L, tx(T), 1);
    line(c, tx(T), ZY(L), tx(T), 424, rgba(y, 0.8), 2, true);
    dot(c, tx(300), ZY(2), b, 8); dot(c, tx(400), ZY(6), o, 8); dot(c, tx(T), ZY(L), y, 9);
    /* 溫度走一半，長度也走一半 */
    fade(c, A * (1 - ph(p, 0.42, 0.47)), () => {
      line(c, tx(300), ZY(2), tx(400), ZY(2), rgba(g, 0.7), 3);
      [300, 350, 400].forEach(t => line(c, tx(t), ZY(2) - 7, tx(t), ZY(2) + 7, g, 3));
      fitText(c, '50 K', tx(325), ZY(2) + 24, 24, g, 120);
      fitText(c, '50 K', tx(375), ZY(2) + 24, 24, g, 120);
    });
    fade(c, A, () => fitText(c, tr('350 K，4.0 cm', '350 K, 4.0 cm'), tx(350) - 20, ZY(4) - 22, 26, y, 200, 'right'));
    /* 縮小看到 0 K：直線不通過原點 */
    fade(c, ph(p, 0.56, 0.64), () => tick(c, tx, 0));
    fade(c, ph(p, 0.7, 0.78), () => {
      tick(c, tx, 250);
      circ(c, tx(250), ZY(0), 8, k, 3);
      circ(c, tx(0), ZY(0), 11, k, 3);
      fitText(c, tr('原點', 'Origin'), X0 + 20, 398, 22, k, 100, 'left');
      vec(c, 540, 372, tx(250) - 14, 413, k, 3);
      fitText(c, tr('L = 0 在 250 K', 'L = 0 at 250 K'), 470, 352, 24, k, 250);
      fitText(c, tr('300 → 400 K 是 4/3 倍，L 是 3 倍', '300 → 400 K: T × 4/3, but L × 3'), 350, 168, 24, w, 400, 'left');
    });
    frameOf(c, z > 0.5 ? tr('從 0 K 看整條線：沒有通過原點', 'Seen from 0 K, the line misses the origin')
      : tr('溫度走到一半，液柱也剛好長一半', 'Halfway in temperature, halfway in length'),
      z > 0.5 ? tr('增加量成正比；長度 L 和溫度 T 不成正比', 'Changes are proportional; L itself is not proportional to T')
        : 'L = 2.0 + 0.040 × (350 − 300) = 4.0 cm', z > 0.5 ? ph(p, 0.72, 0.8) : A * (1 - ph(p, 0.46, 0.53)));
  }

  const S = [s1, s2, s3, s4, s5];
  P35.mount('expand', (c, {n, p, u}) => S[n - 1](c, p, u), [8, 8, 9, 8, 9]);
})();
