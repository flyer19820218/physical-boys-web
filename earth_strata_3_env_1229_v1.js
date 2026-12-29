/* ==================================================================
   earth_strata_3 分頁四「古環境探測器」寫實重畫（2026-12-29）
   只換畫面：探測點的橫座標（PE.GO）、能量曲線（PE.EN）、顆粒的大小與運動（peStep、PE.G）、讀數文字（peZone）都沿用原檔；
   畫錯時自動退回原本的 peDraw。
   山谷、海灘是算出來的立體地形（只算一次、存起來）；每一格只動河水、浪花、魚和顆粒，不另外開 requestAnimationFrame。
   ================================================================== */
(function () {
  'use strict';
  const A = window.ES3Art; if (!A || typeof PE === 'undefined' || typeof peDraw !== 'function') return;
  const { clamp, lerp, smooth, hash, tone, cached } = A;
  const W = 960, H = 540, YS = 250, HZ = 100, CH = YS - HZ, F = 420, YB = 507, YEL = '#ffe066', WHT = '#f6f3ea';
  const curve = T => x => { if (x <= T[0][0]) return T[0][1]; for (let i = 1; i < T.length; i++) if (x <= T[i][0]) { const a = T[i - 1], b = T[i], u = (x - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (1 - Math.cos(Math.PI * u)) / 2; } return T[T.length - 1][1]; };
  /* 河面（有幾個小落差）→ 432 之後就是海面 */
  const ws = curve([[0, 130], [70, 143], [92, 158], [182, 175], [204, 189], [300, 206], [320, 217], [400, 238], [432, YS], [960, YS]]);
  /* 河床、海底：前面剖面上的地表線 */
  const depth = curve([[0, 17], [300, 19], [410, 13], [440, 11], [480, 30], [520, 64], [560, 82], [612, 92], [650, 106], [700, 146], [762, 201], [810, 214], [960, 217]]);
  const bump = x => (x < 420 ? 1.3 * Math.sin(x * 0.16) + Math.sin(x * 0.37 + 1) : 0.8 * Math.sin(x * 0.09) + 0.5 * Math.sin(x * 0.23));
  const bed = x => ws(x) + depth(x) + bump(x);
  const layer = (key, fn, w, h) => cached('pe' + key, () => { const s = A.canvas(w || W, h || H); fn(s.getContext('2d'), s); return s; });
  const poly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };

  /* ── 遠方的立體地形：X＝剖面上的橫座標、z＝往後的距離、h＝比海面高多少 ── */
  const P = (X, z, h) => { const s = 1 / (1 + z / F); return [480 + (X - 480) * s, HZ + (CH - h) * s, s]; };
  const shore = z => 432 + 26 * smooth(30, 260, z) - 16 * Math.sin(z * 0.009) * smooth(40, 200, z) + 520 * smooth(1000, 1700, z);
  const RW = X => 52 + 6 * Math.sin(X * 0.04) + 5 * Math.sin(X * 0.11);
  const XT = z => 60 - z * 0.22 + 34 * Math.sin(z / 95);
  const N = (x, y, s, sd) => A.noise(x + 4000, y + 200, s, s, 8192, 8192, sd);
  /* 回傳 [高度, 種類]：0 海、1 沙灘、2 陸地、3 河水、4 瀑布 */
  function ground(X, z) {
    const u = shore(z) - X; if (u <= 0) return [0, 0];
    const w = RW(X); if (z < w && X < 440) return [YS - ws(X), 3];
    const lv = u < 95 ? u * 0.13 : 12.4 + (u - 95) * 0.33, base = lerp(YS - ws(X) + 2, Math.min(lv, 125), smooth(w, w + 90, z));
    const M = smooth(110, 330, u), dt = Math.abs(X - XT(z)), tl = 118 + 58 * smooth(285, 300, z) + Math.max(0, z - 300) * 0.12;
    if (dt < (z < 303 ? 7 : 6) + z * 0.012 + N(X, z, 9, 51) * 7 && z < 303 && M > 0.5) return [Math.min(tl, base + 60), z > 282 && z < 303 ? 4 : 3];
    if (u < 95 && z < 1000) return [base, 1];
    const d = Math.min(z - w, dt < 400 && z < 700 ? Math.max(0, dt - 9) * 1.1 + 4 : 400);
    const q = N(X, z, 210, 3), r1 = 1 - Math.abs(N(X + q * 90, z, 170, 5)) * 2, r2 = 1 - Math.abs(N(X, z + q * 60, 74, 7)) * 2, r3 = 1 - Math.abs(N(X, z, 31, 9)) * 2;
    const up = (1 - Math.exp(-d / 150)) * (r1 * r1 * 185 + r2 * r1 * 62 + r3 * 17) + Math.min(9, d * 0.2);
    return [base + up * M + (1 - M) * (6 + N(X, z, 60, 11) * 14) * smooth(95, 170, u), 2];
  }
  let TR = null;
  /* 一次算 n 直行；全部算完回傳 true（先在背景分批算好，切到這一頁就不會卡一下） */
  function build(n) {
      if (!TR) { const cv = A.canvas(W, YS + 6), c = cv.getContext('2d'); TR = { cv, c, im: c.createImageData(W, YS + 6), at: 0 }; }
      if (TR.at >= W) return true;
      const w = W, h = YS + 6, im = TR.im, D = im.data, G = (X, z) => ground(X, z)[0], end = Math.min(W, TR.at + n);
      for (let sx = TR.at; sx < end; sx++) {
        let top = h;
        for (let z = 0; z < 3000; z += 1.4 + z * 0.0085) {
          const s = 1 / (1 + z / F), X = 480 + (sx - 480) / s, g = ground(X, z);
          let hh = g[0], k = g[1], can = 0;
          const M = k === 2 ? smooth(105, 150, shore(z) - X) : 0;
          if (M > 0) { can = N(X, z * 1.3, 7, 21) + 0.5 * N(X, z, 3.2, 23); hh += (4 + can * 9) * M * smooth(RW(X) + 10, RW(X) + 60, z); }
          const y = Math.max(0, Math.floor(HZ + (CH - hh) * s)); if (y >= top) continue;
          let R, Gc, B;
          if (k === 0) { const u = X - shore(z), f = smooth(0, 170, u), far = smooth(200, 2500, z), rp = N(X, z * 2.4, 11 + z * 0.03, 31) * 0.24;
            R = lerp(lerp(126, 38, f), 122, far); Gc = lerp(lerp(203, 126, f), 176, far); B = lerp(lerp(198, 164, f), 204, far); R *= 1 + rp; Gc *= 1 + rp * 0.7; B *= 1 + rp * 0.6; }
          else if (k === 3) { const rp = N(X, z * 2, 6, 33) * 0.35; R = 104 * (1 + rp); Gc = 163 * (1 + rp); B = 176 * (1 + rp * 0.8); }
          else if (k === 4) { const rp = 0.86 + 0.28 * (hash(sx * 1.7) - 0.3); R = 236 * rp; Gc = 246 * rp; B = 250 * rp; }
          else {
            const e = 3 + z * 0.01, h0 = g[0], dx = (G(X + e, z) - h0) / e, dz = (G(X, z + e) - h0) / e, n = Math.sqrt(1 + dx * dx + dz * dz);
            const li = clamp((dx * 0.62 + 0.62 - dz * 0.1) / n + 0.18, 0.2, 1.25), st = Math.hypot(dx, dz), gr = hash(sx * 0.77 + z * 3.1) - 0.5;
            if (k === 1) { const u = shore(z) - X, wet = 1 - smooth(4, 22, u), v = 0.98 + gr * 0.09 + N(X, z, 9, 41) * 0.14; R = lerp(240, 184, wet) * v; Gc = lerp(217, 156, wet) * v; B = lerp(166, 116, wet) * v;
              if (u > 78 && N(X, z, 8, 43) > 0.14 - (u - 78) * 0.03) { R = 128 * v; Gc = 150 * v; B = 76 * v; } }
            else {
              const rock = smooth(1.35, 1.9, st + N(X, z, 14, 45) * 0.9 + smooth(190, 300, h0) * 0.5) * M, bank = 1 - smooth(5, 16, z - RW(X) + N(X, z, 12, 47) * 10), l2 = li * (0.86 + can * 0.75);
              R = lerp(lerp(134, 74, M), 158, rock) * l2; Gc = lerp(lerp(158, 116, M), 150, rock) * l2; B = lerp(lerp(82, 56, M), 138, rock) * l2;
              if (bank > 0 && X < 410) { const p = 0.94 + N(X, z, 3.4, 49) * 0.9; R = lerp(R, 164 * p, bank); Gc = lerp(Gc, 156 * p, bank); B = lerp(B, 142 * p, bank); }
            }
            const fog = 1 - Math.exp(-z / 1500); R = lerp(R, 176, fog); Gc = lerp(Gc, 205, fog); B = lerp(B, 220, fog);
          }
          for (let yy = y; yy < top; yy++) { const q = (yy * w + sx) * 4, v = k === 2 && z < 260 ? 1 + (A.noise(sx, yy, 4, 3, 960, 540, 61) * 0.7 + A.noise(sx, yy, 13, 7, 960, 540, 63) * 0.5) * (1 - z / 300) : 1; D[q] = R * v; D[q + 1] = Gc * v; D[q + 2] = B * v; D[q + 3] = 255; }
          top = y;
        }
      }
      TR.at = end; if (end < W) return false; TR.c.putImageData(im, 0, 0); TR.im = null; return true;
  }
  const terrain = () => { build(W); return TR.cv; };

  /* ── 一顆圓圓的石頭（有亮面、暗面、斑點） ── */
  const STONE = ['#9a8f82', '#8b7a66', '#a9a49a', '#7b7f80', '#b19a7c', '#94705a', '#6f7a78'];
  function stone(c, x, y, rx, ry, a, col, sd) {
    c.save(); c.translate(x, y); c.rotate(a); c.beginPath();
    const n = 14; for (let i = 0; i <= n; i++) { const t = i / n * Math.PI * 2, k = 1 + 0.1 * Math.sin(t * 2 + sd) + 0.05 * Math.sin(t * 3 + sd * 2); i ? c.lineTo(Math.cos(t) * rx * k, Math.sin(t) * ry * k) : c.moveTo(Math.cos(t) * rx * k, Math.sin(t) * ry * k); }
    c.closePath(); const g = c.createRadialGradient(-rx * 0.35, -ry * 0.5, rx * 0.1, 0, 0, rx * 1.15); g.addColorStop(0, tone(col, 0.42)); g.addColorStop(0.5, col); g.addColorStop(1, tone(col, -0.5)); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(38,30,24,0.55)'; c.lineWidth = Math.min(1.2, rx * 0.16); c.stroke();
    if (rx > 6) { c.clip(); for (let i = 0; i < rx * 1.6; i++) { c.fillStyle = i % 2 ? 'rgba(255,250,235,0.25)' : 'rgba(40,32,26,0.22)'; c.fillRect((hash(sd + i) * 2 - 1) * rx, (hash(sd + i * 2.3) * 2 - 1) * ry, 1.3, 1); } }
    c.restore();
  }

  /* ── 珊瑚（都畫在靜態圖裡） ── */
  function blob(c, x, y, rx, ry, col) { const g = c.createRadialGradient(x - rx * 0.35, y - ry * 0.75, 1, x, y - ry * 0.3, Math.max(rx, ry) * 1.2); g.addColorStop(0, tone(col, 0.5)); g.addColorStop(0.55, col); g.addColorStop(1, tone(col, -0.45)); c.fillStyle = g; c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI, 0); c.quadraticCurveTo(x + rx * 0.7, y + 4, x, y + 4); c.quadraticCurveTo(x - rx * 0.7, y + 4, x - rx, y); c.fill(); }
  function staghorn(c, x, y, s, col, sd) {
    const seg = []; const br = (x0, y0, a, l, w, d, k) => { const x1 = x0 + Math.sin(a) * l, y1 = y0 - Math.cos(a) * l; seg.push([x0, y0, x1, y1, w, d]); if (d > 0) for (let i = 0; i < 2 + (d > 1 ? 1 : 0); i++) br(x1, y1, a + (i - (d > 1 ? 1 : 0.5)) * 0.62 + (hash(k * 3.1 + i + sd) - 0.5) * 0.4, l * (0.66 + 0.2 * hash(k + i * 5 + sd)), w * 0.72, d - 1, k * 3 + i + 1); };
    for (let i = -1; i <= 1; i++) br(x + i * s * 0.12, y + 2, i * 0.5, s * 0.36, s * 0.125, 2, i + 5);
    c.lineCap = 'round'; for (const [dx, k, f] of [[1, -0.5, 1.35], [0, 0, 1], [-0.7, 0.4, 0.4]]) { c.strokeStyle = tone(col, k); seg.forEach(q => { c.lineWidth = Math.max(0.8, q[4] * f); c.beginPath(); c.moveTo(q[0] + dx * 0.8, q[1]); c.lineTo(q[2] + dx * 0.8, q[3]); c.stroke(); }); }
    c.fillStyle = tone(col, 0.75); seg.forEach(q => { if (!q[5]) { c.beginPath(); c.arc(q[2], q[3], Math.max(1, q[4] * 0.6), 0, 7); c.fill(); } });
  }
  function brain(c, x, y, r, col) {
    blob(c, x, y, r, r * 0.86, col); c.save(); c.beginPath(); c.ellipse(x, y, r, r * 0.86, 0, Math.PI, 0); c.lineTo(x + r * 0.7, y + 4); c.lineTo(x - r * 0.7, y + 4); c.clip(); c.lineWidth = 1.1;
    for (let j = 0; j < 7; j++) for (const [k, o] of [[-0.5, 0], [0.55, 1]]) { c.strokeStyle = tone(col, k, 0.75); c.beginPath(); for (let i = -r; i <= r; i += 1.5) { const yy = y + 3 - j * r * 0.155 - Math.sqrt(Math.max(0, r * r - i * i)) * 0.09 * j + Math.sin(i * 0.8 + j * 0.55 + Math.sin(i * 0.31 + j) * 1.2) * 1.3 + o * 1.2; i === -r ? c.moveTo(x + i, yy) : c.lineTo(x + i, yy); } c.stroke(); }
    c.restore();
  }
  function table(c, x, y, s, col) {
    c.fillStyle = tone(col, -0.45); c.beginPath(); c.moveTo(x - s * 0.16, y + 3); c.quadraticCurveTo(x - s * 0.05, y - s * 0.3, x - s * 0.4, y - s * 0.5); c.lineTo(x + s * 0.4, y - s * 0.5); c.quadraticCurveTo(x + s * 0.05, y - s * 0.3, x + s * 0.16, y + 3); c.fill();
    c.fillStyle = tone(col, -0.25); c.beginPath(); c.ellipse(x, y - s * 0.5, s * 0.8, s * 0.13, 0, 0, 7); c.fill(); c.fillStyle = col; c.beginPath(); c.ellipse(x, y - s * 0.54, s * 0.8, s * 0.11, 0, 0, 7); c.fill();
    for (let i = 0; i < s * 1.6; i++) { const u = hash(i * 1.9 + s) * 2 - 1; c.fillStyle = tone(col, 0.2 + 0.5 * hash(i * 3.3)); c.fillRect(x + u * s * 0.76, y - s * 0.56 - 2.6 * hash(i * 2.7) + (hash(i) - 0.5) * s * 0.1 * Math.sqrt(1 - u * u), 1.4, 3); }
  }
  function fan(c, x, y, s, col, sd) {
    const br = (x0, y0, a, l, w, d, k) => { if (l < 1.5) return; const x1 = x0 + Math.sin(a) * l, y1 = y0 - Math.cos(a) * l; c.lineWidth = Math.max(0.7, w); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); if (d > 0) { br(x1, y1, a - 0.3 - 0.2 * hash(k + sd), l * 0.8, w * 0.7, d - 1, k * 2); br(x1, y1, a + 0.28 + 0.2 * hash(k * 1.7 + sd), l * 0.8, w * 0.7, d - 1, k * 2 + 1); } };
    c.strokeStyle = tone(col, -0.3); br(x + 0.8, y + 2, 0, s * 0.27, 3, 5, 1); c.strokeStyle = tone(col, 0.12); br(x, y + 2, 0, s * 0.27, 2.2, 5, 1);
  }
  function tubes(c, x, y, s, col) { for (let i = 0; i < 5; i++) { const q = x + (i - 2) * s * 0.17, h = s * (0.5 + 0.5 * hash(i * 2.3 + s)), w = s * 0.17, g = c.createLinearGradient(q - w / 2, 0, q + w / 2, 0); g.addColorStop(0, tone(col, 0.35)); g.addColorStop(1, tone(col, -0.4)); c.fillStyle = g; c.fillRect(q - w / 2, y - h, w, h + 3); c.fillStyle = tone(col, 0.4); c.beginPath(); c.ellipse(q, y - h, w / 2, w * 0.28, 0, 0, 7); c.fill(); c.fillStyle = tone(col, -0.7); c.beginPath(); c.ellipse(q, y - h, w * 0.3, w * 0.16, 0, 0, 7); c.fill(); } }

  /* ── 剖面：地底、沉積物、海水、珊瑚礁（全部存成一張） ── */
  const strip = (c, x0, x1, th, fill) => { c.beginPath(); for (let x = x0; x <= x1; x += 3) x === x0 ? c.moveTo(x, bed(x)) : c.lineTo(x, bed(x)); for (let x = x1; x >= x0; x -= 3) c.lineTo(x, bed(x) + th(x)); c.closePath(); c.fillStyle = fill; c.fill(); };
  const taper = (x0, x1, a, b, h) => x => h * smooth(x0, x0 + a, x) * (1 - smooth(x1 - b, x1, x)) + 1.4 * Math.sin(x * 0.13);
  function section() {
    return layer('section', c => {
      c.drawImage(A.sky(W, YS, HZ), 0, 0); c.drawImage(terrain(), 0, 0); c.fillStyle = '#5fb0c2'; c.fillRect(380, YS + 1, 60, 24);
      /* 海水：越深越暗 */
      c.save(); c.beginPath(); c.moveTo(428, YS); for (let x = 428; x <= W; x += 4) c.lineTo(x, bed(x)); c.lineTo(W, YS); c.closePath(); c.clip();
      let g = c.createLinearGradient(0, YS, 0, 470); [[0, '#58bfcb'], [0.16, '#3aa0b8'], [0.36, '#216f95'], [0.62, '#113f66'], [0.85, '#09233f'], [1, '#07192e']].forEach(q => g.addColorStop(q[0], q[1])); c.fillStyle = g; c.fillRect(420, YS, 540, 230);
      g = c.createRadialGradient(545, 292, 10, 545, 292, 130); g.addColorStop(0, 'rgba(120,232,222,0.55)'); g.addColorStop(1, 'rgba(120,232,222,0)'); c.fillStyle = g; c.fillRect(420, YS, 300, 170);
      for (let i = 0; i < 12; i++) { const x = 470 + hash(i * 2.2) * 480, w = 6 + hash(i * 3.7) * 15, l = 70 + hash(i * 5.1) * 60; for (let j = 1; j <= 4; j++) { const v = w * j / 4, q = c.createLinearGradient(0, YS, 0, YS + l); q.addColorStop(0, 'rgba(214,250,244,0.06)'); q.addColorStop(1, 'rgba(214,250,244,0)'); c.fillStyle = q; poly(c, [[x - v / 2, YS], [x + v / 2, YS], [x + v - l * 0.3, YS + l], [x - v - l * 0.3, YS + l]]); c.fill(); } }
      /* 遠處的珊瑚礁（淡淡的影子）、大陸坡遠景 */
      c.globalAlpha = 0.42; for (let i = 0; i < 9; i++) { const x = 508 + i * 14, y = bed(x) - 2; [staghorn, brain, fan][i % 3](c, x, y, i % 3 === 1 ? 15 : 50, '#4aa3b4', i); }
      c.globalAlpha = 0.35; A.path(c, 600, W, x => bed(x) - 26 - 16 * Math.sin(x * 0.021) - 5 * Math.sin(x * 0.09), H); c.fillStyle = '#0a2036'; c.fill(); c.globalAlpha = 1; c.restore();

      /* 地底：老岩石 */
      A.path(c, 0, W, bed, YB, 3); c.fillStyle = A.pattern(c, 'bs', '#7d6f68'); c.fill();
      c.save(); A.path(c, 0, W, bed, YB, 3); c.clip(); g = c.createLinearGradient(0, 200, 0, YB); g.addColorStop(0, 'rgba(30,22,18,0)'); g.addColorStop(1, 'rgba(26,20,18,0.42)'); c.fillStyle = g; c.fillRect(0, 100, W, H); c.restore();
      /* 深海的泥、大陸坡的細砂和泥 */
      const mud = taper(690, 1100, 90, 30, 34), sand = taper(400, 700, 34, 130, 32), reef = x => 40 * smooth(494, 524, x) * (1 - smooth(590, 634, x)), grav = taper(-60, 440, 30, 60, 36);
      strip(c, 612, W, x => 10 + mud(x), A.pattern(c, 'md', '#857566'));
      c.save(); strip(c, 690, W, mud, 'rgba(0,0,0,0)'); c.clip(); for (let i = 0; i < 26; i++) { c.strokeStyle = i % 2 ? 'rgba(236,222,200,0.22)' : 'rgba(40,30,26,0.32)'; c.lineWidth = 1; c.beginPath(); for (let x = 680; x <= W; x += 6) { const y = bed(x) + 3 + i * 1.9 + 0.7 * Math.sin(x * 0.06 + i); x === 680 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke(); } c.restore();
      /* 海岸的砂 */
      strip(c, 400, 700, sand, A.pattern(c, 'ss', '#e3c484'));
      /* 珊瑚礁：白色的石灰岩骨架，裡面有貝殼、珊瑚碎屑 */
      strip(c, 494, 634, reef, A.pattern(c, 'ls', '#eee5d0'));
      for (let i = 0; i < 26; i++) { const x = 516 + hash(i * 1.7) * 92, y = bed(x) + 5 + hash(i * 3.1) * (reef(x) - 11); if (reef(x) < 18) continue; if (i % 3) { A.shell(c, x, y, 2.6 + 1.6 * hash(i), hash(i * 5) * 6); } else { c.strokeStyle = '#b79a78'; c.lineWidth = 1.7; c.lineCap = 'round'; const a = hash(i * 7) * 3; c.beginPath(); c.moveTo(x - 4 * Math.cos(a), y - 4 * Math.sin(a)); c.lineTo(x + 4 * Math.cos(a), y + 4 * Math.sin(a)); c.moveTo(x, y); c.lineTo(x + 3 * Math.sin(a), y - 3 * Math.cos(a)); c.stroke(); } }
      /* 河流的礫石和粗砂 */
      strip(c, 0, 440, grav, A.pattern(c, 'ss', '#a98f6c'));
      c.save(); strip(c, 0, 440, grav, 'rgba(0,0,0,0)'); c.clip();
      const L = []; for (let i = 0; i < 520; i++) { const x = hash(i * 1.31) * 430, d = hash(i * 2.17), r = (2.6 + 6.5 * Math.pow(hash(i * 3.7), 2)) * lerp(1.15, 0.5, smooth(180, 430, x)); L.push([x, bed(x) + d * 38, r, i]); }
      L.sort((a, b) => b[1] - a[1]).forEach(q => stone(c, q[0], q[1], q[2] * 1.25, q[2] * 0.85, (hash(q[3] * 4.3) - 0.5) * 0.9, STONE[q[3] % 7], q[3])); c.restore();
      /* 海底表面的亮邊 */
      c.lineWidth = 1.6; [[436, 510, 'rgba(255,244,206,0.8)'], [612, 760, 'rgba(210,196,170,0.4)'], [760, W, 'rgba(176,164,150,0.45)']].forEach(q => { A.path(c, q[0], q[1], x => bed(x) + 0.6, undefined, 3); c.strokeStyle = q[2]; c.stroke(); });
      /* 珊瑚礁本體 */
      const at = (f, x, ...a) => f(c, x, bed(x) + 1, ...a);
      at(fan, 517, 44, '#b066c9', 2); at(staghorn, 541, 54, '#f0a35a', 3); at(table, 592, 47, '#5fb7a6'); at(fan, 614, 46, '#e2567c', 5); at(tubes, 567, 33, '#e8c24c');
      at(brain, 527, 13, '#a8b558'); at(staghorn, 579, 36, '#f284ad', 8); at(brain, 552, 12, '#d98b6a'); at(brain, 602, 14, '#cfa24e'); at(staghorn, 505, 22, '#ef8fb0', 4); at(brain, 618, 7, '#9f7fc4');
      /* 海灘剖面上的貝殼 */
      [[448, 2.8], [470, 3.2], [486, 2.6]].forEach((q, i) => A.shell(c, q[0], bed(q[0]) + 9 + i * 3, q[1], i));
      /* 深海底：海參、蛇尾、玻璃海綿 */
      const y1 = bed(832); c.fillStyle = '#7e4a5c'; c.beginPath(); c.ellipse(832, y1 - 3, 13, 4.6, 0.03, 0, 7); c.fill(); c.strokeStyle = '#b47d8c'; c.lineWidth = 1.4; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(822 + i * 4, y1 - 6.5); c.lineTo(821 + i * 4, y1 - 10); c.stroke(); }
      const y2 = bed(780); c.strokeStyle = 'rgba(214,226,232,0.65)'; c.lineWidth = 1; for (let j = 0; j < 2; j++) { const x = 778 + j * 13, h = 30 - j * 9; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x, y2); c.quadraticCurveTo(x + i * 3.4, y2 - h * 0.5, x + i * 2.4, y2 - h); c.stroke(); } for (let k = 1; k < 5; k++) { c.beginPath(); c.ellipse(x, y2 - h * (0.2 + k * 0.2), 2 + k * 0.8, 1.1, 0, 0, 7); c.stroke(); } }
      c.strokeStyle = '#a8745c'; c.lineWidth = 1.6; const y3 = bed(918) - 1; for (let i = 0; i < 5; i++) { const a = -0.25 - i * 0.66; c.beginPath(); c.moveTo(918, y3); c.quadraticCurveTo(918 + 7 * Math.cos(a), y3 + 5 * Math.sin(a) * 0.6, 918 + 13 * Math.cos(a + 0.3), y3 + 7 * Math.sin(a) * 0.5); c.stroke(); } c.fillStyle = '#c08c70'; c.beginPath(); c.ellipse(918, y3, 3, 1.9, 0, 0, 7); c.fill();
    });
  }
  const BOULD = [[22, 17], [48, 11], [86, 19], [116, 12], [148, 18], [174, 10], [201, 16], [226, 10], [281, 14], [300, 8], [322, 11], [350, 7], [376, 6]];
  /* 河床上的大石頭：大的露出水面，下半截泡在水裡 */
  function boulder(c, x, y, r, i) {
    const col = ['#8a7d6c', '#7d7a74', '#94826a', '#766b60'][i % 4], n = 11, V = [];
    for (let k = 0; k < n; k++) { const t = (k + 0.5 * hash(k * 3.1 + i * 7)) / n * Math.PI * 2, q = 0.88 + 0.24 * hash(k * 5.3 + i * 2.9); V.push([x + Math.cos(t) * r * 1.22 * q, y + Math.sin(t) * r * 0.9 * q]); }
    c.save(); c.beginPath(); for (let k = 0; k <= n; k++) { const p = V[k % n], q = V[(k + 1) % n], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; k ? c.quadraticCurveTo(p[0], p[1], mx, my) : c.moveTo(mx, my); } c.closePath();
    c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(38,30,24,0.8)'; c.lineWidth = 1.5; c.stroke(); c.clip();
    /* 霧面的粗糙顆粒，沒有反光點；上面受光、底面暗 */
    for (let yy = Math.floor(y - r * 1.2); yy < y + r * 1.2; yy++) for (let xx = Math.floor(x - r * 1.5); xx < x + r * 1.5; xx++) {
      const l = (A.noise(xx + i * 37, yy, 5, 4, 960, 540, 71) + A.noise(xx, yy + i * 19, 2, 2, 960, 540, 73) * 0.7) * 0.75 - smooth(-0.35, 0.9, (yy - y) / r + (xx - x) / r * 0.3) * 0.62 + 0.16;
      c.fillStyle = l > 0 ? `rgba(226,212,186,${Math.min(0.5, l)})` : `rgba(34,26,20,${Math.min(0.72, -l)})`; c.fillRect(xx, yy, 1, 1); }
    c.strokeStyle = 'rgba(36,28,22,0.6)'; c.lineWidth = 0.9; c.beginPath(); c.moveTo(x - r * 0.5, y - r * 0.8); c.lineTo(x - r * 0.15, y - r * 0.2); c.lineTo(x - r * 0.3, y + r * 0.4); c.moveTo(x - r * 0.15, y - r * 0.2); c.lineTo(x + r * 0.5, y); c.stroke(); c.restore();
  }
  const boulders = () => layer('boulders', c => { BOULD.forEach((b, i) => boulder(c, b[0], bed(b[0]) - b[1] * 0.78, b[1], i));
    c.globalCompositeOperation = 'source-atop'; c.beginPath(); for (let x = 0; x <= 436; x += 3) c.lineTo(x, ws(x) + 5); c.lineTo(436, 300); c.lineTo(0, 300); c.closePath(); c.fillStyle = 'rgba(70,140,160,0.16)'; c.fill(); }, 440, 300);

  /* ── 河水：前面剖開的水＋水面往下游沖的白色水花 ── */
  function river(c, t) {
    c.beginPath(); for (let x = 0; x <= 436; x += 4) { const y = ws(x) + Math.sin(x * 0.13 - t * 7) * 1.1 + Math.sin(x * 0.31 - t * 11) * 0.7; x ? c.lineTo(x, y) : c.moveTo(x, y); } for (let x = 436; x >= 0; x -= 4) c.lineTo(x, bed(x)); c.closePath(); const g = c.createLinearGradient(396, 0, 434, 0); g.addColorStop(0, 'rgba(96,182,204,0.42)'); g.addColorStop(1, 'rgba(96,182,204,0)'); c.fillStyle = g; c.fill(); c.drawImage(boulders(), 0, 0);
    /* 水流線：長度、速度都跟著搬運能量 */
    c.lineCap = 'round';
    for (let q = 0; q < 3; q++) { c.strokeStyle = ['rgba(255,255,255,0.85)', 'rgba(232,248,252,0.6)', 'rgba(24,82,104,0.3)'][q]; c.lineWidth = [1.7, 1.2, 1.3][q]; c.beginPath();
      for (let i = q; i < 114; i += 3) { const z = Math.pow(hash(i * 2.9), 1.3) * 46, X = flow(i, t), l = 5 + 15 * peE(X), k = i % 2; for (let j = 0; j <= 3; j++) { const xx = X + l * j / 3; if (xx > 430) break; const p = P(xx, z, YS - ws(xx) + 0.8 * Math.sin(xx * 0.2 - t * 6 + i)), y = k && z < 12 ? ws(xx) + 4 + 9 * hash(i * 1.1) : p[1]; j ? c.lineTo(k && z < 12 ? xx : p[0], y) : c.moveTo(k && z < 12 ? xx : p[0], y); } } c.stroke(); }
    /* 落差、石頭旁邊的白水 */
    c.fillStyle = '#ffffff';
    [[82, 20], [193, 20], [310, 18]].forEach((f, n) => { for (let i = 0; i < 34; i++) { const u = (hash(i * 1.7 + n) + t * (1.5 + hash(i) * 0.6)) % 1, x = f[0] - 8 + u * (f[1] + 14), z = hash(i * 3.1) * 48, p = P(x, z, YS - ws(x) + Math.abs(Math.sin(t * 9 + i * 2)) * 4 * u); c.globalAlpha = 0.75 * Math.sin(Math.PI * u); c.beginPath(); c.arc(p[0], p[1], 1.2 + 2 * hash(i * 5.3), 0, 7); c.fill(); } });
    BOULD.forEach((b, n) => { if (b[1] < 8) return; for (let i = 0; i < 7; i++) { const u = (hash(i * 2.7 + n) + t * 1.7) % 1; c.globalAlpha = 0.7 * (1 - u); c.beginPath(); c.arc(b[0] - b[1] * 0.9 + u * b[1] * 2.3, ws(b[0]) + 1 - Math.sin(Math.PI * u) * b[1] * 0.42, 1 + 1.5 * hash(i + n), 0, 7); c.fill(); } });
    /* 山上的瀑布 */
    for (let i = 0; i < 12; i++) { const u = (hash(i * 4.4) + t * 0.9) % 1, a = P(XT(292) + (hash(i * 6.1) - 0.5) * 12, 290, 176 - 56 * u); c.globalAlpha = 0.5; c.fillRect(a[0], a[1], 1.1, 5); }
    c.globalAlpha = 1;
  }
  /* 水花往下游的位置：速度＝26＋150×能量（和顆粒同一條曲線） */
  const TT = (() => { const a = [0]; for (let x = 0; x < 430; x++) a.push(a[x] + 1 / (26 + 150 * peE(x))); return a; })();
  function flow(i, t) { const T = TT[430], v = (hash(i * 1.93) * T + t) % T; let lo = 0, hi = 430; while (hi - lo > 1) { const m = (lo + hi) >> 1; TT[m] > v ? hi = m : lo = m; } return lo + (v - TT[lo]) / (TT[hi] - TT[lo]); }

  /* ── 海浪：一道一道往岸邊推，靠岸變高、捲起來、碎成白浪 ── */
  const WV = 3, SP = 0.17;
  const wave = (i, t) => { const u = (t * SP + i / WV) % 1; return { x: 566 - 142 * u, h: 11 * smooth(0, 0.6, u) * (1 - smooth(0.68, 0.98, u)) + 0.5, b: smooth(0.42, 0.66, u), a: smooth(0, 0.15, u) * (1 - smooth(0.9, 1, u)), u }; };
  function surf(c, t) {
    const V = []; for (let i = 0; i < WV; i++) V.push(wave(i, t));
    const sy = x => { let y = YS + (Math.sin(x * 0.045 + t * 1.5) * 1.1 + Math.sin(x * 0.11 + t * 2.1) * 0.5) * smooth(430, 520, x); V.forEach(v => { const d = x - v.x, w = d < 0 ? 5 + 3 * (1 - v.b) : 17; y -= v.h * Math.exp(-d * d / (w * w)); }); return y; };
    c.beginPath(); c.moveTo(430, YS + 1.5); for (let x = 430; x <= W; x += 3) c.lineTo(x, sy(x)); c.lineTo(W, YS + 1.5); c.closePath(); c.fillStyle = '#5cbfca'; c.fill();
    c.strokeStyle = 'rgba(240,252,255,0.9)'; c.lineWidth = 1.8; c.beginPath(); for (let x = 430; x <= W; x += 4) x === 430 ? c.moveTo(x, sy(x)) : c.lineTo(x, sy(x)); c.stroke();
    /* 往遠方延伸的浪線 */
    V.forEach((v, n) => { const off = v.x - 432;
      for (let q = 0; q < 2; q++) { c.beginPath(); for (let j = 0; j <= 70; j++) { const z = Math.pow(j / 70, 1.7) * 900, X = shore(z) + off + 5 * Math.sin(z * 0.03 + n * 2) + 2 * Math.sin(z * 0.07 + t), p = P(X, z, v.h * (q ? 0.35 : 0.9)); j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }
        c.globalAlpha = v.a * (q ? 0.45 : 0.3 + 0.65 * v.b); c.strokeStyle = q ? '#2b87a0' : '#ffffff'; c.lineWidth = q ? 1.4 : 1.3 + 2.2 * v.b; if (!q) c.stroke(); else { c.save(); c.translate(3, 1); c.stroke(); c.restore(); } }
      /* 碎浪的泡沫 */
      c.fillStyle = '#ffffff'; for (let i = 0; i < 40; i++) { const z = Math.pow(hash(i * 1.9 + n), 2) * 300, X = shore(z) + off + 5 * Math.sin(z * 0.03 + n * 2) + hash(i * 2.7 + Math.floor(t * 9)) * 11 * v.b, p = P(X, z, v.h * hash(i * 3.3) * 0.9); c.globalAlpha = v.a * v.b * 0.8; c.beginPath(); c.arc(p[0], p[1], (0.8 + 1.7 * hash(i * 5.9)) * p[2], 0, 7); c.fill(); }
      /* 剖面上捲起來的浪頭 */
      if (v.b > 0 && v.a > 0.1) { c.globalAlpha = v.a * v.b; const y = YS - v.h; c.beginPath(); c.moveTo(v.x + 9, y + 2); c.quadraticCurveTo(v.x - 2, y - 4, v.x - 10, y + v.h * 0.55); c.quadraticCurveTo(v.x - 5, y + 2.5, v.x + 1, y + 5); c.closePath(); c.fill(); for (let i = 0; i < 16; i++) { c.beginPath(); c.arc(v.x - 13 + 20 * hash(i * 1.3 + Math.floor(t * 10)), YS - v.h * hash(i * 2.9 + Math.floor(t * 10)) * 1.05 + 2, 1 + 1.6 * hash(i), 0, 7); c.fill(); } }
    });
    /* 沖上沙灘的薄薄水膜 */
    const k = 0.5 + 0.5 * Math.sin(t * 1.07 * 3); c.globalAlpha = 0.6; c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); for (let j = 0; j <= 22; j++) { const z = 54 + Math.pow(j / 22, 1.6) * 700, p = P(shore(z) - 4 - 9 * k + 4 * Math.sin(z * 0.05), z, 1); j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.stroke(); c.globalAlpha = 1;
  }

  /* ── 魚 ── */
  const FISH = {
    clown(c) { body(c, '#f07a28', 9, 4.6); c.fillStyle = '#fff'; c.fillRect(-4.6, -4, 2, 8); c.fillRect(1.6, -4.6, 2.2, 9.2); c.fillStyle = '#20242c'; c.fillRect(-2.6, -4.3, 0.6, 8.6); c.fillRect(3.8, -4, 0.6, 8); },
    tang(c) { body(c, '#2867d8', 10, 5.6); c.fillStyle = '#142150'; c.beginPath(); c.ellipse(-0.6, -0.8, 6, 2.2, -0.12, 0, 7); c.fill(); },
    butter(c) { body(c, '#f7d13c', 7.6, 6.4); c.fillStyle = '#2b2a30'; c.fillRect(3.2, -5, 1.6, 9); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(-1, -5.5, 1, 11); },
    small(c) { body(c, '#7fd8d0', 5, 2); }
  };
  const TAIL = { clown: '#f07a28', tang: '#f4d03e', butter: '#f7d13c', small: '#7fd8d0' };
  function body(c, col, rx, ry) { const g = c.createLinearGradient(0, -ry, 0, ry); g.addColorStop(0, tone(col, -0.12)); g.addColorStop(0.5, tone(col, 0.18)); g.addColorStop(1, tone(col, 0.45)); c.fillStyle = tone(col, -0.2); c.beginPath(); c.moveTo(-rx * 0.6, -ry * 0.7); c.quadraticCurveTo(0, -ry * 1.7, rx * 0.5, -ry * 0.7); c.lineTo(rx * 0.3, ry * 0.7); c.quadraticCurveTo(-rx * 0.2, ry * 1.5, -rx * 0.6, ry * 0.6); c.fill(); c.beginPath(); c.moveTo(rx, 0); c.quadraticCurveTo(rx * 0.5, -ry, 0, -ry); c.quadraticCurveTo(-rx * 0.6, -ry * 0.9, -rx, 0); c.quadraticCurveTo(-rx * 0.6, ry * 0.9, 0, ry); c.quadraticCurveTo(rx * 0.5, ry, rx, 0); c.fillStyle = g; c.fill(); c.save(); c.clip(); }
  function fishPic(k) { return layer('fish' + k, c => { c.scale(3, 3); c.translate(14, 11); c.save(); FISH[k](c); c.restore(); c.restore(); if (k !== 'small') { c.fillStyle = '#fff'; c.beginPath(); c.arc(6, -1.4, 1.1, 0, 7); c.fill(); c.fillStyle = '#15181f'; c.beginPath(); c.arc(6.2, -1.4, 0.65, 0, 7); c.fill(); } }, 84, 66); }
  function fish(c, k, x, y, d, t, s) { const L = k === 'small' ? 4.6 : 8, w = 1 + 0.35 * Math.sin(t * 9 + x); c.save(); c.translate(x, y); c.scale(d * s, s); c.fillStyle = TAIL[k]; c.beginPath(); c.moveTo(-L * 0.8, 0); c.lineTo(-L * 0.8 - L * 0.62 * w, -L * 0.5); c.lineTo(-L * 0.8 - L * 0.4 * w, 0); c.lineTo(-L * 0.8 - L * 0.62 * w, L * 0.5); c.fill(); c.drawImage(fishPic(k), -14, -11, 28, 22); c.restore(); }
  const SWIM = [['clown', 536, 290, 14, 0.5, 0.8], ['tang', 572, 280, 30, 0.33, 0.85], ['butter', 600, 300, 22, 0.42, 0.8], ['clown', 556, 314, 10, 0.7, 0.62], ['butter', 552, 272, 24, 0.27, 0.62], ['tang', 634, 306, 26, 0.3, 0.7]];
  function animals(c, t) {
    SWIM.forEach((f, i) => { const a = t * f[4] + i * 2; fish(c, f[0], f[1] + f[3] * Math.sin(a), f[2] + 3 * Math.sin(a * 1.7 + i), Math.cos(a) > 0 ? 1 : -1, t, f[5]); });
    const sx = 640 + 60 * Math.sin(t * 0.16), d = Math.cos(t * 0.16) > 0 ? 1 : -1; for (let i = 0; i < 9; i++) fish(c, 'small', sx + (hash(i * 2.1) - 0.5) * 46, 276 + hash(i * 3.7) * 20 + Math.sin(t * 1.4 + i) * 1.6, d, t + i, 0.72);
    /* 深海的鮟鱇魚：頭上一點微光 */
    const x = 812 + 15 * Math.sin(t * 0.13), y = 404 + 4 * Math.sin(t * 0.5), lx = x - 21, ly = y - 13, g = c.createRadialGradient(lx, ly, 0, lx, ly, 30); g.addColorStop(0, 'rgba(190,255,236,0.75)'); g.addColorStop(0.2, 'rgba(120,236,220,0.28)'); g.addColorStop(1, 'rgba(120,236,220,0)'); c.fillStyle = g; c.fillRect(lx - 30, ly - 30, 60, 60);
    c.drawImage(layer('angler', q => { q.scale(3, 3); q.translate(26, 18); q.fillStyle = '#3a2f3d'; q.beginPath(); q.moveTo(-14, 1); q.quadraticCurveTo(-10, -11, 2, -10); q.quadraticCurveTo(12, -8, 17, -1); q.lineTo(25, -7); q.lineTo(23, 0); q.lineTo(25, 7); q.lineTo(17, 2); q.quadraticCurveTo(9, 11, -2, 10); q.quadraticCurveTo(-11, 9, -15, 5); q.quadraticCurveTo(-9, 5, -5, 2); q.quadraticCurveTo(-9, 2, -14, 1); q.fill(); q.strokeStyle = '#75657a'; q.lineWidth = 0.9; q.stroke(); q.strokeStyle = '#dfe6dc'; q.lineWidth = 0.8; for (let i = 0; i < 4; i++) { q.beginPath(); q.moveTo(-13 + i * 2.4, 1.4); q.lineTo(-12.6 + i * 2.4, 3.8); q.stroke(); } q.strokeStyle = '#75657a'; q.beginPath(); q.moveTo(-5, -9); q.quadraticCurveTo(-13, -19, -21, -13); q.stroke(); q.fillStyle = '#d9fff2'; q.beginPath(); q.arc(-21, -13, 1.7, 0, 7); q.fill(); q.beginPath(); q.arc(-7, -3.4, 1.3, 0, 7); q.fill(); q.fillStyle = '#5a4a5e'; q.beginPath(); q.ellipse(5, 2, 4, 2.2, 0.3, 0, 7); q.fill(); }, 168, 108), x - 26, y - 18, 56, 36);
  }

  /* ── 被搬運的顆粒：大小、速度、在哪裡沉下來都沿用原檔的 PE.parts ── */
  const pebble = i => layer('peb' + i, c => { c.scale(4, 4); stone(c, 8, 8, 5.2, 4.1, 0.2, ['#b3a08a', '#a08b72', '#c0b3a0'][i], i * 2.3 + 1); }, 64, 64);
  function py(p) {
    const yb = bed(p.x) - PE.G[p.k][0]; if (p.k === 0) return yb - (p.st ? 0 : Math.abs(Math.sin(p.x * 0.09 + p.h * 6)) * 2.4 * peE(p.x));
    if (p.k === 1) return yb - (p.st ? 0 : Math.abs(Math.sin(p.x * 0.075 + p.h * 9)) * (3 + 7 * p.h));
    const top = ws(p.x) + 3, d = yb - top, mid = top + d * lerp(0.25 + 0.4 * p.h, 0.6 + 0.25 * p.h, smooth(640, 860, p.x)); return p.st ? lerp(mid, yb, (p.dy + 1 - Math.max(0, p.a)) / 2) : mid;
  }
  function grains(c, t) {
    /* 深海裡慢慢往下沉的細泥：很小、很慢 */
    c.fillStyle = '#b9a994'; for (let i = 0; i < 130; i++) { const x = 690 + hash(i * 1.37) * 268, yb = bed(x), d = yb - YS - 40, u = (hash(i * 3.3) + t * (5 + 4 * hash(i * 2.1)) / d) % 1, s = 1.2 + 0.9 * hash(i * 4.7); c.globalAlpha = (0.25 + 0.6 * u) * smooth(0, 0.1, u); c.fillRect(x + 3 * Math.sin(t * 0.3 + i), YS + 40 + d * u, s, s); }
    /* 貼著海底的混濁泥水 */
    c.fillStyle = '#a08f7c'; c.globalAlpha = 0.1; for (const h of [6, 13, 22]) { c.beginPath(); for (let x = 700; x <= W; x += 10) c.lineTo(x, bed(x) - (h + 2.5 * Math.sin(x * 0.03 + t * 0.3 + h)) * smooth(700, 790, x)); for (let x = W; x >= 700; x -= 10) c.lineTo(x, bed(x)); c.fill(); }
    PE.parts.forEach((p, i) => { const y = py(p), r = PE.G[p.k][0]; c.globalAlpha = clamp(p.k === 2 && p.st ? p.a * 2 : p.a, 0, 1);
      if (p.k === 0) { const s = r * 3.08; c.save(); c.translate(p.x, y); if (!p.st) c.rotate(p.x * 0.12); c.drawImage(pebble(i % 3), -s / 2, -s / 2, s, s); c.restore(); }
      else { c.fillStyle = p.k === 1 ? 'rgba(92,62,24,0.75)' : 'rgba(40,28,20,0.5)'; c.beginPath(); c.arc(p.x + 0.4, y + 0.5, r + 0.5, 0, 7); c.fill(); c.fillStyle = p.k === 1 ? '#f6dc9a' : '#c4b19a'; c.beginPath(); c.arc(p.x, y, r, 0, 7); c.fill(); } });
    c.globalAlpha = 1;
  }

  /* 一行字：超過 maxW 就橫向壓窄一點點，不縮小字級 */
  function line(c, s, x, y, col, maxW, sz) { c.font = `bold ${sz || 22}px "Noto Sans TC", "JetBrains Mono"`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillStyle = col; c.fillText(s, x, y, maxW); }
  function draw(c, t, dt) {
    peStep(dt);
    c.drawImage(section(), 0, 0);
    /* 海水的光紋（只到淺處） */
     A.seaLive(c, 434, W, YS, bed, t, 0.7);
    river(c, t); surf(c, t); animals(c, t); grains(c, t);

    /* 地名（文字同原檔） */
    A.label(c, tr('河流上游', 'Upper river'), 200, 292, WHT, 'center'); A.label(c, tr('海岸', 'Coast'), 440, 332, WHT, 'center');
    A.label(c, tr('珊瑚礁（溫暖淺海）', 'Reef (warm shallow sea)'), tr(546, 530), 400, '#ffd0e0', 'center'); A.label(c, tr('深海', 'Deep sea'), 765, 352, '#bfefff', 'center'); A.label(c, tr('海平面', 'Sea level'), 852, YS + 32, '#bfefff', 'right');

    /* 探測器 */
    const x = PE.x, yb = bed(x) + 3, yp = ws(x) - 20;
    c.save(); c.lineCap = 'butt'; for (const [w, col] of [[4.6, 'rgba(40,32,10,0.55)'], [2.6, YEL]]) { c.setLineDash([6, 4]); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(x, yp); c.lineTo(x, yb - 9); c.stroke(); } c.setLineDash([]);
    c.beginPath(); c.moveTo(x, yp + 3); c.lineTo(x - 10, yp - 15); c.lineTo(x + 10, yp - 15); c.closePath(); c.fillStyle = YEL; c.fill(); c.strokeStyle = '#5a4712'; c.lineWidth = 1.6; c.stroke();
    const r = 11 + Math.sin(t * 4) * 2; c.beginPath(); c.arc(x, yb, r, 0, 7); c.strokeStyle = 'rgba(40,32,10,0.6)'; c.lineWidth = 5; c.stroke(); c.strokeStyle = YEL; c.lineWidth = 3; c.stroke(); c.restore();

    /* 讀數（內容同原檔） */
    const Z = peZone(x), E = peE(x), bx = 570, by = 10, bw = 380, bh = 184, tx = bx + 14, mw = bw - 28;
    c.fillStyle = 'rgba(13,32,26,0.93)'; e_rr(c, bx, by, bw, bh, 10); c.fill(); c.strokeStyle = 'rgba(255,224,102,0.75)'; c.lineWidth = 2; e_rr(c, bx, by, bw, bh, 10); c.stroke();
    line(c, tr('探測點：', 'Probe: ') + tr(...Z.n), tx, by + 29, YEL, mw, 23);
    line(c, tr('搬運能量', 'Energy'), tx, by + 59, '#cfdad5', 90);
    const gc = E > 0.6 ? '#ff7a45' : E > 0.3 ? '#ffd166' : '#55e9ff'; c.fillStyle = 'rgba(255,255,255,0.14)'; c.fillRect(tx + 100, by + 43, 180, 17); c.fillStyle = gc; c.fillRect(tx + 100, by + 43, 180 * E, 17); line(c, `${Math.round(E * 100)}%`, tx + 292, by + 60, gc, 60);
    line(c, tr(...Z.e), tx, by + 88, WHT, mw); line(c, tr('沉積物：', 'Sediment: ') + tr(...Z.g), tx, by + 117, WHT, mw); line(c, tr('變成岩石：', 'Becomes: ') + tr(...Z.r), tx, by + 146, WHT, mw); line(c, tr('顆粒越大 → 能量越高', 'Bigger grains → more energy'), tx, by + 174, '#bfefff', mw);

    /* 最下面：圖例＋說明 */
    c.fillStyle = 'rgb(15,33,28)'; c.fillRect(0, YB, W, H - YB); c.fillStyle = 'rgba(255,224,102,0.6)'; c.fillRect(0, YB, W, 1.5);
    let lx = 30; [[0, tr('礫石', 'Gravel')], [1, tr('砂', 'Sand')], [2, tr('泥', 'Mud')]].forEach(([k, s]) => { const g = PE.G[k][0]; if (k === 0) c.drawImage(pebble(0), lx - 9, 515, 18, 18); else { c.fillStyle = k === 1 ? '#f6dc9a' : '#c4b19a'; c.beginPath(); c.arc(lx, 524, g + 1, 0, 7); c.fill(); } line(c, s, lx + 14, 532, WHT, 90); lx += 14 + c.measureText(s).width + 30; });
    const cap = tr('示意圖不依比例：顆粒放大了很多', 'Not to scale: grains are hugely enlarged'); A.label(c, cap, 936, 532, '#b9c9c2', 'right', { plate: false });
  }
  const warm = () => { try { if (!build(40)) setTimeout(warm, 30); else section(); } catch (e) { /* 正式畫的時候再處理 */ } };
  setTimeout(warm, 1200);
  const old = peDraw; let bad = false;
  window.peDraw = function (c, t, dt) {
    if (bad) return old(c, t, dt);
    c.save(); try { draw(c, t, dt); c.restore(); } catch (e) { bad = true; console.warn('env redraw fallback', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; old(c, t, 0); }
  };
})();
