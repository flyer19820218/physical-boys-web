/* ==================================================================
   earth_strata_3 分頁一「褶皺的一生」寫實重畫（2026-12-29）
   只換畫面：步驟、按鈕、黃框、狀態（dep、bur、fq、up、er、fm、run）都沿用原檔；畫錯時自動退回原本的 fdDraw。
   ================================================================== */
(function () {
  'use strict';
  const A = window.ES3Art; if (!A || typeof LABS === 'undefined' || !LABS.fd) return;
  const W = 960, H = 540, XC = 480, YS = 150, HZ = 112, LAM = 320, SQ = 0.32, SUB = 44, UP = 180, Z0 = 392, ZT = 168, ZB = 700, AMP = 0.8;
  /* 由下往上：[底, 頂, 花紋, 顏色, 中文, 英文]（順序、岩性、名稱同原檔） */
  const LY = [[392, 362, 'ss', '#d9b070', '砂岩', 'Sandstone'], [362, 332, 'sh', '#87957f', '頁岩', 'Shale'], [332, 302, 'ls', '#f1ecdf', '石灰岩（有貝殼）', 'Limestone (shells)'], [302, 272, 'md', '#ad6750', '泥岩', 'Mudstone'],
    [272, 227, 'sh', '#74836f', '頁岩', 'Shale'], [227, 168, 'ss', '#cfae7c', '砂岩', 'Sandstone']];
  const UM = 720, wob = u => 1.5 * Math.sin(u * 0.027) + 1.0 * Math.sin(u * 0.071 + 1) + 0.6 * Math.sin(u * 0.19 + 2);
  const strip = () => A.strata('fold', [{ z0: ZB, z1: Z0, kind: 'bs', col: '#7f7069' }].concat(LY.map(l => ({ z0: l[0], z1: l[1], kind: l[2], col: l[3], shells: l[2] === 'ls' ? 34 : 0 }))), { w: UM * 2, zTop: ZT, zBot: ZB, wob: x => wob(x) });
  /* 變形：每一直條岩石用原本的橫向位置 u 當名字；所有岩層彎的量一樣，層與層不會交叉 */
  const sOf = L => 1 - SQ * L.fq;
  const uOf = (L, x) => XC + (x - XC) / sOf(L), xOf = (L, u) => XC + (u - XC) * sOf(L);
  const src = (L, x) => uOf(L, x) - XC + UM;
  function amp(L) { const s = sOf(L); return AMP * LAM * s / Math.PI * Math.sqrt(Math.max(0, 1 / s - 1)); }
  const dyU = (L, u) => SUB * L.bur - UP * L.up - amp(L) * Math.cos(2 * Math.PI * (u - XC) / LAM);
  const dy = (L, x) => dyU(L, uOf(L, x));
  const zTop = L => L.bur > 0 ? 272 - 104 * L.bur : Z0 - 30 * L.dep;
  const rockTop = (L, x) => zTop(L) + dy(L, x) + wob(src(L, x));
  /* 侵蝕後的地表：背斜（x＝480）上面是山谷，向斜那裡反而比較高 */
  const rough = x => 2.2 * Math.sin(x * 0.052 + 1) + 1.4 * Math.sin(x * 0.131) + 0.8 * Math.sin(x * 0.31 + 2);
  const gauss = (x, m, s) => Math.exp(-Math.pow((x - m) / s, 2));
  const ef = x => 79 + 40 * gauss(x, 480, 58) + 24 * gauss(x, 262, 46) + 25 * gauss(x, 698, 50) + 20 * gauss(x, 45, 44) + 20 * gauss(x, 915, 44) + rough(x);
  const cut = (L, x) => L.er > 0 ? A.lerp(-6, ef(x), L.er) + rough(x * 1.7) * 2.4 * Math.sin(Math.PI * L.er) : -1e9;
  const surf = (L, x) => Math.max(rockTop(L, x), cut(L, x));
  function colAt(L, x) { const z = surf(L, x) - dy(L, x) - wob(src(L, x)) + 1; for (let i = LY.length - 1; i >= 0; i--) if (z < LY[i][0]) return LY[i][3]; return '#7f7069'; }

  /* ── 不會隨時間動的部分（岩石、天空、海水、地表）：狀態沒變就直接貼上一張 ── */
  const G = { cv: null, key: '' };
  function still(L) {
    const key = [L.dep, L.bur, L.fq, L.up, L.er].map(v => v.toFixed(4)).join();
    if (G.cv && G.key === key) return G.cv;
    if (!G.cv) G.cv = A.canvas(W, H);
    const c = G.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    /* 每 2px 先算好地表線，後面都查表 */
    const T = new Float32Array(W / 2 + 12); for (let i = 0; i < T.length; i++) T[i] = surf(L, i * 2); const f = x => { const q = A.clamp(x / 2, 0, T.length - 1.01), i = Math.floor(q); return T[i] + (T[i + 1] - T[i]) * (q - i); };
    G.f = f; const green = A.smooth(0.72, 1, L.er);
    c.drawImage(A.sky(W, YS, HZ), 0, 0);
    const far = A.smooth(0.35, 0.9, L.er); if (far > 0) { c.save(); c.globalAlpha = far; A.hills(c, 0, W, 110, 60, '#9dbccb', 1.3); A.hills(c, 0, W, 116, 46, '#7ba0a4', 4.1); c.restore(); }
    A.sea(c, 0, W, YS, f, 320);
    /* 剖面後方的海底／地面（往遠處延伸），在水裡的部分再罩一層水色 */
    const back = A.topFace(c, 0, W, f, 24, x => colAt(L, x), 1);
    c.save(); if (A.sea && L.up < 1) { c.beginPath(); c.rect(0, YS, W, H - YS); c.clip(); A.path(c, 0, W, x => back(x) - 1); for (let x = W; x >= 0; x -= 4) c.lineTo(x, f(x)); c.closePath(); c.fillStyle = 'rgba(24,92,124,0.46)'; c.fill();
      A.path(c, 0, W, x => back(x) - 2); for (let x = W; x >= 0; x -= 4) c.lineTo(x, back(x) + 9); c.closePath(); c.fillStyle = 'rgba(28,98,132,0.5)'; c.fill(); } c.restore();
    /* 剖面正面 */
    /* 先在另一張畫布貼好，再一次擦掉地表以上的部分（比每一小條都套剪裁快很多） */
    if (!G.rk) G.rk = A.canvas(W, H); const k = G.rk.getContext('2d'); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, W, H);
    A.warp(k, strip(), { x0: 0, x1: W, step: 6, src: x => src(L, x), dy: x => dy(L, x), yBot: L.dep > 0 ? 460 : 510 }); /* 再往下被說明列蓋住 */
    /* 光從左上方來：翼部一面亮、一面暗，讓彎曲有立體感 */
    if (L.fq > 0) for (let x = 0; x < W; x += 6) { const s = (dy(L, x + 6) - dy(L, x)) / 6; k.fillStyle = s < 0 ? `rgba(255,244,214,${Math.min(0.13, -s * 0.13)})` : `rgba(34,22,18,${Math.min(0.2, s * 0.2)})`; k.fillRect(x, 0, 6, H); }
    k.drawImage(depth(), 0, 0);
    k.globalCompositeOperation = 'destination-out'; k.fillStyle = '#ffffff'; A.path(k, 0, W, f, -2, 2); k.fill(); c.drawImage(G.rk, 0, 0);
    /* 上緣：受光的稜線＋底下的陰影 */
    c.save(); c.lineJoin = 'round'; A.path(c, 0, W, x => f(x) + 2.6, undefined, 2); c.strokeStyle = 'rgba(40,26,18,0.3)'; c.lineWidth = 3; c.stroke(); A.path(c, 0, W, f, undefined, 2); c.strokeStyle = 'rgba(255,246,222,0.75)'; c.lineWidth = 1.3; c.stroke(); c.restore();
    A.land(c, 0, W, f, back, green);
    G.key = key; return G.cv;
  }
  /* 越深越暗（固定的一張） */
  const depth = () => A.cached('foldDepth', () => { const s = A.canvas(W, H), c = s.getContext('2d'), g = c.createLinearGradient(0, 130, 0, H); g.addColorStop(0, 'rgba(28,18,16,0)'); g.addColorStop(1, 'rgba(28,18,16,0.32)'); c.fillStyle = g; c.fillRect(0, 0, W, H); const v = c.createLinearGradient(0, 0, W, 0); v.addColorStop(0, 'rgba(24,16,14,0.25)'); v.addColorStop(0.07, 'rgba(24,16,14,0)'); v.addColorStop(0.93, 'rgba(24,16,14,0)'); v.addColorStop(1, 'rgba(24,16,14,0.25)'); c.fillStyle = v; c.fillRect(0, 0, W, H); return s; });
  const heat = () => A.cached('foldHeat', () => { const s = A.canvas(W, H), c = s.getContext('2d'), g = c.createLinearGradient(0, 330, 0, H); g.addColorStop(0, 'rgba(255,92,36,0.04)'); g.addColorStop(0.55, 'rgba(255,84,30,0.42)'); g.addColorStop(1, 'rgba(255,120,40,0.7)'); c.fillStyle = g; c.fillRect(0, 330, W, H - 330); return s; });

  function thermo(c, x, y, h, k) { /* (x,y)＝球的中心 */
    c.save(); c.lineCap = 'round'; const ln = (w, col, y1) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y1); c.stroke(); }, ball = (r, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill(); };
    ln(20, '#2e2a2a', y - h); ball(18, '#2e2a2a'); ln(16, '#e9f2f2', y - h); ball(16, '#e9f2f2'); ln(8, '#e2452f', y - 14 - (h - 18) * A.clamp(k, 0, 1)); ball(12, '#e2452f'); ball(0.1, '#e2452f');
    c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(x - 4, y - 4, 3.2, 0, 6.3); c.fill(); c.strokeStyle = '#5b6464'; c.lineWidth = 1.4; for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(x + 3, y - 24 - i * (h - 28) / 4); c.lineTo(x + 7, y - 24 - i * (h - 28) / 4); c.stroke(); } c.restore();
  }
  function lead(c, x0, y0, x1, y1, col) { c.save(); c.strokeStyle = 'rgba(22,30,28,0.75)'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = c.fillStyle = col; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(x1, y1, 4.5, 0, 6.3); c.fill(); c.restore(); }

  function draw(c, t, dt, L) {
    const YEL = '#ffe066', WHT = '#f6f3ea', BLU = '#bfefff';
    const at = (u, z) => z + dyU(L, u), fade = (a, fn) => { if (a > 0.01) { c.save(); c.globalAlpha = Math.min(1, a); fn(); c.restore(); } };
    c.drawImage(still(L), 0, 0); const f = G.f, zt = zTop(L);
    A.seaLive(c, 0, W, YS, f, t);
    /* 沉積中的泥沙 */
    if (L.dep > 0 && L.dep < 4) A.sediment(c, 0, W, YS, f, t, LY[Math.min(3, Math.floor(L.dep))][3], 420, Math.min(1, L.dep * 5));
    if (L.bur > 0 && L.bur < 1) A.sediment(c, 0, W, YS, f, t, LY[L.bur < 0.5 ? 4 : 5][3], 420, Math.min(1, L.bur * 8, (1 - L.bur) * 8));
    /* 侵蝕中：碎屑沿著地表被帶走 */
    if (L.er > 0.02 && L.er < 0.98) { c.save(); for (let i = 0; i < 150; i++) { const h = A.hash(i), x = (A.hash(i * 1.7) * W + t * (36 + 50 * h)) % W, s = 1.4 + 2.6 * A.hash(i * 4.1); c.fillStyle = A.tone(LY[i % 6][3], h * 0.4 - 0.15); c.fillRect(x, f(x) - 2 - Math.pow(A.hash(i * 2.3), 2) * 13 - Math.abs(Math.sin(t * 5 + i)) * 2, s, s * 0.8); } c.restore(); }
    /* 地底的熱（只染白色石灰岩以下，石灰岩要一直看得出是白的） */
    const hot = L.bur * (1 - L.up); fade(hot * (0.86 + 0.14 * Math.sin(t * 1.6)), () => { A.path(c, 0, W, x => 332 + dy(L, x) + wob(src(L, x)), H); c.clip(); c.drawImage(heat(), 0, 0); });
    /* 追同一層：白色石灰岩的上下緣發亮 */
    if (L.fm > 0) { c.save(); A.path(c, 0, W, f, H); c.clip(); c.globalAlpha = L.fm * (0.72 + 0.28 * Math.sin(t * 3)); c.lineJoin = 'round';
      [[6, 'rgba(255,214,70,0.35)'], [2.6, YEL]].forEach(([w, col]) => { c.lineWidth = w; c.strokeStyle = col; for (const z of [332, 302]) { A.path(c, 0, W, x => z + dy(L, x) + wob(src(L, x)), undefined, 4); c.stroke(); } }); c.restore(); }

    if (f(90) > YS + 34) A.label(c, tr('海', 'Sea'), 26, YS + 32, BLU, 'left');
    /* 沉積時：層的名字 */
    if (L.bur === 0 && L.dep > 0) LY.forEach(([z0, z1, , , zh, en]) => { const k = A.clamp((z0 - zt) / 30, 0, 1); if (k < 0.8) return; fade((k - 0.8) * 5, () => A.label(c, tr(zh, en), 734, (z0 + z1) / 2 + 8, WHT, 'left', { bg: 'rgba(28,28,24,0.72)' })); });
    /* 下老上新 */
    if (L.dep >= 4 && L.fq === 0) { const yb = Math.min(446, at(0, Z0) - 6), yt = at(0, zt) + 8;
      c.save(); c.lineCap = 'butt'; for (const [w, col, d] of [[9, 'rgba(34,24,18,0.75)', 2], [5, '#fff4dd', 0]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(196, yb + d); c.lineTo(196, yt + 16); c.stroke(); c.beginPath(); c.moveTo(196, yt - d * 2); c.lineTo(208 + d, yt + 20 + d / 2); c.lineTo(184 - d, yt + 20 + d / 2); c.closePath(); c.fill(); } c.restore();
      A.label(c, tr('越上面越新', 'Younger upward'), 224, (yb + yt) / 2 + 8, '#fff4dd', 'left'); }
    /* 溫度計 */
    const hk = hot * (1 - L.fm); fade(hk * 2, () => { thermo(c, 922, 428, 78, hk); A.label(c, tr('越深越熱', 'Hotter deeper'), 890, 436, '#ffd0b8', 'right'); });
    /* 水平擠壓 */
    if (L.run || (L.fq > 0 && L.fq < 1)) { const y = 296, m = 7 * Math.sin(t * 2.6); A.force(c, 128 + m, y, 1, 112, 40); A.force(c, W - 128 - m, y, -1, 112, 40); A.label(c, tr('水平擠壓', 'Horizontal squeeze'), 480, 76, YEL, 'center'); }
    /* 背斜、向斜（還在海底時標在上面；抬升以後標在岩層下面，把天空讓給地形） */
    if (L.fm > 0) {
      const uS = XC + LAM / 2, xS = xOf(L, uS), sea = L.fm * (1 - A.smooth(0, 0.3, L.up)), top = L.fm * A.smooth(0.7, 1, L.up);
      fade(L.fm, () => { c.setLineDash([7, 6]); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,0.9)'; for (const [x, u] of [[480, XC], [xS, uS]]) { c.beginPath(); c.moveTo(x, f(x) + 4); c.lineTo(x, Math.min(456, at(u, Z0) + 14)); c.stroke(); } });
      const an = tr('背斜（向上拱）', 'Anticline (arch)'), sy = tr('向斜（向下凹）', 'Syncline (trough)'), fo = tr('追同一層：白色石灰岩', 'Follow one layer: the white limestone');
      const uR = XC + LAM * 1.5, xR = xOf(L, uR), yR = at(uR, 317);
      fade(sea, () => { A.label(c, an, 480, at(XC, ZT) + 12, YEL, 'center'); A.label(c, sy, xS, at(uS, ZT) + 8, BLU, 'center'); lead(c, xR, 124, xR, yR, YEL); A.label(c, fo, 830, 118, YEL, 'center'); });
      fade(top, () => { A.label(c, an, 480, at(XC, Z0) + 42, YEL, 'center'); A.label(c, sy, xS, at(uS, Z0) + 42, BLU, 'center'); lead(c, xR, 372, xR, yR, YEL); A.label(c, fo, 830, 394, YEL, 'center'); });
    }
    /* 侵蝕以後的地表 */
    fade((L.er - 0.95) * 20, () => { const y = f(480) - 7; c.strokeStyle = c.fillStyle = WHT; c.lineWidth = 3; c.beginPath(); c.moveTo(480, 50); c.lineTo(480, y - 10); c.stroke(); c.beginPath(); c.moveTo(480, y); c.lineTo(472, y - 13); c.lineTo(488, y - 13); c.closePath(); c.fill();
      A.label(c, tr('背斜上面是山谷', 'Valley over the anticline'), 480, 42, WHT, 'center'); A.label(c, tr('地表', 'Ground'), 110, 50, '#cdeab0', 'center'); lead(c, 110, 57, 110, f(110), '#cdeab0'); });

    /* 下面的說明（文字同原檔） */
    const cap = L.er > 0 ? [tr('抬升、侵蝕：褶皺露出地表', 'Uplift and erosion bring the folds to the surface'), tr('地形高低 ≠ 岩層彎曲：要追同一層', 'Landforms ≠ layer shape: follow one layer')]
      : L.fq > 0 ? [tr('岩層慢慢彎曲，沒有斷掉', 'The layers bend slowly without breaking'), tr('褶皺是在地底下形成的', 'Folds form underground')]
      : L.bur > 0 ? [tr('越埋越深：溫度高、壓力大', 'Buried deeper: hotter, higher pressure'), tr('岩層比較能慢慢變形', 'Rock can slowly change shape')]
      : L.dep > 0 ? [tr('原始水平：一層一層平平地堆積', 'Original horizontality: layers settle flat'), tr('下面的比較老，上面的比較新', 'Lower layers are older, upper ones younger')] : null;
    c.fillStyle = 'rgba(15,33,28,0.93)'; const y0 = cap ? 457 : 507; c.fillRect(0, y0, W, H - y0); c.fillStyle = 'rgba(255,224,102,0.6)'; c.fillRect(0, y0, W, 1.5);
    const P = { plate: false }; if (cap) { A.label(c, cap[0], 480, 481, YEL, 'center', P); A.label(c, cap[1], 480, 507, WHT, 'center', P); }
    A.label(c, tr('示意圖不依比例；真正的擠壓要好幾百萬年', 'Not to scale; real squeezing takes millions of years'), 480, 533, '#b9c9c2', 'center', P);
  }
  const old = LABS.fd.cfg.draw; let bad = false;
  LABS.fd.cfg.draw = function (c, t, dt, L) {
    if (bad) return old(c, t, dt, L);
    c.save(); try { draw(c, t, dt, L); c.restore(); } catch (e) { bad = true; console.warn('fold redraw fallback', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; old(c, t, dt, L); }
  };
})();
