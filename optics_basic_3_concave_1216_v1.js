/* ==================================================================
   optics_basic_3_concave_1216_v1.js ｜ 光學三 分頁 3「透鏡把光散開了，像到底在哪裡？」（凹透鏡成像）
   5 步：1 三條光線找像　2 物由遠移近　3 光屏接不到像　4 眼睛怎麼看見虛像　5 凸、凹對照
   依賴：W5 → M3 → OB3（optics_basic_3_common）→ 本檔
   註冊：W5.register('ob3_concave', { canvas:'cvs-ob3_concave', ... })；步驟鈕 btn-ob3_concave-1～5
   ------------------------------------------------------------------
   物理（OB3.thin、OB3.principal）：|f|＝100 px（f＝−100）；蠟燭高 50 px；像的位置、大小全部由公式算。
     凹透鏡：折射光線發散，反向延長線交在鏡前 → 虛像；任何物距都是「正立、縮小、虛像」，像在鏡和焦點之間（0 < |v| < |f|）。
     第 4 步：眼睛瞳孔固定在 (870, AY)，兩條光線各打到瞳孔上緣、下緣；用 OB3 的薄透鏡斜率公式解「穿過鏡面的高度」
       （yh·(1 + d(1/u − 1/f)) ＝ ey + d(Ty/u − AY/f)，d＝眼睛到鏡的距離），所以兩條光線真的進入眼睛，
       眼睛把它們倒著延長，交在虛像的尖端（粉紅虛線）。
     第 3 步：光屏上只有一片暗淡的光斑（光線散開），沒有像；光斑高度＝三條光線打在屏上的範圍。
   顏色：入射黃、折射珊瑚、焦點青、虛像粉紅（虛線）。不畫人、不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OB3) return;
  const COL = W5.COL, clamp01 = W5.clamp01, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin, withA = M3.withA;
  const AY = OB3.AY, C = OB3.C, top = OB3.top, rich = OB3.rich, isEn = OB3.isEn;
  const STEPS = [15, 16, 15, 16, 15];
  const LX = 500, F = 100, f = -F, H = 50, HL = 150;
  const fmt = v => (Math.round(v * 100) / 100).toFixed(2).replace(/\.?0+$/, '');

  function lens(c, a) { OB3.lensShape(c, a == null ? 1 : a, LX, 'concave', HL, 4, { edge: 26 }); }
  function scene(c, uf, o) {
    o = o || {};
    const u = uf * F, xo = LX - u, im = OB3.thin(u, f);
    OB3.axis(c, 0.5, 24, 936); lens(c);
    OB3.focusMarks(c, 1, LX, f, {});
    if (o.band) withA(c, o.band, () => {
      c.save(); c.fillStyle = 'rgba(244,114,182,0.12)'; c.fillRect(LX - F, AY - 74, F, 148);
      c.strokeStyle = 'rgba(244,114,182,0.7)'; c.lineWidth = 2; c.setLineDash([6, 5]); c.strokeRect(LX - F, AY - 74, F, 148); c.restore();
      T(c, 1, L('像只會出現在這裡', 'The image can only be here'), LX - F / 2, AY - 98, C.virt, 22);
    });
    OB3.candle(c, 1, xo, H);
    OB3.principal(c, { LX, f, xo, H, hl: HL, xr: o.xr || 936, gr: o.gr, which: o.which, ext: o.ext });
    if (o.imgA == null || o.imgA > 0.02) OB3.candle(c, o.imgA == null ? 1 : o.imgA, LX + im.v, im.m * H, { col: C.virt, dash: true });
    return { im, xo };
  }
  function readout(c, a, uf) {
    const im = OB3.thin(uf * F, f);
    M3.P(c, a, 'u = ' + fmt(uf) + ' f   v = −' + fmt(Math.abs(im.v) / F) + ' f   m = ' + fmt(im.m), 936, 108, COL.white, 22, 'right', true);
    M3.P(c, a, L('正立、縮小的虛像', 'Upright, smaller, virtual'), 936, 148, C.virt, 24, 'right');
  }

  /* ═══════════ 第 1 步 ═══════════ */
  function step1(c, s) {
    const u = s.u, g = i => clamp01((u - (1.6 + i * 2.4)) / 2.0);
    scene(c, 1.8, { gr: [g(0), g(1), g(2)], ext: ease(clamp01((u - 9.0) / 2.2)), imgA: ease(clamp01((u - 10.6) / 1.0)) });
    P(c, fin(s, 1, 1.8, 0.4), L('① 平行主軸 → 像從 F 射出', '1  parallel → as if from F'), 30, 116, C.ray, 22, 'left');
    P(c, fin(s, 1, 4.2, 0.4), L('② 過中心 → 直進', '2  through centre → straight'), 30, 156, C.ray, 22, 'left');
    P(c, fin(s, 1, 6.6, 0.4), L('③ 朝遠側 F → 平行主軸', '3  at far F → parallel'), 30, 196, C.ray, 22, 'left');
    T(c, fin(s, 1, 9.0, 0.5), L('折射光線發散 → 把它們「倒著延長」', 'The rays spread → extend them backwards'), 700, 440, C.virt, 22);
    readout(c, fin(s, 1, 11.0, 0.5), 1.8);
    top(c, 0.3 + 0.7 * s.k, '凹透鏡找像：三條特殊光線', 'Concave lens: the 3 special rays');
    rich(c, fin(s, 1, 12.4, 0.6), isEn()
      ? [['Backward extensions meet → ', COL.white], ['upright, smaller, virtual', C.virt]]
      : [['反向延長線相交 → ', COL.white], ['正立、縮小的虛像', C.virt]], 480, 505, COL.yellow);
  }
  /* ═══════════ 第 2 步 ═══════════ */
  function step2(c, s) {
    const uf = lerp(3.3, 0.5, M3.grow(s, 2, 1.6, 10.0));
    scene(c, uf, { band: fin(s, 2, 0.4, 0.6) });
    readout(c, fin(s, 2, 0.6, 0.5), uf);
    top(c, 0.3 + 0.7 * s.k, '物體從遠處走近：像怎麼變？', 'The object walks closer: what does the image do?');
    rich(c, fin(s, 2, 11.2, 0.6), isEn()
      ? [['Any position: ', COL.white], ['upright, smaller, virtual', C.virt], [', between lens and F', COL.white]]
      : [['不管物距多少：', COL.white], ['永遠正立、縮小、虛像', C.virt], ['，像在鏡和 F 之間', COL.white]], 480, 505, COL.yellow);
  }
  /* ═══════════ 第 3 步：光屏接不到 ═══════════ */
  function step3(c, s) {
    const u = s.u, uf = 1.8, xo = LX - uf * F;
    scene(c, uf, { imgA: 1, ext: 1 });
    const xs = lerp(LX + 150, LX + 400, ease(clamp01((u - 1.6) / 9.0)) * 0.999);
    const a = fin(s, 3, 0.8, 0.6);
    /* 光屏 */
    withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(246,243,234,0.16)'; c.fillRect(xs - 4, AY - 150, 8, 300); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.strokeRect(xs - 4, AY - 150, 8, 300); c.restore();
      T(c, 1, L('光屏', 'Screen'), xs, AY + 166, COL.dim, 22);
      /* 光斑：三條光線打到屏上的範圍 */
      const ys = [1, 2, 3].map(k => { const R = OB3.rayGeom(k, LX, f, xo, H, HL); return R ? R.hit.y + R.dir.y / R.dir.x * (xs - LX) : null; }).filter(v => v != null);
      const y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      c.save(); c.fillStyle = 'rgba(255,224,102,0.16)'; c.fillRect(xs - 4, Math.max(AY - 150, y0), 8, Math.min(AY + 150, y1) - Math.max(AY - 150, y0)); c.restore();
    });
    T(c, fin(s, 3, 4.0, 0.5), L('屏上只有一片暗淡、模糊的光', 'Only a dim blur lands on the screen'), 270, 450, COL.white, 22);
    T(c, fin(s, 3, 7.0, 0.5), L('光屏放哪裡都找不到清楚的像', 'No screen position shows a clear image'), 270, 482, COL.white, 22);
    top(c, 0.3 + 0.7 * s.k, '用光屏接接看', 'Try catching it on a screen');
    rich(c, fin(s, 3, 10.6, 0.6), isEn()
      ? [['Virtual image: ', COL.white], ['rays never really meet', C.virt], [' → no image on a screen', COL.white]]
      : [['虛像：光線', COL.white], ['沒有真的交會', C.virt], ['，光屏接不到', COL.white]], 480, 505, COL.yellow);
  }
  /* ═══════════ 第 4 步：眼睛 ═══════════ */
  function eye(c, a, x, y) {
    withA(c, a, () => {
      c.save(); c.fillStyle = '#f6f3ea'; c.beginPath(); c.ellipse(x, y, 30, 22, 0, 0, TAU); c.fill();
      c.fillStyle = '#a4733c'; c.beginPath(); c.arc(x - 8, y, 12, 0, TAU); c.fill(); c.fillStyle = '#0b1a15'; c.beginPath(); c.arc(x - 8, y, 6, 0, TAU); c.fill(); c.restore();
    });
  }
  function step4(c, s) {
    const u = s.u, uf = 1.8, xo = LX - uf * F, ex = 880, ey = AY, d = ex - LX, im = OB3.thin(uf * F, f);
    scene(c, uf, { which: [], imgA: fin(s, 4, 8.6, 0.6), band: 0 });
    eye(c, fin(s, 4, 0.5, 0.5), ex, ey);
    T(c, fin(s, 4, 0.8, 0.5), L('眼睛', 'Eye'), ex, ey + 46, COL.dim, 22);
    const Tp = { x: xo, y: AY - H }, uu = uf * F;
    const yhOf = yEnd => (yEnd + d * (Tp.y / uu - AY / f)) / (1 + d * (1 / uu - 1 / f));
    const rays = [ey - 12, ey + 12].map(yEnd => { const yh = yhOf(yEnd); return { yh, pts: [Tp, { x: LX, y: yh }, { x: ex - 10, y: yEnd }] }; });
    const tip = { x: LX + im.v, y: AY - im.m * H };
    rays.forEach((r, i) => {
      const g = clamp01((u - (1.8 + i * 1.2)) / 2.2);
      OB3.strokePts(c, [r.pts[0], r.pts[1]], clamp01(g * 2), C.ray, 3);
      if (g > 0.5) OB3.strokePts(c, [r.pts[1], r.pts[2]], clamp01((g - 0.5) * 2), C.out, 3);
      if (g > 0.3) OB3.chev(c, r.pts[0], r.pts[1], 0.5, C.ray);
      if (g > 0.85) OB3.chev(c, r.pts[1], r.pts[2], 0.5, C.out);
      /* 眼睛倒著延長：從瞳孔經鏡面出射點，一路畫到虛像的尖端 */
      OB3.strokePts(c, [r.pts[2], r.pts[1], tip], clamp01((u - 6.2) / 2.4), W5.rgba(C.virt, 0.9), 2.4, [7, 6]);
    });
    T(c, fin(s, 4, 6.4, 0.5), L('眼睛只知道光從哪個方向來', 'The eye only knows the direction light came from'), 640, 440, COL.white, 22);
    T(c, fin(s, 4, 9.2, 0.5), L('於是以為光是從這裡發出的', 'so it thinks the light came from here'), 250, tip.y - 90, C.virt, 22);
    withA(c, fin(s, 4, 9.2, 0.5), () => W5.arrow(c, 290, tip.y - 72, tip.x - 8, tip.y - 8, C.virt, 3, 11));
    top(c, 0.3 + 0.7 * s.k, '眼睛怎麼看見虛像？', 'How does the eye see a virtual image?');
    rich(c, fin(s, 4, 11.8, 0.6), isEn()
      ? [['The eye traces rays ', COL.white], ['straight back', C.virt], [' → sees the image there', COL.white]]
      : [['眼睛把光線', COL.white], ['沿直線倒推', C.virt], ['，就覺得像在那裡', COL.white]], 480, 505, COL.yellow);
  }
  /* ═══════════ 第 5 步：凸、凹對照 ═══════════ */
  function bundle(c, a, x, ff, g, hs) {
    const xr = x + 200;
    withA(c, a, () => {
      hs.forEach(h => {
        const yIn = AY - h;
        OB3.strokePts(c, [{ x: x - 220, y: yIn }, { x, y: yIn }], clamp01(g * 2), C.ray, 3);
        if (g > 0.5) {
          const q = clamp01((g - 0.5) * 2);
          const sl = -(yIn - AY) / (Math.abs(ff)) * (ff > 0 ? 1 : -1) * 1;   /* 斜率：凸向主軸、凹離開主軸 */
          const s2 = (AY - yIn) / ff;                                        /* 光過鏡後的 dy/dx：凸＝(AY−y)/f（向軸）、凹＝(AY−y)/f 為負向外 */
          OB3.strokePts(c, [{ x, y: yIn }, { x: xr, y: yIn + s2 * (xr - x) }], q, C.out, 3);
          void sl;
        }
      });
    });
  }
  function step5(c, s) {
    const XC = 240, XD = 720, u = s.u, hl = 95;
    OB3.axis(c, 0.5, 24, 936);
    OB3.lensShape(c, fin(s, 5, 0, 0.6), XC, 'convex', hl, 14);
    OB3.lensShape(c, fin(s, 5, 0, 0.6), XD, 'concave', hl, 4, { edge: 22 });
    bundle(c, fin(s, 5, 0.6, 0.4), XC, 200, clamp01((u - 0.8) / 2.0), [-50, -25, 25, 50]);
    bundle(c, fin(s, 5, 0.6, 0.4), XD, -200, clamp01((u - 0.8) / 2.0), [-50, -25, 25, 50]);
    T(c, fin(s, 5, 0.6, 0.5), L('凸透鏡', 'Convex'), XC, 100, COL.white, 30);
    T(c, fin(s, 5, 0.6, 0.5), L('凹透鏡', 'Concave'), XD, 100, COL.white, 30);
    const row = (t0, y, zhA, enA, colA, zhB, enB, colB) => {
      P(c, fin(s, 5, t0, 0.4), L(zhA, enA), XC, y, colA, 22);
      P(c, fin(s, 5, t0 + 0.4, 0.4), L(zhB, enB), XD, y, colB, 22);
    };
    row(4.0, 392, '會聚光線', 'Gathers light', C.out, '發散光線', 'Spreads light', C.F);
    row(6.0, 428, '中間厚', 'Thick centre', C.out, '中間薄', 'Thin centre', C.F);
    row(8.0, 464, '實像、虛像都可能', 'Real or virtual', C.real, '只有虛像（縮小）', 'Virtual only (smaller)', C.virt);
    top(c, 0.3 + 0.7 * s.k, '凸透鏡 vs 凹透鏡', 'Convex vs concave');
    rich(c, fin(s, 5, 11.0, 0.6), isEn()
      ? [['Convex ', C.out], ['gathers', C.out], [';  concave ', COL.white], ['spreads', C.F]]
      : [['凸透鏡', C.out], ['會聚', C.out], ('；'), ['凹透鏡', C.F], ['發散', C.F]].map(x => (typeof x === 'string' ? [x, COL.white] : x)), 480, 505, COL.yellow);
  }

  W5.register('ob3_concave', {
    canvas: 'cvs-ob3_concave', steps: STEPS,
    draw(c, s) { [null, step1, step2, step3, step4, step5][s.n](c, s); }
  });
  window.OB3Concave = { LX, F, H };
})();
