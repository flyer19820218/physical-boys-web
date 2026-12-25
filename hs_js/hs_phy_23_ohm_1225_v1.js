/* hs_phy_23：歐姆定律與非歐姆元件（五步；純函式，p 為該步進度、u 為該步秒數）
   示意模型：定值電阻 R＝10 Ω；燈泡 R＝4＋2V（1、2、3 V → 6、8、10 Ω）；
   二極體 I＝0.07·e^((V−0.7)/0.0658)（0.7 V → 10 Ω、0.8 V → 2.5 Ω），反向取 0。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, r, clamp, ph, fade, fitText, line, dot, chip, wire, flow, legend, gap, cell, resistor, bulb, meter, electron} = P23;
  const {lerp, rgba, arrow} = W5;
  const DUR = [9, 8, 9, 9, 9], RATE = 400;                       /* 電子速度＝400 px/s 每安培，全部步驟共用 */
  const iRes = v => v / 10, iLamp = v => v / (4 + 2 * v), iDio = v => v <= 0 ? 0 : 0.07 * Math.exp((v - 0.7) / 0.0658);

  /* 電子走過的距離＝速度對時間積分（速度正比於電流） */
  function travel(I, u, T) {
    const h = 0.03; let a = 0, k = 0;
    for (; k + h <= u; k += h) a += I((k + h / 2) / T) * h;
    return RATE * (a + I((k + u) / 2 / T) * (u - k));
  }

  /* ── I–V 圖座標 ── */
  function graph(c, G) {
    const {x, z, wd, ht, lo, hi, vt, it} = G, X = v => x + (v - lo) / (hi - lo) * wd, Z = i => z - i / 0.35 * ht;
    const ox = X(0);
    vt.forEach(v => { line(c, X(v), z, X(v), z - ht, rgba(d, 0.16), 1.5); line(c, X(v), z - 5, X(v), z + 5, d, 2); fitText(c, String(v).replace('-', '−'), X(v), z + 23, 22, d, 60); });
    it.forEach(i => { line(c, x, Z(i), x + wd, Z(i), rgba(d, 0.16), 1.5); line(c, ox - 5, Z(i), ox + 5, Z(i), d, 2); if (!G.small) fitText(c, i.toFixed(1), ox - 12, Z(i), 22, d, 50, 'right'); });
    arrow(c, x, z, x + wd + 18, z, d, 3, 11); arrow(c, ox, z, ox, z - ht - 16, d, 3, 11);
    if (lo === 0) fitText(c, '0', ox - 12, z + 20, 22, d, 30, 'center');
    if (G.small) { fitText(c, 'I', ox - 20, z - ht - 6, 24, w, 40); fitText(c, 'V', x + wd + 12, z + 23, 24, w, 40); }
    else {
      fitText(c, tr('電流 I (A)', 'Current I (A)'), lo < 0 ? ox - 24 : ox, z - ht - 36, 24, w, 240);
      fitText(c, G.vname || tr('電壓 V (V)', 'Voltage V (V)'), x + wd / 2, z + 54, 24, w, 380);
    }
    return {X, Z};
  }
  function curve(c, A, f, a, z, col, lw = 5) {
    if (z - a < 1e-4) return;
    const P = []; for (let k = 0; k <= 80; k++) { const v = lerp(a, z, k / 80); P.push([A.X(v), A.Z(f(v))]); }
    wire(c, P, col, lw);
  }

  /* 二極體符號，箭頭形狀指向右（正向電流方向）。接腳在 x±24 */
  function diode(c, x, z, col = w) {
    gap(c, x, z, 48, 12); line(c, x - 24, z, x + 24, z, col, 4);
    c.beginPath(); c.moveTo(x - 17, z - 20); c.lineTo(x + 15, z); c.lineTo(x - 17, z + 20); c.closePath();
    c.fillStyle = '#13352e'; c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke();
    line(c, x + 16, z - 21, x + 16, z + 21, col, 5);
  }

  /* 數據表（步驟 1、2 共用），左緣 x */
  const ROWZ = [190, 256, 322];
  function table(c, x, al) {
    const cx = [x + 58, x + 170, x + 282];
    [['V', b], ['I', r], ['V / I', g]].forEach((h, k) => fitText(c, h[0], cx[k], 130, 28, h[1], 100));
    line(c, x, 156, x + 340, 156, d, 2.5);
    [1, 2, 3].forEach((v, k) => fade(c, al[k], () => {
      fitText(c, v + ' V', cx[0], ROWZ[k], 28, w, 100); fitText(c, iRes(v).toFixed(1) + ' A', cx[1], ROWZ[k], 28, w, 110);
      fitText(c, '10 Ω', cx[2], ROWZ[k], 28, g, 100);
      if (k < 2) line(c, x, ROWZ[k] + 33, x + 340, ROWZ[k] + 33, rgba(d, 0.3), 1.5);
    }));
  }

  /* 1. 加倍電壓：電池一個一個串上去 */
  function s1(c, p, u) {
    const add = [ph(p, 0.02, 0.08), ph(p, 0.3, 0.36), ph(p, 0.56, 0.62)], V = q => ph(q, 0.02, 0.08) + ph(q, 0.3, 0.36) + ph(q, 0.56, 0.62);
    const v = V(p), I = iRes(v), L = 70, R = 530, T = 135, B = 400;
    const loop = [[R, B], [R, T], [L, T], [L, B], [R, B]];
    wire(c, loop); flow(c, loop, travel(q => iRes(V(q)), u, DUR[0]));
    resistor(c, 190, T, '10 Ω', 62); meter(c, 405, T, 'A', I / 0.4, I.toFixed(2) + ' A', 42);
    [410, 300, 190].forEach((x, k) => fade(c, add[k], () => cell(c, x, B, true, '1 V')));
    fitText(c, tr('電壓', 'Voltage'), 300, 240, 24, d, 200);
    fitText(c, Math.round(v) + ' V', 300, 290, 52, y, 200);
    table(c, 588, [ph(p, 0.12, 0.18), ph(p, 0.4, 0.46), ph(p, 0.66, 0.72)]);
    fade(c, ph(p, 0.74, 0.82), () => {
      fitText(c, tr('電壓變幾倍，', 'Voltage × 2 or × 3:'), 758, 404, 28, y, 350);
      fitText(c, tr('電流就變幾倍', 'current × 2 or × 3'), 758, 446, 28, y, 350);
    });
    legend(c);
  }

  /* 2. 畫成直線 */
  function s2(c, p) {
    const tx = lerp(588, 40, ph(p, 0, 0.1));
    fade(c, ph(p, 0.08, 0.16), () => {
      const A = graph(c, {x: 510, z: 425, wd: 370, ht: 315, lo: 0, hi: 3.2, vt: [1, 2, 3], it: [0.1, 0.2, 0.3]});
      const q = ph(p, 0.5, 0.64), end = 3.2 * q, tri = ph(p, 0.68, 0.76);
      curve(c, A, iRes, 0, end, g);
      fade(c, tri, () => {
        line(c, A.X(1), A.Z(0.1), A.X(2), A.Z(0.1), y, 3.5); line(c, A.X(2), A.Z(0.1), A.X(2), A.Z(0.2), y, 3.5);
        fitText(c, '1 V', A.X(1.5), A.Z(0.1) + 20, 22, y, 80); fitText(c, '0.1 A', A.X(2) + 12, A.Z(0.15), 22, y, 90, 'left');
      });
      [1, 2, 3].forEach((v, k) => {
        const a = 0.17 + k * 0.1, m = ph(p, a, a + 0.09); if (m <= 0) return;
        const x = lerp(tx + 170, A.X(v), m), z = lerp(ROWZ[k], A.Z(iRes(v)), m);
        fade(c, m * 0.8, () => { line(c, A.X(v), A.Z(0), A.X(v), z, y, 2, true); line(c, A.X(0), A.Z(iRes(v)), x, z, y, 2, true); });
        dot(c, x, z, y, 9);
      });
    });
    table(c, tx, [1, 1, 1]);
    fade(c, ph(p, 0.74, 0.84), () => {
      fitText(c, tr('過原點的直線', 'A line through the origin'), 210, 396, 28, y, 340);
      fitText(c, tr('斜率 ＝ I / V ＝ 1 / R', 'Slope = I / V = 1 / R'), 210, 440, 28, g, 340);
      fitText(c, '0.1 A / 1 V ＝ 1 / (10 Ω)', 210, 484, 24, w, 340);
    });
  }

  /* 燈絲放大：鎢離子越熱振動越大，電子越難通過 */
  function filament(c, cx, cz, heat, u, tv) {
    const R = 78;
    c.save(); c.beginPath(); c.arc(cx, cz, R, 0, P23.TAU); c.fillStyle = W5.mix('#13352e', '#5a3320', heat); c.fill(); c.clip();
    for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) {
      const f = i * 2.1 + j * 3.7, a = 1 + 9 * heat;
      dot(c, cx + i * 42 + a * Math.sin(u * 21 + f), cz + j * 52 + a * Math.cos(u * 17 + f * 1.7), W5.mix('#9fb4c0', o, heat), 12);
    }
    [-26, 26].forEach((dz, k) => { for (let i = 0; i < 4; i++) { const q = ((tv * 0.6 + i * 52 + k * 26) % 208 + 208) % 208; electron(c, cx + 104 - q, cz + dz, 7); } });
    c.restore();
    c.save(); c.strokeStyle = y; c.lineWidth = 3; c.beginPath(); c.arc(cx, cz, R, 0, P23.TAU); c.stroke(); c.restore();
  }

  /* 3. 燈泡變彎 */
  function s3(c, p, u) {
    const V = q => ph(q, 0.04, 0.2) + ph(q, 0.28, 0.42) + ph(q, 0.5, 0.64), v = V(p), I = iLamp(v), heat = clamp(v / 3);
    const L = 50, R = 410, T = 135, B = 420, loop = [[R, B], [R, T], [L, T], [L, B], [R, B]], tv = travel(q => iLamp(V(q)), u, DUR[2]);
    wire(c, loop); flow(c, loop, tv);
    line(c, 126, T + 30, 168, 212, rgba(y, 0.6), 2, true); line(c, 156, T + 22, 262, 189, rgba(y, 0.6), 2, true);
    filament(c, 230, 260, heat, u, tv);
    bulb(c, 135, T, heat, null, 30); meter(c, 320, T, 'A', I / 0.4, I.toFixed(2) + ' A', 40);
    cell(c, 230, B, true, v.toFixed(1) + ' V');
    fitText(c, tr('燈絲放大', 'Filament'), 230, 356, 22, y, 170);
    const A = graph(c, {x: 540, z: 425, wd: 350, ht: 315, lo: 0, hi: 3.2, vt: [1, 2, 3], it: [0.1, 0.2, 0.3]});
    fade(c, ph(p, 0.22, 0.28), () => {
      line(c, A.X(0), A.Z(0), A.X(2.04), A.Z(0.34), d, 3, true);
      fitText(c, tr('若 R 不變', 'If R stayed fixed'), A.X(2.04) + 12, A.Z(0.34), 22, d, 170, 'left');
    });
    curve(c, A, iLamp, 0, v, y);
    [1, 2, 3].forEach((k, i) => fade(c, ph(p, [0.2, 0.42, 0.64][i], [0.26, 0.48, 0.7][i]), () => {
      dot(c, A.X(k), A.Z(iLamp(k)), y, 9); fitText(c, iLamp(k).toFixed(2) + ' A', A.X(k) + (k === 1 ? 62 : 4), A.Z(iLamp(k)) + 32, 22, w, 90); fitText(c, 'R ＝ ' + (4 + 2 * k) + ' Ω', A.X(k) + (k === 1 ? 62 : 4), A.Z(iLamp(k)) + 62, 22, o, 110);
    }));
    dot(c, A.X(v), A.Z(I), w, 7);
    chip(c, tr('示意數值', 'Sample values'), 840, 54, d, 22, 180);
    fade(c, ph(p, 0.74, 0.84), () => fitText(c, tr('燈絲越熱，R 越大，曲線越平', 'Hotter filament, larger R, flatter curve'), 715, 515, 26, y, 460));
    legend(c);
  }

  /* 4. 二極體：先正接，再把電池反過來 */
  function s4(c, p, u) {
    const V = q => 0.8 * (ph(q, 0.05, 0.32) - ph(q, 0.44, 0.52)) - 0.8 * ph(q, 0.62, 0.74), v = V(p), I = iDio(v);
    const turn = ph(p, 0.53, 0.61), L = 50, R = 410, T = 135, B = 420, loop = [[R, B], [R, T], [L, T], [L, B], [R, B]];
    wire(c, loop);
    fade(c, 0.35 + 0.65 * clamp(I / 0.02), () => flow(c, loop, travel(q => iDio(V(q)), u, DUR[3])));
    diode(c, 140, T, I > 0.01 ? y : w); meter(c, 320, T, 'A', I / 0.4, I.toFixed(2) + ' A', 40);
    fitText(c, tr('二極體', 'Diode'), 140, 92, 24, w, 150);
    gap(c, 230, B, 68, 20);
    c.save(); c.translate(230, B); c.scale(Math.cos(Math.PI * turn) || 0.001, 1); cell(c, 0, 0, true); c.restore();
    fitText(c, Math.abs(v).toFixed(1) + ' V', 230, B + 46, 24, w, 120);
    /* 電流方向：緊貼二極體下方，只在導通時出現 */
    fade(c, clamp(I / 0.05), () => { arrow(c, 100, 180, 180, 180, r, 5, 14); fitText(c, tr('電流', 'Current'), 140, 206, 22, r, 120); });
    if (turn <= 0) fade(c, ph(p, 0.02, 0.06), () => { fitText(c, tr('正向', 'Forward'), 230, 270, 34, g, 300); fade(c, ph(p, 0.3, 0.36), () => fitText(c, tr('電流通過', 'Current flows'), 230, 316, 26, w, 320)); });
    else if (turn < 1) fitText(c, tr('把電池反接', 'Reverse the cell'), 230, 290, 28, y, 320);
    else { fitText(c, tr('反向', 'Reverse'), 230, 270, 34, o, 300); fade(c, ph(p, 0.66, 0.74), () => fitText(c, tr('幾乎沒有電流', 'Almost no current'), 230, 316, 26, w, 320)); }

    const A = graph(c, {x: 500, z: 425, wd: 400, ht: 315, lo: -1, hi: 1, vt: [-1, -0.5, 0.5, 1], it: [0.1, 0.2, 0.3], vname: tr('二極體兩端電壓 V (V)', 'Voltage across diode V (V)')});
    const top = p < 0.44 ? Math.max(0, v) : 0.8, low = p < 0.6 ? 0 : Math.min(0, v);
    fade(c, ph(p, 0.3, 0.36), () => {
      line(c, A.X(0.7), A.Z(0), A.X(0.7), A.Z(0.215), d, 2.5, true);
      fitText(c, tr('門檻', 'Threshold'), A.X(0.7) - 14, A.Z(0.2), 22, d, 110, 'right');
      fitText(c, tr('約 0.7 V', '≈ 0.7 V'), A.X(0.7) - 14, A.Z(0.165), 22, d, 110, 'right');
    });
    curve(c, A, iDio, 0, top, g); curve(c, A, iDio, low, 0, o); dot(c, A.X(v), A.Z(I), w, 8);
    fade(c, ph(p, 0.66, 0.74), () => fitText(c, tr('I ≈ 0', 'I ≈ 0'), A.X(-0.5), A.Z(0) - 28, 26, o, 160));
    chip(c, tr('示意數值', 'Sample values'), 858, 54, d, 22, 180);
    fade(c, ph(p, 0.76, 0.84), () => fitText(c, tr('二極體只讓電流單向通過', 'A diode conducts one way only'), 700, 515, 26, y, 460));
    legend(c);
  }

  /* 5. 誰遵守：原點到該點的連線，斜率＝1/R */
  function s5(c, p) {
    const q = ph(p, 0.18, 0.56), end = ph(p, 0.66, 0.76);
    const items = [
      {x: 62, lo: 0, hi: 3.3, vt: [1, 2, 3], f: iRes, a: 1, z: 3, col: g, t: tr('定值電阻', 'Resistor'), ok: true},
      {x: 382, lo: 0, hi: 3.3, vt: [1, 2, 3], f: iLamp, a: 1, z: 3, col: y, t: tr('燈泡（示意）', 'Lamp (sample)')},
      {x: 688, lo: -1, hi: 1, vt: [-0.7, 0.7], f: iDio, a: 0.7, z: 0.8, col: o, t: tr('二極體（示意）', 'Diode (sample)')}];
    items.forEach((m, k) => {
      const cx = m.x + 110;
      if (k === 0) resistor(c, cx, 60, null, 44); else if (k === 1) bulb(c, cx, 60, 0.2, null, 20); else diode(c, cx, 60);
      fitText(c, m.t, cx, 102, 26, m.col, 270);
      const A = graph(c, {x: m.x, z: 332, wd: 220, ht: 170, lo: m.lo, hi: m.hi, vt: m.vt, it: [0.1, 0.2, 0.3], small: true});
      curve(c, A, m.f, m.lo, lerp(m.lo, m.z, ph(p, 0.02, 0.14)), m.col, 5);
      const v = lerp(m.a, m.z, q), i = m.f(v), O = [A.X(0), A.Z(0)];
      fade(c, ph(p, 0.14, 0.18), () => {
        line(c, O[0], O[1], A.X(m.a), A.Z(m.f(m.a)), rgba(w, 0.55), 2.5, true);
        dot(c, A.X(m.a), A.Z(m.f(m.a)), w, 6);
        line(c, O[0], O[1], A.X(v), A.Z(i), w, 2.5, true); dot(c, A.X(v), A.Z(i), w, 8);
        const R = V => 'R ＝ ' + (V / m.f(V)).toFixed(1).replace('.0', '') + ' Ω';
        fitText(c, m.a + ' V', cx - 62, 386, 22, d, 80); fitText(c, R(m.a), cx + 34, 386, 24, w, 150);
        fitText(c, (q > 0.999 ? m.z : v.toFixed(k < 2 ? 1 : 2)) + ' V', cx - 62, 416, 22, d, 80); fitText(c, R(v), cx + 34, 416, 24, m.ok ? g : o, 150);
      });
      fade(c, end, () => chip(c, m.ok ? tr('R 固定：遵守', 'R fixed: obeys') : tr('R 會變：不遵守', 'R varies: does not'), cx, 458, m.ok ? g : o, 24, 250));
    });
    fade(c, ph(p, 0.76, 0.84), () => fitText(c, tr('每一點都能算 R ＝ V / I；R 固定（直線過原點）才叫遵守歐姆定律', "R = V / I works at every point; only a fixed R (line through origin) obeys Ohm's law"), 480, 512, 26, w, 920));
  }

  W5.register('ohm', {canvas: 'cvs-ohm', steps: DUR, draw(c, s) { [s1, s2, s3, s4, s5][s.n - 1](c, s.p, s.u); }});
})();
