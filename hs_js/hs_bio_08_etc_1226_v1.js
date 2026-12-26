/* hs_bio_08 ｜ 第 2 支動畫：粒線體內膜上的發電廠
   第 1 步由粒線體放大到內膜的一小段，第 2～5 步都在同一段內膜上演（上＝膜間隙、下＝基質）。
   顏色固定：電子藍、H⁺ 橘、ATP 黃、氧紅。數量照比例：每 2 個電子，I 打 4 個、III 打 4 個、IV 打 2 個 H⁺；
   ATP 合酶的轉子 8 個位子，8 個 H⁺ 轉一圈、做 3 個 ATP。 */
(() => {
  'use strict';
  if (!window.W5) return;
  const { COL, TAU, ease, lerp, seg, hash, rgba, rr, label, pill, ball, glow, arrow, tw, font } = W5;
  const PI = Math.PI, INK = '#12302a', HP = COL.proton, EL = COL.electron, isEN = () => tr('z', 'e') === 'e';
  const E = (u, a, b) => ease(seg(u, a, b));
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  const hx = (a, b, t) => '#' + [1, 3, 5].map(i => Math.round(lerp(parseInt(a.substr(i, 2), 16), parseInt(b.substr(i, 2), 16), t)).toString(16).padStart(2, '0')).join('');
  const glyph = (c, t, x, y, size, col) => { c.save(); c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col || INK; c.fillText(t, x, y); c.restore(); };
  /* 關鍵影格 [秒, x, y]，段與段之間緩動 */
  function kf(t, K) { if (t <= K[0][0]) return [K[0][1], K[0][2]]; for (let i = 1; i < K.length; i++) if (t < K[i][0]) { const a = K[i - 1], b = K[i], e = E(t, a[0], b[0]); return [lerp(a[1], b[1], e), lerp(a[2], b[2], e)]; } const z = K[K.length - 1]; return [z[1], z[2]]; }

  const LIP = hx(COL.yellow, COL.dim, 0.62), OUT = hx(COL.dim, COL.teal, 0.25);
  const C1 = hx(COL.green, COL.panel, 0.35), C2 = hx(COL.dim, COL.panel, 0.25), C3 = hx(COL.pink, COL.panel, 0.4), C4 = hx(COL.red, COL.panel, 0.4), CR = hx(COL.teal, COL.panel, 0.35), CF = hx(COL.dim, COL.teal, 0.3);

  /* ── 小零件 ── */
  function smooth(c, P) { const n = P.length, m = i => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2]; c.beginPath(); let a = m(n - 1); c.moveTo(a[0], a[1]); for (let i = 0; i < n; i++) { a = m(i); c.quadraticCurveTo(P[i][0], P[i][1], a[0], a[1]); } c.closePath(); }
  function body(c, P, col, hot) {
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (hot > 0) glow(c, (x0 + x1) / 2, (y0 + y1) / 2, 105, COL.yellow, 0.45 * hot);
    const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, hx(col, COL.white, 0.28)); g.addColorStop(0.45, col); g.addColorStop(1, hx(col, COL.deep, 0.42));
    c.save(); smooth(c, P); c.fillStyle = g; c.fill(); c.lineWidth = 2.5; c.strokeStyle = hx(col, COL.white, 0.5); c.stroke(); c.restore();
  }
  function proton(c, x, y, a, r) { fade(c, a == null ? 1 : a, () => { ball(c, x, y, r || 17, HP); glyph(c, 'H⁺', x + 1, y + 1, 20); }); }
  function electron(c, x, y, a) { fade(c, a == null ? 1 : a, () => { glow(c, x, y, 20, EL, 0.55); ball(c, x, y, 9.5, EL); c.strokeStyle = INK; c.lineWidth = 2.6; c.beginPath(); c.moveTo(x - 4.5, y); c.lineTo(x + 4.5, y); c.stroke(); }); }
  function carrier(c, x, y, r, t, col) { ball(c, x, y, r, col); glyph(c, t, x, y + 2, 22); }

  /* ── 內膜舞台 ── */
  const MT = 228, MB = 296, MID = 262, CX = 800;
  const P1 = [[118, 206], [176, 200], [224, 208], [228, 262], [222, 314], [186, 318], [174, 350], [168, 398], [116, 398], [108, 330], [112, 262]];
  const P2 = [[258, 268], [322, 268], [328, 312], [320, 362], [262, 362], [252, 312]];
  const P3 = [[402, 198], [444, 190], [482, 200], [488, 262], [482, 332], [440, 342], [400, 332], [394, 262]];
  const P4 = [[606, 200], [642, 192], [678, 202], [684, 262], [676, 326], [640, 336], [604, 326], [598, 262]];
  function lipids(c) {
    c.save(); c.lineCap = 'round'; c.fillStyle = rgba(LIP, 0.2); c.fillRect(0, MT, 960, MB - MT);
    for (let i = 0; i <= 56; i++) { const x = 4 + i * 17; for (const [y, d] of [[MT, 1], [MB, -1]]) { c.strokeStyle = rgba(LIP, 0.55); c.lineWidth = 2; c.beginPath(); for (const o of [-3, 3]) { c.moveTo(x + o, y + d * 6); c.lineTo(x + o, y + d * 31); } c.stroke(); ball(c, x, y, 7.5, LIP); } }
    c.restore();
  }
  /* ATP 合酶：rot＝轉子角度（弧度），正面由右往左移（從膜間隙往下看是順時針） */
  function synthase(c, rot, on) {
    c.save(); c.lineCap = c.lineJoin = 'round';
    for (const [w, col] of [[13, hx(CF, COL.deep, 0.5)], [8, CF]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(872, 300); c.lineTo(872, 392); c.lineTo(836, 404); c.stroke(); }   /* 定子 */
    c.restore();
    body(c, [[838, 208], [882, 208], [886, 262], [882, 316], [838, 316], [832, 262]], CF, 0);
    c.save(); c.strokeStyle = rgba(COL.deep, 0.75); c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(850, 214); c.lineTo(850, 250); c.moveTo(864, 276); c.lineTo(864, 308); c.stroke(); c.restore();
    /* 軸 */
    const g = c.createLinearGradient(CX - 9, 0, CX + 9, 0); g.addColorStop(0, hx(CR, COL.deep, 0.4)); g.addColorStop(0.5, CR); g.addColorStop(1, hx(CR, COL.deep, 0.5));
    c.fillStyle = g; rr(c, CX - 9, 300, 18, 92, 6); c.fill();
    c.save(); c.beginPath(); c.rect(CX - 9, 304, 18, 76); c.clip(); c.strokeStyle = hx(CR, COL.white, 0.65); c.lineWidth = 4; c.beginPath(); for (let k = -4; k < 7; k++) { const y = 300 + k * 26 + ((rot / TAU) * 26 * 3) % 26; c.moveTo(CX + 12, y); c.lineTo(CX - 12, y + 14); } c.stroke(); c.restore();
    /* 轉子（8 個位子） */
    c.save(); rr(c, CX - 35, 212, 70, 100, 16); c.fillStyle = hx(CR, COL.deep, 0.45); c.fill(); c.clip();
    for (let i = 0; i < 8; i++) { const a = rot + (i + 0.5) * TAU / 8, cs = Math.cos(a); if (cs <= 0.05) continue; const x = CX - 30 * Math.sin(a); rr(c, x - 11 * cs, 214, 22 * cs, 96, 8); c.fillStyle = hx(CR, COL.white, 0.12 + 0.28 * cs); c.fill(); c.strokeStyle = hx(CR, COL.deep, 0.5); c.lineWidth = 1.5; c.stroke(); if (on) { c.save(); c.translate(x, MID); c.scale(Math.max(0.2, cs), 1); ball(c, 0, 0, 8, HP); c.restore(); } }
    c.restore(); rr(c, CX - 35, 212, 70, 100, 16); c.strokeStyle = hx(CR, COL.white, 0.5); c.lineWidth = 2.5; c.stroke();
    /* 頭部 */
    for (const [x, y, k] of [[CX - 30, 408, 0.25], [CX + 30, 408, 0.25], [CX, 414, 0]]) { const q = c.createRadialGradient(x - 8, y - 16, 4, x, y, 40); q.addColorStop(0, hx(COL.yellow, COL.white, 0.35)); q.addColorStop(1, hx(hx(COL.yellow, COL.panel, 0.45), COL.deep, k)); c.fillStyle = q; c.beginPath(); c.ellipse(x, y, 22, 36, 0, 0, TAU); c.fill(); c.strokeStyle = hx(COL.yellow, COL.panel, 0.3); c.lineWidth = 2; c.stroke(); }
  }
  const NAMES = [['I', 142, 334], ['II', 290, 318], ['III', 441, 308], ['IV', 641, 304]];
  function stage(c, o) {
    o = o || {}; const n = o.top || 0, hot = o.hot || [0, 0, 0, 0];
    c.fillStyle = rgba(HP, 0.05 + 0.009 * n); c.fillRect(0, 56, 960, MT - 56); c.fillStyle = rgba(COL.teal, 0.05); c.fillRect(0, MB, 960, 490 - MB);
    lipids(c); [[P1, C1], [P2, C2], [P3, C3], [P4, C4]].forEach(([p, col], i) => body(c, p, col, hot[i])); synthase(c, o.rot || 0, o.on);
    NAMES.forEach(q => label(c, q[0], q[1], q[2], COL.white, 28));
    label(c, tr('膜間隙', 'Intermembrane space'), 20, 82, COL.white, 24, 'left'); label(c, tr('內膜', 'Membrane'), isEN() ? 5 : 12, MID, COL.white, isEN() ? 20 : 24, 'left'); label(c, tr('基質', 'Matrix'), 20, 340, COL.white, 24, 'left');
    label(c, tr('ATP 合酶', 'ATP synthase'), CX, 468, COL.yellow, 22);
  }

  /* ── 第 1 步：粒線體 → 放大 ── */
  const MX = 480, MY = 272, RX = 300, RY = 140, FW = 25;
  const INNER = (() => {
    const yE = x => RY * Math.sqrt(Math.max(0, 1 - (x / RX) * (x / RX))), pts = [];
    const side = (sg, folds) => {                                    /* sg -1 上緣（由左到右）、1 下緣（由右到左） */
      let a = -RX; const step = (to) => { while (a < to) { pts.push([-sg * a, sg * yE(a)]); a += a < -RX + 20 || a > RX - 22 ? 1.5 : 5; } a = to; };
      for (const [f, tip] of folds) { step(f - FW - 9); const b = yE(f); const Q = (x, y) => pts.push([-sg * x, sg * y]);
        for (let i = 0; i <= 6; i++) { const t = i / 6 * PI / 2; Q(f - FW - 9 + 9 * Math.sin(t), b - 9 * (1 - Math.cos(t)) + (yE(f - FW - 9) - b) * (1 - i / 6)); }
        for (let i = 0; i <= 60; i++) { const t = PI * i / 60; Q(f - FW * Math.cos(t), tip + FW - FW * Math.sin(t)); }
        for (let i = 6; i >= 0; i--) { const t = i / 6 * PI / 2; Q(f + FW + 9 - 9 * Math.sin(t), b - 9 * (1 - Math.cos(t)) + (yE(f + FW + 9) - b) * (1 - i / 6)); }
        a = f + FW + 9; }
      step(RX);
    };
    side(-1, [[-165, -52], [0, -52], [165, -52]]); side(1, [[-82, -52], [82, -52]]);
    return pts;
  })();
  const TIP = [0, 52];
  function mito(c, z) {
    const s = lerp(1, 12, z * z), f = Math.min(1, z * 1.6), tx = lerp(MX, 480, f), ty = lerp(MY, MID - TIP[1] * s, f) * 1;
    c.save(); c.translate(tx, z > 0 ? lerp(MY, MID - TIP[1] * s, ease(f)) : ty); c.scale(s, s);
    c.beginPath(); c.ellipse(0, 0, RX + 34, RY + 32, 0, 0, TAU); c.fillStyle = hx(COL.panel, HP, 0.2); c.fill(); c.lineWidth = 8; c.strokeStyle = OUT; c.stroke();
    c.beginPath(); INNER.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
    const g = c.createLinearGradient(0, -RY, 0, RY); g.addColorStop(0, hx(COL.panel, COL.teal, 0.34)); g.addColorStop(1, hx(COL.panel, COL.teal, 0.2)); c.fillStyle = g; c.fill(); c.lineJoin = 'round'; c.lineWidth = 7; c.strokeStyle = LIP; c.stroke(); c.restore();
  }
  function step1(c, u) {
    const z = E(u, 4.9, 6.9), st = seg(u, 5.9, 6.5), lab = 1 - seg(u, 4.7, 5);
    if (st < 1) {
      c.save(); c.beginPath(); c.rect(0, 56, 960, 434); c.clip(); mito(c, z); c.restore();
      const tag = (t, x, y, tx, ty, txt, col, al, sx) => fade(c, seg(u, t, t + 0.4) * lab, () => { arrow(c, sx, y + (y < 270 ? 20 : -20), tx, ty, COL.white, 3, 12); label(c, txt, x, y, col, 26, al); });
      tag(0.7, 26, 92, 208, 176, tr('外膜', 'Outer membrane'), OUT, 'left', isEN() ? 100 : 86);
      if (isEN()) tag(1.4, 934, 92, 706, 170, 'Intermembrane space', HP, 'right', 800); else tag(1.4, 934, 92, 706, 170, '膜間隙', HP, 'right', 848);
      tag(2.1, 26, 466, 214, 338, tr('內膜，摺成嵴', 'Inner membrane (folds)'), LIP, 'left', 110);
      fade(c, seg(u, 2.8, 3.2) * lab, () => { label(c, tr('基質', 'Matrix'), 480, 368, COL.teal, 26); });
      fade(c, seg(u, 3.6, 4) * (1 - seg(u, 5, 5.3)), () => { const x = MX + TIP[0], y = MY + TIP[1], q = 24 + 3 * Math.sin(u * 5); c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 4; rr(c, x - q * 1.3, y - q, q * 2.6, q * 2, 8); c.stroke(); c.restore(); fade(c, lab, () => { arrow(c, 716, 452, x + 36, y + 16, COL.yellow, 3, 13); label(c, tr('放大這一小段', 'Zoom in here'), 722, 466, COL.yellow, 26, 'left'); }); });
    }
    fade(c, st, () => stage(c));
    fade(c, seg(u, 7.1, 7.6), () => pill(c, tr('四個蛋白質複合體', 'Four protein complexes'), 440, 430, COL.white, 24));
  }

  /* ── 電子的路線：來源 1＝NADH→I、2＝FADH₂→II；k＝這一對裡的第幾個 ── */
  const QI = 247, QII = 300, QIII = 376, CA = 503, CB = 582, CY = 206, SLOT4 = [[619, 246], [641, 246], [619, 268], [641, 268]];
  function ePath(src, k, base) {
    const o = k ? 10 : -10, d = k * 1.2, s4 = SLOT4[base + k];
    const head = src === 1 ? [[0, 140 + o, 392], [0.35, 142 + o * 0.6, 340], [0.8, 172 + o * 0.6, MID], [1.05, QI + o, 238], [1.2, QI + o, 238]] : [[0, 290 + o, 360], [0.35, 290 + o, 330], [0.75, 290 + o, 296], [1.05, QII + o, 238], [1.2, QII + o, 238]];
    return head.concat([[1.8, QIII + o, 238], [2.1, 424, 246 + (k ? 22 : 0)], [2.2 + d, 424, 246 + (k ? 22 : 0)], [2.45 + d, CA + 9, 189], [2.55 + d, CA + 9, 189], [3.05 + d, CB + 9, 189], [3.3 + d, s4[0], s4[1]]]);
  }
  const PATHS = { 1: [ePath(1, 0, 0), ePath(1, 1, 0)], 2: [ePath(2, 0, 2), ePath(2, 1, 2)] };
  const T1 = 0.8, T2 = 3.4;                                           /* 兩班電子的出發時刻；第 2、3 步相同 */
  function qPos(u) {
    if (u < T1 + 2.2) return kf(u - T1, [[0, 330, 252], [0.7, QI, 252], [1.2, QI, 252], [1.8, QIII, 252]]);
    return kf(u - T2, [[0, QIII, 252], [0.7, QII, 252], [1.2, QII, 252], [1.8, QIII, 252], [2.2, QIII, 252], [2.9, 340, 252]]);
  }
  function cPos(u) {
    const K = []; for (const t of [T1, T2]) for (const d of [0, 1.2]) K.push([t + 2.2 + d, CA, CY], [t + 2.55 + d, CA, CY], [t + 3.05 + d, CB, CY], [t + 3.2 + d, CB, CY]);
    /* 下一趟之前回到 III 旁 */
    K.push([T2 + 4.9, CA, CY]); return kf(u, K);
  }
  function hotOf(u) { const h = [0, 0, 0, 0], b = (i, t) => { h[i] = Math.max(h[i], Math.sin(PI * seg(u, t, t + 1.1))); }; b(0, T1 + 0.3); b(1, T2 + 0.2); for (const t of [T1, T2]) { b(2, t + 1.9); b(3, t + 3.1); b(3, t + 4.3); } return h; }
  function movers(c, u) {
    const q = qPos(u), cc = cPos(u); carrier(c, q[0], q[1], 18, 'Q', COL.white); carrier(c, cc[0], cc[1], 15, 'c', COL.orange);
    [[T1, 1], [T2, 2]].forEach(([t, s]) => { if (u >= t) PATHS[s].forEach(P => { const p = kf(u - t, P); electron(c, p[0], p[1]); }); });
  }
  /* 載體：進場 → 交出電子 → 離開 */
  function donor(c, u, t, x, y, from, to, a, b, keep) {
    const i = E(u, t - 1, t - 0.1), o = E(u, t + 0.5, t + 1.3); if (i <= 0) return;
    const px = lerp(lerp(from[0], x, i), to[0], o), py = lerp(lerp(from[1], y, i), to[1], o);
    fade(c, seg(u, t - 1, t - 0.6) * (keep ? 1 : 1 - seg(u, t + 1, t + 1.4)), () => { pill(c, u < t + 0.15 ? a : b, px, py, u < t + 0.15 ? COL.green : COL.dim, 22); if (u < t) { electron(c, px - 10, py - 21); electron(c, px + 10, py - 21); } });
  }
  function donors(c, u, keep) {
    donor(c, u, T1, 140, 418, [64, 462], [64, 462], 'NADH', 'NAD⁺', keep); donor(c, u, T2, 290, 386, [390, 452], [340, 446], 'FADH₂', 'FAD', keep);
  }
  function step2(c, u) {
    stage(c, { hot: hotOf(u) }); donors(c, u, true); movers(c, u);
    electron(c, 760, 84); label(c, tr('電子 e⁻', 'electron e⁻'), 780, 84, EL, 24, 'left');
    fade(c, seg(u, T1 + 0.8, T1 + 1.2), () => label(c, tr('輔酶 Q', 'Coenzyme Q'), 322, 190, COL.white, 24));
    fade(c, seg(u, T1 + 2, T1 + 2.4), () => label(c, tr('細胞色素 c', 'Cytochrome c'), 543, 152, COL.orange, 24));
    fade(c, seg(u, 8, 8.4), () => label(c, tr('電子到 IV', 'Electrons at IV'), isEN() ? 612 : 640, 372, EL, 24));
  }

  /* ── H⁺ 的位置：上面 20 個（原本 4＋打出 16），下面 4 個 ── */
  const SLOTS = [[300, 90], [405, 90], [510, 90], [615, 90], [720, 90], [825, 90], [925, 90], [60, 134], [170, 128], [255, 134], [355, 130], [458, 130], [565, 130], [670, 128], [775, 130], [880, 130], [115, 172], [300, 172], [725, 170], [830, 170]].map((p, i) => [p[0] + 14 * (hash(i) - 0.5), p[1] + 6 * (hash(i + 40) - 0.5)]);
  const LOW = [[540, 384], [712, 392], [566, 446], [686, 446]], START = [2, 5, 8, 17];
  const PUMPX = { 1: 202, 3: 462, 4: 666 };
  const PUMP = (() => {
    const L = []; const add = (s, t) => L.push({ s, t });
    for (let i = 0; i < 4; i++) add(1, T1 + 0.75 + i * 0.27);
    for (const t of [T1, T2]) { for (let i = 0; i < 4; i++) add(3, t + 2.0 + i * 0.27); add(4, t + 3.15); add(4, t + 4.35); }
    L.sort((a, b) => a.t - b.t); const free = SLOTS.map((_, i) => i).filter(i => !START.includes(i));
    L.forEach(p => { free.sort((a, b) => Math.hypot(SLOTS[a][0] - PUMPX[p.s], SLOTS[a][1] - 100) - Math.hypot(SLOTS[b][0] - PUMPX[p.s], SLOTS[b][1] - 100)); p.slot = free.shift(); });
    return L;
  })();
  const jig = (p, i, u) => [p[0] + 3 * Math.sin(u * 1.6 + i * 2.3), p[1] + 2.5 * Math.cos(u * 1.9 + i * 1.7)];
  const topAll = (c, u, skip) => SLOTS.forEach((p, i) => { if (skip && skip.includes(i)) return; const q = jig(p, i, u); proton(c, q[0], q[1]); });
  const lowAll = (c, u, a) => LOW.forEach((p, i) => { const q = jig(p, i + 30, u); proton(c, q[0], q[1], a); });
  function step3(c, u) {
    const n = 4 + PUMP.filter(p => u > p.t + 0.7).length;
    stage(c, { hot: hotOf(u), top: n }); donors(c, u, false); lowAll(c, u, seg(u, 0.1, 0.5));
    START.forEach(i => { const q = jig(SLOTS[i], i, u); proton(c, q[0], q[1], seg(u, 0.1, 0.5)); });
    PUMP.forEach(p => { const v = u - p.t; if (v <= 0) return; const x = PUMPX[p.s], s = jig(SLOTS[p.slot], p.slot, u), y0 = p.s === 1 ? 366 : 376; const q = v < 0.55 ? [x, lerp(y0, 196, v / 0.55)] : (() => { const e = E(v, 0.55, 1.1); return [lerp(x, s[0], e), lerp(196, s[1], e)]; })(); proton(c, q[0], q[1], seg(v, 0, 0.15)); });
    movers(c, u);
    fade(c, seg(u, T2 + 1.4, T2 + 1.8), () => label(c, tr('II 不打 H⁺', 'II: no pumping'), 292, 392, COL.white, 24));
    fade(c, seg(u, 0.5, 0.9), () => { for (const x of [202, 462, 666]) arrow(c, x + (x === 202 ? 0 : 0), 352, x, 326, HP, 5, 14); });
  }

  /* ── 第 4 步：氧接電子 ── */
  function row(c, x, y, z, T) { let w = T.map(t => tw(c, t[0], z)); T.forEach((t, i) => { fade(c, t[2], () => label(c, t[0], x, y, t[1], z, 'left')); x += w[i] + 11; }); }
  function resting(c) { carrier(c, 340, 252, 18, 'Q', COL.white); carrier(c, CA, CY, 15, 'c', COL.orange); }
  function step4(c, u) {
    stage(c, { top: 20, hot: [0, 0, 0, Math.sin(PI * seg(u, 3, 4.8))] }); topAll(c, u); resting(c);
    const inn = E(u, 0.4, 1.5), sp = E(u, 5, 6.1), ox = 640, oy = lerp(520, 376, inn), mg = E(u, 4.5, 5);
    const O = sd => [lerp(ox + sd * 19, sd < 0 ? 520 : 660, sp), lerp(oy, 398, sp)];
    if (mg > 0) glow(c, ox, 385, 110, COL.yellow, 0.7 * Math.sin(PI * seg(u, 4.4, 5.6)));
    if (inn > 0) for (const sd of [-1, 1]) { const p = O(sd); ball(c, p[0], p[1], 23, COL.red); glyph(c, 'O', p[0], p[1] + 1, 24, COL.white); }
    /* H⁺：LOW 0、2 歸左邊的氧，1、3 歸右邊 */
    [[0, -1, 0], [2, -1, 1], [1, 1, 0], [3, 1, 1]].forEach(([i, sd, lo], n) => {
      const e = E(u, 1.7 + n * 0.25, 2.6 + n * 0.25), j = jig(LOW[i], i + 30, u), o = O(sd);
      const dock = [ox + sd * (lo ? 24 : 60), 376 + (lo ? 42 : 10)], w = [o[0] + (lo ? 1 : -1) * 21, o[1] + 20];
      const x = lerp(lerp(j[0], dock[0], e), w[0], mg), y = lerp(lerp(j[1], dock[1], e), w[1], mg);
      if (mg < 1) proton(c, x, y, 1 - mg, lerp(17, 13, mg)); fade(c, mg, () => { ball(c, x, y, 13, COL.white); glyph(c, 'H', x, y + 1, 20); });
    });
    SLOT4.forEach((p, i) => { const t = 3 + i * 0.28, e = E(u, t, t + 0.6), sd = i % 2 ? 1 : -1; electron(c, lerp(p[0], ox + sd * (i < 2 ? 7 : 30), e), lerp(p[1], 352, e), 1 - mg); });
    fade(c, seg(u, 1.2, 1.5) * (1 - seg(u, 4.4, 4.7)), () => label(c, 'O₂', 640, 462, hx(COL.red, COL.white, 0.35), 28));
    fade(c, seg(u, 6, 6.4), () => { label(c, 'H₂O', 520, 452, COL.white, 28); label(c, 'H₂O', 660, 452, COL.white, 28); });
    row(c, 104, 446, 30, [['O₂', hx(COL.red, COL.white, 0.35), seg(u, 1.4, 1.8)], ['+', COL.white, seg(u, 2.6, 3)], ['4H⁺', HP, seg(u, 2.6, 3)], ['+', COL.white, seg(u, 4, 4.3)], ['4e⁻', EL, seg(u, 4, 4.3)], ['→', COL.white, seg(u, 5.6, 6)], ['2H₂O', COL.white, seg(u, 5.6, 6)]]);
  }

  /* ── 第 5 步：H⁺ 流回，做 ATP ── */
  const HT = i => 0.9 + i * 0.62, ROT = u => { let r = 0; for (let i = 0; i < 8; i++) r += E(u, HT(i) + 0.45, HT(i) + 1.07); return r * TAU / 8; };
  const OUTI = SLOTS.map((p, i) => [Math.hypot(p[0] - 850, p[1] - 200), i]).sort((a, b) => a[0] - b[0]).slice(0, 8).map(p => p[1]);
  const TATP = [1, 2, 3].map(m => { let t = 0; while (ROT(t) < m * TAU / 3 - 0.02 && t < 9) t += 0.01; return t; });
  function step5(c, u) {
    const rot = ROT(u), gone = OUTI.filter((_, i) => u > HT(i)).length;
    stage(c, { top: 20 - gone, rot, on: true }); topAll(c, u, OUTI); resting(c);
    OUTI.forEach((s, i) => {
      const t = HT(i), j = jig(SLOTS[s], s, u), v = u - t;
      if (v < 0.5) { const p = v < 0 ? j : kf(v, [[0, j[0], j[1]], [0.28, 850, 200], [0.5, 836, MID - 6]]); proton(c, p[0], p[1], 1 - seg(v, 0.42, 0.5)); }
      const w = v - 0.5; if (w > 0) { const z = [i % 2 ? 938 : 901, 350 + Math.floor((7 - i) / 2) * 38 + 1.5 * Math.sin(u * 1.8 + i)], p = kf(w, [[0, 850, MID + 8], [0.25, 864, 322], [0.7, z[0], z[1]]]); proton(c, p[0], p[1], seg(w, 0, 0.1)); }
    });
    if (rot > 0.02 && rot < TAU - 0.02) { c.save(); c.strokeStyle = COL.yellow; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.ellipse(CX, 340, 30, 10, 0, 0.1, PI * 0.86); c.stroke(); c.restore(); arrow(c, CX - 25, 347, CX - 33, 336, COL.yellow, 4, 13); }
    TATP.forEach((t, m) => {
      const st = m ? TATP[m - 1] + 0.75 : 0.4, a = seg(u, st, st + 0.3), e = E(u, t - 0.75, t - 0.2);
      if (u < t) fade(c, a * (1 - seg(u, t - 0.35, t - 0.2)), () => pill(c, 'ADP + Pi', lerp(666, 742, e), lerp(424, 408, e), COL.dim, 22));
      if (u >= t) { const o = E(u, t, t + 0.8), x = lerp(764, 532, o), y = lerp(400, 364 + m * 46, E(u, t, t + 0.45)); glow(c, x, y, 46, COL.yellow, 0.6 * (1 - o) + 0.15); fade(c, seg(u, t, t + 0.15), () => pill(c, 'ATP', x, y, COL.yellow, 24)); }
    });
    row(c, 150, 446, 30, [['ADP + Pi', COL.white, seg(u, 0.8, 1.2)], ['→', COL.white, seg(u, TATP[0], TATP[0] + 0.3)], ['ATP', COL.yellow, seg(u, TATP[0], TATP[0] + 0.3)]]);
  }

  const HEAD = [['粒線體的內膜', 'The inner membrane of a mitochondrion'], ['電子一站一站往下傳', 'Electrons move down the chain'], ['電子經過時，把 H⁺ 打到膜間隙', 'Passing electrons drive H⁺ pumping'], ['最後一站：氧接住電子', 'Last stop: oxygen takes the electrons'], ['H⁺ 流回基質，做出 ATP', 'H⁺ flows back and ATP is made']];
  const KEY = [['內膜把空間隔成膜間隙和基質，發電廠就在內膜上', 'The inner membrane separates two spaces; the power plant sits in it'], ['I、II → Q → III → 細胞色素 c → IV', 'I, II → Q → III → cytochrome c → IV'], ['I、III、IV 打出 H⁺，膜間隙的 H⁺ 越積越多', 'I, III and IV pump H⁺; it builds up in the intermembrane space'], ['氧接下電子和 H⁺，變成水', 'Oxygen takes electrons and H⁺ and becomes water'], ['H⁺ 從多的一邊流回，推著轉子轉', 'H⁺ flows back from high to low and turns the rotor']];
  const LEN = [9, 9, 9, 8, 9], STEPS = [step1, step2, step3, step4, step5];
  function page(c, n, u) {
    STEPS[n - 1](c, u); label(c, tr(...HEAD[n - 1]), 480, 34, COL.white, 28);
    const sw = n === 5 ? seg(u, 6.8, 7.1) : 0; fade(c, 1 - sw * 1.01, () => label(c, tr(...KEY[n - 1]), 480, 513, COL.yellow, 25));
    if (n === 5) {                                                     /* 最後一行：三段依序出現 */
      const T = [[tr('電子下坡放能', 'Electrons fall, release energy'), EL, 7.1], ['→', COL.white, 7.5], [tr('H⁺ 上坡存能', 'H⁺ climbs, stores it'), HP, 7.5], ['→', COL.white, 7.9], [tr('合成 ATP', 'ATP is made'), COL.yellow, 7.9]], w = T.map(t => tw(c, t[0], 25)); let x = 480 - (w.reduce((a, b) => a + b, 0) + 48) / 2;
      T.forEach((t, i) => { fade(c, seg(u, t[2], t[2] + 0.3), () => label(c, t[0], x, 513, t[1], 25, 'left')); x += w[i] + 12; });
    }
  }
  W5.register('etc', {
    canvas: 'cvs-etc', steps: LEN,
    draw(c, s) {
      const g = c.createRadialGradient(480, 250, 60, 480, 270, 620); g.addColorStop(0, '#17382d'); g.addColorStop(1, '#0c1e18'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
      const bg = () => { c.fillStyle = g; c.fillRect(0, 0, 960, 540); };
      if (s.n === 1) { fade(c, Math.max(0.02, seg(s.u, 0, 0.4)), () => page(c, 1, s.u)); return; }
      const a = seg(s.u, 0, 0.35); if (a < 1) page(c, s.n - 1, LEN[s.n - 2]);      /* 新畫面蓋在舊畫面上淡入，膜不會閃 */
      fade(c, a, () => { bg(); page(c, s.n, s.u); });
    }
  });
})();
