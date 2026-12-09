/* ==================================================================
   conc3_wt_1209_v1.js ｜ concerntration_3 tab2「溶解度 vs 飽和濃度」步驟動畫（cvs-wt，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、assets/chem_glass25d_1207_v1.js（ChemGlass）、
         assets/chem_pour_rod_1207_v1.js（ChemPour：沿玻璃棒倒水）、
         conc3_sol_1209_v1.js（window.C3Sol：糖晶體、秤量皿、糖堆格位、糖水顏色、玻璃棒；同課 tab1，畫法一致）。
   本檔不改共用庫、不改 conc3_sol；電子秤、歸零鈕、色條、分式卡寫在檔內（秤／歸零／倒水流程借 conc2_wt_1208_v1.js，五步內容不同）。
   不畫手。倒水用 ChemPour.pourAlongRod（左上方小燒杯順時針傾斜、杯嘴貼玻璃棒、水沿棒流下、液面水平）；
   倒糖用秤量皿順時針傾斜、晶體垂直落下（同 tab1）。
   實驗流程（第 1、5 步都完整做一次）：空燒杯放上電子秤 → 讀數＝燒杯重 120 g（杯旁標「空燒杯」）→ 「歸零」鈕亮、讀數 0 g
     → 沿玻璃棒倒水（讀數＝已倒入的水量，杯內液面同步上升）→ 秤量皿倒糖（讀數再加上落進杯裡的糖）→ 玻璃棒攪拌全溶。
   版面：
     左＝實驗桌（桌面 y 470）上的電子秤（中心 x 210，秤盤 y 378～420，液晶 x 150～270、y 433，歸零鈕 x 320、y 448，
       鈕右側黃字「歸零」）；秤盤上燒杯（ChemGlass，中心 x 210、寬 200、高 200，杯底前緣 y 416），五步都在秤上。
       倒水：玻璃棒 (148,102)→(192,378)，倒水杯從左上方 (60,170) 移來，杯嘴貼棒上 P；倒水杯旁標「100 g 水」。
       杯子右側兩行標籤（靠左 x 322）：「空燒杯」→「水 100 g」、「糖 36 g」；杯口上方「剛好飽和」。
       桌面下 y 500／526：「糖水顏色只是示意」「20°C・溶解度為假設值」。
     右上＝兩張分式卡（y 122～352）：左卡 LC（452～662）溶解度 36 g／100 g 水（分母＝水，青）；
       右卡 RC（672～948）飽和濃度 36 g／(36 g＋100 g) ×100% → 36 g／136 g ×100% ≈ 26.5%（分母＝整杯溶液，綠）。
       卡片上方 y 100 一行重點（中心 x 700，寬 ≤ 480）。
     右下＝色條（同一比例尺 3.3 px／g，起點 x 470）：下排 y 416 青（水，倒水時跟著讀數變長）、上排 y 378 粉紅（糖，糖落進杯就變長）；
       第 2 步粉紅條垂直落下接在青條後面，拼成 136 g 整條，下方綠色括號「溶液 136 g」（y 438／458）。
   五步（steps [16,10,11,12,15]）：
     1 溶解度：分母是水——空燒杯落到秤盤，讀數 120 g（0.2～1.0）→「歸零」鈕閃亮、讀數 0 g（1.4～2.6）→
       沿玻璃棒倒水 0→100 g（3.6～7.6，青條同步變長）→ 停住看讀數 100 g（重點行「先歸零：讀數＝加進去的量」）→
       秤量皿倒 36 g 糖（72 顆，讀數 100→136 g，9.0～12.0）→ 攪拌全溶＝剛好飽和（11.4～13.9）→
       左卡 36 g／100 g 水，分母與青條發光、箭頭由分母指到水條（13.6～15.4），重點行「溶解度的分母：只有水」。
     2 溶液總重 136 g——杯子已在秤上：讀數 136 g 綠框發光（0.6～3.6）、重點行「秤上整杯：136 g」；
       粉紅條落下接上青條（2.4～3.8）＝136 g 整條，綠色括號「溶液 136 g」（4.0～4.8）；箭頭由秤讀數指到括號（5.0～6.0）。
     3 飽和濃度：36 ÷ 136——右卡寫出 36 g／(36 g＋100 g) ×100%；分母整條綠光，色條外圈綠光，箭頭由分母指到整條。
     4 ≈ 26.5%，不是 36%——分母合併成 136 g；算出 ≈ 26.5%；左卡下方蓋「36%」章再打大叉（誤把水當分母）；
       最後兩張卡片的「分母＝水」「分母＝整杯溶液」一起發光對照。
     5 水減半，濃度不變——舊杯與舊色條拿走（0.2～0.8）→ 新的空燒杯落到秤盤、讀數 120 g → 「歸零」再亮一次、讀數 0 g（2.0～3.0）
       → 沿玻璃棒倒 50 g 水（3.7～6.0）→ 倒 18 g 糖（36 顆）攪拌全溶＝剛好飽和，讀數 50→68 g；色條變成 50＋18＝68；
       左卡下方「＝ 18 g／50 g 水」（溶解度仍是 36 g／100 g 水）；右卡變成 18 g／68 g ×100%，結果仍 ≈ 26.5%（發光）。
   【示意／簡化（黃區）】
     ① 糖的溶解度 36 g／100 g 水（20°C）是老師指定的假設值（畫面註明）；真實蔗糖溶解度大得多。
     ② 36 ÷ 136 ＝ 0.2647…、18 ÷ 68 ＝ 0.2647…，畫面一律寫 ≈ 26.5%（國中近似值）。
     ③ 1 顆晶體＝0.5 g（36 g＝72 顆、18 g＝36 顆）；倒水、倒糖與溶解時間大幅縮短；加糖後液面微小上升省略。
     ④ 空燒杯 120 g 只是示範「歸零」用的數字；倒水時讀數跟著倒出量等速增加只是示意。
     ⑤ 第 5 步拿走舊杯後，空秤直接顯示 0 g（省略真實秤會出現的負讀數，再按一次歸零）。
     ⑥ 糖水極淡粉紅只是示意（畫面註明），顏色同 tab1（飽和杯同色）。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random（W5.hash）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof ChemGlass === 'undefined' || typeof C3Sol === 'undefined' || typeof ChemPour === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, P = C3.P;
  const E = (u, a, b) => ease(seg(u, a, b));
  const PINK = '#f472b6', TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea';
  const STEPS = [16, 10, 11, 12, 15];
  const SOL = 36;
  const MINF = 22;                                         /* 畫布字級下限 */

  /* 文字：寬度超過 maxW 時縮字，但不低於 22px */
  function fit(c, str, maxW, size, mono) { return maxW ? Math.max(MINF, C3.fitSize(c, str, maxW, size, MINF, mono)) : size; }
  function T(c, a, str, x, y, col, size, align, mono, maxW) {
    if (a <= 0.02 || !str) return 0;
    const sz = fit(c, str, maxW, size || 22, mono);
    c.save(); c.globalAlpha *= Math.min(1, a);
    const w = W5.label(c, str, x, y, col, sz, align || 'center', mono);
    c.restore(); return w;
  }
  /* 多色一行字；回傳 {x0, w, sz} */
  function multi(c, a, parts, x, y, size, maxW, align) {
    let sz = size;
    const meas = s => parts.reduce((w, p) => w + W5.tw(c, p[0], s), 0);
    while (sz > MINF && meas(sz) > maxW) sz -= 0.5;
    const tot = meas(sz);
    let x0 = align === 'left' ? x : x - tot / 2;
    const r = { x0, w: tot, sz };
    if (a <= 0.02) return r;
    parts.forEach(p => { T(c, a * (p[2] == null ? 1 : p[2]), p[0], x0, y, p[1], sz, 'left'); x0 += W5.tw(c, p[0], sz); });
    return r;
  }

  /* ══════════════ 版面 ══════════════ */
  const BENCH = 470;
  const BX0 = 210, BW = 200, BH = 200, BRY = BW * 0.13;
  const Y_PAN = 416;
  const geo = y => { const bot = y - BRY, top = bot - BH; return { x: BX0, y, bot, top, rim: top - BRY, lip: top - BRY - 20 }; };
  const levelOf = water => 0.0055 * water;                 /* 100 g 水 → 0.55、50 g → 0.275 */
  const surfOf = (g, water) => g.bot - 4 - (BH - 14) * levelOf(water);
  const TARE_G = 120;                                      /* 空燒杯讀數（示範歸零用） */
  const ROD = { tx: 148, ty: 102, bx: 192, by: 378 };      /* 倒水用玻璃棒（斜靠杯內，上端伸出杯口） */
  const POUR_COL = 'rgba(120,205,238,0.72)';
  const SC = { x: 210, back: 372, front: 426, bot: 468, hw: 140, bhw: 122 };
  const LCD = { x: 150, y: 433, w: 120, h: 30 };
  const TARE = { x: 320, y: 448 };
  const LABX = BX0 + BW / 2 + 12;                         /* 杯子右側標籤（靠左） */
  const HEADX = 700, HEADY = 100, HEADW = 480;
  const LC = { x: 452, y: 122, w: 210, h: 230 }, RC = { x: 672, y: 122, w: 276, h: 230 };
  const FY = LC.y + 124;                                   /* 分數線 y */
  const ROWY = LC.y + 196;                                 /* 卡片最下一行 y */
  const BAR = { x: 470, k: 3.3, ya: 378, yb: 416, h: 30 };
  const GRAV = 1900, VSINK = 220;
  const PILE72 = C3Sol.pileSlots([14, 12, 11, 10, 9, 7, 5, 4], 10.5, 7);
  const PILE36 = C3Sol.pileSlots([10, 9, 8, 6, 3], 10.5, 7);
  const DISH72 = C3Sol.dishSlots([14, 13, 12, 11, 10, 8, 4], 6.2, 5);
  const DISH36 = C3Sol.dishSlots([11, 10, 8, 5, 2], 7.4, 5);

  /* ══════════════ 每一步的狀態 ══════════════ */
  /* 一杯的完整流程：空杯落到秤盤（drop）→ 歸零（tare）→ 沿玻璃棒倒水（app／pour）→ 倒糖（dish）→ 攪拌（rod） */
  function cupFlow(u, o) {
    const drop = E(u, o.drop[0], o.drop[1]), pour = seg(u, o.pour[0], o.pour[1]);
    return { y: Y_PAN - (1 - drop) * 60, a: clamp01(drop * 1.6), drop, water: o.water, W: o.water * pour, pour,
      app: E(u, o.app[0], o.app[1]) * (1 - E(u, o.app[2], o.app[3])), f0: o.f0,
      tared: u >= o.tareAt, tareFlash: Math.sin(Math.PI * seg(u, o.tare[0], o.tare[1])), tareLab: E(u, o.tare[0] - 0.1, o.tare[0] + 0.3) * (1 - E(u, o.app[0] + 0.6, o.app[0] + 1.1)),
      empA: E(u, o.drop[1] - 0.2, o.drop[1] + 0.3) * (1 - E(u, o.pour[0], o.pour[0] + 0.4)), wLab: E(u, o.pour[1] - 0.2, o.pour[1] + 0.3),
      g: o.g, N: o.N, pile: o.pile, dishS: o.dishS, dish: o.dish, rod: o.rodT, D: clamp01(seg(u, o.dis[0], o.dis[1])) * o.g, u };
  }
  const cup1 = u => cupFlow(u, { drop: [0.2, 1.0], tare: [1.4, 2.6], tareAt: 2.0, app: [2.8, 3.5, 7.8, 8.4], pour: [3.6, 7.6], f0: 0.62,
    water: 100, g: 36, N: 72, pile: PILE72, dishS: DISH72,
    dish: { in0: 9.0, in1: 9.6, t0: 9.6, t1: 9.9, r0: 9.8, r1: 11.0, o0: 11.4, o1: 12.0 }, rodT: [11.4, 11.9, 13.4, 13.9], dis: [11.8, 13.2] });
  const cup5 = u => cupFlow(u, { drop: [0.9, 1.7], tare: [2.0, 3.0], tareAt: 2.5, app: [3.0, 3.6, 6.2, 6.8], pour: [3.7, 6.0], f0: 0.36,
    water: 50, g: 18, N: 36, pile: PILE36, dishS: DISH36,
    dish: { in0: 6.6, in1: 7.1, t0: 7.1, t1: 7.4, r0: 7.3, r1: 8.1, o0: 8.4, o1: 9.0 }, rodT: [8.4, 8.9, 10.4, 10.9], dis: [8.8, 10.2] });
  function cupDone(y, u) { return { y, a: 1, drop: 1, water: 100, W: 100, pour: 1, app: 0, tared: true, tareFlash: 0, tareLab: 0, empA: 0, wLab: 1,
    g: 36, N: 72, pile: PILE72, dishS: DISH72, dish: null, rod: null, D: 36, u }; }
  /* 秤讀數：沒放杯 0；放上未歸零＝燒杯重；歸零後＝水＋已落進杯裡的糖 */
  const readingOf = cp => cp.drop < 1 ? 0 : !cp.tared ? TARE_G : cp.W + 0.5 * landed(cp);

  function plan(n, u) {
    const F = (k, a, b) => n < k ? 0 : n > k ? 1 : E(u, a, b);
    const S = { n, u, cups: [] };
    /* 燒杯 */
    if (n === 1) S.cups.push(cup1(u));
    else if (n < 5) S.cups.push(cupDone(Y_PAN, u));
    else {
      const old = cupDone(Y_PAN, u); old.a = 1 - E(u, 0.2, 0.8);
      S.cups.push(old, cup5(u));
    }
    /* 電子秤 */
    S.scaleA = 1;
    if (n === 1) S.reading = readingOf(S.cups[0]);
    else if (n < 5) S.reading = 136;
    else S.reading = u < 0.6 ? 136 : readingOf(S.cups[1]);
    S.act = n === 1 ? S.cups[0] : n === 5 ? S.cups[1] : null;        /* 正在做流程的那一杯（歸零鈕、倒水） */
    S.lcdGlow = n === 1 ? 0.8 * Math.sin(Math.PI * seg(u, 7.4, 9.0)) : n === 2 ? Math.sin(Math.PI * seg(u, 0.6, 3.6)) : n === 5 ? Math.sin(Math.PI * seg(u, 9.4, 11.8)) : 0;
    S.lcdCol = n === 1 ? TEAL : GREEN;
    /* 剛好飽和 */
    S.satA = n === 1 ? E(u, 13.4, 13.9) : n < 5 ? 1 : (1 - E(u, 0.1, 0.4)) + E(u, 10.4, 10.9);
    S.satCup = n === 5 && u > 0.4 ? 1 : 0;
    /* 色條 */
    S.pinkA = 1;
    S.tealA = n === 1 ? E(u, 3.4, 3.8) : 1;
    S.pinkRow = F(2, 2.4, 3.8);
    S.bracket = F(2, 4.0, 4.8);
    S.oldBarsA = n === 5 ? 1 - E(u, 0.2, 0.8) : 1;
    S.tealRing = n === 1 ? E(u, 14.6, 15.1) * (0.7 + 0.3 * Math.sin(u * 5)) : n === 4 ? E(u, 8.4, 8.9) * (0.7 + 0.3 * Math.sin(u * 5)) : 0;
    S.greenRing = n === 2 ? E(u, 4.0, 4.8) * (1 - E(u, 8.4, 9.2)) : n === 3 ? E(u, 3.0, 3.5) * (0.7 + 0.3 * Math.sin(u * 5)) :
      n === 4 ? E(u, 8.4, 8.9) * (0.7 + 0.3 * Math.cos(u * 5)) : n === 5 ? E(u, 10.0, 10.6) * (1 - E(u, 14.2, 14.8)) : 0;
    /* 左卡 */
    S.lcA = F(1, 13.6, 14.2); S.lcNum = F(1, 14.0, 14.3); S.lcDen = F(1, 14.3, 14.6);
    S.lcGlow = n === 1 ? E(u, 14.6, 15.1) * (0.7 + 0.3 * Math.sin(u * 5)) : n === 4 ? E(u, 8.4, 8.9) * (0.7 + 0.3 * Math.sin(u * 5)) : 0;
    S.arrLC = n === 1 ? seg(u, 14.6, 15.4) : 0;
    S.stamp = n === 4 ? seg(u, 4.2, 4.8) : n === 5 ? 1 : 0;
    S.cross = n === 4 ? seg(u, 5.0, 5.6) : n === 5 ? 1 : 0;
    S.stampA = n === 5 ? 1 - E(u, 0, 0.6) : 1;
    S.eq5 = n === 5 ? E(u, 11.0, 11.6) : 0;
    /* 右卡 */
    S.rcA = F(3, 0.3, 0.9); S.rcNum = F(3, 1.2, 1.7); S.rcDen = F(3, 2.0, 2.6); S.rcX = F(3, 4.5, 5.0);
    S.rcGlow = n === 3 ? E(u, 3.0, 3.5) * (0.7 + 0.3 * Math.sin(u * 5)) : n === 4 ? E(u, 8.4, 8.9) * (0.7 + 0.3 * Math.cos(u * 5)) : 0;
    S.arrRC = n === 3 ? seg(u, 3.2, 4.0) : 0;
    S.m136 = F(4, 0.4, 1.2);
    S.res = n < 4 ? 0 : n > 4 ? 1 : seg(u, 2.0, 2.8);
    S.m5 = n === 5 ? E(u, 11.2, 12.0) : 0;
    S.resGlow = n === 5 ? Math.sin(Math.PI * seg(u, 12.0, 15.0)) : n === 4 ? Math.sin(Math.PI * seg(u, 2.4, 4.2)) : 0;
    /* 箭頭：秤 → 整杯溶液 */
    S.arrLCD = n === 2 ? seg(u, 5.0, 6.0) : 0;
    return S;
  }

  /* ══════════════ 晶體（落下、溶解） ══════════════ */
  const RANKS = {};
  function releaseOrder(cp) {
    const N = cp.N; if (RANKS[N]) return RANKS[N];
    const D = cp.dishS, ids = []; for (let i = 0; i < N; i++) ids.push(i);
    ids.sort((a, b) => (D[b].x - D[b].y * 0.6) - (D[a].x - D[a].y * 0.6));
    const rank = new Array(N); ids.forEach((id, k) => { rank[id] = k; });
    return (RANKS[N] = rank);
  }
  const relT = (cp, j) => cp.dish ? lerp(cp.dish.r0, cp.dish.r1, j / (cp.N - 1)) : -99;
  const PX = BX0 + 2;
  function tAir(cp) { const g = geo(Y_PAN); return Math.sqrt(2 * (surfOf(g, cp.water) - g.lip) / GRAV); }
  function landed(cp) {
    if (!cp.dish) return cp.N;
    const ta = tAir(cp); let k = 0;
    for (let j = 0; j < cp.N; j++) if (cp.u - relT(cp, j) >= ta) k++;
    return k;
  }
  function fallPos(cp, j) {
    if (!cp.dish) return null;
    const g = geo(cp.y), surf = surfOf(g, cp.water), tt = cp.u - relT(cp, j);
    if (tt < 0) return null;
    const sl = cp.pile[j], sx = g.x + sl.x, sy = g.bot + sl.y, jit = (hash(j * 3.7 + 1) - 0.5) * 10, ta = tAir(cp);
    if (tt < ta) return { x: PX + jit, y: g.lip + 0.5 * GRAV * tt * tt, landed: false };
    const y = Math.min(sy, surf + (tt - ta) * VSINK), q = clamp01((y - surf) / Math.max(1, sy - surf));
    return { x: lerp(PX + jit, sx, ease(q)), y, landed: y >= sy - 0.01 };
  }
  function crystalScale(cp, j) { const o = cp.N - 1 - j; return 1 - seg(cp.D, o * 0.5, o * 0.5 + 0.5); }
  function drawCrystals(c, cp, outside) {
    if (!cp.dish) return;
    const g = geo(cp.y);
    for (let j = 0; j < cp.N; j++) {
      const f = fallPos(cp, j); if (!f) continue;
      if (outside && f.y > g.top + 2) continue;
      C3Sol.crystal(c, f.x, f.y, f.landed ? crystalScale(cp, j) : 1, j, 1, 10);
    }
  }
  function ripples(c, cp) {
    if (!cp.dish) return;
    const g = geo(cp.y), surf = surfOf(g, cp.water), ta = tAir(cp);
    for (let j = 0; j < cp.N; j++) {
      const tt = cp.u - relT(cp, j) - ta; if (tt < 0 || tt > 0.4) continue;
      const q = tt / 0.4, x = PX + (hash(j * 3.7 + 1) - 0.5) * 10;
      c.save(); c.globalAlpha *= (1 - q) * 0.8; c.strokeStyle = 'rgba(235,250,255,0.9)'; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(x, surf, 4 + 14 * q, 2 + 3.5 * q, 0, 0, TAU); c.stroke(); c.restore();
    }
  }
  function dish(c, cp) {
    const d = cp.dish; if (!d) return;
    const u = cp.u, ain = E(u, d.in0, d.in1), aout = E(u, d.o0, d.o1), a = ain * (1 - aout);
    if (a <= 0.02) return;
    const g = geo(cp.y), px = PX - (1 - ain) * 170 - aout * 170, py = g.lip;
    const ang = 0.62 * E(u, d.t0, d.t1) * (1 - E(u, d.o0, d.o0 + 0.45));
    const rank = releaseOrder(cp), sc = cp.N > 40 ? 0.58 : 0.7;
    C3Sol.dishBody(c, px, py, ang, a, cc => {
      for (let i = 0; i < cp.N; i++) {
        if (u >= relT(cp, rank[i])) continue;
        const sl = cp.dishS[i]; C3Sol.crystal(cc, sl.x, sl.y, sc, i + 40, 1, 10);
      }
    });
    T(c, a * ain * (1 - E(u, d.o0, d.o0 + 0.35)), L('加入 ' + cp.g + ' g', 'Add ' + cp.g + ' g'), PX - 106, py + 4, PINK, 24, 'right', false, 96);
  }
  function rodGeo(cp, t) {
    const R = cp.rod; if (!R) return null;
    const u = cp.u, a = E(u, R[0], R[1]) * (1 - E(u, R[2], R[3]));
    if (a <= 0.02) return null;
    const g = geo(cp.y), stir = u > R[1] && u < R[2] ? 1 : 0, ph = t * 5.2, sw = stir ? 1 : 0.15;
    const lift = (1 - E(u, R[0], R[1])) * 70 + E(u, R[2], R[3]) * 70;
    const tip = { x: g.x + 38 * Math.cos(ph) * sw, y: g.bot - 22 + 7 * Math.sin(ph) * sw - lift };
    const piv = { x: g.x + 24, y: g.top - 34 - lift };
    const dx = piv.x - tip.x, dy = piv.y - tip.y, dl = Math.hypot(dx, dy);
    return { tip, top: { x: tip.x + dx / dl * 225, y: tip.y + dy / dl * 225 }, a, stir };
  }

  /* ══════════════ 燒杯 ══════════════ */
  function beaker(c, cp, t) {
    if (cp.a <= 0.02) return;
    const g = geo(cp.y), rod = rodGeo(cp, t);
    ChemGlass.beaker(c, {
      x: g.x, y: cp.y, w: BW, h: BH, level: levelOf(cp.W), col: C3Sol.liquidCol(cp.D / cp.water * 100 / SOL), colA: 0.4, a: cp.a,
      inner: (cc) => {
        if (cp.dish && cp.D > 0 && cp.D < cp.g - 0.05) W5.glow(cc, g.x, g.bot - 12, 70, PINK, 0.16);
        drawCrystals(cc, cp, false);
        ripples(cc, cp);
        C3Sol.drawRod(cc, rod);
      }
    });
    if (cp.a > 0.98) {
      c.save(); c.beginPath(); c.rect(0, 32, 960, g.top - 32); c.clip();
      drawCrystals(c, cp, true);
      C3Sol.drawRod(c, rod);
      c.restore();
    }
    /* 沿玻璃棒倒水（倒水杯在左上方順時針傾斜，杯嘴貼棒） */
    if (cp.app > 0.01) {
      ChemPour.pourAlongRod(c, {
        rod: ROD, u: 0.07, R: 42, H: 88, f0: cp.f0, f1: 0.03, pour: cp.pour, app: cp.app,
        from: { x: 60, y: 170 }, surfY: surfOf(g, cp.W), col: POUR_COL, t, rodA: cp.app
      });
      if (L('z', 'e') === 'e') {                     /* 英文放兩行，不出畫布左緣 */
        T(c, cp.app, cp.water + ' g', 54, 288, TEAL, 24, 'center');
        T(c, cp.app, 'water', 54, 316, TEAL, 24, 'center');
      } else T(c, cp.app, cp.water + ' g 水', 100, 300, TEAL, 24, 'right', false, 96);
    }
    dish(c, cp);
    /* 杯子右側標籤 */
    const sugA = cp.dish ? E(cp.u, cp.dish.r1, cp.dish.r1 + 0.5) : 1;
    T(c, cp.a * cp.empA, L('空燒杯', 'Empty cup'), LABX, g.top + 46, DIM, 24, 'left', false, 124);
    T(c, cp.a * cp.wLab, L('水 ', 'Water ') + cp.water + ' g', LABX, g.top + 46, TEAL, 24, 'left', false, 124);
    T(c, cp.a * sugA, L('糖 ', 'Sugar ') + cp.g + ' g', LABX, g.top + 78, PINK, 24, 'left', false, 124);
  }

  /* ══════════════ 電子秤（畫法同 conc2_wt，放大） ══════════════ */
  function scale(c, S) {
    const a = S.scaleA; if (a <= 0.02) return;
    const dy = (1 - a) * 24, x = SC.x;
    c.save(); c.globalAlpha *= a; c.translate(0, dy);
    ChemGlass.shadow(c, x, SC.bot + 2, SC.hw * 2.3, 1);
    c.fillStyle = '#1c2d28';
    [-1, 1].forEach(sg => { W5.rr(c, x + sg * (SC.hw - 24) - 13, SC.bot - 2, 26, 6, 3); c.fill(); });
    const tg = c.createLinearGradient(0, SC.back, 0, SC.front);
    tg.addColorStop(0, '#3d5a52'); tg.addColorStop(1, '#4b6b62');
    c.fillStyle = tg;
    c.beginPath(); c.moveTo(x - SC.bhw, SC.back); c.lineTo(x + SC.bhw, SC.back); c.lineTo(x + SC.hw, SC.front); c.lineTo(x - SC.hw, SC.front); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.35)'; c.lineWidth = 1.4; c.stroke();
    const fg = c.createLinearGradient(0, SC.front, 0, SC.bot);
    fg.addColorStop(0, '#2f4741'); fg.addColorStop(1, '#22352f');
    c.fillStyle = fg; W5.rr(c, x - SC.hw, SC.front, SC.hw * 2, SC.bot - SC.front, 6); c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.3)'; c.stroke();
    const py0 = SC.back + 6, py1 = SC.front - 6, pw0 = SC.bhw - 18, pw1 = SC.hw - 22;
    const pg = c.createLinearGradient(x - pw1, 0, x + pw1, 0);
    pg.addColorStop(0, '#9fb3b4'); pg.addColorStop(0.35, '#dfe9ea'); pg.addColorStop(0.6, '#b9c8ca'); pg.addColorStop(1, '#8a9d9f');
    c.fillStyle = '#6f8284';
    c.beginPath(); c.moveTo(x - pw1, py1); c.lineTo(x + pw1, py1); c.lineTo(x + pw1, py1 + 4); c.lineTo(x - pw1, py1 + 4); c.closePath(); c.fill();
    c.fillStyle = pg;
    c.beginPath(); c.moveTo(x - pw0, py0); c.lineTo(x + pw0, py0); c.lineTo(x + pw1, py1); c.lineTo(x - pw1, py1); c.closePath(); c.fill();
    c.fillStyle = '#0b1a15'; W5.rr(c, LCD.x - 4, LCD.y - 3, LCD.w + 8, LCD.h + 6, 6); c.fill();
    c.fillStyle = '#16302a'; W5.rr(c, LCD.x, LCD.y, LCD.w, LCD.h, 4); c.fill();
    c.restore();
    /* 歸零鈕（第 1、5 步每次加東西前先按一次：閃亮＋黃字「歸零」） */
    const fl = S.act ? Math.max(0, S.act.tareFlash) : 0, tl = S.act ? S.act.tareLab : 0;
    if (fl > 0.02) W5.glow(c, TARE.x, TARE.y, 30, YEL, 0.65 * fl);
    c.save(); c.globalAlpha *= a;
    c.fillStyle = fl > 0.3 ? '#c9b24a' : '#4c6a61'; c.beginPath(); c.arc(TARE.x, TARE.y + dy, 9 - 1.5 * fl, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(230,240,236,0.6)'; c.lineWidth = 1.5; c.stroke();
    c.restore();
    T(c, tl, L('歸零', 'Tare'), TARE.x + 20, TARE.y, YEL, 24, 'left', false, 110);
    if (S.lcdGlow > 0.02) {
      const gc = S.lcdCol || GREEN;
      W5.glow(c, LCD.x + LCD.w / 2, LCD.y + LCD.h / 2, 80, gc, 0.45 * S.lcdGlow);
      C3.withA(c, S.lcdGlow, () => { c.save(); c.strokeStyle = gc; c.lineWidth = 3; W5.rr(c, LCD.x - 7, LCD.y - 6, LCD.w + 14, LCD.h + 12, 8); c.stroke(); c.restore(); });
    }
    T(c, a, (Math.floor(S.reading * 10 + 1e-6) / 10).toFixed(1) + ' g', LCD.x + LCD.w - 8, LCD.y + LCD.h / 2 + 1 + dy, YEL, 24, 'right', true);
  }

  /* ══════════════ 色條 ══════════════ */
  function bar(c, x, y, w, col, a) {
    if (w <= 0.5 || a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.fillStyle = col; W5.rr(c, x, y - BAR.h / 2, w, BAR.h, Math.min(6, w / 2)); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.18)'; W5.rr(c, x + 2, y - BAR.h / 2 + 3, Math.max(0, w - 4), 6, 3); c.fill();
      c.restore();
    });
  }
  function ring(c, x, y, w, col, a) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.save(); c.shadowColor = col; c.shadowBlur = 16; c.strokeStyle = col; c.lineWidth = 3;
      W5.rr(c, x - 6, y - BAR.h / 2 - 6, w + 12, BAR.h + 12, 10); c.stroke(); c.restore();
    });
  }
  /* 一組色條：water g 水（青）＋ sug g 糖（粉紅）；row＝粉紅條 0 在上排、1 接在青條後 */
  function barSet(c, S, water, sug, row, a, total) {
    if (a <= 0.02) return;
    const k = BAR.k, ww = water * k, ws = sug * k, x0 = BAR.x;
    const py = lerp(BAR.ya, BAR.yb, ease(row));
    bar(c, x0, BAR.yb, ww, TEAL, a * S.tealA);
    bar(c, x0 + ww, py, ws, PINK, a * S.pinkA);
    if (row > 0.99 && ws > 1 && a * S.pinkA > 0.02) C3.withA(c, a, () => { c.save(); c.strokeStyle = 'rgba(11,26,21,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x0 + ww, BAR.yb - BAR.h / 2); c.lineTo(x0 + ww, BAR.yb + BAR.h / 2); c.stroke(); c.restore(); });
    const wStr = L('水 ', 'Water ') + water + ' g';
    if (W5.tw(c, wStr, 22) + 24 <= ww) T(c, a * S.tealA, wStr, x0 + 12, BAR.yb + 1, WHITE, 22, 'left');
    else if (water > 0) T(c, a * S.tealA, wStr, x0 + ww + 8, BAR.yb + 1, TEAL, 22, 'left');      /* 倒水中條還短：字寫在條的右邊 */
    /* 糖標籤：條夠寬就寫在條裡，否則寫在上排位置 */
    const sStr = L('糖 ', 'Sugar ') + sug + ' g', inside = W5.tw(c, sStr, 22) + 16 <= ws;
    if (inside) T(c, a * S.pinkA, sStr, x0 + ww + ws / 2, py + 1, WHITE, 22, 'center');
    else if (ws > 1 && row < 0.5) T(c, a * S.pinkA, sStr, x0 + ww - 8, BAR.ya + 1, PINK, 22, 'right');   /* 上排條還短：字寫在條的左邊 */
    else if (ws > 1) T(c, a * S.pinkA, sStr, x0 + ww + ws / 2, BAR.ya, PINK, 22, 'center');
    /* 綠色括號：整杯溶液 */
    const br = S.bracket * a;
    if (total && br > 0.02) {
      const tw = (water + sug) * k, by = BAR.yb + BAR.h / 2 + 7;
      ring(c, x0, BAR.yb, tw, GREEN, S.greenRing * a);
      C3.withA(c, br, () => {
        c.save(); c.strokeStyle = GREEN; c.lineWidth = 3; c.lineJoin = 'round';
        c.beginPath(); c.moveTo(x0, by - 6); c.lineTo(x0, by); c.lineTo(x0 + tw, by); c.lineTo(x0 + tw, by - 6); c.stroke(); c.restore();
      });
      T(c, br, L('溶液 ', 'Solution ') + (water + sug) + ' g', x0 + tw / 2, by + 20, GREEN, 24, 'center', false, 300);
    }
  }
  function bars(c, S) {
    if (S.n === 1) {
      const c1 = S.cups[0];
      barSet(c, S, Math.round(c1.W), 0.5 * landed(c1), 0, 1, false);
      if (S.tealRing > 0.02) ring(c, BAR.x, BAR.yb, 100 * BAR.k, TEAL, S.tealRing);
    } else if (S.n < 5) {
      barSet(c, S, 100, 36, S.pinkRow, 1, true);
      if (S.tealRing > 0.02) ring(c, BAR.x, BAR.yb, 100 * BAR.k, TEAL, S.tealRing);
    } else {
      barSet(c, S, 100, 36, 1, S.oldBarsA, true);
      const c5 = S.cups[1];
      const sug = 0.5 * landed(c5);
      const S5 = Object.assign({}, S, { bracket: E(S.u, 10.0, 10.6), tealA: E(S.u, 3.5, 3.9) });
      barSet(c, S5, Math.round(c5.W), sug, 1, c5.a, sug >= 18);
    }
  }

  /* ══════════════ 分式卡 ══════════════ */
  function cardPanel(c, R, a, col) { C3.panel(c, R.x, R.y, R.w, R.h, { a, bg: 'rgba(11,26,21,0.9)', col: col || 'rgba(246,243,234,0.28)' }); }
  const fracLine = (c, cx, lw, a) => C3.withA(c, a, () => {
    c.save(); c.strokeStyle = WHITE; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(cx - lw / 2, FY); c.lineTo(cx + lw / 2, FY); c.stroke(); c.restore();
  });
  function cardHead(c, R, a, title, sub, subCol, glow) {
    T(c, a, title, R.x + R.w / 2, R.y + 28, YEL, 26, 'center', false, R.w - 24);
    if (glow > 0.02) {
      const w = Math.min(R.w - 16, W5.tw(c, sub, fit(c, sub, R.w - 24, 22)) + 24);
      C3.withA(c, a * glow, () => { c.save(); c.shadowColor = subCol; c.shadowBlur = 14; c.strokeStyle = subCol; c.lineWidth = 2.5; W5.rr(c, R.x + R.w / 2 - w / 2, R.y + 44, w, 34, 17); c.stroke(); c.restore(); });
    }
    T(c, a, sub, R.x + R.w / 2, R.y + 61, subCol, 22, 'center', false, R.w - 24);
  }
  /* 大叉：兩筆紅線（不填底，看得到下面的 36%），由左上往右下先畫 */
  function xMark(c, x, y, rx, ry, k, a) {
    const k1 = seg(k, 0, 0.5), k2 = seg(k, 0.5, 1);
    c.save(); c.globalAlpha *= a; c.lineCap = 'round';
    W5.glow(c, x, y, rx * 1.3, '#ff4d4d', 0.25 * k);
    const ln = (x0, y0, x1, y1, q) => {
      if (q <= 0) return;
      [[C3.INK, 8], ['#ff4d4d', 4.5]].forEach(([cl, wd]) => { c.strokeStyle = cl; c.lineWidth = wd; c.beginPath(); c.moveTo(x0, y0); c.lineTo(lerp(x0, x1, q), lerp(y0, y1, q)); c.stroke(); });
    };
    ln(x - rx, y - ry, x + rx, y + ry, k1);
    ln(x + rx, y - ry, x - rx, y + ry, k2);
    c.restore();
  }
  function leftCard(c, S) {
    const a = S.lcA; if (a <= 0.02) return;
    cardPanel(c, LC, a, S.lcGlow > 0.3 && S.n === 4 ? 'rgba(77,210,255,0.7)' : null);
    const cx = LC.x + LC.w / 2;
    cardHead(c, LC, a, L('溶解度', 'Solubility'), L('分母＝水', 'Bottom = water'), TEAL, S.n === 4 ? S.lcGlow : 0);
    const den = L('100 g 水', '100 g water');
    const sz = fit(c, den, LC.w - 44, 28);
    const lw = Math.max(W5.tw(c, '36 g', sz), W5.tw(c, den, sz)) + 18;
    if (S.lcGlow > 0.02) W5.glow(c, cx, FY + 26, 80, TEAL, 0.35 * S.lcGlow);
    fracLine(c, cx, lw, a * S.lcNum);
    T(c, a * S.lcNum, '36 g', cx, FY - 24, PINK, sz, 'center');
    T(c, a * S.lcDen, den, cx, FY + 26, TEAL, sz, 'center');
    /* 第 4 步：36% 章＋大叉 */
    if (S.stamp > 0.01) {
      const sa = a * S.stampA;
      C3.stamp(c, '36%', cx, ROWY, CORAL, S.stamp, sa, 34, 150);
      if (S.cross > 0.01 && sa > 0.02) {
        xMark(c, cx, ROWY, 62, 24, S.cross, sa * 0.9);
        /* 36% 字再疊一次在叉上面，叉了還看得清楚是哪個數 */
        c.save(); c.globalAlpha *= sa; c.translate(cx, ROWY); c.rotate(-0.04);
        const dbg = W5.debug; W5.debug = false; W5.label(c, '36%', 0, 0, CORAL, 34, 'center', false); W5.debug = dbg; c.restore();
      }
    }
    /* 第 5 步：＝ 18 g／50 g 水 */
    T(c, a * S.eq5, L('＝ 18 g／50 g 水', '= 18 g/50 g water'), cx, ROWY, TEAL, 22, 'center', false, LC.w - 20);
  }
  function rightCard(c, S) {
    const a = S.rcA; if (a <= 0.02) return null;
    cardPanel(c, RC, a, S.rcGlow > 0.3 && S.n === 4 ? 'rgba(51,204,153,0.75)' : null);
    cardHead(c, RC, a, L('飽和濃度', 'Saturated %'), L('分母＝整杯溶液', 'Bottom = whole solution'), GREEN, S.n === 4 ? S.rcGlow : 0);
    const plus = [['36 g', PINK], [' ＋ ', WHITE], ['100 g', TEAL]], XS = '×100%';
    const wPlus = s => plus.reduce((w, p) => w + W5.tw(c, p[0], s), 0);
    let sz = 26;
    const need = s => wPlus(s) + 18 + 12 + W5.tw(c, XS, s);
    while (sz > MINF && need(sz) > RC.w - 28) sz -= 0.5;
    const fw = wPlus(sz) + 18, x0 = RC.x + (RC.w - need(sz)) / 2, cx = x0 + fw / 2;
    const glow = S.n === 3 ? S.rcGlow : 0;
    if (glow > 0.02) {
      W5.glow(c, cx, FY + 26, 100, GREEN, 0.3 * glow);
      C3.withA(c, a * glow, () => { c.save(); c.shadowColor = GREEN; c.shadowBlur = 14; c.strokeStyle = GREEN; c.lineWidth = 3; W5.rr(c, cx - fw / 2 - 2, FY + 8, fw + 4, 36, 10); c.stroke(); c.restore(); });
    }
    fracLine(c, cx, fw, a * S.rcNum);
    /* 分子 36 → 18 */
    T(c, a * S.rcNum * (1 - S.m5), '36 g', cx, FY - 24, PINK, sz, 'center');
    T(c, a * S.m5, '18 g', cx, FY - 24, PINK, sz, 'center');
    /* 分母 36＋100 → 136 → 68 */
    multi(c, a * S.rcDen * (1 - S.m136), plus, cx, FY + 26, sz, fw);
    T(c, a * S.m136 * (1 - S.m5), '136 g', cx, FY + 26, GREEN, sz, 'center');
    T(c, a * S.m5, '68 g', cx, FY + 26, GREEN, sz, 'center');
    T(c, a * S.rcX, XS, x0 + fw + 12, FY + 1, WHITE, sz, 'left');
    /* 結果 */
    if (S.res > 0.01) {
      const rx = RC.x + RC.w / 2, ry = ROWY, sc = lerp(1.35, 1, ease(S.res));
      if (S.resGlow > 0.02) W5.glow(c, rx, ry, 110, YEL, 0.3 * S.resGlow);
      c.save(); c.translate(rx, ry); c.scale(sc, sc); c.translate(-rx, -ry);
      T(c, a * clamp01(S.res * 2), '≈ 26.5%', rx, ry, YEL, 32, 'center', true);
      c.restore();
    }
    return { cx, fw };
  }

  /* ══════════════ 重點行 ══════════════ */
  function header(c, S) {
    const n = S.n, u = S.u, H = (a, parts) => multi(c, a, parts, HEADX, HEADY, 24, HEADW);
    if (n === 1) {
      const sw = E(u, 14.6, 15.1);
      H(E(u, 1.6, 2.2) * (1 - sw), [[L('先歸零：', 'Tare first: '), WHITE], [L('讀數＝加進去的量', 'reading = what you add'), YEL]]);
      H(sw, [[L('溶解度的分母：', 'Solubility divides by '), WHITE], [L('只有水', 'water only'), TEAL]]);
    }
    if (n === 2) {
      const sw = E(u, 4.0, 4.5);
      H(E(u, 0.4, 1.0) * (1 - sw), [[L('秤上整杯：', 'Whole cup on the scale: '), WHITE], ['136 g', GREEN]]);
      H(sw, [[L('水 100', 'Water 100'), TEAL], [' ＋ ', WHITE], [L('糖 36', 'sugar 36'), PINK], [' ＝ ', WHITE], [L('溶液 136', 'solution 136'), GREEN]]);
    }
    if (n === 3) H(E(u, 0.4, 1.0), [[L('飽和濃度的分母：', 'Saturated % divides by '), WHITE], [L('整杯溶液', 'the whole solution'), GREEN]]);
    if (n === 4) {
      const s1 = E(u, 5.4, 5.9), s2 = E(u, 8.2, 8.7);
      H(E(u, 2.0, 2.6) * (1 - s1), [['36 ÷ 136 ≈ ', WHITE], ['26.5%', YEL]]);
      H(s1 * (1 - s2), [['36%', CORAL], [L('：誤把水當分母', ': water used as the bottom'), WHITE]]);
      H(s2, [[L('溶解度看水，', 'Solubility ÷ water; '), TEAL], [L('濃度看整杯溶液', 'saturated % ÷ solution'), GREEN]]);
    }
    if (n === 5) {
      const sw = E(u, 12.4, 12.9);
      H(E(u, 0.3, 0.9) * (1 - sw), [[L('換一杯：', 'New cup: '), WHITE], [L('水 50 g', '50 g water'), TEAL], [' ＋ ', WHITE], [L('糖 18 g', '18 g sugar'), PINK]]);
      H(sw, [[L('同溫度，', 'Same temperature: '), WHITE], [L('飽和濃度不隨水量改變', 'saturated % stays the same'), YEL]]);
    }
  }

  /* ══════════════ 主畫面 ══════════════ */
  const TITLES = [
    ['溶解度：分母是水', 'Solubility: water only'],
    ['溶液總重 136 g', 'Solution = 136 g'],
    ['飽和濃度：36 ÷ 136', 'Saturated %: 36 ÷ 136'],
    ['≈ 26.5%，不是 36%', '≈ 26.5%, not 36%'],
    ['水減半，濃度不變', 'Half the water, same %']
  ];

  function draw(c, s) {
    const n = s.n, u = s.u, t = s.t, S = plan(n, u);
    C3.backdrop(c, { bench: BENCH });

    /* 左：電子秤、燒杯 */
    scale(c, S);
    S.cups.forEach(cp => beaker(c, cp, t));
    /* 剛好飽和（杯口上方） */
    const cpS = S.cups[S.satCup ? 1 : 0], gS = geo(cpS.y);
    P(c, clamp01(S.satA) * cpS.a, L('剛好飽和', 'Just saturated'), gS.x, gS.rim - 26, YEL, 22, 'center', false, 240);
    /* 註記 */
    T(c, 1, L('糖水顏色只是示意', 'Pink tint is only a cue'), SC.x, 500, DIM, 22, 'center', false, 400);
    T(c, 1, L('20°C・溶解度為假設值', '20°C · solubility is assumed'), SC.x, 526, DIM, 22, 'center', false, 400);

    /* 右：色條、卡片、箭頭 */
    bars(c, S);
    leftCard(c, S);
    const rc = rightCard(c, S);
    if (S.arrLC > 0.01) C3.curveArrow(c, LC.x + LC.w / 2 - 50, FY + 46, LC.x + 30, 380, LC.x + 40, BAR.yb - BAR.h / 2 - 8, TEAL, { k: S.arrLC, lw: 5 });
    if (rc && S.arrRC > 0.01) C3.curveArrow(c, rc.cx, FY + 48, rc.cx - 30, 380, rc.cx - 70, BAR.yb - BAR.h / 2 - 8, GREEN, { k: S.arrRC, lw: 5, a: 1 - E(u, 9.6, 10.4) });
    if (S.arrLCD > 0.01) C3.curveArrow(c, LCD.x + LCD.w + 70, LCD.y + 12, 400, 452, BAR.x - 14, BAR.yb + 4, GREEN, { k: S.arrLCD, lw: 5, a: 1 - E(u, 8.6, 9.2) });
    header(c, S);

    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('wt', { canvas: 'cvs-wt', steps: STEPS, draw });
})();
