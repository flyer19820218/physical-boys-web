/* hs_chem_23：鉛蓄電池，放電與充電（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, TAU, ph, clamp, lerp, rgba, fade, fitText, line, vec, dot, ball, electron, box, chip, wire, along, flow, bulb, source, plate, frame, mount} = C23;
  const PB = '#8f9ca6', PO = '#8a4632', WH = '#f3f5ef', OX = '#ff9a9a', INK = '#0d201a';
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };

  /* 正負號小球：橘＝H⁺、粉紅＝SO₄²⁻ */
  function sign(c, x, z, plus) {
    dot(c, x, z, plus ? o : k, 10);
    line(c, x - 5, z, x + 5, z, INK, 2.8); if (plus) line(c, x, z - 5, x, z + 5, INK, 2.8);
  }
  /* 白色 PbSO₄：q 0→1 越長越多、越厚 */
  function coat(c, x0, x1, z0, z1, q, seed, n = 150) {
    for (let i = 0; i < n; i++) {
      const s = clamp((q - rnd(i + seed) * 0.8) / 0.2);
      if (!s) continue;
      const e = i % 3, x = e === 0 ? x0 : e === 1 ? x1 : lerp(x0, x1, rnd(i + seed + 300));
      dot(c, x, lerp(z0, z1, rnd(i + seed + 600)), ['#ffffff', '#e4e9e2', WH, '#d3dbd4'][i % 4], s * (3.5 + 4 * rnd(i + seed + 900)));
    }
  }

  /* ── 一格鉛蓄電池：左 Pb、右 PbO₂，中間多孔隔板；q 是兩板 PbSO₄ 的量 ── */
  const TOP = 212, BOT = 428;
  function cell(c, {cx, sp = 120, wd = 340, q = 0, drop = 1, sep = 1, al = 0.34}) {
    const dz = -120 * (1 - drop), L = cx - sp, R = cx + sp;
    const body = () => {
      fade(c, sep, () => {
        box(c, cx - 7, 290, 14, BOT - 290 + 8, '#dfe7e4', '#5d7a72', 3, 1.5);
        for (let i = 0; i < 10; i++) dot(c, cx + (i % 2 ? 3 : -3), 299 + i * 14, INK, 2.2);
      });
      plate(c, L - 17, TOP + dz, 34, BOT - TOP, PB);
      plate(c, R - 17, TOP + dz, 34, BOT - TOP, PO);
      coat(c, L - 17, L + 17, 286, BOT - 4, q, 1); coat(c, R - 17, R + 17, 286, BOT - 4, q, 2000);
    };
    fade(c, clamp(drop * 4), body);
    ChemGlass.beaker(c, {x: cx, y: 450, w: wd, h: 176, level: 0.82, col: '168,206,222', colA: al, ticks: false, spout: false, inner: () => fade(c, clamp(drop * 4) * 0.8, body)});
  }
  const path = (cx, sp = 120, top = 105) => [[cx - sp, 410], [cx - sp, top], [cx + sp, top], [cx + sp, 410]];
  /* 離子移動：dir 1 放電（SO₄²⁻ 往兩板、H⁺ 往 PbO₂ 板）；-1 充電（全部倒過來） */
  function ions(c, u, cx, dir, sp = 120) {
    for (let i = 0; i < 3; i++) {
      const Q = (u * 0.2 + i / 3) % 1, q = dir > 0 ? Q : 1 - Q, a = Math.min(1, Q / 0.12, (1 - Q) / 0.12), z = 322 + i * 40;
      fade(c, a, () => {
        sign(c, lerp(cx - 24, cx - sp + 32, q), z, false);
        sign(c, lerp(cx + 24, cx + sp - 32, q), z, false);
        sign(c, lerp(cx - sp + 32, cx + sp - 32, q), z + 20, true);
      });
    }
  }
  const names = (c, cx, sp = 120) => {
    fitText(c, 'Pb (−)', cx - sp + 16, 172, 24, w, 90, 'left');
    fitText(c, 'PbO₂ (+)', cx + sp - 16, 172, 24, w, 110, 'right');
  };
  /* 電路旁的電子方向；dir 1：左上右下 */
  function eDir(c, cx, dir) {
    const l = cx - 145, r = cx + 145;
    dir > 0 ? vec(c, l, 192, l, 128, b, 5) : vec(c, l, 128, l, 192, b, 5);
    dir > 0 ? vec(c, r, 128, r, 192, b, 5) : vec(c, r, 192, r, 128, b, 5);
    fitText(c, 'e⁻', l - 22, 160, 26, b, 40); fitText(c, 'e⁻', r + 22, 160, 26, b, 40);
  }
  function discharge(c, u, cx, q, on = 1, al) {
    wire(c, [[cx - 120, 216], [cx - 120, 105], [cx + 120, 105], [cx + 120, 216]]);
    cell(c, {cx, q, al});
    ions(c, u, cx, 1);
    flow(c, path(cx), u, 13, 0.09);
    bulb(c, cx, 105, on);
    names(c, cx); eDir(c, cx, 1);
  }
  /* 放大框＋從極板拉出來的虛線 */
  function zoom(c, x, wd, bg, from, body) {
    const right = from > x + wd, X = right ? x + wd : x;
    c.save(); c.strokeStyle = y; c.lineWidth = 3; c.beginPath(); c.arc(from, 360, 26, 0, TAU); c.stroke(); c.restore();
    [[336, 94], [384, 320]].forEach(([a, z]) => line(c, from + (right ? -10 : 10), a, X, z, rgba(y, 0.6), 2, true));
    c.save(); W5.rr(c, x, 80, wd, 254, 14); c.fillStyle = bg; c.fill(); c.clip(); body(); c.restore();
    box(c, x, 80, wd, 254, y, null, 14, 2.5);
  }
  const lump = (c, x, z, s) => {
    [[-30, 6, 22], [30, 4, 22], [-12, -12, 24], [14, -11, 23], [2, 12, 26]].forEach(([a, e, r], i) => dot(c, x + a * s, z + e * s, i % 2 ? '#e4e9e2' : WH, r * s));
    fitText(c, 'PbSO₄', x, z + 1, 24, INK, 96);
  };

  /* 1. 兩片板一缸酸 */
  function s1(c, p, u) {
    const cx = 290, drop = ph(p, 0.03, 0.17), sep = ph(p, 0.2, 0.28), m = ph(p, 0.36, 0.44);
    fade(c, m, () => wire(c, [[190, 216], [190, 105], [390, 105], [390, 216]]));
    cell(c, {cx, sp: 100, wd: 330, drop, sep});
    /* 離子在原地晃動，還沒有反應 */
    [[238, 326, 1], [342, 324, 0], [246, 364, 0], [334, 364, 1], [236, 404, 1], [344, 402, 1]].forEach(([x, z, s], i) =>
      fade(c, ph(p, 0.14, 0.22), () => sign(c, x + 9 * Math.sin(u * 1.3 + i * 2), z + 8 * Math.cos(u * 1.1 + i * 1.7), !!s)));
    fade(c, m, () => {
      box(c, 230, 76, 120, 58, y, '#0b1a15', 10, 3);
      fitText(c, tr('約 2 V', '≈ 2 V'), 290, 106, 28, y, 110);
    });
    fade(c, ph(p, 0.12, 0.2), () => {
      [tr('Pb 板', 'Pb plate'), tr('負極', 'Negative'), tr('（陽極）', '(anode)')].forEach((s, i) => fitText(c, s, 62, 250 + i * 32, 24, i ? w : PB, 108));
      line(c, 120, 282, 170, 282, rgba(w, 0.65), 2);
      [tr('PbO₂ 板', 'PbO₂ plate'), tr('正極', 'Positive'), tr('（陰極）', '(cathode)')].forEach((s, i) => fitText(c, s, 524, 250 + i * 32, 24, i ? w : '#e08a6c', 120));
      line(c, 410, 282, 464, 282, rgba(w, 0.65), 2);
    });
    fade(c, sep, () => {
      fitText(c, tr('多孔隔板', 'Porous separator'), 290, 172, 22, w, 178);
      line(c, 290, 188, 290, 286, rgba(w, 0.65), 2);
    });
    fade(c, ph(p, 0.2, 0.28), () => {
      line(c, 424, 392, 464, 392, rgba(w, 0.65), 2);
      fitText(c, 'H₂SO₄', 524, 392, 24, w, 110); fitText(c, tr('約 30～38%', '30–38%'), 526, 424, 22, w, 124);
    });
    fade(c, ph(p, 0.24, 0.32), () => {
      sign(c, 24, 388, true); fitText(c, 'H⁺', 44, 388, 22, w, 70, 'left');
      sign(c, 24, 422, false); fitText(c, 'SO₄²⁻', 44, 422, 22, w, 78, 'left');
    });
    /* 汽車電瓶：六格串聯 */
    const X0 = 616, CW = 51, cells = clamp((p - 0.5) / 0.24) * 6;
    fade(c, ph(p, 0.44, 0.52), () => {
      const T = [[X0 + 14, 262], [X0 + 14, 128], [X0 + 6 * CW - 14, 128], [X0 + 6 * CW - 14, 262]], on = ph(p, 0.75, 0.8);
      wire(c, T); if (on > 0.5) flow(c, T, u, 9, 0.1);
      bulb(c, X0 + 3 * CW, 128, on);
      fitText(c, tr('汽車電瓶：六格串聯', 'Car battery: 6 in series'), X0 + 3 * CW, 196, 24, w, 262);
      box(c, X0 - 8, 246, 6 * CW + 16, 146, '#c9d6d0', '#1b2f38', 10, 3);
      for (let i = 0; i < 6; i++) {
        const x = X0 + i * CW, lit = clamp(cells - i);
        box(c, x + 3, 272, CW - 6, 112, lit > 0.5 ? y : rgba(d, 0.7), W5.mix('#24424a', '#5f8a96', lit), 5, 2);
        plate(c, x + 9, 262, 10, 82, PB); plate(c, x + CW - 19, 262, 10, 82, PO);
        if (i < 5) box(c, x + CW - 16, 256, 32, 9, null, '#c9d6d0', 3);
        fade(c, lit, () => fitText(c, String((i + 1) * 2), x + CW / 2, 366, 24, y, 40));
      }
      fitText(c, '−', X0 + 38, 232, 28, b, 30); fitText(c, '+', X0 + 6 * CW - 38, 232, 28, o, 30);
    });
    fade(c, ph(p, 0.74, 0.82), () => fitText(c, tr('6 × 2 V ＝ 約 12 V', '6 × 2 V ≈ 12 V'), X0 + 3 * CW, 426, 28, y, 310));
    frame(c, tr('兩片極板，泡在同一缸硫酸裡', 'Two plates in the same sulfuric acid'),
      tr('一格約 2 V，六格串聯就是約 12 V 的汽車電瓶', 'About 2 V per cell; six in series give about 12 V'), ph(p, 0.78, 0.86));
  }

  /* 2. 負極：Pb 變 PbSO₄ */
  const ROWS = [128, 207, 286];
  function s2(c, p, u) {
    const cx = 735;
    discharge(c, u, cx, 0.35 * ph(p, 0.1, 0.9));
    zoom(c, 35, 470, '#1d4650', cx - 120, () => {
      c.fillStyle = W5.mix(PB, '#0b1a15', 0.55); c.fillRect(35, 80, 88, 254);
      for (let i = 0; i < 5; i++) ball(c, 100, 88 + i * 59.5, 28, W5.mix(PB, '#0b1a15', 0.25).replace(/rgb\((\d+),(\d+),(\d+)\)/, (_, r, e, f) => '#' + [r, e, f].map(v => (+v).toString(16).padStart(2, '0')).join('')), '');
      line(c, 55, 334, 55, 80, rgba(b, 0.35), 24);
      ROWS.forEach((z, i) => {
        const a = 0.08 + i * 0.17, come = ph(p, a, a + 0.13), out = clamp((p - a - 0.1) / 0.16), join = ph(p, a + 0.13, a + 0.18);
        const px = 158, sx = lerp(400 - (i % 2) * 40, 236, come), bob = (1 - come) * 6;
        fade(c, 1 - 2 * join, () => {
          ball(c, px, z, 32, PB, out > 0.05 ? 'Pb²⁺' : 'Pb', out > 0.05 ? 23 : 26);
          ball(c, lerp(sx, 212, join), z + bob * Math.sin(u * 1.8 + i), 38, k, 'SO₄²⁻', 23);
        });
        fade(c, 2 * join - 1, () => lump(c, 178, z, 1.05));
        if (out > 0 && out < 1) [0, 0.1].forEach(f => {
          const P = along([[132, z], [55, z], [55, 60]], clamp(out * 1.12 - f)); electron(c, P[0], P[1], 11);
        });
      });
      /* H⁺ 往另一板走 */
      fade(c, ph(p, 0.6, 0.68), () => {
        fitText(c, tr('H⁺ 往正極游過去', 'H⁺ drifts to (+)'), 372, 207, 22, w, 240);
        [150, 264].forEach((z, i) => { const q = (u * 0.22 + i * 0.5) % 1; fade(c, Math.min(1, q / 0.15, (1 - q) / 0.12), () => ball(c, lerp(280, 484, q), z, 20, o, 'H⁺', 22)); });
      });
    });
    fade(c, ph(p, 0.2, 0.28), () => fitText(c, 'Pb + SO₄²⁻ → PbSO₄ + 2e⁻', 270, 372, 30, w, 470));
    fade(c, ph(p, 0.32, 0.4), () => fitText(c, tr('氧化：Pb 交出 2 個電子，走外電路', 'Oxidation: Pb gives 2 electrons'), 270, 417, 24, o, 470));
    frame(c, tr('負極放電：鉛板長出白色硫酸鉛', 'Negative plate: white lead sulfate grows'),
      tr('PbSO₄ 難溶，黏在板上，所以負極板變重', 'Insoluble PbSO₄ stays on the plate, so it gets heavier'), ph(p, 0.68, 0.78));
  }

  /* 3. 正極：PbO₂ 變 PbSO₄ */
  function s3(c, p, u) {
    const cx = 225;
    discharge(c, u, cx, lerp(0.35, 0.65, ph(p, 0.1, 0.9)));
    const e = clamp((p - 0.06) / 0.17), red = e >= 0.95, h = ph(p, 0.24, 0.38), go = ph(p, 0.42, 0.58), s = ph(p, 0.5, 0.64), join = ph(p, 0.64, 0.7);
    zoom(c, 455, 470, '#1d4650', cx + 120, () => {
      c.fillStyle = W5.mix(PO, '#0b1a15', 0.35); c.fillRect(838, 80, 88, 254);
      for (let i = 0; i < 70; i++) dot(c, 842 + rnd(i) * 80, 80 + rnd(i + 90) * 254, i % 2 ? PO : '#6b3123', 5 + 5 * rnd(i + 40));
      line(c, 905, 334, 905, 80, rgba(b, 0.35), 24);
      coat(c, 838, 850, 84, 330, 0.5 * ph(p, 0.3, 0.9), 77, 60);
      const PX = 806, Z = 207;
      /* 兩個 O 帶著 H⁺ 變成水離開 */
      [-1, 1].forEach((sd, i) => {
        const ox = lerp(772, 610, go), oz = lerp(Z + sd * 48, Z + sd * 76, go) + go * 4 * Math.sin(u * 1.7 + i);
        [-1, 1].forEach((v, j) => {
          const hx = ox - 30, hz = oz + v * 26, x0 = 510 + j * 46, z0 = Z + sd * (50 + j * 40);
          ball(c, lerp(x0, hx, h) + (1 - h) * 5 * Math.sin(u * 2 + i + j * 2), lerp(z0, hz, h), 19, o, h > 0.97 ? 'H' : 'H⁺', 22);
        });
        ball(c, ox, oz, 26, OX, 'O', 24);
        fade(c, ph(p, 0.56, 0.62), () => fitText(c, 'H₂O', ox + 60, oz, 26, w, 70));
      });
      fade(c, 1 - 2 * join, () => {
        fade(c, ph(p, 0.4, 0.47), () => ball(c, lerp(500, 736, s), Z, 38, k, 'SO₄²⁻', 23));
        ball(c, PX, Z, 34, red ? PB : '#c0705a', red ? 'Pb²⁺' : 'Pb⁴⁺', 23);
      });
      fade(c, 2 * join - 1, () => lump(c, 786, Z, 1.15));
      if (e > 0 && e < 1) [0, 0.1].forEach(f => { const P = along([[905, 60], [905, Z], [838, Z]], clamp(e * 1.12 - f)); electron(c, P[0], P[1], 11); });
    });
    fade(c, ph(p, 0.2, 0.28), () => fitText(c, 'PbO₂ + 4H⁺ + SO₄²⁻ + 2e⁻ → PbSO₄ + 2H₂O', 690, 372, 26, w, 474));
    fade(c, ph(p, 0.32, 0.4), () => fitText(c, tr('還原：得到 2 個電子，Pb 由 +4 變 +2', 'Reduction: Pb goes from +4 to +2'), 690, 417, 24, g, 470));
    frame(c, tr('正極放電：二氧化鉛也長出白色硫酸鉛', 'Positive plate: lead sulfate grows here too'),
      tr('正極板也變重，還生出水', 'The positive plate also gets heavier, and water forms'), ph(p, 0.7, 0.8));
  }

  /* 浮沉比重計：den 1.28 → 1.12；密度越小沉越深 */
  function hydrometer(c, cx, den, u) {
    const low = (1.28 - den) / 0.16;
    const float = () => {
      const z = 219 + low * 62 + 1.5 * Math.sin(u * 2);   /* 綠色帶頂端的位置，桿頂在它上方 */
      box(c, cx - 9, z - 78, 18, 128, '#ffffff', '#eef4f1', 6, 1.5);
      c.fillStyle = '#ff9a9a'; c.fillRect(cx - 8, z - 72, 16, 34);
      c.fillStyle = y; c.fillRect(cx - 8, z - 38, 16, 34);
      c.fillStyle = g; c.fillRect(cx - 8, z - 4, 16, 34);
      for (let i = 0; i <= 10; i++) line(c, cx - 8, z - 72 + i * 10, cx + (i % 2 ? -1 : 4), z - 72 + i * 10, INK, 1.8);
      c.beginPath(); c.ellipse(cx, z + 84, 21, 44, 0, 0, TAU); c.fillStyle = '#cfe6ee'; c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke();
      for (let i = 0; i < 16; i++) dot(c, cx - 12 + (i % 5) * 6, z + 118 - Math.floor(i / 5) * 6, '#5b6972', 3.6);
    };
    float();
    ChemGlass.beaker(c, {x: cx, y: 450, w: 84, h: 266, level: 0.86, col: '168,206,222', colA: 0.34, ticks: false, spout: false, inner: () => fade(c, 0.8, float)});
  }
  /* 電量：電池符號 */
  function gauge(c, x, z, q) {
    box(c, x, z - 19, 150, 38, w, '#0b1a15', 7, 3); box(c, x + 152, z - 8, 8, 16, null, w, 2);
    c.fillStyle = q > 0.5 ? g : q > 0.25 ? y : '#ff9a9a'; c.fillRect(x + 6, z - 13, 138 * clamp(q), 26);
  }

  /* 4. 硫酸變稀 */
  function s4(c, p, u) {
    const q = ph(p, 0.16, 0.76), den = lerp(1.28, 1.12, q), X = 600;
    discharge(c, u, 225, lerp(0.65, 1, q), lerp(1, 0.55, q), lerp(0.34, 0.2, q));
    fitText(c, 'Pb + PbO₂ + 2H₂SO₄ → 2PbSO₄ + 2H₂O', 690, 92, 27, w, 474);
    fade(c, ph(p, 0.08, 0.16), () => {
      hydrometer(c, 505, den, u);
      fitText(c, tr('比重計', 'Hydrometer'), 505, 124, 22, w, 126);
      fitText(c, tr('密度', 'Density'), X, 146, 24, w, 90, 'left');
      fitText(c, den.toFixed(2) + ' g/cm³', X + 100, 146, 28, y, 220, 'left');
      fitText(c, tr('電量', 'Charge'), X, 196, 24, w, 90, 'left');
      gauge(c, X + 100, 196, 1 - 0.85 * q);
    });
    fade(c, ph(p, 0.3, 0.38), () => fitText(c, tr('每通過 2 mol 電子', 'Per 2 mol of electrons'), X, 250, 24, d, 320, 'left'));
    [[tr('負極板', 'Negative plate'), '+96 g', PB], [tr('正極板', 'Positive plate'), '+64 g', PO], ['H₂SO₄', '−2 mol', k], ['H₂O', '+2 mol', b]].forEach(([a, v, col], i) =>
      fade(c, ph(p, 0.38 + i * 0.09, 0.45 + i * 0.09), () => {
        const z = 292 + i * 43;
        box(c, X, z - 18, 322, 36, col, '#13352e', 8, 2);
        fitText(c, a, X + 16, z + 1, 24, w, 180, 'left'); fitText(c, v, X + 306, z + 1, 26, y, 110, 'right');
      }));
    frame(c, tr('全反應：硫酸被用掉，水變多', 'Overall: acid is used up, water forms'),
      tr('密度下降，比重計沉得更深；量密度就知道剩多少電', 'Density falls and the hydrometer sinks: it shows the charge left'), ph(p, 0.74, 0.84));
  }

  /* 5. 充電 */
  function s5(c, p, u) {
    const cx = 225, on = ph(p, 0.12, 0.18), q = ph(p, 0.2, 0.82), X = 455;
    wire(c, [[cx - 120, 216], [cx - 120, 105], [cx + 120, 105], [cx + 120, 216]]);
    cell(c, {cx, q: 1 - q, al: lerp(0.2, 0.34, q)});
    fade(c, on, () => { ions(c, u, cx, -1); flow(c, path(cx).reverse(), u, 13, 0.09); eDir(c, cx, -1); });
    source(c, cx, 105, false, tr('直流電源', 'DC'), 172, 56);
    names(c, cx);
    fitText(c, '2PbSO₄ + 2H₂O → Pb + PbO₂ + 2H₂SO₄', 690, 92, 27, w, 474);
    const card = (z, a, col, h1, eq, h2, sw, A) => fade(c, a, () => {
      box(c, 440, z, 494, 116, col, '#13352e', 12, 2.5);
      plate(c, 450, z + 14, 18, 88, A); coat(c, 451, 467, z + 18, z + 98, 1 - q, sw, 80);
      fitText(c, h1, 480, z + 24, 24, col, 440, 'left');
      fitText(c, eq, 480, z + 59, 24, w, 446, 'left');
      fitText(c, h2, 480, z + 93, 22, d, 440, 'left');
    });
    card(122, ph(p, 0.22, 0.3), g, tr('Pb 側接電源負極：還原', 'Pb side to supply (−): reduction'), 'PbSO₄ + 2e⁻ → Pb + SO₄²⁻', tr('得到電子，變回灰色的 Pb', 'Gains electrons: gray Pb returns'), 31, PB);
    card(250, ph(p, 0.38, 0.46), o, tr('PbO₂ 側接電源正極：氧化', 'PbO₂ side to supply (+): oxidation'), 'PbSO₄ + 2H₂O → PbO₂ + 4H⁺ + SO₄²⁻ + 2e⁻', tr('失去電子，變回紅褐色的 PbO₂', 'Loses electrons: red-brown PbO₂ returns'), 3100, PO);
    fade(c, ph(p, 0.52, 0.6), () => {
      fitText(c, tr('電量', 'Charge'), X, 412, 24, w, 84, 'left'); gauge(c, X + 97, 412, 0.15 + 0.85 * q);
      fitText(c, tr('密度', 'Density'), X + 272, 395, 24, w, 90, 'left');
      fitText(c, lerp(1.12, 1.28, q).toFixed(2) + ' g/cm³', X + 272, 429, 26, y, 190, 'left');
    });
    frame(c, tr('充電：外加直流電源，反應倒著走', 'Charging: a DC supply runs the reaction backwards'),
      tr('正接正、負接負；可以反覆充放電，是二次電池', '(+) to (+), (−) to (−). Rechargeable: a secondary cell'), ph(p, 0.74, 0.84));
  }

  const S = [s1, s2, s3, s4, s5];
  mount('lead', (c, {n, p, u}) => S[n - 1](c, p, u), [11, 11, 11, 11, 11]);
})();
