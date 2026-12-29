/* earth_landforms_2｜實驗台 sg「搖方糖」實景畫面（只換畫圖；流程、次數、計時沿用頁面的 n／shk／loupe／seen）。
   方糖和石頭是載入時算好的立體小圖（光線步進）；搖的時候罐子裡有真的碰撞，磨下來的體積＝罐底糖粉的體積。
   比完之後，罐子和放大的方糖縮到上半部，下半部是同一條河的上、中、下游，一欄對一欄。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.sg || typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash } = W5, TAU = Math.PI * 2, C = W5.COL, CYAN = '#7fe3ff';
  const L_ = (zh, en) => tr(zh, en);
  const X = [160, 480, 800], B = 462, R = 110, RY = 26, JH = 296, S0 = 60, LR = 104, LY = 122;   /* 罐心、罐底、半徑、罐高、方糖邊長、放大鏡 */
  const poly = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.closePath(); };
  const line = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); };
  const ell = (c, x, y, a, b, s, e, ccw) => c.ellipse(x, y, Math.max(0, a), Math.max(0, b), 0, s || 0, e === undefined ? TAU : e, !!ccw);
  const grad = (c, a, b, st, h) => { const g = h ? c.createLinearGradient(a, 0, b, 0) : c.createLinearGradient(0, a, 0, b); st.forEach(([p, q]) => g.addColorStop(p, q)); return g; };
  const fit = (c, s, z, m) => { while (z > 22 && W5.tw(c, s, z) > m) z--; return z; };
  const T = (c, s, x, y, col, z, m, al) => W5.label(c, s, x, y, col, fit(c, s, z, m || 900), al);
  const pill = (c, s, x, y, col, z, m, al) => W5.pill(c, s, x, y, col, fit(c, s, z, (m || 900) - 28), al);
  const fade = (c, a, f) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp01(a); f(); c.restore(); };
  const layer = (w, h, f) => { const m = document.createElement('canvas'); m.width = w * 2; m.height = h * 2; const g = m.getContext('2d'); g.scale(2, 2); f(g); return (c, x, y) => c.drawImage(m, x || 0, y || 0, w, h); };

  /* ═══ 立體小圖：map(x,y,z)＝到表面的距離；col(點, 法線) → 顏色 ═══ */
  const EXT = 0.92, SP = 0.27, CP = Math.sqrt(1 - SP * SP), LG = [-0.52, 0.72, 0.46];
  function solid(N, yaw, map, col) {
    const m = document.createElement('canvas'); m.width = m.height = N; const g = m.getContext('2d'), im = g.createImageData(N, N), D = im.data, px = 2 * EXT / N, cy = Math.cos(yaw), sy = Math.sin(yaw), e = 0.012;
    const f = (x, y, z) => map(x * cy + z * sy, y, z * cy - x * sy);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const u = (i + 0.5) * px - EXT, v = EXT - (j + 0.5) * px; if (u * u + v * v > 0.82) continue;
      let s = 0.95, hit = 0, md = 9, ms = 0;
      for (let k = 0; k < 26 && s > -0.95; k++) { const d = f(u, v * CP + s * SP, -v * SP + s * CP); if (d < md) { md = d; ms = s; } if (d < 0.004) { hit = 1; break; } s -= Math.max(d, 0.006); }
      if (!hit) { if (md > px) continue; s = ms; }
      const x = u, y = v * CP + s * SP, z = -v * SP + s * CP, a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e);
      let nx = a - b - c + d, ny = -a - b + c + d, nz = -a + b - c + d; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
      const q = col(x * cy + z * sy, y, z * cy - x * sy, nx, ny, nz, Math.max(0, nx * LG[0] + ny * LG[1] + nz * LG[2])), o = (j * N + i) * 4;
      D[o] = q[0]; D[o + 1] = q[1]; D[o + 2] = q[2]; D[o + 3] = hit ? 255 : 255 * (1 - md / px);
    }
    g.putImageData(im, 0, 0); return m;
  }
  const h3 = (x, y, z, k) => hash(Math.floor(x * k) * 1.7 + Math.floor(y * k) * 13.3 + Math.floor(z * k) * 41.9);
  /* 方糖：邊長 1、圓角 r；越磨越圓，表面留下細小的糖粒 */
  const rad = n => 0.035 + 0.40 * sgRound(n);
  const sugar = (N, n, yaw, k) => { const r = rad(n), q = 0.5 - r, w = sgRound(n);
    return solid(N, yaw, (x, y, z) => { const a = Math.abs(x) - q, b = Math.abs(y) - q, c = Math.abs(z) - q, A = a > 0 ? a : 0, E = b > 0 ? b : 0, F = c > 0 ? c : 0, m = Math.max(a, b, c); return Math.sqrt(A * A + E * E + F * F) + (m < 0 ? m : 0) - r + 0.018 * w * Math.sin(x * 9 + k) * Math.sin(z * 8 + y * 7 + k * 2); },
      (x, y, z, nx, ny, nz, l) => { const g = h3(x + 3, y + 3, z + 3, 22), s = 0.66 + 0.4 * l + 0.05 * ny + (g - 0.5) * 0.09 + (g > 0.94 ? 0.08 : 0) - 0.07 * clamp01(-y); return [258 * s, 252 * s, 236 * s + 6 * (1 - l)]; }); };
  const LV = [0, 12, 30, 60, 100, 150, 200, 250, 300], YAW = [0.5, -0.42, 0.72, 0.3, -0.62, 0.9];
  const CUBE = LV.map(n => YAW.map((y, k) => sugar(100, n, y, k))), BIG = [0, 100, 300].map(n => sugar(230, n, 0.55, 2));
  const lvl = n => { let b = 0; LV.forEach((v, i) => { if (Math.abs(v - n) < Math.abs(LV[b] - n)) b = i; }); return b; };
  /* 石頭：14 個平面切出來的多面體；磨圓＝改用平滑的疊加 */
  function stone(N, k, wear) {
    const P = []; for (let i = 0; i < 14; i++) { const y = 1 - (i + 0.5) / 7, a = i * 2.4 + hash(k + i) * 0.9, r = Math.sqrt(1 - y * y), h = 1 / ((0.5 + 0.2 * hash(k * 3 + i)) * (wear > 1 ? 1.12 : 1)); P.push([Math.cos(a) * r * h, y * h * 1.3, Math.sin(a) * r * h]); }
    const t = [[168, 166, 160], [150, 142, 130], [140, 148, 154], [182, 170, 150], [126, 128, 130]][k % 5];
    return solid(N, hash(k + 9) * 6, (x, y, z) => { let s = 0; for (let i = 0; i < 14; i++) { const p = P[i], d = x * p[0] + y * p[1] + z * p[2]; if (d <= 0) continue; if (!wear) { if (d > s) s = d; } else { const d2 = d * d, d4 = d2 * d2; s += wear > 1 ? d4 : d4 * d4 * d4; } } if (wear) s = wear > 1 ? Math.sqrt(Math.sqrt(s)) * 0.86 : Math.pow(s, 1 / 12); return (s - 1) * 0.42; },
      (x, y, z, nx, ny, nz, l) => { const g = h3(x + 3, y + 3, z + 3, 26), v = Math.sin(y * 13 + x * 5 + k) > 0.93 ? 0.1 : 0, s = (wear > 1 ? 0.62 : 0.4) + 0.78 * l + 0.1 * ny + (g - 0.5) * (wear > 1 ? 0.07 : 0.16) + v - 0.16 * clamp01(-y * 1.6); return [t[0] * s, t[1] * s, t[2] * s]; });
  }
  const STONE = [0, 1, 2].map(w => [0, 1, 2, 3, 4].map(k => stone(w > 1 ? 72 : 116, k + 5 + w * 5, w)));

  /* 磨掉的體積 → 糖粉高度 */
  const size = n => S0 * sgSize(n), vol = n => { const s = size(n), r = rad(n) * s, a = s - 2 * r; return a * a * a + 6 * a * a * r + 3 * Math.PI * a * r * r + 4 / 3 * Math.PI * r * r * r; }, V0 = vol(0);
  const powder = n => 6 * (V0 - vol(n)) / (Math.PI * R * R);

  /* ═══ 桌面、罐子（靜態） ═══ */
  const room = layer(960, 540, g => {
    g.fillStyle = grad(g, 0, 400, [[0, '#10271f'], [1, '#1e4135']]); g.fillRect(0, 0, 960, 540);
    g.fillStyle = grad(g, 396, 540, [[0, '#5a402a'], [0.45, '#6d4e33'], [1, '#46311f']]); g.fillRect(0, 396, 960, 144); g.fillStyle = 'rgba(255,226,180,0.25)'; g.fillRect(0, 396, 960, 2);
    for (let i = 0; i < 70; i++) { const y = 400 + 140 * Math.pow(hash(i), 1.1), x = hash(i + 50) * 960, w = 90 + hash(i + 90) * 280; g.strokeStyle = `rgba(32,20,11,${0.12 + 0.15 * hash(i + 7)})`; g.lineWidth = 1 + hash(i + 3); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y + 4 * (hash(i + 5) - 0.5), x + w / 2, y); g.stroke(); }
  });
  const JW = 264, JT = 354, OX = JW / 2, OY = 322;                                     /* 罐子圖層；(OX,OY)＝罐底中心 */
  const body = g => { g.beginPath(); g.moveTo(-R, -JH); g.lineTo(-R, -4); ell(g, 0, 0, R, RY, Math.PI, 0, true); g.lineTo(R, -JH); };
  const jarBack = layer(JW, JT, g => { g.translate(OX, OY);
    body(g); g.closePath(); g.fillStyle = grad(g, -R, R, [[0, 'rgba(190,228,236,0.26)'], [0.18, 'rgba(150,200,212,0.10)'], [0.8, 'rgba(150,200,212,0.10)'], [1, 'rgba(190,228,236,0.26)']], 1); g.fill();
    g.beginPath(); ell(g, 0, 0, R - 3, RY - 2); g.fillStyle = 'rgba(210,238,244,0.20)'; g.fill(); g.strokeStyle = 'rgba(224,244,250,0.45)'; g.lineWidth = 1.6; g.stroke(); });
  const jarFront = layer(JW, JT, g => { g.translate(OX, OY);
    g.lineJoin = 'round'; body(g); g.strokeStyle = 'rgba(228,246,252,0.9)'; g.lineWidth = 4; g.stroke();
    g.save(); body(g); g.closePath(); g.clip(); g.fillStyle = 'rgba(255,255,255,0.20)'; W5.rr(g, -R + 14, -JH + 40, 13, JH - 66, 6); g.fill(); g.fillStyle = 'rgba(255,255,255,0.10)'; W5.rr(g, -R + 34, -JH + 40, 5, JH - 80, 2); g.fill(); W5.rr(g, R - 24, -JH + 50, 8, JH - 76, 4); g.fill(); g.restore();
    /* 旋蓋 */
    const t = -JH - 16, b = -JH + 26, w = R + 6; g.beginPath(); g.moveTo(-w, t); g.lineTo(-w, b); ell(g, 0, b, w, 21, Math.PI, 0, true); g.lineTo(w, t); g.closePath();
    g.fillStyle = grad(g, -w, w, [[0, '#1f5386'], [0.25, '#6fb0ea'], [0.5, '#3f82c4'], [1, '#17426d']], 1); g.fill(); g.save(); g.clip(); for (let i = -22; i <= 22; i++) { const x = Math.sin(i / 22 * 1.5) * w, y = 21 * Math.cos(i / 22 * 1.5); g.strokeStyle = 'rgba(12,36,62,0.45)'; g.lineWidth = 2; line(g, [[x, t + y + 5], [x, b + y - 4]]); } g.restore();
    g.beginPath(); ell(g, 0, t, w, 21 * 0.62); g.fillStyle = grad(g, t - 13, t + 13, [[0, '#8cc4f2'], [1, '#4f94d6']]); g.fill(); g.strokeStyle = 'rgba(214,236,255,0.7)'; g.lineWidth = 2; g.stroke(); });
  /* 糖粉的顆粒 */
  const grain = layer(240, 120, g => { for (let i = 0; i < 1500; i++) { g.fillStyle = hash(i) < 0.5 ? 'rgba(150,140,116,0.42)' : 'rgba(255,255,255,0.9)'; g.fillRect(hash(i + 0.3) * 240, hash(i + 0.6) * 120, 1.4, 1.4); } });
  function pile(c, h, x, y, r, ry) {
    if (h < 0.4) return; const a = clamp01(h / 3), m = Math.min(5, h * 0.3), side = () => { c.beginPath(); c.moveTo(x - r, y - h); ell(c, x, y, r, ry, Math.PI, 0, true); c.lineTo(x + r, y - h); ell(c, x, y - h, r, ry + m, 0, Math.PI, true); c.closePath(); };
    fade(c, a, () => { side(); c.fillStyle = grad(c, x - r, x + r, [[0, '#ddd5c0'], [0.3, '#fbf6e8'], [0.65, '#f1ead8'], [1, '#c4baa2']], 1); c.fill(); c.save(); c.clip(); grain(c, x - 120, y - h - 32); c.restore();
      c.beginPath(); ell(c, x, y - h, r - 1, ry + m); c.fillStyle = 'rgba(255,253,244,0.5)'; c.fill(); });
  }

  /* ═══ 罐子裡的方糖：靜止時的位置 rest（x、前後 z、第幾層）；搖的時候算碰撞 ═══ */
  const REST = [[-54, -30, 0], [54, -30, 0], [0, -34, 0], [2, 0, 1], [-31, 36, 0], [35, 34, 0]];
  const mk = () => ({ e: 0, w: 0, p: REST.map(r => ({ x: r[0], y: -30 + r[1] * RY / R, vx: 0, vy: 0, a: 0, va: 0 })), chip: [] }), SIM = [mk(), mk(), mk()];
  function step(S, n, t, dt, on) {
    S.e = clamp01(S.e + (on ? 4 : -2.6) * dt); if (S.e <= 0) { S.chip.length = 0; return; }
    const s = size(n), r = s * 0.6, ph = powder(n), K = 4, h = dt / K, top = -JH + 34 + r, bot = -ph - r + 14, w = R - s * 0.72;
    for (let k = 0; k < K; k++) {
      const q = t + k * h, ax = on ? 2600 * Math.sin(q * 17) : 0, ay = on ? 7600 * Math.sin(q * 25) : 0;
      S.p.forEach((o, i) => { o.vx = Math.max(-560, Math.min(560, o.vx + (ax * (0.7 + 0.6 * hash(i)) - o.vx * 1.4) * h)); o.vy = Math.max(-760, Math.min(760, o.vy + (ay * (0.7 + 0.6 * hash(i + 9)) + 900 - o.vy) * h)); o.x += o.vx * h; o.y += o.vy * h; o.a += o.va * h; o.va *= 1 - 0.8 * h;
        if (o.x < -w) { o.x = -w; o.vx = Math.abs(o.vx) * 0.6; o.va = o.vy / 40; } if (o.x > w) { o.x = w; o.vx = -Math.abs(o.vx) * 0.6; o.va = -o.vy / 40; } if (o.y > bot) { o.y = bot; o.vy = -Math.abs(o.vy) * 0.5; } if (o.y < top) { o.y = top; o.vy = Math.abs(o.vy) * 0.5; } });
      for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) { const a = S.p[i], b = S.p[j], dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy) || 1, m = r * 1.8; if (d >= m) continue;
        const nx = dx / d, ny = dy / d, g = (m - d) / 2, v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; a.x += nx * g; a.y += ny * g; b.x -= nx * g; b.y -= ny * g;
        if (v < 0) { const J = -v * 0.85; a.vx += J * nx; a.vy += J * ny; b.vx -= J * nx; b.vy -= J * ny; const tq = (a.vx - b.vx) * -ny + (a.vy - b.vy) * nx; a.va = tq / 45; b.va = tq / 45;
          if (on && v < -130 && S.chip.length < 90) for (let z = 0; z < 5; z++) { const an = TAU * hash(t * 91 + z + i * 7), sp = 60 + 130 * hash(t * 53 + z * 3 + j); S.chip.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, l: 0.55, r: 1.4 + 2 * hash(t * 17 + z) }); } } }
    }
    S.chip.forEach(o => { o.l -= dt; o.vy += 500 * dt; o.x = Math.max(-R + 6, Math.min(R - 6, o.x + o.vx * dt)); o.y = Math.min(-ph, Math.max(-JH + 36, o.y + o.vy * dt)); }); S.chip = S.chip.filter(o => o.l > 0);
  }
  function jar(c, t, L, i, x, y, k) {
    const S = SIM[i], n = L.n[i], e = ease(S.e), s = size(n), ph = powder(n), im = CUBE[lvl(n)], mv = L.shk === i ? e : 0, f = sgSize(n);
    const dy = -e * 13 + mv * Math.sin(t * 25) * 9, dx = mv * Math.sin(t * 17) * 5, a = mv * Math.sin(t * 25 + 1.2) * 0.045;
    c.save(); c.translate(x, y); c.scale(k, k);
    c.fillStyle = 'rgba(18,11,6,0.45)'; c.beginPath(); ell(c, 6, 4, R + 12 - e * 6, RY + 3); c.fill();
    c.translate(dx, dy); c.rotate(a); jarBack(c, -OX, -OY);
    pile(c, ph * (1 - 0.35 * mv), 0, 0, R - 3, RY - 2);
    /* 靜止在罐底（還沒變小的時候排成兩排＋上面一顆） */
    const g = lerp(1, f, 0.55), q = S.p.map((o, j) => { const r = REST[j], z = r[1] * g, X0 = r[0] * g, Y0 = -ph + z * RY / R + 3 - s * CP / 2 - r[2] * s * (0.98 - 0.12 * sgRound(n)); const aa = o.a - Math.round(o.a / TAU) * TAU; return { x: lerp(X0, o.x, e), y: lerp(Y0, o.y, e), a: aa * e, z, j, t: r[2] }; });
    q.forEach(o => { if (o.t) return; fade(c, 1 - e, () => { c.fillStyle = 'rgba(70,60,40,0.30)'; c.beginPath(); ell(c, o.x + 5, o.y + s * CP / 2 - 1, s * 0.58, s * 0.17); c.fill(); }); });
    const wd = s * 2 * EXT; q.sort((u, v) => u.t - v.t || u.z - v.z).forEach(o => { c.save(); c.translate(o.x, o.y); c.rotate(o.a); c.drawImage(im[o.j], -wd / 2, -wd / 2, wd, wd); c.restore(); });
    /* 碰撞時掉下來的碎屑、揚起的糖粉 */
    S.chip.forEach(o => { c.fillStyle = `rgba(255,252,238,${clamp01(o.l * 3)})`; c.fillRect(o.x - o.r / 2, o.y - o.r / 2, o.r, o.r); });
    if (mv > 0) { const d = clamp01(n / 160); fade(c, mv * d, () => { c.fillStyle = 'rgba(250,246,232,0.13)'; c.beginPath(); c.rect(-R + 4, -JH + 30, 2 * R - 8, JH - 30); c.fill(); c.fillStyle = 'rgba(255,252,240,0.75)'; for (let j = 0; j < 90; j++) { const v = 0.5 + hash(j + 7); c.fillRect(Math.sin(t * v * 5 + j) * (R - 10), -JH + 40 + (0.5 + 0.5 * Math.sin(t * v * 7 + j * 2.3)) * (JH - 60), 1.8, 1.8); } }); }
    else if (n > 0) { c.fillStyle = 'rgba(255,252,240,0.5)'; for (let j = 0; j < 60 * n / 300; j++) c.fillRect((hash(j + 3) * 2 - 1) * (R - 8), -ph - 10 - 150 * Math.pow(hash(j + 33), 2), 1.6, 1.6); }   /* 沾在罐壁上的粉 */
    jarFront(c, -OX, -OY);
    if (mv > 0.3) { c.strokeStyle = `rgba(255,224,102,${0.8 * mv})`; c.lineWidth = 4; c.lineCap = 'round'; [-1, 1].forEach(d => { [-210, -110].forEach(v => { c.beginPath(); c.moveTo(d * (R + 13), v - 22); c.quadraticCurveTo(d * (R + 24), v, d * (R + 13), v + 22); c.stroke(); }); }); }
    c.restore();
  }

  /* ═══ 放大鏡：各拿一顆出來比（黃虛線＝原來的大小） ═══ */
  const K = 104, ghost = (() => { const cy = Math.cos(0.55), sy = Math.sin(0.55), P = (x, y, z) => { const a = x * cy - z * sy, b = z * cy + x * sy; return [a, -(y * CP - b * SP)]; }, h = 0.5;
    const q = [[-h, h, -h], [h, h, -h], [h, h, h], [h, -h, h], [-h, -h, h], [-h, -h, -h]].map(p => P(...p)), all = []; [-h, h].forEach(x => [-h, h].forEach(y => [-h, h].forEach(z => all.push(P(x, y, z)))));
    /* 外輪廓（凸包） */
    all.sort((a, b) => a[0] - b[0] || a[1] - b[1]); const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = A => { const H = []; A.forEach(p => { while (H.length > 1 && cr(H[H.length - 2], H[H.length - 1], p) <= 0) H.pop(); H.push(p); }); H.pop(); return H; }; return half(all).concat(half(all.slice().reverse())); })();
  function lens(c, L, i, x, y, r, a, tgt) {
    if (a <= 0.01) return; const n = L.n[i], b = n >= 200 ? 2 : n >= 50 ? 1 : 0;
    c.save(); c.globalAlpha *= a;
    if (tgt > 0.01) fade(c, tgt, () => { c.fillStyle = 'rgba(255,240,190,0.16)'; const N = Math.round(n), S1 = size(N), v = B - powder(N) - S1 * CP * 0.5 - S1 * (0.98 - 0.12 * sgRound(N)) + 3; poly(c, [[x - r * 0.93, y + r * 0.37], [x - 32, v], [x + 32, v], [x + r * 0.93, y + r * 0.37]]); c.fill(); c.strokeStyle = C.yellow; c.lineWidth = 3; c.beginPath(); c.arc(x, v, 38, 0, TAU); c.stroke(); });
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.translate(x, y); c.scale(r / LR, r / LR);
    c.fillStyle = grad(c, -LR, 40, [[0, '#17362c'], [1, '#2c5a4a']]); c.fillRect(-LR, -LR, 2 * LR, 2 * LR); c.fillStyle = grad(c, 26, LR, [[0, '#45705f'], [1, '#2a4d40']]); c.fillRect(-LR, 30, 2 * LR, LR);
    const s = K * sgSize(n), fy = 56, cy = fy - s * CP / 2;                                    /* 站在同一個底面上 */
    if (b) { c.fillStyle = '#f3ecda'; c.beginPath(); ell(c, 0, fy + 12, b > 1 ? 100 : 74, b > 1 ? 26 : 15); c.fill(); c.save(); c.clip(); grain(c, -120, 10); c.restore(); }
    c.fillStyle = 'rgba(20,24,16,0.35)'; c.beginPath(); ell(c, 9, fy + 2, s * 0.62, s * 0.18); c.fill();
    c.drawImage(BIG[b], -s * EXT, cy - s * EXT, s * 2 * EXT, s * 2 * EXT);
    if (b) { c.strokeStyle = C.yellow; c.lineWidth = 2.6; c.setLineDash([8, 7]); poly(c, ghost.map(p => [p[0] * K, fy - K * CP / 2 + p[1] * K])); c.stroke(); c.setLineDash([]); }
    c.restore();
    c.strokeStyle = '#2c3b36'; c.lineWidth = 9; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = C.white; c.lineWidth = 4.5; c.stroke(); c.restore();
  }

  /* ═══ 同一條河：上游（山谷）→ 中游 → 下游（平原、出海口） ═══ */
  const RH = 276, bank = x => 126 + 10 * Math.sin(x / 150 + 1) + 5 * Math.sin(x / 47), farB = x => 96 - 14 * ease(x / 900) + 3 * Math.sin(x / 60);
  const river = layer(960, RH, g => {
    const curve = (f, a, b, st) => { const p = []; for (let x = a; x <= b; x += st || 8) p.push([x, f(x)]); return p; };
    g.fillStyle = grad(g, 0, 90, [[0, '#6fb3d8'], [1, '#d8edf0']]); g.fillRect(0, 0, 960, RH);
    /* 遠山、丘陵、平原 */
    const ridge = (f, col, a, b) => { g.fillStyle = col; poly(g, [[a, 110], ...curve(f, a, b, 6), [b, 110]]); g.fill(); };
    ridge(x => 48 + 0.05 * x - 20 * Math.abs(Math.sin(x / 62)) - 9 * Math.abs(Math.sin(x / 23 + 1)), '#8fb0b4', 0, 640);
    [[60, 6, 150], [205, 16, 140], [330, 38, 120]].forEach(([x, y, w], i) => { g.fillStyle = grad(g, y, 110, [[0, '#7d8b80'], [1, '#476552']]); poly(g, [[x - w, 112], [x - w * 0.42, lerp(y, 112, 0.45)], [x - w * 0.2, lerp(y, 112, 0.28)], [x, y], [x + w * 0.24, lerp(y, 112, 0.34)], [x + w * 0.5, lerp(y, 112, 0.5)], [x + w, 112]]); g.fill(); g.fillStyle = 'rgba(24,42,34,0.36)'; poly(g, [[x, y], [x + w * 0.24, lerp(y, 112, 0.34)], [x + w * 0.5, lerp(y, 112, 0.5)], [x + w, 112], [x + w * 0.1, 112], [x - w * 0.05, lerp(y, 112, 0.5)]]); g.fill(); });
    ridge(x => 92 - 26 * ease((x - 300) / 120) * (1 - ease((x - 480) / 260)) + 3 * Math.sin(x / 31), '#5f9160', 280, 780);
    g.fillStyle = grad(g, 76, 100, [[0, '#8fbf74'], [1, '#6fa45c']]); poly(g, [[0, 104], ...curve(x => 90 - 12 * ease((x - 520) / 260), 0, 960), [960, 104]]); g.fill();
    for (let i = 0; i < 46; i++) { const x = 20 + hash(i) * 760, y = 92 - 10 * ease((x - 520) / 260) + 6 * hash(i + 5), r = 5 + 5 * hash(i + 9); g.fillStyle = 'rgba(28,54,34,0.5)'; g.beginPath(); ell(g, x + 2, y + 1, r, 2); g.fill(); g.fillStyle = hash(i + 3) < 0.5 ? '#2f6a40' : '#3f7d48'; g.beginPath(); if (x < 340) { g.moveTo(x - r * 0.7, y); g.lineTo(x, y - r * 2.6); g.lineTo(x + r * 0.7, y); } else g.arc(x, y - r * 0.8, r, 0, TAU); g.fill(); }
    /* 河水 */
    g.fillStyle = grad(g, 0, 960, [[0, '#4fa6cc'], [0.5, '#3f93c0'], [1, '#6aa3ac']], 1); poly(g, [...curve(farB, 0, 960), [960, 170], [0, 170]]); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.18)'; poly(g, [...curve(farB, 0, 960), ...curve(x => farB(x) + 6, 0, 960).reverse()]); g.fill();
    /* 河岸：石礫 → 沙 */
    g.save(); poly(g, [...curve(bank, 0, 960), [960, RH], [0, RH]]); g.clip(); g.fillStyle = grad(g, 0, 960, [[0, '#665b4b'], [0.36, '#7d6f59'], [0.62, '#a08b67'], [1, '#d3b27a']], 1); g.fillRect(0, 100, 960, 200);
    for (let i = 0; i < 2600; i++) { const x = hash(i) * 960, y = 112 + hash(i + 0.5) * 168, q = hash(i + 7); g.fillStyle = q < 0.4 ? 'rgba(54,42,28,0.42)' : q < 0.75 ? 'rgba(246,226,184,0.45)' : 'rgba(150,146,136,0.6)'; g.beginPath(); const r = (x < 640 ? 1 + 2.4 * hash(i + 3) : 0.7 + 0.8 * hash(i + 3)); ell(g, x, y, r, r * 0.7); g.fill(); }
    g.fillStyle = 'rgba(40,60,66,0.35)'; poly(g, [...curve(bank, 0, 960), ...curve(x => bank(x) + 9, 0, 960).reverse()]); g.fill(); g.restore();
    /* 石頭：後面的先畫 */
    const Q = [], add = (a, b, nx, ny, y0, y1, s0, s1, w) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const k = (j * nx + i) * 3.7 + w * 91, z = w > 1 ? 1 : 0.4; if (w > 1 && hash(k + 6) < 0.16) continue; Q.push([a + (b - a) * (i + 0.5 * (j % 2) + 0.15 + z * hash(k)) / nx, y0 + (y1 - y0) * (j + (z - 0.05) * hash(k + 1)) / Math.max(1, ny - 1), lerp(s0, s1, hash(k + 2)), w, Math.floor(hash(k + 4) * 5)]); } };
    add(-6, 322, 4, 3, 132, 214, 66, 96, 0); add(318, 652, 8, 4, 138, 218, 34, 52, 1); add(655, 965, 10, 5, 146, 212, 13, 30, 2);
    Q.sort((a, b) => a[1] - b[1]).forEach(([x, y, s, w, k]) => { g.fillStyle = 'rgba(34,24,14,0.42)'; g.beginPath(); ell(g, x + s * 0.1, y + s * 0.24, s * 0.56, s * 0.2); g.fill(); const d = s * 1.42; g.drawImage(STONE[w][k], x - d / 2, y - d / 2, d, d); });
    g.fillStyle = grad(g, 214, RH, [[0, 'rgba(13,32,26,0)'], [0.45, 'rgba(13,32,26,0.72)'], [1, 'rgba(13,32,26,0.92)']]); g.fillRect(0, 214, 960, 62);
    g.fillStyle = 'rgba(246,243,234,0.8)'; g.fillRect(0, 0, 960, 3);
  });
  function water(c, t) {                                                              /* 水紋：上游急、下游緩 */
    c.lineCap = 'round'; for (let i = 0; i < 44; i++) { const p = (t * 0.05 + hash(i + 11)) % 1, x = 960 * (1 - Math.pow(1 - p, 1.7)), v = 0.15 + 0.7 * hash(i + 31), y = lerp(farB(x) + 4, bank(x) - 5, v), w = lerp(26, 9, x / 960); c.strokeStyle = `rgba(244,252,255,${lerp(0.95, 0.4, x / 960) * Math.min(1, p * 9, (1 - p) * 9)})`; c.lineWidth = lerp(2.6, 1.6, x / 960); c.beginPath(); c.moveTo(x - w, y); c.quadraticCurveTo(x, y - lerp(5, 1.5, x / 960), x + w, y); c.stroke(); }
  }

  /* ═══ 組合 ═══ */
  let riv = 0;
  function draw(c, t, dt, L) {
    const done = !!L.seen.cmp, want = !!(L.cur && L.cur.n === 'cmp');
    L.loupe = clamp01(L.loupe + (want || done ? 2.5 : -2.5) * dt); riv = done ? clamp01(riv + dt / 1.3) : 0;
    const v = ease(riv), k = lerp(1, 0.5, v), y0 = lerp(B, 238, v), lp = L.loupe, hide = 1 - clamp01(lp * 1.8);
    for (let i = 0; i < 3; i++) step(SIM[i], L.n[i], t, dt, L.shk === i);
    c.save(); c.fillStyle = '#46311f'; c.fillRect(0, 0, 960, 540); room(c, 0, -216 * v);
    const jx = i => X[i] - 84 * v;
    for (let i = 0; i < 3; i++) jar(c, t, L, i, jx(i), y0, k);
    /* 罐子的名稱與次數 */
    const shake = i => i ? L_(`搖了 ${L.n[i]} 下`, `Shaken ${L.n[i]} times`) : L_('不搖（對照）', 'No shaking (control)');
    fade(c, 1 - v * 2, () => { for (let i = 0; i < 3; i++) { T(c, L_(`第 ${i + 1} 罐`, `Jar ${i + 1}`), X[i], 516, C.white, 30, 280); } });
    fade(c, hide, () => { for (let i = 0; i < 3; i++) T(c, shake(i), X[i], 92, i ? C.yellow : C.white, L.shk === i ? 36 : 32, 300);
      if (L.shk >= 0) T(c, L_('互相碰撞、摩擦，稜角被磨掉', 'Knocking and rubbing wears the corners off'), 480, 36, CYAN, 30, 900); });
    if (L.seen.b) fade(c, hide * (1 - v), () => { [1, 2].forEach(i => { if (!L.n[i] || (i === 2 && !L.seen.c)) return; const h = powder(L.n[i]); c.strokeStyle = C.yellow; c.lineWidth = 3; line(c, [[X[i] + 62, 282], [X[i] + 88, B - h * 0.5 + 12]]); W5.ball(c, X[i] + 88, B - h * 0.5 + 12, 5, C.yellow); pill(c, L_('磨下來的糖粉', 'Worn-off powder'), X[i] + 4, 264, C.yellow, 26, 202); }); });
    /* 放大比較 */
    const cap = [L_('有稜有角', 'Sharp corners'), L_('邊角變圓', 'Rounded corners'), L_('又小又圓', 'Small and round')];
    for (let i = 0; i < 3; i++) lens(c, L, i, X[i] + 66 * v, lerp(LY, 154, v), lerp(LR, 80, v), lp, 1 - v * 2);
    fade(c, (lp * 2 - 1) * (1 - v * 2), () => { for (let i = 0; i < 3; i++) pill(c, cap[i], X[i], 258, C.yellow, 30, 236); });
    /* 對應到真的河流 */
    if (v > 0) {
      c.save(); c.translate(0, lerp(540, 540 - RH, v)); river(c); water(c, t); c.restore();
      fade(c, riv * 2.4 - 1.4, () => {
        const top = [L_('不搖', 'Not shaken'), L_(`搖 ${L.n[1]} 下`, `${L.n[1]} shakes`), L_(`搖 ${L.n[2]} 下`, `${L.n[2]} shakes`)], bot = [L_('上游：有稜有角', 'Upstream: angular'), L_('中游：邊角變圓', 'Midstream: rounder'), L_('下游：圓滑的鵝卵石', 'Downstream: smooth')];
        for (let i = 0; i < 3; i++) { T(c, top[i], X[i], 32, C.white, 30, 290); T(c, bot[i], X[i], 514, C.yellow, 30, 306); }
        W5.arrow(c, 40, 296, 920, 296, C.coral, 7, 22); pill(c, L_('被河水搬運得越遠，石頭越圓、越小', 'Carried further → rounder and smaller'), 480, 296, C.white, 28, 620);
      });
    }
    c.restore();
  }
  const cfg = LABS.sg.cfg; cfg.draw = draw;
  cfg.flow[1].zone = { x: X[1] - 126, y: 120, w: 252, h: 371 };
  cfg.flow[2].zone = { x: X[2] - 126, y: 120, w: 252, h: 371 };
  cfg.flow[3].zone = { x: 20, y: 120, w: 920, h: 371 };
})();
