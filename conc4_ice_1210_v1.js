/* ==================================================================
   conc4_ice_1210_v1.js ｜ concerntration_4 tab4「乾冰與白霧」步驟動畫（cvs-ice，960×540）
   依賴：work_5_kit_1103_v1.js（W5）、chem3_common_1203_v1.js（C3：背景、原子、CO₂、H₂O、放大鏡、面板、標題）、
         assets/chem_glass25d_1207_v1.js（ChemGlass：陰影、圓柱明暗；沒有時用本檔的簡易版）。本檔不改任何共用庫。
   五步（steps [13,15,16,16,14]）：
     1 冰塊和乾冰：兩個培養皿並排。左＝冰塊（0°C）慢慢熔化，皿底積一灘水（固→液）；
       右＝乾冰（−78.5°C，固態 CO₂）慢慢變小，皿裡沒有液體。
     2 昇華：放大鏡看乾冰表面——固態 CO₂ 分子（直線形 O=C=O）排列整齊；表面的分子吸收熱量，一顆顆直接飛散成氣體，
       不經過液態；CO₂ 氣體無色、看不見（主畫面只畫虛線箭頭表示「有氣體但看不見」）。
     3 水氣遇冷：放大鏡看乾冰旁的空氣——水蒸氣（H₂O 分子，看不見）碰到很冷的乾冰附近，聚成液態小水滴 → 看得見的白霧；
       CO₂ 分子照樣看不見。結論：白霧＝液態小水滴，不是 CO₂。
     4 白霧往下沉：培養皿放在架高的木台邊緣，白霧從皿緣溢出、越過台子前緣與側邊像瀑布往下流、在桌面散開；
       原因：冷、密度較大（冷的 CO₂ 與冷空氣帶著小水滴下沉）。
     5 乾冰的用途：保麗龍箱冷藏運送生鮮／冰淇淋（昇華後不留水）、舞台白霧；安全提醒：不可用手直接碰（凍傷）、不可密封在瓶中（脹破）。
   效能：白霧一律用預先畫好的柔邊圓 sprite（offscreen canvas，只建一次）＋ drawImage，每幀不建 gradient。
   【示意／簡化】
     ① 器材大小只取看得清楚；水、玻璃畫成淡藍只為了看得見。冰塊熔化、乾冰變小的速度大幅加快。
     ② 放大鏡中的分子為平面示意，大小、間距、數量不按比例；固態 CO₂ 畫成整齊的人字形排列（真實晶體為立方排列的投影示意）；
       一個小水滴實際含有非常多個水分子，這裡只畫 5 個。
     ③ 第 1～3 步主畫面的乾冰旁畫淡淡的白霧（真實情形也會有），第 3 步才說明它是什麼。
     ④ 第 4 步的木台、白霧量、流速是示意；真實白霧量和室溫、濕度有關（乾冰丟進溫水裡霧會多很多），這裡不表現。
     ⑤ 第 5 步保麗龍箱、舞台為示意圖，不畫人物、不畫手；安全提醒以圖示＋文字表示。
   draw 為時間純函式（只看 s.n／s.u／s.t／s.k）；無 Math.random、無 Date.now（亂數用 W5.hash）；不開自己的 requestAnimationFrame。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || typeof C3 === 'undefined') return;
  const G = window.ChemGlass || null;
  const ease = W5.ease, lerp = W5.lerp, clamp01 = W5.clamp01, seg = W5.seg, hash = W5.hash, TAU = Math.PI * 2;
  const L = C3.L;
  const E = (u, a, b) => ease(seg(u, a, b));
  const frac = v => v - Math.floor(v);
  const WHITE = '#f6f3ea', YEL = '#ffe066', TEAL = '#4dd2ff', CORAL = '#ff8040', DIM = '#a3b8b0', GOOD = '#33cc99';
  const PINK = '#f472b6';
  const INK = '#0b1a15';
  const STEPS = [13, 15, 16, 16, 14];
  const TITLES = [
    ['冰塊和乾冰', 'Ice vs dry ice'],
    ['昇華：固體直接變成氣體', 'Sublimation: solid straight to gas'],
    ['水氣遇冷：白霧是小水滴', 'Water vapor cools: mist is droplets'],
    ['白霧往下沉', 'The mist sinks'],
    ['乾冰的用途', 'Uses of dry ice']
  ];
  const MINF = 22;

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
  /* 指示線：細線＋端點圓點 */
  function ptr(c, a, x0, y0, x1, y1, col) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= Math.min(1, a); c.lineCap = 'round';
    c.strokeStyle = INK; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.strokeStyle = col; c.lineWidth = 2.2; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    c.fillStyle = col; c.beginPath(); c.arc(x1, y1, 4, 0, TAU); c.fill();
    c.restore();
  }
  function ell(c, x, y, rx, ry, a0, a1) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1); }
  function shadow(c, x, y, w, a) {
    if (G && G.shadow) { G.shadow(c, x, y, w, a); return; }
    c.save(); c.fillStyle = 'rgba(0,10,6,' + 0.3 * a + ')'; ell(c, x, y, w / 2, 7); c.fill(); c.restore();
  }
  /* 三角波折返：v 在 [lo,hi] 之間來回 */
  function refl(v, lo, hi) { const Lr = hi - lo, m = (((v - lo) % (2 * Lr)) + 2 * Lr) % (2 * Lr); return lo + (m < Lr ? m : 2 * Lr - m); }
  /* 圓角多邊形 */
  function roundPoly(c, pts, r) {
    const n = pts.length;
    c.beginPath();
    const m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2];
    c.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; c.arcTo(p[0], p[1], q[0], q[1], r); }
    c.closePath();
  }

  /* ══════════════ 白霧 sprite（只建一次；之後每幀 drawImage） ══════════════ */
  let SPR = null;
  function sprites() {
    if (SPR) return SPR;
    const mk = (rgb, core) => {
      const cv = document.createElement('canvas'); cv.width = cv.height = 128;
      const x = cv.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (let i = 0; i <= 10; i++) { const r = i / 10; g.addColorStop(r, 'rgba(' + rgb + ',' + (core * Math.exp(-r * r * 4.2) * (1 - r * r * r)).toFixed(4) + ')'); }
      x.fillStyle = g; x.fillRect(0, 0, 128, 128);
      return cv;
    };
    SPR = { w: mk('246,249,251', 1), s: mk('176,198,210', 1), b: mk('214,232,244', 1) };
    return SPR;
  }
  /* 白霧先畫進 1/3 解析度的暫存畫布，再放大貼回（雙線性放大＝柔和連成一片；不用 ctx.filter，iPad 也能跑） */
  let MB = null;
  function mistLayer(c, fn) {
    if (!MB) { MB = document.createElement('canvas'); MB.width = 320; MB.height = 180; }
    const b = MB.getContext('2d');
    b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.clearRect(0, 0, 320, 180);
    b.setTransform(1 / 3, 0, 0, 1 / 3, 0, 0);
    fn(b);
    c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(MB, 0, 0, 960, 540); c.restore();
  }
  function puff(c, x, y, r, a, kind) {
    if (a <= 0.004 || r <= 0.5) return;
    const S = sprites()[kind || 'w'];
    const g0 = c.globalAlpha;
    c.globalAlpha = g0 * Math.min(1, a);
    c.drawImage(S, x - r, y - r, r * 2, r * 2);
    c.globalAlpha = g0;
  }

  /* ══════════════ 培養皿（玻璃，2.5D） ══════════════
     D = { x 中心, floor 皿底中心 y, rx, ry, H 皿壁高 } */
  function dishGeo(x, bench, rx) { const ry = rx * 0.24; return { x, rx, ry, H: Math.round(rx * 0.15), floor: bench - ry - 3, bench }; }
  function dishBack(c, D, a) {
    c.save(); c.globalAlpha *= a == null ? 1 : a;
    shadow(c, D.x, D.bench - 2, D.rx * 2.5, 0.9);
    const top = D.floor - D.H;
    /* 皿底（厚玻璃）＋後壁 */
    c.fillStyle = 'rgba(190,230,245,0.14)'; ell(c, D.x, D.floor, D.rx, D.ry); c.fill();
    c.fillStyle = 'rgba(190,230,245,0.08)';
    c.beginPath(); c.ellipse(D.x, top, D.rx, D.ry, 0, Math.PI, TAU); c.lineTo(D.x + D.rx, D.floor); c.ellipse(D.x, D.floor, D.rx, D.ry, 0, 0, Math.PI, true); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(214,240,250,0.45)'; c.lineWidth = 1.6; ell(c, D.x, top, D.rx, D.ry, Math.PI, TAU); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.25)'; c.lineWidth = 1.2; ell(c, D.x, D.floor, D.rx - 4, D.ry - 2, Math.PI, TAU); c.stroke();
    c.restore();
  }
  function dishFront(c, D, a) {
    c.save(); c.globalAlpha *= a == null ? 1 : a;
    const top = D.floor - D.H;
    /* 前壁（淡玻璃）*/
    c.fillStyle = 'rgba(190,230,245,0.10)';
    c.beginPath(); c.ellipse(D.x, top, D.rx, D.ry, 0, 0, Math.PI); c.lineTo(D.x - D.rx, D.floor + 2); c.ellipse(D.x, D.floor + 2, D.rx, D.ry, 0, Math.PI, 0, true); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(214,240,250,0.9)'; c.lineWidth = 2.4; c.lineCap = 'round';
    ell(c, D.x, D.floor + 2, D.rx, D.ry, 0, Math.PI); c.stroke();
    c.beginPath(); c.moveTo(D.x - D.rx, top); c.lineTo(D.x - D.rx, D.floor + 2); c.moveTo(D.x + D.rx, top); c.lineTo(D.x + D.rx, D.floor + 2); c.stroke();
    c.lineWidth = 3; ell(c, D.x, top, D.rx, D.ry, 0, Math.PI); c.stroke();
    c.strokeStyle = 'rgba(214,240,250,0.6)'; c.lineWidth = 1.4; ell(c, D.x, top, D.rx - 3, D.ry - 1.5, 0, Math.PI); c.stroke();
    /* 反光 */
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 3;
    ell(c, D.x, top + D.H * 0.55, D.rx - 6, D.ry, Math.PI * 0.62, Math.PI * 0.82); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.3)'; c.lineWidth = 2;
    ell(c, D.x, top + D.H * 0.5, D.rx - 6, D.ry, Math.PI * 0.12, Math.PI * 0.22); c.stroke();
    c.restore();
  }

  /* ══════════════ 方塊（冰塊／乾冰塊）2.5D ══════════════
     (x, y)＝前下緣中心；w 寬、h 高；r 圓角；kind 'ice'｜'dry' */
  function block(c, x, y, w, h, r, kind, seed) {
    const dx = w * 0.42, dy = -w * 0.26, x0 = x - w / 2, x1 = x + w / 2, yt = y - h;
    const sil = [[x0, y], [x1, y], [x1 + dx, y + dy], [x1 + dx, yt + dy], [x0 + dx, yt + dy], [x0, yt]];
    const topF = [[x0, yt], [x1, yt], [x1 + dx, yt + dy], [x0 + dx, yt + dy]];
    const side = [[x1, y], [x1 + dx, y + dy], [x1 + dx, yt + dy], [x1, yt]];
    const poly = pts => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
    const rr = Math.min(r, w * 0.24, h * 0.34), soft = clamp01((rr - 3) / 10);   /* soft：熔化後邊角變圓、稜線變淡 */
    const ice = kind === 'ice';
    c.save(); c.lineJoin = 'round';
    roundPoly(c, sil, rr); c.save(); c.clip();
    /* 前面 */
    const gf = c.createLinearGradient(x0, yt, x1, y);
    if (ice) { gf.addColorStop(0, 'rgba(225,245,255,0.6)'); gf.addColorStop(0.55, 'rgba(178,220,244,0.42)'); gf.addColorStop(1, 'rgba(150,200,230,0.55)'); }
    else { gf.addColorStop(0, '#f1f4f6'); gf.addColorStop(1, '#cdd6dc'); }
    c.fillStyle = gf; c.fillRect(x0 - 2, yt - 2, w + 4, h + 4);
    /* 側面、頂面 */
    c.fillStyle = ice ? 'rgba(140,192,222,0.55)' : '#b4c0c8'; poly(side); c.fill();
    c.fillStyle = ice ? 'rgba(236,249,255,0.72)' : '#fbfcfd'; poly(topF); c.fill();
    if (ice) {
      c.fillStyle = 'rgba(255,255,255,0.3)'; ell(c, x + dx * 0.2, y - h * 0.5 + dy * 0.2, w * 0.22, h * 0.24); c.fill();
      c.fillStyle = 'rgba(255,255,255,0.55)';
      for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x - w * 0.12 + hash(seed * 7 + i) * w * 0.3, y - h * 0.3 - hash(seed * 3 + i) * h * 0.4, 1.5, 0, TAU); c.fill(); }
      /* 濕亮反光 */
      c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 2.4; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0 + 5, yt + 6); c.lineTo(x0 + 5, y - h * 0.4); c.stroke();
    } else {
      c.fillStyle = 'rgba(150,165,175,0.55)';
      for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x0 + 4 + hash(seed * 5.1 + i) * (w - 8), yt + 4 + hash(seed * 2.3 + i * 1.7) * (h - 8), 1.1 + hash(i + seed) * 0.8, 0, TAU); c.fill(); }
      c.fillStyle = 'rgba(200,210,216,0.9)';
      for (let i = 0; i < 5; i++) { c.beginPath(); c.arc(x0 + dx * 0.3 + 6 + hash(seed * 9.7 + i) * (w - 8), yt + dy * (0.2 + 0.6 * hash(seed + i * 3.3)), 1.2, 0, TAU); c.fill(); }
    }
    /* 內稜線（熔化時變淡） */
    c.strokeStyle = ice ? 'rgba(245,252,255,' + (0.85 * (1 - soft)) + ')' : 'rgba(150,165,175,0.85)'; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(x0, yt); c.lineTo(x1, yt); c.lineTo(x1 + dx, yt + dy); c.moveTo(x1, yt); c.lineTo(x1, y); c.stroke();
    c.restore();
    roundPoly(c, sil, rr); c.strokeStyle = ice ? 'rgba(240,250,255,0.9)' : 'rgba(118,135,146,0.95)'; c.lineWidth = 1.6; c.stroke();
    c.restore();
  }

  /* 冰塊組（3 顆）＋水窪。m＝熔化進度 0～1 */
  const ICE = [{ dx: -52, dy: -6, w: 60, h: 52, s: 1 }, { dx: 40, dy: -2, w: 58, h: 50, s: 2 }, { dx: -8, dy: 14, w: 62, h: 54, s: 3 }];
  function iceSet(c, D, m, t) {
    const pud = Math.pow(clamp01(m), 0.7);
    if (pud > 0.01) {
      c.save();
      const rx = (D.rx - 6) * lerp(0.35, 1, pud), ry = (D.ry - 3) * lerp(0.35, 1, pud);
      c.fillStyle = 'rgba(140,200,235,' + (0.38 * Math.min(1, pud * 3)) + ')'; ell(c, D.x, D.floor + 1, rx, ry); c.fill();
      c.fillStyle = 'rgba(200,235,252,' + (0.25 * Math.min(1, pud * 3)) + ')'; ell(c, D.x - rx * 0.2, D.floor - 2, rx * 0.55, ry * 0.4); c.fill();
      c.strokeStyle = 'rgba(225,245,255,' + (0.8 * Math.min(1, pud * 3)) + ')'; c.lineWidth = 1.5; ell(c, D.x, D.floor + 1, rx, ry); c.stroke();
      c.restore();
    }
    const sh = 1 - 0.38 * m, shH = 1 - 0.5 * m;
    ICE.forEach(b => {
      const w = b.w * sh, h = b.h * shH;
      block(c, D.x + b.dx * lerp(1, 0.88, m), D.floor + b.dy, w, h, 2 + m * 16, 'ice', b.s);
    });
    /* 冰塊周圍的水面漣漪 */
    if (pud > 0.2) {
      c.save(); c.strokeStyle = 'rgba(230,248,255,0.5)'; c.lineWidth = 1.2;
      ICE.forEach((b, i) => { const k = frac(t * 0.4 + i * 0.33); c.globalAlpha = (1 - k) * 0.8; ell(c, D.x + b.dx * 0.85 + b.w * 0.15, D.floor + b.dy + 2, b.w * 0.45 + k * 18, 4 + k * 4); c.stroke(); });
      c.restore();
    }
  }
  /* 乾冰塊組（3 塊）。sc＝大小比例 */
  const DRY = [{ dx: -46, dy: -4, w: 72, h: 40, s: 11 }, { dx: 44, dy: -6, w: 60, h: 36, s: 12 }, { dx: 0, dy: 14, w: 56, h: 30, s: 13 }];
  function drySet(c, D, sc, k) {
    const f = k || 1;
    DRY.forEach(b => block(c, D.x + b.dx * f, D.floor + b.dy * f, b.w * sc * f, b.h * sc * f, 4, 'dry', b.s));
  }

  /* ══════════════ 白霧：從培養皿溢出 → 沿皿壁下降 → 在桌面散開（第 1～3 步） ══════════════ */
  function spill(c0, t, D, A, n) {
    if (A <= 0.004) return;
    mistLayer(c0, c => spillDraw(c, t, D, A, n));
  }
  function spillDraw(c, t, D, A, n) {
    const top = D.floor - D.H;
    c.save();
    for (let i = 0; i < n; i++) {
      const h1 = hash(i * 3.7 + 0.3), h2 = hash(i * 5.9 + 1.1), h3 = hash(i * 2.3 + 7.7);
      const life = frac(t * (0.1 + 0.05 * h3) + h1);
      const th = lerp(-0.05, 1.05, h2) * Math.PI, cx = Math.cos(th), sy = Math.sin(th);
      const rimX = D.x + cx * D.rx, rimY = top + sy * D.ry;
      let x, y, r, al;
      if (life < 0.3) {
        const k = life / 0.3;
        x = lerp(D.x + cx * D.rx * 0.35, rimX, k); y = lerp(D.floor - 14 + sy * D.ry * 0.3, rimY - 6, k);
        r = lerp(10, 16, k); al = k;
      } else if (life < 0.5) {
        const k = (life - 0.3) / 0.2;
        x = rimX + cx * 10 * k; y = lerp(rimY - 6, D.bench - 6 + sy * 6, k * k);
        r = lerp(16, 22, k); al = 1;
      } else {
        const k = (life - 0.5) / 0.5, e = 1 - Math.pow(1 - k, 2), d = lerp(30, 90, h3);
        x = rimX + cx * (10 + e * d); y = D.bench - 6 + sy * (6 + e * 16) - k * 4;
        r = lerp(22, 46, k); al = Math.pow(1 - k, 1.3);
      }
      puff(c, x, y, r, A * al * 0.55, i % 6 === 0 ? 'b' : 'w');
    }
    c.restore();
  }

  /* ══════════════ 第 1 步：冰塊和乾冰 ══════════════ */
  const BENCH = 430;
  const D1L = dishGeo(250, BENCH, 150), D1R = dishGeo(710, BENCH, 150);
  function step1(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const a0 = E(u, 0, 0.7);
    const melt = ease(seg(u, 1.4, 11.5)), shrink = lerp(1, 0.72, ease(seg(u, 1.4, 11.5)));
    dishBack(c, D1L, a0); dishBack(c, D1R, a0);
    c.save(); c.globalAlpha *= a0; iceSet(c, D1L, melt, t); drySet(c, D1R, shrink); c.restore();
    dishFront(c, D1L, a0); dishFront(c, D1R, a0);
    spill(c, t, D1R, a0 * 0.22, 26);
    /* 標示 */
    T(c, E(u, 0.3, 0.9), L('冰塊（固態的水）', 'Ice (solid water)'), D1L.x, 130, TEAL, 24, 'center', false, 400);
    T(c, E(u, 0.6, 1.2), L('乾冰（固態二氧化碳）', 'Dry ice (solid CO₂)'), D1R.x, 130, WHITE, 24, 'center', false, 420);
    P(c, E(u, 0.9, 1.5), '0°C', D1L.x, 176, TEAL, 24, 'center', true);
    P(c, E(u, 1.2, 1.8), '−78.5°C', D1R.x, 176, PINK, 24, 'center', true);
    const aW = E(u, 5.0, 5.6);
    T(c, aW, L('熔化：固態 → 液態', 'Melts: solid → liquid'), D1L.x, 462, TEAL, 22, 'center', false, 420);
    ptr(c, aW * (1 - E(u, 9.0, 9.4)), D1L.x + 110, 448, D1L.x + 96, D1L.floor + 8, TEAL);
    T(c, E(u, 6.6, 7.2), L('沒有液體，卻越來越小', 'No liquid, yet it shrinks'), D1R.x, 462, YEL, 22, 'center', false, 420);
    T(c, E(u, 3.2, 3.8) * (1 - E(u, 9.4, 9.9)), L('皿底積了一灘水', 'A puddle forms'), D1L.x, 270, WHITE, 22, 'center', false, 300);
    ptr(c, E(u, 3.2, 3.8) * (1 - E(u, 9.4, 9.9)), D1L.x - 30, 284, D1L.x - 110, D1L.floor + 2, WHITE);
    T(c, E(u, 4.2, 4.8) * (1 - E(u, 9.4, 9.9)), L('皿底一直是乾的', 'The dish stays dry'), D1R.x, 270, WHITE, 22, 'center', false, 300);
    ptr(c, E(u, 4.2, 4.8) * (1 - E(u, 9.4, 9.9)), D1R.x + 30, 284, D1R.x + 96, D1R.floor + 12, WHITE);
    caption(c, E(u, 9.8, 10.4), L('冰熔化變成水；乾冰慢慢變小，卻沒有留下任何液體', 'Ice melts into water; dry ice shrinks but leaves no liquid'), YEL);
  }

  /* ══════════════ 第 2 步：昇華（放大鏡看分子） ══════════════ */
  const LP = { x: 640, y: 252, r: 165 };
  const D2 = dishGeo(215, BENCH, 140);
  const LAT = (function () {
    const o = [], ys = [262, 302, 342, 382, 422];
    ys.forEach((y, r) => {
      for (let k = -4; k <= 4; k++) {
        const x = LP.x + (k + (r % 2) * 0.5) * 62;
        o.push({ x, y, ang: ((k + 8) % 2 ? 0.52 : -0.52), row: r, dx: x - LP.x, i: o.length });
      }
    });
    /* 會飛走的：第 1 排 5 顆、第 2 排 4 顆（都在放大鏡中間看得到的位置） */
    const r0 = o.filter(m => m.row === 0 && Math.abs(m.dx) <= 130), r1 = o.filter(m => m.row === 1 && Math.abs(m.dx) <= 40);
    const ord0 = [2, 0, 4, 1, 3], ord1 = [1, 0];
    r0.forEach((m, j) => { m.td = 3.0 + ord0[j] * 0.95; });
    r1.forEach((m, j) => { m.td = 8.4 + ord1[j] * 1.1; });
    o.forEach(m => {
      if (m.td == null) return;
      const h = hash(m.i * 4.1 + 2.2);
      m.vx = (h - 0.5) * 150; m.vy = 70 + hash(m.i * 1.9) * 50; m.w = (hash(m.i * 6.7) - 0.5) * 3;
    });
    return o;
  })();
  const GBOX = { x0: 512, x1: 768, y0: 108, y1: 236 };
  function gasPos(m, dt) {
    const d = m.vy * dt, lift = m.y - GBOX.y1;
    let y;
    if (d < lift) y = m.y - d;
    else { const dd = d - lift, Lr = GBOX.y1 - GBOX.y0, mm = dd % (2 * Lr); y = GBOX.y1 - (mm < Lr ? mm : 2 * Lr - mm); }
    return { x: refl(m.x + m.vx * dt, GBOX.x0, GBOX.x1), y };
  }
  function micro2(c, u, t) {
    const cx = LP.x, cy = LP.y, r = LP.r;
    const bg = c.createLinearGradient(0, cy - r, 0, cy + r);
    bg.addColorStop(0, '#1b3a3a'); bg.addColorStop(0.55, '#1d3f48'); bg.addColorStop(1, '#2a4f5e');
    c.fillStyle = bg; c.fillRect(cx - r, cy - r, r * 2, r * 2);
    /* 固體區淡淡霜白 */
    const fg = c.createLinearGradient(0, 244, 0, cy + r);
    fg.addColorStop(0, 'rgba(230,240,245,0)'); fg.addColorStop(0.3, 'rgba(230,240,245,0.1)'); fg.addColorStop(1, 'rgba(230,240,245,0.18)');
    c.fillStyle = fg; c.fillRect(cx - r, 244, r * 2, cy + r - 244);
    /* 吸熱：珊瑚色波浪箭頭流向固體表面 */
    const hA = E(u, 1.8, 2.6);
    if (hA > 0.02) {
      c.save(); c.globalAlpha *= hA * 0.9; c.strokeStyle = CORAL; c.lineWidth = 3; c.lineCap = 'round';
      [[524, 118, 590, 236], [756, 118, 700, 236]].forEach((q, j) => {
        const n = 26, ph = t * 6 + j;
        c.beginPath();
        for (let i = 0; i <= n; i++) {
          const k = i / n, x = lerp(q[0], q[2], k), y = lerp(q[1], q[3], k), dx = q[2] - q[0], dy = q[3] - q[1], ln = Math.hypot(dx, dy);
          const off = Math.sin(k * 14 - ph) * 5;
          const px = x - dy / ln * off, py = y + dx / ln * off;
          if (i) c.lineTo(px, py); else c.moveTo(px, py);
        }
        c.stroke();
        const ang = Math.atan2(q[3] - q[1], q[2] - q[0]);
        c.fillStyle = CORAL; c.beginPath(); c.moveTo(q[2] + Math.cos(ang) * 6, q[3] + Math.sin(ang) * 6);
        c.lineTo(q[2] - Math.cos(ang - 0.5) * 14, q[3] - Math.sin(ang - 0.5) * 14); c.lineTo(q[2] - Math.cos(ang + 0.5) * 14, q[3] - Math.sin(ang + 0.5) * 14); c.closePath(); c.fill();
      });
      c.restore();
    }
    /* 分子 */
    LAT.forEach(m => {
      let x = m.x, y = m.y, ang = m.ang;
      if (m.td != null && u >= m.td) {
        const dt = u - m.td, p = gasPos(m, dt);
        x = p.x; y = p.y; ang = m.ang + m.w * dt;
      } else {
        const amp = 1.0 + (m.td != null ? 4 * seg(u, m.td - 1.8, m.td) : 0);
        x += Math.sin(t * 23 + m.i * 1.7) * amp; y += Math.cos(t * 19 + m.i * 2.3) * amp * 0.8;
        ang += Math.sin(t * 17 + m.i) * 0.04 * amp;
      }
      C3.co2(c, x, y, 9, ang, { label: false });
    });
  }
  function step2(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    const sc = lerp(0.72, 0.62, ease(seg(u, 0, 15)));
    dishBack(c, D2); drySet(c, D2, sc, 0.95); dishFront(c, D2);
    spill(c, t, D2, 0.2, 24);
    T(c, E(u, 0, 0.6), L('乾冰', 'Dry ice'), D2.x, 318, WHITE, 24, 'center');
    /* 看不見的 CO₂ 氣體：虛線箭頭往上 */
    const aG = E(u, 5.2, 5.9);
    if (aG > 0.02) {
      c.save(); c.globalAlpha *= aG; c.setLineDash([7, 7]); c.lineDashOffset = -t * 20; c.strokeStyle = 'rgba(244,114,182,0.85)'; c.lineWidth = 2.4;
      [-70, 0, 70].forEach((dx, i) => { c.beginPath(); c.moveTo(D2.x + dx, 296 - (i % 2) * 4); c.lineTo(D2.x + dx * 1.3, 236); c.stroke(); });
      c.setLineDash([]); c.fillStyle = 'rgba(244,114,182,0.85)';
      [-70, 0, 70].forEach(dx => { const x = D2.x + dx * 1.3; c.beginPath(); c.moveTo(x, 226); c.lineTo(x - 7, 240); c.lineTo(x + 7, 240); c.closePath(); c.fill(); });
      c.restore();
    }
    T(c, aG, L('CO₂ 氣體', 'CO₂ gas'), D2.x, 166, PINK, 24, 'center', false, 380);
    T(c, aG, L('無色、看不見', 'colorless, invisible'), D2.x, 200, WHITE, 22, 'center', false, 380);
    /* 放大鏡 */
    const pa = E(u, 0.3, 1.0);
    C3.loupe(c, LP.x, LP.y, LP.r, pa, cc => micro2(cc, u, t), { from: [D2.x + 30, D2.floor - 40], handle: false });
    /* 右側標示欄 */
    const xr = 885;
    T(c, E(u, 4.4, 5.0), L('氣態 CO₂', 'CO₂ gas'), xr, 140, PINK, 22, 'center', false, 140);
    T(c, E(u, 4.4, 5.0), L('飛散開', 'spreads out'), xr, 172, WHITE, 22, 'center', false, 140);
    T(c, E(u, 2.2, 2.8), L('吸收熱量', 'absorbs heat'), xr, 252, CORAL, 22, 'center', false, 140);
    T(c, E(u, 1.0, 1.6), L('固態 CO₂', 'solid CO₂'), xr, 340, WHITE, 22, 'center', false, 140);
    T(c, E(u, 1.0, 1.6), L('排列整齊', 'in neat rows'), xr, 372, DIM, 22, 'center', false, 140);
    ptr(c, E(u, 1.0, 1.6), 832, 356, 760, 342, WHITE);
    P(c, E(u, 10.6, 11.2), L('固態 → 氣態（不經過液態）', 'Solid → gas (no liquid stage)'), LP.x, 452, YEL, 22, 'center', false, 520);
    caption(c, E(u, 12.0, 12.6), L('昇華：固體直接變成氣體，過程中要吸收熱量', 'Sublimation: a solid turns straight into gas, absorbing heat'), YEL);
  }

  /* ══════════════ 第 3 步：水蒸氣遇冷凝結成小水滴 ══════════════ */
  const D3 = dishGeo(215, BENCH, 140);
  const CL = [{ x: 566, y: 322 }, { x: 640, y: 338 }, { x: 714, y: 318 }, { x: 604, y: 262 }];
  const SLOT = [[0, 0], [-15, -6], [14, -8], [-10, 13], [12, 12]];
  const WAT = (function () {
    const o = [];
    for (let k = 0; k < 4; k++) for (let j = 0; j < 5; j++) o.push({ k, j, tj: 3.6 + k * 1.7 + j * 0.28 });
    for (let f = 0; f < 4; f++) o.push({ k: -1 });
    o.forEach((m, i) => {
      m.x0 = 510 + hash(i * 3.3 + 1) * 260; m.y0 = 110 + hash(i * 7.1 + 2) * 170;
      const a = hash(i * 9.9) * TAU, sp = 110 + hash(i * 2.2) * 60;
      m.vx = Math.cos(a) * sp; m.vy = Math.sin(a) * sp; m.ang = hash(i * 5.5) * TAU; m.w = (hash(i * 4.4) - 0.5) * 4;
    });
    return o;
  })();
  const CO2G = [0, 1, 2, 3].map(i => ({ x0: 530 + hash(i * 8.1 + 3) * 220, y0: 120 + hash(i * 6.3 + 5) * 150, vx: (hash(i * 1.3) - 0.5) * 160, vy: (hash(i * 2.9) - 0.5) * 140, ang: hash(i * 3.9) * 3, w: (hash(i * 7.3) - 0.5) * 3 }));
  const VBOX = { x0: 500, x1: 780, y0: 100, y1: 296 };
  function micro3(c, u, t) {
    const cx = LP.x, cy = LP.y, r = LP.r;
    const bg = c.createLinearGradient(0, cy - r, 0, cy + r);
    bg.addColorStop(0, '#1e3a36'); bg.addColorStop(0.6, '#1f4656'); bg.addColorStop(1, '#2f6a86');
    c.fillStyle = bg; c.fillRect(cx - r, cy - r, r * 2, r * 2);
    /* 乾冰表面（很冷） */
    const ig = c.createLinearGradient(0, 376, 0, cy + r);
    ig.addColorStop(0, '#e9eef1'); ig.addColorStop(1, '#b9c5cc');
    c.fillStyle = ig; c.beginPath(); c.moveTo(cx - r, 380);
    for (let i = 0; i <= 14; i++) c.lineTo(cx - r + i * (2 * r / 14), 378 + (i % 2 ? -3 : 3));
    c.lineTo(cx + r, cy + r); c.lineTo(cx - r, cy + r); c.closePath(); c.fill();
    /* 冷空氣：表面上方一層淡藍 */
    const cg = c.createLinearGradient(0, 290, 0, 380);
    cg.addColorStop(0, 'rgba(120,200,255,0)'); cg.addColorStop(1, 'rgba(120,200,255,0.22)');
    c.fillStyle = cg; c.fillRect(cx - r, 290, 2 * r, 90);
    /* CO₂ 分子（看不見的氣體） */
    CO2G.forEach(m => C3.co2(c, refl(m.x0 + m.vx * u, VBOX.x0, VBOX.x1), refl(m.y0 + m.vy * u, VBOX.y0, 360), 8, m.ang + m.w * u, { label: false }));
    /* 小水滴外框（聚好之後出現） */
    CL.forEach((q, k) => {
      const done = 3.6 + k * 1.7 + 4 * 0.28 + 0.5, a = E(u, done, done + 0.6);
      if (a <= 0.02) return;
      const bob = Math.sin(t * 1.6 + k) * 2;
      c.save(); c.globalAlpha *= a;
      c.fillStyle = 'rgba(170,220,250,0.28)'; c.beginPath(); c.arc(q.x, q.y + bob, 30, 0, TAU); c.fill();
      c.restore();
    });
    /* 水分子 */
    WAT.forEach(m => {
      const fx = refl(m.x0 + m.vx * u, VBOX.x0, VBOX.x1), fy = refl(m.y0 + m.vy * u, VBOX.y0, VBOX.y1), fa = m.ang + m.w * u;
      let x = fx, y = fy, ang = fa;
      if (m.k >= 0) {
        const q = CL[m.k], bob = Math.sin(t * 1.6 + m.k) * 2;
        const tx = q.x + SLOT[m.j][0] + Math.sin(t * 9 + m.j) * 1.2, ty = q.y + bob + SLOT[m.j][1] + Math.cos(t * 8 + m.j) * 1.2;
        const k = ease(seg(u, m.tj - 1.2, m.tj));
        x = lerp(fx, tx, k); y = lerp(fy, ty, k); ang = lerp(fa, -Math.PI / 2 + m.j * 1.3, k);
      }
      C3.h2o(c, x, y, 8, ang, { label: false });
    });
    CL.forEach((q, k) => {
      const done = 3.6 + k * 1.7 + 4 * 0.28 + 0.5, a = E(u, done, done + 0.6);
      if (a <= 0.02) return;
      const bob = Math.sin(t * 1.6 + k) * 2;
      c.save(); c.globalAlpha *= a;
      c.strokeStyle = 'rgba(230,248,255,0.9)'; c.lineWidth = 2; c.beginPath(); c.arc(q.x, q.y + bob, 30, 0, TAU); c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(q.x - 12, q.y + bob - 14, 4, 0, TAU); c.fill();
      c.restore();
    });
  }
  function step3(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: BENCH });
    dishBack(c, D3); drySet(c, D3, 0.6, 0.95); dishFront(c, D3);
    const mA = lerp(0.25, 1, E(u, 1.0, 9.0));
    spill(c, t, D3, mA, 46);
    const aM = E(u, 9.0, 9.6);
    T(c, aM, L('白霧', 'White mist'), 92, 300, WHITE, 24, 'center', false, 160);
    ptr(c, aM, 92, 316, 84, 418, WHITE);
    T(c, E(u, 0, 0.6), L('乾冰', 'Dry ice'), D3.x, 300, WHITE, 24, 'center');
    const pa = E(u, 0.3, 1.0);
    C3.loupe(c, LP.x, LP.y, LP.r, pa, cc => micro3(cc, u, t), { from: [D3.x + D3.rx + 6, D3.floor - D3.H - 6], handle: false });
    const xr = 885;
    T(c, E(u, 1.0, 1.6), L('水蒸氣', 'Water vapor'), xr, 126, TEAL, 22, 'center', false, 140);
    T(c, E(u, 1.0, 1.6), L('（看不見）', '(invisible)'), xr, 158, DIM, 22, 'center', false, 140);
    T(c, E(u, 1.8, 2.4), 'CO₂', xr, 214, PINK, 22, 'center', true, 140);
    T(c, E(u, 1.8, 2.4), L('（看不見）', '(invisible)'), xr, 246, DIM, 22, 'center', false, 140);
    const aD = E(u, 6.0, 6.6);
    T(c, aD, L('小水滴', 'Droplets'), xr, 306, WHITE, 22, 'center', false, 140);
    T(c, aD, L('（看得見）', '(visible)'), xr, 338, YEL, 22, 'center', false, 140);
    ptr(c, aD, 830, 316, 746, 320, WHITE);
    T(c, E(u, 1.4, 2.0), L('很冷的乾冰', 'Cold dry ice'), xr, 410, WHITE, 22, 'center', false, 140);
    ptr(c, E(u, 1.4, 2.0), 818, 408, 700, 398, WHITE);
    P(c, E(u, 11.2, 11.8), L('白霧＝液態小水滴，不是 CO₂', 'Mist = liquid droplets, not CO₂'), LP.x, 452, YEL, 22, 'center', false, 520);
    caption(c, E(u, 12.8, 13.4), L('空氣中的水蒸氣遇冷，凝結成小水滴，聚在一起就是看得見的白霧', 'Water vapor in the air cools and condenses into tiny droplets: the white mist'), YEL);
  }

  /* ══════════════ 第 4 步：白霧往下沉（架高的木台＋瀑布般的白霧） ══════════════ */
  const B4 = 470;                                     /* 桌面 */
  const PF = { x0: 110, x1: 520, yb: 200, yf: 262, sk: 22 };   /* 木台：後緣 y 200、前緣 y 262、側面往右後方 22px */
  const D4 = { x: 408, rx: 100, ry: 24, H: 15, floor: 236, bench: 262 };
  function platform(c) {
    const { x0, x1, yb, yf, sk } = PF;
    shadow(c, (x0 + x1) / 2 + 20, B4 - 2, x1 - x0 + 90, 0.95);
    c.save();
    /* 右側面 */
    c.fillStyle = '#4d3420';
    c.beginPath(); c.moveTo(x1, yf); c.lineTo(x1 + sk, yb); c.lineTo(x1 + sk, B4 - (yf - yb)); c.lineTo(x1, B4); c.closePath(); c.fill();
    /* 頂面 */
    const tg = c.createLinearGradient(0, yb, 0, yf); tg.addColorStop(0, '#8a6440'); tg.addColorStop(1, '#a37a50');
    c.fillStyle = tg; c.beginPath(); c.moveTo(x0, yf); c.lineTo(x0 + sk, yb); c.lineTo(x1 + sk, yb); c.lineTo(x1, yf); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(60,38,20,0.35)'; c.lineWidth = 1;
    for (let i = 1; i < 4; i++) { const y = lerp(yb, yf, i / 4), xs = lerp(x0 + sk, x0, i / 4); c.beginPath(); c.moveTo(xs + 2, y); c.lineTo(xs + (x1 - x0) - 2, y); c.stroke(); }
    /* 前面 */
    const fg = c.createLinearGradient(0, yf, 0, B4); fg.addColorStop(0, '#7a5434'); fg.addColorStop(1, '#5a3c24');
    c.fillStyle = fg; c.fillRect(x0, yf, x1 - x0, B4 - yf);
    c.strokeStyle = 'rgba(40,24,12,0.3)'; c.lineWidth = 1.2;
    for (let i = 0; i < 6; i++) {
      const y = yf + 24 + i * 32; c.beginPath(); c.moveTo(x0, y);
      for (let x = x0; x <= x1; x += 40) c.lineTo(x, y + Math.sin(x * 0.02 + i * 1.3) * 3);
      c.stroke();
    }
    c.fillStyle = 'rgba(255,226,180,0.3)'; c.fillRect(x0, yf - 1, x1 - x0, 2);
    c.fillStyle = 'rgba(255,226,180,0.18)'; c.beginPath(); c.moveTo(x1, yf); c.lineTo(x1 + sk, yb); c.lineTo(x1 + sk + 1, yb + 2); c.lineTo(x1 + 1, yf + 2); c.closePath(); c.fill();
    c.restore();
  }
  /* 一顆霧粒子：birth＝出生時間（s.u），life 0～1；走「皿內 → 越過皿緣 → 台面 → 邊緣落下 → 桌面散開」 */
  function mistPath(kind, i, life, n) {
    const h1 = frac((i + 0.5) / n + (hash(i * 1.37 + kind * 9.1) - 0.5) / n), h2 = hash(i * 2.71 + kind * 3.3), h3 = hash(i * 4.13 + kind * 5.7);
    const rimTop = D4.floor - D4.H;
    if (kind === 0) {                               /* 前緣瀑布：越過台子前緣、沿前面往下流 */
      const xa = D4.x + lerp(-0.9, 0.95, h1) * D4.rx, xd = xa + (h2 - 0.5) * 26;
      if (life < 0.14) { const k = life / 0.14; return { x: lerp(xa * 0.4 + D4.x * 0.6, xa, k), y: lerp(D4.floor - 10, rimTop + D4.ry * 0.7, k), r: lerp(14, 22, k), a: k }; }
      if (life < 0.24) { const k = (life - 0.14) / 0.1; return { x: lerp(xa, xd, k), y: lerp(rimTop + D4.ry * 0.7, PF.yf + 2, k), r: lerp(22, 28, k), a: 1 }; }
      if (life < 0.58) {
        const k = (life - 0.24) / 0.34, fall = Math.pow(k, 1.5);
        return { x: xd + Math.sin(k * 5 + h3 * 6) * 6 + k * (h3 - 0.5) * 30, y: lerp(PF.yf + 2, B4 - 14, fall), r: lerp(28, 46, k), a: lerp(1, 0.8, k) };
      }
      const k = (life - 0.58) / 0.42, e = 1 - Math.pow(1 - k, 2), dir = h1 < 0.5 ? -1 : 1;
      return { x: xd + dir * e * lerp(60, 200, h2), y: B4 - 14 + e * lerp(4, 22, h3) - k * 6, r: lerp(46, 84, k), a: 0.8 * Math.pow(1 - k, 1.2) };
    }
    if (kind === 1) {                               /* 右緣：沿台面流到右邊，從側邊落下，往右在桌面散開 */
      const xa = D4.x + D4.rx * lerp(0.55, 1, h1), ya = rimTop + D4.ry * lerp(-0.3, 0.6, h2);
      const ex = PF.x1 + PF.sk * lerp(0.1, 0.8, h2), ey = lerp(PF.yb, PF.yf, lerp(0.2, 0.9, h2)) - 4;
      if (life < 0.22) { const k = life / 0.22; return { x: lerp(xa, ex, k), y: lerp(ya, ey, k), r: lerp(16, 24, k), a: Math.min(1, k * 2) }; }
      if (life < 0.52) {
        const k = (life - 0.22) / 0.3, fall = Math.pow(k, 1.5);
        return { x: ex + 6 + k * 18 + Math.sin(k * 6 + h3 * 5) * 5, y: lerp(ey, B4 - 18, fall), r: lerp(24, 38, k), a: 1 };
      }
      const k = (life - 0.52) / 0.48, e = 1 - Math.pow(1 - k, 2);
      return { x: ex + 24 + e * lerp(120, 380, h3), y: B4 - 18 + e * lerp(4, 24, h1) - k * 6, r: lerp(38, 72, k), a: Math.pow(1 - k, 1.2) };
    }
    /* kind 2：左邊溢出到台面，往左慢慢散開（台面上一層） */
    const th = lerp(0.55, 1.0, h1) * Math.PI;
    const rx0 = D4.x + Math.cos(th) * D4.rx, ry0 = rimTop + Math.sin(th) * D4.ry;
    if (life < 0.25) { const k = life / 0.25; return { x: lerp(D4.x - 20, rx0, k), y: lerp(D4.floor - 10, ry0 - 4, k), r: lerp(14, 22, k), a: k }; }
    const k = (life - 0.25) / 0.75, e = 1 - Math.pow(1 - k, 2);
    return { x: rx0 - e * lerp(60, 200, h2), y: lerp(ry0 - 4, lerp(PF.yb + 18, PF.yf - 10, h3), e), r: lerp(22, 46, k), a: Math.pow(1 - k, 1.4) };
  }
  const MIST = [[0, 190, 0.15], [1, 80, 0.16], [2, 50, 0.11]];   /* [種類, 數量, 每秒走過的 life] */
  function mistFlow(c, u, A, layer) {
    c.save();
    MIST.forEach(([kind, n, sp]) => {
      if ((layer === 'back') !== (kind === 2)) return;
      for (let i = 0; i < n; i++) {
        const sp2 = sp * (0.9 + 0.2 * hash(i * 6.1 + kind)), ph = frac(i * 0.6180339 + kind * 0.37);
        const life = frac(u * sp2 + ph), birth = u - life / sp2;
        if (birth < 0) continue;                   /* 還沒冒出來：白霧從頭開始往外流 */
        const q = mistPath(kind, i, life, n), ramp = clamp01((u - birth) * 3);
        if (i % 2) puff(c, q.x, q.y + q.r * 0.25, q.r * 1.45, A * q.a * ramp * 0.2, 's');
        puff(c, q.x, q.y, q.r * 1.4, A * q.a * ramp * 0.3, i % 3 ? 'w' : 'b');
      }
    });
    c.restore();
  }
  function step4(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c, { bench: B4 });
    /* 桌面上累積的一層薄霧（越來越厚） */
    platform(c);
    dishBack(c, D4); drySet(c, D4, 0.6, 0.72);
    /* 皿內一團白霧 */
    mistLayer(c, b => {
      for (let i = 0; i < 18; i++) {
        const x = D4.x + Math.sin(i * 2.1 + u * 0.5) * D4.rx * 0.7, y = D4.floor - 12 + Math.cos(i * 1.7 + u * 0.7) * 7;
        puff(b, x, y, 26 + (i % 3) * 7, 0.34 * E(u, 0, 1.2), i % 2 ? 'w' : 'b');
      }
      mistFlow(b, u, 1, 'back');
    });
    dishFront(c, D4);
    mistLayer(c, c => {
    const pool = E(u, 3, 12);
    if (pool > 0.01) {
      c.save();
      for (let i = 0; i < 16; i++) { const x = 548 + i * 26 + Math.sin(u * 0.6 + i) * 8; puff(c, x, B4 - 8 + (i % 2) * 6, 44 + (i % 3) * 10, 0.16 * pool * (1 - i / 22), 'w'); }
      for (let i = 0; i < 12; i++) { const x = 130 + i * 34 + Math.sin(u * 0.5 + i * 1.3) * 8; puff(c, x, B4 - 6 + (i % 2) * 6, 40 + (i % 3) * 8, 0.15 * pool, 'w'); }
      c.restore();
    }
    /* 皿緣與台子前緣上一道連續的霧唇（讓瀑布上緣連成一片） */
    const lip = E(u, 1.2, 3.0);
    if (lip > 0.01) {
      c.save();
      for (let i = 0; i < 14; i++) {
        const k = i / 13, x = lerp(D4.x - D4.rx * 0.95, D4.x + D4.rx * 1.05, k), y = D4.floor - D4.H + D4.ry * 0.8 + Math.sin(u * 1.3 + i * 1.9) * 2;
        puff(c, x, y, 22 + 5 * Math.sin(u * 0.9 + i), 0.28 * lip, i % 2 ? 'w' : 'b');
        puff(c, x + 6, PF.yf + 6 + Math.sin(u * 1.1 + i * 2.3) * 3, 26 + 5 * Math.sin(u * 0.8 + i * 1.3), 0.26 * lip, 'w');
      }
      for (let i = 0; i < 5; i++) puff(c, PF.x1 + 14 + i * 3, lerp(PF.yb + 18, PF.yf + 10, i / 4), 24, 0.24 * lip, 'w');
      c.restore();
    }
    mistFlow(c, u, 1, 'front');
    });
    /* 標示 */
    T(c, E(u, 0.2, 0.8), L('乾冰', 'Dry ice'), D4.x, 160, WHITE, 24, 'center');
    ptr(c, E(u, 0.2, 0.8), D4.x, 174, D4.x, D4.floor - 18, WHITE);
    T(c, E(u, 3.6, 4.2), L('白霧溢出皿緣', 'Mist spills over'), 220, 132, WHITE, 22, 'center', false, 240);
    ptr(c, E(u, 3.6, 4.2), 250, 148, 336, 250, WHITE);
    const aF = E(u, 5.6, 6.2);
    if (aF > 0.02) {
      c.save(); c.globalAlpha *= aF;
      W5.arrow(c, 586, 290, 586, 430, TEAL, 4, 14);
      c.restore();
    }
    T(c, aF, L('往下沉', 'Sinks'), 620, 360, TEAL, 24, 'left', false, 120);
    /* 右側說明框 */
    const aP = E(u, 7.6, 8.2), PX = 600, PY = 92, PW = 340, PH = 180;
    C3.panel(c, PX, PY, PW, PH, { a: aP, bg: 'rgba(11,26,21,0.9)', col: 'rgba(255,224,102,0.55)' });
    T(c, aP, L('為什麼往下沉？', 'Why does it sink?'), PX + PW / 2, PY + 28, YEL, 24, 'center', false, PW - 24);
    T(c, E(u, 8.2, 8.8), L('冷的 CO₂ 和冷空氣', 'Cold CO₂ and cold air'), PX + 18, PY + 74, WHITE, 22, 'left', false, PW - 30);
    T(c, E(u, 8.2, 8.8), L('密度比周圍空氣大', 'are denser than the air'), PX + 18, PY + 106, WHITE, 22, 'left', false, PW - 30);
    T(c, E(u, 9.4, 10.0), L('帶著小水滴一起下沉', 'and carry droplets down'), PX + 18, PY + 146, TEAL, 22, 'left', false, PW - 30);
    caption(c, E(u, 12.0, 12.6), L('白霧又冷、密度又大，會貼著皿緣溢出、往下流，在桌面散開', 'The cold, dense mist spills over, flows down, and spreads on the table'), YEL);
  }

  /* ══════════════ 第 5 步：乾冰的用途＋安全提醒 ══════════════ */
  const CA = { x: 30, y: 86, w: 440, h: 276 }, CB = { x: 490, y: 86, w: 440, h: 276 };
  /* 保麗龍箱（開口朝上、略俯視）：箱內後排冰淇淋杯、前排乾冰塊；蓋子斜靠在右側 */
  const FB = { x0: 112, x1: 322, yT: 252, yB: 332, dx: 52, dy: -58 };
  function foamBox(c, t, a) {
    const { x0, x1, yT, yB, dx, dy } = FB, wl = 9;
    c.save(); c.globalAlpha *= a; c.lineJoin = 'round';
    shadow(c, (x0 + x1) / 2 + 26, yB + 2, x1 - x0 + 90, 0.9);
    /* 箱口：內壁陰影 */
    const ig = c.createLinearGradient(0, yT + dy, 0, yT);
    ig.addColorStop(0, '#d6d4c8'); ig.addColorStop(1, '#a9a79b');
    c.fillStyle = ig; c.beginPath(); c.moveTo(x0, yT); c.lineTo(x0 + dx, yT + dy); c.lineTo(x1 + dx, yT + dy); c.lineTo(x1, yT); c.closePath(); c.fill();
    /* 箱內：後排冰淇淋杯（只看到上半）、前排乾冰塊 */
    c.save(); c.beginPath(); c.moveTo(x0 + wl, yT); c.lineTo(x0 + dx + wl * 0.6, yT + dy + wl * 0.6); c.lineTo(x1 + dx - wl * 0.4, yT + dy + wl * 0.6); c.lineTo(x1 - wl * 0.4, yT); c.closePath(); c.clip();
    const cups = [[x0 + 84, '#f9a8d4'], [x0 + 140, '#fde68a'], [x0 + 196, '#c79a6e']];
    cups.forEach(([cx, col], i) => {
      const cy = yT + dy + 26 + (i % 2) * 3;
      c.fillStyle = '#f6f3ea'; c.beginPath(); c.moveTo(cx - 21, cy); c.lineTo(cx - 17, cy + 44); c.lineTo(cx + 17, cy + 44); c.lineTo(cx + 21, cy); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(120,110,100,0.7)'; c.lineWidth = 1.2; c.stroke();
      c.fillStyle = col; ell(c, cx, cy, 21, 7); c.fill(); c.strokeStyle = 'rgba(90,70,60,0.6)'; c.stroke();
      c.fillStyle = 'rgba(255,255,255,0.45)'; ell(c, cx - 6, cy - 2, 8, 2.4); c.fill();
    });
    block(c, x0 + 44, yT + 8, 50, 26, 4, 'dry', 31);
    block(c, x0 + 150, yT + 12, 46, 22, 4, 'dry', 32);
    c.restore();
    /* 右側壁（外） */
    c.fillStyle = '#c6c4b8'; c.beginPath(); c.moveTo(x1, yT); c.lineTo(x1 + dx, yT + dy); c.lineTo(x1 + dx, yB + dy); c.lineTo(x1, yB); c.closePath(); c.fill();
    /* 箱緣厚度（上緣一圈） */
    c.strokeStyle = '#fbfaf5'; c.lineWidth = wl * 0.6;
    c.beginPath(); c.moveTo(x0, yT); c.lineTo(x0 + dx, yT + dy); c.lineTo(x1 + dx, yT + dy); c.lineTo(x1, yT); c.stroke();
    /* 前壁 */
    const fg = c.createLinearGradient(0, yT, 0, yB); fg.addColorStop(0, '#f4f3ec'); fg.addColorStop(1, '#d6d4ca');
    c.fillStyle = fg; c.fillRect(x0, yT, x1 - x0, yB - yT);
    c.fillStyle = 'rgba(150,148,138,0.45)';
    for (let i = 0; i < 50; i++) { c.beginPath(); c.arc(x0 + 6 + hash(i * 3.1) * (x1 - x0 - 12), yT + 8 + hash(i * 5.3) * (yB - yT - 14), 1.1, 0, TAU); c.fill(); }
    c.strokeStyle = 'rgba(140,138,128,0.85)'; c.lineWidth = 1.4; c.strokeRect(x0, yT, x1 - x0, yB - yT);
    c.beginPath(); c.moveTo(x1, yB); c.lineTo(x1 + dx, yB + dy); c.lineTo(x1 + dx, yT + dy); c.stroke();
    /* 蓋子：一塊厚板，下緣站在地上、上緣斜靠在箱子右側壁的上緣 */
    const B0 = [x1 + dx * 0.25 + 34, yB + dy * 0.25 + 4], B1 = [B0[0] + dx * 0.55, B0[1] + dy * 0.55];
    const T0 = [x1 + dx * 0.25 + 6, yT + dy * 0.25 - 4], T1 = [T0[0] + dx * 0.55, T0[1] + dy * 0.55];
    c.fillStyle = '#d2d0c5'; c.beginPath(); c.moveTo(B0[0], B0[1]); c.lineTo(B0[0] + 9, B0[1] + 1); c.lineTo(T0[0] + 9, T0[1] + 1); c.lineTo(T0[0], T0[1]); c.closePath(); c.fill();
    const lg = c.createLinearGradient(T0[0], T0[1], B0[0], B0[1]); lg.addColorStop(0, '#f6f5ee'); lg.addColorStop(1, '#dcdad0');
    c.fillStyle = lg; c.beginPath(); c.moveTo(B0[0], B0[1]); c.lineTo(B1[0], B1[1]); c.lineTo(T1[0], T1[1]); c.lineTo(T0[0], T0[1]); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(140,138,128,0.85)'; c.lineWidth = 1.2; c.stroke();
    c.beginPath(); c.moveTo(B0[0], B0[1]); c.lineTo(B0[0] + 9, B0[1] + 1); c.lineTo(T0[0] + 9, T0[1] + 1); c.lineTo(T0[0], T0[1]); c.stroke();
    c.fillStyle = 'rgba(150,148,138,0.4)';
    for (let i = 0; i < 14; i++) { const k1 = hash(i * 4.7), k2 = hash(i * 8.3); c.beginPath(); c.arc(lerp(lerp(B0[0], B1[0], k1), lerp(T0[0], T1[0], k1), k2), lerp(lerp(B0[1], B1[1], k1), lerp(T0[1], T1[1], k1), k2), 1, 0, TAU); c.fill(); }
    c.restore();
    /* 箱口溢出的一點白霧，沿前壁往下 */
    mistLayer(c, c => {
    for (let i = 0; i < 16; i++) {
      const k = frac(t * 0.14 + hash(i * 2.7)), x = lerp(x0 + 20, x1 - 10, hash(i * 5.1));
      const y = k < 0.3 ? lerp(yT - 10, yT + 2, k / 0.3) : lerp(yT + 2, yB - 6, Math.pow((k - 0.3) / 0.7, 1.4));
      puff(c, x + (k > 0.3 ? (hash(i) - 0.5) * 20 * k : 0), y, lerp(14, 32, k), 0.34 * a * Math.sin(Math.PI * k), i % 2 ? 'w' : 'b');
    }
    });
  }
  function stage(c, t, a) {
    const x0 = CB.x + 12, x1 = CB.x + CB.w - 12, y0 = 134, y1 = 322, floor = 270;
    c.save(); c.globalAlpha *= a;
    c.beginPath(); W5.rr(c, x0, y0, x1 - x0, y1 - y0, 10); c.clip();
    c.fillStyle = '#16212a'; c.fillRect(x0, y0, x1 - x0, y1 - y0);
    /* 背幕 */
    c.fillStyle = '#3a1a28'; c.fillRect(x0, y0, x1 - x0, floor - y0);
    for (let i = 0; i < 18; i++) { const x = x0 + i * 24; c.fillStyle = i % 2 ? 'rgba(0,0,0,0)' : 'rgba(255,170,190,0.06)'; c.fillRect(x, y0, 12, floor - y0); }
    /* 舞台地板 */
    const fg = c.createLinearGradient(0, floor, 0, y1); fg.addColorStop(0, '#5a4330'); fg.addColorStop(1, '#3a2b1e');
    c.fillStyle = fg; c.fillRect(x0, floor, x1 - x0, y1 - floor);
    c.strokeStyle = 'rgba(30,20,12,0.45)'; c.lineWidth = 1;
    for (let i = 0; i < 10; i++) { const x = lerp(x0 + 60, x1 - 60, i / 9); c.beginPath(); c.moveTo(x, floor); c.lineTo(lerp(x0 - 40, x1 + 40, i / 9), y1); c.stroke(); }
    /* 側幕（紅絲絨） */
    [[x0, 1], [x1, -1]].forEach(([xe, d]) => {
      const g = c.createLinearGradient(xe, 0, xe + d * 70, 0); g.addColorStop(0, '#8e1f30'); g.addColorStop(1, '#5c1220');
      c.fillStyle = g; c.beginPath(); c.moveTo(xe, y0); c.lineTo(xe + d * 70, y0); c.quadraticCurveTo(xe + d * 40, (y0 + floor) / 2, xe + d * 56, floor + 6); c.lineTo(xe, floor + 6); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(255,140,150,0.25)'; c.lineWidth = 2;
      for (let j = 1; j < 4; j++) { c.beginPath(); c.moveTo(xe + d * j * 16, y0); c.quadraticCurveTo(xe + d * j * 10, (y0 + floor) / 2, xe + d * j * 13, floor); c.stroke(); }
    });
    c.fillStyle = '#4a1019'; c.fillRect(x0, y0, x1 - x0, 14);
    /* 聚光燈 */
    [[x0 + 120, 0.16], [x1 - 120, 0.13]].forEach(([lx, al], i) => {
      const g = c.createLinearGradient(0, y0, 0, floor + 20); g.addColorStop(0, 'rgba(255,240,180,' + al + ')'); g.addColorStop(1, 'rgba(255,240,180,0.02)');
      const tx = (x0 + x1) / 2 + (i ? 40 : -40);
      c.fillStyle = g; c.beginPath(); c.moveTo(lx - 6, y0 + 14); c.lineTo(lx + 6, y0 + 14); c.lineTo(tx + 70, floor + 16); c.lineTo(tx - 70, floor + 16); c.closePath(); c.fill();
      c.fillStyle = 'rgba(255,240,180,0.12)'; ell(c, tx, floor + 16, 70, 10); c.fill();
    });
    /* 地上的白霧：貼著地板慢慢流，從舞台前緣滑下 */
    mistLayer(c, c => { for (let i = 0; i < 44; i++) {
      const h1 = hash(i * 3.3 + 0.7), h2 = hash(i * 7.9 + 1.3), k = frac(t * (0.05 + 0.03 * h2) + h1);
      const x = lerp(x0 - 40, x1 + 40, frac(h1 + k * (h2 < 0.5 ? 0.35 : -0.35) + 1));
      const y = floor + 4 + h2 * 26 + Math.sin(t * 0.8 + i) * 3;
      puff(c, x, y, 28 + h2 * 24, 0.42 * Math.sin(Math.PI * k) + 0.12, i % 3 ? 'w' : 'b');
    } });
    c.restore();
  }
  function snowflake(c, x, y, r, col) {
    c.save(); c.strokeStyle = col; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const a = i * Math.PI / 3 + Math.PI / 2, ux = Math.cos(a), uy = Math.sin(a);
      c.beginPath(); c.moveTo(x - ux * r, y - uy * r); c.lineTo(x + ux * r, y + uy * r); c.stroke();
      [-1, 1].forEach(sg => {
        const px = x + ux * r * 0.6 * sg, py = y + uy * r * 0.6 * sg;
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a + 2.4 * sg) * r * 0.32 * sg, py + Math.sin(a + 2.4 * sg) * r * 0.32 * sg); c.stroke();
        c.beginPath(); c.moveTo(px, py); c.lineTo(px + Math.cos(a - 2.4 * sg) * r * 0.32 * sg, py + Math.sin(a - 2.4 * sg) * r * 0.32 * sg); c.stroke();
      });
    }
    c.restore();
  }
  function burstBottle(c, x, y, col) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round';
    c.fillStyle = 'rgba(190,230,245,0.25)'; c.strokeStyle = 'rgba(214,240,250,0.95)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - 4, y - 15); c.lineTo(x - 4, y - 9); c.quadraticCurveTo(x - 10, y - 6, x - 10, y); c.lineTo(x - 10, y + 13); c.lineTo(x + 10, y + 13); c.lineTo(x + 10, y); c.quadraticCurveTo(x + 10, y - 6, x + 4, y - 9); c.lineTo(x + 4, y - 15); c.closePath(); c.fill(); c.stroke();
    c.fillStyle = '#c0392b'; c.fillRect(x - 5.5, y - 19, 11, 5);
    c.strokeStyle = col; c.lineWidth = 2.4;
    [[-1, -1], [1, -1], [-1, 0.4], [1, 0.4]].forEach(([sx, sy]) => { c.beginPath(); c.moveTo(x + sx * 15, y + sy * 10); c.lineTo(x + sx * 22, y + sy * 15); c.stroke(); });
    c.strokeStyle = 'rgba(255,128,64,0.9)'; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(x - 3, y - 2); c.lineTo(x + 2, y + 3); c.lineTo(x - 1, y + 8); c.stroke();
    c.restore();
  }
  function warnTri(c, x, y, col) {
    c.save(); c.lineJoin = 'round'; c.fillStyle = col;
    c.beginPath(); c.moveTo(x, y - 14); c.lineTo(x + 15, y + 12); c.lineTo(x - 15, y + 12); c.closePath(); c.fill();
    c.fillStyle = INK; c.fillRect(x - 1.8, y - 5, 3.6, 10); c.beginPath(); c.arc(x, y + 8, 2, 0, TAU); c.fill();
    c.restore();
  }
  function step5(c, s) {
    const u = s.u, t = s.t;
    C3.backdrop(c);
    const aA = E(u, 0, 0.6), aB = E(u, 2.4, 3.0);
    C3.panel(c, CA.x, CA.y, CA.w, CA.h, { a: aA, bg: '#10251e', col: 'rgba(77,210,255,0.5)' });
    C3.panel(c, CB.x, CB.y, CB.w, CB.h, { a: aB, bg: '#10251e', col: 'rgba(255,224,102,0.5)' });
    T(c, aA, L('冷藏運送：生鮮、冰淇淋', 'Cold shipping: seafood, ice cream'), CA.x + CA.w / 2, CA.y + 26, TEAL, 24, 'center', false, CA.w - 24);
    if (aA > 0.02) foamBox(c, t, aA);
    T(c, E(u, 0.8, 1.4), L('乾冰', 'Dry ice'), 70, 170, WHITE, 22, 'left', false, 120);
    ptr(c, E(u, 0.8, 1.4), 92, 184, FB.x0 + 40, FB.yT - 16, WHITE);
    T(c, E(u, 1.2, 1.8), L('昇華後不留水，箱子保持乾燥', 'Sublimes away: no melt water'), CA.x + CA.w / 2, CA.y + CA.h - 22, WHITE, 22, 'center', false, CA.w - 24);
    T(c, aB, L('舞台白霧效果', 'Stage fog effect'), CB.x + CB.w / 2, CB.y + 26, YEL, 24, 'center', false, CB.w - 24);
    if (aB > 0.02) stage(c, t, aB);
    T(c, E(u, 3.4, 4.0), L('白霧沉在地面、慢慢流動', 'Fog hugs the floor and drifts'), CB.x + CB.w / 2, CB.y + CB.h - 22, WHITE, 22, 'center', false, CB.w - 24);
    /* 安全提醒 */
    const aS = E(u, 5.4, 6.0), SX = 30, SY = 374, SW = 900, SH = 84;
    C3.panel(c, SX, SY, SW, SH, { a: aS, bg: 'rgba(11,26,21,0.94)', col: CORAL, r: 12 });
    if (aS > 0.02) { c.save(); c.globalAlpha *= aS; warnTri(c, SX + 34, SY + SH / 2, CORAL); c.restore(); }
    T(c, aS, L('安全提醒', 'Safety'), SX + 60, SY + SH / 2, CORAL, 24, 'left', false, 130);
    const a1 = E(u, 6.0, 6.6), a2 = E(u, 7.0, 7.6);
    if (a1 > 0.02) { c.save(); c.globalAlpha *= a1; snowflake(c, SX + 230, SY + 22, 12, TEAL); c.restore(); }
    T(c, a1, L('不可用手直接碰乾冰：會凍傷', 'Never touch it with bare hands: frostbite'), SX + 272, SY + 22, WHITE, 22, 'left', false, SW - 286);
    if (a2 > 0.02) { c.save(); c.globalAlpha *= a2; burstBottle(c, SX + 230, SY + 62, CORAL); c.restore(); }
    T(c, a2, L('不可把乾冰密封在瓶中：氣體變多會脹破', 'Never seal it in a bottle: the gas can burst it'), SX + 272, SY + 62, WHITE, 22, 'left', false, SW - 286);
    caption(c, E(u, 8.8, 9.4), L('乾冰昇華會吸熱、不留下液體：適合冷藏運送，也能做出白霧', 'Dry ice absorbs heat as it sublimes and leaves no liquid: great for cooling and fog'), YEL, 506);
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

  W5.register('ice', { canvas: 'cvs-ice', steps: STEPS, draw });
})();
