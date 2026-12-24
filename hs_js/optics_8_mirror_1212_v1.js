/* ==================================================================
   optics_8_mirror_1212_v1.js ｜ optics_8 分頁 1「球面鏡近軸聚焦：為什麼焦距 f ＝ R ÷ 2」
   5 步：1 半徑即法線　2 推導 f＝R/2　3 凹面鏡成像　4 凸面鏡虛像　5 球面像差補充
   依賴：W5 → M3 → OL（optics_8_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OL) return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = OL.L, T = M3.T, P = M3.P, fin = M3.fin, C = OL.C, PAN = OL.PAN;

  const CY = 292;

  /* 角度小弧輔助 */
  function arc(c, cx, cy, r, a1, a2, col, txt, rLab) {
    let d = a2 - a1;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    c.save(); c.strokeStyle = col; c.lineWidth = 2.6;
    c.beginPath(); c.arc(cx, cy, r, a1, a1 + d, d < 0); c.stroke(); c.restore();
    if (txt) {
      const m = a1 + d * 0.5;
      T(c, 1, txt, cx + Math.cos(m) * (rLab || r + 20), cy + Math.sin(m) * (rLab || r + 20), col, 21, 'center', true);
    }
  }

  /* ═══════════ 第 1 步：球心半徑 MC 即鏡面法線 ═══════════ */
  function step1(c, s) {
    OL.panels(c, true);
    const vx = 544, R = 280, cx = vx - R, fx = vx - R / 2;
    OL.axis(c, 42, 594, CY);
    OL.sphericalMirror(c, vx, CY, cx, 168);

    /* 入射高度 yH 隨時間輕微掃描再停穩，展現半徑跟著轉動始終是法線 */
    const yOff = lerp(118, 82, ease(OL.seg(s.u, 0.5, 3.0)));
    const th = Math.asin(yOff / R);
    const mx = cx + R * Math.cos(th), my = CY - yOff;

    /* 法線 MC（球心到碰撞點） */
    c.save(); c.strokeStyle = COL.coral; c.lineWidth = 2.6; c.setLineDash([7, 6]);
    c.beginPath(); c.moveTo(cx, CY); c.lineTo(mx, my); c.stroke(); c.restore();

    /* 平行入射光 ＆ 精確反射光（反射方向與主軸夾角 2θ，交主軸於 cx + R/(2 cosθ)） */
    const xHit = cx + R / (2 * Math.cos(th));
    OL.ray(c, 52, my, mx, my, { col: C.ray1, lw: 4.2, pulse: s.u });
    const rx = xHit - mx, ry = CY - my, rLen = Math.hypot(rx, ry);
    OL.ray(c, mx, my, mx + (rx / rLen) * 290, my + (ry / rLen) * 290, { col: C.ray2, lw: 4.2, pulse: s.u });

    arc(c, mx, my, 48, Math.PI, Math.atan2(CY - my, cx - mx), C.ray1, 'θ', 68);
    arc(c, mx, my, 56, Math.atan2(CY - my, cx - mx), Math.atan2(ry, rx), C.ray2, 'θ', 76);

    OL.dot(c, cx, CY, COL.coral, 'C', 24);
    OL.dot(c, fx, CY, C.ray2, 'F', 24);
    OL.dot(c, vx, CY, COL.white, 'V', 24);
    OL.dot(c, mx, my, COL.yellow, 'M', -20);
    OL.dimLine(c, cx, CY + 62, vx, CY + 62, COL.white, 'R', { off: 20 });

    OL.titles(c, s.u, [
      [-1, 3.8, L('凹面鏡是半徑 R 的球面一部分：從球心 C 連到鏡面 M 的半徑就是法線', 'A concave mirror has radius R: radius line CM from centre C is the normal')],
      [4.0, 99, L('平行光打在 M 點遵守反射角＝入射角 θ，反射後通過主軸上的焦點 F', 'A parallel ray hitting M obeys reflection angle = θ and crosses focus F'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('球面鏡的法線', 'Mirror normal'), x, 100, COL.yellow, 24);
    T(c, fin(s, 1, 0.5, 0.5), L('C：球心，V：頂點', 'C: centre, V: vertex'), x, 160, COL.white, 22);
    T(c, fin(s, 1, 1.5, 0.5), L('曲率半徑 CV = R', 'Radius CV = R'), x, 214, COL.coral, 22);
    P(c, fin(s, 1, 2.5, 0.5), L('半徑 CM ⊥ 鏡面切線', 'Radius CM ⊥ surface'), x, 280, COL.yellow, 21);
    T(c, fin(s, 1, 3.8, 0.5), L('反射角 = 入射角 = θ', 'Reflected angle = θ'), x, 352, C.ray2, 22);
    T(c, fin(s, 1, 4.8, 0.5), L('下一步求焦距 VF！', 'Next: find focal length!'), x, 434, COL.dim, 21);
  }

  /* ═══════════ 第 2 步：等腰三角形 △CMF 推導 f = R / 2 ═══════════ */
  function step2(c, s) {
    OL.panels(c, true);
    const vx = 548, R = 300, cx = vx - R;
    const yOff = 84, th = Math.asin(yOff / R);
    const mx = cx + R * Math.cos(th), my = CY - yOff;
    const fx = cx + R / (2 * Math.cos(th));

    OL.axis(c, 42, 594, CY);
    OL.sphericalMirror(c, vx, CY, cx, 168);

    /* 等腰三角形 △CMF 淡填色 */
    c.save(); c.fillStyle = 'rgba(77,210,255,0.15)';
    c.beginPath(); c.moveTo(cx, CY); c.lineTo(mx, my); c.lineTo(fx, CY); c.closePath(); c.fill(); c.restore();

    c.save(); c.strokeStyle = COL.coral; c.lineWidth = 3;
    c.beginPath(); c.moveTo(cx, CY); c.lineTo(mx, my); c.stroke(); c.restore();

    OL.ray(c, 52, my, mx, my, { col: C.ray1, lw: 4, pulse: s.u });
    OL.ray(c, mx, my, fx - (mx - fx) * 0.45, CY + yOff * 0.45, { col: C.ray2, lw: 4.2, pulse: s.u });

    /* 標三個 θ：入射角、反射角、內錯角 ∠MCF */
    arc(c, mx, my, 46, Math.PI, Math.atan2(CY - my, cx - mx), C.ray1, 'θ', 64);
    arc(c, mx, my, 54, Math.atan2(CY - my, cx - mx), Math.atan2(CY - my, fx - mx), C.ray2, 'θ', 74);
    arc(c, cx, CY, 58, 0, -th, COL.yellow, 'θ', 78);

    OL.dot(c, cx, CY, COL.coral, 'C', 24);
    OL.dot(c, fx, CY, COL.yellow, 'F', 24);
    OL.dot(c, vx, CY, COL.white, 'V', 24);
    OL.dot(c, mx, my, COL.yellow, 'M', -20);

    OL.dimLine(c, cx, CY + 58, fx, CY + 58, C.ray2, 'CF', { off: 20 });
    OL.dimLine(c, fx, CY + 58, vx, CY + 58, COL.green, 'f ≈ R/2', { off: 20 });

    OL.titles(c, s.u, [
      [-1, 3.8, L('平行線內錯角相等：∠MCF ＝ θ ＝ ∠CMF → △CMF 是等腰三角形（CF ＝ MF）', 'Alternate angles: ∠MCF = θ = ∠CMF → △CMF is isosceles (CF = MF)')],
      [4.0, 99, L('近軸小角度時 M 很靠近 V，MF ≈ VF → CF ≈ VF → 焦距 f ＝ R ÷ 2！', 'For paraxial rays near V, MF ≈ VF → CF ≈ VF → focal length f = R ÷ 2!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('等腰三角形證明', 'Isosceles proof'), x, 98, COL.yellow, 24);
    T(c, fin(s, 2, 0.5, 0.5), L('內錯角 ∠MCF = θ', 'Alt. angle ∠MCF = θ'), x, 154, COL.white, 21);
    T(c, fin(s, 2, 1.5, 0.5), L('△CMF 等腰 → CF = MF', 'Isosceles △CMF: CF=MF'), x, 206, C.ray2, 21);
    T(c, fin(s, 2, 2.7, 0.5), L('近軸 θ 小：MF ≈ VF', 'Small θ: MF ≈ VF'), x, 264, COL.dim, 21);
    T(c, fin(s, 2, 3.5, 0.5), 'R = CF + VF ≈ 2 VF', x, 316, COL.white, 22, 'center', true);
    P(c, fin(s, 2, 4.4, 0.5), 'f = +R ÷ 2', x, 386, COL.yellow, 26, 'center', true);
    T(c, fin(s, 2, 5.4, 0.5), L('凹面鏡焦距為正（會聚）', 'Concave: f > 0'), x, 456, COL.green, 21);
  }

  /* ═══════════ 第 3 步：凹面鏡實像（鏡前）與虛像（鏡後化妝鏡） ═══════════ */
  function step3(c, s) {
    OL.panels(c, true);
    const vx = 436, f = 96, R = 192, cx = vx - R, fx = vx - f;
    OL.axis(c, 36, 604, CY);
    OL.sphericalMirror(c, vx, CY, cx, 162);
    OL.dot(c, cx, CY, COL.coral, 'C(2F)', 24);
    OL.dot(c, fx, CY, C.ray2, 'F', 24);
    OL.dot(c, vx, CY, COL.white, 'V', 24);

    /* 前半段 (0..4.5s)：物在 C 外 p = 250 → 鏡前倒立縮小實像；後半段 (5.0..10s)：物在 F 內 p = 56 → 鏡後正立放大虛像 */
    const inFocus = s.u >= 4.8;
    const p = inFocus ? 56 : 252, ho = 64;
    const g = OL.gauss(p, f); /* q > 0 鏡前左方 vx - q；q < 0 鏡後右方 vx - q (即 vx + |q|) */
    const ox = vx - p, ix = vx - g.q, hi = ho * g.m;

    OL.uprightArrow(c, ox, CY, ho, C.obj, { label: L('物', 'Obj') });

    /* 光線 1：平行主軸打鏡面 (vx, CY-ho) → 反射過 F */
    OL.ray(c, ox, CY - ho, vx, CY - ho, { col: C.ray1, lw: 3.4, pulse: s.u });
    const d1x = fx - vx, d1y = CY - (CY - ho), L1 = Math.hypot(d1x, d1y);
    OL.ray(c, vx, CY - ho, vx + (d1x / L1) * 340, CY - ho + (d1y / L1) * 340, { col: C.ray1, lw: 3.4, pulse: s.u });

    /* 光線 2：打頂點 V 對稱反彈 */
    OL.ray(c, ox, CY - ho, vx, CY, { col: C.ray2, lw: 3.4, pulse: s.u });
    const d2x = -p, d2y = ho, L2 = Math.hypot(d2x, d2y);
    OL.ray(c, vx, CY, vx + (d2x / L2) * 340, CY + (d2y / L2) * 340, { col: C.ray2, lw: 3.4, pulse: s.u });

    if (inFocus) {
      /* 鏡後虛線延長交於正立放大虛像 */
      OL.ray(c, vx, CY - ho, ix, CY - hi, { col: C.ray1, lw: 2.4, dash: [6, 5], mid: false });
      OL.ray(c, vx, CY, ix, CY - hi, { col: C.ray2, lw: 2.4, dash: [6, 5], mid: false });
      OL.uprightArrow(c, ix, CY, hi, C.img, { dash: [6, 4], label: L('放大虛像', 'Virtual') });
    } else {
      OL.uprightArrow(c, ix, CY, hi, C.img, { label: L('倒立實像', 'Real'), dy: 4 });
    }

    OL.titles(c, s.u, [
      [-1, 4.6, L('物在焦點外（例 p > 2f）：反射光在「鏡前」真交會成倒立實像（q > 0）', 'Object outside F (p > 2f): reflected rays meet in front to form an inverted real image')],
      [4.8, 99, L('物移進焦點內（p < f，化妝鏡）：反射光發散，鏡後成正立放大虛像（q < 0）！', 'Inside F (p < f, makeup mirror): rays diverge to an upright virtual image behind!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('凹面鏡成像規律', 'Concave imaging'), x, 100, COL.yellow, 24);
    T(c, 1, L('焦距 f = +R/2 > 0', 'Focus f = +R/2 > 0'), x, 156, C.ray2, 22);
    if (!inFocus) {
      P(c, 1, L('p > 2f：倒立縮小實像', 'p > 2f: inverted real'), x, 226, C.img, 20);
      T(c, 1, L('實像在鏡前（q > 0）', 'In front of mirror (q>0)'), x, 286, COL.white, 21);
      T(c, 1, L('可用紙屏接住光像', 'Can project onto screen'), x, 336, COL.dim, 20);
    } else {
      P(c, 1, L('p < f：正立放大虛像', 'p < f: upright virtual'), x, 226, COL.yellow, 21);
      T(c, 1, L('虛像在鏡後（q < 0）', 'Virtual behind (q < 0)'), x, 286, COL.white, 21);
      T(c, 1, L('應用：化妝鏡、牙醫鏡', 'Makeup & dental mirrors'), x, 336, C.img, 21);
    }
    T(c, 1, '1/p + 1/q = 1/f', x, 436, COL.yellow, 24, 'center', true);
  }

  /* ═══════════ 第 4 步：凸面鏡虛焦點與廣角縮小虛像 ═══════════ */
  function step4(c, s) {
    OL.panels(c, true);
    const vx = 316, f = -110, R = 220, cx = vx + R, fx = vx - f; /* fx = 426 在鏡後右方 */
    OL.axis(c, 36, 604, CY);
    OL.sphericalMirror(c, vx, CY, cx, 162);
    OL.dot(c, vx, CY, COL.white, 'V', 24);
    OL.dot(c, fx, CY, COL.coral, L('F(虛)', 'F(virt)'), 24);
    OL.dot(c, cx, CY, COL.dim, 'C', 24);

    /* 物距由遠到近平滑移動，展示凸面鏡永遠在 V 與 F 之間成正立縮小虛像 */
    const p = lerp(230, 85, ease(OL.seg(s.u, 0.8, 6.2))), ho = 92;
    const g = OL.gauss(p, f); /* q < 0，像在鏡後 vx - q = vx + |q| < fx */
    const ox = vx - p, ix = vx - g.q, hi = ho * g.m;

    OL.uprightArrow(c, ox, CY, ho, C.obj, { label: L('物', 'Obj') });
    OL.uprightArrow(c, ix, CY, hi, C.img, { dash: [5, 4], label: L('縮小虛像', 'Virtual') });

    /* 光線 1：平行主軸打鏡面 → 往左上發散（反向過鏡後 F） */
    OL.ray(c, ox, CY - ho, vx, CY - ho, { col: C.ray1, lw: 3.5, pulse: s.u });
    const d1x = vx - fx, d1y = (CY - ho) - CY, L1 = Math.hypot(d1x, d1y);
    OL.ray(c, vx, CY - ho, vx + (d1x / L1) * 210, CY - ho + (d1y / L1) * 210, { col: C.ray1, lw: 3.5, pulse: s.u });
    OL.ray(c, vx, CY - ho, fx, CY, { col: C.ray1, lw: 2.2, dash: [6, 5], mid: false });

    /* 光線 2：瞄準鏡後球心 C → 垂直鏡面原路彈回 */
    const dcX = cx - ox, dcY = CY - (CY - ho), tHit = (vx - ox) / dcX;
    const my2 = (CY - ho) + dcY * tHit;
    OL.ray(c, ox, CY - ho, vx, my2, { col: C.ray2, lw: 3.5, pulse: s.u });
    OL.ray(c, vx, my2, cx, CY, { col: C.ray2, lw: 2.2, dash: [6, 5], mid: false });

    OL.titles(c, s.u, [
      [-1, 3.8, L('凸面鏡球心 C 與虛焦點 F 都在鏡後：f ＝ −R ÷ 2 < 0（發散面鏡）', 'Convex mirror has C and virtual focus F behind: f = −R ÷ 2 < 0')],
      [4.0, 99, L('不論物體站多遠或多近，永遠在鏡後 V～F 之間成正立縮小虛像！', 'At every distance, it forms an upright diminished virtual image between V and F!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('凸面鏡（f < 0）', 'Convex mirror (f < 0)'), x, 100, COL.yellow, 24);
    P(c, 1, 'f = −R ÷ 2 < 0', x, 162, COL.coral, 24, 'center', true);
    T(c, 1, '1/q = 1/f − 1/p < 0', x, 232, COL.white, 22, 'center', true);
    T(c, 1, L('q 必為負且 |q| < |f|', 'q < 0 and |q| < |f|'), x, 284, C.ray2, 21);
    P(c, fin(s, 4, 1.5, 0.5), L('永遠正立縮小虛像', 'Always upright virtual'), x, 356, C.img, 20);
    T(c, fin(s, 4, 2.8, 0.5), L('優點：收進更廣視野', 'Wide field of view'), x, 434, COL.dim, 21);
  }

  /* ═══════════ 第 5 步：大孔徑球面像差 vs 拋物面鏡 ═══════════ */
  function step5(c, s) {
    OL.panels(c, true);
    const vx = 548, R = 250, cx = vx - R, fx = vx - R / 2;
    const showPara = s.u >= 4.8;

    OL.axis(c, 42, 594, CY);

    if (!showPara) {
      OL.sphericalMirror(c, vx, CY, cx, 205);
      [-185, -135, -80, -32, 32, 80, 135, 185].forEach(dy => {
        const th = Math.asin(dy / R), mx = cx + R * Math.cos(th), my = CY + dy;
        const xCross = cx + R / (2 * Math.cos(th));
        const col = Math.abs(dy) > 100 ? COL.coral : C.ray2;
        OL.ray(c, 48, my, mx, my, { col: C.ray1, lw: 2.8, mid: false, pulse: s.u });
        const dx = xCross - mx, ddy = CY - my, len = Math.hypot(dx, ddy);
        OL.ray(c, mx, my, mx + (dx / len) * 290, my + (ddy / len) * 290, { col, lw: 2.8, mid: false });
      });
      OL.dot(c, fx, CY, COL.yellow, 'F(R/2)', 26);
      P(c, 1, L('邊緣光焦點偏近（球面像差）', 'Marginal rays focus closer'), 284, 86, COL.coral, 20);
    } else {
      /* 拋物面鏡 x = vx - y²/(4f)，精確聚於同一焦點 fx */
      const f = R / 2;
      c.save(); c.strokeStyle = COL.green; c.lineWidth = 4.4; c.beginPath();
      for (let dy = -200; dy <= 200; dy += 4) {
        const px = vx - (dy * dy) / (4 * f), py = CY + dy;
        if (dy === -200) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke(); c.restore();
      [-185, -135, -80, -32, 32, 80, 135, 185].forEach(dy => {
        const mx = vx - (dy * dy) / (4 * f), my = CY + dy;
        OL.ray(c, 48, my, mx, my, { col: C.ray1, lw: 2.8, mid: false, pulse: s.u });
        const dx = fx - mx, ddy = CY - my, len = Math.hypot(dx, ddy);
        OL.ray(c, mx, my, mx + (dx / len) * 280, my + (ddy / len) * 280, { col: COL.green, lw: 2.8, mid: false });
      });
      W5.glow(c, fx, CY, 26, COL.yellow, 0.85);
      OL.dot(c, fx, CY, COL.yellow, 'F', 26);
      P(c, 1, L('拋物面鏡：全部精準聚於一點 F！', 'Parabolic mirror: exact focus F!'), 284, 86, COL.green, 20);
    }

    OL.titles(c, s.u, [
      [-1, 4.6, L('為什麼前面一直強調「近軸」？因為球面鏡邊緣大角度時 cosθ < 1，焦點會偏近', 'Why paraxial? Far from the axis on a sphere, cosθ < 1 shifts the focus closer')],
      [4.8, 99, L('改成「拋物面鏡」後，不論離主軸多遠的平行光都能 100% 聚在同一焦點 F！', 'Switch to a parabolic mirror: parallel rays at ALL heights meet at one exact focus F!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('近軸限制與拋物面', 'Spherical aberration'), x, 100, COL.yellow, 24);
    T(c, 1, 'VF = R − R/(2 cosθ)', x, 160, COL.white, 21, 'center', true);
    T(c, 1, L('近軸 θ→0：VF = R/2', 'Near axis: VF = R/2'), x, 214, C.ray2, 21);
    T(c, 1, L('邊緣 θ 大：VF < R/2', 'Edge rays: VF < R/2'), x, 264, COL.coral, 21);
    P(c, fin(s, 5, 4.8, 0.5), L('拋物面鏡：零球面像差', 'Parabolic: zero blur'), x, 344, COL.green, 21);
    T(c, fin(s, 5, 5.4, 0.5), L('天文望遠鏡、車頭燈必用', 'Used in telescopes'), x, 424, COL.dim, 20);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('omirror', {
    canvas: 'cvs-omirror',
    steps: [9, 9, 10, 10, 10],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
