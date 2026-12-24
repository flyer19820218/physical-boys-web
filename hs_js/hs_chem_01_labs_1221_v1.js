/* 五座動手做實驗台：hs_chem_01（物質與原子） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, clamp, num, rgba, fitText: t, line, vec, dot, circ, ball, axes, box} = C01;
  const $ = id => document.getElementById(id);
  const ctx = id => $(id).getContext('2d');
  const clear = (c, h) => { c.fillStyle = W5.COL.bg; c.fillRect(0, 0, 960, h); };

  function spin(key, list, state, repaint, fmt) {
    const down = $(key + '-down'), up = $(key + '-up'), val = $(key + '-value');
    const upd = () => {
      val.textContent = fmt(list[state[key]]);
      down.disabled = state[key] <= 0;
      up.disabled = state[key] >= list.length - 1;
    };
    down.onclick = () => { state[key]--; upd(); repaint(); };
    up.onclick = () => { state[key]++; upd(); repaint(); };
    upd();
    return upd;
  }

  const resets = [];
  $('mode-student').addEventListener('click', () => resets.forEach(f => f()));
  document.addEventListener('motiontab', () => resets.forEach(f => f()));

  /* ── 1 濾紙層析 Rf 定量鑑定台 ── */
  (() => {
    const c = ctx('lab1');
    const DYES = [
      {id: 0, nameZh: '未知樣品 X', nameEn: 'Unknown X', matchZh: '葉黃素 (標準 Rf = 0.35)', matchEn: 'Lutein (Std Rf = 0.35)', rf: 0.35, col: y},
      {id: 1, nameZh: '未知樣品 Y', nameEn: 'Unknown Y', matchZh: '甲基紅 (標準 Rf = 0.62)', matchEn: 'Methyl Red (Std Rf = 0.62)', rf: 0.62, col: o},
      {id: 2, nameZh: '未知樣品 Z', nameEn: 'Unknown Z', matchZh: '亮藍 FCF (標準 Rf = 0.84)', matchEn: 'Brilliant Blue (Std Rf = 0.84)', rf: 0.84, col: b}
    ];
    const DS = [4.0, 5.0, 6.0, 7.0, 8.0, 9.0, 10.0];
    const S = {dye: 0, ds1: 3};
    let updDs;

    function setDye(idx) {
      S.dye = idx;
      [0, 1, 2].forEach(i => $('dye1-' + i).setAttribute('aria-pressed', String(i === idx)));
      paint();
    }
    [0, 1, 2].forEach(i => { $('dye1-' + i).onclick = () => setDye(i); });

    function paint() {
      const dye = DYES[S.dye], ds = DS[S.ds1], dx = ds * dye.rf;
      clear(c, 330);

      // 層析缸與濾紙條（左側）
      const px = 132, py = 36, pw = 200, ph = 258;
      box(c, px, py, pw, ph, rgba(w, 0.5), '#133028', 8, 2.5);
      // 展開劑底液
      c.fillStyle = rgba(b, 0.22);
      c.fillRect(px + 2, py + ph - 26, pw - 4, 24);
      // 基準線 (Origin)
      const baseY = py + ph - 38;
      const pxPerCm = 20;
      const frontY = baseY - ds * pxPerCm;
      const spotY = baseY - dx * pxPerCm;

      // 濕潤區域
      c.fillStyle = rgba(b, 0.12);
      c.fillRect(px + 4, frontY, pw - 8, baseY - frontY);

      line(c, px + 8, baseY, px + pw - 8, baseY, d, 2, true);
      t(c, tr('基準線', 'Origin'), px - 10, baseY, 22, d, 114, 'right');

      // 展開劑前沿
      line(c, px + 6, frontY, px + pw - 6, frontY, b, 3, true);
      t(c, tr('前沿 ', 'Front ') + num(ds, 1) + ' cm', px + pw + 8, frontY, 22, b, 132, 'left');

      // 色點與距離尺
      ball(c, px + pw / 2, spotY, 12, dye.col);
      vec(c, px + 46, baseY, px + 46, frontY, b, 3);
      vec(c, px + pw - 46, baseY, px + pw - 46, spotY, dye.col, 3);
      t(c, 'd_s', px + 28, (baseY + frontY) / 2, 22, b, 40);
      t(c, 'd_x', px + pw - 24, (baseY + spotY) / 2, 22, dye.col, 40);

      // 右側計算與標準對照表
      line(c, 485, 24, 485, 306, rgba(d, 0.3), 2);
      t(c, tr(dye.nameZh, dye.nameEn), 506, 48, 26, dye.col, 428, 'left');
      t(c, 'd_x = ' + num(dx, 2) + ' cm　d_s = ' + num(ds, 1) + ' cm', 506, 96, 23, w, 428, 'left');
      t(c, 'R_f = d_x / d_s = ' + num(dye.rf, 2), 506, 148, 28, y, 428, 'left');
      t(c, tr('鑑定：', 'Match: ') + tr(dye.matchZh, dye.matchEn), 506, 202, 22, g, 428, 'left');
      t(c, tr('標準：葉黃素 0.35｜甲基紅 0.62｜亮藍 0.84', 'Ref: Lutein 0.35 | M.Red 0.62 | Blue 0.84'), 506, 256, 22, d, 428, 'left');
      t(c, tr('改變 d_s，d_x 等比變化，R_f 恆定！', 'Changing d_s scales d_x; R_f stays constant!'), 506, 296, 22, b, 428, 'left');

      $('out1').textContent = tr(
        dye.nameZh + '：d_s = ' + num(ds, 1) + ' cm 時 d_x = ' + num(dx, 2) + ' cm，R_f = ' + num(dye.rf, 2) + ' → 鑑定為 ' + dye.matchZh,
        dye.nameEn + ': at d_s = ' + num(ds, 1) + ' cm, d_x = ' + num(dx, 2) + ' cm, R_f = ' + num(dye.rf, 2) + ' → ' + dye.matchEn
      );
    }

    updDs = spin('ds1', DS, S, paint, v => 'd_s = ' + num(v, 1) + ' cm');
    resets.push(() => { S.ds1 = 3; updDs(); setDye(0); });
    document.addEventListener('langchange', () => { updDs(); paint(); });
    paint();
  })();

  /* ── 2 倍比定律配對實驗台 ── */
  (() => {
    const c = ctx('lab2');
    const OX_C = [8, 16, 24, 32, 40];
    const OX_N = [8, 16, 24, 32, 40];
    const S = {el: 'C', ox2: 1};
    let foundC = new Set(), foundN = new Set(), updOx;

    function setEl(el) {
      S.el = el;
      $('el2-c').setAttribute('aria-pressed', String(el === 'C'));
      $('el2-n').setAttribute('aria-pressed', String(el === 'N'));
      updOx();
      paint();
    }
    $('el2-c').onclick = () => setEl('C');
    $('el2-n').onclick = () => setEl('N');

    function matchCompound(el, mO) {
      if (el === 'C') {
        if (mO === 16) return {formula: 'CO', nameZh: '一氧化碳', nameEn: 'Carbon monoxide', ratio: '1 : 1', atoms: 1, col: g};
        if (mO === 32) return {formula: 'CO₂', nameZh: '二氧化碳', nameEn: 'Carbon dioxide', ratio: '1 : 2', atoms: 2, col: y};
        return null;
      } else {
        if (mO === 8) return {formula: 'N₂O', nameZh: '一氧化二氮', nameEn: 'Nitrous oxide', ratio: '2 : 1', atoms: 0.5, col: b};
        if (mO === 16) return {formula: 'NO', nameZh: '一氧化氮', nameEn: 'Nitric oxide', ratio: '1 : 1', atoms: 1, col: g};
        if (mO === 24) return {formula: 'N₂O₃', nameZh: '三氧化二氮', nameEn: 'Dinitrogen trioxide', ratio: '2 : 3', atoms: 1.5, col: y};
        if (mO === 32) return {formula: 'NO₂', nameZh: '二氧化氮', nameEn: 'Nitrogen dioxide', ratio: '1 : 2', atoms: 2, col: o};
        if (mO === 40) return {formula: 'N₂O₅', nameZh: '五氧化二氮', nameEn: 'Dinitrogen pentoxide', ratio: '2 : 5', atoms: 2.5, col: k};
        return null;
      }
    }

    function paint() {
      const mO = (S.el === 'C' ? OX_C : OX_N)[S.ox2];
      const baseM = S.el === 'C' ? 12 : 14;
      const hit = matchCompound(S.el, mO);
      if (hit) (S.el === 'C' ? foundC : foundN).add(hit.formula + '(' + mO + 'g)');
      clear(c, 330);

      // 天平與分子示意（左側）
      t(c, tr('固定 ' + baseM + ' g ' + S.el + ' ＋ ' + mO + ' g O', 'Fixed ' + baseM + ' g ' + S.el + ' + ' + mO + ' g O'), 235, 42, 24, w, 420);
      // 畫中心原子與氧原子
      if (S.el === 'C') {
        ball(c, 235, 165, 28, d, 'C');
        const nO = mO / 16;
        if (hit) {
          if (nO === 1) {
            line(c, 263, 165, 310, 165, y, 5);
            ball(c, 330, 165, 24, o, 'O');
          } else {
            line(c, 160, 165, 207, 165, y, 5);
            line(c, 263, 165, 310, 165, y, 5);
            ball(c, 140, 165, 24, o, 'O');
            ball(c, 330, 165, 24, o, 'O');
          }
          t(c, hit.formula + '  ' + tr(hit.nameZh, hit.nameEn), 235, 246, 26, hit.col, 410);
        } else {
          t(c, tr('無法湊成整數原子比（氧過剩或不足）', 'Cannot form integer atom ratio'), 235, 246, 22, k, 420);
        }
      } else {
        // N 氧化物（以 2 個 N 配整數個 O 清楚展示倍比 1:2:3:4:5）
        const kO = mO / 8; // 1..5
        ball(c, 185, 150, 22, b, 'N');
        ball(c, 285, 150, 22, b, 'N');
        for (let i = 0; i < kO; i++) {
          const ox = 115 + i * 60;
          ball(c, ox, 218, 18, o, 'O');
        }
        t(c, hit.formula + '（' + tr(hit.nameZh, hit.nameEn) + '）', 235, 278, 25, hit.col, 420);
      }

      // 右側定量判讀
      line(c, 470, 24, 470, 306, rgba(d, 0.3), 2);
      t(c, tr('固定 ' + S.el + ' 質量：' + baseM + ' g', 'Fixed ' + S.el + ' mass: ' + baseM + ' g'), 496, 52, 24, w, 440, 'left');
      t(c, tr('化合氧質量：' + mO + ' g', 'Combining O mass: ' + mO + ' g'), 496, 98, 24, o, 440, 'left');
      if (hit) {
        t(c, tr('原子數比 ' + S.el + ' : O = ' + hit.ratio, 'Atom ratio ' + S.el + ' : O = ' + hit.ratio), 496, 148, 25, hit.col, 440, 'left');
      } else {
        t(c, tr('非合法整數氧比例', 'Not a valid integer O ratio'), 496, 148, 24, k, 440, 'left');
      }
      const ratioSummary = S.el === 'C'
        ? tr('倍比定律：16 : 32 = 1 : 2', 'Multiple prop.: 16 : 32 = 1 : 2')
        : tr('倍比定律：8 : 16 : 24 : 32 : 40 = 1 : 2 : 3 : 4 : 5', 'Multiple prop.: 8:16:24:32:40 = 1:2:3:4:5');
      t(c, ratioSummary, 496, 206, 22, y, 445, 'left');
      const found = [...(S.el === 'C' ? foundC : foundN)];
      t(c, tr('已找到：', 'Found: ') + (found.length ? found.join('、') : tr('無', 'none')), 496, 266, 22, g, 445, 'left');

      $('out2').textContent = hit
        ? tr(baseM + ' g ' + S.el + ' ＋ ' + mO + ' g O → ' + hit.formula + '（' + hit.nameZh + '），原子數比 ' + hit.ratio + '。',
             baseM + ' g ' + S.el + ' + ' + mO + ' g O → ' + hit.formula + ' (' + hit.nameEn + '), atom ratio ' + hit.ratio + '.')
        : tr('12 g C 與 ' + mO + ' g O 無法形成常見簡單整數比氧化物，請調整氧質量！',
             '12 g C with ' + mO + ' g O does not match a simple carbon oxide; adjust O mass!');
    }

    updOx = spin('ox2', OX_C, S, paint, v => 'O = ' + v + ' g');
    resets.push(() => { S.ox2 = 1; foundC = new Set(); foundN = new Set(); setEl('C'); });
    document.addEventListener('langchange', () => { updOx(); paint(); });
    paint();
  })();

  /* ── 3 拉塞福 α 粒子散射靶場 ── */
  (() => {
    const c = ctx('lab3');
    const METALS = [
      {z: 13, sym: 'Al', zh: '鋁 (Z=13)', en: 'Al (Z=13)'},
      {z: 29, sym: 'Cu', zh: '銅 (Z=29)', en: 'Cu (Z=29)'},
      {z: 47, sym: 'Ag', zh: '銀 (Z=47)', en: 'Ag (Z=47)'},
      {z: 79, sym: 'Au', zh: '金 (Z=79)', en: 'Au (Z=79)'}
    ];
    const BS = [10, 20, 35, 55, 85, 120]; // fm (示意尺度)
    const S = {z3: 3, b3: 2};
    let updZ, updB;

    function paint() {
      const m = METALS[S.z3], bVal = BS[S.b3];
      // 庫侖散射：tan(theta/2) = (Z * 0.48) / bVal（5 MeV α 粒子量級：Au 時 b=38 fm → 90°）
      const halfRad = Math.atan((m.z * 0.48) / bVal);
      const deg = (2 * halfRad) * 180 / Math.PI;
      clear(c, 330);

      // 靶核位置
      const nx = 280, nz = 210;
      // 瞄準線（虛線）
      const bPx = 12 + (bVal / 120) * 135;
      line(c, 45, nz, 445, nz, rgba(d, 0.35), 2, true);
      line(c, 45, nz - bPx, nx, nz - bPx, rgba(y, 0.45), 2, true);
      t(c, 'b = ' + bVal + ' fm', 120, nz - bPx - 16, 22, y, 140);

      // 雙曲線軌跡（由極座標近似平滑描出）
      const e = 1 / Math.sin(halfRad); // 離心率 > 1
      const theta0 = Math.PI - halfRad;
      const pts = [];
      for (let i = -36; i <= 36; i++) {
        const phi = (i / 36) * (Math.PI - halfRad - 0.08);
        const denom = 1 + e * Math.cos(phi);
        if (denom <= 0.08) continue;
        const r = (bPx * (e * e - 1) / Math.sqrt(e * e - 1)) / denom * 0.95;
        if (r > 320) continue;
        const ang = theta0 + phi;
        const px = nx + r * Math.cos(ang);
        const pz = nz - r * Math.sin(ang);
        if (px >= 35 && px <= 465 && pz >= 16 && pz <= 314) pts.push([px, pz]);
      }
      if (pts.length > 1) {
        c.save();
        c.beginPath();
        pts.forEach(([x, z], i) => i ? c.lineTo(x, z) : c.moveTo(x, z));
        c.strokeStyle = deg >= 90 ? o : b;
        c.lineWidth = 4;
        c.stroke();
        c.restore();
        const last = pts[pts.length - 1], prev = pts[Math.max(0, pts.length - 3)];
        vec(c, prev[0], prev[1], last[0], last[1], deg >= 90 ? o : b, 4);
      }

      // 原子核與 α 粒子
      circ(c, nx, nz, 28, rgba(o, 0.25), 2, true);
      ball(c, nx, nz, 16, o, m.sym);
      ball(c, 58, nz - bPx, 10, y, 'α');

      // 右側計算面板
      line(c, 480, 24, 480, 306, rgba(d, 0.3), 2);
      t(c, tr('靶核：', 'Target: ') + tr(m.zh, m.en), 505, 52, 24, o, 420, 'left');
      t(c, tr('瞄準距 b = ', 'Impact b = ') + bVal + ' fm', 505, 98, 24, y, 420, 'left');
      t(c, 'tan(θ/2) = kZe² / (bK)', 505, 146, 22, d, 420, 'left');
      t(c, tr('散射角 θ = ', 'Angle θ = ') + num(deg, 1) + '°', 505, 200, 30, deg >= 90 ? o : g, 420, 'left');
      t(c, deg >= 90
        ? tr('✓ 大角度反彈！正電核極小且集中', '✓ Backscattering! Dense positive nucleus')
        : tr('小角度偏折（多數 α 粒子直接穿過）', 'Small deflection (most α pass through)'),
        505, 260, 22, deg >= 90 ? y : b, 435, 'left');

      $('out3').textContent = tr(
        m.zh + '、b = ' + bVal + ' fm → 散射角 θ = ' + num(deg, 1) + '°' + (deg >= 90 ? '（已達大角度反彈！）' : '（試著縮小 b 或提高 Z！）'),
        m.en + ', b = ' + bVal + ' fm → θ = ' + num(deg, 1) + '°' + (deg >= 90 ? ' (Large-angle backscattering!)' : ' (Try smaller b or larger Z!)')
      );
    }

    updZ = spin('z3', METALS, S, paint, v => tr(v.zh, v.en));
    updB = spin('b3', BS, S, paint, v => 'b = ' + v + ' fm');
    resets.push(() => { S.z3 = 3; S.b3 = 2; updZ(); updB(); paint(); });
    document.addEventListener('langchange', () => { updZ(); updB(); paint(); });
    paint();
  })();

  /* ── 4 質譜儀與平均原子量模擬台 ── */
  (() => {
    const c = ctx('lab4');
    const ELEMS = {
      cl: {sym: 'Cl', a1: '³⁵Cl', m1: 34.97, a2: '³⁷Cl', m2: 36.97, std: 35.45, stdPct: 76},
      cu: {sym: 'Cu', a1: '⁶³Cu', m1: 62.93, a2: '⁶⁵Cu', m2: 64.93, std: 63.55, stdPct: 69},
      b:  {sym: 'B',  a1: '¹⁰B',  m1: 10.01, a2: '¹¹B',  m2: 11.01, std: 10.81, stdPct: 20}
    };
    const PCTS = [10, 20, 30, 40, 50, 60, 69, 76, 85, 90];
    const S = {el: 'cl', ab4: 7};
    let updAb;

    function setEl(kEl) {
      S.el = kEl;
      ['cl', 'cu', 'b'].forEach(id => $('iso4-' + id).setAttribute('aria-pressed', String(id === kEl)));
      paint();
    }
    ['cl', 'cu', 'b'].forEach(id => { $('iso4-' + id).onclick = () => setEl(id); });

    function paint() {
      const el = ELEMS[S.el], p1 = PCTS[S.ab4], p2 = 100 - p1;
      const avg = el.m1 * (p1 / 100) + el.m2 * (p2 / 100);
      const match = Math.abs(avg - el.std) <= 0.03;
      clear(c, 330);

      // 質譜圖（左側）
      axes(c, 65, 275, 370, 215, 'm / z', tr('相對豐度 (%)', 'Abundance (%)'));
      const x1 = 175, x2 = 315;
      const h1 = p1 * 1.9, h2 = p2 * 1.9;
      c.fillStyle = b;
      c.fillRect(x1 - 22, 275 - h1, 44, h1);
      c.fillStyle = o;
      c.fillRect(x2 - 22, 275 - h2, 44, h2);
      t(c, el.a1, x1, 298, 22, b, 80);
      t(c, el.a2, x2, 298, 22, o, 80);
      t(c, p1 + '%', x1, 275 - h1 - 16, 22, b, 80);
      t(c, p2 + '%', x2, 275 - h2 - 16, 22, o, 80);

      // 加權中心箭頭
      const avgX = x1 + (x2 - x1) * (p2 / 100);
      vec(c, avgX, 58, avgX, 90, y, 4);
      t(c, num(avg, 2), avgX, 42, 22, y, 90);

      // 右側公式與比對
      line(c, 475, 24, 475, 306, rgba(d, 0.3), 2);
      t(c, el.a1 + ' (' + p1 + '%) ＋ ' + el.a2 + ' (' + p2 + '%)', 500, 52, 24, w, 440, 'left');
      t(c, '= ' + num(el.m1, 2) + '×' + num(p1 / 100, 2) + ' + ' + num(el.m2, 2) + '×' + num(p2 / 100, 2), 500, 102, 22, d, 440, 'left');
      t(c, tr('平均原子量 = ', 'Average mass = ') + num(avg, 2), 500, 158, 28, match ? g : y, 440, 'left');
      t(c, tr('週期表標準值：', 'Periodic table std: ') + num(el.std, 2), 500, 214, 24, b, 440, 'left');
      t(c, match
        ? tr('✓ 吻合地球天然豐度！', '✓ Matches natural terrestrial abundance!')
        : tr('調整豐度以對齊標準原子量', 'Adjust abundance to match standard mass'),
        500, 268, 22, match ? g : d, 440, 'left');

      $('out4').textContent = tr(
        el.sym + ' 平均原子量 = ' + num(avg, 2) + '（標準值 ' + num(el.std, 2) + '）' + (match ? ' ✓ 吻合！' : '。'),
        el.sym + ' average mass = ' + num(avg, 2) + ' (std ' + num(el.std, 2) + ')' + (match ? ' ✓ Match!' : '.')
      );
    }

    updAb = spin('ab4', PCTS, S, paint, v => v + '%');
    resets.push(() => { S.ab4 = 7; updAb(); setEl('cl'); });
    document.addEventListener('langchange', () => { updAb(); paint(); });
    paint();
  })();

  /* ── 5 莫斯利定律與第三週期半徑探測台 ── */
  (() => {
    const c = ctx('lab5');
    // Na (11) .. Ca (20)：共價／原子半徑 (pm) 與 K_alpha sqrt(nu) (單位 10^8 Hz^0.5)
    const EL5 = [
      {z: 11, sym: 'Na', r: 186, shells: 3},
      {z: 12, sym: 'Mg', r: 160, shells: 3},
      {z: 13, sym: 'Al', r: 143, shells: 3},
      {z: 14, sym: 'Si', r: 118, shells: 3},
      {z: 15, sym: 'P',  r: 110, shells: 3},
      {z: 16, sym: 'S',  r: 103, shells: 3},
      {z: 17, sym: 'Cl', r: 99,  shells: 3},
      {z: 18, sym: 'Ar', r: 98,  shells: 3},
      {z: 19, sym: 'K',  r: 227, shells: 4},
      {z: 20, sym: 'Ca', r: 197, shells: 4}
    ];
    const S = {z5: 0};
    let updZ5;

    function paint() {
      const cur = EL5[S.z5];
      const sqrtNu = 0.497 * (cur.z - 1); // 10^9 Hz^0.5 近似常數 a = sqrt(3/4 * R_inf * c) ≈ 0.497e8? 用相對單位 a*(Z-1)
      clear(c, 330);

      // 左側：莫斯利直線 √ν vs Z
      axes(c, 60, 275, 390, 215, 'Z', '√ν (×10⁸ Hz¹/²)');
      const px = z => 60 + (z - 10) * 35;
      const pz = z => 275 - (z - 10) * 18;
      line(c, px(11), pz(11), px(20), pz(20), rgba(b, 0.55), 3);
      EL5.forEach(e => {
        const active = e.z === cur.z;
        dot(c, px(e.z), pz(e.z), active ? y : b, active ? 9 : 5);
      });
      t(c, cur.sym + ' (Z=' + cur.z + ')', px(cur.z), pz(cur.z) - 22, 22, y, 130);

      // 右側：原子半徑視覺球與數據
      line(c, 480, 24, 480, 306, rgba(d, 0.3), 2);
      const radPx = (cur.r / 230) * 78;
      for (let s = cur.shells; s >= 1; s--) {
        circ(c, 605, 165, radPx * (s / cur.shells), rgba(b, 0.55), 2, s === cur.shells ? false : true);
      }
      ball(c, 605, 165, 14, o, cur.sym);
      t(c, tr('電子層 n = ', 'Shells n = ') + cur.shells, 730, 68, 24, w, 210, 'left');
      t(c, 'Z = ' + cur.z, 730, 114, 26, y, 210, 'left');
      t(c, 'r = ' + cur.r + ' pm', 730, 164, 28, cur.shells === 4 ? o : g, 210, 'left');
      t(c, '√ν ∝ ' + (cur.z - 1), 730, 214, 24, b, 210, 'left');
      t(c, cur.z === 19
        ? tr('跨入第 4 週期：半徑驟增！', 'New shell n=4: radius jumps!')
        : (cur.z <= 18 ? tr('同週期右移：Z 增、r 減', 'Across period: Z↑, r↓') : tr('第 4 週期右移：r 再減', 'Period 4: r shrinks again')),
        515, 282, 22, cur.z === 19 ? o : d, 430, 'left');

      $('out5').textContent = tr(
        cur.sym + '（Z = ' + cur.z + '，第 ' + cur.shells + ' 週期）：√ν 隨 (Z − 1) 線性遞增，原子半徑 r = ' + cur.r + ' pm。',
        cur.sym + ' (Z = ' + cur.z + ', Period ' + cur.shells + '): √ν grows linearly with (Z − 1); atomic radius r = ' + cur.r + ' pm.'
      );
    }

    updZ5 = spin('z5', EL5, S, paint, v => 'Z = ' + v.z + ' (' + v.sym + ')');
    resets.push(() => { S.z5 = 0; updZ5(); paint(); });
    document.addEventListener('langchange', () => { updZ5(); paint(); });
    paint();
  })();
})();
