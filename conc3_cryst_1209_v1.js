/* ==================================================================
   conc3_cryst_1209_v1.js ｜ concerntration_3 tab4「結晶析出計算」步驟動畫（cvs-cryst，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3）、assets/chem_glass25d_1207_v1.js（ChemGlass）、
         conc3_sol_1209_v1.js（window.C3Sol：秤量皿 dishBody、皿內格位 dishSlots、玻璃棒 drawRod；沒有時不畫皿、不畫棒）、
         conc3_curve_1209_v1.js（window.C3Curve.curveVal：第 2 步上限線沿硝酸鉀曲線由 110 滑到 30；沒有時用直線內插）。
   資料（國中近似值，與 tab3 曲線、頁內 SOL_DATA.kno3 一致）：硝酸鉀 60°C 溶解度 110 g／100 g 水，20°C 溶解度 30 g／100 g 水，差 80 g。
     晶體 1 顆＝5 g（與 tab3 一致），橘紅色小方塊。
   另匯出 window.C3Cryst（晶體、杯底格位、加熱／冷卻板、冰塊）給動手做 conc3_lab_cryst_1209_v1.js 借用，兩邊畫法一致。
   版面：
     第 1～3 步：左＝加熱／冷卻板上的燒杯（中心 x 260、杯底前緣 y 420、寬 190、高 210；100 g 水 level 0.40），水面左邊標「100 g 水」，溫度計插在杯內右側、
       杯頂上方膠囊寫水溫；板子正下方寫「加熱板／冷卻（示意）」。
       右＝量條卡（520～945, 96～296）：0～120 g 量條，綠＝溶解、珊瑚＝析出、黃虛線＝上限（上方寫「上限 x g」）；
       卡下狀態膠囊（y 334）；底下說明框（520～945, 366～506）三行。
     第 4 步：兩杯並排（x 190／500，寬 170），左＝保留的 100 g 水（20°C、析出 80 g），右＝200 g 水（液面加倍）60→20°C；
       右側對照表（635～945, 96～420）：水量／60°C／20°C／析出 四列，最後一句「水量變 2 倍，析出也變 2 倍」。
     第 5 步：公式卡（上下分式，不用 LaTeX）＋代入 110、30＋100 g、200 g 兩例＋小晶體堆＋底部「看比例最快」。
   五步（steps [11,10,11,12,11]）：
     1 60°C：110 g 全溶——加熱板紅光、溫度計 60°C；秤量皿倒入 22 顆（110 g）垂直落下沉底，玻璃棒攪拌後逐顆溶掉；量條綠色長到 110＝上限。
     2 降到 20°C：上限剩 30 g——紅光熄、藍色冷光＋冰塊（示意）；溫度計 60→20°C；上限線沿曲線由 110 滑到 30；
       綠色 110 不變，超過上限的 30～110 段框成珊瑚虛線「超過 80 g」；杯中還沒有晶體。
     3 多出 80 g 變晶體——16 顆橘紅晶體在杯壁、杯底慢慢長出，杯壁的長好後沉到杯底堆起來；量條綠色縮到 30、珊瑚析出長到 80；「110 − 30 ＝ 80 g」。
     4 水加倍 200 g：析出 160 g——左杯移到左邊（保留 80 g 晶體），右杯 200 g 水先在 60°C（已溶 220 g）再冷到 20°C，長出 32 顆；
       對照表逐列出現：110／220、30／60、80／160；「水量變 2 倍，析出也變 2 倍」。
     5 速算公式——析出晶體重量＝（高溫溶解度 − 低溫溶解度）÷ 100 g 水 × 實際水量；代入 (110 − 30)/100 × 水量；
       100 g → 80 g、200 g → 160 g；「看比例最快：水量 ×2，析出 ×2」。
   【示意／簡化（黃區）】
     ① 1 顆晶體＝5 g（22 顆＝110 g、16 顆＝80 g、32 顆＝160 g）；溶解、降溫、結晶的時間都大幅縮短。
     ② 第 2 步為了讓學生先看「上限變小」，降溫時先不畫晶體，第 3 步才長出來（真實情況是一邊降溫一邊析出）。
     ③ 冷卻用「藍色冷光＋冰塊」示意（畫面寫「冷卻（示意）」），不是真實的實驗裝置；加熱板紅光同 tab3。
     ④ 第 4 步右杯 220 g 直接寫「已溶 220 g」，不再演一次倒 44 顆的過程。
     ⑤ 加入晶體後液面的微小上升、晶體析出後溶液體積的變化都省略。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random（W5.hash），格位與析出順序在載入時算好一次。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined' || typeof ChemGlass === 'undefined') return;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L;
  const E = (u, a, b) => ease(seg(u, a, b));
  const TEAL = '#4dd2ff', GREEN = '#33cc99', YEL = '#ffe066', CORAL = '#ff8040', DIM = '#a3b8b0', WHITE = '#f6f3ea', RED = '#ff4d4d';
  const STEPS = [11, 10, 11, 12, 11];
  const MINF = 22;
  const HOT = 110, COLD = 30, DIFF = HOT - COLD, GPC = 5;    /* g／100 g 水；1 顆＝5 g */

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

  /* ══════════════ 共用：晶體、格位、加熱／冷卻板、冰塊（也給動手做用） ══════════════ */
  function centerOrder(cnt) {
    const mid = (cnt - 1) / 2, idx = [];
    for (let j = 0; j < cnt; j++) idx.push(j);
    return idx.sort((a, b) => Math.abs(a - mid) - Math.abs(b - mid) || a - b);
  }
  /* 杯底晶體堆格位：rows 由下往上（每列中間先放）；相對 (0,0)＝杯底中心 */
  function pileSlots(rows, dx, dy) {
    const out = [];
    rows.forEach((cnt, r) => centerOrder(cnt).forEach(j => out.push({ x: (j - (cnt - 1) / 2) * dx + (r % 2 ? dx * 0.2 : 0), y: -4 - r * dy })));
    return out;
  }
  /* 硝酸鉀晶體（橘紅色小方塊，帶亮面） */
  function xtal(c, x, y, sc, seed, a, size) {
    if (sc <= 0.03 || a <= 0.02) return;
    const sz = (size || 12) * sc;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate((hash(seed * 5.3 + 2) - 0.5) * 0.9);
    c.fillStyle = '#b8441f'; c.fillRect(-sz / 2, -sz / 2, sz, sz);
    c.fillStyle = CORAL; c.fillRect(-sz / 2, -sz / 2, sz * 0.82, sz * 0.82);
    c.fillStyle = 'rgba(255,226,200,0.9)'; c.fillRect(-sz / 2 + 1, -sz / 2 + 1, sz * 0.34, sz * 0.3);
    c.restore();
  }
  function plateGlow(c, x, y, w, a, rgb) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a);
    const g = c.createRadialGradient(x, y, 4, x, y, w * 0.75);
    g.addColorStop(0, 'rgba(' + rgb + ',0.65)'); g.addColorStop(0.5, 'rgba(' + rgb + ',0.25)'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = g; c.beginPath(); c.ellipse(x, y, w * 0.75, w * 0.22, 0, 0, TAU); c.fill(); c.restore();
  }
  /* 冰塊（2.5D 小方塊）：(x,y)＝底面中心 */
  function ice(c, x, y, s, a, seed) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.translate(x, y); c.rotate((hash(seed * 3.1 + 1) - 0.5) * 0.25);
    const d = s * 0.3;
    c.fillStyle = 'rgba(214,240,255,0.55)'; c.strokeStyle = 'rgba(235,250,255,0.95)'; c.lineWidth = 1.5;
    c.beginPath(); c.moveTo(-s / 2, 0); c.lineTo(s / 2, 0); c.lineTo(s / 2, -s); c.lineTo(-s / 2, -s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(235,250,255,0.75)';
    c.beginPath(); c.moveTo(-s / 2, -s); c.lineTo(-s / 2 + d, -s - d * 0.7); c.lineTo(s / 2 + d, -s - d * 0.7); c.lineTo(s / 2, -s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(160,215,240,0.6)';
    c.beginPath(); c.moveTo(s / 2, 0); c.lineTo(s / 2 + d, -d * 0.7); c.lineTo(s / 2 + d, -s - d * 0.7); c.lineTo(s / 2, -s); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.8)'; c.fillRect(-s / 2 + 3, -s + 3, s * 0.3, 3);
    c.restore();
  }
  /* 加熱／冷卻板：x 中心、y＝杯底前緣（板面在 y-6）、w 板寬；hot、cold 0..1；label 寫在板子右側 */
  function plate(c, o) {
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const x = o.x, w = o.w, y = o.y - 6, t = o.t || 0;
    c.save(); c.globalAlpha *= Math.min(1, a);
    c.fillStyle = '#2c3f3a'; W5.rr(c, x - w / 2, y, w, 30, 6); c.fill();
    c.strokeStyle = 'rgba(214,236,230,0.35)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = '#1c2d28'; W5.rr(c, x - w / 2 + 10, y + 30, w - 20, 8, 3); c.fill();
    c.restore();
    const hot = (o.hot || 0) * (0.85 + 0.15 * Math.sin(t * 4)), cold = (o.cold || 0) * (0.88 + 0.12 * Math.sin(t * 2.6 + 1));
    plateGlow(c, x, y + 2, (o.bw || w) * 1.05, a * hot, '255,77,77');
    plateGlow(c, x, y + 2, (o.bw || w) * 1.05, a * cold, '77,190,255');
    if (hot > 0.02) C3.withA(c, a * hot, () => { c.strokeStyle = 'rgba(255,90,70,0.95)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2 + 14, y + 2); c.lineTo(x + w / 2 - 14, y + 2); c.stroke(); });
    if (cold > 0.02) C3.withA(c, a * cold, () => { c.strokeStyle = 'rgba(120,215,255,0.95)'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2 + 14, y + 2); c.lineTo(x + w / 2 - 14, y + 2); c.stroke(); });
    const hl = 1 - clamp01(o.cold || 0);
    /* 板子的名稱寫在板子正下方（寫在板面上會被燒杯底與光暈蓋住） */
    if (o.label !== false) {
      const ly = o.labelY || (y + 62);
      T(c, a * hl, L('加熱板', 'Hot plate'), x, ly, DIM, 22, 'center', false, o.lw || 220);
      T(c, a * (1 - hl), L('冷卻（示意）', 'Cooling (sketch)'), x, ly, TEAL, 22, 'center', false, o.lw || 220);
    }
  }
  /* 板面兩側的冰塊：bx0、bx1＝燒杯左右緣 */
  function icePair(c, x, y, bx0, bx1, w, a) {
    if (a <= 0.02) return;
    const py = y - 6, room = Math.min(bx0 - (x - w / 2), (x + w / 2) - bx1), s = Math.max(16, Math.min(28, room - 12));
    const lx = (x - w / 2 + bx0) / 2, rx = (bx1 + x + w / 2) / 2;
    [[lx, 0], [rx, 1]].forEach(([cx, k], i) => {
      ice(c, cx - 2, py + 2, s, a * clamp01(a * 3 - i * 0.4), 3 + k * 5);
      ice(c, cx + 3, py + 2 - s - 2, s * 0.82, a * clamp01(a * 3 - 1 - i * 0.4), 7 + k * 5);
    });
  }
  window.C3Cryst = { HOT, COLD, DIFF, GPC, centerOrder, pileSlots, xtal, plate, icePair, plateGlow };

  /* ══════════════ 燒杯幾何 ══════════════ */
  const BY = 420;                                   /* 杯底前緣（板面上） */
  const LV100 = 0.40, LV200 = 0.80;
  function geo(x, w, h, lv) {
    const ry = w * 0.13, bot = BY - ry, top = bot - h;
    return { x, w, h, ry, bot, top, x0: x - w / 2, x1: x + w / 2, surf: bot - 4 - (h - 14) * lv, lip: top - ry - 20 };
  }
  /* 溫度計：插在杯內右側（先畫，杯中的水蓋在它前面） */
  function thermo(c, g, Tc, a) {
    const tx = g.x + g.w * 0.28, topY = g.top - 58, bulbY = g.bot - 50, h = bulbY - topY + 16;
    C3.thermo(c, tx, topY, h, { a, frac: Tc / 100, col: Tc > 40 ? RED : C3.mixHex(TEAL, RED, clamp01((Tc - 20) / 20)) });
    return { tx, topY };
  }
  const waterCol = cold => {
    const A = [175, 208, 236], B = [140, 205, 240];
    return A.map((v, i) => Math.round(lerp(v, B[i], clamp01(cold)))).join(',');
  };
  /* 上限（g／100 g 水）隨水溫：沿硝酸鉀曲線；沒有 C3Curve 時直線內插 */
  const limAt = Tc => (window.C3Curve && window.C3Curve.curveVal) ? window.C3Curve.curveVal('kno3', Tc) : lerp(COLD, HOT, (Tc - 20) / 40);

  /* ══════════════ 第 1 步：倒入 22 顆並溶解 ══════════════ */
  const K = window.C3Sol || null;
  const N1 = 22, XS = 12;
  const P1 = pileSlots([7, 6, 5, 3, 1], 14, 10);
  const D1 = K ? K.dishSlots([8, 7, 5, 2], 8, 4.6) : P1.map((p, i) => ({ x: -50 + (i % 8 - 3.5) * 8, y: 11 - Math.floor(i / 8) * 5 }));
  const DISH = { in0: 1.1, in1: 1.6, t0: 1.6, t1: 1.9, r0: 1.8, r1: 3.3, o0: 3.6, o1: 4.1 };
  const DIS = [4.8, 7.4];
  const GRAV = 1900, VSINK = 210;
  const relT = j => lerp(DISH.r0, DISH.r1, j / (N1 - 1));
  function fallPos(g, j, u) {
    const tt = u - relT(j); if (tt < 0) return null;
    const ta = Math.sqrt(2 * (g.surf - g.lip) / GRAV), sl = P1[j], sx = g.x + sl.x, sy = g.bot + sl.y, jit = (hash(j * 3.7 + 9) - 0.5) * 10, px = g.x + 2;
    if (tt < ta) return { x: px + jit, y: g.lip + 0.5 * GRAV * tt * tt, landed: false };
    const y = Math.min(sy, g.surf + (tt - ta) * VSINK), q = clamp01((y - g.surf) / Math.max(1, sy - g.surf));
    return { x: lerp(px + jit, sx, ease(q)), y, landed: y >= sy - 0.01 };
  }
  /* 溶解：上層先溶（倒序），每顆 0.5 秒縮小到 0 */
  const disK = j => (N1 - 1 - j) * (DIS[1] - DIS[0] - 0.5) / (N1 - 1);
  const xScale1 = (j, u) => 1 - seg(u, DIS[0] + disK(j), DIS[0] + disK(j) + 0.5);
  const dissolved1 = u => { let s = 0; for (let j = 0; j < N1; j++) s += 1 - xScale1(j, u); return s * GPC; };
  /* 皿內晶體：倒出的順序＝皿口（右邊）先出 */
  const RANK1 = (function () {
    const ids = []; for (let i = 0; i < N1; i++) ids.push(i);
    ids.sort((a, b) => (D1[b].x - D1[b].y * 0.6) - (D1[a].x - D1[a].y * 0.6));
    const r = new Array(N1); ids.forEach((id, k) => { r[id] = k; }); return r;
  })();
  const rodPos = (g, u) => {
    const sw = Math.sin((u - 4.3) * 5.2) * 26;
    return { tip: { x: g.x - 26 + sw, y: g.bot - 16 }, top: { x: g.x - 92 + sw * 0.35, y: g.top - 48 } };
  };

  /* ══════════════ 第 3、4 步：析出（杯壁／杯底長出 → 沉到杯底堆起） ══════════════ */
  function makeNuc(N, rows, dx, dy, t0, dt, seed) {
    const slots = pileSlots(rows, dx, dy), list = [];
    for (let j = 0; j < N; j++) {
      const wall = hash(j * 1.71 + seed) < 0.45;
      const tn = t0 + j * dt + (hash(j * 2.9 + seed) - 0.5) * dt * 0.6;
      const hy = 0.15 + 0.6 * hash(j * 3.13 + seed + 2), side = hash(j * 0.77 + seed + 5) < 0.5 ? -1 : 1;
      const fall = 1.3;
      list.push({ j, wall, tn, hy, side, arr: wall ? tn + 0.7 + 0.4 + fall : tn, fall });
    }
    /* 依「到達杯底的時間」分配格位：先到的放下層，不會有晶體懸在空格上 */
    const ord = list.slice().sort((a, b) => a.arr - b.arr);
    ord.forEach((it, k) => { it.slot = slots[k]; });
    return list;
  }
  const NUC16 = makeNuc(16, [6, 5, 3, 2], 15, 11, 0.9, 0.36, 11);
  const NUC32 = makeNuc(32, [9, 8, 7, 5, 3], 15, 11, 4.4, 0.13, 29);
  /* 一顆析出晶體在時間 u 的位置與大小 */
  function nucPos(g, it, u) {
    const gr = clamp01((u - it.tn) / 0.7);
    if (gr <= 0) return null;
    const sx = g.x + it.slot.x, sy = g.bot + it.slot.y;
    if (!it.wall) return { x: sx, y: sy, sc: gr, gr };
    const wx = it.side < 0 ? g.x0 + 8 : g.x1 - 8, wy = lerp(g.surf + 16, g.bot - 36, it.hy);
    const q = clamp01((u - (it.tn + 1.1)) / it.fall);
    if (q <= 0) return { x: wx, y: wy, sc: gr, gr };
    const qq = q * q * (1.6 - 0.6 * q);
    return { x: lerp(wx, sx, ease(q)), y: lerp(wy, sy, qq), sc: 1, gr: 1 };
  }
  const grownG = (list, u) => list.reduce((s, it) => s + clamp01((u - it.tn) / 0.7), 0) * GPC;
  function drawNuc(c, g, list, u, size) {
    list.forEach(it => { const p = nucPos(g, it, u); if (p) xtal(c, p.x, p.y, p.sc, it.j + 70, 1, size || XS); });
  }
  /* 析出瞬間的閃光（杯內，長出來的那一刻） */
  function nucSpark(c, g, list, u) {
    list.forEach(it => {
      const k = seg(u, it.tn, it.tn + 0.6); if (k <= 0 || k >= 1) return;
      const p = nucPos(g, it, u); if (!p) return;
      W5.glow(c, p.x, p.y, 16, CORAL, 0.5 * Math.sin(Math.PI * k));
    });
  }

  /* ══════════════ 燒杯場景（板子＋溫度計＋燒杯＋杯內） ══════════════ */
  function scene(c, g, o) {
    const a = o.a == null ? 1 : o.a; if (a <= 0.02) return;
    const pw = o.pw || g.w + 110;
    plate(c, { x: g.x, y: BY, w: pw, bw: g.w, hot: o.hot, cold: o.cold, t: o.t, a, lw: o.plw, label: o.plabel });
    icePair(c, g.x, BY, g.x0, g.x1, pw, a * (o.ice || 0));
    const th = thermo(c, g, o.Tc, a);
    ChemGlass.beaker(c, {
      x: g.x, y: BY, w: g.w, h: g.h, level: o.lv, col: waterCol(o.cold || 0), colA: 0.4, a, t: o.t,
      inner: cc => { if (o.inner) o.inner(cc); }
    });
    if (o.after) o.after(c);
    /* 水面左邊標水量 */
    if (o.wlab) {
      C3.withA(c, a, () => { c.setLineDash([5, 4]); c.strokeStyle = 'rgba(51,204,153,0.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(g.x0 - 4, g.surf); c.lineTo(g.x0 - 22, g.surf); c.stroke(); });
      T(c, a, o.wlab, g.x0 - 28, g.surf, GREEN, 22, 'right', false, g.x0 - 36);
    }
    /* 水溫膠囊（溫度計頂上方） */
    P(c, a, Math.round(o.Tc) + '°C', th.tx, th.topY - 24, o.Tc > 40 ? CORAL : TEAL, 26, 'center', true);
    return th;
  }

  /* ══════════════ 右欄：量條卡（第 1～3 步） ══════════════ */
  const RX = 520, RW = 425, RCX = RX + RW / 2;
  const CARD = { y: 96, h: 200 };
  const BAR = { x: RX + 20, y: 180, w: RW - 40, h: 36, max: 120 };
  const bx = g => BAR.x + 3 + (Math.max(0, g) / BAR.max) * (BAR.w - 6);
  function meter(c, a, o) {
    if (a <= 0.02) return;
    C3.panel(c, RX, CARD.y, RW, CARD.h, { a, bg: 'rgba(11,26,21,0.9)', col: 'rgba(246,243,234,0.28)' });
    T(c, a, L('100 g 水裡的硝酸鉀', 'KNO₃ in 100 g of water'), RX + 20, CARD.y + 26, WHITE, 22, 'left', false, RW - 40);
    const dis = o.dis, out = o.out || 0, lim = o.lim;
    C3.withA(c, a, () => {
      c.save();
      c.fillStyle = 'rgba(11,26,21,0.95)'; W5.rr(c, BAR.x, BAR.y, BAR.w, BAR.h, BAR.h / 2); c.fill();
      const gw = bx(dis) - BAR.x - 3;
      if (gw > 1) { c.fillStyle = GREEN; W5.rr(c, BAR.x + 3, BAR.y + 3, gw, BAR.h - 6, (BAR.h - 6) / 2); c.fill(); }
      if (out > 0.3) {
        const x0 = bx(dis) + (gw > 1 ? 2 : 0), w = bx(dis + out) - bx(dis) - 2;
        if (w > 1) { c.fillStyle = CORAL; W5.rr(c, x0, BAR.y + 3, w, BAR.h - 6, Math.min(8, w / 2)); c.fill(); }
      }
      c.lineWidth = 1.8; c.strokeStyle = 'rgba(246,243,234,0.35)'; W5.rr(c, BAR.x, BAR.y, BAR.w, BAR.h, BAR.h / 2); c.stroke();
      /* 超過上限（第 2 步）：珊瑚虛框 */
      if (o.over > 0.02 && dis > lim + 1) {
        c.save(); c.globalAlpha *= o.over; c.setLineDash([6, 4]); c.strokeStyle = CORAL; c.lineWidth = 3;
        c.fillStyle = 'rgba(255,128,64,0.22)'; W5.rr(c, bx(lim) + 2, BAR.y + 1, bx(dis) - bx(lim) - 1, BAR.h - 2, 8); c.fill(); c.stroke(); c.restore();
      }
      /* 上限線 */
      if (o.limGlow > 0.02) W5.glow(c, bx(lim), BAR.y + BAR.h / 2, 44, YEL, 0.6 * o.limGlow);
      c.setLineDash([5, 4]); c.strokeStyle = YEL; c.lineWidth = 3;
      c.beginPath(); c.moveTo(bx(lim), BAR.y - 8); c.lineTo(bx(lim), BAR.y + BAR.h + 8); c.stroke();
      c.restore();
    });
    /* 上限文字（跟著線走，夾在卡片內） */
    { const str = L('上限 ', 'Limit ') + Math.round(lim) + ' g', w = W5.tw(c, str, 22);
      const x = Math.max(RX + 20 + w / 2, Math.min(RX + RW - 20 - w / 2, bx(lim)));
      T(c, a, str, x, BAR.y - 22, YEL, 22, 'center'); }
    /* 刻度 */
    [0, 30, 60, 90, 120].forEach(v => T(c, a * 0.95, String(v), bx(v), BAR.y + BAR.h + 22, DIM, 22, 'center', true));
    /* 讀數 */
    const ry = CARD.y + CARD.h - 26;
    const lw = T(c, a, L('溶解', 'Dissolved'), RX + 20, ry, GREEN, 22, 'left');
    T(c, a, Math.round(dis) + ' g', RX + 20 + lw + 10, ry, GREEN, 24, 'left', true);
    if (o.outA > 0.02) {
      const vw = W5.tw(c, Math.round(out) + ' g', 24, true);
      T(c, a * o.outA, Math.round(out) + ' g', RX + RW - 20, ry, CORAL, 24, 'right', true);
      T(c, a * o.outA, L('析出', 'Crystals'), RX + RW - 30 - vw, ry, CORAL, 22, 'right');
    }
    if (o.overA > 0.02) T(c, a * o.overA, L('超過 ', 'Over by ') + Math.round(dis - lim) + ' g', RX + RW - 20, ry, CORAL, 24, 'right');
  }
  function status(c, a, str, col) { P(c, a, str, RCX, 334, col, 22, 'center', false, RW); }
  /* 說明框：三行 [文字, 顏色, 字級, 透明度, mono] */
  function notes(c, a, lines) {
    if (a <= 0.02) return;
    C3.panel(c, RX, 366, RW, 140, { a, bg: 'rgba(11,26,21,0.85)', col: 'rgba(255,224,102,0.45)' });
    lines.forEach((ln, i) => { if (ln) T(c, a * (ln[3] == null ? 1 : ln[3]), ln[0], RCX, 396 + i * 40, ln[1], ln[2] || 24, 'center', !!ln[4], RW - 30); });
  }

  /* ══════════════ 第 4 步：對照表 ══════════════ */
  const TB = { x: 635, y: 96, w: 310, h: 324 };
  const TC = { lab: TB.x + 14, c1: TB.x + 160, c2: TB.x + 255 };
  function table(c, u, a) {
    if (a <= 0.02) return;
    C3.panel(c, TB.x, TB.y, TB.w, TB.h, { a, bg: 'rgba(11,26,21,0.9)', col: 'rgba(246,243,234,0.28)' });
    const rows = [
      { y: TB.y + 34, lab: L('水量', 'Water'), v: ['100 g', '200 g'], col: [WHITE, WHITE], labCol: DIM, at: [0.9, 1.3] },
      { y: TB.y + 90, lab: L('60°C 溶', '60 °C'), v: ['110 g', '220 g'], col: [CORAL, CORAL], labCol: CORAL, at: [1.6, 2.0] },
      { y: TB.y + 146, lab: L('20°C 溶', '20 °C'), v: ['30 g', '60 g'], col: [TEAL, TEAL], labCol: TEAL, at: [5.8, 6.2] },
      { y: TB.y + 202, lab: L('析出', 'Crystals'), v: ['80 g', '160 g'], col: [CORAL, CORAL], labCol: CORAL, at: [9.4, 9.8] }
    ];
    rows.forEach((r, i) => {
      const ra = a * E(u, r.at[0] - 0.4, r.at[0]);
      if (ra <= 0.02) return;
      T(c, ra, r.lab, TC.lab, r.y, r.labCol, 22, 'left', false, TC.c1 - 46 - TC.lab);
      T(c, ra, r.v[0], TC.c1, r.y, r.col[0], i === 3 ? 26 : 24, 'center', true);
      T(c, a * E(u, r.at[1] - 0.4, r.at[1]), r.v[1], TC.c2, r.y, r.col[1], i === 3 ? 26 : 24, 'center', true);
      if (i < 3) C3.withA(c, ra * 0.5, () => { c.strokeStyle = 'rgba(246,243,234,0.25)'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(TB.x + 12, r.y + 28); c.lineTo(TB.x + TB.w - 12, r.y + 28); c.stroke(); });
    });
    /* 水量列、析出列的右欄（×2 的兩格）框黃色 */
    const ka = a * E(u, 10.0, 10.5);
    if (ka > 0.02) [TB.y + 34, TB.y + 202].forEach(y => C3.withA(c, ka, () => {
      W5.glow(c, TC.c2, y, 50, YEL, 0.25);
      c.strokeStyle = YEL; c.lineWidth = 2.4; W5.rr(c, TC.c2 - 44, y - 21, 88, 42, 10); c.stroke();
    }));
    const fa = a * E(u, 10.4, 11.0);
    T(c, fa, L('水量變 2 倍，', 'Water × 2,'), TB.x + TB.w / 2, TB.y + 254, YEL, 24, 'center', false, TB.w - 24);
    T(c, fa, L('析出也變 2 倍', 'crystals × 2'), TB.x + TB.w / 2, TB.y + 290, YEL, 24, 'center', false, TB.w - 24);
  }

  /* ══════════════ 第 5 步：公式（上下分式） ══════════════ */
  /* items：{t, col, mono} 或 {num, den, col, ncol, dcol}；整列置中，太寬就一起縮字（不低於 22px） */
  function fracRow(c, a, items, x, y, size, maxW, align) {
    if (a <= 0.02) return;
    const wOf = (it, s) => it.num != null ? Math.max(W5.tw(c, it.num, s, !!it.mono), W5.tw(c, it.den, s, !!it.mono)) + 20 : W5.tw(c, it.t, s, !!it.mono);
    const GAP = 10;
    const meas = s => items.reduce((w, it) => w + wOf(it, s), 0) + GAP * (items.length - 1);
    let sz = size; while (sz > MINF && meas(sz) > maxW) sz -= 0.5;
    let x0 = align === 'left' ? x : x - meas(sz) / 2;
    items.forEach(it => {
      const w = wOf(it, sz);
      if (it.num != null) {
        T(c, a, it.num, x0 + w / 2, y - sz * 0.82, it.ncol || it.col || WHITE, sz, 'center', !!it.mono);
        T(c, a, it.den, x0 + w / 2, y + sz * 0.86, it.dcol || it.col || WHITE, sz, 'center', !!it.mono);
        C3.withA(c, a, () => { c.strokeStyle = WHITE; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0 + 4, y); c.lineTo(x0 + w - 4, y); c.stroke(); });
      } else T(c, a, it.t, x0, y, it.col || WHITE, sz, 'left', !!it.mono);
      x0 += w + GAP;
    });
  }
  const P16 = pileSlots([6, 5, 3, 2], 12, 9), P32 = pileSlots([9, 8, 7, 5, 3], 12, 9);
  function miniPile(c, a, x, y, slots, n) {
    if (a <= 0.02) return;
    C3.withA(c, a, () => {
      c.fillStyle = 'rgba(210,228,236,0.16)'; c.strokeStyle = 'rgba(226,242,248,0.6)'; c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(x, y + 4, 70, 10, 0, 0, TAU); c.fill(); c.stroke();
    });
    for (let j = 0; j < n; j++) xtal(c, x + slots[j].x, y + slots[j].y, 1, j + 300, a, 10);
  }
  function formula(c, u) {
    const ca = E(u, 0.3, 1.0);
    C3.panel(c, 40, 92, 880, 146, { a: ca, bg: 'rgba(11,26,21,0.9)', col: 'rgba(255,224,102,0.6)' });
    T(c, ca, L('速算公式', 'Quick formula'), 62, 114, DIM, 22, 'left');
    fracRow(c, E(u, 1.0, 1.8), [
      { t: L('析出晶體重量 ＝', 'Crystals (g) ='), col: YEL },
      { num: L('( 高溫溶解度 − 低溫溶解度 )', '( hot solubility − cold solubility )'), den: L('100 g 水', '100 g water'), ncol: WHITE, dcol: TEAL },
      { t: L('× 實際水量', '× water used'), col: GREEN }
    ], 480, 176, 26, 840);
    fracRow(c, E(u, 3.0, 3.8), [
      { t: L('代入硝酸鉀：', 'For KNO₃:'), col: DIM },
      { num: '( 110 − 30 )', den: '100', mono: true, ncol: WHITE, dcol: TEAL },
      { t: L('× 水量', '× water'), col: GREEN }
    ], 480, 290, 26, 840);
    const ex = (y, at, wg, res, slots, n) => {
      const ea = E(u, at, at + 0.7);
      fracRow(c, ea, [
        { t: wg + L(' g 水：', ' g water:'), col: GREEN },
        { num: '80', den: '100', mono: true, ncol: YEL, dcol: TEAL },
        { t: '× ' + wg + ' ＝', mono: true, col: WHITE },
        { t: res + ' g', mono: true, col: CORAL }
      ], 110, y, 26, 560, 'left');
      miniPile(c, E(u, at + 0.6, at + 1.2), 740, y + 22, slots, n);
      T(c, E(u, at + 0.9, at + 1.4), n + L(' 顆', ' grains'), 830, y + 6, DIM, 22, 'left', false, 110);
    };
    ex(370, 4.6, 100, 80, P16, 16);
    ex(446, 6.6, 200, 160, P32, 32);
    P(c, E(u, 8.6, 9.3), L('看比例最快：水量 ×2，析出 ×2', 'Fastest: water × 2 → crystals × 2'), 480, 512, YEL, 24, 'center', false, 880);
  }

  /* ══════════════ 主畫面 ══════════════ */
  const TITLES = [
    ['60°C：100 g 水溶 110 g 硝酸鉀', '60 °C: 110 g KNO₃ dissolves in 100 g water'],
    ['降到 20°C：上限只剩 30 g', 'Cooled to 20 °C: the limit is only 30 g'],
    ['多出的 80 g 析出成晶體', 'The extra 80 g comes out as crystals'],
    ['水加倍：析出也加倍', 'Double the water, double the crystals'],
    ['結晶析出速算公式', 'Quick formula for crystals']
  ];
  const G1 = geo(260, 190, 210, LV100);
  const temp2 = u => lerp(60, 20, E(u, 1.4, 7.0));

  function draw(c, s) {
    const n = s.n, u = s.u, t = s.t;
    C3.backdrop(c, {});

    if (n <= 3) {
      const sa = n === 1 ? E(u, 0, 0.8) : 1;
      const Tc = n === 1 ? 60 : n === 2 ? temp2(u) : 20;
      const cold = n === 1 ? 0 : n === 2 ? E(u, 0.6, 1.8) : 1;
      const g = G1;
      const rod = n === 1 && K ? { a: E(u, 4.1, 4.5) * (1 - E(u, 7.6, 8.1)), ...rodPos(g, u) } : null;
      scene(c, g, {
        a: sa, Tc, lv: LV100, hot: 1 - cold, cold, ice: n === 2 ? E(u, 1.0, 2.2) : n === 3 ? 1 : 0, t, wlab: L('100 g 水', '100 g water'),
        inner: cc => {
          if (n === 1) {
            for (let j = 0; j < N1; j++) { const f = fallPos(g, j, u); if (f) xtal(cc, f.x, f.y, f.landed ? xScale1(j, u) : 1, j + 7, 1, XS); }
            const dg = seg(u, DIS[0], DIS[1]);
            if (dg > 0 && dg < 1) W5.glow(cc, g.x, g.bot - 12, 60, '#ffffff', 0.12 * Math.sin(Math.PI * dg));
            if (rod) K.drawRod(cc, { a: rod.a, tip: rod.tip, top: rod.top });
          }
          if (n === 3) { drawNuc(cc, g, NUC16, u); nucSpark(cc, g, NUC16, u); }
        },
        after: cc => {
          if (n !== 1) return;
          /* 杯口以上：空中的晶體、玻璃棒露出杯口的一段 */
          cc.save(); cc.beginPath(); cc.rect(0, 32, 960, g.top - 32); cc.clip();
          for (let j = 0; j < N1; j++) { const f = fallPos(g, j, u); if (f && f.y < g.top + 2) xtal(cc, f.x, f.y, 1, j + 7, 1, XS); }
          if (rod) K.drawRod(cc, { a: rod.a, tip: rod.tip, top: rod.top });
          cc.restore();
          /* 秤量皿 */
          const ain = E(u, DISH.in0, DISH.in1), aout = E(u, DISH.o0, DISH.o1), da = sa * ain * (1 - aout);
          if (da > 0.02 && K) {
            const ang = 0.62 * E(u, DISH.t0, DISH.t1) * (1 - E(u, DISH.o0, DISH.o0 + 0.45)), px = g.x + 2 - (1 - ain) * 120 - aout * 120;
            K.dishBody(cc, px, g.lip, ang, da, c2 => {
              for (let i = 0; i < N1; i++) { if (u >= relT(RANK1[i])) continue; const sl = D1[i]; xtal(c2, sl.x, sl.y, 0.75, i + 40, 1, 10); }
            });
          }
        }
      });
      if (n === 3) T(c, E(u, 9.0, 9.5), L('杯底：析出 80 g', 'Bottom: 80 g crystals'), g.x, 514, CORAL, 22, 'center', false, 300);

      /* 右欄 */
      const ma = n === 1 ? E(u, 0.5, 1.2) : 1;
      if (n === 1) {
        meter(c, ma, { dis: dissolved1(u), lim: HOT, limGlow: Math.sin(Math.PI * seg(u, 7.4, 8.6)) });
        status(c, E(u, 7.6, 8.1), L('110／110：剛好飽和', '110 / 110: just saturated'), YEL);
        notes(c, E(u, 8.2, 8.8), [
          [L('60°C 時 100 g 水', 'At 60 °C, 100 g of water'), WHITE, 24],
          [L('最多溶 110 g', 'holds at most 110 g'), YEL, 26],
          [L('22 顆 × 5 g ＝ 110 g', '22 grains × 5 g = 110 g'), DIM, 22]
        ]);
      }
      if (n === 2) {
        const lim = limAt(Tc);
        meter(c, ma, { dis: HOT, lim, limGlow: E(u, 1.2, 1.6) * (1 - E(u, 7.2, 7.8)), over: E(u, 1.6, 2.4), overA: E(u, 7.2, 7.7) });
        status(c, E(u, 7.4, 7.9), L('溶著 110 g，上限只剩 30 g', '110 g dissolved, limit only 30 g'), CORAL);
        notes(c, E(u, 7.8, 8.4), [
          [L('水變冷，胃口變小，', 'Colder water, smaller appetite:'), WHITE, 24],
          [L('只剩 30 g 的上限', 'the limit is now only 30 g'), TEAL, 26],
          [L('超過上限的部分要被擠出來', 'The extra must be pushed out'), CORAL, 22, E(u, 8.6, 9.2)]
        ]);
        T(c, E(u, 8.8, 9.4), L('杯中還沒有晶體', 'No crystals yet'), G1.x, 514, DIM, 22, 'center', false, 300);
      }
      if (n === 3) {
        const out = grownG(NUC16, u);
        meter(c, 1, { dis: HOT - out, out, lim: COLD, outA: E(u, 0.9, 1.4) });
        status(c, E(u, 8.6, 9.1), L('溶 30 g ＋ 析出 80 g ＝ 110 g', '30 g dissolved + 80 g crystals = 110 g'), WHITE);
        notes(c, E(u, 9.0, 9.6), [
          ['110 − 30 ＝ 80 g', YEL, 28, 1, true],
          [L('多出的 80 g 析出成晶體', '80 g comes out as crystals'), CORAL, 24],
          [L('16 顆 × 5 g ＝ 80 g', '16 grains × 5 g = 80 g'), DIM, 22]
        ]);
      }
    }

    if (n === 4) {
      const mv = E(u, 0, 1.0);
      const gl = geo(lerp(260, 190, mv), lerp(190, 170, mv), 210, LV100);
      scene(c, gl, { a: 1, Tc: 20, lv: LV100, hot: 0, cold: 1, ice: 1, t, pw: lerp(300, 250, mv), plabel: false,
        inner: cc => drawNuc(cc, gl, NUC16, 99) });
      T(c, 1, L('100 g 水', '100 g water'), gl.x, 482, DIM, 22, 'center', false, 220);
      T(c, E(u, 0.8, 1.3), L('析出 80 g', '80 g crystals'), gl.x, 514, CORAL, 24, 'center', false, 220);

      const ra = E(u, 0.8, 1.6), gr = geo(500, 170, 210, LV200);
      const Tr = lerp(60, 20, E(u, 2.4, 6.0)), cr = E(u, 2.0, 3.0);
      scene(c, gr, { a: ra, Tc: Tr, lv: LV200, hot: 1 - cr, cold: cr, ice: E(u, 2.4, 3.4), t, pw: 250, plabel: false,
        inner: cc => { drawNuc(cc, gr, NUC32, u); nucSpark(cc, gr, NUC32, u); } });
      T(c, ra, L('200 g 水', '200 g water'), gr.x, 482, DIM, 22, 'center', false, 220);
      T(c, ra * (1 - E(u, 3.6, 4.2)), L('已溶 220 g', '220 g dissolved'), gr.x, 514, CORAL, 22, 'center', false, 220);
      T(c, E(u, 9.4, 9.9), L('析出 160 g', '160 g crystals'), gr.x, 514, CORAL, 24, 'center', false, 220);
      table(c, u, E(u, 0.4, 1.0));
    }

    if (n === 5) formula(c, u);

    C3.title(c, s.k, L(TITLES[n - 1][0], TITLES[n - 1][1]));
  }

  W5.register('cryst', { canvas: 'cvs-cryst', steps: STEPS, draw });
})();
