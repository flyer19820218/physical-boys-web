/* climate_ocean_8 ｜替太平洋量體溫（n8watch，4 步）
   ①一排海上浮標量海溫 ②衛星從太空看海面 ③監測區：Niño 1+2、3、4，再框出跨在 3、4 區之間的 Niño 3.4（5°N～5°S、170°W～120°W）④比常年高 0.5℃ 以上並持續好幾個月 → 聖嬰
   色彩圖與距平曲線都是示意資料，不是某一年的觀測值；海岸線：Natural Earth（公有領域） */
(function () {
  'use strict';
  const { ease, seg, lerp, hash, clamp01, rr, rgba } = W5, N = N8, TAU = Math.PI * 2, W = 960, H = 540;
  const PC = { x: 0, y: 0, w: 960, h: 540, lon0: 112, lon1: 290, lat0: -48, lat1: 52 };

  /* ── 浮標（原點＝水線中央） ── */
  function buoy(c, x, y, k, t) {
    c.save(); c.translate(x, y + Math.sin(t * 1.6 + x) * 3 * k); c.rotate(Math.sin(t * 1.25 + x * 0.3) * 0.045); c.scale(k, k); c.lineJoin = 'round'; c.lineCap = 'round';
    /* 塔架 */
    [['#50606a', 6], ['#d7e0e2', 3]].forEach(q => { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); c.moveTo(-34, -20); c.lineTo(-11, -104); c.moveTo(34, -20); c.lineTo(11, -104); c.moveTo(0, -12); c.lineTo(0, -104); c.moveTo(-26, -50); c.lineTo(26, -50); c.moveTo(-18, -78); c.lineTo(18, -78); c.moveTo(-34, -20); c.lineTo(18, -78); c.moveTo(34, -20); c.lineTo(-18, -78); c.stroke(); });
    let g = c.createLinearGradient(-22, 0, 22, 0); g.addColorStop(0, '#9fb0b6'); g.addColorStop(0.4, '#ffffff'); g.addColorStop(1, '#7f9198'); c.fillStyle = g; rr(c, -24, -112, 48, 9, 3); c.fill();
    /* 太陽能板、儀器、天線、風速計 */
    c.save(); c.translate(-1, -62); c.transform(1, 0.12, 0, 1, 0, 0); g = c.createLinearGradient(-15, -12, 15, 14); g.addColorStop(0, '#3f7fc0'); g.addColorStop(1, '#16335e'); c.fillStyle = g; c.fillRect(-16, -13, 32, 25); c.strokeStyle = '#cfe0ea'; c.lineWidth = 1.4; c.strokeRect(-16, -13, 32, 25); c.beginPath(); c.moveTo(-5, -13); c.lineTo(-5, 12); c.moveTo(6, -13); c.lineTo(6, 12); c.moveTo(-16, 0); c.lineTo(16, 0); c.stroke(); c.restore();
    c.strokeStyle = '#e6ecec'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(14, -112); c.lineTo(14, -140); c.moveTo(-14, -112); c.lineTo(-14, -132); c.stroke(); W5.ball(c, 14, -142, 4, '#ff6b5c');
    for (let i = 0; i < 3; i++) { const a = t * 5 + i * TAU / 3; c.beginPath(); c.moveTo(-14, -132); c.lineTo(-14 + Math.cos(a) * 12, -132 + Math.sin(a) * 3); c.lineWidth = 1.8; c.stroke(); W5.ball(c, -14 + Math.cos(a) * 12, -132 + Math.sin(a) * 3, 3.2, '#e8eef0'); }
    /* 甜甜圈浮體 */
    g = c.createLinearGradient(0, -24, 0, 20); g.addColorStop(0, '#ffc65c'); g.addColorStop(0.45, '#f28a2e'); g.addColorStop(1, '#a34616'); c.fillStyle = g; c.beginPath(); c.moveTo(-58, -8); c.bezierCurveTo(-60, 22, 60, 22, 58, -8); c.bezierCurveTo(58, -28, -58, -28, -58, -8); c.fill();
    c.fillStyle = '#6d3312'; c.beginPath(); c.ellipse(0, -14, 30, 6, 0, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.moveTo(-58, -8); c.bezierCurveTo(-60, 22, 60, 22, 58, -8); c.bezierCurveTo(50, 6, -50, 6, -58, -8); c.clip(); c.fillStyle = 'rgba(255,255,255,0.85)'; [-44, -6, 32].forEach(q => c.fillRect(q, -12, 13, 34)); c.restore();
    c.strokeStyle = 'rgba(255,240,200,0.8)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, -13, 50, 10, 0, Math.PI * 1.05, Math.PI * 1.7); c.stroke(); c.restore();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.4 * k; c.beginPath(); c.ellipse(x, y + 9 * k, (66 + 5 * Math.sin(t * 2)) * k, 9 * k, 0, 0, TAU); c.stroke();
  }
  /* ── 衛星 ── */
  function sat(c, x, y, k, t) {
    c.save(); c.translate(x, y); c.rotate(-0.1 + Math.sin(t * 0.5) * 0.03); c.scale(k, k); c.lineJoin = 'round';
    [-1, 1].forEach(q => { c.save(); c.scale(q, 1); c.fillStyle = '#c4ced2'; c.fillRect(20, -2.5, 16, 5); const g = c.createLinearGradient(36, -20, 104, 20); g.addColorStop(0, '#3a78c8'); g.addColorStop(0.5, '#6fb1ee'); g.addColorStop(1, '#1b3f78'); c.fillStyle = g; c.fillRect(36, -19, 68, 38); c.strokeStyle = '#dbe8f0'; c.lineWidth = 1.6; c.strokeRect(36, -19, 68, 38); c.lineWidth = 0.9; c.beginPath(); for (let i = 1; i < 5; i++) { c.moveTo(36 + i * 13.6, -19); c.lineTo(36 + i * 13.6, 19); } c.moveTo(36, 0); c.lineTo(104, 0); c.stroke(); c.restore(); });
    let g = c.createLinearGradient(-20, -20, 20, 22); g.addColorStop(0, '#fff0b8'); g.addColorStop(0.5, '#e0a93e'); g.addColorStop(1, '#8b5a18'); c.fillStyle = g; rr(c, -21, -23, 42, 44, 5); c.fill(); c.strokeStyle = '#6b4614'; c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = 'rgba(255,250,220,0.6)'; c.lineWidth = 1; c.beginPath(); c.moveTo(-18, -8); c.lineTo(6, -20); c.moveTo(-16, 10); c.lineTo(16, -8); c.moveTo(-4, 18); c.lineTo(18, 6); c.stroke();
    c.fillStyle = '#34424a'; c.beginPath(); c.moveTo(-9, 21); c.lineTo(9, 21); c.lineTo(13, 33); c.lineTo(-13, 33); c.closePath(); c.fill(); c.fillStyle = '#8fe3ff'; c.beginPath(); c.ellipse(0, 33, 12, 3.4, 0, 0, TAU); c.fill(); c.restore();
  }

  /* ── 海溫距平色彩圖（示意）：中、東太平洋赤道偏暖，西太平洋略偏冷 ── */
  const DIV = [[-1, 44, 104, 190], [-0.45, 120, 180, 220], [0, 236, 232, 214], [0.4, 252, 190, 120], [0.7, 240, 112, 62], [1, 196, 34, 36]];
  function div(v) { v = Math.max(-1, Math.min(1, v)); let i = 1; while (i < DIV.length - 1 && v > DIV[i][0]) i++; const a = DIV[i - 1], b = DIV[i], u = (v - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(q => lerp(a[q], b[q], u)); }
  function sstMap() {
    return N.once('anom', W, H, c => {
      const w = 320, h = 180, s = N.mk(w, h), q = s.getContext('2d'), im = q.createImageData(w, h);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
        const lo = lerp(PC.lon0, PC.lon1, i / w), la = lerp(PC.lat1, PC.lat0, j / h), wd = 5.5 + 5.5 * clamp01((lo - 200) / 80), along = ease(clamp01((lo - 168) / 38)), n = N.fbm(lo * 0.16, la * 0.2) - 0.5;
        let v = 1.12 * along * Math.exp(-Math.pow((la + 0.5) / wd, 2)) + 0.45 * along * Math.exp(-Math.pow(la / 17, 2)) * clamp01((lo - 215) / 50);
        if (lo > 260) v *= 1 - clamp01((la - (8 + Math.max(0, 283 - lo) * 0.42)) / 1.5);      /* 中美洲另一側是大西洋，不上這塊暖色 */
        v -= 0.42 * Math.exp(-Math.pow((lo - 138) / 20, 2) - Math.pow(la / 15, 2)); v -= 0.3 * Math.exp(-Math.pow((lo - 180) / 26, 2) - Math.pow((Math.abs(la) - 27) / 9, 2)); v += n * 0.42;
        const r = div(v), o = (j * w + i) * 4; for (let z = 0; z < 3; z++) im.data[o + z] = r[z]; im.data[o + 3] = 255;
      }
      q.putImageData(im, 0, 0); c.imageSmoothingQuality = 'high'; c.drawImage(s, 0, 0, W, H);
    });
  }
  const land = () => N.mapLand('pw', PC);
  function legend(c, a) {
    if (a <= 0) return; c.save(); c.globalAlpha *= a; const x = 372, y = 440, w = 216; c.fillStyle = 'rgba(11,26,21,0.86)'; const l = N.T('比平常冷', 'Cooler'), r = N.T('比平常暖', 'Warmer'), wl = W5.tw(c, l, 22), wr = W5.tw(c, r, 22); rr(c, x - wl - 28, y - 20, w + wl + wr + 56, 40, 20); c.fill();
    const g = c.createLinearGradient(x, 0, x + w, 0); for (let i = 0; i <= 12; i++) g.addColorStop(i / 12, 'rgb(' + div(i / 6 - 1).map(Math.round).join(',') + ')'); c.fillStyle = g; rr(c, x, y - 10, w, 20, 6); c.fill(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.5; c.stroke();
    N.txt(c, l, l, x - 12, y, '#bfe2f5', 22, 'right'); N.txt(c, r, r, x + w + 12, y, '#ffc9a0', 22, 'left'); c.restore();
  }

  /* 距平曲線（示意）：先有一次短短的偏高，再有一次持續好幾個月的偏高 */
  const g1 = (m, a, b, w) => a * Math.exp(-Math.pow((m - b) / w, 2));
  const anom = m => g1(m, 0.72, 3.6, 0.95) + g1(m, 1.5, 15.2, 4.1) - g1(m, 0.32, 8, 1.7) - 0.06 + 0.05 * Math.sin(m * 2.1) + 0.03 * Math.sin(m * 4.7 + 1);

  W5.register('n8watch', {
    canvas: 'cvs-n8watch', steps: [8, 8, 11, 9],
    draw(c, s) {
      const n = s.n, u = s.u, t = s.t, A = (a, b) => ease(seg(u, a, b));
      if (n === 1) {
        const HZ = 168, CUT = 268;
        let g = c.createLinearGradient(0, 0, 0, HZ); g.addColorStop(0, '#1b5a86'); g.addColorStop(1, '#cfe6dc'); c.fillStyle = g; c.fillRect(0, 0, W, HZ + 4);
        N.drawCloud(c, 'fair', 470 + Math.sin(t * 0.1) * 8, 112, 0.55, 0.85); N.drawCloud(c, 'fair', 640, 78, 0.36, 0.7);
        g = c.createLinearGradient(0, HZ, 0, CUT); g.addColorStop(0, '#a7d3d6'); g.addColorStop(0.3, '#5fb0c2'); g.addColorStop(1, '#2c89a8'); c.fillStyle = g; c.fillRect(0, HZ, W, CUT - HZ + 10);
        c.lineCap = 'round'; for (let i = 0; i < 110; i++) { const q = hash(i * 2.3), y = HZ + 3 + q * q * 94, k = (y - HZ) / 100, z = 0.5 + 0.5 * Math.sin(t * 1.6 + i * 2.1); c.strokeStyle = 'rgba(255,255,255,' + (0.12 + 0.42 * z * k).toFixed(2) + ')'; c.lineWidth = 0.8 + k * 1.6; const x = ((hash(i * 5.1) * W - t * 8 * k) % W + W) % W; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 8 + 26 * k, y); c.stroke(); }
        /* 由遠到近一座一座出現 */
        [[884, 180, 0.15], [806, 188, 0.22], [700, 201, 0.33], [552, 222, 0.52]].forEach((b, i) => { const k = A(0.2 + i * 0.35, 1.2 + i * 0.35); if (k > 0) { c.save(); c.globalAlpha = k; buoy(c, b[0], b[1], b[2], t); c.restore(); } });
        /* 水下 */
        const wv = x => CUT + Math.sin(x * 0.03 + t * 1.6) * 2.6 + Math.sin(x * 0.014 - t) * 2;
        c.save(); c.beginPath(); c.moveTo(0, wv(0)); for (let x = 12; x <= W; x += 12) c.lineTo(x, wv(x)); c.lineTo(W, H); c.lineTo(0, H); c.closePath(); g = c.createLinearGradient(0, CUT, 0, H); [[0, 0.93], [0.24, 0.84], [0.38, 0.7], [0.48, 0.55], [0.62, 0.36], [1, 0.1]].forEach(q => g.addColorStop(q[0], N.css(q[1]))); c.fillStyle = g; c.fill(); c.clip();
        for (let i = 0; i < 8; i++) { const x = 40 + i * 122 + Math.sin(t * 0.3 + i) * 16; g = c.createLinearGradient(0, CUT, 0, CUT + 130); g.addColorStop(0, 'rgba(255,255,230,0.2)'); g.addColorStop(1, 'rgba(255,255,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(x, CUT - 6); c.lineTo(x + 34, CUT - 6); c.lineTo(x - 10, CUT + 130); c.lineTo(x - 70, CUT + 130); c.closePath(); c.fill(); } c.restore();
        c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2.4; c.beginPath(); for (let x = 0; x <= W; x += 10) x ? c.lineTo(x, wv(x)) : c.moveTo(0, wv(0)); c.stroke();
        /* 纜線與感應器 */
        const bx = 230, cx = y => bx + Math.sin(y * 0.02 + t * 0.7) * 5 * ((y - 262) / 200), drop = A(1.2, 3.6), yB = lerp(272, 486, drop);
        [['rgba(12,28,38,0.7)', 6], ['#e9eef0', 2.6]].forEach(q => { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.beginPath(); for (let y = 264; y <= yB; y += 6) y === 264 ? c.moveTo(cx(y), y) : c.lineTo(cx(y), y); c.stroke(); });
        const TV = [0.93, 0.88, 0.74, 0.5, 0.32, 0.2]; for (let i = 0; i < 6; i++) { const y = 296 + i * 33; if (y > yB) continue; const f = ((t * 0.55 - i * 0.12) % 1 + 1) % 1; c.strokeStyle = 'rgba(255,255,255,' + (0.7 * (1 - f)).toFixed(2) + ')'; c.lineWidth = 2; c.beginPath(); c.arc(cx(y), y, 9 + f * 13, 0, TAU); c.stroke(); W5.ball(c, cx(y), y, 9, '#' + N.ramp(TV[i]).map(q => Math.round(q).toString(16).padStart(2, '0')).join('')); c.strokeStyle = '#ffffff'; c.lineWidth = 1.8; c.beginPath(); c.arc(cx(y), y, 9.5, 0, TAU); c.stroke(); }
        const sig = A(3.6, 4.4); if (sig > 0) for (let i = 0; i < 5; i++) { const f = (i / 5 + t * 0.3) % 1, y = lerp(478, 272, f); c.save(); c.globalAlpha = sig * Math.min(1, Math.min(f, 1 - f) * 8); W5.glow(c, cx(y), y, 12, '#ffe066', 0.95); c.restore(); }
        buoy(c, bx, 254, 1, t);
        /* 資料傳給衛星 */
        const up = A(4, 5.2); if (up > 0) { c.save(); c.globalAlpha = up; sat(c, 800, 62, 0.62, t); c.restore(); for (let i = 0; i < 6; i++) { const f = (i / 6 + t * 0.22) % 1, x = lerp(252, 752, f), y = lerp(106, 70, f); c.save(); c.globalAlpha = up * Math.min(1, Math.min(f, 1 - f) * 6); c.translate(x, y); c.rotate(-0.07); c.strokeStyle = '#ffe066'; c.lineWidth = 3.5; c.beginPath(); c.arc(-10, 0, 16, -0.75, 0.75); c.stroke(); c.restore(); } }
        N.txt(c, '海上浮標', 'Moored buoy', 24, 46, '#ffe9c4', 26, 'left'); N.txt(c, '測溫感應器', 'Temperature sensors', 268, 350, '#ffffff', 24, 'left', A(2.6, 3.6)); N.txt(c, '赤道上排成一列', 'A line along the equator', 690, 246, '#ffffff', 24, 'center', A(1.8, 2.8)); N.txt(c, '資料傳給衛星', 'Data sent to a satellite', 400, 136, '#ffe066', 24, 'center', A(4.8, 5.8));
      } else if (n <= 3) {
        N.sea(c, PC); const k = n === 2 ? A(0.8, 6) : 1, sx = lerp(-40, 1010, k), clear = n === 2 ? 1 : 1;
        c.save(); c.beginPath(); c.rect(0, 0, clamp01(sx / W) * W, H); c.clip(); c.drawImage(sstMap(), 0, 0); c.restore(); c.drawImage(land(), 0, 0);
        const eq = N.xy(PC, 0, 0)[1]; c.save(); c.setLineDash([10, 10]); c.strokeStyle = 'rgba(20,44,54,0.6)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, eq); c.lineTo(W, eq); c.stroke(); c.restore();
        const p = N.xy(PC, 121, 23.7); N.txt(c, '臺灣', 'Taiwan', p[0] + 14, p[1], '#ffe066', 22, 'left');
        if (n === 2) {
          const X = Math.min(sx, 800), fade = 1 - A(5.4, 6.4);
          if (fade > 0 && sx > -20) { const g = c.createLinearGradient(0, 90, 0, 480); g.addColorStop(0, 'rgba(190,240,255,0.55)'); g.addColorStop(1, 'rgba(190,240,255,0.12)'); c.save(); c.globalAlpha = fade; c.fillStyle = g; c.beginPath(); c.moveTo(X - 8, 92); c.lineTo(X + 8, 92); c.lineTo(sx + 34, 480); c.lineTo(sx - 34, 480); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.fillRect(sx - 1.5, 92, 3, 388); c.restore(); }
          sat(c, X, 66, 0.86, t); N.txt(c, '中、東太平洋偏暖', 'Central-east Pacific: warm', 600, eq + 66, '#fff1d6', 26, 'center', A(5.6, 6.6));
          legend(c, A(1, 2));
        } else {
          /* 監測區由東往西編號：1+2（0°～10°S、90°W～80°W）、3（5°N～5°S、150°W～90°W）、4（5°N～5°S、160°E～150°W）；
             Niño 3.4 ＝ 5°N～5°S、170°W～120°W，左半在第 4 區、右半在第 3 區 */
          const box = (w0, w1, n0, n1) => { const a = N.xy(PC, w0, n0), b = N.xy(PC, w1, n1); return [a[0], a[1], b[0] - a[0], b[1] - a[1]]; };
          const Z4 = box(160, 210, 5, -5), Z3 = box(210, 270, 5, -5), Z12 = box(270, 280, 0, -10), M = box(190, 240, 5, -5), C4 = '#8fe3ff', C3 = '#ffb0dc', C12 = '#c8f08a', Y = '#ffe066', mid = Z3[0];
          const dim = A(0.2, 1), foc = A(3.6, 4.8);
          c.fillStyle = 'rgba(9,26,34,' + (0.5 * dim).toFixed(3) + ')'; c.fillRect(0, 0, W, H);
          [[Z12, C12, 0.5], [Z3, C3, 1.4], [Z4, C4, 2.3]].forEach(q => { const k = A(q[2], q[2] + 0.7), b = q[0]; if (k <= 0) return; c.save(); c.globalAlpha = k; c.fillStyle = 'rgba(9,26,34,0.35)'; c.fillRect(...b); c.fillStyle = rgba(q[1], 0.26); c.fillRect(...b); c.strokeStyle = q[1]; c.lineWidth = 3; c.lineJoin = 'round'; c.strokeRect(...b); c.restore(); });
          /* 3.4：左右兩半用各自所在區的顏色 */
          if (foc > 0) {
            c.save(); c.globalAlpha = foc; c.fillStyle = rgba(C4, 0.5); c.fillRect(M[0], M[1], mid - M[0], M[3]); c.fillStyle = rgba(C3, 0.5); c.fillRect(mid, M[1], M[0] + M[2] - mid, M[3]); c.restore();
            const per = 2 * (M[2] + M[3]); c.save(); c.lineJoin = 'round'; c.setLineDash([per * foc, per]); [['rgba(13,32,26,0.85)', 11], [Y, 6 + Math.sin(t * 3) * 0.8]].forEach(q => { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.strokeRect(...M); }); c.restore();
            c.save(); c.globalAlpha = foc; c.setLineDash([6, 6]); c.strokeStyle = '#ffffff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(mid, M[1] + 5); c.lineTo(mid, M[1] + M[3] - 5); c.stroke(); c.restore();
          }
          /* 區名與經緯度 */
          const yT = Z4[1] - 28, yB = Z4[1] + Z4[3] + 30, n4 = A(2.4, 3), n3 = A(1.5, 2.1), n12 = A(0.6, 1.2), f = A(4.6, 5.4);
          N.txt(c, 'Niño 4 區', 'Niño 4', Z4[0] + Z4[2] / 2, yT, C4, 24, 'center', n4); N.txt(c, 'Niño 3 區', 'Niño 3', Z3[0] + Z3[2] / 2, yT, C3, 24, 'center', n3);
          N.txt(c, 'Niño 1+2 區', 'Niño 1+2', 872, Z12[1] + Z12[3] + 24, C12, 24, 'center', n12); N.txt(c, '秘魯沿岸', 'Peru coast', 872, Z12[1] + Z12[3] + 54, C12, 22, 'center', n12);
          N.txt(c, '160°E', '160°E', Z4[0], yT, '#ffffff', 22, 'center', n4); N.txt(c, '150°W', '150°W', mid, yT, '#ffffff', 22, 'center', n3); N.txt(c, '90°W', '90°W', Z12[0], yT, '#ffffff', 22, 'center', n12);
          N.txt(c, '5°N', '5°N', Z4[0] - 10, Z4[1] + 4, '#ffffff', 22, 'right', n4); N.txt(c, '5°S', '5°S', Z4[0] - 10, Z4[1] + Z4[3], '#ffffff', 22, 'right', n4);
          N.txt(c, '170°W', '170°W', M[0], yB - 4, '#ffffff', 22, 'center', f); N.txt(c, '120°W', '120°W', M[0] + M[2], yB - 4, '#ffffff', 22, 'center', f);
          N.txt(c, 'Niño 3.4 區', 'Niño 3.4', M[0] + M[2] / 2, yB + 6, Y, 32, 'center', f);
          /* 名字怎麼來的 */
          const L = [['Niño ＝ 聖嬰（El Niño）', 'Niño = the Christ child (El Niño)', 5.6, '#f6f3ea'], ['3.4 ＝ 區域編號：跨在 3 區和 4 區之間', '3.4 = region number: across 3 and 4', 6.8, Y], ['不是溫度，也不是版本號', 'Not a temperature, not a version number', 8, '#f6f3ea']];
          const pw = Math.max(...L.map(q => W5.tw(c, N.T(q[0], q[1]), 24))) + 52, px = Math.min(M[0] + M[2] / 2 - pw / 2, 788 - pw), pa = A(5.3, 6);
          if (pa > 0) { c.save(); c.globalAlpha = pa; c.fillStyle = 'rgba(11,26,21,0.9)'; rr(c, px, 372, pw, 110, 14); c.fill(); c.strokeStyle = 'rgba(255,224,102,0.7)'; c.lineWidth = 2; c.stroke(); c.restore(); }
          L.forEach((q, i) => N.txt(c, q[0], q[1], px + 26, 393 + i * 34, q[3], 24, 'left', A(q[2], q[2] + 0.6)));
        }
      } else {
        /* 距平曲線 */
        const X0 = 128, X1 = 916, Y0 = 306, S = 124, x = m => lerp(X0, X1, m / 24), y = v => Y0 - v * S, m1 = 24 * seg(u, 0.6, 6.6), yT = y(0.5), yN = y(-0.5);
        let g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#153a38'); g.addColorStop(1, '#0f2624'); c.fillStyle = g; c.fillRect(0, 0, W, H);
        g = c.createLinearGradient(0, 96, 0, yT); g.addColorStop(0, 'rgba(255,107,74,0.30)'); g.addColorStop(1, 'rgba(255,107,74,0.10)'); c.fillStyle = g; c.fillRect(X0, 96, X1 - X0, yT - 96); g = c.createLinearGradient(0, yN, 0, 440); g.addColorStop(0, 'rgba(77,170,255,0.10)'); g.addColorStop(1, 'rgba(77,170,255,0.28)'); c.fillStyle = g; c.fillRect(X0, yN, X1 - X0, 440 - yN);
        c.strokeStyle = 'rgba(246,243,234,0.10)'; c.lineWidth = 1.5; c.beginPath(); for (let i = 0; i <= 24; i++) { c.moveTo(x(i), 96); c.lineTo(x(i), 440); } c.stroke();
        c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(X0, 96); c.lineTo(X0, 440); c.moveTo(X0, Y0); c.lineTo(X1, Y0); c.stroke();
        c.save(); c.setLineDash([12, 8]); c.lineWidth = 3; c.strokeStyle = '#ff8a5c'; c.beginPath(); c.moveTo(X0, yT); c.lineTo(X1, yT); c.stroke(); c.strokeStyle = '#6fc3ff'; c.beginPath(); c.moveTo(X0, yN); c.lineTo(X1, yN); c.stroke(); c.restore();
        /* 高於 +0.5 的部分塗滿 */
        c.save(); c.beginPath(); c.rect(X0, 90, X1 - X0, yT - 90); c.clip(); c.beginPath(); c.moveTo(x(0), yT); for (let m = 0; m <= m1; m += 0.12) c.lineTo(x(m), y(anom(m))); c.lineTo(x(m1), yT); c.closePath(); g = c.createLinearGradient(0, 110, 0, yT); g.addColorStop(0, 'rgba(255,92,52,0.95)'); g.addColorStop(1, 'rgba(255,170,90,0.7)'); c.fillStyle = g; c.fill(); c.restore();
        [['rgba(8,24,24,0.8)', 9], ['#ffffff', 4.5]].forEach(q => { c.strokeStyle = q[0]; c.lineWidth = q[1]; c.lineJoin = 'round'; c.lineCap = 'round'; c.beginPath(); for (let m = 0; m <= m1; m += 0.12) m ? c.lineTo(x(m), y(anom(m))) : c.moveTo(x(0), y(anom(0))); c.stroke(); });
        W5.glow(c, x(m1), y(anom(m1)), 22, '#ffe066', 0.8); W5.ball(c, x(m1), y(anom(m1)), 8, '#ffe066');
        /* 持續的時間 */
        let a = 9, b = 21; while (anom(a) < 0.5) a += 0.05; while (anom(b) < 0.5) b -= 0.05; const e = Math.min(b, m1);
        if (e > a + 0.4) { const yy = yT + 26; c.strokeStyle = '#ffe066'; c.lineWidth = 4; c.beginPath(); c.moveTo(x(a), yy - 9); c.lineTo(x(a), yy + 9); c.moveTo(x(a), yy); c.lineTo(x(e), yy); if (e === b) { c.moveTo(x(b), yy - 9); c.lineTo(x(b), yy + 9); } c.stroke(); N.txt(c, '持續好幾個月', 'Lasts for months', (x(a) + x(b)) / 2, Y0 + 24, '#ffe066', 24, 'center', clamp01((e - a - 2) / 3)); }
        N.txt(c, '太短', 'Too short', x(3.6), y(0.72) - 26, '#f6f3ea', 22, 'center', A(2.4, 3.2));
        N.txt(c, '+0.5℃', '+0.5℃', X0 - 10, yT, '#ffb08a', 24, 'right'); N.txt(c, '0', '0', X0 - 12, Y0, '#f6f3ea', 24, 'right'); N.txt(c, '−0.5℃', '−0.5℃', X0 - 10, yN, '#a5d8ff', 24, 'right');
        N.txt(c, 'Niño 3.4 區：比常年高或低多少', 'Niño 3.4: difference from average', 24, 42, '#f6f3ea', 26, 'left'); N.txt(c, '示意資料', 'Schematic data', 936, 42, '#a3b8b0', 24, 'right');
        N.txt(c, '時間（月）→', 'Time (months) →', X1, 462, '#a3b8b0', 22, 'right');
        const st = A(6.2, 7.2); N.txt(c, '聖嬰', 'El Niño', x(15.2), 196, '#ffffff', lerp(48, 34, st), 'center', st);
      }
      N.cap(c, ['浮標從海面到深處量海溫', '衛星看海面：哪裡比平常暖？（示意）', 'Niño 3.4：判斷聖嬰時盯住的那一塊海', '高 0.5℃ 以上並持續好幾個月 → 聖嬰'][n - 1],
        ['Buoys measure from the surface down', 'Satellites see where the sea is warmer (schematic)', 'Niño 3.4: the patch scientists watch for El Niño', '+0.5℃ or more for months → El Niño'][n - 1], s.k);
    }
  });
})();
