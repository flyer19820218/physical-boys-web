/* hs_phy_35 分頁 4：熱與功——焦耳攪水、熱功當量、瀑布升溫（五步；純函式，p 為該步進度；g = 10 m/s²） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, num, phase, lerp, rgba, fitText, line, vec, ball, box, circ, beaker} = P35;
  const ease = W5.ease, hash = W5.hash, TAU = Math.PI * 2;
  const ph = (p, a, z) => ease(phase(p, a, z));
  /* 重錘下落：很快到等速，之後等速下降 */
  const fall = v => { const a = 0.12; v = clamp(v); return (v < a ? v * v / (2 * a) : v - a / 2) / (1 - a / 2); };

  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  function frameOf(c, title, foot, fa) {
    fitText(c, title, 480, 48, 28, w, 890);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  function bar(c, x, bot, wd, H, f, col) {
    box(c, x, bot - H, wd, H, rgba(d, 0.6), '#13352e', 6, 2);
    if (f > 0.005) { c.fillStyle = rgba(col, 0.88); c.fillRect(x + 3, bot - 3 - (H - 6) * f, wd - 6, (H - 6) * f); }
  }
  /* 溫度計：f 0..1 對應 z0（底）到 z1（頂）的刻度段 */
  function therm(c, x, top, z1, z0, f, ticks) {
    const bz = z0 + 40, z = lerp(z0, z1, f);
    box(c, x - 13, top, 26, bz - top, d, '#13352e', 13, 2.5);
    c.fillStyle = o; W5.rr(c, x - 7, z, 14, bz - z, 5); c.fill();
    circ(c, x, bz, 21, d, 2.5, false, o);
    ticks.forEach(([v, s, col = d]) => {
      const tz = lerp(z0, z1, v);
      line(c, x - 25, tz, x - 13, tz, col, 2.5);
      if (s) fitText(c, s, x - 30, tz, 22, col, 80, 'right');
    });
  }
  function weight(c, x, z, wd, ht, s) {
    line(c, x, z - 10, x, z, d, 3);
    const gr = c.createLinearGradient(x - wd / 2, 0, x + wd / 2, 0);
    gr.addColorStop(0, '#b85a2c'); gr.addColorStop(0.35, '#ffa673'); gr.addColorStop(1, '#a04c22');
    box(c, x - wd / 2, z, wd, ht, o, gr, 6, 2);
    if (s) fitText(c, s, x, z + ht / 2, 24, '#0d201a', wd);
  }
  function pulley(c, x, z, r, a, top) {
    line(c, x, top, x, z, d, 5);
    circ(c, x, z, r, w, 3, false, '#17332a');
    for (let i = 0; i < 3; i++) {
      const t = a + i * Math.PI / 3;
      line(c, x - (r - 3) * Math.cos(t), z - (r - 3) * Math.sin(t), x + (r - 3) * Math.cos(t), z + (r - 3) * Math.sin(t), rgba(d, 0.8), 2);
    }
    circ(c, x, z, 4, w, 2, false, w);
  }
  /* 繞鉛直軸轉的葉片（側視：寬度＝R cosθ，越靠前越亮） */
  function paddle(c, x, z, R, ht, a) {
    [0, 1, 2, 3].map(i => a + i * TAU / 4).sort((m, n) => Math.sin(m) - Math.sin(n)).forEach(t => {
      const X = R * Math.cos(t), dz = 0.14 * R * Math.sin(t), l = 0.62 + 0.3 * Math.sin(t);
      c.beginPath(); c.moveTo(x, z - ht / 2); c.lineTo(x + X, z - ht / 2 + dz);
      c.lineTo(x + X, z + ht / 2 + dz); c.lineTo(x, z + ht / 2); c.closePath();
      c.fillStyle = W5.mix('#17332a', y, l); c.fill();
      c.strokeStyle = rgba(w, 0.55); c.lineWidth = 1.5; c.stroke();
    });
  }
  function drum(c, x, z, r, ht, a) {
    box(c, x - r, z - ht / 2, r * 2, ht, w, '#4a5f57', 4, 2);
    for (let i = 0; i < 6; i++) {
      const t = a + i * TAU / 6;
      if (Math.sin(t) > 0.1) line(c, x + r * 0.92 * Math.cos(t), z - ht / 2 + 2, x + r * 0.92 * Math.cos(t), z + ht / 2 - 2, w, 2);
    }
  }
  /* 水中被攪動的小水團 */
  function swirl(c, x, z0, z1, R, a, spd, n = 16) {
    for (let i = 0; i < n; i++) {
      const r = R * (0.45 + 0.5 * hash(i)), t = a * (0.55 + 0.3 * hash(i + 40)) + i * 2.4, z = lerp(z0, z1, hash(i + 80));
      c.save(); c.strokeStyle = rgba(b, 0.45 + 0.35 * Math.sin(t)); c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.ellipse(x, z, r, r * 0.13, 0, t - 0.06 - 0.45 * spd, t); c.stroke(); c.restore();
    }
  }

  /* 焦耳裝置（原寸座標；1 m = 90 px，重錘頂端 172 → 361，落 189 px = 2.1 m） */
  const DROP = 189;
  function rig(c, q, spd, lab) {
    const a = q * DROP / 24, dz = q * DROP;             /* 鼓輪半徑 24 px：放繩長＝轉角×半徑 */
    line(c, 150, 86, 810, 86, d, 6);
    line(c, 150, 415, 810, 415, rgba(d, 0.7), 3);
    [[230, -1], [730, 1]].forEach(([x, s]) => {
      const X = x + s * 22;
      line(c, 480, 104, x, 104, y, 3);
      pulley(c, x, 126, 22, s * dz / 22, 86);
      c.save(); c.strokeStyle = y; c.lineWidth = 3; c.beginPath();
      c.arc(x, 126, 22, -Math.PI / 2, s > 0 ? 0 : -Math.PI, s < 0); c.lineTo(X, 163 + dz); c.stroke(); c.restore();
      weight(c, X, 172 + dz, 68, 52, lab);
    });
    line(c, 480, 86, 480, 385, w, 6);
    drum(c, 480, 104, 24, 24, a);
    beaker(c, 360, 172, 240, 240, 0.8, b);
    swirl(c, 480, 245, 385, 112, a, spd);
    paddle(c, 480, 272, 84, 40, a);
    paddle(c, 480, 348, 84, 40, a + Math.PI / 4);
  }
  const spdOf = v => clamp(Math.min(v / 0.12, (1 - v) / 0.04));

  function s1(c, p) {
    const v = phase(p, 0.1, 0.84), q = fall(v), dz = q * DROP;
    rig(c, q, spdOf(v), '2 kg');
    [[208, -1], [752, 1]].forEach(([x, s]) => {
      const e = x + s * 34, X = x + s * 58;
      line(c, e, 224, x + s * 76, 224, rgba(d, 0.8), 2, true);
      if (dz > 4) vec(c, X, 224, X, 224 + dz - 1, o, 4);
      fitText(c, num(2.1 * q, 1) + ' m', X + s * 14, 318, 26, o, 90, s < 0 ? 'right' : 'left');
    });
    fitText(c, tr('水 0.5 kg', '0.5 kg water'), 480, 439, 24, b, 230);
    frameOf(c, tr('重錘下落，拉繩轉軸，葉片攪動水', 'Falling weights turn paddles in water'),
      tr('兩個重錘各 2 kg，都慢慢下落 2.1 m', 'Two 2 kg weights each descend slowly by 2.1 m'), ph(p, 0.06, 0.16));
  }

  function s2(c, p, u) {
    const v = phase(p, 0.12, 0.72), q = fall(v), spd = spdOf(v), S = 0.62;
    c.save(); c.translate(230 - 480 * S, 100 - 86 * S); c.scale(S, S); rig(c, q, spd); c.restore();
    fitText(c, tr('2 個 2 kg，落 2.1 m', '2 × 2 kg, down 2.1 m'), 230, 352, 24, o, 380);
    fitText(c, tr('水 0.5 kg', '0.5 kg water'), 230, 388, 24, b, 380);
    fitText(c, 'g = 10 m/s²', 230, 424, 22, d, 380);
    line(c, 445, 92, 445, 440, rgba(d, 0.28), 2);
    /* 位能 → 內能，總和固定 84 J */
    const B = 395, H = 250;
    bar(c, 485, B, 76, H, 1 - q, o); bar(c, 655, B, 76, H, q, y);
    fitText(c, num(84 * (1 - q), 0) + ' J', 523, 120, 28, o, 120);
    fitText(c, num(84 * q, 0) + ' J', 693, 120, 28, y, 120);
    fitText(c, tr('重力位能', 'Potential'), 523, 424, 24, o, 150);
    fitText(c, tr('水的內能', 'Internal'), 693, 424, 24, y, 150);
    fade(c, spd, () => {
      for (let i = 0; i < 7; i++) {
        const t = (u * 0.7 + i / 7) % 1;
        c.globalAlpha = clamp(spd) * Math.min(1, t * 6, (1 - t) * 6);
        circ(c, lerp(570, 646, t), 265 + 26 * (hash(i) - 0.5) - 22 * Math.sin(Math.PI * t), 5.5, y, 1, false, W5.mix(o, y, t));
      }
    });
    if (spd < 1) fade(c, 1 - spd, () => vec(c, 578, 270, 640, 270, d, 4));
    therm(c, 880, 105, 150, 335, q, [[0, '0'], [0.5, '0.02'], [1, '0.04', y]]);
    fitText(c, tr('升溫 (°C)', 'Rise (°C)'), 868, 424, 24, w, 130);
    frameOf(c, tr('位能少了多少，水的內能就多多少', 'Potential energy lost = internal energy gained'),
      '2×2×10×2.1 = 84 J　　ΔT = 84 ÷ (0.5×4200) = 0.04 °C', ph(p, 0.7, 0.82));
  }

  function s3(c, p) {
    /* 上半：1 kg 落 0.42 m（150 px/m → 63 px）攪 1 g 水 */
    const v = phase(p, 0.05, 0.36), q = fall(v), dz = 63 * q, a = dz / 12;
    line(c, 110, 88, 560, 88, d, 5);
    line(c, 175, 109, 440, 109, y, 3);
    pulley(c, 175, 126, 17, -dz / 17, 88);
    c.save(); c.strokeStyle = y; c.lineWidth = 3; c.beginPath();
    c.arc(175, 126, 17, -Math.PI / 2, -Math.PI, true); c.lineTo(158, 155 + dz); c.stroke(); c.restore();
    weight(c, 158, 164 + dz, 62, 42, '1 kg');
    line(c, 88, 206, 126, 206, rgba(d, 0.8), 2, true);
    if (dz > 4) vec(c, 104, 206, 104, 205 + dz, o, 4);
    fitText(c, '0.42 m', 94, 238, 22, o, 90, 'right');
    line(c, 80, 270, 235, 270, rgba(d, 0.7), 3);
    fade(c, ph(p, 0.1, 0.18), () => {
      fitText(c, 'W = 1×10×0.42', 290, 144, 24, o, 180);
      fitText(c, '= 4.2 J', 290, 178, 28, o, 180);
      fitText(c, 'g = 10 m/s²', 290, 238, 22, d, 180);
    });
    line(c, 440, 88, 440, 250, w, 4);
    drum(c, 440, 109, 12, 18, a);
    beaker(c, 390, 150, 100, 120, 0.76, b);
    swirl(c, 440, 192, 252, 44, a, spdOf(v), 7);
    paddle(c, 440, 222, 32, 34, a);
    fitText(c, tr('水 1 g', '1 g water'), 440, 292, 24, b, 160);
    therm(c, 610, 100, 135, 222, q, [[0, '0'], [1, '+1 °C', y]]);
    fade(c, ph(p, 0.34, 0.42), () => {
      box(c, 680, 120, 236, 130, y, rgba(y, 0.08), 14, 3);
      fitText(c, '4.2 J', 798, 160, 34, o, 200);
      fitText(c, '= 1 cal', 798, 210, 34, y, 200);
    });
    /* 下半：84 J 每 4.2 J 換 1 cal，共 20 份 */
    fade(c, ph(p, 0.42, 0.48), () => {
      const n = Math.floor(20 * phase(p, 0.48, 0.82) + 1e-6), X = 90, W = 39;
      line(c, 35, 316, 925, 316, rgba(d, 0.28), 2);
      for (let i = 0; i < 20; i++) {
        const on = i < n;
        box(c, X + i * W + 2, 366, W - 4, 40, on ? y : o, on ? rgba(y, 0.85) : rgba(o, 0.3), 5, 2);
      }
      fitText(c, tr('剛才的 84 J，每 4.2 J 換一格', 'The 84 J from before: 4.2 J per cell'), 90, 341, 24, o, 560, 'left');
      fitText(c, num(4.2 * n, n % 5 ? 1 : 0) + ' J', 868, 341, 26, o, 160, 'right');
      fitText(c, n + ' cal', 868, 434, 28, y, 160, 'right');
      fitText(c, tr('一格 = 1 cal', 'One cell = 1 cal'), 90, 434, 24, y, 400, 'left');
    });
    frameOf(c, tr('4.2 J 的功，和 1 cal 的熱效果一樣', '4.2 J of work does the job of 1 cal of heat'),
      '1 cal = 4.2 J　　84 ÷ 4.2 = 20 cal', ph(p, 0.78, 0.86));
  }

  /* 瀑布：水面 130 → 405；q 為水團下落比例（0..1），hit 落地後 0..1 */
  const ZT = 130, ZB = 405;
  function falls(c, p, u, q, x0, hit, spray) {
    const gr = c.createLinearGradient(0, ZT, 0, 450);
    gr.addColorStop(0, '#4a5f57'); gr.addColorStop(1, '#22413a');
    c.beginPath(); c.moveTo(40, ZT + 8); c.lineTo(180, ZT + 8);
    [[186, 180], [176, 230], [190, 290], [178, 350], [188, 450]].forEach(([X, Z]) => c.lineTo(X, Z));
    c.lineTo(40, 450); c.closePath(); c.fillStyle = gr; c.fill();
    [[60, 190, 130, 205], [90, 260, 165, 250], [55, 330, 120, 342], [100, 400, 160, 392]].forEach(m => line(c, ...m, '#17332a', 3));
    /* 水潭 */
    c.fillStyle = rgba(b, 0.3); c.fillRect(186, ZB, 254, 45);
    line(c, 186, ZB, 440, ZB, b, 3);
    line(c, 40, 450, 440, 450, rgba(d, 0.7), 3);
    /* 水流 */
    c.fillStyle = rgba(b, 0.4); c.fillRect(40, ZT - 8, 146, 16);
    c.beginPath(); c.moveTo(184, ZT - 8); c.quadraticCurveTo(262, ZT - 6, 264, ZT + 70); c.lineTo(268, ZB);
    c.lineTo(192, ZB); c.lineTo(192, ZT + 60); c.quadraticCurveTo(192, ZT + 12, 184, ZT + 8); c.closePath();
    c.fillStyle = rgba(b, 0.26); c.fill();
    for (let i = 0; i < 16; i++) {
      const t = (u * 0.55 + hash(i)) % 1, z = lerp(ZT + 26, ZB, t * t), L = Math.min(8 + 46 * t, ZB - z);
      if (L > 2) line(c, 200 + 58 * hash(i + 30), z, 200 + 58 * hash(i + 30), z + L, rgba(w, 0.5 * Math.min(1, t * 5)), 2.5);
    }
    for (let i = 0; i < 5; i++) {
      const t = (u * 0.35 + i / 5) % 1;
      line(c, 44 + 118 * t, ZT - 2 + 5 * (i % 2), 62 + 118 * t, ZT - 2 + 5 * (i % 2), rgba(w, 0.55), 2.5);
    }
    /* 水花（拋物線） */
    for (let i = 0; i < 14 * spray; i++) {
      const t = (u * 0.9 + hash(i + 7)) % 1, vx = 90 * (hash(i + 3) - 0.35), h = (22 + 40 * hash(i + 11)) * (0.4 + 0.6 * spray);
      circ(c, 230 + vx * (0.4 + t), ZB - 4 * h * t * (1 - t), 3, rgba(b, 0.9), 1, false, rgba(w, 0.8));
    }
    /* 高度標示 */
    line(c, 270, ZT, 372, ZT, rgba(d, 0.8), 2, true);
    vec(c, 352, ZT, 352, ZB - 3, w, 3);
    fitText(c, '210 m', 364, 265, 26, w, 90, 'left');
    /* 水團 m */
    if (hit > 0) W5.glow(c, 230, ZB + 14, 42, o, 0.6 * hit);
    const X = x0 < 1 ? lerp(70, 228, x0) : 230, Z = lerp(ZT - 8, ZB + 14, q);
    ball(c, X, Z, 19, hit > 0.4 ? o : b, 'm');
  }

  function s4(c, p, u) {
    const x0 = phase(p, 0.02, 0.14), t = phase(p, 0.14, 0.42), q = t * t, hit = ph(p, 0.42, 0.56);
    falls(c, p, u, q, x0, hit, 0.6);
    line(c, 465, 92, 465, 440, rgba(d, 0.28), 2);
    /* 位能 → 動能 → 內能 */
    const E = [1 - q, q * (1 - hit), q * hit], B = 275, H = 160;
    [[tr('位能', 'PE'), b], [tr('動能', 'KE'), g], [tr('內能', 'Internal'), y]].forEach(([s, col], i) => {
      bar(c, 500 + i * 92, B, 58, H, E[i], col);
      fitText(c, s, 529 + i * 92, B + 24, 24, col, 90);
    });
    therm(c, 885, 92, 125, 232, hit, [[0, '0'], [0.5, '0.25'], [1, '0.50', y]]);
    fitText(c, tr('升溫 (°C)', 'Rise (°C)'), 866, 317, 22, w, 120);
    /* 約掉 m */
    fade(c, ph(p, 0.52, 0.6), () => {
      const T = [['m', 586], ['gh', 632], ['=', 692], ['m', 742], ['c ΔT', 806]], cut = ph(p, 0.62, 0.7);
      T.forEach(([s, x], i) => fitText(c, s, x, 364, 34, i % 3 ? w : (cut > 0.5 ? d : b), 120));
      if (cut > 0) [586, 742].forEach(x => line(c, x - 18, 380, x - 18 + 36 * cut, 380 - 32 * cut, o, 4));
    });
    fade(c, ph(p, 0.7, 0.78), () => fitText(c, tr('質量消掉，水多水少都一樣', 'Mass cancels: any amount of water'), 695, 420, 24, g, 440));
    frameOf(c, tr('瀑布落下 210 m，能量全部變成熱', 'A 210 m waterfall: all the energy warms the water'),
      tr('ΔT = gh ÷ c = 10×210 ÷ 4200 = 0.50 °C（g = 10 m/s²）', 'ΔT = gh ÷ c = 10×210 ÷ 4200 = 0.50 °C (g = 10 m/s²)'), ph(p, 0.76, 0.85));
  }

  function s5(c, p, u) {
    const x0 = phase(p, 0.01, 0.08), t = phase(p, 0.08, 0.28), hit = ph(p, 0.28, 0.4);
    falls(c, p, u, t * t, x0, hit * 0.6, 0.6 + 0.4 * hit);
    /* 聲波 */
    fade(c, hit, () => {
      for (let i = 0; i < 3; i++) {
        const r = (u * 0.5 + i / 3) % 1;
        c.save(); c.strokeStyle = rgba(g, 0.9 * (1 - r)); c.lineWidth = 3;
        c.beginPath(); c.arc(272, ZB - 22, 14 + 50 * r, -0.95, 0.15); c.stroke(); c.restore();
      }
    });
    line(c, 465, 92, 465, 440, rgba(d, 0.28), 2);
    /* 能量分流：總寬 130 px ＝ 100%，熱 78 px、其他 52 px */
    const s = ph(p, 0.3, 0.62), X = 492, Z = 150;
    if (s > 0) {
      c.save(); c.beginPath(); c.rect(X, 80, 300 * s, 360); c.clip();
      c.fillStyle = rgba(b, 0.75); c.fillRect(X, Z, 92, 130);
      let gr = c.createLinearGradient(X + 80, 0, X + 150, 0);
      gr.addColorStop(0, rgba(b, 0.75)); gr.addColorStop(1, rgba(y, 0.85));
      c.fillStyle = gr; c.beginPath(); c.moveTo(X + 92, Z); c.lineTo(X + 255, Z); c.lineTo(X + 285, Z + 39); c.lineTo(X + 255, Z + 78); c.lineTo(X + 92, Z + 78); c.closePath(); c.fill();
      gr = c.createLinearGradient(X + 80, 0, X + 170, 0);
      gr.addColorStop(0, rgba(b, 0.75)); gr.addColorStop(1, rgba(g, 0.8));
      c.fillStyle = gr; c.beginPath(); c.moveTo(X + 92, Z + 78);
      c.bezierCurveTo(X + 170, Z + 78, X + 160, Z + 150, X + 255, Z + 150); c.lineTo(X + 282, Z + 176); c.lineTo(X + 255, Z + 202);
      c.bezierCurveTo(X + 130, Z + 202, X + 150, Z + 130, X + 92, Z + 130); c.closePath(); c.fill();
      c.restore();
      fitText(c, 'mgh', X + 46, Z + 65, 26, '#0d201a', 90);
      fitText(c, '100%', X + 46, Z - 24, 24, b, 90);
    }
    fade(c, ph(p, 0.5, 0.58), () => {
      fitText(c, tr('變成熱 60%', 'Heat 60%'), X + 180, Z + 39, 24, '#0d201a', 160);
      fitText(c, tr('聲音、飛濺等 40%', 'Sound, splash 40%'), X + 185, Z + 234, 24, g, 300);
    });
    /* 實際 0.30，對照全部變熱的 0.50 */
    therm(c, 885, 105, 145, 330, 0.6 * ph(p, 0.56, 0.8), [[0, '0'], [0.6, '0.30', y], [1, '0.50']]);
    line(c, 872, 145, 912, 145, w, 2, true);
    fitText(c, tr('升溫 (°C)', 'Rise (°C)'), 866, 416, 22, w, 120);
    frameOf(c, tr('只有 60% 變成熱，升溫就打六折', 'Only 60% becomes heat, so ΔT is 60% as large'),
      tr('ΔT = ηgh ÷ c = 0.60×10×210 ÷ 4200 = 0.30 °C（g = 10 m/s²）', 'ΔT = ηgh ÷ c = 0.60×10×210 ÷ 4200 = 0.30 °C (g = 10 m/s²)'), ph(p, 0.74, 0.85));
  }

  const S = [s1, s2, s3, s4, s5];
  P35.mount('joule', (c, {n, p, u}) => S[n - 1](c, p, u), [8, 9, 9, 9, 9]);
})();
