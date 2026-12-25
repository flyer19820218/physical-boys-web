/* hs_phy_23：電子走得很慢，燈為何馬上亮？（五步；純函式，p 為該步進度、u 為該步秒數） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, r, TAU, clamp, ph, fade, fitText, line, dot, box, chip, wire, length, along, electron, legend, cell, bulb} = P23;
  const {lerp, rgba, arrow, glow} = W5;
  const CU = '#d58a5c', CUD = '#4a2f22', TUBE = '#2b2019';
  const STEPS = [8, 8, 9, 9, 9];
  const rnd = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  /* 銅離子：排在固定位置 */
  function ion(c, x, z, rad = 24) {
    dot(c, x, z, CUD, rad);
    c.save(); c.strokeStyle = CU; c.lineWidth = 3; c.beginPath(); c.arc(x, z, rad, 0, TAU); c.stroke(); c.restore();
    const k = rad * 0.42; line(c, x - k, z, x + k, z, CU, 3.5); line(c, x, z - k, x, z + k, CU, 3.5);
  }
  function ring(c, x, z, rad, col = y, lw = 4, dash = false) {
    c.save(); c.strokeStyle = col; c.lineWidth = lw; if (dash) c.setLineDash([5, 5]);
    c.beginPath(); c.arc(x, z, rad, 0, TAU); c.stroke(); c.restore();
  }
  const title = (c, s, a = 1) => fade(c, a, () => fitText(c, s, 480, 62, 30, w, 900));
  function keyE(c) { electron(c, 24, 516, 9); fitText(c, tr('自由電子', 'Free electron'), 42, 516, 22, b, 200, 'left'); }

  /* ── 1. 導線內部：電子在銅離子之間彈來彈去（事先算好路徑，24 個離子配 24 顆電子） ── */
  const IONS = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 8; i++) IONS.push([130 + i * 100, 150 + j * 95]);
  const TOP = 102, BOT = 388, MID = 245, HIT = 33, HZ = 120;
  let walk = null;
  function simulate(seed) {
    const all = [], N = STEPS[0] * HZ; let sum = 0;
    for (let e = 0; e < 24; e++) {
      let x = 80 + (e % 8) * 100 + rnd(e, seed) * 24 - 12, z = [125, 197, 293][e >> 3] + rnd(e, seed + 9) * 8;
      if (e < 8) z = 365;
      const a = rnd(e, seed + 3) * TAU, v = 150 + 60 * rnd(e, seed + 5);
      let vx = Math.cos(a) * v, vz = Math.sin(a) * v; const P = [[x, z]]; P.hits = 0;
      for (let k = 0; k < N; k++) {
        x += vx / HZ; z += vz / HZ;
        if (z < TOP + 12 && vz < 0 || z > BOT - 12 && vz > 0) vz = -vz;
        if (x < 14 && vx < 0 || x > 946 && vx > 0) vx = -vx;
        for (const [X, Z] of IONS) {
          const dx = x - X, dz = z - Z, m = Math.hypot(dx, dz), q = (vx * dx + vz * dz) / m;
          if (m < HIT && q < 0) { vx -= 2 * q * dx / m; vz -= 2 * q * dz / m; P.hits++; break; }
        }
        P.push([x, z]);
      }
      sum += P[N][0] - P[0][0]; all.push(P);
    }
    return {all, mean: Math.abs(sum / 24)};
  }
  function walks() {
    if (walk) return walk;
    for (let s = 1; s <= 8; s++) { const t = simulate(s); if (!walk || t.mean < walk.mean) walk = t; }
    /* 黃圈那顆：撞離子多次、左右都跑過、最後離起點不遠 */
    let best = -1e9; const F = Math.floor((STEPS[0] - 1.2) * HZ);
    walk.all.forEach((P, i) => {
      const xs = P.slice(0, F).map(q => q[0]), wide = Math.max(...xs) - Math.min(...xs), m = Math.hypot(P[F][0] - P[0][0], P[F][1] - P[0][1]);
      const v = Math.min(wide, 260) + P.hits * 8 - 3 * Math.abs(m - 60); if (v > best) { best = v; walk.pick = i; }
    });
    return walk;
  }
  function s1(c, p, u) {
    const k = lerp(0.05, 1, ph(p, 0.03, 0.17)), W = walks(), f = Math.min(W.all[0].length - 1, Math.floor(Math.min(u, STEPS[0] - 1.2) * HZ));
    const tz = z => MID + (z - MID) * k, tx = x => 480 + (x - 480) * k;
    c.fillStyle = TUBE; c.fillRect(0, tz(TOP), 960, tz(BOT) - tz(TOP));
    line(c, 0, tz(TOP), 960, tz(TOP), CU, 6); line(c, 0, tz(BOT), 960, tz(BOT), CU, 6);
    fade(c, ph(p, 0.12, 0.19), () => {
      IONS.forEach(([x, z], i) => ion(c, tx(x + 1.5 * Math.sin(u * 9 + i * 2)), tz(z + 1.5 * Math.cos(u * 8 + i * 3)), 24 * k));
      const T = W.all[W.pick], hl = ph(p, 0.17, 0.22);
      if (k === 1) fade(c, hl * 0.75, () => {
        c.save(); c.strokeStyle = y; c.lineWidth = 2.5; c.lineJoin = 'round'; c.beginPath();
        for (let i = 0; i <= f; i += 2) i ? c.lineTo(T[i][0], T[i][1]) : c.moveTo(T[0][0], T[0][1]);
        c.stroke(); c.restore();
      });
      W.all.forEach(P => electron(c, tx(P[f][0]), tz(P[f][1]), Math.max(3, 10 * k)));
      fade(c, hl, () => { ring(c, T[0][0], T[0][1], 15, y, 3, true); ring(c, T[f][0], T[f][1], 14); });
    });
    title(c, tr('放大銅導線：離子排好，自由電子亂衝', 'Inside copper: fixed ions, restless electrons'), ph(p, 0.05, 0.15));
    fade(c, ph(p, 0.45, 0.55), () => fitText(c, tr('黃圈這顆跑了很長的路，還是在起點附近', 'The ringed electron zigzags far, yet stays near its start'), 480, 424, 25, y, 900));
    fade(c, ph(p, 0.68, 0.78), () => chip(c, tr('沒接電池：平均沒有前進', 'No cell: no average motion'), 480, 470, g, 28, 560));
    keyE(c); ion(c, 270, 516, 11); fitText(c, tr('銅離子', 'Copper ion'), 290, 516, 22, CU, 200, 'left');
  }

  /* ── 迴路（2、3 步）：粗管狀導線，由負極（右）繞到正極（左） ── */
  const L = 120, R = 840, T = 140, B = 420, CX = 480;
  const PATH = [[CX + 34, B], [R, B], [R, T], [L, T], [L, B], [CX - 34, B]], LEN = length(PATH), NE = 42, GAP = LEN / NE;
  const at = s => along(PATH, (((s % LEN) + LEN) % LEN) / LEN);
  /* 從兩端各走 q×半圈的那兩段 */
  function part(from, to) { const out = [at(from)]; let s = 0; for (let i = 1; i < PATH.length - 1; i++) { s += Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]); if (s > from && s < to) out.push(PATH[i]); } out.push(along(PATH, to / LEN)); return out; }
  function pipe(c) { c.save(); wire(c, PATH, CU, 36); wire(c, PATH, TUBE, 29); c.restore(); }
  function field(c, q, a = 1) {
    if (q <= 0) return; const h = LEN / 2 * q;
    fade(c, a, () => {
      [[0, h], [LEN - h, LEN]].forEach(([m, n]) => wire(c, part(m, n), rgba(g, 0.42), 27));
      if (q < 1) [at(h), at(LEN - h - 0.01)].forEach(([x, z]) => { glow(c, x, z, 42, g, 0.9); dot(c, x, z, '#eafff2', 9); });
    });
  }
  /* 電場方向箭頭（外電路由正極→負極，畫在管子內側）；末項＝離電池多遠時亮起 */
  const ARW = [[285, 385, 205, 385, 0.25], [155, 320, 155, 240, 0.52], [205, 175, 285, 175, 0.8], [675, 175, 755, 175, 0.8], [805, 240, 805, 320, 0.52], [755, 385, 675, 385, 0.25]];
  const fieldArrows = (c, q) => ARW.forEach(([x, z, X, Z, k]) => fade(c, clamp((q - k) * 9), () => arrow(c, x, z, X, Z, g, 5, 15)));
  function electrons(c, move, u, jig = 1) {
    for (let i = 0; i < NE; i++) {
      const P = at((i + 0.5) * GAP + move);
      electron(c, P[0] + jig * 2.2 * Math.sin(u * 11 + i * 2.1), P[1] + jig * 2.2 * Math.cos(u * 13 + i * 1.7), 9);
    }
  }

  function s2(c, p, u) {
    const put = ph(p, 0.06, 0.22), q = clamp((p - 0.3) / 0.42), slow = 1 - ph(p, 0.22, 0.3);
    pipe(c); field(c, q); electrons(c, 0, Math.min(u, 0.3 * STEPS[1]), slow);
    c.fillStyle = W5.COL.bg; c.fillRect(CX - 34, B - 20, 68, 40);
    cell(c, CX, lerp(B - 95, B, put), true);
    bulb(c, CX, T, 0, null, 38);
    fieldArrows(c, q);
    title(c, q <= 0 ? tr('接上電池的瞬間……', 'The moment the cell is connected…') : tr('電場從電池兩端，沿導線傳開', 'The field spreads from both ends of the cell'));
    fade(c, ph(p, 0.24, 0.3), () => chip(c, tr('超級慢動作', 'Extreme slow motion'), CX, 222, d, 22, 260));
    fade(c, ph(p, 0.4, 0.5), () => fitText(c, tr('綠色箭頭：電場（＋ → －）', 'Green arrows: field (+ → −)'), CX, 268, 24, g, 480));
    fade(c, ph(p, 0.73, 0.8), () => {
      fitText(c, tr('傳得接近光速，幾乎瞬間到整圈', 'Near light speed: the whole loop, almost instantly'), CX, 312, 28, y, 560);
    });
    legend(c);
  }

  function s3(c, p, u) {
    const t0 = 0.12 * STEPS[2], q = clamp((u - t0) / 0.18), end = STEPS[2] - 1.3, mv = 13 * Math.max(0, Math.min(u, end) - t0 - 0.12), on = clamp((u - t0 - 0.12) / 0.2);
    pipe(c); field(c, q, q < 1 ? 1 : 0.45); electrons(c, mv, u, u < end ? 1 : 0);
    const S = at(1.5 * GAP), E = at(1.5 * GAP + mv);
    ring(c, S[0], S[1], 14, y, 3, true); ring(c, E[0], E[1], 14, y, 4);
    c.fillStyle = W5.COL.bg; c.fillRect(CX - 34, B - 20, 68, 40);
    cell(c, CX, B, true); bulb(c, CX, T, on, null, 38);
    /* 放大燈絲 */
    const mx = 330, mz = 285, mr = 82;
    line(c, CX - 32, T + 24, mx + 50, mz - 64, d, 2.5, true);
    c.save(); c.beginPath(); c.arc(mx, mz, mr, 0, TAU); c.clip();
    c.fillStyle = W5.mix('#2b2019', '#8a5a1c', on); c.fillRect(mx - mr, mz - mr, mr * 2, mr * 2);
    for (let j = 0; j < 3; j++) for (let i = -1; i < 4; i++) ion(c, mx - 75 + i * 52 + (j % 2) * 26, mz - 50 + j * 50, 11);
    for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) {
      const x = ((i * 44 + j * 22 - mv * 1.8) % 220 + 220) % 220;
      electron(c, mx - 110 + x, mz - 25 + j * 50 + 3 * Math.sin(u * 9 + i * 2 + j) * (u < end ? 1 : 0), 9);
    }
    c.restore(); ring(c, mx, mz, mr, w, 4);
    fade(c, on, () => { arrow(c, mx + 20, mz - mr - 18, mx - 60, mz - mr - 18, b, 5, 15); });
    fade(c, ph(p, 0.26, 0.36), () => {
      fitText(c, tr('燈絲裡原本就有電子，', 'The filament already has'), 436, 262, 26, w, 350, 'left');
      fitText(c, tr('它們也同時開始動', 'electrons; they start too'), 436, 300, 26, w, 350, 'left');
    });
    title(c, on < 0.5 ? tr('電場一到……', 'When the field arrives…') : tr('整圈電子同時開始漂移，燈立刻亮', 'All electrons drift at once: the lamp lights'));
    fade(c, ph(p, 0.5, 0.6), () => {
      line(c, S[0], 446, S[0], 462, y, 3); line(c, E[0], 446, E[0], 462, y, 3); line(c, S[0], 454, E[0], 454, y, 3);
      fitText(c, tr('黃圈這顆才移動一點點，還沒到燈泡', 'This one has barely moved: far from the lamp'), 660, 486, 24, y, 540);
    });
    legend(c);
  }

  /* ── 4. I＝nqAv ── */
  const WX = 510, VT = 200, ZT = 112, ZB = 238;
  const DOTS = []; for (let i = 0; i < 24; i++) for (let j = 0; j < 3; j++) DOTS.push([WX - 12 - i * 40 + 330 - (j % 2) * 18, 137 + j * 38]);
  function ell(c, x, col, fill, lw = 4) { c.save(); c.beginPath(); c.ellipse(x, (ZT + ZB) / 2, 20, (ZB - ZT) / 2, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (col) { c.strokeStyle = col; c.lineWidth = lw; c.stroke(); } c.restore(); }
  function s4(c, p) {
    const m = clamp((p - 0.1) / 0.34) * VT, zc = (ZT + ZB) / 2;
    c.fillStyle = TUBE; c.fillRect(60, ZT, 840, ZB - ZT); ell(c, 60, null, TUBE);
    c.save(); c.beginPath(); c.moveTo(WX - VT + m, ZT); c.lineTo(WX + m, ZT); c.ellipse(WX + m, zc, 20, (ZB - ZT) / 2, 0, -Math.PI / 2, Math.PI / 2); c.lineTo(WX - VT + m, ZB); c.ellipse(WX - VT + m, zc, 20, (ZB - ZT) / 2, 0, Math.PI / 2, -Math.PI / 2, true);
    c.fillStyle = rgba(y, 0.22); c.fill(); c.restore();
    line(c, 60, ZT, 900, ZT, CU, 5); line(c, 60, ZB, 900, ZB, CU, 5);
    ell(c, WX, w, null, 4);
    DOTS.forEach(([x, z]) => { const X = x + m; if (X < 62 || X > 885) return; electron(c, X, z, 9); if (x < WX && x > WX - VT) ring(c, X, z, 12, y, 2.5); });
    ell(c, 900, CU, '#3a2a20', 5);
    arrow(c, 90, 70, 190, 70, b, 5, 15); fitText(c, tr('電子漂移 v', 'Drift v'), 204, 70, 24, b, 170, 'left');
    fitText(c, tr('截面積 A', 'Area A'), WX, 82, 24, w, 170); 
    arrow(c, 870, 70, 770, 70, r, 5, 15); fitText(c, tr('電流 I', 'Current I'), 756, 70, 24, r, 140, 'right');
    const x0 = WX - VT + m;
    line(c, x0, 256, x0, 272, y, 3); line(c, x0 + VT, 256, x0 + VT, 272, y, 3); line(c, x0, 264, x0 + VT, 264, y, 3);
    fitText(c, tr('長度 vt', 'Length vt'), x0 + VT / 2, 290, 24, y, 190);
    fade(c, ph(p, 0.4, 0.46), () => fitText(c, tr('時間 t 內全部通過截面', 'All pass A in time t'), 130, 290, 24, w, 330, 'left'));
    fade(c, ph(p, 0.47, 0.54), () => fitText(c, 'I ＝ Q ÷ t ＝ nqA(vt) ÷ t ＝ nqAv', 480, 334, 30, y, 860));
    const cols = [[96, 'v', '', w], [150, '＝', '＝', w], [222, 'I', '1 A', r], [286, '÷', '÷', w], [322, '(', '(', w], [436, 'n', '8.5×10²⁸ /m³', b], [552, '×', '×', w], [664, 'q', '1.6×10⁻¹⁹ C', b], [774, '×', '×', w], [854, 'A', '10⁻⁶ m²', w], [922, ')', ')', w]];
    fade(c, ph(p, 0.56, 0.62), () => cols.forEach(k => fitText(c, k[1], k[0], 384, 28, k[3], 180)));
    fade(c, ph(p, 0.64, 0.7), () => cols.forEach(k => k[2] && fitText(c, k[2], k[0], 424, 26, k[3], 190)));
    fade(c, ph(p, 0.74, 0.82), () => chip(c, tr('v ≈ 7×10⁻⁵ m/s ≈ 0.07 mm/s', 'v ≈ 7×10⁻⁵ m/s ≈ 0.07 mm/s'), 480, 478, g, 30, 600));
    keyE(c); fitText(c, tr('銅線 1 mm² ＝ 10⁻⁶ m²', 'Copper wire: 1 mm² = 10⁻⁶ m²'), 936, 516, 22, d, 400, 'right');
  }

  /* ── 5. 和蝸牛比：同一把尺（1 mm ＝ 100 px） ── */
  const X0 = 150, MM = 100;
  /* 手繪蝸牛：腳的最前端在 (x, z)，面向右 */
  function snail(c, x, z, u) {
    const s = 3 * Math.sin(u * 5);
    c.save(); c.translate(x, z); c.lineJoin = c.lineCap = 'round';
    c.beginPath(); c.moveTo(-122 - s, 0); c.quadraticCurveTo(-92, -22, -60, -24); c.quadraticCurveTo(-36, -26, -31, -50); c.quadraticCurveTo(-26, -72, -8, -66); c.quadraticCurveTo(8, -58, 0, -38); c.quadraticCurveTo(-8, -20, 0, 0); c.closePath();
    c.fillStyle = '#c9b27c'; c.fill(); c.strokeStyle = '#f3e6bd'; c.lineWidth = 3; c.stroke();
    [[-16, -64, -20, -92], [-5, -62, 8, -88]].forEach(q => { line(c, q[0], q[1], q[2] + s * 0.6, q[3], '#f3e6bd', 4); dot(c, q[2] + s * 0.6, q[3], w, 5); });
    dot(c, -68, -50, '#a8643c', 38); ring(c, -68, -50, 38, '#f0c08f', 3.5);
    c.strokeStyle = '#f0c08f'; c.lineWidth = 3.5; c.beginPath();
    for (let a = 0; a < 13; a += 0.2) { const R = 2 + a * 2.2, X = -68 + R * Math.cos(a), Z = -50 + R * Math.sin(a); a ? c.lineTo(X, Z) : c.moveTo(X, Z); }
    c.stroke(); c.restore();
  }
  function s5(c, p, u) {
    const t = clamp(u - 0.7, 0, 6), sx = X0 + t * MM, ex = X0 + t * 0.07 * MM, RZ = 250;
    /* 尺 */
    box(c, X0 - 24, RZ, 748, 58, '#e8d9a0', '#3a3620', 6, 2.5);
    for (let i = 0; i <= 70; i++) line(c, X0 + i * 10, RZ, X0 + i * 10, RZ + (i % 10 ? i % 5 ? 8 : 13 : 20), '#e8d9a0', i % 10 ? 1.5 : 3);
    for (let i = 0; i <= 7; i++) fitText(c, String(i), X0 + i * MM, RZ + 39, 22, w, 40);
    fitText(c, 'mm', 886, RZ + 29, 24, w, 60, 'left');
    /* 電子所在的導線 */
    c.fillStyle = TUBE; c.fillRect(X0 - 24, 324, 748, 40); line(c, X0 - 24, 324, X0 + 724, 324, CU, 4); line(c, X0 - 24, 364, X0 + 724, 364, CU, 4);
    line(c, X0, 316, X0, 372, w, 2.5, true);
    if (t > 0) line(c, X0, RZ - 6, sx, RZ - 6, y, 5);
    snail(c, sx, RZ - 10, t); line(c, X0, 344, ex, 344, b, 5);
    electron(c, ex, 344, 10); ring(c, ex, 344, 14, y, 3);
    fitText(c, tr('蝸牛 1 mm/s', 'Snail 1 mm/s'), 60, 108, 26, y, 260, 'left');
    fitText(c, tr('電子 0.07 mm/s', 'Electron 0.07 mm/s'), 230, 345, 26, b, 300, 'left');
    title(c, tr('同時出發：蝸牛和漂移的電子', 'Same start: a snail and a drifting electron'));
    chip(c, t.toFixed(1) + tr(' 秒', ' s'), 850, 112, w, 26, 130);
    fade(c, ph(p, 0.74, 0.8), () => {
      fitText(c, tr('走了 6 mm', '6 mm'), 560, 214, 26, y, 170, 'right');
      fitText(c, tr('走了 0.42 mm', '0.42 mm'), 840, 345, 26, b, 220, 'right');
    });
    fade(c, ph(p, 0.76, 0.82), () => chip(c, tr('蝸牛約快 14 倍', 'The snail is about 14 times faster'), 480, 408, y, 28, 560));
    fade(c, ph(p, 0.79, 0.85), () => fitText(c, tr('照這個速度，電子走 1 公尺要將近 4 小時', 'At this speed, 1 metre takes an electron nearly 4 hours'), 480, 462, 28, g, 880));
    keyE(c); fitText(c, tr('大小為示意，距離照尺', 'Sizes not to scale; distances are'), 936, 516, 22, d, 420, 'right');
  }

  W5.register('drift', {canvas: 'cvs-drift', steps: STEPS, draw(c, s) { [s1, s2, s3, s4, s5][s.n - 1](c, s.p, s.u); }});
})();
