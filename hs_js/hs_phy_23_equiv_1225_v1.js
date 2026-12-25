/* hs_phy_23：串並聯與等效電阻（五步；純函式，p 為該步進度、u 為該步已過秒）。
   電子間距固定 S，速度正比於電流，所以每個分岔點流入＝流出；每顆電子都連續地走進某一條支路。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, r, clamp, ph, fade, fitText, line, dot, box, chip, wire, along, electron, flow, legend, cell, resistor} = P23;
  const lerp = W5.lerp, S = 50;
  const STEPS = [8, 9, 9, 9, 9];

  /* ── 並聯電路骨架：左右分岔點 (130,ZM)、(530,ZM)，電池在下方 ── */
  const CX = 330, ZB = 420, ZM = 220, L = 80, R = 580, JL = 130, JR = 530, ZT = 120, ZD = 320;
  const PRE = [[CX, ZB], [R, ZB], [R, ZM], [JR, ZM]];          /* 負極 → 右分岔點，長 500 */
  const POST = [[JL, ZM], [L, ZM], [L, ZB], [CX, ZB]];         /* 左分岔點 → 正極，長 500 */
  const arm = z => [[JR, ZM], [JR, z], [JL, z], [JL, ZM]];     /* 一條支路，上下對稱時長 600 */
  const LOOP1 = PRE.concat(arm(ZT).slice(1), POST.slice(1));   /* 只剩上支路的單一迴路 */

  /* 電子進入 pts 後已走 s（以 600 為全長） */
  const put = (c, pts, s) => { const P = along(pts, s / 600); electron(c, P[0], P[1]); };
  /* 支路電子：slots＝每 I 個電子中，第幾個走這條路；v0＝1 A 的速度。
     shift 讓連續兩顆在支路裡拉開成等距，出支路前再回到原本的次序 */
  function armFlow(c, pts, t, v0, I, slots) {
    const T0 = S / (I * v0), v = v0 * slots.length, T = 600 / v;
    slots.forEach((sl, j) => {
      const shift = slots.length === 2 && I === 3 ? (j ? 0.25 : -0.25) * T0 : 0;
      const first = Math.ceil(((t - T) / T0 - sl) / I - 1e-6);
      for (let m = first; ; m++) {
        const a = t - (sl + m * I) * T0; if (a < -1e-6) break; if (a >= T) continue;
        const k = W5.ease(clamp(Math.min(a, T - a) / (T * 0.14)));
        put(c, pts, clamp(v * (a - shift * k), 0, 600));
      }
    });
  }
  const mainFlow = (c, travel) => { flow(c, PRE, travel, S); flow(c, POST, travel, S); };
  const amp = (c, s, x, z, size = 26) => fitText(c, s, x, z, size, r, 170);
  const total = (c, s) => amp(c, tr('總電流 ', 'Total ') + s, 480, ZB - 28, 24);
  const joints = c => { dot(c, JL, ZM, w, 7); dot(c, JR, ZM, w, 7); };
  const panel = c => box(c, 632, 92, 304, 396, 'rgba(255,255,255,0.18)', 'rgba(11,26,21,0.45)', 16, 2);
  const head = (c, s, a = 1) => fade(c, a, () => fitText(c, s, 480, 58, 28, y, 900));
  const PX = 784;

  /* 分數。top／bot 可含下標：'R|1' */
  function sub(c, s, x, z, size, col) {
    const [m, k] = s.split('|');
    if (!k) return fitText(c, m, x, z, size, col, 90);
    fitText(c, m, x - 6, z, size, col, 60); fitText(c, k, x + 11, z + 8, 22, col, 30);
  }
  function frac(c, top, bot, x, z, col = w) { sub(c, top, x, z - 20, 26, col); line(c, x - 20, z, x + 20, z, col, 2.5); sub(c, bot, x, z + 21, 26, col); }
  function fracEq(c, terms, z, col) {
    [682, 762, 842].forEach((x, i) => frac(c, terms[i][0], terms[i][1], x + 22, z, col));
    fitText(c, '＝', 744, z, 26, col, 40); fitText(c, '＋', 824, z, 26, col, 40);
  }

  /* 1. 串聯相加 */
  function s1(c, p, u) {
    const Z = 210, path = [[CX, ZB], [R, ZB], [R, Z], [L, Z], [L, ZB], [CX, ZB]];
    const A = ph(p, 0.08, 0.18), V1 = ph(p, 0.26, 0.38), V2 = ph(p, 0.36, 0.46), M = ph(p, 0.56, 0.72);
    wire(c, path); flow(c, path, u * 45, S);
    cell(c, CX, ZB, true, '9 V');
    resistor(c, 210, Z, '6 Ω', 80); resistor(c, 440, Z, '3 Ω', 40);
    fade(c, A, () => {
      amp(c, '1 A', 345, Z - 28); amp(c, '1 A', L + 36, 315); amp(c, '1 A', R - 36, 315);
      fitText(c, tr('電流處處相同', 'Same current everywhere'), CX, 315, 26, w, 330);
    });
    const span = (x0, x1, k, s) => fade(c, k, () => {
      const X = lerp(x1, x0, k), z = 152;
      line(c, X, z, x1, z, y, 3); line(c, X, z - 9, X, z + 9, y, 3); line(c, x1, z - 9, x1, z + 9, y, 3);
      fitText(c, s, (x0 + x1) / 2, z - 28, 28, y, 100);
    });
    span(400, 480, V1, '3 V'); span(130, 290, V2, '6 V');
    panel(c);
    /* 電壓條：長度正比於電壓 */
    fitText(c, tr('電池 9 V 分給兩個電阻', '9 V is shared'), PX, 122, 24, w, 280);
    box(c, 664, 146, 240, 40, y, null, 6, 2.5);
    c.fillStyle = 'rgba(255,209,102,0.30)'; c.fillRect(904 - 80 * V1, 146, 80 * V1, 40);
    c.fillStyle = 'rgba(255,159,67,0.30)'; c.fillRect(824 - 160 * V2, 146, 160 * V2, 40);
    fade(c, V1, () => { line(c, 824, 146, 824, 186, y, 2.5); fitText(c, '3 V', 864, 167, 24, y, 70); });
    fade(c, V2, () => fitText(c, '6 V', 744, 167, 24, y, 120));
    /* 兩個電阻接成一個 */
    fade(c, ph(p, 0.46, 0.56), () => {
      const q = (1 - M) * 14, z = 262;
      resistor(c, 736 - q, z, null, 72); resistor(c, 844 + q, z, null, 36);
      fade(c, 1 - M, () => { fitText(c, '6 Ω', 736 - q, z + 38, 24, w, 80); fitText(c, '3 Ω', 844 + q, z + 38, 24, w, 80); });
      fade(c, M, () => fitText(c, '6 Ω ＋ 3 Ω ＝ 9 Ω', PX, z + 40, 27, w, 280));
    });
    fade(c, ph(p, 0.72, 0.8), () => {
      line(c, 660, 344, 908, 344, d, 1.5);
      fitText(c, tr('用 R ＝ V ÷ I 檢查', 'Check: R = V ÷ I'), PX, 376, 24, d, 280);
      chip(c, '9 V ÷ 1 A ＝ 9 Ω', PX, 430, g, 27, 270);
    });
    head(c, tr('串聯：電流相同，電阻相加', 'Series: same current, resistances add'), ph(p, 0.74, 0.82));
    legend(c);
  }

  /* 2. 並聯分流 */
  function s2(c, p, u) {
    const v0 = 30, e1 = ph(p, 0.12, 0.2), e2 = ph(p, 0.26, 0.34), e3 = ph(p, 0.44, 0.52), e4 = ph(p, 0.64, 0.74);
    [PRE, POST, arm(ZT), arm(ZD)].forEach(q => wire(c, q));
    mainFlow(c, u * v0 * 3); armFlow(c, arm(ZT), u + 40, v0, 3, [0]); armFlow(c, arm(ZD), u + 40, v0, 3, [1, 2]);
    joints(c); cell(c, CX, ZB, true, '6 V');
    resistor(c, CX, ZT, '6 Ω'); resistor(c, CX, ZD, '3 Ω');
    fade(c, e1, () => amp(c, '1 A', 460, ZT + 30));
    fade(c, e2, () => { amp(c, '2 A', 460, ZD - 30); fitText(c, tr('電子快一倍', 'Twice as fast'), 300, ZD - 40, 24, b, 220); });
    fade(c, e3, () => total(c, '3 A'));
    panel(c);
    fitText(c, tr('兩條支路都接 6 V', 'Each branch gets 6 V'), PX, 122, 24, w, 280);
    const row = (a, z, eq, n) => fade(c, a, () => {
      fitText(c, eq, 658, z, 25, w, 210, 'left');
      for (let i = 0; i < n; i++) electron(c, 916 - (n - 1 - i) * 20, z, 8);
    });
    row(e1, 172, '6 V ÷ 6 Ω ＝ 1 A', 1); row(e2, 218, '6 V ÷ 3 Ω ＝ 2 A', 2);
    fade(c, e3, () => line(c, 656, 246, 912, 246, d, 2)); row(e3, 276, '1 A ＋ 2 A ＝ 3 A', 3);
    fade(c, e4, () => {
      wire(c, [[680, 338], [888, 338]]); resistor(c, PX, 338, null, 56);
      fitText(c, tr('合起來像一個電阻', 'Together, like one resistor'), PX, 382, 24, d, 280);
      chip(c, '6 V ÷ 3 A ＝ 2 Ω', PX, 434, g, 27, 270);
    });
    head(c, tr('並聯：電壓相同，電流相加', 'Parallel: same voltage, currents add'), ph(p, 0.74, 0.82));
    legend(c);
  }

  /* 3. 為何變小：第二條路從下方接上去 */
  function s3(c, p, u) {
    const v0 = 30, tc = STEPS[2] * 0.36, k = ph(p, 0.24, 0.36), on = u >= tc, t = u - tc;
    const off = (1 - k) * 46, a = clamp((p - 0.12) / 0.08);
    wire(c, PRE); wire(c, POST); wire(c, arm(ZT));
    /* 接上之前：單一迴路 1 A；新支路裡的電子不動 */
    if (on) { mainFlow(c, t * v0 * 3); armFlow(c, arm(ZT), t, v0, 3, [0]); }
    else flow(c, LOOP1, t * v0, S);
    fade(c, a, () => {
      c.save(); c.translate(0, -off * 0.4);
      const q = [[JR - off, ZM + off], [JR - off, ZD], [JL + off, ZD], [JL + off, ZM + off]];
      wire(c, q, on ? '#c9d6d0' : y);
      if (on) armFlow(c, arm(ZD), t, v0, 3, [1, 2]);
      else fade(c, 0.5, () => armFlow(c, q, 0, v0, 3, [1, 2]));
      resistor(c, CX, ZD, '3 Ω'); c.restore();
    });
    joints(c); cell(c, CX, ZB, true, '6 V'); resistor(c, CX, ZT, '6 Ω');
    amp(c, '1 A', 460, ZT + 30);
    if (on) amp(c, '2 A', 460, ZD - 30);
    total(c, on ? '3 A' : '1 A');
    panel(c);
    const e = ph(p, 0.42, 0.52), f = ph(p, 0.6, 0.7);
    fitText(c, tr('一條路', 'One path'), PX, 120, 24, d, 280);
    fitText(c, '6 V ÷ 1 A ＝ 6 Ω', PX, 156, 26, w, 280);
    fade(c, e, () => {
      fitText(c, tr('多接一條路，電壓不變', 'Add a path, same voltage'), PX, 206, 24, d, 280);
      fitText(c, '6 V ÷ 3 A ＝ 2 Ω', PX, 242, 26, g, 280);
    });
    fade(c, f, () => {
      line(c, 660, 274, 908, 274, d, 1.5);
      fracEq(c, [['1', 'R'], ['1', 'R|1'], ['1', 'R|2']], 326, w);
      fracEq(c, [['1', '2'], ['1', '6'], ['1', '3']], 426, g);
    });
    head(c, tr('路變多，總電流變大，等效電阻變小', 'More paths, more current, less resistance'), ph(p, 0.72, 0.8));
    legend(c);
  }

  /* 拆下的電阻：k 0→1 離開導線，留下缺口 */
  function pulled(c, x, z, label, half, k, dz) {
    if (k > 0) { P23.gap(c, x, z, half * 2, 30); dot(c, x - half, z, y, 7); dot(c, x + half, z, y, 7); }
    fade(c, 1 - 0.45 * k, () => resistor(c, x, z + dz * k, label, half));
  }

  /* 4. 斷一條路 */
  function s4(c, p, u) {
    const v0 = 30, tc = STEPS[3] * 0.24, t = u - tc, cut = t >= 0, k = ph(p, 0.24, 0.36);
    wire(c, PRE); wire(c, POST); wire(c, arm(ZT)); wire(c, arm(ZD));
    if (cut) flow(c, LOOP1, t * v0, S);
    else { mainFlow(c, t * v0 * 3); armFlow(c, arm(ZT), t, v0, 3, [0]); }
    fade(c, 1 - 0.5 * k, () => armFlow(c, arm(ZD), Math.min(0, t), v0, 3, [1, 2]));
    joints(c); cell(c, CX, ZB, true, '6 V'); resistor(c, CX, ZT, '6 Ω');
    pulled(c, CX, ZD, '3 Ω', 56, k, -76);
    amp(c, '1 A', 460, ZT + 30); amp(c, cut ? '0 A' : '2 A', 460, ZD - 30);
    total(c, cut ? '1 A' : '3 A');
    fade(c, ph(p, 0.38, 0.46), () => fitText(c, tr('這條停', 'Stopped'), 196, ZD - 30, 24, y, 120));
    fade(c, ph(p, 0.38, 0.46), () => fitText(c, tr('照常', 'Same'), 196, ZT + 30, 24, g, 120));
    /* 對照：串聯 */
    panel(c);
    const tb = STEPS[3] * 0.56, off = u >= tb, m = ph(p, 0.56, 0.66), X0 = 664, X1 = 904, Z0 = 186, Z1 = 370;
    const q = [[PX, Z1], [X1, Z1], [X1, Z0], [X0, Z0], [X0, Z1], [PX, Z1]];
    fitText(c, tr('對照：串聯', 'Compare: series'), PX, 122, 26, w, 280);
    wire(c, q); fade(c, 1 - 0.5 * m, () => flow(c, q, Math.min(u, tb) * 20 + 32, S));
    cell(c, PX, Z1, true); resistor(c, 728, Z0, '6 Ω', 38);
    pulled(c, 844, Z0, '3 Ω', 38, m, 66);
    if (off) amp(c, '0 A', PX, 312);
    fade(c, ph(p, 0.66, 0.74), () => chip(c, tr('斷一處，全部停', 'One break stops all'), PX, 444, y, 25, 260));
    head(c, tr('並聯斷一條，另一條照常；總電流變小', 'Open one branch: the other keeps going, total drops'), ph(p, 0.72, 0.8));
    legend(c);
  }

  /* 5. 混聯化簡 */
  function s5(c, p, u) {
    const v0 = 36, m = ph(p, 0.2, 0.34), n = ph(p, 0.46, 0.62), one = ph(p, 0.62, 0.67);
    const zt = lerp(ZT, ZM, n), zd = lerp(ZD, ZM, n);
    wire(c, PRE); wire(c, POST); wire(c, arm(zt)); wire(c, arm(zd));
    mainFlow(c, (u + 40) * v0 * 2);
    fade(c, 1 - one, () => { armFlow(c, arm(zt), u + 40, v0, 2, [0]); armFlow(c, arm(zd), u + 40, v0, 2, [1]); });
    fade(c, one, () => flow(c, [[JR, ZM], [JL, ZM]], u * v0 * 2, S));
    joints(c); cell(c, CX, ZB, true, '6 V');
    if (one < 1) fade(c, 1 - one, () => {
      const lab = 1 - ph(p, 0.46, 0.52), dx = lerp(95, 28, m), swap = ph(p, 0.32, 0.36);
      resistor(c, CX, zt, null, 56);
      fade(c, 1 - swap, () => { resistor(c, CX - dx, zd, null, lerp(56, 37, m)); resistor(c, CX + dx + 9 * m, zd, null, lerp(40, 19, m)); });
      if (swap > 0) fade(c, swap, () => resistor(c, CX, zd, null, 56));
      fade(c, lab, () => {
        fitText(c, '6 Ω', CX, zt + 36, 24, w, 90);
        fade(c, 1 - m, () => { fitText(c, '4 Ω', CX - dx, zd + 36, 24, w, 90); fitText(c, '2 Ω', CX + dx, zd + 36, 24, w, 90); });
        fade(c, swap, () => fitText(c, '6 Ω', CX, zd + 36, 24, g, 90));
        amp(c, '1 A', 460, zt + 30); amp(c, '1 A', 460, zd - 30);
      });
    });
    fade(c, one, () => { resistor(c, CX, ZM, null, 56); fitText(c, '3 Ω', CX, ZM + 40, 30, g, 100); });
    total(c, '2 A');
    /* 原電路縮圖＋每一步的算式 */
    panel(c);
    fitText(c, tr('原來的電路', 'Original circuit'), PX, 118, 24, d, 280);
    wire(c, [[652, 194], [676, 194], [676, 158], [892, 158], [892, 194], [916, 194]], '#c9d6d0', 3);
    wire(c, [[676, 194], [676, 230], [892, 230], [892, 194]], '#c9d6d0', 3);
    resistor(c, PX, 158, null, 34); resistor(c, 736, 230, null, 34); resistor(c, 838, 230, null, 26);
    fitText(c, '6 Ω', PX, 190, 22, w, 60); fitText(c, '4 Ω', 736, 262, 22, w, 60); fitText(c, '2 Ω', 838, 262, 22, w, 60);
    fade(c, ph(p, 0.24, 0.34), () => {
      fitText(c, tr('① 串聯先相加', '1. Add the series pair'), PX, 304, 24, d, 280);
      fitText(c, '4 Ω ＋ 2 Ω ＝ 6 Ω', PX, 338, 26, w, 280);
    });
    fade(c, ph(p, 0.52, 0.62), () => {
      fitText(c, tr('② 兩個 6 Ω 並聯', '2. Two 6 Ω in parallel'), PX, 384, 24, d, 280);
      chip(c, '6 Ω ÷ 2 ＝ 3 Ω', PX, 432, g, 27, 270);
    });
    head(c, tr('從最裡面開始，一次合併一組', 'Start inside; combine one group at a time'), ph(p, 0.72, 0.8));
    legend(c);
  }

  W5.register('equiv', {canvas: 'cvs-equiv', steps: STEPS, draw(c, s) { [s1, s2, s3, s4, s5][s.n - 1](c, s.p, s.u); }});
})();
