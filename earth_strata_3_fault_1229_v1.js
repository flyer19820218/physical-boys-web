/* ==================================================================
   earth_strata_3 分頁二「斷層錯動」寫實重畫（2026-12-29）
   只換畫面：步驟、按鈕、黃框、狀態（mode、d、cr、ld、eq、dir、cmp）和立體圖的尺寸（FT、ftP、ftXf、ftDisp）都沿用原檔；
   畫錯時自動退回原本的 ftDraw。
   岩塊是平行投影，所以每個面都只畫一次、存起來，錯動時整塊平移；力量累積時整塊微微變形，斷開的瞬間彈回去。
   ================================================================== */
(function () {
  'use strict';
  const A = window.ES3Art; if (!A || typeof LABS === 'undefined' || !LABS.ft) return;
  const W = 960, H = 540, G = FT.MAIN, OX = G.ox, OY = G.oy, WB = FT.WB, HB = FT.HB, DB = FT.DB, KX = FT.KX, KY = FT.KY;
  const PINK = '#ff5ab4', YEL = '#ffe066', WHT = '#f6f3ea', { clamp, lerp, smooth, hash, tone, cached } = A;
  const P = (x, y, z, D) => ftP(G, [x, y, z], D), mir = m => m === 's' ? 's' : 'n', xf = (g, y) => ftXf(g, y);
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); };
  const layer = (key, fn) => cached('ft' + key, () => { const s = A.canvas(W, H); fn(s.getContext('2d')); return s; });
  const wob = u => 1.3 * Math.sin(u * 0.027) + 0.9 * Math.sin(u * 0.071 + 1) + 0.5 * Math.sin(u * 0.19 + 2);
  const gnd = u => 1.1 * Math.sin(u * 0.05 + 1) + 0.8 * Math.sin(u * 0.13); /* 地面邊緣的小起伏 */
  /* 岩層攤平成一長條：前 560 是正面，後 260 接到右面，轉角的層理接得起來（層的順序、深度同原檔） */
  const strip = () => A.strata('fault', FT.LY.map((l, i) => ({ z0: i === 5 ? 250 : l[1], z1: i ? l[0] : -20, kind: l[2], col: l[2] === 'ls' ? '#eee6d3' : l[3], shells: l[2] === 'ls' ? 36 : 0 })).reverse(), { w: WB + DB, zTop: -8, zBot: HB, wob });

  /* 剖面最上面的土壤、草根；o＝起點的橫座標 */
  function soil(c, x0, x1, o, grass) {
    const th = x => 7 + 1.8 * Math.sin((x + o) * 0.047) + 1.3 * Math.sin((x + o) * 0.17), f = x => gnd(x + o);
    [[1, '#7a5636'], [0.52, '#4a3524']].forEach(([k, col]) => { A.path(c, x0, x1, x => f(x) - 0.5, undefined, 3); for (let x = x1; x >= x0; x -= 3) c.lineTo(x, f(x) + th(x) * k); c.closePath(); c.fillStyle = col; c.fill(); });
    for (let x = x0; x < x1; x += 5) { c.fillStyle = hash(x + o) < 0.5 ? 'rgba(214,186,140,0.55)' : 'rgba(34,24,16,0.4)'; c.fillRect(x + 4 * hash(x * 1.3), f(x) + th(x) * (0.35 + 0.5 * hash(x * 2.1)), 1.8, 1.3); }
    c.lineWidth = 0.8; c.strokeStyle = 'rgba(58,40,24,0.65)'; c.beginPath(); for (let x = x0 + 4; x < x1; x += 9) { c.moveTo(x, f(x) + 3); c.lineTo(x + (hash(x) - 0.5) * 5, f(x) + 7 + 7 * hash(x * 3.7)); } c.stroke();
    if (grass) { c.lineWidth = 1.1; [['#48702f', 0], ['#8db254', 1.4]].forEach(([col, q]) => { c.strokeStyle = col; c.beginPath(); for (let x = x0 + q; x < x1; x += 2.8) { const y = f(x) + 1.5; c.moveTo(x, y); c.lineTo(x + (hash(x + q) - 0.5) * 2.6, y - 2.5 - 3 * hash(x * 0.7 + q)); } c.stroke(); }); }
  }
  const frontAll = () => layer('front', c => { c.translate(OX, OY); c.drawImage(strip().cv, 0, 0, WB, HB + 8, 0, -8, WB, HB + 8);
    const g = c.createLinearGradient(0, 0, 0, HB); g.addColorStop(0, 'rgba(255,240,206,0.08)'); g.addColorStop(0.35, 'rgba(30,20,16,0)'); g.addColorStop(1, 'rgba(26,18,18,0.3)'); c.fillStyle = g; c.fillRect(0, 0, WB, HB);
    c.globalCompositeOperation = 'destination-out'; c.fillStyle = '#ffffff'; c.fillRect(0, -9, WB, 9); c.globalCompositeOperation = 'source-over'; /* 地面以上清掉，再補土壤和草 */
    joints(c, 0, WB, 5); soil(c, 0, WB, 0, true); c.fillStyle = 'rgba(255,246,226,0.3)'; c.fillRect(WB - 1.4, 2, 1.4, HB - 2); c.fillStyle = 'rgba(30,20,16,0.45)'; c.fillRect(0, HB - 1.6, WB, 1.6); });
  /* 岩石天然的節理（細裂紋） */
  function joints(c, x0, x1, seed) { c.save(); c.lineWidth = 0.9; for (let i = 0; i < (x1 - x0) / 13; i++) { const l = FT.LY[Math.floor(hash(i * 2.7 + seed) * 6)], x = x0 + hash(i * 1.9 + seed) * (x1 - x0), y0 = l[0] + 3, h = (l[1] - l[0] - 5) * (0.5 + 0.5 * hash(i * 4.4)), k = (hash(i * 6.1) - 0.5) * 7;
    for (const [o, col] of [[1, 'rgba(255,248,230,0.22)'], [0, 'rgba(36,24,18,0.38)']]) { c.strokeStyle = col; c.beginPath(); c.moveTo(x + o, y0); c.lineTo(x + k * 0.6 + o, y0 + h * 0.45); c.lineTo(x + k * 0.4 + o, y0 + h * 0.6); c.lineTo(x + k + o, y0 + h); c.stroke(); } } c.restore(); }
  /* 右面：同一疊岩層轉過去，背光所以比較暗 */
  const right = () => layer('right', c => { c.setTransform(KX, -KY, 0, 1, OX + WB, OY); c.drawImage(strip().cv, WB, 8, DB, HB, 0, 0, DB, HB); joints(c, 4, DB - 4, 90); soil(c, 0, DB, WB, true);
    c.globalCompositeOperation = 'source-atop'; const g = c.createLinearGradient(0, 0, 0, HB); g.addColorStop(0, 'rgba(24,22,34,0.26)'); g.addColorStop(1, 'rgba(20,16,26,0.52)'); c.fillStyle = g; c.fillRect(-4, -20, DB + 8, HB + 40); });

  /* 地面：草地（有起伏的明暗、乾草斑）、一塊田、柏油路；直接在畫面座標一點一點算 */
  const topAll = () => layer('top', c => {
    const x0 = OX, x1 = OX + WB + DB * KX, y0 = Math.floor(OY - DB * KY) - 1, w = Math.ceil(x1 - x0) + 2, h = OY - y0 + 2, im = c.createImageData(w, h), N = A.noise;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const z = (OY - (y0 + j)) / KY, x = i - z * KX; if (x < -1 || x > WB + 1 || z < -4 || z > DB + 2) continue;
      const g = hash(i * 1.37 + j * 57.3) - 0.5, big = N(x + 40, z + 20, 95, 80, 640, 320, 3), md = N(x + 40, z + 20, 26, 34, 640, 320, 5), fi = N(i, j, 4, 2.4, 720, 96, 7);
      const sl = N(x + 46, z + 20, 60, 70, 640, 320, 9) - N(x + 40, z + 20, 60, 70, 640, 320, 9), dry = smooth(-0.05, 0.4, big + md * 0.5);
      let r = lerp(96, 160, dry), q = lerp(132, 158, dry), b = lerp(62, 88, dry), s = 1 + g * 0.16 + fi * 0.36 + sl * 1.8 + md * 0.12;
      if (x > 196 && x < 372 && z > 34 && z < 92) { const e = Math.min(x - 196, 372 - x, (z - 34), (92 - z)), fr = Math.sin(z * 0.72); if (e > 1.5) { r = fr > 0 ? 124 : 158; q = fr > 0 ? 146 : 118; b = fr > 0 ? 64 : 78; s = 1 + g * 0.18 + fr * 0.1; } else { r = 112; q = 92; b = 58; } }
      const dz = Math.abs(z - FT.ZR);
      if (dz < 19) { const k = clamp((19 - dz + fi * 4) / 3, 0, 1); r = lerp(r, 168, k); q = lerp(q, 152, k); b = lerp(b, 120, k); s = 1 + g * 0.22; }
      if (dz < 14) { r = 88; q = 90; b = 95; s = 1 + g * 0.17 + md * 0.16 - (Math.abs(dz - 6.5) < 2.4 ? 0.06 : 0); if (dz > 10.4 && dz < 12.8) { r = 214; q = 214; b = 206; s = 1 + g * 0.1; } if (dz < 1.7 && ((x + 6) % 26) < 14) { r = 240; q = 206; b = 92; s = 1 + g * 0.1; } }
      const hz = z / DB * 0.13, k = (j * w + i) * 4; im.data[k] = clamp(lerp(r * s, 214, hz), 0, 255); im.data[k + 1] = clamp(lerp(q * s, 224, hz), 0, 255); im.data[k + 2] = clamp(lerp(b * s, 220, hz), 0, 255); im.data[k + 3] = 255;
    }
    c.putImageData(im, x0, y0);
    c.globalCompositeOperation = 'destination-in'; poly(c, [P(0, 0, -2), P(WB, 0, -2), P(WB, 0, DB), P(0, 0, DB)]); c.fillStyle = '#ffffff'; c.fill(); c.globalCompositeOperation = 'source-over';
    /* 草叢 */
    for (let i = 0; i < 900; i++) { const x = hash(i * 1.13) * WB, z = hash(i * 2.77) * (DB - 4); if (Math.abs(z - FT.ZR) < 21 || (x > 192 && x < 376 && z > 30 && z < 96)) continue; const q = P(x, 0, z), s = 1.6 + 1.8 * hash(i * 3.1); c.strokeStyle = hash(i * 5.3) < 0.55 ? 'rgba(52,84,36,0.7)' : 'rgba(176,196,104,0.65)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(q[0] - 1.2, q[1] - s); c.lineTo(q[0], q[1]); c.lineTo(q[0] + 1.3, q[1] - s * 0.9); c.stroke(); }
  });
  /* 切成兩塊：上盤往左多留 1px，沒斷開時看不出接縫 */
  function cut(key, src, g, hw, face) {
    return layer(key + g + (hw ? 'H' : 'F'), c => { const e = hw ? 1 : 0, pts = face === 'front'
      ? (hw ? [P(xf(g, -30) - e, -30, 0), P(WB + 9, -30, 0), P(WB + 9, HB + 9, 0), P(xf(g, HB + 9) - e, HB + 9, 0)] : [P(-9, -30, 0), P(xf(g, -30), -30, 0), P(xf(g, HB + 9), HB + 9, 0), P(-9, HB + 9, 0)])
      : (hw ? [P(xf(g, 0) - e, 0, -12), P(WB + 9, 0, -12), P(WB + 9, 0, DB + 9), P(xf(g, 0) - e, 0, DB + 9)] : [P(-9, 0, -12), P(xf(g, 0), 0, -12), P(xf(g, 0), 0, DB + 9), P(-9, 0, DB + 9)]);
      c.save(); poly(c, pts); c.clip(); c.drawImage(src(), 0, 0); c.restore(); });
  }
  /* 下盤露出來的斷層面：岩層＋磨出來的擦痕（正、逆順著傾斜方向；平移是水平的）＋一階一階的小斷坎 */
  const plane = g => layer('plane' + g, c => {
    const f0 = xf(g, 0), ct = g === 's' ? 0 : FT.CT; c.setTransform(KX, -KY, ct, 1, OX + f0, OY); c.save(); c.beginPath(); c.rect(0, -3, DB, HB + 3); c.clip(); c.drawImage(strip().cv, Math.round(f0), 8, DB, HB, 0, 0, DB, HB);
    const s = A.canvas(DB, HB), k = s.getContext('2d'), im = k.createImageData(DB, HB), N = A.noise;
    for (let y = 0; y < HB; y++) for (let x = 0; x < DB; x++) { const v = g === 's' ? N(x, y, 90, 2.4, DB, HB, 71) + 0.8 * N(x, y, 50, 5, DB, HB, 73) : N(x, y, 3.2, 80, DB, HB, 71) + 0.8 * N(x, y, 7, 60, DB, HB, 73), st = g === 's' ? N(x, y, 26, 40, DB, HB, 75) : N(x, y, 40, 24, DB, HB, 75), e = Math.abs(st) < 0.012 ? 0.5 : 0, q = (y * DB + x) * 4, L = v > 0; im.data[q] = L ? 255 : 38; im.data[q + 1] = L ? 246 : 24; im.data[q + 2] = L ? 226 : 18; im.data[q + 3] = 255 * clamp(Math.abs(v) * (L ? 0.85 : 1.05) + (L ? 0 : e), 0, 0.72); }
    k.putImageData(im, 0, 0); c.drawImage(s, 0, 0);
    c.fillStyle = g === 's' ? 'rgba(26,20,30,0.2)' : 'rgba(255,238,204,0.1)'; c.fillRect(0, 0, DB, HB); soil(c, 0, DB, f0, false); c.restore();
  });
  /* 斷層帶：兩邊岩石磨碎的角礫，畫在正面 */
  const breccia = g => layer('brec' + g, c => {
    for (let y = -34; y < HB + 34; y += 1.5) { const q = P(xf(g, y), y, 0), w = 5 + 3 * hash(Math.floor(y / 7)) + 1.5 * Math.sin(y * 0.21); c.fillStyle = 'rgba(66,50,42,0.8)'; c.fillRect(q[0] - w, q[1], w * 2, 2); }
    for (let i = 0; i < 420; i++) { const y = -34 + hash(i * 1.7) * (HB + 68), u = (hash(i * 2.9) + hash(i * 3.7) - 1) * 15, q = P(xf(g, y) + u, y, 0), l = FT.LY.find(v => y - u * 0.4 < v[1]) || FT.LY[5], r = 1.7 + 3.8 * hash(i * 4.3) * (1 - Math.abs(u) / 16), a0 = hash(i * 5.9) * 6, n = 4 + Math.floor(hash(i * 7.7) * 3);
      const pts = []; for (let j = 0; j < n; j++) { const a = a0 + j / n * 6.28; pts.push([q[0] + Math.cos(a) * r * (0.7 + 0.5 * hash(i + j * 3.3)), q[1] + Math.sin(a) * r * (0.7 + 0.5 * hash(i * 2 + j))]); }
      poly(c, pts); c.fillStyle = tone(l[3], (hash(i * 8.3) - 0.5) * 0.5); c.fill(); c.strokeStyle = 'rgba(38,26,20,0.6)'; c.lineWidth = 0.8; c.stroke(); }
  });

  /* ── 樹和農舍：立在地上，跟著岩塊走，地震時會晃 ── */
  const SP = 2.5; /* 小圖放大存，縮小後比較細 */
  const tree = k => cached('fttree' + k, () => {
    const s = A.canvas(30 * SP, 38 * SP), c = s.getContext('2d'); c.scale(SP, SP); c.translate(15, 35); const R = i => hash(i * 3.13 + k * 17.7);
    c.fillStyle = 'rgba(26,42,22,0.34)'; c.beginPath(); c.ellipse(3.5, -0.4, 9, 2.6, 0, 0, 6.3); c.fill(); c.fillStyle = '#5e4229'; c.beginPath(); c.moveTo(-1.5, 0); c.lineTo(-0.7, -12); c.lineTo(0.9, -12); c.lineTo(1.6, 0); c.fill();
    if (k < 3) { const col = ['#4e7a37', '#5c8540', '#43703c'][k]; for (let i = 0; i < 130; i++) { const a = R(i) * 6.28, d = Math.sqrt(R(i + 200)), x = Math.cos(a) * d * 8.6, y = -17 + Math.sin(a) * d * 8.8 + (k === 1 ? 1.5 : 0), l = clamp(-(x * 0.5 + (y + 17)) / 13, -0.6, 0.6) + (R(i + 400) - 0.5) * 0.3; c.fillStyle = tone(col, l > 0 ? l * 0.55 : l * 0.75, 0.92); c.beginPath(); c.arc(x, y, 1.5 + 1.5 * R(i + 600), 0, 6.3); c.fill(); } }
    else for (let j = 0; j < 7; j++) { const y = -6 - j * 3.7, w = 7.4 - j * 0.98; for (let i = 0; i < 26; i++) { const u = R(i + j * 40) * 2 - 1; c.strokeStyle = tone('#2f5c3c', -u * 0.28 + (R(i + j * 7) - 0.5) * 0.4); c.lineWidth = 1.3; c.beginPath(); c.moveTo(u * w * 0.25, y - 4.4); c.lineTo(u * w, y + 1.4 * R(i)); c.stroke(); } }
    return s;
  });
  const house = () => cached('fthouse', () => {
    const s = A.canvas(60 * SP, 44 * SP), c = s.getContext('2d'); c.scale(SP, SP); c.translate(6, 38); const q = (x, y, z) => [x + z * KX, -y - z * KY], F = (pts, col) => { poly(c, pts); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(40,28,22,0.45)'; c.lineWidth = 0.5; c.stroke(); };
    F([q(0, 0, 0), q(30, 0, 0), q(36, 0, 24), q(6, 0, 28)], 'rgba(30,34,20,0.3)');
    F([q(0, 0, 0), q(26, 0, 0), q(26, 11, 0), q(0, 11, 0)], '#efe6d2'); F([q(26, 0, 0), q(26, 0, 24), q(26, 11, 24), q(26, 18, 12), q(26, 11, 0)], '#b9ab95');
    F([q(-1.5, 10.4, -2), q(27.5, 10.4, -2), q(27.5, 18.6, 12), q(-1.5, 18.6, 12)], '#b5533c'); c.strokeStyle = 'rgba(110,40,28,0.6)'; c.lineWidth = 0.6; for (let i = 0; i < 13; i++) { const a = q(i * 2.2, 10.4, -2), b = q(i * 2.2, 18.6, 12); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); }
    F([q(11, 0, 0), q(15, 0, 0), q(15, 7.5, 0), q(11, 7.5, 0)], '#6e4c34'); F([q(3, 4, 0), q(8, 4, 0), q(8, 8, 0), q(3, 8, 0)], '#5d7f92'); F([q(18, 4, 0), q(23, 4, 0), q(23, 8, 0), q(18, 8, 0)], '#5d7f92'); F([q(26, 4, 9), q(26, 4, 15), q(26, 8.5, 15), q(26, 8.5, 9)], '#4c6675'); return s;
  });
  const plants = g => cached('ftplants' + g, () => {
    const f = xf(g, 0), T = [{ x: 62, z: 186, h: 1 }, { x: 470, z: 44, h: 1 }], ok = (x, z) => Math.abs(z - FT.ZR) > 24 && !(x > 186 && x < 382 && z > 24 && z < 100) && Math.abs(x - f) > 17 && !(g === 's' && (Math.abs(x - 150) < 26 || Math.abs(x - 430) < 26)) && !T.some(o => o.h && x > o.x - 14 && x < o.x + 44 && z > o.z - 34 && z < o.z + 34);
    for (let i = 0; i < 190; i++) { const x = 8 + hash(i * 1.31 + 3) * (WB - 16), z = 5 + hash(i * 2.17 + 9) * (DB - 12); if (Math.sin(x * 0.021 + 1) + Math.sin(z * 0.045 + x * 0.013) + hash(i * 4.1) * 1.5 < 0.35 || !ok(x, z)) continue; T.push({ x, z, k: hash(i * 6.7) < 0.3 ? 3 : Math.floor(hash(i * 5.3) * 3), s: 0.55 + 0.35 * hash(i * 7.9), i }); }
    return T.sort((a, b) => b.z - a.z);
  });

  /* ── 整塊岩石：M＝這個面的變形矩陣（平移＋力量累積時的彈性變形；越靠斷層面動得越少） ── */
  function mats(m, D, E) {
    const g = mir(m), f = xf(g, 0), ct = g === 's' ? 0 : FT.CT, a = 1 / (WB - f), s0 = [D.x + D.z * KX, D.y - D.z * KY], s = [E.x + E.z * KX, E.y - E.z * KY];
    const M = (wx, wy, w0) => [1 + s[0] * wx, s[1] * wx, s[0] * wy, 1 + s[1] * wy, s0[0] + s[0] * w0, s0[1] + s[1] * w0], r = KX / KY;
    return { front: M(a, -a * ct, -a * (OX + f) + a * ct * OY), top: M(a, a * r, -a * (OX + f) - a * r * OY), right: M(-a * ct * KY / KX, -a * ct, a * (WB - f) + a * ct * (OY + (OX + WB) * KY / KX)) };
  }
  const ap = (M, p) => [M[0] * p[0] + M[2] * p[1] + M[4], M[1] * p[0] + M[3] * p[1] + M[5]];
  function stand(c, g, hw, M, t, shake) {
    const f = xf(g, 0); for (const o of plants(g)) { if ((o.x > f) !== hw) continue; const q = ap(M, P(o.x, 0, o.z));
      if (o.h) { c.drawImage(house(), q[0] - 6, q[1] - 38, 60, 44); continue; }
      const w = 30 * o.s, h = 38 * o.s, sw = 0.012 * Math.sin(t * 1.3 + o.i) + shake * 0.2 * Math.sin(t * 26 + o.i * 1.7); c.save(); c.transform(1, 0, -sw, 1, q[0], q[1]); c.drawImage(tree(o.k), -w / 2, -35 * o.s, w, h); c.restore(); }
  }
  function block(c, m, d, E, t, shake, cr) {
    const g = mir(m), f0 = xf(g, 0), D = ftDisp(m, d), M = mats(m, D, E), img = (s, q, b) => { c.save(); if (q) c.transform(...q); c.drawImage(s, ...b, ...b); c.restore(); }, xm = Math.floor(OX + f0 - 3), BF = [OX - 4, OY - 12, f0 + HB * FT.CT + 8, HB + 16], BH = [xm, OY - 12, OX + WB + 4 - xm, HB + 16], BP = [xm, 78, 280, HB + OY - 72], BR = [OX + WB - 2, 70, 150, HB + OY - 64], BT = [OX - 4, 78, W - OX - 100, OY - 74], I = [1, 0, 0, 1, 0, 0];
    img(cut('t', topAll, g, false, 'top'), 0, BT); if (d > 0) img(plane(g), 0, BP); img(cut('f', frontAll, g, false, 'front'), 0, BF); stand(c, g, false, I, t, shake);
    img(right(), M.right, BR); img(cut('t', topAll, g, true, 'top'), M.top, BT); img(cut('f', frontAll, g, true, 'front'), M.front, BH);
    /* 斷層帶的碎石 */
    if (cr > 0) { c.save(); faces(c, g, M.front); c.clip(); c.beginPath(); c.rect(0, cr >= 1 ? 0 : OY + HB * (1 - cr), W, H); c.clip(); c.drawImage(breccia(g), 0, 0); c.restore(); }
    if (d > 0) torn(c, m, d, D);
    stand(c, g, true, M.top, t, shake); return M;
  }
  /* 正面的範圍（下盤＋上盤） */
  function faces(c, g, M) { const f0 = xf(g, 0), f1 = xf(g, HB); c.beginPath(); [[P(0, 0, 0), P(f0, 0, 0), P(f1, HB, 0), P(0, HB, 0)], [P(f0, 0, 0), P(WB, 0, 0), P(WB, HB, 0), P(f1, HB, 0)].map(q => ap(M, q))].forEach(pts => { pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); }); }
  /* 地面被扯破的地方：碎石、翻出來的土、旁邊的小裂縫 */
  function torn(c, m, d, D) {
    const g = mir(m), f = xf(g, 0), a = smooth(0, 0.4, d); c.save(); c.globalAlpha *= a;
    c.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const z = 12 + i * 27, x = f + 12 + 15 * hash(i * 3.3), k = m === 's' ? 13 : 3, p = P(x, 0, z, D), q = P(x + k * 0.4, 0, z + 9, D), r = P(x + k, 0, z + 19 + 6 * hash(i), D); if (Math.abs(z + 9 - FT.ZR) < 12) continue; c.strokeStyle = 'rgba(46,32,20,0.8)'; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0] + 1.5, q[1]); c.lineTo(r[0], r[1]); c.stroke(); }
    const rock = (x, y, r, i) => { const n = 5, pts = []; for (let j = 0; j < n; j++) { const b = hash(i * 1.9) * 6 + j / n * 6.28; pts.push([x + Math.cos(b) * r * (0.75 + 0.5 * hash(i + j * 2.3)), y - r * 0.35 + Math.sin(b) * r * 0.72]); } c.fillStyle = 'rgba(30,24,16,0.35)'; c.beginPath(); c.ellipse(x + r * 0.4, y + r * 0.3, r * 1.2, r * 0.4, 0, 0, 6.3); c.fill(); poly(c, pts); c.fillStyle = [tone('#d9b878', -0.12), '#8b6a48', '#6b5038', tone('#d9b878', 0.2)][i % 4]; c.fill(); c.strokeStyle = 'rgba(48,32,20,0.55)'; c.lineWidth = 0.7; c.stroke(); };
    /* 上盤（或錯開後）地面的破碎邊緣 */
    const z0 = m === 's' ? D.z : 0, off = m === 'n' ? 1 : 0;
    c.beginPath(); for (let i = 0; i <= 44; i++) { const z = i / 44 * (m === 's' ? DB - z0 : DB), q = P(f + 1 + off * (3 + 7 * hash(i * 2.3)) + (off ? 0 : 2.6 * hash(i * 3.1)), 0, z, D); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); } for (let i = 44; i >= 0; i--) { const z = i / 44 * (m === 's' ? DB - z0 : DB), q = P(f - (off ? 0 : 1.6 * hash(i * 4.7)), 0, z, D); c.lineTo(q[0], q[1]); } c.closePath(); c.fillStyle = m === 'n' ? '#8a6844' : '#5a4029'; c.fill();
    const N = m === 'n' ? 62 : 34; for (let i = N - 1; i >= 0; i--) { const z = (i + hash(i * 1.7) * 0.9) / N * (m === 's' ? DB - z0 : DB), u = off ? 1 + 13 * Math.pow(hash(i * 2.9), 2) : (hash(i * 2.9) - 0.35) * 6, q = P(f + u, 0, z, D); rock(q[0], q[1], 1 + (off ? 2.8 : 1.7) * hash(i * 5.1), i); }
    if (m === 'r') for (let i = 0; i < 12; i++) { const u = 3 + 19 * hash(i * 2.2), q = P(f - u, 0, 0); rock(q[0], q[1] - 1 + 2 * hash(i), 1.6 + 2.6 * hash(i * 3.9) * (1 - u / 30), i); }
    c.restore();
  }
  function faultLine(c, m, d, cr, D) {
    const g = mir(m), yb = m === 'n' ? HB + D.y : HB, yt = m === 'r' ? D.y : 0, y0 = cr >= 1 ? yt : HB * (1 - cr), ln = (w, col) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); for (let y = yb; ; y -= 7) { const e = y <= y0, v = e ? y0 : y, q = P(xf(g, v), v, 0), j = e || y === yb ? 0 : (hash(Math.round(v * 3.1)) - 0.5) * 2.4; y === yb ? c.moveTo(q[0], q[1]) : c.lineTo(q[0] + j, q[1]); if (e) break; } c.stroke(); };
    c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; ln(4.6, 'rgba(32,18,20,0.85)'); ln(2.2, PINK);
    if (cr >= 1) { const o = m === 'n' ? null : D, a = m === 's' ? P(xf(g, 0), 0, D.z) : P(xf(g, 0), 0, 0, o), b = P(xf(g, 0), 0, DB, m === 's' ? null : o); c.globalAlpha *= 0.85; c.lineWidth = 1.8; c.strokeStyle = PINK; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); if (m === 's' && d > 0) { const e = P(xf(g, 0), 0, 0); c.moveTo(a[0], a[1]); c.lineTo(e[0], e[1]); } c.stroke(); }
    c.restore();
  }
  /* 背景：淡淡的天空、遠山，下面是展示檯面和影子 */
  const back = () => layer('back', c => {
    let g = c.createLinearGradient(0, 0, 0, 260); g.addColorStop(0, '#6fa8cd'); g.addColorStop(0.6, '#b4d3e0'); g.addColorStop(1, '#e3ebe4'); c.fillStyle = g; c.fillRect(0, 0, W, 262);
    c.save(); c.globalAlpha = 0.8; c.drawImage(A.sky(W, 150, 112), 0, 0, W, 110, 0, 0, W, 150); c.restore(); g = c.createLinearGradient(0, 84, 0, 146); g.addColorStop(0, 'rgba(214,230,232,0)'); g.addColorStop(1, 'rgba(214,230,232,1)'); c.fillStyle = g; c.fillRect(0, 84, W, 156);
    A.hills(c, 0, W, 214, 74, '#a9c3cb', 1.3); A.hills(c, 0, W, 226, 56, '#8fafae', 4.1); A.hills(c, 0, W, 238, 40, '#7b9c8c', 2.2);
    g = c.createLinearGradient(0, 190, 0, 330); g.addColorStop(0, 'rgba(150,170,160,0)'); g.addColorStop(0.7, 'rgba(142,160,150,1)'); c.fillStyle = g; c.fillRect(0, 190, W, 142); g = c.createLinearGradient(0, 330, 0, H); g.addColorStop(0, '#8ea096'); g.addColorStop(1, '#4e6059'); c.fillStyle = g; c.fillRect(0, 330, W, H - 330);
    c.save(); c.filter = 'blur(9px)'; for (let i = 0; i < 5; i++) { c.fillStyle = 'rgba(20,28,26,0.17)'; const e = i * 5; poly(c, [[OX - 14 + e, 404 - i], [OX + WB + 14, 408 - i * 2], [OX + WB + 186 - e * 2, 312 + i], [OX + WB + 60, 300]]); c.fill(); } c.restore();
  });
  const puff = () => cached('ftpuff', () => { const s = A.canvas(64, 64), c = s.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(206,182,146,0.6)'); g.addColorStop(0.5, 'rgba(200,176,142,0.28)'); g.addColorStop(1, 'rgba(196,174,142,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); return s; });
  const glow = () => cached('ftglow', () => { const s = A.canvas(128, 128), c = s.getContext('2d'), g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,96,36,0.5)'); g.addColorStop(0.45, 'rgba(255,140,50,0.2)'); g.addColorStop(1, 'rgba(255,150,60,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); return s; });
  /* 應力集中：斷層面附近越來越紅，還沒斷時有細小的裂紋 */
  function stress(c, m, k, cr, M, t) {
    const g = mir(m); c.save(); faces(c, g, M.front); c.clip(); c.globalAlpha *= k * (0.8 + 0.2 * Math.sin(t * 6)); const s = 44 + 30 * k; for (const y of [30, 98, 165, 212]) { const q = P(xf(g, y), y, 0), r = y === 165 ? s * 1.45 : s; c.drawImage(glow(), q[0] - r, q[1] - r, r * 2, r * 2); } c.restore();
    if (cr < 1 && k > 0.3) { c.save(); c.lineWidth = 1.3; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const a = smooth(0.3 + 0.5 * hash(i * 1.3), 0.5 + 0.5 * hash(i * 1.3), k); if (a <= 0) continue; const y = 14 + hash(i * 2.1) * (HB - 24), q = P(xf(g, y) + (hash(i * 3.7) - 0.5) * 34, y, 0), l = (4 + 8 * hash(i * 4.9)) * a, x = g === 's' ? 0.25 : 0.72; c.strokeStyle = 'rgba(40,16,12,0.85)'; c.beginPath(); c.moveTo(q[0] - l * x, q[1] - l); c.lineTo(q[0] + (hash(i) - 0.5) * 3, q[1]); c.lineTo(q[0] + l * x, q[1] + l); c.stroke(); } c.restore(); }
  }
  /* 地震波：從震源往外的球面波，在正面、地面、右面都看得到 */
  function waves(c, m, k, M, D) {
    const g = mir(m), fx = xf(g, FT.FOC), dx = WB - fx, ring = (r, w, a) => { if (r <= 0) return; for (const [lw, col, q] of [[w * 3.2, '#ffb52e', 0.3], [w, '#ffe98a', 0.95]]) { c.globalAlpha = a * q; c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.arc(0, 0, r, 0, 6.3); c.stroke(); } };
    const R = []; for (let i = 0; i < 5; i++) { const p = k * 1.5 - i * 0.13; if (p > 0 && p < 1) R.push([8 + p * 400, Math.pow(1 - p, 0.7) * (i % 2 ? 0.7 : 1), i % 2 ? 1.8 : 3.2]); }
    const ga = c.globalAlpha; /* 一律全亮畫在正式畫面上，淡出時另外整張處理 */
    c.save(); faces(c, g, M.front); c.clip(); c.translate(OX + fx, OY + FT.FOC); R.forEach(([r, a, w]) => ring(r, w, a * ga)); c.restore();
    c.save(); c.beginPath(); [[false, 0, xf(g, 0)], [true, xf(g, 0), WB]].forEach(([hw, a, b]) => { [[a, 0], [b, 0], [b, DB], [a, DB]].forEach(([x, z], i) => { let q = P(x, 0, z); if (hw) q = ap(M.top, q); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); }); c.clip(); c.transform(1, 0, KX, -KY, OX + fx, OY + D.y * 0.5); R.forEach(([r, a, w]) => r > FT.FOC && ring(Math.sqrt(r * r - FT.FOC * FT.FOC), w * 1.3, a * ga * 0.9)); c.restore();
    c.save(); poly(c, [[WB, 0, 0], [WB, 0, DB], [WB, HB, DB], [WB, HB, 0]].map(q => ap(M.right, P(...q)))); c.clip(); c.transform(KX, -KY, 0, 1, OX + WB + D.x, OY + FT.FOC); R.forEach(([r, a, w]) => r > dx && ring(Math.sqrt(r * r - dx * dx), w * 1.2, a * ga * 0.8)); c.restore();
  }
  function dust(c, m, k, D) {
    const g = mir(m), f = xf(g, 0), a = c.globalAlpha; for (let i = 0; i < 26; i++) { const z = DB * (i + hash(i * 1.9)) / 26, l = clamp(k * (1.1 + 0.5 * hash(i * 2.3)), 0, 1), q = P(f, 0, z, { x: D.x / 2, y: D.y / 2, z: 0 }), r = 6 + 26 * Math.sqrt(l) * (0.6 + 0.6 * hash(i * 3.1)); c.globalAlpha = a * smooth(0, 0.08, k) * Math.pow(1 - l, 1.2); c.drawImage(puff(), q[0] - r + (hash(i * 4.7) - 0.4) * 34 * l, q[1] - r - 26 * l * hash(i * 5.9), r * 2, r * 1.7); }
    c.fillStyle = '#6b4e34'; const s = k * 1.9; for (let i = 0; i < 34; i++) { const u = s / (0.5 + 0.35 * hash(i)); if (u >= 1) continue; const q = P(f, 0, DB * hash(i * 1.7), { x: D.x / 2, y: D.y / 2, z: 0 }), r = 1.2 + 1.8 * hash(i * 2.7); c.globalAlpha = a; c.fillRect(q[0] + (hash(i * 3.3) - 0.5) * 70 * u, q[1] - 4 * (12 + 20 * hash(i * 4.1)) * u * (1 - u), r, r); } c.globalAlpha = a;
  }
  /* 平放在地面上的大箭頭（從 z0 指向 z1） */
  function flat(c, x, z0, z1) {
    const s = Math.sign(z1 - z0), h = 58 * s, w = 9, q = [[x - w, z0], [x + w, z0], [x + w, z1 - h], [x + w * 2.3, z1 - h], [x, z1], [x - w * 2.3, z1 - h], [x - w, z1 - h]], D = o => q.map(([a, z]) => { const p = P(a, 0, z); return [p[0], p[1] + o]; });
    poly(c, D(3)); c.fillStyle = 'rgba(30,24,14,0.45)'; c.fill(); poly(c, D(-4)); c.fillStyle = '#ffd45e'; c.fill(); c.strokeStyle = '#5a3514'; c.lineWidth = 1.8; c.lineJoin = 'round'; c.stroke();
  }

  function scene(c, t, L) { /* 主畫面（單一岩塊） */
    const m = L.mode, g = mir(m), D = ftDisp(m, L.d), q = Math.min(1, L.eq / 0.16), h = ftDisp(m, 0.5);
    /* 彈性變形：力量累積時離斷層遠的地方先被帶動，近處被卡住；斷開的瞬間近處追上去 */
    const e = L.ld > 0 ? 0.62 * kEase(Math.min(1, L.ld)) * (1 - q) : 0, E = { x: h.x * e, y: h.y * e, z: h.z * e };
    const sh = L.eq > 0 ? Math.exp(-L.eq * 5) : 0; c.save(); c.translate(Math.sin(t * 70) * 3.4 * sh, Math.sin(t * 57 + 1) * 1.8 * sh);
    const M = block(c, m, L.d, E, t, sh, L.cr);
    if (L.ld > 0) stress(c, m, kEase(Math.min(1, L.ld)) * (1 - q), L.cr, M, t);
    if (L.cr > 0) faultLine(c, m, L.d, L.cr, D);
    const F = P(xf(g, FT.FOC), FT.FOC, 0), Q = P(xf(g, FT.FOC), 0, 0, m === 's' ? null : { x: 0, y: D.y, z: 0 });   /* 震央＝震源正上方：只跟著地面升降 */
    if (L.eq > 0 && L.eq < 1) { waves(c, m, L.eq, M, D); dust(c, m, L.eq, D); }
    if (L.d > 0) { c.save(); c.setLineDash([5, 4]); [[4, 'rgba(20,20,20,0.55)'], [2, '#ffffff']].forEach(([w, col]) => { c.lineWidth = w; c.strokeStyle = col; c.beginPath(); c.moveTo(F[0], F[1] - 11); c.lineTo(Q[0], Q[1] + 5); c.stroke(); }); c.restore();
      esStar(c, F[0], F[1], 12); c.fillStyle = '#ff4d4d'; c.strokeStyle = '#fff4dd'; c.lineWidth = 1.6; c.beginPath(); c.arc(Q[0], Q[1], 5.5, 0, 6.3); c.fill(); c.stroke(); }
    c.restore();
    /* 作用力 */
    const run = L.ld > 0 && L.d < 1, ph = run ? (Math.sin(t * 5) + 1) * 4 : 0;
    if (L.dir === -1) { A.force(c, 32 - ph, 300, -1, 64, 36); A.force(c, 910 + ph, 300, 1, 64, 36); }
    if (L.dir === 1) { A.force(c, 92 + ph, 300, 1, 64, 36); A.force(c, 850 - ph, 300, -1, 64, 36); }
    if (L.dir === 2) { flat(c, 150, 230 - ph * 2, 30 - ph * 2); flat(c, 430, 30 + ph * 2, 230 + ph * 2); }
    /* 標籤（文字同原檔） */
    if (L.d > 0) {
      const a = P(455, 64, 0, D), b = P(118, 64, 0); A.label(c, tr('上盤', 'Hanging wall'), a[0], a[1], YEL, 'center'); A.label(c, tr('下盤', 'Footwall'), b[0], b[1], '#bfefff', 'center');
      if (m !== 's') { const p = P(xf(g, 128) - 22, 128, 0); A.label(c, tr('斷層面', 'Fault surface'), p[0], p[1], '#ff9ad0', 'right'); }
      else { const p = P(xf(g, 0), 0, DB); A.label(c, tr('斷層面（幾乎垂直）', 'Fault surface (near vertical)'), p[0], p[1] - 14, '#ff9ad0', 'center'); }
      A.label(c, tr('震源', 'Focus'), F[0] + 22, F[1] + 27, '#ffd0d0', 'left'); A.label(c, tr('震央', 'Epicentre'), Q[0] + 18, Q[1] + 24, '#ffd0d0', 'left');
    }
    const title = m === 'n' ? (L.d >= 1 ? tr('拉張 → 上盤下降：正斷層', 'Pulled apart → hanging wall down: normal fault') : tr('拉張', 'Pulling apart'))
      : m === 'r' ? (L.d >= 1 ? tr('擠壓 → 上盤上升：逆斷層', 'Squeezed → hanging wall up: reverse fault') : tr('擠壓', 'Squeezing'))
      : (L.d >= 1 ? tr('水平錯開：平移斷層', 'Sideways: strike-slip fault') : tr('水平錯動', 'Sideways push'));
    if (L.dir || L.d > 0) A.label(c, title, 24, 36, YEL, 'left'); else A.label(c, tr('地表附近：溫度低、岩層比較脆', 'Near the surface: cool, brittle rock'), 24, 36, WHT, 'left');
    if (L.ld > 0 && L.d === 0 && L.cr === 0) A.label(c, tr('力量慢慢累積…', 'Stress building…'), 480, 470, WHT, 'center');
    if (L.cr > 0 && L.cr < 1) A.label(c, tr('超過能承受的程度 → 裂開', 'Too much → it cracks'), 480, 470, '#ff9ad0', 'center');
    if (L.eq > 0) A.label(c, tr('突然錯動 → 地震！', 'Sudden slip → earthquake!'), 480, 470, YEL, 'center');
  }
  /* 三種斷層並排：每一塊只縮小畫一次 */
  const mini = m => cached('ftmini' + m, () => { const s = A.canvas(320, 220), c = s.getContext('2d'); c.imageSmoothingQuality = 'high'; c.scale(0.39, 0.39); c.translate(-OX + 8, 26); block(c, m, 1, { x: 0, y: 0, z: 0 }, 0, 0, 1); faultLine(c, m, 1, 1, ftDisp(m, 1)); return s; });
  function slip(c, x, y, ax, ay) { const l = Math.hypot(ax, ay), a = Math.atan2(ay, ax); c.save(); c.translate(x, y); c.rotate(a); c.beginPath(); c.moveTo(-l / 2, -2.4); c.lineTo(l / 2 - 11, -2.4); c.lineTo(l / 2 - 11, -7); c.lineTo(l / 2, 0); c.lineTo(l / 2 - 11, 7); c.lineTo(l / 2 - 11, 2.4); c.lineTo(-l / 2, 2.4); c.closePath(); c.fillStyle = '#ffffff'; c.strokeStyle = 'rgba(30,24,20,0.9)'; c.lineWidth = 3; c.stroke(); c.fill(); c.restore(); }
  function compare(c) {
    const k = 0.39; [['n', tr('正斷層', 'Normal fault'), tr('拉張：上盤下降', 'Pulled: hanging wall down')], ['r', tr('逆斷層', 'Reverse fault'), tr('擠壓：上盤上升', 'Squeezed: hanging wall up')], ['s', tr('平移斷層', 'Strike-slip fault'), tr('水平錯開', 'Sideways slip')]].forEach(([m, a, b], i) => {
      const ox = 26 + i * 312, oy = 200; c.drawImage(mini(m), ox - 8 * k, oy - (OY + 26) * k);
      const at = (x, y, z) => [ox + (x + z * KX) * k, oy + (y - z * KY) * k]; /* 箭頭：上盤（和平移的兩邊）往哪裡動 */
      if (m === 's') { const p = at(200, 0, 60), q = at(400, 0, 150); slip(c, p[0], p[1], -34, 20); slip(c, q[0], q[1], 34, -20); }
      else { const s = m === 'n' ? 1 : -1, y = 112 + s * 20, p = at(xf(m, y) + 46, y, 0); slip(c, p[0], p[1], 21 * s, 36 * s); }
      A.label(c, a, ox + 134, 338, YEL, 'center', { size: 24 }); A.label(c, b, ox + 134, 374, WHT, 'center');
    });
    A.label(c, tr('先找斷層面：壓在斷層面上方的是上盤', 'Find the fault surface: the block on top of it is the hanging wall'), 480, 84, YEL, 'center');
  }
  const back2 = () => layer('back2', c => { c.drawImage(back(), 0, 0); const g = c.createLinearGradient(0, 150, 0, 330); g.addColorStop(0, 'rgba(142,160,150,0)'); g.addColorStop(1, 'rgba(142,160,150,1)'); c.fillStyle = g; c.fillRect(0, 150, W, 180); const q = c.createLinearGradient(0, 329, 0, H); q.addColorStop(0, '#8ea096'); q.addColorStop(1, '#4e6059'); c.fillStyle = q; c.fillRect(0, 329, W, H - 329);
    c.filter = 'blur(6px)'; c.fillStyle = 'rgba(20,28,26,0.45)'; for (let i = 0; i < 3; i++) { const x = 26 + i * 312; poly(c, [[x - 4, 288], [x + 224, 290], [x + 288, 254], [x + 230, 240]]); c.fill(); } });
  let tmp = null;
  function draw(c, t, dt, L) {
    if (L.cmp < 1) { c.drawImage(back(), 0, 0); scene(c, t, L); }
    if (L.cmp > 0) { /* 另外畫好整張再淡入，岩塊才不會變成半透明 */
      if (L.cmp >= 1) { c.drawImage(back2(), 0, 0); compare(c); }
      else { if (!tmp) tmp = A.canvas(W, H); const k = tmp.getContext('2d'); k.clearRect(0, 0, W, H); k.drawImage(back2(), 0, 0); compare(k); c.save(); c.globalAlpha = L.cmp; c.drawImage(tmp, 0, 0); c.restore(); } }
    c.fillStyle = 'rgba(15,33,28,0.93)'; c.fillRect(0, 507, W, 33); c.fillStyle = 'rgba(255,224,102,0.6)'; c.fillRect(0, 507, W, 1.5);
    A.label(c, tr('示意圖不依比例；真正的斷層一次只錯動幾公分到幾公尺', 'Not to scale; a real fault slips a few cm to a few m at a time'), 480, 532, '#b9c9c2', 'center', { plate: false });
  }
  const old = LABS.ft.cfg.draw; let bad = false;
  LABS.ft.cfg.draw = function (c, t, dt, L) {
    if (bad) return old(c, t, dt, L);
    c.save(); try { draw(c, t, dt, L); c.restore(); } catch (e) { bad = true; console.warn('fault redraw fallback', e); for (let i = 0; i < 12; i++) c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; old(c, t, dt, L); }
  };
})();
