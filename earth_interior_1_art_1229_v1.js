/* ==================================================================
   earth_interior_1 共用美術工具 EI1Art（2026-12-29）
   地球內部材質：unknown（還不知道是什麼）、crust 地殼、mantle 地函、core 地核（不分內外）、outer 液態外核、inner 固態內核；
   扇形剖面（正面＋右側面）、衛星視角的地表、太空背景、圖表面板。
   要先載入 earth_strata_3_art_1229_v1.js（借用雜訊、快取、字牌）。
   貼圖只算一次；全部是純畫圖函式，不開 requestAnimationFrame，也不碰動畫狀態。
   之後的動畫（量筒、燒杯、油水蜜、花岡岩、玄武岩、瀝青、板塊）可以往這個檔案加。
   ================================================================== */
(function () {
  'use strict';
  const A = window.ES3Art; if (!A) return;
  const { clamp, lerp, smooth, hash, canvas, cached, tone, label } = A, P = 960;
  const N = (x, y, cx, cy, s) => A.noise(x, y, cx, cy, P, P, s);
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];
  function ramp(S, k) { for (let i = 1; i < S.length; i++) if (k <= S[i][0]) return mix(S[i - 1][1], S[i][1], (k - S[i - 1][0]) / (S[i][0] - S[i - 1][0])); return S[S.length - 1][1]; }

  /* ── 材質：x＝橫向、y＝深度（像素），k＝在這一層裡的深度 0（頂）～1（底）；回傳 [r,g,b] ── */
  const MAT = {
    unknown(x, y, k) { /* 深灰褐色、沒有任何分層的岩石：越深越暗 */
      const h = (a, b) => N(a, b, 30, 24, 11) * 0.9 + N(a, b, 11, 9, 13) * 0.6 + N(a, b, 4, 3.4, 15) * 0.32, v = h(x, y), e = v - h(x - 1.6, y - 1.6), cr = Math.abs(N(x, y, 62, 50, 17) + N(x, y, 13, 13, 19) * 0.13);
      const s = (1.06 - 0.5 * k) * (1 + v * 0.2 + e * 1.1 - (cr < 0.007 ? 0.26 : 0)); return [104 * s, 88 * s, 77 * s];
    },
    crust(x, y, k) { /* 淺色岩石顆粒 */
      const v = N(x, y, 5, 4, 21) * 0.5 + N(x, y, 2.2, 2.2, 23) * 0.4 + N(x, y, 40, 8, 25) * 0.4, e = v - N(x - 1, y - 1, 5, 4, 21) * 0.5 - N(x - 1, y - 1, 2.2, 2.2, 23) * 0.4 - N(x - 1, y - 1, 40, 8, 25) * 0.4;
      const s = 1.02 + v * 0.3 + e * 0.35 - k * 0.12; return [222 * s, 190 * s, 128 * s];
    },
    mantle(x, y, k) { /* 熱的固體岩石：慢慢流動留下的彎曲紋路，越深越紅亮 */
      const wx = N(x, y, 120, 110, 31) * 120 + N(x, y, 44, 40, 33) * 34, wy = N(x, y, 110, 120, 35) * 110 + N(x, y, 40, 44, 37) * 30, h = (a, b) => (0.5 - Math.abs(N(a, b, 54, 17, 39))) * 0.95 + N(a, b, 19, 8, 41) * 0.5;
      const v = h(x + wx, y + wy) - 0.36, e = v + 0.36 - h(x + wx - 1.6, y + wy - 1.6), gr = (a, b) => N(a, b, 9, 7, 43) * 0.6 + N(a, b, 3.4, 3, 45) * 0.4, g = gr(x, y) * 0.16 + (gr(x, y) - gr(x - 1.2, y - 1.2)) * 0.62; /* 岩石的顆粒感：地函是固體，不是岩漿 */
      const hot = clamp(k * 0.88 + v * 0.46, 0, 1), C = ramp([[0, [138, 52, 36]], [0.45, [186, 73, 42]], [0.8, [219, 100, 48]], [1, [240, 136, 66]]], hot), s = 1 + v * 0.26 + e * 0.6 + g; return [C[0] * s, C[1] * s, C[2] * s];
    },
    outer(x, y, k) { /* 液態鐵鎳：流動的亮紋 */
      const wx = N(x, y, 90, 80, 51) * 130, wy = N(x, y, 80, 90, 53) * 110, r = 1 - Math.min(1, Math.abs(N(x + wx, y + wy, 40, 22, 55)) * 4.2), f = N(x + wx, y + wy, 16, 9, 57);
      const C = ramp([[0, [226, 112, 26]], [0.5, [246, 158, 40]], [1, [255, 214, 104]]], clamp(0.14 + k * 0.42 + r * r * 0.4 + f * 0.36, 0, 1)); return C;
    },
    inner(x, y, k) { /* 固態鐵鎳：一塊一塊的金屬晶粒 */
      let d1 = 9, d2 = 9, id = 0; const u = x / 26, v = y / 26, iu = Math.floor(u), iv = Math.floor(v);
      for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = (iu + i) * 57.3 + (iv + j) * 113.9, d = Math.hypot(iu + i + hash(q) - u, iv + j + hash(q + 7.7) - v); if (d < d1) { d2 = d1; d1 = d; id = q; } else if (d < d2) d2 = d; }
      const s = 0.9 + 0.14 * hash(id + 3) - smooth(0.09, 0, d2 - d1) * 0.13 + 0.05 * Math.sin((x * Math.cos(id) + y * Math.sin(id)) * 0.9) + k * 0.06; return [255 * s, 236 * s, 178 * s];
    },
    core(x, y, k) { /* 還沒分內外的地核：均勻發亮 */
      const v = N(x, y, 46, 36, 61) * 0.55 + N(x, y, 15, 12, 63) * 0.3 + N(x, y, 4, 4, 65) * 0.12, C = ramp([[0, [236, 142, 34]], [0.4, [250, 184, 58]], [1, [255, 240, 176]]], clamp(k * 0.92 + v * 0.42 + 0.04, 0, 1)); return C;
    }
  };
  const put = (D, i, C, s, a) => { D[i] = clamp(C[0] * s, 12, 255); D[i + 1] = clamp(C[1] * s, 10, 255); D[i + 2] = clamp(C[2] * s, 10, 255); D[i + 3] = a === undefined ? 255 : a; };

  /* 長方形的材質（上＝淺、下＝深）；o＝{ k0, k1 深度範圍, s 紋路放大 } */
  function tile(mat, w, h, o) {
    o = o || {}; return cached(['ei', mat, w, h, o.k0, o.k1, o.s].join(), () => { const S = canvas(w, h), c = S.getContext('2d'), im = c.createImageData(S.width, S.height), z = o.s || 1, a = o.k0 || 0, b = o.k1 === undefined ? 1 : o.k1;
      for (let y = 0; y < S.height; y++) for (let x = 0; x < S.width; x++) put(im.data, (y * S.width + x) * 4, MAT[mat](x / z, y / z, lerp(a, b, y / h)), 1); c.putImageData(im, 0, 0); return S; });
  }

  /* ── 扇形剖面：g＝{ C:{x,y} 地心, R 半徑（像素）, ang 半張角, e:[ex,ey] 往後的方向（地表處的位移） } ── */
  const at = (g, a, r, s) => { const q = (s || 0) * r / g.R; return [g.C.x + r * Math.sin(a) + g.e[0] * q, g.C.y - r * Math.cos(a) + g.e[1] * q]; };
  function facePath(c, g, r0, r1) { const q = -Math.PI / 2; c.beginPath(); c.arc(g.C.x, g.C.y, r1 === undefined ? g.R : r1, q - g.ang, q + g.ang); if (r0 > 0) c.arc(g.C.x, g.C.y, r0, q + g.ang, q - g.ang, true); else c.lineTo(g.C.x, g.C.y); c.closePath(); }
  function sidePath(c, g) { const f = at(g, g.ang, g.R), b = at(g, g.ang, g.R, 1); c.beginPath(); c.moveTo(g.C.x, g.C.y); c.lineTo(f[0], f[1]); c.lineTo(b[0], b[1]); c.closePath(); }
  function capPath(c, g) { const q = -Math.PI / 2; c.beginPath(); c.arc(g.C.x, g.C.y, g.R, q - g.ang, q + g.ang); c.arc(g.C.x + g.e[0], g.C.y + g.e[1], g.R, q + g.ang, q - g.ang, true); c.closePath(); }
  /* 某個深度的界線：正面的弧＋右側面的線 */
  function shellLine(c, g, r) { const q = -Math.PI / 2, b = at(g, g.ang, r, 1); c.beginPath(); c.arc(g.C.x, g.C.y, r, q - g.ang, q + g.ang); c.lineTo(b[0], b[1]); }
  /* layers＝[[外半徑比例, 內半徑比例, 材質]…]（由外往內）；回傳 W×H 的圖（內部兩倍解析度，貼的時候 drawImage(cv,0,0,W,H)） */
  function wedge(key, g, layers, W, H) {
    return cached('eiW' + key, () => {
      const q = 2, S = canvas(W * q, H * q), c = S.getContext('2d'), F = at(g, g.ang, 1), B = at(g, g.ang, 1, 1), f = [F[0] - g.C.x, F[1] - g.C.y], b = [B[0] - g.C.x, B[1] - g.C.y], det = f[0] * b[1] - f[1] * b[0], sw = Math.hypot(g.e[0], g.e[1]);
      const col = (x, y, rr) => { let o = null; for (let i = 0; i < layers.length; i++) { const l = layers[i], hi = l[0] * g.R, lo = l[1] * g.R; if (rr < lo - 0.5 && i < layers.length - 1) continue; const C = MAT[l[2]](x, y, clamp((hi - rr) / (hi - lo), 0, 1)); if (rr < lo + 0.5 && i < layers.length - 1) { const m = layers[i + 1], D = MAT[m[2]](x, y, 0); o = mix(D, C, clamp(rr - lo + 0.5, 0, 1)); } else o = C; break; } return o; };
      for (const side of [0, 1]) {
        const T = canvas(W * q, H * q), k = T.getContext('2d'), x0 = Math.max(0, Math.floor((side ? g.C.x : at(g, -g.ang, g.R)[0]) - 2)), x1 = Math.min(W, Math.ceil(at(g, g.ang, g.R, side)[0] + 2)), y0 = Math.max(0, Math.floor(g.C.y - g.R + g.e[1] - 2)), y1 = Math.min(H, g.C.y + 2), w = (x1 - x0) * q, h = Math.floor((y1 - y0) * q), im = k.createImageData(w, h);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const dx = x0 + (i + 0.5) / q - g.C.x, dy = y0 + (j + 0.5) / q - g.C.y; let r, u;
          if (side) { const m = (dx * b[1] - dy * b[0]) / det, n = (f[0] * dy - f[1] * dx) / det; r = m + n; if (m < -3 || n < -3 || r > g.R + 2) continue; u = g.ang * g.R + 300 + (r > 1 ? n / r : 0) * sw * 1.3 * r / g.R; }
          else { r = Math.hypot(dx, dy); const a = Math.atan2(dx, -dy); if (r > g.R + 2 || Math.abs(a) * r > g.ang * r + 3) continue; u = dx; }
          /* 正面左上受光；右側面在陰影裡，會發亮的材質暗得比較少 */
          put(im.data, (j * w + i) * 4, col(u + 480, side ? g.R - r + 200 : -dy < 0 ? 0 : g.R + dy + 200, r), side ? 0.66 + 0.14 * (1 - r / g.R) : 1.05 - 0.11 * clamp((dx / g.R + g.ang) / (2 * g.ang), 0, 1)); }
        k.putImageData(im, x0 * q, y0 * q); k.setTransform(q, 0, 0, q, 0, 0); k.globalCompositeOperation = 'destination-in'; side ? sidePath(k, g) : facePath(k, g); k.fill(); c.drawImage(T, 0, 0);
      }
      return S;
    });
  }
  /* 剖面的稜線：左緣受光、右側面轉折 */
  function edges(c, g) {
    const l = at(g, -g.ang, g.R), f = at(g, g.ang, g.R), b = at(g, g.ang, g.R, 1); c.save(); c.lineCap = 'round';
    for (const [p, w, col] of [[f, 3, 'rgba(24,16,14,0.35)'], [f, 1.4, 'rgba(255,240,214,0.6)'], [l, 1.6, 'rgba(255,244,222,0.65)'], [b, 1.2, 'rgba(210,190,170,0.35)']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(g.C.x, g.C.y); c.lineTo(p[0], p[1]); c.stroke(); } c.restore();
  }
  /* 從太空看下去的地表：靠剖面那一側是陸地，後面有海、有雲，外緣有大氣 */
  function cap(key, g, W, H) {
    return cached('eiC' + key, () => {
      const q = 2, S = canvas(W * q, H * q), c = S.getContext('2d'), T = canvas(W * q, H * q), k = T.getContext('2d'), L = at(g, -g.ang, g.R), B = at(g, g.ang, g.R, 1), x0 = Math.floor(L[0] - 3), x1 = Math.ceil(B[0] + 3), y0 = Math.floor(g.C.y - g.R + g.e[1] - 3), y1 = Math.ceil(L[1] + 3), w = (x1 - x0) * q, h = (y1 - y0) * q, im = k.createImageData(w, h), ee = g.e[0] * g.e[0] + g.e[1] * g.e[1];
      const land = (x, s) => N(x, s * 58, 74, 34, 71) * 1.1 + N(x, s * 58, 24, 14, 73) * 0.5 + N(x, s * 58, 8, 5, 75) * 0.22 + 0.52 - s * 0.86 , hgt = (x, s) => (0.5 - Math.abs(N(x, s * 58, 42, 20, 77))) * 0.8 + N(x, s * 58, 9, 6, 79) * 0.6 + N(x, s * 58, 3.4, 2.4, 81) * 0.35;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x0 + (i + 0.5) / q - g.C.x, Y = y0 + (j + 0.5) / q - g.C.y, hb = X * g.e[0] + Y * g.e[1], ds = hb * hb - ee * (X * X + Y * Y - g.R * g.R); if (ds < 0) continue; const s = (hb - Math.sqrt(ds)) / ee; if (s < -0.12 || s > 1.12) continue;
        const u = X - s * g.e[0] + 480, l = land(u, s), z = hgt(u, s), e = z - hgt(u - 1, s - 0.02); let C, f = 1;
        if (l > 0) { const dry = clamp(N(u, s * 58, 90, 40, 83) * 1.6 + 0.35, 0, 1), m = smooth(0.36, 0.62, z); C = mix(mix([64, 112, 52], [150, 138, 78], dry), [152, 128, 100], m); if (z > 0.6) C = mix(C, [240, 243, 242], smooth(0.6, 0.72, z)); f = 1 + e * 2.6; if (l < 0.035) C = mix(C, [214, 200, 150], 0.6); }
        else { C = mix([64, 156, 172], [22, 78, 128], smooth(0, 0.24, -l)); f = 1 + N(u, s * 58, 4, 1.6, 85) * 0.12; }
        const cl = smooth(0.12, 0.42, N(u, s * 58, 60, 15, 87) + N(u, s * 58, 17, 6, 89) * 0.7 + N(u, s * 58, 6, 3, 91) * 0.4 - 0.05); C = mix(C, [250, 252, 253], cl * 0.86 * smooth(0.12, 0.34, s)); C = mix(C, [150, 200, 228], smooth(0.55, 1.05, s) * 0.42); put(im.data, (j * w + i) * 4, C, f * 1.04); }
      k.putImageData(im, x0 * q, y0 * q); k.setTransform(q, 0, 0, q, 0, 0); k.globalCompositeOperation = 'destination-in'; capPath(k, g); k.fill();
      c.setTransform(q, 0, 0, q, 0, 0); const cx = g.C.x + g.e[0], cy = g.C.y + g.e[1], a0 = -Math.PI / 2 - g.ang, a1 = -Math.PI / 2 + g.ang; /* 大氣 */
      for (let i = 0; i < 12; i++) { c.strokeStyle = `rgba(120,200,240,${0.26 * Math.pow(1 - i / 12, 2)})`; c.lineWidth = 1.2; c.beginPath(); c.arc(cx, cy, g.R + i, a0, a1); c.stroke(); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(T, 0, 0); c.setTransform(q, 0, 0, q, 0, 0); c.strokeStyle = 'rgba(255,248,226,0.7)'; c.lineWidth = 1; c.beginPath(); c.arc(g.C.x, g.C.y, g.R, a0, a1); c.stroke(); return S;
    });
  }
  /* 太空背景：很暗的藍綠色、稀疏的星 */
  function space(W, H) {
    return cached(['eiS', W, H].join(), () => { const S = canvas(W, H), c = S.getContext('2d'), g = c.createRadialGradient(W * 0.27, H * 0.35, 40, W * 0.4, H * 0.5, W * 0.72); g.addColorStop(0, '#1d4252'); g.addColorStop(0.5, '#122b36'); g.addColorStop(1, '#0b1a21'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 170; i++) { const r = hash(i * 3.7); c.fillStyle = `rgba(226,240,246,${0.12 + 0.5 * r * r})`; const q = 0.7 + 1.1 * hash(i * 5.1) * r; c.beginPath(); c.arc(hash(i * 1.3) * W, hash(i * 2.9) * H, q, 0, 6.3); c.fill(); } return S; });
  }
  /* 儀器螢幕式的面板 */
  function panel(c, x, y, w, h) {
    const k = r => { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); };
    c.save(); k(12); const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#10302f'); g.addColorStop(1, '#0c2225'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(150,205,205,0.4)'; c.lineWidth = 1.6; c.stroke(); c.restore();
  }
  /* 慢慢流動的亮紋（液態外核、對流的地函用）：先自己 clip 好範圍再呼叫；vx、vy＝每秒幾像素 */
  function flow(c, x, y, w, h, t, a, vx, vy) {
    const T = cached('eiF', () => { const n = 480, S = canvas(n, n), k = S.getContext('2d'), im = k.createImageData(n, n), M = (u, v, p, q, s) => A.noise(u, v, p, q, n, n, s); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const wx = M(i, j, 96, 80, 93) * 90, wy = M(i, j, 80, 96, 95) * 80, r = 1 - Math.min(1, Math.abs(M(i + wx, j + wy, 48, 30, 97)) * 6), q = (j * n + i) * 4; im.data[q] = 255; im.data[q + 1] = 232; im.data[q + 2] = 160; im.data[q + 3] = 190 * r * r; } k.putImageData(im, 0, 0); return S; });
    c.save(); c.globalAlpha *= a; c.beginPath(); c.rect(x, y, w, h); c.clip(); for (const d of [1, -0.6]) { const ox = (((t * (vx || 6) * d) % 480) + 480) % 480, oy = (((t * (vy || 0) * d + (d < 0 ? 210 : 0)) % 480) + 480) % 480; for (let Y = y - oy; Y < y + h; Y += 480) for (let X = x - ox; X < x + w; X += 480) c.drawImage(T, X, Y); } c.restore();
  }
  /* 好幾行共用一塊底的字牌；(x,y)＝第一行基線，align 同 canvas */
  function lines(c, S, x, y, col, align, o) {
    o = o || {}; const sz = o.size || 22, lh = o.lh || Math.round(sz * 1.2), pd = o.pad === undefined ? 8 : o.pad; c.save(); c.font = `bold ${sz}px "Noto Sans TC", "JetBrains Mono"`; const W = Math.max(...S.map(s => c.measureText(s).width)), X = align === 'center' ? x - W / 2 : align === 'right' ? x - W : x, Y = y - sz * 0.94, H = lh * (S.length - 1) + sz * 1.26;
    c.fillStyle = o.bg || 'rgba(16,34,32,0.82)'; c.beginPath(); if (c.roundRect) c.roundRect(X - pd, Y, W + pd * 2, H, 6); else c.rect(X - pd, Y, W + pd * 2, H); c.fill(); c.fillStyle = col; c.textBaseline = 'alphabetic'; c.textAlign = 'center'; S.forEach((s, i) => c.fillText(s, X + W / 2, y + i * lh)); c.restore(); return { x: X - pd, y: Y, w: W + pd * 2, h: H };
  }
  /* ══════════ 玻璃器皿、液體、實驗桌（量筒、燒杯、玻棒、鑷子、小東西）══════════
     光從左上方的窗戶進來；所有貼圖只算一次。 */
  /* 液體的顏色：strip＝圓柱容器由左到右的明暗（邊緣折射較暗、兩條亮帶）；top＝液面、edge＝暗邊、hi＝亮部 */
  const LIQ = {
    oil: { strip: ['#7d530b', '#bd8919', '#f6d868', '#e2b339', '#efc64c', '#e6b63b', '#bf891b', '#6f4708'], top: '#f8e08a', edge: '#8a5e10', mid: '#e8bb40', hi: '#fff3bd', glow: '#ffd45e' },
    water: { strip: ['#0d3a74', '#1d62b2', '#8accf6', '#3d8edb', '#58a8ec', '#3c8cd8', '#1b5daa', '#0b3266'], top: '#a4d6f8', edge: '#134a8c', mid: '#4a9ae4', hi: '#e2f4ff', glow: '#5fb4ff' },
    honey: { strip: ['#552203', '#9c4a08', '#f0a640', '#cd7211', '#e08b20', '#ca6f10', '#8f420a', '#4a1c03'], top: '#f3b557', edge: '#6f3006', mid: '#d67f18', hi: '#ffe0a0', glow: '#ff9a30' }
  }, STOP = [0, 0.055, 0.17, 0.33, 0.56, 0.8, 0.94, 1];
  const strip = kind => cached('eiL' + kind, () => { const S = canvas(128, 2), c = S.getContext('2d'), G = c.createLinearGradient(0, 0, 128, 0); STOP.forEach((p, i) => G.addColorStop(p, LIQ[kind].strip[i])); c.fillStyle = G; c.fillRect(0, 0, 128, 2); return S; });
  /* 柔邊的光斑、影子（可以壓扁） */
  function glow(c, col, x, y, rx, ry, a) {
    if (a <= 0.004) return; const S = cached('eiG' + col, () => { const T = canvas(96, 96), k = T.getContext('2d'), G = k.createRadialGradient(48, 48, 0, 48, 48, 48); G.addColorStop(0, tone(col, 0, 1)); G.addColorStop(0.4, tone(col, 0, 0.55)); G.addColorStop(0.75, tone(col, 0, 0.13)); G.addColorStop(1, tone(col, 0, 0)); k.fillStyle = G; k.fillRect(0, 0, 96, 96); return T; });
    const o = c.globalAlpha; c.globalAlpha = o * Math.min(1, a); c.drawImage(S, x - rx, y - ry, rx * 2, ry * 2); c.globalAlpha = o;
  }
  /* 直立圓柱裡的一段液體：y0＝上緣、y1＝下緣，r0、r1＝那兩個高度看到的橢圓半高 */
  function liquid(c, kind, x, hw, y0, y1, r0, r1, a) {
    if (y1 - y0 < 0.3) return; c.save(); c.globalAlpha *= a === undefined ? 0.95 : a; c.beginPath(); c.moveTo(x - hw, y0); c.lineTo(x - hw, y1); c.ellipse(x, y1, hw, r1, 0, Math.PI, 0, true); c.lineTo(x + hw, y0); c.ellipse(x, y0, hw, r0, 0, 0, Math.PI, false); c.closePath(); c.clip(); c.drawImage(strip(kind), x - hw, y0 - 1, hw * 2, y1 - y0 + r1 + 2); c.restore();
  }
  /* 液面：碰到玻璃的地方往上爬一點點（凹液面） */
  function surface(c, kind, x, y, hw, ry, up) {
    const K = LIQ[kind], u = up === undefined ? 2.2 : up; c.save(); const G = c.createLinearGradient(x - hw, 0, x + hw, 0); G.addColorStop(0, K.mid); G.addColorStop(0.25, K.hi); G.addColorStop(0.55, K.top); G.addColorStop(1, K.mid);
    c.beginPath(); c.ellipse(x, y, hw, ry, 0, 0, 6.3); c.fillStyle = G; c.fill();
    if (u) { c.fillStyle = K.mid; c.globalAlpha *= 0.75; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(x + m * hw, y - u); c.quadraticCurveTo(x + m * (hw - 1), y + ry * 0.2, x + m * (hw - 6), y + ry * 0.62); c.lineTo(x + m * hw, y + 1); c.closePath(); c.fill(); } c.globalAlpha /= 0.75; }
    c.strokeStyle = tone(K.edge, 0, 0.55); c.lineWidth = 0.9; c.beginPath(); c.ellipse(x, y, hw, ry, 0, Math.PI, 0); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(x, y, hw - 0.6, ry, 0, 0.12, Math.PI - 0.12); c.stroke(); c.restore();
  }
  /* 液滴（圓球，邊緣深、左上角反光） */
  function drop(c, kind, x, y, rx, ry) {
    const S = cached('eiD' + kind, () => { const K = LIQ[kind], T = canvas(64, 64), k = T.getContext('2d'), G = k.createRadialGradient(37, 39, 2, 32, 32, 30); G.addColorStop(0, K.top); G.addColorStop(0.5, K.mid); G.addColorStop(0.88, K.edge); G.addColorStop(1, tone(K.edge, -0.3, 0.85)); k.fillStyle = G; k.beginPath(); k.arc(32, 32, 30, 0, 6.3); k.fill();
      k.strokeStyle = tone(K.hi, 0, 0.65); k.lineWidth = 2.4; k.beginPath(); k.arc(32, 32, 24, 0.5, 1.5); k.stroke(); k.fillStyle = 'rgba(255,255,255,0.92)'; k.beginPath(); k.ellipse(22, 20, 7, 4.6, -0.7, 0, 6.3); k.fill(); return T; }); c.drawImage(S, x - rx, y - ry, rx * 2, ry * 2);
  }
  /* 一條液柱：P＝點的陣列、w＝粗細 */
  function stream(c, kind, P, w, t) {
    if (P.length < 2) return; const K = LIQ[kind]; c.save(); c.lineCap = c.lineJoin = 'round'; const go = o => { c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0] + o, p[1]) : c.moveTo(p[0] + o, p[1])); c.stroke(); };
    c.strokeStyle = K.edge; c.lineWidth = w; go(0); c.strokeStyle = K.mid; c.lineWidth = w * 0.72; go(-w * 0.05); c.strokeStyle = K.hi; c.lineWidth = Math.max(0.9, w * 0.2); c.globalAlpha *= 0.9; go(-w * 0.2);
    if (t !== undefined) { c.strokeStyle = 'rgba(255,255,255,0.75)'; c.setLineDash([5, 17]); c.lineDashOffset = -t * (kind === 'honey' ? 26 : 120); go(-w * 0.16); } c.restore();
  }
  /* 玻璃容器：g＝{ hw, H, ry0 口的橢圓半高, ry1 底的橢圓半高, dir 尖嘴方向, foot 底座半寬（量筒）, marks:[[高度, 長度, 數字]…] }；原點＝內腔底部中央 */
  function vessel(key, g) {
    return cached('eiV' + key, () => {
      const q = 2, m = 24, ox = Math.max(g.hw, g.foot || 0) + m, oy = g.H + m, w = ox * 2, h = g.H + m * 2, r = g.hw + 2.6, d = g.dir, mk = () => { const S = canvas(w * q, h * q), c = S.getContext('2d'); c.scale(q, q); c.translate(ox, oy); c.lineJoin = c.lineCap = 'round'; return [S, c]; };
      const body = c => { c.beginPath(); c.moveTo(-r, -g.H); c.lineTo(-r, 1); c.ellipse(0, 1, r, g.ry1 + 1.6, 0, Math.PI, 0, true); c.lineTo(r, -g.H); c.closePath(); };
      const rim = (c, a0, a1) => { c.beginPath(); c.ellipse(0, -g.H, r, g.ry0, 0, a0, a1); }, bk = mk(), fr = mk(); let c = bk[1];
      if (g.foot) { /* 量筒的圓底座：後緣 */ const G = c.createLinearGradient(-g.foot, 0, g.foot, 0); G.addColorStop(0, 'rgba(226,244,246,0.75)'); G.addColorStop(0.2, 'rgba(120,160,166,0.35)'); G.addColorStop(0.5, 'rgba(210,234,238,0.45)'); G.addColorStop(0.85, 'rgba(90,130,136,0.4)'); G.addColorStop(1, 'rgba(232,248,250,0.8)');
        c.fillStyle = G; c.beginPath(); c.moveTo(-g.foot, 7); c.lineTo(-g.foot, 11); c.ellipse(0, 11, g.foot, 7, 0, Math.PI, 0, true); c.lineTo(g.foot, 7); c.ellipse(0, 7, g.foot, 7, 0, 0, Math.PI, true); c.closePath(); c.fill(); c.strokeStyle = 'rgba(244,253,253,0.85)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(0, 7, g.foot, 7, 0, 0, 6.3); c.stroke(); c.strokeStyle = 'rgba(30,58,62,0.5)'; c.beginPath(); c.ellipse(0, 11.4, g.foot, 7, 0, 0, Math.PI); c.stroke(); }
      body(c); let G = c.createLinearGradient(-r, 0, r, 0); G.addColorStop(0, 'rgba(210,236,240,0.32)'); G.addColorStop(0.2, 'rgba(214,238,242,0.1)'); G.addColorStop(0.55, 'rgba(226,244,246,0.13)'); G.addColorStop(1, 'rgba(20,46,52,0.26)'); c.fillStyle = G; c.fill();
      c.strokeStyle = 'rgba(232,247,249,0.75)'; c.lineWidth = 1.3; rim(c, Math.PI, 0); c.stroke(); c.strokeStyle = 'rgba(232,247,249,0.4)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 0, g.hw, g.ry1, 0, Math.PI, 0); c.stroke();
      c = fr[1]; body(c); G = c.createLinearGradient(-r, 0, r, 0); /* 管壁：外緣亮、內側暗線 */
      const e = 2.6 / (2 * r); [[0, 'rgba(240,252,253,0.9)'], [e * 0.5, 'rgba(190,222,228,0.55)'], [e, 'rgba(22,50,56,0.5)'], [e * 1.9, 'rgba(255,255,255,0.16)'], [0.3, 'rgba(255,255,255,0.02)'], [0.72, 'rgba(255,255,255,0)'], [1 - e * 1.9, 'rgba(255,255,255,0.13)'], [1 - e, 'rgba(16,42,48,0.55)'], [1 - e * 0.5, 'rgba(180,214,220,0.6)'], [1, 'rgba(236,250,252,0.85)']].forEach(([p, k]) => G.addColorStop(p, k)); c.fillStyle = G; c.fill();
      /* 窗戶的反光：左邊一長條（有窗格）、右邊細細一條 */
      const L = (x, wd, y0, y1, a) => { const H = c.createLinearGradient(0, y0, 0, y1); H.addColorStop(0, 'rgba(255,255,255,0)'); H.addColorStop(0.08, `rgba(255,255,255,${a})`); H.addColorStop(0.7, `rgba(255,255,255,${a * 0.75})`); H.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = H; c.beginPath(); if (c.roundRect) c.roundRect(x, y0, wd, y1 - y0, wd / 2); else c.rect(x, y0, wd, y1 - y0); c.fill(); };
      const sx = -g.hw * 0.74; L(sx, g.hw * 0.17, -g.H * 0.93, -g.H * 0.5, 0.62); L(sx, g.hw * 0.17, -g.H * 0.48, -g.H * 0.1, 0.46); L(g.hw * 0.76, g.hw * 0.07, -g.H * 0.9, -g.H * 0.08, 0.4);
      /* 杯口＋尖嘴、杯底 */
      c.strokeStyle = 'rgba(245,253,254,0.95)'; c.lineWidth = 1.8; rim(c, 0, Math.PI); c.stroke(); c.strokeStyle = 'rgba(24,52,58,0.4)'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(0, -g.H + 1.6, r - 1, g.ry0, 0, 0.1, Math.PI - 0.1); c.stroke();
      c.fillStyle = 'rgba(214,236,240,0.4)'; c.beginPath(); c.moveTo(d * r, -g.H + 8); c.quadraticCurveTo(d * (r + 0.6), -g.H + 1, d * (g.hw + 6.4), -g.H - 2.6); c.quadraticCurveTo(d * (r - 2), -g.H - 1.6, d * (r - 7), -g.H + g.ry0 * 0.6); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(245,253,254,0.95)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(d * r, -g.H + 8); c.quadraticCurveTo(d * (r + 0.6), -g.H + 1, d * (g.hw + 6.4), -g.H - 2.6); c.stroke(); c.lineWidth = 1; c.beginPath(); c.moveTo(d * (g.hw + 6.4), -g.H - 2.6); c.quadraticCurveTo(d * (r - 1), -g.H - 2, d * (r - 7), -g.H - g.ry0 * 0.7); c.stroke();
      c.strokeStyle = 'rgba(240,252,253,0.85)'; c.lineWidth = 1.4; c.beginPath(); c.ellipse(0, 1.2, r - 0.4, g.ry1 + 1.4, 0, 0.05, Math.PI - 0.05); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.4)'; c.lineWidth = 0.9; c.beginPath(); c.ellipse(0, 0, g.hw, g.ry1, 0, 0.1, Math.PI - 0.1); c.stroke();
      /* 印在玻璃上的刻度 */
      if (g.marks) { const x0 = -g.hw + 1; c.strokeStyle = 'rgba(255,255,255,0.92)'; g.marks.forEach(([y, len]) => { c.lineWidth = len > 9 ? 1.5 : 1; c.beginPath(); c.moveTo(x0, -y); c.quadraticCurveTo(x0 + len * 0.4, -y + 1.1, x0 + len, -y + 1.6); c.stroke(); }); }
      return { bk: bk[0], fr: fr[0], ox, oy, w, h };
    });
  }
  const vdraw = (c, V, part, o) => { c.save(); c.translate(o.x, o.y); if (o.a) c.rotate(o.a); c.drawImage(V[part], -V.ox, -V.oy, V.w, V.h); c.restore(); };
  /* 玻棒 */
  function rod(c, R, w) {
    w = w || 6; const L = Math.hypot(R.bx - R.tx, R.by - R.ty) || 1, nx = (R.by - R.ty) / L, ny = -(R.bx - R.tx) / L, S = (o, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(R.tx + nx * o, R.ty + ny * o); c.lineTo(R.bx + nx * o, R.by + ny * o); c.stroke(); };
    c.save(); c.lineCap = 'round'; S(0, w + 0.8, 'rgba(34,64,70,0.75)'); S(0, w - 0.6, 'rgba(184,214,220,0.9)'); S(w * 0.1, w * 0.45, 'rgba(116,154,162,0.75)'); S(-w * 0.22, w * 0.26, 'rgba(255,255,255,0.96)'); S(w * 0.32, w * 0.13, 'rgba(255,255,255,0.75)'); c.restore();
  }
  /* 小東西：cork 軟木塞、bead 塑膠珠、nut 鐵螺帽（r＝半徑，中心在 x,y） */
  function thing(c, id, x, y, r) {
    const S = cached('eiO' + id, () => { const T = canvas(160, 160), k = T.getContext('2d'); k.translate(80, 80); k.scale(6, 6); k.lineJoin = 'round'; let G; /* 1 單位＝r／10 */
      if (id === 'cork') { const P = () => { k.beginPath(); k.moveTo(-10, -5.4); k.lineTo(-8.8, 5.4); k.ellipse(0, 5.4, 8.8, 2.1, 0, Math.PI, 0, true); k.lineTo(10, -5.4); k.ellipse(0, -5.4, 10, 2.4, 0, 0, Math.PI, true); k.closePath(); }; P(); G = k.createLinearGradient(-10, 0, 10, 0); G.addColorStop(0, '#a97440'); G.addColorStop(0.25, '#e0b27a'); G.addColorStop(0.6, '#c8935a'); G.addColorStop(1, '#7c4f28'); k.fillStyle = G; k.fill(); k.save(); k.clip(); for (let i = 0; i < 60; i++) { k.fillStyle = i % 4 ? `rgba(88,50,22,${0.2 + 0.4 * hash(i)})` : 'rgba(255,226,180,0.4)'; k.beginPath(); k.ellipse(hash(i * 1.7) * 20 - 10, hash(i * 3.1) * 14 - 6, 0.3 + hash(i * 5.3) * 0.9, 0.2 + hash(i * 7.1) * 0.35, hash(i) * 3, 0, 6.3); k.fill(); } k.restore();
        k.beginPath(); k.ellipse(0, -5.4, 10, 2.4, 0, 0, 6.3); G = k.createLinearGradient(-10, -7, 10, -3); G.addColorStop(0, '#f2cd98'); G.addColorStop(1, '#c99660'); k.fillStyle = G; k.fill(); k.strokeStyle = 'rgba(110,66,30,0.6)'; k.lineWidth = 0.35; k.stroke(); for (let i = 0; i < 16; i++) { k.fillStyle = 'rgba(110,66,30,0.45)'; k.beginPath(); k.ellipse((hash(i * 2.3) - 0.5) * 16, -5.4 + (hash(i * 4.9) - 0.5) * 3, 0.5, 0.2, 0, 0, 6.3); k.fill(); } }
      if (id === 'bead') { G = k.createRadialGradient(-3, -3.6, 0.6, 0, 0, 10); G.addColorStop(0, '#ffffff'); G.addColorStop(0.45, '#f4f1e6'); G.addColorStop(0.82, '#c9c7bb'); G.addColorStop(1, '#8f9088'); k.fillStyle = G; k.beginPath(); k.arc(0, 0, 10, 0, 6.3); k.fill(); k.strokeStyle = 'rgba(255,255,255,0.6)'; k.lineWidth = 0.9; k.beginPath(); k.arc(0, 0, 8, 0.4, 1.5); k.stroke(); k.fillStyle = '#ffffff'; k.beginPath(); k.ellipse(-3.6, -4.2, 2.4, 1.6, -0.7, 0, 6.3); k.fill(); }
      if (id === 'nut') { const pt = i => [10 * Math.cos(i * Math.PI / 3 + 0.26), 5 * Math.sin(i * Math.PI / 3 + 0.26) - 3], h = 7; for (const [i, a, b] of [[0, '#7d878c', '#3f484d'], [1, '#e3e9ec', '#8d989d'], [2, '#a7b1b6', '#59646a'], [5, '#6a7479', '#373f44']]) { const A = pt(i), B = pt(i + 1); if (i === 5 && A[1] > B[1]) continue; G = k.createLinearGradient(0, A[1], 0, A[1] + h); G.addColorStop(0, a); G.addColorStop(1, b); k.fillStyle = G; k.beginPath(); k.moveTo(...A); k.lineTo(...B); k.lineTo(B[0], B[1] + h); k.lineTo(A[0], A[1] + h); k.closePath(); k.fill(); k.strokeStyle = 'rgba(30,38,42,0.55)'; k.lineWidth = 0.35; k.stroke(); }
        k.beginPath(); for (let i = 0; i < 6; i++) k.lineTo(...pt(i)); k.closePath(); G = k.createLinearGradient(-10, -8, 10, 2); G.addColorStop(0, '#f7fafb'); G.addColorStop(0.45, '#b4bec3'); G.addColorStop(0.7, '#e4eaed'); G.addColorStop(1, '#939ea3'); k.fillStyle = G; k.fill(); k.strokeStyle = 'rgba(255,255,255,0.8)'; k.lineWidth = 0.4; k.stroke();
        k.fillStyle = '#5f6a6f'; k.beginPath(); k.ellipse(0, -3, 5.4, 2.7, 0, 0, 6.3); k.fill(); k.save(); k.clip(); k.fillStyle = '#20282b'; k.beginPath(); k.ellipse(0, -1.8, 5, 2.5, 0, 0, 6.3); k.fill(); k.strokeStyle = 'rgba(200,210,214,0.7)'; k.lineWidth = 0.3; for (let i = 0; i < 4; i++) { k.beginPath(); k.ellipse(0, -2.6 + i * 0.8, 5.2, 2.6, 0, Math.PI, 0); k.stroke(); } k.restore(); }
      return T; }); const w = r * 160 / 60; c.drawImage(S, x - w / 2, y - w / 2, w, w);
  }
  /* 錶玻璃：back＝碗、front＝前緣（東西放在兩層中間） */
  function dish(c, x, y, rw, front) {
    c.save(); c.lineCap = 'round'; const rh = rw * 0.17; if (!front) { const G = c.createLinearGradient(x - rw, 0, x + rw, 0); G.addColorStop(0, 'rgba(238,250,252,0.6)'); G.addColorStop(0.3, 'rgba(200,226,230,0.2)'); G.addColorStop(0.7, 'rgba(220,240,243,0.28)'); G.addColorStop(1, 'rgba(238,250,252,0.6)'); c.fillStyle = G; c.beginPath(); c.ellipse(x, y - 5, rw, rh, 0, Math.PI, 0); c.quadraticCurveTo(x + rw * 0.55, y + 9, x, y + 9); c.quadraticCurveTo(x - rw * 0.55, y + 9, x - rw, y - 5); c.fill(); c.strokeStyle = 'rgba(240,252,253,0.7)'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, y - 5, rw, rh, 0, Math.PI, 0); c.stroke(); }
    else { c.strokeStyle = 'rgba(246,254,254,0.95)'; c.lineWidth = 1.7; c.beginPath(); c.ellipse(x, y - 5, rw, rh, 0, 0, Math.PI); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 1.1; c.beginPath(); c.moveTo(x - rw * 0.62, y + 5); c.quadraticCurveTo(x, y + 11, x + rw * 0.62, y + 5); c.stroke(); } c.restore();
  }
  /* 不鏽鋼鑷子：尖端在 (x,y)，gap＝尖端張開的一半，ang＝往右傾 */
  function tweezers(c, x, y, gap, ang) {
    const Lt = 150, g = Math.max(1.2, gap), n = 22, mid = (s, t) => { const u = 1 - t; return [u * u * s * 4 + 2 * u * t * s * (g * 0.5 + 8) + t * t * s * g, -Lt * u * u - 2 * u * t * Lt * 0.46]; }, hw = t => lerp(5.2, 1.3, Math.pow(t, 1.15));
    c.save(); c.translate(x, y); c.rotate(ang || 0); c.lineJoin = c.lineCap = 'round';
    for (const s of [1, -1]) { const A = [], B = []; for (let i = 0; i <= n; i++) { const t = i / n, m = mid(s, t), w = hw(t); A.push([m[0] - w, m[1]]); B.push([m[0] + w, m[1]]); } const P = () => { c.beginPath(); A.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); for (let i = n; i >= 0; i--) c.lineTo(B[i][0], B[i][1]); c.closePath(); };
      const G = c.createLinearGradient(0, -Lt, 0, 0); (s < 0 ? [[0, '#c3ccd0'], [0.22, '#f6fafb'], [0.4, '#a5b0b5'], [0.62, '#e6ecee'], [1, '#8e999e']] : [[0, '#8f9a9f'], [0.25, '#c8d1d4'], [0.5, '#77838a'], [0.75, '#aeb8bc'], [1, '#66727a']]).forEach(([p, k]) => G.addColorStop(p, k)); P(); c.fillStyle = G; c.fill(); c.strokeStyle = 'rgba(40,52,58,0.8)'; c.lineWidth = 0.9; c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 1; c.beginPath(); A.forEach((p, i) => i ? c.lineTo(p[0] + 1.4 * (1 - i / n) + 0.5, p[1]) : c.moveTo(p[0] + 1.9, p[1])); c.stroke(); c.strokeStyle = 'rgba(58,70,76,0.6)'; c.lineWidth = 0.9; for (let t = 0.3; t < 0.55; t += 0.028) { const m = mid(s, t), w = hw(t) - 1.2; c.beginPath(); c.moveTo(m[0] - w, m[1]); c.lineTo(m[0] + w, m[1] + 0.8); c.stroke(); } }
    const G = c.createLinearGradient(-9, 0, 9, 0); G.addColorStop(0, '#e9eff1'); G.addColorStop(0.5, '#a3aeb3'); G.addColorStop(1, '#6d7980'); c.fillStyle = G; c.strokeStyle = 'rgba(40,52,58,0.8)'; c.lineWidth = 0.9; c.beginPath(); if (c.roundRect) c.roundRect(-9, -Lt - 9, 18, 16, 5); else c.rect(-9, -Lt - 9, 18, 16); c.fill(); c.stroke(); c.restore();
  }
  /* 實驗室：失焦的窗戶與藥品架＋木頭實驗桌；ty＝桌面後緣 */
  function lab(W, H, ty) {
    return cached(['eiR', W, H, ty].join(), () => {
      /* 先畫很小一張再一次一次放大＝失焦（iPad 的 Safari 沒有 canvas 模糊濾鏡） */
      const w0 = 60, z = W / w0; let S = canvas(w0, Math.ceil(ty / z) + 2), c = S.getContext('2d'); c.scale(1 / z, 1 / z); let G = c.createLinearGradient(0, 0, W, 0); G.addColorStop(0, '#6f8f90'); G.addColorStop(0.35, '#47686b'); G.addColorStop(1, '#2c464b'); c.fillStyle = G; c.fillRect(0, 0, W, H);
      c.fillStyle = '#a9c9cc'; c.fillRect(16, 20, 104, 250); c.fillRect(136, 20, 104, 250); c.fillStyle = '#c8dfdf'; c.fillRect(20, 20, 96, 110); c.fillStyle = '#86aa9a'; c.fillRect(20, 190, 96, 80); c.fillRect(140, 210, 96, 60);
      for (const [y, x0] of [[120, 560], [240, 560], [350, 470]]) { c.fillStyle = '#20353a'; c.fillRect(x0, y, W - x0, 14); for (let i = 0, x = x0 + 14; x < W - 20; i++) { const bw = 20 + hash(i * 3.3 + y) * 26, bh = 34 + hash(i * 5.7 + y) * 46; c.fillStyle = ['#7d5a34', '#5f8f94', '#8fa9a6', '#4d6f86', '#93794f', '#6d8f74'][Math.floor(hash(i * 7.9 + y) * 6)]; c.fillRect(x, y - bh, bw, bh); x += bw + 8 + hash(i * 2.1 + y) * 26; } }
      for (let k = 0; k < 4; k++) { const T = canvas(S.width * 2, S.height * 2), q = T.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(S, 0, 0, T.width, T.height); q.globalAlpha = 0.5; const o = 1.2; for (const [a, b] of [[o, o], [-o, o], [o, -o], [-o, -o]]) q.drawImage(S, a, b, T.width, T.height); S = T; }
      const O = canvas(W, H), o = O.getContext('2d'); o.fillStyle = '#35545a'; o.fillRect(0, 0, W, H); o.drawImage(S, 0, 0); G = o.createLinearGradient(0, 0, 0, ty); G.addColorStop(0, 'rgba(14,30,34,0.42)'); G.addColorStop(0.6, 'rgba(14,30,34,0.3)'); G.addColorStop(1, 'rgba(12,24,28,0.52)'); o.fillStyle = G; o.fillRect(0, 0, W, ty);
      /* 木頭桌面：木紋左右走，越遠越密 */
      const h = H - ty, im = o.createImageData(W, h); for (let y = 0; y < h; y++) { const d = 5200 / (y + 46), sc = (y + 46) / 100; for (let x = 0; x < W; x++) { const u = (x - W / 2) / sc + 480, v = d * 3.1, bd = Math.floor(v / 74), off = hash(bd * 3.7) * 700, a = N(u * 0.6 + off, v + N(u + off, v, 190, 60, 101) * 26, 130, 7, 103), b = N(u + off, v, 60, 2.2, 105), f = N(u * 2, v * 2, 26, 1.6, 107), e = v / 74 - bd, s = (0.86 + (hash(bd) - 0.5) * 0.16 + a * 0.42 + b * 0.24 + f * 0.12) * (e < 0.02 || e > 0.985 ? 0.6 : 1) * (0.72 + 0.34 * clamp(y / 60, 0, 1)), lt = 1.12 - 0.42 * clamp(x / W, 0, 1) - 0.18 * clamp((y - 70) / 80, 0, 1); put(im.data, (y * W + x) * 4, [164, 112, 68], s * lt); } } o.putImageData(im, 0, ty);
      o.save(); o.globalCompositeOperation = 'lighter'; glow(o, '#bcd8d6', 170, ty + 26, 260, 54, 0.3); o.restore(); G = o.createLinearGradient(0, ty - 9, 0, ty + 8); G.addColorStop(0, 'rgba(16,28,30,0)'); G.addColorStop(0.5, 'rgba(20,24,22,0.55)'); G.addColorStop(1, 'rgba(20,24,22,0)'); o.fillStyle = G; o.fillRect(0, ty - 9, W, 17);
      G = o.createRadialGradient(W * 0.42, H * 0.45, 220, W * 0.45, H * 0.5, 660); G.addColorStop(0, 'rgba(10,20,22,0)'); G.addColorStop(1, 'rgba(10,20,22,0.55)'); o.fillStyle = G; o.fillRect(0, 0, W, H); return O; });
  }
  /* 太長的字自動換行（英文依空格、中文依給定的斷點「|」）；回傳每一行 */
  function wrap(c, s, w, size) {
    c.save(); c.font = `bold ${size || 22}px "Noto Sans TC", "JetBrains Mono"`; const out = []; for (const part of s.split('|')) { let l = ''; for (const k of part.split(' ')) { const q = l ? l + ' ' + k : k; if (l && c.measureText(q).width > w) { out.push(l); l = k; } else l = q; } out.push(l); } c.restore(); return out;
  }
  window.EI1Art = { MAT, clamp, lerp, smooth, hash, tone, canvas, cached, label, lines, tile, at, wedge, facePath, sidePath, capPath, shellLine, edges, cap, space, panel, flow, LIQ, glow, liquid, surface, drop, stream, vessel, vdraw, rod, thing, dish, tweezers, lab, wrap };
})();
