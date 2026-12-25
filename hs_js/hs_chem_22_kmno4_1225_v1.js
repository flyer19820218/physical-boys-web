/* hs_chem_22：過錳酸鉀滴定草酸鈉（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, TAU, ph, clamp, lerp, rgba, fade, fitText, line, vec, dot, ball, electron, box, chip, frame, mount} = C22;
  const PUR = [142, 32, 164], CLEAR = [196, 220, 228], VIO = [176, 72, 196], PINK = [244, 142, 206];
  const MN = '#cc7ce0', MN2 = '#ecd3dc', OX = '#ee9a6c', CO = '#cfe3ea';
  const DESK = 440, BX = 215, TIP = 276, BT = 78, Y0 = 94, ML = 5.2, BR = 14;
  const VEND = 11.2, DROP = 0.05;
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const lin = (p, a, z) => clamp((p - a) / (z - a));
  const mix = (A, B, t) => A.map((v, i) => Math.round(lerp(v, B[i], t))).join(',');
  /* 無色 → 指定顏色，t 為上色程度 */
  const tint = (C, t, al) => [mix(CLEAR, C, Math.min(1, t * 1.6)), lerp(0.2, al, t)];

  /* ── 滴定管：細長玻璃管＋刻度＋活栓＋尖嘴。V＝已放出的毫升數，open＝活栓開度 ── */
  function burette(c, V, open) {
    const x = BX, end = 230, ck = 246, lv = Y0 + V * ML;
    const body = () => {
      c.beginPath(); c.moveTo(x - BR, BT); c.lineTo(x - BR, end - 6); c.quadraticCurveTo(x - BR, end + 4, x - 5, end + 7);
      c.lineTo(x - 5, ck + 10); c.lineTo(x - 2.5, TIP); c.lineTo(x + 2.5, TIP); c.lineTo(x + 5, ck + 10);
      c.lineTo(x + 5, end + 7); c.quadraticCurveTo(x + BR, end + 4, x + BR, end - 6); c.lineTo(x + BR, BT);
    };
    c.save(); c.lineJoin = 'round';
    c.fillStyle = 'rgba(200,232,244,0.10)'; body(); c.fill();
    c.save(); body(); c.clip();
    const gr = c.createLinearGradient(x - BR, 0, x + BR, 0);
    gr.addColorStop(0, 'rgb(112,22,136)'); gr.addColorStop(0.32, 'rgb(186,84,206)'); gr.addColorStop(0.55, 'rgb(142,32,164)'); gr.addColorStop(1, 'rgb(98,16,122)');
    c.fillStyle = gr; c.fillRect(x - BR, lv, BR * 2, TIP - lv); c.restore();
    c.beginPath(); c.ellipse(x, lv, BR - 1.5, 3.4, 0, 0, TAU); c.fillStyle = 'rgb(206,120,222)'; c.fill();
    c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 2; body(); c.stroke();
    c.beginPath(); c.ellipse(x, BT, BR, 4, 0, 0, TAU); c.stroke();
    /* 刻度 0～25 mL，每 1 mL 一格 */
    c.strokeStyle = 'rgba(240,250,255,0.9)';
    for (let i = 0; i <= 25; i++) {
      c.lineWidth = i % 5 ? 1 : 2; const L = i % 5 ? 7 : 15, z = Y0 + i * ML;
      c.beginPath(); c.moveTo(x - BR, z); c.lineTo(x - BR + L, z); c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,0.32)'; c.fillRect(x + 6, BT + 8, 3, end - BT - 22);
    /* 活栓：把手橫的＝關、直的＝開 */
    box(c, x - 9, ck - 7, 18, 14, '#dfe7ea', '#7c8a92', 4, 1.5);
    c.translate(x, ck); c.rotate(open * Math.PI / 2);
    box(c, -16, -3.5, 32, 7, '#ffe0a8', '#d9963c', 4, 1.5);
    c.restore();
    [0, 10, 20].forEach(n => fitText(c, '' + n, x - BR - 6, Y0 + n * ML, 22, w, 40, 'right'));
  }

  /* 一滴：q 0～0.45 在尖嘴長大，之後加速落下，q=1 碰到液面 */
  function drip(c, q, surf) {
    if (q <= 0 || q >= 1) return;
    const s = clamp(q / 0.45), f = clamp((q - 0.45) / 0.55), r = 5.5 * Math.sqrt(s), z = lerp(TIP + r, surf, f * f);
    c.save(); c.fillStyle = 'rgb(150,40,172)'; c.strokeStyle = 'rgba(236,190,244,0.9)'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(BX, z - r * 1.9); c.quadraticCurveTo(BX + r, z - r * 0.7, BX + r, z); c.arc(BX, z, r, 0, Math.PI); c.quadraticCurveTo(BX - r, z - r * 0.7, BX, z - r * 1.9); c.fill(); c.stroke();
    dot(c, BX - r * 0.3, z - r * 0.1, 'rgba(255,255,255,0.75)', r * 0.24); c.restore();
  }
  /* 滴入處的紫色雲：s 0→1 散開 */
  function plume(c, G, s, a) {
    if (s <= 0 || a <= 0.01) return;
    const R = 10 + 62 * s;
    c.save(); c.beginPath(); c.rect(BX - 72, G.surfY, 144, 80); c.clip();
    c.translate(BX, G.surfY + 8 + 14 * s); c.scale(1, 0.55);
    const gr = c.createRadialGradient(0, 0, 1, 0, 0, R);
    gr.addColorStop(0, 'rgba(' + PUR + ',' + 0.9 * a + ')'); gr.addColorStop(1, 'rgba(' + PUR + ',0)');
    c.fillStyle = gr; dot(c, 0, 0, gr, R); c.restore();
  }
  function bubbles(c, G, x, u, act) {
    for (let i = 0; i < Math.round(16 * act); i++) {
      const f = (u * (0.35 + 0.25 * rnd(i)) + rnd(i + 60)) % 1, z = lerp(DESK - 16, G.surfY + 2, f);
      c.beginPath(); c.arc(x + (rnd(i + 200) - 0.5) * 112 + 2 * Math.sin(u * 3 + i), z, 1.8 + 2.2 * rnd(i + 300), 0, TAU);
      c.fillStyle = 'rgba(240,250,255,0.3)'; c.fill();
      c.strokeStyle = rgba('#f2fbff', f > 0.9 ? (1 - f) / 0.1 : 0.9); c.lineWidth = 1.4; c.stroke();
    }
  }
  const level = V => 0.4 + 0.017 * V;
  const beaker = (c, x, z, V, liq, inner) => ChemGlass.beaker(c, {x, y: z, w: 150, h: 116, level: level(V), col: liq[0], colA: liq[1], ticks: false, inner: (cc, G) => inner && inner(G)});

  /* 左半邊整套裝置。O：V、liq、q(落下中的那滴)、open、inner、cup(燒杯淡入量) */
  function rig(c, O) {
    c.fillStyle = '#5a3d25'; c.fillRect(35, DESK, O.desk || 410, 10); c.fillStyle = 'rgba(255,226,180,0.4)'; c.fillRect(35, DESK, O.desk || 410, 2);
    ChemGlass.stand(c, {x: 96, y: DESK, h: 366, clampY: 171, clampX: BX - BR});
    burette(c, O.V, O.open || 0);
    /* 夾口：前後兩片抱住管子 */
    box(c, BX - BR - 5, 165, BR * 2 + 10, 12, '#dfe7ea', '#6d5138', 4, 1.5);
    let G = null;
    fade(c, O.cup == null ? 1 : O.cup, () => { G = beaker(c, BX, DESK, O.V, O.liq, O.inner); });
    if (O.q) drip(c, O.q, G ? G.surfY : 390);
    fitText(c, '0.0200 M', 250, 92, 24, w, 190, 'left');
    fitText(c, 'KMnO₄', 250, 122, 24, MN, 190, 'left');
  }
  function cupLabel(c, end) {
    if (end) {
      fitText(c, tr('到達終點', 'End point'), 304, 360, 22, y, 146, 'left');
      fitText(c, tr('淡粉紅色', 'pale pink'), 304, 390, 22, 'rgb(' + PINK + ')', 146, 'left');
      return;
    }
    fitText(c, tr('草酸鈉溶液', 'Na₂C₂O₄(aq)'), 304, 360, 22, w, 146, 'left');
    fitText(c, tr('＋硫酸', '+ H₂SO₄'), 304, 390, 22, w, 146, 'left');
    fitText(c, tr('約 70 °C', 'about 70 °C'), 304, 420, 22, o, 146, 'left');
  }
  function reading(c, V, hot) {
    const col = hot ? y : rgba(w, 0.6), z = Y0 + V * ML;
    line(c, BX + BR + 2, z, 242, z, col, 2); line(c, 242, z, 242, 194, col, 2); line(c, 242, 194, 260, 194, col, 2);
    fitText(c, tr('已放出', 'Delivered'), 266, 194, 22, w, 170, 'left');
    fitText(c, V.toFixed(2) + ' mL', 266, 224, 26, y, 170, 'left');
  }
  const X = 705;

  /* 1. 裝置 */
  function s1(c, p, u) {
    const hot = lin(p, 0.12, 0.5), away = ph(p, 0.56, 0.62), mv = ph(p, 0.62, 0.7), lit = ph(p, 0.06, 0.12) * (1 - ph(p, 0.52, 0.56)), HX = 700, TOP = 328;
    rig(c, {V: 0, liq: tint(VIO, 0, 0), cup: mv, desk: 890});
    fade(c, mv, () => cupLabel(c));
    /* 三腳架＋陶瓷纖維網＋酒精燈 */
    line(c, HX - 66, TOP + 5, HX - 82, DESK, '#8c989f', 5); line(c, HX + 66, TOP + 5, HX + 82, DESK, '#8c989f', 5);
    ChemGlass.lamp(c, {x: HX, y: DESK, s: 0.72, lit, burnt: true, t: u});
    box(c, HX - 86, TOP, 172, 6, '#dfe7ea', '#8c989f', 3, 1.2);
    const T = Math.round(lerp(25, 70, hot));
    fade(c, 1 - away, () => {
      beaker(c, HX, TOP + 1, 0, tint(VIO, 0, 0), G => {
        /* 溫度計斜靠在杯口 */
        const A = [HX - 30, TOP - 18], B = [HX + 76, TOP - 156], q = lerp(0.2, 0.62, hot);
        c.save(); c.lineCap = 'round';
        line(c, A[0], A[1], B[0], B[1], 'rgba(226,244,250,0.95)', 10); line(c, A[0], A[1], B[0], B[1], '#2b5750', 6);
        line(c, A[0], A[1], lerp(A[0], B[0], q), lerp(A[1], B[1], q), '#e8574a', 4); dot(c, A[0], A[1], '#e8574a', 7); c.restore();
      });
      chip(c, T + ' °C', HX + 150, 190, o, 26);
      fitText(c, tr('① 先加熱到約 70 °C', '① Heat to about 70 °C first'), X, 92, 26, y, 440);
      fitText(c, tr('10.0 mL 草酸鈉溶液＋硫酸（無色）', '10.0 mL Na₂C₂O₄ + H₂SO₄ (colorless)'), X, 128, 24, w, 440);
    });
    fade(c, 1 - ph(p, 0.52, 0.58), () => fitText(c, tr('酒精燈', 'Alcohol'), 800, 390, 24, w, 120, 'left'));
    if (tr(0, 1)) fade(c, 1 - ph(p, 0.52, 0.58), () => fitText(c, 'lamp', 800, 418, 24, w, 120, 'left'));
    fade(c, mv, () => {
      fitText(c, tr('② 趁熱放到滴定管下方', '② Put it under the burette while hot'), X, 92, 26, y, 440);
      fitText(c, tr('滴定管：紫色 KMnO₄，濃度已知', 'Burette: purple KMnO₄, known M'), X, 160, 24, MN, 440);
      fitText(c, tr('燒杯：10.0 mL 草酸鈉，濃度未知', 'Beaker: 10.0 mL Na₂C₂O₄, unknown M'), X, 200, 24, w, 440);
      fitText(c, tr('硫酸提供反應需要的 H⁺', 'H₂SO₄ supplies the H⁺ needed'), X, 240, 24, w, 440);
    });
    frame(c, tr('裝置：用紫色的 KMnO₄ 滴定草酸鈉', 'Set-up: titrate oxalate with purple KMnO₄'),
      tr('室溫下反應太慢，所以先加熱再滴定', 'The reaction is slow when cold, so heat before titrating'), ph(p, 0.74, 0.84));
  }

  const PX = 485;
  function fly(c, A, K, B, q) {
    const P = t => [0, 1].map(i => (1 - t) * (1 - t) * A[i] + 2 * t * (1 - t) * K[i] + t * t * B[i]);
    if (q > 0 && q < 1) for (let i = 1; i <= 6; i++) { const Q = P(Math.max(0, q - i * 0.025)); dot(c, Q[0], Q[1], rgba(b, 0.32 - i * 0.045), 6.5 - i * 0.7); }
    const Q = P(q); electron(c, Q[0], Q[1], 8);
  }
  const oxal = (c, x, z) => { box(c, x - 40, z - 23, 80, 46, OX, W5.mix(OX, '#ffffff', 0.12), 23, 2.5); fitText(c, 'C₂O₄²⁻', x, z + 1, 22, '#0d201a', 78); };

  /* 2. 第一滴：紫色停很久才退 */
  function s2(c, p, u) {
    const hit = 0.15, sp = ph(p, hit, 0.3), out = ph(p, 0.42, 0.76), t = sp * (1 - out);
    rig(c, {V: DROP * lin(p, 0.03, 0.1), liq: tint(VIO, 0.85 * t, 0.62), q: lin(p, 0.03, hit), open: ph(p, 0.01, 0.03) * (1 - ph(p, 0.1, 0.13)), inner: G => {
      plume(c, G, sp, 1 - sp); bubbles(c, G, BX, u, 0.7 * ph(p, 0.36, 0.46) * (1 - 0.8 * ph(p, 0.76, 0.86)));
    }});
    cupLabel(c);
    fitText(c, tr('第 1 滴', 'Drop 1'), 266, 194, 24, w, 170, 'left');
    fade(c, ph(p, hit, hit + 0.03), () => fitText(c, tr('過了 ', '') + Math.round(20 * lin(p, hit, 0.76)) + tr(' 秒', ' s elapsed'), 266, 226, 24, y, 170, 'left'));
    fitText(c, '2MnO₄⁻ + 5C₂O₄²⁻ + 16H⁺', X, 92, 27, w, 440);
    fitText(c, '→ 2Mn²⁺ + 10CO₂ + 8H₂O', X, 128, 27, w, 440);
    box(c, PX, 152, 440, 220, rgba(d, 0.5), '#16403d', 14, 2);
    /* 5 個 C₂O₄²⁻ 各給 2 個電子，2 個 MnO₄⁻ 各得 5 個電子 */
    const MX = [630, 780], MZ = 322, cnt = [0, 0], el = [];
    for (let j = 0; j < 10; j++) {
      const i = j >> 1, m = j < 5 ? 0 : 1, s = 0.3 + i * 0.075 + (j % 2) * 0.02, e = ph(p, s, s + 0.13), x = 537 + i * 84, sd = j % 2 ? 1 : -1;
      if (e >= 0.97) cnt[m]++; else if (e > 0) el.push([[x + sd * 12, 238], [(x + MX[m]) / 2, 268], [MX[m] + ((j % 5) - 2) * 14, MZ - 42], e]);
    }
    for (let i = 0; i < 5; i++) {
      const x = 537 + i * 84, s = ph(p, 0.3 + i * 0.075 + 0.08, 0.3 + i * 0.075 + 0.15), bob = 2 * Math.sin(u * 2 + i);
      fade(c, 1 - s, () => oxal(c, x, 208));
      fade(c, s, () => [-1, 1].forEach(v => ball(c, x, 208 + v * lerp(8, 25, s) + bob, 23, CO, 'CO₂', 22)));
    }
    el.forEach(E => fly(c, ...E));
    MX.forEach((x, m) => {
      const s = cnt[m] === 5;
      ball(c, x, MZ, 40, s ? MN2 : MN, s ? 'Mn²⁺' : 'MnO₄⁻', 22);
      fitText(c, tr('得 ', '+') + cnt[m] + ' e⁻', m ? x + 50 : x - 50, MZ + 26, 22, g, 90, m ? 'left' : 'right');
    });
    fade(c, ph(p, 0.32, 0.4), () => fitText(c, tr('每個 C₂O₄²⁻ 給 2 e⁻，變成 2 個 CO₂', 'Each C₂O₄²⁻ gives 2 e⁻ → 2 CO₂'), X, 398, 24, o, 440));
    fade(c, ph(p, 0.68, 0.74), () => fitText(c, tr('每個 MnO₄⁻ 得 5 e⁻，變成 Mn²⁺', 'Each MnO₄⁻ gains 5 e⁻ → Mn²⁺'), X, 434, 24, g, 440));
    frame(c, tr('第一滴：紫色停了很久才退', 'First drop: the purple takes a while to fade'),
      tr('紫色的 MnO₄⁻ 變成幾乎無色的 Mn²⁺，紫色就退了', 'Purple MnO₄⁻ becomes nearly colorless Mn²⁺, so it fades'), ph(p, 0.78, 0.86));
  }

  /* 3. 越退越快：褪色秒數為示意 */
  const SEC = [20, 12, 7, 4, 2, 1], FALL = 0.05, K = 0.46 / 26;
  const HIT = [-1]; { let t = 0.05; for (let i = 1; i < 6; i++) { HIT.push(t + FALL); t += FALL + SEC[i] * K; } }
  function s3(c, p, u) {
    let i = 0; for (let j = 1; j < 6; j++) if (p >= HIT[j] - FALL) i = j;
    const f = i ? lin(p, HIT[i], HIT[i] + SEC[i] * K) : 1, sp = clamp(f / 0.35), t = i ? sp * (1 - ph(f, 0.35, 1)) : 0;
    const q = i ? lin(p, HIT[i] - FALL, HIT[i]) : 0, on = f <= 0 && q > 0;
    rig(c, {V: DROP * (i ? i + lin(q, 0, 0.45) : 1), liq: tint(VIO, 0.85 * t, 0.62), q, open: on ? clamp(Math.min(q, 0.6 - q) * 8) : 0, inner: G => {
      plume(c, G, f > 0 && f < 1 ? sp : 0, 1 - sp); bubbles(c, G, BX, u, i ? 0.75 : 0.15);
    }});
    cupLabel(c);
    fitText(c, tr('第 ' + (i + 1) + ' 滴', 'Drop ' + (i + 1)), 266, 194, 24, w, 170, 'left');
    fitText(c, tr('過了 ', '') + Math.round(SEC[i] * f) + tr(' 秒', ' s elapsed'), 266, 226, 24, y, 170, 'left');
    box(c, PX, 76, 440, 376, rgba(d, 0.5), '#16403d', 14, 2);
    fitText(c, tr('每滴褪色秒數（示意）', 'Seconds to fade, per drop (illustrative)'), X, 102, 24, w, 420);
    const Z = 318, bx = j => 572 + j * 62;
    line(c, 540, Z, 912, Z, rgba(w, 0.7), 2);
    for (let j = 0; j < 6; j++) {
      const v = j < i ? 1 : j === i ? f : 0, h = SEC[j] * v * 7.6;
      if (v > 0) {
        box(c, bx(j) - 20, Z - h, 40, h, null, MN, Math.min(5, h / 2));
        fitText(c, '' + Math.round(SEC[j] * v), bx(j), Z - h - 16, 24, y, 50);
      }
      fitText(c, '' + (j + 1), bx(j), Z + 20, 22, w, 40);
      /* 滴下第 j+1 滴之前，已生成的 Mn²⁺（示意：每滴一顆） */
      fade(c, j <= i ? 1 : 0.15, () => { for (let m = 0; m < j; m++) dot(c, bx(j) - 14 + (m % 3) * 14, 364 + (m > 2 ? 16 : 0), MN2, 6); });
    }
    fitText(c, tr('滴', 'Drop'), 494, Z + 20, 22, w, 50, 'left');
    fitText(c, 'Mn²⁺', 494, 370, 22, MN2, 60, 'left');
    fade(c, ph(p, 0.2, 0.28), () => fitText(c, tr('生成的 Mn²⁺ 越多，下一滴反應越快', 'More Mn²⁺ → next drop fades faster'), X, 422, 24, y, 424));
    frame(c, tr('後面的滴，紫色越退越快', 'Later drops: the purple fades faster and faster'),
      tr('產物 Mn²⁺ 自己當催化劑，讓反應加速', 'The product Mn²⁺ is itself the catalyst that speeds it up'), ph(p, 0.78, 0.86));
  }

  /* 4. 終點 */
  function s4(c, p, u) {
    const A = 0.04, Z = 0.42, hit = 0.56, run = lin(p, A, Z), fast = run > 0 && run < 1;
    const V = lerp(0.3, VEND - DROP, run) + DROP * lin(p, 0.47, 0.51), N = 16, cyc = run * N % 1;
    const sp = ph(p, hit, 0.68), left = 1 - run, stay = lin(p, 0.62, 0.8);
    rig(c, {V, liq: tint(PINK, sp, 0.42), q: fast ? cyc : lin(p, 0.47, hit), open: fast ? 1 : ph(p, 0.45, 0.47) * (1 - ph(p, 0.51, 0.54)), inner: G => {
      if (fast && run > 1 / N) plume(c, G, cyc * 0.7, 1 - cyc);
      plume(c, G, sp, 1 - sp); bubbles(c, G, BX, u, 0.9 * ph(p, 0.05, 0.1) * (1 - ph(p, 0.42, 0.5)));
    }});
    cupLabel(c, p > 0.66); reading(c, V, p > hit);
    fitText(c, tr('燒杯裡剩下的 C₂O₄²⁻', 'C₂O₄²⁻ left in the beaker'), PX, 92, 24, w, 340, 'left');
    fitText(c, Math.round(left * 100) + '%', 925, 92, 26, OX, 90, 'right');
    box(c, PX, 112, 440, 26, rgba(d, 0.7), '#13352e', 8, 2);
    if (left > 0.01) box(c, PX + 2, 114, 436 * left, 22, null, OX, Math.min(7, 218 * left));
    const row = (z, col, head, bodyF) => { box(c, PX, z, 440, 122, col, '#16403d', 14, 2); fitText(c, head, X, z + 24, 24, col, 420); bodyF(z + 80); };
    /* 還有草酸根：碰到就變 Mn²⁺ */
    fade(c, p < 0.47 ? 1 : lerp(1, 0.65, ph(p, 0.47, 0.52)), () => row(156, OX, tr('還有 C₂O₄²⁻：紫色立刻退（示意）', 'With C₂O₄²⁻: fades at once (sketch)'), z => {
      const h = run >= 1 ? 1 : (run * 4) % 1, m = ph(h, 0.05, 0.42), s = h > 0.42;
      ball(c, lerp(535, 625, m), z, 37, s ? MN2 : MN, s ? 'Mn²⁺' : 'MnO₄⁻', 22);
      if (s) [0, 1].forEach(i => ball(c, 712 + i * 50, z + 2 * Math.sin(u * 3 + i), 23, CO, 'CO₂', 22)); else oxal(c, 736, z);
      fitText(c, s ? tr('無色', 'colorless') : tr('紫色', 'purple'), 856, z, 24, s ? w : MN, 126);
    }));
    fade(c, ph(p, 0.45, 0.52), () => row(292, y, tr('C₂O₄²⁻ 用完：再一滴，顏色留下', 'C₂O₄²⁻ used up: one more drop stays'), z => {
      ball(c, lerp(535, 625, ph(p, 0.5, 0.64)), z + 2 * Math.sin(u * 1.6), 37, MN, 'MnO₄⁻', 22);
      fade(c, sp, () => fitText(c, tr('淡粉紅色', 'pale pink'), 790, z, 26, 'rgb(' + PINK + ')', 240));
    }));
    fade(c, ph(p, 0.6, 0.65), () => fitText(c, tr('等 ' + Math.round(30 * stay) + ' 秒' + (stay >= 1 ? '，還是粉紅色' : ''), 'After ' + Math.round(30 * stay) + ' s' + (stay >= 1 ? ': still pink' : '')), X, 438, 26, y, 440));
    frame(c, tr('終點：淡粉紅色不再退去', 'End point: the pale pink no longer fades'),
      tr('不用另加指示劑：多出來的 MnO₄⁻ 自己就會顯色', 'No added indicator needed: leftover MnO₄⁻ shows its own color'), ph(p, 0.8, 0.88));
  }

  /* 5. 算濃度 */
  function s5(c, p) {
    rig(c, {V: VEND, liq: tint(PINK, 1, 0.42)});
    cupLabel(c, true); reading(c, VEND, true);
    const rows = [
      [w, tr('MnO₄⁻ 的莫耳數', 'Moles of MnO₄⁻'), '0.0200 M × 11.20 mL = 0.224 mmol', MN],
      [w, tr('C₂O₄²⁻ 的莫耳數（2：5 反應）', 'Moles of C₂O₄²⁻ (2 : 5 ratio)'), '0.224 × 5/2 = 0.560 mmol', OX],
      [w, tr('草酸鈉溶液的濃度', 'Molarity of the Na₂C₂O₄'), '0.560 mmol ÷ 10.0 mL = 0.0560 M', y],
      [b, tr('氧化劑拿的電子＝還原劑給的電子', 'Electrons gained = electrons given'), '0.224 × 5 = 0.560 × 2 = 1.12 mmol', b]];
    rows.forEach(([a, h, e, col], i) => fade(c, ph(p, 0.06 + i * 0.17, 0.13 + i * 0.17), () => {
      const z = 74 + i * 95;
      box(c, PX - 10, z, 450, 86, rgba(col, 0.8), '#16403d', 12, 2);
      fitText(c, h, X - 5, z + 25, 24, a, 430);
      fade(c, ph(p, 0.1 + i * 0.17, 0.17 + i * 0.17), () => fitText(c, e, X - 5, z + 60, 26, col, 430));
    }));
    frame(c, tr('用掉 11.20 mL，算出草酸鈉的濃度', '11.20 mL used: find the oxalate molarity'),
      tr('草酸鈉濃度 0.0560 M；兩邊電子都是 1.12 mmol', 'Oxalate is 0.0560 M; both sides count 1.12 mmol of e⁻'), ph(p, 0.76, 0.84));
  }

  const F = [s1, s2, s3, s4, s5];
  mount('kmno4', (c, {n, p, u}) => F[n - 1](c, p, u), [11, 12, 12, 12, 12]);
})();
