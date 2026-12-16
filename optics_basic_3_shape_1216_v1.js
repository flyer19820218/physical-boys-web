/* ==================================================================
   optics_basic_3_shape_1216_v1.js ｜ 光學三 分頁 1「放大鏡能點火，為什麼近視眼鏡不行？」（透鏡形狀）
   5 步：1 兩種透鏡　2 平行光過凸透鏡　3 平行光過凹透鏡　4 一疊三稜鏡　5 簡化成一條中軸線
   依賴：W5 → M3 → OB3（optics_basic_3_common）→ 本檔
   註冊：W5.register('ob3_shape', { canvas:'cvs-ob3_shape', ... })；步驟鈕 btn-ob3_shape-1～5
   ------------------------------------------------------------------
   光線是「真的」穿過兩個球面：OB3.traceLens 在每個球面各用一次司乃耳定律（n＝1.5），畫面沒有手寫的折射角。
     凸透鏡 R1＝260、R2＝−260、中心厚 28；凹透鏡 R1＝−260、R2＝260、中心厚 8；焦點位置由 OB3.lensF（用貼近主軸的光線量出）決定。
     邊緣光線有球面像差（沒交在同一點），所以只畫離主軸 ≤ 66 px 的光線，焦點記號畫在近軸焦點。
   顏色：入射光黃、折射光珊瑚、焦點青；法線白虛線；進玻璃「偏向法線」＝珊瑚字、出玻璃「偏離法線」＝綠字（沿用光學二）。
   不畫人、不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OB3) return;
  const COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin, withA = M3.withA;
  const AY = OB3.AY, C = OB3.C, top = OB3.top, rich = OB3.rich, isEn = OB3.isEn;
  const STEPS = [12, 15, 15, 16, 17];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));

  /* ── 透鏡與真實光線 ── */
  const LX = 360, HL = 80;
  const CONV = OB3.mkLens(LX, 260, -260, 28), CONC = OB3.mkLens(LX, -260, 260, 8);
  const HS = [-48, -32, -16, 0, 16, 32, 48];                              /* 離主軸最遠 48 px：球面像差小，光線看起來交在一點 */
  const FC = OB3.lensFAt(CONV, 24), FD = OB3.lensFAt(CONC, 24);          /* 焦點記號：取中等高度光線的交點（凸正、凹負） */
  function traced(lens, hs, x0, xEnd) {
    return hs.map(h => {
      const t = OB3.traceLens(lens, { x: x0, y: AY + h }, { x: 1, y: 0 });
      if (!t) return null;
      const p2 = t.pts[2], k = (xEnd - p2.x) / t.dir.x;
      return { h, pts: [t.pts[0], t.pts[1], p2, { x: xEnd, y: p2.y + t.dir.y * k }], dir: t.dir };
    }).filter(Boolean);
  }
  const RAYS_C = traced(CONV, HS, 40, 905), RAYS_D = traced(CONC, HS, 40, 905);
  /* 取折線從起點到 x＝xf 的那一段 */
  function upToX(pts, xf) {
    const out = [pts[0]];
    for (let i = 1; i < pts.length; i++) {
      if (pts[i].x <= xf) out.push(pts[i]);
      else { const a = pts[i - 1], b = pts[i], k = (xf - a.x) / (b.x - a.x); out.push({ x: xf, y: a.y + (b.y - a.y) * k }); break; }
    }
    return out;
  }
  function drawRays(c, rays, xfront, a, o) {
    o = o || {};
    withA(c, a, () => {
      rays.forEach(r => {
        const q = upToX(r.pts, xfront); if (q.length < 2) return;
        const m = q.map((p, i) => i).filter(i => i > 0);
        /* 進入前＝黃、進入透鏡之後＝珊瑚 */
        const inX = r.pts[1].x;
        if (q.length >= 2) OB3.strokePts(c, q.slice(0, Math.min(q.length, 2)), 1, C.ray, o.lw || 3);
        if (q.length >= 3) OB3.strokePts(c, q.slice(1, 3), 1, '#ffd36a', o.lw || 3);          /* 玻璃裡 */
        if (q.length >= 4) OB3.strokePts(c, q.slice(2), 1, C.out, o.lw || 3);
        void m; void inX;
        const x1 = Math.min(xfront, r.pts[0].x + (r.pts[1].x - r.pts[0].x) * 0.5);
        if (xfront > x1 + 5) OB3.chev(c, { x: x1 - 4, y: r.pts[0].y }, { x: x1 + 4, y: r.pts[0].y }, 0.5, C.ray);
      });
    });
  }
  const sunLabel = (c, a, y) => {
    withA(c, a, () => {
      T(c, 1, L('平行光', 'Parallel light'), 20, 108, C.ray, 24, 'left');
      for (let i = 0; i < 2; i++) W5.arrow(c, 24, 134 + i * 0, 24 + 70, 134, C.ray, 3, 11);
    });
    void y;
  };
  const F = (c, a, x, name, hollow) => {
    withA(c, a, () => {
      c.save(); c.beginPath(); c.arc(x, AY, 7, 0, TAU);
      if (hollow) { c.lineWidth = 3; c.strokeStyle = C.F; c.stroke(); c.fillStyle = 'rgba(11,26,21,0.9)'; c.fill(); } else { c.fillStyle = C.F; c.fill(); W5.glow(c, x, AY, 30, C.F, 0.5); }
      c.restore(); W5.label(c, name, x, AY + 30, C.F, 22);
    });
  };
  const dimF = (c, a, x0, x1, y, text) => {
    withA(c, a, () => {
      W5.arrow(c, (x0 + x1) / 2, y, x1, y, C.F, 2.5, 11); W5.arrow(c, (x0 + x1) / 2, y, x0, y, C.F, 2.5, 11);
      c.save(); c.strokeStyle = C.F; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x0, y - 9); c.lineTo(x0, y + 9); c.moveTo(x1, y - 9); c.lineTo(x1, y + 9); c.stroke(); c.restore();
      const w = W5.tw(c, text, 22) + 16; c.save(); c.fillStyle = COL.bg; c.fillRect((x0 + x1) / 2 - w / 2, y - 14, w, 28); c.restore();
      W5.label(c, text, (x0 + x1) / 2, y, C.F, 22);
    });
  };
  const clipBench = (c, fn) => { c.save(); c.beginPath(); c.rect(14, 90, 932, 366); c.clip(); fn(); c.restore(); };

  /* ═══════════ 第 1 步：兩種透鏡 ═══════════ */
  function step1(c, s) {
    const u = s.u, XC = 265, XD = 695, hl = 108;
    OB3.axis(c, 0.5 * fin(s, 1, 0, 0.8), 24, 936);
    OB3.lensShape(c, fin(s, 1, 0.3, 0.7), XC, 'convex', hl, 24);
    OB3.lensShape(c, fin(s, 1, 0.9, 0.7), XD, 'concave', hl, 4, { edge: 24 });
    T(c, fin(s, 1, 1.6, 0.5), L('凸透鏡', 'Convex lens'), XC, 108, COL.white, 30);
    T(c, fin(s, 1, 2.0, 0.5), L('凹透鏡', 'Concave lens'), XD, 108, COL.white, 30);
    /* 厚薄量尺：凸＝中間厚、邊緣薄；凹＝中間薄、邊緣厚 */
    const gauge = (a, x, y, wd, col, txt, ty) => {
      withA(c, a, () => {
        c.save(); c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x - wd / 2, y); c.lineTo(x + wd / 2, y); c.stroke();
        c.beginPath(); c.moveTo(x - wd / 2, y - 9); c.lineTo(x - wd / 2, y + 9); c.moveTo(x + wd / 2, y - 9); c.lineTo(x + wd / 2, y + 9); c.stroke(); c.restore();
        T(c, 1, txt, x, ty, col, 22);
      });
    };
    const cThick = 48, cEdge = 2, dThick = 48, dMid = 8;
    gauge(fin(s, 1, 3.6, 0.5), XC, AY, cThick, C.out, L('中間厚', 'Thick centre'), AY + 34);
    gauge(fin(s, 1, 4.2, 0.5), XC, AY - hl + 4, cEdge + 12, C.F, L('邊緣薄', 'Thin edge'), AY - hl - 22);
    gauge(fin(s, 1, 4.8, 0.5), XD, AY, dMid + 10, C.F, L('中間薄', 'Thin centre'), AY + 34);
    gauge(fin(s, 1, 5.4, 0.5), XD, AY - hl + 4, dThick, C.out, L('邊緣厚', 'Thick edge'), AY - hl - 22);
    /* 生活例子 */
    P(c, fin(s, 1, 6.6, 0.5), L('放大鏡、遠視眼鏡', 'Magnifier, hyperopia glasses'), XC, 438, C.out, 22);
    P(c, fin(s, 1, 7.4, 0.5), L('近視眼鏡', 'Myopia glasses'), XD, 438, C.F, 22);
    top(c, 0.3 + 0.7 * s.k, '兩種透鏡：看橫切面', 'Two lenses: look at the cross-section');
    rich(c, fin(s, 1, 9.2, 0.6), isEn()
      ? [['Thick in the middle', C.out], [' = convex;  ', COL.white], ['thin in the middle', C.F], [' = concave', COL.white]]
      : [['中間厚', C.out], ['＝凸透鏡；', COL.white], ['中間薄', C.F], ['＝凹透鏡', COL.white]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 2 步：平行光過凸透鏡 ═══════════ */
  function step2(c, s) {
    const u = s.u, xf = lerp(40, 905, ease(clamp01((u - 1.6) / 6.4)));
    OB3.axis(c, 0.5, 24, 936);
    clipBench(c, () => drawRays(c, RAYS_C, u < 1.6 ? 40 : xf, fin(s, 2, 1.4, 0.4)));
    OB3.lensGlass(c, fin(s, 2, 0, 0.6), CONV, HL);
    sunLabel(c, fin(s, 2, 1.0, 0.5));
    const xF = LX + FC;
    F(c, fin(s, 2, 6.2, 0.5), xF, 'F');
    dimF(c, fin(s, 2, 8.0, 0.5), LX, xF, AY + 112, L('焦距 f', 'Focal length f'));
    /* 其中一條光線：兩次折射 */
    const r = RAYS_C.find(q => q.h === -32) || RAYS_C[1], a1 = fin(s, 2, 9.6, 0.5);
    const p1 = r.pts[1], p2 = r.pts[2];
    withA(c, a1, () => {
      [[p1, 'in'], [p2, 'out']].forEach(([p, k]) => {
        const sg = (p.x < LX) ? 1 : 1; void sg;
        const nx = k === 'in' ? (p.x - (LX - 14 + CONV.R1)) / CONV.R1 : (p.x - (LX + 14 + CONV.R2)) / CONV.R2;
        const ny = (p.y - AY) / (k === 'in' ? CONV.R1 : CONV.R2);
        const n = Math.hypot(nx, ny), ux = nx / n, uy = ny / n;
        c.save(); c.strokeStyle = COL.white; c.lineWidth = 1.8; c.setLineDash([5, 5]);
        c.beginPath(); c.moveTo(p.x - ux * 34, p.y - uy * 34); c.lineTo(p.x + ux * 34, p.y + uy * 34); c.stroke(); c.restore();
        c.save(); c.fillStyle = COL.white; c.beginPath(); c.arc(p.x, p.y, 4.5, 0, TAU); c.fill(); c.restore();
      });
    });
    T(c, fin(s, 2, 10.2, 0.5), L('進玻璃：偏向法線', 'Into glass: toward the normal'), 250, 166, C.out, 22, 'center');
    T(c, fin(s, 2, 11.2, 0.5), L('出玻璃：偏離法線', 'Out of glass: away from the normal'), 560, 166, COL.green, 22, 'center');
    withA(c, fin(s, 2, 10.2, 0.5), () => { OB3.strokePts(c, [{ x: 300, y: 178 }, { x: p1.x - 4, y: p1.y - 8 }], 1, W5.rgba(C.out, 0.7), 2, [5, 5]); });
    withA(c, fin(s, 2, 11.2, 0.5), () => { OB3.strokePts(c, [{ x: 520, y: 178 }, { x: p2.x + 4, y: p2.y - 8 }], 1, W5.rgba(COL.green, 0.7), 2, [5, 5]); });
    top(c, 0.3 + 0.7 * s.k, '平行光穿過凸透鏡（光線真的折射兩次）', 'Parallel light through a convex lens (two real refractions)');
    rich(c, fin(s, 2, 12.6, 0.6), isEn()
      ? [['A convex lens ', COL.white], ['gathers', C.out], [' parallel light at the focus F', COL.white]]
      : [['凸透鏡', COL.white], ['會聚', C.out], ['平行光，交在', COL.white], ['焦點 F', C.F]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 3 步：平行光過凹透鏡 ═══════════ */
  function step3(c, s) {
    const u = s.u, xf = lerp(40, 905, ease(clamp01((u - 1.6) / 5.0)));
    OB3.axis(c, 0.5, 24, 936);
    clipBench(c, () => {
      drawRays(c, RAYS_D, u < 1.6 ? 40 : xf, fin(s, 3, 1.4, 0.4));
      /* 反向延長線：從出射點倒著畫回虛焦點 */
      const e = ease(clamp01((u - 7.0) / 2.4));
      withA(c, fin(s, 3, 7.0, 0.3), () => {
        RAYS_D.forEach(r => { if (Math.abs(r.h) < 1) return; const q = r.pts[2]; OB3.strokePts(c, [q, { x: LX + FD, y: AY }], e, W5.rgba(C.out, 0.8), 2.3, [7, 6]); });
      });
    });
    OB3.lensGlass(c, fin(s, 3, 0, 0.6), CONC, HL);
    sunLabel(c, fin(s, 3, 1.0, 0.5));
    const xF = LX + FD;
    F(c, fin(s, 3, 9.0, 0.5), xF, '', true);
    P(c, fin(s, 3, 9.0, 0.5), L('虛焦點 F', 'Virtual focus F'), xF + 20, AY + 84, C.F, 22, 'center');
    dimF(c, fin(s, 3, 10.4, 0.5), xF, LX, AY + 112, L('焦距 f', 'Focal length f'));
    T(c, fin(s, 3, 11.6, 0.5), L('光線沒有真的交會，只是看起來像從 F 射出', 'The rays never meet; they only look as if they came from F'), 250, 440, C.dim, 22);
    top(c, 0.3 + 0.7 * s.k, '平行光穿過凹透鏡', 'Parallel light through a concave lens');
    rich(c, fin(s, 3, 13.0, 0.6), isEn()
      ? [['A concave lens ', COL.white], ['spreads', C.F], [' the light out', COL.white]]
      : [['凹透鏡', COL.white], ['發散', C.F], ['光線，反向延長線交在虛焦點', COL.white]], 480, 505, COL.yellow);
  }

  /* ═══════════ 第 4 步：一疊三稜鏡 ═══════════ */
  const SLAB = [-80, -48, -16, 16, 48, 80];
  function slabs(c, a, lens, k) {
    withA(c, a, () => {
      for (let i = 0; i < SLAB.length - 1; i++) {
        const h0 = SLAB[i], h1 = SLAB[i + 1]; c.save(); c.beginPath();
        for (let h = h0; h <= h1 + 0.01; h += 2) { const x = OB3.surfX(lens, 1, h), y = AY + h; if (h === h0) c.moveTo(x, y); else c.lineTo(x, y); }
        for (let h = h1; h >= h0 - 0.01; h -= 2) c.lineTo(OB3.surfX(lens, 2, h), AY + h);
        c.closePath(); const mid = Math.abs((h0 + h1) / 2) < 1;
        c.fillStyle = mid ? 'rgba(246,243,234,0.16)' : (i % 2 ? 'rgba(77,210,255,0.28)' : 'rgba(255,224,102,0.26)'); c.fill();
        c.lineWidth = 1.1; c.strokeStyle = 'rgba(168,227,255,0.9)'; c.stroke(); c.restore();
      }
    });
    void k;
  }
  function step4(c, s) {
    const u = s.u, phaseB = u >= 8.4, lens = phaseB ? CONC : CONV, rays = phaseB ? RAYS_D : RAYS_C;
    const Z = 1.75, uu = phaseB ? u - 8.4 : u;
    const aS = phaseB ? fin(s, 4, 8.6, 0.5) : fin(s, 4, 0.3, 0.6), outA = phaseB ? 1 : 1 - fin(s, 4, 8.0, 0.4);
    OB3.axis(c, 0.5, 24, 936);
    withA(c, outA, () => {
      c.save(); c.beginPath(); c.rect(14, 90, 932, 366); c.clip();
      c.translate(LX, AY); c.scale(Z, Z); c.translate(-LX, -AY);                 /* 放大 1.75 倍看這片透鏡 */
      const xf = lerp(170, 700, ease(clamp01((uu - (phaseB ? 1.2 : 2.6)) / 4.2)));
      drawRays(c, rays, uu < (phaseB ? 1.2 : 2.6) ? 170 : xf, aS * fin(s, 4, phaseB ? 9.4 : 3.0, 0.3), { lw: 1.7 });
      OB3.lensGlass(c, aS, lens, HL, { lw: 1.8 });
      slabs(c, aS, lens);
      c.restore();
    });
    const slabArrow = (a, col, dirIn) => withA(c, a, () => {
      const y0 = AY - 126, y1 = AY - 94;
      W5.arrow(c, LX + 44, dirIn ? y0 : y1, LX + 44, dirIn ? y1 : y0, col, 3.5, 12);
      W5.arrow(c, LX + 44, 2 * AY - (dirIn ? y0 : y1), LX + 44, 2 * AY - (dirIn ? y1 : y0), col, 3.5, 12);
    });
    if (!phaseB) {
      T(c, fin(s, 4, 1.4, 0.5) * outA, L('把凸透鏡橫切成 5 片：每一片都像三稜鏡', 'Slice a convex lens into 5 strips: each is a prism'), 480, 104, COL.white, 24);
      T(c, fin(s, 4, 6.0, 0.5) * outA, L('光偏向「厚的那一邊」', 'Light bends toward the thick side'), LX - 40, 150, C.out, 22, 'right');
      slabArrow(fin(s, 4, 6.0, 0.5) * outA, C.out, true);
      T(c, fin(s, 4, 7.0, 0.5) * outA, L('中間那片像平板玻璃，光不轉彎', 'The middle strip is a flat plate: no bend'), 230, 440, C.dim, 22);
    } else {
      T(c, fin(s, 4, 9.4, 0.5), L('凹透鏡的每一片：外側厚、靠主軸那邊薄', 'Concave strips: thick outside, thin toward the axis'), 480, 104, COL.white, 24);
      T(c, fin(s, 4, 12.4, 0.5), L('光偏向「厚的那一邊」', 'Light bends toward the thick side'), LX - 40, 150, C.F, 22, 'right');
      slabArrow(fin(s, 4, 12.4, 0.5), C.F, false);
    }
    top(c, 0.3 + 0.7 * s.k, '透鏡像一疊三稜鏡', 'A lens is a stack of prisms');
    rich(c, fin(s, 4, phaseB ? 14.4 : 7.8, 0.6), phaseB
      ? (isEn() ? [['Concave', C.F], [': thick edges push light ', COL.white], ['outward', C.F]] : [['凹透鏡', C.F], ['：邊緣厚，把光', COL.white], ['往外推', C.F]])
      : (isEn() ? [['Convex', C.out], [': thick centre pulls light ', COL.white], ['inward', C.out]] : [['凸透鏡', C.out], ['：中間厚，把光', COL.white], ['往中間拉', C.out]]),
      480, 505, COL.yellow);
  }

  /* ═══════════ 第 5 步：簡化成一條中軸線 ═══════════ */
  const FI = 130, LX5 = 420, XO5 = 0;
  function step5(c, s) {
    const u = s.u;
    OB3.axis(c, 0.5, 24, 936);
    if (u < 7.4) {
      /* 前半：真實透鏡 → 中軸線；三條平行光各折一次 */
      const mph = ease(clamp01((u - 2.4) / 1.6));
      clipBench(c, () => {
        withA(c, 1 - mph, () => drawRays(c, RAYS_C, 905, 1));
        withA(c, mph, () => {
          RAYS_C.forEach(r => {
            if (Math.abs(r.h) < 1) { OB3.strokePts(c, [{ x: 40, y: AY }, { x: 905, y: AY }], 1, C.ray, 3); return; }
            const hit = { x: LX, y: AY + r.h }, k = (LX + FC - LX), dir = { x: k, y: -r.h }, d = Math.hypot(dir.x, dir.y), tt = (905 - LX) / (dir.x / d);
            OB3.strokePts(c, [{ x: 40, y: AY + r.h }, hit], 1, C.ray, 3);
            OB3.strokePts(c, [hit, { x: 905, y: hit.y + dir.y / d * tt }], 1, C.out, 3);
          });
        });
      });
      OB3.lensGlass(c, (1 - mph) * fin(s, 5, 0, 0.6), CONV, HL);
      OB3.lensSymbol(c, mph, LX, 'convex', HL + 4);
      F(c, 1, LX + FC, 'F');
      T(c, fin(s, 5, 4.4, 0.5), L('兩次折射，畫成中軸線上折一次', 'Two refractions are drawn as one bend on the centre line'), 480, 118, COL.white, 24);
      T(c, fin(s, 5, 5.6, 0.5), L('中軸線', 'Centre line'), LX + 6, AY - HL - 18, C.glassEdge, 22);
    } else {
      /* 後半：三條特殊光線 */
      const f = FI, xo = LX5 - Math.round(2.5 * f), H = 46;
      OB3.axis(c, 0, 0, 0);
      OB3.lensSymbol(c, 1, LX5, 'convex', 150);
      OB3.focusMarks(c, 1, LX5, f, { two: false });
      OB3.candle(c, 1, xo, H);
      const t0 = 8.2, g = i => clamp01((u - (t0 + i * 2.2)) / 1.6);
      OB3.principal(c, { LX: LX5, f, xo, H, hl: 150, gr: [g(0), g(1), g(2)], which: [1, 2, 3] });
      const row = (a, n, col, txt, y) => P(c, a, txt, 30, y, col, 22, 'left');
      row(fin(s, 5, t0 + 0.6, 0.4), 1, C.ray, L('① 平行主軸 → 過焦點', '1  parallel → through F'), 120);
      row(fin(s, 5, t0 + 2.8, 0.4), 2, C.ray, L('② 過中心 → 直進', '2  through centre → straight'), 160);
      row(fin(s, 5, t0 + 5.0, 0.4), 3, C.ray, L('③ 過焦點 → 平行主軸', '3  through F → parallel'), 200);
    }
    top(c, 0.3 + 0.7 * s.k, '透鏡的簡化畫法', 'Drawing a lens the easy way');
    rich(c, fin(s, 5, 14.0, 0.6), isEn()
      ? [['Next: ', COL.white], ['these 3 rays', C.ray], [' will find the image', COL.white]]
      : [['下一頁：用這', COL.white], ['三條光線', C.ray], ['找出像的位置', COL.white]], 480, 505, COL.yellow);
    void XO5;
  }

  W5.register('ob3_shape', {
    canvas: 'cvs-ob3_shape', steps: STEPS,
    draw(c, s) { [null, step1, step2, step3, step4, step5][s.n](c, s); }
  });
  window.OB3Shape = { FC, FD, CONV, CONC };
})();
