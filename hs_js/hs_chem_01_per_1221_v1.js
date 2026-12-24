/* Animation 5 for hs_chem_01: Periodic Law, Moseley's Law, Z_eff, and Atomic Radius (960 x 540). */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, clamp, num, phase, lerp, rgba, fitText: t, line, vec, dot, circ, ball, axes, box, board, mount} = C01;

  mount('per', (c, {n, p}) => {
    const q = phase(p, 0, 0.86);
    const titles = [
      tr('門得列夫留空預測：類鋁 → 鎵 (Ga)', 'Mendeleev’s Gaps: Eka-Al → Gallium (Ga)'),
      tr('莫斯利 X 射線實驗：內層 L → K 躍遷', 'Moseley’s X-Ray Experiment: L → K Transition'),
      tr('莫斯利定律：√ν 與原子序 Z 呈直線', 'Moseley’s Law: √ν Is Linear in Z'),
      tr('有效核電荷 Z_eff 與內層屏蔽效應', 'Effective Nuclear Charge Z_eff & Screening'),
      tr('週期表原子半徑趨勢：同週期減、同族增', 'Atomic Radius Trends Across & Down')
    ];
    const footers = [
      tr('門得列夫 (1869) 留空預測新元素，但 Ar/K 原子量倒置成謎', 'Mendeleev (1869) predicted new elements, yet Ar/K weight inverted'),
      tr('高能電子撞出 K 層電子，L 層補位放出特徵 K_α X 射線', 'Knockout of K electron → L fills vacancy, emitting K_α X-ray'),
      '√ν = a (Z − 1)　　' + tr('原子序 Z 才是週期律本質', 'Atomic number Z governs periodicity'),
      'Z_eff = Z − σ　　' + tr('同週期層數相同，Z_eff 愈大拉得愈緊', 'Same shells across period; higher Z_eff pulls tighter'),
      tr('同週期右移：Z_eff ↑ ⇒ r ↓　　同族下移：n ↑ ⇒ r ↑', 'Across period: Z_eff ↑ ⇒ r ↓   Down group: n ↑ ⇒ r ↑')
    ];
    const row = board(c, titles[n - 1], footers[n - 1]);

    /* ── Step 1: 門得列夫週期表與留空預測 ── */
    if (n === 1) {
      const reveal = phase(p, 0.25, 0.72);
      const swapGlow = phase(p, 0.68, 0.92);

      // 左上：mini 週期表 13, 14 族格子
      t(c, tr('第 13 族', 'Grp 13'), 145, 114, 22, d, 110);
      t(c, tr('第 14 族', 'Grp 14'), 275, 114, 22, d, 110);
      box(c, 92, 134, 106, 72, b, '#13352e', 8, 2.5);
      t(c, 'Al', 145, 160, 26, w, 90);
      t(c, '27.0', 145, 188, 22, d, 90);

      box(c, 222, 134, 106, 72, b, '#13352e', 8, 2.5);
      t(c, 'Si', 275, 160, 26, w, 90);
      t(c, '28.1', 275, 188, 22, d, 90);

      // 空格 [?] → Ga (1875)
      const gaCol = reveal > 0.5 ? y : o;
      box(c, 92, 220, 106, 76, gaCol, rgba(gaCol, 0.14 + 0.12 * reveal), 8, 3);
      if (reveal < 0.45) {
        t(c, '[ ? ]', 145, 248, 26, o, 95);
        t(c, tr('類鋁', 'Eka-Al'), 145, 278, 22, y, 95);
      } else {
        t(c, 'Ga', 145, 248, 28, y, 95);
        t(c, '69.7', 145, 278, 22, g, 95);
      }

      box(c, 222, 220, 106, 76, reveal > 0.7 ? g : d, '#13352e', 8, 2.5);
      t(c, reveal > 0.7 ? 'Ge' : '[ ? ]', 275, 248, 26, reveal > 0.7 ? g : d, 95);
      t(c, reveal > 0.7 ? '72.6' : tr('類矽', 'Eka-Si'), 275, 278, 22, d, 95);

      // 右側小卡：預測 vs 實測
      box(c, 354, 134, 206, 162, rgba(y, 0.65), '#102820', 8, 2);
      t(c, tr('類鋁預測 vs 鎵實測', 'Pred. vs Ga (1875)'), 457, 158, 22, y, 194);
      t(c, tr('原子量：~68 → 69.7', 'Mass: ~68 → 69.7'), 457, 196, 22, w, 194);
      t(c, tr('密度：5.9 → 5.91', 'Dens: 5.9 → 5.91'), 457, 232, 22, b, 194);
      t(c, tr('熔點：低 → 29.8°C', 'mp: low → 29.8°C'), 457, 268, 22, g, 194);

      // 下方：Ar / K 原子量倒置之謎
      box(c, 62, 326, 498, 92, rgba(o, 0.45 + 0.45 * swapGlow), rgba(o, 0.10), 10, 2.5);
      t(c, tr('懸案：原子量倒置！', 'Puzzle: Inverted Atomic Weights!'), 311, 352, 23, o, 470);
      t(c, 'Ar (39.95)  >  K (39.10)  ' + tr('卻排在 K 前面', 'yet Ar precedes K'), 311, 392, 22, w, 475);

      row(0, tr('1869 門得列夫依原子量排表', '1869 Mendeleev ordered by mass'), w, 23);
      row(1, tr('大膽留空格預測未發現元素', 'Left gaps for unknown elements'), y, 23);
      row(2, tr('1875 發現鎵，性質完全吻合', '1875 Ga matched his predictions'), g, 23);
      row(3, tr('但 Ar(39.95) 比 K(39.10) 重', 'Yet Ar (39.95) > K (39.10)'), o, 23);
      row(4, tr('依化學性質 Ar 必在 K 之前', 'Chemistry forced Ar before K'), b, 23);
      row(5, tr('真正排序依據究竟是什麼？', 'What truly orders the elements?'), y, 23);
      return;
    }

    /* ── Step 2: 莫斯利 X 射線光譜實驗 ── */
    if (n === 2) {
      const hitP = phase(p, 0, 0.34);
      const dropP = phase(p, 0.36, 0.68);
      const waveP = phase(p, 0.64, 0.96);

      // 原子靶中心 (cx, cz)
      const cx = 290, cz = 278;
      // 殼層 n=1 (K), n=2 (L), n=3 (M)
      circ(c, cx, cz, 52, rgba(b, 0.7), 2.5, false);
      circ(c, cx, cz, 102, rgba(b, 0.55), 2.5, true);
      circ(c, cx, cz, 146, rgba(d, 0.35), 2, true);
      ball(c, cx, cz, 22, o, '+Z');

      t(c, 'K (n=1)', cx - 54, cz - 62, 22, b, 90);
      t(c, 'L (n=2)', cx - 104, cz - 112, 22, d, 90);

      // K 層剩餘那顆固定電子（底部）
      ball(c, cx, cz + 52, 10, b);

      // 入射高能電子由左飛來撞擊右側 K 層電子
      const kx = cx + 52, kz = cz;
      const inX = lerp(55, kx - 14, hitP);
      if (hitP < 1) {
        vec(c, Math.max(45, inX - 42), kz, inX, kz, b, 4);
        ball(c, inX, kz, 9, b);
        t(c, tr('高能 e⁻', 'Fast e⁻'), 96, kz - 28, 22, b, 110);
      } else {
        // 撞擊後散射飛出
        const outP = phase(p, 0.34, 0.72);
        c.save(); c.globalAlpha = 0.75;
        ball(c, kx + 12 + outP * 110, kz - outP * 105, 8, b);
        ball(c, kx + 18 + outP * 125, kz + outP * 80, 8, b);
        c.restore();
      }

      // 被撞出的 K 層電子或空位
      if (hitP < 0.95) {
        ball(c, kx, kz, 10, b);
      } else {
        // K 空位圈
        circ(c, kx, kz, 12, y, 2.5, true);
      }

      // L 層電子 (cx + 102, cz) 掉進 K 空位
      const lx0 = cx + 102, lz0 = cz - 2;
      const ex = lerp(lx0, kx, dropP);
      const ez = lerp(lz0, kz, dropP);
      ball(c, ex, ez, 10, dropP > 0 ? y : b);
      if (dropP > 0.05 && dropP < 0.98) {
        vec(c, lx0 - 12, lz0 - 26, kx + 12, kz - 26, y, 3.5);
      }

      // 放出 K_alpha X 射線正弦波往右上飛出
      if (waveP > 0.02) {
        const wx0 = cx + 76, wz0 = cz - 28;
        const len = 165 * waveP;
        c.save();
        c.beginPath();
        for (let i = 0; i <= 40; i++) {
          const f = i / 40;
          const dist = f * len;
          const px = wx0 + dist * 0.88;
          const pz = wz0 - dist * 0.47 + Math.sin(f * Math.PI * 8 - p * 12) * 8;
          if (i === 0) c.moveTo(px, pz); else c.lineTo(px, pz);
        }
        c.strokeStyle = y;
        c.lineWidth = 3.5;
        c.stroke();
        c.restore();
        t(c, 'K_α X-ray', wx0 + len * 0.65, wz0 - len * 0.47 - 24, 22, y, 130);
      }

      row(0, tr('1913 莫斯利以電子撞金屬靶', '1913 Moseley hit metal targets'), w, 23);
      row(1, tr('1. 打飛最內層 K(n=1) 電子', '1. Knock out K (n=1) electron'), b, 23);
      row(2, tr('2. L(n=2) 電子掉入補空位', '2. L (n=2) drops into vacancy'), y, 23);
      row(3, tr('3. 放出特徵 K_α X 射線', '3. Emits characteristic K_α'), y, 23);
      row(4, tr('K 層剩 1 顆電子屏蔽：b ≈ 1', '1 K electron screens: b ≈ 1'), g, 23);
      row(5, tr('每種靶材都有專屬頻率 ν', 'Each element has unique ν'), d, 23);
      return;
    }

    /* ── Step 3: 莫斯利定律 √ν–Z 直線 ── */
    if (n === 3) {
      const X0 = 86, Z0 = 398, LX = 465, LY = 268;
      axes(c, X0, Z0, LX, LY, 'Z', '√ν (×10⁸ Hz¹/²)');

      const pts = [
        {z: 17, sym: 'Cl', col: b},
        {z: 18, sym: 'Ar', col: o, hi: true},
        {z: 19, sym: 'K',  col: y, hi: true},
        {z: 20, sym: 'Ca', col: b},
        {z: 21, sym: 'Sc', col: b},
        {z: 22, sym: 'Ti', col: b}
      ];
      const fx = z => X0 + (z - 16) * 66;
      const fz = z => Z0 - (z - 16) * 38;

      // 動態畫出莫斯利直線
      const zMax = lerp(17, 22.3, q);
      line(c, fx(16.6), fz(16.6), fx(zMax), fz(zMax), rgba(g, 0.75), 3.5);

      pts.forEach((pt, idx) => {
        const show = clamp((q - idx * 0.13) / 0.16);
        if (show <= 0) return;
        const px = fx(pt.z), pz = fz(pt.z);
        line(c, px, Z0, px, Z0 + 7, d, 2);
        t(c, String(pt.z), px, Z0 + 24, 22, pt.hi ? pt.col : d, 40);
        if (pt.hi) {
          circ(c, px, pz, 14 + 3 * Math.sin(p * Math.PI * 6), pt.col, 2.5, false);
        }
        dot(c, px, pz, pt.col, pt.hi ? 9 : 7);
        t(c, pt.sym, px - 22, pz - 22, 22, pt.col, 60);
      });

      // Ar / K 標註框
      if (q > 0.45) {
        box(c, 120, 126, 250, 74, rgba(o, 0.7), '#102820', 8, 2);
        t(c, 'Ar: Z=18 (39.95)', 245, 148, 22, o, 235);
        t(c, 'K:  Z=19 (39.10)', 245, 180, 22, y, 235);
      }

      row(0, '√ν = a (Z − 1)', y, 27);
      row(1, tr('數據完美落在一條直線上', 'Data lie on a perfect line'), g, 23);
      row(2, tr('Ar 實測 Z = 18，K 實測 Z = 19', 'Measured: Ar Z=18, K Z=19'), o, 23);
      row(3, tr('一舉解開 Ar/K 倒置之謎！', 'Solved the Ar/K inversion!'), y, 23);
      row(4, tr('週期律取決於質子數 Z', 'Periodicity depends on Z'), b, 23);
      row(5, tr('也精準標出未知元素空缺', 'Pinpointed missing Z gaps'), d, 23);
      return;
    }

    /* ── Step 4: 有效核電荷 Z_eff 與屏蔽效應 ── */
    if (n === 4) {
      const pull = phase(p, 0.15, 0.85);
      // 左：Na (Z=11), 右：Cl (Z=17)，兩者皆為 3 層 (2, 8, x)
      const drawAtom = (cx, cz, sym, zStr, rOuter, pullLen, col, labelStr) => {
        // 內層屏蔽雲（10 顆內層電子）
        circ(c, cx, cz, 52, rgba(b, 0.25), 14, false);
        circ(c, cx, cz, 30, rgba(b, 0.55), 2, true);
        circ(c, cx, cz, 58, rgba(b, 0.55), 2, true);
        // 外層殼（隨 pull 往內微縮以展現 Z_eff 差異）
        circ(c, cx, cz, rOuter, col, 3, false);
        ball(c, cx, cz, 20, o, zStr);
        // 價電子與向內拉力箭頭
        const ex = cx + rOuter, ez = cz;
        ball(c, ex, ez, 9, y);
        vec(c, ex - 12, ez, ex - 12 - pullLen * pull, ez, y, 4);
        t(c, sym, cx, cz - rOuter - 24, 24, col, 160);
        t(c, labelStr, cx, cz + rOuter + 28, 22, w, 220);
      };

      const rNa = lerp(108, 104, pull);
      const rCl = lerp(108, 76, pull);
      drawAtom(168, 268, 'Na (2, 8, 1)', '+11', rNa, 24, b, tr('內層 10 e⁻ 屏蔽', '10 inner e⁻ screen'));
      drawAtom(432, 268, 'Cl (2, 8, 7)', '+17', rCl, 48, g, tr('核拉更緊 → r 變小', 'Stronger pull → r↓'));

      // 比較箭頭
      t(c, 'Z_eff ↑', 308, 148, 24, y, 100);
      vec(c, 268, 174, 348, 174, y, 4);

      row(0, 'Z_eff = Z − σ', y, 27);
      row(1, tr('內層 10 e⁻ 抵銷部分核電', '10 inner e⁻ shield nucleus'), b, 23);
      row(2, tr('Na 與 Cl 都是 3 層電子', 'Both Na & Cl have 3 shells'), w, 23);
      row(3, tr('Cl 質子多 (+17 > +11)', 'Cl has more protons (+17)'), o, 23);
      row(4, tr('Cl 的 Z_eff 遠大於 Na', 'Cl has much larger Z_eff'), g, 23);
      row(5, tr('外層電子被拉近 → 半徑縮小', 'Outer e⁻ pulled in → r↓'), y, 23);
      return;
    }

    /* ── Step 5: 週期表原子半徑趨勢 ── */
    const X0 = 74, Z0 = 398, LX = 482, LY = 268;
    axes(c, X0, Z0, LX, LY, 'Z', 'r (pm)');

    const data = [
      {z: 11, sym: 'Na', r: 186, p: 3},
      {z: 12, sym: 'Mg', r: 160, p: 3},
      {z: 13, sym: 'Al', r: 143, p: 3},
      {z: 14, sym: 'Si', r: 118, p: 3},
      {z: 15, sym: 'P',  r: 110, p: 3},
      {z: 16, sym: 'S',  r: 103, p: 3},
      {z: 17, sym: 'Cl', r: 99,  p: 3},
      {z: 19, sym: 'K',  r: 227, p: 4},
      {z: 20, sym: 'Ca', r: 197, p: 4}
    ];
    const px = i => X0 + 36 + i * 50;
    const pz = r => Z0 - (r / 250) * 238;

    // 連線
    const maxIdx = clamp(Math.floor(q * data.length), 0, data.length - 1);
    c.save();
    c.beginPath();
    for (let i = 0; i <= maxIdx; i++) {
      const X = px(i), Z = pz(data[i].r);
      if (i === 0) c.moveTo(X, Z); else c.lineTo(X, Z);
    }
    c.strokeStyle = rgba(w, 0.55);
    c.lineWidth = 3;
    c.stroke();
    c.restore();

    // 球點與標籤
    for (let i = 0; i <= maxIdx; i++) {
      const e = data[i], X = px(i), Z = pz(e.r);
      const col = e.p === 4 ? o : b;
      const rad = Math.max(8, (e.r / 227) * 17);
      ball(c, X, Z, rad, col);
      t(c, e.sym, X, Z0 + 22, 22, col, 48);
      if (i === 0 || i === 6 || i === 7) {
        t(c, String(e.r), X, Z - rad - 16, 22, i === 7 ? y : col, 64);
      }
    }

    // 標註跨週期驟增
    if (maxIdx >= 7) {
      vec(c, px(6) + 12, pz(99) - 8, px(7) - 14, pz(227) + 12, y, 4);
      t(c, tr('多一層 n=4!', '+1 shell!'), px(6) - 24, pz(182), 22, y, 130);
    }

    row(0, tr('第三週期：Na → Cl', 'Period 3: Na → Cl'), b, 24);
    row(1, '186 → 99 pm  (' + tr('遞減', 'shrinks') + ')', b, 23);
    row(2, tr('跨入第四週期：Cl → K', 'Into Period 4: Cl → K'), o, 23);
    row(3, '99 → 227 pm  (' + tr('驟增！', 'jumps!') + ')', y, 24);
    row(4, tr('同週期右移：Z_eff 增，r 減', 'Right: Z_eff ↑ ⇒ r ↓'), g, 23);
    row(5, tr('同族下移：殼層 n 增，r 增', 'Down: shells n ↑ ⇒ r ↑'), g, 23);
  }, [5, 5, 5, 5, 5]);
})();
