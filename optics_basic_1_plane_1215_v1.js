/* ==================================================================
   optics_basic_1_plane_1215_v1.js ｜ 光學一 分頁 4「鏡子裡的你，到底在哪裡？」
   5 步：1 看見像　2 找像的位置　3 等距、等大　4 左右相反　5 虛像與實像
   依賴：W5（work_5_kit）→ M3（mechanics_3_common：L、T、P、fin、withA）→ AnimBar（anim_progress_bar）→ 本檔
   註冊：W5.register('ob1_plane', { canvas:'cvs-ob1_plane', ... })；步驟鈕 btn-ob1_plane-1～5
   ------------------------------------------------------------------
   側視圖：平面鏡直立在 x＝MX（反光面朝左，右側斜線＝背面不反光），法線 n＝(−1, 0)。
   物理（精確，不目測）：
     反射方向一律用 r＝d − 2(d·n)n 算（d＝從燭火射向鏡面的單位向量）。
     像的位置用鏡面對稱算：物體離鏡面 x 的點，像在鏡後同一高度、離鏡面 x 的地方（x' ＝ 2·MX − x）。
     第 2 步：鏡面上的入射點＝「眼睛瞳孔上兩點」與「對稱點」的連線和鏡面的交點；
       反射光用上面的公式算出來，再檢查：①反射光確實打到瞳孔上那一點　②兩條反射光往鏡後的反向延長線
       （兩直線求交點）落在對稱點上。兩項誤差都要 < 1 px（載入時自己算，超過就 console.warn）。
       window.OB1Plane.check() 匯出這些數值給測試用。
     第 3 步：比例尺固定 40 px＝1 cm（距離標尺每 1 cm 一個刻度），物距停在 6、9、4 cm，像距永遠等於物距。
   顏色語意（全程固定，與同課反射動畫一致）：
     入射光＝黃 #ffe066、反射光＝珊瑚 #ff8040、法線＝白色虛線；
     「像」相關（像、像距、反向延長線、像的位置）＝綠 #33cc99；物、物距＝白；說明＝淡灰。
     虛像＝綠色虛線輪廓＋半透明填色（光沒有真的到那裡）；實像（第 5 步針孔）＝實心發亮（光真的聚在屏幕上）。
     蠟燭上的小旗子＝青 #4dd2ff（只用來看出左右，不代表別的意思）。
   不畫人、不畫手：觀察者只畫一個眼睛圖示。
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.M3) return;
  const COL = W5.COL, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const L = M3.L, T = M3.T, P = M3.P, fin = M3.fin;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));
  const win = (u, a, b, f) => { f = f || 0.4; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };

  /* ── 時間 ── */
  const STEPS = [11, 13, 15, 13, 14];
  const OFF = [0]; STEPS.forEach(d => OFF.push(OFF[OFF.length - 1] + d));
  const STARTS = OFF.slice(0, -1), TOTAL = OFF[OFF.length - 1];

  /* ── 顏色語意 ── */
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_IMG = COL.green, C_OBJ = COL.white, C_DIM = COL.dim, C_FLAG = COL.teal;

  /* ── 版面 ── */
  const TOP_Y = 56, BOT_Y = 508;
  const MX = 480, MTOP = 118, FLOOR = 388;        /* 鏡面（反光面）x、鏡子上緣、桌面 */
  const PXCM = 40;                                 /* 比例尺：40 px＝1 cm */
  const OX6 = MX - 6 * PXCM;                       /* 物距 6 cm 的蠟燭位置（240） */
  const SPD = 320;                                 /* 光線前緣速度 px/s（只是動畫速度） */
  const FL_Y = -134;                               /* 燭火中心（發光點）在蠟燭本地座標的 y */

  /* ═══════════ 向量 ═══════════ */
  const V = (x, y) => ({ x, y });
  const add = (a, b) => V(a.x + b.x, a.y + b.y), sub = (a, b) => V(a.x - b.x, a.y - b.y), mul = (a, k) => V(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, cross = (a, b) => a.x * b.y - a.y * b.x;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const reflect = (d, n) => sub(d, mul(n, 2 * dot(d, n)));                      /* r＝d − 2(d·n)n */
  const N_M = V(-1, 0);                                                          /* 直立平面鏡的法線（朝左） */
  const mirrorPt = (p, mx) => V(2 * mx - p.x, p.y);                              /* 鏡面對稱點 */
  /* 兩直線 p＋s·u、q＋t·v 的交點 */
  function meet(p, u, q, v) { const s = cross(sub(q, p), v) / cross(u, v); return add(p, mul(u, s)); }
  /* 由燭火 F、鏡面 x＝mx 上的入射點 M 算一次反射：d、r、反射光畫 Lout 長 */
  function bounce(F, M, Lout) {
    const d = unit(sub(M, F)), r = reflect(d, N_M);
    return { F, M, d, r, E: add(M, mul(r, Lout)) };
  }
  /* 從「眼睛上一點 Tp」反推鏡面入射點：Tp 與對稱點 F' 的連線交鏡面 */
  function aimAt(F, Tp, mx) {
    const Fi = mirrorPt(F, mx), t = (Fi.x - mx) / (Fi.x - Tp.x);
    return V(mx, Fi.y + t * (Tp.y - Fi.y));
  }

  /* ═══════════ 物件 ═══════════ */
  /* 直立平面鏡：左緣亮線＝反光面，右側薄玻璃＋鍍層，再右邊斜線＝不反光的背面 */
  function mirror(c, x, y0, y1, a) {
    M3.withA(c, a, () => {
      c.save();
      c.fillStyle = 'rgba(160,205,215,0.30)'; c.fillRect(x, y0, 9, y1 - y0);
      c.fillStyle = '#5d7068'; c.fillRect(x + 9, y0, 4, y1 - y0);
      c.beginPath(); c.rect(x + 13, y0, 16, y1 - y0); c.clip();
      c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath();
      for (let y = y0 - 16; y <= y1 + 16; y += 13) { c.moveTo(x + 13, y); c.lineTo(x + 29, y + 16); }
      c.stroke(); c.restore();
      c.save(); c.strokeStyle = '#eaf6f8'; c.lineWidth = 4; c.lineCap = 'round';
      c.shadowColor = 'rgba(234,246,248,0.6)'; c.shadowBlur = 8;
      c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); c.restore();
    });
  }
  /* 桌面（只在鏡子前面） */
  function floor(c, x0, x1, y, a) {
    M3.withA(c, a, () => {
      c.save(); c.fillStyle = 'rgba(163,184,176,0.10)'; c.fillRect(x0, y, x1 - x0, 12);
      c.strokeStyle = C_DIM; c.lineWidth = 3; c.lineCap = 'round';
      c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke(); c.restore();
    });
  }

  /* 蠟燭（本地座標：底座中心在 (0,0)，往上為負）：
     o＝{ sx：左右（−1＝鏡射）, sy：上下（−1＝倒立）, k：縮放, mode：'real'｜'virt'｜'lit', flag, t：火焰閃動用的時間 } */
  function candle(c, x, y, a, o) {
    if (a <= 0.02) return;
    const sx = o.sx == null ? 1 : o.sx, sy = o.sy || 1, k = o.k || 1, mode = o.mode || 'real', t = o.t || 0;
    const p = (lx, ly) => V(x + lx * sx * k, y + ly * sy * k);
    const rect = (x0, y0, x1, y1, r) => {
      const A = p(x0, y0), B = p(x1, y1);
      W5.rr(c, Math.min(A.x, B.x), Math.min(A.y, B.y), Math.max(0.5, Math.abs(B.x - A.x)), Math.abs(B.y - A.y), r * k);
    };
    const poly = pts => { c.beginPath(); pts.forEach((q, i) => { const P0 = p(q[0], q[1]); i ? c.lineTo(P0.x, P0.y) : c.moveTo(P0.x, P0.y); }); c.closePath(); };
    /* 火焰：淚滴形，尖端朝上；lean、b 隨時間輕輕閃動（純函式） */
    const lean = 1.6 * Math.sin(t * 6.3) + 0.9 * Math.sin(t * 9.7 + 1.3), b = 22 + 1.3 * Math.sin(t * 8.1 + 0.4);
    const flame = [];
    for (let i = 0; i < 40; i++) {
      const th = i / 40 * TAU, wy = -Math.cos(th);
      flame.push([12 * Math.sin(th) * Math.sin(th / 2) + lean * clamp01((-wy + 1) / 2), FL_Y + b * (wy < 0 ? wy : wy * 0.92)]);
    }
    const FC = p(0, FL_Y);
    const virt = mode === 'virt';
    c.save(); c.globalAlpha *= a;
    if (!virt) W5.glow(c, FC.x, FC.y, 46 * k, COL.yellow, mode === 'lit' ? 0.45 : 0.32);
    else W5.glow(c, FC.x, FC.y, 30 * k, COL.yellow, 0.10);
    const outline = () => {
      if (!virt) { c.lineWidth = 2; c.strokeStyle = COL.white; c.stroke(); return; }
      c.save(); c.setLineDash([6, 5]); c.lineWidth = 2.5; c.strokeStyle = C_IMG; c.stroke(); c.restore();
    };
    /* 底座（燭台小盤） */
    rect(-28, -8, 28, 0, 4); c.fillStyle = virt ? 'rgba(142,163,154,0.22)' : '#8ea39a'; c.fill(); outline();
    /* 燭身 */
    rect(-15, -108, 15, -8, 5);
    if (virt) c.fillStyle = 'rgba(246,243,234,0.16)';
    else { const A = p(-15, 0), B = p(15, 0), g = c.createLinearGradient(A.x, 0, B.x, 0);
      g.addColorStop(0, '#d9d2bd'); g.addColorStop(0.4, '#f6f3ea'); g.addColorStop(1, '#c9c1aa'); c.fillStyle = g; }
    c.fill(); outline();
    /* 小旗子（貼在燭身右側，朝右） */
    if (o.flag) { poly([[15, -100], [56, -89], [15, -78]]); c.fillStyle = virt ? 'rgba(77,210,255,0.26)' : C_FLAG; c.fill(); outline(); }
    /* 燭芯 */
    const W0 = p(0, -108), W1 = p(0, -115);
    c.strokeStyle = virt ? C_IMG : '#6b5a48'; c.lineWidth = 3; c.beginPath(); c.moveTo(W0.x, W0.y); c.lineTo(W1.x, W1.y); c.stroke();
    /* 火焰 */
    poly(flame);
    if (virt) c.fillStyle = 'rgba(255,224,102,0.28)';
    else { const g = c.createRadialGradient(FC.x, FC.y + 6 * sy * k, 1, FC.x, FC.y, 24 * k);
      g.addColorStop(0, '#fffbe6'); g.addColorStop(0.45, COL.yellow); g.addColorStop(1, '#ffb347'); c.fillStyle = g; }
    c.fill();
    if (virt) outline();
    c.restore();
  }
  const flameOf = (x, y, k, sy) => V(x, y + FL_Y * (k || 1) * (sy || 1));

  /* 眼睛（朝右看；不畫人） */
  const EYE = { x: 360, y: 150, w: 112, h: 66, ir: 25 };
  const IRIS = V(EYE.x + 20, EYE.y);
  function eye(c, a, lit) {
    if (a <= 0.02) return;
    const { x, y, w, h } = EYE;
    const shape = () => { c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y - h, x + w / 2, y); c.quadraticCurveTo(x, y + h, x - w / 2, y); c.closePath(); };
    c.save(); c.globalAlpha *= a;
    if (lit > 0.02) W5.glow(c, IRIS.x, IRIS.y, 70, COL.white, 0.35 * lit);
    shape(); c.fillStyle = '#f6f3ea'; c.fill();
    c.save(); shape(); c.clip();
    c.beginPath(); c.arc(IRIS.x, IRIS.y, EYE.ir, 0, TAU); c.fillStyle = '#4f8a78'; c.fill();
    c.beginPath(); c.arc(IRIS.x, IRIS.y, 11, 0, TAU); c.fillStyle = '#17332a'; c.fill();
    c.beginPath(); c.arc(IRIS.x + 7, IRIS.y - 8, 4.5, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    c.restore();
    shape(); c.lineWidth = 3; c.strokeStyle = COL.white; c.stroke();
    c.restore();
  }

  /* 箭頭三角（在 p、朝 u） */
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  /* 光束（與反射動畫同款）：segs＝[{p0,p1,col,arrow,fade,lw}]，D＝光線前緣走了多遠（Infinity＝整條） */
  function beam(c, segs, D, a) {
    if (a <= 0.02) return;
    let acc = 0;
    segs.forEach((sg, i) => {
      const v = sub(sg.p1, sg.p0), L0 = len(v), u = mul(v, 1 / L0);
      const show = Math.max(0, Math.min(L0, D - acc));
      if (show > 0.5) {
        const q = add(sg.p0, mul(u, show));
        c.save(); c.globalAlpha *= a; c.lineCap = 'round'; c.lineWidth = sg.lw || 3.5;
        let st = sg.col;
        if (sg.fade) {
          const g = c.createLinearGradient(sg.p0.x, sg.p0.y, sg.p1.x, sg.p1.y);
          g.addColorStop(0, sg.col); g.addColorStop(0.55, sg.col); g.addColorStop(1, W5.rgba(sg.col, 0.05)); st = g;
        }
        c.strokeStyle = st; c.beginPath(); c.moveTo(sg.p0.x, sg.p0.y); c.lineTo(q.x, q.y); c.stroke();
        const at = (sg.arrow == null ? 0.5 : sg.arrow) * L0;
        if (show > at + 12) head(c, add(sg.p0, mul(u, at)), u, sg.col, 10);
        c.restore();
        if (show < L0 - 0.5) {
          W5.glow(c, q.x, q.y, 20, sg.col, 0.9 * a);
          M3.withA(c, a, () => { c.beginPath(); c.arc(q.x, q.y, 3.6, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
        }
      }
      if (i < segs.length - 1) {                                     /* 打到鏡面閃一下 */
        const e = D - acc - L0;
        if (e > 0 && e < 110) W5.glow(c, sg.p1.x, sg.p1.y, 26, COL.white, 0.75 * (1 - e / 110) * a);
      }
      acc += L0;
    });
  }
  /* 光束建立後，沿路徑持續前進的亮點（純函式：只看 u） */
  function pulses(c, segs, u, a, gap) {
    if (a <= 0.02) return;
    gap = gap || 150;
    const Ls = segs.map(sg => len(sub(sg.p1, sg.p0))), tot = Ls.reduce((p, q) => p + q, 0);
    for (let pos = ((u * 170) % gap + gap) % gap; pos < tot; pos += gap) {
      let acc = 0;
      for (let i = 0; i < segs.length; i++) {
        if (pos < acc + Ls[i]) {
          const sg = segs[i], f = (pos - acc) / Ls[i], p = add(sg.p0, mul(sub(sg.p1, sg.p0), f));
          const fa = sg.fade ? 1 - clamp01((f - 0.55) / 0.45) : 1;
          W5.glow(c, p.x, p.y, 13, sg.col, 0.75 * a * fa);
          M3.withA(c, a * fa, () => { c.beginPath(); c.arc(p.x, p.y, 3, 0, TAU); c.fillStyle = '#fffbe6'; c.fill(); });
          break;
        }
        acc += Ls[i];
      }
    }
  }
  /* 虛線（反向延長線、連線、法線）：從 p0 往 p1 畫到 f（0..1） */
  function dashLine(c, p0, p1, col, a, f, lw, dash) {
    if (a <= 0.02 || f <= 0) return;
    const q = add(p0, mul(sub(p1, p0), Math.min(1, f)));
    c.save(); c.globalAlpha *= a; c.setLineDash(dash || [9, 7]); c.strokeStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'butt';
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(q.x, q.y); c.stroke(); c.restore();
  }
  /* 點＋光圈（像的位置） */
  function spot(c, p, col, a, ring) {
    if (a <= 0.02) return;
    W5.glow(c, p.x, p.y, 30, col, 0.45 * a);
    M3.withA(c, a, () => {
      c.beginPath(); c.arc(p.x, p.y, 6, 0, TAU); c.fillStyle = col; c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(13,32,26,0.85)'; c.stroke();
      if (ring > 0.02) { c.save(); c.globalAlpha *= ring; c.beginPath(); c.arc(p.x, p.y, 13 + 6 * ring, 0, TAU); c.lineWidth = 2.5; c.strokeStyle = col; c.stroke(); c.restore(); }
    });
  }
  /* 雙向距離箭頭＋每 1 cm 一個刻度 */
  function dimArrow(c, x0, x1, y, col, a, ticks) {
    if (a <= 0.02 || Math.abs(x1 - x0) < 4) return;
    const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
    M3.withA(c, a, () => {
      if (hi - lo > 30) { W5.arrow(c, (lo + hi) / 2, y, hi, y, col, 2.5, 11); W5.arrow(c, (lo + hi) / 2, y, lo, y, col, 2.5, 11); }
      c.save(); c.strokeStyle = col; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(lo, y - 10); c.lineTo(lo, y + 10); c.moveTo(hi, y - 10); c.lineTo(hi, y + 10); c.stroke();
      if (ticks) {
        c.lineWidth = 2; c.globalAlpha *= 0.75; c.beginPath();
        for (let x = MX - PXCM; x > lo + 2; x -= PXCM) { if (x < hi - 2) { c.moveTo(x, y - 5); c.lineTo(x, y + 5); } }
        for (let x = MX + PXCM; x < hi - 2; x += PXCM) { if (x > lo + 2) { c.moveTo(x, y - 5); c.lineTo(x, y + 5); } }
        c.stroke();
      }
      c.restore();
    });
  }
  /* 直角記號（在鏡面 x、高度 y 的左上方） */
  function rightAngle(c, x, y, a) {
    M3.withA(c, a, () => {
      c.save(); c.strokeStyle = COL.white; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(x - 16, y); c.lineTo(x - 16, y - 16); c.lineTo(x, y - 16); c.stroke(); c.restore();
    });
  }
  /* 圖例列：items＝[[樣式 'solid'｜'dash', 顏色, 字]] */
  function legend(c, a, items, y) {
    if (a <= 0.02) return;
    const ws = items.map(it => W5.tw(c, it[2], 22));
    const tot = ws.reduce((s, w) => s + w + 46, 0) + 30 * (items.length - 1);
    let x = 480 - tot / 2;
    items.forEach((it, i) => {
      M3.withA(c, a, () => {
        c.save(); c.strokeStyle = it[1]; c.lineWidth = 3.5; c.lineCap = 'butt';
        if (it[0] === 'dash') c.setLineDash([8, 6]);
        c.beginPath(); c.moveTo(x, y); c.lineTo(x + 36, y); c.stroke(); c.restore();
      });
      T(c, a, it[2], x + 46, y, it[1], 22, 'left');
      x += ws[i] + 46 + 30;
    });
  }
  /* 多色字卡（關鍵名詞上色）：segs＝[[字, 顏色], ...]（與同課其他動畫同款） */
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
  const isEn = () => L('zh', 'en') === 'en';
  const top = (c, a, zh, en) => P(c, a, L(zh, en), 480, TOP_Y, COL.white, 24);
  const cm = v => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1)) + ' cm';

  /* ═══════════ 第 1、2 步共用幾何（物距 6 cm） ═══════════ */
  const F0 = flameOf(OX6, FLOOR), FI0 = mirrorPt(F0, MX);                 /* 燭火 (240,254)、對稱點 (720,254) */
  const TGT = [V(IRIS.x + 8, IRIS.y - 20), V(IRIS.x + 8, IRIS.y + 20)];   /* 兩條光線進入瞳孔的位置 */
  const RAYS2 = TGT.map(Tp => {
    const M = aimAt(F0, Tp, MX), b0 = bounce(F0, M, 1), Lout = (M.x - Tp.x) / -b0.r.x;
    return Object.assign(bounce(F0, M, Lout), { Tp });
  });
  const XPT = meet(RAYS2[0].M, mul(RAYS2[0].r, -1), RAYS2[1].M, mul(RAYS2[1].r, -1));   /* 兩條反向延長線的交點 */
  /* 第 1 步：其他方向的光（沒有進眼睛） */
  const EXTRA1 = [[216, 200], [292, 175], [330, 180]].map(m => bounce(F0, V(MX, m[0]), m[1]));
  const pathOf = (b, fade) => [{ p0: b.F, p1: b.M, col: C_IN, arrow: 0.5 }, { p0: b.M, p1: b.E, col: C_OUT, arrow: 0.5, fade: !!fade }];

  /* 載入時自我檢查：反射光打到瞳孔、延長線交點＝對稱點（< 1 px） */
  const CHECK = {
    hitEye: RAYS2.map(b => len(sub(b.E, b.Tp))),
    meetVsMirror: len(sub(XPT, FI0)),
    XPT, FI0,
    angles: RAYS2.map(b => [Math.acos(dot(mul(b.d, -1), N_M)) * 180 / Math.PI, Math.acos(dot(b.r, N_M)) * 180 / Math.PI])
  };
  if (CHECK.meetVsMirror >= 1 || CHECK.hitEye.some(e => e >= 1)) console.warn('ob1_plane：反向延長線交點與對稱點不符', CHECK);

  /* ═══════════ 第 1 步：看見像 ═══════════ */
  function step1(c, s) {
    const u = s.u, a0 = fin(s, 1, 0.1, 0.5), D = (u - 0.9) * SPD;
    floor(c, 30, MX, FLOOR, a0);
    mirror(c, MX, MTOP, FLOOR, a0);
    EXTRA1.forEach(b => beam(c, pathOf(b, true), D, 0.55));
    RAYS2.forEach(b => beam(c, pathOf(b, false), D, 1));
    if (u > 2.4) RAYS2.forEach(b => pulses(c, pathOf(b, false), u - 2.4, fin(s, 1, 2.4, 0.5)));
    const hitT = 0.9 + (len(sub(RAYS2[0].M, F0)) + len(sub(RAYS2[0].E, RAYS2[0].M))) / SPD;
    eye(c, a0, fin(s, 1, hitT, 0.3) * (0.7 + 0.3 * Math.sin(u * 5)));
    candle(c, OX6, FLOOR, a0, { flag: true, t: s.t });
    /* 鏡子後面的像（虛像） */
    const aI = fin(s, 1, 3.4, 0.8);
    candle(c, mirrorPt(V(OX6, 0), MX).x, FLOOR, aI * (0.75 + 0.25 * Math.sin(u * 3)), { flag: true, sx: -1, mode: 'virt', t: s.t });
    T(c, a0, L('眼睛', 'Eye'), EYE.x, 100, C_DIM, 22);
    T(c, a0, L('平面鏡', 'Plane mirror'), MX, 100, COL.white, 22);
    T(c, a0, L('蠟燭', 'Candle'), OX6, 414, C_DIM, 22);
    T(c, fin(s, 1, 4.0, 0.5), L('鏡子後面好像有一支蠟燭', 'A candle appears behind the mirror'), 720, 200, C_IMG, 22);
    T(c, fin(s, 1, 5.6, 0.5), L('（鏡子後面其實是空的）', '(Nothing is really back there)'), 720, 414, C_DIM, 22);
    top(c, fin(s, 1, 0.2, 0.5), '照鏡子時，眼睛看到了什麼？', 'Looking into a mirror: what does the eye see?');
    rich(c, fin(s, 1, 7.0, 0.6), isEn()
      ? [['The candle we see in the mirror is called an ', COL.white], ['image', C_IMG]]
      : [['在鏡子裡看到的蠟燭，叫做', COL.white], ['像', C_IMG]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 2 步：找像的位置（反向延長線） ═══════════ */
  function step2(c, s) {
    const u = s.u;
    floor(c, 30, MX, FLOOR, 1);
    mirror(c, MX, MTOP, FLOOR, 1);
    const T1 = [0.6, 2.4];
    /* 法線（白色虛線） */
    RAYS2.forEach((b, i) => dashLine(c, b.M, add(b.M, mul(N_M, 52)), C_NRM, fin(s, 2, T1[i] + 0.7, 0.4), 1, 2.2, [7, 6]));
    /* 反向延長線（綠色虛線）：從入射點往鏡後畫，畫過交點一點點 */
    const EXT = [4.4, 5.4];
    RAYS2.forEach((b, i) => {
      const end = add(b.M, mul(b.r, -(len(sub(XPT, b.M)) + 22)));
      dashLine(c, b.M, end, C_IMG, 1, ease(seg(u, EXT[i], EXT[i] + 1.0)), 3, [10, 7]);
    });
    /* 光線 */
    RAYS2.forEach((b, i) => beam(c, pathOf(b, false), (u - T1[i]) * SPD, 1));
    const aIll = fin(s, 2, 8.4, 0.5);
    RAYS2.forEach((b, i) => {
      if (u > T1[i] + 1.4 && u < 8.4) pulses(c, pathOf(b, false), u - T1[i] - 1.4, fin(s, 2, T1[i] + 1.4, 0.4) * (1 - aIll));
      /* 「眼睛以為」：亮點從像的位置沿直線跑進眼睛 */
      pulses(c, [{ p0: XPT, p1: b.M, col: C_IMG }, { p0: b.M, p1: b.Tp, col: C_OUT }], u - 8.4 + i * 0.4, aIll, 130);
    });
    eye(c, 1, fin(s, 2, 1.8, 0.3) * 0.8);
    candle(c, OX6, FLOOR, 1, { flag: true, t: s.t });
    /* 交點＝像的位置 */
    const aX = fin(s, 2, 6.6, 0.4);
    spot(c, XPT, C_IMG, aX, win(u, 6.6, 8.0, 0.4));
    candle(c, FI0.x, FLOOR, fin(s, 2, 7.4, 0.7), { flag: true, sx: -1, mode: 'virt', t: s.t });
    T(c, aX, L('像的位置', 'Image here'), XPT.x + 36, XPT.y, C_IMG, 24, 'left');
    T(c, 1, L('眼睛', 'Eye'), EYE.x, 100, C_DIM, 22);
    T(c, 1, L('平面鏡', 'Plane mirror'), MX, 100, COL.white, 22);
    legend(c, fin(s, 2, 0.4, 0.5) , [
      ['solid', C_IN, L('入射光', 'Incident ray')],
      ['solid', C_OUT, L('反射光', 'Reflected ray')],
      ['dash', C_IMG, L('反向延長線', 'Ray traced back')]].slice(0, u < 4.3 ? 2 : 3), 428);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 2, 4.0, 0.4)), '從燭火射出兩條光，反射進眼睛', 'Two rays from the flame reflect into the eye');
    top(c, fin(s, 2, 4.4, 0.5) * (1 - fin(s, 2, 8.2, 0.4)), '把反射光往鏡子後面反向延長', 'Trace the reflected rays back behind the mirror');
    top(c, fin(s, 2, 8.6, 0.5), '眼睛以為光是從交點直直射來的', 'To the eye, light seems to come straight from there');
    rich(c, fin(s, 2, 9.4, 0.6), isEn()
      ? [['Where the traced-back rays meet is the ', COL.white], ['image', C_IMG]]
      : [['兩條', COL.white], ['反向延長線', C_IMG], ['的交點，就是', COL.white], ['像的位置', C_IMG]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 3 步：等距、等大 ═══════════ */
  const H3 = [[0, 4.0, 6], [5.6, 8.0, 9], [9.6, 99, 4]];           /* [開始, 結束, 物距 cm]，中間緩動 */
  function track(u, holds) {
    for (let i = 0; i < holds.length; i++) {
      if (u < holds[i][1]) {
        if (i === 0 || u >= holds[i][0]) return holds[i][2];
        return lerp(holds[i - 1][2], holds[i][2], ease(seg(u, holds[i - 1][1], holds[i][0])));
      }
    }
    return holds[holds.length - 1][2];
  }
  function step3(c, s) {
    const u = s.u, d = track(u, H3), ox = MX - d * PXCM, ix = 2 * MX - ox;          /* 像＝鏡面對稱點 */
    const F = flameOf(ox, FLOOR), Fi = mirrorPt(F, MX);
    floor(c, 30, MX, FLOOR, 1);
    mirror(c, MX, MTOP, FLOOR, 1);
    /* 等高線（像和物一樣高） */
    const aH = fin(s, 3, 10.2, 0.5), yTop = FLOOR - 156;
    dashLine(c, V(ox - 40, yTop), V(ix + 40, yTop), C_DIM, aH, 1, 2, [5, 6]);
    dashLine(c, V(ox - 40, FLOOR), V(ix + 40, FLOOR), C_DIM, aH * 0.8, 1, 2, [5, 6]);
    candle(c, ix, FLOOR, 1, { flag: true, sx: -1, mode: 'virt', t: s.t });
    candle(c, ox, FLOOR, 1, { flag: true, t: s.t });
    /* 物與像的連線：鏡前白、鏡後綠，垂直鏡面 */
    const aL = fin(s, 3, 2.0, 0.5);
    dashLine(c, F, V(MX, F.y), C_OBJ, aL, ease(seg(u, 2.0, 2.6)), 2.5, [8, 6]);
    dashLine(c, V(MX, F.y), Fi, C_IMG, aL, ease(seg(u, 2.4, 3.0)), 2.5, [8, 6]);
    rightAngle(c, MX, F.y, fin(s, 3, 3.0, 0.4));
    spot(c, F, COL.white, aL * 0.8, 0); spot(c, Fi, C_IMG, aL * 0.8, 0);
    /* 物距（白）、像距（綠）：同一比例尺，刻度每 1 cm */
    const aD = fin(s, 3, 0.8, 0.5);
    dimArrow(c, ox, MX, 424, C_OBJ, aD, true);
    dimArrow(c, MX, ix, 424, C_IMG, aD, true);
    P(c, aD, L('物距 ', 'Object distance ') + cm(d), MX - 16, 462, C_OBJ, 22, 'right');
    P(c, aD, L('像距 ', 'Image distance ') + cm(d), MX + 16, 462, C_IMG, 22, 'left');
    T(c, aH, L('一樣高', 'Same height'), ix + 50, FLOOR - 78, C_IMG, 24, 'left');
    T(c, 1, L('平面鏡', 'Plane mirror'), MX, 100, COL.white, 22);
    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 3, 2.4, 0.4)), '把蠟燭前後移動，像會怎麼動？', 'Move the candle: how does the image move?');
    top(c, fin(s, 3, 2.8, 0.5) * (1 - fin(s, 3, 9.8, 0.4)), '物與像的連線垂直鏡面，被鏡面平分', 'The object–image line is perpendicular, cut in half');
    top(c, fin(s, 3, 10.2, 0.5), '物距＝像距，像和物一樣大', 'Image distance = object distance; same size');
    rich(c, fin(s, 3, 11.4, 0.6), isEn()
      ? [['Object and image are mirror-symmetric: ', COL.white], ['same distance', C_IMG], [', ', COL.white], ['same size', C_IMG]]
      : [['像和物對鏡面對稱：', COL.white], ['等距', C_IMG], ['、', COL.white], ['等大', C_IMG]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 4 步：左右相反（以鏡面為軸翻過去） ═══════════ */
  function step4(c, s) {
    const u = s.u, ox = OX6, ix = 2 * MX - ox;
    floor(c, 30, MX, FLOOR, 1);
    mirror(c, MX, MTOP, FLOOR, 1);
    /* 翻面：每一點 x → MX＋(x−MX)·cos(π·f)，f 從 0 到 1；翻完剛好是鏡面對稱 */
    const f = ease(seg(u, 1.6, 4.4)), kx = Math.cos(Math.PI * f), aF = fin(s, 4, 1.2, 0.4);
    candle(c, MX + (ox - MX) * kx, FLOOR, aF, { flag: true, sx: kx, mode: 'virt', t: s.t });
    candle(c, ox, FLOOR, 1, { flag: true, t: s.t });
    /* 翻面路徑：弧形箭頭（燭火頂上方） */
    const aArc = fin(s, 4, 1.2, 0.4) * (1 - 0.6 * fin(s, 4, 5.4, 0.5));
    if (aArc > 0.02 && f > 0.01) {
      const y0 = FLOOR - 172, R = (ix - ox) / 2, ry = 64;               /* 半橢圓：從物體上方繞過鏡子到像上方 */
      M3.withA(c, aArc, () => {
        c.save(); c.strokeStyle = C_DIM; c.lineWidth = 3; c.setLineDash([7, 6]);
        c.beginPath(); c.ellipse(MX, y0, R, ry, 0, Math.PI, Math.PI + Math.PI * f); c.stroke(); c.restore();
        const th = Math.PI + Math.PI * f, ex = MX + R * Math.cos(th), ey = y0 + ry * Math.sin(th);
        const tg = unit(V(-R * Math.sin(th), ry * Math.cos(th)));
        if (f > 0.15) head(c, V(ex, ey), tg, C_DIM, 11);
      });
      T(c, fin(s, 4, 1.6, 0.5), L('以鏡面為軸翻過去', 'Flip it over the mirror'), MX + 40, y0 - ry - 24, C_DIM, 22, 'left');
    }
    /* 對應點連線：旗尖 ↔ 像的旗尖（垂直鏡面、被鏡面平分） */
    const aC = fin(s, 4, 4.8, 0.5), yF = FLOOR - 89;
    dashLine(c, V(ox + 56, yF), V(MX, yF), C_OBJ, aC, 1, 2.2, [6, 6]);
    dashLine(c, V(MX, yF), V(ix - 56, yF), C_IMG, aC, 1, 2.2, [6, 6]);
    T(c, 1, L('平面鏡', 'Plane mirror'), MX, 100, COL.white, 22);
    T(c, fin(s, 4, 0.5, 0.5), L('物：旗子朝右 →', 'Object: flag points right →'), ox, 424, C_OBJ, 22);
    T(c, fin(s, 4, 5.2, 0.5), L('像：旗子朝左 ←', 'Image: flag points left ←'), ix, 424, C_IMG, 22);
    T(c, fin(s, 4, 6.6, 0.5), L('上下沒有顛倒', 'Not upside down'), 946, FLOOR - 134, C_IMG, 24, 'right');
    T(c, fin(s, 4, 7.0, 0.5), L('火焰還在上面', 'Flame still on top'), 946, FLOOR - 100, C_DIM, 22, 'right');
    top(c, 0.3 + 0.7 * s.k, '鏡中的像，哪裡和物體不一樣？', 'How is the image different from the object?');
    rich(c, fin(s, 4, 8.0, 0.6), isEn()
      ? [['Left and right swap', C_IMG], [', but it is not upside down (a pinhole image is)', COL.white]]
      : [['左右相反', C_IMG], ['，但上下不顛倒（針孔成像才上下顛倒）', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* ═══════════ 第 5 步：實像與虛像 ═══════════ */
  const K5 = 0.6, FL5 = 380;
  /* 左：針孔成像 */
  const PH = { ox: 80, px: 210, scx: 340, y0: 196, y1: 412 };
  PH.cy = FL5 - 78 * K5;                                            /* 蠟燭（底座到焰尖）的中點高度 */
  const PH_TOP = V(PH.ox, FL5 - 156 * K5), PH_BOT = V(PH.ox, FL5);
  const viaHole = p => V(PH.scx, PH.cy + (PH.cy - p.y) * (PH.scx - PH.px) / (PH.px - PH.ox));
  /* 右：平面鏡 */
  const MR = { ox: 570, mx: 690, ix: 810 };
  const F5 = flameOf(MR.ox, FL5, K5), FI5 = mirrorPt(F5, MR.mx);
  const RAYS5 = [230, 262].map(y => bounce(F5, V(MR.mx, y), 170));
  const XPT5 = meet(RAYS5[0].M, mul(RAYS5[0].r, -1), RAYS5[1].M, mul(RAYS5[1].r, -1));
  CHECK.step5MeetVsMirror = len(sub(XPT5, FI5));
  function plate(c, x, y0, y1, cy, ha, a) {
    M3.withA(c, a, () => {
      [[y0, cy - ha], [cy + ha, y1]].forEach(sg => {
        W5.rr(c, x - 5, sg[0], 10, sg[1] - sg[0], 3); c.fillStyle = '#8ea39a'; c.fill();
        c.lineWidth = 2; c.strokeStyle = COL.white; c.stroke();
      });
    });
  }
  function screen(c, x, y0, y1, a, litY0, litY1, lit) {
    M3.withA(c, a, () => {
      c.save(); c.fillStyle = '#22332d'; c.fillRect(x, y0, 12, y1 - y0);
      if (lit > 0.02) { c.fillStyle = W5.rgba('#fff2b8', 0.85 * lit); c.fillRect(x, litY0, 12, litY1 - litY0); }
      W5.rr(c, x, y0, 12, y1 - y0, 3); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.6)'; c.stroke(); c.restore();
    });
  }
  function step5(c, s) {
    const u = s.u, a0 = fin(s, 5, 0.1, 0.5);
    /* 分隔線 */
    M3.withA(c, a0, () => { c.save(); c.setLineDash([6, 8]); c.strokeStyle = 'rgba(163,184,176,0.45)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(480, 96); c.lineTo(480, 440); c.stroke(); c.restore(); });
    T(c, a0, L('針孔成像', 'Pinhole'), 240, 112, COL.white, 26);
    T(c, a0, L('平面鏡成像', 'Plane mirror'), 720, 112, COL.white, 26);

    /* ── 左：光真的穿過小孔、聚在屏幕上 ── */
    floor(c, 40, 130, FL5, a0);
    const DL = (u - 0.8) * SPD, imTop = viaHole(PH_TOP), imBot = viaHole(PH_BOT);
    [[PH_TOP, imTop], [PH_BOT, imBot]].forEach(pq => beam(c, [{ p0: pq[0], p1: V(PH.px, PH.cy), col: C_IN, arrow: 0.5 }, { p0: V(PH.px, PH.cy), p1: pq[1], col: C_IN, arrow: 0.5 }], DL, 1));
    if (u > 2.0) [[PH_TOP, imTop], [PH_BOT, imBot]].forEach(pq => pulses(c, [{ p0: pq[0], p1: V(PH.px, PH.cy), col: C_IN }, { p0: V(PH.px, PH.cy), p1: pq[1], col: C_IN }], u - 2.0, fin(s, 5, 2.0, 0.4), 120));
    plate(c, PH.px, PH.y0, PH.y1, PH.cy, 4, a0);
    const aImL = fin(s, 5, 2.0, 0.6);
    screen(c, PH.scx, PH.y0, PH.y1, a0, imTop.y, imBot.y, aImL);
    candle(c, PH.scx - 9, FL5 - 156 * K5, aImL, { k: K5, sy: -1, mode: 'lit', t: s.t });   /* 倒立實像：底座在上 */
    candle(c, PH.ox, FL5, a0, { k: K5, t: s.t });
    T(c, a0, L('針孔', 'Pinhole'), PH.px, 428, C_DIM, 22);
    T(c, a0, L('屏幕', 'Screen'), PH.scx + 6, 428, C_DIM, 22);
    T(c, fin(s, 5, 1.6, 0.5), L('光真的打在屏幕上', 'Light really reaches the screen'), 240, 150, C_DIM, 22);
    P(c, fin(s, 5, 3.0, 0.5), L('實像：屏幕接得到', 'Real image: shows on a screen'), 240, 462, C_IMG, 22);

    /* ── 右：光只在鏡子前面，延長線交會在鏡後 ── */
    floor(c, 505, MR.mx, FL5, a0);
    mirror(c, MR.mx, PH.y0, FL5, a0);
    const DR = (u - 3.6) * SPD;
    RAYS5.forEach((b, i) => dashLine(c, b.M, add(b.M, mul(b.r, -(len(sub(XPT5, b.M)) + 30))), C_IMG, 1, ease(seg(u, 5.0 + 0.3 * i, 5.9 + 0.3 * i)), 2.5, [9, 7]));
    RAYS5.forEach(b => beam(c, pathOf(b, true), DR, 1));
    if (u > 5.0) RAYS5.forEach(b => pulses(c, pathOf(b, true), u - 5.0, fin(s, 5, 5.0, 0.4), 120));
    const aScr = fin(s, 5, 6.8, 0.8), drop = 30 * (1 - aScr);
    const aGhost = fin(s, 5, 5.8, 0.6) * (1 - 0.7 * fin(s, 5, 7.0, 0.8));
    candle(c, MR.ix, FL5, aGhost, { k: K5, sx: -1, mode: 'virt', t: s.t });
    if (aScr > 0.02) screen(c, MR.ix - 6, PH.y0 - drop, PH.y1 - drop, aScr, 0, 0, 0);
    spot(c, XPT5, C_IMG, fin(s, 5, 6.0, 0.4) * (1 - 0.6 * aScr), 0);
    candle(c, MR.ox, FL5, a0, { k: K5, t: s.t });
    T(c, a0, L('平面鏡', 'Mirror'), MR.mx, 428, C_DIM, 22);
    T(c, aScr, L('屏幕', 'Screen'), MR.ix, 428, C_DIM, 22);
    T(c, fin(s, 5, 4.6, 0.5), L('光沒有真的到鏡子後面', 'No light really goes behind'), 720, 150, C_DIM, 22);
    T(c, fin(s, 5, 7.8, 0.5), L('屏幕上什麼都沒有', 'Nothing on the screen'), MR.ix, 180, COL.white, 22);
    P(c, fin(s, 5, 8.6, 0.5), L('虛像：屏幕接不到', 'Virtual image: no screen image'), 720, 462, C_IMG, 22);

    top(c, (0.3 + 0.7 * s.k) * (1 - fin(s, 5, 10.8, 0.4)), '把屏幕放在像的位置，接得到嗎？', 'Put a screen where the image is. Does it show?');
    top(c, fin(s, 5, 11.2, 0.5), '平面鏡：正立、等大、等距、左右相反的虛像', 'Plane mirror: upright, same size & distance, reversed virtual image');
    rich(c, fin(s, 5, 9.6, 0.6), isEn()
      ? [['A ', COL.white], ['real image', C_IMG], [' shows on a screen; a ', COL.white], ['virtual image', C_IMG], [' does not', COL.white]]
      : [['實像', C_IMG], ['可以用屏幕接到，', COL.white], ['虛像', C_IMG], ['不行', COL.white]], 480, BOT_Y, COL.yellow);
  }

  /* 檢查用（不影響畫面） */
  window.OB1Plane = {
    reflect, check: () => JSON.parse(JSON.stringify(CHECK)),
    step3: d => { const ox = MX - d * PXCM; return { objDist: (MX - ox) / PXCM, imgDist: (2 * MX - ox - MX) / PXCM }; }
  };

  W5.register('ob1_plane', {
    canvas: 'cvs-ob1_plane',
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
