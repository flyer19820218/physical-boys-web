/* hs_phy_27：電流磁效應與導線受力（五步；純函式）。
   方向一律用 F＝I L × B 驗算：x 向右、y 向上、z 朝向讀者。電流紅箭頭、磁場青綠、力黃箭頭。 */
(() => {
  'use strict';
  const {NCOL, SCOL, odot, w, d, b, y, g, r, TAU, clamp, ph, fade, font, fitText, line, dot, box, chip, wire, electron, flow, cell, sw} = P27;
  const {lerp, ease, arrow, rgba} = W5;
  const PI = Math.PI, WIRE = '#c9d6d0';
  const at = (u, a, len = 0.6) => ease(clamp((u - a) / len));            /* 第 a 秒起，len 秒內 0→1 */
  const title = (c, zh, en) => fitText(c, tr(zh, en), 480, 58, 28, w, 900);
  /* 兩句標題在第 a 秒交替 */
  const titles = (c, u, a, A, B) => u < a ? fade(c, 1 - at(u, a - 0.25, 0.25), () => title(c, A[0], A[1])) : fade(c, at(u, a, 0.25), () => title(c, B[0], B[1]));
  const poly = (c, pts, fill, col = 'rgba(255,255,255,0.45)') => { c.save(); c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (col) { c.strokeStyle = col; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke(); } c.restore(); };
  const vec = (c, x, z, dx, dz, col, lw = 7, head = 20) => { const L = Math.hypot(dx, dz); if (L > 5) arrow(c, x, z, x + dx, z + dz, col, lw, Math.min(head, L * 0.6)); };
  function keys(c, z = 514) {
    electron(c, 210, z, 9); fitText(c, tr('電子', 'Electron'), 228, z, 22, b, 120, 'left');
    arrow(c, 360, z, 412, z, r, 6, 16); fitText(c, tr('紅箭頭＝電流方向，與電子相反', 'Red = current, opposite to electrons'), 426, z, 22, r, 420, 'left');
  }

  /* 1. 長直導線的磁場：左邊由上往下看，右邊斜看同一條導線 */
  function compass(c, x, z, a) {
    dot(c, x, z, '#13352e', 23); c.save(); c.strokeStyle = d; c.lineWidth = 2; c.beginPath(); c.arc(x, z, 23, 0, TAU); c.stroke();
    c.translate(x, z); c.rotate(-a);
    poly(c, [[19, 0], [0, -6], [0, 6]], NCOL, null); poly(c, [[-19, 0], [0, -6], [0, 6]], SCOL, null); c.restore();
  }
  function s1(c, p, u) {
    if (u < 4.8) titles(c, u, 1.4, ['沒有電流時，小磁針都指向北方', 'No current: every compass points north'], ['一通電，小磁針沿著圓圈排好', 'Current on: the compasses line up in a circle']);
    else fade(c, at(u, 4.8, 0.25), () => title(c, '電流反向，磁場跟著反向，小磁針全部轉半圈', 'Reverse the current and every compass flips'));
    const on = at(u, 1.4, 0.9), rev = at(u, 5, 1), k = u < 5 ? on : Math.abs(1 - 2 * rev), sg = rev < 0.5 ? 1 : -1;
    const cx = 270, cz = 280, X = 670, R = [50, 92, 150];
    R.forEach((q, i) => fade(c, k * (1 - i * 0.2), () => { c.save(); c.strokeStyle = g; c.lineWidth = 3.5 - i * 0.6; c.beginPath(); c.arc(cx, cz, q, 0, TAU); c.stroke(); c.restore(); }));
    fade(c, k, () => [45, 135, 225, 315].forEach(q => { const a = q * PI / 180, x = cx + 92 * Math.cos(a), z = cz - 92 * Math.sin(a), tx = -Math.sin(a) * sg, tz = -Math.cos(a) * sg; arrow(c, x - tx * 9, z - tz * 9, x + tx * 11, z + tz * 11, g, 3, 18); }));
    for (let i = 0; i < 8; i++) {
      const f = i * PI / 4; let del = f; if (del > PI) del -= TAU;                       /* 由指北（向上）轉到逆時針切線 */
      compass(c, cx + 150 * Math.cos(f), cz - 150 * Math.sin(f), PI / 2 + del * on + PI * rev);
    }
    dot(c, cx, cz, d, 23); dot(c, cx, cz, '#3a4a45', 20); if (k > 0.05) fade(c, k, () => odot(c, cx, cz, r, 20, sg < 0));
    /* 斜看 */
    const half = (front) => R.forEach((q, i) => fade(c, k * (1 - i * 0.2), () => { c.save(); c.strokeStyle = front ? g : W5.mix(g, W5.COL.bg, 0.5); c.lineWidth = front ? 4 : 2.5; c.beginPath(); c.ellipse(X, cz, q, q * 0.32, 0, front ? 0 : PI, front ? PI : TAU); c.stroke(); c.restore(); }));
    half(false); wire(c, [[X, 112], [X, 448]], WIRE, 16);
    if (k > 0.05) fade(c, k, () => flow(c, sg > 0 ? [[X, 112], [X, 448]] : [[X, 448], [X, 112]], u * 60, 56, 7));
    half(true);
    fade(c, k, () => {
      R.slice(1).forEach(q => arrow(c, X - 14 * sg, cz + q * 0.32, X + 16 * sg, cz + q * 0.32, g, 3, 20));
      vec(c, X + 34, sg > 0 ? 212 : 112, 0, -100 * sg, r, 7, 22); fitText(c, tr('電流', 'Current'), X + 56, 162, 26, r, 130, 'left');
    });
    fade(c, k, () => fitText(c, tr('磁力線', 'Field line'), X + 162, 280, 24, g, 118, 'left'));
    fitText(c, tr('從上往下看', 'Seen from above'), cx, 476, 24, w, 300); fitText(c, tr('斜看同一條導線', 'Same wire, angled view'), X, 476, 24, w, 380); keys(c);
  }

  /* 2. U 形磁鐵與懸掛導線。深度方向 D：越往右上越遠 */
  function s2(c, p, u) {
    titles(c, u, 2.2, ['沒有電流，導線靜靜垂著', 'No current: the wire hangs still'], ['接通開關，導線被推向開口那一側', 'Switch on: the wire is pushed out through the opening']);
    const D = [120, -48], x0 = 400, cz = 330, G = 85, T = 44, xl = 230, xr = 500, on = at(u, 1.8, 0.4), tt = Math.max(0, u - 2.2);
    const q = 0.4 * (1 - Math.exp(-1.5 * tt) * Math.cos(5 * tt)), L = 180, S = [L * Math.sin(q), L * (Math.cos(q) - 1)];
    const F0 = [x0 - 24, cz + 10 - L], B0 = [x0 + 144, cz - 58 - L], F1 = [x0 - 24 + S[0], cz + 10 + S[1]], B1 = [x0 + 144 + S[0], cz - 58 + S[1]];
    const face = (X, Z, W, H, col, dark) => {
      poly(c, [[X, Z], [X + D[0], Z + D[1]], [X + W + D[0], Z + D[1]], [X + W, Z]], W5.mix(col, '#ffffff', 0.2));
      poly(c, [[X + W, Z], [X + W + D[0], Z + D[1]], [X + W + D[0], Z + H + D[1]], [X + W, Z + H]], W5.mix(col, '#0b1a15', 0.35)); poly(c, [[X, Z], [X + W, Z], [X + W, Z + H], [X, Z + H]], col);
    };
    /* 後方：電路與後吊線 */
    const bot = 498, loop = [[446, bot], [100, bot], [100, F0[1]], F0, F1, B1, B0, [860, B0[1]], [860, bot], [514, bot]];
    /* 導線與後吊線上的電子（back）先畫，才會被上臂擋住 */
    const len = P27.length(loop), sA = P27.length(loop.slice(0, 5)), sB = P27.length(loop.slice(0, 7)), n = Math.round(len / 60);
    const electrons = back => { if (on < 1) return; for (let i = 0; i < n; i++) { const e = (tt * 60 + i * len / n) % len; if ((e >= sA && e < sB) === back) electron(c, ...P27.along(loop, e / len), 7); } };
    wire(c, [B0, B1]);
    /* 磁鐵：軛 → 下臂(S) → 導線與後吊線的電子 → 上臂(N) */
    face(xl - 46, cz - G - T, 46, 2 * (G + T), '#7d8a86'); face(xl, cz + G, xr - xl, T, SCOL);
    const Bs = [[270, 0.5], [330, 0.5], [395, 0.5], [460, 0.5]];
    Bs.forEach(([X, f]) => arrow(c, X + D[0] * f, cz + D[1] * f - G + 26, X + D[0] * f, cz + D[1] * f + G - 4, rgba(g, 0.75), 3, 14));
    wire(c, [F1, B1], '#f0c9a0', 9); electrons(true);
    face(xl, cz - G - T, xr - xl, T, NCOL);
    fitText(c, 'N', 300, cz - G - T / 2, 30, w); fitText(c, 'S', 300, cz + G + T / 2, 30, w);
    /* 前方 */
    wire(c, [[446, bot], [100, bot], [100, F0[1]], F0, F1]); wire(c, [B0, [860, B0[1]], [860, bot], [514, bot]]);
    dot(c, F0[0], F0[1], w, 7); dot(c, B0[0], B0[1], w, 7);
    electrons(false);
    cell(c, 480, bot, false); sw(c, 250, bot, on);
    fade(c, at(u, 2.5, 0.4), () => {
      const m = [(F1[0] + B1[0]) / 2, (F1[1] + B1[1]) / 2], e = [(F1[0] - B1[0]), (F1[1] - B1[1])];
      arrow(c, m[0] + 12, m[1] + 24, m[0] + 12 + e[0] * 0.62, m[1] + 24 + e[1] * 0.62, r, 6, 18);
      vec(c, m[0] + 8, m[1], 150, 0, y, 9, 26); fitText(c, tr('力 F', 'Force F'), m[0] + 172, m[1], 28, y, 130, 'left');
    });
    fitText(c, tr('磁場 B：由 N 到 S', 'Field B: N to S'), 735, 392, 24, g, 230);
    fade(c, at(u, 2.5, 0.4), () => { fitText(c, tr('紅箭頭＝電流方向', 'Red = current'), 735, 426, 24, r, 230); fitText(c, tr('與電子（藍球）相反', 'opposite to electrons'), 735, 456, 22, b, 236); });
  }

  /* 3. 開掌定則：端視圖＋三個互相垂直的方向 */
  function s3(c, p, u) {
    const T1 = 3, T2 = 5.8, i = 1 - 2 * at(u, T1, 0.7), m = 1 - 2 * at(u, T2, 0.7), f = i * m;
    if (u < T1) title(c, '電流、磁場、力，三個方向互相垂直', 'Current, field and force are mutually perpendicular');
    else if (u < T2) fade(c, at(u, T1, 0.25), () => title(c, '電流反向，力跟著反向', 'Reverse the current: the force reverses'));
    else if (u < 7.4) fade(c, at(u, T2, 0.25), () => title(c, '磁場再反向，力又反過來', 'Now reverse the field too: the force reverses again'));
    else fade(c, at(u, 7.4, 0.25), () => title(c, '反轉一個，力就反向；兩個都反轉，力的方向不變', 'Reverse one: force flips. Reverse both: same direction'));
    /* 端視圖 */
    const cx = 270, cz = 230, col = m > 0 ? [NCOL, SCOL] : [SCOL, NCOL];
    [[60, 0], [390, 1]].forEach(([X, k]) => { box(c, X, cz - 85, 90, 170, w, col[k], 8, 2); fade(c, Math.abs(m), () => fitText(c, (m > 0) === (k === 0) ? 'N' : 'S', X + 45, cz, 38, w)); });
    [-66, -22, 22, 66].forEach(q => vec(c, cx - 105 * m, cz + q, 210 * m, 0, rgba(g, 0.8), 3, 14));
    const z = cz - 18 * f * at(u, 0.6, 0.8), on = at(u, 0.6, 0.8);
    vec(c, cx, z - 22 * Math.sign(f), 0, -62 * f * on, y, 9, 26);
    dot(c, cx, z, '#2b3a35', 21); fade(c, Math.abs(i), () => odot(c, cx, z, r, 21, i < 0));
    odot(c, 74, 366, r, 12); fitText(c, tr('電流朝向你', 'Toward you'), 94, 367, 24, r, 170, 'left');
    odot(c, 290, 366, r, 12, true); fitText(c, tr('電流遠離你', 'Away from you'), 310, 367, 24, r, 180, 'left');
    /* 立體方向：z（朝向讀者）畫成左下 */
    const X = 735, Z = 218, ax = (dx, dz, s, col2, t) => { vec(c, X, Z, dx * s, dz * s, col2, 8, 24); const L = Math.hypot(dx, dz), e = t[1]; fade(c, Math.abs(s), () => fitText(c, t[0], X + dx * s + (Math.sign(s) > 0 ? e[0] : e[2]), Z + dz * s + (Math.sign(s) > 0 ? e[1] : e[3]), 24, col2, 150, Math.sign(s) > 0 ? e[4] : e[5])); };
    ax(-78, 78, i, r, [tr('I 拇指', 'I thumb'), [-10, 20, 12, -14, 'center', 'left']]);
    ax(112, 0, m, g, [tr('B 四指', 'B fingers'), [10, 0, -10, 0, 'left', 'right']]);
    ax(0, -80, f, y, [tr('F 掌心', 'F palm'), [0, -20, 0, 22, 'center', 'center']]); dot(c, X, Z, w, 7);
    fitText(c, tr('右手開掌：斜看三個方向', 'Right palm: angled view'), X, 366, 24, w, 380);
    /* 三次結果 */
    [[1, 1, 1.4], [-1, 1, T1 + 0.9], [-1, -1, T2 + 0.9]].forEach(([I, M, a], k) => fade(c, at(u, a, 0.4), () => {
      const x = 180 + k * 300; box(c, x - 135, 404, 270, 116, k === 2 && u > 6.7 || u < [T1, T2, 99][k] ? y : d);
      fitText(c, 'I', x - 88, 428, 24, r); odot(c, x - 88, 476, r, 18, I < 0);
      fitText(c, 'B', x, 428, 24, g); vec(c, x - 30 * M, 476, 60 * M, 0, g, 5, 18);
      fitText(c, 'F', x + 88, 428, 24, y); vec(c, x + 88, 476 + 28 * I * M, 0, -56 * I * M, y, 7, 20);
    }));
  }

  /* 4. 角度：導線在水平桌面上轉，磁場向右，力垂直桌面向上 */
  function s4(c, p, u) {
    const T1 = 2, T2 = 5, k1 = at(u, T1, 1.3), k2 = at(u, T2, 1.2), deg = lerp(lerp(90, 30, k1), 0, k2), a = deg * PI / 180, sn = Math.sin(a);
    if (u < T1) title(c, '電流垂直磁場，力最大', 'Current across the field: largest force');
    else if (u < T2) fade(c, at(u, T1, 0.25), () => title(c, '轉到 30°，力剩下一半', 'At 30° only half the force is left'));
    else fade(c, at(u, T2, 0.25), () => title(c, '電流順著磁場，力是零：通了電，導線也不動', 'Current along the field: zero force, so the wire stays put'));
    const cx = 300, cz = 330, pr = (X, Zz) => [cx + X - 0.5 * Zz, cz + 0.45 * Zz], R = 150, FL = 200;
    poly(c, [pr(-200, -170), pr(200, -170), pr(200, 170), pr(-200, 170)], '#13352e', d);
    [-130, -65, 0, 65, 130].forEach(q => { const A = pr(-180, q), B = pr(180, q); arrow(c, A[0], A[1], B[0], B[1], rgba(g, 0.6), 3, 14); });
    const tip = pr(R * Math.cos(a), R * Math.sin(a)), tail = pr(-R * Math.cos(a), -R * Math.sin(a));
    if (deg > 4) { c.save(); c.strokeStyle = w; c.lineWidth = 3; c.beginPath(); for (let i = 0; i <= 24; i++) { const q = pr(82 * Math.cos(a * i / 24), 82 * Math.sin(a * i / 24)); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } c.stroke(); c.restore(); }
    wire(c, [tail, tip], '#f0c9a0', 13); flow(c, [tip, tail], u * 50, 50, 7);
    const e = pr((R + 58) * Math.cos(a), (R + 58) * Math.sin(a)); arrow(c, tip[0], tip[1], e[0], e[1], r, 7, 20);
    vec(c, cx, cz - 7, 0, -FL * sn, y, 10, 28); if (sn > 0.08) fade(c, clamp(sn * 3), () => fitText(c, 'F', cx, cz - FL * sn - 26, 30, y));
    fitText(c, tr('磁場 B', 'Field B'), 505, 226, 24, g, 120);
    chip(c, 'θ = ' + Math.round(deg) + '°', 110, 130, w, 26);
    /* 力的比較：箭頭長度與數值成正比 */
    const base = 390; line(c, 600, base, 930, base, d, 3); fitText(c, 'F = I L B sin θ', 765, 122, 30, y, 330);
    [[90, 1, 'ILB', 0.6], [30, 0.5, tr('½ ILB', '½ ILB'), T1 + 1.4], [0, 0, '0', T2 + 1.3]].forEach(([q, s, t, t0], i) => fade(c, at(u, t0, 0.4), () => {
      const x = 655 + i * 110; vec(c, x, base - 2, 0, -FL * s, y, 10, 28); if (!s) dot(c, x, base, y, 7);
      fitText(c, t, x, base - FL * s - 22, 26, y, 104); fitText(c, q + '°', x, base + 26, 26, w);
    }));
    fitText(c, tr('導線與磁場的夾角 θ', 'Angle θ between I and B'), 765, base + 62, 24, w, 330); keys(c);
  }

  /* 5. 兩條平行導線（正面看）。左線電流向上，它的磁場在右線處穿入紙面 */
  function pair(c, cx, same, t, u) {
    const on = at(t, 0.2, 0.5), mark = at(t, 0.9, 0.5), mv = at(t, 1.8, 0.9), dir = same ? 1 : -1, z0 = 158, z1 = 408, bend = 18 * mv * dir;
    const path = (X, s) => Array.from({length: 25}, (_, i) => { const q = i / 24; return [X + s * bend * Math.sin(PI * q), lerp(z0, z1, q)]; });
    const xa = cx - 75, xb = cx + 75, A = path(xa, 1), B = path(xb, -1), zf = (z0 + z1) / 2;
    fade(c, mark, () => [190, 238, 338, 386].forEach(Z => [-34, 34].forEach(q => odot(c, xb + q - bend * Math.sin(PI * (Z - z0) / (z1 - z0)), Z, g, 11, true))));
    [[A, 1], [B, dir]].forEach(([P, s]) => { wire(c, P, WIRE, 14); if (on > 0) fade(c, on, () => flow(c, s > 0 ? P : P.slice().reverse(), u * 55, 52, 7)); });
    fade(c, on, () => { [[xa, 1], [xb, dir]].forEach(([X, s]) => vec(c, X, s > 0 ? 148 : 100, 0, -48 * s, r, 7, 20)); });
    fade(c, mv, () => { vec(c, xa + (bend + 12 * dir), zf, 42 * dir * mv, 0, y, 9, 22); vec(c, xb - (bend + 12 * dir), zf, -42 * dir * mv, 0, y, 9, 22); });
    fade(c, mv, () => chip(c, same ? tr('電流同向：互相吸引', 'Same way: attract') : tr('電流反向：互相排斥', 'Opposite: repel'), cx, 450, y, 26));
  }
  function s5(c, p, u) {
    if (u < 4) title(c, '左邊導線的磁場，推動右邊的導線', 'The left wire\'s field pushes on the right wire');
    else fade(c, at(u, 4, 0.25), () => title(c, '兩條導線都在對方的磁場裡，受力一樣大、方向相反', 'Each wire sits in the other\'s field: equal and opposite forces'));
    pair(c, 215, true, u, u); fade(c, at(u, 3.8, 0.4), () => pair(c, 745, false, u - 4, u));
    fade(c, at(u, 0.9, 0.5), () => { odot(c, 480, 236, g, 16, true); [tr('左線的磁場', 'Left wire\'s'), tr('在右線這裡', 'field here:'), tr('穿入紙面', 'into the page')].forEach((s, i) => fitText(c, s, 480, 276 + i * 32, 24, g, 170)); });
    keys(c);
  }

  W5.register('wire', {canvas: 'cvs-wire', steps: [9, 8, 9, 9, 9], draw(c, s) { [s1, s2, s3, s4, s5][s.n - 1](c, s.p, s.u); }});
})();
