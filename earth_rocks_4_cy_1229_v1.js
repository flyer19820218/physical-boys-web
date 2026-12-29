/* earth_rocks_4｜互動「岩石的循環」實景剖面（只換畫圖；CYS 狀態、cyDo／cyGo／cyArrive／自動示範全部沿用頁面原本的）
   左：火山與花岡岩山；中：地下深處的變質岩；右：海底沉積物與沉積岩、露出海面的沉積岩崖；下：岩漿庫。
   會就地更新頁面的 CY_N（五個點的位置）、CY_E（11 條箭頭的曲線與標籤位置）、CY.BW／BH（點擊範圍），所以原本的點擊判斷自動對上新畫面。
   作用、起點、終點、名稱、顏色都沒改。掛載：放在頁面主程式之後（defer）。 */
(function () {
  'use strict';
  if (typeof CY === 'undefined' || typeof CYS === 'undefined' || typeof cyArrive !== 'function') return;
  const W = 960, H = 540, TAU = Math.PI * 2, SLOW = 2.1;   /* 一條路徑走 CY.MOVE × SLOW 秒，過程才看得清楚；暫停時頁面把 CY.MOVE 調很大，一樣會停 */
  const cl = v => (v < 0 ? 0 : v > 1 ? 1 : v), lerp = (a, b, k) => a + (b - a) * k, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const RT = new Float32Array(65536); { let s = 77129; for (let i = 0; i < 65536; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; RT[i] = s / 4294967296; } }
  const h1 = (n, k) => RT[(n * 97 + k * 7919) & 65535], h2 = (i, j, k) => RT[((i & 255) + ((j & 255) << 8) + k * 7919) & 65535];
  const n2 = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const p = i & 255, q = (i + 1) & 255, r = (j & 255) << 8, s = ((j + 1) & 255) << 8; return lerp(lerp(RT[r | p], RT[r | q], f), lerp(RT[s | p], RT[s | q], f), g); };
  const mk = (w, h) => { const v = document.createElement('canvas'); v.width = w; v.height = h; return v; };
  const px = (w, h, f) => { const v = mk(w, h), g = v.getContext('2d'), im = g.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const q = f(x, y); if (!q) continue; const n = (y * w + x) * 4; d[n] = q[0]; d[n + 1] = q[1]; d[n + 2] = q[2]; d[n + 3] = q[3] === undefined ? 255 : q[3]; } g.putImageData(im, 0, 0); return v; };
  const mul = (c, s) => [c[0] * s, c[1] * s, c[2] * s], mix = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)];

  /* ═══ 位置：五個點、11 條箭頭（起點、終點、作用與頁面相同，只換曲線） ═══ */
  const POS = { MAG: [420, 480], IGN: [215, 270], SED: [660, 238], SRK: [815, 392], MET: [490, 310] };
  Object.keys(POS).forEach(k => { CY_N[k].x = POS[k][0]; CY_N[k].y = POS[k][1]; });
  CY.BW = 156; CY.BH = 114;
  const PATHS = { /* [曲線, 標籤中心] */
    'MAG>IGN': [[[345, 505], [215, 525], [150, 450], [180, 338]], [112, 500]], 'IGN>SED': [[[258, 214], [310, 100], [520, 105], [606, 203]], [440, 112]],
    'SED>SRK': [[[734, 264], [790, 264], [814, 284], [815, 326]], [838, 226]], 'SRK>MAG': [[[790, 456], [750, 494], [640, 502], [500, 488]], [664, 458]],
    'IGN>MAG': [[[232, 338], [245, 400], [290, 440], [348, 466]], [345, 402]], 'SRK>SED': [[[872, 372], [932, 325], [926, 95], [720, 206]], [806, 138]],
    'IGN>MET': [[[272, 278], [325, 268], [370, 272], [430, 292]], [350, 236]], 'SRK>MET': [[[750, 384], [690, 380], [630, 352], [556, 304]], [694, 316]],
    'MET>SED': [[[500, 258], [508, 165], [545, 165], [590, 226]], [394, 220]], 'MET>MAG': [[[498, 390], [492, 408], [474, 424], [452, 438]], [408, 410]],
    'MET>MET': [[[546, 370], [566, 446], [676, 414], [572, 342]], [676, 474]]
  };
  CY_E.forEach(e => { const q = PATHS[e[0] + '>' + e[1]]; e[3] = q[0]; const m = cyAt(cyEnds(e), e[5]); e[4] = [q[1][0] - m[0], q[1][1] - m[1]]; });

  /* ═══ 岩石材質（回傳 rgb） ═══ */
  function cell(x, y, s, k) { const i = Math.floor(x / s), j = Math.floor(y / s); let a = 9e9, b = 9e9, id = 0; for (let q = j - 1; q <= j + 1; q++) for (let p = i - 1; p <= i + 1; p++) { const dx = (p + h2(p, q, k)) * s - x, dy = (q + h2(p, q, k + 1)) * s - y, d = dx * dx + dy * dy; if (d < a) { b = a; a = d; id = h2(p, q, k + 2); } else if (d < b) b = d; } return [id, Math.sqrt(b) - Math.sqrt(a), Math.sqrt(a)]; }
  const T = {
    granite(x, y) { const q = cell(x, y, 8, 3), i = q[0], c = i < 0.36 ? [222, 170, 148] : i < 0.7 ? [234, 229, 219] : i < 0.86 ? [160, 166, 170] : [46, 42, 44]; return mul(c, (q[1] < 0.8 ? 0.78 : 1) * (0.9 + 0.2 * n2(x / 2.2, y / 2.2))); },
    sed(x, y) { const v = y + 5 * n2(x / 40, 3) + 1.5 * n2(x / 9, y / 9), L = [[13, 0], [9, 1], [17, 2], [8, 1], [12, 0], [15, 3], [10, 1]]; let m = ((v % 84) + 84) % 84, i = 0; while (i < 6 && m > L[i][0]) m -= L[i++][0]; const k = L[i][1], g = 0.86 + 0.28 * RT[(Math.floor(x) * 73 + Math.floor(y) * 1931) & 65535], e = m < 1.3 ? 0.68 : 1;
      if (k === 2) { const q = cell(x, y * 1.15, 9, 9); return q[1] < 1.7 ? mul([176, 138, 92], e * g) : mul([[206, 196, 180], [150, 120, 96], [224, 190, 140], [122, 124, 122]][Math.floor(q[0] * 4)], e * (1.12 - q[2] * 0.045)); }
      return mul(k === 0 ? [222, 180, 118] : k === 1 ? [128, 98, 76] : [196, 142, 88], e * g * (0.92 + 0.16 * n2(x / 30, y / 1.6))); },
    slate(x, y) { const v = y + 0.16 * x + 2 * n2(x / 30, y / 12), a = n2(v / 2.4, 4 + x / 90), b = n2(x / 70 + 8, v / 0.9); return mul([112, 126, 146], 0.6 + 0.5 * a + 0.25 * b); },
    schist(x, y) { const v = y + 5 * Math.sin(x / 17 + 2 * n2(x / 30, y / 20)) + 0.1 * x, a = n2(x / 16, v / 2.1), g = RT[(Math.floor(x / 2) * 37 + Math.floor(y) * 811) & 65535]; return mix(mul([134, 148, 142], 0.55 + 0.75 * a), [246, 250, 244], g > 0.94 ? 0.75 : 0); },
    gneiss(x, y) { const v = y + 6 * Math.sin(x / 21 + 3 * n2(x / 46, y / 30)) + 4 * n2(x / 13, y / 13), a = n2(x / 60 + 3, v / 6.2), k = sm(0.42, 0.56, a), g = 0.86 + 0.28 * n2(x / 2, y / 2); return mul(mix([62, 60, 72], [230, 224, 222], k), g); },
    ggneiss(x, y) { const v = y + 6 * Math.sin(x / 21 + 3 * n2(x / 46, y / 30)), a = n2(x / 60 + 3, v / 6.4), q = cell(x, v * 1.9, 8, 5), g = (q[1] < 0.7 ? 0.8 : 1) * (0.9 + 0.2 * n2(x / 2, y / 2)); return mul(a < 0.43 ? [58, 52, 58] : q[0] < 0.55 ? [226, 164, 140] : [236, 228, 216], g); },
    basalt(x, y) { return mul([84, 80, 82], 0.75 + 0.4 * n2(x / 5, y / 5) + 0.25 * n2(x / 1.7, y / 1.7)); },
    magma(x, y) { const a = n2(x / 20 + 1.6 * n2(x / 13, y / 13), y / 12), b = n2(x / 7, y / 6); return mix(mix([190, 44, 18], [255, 138, 44], sm(0.2, 0.62, a)), [255, 226, 130], sm(0.6, 0.95, a * 0.75 + b * 0.32)); }
  };

  /* ═══ 標本：一塊有頂面、前面、稜角的石頭（2 倍解析度） ═══ */
  const SW = 132, SH = 88, SHAPE = {
    IGN: { p: [[14, 50], [26, 24], [54, 10], [88, 14], [114, 34], [120, 58], [102, 76], [58, 80], [24, 72]], r: [[0, 48], [30, 40], [62, 44], [94, 36], [132, 50]], v: [46, 84] },
    SRK: { p: [[12, 30], [40, 11], [112, 13], [121, 30], [119, 70], [90, 79], [16, 76]], r: [[0, 31], [50, 33], [92, 35], [132, 27]], v: [90, 200] },
    MET: { p: [[10, 46], [30, 20], [72, 10], [108, 20], [123, 44], [112, 68], [76, 80], [32, 76]], r: [[0, 44], [36, 34], [74, 38], [132, 38]], v: [60, 96] }
  };
  const inP = (P, x, y) => { let k = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const a = P[i], b = P[j]; if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) k = !k; } return k; };
  const ln = (P, x) => { for (let i = 1; i < P.length; i++) if (x <= P[i][0]) return lerp(P[i - 1][1], P[i][1], (x - P[i - 1][0]) / (P[i][0] - P[i - 1][0])); return P[P.length - 1][1]; };
  const memo = {};
  const once = (k, f) => memo[k] || (memo[k] = f());
  /* kind＝材質；cut＝岩漿覆蓋的程度（一顆一顆礦物熔化／結晶） */
  function stone(shape, kind, cut) {
    return once(shape + kind + (cut || 0), () => { const S = SHAPE[shape];
      return px(SW * 2, SH * 2, (X, Y) => { const x = X / 2, y = Y / 2, wx = x + 3 * (n2(x / 9, y / 9) - 0.5), wy = y + 3 * (n2(x / 9 + 40, y / 9) - 0.5);
        if (!inP(S.p, wx, wy)) return null;
        if (cut) { const q = cell(x, y, 8, 3); if (0.75 * h2(Math.floor(q[0] * 255), 9, 1) + 0.25 * n2(x / 20, y / 20) > cut) return null; }
        const r = ln(S.r, wx), top = wy < r, sv = wx < S.v[0] ? 1 : wx < S.v[1] ? 0.86 : 0.68, ed = Math.abs(wy - r) < 0.9 ? 1.2 : 1, edge = inP(S.p, wx - 2, wy - 2) ? 1 : 1.18, low = inP(S.p, wx + 2, wy + 4) ? 1 : 0.7;
        const c = kind === 'magma' ? T.magma(x, y) : T[kind](x, top ? r - (r - y) * 1.7 : y); return mul(c, (kind === 'magma' ? 0.92 : 1) * lerp(1, (top ? 1.16 : sv) * ed * edge * low, kind === 'magma' ? 0.35 : 1)); }); });
  }
  const PILE = () => once('pile', () => { const v = mk(SW * 2, SH * 2), g = v.getContext('2d'); g.scale(2, 2);
    const top = x => 74 - 56 * Math.pow(Math.max(0, Math.sin(Math.PI * cl((x - 6) / 120))), 0.8);
    for (let n = 0; n < 2600; n++) { const x = 6 + 120 * h1(n, 1), t = top(x), y = lerp(t, 78, h1(n, 2)); g.fillStyle = ['#e2c184', '#c79f64', '#a88454', '#f0d8a4'][n & 3]; g.fillRect(x, y, 1.7, 1.7); }
    const L = []; for (let n = 0; n < 90; n++) { const x = 12 + 108 * h1(n, 3), t = top(x) + 3; L.push([x, lerp(t, 77, h1(n, 4)), 2.4 + 5.4 * Math.pow(h1(n, 5), 2)]); } L.sort((a, b) => a[1] - b[1]);
    L.forEach((q, n) => pebble(g, q[0], q[1], q[2], ['#b9b2a6', '#8d7560', '#d6a583', '#6f7672', '#d9d2c2'][n % 5], n)); return v; });
  function pebble(g, x, y, r, col, n) { g.save(); g.translate(x, y); g.rotate(h1(n, 7) * 3); g.fillStyle = 'rgba(40,26,16,0.5)'; g.beginPath(); g.ellipse(0.8, 1.2, r * 1.15, r * 0.85, 0, 0, TAU); g.fill(); const q = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r * 1.2); q.addColorStop(0, '#fff6e2'); q.addColorStop(0.35, col); q.addColorStop(1, '#4a3a2e'); g.fillStyle = q; g.beginPath(); g.ellipse(0, 0, r * 1.12, r * 0.84, 0, 0, TAU); g.fill(); g.restore(); }
  const BLOB = () => once('blob', () => px(SW * 2, SH * 2, (X, Y) => { const x = X / 2, y = Y / 2, u = (x - 66) / 57, v = (y - 45) / 33, a = Math.atan2(v, u), R = 0.94 + 0.05 * Math.sin(a * 3 + 1) + 0.03 * Math.sin(a * 5), d = Math.hypot(u, v) / R; if (d > 1) return null; return mix(T.magma(x, y), [150, 32, 16], sm(0.72, 1, d) * 0.8); }));
  const rockOf = () => CYS.rock || 'gneiss';
  const kindOf = id => ({ IGN: 'granite', SRK: 'sed', MET: rockOf() })[id];
  const sprite = id => (id === 'MAG' ? BLOB() : id === 'SED' ? PILE() : stone(id, kindOf(id)));
  /* s＝相對節點大小；節點標本寬 116 */
  const put = (c, v, x, y, s, a, sy) => { if (a <= 0 || s <= 0) return; const w = 116 * s, h = w * SH / SW * (sy || 1), o = c.globalAlpha; c.globalAlpha = o * cl(a); c.drawImage(v, x - w / 2, y - h / 2, w, h); c.globalAlpha = o; };

  /* ═══ 地景 ═══ */
  const LAND = [[-60, 210], [0, 160], [44, 104], [80, 66], [95, 74], [110, 66], [140, 100], [172, 142], [200, 146], [236, 116], [262, 106], [292, 124], [340, 148], [400, 160], [470, 170], [530, 182], [566, 200], [620, 238], [700, 262], [800, 268], [856, 258], [880, 180], [898, 128], [930, 118], [1020, 122]];
  const surf = x => { let i = 1; while (i < LAND.length - 3 && x > LAND[i + 1][0]) i++; const a = LAND[i - 1], b = LAND[i], c = LAND[i + 1], d = LAND[i + 2], t = (x - b[0]) / (c[0] - b[0]), m1 = (c[1] - a[1]) / (c[0] - a[0]) * (c[0] - b[0]), m2 = (d[1] - b[1]) / (d[0] - b[0]) * (c[0] - b[0]), t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * b[1] + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * c[1] + (t3 - t2) * m2; };
  const SEA = 188, SF = []; for (let x = 0; x <= W; x++) SF[x] = surf(x) + (x < 540 || x > 868 ? 5 * (n2(x / 9, 5) - 0.5) + 2.4 * (n2(x / 3, 9) - 0.5) : 1.5 * (n2(x / 6, 5) - 0.5));
  const magD = (x, y) => { const w = 12 * (n2(x / 34, y / 34) - 0.5), a = Math.hypot((x - 335) / 275, (y - 520) / 92) - 1 + w / 70, cx = 95 + 34 * sm(330, 470, y), cw = 6 + 11 * sm(150, 470, y), b = y > 64 ? (Math.abs(x - cx + w * 0.5) - cw) / 90 : 9; return Math.min(a, b); };
  const scene = () => once('scene', () => { const v = px(W, H, (x, y) => {
    const s = SF[x], gr = RT[(x * 73 + y * 1931) & 65535];
    if (y < s) {
      if (y >= SEA && x > 520) { const d = (y - SEA) / 80; return mul(mix([44, 138, 168], [14, 62, 92], cl(d)), 0.95 + 0.12 * n2(x / 40 + y / 14, y / 7)); }
      const k = cl(y / 200), cd = sm(0.56, 0.9, n2(x / 90 + 7, y / 17) * 0.7 + n2(x / 26, y / 8) * 0.3) * sm(70, 110, y) * 0.35, far = 150 + 26 * n2(x / 50, 2) - 26 * n2(x / 130, 6); let c = mix([16, 42, 58], [96, 150, 164], k * k); c = mix(c, [214, 228, 226], cd); if (y > far && x < 560) c = mix(c, [58, 98, 104], 0.7); return c;
    }
    const m = magD(x, y); if (m < 0) return mul(T.magma(x * 0.55, y * 0.55), lerp(0.62, 0.8, sm(0, -0.3, m)));
    const wx = x + 26 * (n2(x / 38, y / 30) - 0.5), dep = y - s; let c;
    const gB = Math.hypot((wx - 232) / 130, (y - 262) / 138) < 1 || (wx > 176 && wx < 340 && y < 262), sR = wx > 604 + 0.28 * (y - 230) && y < 500 + 26 * (n2(x / 50, 3) - 0.5);
    if (gB) c = mul(T.granite(x, y), 0.6);
    else if (wx < 200 && y < 372 + 34 * (n2(x / 40, 8) - 0.5)) { const q = dep + 3 * n2(x / 14, y / 14), b = Math.floor(q / 13) & 1; c = mul(T.basalt(x, y), b ? 0.62 : 0.92); if (b) c = mix(c, [120, 84, 62], 0.25); }
    else if (sR) { const lift = 120 * sm(820, 960, x); c = dep < 24 && x < 866 ? mul(RT[(x * 31 + y * 977) & 65535] > 0.5 ? [206, 172, 116] : [168, 134, 88], 0.8) : mul(T.sed(x * 0.8, (y + lift - 0.05 * x) * 0.8), 0.55); }
    else if (y < 470 && wx > 330) c = mul(T.gneiss(x * 0.7, (y - 0.22 * Math.abs(x - 480)) * 0.7), 0.42);
    else c = mul(T.basalt(x * 0.7, y * 0.7), 0.55);
    if (!sR && wx > 640 && y >= 470) c = mul(T.basalt(x * 0.7, y * 0.7), 0.5);
    c = mix(c, mul([255, 96, 36], 0.85), 0.62 * Math.exp(-Math.max(0, m) * 9)); c = mul(c, 0.95 - 0.2 * cl(dep / 380) + 0.05 * (gr - 0.5));
    if (x < 566 && x > 128 && dep < 7 && (x < 180 || x > 318)) c = mix([112, 164, 78], [66, 104, 54], dep / 7);
    else if (dep < 2.4) c = mix(c, [246, 236, 214], 0.45);
    return c;
  }), g = v.getContext('2d');
    /* 樹 */
    [146, 160, 330, 346, 366, 384, 404, 428, 446, 452].forEach((x, i) => { const y = SF[x] + 2, r = 6 + 3 * h1(i, 5); g.fillStyle = '#5a4130'; g.fillRect(x - 1, y - r * 1.4, 2, r * 1.4); const q = g.createRadialGradient(x - 2, y - r * 2, 1, x, y - r * 1.7, r); q.addColorStop(0, '#8cc26a'); q.addColorStop(1, '#2f5d38'); g.fillStyle = q; g.beginPath(); g.arc(x, y - r * 1.7, r, 0, TAU); g.fill(); });
    /* 山頂的殘雪、河流 */
    g.strokeStyle = 'rgba(240,248,250,0.85)'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); for (let x = 242; x <= 276; x++) g.lineTo(x, SF[x] + 2.5); g.stroke();
    g.strokeStyle = '#5fc3e6'; g.lineWidth = 3.4; g.beginPath(); for (let x = 300; x <= 548; x++) g.lineTo(x, Math.min(SF[x], SEA) + 1); g.stroke();
    return v; });

  /* ═══ 會動的環境：海面、岩漿微光 ═══ */
  function ambient(c, t) {
    const seaX = 546; c.fillStyle = 'rgba(214,244,250,0.75)'; c.beginPath(); for (let x = seaX; x <= 884; x += 4) c.lineTo(x, SEA + 1.6 * Math.sin(x / 15 + t * 1.6)); for (let x = 884; x >= seaX; x -= 4) c.lineTo(x, SEA + 2.4 + 1.6 * Math.sin(x / 15 + t * 1.6)); c.fill();
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 5; i++) { const x = 140 + i * 90, y = 508 - 14 * Math.sin(i * 0.7); kBlob(c, '#ff8a3c', x, y, 62, 0.13 + 0.08 * Math.sin(t * 1.3 + i * 1.9)); } kBlob(c, '#ff7a30', 95, 70, 28, 0.35 + 0.1 * Math.sin(t * 2)); c.restore();
    for (let i = 0; i < 5; i++) { const u = (t * 0.09 + i / 5) % 1; kBlob(c, '#c8d2d0', 95 + 26 * u + 7 * Math.sin(u * 7 + i), 58 - 46 * u, 7 + 17 * u, 0.32 * Math.sin(Math.PI * u)); }
  }

  /* ═══ 箭頭、文字 ═══ */
  const FONT = s => `bold ${s}px "Noto Sans TC", "JetBrains Mono", sans-serif`;
  let BOX = [];
  function pill(c, s, x, y, col, size, o) { /* o：{fg, bg, line, n:名稱} */
    c.font = FONT(size); const w = c.measureText(s).width + 22, h = size + 12; c.fillStyle = o.bg; e_rr(c, x - w / 2, y - h / 2, w, h, h / 2); c.fill(); if (o.line) { c.strokeStyle = o.line; c.lineWidth = 2.5; c.stroke(); }
    c.fillStyle = o.fg; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, x, y + 1); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; BOX.push([o.n || s, x - w / 2, y - h / 2, x + w / 2, y + h / 2]);
  }
  function arrow(c, e, t, going, from) {
    const E = cyEnds(e), col = CY_C[e[2]], on = going || from;
    cyArrowPath(c, E, '#0d201a', on ? 13 : 9, on ? 31 : 23, on ? 0.75 : 0.45);
    if (on) { c.save(); c.shadowColor = col; c.shadowBlur = 14; cyArrowPath(c, E, col, 8, 26, 1); c.restore(); } else cyArrowPath(c, E, col, 5, 18, 0.55);
    if (from) { c.fillStyle = '#fffbe6'; for (let i = 0; i < 3; i++) { const q = cyAt(E, ((t * 0.45 + i / 3) % 1) * 0.85); c.beginPath(); c.arc(q[0], q[1], 3.4, 0, TAU); c.fill(); } }
  }

  /* ═══ 五種作用：都是進度 p（0～1）的函式 ═══ */
  const US = { IGN: 0.3, MET: 0.46, SRK: 0.62 };           /* 風化：岩石先到地表的位置（沿箭頭的比例） */
  const PAL = { IGN: ['#dcaa94', '#e8e2d8', '#8e9498', '#54504e'], SRK: ['#d8b27a', '#a7835a', '#c9925c', '#8a6a4c'], MET: ['#e0dada', '#6a6878', '#b9b2c4', '#8c93a2'] };
  const push = (c, x, y, d, a) => { if (a <= 0) return; c.globalAlpha = a; [-26, 0, 26].forEach(k => e_arrow(c, x + k, y - d * 26, x + k, y, '#ffe066', 5, 13)); c.globalAlpha = 1; };
  function magmaOver(c, sh, k, x, y, s, a, sy) { if (k <= 0) return; const f = cl(k) * 12, i = Math.floor(f); if (i > 0) put(c, stone(sh, 'magma', Math.min(i, 12) / 12 * 1.05), x, y, s, a, sy); if (i < 12) put(c, stone(sh, 'magma', (i + 1) / 12 * 1.05), x, y, s, a * (f - i), sy); }

  function doCool(c, e, p) {
    const E = cyEnds(e), q = cyAt(E, sm(0.02, 0.62, p)), cy1 = lerp(q[1], POS.IGN[1] - 18, sm(0.62, 0.9, p)), cx = lerp(q[0], POS.IGN[0], sm(0.62, 0.9, p));
    /* 火山：岩漿上升、流出、變暗凝固 */
    const up = sm(0, 0.35, p), fl = sm(0.3, 0.72, p), cold = sm(0.66, 1, p);
    c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 6; i++) { const u = up - i * 0.07; if (u > 0) kBlob(c, '#ffb040', 95 + 34 * sm(330, 470, 460 - 392 * u), 460 - 392 * u, 24, 0.6 * (1 - cold)); } c.restore();
    [[86, -1], [104, 1]].forEach(([x0, d]) => { const n = Math.floor(58 * fl); if (n < 2) return; c.lineCap = 'round'; c.lineJoin = 'round'; const go = (w, col) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (let i = 0; i <= n; i++) { const x = x0 + d * i; c.lineTo(x, SF[Math.max(0, x)] + 1); } c.stroke(); }; go(9, kMix('#b8321c', '#3a3436', cold)); go(5, kMix('#ffb84a', '#5b5254', cold)); });
    if (p > 0.28 && p < 0.7) { c.fillStyle = '#ffb04a'; for (let i = 0; i < 9; i++) { const u = ((p - 0.28) * 5 + i / 9) % 1, vx = (h1(i, 21) - 0.5) * 60; c.globalAlpha = 1 - u; c.beginPath(); c.arc(95 + vx * u, 64 - 74 * u + 80 * u * u, 2.6, 0, TAU); c.fill(); } c.globalAlpha = 1; }
    /* 地下：岩漿團慢慢冷卻，礦物一顆一顆結晶 */
    const k = 1 - sm(0.4, 0.94, p); c.save(); c.globalCompositeOperation = 'lighter'; kBlob(c, '#ff7a30', cx, cy1, 84, 0.6 * k); c.restore();
    put(c, stone('IGN', 'granite'), cx, cy1, 1, 1 - sm(0.98, 1, k)); magmaOver(c, 'IGN', k, cx, cy1, 1, 1);
  }
  function doWea(c, e, p) {
    const E = cyEnds(e), id = e[0], us = US[id], a = cyAt(E, us), u0 = us * sm(0, 0.3, p), q = cyAt(E, u0), brk = sm(0.36, 0.72, p);
    /* 雲和雨 */
    const w = sm(0.12, 0.28, p) * (1 - sm(0.8, 0.96, p)), cy = Math.max(92, a[1] - 78); if (w > 0) { [[-36, 4, 24], [-12, -5, 30], [16, -3, 29], [40, 5, 22]].forEach(b => { kBlob(c, '#8fa3aa', a[0] + b[0], cy + b[1], b[2] * 1.35, w); }); c.strokeStyle = 'rgba(176,226,255,0.85)'; c.lineWidth = 2; c.lineCap = 'round'; for (let i = 0; i < 26; i++) { const x = a[0] - 50 + 100 * h1(i, 31), y1 = Math.min(SF[Math.round(cl(x / W) * W)], x > 546 && x < 880 ? SEA : 999), v = (p * 7 + h1(i, 32)) % 1, y = lerp(cy + 14, y1, v); if (y1 < cy + 24) continue; c.globalAlpha = w * 0.9; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 2, Math.min(y1, y + 11)); c.stroke(); } c.globalAlpha = 1; }
    const s = lerp(0.86, 0.6, brk); if (brk < 1) { put(c, sprite(id), q[0], q[1], s, 1 - sm(0.45, 1, brk));
      const ck = sm(0.28, 0.42, p) * (1 - brk); if (ck > 0) { c.strokeStyle = `rgba(30,20,16,${ck})`; c.lineWidth = 2.4; [[[-30, -8], [-12, -2], [-6, 14], [4, 22]], [[24, -20], [10, -6], [16, 8], [34, 12]], [[-12, -2], [10, -6]]].forEach(l => { c.beginPath(); l.forEach(z => c.lineTo(q[0] + z[0] * s, q[1] + z[1] * s)); c.stroke(); }); } }
    /* 碎屑：一路搬運、越來越小越圓，落到沉積物堆 */
    for (let n = 0; n < 26; n++) { const t0 = 0.38 + 0.26 * h1(n, 41), v = cl((p - t0) / 0.34); if (v <= 0) continue; const u = lerp(us, 1, v * v * (1.6 - 0.6 * v)), g = cyAt(E, u), fan = 1 - sm(0.55, 1, v), dx = (h1(n, 42) - 0.5) * lerp(20, 70, sm(0.6, 1, v)), dy = (h1(n, 43) - 0.5) * 22 - 9 * Math.abs(Math.sin(v * 9 + n)) * fan + 20 * sm(0.8, 1, v), r = lerp(9, 3.2, v) * (0.6 + 0.7 * h1(n, 44)), col = PAL[id][n & 3];
      if (v > 0.5) pebble(c, g[0] + dx, g[1] + dy, r, col, n); else { c.save(); c.translate(g[0] + dx, g[1] + dy); c.rotate(n + v * 7); c.beginPath(); for (let i = 0; i < 5; i++) { const z = i / 5 * TAU, R = r * (0.8 + 0.5 * h1(n * 5 + i, 45)); c.lineTo(Math.cos(z) * R, Math.sin(z) * R); } c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = 'rgba(40,28,20,0.75)'; c.lineWidth = 1.3; c.stroke(); c.restore(); } }
  }
  function doCmp(c, e, p) {
    const E = cyEnds(e), q = cyAt(E, sm(0.05, 0.85, p)), k = sm(0.12, 0.55, p), ce = sm(0.5, 0.78, p), dn = sm(0.78, 0.97, p), x = lerp(lerp(POS.SED[0], q[0], sm(0, 0.12, p)), POS.SRK[0], sm(0.8, 0.95, p)), y = lerp(lerp(POS.SED[1] - 16, q[1], sm(0, 0.12, p)), POS.SRK[1] - 18, sm(0.75, 0.97, p)), w = 100, h = lerp(84, 56, k);
    if (dn < 1) { c.save(); c.globalAlpha = 1 - dn; c.save(); e_rr(c, x - w / 2, y - h / 2, w, h, 8); c.fillStyle = '#17465a'; c.fill(); c.clip(); c.fillStyle = `rgba(226,188,122,${ce})`; c.fillRect(x - w / 2, y - h / 2, w, h);
      for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { const n = r * 9 + i, gx = x - w / 2 + (i + (r & 1 ? 0.5 : 0)) * 12.4 + (1 - k) * 6 * (h1(n, 51) - 0.5), gy = y + h / 2 - 5.5 - r * lerp(17, 10.9, k) + (1 - k) * 6 * (h1(n, 52) - 0.5); pebble(c, gx, gy, 5.2 + 1.6 * h1(n, 53), ['#e2c184', '#b98f5c', '#a7a196', '#d6a583'][n & 3], n); } c.restore();
      c.strokeStyle = '#fff3d0'; c.lineWidth = 2.5; e_rr(c, x - w / 2, y - h / 2, w, h, 8); c.stroke(); c.restore(); }
    put(c, stone('SRK', 'sed'), x, y, 1, dn); push(c, x, y - h / 2 - 5, 1, sm(0.08, 0.18, p) * (1 - sm(0.6, 0.74, p)));
  }
  function doMet(c, e, p) {
    const E = cyEnds(e), self = e[0] === e[1], q = cyAt(E, sm(0.04, 0.9, p)), f = POS[e[0]], g = POS.MET, i0 = sm(0, 0.12, p), i1 = sm(0.84, 1, p), x = lerp(lerp(f[0], q[0], i0), g[0], i1), y = lerp(lerp(f[1] - 18, q[1], i0), g[1] - 20, i1);
    const to = self ? CY_NEXT[CYS.rock || 'slate'] : e[0] === 'IGN' ? 'ggneiss' : 'slate', k = sm(0.32, 0.78, p), ht = sm(0.08, 0.3, p) * (1 - sm(0.76, 0.92, p)), sq = 1 - 0.16 * sm(0.15, 0.6, p) * (1 - i1), s = 0.92;
    c.save(); c.globalCompositeOperation = 'lighter'; kBlob(c, '#ff6a30', x, y, 82, 0.75 * ht); c.restore();
    put(c, self ? stone('MET', CYS.rock || 'slate') : sprite(e[0]), x, y, s, 1 - sm(0.8, 1, k), sq); put(c, stone('MET', to), x, y, s, k, sq);
    if (ht > 0) { push(c, x, y - 33 * sq, 1, ht); push(c, x, y + 33 * sq, -1, ht); }
  }
  function doMelt(c, e, p) {
    const E = cyEnds(e), q = cyAt(E, sm(0.04, 0.88, p)), f = POS[e[0]], g = POS.MAG, i0 = sm(0, 0.12, p), i1 = sm(0.82, 1, p), x = lerp(lerp(f[0], q[0], i0), g[0], i1), y = lerp(lerp(f[1] - 18, q[1], i0), g[1] - 16, i1), k = sm(0.14, 0.72, p), bl = sm(0.7, 0.92, p);
    c.save(); c.globalCompositeOperation = 'lighter'; kBlob(c, '#ff6a30', x, y, 88, 0.7 * sm(0.05, 0.4, p)); c.restore();
    if (bl < 1) { put(c, sprite(e[0]), x, y, 0.95, 1 - sm(0.9, 1, k)); magmaOver(c, e[0], k, x, y, 0.95, 1 - bl); }
    put(c, BLOB(), x, y, 0.95, bl);
    if (k > 0.3) { for (let i = 0; i < 6; i++) { const v = (p * 5 + h1(i, 61)) % 1, dx = -34 + 68 * h1(i, 62); c.globalAlpha = (1 - v) * sm(0.3, 0.5, k); c.fillStyle = '#ff9a3c'; c.beginPath(); c.ellipse(x + dx, y + 24 + 26 * v, 3.2, 5.6, 0, 0, TAU); c.fill(); } c.globalAlpha = 1; }
  }
  const DO = { cool: doCool, wea: doWea, cmp: doCmp, met: doMet, melt: doMelt };
  const CAP = { cool: ['岩漿慢慢降溫，礦物一顆一顆結晶', 'Magma cools; mineral crystals grow'], wea: ['露出地表的岩石碎裂，搬運到海底堆積', 'Exposed rock breaks up and settles on the sea floor'], cmp: ['沉積物越疊越厚，壓緊後黏成岩石', 'Layers pile up, get squeezed and cemented'], met: ['高溫、高壓，但沒有熔化', 'Heat and pressure, but no melting'], melt: ['溫度高到熔化，變成岩漿', 'Hot enough to melt into magma'] };
  const GR = [['例：板岩 → 片岩 → 片麻岩', 'e.g. slate → schist → gneiss'], ['溫度、壓力越高，變質程度越高', 'Hotter and deeper = higher grade']];

  function node(c, id, t) {
    const N = CY_N[id], here = id === CYS.cur && !CYS.mv, met = id === 'MET', y = N.y - (met ? 22 : 16), mv = CYS.mv, src = mv && mv.e[0] === id, rk = met && CYS.rock && (here || src);
    if (here) { c.save(); c.globalCompositeOperation = 'lighter'; kBlob(c, '#ffe066', N.x, y, 104, 0.42 + 0.12 * Math.sin(t * 3)); c.restore(); }
    const hide = mv && (mv.e[1] === id && mv.e[2] !== 'wea' ? 0.35 : src ? 0.4 : 1); if (id === 'MAG' || id === 'SED') { kBlob(c, '#0d201a', N.x, y + 6, 74, 0.5); } else kBlob(c, '#0d201a', N.x, y + 6, 84, 0.75);
    if (here) { c.save(); c.shadowColor = '#ffe066'; c.shadowBlur = 16; put(c, sprite(id), N.x, y, 1, 1); c.restore(); } else put(c, sprite(id), N.x, y, 1, mv ? hide : 1);
    if (id === 'MAG') for (let i = 0; i < 4; i++) { const u = (t * 0.35 + i / 4) % 1; c.fillStyle = `rgba(255,240,180,${0.7 * Math.sin(Math.PI * u)})`; c.beginPath(); c.arc(N.x - 34 + 22 * i, y + 14 - 22 * u, 2 + 3 * u, 0, TAU); c.fill(); }
    return () => { const s = (CYS.seen[id] ? '✓ ' : '') + tr(N.zh, CY_SHORT[id]); pill(c, s, N.x, N.y + (met ? 22 : id === 'MAG' ? 36 : 38), 0, 24, { fg: here ? '#ffe066' : N.col, bg: 'rgba(13,32,26,0.92)', line: here ? '#ffe066' : null, n: id });
      if (rk) pill(c, tr('例：' + CY_ROCK[CYS.rock][0], CY_ROCK[CYS.rock][1]), N.x, N.y + 59, 0, 22, { fg: '#e4d6ff', bg: 'rgba(13,32,26,0.92)', n: 'rock' }); };
  }
  function cap(c, a, b, col) { [[a, 34, 28, col], [b, 66, 22, '#f6f3ea']].forEach(([s, y, z, k]) => { if (!s) return; c.save(); c.shadowColor = '#0d201a'; c.shadowBlur = 8; c.font = FONT(z); c.fillStyle = k; c.textAlign = 'center'; c.fillText(s, 600, y); c.restore(); c.font = FONT(z); const w = c.measureText(s).width; BOX.push(['cap' + y, 600 - w / 2, y - z * 0.8, 600 + w / 2, y + 5]); }); }

  window.cyDraw = function (c, t, dt) {
    cyPointer();
    if (CYS.mv) { CYS.mv.p += dt / (CY.MOVE * SLOW); if (CYS.mv.p >= 1) cyArrive(); }
    cyAutoTick(dt);
    BOX = []; c.save(); c.drawImage(scene(), 0, 0); ambient(c, t);
    const mv = CYS.mv, L = CY_E.map(e => ({ e, going: !!mv && mv.e === e, from: !mv && e[0] === CYS.cur }));
    L.filter(q => !q.going && !q.from).forEach(q => arrow(c, q.e, t, false, false)); L.filter(q => q.going || q.from).forEach(q => arrow(c, q.e, t, q.going, q.from));
    const names = Object.keys(CY_N).map(id => node(c, id, t));
    if (mv) DO[mv.e[2]](c, mv.e, cl(mv.p));
    names.forEach(f => f());   /* 名稱最後畫，移動中的岩石不會蓋住字 */
    /* 標籤只標「現在能走的」，和按鈕同色、同名；正在走的那一個寫在畫面上方 */
    L.forEach(({ e, from }) => { if (!from) return; const m = cyAt(cyEnds(e), e[5]); pill(c, e[0] === e[1] ? tr('再變質', 'Metamorphose again') : tr(CY_P[e[2]][0], CY_PS[e[2]]), m[0] + e[4][0], m[1] + e[4][1], 0, 22, { fg: '#10241d', bg: CY_C[e[2]], line: '#fffbe6' }); });
    /* 上方說明 */
    if (mv) { if (mv.e[0] === mv.e[1]) cap(c, tr(...GR[0]), tr(...GR[1]), CY_C.met); else cap(c, tr(...CY_P[mv.e[2]]), tr(...CAP[mv.e[2]]), CY_C[mv.e[2]]); }
    else if (CYS.cur === 'MET') { const F = CYS.flash; cap(c, F ? tr(F[0], F[1]) : tr(...CY_N.MET.sub), tr(...GR[0]), '#e4d6ff'); }
    else cap(c, tr(...CY_N[CYS.cur].sub), CYS.auto ? '' : tr('發光的箭頭＝現在可以走的路', 'Glowing arrows = moves you can make now'), '#ffe066');
    if (CYS.auto) pill(c, tr('▶ 自動示範中', '▶ Auto demo'), 868, 520, 0, 22, { fg: '#ffe066', bg: 'rgba(13,32,26,0.85)', n: 'auto' });
    c.restore();
  };
  window.CY_ART_1229 = { get boxes() { return BOX; }, scene };
})();
