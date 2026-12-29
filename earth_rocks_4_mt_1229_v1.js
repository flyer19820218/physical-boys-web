/* earth_rocks_4｜實驗台 mt「黏土壓扁看變質」實景畫面（只換畫圖；流程、步驟、狀態沿用頁面的 MT／mtInit／flow 與 L.cutA／cutB／wire／board／side／pa／pb）
   切土線往下切 → 前半塊滑開，看到切面與亮片 → 木板從上面壓：黏土面積不變、變扁，亮片不變長、只跟著黏土轉平 → B 從左右壓：亮片轉成直立。
   伸縮比例取自頁面的 mtA／mtB；亮片轉向的算法與頁面相同。A 壓完後，上方是真實板岩的示意。沒有畫手。不依賴 W5。掛載：放在頁面主程式之後。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.mt || typeof MT === 'undefined') return;
  const TAU = Math.PI * 2, C = { white: '#f6f3ea', yellow: '#ffe066', cyan: '#9fe6ff', warm: '#ffc08a' };
  const L_ = (zh, en) => tr(zh, en), cl = v => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const RT = new Float32Array(65536); { let s = 41229; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const h1 = (n, k) => RT[(n * 97 + k * 7919) & 65535];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const p = i & 255, q = (i + 1) & 255, r = (j & 255) << 8, s = ((j + 1) & 255) << 8; return lerp(lerp(RT[r | p], RT[r | q], f), lerp(RT[s | p], RT[s | q], f), g); };
  const mk = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; return v; };
  const lg = (c, x0, y0, x1, y1, st) => { const g = c.createLinearGradient(x0, y0, x1, y1); st.forEach(q => g.addColorStop(q[0], q[1])); return g; };
  const px = (w, h, f) => { const v = mk(w, h), g = v.getContext('2d'), im = g.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = f(x, y); if (!q) continue; const n = (y * w + x) * 4; d[n] = q[0]; d[n + 1] = q[1]; d[n + 2] = q[2]; d[n + 3] = q[3] === undefined ? 255 : q[3]; } g.putImageData(im, 0, 0); return v; };

  /* ═══ 位置：A 在左、B 在右；做 A 的時候鏡頭推近 ═══ */
  const R = 94, AX = 275, BXE = 770, BASE = 494, ZOOM = 1.5, TS = 300;

  /* ═══ 亮片（片狀礦物）：位置在單位圓裡，方向平均分配在 0～180° ═══ */
  function flakes(k) {
    const o = [], N = 92; for (let n = 0; o.length < N && n < 9000; n++) { const a = h1(n, k) * TAU, r = Math.sqrt(h1(n, k + 1)) * 0.93, u = Math.cos(a) * r, v = Math.sin(a) * r; if (o.every(p => Math.hypot(p.u - u, p.v - v) > 0.148)) o.push({ u, v }); }
    o.forEach((p, i) => { p.th = ((i * 37 % o.length) + 0.2 + 0.6 * h1(i, k + 2)) / o.length * Math.PI; p.l = R * (0.085 + 0.055 * h1(i, k + 3)); p.w = R * (0.017 + 0.012 * h1(i, k + 4)); p.g = h1(i, k + 5); }); return o;
  }
  const FA = flakes(3), FB = flakes(53);
  /* 一片雲母似的薄片：銀白、有亮邊與陰影 */
  function flake(g, x, y, a, l, w, k) {
    g.save(); g.translate(x, y); g.rotate(a); const p = () => { g.beginPath(); g.moveTo(-l, w * 0.2); g.lineTo(-l * 0.72, -w); g.lineTo(l * 0.8, -w * 0.9); g.lineTo(l, 0); g.lineTo(l * 0.66, w); g.lineTo(-l * 0.8, w * 0.9); g.closePath(); };
    const up = Math.cos(a) >= 0 ? 1 : -1; g.save(); g.rotate(-a); g.translate(0.7, 1.5); g.rotate(a); g.fillStyle = 'rgba(58,24,12,0.6)'; p(); g.fill(); g.restore();
    g.fillStyle = lg(g, -l, 0, l, 0, k < 0.5 ? [[0, '#9fb0b4'], [0.3, '#f4f8f6'], [0.55, '#c3cfd0'], [1, '#8f9fa4']] : [[0, '#c9d3d2'], [0.55, '#a9b8ba'], [0.78, '#fbfdf9'], [1, '#aab7b8']]); p(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.75)'; g.lineWidth = Math.max(0.5, w * 0.28); g.beginPath(); g.moveTo(-l * 0.7, -w * 0.75 * up); g.lineTo(l * 0.75, -w * 0.7 * up); g.stroke(); g.restore();
  }

  /* ═══ 黏土材質 ═══ */
  /* 切面：單位方塊貼圖，跟著黏土一起被拉伸 */
  const FACE = [0, 1].map(k => px(TS, TS, (x, y) => {
    const o = k * 60, w = 9 * n2(x / 60 + o, y / 60), m = 0.6 * n2(x / 46 + w * 0.35 + o, y / 30 + w * 0.3) + 0.4 * n2(x / 15 + o, y / 11), g = RT[(x * 73 + y * 1931 + k * 99) & 65535], s = 0.9 + 0.2 * m + 0.05 * (g - 0.5) + 0.05 * (n2(x / 40, y / 1.6 + o) - 0.5) - (n2(x / 3.2 + o, y / 3.2) > 0.9 ? 0.12 : 0); return [203 * s, 128 * s, 88 * s];
  }));
  /* 還沒切的外表：圓球、有捏過的凹凸 */
  const SKIN = [0, 1].map(k => {
    const D = 300, r = D / 2 - 1, hb = (x, y) => 5.4 * n2(x / 40 + k * 31, y / 40) + 1.5 * n2(x / 13 + k * 17, y / 13) + 0.3 * n2(x / 3.4, y / 3.4);
    const v = px(D, D, (x, y) => { const u = (x - D / 2) / r, w = (y - D / 2) / r, q = u * u + w * w; if (q >= 1) return null; const z = Math.sqrt(1 - q), bx = hb(x + 1, y) - hb(x, y), by = hb(x, y + 1) - hb(x, y); let nx = u - bx * 0.55, ny = w - by * 0.55; const m = Math.hypot(nx, ny, z), li = Math.max(0, (-0.46 * nx - 0.66 * ny + 0.6 * z) / m), rim = 0.13 * cl(ny) * (1 - z), s = 0.34 + 0.82 * li + rim + 0.05 * (RT[(x * 57 + y * 977) & 65535] - 0.5), sp = 26 * Math.pow(li, 14); return [205 * s + sp, 128 * s + sp, 88 * s + sp, 255 * cl((1 - Math.sqrt(q)) * r)]; });
    const g = v.getContext('2d'); for (let n = 0; n < 26; n++) { const a = h1(n, 91 + k) * TAU, q = Math.sqrt(h1(n, 93 + k)) * 0.86, z = Math.sqrt(1 - q * q); g.globalAlpha = 0.55 + 0.4 * z; flake(g, D / 2 + Math.cos(a) * q * r, D / 2 + Math.sin(a) * q * r, h1(n, 95 + k) * 3.1, 7 + 8 * z, 2.6, h1(n, 97)); } g.globalAlpha = 1; return v;
  });
  /* 木板（橫的一塊；直的用同一張轉 90 度） */
  const WOOD = px(700, 64, (x, y) => { const w = 7 * n2(x / 120, y / 24), a = n2(x / 260 + 4, y / 2.6 + w), b = n2(x / 60, y / 1.2 + 40), s = 0.8 + 0.26 * a + 0.12 * b + 0.04 * (RT[(x * 31 + y * 701) & 65535] - 0.5) - 0.2 * sm(0.9, 1, y / 64) + 0.14 * sm(0.1, 0, y / 64); return [196 * s, 146 * s, 88 * s]; });

  /* 背景：黑板色的牆＋深色木桌 */
  let BG = null;
  const bg = () => { if (BG) return BG; BG = mk(960, 540); const g = BG.getContext('2d'); g.drawImage(kBackground(MT.W, MT.H, MT.B), 0, 0); const w = px(960, 126, (x, y) => { const q = y / 126, r = q * q * 3 + q * 2.2, a = n2(x / 190 + 9 * Math.floor(r * 1.4), r * 9), b = n2(x / 60, r * 34), s = 0.62 + 0.5 * q + 0.34 * (a - 0.5) + 0.2 * (b - 0.5) + 0.05 * (RT[(x * 31 + y * 701) & 65535] - 0.5) - ((r * 1.4) % 1 < 0.045 ? 0.22 : 0); return [82 * s, 56 * s, 40 * s]; }); g.drawImage(w, 0, 414); g.fillStyle = 'rgba(196,146,100,0.35)'; g.fillRect(0, 413, 960, 1.6); return BG; };

  /* ═══ 真實的板岩：一片一片、邊緣裂得參差 ═══ */
  const SLATE = (() => {
    const W = 490, H = 262, v = mk(W, H), g = v.getContext('2d'); g.lineJoin = 'round';
    const sheet = (n, x0, x1, y, h, dep, sk) => { /* 上表面＋前緣 */
      const P = 16, lo = [], up = [], ba = []; for (let i = 0; i <= P; i++) { const x = lerp(x0, x1, i / P); lo.push([x, y + h + 1.6 * (h1(n * 20 + i, 61) - 0.5)]); up.push([x + 5 * (h1(n * 20 + i, 60) - 0.5), y + 2 * (h1(n * 20 + i, 62) - 0.5)]); ba.push([lerp(x0 + sk, x1 - sk * 0.7, i / P) + 6 * (h1(n * 20 + i, 63) - 0.5), y - dep + 4 * (h1(n * 20 + i, 64) - 0.5)]); }
      const poly = (a, b) => { g.beginPath(); a.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); b.slice().reverse().forEach(p => g.lineTo(p[0], p[1])); g.closePath(); }, q = 0.84 + 0.3 * h1(n, 65), f = (r, a, b, k) => `rgb(${r * q * k | 0},${a * q * k | 0},${b * q * k | 0})`;
      poly(up, ba); g.fillStyle = lg(g, x0, 0, x1, 0, [[0, f(112, 126, 140, 0.9)], [0.35, f(146, 162, 176, 1.02)], [0.62, f(112, 126, 140, 0.95)], [1, f(92, 104, 118, 0.86)]]); g.fill();
      g.save(); g.clip(); for (let i = 0; i < dep * 5; i++) { g.fillStyle = i % 3 ? 'rgba(224,236,244,0.13)' : 'rgba(24,32,40,0.16)'; g.fillRect(x0 + h1(i + n * 9, 66) * (x1 - x0), y - dep + h1(i + n * 9, 67) * dep, 8 + 34 * h1(i, 68), 1); } g.restore();
      poly(up, lo); g.fillStyle = lg(g, 0, y, 0, y + h, [[0, f(98, 110, 122, 1)], [0.5, f(74, 84, 96, 1)], [1, f(42, 49, 58, 1)]]); g.fill();
      g.save(); g.clip(); for (let i = 0; i < 60; i++) { g.fillStyle = i % 2 ? 'rgba(196,212,222,0.17)' : 'rgba(16,22,30,0.32)'; g.fillRect(x0 + h1(i + n * 60, 69) * (x1 - x0), y + h1(i + n * 60, 70) * h, 14 + 80 * h1(i + n, 71), 0.9); } g.restore();
      g.strokeStyle = 'rgba(206,222,232,0.55)'; g.lineWidth = 1; g.beginPath(); up.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
      g.strokeStyle = 'rgba(14,18,24,0.75)'; g.lineWidth = 1.2; g.beginPath(); lo.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.stroke();
    };
    let y = 250; for (let n = 0; y > 74; n++) { const h = 6 + 10 * h1(n, 72), k = (250 - y) / 176, a = 10 + 44 * k + 26 * h1(n, 73), b = W - 10 - 40 * k - 30 * h1(n, 74); y -= h; sheet(n, a, b, y, h, 34, 34); }
    g.save(); g.translate(150, y - 12); g.rotate(-0.075); sheet(40, -58, 236, -8, 8, 32, 30); g.restore(); return v;
  })();

  /* ═══ 形狀：圓 → 壓扁後上下（或左右）貼著木板變平；面積不變 ═══ */
  const areaK = n => { let s = 0; for (let i = 0; i < 200; i++) s += Math.pow(1 - Math.pow((i + 0.5) / 200, n), 1 / n); return s / 200; }, AK = []; for (let i = 0; i <= 60; i++) AK.push(areaK(2 + i * 0.05));
  function shape(p, side) {
    const s = side ? mtB(p) : mtA(p), n = 2 + 2.2 * sm(0, 0.55, p), q = (n - 2) / 0.05, i = Math.min(59, Math.floor(q)), k = Math.PI / 4 / lerp(AK[i], AK[i + 1], q - i);
    return { n, sx: s.sx, sy: s.sy, a: R * s.sx * (side ? 1 : k), b: R * s.sy * (side ? k : 1) };
  }
  const CS = []; for (let i = 0; i < 72; i++) CS.push([Math.cos(i / 72 * TAU), Math.sin(i / 72 * TAU)]);
  const spow = (v, e) => (v < 0 ? -Math.pow(-v, e) : Math.pow(v, e));
  function sup(c, x, y, a, b, n) { const e = 2 / n; c.beginPath(); CS.forEach((q, i) => { const X = x + a * spow(q[0], e), Y = y + b * spow(q[1], e); i ? c.lineTo(X, Y) : c.moveTo(X, Y); }); c.closePath(); }

  /* 影子 */
  function shade(c, x, w, k) { c.save(); c.translate(x, BASE + 1); c.scale(1, 0.1); const g = c.createRadialGradient(0, 0, w * 0.3, 0, 0, w * 1.28); g.addColorStop(0, `rgba(12,8,5,${0.72 * k})`); g.addColorStop(0.6, `rgba(12,8,5,${0.42 * k})`); g.addColorStop(1, 'rgba(12,8,5,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w * 1.28, 0, TAU); c.fill(); c.restore(); }
  /* 切開後留在桌上的那一半：後面的圓弧＋朝我們的切面 */
  function half(c, x, S, F, tex) {
    const cy = BASE - S.b, D = Math.min(R * 1.6, Math.max(S.a, R * 0.6)) * 0.14; shade(c, x, S.a, 1);
    for (let i = 22; i > 0; i--) { const q = i / 22, m = Math.sqrt(1 - q * q), k = 1.06 - 0.36 * q; c.fillStyle = `rgb(${214 * k | 0},${138 * k | 0},${97 * k | 0})`; const b = S.b * (S.n > 3 ? lerp(1, m, 0.12) : lerp(m, 1, 0.5 * (S.n - 2))); sup(c, x, BASE - S.b - D * q, S.a * m, b, S.n); c.fill(); }
    c.save(); sup(c, x, cy, S.a, S.b, S.n); c.clip(); c.drawImage(tex, x - S.a, cy - S.b, S.a * 2, S.b * 2);
    c.fillStyle = lg(c, 0, cy - S.b, 0, cy + S.b, [[0, 'rgba(255,226,190,0.16)'], [0.5, 'rgba(255,226,190,0)'], [1, 'rgba(70,28,12,0.3)']]); c.fillRect(x - S.a, cy - S.b, S.a * 2, S.b * 2);
    F.forEach(f => { const p = at(f, x, S); flake(c, p.x, p.y, p.a, f.l, f.w, f.g); }); c.restore();
    c.strokeStyle = 'rgba(92,42,22,0.55)'; c.lineWidth = 1.6; sup(c, x, cy, S.a, S.b, S.n); c.stroke(); c.save(); c.beginPath(); c.rect(x - S.a - 4, cy - S.b - 4, S.a * 2 + 8, S.b); c.clip(); c.strokeStyle = 'rgba(255,214,176,0.6)'; c.lineWidth = 1.3; sup(c, x, cy + 0.9, S.a - 1, S.b - 1, S.n); c.stroke(); c.restore();
  }
  /* 亮片在壓過的黏土裡的位置與方向（亮片本身不變長） */
  function at(f, x, S) { const r = Math.hypot(f.u, f.v) || 1e-6, cu = Math.abs(f.u / r), cv = Math.abs(f.v / r), k = Math.pow(Math.pow(cu, S.n) + Math.pow(cv, S.n), -1 / S.n); return { x: x + f.u * k * S.a, y: BASE - S.b + f.v * k * S.b, a: Math.atan2(S.sy * Math.sin(f.th), S.sx * Math.cos(f.th)) }; }
  function whole(c, x, i) { shade(c, x, R * 0.92, 1); c.drawImage(SKIN[i], x - R - 0.7, BASE - 2 * R - 0.7, 2 * R + 1.4, 2 * R + 1.4); }

  /* 切土線：兩個木柄拉緊的鋼線；在黏土裡的那段看不到 */
  function wire(c, x, w, part) {
    const u = (MT.base - w.y) / MT.R * R, off = cl((-u - 5) / 50), y = BASE - Math.max(-2, u), H = R + 52, dx = off * 90;
    c.save(); c.globalAlpha = 1 - sm(0.2, 1, off); c.translate(x + dx, 0);
    if (part === 0) { c.strokeStyle = '#eef4f4'; c.lineWidth = 2; c.beginPath(); c.moveTo(-H, y); c.lineTo(H, y); c.stroke(); }
    else [-1, 1].forEach(s => { c.fillStyle = lg(c, s * H - 8, 0, s * H + 8, 0, [[0, '#7c4f28'], [0.35, '#d6a066'], [1, '#6a4120']]); c.beginPath(); c.roundRect(s * H - 8, y - 24, 16, 48, 7); c.fill(); c.strokeStyle = 'rgba(240,246,246,0.9)'; c.lineWidth = 2; c.beginPath(); c.moveTo(s * H - 8, y - 2); c.lineTo(s * H + 8, y - 2); c.moveTo(s * H - 8, y + 1.5); c.lineTo(s * H + 8, y + 1.5); c.stroke(); });
    c.restore();
  }
  /* 上面的木板（前緣＋上表面） */
  const PH = 30, PW = 285;
  function plankTop(c, x, y) {
    c.fillStyle = lg(c, 0, y - PH - 20, 0, y - PH, [[0, '#a87c49'], [1, '#dcb27a']]); c.beginPath(); c.moveTo(x - PW, y - PH); c.lineTo(x - PW + 26, y - PH - 20); c.lineTo(x + PW - 26, y - PH - 20); c.lineTo(x + PW, y - PH); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(110,74,36,0.35)'; c.lineWidth = 1; for (let i = 1; i < 5; i++) { const q = i / 5; c.beginPath(); c.moveTo(x - PW + 26 * q, y - PH - 20 * q); c.lineTo(x + PW - 26 * q, y - PH - 20 * q + 1); c.stroke(); }
    c.drawImage(WOOD, x - PW, y - PH, PW * 2, PH); c.strokeStyle = 'rgba(74,46,20,0.8)'; c.lineWidth = 1.4; c.strokeRect(x - PW, y - PH, PW * 2, PH);
  }
  /* 兩邊的木板：先從上方放下來，再往中間靠 */
  const VH = 418, VT = 30;
  function plankSide(c, x, s, dy) {
    const x0 = s < 0 ? x - VT : x, y = BASE - VH + dy; if (dy > -8) shade(c, x0 + VT / 2, 30, 0.8);
    c.fillStyle = lg(c, x0, 0, x0 + VT, 0, [[0, '#c0925a'], [1, '#e0b880']]); c.beginPath(); c.moveTo(x0, y); c.lineTo(x0 + 6, y - 9); c.lineTo(x0 + VT - 6, y - 9); c.lineTo(x0 + VT, y); c.closePath(); c.fill();
    c.save(); c.translate(x0 + VT, y); c.rotate(Math.PI / 2); c.drawImage(WOOD, 0, 0, VH * 1.3, 64, 0, 0, VH, VT); c.restore(); c.strokeStyle = 'rgba(74,46,20,0.8)'; c.lineWidth = 1.4; c.strokeRect(x0, y, VT, VH);
  }
  function arrow(c, x0, y0, x1, y1, w) {
    const l = Math.hypot(x1 - x0, y1 - y0), h = Math.min(w * 2.1, l * 0.6); c.save(); c.translate(x0, y0); c.rotate(Math.atan2(y1 - y0, x1 - x0)); c.beginPath(); c.moveTo(0, -w / 2); c.lineTo(l - h, -w / 2); c.lineTo(l - h, -w * 1.25); c.lineTo(l, 0); c.lineTo(l - h, w * 1.25); c.lineTo(l - h, w / 2); c.lineTo(0, w / 2); c.closePath();
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(9,24,19,0.85)'; c.lineWidth = 5; c.stroke(); c.fillStyle = C.yellow; c.fill(); c.restore();
  }
  let boxes = [];
  function T(c, s, x, y, col, size, maxW) {
    c.save(); let z = size; const f = () => { c.font = `bold ${z}px "Noto Sans TC", "PingFang TC", "Microsoft JhengHei", sans-serif`; }; f(); while (maxW && c.measureText(s).width > maxW && z > 22) { z--; f(); } const w = c.measureText(s).width;
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 6; c.strokeStyle = 'rgba(9,24,19,0.88)'; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); if (c.globalAlpha > 0.5) boxes.push([s, x - w / 2, y - z * 0.55, x + w / 2, y + z * 0.55, z]); c.restore();
  }

  /* ═══ 主畫面 ═══ */
  const V = { cam: 0, st: 1, oa: 0, ob: 0, rk: 0 };
  function draw(c, t, dt, L) {
    boxes = []; window.MT_ART_1229.boxes = boxes; const n = L.cur ? L.cur.n : '', go = (k, to, d) => { const s = dt / d; V[k] = to > V[k] ? Math.min(to, V[k] + s) : Math.max(to, V[k] - s); };
    const done = L.pa >= 1 && n !== 'pressA' && n !== 'boardOut';
    go('cam', L.cutA > 0 && !done ? 1 : 0, 0.9); go('st', L.cutA > 0 ? 0 : 1, 0.9); go('rk', L.i >= 3 ? 1 : 0, 0.8);
    if (L.cutA < 1) V.oa = 0; else go('oa', 1, 1.1); if (L.cutB < 1) V.ob = 0; else go('ob', 1, 0.8);
    const k = sm(0, 1, V.cam), s0 = sm(0, 1, V.st), z = lerp(lerp(1, ZOOM, k), 1.4, s0), cx = lerp(lerp(AX, 480, k), 262, s0), BX = lerp(BXE, AX + 436 / 1.4, s0), sx = x => cx + (x - AX) * z, sy = y => BASE + (y - BASE) * z, SA = shape(L.pa, false), SB = shape(L.pb, true);
    c.save(); c.setLineDash([]); c.lineCap = 'butt';
    c.save(); c.translate(480, BASE); c.scale(z, z); c.drawImage(bg(), -480, -BASE); c.restore();
    const topA = BASE - 2 * SA.b, pT = MT.base - 2 * MT.R * SA.sy, bk = cl((pT - L.board.y) / (pT + 40)), by = lerp(topA, -10, bk), oa = V.oa * V.oa, ob = V.ob * V.ob;

    /* 真實的板岩 */
    if (V.rk > 0) { c.save(); c.globalAlpha = sm(0, 1, V.rk); c.shadowColor = 'rgba(6,14,11,0.7)'; c.shadowBlur = 14; c.shadowOffsetY = 5; c.fillStyle = lg(c, 0, 66, 0, 330, [[0, '#cfc8b6'], [0.62, '#b3aa95'], [0.63, '#9a8f78'], [1, '#857a64']]); c.fillRect(34, 66, 482, 264); c.shadowColor = 'transparent';
      const f = c.createRadialGradient(AX, 312, 40, AX, 312, 260); f.addColorStop(0, 'rgba(38,32,24,0.75)'); f.addColorStop(0.7, 'rgba(38,32,24,0.4)'); f.addColorStop(1, 'rgba(38,32,24,0)'); c.save(); c.beginPath(); c.rect(34, 66, 482, 264); c.clip(); c.translate(0, 312); c.scale(1, 0.09); c.translate(0, -312); c.fillStyle = f; c.fillRect(0, 0, 560, 640); c.restore();
      c.drawImage(SLATE, 46, 78, 458, 238); c.strokeStyle = C.white; c.lineWidth = 3; c.strokeRect(34, 66, 482, 264); T(c, L_('板岩：裂成一片一片', 'Slate splits into thin sheets'), AX, 354, C.white, 30, 470); c.restore(); }

    c.save(); c.translate(cx, BASE); c.scale(z, z); c.translate(-AX, -BASE);
    /* B */
    if (sx(BX - R - 70) < 960) {
      if (L.cutB > 0) half(c, BX, SB, FB, FACE[1]);
      if (L.side.d < 159.5) { const d0 = MT.R * SB.sx, q = cl((L.side.d - d0) / (160 - d0)), d = lerp(R * SB.sx, 170, Math.min(1, q / 0.5)), dy = -(VH + 100) * sm(0.45, 1, q); plankSide(c, BX - d, -1, dy); plankSide(c, BX + d, 1, dy); V.sd = d; }
      if (L.wire && L.i === 3) wire(c, BX, L.wire, 0);
      if (L.cutB < 1) whole(c, BX, 1); else if (V.ob < 1) whole(c, BX + 330 * ob, 1);
      if (L.wire && L.i === 3) wire(c, BX, L.wire, 1);
    }
    /* A */
    if (L.cutA > 0) half(c, AX, SA, FA, FACE[0]);
    if (bk < 1) plankTop(c, AX, by);
    if (L.wire && L.i === 0) wire(c, AX, L.wire, 0);
    if (L.cutA < 1) whole(c, AX, 0); else if (V.oa < 1) whole(c, AX - 430 * oa, 0);
    if (L.wire && L.i === 0) wire(c, AX, L.wire, 1);
    c.restore();

    /* 力的方向 */
    const P = L_('壓力', 'Pressure');
    if (n === 'pressA') { const y = sy(by - PH - 20) + 4; [-250, 0, 250].forEach(d => arrow(c, 480 + d, y - 62, 480 + d, y, 17)); T(c, P, 480 + 125, y - 32, C.yellow, 32, 180); }
    if (n === 'pressB') { [300, 420].forEach(y => { arrow(c, BX - V.sd - VT - 58, y, BX - V.sd - VT - 5, y, 16); arrow(c, BX + V.sd + VT + 58, y, BX + V.sd + VT + 5, y, 16); }); T(c, P, BX - 186, 250, C.yellow, 30, 106); }

    /* 文字 */
    const e = L_('亮片平躺', 'Flakes lie flat'), M = (s, col) => T(c, s, 480, 38, col || C.yellow, 36, 900);
    T(c, L_('黏土球 A', 'Clay ball A'), cx, 521, C.white, 26); if (sx(BX) < 875) T(c, L_('黏土球 B', 'Clay ball B'), sx(BX), 521, C.white, 26);
    if (L.i === 0) { if (!L.cur) M(L_('兩顆一樣的黏土球，裡面混了亮片', 'Two identical clay balls with flakes inside'), C.white); else if (V.oa < 0.6) M(L_('用切土線切成兩半', 'Slice it in half with a wire'), C.white); else M(L_('切面：亮片亂亂的', 'Cut face: flakes point every way')); }
    else if (L.i === 1) M(L_('從上面壓扁，亮片會怎麼排？', 'Press from above: how will the flakes lie?'));
    else if (L.i === 2) { if (!L.cur || n === 'boardIn') M(L_('用木板從上面慢慢壓', 'Press slowly with a board'), C.white); else if (n === 'pressA' && L.pa < 0.8) M(L_('黏土變扁，亮片跟著轉', 'The clay flattens and the flakes turn'), C.white); else M(L_('亮片平躺：跟壓力垂直', 'Flakes lie flat: perpendicular to the push')); }
    else if (L.i === 3) { if (!L.cur) M(L_('換 B：從左右兩邊壓', 'Now B: squeeze it from both sides'), C.white); else if (n === 'cutB' || n === 'wireAway' || n === 'set') M(L_('把 B 也切開', 'Slice B too'), C.white); else if (n === 'sideIn') M(L_('用兩片木板從左右壓', 'Two boards squeeze from the sides'), C.white); else if (n === 'pressB' && L.pb < 0.8) M(L_('黏土變高，亮片跟著轉', 'The clay rises and the flakes turn'), C.white); else M(L_('亮片直立：也跟壓力垂直', 'Flakes stand up: also perpendicular')); }
    else M(L_('亮片的排列，都跟壓力垂直', 'Flakes line up perpendicular to the push'));
    /* 亮片代表什麼 */
    if (V.oa > 0.9 && L.i <= 2 && V.cam > 0.95 && (!L.cur || n === 'lookA')) {
      let b = FA[0], bd = 9; FA.forEach(f => { const d = Math.hypot(f.u - 0.66, f.v + 0.3); if (d < bd) { bd = d; b = f; } }); const p = at(b, AX, SA), X = sx(p.x), Y = sy(p.y);
      c.strokeStyle = C.yellow; c.lineWidth = 3; c.beginPath(); c.arc(X, Y, 20, 0, TAU); c.moveTo(X + 20, Y); c.lineTo(728, 268); c.stroke();
      T(c, L_('亮片', 'Flakes'), 790, 268, C.yellow, 34, 200); T(c, L_('代表片狀礦物', 'stand for flat minerals'), 790, 312, C.white, 28, 300); T(c, L_('（例如雲母）', '(such as mica)'), 790, 350, C.white, 28, 300);
    }
    if (L.i >= 3 && V.cam < 0.05) { T(c, e, AX, 398, C.yellow, 32, 300); [-180, 180].forEach(d => arrow(c, AX + d, 378, AX + d, 426, 14)); }
    if (L.i >= 4) { T(c, L_('亮片直立', 'Stand upright'), BX - 146, 230, C.yellow, 32, 186); [300].forEach(y => { arrow(c, BX - 110, y, BX - 50, y, 15); arrow(c, BX + 110, y, BX + 50, y, 15); }); }
    c.restore();
  }
  window.MT_ART_1229 = { boxes, V };
  const cfg = LABS.mt.cfg; cfg.draw = draw;
  cfg.flow[0].zone = { x: 262 - 148, y: 216, w: 296, h: 286 };    /* A 球 */
  cfg.flow[2].zone = { x: 480 - 158, y: 200, w: 316, h: 302 };   /* 推近後的 A 切面 */
  cfg.flow[3].zone = { x: BXE - 112, y: 294, w: 224, h: 208 };    /* B 球 */
})();
