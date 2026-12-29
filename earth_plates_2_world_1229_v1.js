/* ==================================================================
   earth_plates_2 分頁五「全球地震火山 2D 圖」重畫（2026-12-30）
   只換畫面：EVS 狀態、evSet／evMode／evAuto 的節奏與狀態文字都沿用原檔；畫錯時自動退回原本的 evDraw。
   資料＝原圖 earth_plates_2_evidence_all.png，1:1 畫上去，不縮放、不重描、不搬動任何一點。
   聚焦時只在上面蓋一層「開了洞」的暗色罩：被聚焦的點線處罩子全透明，露出的就是原圖像素（四張原圖的點線位置相同，已比對）。
   注意：海水深淺只依「離岸遠近」，是質感，不是實測海深。
   ================================================================== */
(function () {
  'use strict';
  if (typeof EV === 'undefined' || typeof EVS === 'undefined' || typeof evComet !== 'function' || typeof window.evDraw !== 'function') return;
  const IW = 1672, IH = 941, K = IW / EV.W, UP = 16, OY = -UP / K;          /* 畫布用原圖的像素尺寸，原圖整張上移 16 px，留出兩列說明 */
  const MAP = { x: 58.6, y: 14.3 + OY, w: 886.8, h: 472.2 }, PY = 480, FS = 22, LH = 26;
  const WHT = '#f6f3ea', YEL = '#ffe066', KCOL = { all: WHT, quake: '#7fdcff', volc: '#ff9d9d', bound: '#ffb45c' };
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, en = () => currentLang === 'en';
  const canvas = (w, h) => { const s = document.createElement('canvas'); s.width = w; s.height = h; return s; };

  /* ══════════ 四張底圖（只算一次，分段算） ══════════ */
  function blur(A, w, h, r) {
    const B = new Float32Array(w * h), C = new Float32Array(w * h), n = 2 * r + 1;
    for (let y = 0; y < h; y++) { const o = y * w; let s = 0; for (let i = -r; i <= r; i++) s += A[o + clamp(i, 0, w - 1)]; for (let x = 0; x < w; x++) { B[o + x] = s / n; s += A[o + Math.min(w - 1, x + r + 1)] - A[o + Math.max(0, x - r)]; } }
    const S = new Float32Array(w); for (let i = -r; i <= r; i++) { const o = clamp(i, 0, h - 1) * w; for (let x = 0; x < w; x++) S[x] += B[o + x]; }
    for (let y = 0; y < h; y++) { const o = y * w, p = Math.min(h - 1, y + r + 1) * w, q = Math.max(0, y - r) * w; for (let x = 0; x < w; x++) { C[o + x] = S[x] / n; S[x] += B[p + x] - B[q + x]; } }
    return C;
  }
  const BASE = {}, SEA = {};
  function* build(img) {
    const N = IW * IH, src = canvas(IW, IH), sg = src.getContext('2d', { willReadFrequently: true }); sg.drawImage(img, 0, 0, IW, IH);
    const d = sg.getImageData(0, 0, IW, IH).data; yield;
    const Q = new Float32Array(N), V = new Float32Array(N), B = new Float32Array(N), sea = new Uint8Array(N);
    for (let i = 0, j = 0; i < N; i++, j += 4) {
      const r = d[j], g = d[j + 1], b = d[j + 2];
      Q[i] = clamp((b - r - 66) / 50, 0, 1);
      if (r - b > 60) { B[i] = clamp((g - b - 40) / 45, 0, 1); V[i] = clamp((r - g - 40) / 70, 0, 1) * (1 - B[i]); }
      sea[i] = b - r > 14 ? 1 : 0;
    }
    yield;
    /* 離岸遠近：在 1/4 大小上算 */
    const w = IW >> 2, h = IH >> 2, L = new Float32Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * 4 + 2) * IW + x * 4 + 2; L[y * w + x] = d[i * 4] - d[i * 4 + 2] > 14 && V[i] + B[i] < 0.1 ? 1 : 0; }
    const near = blur(blur(L, w, h, 4), w, h, 4), far = blur(blur(L, w, h, 15), w, h, 15); yield;
    const at = (A, x, y) => { const fx = clamp(x / 4 - 0.5, 0, w - 1.01), fy = clamp(y / 4 - 0.5, 0, h - 1.01), ix = fx | 0, iy = fy | 0, u = fx - ix, v = fy - iy, o = iy * w + ix; return (A[o] * (1 - u) + A[o + 1] * u) * (1 - v) + (A[o + w] * (1 - u) + A[o + w + 1] * u) * v; };
    const deep = new Float32Array(N), coast = new Float32Array(N);
    for (let y = 0; y < IH; y++) { for (let x = 0; x < IW; x++) { const i = y * IW + x; coast[i] = at(near, x, y); deep[i] = clamp(1 - 0.55 * coast[i] - 1.5 * at(far, x, y), 0, 1); } if (y % 300 === 299) yield; }
    const RIM = {}, GLO = {};
    for (const [k, A] of [['quake', Q], ['volc', V], ['bound', B]]) { RIM[k] = blur(blur(A, IW, IH, 1), IW, IH, 1); yield; GLO[k] = blur(blur(A, IW, IH, 4), IW, IH, 4); yield; }
    const MK = { quake: Q, volc: V, bound: B }, GC = { quake: [70, 190, 255], volc: [255, 84, 72], bound: [255, 160, 40] }, RC = { quake: [226, 246, 255], volc: [255, 238, 226], bound: [255, 240, 205] };
    for (const m of EV.ORDER) {
      const cv = canvas(IW, IH), g = cv.getContext('2d'), im = g.createImageData(IW, IH), o = im.data, foc = m === 'all' ? null : MK[m];
      for (let i = 0, j = 0; i < N; i++, j += 4) {
        const any = Math.max(Q[i], V[i], B[i]), s = sea[i]; let r, gg, b, a, f;
        if (!foc) {   /* 綜合圖：三種資料都不蓋 */
          f = any; if (s) { r = 24; gg = 104; b = 160; a = 0.04 + 0.36 * deep[i]; } else { r = 150; gg = 112; b = 58; a = 0.08 + 0.2 * (1 - coast[i]); }
          const c = Math.min(0.75, 1.5 * Math.max(RIM.quake[i], RIM.volc[i])); r += (255 - r) * c; gg += (253 - gg) * c; b += (246 - b) * c; a += (0.8 - a) * c;
        } else {
          f = foc[i]; if (s || Q[i] > 0.3) { r = 16 + 16 * (1 - deep[i]); gg = 50 + 26 * (1 - deep[i]); b = 72 + 26 * (1 - deep[i]); a = 0.8; } else { r = 74; gg = 78; b = 66; a = 0.74 + 0.08 * (1 - coast[i]); }
          if (any > f) a += ((m !== 'bound' && B[i] > 0.3 ? 0.3 : 0.6) - a) * any;   /* 沒被聚焦的點變暗，交界線維持看得清楚 */
          const G = GC[m], R = RC[m], gl = Math.min(0.6, GLO[m][i] * 1.5), c = Math.min(0.95, RIM[m][i] * 2.4);
          r += (G[0] - r) * gl; gg += (G[1] - gg) * gl; b += (G[2] - b) * gl; r += (R[0] - r) * c; gg += (R[1] - gg) * c; b += (R[2] - b) * c; a += (0.95 - a) * Math.max(gl, c);
        }
        o[j] = r; o[j + 1] = gg; o[j + 2] = b; o[j + 3] = 255 * a * (1 - f);
      }
      const p = 4 * (452 * IW + 300), pa = o[p + 3] / 255; SEA[m] = [0, 1, 2].map(k => Math.round(o[p + k] * pa + d[p + k] * (1 - pa)));
      yield; g.putImageData(im, 0, 0);
      g.globalCompositeOperation = 'destination-over'; g.drawImage(img, 0, 0, IW, IH); BASE[m] = cv; yield;   /* 罩子底下＝原圖 */
    }
    if (window.EV_QA) ST.masks = { Q, V, B };   /* 只有測試時才留著 */
  }

  /* ══════════ 文字 ══════════ */
  const wide = (c, S) => Math.max(...S.map(s => e_w(c, s, FS)));
  function lines(c, S, cx, y, col) { S.forEach((s, i) => e_txt(c, s, cx, y + LH * (i + 0.5) + 8, col, FS, 'center')); }
  function chip(c, S, cx, y, col, a, edge, pad = 4) {
    const w = wide(c, S) + pad * 2, h = S.length * LH + 4; c.save(); c.globalAlpha = a; c.fillStyle = 'rgba(14,36,42,0.93)'; e_rr(c, cx - w / 2, y, w, h, 7);
    if (pad) c.fill(); else { c.strokeStyle = 'rgba(14,36,42,0.95)'; c.lineWidth = 5; c.lineJoin = 'round'; c.textAlign = 'center'; c.font = `bold ${FS}px "Noto Sans TC", "JetBrains Mono"`; S.forEach((s, i) => c.strokeText(s, cx, y + 2 + LH * (i + 0.5) + 8)); }   /* pad＝0：位置太窄，不鋪底、只描邊 */
    if (edge) { c.strokeStyle = edge; c.lineWidth = 1.5; c.stroke(); } lines(c, S, cx, y + 2, col); c.restore(); ST.boxes.push([S.join(''), cx - w / 2, y, w, h]);
  }
  /* 板塊名稱蓋在原圖的中文名稱上（原字縮到畫面只有 18 px）；位置算過，盡量不壓到任何資料點：[字, 中心 x, 上緣 y] */
  const PL = {
    zh: [[['歐亞板塊'], 210.5, 81], [['北美洲板塊'], 545.5, 72], [['菲律賓海', '板塊'], 366, 161], [['太平洋板塊'], 449.5, 220], [['印度', '板塊'], 181, 201], [['非洲板塊'], 109, 293], [['澳洲板塊'], 287.5, 321], [['納斯卡', '板塊'], 576.5, 311], [['南美洲', '板塊'], 680.5, 280], [['南極板塊'], 507.5, 443]],
    en: [[['Eurasian', 'Plate'], 223, 62], [['North', 'American', 'Plate'], 543, 20], [['Philippine', 'Sea Plate'], 376, 161], [['Pacific Plate'], 449.5, 220], [['Indian', 'Plate'], 180, 203, 0], [['African', 'Plate'], 106.5, 284], [['Australian', 'Plate'], 287.5, 308], [['Nazca', 'Plate'], 577, 311], [['S. Amer.', 'Plate'], 690, 273, 2], [['Antarctic Plate'], 527, 446]] };
  /* 印度板塊的位置很窄，新字蓋不滿原字：先用旁邊的海水色把原字（整塊都在海上、沒有資料點）遮掉 */
  const IND = [147, 221.5, 69, 19];

  /* ══════════ 外框、名稱、說明（語言或模式變了才重畫） ══════════ */
  let CH = null, chKey = '';
  function chrome(m) {
    const key = [m, currentLang, EVS.auto ? EV.ORDER.indexOf(m) : -1, !!(document.fonts && document.fonts.check('bold 22px "Noto Sans TC"', '震'))].join(); if (key === chKey) return CH;
    CH = CH || canvas(IW, IH); const c = CH.getContext('2d'), M = MAP, E = en(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, IW, IH); c.setTransform(K, 0, 0, K, 0, 0); ST.boxes = [];
    const g = c.createLinearGradient(0, 0, 0, EV.H + 1); g.addColorStop(0, '#1d3d35'); g.addColorStop(1, '#122a24'); c.fillStyle = g; c.fillRect(0, 0, EV.W, EV.H + 1); c.clearRect(M.x, M.y, M.w, M.h);
    const v = c.createLinearGradient(0, M.y, 0, M.y + 12); v.addColorStop(0, 'rgba(8,24,30,0.35)'); v.addColorStop(1, 'rgba(8,24,30,0)'); c.fillStyle = v; c.fillRect(M.x, M.y, M.w, 12);
    c.strokeStyle = '#0b1f22'; c.lineWidth = 5; c.strokeRect(M.x, M.y, M.w, M.h); c.strokeStyle = '#d9b978'; c.lineWidth = 2; c.strokeRect(M.x - 1.5, M.y - 1.5, M.w + 3, M.h + 3);
    [['60°N', 146.5], ['0°', 440.5], ['60°S', 728.5]].forEach(([s, y]) => { const yy = y / K + OY; e_txt(c, s, 51, yy + 8, '#e6d9b8', FS, 'right', 48); });
    c.save(); c.translate(0, OY); 
    const q = SEA[m]; c.fillStyle = `rgb(${q[0]},${q[1]},${q[2]})`; e_rr(c, ...IND, 5); c.fill();
    PL[E ? 'en' : 'zh'].forEach(([S, x, y, pad]) => chip(c, S, x, y, WHT, 1, null, pad)); c.restore();
    /* 左上角：目前看的是哪一張（北極海，底下沒有資料點） */
    const nm = { all: tr('綜合圖', 'Combined map'), quake: tr('聚焦：地震', 'Earthquakes'), volc: tr('聚焦：火山', 'Volcanoes'), bound: tr('聚焦：板塊交界', 'Boundaries') }[m];
    chip(c, [nm], M.x + 8 + wide(c, [nm]) / 2 + 4, M.y + 5, KCOL[m], 1, KCOL[m]);
    const say = { all: tr('藍點（地震）、紅點（火山）和橘線（板塊交界）常常出現在同一個地方', 'Quakes, volcanoes and plate boundaries often share the same places'),
      quake: tr('地震不是到處都有：集中在板塊交界附近，排成細長的帶狀', 'Earthquakes gather near plate boundaries, in long, narrow belts'),
      volc: tr('火山也排成帶狀，常和地震在一起；最明顯的是環太平洋火山帶', 'Volcanoes form belts too; the clearest is the Pacific Ring of Fire'),
      bound: tr('交界線和地震、火山的帶子高度重疊；交界也會在海洋正中央（中洋脊）', 'Boundaries match both belts; some run mid-ocean (ridges)') }[m];
    e_txt(c, say, EV.W / 2, PY + 24, KCOL[m], FS, 'center', 936);
    /* 圖例 */
    const it = [['quake', tr('地震', 'Quake')], ['volc', tr('火山', 'Volcano')], ['bound', tr('板塊交界', 'Boundary')]], ex = tr('黃光＝標示位置', 'yellow = pointer') + (m === 'all' ? '' : tr('　暗色＝淡化', '   dim = faded'));
    const au = EVS.auto ? tr(`▶ 自動示範 ${EV.ORDER.indexOf(m) + 1}/4`, `▶ Auto ${EV.ORDER.indexOf(m) + 1}/4`) : '', gap = 24, sym = 24;
    const W = (au ? e_w(c, au, FS) + gap : 0) + it.reduce((s, q) => s + sym + e_w(c, q[1], FS) + gap, 0) + e_w(c, ex, FS); let x = (EV.W - W) / 2; const yy = PY + 52, ym = yy - 8; ST.legendW = W;
    if (au) { e_txt(c, au, x, yy, YEL, FS); x += e_w(c, au, FS) + gap; }
    it.forEach(([k, s]) => {
      const on = m === 'all' || m === k; c.globalAlpha = on || k === 'bound' ? 1 : 0.55;
      if (k === 'bound') { c.lineCap = 'round'; e_ln(c, x + 2, ym, x + 17, ym, EV.COL.bound, 5); } else { c.fillStyle = EV.COL[k]; c.beginPath(); c.arc(x + 9, ym, 7, 0, 7); c.fill(); c.strokeStyle = WHT; c.lineWidth = 1.8; c.stroke(); }
      e_txt(c, s, x + sym, yy, on ? WHT : '#c3d0ca', FS); c.globalAlpha = 1; x += sym + e_w(c, s, FS) + gap;
    });
    e_txt(c, ex, x, yy, '#d8e2dd', FS); chKey = key; return CH;
  }

  /* ══════════ 會動的標示（位置、路線、速度同原檔） ══════════ */
  function arrow(c, x1, y1, x2, y2, a) { c.save(); c.globalAlpha = a; c.lineCap = 'round'; e_ln(c, x1, y1, x2, y2, 'rgba(14,36,42,0.85)', 6); e_arrow(c, x1, y1, x2, y2, YEL, 3, 11); c.restore(); }
  const tag = (c, S, x, y, a) => chip(c, S, x, y, YEL, a, 'rgba(255,224,102,0.6)');
  function pulse(c, x, y, t, a) { c.save(); c.globalAlpha = a * 0.7; c.strokeStyle = '#17323a'; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 6, 0, 7); c.stroke(); c.restore(); evPulse(c, x, y, t, a); }
  function marks(c, m, t, a, b) {
    const E = en(), R = tr('環太平洋', 'Pacific');
    if (m === 'quake') { evComet(c, EV.EUR_L, t, 70, a); evComet(c, EV.EUR_R, t, 70, a, 60); }
    if (m === 'bound') evComet(c, EV.MAR, t, 120, a);
    if (b < 0.01) return;
    if (m !== 'bound') { const S = E ? ['Pacific', 'Ring', 'of Fire'] : m === 'quake' ? ['環太平洋', '地震帶'] : m === 'volc' ? ['環太平洋', '火山帶'] : ['環太平洋', '火山', '地震帶']; tag(c, S, E ? 461 : 466, S.length > 2 ? (E ? 310 : 318) : 328, b); }
    if (m === 'all' || m === 'volc') { pulse(c, EV.TW[0], EV.TW[1], t, b); arrow(c, E ? 240 : 224, 145, 252, 182, b); tag(c, [tr('臺灣', 'Taiwan')], E ? 238 : 221, E ? 119 : 114, b); }
    if (m === 'quake') { pulse(c, 190, 180, t, b); arrow(c, 150, E ? 126 : 133, 184, 171, b); tag(c, E ? ['Eurasian', 'belt'] : ['歐亞', '地震帶'], E ? 115 : 119, E ? 68 : 76, b); }
    if (m === 'bound') { pulse(c, 742, 285, t, b); arrow(c, E ? 780 : 800, E ? 312 : 285, 755, E ? 293 : 285, b); tag(c, E ? ['Mid-Atlantic', 'Ridge'] : ['大西洋', '中洋脊'], 840, E ? 312 : 257, b); }
  }

  function step(dt) {   /* 與原檔 evDraw 相同的計時 */
    if (EVS.auto) { EVS.hold += dt; if (EVS.hold >= EV.HOLD) { EVS.hold = 0; evSet(EV.ORDER[(EV.ORDER.indexOf(EVS.mode) + 1) % 4]); evUI(); } }
    EVS.p = Math.min(1, EVS.p + dt / EV.FADE);
  }
  function draw(c, t) {
    const e = kEase(EVS.p), M = EVS.mode, F = EVS.from, X = chrome(M), fade = F !== M && e < 1, nb = ST.boxes.length;
    c.setTransform(1, 0, 0, 1, 0, 0); if (fade) c.drawImage(BASE[F], 0, -UP); c.globalAlpha = fade ? e : 1; c.drawImage(BASE[M], 0, -UP); c.globalAlpha = 1;
    c.setTransform(K, 0, 0, K, 0, -UP); c.save(); c.beginPath(); c.rect(MAP.x, MAP.y - OY, MAP.w, MAP.h); c.clip();
    const ra = fade ? (F !== 'bound' ? 1 - e : 0) + (M !== 'bound' ? e : 0) : M !== 'bound' ? 1 : 0; if (ra > 0.01) evComet(c, EV.RING, t, 150, Math.min(1, ra)); c.restore();
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(X, 0, 0); c.setTransform(K, 0, 0, K, 0, -UP);
    if (fade) marks(c, F, t, 1 - e, Math.max(0, 1 - 2 * e)); marks(c, M, t, fade ? e : 1, fade ? Math.max(0, 2 * e - 1) : 1); ST.live = ST.boxes.splice(nb);
    c.setTransform(K, 0, 0, K, 0, 0); if (EVS.auto) { c.fillStyle = YEL; c.fillRect(0, PY - 1.5, EV.W * clamp(EVS.hold / EV.HOLD, 0, 1), 3); }
  }

  /* ══════════ 接上原檔（v5Canvas 每格讀全域的 evDraw）══════════ */
  const old = window.evDraw, ST = window.EV2 = { stat: 'wait', err: null, boxes: [], live: [], BASE, PL, OY, K }; let gen = null;
  const size = (c, w, h) => { if (c.canvas.width !== w) { c.canvas.width = w; c.canvas.height = h; } };
  const fail = e => { ST.err = e; ST.stat = 'old'; gen = null; if (window.console) console.warn('[ev 重畫] 改用舊畫法', e); };
  window.evDraw = function (c, t, dt) {
    if (!ST.err && ST.stat !== 'new') {
      evLoad();
      if (evOk('all')) try { gen = gen || build(EVS.img.all); const q = performance.now(); let r; do r = gen.next(); while (!r.done && performance.now() - q < 12); if (r.done) { ST.stat = 'new'; gen = null; } } catch (e) { fail(e); }
    }
    if (ST.err || ST.stat !== 'new') return old(c, t, dt);
    step(dt); size(c, IW, IH); c.save();
    try { draw(c, t); c.restore(); } catch (e) { fail(e); size(c, EV.W, EV.H); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.drawImage(kBackground(EV.W, EV.H, EV.H), 0, 0); old(c, t, 0); }
  };
})();
