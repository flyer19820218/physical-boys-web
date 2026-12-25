/* hs_chem_22：金屬置換與活性序（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, TAU, ph, clamp, lerp, rgba, fade, fitText, line, vec, circ, electron, box, chip, frame, mount} = C22;
  const ZN = '#9fb4c0', CU = '#d57f55', CUI = '#5c9df0', AG = '#e9edf2', CUD = '#9c4a2e', INK = '#0d201a';
  const SOL = '#1d4a4a';
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const mixC = (A, B, q) => A.map((v, i) => Math.round(lerp(v, B[i], q))).join(',');
  const BLUE = [40, 120, 230], PALE = [168, 206, 228], CLEAR = [196, 220, 228];

  /* 先墊一層不透明底，球後面的背景交界才不會透出來 */
  const ball = (c, x, z, r, col, label, size) => {
    C22.dot(c, x, z, W5.mix(col, '#0b1a15', 0.45), r);
    C22.ball(c, x, z, r, col, label, size);
  };
  const bez = (A, K, B, q) => [0, 1].map(i => (1 - q) * (1 - q) * A[i] + 2 * q * (1 - q) * K[i] + q * q * B[i]);
  function fly(c, A, K, B, q) {
    if (q > 0 && q < 1) for (let i = 1; i <= 7; i++) {
      const P = bez(A, K, B, Math.max(0, q - i * 0.022));
      c.beginPath(); c.arc(P[0], P[1], 8 - i * 0.8, 0, TAU); c.fillStyle = rgba(b, 0.34 - i * 0.04); c.fill();
    }
    const P = bez(A, K, B, q);
    electron(c, P[0], P[1], 10);
  }

  /* ── 燒杯實驗：玻璃棒橫放在杯口，用細線吊著金屬片 ── */
  const BX = 215, BASE = 450, SW = 60, SL = 155, SURF = 416 - 196 * 0.72;
  function strip(c, off, col, deco) {
    const x = BX - SW / 2, z = 240 + off;
    [-16, 16].forEach(i => line(c, BX + i, 206 + off, BX + i, z + 8, rgba(w, 0.75), 1.6));
    c.save();
    c.beginPath(); c.moveTo(x + SW, z); c.lineTo(x + SW + 7, z - 5); c.lineTo(x + SW + 7, z + SL - 5); c.lineTo(x + SW, z + SL); c.closePath();
    c.fillStyle = W5.mix(col, '#0b1a15', 0.45); c.fill();
    c.beginPath(); c.moveTo(x, z); c.lineTo(x + 7, z - 5); c.lineTo(x + SW + 7, z - 5); c.lineTo(x + SW, z); c.closePath();
    c.fillStyle = W5.mix(col, '#ffffff', 0.4); c.fill();
    const gr = c.createLinearGradient(x, 0, x + SW, 0);
    gr.addColorStop(0, W5.mix(col, '#0b1a15', 0.2)); gr.addColorStop(0.35, W5.mix(col, '#ffffff', 0.35)); gr.addColorStop(1, W5.mix(col, '#0b1a15', 0.15));
    c.fillStyle = gr; c.fillRect(x, z, SW, SL);
    c.restore();
    if (deco) deco();
  }
  function lab(c, dip, col, liq, liqA, deco) {
    const off = -128 * (1 - dip);
    strip(c, off, col, deco);
    ChemGlass.beaker(c, {x: BX, y: BASE, w: 230, h: 210, level: 0.72, col: liq, colA: liqA, ticks: false,
      inner: () => fade(c, 0.72, () => strip(c, off, col, deco))});
    const z = 206 + off;
    line(c, 62, z, 368, z, '#b9dbe4', 9); line(c, 62, z - 2, 368, z - 2, '#f2fbff', 2.5);
    return off;
  }
  function tag(c, s1, s2, z, X) {
    line(c, 374, z, X, z, rgba(w, 0.7), 2);
    fitText(c, s1, 380, z - (s2 ? 14 : 0), 22, w, 96, 'left');
    if (s2) fitText(c, s2, 380, z + 15, 22, d, 96, 'left');
  }
  /* 紅褐色、鬆鬆的銅：從液面以下的鋅片表面長出來 */
  function copperCoat(c, q) {
    if (q <= 0) return;
    const z0 = SURF + 6, H = 395 - z0;
    c.save();
    for (let i = 0; i < 230; i++) {
      const start = rnd(i) * 0.7, s = clamp((q - start) / 0.3);
      if (!s) continue;
      const edge = i % 3 === 0, sd = i % 2 ? 1 : -1;
      const x = edge ? BX + sd * (SW / 2 + 1 + 4 * rnd(i + 500)) : BX + (rnd(i + 300) - 0.5) * SW;
      const z = z0 + rnd(i + 700) * (H + 3);
      c.beginPath(); c.arc(x, z, s * (4 + 4 * rnd(i + 900)), 0, TAU);
      c.fillStyle = ['#8a3f27', CUD, '#b05a39', '#7c3823'][i % 4]; c.fill();
    }
    c.restore();
  }
  /* 銀色針狀結晶：主枝往外、兩側有小分枝 */
  function silver(c, q) {
    if (q <= 0) return;
    c.save(); c.lineCap = 'round';
    for (let i = 0; i < 66; i++) {
      const s = clamp((q - rnd(i) * 0.45) / 0.55);
      if (!s) continue;
      const face = i % 3 === 0, sd = i % 2 ? 1 : -1;
      const x = face ? BX + (rnd(i + 40) - 0.5) * SW : BX + sd * SW / 2, z = SURF + 12 + rnd(i + 80) * (386 - SURF - 12);
      const a = (sd > 0 ? 0 : Math.PI) + (rnd(i + 120) - 0.5) * 1.5, L = s * (face ? 20 : 24 + 32 * rnd(i + 160));
      const C = Math.cos(a), S = Math.sin(a), col = i % 4 ? '#dfe5ea' : '#ffffff';
      line(c, x, z, x + L * C, z + L * S, col, 2.6);
      [0.35, 0.6, 0.82].forEach((f, j) => [-1, 1].forEach(v => {
        const l = L * 0.3 * (1.1 - f * 0.6), A = a + v * 0.85;
        line(c, x + L * f * C, z + L * f * S, x + L * f * C + l * Math.cos(A), z + L * f * S + l * Math.sin(A), j % 2 ? '#aeb9c2' : col, 1.7);
      }));
    }
    c.restore();
  }

  /* 1. 鋅片＋硫酸銅 */
  function s1(c, p) {
    const dip = ph(p, 0.04, 0.2), q = clamp((p - 0.22) / 0.56);
    const liq = mixC(BLUE, PALE, q * 0.92);
    const off = lab(c, dip, ZN, liq, lerp(0.62, 0.26, q), () => copperCoat(c, q));
    tag(c, tr('鋅片', 'Zn strip'), '', 268 + off, BX + SW / 2 + 9);
    tag(c, 'CuSO₄', tr('溶液', 'solution'), 380, 312);
    const X = 705;
    fitText(c, 'Zn + Cu²⁺ → Zn²⁺ + Cu', X, 106, 32, w, 440);
    fitText(c, tr('溶液裡的金屬離子', 'Metal ions in the solution'), X, 158, 24, d, 440);
    [3, 0, 4, 1, 5, 2].forEach((ord, i) => {
      const s = ord > 4 ? 0 : ph(q, ord * 0.19 + 0.02, ord * 0.19 + 0.16), zn = s > 0.5;
      ball(c, 540 + i * 66, 210, 28 + 4 * Math.sin(Math.PI * s), zn ? ZN : CUI, zn ? 'Zn²⁺' : 'Cu²⁺', 22);
    });
    fade(c, ph(p, 0.5, 0.6), () => fitText(c, tr('Cu²⁺ 變少，Zn²⁺ 變多', 'Cu²⁺ decreases, Zn²⁺ increases'), X, 262, 24, y, 440));
    const row = (z, name, c0, c1, n0, n1, i0, i1) => {
      fitText(c, name, 500, z, 24, w, 120, 'left');
      box(c, 620, z - 23, 116, 46, w, c0, 8, 1.5); fitText(c, n0, 678, z + 1, 22, i0, 108);
      vec(c, 746, z, 784, z, d, 4);
      box(c, 794, z - 23, 126, 46, w, c1, 8, 1.5);
      fade(c, ph(p, 0.6, 0.7), () => fitText(c, n1, 857, z + 1, 22, i1, 118));
    };
    row(325, tr('溶液', 'Solution'), 'rgb(' + BLUE.join(',') + ')', 'rgb(' + liq + ')', tr('藍色', 'Blue'), tr('漸淡', 'Paler'), '#ffffff', INK);
    row(385, tr('鋅片表面', 'Surface'), ZN, W5.mix(ZN, CUD, q), tr('銀灰', 'Gray'), tr('紅褐色銅', 'Red-brown'), INK, '#ffffff');
    fade(c, ph(p, 0.7, 0.8), () => fitText(c, tr('SO₄²⁻ 前後不變，不參與反應', 'SO₄²⁻ stays unchanged (spectator)'), X, 435, 22, d, 440));
    frame(c, tr('鋅片放進硫酸銅溶液', 'Zinc strip in copper(II) sulfate'),
      tr('銅析出在鋅片上，溶液的藍色變淡', 'Copper forms on the zinc; the blue fades'), ph(p, 0.7, 0.8));
  }

  /* 2. 放大鋅片表面 */
  function s2(c, p, u) {
    const come = ph(p, 0.06, 0.24), e1 = ph(p, 0.28, 0.44), e2 = ph(p, 0.34, 0.5), leave = ph(p, 0.54, 0.72);
    const done = e2 >= 0.97, R = 32, Z = 372, ZX = 342, CXx = 512, CZ = Z - 59;
    c.save(); W5.rr(c, 35, 78, 890, 374, 14); c.fillStyle = '#1c4668'; c.fill(); c.clip();
    c.fillStyle = '#26383d'; c.fillRect(35, Z, 890, 90);
    for (let i = -1; i < 14; i++) ball(c, 104 + i * 68, Z + 59, R, ZN, 'Zn', 24);
    for (let i = 0; i < 13; i++) if (i !== 4) ball(c, 70 + i * 68, Z, R, ZN, 'Zn', 24);
    c.restore();
    box(c, 35, 78, 890, 374, rgba(d, 0.5), null, 14, 2);
    fade(c, leave, () => circ(c, ZX, Z, R - 2, rgba(w, 0.6), 2, true));
    /* 遠處的其他 Cu²⁺ */
    [[868, 262, 0], [690, 250, 2]].forEach(([x, z, f]) => ball(c, x + 5 * Math.sin(u + f), z + 4 * Math.cos(u * 1.2 + f), 29, CUI, 'Cu²⁺', 22));
    const zp = [lerp(ZX, 100, ph(leave, 0.3, 1)), lerp(Z, 262, ph(leave, 0, 0.5))];
    ball(c, zp[0], zp[1], lerp(R, 29, e2), ZN, done ? 'Zn²⁺' : 'Zn', done ? 22 : 24);
    ball(c, CXx + (1 - come) * 3 * Math.sin(u * 2), lerp(140, CZ, come), lerp(29, 32, e2), done ? CU : CUI, done ? 'Cu' : 'Cu²⁺', done ? 26 : 22);
    fade(c, ph(p, 0.02, 0.08) * (1 - ph(p, 0.5, 0.55)), () => {
      const T = [[CXx - 24, CZ + 22], [CXx - 33, CZ + 2]];
      fly(c, [ZX + 14, Z - 34], [430, 390], T[0], e1);
      fly(c, [ZX - 14, Z - 34], [420, 270], T[1], e2);
    });
    fade(c, ph(p, 0.26, 0.32) * (1 - ph(p, 0.54, 0.6)), () => fitText(c, tr('2 個電子', '2 electrons'), 394, 270, 24, y, 170));
    fade(c, ph(p, 0.5, 0.58), () => {
      chip(c, tr('Zn＝還原劑', 'Zn = reducing agent'), 220, 112, o, 26);
      fitText(c, tr('失去電子，被氧化', 'Loses electrons: oxidized'), 220, 155, 24, w, 350);
      fitText(c, 'Zn → Zn²⁺ + 2e⁻', 220, 192, 26, o, 350);
    });
    fade(c, ph(p, 0.6, 0.68), () => {
      chip(c, tr('Cu²⁺＝氧化劑', 'Cu²⁺ = oxidizing agent'), 735, 112, g, 26);
      fitText(c, tr('得到電子，被還原', 'Gains electrons: reduced'), 735, 155, 24, w, 350);
      fitText(c, 'Cu²⁺ + 2e⁻ → Cu', 735, 192, 26, g, 350);
    });
    fade(c, ph(p, 0.72, 0.8), () => {
      fitText(c, tr('進入溶液', 'Enters solution'), 142, 262, 24, w, 220, 'left');
      fitText(c, tr('留在表面', 'Stays on the surface'), 556, 312, 24, w, 260, 'left');
    });
    frame(c, tr('放大鋅片表面：電子搬家', 'Zoom in on the zinc: electrons move'),
      tr('還原劑交出電子，氧化劑收下電子', 'Reducing agent gives electrons; oxidizing agent takes them'), ph(p, 0.72, 0.82));
  }

  /* 右側放大框：左邊一排銅原子 */
  const PX = 490, PZ = 80, PW = 435, PH = 268;
  function zoomBox(c, bg, body) {
    line(c, BX + SW / 2 + 7, 318, PX, PZ + 14, rgba(y, 0.55), 2, true);
    line(c, BX + SW / 2 + 7, 344, PX, PZ + PH - 14, rgba(y, 0.55), 2, true);
    circ(c, BX + SW / 2, 331, 15, y, 2.5);
    c.save(); W5.rr(c, PX, PZ, PW, PH, 14); c.fillStyle = bg; c.fill(); c.clip();
    c.fillStyle = '#4a2c20'; c.fillRect(PX, PZ, 40, PH);
    body();
    c.restore();
    box(c, PX, PZ, PW, PH, y, null, 14, 2.5);
  }
  const CX = 528, CYS = [82, 148, 214, 280, 346];

  /* 3. 銅片＋硫酸鋅：沒反應 */
  function s3(c, p, u) {
    const dip = ph(p, 0.04, 0.18), show = ph(p, 0.2, 0.28);
    const off = lab(c, dip, CU, CLEAR.join(','), 0.2);
    tag(c, tr('銅片', 'Cu strip'), '', 262 + off, BX + SW / 2 + 9);
    tag(c, 'ZnSO₄', tr('溶液', 'solution'), 400, 312);
    fade(c, show, () => {
      zoomBox(c, SOL, () => {
        CYS.forEach(z => ball(c, CX, z, 32, CU, 'Cu', 24));
        [181, 247].forEach((z, i) => electron(c, CX + 32 + 2 * Math.sin(u * 3 + i), z + 2 * Math.cos(u * 2.6 + i), 9));
        /* 靠近、碰到、又退回去 */
        [[136, 0], [292, 1.7]].forEach(([z, f]) => {
          const near = 0.5 - 0.5 * Math.cos((u + f) * 1.7);
          ball(c, lerp(850, 594, near), z + 5 * Math.sin(u + f), 30, ZN, 'Zn²⁺', 22);
        });
        fade(c, ph(p, 0.4, 0.5), () => fitText(c, tr('靠近了，但拿不到電子', 'Close, but gets no electrons'), 752, 214, 24, y, 320));
      });
    });
    fade(c, ph(p, 0.52, 0.62), () => {
      fitText(c, tr('Cu + Zn²⁺ → 不反應', 'Cu + Zn²⁺ → no reaction'), 707, 382, 28, k, 430);
      fitText(c, tr('銅片沒變，溶液仍是無色', 'Strip unchanged; still colorless'), 707, 428, 24, w, 430);
    });
    frame(c, tr('反過來：銅片放進硫酸鋅溶液', 'Reverse it: copper strip in zinc sulfate'),
      tr('銅比鋅難失去電子，所以什麼都沒發生', 'Cu loses electrons less easily than Zn: nothing happens'), ph(p, 0.64, 0.74));
  }

  /* 4. 銅片＋硝酸銀 */
  function s4(c, p, u) {
    const dip = ph(p, 0.03, 0.15), q = clamp((p - 0.18) / 0.62), show = ph(p, 0.18, 0.25);
    const off = lab(c, dip, CU, mixC(CLEAR, [70, 145, 232], q), lerp(0.2, 0.5, q), () => silver(c, q));
    tag(c, tr('銅片', 'Cu strip'), '', 262 + off, BX + SW / 2 + 9);
    tag(c, 'AgNO₃', tr('溶液', 'solution'), 400, 312);
    const come = ph(p, 0.26, 0.4), e = ph(p, 0.42, 0.56), leave = ph(p, 0.58, 0.72), done = e >= 0.97;
    fade(c, show, () => {
      zoomBox(c, W5.mix(SOL, '#24568a', q), () => {
        CYS.forEach((z, i) => { if (i !== 2) ball(c, CX, z, 32, CU, 'Cu', 24); });
        fade(c, leave, () => circ(c, CX, 214, 30, rgba(w, 0.6), 2, true));
        ball(c, lerp(CX, 680, leave), 214, lerp(32, 29, e), done ? CUI : CU, done ? 'Cu²⁺' : 'Cu', done ? 22 : 24);
        [115, 313].forEach((z, i) => {
          const s = i ? 1 : -1;
          ball(c, lerp(800, CX + 57, come) + (1 - come) * 4 * Math.sin(u * 1.6 + i), z, 30, AG, done ? 'Ag' : 'Ag⁺', 24);
          fade(c, 1 - ph(p, 0.56, 0.6), () => fly(c, [CX + 33, 214 + s * 13], [CX + 80, 214 + s * 30], [CX + 60, z - s * 32], e));
          fade(c, ph(p, 0.4, 0.46) * (1 - ph(p, 0.58, 0.63)), () => fitText(c, tr('得到 1 個電子', 'Gains 1 electron'), 628, z, 24, y, 280, 'left'));
          fade(c, ph(p, 0.64, 0.7), () => fitText(c, tr('Ag 留在表面', 'Ag stays on the strip'), 628, z, 24, w, 280, 'left'));
        });
        fade(c, ph(p, 0.4, 0.46) * (1 - ph(p, 0.54, 0.58)), () => fitText(c, tr('Cu 失去 2 個電子', 'Cu loses 2 electrons'), 628, 214, 24, o, 280, 'left'));
        fade(c, ph(p, 0.72, 0.78), () => fitText(c, tr('進入溶液，變藍', 'Colors it blue'), 720, 214, 24, w, 196, 'left'));
      });
    });
    fade(c, ph(p, 0.6, 0.7), () => {
      fitText(c, 'Cu + 2Ag⁺ → Cu²⁺ + 2Ag', 707, 382, 30, w, 430);
      fitText(c, tr('1 個 Cu 要配 2 個 Ag⁺', 'One Cu needs two Ag⁺'), 707, 428, 26, g, 430);
    });
    frame(c, tr('銅片放進硝酸銀溶液', 'Copper strip in silver nitrate'),
      tr('長出銀色針狀結晶，溶液漸漸變藍', 'Silver needles grow; the solution slowly turns blue'), ph(p, 0.7, 0.8));
  }

  /* 5. 金屬活性序 */
  const ROW = [['K', 'Ca', 'Na', 'Mg', 'Al', 'Mn', 'Zn', 'Fe'], ['Sn', 'Pb', '(H₂)', 'Cu', 'Hg', 'Ag', 'Pt', 'Au']];
  const TX = i => 102 + i * 108, TZ = [165, 288], HI = {Zn: ZN, Cu: CU, Ag: AG};
  function s5(c, p, u) {
    fitText(c, tr('容易失去電子', 'Loses electrons easily'), 62, 104, 24, o, 330, 'left');
    fitText(c, tr('不易失去電子', 'Holds electrons tightly'), 898, 104, 24, d, 330, 'right');
    vec(c, 376, 104, 376 + 220 * ph(p, 0.02, 0.3), 104, y, 5);
    const lit = ph(p, 0.34, 0.42);
    ROW.forEach((R, r) => R.forEach((s, i) => {
      const t = 0.02 + (r * 8 + i) * 0.018, a = ph(p, t, t + 0.05), x = TX(i), z = TZ[r], h = HI[s];
      fade(c, a, () => {
        if (h) W5.glow(c, x, z, 62, h, 0.55 * lit * (0.85 + 0.15 * Math.sin(u * 3)));
        box(c, x - 38, z - 29, 76, 58, h && lit > 0.5 ? y : s === '(H₂)' ? rgba(d, 0.6) : d, h && lit > 0.5 ? h : '#13352e', 10, h && lit > 0.5 ? 4 : 2);
        fitText(c, s, x, z + 1, 30, h && lit > 0.5 ? INK : s === '(H₂)' ? d : w, 72);
        if (r * 8 + i < 15) fitText(c, '>', x + 54, z, 26, y, 30);
      });
    }));
    /* K、Ca、Na 會先和水反應 */
    fade(c, ph(p, 0.74, 0.82), () => {
      line(c, 64, 202, 356, 202, k, 3); line(c, 65, 202, 65, 196, k, 3); line(c, 355, 202, 355, 196, k, 3);
      fitText(c, tr('在水中會先和水反應', 'React with water first'), 210, 225, 24, k, 310);
    });
    fade(c, ph(p, 0.3, 0.38), () => fitText(c, tr('非金屬，作比較', 'Not a metal'), 290, 340, 22, d, 200));
    /* 電子由前面的金屬交給後面的離子 */
    const f1 = ph(p, 0.4, 0.54), f2 = ph(p, 0.56, 0.68);
    const arc = (A, K, B, q, col) => {
      if (q <= 0) return;
      c.save(); c.setLineDash([7, 6]); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(A[0], A[1]);
      for (let i = 1; i <= 24; i++) { const P = bez(A, K, B, q * i / 24); c.lineTo(P[0], P[1]); }
      c.stroke(); c.restore();
      if (q < 1) fly(c, A, K, B, q);
      else { const P = bez(A, K, B, 0.9); vec(c, P[0], P[1], B[0], B[1], col, 4); }
    };
    arc([TX(6), 198], [TX(6) - 60, 232], [TX(3) + 14, 255], f1, b);
    arc([TX(3) + 14, 321], [(TX(3) + TX(5)) / 2, 375], [TX(5) - 10, 321], f2, b);
    fade(c, ph(p, 0.5, 0.56), () => fitText(c, tr('電子', 'Electrons'), TX(5) - 60, 210, 22, b, 130));
    /* 前面三個實驗的結果 */
    [[190, 'Zn + Cu²⁺', tr('會反應', 'Reacts'), g, 0.5], [480, 'Cu + Ag⁺', tr('會反應', 'Reacts'), g, 0.64], [770, 'Cu + Zn²⁺', tr('不反應', 'No reaction'), k, 0.7]].forEach(([x, s, r, col, t]) =>
      fade(c, ph(p, t, t + 0.06), () => {
        box(c, x - 135, 371, 270, 76, col, '#13352e', 12, 2.5);
        fitText(c, s, x, 393, 26, w, 250); fitText(c, r, x, 426, 24, col, 250);
      }));
    frame(c, tr('金屬活性序：誰比較容易失去電子', 'Activity series: who loses electrons more easily'),
      tr('前面的金屬，能置換出後面金屬的離子', 'A metal can displace the ions of metals after it'), ph(p, 0.78, 0.86));
  }

  const S = [s1, s2, s3, s4, s5];
  mount('metal', (c, {n, p, u}) => S[n - 1](c, p, u), [11, 12, 10, 12, 12]);
})();
