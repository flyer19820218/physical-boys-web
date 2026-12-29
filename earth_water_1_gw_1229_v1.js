/* earth_water_1｜實驗台 gw「山坡到河流的地下水」實景大剖面（取代砂箱與井管，只換畫圖；流程、計時沿用頁面的 a／rain／front／sun）。
   切開的地面：山坡（樹林）→ 坡地（房舍、深井、淺井）→ 山腳（泉水）→ 平地 → 河流；地下＝砂礫層（透水）＋頁岩層（不透水）。
   地形是高度場斜投影，綠意、枯黃兩張離屏圖交疊；砂礫也有「孔隙是空氣」「孔隙是水」兩張，依地下水面裁切。
   所有高度都由 S(x)（地面）與 T(x, a)（地下水面）算出：井水面、泉水、河面都跟著同一條線，不會對不上。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.gw || typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash, mix, rgba } = W5, TAU = Math.PI * 2, C = W5.COL;
  const L_ = (zh, en) => tr(zh, en), sm = (a, b, v) => ease((v - a) / (b - a));
  const W = 960, H = 540, DZ = 62, SHALE = 455, CYAN = '#6fe0ff';
  const D = { x: 215, bot: 418, r: 11 }, N = { x: 356, bot: 300, r: 15 };        /* 深井、淺井 */
  const SPX = 474, RV = { x0: 796, x1: 926, c: 861 };                             /* 泉口、河道 */

  /* ═══ 曲線：單調三次內插（不會多出假的起伏） ═══ */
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
  const S = curve([[0, 116], [90, 142], [170, 194], [230, 206], [385, 216], [436, 244], [466, 284], [488, 304], [560, 309], [700, 316], [788, 322], [806, 346], [830, 378], [861, 386], [892, 378], [916, 346], [934, 321], [960, 318]]);
  const Td = curve([[0, 316], [215, 325], [356, 331], [480, 337], [650, 344], [796, 350], [960, 350]]);
  const Tw = curve([[0, 208], [215, 231], [356, 255], [440, 270], [478, 284], [505, 309], [650, 325], [796, 338], [960, 338]]);
  const wetK = a => clamp01((a - GW.A0) / (1 - GW.A0));
  const T = (x, a) => lerp(Td(x), Tw(x), wetK(a));
  const WT = (x, a) => Math.max(T(x, a), S(x));                                    /* 地下水面最高只到地面 */
  const springK = a => clamp01((S(SPX) - T(SPX, a)) / 9);
  /* 頁面流程用 gwSpring 決定何時記下「泉水」：改用這張剖面的泉口 */
  window.gwSpring = a => { const k = springK(a); return k > 0 ? { x0: SPX, x1: SPX + 10, k } : null; };

  /* ═══ 地形高度場 ═══ */
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = ease(x - i), g = ease(y - j), h = (a, b) => hash(a * 1.37 + b * 57.31);
    return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g); };
  const ridge = (x, z) => { let s = 0, a = 0.55, q = 1; for (let o = 0; o < 4; o++) { s += a * (1 - Math.abs(2 * n2(x * q / 62 + o * 9, z * q * 2.6 + o * 5) - 1)); a *= 0.5; q *= 2.1; } return s; };
  const shift = z => 74 * Math.pow(z, 1.3);
  const toFront = (x, z) => lerp(x, RV.c + (x - RV.c + shift(z)) / (1 - 0.38 * z), sm(590, 700, x));
  const toBack = (xs, z) => RV.c - shift(z) + (xs - RV.c) * (1 - 0.38 * z);        /* 河道附近：前緣的 x → 遠處的 x */
  const G = (x, z) => {
    let y = S(toFront(x, z));
    y -= 74 * Math.pow(1 - sm(20, 235, x), 1.1) * z * (0.25 + 1.0 * ridge(x + 13, z)) * (1.25 - 0.4 * z);
    y -= sm(400, 440, x) * (1 - sm(470, 540, x)) * z * 16 * n2(x / 20, z * 4);
    return y;
  };
  const scr = (x, z) => [x, G(x, z) - z * DZ];
  const stZ = x => 0.13 + 0.10 * Math.sin((x - SPX) / 46) * sm(SPX, SPX + 60, x);   /* 泉水小溪走的位置 */

  /* ═══ 離屏圖 ═══ */
  const SC = 2, store = {};
  const vg = (g, y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
  const h3 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mx = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const PAL = [
    { forest: '#3f8246', grass: '#7db653', f1: '#a9c95e', f2: '#64a451', f3: '#8fbf57', soil: '#9c7a4c', haze: '#a9cdd2', far: ['#4d7f86', '#3d6f63'], tree: ['#3f8a49', '#347a40', '#5aa04e'] },
    { forest: '#83853f', grass: '#c3ab5b', f1: '#cfb869', f2: '#aa9850', f3: '#c79f5a', soil: '#b08a58', haze: '#d8cfb4', far: ['#8a8f7c', '#7d7a52'], tree: ['#7f8a3f', '#94913f', '#a88f42'] }
  ].map(p => { const o = {}; Object.keys(p).forEach(k => { o[k] = k === 'far' || k === 'tree' ? p[k] : h3(p[k]); }); return o; });
  const canvas = (h) => { const m = document.createElement('canvas'); m.width = W * SC; m.height = h * SC; const g = m.getContext('2d'); g.scale(SC, SC); return [m, g]; };

  function scenery(dry) {
    const [m, g] = canvas(400), P = PAL[dry];
    /* 遠山 */
    [[186, 34, 90, 0], [222, 20, 50, 1]].forEach(([y, a, w, i]) => { g.fillStyle = P.far[i]; g.beginPath(); g.moveTo(0, 300); for (let x = 0; x <= W; x += 3) g.lineTo(x, y - a * (n2(x / w + 3 + i * 7, 2) * 1.5 + n2(x / w * 2.7, 5 + i) * 0.6 - 0.7)); g.lineTo(W, 300); g.closePath(); g.fill(); });
    g.fillStyle = vg(g, 170, 262, [[0, 'rgba(200,222,220,0)'], [1, 'rgba(200,222,220,0.42)']]); g.fillRect(0, 170, W, 100);
    const NZ = 96, w1 = W + 2, Y = new Float32Array(w1 * (NZ + 1));
    for (let j = 0; j <= NZ; j++) for (let i = 0; i < w1; i++) Y[j * w1 + i] = G(i, j / NZ);
    const img = g.getImageData(0, 0, W * SC, 400 * SC), d = img.data;
    for (let px = 0; px < W * SC; px++) {
      const x = px / SC, i = Math.floor(x), f = x - i; let yb = null;
      for (let q = 0; q <= NZ * 2; q++) {
        const zz = q / 2, j = Math.min(NZ - 1, Math.floor(zz)), e = zz - j, z = zz / NZ, at = (a, b) => Y[b * w1 + a];
        const y0 = lerp(lerp(at(i, j), at(i + 1, j), f), lerp(at(i, j + 1), at(i + 1, j + 1), f), e), y = Math.round((y0 - z * DZ) * SC);
        if (yb === null) yb = y + 1; if (y >= yb) continue;
        const i1 = Math.min(w1 - 1, i + 1), i0 = Math.max(0, i - 1), j1 = Math.min(NZ, j + 2), j0 = Math.max(0, j - 1);
        const gx = -(at(i1, j) - at(i0, j)) / (i1 - i0), gz = -(at(i, j1) - at(i, j0)) / ((j1 - j0) / NZ * 170);
        const sh = 0.46 + 0.74 * Math.max(0, (gx * 0.55 + gz * 0.42 + 0.68) / Math.hypot(gx, gz, 1)), n = n2(x / 4, z * 46), nn = n2(x / 17, z * 9);
        let col = mx(P.grass, P.forest, 0.25 + 0.4 * nn);
        if (x < 200) col = mx(col, P.forest, 0.8 * (1 - sm(120, 200, x)));
        if (x > 540) { const u = (x + z * 60) / 52, v = z * 4.2, ci = Math.floor(u), cj = Math.floor(v), k = hash(ci * 7.3 + cj * 31.7 + 2), fc = k < 0.34 ? P.f1 : k < 0.67 ? P.f2 : P.f3, edge = u - ci < 0.05 || v - cj < 0.1; col = mx(col, edge ? P.forest : fc, sm(540, 580, x) * (1 - sm(690, 730, toFront(x, z) > 780 ? 999 : 0)) * 0.85); }
        if (x > 432 && x < 492) col = mx(col, P.soil, 0.75 * sm(432, 450, x) * (1 - sm(478, 492, x)) * (0.5 + 0.7 * n));
        const xs = toFront(x, z); if (xs > 786 && xs < 936) col = mx(col, [186, 164, 122], sm(786, 800, xs) * (1 - sm(922, 936, xs)));
        /* 泉水溪溝 */
        if (x > SPX - 4 && x < 800) { const q2 = Math.abs(z - stZ(x)) * DZ; if (q2 < 7) col = mx(col, mx(P.soil, [120, 96, 62], 0.35), 0.85 * (1 - sm(4, 7, q2))); }
        const k = sh * (0.93 + 0.14 * n); col = mx([col[0] * k, col[1] * k, col[2] * k], P.haze, 0.34 * Math.pow(z, 2));
        for (let yy = Math.max(0, y); yy < yb; yy++) { const p = (yy * W * SC + px) * 4; d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = 255; }
        yb = y;
      }
    }
    g.putImageData(img, 0, 0);
    /* 樹與房舍（由遠到近） */
    const things = [], homes = [[268, 0.42, 30, 20, 0], [300, 0.62, 26, 17, 1], [610, 0.55, 27, 18, 1], [646, 0.72, 24, 16, 0], [690, 0.5, 29, 19, 2]];
    homes.forEach(h => things.push({ z: h[1], f: () => house(g, h) }));
    for (let i = 0; i < 330; i++) {
      const hill = i < 190, x = hill ? hash(i + 11) * 205 - 4 : 400 + hash(i + 11) * 560, z = 0.04 + hash(i + 700) * 0.94, xs = toFront(x, z), s = lerp(1.15, 0.62, z) * (0.8 + 0.45 * hash(i + 90)) * (hill ? 8.6 : 7.6);
      if (hill ? x > 150 && z < 0.3 : n2(x / 40 + 7, z * 3) < 0.56 || z < 0.42 || (x > 430 && x < 500 && z < 0.55)) continue;
      if (xs > 770 && xs < 950) continue;
      const [a, b] = scr(x, z); if (homes.some(q => { const r = scr(q[0], q[1]); return Math.abs(r[0] + 6 - a) < q[2] * 0.95 + s && b - r[1] < 26 && b - r[1] > -14; })) continue;
      things.push({ z, f: () => tree(g, a, b, s, P.tree[i % 3], i) });
    }
    things.sort((a, b) => b.z - a.z).forEach(o => o.f());
    /* 泉口的石頭 */
    for (let i = 0; i < 13; i++) { const x = SPX - 13 + hash(i + 3) * 32, z = 0.03 + hash(i + 31) * 0.3, [a, b] = scr(x, z), r = 2.5 + hash(i + 60) * 3.6; if (Math.abs(z - stZ(x)) * DZ < 5 && x > SPX) continue; g.fillStyle = 'rgba(30,34,28,0.35)'; g.beginPath(); g.ellipse(a + 1, b + 1.5, r * 1.3, r * 0.6, 0, 0, TAU); g.fill(); W5.ball(g, a, b - r * 0.4, r, '#9c978a'); }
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

  /* 地下剖面：砂礫的孔隙（wet＝孔隙是水）；頁岩只畫在「空氣」那張 */
  let grains = null;
  function grainList() {
    if (grains) return grains; grains = []; const big = [];
    for (let i = 0; i < 230; i++) { const x = hash(i + 5) * W, y = 120 + hash(i + 505) * 335, r = 8 + hash(i + 905) * 5; if (y - r < S(x) + 9 || big.some(b => Math.hypot(b[0] - x, b[1] - y) < b[2] + r + 2)) continue; big.push([x, y, r, i]); }
    let k = 0; for (let y = 112, j = 0; y < SHALE + 6; y += 9.6, j++) for (let x = (j % 2) * 5.8; x < W + 6; x += 11.6) { k++; const px = x + (hash(k) - 0.5) * 3.4, py = y + (hash(k + 7000) - 0.5) * 3, r = 3.7 + hash(k + 3000) * 1.7; if (py < S(px) + 4 || big.some(b => Math.hypot(b[0] - px, b[1] - py) < b[2] + r - 0.6)) continue; grains.push([px, py, r, k]); }
    grains = grains.concat(big); return grains;
  }
  const shaleTop = x => SHALE + 5 * Math.sin(x / 140 + 1) + 2 * Math.sin(x / 37);
  function section(wet) {
    const [m, g] = canvas(H), top = []; for (let x = 0; x <= W; x += 2) top.push([x, S(x)]);
    g.save(); poly(g, top.concat([[W, H], [0, H]])); g.clip();
    g.fillStyle = wet ? vg(g, 200, SHALE, [[0, '#2f9be6'], [1, '#1767ae']]) : vg(g, 110, SHALE, [[0, '#4e3b25'], [1, '#3b2c1c']]); g.fillRect(0, 0, W, SHALE + 12);
    const cols = wet ? ['#a9b7a4', '#8fa5a4', '#b9b79a', '#7f98a3'] : ['#dcbd86', '#c9a56c', '#e6cf9f', '#b59a78', '#a89a86'];
    grainList().forEach(([x, y, r, k]) => { const col = cols[k % cols.length], e = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.1); e.addColorStop(0, mix(col, '#ffffff', 0.45)); e.addColorStop(0.55, col); e.addColorStop(1, mix(col, wet ? '#0f3f6c' : '#3d2a16', 0.55)); g.fillStyle = e; g.beginPath(); g.ellipse(x, y, r * 1.06, r * 0.93, hash(k + 9) * 3, 0, TAU); g.fill(); });
    if (!wet) {
      const st = [[0, H]]; for (let x = 0; x <= W; x += 4) st.push([x, shaleTop(x)]); st.push([W, H]);
      g.save(); poly(g, st); g.clip(); g.fillStyle = vg(g, SHALE, H, [[0, '#626069'], [1, '#3c3b44']]); g.fillRect(0, SHALE - 10, W, 110);
      for (let j = 0; j < 15; j++) { g.strokeStyle = j % 3 ? 'rgba(24,24,32,0.42)' : 'rgba(178,176,186,0.26)'; g.lineWidth = j % 3 ? 1.3 : 1.8; g.beginPath(); for (let x = 0; x <= W; x += 8) { const y = shaleTop(x) + 5 + j * 6.2 + 1.6 * n2(x / 34, j * 3); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
      for (let i = 0; i < 90; i++) { const x = hash(i + 41) * W, y = SHALE + 10 + hash(i + 141) * 76; g.fillStyle = i % 2 ? 'rgba(200,198,208,0.16)' : 'rgba(20,20,28,0.3)'; g.fillRect(x, y, 14 + hash(i) * 34, 1.8); }
      g.restore(); g.strokeStyle = 'rgba(28,26,32,0.75)'; g.lineWidth = 2.5; g.beginPath(); for (let x = 0; x <= W; x += 4) x ? g.lineTo(x, shaleTop(x)) : g.moveTo(x, shaleTop(x)); g.stroke();
    }
    g.restore();
    return m;
  }

  /* ═══ 每格 ═══ */
  const trace = (c, f, x0, x1, first) => { for (let x = x0; ; x = Math.min(x1, x + 4)) { first ? c.moveTo(x, f(x)) : c.lineTo(x, f(x)); first = false; if (x >= x1) break; } };
  function season(L) {
    const f = wetK(L.a), n = L.cur ? L.cur.n : '', late = L.i >= 4 || (L.i === 3 && !!L.cur && n !== 'sunUp');
    return { f, veg: (L.i >= 3 ? 1 : 0.4) * (1 - f), sun: late ? 1 : L.sun, late };
  }
  const hexmix = (a, b, k) => '#' + h3(a).map((v, i) => Math.round(lerp(v, h3(b)[i], k)).toString(16).padStart(2, '0')).join('');
  function sky(c, t, rain, sun) {
    const col = i => hexmix(hexmix(['#1d5674', '#5f9fb4', '#bcd9d8'][i], ['#2c4a5c', '#8fb0b0', '#ead9ad'][i], sun), ['#17262f', '#3b525d', '#77898c'][i], rain);
    c.fillStyle = vg(c, 0, 262, [[0, col(0)], [0.55, col(1)], [1, col(2)]]); c.fillRect(0, 0, W, 330);
    const k = (0.6 + 0.4 * sun) * (1 - rain); if (k > 0.01) { const x = 884, y = 56, r = 25; c.save(); c.globalAlpha = k; W5.glow(c, x, y, 66 + 60 * sun, '#ffd27a', 0.55 + 0.25 * sun); c.fillStyle = '#fff0b8'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
      if (sun > 0) { c.globalAlpha = k * sun; c.strokeStyle = '#ffe28a'; c.lineWidth = 3.5; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = 5 * Math.sin(t * 2 + i % 2 * Math.PI); c.beginPath(); c.moveTo(x + Math.cos(a) * 33, y + Math.sin(a) * 33); c.lineTo(x + Math.cos(a) * (43 + q), y + Math.sin(a) * (43 + q)); c.stroke(); } } c.restore(); }
  }
  function puff(dark) {
    const [m, g] = canvas(110), hi = dark ? '#8d9ca5' : '#f4f8f8', md = dark ? '#657680' : '#d5e1e4', lo = dark ? '#43525c' : '#a5bac3';
    [[42, 64, 25], [78, 46, 34], [124, 38, 37], [170, 46, 33], [208, 64, 24], [100, 68, 27], [150, 68, 28], [186, 70, 21], [64, 72, 21]].forEach(([x, y, q]) => { const e = g.createRadialGradient(x - q * 0.3, y - q * 0.5, 2, x, y, q); e.addColorStop(0, hi); e.addColorStop(0.6, md); e.addColorStop(1, lo); g.fillStyle = e; g.beginPath(); g.arc(x, y, q, 0, TAU); g.fill(); });
    return m;
  }
  function clouds(c, rain, sun) {
    const put = (im, x, y, k, a) => { if (a <= 0.01) return; c.globalAlpha = a; c.drawImage(im, 0, 0, 250 * SC, 110 * SC, x, y, 250 * k, 110 * k); };
    c.save(); [[352, 6, 0.9], [520, 22, 0.7]].forEach(([x, y, k]) => put(store.light, x, y, k, 0.95 * (1 - rain) * (1 - 0.75 * sun)));
    for (let i = 0; i < 9; i++) put(store.dark, -60 + i * 116, -34 + (i % 2) * 12, 1.0, rain); c.restore();
  }
  function rainfall(c, t, k) {
    if (k <= 0.01) return; c.lineCap = 'round'; const n = 150;
    for (let i = 0; i < n; i++) { const x = 6 + hash(i + 5) * 948, z = Math.pow(hash(i + 300), 1.3) * 0.95, xs = toFront(x, z), y1 = xs > 806 && xs < 916 ? 340 - z * DZ : G(x, z) - z * DZ, y0 = 58, L = Math.max(10, y1 - y0), u = (t * 400 / L + hash(i + 900)) % 1, y = y0 + u * L, al = (0.42 + 0.45 * (1 - z)) * k;
      c.strokeStyle = 'rgba(210,238,255,' + al.toFixed(3) + ')'; c.lineWidth = lerp(2.2, 1.2, z); c.beginPath(); c.moveTo(x, Math.max(y0, y - lerp(17, 10, z))); c.lineTo(x - 1.6, y); c.stroke();
      if (u < 0.12) { c.lineWidth = 1.3; c.strokeStyle = 'rgba(235,249,255,' + (0.8 * k * (1 - u / 0.12)).toFixed(3) + ')'; c.beginPath(); c.ellipse(x, y1, 1.5 + u * 40, 0.7 + u * 14, 0, 0, TAU); c.stroke(); } }
    c.lineCap = 'butt';
  }
  function edgeAt(y, left) { let a = left ? RV.x0 - 10 : RV.c, b = left ? RV.c : RV.x1 + 12; for (let i = 0; i < 16; i++) { const m = (a + b) / 2; if ((S(m) > y) === left) b = m; else a = m; } return (a + b) / 2; }
  function riverTop(c, t, y, e0, e1) {
    const a = [], b = []; for (let j = 0; j <= 20; j++) { const z = j / 20; a.push([toBack(e0, z), y - z * DZ]); b.push([toBack(e1, z), y - z * DZ]); }
    c.fillStyle = vg(c, y - DZ, y, [[0, '#a5d3dc'], [0.45, '#4fa5cb'], [1, '#2a86bd']]); poly(c, a.concat(b.slice().reverse())); c.fill();
    c.strokeStyle = 'rgba(240,252,255,0.6)'; c.lineWidth = 1.4; [a, b].forEach(p => { c.beginPath(); p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]))); c.stroke(); });
    c.lineCap = 'round'; for (let i = 0; i < 16; i++) { const z = 1 - ((t * 0.09 + hash(i + 20)) % 1), q = 0.14 + 0.72 * hash(i + 77), x = toBack(lerp(e0, e1, q), z), l = lerp(11, 4, z), al = 0.75 * Math.min(1, z * 6, (1 - z) * 6); c.strokeStyle = 'rgba(236,250,255,' + al.toFixed(3) + ')'; c.beginPath(); c.moveTo(x - l, y - z * DZ); c.quadraticCurveTo(x, y - z * DZ - 2.4, x + l, y - z * DZ); c.stroke(); } c.lineCap = 'butt';
  }
  function riverFace(c, y, e0, e1) {
    c.fillStyle = vg(c, y, 386, [[0, '#3fa3d6'], [1, '#17588f']]); c.beginPath(); c.moveTo(e0, y); trace(c, S, e0, e1); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(232,249,255,0.95)'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(e0, y); c.lineTo(e1, y); c.stroke();
  }
  /* 地下水慢慢往低處流：小水滴沿著流線往泉口、河流移動 */
  function seepage(c, t, a) {
    for (let i = 0; i < 30; i++) {
      const u = (t * 0.028 + hash(i + 12)) % 1, v = 0.12 + 0.72 * hash(i + 212), x = u * 812, w = WT(x, a), y = lerp(lerp(w, SHALE - 4, v), 380, sm(640, 812, x)), al = Math.min(1, u * 12, (1 - u) * 12);
      if (y < w + 6 || Math.abs(x - D.x) < 18 || (Math.abs(x - N.x) < 22 && y < N.bot + 8)) continue;
      c.fillStyle = 'rgba(222,246,255,' + (0.9 * al).toFixed(3) + ')'; c.beginPath(); c.moveTo(x + 6, y); c.quadraticCurveTo(x, y - 4.4, x - 4, y); c.quadraticCurveTo(x, y + 4.4, x + 6, y); c.fill();
    }
  }
  /* 雨水往下滲：溼掉的那一段（孔隙還沒滿）＋水滴 */
  function infil(c, t, L) {
    if (L.front < 0) return; const k = clamp01(L.front), fade = 1 - sm(0.68, 1, wetK(L.a)), f = x => lerp(S(x), WT(x, L.a), k); if (k <= 0 || fade <= 0.01) return;
    c.save(); c.globalAlpha = fade; c.beginPath(); trace(c, S, 0, RV.x0, true); for (let x = RV.x0; x >= 0; x -= 4) c.lineTo(x, f(x)); c.closePath(); c.fillStyle = 'rgba(28,104,170,0.42)'; c.fill();
    for (let i = 0; i < 96; i++) { const x = 6 + i * 8.2 + hash(i + 40) * 5, y0 = S(x) + 8, y1 = f(x) - 3; if (y1 - y0 < 8) continue; const u = (t * 70 / (y1 - y0 + 60) + hash(i + 80)) % 1, y = lerp(y0, y1, u); if (Math.abs(x - D.x) < 16 || (Math.abs(x - N.x) < 20)) continue;
      c.fillStyle = 'rgba(220,245,255,' + (0.95 * Math.min(1, u * 6, (1 - u) * 6)).toFixed(3) + ')'; c.beginPath(); c.moveTo(x, y - 7); c.quadraticCurveTo(x + 5, y + 1, x, y + 4); c.quadraticCurveTo(x - 5, y + 1, x, y - 7); c.fill(); }
    c.restore();
  }
  function stream(c, t, k, falling) {
    if (k <= 0) return; const x1 = falling ? 806 : lerp(SPX + 6, 806, ease(k * 1.05)), w = lerp(2.5, 9, k), al = falling ? Math.min(1, k * 4) : 1, P = [];
    for (let x = SPX; x < Math.min(x1, 788); x += 5) { const z = stZ(x); P.push([x, G(x, z) - z * DZ]); } if (x1 > 795) P.push([798, 339 - stZ(796) * DZ]); if (P.length < 2) return;
    const go = () => { c.beginPath(); P.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
    c.save(); c.globalAlpha = al; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = 'rgba(16,72,112,0.8)'; c.lineWidth = w + 2.6; go(); c.strokeStyle = '#36aee8'; c.lineWidth = w; go();
    c.strokeStyle = 'rgba(240,252,255,0.9)'; c.lineWidth = 1.2 + k; c.setLineDash([9, 17]); c.lineDashOffset = -t * 46; go(); c.setLineDash([]);
    /* 泉口：水從山腳的砂礫裡湧出來 */
    const X = SPX, Y = P[0][1]; W5.glow(c, X + 3, Y, 24, '#bdf0ff', 0.6 * k);
    c.fillStyle = '#5cc6f2'; c.beginPath(); c.ellipse(X + 5, Y + 1, 11 * (0.5 + 0.5 * k), 5 * (0.5 + 0.5 * k), 0.3, 0, TAU); c.fill();
    for (let i = 0; i < 12; i++) { const u = (t * 1.25 + i / 12) % 1, r = (hash(i + 8) - 0.3) * 22, x = X + 2 + r * u, y = Y - Math.sin(u * Math.PI) * (8 + 9 * hash(i + 18)) * k + 4 * u; c.fillStyle = 'rgba(232,250,255,' + (0.95 * (1 - u * 0.6)).toFixed(3) + ')'; c.beginPath(); c.arc(x, y, 1.4 + 1.2 * k, 0, TAU); c.fill(); }
    c.restore();
  }
  function table(c, a, col, lw, dash, al) { c.save(); c.globalAlpha = al; c.lineCap = 'round'; c.setLineDash(dash); c.beginPath(); trace(c, x => WT(x, a), 0, RV.x0 + 6, true); c.strokeStyle = 'rgba(13,32,26,0.75)'; c.lineWidth = lw + 3; c.stroke(); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); c.restore(); }

  /* 井：把井也切開，看得到井壁和井裡的水 */
  function shaft(c, t, Q, a, stone) {
    const g0 = S(Q.x) - 2, y = Math.min(Q.bot, T(Q.x, a)), r = Q.r, w = stone ? 6 : 4;
    c.fillStyle = 'rgba(18,24,24,1)'; c.fillRect(Q.x - r, g0, r * 2, Q.bot - g0); c.fillStyle = 'rgba(120,150,150,0.18)'; c.fillRect(Q.x - r + 3, g0, 4, Q.bot - g0);
    if (Q.bot - y > 0.5) { c.fillStyle = vg(c, y, Q.bot, [[0, '#59c3f5'], [1, '#1c6fb4']]); c.fillRect(Q.x - r, y, r * 2, Q.bot - y); c.fillStyle = '#eafaff'; c.fillRect(Q.x - r, y - 1.2, r * 2, 2.6); }
    if (stone) { for (let yy = g0, i = 0; yy < Q.bot - 2; yy += 8.4, i++) [-1, 1].forEach(s => { const h = Math.min(7.2, Q.bot - yy); c.fillStyle = ['#b4aea0', '#98927f', '#c4beaf'][(i + (s > 0 ? 1 : 0)) % 3]; W5.rr(c, Q.x + s * (r + w / 2) - w / 2 - 1, yy, w + 2, h, 2.4); c.fill(); }); }
    else [-1, 1].forEach(s => { c.fillStyle = '#ccd2cf'; c.fillRect(Q.x + s * (r + w / 2) - w / 2, g0, w, Q.bot - g0); c.fillStyle = '#1f7fc4'; for (let yy = Q.bot - 74; yy < Q.bot - 6; yy += 10) c.fillRect(Q.x + s * (r + w / 2) - w / 2, yy, w, 4); });
    c.fillStyle = '#6d5a40'; c.fillRect(Q.x - r - w, Q.bot - 1, (r + w) * 2, 3.5);
  }
  function heads(c) {
    /* 淺井：石砌井圈、木架、小屋頂、水桶 */
    let x = N.x, y = S(x) + 2; c.strokeStyle = '#7a5836'; c.lineWidth = 4; [-17, 17].forEach(d => { c.beginPath(); c.moveTo(x + d, y - 8); c.lineTo(x + d, y - 44); c.stroke(); }); c.lineWidth = 3; c.beginPath(); c.moveTo(x - 18, y - 36); c.lineTo(x + 18, y - 36); c.stroke();
    c.strokeStyle = '#d9c8a0'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(x, y - 36); c.lineTo(x, y - 26); c.stroke(); c.fillStyle = '#9a6b3c'; poly(c, [[x - 6, y - 27], [x + 6, y - 27], [x + 4.5, y - 17], [x - 4.5, y - 17]]); c.fill();
    c.fillStyle = vg(c, y - 60, y - 42, [[0, '#cf6446'], [1, '#97412c']]); poly(c, [[x - 28, y - 42], [x - 13, y - 58], [x + 21, y - 58], [x + 28, y - 42]]); c.fill();
    c.fillStyle = '#23302e'; c.beginPath(); c.ellipse(x, y - 15, 20, 4.5, 0, 0, TAU); c.fill(); for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { c.fillStyle = ['#bdb7a8', '#a29c8b', '#cfc9ba'][(i + j) % 3]; W5.rr(c, x - 22 + i * 9 - (j ? 0 : 0.5), y - 15 + j * 7.6, 8.2, 6.8, 2); c.fill(); }
    /* 深井：水泥井台、手壓幫浦 */
    x = D.x; y = S(x) + 2; c.fillStyle = '#8f9894'; poly(c, [[x - 24, y], [x - 18, y - 8], [x + 24, y - 8], [x + 24, y]]); c.fill(); c.fillStyle = '#c3cac6'; poly(c, [[x - 18, y - 8], [x - 13, y - 13], [x + 26, y - 13], [x + 24, y - 8]]); c.fill();
    const g = c.createLinearGradient(x - 7, 0, x + 7, 0); g.addColorStop(0, '#2f7d64'); g.addColorStop(0.35, '#7fd0b0'); g.addColorStop(1, '#1f5746'); c.fillStyle = g; c.fillRect(x - 6.5, y - 42, 13, 32); c.fillRect(x - 9, y - 45, 18, 5);
    c.strokeStyle = '#2f7d64'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(x + 5, y - 32); c.lineTo(x + 17, y - 32); c.lineTo(x + 18, y - 26); c.stroke(); c.lineWidth = 3.5; c.beginPath(); c.moveTo(x, y - 44); c.lineTo(x, y - 52); c.lineTo(x - 23, y - 40); c.stroke(); c.lineCap = 'butt';
  }

  /* ═══ 放大鏡 ═══ */
  const O = { x: 588, y: 130, r: 114 };
  function big(c, line) {
    const x0 = O.x - O.r, y0 = O.y - O.r, w = O.r * 2;
    c.fillStyle = '#2a2219'; c.fillRect(x0, y0, w, line - y0); c.fillStyle = vg(c, line, y0 + w, [[0, '#3fb0f0'], [1, '#1b6fb8']]); c.fillRect(x0, line, w, y0 + w - line);
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      const id = i * 7 + j * 13 + 200, r = 15 + hash(id) * 4.5, x = O.x + i * 39 + (j & 1 ? 19.5 : 0) + (hash(id + 50) - 0.5) * 5, y = O.y + j * 33.5 + 15 + (hash(id + 90) - 0.5) * 4;
      const wet = y > line, col = ['#d9b980', '#c6a26b', '#e2ca98', '#ab9b88'][Math.floor(hash(id + 3) * 4)], base = wet ? mix(col, '#5f9fc4', 0.22) : col, b = wet ? base.match(/\d+/g).map(v => (+v).toString(16).padStart(2, '0')).join('') : col.slice(1), h = '#' + b;
      if (!wet) { c.fillStyle = 'rgba(92,186,240,0.85)'; c.beginPath(); c.ellipse(x, y, r + 2.4, r * 0.92 + 2.4, hash(id + 5) * 3, 0, TAU); c.fill(); }
      const e = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 1, x, y, r * 1.05); e.addColorStop(0, mix(h, '#ffffff', 0.55)); e.addColorStop(0.5, h); e.addColorStop(1, mix(h, '#3a2815', 0.5)); c.fillStyle = e; c.beginPath(); c.ellipse(x, y, r, r * 0.92, hash(id + 5) * 3, 0, TAU); c.fill();
    }
  }
  const lineDash = (c, y, x0, x1) => { c.save(); c.setLineDash([10, 7]); c.strokeStyle = 'rgba(13,32,26,0.8)'; c.lineWidth = 7; c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.strokeStyle = C.yellow; c.lineWidth = 3.6; c.stroke(); c.restore(); };
  function wellIn(c, t) {
    const y = O.y + 2, q = 34; big(c, y);
    c.fillStyle = '#121a1a'; c.fillRect(O.x - q, O.y - O.r, q * 2, y - O.y + O.r); c.fillStyle = vg(c, y, O.y + O.r, [[0, '#5cc8f7'], [1, '#2580c6']]); c.fillRect(O.x - q, y, q * 2, O.r);
    [-1, 1].forEach(s => { const x = O.x + s * (q + 4.5) - 4.5; c.fillStyle = '#d2d8d5'; c.fillRect(x, O.y - O.r, 9, O.r * 2); for (let k = 0; k < 4; k++) { const yy = y + 14 + k * 25; c.fillStyle = '#3fa8e6'; c.fillRect(x, yy, 9, 9);
      const u = (t * 0.45 + k * 0.27 + (s > 0 ? 0.4 : 0)) % 1, xx = O.x + s * (q + 22 - 34 * u); c.fillStyle = 'rgba(236,251,255,' + Math.min(1, u * 5, (1 - u) * 5).toFixed(3) + ')'; c.beginPath(); c.arc(xx, yy + 4.5, 3.6, 0, TAU); c.fill(); } });
    c.fillStyle = '#eafaff'; c.fillRect(O.x - q, y - 1.5, q * 2, 3); lineDash(c, y, O.x - O.r, O.x + O.r);
  }

  /* ═══ 文字 ═══ */
  const fit = (c, s, z, m) => { while (z > 22 && W5.tw(c, s, z) > m) z--; return z; };
  const Tx = (c, s, x, y, col, z, al, m, k) => { if (k !== undefined) { if (k <= 0.02) return; c.save(); c.globalAlpha *= k; } W5.label(c, s, x, y, col, fit(c, s, z, m || 900), al); if (k !== undefined) c.restore(); };

  function draw(c, t, dt, L) {
    if (!store.green) { store.green = scenery(0); store.brown = scenery(1); store.dry = section(0); store.wet = section(1); store.light = puff(0); store.dark = puff(1); }
    const a = L.a, q = season(L), rain = clamp01(L.rain), n = L.cur ? L.cur.n : '';
    c.fillStyle = C.bg; c.fillRect(0, 0, W, H); c.imageSmoothingQuality = 'high';
    sky(c, t, rain, q.sun); clouds(c, rain, q.sun);
    c.drawImage(store.green, 0, 0, W, 400); if (q.veg > 0.005) { c.save(); c.globalAlpha = q.veg; c.drawImage(store.brown, 0, 0, W, 400); c.restore(); }
    if (rain > 0) { c.fillStyle = 'rgba(14,34,44,' + (0.26 * rain).toFixed(3) + ')'; c.fillRect(0, 0, W, 330); }
    const ry = T(RV.x0, a), e0 = edgeAt(ry, true), e1 = edgeAt(ry, false), sk = springK(a), falling = L.i >= 3;
    riverTop(c, t, ry, e0, e1); stream(c, t, sk, falling);
    /* 地下 */
    c.drawImage(store.dry, 0, 0, W, H); infil(c, t, L);
    c.save(); c.beginPath(); trace(c, x => WT(x, a), 0, W, true); for (let x = W; x >= 0; x -= 4) c.lineTo(x, shaleTop(x)); c.closePath(); c.clip(); c.drawImage(store.wet, 0, 0, W, H); c.restore();
    seepage(c, t, a); riverFace(c, ry, e0, e1);
    /* 表土與草皮 */
    c.save(); c.lineJoin = 'round'; [[0, e0 - 1], [e1 + 1, W]].forEach(([x0, x1]) => { c.beginPath(); trace(c, x => S(x) + 4, x0, x1, true); c.strokeStyle = '#5f4329'; c.lineWidth = 8; c.stroke(); c.beginPath(); trace(c, S, x0, x1, true); c.strokeStyle = hexmix('#76b24c', '#bfa250', q.veg); c.lineWidth = 4.5; c.stroke(); }); c.restore();
    if (sk > 0) { c.save(); c.globalAlpha = sk; c.strokeStyle = '#58c4f2'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); trace(c, S, SPX - 7, SPX + 10, true); c.stroke(); c.restore(); }
    if (falling) table(c, 1, '#cdefff', 3, [5, 8], 0.99 * sm(0.12, 0.4, 1 - q.f));       /* 雨季時的高度，留著對照 */
    table(c, a, C.yellow, 3.6, [13, 8], 1);
    shaft(c, t, D, a, false); shaft(c, t, N, a, true); heads(c);
    rainfall(c, t, rain);
    const want = n === 'zone' || n === 'same' ? 1 : 0; L.loupe = clamp01(L.loupe + (want ? dt * 2.5 : -dt * 2.5)); const lk = L.loupe, cmp = L.lk === 'well' ? (n === 'same' ? lk : L.i >= 5 ? 1 : 0) : 0;
    /* 比一比：同一條水平線穿過井裡、井外 */
    if (cmp > 0) { const y = T(D.x, a); c.save(); c.globalAlpha = cmp; W5.glow(c, D.x, y, 44, '#fff3b0', 0.4 + 0.15 * Math.sin(t * 4)); c.strokeStyle = 'rgba(13,32,26,0.8)'; c.lineWidth = 7; c.beginPath(); c.moveTo(D.x - 48, y); c.lineTo(D.x + 48, y); c.stroke(); c.strokeStyle = '#ffffff'; c.lineWidth = 3.4; c.stroke(); c.restore(); }

    /* 標籤 */
    const wy = WT(80, a);
    Tx(c, L_('地下水面', 'Water table'), 84, wy - 20, C.yellow, 28, 'center', 150);
    if (falling) Tx(c, L_('雨季的高度', 'Rainy season'), 84, WT(84, 1) - 18, '#bfeaff', 23, 'center', 150, sm(0.5, 0.75, 1 - q.f));
    Tx(c, L_('深井', 'Deep well'), D.x - 4, S(D.x) - 70, C.white, 26, 'center', 130);
    const drained = falling && q.f < 0.4;
    if (drained) Tx(c, L_('淺井乾了', 'Dry well'), N.x + 6, S(N.x) - 78, C.coral, 28, 'center', 160); else Tx(c, L_('淺井', 'Shallow well'), N.x + 8, S(N.x) - 78, C.white, 26, 'center', 170);
    if (sk > 0) Tx(c, L_('泉水', 'Spring'), 520, 262, CYAN, 30, 'center', 120, falling ? Math.min(1, sk * 3) : sk);
    else if (falling) Tx(c, L_('泉水停了', 'Spring dry'), 530, 262, C.coral, 28, 'center', 190);
    Tx(c, L_('河流', 'River'), RV.c, 364, C.white, 26, 'center', 100);
    Tx(c, L_('地下水', 'Groundwater'), 520, 384, CYAN, 32, 'center', 220);
    Tx(c, L_('透水層：砂礫', 'Permeable: sand and gravel'), 520, 428, C.white, 26, 'center', 400);
    Tx(c, L_('不透水層：頁岩', 'Impermeable: shale'), 520, 500, C.white, 28, 'center', 400);
    /* 天空裡的一句話 */
    let say = null;
    if (L.i === 1 && L.cur) say = n === 'rise' || n === 'rainOut' ? [L_('雨季：地下水面上升', 'Rainy season: water table rises'), CYAN] : [L_('雨水往下滲', 'Rain soaks down'), CYAN];
    else if (L.i === 2 || (L.i === 3 && !L.cur)) say = [L_('雨季：地下水面上升', 'Rainy season: water table rises'), CYAN];
    else if (L.i === 3 || (L.i === 4 && !L.cur)) say = [L_('旱季：地下水面下降', 'Dry season: water table falls'), C.yellow];
    else if (L.i >= 5) say = [L_('井裡的水面＝地下水面', 'Well water = water table'), C.yellow];
    if (say && lk < 1) Tx(c, say[0], L_(640, 692), 150, say[1], 34, 'center', L_(560, 480), 1 - lk);
    if (lk > 0 && L.lk) {
      const pore = L.lk === 'pore', tx = pore ? 292 : D.x, ty = pore ? WT(tx, a) : T(tx, a), s = pore ? 17 : 24;
      c.save(); c.globalAlpha = lk; c.strokeStyle = C.yellow; c.lineWidth = 3; c.beginPath(); c.arc(tx, ty, s, 0, TAU); c.stroke();
      const an = Math.atan2(ty - O.y, tx - O.x), px = -Math.sin(an), py = Math.cos(an); c.fillStyle = 'rgba(255,224,102,0.16)'; poly(c, [[tx + px * s, ty + py * s], [O.x + px * O.r, O.y + py * O.r], [O.x - px * O.r, O.y - py * O.r], [tx - px * s, ty - py * s]]); c.fill(); c.restore();
      labLoupe(c, O.x, O.y, O.r, lk, cc => { if (pore) { big(cc, O.y); lineDash(cc, O.y, O.x - O.r, O.x + O.r); } else wellIn(cc, t); });
      const x = O.x + O.r + 16, m = 952 - x, k = sm(0.5, 1, lk);
      if (pore) { Tx(c, L_('孔隙裡有空氣', 'Air in the gaps'), x, 108, C.white, 30, 'left', m, k); Tx(c, L_('地下水面', 'Water table'), x, 146, C.yellow, 24, 'left', m, k); Tx(c, L_('孔隙充滿水', 'Full of water'), x, 186, CYAN, 30, 'left', m, k); }
      else { Tx(c, L_('井裡、井外', 'Well and ground'), x, 122, C.white, 28, 'left', m, k); Tx(c, L_('水面一樣高', 'Same level'), x, 162, C.yellow, 34, 'left', m, k); }
    }
  }
  const cfg = LABS.gw.cfg; cfg.draw = draw;
  cfg.flow[0].zone = { x: 251, y: 286, w: 78, h: 84 };       /* 地下水面上下的砂礫 */
  cfg.flow[1].zone = { x: 346, y: 8, w: 360, h: 100 };       /* 雲 */
  cfg.flow[3].zone = { x: 820, y: 6, w: 128, h: 104 };       /* 太陽 */
  cfg.flow[4].zone = { x: 180, y: 290, w: 70, h: 136 };      /* 深井的水面 */
})();
