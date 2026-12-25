/* hs_phy_23：電功率與焦耳熱（五步；純函式，p 為該步進度、u 為該步已過秒）。
   黃色方塊＝能量塊。電子速度正比於電流，能量塊飛出的速率正比於功率。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, r, TAU, clamp, ph, fade, fitText, line, dot, box, chip, wire, along, electron, flow, legend, cell, bulb, sw} = P23;
  const {lerp, mix} = W5, S = 50, V0 = 30;                       /* 電子間距；1 A 的速度（像素／秒） */
  const STEPS = [8, 9, 9, 9, 9];
  const lum = P => Math.pow(P / 24, 0.6);                        /* 功率 → 畫面亮度，24 W 最亮 */
  const head = (c, s, a = 1) => fade(c, a, () => fitText(c, s, 480, 58, 28, y, 900));
  const panel = c => box(c, 632, 92, 304, 396, 'rgba(255,255,255,0.18)', 'rgba(11,26,21,0.45)', 16, 2);
  const PX = 784;

  /* ── 能量塊 ── */
  function block(c, x, z, s = 22) { box(c, x - s / 2, z - s / 2, s, s, '#fff2c4', y, 5, 1.5); }
  const slot = (c, x, z, s = 22) => box(c, x - s / 2, z - s / 2, s, s, 'rgba(255,209,102,0.35)', null, 5, 1.5);
  /* 從 from 飛到 slots[i]；第 i 塊在第 (i+1)/rate 秒抵達 */
  function deliver(c, from, slots, t, rate, lift = 0) {
    slots.forEach(q => slot(c, q[0], q[1]));
    slots.forEach((q, i) => {
      const k = clamp((t - (i + 1) / rate) / 0.6 + 1); if (k <= 0) return;
      const e = W5.ease(k);
      block(c, lerp(from[0], q[0], e), lerp(from[1], q[1], e) - lift * Math.sin(Math.PI * e), lerp(12, 22, e));
    });
  }
  const key = (c, s) => {
    c.save(); c.font = P23.font(22); const wd = c.measureText(s).width; c.restore();
    block(c, 936 - wd - 20, 516, 20); fitText(c, s, 936, 516, 22, d, 420, 'right');
  };
  const timer = (c, t) => fitText(c, tr('計時 ', 'Timer ') + clamp(t, 0, 3).toFixed(1) + tr(' 秒', ' s'), PX, 118, 24, w, 280);
  /* 燈泡外的光芒：向外移動，功率越大越長越快。只畫在避開導線的兩側；side=true 表示導線是直的 */
  function rays(c, x, z, u, P, side = false) {
    const k = lum(P);
    [-1, 0, 1, 5, 6, 7].forEach((h, i) => {
      const a = (h + (side ? 0 : 3)) / 12 * TAU, q = (u * (0.5 + k) + i * 0.37) % 1, R = 34 + q * 12 * k, X = Math.cos(a), Z = Math.sin(a);
      fade(c, (1 - q) * (0.35 + 0.65 * k), () => line(c, x + X * R, z + Z * R, x + X * (R + 10 * k), z + Z * (R + 10 * k), y, 3));
    });
  }
  /* 往上飄的熱：rate 0..1 */
  function heat(c, x, z, half, u, k, rise = 44) {
    if (k <= 0.01) return;
    const n = Math.max(2, Math.round(2 + 3 * k));
    for (let i = 0; i < n; i++) {
      const X = x + (n === 1 ? 0 : lerp(-half, half, i / (n - 1))), q = (u * (0.35 + 0.65 * k) + i * 0.41) % 1, Z = z - 18 - q * (rise - 18);
      fade(c, Math.sin(Math.PI * q) * (0.4 + 0.6 * k), () => {
        c.save(); c.strokeStyle = o; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath();
        for (let j = 0; j <= 8; j++) { const zz = Z - j * 2, xx = X + Math.sin(j / 8 * TAU) * 4; j ? c.lineTo(xx, zz) : c.moveTo(xx, zz); }
        c.stroke(); c.restore();
      });
    }
  }

  /* 發熱的電阻：外形同 P23.resistor，但不塗底色（泡在水裡或有光暈時不會露出色塊） */
  function coil(c, x, z, hot, half = 56) {
    const k = half / 4;
    if (hot > 0) W5.glow(c, x, z, half * 1.2, o, 0.6 * hot);
    wire(c, [[-4, 0], [-3, 0], [-2.5, -1], [-1.5, 1], [-0.5, -1], [0.5, 1], [1.5, -1], [2.5, 1], [3, 0], [4, 0]].map(q => [x + q[0] * k, z + q[1] * 14]), mix(w, o, hot), 4.5);
  }
  /* 畫導線與電子時，把電阻所在的位置 [x, z, half] 空出來 */
  function around(c, list, f) {
    c.save(); c.beginPath(); c.rect(0, 0, 960, 540); list.forEach(q => c.rect(q[0] - q[2], q[1] - 12, q[2] * 2, 24)); c.clip('evenodd'); f(); c.restore();
  }

  /* 1. 每秒的能量 */
  function s1(c, p, u) {
    const path = [[290, 420], [500, 420], [500, 140], [80, 140], [80, 420], [290, 420]], t = u - 2.2;
    wire(c, path); flow(c, path, u * V0 * 2, S);
    cell(c, 290, 420, true, '12 V'); rays(c, 500, 270, u, 24, true); bulb(c, 500, 270, 1);
    fitText(c, tr('甲 6 Ω', 'A  6 Ω'), 392, 270, 24, w, 100);
    fitText(c, '2 A', 290, 113, 26, r, 100);
    fade(c, ph(p, 0.06, 0.14), () => fitText(c, tr('12 V：每庫侖轉換 12 J', '12 V: 12 J per coulomb'), 100, 190, 24, y, 370, 'left'));
    fade(c, ph(p, 0.14, 0.22), () => fitText(c, tr('2 A：每秒流過 2 C', '2 A: 2 C every second'), 100, 340, 24, r, 370, 'left'));
    panel(c); timer(c, t);
    [0, 1, 2].forEach(j => {
      const x = 694 + j * 90, slots = [0, 1, 2, 3, 4, 5].map(i => [x, 320 - i * 32]);
      deliver(c, [532, 270], slots, t - j, 6);
      fitText(c, tr('第 ' + (j + 1) + ' 秒', 'Sec ' + (j + 1)), x, 390, 22, d, 86);
      fade(c, clamp((t - j - 1) / 0.25), () => fitText(c, '24 J', x, 358, 25, y, 86));
    });
    fade(c, ph(p, 0.68, 0.76), () => chip(c, 'P ＝ V I ＝ 12 × 2 ＝ 24 W', PX, 442, g, 24, 256));
    head(c, tr('電功率：每秒轉換多少能量', 'Power: energy converted each second'), ph(p, 0.7, 0.78));
    legend(c); key(c, '＝ 4 J');
  }

  /* 並聯支路電子：每 I 個電子中，slots 的那幾個走這條路；流入＝流出（同「等效電阻」那一頁的走法） */
  function armFlow(c, pts, t, I, slots) {
    const T0 = S / (I * V0), v = V0 * slots.length, T = 600 / v;
    slots.forEach((sl, j) => {
      const shift = slots.length === 2 ? (j ? 0.25 : -0.25) * T0 : 0;
      for (let m = Math.ceil(((t - T) / T0 - sl) / I - 1e-6); ; m++) {
        const a = t - (sl + m * I) * T0; if (a < -1e-6) break; if (a >= T) continue;
        const k = W5.ease(clamp(Math.min(a, T - a) / (T * 0.14))), P = along(pts, clamp(v * (a - shift * k) / 600));
        electron(c, P[0], P[1]);
      }
    });
  }
  const grid = (z, rows, cols) => { const a = []; for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) a.push([672 + j * 28, z + i * 28]); return a; };

  /* 2. 並聯比亮度 */
  function s2(c, p, u) {
    const CX = 330, ZB = 420, ZM = 220, ZT = 132, ZD = 308, t = u - 2.8;
    const PRE = [[CX, ZB], [580, ZB], [580, ZM], [530, ZM]], POST = [[130, ZM], [80, ZM], [80, ZB], [CX, ZB]];
    const arm = z => [[530, ZM], [530, z], [130, z], [130, ZM]];
    [PRE, POST, arm(ZT), arm(ZD)].forEach(q => wire(c, q));
    flow(c, PRE, u * V0 * 3, S); flow(c, POST, u * V0 * 3, S);
    armFlow(c, arm(ZT), u + 40, 3, [1, 2]); armFlow(c, arm(ZD), u + 40, 3, [0]);
    dot(c, 130, ZM, w, 7); dot(c, 530, ZM, w, 7); cell(c, CX, ZB, true, '12 V');
    rays(c, CX, ZT, u, 24); bulb(c, CX, ZT, lum(24)); rays(c, CX, ZD, u, 12); bulb(c, CX, ZD, lum(12));
    fitText(c, tr('甲 6 Ω', 'A  6 Ω'), 205, ZT - 26, 24, w, 130); fitText(c, tr('乙 12 Ω', 'B  12 Ω'), 205, ZD - 26, 24, w, 130);
    fade(c, ph(p, 0.05, 0.12), () => chip(c, tr('兩端都是 12 V', 'Both get 12 V'), CX, ZM, y, 24));
    fade(c, ph(p, 0.13, 0.21), () => { fitText(c, '12 ÷ 6 ＝ 2 A', 215, ZT + 30, 24, r, 160); fitText(c, '12 ÷ 12 ＝ 1 A', 215, ZD + 30, 24, r, 170); });
    panel(c); timer(c, t);
    deliver(c, [CX + 30, ZT], grid(196, 3, 6), t, 6); deliver(c, [CX + 30, ZD], grid(344, 3, 3), t, 3);
    fitText(c, tr('甲', 'A'), 660, 160, 25, w, 90, 'left'); fitText(c, tr('乙', 'B'), 660, 308, 25, w, 90, 'left');
    fade(c, clamp((t - 3) / 0.3), () => { fitText(c, '72 J', 874, 224, 25, y, 90); fitText(c, '36 J', 874, 372, 25, y, 90); });
    fade(c, ph(p, 0.66, 0.74), () => { fitText(c, '12² ÷ 6 ＝ 24 W', 914, 160, 24, g, 190, 'right'); fitText(c, '12² ÷ 12 ＝ 12 W', 914, 308, 24, g, 190, 'right'); });
    fade(c, ph(p, 0.72, 0.8), () => chip(c, tr('電壓相同：P ＝ V² ÷ R', 'Same V: P = V² ÷ R'), PX, 450, g, 24, 262));
    head(c, tr('並聯：電阻小的甲比較亮', 'Parallel: bulb A, the smaller R, is brighter'), ph(p, 0.74, 0.82));
    legend(c); key(c, tr('＝ 4 J，電阻視為固定', '= 4 J; fixed resistances'));
  }

  /* 3. 串聯反過來 */
  function s3(c, p, u) {
    const Z = 210, A = 200, B = 460, path = [[330, 420], [580, 420], [580, Z], [80, Z], [80, 420], [330, 420]], t = u - 2.8;
    wire(c, path); flow(c, path, u * V0 * 2 / 3, S); cell(c, 330, 420, true, '12 V');
    rays(c, A, Z, u, 8 / 3); bulb(c, A, Z, lum(8 / 3), tr('甲 6 Ω', 'A  6 Ω')); rays(c, B, Z, u, 16 / 3); bulb(c, B, Z, lum(16 / 3), tr('乙 12 Ω', 'B  12 Ω'));
    fade(c, ph(p, 0.05, 0.12), () => {
      fitText(c, '2/3 A', 330, Z - 28, 26, r, 110);
      fitText(c, tr('電流相同：12 ÷ 18 ＝ 2/3 A', 'Same current: 12 ÷ 18 = 2/3 A'), 330, 350, 24, r, 430);
    });
    fade(c, ph(p, 0.14, 0.22), () => { fitText(c, tr('分到 4 V', 'gets 4 V'), A, 296, 24, y, 160); fitText(c, tr('分到 8 V', 'gets 8 V'), B, 296, 24, y, 160); });
    panel(c); timer(c, t);
    deliver(c, [A, Z - 32], grid(236, 1, 2), t, 2 / 3, 90); deliver(c, [B, Z - 32], grid(374, 1, 4), t, 4 / 3, 60);
    fitText(c, tr('甲', 'A'), 660, 160, 25, w, 90, 'left'); fitText(c, tr('乙', 'B'), 660, 298, 25, w, 90, 'left');
    fade(c, clamp((t - 3) / 0.3), () => { fitText(c, '8 J', 874, 236, 25, y, 90); fitText(c, '16 J', 874, 374, 25, y, 90); });
    fade(c, ph(p, 0.66, 0.74), () => {
      fitText(c, '≈ 2.67 W', 914, 160, 25, g, 150, 'right'); fitText(c, '≈ 5.33 W', 914, 298, 25, g, 150, 'right');
      fitText(c, '(2/3)² × 6', 660, 196, 23, d, 250, 'left'); fitText(c, '(2/3)² × 12', 660, 334, 23, d, 250, 'left');
    });
    fade(c, ph(p, 0.72, 0.8), () => chip(c, tr('電流相同：P ＝ I² R', 'Same I: P = I² R'), PX, 450, g, 24, 262));
    head(c, tr('串聯：換成電阻大的乙比較亮', 'Series: now bulb B, the larger R, is brighter'), ph(p, 0.74, 0.82));
    legend(c); key(c, tr('＝ 4 J，電阻視為固定', '= 4 J; fixed resistances'));
  }

  /* 4. 焦耳熱：三杯 100 g 的水，7 Ω 電阻。7 Ω × (1 A)² × 300 s ＝ 2100 J → 上升 5 °C */
  function s4(c, p, u) {
    const min = clamp((u - 1.2) / 4.8) * 10;                       /* 模擬時鐘 0→10 分 */
    [[170, 1, 5], [480, 1, 10], [790, 2, 5]].forEach(([cx, I, end], i) => {
      const m = Math.min(min, end), on = u > 1.2 && min < end, n = I * I * m / 5, T = 5 * n, ZT = 158, ZR = 368, x0 = cx - 40;
      const run = m / 10 * 4.8, path = [[x0 + 36, ZT], [x0 + 80, ZT], [x0 + 80, ZR], [x0 - 80, ZR], [x0 - 80, ZT], [x0 + 36, ZT]];
      fitText(c, I + tr(' A，', ' A, ') + end + tr(' 分鐘', ' min'), cx, 104, 26, i === 0 ? w : y, 280);
      /* 水與燒杯 */
      c.fillStyle = 'rgba(42,111,134,0.55)'; c.fillRect(x0 - 100, 282, 268, 122);
      wire(c, [[x0 - 108, 250], [x0 - 100, 258], [x0 - 100, 404], [x0 + 168, 404], [x0 + 168, 258], [x0 + 176, 250]], '#cfe8ef', 4);
      line(c, x0 - 98, 282, x0 + 166, 282, '#cfe8ef', 2);
      around(c, [[x0, ZR, 56]], () => { wire(c, path); flow(c, path, run * V0 * I * 1.4, S, 7); });
      if (on) heat(c, x0, ZR, 44, u, I === 2 ? 1 : 0.25, 74);
      coil(c, x0, ZR, on ? (I === 2 ? 1 : 0.4) : 0);
      cell(c, x0 + 36, ZT, true, I * 7 + ' V'); sw(c, x0 - 42, ZT, on ? 1 : 0, null, 26);
      fitText(c, m.toFixed(1) + tr(' 分', ' min'), x0, 244, 24, w, 140);
      /* 溫度計：20 °C 起 */
      const tx = cx + 94, top = 206, bot = 364, h = T / 25 * 120;
      box(c, tx - 9, top, 18, bot - top + 8, w, '#13352e', 9, 2.5); dot(c, tx, 380, r, 15);
      c.fillStyle = r; c.fillRect(tx - 5, bot - 12 - h, 10, h + 22);
      fitText(c, (20 + T).toFixed(0) + '°C', tx, 184, 24, r, 80);
      /* 熱量方塊 */
      for (let k = 0; k < 4; k++) { const x = x0 - 78 + k * 30; if (n > k + 0.001) fade(c, clamp((n - k) * 1.5), () => block(c, x, 434, 24 * Math.max(0.3, clamp(n - k)))); }
      fade(c, clamp((m - end) / 0.01 + 1), () => fitText(c, 2100 * I * I * end / 5 + ' J', cx + 86, 434, 25, y, 110));
    });
    fade(c, ph(p, 0.7, 0.78), () => {
      fitText(c, tr('基準', 'Baseline'), 170, 474, 24, d, 280);
      fitText(c, tr('時間 2 倍，熱 2 倍', 'Time ×2, heat ×2'), 480, 474, 25, g, 290);
      fitText(c, tr('電流 2 倍，熱 4 倍', 'Current ×2, heat ×4'), 790, 474, 25, g, 290);
    });
    head(c, tr('焦耳熱 H ＝ I² R t ＝ P t', 'Joule heat: H = I² R t = P t'), ph(p, 0.7, 0.78));
    legend(c); key(c, tr('＝ 2100 J　每杯：水 100 g、7 Ω，不計散熱', '= 2100 J; 100 g water, 7 Ω, no heat loss'));
  }
  /* 5. 電熱器三段。市電是交流，不畫電子流 */
  function mains(c, x, z) {
    dot(c, x, z, '#13352e', 26);
    c.save(); c.strokeStyle = w; c.lineWidth = 3.5; c.beginPath(); c.arc(x, z, 26, 0, TAU); c.stroke();
    c.strokeStyle = y; c.beginPath(); for (let i = 0; i <= 20; i++) { const X = x - 15 + i * 1.5, Z = z - Math.sin(i / 20 * TAU) * 9; i ? c.lineTo(X, Z) : c.moveTo(X, Z); } c.stroke(); c.restore();
    fitText(c, '110 V', x, z + 46, 24, w, 120);
  }
  function s5(c, p, u) {
    const cols = [
      [170, tr('串聯，共 44 Ω', 'Series: 44 Ω'), '110² ÷ 44', 275, 0.08],
      [480, tr('只接一條，22 Ω', 'One wire: 22 Ω'), '110² ÷ 22', 550, 0.28],
      [790, tr('並聯，共 11 Ω', 'Parallel: 11 Ω'), '110² ÷ 11', 1100, 0.48]];
    cols.forEach(([cx, name, eq, P, at], i) => {
      const k = ph(p, at, at + 0.1), n = P / 275 * ph(p, at + 0.06, at + 0.2), L = cx - 112, R = cx + 112, ZS = 336;
      const hot = [0.3, 1, 1][i] * k, top = i === 2 ? 174 : 200;
      const coils = [[[cx - 52, 200, 42], [cx + 52, 200, 42]], [[cx, 200, 56]], [[cx - 20, 174, 50], [cx - 20, 256, 50]]][i];
      fitText(c, name, cx, 104, 26, w, 290);
      around(c, coils, () => { wire(c, [[cx, ZS], [L, ZS], [L, top], [R, top], [R, ZS], [cx, ZS]]); if (i === 2) wire(c, [[L, 256], [R, 256]]); });
      if (i === 2) { dot(c, L, 256, w, 7); dot(c, R, 256, w, 7); }
      coils.forEach(([x, z, half]) => {
        heat(c, x, z, half - 14, u, hot, i === 2 ? 40 : 66); coil(c, x, z, hot, half);
        fitText(c, '22 Ω', i === 2 ? cx + 70 : x, i === 2 ? z - 22 : z + 36, 24, w, 90);
      });
      mains(c, cx, ZS);
      for (let j = 0; j < 4; j++) if (n > j + 0.02) block(c, cx + (j - (P / 275 - 1) / 2) * 34, 418, 28 * clamp(n - j));
      fade(c, ph(p, at + 0.12, at + 0.2), () => fitText(c, eq + ' ＝ ' + P + ' W', cx, 462, 26, g, 290));
    });
    [325, 635].forEach(x => line(c, x, 96, x, 476, 'rgba(255,255,255,0.18)', 2));
    head(c, tr('電壓固定：總電阻越小，發熱越快', 'Fixed voltage: less total resistance, faster heating'), ph(p, 0.74, 0.82));
    fitText(c, tr('市電是交流電，不畫單向電子流', 'Mains is AC: no one-way electron flow'), 24, 516, 22, d, 480, 'left');
    key(c, tr('＝ 每秒 275 J', '= 275 J per second'));
  }

  W5.register('power', {canvas: 'cvs-power', steps: STEPS, draw(c, s) { [s1, s2, s3, s4, s5][s.n - 1](c, s.p, s.u); }});
})();
