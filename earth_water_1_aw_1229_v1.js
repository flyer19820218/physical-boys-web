/* earth_water_1｜實驗台 aw「地層裡的自流井」實景大剖面（只換畫圖；流程、計時沿用頁面的 lv／rain／seep／wa／wb／line／pump）。
   左邊高山＝補注區（透水層露出地面）→ 山谷 → 山丘 → 平原；砂礫層（透水）夾在上下兩層頁岩（不透水）之間，往右下傾斜再變平。
   幾何全部由 S(x)（地面）、A1(x)／A2(x)（透水層頂、底）和 L.lv（水面高度）算出：
     補注區水面 215 ＝ 青色虛線 215；山丘井口約 144（比線高，水上不來）、平原井口約 316（比線低，自己湧出來）；
     抽水後虛線降到 360，比平原井口低，自流停止。噴泉高度隨「虛線－井口」的高度差變化，而且不會高過虛線。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.aw || typeof AW === 'undefined' || typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash, mix } = W5, TAU = Math.PI * 2, C = W5.COL;
  const L_ = (zh, en) => tr(zh, en), sm = (a, b, v) => ease((v - a) / (b - a));
  const W = 960, H = 540, DZ = 62, CYAN = '#6fe0ff', LV0 = 468, LV1 = 215, LV2 = 360, TH = 84;
  const PA = { x: 800, r: 10, up: 16 }, HB = { x: 480, r: 10, up: 14 }, PU = [704, 905];   /* 平原井、山丘井、附近的抽水井 */

  /* ═══ 曲線 ═══ */
  function curve(P) {
    const n = P.length, d = [], m = [];
    for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]));
    const f = x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++;
      const h = P[i + 1][0] - P[i][0], u = (x - P[i][0]) / h, v = 1 - u;
      return P[i][1] * (1 + 2 * u) * v * v + m[i] * h * u * v * v + P[i + 1][1] * u * u * (3 - 2 * u) - m[i + 1] * h * u * u * v; };
    const tab = []; for (let x = 0; x <= W; x++) tab.push(f(x));
    return x => { x = Math.max(0, Math.min(W - 0.001, x)); const i = Math.floor(x); return lerp(tab[i], tab[i + 1], x - i); };
  }
  const S = curve([[0, 104], [70, 118], [130, 140], [190, 172], [235, 203], [300, 258], [345, 286], [380, 290], [415, 260], [450, 186], [480, 158], [530, 150], [580, 160], [622, 212], [655, 272], [690, 317], [740, 330], [800, 332], [960, 336]]);
  const A1 = curve([[0, -130], [130, 56], [190, 135], [235, 203], [300, 296], [370, 372], [440, 400], [520, 405], [960, 407]]), A2 = x => A1(x) + TH;
  const root = (f, a, b) => { for (let i = 0; i < 24; i++) { const m = (a + b) / 2; if (f(m) > 0) b = m; else a = m; } return (a + b) / 2; };   /* f 由負變正 */
  const X0 = root(x => A2(x) - S(x), 60, 200), X1 = root(x => A1(x) - S(x), 200, 290);       /* 透水層露出地面的範圍 */
  const top = Q => S(Q.x) - Q.up, bot = Q => A1(Q.x) + 58;
  const gushK = (s, lv) => sm(0.8, 1, s.r) * clamp01((top(PA) - lv) / (top(PA) - LV1));
  const water = (Q, s, lv) => lerp(bot(Q), Math.max(lv, top(Q)), clamp01(s.r / 0.8));

  /* ═══ 地形高度場 ═══ */
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = ease(x - i), g = ease(y - j), h = (a, b) => hash(a * 1.37 + b * 57.31);
    return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g); };
  const ridge = (x, z) => { let s = 0, a = 0.55, q = 1; for (let o = 0; o < 4; o++) { s += a * (1 - Math.abs(2 * n2(x * q / 62 + o * 9, z * q * 2.6 + o * 5) - 1)); a *= 0.5; q *= 2.1; } return s; };
  const G = (x, z) => {
    let y = S(x);
    y -= 66 * Math.pow(1 - sm(10, 262, x), 1.1) * z * (0.25 + 1.0 * ridge(x + 13, z)) * (1.25 - 0.4 * z);
    y += Math.max(0, 300 - y) * 0.62 * z * z * sm(385, 430, x);                            /* 山丘往後面慢慢變低，像一座圓丘 */
    return y;
  };
  const scr = (x, z) => [x, G(x, z) - z * DZ];

  /* ═══ 離屏圖 ═══ */
  const SC = 2, store = {};
  const vg = (g, y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
  const h3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mx = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const canvas = (h) => { const m = document.createElement('canvas'); m.width = W * SC; m.height = h * SC; const g = m.getContext('2d'); g.scale(SC, SC); return [m, g]; };
  const FOREST = h3('#3f8246'), GRASS = h3('#7db653'), F1 = h3('#a9c95e'), F2 = h3('#64a451'), F3 = h3('#8fbf57'), HAZE = h3('#a9cdd2'), GRAV = h3('#cfb07a'), TREES = ['#3f8a49', '#347a40', '#5aa04e'];
  const outK = (x, z) => sm(X0 - 5, X0 + 5, x + 9 * (n2(z * 7, 3) - 0.5)) * (1 - sm(X1 - 5, X1 + 5, x + 9 * (n2(z * 7, 8) - 0.5)));

  function scenery() {
    const [m, g] = canvas(400);
    [[190, 34, 90, '#4d7f86'], [226, 20, 50, '#3d6f63']].forEach(([y, a, w, col], i) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, 300); for (let x = 0; x <= W; x += 3) g.lineTo(x, y - a * (n2(x / w + 3 + i * 7, 2) * 1.5 + n2(x / w * 2.7, 5 + i) * 0.6 - 0.7)); g.lineTo(W, 300); g.closePath(); g.fill(); });
    g.fillStyle = vg(g, 170, 275, [[0, 'rgba(200,222,220,0)'], [1, 'rgba(200,222,220,0.45)']]); g.fillRect(0, 170, W, 110);
    const NZ = 96, w1 = W + 2, Y = new Float32Array(w1 * (NZ + 1));
    for (let j = 0; j <= NZ; j++) for (let i = 0; i < w1; i++) Y[j * w1 + i] = G(i, j / NZ);
    const d0 = g.getImageData(0, 0, W * SC, 400 * SC), d = d0.data;
    for (let px = 0; px < W * SC; px++) {
      const x = px / SC, i = Math.floor(x), f = x - i; let yb = null;
      for (let q = 0; q <= NZ * 2; q++) {
        const zz = q / 2, j = Math.min(NZ - 1, Math.floor(zz)), e = zz - j, z = zz / NZ, at = (a, b) => Y[b * w1 + a];
        const y0 = lerp(lerp(at(i, j), at(i + 1, j), f), lerp(at(i, j + 1), at(i + 1, j + 1), f), e), y = Math.round((y0 - z * DZ) * SC);
        if (yb === null) yb = y + 1; if (y >= yb) continue;
        const i1 = Math.min(w1 - 1, i + 1), i0 = Math.max(0, i - 1), j1 = Math.min(NZ, j + 2), j0 = Math.max(0, j - 1);
        const gx = -(at(i1, j) - at(i0, j)) / (i1 - i0), gz = -(at(i, j1) - at(i, j0)) / ((j1 - j0) / NZ * 170);
        const sh = 0.46 + 0.74 * Math.max(0, (gx * 0.55 + gz * 0.42 + 0.68) / Math.hypot(gx, gz, 1)), n = n2(x / 4, z * 46), nn = n2(x / 17, z * 9);
        let col = mx(GRASS, FOREST, 0.25 + 0.4 * nn);
        if (x < 300) col = mx(col, FOREST, 0.7 * (1 - sm(230, 300, x)));
        if (x > 680) { const u = (x + z * 60) / 52, v = z * 4.2, ci = Math.floor(u), cj = Math.floor(v), k = hash(ci * 7.3 + cj * 31.7 + 2), fc = k < 0.34 ? F1 : k < 0.67 ? F2 : F3, edge = u - ci < 0.05 || v - cj < 0.1; col = mx(col, edge ? FOREST : fc, sm(680, 716, x) * 0.85); }
        const o = outK(x, z); if (o > 0) { const p = n2(x / 2.6, z * 60); col = mx(col, mx(GRAV, [128, 100, 66], p > 0.62 ? 0.75 : p < 0.3 ? -0.25 : 0.1), 0.95 * o); }
        const k = sh * (0.93 + 0.14 * n); col = mx([col[0] * k, col[1] * k, col[2] * k], HAZE, 0.34 * z * z);
        for (let yy = Math.max(0, y); yy < yb; yy++) { const p = (yy * W * SC + px) * 4; d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = 255; }
        yb = y;
      }
    }
    g.putImageData(d0, 0, 0);
    const things = [], homes = [[352, 0.5, 24, 16, 1], [742, 0.62, 27, 18, 0], [768, 0.84, 23, 15, 1], [852, 0.6, 28, 19, 2]];
    homes.forEach(h => things.push({ z: h[1], f: () => house(g, h) }));
    for (let i = 0; i < 420; i++) {
      const hill = i < 230, x = hill ? hash(i + 11) * 300 - 4 : 300 + hash(i + 11) * 660, z = 0.05 + hash(i + 700) * 0.93, s = lerp(1.15, 0.62, z) * (0.8 + 0.45 * hash(i + 90)) * (hill ? 8.4 : 7.4);
      if (outK(x - 5, z) + outK(x + 5, z) > 0.1) continue;
      if (!hill && (n2(x / 40 + 7, z * 3) < (x > 690 ? 0.6 : 0.42) || z < (x > 690 ? 0.45 : 0.25))) continue;
      const [a, b] = scr(x, z); if (homes.some(q => { const r = scr(q[0], q[1]); return Math.abs(r[0] + 6 - a) < q[2] * 0.95 + s && b - r[1] < 26 && b - r[1] > -14; })) continue;
      things.push({ z, f: () => tree(g, a, b, s, TREES[i % 3], i) });
    }
    for (let i = 0; i < 70; i++) { const x = X0 + 6 + hash(i + 3) * (X1 - X0 - 12), z = hash(i + 31) * 0.95, r = lerp(3.6, 1.6, z) * (0.6 + 0.7 * hash(i + 60)); things.push({ z, f: () => { const [a, b] = scr(x, z); g.fillStyle = 'rgba(40,30,18,0.35)'; g.beginPath(); g.ellipse(a + 1, b + 0.8, r * 1.3, r * 0.6, 0, 0, TAU); g.fill(); W5.ball(g, a, b - r * 0.4, r, ['#d9bd88', '#b9a583', '#a89c8a'][i % 3]); } }); }
    things.sort((a, b) => b.z - a.z).forEach(o => o.f());
    return m;
  }
  function tree(g, a, b, s, col, i) {
    g.fillStyle = 'rgba(16,40,26,0.34)'; g.beginPath(); g.ellipse(a + s * 0.5, b, s * 1.1, s * 0.34, 0, 0, TAU); g.fill();
    g.strokeStyle = '#5d4630'; g.lineWidth = s * 0.24; g.beginPath(); g.moveTo(a, b); g.lineTo(a, b - s); g.stroke();
    [[-0.5, -1.15, 0.62], [0.52, -1.1, 0.6], [0, -1.35, 0.78], [-0.12, -1.95, 0.58]].forEach(([x, y, r]) => { const cx = a + x * s, cy = b + y * s, q = r * s, e = g.createRadialGradient(cx - q * 0.35, cy - q * 0.45, q * 0.1, cx, cy, q);
      e.addColorStop(0, mix(col, '#f4f7c8', 0.42)); e.addColorStop(0.5, col); e.addColorStop(1, mix(col, '#12301f', 0.5)); g.fillStyle = e; g.beginPath(); g.arc(cx, cy, q, 0, TAU); g.fill(); });
  }
  function house(g, [x, z, w, h, v]) {
    const [a, b] = scr(x, z), q = w * 0.5, wall = ['#efe3cb', '#e6d3b2', '#dde6e4'][v], roof = ['#c8553d', '#b5653a', '#54788f'][v], up = q * 0.4;
    g.fillStyle = 'rgba(20,40,28,0.35)'; g.beginPath(); g.ellipse(a + q * 0.7, b + 1, w * 0.95, 4, 0, 0, TAU); g.fill();
    g.fillStyle = mix(wall, '#3a4a4c', 0.35); poly(g, [[a + w / 2, b], [a + w / 2 + q, b - up], [a + w / 2 + q, b - h - up], [a + w / 2, b - h]]); g.fill();
    g.fillStyle = vg(g, b - h, b, [[0, mix(wall, '#ffffff', 0.25)], [1, wall]]); g.fillRect(a - w / 2, b - h, w, h);
    const hh = w * 0.42; g.fillStyle = mix(wall, '#7a6a50', 0.1); poly(g, [[a - w / 2, b - h + 0.4], [a, b - h - hh], [a + w / 2, b - h + 0.4]]); g.fill();
    g.fillStyle = roof; poly(g, [[a, b - h - hh - 2], [a + q, b - h - hh - up - 2], [a + w / 2 + q + 3, b - h - up + 2], [a + w / 2 + 3, b - h + 2]]); g.fill();
    g.strokeStyle = mix(roof, '#2a1c18', 0.3); g.lineWidth = 2.6; g.beginPath(); g.moveTo(a - w / 2 - 3, b - h + 2); g.lineTo(a, b - h - hh - 1); g.lineTo(a + w / 2 + 3, b - h + 2); g.stroke();
    g.fillStyle = '#3f6577'; g.fillRect(a - w * 0.36, b - h * 0.78, w * 0.24, h * 0.34); g.fillRect(a + w * 0.16, b - h * 0.78, w * 0.24, h * 0.34); g.fillStyle = '#6b4a2f'; g.fillRect(a - w * 0.07, b - h * 0.62, w * 0.17, h * 0.62);
  }

  /* 地下剖面：rock＝上下兩層頁岩＋乾的砂礫；wet＝孔隙充滿水的砂礫 */
  const band = (g, d) => { g.beginPath(); for (let x = 0; x <= W; x += 3) x ? g.lineTo(x, A1(x) - d) : g.moveTo(x, A1(x) - d); for (let x = W; x >= 0; x -= 3) g.lineTo(x, A2(x) + d); g.closePath(); };
  const groundPath = g => { g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 2) g.lineTo(x, S(x)); g.lineTo(W, H); g.closePath(); };
  let grains = null;
  function grainList() {
    if (grains) return grains; const big = [], out = [], ok = (x, y, r) => y > S(x) + r * 0.7 && y > A1(x) + r * 0.6 && y < A2(x) - r * 0.6;
    for (let i = 0; i < 420; i++) { const x = hash(i + 5) * W, y = A1(x) + hash(i + 505) * TH, r = 7.5 + hash(i + 905) * 4.5; if (!ok(x, y, r * 1.3) || big.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2] + r + 2)) continue; big.push([x, y, r, i]); }
    let k = 0; for (let y = 100, j = 0; y < 500; y += 9.6, j++) for (let x = (j % 2) * 5.8; x < W + 6; x += 11.6) { k++; const px = x + (hash(k) - 0.5) * 3.4, py = y + (hash(k + 7000) - 0.5) * 3, r = 3.7 + hash(k + 3000) * 1.7; if (!ok(px, py, r) || big.some(b => Math.hypot(b[0] - px, b[1] - py) < b[2] + r - 0.6)) continue; out.push([px, py, r, k]); }
    grains = out.concat(big); return grains;
  }
  function section(wet) {
    const [m, g] = canvas(H); g.save(); groundPath(g); g.clip();
    if (!wet) {
      g.fillStyle = vg(g, 110, H, [[0, '#77747d'], [0.6, '#5f5d67'], [1, '#403f49']]); g.fillRect(0, 0, W, H);
      const beds = (f, n, dir) => { for (let j = 1; j < n; j++) { g.strokeStyle = j % 3 ? 'rgba(24,24,32,0.4)' : 'rgba(196,194,204,0.26)'; g.lineWidth = j % 3 ? 1.3 : 1.9; g.beginPath(); for (let x = 0; x <= W; x += 6) { const y = f(x) + dir * (j * 7.6 + 2.4 * n2(x / 34, j * 3)); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); } };
      beds(A1, 36, -1); beds(A2, 62, 1);
      for (let i = 0; i < 260; i++) { const x = hash(i + 41) * W, up = i % 2, d = 8 + hash(i + 141) * (up ? 240 : 300), l = 12 + hash(i) * 30, f = q => up ? A1(q) - d : A2(q) + d; g.strokeStyle = i % 4 < 2 ? 'rgba(212,210,220,0.17)' : 'rgba(20,20,28,0.3)'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(x, f(x)); g.lineTo(x + l / 2, f(x + l / 2)); g.lineTo(x + l, f(x + l)); g.stroke(); }
    }
    g.save(); band(g, 0); g.clip();
    g.fillStyle = wet ? vg(g, 200, 490, [[0, '#2f9be6'], [1, '#1767ae']]) : vg(g, 110, 490, [[0, '#54402a'], [1, '#3b2c1c']]); g.fillRect(0, 0, W, H);
    const cols = wet ? ['#a9b7a4', '#8fa5a4', '#b9b79a', '#7f98a3'] : ['#dcbd86', '#c9a56c', '#e6cf9f', '#b59a78', '#a89a86'];
    grainList().forEach(([x, y, r, k]) => { const col = cols[k % cols.length], e = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); e.addColorStop(0, mix(col, '#ffffff', 0.45)); e.addColorStop(0.55, col); e.addColorStop(1, mix(col, wet ? '#0f3f6c' : '#3d2a16', 0.55)); g.fillStyle = e; g.beginPath(); g.ellipse(x, y, r * 1.06, r * 0.93, hash(k + 9) * 3, 0, TAU); g.fill(); });
    g.restore();
    if (!wet) { g.strokeStyle = 'rgba(28,26,32,0.8)'; g.lineWidth = 2.6; [A1, A2].forEach(f => { g.beginPath(); for (let x = 0; x <= W; x += 3) x ? g.lineTo(x, f(x)) : g.moveTo(x, f(x)); g.stroke(); }); }
    g.restore(); return m;
  }

  /* ═══ 每格 ═══ */
  const trace = (c, f, x0, x1, first) => { for (let x = x0; ; x = Math.min(x1, x + 4)) { first ? c.moveTo(x, f(x)) : c.lineTo(x, f(x)); first = false; if (x >= x1) break; } };
  const hexmix = (a, b, k) => '#' + h3(a).map((v, i) => Math.round(lerp(v, h3(b)[i], k)).toString(16).padStart(2, '0')).join('');
  function sky(c, rain) {
    const col = i => hexmix(['#1d5674', '#5f9fb4', '#bcd9d8'][i], ['#1b3543', '#46636f', '#93a9aa'][i], rain);
    c.fillStyle = vg(c, 0, 270, [[0, col(0)], [0.55, col(1)], [1, col(2)]]); c.fillRect(0, 0, W, 340);
  }
  function puff(dark) {
    const [m, g] = canvas(110), hi = dark ? '#8d9ca5' : '#f4f8f8', md = dark ? '#657680' : '#d5e1e4', lo = dark ? '#43525c' : '#a5bac3';
    [[42, 64, 25], [78, 46, 34], [124, 38, 37], [170, 46, 33], [208, 64, 24], [100, 68, 27], [150, 68, 28], [186, 70, 21], [64, 72, 21]].forEach(([x, y, q]) => { const e = g.createRadialGradient(x - q * 0.3, y - q * 0.5, 2, x, y, q); e.addColorStop(0, hi); e.addColorStop(0.6, md); e.addColorStop(1, lo); g.fillStyle = e; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); });
    return m;
  }
  function clouds(c, rain) {
    const put = (im, x, y, k, a) => { if (a <= 0.01) return; c.globalAlpha = a; c.drawImage(im, 0, 0, 250 * SC, 110 * SC, x, y, 250 * k, 110 * k); };
    c.save(); put(store.light, 104, -4, 0.92, 1 - rain); put(store.dark, 20, -22, 0.9, rain); put(store.dark, 176, -20, 0.8, rain); put(store.dark, 92, -10, 0.98, rain); c.restore();
  }
  function rainfall(c, t, k) {
    if (k <= 0.01) return; c.lineCap = 'round';
    for (let i = 0; i < 90; i++) { const x = 46 + hash(i + 5) * 288, z = Math.pow(hash(i + 300), 1.3) * 0.9, y1 = G(x, z) - z * DZ, y0 = 66, Q = Math.max(10, y1 - y0), u = (t * 400 / Q + hash(i + 900)) % 1, y = y0 + u * Q, al = (0.5 + 0.42 * (1 - z)) * k; if (y1 < y0 + 6) continue;
      c.strokeStyle = 'rgba(214,240,255,' + al.toFixed(3) + ')'; c.lineWidth = lerp(2.4, 1.3, z); c.beginPath(); c.moveTo(x, Math.max(y0, y - lerp(17, 10, z))); c.lineTo(x - 1.6, y); c.stroke();
      if (u < 0.12) { c.lineWidth = 1.3; c.strokeStyle = 'rgba(235,249,255,' + (0.8 * k * (1 - u / 0.12)).toFixed(3) + ')'; c.beginPath(); c.ellipse(x, y1, 1.5 + u * 40, 0.7 + u * 14, 0, 0, TAU); c.stroke(); } }
    c.lineCap = 'butt';
  }
  const PATHS = []; for (let i = 0; i < 26; i++) { const v = 0.1 + 0.8 * ((i * 0.618) % 1); PATHS.push({ v, x0: root(x => A1(x) + TH * v - S(x), 60, 290) }); }
  /* 雨水從露出地面的砂礫滲進去，順著透水層往下流到水面 */
  function infil(c, t, k, lv) {
    if (k <= 0.01) return;
    c.save(); groundPath(c); c.clip(); band(c, -1); c.clip(); c.globalAlpha = k; c.fillStyle = 'rgba(30,110,180,0.45)'; c.fillRect(0, 0, W, lv);
    PATHS.forEach((p, i) => { const f = x => A1(x) + TH * p.v, xe = root(x => f(x) - lv, p.x0 - 1, 560); if (xe - p.x0 < 6) return;
      for (let q = 0; q < 2; q++) { const u = (t * 60 / (xe - p.x0 + 30) + hash(i + 80) + q / 2) % 1, x = lerp(p.x0, xe, u), y = f(x), an = Math.atan2(f(x + 2) - y, 2);
        if (y > lv - 3 || (q && xe - p.x0 < 60)) continue; c.save(); c.translate(x, y); c.rotate(an - Math.PI / 2); c.fillStyle = 'rgba(222,246,255,' + (0.95 * Math.min(1, u * 8, (1 - u) * 8)).toFixed(3) + ')'; c.beginPath(); c.moveTo(0, -7); c.quadraticCurveTo(5, 1, 0, 4.5); c.quadraticCurveTo(-5, 1, 0, -7); c.fill(); c.restore(); } });
    c.restore();
  }
  /* 地下水的流動：只有正在裝水、湧水或抽水時才流；終點是正在出水的井 */
  function flowing(c, t, seep, gush, pump, lv) {
    const k = Math.max(seep, gush, pump); if (k <= 0.01) return; const xs = root(x => A1(x) + TH * 0.5 - lv, 120, 560);
    PATHS.concat(PATHS.slice(0, 10)).forEach((p, i) => { const j = i % 3, xe = pump > 0.3 ? (gush > 0.02 && j === 2 ? PA.x : PU[j % 2]) : gush > 0.02 ? PA.x : 950, u = (t * 0.075 + hash(i + 12)) % 1, x = lerp(xs + 4, xe, u), e = sm(0.9, 1, u), y = lerp(A1(x) + TH * p.v, seep > 0.02 ? A1(x) + TH * p.v : A1(x) + 46, e);
      if (y < lv + 6 || Math.abs(x - HB.x) < 16) return; const an = Math.atan2(A1(x + 2) - A1(x - 2), 4);
      c.save(); c.translate(x, y); c.rotate(an); c.fillStyle = 'rgba(226,247,255,' + (0.92 * k * Math.min(1, u * 12, (1 - u) * 12)).toFixed(3) + ')'; c.beginPath(); c.moveTo(7, 0); c.quadraticCurveTo(0, -5, -5, 0); c.quadraticCurveTo(0, 5, 7, 0); c.fill(); c.restore(); });
  }
  /* 井：把井切開，看得到井管和井裡的水；進到透水層的那一段有孔 */
  function shaft(c, Q, depth, wy) {
    const g0 = top(Q), B = bot(Q), yd = lerp(S(Q.x), B, depth), r = Q.r, w = 4;
    c.fillStyle = '#121a1a'; c.fillRect(Q.x - r, g0, r * 2, yd - g0); c.fillStyle = 'rgba(140,170,170,0.2)'; c.fillRect(Q.x - r + 3, g0, 3, yd - g0);
    if (wy !== null && wy < yd - 0.5) { c.fillStyle = vg(c, wy, B, [[0, '#62c9f8'], [1, '#1c6fb4']]); c.fillRect(Q.x - r, wy, r * 2, yd - wy); c.fillStyle = '#eafaff'; c.fillRect(Q.x - r, wy - 1.2, r * 2, 2.6); }
    [-1, 1].forEach(s => { const x = Q.x + s * (r + w / 2) - w / 2; c.fillStyle = s < 0 ? '#dfe5e2' : '#aeb7b4'; c.fillRect(x, g0, w, yd - g0); c.fillStyle = '#1f7fc4'; for (let y = A1(Q.x) + 8; y < yd - 6; y += 10) c.fillRect(x, y, w, 4); });
    if (depth >= 1) { c.fillStyle = '#6d5a40'; c.fillRect(Q.x - r - w, B - 1, (r + w) * 2, 3.5); }
  }
  function pad(c, x, y, w) { c.fillStyle = '#8f9894'; poly(c, [[x - w, y + 2], [x - w + 6, y - 6], [x + w, y - 6], [x + w, y + 2]]); c.fill(); c.fillStyle = '#c3cac6'; poly(c, [[x - w + 6, y - 6], [x - w + 11, y - 11], [x + w + 3, y - 11], [x + w, y - 6]]); c.fill(); }
  function headPlain(c) { const x = PA.x, y = S(x); pad(c, x, y, 25); const g = c.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, '#8d9b98'); g.addColorStop(0.35, '#f1f6f3'); g.addColorStop(1, '#73807d'); c.fillStyle = g; c.fillRect(x - 14, y - 16, 28, 8); c.fillRect(x - 17, y - 10, 34, 4); }
  function headHill(c) {
    const x = HB.x, y = S(x); pad(c, x, y, 25); const g = c.createLinearGradient(x - 14, 0, x + 14, 0); g.addColorStop(0, '#2f7d64'); g.addColorStop(0.35, '#7fd0b0'); g.addColorStop(1, '#1f5746');
    c.fillStyle = g; c.fillRect(x - 15, y - 15, 30, 6); c.fillRect(x - 7, y - 42, 14, 30); c.fillRect(x - 9.5, y - 45, 19, 5);
    c.strokeStyle = '#2f7d64'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 6, y - 32); c.lineTo(x + 18, y - 32); c.lineTo(x + 19, y - 26); c.stroke(); c.lineWidth = 3.5; c.beginPath(); c.moveTo(x, y - 44); c.lineTo(x, y - 51); c.lineTo(x - 24, y - 39); c.stroke(); c.lineCap = 'butt';
  }
  /* 鑽井架 */
  function rig(c, t, R, Q) {
    if (!R || R.k <= 0.01) return; const x = Q.x, y = S(x), ap = y - 84, yd = lerp(y, bot(Q), R.s.d), spin = R.s.d > 0 && R.s.d < 1;
    c.save(); c.globalAlpha = R.k; c.lineCap = 'round';
    c.strokeStyle = '#d9dfe2'; c.lineWidth = 4.5; c.beginPath(); c.moveTo(x, ap + 6); c.lineTo(x, yd - 10); c.stroke();
    if (spin) { c.strokeStyle = 'rgba(60,72,78,0.8)'; c.lineWidth = 1.6; for (let q = ap + 10 + (t * 40) % 12; q < yd - 12; q += 12) { c.beginPath(); c.moveTo(x - 2.4, q); c.lineTo(x + 2.4, q + 4); c.stroke(); } }
    c.fillStyle = vg(c, yd - 14, yd + 4, [[0, '#f0c55a'], [1, '#9c6a1e']]); poly(c, [[x - 9, yd - 12], [x + 9, yd - 12], [x + 5, yd], [x, yd + 4], [x - 5, yd]]); c.fill();
    c.strokeStyle = '#8f3a22'; c.lineWidth = 6; const legs = () => { c.beginPath(); c.moveTo(x - 27, y + 1); c.lineTo(x - 3, ap); c.lineTo(x + 3, ap); c.lineTo(x + 27, y + 1); c.moveTo(x - 19, y - 28); c.lineTo(x + 19, y - 28); c.moveTo(x - 12, y - 54); c.lineTo(x + 12, y - 54); c.moveTo(x - 19, y - 28); c.lineTo(x + 12, y - 54); c.moveTo(x + 19, y - 28); c.lineTo(x - 12, y - 54); c.stroke(); };
    legs(); c.strokeStyle = '#ee8452'; c.lineWidth = 3; legs(); W5.ball(c, x, ap, 6, '#ffd05a');
    if (spin) for (let i = 0; i < 10; i++) { const u = (t * 1.6 + i / 10) % 1, s = i % 2 ? 1 : -1; c.fillStyle = 'rgba(176,164,150,' + (0.9 * (1 - u)).toFixed(3) + ')'; c.beginPath(); c.arc(x + s * (13 + 24 * u), y - 2 - 20 * Math.sin(u * Math.PI) * (0.5 + hash(i)), 2.4, 0, TAU); c.fill(); }
    c.restore();
  }
  /* 自流井湧出來的水：水柱高度跟著「虛線－井口」的高度差，不會高過虛線 */
  function fountain(c, t, k) {
    if (k <= 0.01) return; const x = PA.x, y0 = top(PA), g = S(x), h = 6 + 48 * k, ap = y0 - h, on = Math.min(1, k * 4);
    c.save(); c.globalAlpha = on;
    /* 流過田地的水 */
    c.lineCap = c.lineJoin = 'round'; const P = []; for (let i = 0; i <= 26; i++) { const u = i / 26 * lerp(0.25, 1, k), q = x + 4 + u * 156, z = 0.05 + 0.28 * u + 0.03 * Math.sin(u * 9); P.push([q, G(Math.min(W, q), z) - z * DZ]); }
    const go = () => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
    c.strokeStyle = 'rgba(16,72,112,0.8)'; c.lineWidth = 4 + 6 * k; go(); c.strokeStyle = '#36aee8'; c.lineWidth = 2 + 5.5 * k; go(); c.strokeStyle = 'rgba(240,252,255,0.9)'; c.lineWidth = 1.6; c.setLineDash([9, 17]); c.lineDashOffset = -t * 50; go(); c.setLineDash([]);
    c.fillStyle = 'rgba(70,180,235,0.9)'; c.beginPath(); c.ellipse(x, g - 3, 26 + 20 * k, 4 + 3.5 * k, 0, 0, TAU); c.fill(); c.strokeStyle = 'rgba(236,250,255,0.8)'; c.lineWidth = 1.4; c.stroke();
    W5.glow(c, x, y0 - h * 0.6, 40 + 20 * k, '#bdf0ff', 0.5);
    /* 水幕：兩邊落下 */
    [-1, 1].forEach(s => { for (let j = 0; j < 4; j++) { const sp = (12 + j * 9) * (0.45 + 0.55 * k); c.strokeStyle = 'rgba(150,216,248,' + (0.75 - j * 0.12) + ')'; c.lineWidth = 4.5 - j * 0.7; c.beginPath(); c.moveTo(x + s * 2, ap + 5 + j * 2); c.quadraticCurveTo(x + s * sp * 0.8, ap - 3 + j * 3, x + s * sp, g - 3); c.stroke(); } });
    c.fillStyle = vg(c, ap, y0, [[0, '#f2fcff'], [0.4, '#a5dcf8'], [1, '#54b9ee']]); c.beginPath(); c.moveTo(x - 10, y0); c.quadraticCurveTo(x - 7, y0 - h * 0.6, x - 5, ap + 3); c.quadraticCurveTo(x, ap - 5, x + 5, ap + 3); c.quadraticCurveTo(x + 7, y0 - h * 0.6, x + 10, y0); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.8; c.setLineDash([8, 9]); c.lineDashOffset = t * 90; [-3.5, 3].forEach(q => { c.beginPath(); c.moveTo(x + q, y0); c.lineTo(x + q * 0.7, ap + 6); c.stroke(); }); c.setLineDash([]);
    for (let i = 0; i < 34; i++) { const u = (t * 1.15 + hash(i + 7)) % 1, s = i % 2 ? 1 : -1, sp = (10 + 40 * hash(i + 40)) * (0.45 + 0.55 * k), q = ap + 2 - 7 * k * Math.sin(Math.min(1, u * 2.4) * Math.PI) + (g - ap - 4) * u * u; c.fillStyle = 'rgba(236,250,255,' + (0.95 - 0.35 * u).toFixed(3) + ')'; c.beginPath(); c.arc(x + s * sp * u, q, 1.3 + 1.5 * hash(i + 70), 0, TAU); c.fill(); }
    c.restore();
  }
  /* 附近的抽水井：馬達把水往上抽 */
  function pump(c, t, x, vis, k, lv) {
    if (vis <= 0.01) return; const Q = { x, r: 9, up: 6 }, y = S(x), B = bot(Q); c.save(); c.globalAlpha = vis; shaft(c, Q, 1, Math.max(lv, y - 6));
    c.fillStyle = '#5b6a6d'; c.fillRect(x - 4.5, y - 14, 9, B - y + 4); c.fillStyle = hexmix('#2c4650', '#58c4f4', k); c.fillRect(x - 2.6, y - 14, 5.2, B - y + 4);
    if (k > 0.01) { c.fillStyle = 'rgba(240,252,255,' + (0.95 * k).toFixed(3) + ')'; for (let i = 0; i < 9; i++) { const u = (t * 0.55 + i / 9) % 1; c.beginPath(); c.ellipse(x, lerp(B - 6, y - 10, u), 2, 4.6, 0, 0, TAU); c.fill(); } }
    pad(c, x, y, 26); const j = k > 0.5 ? Math.sin(t * 40) * 0.6 : 0;
    c.fillStyle = vg(c, y - 40, y - 12, [[0, '#ffb27a'], [0.35, '#f07a3e'], [1, '#a8461d']]); W5.rr(c, x - 19 + j, y - 38, 30, 25, 5); c.fill(); c.strokeStyle = 'rgba(90,34,12,0.6)'; c.lineWidth = 1.6; for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 13 + i * 6 + j, y - 34); c.lineTo(x - 13 + i * 6 + j, y - 17); c.stroke(); }
    c.strokeStyle = '#4b5a5e'; c.lineWidth = 9; c.lineJoin = 'round'; c.beginPath(); c.moveTo(x + 11, y - 25); c.lineTo(x + 27, y - 25); c.lineTo(x + 27, y - 19); c.stroke(); c.strokeStyle = '#a9b6b8'; c.lineWidth = 4; c.stroke();
    if (k > 0.01) { c.globalAlpha = vis * k; c.strokeStyle = '#6fcdf7'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 27, y - 15); c.lineTo(x + 27, y - 1); c.stroke(); c.fillStyle = 'rgba(80,186,238,0.92)'; c.beginPath(); c.ellipse(x + 29, y, 17, 4.5, 0, 0, TAU); c.fill(); c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.setLineDash([5, 6]); c.lineDashOffset = -t * 60; c.beginPath(); c.moveTo(x + 27, y - 15); c.lineTo(x + 27, y - 1); c.stroke(); c.setLineDash([]); }
    c.restore();
  }
  function level(c, y, x0, x1, col, lw, dash, al) { if (al <= 0.01) return; c.save(); c.globalAlpha = al; c.setLineDash(dash); c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.strokeStyle = 'rgba(13,32,26,0.75)'; c.lineWidth = lw + 3; c.stroke(); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); c.restore(); }

  /* ═══ 放大鏡：上半不透水層（顆粒細、擠得緊）、下半透水層（顆粒粗、孔隙多） ═══ */
  const O = { x: 806, y: 140, r: 124 }, SP = { x: 852, y: 406 };
  function loupeImg() {
    const [m, g] = canvas(260), R = 130;
    g.fillStyle = '#2c2b34'; g.fillRect(0, 0, 260, R);
    for (let j = 0; j < 23; j++) for (let i = -1; i < 27; i++) { const k = i * 3.1 + j * 17.7, x = i * 10 + (j % 2) * 5 + (hash(k) - 0.5) * 2.4, y = j * 5.8 + 1; g.fillStyle = ['#8d8a96', '#7b7885', '#9b98a2', '#6f6d79'][Math.floor(hash(k + 5) * 4)]; g.beginPath(); g.ellipse(x, y, 5.3, 2.7, (hash(k + 9) - 0.5) * 0.35, 0, TAU); g.fill(); g.strokeStyle = 'rgba(226,224,236,0.26)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(x - 3, y - 1.4); g.lineTo(x + 2.5, y - 1.5); g.stroke(); }
    g.fillStyle = '#2f2316'; g.fillRect(0, R, 260, R);
    for (let j = 0; j < 4; j++) for (let i = -1; i < 8; i++) { const id = i * 7 + j * 13 + 200, r = 15.5 + hash(id) * 4, x = i * 40 + (j & 1 ? 20 : 0) + (hash(id + 50) - 0.5) * 5, y = R + 21 + j * 34 + (hash(id + 90) - 0.5) * 4, h = ['#d9b980', '#c6a26b', '#e2ca98', '#ab9b88'][Math.floor(hash(id + 3) * 4)], e = g.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r * 1.05); e.addColorStop(0, mix(h, '#ffffff', 0.55)); e.addColorStop(0.5, h); e.addColorStop(1, mix(h, '#3a2815', 0.5)); g.fillStyle = e; g.beginPath(); g.ellipse(x, y, r, r * 0.92, hash(id + 5) * 3, 0, TAU); g.fill(); }
    g.fillStyle = 'rgba(20,20,26,0.9)'; g.fillRect(0, R - 1.5, 260, 3); return m;
  }

  /* ═══ 文字 ═══ */
  const fit = (c, s, z, m) => { while (z > 22 && W5.tw(c, s, z) > m) z--; return z; };
  const Tx = (c, s, x, y, col, z, al, m, k) => { if (k !== undefined) { if (k <= 0.02) return; c.save(); c.globalAlpha *= k; } W5.label(c, s, x, y, col, fit(c, s, z, m || 900), al); if (k !== undefined) c.restore(); };

  function draw(c, t, dt, L) {
    if (!store.land) { store.land = scenery(); store.rock = section(false); store.wet = section(true); store.light = puff(0); store.dark = puff(1); store.loupe = loupeImg(); }
    const lv = L.lv, rain = clamp01(L.rain), n = L.cur ? L.cur.n : '', gush = gushK(L.wa, lv), pk = clamp01(L.pump), low = clamp01((lv - LV1) / (LV2 - LV1));
    const go = v => clamp01(v);
    L.pv = go((L.pv || 0) + (L.i >= 5 ? dt : -dt) * 2.5);
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = 'high';
    sky(c, rain * 0.8); c.drawImage(store.land, 0, 0, W, 400);
    if (rain > 0) { c.fillStyle = 'rgba(14,34,44,' + (0.18 * rain).toFixed(3) + ')'; c.fillRect(0, 0, W, 340); }
    clouds(c, rain);
    /* 地下 */
    c.drawImage(store.rock, 0, 0, W, H); infil(c, t, clamp01(L.seep), lv);
    c.drawImage(store.wet, 0, lv * SC, W * SC, (H - lv) * SC, 0, lv, W, H - lv);
    flowing(c, t, clamp01(L.seep), gush, pk, lv);
    /* 透水層裡的水面（黃虛線，在補注區那一側） */
    level(c, lv, root(x => A2(x) - lv, 60, 700) + 2, lv < 404 ? root(x => A1(x) - lv, 60, 700) - 1 : W, C.yellow, 3.4, [9, 6], 1);
    /* 表土：露出地面的砂礫沒有土壤蓋住 */
    c.save(); c.lineJoin = 'round'; [[0, X0 - 1], [X1 + 1, W]].forEach(([a, b]) => { c.beginPath(); trace(c, x => S(x) + 4, a, b, true); c.strokeStyle = '#5f4329'; c.lineWidth = 8; c.stroke(); c.beginPath(); trace(c, S, a, b, true); c.strokeStyle = '#76b24c'; c.lineWidth = 4.5; c.stroke(); }); c.beginPath(); trace(c, S, X0, X1, true); c.strokeStyle = '#dcc08c'; c.lineWidth = 3; c.stroke(); c.restore();
    /* 井 */
    [[PA, L.wa, headPlain], [HB, L.wb, headHill]].forEach(([Q, s, head]) => { if (s.d <= 0) return; shaft(c, Q, s.d, s.r > 0 ? water(Q, s, lv) : null); if (s.d >= 1) { c.save(); c.globalAlpha = L.rig && L.rig.s === s ? 1 - L.rig.k : 1; head(c); c.restore(); } });
    fountain(c, t, gush); PU.forEach(x => pump(c, t, x, L.pv, pk, lv));
    if (L.rig) rig(c, t, L.rig, L.rig.s === L.wa ? PA : HB);
    rainfall(c, t, rain);

    /* 水能自己升到的高度：從補注區的水面水平延伸過去 */
    const ln = clamp01(L.line), xs = root(x => A1(x) - lv, 60, 700);
    if (ln > 0) {
      level(c, LV1, root(x => A1(x) - LV1, 60, 700), W - 12, '#dbeeee', 2.4, [4, 9], 0.9 * sm(0.06, 0.25, low));
      level(c, lv, xs, lerp(xs, W - 12, ln), CYAN, 3.6, [13, 8], 1);
      [[(xs + root(x => A2(x) - lv, 60, 700)) / 2, 1], [HB.x, sm(0.35, 0.5, ln)]].forEach(([x, k]) => { if (k > 0) W5.glow(c, x, lv, 30, '#fff3b0', k * (0.5 + 0.18 * Math.sin(t * 4))); });
    }

    /* 標籤 */
    const lk0 = L.loupe;
    Tx(c, L_('不透水層：頁岩', 'Impermeable'), L_(585, 596), 316, C.white, 26, 'center', 200);
    Tx(c, L_('透水層：砂礫', 'Permeable'), 590, 436, C.white, 30, 'center', 300);
    Tx(c, L_('不透水層：頁岩', 'Impermeable: shale'), 590, 516, C.white, 26, 'center', 300);
    Tx(c, L_('示意圖，未按比例', 'Not to scale'), 16, 516, '#c9d6d0', 22, 'left', 300);
    const rk = L.seen.rain ? 1 : rain;
    if (rk > 0.02) { c.save(); c.globalAlpha = rk; c.strokeStyle = 'rgba(13,32,26,0.8)'; c.lineWidth = 8; c.lineCap = 'round'; const arc = () => { c.beginPath(); trace(c, x => S(x) - 5, X0 + 4, X1 - 4, true); c.stroke(); }; arc(); c.strokeStyle = C.green; c.lineWidth = 4.5; arc(); W5.arrow(c, 262, 138, 208, S(208) - 13, C.green, 3.5, 12); c.restore(); Tx(c, L_('補注區', 'Recharge area'), 268, 128, '#6ff0b8', 30, 'left', 170, rk); }
    if (L.wb.d >= 1 && !(L.rig && L.rig.s === L.wb)) Tx(c, L_('山丘上的井', 'Hill well'), HB.x, 86, C.white, 26, 'center', 170);
    if (L.wb.r > 0.95) Tx(c, L_('只升到這裡', 'Stops here'), HB.x + 20, LV1 + 30, C.yellow, 26, 'left', 150, sm(0.95, 1, L.wb.r) * (1 - sm(0, 0.12, low)));
    const plain = L.wa.d >= 1 && !(L.rig && L.rig.s === L.wa);
    if (plain) {
      const stop = L.wa.r >= 1 && gush <= 0.01;
      if (stop) Tx(c, L_('自流井停了', 'Artesian well stopped'), PA.x, 234, C.coral, L_(27, 25), 'center', 300);
      else if (gush > 0.01 || L.wa.r >= 1) Tx(c, L.i >= 5 && L.pv > 0.3 ? L_('自流井', 'Artesian well') : L_('自流井：自己湧出來！', 'Artesian: flows by itself!'), PA.x, 238, CYAN, L_(30, 24), 'center', 380);
      else Tx(c, L_('平原上的井', 'Plain well'), PA.x, 262, C.white, 26, 'center', 200);
    }
    if (pk > 0.02) PU.forEach((x, i) => Tx(c, L_('抽水', 'Pumping'), x - 2, 270, '#ffb27a', L_(26, 23), 'center', 110, pk));
    if (ln > 0) {
      Tx(c, L_('水能自己升到的高度', 'Height water can rise to'), 946, LV1 - 24, CYAN, 27, 'right', 330, sm(0.5, 1, ln) * (1 - sm(0.02, 0.12, low)));
      Tx(c, L_('抽水前的高度', 'Before pumping'), 946, LV1 - 24, '#dbeeee', 24, 'right', 330, sm(0.14, 0.26, low));
      Tx(c, L_('水能升到的高度', 'New water height'), 498, LV2 + 23, CYAN, L_(25, 22), 'left', 190, sm(0.94, 1, low));
    }
    /* 天空裡的一句話 */
    let say = null;
    if (L.i === 1 && L.cur) say = [L_('雨水從補注區滲進透水層', 'Rain soaks into the permeable layer'), CYAN];
    else if (L.i === 2 || (L.i === 3 && !L.cur)) say = [L_('透水層裝滿了水', 'The permeable layer is full'), CYAN];
    else if ((L.i === 3 || L.i === 4) && (n === 'rigIn' || n === 'drill')) say = [L_('鑿穿不透水層，打進透水層', 'Drill down into the permeable layer'), C.yellow];
    else if ((L.i === 4 && ln > 0.5) || (L.i === 5 && !L.cur)) say = [L_('和補注區的水面一樣高', 'Level with the recharge water'), C.yellow];
    else if (L.i === 5) say = [L_('一直抽水：虛線往下降', 'Heavy pumping: the line drops'), C.coral];
    else if (L.i >= 6) say = [L_('虛線比井口低，就不湧水了', 'Line below wellhead: no flow'), C.coral];
    if (say) Tx(c, say[0], 655, 42, say[1], 34, 'center', 570);

    /* 放大鏡 */
    L.loupe = clamp01(lk0 + (n === 'zone' ? dt * 2.5 : -dt * 2.5)); const lk = L.loupe;
    if (lk > 0) {
      const s = 20, an = Math.atan2(SP.y - O.y, SP.x - O.x), px = -Math.sin(an), py = Math.cos(an);
      c.save(); c.globalAlpha = lk; c.fillStyle = 'rgba(255,224,102,0.16)'; poly(c, [[SP.x + px * s, SP.y + py * s], [O.x + px * O.r, O.y + py * O.r], [O.x - px * O.r, O.y - py * O.r], [SP.x - px * s, SP.y - py * s]]); c.fill(); c.strokeStyle = C.yellow; c.lineWidth = 3; c.beginPath(); c.arc(SP.x, SP.y, s, 0, TAU); c.stroke(); c.restore();
      labLoupe(c, O.x, O.y, O.r, lk, cc => cc.drawImage(store.loupe, 0, 0, 260 * SC, 260 * SC, O.x - 130, O.y - 130, 260, 260));
      const x = O.x - O.r - 18, k = sm(0.5, 1, lk);
      Tx(c, L_('不透水層', 'Impermeable'), x, 62, C.white, 32, 'right', 330, k); Tx(c, L_('顆粒細、擠得緊', 'Fine, tightly packed'), x, 100, C.white, 26, 'right', 330, k);
      Tx(c, L_('透水層', 'Permeable'), x, 172, C.yellow, 32, 'right', 330, k); Tx(c, L_('顆粒粗、孔隙多', 'Coarse, many gaps'), x, 210, C.yellow, 26, 'right', 330, k);
    }
  }

  /* 水面高度、井的位置換成這張剖面的數值（頁面流程在執行時才讀 AW） */
  AW.LV0 = LV0; AW.LV1 = LV1; AW.LV2 = LV2; AW.WA.x = PA.x; AW.WB.x = HB.x; AW.PUMP = PU.slice();
  const L = LABS.aw, cfg = L.cfg; cfg.draw = draw;
  if (L.i === 0 && !L.cur) cfg.init(L);
  cfg.flow[0].zone = { x: 806, y: 366, w: 92, h: 82 };       /* 兩種地層的交界 */
  cfg.flow[1].zone = { x: 98, y: 4, w: 240, h: 88 };         /* 山上的雲 */
  cfg.flow[3].zone = { x: 758, y: 266, w: 84, h: 84 };       /* 平原 */
  cfg.flow[4].zone = { x: 438, y: 94, w: 84, h: 80 };        /* 山丘 */
  cfg.flow[5].zone = { x: 664, y: 268, w: 80, h: 76 };       /* 附近的抽水井 */
})();
