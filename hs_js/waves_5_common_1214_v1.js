/* ==================================================================
   waves_5_common_1214_v1.js ｜ 駐波、共鳴與都卜勒效應：全課共用常數與畫法（window.WH）
   依賴 work_5_kit_1103_v1.js（W5）→ mechanics_3_common_1126_v1.js（M3）。
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined' || !root.M3) return;
  const WH = root.WH = root.WH || {};
  const TAU = Math.PI * 2, clamp01 = W5.clamp01, ease = W5.ease, COL = W5.COL;
  const M3 = root.M3;

  WH.C = {
    yellow: COL.yellow,
    teal: COL.teal,
    coral: COL.coral,
    green: COL.green,
    white: COL.white,
    dim: COL.dim,
    violet: '#c58aff',
    red: '#ff5a4d',
    orange: '#ff8040'
  };

  WH.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  WH.seg = (u, a, b) => clamp01((u - a) / (b - a));
  WH.win = (u, a, b, f) => { f = f || 0.35; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };

  /* 左右雙欄底板（與 optics_7～9 統一：左舞台 16..622，右重點欄 636..944） */
  WH.PAN = { dx0: 16, dx1: 622, px0: 636, px1: 944, y0: 62, y1: 522, pcx: 790 };
  WH.panels = function (c, split) {
    const P = WH.PAN;
    c.save();
    if (split === false) {
      c.fillStyle = '#0f241d'; W5.rr(c, 16, P.y0, 928, P.y1 - P.y0, 14); c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.26)'; c.stroke();
      c.restore();
      return;
    }
    c.fillStyle = '#0f241d'; W5.rr(c, P.dx0, P.y0, P.dx1 - P.dx0, P.y1 - P.y0, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.26)'; c.stroke();
    c.fillStyle = 'rgba(11,26,21,0.82)'; W5.rr(c, P.px0, P.y0, P.px1 - P.px0, P.y1 - P.y0, 14); c.fill();
    c.strokeStyle = 'rgba(163,184,176,0.34)'; c.stroke();
    c.restore();
  };

  /* 自動縮字防出界 */
  WH.fitSize = function (c, str, maxPx, baseSz, mono) {
    let sz = baseSz || 22;
    while (sz > 16 && W5.tw(c, str, sz, mono) > maxPx) sz -= 0.5;
    return sz;
  };
  WH.fitT = function (c, a, str, x, y, col, sz, align, mono, maxPx) {
    if (a <= 0.02) return;
    const s = WH.fitSize(c, str, maxPx || 282, sz || 20, mono);
    M3.T(c, a, str, x, y, col || COL.white, s, align || 'center', mono);
  };
  WH.fitP = function (c, a, str, x, y, col, sz, maxPx) {
    if (a <= 0.02) return;
    const s = WH.fitSize(c, str, (maxPx || 282) - 24, sz || 20, false);
    M3.P(c, a, str, x, y, col || COL.yellow, s);
  };

  /* ═══════════ 正常數學分式／根號排版引擎 WH.eq ═══════════
     parts 陣列元素支援：
       - 字串：'v = '
       - 直式分式：{ f: ['分子', '分母'] }（分子在上、分數線居中、分母在下）
       - 根號包分式或字串：{ sqrt: { f: ['F', 'μ'] } } 或 { sqrt: 'm²' }
     opts：{ pill: false, maxW: 282, align: 'center' } */
  function mFont(sz) {
    return '700 ' + sz + 'px "JetBrains Mono","Noto Sans TC",monospace';
  }
  function measureToken(c, tok, sz) {
    if (typeof tok === 'string') {
      c.font = mFont(sz);
      return { type: 'str', text: tok, w: c.measureText(tok).width, hh: sz * 0.62, sz };
    }
    if (tok && tok.f) {
      const fsz = Math.max(15.5, +(sz * 0.86).toFixed(1));
      c.font = mFont(fsz);
      const wn = c.measureText(tok.f[0]).width;
      const wd = c.measureText(tok.f[1]).width;
      const barW = Math.max(wn, wd) + 10;
      return { type: 'frac', num: tok.f[0], den: tok.f[1], barW, w: barW + 6, hh: fsz * 1.24, fsz };
    }
    if (tok && tok.sqrt) {
      const inner = measureToken(c, tok.sqrt, Math.max(16, +(sz * 0.94).toFixed(1)));
      const radW = Math.round(sz * 0.72);
      return { type: 'sqrt', inner, radW, w: radW + inner.w + 7, hh: inner.hh + 6 };
    }
    return { type: 'str', text: '', w: 0, hh: 0, sz };
  }
  function drawToken(c, m, x, cy, col) {
    c.fillStyle = col; c.strokeStyle = col;
    if (m.type === 'str') {
      c.font = mFont(m.sz);
      c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(m.text, x, cy);
      return m.w;
    }
    if (m.type === 'frac') {
      const bx = x + 3, mx = bx + m.barW / 2;
      c.lineWidth = 2.1; c.lineCap = 'round';
      c.beginPath(); c.moveTo(bx, cy); c.lineTo(bx + m.barW, cy); c.stroke();
      c.font = mFont(m.fsz);
      c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(m.num, mx, cy - m.fsz * 0.66);
      c.fillText(m.den, mx, cy + m.fsz * 0.72);
      return m.w;
    }
    if (m.type === 'sqrt') {
      const topY = cy - m.inner.hh - 4, botY = cy + m.inner.hh - 1;
      const x1 = x + 1, x2 = x + m.radW * 0.42, x3 = x + m.radW, x4 = x3 + m.inner.w + 4;
      c.lineWidth = 2.2; c.lineCap = 'round'; c.lineJoin = 'round';
      c.beginPath();
      c.moveTo(x1, cy + 2);
      c.lineTo(x2, botY);
      c.lineTo(x3, topY);
      c.lineTo(x4, topY);
      c.stroke();
      drawToken(c, m.inner, x3 + 2, cy + 1, col);
      return m.w;
    }
    return 0;
  }

  WH.eq = function (c, a, parts, cx, cy, col, sz, opts) {
    if (a != null && a <= 0.02) return;
    opts = opts || {};
    col = col || COL.yellow;
    let curSz = sz || 21;
    const maxW = (opts.maxW || 282) - (opts.pill ? 24 : 0);
    let items, totalW, maxHH;
    c.save();
    while (true) {
      items = parts.map(p => measureToken(c, p, curSz));
      totalW = items.reduce((s, it) => s + it.w, 0);
      maxHH = items.reduce((m, it) => Math.max(m, it.hh), curSz * 0.62);
      if (totalW <= maxW || curSz <= 16.5) break;
      curSz -= 0.5;
    }
    if (a != null) c.globalAlpha *= a;
    const align = opts.align || 'center';
    const xStart = align === 'left' ? cx : (align === 'right' ? cx - totalW : cx - totalW / 2);
    const midX = xStart + totalW / 2;

    if (opts.pill) {
      const pw = totalW + 24, ph = maxHH * 2 + 14;
      c.fillStyle = 'rgba(11, 26, 21, 0.88)';
      W5.rr(c, midX - pw / 2, cy - ph / 2, pw, ph, 11); c.fill();
      c.fillStyle = 'rgba(255, 224, 102, 0.08)';
      W5.rr(c, midX - pw / 2, cy - ph / 2, pw, ph, 11); c.fill();
      c.strokeStyle = col; c.lineWidth = 1.9; c.stroke();
    }
    let curX = xStart;
    items.forEach(it => { curX += drawToken(c, it, curX, cy, col); });
    c.restore();
  };

  /* 頂端說明列（y=34） */
  WH.titles = function (c, u, list, cx, y) {
    cx = cx == null ? 480 : cx; y = y == null ? 34 : y;
    list.forEach(it => {
      const a = WH.win(u, it[0], it[1]);
      if (a <= 0.02) return;
      const sz = WH.fitSize(c, it[2], 896, it[4] || 22.5, false);
      M3.P(c, a, it[2], cx, y, it[3] || COL.white, sz);
    });
  };

  /* 波源機械導軌＋橘色滑塊（不畫人、不畫手，與 waves_1 / waves_2 一致） */
  WH.driver = function (c, x, yEq, yNow, railHalf, label) {
    const rh = railHalf || 56;
    c.save();
    W5.rr(c, x - 6, yEq - rh, 12, rh * 2, 6);
    c.fillStyle = 'rgba(11,26,21,0.88)'; c.fill();
    c.strokeStyle = 'rgba(246,243,234,0.42)'; c.lineWidth = 2; c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.22)';
    c.beginPath(); c.moveTo(x, yEq - rh + 7); c.lineTo(x, yEq + rh - 7); c.stroke();
    W5.glow(c, x, yNow, 22, WH.C.orange, 0.28);
    W5.rr(c, x - 12, yNow - 10, 24, 20, 6);
    c.fillStyle = WH.C.orange; c.fill();
    c.strokeStyle = '#f6f3ea'; c.lineWidth = 1.8; c.stroke();
    c.beginPath(); c.arc(x, yNow, 3.5, 0, TAU); c.fillStyle = '#11261f'; c.fill();
    c.restore();
    if (label) M3.T(c, 1, label, x, yEq - rh - 16, WH.C.orange, 19);
  };

  /* 剛性固定牆（side: 1 牆在右 x..x+16；-1 牆在左 x-16..x） */
  WH.clampWall = function (c, x, yEq, halfH, side) {
    side = side || 1;
    const hh = halfH || 54, wx = side > 0 ? x : x - 16;
    c.save();
    c.fillStyle = 'rgba(163,184,176,0.18)';
    c.fillRect(wx, yEq - hh, 16, hh * 2);
    c.strokeStyle = '#c8d8d2'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x, yEq - hh); c.lineTo(x, yEq + hh); c.stroke();
    c.strokeStyle = 'rgba(200,216,210,0.45)'; c.lineWidth = 1.6;
    for (let y = yEq - hh + 8; y <= yEq + hh - 4; y += 12) {
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + side * 14, y - 9);
      c.stroke();
    }
    W5.ball(c, x, yEq, 5.2, WH.C.red);
    c.restore();
  };

  /* 光滑鉛直桿＋自由滑環（自由端） */
  WH.freeRod = function (c, x, yEq, yRing, halfH) {
    const hh = halfH || 62;
    c.save();
    c.strokeStyle = '#9ec2b6'; c.lineWidth = 4.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x, yEq - hh); c.lineTo(x, yEq + hh); c.stroke();
    c.fillStyle = '#7b998f';
    c.fillRect(x - 10, yEq - hh - 5, 20, 6);
    c.fillRect(x - 10, yEq + hh - 1, 20, 6);
    c.fillStyle = '#11261f';
    c.strokeStyle = COL.teal; c.lineWidth = 3.6;
    c.beginPath(); c.ellipse(x, yRing, 7, 10, 0, 0, TAU); c.fill(); c.stroke();
    c.restore();
  };

  /* 水平尺寸標註雙箭頭（label 可為字串，或 WH.eq 的 parts 陣列以顯示上下分式！） */
  WH.dimH = function (c, x1, x2, y, label, col, sz, a) {
    if (a != null && a <= 0.02) return;
    col = col || COL.yellow; sz = sz || 20;
    c.save(); if (a != null) c.globalAlpha *= a;
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(x1, y - 7); c.lineTo(x1, y + 7);
    c.moveTo(x2, y - 7); c.lineTo(x2, y + 7);
    c.moveTo(x1 + 3, y); c.lineTo(x2 - 3, y);
    c.stroke();
    const ah = 7;
    c.beginPath(); c.moveTo(x1, y); c.lineTo(x1 + ah, y - 4.5); c.lineTo(x1 + ah, y + 4.5); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x2, y); c.lineTo(x2 - ah, y - 4.5); c.lineTo(x2 - ah, y + 4.5); c.closePath(); c.fill();
    c.restore();
    if (label) {
      if (Array.isArray(label)) WH.eq(c, a == null ? 1 : a, label, (x1 + x2) / 2, y, col, sz, { pill: true, maxW: 320 });
      else M3.P(c, a == null ? 1 : a, label, (x1 + x2) / 2, y, col, sz);
    }
  };

  /* 水波槽雙點波源干涉條數精確計算（嚴格不等式 Δr < d，排除波源連線外側退化射線） */
  WH.rippleCount = function (d, lam, antiPhase) {
    const r = d / lam, eps = 1e-6;
    const intOrders = [];
    for (let m = 0; m < r - eps; m++) intOrders.push(m);
    const halfOrders = [];
    for (let m = 1; m - 0.5 < r - eps; m++) halfOrders.push(m - 0.5);

    const intTotal = intOrders.reduce((acc, m) => acc + (m === 0 ? 1 : 2), 0);
    const halfTotal = halfOrders.length * 2;
    return antiPhase
      ? { nodalOrders: intOrders, antiOrders: halfOrders, nodalCount: intTotal, antiCount: halfTotal, ratio: r }
      : { antiOrders: intOrders, nodalOrders: halfOrders, antiCount: intTotal, nodalCount: halfTotal, ratio: r };
  };

  /* 以雙焦點 (cx - d/2, cy)、(cx + d/2, cy) 精確繪製 |r₁ − r₂| ＝ delta 之雙曲線分支 */
  WH.drawHyperbola = function (c, cx, cy, dPx, deltaPx, halfH, o) {
    o = o || {};
    const col = o.col || COL.yellow, lw = o.lw || 2.8, aAlpha = o.a == null ? 1 : o.a;
    if (aAlpha <= 0.02) return;
    c.save(); c.globalAlpha *= aAlpha;
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    if (o.dash) c.setLineDash(o.dash);
    if (deltaPx < 1e-4) {
      c.beginPath(); c.moveTo(cx, cy - halfH); c.lineTo(cx, cy + halfH); c.stroke();
      c.restore();
      return;
    }
    const a = deltaPx / 2, cF = dPx / 2;
    if (a >= cF - 0.3) { c.restore(); return; }
    const b = Math.sqrt(cF * cF - a * a);
    const uMax = Math.asinh(halfH / Math.max(1, b)) + 0.25;
    [-1, 1].forEach(sgn => {
      c.beginPath();
      const N = 44;
      for (let i = -N; i <= N; i++) {
        const u = (i / N) * uMax;
        const px = cx + sgn * a * Math.cosh(u);
        const py = cy + b * Math.sinh(u);
        if (i === -N) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.stroke();
    });
    c.restore();
  };
})(window);
