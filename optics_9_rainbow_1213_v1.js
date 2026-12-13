/* ==================================================================
   optics_9_rainbow_1213_v1.js ｜ optics_9 分頁 3「虹與霓的水滴色散光路」
   5 步：1 單顆水滴成虹　2 40°～42° 聚光角　3 高低水滴外紅內紫　4 兩次反射成霓　5 背對太陽圓錐
   依賴：W5 → M3 → ON（optics_9_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.ON) return;
  const COL = W5.COL, TAU = Math.PI * 2;
  const L = ON.L, T = M3.T, P = M3.P, fin = M3.fin, C = ON.C, PAN = ON.PAN;

  /* 球形雨滴 */
  function drawDrop(c, cx, cy, r) {
    c.save();
    const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.3, r * 0.08, cx, cy, r);
    g.addColorStop(0, 'rgba(155,232,255,0.34)');
    g.addColorStop(0.7, 'rgba(55,168,230,0.18)');
    g.addColorStop(1, 'rgba(77,210,255,0.38)');
    c.fillStyle = g;
    c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
    c.lineWidth = 2.8; c.strokeStyle = '#8ee4ff'; c.stroke();
    c.restore();
  }

  /* ───── 用真正的司乃耳定律追跡一條水平陽光在球形水滴內的路徑（y 向下為正） ─────
     yOff：入射高度（半徑的倍數，上半部入射為負）　n：折射率　k：內反射次數
     回傳 pts（入射點、各次內反射點、射出點）、out（射出方向單位向量）、leaks（各反射點部分穿出的方向） */
  function dotp(a, b) { return a[0] * b[0] + a[1] * b[1]; }
  function refractOut(Nout, d, n) {
    const Np = [-Nout[0], -Nout[1]];
    const cosi = -dotp(Np, d), c2 = Math.sqrt(Math.max(0, 1 - n * n * (1 - cosi * cosi)));
    return [n * d[0] + (n * cosi - c2) * Np[0], n * d[1] + (n * cosi - c2) * Np[1]];
  }
  function traceDrop(cx, cy, R, yOff, n, k) {
    const E0 = [cx - R * Math.sqrt(1 - yOff * yOff), cy + yOff * R];
    const N0 = [(E0[0] - cx) / R, (E0[1] - cy) / R];
    const eta = 1 / n, cosi = -N0[0];
    const cost = Math.sqrt(1 - eta * eta * (1 - cosi * cosi));
    let d = [eta + (eta * cosi - cost) * N0[0], (eta * cosi - cost) * N0[1]];
    const pts = [E0], leaks = [];
    let Pt = E0;
    const chord = () => {
      const t = -2 * dotp(d, [Pt[0] - cx, Pt[1] - cy]);
      Pt = [Pt[0] + d[0] * t, Pt[1] + d[1] * t]; pts.push(Pt);
    };
    for (let i = 0; i < k; i++) {
      chord();
      const Nb = [(Pt[0] - cx) / R, (Pt[1] - cy) / R];
      leaks.push({ p: Pt, dir: refractOut(Nb, d, n) });
      const dn = dotp(d, Nb); d = [d[0] - 2 * dn * Nb[0], d[1] - 2 * dn * Nb[1]];
    }
    chord();
    return { pts, out: refractOut([(Pt[0] - cx) / R, (Pt[1] - cy) / R], d, n), leaks };
  }
  /* 由 Pt 沿 dir 延伸到畫面邊界（左 28、右 610、上 74、下 yMax） */
  function toBound(Pt, dir, yMax) {
    let t = 1e9;
    if (dir[0] < 0) t = Math.min(t, (28 - Pt[0]) / dir[0]);
    if (dir[0] > 0) t = Math.min(t, (610 - Pt[0]) / dir[0]);
    if (dir[1] > 0) t = Math.min(t, (yMax - Pt[1]) / dir[1]);
    if (dir[1] < 0) t = Math.min(t, (74 - Pt[1]) / dir[1]);
    return [Pt[0] + dir[0] * t, Pt[1] + dir[1] * t];
  }
  const xAtY = (Pt, dir, y) => Pt[0] + dir[0] * (y - Pt[1]) / dir[1];
  const N_RED = 1.331, N_VIO = 1.344; /* 水對紅光、紫光的折射率 */
  function seg2(c, a, b, col, lw) {
    ON.ray(c, a[0], a[1], b[0], b[1], { col: col, lw: lw, mid: false });
  }

  /* ═══════════ 第 1 步：單顆水滴成「虹」（上半部射入：2 次折射 ＋ 1 次部分內反射） ═══════════ */
  function step1(c, s) {
    ON.panels(c, true);
    const cx = 340, cy = 178, R = 100, yOff = -0.8616; /* 入射角 59.4°：虹的最小偏向角光線 */
    drawDrop(c, cx, cy, R);
    const tr = traceDrop(cx, cy, R, yOff, N_RED, 1), tv = traceDrop(cx, cy, R, yOff, N_VIO, 1);
    const E0 = tr.pts[0];

    /* 陽光水平射入水滴上半部 */
    ON.ray(c, 48, E0[1], E0[0], E0[1], { col: COL.white, lw: 4.8, pulse: s.u });
    T(c, 1, L('平行陽光', 'Sunlight'), 120, E0[1] + 30, COL.yellow, 21);

    /* 後壁只有一部分光穿出（淡虛線，破除全反射迷思） */
    const lk = tr.leaks[0];
    ON.ray(c, lk.p[0], lk.p[1], lk.p[0] + lk.dir[0] * 104, lk.p[1] + lk.dir[1] * 104,
      { col: 'rgba(255,224,102,0.45)', lw: 2.4, dash: [5, 5], mid: false });
    T(c, 1, L('部分透出', 'Partial leak'), 548, 234, COL.dim, 19.5);
    T(c, 1, L('（非全反射！）', '(NOT TIR!)'), 548, 258, COL.dim, 19.5);

    /* 紫光（折射率較大、偏折較多）先畫在下層，紅光疊上 */
    seg2(c, tv.pts[0], tv.pts[1], C.violet, 5); seg2(c, tv.pts[1], tv.pts[2], C.violet, 5);
    seg2(c, tr.pts[0], tr.pts[1], C.red, 3); seg2(c, tr.pts[1], tr.pts[2], C.red, 3);
    const eR = toBound(tr.pts[2], tr.out, 506), eV = toBound(tv.pts[2], tv.out, 506);
    ON.ray(c, tv.pts[2][0], tv.pts[2][1], eV[0], eV[1], { col: C.violet, lw: 3.8, pulse: s.u });
    ON.ray(c, tr.pts[2][0], tr.pts[2][1], eR[0], eR[1], { col: C.red, lw: 3.8, pulse: s.u });

    /* 紅光偏折小、比較陡（42°）；紫光偏折大、比較平（40°）：同一顆水滴紅在下、紫在上 */
    T(c, 1, L('紫 40°', 'Violet 40°'), xAtY(tv.pts[2], tv.out, 440) - 14, 440, C.violet, 21, 'right');
    T(c, 1, L('紅 42°（單滴紅在下！）', 'Red 42° (steeper down!)'), xAtY(tr.pts[2], tr.out, 484) + 16, 484, C.red, 20, 'left');

    ON.titles(c, s.u, [
      [-1, 3.8, L('主虹光路：陽光從水滴「上半部」射入，經歷「折射 → 後壁一次部分內反射 → 再折射」', 'Primary bow: sunlight enters upper drop, refracts, partially reflects once, and exits')],
      [4.0, 99, L('因 n_紫 ＞ n_紅，同一顆水滴射出的紅光偏下（42°）、紫光偏上（40°）——下一步看為何天上相反！', 'From ONE drop, red exits steeper down (42°) than violet (40°) — why does the sky flip it?'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('單顆水滴成「虹」', 'Single drop (primary)'), x, 96, COL.yellow, 23);
    T(c, fin(s, 1, 0.4, 0.5), L('上半部射入球形雨滴：', 'Enters upper half:'), x, 150, COL.white, 20);
    T(c, fin(s, 1, 1.1, 0.5), L('① 前壁折射＋色散', '1. Refracts & disperses'), x, 192, COL.teal, 20);
    T(c, fin(s, 1, 1.9, 0.5), L('② 後壁 1 次部分內反射', '2. One partial reflection'), x, 234, COL.yellow, 20);
    T(c, fin(s, 1, 2.7, 0.5), L('③ 前壁再折射射出', '3. Refracts out to air'), x, 276, COL.teal, 20);
    P(c, fin(s, 1, 3.7, 0.5), L('紅光夾 42°、紫光夾 40°', 'Red 42°, Violet 40°'), x, 348, COL.coral, 20);
    T(c, fin(s, 1, 4.6, 0.5), L('注意：後壁並非全反射！', 'NOT total reflection!'), x, 424, COL.green, 20);
  }

  /* ═══════════ 第 2 步：笛卡兒最小偏向聚光角（40°～42° 最亮） ═══════════ */
  function step2(c, s) {
    ON.panels(c, true);
    const cx = 400, cy = 196, R = 100, bCau = 0.8616;
    drawDrop(c, cx, cy, R);

    /* 不同高度的平行陽光，各自照司乃耳定律追跡（紅光）：射出角在 42° 附近堆在一起，超過 42° 就沒有光 */
    let cau = null;
    [0.16, 0.32, 0.48, 0.64, 0.78, bCau, 0.93, 0.975].forEach(b => {
      const t = traceDrop(cx, cy, R, -b, N_RED, 1), isC = b === bCau;
      const E0 = t.pts[0], X = t.pts[2];
      ON.ray(c, 48, E0[1], E0[0], E0[1], { col: isC ? COL.yellow : 'rgba(246,243,234,0.32)', lw: isC ? 3.6 : 2, mid: false });
      seg2(c, t.pts[0], t.pts[1], isC ? 'rgba(255,92,92,0.9)' : 'rgba(255,92,92,0.3)', isC ? 2.6 : 1.6);
      seg2(c, t.pts[1], t.pts[2], isC ? 'rgba(255,92,92,0.9)' : 'rgba(255,92,92,0.3)', isC ? 2.6 : 1.6);
      const end = toBound(X, t.out, 506);
      ON.ray(c, X[0], X[1], end[0], end[1], { col: isC ? C.red : 'rgba(255,92,92,0.34)', lw: isC ? 4.4 : 2.0, pulse: isC ? s.u : null, mid: false });
      if (isC) cau = { X: X, out: t.out };
    });

    /* 42° 標示：射出光與「陽光反方向」的夾角 */
    const ang = Math.atan2(cau.out[1], cau.out[0]);
    c.save(); c.strokeStyle = 'rgba(255,224,102,0.5)'; c.lineWidth = 2; c.setLineDash([6, 5]);
    c.beginPath(); c.moveTo(cau.X[0], cau.X[1]); c.lineTo(cau.X[0] - 210, cau.X[1]); c.stroke(); c.setLineDash([]);
    c.strokeStyle = C.red; c.lineWidth = 2.6;
    c.beginPath(); c.arc(cau.X[0], cau.X[1], 74, ang, Math.PI, false); c.stroke(); c.restore();
    const am = (ang + Math.PI) / 2;
    T(c, 1, '42°', cau.X[0] + Math.cos(am) * 100, cau.X[1] + Math.sin(am) * 100, C.red, 23, 'center', true);

    T(c, 1, L('光線堆在最大角附近', 'Rays pile up at the limit'), 470, 404, COL.yellow, 20);
    T(c, 1, L('紅 42°、紫 40° 最亮！', 'Red 42°, violet 40°: brightest!'), 470, 436, COL.yellow, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('陽光打在水滴不同高度都會射出，但笛卡兒算出光線會在「極值轉折角」附近密集堆疊', 'Sunlight hits all heights on a drop, but exiting rays bunch up densely at an extreme angle')],
      [4.0, 99, L('紅光聚在與入射陽光夾 42° 處最亮，紫光聚在 40° 處最亮，其餘角度太分散看不出顏色！', 'Red concentrates intensely at 42° and violet at 40° — creating a crisp coloured arc!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('為什麼只在 42° 發亮？', 'Why 40°–42° shines'), x, 96, COL.yellow, 22);
    T(c, fin(s, 2, 0.5, 0.5), L('不同高度入射平行光', 'Rays at various heights'), x, 154, COL.white, 20);
    T(c, fin(s, 2, 1.4, 0.5), L('在轉折極值角密集匯聚', 'Pile up at turning angle'), x, 200, COL.teal, 20);
    P(c, fin(s, 2, 2.4, 0.5), L('紅光聚光角 ≈ 42°', 'Red peak ≈ 42°'), x, 272, C.red, 22);
    P(c, fin(s, 2, 3.3, 0.5), L('紫光聚光角 ≈ 40°', 'Violet peak ≈ 40°'), x, 338, C.violet, 22);
    T(c, fin(s, 2, 4.4, 0.5), L('超過 42° 無一次反射光！', 'No primary light > 42°!'), x, 420, COL.dim, 20);
  }

  /* ═══════════ 第 3 步：高低兩顆水滴 → 天上主虹「外紅內紫」！ ═══════════ */
  function step3(c, s) {
    ON.panels(c, true);
    const ex = 112, ey = 452; /* 地面觀測者眼睛 */

    /* 地面與人眼 */
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.36)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(36, 476); c.lineTo(602, 476); c.stroke(); c.restore();
    W5.ball(c, ex, ey, 9, COL.teal);
    T(c, 1, L('人眼', 'Eye'), ex, ey - 24, COL.white, 20);

    /* 兩顆水滴都放在「由人眼出發、仰角 42°／40°」的視線上（角度與圖上標示一致；水滴畫小以免蓋住彼此的光線） */
    const r42 = 42 * Math.PI / 180, r40 = 40 * Math.PI / 180;
    const u42 = [Math.cos(r42), -Math.sin(r42)], u40 = [Math.cos(r40), -Math.sin(r40)]; /* 眼 → 水滴 */
    const rd = 12, gY = 474;
    const dA = { x: ex + 450 * u42[0], y: ey + 450 * u42[1] }; /* 高處水滴（仰角 42°） */
    const dB = { x: ex + 300 * u40[0], y: ey + 300 * u40[1] }; /* 低處水滴（仰角 40°） */
    drawDrop(c, dA.x, dA.y, rd); drawDrop(c, dB.x, dB.y, rd);
    T(c, 1, L('高處雨滴', 'High drop'), dA.x + 66, dA.y, C.red, 20);
    T(c, 1, L('低處雨滴', 'Low drop'), dB.x + 66, dB.y, C.violet, 20);

    /* 入射水平陽光 */
    ON.ray(c, 48, dA.y - 5, dA.x - 11, dA.y - 5, { col: COL.yellow, lw: 3, pulse: s.u });
    ON.ray(c, 48, dB.y - 5, dB.x - 11, dB.y - 5, { col: COL.yellow, lw: 3, pulse: s.u });

    const from = (d, u, k) => [d.x - u[0] * rd * k, d.y - u[1] * rd * k]; /* 水滴上朝人眼那一側的點 */
    const eyeAt = u => [ex + u[0] * 12, ey + u[1] * 12];
    const toGround = (P0, u) => { const t = (gY - P0[1]) / (-u[1]); return [P0[0] - u[0] * t, gY]; };

    /* 高處水滴：42° 紅光剛好進眼睛，40° 紫光（較平）從頭頂飛過！ */
    ON.ray(c, from(dA, u42, 1)[0], from(dA, u42, 1)[1], eyeAt(u42)[0], eyeAt(u42)[1], { col: C.red, lw: 4.2, pulse: s.u });
    const aV = from(dA, u40, 1), aVe = toGround(aV, u40);
    ON.ray(c, aV[0], aV[1], aVe[0], aVe[1], { col: C.violet, lw: 2.2, dash: [5, 5], mid: false, a: 0.65 });

    /* 低處水滴：40° 紫光剛好進眼睛，42° 紅光（較陡）射到腳邊地面！ */
    ON.ray(c, from(dB, u40, 1)[0], from(dB, u40, 1)[1], eyeAt(u40)[0], eyeAt(u40)[1], { col: C.violet, lw: 4.2, pulse: s.u });
    const bR = from(dB, u42, 1), bRe = toGround(bR, u42);
    ON.ray(c, bR[0], bR[1], bRe[0], bRe[1], { col: C.red, lw: 2.2, dash: [5, 5], mid: false, a: 0.65 });

    T(c, 1, L('高處滴 42°：紅光進眼（外圈）', 'High 42°: red in (outer)'), 330, 352, C.red, 20, 'left');
    T(c, 1, L('低處滴 40°：紫光進眼（內圈）', 'Low 40°: violet in (inner)'), 330, 392, C.violet, 20, 'left');

    ON.titles(c, s.u, [
      [-1, 3.8, L('關鍵解謎：進到你眼睛的紅光與紫光，根本不是同一顆水滴射出來的！', 'Key insight: the red and violet reaching your eye come from DIFFERENT raindrops!')],
      [4.0, 99, L('高處 42° 水滴把紅光送進眼睛、低處 40° 水滴把紫光送進眼睛 → 天上的虹「外紅內紫」！', 'High 42° drops send red to your eye; low 40° drops send violet → primary bow is red outside!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('為什麼虹「外紅內紫」', 'Why red is on top'), x, 96, COL.yellow, 22);
    T(c, fin(s, 3, 0.5, 0.5), L('高處雨滴（仰角 42°）：', 'High drop (42° up):'), x, 154, C.red, 21);
    T(c, fin(s, 3, 1.0, 0.5), L('紅光進眼，紫光飛過頭頂', 'Red hits eye, violet high'), x, 192, COL.white, 20);
    T(c, fin(s, 3, 2.0, 0.5), L('低處雨滴（仰角 40°）：', 'Low drop (40° up):'), x, 254, C.violet, 21);
    T(c, fin(s, 3, 2.5, 0.5), L('紫光進眼，紅光落到腳邊', 'Violet hits eye; red low'), x, 292, COL.white, 20);
    P(c, fin(s, 3, 3.6, 0.5), L('主虹：外紅內紫', 'Primary: Red outer!'), x, 368, COL.yellow, 21);
    T(c, fin(s, 3, 4.6, 0.5), L('每個人看到不同組雨滴', 'Everyone sees own drops'), x, 444, COL.dim, 20);
  }

  /* ═══════════ 第 4 步：兩次內反射形成「霓」（下半射入，50°～53° 外紫內紅） ═══════════ */
  function step4(c, s) {
    ON.panels(c, true);
    const cx = 370, cy = 200, R = 100, yOff = 0.9506; /* 下半部入射，入射角 71.9°：霓的最小偏向角光線 */
    drawDrop(c, cx, cy, R);
    const tr = traceDrop(cx, cy, R, yOff, N_RED, 2), tv = traceDrop(cx, cy, R, yOff, N_VIO, 2);
    const E0 = tr.pts[0];

    /* 陽光水平由下半部射入 → 前壁折射 → 第 1 次反射 → 第 2 次反射 → 前壁再折射射出 */
    ON.ray(c, 48, E0[1], E0[0], E0[1], { col: COL.white, lw: 4.6, pulse: s.u });
    T(c, 1, L('下半部射入', 'Lower entry'), 104, E0[1] - 28, COL.yellow, 21);

    for (let i = 0; i < 3; i++) seg2(c, tv.pts[i], tv.pts[i + 1], C.violet, 5);
    for (let i = 0; i < 3; i++) seg2(c, tr.pts[i], tr.pts[i + 1], C.red, 3);
    const eR = toBound(tr.pts[3], tr.out, 506), eV = toBound(tv.pts[3], tv.out, 506);
    ON.ray(c, tv.pts[3][0], tv.pts[3][1], eV[0], eV[1], { col: C.violet, lw: 3.6, pulse: s.u });
    ON.ray(c, tr.pts[3][0], tr.pts[3][1], eR[0], eR[1], { col: C.red, lw: 3.6, pulse: s.u });

    T(c, 1, L('① 第一次反射', '1st refl.'), tr.pts[1][0] + 14, tr.pts[1][1] + 6, COL.dim, 19.5, 'left');
    T(c, 1, L('② 第二次反射', '2nd refl.'), tr.pts[2][0] + 16, tr.pts[2][1] - 14, COL.dim, 19.5, 'left');
    /* 紅光偏折少、較平（50°）；紫光偏折多、較陡（53°）：兩次反射後上下順序顛倒 */
    T(c, 1, L('紅 50°', 'Red 50°'), xAtY(tr.pts[3], tr.out, 340) - 14, 340, C.red, 21, 'right');
    T(c, 1, L('紫 53°（外紫內紅！）', 'Violet 53° (outer!)'), xAtY(tv.pts[3], tv.out, 424) + 14, 424, C.violet, 21, 'left');

    ON.titles(c, s.u, [
      [-1, 3.8, L('副虹「霓」：陽光從水滴「下半部」射入，在水滴內經歷「兩次部分內反射」才射出', 'Secondary bow: sunlight enters the lower half and undergoes TWO internal reflections')],
      [4.0, 99, L('多反射一次讓色序交叉翻轉（紅 50°、紫 53° → 外紫內紅），且多漏光一次所以比虹暗！', 'The extra bounce reverses colour order (50° red, 53° violet → violet outside) and dims it!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('兩次反射形成「霓」', 'Secondary rainbow'), x, 96, COL.yellow, 23);
    T(c, fin(s, 4, 0.5, 0.5), L('陽光由水滴下半部進入', 'Enters lower half of drop'), x, 152, COL.white, 20);
    T(c, fin(s, 4, 1.3, 0.5), L('2 次折射 ＋ 2 次內反射', '2 refractions + 2 bounces'), x, 198, COL.teal, 20);
    T(c, fin(s, 4, 2.2, 0.5), L('視仰角 50°(紅)～53°(紫)', 'Angle 50° (R) to 53° (V)'), x, 250, COL.white, 20);
    P(c, fin(s, 4, 3.2, 0.5), L('霓：外紫內紅！', 'Secondary: Violet out!'), x, 322, C.violet, 21);
    T(c, fin(s, 4, 4.2, 0.5), L('位在主虹外圈，亮度較暗', 'Outside primary & fainter'), x, 398, COL.dim, 20);
  }

  /* ═══════════ 第 5 步：背對太陽 42°／51° 雙道圓弧與亞歷山大暗帶 ═══════════ */
  function step5(c, s) {
    ON.panels(c, true);
    const cx = 320, cy = 466;

    /* 兩道彩虹之間較暗的亞歷山大暗帶（42°～50°） */
    c.save();
    c.beginPath();
    c.arc(cx, cy, 294, Math.PI * 1.06, Math.PI * 1.94);
    c.arc(cx, cy, 226, Math.PI * 1.94, Math.PI * 1.06, true);
    c.closePath();
    c.fillStyle = 'rgba(5,12,9,0.52)'; c.fill();

    /* 主虹（內圈 r=196..224，外紅內紫，明亮） */
    [
      { r: 224, col: '#ff5252' }, { r: 217, col: '#ffa94d' }, { r: 210, col: '#ffe066' },
      { r: 203, col: '#33cc99' }, { r: 196, col: '#4dd2ff' }, { r: 189, col: '#c58aff' }
    ].forEach(b => {
      c.strokeStyle = b.col; c.lineWidth = 7;
      c.beginPath(); c.arc(cx, cy, b.r, Math.PI * 1.07, Math.PI * 1.93); c.stroke();
    });

    /* 副虹「霓」（外圈 r=296..326，外紫內紅，較淡 a=0.55） */
    c.globalAlpha = 0.56;
    [
      { r: 326, col: '#c58aff' }, { r: 320, col: '#4dd2ff' }, { r: 314, col: '#33cc99' },
      { r: 308, col: '#ffe066' }, { r: 302, col: '#ffa94d' }, { r: 296, col: '#ff5252' }
    ].forEach(b => {
      c.strokeStyle = b.col; c.lineWidth = 6;
      c.beginPath(); c.arc(cx, cy, b.r, Math.PI * 1.09, Math.PI * 1.91); c.stroke();
    });
    c.restore();

    /* 地平線 */
    c.save(); c.fillStyle = '#122b22'; c.fillRect(26, cy, 586, 46);
    c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(26, cy); c.lineTo(612, cy); c.stroke(); c.restore();

    T(c, 1, L('霓（50°～53° 外紫內紅、較暗）', 'Secondary (50°–53°, violet outer)'), cx, 114, C.violet, 20);
    T(c, 1, L('亞歷山大暗帶', 'Dark band'), cx, 206, COL.dim, 20);
    T(c, 1, L('虹（40°～42° 外紅內紫、較亮）', 'Primary (40°–42°, red outer)'), cx, 314, COL.yellow, 20);
    T(c, 1, L('觀測者背對太陽（反日點為圓心）', 'Observer faces away from Sun'), cx, 492, COL.green, 20);

    ON.titles(c, s.u, [
      [-1, 3.8, L('看彩虹一定要「背對太陽」：所有與反日點夾 42° 的水滴在空中圍成一道半圓錐弧', 'Face AWAY from the Sun: all drops at 42° around the antisolar axis form a circular arc')],
      [4.0, 99, L('內圈亮虹（外紅內紫）、外圈淡霓（外紫內紅），兩道之間沒有一次反射光故特別暗！', 'Inner primary (red out) & outer secondary (violet out) bracket a dark sky band!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('虹與霓觀測全貌', 'Observing rainbows'), x, 96, COL.yellow, 23);
    T(c, fin(s, 5, 0.5, 0.5), L('必背條件：人背對太陽', 'Must face away from Sun'), x, 152, COL.green, 21);
    T(c, fin(s, 5, 1.3, 0.5), L('內圈主虹：40°～42°', 'Inner primary: 40°–42°'), x, 206, COL.yellow, 20);
    T(c, fin(s, 5, 1.8, 0.5), L('→ 外紅內紫（1 次反射）', '→ Red outer (1 bounce)'), x, 242, C.red, 20);
    T(c, fin(s, 5, 2.7, 0.5), L('外圈副虹：50°～53°', 'Outer secondary: 50°–53°'), x, 300, C.violet, 20);
    T(c, fin(s, 5, 3.2, 0.5), L('→ 外紫內紅（2 次反射）', '→ Violet out (2 bounces)'), x, 336, C.violet, 20);
    P(c, fin(s, 5, 4.2, 0.5), L('高空可看完整圓形虹！', 'Full circle from air!'), x, 416, COL.teal, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('orainbow', {
    canvas: 'cvs-orainbow',
    steps: [9, 9, 10, 9, 9],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
