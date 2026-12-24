/* hs_chem_10 動畫 2：稀釋與混合（cvs-dil，960 × 540） */
(() => {
  'use strict';
  const {
    w, d, b, y, o, g, WATER, DARK,
    clamp, E, num, lerp, rgba, hash,
    txt, line, dot, box, fade, title, footer,
    surf, beaker, pour, mount
  } = window.C10;

  const CLEAR = '150,205,225', FLOW = 'rgba(150,205,225,0.72)', ACID = '255,205,120', FLOW_ACID = 'rgba(255,205,120,0.85)', ACID_HEX = '#e0b060';
  const NA = y, OH = b, CO3 = o;

  /* 1 ── 1 L 濃硫酸＝1850 g；其中 1813 g 每 98 g 切一份，共 18.5 份 */
  function step1(c, u) {
    title(c, tr('1 公升濃硫酸裡，有幾莫耳 H_2SO_4？', 'How many moles of H_2SO_4 in 1 litre of stock?'));
    if (window.ChemGlass) ChemGlass.wideJar(c, {x: 160, y: 286, w: 130, h: 146, level: 0.6, col: ACID, colA: 0.55, stopper: 1});
    txt(c, '1 L', 160, 238, 30, w);
    txt(c, tr('濃硫酸', 'Concentrated H_2SO_4'), 262, 128, 28, w, {align: 'left', a: E(u, 0.2, 0.7), max: 420});
    txt(c, tr('密度 1.85 g/mL', 'Density 1.85 g/mL'), 262, 170, 26, w, {align: 'left', a: E(u, 0.5, 1), max: 420});
    txt(c, '1000 mL × 1.85 g/mL = 1850 g', 262, 212, 28, y, {align: 'left', a: E(u, 1, 1.5), max: 640});

    const X = 80, Z = 334, H = 56, px = 800 / 1850, acid = 1813 * px, pack = 98 * px;
    const grow = E(u, 1.4, 2.5), split = E(u, 2.8, 3.5), count = clamp((u - 4) / 2.2) * 18.5;
    box(c, X, Z, 800 * grow, H, null, rgba(ACID_HEX, 0.75), 3);
    if (split > 0) box(c, X + acid, Z, 800 - acid, H, null, WATER, 1);
    txt(c, tr('整瓶溶液 1850 g', 'Whole solution: 1850 g'), 480, Z - 24, 26, w, {a: E(u, 2, 2.4) * (1 - E(u, 2.7, 3))});
    fade(c, split, () => {
      txt(c, tr('98% 是 H_2SO_4：1813 g', '98% is H_2SO_4: 1813 g'), X, Z - 26, 26, y, {align: 'left', max: 560});
      txt(c, tr('水 37 g', 'Water 37 g'), 880, Z - 26, 24, WATER, {align: 'right', max: 180});
    });
    for (let i = 0; i < 19; i++) {
      const f = clamp((count - i) * 1.6);
      if (f <= 0) continue;
      const x = X + i * pack, wd = Math.min(pack, X + acid - x);
      box(c, x + 1.5, Z + 1.5, wd - 3, H - 3, null, rgba(y, 0.95 * f), 4);
      if (i < 18) txt(c, String(i + 1), x + wd / 2, Z + H / 2, 22, DARK, {a: f});
    }
    fade(c, E(u, 3.8, 4.3), () => {
      const n = Math.min(18.5, Math.floor(count * 2) / 2);
      txt(c, tr('每 98 g 裝成 1 mol 一格：共 ' + n.toFixed(1) + ' 格', 'One cell = 98 g = 1 mol:  ' + n.toFixed(1) + ' cells'), 480, 428, 28, w);
    });
    footer(c, tr('1 L 含 18.5 mol，濃度 18.5 M', '18.5 mol in 1 L: 18.5 M'), E(u, 6.5, 7));
  }

  /* 2 ── 加水成三倍體積：12 顆粒子不變，每一份只剩 4 顆 */
  function step2(c, u, t) {
    title(c, tr('稀釋：加水以後，溶質粒子一顆也沒少', 'Dilution: water is added, no solute is lost'));
    const B = {x: 300, y: 452, w: 170, h: 170};
    const app = u < 4.6 ? E(u, 0.9, 1.6) : 1 - E(u, 4.7, 5.3);
    const flow = clamp((u - 1.7) / 2.8), lv = 0.25 + 0.5 * flow, mix = E(u, 2.1, 5.2);
    if (app > 0.01) pour(c, {
      rod: {tx: 204, ty: 178, bx: 262, by: 426}, u: 0.06, R: 56, H: 112, f0: 0.88, f1: 0.02,
      pour: flow, app, from: {x: 90, y: 150}, surfY: surf(B, lv), col: FLOW, t, rodA: app
    });
    const bot = surf(B, 0), unit = (B.h - 14) * 0.25;
    beaker(c, {
      ...B, level: lv, col: CLEAR, colA: 0.5, ticks: false, spout: false,
      inner(cc) {
        for (let i = 0; i < 12; i++) {
          const x0 = B.x - 60 + (i % 6) * 24, z0 = bot - 9 - Math.floor(i / 6) * 19;
          const x1 = B.x - 57 + (i % 4) * 38 + (hash(i) - 0.5) * 14, z1 = bot - unit * (Math.floor(i / 4) + 0.5) + (hash(i + 9) - 0.5) * 14;
          dot(cc, lerp(x0, x1, mix) + Math.sin(t * 1.5 + i) * 2.5, lerp(z0, z1, mix) + Math.cos(t * 1.2 + i * 2) * 2, y, 7);
        }
      }
    });
    /* 三等份的分界與每份粒子數 */
    fade(c, E(u, 5.3, 5.9), () => {
      [1, 2].forEach(i => line(c, B.x - 82, bot - unit * i, B.x + 82, bot - unit * i, w, 2.5, true));
      [0, 1, 2].forEach(i => txt(c, tr('4 顆', '4 dots'), B.x + 98, bot - unit * (i + 0.5), 25, y, {align: 'left', max: 90}));
    });
    txt(c, tr('加水前', 'Before'), B.x + 98, bot - unit * 0.5, 25, w, {align: 'left', a: 1 - E(u, 1.7, 2.1), max: 100});

    /* 右側三條量：粒子數不動、體積變長、濃度變短 */
    const vol = 1 + 2 * flow, X = 530, L = 330;
    const rows = [
      [tr('溶質粒子', 'Solute particles'), 1, tr('12 顆，不變', '12, unchanged'), y],
      [tr('溶液體積', 'Solution volume'), vol / 3, tr(num(vol, 1) + ' 倍', '× ' + num(vol, 1)), WATER],
      [tr('濃度', 'Concentration'), 1 / vol, u > 4.5 ? tr('變成 1/3', 'now 1/3') : tr('原來的 ', '× ') + num(1 / vol, 2) + tr(' 倍', ''), o]
    ];
    rows.forEach((q, i) => fade(c, E(u, 0.2 + i * 0.2, 0.7 + i * 0.2), () => {
      const z = 128 + i * 104;
      txt(c, q[0], X, z, 26, w, {align: 'left', max: 210});
      txt(c, q[2], X + L + 40, z, 26, q[3], {align: 'right', max: 170});
      box(c, X, z + 22, L + 40, 30, rgba(d, 0.4), null, 5, 2);
      box(c, X, z + 22, (L + 40) * q[1], 30, null, q[3], 5);
    }));
    footer(c, tr('溶質莫耳數不變：C_1V_1 = C_2V_2', 'Moles of solute stay the same: C_1V_1 = C_2V_2'), E(u, 6.4, 7));
  }

  /* 容量瓶：輪廓半徑 r(z)、由體積（mL）反查液面高度 */
  const F = {x: 440, top: 180, mark: 214, bot: 448, nr: 20};
  const radius = z => {
    const q = 88 * 88 - (z - 370) * (z - 370);
    return z < 280 ? F.nr : Math.pow(Math.pow(F.nr, 4) + Math.pow(Math.max(0, q), 2), 0.25);
  };
  const VOL = (() => {                                     /* 由瓶底往上累加，刻度線處＝500 mL */
    const a = [[F.bot, 0]];
    let s = 0;
    for (let z = F.bot - 1; z >= F.mark; z--) { s += radius(z) ** 2; a.push([z, s]); }
    return a.map(q => [q[0], q[1] / s * 500]);
  })();
  const levelOf = ml => {
    for (let i = 1; i < VOL.length; i++) {
      if (VOL[i][1] >= ml) return lerp(VOL[i - 1][0], VOL[i][0], (ml - VOL[i - 1][1]) / (VOL[i][1] - VOL[i - 1][1]));
    }
    return F.mark;
  };
  function flaskPath(c, from, inset = 0) {
    c.beginPath();
    for (let z = from; z <= F.bot; z += 2) c.lineTo(F.x - radius(z) + inset, z);
    const rb = radius(F.bot) - inset;
    c.ellipse(F.x, F.bot, rb, 6, 0, Math.PI, 0, true);
    for (let z = F.bot; z >= from; z -= 2) c.lineTo(F.x + radius(z) - inset, z);
  }
  function flask(c, ml, heat) {
    const s = levelOf(ml), r = radius(s) - 2;
    if (window.ChemGlass) ChemGlass.shadow(c, F.x, F.bot + 6, 190, 1);
    flaskPath(c, F.top);
    c.fillStyle = 'rgba(170,215,235,0.10)'; c.fill();
    if (ml > 0.5) {
      flaskPath(c, s, 2);
      c.closePath();
      c.fillStyle = 'rgba(' + CLEAR + ',0.5)'; c.fill();
      if (heat > 0.01) { c.fillStyle = rgba(o, 0.5 * heat); c.fill(); }
      c.beginPath(); c.ellipse(F.x, s, r, Math.max(2.5, r * 0.13), 0, 0, Math.PI * 2);
      c.fillStyle = 'rgba(220,242,250,0.45)'; c.fill();
      c.strokeStyle = 'rgba(235,250,255,0.8)'; c.lineWidth = 1.5; c.stroke();
    }
    return s;
  }
  function flaskFront(c) {
    c.save();
    flaskPath(c, F.top);
    c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 3; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.ellipse(F.x, F.top, F.nr + 4, 5, 0, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.arc(F.x, 370, 74, Math.PI * 0.86, Math.PI * 1.2);
    c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke();
    c.beginPath(); c.ellipse(F.x, F.mark, F.nr, 3.5, 0, 0, Math.PI);
    c.strokeStyle = y; c.lineWidth = 3; c.stroke();
    c.restore();
  }

  /* 3 ── 先水 → 慢慢加酸 → 冷卻 → 加水到刻度線（12 秒） */
  function step3(c, u, t) {
    title(c, tr('配製 1.0 M 硫酸 500 mL：先水後酸', 'Make 500 mL of 1.0 M H_2SO_4: water first, then acid'));
    const W0 = 200, ACIDML = 27, N = 5, D0 = 4.6, DT = 0.55;
    const p1 = clamp((u - 0.8) / 1.2), a1 = u < 1.5 ? E(u, 0.1, 0.7) : 1 - E(u, 2.1, 2.6);
    const p2 = clamp((u - 9.1) / 1.4), a2 = u < 9.5 ? E(u, 8.4, 9) : 1 - E(u, 10.6, 11.1);
    const SP = window.ChemDropper ? ChemDropper.SPLASH : 0.72;
    let landed = 0, released = 0;
    for (let i = 0; i < N; i++) {
      const q = (u - D0 - i * DT) / DT;
      landed += clamp((q - SP) / (1 - SP));
      released += clamp(q / 0.4);
    }
    const ml = W0 * p1 + ACIDML * landed / N + (500 - W0 - ACIDML) * p2;
    const heat = landed / N * (1 - E(u, 7.5, 8.4));
    const s = levelOf(ml);

    /* 瓶身後層＋液體；滴管與玻璃棒伸進瓶頸，再畫瓶身前緣 */
    flask(c, ml, heat);
    const app = Math.max(a1, a2), second = u > 5;
    if (app > 0.01) pour(c, {
      rod: {tx: 416, ty: 112, bx: 447, by: 430}, u: 0.12, R: 36, H: 76, f0: second ? 0.9 : 0.68, f1: 0.02,
      pour: second ? p2 : p1, app, from: {x: 262, y: 130}, surfY: s, col: FLOW, t, rodA: app
    });

    /* 濃硫酸小燒杯與吸量管 */
    const A = {x: 120, y: 448, w: 110, h: 104};
    const drawn = E(u, 3, 3.6);
    const acidA = E(u, 2.1, 2.6) * (1 - E(u, 8.2, 8.8));
    const pip = (x, z, fill, squeeze, alpha) => {
      if (window.ChemDropper) ChemDropper.draw(c, {x, y: z, len: 108, hw: 6, fill, col: FLOW_ACID, squeeze, marks: 10, alpha});
    };
    fade(c, acidA, () => {
      const lvA = 0.55 - 0.12 * drawn;
      beaker(c, {
        ...A, level: lvA, col: ACID, colA: 0.6, ticks: false
      });
      txt(c, tr('濃硫酸', 'Conc. acid'), 188, 392, 25, w, {align: 'left', max: 150});
      txt(c, '18.5 M', 188, 426, 26, y, {align: 'left', max: 150});
    });
    const at1 = E(u, 2.3, 2.6) * (1 - E(u, 3.95, 4.2));
    if (at1 > 0.01) {
      const z = 424 - 104 * (1 - E(u, 2.4, 2.9)) - 104 * E(u, 3.6, 4.1);
      pip(A.x, z, 0.9 * drawn, 0.9 * (1 - drawn), at1);
      txt(c, tr('吸取 27 mL', 'Draw 27 mL'), 148, 300, 25, y, {align: 'left', a: at1 * E(u, 3, 3.4), max: 170});
    }
    const at2 = E(u, 4.15, 4.45) * (1 - E(u, 7.5, 7.8)), tip = 262;
    if (at2 > 0.01) {
      let sq = 0;
      for (let i = 0; i < N; i++) {
        const q = (u - D0 - i * DT) / DT;
        if (q >= 0 && q < 1) {
          sq = window.ChemDropper ? ChemDropper.squeezeAt(q) : 0;
          if (window.ChemDropper) ChemDropper.drip(c, {x: F.x, tipY: tip, surfY: s, q, col: FLOW_ACID, r: 5});
        }
      }
      pip(F.x, tip, 0.9 * (1 - released / N), sq * 0.8, at2);
    }
    flaskFront(c);
    txt(c, tr('500 mL 刻度線', '500 mL mark'), F.x + 34, F.mark, 22, y, {align: 'left', max: 160});

    /* 放熱：瓶身兩側的熱氣線 */
    fade(c, heat, () => {
      c.strokeStyle = o; c.lineWidth = 4; c.lineCap = 'round';
      [[548, 1], [570, 0.7]].forEach(([x, k], j) => {
        c.beginPath();
        for (let i = 0; i <= 20; i++) {
          const z = 370 + 40 * k - i * 4 * k;
          c.lineTo(x + 6 * Math.sin(i * 0.65 - t * 4 + j), z);
        }
        c.stroke();
      });
      txt(c, tr('放熱', 'Heat'), 558, 432, 25, o, {max: 80});
    });

    /* 右側步驟清單 */
    const st = [0.1, 2.3, 7.4, 8.5], list = [
      tr('先放適量水', 'Water first'), tr('慢慢加酸 27 mL', 'Slowly add acid'),
      tr('等它冷卻', 'Let it cool'), tr('加水到刻度線', 'Fill to the mark')
    ];
    list.forEach((s1, i) => {
      const on = u >= st[i], now = on && (i === 3 ? u < 11 : u < st[i + 1]), z = 136 + i * 80, col = now ? y : on ? g : rgba(d, 0.5);
      box(c, 642, z - 30, 280, 60, col, now ? rgba(y, 0.14) : '#13352e', 12, now ? 3.5 : 2);
      dot(c, 672, z, col, 17);
      txt(c, String(i + 1), 672, z + 1, 24, DARK);
      txt(c, s1, 700, z, 26, now ? y : on ? w : d, {align: 'left', max: 212});
    });
    footer(c, '18.5 M × 27 mL ÷ 500 mL ≈ 1.0 M', E(u, 10.7, 11.2));
  }

  /* 離子記號：圓球；一顆代表 0.01 mol */
  const ion = (c, x, z, col, r = 8) => W5.ball(c, x, z, r, col);

  /* 4 ── 80 g NaOH(aq) 沿玻璃棒倒入 120 g Na2CO3(aq) */
  function step4(c, u, t) {
    title(c, tr('兩杯溶液倒在一起：質量可以直接相加', 'Mix two solutions: the masses simply add'));
    const A = {x: 120, y: 452, w: 100, h: 100}, B = {x: 390, y: 452, w: 190, h: 170};
    const app = u < 5.4 ? E(u, 2.4, 3.2) : 1 - E(u, 5.7, 6.2);
    const flow = clamp((u - 3.3) / 2.3), lv = 0.42 + 0.28 * flow, mix = E(u, 4.4, 6.4);
    const rod = {tx: 281, ty: 178, bx: 346, by: 428}, s = surf(B, lv), stand = 1 - E(u, 2.4, 2.7);

    fade(c, stand, () => {
      beaker(c, {
        ...A, level: 0.88, col: CLEAR, colA: 0.5, ticks: false, spout: false,
        inner(cc) {
          for (let i = 0; i < 12; i++) {
            ion(cc, A.x - 33 + (i % 4) * 22 + Math.sin(t * 1.4 + i) * 2, 424 - Math.floor(i / 4) * 27 + Math.cos(t * 1.1 + i) * 2, (i + Math.floor(i / 4)) % 2 ? OH : NA, 7);
          }
        }
      });
      txt(c, 'NaOH', 120, 264, 27, w);
      txt(c, '80 g', 120, 298, 27, WATER);
    });
    if (app > 0.01) pour(c, {
      rod, u: 0.06, R: 50, H: 100, f0: 0.9, f1: 0.02, pour: flow, app,
      from: {x: 120, y: 339}, surfY: s, col: FLOW, t, rodA: app
    });

    const bot = surf(B, 0);
    /* 混合完成後的位置：30 顆打散在 6 × 5 的格子裡，三種離子均勻分布 */
    const OLD = [[0, 2, 3], [0, 1, 4], [1, 2, 4], [0, 2, 4], [1, 3, 4], [0, 1, 3]];     /* 每一直行，原有 3 顆所在的橫列 */
    const home = i => {
      const col = i % 6, free = [0, 1, 2, 3, 4].filter(q => !OLD[col].includes(q));
      const q = i < 18 ? OLD[col][Math.floor(i / 6)] : free[Math.floor((i - 18) / 6)];
      return [B.x - 74 + col * 29 + (hash(i + 5) - 0.5) * 10, bot - 10 - q * 20 + (hash(i + 60) - 0.5) * 6];
    };
    const isCO3 = i => (i + Math.floor(i / 6)) % 3 === 2;
    /* 進入燒杯的 6 Na⁺＋6 OH⁻：先順著玻璃棒流下，再散開 */
    const incoming = cc => {
      for (let i = 0; i < 12; i++) {
        const q = (flow * 13.6 - i) / 1.6, col = (i + Math.floor(i / 6)) % 2 ? OH : NA;
        if (q <= 0) continue;
        const P = {x: lerp(rod.tx, rod.bx, 0.06), z: lerp(rod.ty, rod.by, 0.06)}, e = clamp(q);
        const uE = (s - rod.ty) / (rod.by - rod.ty), S = {x: lerp(rod.tx, rod.bx, uE), z: s};
        const sp = E(u, 3.6 + i * 0.19, 4.9 + i * 0.16);
        const [gx, gz] = home(i + 18), X1 = gx + Math.sin(t * 1.3 + i) * 3, Z1 = gz + Math.cos(t + i) * 2;
        const x = e < 1 ? lerp(P.x, S.x, e) + 3 : lerp(S.x + 3, X1, sp), z = e < 1 ? lerp(P.z, S.z, e) : lerp(S.z, Math.max(Z1, s + 14), sp);
        ion(cc, x, z, col, 7);
      }
    };
    beaker(c, {
      ...B, level: lv, col: CLEAR, colA: 0.5, ticks: false, spout: false,
      inner(cc) {
        for (let i = 0; i < 18; i++) {
          const [x1, z1] = home(i), x0 = B.x - 76 + (i % 6) * 30 + (hash(i) - 0.5) * 8, z0 = bot - 11 - Math.floor(i / 6) * 20;
          ion(cc, lerp(x0, x1, mix) + Math.sin(t * 1.2 + i * 2) * 3, lerp(z0, z1, mix) + Math.cos(t * 1.4 + i) * 2, isCO3(i) ? CO3 : NA, isCO3(i) ? 10 : 7);
        }
      }
    });
    incoming(c);
    fade(c, 1 - E(u, 3.2, 3.6), () => {
      txt(c, 'Na_2CO_3', 390, 158, 27, w, {max: 170});
      txt(c, '120 g', 390, 196, 27, WATER, {max: 170});
    });
    txt(c, '200 g', 390, 192, 32, y, {a: E(u, 6, 6.5)});

    const card = (z, a, col, s1, s2) => fade(c, a, () => {
      box(c, 540, z, 380, 88, col, '#13352e', 12);
      txt(c, s1, 730, z + 27, 25, w, {max: 356});
      txt(c, s2, 730, z + 62, 27, y, {max: 356});
    });
    card(104, E(u, 0.6, 1.1), OH, 'NaOH：80 g × 3.00%'.replace('：', tr('：', ': ')), '2.40 g ÷ 40 = 0.06 mol');
    card(206, E(u, 1.3, 1.8), CO3, 'Na_2CO_3：120 g × 5.30%'.replace('：', tr('：', ': ')), '6.36 g ÷ 106 = 0.06 mol');
    fade(c, E(u, 0.1, 0.6), () => {
      [['Na^+', NA, 8, 566], ['OH^−', OH, 8, 678], ['CO_3^{2−}', CO3, 11, 794]].forEach(([s1, col, r, x]) => {
        ion(c, x, 342, col, r);
        txt(c, s1, x + 20, 342, 26, w, {align: 'left'});
      });
      txt(c, tr('每顆球代表 0.01 mol 離子', 'Each ball = 0.01 mol of ions'), 730, 396, 24, d, {max: 370});
    });
    footer(c, tr('總質量：80 g + 120 g = 200 g', 'Total mass: 80 g + 120 g = 200 g'), E(u, 6.5, 7));
  }

  /* 5 ── 把 Na⁺ 挑出來相加，再除以 200 g */
  function step5(c, u, t) {
    title(c, tr('同一種離子相加：Na^+ 有兩個來源', 'Add the same ion: Na^+ comes from two sources'));
    const X = 214, U = 76, dim = 1 - 0.6 * E(u, 1.6, 2.2);
    const row = (z, a, name, val) => fade(c, a, () => {
      box(c, 40, z - 36, 880, 72, rgba(d, 0.35), '#13352e', 12, 2);
      txt(c, name, 118, z, 27, w, {max: 140});
      txt(c, val, 806, z, 27, y, {max: 214, a: E(u, 1, 1.5)});
    });
    row(130, E(u, 0, 0.5), 'NaOH', 'Na^+ 0.06 mol');
    row(212, E(u, 0.2, 0.7), 'Na_2CO_3', 'Na^+ 0.12 mol');
    fade(c, E(u, 1.8, 2.3), () => {
      box(c, 40, 258, 880, 72, y, rgba(y, 0.08), 12, 3);
      txt(c, tr('Na^+ 合計', 'Total Na^+'), 118, 294, 26, y, {max: 144});
    });
    fade(c, E(u, 0.2, 0.7) * dim, () => {
      for (let i = 0; i < 6; i++) {
        ion(c, X + i * U + 34, 130, OH, 10);
        ion(c, X + i * U + 27, 212, CO3, 13);
      }
    });
    for (let i = 0; i < 18; i++) {
      const first = i < 6, j = first ? i : Math.floor((i - 6) / 2), side = (i - 6) % 2;
      const x0 = X + j * U + (first ? 12 : side ? 52 : 2), z0 = first ? 130 : 212;
      const x1 = X + i * 25 + (first ? 0 : 14), e = E(u, 2.1 + i * 0.07, 2.8 + i * 0.07);
      if (e > 0) fade(c, 0.3, () => ion(c, x0, z0, NA, 10));
      fade(c, E(u, 0.2, 0.7), () => ion(c, lerp(x0, x1, e), lerp(z0, 294, e) + (e >= 1 ? Math.sin(t * 2 + i) * 1.5 : 0), NA, 10));
    }
    const n = Array.from({length: 18}, (_, i) => (u >= 2.8 + i * 0.07 ? 1 : 0)).reduce((p, q) => p + q, 0);
    txt(c, num(n * 0.01, 2) + ' mol', 806, 294, 30, y, {a: E(u, 2.5, 2.9), max: 200});

    txt(c, tr('0.18 mol × 23 g/mol = 4.14 g 的 Na^+', '0.18 mol × 23 g/mol = 4.14 g of Na^+'), 480, 366, 28, w, {a: E(u, 4.3, 4.8)});
    /* 整杯 200 g 的長條：4 px = 1 g */
    const bar = E(u, 5, 5.8), hit = E(u, 5.7, 6.2);
    box(c, 80, 400, 800 * bar, 44, null, rgba(WATER, 0.7), 4);
    box(c, 80, 400, 4.14 * 4 * hit, 44, null, y, 2);
    txt(c, tr('整杯溶液 200 g', 'Whole solution 200 g'), 480, 422, 26, DARK, {a: hit});
    txt(c, '4.14 g', 108, 422, 25, DARK, {align: 'left', a: hit});
    footer(c, '4.14 g ÷ 200 g × 100% = 2.07%', E(u, 6.5, 7));
  }

  mount('dil', (c, {n, u, t}) => [step1, step2, step3, step4, step5][n - 1](c, u, t), [8, 8, 12, 8, 8]);
})();
