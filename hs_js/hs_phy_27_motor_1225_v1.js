/* hs_phy_27：電動機與發電機（五步；純函式）。
   座標：x 向右、y 向上、z 朝讀者（軸的前端，換向器在這一側）。磁場 B 向右（N 左、S 右）。
   th ＝ 線圈順時針轉過的角度；A 邊在 (−cos th, sin th)、B 邊在對面，th＝0 時線圈面平行 B、A 邊在左。
   電動機：左側 ⊙，F＝IL×B → z×x＝+y 向上；右側 ⊗ 向下 → 順時針。
   發電機（順時針轉）：左側導體 v 向上，v×B → y×x＝−z ⊗，與電動機相反。
   cur：>0 表示「左側 ⊙」（電動機），<0 表示「左側 ⊗」（發電機）；滑環時改以 A 邊為準。 */
(() => {
  'use strict';
  const {NCOL, SCOL, odot, w, d, b, y, o, g, r, TAU, clamp, ph, fade, fitText, line, dot, box, chip, wire, electron, flow, cell, bulb} = P27;
  const {arrow, mix} = W5;
  const CA = '#e8a15a', CB = '#cdb4ff', LEAD = '#c9d6d0', FLD = 'rgba(169,216,204,0.5)', RAD = Math.PI / 180;
  const title = (c, zh, en) => fitText(c, tr(zh, en), 480, 56, 28, w, 900);
  const poly = (c, P, fill, col) => { c.beginPath(); P.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.fillStyle = fill; c.fill(); if (col) { c.strokeStyle = col; c.lineWidth = 1.5; c.lineJoin = 'round'; c.stroke(); } };
  /* 順時針的轉動箭頭（綠） */
  function spin(c, x, z, rad, a0 = -2.5, a1 = 0.3, lw = 4) {
    c.save(); c.strokeStyle = g; c.lineWidth = lw; c.lineCap = 'round'; c.beginPath(); c.arc(x, z, rad, a0, a1 - 0.2); c.stroke(); c.restore();
    const X = x + rad * Math.cos(a1), Z = z + rad * Math.sin(a1), h = lw * 3.4, t = a1 + Math.PI / 2 - 0.12;
    poly(c, [[X + h * 0.5 * Math.cos(t), Z + h * 0.5 * Math.sin(t)], [X - h * Math.cos(t - 0.55), Z - h * Math.sin(t - 0.55)], [X - h * Math.cos(t + 0.55), Z - h * Math.sin(t + 0.55)]], g);
  }

  /* ── 端視圖：沿軸看進去 ──
     k：{sA（A 邊電流：+1 出紙面、−1 入紙面，絕對值＝濃度）, F（磁力箭頭 0..1）, V（速度箭頭 0..1）, comm（畫換向器）, under()（畫在線圈下層）} */
  function endView(c, x, z, R, th, k) {
    const mx = R + 34, mh = R * 1.7, mw = 52, ax = -Math.cos(th) * R, az = -Math.sin(th) * R, cr = Math.max(14, R * 0.2);
    [[-mx - mw, NCOL, 'N'], [mx, SCOL, 'S']].forEach(([X, col, t]) => { box(c, x + X, z - mh / 2, mw, mh, null, col, 6); fitText(c, t, x + X + mw / 2, z, 30, w, mw); });
    [-0.62, 0, 0.62].forEach(q => arrow(c, x - mx + 5, z + q * R, x + mx - 5, z + q * R, FLD, 2.5, 11));
    fitText(c, 'B', x + mx - 16, z - 0.62 * R - 17, 24, '#a9d8cc', 40);
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.setLineDash([4, 9]); c.beginPath(); c.arc(x, z, R, 0, TAU); c.stroke(); c.restore();
    if (k.under) k.under();
    wire(c, [[x, z], [x + ax, z + az]], CA, 7); wire(c, [[x, z], [x - ax, z - az]], CB, 7);
    if (k.comm) {
      const cr2 = R * 0.34, dir = Math.atan2(az, ax);
      dot(c, x, z, '#0d201a', cr2 - 3);
      [[CA, dir], [CB, dir + Math.PI]].forEach(([col, a]) => { c.save(); c.strokeStyle = col; c.lineWidth = 11; c.beginPath(); c.arc(x, z, cr2, a - Math.PI / 2 + 0.17, a + Math.PI / 2 - 0.17); c.stroke(); c.restore(); });
      [-1, 1].forEach(s => box(c, x + s * (cr2 + 14) - 8, z - 9, 16, 18, w, '#5b6b66', 3, 2));
    }
    dot(c, x, z, '#8fa39b', 8);
    [[ax, az, CA, k.sA], [-ax, -az, CB, -k.sA]].forEach(([X, Z, col, s]) => {
      const up = s > 0 ? -1 : 1, rr = cr + 5;
      dot(c, x + X, z + Z, '#0d201a', cr + 3);
      c.save(); c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(x + X, z + Z, cr + 2, 0, TAU); c.stroke(); c.restore();
      fade(c, Math.abs(s), () => odot(c, x + X, z + Z, r, cr - 5, s < 0));
      if (k.F > 0.05) fade(c, Math.abs(s), () => arrow(c, x + X, z + Z + up * rr, x + X, z + Z + up * (rr + 54 * k.F), y, 7, 18));
      if (k.V > 0.05) { const tx = -Z / R, tz = X / R; arrow(c, x + X + tx * rr, z + Z + tz * rr, x + X + tx * (rr + 46 * k.V), z + Z + tz * (rr + 46 * k.V), g, 6, 16); }
    });
  }

  /* ── 斜視圖 ── 前端朝左下。
     k：{slip, load:'cell'|'bulb'|0, lit, cur, go（電子已走距離）, F, tool:'fan'|'crank', loadDz, arrows（紅箭頭濃度）, el（電子濃度）} */
  function device(c, x, z, s, th, k) {
    const KX = -0.42, KZ = 0.42, R = 80, ZL = 62, cr = 25;
    const P = (X, Y, Z) => [x + s * (X + KX * Z), z + s * (-Y + KZ * Z)];
    const mag = (X0, X1, col, t) => {
      const H = 48, D = 60;
      poly(c, [P(X0, H, D), P(X1, H, D), P(X1, H, -D), P(X0, H, -D)], mix(col, '#ffffff', 0.25));
      poly(c, [P(X1, H, D), P(X1, H, -D), P(X1, -H, -D), P(X1, -H, D)], mix(col, '#0d201a', 0.4));
      poly(c, [P(X0, H, D), P(X1, H, D), P(X1, -H, D), P(X0, -H, D)], col);
      const q = P((X0 + X1) / 2, 0, D); fitText(c, t, q[0], q[1], Math.max(22, 32 * s), w, 60);
    };
    const u = [-Math.cos(th), Math.sin(th)], A = Z => P(u[0] * R, u[1] * R, Z), B = Z => P(-u[0] * R, -u[1] * R, Z);
    const RG = k.slip ? [[88, 108], [128, 148]] : [[96, 134]], end = RG[RG.length - 1][1];
    const lw = Math.max(4, 7 * s), rod = (Z0, Z1) => wire(c, [P(0, 0, Z0), P(0, 0, Z1)], '#8fa39b', Math.max(4, 8 * s));

    mag(-200, -130, NCOL, 'N'); mag(130, 200, SCOL, 'S');
    /* 軸的後端：電動機帶風扇、發電機接搖柄 */
    const E = P(0, 0, -225);
    rod(-225, 0);
    if (k.tool === 'fan') for (let i = 0; i < 3; i++) { const a = th + i * TAU / 3; c.save(); c.translate(E[0], E[1]); c.rotate(a); c.fillStyle = '#9fc4b8'; c.beginPath(); c.ellipse(19 * s, 0, 19 * s, 8 * s, 0.25, 0, TAU); c.fill(); c.restore(); }
    if (k.tool === 'crank') { const h = [E[0] - 30 * s * Math.cos(th), E[1] - 30 * s * Math.sin(th)], H = [h[0] - KX * 34 * s, h[1] - KZ * 34 * s]; wire(c, [H, h], '#e0c08a', 11 * s); wire(c, [E, h], '#8fa39b', 7 * s); }
    dot(c, E[0], E[1], '#8fa39b', 6 * s);
    if (k.tool) spin(c, E[0], E[1], 50 * s, -2.7, -0.2, Math.max(3, 4.5 * s));

    /* 線圈：離讀者遠的一邊先畫 */
    const mid = k.slip ? RG.map(q => (q[0] + q[1]) / 2) : [115, 115];
    const sideW = (F, col, j) => { const sg = j ? -1 : 1; wire(c, [P(0, 0, -ZL), F(-ZL), F(ZL), P(sg * u[0] * cr * 0.8, sg * u[1] * cr * 0.8, ZL + 8), P(sg * u[0] * cr * 0.8, sg * u[1] * cr * 0.8, RG[k.slip ? j : 0][0])], col, lw); };
    const Aback = u[0] + u[1] < 0;
    Aback ? sideW(A, CA, 0) : sideW(B, CB, 1);
    rod(0, end + 22);
    Aback ? sideW(B, CB, 1) : sideW(A, CA, 0);

    /* 換向器／滑環：斜著看得到圓柱右上側與前端面 */
    const da = Math.atan2(u[1], u[0]);
    RG.forEach(([Z0, Z1], j) => {
      const at = a => { const q = Math.cos(a - da); return k.slip ? (j ? CB : CA) : Math.abs(q) < 0.17 ? '#0d201a' : q > 0 ? CA : CB; };
      for (let i = -24; i < 72; i += 2) { const a0 = i * TAU / 96 - 0.01, a1 = (i + 2) * TAU / 96 + 0.01; if (Math.cos(a0) + Math.sin(a0) < -0.1) continue; const e = (a, Z) => P(cr * Math.cos(a), cr * Math.sin(a), Z); poly(c, [e(a0, Z0), e(a1, Z0), e(a1, Z1), e(a0, Z1)], mix2(at((a0 + a1) / 2))); }
      const f = P(0, 0, Z1);
      for (let i = 0; i < 96; i++) { const a0 = i * TAU / 96, a1 = a0 + TAU / 96 + 0.02; c.beginPath(); c.moveTo(f[0], f[1]); c.arc(f[0], f[1], cr * s, -a1, -a0); c.closePath(); c.fillStyle = at((a0 + a1) / 2); c.fill(); }
      dot(c, f[0], f[1], '#0d201a', cr * s * 0.5); if (k.slip && !j) rod(Z1, RG[1][0]);
      if (k.slip && !j) { const q = [P(-u[0] * cr * 0.8, -u[1] * cr * 0.8, Z1), P(-u[0] * cr * 0.8, -u[1] * cr * 0.8, RG[1][0])]; wire(c, q, CB, lw * 0.7); }
    });
    rod(end - 2, end + 22);

    /* 電刷與外電路 */
    const bl = P(-cr - 8, 0, mid[0]), br = P(cr + 8, 0, mid[1]), lx = P(0, 0, 115)[0], lz = z + s * 166, half = k.half || 62 * s;
    const outL = [bl, [lx - half, bl[1]], [lx - half, lz], [lx, lz]], outR = [[lx, lz], [lx + half, lz], [lx + half, br[1]], br];
    wire(c, outL, LEAD, 4); wire(c, outR, LEAD, 4);
    [bl, br].forEach(q => box(c, q[0] - 8 * s, q[1] - 9 * s, 16 * s, 18 * s, w, '#5b6b66', 3, 2));

    /* 電子路徑：外電路 → 左電刷 → 左側（滑環時＝A 邊）往後 → 另一側往前 → 右電刷。這是電動機的電子方向 */
    const left = k.slip || u[0] <= 0, F1 = left ? A : B, F2 = left ? B : A, sg = left ? 1 : -1;
    const loop = [...outL].reverse().concat([P(sg * u[0] * cr, sg * u[1] * cr, ZL + 8), F1(ZL), F1(-ZL), F2(-ZL), F2(ZL), P(-sg * u[0] * cr, -sg * u[1] * cr, ZL + 8)], [...outR].reverse());
    if (k.el !== 0) fade(c, k.el == null ? 1 : k.el, () => flow(c, loop, k.go || 0, 46 * Math.max(s, 0.7), Math.max(5, 7 * s)));
    /* 紅箭頭：傳統電流，與電子相反 */
    if (k.arrows > 0.05 && Math.abs(k.cur) > 0.05) fade(c, k.arrows * Math.min(1, Math.abs(k.cur) * 1.6), () => [[F1, 1], [F2, -1]].forEach(([F, t]) => { const q = t * k.cur > 0 ? 30 : -30; arrow(c, F(-q)[0] - 13 * s, F(-q)[1] - 13 * s, F(q)[0] - 13 * s, F(q)[1] - 13 * s, r, 5 * s, 15 * s); }));
    if (k.F > 0.05) [[F1, -1], [F2, 1]].forEach(([F, t]) => { const q = F(0); arrow(c, q[0], q[1] + t * 8, q[0], q[1] + t * (8 + 52 * k.F * s), y, 6 * s, 18 * s); });
    if (k.load === 'cell') cell(c, lx, lz + (k.loadDz || 0), false);
    if (k.load === 'bulb') bulb(c, lx, lz + (k.loadDz || 0), k.lit, null, Math.max(16, 25 * s));
    return {lx, lz, front: P(0, 0, end + 22), back: E, cm: P(0, 0, mid[0])};
  }
  const mix2 = col => mix(col, '#0d201a', 0.35);

  /* 底部圖例；items：'e' 電子、'i' 電流、'f' 磁力、'v' 運動方向 */
  function keys(c, items, x = 40) {
    const T = {e: [b, '電子', 'Electrons', 96, 130], i: [r, '紅箭頭＝電流方向，與電子相反', 'Red arrow: current, opposite to electrons', 392, 500], f: [y, '磁力', 'Force', 100, 110], v: [g, '運動方向', 'Motion', 130, 110]};
    items.split('').forEach(k => { const q = T[k]; if (k === 'e') electron(c, x + 14, 512, 9); else arrow(c, x, 512, x + 32, 512, q[0], 5, 13); fitText(c, tr(q[1], q[2]), x + (k === 'e' ? 32 : 42), 513, 22, q[0], 460, 'left'); x += tr(q[3], q[4]) + 62; });
  }
  const view = (c, x, z, zh, en) => fitText(c, tr(zh, en), x, z, 24, d, 400);

  function inOut(c, x, z) {
    odot(c, x, z, r, 11, false); fitText(c, tr('流出紙面', 'Out of page'), x + 20, z + 1, 22, r, 200, 'left');
    const X = x + tr(140, 170); odot(c, X, z, r, 11, true); fitText(c, tr('流入紙面', 'Into page'), X + 20, z + 1, 22, r, 200, 'left');
  }
  /* 停格：真的停下來燈就不亮了，所以註明是定格 */
  const freeze = (c, on) => fade(c, on, () => fitText(c, tr('（定格）', 'Freeze-frame'), 878, 56, 22, d, 150));

  /* 1. 線圈會轉 */
  function s1(c, p, u) {
    title(c, '兩邊受力一上一下，線圈就轉起來', 'One side is pushed up, the other down: the coil turns');
    const on = clamp((u - 0.8) / 0.5), F = W5.ease(clamp((u - 2.2) / 0.8)), th = 48 * RAD * W5.ease(clamp((u - 3.6) / 2.8)), sp = clamp((u - 3.6) / 0.5);
    endView(c, 236, 250, 92, th, {sA: on, F});
    fade(c, sp, () => { spin(c, 236, 250, 46, -2.6 + th * 0.4, -0.3 + th * 0.4, 5); });
    const q = device(c, 726, 232, 1, th, {load: 'cell', cur: 1, go: Math.max(0, u - 0.8) * 60, el: on, arrows: on, F});
    fitText(c, tr('前', 'Front'), q.front[0] + 4, q.front[1] + 40, 24, w, 80); fitText(c, tr('後', 'Back'), q.back[0] + 42, q.back[1] - 8, 24, w, 80);
    view(c, 236, 430, '從前端沿著軸看', 'Looking along the shaft from the front');
    inOut(c, tr(110, 90), 466);
    keys(c, 'eif');
  }

  /* 2. 換向器：同一套轉動方程，差別只在電流會不會反向。φ''＝K·cosθ·(方向) − 阻尼 */
  const DT = 1 / 240, K = 5;
  const table = (comm, damp) => { const T = [0]; let a = 0, v = 0; for (let i = 0; i < 2400; i++) { const q = Math.cos(a); v += (K * (comm ? Math.abs(q) : q) - damp * v) * DT; a += v * DT; T.push(a); } return T; };
  const TN = table(false, 0.12), TC = table(true, 1.25), look = (T, t) => T[Math.max(0, Math.min(T.length - 1, Math.round(t / DT)))];
  function s2(c, p, u) {
    title(c, '每半圈電流反向一次，才能一直朝同一邊轉', 'Reverse the current every half turn to keep turning one way');
    const t = clamp(u - 0.6, 0, S2), a = look(TN, t), e = look(TC, t), z = 246, R = 74, zc = 418;
    fitText(c, tr('沒有換向器', 'No commutator'), 240, 94, 26, w, 400); fitText(c, tr('有換向器', 'With commutator'), 720, 94, 26, w, 400);
    /* 左：A 邊一直接同一極 */
    endView(c, 240, z, R, a, {sA: 1, F: 0.62, under() {
      [[-1, CA, -34], [1, CB, 34]].forEach(([s, col, dx]) => { const X = 240 + s * Math.cos(a) * R, Z = z + s * Math.sin(a) * R; c.save(); c.strokeStyle = col; c.globalAlpha *= 0.75; c.lineWidth = 3.5; c.beginPath(); c.moveTo(X, Z); c.bezierCurveTo(X, Z + 70, 240 + dx * 2.6, zc - 50, 240 + dx * 2.2, zc); c.lineTo(240 + dx, zc); c.stroke(); c.restore(); });
    }});
    cell(c, 240, zc, false);
    /* 右：左電刷永遠接負極，碰到哪一半就換哪一邊 */
    const sA = Math.cos(e) >= 0 ? 1 : -1, near = 1 - clamp(Math.abs(Math.cos(e)) / 0.3), n = Math.floor(e / Math.PI + 0.5);
    const cr = R * 0.34 + 22, lp = s => [[720 + s * cr, z], [720 + s * cr, zc], [720 + s * 34, zc]];
    endView(c, 720, z, R, e, {sA: sA * clamp(Math.abs(Math.cos(e)) / 0.12), F: 0.62, comm: true, under() { wire(c, lp(-1), LEAD, 4); wire(c, lp(1), LEAD, 4); }});
    if (near > 0) [-1, 1].forEach(s => W5.glow(c, 720 + s * 32, z, 34, y, 0.8 * near));
    cell(c, 720, zc, false);
    fitText(c, tr('過了垂直，力就往回推：來回擺', 'Past vertical, the push reverses: it swings'), 240, 466, 24, o, 440);
    fitText(c, tr('電流已反向 ' + n + ' 次，一直順時針轉', 'Current reversed ' + n + '×: always clockwise'), 720, 466, 24, g, 440);
    line(c, 480, 90, 480, 480, 'rgba(163,184,176,0.35)', 2, true);
    arrow(c, 250, 512, 282, 512, y, 5, 13); fitText(c, tr('磁力', 'Force'), 292, 513, 22, y, 100, 'left'); inOut(c, 420, 512);
  }
  const S2 = 7.2;

  /* 3. 反過來發電 */
  function s3(c, p, u) {
    u < 2 ? title(c, '接電池：通電，線圈就轉', 'With a battery: current in, rotation out') : title(c, '改接燈泡、用手轉軸：線圈送出電流', 'Swap in a lamp and turn the shaft: current out');
    const m = Math.min(u, 1.5), th1 = 2.4 * (m - 0.3 * m * m), sw = ph(u, 1.7, 2.7), h = clamp(u - 2.9, 0, 4.2), W = v => { const q = Math.min(v, 0.8); return 2.6 * (q * q / 1.6 + Math.max(0, v - 0.8)); };
    const gen = sw > 0.5, th0 = 2.4 * (1.5 - 0.675), end = th0 + W(4.2), off = (Math.ceil(end / Math.PI) * Math.PI + 0.3 - end) / W(4.2) + 1, th = gen ? th0 + W(h) * off : th1;
    const spd = gen ? clamp(h / 0.8) : clamp((1.7 - u) / 0.3), cs = Math.abs(Math.cos(th)), I = gen ? -cs * spd : spd;
    const sgn = Math.cos(th) >= 0 ? 1 : -1;
    endView(c, 236, 232, 86, th, {sA: I * sgn, F: gen ? 0 : spd * 0.9, V: gen ? spd : 0, comm: true});
    /* 發電時的電子位移：∫|cos|dθ，方向和電動機相反 */
    const acc = a => { const n = Math.floor(a / Math.PI + 0.5); return 2 * n + (n % 2 ? -1 : 1) * Math.sin(a); };
    const q = device(c, 726, 232, 1, th, {load: gen ? 'bulb' : 'cell', loadDz: gen ? (1 - sw) * 70 : sw * 70, lit: gen ? cs * spd : 0, cur: I, arrows: 1, el: gen ? spd : clamp((1.7 - u) / 0.3), go: gen ? -52 * (acc(th) - acc(th0)) : m * 60, tool: gen ? 'crank' : 'fan'});
    fade(c, sw, () => fitText(c, tr('手轉', 'By hand'), q.back[0] - 56, q.back[1] - 38, 24, g, 120, 'right'));
    /* 左側導體的電流方向比較 */
    fitText(c, tr('線圈在左邊的那一側', 'The side on the left'), 236, 396, 24, w, 400);
    odot(c, 62, 432, r, 12, false); fitText(c, tr('當電動機：電流流出紙面', 'As a motor: out of the page'), 88, 433, 24, w, 400, 'left');
    fade(c, clamp((u - 3.6) / 0.5), () => { odot(c, 62, 468, r, 12, true); fitText(c, tr('當發電機：電流流入紙面', 'As a generator: into the page'), 88, 469, 24, y, 400, 'left'); });
    keys(c, gen ? 'eiv' : 'eif'); freeze(c, clamp((u - 7.1) / 0.3));
  }

  /* 4. 交流電：滑環；f＝從「線圈面垂直 B」起轉過的角度，磁通量 ∝ cos f、電壓 ∝ sin f */
  function s4(c, p, u) {
    title(c, '換成兩個完整滑環：電壓忽正忽負，就是交流電', 'Two full slip rings: the voltage alternates');
    const f = 2.25 * TAU * clamp((u - 0.4) / 6.9), th = f - Math.PI / 2, V = Math.sin(f), run = clamp((u - 0.2) / 0.3);
    endView(c, 178, 196, 62, th, {sA: -V, F: 0});
    [[366, Math.abs(Math.cos(f)), '#a9d8cc', '磁通量', 'Flux'], [472, Math.abs(V), y, '電壓', 'Voltage']].forEach(([x, v, col, zh, en]) => {
      box(c, x - 17, 112, 34, 150, null, 'rgba(255,255,255,0.07)', 5); if (v > 0.02) box(c, x - 17, 262 - 150 * v, 34, 150 * v, null, col, 5);
      line(c, x - 26, 262, x + 26, 262, w, 3); fitText(c, tr(zh, en), x, 284, 24, col, 110);
    });
    const q = device(c, 738, 190, 0.72, th, {slip: true, load: 'bulb', lit: Math.abs(V), cur: -V, arrows: run, go: 46 * Math.cos(f), tool: 'crank', half: 66});
    fitText(c, tr('兩個滑環', 'Slip rings'), q.lx + 80, q.cm[1] + 42, 22, w, 130, 'left');
    freeze(c, clamp((u - 7.3) / 0.3));
    /* 波形 */
    const x0 = 130, per = 330, zc = 418, amp = 50, X = a => x0 + a / TAU * per;
    arrow(c, x0, zc + 66, x0, zc - 76, d, 2.5, 12); arrow(c, x0, zc, 924, zc, d, 2.5, 12);
    fitText(c, tr('電壓', 'Voltage'), x0 - 12, zc - 58, 22, y, 110, 'right'); fitText(c, tr('時間', 'Time'), 900, zc + 24, 22, d, 100);
    c.save(); c.strokeStyle = y; c.lineWidth = 4.5; c.lineJoin = 'round'; c.beginPath(); for (let a = 0; a <= f; a += 0.04) c.lineTo(X(a), zc - amp * Math.sin(a)); c.lineTo(X(f), zc - amp * V); c.stroke(); c.restore();
    dot(c, X(f), zc - amp * V, w, 8);
    const icon = (x, z, a) => { const k = 13, X1 = Math.cos(a) * k, Z1 = Math.sin(a) * k; line(c, x - X1, z - Z1, x + X1, z + Z1, w, 3); dot(c, x - X1, z - Z1, CA, 6); dot(c, x + X1, z + Z1, CB, 6); };
    fade(c, clamp((f - Math.PI / 2) / 0.4), () => { const x = X(Math.PI / 2); line(c, x, zc, x, zc - amp - 12, w, 2, true); icon(x + 2, zc - amp - 27, 0); fitText(c, tr('線圈面平行 B：電壓最大', 'Coil parallel to B: peak voltage'), x + 28, zc - amp - 26, 24, w, 460, 'left'); });
    fade(c, clamp((f - TAU) / 0.4), () => { const x = X(TAU); line(c, x, zc, x, zc + 72, w, 2, true); icon(x + 2, zc + 90, Math.PI / 2); fitText(c, tr('線圈面垂直 B：電壓 0', 'Coil perpendicular to B: zero voltage'), x + 24, zc + 91, 24, w, 460, 'left'); });
  }

  /* 5. 比一比 */
  function s5(c, p, u) {
    title(c, '構造相近，能量轉換的方向相反', 'Similar parts, opposite energy conversion');
    const t = Math.min(u, 6.4), th = -Math.PI / 2 + 4.5 * Math.PI * t / 6.4, cs = Math.cos(th);
    const acc = a => { const n = Math.floor(a / Math.PI + 0.5); return 2 * n + (n % 2 ? -1 : 1) * Math.sin(a); };
    [[165, '直流電動機', 'DC motor'], [480, '直流發電機', 'DC generator'], [795, '交流發電機', 'AC generator']].forEach(([x, zh, en], i) => {
      const slip = i === 2, mot = i === 0;
      fitText(c, tr(zh, en), x, 98, 28, mot ? o : b, 290);
      device(c, x, 214, 0.62, th, {slip, load: mot ? 'cell' : 'bulb', lit: Math.abs(cs), cur: mot ? 1 : slip ? -cs : -Math.abs(cs), arrows: 0, go: mot ? t * 45 : slip ? -34 * Math.sin(th) : -34 * acc(th), tool: mot ? 'fan' : 'crank', half: 58});
      const A = ph(u, 0.6, 1.2), k = tr(slip ? '兩個完整滑環' : '半圓形換向器', slip ? 'Two slip rings' : 'Split-ring commutator');
      fade(c, A, () => fitText(c, k, x, 360, 24, slip ? y : CA, 290));
      fade(c, ph(u, 1.6, 2.2), () => { const [a, e] = mot ? [tr('電能', 'Electrical'), tr('力學能', 'Mechanical')] : [tr('力學能', 'Mechanical'), tr('電能', 'Electrical')], m = tr(0, mot ? 18 : -18); fitText(c, a, x - 28 + m, 398, 24, mot ? b : g, 120, 'right'); arrow(c, x - 20 + m, 398, x + 22 + m, 398, w, 5, 14); fitText(c, e, x + 30 + m, 398, 24, mot ? g : b, 120, 'left'); });
      /* 電流—時間小圖 */
      const x0 = x - 105, zc = slip ? 452 : 474, am = slip ? 22 : 42, W = 210, q = t / 6.4;
      line(c, x0, 426, x0, 478, d, 2); line(c, x0, zc, x0 + W + 8, zc, d, 2);
      c.save(); c.strokeStyle = r; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath(); for (let j = 0; j <= 120 * q; j++) { const a = -Math.PI / 2 + 4.5 * Math.PI * j / 120, v = mot ? 0.7 : slip ? Math.cos(a) : Math.abs(Math.cos(a)); c.lineTo(x0 + W * j / 120, zc - am * v); } c.stroke(); c.restore();
      fitText(c, mot ? tr('輸入電流：方向不變', 'Current in: one way') : slip ? tr('輸出電流：來回反向', 'Current out: alternates') : tr('輸出電流：方向不變', 'Current out: one way'), x, 506, 24, w, 300);
    });
    freeze(c, clamp((u - 6.4) / 0.3));
    [322, 638].forEach(x => line(c, x, 86, x, 516, 'rgba(163,184,176,0.35)', 2, true));
  }

  const S = [s1, s2, s3, s4, s5];
  W5.register('motor', {canvas: 'cvs-motor', steps: [8.5, 9.2, 8.5, 9, 8.5], draw(c, s) { S[s.n - 1](c, s.p, s.u); }});
})();
