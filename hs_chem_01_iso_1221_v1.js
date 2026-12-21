/* hs_chem_01 Animation 4: 核素符號、同位素、質譜儀與平均原子量 (cvs-iso, 960 × 540) */
(() => {
  'use strict';
  const {
    w, d, b, y, o, g,
    clamp, num, phase, lerp, rgba,
    fitText, line, vec, dot, circ, ball, axes, box, board, mount
  } = window.C01;

  const ease = v => {
    v = clamp(v);
    return v * v * (3 - 2 * v);
  };

  function glow(c, x, z, r, col, a = 0.42) {
    if (a <= 0.005 || r <= 0) return;
    c.save();
    const gr = c.createRadialGradient(x, z, 0, x, z, r);
    gr.addColorStop(0, rgba(col, a));
    gr.addColorStop(1, rgba(col, 0));
    c.fillStyle = gr;
    c.beginPath();
    c.arc(x, z, r, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }

  /* 繪製垂直紙面向內的磁場記號 ⊗（純幾何，不與文字碰撞） */
  function bCross(c, x, z, r, col, alpha) {
    if (alpha <= 0.01) return;
    const s = r * 0.64;
    const cc = rgba(col, alpha);
    circ(c, x, z, r, cc, 1.8);
    line(c, x - s, z - s, x + s, z + s, cc, 1.8);
    line(c, x - s, z + s, x + s, z - s, cc, 1.8);
  }

  /* 繪製碳原子核（6 p⁺ 珊瑚橘 + 6 n 粉筆白 + extraN 顆額外亮黃中子） */
  function drawCarbonNucleus(c, cx, cz, scale, extraN = 0, qExtra = 1) {
    circ(c, cx, cz, 26 * scale, rgba(o, 0.52), 1.8, false, rgba(o, 0.13));
    const core = [
      [8, 0, o], [0, 8, w], [-8, 0, o], [0, -8, w],
      [17.5, 4, o], [11, 14.5, w], [-3, 18, o], [-15.5, 9.5, w],
      [-17.5, -4.5, o], [-10.5, -15, w], [3.5, -18, o], [15.5, -9.5, w]
    ];
    core.forEach(([dx, dz, col]) => {
      ball(c, cx + dx * scale, cz + dz * scale, 5.8 * scale, col);
    });

    if (extraN >= 1 && qExtra > 0.02) {
      const ex1 = cx + 6 * scale;
      const ez1 = cz - 2 * scale;
      glow(c, ex1, ez1, 16 * scale, y, 0.65 * qExtra);
      ball(c, ex1, ez1, 6.4 * scale * qExtra, y);
    }
    if (extraN >= 2 && qExtra > 0.02) {
      const ex2 = cx - 7 * scale;
      const ez2 = cz + 5 * scale;
      glow(c, ex2, ez2, 16 * scale, y, 0.65 * qExtra);
      ball(c, ex2, ez2, 6.4 * scale * qExtra, y);
    }
  }

  mount('iso', (c, {n, p}) => {
    /* ==================== STEP 1: 核素符號 ᴬ_Z X 與核子數 ==================== */
    if (n === 1) {
      const row = board(
        c,
        tr('步驟 1｜核素符號與原子內部粒子數', 'Step 1 | Nuclide Notation & Subatomic Counts'),
        tr('質量數 A = 質子數 Z + 中子數 N；電中性原子：電子數 e⁻ = Z', 'Mass Number A = Protons Z + Neutrons N; Neutral Atom: e⁻ = Z')
      );

      const qZ = ease(phase(p, 0.04, 0.38));
      const qA = ease(phase(p, 0.28, 0.64));
      const qE = ease(phase(p, 0.54, 0.88));
      const qEq = ease(phase(p, 0.66, 0.96));

      /* 頂部左右標題 */
      fitText(c, tr('核素符號', 'Nuclide Symbol'), 121, 112, 22, y, 184);
      fitText(c, tr('碳-12 中性原子', 'Carbon-12 Atom'), 452, 112, 22, b, 214);

      /* 左側大核素符號卡 ¹²₆C */
      box(c, 46, 134, 150, 196, rgba(y, 0.5), '#13352e', 12, 2.2);
      glow(c, 86, 178, 28, y, 0.22 + 0.26 * qA);
      glow(c, 86, 282, 26, o, 0.22 + 0.26 * qZ);
      fitText(c, '12', 86, 178, 36, y, 64);
      fitText(c, '6', 86, 282, 36, o, 64);
      fitText(c, 'C', 148, 232, 68, w, 78);

      /* 右側波耳式碳-12 原子模型（6 p⁺, 6 n, 6 e⁻） */
      const ax = 452, az = 232;
      const r1 = 56, r2 = 90;
      circ(c, ax, az, r2, rgba(b, 0.45), 1.8, true, rgba(b, 0.03));
      circ(c, ax, az, r1, rgba(b, 0.38), 1.6, true);

      drawCarbonNucleus(c, ax, az, 1, 0, 0);

      /* 內層 K 殼層 2 顆電子 + 外層 L 殼層 4 顆電子繞行 */
      for (let i = 0; i < 2; i++) {
        const ang = i * Math.PI + p * Math.PI * 2.4 + 0.4;
        const ex = ax + Math.cos(ang) * r1;
        const ez = az + Math.sin(ang) * r1;
        glow(c, ex, ez, 12, b, 0.4);
        ball(c, ex, ez, 6, b);
      }
      for (let i = 0; i < 4; i++) {
        const ang = (i * Math.PI) / 2 - p * Math.PI * 1.6 + 0.35;
        const ex = ax + Math.cos(ang) * r2;
        const ez = az + Math.sin(ang) * r2;
        glow(c, ex, ez, 13, b, 0.45);
        ball(c, ex, ez, 6.4, b);
      }

      /* 動態引出箭頭 1：左上質量數 A = 12 → 原子核全體核子 */
      if (qA > 0.02) {
        const xEnd = lerp(198, 422, qA);
        const zEnd = lerp(178, 218, qA);
        vec(c, 198, 178, xEnd, zEnd, y, 3.2);
        if (qA > 0.25) {
          c.save();
          c.globalAlpha = clamp((qA - 0.25) / 0.5);
          fitText(c, tr('質量數 A=12', 'Mass A = 12'), 278, 154, 22, y, 154);
          c.restore();
        }
      }

      /* 動態引出箭頭 2：左下原子序 Z = 6 → 核內質子 p⁺ */
      if (qZ > 0.02) {
        const xEnd = lerp(198, 422, qZ);
        const zEnd = lerp(268, 244, qZ);
        vec(c, 198, 268, xEnd, zEnd, o, 3.2);
        if (qZ > 0.25) {
          c.save();
          c.globalAlpha = clamp((qZ - 0.25) / 0.5);
          fitText(c, tr('質子數 Z=6', 'Protons Z=6'), 278, 228, 22, o, 154);
          c.restore();
        }
      }

      /* 動態引出箭頭 3：電中性 Z = 6 → 核外電子 6 e⁻ */
      if (qE > 0.02) {
        const xEnd = lerp(198, 368, qE);
        const zEnd = lerp(298, 274, qE);
        vec(c, 198, 298, xEnd, zEnd, b, 3.2);
        if (qE > 0.25) {
          c.save();
          c.globalAlpha = clamp((qE - 0.25) / 0.5);
          fitText(c, tr('電子 e⁻ = 6', 'Outer 6 e⁻'), 278, 324, 22, b, 154);
          c.restore();
        }
      }

      /* 粒子數圖例列（z = 364，靠左對齊圓球右側零碰撞） */
      ball(c, 64, 364, 6.8, o);
      fitText(c, tr('質子 6 p⁺', '6 Protons'), 78, 364, 22, o, 148, 'left');

      ball(c, 240, 364, 6.8, w);
      fitText(c, tr('中子 6 n', '6 Neutrons'), 254, 364, 22, w, 148, 'left');

      ball(c, 414, 364, 6.8, b);
      fitText(c, tr('電子 6 e⁻', '6 Electrons'), 428, 364, 22, b, 148, 'left');

      /* 底部核子數公式框 */
      box(c, 46, 394, 520, 46, rgba(g, 0.42 + 0.5 * qEq), '#13352e', 10, 2.2);
      fitText(
        c,
        tr('核子數：A = Z + N ⇒ 12 = 6 p⁺ + 6 n', 'Nucleons: A = Z + N ⇒ 12 = 6 p⁺ + 6 n'),
        306, 417, 22, y, 500
      );

      row(0, tr('左下 Z：原子序 = 質子數 p⁺', 'Bottom-left Z: Protons p⁺'), o);
      row(1, tr('質子數 Z 決定元素種類！', 'Z defines the element!'), o);
      row(2, tr('左上 A：質量數 = p⁺ + n', 'Top-left A: Mass = p⁺ + n'), y);
      row(3, tr('中子數 N = A − Z', 'Neutrons N = A − Z'), w);
      row(4, tr('電中性原子：電子數 e⁻ = Z', 'Neutral atom: e⁻ = Z'), b);
      row(5, tr('例 ¹²₆C：6 p⁺、6 n、6 e⁻', 'Ex ¹²₆C: 6 p⁺, 6 n, 6 e⁻'), g);
      return;
    }

    /* ==================== STEP 2: 同位素比較（¹²C、¹³C、¹⁴C） ==================== */
    if (n === 2) {
      const row = board(
        c,
        tr('步驟 2｜同位素比較：¹²C、¹³C 與放射性 ¹⁴C', 'Step 2 | Comparing Carbon Isotopes: ¹²C, ¹³C, ¹⁴C'),
        tr('同位素：質子數 Z 相同、中子數 N 不同 ⇒ 化性相同，物性略異', 'Isotopes: Same Z, different N ⇒ Same chemistry, different mass')
      );

      const q1 = ease(phase(p, 0.00, 0.30));
      const q2 = ease(phase(p, 0.24, 0.56));
      const q3 = ease(phase(p, 0.48, 0.80));
      const qSum = ease(phase(p, 0.68, 0.96));

      const cards = [
        {
          x: 44, q: q1, sym: '¹²₆C', col: g, extra: 0,
          nTxt: tr('中子：6 n', 'Neutrons: 6'), nCol: w,
          tag: tr('穩定 98.9%', '98.9% Nat.'), radio: false
        },
        {
          x: 222, q: q2, sym: '¹³₆C', col: y, extra: 1,
          nTxt: tr('中子：7 n', 'Neutrons: 7'), nCol: y,
          tag: tr('穩定 1.1%', '1.1% Nat.'), radio: false
        },
        {
          x: 400, q: q3, sym: '¹⁴₆C', col: o, extra: 2,
          nTxt: tr('中子：8 n', 'Neutrons: 8'), nCol: y,
          tag: tr('放射性 β⁻', 'β⁻ Decay'), radio: true
        }
      ];

      cards.forEach((item, idx) => {
        if (item.q <= 0.01) return;
        c.save();
        c.globalAlpha = item.q;
        const dz = (1 - item.q) * 12;
        const cx = item.x + 83;
        const cz = 206 + dz;

        box(c, item.x, 100 + dz, 166, 286, rgba(item.col, 0.52), '#13352e', 10, 2.2);
        fitText(c, item.sym, cx, 126 + dz, 26, item.col, 140);

        /* 放射性 ¹⁴C 衰變脈衝波紋 */
        if (item.radio) {
          const wave = (p * 2.2) % 1;
          circ(c, cx, cz, 24 + 26 * wave, rgba(o, 0.58 * (1 - wave)), 2);
        }

        /* 完全相同的 6 e⁻ 外圍電子殼層（化性相同） */
        const rOrb = 50;
        circ(c, cx, cz, rOrb, rgba(b, 0.48), 1.7, true, rgba(b, 0.04));
        for (let k = 0; k < 6; k++) {
          const ang = (k * Math.PI) / 3 + p * Math.PI * 1.8 + idx * 0.2;
          dot(c, cx + Math.cos(ang) * rOrb, cz + Math.sin(ang) * rOrb, b, 4.2);
        }

        /* 原子核（額外中子發亮黃光） */
        drawCarbonNucleus(c, cx, cz, 0.86, item.extra, item.q);

        /* 粒子數與穩定性標籤 */
        fitText(c, '6 p⁺ , 6 e⁻', cx, 284 + dz, 22, b, 148);
        fitText(c, item.nTxt, cx, 318 + dz, 22, item.nCol, 148);

        box(c, item.x + 8, 340 + dz, 150, 34, rgba(item.col, 0.55), rgba(item.col, 0.14), 7, 1.6);
        fitText(c, item.tag, cx, 357 + dz, 22, item.col, 144);
        c.restore();
      });

      /* 底部比較結論橫列 */
      box(c, 44, 398, 522, 44, rgba(g, 0.42 + 0.5 * qSum), '#13352e', 10, 2.2);
      fitText(
        c,
        tr('同 Z=6 → 化性相同 ｜ 異 N=6,7,8 → 質量不同', 'Same Z=6: Same Chem | Diff N: Diff Mass'),
        305, 420, 22, g, 504
      );

      row(0, tr('同位素：同 Z、不同 N', 'Isotopes: Same Z, diff N'), y);
      row(1, tr('電子數皆為 6 e⁻ → 化性相同', 'All have 6 e⁻ → Same chem'), b);
      row(2, tr('中子數不同 → 質量與物性異', 'Diff neutrons → Diff mass'), w);
      row(3, tr('穩定：¹²C 98.9%、¹³C 1.1%', '¹²C (98.9%), ¹³C (1.1%)'), g);
      row(4, tr('¹⁴C 放射性（半衰期 5730 年）', '¹⁴C radioactive (5730 yr)'), o);
      row(5, tr('應用：古物碳-14 定年法', 'Used in ¹⁴C radiodating'), y);
      return;
    }

    /* ==================== STEP 3: 質譜儀分離原理 ==================== */
    if (n === 3) {
      const row = board(
        c,
        tr('步驟 3｜質譜儀原理：磁場偏轉分離同位素', 'Step 3 | Mass Spectrometer: Magnetic Isotope Separation'),
        tr('qV = ½mv² 且 qvB = mv²/r  ⇒  r = (1/B)√(2mV/q)  ⇒  r ∝ √m', 'qV = ½mv² & qvB = mv²/r  ⇒  r = (1/B)√(2mV/q)  ⇒  r ∝ √m')
      );

      const qInj = ease(phase(p, 0.00, 0.24));
      const qArc = ease(phase(p, 0.20, 0.78));
      const qHit = ease(phase(p, 0.72, 0.96));

      /* 上方區域標示 */
      fitText(c, tr('游離室', 'Ion Source'), 86, 108, 22, y, 132);
      fitText(c, 'V', 166, 108, 22, o, 36);
      fitText(c, tr('均勻磁場 ⊗ B', 'Uniform Field ⊗ B'), 370, 108, 22, y, 250);

      /* 左側游離室與加速狹縫極板 (V) */
      box(c, 44, 130, 80, 52, rgba(y, 0.58), '#13352e', 8, 2);
      fitText(c, 'Cl⁺', 84, 156, 24, y, 64);

      box(c, 142, 128, 7, 20, o, rgba(o, 0.65), 2, 1.8);
      box(c, 142, 164, 7, 20, o, rgba(o, 0.65), 2, 1.8);
      box(c, 172, 128, 7, 20, b, rgba(b, 0.65), 2, 1.8);
      box(c, 172, 164, 7, 20, b, rgba(b, 0.65), 2, 1.8);

      /* 中央均勻磁場區 ⊗ B */
      box(c, 198, 132, 344, 232, rgba(y, 0.42), rgba(b, 0.04), 10, 2);
      [
        [236, 214], [236, 260],
        [314, 222], [504, 162],
        [504, 254], [504, 322]
      ].forEach(([bx, bz]) => bCross(c, bx, bz, 8.5, y, 0.36));

      /* 右下偵測器板 */
      fitText(c, tr('偵測器', 'Detector'), 280, 373, 22, g, 108);
      box(c, 344, 364, 198, 16, rgba(w, 0.6), '#13352e', 5, 2);
      box(c, 394, 363, 24, 18, b, rgba(b, 0.25 + 0.45 * qHit), 3, 1.8);
      box(c, 469, 363, 24, 18, o, rgba(o, 0.25 + 0.45 * qHit), 3, 1.8);

      /* 入射混合離子束 Cl⁺（x = 124 → 198, z = 156） */
      if (qInj > 0.01) {
        const xInj = lerp(124, 198, qInj);
        line(c, 124, 156, xInj, 156, rgba(y, 0.34), 8);
        line(c, 124, 156, xInj, 156, y, 3.4);
      }

      /* 兩條精確圓弧軌跡：起點 (198, 156)，終點落於 z = 364
         ³⁵Cl⁺：r₁ = 208 (θ₁ = π/2 = 1.5708 rad, 落點 x₁ = 406)
         ³⁷Cl⁺：r₂ = 296 (θ₂ = acos(1 - 208/296) = 1.2690 rad, 落點 x₂ = 480.6) */
      const x0 = 198, z0 = 156;
      const r1 = 208, th1Max = Math.PI / 2;
      const r2 = 296, th2Max = Math.acos(1 - 208 / 296);

      const drawIonArc = (r, thMax, prog, col, lw) => {
        if (prog <= 0.01) return;
        const thEnd = thMax * prog;
        c.save();
        c.beginPath();
        const steps = 36;
        for (let i = 0; i <= steps; i++) {
          const th = (thEnd * i) / steps;
          const px = x0 + r * Math.sin(th);
          const pz = z0 + r * (1 - Math.cos(th));
          if (i === 0) c.moveTo(px, pz);
          else c.lineTo(px, pz);
        }
        c.strokeStyle = rgba(col, 0.25);
        c.lineWidth = lw + 5;
        c.lineCap = 'round';
        c.stroke();

        c.strokeStyle = col;
        c.lineWidth = lw;
        c.stroke();
        c.restore();

        /* 沿軌跡持續運動的離子亮點 */
        for (let k = 0; k < 3; k++) {
          const u = ((k / 3) + p * 1.5) % 1;
          if (u <= prog) {
            const th = thMax * u;
            dot(c, x0 + r * Math.sin(th), z0 + r * (1 - Math.cos(th)), w, 3.4);
          }
        }
      };

      drawIonArc(r1, th1Max, qArc, b, 3.6);
      drawIonArc(r2, th2Max, qArc, o, 3.6);

      /* 軌跡標註（零碰撞分區） */
      if (qArc > 0.5) {
        const aLbl = clamp((qArc - 0.5) / 0.35);
        c.save();
        c.globalAlpha = aLbl;
        fitText(c, '³⁵Cl⁺ (r₁)', 282, 294, 22, b, 130);
        line(c, 344, 294, 383, 294, rgba(b, 0.65), 1.8, true);

        fitText(c, '³⁷Cl⁺ (r₂)', 474, 200, 22, o, 134);
        line(c, 452, 214, 422, 238, rgba(o, 0.65), 1.8, true);

        fitText(c, 'r₁ < r₂', 282, 334, 24, y, 120);
        c.restore();
      }

      /* 偵測器撞擊閃光脈衝與質量數標記 */
      if (qArc > 0.96) {
        const pulse = 0.55 + 0.35 * Math.sin(p * Math.PI * 6);
        glow(c, 406, 368, 24, b, 0.72 * pulse);
        dot(c, 406, 368, y, 5);

        glow(c, 481, 368, 22, o, 0.68 * pulse);
        dot(c, 481, 368, y, 4.8);

        fitText(c, 'm/z :', 346, 396, 22, d, 72);
        fitText(c, '35', 406, 396, 22, b, 46);
        fitText(c, '37', 481, 396, 22, o, 46);
      }

      /* 底部結論橫列 */
      box(c, 44, 414, 522, 38, rgba(g, 0.45 + 0.45 * qHit), '#13352e', 9, 2);
      fitText(
        c,
        tr('同電荷與電壓下：質量 m 愈大 ⇒ 半徑 r 愈大', 'Same q, V: Heavier m ⇒ Larger radius r'),
        305, 433, 22, g, 504
      );

      row(0, tr('1. 游離：氣態原子 → 正離子', '1. Ionize: Gas → + Ions'), y);
      row(1, tr('2. 加速：電場 V 賦予動能', '2. Accelerate by voltage V'), o);
      row(2, tr('3. 偏轉：進入均勻磁場 B', '3. Deflect in B-field'), y);
      row(3, tr('磁力作向心力：qvB = mv²/r', 'Lorentz force: qvB = mv²/r'), w);
      row(4, tr('³⁵Cl⁺ 較輕 → 半徑 r₁ 較小', 'Lighter ³⁵Cl⁺ → Smaller r₁'), b);
      row(5, tr('³⁷Cl⁺ 較重 → 半徑 r₂ 較大', 'Heavier ³⁷Cl⁺ → Larger r₂'), o);
      return;
    }

    /* ==================== STEP 4: 平均原子量加權計算 ==================== */
    if (n === 4) {
      const row = board(
        c,
        tr('步驟 4｜平均原子量：天然豐度加權平均', 'Step 4 | Weighted Average Atomic Mass of Chlorine'),
        tr('M(Cl) = 34.97×75.8% + 36.97×24.2% = 35.45（原子量非整數之因）', 'M(Cl) = 34.97×75.8% + 36.97×24.2% = 35.45 (Weighted by abundance)')
      );

      const qBar = ease(phase(p, 0.04, 0.48));
      const qSlide = ease(phase(p, 0.44, 0.90));

      /* 上半：氯同位素豐度質譜長條圖（共用水平質量軸 x(35)=200, x(36)=330, x(37)=460） */
      fitText(c, tr('氯同位素天然豐度質譜', 'Cl Isotope Abundance'), 330, 108, 22, y, 300);
      axes(c, 116, 290, 426, 174, '', '', d);
      fitText(c, '%', 92, 122, 22, d, 36);
      line(c, 116, 202, 524, 202, rgba(d, 0.24), 1.5, true);
      fitText(c, '50', 88, 202, 22, d, 42);
      fitText(c, '0', 92, 290, 22, d, 32);

      /* ³⁵Cl 長條（75.8%）與 ³⁷Cl 長條（24.2%） */
      const h35 = 133 * qBar;
      const h37 = 43 * qBar;
      if (qBar > 0.01) {
        box(c, 176, 290 - h35, 48, h35, b, rgba(b, 0.58), 5, 2.2);
        fitText(c, '³⁵Cl: 75.8%', 200, 290 - h35 - 17, 22, b, 142);

        box(c, 436, 290 - h37, 48, h37, o, rgba(o, 0.58), 5, 2.2);
        fitText(c, '³⁷Cl: 24.2%', 460, 290 - h37 - 17, 22, o, 142);
      }

      /* 水平軸 m/z 刻度 */
      [
        [200, '35', b],
        [330, '36', d],
        [460, '37', o]
      ].forEach(([tx, lbl, col]) => {
        line(c, tx, 286, tx, 295, col, 2);
        fitText(c, lbl, tx, 312, 22, col, 48);
      });
      fitText(c, 'm/z', 534, 312, 22, d, 52);

      /* 下半：加權重心槓桿天平（支點由中點 36.00 平滑移至加權重心 35.45） */
      const xFul = lerp(330, 258.5, qSlide);
      const tilt = lerp(-0.105, 0, qSlide);
      const zFul = 366;
      const beamZ = x => zFul + Math.tan(tilt) * (xFul - x);

      /* 達到平衡時由質譜軸向下投射 35.45 對齊虛線 */
      if (qSlide > 0.65) {
        const aDrop = clamp((qSlide - 0.65) / 0.3);
        line(c, 258.5, 290, 258.5, zFul, rgba(y, 0.72 * aDrop), 2, true);
      }

      /* 槓桿橫樑與兩端豐度質量球 */
      line(c, 168, beamZ(168), 492, beamZ(492), w, 5);
      const z35 = beamZ(200);
      const z37 = beamZ(460);
      glow(c, 200, z35 - 16, 22, b, 0.38);
      ball(c, 200, z35 - 16, 14, b);
      glow(c, 460, z37 - 11, 16, o, 0.35);
      ball(c, 460, z37 - 11, 9, o);

      /* 亮黃三角形支點（Fulcrum） */
      glow(c, xFul, zFul + 14, 26, y, 0.25 + 0.4 * qSlide);
      c.save();
      c.beginPath();
      c.moveTo(xFul, zFul + 3);
      c.lineTo(xFul - 14, zFul + 30);
      c.lineTo(xFul + 14, zFul + 30);
      c.closePath();
      c.fillStyle = rgba(y, 0.85);
      c.fill();
      c.strokeStyle = y;
      c.lineWidth = 2;
      c.stroke();
      c.restore();

      /* 底部動態加權平均讀數列 */
      const curAvg = lerp(36.0, 35.45, qSlide);
      box(c, 46, 404, 518, 40, rgba(y, 0.42 + 0.48 * qSlide), '#13352e', 10, 2.2);
      fitText(
        c,
        tr('加權重心（平均原子量）：M = ' + num(curAvg, 2), 'Weighted Center (Avg Mass): M = ' + num(curAvg, 2)),
        305, 424, 22, qSlide > 0.9 ? y : w, 500
      );

      row(0, tr('定義基準：¹²C 原子量 ≡ 12', 'Standard: ¹²C ≡ 12.0000'), w);
      row(1, tr('³⁵Cl：34.97 (75.8% ≈ 3/4)', '³⁵Cl: 34.97, 75.8% (≈3/4)'), b);
      row(2, tr('³⁷Cl：36.97 (24.2% ≈ 1/4)', '³⁷Cl: 36.97, 24.2% (≈1/4)'), o);
      row(3, tr('按天然豐度取加權平均：', 'Weighted by abundance:'), y);
      row(4, tr('34.97×0.758 + 36.97×0.242', '34.97×0.758 + 36.97×0.242'), y);
      row(5, tr('平均原子量 M = 35.45！', 'Avg Atomic Mass M = 35.45'), g);
      return;
    }

    /* ==================== STEP 5: ★ Cl₂ 分子質譜峰 9 : 6 : 1 ==================== */
    const row = board(
      c,
      tr('步驟 5｜★ 雙原子分子 Cl₂⁺ 質譜峰強度比 9 : 6 : 1', 'Step 5 | ★ Cl₂⁺ Molecular Mass Spectrum Peaks (9 : 6 : 1)'),
      tr('(3/4 + 1/4)² = 9/16 + 6/16 + 1/16 ⇒ m/z 70 : 72 : 74 = 9 : 6 : 1', '(3/4 + 1/4)² = 9/16 + 6/16 + 1/16 ⇒ m/z 70 : 72 : 74 = 9 : 6 : 1')
    );

    const qG1 = ease(phase(p, 0.00, 0.22));
    const qG2 = ease(phase(p, 0.14, 0.40));
    const qG3 = ease(phase(p, 0.28, 0.52));
    const qPeak = ease(phase(p, 0.42, 0.92));

    /* -------- 上半：2×2 二項機率配對矩陣 -------- */
    fitText(c, 'Cl × Cl', 102, 108, 22, d, 124);
    fitText(c, '³⁵Cl (3/4)', 266, 108, 22, b, 176);
    fitText(c, '³⁷Cl (1/4)', 464, 108, 22, o, 176);

    fitText(c, '³⁵Cl (3/4)', 102, 156, 22, b, 130);
    fitText(c, '³⁷Cl (1/4)', 102, 220, 22, o, 130);

    const cells = [
      {x: 172, z: 128, q: qG1, col: b, c1: b, c2: b, txt: '70 : 9/16'},
      {x: 370, z: 128, q: qG2, col: y, c1: b, c2: o, txt: '72 : 3/16'},
      {x: 172, z: 192, q: qG2, col: y, c1: o, c2: b, txt: '72 : 3/16'},
      {x: 370, z: 192, q: qG3, col: o, c1: o, c2: o, txt: '74 : 1/16'}
    ];

    cells.forEach(cell => {
      box(c, cell.x, cell.z, 188, 56, rgba(cell.col, 0.2 + 0.65 * cell.q), '#13352e', 8, 2);
      if (cell.q > 0.02) {
        c.save();
        c.globalAlpha = cell.q;
        const cz = cell.z + 28;
        line(c, cell.x + 22, cz, cell.x + 38, cz, w, 2.5);
        ball(c, cell.x + 22, cz, 7.5, cell.c1);
        ball(c, cell.x + 38, cz, 7.5, cell.c2);
        fitText(c, cell.txt, cell.x + 116, cz, 22, cell.col, 130);
        c.restore();
      }
    });

    /* -------- 下半：m/z = 70, 72, 74 三峰質譜圖（精確高度比 9 : 6 : 1） -------- */
    axes(c, 96, 410, 452, 136, '', '', d);
    fitText(c, 'I', 72, 282, 22, d, 32);

    const unitH = 12.4;
    const peaks = [
      {x: 204, ratio: 9, mz: '70', lbl: '9 (9/16)', col: b},
      {x: 334, ratio: 6, mz: '72', lbl: '6 (6/16)', col: y},
      {x: 464, ratio: 1, mz: '74', lbl: '1 (1/16)', col: o}
    ];

    peaks.forEach(pk => {
      const h = pk.ratio * unitH * qPeak;
      if (qPeak > 0.02) {
        glow(c, pk.x, 410 - h, 18, pk.col, 0.32 * qPeak);
        box(c, pk.x - 22, 410 - h, 44, Math.max(3, h), pk.col, rgba(pk.col, 0.62), 4, 2);
        if (qPeak > 0.28) {
          c.save();
          c.globalAlpha = clamp((qPeak - 0.28) / 0.45);
          fitText(c, pk.lbl, pk.x, 410 - h - 18, 22, pk.col, 118);
          c.restore();
        }
      }
      fitText(c, pk.mz, pk.x, 434, 22, pk.col, 52);
    });
    fitText(c, 'm/z =', 130, 434, 22, d, 72);

    /* 右上峰高比結論徽章 */
    if (qPeak > 0.35) {
      c.save();
      c.globalAlpha = clamp((qPeak - 0.35) / 0.45);
      box(c, 372, 264, 188, 36, rgba(g, 0.72), '#13352e', 8, 2);
      fitText(c, tr('峰高比 9:6:1', 'Ratio 9:6:1'), 466, 282, 22, g, 174);
      c.restore();
    }

    row(0, tr('豐度比 ³⁵Cl : ³⁷Cl ≈ 3 : 1', 'Ratio ³⁵Cl : ³⁷Cl ≈ 3 : 1'), w);
    row(1, tr('隨機配對：(3/4 + 1/4)²', 'Binomial: (3/4 + 1/4)²'), y);
    row(2, tr('m/z 70 (³⁵Cl₂)：9/16', 'm/z 70 (³⁵Cl₂): 9/16'), b);
    row(3, tr('m/z 72 (³⁵Cl³⁷Cl)：6/16', 'm/z 72 (³⁵Cl³⁷Cl): 6/16'), y);
    row(4, tr('m/z 74 (³⁷Cl₂)：1/16', 'm/z 74 (³⁷Cl₂): 1/16'), o);
    row(5, tr('三峰強度比 = 9 : 6 : 1！', 'Peak Ratio = 9 : 6 : 1!'), g);
  }, [5, 5, 5, 5, 5]);
})();
