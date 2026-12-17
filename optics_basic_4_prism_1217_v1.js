/* ==================================================================
   optics_basic_4_prism_1217_v1.js ｜ 光學四 分頁 1「白光是各種色光混在一起」（三稜鏡色散）
   5 步：1 白光進稜鏡　2 速率不同　3 紅少紫多　4 不是染色（牛頓）　5 雨滴像稜鏡（只是預告，完整的在第 5 分頁）
   依賴：W5 → M3 → OB4（optics_basic_4_common）→ 本檔
   註冊：W5.register('ob4_prism', { canvas:'cvs-ob4_prism', ... })；步驟鈕 btn-ob4_prism-1～5
   ------------------------------------------------------------------
   所有光路都由 OB4 的同一組函式算（OB4.disperse／tracePoly／traceDrop：每個介面一次司乃耳定律），畫面沒有手寫的折射角。
     三稜鏡：正三角形（頂角 60°），入射角 50°；n(紅)＝1.50、n(紫)＝1.60（色散程度放大畫出）→ 紅光偏折約 37.2°、紫光約 46.5°。
     第 2 步速率：v＝c/n → 紅 20.0 萬 km/s、紫 18.8 萬 km/s；波前：入射角 65°，波前在介面上折一下（玻璃裡間距變成 1/n）。
     第 5 步雨滴：n(紅)＝1.331、n(紫)＝1.371（放大），陽光打在紅光主虹入射點（cos²i＝(n²−1)/3），反射一次。
   顏色：白光＝粉筆白；色光用 OB4.SPEC（紅 → 紫）；玻璃淡藍；法線白虛線；屏幕米白。不畫人、不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OB4) return;
  const COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin, withA = M3.withA;
  const top = OB4.top, rich = OB4.rich, isEn = OB4.isEn, V = OB4.V, C = OB4.C;
  const RED = OB4.RED, VIO = OB4.VIOLET;
  const STEPS = [13, 16, 15, 16, 16];
  const seg = (u, a, b) => ease(clamp01((u - a) / (b - a)));
  const add = (p, d, k) => V(p.x + d.x * k, p.y + d.y * k);
  const perp = d => V(-d.y, d.x);

  /* ── 主場景（第 1、3 步）：三稜鏡＋白光＋屏幕 ── */
  function scene(cx, cy, side, iDeg, src, dScreen, nms) {
    const pr = OB4.prism(cx, cy, side), E = OB4.facePt(pr, 0, 0.55);
    const rays = OB4.disperse(pr, E, iDeg, nms || OB4.SAMPLES, { src });
    const g = rays[Math.floor(rays.length / 2)], Q = add(g.exit, g.dir, dScreen);
    let u = perp(g.dir); const tips = rays.map(r => OB4.toScreen(r, Q, u));
    const sR = OB4.dot(V(tips[0].x - Q.x, tips[0].y - Q.y), u);
    if (sR > 0) u = V(-u.x, -u.y);                                       /* u 由紅指向紫 */
    const ss = tips.map(t => OB4.dot(V(t.x - Q.x, t.y - Q.y), u));
    return { pr, E, rays, g, Q, u, tips, ss, lamp: rays[0].pts[0], d0: rays[0].d0, half: Math.max(Math.abs(ss[0]), Math.abs(ss[ss.length - 1])) + 34 };
  }
  const S1 = scene(345, 262, 230, 50, 200, 372);
  /* 七色的代表光線：SAMPLES 裡波長最接近 OB4.SPEC 的那一條 */
  const near7 = OB4.SPEC.map(s => S1.rays.reduce((a, b) => (Math.abs(b.nm - s.nm) < Math.abs(a.nm - s.nm) ? b : a)));
  const R1 = OB4.disperse(S1.pr, S1.E, 50, [RED.nm], { src: 200 })[0], V1 = OB4.disperse(S1.pr, S1.E, 50, [VIO.nm], { src: 200 })[0];

  /* 畫整個色散場景；g＝0..1（光走了幾成：0～0.3 白光、0.3～0.42 玻璃內、0.42～1 色帶） */
  function drawDispersion(c, S, g, o) {
    o = o || {};
    const gW = clamp01(g / 0.3), gIn = clamp01((g - 0.3) / 0.12), gF = clamp01((g - 0.42) / 0.58);
    OB4.screen(c, o.screenA == null ? 1 : o.screenA, S.Q, S.u, S.half, o.gap ? { gap: o.gap } : null);
    OB4.lamp(c, S.lamp.x, S.lamp.y, OB4.angDeg(S.d0), { a: o.lampA == null ? 1 : o.lampA });
    OB4.beam(c, [S.lamp, S.E], C.white, { lw: 6, frac: gW });
    if (gIn > 0) {
      c.save(); c.globalCompositeOperation = 'lighter';
      S.rays.forEach(r => OB4.beam(c, [r.pts[1], r.exit], r.col, { lw: 2.2, a: 0.34, glow: 0, frac: gIn }));
      c.restore();
    }
    if (gF > 0) {
      const tipsNow = S.rays.map((r, k) => { const full = Math.hypot(S.tips[k].x - r.exit.x, S.tips[k].y - r.exit.y); return add(r.exit, r.dir, full * gF); });
      OB4.fan(c, S.rays, tipsNow, { fill: 0.42 });
      [0, S.rays.length - 1].forEach(k => OB4.beam(c, [S.rays[k].exit, tipsNow[k]], S.rays[k].col, { lw: 2.4, glow: 2.5 }));
      if (gF >= 0.999) OB4.bandOnScreen(c, S.rays, S.tips, o.bandA == null ? 1 : o.bandA, 12);
    }
    OB4.drawPrism(c, 1, S.pr);
  }

  /* ═══════════ 第 1 步：白光進稜鏡 ═══════════ */
  function step1(c, s) {
    const u = s.u, g = seg(u, 1.0, 6.2);
    withA(c, fin(s, 1, 0, 0.7), () => drawDispersion(c, S1, g, { lampA: 1, screenA: fin(s, 1, 0.4, 0.6) }));
    T(c, fin(s, 1, 0.6, 0.5), L('三稜鏡', 'Prism'), S1.pr.cx, S1.pr.verts[1].y + 30, C.glassEdge, 22);
    T(c, fin(s, 1, 1.2, 0.5), L('白光', 'White light'), lerp(S1.lamp.x, S1.E.x, 0.5) - 14, lerp(S1.lamp.y, S1.E.y, 0.5) + 46, C.white, 22);
    T(c, fin(s, 1, 1.6, 0.5), L('屏幕', 'Screen'), S1.Q.x - S1.u.x * (S1.half + 24), S1.Q.y - S1.u.y * (S1.half + 24), C.dim, 22);
    const a2 = fin(s, 1, 7.0, 0.5), off = d => V(d.x * 34, d.y * 34);
    const tr0 = S1.tips[0], trN = S1.tips[S1.tips.length - 1], o = off(S1.g.dir);
    T(c, a2, L('紅', 'Red'), tr0.x + o.x + 8, tr0.y + o.y - 6, RED.col, 24);
    T(c, a2, L('紫', 'Violet'), trN.x + o.x + 8, trN.y + o.y + 6, VIO.col, 24);
    P(c, fin(s, 1, 8.0, 0.5), L('色散', 'Dispersion'), 640, 160, COL.yellow, 26);
    top(c, 0.3 + 0.7 * s.k, '白光穿過三稜鏡', 'White light through a prism');
    rich(c, fin(s, 1, 9.4, 0.6), isEn()
      ? [['White light', C.white], [' spreads into a ', COL.white], ['continuous band', COL.yellow], [' from red to violet', COL.white]]
      : [['白光', C.white], ['被分成', COL.white], ['紅到紫的連續色帶', COL.yellow], ['：這叫色散', COL.white]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 2 步：速率不同 ═══════════ */
  const BX0 = 330, BX1 = 690, BY0 = 132, BY1 = 330, VA = 150, X0 = 70, XEND = 900;
  const LANES = [{ sp: RED, y: 186 }, { sp: VIO, y: 276 }];
  function raceX(n, tt) {
    if (tt <= 0) return X0;
    const t1 = (BX0 - X0) / VA, t2 = t1 + (BX1 - BX0) * n / VA;
    if (tt < t1) return X0 + VA * tt;
    if (tt < t2) return BX0 + VA / n * (tt - t1);
    return Math.min(XEND, BX1 + VA * (tt - t2));
  }
  function glassRect(c, a, x0, y0, x1, y1, lab) {
    withA(c, a, () => {
      c.save(); const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, 'rgba(150,215,255,0.26)'); g.addColorStop(1, 'rgba(120,200,255,0.14)');
      c.fillStyle = g; c.fillRect(x0, y0, x1 - x0, y1 - y0); c.lineWidth = 3; c.strokeStyle = C.glassEdge; c.strokeRect(x0, y0, x1 - x0, y1 - y0); c.restore();
      if (lab) T(c, 1, lab, (x0 + x1) / 2, y0 + 22, C.glassEdge, 22);
    });
  }
  function marker(c, x, y, col, trail) {
    c.save(); c.globalCompositeOperation = 'lighter';
    const g = c.createLinearGradient(x - trail, 0, x, 0); g.addColorStop(0, W5.rgba(col, 0)); g.addColorStop(1, W5.rgba(col, 0.7));
    c.strokeStyle = g; c.lineWidth = 8; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - trail, y); c.lineTo(x, y); c.stroke(); c.restore();
    W5.glow(c, x, y, 26, col, 0.6); W5.ball(c, x, y, 10, col);
  }
  function speedBars(c, a) {
    const rows = [
      [L('空氣中', 'In air'), OB4.C_KMS, C.white, ''],
      [L('紅光（玻璃中）', 'Red (in glass)'), OB4.speed(OB4.nGlass(RED.nm)), RED.col, ''],
      [L('紫光（玻璃中）', 'Violet (in glass)'), OB4.speed(OB4.nGlass(VIO.nm)), VIO.col, '']
    ];
    rows.forEach((r, k) => {
      const y = 372 + k * 40, w = r[1] / OB4.C_KMS * 380, ak = a * clamp01(1);
      withA(c, ak, () => {
        T(c, 1, r[0], 300, y, r[2], 22, 'right');
        c.save(); c.fillStyle = W5.rgba(r[2], 0.75); W5.rr(c, 316, y - 11, w, 22, 8); c.fill(); c.restore();
        T(c, 1, isEn() ? (r[1] / 1000).toFixed(0) + ',000 km/s' : '約 ' + (r[1] / 10000).toFixed(1) + ' 萬 km/s', 316 + w + 14, y, r[2], 22, 'left', true);
      });
    });
  }
  /* 波前面板：x0 面板左緣、n 折射率、col 顏色、ph 波前相位（px） */
  const PW = 450, YI = 292, IW = 65, HW = 40, LAM = 38;
  function wavePanel(c, a, x0, n, col, ph, o) {
    o = o || {};
    const H = V(x0 + 205, YI), d0 = OB4.dirDeg(90 - IW), d1 = OB4.refr(d0, V(0, -1), 1 / n), p = perp(d0);
    withA(c, a, () => {
      c.save(); c.beginPath(); c.rect(x0, 92, PW, 360); c.clip();
      /* 玻璃 */
      const g = c.createLinearGradient(0, YI, 0, 452); g.addColorStop(0, 'rgba(150,215,255,0.26)'); g.addColorStop(1, 'rgba(120,200,255,0.10)');
      c.fillStyle = g; c.fillRect(x0, YI, PW, 160); c.strokeStyle = C.glassEdge; c.lineWidth = 3; c.beginPath(); c.moveTo(x0, YI); c.lineTo(x0 + PW, YI); c.stroke();
      /* 光束（兩邊緣之間淡淡填色） */
      const edge = e => { const B = add(H, p, e * HW), Qe = OB4.hitLine(B, d0, V(0, YI), V(1, 0)).p; return { B, Qe }; };
      const Em = edge(-1), Ep = edge(1);
      c.fillStyle = W5.rgba(col, 0.13); c.beginPath();
      const far = 600; c.moveTo(Em.Qe.x - d0.x * far, Em.Qe.y - d0.y * far); c.lineTo(Em.Qe.x, Em.Qe.y); c.lineTo(Em.Qe.x + d1.x * far, Em.Qe.y + d1.y * far);
      c.lineTo(Ep.Qe.x + d1.x * far, Ep.Qe.y + d1.y * far); c.lineTo(Ep.Qe.x, Ep.Qe.y); c.lineTo(Ep.Qe.x - d0.x * far, Ep.Qe.y - d0.y * far); c.closePath(); c.fill();
      /* 波前：同一個相位 φ 的點連成線（在介面上折一下） */
      const ptAt = (E, e, phi) => { const phQ = OB4.dot(V(E.Qe.x - H.x, E.Qe.y - H.y), d0);
        return phi <= phQ ? add(add(H, p, e * HW), d0, phi) : add(E.Qe, d1, (phi - phQ) / n); };
      c.strokeStyle = col; c.lineWidth = 3.4; c.lineCap = 'round';
      for (let k = -12; k <= 12; k++) {
        const phi = k * LAM + (ph % LAM);
        const A = ptAt(Em, -1, phi), B = ptAt(Ep, 1, phi);
        const phm = OB4.dot(V(Em.Qe.x - H.x, Em.Qe.y - H.y), d0), php = OB4.dot(V(Ep.Qe.x - H.x, Ep.Qe.y - H.y), d0);
        c.beginPath(); c.moveTo(A.x, A.y);
        if ((phi - phm) * (phi - php) < 0) { const K = V(H.x + phi / d0.x, YI); c.lineTo(K.x, K.y); }
        c.lineTo(B.x, B.y); c.stroke();
      }
      c.restore();
      /* 法線、中心光線 */
      OB4.normalLine(c, 1, H, V(0, 1), 120);
      OB4.beam(c, [add(H, d0, -150), H], col, { lw: 2.5, glow: 0, dash: [8, 6] });
      OB4.beam(c, [H, add(H, d1, 150)], col, { lw: 2.5, glow: 0, dash: [8, 6] });
    });
    return { H, d0, d1, dev: OB4.between(d0, d1) };
  }
  function step2(c, s) {
    const u = s.u;
    if (u < 7.6) {
      const a = 1 - fin(s, 2, 7.2, 0.4);
      withA(c, a, () => {
        glassRect(c, fin(s, 2, 0, 0.6), BX0, BY0, BX1, BY1, L('玻璃', 'Glass'));
        LANES.forEach(Ln => {
          c.save(); c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(X0 - 10, Ln.y); c.lineTo(XEND + 20, Ln.y); c.stroke(); c.restore();
          const n = OB4.nGlass(Ln.sp.nm), x = raceX(n, u - 0.8);
          marker(c, x, Ln.y, Ln.sp.col, Math.min(90, Math.max(0, x - X0)));
          T(c, fin(s, 2, 0.3, 0.5), L(Ln.sp.zh + '光', Ln.sp.en), 30, Ln.y - 30, Ln.sp.col, 22, 'left');
        });
        /* 紅光先到右邊界 */
        const tR = (BX0 - X0) / VA + (BX1 - BX0) * OB4.nGlass(RED.nm) / VA + 0.8;
        T(c, fin(s, 2, tR, 0.3), L('紅光先穿出！', 'Red gets out first!'), BX1 + 110, 150, RED.col, 22);
        speedBars(c, fin(s, 2, 5.4, 0.6));
      });
      top(c, 0.3 + 0.7 * s.k, '在玻璃裡，不同色光的速率不同', 'In glass, colors travel at different speeds');
      rich(c, fin(s, 2, 6.0, 0.4) * a, isEn()
        ? [['In glass: ', COL.white], ['red is faster', RED.col], [', ', COL.white], ['violet is slower', VIO.col]]
        : [['在玻璃中：', COL.white], ['紅光較快', RED.col], ['、', COL.white], ['紫光較慢', VIO.col]], 480, 505, COL.yellow);
      return;
    }
    /* 後半：波前轉彎 */
    const ph = (u - 7.6) * 46, aP = fin(s, 2, 7.8, 0.6);
    const pr = wavePanel(c, aP, 18, OB4.nGlass(RED.nm), RED.col, ph);
    const pv = wavePanel(c, aP, 492, OB4.nGlass(VIO.nm), VIO.col, ph);
    withA(c, aP, () => { c.save(); c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 2; c.beginPath(); c.moveTo(480, 96); c.lineTo(480, 450); c.stroke(); c.restore(); });
    T(c, aP, L('紅光（較快）', 'Red (faster)'), 18 + 340, 116, RED.col, 24);
    T(c, aP, L('紫光（較慢）', 'Violet (slower)'), 492 + 340, 116, VIO.col, 24);
    T(c, fin(s, 2, 9.6, 0.5), L('先進玻璃的一邊', 'The side entering first'), 352, 176, COL.white, 22);
    T(c, fin(s, 2, 9.6, 0.5), L('先變慢', 'slows down first,'), 352, 206, COL.white, 22);
    T(c, fin(s, 2, 10.6, 0.5), L('波前就轉彎了', 'so the wavefront turns'), 352, 246, COL.yellow, 22);
    const lab = (a, x, d, col) => P(c, a, L('偏折 ', 'Bend ') + d.toFixed(1) + '°', x, 420, col, 22);
    lab(fin(s, 2, 11.6, 0.5), 18 + 330, pr.dev, RED.col);
    lab(fin(s, 2, 12.2, 0.5), 492 + 330, pv.dev, VIO.col);
    top(c, 0.3 + 0.7 * s.k, '為什麼越慢的光轉得越多？', 'Why does slower light turn more?');
    rich(c, fin(s, 2, 13.4, 0.6), isEn()
      ? [['Slower light turns more: ', COL.white], ['violet bends more', VIO.col]]
      : [['越慢的光轉得越多：', COL.white], ['紫光偏折較多', VIO.col]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 3 步：紅少紫多 ═══════════ */
  function step3(c, s) {
    drawDispersion(c, S1, 1);
    const d0 = S1.d0, a0 = OB4.angDeg(d0);
    /* 原來方向（入射方向延長） */
    const aRef = fin(s, 3, 1.0, 0.6), X = S1.g.exit;
    withA(c, aRef, () => {
      OB4.beam(c, [X, add(X, d0, 330 * seg(s.u, 1.0, 2.2) + 1)], C.white, { lw: 2.2, glow: 0, dash: [9, 7], a: 0.8 });
    });
    T(c, fin(s, 3, 2.0, 0.5), L('原來的方向', 'Original direction'), X.x + d0.x * 300 - 10, X.y + d0.y * 300 - 26, C.white, 22);
    /* 偏折角弧 */
    const arcAt = (r, rad, t0) => {
      const a = fin(s, 3, t0, 0.5), a1 = OB4.angDeg(r.dir), e = seg(s.u, t0, t0 + 1.2);
      OB4.arc(c, a, r.exit, rad, a0, lerp(a0, a1, e), r.col, 4);
    };
    arcAt(R1, 118, 3.0); arcAt(V1, 176, 4.8);
    const legend = (a, y, r, zh, en) => P(c, a, L(zh, en) + ' ' + r.dev.toFixed(1) + '°', 210, y, r.col, 22);
    legend(fin(s, 3, 3.6, 0.5), 404, R1, '紅光偏折角', 'Red turns');
    legend(fin(s, 3, 5.4, 0.5), 452, V1, '紫光偏折角', 'Violet turns');
    /* 屏幕上的顏色順序 */
    const aO = fin(s, 3, 7.0, 0.6), X0r = 914;
    withA(c, aO, () => {
      const sp = OB4.SPEC, y0 = 246, dy = 30;
      sp.forEach((q, k) => {
        const r = near7[k], tip = S1.tips[S1.rays.indexOf(r)], ty = y0 + k * dy;
        const tipO = add(tip, S1.g.dir, 10);
        c.save(); c.strokeStyle = W5.rgba(q.col, 0.7); c.lineWidth = 1.6; c.beginPath(); c.moveTo(tipO.x, tipO.y); c.lineTo(X0r - 30, ty); c.stroke(); c.restore();
        T(c, 1, L(q.zh, q.en), X0r, ty, q.col, 22, isEn() ? 'center' : 'center');
      });
    });
    T(c, fin(s, 3, 1.0, 0.5), L('色散程度放大畫出', 'Dispersion exaggerated'), 18, 112, C.dim, 22, 'left');
    top(c, 0.3 + 0.7 * s.k, '偏折角：出射光和原來方向的夾角', 'Deviation: angle between the old and new direction');
    rich(c, fin(s, 3, 9.6, 0.6), isEn()
      ? [['Red', RED.col], [' bends least, ', COL.white], ['violet', VIO.col], [' bends most', COL.white]]
      : [['紅光', RED.col], ['偏折最少、', COL.white], ['紫光', VIO.col], ['偏折最多', COL.white]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 4 步：不是染色（牛頓） ═══════════ */
  const S4 = scene(250, 280, 176, 50, 104, 180);
  const k700 = 0, slitS = S4.ss[k700], GAP = [slitS - 7, slitS + 7];
  const N4 = (() => {
    const r = S4.rays[k700], tip = S4.tips[k700];
    const p2c = add(add(tip, r.dir, 170), V(0, -1), 22), pr2 = OB4.prism(p2c.x, p2c.y, 150, 180);
    const t = OB4.tracePoly(pr2.verts, tip, r.dir, OB4.nGlass(r.nm));
    const exit = t.pts[t.pts.length - 1], Q2 = add(exit, t.dir, 170), u2 = perp(t.dir);
    return { r, tip, pr2, t, exit, dir: t.dir, Q2, u2, spot: Q2, dev: OB4.between(r.dir, t.dir) };
  })();
  function step4(c, s) {
    const u = s.u;
    withA(c, 1, () => drawDispersion(c, S4, seg(u, 0.3, 2.6), { gap: u > 3.0 ? GAP : null, bandA: 1 }));
    T(c, fin(s, 4, 0.5, 0.5), L('第一個三稜鏡', 'Prism 1'), S4.pr.cx, S4.pr.verts[1].y + 30, C.glassEdge, 22);
    /* 狹縫 */
    const aS = fin(s, 4, 3.0, 0.5);
    T(c, aS, L('狹縫：只讓紅光通過', 'Slit: only red gets through'), N4.tip.x + 10, N4.tip.y - 96, RED.col, 22);
    withA(c, aS, () => W5.arrow(c, N4.tip.x + 6, N4.tip.y - 80, N4.tip.x + 2, N4.tip.y - 16, RED.col, 2.5, 11));
    /* 紅光繼續走 → 第二個三稜鏡 → 第二個屏幕 */
    OB4.drawPrism(c, fin(s, 4, 3.6, 0.6), N4.pr2);
    T(c, fin(s, 4, 3.6, 0.6), L('第二個三稜鏡', 'Prism 2'), N4.pr2.cx, N4.pr2.verts[1].y - 30, C.glassEdge, 22);
    OB4.screen(c, fin(s, 4, 3.8, 0.6), N4.Q2, N4.u2, 70);
    const path = [N4.tip].concat(N4.t.pts.slice(1)).concat([N4.Q2]);
    const gR = seg(u, 4.4, 8.0);
    OB4.beam(c, path, RED.col, { lw: 4, frac: gR, glow: 3.5 });
    if (gR >= 0.999) { W5.glow(c, N4.Q2.x, N4.Q2.y, 34, RED.col, 0.7); c.save(); c.fillStyle = RED.col; c.beginPath(); c.arc(N4.Q2.x, N4.Q2.y, 7, 0, Math.PI * 2); c.fill(); c.restore(); }
    OB4.drawPrism(c, fin(s, 4, 3.6, 0.6), N4.pr2);
    P(c, fin(s, 4, 8.6, 0.5), L('還是紅光！', 'Still red!'), N4.Q2.x - 30, N4.Q2.y + 100, RED.col, 24);
    T(c, fin(s, 4, 10.0, 0.5), L('會偏折，但分不出新顏色', 'It bends, but no new colors appear'), 640, 132, COL.white, 22);
    top(c, 0.3 + 0.7 * s.k, '牛頓的實驗：只挑出紅光', "Newton's experiment: pick out only red");
    rich(c, fin(s, 4, 11.6, 0.6), isEn()
      ? [['A prism does not dye light; it only ', COL.white], ['separates', COL.yellow], [' colors already in white light', COL.white]]
      : [['稜鏡只是把白光裡', COL.white], ['本來就有', COL.yellow], ['的色光分開', COL.white]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 5 步：雨滴像稜鏡（預告） ═══════════ */
  const DC = V(430, 238), DR = 112, OUTL = 150;
  const D5 = (() => {
    const nR = OB4.nWater(RED.nm), iB = Math.acos(Math.sqrt((nR * nR - 1) / 3)), y = DC.y - DR * Math.sin(iB), P0 = V(104, y);
    const rays = OB4.SPEC.map(q => { const t = OB4.traceDrop(DC, DR, OB4.nWater(q.nm), P0, V(1, 0), 1); return Object.assign({ q }, t); });
    return { P0, y, rays, bR: OB4.bowAngle(nR), bV: OB4.bowAngle(OB4.nWater(VIO.nm)) };
  })();
  function step5(c, s) {
    const u = s.u;
    OB4.sun(c, fin(s, 5, 0, 0.6), 62, D5.y, 24);
    /* 其他陽光（淡淡的平行光，只畫到水滴邊） */
    withA(c, fin(s, 5, 0.4, 0.6) * 0.5, () => {
      [-0.25, 0.2, 0.55].forEach(b => { const y = DC.y - DR * b, x1 = DC.x - Math.sqrt(DR * DR - (DR * b) ** 2);
        OB4.beam(c, [V(104, y), V(x1, y)], C.white, { lw: 2, glow: 0, a: 0.6 }); });
    });
    OB4.drop(c, fin(s, 5, 0.2, 0.6), DC.x, DC.y, DR);
    const g = seg(u, 1.0, 6.5), r0 = D5.rays[0];
    /* 白光到入射點 */
    const Lw = OB4.pathLen([D5.P0, r0.pts[1]]);
    const len = g * (Lw + OB4.pathLen(r0.pts.slice(1)) + OUTL);
    OB4.beam(c, [D5.P0, r0.pts[1]], C.white, { lw: 5, frac: Math.min(1, len / Lw) });
    if (len > Lw) {
      c.save(); c.globalCompositeOperation = 'lighter';
      D5.rays.forEach((r, k) => {
        const path = r.pts.slice(1).concat([add(r.exit, r.dir, OUTL)]), L1 = len - Lw;
        const main = k === 0 || k === 6;
        OB4.beam(c, path, r.q.col, { lw: main ? 3 : 1.8, a: main ? 1 : 0.55, glow: main ? 3 : 0, frac: Math.min(1, L1 / OB4.pathLen(path)) });
      });
      c.restore();
    }
    const rr = D5.rays;
    T(c, fin(s, 5, 1.8, 0.5), L('① 折射進入', '1 Refract in'), rr[0].pts[1].x - 20, rr[0].pts[1].y - 34, COL.white, 22, 'right');
    T(c, fin(s, 5, 3.0, 0.5), L('② 在水滴內反射', '2 Reflect inside'), rr[0].pts[2].x + 26, rr[0].pts[2].y - 10, COL.white, 22, 'left');
    T(c, fin(s, 5, 4.2, 0.5), L('③ 折射離開', '3 Refract out'), rr[6].exit.x + 30, rr[6].exit.y + 40, COL.white, 22, 'left');
    const eR = add(rr[0].exit, rr[0].dir, OUTL), eV = add(rr[6].exit, rr[6].dir, OUTL);
    T(c, fin(s, 5, 6.6, 0.5), L('紅', 'Red'), eR.x + 14, eR.y + 6, RED.col, 24, 'left');
    T(c, fin(s, 5, 6.6, 0.5), L('紫', 'Violet'), eV.x - 14, eV.y - 6, VIO.col, 24, 'right');
    /* 彩虹小圖 */
    const aB = fin(s, 5, 8.0, 0.8), BC = V(818, 404);
    withA(c, aB, () => {
      c.save(); c.fillStyle = 'rgba(11,26,21,0.7)'; W5.rr(c, 688, 236, 262, 196, 14); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.rect(690, 238, 258, 166); c.clip();
      OB4.SPEC.forEach((q, k) => { c.strokeStyle = q.col; c.lineWidth = 6; c.globalAlpha = 0.85; c.beginPath(); c.arc(BC.x, BC.y, 112 - k * 6, Math.PI, 2 * Math.PI); c.stroke(); });
      c.restore();
      c.save(); c.strokeStyle = '#6f9a62'; c.lineWidth = 4; c.beginPath(); c.moveTo(696, BC.y); c.lineTo(942, BC.y); c.stroke(); c.restore();
    });
    T(c, aB, L('紅在外、紫在內', 'Red out, violet in'), BC.x, 268, COL.white, 22);
    P(c, fin(s, 5, 9.6, 0.5), L('第 5 分頁會沿著光路追蹤', 'Tab 5 traces this path'), BC.x - 6, 462, COL.teal, 22);
    T(c, fin(s, 5, 1.0, 0.5), L('色散程度放大畫出', 'Dispersion exaggerated'), 18, 470, C.dim, 22, 'left');
    top(c, 0.3 + 0.7 * s.k, '雨滴就像一顆小三稜鏡', 'A raindrop works like a tiny prism');
    rich(c, fin(s, 5, 11.0, 0.6), isEn()
      ? [['Refraction + reflection + ', COL.white], ['dispersion', COL.yellow], [' in raindrops → rainbow', COL.white]]
      : [['雨滴裡的折射＋反射＋', COL.white], ['色散', COL.yellow], [' → 彩虹', COL.white]], 480, 505, COL.yellow);
  }

  W5.register('ob4_prism', {
    canvas: 'cvs-ob4_prism', steps: STEPS,
    draw(c, s) { [null, step1, step2, step3, step4, step5][s.n](c, s); }
  });
  window.OB4Prism = { S1, R1, V1, S4, N4, D5, raceX };
})();
