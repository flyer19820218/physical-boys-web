/* ==================================================================
   earth_strata_3 分頁三「地質事件時光機」寫實重畫（2026-12-29）
   只換畫面：步驟、按鈕、黃框、狀態（tm、hl、hk、sol、fin）和地層、岩脈、斷層的位置（EV）都沿用原檔；畫錯時自動退回原本的 evDraw。
   岩石、岩脈、甲都只算一次、存起來；整個剖面是時間 tm 的函數，tm 沒變就直接貼上一張。
   第一個畫面（還沒播放）先給「現在看到的剖面」，按下播放才從空空的海底開始堆。
   ================================================================== */
(function () {
  'use strict';
  const A = window.ES3Art; if (!A || typeof LABS === 'undefined' || !LABS.ev) return;
  const { clamp, lerp, smooth, hash, tone, cached } = A;
  const W = 960, H = 540, HZ = 132, ZT = 240, ZB = 620, YEL = '#ffe066', WHT = '#f6f3ea', PINK = '#ff5ab4';
  const COL = { D: '#d9b070', C: '#7d8c7a', B: '#efe7d2', A: '#c58450', K: '#4c5355' };
  const wob = x => 1.4 * Math.sin(x * 0.027) + 0.9 * Math.sin(x * 0.071 + 1) + 0.5 * Math.sin(x * 0.19 + 2);
  const xl = y => EV.DX0 + 1.5 * Math.sin(y * 0.043) + 0.9 * Math.sin(y * 0.13) + 0.5 * Math.sin(y * 0.39 + 1), xr = y => EV.DX1 + 1.5 * Math.sin(y * 0.037 + 2) + 0.9 * Math.sin(y * 0.115 + 1) + 0.5 * Math.sin(y * 0.43);
  const layer = (key, fn) => cached('ev' + key, () => { const s = A.canvas(W, H + 80); fn(s.getContext('2d')); return s; });

  /* ── 時間 tm → 各個面的高度（數字同原檔的 evRock、evCut、evSL、evH） ── */
  const lvl = L => { const n = Math.min(3, L.tm); return n < 1 ? lerp(462, 380, n) : EV.YB - 60 * n; };
  const rough = x => 1.5 * Math.sin(x * 0.17 + 1) + 1.0 * Math.sin(x * 0.41) + 0.7 * Math.sin(x * 0.73 + 2);
  const ef = x => evEf(x) - 1 + rough(x);
  const cutQ = L => clamp((evPh(L, 5) - 0.35) / 0.65, 0, 1);
  function cut(L, x) { const q = cutQ(L); return q > 0 ? lerp(248, ef(x), q) + Math.sin(Math.PI * q) * (13 * Math.sin(x * 0.019 + 0.6) + 7 * Math.sin(x * 0.047 + 2) + 2 * rough(x * 1.4)) : -1e9; }
  function rock(L, x) {
    const D = evD(L); let y = lvl(L) + wob(x);
    if (D.y > 0) y = x < EV.XF ? y : x >= EV.XF + D.x ? EV.YF + D.y + wob(x - D.x) : EV.YF + (x - EV.XF) / EV.CT;
    return Math.max(y, cut(L, x));
  }
  const top7 = (L, x) => { const h = evH(L); return h === null ? 1e9 : h + 0.6 * wob(x * 1.3); };
  const surf = (L, x) => Math.min(rock(L, x), top7(L, x));

  /* ── 只算一次的岩石 ── */
  const strip = () => A.strata('events', [{ z0: ZB, z1: 380, kind: 'ss', col: COL.D }, { z0: 380, z1: 320, kind: 'sh', col: COL.C }, { z0: 320, z1: 260, kind: 'ls', col: COL.B, shells: 46 }], { w: W, zTop: ZT, zBot: ZB, wob });
  const beds = () => layer('beds', c => { c.drawImage(strip().cv, 0, ZT); c.lineWidth = 0.9;
    [[380, 470], [320, 380], [260, 320]].forEach(([a, b], j) => { for (let i = 0; i < 15; i++) { const x = hash(i * 17.9 + j * 7) * W, y0 = a + 5, h = (b - a - 9) * (0.4 + 0.6 * hash(i * 4.4 + j)), k = (hash(i * 6.1) - 0.5) * 8; /* 天然的細裂紋 */
      for (const [o, col] of [[1, 'rgba(255,248,230,0.22)'], [0, 'rgba(36,24,18,0.34)']]) { c.strokeStyle = col; c.beginPath(); c.moveTo(x + o, y0); c.lineTo(x + k * 0.6 + o, y0 + h * 0.45); c.lineTo(x + k * 0.4 + o, y0 + h * 0.6); c.lineTo(x + k + o, y0 + h); c.stroke(); } } }); });
  function dikePath(c, yt, yb, tip) { c.beginPath(); c.moveTo(xl(yb), yb); for (let y = yb; y > yt + tip; y -= 3) c.lineTo(xl(y), y); if (tip) { const m = (EV.DX0 + EV.DX1) / 2; c.quadraticCurveTo(xl(yt), yt + tip * 0.3, m, yt); c.quadraticCurveTo(xr(yt), yt + tip * 0.3, xr(yt + tip), yt + tip); } else { c.lineTo(xl(yt), yt); c.lineTo(xr(yt), yt); } for (let y = yt + tip; y < yb; y += 3) c.lineTo(xr(y), y); c.lineTo(xr(yb), yb); c.closePath(); }
  /* 烘烤帶：岩漿把兩邊的圍岩烤得變紅、變硬，越靠近岩脈越明顯 */
  const baked = () => layer('baked', c => { const x0 = 560, w = 96, im = c.createImageData(w, ZB - 256); for (let y = 0; y < im.height; y++) { const Y = y + 256, l = xl(Y), r = xr(Y); for (let x = 0; x < w; x++) { const X = x + x0, d = X < l ? l - X : X > r ? X - r : 0, k = (y * w + x) * 4, v = A.noise(x, y, 9, 7, 96, 364, 81), th = 17 + v * 12, a = Math.pow(clamp(1 - d / th, 0, 1), 1.3); im.data[k] = 142 + v * 40; im.data[k + 1] = 58 + v * 34; im.data[k + 2] = 34; im.data[k + 3] = 200 * a; } } c.putImageData(im, x0, 256); });
  /* 岩脈：深灰色火成岩，互相交錯的長石、輝石結晶；邊緣冷得快，所以比較細、比較黑 */
  const dike = () => layer('dike', c => {
    c.save(); dikePath(c, 254, ZB, 0); c.clip(); const x0 = 584, w = 46, im = c.createImageData(w, ZB - 250);
    for (let y = 0; y < im.height; y++) for (let x = 0; x < w; x++) { const Y = y + 250, e = Math.min(x + x0 - xl(Y), xr(Y) - x - x0), m = smooth(0, 7, e), s = (0.66 + 0.4 * m) * (1 + A.noise(x, y, 3, 3, 46, 370, 83) * 0.6 * m + A.noise(x, y, 14, 18, 46, 370, 85) * 0.25 + (hash(x * 1.7 + y * 91.3) - 0.5) * 0.24), k = (y * w + x) * 4; im.data[k] = 82 * s; im.data[k + 1] = 90 * s; im.data[k + 2] = 92 * s; im.data[k + 3] = 255; }
    const s = A.canvas(w, ZB - 250); s.getContext('2d').putImageData(im, 0, 0); c.drawImage(s, x0, 250); c.lineCap = 'round';
    for (let i = 0; i < 1500; i++) { const y = 254 + hash(i * 1.37) * 360, u = hash(i * 2.71), x = lerp(xl(y), xr(y), u), e = smooth(0.04, 0.3, Math.min(u, 1 - u)), l = (0.8 + 3.4 * hash(i * 3.9)) * (0.25 + 0.75 * e), a = hash(i * 5.3) * 3.14, g = hash(i * 7.1);
      c.strokeStyle = g < 0.6 ? `rgba(222,228,218,${0.25 + 0.55 * e * hash(i * 8.7)})` : g < 0.85 ? 'rgba(24,30,32,0.7)' : 'rgba(112,140,108,0.75)'; c.lineWidth = g < 0.6 ? 1 : 1.7; c.beginPath(); c.moveTo(x - Math.cos(a) * l, y - Math.sin(a) * l); c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke(); }
    c.lineWidth = 0.9; for (let y = 268; y < ZB; y += 15 + 12 * hash(y)) { const k = (hash(y * 2.1) - 0.5) * 6; c.strokeStyle = 'rgba(18,22,24,0.7)'; c.beginPath(); c.moveTo(xl(y), y); c.lineTo(607, y + k); c.lineTo(xr(y), y + k * 0.4); c.stroke(); } /* 冷卻收縮的裂縫 */
    c.restore(); c.save(); c.beginPath(); c.rect(0, 256, W, ZB); c.clip(); dikePath(c, 250, ZB + 4, 0); c.strokeStyle = 'rgba(22,24,26,0.9)'; c.lineWidth = 1.6; c.stroke(); c.restore();
  });
  const allRock = () => layer('all', c => { c.drawImage(beds(), 0, 0); c.save(); c.globalCompositeOperation = 'source-atop'; c.drawImage(baked(), 0, 0); c.restore(); c.drawImage(dike(), 0, 0); });
  function clast(c, x, y, r, col, s) { const n = 9, sq = 0.62 + 0.25 * hash(s), a0 = (hash(s * 2.3) - 0.5) * 0.7; const P = (k, ox, oy) => { c.beginPath(); for (let j = 0; j <= n; j++) { const a = j / n * 6.283, q = r * k * (0.88 + 0.2 * hash(s + (j % n) * 3.7)), u = Math.cos(a) * q, v = Math.sin(a) * q * sq, X = x + ox + u * Math.cos(a0) - v * Math.sin(a0), Y = y + oy + u * Math.sin(a0) + v * Math.cos(a0); j ? c.lineTo(X, Y) : c.moveTo(X, Y); } c.closePath(); };
    P(1.05, 0.6, 1.2); c.fillStyle = 'rgba(48,28,16,0.55)'; c.fill(); P(1, 0, 0); c.fillStyle = tone(col, (hash(s * 5.1) - 0.5) * 0.3); c.fill(); c.strokeStyle = 'rgba(44,28,18,0.65)'; c.lineWidth = 0.8; c.stroke(); P(0.55, -r * 0.18, -r * 0.2); c.fillStyle = 'rgba(255,250,232,0.22)'; c.fill(); }
  /* 甲：粗砂岩；底部有一層礫石，是從下面的乙、丙、岩脈侵蝕下來的碎塊 */
  const bedA = () => layer('A', c => {
    c.save(); A.path(c, 0, W, ef, 200, 2); c.clip(); c.drawImage(A.rock('ss', COL.A, 960, 128), 0, 206); 
    for (let i = 0; i < 6; i++) { const y = 246 + i * 11, f = x => y + 2 * Math.sin(x * 0.013 + i * 1.7) + 1.2 * Math.sin(x * 0.041 + i); A.path(c, 0, W, f, undefined, 6); c.strokeStyle = i % 2 ? 'rgba(92,48,24,0.4)' : 'rgba(255,226,180,0.3)'; c.lineWidth = 1.3; c.stroke(); }
    for (let i = 0; i < 230; i++) { const x = hash(i * 1.61 + 3) * W, p = hash(i * 2.83), y = lerp(240, 298, Math.sqrt(p)); clast(c, x, y, 1 + 1.7 * hash(i * 3.3), [COL.B, '#a9977c', '#8d6a4e', COL.C][i % 4], i * 1.3); }
    const pick = [COL.B, COL.C, COL.B, COL.K, '#b39a78', COL.B, '#8f6b50'];
    for (let r = 2; r >= 0; r--) for (let x = -4, i = r * 300; x < W + 6; i++) { const q = [6.2, 4.2, 2.9][r] * (0.65 + 0.6 * hash(i * 4.3)), y = ef(x) - [3.6, 10.5, 16][r] - (hash(i * 2.1) - 0.5) * 4; if (!r || hash(i * 7.7) < [1, 0.8, 0.55][r]) clast(c, x, y, q, pick[Math.floor(hash(i * 9.1) * 7)], i * 1.9 + r); x += q * 1.75 + 1; }
    c.restore();
  });
  /* 斷層帶：磨碎的角礫（畫在固定的斷層面上） */
  const breccia = () => layer('brec', c => { for (let y = 250; y < ZB; y += 1.5) { const w = 3.4 + 1.8 * hash(Math.floor(y / 7)) + Math.sin(y * 0.21); c.fillStyle = 'rgba(66,50,42,0.75)'; c.fillRect(evXf(y) - w, y, w * 2, 2); }
    for (let i = 0; i < 420; i++) { const y = 250 + hash(i * 1.7) * 360, u = (hash(i * 2.9) + hash(i * 3.7) - 1) * 9, r = 1.2 + 2.2 * hash(i * 4.3), n = 4 + Math.floor(hash(i * 7.7) * 3), a0 = hash(i * 5.9) * 6; c.beginPath(); for (let j = 0; j < n; j++) c.lineTo(evXf(y) + u + Math.cos(a0 + j / n * 6.28) * r, y + Math.sin(a0 + j / n * 6.28) * r * 0.85); c.closePath(); c.fillStyle = tone(y < 330 ? COL.B : y < 395 ? COL.C : COL.D, (hash(i * 8.3) - 0.5) * 0.5); c.fill(); c.strokeStyle = 'rgba(38,26,20,0.55)'; c.lineWidth = 0.7; c.stroke(); } });
  const depth = () => layer('depth', c => { let g = c.createLinearGradient(0, 220, 0, 520); g.addColorStop(0, 'rgba(28,18,16,0)'); g.addColorStop(1, 'rgba(28,18,16,0.26)'); c.fillStyle = g; c.fillRect(0, 0, W, H); g = c.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(24,16,14,0.25)'); g.addColorStop(0.06, 'rgba(24,16,14,0)'); g.addColorStop(0.94, 'rgba(24,16,14,0)'); g.addColorStop(1, 'rgba(24,16,14,0.25)'); c.fillStyle = g; c.fillRect(0, 0, W, H); });
  /* 露出水面時，剖面後方的陸地：遠山＋一片裸露的荒地 */
  const country = () => layer('country', c => { A.hills(c, 0, W, 176, 66, '#93b3c0', 1.3); A.hills(c, 0, W, 190, 52, '#87a398', 4.1); const y0 = x => 192 - 9 * Math.sin(x * 0.009 + 1) - 5 * Math.sin(x * 0.027), g = c.createLinearGradient(0, 180, 0, 300); g.addColorStop(0, '#a3ac8e'); g.addColorStop(0.45, '#b9ab84'); g.addColorStop(1, '#c9b68e'); A.path(c, 0, W, y0, H); c.fillStyle = g; c.fill(); c.save(); c.clip();
    for (let i = 0; i < 1500; i++) { const p = hash(i * 1.9), y = 180 + p * p * 140, x = hash(i * 2.7) * W, q = (y - 176) / 120; c.fillStyle = hash(i * 3.3) < 0.55 ? `rgba(98,84,54,${0.1 + 0.16 * hash(i)})` : 'rgba(255,246,216,0.2)'; c.fillRect(x, y, 5 + 30 * q * hash(i * 5.7), 0.7 + 1.5 * q); }
    for (let i = 0; i < 150; i++) { const x = hash(i * 4.9) * W, y = 194 + 50 * hash(i * 6.3), r = 1.2 + (y - 190) * 0.035; c.fillStyle = 'rgba(74,96,58,0.75)'; c.beginPath(); c.ellipse(x, y, r * 1.7, r, 0, 0, 6.3); c.fill(); } c.restore(); });

  /* ── 某一個時間 tm 的剖面（tm 沒變就不重畫） ── */
  function paint(G, tm) {
    if (G.cv && G.tm === tm) return G;
    if (!G.cv) { G.cv = A.canvas(W, H); G.rk = A.canvas(W, H); G.T = new Float32Array(W / 2 + 12); G.R = new Float32Array(W / 2 + 12); }
    const L = { tm }, c = G.cv.getContext('2d'), k = G.rk.getContext('2d'), SL = evSL(L), D = evD(L), T = G.T, R = G.R, rd = B => x => { const q = clamp(x / 2, 0, B.length - 1.01), i = Math.floor(q); return B[i] + (B[i + 1] - B[i]) * (q - i); };
    for (let i = 0; i < T.length; i++) { R[i] = rock(L, i * 2); T[i] = Math.min(R[i], top7(L, i * 2)); }
    const f = rd(T), fr = rd(R); G.f = f; G.fr = fr; G.SL = SL; G.tm = tm;
    const p3 = evPh(L, 3), p4 = evPh(L, 4), p5 = evPh(L, 5), h7 = evH(L), sky = A.sky(W, 170, HZ);
    c.drawImage(sky, 0, 0); if (SL > 171) { c.save(); c.globalAlpha = smooth(170, 205, SL); c.drawImage(A.sky(W, 340, HZ), 0, HZ, W, SL - HZ, 0, HZ, W, SL - HZ); c.globalAlpha = 1; if (SL < 205) c.drawImage(sky, 0, HZ + 30, W, 8, 0, 169, W, SL - 168); c.restore(); }
    const dry = smooth(225, 330, SL); if (dry > 0) { c.save(); c.globalAlpha = dry; c.drawImage(country(), 0, 0); c.restore(); }
    A.sea(c, 0, W, SL, f, 320);
    /* 剖面後方的地面：露出什麼岩石就是什麼顏色 */
    const colAt = x => { if (top7(L, x) < R[Math.min(R.length - 1, x >> 1)]) return COL.A; if (p3 >= 0.7 && x > EV.DX0 + D.x && x < EV.DX1 + D.x) return COL.K; return tm < 1 ? COL.D : tm < 2 ? COL.C : COL.B; };
    const back = A.topFace(c, 0, W, f, 22, colAt, 2);
    if (SL < 338) { c.save(); c.beginPath(); c.rect(0, SL, W, H); c.clip(); A.path(c, 0, W, x => back(x) - 1.5); for (let x = W; x >= 0; x -= 4) c.lineTo(x, f(x)); c.closePath(); c.fillStyle = 'rgba(24,92,124,0.5)'; c.fill(); A.path(c, 0, W, x => back(x) - 2); for (let x = W; x >= 0; x -= 4) c.lineTo(x, back(x) + 8); c.closePath(); c.fillStyle = 'rgba(28,98,132,0.45)'; c.fill(); c.restore(); }
    /* 剖面正面：先畫在另一張，再把地表以上擦掉 */
    k.globalCompositeOperation = 'source-over'; k.globalAlpha = 1; k.clearRect(0, 0, W, H);
    const src = p3 >= 1 ? allRock() : beds();
    if (D.y <= 0) k.drawImage(src, 0, 0);
    else { const side = (hw, y0) => { k.beginPath(); k.moveTo(evXf(y0) + (hw ? 0 : 1), y0); k.lineTo(evXf(H + 60) + (hw ? 0 : 1), H + 60); k.lineTo(hw ? W + 60 : -60, H + 60); k.lineTo(hw ? W + 60 : -60, y0); k.closePath(); k.clip(); };
      k.save(); side(false, 60); k.drawImage(src, 0, 0); k.restore(); k.save(); side(true, 60); k.drawImage(src, D.x, D.y); k.restore(); }
    if (p3 > 0 && p3 < 1) { const yt = lerp(H, EV.YF, Math.min(1, p3 / 0.7)), cool = smooth(0.7, 1, p3), tip = 34 * (1 - smooth(0.55, 0.7, p3)); 
      k.save(); k.beginPath(); k.rect(0, yt + tip * 0.6, W, H); k.clip(); k.globalCompositeOperation = 'source-atop'; k.globalAlpha = smooth(0.1, 0.8, p3); k.drawImage(baked(), 0, 0); k.restore();
      if (cool < 1) { k.save(); k.globalAlpha = 0.75 * (1 - cool); k.beginPath(); k.rect(0, yt - 12, W, H); k.clip(); const g = k.createLinearGradient(552, 0, 662, 0); g.addColorStop(0, 'rgba(255,110,30,0)'); g.addColorStop(0.36, 'rgba(255,128,40,0.8)'); g.addColorStop(0.64, 'rgba(255,128,40,0.8)'); g.addColorStop(1, 'rgba(255,110,30,0)'); k.globalCompositeOperation = 'source-atop'; k.fillStyle = g; k.fillRect(552, yt - 12, 110, H); k.restore(); }
      k.save(); dikePath(k, yt - 1, H + 20, tip); k.clip(); k.drawImage(dike(), 0, 0);
      if (cool < 1) { k.globalAlpha = Math.pow(1 - cool, 0.7); let g = k.createLinearGradient(EV.DX0 - 2, 0, EV.DX1 + 2, 0); g.addColorStop(0, '#c8371a'); g.addColorStop(0.28, '#f98a2c'); g.addColorStop(0.5, '#ffdf7e'); g.addColorStop(0.72, '#f98a2c'); g.addColorStop(1, '#c8371a'); k.fillStyle = g; k.fillRect(570, yt - 4, 80, H);
        for (let i = 0; i < 46; i++) { const y = 262 + i * 6.3 - tm * 60 % 6.3, x = 607 + 9 * Math.sin(i * 2.4); k.fillStyle = i % 3 ? 'rgba(255,246,190,0.4)' : 'rgba(150,34,16,0.35)'; k.beginPath(); k.ellipse(x, y, 1.8 + 3 * hash(i), 5 + 6 * hash(i * 2.2), 0.2 * Math.sin(i), 0, 6.3); k.fill(); } }
      k.restore(); }
    /* 斷層帶、斷層線（從深處往上裂開） */
    if (p4 > 0) { const q = Math.min(1, p4 / 0.3), y1 = lerp(H, EV.YF, q); k.save(); k.beginPath(); k.rect(0, y1, W, H); k.clip(); k.globalAlpha = 0.35 + 0.65 * smooth(0.3, 0.7, p4); k.drawImage(breccia(), 0, 0); k.globalAlpha = 1; k.lineCap = 'round'; [[5, 'rgba(48,14,36,0.7)'], [3, PINK]].forEach(([w, col]) => { k.lineWidth = w; k.strokeStyle = col; k.beginPath(); k.moveTo(evXf(H), H); k.lineTo(evXf(y1), y1); k.stroke(); }); k.restore(); }
    k.globalCompositeOperation = 'destination-out'; k.fillStyle = '#ffffff'; A.path(k, 0, W, fr, -2, 2); k.fill(); k.globalCompositeOperation = 'source-over';
    /* 甲填在侵蝕面上 */
    if (h7 !== null) { k.save(); k.beginPath(); for (let x = 0; x <= W; x += 2) k.lineTo(x, Math.min(f(x), fr(x))); for (let x = W; x >= 0; x -= 2) k.lineTo(x, fr(x) + 0.5); k.closePath(); k.clip(); k.drawImage(bedA(), 0, 0); k.restore(); }
    if (p5 >= 1) { A.path(k, 0, W, fr, undefined, 2); k.lineJoin = 'round'; k.strokeStyle = 'rgba(44,24,16,0.9)'; k.lineWidth = 2.6; k.stroke(); }
    k.globalCompositeOperation = 'source-atop'; k.drawImage(depth(), 0, 0); k.globalCompositeOperation = 'source-over';
    c.drawImage(G.rk, 0, 0);
    A.path(c, 0, W, x => f(x) + 2.6, undefined, 2); c.lineJoin = 'round'; c.strokeStyle = 'rgba(40,26,18,0.3)'; c.lineWidth = 3; c.stroke(); A.path(c, 0, W, f, undefined, 2); c.strokeStyle = 'rgba(255,246,222,0.75)'; c.lineWidth = 1.3; c.stroke();
    return G;
  }
  const NOW = {}, END = {};

  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function lead(c, x0, y0, x1, y1, col) { c.save(); c.strokeStyle = 'rgba(22,30,28,0.75)'; c.lineWidth = 4.4; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.strokeStyle = c.fillStyle = col; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(x1, y1, 4.5, 0, 6.3); c.fill(); c.restore(); }
  /* 上方七個事件（位置、亮法同原檔；編號改放在格子上緣的小圓裡，字才能放到 22px） */
  function chips(c, L) {
    const en = currentLang === 'en', y = en ? 42 : 46, h = en ? 54 : 32;
    EV.EVT.forEach(([zh, e], i) => { const x = 62 + i * 120, w = 112, p = evPh(L, i), sol = i >= 7 - L.sol;
      rr(c, x, y, w, h, 8); c.fillStyle = 'rgba(16,34,32,0.84)'; c.fill();
      if (p > 0) { c.save(); c.clip(); c.fillStyle = p >= 1 ? 'rgba(48,164,186,0.6)' : 'rgba(48,164,186,0.85)'; c.fillRect(x, y, w * p, h); c.restore(); }
      rr(c, x, y, w, h, 8); c.strokeStyle = sol ? YEL : p > 0 ? '#7ff0ff' : 'rgba(246,243,234,0.45)'; c.lineWidth = sol ? 2.8 : 1.8; c.stroke();
      const o = { plate: false }, col = p > 0 || sol ? '#ffffff' : '#c3d0ca', m = e.split(' ');
      if (!en) A.label(c, zh, x + w / 2, y + 24, col, 'center', o);
      else if (m.length < 2) A.label(c, e, x + w / 2, y + 34, col, 'center', o);
      else { const j = m.length > 2 ? 2 : 1; A.label(c, m.slice(0, j).join(' '), x + w / 2, y + 23, col, 'center', o); A.label(c, m.slice(j).join(' '), x + w / 2, y + 46, col, 'center', o); }
      if (sol) { c.fillStyle = YEL; c.beginPath(); c.arc(x + w / 2, 27, 14, 0, 6.3); c.fill(); c.strokeStyle = '#4a3a10'; c.lineWidth = 1.4; c.stroke(); A.label(c, String(i + 1), x + w / 2, 35, '#33270a', 'center', o); } });
  }

  function draw(c, t, dt, L) {
    const first = L.i === 0 && L.tm === 0 && !L.cur, S = first ? { tm: 7 } : L, fin = L.fin > 0.5, pre = i => fin ? `${i}. ` : '';
    const G = first ? paint(END, 7) : paint(NOW, L.tm), f = G.f, fr = G.fr, pul = L.hk * (0.68 + 0.32 * Math.sin(t * 5)), tm = S.tm;
    c.drawImage(G.cv, 0, 0); A.seaLive(c, 0, W, G.SL, f, t);
    /* 沉積中、侵蝕中的顆粒 */
    if (tm > 0 && tm < 3) { const p = tm % 1; A.sediment(c, 0, W, G.SL, f, t, [COL.D, COL.C, COL.B][Math.floor(tm)], 420, Math.min(1, p * 8, (1 - p) * 8)); }
    const p7 = clamp((evPh(S, 6) - 0.3) / 0.7, 0, 1); if (p7 > 0 && p7 < 1) A.sediment(c, 0, W, G.SL, f, t, COL.A, 420, Math.min(1, p7 * 8, (1 - p7) * 8));
    const q5 = cutQ(S); if (q5 > 0.01 && q5 < 0.99) { const a = Math.min(1, q5 * 6, (1 - q5) * 6); c.save(); c.globalAlpha = a;
      for (let i = 0; i < 170; i++) { const h = hash(i), x = (hash(i * 1.7) * W + t * (40 + 55 * h)) % W, s = 1.5 + 2.8 * hash(i * 4.1); c.fillStyle = tone([COL.B, COL.C, COL.B, '#a58c6c'][i % 4], h * 0.3 - 0.2); c.fillRect(x, f(x) - 2 - Math.pow(hash(i * 2.3), 2) * 14 - Math.abs(Math.sin(t * 5 + i)) * 2, s, s * 0.8); }
      c.strokeStyle = 'rgba(232,244,250,0.42)'; c.lineWidth = 1.2; c.beginPath(); for (let i = 0; i < 90; i++) { const p = (hash(i * 3.7) + t * 1.5) % 1, x = hash(i * 1.3) * (W + 60), y = 90 + p * 170; c.moveTo(x - p * 34, y); c.lineTo(x - p * 34 - 3, y + 15); } c.stroke(); c.restore(); }
    /* 證據亮起來 */
    if (L.hl && !first && L.hk > 0) { c.save(); c.globalAlpha = pul; c.lineJoin = 'round'; const glow = P => [[8, 'rgba(255,214,70,0.4)'], [3.4, YEL]].forEach(([w, col]) => { c.lineWidth = w; c.strokeStyle = col; P(); c.stroke(); });
      if (L.hl === 'jia' && evH(L) !== null) glow(() => { c.beginPath(); let on = false; for (let x = 4; x <= W - 4; x += 4) { c.lineTo(x, f(x) + 1); on = true; } for (let x = W - 4; x >= 4; x -= 4) c.lineTo(x, fr(x)); if (on) c.closePath(); });
      if (L.hl === 'ero' && evPh(L, 5) > 0.99) glow(() => A.path(c, 0, W, fr, undefined, 2));
      if (L.hl === 'fault' && evPh(L, 4) > 0) { const y1 = lerp(H, Math.max(EV.YF, fr(evXf(EV.YF))), Math.min(1, evPh(L, 4) / 0.3)); glow(() => { c.beginPath(); c.moveTo(evXf(H), H); c.lineTo(evXf(y1), y1); }); }
      if (L.hl === 'dike' && evPh(L, 3) > 0) { const yt = lerp(H, EV.YF, Math.min(1, evPh(L, 3) / 0.7)); glow(() => dikePath(c, yt, H, 0)); }
      if (L.hl === 'lay' && L.tm > 0) [380, 320].forEach((y, i) => { if (L.tm > i + 1) glow(() => A.path(c, 0, W, x => y + wob(x), undefined, 4)); }), glow(() => A.path(c, 0, W, x => f(x) + 1, undefined, 4));
      c.restore(); }

    /* 名字 */
    const bg = { bg: 'rgba(28,28,24,0.78)' };
    EV.LY.forEach(([y0, , , , zh, en], i) => { if (tm <= i) return; const s = pre(i + 1) + tr(zh, en), a = Math.max(f(90), fr(90), y0 - 60); if (y0 - a >= 27) { A.label(c, s, 88, (y0 + a) / 2 + 8, WHT, 'left', bg); return; }
      const D = evD(S), b = y0 + D.y, a2 = Math.max(fr(690), y0 - 60 + D.y); if (tm > 5 && b - a2 >= 27) A.label(c, s, 676, b - 5, WHT, 'left', bg); }); /* 下盤的乙被削得太薄：改標在上盤 */
    if (evH(S) !== null && fr(90) - f(90) > 27) A.label(c, pre(7) + tr('甲', 'A'), 88, (f(90) + fr(90)) / 2 + 8, WHT, 'left', bg);
    const p3 = evPh(S, 3); if (p3 > 0.2 && p3 < 0.7) A.label(c, tr('岩漿往上鑽', 'Magma forcing up'), EV.DX0 - 30, 416, '#ffd08a', 'right'); else if (p3 >= 0.7) { lead(c, 508, 404, 600, 404, '#e8eef0'); A.label(c, pre(4) + tr('岩脈', 'Dike'), 508, 412, '#e8eef0', 'right'); };
    if (evPh(S, 4) > 0.3) { lead(c, 508, 347, evXf(347), 347, '#ffd0ea'); A.label(c, pre(5) + tr('斷層', 'Fault'), 508, 355, '#ffd0ea', 'right'); }
    if (evPh(S, 5) > 0.99) { const x = fin ? 238 : 226; lead(c, x, 336, x, fr(x), '#fff4dd'); A.label(c, pre(6) + tr('侵蝕面', 'Erosion surface'), x, 355, '#fff4dd', 'center'); }
    /* 按下播放：完成的剖面淡出，回到還沒有岩層的海底 */
    if (L.i === 0 && L.cur && L.tm < 0.3) { c.save(); c.globalAlpha = 1 - smooth(0, 0.3, L.tm); c.drawImage(paint(END, 7).cv, 0, 0); c.restore(); }
    chips(c, L);
    if (first) A.label(c, tr('現在看到的剖面', 'The section as we see it today'), 480, 120, YEL, 'center');
    if (L.hl && L.sol < 7) A.label(c, tr('⏪ 倒帶判讀：從最新的開始', '⏪ Reading backwards: newest first'), 480, 122, '#bfefff', 'center');

    /* 下面的說明（文字同原檔） */
    const now = L.tm > 0 && L.tm < 7 && !L.hl ? Math.min(6, Math.floor(L.tm)) : -1, flat = ['海底一層一層平平地堆積', 'Layers settle flat on the sea floor'];
    const sub = [flat, flat, flat, ['岩漿切穿丁、丙、乙，冷卻成岩脈', 'Magma cuts through D, C, B and cools into a dike'], ['岩層裂開、錯動：斷層', 'The rock breaks and slips: a fault'], ['地殼抬升、露出水面 → 風化侵蝕', 'The crust rises out of the sea → weathering and erosion'], ['又沉到水下，甲沉積在侵蝕面上', 'Back under water: A settles on the erosion surface']];
    const why = { jia: ['岩脈、斷層都沒有穿過甲 → 甲最新', 'Neither the dike nor the fault cuts A → A is youngest'], ero: ['侵蝕面削平了乙、岩脈、斷層的頂端', 'The erosion surface planes off B, the dike and the fault'], fault: ['斷層錯開了岩脈 → 斷層比岩脈晚', 'The fault offsets the dike → the fault is younger'], dike: ['岩脈切穿丁、丙、乙 → 岩脈比它們晚', 'The dike cuts D, C and B → it is younger'], lay: ['沒被擾動的沉積岩：下老上新 → 丁最老', 'Undisturbed layers: older below → D is oldest'] };
    const cap = L.hl ? why[L.hl] : now >= 0 ? sub[now] : L.fin > 0 ? ['老 → 新：丁、丙、乙、岩脈、斷層、侵蝕、甲', 'Old → new: D, C, B, dike, fault, erosion, A'] : null, y0 = cap || (L.cur && L.tm < 1) ? 462 : 507, P = { plate: false };
    c.fillStyle = 'rgba(15,33,28,0.95)'; c.fillRect(0, y0, W, H - y0); c.fillStyle = 'rgba(255,224,102,0.6)'; c.fillRect(0, y0, W, 1.5);
    if (cap) { c.save(); c.globalAlpha = L.hl ? Math.max(0.2, L.hk) : 1; A.label(c, tr(cap[0], cap[1]), 480, 497, L.hl ? YEL : WHT, 'center', { plate: false, size: 25 }); c.restore(); }
    A.label(c, tr('示意圖不依比例；每個事件之間可能隔了幾百萬年', 'Not to scale; millions of years may separate the events'), 480, 531, '#b9c9c2', 'center', P);
  }
  const old = LABS.ev.cfg.draw; let bad = false;
  LABS.ev.cfg.draw = function (c, t, dt, L) {
    if (bad) return old(c, t, dt, L);
    c.save(); try { draw(c, t, dt, L); c.restore(); } catch (e) { bad = true; console.warn('events redraw fallback', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; old(c, t, dt, L); }
  };
})();
