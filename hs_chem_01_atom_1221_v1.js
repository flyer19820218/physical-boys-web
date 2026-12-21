/* hs_chem_01 Animation 3: 原子內部結構：荷質比、油滴、拉塞福散射與基本粒子 (cvs-atom, 960 × 540) */
(() => {
  'use strict';
  const {
    w, d, b, y, o, g, k,
    clamp, phase, lerp, rgba,
    fitText, line, vec, dot, circ, ball, box, board, mount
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

  /* 繪製克魯克斯／湯姆森玻璃陰極射線管外殼 */
  function drawGlassTube(c) {
    c.save();
    c.beginPath();
    c.moveTo(56, 222);
    c.lineTo(192, 222);
    c.bezierCurveTo(214, 222, 214, 166, 240, 166);
    c.lineTo(418, 166);
    c.bezierCurveTo(458, 166, 486, 150, 518, 150);
    c.quadraticCurveTo(542, 150, 542, 250);
    c.quadraticCurveTo(542, 350, 518, 350);
    c.bezierCurveTo(486, 350, 458, 334, 418, 334);
    c.lineTo(240, 334);
    c.bezierCurveTo(214, 334, 214, 278, 192, 278);
    c.lineTo(56, 278);
    c.quadraticCurveTo(44, 278, 44, 250);
    c.quadraticCurveTo(44, 222, 56, 222);
    c.closePath();

    const gr = c.createLinearGradient(0, 150, 0, 350);
    gr.addColorStop(0, rgba(w, 0.08));
    gr.addColorStop(0.5, rgba(b, 0.04));
    gr.addColorStop(1, rgba(w, 0.07));
    c.fillStyle = gr;
    c.fill();
    c.strokeStyle = rgba(w, 0.52);
    c.lineWidth = 2.4;
    c.stroke();

    /* 右側螢光屏塗層弧面 */
    c.beginPath();
    c.moveTo(522, 154);
    c.quadraticCurveTo(539, 250, 522, 346);
    c.strokeStyle = rgba(g, 0.65);
    c.lineWidth = 5;
    c.lineCap = 'round';
    c.stroke();
    c.restore();
  }

  /* 計算陰極射線電子束在任意 x 處的垂直座標 z(x, deflect) */
  function crtBeamZ(x, deflect) {
    const z0 = 250;
    const x1 = 232, x2 = 388;
    const maxLiftInside = 28;
    if (x <= x1) return z0;
    if (x <= x2) {
      const u = (x - x1) / (x2 - x1);
      return z0 - deflect * maxLiftInside * u * u;
    }
    const slope = -deflect * (2 * maxLiftInside) / (x2 - x1);
    return z0 - deflect * maxLiftInside + slope * (x - x2);
  }

  mount('atom', (c, {n, p}) => {
    /* ==================== STEP 1: 陰極射線管與荷質比 e/m ==================== */
    if (n === 1) {
      const row = board(
        c,
        tr('步驟 1｜湯姆森陰極射線管與荷質比 e/m', 'Step 1 | Thomson Cathode Ray Tube & e/m'),
        tr('qE = qvB ⇒ v = E/B ⇒ e/m = 1.76×10¹¹ C/kg（與陰極材質無關）', 'qE = qvB ⇒ v = E/B ⇒ e/m = 1.76×10¹¹ C/kg (same for all metals)')
      );

      const qBeam = ease(phase(p, 0.0, 0.26));
      const qE = ease(phase(p, 0.25, 0.58));
      const qB = ease(phase(p, 0.58, 0.90));
      const deflect = qE * (1 - qB);

      /* 上方標示列：正極板 (+) 與螢光屏 */
      box(c, 224, 102, 172, 36, rgba(o, 0.35 + 0.6 * qE), '#13352e', 8, 2);
      fitText(c, tr('正極板 (+)', '+ Plate (+)'), 310, 120, 22, qE > 0.05 ? o : d, 158);
      line(c, 310, 138, 310, 176, rgba(o, 0.35 + 0.55 * qE), 2.2);

      fitText(c, tr('螢光屏', 'Screen'), 496, 120, 22, g, 120);
      line(c, 514, 134, 524, 154, rgba(g, 0.45), 1.8);

      /* 玻璃管外殼 */
      drawGlassTube(c);

      /* 陰極 (−) 與狹縫陽極 (+) */
      line(c, 45, 250, 78, 250, rgba(b, 0.75), 3);
      box(c, 74, 229, 9, 42, b, rgba(b, 0.55), 3, 2);
      line(c, 78, 229, 78, 198, rgba(b, 0.55), 2);
      fitText(c, tr('陰極 (−)', 'Cathode (−)'), 108, 182, 22, b, 156);

      box(c, 158, 224, 9, 18, o, rgba(o, 0.55), 2, 2);
      box(c, 158, 258, 9, 18, o, rgba(o, 0.55), 2, 2);
      line(c, 162, 276, 162, 300, rgba(o, 0.55), 2);
      fitText(c, tr('陽極 (+)', 'Anode (+)'), 152, 316, 22, o, 136);

      /* 平行電場極板（上 + 下 −） */
      box(c, 232, 176, 156, 9, o, rgba(o, 0.28 + 0.55 * qE), 3, 2);
      box(c, 232, 315, 156, 9, b, rgba(b, 0.28 + 0.55 * qE), 3, 2);
      line(c, 288, 324, 288, 358, rgba(b, 0.35 + 0.55 * qE), 2.2);

      /* 下方標示列：負極板 (−) 與磁場 ⊗ B */
      box(c, 204, 358, 168, 36, rgba(b, 0.35 + 0.6 * qE), '#13352e', 8, 2);
      fitText(c, tr('負極板 (−)', '− Plate (−)'), 288, 376, 22, qE > 0.05 ? b : d, 156);

      box(c, 382, 358, 174, 36, rgba(y, 0.3 + 0.65 * qB), '#13352e', 8, 2);
      fitText(c, tr('⊗ 磁場 B', '⊗ B-Field'), 469, 376, 22, qB > 0.05 ? y : d, 160);

      /* 電場線（淡向下箭頭）與垂直入紙面磁場記號 ⊗ */
      if (qE > 0.03) {
        [252, 368].forEach(ex => {
          vec(c, ex, 192, ex, 308, rgba(o, 0.22 * qE), 2);
        });
      }
      if (qB > 0.03) {
        [
          [258, 212], [364, 212],
          [258, 288], [364, 288]
        ].forEach(([bx, bz]) => bCross(c, bx, bz, 9, y, 0.62 * qB));
      }

      /* 當 B 開啟拉直後，保留「僅加電場 E」上偏虛線殘影供對照 */
      if (qB > 0.04) {
        c.save();
        c.beginPath();
        for (let x = 232; x <= 528; x += 6) {
          const zz = crtBeamZ(x, 1);
          if (x === 232) c.moveTo(x, zz);
          else c.lineTo(x, zz);
        }
        c.strokeStyle = rgba(b, 0.36 * qB);
        c.lineWidth = 2.2;
        c.setLineDash([6, 6]);
        c.stroke();
        c.restore();
        dot(c, 528, crtBeamZ(528, 1), rgba(b, 0.45 * qB), 4.5);
      }

      if (qE > 0.28) {
        fitText(
          c,
          tr('僅電場 E', 'E only'),
          462, 184, 22,
          rgba(b, 0.5 + 0.45 * (1 - 0.5 * qB)),
          112
        );
      }

      /* 主陰極射線電子束（青藍發光束 + 運動電子亮點） */
      if (qBeam > 0.01) {
        const xEnd = lerp(83, 529, qBeam);
        c.save();
        c.beginPath();
        for (let x = 83; x <= xEnd; x += 5) {
          const zz = crtBeamZ(x, deflect);
          if (x === 83) c.moveTo(x, zz);
          else c.lineTo(x, zz);
        }
        c.strokeStyle = rgba(b, 0.28);
        c.lineWidth = 9;
        c.lineCap = 'round';
        c.stroke();

        c.strokeStyle = b;
        c.lineWidth = 3.6;
        c.stroke();
        c.restore();

        for (let i = 0; i < 5; i++) {
          const frac = ((i / 5) + p * 1.6) % 1;
          const px = lerp(86, 526, frac);
          if (px <= xEnd) {
            const pz = crtBeamZ(px, deflect);
            dot(c, px, pz, w, 3.2);
          }
        }

        if (qBeam > 0.96) {
          const zHit = crtBeamZ(529, deflect);
          glow(c, 529, zHit, 22, g, 0.72);
          dot(c, 529, zHit, y, 5.5);
        }
      }

      /* 極板中央代表電子的受力向量：↑ qE 與 ↓ qvB */
      if (qE > 0.12) {
        const ez = crtBeamZ(310, deflect);
        dot(c, 310, ez, b, 6);
        vec(c, 310, ez - 7, 310, ez - 7 - 40 * qE, o, 3.8);
        fitText(c, 'qE', 340, ez - 28, 22, o, 54);
        if (qB > 0.12) {
          vec(c, 310, ez + 7, 310, ez + 7 + 40 * qB, y, 3.8);
          fitText(c, 'qvB', 344, ez + 30, 22, y, 62);
        }
      }

      if (qB > 0.55) {
        fitText(c, tr('E、B 平衡', 'Balanced'), 464, 278, 22, g, 118);
      }

      /* 底部動態結論列 */
      box(c, 46, 404, 516, 40, rgba(g, 0.38 + 0.58 * qB), '#13352e', 10, 2.2);
      const statusMsg = p < 0.27
        ? tr('高壓放電：陰極射出電子束 e⁻', 'Cathode emits fast e⁻ beam')
        : p < 0.59
          ? tr('加電場 E：偏向正極板 → 帶負電', 'E-field bends beam to + plate (−q)')
          : tr('qE = qvB 平衡 → e/m = 1.76×10¹¹ C/kg', 'qE = qvB → e/m = 1.76×10¹¹ C/kg');
      fitText(c, statusMsg, 304, 424, 22, p < 0.27 ? b : p < 0.59 ? y : g, 496);

      row(0, tr('湯姆森（1897）陰極射線', 'Thomson (1897) CRT Ray'), y);
      row(1, tr('射線偏向正極板 → 帶負電', 'Bends to + plate → −q'), b);
      row(2, tr('加磁場 B 平衡向上靜電力', 'B-field balances qE = qvB'), w);
      row(3, tr('直線通過速率 v = E / B', 'Straight beam: v = E / B'), y);
      row(4, tr('e/m = 1.76 × 10¹¹ C/kg', 'e/m = 1.76 × 10¹¹ C/kg'), o);
      row(5, tr('與陰極金屬材質無關！', 'Same for all metals → e⁻'), g);
      return;
    }

    /* ==================== STEP 2: 密立坎油滴實驗 ==================== */
    if (n === 2) {
      const row = board(
        c,
        tr('步驟 2｜密立坎油滴實驗與基本電荷 e', 'Step 2 | Millikan Oil Drop & Elementary Charge e'),
        tr('qE = mg  ⇒  q = n·e（e = 1.60×10⁻¹⁹ C） ⇒  mₑ = 9.11×10⁻³¹ kg', 'qE = mg  ⇒  q = n·e (e = 1.60×10⁻¹⁹ C)  ⇒  mₑ = 9.11×10⁻³¹ kg')
      );

      const qFall = ease(phase(p, 0.0, 0.34));
      const qXray = phase(p, 0.06, 0.34);
      const qBal = ease(phase(p, 0.30, 0.72));
      const qQuant = ease(phase(p, 0.50, 0.94));

      /* 左側油滴觀測室 */
      box(c, 46, 132, 280, 232, rgba(d, 0.32), rgba(b, 0.03), 10, 1.8);

      /* 上極板 (+)（中央留噴霧小孔）與下極板 (−) */
      fitText(c, tr('上極板 (+) 可調高壓', 'Top Plate (+)'), 186, 110, 22, o, 266);
      box(c, 52, 134, 120, 11, o, rgba(o, 0.4 + 0.5 * qBal), 3, 2);
      box(c, 200, 134, 120, 11, o, rgba(o, 0.4 + 0.5 * qBal), 3, 2);

      box(c, 52, 351, 268, 11, b, rgba(b, 0.4 + 0.5 * qBal), 3, 2);
      fitText(c, tr('下極板 (−) 靜電斥力', 'Bottom Plate (−)'), 186, 382, 22, b, 266);

      /* 均勻電場線 E ↓ */
      if (qBal > 0.04) {
        [80, 134, 242, 296].forEach(ex => {
          vec(c, ex, 154, ex, 342, rgba(o, 0.2 * qBal), 2);
        });
      }

      /* X 射線游離脈衝（使油滴帶負電 q = 3e） */
      if (qXray > 0.01 && qXray < 0.99) {
        const xWave = lerp(58, 170, qXray);
        c.save();
        c.beginPath();
        for (let t = 0; t <= 28; t += 2) {
          const wx = xWave - 28 + t;
          const wz = 220 + Math.sin(t * 0.75) * 6;
          if (t === 0) c.moveTo(wx, wz);
          else c.lineTo(wx, wz);
        }
        c.strokeStyle = k;
        c.lineWidth = 2.6;
        c.stroke();
        c.restore();
      }
      if (p > 0.08) {
        fitText(c, 'X-ray', 100, 210, 22, rgba(k, 0.82), 92);
        fitText(c, 'q = 3e⁻', 100, 250, 22, b, 98);
      }

      /* 油滴落下後受靜電力減速並鎖定靜止懸浮 */
      const settle = Math.sin(qBal * Math.PI) * 7 * (1 - qBal);
      const zDrop = lerp(154, 248, qFall) + settle;

      glow(c, 186, zDrop, 28, y, 0.35 + 0.25 * qBal);
      ball(c, 186, zDrop, 14, y);
      if (p > 0.14) {
        [0, 2.09, 4.19].forEach(ang => {
          const a = ang + p * 2.2;
          dot(c, 186 + Math.cos(a) * 16, zDrop + Math.sin(a) * 16, b, 3.2);
        });
      }

      /* 向下重力 mg 與向上靜電力 qE 向量 */
      vec(c, 186, zDrop + 16, 186, zDrop + 72, o, 4.2);
      fitText(c, 'mg ↓', 246, zDrop + 46, 22, o, 86);

      if (qBal > 0.05) {
        vec(c, 186, zDrop - 16, 186, zDrop - 16 - 56 * qBal, b, 4.2);
        if (qBal > 0.18) {
          fitText(c, 'qE ↑', 246, zDrop - 46, 22, b, 86);
        }
      }

      /* 右側子圖卡：電量量子化階梯 q = n·e */
      box(c, 338, 122, 228, 268, rgba(y, 0.42), '#13352e', 10, 2);
      fitText(c, tr('電量階梯 q = n·e', 'Charge q = n·e'), 452, 148, 22, y, 214);

      const bars = [
        {lbl: '1e', n: 1, z: 194, hi: false},
        {lbl: '2e', n: 2, z: 236, hi: false},
        {lbl: '3e', n: 3, z: 278, hi: true},
        {lbl: '4e', n: 4, z: 320, hi: false}
      ];
      bars.forEach(item => {
        const bw = Math.max(4, item.n * 31 * qQuant);
        fitText(c, item.lbl, 370, item.z, 22, item.hi ? y : w, 40);
        box(
          c, 398, item.z - 10, bw, 20,
          item.hi ? y : b,
          rgba(item.hi ? y : b, item.hi ? 0.62 : 0.36),
          5, 1.8
        );
      });
      fitText(c, 'e = 1.60×10⁻¹⁹ C', 452, 366, 22, g, 220);

      /* 底部結論框 */
      box(c, 46, 404, 520, 40, rgba(g, 0.4 + 0.55 * qQuant), '#13352e', 10, 2.2);
      fitText(
        c,
        tr('結合荷質比 e/m ⇒ mₑ = 9.11×10⁻³¹ kg', 'With e/m ⇒ mₑ = 9.11 × 10⁻³¹ kg'),
        306, 424, 22, g, 500
      );

      row(0, tr('密立坎（1909）油滴實驗', 'Millikan (1909) Oil Drop'), y);
      row(1, tr('X 射線使微小油滴帶負電', 'X-rays charge oil drop −q'), b);
      row(2, tr('調電壓使靜電力平衡重力', 'Tune E so qE balances mg'), w);
      row(3, tr('油滴靜止懸浮：qE = mg', 'Drop suspended: qE = mg'), y);
      row(4, tr('電量量子化：q = n·e', 'Quantized charge: q = n·e'), o);
      row(5, tr('e = 1.60×10⁻¹⁹ C 得 mₑ', 'e = 1.60×10⁻¹⁹ C → mₑ'), g);
      return;
    }

    /* ==================== STEP 3: 拉塞福 α 粒子金箔散射 ==================== */
    if (n === 3) {
      const row = board(
        c,
        tr('步驟 3｜拉塞福 α 粒子金箔散射實驗', 'Step 3 | Rutherford Gold Foil α-Scattering'),
        tr('99.9% 直線穿過（原子內部空曠）；約萬分之一反彈（正電集中於原子核）', '>99.9% pass straight (empty); ~1/10,000 rebound (dense + nucleus)')
      );

      /* 頂部標示 */
      fitText(c, tr('α 粒子 (+2e)', 'α Beam (+2e)'), 116, 114, 22, y, 166);
      fitText(c, tr('極薄金箔（Au 原子）', 'Thin Gold Foil (Au)'), 348, 114, 22, o, 264);

      /* 金箔剖面背景與兩顆金原子（大虛線空曠外圍 + 極小高密度正電原子核） */
      box(c, 242, 134, 120, 254, rgba(y, 0.28), rgba(y, 0.06), 10, 1.6);

      const nuclei = [
        [302, 198],
        [302, 316]
      ];
      nuclei.forEach(([nx, nz], idx) => {
        circ(c, nx, nz, 53, rgba(b, 0.45), 1.8, true, rgba(b, 0.04));
        for (let j = 0; j < 3; j++) {
          const a = idx * 1.1 + (j * Math.PI * 2) / 3 + p * 1.4;
          dot(c, nx + Math.cos(a) * 53, nz + Math.sin(a) * 53, rgba(b, 0.75), 2.8);
        }
        glow(c, nx, nz, 20, o, 0.52);
        ball(c, nx, nz, 7.5, o);
      });

      /* 繪製分段折線／曲線軌跡工具 */
      const drawRay = (pts, prog, col, lw = 3) => {
        if (prog <= 0.01) return null;
        const segs = [];
        let total = 0;
        for (let i = 0; i < pts.length - 1; i++) {
          const len = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
          segs.push(len);
          total += len;
        }
        let target = total * clamp(prog);
        c.save();
        c.beginPath();
        c.moveTo(pts[0][0], pts[0][1]);
        let hx = pts[0][0], hz = pts[0][1];
        let px0 = pts[0][0], pz0 = pts[0][1];
        for (let i = 0; i < segs.length; i++) {
          if (target >= segs[i]) {
            hx = pts[i + 1][0];
            hz = pts[i + 1][1];
            px0 = pts[i][0];
            pz0 = pts[i][1];
            c.lineTo(hx, hz);
            target -= segs[i];
          } else {
            const f = segs[i] > 0 ? target / segs[i] : 0;
            px0 = pts[i][0];
            pz0 = pts[i][1];
            hx = lerp(pts[i][0], pts[i + 1][0], f);
            hz = lerp(pts[i][1], pts[i + 1][1], f);
            c.lineTo(hx, hz);
            break;
          }
        }
        c.strokeStyle = col;
        c.lineWidth = lw;
        c.lineCap = 'round';
        c.lineJoin = 'round';
        c.stroke();
        c.restore();

        const ang = Math.atan2(hz - pz0, hx - px0);
        vec(c, hx - Math.cos(ang) * 12, hz - Math.sin(ang) * 12, hx, hz, col, lw);
        dot(c, hx, hz, col, 4.8);
        return [hx, hz];
      };

      /* 多數直線穿過與小角度偏折軌跡 */
      drawRay([[54, 152], [548, 152]], phase(p, 0.00, 0.72), rgba(y, 0.85), 2.8);
      drawRay([[54, 174], [284, 174], [320, 169], [546, 140]], phase(p, 0.06, 0.78), rgba(y, 0.85), 2.8);
      drawRay([[54, 278], [548, 278]], phase(p, 0.04, 0.76), rgba(y, 0.88), 2.8);
      drawRay([[54, 362], [548, 362]], phase(p, 0.10, 0.82), rgba(y, 0.85), 2.8);

      /* 擦過下方原子核的大角度庫侖偏折軌跡 */
      const qGraze = phase(p, 0.14, 0.88);
      drawRay(
        [[54, 325], [280, 325], [298, 329], [318, 339], [442, 384]],
        qGraze, y, 3.4
      );
      if (qGraze > 0.45) {
        glow(c, 302, 316, 26, y, 0.4 * Math.sin(clamp((qGraze - 0.45) / 0.55) * Math.PI));
      }

      /* 正面撞向原子核、近 180° 原路大反彈軌跡 + 高亮閃光 */
      const qReb = phase(p, 0.18, 0.94);
      drawRay(
        [[54, 198], [276, 198], [286, 200], [268, 205], [86, 224]],
        qReb, o, 3.8
      );
      if (qReb > 0.44) {
        const pulse = qReb < 0.76 ? Math.sin(((qReb - 0.44) / 0.32) * Math.PI) : 0.45;
        glow(c, 292, 198, 32, y, 0.75 * pulse + 0.22);
        circ(c, 292, 198, 12 + 12 * clamp((qReb - 0.44) / 0.4), rgba(y, 0.7), 2);
      }

      /* 視覺標註（嚴格分區零重疊） */
      if (p > 0.42) {
        fitText(c, tr('99.9% 直線穿過', '>99.9% Pass By'), 468, 196, 22, g, 198);
        fitText(c, tr('原子內部空曠', '(Empty Space)'), 468, 228, 22, b, 198);
      }
      if (qGraze > 0.55) {
        fitText(c, tr('近核大偏折', 'Sharp Bend'), 484, 320, 22, y, 146);
      }
      if (qReb > 0.58) {
        fitText(c, tr('少數近 180° 反彈', '~180° Rebound!'), 144, 248, 22, o, 204);
      }

      /* 底部結論框 */
      box(c, 46, 404, 520, 40, rgba(g, 0.4 + 0.55 * ease(phase(p, 0.5, 0.95))), '#13352e', 10, 2.2);
      fitText(
        c,
        tr('正電與 99.9% 質量集中於極小原子核 Au⁷⁹⁺', '+ Charge & >99.9% mass in tiny core'),
        306, 424, 22, y, 500
      );

      row(0, tr('拉塞福（1911）金箔散射', 'Rutherford (1911) Foil'), y);
      row(1, tr('高速 α 粒子轟擊薄金箔', 'Fast α beam hits Au foil'), o);
      row(2, tr('>99.9% 直線穿過不偏折', '>99.9% pass straight by'), w);
      row(3, tr('⇒ 原子內部絕大部分空曠', '⇒ Atom is mostly empty'), b);
      row(4, tr('約萬分之一大偏折或反彈', '~1/10,000 bend or rebound'), y);
      row(5, tr('⇒ 正電與質量集中於原子核', '⇒ Dense + charged nucleus'), g);
      return;
    }

    /* ==================== STEP 4: 原子核尺度與查兌克中子 ==================== */
    if (n === 4) {
      const row = board(
        c,
        tr('步驟 4｜原子核尺度（10⁵ 倍差距）與查兌克發現中子', 'Step 4 | Nuclear Scale (10⁵×) & Chadwick’s Neutron'),
        tr('原子 ~10⁻¹⁰ m vs 原子核 ~10⁻¹⁵ m；α + ⁹Be → ¹²C + n（中子不帶電）', 'Atom ~10⁻¹⁰ m vs Nucleus ~10⁻¹⁵ m; α + ⁹Be → ¹²C + n (neutral)')
      );

      const qZoom = ease(phase(p, 0.04, 0.48));
      const qHit = ease(phase(p, 0.38, 0.64));
      const qFly = ease(phase(p, 0.62, 0.96));

      /* -------- 上半卡：原子 (10⁻¹⁰ m) vs 原子核 (10⁻¹⁵ m) 十萬倍尺度放大 -------- */
      box(c, 46, 100, 516, 162, rgba(b, 0.42), '#13352e', 10, 2);

      /* 左：完整原子大青色電子雲圓環 */
      circ(c, 134, 168, 49, b, 2.2, true, rgba(b, 0.08));
      for (let i = 0; i < 2; i++) {
        const ang = i * Math.PI + p * 2.4;
        dot(c, 134 + Math.cos(ang) * 49, 168 + Math.sin(ang) * 49, b, 4);
      }
      glow(c, 134, 168, 12, o, 0.7);
      dot(c, 134, 168, o, 3.2);
      fitText(c, tr('原子 10⁻¹⁰ m', 'Atom 10⁻¹⁰ m'), 134, 242, 22, b, 172);

      /* 放大投影錐與比例文字 */
      if (qZoom > 0.02) {
        const rNuc = 40 * qZoom;
        const xCone = lerp(138, 408, qZoom);
        line(c, 137, 165, xCone, lerp(165, 168 - rNuc * 0.92, qZoom), rgba(y, 0.55), 1.8, true);
        line(c, 137, 171, xCone, lerp(171, 168 + rNuc * 0.92, qZoom), rgba(y, 0.55), 1.8, true);

        fitText(c, tr('放大 10⁵ 倍', 'Zoom ×10⁵'), 278, 148, 22, y, 164);
        fitText(c, tr('體育場 → 彈珠', 'Arena → Marble'), 278, 190, 22, d, 192);

        /* 右：放大後緊密堆積 p⁺ 與 n 的原子核 */
        circ(c, 438, 168, rNuc + 4, rgba(o, 0.5), 1.8, false, rgba(o, 0.12));
        const nucleons = [
          [-16, -12, o], [0, -17, w], [16, -11, o],
          [-20, 4, w], [19, 5, w],
          [-11, 18, o], [8, 18, o],
          [-6, -2, w], [8, -3, o], [0, 8, w]
        ];
        nucleons.forEach(([dx, dz, col]) => {
          ball(c, 438 + dx * qZoom, 168 + dz * qZoom, Math.max(2, 9.5 * qZoom), col);
        });

        /* 右側圖例 p⁺ / n */
        ball(c, 504, 148, 6.5, o);
        fitText(c, 'p⁺', 532, 148, 22, o, 40);
        ball(c, 504, 188, 6.5, w);
        fitText(c, 'n', 532, 188, 22, w, 40);
      }
      fitText(c, tr('原子核 10⁻¹⁵ m', 'Nucleus 10⁻¹⁵ m'), 442, 242, 22, o, 212);

      /* -------- 下半卡：查兌克 (1932) α + ⁹Be → ¹²C + n 電場不偏折 -------- */
      box(c, 46, 274, 516, 170, rgba(g, 0.45), '#13352e', 10, 2);
      fitText(
        c,
        tr('查兌克（1932）：α + ⁹Be → ¹²C + n', 'Chadwick (1932): α + ⁹Be → ¹²C + n'),
        304, 298, 22, y, 488
      );

      /* 鈹靶 ⁹Be（碰撞後轉為 ¹²C） */
      box(c, 206, 333, 28, 52, o, rgba(o, 0.3), 6, 2.2);

      /* 入射 α 粒子 */
      const xAlpha = lerp(74, 202, qHit);
      line(c, 68, 359, xAlpha, 359, rgba(y, 0.65), 3);
      if (qHit < 0.99) {
        ball(c, xAlpha, 359, 8.5, y);
      } else {
        glow(c, 220, 359, 24, y, 0.45 * (1 - 0.5 * qFly));
      }

      /* 檢驗電場極板（上 + 下 −） */
      box(c, 314, 326, 132, 7, o, rgba(o, 0.6), 3, 1.8);
      box(c, 314, 386, 132, 7, b, rgba(b, 0.6), 3, 1.8);
      [340, 380, 420].forEach(ex => {
        vec(c, ex, 337, ex, 381, rgba(o, 0.24), 1.8);
      });

      /* 射出的中子 n：電中性 q = 0，筆直穿過電場完全不偏折！ */
      if (qFly > 0.01) {
        const xNeutron = lerp(236, 496, qFly);
        line(c, 236, 359, xNeutron, 359, rgba(w, 0.85), 3.4);
        vec(c, Math.max(236, xNeutron - 16), 359, xNeutron, 359, w, 3.4);
        glow(c, xNeutron, 359, 18, w, 0.42);
        ball(c, xNeutron, 359, 8.5, w);
        fitText(c, '¹₀n', 528, 359, 22, w, 54);
      }

      /* 下半卡底部三欄標示（同基線 y=420，嚴格分欄零重疊） */
      fitText(c, 'α (He²⁺)', 98, 420, 22, y, 112);
      fitText(c, qFly > 0.05 ? '⁹Be → ¹²C' : '⁹Be', 224, 420, 22, o, 126);
      fitText(
        c,
        tr('電場不偏折 (q = 0)', 'No bend (q = 0)'),
        426, 420, 22, g, 256
      );

      row(0, tr('原子直徑 ≈ 10⁻¹⁰ m', 'Atom size ≈ 10⁻¹⁰ m (1 Å)'), b);
      row(1, tr('原子核直徑 ≈ 10⁻¹⁵ m', 'Nucleus size ≈ 10⁻¹⁵ m'), o);
      row(2, tr('尺度相差十萬倍（10⁵）！', '10⁵× smaller than atom!'), y);
      row(3, tr('拉塞福（1919）發現質子', 'Rutherford (1919): p⁺'), o);
      row(4, tr('查兌克（1932）α 撞擊鈹', 'Chadwick (1932): α + ⁹Be'), w);
      row(5, tr('發現電中性中子 n (≈1 u)', 'Found neutral n (≈ 1 u)'), g);
      return;
    }

    /* ==================== STEP 5: 三大基本粒子比較 ==================== */
    const row = board(
      c,
      tr('步驟 5｜三大基本粒子比較與發現時間軸', 'Step 5 | Subatomic Particles & Discovery Timeline'),
      tr('發現順序：1897 電子 e⁻ → 1911 原子核 → 1919 質子 p⁺ → 1932 中子 n', 'Order: 1897 e⁻ → 1911 Nucleus → 1919 p⁺ → 1932 n (>99.9% mass)')
    );

    const q1 = ease(phase(p, 0.00, 0.24));
    const q2 = ease(phase(p, 0.12, 0.36));
    const q3 = ease(phase(p, 0.24, 0.48));
    const qMass = ease(phase(p, 0.36, 0.76));
    const qTime = ease(phase(p, 0.56, 0.96));

    /* -------- Part A: 三大基本粒子視覺比較橫卡 -------- */
    const cards = [
      {
        z: 100, q: q1, col: b,
        name: tr('電子 e⁻', 'e⁻'),
        chg: '−1',
        mass: '1/1836 u',
        loc: tr('核外空間', 'Outside'),
        kind: 'e'
      },
      {
        z: 160, q: q2, col: o,
        name: tr('質子 p⁺', 'p⁺'),
        chg: '+1',
        mass: '1.007 u',
        loc: tr('原子核內', 'In Nucleus'),
        kind: 'p'
      },
      {
        z: 220, q: q3, col: w,
        name: tr('中子 n', 'n'),
        chg: '0',
        mass: '1.009 u',
        loc: tr('原子核內', 'In Nucleus'),
        kind: 'n'
      }
    ];

    cards.forEach(item => {
      if (item.q <= 0.01) return;
      c.save();
      c.globalAlpha = item.q;
      const cz = item.z + 26;
      box(c, 46, item.z, 516, 52, rgba(item.col, 0.52), '#13352e', 9, 2);

      if (item.kind === 'e') {
        circ(c, 78, cz, 14, rgba(b, 0.45), 1.6, true);
        const ang = p * 3.2;
        dot(c, 78 + Math.cos(ang) * 14, cz + Math.sin(ang) * 14, b, 3.8);
        dot(c, 78, cz, b, 4.2);
      } else {
        glow(c, 78, cz, 20, item.col, 0.32);
        ball(c, 78, cz, 14, item.col);
      }

      fitText(c, item.name, 146, cz, 22, item.col, 92);
      fitText(c, item.chg, 236, cz, 22, item.kind === 'n' ? d : item.col, 64);
      fitText(c, item.mass, 342, cz, 22, y, 124);
      fitText(c, item.loc, 482, cz, 22, item.col, 140);
      c.restore();
    });

    /* -------- Part B: 質量懸殊動態對比條 (1 p⁺ ≈ 1836 e⁻) -------- */
    box(c, 46, 282, 516, 70, rgba(y, 0.45), '#13352e', 9, 2);
    const nE = Math.max(1, Math.round(1836 * qMass));
    fitText(
      c,
      tr('質量比：1 個質子 p⁺ ≈ ' + nE + ' 個電子 e⁻', 'Mass: 1 Proton p⁺ ≈ ' + nE + ' e⁻'),
      304, 303, 22, y, 496
    );

    ball(c, 66, 334, 7.5, o);
    box(c, 82, 328, Math.max(6, 424 * qMass), 12, o, rgba(o, 0.72), 5, 1.8);
    box(c, 520, 328, 4, 12, b, b, 2, 1.2);
    dot(c, 538, 334, b, 3.8);

    /* -------- Part C: 發現歷史時間軸 (1897 → 1911 → 1919 → 1932) -------- */
    box(c, 46, 362, 516, 82, rgba(g, 0.52), '#13352e', 9, 2);
    line(c, 108, 400, 498, 400, rgba(d, 0.42), 3);
    if (qTime > 0.01) {
      const xProg = lerp(108, 498, qTime);
      line(c, 108, 400, xProg, 400, g, 3.8);
      vec(c, Math.max(108, xProg - 14), 400, xProg, 400, g, 3.6);
    }

    const milestones = [
      {x: 108, yr: '1897', lbl: 'e⁻', col: b, th: 0.02},
      {x: 238, yr: '1911', lbl: tr('原子核', 'Nucleus'), col: y, th: 0.33},
      {x: 368, yr: '1919', lbl: 'p⁺', col: o, th: 0.65},
      {x: 498, yr: '1932', lbl: 'n', col: w, th: 0.94}
    ];
    milestones.forEach(m => {
      const on = qTime >= m.th;
      if (on) glow(c, m.x, 400, 14, m.col, 0.45);
      dot(c, m.x, 400, on ? m.col : d, 5.8);
      fitText(c, m.yr, m.x, 380, 22, on ? w : d, 92);
      fitText(c, m.lbl, m.x, 424, 22, on ? m.col : d, 114);
    });

    row(0, tr('電子 e⁻：−1，核外繞行', 'Electron e⁻: −1, outside'), b);
    row(1, tr('電子質量 ≈ 1/1836 u', 'e⁻ mass ≈ 1/1836 u (tiny)'), b);
    row(2, tr('質子 p⁺：+1，重 1.007 u', 'Proton p⁺: +1, 1.007 u'), o);
    row(3, tr('中子 n：0，重 1.009 u', 'Neutron n: 0, 1.009 u'), w);
    row(4, tr('原子核佔 >99.9% 總質量', 'Nucleus holds >99.9% mass'), y);
    row(5, tr('發現：e⁻ → 核 → p⁺ → n', 'Order: e⁻ → core → p⁺ → n'), g);
  }, [5, 5, 5, 5, 5]);
})();
