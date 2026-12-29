/* ==================================================================
   earth_strata_3 共用美術工具 ES3Art（2026-12-29）
   岩石紋理（砂岩 ss、頁岩 sh、石灰岩 ls、泥岩 md、基盤 bs）、海水、天空、地表。
   紋理只在第一次用到時算一次，存在離屏 canvas；之後每一格只做 drawImage。
   全部是純畫圖函式，不開 requestAnimationFrame，也不碰任何動畫的狀態。
   ================================================================== */
(function () {
  'use strict';
  const FONT = '"Noto Sans TC", "JetBrains Mono"';
  const COL = { ss: '#d9b070', sh: '#7f8d7c', ls: '#efe9da', md: '#a9644e', bs: '#7d6f68' };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, p) => a + (b - a) * p;
  const smooth = (a, b, v) => { const p = clamp((v - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const rgb = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  /* 調亮（k>0）、調暗（k<0），可加透明度 */
  function tone(h, k, a) { return `rgba(${rgb(h).map(v => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join(',')},${a === undefined ? 1 : a})`; }
  function rand(seed) { let s = seed; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function canvas(w, h) { const s = document.createElement('canvas'); s.width = Math.ceil(w); s.height = Math.ceil(h); return s; }
  const CACHE = {};
  function cached(key, make) { return CACHE[key] || (CACHE[key] = make()); }

  /* ── 可以無縫接續的雜訊：cx、cy＝一格多大，w、h＝重複的週期 ── */
  const RT = new Float32Array(65536); { const r = rand(20261229 % 99991); for (let i = 0; i < 65536; i++) RT[i] = r(); }
  function noise(x, y, cx, cy, w, h, sd) {
    const nx = Math.max(1, Math.round(w / cx)), ny = Math.max(1, Math.round(h / cy)), fx = x / w * nx, fy = y / h * ny, ix = Math.floor(fx), iy = Math.floor(fy);
    let a = fx - ix, b = fy - iy; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    const x0 = ((ix % nx) + nx) % nx, x1 = (x0 + 1) % nx, y0 = ((iy % ny) + ny) % ny, y1 = (y0 + 1) % ny;
    const v = (i, j) => RT[(i * 157 + j * 7919 + sd * 1013) & 65535];
    return (v(x0, y0) * (1 - a) + v(x1, y0) * a) * (1 - b) + (v(x0, y1) * (1 - a) + v(x1, y1) * a) * b - 0.5;
  }
  /* 每一種岩石：回傳 [凹凸高度, 明暗, 偏暖／偏冷]，數字都在 0 附近 */
  const ROCK = {
    ss(x, y, w, h) { /* 砂粒＋斜斜的交錯層理＋鐵質染色 */
      const wv = noise(x, y, 90, 26, w, h, 3) * 9, set = noise(x, y, 130, 22, w, h, 5);
      const lam = Math.sin((y + wv + (set > 0 ? 0.22 : -0.14) * 24 * Math.sin(x / w * Math.PI * 2 * Math.round(w / 170))) * 0.95);
      const g = RT[(x * 7 + y * 4099 + 11) & 65535] - 0.5, big = noise(x, y, 3, 3, w, h, 9);
      return [lam * 0.16 + g * 0.32 + big * 0.42, lam * 0.055 + g * 0.2 + big * 0.12 + noise(x, y, 60, 14, w, h, 1) * 0.16 - (g > 0.46 ? 0.22 : 0), noise(x, y, 70, 9, w, h, 7) * 0.2];
    },
    sh(x, y, w, h) { /* 一片一片很薄的頁理 */
      const a = noise(x, y, 46, 2, w, h, 13), b = noise(x, y, 110, 4.4, w, h, 15), g = RT[(x * 13 + y * 1021) & 65535] - 0.5, crack = a < -0.31 ? 1 : 0;
      return [a * 1.1 + b * 0.6 - crack * 0.4, a * 0.3 + b * 0.24 + g * 0.05 - crack * 0.16, b * 0.08];
    },
    ls(x, y, w, h) { /* 白：細緻、淡淡的斑塊，偶爾一條縫合線 */
      const m = noise(x, y, 26, 9, w, h, 21), f = noise(x, y, 5, 4, w, h, 23), g = RT[(x * 5 + y * 2053) & 65535] - 0.5;
      const st = Math.abs(noise(x, y, 34, 15, w, h, 25));
      return [m * 0.3 + f * 0.4 + g * 0.08, m * 0.09 + f * 0.05 + g * 0.045 - (st < 0.008 ? 0.12 : 0), m * 0.06];
    },
    md(x, y, w, h) { /* 紅褐色、塊狀、很細的顆粒 */
      const m = noise(x, y, 18, 8, w, h, 31), l = noise(x, y, 120, 5, w, h, 33), f = noise(x, y, 6, 4, w, h, 35), g = RT[(x * 11 + y * 3079) & 65535] - 0.5;
      const cr = Math.abs(noise(x, y, 22, 12, w, h, 37));
      return [m * 0.6 + f * 0.6 - (cr < 0.012 ? 0.35 : 0), m * 0.16 + l * 0.2 + f * 0.08 + g * 0.07 - (cr < 0.012 ? 0.16 : 0), l * 0.1];
    },
    bs(x, y, w, h) { /* 結晶質老岩石：礦物顆粒＋葉理 */
      const wv = noise(x, y, 120, 60, w, h, 41) * 34, fo = noise(x, y + wv, 60, 5, w, h, 43), c1 = noise(x, y, 4.6, 3.8, w, h, 45) * 0.55 + noise(x, y, 11, 9, w, h, 53) * 0.45, big = noise(x, y, 90, 50, w, h, 47), g = RT[(x * 3 + y * 5003) & 65535] - 0.5;
      const cr = Math.abs(noise(x, y, 70, 52, w, h, 49) + noise(x, y, 14, 14, w, h, 51) * 0.12);
      return [fo * 0.22 + c1 * 1.1 - (cr < 0.006 ? 0.6 : 0), fo * 0.11 + c1 * 0.42 + big * 0.22 + g * 0.13 - (cr < 0.006 ? 0.2 : 0), fo * 0.1];
    }
  };
  /* 把 y0～y1 這一條填成某種岩石（wob(x)＝層面的自然起伏） */
  function paint(img, w, H, y0, y1, kind, col, wob, first) {
    const f = ROCK[kind], [R, G, B] = rgb(col || COL[kind]), D = img.data, prev = new Float32Array(w + 1);
    const em = kind === 'ls' ? 0.13 : 0.24;
    for (let y = Math.max(0, Math.floor(y0) - 6); y < Math.min(H, y1 + 6); y++) {
      let ul = 0;
      for (let x = 0; x < w; x++) {
        const v = f(x, y, w, H), d = v[0] - prev[x], q = prev[x]; prev[x] = v[0];
        const o = wob ? wob(x) : 0, a = y - y0 - o, b = y1 + o - y; if ((a < 0 && !first) || b <= 0) { ul = q; continue; }
        let s = 1 + v[1] + (d + (v[0] - ul) * 0.5) * em; ul = q;
        if (wob) { if (a < 2.2 && !first) s *= 0.7 + 0.13 * Math.max(0, a); else if (a < 5) s *= 1.07; if (b < 5) s *= 0.88 + b * 0.022; }
        const k = (y * w + x) * 4;
        D[k] = clamp(R * s * (1 + v[2] * 0.5), 18, 252); D[k + 1] = clamp(G * s, 16, 250); D[k + 2] = clamp(B * s * (1 - v[2] * 0.7), 14, 246); D[k + 3] = 255;
      }
    }
  }
  /* 一塊可以四方連續的岩石貼圖 */
  function rock(kind, col, w, h) {
    w = w || 512; h = h || 256;
    return cached(['rock', kind, col, w, h].join(), () => { const s = canvas(w, h), c = s.getContext('2d'), im = c.createImageData(w, h); paint(im, w, h, 0, h, kind, col, null, true); c.putImageData(im, 0, 0); return s; });
  }
  /* 花紋（fillStyle 用）：m＝DOMMatrix 的六個數，讓花紋跟著岩塊平移、旋轉 */
  const PAT = new WeakMap();
  function pattern(c, kind, col, m) {
    let M = PAT.get(c); if (!M) PAT.set(c, M = {});
    const k = kind + col, p = M[k] || (M[k] = c.createPattern(rock(kind, col), 'repeat')); p.setTransform(new DOMMatrix(m || [1, 0, 0, 1, 0, 0])); return p;
  }
  /* 石灰岩裡的貝殼化石（扇形、有放射肋） */
  function shell(c, x, y, r, ang) {
    c.save(); c.translate(x, y); c.rotate(ang || 0);
    const P = () => { c.beginPath(); c.moveTo(-r * 0.22, r * 0.5); c.quadraticCurveTo(-r * 1.15, r * 0.1, -r * 0.8, -r * 0.4); c.quadraticCurveTo(0, -r * 1.15, r * 0.8, -r * 0.4); c.quadraticCurveTo(r * 1.15, r * 0.1, r * 0.22, r * 0.5); c.closePath(); };
    c.fillStyle = 'rgba(92,72,50,0.42)'; c.save(); c.translate(0.8, 1.1); P(); c.fill(); c.restore();
    c.fillStyle = '#d9c39c'; P(); c.fill(); c.strokeStyle = '#8a6d49'; c.lineWidth = 0.9; c.stroke();
    c.lineWidth = 0.7; c.beginPath(); for (let i = -2; i <= 2; i++) { c.moveTo(i * r * 0.07, r * 0.42); c.quadraticCurveTo(i * r * 0.3, 0, i * r * 0.36, -r * (0.66 - Math.abs(i) * 0.09)); } c.stroke();
    c.strokeStyle = 'rgba(255,250,232,0.8)'; c.beginPath(); c.arc(0, r * 0.1, r * 0.78, -2.5, -1.5); c.stroke(); c.restore();
  }
  /* 整疊地層畫成一張「攤平」的長條：layers＝[{z0 底, z1 頂, kind, col, shells}]，由下往上；最下面那層要最厚
     o＝{ w, zTop, zBot, wob(x) }；回傳 { cv, zTop, zBot, w } */
  function strata(key, layers, o) {
    return cached('strata' + key, () => {
      const H = Math.ceil(o.zBot - o.zTop), s = canvas(o.w, H), c = s.getContext('2d'), im = c.createImageData(o.w, H);
      layers.forEach((l, i) => paint(im, o.w, H, l.z1 - o.zTop, l.z0 - o.zTop, l.kind, l.col, o.wob || (() => 0), i === layers.length - 1));
      c.putImageData(im, 0, 0);
      layers.forEach((l, i) => { if (!l.shells) return; const n = Math.floor(o.w / l.shells), th = l.z0 - l.z1;
        for (let k = 0; k < n; k++) shell(c, (k + 0.2 + 0.6 * hash(k * 3.1 + i)) * l.shells, l.z1 - o.zTop + th * (0.36 + 0.34 * hash(k * 5.7)), 4.4 + 2.6 * hash(k * 1.9), (hash(k * 2.3) - 0.5) * 2.2); });
      return { cv: s, zTop: o.zTop, zBot: o.zBot, w: o.w };
    });
  }
  /* 把攤平的地層貼到變形後的位置：一小條一小條（斜切），層理會跟著彎，邊緣不會有鋸齒
     o＝{ x0, x1, step, src(x)→長條上的橫座標, dy(x)→畫面 y－深度 z, yBot } */
  function warp(c, S, o) {
    const st = o.step || 4;
    for (let x = o.x0; x < o.x1; x += st) {
      const a = clamp(o.src(x), 0, S.w - 1), b = clamp(o.src(x + st), a + 0.2, S.w), d0 = o.dy(x), d1 = o.dy(x + st), sl = (d1 - d0) / st;
      const h = Math.min(S.cv.height, (o.yBot || 540) - S.zTop - Math.min(d0, d1) + 2); if (h <= 0) continue;
      c.save(); c.transform(1, sl, 0, 1, x, d0 + S.zTop); c.drawImage(S.cv, a, 0, b - a, h, 0, 0, st, h); c.restore();
    }
  }
  /* 沿著 y＝f(x) 走一條路徑；yb 有給就往下（上）封起來 */
  function path(c, x0, x1, f, yb, step) {
    const d = step || 4; c.beginPath(); for (let x = x0; x < x1; x += d) x === x0 ? c.moveTo(x, f(x)) : c.lineTo(x, f(x)); c.lineTo(x1, f(x1));
    if (yb !== undefined) { c.lineTo(x1, yb); c.lineTo(x0, yb); c.closePath(); }
  }

  /* ── 天空＋遠方海面（高度到 ys；hz＝海平線） ── */
  function sky(W, ys, hz) {
    return cached(['sky', W, ys, hz].join(), () => {
      const s = canvas(W, ys + 4), c = s.getContext('2d'), r = rand(77);
      let g = c.createLinearGradient(0, 0, 0, hz); g.addColorStop(0, '#5d9fce'); g.addColorStop(0.65, '#a3cde3'); g.addColorStop(1, '#e2eee9'); c.fillStyle = g; c.fillRect(0, 0, W, hz + 1);
      for (let k = 0; k < 5; k++) { const cx = W * (0.1 + k * 0.2) + r() * 50, cy = hz * (0.38 + 0.3 * r()), sc = 0.75 + r() * 0.75;
        for (let i = 0; i < 90; i++) { const u = r() + r() + r() - 1.5, x = cx + u * 78 * sc, y = cy - r() * 22 * sc * (1 - Math.abs(u) / 1.6), q = (5 + r() * 15 * (1 - Math.abs(u) / 2)) * sc, h = c.createRadialGradient(x, y, 0, x, y, q); h.addColorStop(0, y > cy - 5 ? 'rgba(214,228,238,0.16)' : 'rgba(255,255,255,0.2)'); h.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = h; c.fillRect(x - q, y - q, q * 2, q * 2); } }
      g = c.createLinearGradient(0, hz, 0, ys); g.addColorStop(0, '#8fc0d2'); g.addColorStop(0.3, '#4f98b8'); g.addColorStop(1, '#2f7ea6'); c.fillStyle = g; c.fillRect(0, hz, W, ys - hz + 4);
      for (let i = 0; i < 420; i++) { const p = Math.pow(r(), 0.8), y = hz + 1 + p * (ys - hz), l = 4 + p * 30 * r(); c.fillStyle = r() < 0.55 ? `rgba(225,244,250,${0.1 + 0.22 * r()})` : 'rgba(20,74,110,0.18)'; c.fillRect(r() * W, y, l, 0.6 + p * 1.1); }
      return s;
    });
  }
  /* 遠山（起伏由 seed 決定），接在天空前面 */
  function hills(c, x0, x1, yBase, h, col, seed) {
    path(c, x0, x1, x => yBase - h * (0.5 + 0.28 * Math.sin(x * 0.011 + seed) + 0.16 * Math.sin(x * 0.029 + seed * 2.3) + 0.05 * Math.sin(x * 0.083 + seed)), yBase + 60); c.fillStyle = col; c.fill();
  }
  /* 海水本體（不透明）：上面亮、下面暗，有斜斜的光束和懸浮顆粒 */
  function water(W, H) {
    return cached(['water', W, H].join(), () => {
      const s = canvas(W, H), c = s.getContext('2d'), r = rand(191), g = c.createLinearGradient(0, 0, 0, H);
      g.addColorStop(0, '#4fa6bf'); g.addColorStop(0.16, '#3389aa'); g.addColorStop(0.5, '#1f638a'); g.addColorStop(1, '#143f63'); c.fillStyle = g; c.fillRect(0, 0, W, H);
      for (let i = 0; i < 15; i++) { const x = r() * W * 1.1, w0 = 14 + r() * 44, l = H * (0.5 + r() * 0.5), k0 = 0.016 + r() * 0.018; for (let j = 1; j <= 6; j++) { const w = w0 * j / 6, q = c.createLinearGradient(0, 0, 0, l); q.addColorStop(0, `rgba(205,244,240,${k0})`); q.addColorStop(1, 'rgba(205,244,240,0)'); c.fillStyle = q; c.beginPath(); c.moveTo(x - w / 2, 0); c.lineTo(x + w / 2, 0); c.lineTo(x + w * 1.2 - l * 0.34, l); c.lineTo(x - w * 1.2 - l * 0.34, l); c.fill(); } }
      for (let i = 0; i < W * H / 420; i++) { c.fillStyle = `rgba(226,238,214,${0.06 + r() * 0.2})`; const q = 0.6 + r() * 1.1; c.fillRect(r() * W, r() * H, q, q); }
      return s;
    });
  }
  /* 水面下晃動的光紋（左右可以連續的長條） */
  function caustics() {
    return cached('caustics', () => {
      const w = 512, h = 72, s = canvas(w, h), c = s.getContext('2d'), im = c.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = Math.abs(noise(x, y * 1.6, 30, 15, w, 128, 61) + noise(x, y * 1.6, 13, 8, w, 128, 63) * 0.5), k = (y * w + x) * 4; im.data[k] = 224; im.data[k + 1] = 250; im.data[k + 2] = 246; im.data[k + 3] = 150 * Math.pow(1 - clamp(v * 7, 0, 1), 1.6) * Math.pow(1 - y / h, 1.3); }
      c.putImageData(im, 0, 0); return s;
    });
  }
  /* 海水所在的範圍（水面 ys 到海底 f(x)）當成路徑；回傳有沒有水 */
  function seaPath(c, x0, x1, ys, f) {
    let on = false, any = false; c.beginPath();
    for (let x = x0; x <= x1; x += 4) { const y = f(x); if (y > ys) { if (!on) { c.moveTo(x, ys); on = any = true; } c.lineTo(x, y); } else if (on) { c.lineTo(x, ys); c.closePath(); on = false; } }
    if (on) { c.lineTo(x1, ys); c.closePath(); } return any;
  }
  function sea(c, x0, x1, ys, f, H) { c.save(); if (seaPath(c, x0, x1, ys, f)) { c.clip(); c.drawImage(water(x1 - x0, H || 320), x0, ys); } c.restore(); }
  /* 每一格都要動的部分：光紋、波光、水面亮線（很省：兩次 drawImage＋一條線） */
  function seaLive(c, x0, x1, ys, f, t, a) {
    c.save(); c.globalAlpha *= a === undefined ? 1 : a;
    if (seaPath(c, x0, x1, ys, f)) { c.save(); c.clip(); const C = caustics(), o = (t * 9) % 512, a0 = c.globalAlpha;
      c.globalAlpha = a0 * 0.62; for (let x = x0 - o; x < x1; x += 512) c.drawImage(C, x, ys + 1); c.globalAlpha = a0 * 0.4; for (let x = x0 - 512 + (t * 6) % 512; x < x1; x += 512) c.drawImage(C, x, ys + 1, 512, 110); c.restore();
      c.lineWidth = 2; c.strokeStyle = 'rgba(238,252,255,0.85)'; c.beginPath(); let on = false;
      for (let x = x0; x <= x1; x += 6) { if (f(x) > ys + 1) { const y = ys + Math.sin(x * 0.045 - t * 1.5) * 1.3 + Math.sin(x * 0.11 + t * 2.1) * 0.6; on ? c.lineTo(x, y) : c.moveTo(x, y); on = true; } else on = false; } c.stroke(); }
    c.restore();
  }
  /* 往下沉的泥沙：越靠海底越濃，會左右飄；col＝沉積物顏色 */
  function sediment(c, x0, x1, ys, f, t, col, n, a) {
    c.save(); const a0 = c.globalAlpha * (a === undefined ? 1 : a);
    for (let q = 0; q < 3; q++) { c.fillStyle = tone(col, [0.42, 0.18, -0.12][q]); c.globalAlpha = a0 * [0.95, 0.85, 0.7][q];
      for (let i = q; i < n; i += 3) { const x = x0 + hash(i * 1.37) * (x1 - x0) + Math.sin(t * 0.9 + i) * 5, yb = f(x), hh = yb - ys - 6; if (hh < 8) continue; const p = (t * (0.13 + hash(i * 2.1) * 0.1) + hash(i * 3.3)) % 1, s = 1.2 + hash(i * 4.7) * 2; c.fillRect(x, ys + 5 + hh * p, s, s * 0.85); } }
    c.globalAlpha = a0 * 0.17; c.fillStyle = tone(col, 0.25); for (const h of [8, 17, 28]) { path(c, x0, x1, x => f(x) - h - 3 * Math.sin(x * 0.03 + t + h), undefined, 8); for (let x = x1; x >= x0; x -= 8) c.lineTo(x, f(x)); c.closePath(); c.fill(); }
    c.restore();
  }
  /* 剖面後方往遠處延伸的地面：f＝剖面的地表線，depth＝往後的高度，colAt(x)＝那裡露出的岩石顏色 */
  function topFace(c, x0, x1, f, depth, colAt, seed) {
    const back = x => f(x + 10) - depth * (0.8 + 0.13 * Math.sin(x * 0.031 + (seed || 0)) + 0.07 * Math.sin(x * 0.09));
    c.save(); path(c, x0, x1, back, undefined); for (let x = x1; x >= x0; x -= 4) c.lineTo(x, f(x) + 2); c.closePath(); c.clip();
    const cs = []; for (let x = x0; x < x1 + 6; x += 6) cs.push(rgb(colAt(x + 3)));
    for (let x = x0, i = 0; x < x1; x += 6, i++) { const y = Math.min(back(x), back(x + 6)) - 2, m = [0, 0, 0]; let n = 0; for (let j = -5; j <= 5; j++) { const q = cs[i + j]; if (q) { n++; for (let k = 0; k < 3; k++) m[k] += q[k]; } }
      c.fillStyle = `rgb(${m.map(v => Math.round(v / n * 0.8 + 51)).join(',')})`; c.fillRect(x, y, 6.5, f(x) - y + 8); }
    for (let i = 0; i < 620; i++) { const x = x0 + hash(i * 1.71) * (x1 - x0), p = hash(i * 2.93), y = lerp(back(x), f(x), p); c.fillStyle = hash(i * 7.1) < 0.5 ? 'rgba(255,248,226,0.26)' : 'rgba(52,38,26,0.24)'; c.fillRect(x, y, 1.5 + p * 4 * hash(i * 3.3), 0.7 + p * 0.8); }
    c.restore(); return back;
  }
  /* 土壤＋植被：剖面上緣一層土和草，後方的地面長樹；a＝長出來的程度 */
  function land(c, x0, x1, f, back, a) {
    if (a <= 0) return; c.save(); c.globalAlpha = a;
    path(c, x0, x1, back); for (let x = x1; x >= x0; x -= 4) c.lineTo(x, f(x) + 1); c.closePath(); c.fillStyle = 'rgba(112,142,72,0.86)'; c.fill();
    const N = Math.round((x1 - x0) * 0.62), T = [];
    for (let i = 0; i < N; i++) { const x = x0 + hash(i * 1.13) * (x1 - x0), p = hash(i * 2.77); if (Math.sin(x * 0.037) + Math.sin(x * 0.013 + 2) + hash(i * 5.1) * 1.6 < 0.1) continue; T.push([x, p, i]); }
    T.sort((m, n) => m[1] - n[1]).forEach(([x, p, i]) => { const y = lerp(back(x) + 1, f(x) - 3, p), r = 1.7 + p * 2.3 + hash(i * 3.9) * 1.2, sh = hash(i * 9.1) * 0.2;
      c.fillStyle = 'rgba(34,54,30,0.4)'; c.beginPath(); c.ellipse(x + 1.4, y + 0.6, r, r * 0.42, 0, 0, 6.3); c.fill();
      c.fillStyle = tone('#3f6b38', -sh); c.beginPath(); c.ellipse(x, y - r * 0.75, r * 0.86, r, 0, 0, 6.3); c.fill();
      c.fillStyle = tone('#7ea254', sh, 0.8); c.beginPath(); c.ellipse(x - r * 0.25, y - r * 1.05, r * 0.46, r * 0.5, 0, 0, 6.3); c.fill(); });
    /* 土壤剖面：上黑下褐，厚薄不一 */
    const th = x => 5.5 + 2 * Math.sin(x * 0.047) + 1.4 * Math.sin(x * 0.17);
    path(c, x0, x1, f, undefined, 3); for (let x = x1; x >= x0; x -= 3) c.lineTo(x, f(x) + th(x)); c.closePath(); c.fillStyle = '#6a4a30'; c.fill();
    path(c, x0, x1, f, undefined, 3); for (let x = x1; x >= x0; x -= 3) c.lineTo(x, f(x) + th(x) * 0.45); c.closePath(); c.fillStyle = '#443122'; c.fill();
    c.lineWidth = 1.1; [['#4f7a36', 0], ['#8fb457', 0.5]].forEach(([col, o]) => { c.strokeStyle = col; c.beginPath(); for (let x = x0 + o * 3; x < x1; x += 3) { const y = f(x) + 1, h = 3 + 3.5 * hash(x * 0.7 + o); c.moveTo(x, y); c.lineTo(x + (hash(x) - 0.5) * 3, y - h); } c.stroke(); });
    c.restore();
  }
  /* 字：22px 以上、深色底板；回傳底板範圍。a＝left／center／right */
  function label(c, s, x, y, col, align, o) {
    o = o || {}; let sz = o.size || 22; c.save(); c.font = `bold ${sz}px ${FONT}`; const w = c.measureText(s).width;
    let lx = align === 'center' ? x - w / 2 : align === 'right' ? x - w : x; lx = clamp(lx, 14, 946 - w);
    if (o.plate !== false) { c.fillStyle = o.bg || 'rgba(16,34,32,0.82)'; const X = lx - 8, Y = y - sz * 0.92, W = w + 16, H = sz * 1.24, r = 6; c.beginPath(); c.moveTo(X + r, Y); c.arcTo(X + W, Y, X + W, Y + H, r); c.arcTo(X + W, Y + H, X, Y + H, r); c.arcTo(X, Y + H, X, Y, r); c.arcTo(X, Y, X + W, Y, r); c.closePath(); c.fill(); }
    c.fillStyle = col || '#f6f3ea'; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.fillText(s, lx, y); c.restore(); return { x: lx - 8, y: y - sz * 0.92, w: w + 16, h: sz * 1.24 };
  }
  /* 受力的大箭頭：尖端在 (x,y)，dir＝1 往右、−1 往左 */
  function force(c, x, y, dir, len, h, col) {
    c.save(); c.translate(x, y); c.scale(dir, 1); const P = () => { c.beginPath(); c.moveTo(0, 0); c.lineTo(-h, -h * 0.82); c.lineTo(-h, -h * 0.4); c.lineTo(-len, -h * 0.4); c.lineTo(-len, h * 0.4); c.lineTo(-h, h * 0.4); c.lineTo(-h, h * 0.82); c.closePath(); };
    c.save(); c.translate(2, 4); P(); c.fillStyle = 'rgba(28,18,12,0.4)'; c.fill(); c.restore();
    P(); c.fillStyle = col || '#ffd45e'; c.fill(); c.fillStyle = 'rgba(255,255,255,0.34)'; c.beginPath(); c.moveTo(-3, -2); c.lineTo(-h + 3, -h * 0.68); c.lineTo(-h + 3, -h * 0.32); c.lineTo(-len + 3, -h * 0.32); c.lineTo(-len + 3, -2); c.closePath(); c.fill();
    P(); c.strokeStyle = '#5a3514'; c.lineWidth = 2; c.stroke(); c.restore();
  }

  /* ==================================================================
     古生物（化石形成、跨地區對比共用）：都是先算出高低起伏、再打光的霧面立體圖，只算一次
     ================================================================== */
  /* 縮小後的複本（一次縮一半，縮很小也不會有鋸齒） */
  function shrink(key, cv, w) {
    return cached(['shrink', key, Math.round(w)].join(), () => { let a = cv; w = Math.max(2, Math.round(w)); while (a.width > w * 2) { const b = canvas(a.width / 2, a.height / 2); b.getContext('2d').drawImage(a, 0, 0, b.width, b.height); a = b; } const h = Math.max(1, Math.round(cv.height * w / cv.width)), s = canvas(w, h); s.getContext('2d').drawImage(a, 0, 0, w, h); return s; });
  }
  /* 三葉蟲的外形：v＝0 頭的最前面～1 尾巴，u＝離中線的距離（單位＝體長）；回傳高度，−1＝身體外面 */
  const TB = { n: 13, a: 0.285, b: 0.815, ds: 0.53 / 13 };
  const triW = v => v < TB.a ? 0.335 * Math.sqrt(Math.max(0, 1 - Math.pow(1 - v / 0.27, 2) * (v < 0.27 ? 1 : 0))) : v < TB.b ? lerp(0.312, 0.192, Math.pow((v - TB.a) / (TB.b - TB.a), 1.45)) : 0.192 * Math.sqrt(Math.max(0, 1 - Math.pow((v - TB.b) / (1 - TB.b), 2)));
  const triAx = v => v < TB.a ? lerp(0.07, 0.1, smooth(0.05, 0.27, v)) : lerp(0.098, 0.036, Math.pow(clamp((v - TB.a) / 0.67, 0, 1), 1.15));
  function triH(u, v) {
    const U = Math.abs(u), g = (x, w) => Math.exp(-x * x / (w * w));
    /* 頰刺：從頭甲的兩個後角往後伸 */
    const sp = clamp((v - 0.2) / 0.27, 0, 1), sc = 0.316 + 0.012 * Math.sin(sp * 3), sw = 0.021 * (1 - Math.pow(sp, 1.6)), ds = U - sc;
    const spine = v > 0.22 && v < 0.47 && Math.abs(ds) < sw ? 0.016 + 0.02 * Math.sqrt(1 - ds * ds / (sw * sw)) * (1 - sp * 0.5) : -1;
    if (v < 0 || v > 1) return spine;
    const ax = triAx(v);
    if (v < TB.a) { /* 頭甲 */
      const w = triW(v); if (U > w) return spine;
      const q = U / w, edge = Math.min((w - U), v * 0.9 + 0.001), back = TB.a - v;
      let h = 0.026 + 0.088 * Math.pow(1 - Math.pow(q, 2.4), 0.6) * smooth(-0.02, 0.17, v);
      h += 0.011 * g(edge - 0.013, 0.012) - 0.012 * g(edge - 0.034, 0.01);                       /* 邊緣的一圈隆起和溝 */
      const gv = clamp((v - 0.055) / 0.2, 0, 1), gw = ax * Math.sqrt(1 - Math.pow(1 - Math.min(1, gv * 2.2), 2)); /* 頭鞍 */
      if (v > 0.055 && gw > 0.004) { const k = U / gw; if (k < 1) { h += 0.036 * Math.pow(1 - k * k, 0.55); [[0.125, 0.02], [0.17, 0.028], [0.212, 0.034]].forEach(([y, dp]) => { h -= dp * 0.36 * g(v - y - (k - 1) * -0.02, 0.0065) * smooth(0.35, 0.75, k); }); } h -= 0.012 * g(U - gw, 0.009); }
      h -= 0.016 * g(v - 0.247 + U * 0.02, 0.007) * (U < 0.29 ? 1 : 0.2);                          /* 頸環前的溝 */
      const ex = U - 0.178 - 0.35 * Math.pow(v - 0.165, 2) * 10, ey = v - 0.165, e = Math.pow(ex / 0.032, 2) + Math.pow(ey / 0.052, 2); /* 眼睛：彎月形隆起 */
      if (e < 1) h += 0.034 * Math.sqrt(1 - e); else h -= 0.006 * g(Math.sqrt(e) - 1.15, 0.2);
      return Math.max(spine, h - 0.01 * g(back, 0.006));
    }
    const w0 = triW(v), q0 = U / w0;
    if (v < TB.b + 0.02) { /* 胸部：13 節，兩側的肋葉往後彎、末端是短短的尖角 */
      const bend = U < ax ? -0.007 * (1 - Math.pow(U / ax, 2)) : 0.036 * Math.pow((U - ax) / (w0 - ax), 2.2), s = (v - bend - TB.a) / TB.ds, i = Math.floor(s), f = s - i;
      if (i >= 0 && i < TB.n) {
        const vi = TB.a + (i + 0.5) * TB.ds, w = triW(vi) * (0.945 + 0.075 * Math.pow(f, 1.5)) * (f > 0.93 ? 1 - (f - 0.93) * 0.9 : 1); if (U > w) return spine;
        const q = U / w; let h = 0.02 + 0.088 * Math.pow(1 - Math.pow(q, 2.2), 0.62);
        const saw = 0.0105 * Math.sin(Math.PI * Math.pow(f, 0.8)) - 0.011 * (g(f, 0.1) + g(f - 1, 0.1));
        if (U < ax) h += 0.034 * Math.pow(1 - Math.pow(U / ax, 2), 0.55) + saw * 1.15; else h += saw - 0.0065 * g(f - 0.3 - 0.38 * (U - ax) / (w - ax), 0.12) * smooth(1, 0.8, q);
        return Math.max(spine, h - 0.013 * g(U - ax, 0.008));
      }
      if (i < 0) return U < w0 ? Math.max(spine, 0.02 + 0.085 * Math.pow(1 - Math.pow(q0, 2.2), 0.62)) : spine;
    }
    if (U > w0) return spine; /* 尾甲：幾節癒合在一起 */
    const p = (v - TB.b) / (1 - TB.b), axE = v < 0.955 ? triAx(v) * Math.sqrt(clamp((0.955 - v) / 0.03, 0, 1)) : 0, rad = Math.min(1, Math.sqrt(q0 * q0 * 0.7 + p * p * 0.75));
    let h = 0.016 + 0.084 * Math.pow(Math.max(0, 1 - Math.pow(rad, 2.2)), 0.7); const rib = Math.cos((p * 5.2 - Math.max(0, U - axE) * 13) * 6.283 * 0.8) * 0.0042 * smooth(1, 0.7, rad);
    if (axE > 0 && U < axE) h += 0.022 * Math.pow(1 - Math.pow(U / axE, 2), 0.55); else h -= 0.008 * g(U - axE, 0.008);
    return Math.max(spine, h + rib);
  }
  const triProj = (yaw, pitch) => { const cy = Math.cos(yaw), sy = Math.sin(yaw), sp = Math.sin(pitch), cp = Math.cos(pitch); return (X, Y, Z) => { const a = X * cy - Y * sy, b = X * sy + Y * cy; return [a, b * sp - Z * cp, b * cp + Z * sp]; }; };
  const TRIL = 480, TRIM = 300;
  /* 三葉蟲的立體圖：kind＝live（活的）／shell（只剩硬殼）／stone（變成石頭）；yaw＝朝向（0＝頭朝右），pitch＝往下看的角度（弧度） */
  function trilobitePic(kind, yaw, pitch) {
    return cached(['tri', kind, yaw.toFixed(2), pitch.toFixed(2)].join(), () => {
      const N = Math.round(TRIL * 1.7), M = Math.round(N * 0.74), R = cached('triH', () => {
        const z = new Float32Array(N * M), b = new Float32Array(N * M); for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) z[i * M + j] = triH((j / (M - 1) - 0.5) * 0.74, i / (N - 1) * 1.0001);
        const r = 7; for (let i = r; i < N - r; i++) for (let j = r; j < M - r; j++) { let s = 0; for (const [a, d] of [[-r, 0], [r, 0], [0, -r], [0, r], [-5, -5], [5, 5], [-5, 5], [5, -5]]) s += Math.max(0, z[(i + a) * M + j + d]); b[i * M + j] = z[i * M + j] - s / 8; }
        return { z, b };
      });
      const S = canvas(TRIM * 2, TRIM * 2), c = S.getContext('2d'), im = c.createImageData(S.width, S.height), D = im.data, Z = new Float32Array(S.width * S.height).fill(-9), P = triProj(yaw, pitch), cw = Math.cos(yaw), sw = Math.sin(yaw);
      const lx = -0.5, ly = -0.42, lz = 0.76; 
      for (let i = 1; i < N - 1; i++) for (let j = 1; j < M - 1; j++) {
        const k = i * M + j, h = R.z[k]; if (h < 0) continue; const u = (j / (M - 1) - 0.5) * 0.74, v = i / (N - 1), U = Math.abs(u), st = 2 / (N - 1);
        const hz = q => R.z[q] < 0 ? Math.max(0, h - 0.012) : R.z[q], dX = -(hz(k + M) - hz(k - M)) / st, dY = (hz(k + 1) - hz(k - 1)) / (2 * 0.74 / (M - 1)); /* X＝往頭的方向 */
        const a = dX * cw - dY * sw, b = dX * sw + dY * cw, nn = Math.sqrt(1 + a * a + b * b), df = Math.max(0, (-a * lx - b * ly + lz) / nn), ao = clamp(1 + R.b[k] * 26, 0.5, 1.2);
        const n1 = noise(i, j, 34, 34, N, M, 91), n2 = noise(i, j, 6, 6, N, M, 93), n3 = RT[(i * 31 + j * 733) & 65535] - 0.5;
        const ex = U - 0.178 - 3.5 * Math.pow(v - 0.165, 2), ee = Math.pow(ex / 0.032, 2) + Math.pow((v - 0.165) / 0.052, 2), eye = ee < 1 && ex > -0.006;
        let r, gg, bb;
        if (kind === 'live') { const ax = U < triAx(v) ? 1 : 0, q = U / Math.max(0.02, triW(v)), bd = 0.5 + 0.5 * Math.sin((v - 0.036 * q * q) * 52), m = clamp(0.45 + n1 * 1.3 + (bd - 0.5) * 0.36 - ax * 0.12, 0, 1); r = lerp(98, 168, m); gg = lerp(74, 134, m); bb = lerp(46, 86, m); if (q > 0.84) { r = lerp(r, 184, 0.35); gg = lerp(gg, 146, 0.35); bb = lerp(bb, 92, 0.35); } }
        else if (kind === 'shell') { const m = 0.5 + n1 * 0.9; r = lerp(150, 196, m); gg = lerp(130, 172, m); bb = lerp(100, 136, m); }
        else { const m = 0.5 + n1 * 1.2; r = lerp(92, 134, m); gg = lerp(81, 114, m); bb = lerp(70, 92, m); }
        if (eye) { const hx = Math.sin(v * 940 + (Math.floor(ex * 210) % 2) * 1.57) * Math.sin(ex * 940), e = kind === 'live' ? 0.24 : 0.62; r = r * e + 8 + hx * 12; gg = gg * e + 8 + hx * 12; bb = bb * e + 10 + hx * 12; } /* 複眼：一格一格的小眼 */
        let s = (0.34 + 0.86 * df) * ao * (1 + n2 * 0.16 + n3 * (kind === 'stone' ? 0.16 : 0.07));
        if (kind === 'stone') { const cr = Math.abs(noise(i, j, 150, 120, N, M, 95) + noise(i, j, 20, 20, N, M, 97) * 0.1); if (cr < 0.003) { r = 158; gg = 148; bb = 128; } else if (cr < 0.008) s *= 0.76; }
        const p = P(0.5 - v, u, h), px = Math.round(TRIM + p[0] * TRIL), py = Math.round(TRIM + p[1] * TRIL), o = py * S.width + px; if (p[2] <= Z[o]) continue; Z[o] = p[2]; const d = o * 4;
        D[d] = clamp(r * s, 14, 246); D[d + 1] = clamp(gg * s, 12, 242); D[d + 2] = clamp(bb * s, 12, 236); D[d + 3] = 255;
      }
      c.putImageData(im, 0, 0); return S;
    });
  }
  /* 畫一隻三葉蟲：(x,y)＝身體中心貼地的位置，len＝體長（像素）
     o＝{ kind, to, k（kind 慢慢變成 to 的程度）, yaw, pitch, soft（腳和觸角剩多少 0～1）, walk（腳在動 0～1）, t, shadow（影子 0～1） } */
  function trilobite(c, x, y, len, o) {
    o = o || {}; const yaw = o.yaw === undefined ? 0.3 : o.yaw, pitch = o.pitch || 0.9, P = triProj(yaw, pitch), kind = o.kind || 'live', soft = o.soft === undefined ? 0 : o.soft, walk = o.walk || 0, t = o.t || 0, q = len / TRIL * TRIM, a0 = c.globalAlpha;
    const pic = k => { const S = trilobitePic(k, yaw, pitch), w = q * 2 * 1.5; return w < S.width * 0.6 ? shrink(['tri', k, yaw, pitch].join(), S, Math.max(40, Math.ceil(w / 40) * 40)) : S; };
    if (o.shadow) { const sh = cached(['triSh', yaw, pitch].join(), () => { const m = shrink(['triM', yaw, pitch].join(), trilobitePic('stone', yaw, pitch), 100), s = canvas(100, 100), g = s.getContext('2d'); for (let i = 0; i < 24; i++) { const a = i * 2.4, q = Math.sqrt(i / 24) * 5; g.globalAlpha = 0.09; g.drawImage(m, Math.cos(a) * q, Math.sin(a) * q); } g.globalAlpha = 1; g.globalCompositeOperation = 'source-in'; g.fillStyle = '#1c1712'; g.fillRect(0, 0, 100, 100); return s; });
      c.globalAlpha = a0 * o.shadow * 0.3; for (const [dx, dy, k] of [[0.03, 0.05, 0.99], [0.045, 0.045, 0.98], [0.02, 0.035, 1.0], [0.03, 0.03, 0.98]]) c.drawImage(sh, x + (dx - 0) * len - q * k, y + dy * len - q * k, q * 2 * k, q * 2 * k); c.globalAlpha = a0; }
    if (soft > 0) { /* 每一節一對腳：一波一波往前划；觸角在頭的前面 */
      const at = (X, Y, Z) => { const p = P(X, Y, Z); return [x + p[0] * len, y + p[1] * len]; }, dead = 1 - soft; c.save(); c.globalAlpha = a0 * Math.min(1, soft * 1.5); c.lineCap = 'round'; c.lineJoin = 'round';
      if (dead > 0.05) c.setLineDash([len * 0.03 * (1.6 - dead), len * 0.035 * dead]);
      for (const [w, col] of [[0.0125, dead > 0.05 ? '#33261c' : '#4a3322'], [0.0068, dead > 0.05 ? '#5a4430' : '#a07a50']]) { c.strokeStyle = col;
        for (const sd of [-1, 1]) { for (let i = 0; i < 16; i++) { const v = i < 3 ? 0.17 + i * 0.045 : TB.a + (i - 2.5) * TB.ds, wv = Math.sin(t * 7 - i * 0.62 + (sd > 0 ? 0.4 : 0)), sw = wv * 0.026 * walk, up = Math.max(0, Math.cos(t * 7 - i * 0.62 + (sd > 0 ? 0.4 : 0))) * 0.018 * walk, W = triW(v), k = 1 - 0.3 * Math.abs(i - 6) / 10, X = 0.5 - v;
            const p0 = at(X, sd * W * 0.7, 0.03), p1 = at(X - 0.006 + sw * 0.4, sd * (W + 0.028 * k), 0.036 + up), p2 = at(X - 0.02 + sw, sd * (W + 0.082 * k), up), p3 = at(X - 0.012 + sw, sd * (W + 0.1 * k), up);
            c.lineWidth = Math.max(0.6, len * w); c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.lineTo(p2[0], p2[1]); c.stroke(); c.lineWidth = Math.max(0.5, len * w * 0.6); c.beginPath(); c.moveTo(p2[0], p2[1]); c.lineTo(p3[0], p3[1]); c.stroke(); }
          const sy = Math.sin(t * 1.7 + sd) * 0.03 * walk, A0 = [[0.45, 0.05, 0.03], [0.6, 0.075 + sy * 0.4, 0.075 * (0.35 + 0.65 * walk)], [0.76, 0.17 + sy, 0.05 * walk + 0.004], [0.86, 0.3 + sy * 1.6, 0.004]].map(p => at(p[0], sd * p[1], p[2]));
          for (let j = 0; j < 16; j++) { const f = b => { const n = 1 - b; return [0, 1].map(m => n * n * n * A0[0][m] + 3 * n * n * b * A0[1][m] + 3 * n * b * b * A0[2][m] + b * b * b * A0[3][m]); }, a = f(j / 16), b = f((j + 1) / 16); c.lineWidth = Math.max(0.5, len * w * (1.05 - j * 0.05)); c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke(); } } }
      c.restore(); }
    const k = o.to ? clamp(o.k || 0, 0, 1) : 0; if (k < 1) c.drawImage(pic(kind), x - q, y - q, q * 2, q * 2); if (k > 0) { c.globalAlpha = a0 * k; c.drawImage(pic(o.to), x - q, y - q, q * 2, q * 2); c.globalAlpha = a0; }
  }
  /* 菊石：對數螺旋、一圈一圈的橫肋；kind＝live／stone；殼口在左邊。回傳 240×240 的圖（半徑 110） */
  function ammonitePic(kind) {
    return cached('ammo' + kind, () => {
      const n = 240, R0 = 110, B = 0.098, S = canvas(n, n), c = S.getContext('2d'), im = c.createImageData(n, n), H = new Float32Array(n * n).fill(-1), T = new Float32Array(n * n), TP = 6.28318, E = Math.exp(-B * TP);
      for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const dx = x - 120, dy = y - 120, r = Math.hypot(dx, dy); let ph = Math.atan2(-dy, dx) + Math.PI + 0.35; ph = ((ph % TP) + TP) % TP; /* 殼口在左邊偏下 */
        let o = R0 * Math.exp(-B * ph), th = ph; if (r > o) continue; while (o * E > r && o > 5) { o *= E; th += TP; }
        const q = clamp((o - r) / (o * (1 - E)), 0, 1), rib = 0.5 + 0.5 * Math.sin(th * 24 + (q - 0.5) * (q - 0.5) * 5); H[y * n + x] = o * 0.36 * Math.pow(Math.max(0, 1 - Math.pow(2 * q - 1, 2)), 0.5) + rib * o * 0.034 * (1 - Math.pow(2 * q - 1, 6)) + 4; T[y * n + x] = th * 13 + q * 1.3; }
      for (let y = 1; y < n - 1; y++) for (let x = 1; x < n - 1; x++) { const k = y * n + x; if (H[k] < 0) continue; const h = H[k], f = q => H[q] < 0 ? h - 3 : H[q], a = clamp((f(k + 1) - f(k - 1)) / 2, -2.4, 2.4), b = clamp((f(k + n) - f(k - n)) / 2, -2.4, 2.4), df = Math.max(0, (a * 0.5 + b * 0.55 + 0.68) / Math.sqrt(1 + a * a + b * b)), m = noise(x, y, 14, 14, n, n, 71), st = smooth(-0.1, 0.35, Math.sin(T[k] * 0.38 + m * 2) + m), g = RT[(x * 17 + y * 911) & 65535] - 0.5;
        const C = kind === 'live' ? [lerp(228, 160, st), lerp(206, 92, st), lerp(168, 56, st)] : [122 + m * 46, 98 + m * 40, 72 + m * 30], s = (0.36 + 0.82 * df) * (1 + g * (kind === 'live' ? 0.07 : 0.17)); for (let j = 0; j < 3; j++) im.data[k * 4 + j] = clamp(C[j] * s, 16, 244); im.data[k * 4 + 3] = 255; }
      c.putImageData(im, 0, 0); return S;
    });
  }
  /* (x,y)＝殼的中心、r＝半徑；o＝{ kind, to, k, arms（觸手 0～1）, t, a（轉的角度） } */
  function ammonite(c, x, y, r, o) {
    o = o || {}; const a0 = c.globalAlpha; c.save(); c.translate(x, y); c.rotate(o.a || 0);
    if (o.arms > 0) { const t = o.t || 0; c.save(); c.globalAlpha = a0 * o.arms; c.lineCap = 'round'; const bx = -r * 0.84, by = r * 0.42;
      for (let i = 0; i < 9; i++) { const u = i / 8 - 0.5, w = Math.sin(t * 3.2 + i * 0.9) * r * 0.09; c.strokeStyle = i % 2 ? '#b8775c' : '#d49a78'; for (let j = 0; j < 4; j++) { c.lineWidth = r * 0.115 * (1 - j * 0.2); const f = b => [bx - r * 0.95 * b, by + u * r * 0.42 + (u * 0.7 + 0.28) * r * b * b + w * b]; const p = f(j / 4), q = f((j + 1) / 4); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); } }
      c.fillStyle = '#c98b6b'; c.beginPath(); c.ellipse(bx + r * 0.04, by, r * 0.34, r * 0.3, 0.5, 0, 6.3); c.fill(); c.fillStyle = '#efe0bd'; c.beginPath(); c.arc(bx - r * 0.06, by - r * 0.04, r * 0.115, 0, 6.3); c.fill(); c.fillStyle = '#1f1a18'; c.beginPath(); c.arc(bx - r * 0.07, by - r * 0.04, r * 0.065, 0, 6.3); c.fill(); c.restore(); }
    const pic = k => { const S = ammonitePic(k); return r < 45 ? shrink('ammo' + k, S, Math.ceil(r * 240 / 110 * 1.6)) : S; }, q = r * 120 / 110, k = o.to ? clamp(o.k || 0, 0, 1) : 0; if (k < 1) c.drawImage(pic(o.kind || 'live'), -q, -q, q * 2, q * 2); if (k > 0) { c.globalAlpha = a0 * k; c.drawImage(pic(o.to), -q, -q, q * 2, q * 2); } c.restore();
  }
  /* 用一節一節的圓錐柱組成的立體動物：B＝[[x0,y0,r0,x1,y1,r1,前後 z,顏色]…]，(0,0)＝腳底中央，單位＝畫面像素
     o＝{ x0, y0, w, h 範圍, sc 放大倍數, fur 毛的長度 }；回傳 { cv, x0, y0, w, h } */
  function creature(key, B, o) {
    return cached('cre' + key, () => {
      const K = o.sc || 3, w = Math.ceil(o.w * K), h = Math.ceil(o.h * K), Hh = new Float32Array(w * h).fill(-99), C = new Int16Array(w * h), S = canvas(w, h), c = S.getContext('2d'), im = c.createImageData(w, h);
      B.forEach(([x0, y0, r0, x1, y1, r1, z], n) => { const X0 = (x0 - o.x0) * K, Y0 = (y0 - o.y0) * K, X1 = (x1 - o.x0) * K, Y1 = (y1 - o.y0) * K, R0 = r0 * K, R1 = r1 * K, m = Math.max(R0, R1), dx = X1 - X0, dy = Y1 - Y0, L2 = dx * dx + dy * dy || 1;
        for (let y = Math.max(0, Math.floor(Math.min(Y0, Y1) - m)); y < Math.min(h, Math.max(Y0, Y1) + m); y++) for (let x = Math.max(0, Math.floor(Math.min(X0, X1) - m)); x < Math.min(w, Math.max(X0, X1) + m); x++) { const u = clamp(((x - X0) * dx + (y - Y0) * dy) / L2, 0, 1), d2 = Math.pow(x - X0 - u * dx, 2) + Math.pow(y - Y0 - u * dy, 2), r = lerp(R0, R1, u); if (d2 >= r * r) continue; const v = (z || 0) * K + Math.sqrt(r * r - d2) * 0.8, k = y * w + x; if (v > Hh[k]) { Hh[k] = v; C[k] = n; } } });
      let F = Hh; for (let p = 0; p < (o.soft || 5); p++) { const G = new Float32Array(F); for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; if (F[k] < -90) continue; let s = F[k] * 2, q = 2; for (const j of [k - 1, k + 1, k - w, k + w]) if (Math.abs(F[j] - F[k]) < 4.5 * K) { s += F[j]; q++; } G[k] = s / q; } F = G; }
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; if (F[k] < -90) continue; const f = q => F[q] < -90 ? F[k] - 2 : F[q], a = clamp((f(k + 1) - f(k - 1)) / 2, -2.5, 2.5), b = clamp((f(k + w) - f(k - w)) / 2, -2.5, 2.5), df = Math.max(0, (a * 0.42 + b * 0.62 + 0.66) / Math.sqrt(1 + a * a + b * b));
        const [R, G, Bb] = rgb(B[C[k]][7]), fu = o.fur ? noise(x + y * 0.15, y, 2.2, 14, 960, 960, 77) * 0.75 + noise(x, y, 9, 26, 960, 960, 79) * 0.3 : noise(x, y, 3, 2.4, 960, 960, 77) * 0.2 + noise(x, y, 16, 11, 960, 960, 79) * 0.32, up = o.fur ? 0 : smooth(-0.6, 0.9, b) * 0.1, s = (0.32 + 0.86 * df + up * 0.3) * (1 + fu) * (B[C[k]][6] < -2 ? 0.72 : 1);
        im.data[k * 4] = clamp(R * s, 14, 240); im.data[k * 4 + 1] = clamp(G * s, 12, 236); im.data[k * 4 + 2] = clamp(Bb * s, 10, 230); im.data[k * 4 + 3] = 255; }
      c.putImageData(im, 0, 0); if (o.after) { c.scale(K, K); c.translate(-o.x0, -o.y0); o.after(c); } return { cv: S, x0: o.x0, y0: o.y0, w: o.w, h: o.h };
    });
  }
  window.ES3Art = { COL, clamp, lerp, smooth, hash, tone, canvas, cached, noise, rock, pattern, shell, strata, warp, path, sky, hills, water, sea, seaLive, sediment, topFace, land, label, force, caustics, shrink, trilobitePic, trilobite, ammonitePic, ammonite, creature };
})();
