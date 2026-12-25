/* hs_phy_23：電動勢與內電阻（五步；純函式）。固定電池 ε＝1.5 V、r＝0.5 Ω，所有讀數都由 R 算出 */
(() => {
  'use strict';
  const P = window.P23, {w, d, b, y, o, g, r, ph, fade, fitText, line, dot, box, chip, wire, clamp} = P;
  const {lerp, rgba, ease} = W5;
  const EMF = 1.5, RI = 0.5, cur = R => EMF / (R + RI);

  /* ── 電路座標：主迴路 x 56～584；電池虛線框 x 140～500；伏特計接在框外兩點 ── */
  const L = 56, RT = 584, BZ = 262, LZ = 440, CX = 320, TL = 104, TR = 536, VZ = 114;
  /* 電子：負極（右）→ 右側導線 → 負載 → 左側導線 → 正極 → 穿過電池內部回到負極 */
  const LOOP = [[CX, BZ], [RT, BZ], [RT, LZ], [L, LZ], [L, BZ], [CX, BZ]];
  /* 電子走過的距離＝速度（正比於電流）對時間累加；Rat(u) 是當下負載，null 表示還沒接通 */
  function travel(u, Rat) {
    const n = 80, h = u / n; let a = 0;
    for (let i = 0; i < n; i++) { const R = Rat((i + 0.5) * h); if (R !== null) a += cur(R) * h; }
    return a * 100;
  }
  const f2 = v => v.toFixed(2);

  /* k：lead 伏特計接線 0..1、V 端電壓、I 電流（null 不顯示）、R 負載（null 斷路）、go 電子距離、hot 電池發熱、mark 標色 0..1 */
  function circuit(c, k) {
    const open = k.R === null, short = !open && k.R < 0.02, lead = k.lead === undefined ? 1 : k.lead;
    /* 伏特計的細接線 */
    if (lead > 0) {
      const A = [[TL, BZ], [TL, VZ], [CX, VZ]], B = [[TR, BZ], [TR, VZ], [CX, VZ]];
      [A, B].forEach(q => wire(c, [q[0], ...(lead > 0.45 ? [q[1]] : []), P.along(q, lead)], '#7f978e', 3));
    }
    if (open) { wire(c, [[258, LZ], [L, LZ], [L, BZ], [RT, BZ], [RT, LZ], [382, LZ]]); }
    else { wire(c, LOOP); if (short) wire(c, [[258, LZ], [382, LZ]], y, 7); }
    if (k.go !== undefined) P.flow(c, LOOP, k.go, 58, 8);
    /* 電池：虛線框內＝理想電源＋r */
    const hot = k.hot || 0;
    c.save(); c.setLineDash([11, 8]); box(c, 140, 204, 360, 130, W5.mix(y, r, hot), null, 14, 3); c.restore();
    fitText(c, tr('真實的電池', 'A real cell'), CX, 181, 23, y, 260);
    P.cell(c, 232, BZ, true, 'ε = 1.5 V');
    P.resistor(c, 402, BZ, 'r = 0.5 Ω', 52);
    if (hot > 0) { box(c, 140, 204, 360, 130, null, rgba(o, 0.2 * hot), 14); W5.glow(c, 402, BZ, 72, o, 0.6 * hot); }   /* 發熱：最後疊上去 */
    dot(c, TL, BZ, w, 7); dot(c, TR, BZ, w, 7);
    /* 伏特計 */
    P.meter(c, CX, VZ, 'V', k.V / 2, f2(k.V) + ' V');
    fitText(c, tr('端電壓', 'Terminal V'), 186, 88, 23, b, 150);
    /* 負載 */
    if (open) { dot(c, 258, LZ, w, 7); dot(c, 382, LZ, w, 7); }
    else if (short) { fitText(c, tr('短路：R ≈ 0', 'Short: R ≈ 0'), CX, LZ + 34, 24, y, 240); }
    else {
      const half = lerp(22, 58, clamp(k.R / 2.5));
      P.resistor(c, CX, LZ, tr('負載 R = ', 'Load R = ') + k.R.toFixed(1) + ' Ω', half);
    }
    fade(c, k.mark || 0, () => { box(c, 254, 419, 132, 40, g, null, 12, 3.5); box(c, 342, 242, 120, 40, o, null, 12, 3.5); });
    if (k.I !== undefined) fade(c, k.Ia === undefined ? 1 : k.Ia, () => chip(c, tr('電流 I = ', 'Current I = ') + f2(k.I) + ' A', CX, 378, r, 24));
    if (k.go !== undefined) P.legend(c);
  }

  /* 1. 沒接負載：伏特計接上，讀到完整的 ε */
  function s1(c, s) {
    const p = s.p, lead = ph(p, 0.08, 0.36), v = ph(p, 0.38, 0.56);
    circuit(c, {lead, V: EMF * v, R: null});
    fitText(c, tr('斷開', 'Open'), CX, LZ, 24, w, 100);
    P.line(c, 700, 500, 870, 500, d, 3);
    P.mars(c, 'full_front', 785, 500, 250);
    fade(c, ph(p, 0.02, 0.12), () => fitText(c, tr('迴路斷開，電流 I = 0', 'Open loop: I = 0'), 785, 92, 26, r, 300));
    fade(c, ph(p, 0.56, 0.66), () => fitText(c, tr('r 沒有分到電壓', 'r takes no voltage'), 785, 144, 26, o, 300));
    fade(c, ph(p, 0.68, 0.78), () => chip(c, tr('端電壓 = ε = 1.5 V', 'V = ε = 1.5 V'), 785, 204, y, 26, 290));
  }

  /* 2. 接上負載：負載移入缺口 → 有電流 → 端電壓下降 */
  function s2(c, s) {
    const p = s.p, T0 = 0.24, dur = s.u / Math.max(p, 1e-6), on = p >= T0, k = ph(p, T0, 0.34);
    if (!on) {
      circuit(c, {V: EMF, R: null});
      const m = ph(p, 0.04, T0 - 0.01);
      fade(c, Math.min(1, m * 4), () => P.resistor(c, CX, lerp(372, LZ, m), '', 58));
    } else circuit(c, {V: lerp(EMF, 1.25, k), R: 2.5, I: 0.5, Ia: k, go: travel(s.u, u => u < T0 * dur ? null : 2.5)});
    const row = (a, z, t, m, col) => fade(c, ph(p, a, a + 0.1), () => { fitText(c, t, 780, z, 24, d, 310); fitText(c, m, 780, z + 38, 27, col, 310); });
    row(0.36, 92, tr('總電阻：負載＋內電阻', 'Total: load + internal'), '2.5 + 0.5 = 3.0 Ω', w);
    row(0.50, 206, tr('電流', 'Current'), 'I = 1.5 ÷ 3.0 = 0.50 A', r);
    row(0.64, 320, tr('端電壓', 'Terminal voltage'), 'V = 0.50 × 2.5 = 1.25 V', b);
    fade(c, ph(p, 0.76, 0.84), () => chip(c, tr('比 1.5 V 少了 0.25 V', '0.25 V less than 1.5 V'), 780, 438, y, 24, 290));
  }

  /* 電壓長條：1 V＝160 px，底在 z0；下綠＝負載、上橘＝內電阻 */
  const PX = 160;
  function block(c, x, zTop, wd, ht, col, t) {
    if (ht < 1) return;
    box(c, x, zTop, wd, ht, col, rgba(col, 0.3), 5, 3);
    if (t && ht > 30) fitText(c, t, x + wd / 2, zTop + ht / 2 + 1, 23, w, wd - 6);
  }

  /* 3. 電壓去哪裡：ε 的長條移過去，切成 IR 和 Ir 兩段 */
  function s3(c, s) {
    const p = s.p, mv = ph(p, 0.12, 0.34), cut = ph(p, 0.36, 0.48), Z = 366, H = EMF * PX, lo = 1.25 * PX, hi = 0.25 * PX;
    circuit(c, {V: 1.25, R: 2.5, I: 0.5, go: travel(s.u, () => 2.5), mark: cut});
    fitText(c, tr('1.5 V 分成兩份', '1.5 V is shared'), 780, 66, 26, y, 310);
    block(c, 626, Z - H, 90, H, y, 'ε 1.5 V');
    const x = lerp(626, 746, mv);
    if (mv > 0 && cut <= 0) block(c, x, Z - H, 90, H, y);
    if (cut > 0) {
      const sp = 8 * cut;
      fade(c, 1 - cut, () => block(c, x, Z - H, 90, H, y));
      fade(c, cut, () => {
        block(c, x, Z - lo, 90, lo, g, 'IR'); block(c, x, Z - H - sp, 90, hi, o, 'Ir');
        fitText(c, tr('負載', 'Load'), 848, Z - lo / 2 - 16, 23, g, 100, 'left'); fitText(c, '1.25 V', 848, Z - lo / 2 + 16, 23, g, 100, 'left');
        fitText(c, tr('電池內', 'In cell'), 848, Z - H - sp + 4, 23, o, 100, 'left'); fitText(c, '0.25 V', 848, Z - H - sp + 36, 23, o, 100, 'left');
      });
    }
    fade(c, ph(p, 0.56, 0.66), () => fitText(c, 'ε = IR + Ir', 780, 412, 28, w, 310));
    fade(c, ph(p, 0.68, 0.78), () => chip(c, '1.5 = 1.25 + 0.25', 780, 462, y, 26, 290));
  }

  /* 4. 負載變小：R 由 2.5 降到 1.0，電流、電子速度、兩段電壓一起變 */
  function s4(c, s) {
    const p = s.p, dur = s.u / Math.max(p, 1e-6), Rat = u => lerp(2.5, 1, ph(u / dur, 0.18, 0.58));
    const R = Rat(s.u), I = cur(R), V = I * R, Z = 372;
    circuit(c, {V, R, I, go: travel(s.u, Rat)});
    fitText(c, tr('橘：電池內的 r', 'Orange: r in the cell'), 780, 60, 23, o, 310);
    fitText(c, tr('綠：負載（端電壓）', 'Green: load (terminal V)'), 780, 92, 23, g, 310);
    const col = (x, v, res, cu) => {
      const a = v * PX, z = (EMF - v) * PX;
      block(c, x, Z - a, 112, a, g, f2(v) + ' V'); block(c, x, Z - a - z, 112, z, o, f2(EMF - v) + ' V');
      fitText(c, 'R = ' + res.toFixed(1) + ' Ω', x + 56, Z + 26, 23, w, 140); fitText(c, 'I = ' + f2(cu) + ' A', x + 56, Z + 58, 23, r, 140);
    };
    col(644, 1.25, 2.5, 0.5); col(804, V, R, I);
    fade(c, ph(p, 0.66, 0.78), () => chip(c, tr('電流變大，端電壓變低', 'More current, lower V'), 780, 476, y, 24, 290));
  }

  /* 5. 短路＋V＝ε−Ir 直線 */
  function s5(c, s) {
    const p = s.p, dur = s.u / Math.max(p, 1e-6), Rat = u => lerp(1, 0, ph(u / dur, 0.3, 0.6));
    const R = Rat(s.u), I = cur(R), V = I * R, hot = ph(p, 0.4, 0.66);
    circuit(c, {V, R, I, go: travel(s.u, Rat), hot});
    const X0 = 676, Z0 = 388, gx = i => X0 + i * 76, gz = v => Z0 - v * PX;
    fitText(c, 'V = ε − I r', 800, 62, 28, y, 280);
    W5.arrow(c, X0, Z0, X0, 100, d, 3); W5.arrow(c, X0, Z0, 944, Z0, d, 3);
    fitText(c, 'V', 650, 110, 24, b, 40); fitText(c, 'I (A)', 828, Z0 + 28, 23, r, 60);
    fitText(c, '1.5', 648, gz(1.5), 22, w, 44); fitText(c, '1', 654, gz(1), 22, w, 40); fitText(c, '0', 654, Z0 + 14, 22, w, 40);
    fitText(c, '1', gx(1), Z0 + 28, 22, w, 40); fitText(c, '3', gx(3), Z0 + 28, 22, w, 40);
    [1, 3].forEach(i => line(c, gx(i), Z0 - 6, gx(i), Z0 + 6, d, 3)); line(c, X0 - 6, gz(1), X0 + 6, gz(1), d, 3);
    const q = ph(p, 0.02, 0.14);                                   /* 先重現前面走過的 0→1 A */
    const Ie = p < 0.3 ? q : I;
    line(c, gx(0), gz(EMF), gx(Ie), gz(EMF - Ie * RI), y, 4);
    const pt = (i, t, col, dx, dz, al = 'left') => { if (Ie < i - 0.005) return; const x = gx(i), z = gz(EMF - i * RI); dot(c, x, z, col, 8); fitText(c, t, x + dx, z + dz, 22, col, 200, al); };
    pt(0, tr('沒接負載', 'No load'), w, 16, -10); pt(0.5, 'R = 2.5 Ω', g, 16, -8); pt(1, 'R = 1.0 Ω', g, 16, -8);
    if (I < 2.99) dot(c, gx(Ie), gz(EMF - Ie * RI), y, 9);
    else pt(3, tr('短路', 'Short'), r, 30, -60, 'right');
    fade(c, ph(p, 0.62, 0.7), () => fitText(c, tr('斜率 = −r', 'Slope = −r'), 746, 338, 22, y, 124));
    fade(c, ph(p, 0.7, 0.8), () => {
      chip(c, tr('危險！電池會發燙', 'Danger: the cell overheats'), 780, 454, r, 24, 290);
      fitText(c, tr('能量全在電池內變成熱', 'All energy heats the cell'), 780, 500, 24, o, 320);
    });
  }

  W5.register('emf', {canvas: 'cvs-emf', steps: [7, 8, 8, 8, 9], draw(c, s) { [s1, s2, s3, s4, s5][s.n - 1](c, s); }});
})();
