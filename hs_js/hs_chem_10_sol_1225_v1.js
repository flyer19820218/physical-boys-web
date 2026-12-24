/* hs_chem_10 動畫 3：溶解度曲線、結晶與單位換算（cvs-sol，960 × 540） */
(() => {
  'use strict';
  const {
    w, d, b, y, o, g, WATER, DARK,
    clamp, E, num, lerp, rgba, hash,
    txt, line, vec, dot, box, fade, title, footer,
    surf, beaker, mount
  } = window.C10;

  const CLEAR = '150,205,225', SALT = b, METAL = '#aebdc4';

  /* 溶解度（g/100 g 水），每 10 °C 一筆的標準近似值；中間用平滑內插 */
  const KNO3 = [13.3, 20.9, 31.6, 45.8, 63.9, 85.5, 110, 138, 169];
  const NACL = [35.7, 35.8, 36.0, 36.3, 36.6, 37.0, 37.3, 37.8, 38.4];
  function S(tab, T) {
    const i = Math.min(tab.length - 2, Math.max(0, Math.floor(T / 10))), f = T / 10 - i;
    const p1 = tab[i], p2 = tab[i + 1], p0 = i ? tab[i - 1] : 2 * p1 - p2, p3 = i + 2 < tab.length ? tab[i + 2] : 2 * p2 - p1;
    const m1 = (p2 - p0) / 2, m2 = (p3 - p1) / 2, f2 = f * f, f3 = f2 * f;
    return (2 * f3 - 3 * f2 + 1) * p1 + (f3 - 2 * f2 + f) * m1 + (3 * f2 - 2 * f3) * p2 + (f3 - f2) * m2;
  }
  function curve(c, tab, X, Z, T1, col, lw = 5) {
    c.save();
    c.beginPath();
    for (let T = 0; T <= T1; T += 1) c.lineTo(X(T), Z(S(tab, T)));
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = c.lineJoin = 'round';
    c.stroke();
    c.restore();
  }
  /* 硝酸鉀晶體：斜方柱狀小晶體 */
  function crystal(c, x, z, s, ang) {
    if (s <= 0.02) return;
    c.save();
    c.translate(x, z); c.rotate(ang); c.scale(s, s);
    c.beginPath();
    [[-15, 0], [-10, -6], [10, -6], [15, 0], [10, 6], [-10, 6]].forEach(q => c.lineTo(q[0], q[1]));
    c.closePath();
    const gr = c.createLinearGradient(0, -6, 0, 6);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#ffe9a0');
    c.fillStyle = gr; c.fill();
    c.strokeStyle = '#c9a83c'; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(-13, 0); c.lineTo(13, 0); c.stroke();
    c.restore();
  }

  /* 1 ── 兩條曲線；游標由 20 °C 走到 60 °C，兩杯 100 g 水裡能溶的量跟著變 */
  function step1(c, u, t) {
    title(c, tr('溶解度曲線：升溫後，誰能多溶很多？', 'Solubility curves: which salt gains most on heating?'));
    const X = T => 96 + T * 5.1, Z = v => 402 - v * 1.6;
    line(c, X(0), Z(0), X(82), Z(0), w, 3);
    line(c, X(0), Z(0), X(0), Z(178), w, 3);
    [0, 20, 40, 60, 80].forEach(T => txt(c, String(T), X(T), 424, 22, d));
    [50, 100, 150].forEach(v => {
      line(c, X(0), Z(v), X(80), Z(v), rgba(d, 0.25), 1.5);
      txt(c, String(v), X(0) - 10, Z(v), 22, d, {align: 'right'});
    });
    txt(c, tr('溫度（°C）', 'Temperature (°C)'), X(40), 452, 24, w);
    txt(c, tr('溶解度（g/100 g 水）', 'Solubility (g/100 g water)'), 50, 100, 24, w, {align: 'left', max: 330});
    curve(c, NACL, X, Z, 80 * E(u, 0.4, 2), SALT);
    curve(c, KNO3, X, Z, 80 * E(u, 0.9, 2.6), y);
    txt(c, 'KNO_3', X(48), 220, 28, y, {align: 'right', a: E(u, 2.2, 2.6)});
    txt(c, 'NaCl', X(75), Z(38) + 26, 28, SALT, {a: E(u, 1.7, 2.1)});

    const on = E(u, 2.8, 3.3), T = lerp(20, 60, E(u, 3.8, 6.1)), k = S(KNO3, T), n = S(NACL, T);
    fade(c, on, () => {
      line(c, X(T), Z(0), X(T), Z(Math.max(k, n)), w, 2.5, true);
      dot(c, X(T), Z(k), w, 10); dot(c, X(T), Z(k), y, 7);
      dot(c, X(T), Z(n), w, 10); dot(c, X(T), Z(n), SALT, 7);

      txt(c, tr('100 g 水最多溶解', '100 g of water can dissolve'), 745, 112, 26, w, {max: 380});
      txt(c, num(T, 0) + ' °C', 745, 156, 34, T > 40 ? o : w);
      [[640, KNO3, k, y, 'KNO_3'], [850, NACL, n, SALT, 'NaCl']].forEach(([x, tab, v, col, name], j) => {
        const B = {x, y: 404, w: 168, h: 164};
        beaker(c, {
          ...B, level: 0.76, col: CLEAR, colA: 0.45, ticks: false, spout: false,
          inner(cc) {
            const zs = surf(B, 0.76);
            for (let i = 0; i < 22; i++) {
              const q = clamp((v / 5 - i + 0.25) * 1.2);          /* 每顆 5 g：溶得下才一顆顆落進水裡 */
              if (q <= 0) continue;
              const gx = x - 60 + ((i * 5) % 11) * 12 + (hash(i + j * 50) - 0.5) * 6 + Math.sin(t * 1.2 + i) * 2.5;
              const gz = zs + 24 + ((i * 3) % 5) * 19 + (hash(i + 30 + j * 50) - 0.5) * 6 + Math.cos(t * 1.1 + i * 2) * 2;
              dot(cc, gx, lerp(zs + 4, gz, W5.ease(q)), rgba(col, clamp(q * 2)), 6.5);
            }
          }
        });
        txt(c, name, x, 172, 28, col);
        txt(c, num(v, 1) + ' g', x, 436, 30, col);
      });
    });
    footer(c, tr('20 → 60 °C：KNO_3 多溶 78.4 g，NaCl 只多 1.3 g', '20 → 60 °C: KNO_3 gains 78.4 g, NaCl only 1.3 g'), E(u, 6.5, 7));
  }

  /* 2 ── 60 °C 飽和 KNO3 冷卻到 20 °C：狀態點沿曲線下滑，多出來的變晶體 */
  const HOT = S(KNO3, 60), COLD = S(KNO3, 20), OUT = HOT - COLD, NC = 16;
  const tempAt = u => lerp(60, 20, clamp((u - 1.6) / 3.8));
  const BORN = Array.from({length: NC}, (_, i) => {          /* 第 i 粒晶體析出的時刻 */
    let s = 1.6;
    while (s < 5.4 && HOT - S(KNO3, tempAt(s)) < OUT * (i + 0.4) / NC) s += 0.02;
    return s;
  });
  function step2(c, u, t) {
    title(c, tr('熱飽和 KNO_3 冷卻：溶不下的變成晶體', 'Cool hot saturated KNO_3: the excess crystallizes'));
    const B = {x: 180, y: 452, w: 236, h: 230}, LV = 0.76, T = tempAt(u), now = S(KNO3, T), zs = surf(B, LV), bot = surf(B, 0);
    const PILE = [[7, 0], [5, 1], [4, 2]];
    const spot = i => {
      let q = i;
      for (const [n, row] of PILE) {
        if (q < n) return [B.x - 12 + (q - (n - 1) / 2) * 25, bot - 1 - row * 12];
        q -= n;
      }
      return [B.x, bot];
    };
    beaker(c, {
      ...B, level: LV, col: CLEAR, colA: 0.45, ticks: false, spout: false,
      inner(cc) {
        for (let i = 0; i < 22; i++) {
          const x = B.x - 92 + ((i * 7) % 11) * 15.5 + (hash(i) - 0.5) * 8 + Math.sin(t * 1.3 + i) * 3;
          const z = zs + 26 + ((i * 3) % 5) * 23 + (hash(i + 40) - 0.5) * 8 + Math.cos(t * 1.1 + i * 2) * 2.5;
          if (i >= NC) { dot(cc, x, z, y, 6.5); continue; }
          const q = u - BORN[i], fall = clamp((q - 0.25) / 0.8), [px, pz] = spot(i);
          if (q < 0.25) dot(cc, x, z, rgba(y, 1 - clamp(q / 0.25)), 6.5);
          crystal(cc, lerp(x, px, W5.ease(fall)), lerp(z, pz, fall * fall), clamp(q / 0.3), lerp(hash(i) * 3, (hash(i + 9) - 0.5) * 0.5, fall));
        }
        /* 溫度計 */
        const tx = B.x + 86, h = 40 + (T - 20) * 2.4;
        box(cc, tx - 7, 158, 14, 232, 'rgba(230,245,250,0.9)', 'rgba(230,245,250,0.2)', 7, 2);
        line(cc, tx, 390, tx, 384 - h, W5.COL.red, 5);
        dot(cc, tx, 392, W5.COL.red, 11);
      }
    });
    txt(c, num(T, 0) + ' °C', B.x + 86, 134, 32, T > 40 ? o : b);
    txt(c, tr('水 100 g', 'Water 100 g'), 62, 136, 25, WATER, {align: 'left', max: 180});
    const L = 318;
    txt(c, tr('溶解中', 'Dissolved'), L, 270, 25, y, {align: 'left', max: 130});
    txt(c, num(now, 1) + ' g', L, 304, 28, y, {align: 'left', max: 130});
    fade(c, E(u, 1.9, 2.4), () => {
      txt(c, tr('晶體', 'Crystals'), L, 370, 25, w, {align: 'left', max: 130});
      txt(c, num(HOT - now, 1) + ' g', L, 404, 28, w, {align: 'left', max: 130});
    });

    const X = q => 548 + q * 3.7, Z = v => 408 - v * 2.2;
    fade(c, E(u, 0.2, 0.8), () => {
      line(c, X(0), Z(0), X(72), Z(0), w, 3);
      line(c, X(0), Z(0), X(0), Z(126), w, 3);
      [20, 40, 60].forEach(q => txt(c, String(q), X(q), 430, 22, d));
      txt(c, '°C', X(74), 430, 22, d);
      txt(c, tr('溶解度（g/100 g 水）', 'Solubility (g/100 g water)'), 480, 108, 24, w, {align: 'left', max: 420});
      curve(c, KNO3, X, Z, 63, rgba(y, 0.85));
      line(c, X(0), Z(HOT), 834, Z(HOT), rgba(o, 0.8), 2, true);
      txt(c, '110', X(0) - 9, Z(HOT), 23, o, {align: 'right'});
    });
    const low = E(u, 5.2, 5.7);
    fade(c, low, () => {
      line(c, X(0), Z(COLD), 834, Z(COLD), rgba(b, 0.8), 2, true);
      txt(c, '31.6', X(0) - 9, Z(COLD), 23, b, {align: 'right'});
    });
    dot(c, X(T), Z(now), w, 12); dot(c, X(T), Z(now), T > 40 ? o : b, 8);
    const drop = E(u, 5.6, 6.2);
    if (drop > 0) vec(c, 826, Z(HOT) + 2, 826, lerp(Z(HOT) + 3, Z(COLD) - 2, drop), w, 5);
    txt(c, tr('析出', 'Crystals'), 840, 236, 25, w, {align: 'left', a: drop, max: 104});
    txt(c, '78.4 g', 840, 270, 28, w, {align: 'left', a: drop, max: 104});
    footer(c, tr('析出 110 − 31.6 = 78.4 g，剩下的溶液仍然飽和', '110 − 31.6 = 78.4 g crystallizes; solution stays saturated'), E(u, 6.5, 7));
  }

  /* 3 ── 吊秤＋100 cm³ 金屬塊（鋁，270 g）慢慢沒入飽和 KNO3 */
  function step3(c, u, t) {
    title(c, tr('用浮力量密度：減輕多少，就排開多少', 'Density by buoyancy: mass lost = solution displaced'));
    const TABLE = 456, B = {x: 214, y: TABLE - 4, w: 206, h: 130}, CAP = 560;
    const down = 116 * E(u, 1.3, 4), BW = 96, BH = 62, BX = B.x;
    const top = 226 + down, base = top + BH;                 /* 金屬塊上緣、下緣 */
    /* 液面：380 mL 的液體＋沒入體積（全沒入 100 mL），解一次線性方程 */
    const full = B.h - 14, per = full / CAP, z0 = surf(B, 380 / CAP);
    const sub = base <= z0 ? 0 : clamp((base - z0) / (BH - 100 * per));
    const LV = (380 + 100 * sub) / CAP, read = 270 - 115 * sub, sz = 92 + down;

    if (window.ChemGlass) {
      ChemGlass.stand(c, {x: 360, y: TABLE, h: 372, clampY: sz + 14, clampX: 284});
    }
    line(c, 60, TABLE, 446, TABLE, rgba(d, 0.8), 3);
    const block = cc => {
      line(cc, BX, sz + 62, BX, top - 6, w, 2.5);
      const gr = cc.createLinearGradient(BX - BW / 2, 0, BX + BW / 2, 0);
      gr.addColorStop(0, '#74868f'); gr.addColorStop(0.3, '#e6eef1'); gr.addColorStop(0.55, METAL); gr.addColorStop(1, '#66777f');
      cc.save();
      cc.fillStyle = gr;
      cc.beginPath();
      cc.moveTo(BX - BW / 2, top); cc.lineTo(BX - BW / 2, base - 9);
      cc.ellipse(BX, base - 9, BW / 2, 9, 0, Math.PI, 0, true);
      cc.lineTo(BX + BW / 2, top); cc.closePath(); cc.fill();
      cc.beginPath(); cc.ellipse(BX, top, BW / 2, 9, 0, 0, Math.PI * 2);
      cc.fillStyle = '#dce6ea'; cc.fill(); cc.strokeStyle = '#7b8c94'; cc.lineWidth = 1.5; cc.stroke();
      cc.restore();
      txt(cc, '100 cm^3', BX, top + 32, 22, DARK, {max: 92});
    };
    block(c);                                                /* 還在空氣中的部分；沒入的部分由燒杯內層再畫一次 */
    beaker(c, {...B, level: LV, col: CLEAR, colA: 0.5, ticks: false, spout: false, inner: block});
    /* 吊秤本體 */
    box(c, BX - 72, sz, 144, 58, '#dfe7ea', '#2c4a42', 12, 3);
    box(c, BX - 58, sz + 9, 116, 40, null, '#0b1a15', 6);
    txt(c, num(read, 0) + ' g', BX, sz + 30, 30, y, {max: 108});
    c.save();
    c.strokeStyle = w; c.lineWidth = 3; c.beginPath(); c.arc(BX, sz + 63, 5, 0, Math.PI * 2); c.stroke();
    c.restore();
    /* 浮力 */
    fade(c, sub, () => {
      vec(c, 138, 412, 138, 412 - 64 * sub, o, 6);
    });
    const fb = E(u, 3.8, 4.3);
    txt(c, tr('浮力', 'Buoyant'), 98, tr(380, 366), tr(26, 22), o, {align: 'right', a: fb, max: 92});
    txt(c, tr('', 'force'), 98, 394, 22, o, {align: 'right', a: fb, max: 92});

    /* 右側：讀數長條 1.62 px = 1 g */
    const X = 452, P = 1.62;
    txt(c, tr('空氣中', 'In air'), X, 112, 26, w, {align: 'left'});
    box(c, X, 132, 270 * P, 44, null, METAL, 5);
    txt(c, '270 g', X + 135 * P, 155, 28, DARK);
    fade(c, E(u, 1.4, 1.9), () => {
      txt(c, tr('沒入溶液中', 'Submerged'), X, 208, 26, w, {align: 'left'});
      box(c, X, 228, read * P, 44, null, METAL, 5);
      txt(c, num(read, 0) + ' g', X + 78 * P, 251, 28, DARK);
      if (sub > 0.02) box(c, X + read * P + 2, 228, (270 - read) * P - 2, 44, o, rgba(o, 0.18), 5, 3);
      txt(c, tr('少了 115 g', '−115 g'), X + 212 * P, 251, 27, o, {a: E(u, 4, 4.4), max: 178});
    });
    /* 排開的那一塊溶液 */
    const cube = E(u, 4.6, 5.3);
    if (cube > 0) {
      vec(c, X + 212 * P, 280, X + 212 * P, 280 + 26 * cube, o, 5);
      fade(c, cube, () => {
        const x = X + 212 * P - 52, z = 336, s = 96, q = 20;
        c.save();
        c.lineJoin = 'round'; c.strokeStyle = 'rgba(225,245,252,0.9)'; c.lineWidth = 2.5;
        [[[x, z], [x + q, z - q], [x + s + q, z - q], [x + s, z]], [[x + s, z], [x + s + q, z - q], [x + s + q, z + s - q], [x + s, z + s]], [[x, z], [x + s, z], [x + s, z + s], [x, z + s]]].forEach((p, i) => {
          c.beginPath(); p.forEach(v => c.lineTo(v[0], v[1])); c.closePath();
          c.fillStyle = ['rgba(200,235,248,0.55)', 'rgba(100,165,190,0.55)', 'rgba(150,205,225,0.5)'][i]; c.fill(); c.stroke();
        });
        c.restore();
        txt(c, '115 g', x + s / 2, z + s / 2, 29, w);
        txt(c, tr('排開的溶液', 'Displaced solution'), x - 22, 364, 26, w, {align: 'right', max: 244});
        txt(c, '100 cm^3', x - 22, 402, 28, WATER, {align: 'right'});
      });
    }
    footer(c, tr('溶液密度 = 115 g ÷ 100 mL = 1.15 g/mL', 'Solution density = 115 g ÷ 100 mL = 1.15 g/mL'), E(u, 6.4, 6.9));
  }

  /* 4 ── 1 L 飽和溶液拆成 KNO3 303 g＋水 847 g，再取出「100 g 水」那一份 */
  function step4(c, u) {
    title(c, tr('3.0 M 換成「每 100 g 水溶多少」', 'From 3.0 M to grams per 100 g of water'));
    const P = 0.68, X = 90, Z = 178, H = 56, KW = 303 * P, WW = 847 * P, gap = 14 * E(u, 2.2, 2.8), XW = X + KW + gap;
    const grow = E(u, 0.5, 1.4), cut = E(u, 1.7, 2.4), cells = E(u, 3.9, 4.4), pull = E(u, 5.1, 5.9);
    txt(c, tr('1 L 飽和溶液：1000 mL × 1.15 g/mL = 1150 g', '1 L of saturated solution: 1000 mL × 1.15 g/mL = 1150 g'), 480, 110, 26, w, {a: E(u, 0.1, 0.6), max: 880});
    /* 未拆開時整條是溶液 */
    box(c, X, Z, (KW + WW) * grow, H, null, rgba(b, 0.55 * (1 - cut)), 4);
    fade(c, cut, () => {
      box(c, X, Z, KW, H, null, y, 4);
      box(c, XW, Z, WW, H, null, rgba(WATER, 0.8), 4);
    });
    txt(c, '1150 g', X + (KW + WW) / 2, Z + H / 2, 30, w, {a: E(u, 1, 1.4) * (1 - E(u, 1.7, 2))});
    const lab = E(u, 2.2, 2.7), away = 1 - E(u, 3.5, 3.9);
    txt(c, '303 g', X + KW / 2, Z + H / 2, 28, DARK, {a: lab * away});
    txt(c, '847 g', XW + WW / 2, Z + H / 2, 28, DARK, {a: E(u, 2.9, 3.3) * away});
    txt(c, tr('KNO_3：3.0 × 101 = 303 g', 'KNO_3: 3.0 × 101 = 303 g'), X, Z - 24, 25, y, {align: 'left', a: lab, max: 330});
    txt(c, tr('水：1150 − 303 = 847 g', 'Water: 1150 − 303 = 847 g'), X + KW + 14 + WW, Z - 24, 25, WATER, {align: 'right', a: E(u, 2.9, 3.3), max: 380});
    /* 兩條都切成 8.47 份：每份 100 g 水配 35.8 g KNO3 */
    const pk = KW / 8.47, pw = WW / 8.47;
    fade(c, cells, () => {
      for (let i = 1; i < 9; i++) {
        line(c, X + i * pk, Z, X + i * pk, Z + H, DARK, 2.5);
        line(c, XW + i * pw, Z, XW + i * pw, Z + H, DARK, 2.5);
      }
      for (let i = 0; i < 8; i++) txt(c, '100', XW + (i + 0.5) * pw, Z + H / 2, 23, DARK, {max: 52});
      txt(c, tr('水每 100 g 切一份，KNO_3 也平分成同樣份數', 'Cut the water every 100 g; share KNO_3 equally'), 480, Z + H + 28, 25, w, {max: 860, a: u < 5.5 ? 1 - E(u, 4.9, 5.15) : E(u, 5.8, 6.1)});
      box(c, X, Z, pk, H, w, null, 3, 3);
      box(c, XW, Z, pw, H, w, null, 3, 3);
    });
    /* 第一份放大拉下來：3.2 px = 1 g */
    if (pull > 0.01) {
      const K = 3.2, z = 336, h = 76, kx = 250, wx = kx + 35.8 * K + 14;
      const put = (x0, w0, x1, w1, col, s, colT) => {
        const xx = lerp(x0, x1, pull), ww = lerp(w0, w1, pull), zz = lerp(Z, z, pull), hh = lerp(H, h, pull);
        box(c, xx, zz, ww, hh, w, col, 5, 3);
        txt(c, s, xx + ww / 2, zz + hh / 2, 30, colT, {a: E(u, 5.8, 6.1), max: ww - 8});
      };
      put(X, pk, kx, 35.8 * K, y, '35.8 g', DARK);
      put(XW, pw, wx, 100 * K, WATER, tr('水 100 g', 'Water 100 g'), DARK);
      txt(c, 'KNO_3', kx + 57, z + h + 26, 26, y, {a: E(u, 5.8, 6.1)});
      txt(c, '303 ÷ 847 × 100 = 35.8', wx + 160, z + h + 26, 26, w, {a: E(u, 6.1, 6.5), max: 340});
    }
    footer(c, tr('3.0 M 飽和溶液 → 35.8 g/100 g 水', '3.0 M saturated → 35.8 g/100 g water'), E(u, 6.6, 7.1));
  }

  /* 5 ── 三種數據先拆成「溶質｜水」，再把水放大成 100 g 比長條 */
  function step5(c, u) {
    title(c, tr('先統一成每 100 g 水，再比大小', 'Convert to per 100 g water, then compare'));
    const BASE = 456, PX = 1.42, rows = [
      [tr('甲','P'), tr('75 g 飽和液含 25 g', '75 g dries to 25 g'), 25, 50, '× 2', 50],
      [tr('乙','Q'), tr('飽和溶液 37.5%', 'Saturated: 37.5%'), 37.5, 62.5, '× 1.6', 60],
      [tr('丙','R'), tr('加 5 g 丙＝蒸發 5 g 水', '+5 g R = −5 g water'), 5, 5, '× 20', 100]
    ];
    const col = [b, g, y], rank = E(u, 6.3, 6.7);
    line(c, 50, BASE, 910, BASE, rgba(w, 0.7), 3);
    rows.forEach(([name, raw, sol, wat, mul, val], i) => {
      const x0 = 38 + i * 302, cx = x0 + 140, a = E(u, 0.2 + i * 0.35, 0.7 + i * 0.35);
      fade(c, a, () => {
        box(c, x0, 90, 280, 146, rgba(col[i], 0.8), '#13352e', 12, 2.5);
        txt(c, name, x0 + 28, 116, 28, col[i]);
        txt(c, raw, x0 + 50, 116, 22, w, {align: 'left', max: 224});
      });
      /* 原始數據的溶質｜水 */
      const s1 = E(u, 1 + i * 0.4, 1.6 + i * 0.4), W = 248, f = sol / (sol + wat), sx = x0 + 16;
      fade(c, s1, () => {
        box(c, sx, 146, W * f - 2, 42, null, col[i], 4);
        box(c, sx + W * f + 2, 146, W * (1 - f) - 2, 42, null, rgba(WATER, 0.75), 4);
        txt(c, num(sol, sol % 1 ? 1 : 0) + ' g', sx + W * f / 2, 168, 24, DARK, {max: W * f - 6});
        txt(c, num(wat, wat % 1 ? 1 : 0) + ' g', sx + W * (f + 1) / 2, 168, 24, DARK);
        txt(c, tr('溶質', 'Solute'), sx + W * f / 2, 212, 22, col[i], {max: 100});
        txt(c, tr('水', 'Water'), sx + W * (f + 1) / 2, 212, 22, WATER);
      });
      /* 換成 100 g 水：左為水 100 g、右為能溶的溶質 */
      const up = E(u, 2.8 + i * 0.7, 3.8 + i * 0.7), h = val * PX * up;
      if (up > 0.01) {
        box(c, cx - 92, BASE - 100 * PX * up, 70, 100 * PX * up, null, rgba(WATER, 0.3), 4);
        box(c, cx + 8, BASE - h, 90, h, null, col[i], 4);
        const la = E(u, 3.4 + i * 0.7, 3.9 + i * 0.7);
        txt(c, tr('水', 'Water'), cx - 57, BASE - 62, 23, w, {a: la, max: 66});
        txt(c, '100 g', cx - 57, BASE - 32, 23, w, {a: la, max: 66});
        txt(c, num(val, 0) + ' g', cx + 53, BASE - 26, 28, DARK, {a: la, max: 74});
        txt(c, mul, cx + 53, BASE - h - 22, 25, w, {a: la * (1 - E(u, 5.9, 6.3))});
        fade(c, rank, () => txt(c, name, cx + 53, BASE - h - 24, 32, col[i]));
      }
    });
    footer(c, tr('溶解度：丙 100 ＞ 乙 60 ＞ 甲 50（g/100 g 水）', 'Solubility: R 100 > Q 60 > P 50 (g/100 g water)'), E(u, 6.6, 7.1));
  }

  mount('sol', (c, {n, u, t}) => [step1, step2, step3, step4, step5][n - 1](c, u, t));
})();
