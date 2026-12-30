/* earth_rocks_4｜實驗台 mn「礦物鑑定：石英還是方解石？」實景畫面（只換畫圖；流程、步驟、狀態沿用頁面的 MN／mnInit／flow 與 L.nail／knife／drop／scrA／metB／dA／dB／fizz／gog／loupe）
   兩塊晶體是真的立體形狀：方解石＝解理菱面體、石英＝六角柱＋錐面尖頂，載入時各算一次折射與反射存成圖。
   工具的位置由頁面座標換算到新畫面（mapA／mapB），點選框同步改在本檔最後。用指甲刮的手貼卡通手姿勢庫 assets/hands/hands_1128_v1/（不改造型與顏色），手腕接實驗衣袖子伸出畫面。不依賴 W5。掛載：放在頁面主程式之後。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.mn || typeof MN === 'undefined') return;
  const TAU = Math.PI * 2, C = { white: '#f6f3ea', yellow: '#ffe066', cyan: '#7fe3ff', coral: '#ffb08a', dim: '#d5ddd6' };
  const L_ = (zh, en) => tr(zh, en), hash = labH, cl = v => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const RT = new Float32Array(65536); { let s = 20261230; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const p = i & 255, q = (i + 1) & 255, r = (j & 255) << 8, s = ((j + 1) & 255) << 8; return lerp(lerp(RT[r | p], RT[r | q], f), lerp(RT[s | p], RT[s | q], f), g); };

  /* ═══ 世界座標：x 右、y 上、z 往裡；平行投影、俯角 EL ═══ */
  const EL = 32 * Math.PI / 180, CE = Math.cos(EL), SE = Math.sin(EL), VD = [0, -SE, CE];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nrm = a => { const l = Math.hypot(a[0], a[1], a[2]); return [a[0] / l, a[1] / l, a[2] / l]; }, mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], add = (...v) => v.reduce((a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]);
  const GA = { x: 268, y: 402 }, GB = { x: 640, y: 406 };                       /* 兩塊礦物的世界原點（底面中心）在畫面上的位置 */
  const scr = (G, p) => [G.x + p[0], G.y - p[1] * CE - p[2] * SE];

  /* 方解石：三組解理面，面角 78°／102° */
  const rotY = (v, f) => [v[0] * Math.cos(f) + v[2] * Math.sin(f), v[1], -v[0] * Math.sin(f) + v[2] * Math.cos(f)], FA = 0.6;
  const ea = rotY([1, 0, 0], FA), eb = rotY([-0.207, 0, 0.978], FA), ec = rotY([0.207, 0.944, 0.2555], FA), LA = 158, LB = 132, LC = 118;
  const o0 = add(mul(ea, -LA / 2), mul(eb, -LB / 2), mul(ec, 0), [-14, 0, 0]);
  const slab = (e1, e2, ln, e3) => { let n = nrm(cross(e1, e2)); if (dot(n, e3) < 0) n = mul(n, -1); const d0 = dot(n, o0); return [{ n, d: d0 + ln * dot(n, e3) }, { n: mul(n, -1), d: -d0 }]; };
  const calcite = { G: GA, ior: 1.6, milk: 0.0036, pl: [...slab(ea, eb, LC, ec), ...slab(eb, ec, LA, ea), ...slab(ea, ec, LB, eb)], w: [-150, 150], h: [-175, 80], kind: 1 };
  calcite.cr = [[0, 34, 5], [0, 71, 11], [2, 52, 23], [2, 118, 31], [4, 60, 43], [4, 96, 57]].map(([i, off, sd]) => ({ n: calcite.pl[i].n, d: calcite.pl[i].d - off, sd }));
  /* 石英：六角柱（柱面夾角 120°）橫躺，右端是 6 個錐面的尖頂，左端是斷口 */
  const PS = 0.3, qu = [Math.cos(PS), 0, -Math.sin(PS)], qw = [Math.sin(PS), 0, Math.cos(PS)], R = 53, TH = 51.8 * Math.PI / 180, qpl = [];
  for (let k = 0; k < 6; k++) { const a = Math.PI / 2 + k * Math.PI / 3, r = add(mul(qw, Math.cos(a)), [0, Math.sin(a), 0]); qpl.push({ n: r, d: R + r[1] * R, pr: 1 }); const n = add(mul(qu, Math.cos(TH)), mul(r, Math.sin(TH))); qpl.push({ n, d: (150 + (k % 2 ? 7 : 0)) * Math.cos(TH) + n[1] * R }); }
  qpl.push({ n: nrm(add(mul(qu, -1), [0, 0.16, 0], mul(qw, -0.12))), d: 122, br: 1 });
  const quartz = { G: GB, ior: 1.55, milk: 0.0036, pl: qpl, w: [-160, 180], h: [-140, 80], kind: 2, cr: [] };

  /* ═══ 環境：白磁磚、桌面、左後方的窗、暗綠的牆 ═══ */
  const TX = [156, 804], TZ = [-92, 96];                                         /* 磁磚的範圍：畫面 x、世界 z */
  const E = [0, 0, 0];
  function env(G, px, py, pz, dx, dy, dz) {
    if (dy < -0.01) { const t = -Math.max(0, py) / dy, x = G.x + px + dx * t, z = pz + dz * t - (G === GB ? -7 : 0); if (x > TX[0] && x < TX[1] && z > TZ[0] && z < TZ[1]) { const k = 0.5 + 0.42 * (z + 92) / 188; E[0] = k; E[1] = k * 1.02; E[2] = k; } else { E[0] = 0.3; E[1] = 0.31; E[2] = 0.29; } return E; }
    const u = dx / (dy + 0.02), v = dz / (dy + 0.02); let l = 0;
    if (u > -2.3 && u < -0.35 && v > -0.9 && v < 1.0 && Math.abs(u + 1.3) > 0.07 && Math.abs(v - 0.05) > 0.05) l = 2.6;
    else if (u > 0.9 && u < 1.5 && v > -2 && v < 0.3) l = 1.1;
    const g = 0.05 + 0.2 * dy; E[0] = g * 0.75 + l; E[1] = g * 1.15 + l * 1.03; E[2] = g + l * 1.06; return E;
  }
  /* 一塊凸多面體：每個像素往裡面折射，碰到面就反射或射出；路上加入白色的霧（半透明礦物裡的小包裹體）與解理裂面 */
  function render(B) {
    const S = 1.5, W = Math.round((B.w[1] - B.w[0]) * S), H = Math.round((B.h[1] - B.h[0]) * S), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H), D = im.data, P = B.pl, N = P.length, eta = 1 / B.ior, R0 = ((B.ior - 1) / (B.ior + 1)) ** 2;
    const nx = P.map(p => p.n[0]), ny = P.map(p => p.n[1]), nz = P.map(p => p.n[2]), nd = P.map(p => p.d);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const X = B.w[0] + (i + 0.5) / S, Y = B.h[0] + (j + 0.5) / S, ox = X, oy = -Y * CE + 400 * SE, oz = -Y * SE - 400 * CE;
      let t0 = -1e9, t1 = 1e9, h = -1, t2 = -1e9;
      for (let k = 0; k < N; k++) { const a = nx[k] * VD[0] + ny[k] * VD[1] + nz[k] * VD[2], b = nd[k] - (nx[k] * ox + ny[k] * oy + nz[k] * oz); if (a < 0) { const t = b / a; if (t > t0) { t2 = t0; t0 = t; h = k; } else if (t > t2) t2 = t; } else if (a > 0) { const t = b / a; if (t < t1) t1 = t; } else if (b < 0) t1 = -1e9; }
      if (t0 >= t1) continue;
      let x = ox + VD[0] * t0, y = oy + VD[1] * t0, z = oz + VD[2] * t0, n0 = nx[h], n1 = ny[h], n2_ = nz[h];
      /* 表面的細微起伏：石英柱面有橫紋（垂直長軸）、斷口是貝殼狀；方解石有解理的小階梯 */
      let gl = 1, w0 = 0, w1 = 0;
      if (B.kind === 2) { const a = x * qu[0] + z * qu[2], w = x * qw[0] + z * qw[2]; if (P[h].br) { const r = Math.hypot(y - 92, w - 20), q = Math.sin(r / 5.2 + 2 * n2(y / 20, w / 20)) * 0.22; w0 = q; w1 = q * 0.8; gl = 0.8; } else if (P[h].pr) { w0 = (n2(a / 2.6, h * 7) - 0.5) * 0.035 + (n2(a / 13, h * 3) - 0.5) * 0.03; } else w0 = (n2(a / 30, w / 30) - 0.5) * 0.04; n0 += qu[0] * w0; n2_ += qu[2] * w0; n1 += w1; }
      else { const u = x * ea[0] + z * ea[2], v = y; const st = h === 0 ? 0 : (n2(v / 5 + u / 60, h * 9) - 0.5) * 0.10; n1 += st; n0 += (n2(u / 40, v / 40 + h) - 0.5) * 0.05; }
      let q = 1 / Math.hypot(n0, n1, n2_); n0 *= q; n1 *= q; n2_ *= q;
      let cs = -(n0 * VD[0] + n1 * VD[1] + n2_ * VD[2]); if (cs < 0.02) cs = 0.02;
      const F = R0 + (1 - R0) * Math.pow(1 - cs, 5); let r = 0, gg = 0, b = 0, e = env(B.G, x, y, z, VD[0] + 2 * cs * n0, VD[1] + 2 * cs * n1, VD[2] + 2 * cs * n2_); r = e[0] * F * gl; gg = e[1] * F * gl; b = e[2] * F * gl;
      let k0 = Math.sqrt(1 - eta * eta * (1 - cs * cs)), m = eta * cs - k0, dx = eta * VD[0] + m * n0, dy = eta * VD[1] + m * n1, dz = eta * VD[2] + m * n2_, T = 1 - F;
      for (let bn = 0; bn < 6 && T > 0.03; bn++) {
        let te = 1e9, he = 0; for (let k = 0; k < N; k++) { const a = nx[k] * dx + ny[k] * dy + nz[k] * dz; if (a > 1e-6) { const t = (nd[k] - nx[k] * x - ny[k] * y - nz[k] * z) / a; if (t < te) { te = t; he = k; } } } if (te < 0) te = 0;
        /* 霧 */
        const mx = x + dx * te * 0.4, my = y + dy * te * 0.4, mz = z + dz * te * 0.4, cloud = B.kind === 2 ? 0.45 + 1.5 * n2(mx / 50 + 9, (my + mz) / 40) * (1.25 - cl((mx + 120) / 240)) : 0.55 + 0.9 * n2(mx / 48, (my - mz) / 44);
        const tr_ = Math.exp(-te * B.milk * cloud), lt = 0.66 + 0.34 * cl(my / 110) + (mx < 0 ? 0.08 : 0); let a = T * (1 - tr_) * lt; r += a * 0.97; gg += a; b += a * (B.kind === 2 ? 1.03 : 0.95); T *= tr_;
        for (const cr of B.cr) { const a1 = cr.n[0] * dx + cr.n[1] * dy + cr.n[2] * dz; if (Math.abs(a1) < 1e-4) continue; const t = (cr.d - cr.n[0] * x - cr.n[1] * y - cr.n[2] * z) / a1; if (t > 0.5 && t < te) { const u = x + dx * t, v = y + dy * t + z + dz * t, ms = n2(u / 62 + cr.sd, v / 46 + cr.sd); if (ms > 0.5) { const o = Math.min(0.34, (ms - 0.5) * 2.2) * T, rb = 0.5 + 0.5 * Math.sin(ms * 60); r += o * (0.8 + 0.12 * rb); gg += o * 0.86; b += o * (0.92 - 0.1 * rb); T -= o; } } }
        x += dx * te; y += dy * te; z += dz * te; const a0 = nx[he], b0 = ny[he], c0 = nz[he], ci = a0 * dx + b0 * dy + c0 * dz, s2 = B.ior * B.ior * (1 - ci * ci);
        if (s2 < 1) { const ct = Math.sqrt(1 - s2), f = R0 + (1 - R0) * Math.pow(1 - ct, 5), mm = ct - B.ior * ci; e = env(B.G, x, y, z, dx * B.ior + mm * a0, dy * B.ior + mm * b0, dz * B.ior + mm * c0); const o = T * (1 - f); r += e[0] * o; gg += e[1] * o; b += e[2] * o; T *= f; }
        dx -= 2 * ci * a0; dy -= 2 * ci * b0; dz -= 2 * ci * c0;
      }
      r += T * 0.35; gg += T * 0.37; b += T * 0.37;
      const lf = 0.84 + 0.5 * Math.max(0, -0.5 * nx[h] + 0.76 * ny[h] - 0.18 * nz[h]) + 0.10 * (1 - (j / H)); r *= lf; gg *= lf; b *= lf;      /* 各面受光不同，立體感 */
      { const q = B.kind === 1 ? x * ea[0] + z * ea[2] - 0.55 * (y - (h === 0 ? 0.9 * (x * eb[0] + z * eb[2]) : 0)) : (x * qu[0] + z * qu[2]) - 0.6 * (y + z * 0.8), gs = P[h].br ? 0 : Math.exp(-(((q + 22) / 13) ** 2)) * 0.34 + Math.exp(-(((q - 6) / 4) ** 2)) * 0.22; r += gs; gg += gs; b += gs; }      /* 光滑面上斜斜的反光 */
      const ed = t0 - t2; if (ed < 3.4) { const o = (1 - ed / 3.4) * 1.1; r += o; gg += o; b += o; }                    /* 稜線的亮邊 */
      const o = (j * W + i) * 4, tm = v => 255 * Math.pow(1 - Math.exp(-1.55 * v), 0.86); D[o] = tm(r); D[o + 1] = tm(gg); D[o + 2] = tm(b); D[o + 3] = 255 * Math.min(1, (t1 - t0) / 3);
    }
    g.putImageData(im, 0, 0); return cv;
  }
  /* 地上的影子（窗在左後方 → 影子往右前方；用幾條稍微不同的光線讓邊緣變柔） */
  function shade(B) {
    const S = 0.6, x0 = -190, x1 = 260, y0 = -90, y1 = 110, W = (x1 - x0) * S | 0, H = (y1 - y0) * S | 0, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d'), im = g.createImageData(W, H), LT = []; for (let i = 0; i < 14; i++) LT.push([-0.72 + 0.4 * (hash(i) - 0.5), 1, 0.34 + 0.4 * (hash(i + 40) - 0.5)]);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = x0 + i / S, z = -(y0 + j / S) / SE; let s = 0; for (const l of LT) { let a = 0, b = 1e9; for (const p of B.pl) { const q = dot(p.n, l), d = p.d - p.n[0] * x - p.n[2] * z; if (q > 1e-6) b = Math.min(b, d / q); else if (q < -1e-6) a = Math.max(a, d / q); else if (d < 0) b = -1; } if (b > a) s += Math.min(1, (b - a) / 60); } const o = (j * W + i) * 4; im.data[o] = 22; im.data[o + 1] = 40; im.data[o + 2] = 42; im.data[o + 3] = 150 * s / LT.length; }
    g.putImageData(im, 0, 0); return (c) => c.drawImage(cv, B.G.x + x0, B.G.y + y0, x1 - x0, y1 - y0);
  }
  const imA = render(calcite), imB = render(quartz), shA = shade(calcite), shB = shade(quartz);

  /* ═══ 小工具 ═══ */
  const path = (c, p) => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); }, poly = (c, p) => { path(c, p); c.closePath(); }, line = (c, p) => { path(c, p); c.stroke(); };
  const grad = (c, a, b, st, h) => { const g = h ? c.createLinearGradient(a, 0, b, 0) : c.createLinearGradient(0, a, 0, b); st.forEach(([p, q]) => g.addColorStop(p, q)); return g; };
  const layer = (w, h, f, s) => { const m = document.createElement('canvas'); s = s || 2; m.width = w * s; m.height = h * s; const g = m.getContext('2d'); g.scale(s, s); f(g); return m; };
  const FT = z => `bold ${z}px "Noto Sans TC", "JetBrains Mono", sans-serif`, boxes = [];                     /* boxes：檢查用，這一格畫了哪些字 */
  function T(c, s, x, y, col, z, mw, pl) {
    c.save(); c.font = FT(z); while (z > 22 && mw && c.measureText(s).width > mw) c.font = FT(--z); const w = c.measureText(s).width; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    if (pl) { c.fillStyle = 'rgba(13,32,26,0.88)'; e_rr(c, x - w / 2 - 12, y - z * 0.72, w + 24, z * 1.44, z * 0.6); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); } else { c.strokeStyle = 'rgba(13,32,26,0.9)'; c.lineWidth = z * 0.22; c.strokeText(s, x, y); }
    c.fillStyle = col; c.fillText(s, x, y + 1); if (c.globalAlpha > 0.05) { const e = pl ? 12 : 0, v = z * (pl ? 0.72 : 0.5); boxes.push([s, x - w / 2 - e, y - v, x + w / 2 + e, y + v, z]); } c.restore();
  }

  /* ═══ 桌面與白磁磚（靜態） ═══ */
  const TY = z => GA.y - z * SE, TB = TY(TZ[1]), TF = TY(TZ[0]);                   /* 磁磚後緣、前緣 */
  const back = layer(960, 540, g => {
    g.fillStyle = grad(g, 0, 300, [[0, '#10271f'], [1, '#1e4135']]); g.fillRect(0, 0, 960, 540);
    g.fillStyle = grad(g, 300, 540, [[0, '#4b3523'], [0.5, '#6d4e33'], [1, '#49331f']]); g.fillRect(0, 300, 960, 240); g.fillStyle = 'rgba(255,226,180,0.28)'; g.fillRect(0, 300, 960, 2);
    for (let i = 0; i < 90; i++) { const y = 305 + 235 * hash(i), x = hash(i + 50) * 960, w = 90 + hash(i + 90) * 300; g.strokeStyle = `rgba(32,20,11,${0.1 + 0.14 * hash(i + 7)})`; g.lineWidth = 1 + hash(i + 3); g.beginPath(); g.moveTo(x - w / 2, y); g.quadraticCurveTo(x, y + 5 * (hash(i + 5) - 0.5), x + w / 2, y); g.stroke(); }
    const sk = 10; g.save(); g.shadowColor = 'rgba(14,9,5,0.75)'; g.shadowBlur = 26; g.shadowOffsetX = 14; g.shadowOffsetY = 10; g.fillStyle = '#9aa6a2'; g.fillRect(TX[0], TF - 4, TX[1] - TX[0], 18); g.restore();
    const top = [[TX[0], TF], [TX[1], TF], [TX[1] - sk, TB], [TX[0] + sk, TB]]; g.fillStyle = grad(g, TB, TF, [[0, '#c3cecb'], [1, '#e6ebe7']]); poly(g, top); g.fill();
    g.save(); g.clip(); for (let i = 0; i < 3; i++) { g.fillStyle = 'rgba(255,255,255,0.22)'; const x = 190 + i * 40 + (i > 1 ? 20 : 0); poly(g, [[x, TF], [x + 26, TF], [x + 66, TB], [x + 40, TB]]); g.fill(); } g.restore();
    g.fillStyle = grad(g, TF, TF + 14, [[0, '#f4f7f4'], [0.25, '#b9c5c1'], [1, '#8d9a96']]); e_rr(g, TX[0], TF, TX[1] - TX[0], 14, 3); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 1.5; line(g, [[TX[0], TF], [TX[1], TF]]);
    g.save(); poly(g, top); g.clip(); shA(g); shB(g); g.restore();
    g.drawImage(imA, GA.x + calcite.w[0], GA.y + calcite.h[0], 300, 255); g.drawImage(imB, GB.x + quartz.w[0], GB.y + quartz.h[0], 340, 220);
  }, 1);

  /* ═══ 頁面座標 → 新畫面 ═══ */
  const cA = scr(GA, add(o0, mul(ec, LC), mul(ea, LA * 0.47), mul(eb, LB * 0.56))), cB = scr(GB, add(mul(qu, -22), [0, 2 * R, 0]));   /* 刮痕的中心：方解石頂面、石英最上面的柱面 */
  const mapA = (x, y) => [cA[0] + 1.25 * (x - 344), cA[1] + 1.25 * (y - 353.5)], mapB = (x, y) => [cB[0] + 1.35 * (x - 603), cB[1] + 1.25 * (y - 382) + 1.35 * Math.sin(PS) * SE * (x - 603)];
  const KH = [150, 482], mapK = (x, y) => [KH[0] + (x - 132), KH[1] + 1.2 * (y - 433)];                      /* 小刀片放在左前方桌面 */
  const mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
  const toolPt = (x, y) => mix(mapA(x, y), mapB(x, y), sm(420, 560, x)), knifePt = (x, y) => mix(mapK(x, y), toolPt(x, y), sm(150, 285, x));
  const dA = scr(GA, add(o0, mul(ec, LC), mul(ea, LA * 0.7), mul(eb, LB * 0.27))), dB = scr(GB, add(mul(qu, 38), [0, 2 * R, 0]));                 /* 兩滴鹽酸的位置 */
  const BOT = { x: 884, y: 466 }, DH = [BOT.x, BOT.y - 26];                                                    /* 滴瓶 */
  function dropPt(x, y) { const a = [dA[0] + x - MN_DROP.a.x, dA[1] - 72 + y - (MN_DROP.a.y - 80)], b = [dB[0] + x - MN_DROP.b.x, dB[1] - 72 + y - (MN_DROP.b.y - 80)], up = sm(880, 812, x), h = [DH[0], DH[1] + (1 - up) * (y - MN.HOME.drop.y) - 172 * up], p = mix(mix(a, b, sm(400, 600, x)), h, sm(690, 822, x));      /* 先垂直抽出瓶口，再往旁邊移 */ return p; }

  /* ═══ 刮痕與金屬粉 ═══ */
  function scratch(c, u) {
    if (u <= 0) return; const [S, F] = MN_PATH.scrA, a = mapA(S[0], S[1]), b = mapA(lerp(S[0], F[0], cl(u)), lerp(S[1], F[1], cl(u))); c.save(); c.lineCap = 'round';
    c.strokeStyle = 'rgba(46,66,66,0.75)'; c.lineWidth = 7; line(c, [[a[0], a[1] + 1.6], [b[0], b[1] + 1.6]]); c.strokeStyle = '#ffffff'; c.lineWidth = 4.2; line(c, [a, b]);
    for (let i = 0; i < 60; i++) { const k = hash(i + 5); if (k > u) continue; const p = mapA(lerp(S[0], F[0], k), lerp(S[1], F[1], k)), s = hash(i + 9) < 0.5 ? -1 : 1; c.fillStyle = i % 4 ? '#ffffff' : 'rgba(70,92,92,0.7)'; c.beginPath(); c.arc(p[0] + 5 * (hash(i + 77) - 0.5), p[1] + s * (4 + 5 * hash(i + 31) ** 2), 0.7 + 0.9 * hash(i + 3), 0, TAU); c.fill(); } c.restore();
  }
  function metal(c, u) {
    if (u <= 0) return; const [S, F] = MN_PATH.scrB; c.save(); c.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const k = i / 90; if (k > u) break; const p = mapB(lerp(S[0], F[0], k), lerp(S[1], F[1], k)), y = p[1] + (hash(i) - 0.5) * 2.4; c.strokeStyle = hash(i + 8) < 0.7 ? 'rgba(66,74,80,0.85)' : 'rgba(140,150,156,0.9)'; c.lineWidth = 1.4 + 1.6 * hash(i + 4); line(c, [[p[0], y], [p[0] + 1.6, y + 0.3]]); } c.restore();
  }

  /* ═══ 用指甲刮的手：貼姿勢庫 PNG（(x, y)＝加長的指甲尖碰到礦物的那一點，指腹懸空）；手腕接一截實驗衣袖子，一直伸到畫面外 ═══ */
  const HAND = { src: 'assets/hands/hands_1128_v1/push_fingertip_three.png', tip: [754.7, 485.2], s: 0.6, rot: 0.45, wr: [205, 334], wa: 0.46, wh: 62 }, handIm = new Image(); handIm.src = HAND.src;   /* tip：加長後的指甲尖（圖片像素）；wr／wa／wh：圖中手腕切口的中心、手臂方向、半寬 */
  /* 接著圖上原本的指甲往前加長一段（老師指定；配色與外框同原圖）：原點＝原指甲前緣中點，x 朝指尖方向 */
  function longNail(c) {
    c.save(); c.translate(721, 455.5); c.rotate(0.52); c.lineCap = 'round'; c.lineJoin = 'round';
    const top = () => { c.moveTo(-15, -16.2); c.quadraticCurveTo(-8, -14.2, 0, -13.4); c.bezierCurveTo(12, -12.8, 30, -12.6, 40, -6); c.bezierCurveTo(48, 0, 47, 12, 38, 13.6); c.bezierCurveTo(30, 14.6, 22, 13.4, 13, 12.6); };
    c.beginPath(); top(); c.lineTo(-14, 11.6); c.closePath(); const g = c.createLinearGradient(16, 0, 40, 3); g.addColorStop(0, 'rgb(255,212,188)'); g.addColorStop(1, '#fff0e4'); c.fillStyle = g; c.fill();
    c.strokeStyle = '#8f4436'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-12, 11.8); c.lineTo(13, 12.6); c.stroke(); c.strokeStyle = '#57231b'; c.lineWidth = 4; c.beginPath(); top(); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 3; c.beginPath(); c.moveTo(4, -6); c.quadraticCurveTo(20, -7, 31, -3); c.stroke(); c.restore();
  }
  function hand(c, x, y) {
    if (!handIm.complete || !handIm.naturalWidth) return;
    c.save(); c.translate(x, y); c.rotate(HAND.rot); c.scale(HAND.s, HAND.s); c.translate(-HAND.tip[0], -HAND.tip[1]); c.imageSmoothingQuality = 'high'; c.drawImage(handIm, 0, 0, 800, 800); longNail(c);
    c.translate(HAND.wr[0], HAND.wr[1]); c.rotate(HAND.wa); const h = HAND.wh, ink = '#54606a'; c.lineJoin = 'round'; c.strokeStyle = ink; c.lineWidth = 5;
    const arm = () => { c.beginPath(); c.moveTo(-20, -h - 8); c.bezierCurveTo(-160, -h - 12, -300, -h - 14, -1300, -h - 14); c.lineTo(-1300, h + 40); c.bezierCurveTo(-300, h + 34, -160, h + 20, -20, h + 8); c.closePath(); };
    arm(); c.fillStyle = '#f4f7f5'; c.fill(); c.save(); c.clip(); c.fillStyle = '#c9d6d8'; c.beginPath(); c.moveTo(0, h * 0.5); c.bezierCurveTo(-160, h * 0.62, -300, h * 0.8, -1300, h * 0.8); c.lineTo(-1300, h + 60); c.lineTo(0, h + 60); c.closePath(); c.fill(); c.restore(); arm(); c.stroke();
    c.lineCap = 'round'; c.lineWidth = 4; c.strokeStyle = '#9fb0b5'; [[-92, 22], [-150, 34]].forEach(([q, w]) => { c.beginPath(); c.moveTo(q, h + 14); c.quadraticCurveTo(q - 6, h - w * 0.5, q - 26, h - w * 1.3); c.stroke(); });
    e_rr(c, -46, -h - 16, 62, 2 * h + 32, 20); c.fillStyle = '#ffffff'; c.fill(); c.save(); c.clip(); c.fillStyle = '#d3dee0'; c.fillRect(-46, h * 0.5, 62, h); c.restore(); e_rr(c, -46, -h - 16, 62, 2 * h + 32, 20); c.strokeStyle = ink; c.lineWidth = 5; c.stroke(); c.restore();
  }
  /* ═══ 小刀片（o＝刀尖） ═══ */
  function knife(c, x, y, a) {
    c.save(); c.translate(x, y); c.rotate(a); c.lineJoin = 'round';
    const bl = [[0, 0], [-15, -20], [-54, -20], [-54, 0]]; c.fillStyle = grad(c, -20, 0, [[0, '#8d999f'], [0.45, '#e9f0f2'], [0.72, '#b4c0c5'], [0.74, '#f7fbfc'], [1, '#cfd8dc']]); poly(c, bl); c.fill(); c.strokeStyle = '#5c696f'; c.lineWidth = 1.3; c.stroke();
    c.strokeStyle = 'rgba(70,84,90,0.6)'; c.lineWidth = 1.2; [-27, -42].forEach(q => line(c, [[q, 0], [q - 11, -20]]));
    e_rr(c, -140, -26, 92, 30, 8); c.fillStyle = grad(c, -26, 4, [[0, '#ffd95a'], [0.35, '#f5bd2c'], [1, '#b57d10']]); c.fill(); c.strokeStyle = '#6d4a08'; c.lineWidth = 1.6; c.stroke();
    c.fillStyle = 'rgba(80,54,8,0.55)'; e_rr(c, -128, -16, 62, 7, 3.5); c.fill(); c.fillStyle = '#39474c'; e_rr(c, -88, -21, 20, 15, 3); c.fill(); c.strokeStyle = '#93a3a8'; c.lineWidth = 1; [-83, -78, -73].forEach(q => line(c, [[q, -18], [q, -9]]));
    c.fillStyle = 'rgba(255,255,255,0.45)'; e_rr(c, -134, -23.5, 78, 3, 1.5); c.fill(); c.restore();
  }
  /* ═══ 滴管與滴瓶（o＝滴管尖） ═══ */
  function pipette(c, x, y, sq, full) {
    c.save(); c.translate(x, y); const tube = () => { c.beginPath(); c.moveTo(-2.2, 0); c.lineTo(-3, -22); c.quadraticCurveTo(-7.5, -30, -7.5, -40); c.lineTo(-7.5, -116); c.lineTo(7.5, -116); c.lineTo(7.5, -40); c.quadraticCurveTo(7.5, -30, 3, -22); c.lineTo(2.2, 0); c.closePath(); };
    tube(); c.fillStyle = 'rgba(214,238,246,0.42)'; c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(120,200,232,0.8)'; c.fillRect(-8, -30 - 48 * full, 16, 90); c.fillStyle = 'rgba(226,248,255,0.95)'; c.fillRect(-8, -30 - 48 * full, 16, 2.2); c.fillStyle = 'rgba(255,255,255,0.6)'; c.fillRect(-5, -112, 2.6, 78); c.restore(); tube(); c.strokeStyle = 'rgba(236,250,255,0.95)'; c.lineWidth = 1.8; c.stroke();
    const w = 12 - 3 * sq; c.fillStyle = grad(c, -13, 13, [[0, '#8c2a20'], [0.35, '#f0705e'], [0.6, '#cf4636'], [1, '#701d15']], 1); c.beginPath(); c.moveTo(-10, -108); c.lineTo(-10, -120); c.bezierCurveTo(-w - 2, -128, -w - 1, -150, 0, -156 + 3 * sq); c.bezierCurveTo(w + 1, -150, w + 2, -128, 10, -120); c.lineTo(10, -108); c.closePath(); c.fill(); c.strokeStyle = '#531510'; c.lineWidth = 1.4; c.stroke(); c.restore();
  }
  function bottle(c, front) {
    const { x, y } = BOT, w = 47, out = () => { c.beginPath(); c.moveTo(x - 15, y - 148); c.lineTo(x - 15, y - 128); c.quadraticCurveTo(x - w, y - 122, x - w, y - 100); c.lineTo(x - w, y - 8); c.quadraticCurveTo(x - w, y, x - w + 8, y); c.lineTo(x + w - 8, y); c.quadraticCurveTo(x + w, y, x + w, y - 8); c.lineTo(x + w, y - 100); c.quadraticCurveTo(x + w, y - 122, x + 15, y - 128); c.lineTo(x + 15, y - 148); };
    if (!front) { c.fillStyle = 'rgba(16,10,6,0.5)'; c.beginPath(); c.ellipse(x + 14, y - 1, 56, 10, 0, 0, TAU); c.fill(); out(); c.fillStyle = 'rgba(196,228,236,0.24)'; c.fill(); return; }
    c.save(); out(); c.clip(); c.fillStyle = 'rgba(112,190,222,0.42)'; c.fillRect(x - w, y - 104, w * 2, 104); c.fillStyle = 'rgba(214,244,255,0.9)'; c.fillRect(x - w, y - 104, w * 2, 2.4); c.fillStyle = grad(c, x - w, x + w, [[0, 'rgba(255,255,255,0.35)'], [0.12, 'rgba(255,255,255,0.05)'], [0.85, 'rgba(10,40,46,0.05)'], [1, 'rgba(10,40,46,0.4)']], 1); c.fillRect(x - w, y - 150, w * 2, 150); c.restore();
    out(); c.strokeStyle = 'rgba(230,248,253,0.92)'; c.lineWidth = 2.6; c.stroke(); c.fillStyle = 'rgba(230,248,253,0.35)'; e_rr(c, x - 19, y - 152, 38, 8, 4); c.fill(); c.stroke();
    c.fillStyle = '#f7f4e8'; e_rr(c, x - 43, y - 80, 86, 62, 5); c.fill(); c.fillStyle = '#d8452f'; c.fillRect(x - 43, y - 76, 86, 5);
    c.save(); c.fillStyle = '#17352b'; c.textAlign = 'center'; c.textBaseline = 'middle'; const s = L_('稀|鹽酸', 'Dilute|HCl').split('|'); c.font = FT(24); if (currentLang === 'en') { c.fillText(s[0], x, y - 57); c.fillText(s[1], x, y - 33); } else c.fillText(s.join(''), x, y - 44); c.restore();
  }

  /* ═══ 礦物上的那一滴 ═══ */
  function bead(c, p, k, r0, fizz, t) {
    if (k <= 0.01) return; const r = r0 * Math.sqrt(k), h = r * 0.72, [x, y] = p; c.save();
    c.fillStyle = 'rgba(20,44,52,0.4)'; c.beginPath(); c.ellipse(x + 4, y + 2.5, r * 1.06, r * 0.44, 0, 0, TAU); c.fill();
    const dome = () => { c.beginPath(); c.ellipse(x, y, r, r * 0.42, 0, 0, Math.PI); c.bezierCurveTo(x - r * 1.02, y - h * 0.95, x - r * 0.45, y - h * 1.15, x, y - h * 1.15); c.bezierCurveTo(x + r * 0.45, y - h * 1.15, x + r * 1.02, y - h * 0.95, x + r, y); c.closePath(); };
    dome(); c.fillStyle = grad(c, y - h, y + r * 0.42, [[0, 'rgba(96,158,184,0.72)'], [0.6, 'rgba(158,214,234,0.62)'], [1, 'rgba(232,250,255,0.85)']]); c.fill(); c.save(); c.clip();
    if (fizz) for (let i = 0; i < 26; i++) { const u = (t * (0.9 + 0.6 * hash(i + 4)) + hash(i)) % 1, a = (hash(i + 14) - 0.5) * 1.7, bx = x + a * r, y0 = y + r * 0.3 * Math.sqrt(Math.max(0, 1 - a * a)), y1 = y - h * 1.05 * Math.sqrt(Math.max(0, 1 - a * a)); bub(c, bx, lerp(y0, y1, u), 1.2 + 1.8 * u * (0.5 + hash(i + 24))); }
    c.restore(); dome(); c.strokeStyle = 'rgba(30,74,92,0.8)'; c.lineWidth = 1.4; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.95)'; c.beginPath(); c.ellipse(x - r * 0.42, y - h * 0.68, r * 0.2, r * 0.1, -0.6, 0, TAU); c.fill();
    if (fizz) for (let i = 0; i < 9; i++) { const u = (t * 1.3 + hash(i + 60)) % 1, bx = x + (hash(i + 61) - 0.5) * r * 1.5; c.fillStyle = `rgba(255,255,255,${0.9 * (1 - u)})`; c.beginPath(); c.arc(bx, y - h * 0.95 - u * 12, 1.2, 0, TAU); c.fill(); }
    c.restore();
  }
  function bub(c, x, y, r) { c.fillStyle = 'rgba(240,252,255,0.5)'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = Math.max(0.8, r * 0.18); c.stroke(); if (r > 3) { c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * 0.35, y - r * 0.35, r * 0.22, 0, TAU); c.fill(); } }

  /* ═══ 護目鏡 ═══ */
  const GO = [868, 66];
  function goggles(c, x, y, s, a) {
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(s, s);
    const f = () => { c.beginPath(); c.moveTo(-54, -14); c.quadraticCurveTo(-52, -26, -38, -27); c.lineTo(38, -27); c.quadraticCurveTo(52, -26, 54, -14); c.quadraticCurveTo(56, 12, 40, 22); c.quadraticCurveTo(20, 28, 9, 12); c.quadraticCurveTo(0, 2, -9, 12); c.quadraticCurveTo(-20, 28, -40, 22); c.quadraticCurveTo(-56, 12, -54, -14); c.closePath(); };
    c.strokeStyle = '#2f4147'; c.lineWidth = 8; c.lineCap = 'butt'; if (s < 1.6) { c.beginPath(); c.moveTo(-52, -8); c.bezierCurveTo(-74, -46, 74, -46, 52, -8); c.stroke(); c.strokeStyle = '#5a737b'; c.lineWidth = 2; c.stroke(); }
    f(); c.fillStyle = grad(c, -27, 26, [[0, 'rgba(150,226,246,0.42)'], [1, 'rgba(96,178,206,0.20)']]); c.fill(); c.save(); c.clip(); c.fillStyle = 'rgba(255,255,255,0.38)'; [[-34, 12], [-16, 5], [20, 9]].forEach(([q, w]) => { poly(c, [[q, -30], [q + w, -30], [q + w - 16, 30], [q - 16, 30]]); c.fill(); }); c.restore();
    f(); c.strokeStyle = '#1f6f86'; c.lineWidth = 7; c.stroke(); c.strokeStyle = '#8fe4f7'; c.lineWidth = 2.4; c.stroke(); c.restore();
  }

  /* ═══ 放大鏡的畫面（載入時算好） ═══ */
  const LR = 96, LA_ = [268, 108], LB_ = [628, 108];
  function macro(kind) {                                                             /* 1 方解石的凹槽；2 石英表面的金屬粉；3 乾淨的礦物表面（滴酸用） */
    const N = 260, cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), im = g.createImageData(N, N), ht = new Float32Array(N * N), al = new Float32Array(N * N);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const p = j * N + i, x = i - 130, y = j - 130, d = (y + 0.24 * x) * 0.972 + 5 * (n2(x / 22 + 40, 3) - 0.5), a = Math.abs(d); let h = 0, l = 0.7 + 0.05 * n2(i / 40, j / 40);
      if (kind === 1) { const W = 27 + 7 * (n2(x / 13 + 9, d > 0 ? 7 : 21) - 0.5); if (a < W) { h = -19 * (1 - (a / W) ** 1.6) + 7 * (n2(i / 4, j / 4) - 0.5); l = 0.98; } else { const q = Math.exp(-(a - W) / 13); h = 11 * q * n2(i / 5, j / 5) * 1.6; l += 0.3 * q; if (RT[(i >> 1) * 131 + (j >> 1) * 977 & 65535] > 1 - 0.32 * q) { h += 4; l = 1.05; } } if (a >= W + 8) h += Math.floor((y + x * 0.9) / 46) * 1.2; }
      ht[p] = h; al[p] = l; }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const p = j * N + i, x = i - 130, y = j - 130, hx = i ? ht[p] - ht[p - 1] : 0, hy = j ? ht[p] - ht[p - N] : 0; let s = Math.max(0.24, Math.min(1.25, 0.86 + 0.22 * hx + 0.26 * hy)), r = al[p] * s * 236, gg = r * 1.01, b = r * 0.985;
      if (kind === 2) { const st = n2(i / 3, 5) * 0.05; r = 178 + 34 * (1 - j / N) - 200 * st; gg = r + 9; b = r + 13; const w = Math.abs(x + y * 0.4 + 60); if (w < 15) { r += 26; gg += 26; b += 26; } const d = y + 0.2 * x, a = Math.abs(d) / 19, m = n2(i / 9, j / 2.6) * 0.65 + n2(i / 3, j / 2) * 0.45 - a * a * 0.55; if (m > 0.3) { const o = Math.min(0.95, (m - 0.3) * 7), q = 62 + 120 * Math.max(0, n2(i / 5 + 7, j / 2.2) - 0.45); r = lerp(r, q, o); gg = lerp(gg, q + 6, o); b = lerp(b, q + 12, o); } }
      im.data[p * 4] = r; im.data[p * 4 + 1] = gg; im.data[p * 4 + 2] = b; im.data[p * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return cv;
  }
  const mcA = macro(1), mcB = macro(2);
  function lens(c, O, tg, k, paint) {
    if (k <= 0.01) return; const r = LR * (0.7 + 0.3 * k), a = Math.atan2(tg[1] - O[1], tg[0] - O[0]), d = Math.hypot(tg[0] - O[0], tg[1] - O[1]), b = Math.acos(cl((r - 14) / d)), e = q => [Math.cos(q), Math.sin(q)], u = e(a - b), v = e(a + b); c.save(); c.globalAlpha *= k;
    c.fillStyle = 'rgba(255,240,190,0.22)'; poly(c, [[O[0] + r * u[0], O[1] + r * u[1]], [tg[0] + 14 * u[0], tg[1] + 14 * u[1]], [tg[0] + 14 * v[0], tg[1] + 14 * v[1]], [O[0] + r * v[0], O[1] + r * v[1]]]); c.fill();
    c.save(); c.beginPath(); c.arc(O[0], O[1], r, 0, TAU); c.fillStyle = '#17352b'; c.fill(); c.clip(); c.translate(O[0], O[1]); c.scale(r / LR, r / LR); paint(c); c.fillStyle = 'rgba(255,255,255,0.10)'; c.beginPath(); c.ellipse(-30, -62, 56, 22, -0.4, 0, TAU); c.fill(); c.restore();
    c.strokeStyle = '#6b4a22'; c.lineWidth = 9; c.beginPath(); c.arc(O[0], O[1], r, 0, TAU); c.stroke(); c.strokeStyle = '#f0c878'; c.lineWidth = 4; c.stroke(); c.restore();
  }
  function acidView(c, t, calc) {
    c.fillStyle = grad(c, -96, 40, [[0, '#1d4438'], [1, '#2f6353']]); c.fillRect(-96, -96, 192, 192); c.drawImage(calc ? mcA : mcB, calc ? 0 : 0, calc ? 195 : 185, 260, 65, -100, 38, 200, 60); c.fillStyle = grad(c, 38, 96, [[0, 'rgba(255,255,255,0.4)'], [1, 'rgba(60,84,84,0.35)']]); c.fillRect(-96, 38, 192, 60);
    const top = x => 38 - 88 * Math.pow(Math.max(0, 1 - (x / 80) ** 2), 0.62), dome = () => { c.beginPath(); c.moveTo(-80, 38); for (let x = -80; x <= 80; x += 4) c.lineTo(x, top(x)); c.closePath(); };
    dome(); c.fillStyle = grad(c, -50, 38, [[0, 'rgba(150,216,240,0.9)'], [1, 'rgba(84,168,206,0.9)']]); c.fill();
    if (calc) { c.save(); c.clip(); for (let i = 0; i < 44; i++) { const u = (t * (0.45 + 0.35 * hash(i + 2)) + hash(i + 20)) % 1, x0 = (hash(i + 21) - 0.5) * 140, x = x0 * (1 - 0.18 * u) + 3 * Math.sin(t * 5 + i), g = Math.min(1, u * 5), y = lerp(36, top(x) + 5, u * u * 0.35 + u * 0.65); bub(c, x, y, (2 + 4.6 * hash(i + 22)) * (0.35 + 0.65 * g)); } c.restore();
      for (let i = 0; i < 14; i++) { const u = (t * 1.1 + hash(i + 70)) % 1, x = (hash(i + 71) - 0.5) * 110; c.fillStyle = `rgba(236,250,255,${1 - u})`; c.beginPath(); c.arc(x * (1 + 0.15 * u), top(x) - 3 - u * 26, 1.8, 0, TAU); c.fill(); } }
    dome(); c.strokeStyle = '#e6f8ff'; c.lineWidth = 3; c.stroke(); c.fillStyle = 'rgba(255,255,255,0.8)'; c.beginPath(); c.ellipse(-44, -16, 15, 6, -0.9, 0, TAU); c.fill();
  }

  /* ═══ 主畫面 ═══ */
  function draw(c, t, dt, L) {
    boxes.length = 0; const n = L.cur ? L.cur.n : '', X = MN_DROP; c.drawImage(back, 0, 0, 960, 540);
    scratch(c, L.scrA); metal(c, L.metB);
    bead(c, dA, sm(0.6, 1, L.dA), 23, L.dA >= 1, t); bead(c, dB, sm(0.6, 1, L.dB), 18, false, t);
    /* 滴瓶、滴管、落下的液滴 */
    const dp = dropPt(L.drop.x, L.drop.y), out = dp[1] < BOT.y - 150 || Math.abs(dp[0] - DH[0]) > 20, dr = n === 'dripA' ? L.dA : n === 'dripB' ? L.dB : -1, full = 0.95 - 0.22 * L.dA - 0.22 * L.dB;
    bottle(c, false); if (!out) pipette(c, dp[0], dp[1], 0, full); bottle(c, true); if (out) pipette(c, dp[0], dp[1], dr >= 0 ? sm(0, 0.15, dr) * (1 - sm(0.3, 0.6, dr)) : 0, full);
    if (dr >= 0 && dr < 0.68) { const D = n === 'dripA' ? dA : dB, u = cl((dr - 0.2) / 0.46), y = lerp(dp[1] + 3, D[1] - 6, u * u), s = 5.4 * cl(dr / 0.2); c.fillStyle = 'rgba(150,216,240,0.95)'; c.beginPath(); c.moveTo(D[0], y - s * 1.7); c.quadraticCurveTo(D[0] + s * 1.1, y - s * 0.2, D[0] + s * 0.9, y + s * 0.3); c.arc(D[0], y + s * 0.3, s * 0.9, 0, Math.PI); c.quadraticCurveTo(D[0] - s * 1.1, y - s * 0.2, D[0], y - s * 1.7); c.fill(); c.strokeStyle = '#2f7f9e'; c.lineWidth = 1.2; c.stroke(); }
    /* 工具 */
    const kt = mnKtip(L.knife), kp = knifePt(kt.x, kt.y), lift = cl((KH[1] - kp[1]) / 60) * (1 - sm(150, 285, kt.x)); if (kp[0] < 190 && lift < 0.9) { c.fillStyle = `rgba(16,10,6,${0.5 * (1 - lift)})`; e_rr(c, kp[0] - 138, kp[1] - 4 + (KH[1] - kp[1]), 134, 12, 6); c.fill(); }
    knife(c, kp[0], kp[1], (L.knife.a || 0) * 0.8);
    const np = toolPt(L.nail.x, L.nail.y); if (np[1] > -120) { const [P, Q] = L.nail.x < 480 ? MN_PATH.nailA : MN_PATH.nailB, near = 1 - cl((lerp(P[1], Q[1], cl((L.nail.x - P[0]) / (Q[0] - P[0]))) - L.nail.y) / 24); if (near > 0) { c.fillStyle = `rgba(22,40,42,${0.42 * near})`; c.beginPath(); c.ellipse(np[0] + 7, np[1] + 2, 13, 4, 0.1, 0, TAU); c.fill(); } hand(c, np[0], np[1]); if (np[1] > 130) T(c, L_('指甲', 'Fingernail'), np[0] + (currentLang === 'en' ? 92 : 54), np[1] - 40, C.coral, 26); }
    if (L.rub && n === 'rub') { const isN = L.nail.y > 0, q = isN ? np : kp; c.save(); c.strokeStyle = C.yellow; c.lineWidth = 3; c.lineCap = 'round'; [-1, 1].forEach(s => { const x = q[0] + s * (isN ? 26 : 44) + 6, y = q[1] + (isN ? 34 : 0) - s * (isN ? 0.6 : 1) * (kp && np && (isN ? np[0] : kp[0]) < 450 ? 9 : -5); const ar = () => { line(c, [[x - s * 13, y], [x + s * 7, y]]); line(c, [[x, y - 6], [x + s * 7, y], [x, y + 6]]); }; if (isN) { c.strokeStyle = 'rgba(13,32,26,0.85)'; c.lineWidth = 7; ar(); c.strokeStyle = C.yellow; c.lineWidth = 3; } ar(); }); c.restore(); }
    /* 礦物名稱：做完才揭曉 */
    const end = L.seen.end; T(c, end ? L_('A：方解石', 'A: calcite') : L_('礦物 A', 'Mineral A'), GA.x, 500, end ? C.yellow : C.white, 30); T(c, end ? L_('B：石英', 'B: quartz') : L_('礦物 B', 'Mineral B'), GB.x, 500, end ? C.cyan : C.white, 30);
    T(c, L_('白色磁磚', 'White tile'), 455, 500, C.dim, 22); T(c, L_('小刀片', 'Knife blade'), 84, 513, C.dim, 22);
    /* 護目鏡：從鉤子拿下來、往眼前靠近（畫面從鏡片裡看出去），之後一直戴著 */
    c.fillStyle = '#aab7b6'; c.beginPath(); c.arc(GO[0], GO[1] - 40, 5, 0, TAU); c.fill();
    if (L.gog < 1) { const k = kEase(cl(L.gog)); goggles(c, lerp(GO[0], 480, k), lerp(GO[1], 300, k), 1 + 9 * k * k, 1 - sm(0.72, 1, k)); if (L.gog <= 0) T(c, L_('護目鏡', 'Goggles'), GO[0], 120, C.dim, 22); }
    if (L.gog > 0.7) { c.save(); c.globalAlpha = 0.5 * cl((L.gog - 0.7) / 0.3); c.strokeStyle = '#1f6f86'; c.lineWidth = 8; e_rr(c, 2, 2, 956, 536, 26); c.stroke(); c.strokeStyle = '#8fe4f7'; c.lineWidth = 3; e_rr(c, 7, 7, 946, 526, 22); c.stroke(); c.restore(); }
    if (L.gog >= 1) T(c, L_('已戴護目鏡', 'Goggles on'), GO[0] - 8, 66, C.cyan, 22, 0, true);
    /* 放大鏡 */
    const want = n === 'scr' || n === 'acid'; L.loupe = cl(L.loupe + (want ? dt : -dt) * 2.5); const k = L.loupe;
    if (k > 0 && L.lk === 'scr') { const a = mapA(344, 353.5), b = mapB(603, 382); lens(c, LA_, a, k, g => g.drawImage(mcA, -100, -100, 200, 200)); lens(c, LB_, b, k, g => g.drawImage(mcB, -100, -100, 200, 200)); }
    if (k > 0 && L.lk === 'acid') { lens(c, LA_, [dA[0], dA[1] - 6], k, g => acidView(g, t, true)); lens(c, LB_, [dB[0], dB[1] - 5], k, g => acidView(g, t, false)); }
    if (k > 0.5) { c.save(); c.globalAlpha = (k - 0.5) * 2; const s = L.lk === 'scr'; T(c, s ? L_('刻出凹痕', 'A groove is cut') : L_('冒出二氧化碳氣泡', 'CO₂ bubbles'), LA_[0], 230, C.yellow, 25, 0, true); T(c, s ? L_('刀片的金屬粉，擦得掉', 'Metal powder, wipes off') : L_('沒有氣泡', 'No bubbles'), LB_[0], 230, C.cyan, 25, 0, true); c.restore(); }
    /* 上方一行字：正在做什麼／剛才看到什麼 */
    if (k <= 0 && L.gog <= 0 || (end && k <= 0)) {
      let s = null, col = C.yellow; if (n === 'rub') s = L.nail.y > 0 ? L_('用指甲來回刮（硬度約 2.5）', 'Scratch with a fingernail (~2.5)') : L_('用小刀片來回刻劃（硬度約 5.5）', 'Scratch with the blade (~5.5)');
      else if (!L.cur) { col = C.white; if (end) s = L_('較軟、滴酸會冒泡的是方解石', 'The softer one that fizzes is calcite'); else if (L.seen.knife) s = L_('小刀片：A 有刮痕，B 沒有', 'Blade: A is scratched, B is not'); else if (L.seen.nail) s = L_('指甲：兩塊都沒有刮痕', 'Fingernail: no mark on either'); else s = L_('哪一塊是方解石？哪一塊是石英？', 'Which is calcite? Which is quartz?'); }
      if (s) T(c, s, 420, 42, col, 32, 720, n === 'rub' && L.nail.y > 0);
    }
  }
  const cfg = LABS.mn.cfg; cfg.draw = draw;
  cfg.flow[0].zone = { x: 146, y: 236, w: 246, h: 226 };      /* 礦物 A */
  cfg.flow[2].zone = { x: 4, y: 446, w: 154, h: 50 };         /* 小刀片 */
  cfg.flow[3].zone = { x: 826, y: 268, w: 116, h: 208 };      /* 滴瓶 */
  window.MN_ART_1229 = { boxes };
})();
