/* ==================================================================
   conc4_air_1210_v1.js ｜ concerntration_4 tab1「空氣組成」步驟動畫（cvs-air，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：原子球、放大鏡、面板、火焰、溫度計、閃光）、
         assets/chem_glass25d_1207_v1.js（ChemGlass：第 1 步的集氣瓶、第 4 步的兩個瓶子）。本檔不改任何共用庫。
   人物圖：assets/characters/april/thinking.png（第 1 步）、assets/characters/march/normal.png（第 4 步呼吸），
         用 new Image() 預載；圖還沒載入時直接略過不畫，不會出錯。
   顏色語意（沿用本頁圓餅圖）：氮氣＝藍 #38bdf8、氧氣＝綠 #4ade80、惰性氣體（氬）＝橘 #fb923c、二氧化碳與水氣＝粉紅 #f472b6。
     → 分子球依「哪一種氣體」上色，不依元素上色：所以 O₂ 的 O 是綠色、CO₂ 與 H₂O 的 O 是粉紅色；球內一律寫元素符號（16px）分辨。
   版面：
     1 看不見的空氣：桌面 y 440；左＝角色（思考）＋集氣瓶（x 205）；中＝放大鏡（478,280，半徑 172）；右＝圖例面板（655～945）。
     2 一百份裡各占幾份：左＝10×10 方格（60～400 × 110～450，每格 34）；右＝份數／百分比表（列 y 150/205/260/310）＋堆疊比例條（y 372）。
     3 安定的氮氣：兩包洋芋片剖面（x 165「充空氣」、x 445「充氮氣」）；右＝液態氮面板（630～940）。
     4 活潑的氧氣：三格面板（燃燒／鐵生鏽／呼吸）。
     5 剩下的 1%：頂端比例條＋放大 1%；三張卡（氬氣／二氧化碳／水氣）。
   五步（steps [12,13,13,13,13]）：
     1 空瓶看起來什麼都沒有 → 放大鏡：N₂、O₂、Ar、CO₂ 分子不停亂動（熱運動）→ 圖例逐列亮起 → 「混合物」。
     2 100 個分子在方框裡亂飛，再依種類飛進 10×10 方格：78 氮、21 氧、1 其他；右表計數、百分比、比例條。
     3 充空氣的袋子：O₂ 飛到洋芋片上起反應，洋芋片變褐色；充氮氣的袋子：N₂ 碰到洋芋片就彈開，保持金黃；液態氮約 −196°C。
     4 兩瓶蠟燭（空氣中／氧氣多，氧多燒得旺，O₂ 飛進火焰被消耗）；O₂ 落到潮濕鐵釘上長出鐵鏽；角色吸入 O₂、呼出 CO₂。
     5 1% 拆成三塊：氬氣在焊接處形成保護罩；CO₂ 被葉子吸收（光合作用）、地球大氣把熱留住（溫室效應）；冰飲杯外水氣凝結成水珠。
   【示意／簡化（黃區）】
     ① 分子大小、間距、速度都是示意；真實氣體分子之間的距離比分子本身大很多，這裡為了看得到而畫得很擠。
     ② 第 1 步放大鏡內 N₂:O₂ = 12:3（約 4:1，合理），每個分子整顆在鏡框內，Ar、CO₂ 畫在最上層；但 Ar、CO₂ 各畫 1 個只是「讓你看得到它們存在」，CO₂ 實際只占約 0.04%，遠比畫的少。
     ③ 第 2 步的 100 格是取整數的示意（78＋21＋1），旁邊標實際體積百分比 78.1／20.9／0.9／0.1（乾燥空氣）。
     ④ 第 3 步洋芋片「變褐色」是把「油脂氧化、變質（油耗味、受潮變軟）」畫成看得見的變色；真實洋芋片變質不一定明顯變色。
        充空氣的袋子裡大部分仍是氮氣（7 N₂：5 O₂ 只是讓氧氣看得清楚，不是真實比例），定格時仍留 2 個 O₂（其中 1 個貼在洋芋片上反應）；氧氣被「消耗」的畫法是示意。液態氮 −196°C 是它在一大氣壓下的沸點。
     ⑤ 第 4 步：氧氣本身不可燃，是「助燃」；瓶子裡的 O₂ 飛進火焰被消耗是示意（燃燒產物 CO₂、H₂O 未畫）。
        鐵生鏽需要氧氣和水，這裡用水滴表示潮濕；鏽斑生長被大幅加速。呼吸畫成「吸入 O₂、呼出 CO₂」（呼出的氣體其實仍含不少氧氣）。
     ⑥ 第 5 步：百分比都是乾燥空氣的體積比例；水氣不給固定百分比。CO₂ 約 0.04%（約 420 ppm）。頂端比例條的 1% 放大框裡
        「橘 0.9／粉紅 0.1」沿用本頁的四捨五入值。溫室效應只畫「大氣把部分熱留住」的概念圖。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random、無 Date.now（亂數用 W5.hash）；不開自己的 requestAnimationFrame。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const HAS_GLASS = typeof ChemGlass !== 'undefined';
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L;
  const E = (u, a, b) => ease(seg(u, a, b));
  const WHITE = '#f6f3ea', YEL = '#ffe066', TEAL = '#4dd2ff', CORAL = '#ff8040', DIM = '#a3b8b0', GOOD = '#33cc99';
  const BLUE = '#38bdf8', GREEN = '#4ade80', ORANGE = '#fb923c', PINK = '#f472b6';
  const INK = '#0b1a15';
  const STEPS = [12, 13, 13, 13, 13];
  const MINF = 22;
  const TITLES = [
    ['空氣：看不見，但不是空的', 'Air: invisible, but not empty'],
    ['取 100 份空氣，依種類排排站', 'Sort 100 parts of air by kind'],
    ['氮氣：性質安定', 'Nitrogen: chemically stable'],
    ['氧氣：性質活潑，具有助燃性', 'Oxygen: reactive, supports burning'],
    ['剩下約 1%：氬氣、二氧化碳、水氣', 'The last 1%: argon, CO₂, water vapor']
  ];

  /* ══════════════ 文字（寬度超過 maxW 時縮字，但不低於 22px） ══════════════ */
  function fit(c, str, maxW, size, mono) { return maxW ? Math.max(MINF, C3.fitSize(c, str, maxW, size, MINF, mono)) : size; }
  function T(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = fit(c, str, maxW, size || 22, mono);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return w;
  }
  function P(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return null;
    const sz = maxW ? Math.max(MINF, C3.fitSize(c, str, maxW - 28, size || 22, MINF, mono)) : (size || 22);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const r = W5.pill(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return r;
  }
  function caption(c, a, str, col, y) {
    if (a <= 0.02 || !str) return;
    const yy = y || 508, sz = Math.max(MINF, C3.fitSize(c, str, 884, 22, MINF, false));
    const w = Math.min(930, W5.tw(c, str, sz, false) + 42), h = 42;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(11,26,21,0.93)'; W5.rr(c, 480 - w / 2, yy - h / 2, w, h, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = col || YEL; c.stroke();
    W5.label(c, str, 480, yy, col || YEL, sz, 'center', false);
    c.restore();
  }

  /* ══════════════ 人物圖（未載入就不畫） ══════════════ */
  const IMG = {};
  function img(src) {
    if (!IMG[src]) { const im = new Image(); im.src = src; IMG[src] = im; }
    return IMG[src];
  }
  const CHAR_THINK = 'assets/characters/april/thinking.png', CHAR_BREATH = 'assets/characters/march/normal.png';
  img(CHAR_THINK); img(CHAR_BREATH);
  /* (x 左緣, bot 腳底) 高 h；回傳實際畫的框 */
  function drawChar(c, src, x, bot, h, a) {
    const im = img(src);
    if (a <= 0.02 || !im.complete || !im.naturalWidth) return null;
    const w = h * im.naturalWidth / im.naturalHeight;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = 'rgba(0,10,6,0.35)'; c.beginPath(); c.ellipse(x + w / 2, bot, w * 0.42, 7, 0, 0, TAU); c.fill();
    c.drawImage(im, x, bot - h, w, h);
    c.restore();
    return { x, y: bot - h, w, h };
  }

  /* ══════════════ 分子（依氣體種類上色；球內寫元素符號） ══════════════ */
  const ATOM = {
    N: { col: BLUE, rim: '#0c4a6e' },
    O2: { col: GREEN, rim: '#14532d' },
    Ar: { col: ORANGE, rim: '#7c2d12' },
    Op: { col: PINK, rim: '#701a43' },          /* CO₂、H₂O 裡的 O（粉紅組） */
    Cp: { col: '#b0577f', rim: '#4a1230' },     /* CO₂ 裡的 C（深粉紅） */
    Hp: { col: '#fde2f0', rim: '#8a4a6a' }      /* H₂O 裡的 H */
  };
  /* 回傳原子列表 [x, y, r, key, symbol] */
  function atomsOf(kind, x, y, r, ang) {
    const cs = Math.cos(ang), sn = Math.sin(ang);
    if (kind === 'N2' || kind === 'O2') {
      const d = r * 0.8, k = kind === 'N2' ? 'N' : 'O2', sym = kind === 'N2' ? 'N' : 'O';
      return [[x - cs * d, y - sn * d, r, k, sym], [x + cs * d, y + sn * d, r, k, sym]];
    }
    if (kind === 'Ar') return [[x, y, r * 1.12, 'Ar', 'Ar']];
    if (kind === 'CO2') {
      const d = r * 1.6;
      return [[x - cs * d, y - sn * d, r, 'Op', 'O'], [x + cs * d, y + sn * d, r, 'Op', 'O'], [x, y, r * 0.92, 'Cp', 'C']];
    }
    /* H2O：ang＝兩個 H 朝的方向 */
    const d = r * 0.95;
    return [[x + Math.cos(ang - 0.91) * d, y + Math.sin(ang - 0.91) * d, r * 0.58, 'Hp', 'H'],
      [x + Math.cos(ang + 0.91) * d, y + Math.sin(ang + 0.91) * d, r * 0.58, 'Hp', 'H'], [x, y, r, 'Op', 'O']];
  }
  function atomBall(c, x, y, r, key) {
    const A = ATOM[key];
    const g = c.createRadialGradient(x - r * 0.34, y - r * 0.38, r * 0.08, x, y, r);
    g.addColorStop(0, 'rgba(255,255,255,0.92)'); g.addColorStop(0.32, A.col); g.addColorStop(1, W5.mix(A.col, INK, 0.5));
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    c.lineWidth = 1.5; c.strokeStyle = A.rim; c.stroke();
  }
  function atomText(c, x, y, sym, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.font = W5.font(16, true); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.lineJoin = 'round'; c.lineWidth = 3.5; c.strokeStyle = 'rgba(11,26,21,0.85)'; c.strokeText(sym, x, y + 0.5);
    c.fillStyle = '#ffffff'; c.fillText(sym, x, y + 0.5);
    c.restore();
  }
  /* o.a 透明度、o.lab 符號透明度（r≥13 才寫）、o.glow 光暈色、o.glowA */
  function mol(c, kind, x, y, r, ang, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    if (o.glow && (o.glowA || 0) > 0.02) W5.glow(c, x, y, r * 3.4, o.glow, 0.6 * o.glowA);
    const at = atomsOf(kind, x, y, r, ang);
    at.forEach(q => atomBall(c, q[0], q[1], q[2], q[3]));
    const la = o.lab == null ? 1 : o.lab;
    if (la > 0.02 && r >= 12) at.forEach(q => { if (q[2] >= 11) atomText(c, q[0], q[1], q[4], la); });
    c.restore();
  }
  /* 一群分子：先畫全部的球，再把元素符號疊在最上層；兩個符號太近（不同分子）時淡出其中較晚畫的，避免字壓字 */
  function molGroup(c, list) {
    const ats = list.map(m => atomsOf(m.kind, m.x, m.y, m.r, m.ang));
    list.forEach(m => mol(c, m.kind, m.x, m.y, m.r, m.ang, Object.assign({}, m, { lab: 0 })));
    const shown = [], order = list.map((m, i) => i).sort((a, b) => (list[b].top ? 1 : 0) - (list[a].top ? 1 : 0));
    order.forEach(i => { const m = list[i];
      const a = m.a == null ? 1 : m.a;
      if (a <= 0.05 || m.r < 12) return;
      let dmin = 1e9;
      for (const p of ats[i]) for (const q of shown) { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < dmin) dmin = d; }
      const la = (m.lab == null ? 1 : m.lab) * clamp01((dmin - 24) / 6) * a;
      if (la <= 0.02) return;
      ats[i].forEach(q => { if (q[2] >= 11) { atomText(c, q[0], q[1], q[4], la); shown.push(q); } });
    });
  }
  /* 方框內反彈（三角波），確定性 */
  const bounce = (seed, t, x0, y0, x1, y1, sp) => C3.bounce(seed, t, x0, y0, x1, y1, sp);

  /* ══════════════ 第 1 步：看不見的空氣 ══════════════ */
  const LP1 = { x: 478, y: 280, r: 172 };
  const JAR1 = { x: 228, y: 442, w: 104, h: 168 };
  const KINDS1 = (function () {
    /* 12 N₂ : 3 O₂（4:1）＋ Ar、CO₂ 各 1；Ar 放中央的家、CO₂ 放第 12 個家（兩者分開、整顆一定在鏡內），其餘打散 */
    const rest = [];
    for (let i = 0; i < 12; i++) rest.push('N2');
    for (let i = 0; i < 3; i++) rest.push('O2');
    const mixd = rest.map((k, i) => ({ k, h: hash(i * 7.31 + 2.2) })).sort((p, q) => p.h - q.h).map(o => o.k);
    mixd.splice(0, 0, 'Ar'); mixd.splice(12, 0, 'CO2');
    return mixd;
  })();
  const LEG1 = [
    { kind: 'N2', zh: '氮氣', en: 'Nitrogen', f: 'N₂', col: BLUE },
    { kind: 'O2', zh: '氧氣', en: 'Oxygen', f: 'O₂', col: GREEN },
    { kind: 'Ar', zh: '氬氣', en: 'Argon', f: 'Ar', col: ORANGE },
    { kind: 'CO2', zh: '二氧化碳', en: 'Carbon dioxide', f: 'CO₂', col: PINK }
  ];
  const LEG_T = [4.0, 4.9, 5.8, 6.7];
  function step1(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: 440 });
    /* 角色＋瓶子 */
    drawChar(c, CHAR_THINK, 6, 446, 184, 1);
    if (HAS_GLASS) {
      ChemGlass.jar(c, {
        x: JAR1.x, y: JAR1.y, w: JAR1.w, h: JAR1.h, lid: 0,
        inner: cc => {
          /* 瓶裡一點點細小的灰點（放大鏡出現後才看得出「其實有東西」） */
          const a = 0.55 * E(u, 2.0, 3.0);
          if (a <= 0.02) return;
          cc.save(); cc.globalAlpha *= a; cc.fillStyle = 'rgba(220,240,250,0.9)';
          for (let i = 0; i < 26; i++) {
            const p = bounce(i + 300, t, JAR1.x - 44, 290, JAR1.x + 44, 420, 30);
            cc.beginPath(); cc.arc(p.x, p.y, 1.6, 0, TAU); cc.fill();
          }
          cc.restore();
        }
      });
    }
    const qa = E(u, 0.4, 1.0) * (1 - E(u, 2.8, 3.1));
    T(c, qa, L('瓶子裡空空的？', 'Is the jar empty?'), 165, 118, WHITE, 26, 'center', false, 300);
    T(c, E(u, 3.1, 3.5), L('其實充滿看不見的分子', 'It is full of tiny molecules'), 165, 118, YEL, 22, 'center', false, 300);
    /* 放大鏡 */
    const la = E(u, 1.6, 2.6);
    const rr = LP1.r * lerp(0.35, 1, la);
    C3.loupe(c, LP1.x, LP1.y, rr, la, cc => paintAir1(cc, u, t), { from: [JAR1.x + 8, 352], handleAng: 0.78 });
    /* 圖例 */
    const pa = E(u, 3.6, 4.0);
    C3.panel(c, 655, 116, 290, 292, { a: pa });
    LEG1.forEach((g, i) => {
      const a = E(u, LEG_T[i], LEG_T[i] + 0.5); if (a <= 0.02) return;
      const y = 160 + i * 68, dx = (1 - a) * 30;
      mol(c, g.kind, 702 + dx, y, 14, 0, { a, lab: a });
      T(c, a, L(g.zh, g.en), 752 + dx, y - 14, WHITE, 22, 'left');
      T(c, a, g.f, 752 + dx, y + 15, g.col, 22, 'left', true);
    });
    T(c, E(u, 7.4, 8.0), L('分子不停地亂動（熱運動）', 'Molecules never stop moving'), LP1.x, 471, TEAL, 22, 'center', false, 330);
    P(c, E(u, 8.3, 8.9), L('氮氣分子約是氧氣的 4 倍', 'About 4 N₂ for every O₂'), 800, 440, BLUE, 22, 'center', false, 290);
    caption(c, E(u, 9.4, 10.0), L('空氣是好幾種物質混在一起的「混合物」', 'Air is a mixture of several substances'), YEL);
  }
  /* 放大鏡內的位置：每個分子繞著自己的「家」大幅遊走（避免整團疊在一起），看起來仍是亂動 */
  const HOME1 = (function () {
    const pts = [];
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const x = i * 60 + (j % 2 ? 30 : 0), y = j * 52;
      pts.push({ x, y, d: Math.hypot(x, y) + hash(i * 3 + j * 7) * 4 });
    }
    return pts.sort((a, b) => a.d - b.d).slice(0, 17);
  })();
  function pos1(i, t) {
    const h = HOME1[i], A = 11;
    const h1 = hash(i * 3.1 + 1), h2 = hash(i * 5.7 + 2), h3 = hash(i * 7.3 + 3), h4 = hash(i * 9.9 + 4);
    let x = h.x + A * (0.65 * Math.sin(t * (1.3 + h1 * 1.2) + h2 * TAU) + 0.35 * Math.sin(t * (2.9 + h3) + h4 * TAU));
    let y = h.y + A * (0.65 * Math.sin(t * (1.1 + h3 * 1.3) + h1 * TAU) + 0.35 * Math.sin(t * (3.1 + h2) + h3 * TAU));
    /* 保證整顆分子在鏡框內：中心距＋分子半長 ≤ 鏡半徑 − 8 */
    const k = KINDS1[i], half = (k === 'CO2' ? 2.6 : k === 'Ar' ? 1.15 : 1.8) * R1, d = Math.hypot(x, y), lim = LP1.r - 8 - half;
    if (d > lim) { x *= lim / d; y *= lim / d; }
    return { x: LP1.x + x, y: LP1.y + y };
  }
  const R1 = 13;
  /* Ar、CO₂ 周圍留空：別的分子靠太近就被推開（純函式，只看這一格的位置） */
  function posAll1(t) {
    const P = KINDS1.map((k, i) => pos1(i, t));
    const tops = KINDS1.map((k, i) => (k === 'Ar' || k === 'CO2') ? i : -1).filter(i => i >= 0);
    KINDS1.forEach((k, i) => {
      if (tops.indexOf(i) >= 0) return;
      tops.forEach(j => {
        const need = (KINDS1[j] === 'CO2' ? 2.6 : 1.15) * R1 + 1.8 * R1 + 4;
        const dx = P[i].x - P[j].x, dy = P[i].y - P[j].y, d = Math.hypot(dx, dy) || 1;
        if (d < need) { P[i] = { x: P[j].x + dx / d * need, y: P[j].y + dy / d * need }; }
      });
      const ox = P[i].x - LP1.x, oy = P[i].y - LP1.y, dd = Math.hypot(ox, oy), lim = LP1.r - 8 - 1.8 * R1;
      if (dd > lim) P[i] = { x: LP1.x + ox * lim / dd, y: LP1.y + oy * lim / dd };
    });
    return P;
  }
  function paintAir1(c, u, t) {
    const list = [], PA = posAll1(t), PB = posAll1(t - 0.12);
    KINDS1.forEach((k, i) => {
      const p = PA[i];
      const ang = hash(i * 2.9 + 4) * TAU + t * (hash(i * 1.3 + 8) - 0.5) * 2.2;
      const li = LEG1.findIndex(g => g.kind === k);
      const hp = seg(u, LEG_T[li], LEG_T[li] + 1.4), glowA = hp > 0 && hp < 1 ? Math.sin(hp * Math.PI) : 0;
      /* 運動方向的短線（速度感） */
      const q = PB[i], dx = p.x - q.x, dy = p.y - q.y, sp = Math.hypot(dx, dy);
      if (sp > 1.2) {
        c.save(); c.strokeStyle = W5.rgba(LEG1[li].col, 0.35); c.lineWidth = 3; c.lineCap = 'round';
        c.beginPath(); c.moveTo(p.x - dx / sp * 22, p.y - dy / sp * 22); c.lineTo(p.x - dx / sp * (22 + sp * 2.2), p.y - dy / sp * (22 + sp * 2.2)); c.stroke(); c.restore();
      }
      list.push({ kind: k, x: p.x, y: p.y, r: R1, ang, glow: LEG1[li].col, glowA, top: k === 'Ar' || k === 'CO2' });
    });
    /* Ar、CO₂ 最後畫（在最上層，不被別的分子蓋住），符號也優先寫 */
    molGroup(c, list.filter(m => !m.top).concat(list.filter(m => m.top)));
  }

  /* ══════════════ 第 2 步：100 份裡各占幾份 ══════════════ */
  const G2 = { x: 60, y: 110, cell: 34 };
  const KIND2 = i => i < 78 ? 'N2' : i < 99 ? 'O2' : 'Ar';
  const COL2 = { N2: BLUE, O2: GREEN, Ar: ORANGE };
  const DEP2 = i => i < 78 ? 2.0 + i * 0.045 : i < 99 ? 5.75 + (i - 78) * 0.06 : 7.2;
  const FLY2 = 0.75;
  const cellXY = i => ({ x: G2.x + (i % 10 + 0.5) * G2.cell, y: G2.y + (Math.floor(i / 10) + 0.5) * G2.cell });
  const cloudXY = (i, u) => bounce(i * 3 + 101, u, G2.x + 14, G2.y + 14, G2.x + 10 * G2.cell - 14, G2.y + 10 * G2.cell - 14, 45 + 35 * hash(i * 1.7 + 3));
  function landed(u) { let n = 0, o = 0, r = 0; for (let i = 0; i < 100; i++) if (u >= DEP2(i) + FLY2) { const k = KIND2(i); if (k === 'N2') n++; else if (k === 'O2') o++; else r++; } return [n, o, r]; }
  function step2(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, {});
    /* 方框（一塊立方體空氣的正面） */
    const gx = G2.x, gy = G2.y, gw = G2.cell * 10;
    c.save();
    c.fillStyle = 'rgba(140,200,230,0.07)'; W5.rr(c, gx - 8, gy - 8, gw + 16, gw + 16, 12); c.fill();
    c.strokeStyle = 'rgba(214,240,250,0.7)'; c.lineWidth = 2.4; c.stroke();
    /* 立體：右上兩條斜邊 */
    c.strokeStyle = 'rgba(214,240,250,0.28)'; c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(gx - 8 + 10, gy - 8); c.lineTo(gx + 6, gy - 22); c.lineTo(gx + gw + 22, gy - 22); c.lineTo(gx + gw + 22, gy + gw - 6); c.lineTo(gx + gw + 8, gy + gw + 6); c.stroke();
    c.beginPath(); c.moveTo(gx + gw + 8, gy - 6); c.lineTo(gx + gw + 22, gy - 22); c.stroke();
    /* 格線 */
    const ga = E(u, 1.4, 2.2);
    c.globalAlpha = 0.25 * ga; c.strokeStyle = WHITE; c.lineWidth = 1;
    for (let k = 1; k < 10; k++) {
      c.beginPath(); c.moveTo(gx + k * G2.cell, gy); c.lineTo(gx + k * G2.cell, gy + gw); c.stroke();
      c.beginPath(); c.moveTo(gx, gy + k * G2.cell); c.lineTo(gx + gw, gy + k * G2.cell); c.stroke();
    }
    c.restore();
    /* 先畫已經落格的，再畫還在飛／還在亂動的 */
    const flying = [];
    for (let i = 0; i < 100; i++) {
      const k = KIND2(i), d0 = DEP2(i), C = cellXY(i);
      if (u >= d0 + FLY2) {
        const pop = E(u, d0 + FLY2, d0 + FLY2 + 0.25);
        c.save(); c.globalAlpha *= 0.9;
        c.fillStyle = W5.rgba(COL2[k], 0.16 + 0.1 * (1 - pop)); c.strokeStyle = W5.rgba(COL2[k], 0.55);
        c.lineWidth = 1.4; W5.rr(c, C.x - G2.cell / 2 + 2, C.y - G2.cell / 2 + 2, G2.cell - 4, G2.cell - 4, 6); c.fill(); c.stroke();
        c.restore();
        mol(c, k, C.x, C.y, k === 'Ar' ? 7.5 : 6.6, k === 'Ar' ? 0 : 0.0, { lab: 0 });
      } else flying.push(i);
    }
    flying.forEach(i => {
      const k = KIND2(i), d0 = DEP2(i), C = cellXY(i);
      const ang0 = hash(i * 2.3 + 9) * TAU + u * (hash(i * 4.1) - 0.5) * 3;
      if (u < d0) { const p = cloudXY(i, u); mol(c, k, p.x, p.y, k === 'Ar' ? 7.5 : 6.6, ang0, { lab: 0 }); return; }
      const f = ease(seg(u, d0, d0 + FLY2)), P0 = cloudXY(i, d0);
      const x = lerp(P0.x, C.x, f), y = lerp(P0.y, C.y, f) - Math.sin(f * Math.PI) * 30;
      const ang = lerp(hash(i * 2.3 + 9) * TAU + d0 * (hash(i * 4.1) - 0.5) * 3, 0, f);
      mol(c, k, x, y, (k === 'Ar' ? 7.5 : 6.6) * (1 + 0.5 * Math.sin(f * Math.PI)), ang, { lab: 0, glow: COL2[k], glowA: Math.sin(f * Math.PI) });
    });
    T(c, E(u, 9.0, 9.6), L('1 格 ＝ 1 份（取整數，約）', '1 square = 1 part (rounded)'), gx + gw / 2, 473, DIM, 22, 'center', false, 360);

    /* 右側：說明 → 表格 */
    T(c, E(u, 0.3, 0.8) * (1 - E(u, 1.8, 2.1)), L('取 100 份體積的空氣', 'Take 100 parts of air'), 690, 230, YEL, 26, 'center', false, 460);
    T(c, E(u, 0.8, 1.3) * (1 - E(u, 1.8, 2.1)), L('依種類排排站', 'and sort them by kind'), 690, 272, WHITE, 22, 'center', false, 460);
    const [nN, nO, nR] = landed(u);
    const ha = E(u, 2.0, 2.5);
    T(c, ha, L('份數（約）', 'Parts (≈)'), 760, 104, DIM, 22, 'right', false, 170);
    T(c, ha, L('實際比例', 'Actual %'), 930, 104, DIM, 22, 'right', false, 150);
    const rowsA = [E(u, 2.0, 2.5), E(u, 5.5, 6.0), E(u, 6.9, 7.4), E(u, 6.9, 7.4)];
    const pctA = [E(u, 7.9, 8.3), E(u, 8.3, 8.7), E(u, 8.7, 9.1), E(u, 9.1, 9.5)];
    const rows = [
      { y: 150, kind: 'N2', zh: '氮氣 N₂', en: 'Nitrogen N₂', col: BLUE, pct: '78.1%' },
      { y: 205, kind: 'O2', zh: '氧氣 O₂', en: 'Oxygen O₂', col: GREEN, pct: '20.9%' },
      { y: 260, kind: 'Ar', zh: '惰性氣體', en: 'Noble gases', col: ORANGE, pct: '0.9%' },
      { y: 310, kind: 'CO2', zh: '二氧化碳等', en: 'CO₂ & others', col: PINK, pct: '0.1%' }
    ];
    rows.forEach((r, i) => {
      const a = rowsA[i]; if (a <= 0.02) return;
      c.save(); c.globalAlpha *= a * 0.9; c.fillStyle = 'rgba(23,51,42,0.75)'; W5.rr(c, 440, r.y - 23, 500, 46, 12); c.fill();
      c.strokeStyle = W5.rgba(r.col, 0.5); c.lineWidth = 1.6; c.stroke(); c.restore();
      mol(c, r.kind, 470, r.y, r.kind === 'CO2' ? 9 : 10, 0, { a, lab: 0 });
      T(c, a, L(r.zh, r.en), 500, r.y, r.col, 22, 'left', false, 190);
      T(c, pctA[i], r.pct, 930, r.y, r.col, 26, 'right', true);
    });
    /* 份數（計數，含跳動） */
    const cnt = (val, y, col, a, flash) => {
      if (a <= 0.02) return;
      T(c, a, L(val + ' 份', '' + val), 760, y, col, Math.round(26 * (1 + 0.18 * flash)), 'right', true);
    };
    const fl = (lastDep) => { const d = u - lastDep; return d >= 0 && d < 0.3 ? 1 - d / 0.3 : 0; };
    cnt(nN, 150, WHITE, rowsA[0], nN > 0 && nN < 78 ? 0.6 : fl(DEP2(77) + FLY2));
    cnt(nO, 205, WHITE, rowsA[1], nO > 0 && nO < 21 ? 0.6 : fl(DEP2(98) + FLY2));
    /* 惰性氣體＋二氧化碳等 共用 1 份（大括號） */
    if (rowsA[2] > 0.02) {
      c.save(); c.globalAlpha *= rowsA[2]; c.strokeStyle = WHITE; c.lineWidth = 2.2; c.lineCap = 'round';
      c.beginPath(); c.moveTo(664, 244); c.quadraticCurveTo(674, 244, 674, 256); c.lineTo(674, 278); c.quadraticCurveTo(674, 285, 682, 285);
      c.quadraticCurveTo(674, 285, 674, 292); c.lineTo(674, 314); c.quadraticCurveTo(674, 326, 664, 326); c.stroke(); c.restore();
      cnt(nR, 285, WHITE, rowsA[2], fl(DEP2(99) + FLY2));
    }
    /* 堆疊比例條 */
    const ba = E(u, 7.6, 8.0), bk = E(u, 7.7, 9.4);
    if (ba > 0.02) {
      const bx = 450, bw = 480, by = 360, bh = 30;
      c.save(); c.globalAlpha *= ba;
      c.fillStyle = 'rgba(11,26,21,0.9)'; W5.rr(c, bx - 3, by - 3, bw + 6, bh + 6, 10); c.fill();
      c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 1.5; c.stroke();
      let x = bx; const parts = [[78.1, BLUE], [20.9, GREEN], [0.9, ORANGE], [0.1, PINK]];
      c.save(); W5.rr(c, bx, by, bw, bh, 8); c.clip();
      parts.forEach(([p, col]) => {
        const w = bw * p / 100 * bk;
        const g = c.createLinearGradient(0, by, 0, by + bh); g.addColorStop(0, W5.mix(col, '#ffffff', 0.35)); g.addColorStop(0.5, col); g.addColorStop(1, W5.mix(col, INK, 0.35));
        c.fillStyle = g; c.fillRect(x, by, Math.max(w, p < 0.5 ? 2 * bk : 0), bh); x += w;
      });
      c.restore(); c.restore();
      T(c, E(u, 9.0, 9.5), L('約 4/5', '≈ 4/5'), bx + bw * 0.39, by + bh + 26, BLUE, 22, 'center');
      T(c, E(u, 9.0, 9.5), L('約 1/5', '≈ 1/5'), bx + bw * 0.885, by + bh + 26, GREEN, 22, 'center');
      T(c, E(u, 9.4, 9.9), L('乾燥空氣的體積比例', 'Dry air, by volume'), bx + bw / 2, by + bh + 64, DIM, 22, 'center', false, 460);
    }
    caption(c, E(u, 10.0, 10.6), L('空氣中，氮氣約占五分之四，氧氣約占五分之一', 'In air, nitrogen is about 4/5 and oxygen about 1/5'), YEL);
  }

  /* ══════════════ 第 3 步：安定的氮氣 ══════════════ */
  const BAG = { w: 214, top: 124, h: 250 };
  const CHIPS = [[-62, -22, 0.3], [-24, -16, -0.4], [14, -24, 0.2], [52, -18, -0.3], [-42, -44, -0.2], [0, -48, 0.5], [36, -42, -0.5]];
  function bagPath(c, cx) {
    const x0 = cx - BAG.w / 2, x1 = cx + BAG.w / 2, y0 = BAG.top, y1 = BAG.top + BAG.h, bul = 14;
    c.beginPath(); c.moveTo(x0 + 6, y0);
    c.lineTo(x1 - 6, y0);
    c.bezierCurveTo(x1 + bul, y0 + BAG.h * 0.3, x1 + bul, y1 - BAG.h * 0.3, x1 - 6, y1);
    c.lineTo(x0 + 6, y1);
    c.bezierCurveTo(x0 - bul, y1 - BAG.h * 0.3, x0 - bul, y0 + BAG.h * 0.3, x0 + 6, y0);
    c.closePath();
  }
  function chip(c, x, y, rot, stale, spot) {
    c.save(); c.translate(x, y); c.rotate(rot);
    const col = C3.mixHex('#f6c945', '#8a5a2b', clamp01(stale));
    const g = c.createLinearGradient(0, -12, 0, 12); g.addColorStop(0, W5.mix(col, '#ffffff', 0.35)); g.addColorStop(1, W5.mix(col, INK, 0.3));
    c.fillStyle = g; c.beginPath();
    c.moveTo(-24, 2); c.bezierCurveTo(-18, -14, 18, -16, 24, -2); c.bezierCurveTo(18, 10, -16, 14, -24, 2); c.fill();
    c.strokeStyle = W5.mix(col, INK, 0.5); c.lineWidth = 1.4; c.stroke();
    if (spot > 0.02) { c.fillStyle = 'rgba(90,50,20,' + (0.75 * spot) + ')'; c.beginPath(); c.ellipse(2, 0, 12 * spot + 3, 6 * spot + 2, 0.2, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.ellipse(-6, -6, 8, 2.4, -0.2, 0, TAU); c.fill();
    c.restore();
  }
  function bag(c, cx, sealCol, a, inner) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    /* 陰影 */
    c.fillStyle = 'rgba(0,10,6,0.35)'; c.beginPath(); c.ellipse(cx, BAG.top + BAG.h + 12, BAG.w * 0.5, 9, 0, 0, TAU); c.fill();
    /* 袋身（剖面透明） */
    const g = c.createLinearGradient(cx - BAG.w / 2, 0, cx + BAG.w / 2, 0);
    g.addColorStop(0, 'rgba(200,220,230,0.28)'); g.addColorStop(0.25, 'rgba(200,220,230,0.08)'); g.addColorStop(0.75, 'rgba(200,220,230,0.06)'); g.addColorStop(1, 'rgba(200,220,230,0.26)');
    c.fillStyle = g; bagPath(c, cx); c.fill();
    c.save(); bagPath(c, cx); c.clip(); inner(c); c.restore();
    c.strokeStyle = 'rgba(214,240,250,0.85)'; c.lineWidth = 2.4; bagPath(c, cx); c.stroke();
    /* 亮光 */
    c.fillStyle = 'rgba(255,255,255,0.18)'; c.fillRect(cx - BAG.w / 2 + 12, BAG.top + 34, 6, BAG.h - 70);
    /* 上下封口（壓紋） */
    [BAG.top - 4, BAG.top + BAG.h - 16].forEach(y => {
      const sg = c.createLinearGradient(0, y, 0, y + 20);
      sg.addColorStop(0, W5.mix(sealCol, '#ffffff', 0.3)); sg.addColorStop(1, W5.mix(sealCol, INK, 0.35));
      c.fillStyle = sg; W5.rr(c, cx - BAG.w / 2 + 2, y, BAG.w - 4, 20, 4); c.fill();
      c.strokeStyle = 'rgba(11,26,21,0.45)'; c.lineWidth = 1.2;
      for (let x = cx - BAG.w / 2 + 8; x < cx + BAG.w / 2 - 6; x += 7) { c.beginPath(); c.moveTo(x, y + 3); c.lineTo(x + 3, y + 17); c.stroke(); }
    });
    c.restore();
  }
  /* 袋內分子的「家」：3 欄 × 4 列，分子在家附近小幅亂動、緩慢轉動（不會整團疊在一起） */
  const SLOT3 = (function () { const o = []; for (let r = 0; r < 4; r++) for (let q = 0; q < 3; q++) o.push([(q - 1) * 58 + (r % 2 ? 10 : -10), 44 + r * 35]); return o; })();
  function slotPos(cx, idx, seed, t) {
    const j = C3.jig(seed, t * 0.8, 7), sl = SLOT3[idx];
    return { x: cx + sl[0] + j.x, y: BAG.top + sl[1] + j.y, ang: Math.sin(t * (0.6 + hash(seed) * 0.6) + seed) * 0.55 };
  }
  /* 袋 A 的 O₂ 反應時間 */
  const RX3 = [{ t: 2.4, chip: 1, slot: 7 }, { t: 3.9, chip: 3, slot: 9 }, { t: 5.4, chip: 5, slot: 4 }];
  const NSLOT_A = [0, 1, 2, 3, 5, 8, 10];
  /* 一直留在袋裡的 O₂：一個在空中亂動（家 6），一個 9.4 秒起飛到洋芋片上、貼著起反應到最後（家 11） */
  const O2STAY = { slot: 6, seed: 61 }, O2LAST = { slot: 11, seed: 71, t: 9.4, chip: 6 };
  function bagInnerA(c, cx, u, t) {
    const gx0 = cx - 82, gx1 = cx + 82, gy0 = BAG.top + 36, gy1 = BAG.top + 160;
    const chipBase = BAG.top + BAG.h - 22;
    const done = RX3.map(r => E(u, r.t + 1.0, r.t + 2.2));
    const stale = clamp01((done[0] + done[1] + done[2]) / 3 * 0.9 + E(u, 6.5, 8.5) * 0.25);
    CHIPS.forEach((q, i) => {
      let spot = 0; RX3.forEach((r, k) => { if (r.chip === i) spot = done[k]; });
      if (i === O2LAST.chip) spot = Math.max(spot, 0.85 * E(u, O2LAST.t + 1.0, O2LAST.t + 3.2));
      chip(c, cx + q[0], chipBase + q[1], q[2], stale, spot);
    });
    const list = [];
    NSLOT_A.forEach((sl, i) => { const p = slotPos(cx, sl, i * 7 + 41, t); list.push({ kind: 'N2', x: p.x, y: p.y, r: 12, ang: p.ang }); });
    RX3.forEach((r, k) => {
      const seed = 80 + k * 9, tStart = s0 => slotPos(cx, r.slot, seed, s0);
      const p0 = u < r.t ? tStart(u) : tStart(r.t);
      const q = CHIPS[r.chip], tx = cx + q[0], ty = chipBase + q[1] - 8;
      const f = ease(seg(u, r.t, r.t + 1.0));
      const fade = 1 - E(u, r.t + 1.0, r.t + 1.5);
      list.push({ kind: 'O2', x: lerp(p0.x, tx, f), y: lerp(p0.y, ty, f), r: 12, ang: p0.ang, a: fade, glow: GREEN, glowA: f * fade });
      const fl = seg(u, r.t + 0.9, r.t + 1.6);
      if (fl > 0 && fl < 1) C3.flash(c, tx, ty, Math.sin(fl * Math.PI), CORAL, 22);
    });
    /* 留下來的 O₂ */
    const ps = slotPos(cx, O2STAY.slot, O2STAY.seed, t);
    list.push({ kind: 'O2', x: ps.x, y: ps.y, r: 12, ang: ps.ang });
    {
      const r = O2LAST, p0 = slotPos(cx, r.slot, r.seed, Math.min(u, r.t)), pn = slotPos(cx, r.slot, r.seed, t);
      const q = CHIPS[r.chip], tx = cx + q[0], ty = chipBase + q[1] - 14;
      const f = ease(seg(u, r.t, r.t + 1.0));
      const st = u < r.t ? pn : { x: lerp(p0.x, tx, f), y: lerp(p0.y, ty, f) + (f >= 1 ? Math.sin(t * 9) * 1.2 : 0) };
      const pulse = f >= 1 ? 0.55 + 0.45 * Math.sin(t * 5) : f;
      list.push({ kind: 'O2', x: st.x, y: st.y, r: 12, ang: u < r.t ? pn.ang : lerp(p0.ang, 0, f), glow: CORAL, glowA: pulse });
      const fl = seg(u, r.t + 0.9, r.t + 1.6);
      if (fl > 0 && fl < 1) C3.flash(c, tx, ty + 6, Math.sin(fl * Math.PI), CORAL, 22);
    }
    molGroup(c, list);
  }
  const HIT3 = [{ t: 2.6, chip: 2, i: 10 }, { t: 4.4, chip: 0, i: 9 }, { t: 6.0, chip: 5, i: 7 }];
  function bagInnerB(c, cx, u, t) {
    const gx0 = cx - 82, gx1 = cx + 82, gy0 = BAG.top + 36, gy1 = BAG.top + 160;
    const chipBase = BAG.top + BAG.h - 22;
    CHIPS.forEach((q, i) => chip(c, cx + q[0], chipBase + q[1], q[2], 0, 0));
    const list = [];
    for (let i = 0; i < 11; i++) {
      const sp = slotPos(cx, i, i * 7 + 141, t);
      let p = { x: sp.x, y: sp.y };
      const hit = HIT3.find(h => h.i === i);
      if (hit) {
        const q = CHIPS[hit.chip], tx = cx + q[0], ty = chipBase + q[1] - 22;
        const go = ease(seg(u, hit.t, hit.t + 0.8)), back = ease(seg(u, hit.t + 0.8, hit.t + 1.7));
        const pin = slotPos(cx, i, i * 7 + 141, hit.t);
        const out = { x: (pin.x + tx) / 2, y: (pin.y + ty) / 2 - 10 };
        if (u >= hit.t && u < hit.t + 1.7) p = back > 0 ? { x: lerp(tx, out.x, back), y: lerp(ty, out.y, back) } : { x: lerp(pin.x, tx, go), y: lerp(pin.y, ty, go) };
        else if (u >= hit.t + 1.7) { const k = E(u, hit.t + 1.7, hit.t + 2.6); p = { x: lerp(out.x, p.x, k), y: lerp(out.y, p.y, k) }; }
        const rp = seg(u, hit.t + 0.75, hit.t + 1.35);
        if (rp > 0 && rp < 1) {
          c.save(); c.globalAlpha *= (1 - rp); c.strokeStyle = WHITE; c.lineWidth = 2.4;
          c.beginPath(); c.arc(tx, ty + 10, 10 + 26 * rp, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); c.restore();
        }
      }
      list.push({ kind: 'N2', x: p.x, y: p.y, r: 12, ang: sp.ang });
    }
    molGroup(c, list);
  }
  function dewar(c, x, bot, w, h, u, t) {
    const x0 = x - w / 2, x1 = x + w / 2, top = bot - h, ry = w * 0.16;
    c.save();
    c.fillStyle = 'rgba(0,10,6,0.35)'; c.beginPath(); c.ellipse(x, bot + 4, w * 0.62, 8, 0, 0, TAU); c.fill();
    const g = c.createLinearGradient(x0, 0, x1, 0);
    g.addColorStop(0, '#5d6b72'); g.addColorStop(0.25, '#e7eef1'); g.addColorStop(0.45, '#aab7bd'); g.addColorStop(0.8, '#7b8a91'); g.addColorStop(1, '#4b575d');
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, top); c.lineTo(x0, bot); c.ellipse(x, bot, w / 2, ry, 0, Math.PI, 0, true); c.lineTo(x1, top); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(11,26,21,0.6)'; c.lineWidth = 1.5; c.stroke();
    /* 開口：液面（淡藍、沸騰小泡） */
    c.fillStyle = '#2a3a40'; c.beginPath(); c.ellipse(x, top, w / 2, ry, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(190,230,255,0.85)'; c.beginPath(); c.ellipse(x, top + 3, w / 2 - 9, ry - 4, 0, 0, TAU); c.fill();
    for (let i = 0; i < 7; i++) {
      const ph = (t * 2.2 + hash(i * 3.1)) % 1;
      c.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - ph)) + ')'; c.lineWidth = 1.2;
      c.beginPath(); c.arc(x + (hash(i * 7.7) - 0.5) * (w - 26), top + 3 + (hash(i * 5.1) - 0.5) * (ry - 6), 2 + 3 * ph, 0, TAU); c.stroke();
    }
    c.strokeStyle = '#d7e0e4'; c.lineWidth = 3; c.beginPath(); c.ellipse(x, top, w / 2, ry, 0, 0, TAU); c.stroke();
    c.restore();
    /* 白霧：往上冒、從瓶口兩側往下流 */
    C3.smoke(c, x, top - 2, t, { n: 10, h: 90, col: '#eef8ff', spread: 26, r: 10, speed: 0.35 });
    for (let k = 0; k < 2; k++) {
      for (let i = 0; i < 5; i++) {
        const ph = ((t * 0.3 + i / 5 + k * 0.1) % 1 + 1) % 1, side = k ? 1 : -1;
        W5.glow(c, x + side * (w / 2 + 4 + ph * 14), top + ph * h * 0.7, 12 + ph * 10, '#eef8ff', 0.35 * Math.sin(ph * Math.PI));
      }
    }
  }
  function step3(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: 392 });
    const A = 165, B = 445;
    bag(c, A, CORAL, E(u, 0, 0.6), cc => bagInnerA(cc, A, u, t));
    bag(c, B, BLUE, E(u, 0.2, 0.8), cc => bagInnerB(cc, B, u, t));
    P(c, E(u, 0.4, 0.9), L('充空氣', 'Filled with air'), A, 100, CORAL, 22, 'center', false, 240);
    P(c, E(u, 0.6, 1.1), L('充氮氣', 'Filled with N₂'), B, 100, BLUE, 22, 'center', false, 240);
    /* 結果（袋下兩行） */
    T(c, E(u, 6.6, 7.1), L('✗ 食物變質（變色）', '✗ Food goes bad'), A, 414, CORAL, 22, 'center', false, 260);
    T(c, E(u, 6.9, 7.4), L('氧氣和食物起反應', 'O₂ reacts with food'), A, 446, WHITE, 22, 'center', false, 260);
    T(c, E(u, 7.2, 7.7), L('✓ 保持新鮮', '✓ Stays fresh'), B, 414, GOOD, 22, 'center', false, 260);
    T(c, E(u, 7.5, 8.0), L('氮氣碰到也不反應', 'N₂ does not react'), B, 446, WHITE, 22, 'center', false, 260);
    /* 液態氮 */
    const la = E(u, 8.2, 8.9);
    if (la > 0.02) {
      c.save(); c.globalAlpha *= la; c.translate((1 - la) * 40, 0);
      C3.panel(c, 628, 88, 312, 384, { bg: 'rgba(14,40,52,0.88)', col: W5.rgba(BLUE, 0.6) });
      T(c, 1, L('液態氮', 'Liquid nitrogen'), 784, 118, BLUE, 26, 'center', false, 290);
      dewar(c, 706, 378, 92, 150, u, t);
      C3.thermo(c, 812, 160, 220, { frac: 0.04, col: TEAL, text: '−196°C', textCol: TEAL });
      T(c, 1, L('溫度極低', 'Extremely cold'), 784, 412, WHITE, 22, 'center', false, 290);
      T(c, E(u, 9.2, 9.8), L('冷凍治療、低溫保存', 'Cryotherapy, cold storage'), 784, 444, YEL, 22, 'center', false, 296);
      c.restore();
    }
    caption(c, E(u, 10.2, 10.8), L('氮氣性質安定（不可燃也不助燃），常充入食品包裝來保鮮', 'N₂ is stable (does not burn or support burning): used to keep food fresh'), YEL);
  }

  /* ══════════════ 第 4 步：活潑的氧氣 ══════════════ */
  const PN = [{ x: 18, w: 302 }, { x: 330, w: 300 }, { x: 640, w: 302 }];
  const PY0 = 92, PH = 386;
  function candle(c, x, bot, hgt, flameH, t, seed) {
    const w = 26, top = bot - hgt;
    c.save();
    const g = c.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    g.addColorStop(0, '#cfc6b0'); g.addColorStop(0.3, '#fffaf0'); g.addColorStop(1, '#b3a98f');
    c.fillStyle = g; c.fillRect(x - w / 2, top, w, hgt);
    c.fillStyle = '#efe6d2'; c.beginPath(); c.ellipse(x, top, w / 2, 4, 0, 0, TAU); c.fill();
    c.strokeStyle = '#3b3328'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(x, top); c.lineTo(x + 1, top - 8); c.stroke();
    c.restore();
    C3.flame(c, x + 1, top - 4, flameH, t, { seed, w: flameH * 0.34 });
    return top - 4;
  }
  function panel4(c, i, a, title, col) {
    const p = PN[i];
    C3.panel(c, p.x, PY0, p.w, PH, { a, bg: 'rgba(23,51,42,0.8)', col: W5.rgba(col, 0.55) });
    T(c, a, title, p.x + p.w / 2, PY0 + 26, col, 24, 'center', false, p.w - 20);
  }
  function burnScene(c, u, t, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    const JA = { x: 98, w: 116 }, JB = { x: 240, w: 116 }, jy = 432, jh = 226;
    /* 瓶子後壁與氣體 → 蠟燭 → 分子 → 瓶子前壁：直接用 ChemGlass.jar 的 inner 畫 */
    const drawJar = (J, rich) => {
      const inner = cc => {
        const cbot = jy - 18, ftop = candle(cc, J.x, cbot, 70, rich ? 92 : 44, t, rich ? 2 : 0);
        /* O₂ 流進火焰（2026-12-10 修：不黏成一團）：左右各一條路線，從瓶壁旁斜斜流到火焰兩側就消失（被消耗）；
           同一條路線上前後兩個分子的間距 ≥ 一個分子長＋一顆原子直徑，兩條路線的終點相隔 ≥ 36px */
        const fH = rich ? 92 : 44, P = rich ? 0.9 : 1.8, TT = 1.6;
        [-1, 1].forEach((sd, ln) => {
          const x0 = J.x + sd * 42, y0 = jy - jh + 30, x1 = J.x + sd * 18, y1 = ftop + fH * 0.5;
          for (let k = 0; k < 12; k++) {
            const b = 0.2 + ln * P / 2 + k * P, age = u - b; if (age < 0 || age > TT) continue;
            const f = age / TT;
            mol(cc, 'O2', lerp(x0, x1, f), lerp(y0, y1, f), 7, sd * 0.9 + 0.3 * Math.sin(t + k), { a: E(age, 0, 0.2) * (1 - E(age, TT - 0.35, TT)), lab: 0, glow: YEL, glowA: E(age, TT - 0.6, TT - 0.2) });
          }
        });
        if (!rich) {   /* 空氣中的 N₂：停在火焰正上方的中間帶，小幅抖動、不碰 O₂ 路線 */
          [[J.x, jy - jh + 32], [J.x, jy - jh + 72]].forEach((q, i) => mol(cc, 'N2', q[0] + Math.sin(t * 1.7 + i) * 2, q[1] + Math.cos(t * 1.3 + i) * 2, 7, i * 1.3 + t * 0.6, { lab: 0 }));
        }
      };
      if (HAS_GLASS) ChemGlass.jar(c, { x: J.x, y: jy, w: J.w, h: jh, gas: rich ? '74,222,128' : null, gasA: rich ? 0.6 : 0, inner });
      else inner(c);
    };
    drawJar(JA, false); drawJar(JB, true);
    c.restore();
    T(c, a, L('空氣中', 'In air'), JA.x, 458, WHITE, 22, 'center', false, 130);
    T(c, a, L('氧氣多', 'More O₂'), JB.x, 458, GREEN, 22, 'center', false, 130);
    T(c, a * E(u, 1.6, 2.2), L('燒得更旺！', 'Burns brighter!'), JB.x, 162, YEL, 22, 'center', false, 150);
  }
  /* 鐵釘：鏽斑位置與時間 */
  const RUST = [0.12, 0.3, 0.52, 0.7, 0.86, 0.42, 0.2, 0.62].map((f, i) => ({ f, t: 4.4 + i * 0.7, dy: (hash(i * 4.1) - 0.5) * 8 }));
  function rustScene(c, u, t, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    const x0 = 372, x1 = 592, y = 330;
    /* 濕紙巾＋水 */
    c.fillStyle = 'rgba(159,214,242,0.22)'; c.beginPath(); c.ellipse(480, 352, 128, 16, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(159,214,242,0.55)'; c.lineWidth = 1.5; c.stroke();
    /* 釘子 */
    const g = c.createLinearGradient(0, y - 9, 0, y + 9);
    g.addColorStop(0, '#e7eef1'); g.addColorStop(0.45, '#9aa7ad'); g.addColorStop(1, '#4b575d');
    c.fillStyle = g; c.beginPath(); c.moveTo(x0 + 10, y - 8); c.lineTo(x1 - 24, y - 8); c.lineTo(x1, y); c.lineTo(x1 - 24, y + 8); c.lineTo(x0 + 10, y + 8); c.closePath(); c.fill();
    const hg = c.createLinearGradient(x0, 0, x0 + 12, 0); hg.addColorStop(0, '#6b787e'); hg.addColorStop(1, '#d5dde0');
    c.fillStyle = hg; W5.rr(c, x0, y - 22, 12, 44, 4); c.fill();
    c.strokeStyle = 'rgba(11,26,21,0.55)'; c.lineWidth = 1.2; c.stroke();
    /* 鏽斑 */
    RUST.forEach(r => {
      const k = E(u, r.t + 0.6, r.t + 2.4); if (k <= 0.02) return;
      const xx = lerp(x0 + 20, x1 - 30, r.f);
      c.fillStyle = 'rgba(160,72,30,' + (0.9 * k) + ')'; c.beginPath(); c.ellipse(xx, y + r.dy * 0.5, 9 + 14 * k, 5 + 3 * k, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(210,110,50,' + (0.6 * k) + ')'; c.beginPath(); c.ellipse(xx - 4, y - 2 + r.dy * 0.5, 5 + 6 * k, 2.5 + 1.5 * k, 0, 0, TAU); c.fill();
    });
    /* 水滴 */
    [[420, 318], [505, 318], [560, 320]].forEach(([dx, dy], i) => C3.drop(c, dx, dy, 5 + i % 2, 'rgba(159,214,242,0.85)'));
    /* 空氣裡的 O₂：三個固定位置小幅抖動（彼此相隔 80px） */
    [390, 470, 550].forEach((x, i) => mol(c, 'O2', x + Math.sin(t * 1.3 + i * 2) * 3, 160 + Math.cos(t * 1.1 + i) * 3, 9, t * 0.7 + i * 1.7, { lab: 0 }));
    /* O₂ 一次一個、垂直落到鏽斑位置，碰到鐵釘前就淡出（被消耗）；前一個消失後下一個才接近，不會疊在一起 */
    RUST.forEach((r, i) => {
      const age = u - (r.t - 1.0); if (age < 0 || age > 1.1) return;
      const xx = lerp(x0 + 20, x1 - 30, r.f), f = ease(clamp01(age / 1.0));
      mol(c, 'O2', xx, lerp(215, y - 14, f), 9, t + i, { a: E(age, 0, 0.15) * (1 - E(age, 0.9, 1.1)), lab: 0, glow: CORAL, glowA: E(age, 0.7, 0.95) * (1 - E(age, 0.95, 1.1)) });
    });
    c.restore();
    T(c, a, L('鐵 ＋ 氧氣 ＋ 水', 'Iron + O₂ + water'), 480, 404, WHITE, 22, 'center', false, 280);
    T(c, a * E(u, 6.0, 6.6), L('→ 紅棕色的鐵鏽', '→ reddish-brown rust'), 480, 440, CORAL, 22, 'center', false, 280);
  }
  function breathScene(c, u, t, a) {
    if (a <= 0.02) return;
    const box = drawChar(c, CHAR_BREATH, 720, 462, 214, a);
    /* 嘴約在圖寬 50%、圖高 42%；臉的左右緣約在圖寬 15%／85%：分子只在臉外側出現／消失，不壓臉 */
    const my = box ? box.y + box.h * 0.42 : 340, faceL = box ? box.x + box.w * 0.13 : 738, faceR = box ? box.x + box.w * 0.88 : 844;
    const T0 = 7.4, PER = 3.0;
    /* 吸氣：O₂ 從右邊飛進嘴；呼氣：CO₂ 從嘴往左上飄出 */
    /* 2026-12-10 修：一次只有一個 O₂ 飛進嘴、一次只有一個 CO₂ 飄出（不黏成一串） */
    for (let k = 0; k < 6; k++) {
      const cyc = Math.floor(k / 2), j = k % 2, b = T0 + cyc * PER + j * 1.45, age = u - b;
      if (age < 0 || age > 1.3) continue;
      const f = ease(age / 1.3), sy = 250 + hash(k * 2.1) * 100, sx = 925;
      mol(c, 'O2', lerp(sx, faceR + 6, f), lerp(sy, my, f), 9, k + t, { a: a * E(age, 0, 0.15) * (1 - E(age, 0.95, 1.3)), lab: 0 });
    }
    for (let k = 0; k < 6; k++) {
      const cyc = Math.floor(k / 2), j = k % 2, b = T0 + 1.5 + cyc * PER + j * 1.5, age = u - b;
      if (age < 0 || age > 1.45) continue;
      const f = ease(age / 1.45), ex = 668, ey = my - 30 + j * 50;
      mol(c, 'CO2', lerp(faceL - 10, ex, f), lerp(my, ey, f), 7, 0.3 + k, { a: a * E(age, 0, 0.2) * (1 - E(age, 1.05, 1.45)), lab: 0 });
    }
    /* 胸口亮一下（吸氣時） */
    const ph = u > T0 ? ((u - T0) % PER) / PER : -1;
    if (ph >= 0 && box) W5.glow(c, box.x + box.w * 0.5, box.y + box.h * 0.6, 46, GREEN, 0.28 * a * Math.sin(Math.min(1, ph / 0.55) * Math.PI));
    T(c, a, L('吸入 O₂', 'Inhale O₂'), 880, 160, GREEN, 22, 'center', false, 110);
    T(c, a, L('呼出 CO₂', 'Exhale CO₂'), 712, 160, PINK, 22, 'center', false, 130);
  }
  function step4(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, {});
    const a1 = E(u, 0.1, 0.7), a2 = E(u, 3.6, 4.2), a3 = E(u, 6.8, 7.4);
    panel4(c, 0, a1, L('燃燒：氧氣助燃', 'Burning'), YEL);
    burnScene(c, u, t, a1);
    panel4(c, 1, a2, L('鐵生鏽', 'Rusting'), CORAL);
    rustScene(c, u, t, a2);
    panel4(c, 2, a3, L('呼吸作用', 'Breathing'), GREEN);
    breathScene(c, u, t, a3);
    caption(c, E(u, 10.4, 11.0), L('氧氣性質活潑：能助燃（本身不可燃），也參與生鏽與呼吸', 'O₂ is reactive: it supports burning (it is not a fuel), rusting and breathing'), YEL);
  }

  /* ══════════════ 第 5 步：剩下的 1% ══════════════ */
  const CARD = [{ x: 18, w: 302, col: ORANGE }, { x: 330, w: 300, col: PINK }, { x: 640, w: 302, col: PINK }];
  const CY0 = 132, CH = 346;
  function card(c, i, a, head, sub) {
    const p = CARD[i];
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.translate(0, (1 - a) * 24);
    C3.panel(c, p.x, CY0, p.w, CH, { bg: 'rgba(23,51,42,0.82)', col: W5.rgba(p.col, 0.6) });
    T(c, 1, head, p.x + p.w / 2, CY0 + 28, p.col, 24, 'center', false, p.w - 20);
    T(c, 1, sub, p.x + p.w / 2, CY0 + 60, WHITE, 22, 'center', false, p.w - 20);
    c.restore();
  }
  function topBar(c, u) {
    const a = E(u, 0, 0.5); if (a <= 0.02) return;
    const bx = 60, bw = 700, by = 92, bh = 18;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = 'rgba(11,26,21,0.9)'; W5.rr(c, bx - 3, by - 3, bw + 6, bh + 6, 8); c.fill();
    let x = bx;
    [[78.1, BLUE], [20.9, GREEN], [0.9, ORANGE], [0.1, PINK]].forEach(([p, col]) => {
      const w = Math.max(1.5, bw * p / 100); c.fillStyle = col; c.fillRect(x, by, w, bh); x += bw * p / 100;
    });
    /* 放大 1% */
    const z = E(u, 0.3, 1.0), sx = bx + bw * 0.99, mx0 = 790, mx1 = 940, my0 = 86, mh = 30;
    c.strokeStyle = 'rgba(255,224,102,0.75)'; c.setLineDash([5, 4]); c.lineWidth = 1.6;
    c.beginPath(); c.moveTo(sx, by - 2); c.lineTo(lerp(sx, mx0, z), lerp(by, my0, z)); c.moveTo(bx + bw, by + bh + 2); c.lineTo(lerp(bx + bw, mx0, z), lerp(by + bh, my0 + mh, z)); c.stroke();
    c.setLineDash([]);
    if (z > 0.05) {
      const w = (mx1 - mx0) * z;
      c.fillStyle = ORANGE; c.fillRect(mx0, my0, w * 0.9, mh);
      c.fillStyle = PINK; c.fillRect(mx0 + w * 0.9, my0, w * 0.1, mh);
      c.strokeStyle = YEL; c.lineWidth = 2; c.strokeRect(mx0, my0, w, mh);
    }
    c.restore();
  }
  /* 三塊小方塊從放大框掉到三張卡 */
  function dropChips(c, u) {
    const tg = [[169, 0.9, ORANGE], [480, 3.9, PINK], [791, 6.9, PINK]];
    tg.forEach(([x, t0, col], i) => {
      const k = seg(u, t0 - 0.7, t0); if (k <= 0 || k >= 1) return;
      const sx = i === 0 ? 855 : i === 1 ? 932 : 936, f = ease(k);
      const x0 = lerp(sx, x, f), y0 = lerp(101, CY0 + 6, f) - Math.sin(f * Math.PI) * 40;
      c.save(); W5.glow(c, x0, y0, 24, col, 0.5); c.fillStyle = col; W5.rr(c, x0 - 9, y0 - 9, 18, 18, 4); c.fill(); c.restore();
    });
  }
  function weldScene(c, u, t, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    const ax = 160, ay = 352;
    /* 兩塊鋼板 */
    [[40, ax - 2], [ax + 2, 296]].forEach(([x0, x1]) => {
      const g = c.createLinearGradient(0, ay, 0, ay + 22); g.addColorStop(0, '#d5dde0'); g.addColorStop(0.4, '#8f9ca2'); g.addColorStop(1, '#4b575d');
      c.fillStyle = g; c.fillRect(x0, ay, x1 - x0, 22);
      c.fillStyle = '#5d6a70'; c.beginPath(); c.moveTo(x0, ay); c.lineTo(x0 + 10, ay - 8); c.lineTo(x1 + 10, ay - 8); c.lineTo(x1, ay); c.closePath(); c.fill();
    });
    /* 焊道 */
    c.fillStyle = '#c9a36b'; c.fillRect(ax - 5, ay - 4, 10, 4);
    /* 保護罩（氬氣） */
    const sh = E(u, 1.8, 3.2);
    if (sh > 0.02) {
      const g = c.createRadialGradient(ax, ay, 4, ax, ay, 72);
      g.addColorStop(0, W5.rgba(ORANGE, 0.32 * sh)); g.addColorStop(1, W5.rgba(ORANGE, 0.04 * sh));
      c.fillStyle = g; c.beginPath(); c.ellipse(ax, ay, 76, 62, 0, Math.PI, TAU); c.closePath(); c.fill();
      c.strokeStyle = W5.rgba(ORANGE, 0.7 * sh); c.setLineDash([6, 5]); c.lineWidth = 2; c.beginPath(); c.ellipse(ax, ay, 76, 62, 0, Math.PI, TAU); c.stroke(); c.setLineDash([]);
    }
    /* 焊槍（從右上伸進來） */
    const nx = ax + 26, ny = ay - 40, ang = Math.atan2(-120, 110);
    c.save(); c.translate(nx, ny); c.rotate(ang);
    const tg = c.createLinearGradient(0, -14, 0, 14); tg.addColorStop(0, '#e7eef1'); tg.addColorStop(0.5, '#8f9ca2'); tg.addColorStop(1, '#3d474c');
    c.fillStyle = tg; c.beginPath(); c.moveTo(0, -9); c.lineTo(34, -14); c.lineTo(150, -14); c.lineTo(150, 14); c.lineTo(34, 14); c.lineTo(0, 9); c.closePath(); c.fill();
    c.fillStyle = '#2d3a35'; c.fillRect(70, -16, 80, 32);
    c.fillStyle = 'rgba(255,255,255,0.25)'; c.fillRect(74, -12, 72, 5);
    c.restore();
    /* 電弧與火花 */
    const arcA = E(u, 1.2, 1.6);
    if (arcA > 0.02) {
      W5.glow(c, ax, ay - 4, 46, '#e8f4ff', 0.85 * arcA);
      W5.glow(c, ax, ay - 4, 18, '#ffffff', 1.0 * arcA);
      c.strokeStyle = 'rgba(200,230,255,' + arcA + ')'; c.lineWidth = 2.2; c.beginPath();
      c.moveTo(nx - 4, ny + 6);
      for (let q = 1; q <= 4; q++) c.lineTo(lerp(nx - 4, ax, q / 4) + (hash(Math.floor(t * 20) + q) - 0.5) * 8, lerp(ny + 6, ay - 4, q / 4));
      c.stroke();
      for (let q = 0; q < 10; q++) {
        const ph = ((t * 1.6 + hash(q * 3.7)) % 1), an = Math.PI * (1.05 + hash(q * 1.9) * 0.9), rr = 14 + ph * 46;
        c.strokeStyle = 'rgba(255,224,102,' + (arcA * (1 - ph)) + ')'; c.lineWidth = 2;
        c.beginPath(); c.moveTo(ax + Math.cos(an) * rr, ay - 4 + Math.sin(an) * rr); c.lineTo(ax + Math.cos(an) * (rr + 7), ay - 4 + Math.sin(an) * (rr + 7)); c.stroke();
      }
    }
    /* 氬原子：單一原子，一次只有一顆從槍口流出，滑到保護罩裡三個固定位置之一（彼此間距 ≥ 一顆原子直徑，路徑也不擦過別的原子），停留後淡出 */
    const list = [], SL = [[-58, -14], [-16, -66], [60, -10]], IV = 0.9, CYC = IV * SL.length;
    for (let k = 0; k < 12; k++) {
      const b = 1.0 + k * IV, age = u - b; if (age < 0 || age > CYC - 0.1) continue;
      const sl = SL[k % SL.length], m = ease(clamp01(age / 0.7));
      const x = lerp(nx - 2, ax + sl[0], m) + Math.sin(t * 3 + k) * 1.5 * m, y = lerp(ny + 4, ay + sl[1], m) + Math.cos(t * 2.6 + k) * 1.5 * m;
      list.push({ kind: 'Ar', x, y, r: 8.5, ang: 0, a: E(age, 0, 0.15) * (1 - E(age, CYC - 0.5, CYC - 0.1)) });
    }
    molGroup(c, list);
    c.restore();
    T(c, a * E(u, 2.6, 3.2), L('氬氣性質安定', 'Argon is stable'), 169, 414, ORANGE, 22, 'center', false, 290);
    T(c, a * E(u, 3.0, 3.6), L('焊接時當保護氣體', 'Shields the weld'), 169, 446, WHITE, 22, 'center', false, 290);
  }
  function co2Scene(c, u, t, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    /* 植物 */
    const px = 392, py = 322;
    const pg = c.createLinearGradient(px - 28, 0, px + 28, 0); pg.addColorStop(0, '#8a3f1f'); pg.addColorStop(0.4, '#d2733e'); pg.addColorStop(1, '#7a3518');
    c.fillStyle = pg; c.beginPath(); c.moveTo(px - 28, py - 34); c.lineTo(px + 28, py - 34); c.lineTo(px + 20, py); c.lineTo(px - 20, py); c.closePath(); c.fill();
    c.fillStyle = '#a65530'; c.fillRect(px - 31, py - 40, 62, 8);
    c.strokeStyle = '#2f7a3e'; c.lineWidth = 4; c.beginPath(); c.moveTo(px, py - 40); c.quadraticCurveTo(px - 4, py - 58, px + 2, py - 74); c.stroke();
    const leaf = (x, y, rot, s) => {
      c.save(); c.translate(x, y); c.rotate(rot);
      const lg = c.createLinearGradient(0, -10, 0, 10); lg.addColorStop(0, '#7fe07a'); lg.addColorStop(1, '#23803a');
      c.fillStyle = lg; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(18 * s, -16 * s, 40 * s, 0); c.quadraticCurveTo(18 * s, 14 * s, 0, 0); c.fill();
      c.strokeStyle = 'rgba(20,70,30,0.8)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(2, 0); c.lineTo(36 * s, 0); c.stroke(); c.restore();
    };
    leaf(px, py - 50, -0.45, 1.0); leaf(px, py - 60, Math.PI + 0.45, 0.9); leaf(px + 2, py - 74, -1.1, 0.75);
    const lglow = 0.3 * (0.5 + 0.5 * Math.sin(t * 3));
    W5.glow(c, px + 8, py - 60, 44, GREEN, lglow * E(u, 4.4, 5));
    /* CO₂ 飛進葉子 */
    for (let k = 0; k < 10; k++) {
      const b = 4.0 + k * 0.7, age = u - b; if (age < 0 || age > 1.6) continue;
      const f = ease(age / 1.6), sy = 230 + hash(k * 3.1) * 60;
      mol(c, 'CO2', lerp(612, px + 24, f), lerp(sy, py - 56, f), 7, 0.2 * Math.sin(t + k), { a: 1 - E(age, 1.3, 1.6), lab: 0 });
    }
    /* 地球＋大氣（溫室效應） */
    const ex = 486, ey = 400, er = 24;
    const ag = c.createRadialGradient(ex, ey, er, ex, ey, er + 22); ag.addColorStop(0, W5.rgba(PINK, 0.35)); ag.addColorStop(1, W5.rgba(PINK, 0));
    c.fillStyle = ag; c.beginPath(); c.arc(ex, ey, er + 22, 0, TAU); c.fill();
    c.strokeStyle = W5.rgba(PINK, 0.6); c.lineWidth = 1.6; c.setLineDash([4, 4]); c.beginPath(); c.arc(ex, ey, er + 16, 0, TAU); c.stroke(); c.setLineDash([]);
    const eg = c.createRadialGradient(ex - 9, ey - 9, 3, ex, ey, er); eg.addColorStop(0, '#9fe3ff'); eg.addColorStop(0.5, '#2f7fd0'); eg.addColorStop(1, '#13406e');
    c.fillStyle = eg; c.beginPath(); c.arc(ex, ey, er, 0, TAU); c.fill();
    c.fillStyle = '#3fae5a'; c.beginPath(); c.ellipse(ex - 6, ey - 4, 9, 13, 0.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(ex + 11, ey + 8, 7, 6, 0, 0, TAU); c.fill();
    /* 太陽 */
    W5.glow(c, 372, 372, 30, YEL, 0.6); W5.ball(c, 372, 372, 13, '#ffd34d');
    const k1 = seg(u, 5.2, 6.2);
    if (k1 > 0) W5.arrow(c, 388, 377, lerp(388, ex - er - 2, ease(k1)), lerp(377, ey - 4, ease(k1)), YEL, 3, 10);
    /* 熱往外跑，一部分被大氣擋回來（波浪箭頭） */
    const k2 = seg(u, 6.2, 7.4);
    if (k2 > 0) {
      c.save(); c.strokeStyle = CORAL; c.lineWidth = 3; c.beginPath();
      const L2 = 44 * ease(k2);
      for (let q = 0; q <= L2; q += 2) { const x = ex + er * 0.7 + q * 0.75, y = ey - er * 0.7 - q * 0.75 + Math.sin(q * 0.35) * 3; if (q === 0) c.moveTo(x, y); else c.lineTo(x, y); }
      c.stroke(); c.restore();
      const k3 = seg(u, 7.2, 8.0);
      if (k3 > 0) W5.arrow(c, ex + er + 12, ey - er - 10, lerp(ex + er + 12, ex + 10, ease(k3)), lerp(ey - er - 10, ey - er + 2, ease(k3)), CORAL, 3, 10);
    }
    c.restore();
    T(c, a * E(u, 4.8, 5.3), L('植物光合作用的原料', 'Used in photosynthesis'), 480, 340, GREEN, 22, 'center', false, 290);
    T(c, a * E(u, 7.6, 8.2), L('與溫室效應有關', 'A greenhouse gas'), 480, 456, CORAL, 22, 'center', false, 290);
  }
  function waterScene(c, u, t, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    const gx = 790, top = 238, bot = 378, wT = 96, wB = 76;
    const path = () => { c.beginPath(); c.moveTo(gx - wT / 2, top); c.lineTo(gx + wT / 2, top); c.lineTo(gx + wB / 2, bot); c.lineTo(gx - wB / 2, bot); c.closePath(); };
    c.fillStyle = 'rgba(0,10,6,0.35)'; c.beginPath(); c.ellipse(gx, bot + 4, wB * 0.7, 7, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(170,215,235,0.12)'; path(); c.fill();
    /* 飲料＋冰塊 */
    const surf = top + 26;
    c.save(); path(); c.clip();
    const dg = c.createLinearGradient(gx - wT / 2, 0, gx + wT / 2, 0); dg.addColorStop(0, 'rgba(120,60,30,0.85)'); dg.addColorStop(0.4, 'rgba(190,110,50,0.7)'); dg.addColorStop(1, 'rgba(110,55,25,0.88)');
    c.fillStyle = dg; c.fillRect(gx - wT / 2, surf, wT, bot - surf);
    [[-18, surf + 8, 0.2], [12, surf + 4, -0.3], [-4, surf + 30, 0.5]].forEach(([dx, y, r], i) => {
      c.save(); c.translate(gx + dx + Math.sin(t * 1.2 + i) * 1.5, y); c.rotate(r);
      c.fillStyle = 'rgba(235,250,255,0.75)'; W5.rr(c, -12, -12, 24, 24, 5); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 1.4; c.stroke();
      c.restore();
    });
    c.restore();
    c.strokeStyle = 'rgba(214,240,250,0.9)'; c.lineWidth = 2.4; path(); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(gx, top, wT / 2, 6, 0, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(gx - wT / 2 + 12, top + 12, 5, bot - top - 24);
    /* 冷氣（杯旁淡藍） */
    W5.glow(c, gx, bot - 50, 80, TEAL, 0.12);
    /* 水珠：杯壁外逐漸長出、少數往下流 */
    for (let i = 0; i < 26; i++) {
      const fy = hash(i * 2.3 + 1), fx = hash(i * 5.9 + 2) < 0.5 ? -1 : 1, b = 7.4 + hash(i * 3.7) * 3.6, g = E(u, b, b + 1.0);
      if (g <= 0.02) continue;
      const y = lerp(top + 14, bot - 10, fy), half = lerp(wT, wB, (y - top) / (bot - top)) / 2;
      const slide = i % 7 === 0 ? E(u, b + 1.4, b + 3.4) * 26 : 0;
      const x = gx + fx * (half - 1 - hash(i * 9.1) * (half - 14) * 0.9);
      c.fillStyle = 'rgba(200,240,255,0.85)'; c.beginPath(); c.arc(x, y + slide, 1.5 + 2.8 * g, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.9)'; c.beginPath(); c.arc(x - 1, y + slide - 1, 0.9 * g, 0, TAU); c.fill();
    }
    /* 水氣分子（2026-12-10 修：不黏在一起）：杯子左右各一欄固定位置（上下相隔 50px），只小幅抖動；
       下面三排依序沿自己那一排水平飛向杯壁、碰到杯壁前淡出（凝結成水珠）；最上面兩個一直留在空氣中 */
    const wa = E(u, 6.6, 7.2);
    [-1, 1].forEach((side, si) => [200, 250, 300, 350].forEach((y, r) => {
      const x0 = side < 0 ? 688 : 892, jx = Math.sin(t * 2 + r + si) * 3, jy = Math.cos(t * 1.7 + r * 2 + si) * 3, ang = -Math.PI / 2 + Math.sin(t + r + si) * 0.5;
      if (r === 0) { mol(c, 'H2O', x0 + jx, y + jy, 9, ang, { lab: 0, a: wa }); return; }
      const b = 6.9 + ((r - 1) * 2 + si) * 0.55, age = u - b;
      if (age < 0) { mol(c, 'H2O', x0 + jx, y + jy, 9, ang, { lab: 0, a: wa }); return; }
      if (age > 1.3) return;
      const half = lerp(wT, wB, (y - top) / (bot - top)) / 2, tx = gx + side * (half + 16), f = ease(age / 1.2);
      mol(c, 'H2O', lerp(x0 + jx, tx, f), y + jy * (1 - f), 9, ang, { lab: 0, a: wa * (1 - E(age, 0.9, 1.3)) });
    }));
    c.restore();
    T(c, a * E(u, 8.4, 9.0), L('冰飲杯外凝結水珠', 'Droplets on a cold cup'), 791, 414, TEAL, 22, 'center', false, 290);
    T(c, a * E(u, 8.8, 9.4), L('含量隨天氣、地點改變', 'Varies with weather'), 791, 446, WHITE, 22, 'center', false, 290);
  }
  function step5(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, {});
    topBar(c, u);
    const a1 = E(u, 0.9, 1.5), a2 = E(u, 3.9, 4.5), a3 = E(u, 6.9, 7.5);
    card(c, 0, a1, L('氬氣 Ar', 'Argon Ar'), L('約 0.9%', 'about 0.9%'));
    card(c, 1, a2, L('二氧化碳 CO₂', 'Carbon dioxide CO₂'), L('約 0.04%（很少）', 'about 0.04% (very little)'));
    card(c, 2, a3, L('水氣 H₂O', 'Water vapor H₂O'), L('多少會變動', 'amount changes'));
    weldScene(c, u, t, a1);
    co2Scene(c, u, t, a2);
    waterScene(c, u, t, a3);
    dropChips(c, u);
    caption(c, E(u, 10.4, 11.0), L('78.1%、20.9%、0.9% 是乾燥空氣的比例；水氣多少隨時在變', 'These % are for dry air; water vapor keeps changing'), YEL);
  }

  function draw(c, s) {
    const n = s.n;
    if (n === 1) step1(c, s);
    else if (n === 2) step2(c, s);
    else if (n === 3) step3(c, s);
    else if (n === 4) step4(c, s);
    else step5(c, s);
    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('air', { canvas: 'cvs-air', steps: STEPS, draw });
})();
