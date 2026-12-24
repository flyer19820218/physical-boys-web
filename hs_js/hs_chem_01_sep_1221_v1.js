/* hs_chem_01 Animation 1: 物質分離與純度鑑定 (cvs-sep, 960 × 540) */
(() => {
  'use strict';
  const {
    w, d, b, y, o, g, k,
    clamp, num, phase, lerp, rgba,
    fitText, line, vec, dot, circ, ball, axes, box, beaker, board, mount
  } = window.C01;

  function glow(c, x, z, r, col, a = 0.42) {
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

  function polyCurve(c, pts, col, lw = 4) {
    if (pts.length < 2) return;
    c.save();
    c.beginPath();
    pts.forEach(([x, z], i) => (i ? c.lineTo(x, z) : c.moveTo(x, z)));
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.lineCap = 'round';
    c.lineJoin = 'round';
    c.stroke();
    c.restore();
  }

  mount('sep', (c, {n, p}) => {
    const q = phase(p);

    const titles = [
      tr('純物質與混合物：加熱沸點曲線', 'Pure Substance vs Mixture: Boiling Curves'),
      tr('分餾法：利用沸點差分離互溶液體', 'Fractional Distillation: Boiling Point Difference'),
      tr('濾紙層析法與滯留因數 Rf', 'Paper Chromatography & Retention Factor Rf'),
      tr('再結晶法：利用溶解度對溫度的斜率差', 'Recrystallization: Steep vs Flat Solubility Curves'),
      tr('液–液萃取與物質分離四大物理性質', 'Liquid–Liquid Extraction & Separation Summary')
    ];

    const footers = [
      tr('純物質：熔沸點固定（出現水平段）｜混合物：沸點隨組成改變而持續上升', 'Pure: fixed mp & bp (flat plateau)  |  Mixture: rising boiling range'),
      tr('低沸點乙醇（78 °C）升至塔頂先餾出｜高沸點水（100 °C）於塔內凝結回流', 'Low-bp ethanol (78 °C) distills first | High-bp water (100 °C) refluxes'),
      tr('Rf = dₓ / dₛ（0 < Rf < 1，定溫與固定溶劑下為物質特徵定值）', 'Rf = dₓ / dₛ (0 < Rf < 1, constant for fixed solvent & T)'),
      tr('高溫飽和溶液冷卻 → 斜率陡的 KNO₃ 大量析出（137 g），NaCl 留於母液', 'Cool hot sat. solution → KNO₃ precipitates (137 g); NaCl stays dissolved'),
      tr('蒸餾看沸點｜層析看滯留因數 Rf｜再結晶看溶解度斜率｜萃取看分配係數 KD', 'Distill: bp  |  Chromatog.: Rf  |  Recryst.: ΔS/ΔT  |  Extraction: KD')
    ];

    const row = board(c, titles[n - 1], footers[n - 1]);

    /* ── Step 1: 純物質 vs 混合物熔沸點曲線 ── */
    if (n === 1) {
      const X0 = 100, Z0 = 405;
      axes(c, X0, Z0, 445, 285, tr('加熱時間 t', 'Heating time t'), tr('溫度 T (°C)', 'Temp T (°C)'));

      const fx = s => X0 + s * 420;
      const fz = T => Z0 - (T - 20) * 2.5;

      [20, 60, 100].forEach(T => {
        line(c, X0 - 7, fz(T), X0, fz(T), d, 2);
        fitText(c, String(T), X0 - 12, fz(T), 22, d, 52, 'right');
      });
      line(c, X0, fz(100), 532, fz(100), rgba(w, 0.24), 1.8, true);

      const Tpure = s => (s <= 0.45 ? 25 + (75 / 0.45) * s : 100);
      const Tmix = s => (s <= 0.46 ? 25 + (78 / 0.46) * s : 103 + ((s - 0.46) / 0.54) * 12);

      const sMax = Math.max(0.03, q);
      const N = 60;
      const ptsPure = [], ptsMix = [];
      for (let i = 0; i <= N; i++) {
        const s = (i / N) * sMax;
        ptsPure.push([fx(s), fz(Tpure(s))]);
        ptsMix.push([fx(s), fz(Tmix(s))]);
      }
      polyCurve(c, ptsPure, b, 4);
      polyCurve(c, ptsMix, o, 4);

      const xp = fx(sMax), zp = fz(Tpure(sMax));
      const xm = fx(sMax), zm = fz(Tmix(sMax));
      glow(c, xp, zp, 18, b, 0.48);
      dot(c, xp, zp, b, 7.5);
      glow(c, xm, zm, 18, o, 0.48);
      dot(c, xm, zm, o, 7.5);

      if (q > 0.45) {
        const a = clamp((q - 0.45) / 0.25);
        line(c, fx(0.45), fz(100), fx(0.45), Z0, rgba(b, 0.35 * a), 1.8, true);
        fitText(c, tr('混合物：沸點持續上升', 'Mixture: rising range'), 395, 134, 22, rgba(o, a), 255);
        fitText(c, tr('純物質：固定沸點 100°C', 'Pure: flat 100°C'), 415, 240, 22, rgba(b, a), 280);
      }

      box(c, 320, 306, 218, 78, rgba(d, 0.38), rgba('#13352e', 0.82), 8, 2);
      fitText(c, tr('純水：', 'Water: ') + num(Tpure(sMax), 0) + ' °C', 429, 328, 22, b, 198);
      fitText(c, tr('食鹽水：', 'Brine: ') + num(Tmix(sMax), 0) + ' °C', 429, 362, 22, o, 198);

      row(0, tr('純物質：具固定組成與結構', 'Pure: fixed composition'), b, 24);
      row(1, tr('沸騰時汽液共存，溫度固定', 'Liquid–vapor eq. → flat T'), w, 23);
      row(2, tr('純水沸點 = 100 °C (1 atm)', 'Water bp = 100 °C (1 atm)'), b, 23);
      row(3, tr('混合物：沸騰時濃度漸增', 'Mixture: composition shifts'), o, 23);
      row(4, tr('食鹽水沸點 > 100 °C 且上升', 'Brine: bp > 100 °C & rising'), o, 23);
      row(5, tr('有無水平段 → 判別純物質', 'Flat plateau = pure sample'), g, 24);
      return;
    }

    /* ── Step 2: 分餾塔與沸點差 ── */
    if (n === 2) {
      const cx = 192, fy = 374, fr = 43;

      /* 加熱源 */
      glow(c, cx, 428, 26, o, 0.38 + 0.12 * Math.sin(p * Math.PI * 4));
      c.save();
      c.beginPath();
      c.moveTo(cx - 14, 434);
      c.quadraticCurveTo(cx, 408, cx + 14, 434);
      c.closePath();
      c.fillStyle = rgba(o, 0.78);
      c.fill();
      c.restore();
      fitText(c, tr('加熱', 'Heat'), 140, 428, 22, o, 85, 'right');

      /* 圓底燒瓶內混合液 */
      c.save();
      c.beginPath();
      c.arc(cx, fy, fr - 2, 0.08 * Math.PI, 0.92 * Math.PI);
      c.closePath();
      c.fillStyle = rgba(b, 0.32);
      c.fill();
      c.beginPath();
      c.ellipse(cx, fy + 6, fr - 5, 8, 0, 0, Math.PI * 2);
      c.fillStyle = rgba(y, 0.32);
      c.fill();
      c.restore();
      fitText(c, tr('乙醇+水', 'EtOH+H₂O'), 142, 376, 22, w, 98, 'right');

      /* 分餾塔填充柱與刺形分餾板 */
      c.save();
      const colGrad = c.createLinearGradient(0, 330, 0, 145);
      colGrad.addColorStop(0, rgba(o, 0.16));
      colGrad.addColorStop(0.55, rgba(b, 0.12));
      colGrad.addColorStop(1, rgba(y, 0.18));
      c.fillStyle = colGrad;
      c.fillRect(cx - 18, 138, 36, 196);
      c.restore();

      [202, 234, 266, 298].forEach((zy, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        line(c, cx - 18 * dir, zy, cx + 4 * dir, zy + 8, rgba(w, 0.55), 2);
      });

      /* 燒瓶與分餾塔玻璃外框 */
      c.save();
      c.strokeStyle = rgba(w, 0.82);
      c.lineWidth = 2.6;
      c.beginPath();
      c.arc(cx, fy, fr, -0.36 * Math.PI, 1.36 * Math.PI);
      c.stroke();
      line(c, cx - 18, 136, cx - 18, fy - fr * 0.88, rgba(w, 0.82), 2.6);
      line(c, cx + 18, 166, cx + 18, fy - fr * 0.88, rgba(w, 0.82), 2.6);
      line(c, cx + 18, 136, cx + 18, 150, rgba(w, 0.82), 2.6);
      line(c, cx - 18, 136, cx + 18, 136, rgba(w, 0.82), 2.6);
      c.restore();

      /* 塔頂溫度計 */
      line(c, cx, 110, cx, 156, rgba(w, 0.75), 3);
      dot(c, cx, 158, o, 5);

      /* 左側溫度梯度 */
      fitText(c, tr('塔內溫差', 'Gradient'), 102, 114, 22, w, 118);
      vec(c, 155, 318, 155, 152, y, 3);
      fitText(c, '78 °C', 143, 155, 23, y, 92, 'right');
      fitText(c, '90 °C', 143, 236, 22, d, 92, 'right');
      fitText(c, '100 °C', 143, 316, 23, o, 92, 'right');

      /* 冷凝管 (側管 (210,158) -> (467,270)) */
      const x1 = cx + 18, z1 = 158, x2 = 467, z2 = 270;
      const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz);
      const nx = -dz / L, nz = dx / L;

      /* 外層冷卻水套 */
      const jA = 0.16, jB = 0.84;
      const jx1 = lerp(x1, x2, jA), jz1 = lerp(z1, z2, jA);
      const jx2 = lerp(x1, x2, jB), jz2 = lerp(z1, z2, jB);
      c.save();
      c.beginPath();
      c.moveTo(jx1 + nx * 19, jz1 + nz * 19);
      c.lineTo(jx2 + nx * 19, jz2 + nz * 19);
      c.lineTo(jx2 - nx * 19, jz2 - nz * 19);
      c.lineTo(jx1 - nx * 19, jz1 - nz * 19);
      c.closePath();
      c.fillStyle = rgba(b, 0.18);
      c.fill();
      c.strokeStyle = rgba(b, 0.65);
      c.lineWidth = 2;
      c.stroke();
      c.restore();
      fitText(c, tr('冷凝管冷卻', 'Cold condenser'), 362, 166, 22, b, 170);

      /* 內管與滴嘴 */
      line(c, x1, z1 - 7, x2, z2 - 7, rgba(w, 0.8), 2.2);
      line(c, x1, z1 + 7, x2 - 6, z2 + 5, rgba(w, 0.8), 2.2);
      line(c, x2 - 5, z2 + 4, x2 - 5, 294, rgba(w, 0.8), 2.2);
      line(c, x2 + 3, z2 - 4, x2 + 3, 294, rgba(w, 0.8), 2.2);

      /* 收集燒杯 */
      beaker(c, 425, 318, 84, 92, 0.2 + 0.42 * q, y);
      fitText(c, tr('餾出乙醇 (78°C)', 'Ethanol (78 °C)'), 467, 434, 22, y, 188);

      /* 水蒸氣粒子 (b)：上升至中段即凝結回流 */
      for (let j = 0; j < 5; j++) {
        const u = (j / 5 + p * 1.15) % 1;
        let wx, wz;
        if (u < 0.55) {
          const f = u / 0.55;
          wx = cx + Math.sin(f * 5 + j * 1.7) * 7;
          wz = lerp(366, 232, f);
          glow(c, wx, wz, 11, b, 0.36);
          dot(c, wx, wz, b, 5);
        } else {
          const f = (u - 0.55) / 0.45;
          wx = cx + (j % 2 === 0 ? -12 : 12);
          wz = lerp(232, 364, f);
          dot(c, wx, wz, b, 4.5);
        }
      }
      fitText(c, tr('水蒸氣凝結回流', 'H₂O refluxes'), 326, 304, 22, b, 168);
      vec(c, 242, 298, 215, 268, rgba(b, 0.85), 2.8);

      /* 乙醇蒸氣粒子 (y)：升至塔頂 -> 冷凝管 -> 滴入燒杯 */
      for (let i = 0; i < 9; i++) {
        const u = (i / 9 + p * 0.95) % 1;
        let ex, ez;
        if (u < 0.42) {
          const f = u / 0.42;
          ex = cx + Math.cos(f * 6 + i) * 6;
          ez = lerp(364, 158, f);
          glow(c, ex, ez, 12, y, 0.42);
          dot(c, ex, ez, y, 5.2);
        } else if (u < 0.84) {
          const f = (u - 0.42) / 0.42;
          ex = lerp(x1, x2 - 1, f);
          ez = lerp(z1, z2, f);
          if (f < 0.5) glow(c, ex, ez, 11, y, 0.35);
          dot(c, ex, ez, y, 5.2);
        } else {
          const f = (u - 0.84) / 0.16;
          ex = x2 - 1;
          ez = lerp(294, 356, f * f);
          dot(c, ex, ez, y, 5.5);
        }
      }

      row(0, tr('適用：互溶且具沸點差的液體', 'Miscible liquids with Δbp'), w, 23);
      row(1, tr('塔底 100 °C → 塔頂 78 °C', '100 °C bottom → 78 °C top'), o, 23);
      row(2, tr('塔內多次「汽化 ⇄ 凝結」分離', 'Repeated boil & condense'), w, 23);
      row(3, tr('低沸點乙醇（78°C）塔頂餾出', 'Ethanol (78 °C) exits top'), y, 23);
      row(4, tr('高沸點水（100°C）中途回流', 'Water (100 °C) falls back'), b, 23);
      row(5, tr('應用：原油分餾、酒類提純', 'Ex: crude oil refining'), g, 23);
      return;
    }

    /* ── Step 3: 濾紙層析與 Rf 定量 ── */
    if (n === 3) {
      const tx = 124, tz = 112, twd = 186, tht = 320;
      const px = 164, pwd = 106, cx = px + pwd / 2;
      const z0 = 376, scale = 28; /* 1 cm = 28 px */

      /* 展開槽與頂蓋 */
      box(c, tx, tz, twd, tht, rgba(w, 0.72), rgba('#13352e', 0.45), 6, 2.5);
      box(c, tx - 8, tz - 7, twd + 16, 8, rgba(w, 0.85), '#1d443a', 3, 2);

      /* 濾紙條 */
      box(c, px, 122, pwd, 296, rgba(w, 0.65), '#1b3d33', 2, 2);

      /* 底部展開液 (液面 z = 398，低於原點 z0 = 376) */
      c.save();
      c.fillStyle = rgba(b, 0.28);
      c.fillRect(tx + 2, 398, twd - 4, 32);
      line(c, tx + 2, 398, tx + twd - 2, 398, rgba(b, 0.88), 2.2);
      c.restore();
      fitText(c, tr('展開液', 'Eluent'), 115, 414, 22, b, 78, 'right');

      /* 濕潤溶劑上升區與前緣 d_s = 8.0 cm */
      const ds = 8.0 * q;
      const d2 = 6.0 * q;
      const d1 = 2.8 * q;
      const zFront = z0 - ds * scale;
      const z2 = z0 - d2 * scale;
      const z1 = z0 - d1 * scale;

      c.save();
      c.fillStyle = rgba(b, 0.14);
      c.fillRect(px + 2, zFront, pwd - 4, 398 - zFront);
      c.restore();

      if (q > 0.02) {
        line(c, px, zFront, px + pwd, zFront, b, 2.6, true);
      }
      if (q > 0.25) {
        const a = clamp((q - 0.25) / 0.2);
        line(c, 119, zFront, px, zFront, rgba(b, 0.5 * a), 1.5, true);
        fitText(c, tr('前緣', 'Front'), 115, zFront, 22, rgba(b, a), 78, 'right');
      }

      /* 起始線 (原點 0 cm) */
      line(c, px, z0, px + pwd, z0, rgba(w, 0.78), 2, true);
      line(c, 119, z0, px, z0, rgba(d, 0.5), 1.5, true);
      fitText(c, tr('原點 0', 'Origin'), 115, z0, 22, d, 78, 'right');
      circ(c, cx, z0, 6, rgba(d, 0.65), 1.6, true);

      /* 兩個分離色素斑點 */
      glow(c, cx, z1, 17, y, 0.45);
      ball(c, cx, z1, 8.5, y);
      glow(c, cx, z2, 17, o, 0.45);
      ball(c, cx, z2, 8.5, o);

      /* 右側距離標示箭頭 (x = 334, 366, 398) */
      line(c, px + pwd, z0, 406, z0, rgba(d, 0.45), 1.5, true);
      if (z0 - z1 > 8) {
        line(c, cx + 10, z1, 342, z1, rgba(y, 0.5), 1.5, true);
        vec(c, 334, z0, 334, z1, y, 3.2);
      }
      if (z0 - z2 > 8) {
        line(c, cx + 10, z2, 374, z2, rgba(o, 0.5), 1.5, true);
        vec(c, 366, z0, 366, z2, o, 3.2);
      }
      if (z0 - zFront > 8) {
        line(c, px + pwd, zFront, 406, zFront, rgba(b, 0.5), 1.5, true);
        vec(c, 398, z0, 398, zFront, b, 3.2);
      }

      /* 右側固定無重疊讀數列 (x = 414..558) */
      fitText(c, 'dₛ = ' + num(ds, 1) + ' cm', 414, 152, 22, b, 148, 'left');
      fitText(c, 'd₂ = ' + num(d2, 1) + ' cm', 414, 210, 22, o, 148, 'left');
      fitText(c, 'Rf₂ = 0.75', 414, 238, 22, rgba(o, 0.4 + 0.6 * q), 148, 'left');
      fitText(c, 'd₁ = ' + num(d1, 1) + ' cm', 414, 298, 22, y, 148, 'left');
      fitText(c, 'Rf₁ = 0.35', 414, 326, 22, rgba(y, 0.4 + 0.6 * q), 148, 'left');

      row(0, tr('固定相：濾紙纖維吸附的水', 'Stationary: H₂O on paper'), w, 23);
      row(1, tr('流動相：毛細上升的展開液', 'Mobile: rising eluent'), b, 23);
      row(2, tr('親流動相強 → 跑得遠、Rf 大', 'More mobile-philic → ↑Rf'), o, 23);
      row(3, 'Rf₂ = 6.0 / 8.0 = 0.75', o, 25);
      row(4, 'Rf₁ = 2.8 / 8.0 = 0.35', y, 25);
      row(5, tr('原點須高於液面，防樣品溶失', 'Origin stays above eluent'), g, 23);
      return;
    }

    /* ── Step 4: 再結晶與溶解度曲線 ── */
    if (n === 4) {
      const X0 = 96, Z0 = 402;
      axes(c, X0, Z0, 328, 278, '', '');
      fitText(c, tr('溶解度 (g / 100g 水)', 'Solubility (g/100g H₂O)'), 104, 112, 22, d, 270, 'left');
      fitText(c, '°C', 426, 424, 22, d, 36, 'left');

      const fx = T => X0 + T * 3.35;
      const fz = S => Z0 - S * 1.45;

      [20, 50, 80].forEach(T => {
        line(c, fx(T), Z0, fx(T), Z0 + 7, d, 2);
        fitText(c, String(T), fx(T), Z0 + 22, 22, d, 44);
      });
      [50, 100, 150].forEach(S => {
        line(c, X0 - 7, fz(S), X0, fz(S), d, 2);
        fitText(c, String(S), X0 - 12, fz(S), 22, d, 48, 'right');
      });

      /* KNO3 陡峭曲線 (0°C:14, 20°C:32, 80°C:169) 與 NaCl 平坦線 (~36 g) */
      const Sk = T => 14 + 0.55 * T + 0.01734375 * T * T;
      const Sn = T => 35.7 + 0.03 * T;

      const ptsK = [], ptsN = [];
      for (let T = 0; T <= 84; T += 2) {
        ptsK.push([fx(T), fz(Sk(T))]);
        ptsN.push([fx(T), fz(Sn(T))]);
      }
      polyCurve(c, ptsN, b, 3.5);
      polyCurve(c, ptsK, y, 4);

      fitText(c, 'KNO₃', 336, 148, 24, y, 90, 'right');
      fitText(c, '169 g', 376, 152, 22, y, 64, 'left');
      fitText(c, 'NaCl (~36 g)', 295, 375, 22, b, 145);

      /* 由 80°C 冷卻至 20°C */
      const Tcur = 80 - 60 * q;
      const Scur = Sk(Tcur);
      const z80 = fz(169);
      const xCur = fx(Tcur), zCur = fz(Scur);

      /* 析出量陰影與向下箭頭 */
      if (q > 0.03) {
        c.save();
        c.beginPath();
        c.moveTo(fx(80), z80);
        c.lineTo(xCur, z80);
        for (let t = Tcur; t <= 80; t += 2) c.lineTo(fx(t), fz(Sk(t)));
        c.closePath();
        c.fillStyle = rgba(g, 0.16);
        c.fill();
        c.restore();

        line(c, xCur, z80, fx(80), z80, rgba(y, 0.55), 2, true);
        if (zCur - z80 > 14) {
          vec(c, xCur, z80, xCur, zCur - 8, g, 3.5);
        }
      }

      dot(c, fx(80), z80, rgba(y, 0.7), 5.5);
      glow(c, xCur, zCur, 18, y, 0.5);
      dot(c, xCur, zCur, y, 8);

      const dm = Math.max(0, 169 - Scur);
      fitText(c, 'Δm = ' + num(dm, 0) + ' g ↓', 218, 200, 24, g, 170);
      if (q > 0.78) {
        const a = clamp((q - 0.78) / 0.18);
        fitText(c, '32 g', 154, 326, 22, rgba(y, a), 56, 'right');
      }

      /* 右下冷卻結晶燒杯 (x = 474..556, y = 268..398) */
      beaker(c, 474, 268, 82, 130, 0.72, b);
      fitText(c, num(Tcur, 0) + ' °C', 515, 240, 24, Tcur > 45 ? o : b, 95);
      fitText(c, tr('析出晶體', 'Crystals'), 515, 424, 22, y, 104);

      /* 留於母液的少量 NaCl 微粒 */
      for (let i = 0; i < 5; i++) {
        const sx = 490 + ((i * 13) % 52) + Math.sin(p * 5 + i * 1.9) * 3;
        const sz = 314 + (i % 3) * 18 + Math.cos(p * 4 + i) * 2.5;
        dot(c, sx, sz, b, 3.2);
      }

      /* 底部生長並閃耀的 KNO3 晶體 */
      const cPos = [-24, -14, -5, 5, 14, 23, -10, 9];
      cPos.forEach((dx, i) => {
        const sc = clamp(q * 1.25 - i * 0.08, 0, 1);
        if (sc <= 0) return;
        const cx0 = 515 + dx;
        const cz0 = 388 - (i >= 6 ? 10 : 0);
        const r = (6 + (i % 2) * 2) * sc;
        c.save();
        c.beginPath();
        c.moveTo(cx0, cz0 - r);
        c.lineTo(cx0 + r * 0.85, cz0);
        c.lineTo(cx0, cz0 + r * 0.65);
        c.lineTo(cx0 - r * 0.85, cz0);
        c.closePath();
        c.fillStyle = rgba(y, 0.9);
        c.fill();
        c.strokeStyle = w;
        c.lineWidth = 1.2;
        c.stroke();
        c.restore();
      });
      if (q > 0.35) {
        const sp = 0.55 + 0.45 * Math.sin(p * Math.PI * 6);
        line(c, 502, 372, 510, 372, rgba(w, sp), 2);
        line(c, 506, 368, 506, 376, rgba(w, sp), 2);
        line(c, 524, 377, 532, 377, rgba(w, 1.1 - sp * 0.5), 2);
        line(c, 528, 373, 528, 381, rgba(w, 1.1 - sp * 0.5), 2);
      }

      row(0, tr('提純含少量 NaCl 的 KNO₃', 'Purify KNO₃ with trace NaCl'), w, 23);
      row(1, tr('80 °C 飽和：溶 169 g KNO₃', '80 °C sat.: 169 g KNO₃'), y, 23);
      row(2, tr('冷卻至 20 °C：僅溶 32 g', 'Cooled to 20 °C: holds 32 g'), y, 23);
      row(3, tr('析出量 = 169 − 32 = 137 g', 'Yield = 169 − 32 = 137 g'), g, 23);
      row(4, tr('NaCl 溶解度平坦，留於母液', 'Flat NaCl stays dissolved'), b, 23);
      row(5, tr('趁冷過濾，收集高純度晶體', 'Filter cold to get pure KNO₃'), w, 23);
      return;
    }

    /* ── Step 5: 萃取分配與分離總結 ── */
    const cx = 244;
    const hw = z => {
      if (z < 148) return 12;
      if (z < 232) return 12 + 72 * Math.sin(((z - 148) / 84) * (Math.PI / 2));
      return 8 + 76 * Math.pow(clamp((364 - z) / 132, 0, 1), 0.82);
    };

    const zTop = 180, zMid = 262, zBot = 364;

    const fillLayer = (za, zb, col1, col2) => {
      c.save();
      c.beginPath();
      for (let z = za; z <= zb; z += 3) {
        const x = cx - hw(z) + 2;
        if (z === za) c.moveTo(x, z);
        else c.lineTo(x, z);
      }
      for (let z = zb; z >= za; z -= 3) {
        c.lineTo(cx + hw(z) - 2, z);
      }
      c.closePath();
      c.fillStyle = col1;
      c.fill();
      if (col2) {
        c.fillStyle = col2;
        c.fill();
      }
      c.restore();
    };

    /* 上層有機層 (正己烷 y，隨 I2 萃取漸呈紫紅琥珀色) 與下層水層 (b) */
    fillLayer(zTop, zMid, rgba(y, 0.28), rgba(k, 0.28 * q));
    fillLayer(zMid, zBot, rgba(b, 0.30), rgba(k, 0.20 * (1 - 0.85 * q)));

    /* 兩相界面與上液面 2.5D 橢圓 */
    c.save();
    c.beginPath();
    c.ellipse(cx, zMid, hw(zMid) - 2, 6.5, 0, 0, Math.PI * 2);
    c.fillStyle = rgba(w, 0.14);
    c.fill();
    c.strokeStyle = rgba(w, 0.78);
    c.lineWidth = 2;
    c.stroke();

    c.beginPath();
    c.ellipse(cx, zTop, hw(zTop) - 2, 5.5, 0, 0, Math.PI * 2);
    c.fillStyle = rgba(y, 0.35);
    c.fill();
    c.strokeStyle = rgba(y, 0.88);
    c.lineWidth = 2;
    c.stroke();
    c.restore();

    /* I2 溶質粒子 (k)：12 顆跨界面進入上層有機相，2 顆留於水相達分配平衡 */
    const seeds = [
      [-30, 304, -44, 210], [22, 316, 36, 204], [-12, 286, -16, 236],
      [14, 334, 22, 228], [-18, 326, -32, 242], [6, 298, 8, 198],
      [-36, 282, -48, 226], [34, 288, 46, 222], [-4, 344, -6, 214],
      [20, 306, 28, 244], [-18, 314, -24, 196], [10, 322, 14, 234]
    ];
    seeds.forEach(([dx0, z0p, dx1, z1p], i) => {
      const qi = clamp((q - i * 0.038) / 0.54);
      const ease = qi * qi * (3 - 2 * qi);
      const wig = Math.sin(p * 6 + i * 1.9) * 2.5;
      const px0 = cx + lerp(dx0, dx1, ease) + wig;
      const pz0 = lerp(z0p, z1p, ease);
      glow(c, px0, pz0, 11, k, 0.4);
      dot(c, px0, pz0, k, 5.2);
    });
    /* 水層殘留平衡微粒 */
    [[-14, 296], [15, 330]].forEach(([dx0, z0p], i) => {
      const px0 = cx + dx0 + Math.cos(p * 5 + i * 2.4) * 2.5;
      dot(c, px0, z0p, k, 4.8);
    });

    /* 跨界面萃取方向箭頭 */
    vec(c, cx - 22, 282, cx - 22, 242, rgba(k, 0.85), 3);
    vec(c, cx + 22, 282, cx + 22, 242, rgba(k, 0.85), 3);

    /* 分液漏斗玻璃塞、梨形外框、活栓與下管 */
    box(c, cx - 16, 104, 32, 10, rgba(w, 0.8), '#1a3d34', 4, 2);
    box(c, cx - 9, 114, 18, 18, rgba(w, 0.75), '#16352d', 2, 2);

    c.save();
    c.strokeStyle = rgba(w, 0.84);
    c.lineWidth = 2.6;
    [-1, 1].forEach(sgn => {
      c.beginPath();
      for (let z = 132; z <= zBot; z += 3) {
        const x = cx + sgn * hw(z);
        if (z === 132) c.moveTo(x, z);
        else c.lineTo(x, z);
      }
      c.stroke();
    });
    c.restore();

    /* 活栓與漏斗下管 */
    box(c, cx - 24, 368, 48, 9, o, '#2a352f', 4, 2);
    box(c, cx - 11, 364, 22, 17, rgba(w, 0.82), '#17362e', 3, 2);
    line(c, cx - 5, 381, cx - 5, 430, rgba(w, 0.8), 2.2);
    line(c, cx + 5, 381, cx + 5, 436, rgba(w, 0.8), 2.2);
    line(c, cx - 5, 430, cx + 5, 436, rgba(w, 0.8), 2);

    /* 左側上下層標示 (x <= 148) */
    fitText(c, tr('有機層', 'Organic'), 148, 208, 23, y, 110, 'right');
    fitText(c, tr('正己烷', 'Hexane'), 148, 236, 22, d, 110, 'right');
    fitText(c, tr('水層', 'Aqueous'), 148, 298, 23, b, 110, 'right');
    fitText(c, 'H₂O', 148, 326, 22, d, 110, 'right');

    /* 右側分配係數與操作重點 (x = 346..564) */
    fitText(c, tr('I₂ 轉移至有機層', 'I₂ enters organic'), 455, 194, 22, k, 206);
    fitText(c, tr('同類互溶（非極性）', 'Nonpolar affinity'), 455, 224, 22, y, 206);

    box(c, 346, 264, 218, 92, rgba(k, 0.58), rgba('#13352e', 0.86), 8, 2.2);
    fitText(c, 'KD = C(org) / C(aq)', 455, 292, 22, w, 198);
    fitText(
      c,
      q > 0.68 ? tr('KD ≫ 1（萃取完成）', 'KD ≫ 1 (extracted)') : tr('I₂ 跨界面萃取中', 'Extracting I₂…'),
      455,
      330,
      22,
      q > 0.68 ? g : k,
      198
    );

    fitText(c, tr('下層由活栓放出', 'Drain lower layer'), 455, 390, 22, d, 212);
    fitText(c, tr('上層由上口倒出', 'Pour top from neck'), 455, 420, 22, d, 212);

    row(0, tr('兩液體互不相溶 → 分上下層', 'Immiscible liquids separate'), w, 23);
    row(1, tr('正己烷（上層）／水（下層）', 'Hexane (top) / H₂O (bottom)'), y, 23);
    row(2, tr('I₂ 非極性 → 富集於正己烷層', 'Nonpolar I₂ prefers hexane'), k, 23);
    row(3, tr('分餾：沸點差｜層析：Rf 差異', 'Distill: Δbp | Chromatog: Rf'), b, 22);
    row(4, tr('再結晶：溶解度對溫度斜率差', 'Recryst.: solubility slope'), o, 23);
    row(5, tr('萃取：兩溶劑中分配係數 KD', 'Extraction: partition KD'), g, 23);
  }, [5, 5, 5, 5, 5]);
})();
