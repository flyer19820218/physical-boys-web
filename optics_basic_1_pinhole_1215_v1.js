/* ==================================================================
   optics_basic_1_pinhole_1215_v1.js ｜ 光學一 分頁 2「小孔怎麼讓像上下顛倒？」
   5 步：1 光過小孔　2 上下顛倒　3 孔數與孔大小　4 像有多大　5 移動針孔
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA）→ AnimBar（anim_progress_bar）→ 本檔
   註冊：W5.register('ob1_pinhole', { canvas:'cvs-ob1_pinhole', ... })；步驟鈕 btn-ob1_pinhole-1～5
   ------------------------------------------------------------------
   側視圖（光軸水平，y＝CY），物體、針孔板、屏幕都直立：
     物體＝直立箭頭（上黃下白），中心在光軸上，物體上一點離光軸 Y（上負下正）；
     針孔板在 x＝PX，孔中心離光軸 c、半寬 a；屏幕面在 x＝SCX。
   物理（精確，不目測）：物點 (OBX, CY＋Y) 經孔上一點 (PX, CY＋c) 直線到屏幕：
     m＝(SCX−PX)/(PX−OBX)＝像距÷物距，屏幕上 y＝CY＋c·(1＋m) − m·Y
     → 像＝物體上下翻轉、縮放 m 倍（像高 ÷ 物高 ＝ 像距 ÷ 物距）。
   屏幕亮度：屏幕上一點透過孔看回物體，看得到的物體長度 ÷ 物高（孔越大看得越多 → 越亮）；
   大孔的像＝孔裡每一點各成一個倒立像，全部疊在一起（變亮、變模糊），光錐邊線＝物點到孔上下緣的直線。
   第 4、5 步：比例尺 11 px＝1 cm，物高 8 cm（88 px）；距離、高度都用同一個比例尺。
     第 4 步：物距 10 cm，屏幕停在像距 10、20、30 cm → 像高 8、16、24 cm（88、176、264 px）。
     第 5 步：物體到屏幕 30 cm 不動，針孔停在物距 15、10、20 cm → 像高 8、16、4 cm。
   顏色語意：光（光線）＝黃；像（像高、像距、「倒立實像」）＝綠；物（物高、物距）＝白；說明＝淡灰。
     青、珊瑚是影子動畫的本影／半影語意，本檔不用。不畫人、不畫手。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));
  const win = (u, a, b, f) => { f = f || 0.4; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };
  const lineY = (x0, y0, x1, y1, x) => y0 + (y1 - y0) * (x - x0) / (x1 - x0);

  /* ── 時間 ── */
  const STEPS = [10, 11.5, 16, 14, 14.5];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const STARTS = OFF.slice(0, -1), TOTAL = OFF[OFF.length - 1];

  /* ── 顏色語意 ── */
  const C_RAY = COL.yellow, C_IMG = COL.green, C_OBJ = COL.white, C_DIM = COL.dim;
  const PTCOL = [COL.yellow, COL.green, COL.white];        /* 物體頂端、中間、底端三個代表點 */

  /* ── 版面（第 1～3 步） ── */
  const CY = 270, OBX = 150, PX = 380, SCX = 570, SCW = 14, OH = 60;
  const SY0 = 96, SY1 = 444, PY0 = 96, PY1 = 444;          /* 屏幕、針孔板上下緣 */
  const HR = 5, HB = 24, HOFF = 62;                         /* 小孔半寬、大孔半寬、第 2、3 個孔離光軸 */
  const IMX = SCX - 9;                                      /* 像（貼在屏幕前面）的 x */
  const ZX = 600;                                           /* 屏幕右側文字欄 */
  const TOP_Y = 56, BOT_Y = 508, NAME_Y = 470;

  /* ── 版面（第 4、5 步）：11 px＝1 cm ── */
  const K4 = { OBX: 100, CY: 262, OH: 44, PXCM: 11, SY0: 122, SY1: 402, PY0: 152, PY1: 372, HA: 4,
    DIM_Y: 424, PILL_Y: 454, NAME_Y: 496 };
  const PAN = { x0: 630, x1: 948, y0: 104 };                /* 右側公式卡 */

  const isEn = () => L('zh', 'en') === 'en';

  /* ═══════════ 幾何 ═══════════ */
  const mOf = g => (g.SCX - g.PX) / (g.PX - g.OBX);
  const imgY = (g, Y, cc) => g.CY + cc * (1 + mOf(g)) - mOf(g) * Y;      /* 物點 Y 經孔中心 c 打到屏幕的 y */
  const GAIN = 2;
  /* 屏幕上 y 這一點的亮度：透過每個孔看回物體，看得到的物體長度 ÷ 物高 */
  function lit(g, y) {
    const K = (g.SCX - g.OBX) / (g.SCX - g.PX);
    let v = 0;
    g.holes.forEach(h => {
      if (h.a <= 0.05) return;
      const y0 = y + (g.CY + h.c - h.a - y) * K, y1 = y + (g.CY + h.c + h.a - y) * K;
      const lo = Math.max(Math.min(y0, y1), g.CY - g.OH), hi = Math.min(Math.max(y0, y1), g.CY + g.OH);
      if (hi > lo) v += (hi - lo) / (2 * g.OH);
    });
    return clamp01(v * GAIN);
  }

  /* ═══════════ 物件 ═══════════ */
  /* 直立箭頭（側視）：k＝1 是物體；k＝−m 是倒立的像（上下翻轉、縮放 m 倍） */
  function fig(c, x, cy, h, k, a) {
    if (a <= 0.02 || Math.abs(k) < 0.01) return;
    const ak = Math.abs(k), sx = Math.max(0.6, Math.min(1, ak)), hh = 0.42 * h * Math.min(1, 1 / ak) * Math.max(1, ak / 1.6), hw = 0.32 * h, sw = Math.max(4, 0.09 * h);
    c.save(); c.globalAlpha *= a; c.translate(x, cy); c.scale(sx, k);                /* 寬度是圖示粗細，不跟著放大；高度精確＝h·|k| */
    c.fillStyle = COL.white;
    c.fillRect(-sw, -h + hh - 1, 2 * sw, 2 * h - hh + 1);                 /* 白色桿子 */
    c.fillRect(-0.2 * h, h - 0.07 * h, 0.4 * h, 0.07 * h);                /* 底座 */
    c.beginPath(); c.moveTo(0, -h); c.lineTo(hw, -h + hh); c.lineTo(-hw, -h + hh); c.closePath();
    c.fillStyle = COL.yellow; c.fill();                                   /* 黃色箭頭 */
    c.restore();
  }
  function dot(c, x, y, col, a, r) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a; c.beginPath(); c.arc(x, y, r || 6, 0, TAU); c.fillStyle = col; c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(13,32,26,0.85)'; c.stroke(); c.restore();
  }
  /* 物體：箭頭＋三個代表點＋一點點光暈（物體被照亮、向四面八方發光） */
  function object(c, g, a, withDots) {
    W5.glow(c, g.OBX, g.CY, g.OH * 1.5, COL.yellow, 0.12 * a);
    fig(c, g.OBX, g.CY, g.OH, 1, a);
    if (withDots) [-g.OH, 0, g.OH].forEach((Y, i) => dot(c, g.OBX, g.CY + Y, PTCOL[i], a));
  }
  /* 針孔板：一塊板，孔的地方是空的；holes＝[{c, a}] */
  function plate(c, x, y0, y1, holes, a) {
    if (a <= 0.02) return;
    const hs = holes.filter(h => h.a > 0.3).slice().sort((p, q) => p.c - q.c);
    const segs = []; let top = y0;
    hs.forEach(h => { segs.push([top, CY0(h) - h.a]); top = CY0(h) + h.a; });
    segs.push([top, y1]);
    c.save(); c.globalAlpha *= a;
    segs.forEach(s => {
      if (s[1] - s[0] < 1) return;
      W5.rr(c, x - 5, s[0], 10, s[1] - s[0], 3); c.fillStyle = '#8ea39a'; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#f6f3ea'; c.stroke();
    });
    c.restore();
    function CY0(h) { return h.cy + h.c; }
  }
  const H = (cy, cc, a) => ({ cy, c: cc, a });                /* 孔：cy 光軸、c 孔中心離光軸、a 半寬 */
  /* 屏幕：亮度用 lit() 算；al＝光打上去的程度 */
  function screen(c, g, x, y0, y1, al, a) {
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    for (let y = y0; y < y1; y += 2) {
      const v = al > 0.01 ? lit(g, y + 1) * al : 0;
      c.fillStyle = W5.mix('#22332d', '#fff2b8', v); c.fillRect(x, y, SCW, 2);
    }
    W5.rr(c, x, y0, SCW, y1 - y0, 3); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.6)'; c.stroke();
    c.restore();
  }
  /* 虛線屏幕（第 4 步留下來的舊位置） */
  function ghostScreen(c, x, y0, y1, a) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      c.save(); c.setLineDash([6, 6]); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.55)';
      W5.rr(c, x, y0, SCW, y1 - y0, 3); c.stroke(); c.restore();
    });
  }
  /* 虛線輪廓的倒立像（第 5 步留下來的舊像） */
  function ghostFig(c, x, cy, h, k, a) {
    if (a <= 0.02) return;
    const ak = Math.abs(k), sx = Math.max(0.6, Math.min(1, ak)), hh = 0.42 * h * Math.min(1, 1 / ak) * Math.max(1, ak / 1.6), hw = 0.32 * h;
    c.save(); c.globalAlpha *= a; c.translate(x, cy); c.scale(sx, k);
    c.setLineDash([5 / ak, 5 / ak]); c.lineWidth = 2.5 / ak; c.strokeStyle = C_IMG;
    c.beginPath(); c.moveTo(0, -h); c.lineTo(hw, -h + hh); c.lineTo(-hw, -h + hh); c.closePath(); c.stroke();
    c.beginPath(); c.moveTo(0, -h + hh); c.lineTo(0, h); c.moveTo(-0.2 * h, h); c.lineTo(0.2 * h, h); c.stroke();
    c.restore();
  }
  /* 屏幕上的像：孔裡每一點各成一個倒立像；大孔時很多個疊在一起（變亮、變模糊） */
  function image(c, g, hole, a, x) {
    if (a <= 0.02 || hole.a <= 0.05) return;
    const m = mOf(g), big = hole.a > HR + 0.05;
    const N = big ? 9 : 1, B = big ? 1 + 1.6 * seg(hole.a, HR, HB) : 1;           /* 9 個錯開的倒立像疊在一起，總亮度隨孔變大而增加 */
    W5.glow(c, x, g.CY + hole.c * (1 + m), g.OH * m * 1.5 + hole.a, COL.yellow, 0.16 * B * a);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) {
      const d = N === 1 ? 0 : lerp(-hole.a, hole.a, i / (N - 1));
      fig(c, x, g.CY + (hole.c + d) * (1 + m), g.OH, -m, a * Math.min(1, B / N));
    }
    c.restore();
  }
  function imageDots(c, g, cc, x, a) { [-g.OH, 0, g.OH].forEach((Y, i) => dot(c, x, imgY(g, Y, cc), PTCOL[i], a, 5)); }

  /* 光線（直線＋行進方向的小箭頭） */
  function ray(c, x0, y0, x1, y1, col, a, lw, arrowAt) {
    if (a <= 0.02) return;
    const len = Math.hypot(x1 - x0, y1 - y0); if (len < 1) return;
    c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    const at = arrowAt == null ? 120 : arrowAt;
    if (len > at + 12) {
      const ux = (x1 - x0) / len, uy = (y1 - y0) / len, hx = x0 + ux * at, hy = y0 + uy * at, s = 9;
      c.beginPath(); c.moveTo(hx + ux * s, hy + uy * s);
      c.lineTo(hx - ux * s * 0.6 - uy * s * 0.7, hy - uy * s * 0.6 + ux * s * 0.7);
      c.lineTo(hx - ux * s * 0.6 + uy * s * 0.7, hy - uy * s * 0.6 - ux * s * 0.7);
      c.closePath(); c.fill();
    }
    c.restore();
  }
  /* 物點經孔中心 c 到屏幕的光線，畫到 f（0..1）為止 */
  function thru(c, g, Y, cc, f, a, lw, arrowFrac) {
    if (f <= 0) return;
    const x0 = g.OBX, y0 = g.CY + Y, ye = imgY(g, Y, cc), len = Math.hypot(g.SCX - x0, ye - y0);
    ray(c, x0, y0, lerp(x0, g.SCX, f), lerp(y0, ye, f), C_RAY, a, lw, len * (arrowFrac == null ? 0.3 : arrowFrac));
  }
  /* 大孔的光錐：物點到孔上下緣兩條直線，中間淡淡填滿 */
  function cone(c, g, Y, hole, a) {
    if (a <= 0.02) return;
    const x0 = g.OBX, y0 = g.CY + Y, yt = g.CY + hole.c - hole.a, yb = g.CY + hole.c + hole.a;
    const et = lineY(x0, y0, g.PX, yt, g.SCX), eb = lineY(x0, y0, g.PX, yb, g.SCX);
    c.save(); c.globalAlpha *= a;
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(g.PX, yt); c.lineTo(g.SCX, et); c.lineTo(g.SCX, eb); c.lineTo(g.PX, yb); c.closePath();
    c.fillStyle = W5.rgba(C_RAY, 0.12); c.fill(); c.restore();
    ray(c, x0, y0, g.SCX, et, C_RAY, a * 0.8, 1.8, 1e9);
    ray(c, x0, y0, g.SCX, eb, C_RAY, a * 0.8, 1.8, 1e9);
  }
  /* 屏幕右側的括號（標出一段範圍） */
  function brace(c, x, y0, y1, col, a) {
    if (a <= 0.02 || y1 - y0 < 4) return;
    c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - 7, y0 + 2); c.lineTo(x, y0 + 2); c.lineTo(x, y1 - 2); c.lineTo(x - 7, y1 - 2); c.stroke(); c.restore();
  }
  /* 雙向距離箭頭（線） */
  function dimArrow(c, x0, x1, y, col, a) {
    if (a <= 0.02 || x1 - x0 < 4) return;
    M3.withA(c, a, () => {
      if (x1 - x0 > 30) { W5.arrow(c, (x0 + x1) / 2, y, x1, y, col, 2.5, 11); W5.arrow(c, (x0 + x1) / 2, y, x0, y, col, 2.5, 11); }
      c.save(); c.strokeStyle = col; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x0, y - 9); c.lineTo(x0, y + 9); c.moveTo(x1, y - 9); c.lineTo(x1, y + 9); c.stroke(); c.restore();
    });
  }
  /* 名稱列 */
  function names(c, a, y, list) { list.forEach(n => T(c, a * (n[3] == null ? 1 : n[3]), n[0], n[1], y, n[2] || C_DIM, 22)); }

  /* 多色字卡（關鍵名詞上色）：segs＝[[字, 顏色], ...]（與影子動畫同款） */
  function rich(c, a, segs, x, y, border, size, glow) {
    if (a <= 0.02) return null;
    size = size || 24;
    c.save(); c.globalAlpha *= a; c.font = W5.font(size);
    const ws = segs.map(s => c.measureText(s[0]).width), tw = ws.reduce((p, q) => p + q, 0);
    const w = tw + 28, h = size + 16, x0 = x - w / 2;
    if (glow !== false) W5.glow(c, x, y, 200, border, 0.10);
    c.fillStyle = 'rgba(11,26,21,0.90)'; W5.rr(c, x0, y - h / 2, w, h, h / 2); c.fill();
    c.lineWidth = 2; c.strokeStyle = border; c.stroke();
    c.textAlign = 'left'; c.textBaseline = 'middle';
    let xx = x - tw / 2;
    segs.forEach((s, i) => { c.fillStyle = s[1]; c.fillText(s[0], xx, y); xx += ws[i]; });
    c.restore();
    if (W5.debug) W5.boxes.push({ str: segs.map(s => s[0]).join(''), x0, y0: y - h / 2, x1: x0 + w, y1: y + h / 2, size });
    return { x: x0, y: y - h / 2, w, h };
  }
  /* 多色一行字（不加底板，左對齊）：回傳總寬 */
  function line(c, a, segs, x, y, size) {
    if (a <= 0.02) return 0;
    let xx = x;
    segs.forEach(s => { xx += T(c, a, s[0], xx, y, s[1], size || 22, 'left', s[2]); });
    return xx - x;
  }
  const top = (c, a, zh, en) => P(c, a, L(zh, en), 480, TOP_Y, COL.white, 24);

  /* ═══════════ 分式（上下分數樣式） ═══════════ */
  /* items：{f:1, n, d, cn, cd, mono} 分式；{t, col, mono} 一般字 */
  const FGAP = 12;
  function itemW(c, it, size) {
    c.font = W5.font(size, it.mono);
    return it.f ? Math.max(c.measureText(it.n).width, c.measureText(it.d).width) + 14 : c.measureText(it.t).width;
  }
  function exprW(c, items, size) {
    c.save(); const w = items.reduce((s, it) => s + itemW(c, it, size), 0) + FGAP * (items.length - 1); c.restore(); return w;
  }
  const fracOff = size => size * 0.5 + 7;                    /* 分子、分母中心離分數線的距離 */
  function expr(c, a, items, x, y, size, align) {
    if (a <= 0.02) return 0;
    c.save(); c.globalAlpha *= a;
    const ws = items.map(it => itemW(c, it, size)), tot = ws.reduce((s, w) => s + w, 0) + FGAP * (items.length - 1);
    let xx = align === 'left' ? x : x - tot / 2;
    const x0 = xx, off = fracOff(size);
    c.textAlign = 'center'; c.textBaseline = 'middle';
    items.forEach((it, i) => {
      const w = ws[i], cx = xx + w / 2;
      c.font = W5.font(size, it.mono);
      if (it.f) {
        c.fillStyle = it.cn || COL.white; c.fillText(it.n, cx, y - off);
        c.fillStyle = it.cd || COL.white; c.fillText(it.d, cx, y + off);
        c.strokeStyle = COL.white; c.lineWidth = 2.5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(xx + 2, y); c.lineTo(xx + w - 2, y); c.stroke();
      } else { c.fillStyle = it.col || COL.white; c.fillText(it.t, cx, y); }
      xx += w + FGAP;
    });
    c.restore();
    if (W5.debug) {
      const h = items.some(it => it.f) ? off + size * 0.6 : size * 0.6;
      W5.boxes.push({ str: items.map(it => it.f ? it.n + '/' + it.d : it.t).join(' '), x0, y0: y - h, x1: x0 + tot, y1: y + h, size });
    }
    return tot;
  }
  const fracH = size => 2 * (fracOff(size) + size * 0.6);   /* 一個分式的總高 */
  function card(c, a, x0, y0, x1, y1, border) {
    if (a <= 0.02) return;
    M3.withA(c, a, () => {
      W5.rr(c, x0, y0, x1 - x0, y1 - y0, 14); c.fillStyle = 'rgba(11,26,21,0.92)'; c.fill();
      c.lineWidth = 2; c.strokeStyle = border || COL.yellow; c.stroke();
    });
  }
  /* 文字公式：像高/物高 ＝ 像距/物距（放不下一行就拆兩行：第二行是「＝ 像距/物距」） */
  const F_LEFT = () => ({ f: 1, n: L('像高', 'image height'), d: L('物高', 'object height'), cn: C_IMG, cd: C_OBJ });
  const F_RIGHT = () => ({ f: 1, n: L('像距', 'image distance'), d: L('物距', 'object distance'), cn: C_IMG, cd: C_OBJ });
  const EQ = () => ({ t: '=', col: COL.white, mono: true });
  /* 代入：像高/物高 ＝ 像距/物距 ＝ k */
  const subst = (hi, ho, q, p, k) => [
    { f: 1, n: String(hi), d: String(ho), cn: C_IMG, cd: C_OBJ, mono: true }, EQ(),
    { f: 1, n: String(q), d: String(p), cn: C_IMG, cd: C_OBJ, mono: true }, EQ(),
    { t: String(k), col: COL.yellow, mono: true }];

  /* ═══════════ 第 1～3 步的共同幾何 ═══════════ */
  const G = holes => ({ OBX, PX, SCX, CY, OH, holes });
  const TARGETS = [116, 160, 204, 248, 292, 336, 380, 424];       /* 第 1 步：被針孔板擋住的光線瞄準板上這些點 */
  const NAMES13 = () => [[L('物體', 'Object'), OBX], [L('針孔', 'Pinhole'), PX], [L('屏幕', 'Screen'), SCX + SCW / 2]];

  /* ═══════════ 第 1 步：光穿過小孔 ═══════════ */
  function step1(c, s) {
    const u = s.u, holes = [H(CY, 0, HR)], g = G(holes);
    const aImg = fin(s, 1, 6.6, 0.8);
    [-OH, 0, OH].forEach((Y, i) => {
      const t0 = 0.8 + i * 1.4, D = (u - t0) * 320, yo = CY + Y;
      if (D <= 0) return;
      TARGETS.forEach(ty => {                                   /* 打到板子的光線：停在板前、淡掉 */
        const x1 = PX - 5, y1 = lineY(OBX, yo, PX, ty, x1), len = Math.hypot(x1 - OBX, y1 - yo), f = clamp01(D / len);
        const af = f < 1 ? 0.85 : lerp(0.85, 0.2, seg(D - len, 0, 260));
        ray(c, OBX, yo, lerp(OBX, x1, f), lerp(yo, y1, f), C_RAY, af, 2, 1e9);
        if (f >= 1) W5.glow(c, x1, y1, 14, COL.white, 0.7 * (1 - seg(D - len, 0, 200)));
      });
      const ye = imgY(g, Y, 0), len = Math.hypot(SCX - OBX, ye - yo), f = clamp01(D / len);
      thru(c, g, Y, 0, f, 1, 3);                                /* 穿過小孔的那一條 */
      if (f >= 1) { W5.glow(c, SCX, ye, 22, PTCOL[i], 0.8); }
    });
    plate(c, PX, PY0, PY1, holes, 1);
    screen(c, g, SCX, SY0, SY1, aImg, 1);
    image(c, g, holes[0], aImg, IMX);
    [-OH, 0, OH].forEach((Y, i) => { if (u > 0.8 + i * 1.4 + Math.hypot(SCX - OBX, imgY(g, Y, 0) - CY - Y) / 320) dot(c, IMX, imgY(g, Y, 0), PTCOL[i], 1, 5); });
    object(c, g, 1, true);
    names(c, fin(s, 1, 0.2, 0.5), NAME_Y, NAMES13());
    top(c, fin(s, 1, 0.2, 0.5), '物體上每一點，都向四面八方發光', 'Every point on the object sends light everywhere');
    rich(c, fin(s, 1, 7.4, 0.6), [[L('每一點只有', 'From each point, only '), COL.white], [L('一條光線', 'one ray'), C_RAY],
      [L('穿過小孔，打到屏幕上', ' gets through the hole'), COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 2 步：為什麼上下顛倒 ═══════════ */
  /* 正面看的箭頭＋旗子（旗子在右邊）；rot＝π 就是轉半圈（上下、左右都相反） */
  function frontFig(c, cx, cy, h, rot, a) {
    if (a <= 0.02) return;
    const hh = 0.42 * h, hw = 0.3 * h, sw = 0.07 * h;
    c.save(); c.globalAlpha *= a; c.translate(cx, cy); c.rotate(rot);
    c.fillStyle = COL.white; c.fillRect(-sw, -h + hh - 1, 2 * sw, 2 * h - hh + 1);
    c.fillRect(-0.2 * h, h - 0.07 * h, 0.4 * h, 0.07 * h);
    c.beginPath(); c.moveTo(sw, -0.42 * h); c.lineTo(sw + 0.5 * h, -0.24 * h); c.lineTo(sw, -0.06 * h); c.closePath();
    c.fillStyle = COL.green; c.fill();
    c.beginPath(); c.moveTo(0, -h); c.lineTo(hw, -h + hh); c.lineTo(-hw, -h + hh); c.closePath(); c.fillStyle = COL.yellow; c.fill();
    c.restore();
  }
  const INS = { y0: 120, y1: 248, A: [600, 750], B: [800, 950], fy: 200, fh: 38 };
  function insets(c, a, m) {
    if (a <= 0.02) return;
    T(c, a, L('從同一邊正面看', 'Front view, same side'), (INS.A[0] + INS.B[1]) / 2, 100, C_DIM, 22);
    [[INS.A, L('物體', 'Object'), C_OBJ, 0, 1], [INS.B, L('像', 'Image'), C_IMG, Math.PI, m]].forEach(b => {
      M3.withA(c, a, () => {
        W5.rr(c, b[0][0], INS.y0, b[0][1] - b[0][0], INS.y1 - INS.y0, 12);
        c.fillStyle = 'rgba(11,26,21,0.92)'; c.fill(); c.lineWidth = 2; c.strokeStyle = b[2]; c.stroke();
      });
      T(c, a, b[1], (b[0][0] + b[0][1]) / 2, INS.y0 + 24, b[2], 22);
      if (b[3]) W5.glow(c, (b[0][0] + b[0][1]) / 2, INS.fy, 60, COL.yellow, 0.18 * a);
      frontFig(c, (b[0][0] + b[0][1]) / 2, INS.fy, INS.fh * b[4], b[3], a);
    });
    M3.withA(c, a, () => W5.arrow(c, INS.A[1] + 8, INS.fy, INS.B[0] - 8, INS.fy, C_DIM, 3, 11));
  }
  function step2(c, s) {
    const u = s.u, holes = [H(CY, 0, HR)], g = G(holes), m = mOf(g);
    const hlA = win(u, 0.6, 3.6), hlB = win(u, 3.6, 6.4), aAll = fin(s, 2, 6.2, 0.5);
    [-OH, 0, OH].forEach((Y, i) => {
      const hl = i === 0 ? hlA : i === 2 ? hlB : 0;
      thru(c, g, Y, 0, 1, Math.max(0.35 + 0.55 * aAll, hl), 2.5 + 2 * hl);
    });
    /* 亮點沿著被強調的光線走：物點 → 小孔 → 屏幕 */
    [[0, 0.8, hlA], [2, 3.8, hlB]].forEach(r => {
      const Y = [-OH, 0, OH][r[0]], f = ease(seg(u, r[1], r[1] + 1.6));
      if (r[2] <= 0.02 || f <= 0 || f >= 1) return;
      const x = lerp(OBX, SCX, f), y = lerp(CY + Y, imgY(g, Y, 0), f);
      W5.glow(c, x, y, 22, COL.white, 0.9 * r[2]); dot(c, x, y, PTCOL[r[0]], r[2], 6);
    });
    plate(c, PX, PY0, PY1, holes, 1);
    screen(c, g, SCX, SY0, SY1, 1, 1);
    image(c, g, holes[0], 1, IMX);
    imageDots(c, g, 0, IMX, 1);
    object(c, g, 1, true);
    names(c, 1, NAME_Y, NAMES13());
    /* 倒立實像：屏幕右側括號標出像的範圍 */
    const aL = fin(s, 2, 6.4, 0.5);
    brace(c, SCX + SCW + 9, imgY(g, OH, 0), imgY(g, -OH, 0), C_IMG, aL);
    T(c, aL, L('倒立實像', 'Inverted real image'), ZX + 8, CY - 2, C_IMG, 26, 'left');
    T(c, fin(s, 2, 6.9, 0.5), L('光真的聚在屏幕上', 'Light really gathers here'), ZX + 8, CY + 32, C_DIM, 22, 'left');
    insets(c, fin(s, 2, 7.6, 0.6), m);
    top(c, 0.3 + 0.7 * s.k, '小孔怎麼讓像上下顛倒？', 'How does a small hole flip the image?');
    rich(c, win(u, 0.8, 3.6), isEn()
      ? [['Light from the ', COL.white], ['top', COL.yellow], [' goes down through the hole', COL.white]]
      : [['頂端', COL.yellow], ['的光穿過小孔往下走，落在屏幕', COL.white], ['下方', COL.yellow]], 480, BOT_Y, COL.yellow, 24, false);
    rich(c, win(u, 3.8, 6.4), isEn()
      ? [['Light from the ', COL.white], ['bottom', COL.yellow], [' goes up through the hole', COL.white]]
      : [['底端', COL.yellow], ['的光穿過小孔往上走，落在屏幕', COL.white], ['上方', COL.yellow]], 480, BOT_Y, COL.yellow, 24, false);
    rich(c, fin(s, 2, 8.6, 0.6), isEn()
      ? [['Rays cross at the hole: ', COL.white], ['upside down', COL.yellow], [' and ', COL.white], ['left-right flipped', COL.yellow]]
      : [['光線在小孔交叉：', COL.white], ['上下顛倒', COL.yellow], ['，', COL.white], ['左右也相反', COL.yellow]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3 步：孔的數量與大小 ═══════════ */
  function step3(c, s) {
    const u = s.u;
    const close = 1 - ease(seg(u, 9.2, 9.8));
    const aA = lerp(HR, HB, ease(seg(u, 10.0, 12.4)));
    const aB = HR * ease(seg(u, 2.4, 3.0)) * close, aC = HR * ease(seg(u, 5.8, 6.4)) * close;
    const hA = H(CY, 0, aA), hB = H(CY, -HOFF, aB), hC = H(CY, HOFF, aC);
    const holes = [hA, hB, hC], g = G(holes);
    const aSingle = 1 - ease(seg(u, 10.0, 10.8)), aCone = ease(seg(u, 10.0, 10.8));
    const fB = ease(seg(u, 3.0, 4.2)), fC = ease(seg(u, 6.4, 7.6));
    [-OH, 0, OH].forEach(Y => {
      thru(c, g, Y, 0, 1, 0.85 * aSingle, 2.2);
      thru(c, g, Y, -HOFF, fB, 0.85 * close, 2.2, 1e9);
      thru(c, g, Y, HOFF, fC, 0.85 * close, 2.2, 1e9);
      cone(c, g, Y, hA, aCone);
    });
    plate(c, PX, PY0, PY1, holes, 1);
    screen(c, g, SCX, SY0, SY1, 1, 1);
    image(c, g, hA, 1, IMX);
    image(c, g, hB, fin(s, 3, 4.0, 0.5) * close, IMX);
    image(c, g, hC, fin(s, 3, 7.4, 0.5) * close, IMX);
    object(c, g, 1, true);
    names(c, 1, NAME_Y, NAMES13());
    /* 右側紀錄：現在這一列黃色，之前的淡灰 */
    const ROWS = [
      [0.6, 2.4, L('1 個孔 → 1 個像', '1 hole → 1 image')],
      [4.4, 5.8, L('2 個孔 → 2 個像', '2 holes → 2 images')],
      [7.8, 9.2, L('3 個孔 → 3 個像', '3 holes → 3 images')]];
    ROWS.forEach((r, i) => T(c, fin(s, 3, r[0], 0.5), r[2], ZX, 160 + i * 50, u < r[1] || (i === 2 && u < 10) ? COL.yellow : C_DIM, 24, 'left'));
    const a4 = fin(s, 3, 12.2, 0.5);
    T(c, a4, L('孔變大 →', 'Bigger hole →'), ZX, 330, COL.yellow, 24, 'left');
    T(c, a4, L('更亮、更模糊', 'brighter, blurrier'), ZX + 24, 364, COL.yellow, 24, 'left');
    top(c, 0.3 + 0.7 * s.k, '孔的數量和大小，會怎樣改變像？', 'How do the number and size of holes change the image?');
    rich(c, fin(s, 3, 13.2, 0.6), isEn()
      ? [['Many inverted images overlap: ', COL.white], ['brighter', COL.yellow], [' but ', COL.white], ['blurry', COL.yellow]]
      : [['許多倒立像疊在一起：', COL.white], ['變亮', COL.yellow], ['，但', COL.white], ['邊緣模糊', COL.yellow]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 4、5 步的共同畫法 ═══════════ */
  const X4 = cm => K4.OBX + cm * K4.PXCM;
  const G4 = (pcm, qcm) => ({ OBX: K4.OBX, PX: X4(pcm), SCX: X4(pcm + qcm), CY: K4.CY, OH: K4.OH, holes: [H(K4.CY, 0, K4.HA)] });
  /* 物體頂端、底端經針孔到屏幕的兩條光線＋針孔板＋屏幕＋像＋物體 */
  function rig(c, g, aRay) {
    [-g.OH, g.OH].forEach(Y => thru(c, g, Y, 0, 1, aRay, 3, 0.22));
    plate(c, g.PX, K4.PY0, K4.PY1, g.holes, 1);
    screen(c, g, g.SCX, K4.SY0, K4.SY1, 1, 1);
    image(c, g, g.holes[0], 1, g.SCX - 9);
    W5.glow(c, g.OBX, g.CY, g.OH * 1.5, COL.yellow, 0.12);
    fig(c, g.OBX, g.CY, g.OH, 1, 1);
    [-g.OH, g.OH].forEach((Y, i) => { dot(c, g.OBX, g.CY + Y, PTCOL[i * 2], 1); dot(c, g.SCX - 9, imgY(g, Y, 0), PTCOL[i * 2], 1, 5); });
  }
  /* 物距（白）、像距（綠）的距離線與數值 */
  function dims(c, g, pcm, qcm, aVal) {
    dimArrow(c, g.OBX, g.PX, K4.DIM_Y, C_OBJ, 1);
    dimArrow(c, g.PX, g.SCX, K4.DIM_Y, C_IMG, 1);
    P(c, aVal, Math.round(pcm) + ' cm', (g.OBX + g.PX) / 2, K4.PILL_Y, C_OBJ, 22, 'center', true);
    P(c, aVal, Math.round(qcm) + ' cm', (g.PX + g.SCX) / 2, K4.PILL_Y, C_IMG, 22, 'center', true);
    names(c, 1, K4.NAME_Y, [[L('物體', 'Object'), g.OBX], [L('針孔', 'Pinhole'), g.PX], [L('屏幕', 'Screen'), g.SCX + SCW / 2]]);
    T(c, 1, '8 cm', g.OBX - 18, g.CY, C_OBJ, 22, 'right', true);
  }
  /* 停點：u 落在哪一段 → 數值（holds＝[[開始, 結束, 值]]，中間線性移動） */
  function track(u, holds) {
    for (let i = 0; i < holds.length; i++) {
      if (u < holds[i][1]) {
        if (i === 0 || u >= holds[i][0]) return holds[i][2];
        return lerp(holds[i - 1][2], holds[i][2], ease(seg(u, holds[i - 1][1], holds[i][0])));
      }
    }
    return holds[holds.length - 1][2];
  }
  const holdA = (u, h) => win(u, h[0], h[1], 0.35);

  /* ═══════════ 第 4 步：像有多大（物距固定 10 cm，屏幕往後移） ═══════════ */
  const H4 = [[0, 3.6, 10], [4.8, 7.6, 20], [8.8, 99, 30]];
  function panel4(c, u, s) {
    const aC = fin(s, 4, 0.8, 0.5); if (aC <= 0.02) return;
    const cx = (PAN.x0 + PAN.x1) / 2, inner = PAN.x1 - PAN.x0 - 32, FS = 24, SS = 28;
    const words = [F_LEFT(), EQ(), F_RIGHT()];
    const one = exprW(c, words, FS) <= inner;
    const fh = fracH(FS), sh = fracH(SS);
    let y = PAN.y0 + 14 + fh / 2;
    const yW1 = y, yW2 = one ? y : y + fh + 6;
    const yDiv = yW2 + fh / 2 + 12, ySub = yDiv + 14 + sh / 2, ySt = ySub + sh / 2 + 22;
    card(c, aC, PAN.x0, PAN.y0, PAN.x1, ySt + 26, COL.yellow);
    if (one) expr(c, aC, words, cx, yW1, FS);
    else {
      expr(c, aC, [words[0]], cx, yW1, FS);
      expr(c, aC, [EQ(), words[2]], cx, yW2, FS);
    }
    M3.withA(c, aC, () => { c.save(); c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 2; c.setLineDash([4, 6]);
      c.beginPath(); c.moveTo(PAN.x0 + 18, yDiv); c.lineTo(PAN.x1 - 18, yDiv); c.stroke(); c.restore(); });
    H4.forEach(h => {
      const q = h[2], k = q / 10, a = holdA(u, [h[0] + 0.3, h[1]]) * aC;
      expr(c, a, subst(8 * k, 8, q, 10, k), cx, ySub, SS);
      T(c, a, k === 1 ? L('像和物體一樣大', 'Same size as the object') : L('像是物體的 ' + k + ' 倍', 'Image = ' + k + ' × the object'), cx, ySt, COL.white, 22);
    });
  }
  function step4(c, s) {
    const u = s.u, q = track(u, H4), g = G4(10, q);
    /* 之前停過的屏幕位置：虛線屏幕＋淡淡的像＋像高 */
    H4.slice(0, 2).forEach(h => {
      const aG = fin(s, 4, h[1] + 0.2, 0.6), gq = G4(10, h[2]);
      if (aG <= 0.02 || q <= h[2] + 0.5) return;
      ghostScreen(c, gq.SCX, K4.SY0, K4.SY1, aG);
      image(c, gq, gq.holes[0], 0.4 * aG, gq.SCX - 9);
      T(c, fin(s, 4, h[1] + 1.0, 0.5), (8 * h[2] / 10) + ' cm', gq.SCX + SCW + 4, K4.CY, C_IMG, 22, 'left', true);
    });
    rig(c, g, 1);
    const aHold = H4.reduce((m, h) => Math.max(m, holdA(u, [h[0] + 0.2, h[1]])), 0);
    T(c, aHold, Math.round(8 * q / 10) + ' cm', g.SCX + SCW + 4, K4.CY, C_IMG, 22, 'left', true);
    dims(c, g, 10, q, 1);
    panel4(c, u, s);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 4, 10.6, 0.4)), '物距不變，屏幕往後移，像會怎樣變？', 'Keep the object distance, move the screen back');
    top(c, fin(s, 4, 11.0, 0.5), '像距是物距的幾倍，像就是物體的幾倍', 'Image distance 3 × object distance → image 3 × object');
  }

  /* ═══════════ 第 5 步：針孔靠近物體、靠近屏幕（物體、屏幕不動，相距 30 cm） ═══════════ */
  const H5 = [[0, 2.6, 15], [4.0, 7.0, 10], [8.8, 99, 20]];
  function step5(c, s) {
    const u = s.u, p = track(u, H5), g = G4(p, 30 - p);
    /* 最後：把「針孔靠近物體」的樣子淡淡留著，和現在比較 */
    const aG = fin(s, 5, 9.4, 0.6), gA = G4(10, 20);
    if (aG > 0.02) {
      [-gA.OH, gA.OH].forEach(Y => thru(c, gA, Y, 0, 1, 0.3 * aG, 2, 1e9));
      plate(c, gA.PX, K4.PY0, K4.PY1, gA.holes, 0.35 * aG);
      ghostFig(c, gA.SCX - 9, gA.CY, gA.OH, -mOf(gA), 0.8 * aG);
      T(c, aG, '16 cm', gA.SCX + SCW + 4, gA.CY - gA.OH * mOf(gA), C_DIM, 22, 'left', true);
    }
    rig(c, g, 1);
    const aHold = H5.reduce((m, h) => Math.max(m, holdA(u, [h[0] + 0.2, h[1]])), 0);
    const hi = 8 * (30 - p) / p;
    T(c, aHold, (Math.abs(hi - Math.round(hi)) < 0.01 ? Math.round(hi) : hi.toFixed(1)) + ' cm', g.SCX + SCW + 4, g.CY, C_IMG, 22, 'left', true);
    dims(c, g, p, 30 - p, 1);
    /* 右側卡 */
    const aC = fin(s, 5, 0.6, 0.5), cx = (PAN.x0 + PAN.x1) / 2, SS = 28, sh = fracH(SS);
    const yA = PAN.y0 + 30, yAf = yA + 26 + sh / 2, yB = yAf + sh / 2 + 34, yBf = yB + 26 + sh / 2;
    card(c, aC, PAN.x0, PAN.y0, PAN.x1, yBf + sh / 2 + 16, COL.yellow);
    const a0 = aC * (1 - fin(s, 5, 2.6, 0.4));
    line(c, a0, [[L('物距 ＝ 像距', 'Equal distances'), COL.white], [L('：像一樣大', ': same size'), C_IMG]], PAN.x0 + 20, yA, 22);
    expr(c, a0, subst(8, 8, 15, 15, 1), cx, yAf, SS);
    const aA = aC * fin(s, 5, 4.4, 0.5), aB = aC * fin(s, 5, 9.2, 0.5);
    line(c, aA, [[L('針孔靠近物體', 'Near the object'), COL.white], [L('：像變大', ': bigger'), C_IMG]], PAN.x0 + 20, yA, 22);
    expr(c, aA, subst(16, 8, 20, 10, 2), cx, yAf, SS);
    line(c, aB, [[L('針孔靠近屏幕', 'Near the screen'), COL.white], [L('：像變小', ': smaller'), C_IMG]], PAN.x0 + 20, yB, 22);
    expr(c, aB, subst(4, 8, 10, 20, 0.5), cx, yBf, SS);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 5, 10.6, 0.4)), '物體和屏幕不動，只移動針孔', 'Object and screen stay; only the pinhole moves');
    top(c, fin(s, 5, 11.0, 0.5), '像距比物距越大，像就越大', 'Larger image distance ÷ object distance → bigger image');
  }

  W5.register('ob1_pinhole', {
    canvas: 'cvs-ob1_pinhole',
    steps: STEPS,
    draw(c, s) {
      if (s.n === 1) step1(c, s);
      else if (s.n === 2) step2(c, s);
      else if (s.n === 3) step3(c, s);
      else if (s.n === 4) step4(c, s);
      else step5(c, s);
      if (window.AnimBar) window.AnimBar.draw(c, W5.W, STARTS, TOTAL, s.t);
    }
  });
})();
