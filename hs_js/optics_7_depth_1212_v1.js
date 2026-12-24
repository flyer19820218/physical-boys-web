/* ==================================================================
   optics_7_depth_1212_v1.js ｜ optics_7 分頁 3「視深與實深：近軸近似下的定量公式」
   5 步：1 兩光找虛像　2 共用水平邊　3 小角度公式　4 魚看人與多層　5 斜看會更淺
   依賴：W5 → M3 → OR（optics_7_common）
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3 || !window.OR) return;
  const COL = W5.COL, ease = W5.ease, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = OR.L, T = M3.T, P = M3.P, fin = M3.fin, C = OR.C, PAN = OR.PAN, DEG = OR.DEG;

  const WY = 224, OX = 216, OY = 468, H_PX = OY - WY; /* 實深 244 px */
  const NW = 4 / 3;

  /* 單一水池視深幾何（第 1～3 步共用） */
  function drawPoolScene(c, s, th1Deg, showTriangles) {
    const th1 = th1Deg * DEG, th2 = Math.asin(NW * Math.sin(th1));
    const xBase = H_PX * Math.tan(th1), Px = OX + xBase;
    const hpPx = xBase / Math.tan(th2), Iy = WY + hpPx;

    /* 水層背景與水面 */
    c.save();
    c.beginPath(); W5.rr(c, PAN.dx0 + 2, WY, PAN.dx1 - PAN.dx0 - 4, PAN.y1 - WY - 2, 12); c.clip();
    c.fillStyle = C.water; c.fillRect(PAN.dx0, WY, PAN.dx1 - PAN.dx0, PAN.y1 - WY);
    c.restore();
    c.save(); c.strokeStyle = C.surf; c.lineWidth = 2.6;
    c.beginPath(); c.moveTo(PAN.dx0 + 12, WY); c.lineTo(PAN.dx1 - 12, WY); c.stroke(); c.restore();

    T(c, 1, L('空氣 n_觀 = 1', 'Air n_obs = 1'), PAN.dx1 - 18, WY - 22, COL.yellow, 21, 'right');
    T(c, 1, L('水 n_物 = 4/3', 'Water n_obj = 4/3'), PAN.dx1 - 18, WY + 28, C.ref, 21, 'right');

    /* 直角三角形淡填色（第 2 步強調） */
    if (showTriangles) {
      c.save();
      c.fillStyle = 'rgba(255,224,102,0.10)';
      c.beginPath(); c.moveTo(OX, WY); c.lineTo(Px, WY); c.lineTo(OX, OY); c.closePath(); c.fill();
      c.fillStyle = 'rgba(51,204,153,0.16)';
      c.beginPath(); c.moveTo(OX, WY); c.lineTo(Px, WY); c.lineTo(OX, Iy); c.closePath(); c.fill();
      c.restore();
      OR.rightAngle(c, OX, WY, 1, 0, 0, 1, 13, COL.white, 1);
    }

    /* P 點法線 */
    OR.normalLine(c, Px, WY - 96, Px, WY + 96, 0.72);

    /* 光線一：垂直出水（不偏折） */
    OR.ray(c, OX, OY, OX, WY - 115, { col: C.inc, lw: 3.6, pulse: s.u });

    /* 光線二：斜射到 P 再折射進空氣 */
    OR.ray(c, OX, OY, Px, WY, { col: C.inc, lw: 4.2, pulse: s.u });
    const ux2 = Math.sin(th2), uy2 = -Math.cos(th2);
    const airLen = 122;
    const Ex = Px + ux2 * airLen, Ey = WY + uy2 * airLen;
    OR.ray(c, Px, WY, Ex, Ey, { col: C.ref, lw: 4.2, pulse: s.u });

    /* 眼睛（朝向光線來源方向） */
    OR.eye(c, Ex + ux2 * 10, Ey + uy2 * 10, Math.atan2(-uy2, -ux2), 1, 1.05);

    /* 反向延長虛線交於虛像 I */
    c.save();
    c.strokeStyle = C.aux; c.lineWidth = 3.2; c.setLineDash([7, 6]);
    c.beginPath(); c.moveTo(Px, WY); c.lineTo(OX, Iy); c.stroke();
    c.restore();

    /* 實物 O 與虛像 I */
    W5.glow(c, OX, OY, 22, COL.yellow, 0.55);
    c.save();
    c.fillStyle = COL.yellow; c.beginPath(); c.arc(OX, OY, 8, 0, TAU); c.fill();
    c.fillStyle = C.aux; c.beginPath(); c.arc(OX, Iy, 8, 0, TAU); c.fill();
    c.lineWidth = 2.5; c.strokeStyle = COL.white; c.stroke();
    c.restore();

    T(c, 1, L('實物 O', 'Object O'), OX + 18, OY, COL.yellow, 22, 'left');
    T(c, 1, L('虛像 I', 'Image I'), OX + 18, Iy + 2, C.aux, 22, 'left');

    /* 左側實深 h 與視深 h' 尺寸線 */
    OR.dimLine(c, 68, WY, 68, OY, COL.yellow, 'h', { off: -18, size: 24 });
    OR.dimLine(c, 128, WY, 128, Iy, C.aux, "h'", { off: -20, size: 24 });

    if (showTriangles) {
      /* 水面共用水平邊 x */
      c.save(); c.strokeStyle = COL.coral; c.lineWidth = 5;
      c.beginPath(); c.moveTo(OX, WY); c.lineTo(Px, WY); c.stroke(); c.restore();
      T(c, 1, 'x', (OX + Px) / 2, WY - 20, COL.coral, 24, 'center', true);
      T(c, 1, 'M', OX - 18, WY - 16, COL.white, 21, 'center', true);
      T(c, 1, 'P', Px + 16, WY + 20, COL.white, 21, 'center', true);
      OR.angleArc(c, OX, OY, 58, -Math.PI / 2, -Math.PI / 2 + th1, C.inc, 'θ₁', { rLab: 78 });
      OR.angleArc(c, OX, Iy, 48, -Math.PI / 2, -Math.PI / 2 + th2, C.aux, 'θ₂', { rLab: 68 });
    } else {
      OR.angleArc(c, Px, WY, 48, Math.PI / 2, Math.PI / 2 + th1, C.inc, 'θ₁', { rLab: 68 });
      OR.angleArc(c, Px, WY, 52, -Math.PI / 2, -Math.PI / 2 + th2, C.ref, 'θ₂', { rLab: 72 });
    }

    return { th1, th2, hpRatio: hpPx / H_PX };
  }

  /* ═══════════ 第 1 步：兩光找虛像 ═══════════ */
  function step1(c, s) {
    OR.panels(c, true);
    drawPoolScene(c, s, 25, false);

    OR.titles(c, s.u, [
      [-1, 3.8, L('水底硬幣 O 發出的光出水面時偏離法線（θ₂ > θ₁，角度放大示意）', 'Rays from coin O bend away from normal leaving water (angles exaggerated)')],
      [4.0, 99, L('人眼以為光走直線：往回延伸交在較淺的虛像 I（視深 h\' < h）', 'The eye traces rays straight back to a shallower virtual image I (h\' < h)'), C.aux]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('為什麼看水底變淺？', 'Why shallower?'), x, 100, COL.yellow, 24);
    T(c, fin(s, 1, 0.6, 0.5), L('水 → 空氣（波速變快）', 'Water → Air (faster)'), x, 162, C.ref, 22);
    T(c, fin(s, 1, 1.6, 0.5), L('θ₂ > θ₁（偏離法線）', 'θ₂ > θ₁ (bends out)'), x, 214, COL.white, 22);
    T(c, fin(s, 1, 2.8, 0.5), L('兩道折射光反向延長', 'Extend rays backward'), x, 278, C.aux, 22);
    T(c, fin(s, 1, 3.6, 0.5), L('交會於正上方虛像 I', 'Meet at virtual image I'), x, 326, C.aux, 22);
    P(c, fin(s, 1, 4.6, 0.5), L('視深 h\' < 實深 h', 'Apparent h\' < real h'), x, 404, COL.yellow, 23);
  }

  /* ═══════════ 第 2 步：共用水平邊 x ═══════════ */
  function step2(c, s) {
    OR.panels(c, true);
    drawPoolScene(c, s, 26, true);

    OR.titles(c, s.u, [
      [-1, 3.8, L('抓出直角三角形 △OMP 與 △IMP：兩者共用同一段水面寬度 x', 'Right triangles △OMP and △IMP share the same horizontal segment x')],
      [4.0, 99, L('用正切函數消掉 x：視深與實深的比值剛好等於 tanθ₁ ÷ tanθ₂！', 'Eliminate x using tangents: h\' ÷ h equals tanθ₁ ÷ tanθ₂!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('幾何正切關係', 'Tangent geometry'), x, 100, COL.yellow, 24);
    T(c, fin(s, 2, 0.6, 0.5), L('實物大直角 △OMP：', 'Object triangle △OMP:'), x, 158, COL.dim, 21);
    T(c, fin(s, 2, 1.2, 0.5), 'tanθ₁ = x ÷ h', x, 202, COL.yellow, 24, 'center', true);
    T(c, fin(s, 2, 2.4, 0.5), L('虛像小直角 △IMP：', 'Image triangle △IMP:'), x, 264, COL.dim, 21);
    T(c, fin(s, 2, 3.0, 0.5), 'tanθ₂ = x ÷ h\'', x, 308, C.aux, 24, 'center', true);
    P(c, fin(s, 2, 4.2, 0.5), 'h\' ÷ h = tanθ₁ ÷ tanθ₂', x, 388, COL.white, 22, 'center', true);
    T(c, fin(s, 2, 5.2, 0.5), L('下一步：正上方小角度！', 'Next: small angles!'), x, 462, C.ref, 22);
  }

  /* ═══════════ 第 3 步：小角度近軸公式 ═══════════ */
  function step3(c, s) {
    OR.panels(c, true);
    /* 入射角由 26° 連續收斂到正上方近軸 7° */
    const k = ease(OR.seg(s.u, 0.6, 3.8));
    const th1Deg = lerp(26, 7, k);
    const r = drawPoolScene(c, s, th1Deg, false);

    OR.titles(c, s.u, [
      [-1, 3.8, L('眼睛移到正上方往下看：進瞳孔的光線角度 θ 非常小，tanθ ≈ sinθ', 'Looking nearly straight down: pupil rays have tiny θ, so tanθ ≈ sinθ')],
      [4.0, 99, L('代回司乃耳定律：h\' ÷ h ＝ n_觀 ÷ n_物（看水底剛好變 3/4 深）！', 'By Snell\'s law: h\' ÷ h = n_obs ÷ n_obj (3/4 of real depth in water)!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('近軸小角度近似', 'Small-angle formula'), x, 98, COL.yellow, 24);
    T(c, 1, 'θ₁ = ' + th1Deg.toFixed(0) + '° → h\'/h = ' + r.hpRatio.toFixed(2), x, 152, C.ref, 22, 'center', true);
    T(c, fin(s, 3, 1.4, 0.5), L('當 θ → 0°：tanθ ≈ sinθ', 'As θ → 0°: tanθ ≈ sinθ'), x, 208, COL.white, 22);
    T(c, fin(s, 3, 2.8, 0.5), 'h\'/h ≈ sinθ₁/sinθ₂', x, 260, COL.white, 23, 'center', true);
    P(c, fin(s, 3, 3.9, 0.5), L('h\' = h × (n_觀 ÷ n_物)', 'h\' = h × (n_obs / n_obj)'), x, 330, COL.yellow, 21);
    P(c, fin(s, 3, 5.0, 0.5), L('水 n=4/3 → h\' = 0.75 h', 'Water: h\' = 0.75 h'), x, 398, C.aux, 22);
    T(c, fin(s, 3, 6.0, 0.5), L('觀察者 n 永遠放分子！', 'Observer n goes on top!'), x, 466, COL.coral, 21);
  }

  /* ═══════════ 第 4 步：魚看岸上（變高）與雙層液體疊加 ═══════════ */
  function step4(c, s) {
    OR.panels(c, true);
    const midX = 319;
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.20)'; c.lineWidth = 2; c.setLineDash([6, 6]);
    c.beginPath(); c.moveTo(midX, PAN.y0 + 12); c.lineTo(midX, PAN.y1 - 12); c.stroke(); c.restore();

    /* 左半：魚在水中看岸上燈（h' = 4/3 h 變高！） */
    const wy1 = 336, lx = 132, hAir = 114, ly = wy1 - hAir, iy1 = wy1 - hAir * (4 / 3);
    c.fillStyle = C.water; c.fillRect(PAN.dx0 + 4, wy1, midX - PAN.dx0 - 8, PAN.y1 - wy1 - 4);
    c.strokeStyle = C.surf; c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(PAN.dx0 + 12, wy1); c.lineTo(midX - 12, wy1); c.stroke();

    const px1 = lx + 48, thAir = Math.atan2(48, hAir), thWat = Math.asin(Math.sin(thAir) / NW);
    OR.ray(c, lx, ly, lx, PAN.y1 - 36, { col: C.inc, lw: 3.2, pulse: s.u });
    OR.ray(c, lx, ly, px1, wy1, { col: C.inc, lw: 3.8, pulse: s.u });
    const fx = px1 + Math.sin(thWat) * 125, fy = wy1 + Math.cos(thWat) * 125;
    OR.ray(c, px1, wy1, fx, fy, { col: C.ref, lw: 3.8, pulse: s.u });
    OR.eye(c, fx + 4, fy + 10, Math.atan2(wy1 - fy, px1 - fx), 1, 0.9);
    c.save(); c.strokeStyle = C.aux; c.lineWidth = 2.8; c.setLineDash([6, 5]);
    c.beginPath(); c.moveTo(px1, wy1); c.lineTo(lx, iy1); c.stroke(); c.restore();

    c.fillStyle = COL.yellow; c.beginPath(); c.arc(lx, ly, 7, 0, TAU); c.fill();
    c.fillStyle = C.aux; c.beginPath(); c.arc(lx, iy1, 7, 0, TAU); c.fill();
    OR.dimLine(c, 58, wy1, 58, ly, COL.yellow, 'h', { off: -14, size: 21 });
    OR.dimLine(c, 92, wy1, 92, iy1, C.aux, '4h/3', { off: -22, size: 20 });
    T(c, 1, L('魚看岸上：變高', 'Fish view: taller'), (PAN.dx0 + midX) / 2, 92, COL.yellow, 22);
    T(c, 1, L('魚 n_觀 = 4/3', 'Fish n = 4/3'), midX - 16, PAN.y1 - 24, C.ref, 20, 'right');

    /* 右半：雙層透明介質（油 n₁=1.5 + 水 n₂=4/3） */
    const yOil = 230, yMid = 344, yBot = 472, cx2 = 468;
    c.fillStyle = 'rgba(255,204,102,0.20)'; c.fillRect(midX + 6, yOil, PAN.dx1 - midX - 10, yMid - yOil);
    c.fillStyle = C.water; c.fillRect(midX + 6, yMid, PAN.dx1 - midX - 10, yBot - yMid);
    c.strokeStyle = C.surf; c.lineWidth = 2.2;
    [yOil, yMid, yBot].forEach(yy => { c.beginPath(); c.moveTo(midX + 12, yy); c.lineTo(PAN.dx1 - 12, yy); c.stroke(); });

    const h1 = yMid - yOil, h2 = yBot - yMid;
    const hpTotal = h1 / 1.5 + h2 / (4 / 3), iy2 = yOil + hpTotal;
    OR.ray(c, cx2, yBot, cx2, 134, { col: C.inc, lw: 3.4, pulse: s.u });
    OR.eye(c, cx2, 118, Math.PI / 2, 1, 0.95);
    c.fillStyle = COL.yellow; c.beginPath(); c.arc(cx2, yBot, 7.5, 0, TAU); c.fill();
    c.fillStyle = C.aux; c.beginPath(); c.arc(cx2, iy2, 7.5, 0, TAU); c.fill();

    T(c, 1, L('雙層介質正視', 'Stacked layers'), (midX + PAN.dx1) / 2, 92, COL.yellow, 22);
    T(c, 1, L('油 n₁=1.5', 'Oil 1.5'), PAN.dx1 - 14, (yOil + yMid) / 2, COL.yellow, 20, 'right');
    T(c, 1, L('水 n₂=4/3', 'Water 4/3'), PAN.dx1 - 14, (yMid + yBot) / 2, C.ref, 20, 'right');
    OR.dimLine(c, midX + 38, yOil, midX + 38, iy2, C.aux, "h'", { off: -16, size: 22 });
    T(c, 1, L('像 I', 'Image'), cx2 + 16, iy2, C.aux, 21, 'left');

    OR.titles(c, s.u, [
      [-1, 4.2, L('左圖：魚在水中（n_觀＝4/3）看岸上（n_物＝1），視高變成 4/3 倍！', 'Left: fish in water (n_obs = 4/3) sees air objects at 4/3 height!')],
      [4.4, 99, L('右圖：空氣中正視多層介質，總視深直接把每層 hᵢ ÷ nᵢ 加起來', 'Right: viewing stacked layers from air, add each layer hᵢ ÷ nᵢ'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('公式通用檢驗', 'General applications'), x, 98, COL.yellow, 24);
    T(c, fin(s, 4, 0.5, 0.5), L('① 水中看岸上：', '1. Water into air:'), x, 156, C.ref, 22);
    P(c, fin(s, 4, 1.1, 0.5), 'h\' = h × (4/3 ÷ 1) > h', x, 206, COL.yellow, 21, 'center', true);
    T(c, fin(s, 4, 2.8, 0.5), L('② 空氣看多層液體：', '2. Stacked layers:'), x, 278, C.aux, 22);
    P(c, fin(s, 4, 3.6, 0.5), 'h\' = h₁/n₁ + h₂/n₂', x, 330, C.aux, 23, 'center', true);
    T(c, fin(s, 4, 4.8, 0.5), L('③ 厚 d 玻璃板拉近量：', '3. Slab apparent shift:'), x, 404, COL.dim, 21);
    T(c, fin(s, 4, 5.4, 0.5), 'Δh = d (1 − 1/n)', x, 452, COL.white, 23, 'center', true);
  }

  /* ═══════════ 第 5 步：斜看水底會比 h/n 更淺（進階焦散軌跡） ═══════════ */
  function step5(c, s) {
    OR.panels(c, true);
    const ox = 152, oy = 468, wy = 228, h = oy - wy;
    c.save();
    c.beginPath(); W5.rr(c, PAN.dx0 + 2, wy, PAN.dx1 - PAN.dx0 - 4, PAN.y1 - wy - 2, 12); c.clip();
    c.fillStyle = C.water; c.fillRect(PAN.dx0, wy, PAN.dx1 - PAN.dx0, PAN.y1 - wy);
    c.restore();
    c.strokeStyle = C.surf; c.lineWidth = 2.5;
    c.beginPath(); c.moveTo(PAN.dx0 + 12, wy); c.lineTo(PAN.dx1 - 12, wy); c.stroke();

    /* 正上方基準視深虛線 y = wy + 3h/4 */
    const yParax = wy + h / NW;
    c.save(); c.strokeStyle = 'rgba(255,224,102,0.42)'; c.lineWidth = 2; c.setLineDash([6, 6]);
    c.beginPath(); c.moveTo(PAN.dx0 + 20, yParax); c.lineTo(PAN.dx1 - 20, yParax); c.stroke(); c.restore();
    T(c, 1, L('正視 h/n = 0.75 h', 'Normal view 0.75 h'), PAN.dx1 - 18, yParax + 22, COL.yellow, 20, 'right');

    /* 焦散虛像軌跡曲線：x_I = h tan³θ₁ (n²−1)/... 精確公式：
       y_I(θ₁) = wy + (h / n) (cosθ₂ / cosθ₁)³，x_I(θ₁) = ox + h tanθ₁ − (y_I − wy) tanθ₂ */
    function caustic(th1) {
      const th2 = Math.asin(NW * Math.sin(th1));
      const hp = (h / NW) * Math.pow(Math.cos(th2) / Math.cos(th1), 3);
      const px = ox + h * Math.tan(th1);
      return { ix: px - hp * Math.tan(th2), iy: wy + hp, px, th2, hpRatio: hp / h };
    }

    c.save(); c.strokeStyle = 'rgba(51,204,153,0.55)'; c.lineWidth = 3; c.setLineDash([5, 5]);
    c.beginPath();
    for (let deg = 1; deg <= 43; deg++) {
      const q = caustic(deg * DEG);
      if (deg === 1) c.moveTo(q.ix, q.iy); else c.lineTo(q.ix, q.iy);
    }
    c.stroke(); c.restore();

    /* 視線由近軸 6° 平滑掃到大角度 41° */
    const k = ease(OR.seg(s.u, 0.7, 5.4));
    const th1 = lerp(6, 41, k) * DEG;
    const q = caustic(th1);

    /* 畫進入瞳孔的窄光束（兩條相近光線交於焦散像點 q.ix, q.iy） */
    [-1.4, 1.4].forEach(dDeg => {
      const a1 = Math.max(0.02, th1 + dDeg * DEG), a2 = Math.asin(Math.min(0.995, NW * Math.sin(a1)));
      const px = ox + h * Math.tan(a1);
      OR.ray(c, ox, oy, px, wy, { col: C.inc, lw: 3, mid: false, pulse: s.u });
      OR.ray(c, px, wy, px + Math.sin(a2) * 118, wy - Math.cos(a2) * 118, { col: C.ref, lw: 3, mid: dDeg > 0 ? 0.55 : false, pulse: s.u });
      c.save(); c.strokeStyle = 'rgba(51,204,153,0.65)'; c.lineWidth = 2.2; c.setLineDash([6, 5]);
      c.beginPath(); c.moveTo(px, wy); c.lineTo(q.ix, q.iy); c.stroke(); c.restore();
    });

    const ex = q.px + Math.sin(q.th2) * 124, ey = wy - Math.cos(q.th2) * 124;
    OR.eye(c, ex, ey, Math.atan2(wy - ey, q.px - ex), 1, 1.05);

    c.fillStyle = COL.yellow; c.beginPath(); c.arc(ox, oy, 8, 0, TAU); c.fill();
    c.fillStyle = C.aux; c.beginPath(); c.arc(q.ix, q.iy, 8, 0, TAU); c.fill();
    T(c, 1, L('實物 O', 'Object O'), ox + 16, oy, COL.yellow, 22, 'left');
    T(c, 1, L('斜看虛像 I', 'Oblique image I'), q.ix + 16, q.iy - 12, C.aux, 22, 'left');

    OR.titles(c, s.u, [
      [-1, 3.8, L('如果人不是站在正上方，而是往旁邊退開、斜斜看向水底……', 'Step back and view the underwater object at a large oblique angle:')],
      [4.0, 99, L('角度愈斜，tanθ 與 sinθ 差愈多，虛像會沿綠虛線一路浮得更淺！', 'At steeper angles tanθ ≠ sinθ, raising the virtual image even shallower!'), COL.yellow]
    ]);

    const x = PAN.pcx;
    T(c, 1, L('斜看時的真實變化', 'Oblique viewing'), x, 100, COL.yellow, 24);
    T(c, 1, L('視線角 θ₂ = ', 'Angle θ₂ = ') + (q.th2 * OR.RAD).toFixed(0) + '°', x, 162, C.ref, 23, 'center', true);
    P(c, 1, 'h\' = ' + q.hpRatio.toFixed(2) + ' h', x, 224, C.aux, 25, 'center', true);
    T(c, fin(s, 5, 2.0, 0.5), L('正上方看：0.75 h', 'Straight down: 0.75 h'), x, 298, COL.yellow, 22);
    T(c, fin(s, 5, 3.8, 0.5), L('斜看：< 0.75 h（更淺）', 'Oblique: < 0.75 h'), x, 348, C.aux, 21);
    T(c, fin(s, 5, 4.8, 0.5), L('考題用「h\' = h/n」時', 'h\' = h/n holds only'), x, 418, COL.dim, 21);
    T(c, fin(s, 5, 5.2, 0.5), L('必有正上方觀察前提！', 'for near-normal view!'), x, 460, COL.coral, 21);
  }

  const STEPS = [null, step1, step2, step3, step4, step5];
  W5.register('odepth', {
    canvas: 'cvs-odepth',
    steps: [9, 9, 10, 10, 10],
    draw(c, s) { STEPS[s.n](c, s); }
  });
})();
