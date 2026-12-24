/* hs_chem_10 動畫 4：飽和、過飽和與混合物分離（cvs-sat，960 × 540） */
(() => {
  'use strict';
  const {
    w, d, b, y, o, g, WATER, DARK,
    clamp, E, num, lerp, rgba, hash,
    txt, line, vec, dot, box, fade, title, footer,
    surf, beaker, cylinder, mount
  } = window.C10;

  const CLEAR = '150,205,225', SAND = '#c98a55', PALE = '#d9e2dd', RED = W5.COL.red;

  /* 小方粒（鹽、殘渣、藥粉共用） */
  function cube(c, x, z, s, ang, col) {
    if (s <= 0.3) return;
    c.save();
    c.translate(x, z); c.rotate(ang);
    c.fillStyle = col; c.fillRect(-s / 2, -s / 2, s, s);
    c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(-s / 2, -s / 2, s, s * 0.28);
    c.strokeStyle = 'rgba(13,32,26,0.55)'; c.lineWidth = 1; c.strokeRect(-s / 2, -s / 2, s, s);
    c.restore();
  }
  /* 第 i 粒在堆裡的位置：rows 由下往上每層幾粒 */
  function heap(i, x, bot, rows, dx, dz) {
    let q = i, r = 0;
    while (r < rows.length - 1 && q >= rows[r]) q -= rows[r++];
    return [x + (q - (rows[r] - 1) / 2) * dx + (hash(i + 3) - 0.5) * 2, bot - r * dz];
  }
  function thermometer(c, x, top, z, k) {
    box(c, x - 7, top, 14, z - top, 'rgba(230,245,250,0.9)', 'rgba(230,245,250,0.2)', 7, 2);
    line(c, x, z - 2, x, lerp(z - 30, top + 22, k), RED, 5);
    dot(c, x, z, RED, 11);
  }

  /* 1 ── 同樣 100 g 水，左加 20 g、右加 50 g 鹽；每粒 2 g，攪拌後右邊只溶 36 g */
  function step1(c, u, t) {
    title(c, tr('攪拌之後，底部還有沒有固體？', 'After stirring, is any solid left at the bottom?'));
    txt(c, tr('20 °C：100 g 水最多溶解 36 g 食鹽', '20 °C: 100 g of water dissolves at most 36 g of NaCl'), 480, 104, 26, WATER, {max: 880});
    const stir = E(u, 3, 3.4) * (1 - E(u, 5.5, 5.9));
    [[190, 10, 10, g], [636, 25, 18, o]].forEach(([x, n, sol, col], j) => {
      const B = {x, y: 430, w: 210, h: 180}, LV = 0.72, zs = surf(B, LV), bot = surf(B, 0);
      txt(c, tr('加 ' + n * 2 + ' g 食鹽', 'Add ' + n * 2 + ' g of NaCl'), x, 144, 26, w, {max: 260});
      let gone = 0;
      const at = i => 3.3 + 2 * (i + 1) / sol;                    /* 第 i 粒開始溶解的時刻 */
      const grain = (cc, i, inside) => {
        const q = clamp((u - 0.9 - i * 1.5 / n) / 0.75);
        if (q <= 0) return;
        const k = n - 1 - i;                                      /* 後落的先溶，底部留下完整的一層 */
        const melt = k < sol ? E(u, at(k) - 0.3, at(k)) : 0;
        const [px, pz] = heap(i, x, bot - 3, [9, 7, 5, 4], 15, 12);
        const z = lerp(172, pz, q * q);
        if (!inside && z > 214) return;
        cube(cc, lerp(x + (hash(i) - 0.5) * 50, px, q), z, 11 * (1 - melt), hash(i + 5) * 0.8 * (1 - q), PALE);
        if (melt > 0 && inside) {
          const f = E(u, at(k) - 0.1, at(k) + 0.6);
          const fx = x - 84 + ((k * 7) % 9) * 21 + (hash(k) - 0.5) * 9, fz = zs + 24 + ((k * 3) % 5) * 17 + (hash(k + 20) - 0.5) * 7;
          dot(cc, lerp(px, fx, f) + Math.sin(t * 1.3 + k) * 3, lerp(pz, fz, f) + Math.cos(t * 1.1 + k * 2) * 2, rgba(y, melt), 6);
        }
      };
      for (let k = 0; k < sol; k++) gone += E(u, at(k) - 0.3, at(k));
      fade(c, stir, () => {
        const s = Math.sin(t * 6) * 34;
        line(c, x + 58 + s * 0.3, 178, x + s, bot - 26, 'rgba(215,240,250,0.75)', 7);
      });
      for (let i = 0; i < n; i++) grain(c, i, false);
      beaker(c, {...B, level: LV, col: CLEAR, colA: 0.45, ticks: false, spout: false, inner(cc) { for (let i = 0; i < n; i++) grain(cc, i, true); }});

      /* 溶解量表：外框＝36 g 上限 */
      const gx = x + 134, gz = 402, P = 4.4, m = gone * 2;
      txt(c, tr('上限 36 g', 'Max 36 g'), gx - 4, gz - 36 * P - 24, 22, WATER, {align: 'left', max: 130});
      box(c, gx, gz - m * P, 44, m * P, null, y, 3);
      box(c, gx, gz - 36 * P, 44, 36 * P, WATER, null, 5, 3);
      const lab = E(u, 5.4, 5.9);
      txt(c, tr('溶了', 'Dissolved'), gx + 54, gz - 46, 22, y, {align: 'left', a: lab, max: 112});
      txt(c, sol * 2 + ' g', gx + 54, gz - 16, 26, y, {align: 'left', a: lab});
      txt(c, j ? tr('剩 14 g 固體：飽和', '14 g solid left: saturated') : tr('沒有固體：未飽和', 'No solid: unsaturated'), x, 450, 26, col, {a: lab, max: 330});
    });
    footer(c, tr('底部留有溶不下的固體 → 溶液已經飽和', 'Undissolved solute at the bottom → saturated'), E(u, 6.5, 7));
  }

  /* 2 ── 熱溶液靜置冷卻成過飽和，投晶種後析出；右側比較「溶解的量」和「溶解度」 */
  const AMT = 80, SHOT = 100, SCOLD = 50, ND = 24, NX = 9;      /* 24 顆粒子＝80 單位，多出的 30 單位＝9 顆 */
  function step2(c, u, t) {
    title(c, tr('冷卻後沒有析出：過飽和，等一顆晶種', 'Cooled with no crystals: supersaturated, until seeded'));
    const B = {x: 210, y: 452, w: 236, h: 226}, LV = 0.78, zs = surf(B, LV), bot = surf(B, 0);
    const cool = clamp((u - 0.9) / 2.3), T = lerp(60, 20, cool), limit = lerp(SHOT, SCOLD, cool);
    const drop = clamp((u - 4.2) / 0.9), grow = E(u, 5.1, 6.5), SX = B.x - 22;
    const now = AMT - (AMT - SCOLD) * grow;
    const seed = cc => cube(cc, SX, lerp(150, bot - 6, drop * drop), 11, 0.5, w);
    if (u > 3.7) fade(c, E(u, 3.7, 4), () => seed(c));
    beaker(c, {
      ...B, level: LV, col: CLEAR, colA: 0.45, ticks: false, spout: false,
      inner(cc) {
        for (let k = 0; k < 9; k++) {                            /* 由晶種往外長的針狀晶體 */
          const G = clamp(grow * 1.5 - (k % 3) * 0.2), L = (62 + hash(k) * 34) * G;
          if (L < 2) continue;
          cc.save();
          cc.translate(SX, bot - 4); cc.rotate((k - 4) * 0.36);
          cc.beginPath();
          [[-5, 0], [-5, -L + 9], [0, -L], [5, -L + 9], [5, 0]].forEach(q => cc.lineTo(q[0], q[1]));
          cc.closePath();
          cc.fillStyle = k % 2 ? '#ffffff' : '#ffeeb5'; cc.fill();
          cc.strokeStyle = '#c9a83c'; cc.lineWidth = 1.5; cc.lineJoin = 'round'; cc.stroke();
          cc.restore();
        }
        for (let i = 0; i < ND; i++) {
          let x = B.x - 94 + ((i * 5) % 8 + (Math.floor(i / 8) % 2) * 0.5) * 21 + (hash(i) - 0.5) * 10 + Math.sin(t * 1.3 + i) * 3;
          let z = zs + 34 + Math.floor(i / 8) * 42 + (hash(i + 40) - 0.5) * 36 + Math.cos(t * 1.1 + i * 2) * 2.5;
          let a = 1;
          if (i < NX) {
            const q = E(u, 5.1 + i * 0.13, 5.6 + i * 0.13);
            x = lerp(x, SX, q); z = lerp(z, bot - 30, q); a = 1 - q;
          }
          dot(cc, x, z, rgba(y, a), 6.5);
        }
        if (drop > 0) seed(cc);
        thermometer(cc, B.x + 94, 206, 392, (T - 20) / 40);
      }
    });
    txt(c, num(T, 0) + ' °C', B.x + 90, 136, 32, T > 40 ? o : b);
    txt(c, tr('晶種', 'Seed'), SX - 18, 152, 26, w, {align: 'right', a: E(u, 3.7, 4) * (1 - E(u, 4.5, 4.8))});

    /* 狀態牌 */
    const over = u >= 0.9 && limit < AMT;
    const st = grow > 0.97 ? [tr('飽和', 'Saturated'), g] : over ? [tr('過飽和（不穩定）', 'Supersaturated (unstable)'), o] : [tr('熱溶液：未飽和', 'Hot solution: unsaturated'), b];
    box(c, 480, 92, 410, 52, st[1], rgba(st[1], 0.14), 26, 3);
    txt(c, st[0], 685, 118, 28, st[1], {max: 370});

    /* 長條：溶解的量、晶體；虛線＝該溫度的溶解度 */
    const BASE = 420, P = 2.3, X = 560, Wd = 90, Zl = BASE - limit * P;
    line(c, 480, BASE, 890, BASE, rgba(w, 0.7), 3);
    box(c, X, BASE - Math.min(now, limit) * P, Wd, Math.min(now, limit) * P, null, y, 3);
    if (now > limit + 0.3) box(c, X, BASE - now * P, Wd, (now - limit) * P, null, o, 3);
    line(c, 500, Zl, 700, Zl, w, 3, true);
    txt(c, tr('溶解度', 'Solubility'), 712, Zl, 25, w, {align: 'left', max: 170});
    txt(c, tr('溶解的量', 'Dissolved'), X + Wd / 2, 446, 25, y, {max: 180});
    txt(c, tr('超過的量', 'Excess'), 712, BASE - 65 * P, 25, o, {align: 'left', a: E(u, 3.1, 3.5) * (1 - E(u, 5, 5.3))});
    const cry = (AMT - now) * P;
    box(c, 770, BASE - cry, Wd, cry, null, '#fff3c9', 3);
    txt(c, tr('晶體', 'Crystals'), 815, 446, 25, w, {a: E(u, 5.1, 5.5)});
    footer(c, tr('過飽和 ＋ 晶種 → 析出晶體 → 回到飽和', 'Supersaturated + seed → crystals → saturated'), E(u, 6.7, 7.2));
  }

  /* 殘渣堆：0～7 號是鹽（每粒 0.1 g），其餘代表不溶物（不按比例） */
  const RES = [13, 12, 10], RN = 35;
  /* 3 ── 50 g 水由 20 加熱到 40、70 °C；鹽粒每次再溶 0.4 g */
  function step3(c, u, t) {
    title(c, tr('加熱追殘渣：固體少掉的，就是多溶的鹽', 'Track the residue: solid lost = extra salt dissolved'));
    const B = {x: 200, y: 428, w: 230, h: 214}, LV = 0.76, zs = surf(B, LV), bot = surf(B, 0);
    const h1 = E(u, 1.2, 2.4), h2 = E(u, 3, 4.4), T = 20 + 20 * h1 + 30 * h2;
    const hot = Math.max(E(u, 1, 1.3) * (1 - E(u, 2.4, 2.8)), E(u, 2.8, 3.1) * (1 - E(u, 4.4, 4.9)));
    box(c, 80, 428, 240, 32, rgba(w, 0.6), '#2b3f39', 8, 2.5);
    box(c, 96, 432, 208, 7, null, W5.mix('#4a5a54', '#ff8040', hot), 3);
    beaker(c, {
      ...B, level: LV, col: CLEAR, colA: 0.45, ticks: false, spout: false,
      inner(cc) {
        for (let i = 0; i < 18; i++) {
          dot(cc, B.x - 98 + ((i * 7) % 11) * 16 + Math.sin(t * 1.2 + i) * 3, zs + 26 + ((i * 3) % 4) * 22 + Math.cos(t + i * 2) * 3, rgba(y, 0.75), 5);
        }
        for (let i = 0; i < RN; i++) {
          const k = RN - 1 - i, [px, pz] = heap(i, B.x - 12, bot - 3, RES, 14, 12);
          const s0 = k < 4 ? 1.4 + k * 0.25 : 3.2 + (k - 4) * 0.3, m = k < 8 ? E(u, s0, s0 + 0.5) : 0;
          cube(cc, px, pz, 11 * (1 - m), (hash(i) - 0.5) * 0.5, PALE);
          if (m > 0) dot(cc, px + (hash(k) - 0.5) * 60 * m, lerp(pz, zs + 34 + hash(k + 8) * 60, E(u, s0, s0 + 0.9)), rgba(y, m), 5);
        }
        thermometer(cc, B.x + 92, 206, 366, (T - 20) / 50);
      }
    });
    txt(c, num(T, 0) + ' °C', B.x + 88, 126, 32, T > 30 ? o : b);
    txt(c, u < 6.7 ? tr('水 x g', 'Water x g') : tr('水 50 g', 'Water 50 g'), 88, 126, 26, WATER, {align: 'left', max: 160});

    const X = 410, rows = [[20, 32.4, 0.3, b], [40, 32.0, 2.4, y], [70, 31.6, 4.4, o]];
    rows.forEach(([deg, m, s, col], i) => fade(c, E(u, s, s + 0.5), () => {
      const z = 92 + i * 76;
      box(c, X, z, 350, 58, col, rgba(col, 0.1), 10, 2.5);
      txt(c, deg + ' °C', X + 62, z + 30, 28, col);
      txt(c, tr('殘渣', 'Residue'), X + 128, z + 30, 26, w, {align: 'left', max: 100});
      txt(c, num(m, 1) + ' g', X + 334, z + 30, 30, w, {align: 'right'});
      if (i) {
        const a = z - 47, e = z + 27;
        line(c, X + 356, a, X + 376, a, w, 3); line(c, X + 376, a, X + 376, e, w, 3); vec(c, X + 376, e, X + 356, e, w, 3);
        txt(c, tr('多溶', 'Extra'), X + 392, z - 24, 24, w, {align: 'left', max: 130});
        txt(c, '0.4 g', X + 392, z + 6, 28, y, {align: 'left'});
      }
    }));
    fade(c, E(u, 5.1, 5.6), () => txt(c, tr('20 → 40 °C，若有 100 g 水：', '20 → 40 °C, for 100 g of water:'), X, 352, 26, WATER, {align: 'left', max: 520}));
    fade(c, E(u, 5.5, 6), () => txt(c, tr('可多溶 36.8 − 36.0 = 0.8 g', '36.8 − 36.0 = 0.8 g more dissolves'), X, 390, 28, w, {align: 'left', max: 520}));
    fade(c, E(u, 6, 6.5), () => txt(c, tr('實際只多溶 0.4 g，剛好一半', 'Only 0.4 g more did: exactly half'), X, 430, 28, w, {align: 'left', max: 520}));
    footer(c, tr('水量 = 0.4 ÷ 0.8 × 100 = 50 g', 'Mass of water = 0.4 ÷ 0.8 × 100 = 50 g'), E(u, 6.7, 7.2));
  }

  /* 50 g 水最多能溶的 NaCl（g）＝表列溶解度的一半，表列溫度之間直線內插 */
  const TAB = [[20, 18.0], [40, 18.4], [50, 18.5], [60, 18.65], [70, 18.9]];
  const most = T => {
    for (let i = 1; i < TAB.length; i++) if (T <= TAB[i][0]) return lerp(TAB[i - 1][1], TAB[i][1], (T - TAB[i - 1][0]) / (TAB[i][0] - TAB[i - 1][0]));
    return 18.9;
  };
  /* 4 ── 「最多能溶」與「實際溶了」兩條線在 70 °C 前分開：鹽已溶完 */
  function step4(c, u, t) {
    title(c, tr('70 °C 還剩固體，裡面還有鹽嗎？', 'Solid remains at 70 °C: is any of it salt?'));
    const B = {x: 160, y: 420, w: 210, h: 176}, zs = surf(B, 0.76), bot = surf(B, 0), tell = E(u, 4, 4.6);
    beaker(c, {
      ...B, level: 0.76, col: CLEAR, colA: 0.45, ticks: false, spout: false,
      inner(cc) {
        for (let i = 0; i < 22; i++) dot(cc, B.x - 86 + ((i * 7) % 11) * 17 + Math.sin(t * 1.2 + i) * 3, zs + 24 + ((i * 3) % 4) * 18 + Math.cos(t + i * 2) * 3, rgba(y, 0.85), 5);
        for (let i = 0; i < RN - 8; i++) {
          const [px, pz] = heap(i, B.x, bot - 3, RES, 14, 12);
          cube(cc, px, pz, 11, (hash(i) - 0.5) * 0.5, W5.mix(PALE, SAND, tell));
        }
      }
    });
    txt(c, '70 °C', B.x, 126, 32, o);
    txt(c, tr('殘渣 31.6 g', 'Residue 31.6 g'), B.x, 166, 26, w, {max: 260});
    txt(c, tr('全是不溶物', 'All insoluble'), B.x, 446, 26, '#eeb07a', {a: tell, max: 260});

    const X = T => 400 + (T - 20) * 7.4, Z = v => 296 - (v - 18) * 172, run = lerp(20, 70, clamp((u - 0.8) / 2.6));
    txt(c, tr('50 g 水溶解的鹽（g）', 'Salt dissolved in 50 g of water (g)'), 330, 100, 25, w, {align: 'left', max: 440});
    line(c, 384, 314, X(70) + 14, 314, w, 3); line(c, 384, 314, 384, 124, w, 3);
    [20, 40, 70].forEach(T => txt(c, T + ' °C', X(T), 336, 22, d));
    [18, 18.4, 18.8].forEach(v => { line(c, 384, Z(v), X(70), Z(v), rgba(d, 0.22), 1.5); txt(c, num(v, 1), 374, Z(v), 22, d, {align: 'right'}); });
    const curve = (fn, col, lw, dash) => {
      c.save(); c.beginPath();
      for (let T = 20; T < run; T += 0.5) c.lineTo(X(T), Z(fn(T)));
      c.lineTo(X(run), Z(fn(run)));
      c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round'; if (dash) c.setLineDash([10, 9]);
      c.stroke(); c.restore();
    };
    const real = T => Math.min(18.8, most(T));
    curve(real, y, 7); curve(most, WATER, 3.5, true);
    [20, 40, 70].forEach(T => { if (run >= T) { dot(c, X(T), Z(real(T)), DARK, 10); dot(c, X(T), Z(real(T)), y, 7); } });
    if (run >= 70) dot(c, X(70), Z(18.9), WATER, 6);
    const end = E(u, 3.4, 3.9);
    txt(c, tr('最多 18.9 g', 'Max 18.9 g'), X(70) + 18, Z(18.9) - 10, 25, WATER, {align: 'left', a: end, max: 172});
    txt(c, tr('實際 18.8 g', 'Actual 18.8 g'), X(70) + 18, Z(18.8) + 12, 25, y, {align: 'left', a: end, max: 172});
    txt(c, tr('兩線重合：飽和', 'Lines overlap: saturated'), X(42), Z(18.12), 24, w, {align: 'left', a: E(u, 2.4, 2.9), max: 330});

    /* 原混合物拆成兩段 */
    const P = 580 / 50.4, L = 330, s1 = E(u, 4.4, 5), s2 = E(u, 5, 5.6);
    box(c, L, 364, 31.6 * P * s1, 46, null, SAND, 4);
    box(c, L + 31.6 * P + 3, 364, 18.8 * P * s2 - 3, 46, null, y, 4);
    txt(c, tr('不溶物 31.6 g', 'Insoluble 31.6 g'), L + 15.8 * P, 388, 26, DARK, {a: E(u, 4.8, 5.1)});
    txt(c, 'NaCl 18.8 g', L + 41 * P, 388, 26, DARK, {a: E(u, 5.4, 5.7)});
    const pc = E(u, 5.7, 6.2);
    txt(c, tr('原混合物 50.4 g', 'Original mixture 50.4 g'), L, 440, 25, w, {align: 'left', a: pc, max: 290});
    txt(c, '18.8 ÷ 50.4 = 37.3%', L + 580, 440, 26, y, {align: 'right', a: pc, max: 280});
    footer(c, tr('70 °C：18.8 ＜ 18.9 → 未飽和，鹽已經溶完', '70 °C: 18.8 < 18.9 → unsaturated, all salt dissolved'), E(u, 6.6, 7.1));
  }

  /* 5 ── 五支 10 mL 量筒各裝 5 mL 液體，各加 5 g 藥粉（每粒 0.1 g）；
         體積以「液體＋藥粉」相加近似。C 再加 1.5 g（1.0 mL），全程不超過 10 mL */
  const LIQ = [                                                  /* 名稱、密度、溶解度、最多能溶（g/5 mL） */
    ['水', 'Water', 1.0, 1000, 50, WATER], ['A', 'A', 1.8, 100, 9, '#c7b5f2'], ['B', 'B', 1.7, 0.1, 0, '#8fb8ff'], ['C', 'C', 0.9, 20, 0.9, '#7fe0c0'], ['D', 'D', 0.8, 150, 6, '#f2b8cf']
  ];
  const ROW = 6, ROWS = Array(12).fill(ROW);
  function step5(c, u, t) {
    title(c, tr('量藥粉體積：哪種液體很快飽和，藥粉又會沉？', 'Which liquid saturates quickly and lets the powder sink?'));
    const Zb = 384, HT = 172, pick = E(u, 4.9, 5.4);
    txt(c, tr('密度 g/mL', 'Density g/mL'), 24, 130, 22, d, {align: 'left', max: 208});
    txt(c, tr('溶解度 g/100 g', 'Solubility g/100 g'), 24, 160, 22, d, {align: 'left', max: 208});
    /* 左側：一份藥粉 */
    for (let i = 0; i < 26; i++) { const [px, pz] = heap(i, 112, 262, [9, 7, 5, 3, 2], 10, 9); cube(c, px, pz, 8, (hash(i) - 0.5) * 0.6, y); }
    line(c, 56, 270, 168, 270, rgba(w, 0.8), 4);
    txt(c, tr('各加藥粉 5 g', '5 g of powder'), 112, 300, 24, y, {max: 176});
    txt(c, tr('密度 1.5 g/mL', '1.5 g/mL'), 112, 332, 24, y, {max: 176});

    fade(c, E(u, 5.5, 6), () => {                              /* 示範量取 1.5 g，讓總體積留在 10 mL 刻度內 */
      txt(c, tr('C 再加 1.5 g', 'C: add 1.5 g'), 112, 392, 24, g, {max: 176});
      txt(c, tr('液面升 1.0 mL', 'Level +1.0 mL'), 112, 424, 24, g, {max: 176});
    });

    LIQ.forEach(([zh, en, den, sol, cap, col], i) => {
      const x = 276 + i * 148, isC = i === 3, isB = i === 2;
      const t0 = 1 + i * 0.12, fallen = k => clamp((u - t0 - k * 0.022) / 0.7);
      let inside = 0;
      for (let k = 0; k < 50; k++) inside += clamp((fallen(k) - 0.6) / 0.4);
      const more = k => clamp((u - 5.5 - k * 0.04) / 0.6);
      let extra = 0;
      if (isC) for (let k = 0; k < 15; k++) extra += clamp((more(k) - 0.6) / 0.4);
      /* B 的藥粉浮著，只排開等重的液體；其餘是全部沉入或溶解 */
      const v = 5 + inside * 0.1 / (isB ? den : 1.5) + extra * 0.1 / 1.5;
      const hot = isC ? pick : 0;
      if (hot > 0) box(c, x - 72, 80, 144, 386, rgba(g, hot), rgba(g, 0.1 * hot), 12, 3);
      fade(c, isC ? 1 : 1 - 0.45 * pick, () => {
        txt(c, tr(zh, en), x, 100, 28, col);
        txt(c, num(den, 1), x, 130, 24, w);
        txt(c, String(sol), x, 160, 24, w);
        cylinder(c, {
          x, z: Zb, wd: 62, ht: HT, max: 10, v, step: 1, major: 5, col,
          inner(at) {
            const zs = at(v), put = (k, q, tx, tz, s) => cube(c, lerp(x + (hash(k) - 0.5) * 34, tx, q), lerp(192, tz, q * q), s, (hash(k) - 0.5) * 0.6, y);
            for (let k = 0; k < 50; k++) {
              const q = fallen(k);
              if (q <= 0) continue;
              if (isB) {                                       /* 浮在液面：約 88% 沒入 */
                const [px, pz] = heap(k, x, zs + 50, ROWS, 9.2, 7.6);
                put(k, q, px, pz + Math.sin(t * 2 + px) * 0.8, 7.6);
                continue;
              }
              const [px, pz] = heap(k, x, Zb - 1, ROWS, 9.2, 7.6), j = 49 - k;
              const melts = isC ? j < 9 : true, m = melts ? E(u, 2.8 + (isC ? j * 0.1 : j * 0.03), 3.3 + (isC ? j * 0.1 : j * 0.03)) : 0;
              put(k, q, px, pz, 7.6 * (1 - m));
              if (m > 0) {
                const fz = lerp(zs + 14, Zb - 4, hash(k + 60)) + Math.cos(t + k) * 2, fx = x + (hash(k + 90) - 0.5) * 48;
                dot(c, lerp(px, fx, m), isC ? lerp(pz, zs + 14 + hash(k + 60) * 42 + Math.cos(t + k) * 2, m) : lerp(pz, fz, m), rgba(y, 0.8 * m), 2.6);
              }
            }
            if (isC) for (let k = 0; k < 15; k++) { const q = more(k); if (q > 0) { const [px, pz] = heap(41 + k, x, Zb - 1, ROWS, 9.2, 7.6); put(k + 70, q, px, pz, 7.6); } }
          }
        });
        const a = E(u, 4.1, 4.6);
        txt(c, isB ? tr('藥粉浮起', 'Floats') : isC ? tr('飽和又下沉', 'Sinks') : tr('全部溶掉', 'Dissolves'), x, 422, 24, isC ? g : o, {a, max: 140});
        txt(c, isB ? tr('幾乎不溶', 'Insoluble') : isC ? tr('只溶 0.9 g', 'Only 0.9 g') : tr('可溶 ' + cap + ' g', 'Holds ' + cap + ' g'), x, 450, 22, w, {a, max: 140});
      });
      if (isC) {                                               /* 再加 1.5 g：液面上升 1.0 mL */
        const zA = Zb - HT * (5 + 5 / 1.5) / 10, zB = Zb - HT * v / 10, a = E(u, 5.4, 5.7);
        fade(c, a, () => { line(c, x - 58, zA, x - 34, zA, w, 2.5); line(c, x - 58, zB, x - 34, zB, w, 2.5); });
      }
    });
    footer(c, tr('選 C：飽和後再加藥粉，液面上升量＝藥粉體積', 'Choose C: once saturated, the rise = powder volume'), E(u, 6.6, 7.1));
  }

  mount('sat', (c, {n, u, t}) => [step1, step2, step3, step4, step5][n - 1](c, u, t));
})();
