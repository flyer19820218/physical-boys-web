/* hs_chem_01 Animation 2: 化學基本定律與原子分子說 (cvs-law, 960 × 540) */
(() => {
  'use strict';
  const {
    w, d, b, y, o, g, k,
    clamp, phase, lerp, rgba,
    fitText, line, vec, dot, circ, ball, box, beaker, board, mount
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

  /* 水平大括號／標尺括號 */
  function bracketH(c, x1, x2, z, tick, col, lw = 2.4) {
    if (Math.abs(x2 - x1) < 6) return;
    const xm = (x1 + x2) / 2;
    c.save();
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(x1, z + tick);
    c.lineTo(x1, z);
    c.lineTo(xm - 5, z);
    c.lineTo(xm, z - tick * 0.65);
    c.lineTo(xm + 5, z);
    c.lineTo(x2, z);
    c.lineTo(x2, z + tick);
    c.stroke();
    c.restore();
  }

  /* 立體小球（支援透明度，供氣體分子重排淡出／淡入使用） */
  function sphere(c, x, z, r, col, alpha = 1) {
    if (alpha <= 0.01) return;
    c.save();
    c.globalAlpha = clamp(alpha);
    ball(c, x, z, r, col);
    c.restore();
  }

  /* 雙原子分子（H₂ 或 O₂） */
  function diatomic(c, x, z, ang, r, sep, col, alpha = 1) {
    if (alpha <= 0.01) return;
    const dx = Math.cos(ang) * sep;
    const dz = Math.sin(ang) * sep;
    c.save();
    c.globalAlpha = clamp(alpha);
    line(c, x - dx, z - dz, x + dx, z + dz, rgba(w, 0.7), 3);
    ball(c, x - dx, z - dz, r, col);
    ball(c, x + dx, z + dz, r, col);
    c.restore();
  }

  /* 彎曲水分子 H₂O（1 個 O + 2 個 H） */
  function waterMol(c, x, z, alpha = 1) {
    if (alpha <= 0.01) return;
    const ox = x, oz = z - 3;
    const h1x = x - 12.5, h1z = z + 8.5;
    const h2x = x + 12.5, h2z = z + 8.5;
    c.save();
    c.globalAlpha = clamp(alpha);
    line(c, ox, oz, h1x, h1z, rgba(w, 0.78), 2.8);
    line(c, ox, oz, h2x, h2z, rgba(w, 0.78), 2.8);
    ball(c, ox, oz, 10, o);
    ball(c, h1x, h1z, 7, b);
    ball(c, h2x, h2z, 7, b);
    c.restore();
  }

  /* 拉瓦節密閉平底燒瓶（含氣密橡皮塞） */
  function drawSealedFlask(c, cx, cy, R) {
    const neckTop = 144, neckJoin = 191, flatBot = 334;
    const halfBot = Math.sqrt(R * R - (flatBot - cy) * (flatBot - cy));
    const aTopR = Math.atan2(neckJoin - cy, 20);
    const aTopL = Math.PI - aTopR;
    const aBotR = Math.atan2(flatBot - cy, halfBot);
    const aBotL = Math.PI - aBotR;

    c.save();
    /* 玻璃內腔淡青反光 */
    c.beginPath();
    c.moveTo(cx - 20, neckTop);
    c.lineTo(cx - 20, neckJoin);
    c.arc(cx, cy, R, aTopL, aBotL, true);
    c.lineTo(cx + halfBot, flatBot);
    c.arc(cx, cy, R, aBotR, aTopR, true);
    c.lineTo(cx + 20, neckTop);
    c.closePath();
    c.fillStyle = rgba(b, 0.08);
    c.fill();
    c.strokeStyle = rgba(w, 0.82);
    c.lineWidth = 2.6;
    c.stroke();

    /* 瓶口外翻玻璃唇 */
    W5.rr(c, cx - 24, neckTop - 3, 48, 7, 3);
    c.fillStyle = rgba(w, 0.2);
    c.fill();
    c.strokeStyle = rgba(w, 0.85);
    c.lineWidth = 2.2;
    c.stroke();

    /* 氣密橡皮塞（梯形塞緊瓶口） */
    c.beginPath();
    c.moveTo(cx - 21, 123);
    c.lineTo(cx + 21, 123);
    c.lineTo(cx + 17, 154);
    c.lineTo(cx - 17, 154);
    c.closePath();
    c.fillStyle = '#8b5e3c';
    c.fill();
    c.strokeStyle = y;
    c.lineWidth = 2.2;
    c.stroke();

    /* 玻璃弧面高光 */
    c.beginPath();
    c.arc(cx, cy, R - 9, Math.PI * 1.12, Math.PI * 1.38);
    c.strokeStyle = rgba(w, 0.28);
    c.lineWidth = 3.5;
    c.lineCap = 'round';
    c.stroke();
    c.restore();
  }

  mount('law', (c, {n, p}) => {
    const titles = [
      tr('質量守恆定律（拉瓦節密閉燃燒實驗）', 'Conservation of Mass (Lavoisier Sealed Flask)'),
      tr('定比定律（普魯斯特：純化合物組成恆定）', 'Law of Definite Proportions (Proust, 1799)'),
      tr('倍比定律（道耳頓：CO 與 CO₂ 質量關係）', 'Law of Multiple Proportions (Dalton: CO vs CO₂)'),
      tr('道耳頓原子說：化學定律的微觀解釋', "Dalton's Atomic Model: Microscopic Explanation"),
      tr('氣體化合體積定律與亞佛加厥分子說', "Gay-Lussac's Volume Law & Avogadro's Hypothesis")
    ];

    const footers = [
      tr('密閉系統化學反應：反應前總質量 ＝ 反應後總質量（150.0 g ＝ 150.0 g）', 'Closed system: Total Mass Before = Total Mass After (150.0 g = 150.0 g)'),
      tr('同一純化合物不論來源或製法，元素質量比恆定（純水 H : O ＝ 1 : 8）', 'Pure compounds have a fixed elemental mass ratio (H₂O: H : O = 1 : 8)'),
      tr('固定碳 12 g 時，CO 與 CO₂ 氧質量比 ＝ 16 : 32 ＝ 1 : 2（簡單整數比）', 'Fix 12 g C in CO & CO₂ → O mass ratio = 16 : 32 = 1 : 2 (whole numbers)'),
      tr('原子以簡單整數比重新排列結合｜現代修正：含次原子粒子且有同位素', 'Atoms bond in whole ratios | Modern: subatomic particles & isotopes'),
      tr('同溫同壓：氣體體積比 ＝ 分子數比（2 H₂ ＋ O₂ → 2 H₂O，V 比 2 : 1 : 2）', 'Same T, P: Volume ratio = Molecule ratio (2 H₂ + O₂ → 2 H₂O, 2 : 1 : 2)')
    ];

    const row = board(c, titles[n - 1], footers[n - 1]);

    /* ── Step 1: 質量守恆定律（拉瓦節密閉燃燒） ── */
    if (n === 1) {
      const q = ease(phase(p, 0.04, 0.84));
      const reactQ = ease(phase(p, 0.14, 0.62));
      const smokeQ = ease(phase(p, 0.28, 0.84));
      const flash = Math.sin(clamp((p - 0.14) / 0.44) * Math.PI);
      const cx = 300, cy = 264, R = 78;

      /* 頂部密閉標示與橡皮塞指引 */
      fitText(c, tr('密閉系統', 'Closed System'), 138, 118, 23, g, 190);
      line(c, 324, 136, 368, 136, y, 2, true);
      fitText(c, tr('氣密橡皮塞', 'Airtight Plug'), 466, 136, 22, y, 180);

      /* 燃燒閃光（位於瓶內底部） */
      if (flash > 0.01) {
        glow(c, cx, 306, 70, y, 0.72 * flash);
        glow(c, cx, 314, 42, o, 0.85 * flash);
      }

      /* 瓶底紅磷固體（隨反應逐漸轉化） */
      const pScale = 1 - 0.72 * smokeQ;
      const granules = [-20, -12, -5, 2, 9, 17, -8, 6];
      granules.forEach((dx, i) => {
        const gz = 326 - (i > 5 ? 7 : 0) * pScale;
        dot(c, cx + dx * pScale, gz, o, Math.max(2.5, 5.8 * pScale));
      });

      /* O₂ 雙原子氣體分子向紅磷聚集並化合 */
      const o2Start = [
        [258, 226, 0.35],
        [342, 224, -0.4],
        [250, 272, -0.25],
        [348, 268, 0.3],
        [300, 210, 0.1]
      ];
      const o2Alpha = 1 - smokeQ * 0.92;
      o2Start.forEach(([sx, sz, ang], i) => {
        const wob = Math.sin(p * Math.PI * 3 + i) * 3 * (1 - reactQ);
        const mx = lerp(sx, cx + (i - 2) * 8, reactQ) + wob;
        const mz = lerp(sz, 310, reactQ);
        diatomic(c, mx, mz, ang + reactQ * 0.7, 6.2, 5.8, o, o2Alpha);
      });

      /* 生成氧化物白煙（P₄O₁₀ 微粒懸浮於密閉瓶內，無任何外洩） */
      if (smokeQ > 0.01) {
        const puffs = [
          [274, 246, 30], [324, 244, 28], [298, 228, 32],
          [264, 282, 27], [334, 280, 27], [300, 268, 36], [298, 298, 28]
        ];
        puffs.forEach(([px, pz, pr], i) => {
          const drift = Math.sin(p * Math.PI * 2 + i * 1.3) * 3.5;
          const lift = lerp(24, 0, smokeQ);
          glow(c, px + drift, pz + lift, pr * (0.65 + 0.35 * smokeQ), w, 0.24 * smokeQ);
          glow(c, px - drift * 0.6, pz + lift, pr * 0.7, y, 0.15 * smokeQ);
        });
        /* 瓶內懸浮氧化物微粒簇（顯示原子數守恆留於瓶內） */
        const clusters = [[274, 242], [326, 244], [268, 284], [330, 282], [300, 262]];
        clusters.forEach(([ux, uz], i) => {
          const dx = Math.sin(p * Math.PI * 2 + i * 1.7) * 3;
          const dz = lerp(26, 0, smokeQ);
          c.save();
          c.globalAlpha = smokeQ;
          dot(c, ux + dx, uz + dz, y, 4.8);
          dot(c, ux + dx - 6, uz + dz + 4, o, 3.8);
          dot(c, ux + dx + 6, uz + dz + 4, o, 3.8);
          dot(c, ux + dx, uz + dz - 6, o, 3.8);
          c.restore();
        });
      }

      /* 玻璃燒瓶外框（蓋在內部煙霧上方呈現玻璃質感） */
      drawSealedFlask(c, cx, cy, R);

      /* 左右反應前後標示 */
      fitText(c, tr('反應前', 'Before'), 124, 232, 22, d, 165);
      fitText(c, tr('紅磷 + O₂', 'Red P + O₂'), 124, 262, 23, o, 165);

      const postColG = rgba(g, 0.32 + 0.68 * smokeQ);
      const postColY = rgba(y, 0.32 + 0.68 * smokeQ);
      fitText(c, tr('反應後', 'After'), 476, 232, 22, postColG, 165);
      fitText(c, tr('白煙 P₄O₁₀', 'Oxide P₄O₁₀'), 476, 262, 23, postColY, 165);

      /* 精密電子天平（讀數恆定 150.0 g） */
      box(c, 222, 335, 156, 8, d, '#284a3f', 3, 2);
      box(c, 290, 343, 20, 15, d, '#1d3b32', 2, 2);
      box(c, 182, 358, 236, 76, b, '#13352e', 10, 2.5);
      box(c, 222, 370, 156, 52, g, '#0b1a15', 6, 2);
      fitText(c, tr('150.0 g', '150.0 g'), 300, 396, 28, g, 142);

      fitText(c, tr('前 150.0 g', 'Pre 150.0 g'), 108, 396, 22, w, 136);
      fitText(c, tr('後 150.0 g', 'Post 150.0 g'), 494, 396, 22, q > 0.6 ? y : d, 138);

      row(0, tr('拉瓦節（1789）密閉燃燒', 'Lavoisier (1789) Experiment'), y);
      row(1, tr('紅磷與氧氣於密閉瓶反應', 'Red P burns with O₂ inside'), w);
      row(2, tr('生成氧化物白煙留於瓶內', 'White oxide P₄O₁₀ stays in'), o);
      row(3, tr('氣密塞緊：物質無進出', 'Sealed flask: zero gas leak'), b);
      row(4, tr('原子僅重新排列，不增減', 'Atoms only rearrange'), w);
      row(5, tr('總質量恆為 150.0 g 不變', 'Mass stays fixed: 150.0 g'), g);
    }

    /* ── Step 2: 定比定律（普魯斯特：雨水 18 g vs 合成水 36 g） ── */
    if (n === 2) {
      const q = ease(phase(p, 0.05, 0.68));
      const rq = ease(phase(p, 0.44, 0.86));

      const samples = [
        {
          cx: 170, x0: 48,
          src: tr('天然雨水 H₂O', 'Rainwater H₂O'),
          tot: tr('18 g 水', '18 g H₂O'),
          fill0: 0.48, fill1: 0.34,
          hG: 2, oG: 16,
          raw: tr('H : O = 2 : 16', 'H : O = 2 : 16')
        },
        {
          cx: 434, x0: 312,
          src: tr('實驗室合成 H₂O', 'Lab-Made H₂O'),
          tot: tr('36 g 水', '36 g H₂O'),
          fill0: 0.88, fill1: 0.64,
          hG: 4, oG: 32,
          raw: tr('H : O = 4 : 32', 'H : O = 4 : 32')
        }
      ];

      samples.forEach(s => {
        fitText(c, s.src, s.cx, 112, 23, w, 234);
        beaker(c, s.x0 + 32, 134, 54, 50, lerp(s.fill0, s.fill1, q), b);
        box(c, s.x0 + 100, 140, 108, 40, rgba(y, 0.78), '#13352e', 8, 2);
        fitText(c, s.tot, s.x0 + 154, 160, 23, y, 96);

        vec(c, s.cx, 190, s.cx, 212, d, 3);

        /* 元素質量拆解長條卡（比例尺：1 g = 4 px，精準呈現 1 : 8 與 1 : 2） */
        box(c, s.x0, 216, 244, 128, rgba(b, 0.45), '#112b24', 10, 2);

        const bx = s.x0 + 40;
        const hw = Math.max(4, s.hG * 4 * q);
        const ow = Math.max(6, s.oG * 4 * q);

        fitText(c, tr('H', 'H'), s.x0 + 20, 244, 22, b, 28);
        box(c, bx, 232, hw, 24, b, rgba(b, 0.72), 4, 1.8);
        fitText(c, s.hG + ' g', bx + hw + 10, 244, 22, b, 70, 'left');

        fitText(c, tr('O', 'O'), s.x0 + 20, 282, 22, o, 28);
        box(c, bx, 270, ow, 24, o, rgba(o, 0.72), 4, 1.8);
        fitText(c, s.oG + ' g', bx + ow + 10, 282, 22, o, 74, 'left');

        fitText(c, s.raw, s.cx, 322, 22, rgba(w, 0.3 + 0.7 * q), 220);
      });

      /* 匯流箭頭與共同最簡整數質量比 1 : 8 */
      const aCol = rgba(g, 0.25 + 0.75 * rq);
      vec(c, 170, 348, lerp(170, 238, rq), lerp(348, 380, rq), aCol, 3.2);
      vec(c, 434, 348, lerp(434, 366, rq), lerp(348, 380, rq), aCol, 3.2);

      box(c, 102, 384, 400, 52, rgba(g, 0.35 + 0.65 * rq), '#13352e', 10, 2.5);
      fitText(
        c,
        tr('純水定比：H : O ＝ 1 : 8', 'Fixed Mass Ratio: H : O = 1 : 8'),
        302, 410, 24, rgba(y, 0.35 + 0.65 * rq), 378
      );

      row(0, tr('普魯斯特（1799）定比定律', 'Proust (1799) Definite Law'), y);
      row(1, tr('雨水 18 g → 2 g H + 16 g O', 'Rain 18 g → 2 g H + 16 g O'), b);
      row(2, tr('合成 36 g → 4 g H + 32 g O', 'Lab 36 g → 4 g H + 32 g O'), o);
      row(3, tr('兩者約分皆為 H : O = 1 : 8', 'Both reduce to H : O = 1 : 8'), y);
      row(4, tr('與物質來源或製備法無關', 'Same ratio for any source'), w);
      row(5, tr('純化合物組成質量比恆定', 'Pure compounds: fixed ratio'), g);
    }

    /* ── Step 3: 倍比定律（道耳頓 CO vs CO₂） ── */
    if (n === 3) {
      const q1 = ease(phase(p, 0.04, 0.45));
      const q2 = ease(phase(p, 0.28, 0.72));
      const q3 = ease(phase(p, 0.54, 0.88));

      /* 固定碳質量參考框 */
      fitText(c, tr('固定碳', 'Fixed C'), 164, 116, 22, y, 88);
      c.save();
      c.setLineDash([6, 5]);
      W5.rr(c, 110, 134, 108, 194, 10);
      c.strokeStyle = rgba(y, 0.42);
      c.lineWidth = 2;
      c.stroke();
      c.restore();

      /* 第一列：CO（12 g C + 16 g O） */
      fitText(c, tr('CO', 'CO'), 68, 184, 26, w, 64);
      box(c, 116, 158, 96, 52, d, rgba(d, 0.28), 8, 2.5);
      fitText(c, tr('12 g C', '12 g C'), 164, 184, 23, w, 86);

      const xO1 = lerp(310, 220, q1);
      box(c, xO1, 158, 124, 52, rgba(o, 0.28 + 0.72 * q1), rgba(o, 0.28 * q1), 8, 2.5);
      fitText(c, tr('16 g O', '16 g O'), xO1 + 62, 184, 23, rgba(o, 0.3 + 0.7 * q1), 112);

      /* CO 水平衡桿與支點 */
      line(c, 112, 216, 350, 216, rgba(w, 0.42), 3);
      c.beginPath();
      c.moveTo(231, 217);
      c.lineTo(225, 226);
      c.lineTo(237, 226);
      c.closePath();
      c.fillStyle = rgba(w, 0.45);
      c.fill();

      bracketH(c, 220, 344, 146, 7, rgba(o, 0.25 + 0.75 * q1), 2.3);
      fitText(c, tr('16 g O (×1)', '16 g O (×1)'), 294, 116, 22, rgba(o, 0.28 + 0.72 * q1), 132);
      if (q1 > 0.68) {
        fitText(c, tr('28 g', '28 g'), 394, 184, 22, rgba(d, (q1 - 0.68) / 0.32), 76);
      }

      /* 第二列：CO₂（12 g C + 16 g O + 16 g O = 32 g O） */
      fitText(c, tr('CO₂', 'CO₂'), 68, 290, 26, w, 64);
      box(c, 116, 264, 96, 52, d, rgba(d, 0.28), 8, 2.5);
      fitText(c, tr('12 g C', '12 g C'), 164, 290, 23, w, 86);

      const xO2a = lerp(310, 220, q1);
      box(c, xO2a, 264, 124, 52, rgba(o, 0.28 + 0.72 * q1), rgba(o, 0.28 * q1), 8, 2.5);
      fitText(c, tr('16 g O', '16 g O'), xO2a + 62, 290, 23, rgba(o, 0.3 + 0.7 * q1), 112);

      if (q2 > 0.01) {
        const xO2b = lerp(396, 348, q2);
        box(c, xO2b, 264, 124, 52, rgba(o, q2), rgba(o, 0.28 * q2), 8, 2.5);
        fitText(c, tr('16 g O', '16 g O'), xO2b + 62, 290, 23, rgba(o, q2), 112);
      }

      /* CO₂ 水平衡桿與支點 */
      line(c, 112, 322, 476, 322, rgba(w, 0.42), 3);
      c.beginPath();
      c.moveTo(294, 323);
      c.lineTo(288, 332);
      c.lineTo(300, 332);
      c.closePath();
      c.fillStyle = rgba(w, 0.45);
      c.fill();

      const brRight = lerp(344, 472, q2);
      bracketH(c, 220, brRight, 342, -7, rgba(o, 0.28 + 0.72 * q2), 2.3);
      fitText(
        c,
        q2 > 0.45 ? tr('32 g O (×2)', '32 g O (×2)') : tr('16 g O', '16 g O'),
        (220 + brRight) / 2, 366, 22, rgba(o, 0.3 + 0.7 * q2), 180
      );
      if (q2 > 0.68) {
        fitText(c, tr('44 g', '44 g'), 518, 290, 22, rgba(d, (q2 - 0.68) / 0.32), 72);
      }

      /* 底部倍比結論框 */
      box(c, 96, 394, 412, 46, rgba(g, 0.35 + 0.65 * q3), '#13352e', 10, 2.5);
      fitText(
        c,
        tr('氧質量比 ＝ 16 : 32 ＝ 1 : 2', 'O Mass Ratio = 16 : 32 = 1 : 2'),
        302, 417, 24, rgba(y, 0.35 + 0.65 * q3), 390
      );

      row(0, tr('道耳頓（1803）倍比定律', 'Dalton (1803) Multiple Law'), y);
      row(1, tr('碳與氧形成 CO 與 CO₂', 'C and O form CO and CO₂'), w);
      row(2, tr('固定碳質量皆取 12 g', 'Fix carbon mass at 12 g'), d);
      row(3, tr('化合氧質量：16 g 對 32 g', 'O mass: 16 g vs 32 g'), o);
      row(4, tr('氧質量比 16 : 32 = 1 : 2', 'O ratio: 16 : 32 = 1 : 2'), y);
      row(5, tr('另一元素必成簡單整數比', 'Forms small integer ratio'), g);
    }

    /* ── Step 4: 道耳頓原子說微觀解釋 ── */
    if (n === 4) {
      const q = ease(phase(p, 0.05, 0.82));
      const bondGlow = clamp((q - 0.55) / 0.45);

      /* 上卡：1 C + 1 O → CO */
      box(c, 46, 102, 512, 144, rgba(b, 0.45), '#112b24', 12, 2);
      fitText(
        c,
        tr('CO：1 個 C + 1 個 O（原子比 1 : 1）', 'CO: 1 C + 1 O (Atom Ratio 1 : 1)'),
        66, 124, 22, b, 472, 'left'
      );

      ball(c, 104, 180, 21, d, tr('C', 'C'));
      fitText(c, tr('+', '+'), 148, 180, 24, w, 28);
      ball(c, 190, 180, 18, o, tr('O', 'O'));
      fitText(c, tr('12 u + 16 u', '12 u + 16 u'), 147, 222, 22, d, 165);

      vec(c, 236, 180, 296, 180, y, 3.5);

      const cx1 = lerp(368, 399, q);
      const ox1 = lerp(474, 436, q);
      glow(c, 418, 180, 44, y, 0.28 * bondGlow);
      ball(c, cx1, 180, 21, d, tr('C', 'C'));
      ball(c, ox1, 180, 18, o, tr('O', 'O'));
      fitText(c, tr('1 個 CO（28 u）', '1 CO (28 u)'), 418, 222, 22, y, 195);

      /* 下卡：1 C + 2 O → CO₂ */
      box(c, 46, 258, 512, 146, rgba(o, 0.5), '#112b24', 12, 2);
      fitText(
        c,
        tr('CO₂：1 個 C + 2 個 O（原子比 1 : 2）', 'CO₂: 1 C + 2 O (Atom Ratio 1 : 2)'),
        66, 280, 22, o, 472, 'left'
      );

      ball(c, 86, 338, 21, d, tr('C', 'C'));
      fitText(c, tr('+', '+'), 124, 338, 24, w, 28);
      ball(c, 160, 338, 18, o, tr('O', 'O'));
      ball(c, 202, 338, 18, o, tr('O', 'O'));
      fitText(c, tr('12 u + 2×16 u', '12 u + 2×16 u'), 145, 382, 22, d, 180);

      vec(c, 236, 338, 296, 338, y, 3.5);

      const oxL = lerp(338, 387, q), ozL = lerp(322, 338, q);
      const oxR = lerp(510, 461, q), ozR = lerp(354, 338, q);
      glow(c, 424, 338, 54, y, 0.28 * bondGlow);
      ball(c, oxL, ozL, 18, o, tr('O', 'O'));
      ball(c, 424, 338, 21, d, tr('C', 'C'));
      ball(c, oxR, ozR, 18, o, tr('O', 'O'));
      fitText(c, tr('1 個 CO₂（44 u）', '1 CO₂ (44 u)'), 424, 382, 22, y, 195);

      /* 底部微觀總結 */
      fitText(
        c,
        tr('整數個原子重排結合 → 同時解釋三大質量定律', 'Whole-atom bonding explains all 3 mass laws'),
        302, 430, 22, g, 514
      );

      row(0, tr('道耳頓（1803）原子說', 'Dalton (1803) Atomic Model'), y);
      row(1, tr('元素由不可分割原子組成*', 'Matter made of whole atoms*'), w);
      row(2, tr('化合物以簡單整數比結合', 'Atoms bond in whole ratios'), b);
      row(3, tr('反應僅原子重排，不生不滅', 'Reactions rearrange atoms'), o);
      row(4, tr('*現代修正1：含質子中子電子', '*Fix 1: Subatomic particles'), k);
      row(5, tr('*現代修正2：同位素質量不同', '*Fix 2: Isotopes vary mass'), g);
    }

    /* ── Step 5: 氣體化合體積定律與亞佛加厥分子說 ── */
    if (n === 5) {
      const q = ease(phase(p, 0.08, 0.82));
      const splitFlash = Math.sin(clamp((q - 0.08) / 0.45) * Math.PI);
      const bob = Math.sin(p * Math.PI * 2) * 1.8 * (1 - 0.6 * phase(p, 0.84, 1));

      /* 五個完全等體積（1 V = 112 × 94）氣體方盒：2 V H₂ + 1 V O₂ → 2 V H₂O */
      fitText(c, tr('2 V  H₂', '2 V  H₂'), 116, 120, 24, b, 124);
      box(c, 60, 144, 112, 94, b, '#102922', 8, 2.2);
      box(c, 60, 252, 112, 94, b, '#102922', 8, 2.2);
      fitText(c, tr('4 個 H₂', '4 H₂'), 116, 370, 22, b, 120);

      fitText(c, tr('+', '+'), 196, 245, 28, w, 28);

      fitText(c, tr('1 V  O₂', '1 V  O₂'), 276, 174, 24, o, 124);
      box(c, 220, 198, 112, 94, o, '#102922', 8, 2.2);
      fitText(c, tr('2 個 O₂', '2 O₂'), 276, 316, 22, o, 120);

      vec(c, 346, 245, 404, 245, y, 4);

      const prodBoxCol = rgba(g, 0.35 + 0.65 * q);
      fitText(c, tr('2 V  H₂O', '2 V  H₂O'), 476, 120, 24, g, 136);
      box(c, 420, 144, 112, 94, prodBoxCol, '#102922', 8, 2.2);
      box(c, 420, 252, 112, 94, prodBoxCol, '#102922', 8, 2.2);
      fitText(c, tr('4 個 H₂O', '4 H₂O'), 476, 370, 22, prodBoxCol, 124);

      /* 反應物原位對照分子（反應後保留半透明對照，清楚對比每 1 V 皆含 2 個分子） */
      const refAlpha = lerp(0.96, 0.44, q);
      const h2Starts = [
        [92, 174, 0.32],
        [140, 208, -0.36],
        [92, 282, -0.3],
        [140, 316, 0.38]
      ];
      h2Starts.forEach(([hx, hz, ang], i) => {
        diatomic(c, hx, hz + (i % 2 ? -bob : bob), ang, 7, 6.5, b, refAlpha);
      });

      const o2Starts = [
        [276, 224],
        [276, 266]
      ];
      o2Starts.forEach(([ox, oz], i) => {
        diatomic(c, ox, oz + (i ? -bob : bob), 0, 10, 9.5, o, refAlpha);
      });

      /* 動態飛行與重排：O₂ 雙原子拆成 2 個完整 O 原子，與 H₂ 重組為 4 個 H₂O */
      if (q > 0.01) {
        const targets = [
          {x: 452, z: 174, oStart: [266.5, 224], hStart: h2Starts[0]},
          {x: 500, z: 206, oStart: [285.5, 224], hStart: h2Starts[1]},
          {x: 452, z: 282, oStart: [266.5, 266], hStart: h2Starts[2]},
          {x: 500, z: 314, oStart: [285.5, 266], hStart: h2Starts[3]}
        ];

        /* O₂ 雙原子鍵斷裂閃光（凸顯拆開分子鍵、不切割原子） */
        if (splitFlash > 0.02) {
          glow(c, lerp(276, 360, q), 212, 24, y, 0.55 * splitFlash);
          glow(c, lerp(276, 360, q), 278, 24, y, 0.55 * splitFlash);
        }

        if (q >= 0.96) {
          targets.forEach((t, i) => {
            waterMol(c, t.x, t.z + (i % 2 ? -bob : bob), 1);
          });
        } else {
          targets.forEach(t => {
            const ox = lerp(t.oStart[0], t.x, q);
            const oz = lerp(t.oStart[1], t.z - 3, q);

            const [hsx, hsz, hang] = t.hStart;
            const arc = Math.sin(q * Math.PI) * -14;
            const h1x = lerp(hsx - Math.cos(hang) * 6.5, t.x - 12.5, q);
            const h1z = lerp(hsz - Math.sin(hang) * 6.5, t.z + 8.5, q) + arc;
            const h2x = lerp(hsx + Math.cos(hang) * 6.5, t.x + 12.5, q);
            const h2z = lerp(hsz + Math.sin(hang) * 6.5, t.z + 8.5, q) + arc;

            if (q > 0.58) {
              const ba = (q - 0.58) / 0.42;
              line(c, ox, oz, h1x, h1z, rgba(w, 0.75 * ba), 2.6);
              line(c, ox, oz, h2x, h2z, rgba(w, 0.75 * ba), 2.6);
            }
            sphere(c, ox, oz, 10, o, 0.95);
            sphere(c, h1x, h1z, 7, b, 0.95);
            sphere(c, h2x, h2z, 7, b, 0.95);
          });
        }
      }

      /* 底部關鍵觀念框 */
      box(c, 50, 400, 496, 42, rgba(g, 0.38 + 0.62 * q), '#13352e', 10, 2.2);
      fitText(
        c,
        tr('雙原子 O₂ 拆成 2 個完整 O 原子（不分割原子）', 'Diatomic O₂ splits into 2 whole O atoms'),
        298, 421, 22, y, 476
      );

      row(0, tr('給呂薩克（1808）體積定律', 'Gay-Lussac (1808) Gas Law'), y);
      row(1, tr('反應氣體體積成簡單整數比', 'Gas V in whole-number ratio'), w);
      row(2, tr('亞佛加厥（1811）分子說', 'Avogadro (1811) Hypothesis'), b);
      row(3, tr('同溫同壓同體積含同分子數', 'Equal V = equal molecules'), y);
      row(4, tr('H₂ 與 O₂ 皆為雙原子分子', 'H₂ & O₂ are diatomic gases'), o);
      row(5, tr('2H₂ + O₂ → 2H₂O (2:1:2)', '2H₂ + O₂ → 2H₂O (2:1:2)'), g);
    }
  }, [5, 5, 5, 5, 5]);
})();
