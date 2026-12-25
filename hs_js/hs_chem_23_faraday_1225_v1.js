/* hs_chem_23：法拉第定律：數電子（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, TAU, ph, clamp, lerp, rgba, fade, fitText, line, vec, dot, ball, electron, box, chip, wire, flow, source, plate, bubbles, frame, mount} = C23;
  const RED = '#ff4d4d', AG = '#e9edf2', CU = '#d57f55', CUI = '#5c9df0', HY = '#ffd9b8', OX = '#ff8a80', INERT = '#6f7d80', INK = '#0d201a';
  const SBLUE = '#2878e6', SCLEAR = '#c4dce4';
  const run = (p, a, z) => clamp((p - a) / (z - a));

  /* 安培計：指針固定在讀數位置（on＝通電 0..1） */
  function meter(c, x, z, r, on) {
    dot(c, x, z, '#13352e', r);
    c.save(); c.strokeStyle = RED; c.lineWidth = 3; c.beginPath(); c.arc(x, z, r, 0, TAU); c.stroke();
    c.strokeStyle = rgba(w, 0.8); c.lineWidth = 2; c.beginPath(); c.arc(x, z + 2, r * 0.76, Math.PI * 1.18, Math.PI * 1.82); c.stroke(); c.restore();
    const a = Math.PI * lerp(1.2, 1.62, on);
    line(c, x, z - 3, x + Math.cos(a) * r * 0.7, z + Math.sin(a) * r * 0.7, y, 3); dot(c, x, z - 3, y, 3.5);
    fitText(c, (2 * on).toFixed(1) + ' A', x, z + r * 0.46, 22, w, r * 1.6);
  }
  /* 碼錶：錶面一圈 60 分鐘，掃過的扇形＝經過的時間 */
  function watch(c, x, z, r, sec, text) {
    box(c, x - 9, z - r - 18, 18, 16, '#c9d6d0', '#8b9a94', 4, 2);
    dot(c, x, z, '#c9d6d0', r); dot(c, x, z, '#13352e', r - 7);
    const a = -Math.PI / 2 + sec / 3600 * TAU, R = r - 16;
    c.save(); c.fillStyle = rgba(y, 0.28); c.beginPath(); c.moveTo(x, z); c.arc(x, z, R, -Math.PI / 2, a); c.closePath(); c.fill(); c.restore();
    for (let i = 0; i < 12; i++) { const q = i * TAU / 12, k = i % 3 ? 7 : 12; line(c, x + Math.cos(q) * (r - 11), z + Math.sin(q) * (r - 11), x + Math.cos(q) * (r - 11 - k), z + Math.sin(q) * (r - 11 - k), w, i % 3 ? 2 : 3); }
    line(c, x, z, x + Math.cos(a) * R, z + Math.sin(a) * R, y, 4); dot(c, x, z, y, 6);
    chip(c, text, x, z + r + 30, y, 26);
  }
  /* 一顆會漂的離子：由 x0 漂到 x1，兩端淡入淡出 */
  function drift(c, x0, x1, z, r, col, label, q) {
    fade(c, Math.min(1, q * 6, (1 - q) * 6), () => ball(c, lerp(x0, x1, q), z + 3 * Math.sin(q * 9), r, col, label, 22));
  }
  /* 陰極上析出的金屬原子（貼在朝陽極那一面，由下往上、一層一層） */
  function deposit(c, x, zb, r, cnt, rows, col) {
    for (let i = 0; i < Math.ceil(cnt); i++) {
      const s = clamp(cnt - i), L = Math.floor(i / rows);
      fade(c, s, () => ball(c, x - r - L * r * 1.75, zb - (i % rows) * r * 2 - (L % 2) * r, r, col));
    }
  }
  /* 電解槽（惰性電極）：左陽極、右陰極。live＝離子漂移用的時間，on＝通電 */
  function cell(c, O) {
    const {cx, base, wd, ht, ax, kx, top, bot, liq, alpha, cat, catCol, an, atoms, rows, metal, t, on, r = 24} = O;
    const rods = () => { plate(c, ax - 9, top, 18, bot - top, INERT); plate(c, kx - 9, top, 18, bot - top, INERT); };
    rods();
    ChemGlass.beaker(c, {x: cx, y: base, w: wd, h: ht, level: 0.85, col: [1, 3, 5].map(i => parseInt(liq.slice(i, i + 2), 16)).join(','), colA: alpha, ticks: false, spout: false, inner: (_, G) => {
      const surf = G.surfY + 4;
      rods(); deposit(c, kx - 9, bot - O.dr, O.dr, atoms, rows, metal);
      const L = ax + 9 + r + 10, R = kx - 9 - r - O.dr * 2 - 6, ra = 30;
      if (on) bubbles(c, ax + 17, bot - 6, surf, t, 6, 5);
      if (on) drift(c, L, R, O.zs[0], r, catCol, cat, (t * 0.3) % 1);
      else ball(c, L + 3 * Math.sin(t * 2), O.zs[0] + 3 * Math.cos(t * 1.7), r, catCol, cat, 22);
      if (an) drift(c, R, L, O.zs[1], ra, g, an, (t * 0.3 + 0.35) % 1);
    }});
  }

  /* 1. 電量＝電流×時間 */
  function s1(c, p, u, t) {
    const q = run(p, 0.08, 0.95), on = ph(p, 0.02, 0.08), sec = Math.round(965 * q), Q = 2 * sec;
    const AX = 130, KX = 330, WZ = 120;
    const back = [[AX, 210], [AX, 190], [62, 190], [62, WZ], [105, WZ]], out = [[255, WZ], [452, WZ], [452, 190], [KX, 190], [KX, 210]];
    wire(c, back); wire(c, out);
    if (on > 0.5) { flow(c, back, t, 4, 0.36); flow(c, out, t, 7, 0.17); }
    source(c, 180, WZ, true, tr('電源', 'Supply'), 150, 56);
    meter(c, 352, WZ, 40, on);
    fade(c, on, () => { vec(c, 36, 120, 36, 186, RED, 5); fitText(c, tr('電流', 'I'), tr(48, 36), 212, 22, RED, 60); });
    cell(c, {cx: 230, base: 448, wd: 270, ht: 170, ax: AX, kx: KX, top: 205, bot: 406, liq: SBLUE, alpha: 0.42, cat: 'Cu²⁺', catCol: CUI, an: 'SO₄²⁻', atoms: 20 * q, rows: 10, metal: CU, dr: 5, zs: [331, 386], t, on: on > 0.5, r: 25});
    fitText(c, tr('電子', 'Electrons'), 385, 222, 22, b, 110, 'left');
    /* 碼錶 */
    fitText(c, tr('通電時間', 'Time'), 590, 100, 24, d, 200);
    watch(c, 590, 220, 72, sec, sec + ' s');
    /* 庫侖累積筒 */
    const X = 772, T = 128, B = 350, W = 86, lv = B - (B - T) * Q / 2000;
    fitText(c, tr('累積的電量（C）', 'Charge so far (C)'), 815, 100, 24, d, 210);
    box(c, X, T, W, B - T, null, '#13352e', 8);
    c.save(); W5.rr(c, X, T, W, B - T, 8); c.clip();
    c.fillStyle = rgba(b, 0.3); c.fillRect(X, lv, W, B - lv);
    for (let i = 0; i < 48; i++) {
      const z = B - 11 - Math.floor(i / 4) * 18.4;
      if (z - 8 > lv) electron(c, X + 13 + (i % 4) * 20 + 2 * Math.sin(t * 3 + i * 2.1), z + 1.5 * Math.cos(t * 2.6 + i), 8);
    }
    if (q > 0 && q < 1) for (let i = 0; i < 3; i++) { const f = (t * 1.1 + i / 3) % 1, z = lerp(T - 8, lv - 8, f); electron(c, X + 25 + i * 18, z, 8); }
    c.restore();
    box(c, X, T, W, B - T, w, null, 8, 2.5);
    [0, 1000, 2000].forEach(v => { const z = B - (B - T) * v / 2000; line(c, X + W, z, X + W + 10, z, w, 2); fitText(c, String(v), X + W + 14, clamp(z, T + 8, B - 8), 22, d, 60, 'left'); });
    fitText(c, '2.0 A × ' + sec + ' s = ' + Q + ' C', 705, 418, 32, q >= 1 ? y : w, 420);
    fitText(c, 'Q = I × t', 705, 378, 24, d, 200);
    frame(c, tr('電流 2.0 A，通電 965 s，流過多少電量？', 'A 2.0 A current for 965 s: how much charge?'),
      tr('1 A 就是每秒流過 1 C，電流乘時間就是電量', '1 A means 1 C each second, so charge = current × time'), ph(p, 0.5, 0.6));
  }

  /* 2. 庫侖 → 電子莫耳數：1930 C 剛好是 1 F 的五十分之一 */
  function s2(c, p, u) {
    const S = 46, GX = 440, GZ = 146, put = ph(p, 0.14, 0.28), cnt = 1 + 49 * run(p, 0.32, 0.56), dimm = ph(p, 0.6, 0.68);
    const pack = (x, z, seed) => {
      box(c, x + 2, z + 2, S - 4, S - 4, b, W5.mix('#13352e', b, 0.22), 6, 2);
      for (let i = 0; i < 4; i++) electron(c, x + 14 + (i % 2) * 18 + 2 * Math.sin(u * 3 + seed + i * 1.9), z + 14 + (i >> 1) * 18 + 2 * Math.cos(u * 2.7 + seed * 1.3 + i), 6.5);
    };
    fitText(c, tr('1 mol 電子 ≈ 96500 C ＝ 1 F', '1 mol e⁻ ≈ 96500 C = 1 F'), GX + S * 5, 104, 28, y, 460);
    for (let i = 0; i < 50; i++) box(c, GX + (i % 10) * S + 2, GZ + Math.floor(i / 10) * S + 2, S - 4, S - 4, rgba(d, 0.5), '#10291f', 6, 1.5);
    for (let i = 1; i < 50; i++) if (i < cnt) fade(c, Math.min(1, cnt - i) * lerp(1, 0.22, dimm), () => pack(GX + (i % 10) * S, GZ + Math.floor(i / 10) * S, i));
    box(c, GX - 7, GZ - 7, S * 10 + 14, S * 5 + 14, y, null, 10, 3);
    const PX = lerp(182, GX, put), PZ = lerp(200, GZ, put) - 34 * Math.sin(Math.PI * put);
    fitText(c, tr('剛才流過的電子', 'Electrons that passed'), 205, 130, 24, d, 330);
    fitText(c, '1930 C', 205, 290, 34, b, 300);
    box(c, 176, 194, S + 12, S + 12, rgba(b, 0.7), null, 8, 2);
    if (put > 0) fade(c, 0.35, () => pack(182, 200, 0));
    pack(PX, PZ, 0);
    if (dimm > 0) fade(c, dimm, () => { W5.glow(c, GX + S / 2, GZ + S / 2, 52, y, 0.3 + 0.12 * Math.sin(u * 4)); pack(GX, GZ, 0); box(c, GX, GZ, S, S, y, null, 7, 3.5); });
    fade(c, ph(p, 0.32, 0.38), () => fitText(c, cnt >= 50 ? tr('50 份才滿 1 mol', '50 packs make 1 mol') : tr('已放 ' + Math.floor(cnt) + ' 份', Math.floor(cnt) + ' packs so far'), 205, 340, 26, w, 340));
    fade(c, ph(p, 0.68, 0.76), () => fitText(c, 'n(e⁻) = 1930 C ÷ 96500 C/mol = 0.020 mol', 480, 424, 32, w, 860));
    frame(c, tr('把庫侖換成電子的莫耳數', 'Turn coulombs into moles of electrons'),
      tr('電量除以 96500，就是電子的莫耳數', 'Divide the charge by 96500 to get moles of electrons'), ph(p, 0.8, 0.88));
  }

  /* 3. 同樣 4 顆電子（代表 0.020 mol），能換幾個產物 */
  const PLX = 372;
  function s3(c, p, u) {
    const rows = [
      ['Ag⁺ + e⁻ → Ag', tr('陰極：1 個電子換 1 個 Ag', 'Cathode: 1 e⁻ per Ag'), '4 e⁻ → 4 Ag', tr('0.020 mol（2.16 g）', '0.020 mol (2.16 g)')],
      ['Cu²⁺ + 2e⁻ → Cu', tr('陰極：2 個電子換 1 個 Cu', 'Cathode: 2 e⁻ per Cu'), '4 e⁻ → 2 Cu', tr('0.010 mol（0.635 g）', '0.010 mol (0.635 g)')],
      ['2H⁺ + 2e⁻ → H₂', tr('陰極：2 個電子換 1 個 H₂', 'Cathode: 2 e⁻ per H₂'), '4 e⁻ → 2 H₂', '0.010 mol'],
      ['2H₂O → O₂ + 4H⁺ + 4e⁻', tr('陽極：放出 4 個電子得 1 個 O₂', 'Anode: 4 e⁻ given per O₂'), '1 O₂ + 4 e⁻', '0.0050 mol']];
    rows.forEach((R, r) => {
      const z = 125 + r * 92, a = 0.04 + r * 0.2, e = ph(p, a + 0.02, a + 0.13), m = ph(p, a + 0.13, a + 0.18), done = e > 0.97, X0 = PLX + 8;
      const bob = i => 2.5 * Math.sin(u * 2.2 + i * 1.7 + r), stick = 1 - m;
      box(c, 35, z - 42, 890, 84, rgba(d, 0.35), '#10291f', 10, 1.5);
      fade(c, 0.25 + 0.75 * ph(p, a - 0.04, a + 0.01), () => {
        fitText(c, R[0], 50, z - 17, 27, r === 3 ? o : g, 305, 'left');
        fitText(c, R[1], 50, z + 19, 22, w, 308, 'left');
        plate(c, PLX - 8, z - 38, 16, 76, r === 0 || r === 1 ? W5.mix(INERT, r ? CU : AG, m * 0.6).replace(/rgb\((\d+),(\d+),(\d+)\)/, (_, A, B, C) => '#' + [A, B, C].map(v => (+v).toString(16).padStart(2, '0')).join('')) : INERT);
        const el = i => [PLX, z - 27 + i * 18];
        /* 電子沿球的下緣走，不蓋住球面的符號 */
        const go = (A, B, i) => { const q = clamp(e * 1.3 - (r < 3 ? 3 - i : i) * 0.1); electron(c, lerp(A[0], B[0], q), lerp(A[1], B[1], clamp(r < 3 ? q * 5 : q * 5 - 4)), 8); };
        if (r === 0) for (let i = 0; i < 4; i++) ball(c, lerp(X0 + 58 + i * 56, X0 + 25 + i * 50, m), z + bob(i) * stick, 25, done ? AG : '#b9c9d6', done ? 'Ag' : 'Ag⁺', 22);
        if (r === 1) for (let i = 0; i < 2; i++) ball(c, lerp(X0 + 80 + i * 100, X0 + 28 + i * 56, m), z + bob(i) * stick, 28, done ? CU : CUI, done ? 'Cu' : 'Cu²⁺', done ? 26 : 22);
        if (r === 2) for (let i = 0; i < 4; i++) { const pr = i >> 1, s = i % 2 ? 1 : -1; ball(c, X0 + 72 + pr * 118 + s * lerp(28, 17, m), z + bob(pr), lerp(24, 21, m), HY, done ? 'H' : 'H⁺', 22); }
        if (r === 3) {
          fade(c, 1 - m * 2.2, () => [0, 1].forEach(i => ball(c, X0 + 62 + i * 90, z + bob(i), 30, '#9fd3f0', 'H₂O', 24)));
          fade(c, m * 2.2 - 1.2, () => { [0, 1].forEach(i => ball(c, X0 + 32 + i * 32, z + bob(0), 23, OX, 'O', 24)); for (let i = 0; i < 4; i++) ball(c, X0 + 118 + i * 46, z + bob(i + 2), 21, o, 'H⁺', 22); });
        }
        /* 電子：陰極由電極交給離子；陽極由水交給電極 */
        const aim = r === 0 ? i => [X0 + 58 + i * 56, z + 31] : r === 1 ? i => [X0 + 80 + (i >> 1) * 100 + (i % 2 ? 9 : -9), z + 31] : i => [X0 + 72 + (i >> 1) * 118 + (i % 2 ? 28 : -28), z + 31];
        if (r < 3) { if (!done) for (let i = 0; i < 4; i++) go(el(i), aim(i), i); }
        else for (let i = 0; i < 4; i++) go([X0 + 62 + (i >> 1) * 90 + (i % 2 ? 14 : -14), z + 31], el(i), i);
        fade(c, m, () => { fitText(c, R[2], 795, z - 17, 24, b, 245); fitText(c, R[3], 795, z + 19, 28, y, 245); });
      });
    });
    frame(c, tr('同樣 0.020 mol 電子（畫成 4 顆），能換多少產物？', 'The same 0.020 mol e⁻ (drawn as 4): how much product?'),
      tr('產物莫耳數＝電子莫耳數 ÷ 半反應中的電子係數', 'Moles of product = moles of e⁻ ÷ electron coefficient'), ph(p, 0.86, 0.93));
  }

  /* 4. 串聯 */
  function s4(c, p, u, t) {
    const num = v => q < 1 ? v.toFixed(2) : String(v);
    const q = run(p, 0.08, 0.94), WZ = 108, MZ = 186, top = 206;
    const L = [165, 335], R = [625, 795];
    const w1 = [[555, WZ], [R[1], WZ], [R[1], top]], w2 = [[R[0], top], [R[0], MZ], [L[1], MZ], [L[1], top]], w3 = [[L[0], top], [L[0], WZ], [405, WZ]];
    [w1, w2, w3].forEach(P => wire(c, P));
    flow(c, w1, t, 7, 0.17); flow(c, w2, t, 7, 0.17); flow(c, w3, t, 7, 0.17);
    source(c, 480, WZ, true, tr('電源', 'Supply'), 150, 52);
    fitText(c, 'AgNO₃', 250, 148, 28, w, 140); fitText(c, 'CuSO₄', 710, 148, 28, w, 140);
    const S = {base: 380, wd: 232, ht: 150, top: 203, bot: 346, t, on: true, dr: 7, rows: 7, zs: [277, 333], r: 24};
    cell(c, {...S, cx: 250, ax: L[0], kx: L[1], liq: SCLEAR, alpha: 0.22, cat: 'Ag⁺', catCol: '#b9c9d6', an: 'NO₃⁻', atoms: 12 * q, metal: AG});
    cell(c, {...S, cx: 710, ax: R[0], kx: R[1], liq: SBLUE, alpha: 0.42, cat: 'Cu²⁺', catCol: CUI, an: 'SO₄²⁻', atoms: 6 * q, metal: CU});
    [L, R].forEach(E => { fitText(c, tr('陽極', 'Anode'), E[0] - 48, 150, 22, o, 74); fitText(c, tr('陰極', 'Cathode'), E[1] + 59, 150, 22, b, 90); });
    fitText(c, tr('兩槽都通過', 'Both cells pass'), 480, 262, 24, d, 172);
    fitText(c, num(2 * q) + ' mol e⁻', 480, 302, 30, b, 172);
    fitText(c, 'Ag⁺ + e⁻ → Ag', 250, 405, 24, g, 380); fitText(c, 'Cu²⁺ + 2e⁻ → Cu', 710, 405, 24, g, 380);
    const res = (s, n, m) => s + ' ' + num(n) + ' mol' + tr('（' + m + ' g）', ' (' + m + ' g)');
    fitText(c, res('Ag', 2 * q, Math.round(216 * q)), 250, 439, 28, y, 400);
    fitText(c, res('Cu', q, (63.5 * q).toFixed(1)), 710, 439, 28, y, 400);
    frame(c, tr('兩個電解槽串聯，電子一顆接一顆通過', 'Two cells in series share one stream of electrons'),
      tr('電子數一樣多，析出的 Ag 和 Cu 莫耳數是 2：1', 'Same number of electrons, but Ag : Cu = 2 : 1 in moles'), ph(p, 0.55, 0.65));
  }

  /* 5. 反過來算 */
  function s5(c, p, u, t) {
    const cards = [
      ['n(Cu)', '1.27 ÷ 63.5', '0.020 mol', CU], ['n(e⁻)', '0.020 × 2', '0.040 mol', b],
      ['Q', '0.040 × 96500', '3860 C', b], ['t', '3860 ÷ 2.0', '1930 s', y]];
    cards.forEach(([T, F, A, col], i) => {
      const x = 137 + i * 229, s = 0.04 + i * 0.11, now = p > s && p < s + 0.11;
      fade(c, 0.18 + 0.82 * ph(p, s, s + 0.04), () => {
        if (now) W5.glow(c, x, 155, 130, col, 0.2);
        box(c, x - 94, 78, 188, 140, now ? y : col, '#13352e', 12, now ? 4 : 2.5);
        fade(c, ph(p, s, s + 0.03), () => {
          fitText(c, T, x, 100, 28, w, 170);
          if (i === 0) [-15, 15].forEach(k => ball(c, x + k, 136 + Math.sin(u * 2 + k), 13, CU));
          if (i === 1) [-36, -12, 12, 36].forEach((k, j) => electron(c, x + k, 136 + 2 * Math.sin(u * 3 + j), 9));
          if (i === 2) flow(c, [[x - 70, 136], [x + 70, 136]], u, 5, 0.25, 9);
          if (i === 3) { dot(c, x, 136, '#c9d6d0', 14); dot(c, x, 136, '#13352e', 11); line(c, x, 136, x + 9 * Math.cos(u * 2), 136 + 9 * Math.sin(u * 2), y, 2.5); }
          fitText(c, F, x, 164, 24, d, 174);
        });
        fade(c, ph(p, s + 0.04, s + 0.08), () => fitText(c, A, x, 197, 30, y, 174));
      });
      if (i) fade(c, ph(p, s - 0.02, s + 0.02), () => vec(c, x - 132, 155, x - 98, 155, w, 5));
    });
    /* 接上電源驗算 */
    const q = run(p, 0.52, 0.95), on = p >= 0.5, WZ = 258, AX = 155, KX = 305, sec = Math.round(1930 * q);
    const back = [[AX, 315], [AX, 300], [50, 300], [50, WZ], [85, WZ]], out = [[235, WZ], [410, WZ], [410, 300], [KX, 300], [KX, 315]];
    wire(c, back); wire(c, out);
    if (on) { flow(c, back, t, 3, 0.4); flow(c, out, t, 5, 0.225); }
    source(c, 160, WZ, true, tr('電源', 'Supply'), 150, 44);
    meter(c, 300, WZ, 33, ph(p, 0.48, 0.52));
    cell(c, {cx: 230, base: 452, wd: 210, ht: 105, ax: AX, kx: KX, top: 312, bot: 422, liq: SBLUE, alpha: 0.42, cat: 'Cu²⁺', catCol: CUI, atoms: 14 * q, rows: 7, metal: CU, dr: 5, zs: [396], t, on, r: 25});
    watch(c, 565, 334, 56, sec, sec + ' s');
    /* 電子秤：析出的銅 */
    const X = 790;
    fitText(c, tr('陰極析出的銅', 'Copper deposited'), X, 268, 24, d, 250);
    for (let i = 0; i < 21; i++) { const row = i < 8 ? 0 : i < 15 ? 1 : i < 21 ? 2 : 3, n = 8 - row, j = i - [0, 8, 15][row]; fade(c, clamp(21 * q - i), () => ball(c, X + (j - (n - 1) / 2) * 20, 348 - row * 17, 10, CU)); }
    box(c, X - 105, 359, 210, 9, '#c9d6d0', '#8b9a94', 4, 2); box(c, X - 12, 368, 24, 10, null, '#8b9a94', 0);
    box(c, X - 95, 378, 190, 66, '#c9d6d0', '#33524a', 10, 3); box(c, X - 70, 389, 140, 44, null, '#0b1a15', 6);
    fitText(c, (1.27 * q).toFixed(2) + ' g', X, 412, 30, y, 130);
    frame(c, tr('要析出 1.27 g 銅，用 2.0 A 要通電多久？', 'How long must 2.0 A flow to deposit 1.27 g of copper?'),
      tr('倒著走：質量 → 產物 → 電子 → 電量 → 時間', 'Work backwards: mass → product → electrons → charge → time'), ph(p, 0.52, 0.6));
  }

  const S = [s1, s2, s3, s4, s5];
  mount('faraday', (c, {n, p, u, t}) => S[n - 1](c, p, u, t), [10, 10, 12, 11, 12]);
})();
