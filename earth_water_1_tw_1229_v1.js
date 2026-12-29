/* earth_water_1｜實驗台 tw「河短流急」的實景畫面（取代沙盤與燒杯，只換畫圖；流程、計時、數值沿用頁面的 TW／twVol）。
   上列 A＝臺灣的河：高山離海近；下列 B＝大陸型長河：同一座山，離海很遠。兩列水平比例相同。
   地形：高度場 h(x, z) 斜投影＋光照，只算一次存成離屏圖；每格只重畫雨、河水前緣、滲水、量條、碼表。
   量條：全長＝一樣多的雨；左邊往右長的是「留在陸地」，右邊往左長的是「流到海」。 */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.tw || typeof W5 === 'undefined') return;
  const { clamp01, ease, lerp, hash, mix, rgba } = W5, TAU = Math.PI * 2, C = W5.COL;
  const L_ = (zh, en) => tr(zh, en);
  const SEA = 200, DZ = 60, RH = 270, BOT = 262, FOOT = 232, RAINX = 170, SRC = 62;   /* 海平面、縱深、列高、剖面底、山腳、雨區右緣、源頭 */
  const BLUE = '#5cc8ff', KEEP = '#8fe08a';
  const ROWS = [
    { k: 'A', R: TW.A, coast: 332, y0: 0, cap: 0.42, seed: 3 },
    { k: 'B', R: TW.Bt, coast: 852, y0: RH, cap: 0.95, seed: 3 }
  ];
  const sm = (a, b, v) => ease((v - a) / (b - a));

  /* ═══ 高度場 ═══ */
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y), f = ease(x - i), g = ease(y - j), h = (a, b) => hash(a * 1.37 + b * 57.31);
    return lerp(lerp(h(i, j), h(i + 1, j), f), lerp(h(i, j + 1), h(i + 1, j + 1), f), g); };
  const ridge = (x, z) => { let s = 0, a = 0.55, q = 1; for (let o = 0; o < 4; o++) { s += a * (1 - Math.abs(2 * n2(x * q / 46 + o * 9, z * q * 3.1 + o * 5) - 1)); a *= 0.5; q *= 2.1; } return s; };
  /* 河床高度（兩列的山區相同）與河道的前後位置 */
  const bed = (r, u) => { const m = 52 * Math.pow(clamp01((FOOT - u) / (FOOT - SRC)), 1.25); return m + 5 * clamp01((r.coast - u) / (r.coast - FOOT)); };
  function river(r, u) {
    const mt = 0.40 + 0.05 * Math.sin(u / 17), k = sm(FOOT - 30, FOOT + 50, u) * sm(r.coast, r.coast - 60, u);
    if (r.k === 'A') return { x: u, z: lerp(mt, 0.42, sm(FOOT - 20, r.coast, u)) + 0.05 * k * Math.sin(u / 14) };
    const ph = (u - FOOT) / 124 * TAU; return { x: u - 14 * k * Math.sin(ph * 2), z: lerp(mt, 0.45, sm(FOOT - 20, FOOT + 40, u)) + 0.25 * k * Math.sin(ph) };
  }
  const coastAt = (r, z) => r.coast + (z - 0.43) * 26 + 7 * Math.sin(z * 11 + 1) - 7 * Math.sin(0.43 * 11 + 1);
  function height(r, x, z) {
    const cx = coastAt(r, z); if (x > cx) return -Math.min(34, (x - cx) * 0.55);
    const b = bed(r, Math.max(x, SRC)), zr = 0.40 + 0.05 * Math.sin(x / 17);
    const plain = 5 * clamp01((cx - x) / (r.coast - FOOT)) + 1.2 * n2(x / 14, z * 5) * clamp01((cx - x) / 20);
    const env = 1 - sm(70, FOOT + 6, x); if (env <= 0) return plain;
    const rg = ridge(x + 13, z);
    if (z > zr) { const top = b + 74 * Math.pow(env, 0.8) * (0.5 + 0.5 * sm(-30, 62, x)) * sm(zr, 0.86, z) * (0.35 + 0.72 * rg) * (1 - 0.35 * sm(0.86, 1, z)); return Math.max(plain, top); }
    return Math.max(plain, b + (zr - z) * DZ * 0.62 * env * (0.25 + 0.95 * rg));
  }

  /* ═══ 靜態底圖（每列一張，2 倍解析度） ═══ */
  const SC = 2, store = {};
  const vg = (g, y0, y1, st) => { const q = g.createLinearGradient(0, y0, 0, y1); st.forEach(([p, c]) => q.addColorStop(p, c)); return q; };
  const h2 = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const PAL = { rock: h2('#a59c86'), forest: h2('#4b8a4a'), grass: h2('#86b457'), f1: h2('#b9c766'), f2: h2('#6fa653'), f3: h2('#d6bf6a'), sand: h2('#e6d09a'), shal: h2('#5fc3dc'), deep: h2('#1d74ad'), haze: h2('#a9cdd2') };
  const mx = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  const poly = (g, p) => { g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]))); g.closePath(); };
  const scr = (r, x, z) => [x, SEA - Math.max(0, height(r, x, z)) - z * DZ];

  function build(r) {
    const m = document.createElement('canvas'); m.width = 960 * SC; m.height = RH * SC; const g = m.getContext('2d'); g.scale(SC, SC);
    g.fillStyle = vg(g, 0, 145, [[0, '#153442'], [0.45, '#2f6478'], [0.85, '#7fb0ba'], [1, '#b5d3d3']]); g.fillRect(0, 0, 960, 150);
    /* 地形 */
    const NZ = 130, W = 964, H = new Float32Array(W * (NZ + 1));
    for (let j = 0; j <= NZ; j++) for (let i = 0; i < W; i++) H[j * W + i] = height(r, i, j / NZ);
    const img = g.getImageData(0, 0, 960 * SC, RH * SC), d = img.data, ST = 2;
    for (let px = 0; px < 960 * SC; px++) {
      const x = px / SC, i = Math.floor(x), f = x - i; let yb = null;
      for (let q = 0; q <= NZ * ST; q++) {
        const zz = q / ST, j = Math.min(NZ - 1, Math.floor(zz)), e = zz - j, z = zz / NZ, at = (a, b) => H[b * W + a];
        const h0 = lerp(lerp(at(i, j), at(i + 1, j), f), lerp(at(i, j + 1), at(i + 1, j + 1), f), e);
        const y = Math.round((SEA - Math.max(0, h0) - z * DZ) * SC); if (yb === null) { yb = y + 1; } if (y >= yb) continue;
        let col, sh = 1;
        if (h0 < -0.05) { const dep = clamp01(-h0 / 26); col = mx(PAL.shal, PAL.deep, Math.pow(dep, 0.6)); sh = 1 + 0.05 * (n2(x / 9, z * 34) - 0.5); if (h0 > -1.6) col = mx(col, [236, 246, 244], 0.55); }
        else {
          const i1 = Math.min(W - 2, i + 1), i0 = Math.max(0, i - 1), j1 = Math.min(NZ, j + 2), j0 = Math.max(0, j - 1);
          const gx = (at(i1, j) - at(i0, j)) / (i1 - i0), gz = (at(i, j1) - at(i, j0)) / ((j1 - j0) / NZ * 150);
          const nl = 1 / Math.hypot(gx, gz, 1); sh = 0.42 + 0.78 * Math.max(0, (gx * 0.62 + gz * 0.42 + 0.66) * nl);
          const n = n2(x / 4, z * 40), steep = Math.hypot(gx, gz);
          if (h0 > 9) { col = mx(PAL.forest, PAL.grass, n * 0.45); col = mx(col, PAL.rock, clamp01((h0 - 46) / 26 + (n - 0.5) * 0.7 + (steep - 1.5) * 0.25)); }
          else {
            const cw = 34, ci = Math.floor((x + z * 40) / cw), cj = Math.floor(z * 7), v = hash(ci * 7.3 + cj * 31.7 + 2);
            col = v < 0.3 ? PAL.f1 : v < 0.55 ? PAL.f2 : v < 0.68 ? PAL.f3 : PAL.grass;
            const ex = ((x + z * 40) / cw) % 1, ez = (z * 7) % 1; if (ex < 0.04 || ez < 0.09) col = mx(col, PAL.f2, 0.7); col = mx(col, PAL.grass, 0.35 + 0.25 * n);
            col = mx(col, PAL.forest, clamp01((h0 - 6.2) / 3)); const cd = coastAt(r, z) - x; col = mx(PAL.sand, col, sm(5, 12, cd + n * 3));
          }
        }
        const hz = h0 > 12 ? 0.10 * z : 0.55 * Math.pow(z, 2.4);
        col = mx([col[0] * sh, col[1] * sh, col[2] * sh], PAL.haze, hz);
        for (let yy = y; yy < yb; yy++) { if (yy < 0) continue; const p = (yy * 960 * SC + px) * 4; d[p] = col[0]; d[p + 1] = col[1]; d[p + 2] = col[2]; d[p + 3] = 255; }
        yb = y;
      }
    }
    g.putImageData(img, 0, 0);
    /* 剖面：表土、砂礫、岩石；海水與海床 */
    const top = []; for (let x = 0; x <= 960; x += 2) top.push([x, SEA - Math.max(0, height(r, x, 0))]);
    r.top = x => { const k = Math.max(0, Math.min(479.99, x / 2)), i = Math.floor(k); return lerp(top[i][1], top[i + 1][1], k - i); };
    const cx = coastAt(r, 0), floor = x => SEA - height(r, x, 0) - 0.2;
    const land = [[0, BOT]]; for (let x = 0; x <= 960; x += 2) land.push([x, x < cx ? r.top(x) : floor(x)]); land.push([960, BOT]);
    g.save(); poly(g, land); g.clip();
    g.fillStyle = vg(g, SEA - 10, BOT, [[0, '#b98d58'], [0.45, '#a0764a'], [1, '#75573b']]); g.fillRect(0, 60, 960, RH);
    /* 山體的岩石 */
    g.fillStyle = vg(g, 100, BOT, [[0, '#8b8575'], [1, '#5c584e']]); g.beginPath(); g.moveTo(0, BOT); for (let x = 0; x <= FOOT + 90; x += 3) g.lineTo(x, Math.min(BOT, r.top(Math.min(x, FOOT)) + 13 + Math.pow(Math.max(0, x - 150) / 172, 2) * 62 + 3 * n2(x / 11, 4))); g.lineTo(FOOT + 90, BOT); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(40,38,32,0.35)'; g.lineWidth = 1.3; for (let i = 0; i < 13; i++) { const x = 8 + i * 17, y = r.top(x) + 26 + hash(i) * 40; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 14, y + 7 + hash(i + 4) * 8); g.lineTo(x + 24, y + 4); g.stroke(); }
    /* 砂礫 */
    for (let i = 0; i < 900; i++) { const x = FOOT - 20 + hash(i) * (960 - FOOT + 20), y = SEA + 9 + hash(i + 2000) * 58, s = 1 + hash(i + 4000) * 2.3; g.fillStyle = ['rgba(236,208,158,0.75)', 'rgba(94,66,40,0.55)', 'rgba(203,166,112,0.8)', 'rgba(150,138,118,0.7)'][i % 4]; if (y < (x < cx ? r.top(x) : floor(x)) + 9) continue; g.beginPath(); g.ellipse(x, y, s * 1.35, s, hash(i + 9) * 3, 0, TAU); g.fill(); }
    /* 表土與草皮 */
    g.lineJoin = 'round'; g.beginPath(); for (let x = 0; x <= cx; x += 2) x ? g.lineTo(x, r.top(x)) : g.moveTo(x, r.top(x)); g.strokeStyle = '#5a4029'; g.lineWidth = 14; g.stroke(); g.strokeStyle = '#7fae4f'; g.lineWidth = 4; g.stroke();
    g.restore();
    const sea = [[cx, SEA]]; for (let x = Math.ceil(cx); x <= 960; x += 2) sea.push([x, floor(x)]); sea.push([960, floor(960)], [960, SEA]); poly(g, sea); g.fillStyle = vg(g, SEA, SEA + 36, [[0, '#3fa5d2'], [1, '#17598e']]); g.fill();
    g.strokeStyle = 'rgba(226,246,255,0.8)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(cx, SEA); g.lineTo(960, SEA); g.stroke();

    /* 河道取樣（螢幕座標） */
    r.pts = []; for (let u = SRC; u <= r.coast + 5; u += 2) { const p = river(r, u); r.pts.push({ u, x: p.x, y: SEA - bed(r, u) - p.z * DZ, w: lerp(2.2, r.k === 'A' ? 6 : 7.5, sm(SRC, FOOT + 60, u)) }); }
    const clear = (x, y, q) => r.pts.every(p => Math.hypot(p.x - x, (p.y - y) * 1.2) > q);
    const things = [];
    const house = (x, z, w, h, v) => things.push({ z, f: () => { const [a, b] = scr(r, x, z), D = w * 0.5; const wall = ['#efe3cb', '#e4d2b4', '#dfe6e4'][v % 3], roof = ['#c8553d', '#b8683c', '#5d7f95'][v % 3];
      g.fillStyle = 'rgba(20,44,30,0.35)'; g.beginPath(); g.ellipse(a + D * 0.8, b + 0.5, w * 0.95, 2.2, 0, 0, TAU); g.fill();
      g.fillStyle = mix(wall, '#3a4a4c', 0.35); poly(g, [[a + w / 2, b], [a + w / 2 + D, b - D * 0.45], [a + w / 2 + D, b - h - D * 0.45], [a + w / 2, b - h]]); g.fill();
      g.fillStyle = wall; g.fillRect(a - w / 2, b - h, w, h);
      if (h > w * 1.1) { g.fillStyle = mix(wall, '#ffffff', 0.4); poly(g, [[a - w / 2, b - h], [a - w / 2 + D, b - h - D * 0.45], [a + w / 2 + D, b - h - D * 0.45], [a + w / 2, b - h]]); g.fill(); }
      else { const hh = w * 0.5; g.fillStyle = roof; poly(g, [[a - w / 2 - 1, b - h], [a, b - h - hh], [a + D, b - h - hh - D * 0.45], [a + w / 2 + D + 1, b - h - D * 0.45], [a + w / 2 + 1, b - h]]); g.fill(); g.fillStyle = mix(wall, '#7a6a50', 0.1); poly(g, [[a - w / 2, b - h + 0.3], [a, b - h - hh + 1], [a + w / 2, b - h + 0.3]]); g.fill(); }
      g.fillStyle = 'rgba(52,84,102,0.85)'; for (let yy = b - h + 2.2; yy < b - 2.5; yy += 4) for (let k = 0; k < 2; k++) g.fillRect(a - w * 0.3 + k * w * 0.36, yy, w * 0.2, 2); } });
    const town = r.k === 'A'
      ? [[272, .8, 9, 8, 0], [286, .84, 8, 16, 2], [298, .78, 9, 20, 2], [311, .82, 8, 13, 1], [324, .76, 9, 8, 0], [262, .1, 11, 9, 1], [282, .07, 11, 10, 0], [303, .12, 11, 9, 0]]
      : [[352, .9, 8, 7, 0], [365, .88, 8, 7, 1], [376, .92, 8, 6, 0], [560, .9, 8, 7, 1], [573, .87, 8, 8, 0], [772, .88, 8, 9, 0], [784, .9, 8, 17, 2], [796, .87, 9, 22, 2], [809, .9, 8, 15, 1], [821, .86, 9, 19, 2], [835, .89, 8, 9, 0], [476, .06, 11, 9, 0], [494, .08, 11, 9, 1], [742, .07, 11, 9, 0]];
    town.forEach(h => house(...h));
    for (let i = 0; i < 620; i++) {
      const mtn = i < 210, x = mtn ? hash(i + 11) * (FOOT + 10) : FOOT + hash(i + 11) * (r.coast - FOOT - 16), z = 0.03 + hash(i + 700) * 0.95, h = height(r, x, z); if (h <= 0 || h > 54) continue;
      const s = (mtn ? 3.1 : 3.4) * lerp(1.35, 0.8, z) * (0.8 + 0.4 * hash(i + 90)), [a, b] = scr(r, x, z);
      if (!mtn && n2(x / 30 + 7, z * 4) < 0.5) continue;
      if (!clear(a, b - s, s + 7) || town.some(t => { const q = scr(r, t[0], t[1]); return Math.abs(q[0] - a) < t[2] * 0.9 + s && Math.abs(q[1] - b) < 13; })) continue;
      things.push({ z, f: () => { g.fillStyle = 'rgba(14,42,26,0.35)'; g.beginPath(); g.ellipse(a + s * 0.6, b, s * 1.1, s * 0.4, 0, 0, TAU); g.fill(); W5.ball(g, a, b - s, s, ['#4f9650', '#3f8446', '#66a551'][i % 3]); } });
    }
    things.sort((a, b) => b.z - a.z).forEach(o => o.f());
    /* 平時的河（還沒下雨也有水） */
    ribbon(g, r, SRC, r.coast + 5, 1.7, 'rgba(48,82,58,0.55)', 1); ribbon(g, r, SRC, r.coast + 5, 0, '#4f9cc0', 1);
    return m;
  }
  /* 河面：依下游寬度畫成帶狀（垂直方向壓扁） */
  function ribbon(g, r, u0, u1, grow, col, k) {
    const P = r.pts, a = [], b = []; let n = 0;
    for (let i = 0; i < P.length; i++) { const p = P[i]; if (p.u < u0 || p.u > u1) continue; const q = P[Math.max(0, i - 1)], s = P[Math.min(P.length - 1, i + 1)], dx = s.x - q.x, dy = (s.y - q.y) * 1.6, l = Math.hypot(dx, dy) || 1, w = (p.w * k + grow) / 2;
      const nx = -dy / l * w, ny = dx / l * w * 0.72; a.push([p.x + nx, p.y + ny]); b.push([p.x - nx, p.y - ny]); n++; }
    if (n < 2) return; g.fillStyle = col; poly(g, a.concat(b.reverse())); g.fill();
  }

  /* ═══ 時間：雨水前緣走到哪裡（山區兩列一樣快，B 到平原變慢；到海的秒數＝頁面的 arrive） ═══ */
  const vA = (ROWS[0].coast - RAINX) / (TW.A.arrive - TW.A.t0);
  ROWS.forEach(r => { r.tf = r.R.t0 + (FOOT - RAINX) / vA; });
  const front = (r, s) => s <= r.R.t0 ? RAINX : s < r.tf ? RAINX + (s - r.R.t0) * vA : Math.min(r.coast, FOOT + (s - r.tf) / (r.R.arrive - r.tf) * (r.coast - FOOT));
  const reach = (r, u) => u <= RAINX ? 0 : u <= FOOT ? r.R.t0 + (u - RAINX) / vA : r.tf + (u - FOOT) / (r.coast - FOOT) * (r.R.arrive - r.tf);
  /* 滲進地下的深度 0..1 */
  const wet = (r, x, s) => { if (s <= 0 || x > r.coast) return 0; const m = 0.34 * clamp01(s / 12), p = r.cap * clamp01((s - reach(r, x)) / 14), k = sm(RAINX - 20, FOOT + 90, x); return lerp(m, p, k) * sm(r.coast + 2, r.coast - 50, x); };

  /* ═══ 動態 ═══ */
  function soak(c, r, s) {
    if (s <= 0) return;
    const D = 58, a = [], b = [];
    for (let x = 0; x <= r.coast; x += 6) { const w = wet(r, x, s), y = r.top(x) + 3; a.push([x, y]); b.push([x, Math.min(BOT, y + w * D * (0.88 + 0.12 * Math.sin(x / 13)))]); }
    c.fillStyle = 'rgba(38,128,205,0.62)'; poly(c, a.concat(b.slice().reverse())); c.fill();
    c.strokeStyle = 'rgba(150,222,255,0.85)'; c.lineWidth = 1.8; c.beginPath(); let on = false; b.forEach((p, i) => { if (p[1] - a[i][1] < 1.5) { on = false; return; } on ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); on = true; }); c.stroke();
    /* 往下滲的水滴：跟著模擬時間走，停了就不動 */
    const N = Math.round(r.coast / 13);
    for (let i = 0; i < N; i++) { const x = 8 + i * 13 + hash(i + 40) * 6, w = wet(r, x, s) * D; if (w < 9) continue; const u = (s * 0.075 + hash(i + 80)) % 1, y = r.top(x) + 6 + u * (w - 8), al = Math.min(1, u * 6, (1 - u) * 5);
      c.fillStyle = 'rgba(214,243,255,' + (0.95 * al).toFixed(3) + ')'; c.beginPath(); c.moveTo(x, y - 6); c.quadraticCurveTo(x + 4.6, y + 0.6, x, y + 3.4); c.quadraticCurveTo(x - 4.6, y + 0.6, x, y - 6); c.fill(); }
  }
  function flood(c, r, s, t) {
    /* 平時的水光 */
    const sheen = (u0, u1, ph, col, lw, gap) => { c.strokeStyle = col; c.lineWidth = lw; c.setLineDash([7, gap]); c.lineDashOffset = -ph; c.lineCap = 'round'; c.beginPath(); let f = 1; r.pts.forEach(p => { if (p.u < u0 || p.u > u1) return; f ? c.moveTo(p.x, p.y) : c.lineTo(p.x, p.y); f = 0; }); c.stroke(); c.setLineDash([]); c.lineCap = 'butt'; };
    if (s <= 0) { sheen(SRC, r.coast, t * (r.k === 'A' ? 26 : 13), 'rgba(226,246,255,0.45)', 1.2, 26); return; }
    const u1 = front(r, s), k = clamp01(s / r.R.t0), fade = s > TW.RAIN ? Math.max(0.35, 1 - (s - TW.RAIN) / 40) : 1;
    c.save(); c.globalAlpha = k;
    const at = s >= r.R.arrive ? r.coast + 5 : u1;
    ribbon(c, r, SRC, at, 2.2 + 3 * fade, 'rgba(18,84,140,0.75)', 1); ribbon(c, r, SRC, at, 0.4 + 3 * fade, '#2fb4f5', 1);
    sheen(SRC, at, s * (r.k === 'A' ? 22 : 12), 'rgba(240,252,255,0.95)', 1.2 + 1 * fade, 13);
    if (s < r.R.arrive) { const p = r.pts[Math.min(r.pts.length - 1, Math.round((u1 - SRC) / 2))]; W5.glow(c, p.x, p.y, 20, '#c8f0ff', 0.75); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(p.x, p.y, 5, 3.6, 0, 0, TAU); c.fill(); }
    c.restore();
    /* 流進海裡 */
    const q = s - r.R.arrive; if (q > 0) {
      const e = r.pts[r.pts.length - 1], amt = ease(q / 5) * fade, w = r.k === 'A' ? 74 : 42;
      c.save(); c.beginPath(); c.rect(r.coast - 2, SEA - DZ, 960, DZ - 1); c.clip(); c.translate(e.x - 2, e.y); c.scale(1, 0.34); const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, rgba('#d8f6ff', 0.85 * amt)); g.addColorStop(0.6, rgba('#8fdcff', 0.45 * amt)); g.addColorStop(1, rgba('#8fdcff', 0)); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill();
      for (let i = 0; i < 3; i++) { const v = (s * 0.11 + i / 3) % 1; c.strokeStyle = rgba('#ffffff', 0.75 * amt * (1 - v)); c.lineWidth = 2.4; c.beginPath(); c.arc(0, 0, 8 + v * (w - 10), -1.15, 1.15); c.stroke(); } c.restore();
    }
  }
  function waves(c, r, t) {
    c.lineWidth = 1.3; c.lineCap = 'round'; const w = 960 - r.coast;
    for (let i = 0, n = Math.round(w / 17); i < n; i++) { const z = 0.08 + 0.8 * hash(i + 60), x = coastAt(r, z) + 22 + hash(i + 20) * (w - 40), y = SEA - z * DZ, a = 0.16 + 0.2 * Math.sin(t * 1.1 + i * 2.1); if (a <= 0 || x > 945) continue; const l = lerp(11, 6, z); c.strokeStyle = 'rgba(235,250,255,' + a.toFixed(3) + ')'; c.beginPath(); c.moveTo(x - l, y); c.quadraticCurveTo(x, y - 2.4, x + l, y); c.stroke(); }
    c.lineCap = 'butt';
  }
  function cloud(c, dark) {
    const P = [[30, 30, 21], [58, 21, 25], [92, 18, 27], [126, 22, 25], [156, 29, 21], [74, 35, 21], [112, 36, 21], [140, 38, 16], [44, 39, 16]];
    const hi = mix('#eef3f3', '#a7b7bf', dark), lo = mix('#a9bcc4', '#54666f', dark);
    c.save(); c.translate(14, 0); c.scale(0.92, 0.72); P.forEach(([x, y, q]) => { const g = c.createRadialGradient(x - q * 0.3, y - q * 0.45, 2, x, y, q); g.addColorStop(0, hi); g.addColorStop(0.6, 'rgb(' + hi.match(/\d+/g).map((v, i) => Math.round((+v + +lo.match(/\d+/g)[i]) / 2)).join(',') + ')'); g.addColorStop(1, lo); c.fillStyle = g; c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); }); c.restore();
  }
  let drops = null;
  function rain(c, r, t, k) {
    if (!drops) { drops = []; for (let i = 0; i < 74; i++) { const x = 16 + hash(i + 5) * 150, z = 0.05 + hash(i + 300) * 0.85; drops.push([x, SEA - Math.max(0, height(r, x, z)) - z * DZ, hash(i + 900)]); } }
    c.lineCap = 'round';
    drops.forEach(([x, y1, h], i) => { const y0 = 36, L = Math.max(8, y1 - y0), u = (t * 330 / L + h) % 1, y = y0 + u * L; c.strokeStyle = 'rgba(205,236,255,' + (0.9 * k).toFixed(3) + ')'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(x, Math.max(y0 - 4, y - 11)); c.lineTo(x - 1.4, y); c.stroke();
      if (u < 0.16) { c.strokeStyle = 'rgba(235,249,255,' + (0.8 * k * (1 - u / 0.16)).toFixed(3) + ')'; c.lineWidth = 1.3; c.beginPath(); c.ellipse(x, y1, 1.5 + u * 26, 0.8 + u * 11, 0, 0, TAU); c.stroke(); } });
    c.lineCap = 'butt';
  }

  /* ═══ 文字與量條 ═══ */
  const fit = (c, s, z, m) => { while (z > 22 && W5.tw(c, s, z) > m) z--; return z; };
  const T = (c, s, x, y, col, z, al, m) => W5.label(c, s, x, y, col, fit(c, s, z, m || 900), al);
  const BX = 262, BW = 680, BY = 52, BH = 34;
  const pct = v => Math.round(v / 500 * 20) * 5;                                       /* 示意數字：取到 5% */
  function bar(c, r, s, read) {
    const V = twVol(r.R, s), fell = 500 * clamp01(s / TW.RAIN), a = (fell - V) / 500 * BW, b = V / 500 * BW;
    W5.rr(c, BX, BY, BW, BH, 9); c.fillStyle = 'rgba(11,26,21,0.82)'; c.fill();
    c.save(); W5.rr(c, BX, BY, BW, BH, 9); c.clip();
    const seg = (x, w, c1, c2) => { if (w <= 0.3) return; c.fillStyle = vg(c, BY, BY + BH, [[0, c1], [1, c2]]); c.fillRect(x, BY, w, BH); c.fillStyle = 'rgba(255,255,255,0.28)'; c.fillRect(x, BY + 4, w, 6); };
    seg(BX, a, '#8fe08a', '#3f9a55'); seg(BX + BW - b, b, '#6fd2ff', '#1f82c8');
    if (s >= TW.RAIN && b > 1) { c.fillStyle = 'rgba(246,243,234,0.95)'; c.fillRect(BX + BW - b - 1.5, BY, 3, BH); }
    c.restore(); W5.rr(c, BX, BY, BW, BH, 9); c.strokeStyle = 'rgba(246,243,234,0.85)'; c.lineWidth = 2; c.stroke();
    const y = BY + BH + 23, k = ease(read / 0.5), kn = ease((read - 0.45) / 0.55), zh = L_('留在陸地', 'Stays on land'), se = L_('流到海', 'Reached the sea');
    const w1 = T(c, zh, BX + 2, y, KEEP, 24, 'left');
    if (kn > 0) { c.save(); c.globalAlpha = kn; const p = pct(twVol(r.R, TW.END)); T(c, L_('約 ', '~') + (100 - p) + '%', BX + w1 + 12, y, C.yellow, 32, 'left'); const n = L_('約 ', '~') + p + '%'; T(c, n, BX + BW - 2, y, C.yellow, 32, 'right'); c.restore(); }
    const nw = W5.tw(c, L_('約 ', '~') + '60%', 32) + 12; T(c, se, BX + BW - 2 - nw * k, y, BLUE, 24, 'right');
  }
  function watch(c, s) {
    const x = 742, y = 206, R = 36;
    c.fillStyle = '#d7dedb'; W5.rr(c, x - 6, y - R - 12, 12, 11, 2); c.fill(); c.save(); c.translate(x, y); c.rotate(0.7); W5.rr(c, -4, -R - 9, 8, 8, 2); c.fill(); c.restore();
    const g = c.createRadialGradient(x - 10, y - 12, 3, x, y, R); g.addColorStop(0, '#24493c'); g.addColorStop(1, '#0d201a'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); c.strokeStyle = C.white; c.lineWidth = 4; c.stroke();
    const f = clamp01(s / TW.END); if (f > 0) { c.fillStyle = rgba(C.yellow, 0.25); c.beginPath(); c.moveTo(x, y); c.arc(x, y, R - 5, -Math.PI / 2, -Math.PI / 2 + f * TAU); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, q = i % 3 ? 5 : 9; c.beginPath(); c.moveTo(x + Math.sin(a) * (R - 4 - q), y - Math.cos(a) * (R - 4 - q)); c.lineTo(x + Math.sin(a) * (R - 5), y - Math.cos(a) * (R - 5)); c.stroke(); }
    const a = f * TAU; c.strokeStyle = C.yellow; c.lineWidth = 3.5; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(a) * (R - 11), y - Math.cos(a) * (R - 11)); c.stroke(); c.lineCap = 'butt';
    T(c, Math.round(s) + L_(' 秒', ' s'), x + R + 16, y, C.yellow, 36, 'left');
  }
  function span(c, r, a) {
    if (a <= 0.01) return; c.save(); c.globalAlpha = a; const x0 = FOOT - 62, x1 = coastAt(r, 0), y = 240, m = (x0 + x1) / 2, s = r.k === 'A' ? L_('離海近', 'Near sea') : L_('離海很遠', 'Far from the sea'), w = W5.tw(c, s, 24) / 2 + 10;
    c.strokeStyle = C.yellow; c.lineWidth = 2; [x0, x1].forEach(x => { c.beginPath(); c.moveTo(x, y - 11); c.lineTo(x, y + 11); c.stroke(); });
    if (m - w - x0 > 14) { W5.arrow(c, m - w, y, x0 + 2, y, C.yellow, 3, 11); W5.arrow(c, m + w, y, x1 - 2, y, C.yellow, 3, 11); }
    T(c, s, m, y, C.yellow, 24); c.restore();
  }

  function draw(c, t, dt, L) {
    const s = L.sim || 0, read = L.read || 0;
    c.fillStyle = C.bg; c.fillRect(0, 0, 960, 540);
    ROWS.forEach(r => {
      const bg = store[r.k] || (store[r.k] = build(r));
      c.save(); c.translate(0, r.y0); c.imageSmoothingQuality = 'high'; c.drawImage(bg, 0, 0, 960, RH);
      c.fillStyle = C.bg; c.fillRect(0, BOT, 960, RH - BOT);
      waves(c, r, t); soak(c, r, s); flood(c, r, s, t);
      const on = s > 0 && s < TW.RAIN ? clamp01(Math.min(s, TW.RAIN - s) / 2) : 0;
      if (on > 0) rain(c, r, t, on);
      cloud(c, s > 0 ? lerp(0.35, 1, on) * (s >= TW.RAIN ? 0.5 : 1) : 0.35);
      const nm = r.k === 'A' ? L_('A 臺灣的河：短而陡', 'A Taiwan: short, steep') : L_('B 大陸型的河：長而緩', 'B Continental: long, gentle');
      T(c, nm, BX, 27, C.white, 30, 'left', 430);
      if (s >= r.R.arrive) { const k = ease((s - r.R.arrive) / 0.8); c.save(); c.globalAlpha = Math.max(0.05, k); T(c, Math.round(r.R.arrive) + L_(' 秒流到海', ' s to the sea'), 942, 27, BLUE, 28, 'right', 250); c.restore(); }
      bar(c, r, s, read);
      T(c, L_('海', 'Sea'), r.k === 'A' ? 520 : 914, r.k === 'A' ? 166 : 218, C.white, 28);
      const sk = r.k === 'B' ? ease((s - 12) / 4) : 0;
      span(c, r, r.k === 'B' ? 1 - ease((s - 7) / 4) : 1 - ease((s - 2) / 3));
      if (sk > 0) { c.save(); c.globalAlpha = sk; T(c, L_('流得慢，一路滲進地下', 'Slow flow soaks into the ground'), 430, 244, '#d8f3ff', 26); c.restore(); }
      c.restore();
    });
    watch(c, s);
  }
  const cfg = LABS.tw.cfg; cfg.draw = draw;
  cfg.flow[1].zone = { x: 6, y: 4, w: 184, h: 440 };          /* 兩座山和雲 */
  cfg.flow[2].zone = { x: BX - 8, y: BY - 6, w: BW + 16, h: 82 };   /* A 的量條 */
})();
