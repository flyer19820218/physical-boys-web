/* hs_chem_10 動畫 1：百分率、莫耳濃度與 ppm（cvs-conc，960 × 540） */
(() => {
  'use strict';
  const {
    w, d, b, y, o, k, g, WATER, DARK,
    clamp, E, num, lerp, rgba, hash,
    txt, line, vec, dot, box, brace, fade, title, footer,
    surf, beaker, pour, cylinder, mount
  } = window.C10;

  const BLUE = '77,210,255', CLEAR = '150,205,225';

  /* 分式：上、線、下 */
  function frac(c, x, z, top, bot, colT, colB, wd, aT = 1, aB = 1) {
    txt(c, top, x, z - 28, 28, colT, {a: aT, max: wd});
    line(c, x - wd / 2, z, x + wd / 2, z, rgba(w, 0.85 * Math.max(aT, aB)), 3);
    txt(c, bot, x, z + 30, 28, colB, {a: aB, max: wd});
  }

  function water(c, x, z, s = 1) {
    dot(c, x - 11 * s, z + 9 * s, w, 7 * s);
    dot(c, x + 11 * s, z + 9 * s, w, 7 * s);
    W5.ball(c, x, z, 12 * s, '#ff8b7a');
  }
  function gem(c, x, z, s) {
    const p = [[-46, 6], [-22, -34], [26, -38], [48, -4], [22, 36], [-26, 34]].map(q => [x + q[0] * s, z + q[1] * s]);
    c.save();
    c.beginPath();
    p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
    c.closePath();
    const gr = c.createLinearGradient(x - 40 * s, z - 40 * s, x + 40 * s, z + 40 * s);
    gr.addColorStop(0, '#9fe6ff'); gr.addColorStop(0.5, '#4dc3f5'); gr.addColorStop(1, '#2789c4');
    c.fillStyle = gr; c.fill();
    c.strokeStyle = '#d5f4ff'; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
    c.restore();
  }

  /* 1 ── 20 g 溶質＋180 g 水 */
  function step1(c, u, t) {
    title(c, tr('重量百分率：分母是整杯溶液', 'Mass percent: divide by the whole solution'));
    const B = {x: 250, y: 440, w: 200, h: 205};
    const app = u < 3.9 ? E(u, 0.7, 1.4) : 1 - E(u, 3.9, 4.5);
    const flow = clamp((u - 1.5) / 2.3), lv = 0.66 * flow, mix = E(u, 2.8, 4.8);
    if (app > 0.01) {
      pour(c, {
        rod: {tx: 172, ty: 172, bx: 202, by: 410}, u: 0.07, R: 46, H: 96, f0: 0.66, f1: 0.03,
        pour: flow, app, from: {x: 70, y: 150}, surfY: surf(B, lv), col: 'rgba(150,205,225,0.72)', t, rodA: app
      });
    }
    beaker(c, {
      ...B, level: lv, col: CLEAR, colA: 0.5, ticks: false, spout: false,
      inner(cc) {
        for (let i = 0; i < 20; i++) {
          const row = i < 9 ? 0 : i < 16 ? 1 : 2, n = [9, 7, 4][row], j = i - [0, 9, 16][row];
          const x0 = B.x + 34 + (j - (n - 1) / 2) * 13, z0 = 420 - row * 11;
          const x1 = B.x - 78 + (i % 5) * 39 + (hash(i) - 0.5) * 16 + Math.sin(t * 1.3 + i) * 3;
          const z1 = 308 + Math.floor(i / 5) * 32 + (hash(i + 40) - 0.5) * 12 + Math.cos(t * 1.1 + i * 2) * 3;
          dot(cc, lerp(x0, x1, mix), lerp(z0, z1, mix), y, 6);
        }
      }
    });
    const tag = 1 - E(u, 4.4, 4.9);
    txt(c, tr('溶質 20 g', 'Solute 20 g'), 364, 412, 25, y, {align: 'left', a: tag, max: 130});
    txt(c, tr('水 180 g', 'Water 180 g'), 76, 282, tr(25, 22), WATER, {a: E(u, 0.8, 1.4) * (1 - E(u, 3.9, 4.4)), max: 142});
    const whole = E(u, 4.9, 5.5);
    fade(c, whole, () => {
      box(c, 136, 262, 228, 190, w, null, 14, 3);
      txt(c, tr('整杯 200 g', 'Whole: 200 g'), 250, 150, 28, w, {max: 220});
    });

    frac(c, 520, 226, tr('溶質 20 g', 'Solute 20 g'),
      u < 4.9 ? '20 + 180 g' : tr('溶液 200 g', 'Solution 200 g'), y, u < 4.9 ? WATER : w, 212, E(u, 0.2, 0.8), E(u, 3.2, 3.8));

    const G = {x: 694, z: 108, s: 21}, show = E(u, 5.2, 5.8);
    fade(c, show, () => {
      for (let i = 0; i < 100; i++) {
        const on = i % 10 === 0 && clamp((u - 5.8) * 9 - i / 10) > 0;
        const row = 9 - (i % 10), col = Math.floor(i / 10);
        box(c, G.x + col * G.s, G.z + row * G.s, G.s - 3, G.s - 3, null, on ? y : rgba(WATER, 0.3), 3);
      }
      txt(c, tr('每 100 g 溶液', 'Per 100 g solution'), 799, 344, 25, w, {max: 250});
    });
    txt(c, tr('含 10 g 溶質', '10 g is solute'), 799, 382, 28, y, {a: E(u, 6.4, 6.9), max: 250});
    footer(c, '20 ÷ 200 × 100% = 10%', E(u, 6.8, 7.3));
  }

  /* 2 ── CuSO4·5H2O 拆帳 */
  function step2(c, u, t) {
    title(c, tr('CuSO_4·5H_2O：結晶水不算溶質', 'CuSO_4·5H_2O: crystal water is not solute'));
    const X0 = 80, PX = 6.4, Z = 330, H = 58;            /* 1 g = 6.4 px，全長 125 g */
    const cut = E(u, 1.2, 2.2), mv = E(u, 3.3, 3.95), fall = E(u, 3.85, 4.35), blue = E(u, 4.0, 5.4), join = E(u, 5.2, 5.8);

    const B = {x: 780, y: 296, w: 170, h: 146}, LV = lerp(0.55, 0.62, E(u, 4.2, 4.7));
    beaker(c, {
      ...B, level: LV, col: CLEAR, colA: 0.5, ticks: false,
      inner(cc) {
        cc.fillStyle = 'rgba(' + BLUE + ',' + 0.5 * blue + ')';
        cc.fillRect(B.x - 90, surf(B, LV), 180, 130);
      }
    });
    txt(c, tr('水 100 g', 'Water 100 g'), 668, 252, 25, WATER, {align: 'right', a: 1 - E(u, 3.9, 4.4), max: 170});
    txt(c, tr('全部溶解', 'All dissolved'), 668, 252, 25, b, {align: 'right', a: E(u, 4.6, 5.3), max: 170});

    /* 晶體：先一整顆，再拆成 CuSO4 與 5 個 H2O，最後一起進燒杯 */
    const gone = 1 - E(u, 4.2, 4.6);
    fade(c, gone, () => {
      const gx = lerp(lerp(230, 160, cut), 780, mv), gz = lerp(lerp(170, 124, mv), 236, fall);
      gem(c, gx, gz, lerp(1.15, 0.5, mv));
      for (let i = 0; i < 5; i++) {
        const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
        const hx = lerp(230 + 72 * Math.cos(a), 330 + (i % 3) * 52 + (i > 2 ? 26 : 0), cut);
        const hz = lerp(168 + 56 * Math.sin(a), i > 2 ? 196 : 146, cut) + Math.sin(t * 2 + i) * 2;
        water(c, lerp(hx, 780 + (i - 2) * 26, mv), lerp(lerp(hz, 98, mv), 204, fall), lerp(1, 0.7, mv));
      }
    });
    const early = 1 - E(u, 3.2, 3.5);
    txt(c, tr('晶體 25 g', 'Crystal 25 g'), 230, 266, 26, w, {a: 1 - E(u, 1.1, 1.5), max: 220});
    txt(c, 'CuSO_4', 160, 252, 28, y, {a: E(u, 1.9, 2.4) * early, max: 150});
    txt(c, '5 H_2O', 382, 252, 28, '#ffb3a6', {a: E(u, 1.9, 2.4) * early, max: 150});

    /* 質量帳 */
    const g1 = E(u, 2.2, 2.8), g2 = E(u, 2.8, 3.2), g3 = E(u, 4.3, 5.2);
    const x1 = X0 + 16 * PX, x2 = X0 + 25 * PX, x3 = X0 + 125 * PX;
    box(c, X0, Z, 800, H, rgba(d, 0.45), null, 4, 2);
    box(c, X0, Z, 16 * PX * g1, H, null, y, 4);
    box(c, x1, Z, 9 * PX * g2, H, null, join > 0.5 ? rgba(WATER, 0.72) : '#ff9d8d', 2);
    box(c, x2 + 1, Z, 100 * PX * g3, H, null, rgba(WATER, 0.72), 2);
    txt(c, '16 g', (X0 + x1) / 2, Z + H / 2, 28, DARK, {a: E(u, 2.7, 3), max: 98});
    txt(c, '9 g', (x1 + x2) / 2, Z + H / 2, 25, DARK, {a: E(u, 3.1, 3.4), max: 54});
    txt(c, tr('水 100 g', 'Water 100 g'), (x2 + x3) / 2, Z + H / 2, 28, DARK, {a: E(u, 5, 5.3)});
    fade(c, join, () => {
      txt(c, tr('溶質', 'Solute'), (X0 + x1) / 2, Z - 24, 26, y, {max: 110});
      txt(c, tr('結晶水併入溶劑 →', 'Crystal water joins the solvent →'), x1 + 8, Z - 24, 25, '#ffb3a6', {align: 'left', max: 440});
    });
    const all = E(u, 5.8, 6.3);
    brace(c, X0, x3, Z + H + 18, 1, w, all);
    txt(c, tr('整杯溶液 125 g', 'Whole solution 125 g'), 480, Z + H + 48, 27, w, {a: all});
    footer(c, tr('16 ÷ 125 = 12.8%（不是 25 ÷ 125）', '16 ÷ 125 = 12.8%  (not 25 ÷ 125)'), E(u, 6.7, 7.2));
  }

  /* 3 ── 0.1 mol 在 125 mL；八份湊成 1 L */
  function step3(c, u, t) {
    title(c, tr('體積莫耳濃度：1 公升裡有幾莫耳？', 'Molarity: how many moles in 1 litre?'));
    const pts = E(u, 1.6, 2.6);
    cylinder(c, {
      x: 130, z: 420, wd: 92, ht: 262, max: 150, v: 125, step: 25, major: 50, col: b,
      inner() {
        for (let i = 0; i < 10; i++) {
          dot(c, 102 + (i % 3) * 22 + (hash(i + 3) - 0.5) * 8 + Math.sin(t * 1.4 + i) * 2,
            236 + Math.floor(i / 3) * 46 + hash(i + 20) * 14, y, 6.5 * pts);
        }
      }
    });
    const lvl = 420 - 262 * 125 / 150;
    line(c, 178, lvl, 262, lvl, y, 3, true);
    txt(c, '125 mL', 270, lvl, 30, y, {align: 'left', a: E(u, 0.8, 1.3), max: 140});
    txt(c, tr('溶液 125 g', 'Solution 125 g'), 270, 256, 25, w, {align: 'left', a: E(u, 0.1, 0.5), max: 180});
    txt(c, tr('密度 1 g/mL', 'Density 1 g/mL'), 270, 292, 25, w, {align: 'left', a: E(u, 0.4, 0.9), max: 180});
    fade(c, pts, () => {
      txt(c, 'CuSO_4', 270, 346, 28, y, {align: 'left'});
      txt(c, '0.1 mol', 270, 384, 30, y, {align: 'left'});
    });

    /* 1 L ＝ 8 份 125 mL，每份帶著同樣的 10 個粒子 */
    const X = 516, Z = 112, W = 96, H = 124, fill = clamp((u - 3) / 3.0) * 8, done = Math.floor(fill + 1e-6);
    fade(c, E(u, 2.6, 3), () => {
      box(c, X - 8, Z - 8, 4 * W + 16, 2 * H + 16, w, rgba('#0b1a15', 0.6), 10, 3);
      txt(c, '1 L', X + 2 * W, 390, 30, w);
    });
    for (let i = 0; i < 8; i++) {
      const f = clamp((fill - i) * 1.0);
      if (f <= 0) continue;
      const e = W5.ease(f), tx = X + (i % 4) * W, tz = Z + (1 - Math.floor(i / 4)) * H;
      const px = tx, pz = lerp(Z - 6, tz, e);
      fade(c, clamp(f * 2.5), () => {
        box(c, px + 3, pz + 3, W - 6, H - 6, rgba(b, 0.9), rgba(b, 0.3), 6, 2);
        for (let j = 0; j < 10; j++) {
          dot(c, px + 20 + (j % 3) * 28 + (hash(i * 11 + j) - 0.5) * 10, pz + 20 + Math.floor(j / 3) * 27 + (hash(i * 7 + j + 90) - 0.5) * 8, y, 5.5);
        }
      });
    }
    if (u > 3) {
      vec(c, 424, 372, 424 + 70 * (0.6 + 0.4 * (u < 6 ? fill % 1 : 1)), 372, y, 5);
      txt(c, tr(done + ' 份 × 0.1 mol = ' + num(done * 0.1, 1) + ' mol', done + ' × 0.1 mol = ' + num(done * 0.1, 1) + ' mol'),
        X + 2 * W, 430, 28, y, {max: 400});
    }
    footer(c, '0.1 mol ÷ 0.125 L = 0.8 M', E(u, 6.5, 7));
  }

  /* 4 ── 百萬分之一：三次「取百格中的一格」；豬肉換算 */
  function step4(c, u) {
    title(c, tr('1 ppm：一百萬份裡的一份', '1 ppm: one part in a million'));
    const S = 150, Z = 92, cell = S / 10, xs = [85, 375, 665], pick = [7, 3];
    const lab = [tr('百分之一', '1/100'), tr('萬分之一', '1/10 000'), tr('百萬分之一', '1/1 000 000')];
    xs.forEach((x, i) => {
      const a = E(u, 0.2 + i * 1.1, 0.8 + i * 1.1);
      if (a <= 0.01) return;
      if (i) {
        const px = xs[i - 1] + pick[0] * cell + cell, pz = Z + pick[1] * cell;
        line(c, px, pz, lerp(px, x, a), lerp(pz, Z, a), rgba(y, 0.75), 2, true);
        line(c, px, pz + cell, lerp(px, x, a), lerp(pz + cell, Z + S, a), rgba(y, 0.75), 2, true);
      }
      fade(c, a, () => {
        box(c, x, Z, S, S, rgba(w, 0.8), rgba(k, 0.2), 2, 2.5);
        for (let j = 1; j < 10; j++) {
          line(c, x + j * cell, Z, x + j * cell, Z + S, rgba(w, 0.28), 1);
          line(c, x, Z + j * cell, x + S, Z + j * cell, rgba(w, 0.28), 1);
        }
      });
      const hit = E(u, 0.8 + i * 1.1, 1.1 + i * 1.1);
      fade(c, hit, () => box(c, x + pick[0] * cell, Z + pick[1] * cell, cell, cell, w, y, 1, 1.5));
      txt(c, lab[i], x + S / 2, Z + S + 24, 25, i === 2 ? y : w, {a: hit, max: 230});
    });
    txt(c, '1 ppm', 833, Z + 53, 27, y, {align: 'left', a: E(u, 3.2, 3.6), max: 92});

    /* 豬肉在秤上 */
    const m = E(u, 3.8, 4.4);
    fade(c, m, () => {
      const px = 175, pz = 342;
      const L = px - 86, R = px + 86, T = pz - 42, wave = (h, i) => {      /* 五花肉切片：皮、肥、瘦相間 */
        c.lineTo(L, h);
        c.bezierCurveTo(px - 40, h - 7 - i, px + 30, h + 8, R, h - 2);
        c.lineTo(R, pz + 28); c.lineTo(L, pz + 28); c.closePath(); c.fill();
      };
      c.save();
      W5.rr(c, L, T, 172, 70, 13); c.clip();
      c.fillStyle = '#d99a7c'; c.fillRect(L, T, 172, 70);
      [['#fbe6dc', 7], ['#dd6f7e', 24], ['#fbe6dc', 38], ['#dd6f7e', 48]].forEach(([col, h], i) => {
        c.fillStyle = col; c.beginPath(); c.moveTo(L, T + h); wave(T + h, i);
      });
      c.restore();
      box(c, px - 100, pz + 28, 200, 9, rgba(w, 0.8), '#c9d6d1', 4, 1.5);
      box(c, px - 80, pz + 41, 160, 48, d, '#1d443a', 8, 2.5);
      txt(c, '350 g', px, pz + 66, 28, y);
    });
    const a1 = E(u, 4.6, 5.1), a2 = E(u, 5.2, 5.7), a3 = E(u, 5.9, 6.5);
    fade(c, a1, () => {
      vec(c, 286, 376, 332, 376, d, 4);
      box(c, 342, 336, 146, 80, w, '#13352e', 12);
      txt(c, '0.35 kg', 415, 377, 29, w, {max: 130});
    });
    fade(c, a2, () => {
      txt(c, '×', 509, 377, 32, w);
      box(c, 530, 336, 186, 80, o, '#13352e', 12);
      txt(c, '0.01 mg/kg', 623, 377, 29, o, {max: 168});
      txt(c, tr('0.01 ppm，也就是', '0.01 ppm means'), 623, 312, 24, o, {max: 220});
    });
    fade(c, a3, () => {
      txt(c, '=', 736, 377, 32, w);
      box(c, 756, 336, 176, 80, y, '#13352e', 12);
      txt(c, '0.0035 mg', 844, 377, 29, y, {max: 158});
    });
    footer(c, tr('1 ppm = 1 mg/kg：350 g 豬肉最多殘留 0.0035 mg', '1 ppm = 1 mg/kg: limit for 350 g pork is 0.0035 mg'), E(u, 6.8, 7.3));
  }

  /* 5 ── 體積 → 溶液克 → 溶質克 → 莫耳 */
  function step5(c, u, t) {
    title(c, tr('同一杯硫酸銅：從 1 L 走到莫耳', 'The same CuSO_4 solution: from 1 L to moles'));
    const xs = [125, 362, 598, 835], base = 318;
    const at = [0.1, 1.5, 3.0, 4.5];                     /* 每一站亮起的時間 */
    const name = [tr('體積', 'Volume'), tr('溶液質量', 'Solution mass'), tr('溶質質量', 'Solute mass'), tr('莫耳數', 'Moles')];
    const val = ['1 L', '1000 g', '128 g', '0.8 mol'];
    const col = [w, w, y, y];
    const op = [tr('× 密度 d', '× density d'), '× P%', tr('÷ 莫耳質量 M', '÷ molar mass M')];
    const sub = ['1 g/mL', '12.8%', '160 g/mol'];

    for (let i = 0; i < 3; i++) {
      const a = E(u, at[i] + 0.6, at[i + 1]);
      const x0 = xs[i] + 74, x1 = xs[i + 1] - 74, mid = (xs[i] + xs[i + 1]) / 2;
      line(c, x0, 244, x1 - 6, 244, rgba(d, 0.3), 5);
      if (a > 0.02) vec(c, x0, 244, lerp(x0, x1, a), 244, y, 5);
      fade(c, E(u, at[i] + 0.5, at[i] + 0.9), () => {
        txt(c, op[i], mid, 122, 25, y, {max: 224});
        txt(c, sub[i], mid, 156, 24, w, {max: 150});
        line(c, mid, 176, mid, 232, rgba(y, 0.6), 2, true);
      });
    }

    const icon = [
      () => beaker(c, {x: xs[0], y: base, w: 112, h: 122, level: 0.72, col: BLUE, colA: 0.55, ticks: false}),
      () => {                                            /* 整塊＝1000 g 溶液 */
        box(c, xs[1] - 60, base - 124, 120, 120, b, rgba(b, 0.28), 6, 3);
      },
      () => {                                            /* 其中 12.8% 是溶質 */
        const h = 120 * 0.128;
        box(c, xs[2] - 60, base - 124, 120, 120, rgba(d, 0.7), null, 6, 2);
        box(c, xs[2] - 60, base - 4 - h, 120, h, null, y, 3);
      },
      () => {                                            /* 每顆 0.1 mol，共 8 顆 */
        for (let i = 0; i < 8; i++) {
          const e = E(u, at[3] + i * 0.09, at[3] + 0.3 + i * 0.09);
          if (e > 0) W5.ball(c, xs[3] - 45 + (i % 4) * 30, base - 86 + Math.floor(i / 4) * 40 + Math.sin(t * 2 + i) * 2, 13 * e, y);
        }
      }
    ];
    xs.forEach((x, i) => fade(c, E(u, at[i], at[i] + 0.5), () => {
      icon[i]();
      txt(c, val[i], x, base + 30, 30, col[i], {max: 190});
      txt(c, name[i], x, base + 64, 24, d, {max: 200});
    }));

    fade(c, E(u, 5.7, 6.3), () => {
      line(c, 60, 404, 900, 404, rgba(d, 0.35), 2);
      txt(c, tr('1 L 溶液含溶質：1000 × d × P% = 10 × d × P 克', 'Solute in 1 L: 1000 × d × P% = 10 × d × P grams'), 480, 438, 26, w, {max: 860});
    });
    footer(c, 'C_M = 10 × d × P ÷ M = 10 × 1 × 12.8 ÷ 160 = 0.8 M', E(u, 6.7, 7.2));
  }

  mount('conc', (c, {n, u, t}) => [step1, step2, step3, step4, step5][n - 1](c, u, t));
})();
