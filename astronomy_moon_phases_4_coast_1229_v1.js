/* ==================================================================
   astronomy_moon_phases_4｜分頁四「乾潮滿潮與潮間帶」：左邊海岸、右邊地球和月球（960 × 640，canvas#c4coast）
     ・左右兩邊（和下方的水位曲線）共用同一個時間 T（小時）；水位只有一條公式：
         h(θ) = Am·cos2(θ−θ月) + As·cos2(θ−θ日)
       右圖水面輪廓半徑 = RB + h·RK；左圖水面 y = YM − h·CK；曲線 y = 中線 − h·SK
     ・太陽固定在 θ = π；朔望月 29.53 天，地球 24 小時轉一圈（相對太陽），所以相鄰滿潮自然是 12 小時 25 分
     ・快轉：一次跳整數天（每天都看同一時刻），地球的方向不變，水位就不會亂閃
     ・頁面擁有唯一的 requestAnimationFrame；這裡只提供 go / playAll / draw / tick / setPlay
   ================================================================== */
(function () {
  'use strict';
  const AM = 13.824, AS = 5.76, SYN_H = 29.53 * 24, PI = Math.PI;
  const LW = 490, YM = 290, CK = 4.6, DEP = 18;              /* 左：海岸 */
  const CX = 740, CY = 232, ER = 54, RB = 84, RK = 1.25, ORB = 150, MR = 16;  /* 右：地球 */
  const SY = 478, SM = 552, SK = 2.35, SX0 = 118, SX1 = 938; /* 下：曲線 */
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const ease = u => { u = cl(u, 0, 1); return u * u * (3 - 2 * u); };
  const lerp = (a, b, u) => a + (b - a) * u;

  /* ── 物理 ── */
  const thMoon = T => PI + T / SYN_H * TAU;
  const thObs = T => PI + T / 24 * TAU;
  const hAt = (th, m, sk) => AM * Math.cos(2 * (th - m)) + AS * sk * Math.cos(2 * (th - PI));
  const ampAt = (m, sk) => Math.sqrt(AM * AM + AS * AS * sk * sk + 2 * AM * AS * sk * Math.cos(2 * (m - PI)));
  const hT = (T, sk) => hAt(thObs(T), thMoon(T), sk);
  const findHigh = (T0, sk) => { let b = T0, v = -1e9; for (let q = T0 - 4; q <= T0 + 4; q += 0.005) { const h = hT(q, sk); if (h > v) { v = h; b = q; } } return b; };
  const yOf = h => YM - h * CK;

  /* ── 每一步的時間表：[秒數, 起點 T, 終點 T, 種類]；ff＝快轉（整天整天跳），sun＝太陽加入 ── */
  const LUN = 24 * 29.53 / 28.53;           /* 觀察地點追上月球一圈：24 小時 50 分 */
  const S3a = 0, S3b = findHigh(12.4, 1), S3c = S3b + 336, S3d = findHigh(S3c + 12, 1);
  const S4a = findHigh(174, 1), S4b = findHigh(S4a + 12.6, 1), S4c = S4b + 336, S4d = findHigh(S4c + 12, 1);
  const STEPS = [
    { sun: 0, seg: [[1, 0, 0], [13.6, 0, LUN], [1.4, LUN, LUN]] },
    { sun: 0, seg: [[1, 0, 0], [5, 0, LUN / 4, 'e'], [3, LUN / 4, LUN / 4], [4.5, LUN / 4, LUN / 2, 'e'], [1.5, LUN / 2, LUN / 2]] },
    { sun: 1, seg: [[0.6, S3a, S3a, 'sun0'], [2, S3a, S3a, 'sun'], [5.4, S3a, S3b], [2.6, S3b, S3c, 'ff'], [4.4, S3c, S3d], [1, S3d, S3d]] },
    { sun: 1, seg: [[1, S4a, S4a], [6, S4a, S4b], [3, S4b, S4c, 'ff'], [5, S4c, S4d], [1, S4d, S4d]] },
    { sun: 1, seg: [[0.8, 0, 0], [13.4, 0, SYN_H], [0.8, SYN_H, SYN_H]] }
  ];
  STEPS.forEach(s => { s.dur = s.seg.reduce((a, b) => a + b[0], 0); });
  const TOTAL = STEPS.reduce((a, s) => a + s.dur, 0);

  /* 狀態：只有這些 */
  let step = 1, clock = 0, frozen = false, all = false, amb = 0;

  /* 由（步驟, 秒數）算出這一刻的全部數字：純函式 */
  function stateAt(n, sec) {
    const st = STEPS[n - 1]; let t = cl(sec, 0, st.dur), i = 0;
    while (i < st.seg.length - 1 && t > st.seg[i][0]) { t -= st.seg[i][0]; i++; }
    const g = st.seg[i], u = cl(t / g[0], 0, 1), kind = g[3] || '';
    const T = lerp(g[1], g[2], kind === 'e' || kind === 'ff' ? ease(u) : u);
    const sk = !st.sun ? 0 : kind === 'sun0' ? 0 : kind === 'sun' ? ease(u) : 1;
    const ff = kind === 'ff';
    /* 第 1、2 步：月球從右邊（0°）出發，觀察地點也從月球正下方出發 */
    const m = st.sun ? thMoon(T) : T / SYN_H * TAU;
    const o = st.sun ? thObs(n === 5 ? 0 : ff ? g[1] : T) : T / 24 * TAU;
    const h = hAt(o, m, sk), amp = ampAt(m, sk);
    const dh = -2 * AM * Math.sin(2 * (o - m)) * (TAU / 24 - TAU / SYN_H) - 2 * AS * sk * Math.sin(2 * (o - PI)) * TAU / 24;
    const tide = h > 0.93 * amp ? 'high' : h < -0.93 * amp ? 'low' : dh < 0 ? 'ebb' : 'flood';
    const str = (amp - (AM - AS)) / (2 * AS);
    return { n, T, m, o, h, amp, sk, ff, seg: i, u, tide, str, kind: str > 0.72 ? 'spring' : str < 0.28 ? 'neap' : 'mid', month: n === 5, phase: ((T / SYN_H) % 1 + 1) % 1 };
  }

  /* ==================================================================
     海岸地形（剖面）
     ================================================================== */
  const PTS = [[0, 166], [60, 167], [98, 171], [132, 184], [166, 207], [200, 232], [234, 255], [262, 281], [276, 297], [288, 313], [306, 314], [318, 298], [326, 297], [348, 316], [376, 337], [406, 361], [440, 391], [474, 412], [492, 418]];
  const POOL_Y = 298;
  const PROF = (() => {
    const R = auRnd(77), a = [];
    const b1 = R() * 6, b2 = R() * 6;
    for (let x = 0; x <= LW + 2; x++) {
      let i = 0; while (i < PTS.length - 2 && x > PTS[i + 1][0]) i++;
      const [x0, y0] = PTS[i], [x1, y1] = PTS[i + 1], u = (x - x0) / (x1 - x0), s = u * 0.55 + ease(u) * 0.45;
      const n = x > 110 && (x < 268 || x > 332) ? Math.sin(x * 0.23 + b1) * 1.5 + Math.sin(x * 0.61 + b2) * 0.9 : 0;
      a.push(lerp(y0, y1, s) + n);
    }
    return a;
  })();
  const py = x => PROF[cl(Math.round(x), 0, LW + 2)];
  /* 海水和岸邊的交點：從海那一側往岸上找 */
  function shoreX(y) { for (let x = LW; x > 0; x--) if (PROF[x] <= y) return x; return 0; }
  function path(c, x0, x1, dy, first) { for (let x = x0; x <= x1; x += 2) { const y = py(x) + (dy || 0); (x === x0 && first !== false) ? c.moveTo(x, y) : c.lineTo(x, y); } }

  const CACHE = {};
  function layer(key, w, h, paint) {
    if (CACHE[key]) return CACHE[key];
    const cv = document.createElement('canvas'); cv.width = w * 2; cv.height = h * 2;
    const c = cv.getContext('2d'); c.scale(2, 2); c.lineJoin = c.lineCap = 'round'; paint(c); return (CACHE[key] = cv);
  }
  function paintSky(c) {
    const g = c.createLinearGradient(0, 0, 0, 330);
    g.addColorStop(0, '#0d2438'); g.addColorStop(0.45, '#1f4a63'); g.addColorStop(0.8, '#4d7f8c'); g.addColorStop(1, '#8aa89c');
    c.fillStyle = g; c.fillRect(0, 0, LW, SY);
    const R = auRnd(5);
    for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(255,255,255,${0.15 + R() * 0.45})`; c.beginPath(); c.arc(R() * LW, R() * 105, 0.5 + R() * 0.7, 0, TAU); c.fill(); }
    /* 雲 */
    [[180, 128, 74], [390, 122, 92], [300, 158, 60]].forEach(([x, y, w]) => {
      for (let i = 0; i < 12; i++) {
        const cx = x + (R() - 0.5) * w * 1.5, cy = y + (R() - 0.5) * 9, r = 12 + R() * 16;
        c.save(); c.translate(cx, cy); c.scale(1.9, 0.5); const q = c.createRadialGradient(0, 0, 0, 0, 0, r);
        q.addColorStop(0, 'rgba(214,232,230,0.17)'); q.addColorStop(1, 'rgba(214,232,230,0)'); c.fillStyle = q; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.restore();
      }
    });
  }
  function rockTint(c, x0, y0, x1, y1, n, seed, cols) {
    const R = auRnd(seed);
    for (let i = 0; i < n; i++) {
      const x = lerp(x0, x1, R()), y = lerp(y0, y1, R()), w = 2 + R() * 13, k = 4 + Math.floor(R() * 3), a0 = R() * 6;
      c.fillStyle = cols[Math.floor(R() * cols.length)]; c.beginPath();
      for (let j = 0; j < k; j++) { const a = a0 + j / k * TAU, r = w * (0.6 + R() * 0.5); c.lineTo(x + Math.cos(a) * r * 1.5, y + Math.sin(a) * r * 0.6 + Math.cos(a) * r * 0.35); }
      c.closePath(); c.fill();
    }
  }
  function paintLand(c) {
    const R = auRnd(21);
    /* 剖面：岩層 */
    c.save(); c.beginPath(); path(c, 0, LW, 0); c.lineTo(LW, SY); c.lineTo(0, SY); c.closePath(); c.clip();
    let g = c.createLinearGradient(0, 160, 120, SY);
    g.addColorStop(0, '#6d5b47'); g.addColorStop(0.4, '#4b4239'); g.addColorStop(1, '#26292a');
    c.fillStyle = g; c.fillRect(0, 140, LW, 340);
    rockTint(c, 0, 160, LW, SY, 420, 31, ['rgba(150,128,98,0.10)', 'rgba(20,24,26,0.16)', 'rgba(120,112,98,0.10)', 'rgba(94,72,52,0.14)']);
    for (let k = 0; k < 9; k++) {                                   /* 岩層線 */
      const y0 = 190 + k * 34; c.strokeStyle = k % 2 ? 'rgba(18,20,22,0.42)' : 'rgba(190,168,132,0.13)'; c.lineWidth = 1.2 + R() * 2;
      c.beginPath(); for (let x = 0; x <= LW; x += 14) { const y = y0 + x * 0.33 + Math.sin(x * 0.035 + k * 1.7) * 5 + R() * 2.5; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    }
    c.strokeStyle = 'rgba(14,17,19,0.55)';                           /* 裂縫 */
    for (let k = 0; k < 13; k++) { let x = 20 + R() * 460, y = py(x) + 8 + R() * 60; c.lineWidth = 0.8 + R() * 1.1; c.beginPath(); c.moveTo(x, y); for (let j = 0; j < 5; j++) { x += (R() - 0.35) * 13; y += 5 + R() * 12; c.lineTo(x, y); } c.stroke(); }
    c.save(); c.shadowColor = 'rgba(10,12,14,0.8)'; c.shadowBlur = 12; c.strokeStyle = 'rgba(16,18,20,0.55)'; c.lineWidth = 7; c.beginPath(); path(c, 0, LW, 1); c.stroke(); c.restore();
    c.restore();
    /* 岸的上表面（往後 DEP 的深度） */
    c.save(); c.beginPath(); path(c, 0, LW, -DEP); for (let x = LW; x >= 0; x -= 2) c.lineTo(x, py(x)); c.closePath(); c.clip();
    g = c.createLinearGradient(0, 0, LW, 0);
    g.addColorStop(0, '#7f9a55'); g.addColorStop(0.2, '#86955a'); g.addColorStop(0.31, '#a89a78'); g.addColorStop(0.42, '#93866f'); g.addColorStop(0.7, '#7a7566'); g.addColorStop(1, '#6a6f60');
    c.fillStyle = g; c.fillRect(0, 130, LW, 340);
    for (let i = 0; i < 520; i++) {
      const x = R() * LW, y = py(x) - R() * DEP, r = 0.8 + R() * 3.4;
      c.fillStyle = x < 120 ? ['rgba(50,84,40,0.45)', 'rgba(178,200,118,0.35)'][i % 2] : ['rgba(44,42,38,0.34)', 'rgba(214,200,168,0.26)', 'rgba(92,84,70,0.4)'][i % 3];
      c.beginPath(); c.ellipse(x, y, r * 1.5, r * 0.62, 0.5, 0, TAU); c.fill();
    }
    c.restore();
    /* 岸上的礁石 */
    [[172, 9], [226, 8], [268, 9], [330, 10], [357, 9], [402, 10], [436, 9], [470, 11]].forEach(([x, r], i) => {
      const y = py(x) - DEP + 3; const q = c.createRadialGradient(x - r * 0.4, y - r * 0.7, 1, x, y, r * 1.7);
      q.addColorStop(0, '#b0a48c'); q.addColorStop(0.55, '#776d5d'); q.addColorStop(1, '#3d3a35'); c.fillStyle = q;
      c.beginPath(); c.moveTo(x - r * 1.4, y + 5); c.quadraticCurveTo(x - r * 1.3, y - r * 0.8, x - r * 0.3, y - r * (0.95 + (i % 3) * 0.12)); c.quadraticCurveTo(x + r * 0.9, y - r * 0.8, x + r * 1.5, y + 9); c.closePath(); c.fill();
    });
    /* 上緣亮邊 */
    c.strokeStyle = 'rgba(232,218,184,0.42)'; c.lineWidth = 1.6; c.beginPath(); path(c, 100, LW, 0); c.stroke();
    /* 草 */
    for (let i = 0; i < 105; i++) {
      const x = R() * 122, y = py(x) - R() * DEP * 0.95 + 1, h = 5 + R() * 9; c.strokeStyle = ['#5f8a3e', '#86ad55', '#a8c46c', '#476c34'][i % 4]; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + (R() - 0.5) * 4, y - h * 0.6, x + (R() - 0.3) * 8, y - h); c.stroke();
    }
    /* 藤壺（最高） */
    [[190, 4], [197, 10], [204, 5], [206, 12], [213, 8], [199, 3], [217, 3], [187, 11]].forEach(([x, d], i) => {
      const y = py(x) - d, r = 5.2 + (i % 3) * 0.8; const q = c.createLinearGradient(x - r, 0, x + r, 0); q.addColorStop(0, '#fbf5e4'); q.addColorStop(1, '#a89e8a'); c.fillStyle = q;
      c.beginPath(); c.moveTo(x - r * 1.15, y + 2.4); c.lineTo(x - r * 0.5, y - r * 1.1); c.lineTo(x + r * 0.5, y - r * 1.1); c.lineTo(x + r * 1.15, y + 2.4); c.quadraticCurveTo(x, y + 4.6, x - r * 1.15, y + 2.4); c.fill();
      c.strokeStyle = 'rgba(84,74,60,0.65)'; c.lineWidth = 0.7; c.beginPath(); [-0.45, 0, 0.45].forEach(k => { c.moveTo(x + k * r * 0.7, y - r); c.lineTo(x + k * r * 1.5, y + 3); }); c.stroke();
      c.fillStyle = '#2d2a2b'; c.beginPath(); c.ellipse(x, y - r * 1.05, r * 0.46, r * 0.24, 0, 0, TAU); c.fill();
    });
    /* 牡蠣（中間） */
    [[235, 5, 0.2], [246, 11, -0.3], [251, 3, 0.7], [260, 9, 0.35]].forEach(([x, d, a], i) => {
      c.save(); c.translate(x, py(x) - d); c.rotate(a + 0.35); c.scale(1.2, 1.2);
      for (let k = 0; k < 4; k++) { const s = 1 - k * 0.21; c.fillStyle = ['#5d5c5f', '#8d8a86', '#bcb6aa', '#ebe5d6'][k]; c.beginPath(); for (let j = 0; j <= 12; j++) { const q = j / 12 * TAU, w = 1 + 0.13 * Math.sin(q * 5 + i); c.lineTo(Math.cos(q) * 9.6 * s * w - k * 1.1, Math.sin(q) * 5.6 * s * w); } c.closePath(); c.fill(); }
      c.strokeStyle = 'rgba(60,56,66,0.55)'; c.lineWidth = 0.7; c.beginPath(); c.arc(-4, 0, 5, -0.9, 0.9); c.stroke(); c.restore();
    });
    /* 海星（低處） */
    c.save(); c.translate(386, py(386) - 10); c.scale(1, 0.76); c.rotate(0.3); starfish(c, 14.5); c.restore();
  }
  function starfish(c, r) {
    c.beginPath();
    for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2, b = a + PI / 5, d = TAU / 5; c.quadraticCurveTo(Math.cos(a - 0.17) * r * 0.72, Math.sin(a - 0.17) * r * 0.72, Math.cos(a - 0.07) * r, Math.sin(a - 0.07) * r); c.quadraticCurveTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1, Math.cos(a + 0.07) * r, Math.sin(a + 0.07) * r); c.quadraticCurveTo(Math.cos(a + 0.17) * r * 0.72, Math.sin(a + 0.17) * r * 0.72, Math.cos(b) * r * 0.42, Math.sin(b) * r * 0.42); }
    c.closePath(); const g = c.createRadialGradient(-r * 0.2, -r * 0.3, 1, 0, 0, r * 1.1); g.addColorStop(0, '#ffc48a'); g.addColorStop(0.5, '#ee7a3d'); g.addColorStop(1, '#b8431f'); c.fillStyle = g; c.fill();
    c.strokeStyle = 'rgba(96,30,14,0.7)'; c.lineWidth = 1; c.stroke(); c.fillStyle = 'rgba(255,232,196,0.9)';
    for (let i = 0; i < 5; i++) for (let k = 1; k < 4; k++) { const a = i / 5 * TAU - PI / 2; c.beginPath(); c.arc(Math.cos(a) * r * 0.25 * k, Math.sin(a) * r * 0.25 * k, 0.95, 0, TAU); c.fill(); }
  }

  /* ── 會動的生物 ── */
  function anemone(c, x, y, o, t) {
    const h = lerp(7, 12, o), w = lerp(8, 7, o);
    if (o > 0.05) for (let row = 0; row < 2; row++) for (let i = 0; i < 9; i++) {
      const k = (i - 4) / 4, a = -PI / 2 + k * (1.25 - row * 0.3) * o, l = (14 - Math.abs(k) * 3 - row * 3) * o, s = Math.sin(t * 1.7 + i * 0.8 + row) * 2.4 * o;
      c.strokeStyle = row ? '#ffc3d6' : '#d9789f'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x + k * 5, y - h); c.quadraticCurveTo(x + k * 6 + Math.cos(a) * l * 0.5, y - h - l * 0.6, x + k * 5 + Math.cos(a) * l + s, y - h + Math.sin(a) * l); c.stroke();
    }
    const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#d2577f'); g.addColorStop(0.4, '#b43f68'); g.addColorStop(1, '#6d2242'); c.fillStyle = g;
    c.beginPath(); c.moveTo(x - w * 1.2, y + 1); c.quadraticCurveTo(x - w * 0.85, y - h * 0.6, x - w * 0.85, y - h); c.quadraticCurveTo(x, y - h - lerp(5, 2, o), x + w * 0.85, y - h); c.quadraticCurveTo(x + w * 0.85, y - h * 0.6, x + w * 1.2, y + 1); c.quadraticCurveTo(x, y + 4, x - w * 1.2, y + 1); c.fill();
    if (o < 0.6) { c.strokeStyle = `rgba(255,205,220,${0.75 * (1 - o)})`; c.lineWidth = 1; c.beginPath(); c.arc(x, y - h - 0.5, 2.2, 0, TAU); c.stroke(); }
  }
  function crab(c, x, y, mv, t) {
    c.save(); c.translate(x, y); c.rotate(0.42 * 0.8);
    c.strokeStyle = '#b8482c'; c.lineWidth = 1.9;
    for (let s = -1; s <= 1; s += 2) for (let i = 0; i < 3; i++) { const w = Math.sin(t * 11 + i * 2 + s) * 2.1 * mv; c.beginPath(); c.moveTo(s * 6, -5); c.lineTo(s * (11 + i * 1.6), -8 + i * 2.2 + w * 0.5); c.lineTo(s * (13 + i * 1.2) + w, 0.5 + i * 0.4); c.stroke(); }
    for (let s = -1; s <= 1; s += 2) { c.lineWidth = 2.6; c.beginPath(); c.moveTo(s * 6, -8); c.lineTo(s * 11, -12); c.stroke(); c.fillStyle = '#e8683f'; c.beginPath(); c.ellipse(s * 12, -15, 3.4, 4.4, s * 0.5, 0, TAU); c.fill(); c.strokeStyle = '#6a2415'; c.lineWidth = 1.2; c.beginPath(); c.moveTo(s * 12, -15); c.lineTo(s * 13, -19.5); c.stroke(); c.strokeStyle = '#b8482c'; }
    const g = c.createRadialGradient(-2, -9, 1, 0, -6, 10); g.addColorStop(0, '#ffa678'); g.addColorStop(0.55, '#e2613a'); g.addColorStop(1, '#9c351c'); c.fillStyle = g; c.beginPath(); c.ellipse(0, -6, 9, 6, 0, 0, TAU); c.fill();
    for (let s = -1; s <= 1; s += 2) { c.strokeStyle = '#b8482c'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(s * 3, -11); c.lineTo(s * 3.4, -14); c.stroke(); c.fillStyle = '#1c1b22'; c.beginPath(); c.arc(s * 3.4, -14.6, 1.7, 0, TAU); c.fill(); }
    c.restore();
  }
  function weed(c, x, y, len, o, t, i) {
    /* o＝1 泡在水裡站起來；o＝0 露出水面時貼著岩石 */
    const cols = [['#3d6b35', '#7fae52'], ['#5a5a24', '#a39a44'], ['#2f6a4a', '#5fb27c']][i % 3];
    for (let k = -1; k <= 1; k++) {
      const a = lerp(0.55 + k * 0.14, -PI / 2 + k * 0.27, o), L = len * (1 - Math.abs(k) * 0.2), s = Math.sin(t * 1.3 + i + k) * 4.5 * o;
      const ex = x + Math.cos(a) * L + s, ey = y + Math.sin(a) * L - (1 - o) * 3, mx = x + Math.cos(a) * L * 0.5 - s * 0.7, my = y + Math.sin(a) * L * 0.5 - (1 - o) * 4;
      const nx = -Math.sin(a) * 3.6, ny = Math.cos(a) * 3.6;
      c.fillStyle = cols[0]; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx + nx, my + ny, ex, ey); c.quadraticCurveTo(mx - nx, my - ny, x, y); c.fill();
      c.strokeStyle = cols[1]; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(mx, my, ex, ey); c.stroke();
    }
  }
  function fish(c, x, y, s, dir, a, t) {
    c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(dir * s, s); const w = Math.sin(t * 7 + x) * 1.6;
    c.fillStyle = '#e8b04c'; c.beginPath(); c.moveTo(-7, 0); c.lineTo(-13, -4 + w); c.lineTo(-13, 4 + w); c.closePath(); c.fill();
    const g = c.createLinearGradient(0, -5, 0, 5); g.addColorStop(0, '#f7cf6c'); g.addColorStop(1, '#d98f3a'); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, 9, 4.6, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(80,50,20,0.5)'; c.lineWidth = 1.4; c.beginPath(); c.moveTo(-1, -4); c.lineTo(-1, 4); c.stroke(); c.fillStyle = '#1f2430'; c.beginPath(); c.arc(5, -1, 1.1, 0, TAU); c.fill(); c.restore();
  }

  /* 一條水面線 */
  const wv = (x, t) => Math.sin(x * 0.055 + t * 1.6) * 1.1 + Math.sin(x * 0.12 - t * 2.1) * 0.6;
  function waterPoly(c, xs, y, t, lift) { c.beginPath(); c.moveTo(xs, y - (lift || 0)); for (let x = xs + 2; x <= LW; x += 4) c.lineTo(x, y + wv(x, t) * cl((x - xs) / 30, 0, 1) - (lift || 0)); c.lineTo(LW, y - (lift || 0)); }
  function closeOnBed(c, xs) { for (let x = LW; x >= xs; x -= 2) c.lineTo(x, Math.max(py(x), 0)); c.closePath(); }

  /* ==================================================================
     左邊：海岸
     ================================================================== */
  function drawCoast(c, s, t) {
    c.save(); c.beginPath(); c.rect(0, 0, LW, SY); c.clip();
    c.drawImage(layer('sky', LW, SY, paintSky), 0, 0, LW, SY);
    const lev = s.month ? -s.amp : s.h, yw = yOf(lev), xs = shoreX(yw), xh = shoreX(yOf(s.amp));
    /* 海（後面的水體） */
    const g = c.createLinearGradient(0, yw, 0, 430); g.addColorStop(0, '#2f8fb0'); g.addColorStop(0.45, '#1b6288'); g.addColorStop(1, '#0f3c5b');
    c.fillStyle = g; c.fillRect(Math.max(0, xs - 30), yw - DEP, LW, SY - yw + DEP);
    c.drawImage(layer('land', LW, SY, paintLand), 0, 0, LW, SY);

    /* 露出來還濕濕的岩石 */
    const top = yOf(s.n === 1 || s.n === 2 ? AM : s.amp);
    c.save(); c.beginPath(); path(c, 0, LW, -DEP); for (let x = LW; x >= 0; x -= 2) c.lineTo(x, py(x)); c.closePath(); c.clip();
    c.fillStyle = 'rgba(24,42,50,0.30)'; c.fillRect(0, top - DEP * 0.5, LW, SY);
    c.strokeStyle = 'rgba(190,232,240,0.22)'; c.lineWidth = 1.6;
    for (let k = 0; k < 24; k++) { const x = 165 + k * 13.5, y = py(x) - 4 - (k * 7 % 11); if (y > top && x < xs + 4) { c.beginPath(); c.moveTo(x - 5, y - 2); c.lineTo(x + 4, y + 2); c.stroke(); } }
    c.restore();

    /* 潮間帶：滿潮線到乾潮線之間的岸（紫色） */
    const band = s.n >= 2, bA = s.n === 2 ? AM : s.amp;
    if (band) {
      const x0 = shoreX(yOf(bA)), x1 = shoreX(yOf(-bA));
      c.save(); c.beginPath(); path(c, x0 - x0 % 2, x1, -DEP); for (let x = x1; x >= x0; x -= 2) c.lineTo(x, py(x)); c.closePath(); c.fillStyle = 'rgba(195,166,255,0.13)'; c.fill();
      e_glow(c, 'rgba(195,166,255,0.9)', 8); c.strokeStyle = MP.VI; c.lineWidth = 4; c.beginPath(); path(c, x0 - x0 % 2, x1, 1); c.stroke(); e_noglow(c); c.restore();
    }

    /* 潮池 */
    if (yw > POOL_Y - 1) {
      const a = 277, b = 317; c.save(); c.beginPath(); c.moveTo(a, POOL_Y); c.lineTo(a + 3, POOL_Y - DEP * 0.62); c.lineTo(b + 2, POOL_Y - DEP * 0.62); c.lineTo(b, POOL_Y); for (let x = b; x >= a; x -= 2) c.lineTo(x, Math.max(POOL_Y, py(x))); c.closePath();
      const q = c.createLinearGradient(0, POOL_Y - 11, 0, POOL_Y + 16); q.addColorStop(0, '#8fd6e2'); q.addColorStop(0.42, '#4ba3bb'); q.addColorStop(1, '#1f5f7c'); c.fillStyle = q; c.fill();
      c.strokeStyle = 'rgba(232,252,255,0.75)'; c.lineWidth = 1.3; c.beginPath(); c.moveTo(a + 1, POOL_Y); c.lineTo(b, POOL_Y); c.stroke();
      const r = 4 + (t * 3 % 7); c.strokeStyle = `rgba(240,255,255,${0.5 * (1 - (r - 4) / 7)})`; c.beginPath(); c.ellipse(297, POOL_Y - 6, r * 1.5, r * 0.5, 0, 0, TAU); c.stroke(); c.restore();
    }

    /* 生物：泡在水裡／露出水面，由同一個水位決定 */
    const sub = (x, d) => ease((py(x) - d - yw) / 10 + 0.5);
    [[418, 24, 0], [432, 30, 1], [446, 26, 2], [482, 24, 1]].forEach(([x, l, i]) => weed(c, x, py(x) - 5, Math.min(l, py(x) - 338), sub(x, 8), t, i));
    anemone(c, 362, py(362) - 5, sub(362, 12), t);
    const dry = 1 - sub(338, 6), cxr = 336 + Math.sin(t * 0.8) * 7 * dry; crab(c, cxr, py(cxr) - 4, dry * Math.abs(Math.cos(t * 0.8)), t);

    /* 人站在滿潮線以上的草地 */
    const im = auImg('assets/characters/march/full_right_web_1216_v1.png');
    if (im.complete && im.naturalWidth) { const H = 108, w = H * im.naturalWidth / im.naturalHeight; c.fillStyle = 'rgba(20,34,18,0.4)'; c.beginPath(); c.ellipse(52, 158, 15, 3.4, 0, 0, TAU); c.fill(); c.drawImage(im, 50 - w / 2, 159 - H, w, H); }

    /* 前面的水（半透明） */
    const dp = 428 - yw; if (dp > 85) { const a = cl((dp - 85) / 45, 0, 1); const x1 = 425 + Math.sin(t * 0.5) * 24, fy = yw + 58; fish(c, x1, fy, 0.95, Math.cos(t * 0.5) > 0 ? 1 : -1, Math.min(a, cl((py(x1 - 14) - DEP - fy) / 12, 0, 1)), t); }
    c.save(); waterPoly(c, xs, yw, t); closeOnBed(c, xs);
    const q = c.createLinearGradient(0, yw, 0, 430); q.addColorStop(0, 'rgba(72,180,206,0.34)'); q.addColorStop(1, 'rgba(18,84,122,0.40)'); c.fillStyle = q; c.fill(); c.clip();
    c.fillStyle = 'rgba(190,240,250,0.06)'; for (let k = 0; k < 4; k++) { const x = xs + 50 + k * 62 + Math.sin(t * 0.4 + k) * 9; c.beginPath(); c.moveTo(x, yw); c.lineTo(x + 15, yw); c.lineTo(x - 30, 440); c.lineTo(x - 66, 440); c.fill(); }
    c.restore();
    /* 水面 */
    c.save(); waterPoly(c, xs, yw, t, 0); c.lineTo(LW, yw - DEP); c.lineTo(xs + 1, yw - DEP); c.closePath();
    const q2 = c.createLinearGradient(0, yw - DEP, 0, yw); q2.addColorStop(0, 'rgba(120,186,200,0.85)'); q2.addColorStop(1, 'rgba(66,158,188,0.80)'); c.fillStyle = q2; c.fill(); c.clip();
    c.strokeStyle = 'rgba(232,250,252,0.42)'; c.lineWidth = 1.3;
    for (let k = 0; k < 11; k++) { const x = ((k * 53 + t * 9) % 330) + 160, y = yw - 3 - (k * 5 % 13); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 9, y - 2.4, x + 19, y); c.stroke(); }
    c.restore();
    c.strokeStyle = MP.CY; c.lineWidth = 2.6; c.beginPath(); c.moveTo(xs, yw); for (let x = xs + 2; x <= LW; x += 4) c.lineTo(x, yw + wv(x, t) * cl((x - xs) / 30, 0, 1)); c.stroke();
    c.fillStyle = 'rgba(246,252,252,0.85)'; for (let k = 0; k < 7; k++) { c.beginPath(); c.ellipse(xs + 2 + Math.sin(t * 1.4 + k) * 2 + (k % 3) * 2, yw - k * DEP / 7, 4.6 - k * 0.3, 1.9, 0.2, 0, TAU); c.fill(); }

    /* 一個月：這一天水位會走過的範圍 */
    if (s.month) {
      const yt = yOf(s.amp), x0 = shoreX(yt); c.save(); c.beginPath(); c.moveTo(x0, yt); c.lineTo(LW, yt); c.lineTo(LW, yw); c.lineTo(xs, yw); for (let x = xs; x >= x0; x -= 2) c.lineTo(x, py(x)); c.closePath(); c.fillStyle = 'rgba(46,160,196,0.46)'; c.fill(); c.restore();
    }

    /* 水位尺 */
    const GX = 466; c.save(); c.fillStyle = '#e9e2cd'; c.fillRect(GX - 5, 182, 10, py(GX) - 182 - 2);
    for (let k = -4; k < 5; k++) { c.fillStyle = k % 2 ? '#c0573f' : '#e9e2cd'; c.fillRect(GX - 5, YM + k * 23 - 11, 10, 12); }
    c.strokeStyle = 'rgba(26,34,38,0.8)'; c.lineWidth = 1.3; c.strokeRect(GX - 5, 182, 10, py(GX) - 184);
    c.fillStyle = 'rgba(30,110,150,0.42)'; c.fillRect(GX - 6, yw, 12, py(GX) - yw - 1); c.restore();
    if (!s.month) emDot(c, GX, yw, 7, MP.PK);

    /* 滿潮線、乾潮線 */
    const line = (h, col, a, w) => { const y = yOf(h); c.save(); c.globalAlpha = a; c.setLineDash([11, 7]); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(12, y); c.lineTo(LW - 4, y); c.stroke(); c.restore(); };
    const dim = (x, A, col, a) => { c.save(); c.globalAlpha = a; e_arrow(c, x, YM, x, yOf(A) + 2, col, 3.5, 13); e_arrow(c, x, YM, x, yOf(-A) - 2, col, 3.5, 13); c.restore(); };
    const RX = 446;
    if (s.n === 4) {
      line(AM + AS, MP.PK, 0.6, 2); line(-AM - AS, MP.PK, 0.6, 2);
      if (!s.ff) { e_label(c, tr('大潮時的滿潮線', 'Spring high tide'), RX, yOf(AM + AS) - 11, MP.PK, 22, 'right'); e_label(c, tr('大潮時的乾潮線', 'Spring low tide'), RX, yOf(-AM - AS) + 29, MP.PK, 22, 'right'); }
    }
    if (band) {
      line(bA, MP.CY, 1, 2.8); line(-bA, MP.OR, 1, 2.8);
      e_label(c, tr('滿潮線', s.n === 2 ? 'High tide' : 'High-tide line'), RX, yOf(bA) - 11, MP.CY, 22, 'right');
      e_label(c, tr('乾潮線', s.n === 2 ? 'Low tide' : 'Low-tide line'), RX, yOf(-bA) + 29, MP.OR, 22, 'right');
      if (s.n === 2) { dim(24, AM, MP.VI, 1); if (currentLang === 'en') { e_label(c, 'Intertidal', 42, 287, MP.VI, 24); e_label(c, 'zone', 42, 317, MP.VI, 24); } else e_label(c, '潮間帶', 42, 299, MP.VI, 28); }
      else {
        const col = s.kind === 'spring' ? MP.PK : s.kind === 'neap' ? MP.GR : MP.W;
        if (s.n === 4) { dim(22, AM + AS, MP.PK, 0.75); e_label(c, tr('大潮', 'Spring'), 34, 366, MP.PK, 22); dim(124, s.amp, col, 1); if (!s.ff) e_label(c, tr('小潮', 'Neap'), 138, 298, col, 24); }
        else { dim(24, s.amp, col, 1); e_label(c, tr('潮間帶', 'Tidal zone'), 42, 284, MP.VI, 24); if (s.kind !== 'mid') e_label(c, s.kind === 'spring' ? tr('變寬', 'Wider') : tr('變窄', 'Narrower'), 42, 316, col, 24); }
      }
    }
    /* 生物名稱：乾潮停住的時候才出現 */
    if (s.n === 2) {
      const a = s.seg === 2 ? ease(s.u * 5) : s.seg === 3 ? 1 - ease(s.u * 5) : 0;
      if (a > 0) {
        c.save(); c.globalAlpha = a;
        [['藤壺', 'Barnacle', 205, 202, 288], ['牡蠣', 'Oyster', 252, 258, 317], ['潮池', 'Tide pool', 297, 288, 345], ['螃蟹', 'Crab', 336, 292, 388], ['海葵', 'Anemone', 362, 338, 424], ['海星', 'Sea star', 387, 404, 290]].forEach(([z, e, x, lx, ly]) => {
          c.strokeStyle = 'rgba(246,243,234,0.75)'; c.lineWidth = 1.6; c.beginPath(); if (ly < py(x)) { c.moveTo(x + 1, py(x) - 20); c.lineTo(lx, ly + 7); } else { c.moveTo(x, py(x) + (x === 297 ? 0 : 4)); c.lineTo(lx, ly - 22); } c.stroke(); e_label(c, tr(z, e), lx, ly, MP.W, 22, 'center');
        });
        c.restore();
      }
    }

    /* 現在的狀態 */
    const N = { high: ['滿潮', 'High tide', MP.CY], low: ['乾潮', 'Low tide', MP.OR], ebb: ['退潮中', 'Falling', MP.W], flood: ['漲潮中', 'Rising', MP.W] }[s.tide];
    let a1, a2, col = N[2], c2 = MP.W;
    if (s.month) { a1 = s.kind === 'spring' ? tr('大潮', 'Spring tide') : s.kind === 'neap' ? tr('小潮', 'Neap tide') : tr('潮差變化中', 'Range changing'); col = s.kind === 'spring' ? MP.PK : s.kind === 'neap' ? MP.GR : MP.W; const d = Math.min(30, 1 + Math.floor(s.T / 24)); a2 = tr(`第 ${d} 天（一天漲退兩次）`, `Day ${d} (two tides a day)`); }
    else if (s.ff) { a1 = tr('快轉 14 天', 'Skip 14 days'); col = MP.W; a2 = tr('每天看同一時刻', 'Same hour each day'); }
    else { a1 = tr(N[0], N[1]); if (s.n < 3) a2 = elapsed(s.T); else if (s.sk < 1) a2 = tr('加上太陽的作用', 'Adding the Sun'); else { a2 = s.n === 3 ? tr('更高的滿潮，更低的乾潮', 'Higher high, lower low') : tr('滿潮不高，乾潮不低', 'Lower high, higher low'); c2 = s.n === 3 ? MP.PK : MP.GR; } }
    pill(c, a1, 300, 50, col, 34);
    e_label(c, a2, 300, 98, c2, 24, 'center');
    c.restore();
  }
  function elapsed(T) { const m = Math.round(T * 60), h = Math.floor(m / 60); return tr(`經過 ${h} 小時 ${m % 60} 分`, `Elapsed ${h} h ${m % 60} min`); }
  function pill(c, s, x, y, col, size) {
    const w = e_w(c, s, size) + 44; c.save(); c.fillStyle = 'rgba(8,28,34,0.88)'; e_rr(c, x - w / 2, y - size * 0.98, w, size * 1.42, 14); c.fill(); c.strokeStyle = col; c.lineWidth = 2.5; e_rr(c, x - w / 2, y - size * 0.98, w, size * 1.42, 14); c.stroke(); c.restore();
    e_txt(c, s, x, y + size * 0.1, col, size, 'center');
  }

  /* ==================================================================
     右邊：北極上空看下去
     ================================================================== */
  function outline(c, f) { c.beginPath(); for (let i = 0; i <= 180; i++) { const q = i / 180 * TAU, r = RB + f(q) * RK; const x = CX + Math.cos(q) * r, y = CY - Math.sin(q) * r; i ? c.lineTo(x, y) : c.moveTo(x, y); } c.closePath(); }
  function drawSpace(c, s, t) {
    c.save(); c.beginPath(); c.rect(LW, 0, 960 - LW, SY); c.clip();
    c.drawImage(auSky(960, 640, 433, 0.5, 0.35), 0, 0); 
    if (s.n >= 3) { c.save(); c.globalAlpha = s.sk === 1 ? 1 : 0.15 + 0.85 * s.sk; auSun(c, 474, CY, 62, t); c.restore(); }
    c.save(); c.strokeStyle = 'rgba(246,243,234,0.28)'; c.lineWidth = 2; c.setLineDash([8, 8]); c.beginPath(); c.arc(CX, CY, ORB, 0, TAU); c.stroke(); c.restore();
    /* 海水：和海岸用同一個公式 */
    outline(c, q => hAt(q, s.m, s.sk)); const g = c.createRadialGradient(CX, CY, ER, CX, CY, 112); g.addColorStop(0, 'rgba(30,120,190,0.75)'); g.addColorStop(1, 'rgba(85,233,255,0.36)'); c.fillStyle = g; c.fill();
    c.save(); e_glow(c, 'rgba(85,233,255,0.7)', 9); c.strokeStyle = MP.CY; c.lineWidth = 3; c.stroke(); e_noglow(c); c.restore();
    if (s.n === 3 || s.n === 4) {
      c.save(); c.setLineDash([6, 6]); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.85)'; outline(c, q => AM * Math.cos(2 * (q - s.m))); c.stroke();
      c.globalAlpha = s.sk; c.strokeStyle = MP.Y; outline(c, q => AS * s.sk * Math.cos(2 * (q - PI))); c.stroke(); c.restore();
    }
    mpEarthTop(c, 'm4coastE', CX, CY, ER, s.o, s.n >= 3 ? PI : null, { halo: false, cs: t });
    /* 引潮力：兩側都有，長度照 13.824：5.76 */
    const force = (a, len, col, off, al) => { if (len < 4) return; for (let k = 0; k < 2; k++) { const b = a + k * PI, ux = Math.cos(b), uy = -Math.sin(b), ox = -uy * off * (k ? -1 : 1), oy = ux * off * (k ? -1 : 1); c.save(); c.globalAlpha = al; e_arrow(c, CX + ux * (ER + 7) + ox, CY + uy * (ER + 7) + oy, CX + ux * (ER + 7 + len) + ox, CY + uy * (ER + 7 + len) + oy, col, 4, 13); c.restore(); } };
    const near = Math.abs(Math.cos(s.m)), off = s.n >= 3 ? 9 * near * near : 0;
    force(s.m, 58, MP.W, off * (Math.cos(s.m) < 0 ? 1 : -1), 0.95);
    if (s.n >= 3) force(PI, 58 * AS / AM * s.sk, MP.Y, -off, 0.95);
    /* 月球 */
    const mp = polarPoint(CX, CY, ORB, s.m);
    if (s.n === 5) { const e = polarPoint(CX, CY, ORB, s.m - 0.16), b = Math.min(TAU, s.T / SYN_H * TAU); c.save(); c.strokeStyle = 'rgba(246,243,234,0.7)'; c.lineWidth = 3.5; c.beginPath(); c.arc(CX, CY, ORB, -s.m, -(s.m - b)); c.stroke(); c.restore(); }
    mpMoonTop(c, 'm4coastM', mp.x, mp.y, MR, PI);
    /* 觀察地點：地面的點 → 正上方的水面 */
    if (!s.month) {
      const p = polarPoint(CX, CY, ER, s.o), q = polarPoint(CX, CY, RB + s.h * RK, s.o); c.save(); e_glow(c, 'rgba(255,143,184,0.9)', 8); c.strokeStyle = MP.PK; c.lineWidth = 5; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(q.x, q.y); c.stroke(); e_noglow(c); c.restore();
      emDot(c, q.x, q.y, 7, MP.PK); c.fillStyle = MP.PK; c.strokeStyle = '#3a1626'; c.lineWidth = 1.5; c.beginPath(); c.arc(p.x, p.y, 5, 0, TAU); c.fill(); c.stroke();
    } else {
      c.save(); c.strokeStyle = MP.PK; c.lineWidth = 3.5; c.beginPath(); c.arc(CX, CY, ER - 9, 0.5, TAU + 0.05, false); c.stroke(); const e = polarPoint(CX, CY, ER - 9, -0.5); const k = polarPoint(CX, CY, ER - 9, -0.68); e_arrow(c, k.x, k.y, e.x + 3, e.y - 5, MP.PK, 3.5, 14); c.restore();
    }
    /* 字 */
    { const k = ease((Math.sin(s.m) - 0.45) / 0.4), z = tr('月球', 'Moon'), w = e_w(c, z, 22); e_label(c, z, mp.x + k * (MR + 14 + w / 2), mp.y + lerp(MR + 27, 8, k), MP.W, 22, 'center'); }
    if (s.n >= 3) { c.save(); c.globalAlpha = s.sk; e_label(c, tr('太陽', 'Sun'), 526, CY + 94, MP.Y, 22, 'center'); c.restore(); }
    let ti, tc = MP.W;
    if (s.n < 3) ti = tr('先只看月球（北極上空看）', 'Moon only (from above North Pole)');
    else if (s.month) { ti = lunarName(s.phase); }
    else if (s.ff) ti = tr('月球繼續繞地球…', 'The Moon keeps orbiting…');
    else if (s.n === 3) { tc = MP.PK; ti = s.seg < 4 ? tr('初一（朔）：大潮', 'New Moon: spring tide') : tr('十五（望）：也是大潮', 'Full Moon: also spring tide'); }
    else { tc = MP.GR; ti = s.seg < 3 ? tr('初七、初八（上弦）：小潮', 'First Quarter: neap tide') : tr('廿二、廿三（下弦）：小潮', 'Last Quarter: neap tide'); }
    e_label(c, ti, (LW + 960) / 2 + 2, 38, tc, 24, 'center');
    emDot(c, 512, 74, 6.5, MP.PK); e_txt(c, s.month ? tr('海岸每天轉一圈', 'One spin a day') : tr('左邊的海岸', 'Coast on left'), 526, 82, MP.PK, 22);
    if (s.n >= 3 && s.n < 5) {
      const sz = 22, a = tr('月球', 'Moon'), b = tr('太陽', 'Sun'), d = tr('水位', 'Water'); let x = 504; const w = (z, col) => { e_txt(c, z, x, 464, col, sz); x += e_w(c, z, sz) + 7; };
      w(a, MP.W); w('+', MP.MU); w(b, MP.Y); w('=', MP.MU); w(d, MP.CY);
    }
    e_txt(c, tr('示意圖，未照比例', 'Not to scale'), 950, 464, MP.MU, 22, 'right');
    c.restore();
    c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(LW, 6); c.lineTo(LW, SY); c.stroke();
  }
  function lunarName(p) {
    const d = p * 360;
    if (d < 20 || d > 340) return tr('初一前後（朔）', 'Around day 1 (New Moon)'); if (Math.abs(d - 90) < 20) return tr('初八前後（上弦）', 'Around day 8 (First Quarter)');
    if (Math.abs(d - 180) < 20) return tr('十五前後（望）', 'Around day 15 (Full Moon)'); if (Math.abs(d - 270) < 20) return tr('廿三前後（下弦）', 'Around day 23 (Last Quarter)');
    return tr('月球繞地球一圈', 'The Moon orbits once');
  }

  /* ==================================================================
     下方：水位曲線（同一個時間）
     ================================================================== */
  function drawStrip(c, s) {
    c.save(); c.fillStyle = '#0c2029'; c.fillRect(0, SY, 960, 640 - SY); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, SY); c.lineTo(960, SY); c.stroke();
    const yv = h => SM - h * SK, W = SX1 - SX0;
    c.fillStyle = 'rgba(85,233,255,0.05)'; c.fillRect(SX0, SY + 8, W, 126);
    const curve = (f, x0, x1, u1, col, w, dash) => { if (u1 <= 0) return; c.save(); if (dash) c.setLineDash(dash); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); const n = Math.max(2, Math.ceil((x1 - x0) * u1 / 3)); for (let i = 0; i <= n; i++) { const u = u1 * i / n, y = yv(f(u)); i ? c.lineTo(lerp(x0, x1, u), y) : c.moveTo(x0, y); } c.stroke(); c.restore(); };
    const hl = (h, col, x0, x1) => { c.save(); c.setLineDash([6, 7]); c.globalAlpha = 0.6; e_ln(c, x0, yv(h), x1, yv(h), col, 1.8); c.restore(); };
    const tick = (x, z, col, al) => { e_ln(c, x, 608, x, 614, MP.MU, 2); e_txt(c, z, x, 634, col || MP.W, 22, al || 'center'); };
    const ylab = A => { e_txt(c, tr('滿潮', 'High'), 104, yv(A) + 8, MP.CY, 22, 'right'); e_txt(c, tr('乾潮', 'Low'), 104, yv(-A) + 8, MP.OR, 22, 'right'); };
    e_ln(c, SX0, 611, SX1, 611, 'rgba(163,184,176,0.6)', 2);
    let px, ph;
    if (s.n <= 2) {
      const span = s.n === 1 ? LUN : LUN / 2, u = s.T / span, f = q => hAt(q * span / 24 * TAU, q * span / SYN_H * TAU, 0);
      hl(AM, MP.CY, SX0, SX1); hl(-AM, MP.OR, SX0, SX1); ylab(AM); e_txt(c, tr('水位', 'Level'), 104, SM + 8, MP.W, 22, 'right');
      const tk = s.n === 1 ? [[0, '0', '0', 'center'], [0.5, '12 小時 25 分', '12 h 25 min', 'center'], [1, '24 小時 50 分', '24 h 50 min', 'right']] : [[0, '0', '0', 'center'], [0.5, '約 6 小時', 'about 6 h', 'center'], [1, '12 小時 25 分', '12 h 25 min', 'right']];
      tk.forEach(([q, z, e, al]) => { const x = lerp(SX0, SX1, q); c.save(); c.globalAlpha = 0.35; e_ln(c, x, SY + 10, x, 611, MP.W, 1.4); c.restore(); tick(x, tr(z, e), MP.W, al); });
      e_txt(c, tr('經過時間', 'Time'), 14, 634, MP.MU, 22);
      if (u > 0) { c.save(); c.beginPath(); c.moveTo(SX0, SM); for (let i = 0; i <= 120; i++) c.lineTo(lerp(SX0, SX1, u * i / 120), yv(f(u * i / 120))); c.lineTo(lerp(SX0, SX1, u), SM); c.closePath(); c.fillStyle = 'rgba(85,233,255,0.13)'; c.fill(); c.restore(); }
      curve(f, SX0, SX1, u, MP.CY, 4); px = lerp(SX0, SX1, u); ph = s.h;
    } else if (s.n <= 4) {
      const Q = s.n === 3 ? [S3a, S3b, S3c, S3d] : [S4a, S4b, S4c, S4d], ia = s.n === 3 ? 2 : 1, A = s.n === 3 ? AM + AS : AM - AS, col = s.n === 3 ? MP.PK : MP.GR;
      const X = [SX0, 455, 601, SX1], ua = s.seg < ia ? 0 : s.seg === ia ? s.u : 1, ub = s.seg < ia + 2 ? 0 : s.seg === ia + 2 ? s.u : 1;
      if (s.n === 4) { hl(AM + AS, MP.PK, SX0, SX1); hl(-AM - AS, MP.PK, SX0, SX1); }
      hl(A, MP.CY, SX0, SX1); hl(-A, MP.OR, SX0, SX1); ylab(A);
      [[X[0], X[1], Q[0], Q[1], ua], [X[2], X[3], Q[2], Q[3], ub]].forEach(([x0, x1, a, b, u]) => {
        curve(q => AM * Math.cos(2 * (thObs(lerp(a, b, q)) - thMoon(lerp(a, b, q)))), x0, x1, u, 'rgba(246,243,234,0.75)', 2, [6, 5]);
        curve(q => AS * Math.cos(2 * (thObs(lerp(a, b, q)) - PI)), x0, x1, u, MP.Y, 2, [6, 5]);
        curve(q => hT(lerp(a, b, q), 1), x0, x1, u, MP.CY, 4);
      });
      c.fillStyle = '#1d343c'; c.fillRect(X[1] + 8, SY + 8, X[2] - X[1] - 16, 126);
      if (s.seg > ia) { c.save(); c.globalAlpha = s.seg === ia + 1 ? ease(s.u * 4) : 0.8; e_txt(c, tr('快轉', 'Skip'), 528, 545, MP.W, 22, 'center'); e_txt(c, tr('14 天', '14 days'), 528, 575, MP.W, 22, 'center'); c.restore(); }
      tick((X[0] + X[1]) / 2, s.n === 3 ? tr('初一（朔）', 'New Moon') : tr('初七、初八（上弦）', 'First Quarter'), col); tick((X[2] + X[3]) / 2, s.n === 3 ? tr('十五（望）', 'Full Moon') : tr('廿二、廿三（下弦）', 'Last Quarter'), col);
      if (!s.ff) { px = s.seg <= ia ? lerp(X[0], X[1], ua) : lerp(X[2], X[3], ub); ph = s.h; }
    } else {
      const u = s.T / SYN_H, A = q => ampAt(PI + q * TAU, 1), n = Math.max(1, Math.ceil(W * u / 2));
      c.save(); c.beginPath(); for (let i = 0; i <= n; i++) c.lineTo(SX0 + W * u * i / n, yv(A(u * i / n))); for (let i = n; i >= 0; i--) c.lineTo(SX0 + W * u * i / n, yv(-A(u * i / n))); c.closePath(); c.fillStyle = 'rgba(85,233,255,0.16)'; c.fill(); c.clip();
      c.strokeStyle = 'rgba(85,233,255,0.45)'; c.lineWidth = 1.3; c.beginPath(); for (let x = 0; x <= W * u; x += 1) c.lineTo(SX0 + x, yv(hT(x / W * SYN_H, 1))); c.stroke(); c.restore();
      curve(A, SX0, SX1, u, MP.CY, 3.5); curve(q => -A(q), SX0, SX1, u, MP.OR, 3.5);
      e_txt(c, tr('滿潮', 'High'), 104, yv(AM) + 8, MP.CY, 22, 'right'); e_txt(c, tr('潮差', 'Range'), 104, SM + 8, MP.W, 22, 'right'); e_txt(c, tr('乾潮', 'Low'), 104, yv(-AM) + 8, MP.OR, 22, 'right');
      [[0, '初一 大潮', 'Day 1 spring', MP.PK, 'left'], [0.25, '初八 小潮', 'Day 8 neap', MP.GR, 'center'], [0.5, '十五 大潮', 'Day 15 spring', MP.PK, 'center'], [0.75, '廿三 小潮', 'Day 23 neap', MP.GR, 'center'], [1, '初一 大潮', 'Day 1', MP.PK, 'right']].forEach(([q, z, e, col, al]) => {
        const x = lerp(SX0, SX1, q); tick(x, tr(z, e), col, al); if (u >= q - 1e-6) { c.save(); e_dim(c, cl(x, SX0 + 8, SX1 - 8), yv(A(q)) + 2, cl(x, SX0 + 8, SX1 - 8), yv(-A(q)) - 2, col); c.restore(); }
      });
      px = lerp(SX0, SX1, u); if (u < 1) { c.save(); e_ln(c, px, yv(A(u)), px, yv(-A(u)), MP.PK, 3); c.restore(); } px = undefined;
    }
    if (px !== undefined) emDot(c, px, yv(ph), 7, MP.PK);
    c.restore();
  }

  function status(s) {
    const B = (k, z, e) => `<b class="${k}">${tr(z, e)}</b>`;
    let h;
    if (s.n === 1) h = { high: B('hl-c', '滿潮', 'High tide') + tr('：海岸轉進海水隆起的地方，水位最高。', ': our coast is in a bulge; the water is highest.'), low: B('hl-o', '乾潮', 'Low tide') + tr('：海岸轉到兩個隆起中間，水位最低。', ': our coast is between the bulges; the water is lowest.'), ebb: tr('海岸離開隆起處，水位下降：', 'Our coast leaves the bulge; the water falls: ') + B('hl-g', '退潮', 'ebb'), flood: tr('海岸轉向下一個隆起，水位上升：', 'Our coast turns toward the next bulge; the water rises: ') + B('hl-g', '漲潮', 'flood') }[s.tide];
    else if (s.n === 2) h = B('hl-c', '滿潮線', 'High-tide line') + tr('和', ' to ') + B('hl-o', '乾潮線', 'low-tide line') + tr('之間，就是', ': the ') + B('hl-p', '潮間帶', 'intertidal zone') + tr('：滿潮時被淹沒，乾潮時露出來。', ' is covered at high tide and exposed at low tide.');
    else if (s.n === 3) h = B('hl-p', '大潮', 'Spring tide') + tr('：日、月、地排成一直線，太陽和月球的作用相加，潮差大、潮間帶寬。', ': Sun, Moon and Earth line up, their effects add, and the range is large.');
    else if (s.n === 4) h = B('hl-g', '小潮', 'Neap tide') + tr('：太陽和月球成直角，作用抵消一部分，潮差小、潮間帶窄。', ': Sun and Moon are at right angles, partly cancel, and the range is small.');
    else h = tr('一個月裡，', 'In one month: ') + B('hl-p', '大潮兩次', 'two spring tides') + tr('（初一、十五前後），', ' (around days 1 and 15) and ') + B('hl-g', '小潮兩次', 'two neap tides') + tr('（初八、廿三前後）。', ' (around days 8 and 23).');
    mpHTML('resCoast', h);
  }

  function draw(c) {
    const s = stateAt(step, clock); c.save(); c.lineJoin = c.lineCap = 'round';
    drawSpace(c, s, amb); drawCoast(c, s, amb); drawStrip(c, s);
    c.fillStyle = 'rgba(246,243,234,0.16)'; c.fillRect(0, 0, 960, 5); c.fillStyle = MP.GR; c.fillRect(0, 0, 960 * clock / STEPS[step - 1].dur, 5);
    c.restore(); status(s);
  }

  function mark() { document.querySelectorAll('[data-coast-step]').forEach(b => b.classList.toggle('active', +b.dataset.coastStep === step)); }
  function start(n, chain) { step = cl(Math.round(+n) || 1, 1, 5); clock = 0; all = !!chain; frozen = false; mark(); }
  window.MP4Coast = {
    go(n) { start(n, false); },
    playAll() { start(1, true); },
    draw(c) { draw(c); },
    tick(ms) {
      if (frozen || !(ms > 0)) return; const d = ms / 1000; amb += d; clock += d;
      while (clock >= STEPS[step - 1].dur) { if (all && step < 5) { clock -= STEPS[step - 1].dur; step++; mark(); } else { clock = STEPS[step - 1].dur; all = false; break; } }
    },
    setPlay(b) { frozen = !b; },
    get playing() { return !frozen; },          /* 播完停在最後一格時，海浪仍在動，所以仍算 playing */
    get total() { return TOTAL; },
    /* 檢查用：這一刻左、右兩邊的水位（單位相同） */
    probe() { const s = stateAt(step, clock); return { step, sec: clock, T: s.T, tide: s.tide, h: s.h, outlineR: RB + hAt(s.o, s.m, s.sk) * RK, coastY: yOf(s.h), amp: s.amp, durations: STEPS.map(q => q.dur) }; }
  };
  document.querySelectorAll('[data-coast-step]').forEach(b => b.addEventListener('click', () => window.MP4Coast.go(+b.dataset.coastStep)));
})();
