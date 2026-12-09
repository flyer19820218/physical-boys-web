/* ==================================================================
   conc3_sol_1209_v1.js ｜ concerntration_3 tab1「溶解度 vs 溶解量」步驟動畫（cvs-sol，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、assets/chem_glass25d_1207_v1.js（ChemGlass）。
   本檔不改共用庫；秤量皿、玻璃棒、糖晶體、蔗糖分子、青色水分子寫在檔內（自 conc2_sat_1208_v1.js 複製後改寫）。
   另匯出 window.C3Sol（晶體、秤量皿、糖堆格位、糖水顏色）給動手做 conc3_lab_sol_1209_v1.js 借用，器材畫法一致。
   版面（第 1～4 步固定，不跳位）：
     左＝實驗桌（桌面 y 440）上的 2.5D 燒杯（中心 x 270、杯底前緣 y 468、寬 250、高 250）；
       100 g 水液面 level 0.55（y≈302），50 g 水 level 0.275（y≈367）；杯口左上方是秤量皿（杯嘴貼 x 272，順時針傾斜倒糖，晶體垂直落下堆在杯底）。
       燒杯右側小字欄（x 405）：「新的一杯」「100 g 水／50 g 水」「20°C」「糖水顏色／只是示意」（y 398、424，避開放大鏡引線）。
     右上＝放大鏡（中心 760,230，半徑 130；第 1～3 步，上方 y 88 一行重點），第 4 步換成「水量 vs 上限」對照板（590～945, 104～338）。
     右下卡（545～945, 376～530）：溶解度 36 g／100 g 水（卡片右上角框線上方「假設」小標籤）→ 0～50 g 量條（粉紅＝實際溶解、黃虛線＝這杯上限、
       珊瑚虛框＝沉底）→「實際溶解量 x g｜這杯上限 y g」→ 狀態。
     第 5 步整張換成對照圖：左邊固定的「溶解度 36 g／100 g 水（上限）」基準柱，右邊四杯的實際溶解量 15、36、36、18 g，
       第 3、4 杯上面疊珊瑚虛框＝沉底 14 g、18 g（不算溶解量）；第 4 杯（50 g 水）另標「上限 18 g」。
   五步（steps [10,10,11,12,12]）：
     1 加 15 g：全溶——秤量皿倒 15 g（30 顆）入 100 g 水，攪拌全溶；量條 15／36；放大鏡看水分子把糖分子拉走，留下 7 個虛線空位。
     2 加 36 g：剛好飽和——換新杯；倒 36 g（72 顆）全溶；量條頂到上限；放大鏡「沒有空位了」。
     3 加 50 g：剩 14 g——換新杯；倒 50 g（100 顆），只溶 36 g，14 g（28 顆）沉杯底；「沉底 14 g：不算溶解量」；放大鏡示意溶進去＝跑出來。
     4 水減半：上限變 18 g——換成 50 g 水的杯子（液面較低）；對照板「100 g 水→最多 36 g、50 g 水→最多 18 g」；量條上限線從 36 滑到 18；
       倒 36 g，只溶 18 g、沉底 18 g（36 顆）；卡片改寫「溶解度仍是 36 g／100 g 水」。
     5 上限 vs 實際量——對照圖（見上）。
   【示意／簡化（黃區）】
     ① 糖的溶解度 36 g／100 g 水（20°C）是老師指定的假設值（卡片與第 5 步標「假設」）；真實蔗糖溶解度大得多。
     ② 巨觀 1 顆晶體＝0.5 g（15 g＝30 顆、36 g＝72 顆、50 g＝100 顆、沉底 14 g＝28 顆、18 g＝36 顆）。
     ③ 放大鏡裡的分子數只是示意：第 1、2 步 5 個與 12 個（剛好 15：36）；第 3 步晶體剩 3 個分子只表示「還有固體」，不按 14 g 比例。
        「空位」虛線圈只表示還能再溶，不代表水中有固定座位；分子大小、形狀、間距都是示意。
     ④ 糖水的極淡粉紅只是示意（畫面註明）；粉紅深淺依「每 100 g 水溶了多少」決定，所以第 2、3、4 杯（都飽和）顏色一樣。
     ⑤ 加糖後液面的微小上升省略不畫。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；格位在第一次用到時算好（W5.hash 決定，無 Math.random）。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof ChemGlass === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L, T = C3.T, P = C3.P;
  const E = (u, a, b) => ease(seg(u, a, b));
  const PINK = '#f472b6', TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea';
  const STEPS = [10, 10, 11, 12, 12];
  const SOL = 36;                                        /* 假設：36 g／100 g 水 */

  /* ══════════════ 共用：晶體、糖堆格位、秤量皿、糖水顏色（也給動手做用） ══════════════ */
  function centerOrder(cnt) {
    const mid = (cnt - 1) / 2, idx = [];
    for (let j = 0; j < cnt; j++) idx.push(j);
    return idx.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);
  }
  /* 杯底糖堆格位：rows 由下往上（每列中間先放）；回傳相對 (0,0)＝杯底中心的位移 */
  function pileSlots(rows, dx, dy) {
    const out = [];
    rows.forEach((cnt, r) => centerOrder(cnt).forEach(j => out.push({ x: (j - (cnt - 1) / 2) * dx + (r % 2 ? dx * 0.18 : 0), y: -3 - r * dy })));
    return out;
  }
  /* 秤量皿裡的格位（皿座標：杯嘴在 (0,0)，皿身向左 100 px） */
  function dishSlots(rows, dx, dy) {
    const out = [];
    rows.forEach((cnt, r) => centerOrder(cnt).forEach(j => out.push({ x: -50 + (j - (cnt - 1) / 2) * dx, y: 11 - r * dy })));
    return out;
  }
  function crystal(c, x, y, sc, seed, a, size) {
    if (sc <= 0.03 || a <= 0.02) return;
    const sz = (size || 11) * sc;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate((hash(seed * 5.3 + 2) - 0.5) * 0.9);
    c.fillStyle = '#c94b8f'; c.fillRect(-sz / 2, -sz / 2, sz, sz);
    c.fillStyle = PINK; c.fillRect(-sz / 2, -sz / 2, sz * 0.82, sz * 0.82);
    c.fillStyle = 'rgba(255,240,248,0.85)'; c.fillRect(-sz / 2 + 1, -sz / 2 + 1, sz * 0.34, sz * 0.3);
    c.restore();
  }
  /* 秤量皿：杯嘴（右上角）在 (px,py)，ang>0 順時針傾斜；paintIn(c) 畫皿裡的糖（皿座標） */
  function dishBody(c, px, py, ang, a, paintIn) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.translate(px, py); c.rotate(ang);
    c.strokeStyle = 'rgba(214,236,244,0.55)'; c.lineWidth = 1.6;
    c.beginPath(); c.ellipse(-50, 0, 50, 6, 0, Math.PI, TAU); c.stroke();
    if (paintIn) paintIn(c);
    c.fillStyle = 'rgba(210,228,236,0.30)';
    c.beginPath(); c.moveTo(-100, 0); c.lineTo(-92, 16); c.lineTo(-8, 16); c.lineTo(0, 0); c.ellipse(-50, 0, 50, 6, 0, 0, Math.PI); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(226,242,248,0.9)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-100, 0); c.lineTo(-92, 16); c.lineTo(-8, 16); c.lineTo(0, 0); c.stroke();
    c.beginPath(); c.ellipse(-50, 0, 50, 6, 0, 0, Math.PI); c.stroke();
    c.restore();
  }
  /* 糖水顏色：k＝每 100 g 水溶了多少 ÷ 36（0～1） */
  function liquidCol(k) {
    const f = 0.62 * clamp01(k);
    const A = [120, 205, 238], B = [244, 114, 182];
    return A.map((v, i) => Math.round(lerp(v, B[i], f))).join(',');
  }
  /* 玻璃棒 */
  function drawRod(c, g) {
    if (!g) return;
    c.save(); c.globalAlpha *= g.a; c.lineCap = 'round';
    c.strokeStyle = 'rgba(30,60,60,0.55)'; c.lineWidth = 9; c.beginPath(); c.moveTo(g.tip.x, g.tip.y); c.lineTo(g.top.x, g.top.y); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 6; c.beginPath(); c.moveTo(g.tip.x, g.tip.y); c.lineTo(g.top.x, g.top.y); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(g.tip.x - 1.5, g.tip.y); c.lineTo(g.top.x - 1.5, g.top.y); c.stroke();
    c.restore();
  }
  window.C3Sol = { SOL, centerOrder, pileSlots, dishSlots, crystal, dishBody, liquidCol, drawRod };

  /* ══════════════ 版面 ══════════════ */
  const BENCH = 440;
  const BK = { x: 270, y: 468, w: 250, h: 250 };
  const BRY = BK.w * 0.13, BBOT = BK.y - BRY, BTOP = BBOT - BK.h;
  const levelOf = water => water >= 100 ? 0.55 : 0.275;
  const surfOf = water => BBOT - 4 - (BK.h - 14) * levelOf(water);
  const PX = 272, LIPY = BTOP - BRY - 20;               /* 落點中心 x、秤量皿杯嘴 y */
  const MC = { x: 760, y: 230, r: 130 }, SC = MC.r / 140;
  const LEAD = [292, 405];
  const CARD = { x: 545, y: 376, w: 400, h: 154 };
  const COLX = 405;
  const GRAV = 1900, VSINK = 240;
  const PILE = pileSlots([16, 14, 13, 12, 11, 10, 8, 7, 5, 4], 12.5, 8);          /* 100 格 */
  const DISH_SLOTS = dishSlots([16, 15, 14, 13, 12, 11, 9, 6, 4], 5.8, 5);       /* 100 格 */

  /* ══════════════ 每一步的劇本 ══════════════ */
  const CUP = {
    1: { g: 15, water: 100 }, 2: { g: 36, water: 100 }, 3: { g: 50, water: 100 }, 4: { g: 36, water: 50 }
  };
  function plan(n, u) {
    const cup = CUP[n];
    const S = { n, u, g: cup.g, water: cup.water, lim: SOL * cup.water / 100, fresh: 1, prev: null, rod: null, swaps: [], ghostA: 0, statusA: 0, loupeA: 1, xtalA: 1, xtalDy: 0, arrowA: 0, sedA: 0 };
    S.cap = Math.min(S.g, S.lim);
    let mm;
    if (n === 1) {
      S.dish = { in0: 0.5, in1: 1.3, t0: 1.4, t1: 1.9, r0: 1.7, r1: 2.6, o0: 3.2, o1: 3.9 };
      S.rod = [3.9, 4.5, 8.6, 9.2]; mm = [4.6, 8.2];
      S.loupeA = E(u, 3.6, 4.4);
      S.ghostA = E(u, 8.4, 9.0); S.statusA = E(u, 8.6, 9.1);
    } else {
      S.fresh = seg(u, 0, 1.0);
      S.prev = plan(n - 1, 99);
      if (n === 2) {
        S.dish = { in0: 1.0, in1: 1.7, t0: 1.7, t1: 2.1, r0: 2.0, r1: 3.0, o0: 3.6, o1: 4.3 };
        S.rod = [4.0, 4.6, 8.8, 9.4]; mm = [4.7, 8.6]; S.statusA = E(u, 8.7, 9.2);
      } else if (n === 3) {
        S.dish = { in0: 1.0, in1: 1.7, t0: 1.7, t1: 2.1, r0: 2.0, r1: 3.4, o0: 3.8, o1: 4.5 };
        S.rod = [4.2, 4.8, 8.4, 9.0]; mm = [4.8, 8.0]; S.statusA = E(u, 8.1, 8.6);
        S.swaps = [[8.6, 9.5], [9.7, 10.6]]; S.arrowA = E(u, 8.4, 8.9); S.sedA = E(u, 9.0, 9.5);
      } else {
        S.dish = { in0: 2.2, in1: 2.9, t0: 2.9, t1: 3.3, r0: 3.2, r1: 4.2, o0: 4.6, o1: 5.3 };
        S.rod = [5.0, 5.6, 9.6, 10.2]; mm = [5.6, 9.2]; S.statusA = E(u, 9.3, 9.8); S.sedA = E(u, 9.8, 10.3);
        S.loupeA = 0;
      }
      if (n <= 3) { S.xtalA = E(u, S.dish.o0 - 0.4, S.dish.o0 + 0.2); S.xtalDy = -(1 - S.xtalA) * 40; }
    }
    S.m = lerp(-0.5, S.cap, seg(u, mm[0], mm[1]));
    S.N = S.g * 2;
    S.D = S.m < 0 ? 0 : Math.min(S.m, S.cap);
    S.surf = surfOf(S.water);
    return S;
  }

  /* ══════════════ 巨觀：落下的晶體 ══════════════ */
  const RELEASE = {};
  function releaseOrder(N) {
    if (RELEASE[N]) return RELEASE[N];
    const ids = []; for (let i = 0; i < N; i++) ids.push(i);
    ids.sort((a, b) => (DISH_SLOTS[b].x - DISH_SLOTS[b].y * 0.6) - (DISH_SLOTS[a].x - DISH_SLOTS[a].y * 0.6));
    const rank = new Array(N); ids.forEach((id, k) => { rank[id] = k; });
    return (RELEASE[N] = rank);
  }
  const relT = (S, j) => S.dish ? lerp(S.dish.r0, S.dish.r1, S.N > 1 ? j / (S.N - 1) : 0) : -99;
  function fallPos(S, j) {
    const tt = S.u - relT(S, j);
    if (tt < 0) return null;
    const slot = PILE[j], sx = BK.x + slot.x, sy = BBOT + slot.y, jit = (hash(j * 3.7 + 1) - 0.5) * 10;
    const tAir = Math.sqrt(2 * (S.surf - LIPY) / GRAV);
    if (tt < tAir) return { x: PX + jit, y: LIPY + 0.5 * GRAV * tt * tt, landed: false };
    const y = Math.min(sy, S.surf + (tt - tAir) * VSINK), q = clamp01((y - S.surf) / Math.max(1, sy - S.surf));
    return { x: lerp(PX + jit, sx, ease(q)), y, landed: y >= sy - 0.01 };
  }
  /* 上層先溶：第 j 顆（落地順序）在 D 到 (N-1-j)×0.5 g 時開始變小 */
  function crystalScale(S, j) { const o = S.N - 1 - j; return 1 - seg(S.D, o * 0.5, o * 0.5 + 0.5); }

  function dish(c, S) {
    const d = S.dish; if (!d) return;
    const u = S.u, ain = E(u, d.in0, d.in1), aout = E(u, d.o0, d.o1), a = ain * (1 - aout);
    if (a <= 0.02) return;
    const px = PX - (1 - ain) * 170 - aout * 170, py = LIPY;
    const ang = 0.62 * E(u, d.t0, d.t1) * (1 - E(u, d.o0, d.o0 + 0.45));
    const rank = releaseOrder(S.N);
    dishBody(c, px, py, ang, a, cc => {
      for (let i = 0; i < S.N; i++) {
        if (u >= relT(S, rank[i])) continue;
        const sl = DISH_SLOTS[i]; crystal(cc, sl.x, sl.y, 0.55, i + 40, 1);
      }
    });
    T(c, a * ain * (1 - E(u, d.o0, d.o0 + 0.35)), L('加入 ' + S.g + ' g', 'Add ' + S.g + ' g'), PX - 112, py + 4, PINK, 24, 'right');
  }

  function rodGeo(S, t) {
    const R = S.rod; if (!R) return null;
    const u = S.u, a = E(u, R[0], R[1]) * (1 - E(u, R[2], R[3]));
    if (a <= 0.02) return null;
    const stir = u > R[1] && u < R[2] ? 1 : 0;
    const ph = t * 5.2;
    const lift = (1 - E(u, R[0], R[1])) * 70 + E(u, R[2], R[3]) * 70;
    const sw = stir ? 1 : 0.15;
    const tip = { x: BK.x + 46 * Math.cos(ph) * sw, y: BBOT - 26 + 9 * Math.sin(ph) * sw - lift };
    const piv = { x: BK.x + 28, y: BTOP - 40 - lift };
    const dx = piv.x - tip.x, dy = piv.y - tip.y, dl = Math.hypot(dx, dy);
    return { tip, top: { x: tip.x + dx / dl * 300, y: tip.y + dy / dl * 300 }, a, stir };
  }

  function drawCrystals(c, S, outside) {
    for (let j = 0; j < S.N; j++) {
      const f = fallPos(S, j); if (!f) continue;
      if (outside && f.y > BTOP + 2) continue;
      crystal(c, f.x, f.y, f.landed ? crystalScale(S, j) : 1, j, 1);
    }
  }
  function ripples(c, S) {
    const tAir = Math.sqrt(2 * (S.surf - LIPY) / GRAV);
    for (let j = 0; j < S.N; j++) {
      const tt = S.u - relT(S, j) - tAir; if (tt < 0 || tt > 0.4) continue;
      const q = tt / 0.4, x = PX + (hash(j * 3.7 + 1) - 0.5) * 10;
      c.save(); c.globalAlpha *= (1 - q) * 0.8; c.strokeStyle = 'rgba(235,250,255,0.9)'; c.lineWidth = 1.4;
      c.beginPath(); c.ellipse(x, S.surf, 4 + 16 * q, 2 + 4 * q, 0, 0, TAU); c.stroke(); c.restore();
    }
  }

  function beaker(c, S, t, a) {
    if (a <= 0.02) return null;
    const rod = rodGeo(S, t);
    ChemGlass.beaker(c, {
      x: BK.x, y: BK.y, w: BK.w, h: BK.h, level: levelOf(S.water), col: liquidCol(S.D / S.water * 100 / SOL), colA: 0.4, a,
      inner: (cc) => {
        const act = S.m > -0.4 && S.D < S.cap - 0.05 ? 1 : 0;
        if (act && S.u > 0.5) W5.glow(cc, BK.x, BBOT - 14, 80, PINK, 0.16);
        drawCrystals(cc, S, false);
        ripples(cc, S);
        drawRod(cc, rod);
      }
    });
    if (a > 0.98) {
      c.save(); c.beginPath(); c.rect(0, 32, 960, BTOP - 32); c.clip();
      drawCrystals(c, S, true);
      drawRod(c, rod);
      c.restore();
    }
    return rod;
  }

  /* ══════════════ 微觀：蔗糖分子、水分子（自 conc2_sat 複製，依放大鏡半徑縮放） ══════════════ */
  const SUG = 1.12;
  function sugar(c, x, y, ang, a, o) {
    if (a <= 0.02) return;
    o = o || {};
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate(ang); c.scale(SUG, SUG);
    if (o.glow) W5.glow(c, 0, 0, 30, o.glow, 0.45);
    const poly = (cx, cy, r, k, rot) => { c.beginPath(); for (let i = 0; i < k; i++) { const an = rot + i * TAU / k; const px = cx + Math.cos(an) * r, py = cy + Math.sin(an) * r; if (i) c.lineTo(px, py); else c.moveTo(px, py); } c.closePath(); };
    const ring = (cx, cy, r, k, rot) => {
      poly(cx, cy, r, k, rot);
      const g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 1, cx, cy, r);
      g.addColorStop(0, '#ffd3ea'); g.addColorStop(0.45, PINK); g.addColorStop(1, '#a8336f');
      c.fillStyle = g; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#ffe0f0'; c.stroke();
    };
    c.strokeStyle = '#ffc2e0'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-6, 0); c.lineTo(7, 0); c.stroke();
    ring(-8.5, 0, 7.6, 6, Math.PI / 6);
    ring(9, 0, 6.8, 5, -Math.PI / 2);
    c.restore();
  }
  function water(c, x, y, ang, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const d = 7.8;
    [-0.91, 0.91].forEach(da => C3.atom(c, x + Math.cos(ang + da) * d, y + Math.sin(ang + da) * d, 'H', 4.4, { col: '#c9f1ff', rim: '#2a6c80' }));
    C3.atom(c, x, y, 'O', 7.4, { col: TEAL, rim: '#145066' });
    c.restore();
  }
  const LAT = {};
  function lattice(n) {
    if (LAT[n]) return LAT[n];
    const rows = n === 5 ? [3, 2] : n === 12 ? [4, 4, 4] : [4, 4, 4, 3], out = [];
    rows.forEach((cnt, r) => centerOrder(cnt).forEach(j => out.push({ x: MC.x + (j - (cnt - 1) / 2) * 46 * SC, y: MC.y + 90 * SC - r * 24 * SC })));
    return (LAT[n] = out);
  }
  const ATTACH = [[-20, -20], [20, -20]];
  let LAY = null;
  function layout() {
    const cand = [], R = 104 * SC, G = Math.round(120 * SC);
    for (let gy = -G; gy <= G; gy += 8) for (let gx = -G; gx <= G; gx += 8) {
      const x = MC.x + gx, y = MC.y + gy;
      if (Math.hypot(gx, gy) > R) continue;
      if (Math.abs(gx) < G - 2 && y > MC.y - 4) continue;
      cand.push([x, y]);
    }
    const sites = [];
    let first = cand[0], best = 1e9;
    cand.forEach(p => { const d = Math.hypot(p[0] - (MC.x - 20), p[1] - (MC.y - 70 * SC)); if (d < best) { best = d; first = p; } });
    sites.push(first);
    while (sites.length < 12) {
      let bp = null, bd = -1;
      cand.forEach(p => { let md = 1e9; sites.forEach(q => { md = Math.min(md, Math.hypot((p[0] - q[0]) * 0.75, p[1] - q[1])); }); if (md > bd) { bd = md; bp = p; } });
      sites.push(bp);
    }
    const esc = [];
    sites.forEach((p, k) => {
      const th = Math.PI / 2 + (hash(k * 2.9 + 3) - 0.5) * 0.9;
      [1, -1].forEach((sg, e) => esc.push({ k, e, hx: p[0] + Math.cos(th) * 24 * sg, hy: p[1] + Math.sin(th) * 24 * sg, seed: 100 + k * 2 + e }));
    });
    const free = [];
    const all = () => sites.map(p => [p[0], p[1], 32]).concat(esc.map(w => [w.hx, w.hy, 24])).concat(free.map(w => [w.hx, w.hy, 24]));
    for (let i = 0; i < 400 && free.length < 10; i++) {
      const an = hash(i * 7.7 + 0.3) * TAU, rr = Math.sqrt(hash(i * 3.3 + 0.9)) * 116 * SC;
      const x = MC.x + Math.cos(an) * rr, y = MC.y + Math.sin(an) * rr;
      if (all().some(q => Math.hypot(x - q[0], y - q[1]) < q[2])) continue;
      free.push({ hx: x, hy: y, seed: 300 + i });
    }
    LAY = { sites, esc, free };
  }

  /* cfg: lat 晶體分子數、cap 會溶幾個、m 溶解進度（分子數）、solA、xtalA、xtalDy、t、u、swaps、ghostA、arrowA */
  function micro(c, cfg) {
    if (!LAY) layout();
    const t = cfg.t, lat = lattice(cfg.lat), n = cfg.lat, m = cfg.m;
    const jig = (seed, amp) => C3.jig(seed, t, amp);
    const sugarAt = k => {
      const lp = lat[n - 1 - k];
      const lx = lp.x, ly = lp.y + cfg.xtalDy;
      if (k >= cfg.cap || m <= k) return { x: lx, y: ly, q: 0 };
      const s = LAY.sites[k], js = jig(k + 50, 3), q = ease(seg(m, k, k + 1));
      return { x: lerp(lx, s[0] + js.x, q), y: lerp(ly, s[1] + js.y, q), q };
    };
    const present = k => k < n && (k >= cfg.cap || m < k + 1);
    const hidden = (x, y) => {
      if (cfg.xtalA <= 0.02) return 0;
      let h = 0;
      for (let k = 0; k < n; k++) {
        if (!(k >= cfg.cap || m < k)) continue;
        const lp = lat[n - 1 - k]; const d = Math.hypot(x - lp.x, y - lp.y - cfg.xtalDy);
        h = Math.max(h, clamp01((40 - d) / 12));
      }
      return h * cfg.xtalA;
    };
    LAY.free.forEach(w => {
      const j = jig(w.seed, 4);
      water(c, w.hx + j.x, w.hy + j.y, hash(w.seed) * TAU + t * 0.5 * (hash(w.seed + 1) < 0.5 ? -1 : 1), 1 - hidden(w.hx, w.hy));
    });
    if (cfg.ghostA > 0.02) {
      for (let k = cfg.cap; k < 12; k++) {
        const s = LAY.sites[k];
        c.save(); c.globalAlpha *= cfg.ghostA * (0.65 + 0.35 * Math.sin(t * 3 + k));
        c.setLineDash([4, 4]); c.strokeStyle = PINK; c.lineWidth = 2;
        c.beginPath(); c.ellipse(s[0], s[1], 18, 11, 0, 0, TAU); c.stroke(); c.restore();
      }
    }
    LAY.esc.forEach(w => {
      const k = w.k, je = jig(w.seed, 4);
      let x = w.hx + je.x, y = w.hy + je.y;
      if (k < cfg.cap && k < n) {
        const lp = lat[n - 1 - k], ax = lp.x + ATTACH[w.e][0], ay = lp.y + cfg.xtalDy + ATTACH[w.e][1];
        const a = ease(seg(m, k - 0.5, k)), q = ease(seg(m, k, k + 1));
        if (m >= k + 1) {
          const js = jig(k + 50, 3); x += js.x * cfg.solA; y += js.y * cfg.solA;
        } else if (m > k) {
          const sp = sugarAt(k), hox = w.hx - LAY.sites[k][0], hoy = w.hy - LAY.sites[k][1];
          x = sp.x + lerp(ATTACH[w.e][0], hox, q) + je.x * q; y = sp.y + lerp(ATTACH[w.e][1], hoy, q) + je.y * q;
        } else if (a > 0) {
          x = lerp(x, ax, a); y = lerp(y, ay, a);
        }
      }
      water(c, x, y, hash(w.seed) * TAU + t * 0.4 * (w.e ? 1 : -1), 1);
    });
    const sw = cfg.swaps || [];
    let swapNow = null;
    sw.forEach((p, i) => { if (cfg.u >= p[0] && cfg.u <= p[1]) swapNow = { q: seg(cfg.u, p[0], p[1]), i }; });
    const SWAP_SITES = LAY.swapSites || (LAY.swapSites = (() => {
      const l0 = lattice(15)[1];
      return LAY.sites.map((s, k) => [k, Math.hypot(s[0] - l0.x, s[1] - l0.y)]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(v => v[0]);
    })());
    const SWAP_SLOTS = [0, 1, 2];
    let skipSite = -1, skipSlot = -1;
    if (swapNow) { skipSite = SWAP_SITES[swapNow.i]; skipSlot = SWAP_SLOTS[swapNow.i]; }
    for (let k = 0; k < n; k++) {
      const p = sugarAt(k), onX = present(k), latIdx = n - 1 - k;
      if (onX && p.q === 0) {
        if (latIdx === skipSlot) continue;
        sugar(c, p.x + Math.sin(t * 9 + k) * 0.5, p.y, 0, cfg.xtalA);
      } else if (p.q < 1) {
        sugar(c, p.x, p.y, lerp(0, hash(k + 9) * TAU + t * 0.3, p.q), Math.max(cfg.xtalA, p.q));
      } else {
        if (k === skipSite) continue;
        sugar(c, p.x, p.y, hash(k + 9) * TAU + t * 0.3, cfg.solA);
      }
    }
    if (swapNow) {
      const q = ease(swapNow.q), s = LAY.sites[skipSite], l = lattice(n)[skipSlot];
      const js = jig(skipSite + 50, 3), sx = s[0] + js.x, sy = s[1] + js.y;
      const bz = (a0, c0, a1, qq) => { const mq = 1 - qq; return mq * mq * a0 + 2 * mq * qq * c0 + qq * qq * a1; };
      const midX = (sx + l.x) / 2;
      sugar(c, bz(l.x, midX - 46, sx, q), bz(l.y, (sy + l.y) / 2, sy, q), q * 1.2, 1, { glow: PINK });
      sugar(c, bz(sx, midX + 46, l.x, q), bz(sy, (sy + l.y) / 2, l.y, q), (1 - q) * 1.2, 1, { glow: CORAL });
    }
    if (cfg.arrowA > 0.02) {
      C3.curveArrow(c, MC.x - 96, MC.y + 76, MC.x - 120, MC.y + 42, MC.x - 92, MC.y + 8, PINK, { a: cfg.arrowA, lw: 4 });
      C3.curveArrow(c, MC.x + 92, MC.y + 8, MC.x + 120, MC.y + 42, MC.x + 96, MC.y + 76, CORAL, { a: cfg.arrowA, lw: 4 });
    }
  }
  const LATN = { 1: 5, 2: 12, 3: 15 };
  function microCfg(S, t) {
    const lat = LATN[S.n], cap = Math.min(lat, 12);
    return { t, u: S.u, lat, cap, m: S.m / 3, solA: 1, xtalA: S.xtalA, xtalDy: S.xtalDy, swaps: S.swaps, ghostA: S.ghostA, arrowA: S.arrowA };
  }
  function loupe(c, S, t, a) {
    if (a <= 0.02) return;
    C3.loupe(c, MC.x, MC.y, MC.r, a, (cc) => {
      cc.fillStyle = '#0c2a33'; cc.fillRect(MC.x - MC.r, MC.y - MC.r, MC.r * 2, MC.r * 2);
      if (S.fresh < 1 && S.prev && S.prev.n <= 3) {
        /* 換新杯：上一杯的糖分子淡出（水分子不動） */
        const p = microCfg(S.prev, t);
        p.solA = 1 - S.fresh; p.ghostA = 0; p.swaps = []; p.arrowA = 0;
        if (S.n === 4) { p.solA = 1; p.xtalA = 1; }
        micro(cc, p);
      } else if (S.n <= 3) {
        micro(cc, microCfg(S, t));
      }
    }, { from: LEAD, handleAng: 0.62 });
  }

  /* 多色一行字（置中），寬度超過 maxW 時一起縮字 */
  function multi(c, a, parts, x, y, size, maxW) {
    if (a <= 0.02) return;
    let sz = size;
    const meas = s => parts.reduce((w, p) => w + W5.tw(c, p[0], s), 0);
    while (sz > 16 && meas(sz) > maxW) sz -= 0.5;
    let x0 = x - meas(sz) / 2;
    parts.forEach(p => { T(c, a, p[0], x0, y, p[1], sz, 'left'); x0 += W5.tw(c, p[0], sz); });
  }

  /* ══════════════ 右下卡：溶解度、量條、實際溶解量 ══════════════ */
  const BAR = { x: CARD.x + 18, y: CARD.y + 40, w: CARD.w - 36, h: 32, max: 50 };
  const barX = g => BAR.x + 3 + (g / BAR.max) * (BAR.w - 6);
  function meterCard(c, S, a, t) {
    if (a <= 0.02) return;
    C3.panel(c, CARD.x, CARD.y, CARD.w, CARD.h, { a, bg: 'rgba(11,26,21,0.9)', col: 'rgba(246,243,234,0.28)' });
    const u = S.u, n = S.n;
    const D = S.fresh < 1 && S.prev ? lerp(S.prev.D, 0, S.fresh) : S.D;
    /* 「假設」標籤（卡片右上角，壓在框線上） */
    { const str = L('假設', 'assumed'), w = W5.tw(c, str, 22) + 24, x0 = CARD.x + CARD.w - 14 - w, y0 = CARD.y - 25;
      C3.withA(c, a, () => { c.save(); c.fillStyle = 'rgba(11,26,21,0.95)'; W5.rr(c, x0, y0, w, 30, 15); c.fill(); c.lineWidth = 2; c.strokeStyle = DIM; c.stroke(); c.restore(); });
      T(c, a, str, x0 + w / 2, y0 + 15, DIM, 22, 'center'); }
    /* 第 1 行：溶解度 */
    const still = n === 4 ? E(u, 10.35, 10.7) : 0, gone = n === 4 ? E(u, 10.0, 10.35) : 0;
    [[L('溶解度 36 g／100 g 水', 'Solubility 36 g/100 g water'), 1 - gone], [L('溶解度仍是 36 g／100 g 水', 'Still 36 g/100 g water'), still]].forEach(([str, aa]) => {
      if (aa * a <= 0.02) return;
      if (aa === still) W5.glow(c, CARD.x + 150, CARD.y + 20, 130, YEL, 0.22 * still * a);
      T(c, a * aa, str, CARD.x + 18, CARD.y + 20, YEL, 22, 'left', false, CARD.w - 36);
    });
    /* 這杯上限：第 4 步從 36 滑到 18 */
    const lim = n === 4 ? lerp(36, 18, E(u, 1.4, 2.4)) : S.lim;
    C3.withA(c, a, () => {
      c.save();
      c.fillStyle = 'rgba(11,26,21,0.9)'; W5.rr(c, BAR.x, BAR.y, BAR.w, BAR.h, BAR.h / 2); c.fill();
      const fw = barX(D) - BAR.x - 3;
      if (fw > 1) { c.fillStyle = PINK; W5.rr(c, BAR.x + 3, BAR.y + 3, fw, BAR.h - 6, (BAR.h - 6) / 2); c.fill(); }
      c.lineWidth = 1.8; c.strokeStyle = 'rgba(246,243,234,0.35)'; W5.rr(c, BAR.x, BAR.y, BAR.w, BAR.h, BAR.h / 2); c.stroke();
      const over = S.g > S.lim ? S.statusA : 0;
      if (over > 0.02) {
        c.save(); c.globalAlpha *= over; c.setLineDash([5, 4]); c.strokeStyle = CORAL; c.lineWidth = 2;
        c.fillStyle = 'rgba(255,128,64,0.16)';
        W5.rr(c, barX(S.lim) + 3, BAR.y + 3, barX(S.g) - barX(S.lim) - 3, BAR.h - 6, 6); c.fill(); c.stroke(); c.restore();
      }
      const fl = n === 2 ? Math.sin(Math.PI * seg(u, 8.6, 9.8)) : n === 4 ? Math.sin(Math.PI * seg(u, 1.3, 2.6)) : 0;
      if (fl > 0.02) W5.glow(c, barX(lim), BAR.y + BAR.h / 2, 44, YEL, 0.6 * fl);
      c.setLineDash([5, 4]); c.strokeStyle = YEL; c.lineWidth = 3;
      c.beginPath(); c.moveTo(barX(lim), BAR.y - 6); c.lineTo(barX(lim), BAR.y + BAR.h + 6); c.stroke();
      c.restore();
    });
    if (S.g > S.lim) T(c, a * S.statusA, (S.g - S.lim) + ' g', (barX(S.lim) + barX(S.g)) / 2 + 2, BAR.y + BAR.h / 2 + 1, CORAL, 22, 'center', true);
    /* 第 3 行：實際溶解量｜這杯上限 */
    const ry = CARD.y + 98;
    const lw = T(c, a, L('實際溶解量', 'Dissolved'), CARD.x + 18, ry, PINK, 22, 'left');
    T(c, a, Math.floor(D + 0.02) + ' g', CARD.x + 18 + lw + 10, ry, YEL, 24, 'left', true);
    T(c, a, L('這杯上限 ', 'Limit here ') + Math.round(lim) + ' g', CARD.x + CARD.w - 18, ry, YEL, 22, 'right');
    /* 第 4 行：狀態 */
    const st = { 1: [L('未飽和：還能再溶 21 g', 'Unsaturated: 21 g more fits'), GREEN], 2: [L('剛好飽和', 'Just saturated'), YEL],
      3: [L('飽和，沉底 14 g', 'Saturated, 14 g on the bottom'), CORAL], 4: [L('飽和，沉底 18 g', 'Saturated, 18 g on the bottom'), CORAL] }[n];
    P(c, a * S.statusA, st[0], CARD.x + CARD.w / 2, CARD.y + 132, st[1], 22, 'center', false, CARD.w - 24);
  }

  /* ══════════════ 第 4 步：水量 vs 上限 對照板 ══════════════ */
  const HP = { x: 590, y: 104, w: 355, h: 234 };
  function halfPanel(c, S, a) {
    if (a <= 0.02) return;
    const u = S.u;
    C3.panel(c, HP.x, HP.y, HP.w, HP.h, { a, bg: 'rgba(11,26,21,0.9)', col: 'rgba(77,210,255,0.45)' });
    const X0 = HP.x + 18, K = 1.9;
    const row = (y, wg, lim, al) => {
      if (al <= 0.02) return;
      T(c, a * al, wg + L(' g 水 → 最多溶 ', ' g water → at most ') + lim + ' g', X0, y, WHITE, 22, 'left', false, HP.w - 36);
      C3.withA(c, a * al, () => {
        c.save();
        const gw = wg * K, sw = lim * K * E(u, 1.6, 2.4) ;
        c.fillStyle = 'rgba(77,210,255,0.35)'; W5.rr(c, X0, y + 22, gw, 34, 8); c.fill();
        c.strokeStyle = TEAL; c.lineWidth = 2; c.stroke();
        if (sw > 1) { c.fillStyle = 'rgba(244,114,182,0.75)'; W5.rr(c, X0 + gw + 4, y + 22, sw, 34, 8); c.fill(); c.strokeStyle = PINK; c.stroke(); }
        c.restore();
      });
      T(c, a * al, wg + ' g', X0 + wg * K / 2, y + 39, WHITE, 22, 'center', true);
      T(c, a * al * E(u, 2.2, 2.6), lim + ' g', X0 + wg * K + 4 + lim * K + 8, y + 39, PINK, 22, 'left', true);
    };
    row(HP.y + 30, 100, 36, 1);
    row(HP.y + 112, 50, 18, E(u, 1.2, 1.8));
    T(c, a * E(u, 2.6, 3.1), L('水減半，上限也減半', 'Half the water, half the limit'), HP.x + HP.w / 2, HP.y + 200, YEL, 24, 'center', false, HP.w - 30);
  }

  /* ══════════════ 第 5 步：上限 vs 實際量 ══════════════ */
  const CH = { y0: 420, k: 5, base: 135, cups: [325, 495, 665, 835], bw: 96 };
  const gy = g => CH.y0 - g * CH.k;
  function chart(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, {});
    /* 圖例 */
    const lg = E(u, 0.3, 0.9);
    if (lg > 0.02) {
      const items = [[L('實際溶解量', 'Dissolved amount'), PINK, 'fill'], [L('沉底（不算溶解量）', 'On the bottom (not counted)'), CORAL, 'dash'], [L('上限', 'Limit'), YEL, 'line']];
      let sz = 22; const meas = s2 => items.reduce((w, it) => w + 44 + W5.tw(c, it[0], s2) + 30, -30);
      while (sz > 16 && meas(sz) > 900) sz -= 0.5;
      let x = 480 - meas(sz) / 2;
      items.forEach(it => {
        C3.withA(c, lg, () => {
          c.save();
          if (it[2] === 'fill') { c.fillStyle = PINK; W5.rr(c, x, 89, 34, 22, 5); c.fill(); }
          else if (it[2] === 'dash') { c.setLineDash([5, 4]); c.strokeStyle = CORAL; c.lineWidth = 2; c.fillStyle = 'rgba(255,128,64,0.16)'; W5.rr(c, x, 89, 34, 22, 5); c.fill(); c.stroke(); }
          else { c.setLineDash([6, 4]); c.strokeStyle = YEL; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 100); c.lineTo(x + 34, 100); c.stroke(); }
          c.restore();
        });
        T(c, lg, it[0], x + 44, 100, it[1], sz, 'left');
        x += 44 + W5.tw(c, it[0], sz) + 30;
      });
    }
    /* 座標軸與 36 g 參考線 */
    C3.withA(c, E(u, 0.2, 0.8), () => {
      c.save(); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(60, CH.y0); c.lineTo(920, CH.y0); c.stroke(); c.restore();
    });
    const base = E(u, 0.6, 1.4);
    C3.withA(c, base * 0.7, () => {
      c.save(); c.setLineDash([6, 6]); c.strokeStyle = 'rgba(255,224,102,0.55)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(CH.base + CH.bw / 2, gy(36)); c.lineTo(CH.cups[2] + CH.bw / 2 + 10, gy(36)); c.stroke(); c.restore();
    });
    /* 基準柱：溶解度 36 g／100 g 水（上限，假設） */
    if (base > 0.02) {
      const pulse = 0.5 + 0.5 * Math.sin(t * 3);
      const hi = E(u, 9.6, 10.2);
      if (hi > 0.02) W5.glow(c, CH.base, gy(18), 120, YEL, 0.25 * hi * (0.6 + 0.4 * pulse));
      C3.withA(c, base, () => {
        c.save(); c.fillStyle = 'rgba(255,224,102,0.16)'; c.fillRect(CH.base - CH.bw / 2, gy(36), CH.bw, 36 * CH.k);
        c.setLineDash([7, 5]); c.strokeStyle = YEL; c.lineWidth = 3; c.strokeRect(CH.base - CH.bw / 2, gy(36), CH.bw, 36 * CH.k);
        c.restore();
      });
      T(c, base, '36 g', CH.base, gy(36) + 24, YEL, 24, 'center', true);
      T(c, base, L('上限', 'limit'), CH.base, gy(18), YEL, 24, 'center');
      T(c, base, L('溶解度（假設）', 'Solubility (assumed)'), CH.base, CH.y0 + 26, YEL, 22, 'center', false, 240);
      T(c, base, L('36 g／100 g 水', '36 g/100 g water'), CH.base, CH.y0 + 54, YEL, 22, 'center', false, 240);
    }
    /* 四杯 */
    const CUPS = [
      { w: 100, add: 15, dis: 15 }, { w: 100, add: 36, dis: 36 }, { w: 100, add: 50, dis: 36 }, { w: 50, add: 36, dis: 18 }
    ];
    CUPS.forEach((cp, i) => {
      const x = CH.cups[i], t0 = 1.6 + i * 1.1, ap = E(u, t0, t0 + 0.4), gr = E(u, t0 + 0.2, t0 + 1.0);
      if (ap <= 0.02) return;
      const h = cp.dis * CH.k * gr;
      C3.withA(c, ap, () => {
        c.save(); c.fillStyle = PINK; W5.rr(c, x - CH.bw / 2, CH.y0 - h, CH.bw, h, 6); c.fill(); c.restore();
      });
      T(c, ap * seg(h, 44, 60), Math.round(cp.dis * gr) + ' g', x, CH.y0 - h + 22, WHITE, 24, 'center', true);
      T(c, ap, cp.w + L(' g 水', ' g water'), x, CH.y0 + 26, TEAL, 22, 'center', false, 160);
      T(c, ap, L('加 ', 'add ') + cp.add + ' g', x, CH.y0 + 54, PINK, 22, 'center', false, 160);
      const over = cp.add - cp.dis;
      if (over > 0) {
        const so = E(u, 6.2 + (i - 2) * 0.6, 6.8 + (i - 2) * 0.6);
        if (so > 0.02) {
          C3.withA(c, so, () => {
            c.save(); c.setLineDash([6, 4]); c.strokeStyle = CORAL; c.lineWidth = 2.4; c.fillStyle = 'rgba(255,128,64,0.16)';
            W5.rr(c, x - CH.bw / 2 + 2, gy(cp.add), CH.bw - 4, over * CH.k - 2, 6); c.fill(); c.stroke(); c.restore();
          });
          T(c, so, L('沉底 ', '+') + over + ' g', x, gy(cp.add) - 16, CORAL, 22, 'center', false, 165);
        }
      }
    });
    /* 第 4 杯（50 g 水）的上限 18 g */
    const l4 = E(u, 7.6, 8.2);
    if (l4 > 0.02) {
      const x = CH.cups[3];
      C3.withA(c, l4, () => {
        c.save(); c.setLineDash([6, 4]); c.strokeStyle = YEL; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x - CH.bw / 2 - 6, gy(18)); c.lineTo(x + CH.bw / 2 + 6, gy(18)); c.stroke(); c.restore();
      });
      T(c, l4, L('上限', 'limit'), x + CH.bw / 2 + 10, gy(18) - 14, YEL, 22, 'left');
      T(c, l4, '18 g', x + CH.bw / 2 + 10, gy(18) + 14, YEL, 22, 'left', true);
    }
    C3.caption(c, E(u, 8.6, 9.2), L('溶解度是固定的上限；溶解量是實際溶進去的量', 'Solubility is a fixed limit; dissolved amount is what actually dissolved'), YEL, 512);
  }

  /* ══════════════ 主畫面 ══════════════ */
  const TITLES = [
    ['加 15 g：全溶', 'Add 15 g: all dissolves'],
    ['加 36 g：剛好飽和', 'Add 36 g: just saturated'],
    ['加 50 g：剩 14 g', 'Add 50 g: 14 g left over'],
    ['水減半：上限變 18 g', 'Half the water: the limit becomes 18 g'],
    ['上限 vs 實際量', 'Limit vs actual amount']
  ];

  function draw(c, s) {
    const t = s.t, u = s.u, n = s.n;
    if (n === 5) { chart(c, s); C3.title(c, s.k, L(TITLES[4][0], TITLES[4][1])); return; }
    const S = plan(n, u);
    C3.backdrop(c, { bench: BENCH });

    /* 燒杯（換新杯：舊杯淡出、新杯淡入） */
    let rod = null;
    if (S.fresh < 1 && S.prev) {
      if (S.fresh < 0.5) beaker(c, S.prev, t, 1 - S.fresh * 2);
      else rod = beaker(c, S, t, S.fresh * 2 - 1);
    } else rod = beaker(c, S, t, 1);
    dish(c, S);

    /* 燒杯右側：新的一杯、水量、溫度、顏色示意 */
    const nw = n >= 2 ? E(u, 0.4, 0.8) * (1 - E(u, 2.6, 3.1)) : 0;
    if (nw > 0.02) W5.glow(c, COLX + 50, 236, 70, YEL, 0.25 * nw);
    T(c, nw, L('新的一杯', 'A fresh cup'), COLX, 206, YEL, 22, 'left', false, 175);
    const wNow = S.fresh < 0.5 && S.prev ? S.prev.water : S.water;
    const wa = S.prev && S.prev.water !== S.water ? Math.abs(S.fresh * 2 - 1) : 1;
    T(c, wa, wNow + L(' g 水', ' g water'), COLX, 238, TEAL, 24, 'left', false, 175);
    T(c, 1, '20°C', COLX, 268, WHITE, 22, 'left', true);
    T(c, 1, L('糖水顏色', 'Pink tint'), COLX, 398, DIM, 22, 'left', false, 135);
    T(c, 1, L('只是示意', 'is only a cue'), COLX, 424, DIM, 22, 'left', false, 135);
    if (rod && rod.stir) T(c, rod.a, L('攪拌', 'Stir'), BK.x - BK.w / 2 - 14, S.surf + 30, WHITE, 22, 'right', false, 120);

    /* 放大鏡（第 1～3 步；第 4 步開頭淡出）／對照板（第 4 步） */
    const la = n === 4 ? 1 - E(u, 0, 0.8) : S.loupeA;
    loupe(c, S, t, la);
    if (n === 4) halfPanel(c, S, E(u, 1.0, 1.8));
    const lab = [
      [L('放大看：水分子把糖分子拉走', 'Water pulls sugar away'), n === 1 ? E(u, 4.6, 5.2) * (1 - E(u, 7.9, 8.35)) : 0],
      [L('15 g 全溶：還有空位', 'All 15 g dissolved: room left'), n === 1 ? E(u, 8.4, 8.9) : 0],
      [L('糖分子一個個散進水中', 'Sugar spreads into the water'), n === 2 ? E(u, 4.8, 5.4) * (1 - E(u, 8.4, 8.8)) : 0],
      [L('36 g 全溶：沒有空位了', 'All 36 g dissolved: no room'), n === 2 ? E(u, 8.85, 9.3) : 0],
      [L('溶到上限 36 g 就停了', 'It stops at the 36 g limit'), n === 3 ? E(u, 4.8, 5.4) * (1 - E(u, 7.9, 8.35)) : 0]
    ];
    lab.forEach(([str, a]) => T(c, a, str, MC.x + 25, 88, WHITE, 22, 'center', false, 310));
    if (n === 3) multi(c, E(u, 8.4, 8.9), [[L('溶進去', 'In'), PINK], [' ＝ ', WHITE], [L('跑出來', 'out'), CORAL], [L('（一樣快）', ' (same rate)'), WHITE]], MC.x + 25, 88, 22, 310);

    /* 右下卡 */
    meterCard(c, S, n === 1 ? E(u, 0.4, 0.9) : 1, t);

    /* 沉底的糖 */
    if (S.sedA > 0.02) {
      const sed = S.g - S.lim;
      C3.withA(c, S.sedA, () => { c.save(); c.setLineDash([4, 4]); c.strokeStyle = CORAL; c.lineWidth = 2; c.beginPath(); c.ellipse(BK.x, BBOT - 14, 118, 22, 0, 0, TAU); c.stroke(); c.restore(); });
      T(c, S.sedA, L('沉底 ' + sed + ' g：不算溶解量', sed + ' g on the bottom: not dissolved'), BK.x, 502, CORAL, 22, 'center', false, 420);
    }

    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('sol', { canvas: 'cvs-sol', steps: STEPS, draw });
})();
