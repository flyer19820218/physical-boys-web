/* ==================================================================
   optics_8_common_1212_v1.js ｜ 面鏡、薄透鏡公式與光學儀器：全課共用常數與畫法（window.OL）
   依賴 work_5_kit_1103_v1.js（W5）→ mechanics_3_common_1126_v1.js（M3）。
   顏色語意（全課一致）：
     實物與入射光 黃 #ffe066｜鏡片與折射／反射主光線 青 #4dd2ff｜
     輔助光線／虛物／警示 珊瑚 #ff8040｜成像（實像實線、虛像虛線） 綠 #33cc99。
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const OL = root.OL = root.OL || {};
  const TAU = Math.PI * 2, clamp01 = W5.clamp01, ease = W5.ease, COL = W5.COL;

  OL.C = {
    obj: COL.yellow,
    img: COL.green,
    ray1: COL.yellow,
    ray2: COL.teal,
    ray3: COL.coral,
    lens: 'rgba(110,220,255,0.26)',
    lensEdge: '#7ee0ff',
    mirror: '#9ad8ee',
    axis: 'rgba(246,243,234,0.44)'
  };

  OL.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  OL.seg = (u, a, b) => clamp01((u - a) / (b - a));
  OL.win = (u, a, b, f) => { f = f || 0.35; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };

  /* 高斯成像公式：1/p + 1/q = 1/f → 回傳 { q, m, real, inf } */
  OL.gauss = function (p, f) {
    if (Math.abs(f) > 1e6) return { q: -p, m: 1, real: false, inf: false };
    const denom = 1 / f - 1 / p;
    if (Math.abs(denom) < 1e-6) return { q: Infinity, m: Infinity, real: false, inf: true };
    const q = 1 / denom, m = -q / p;
    return { q, m, real: q > 0, inf: false };
  };

  /* 等雙凸／等雙凹造鏡者公式（R > 0 為等雙凸，R < 0 為等雙凹）：1/f = (nL/nM - 1)(2/R) */
  OL.lensmakerSym = function (R, nLens, nMed) {
    const k = (nLens / nMed - 1) * (2 / R);
    if (Math.abs(k) < 1e-6) return Infinity;
    return 1 / k;
  };

  /* 左右雙欄底板 */
  OL.PAN = { dx0: 16, dx1: 622, px0: 636, px1: 944, y0: 62, y1: 522, pcx: 790 };
  OL.panels = function (c, split) {
    const P = OL.PAN;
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

  /* 自動縮字防出界頂端說明列 */
  OL.fitSize = function (c, str, maxPx, baseSz, mono) {
    let sz = baseSz || 23;
    while (sz > 18 && W5.tw(c, str, sz, mono) > maxPx) sz -= 1;
    return sz;
  };
  OL.titles = function (c, u, list, cx, y) {
    cx = cx == null ? 480 : cx; y = y == null ? 34 : y;
    list.forEach(it => {
      const a = OL.win(u, it[0], it[1]);
      if (a <= 0.02) return;
      const sz = OL.fitSize(c, it[2], 896, it[4] || 23, false);
      M3.P(c, a, it[2], cx, y, it[3] || COL.white, sz);
    });
  };

  /* 主軸與焦點刻度 */
  OL.axis = function (c, x0, x1, y, a) {
    a = a == null ? 1 : a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    c.strokeStyle = OL.C.axis; c.lineWidth = 2; c.setLineDash([8, 6]);
    c.beginPath(); c.moveTo(x0, y); c.lineTo(x1, y); c.stroke();
    c.restore();
  };

  OL.dot = function (c, x, y, col, label, dy, a) {
    a = a == null ? 1 : a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = col || COL.white;
    c.beginPath(); c.arc(x, y, 5.2, 0, TAU); c.fill();
    c.restore();
    if (label) M3.T(c, a, label, x, y + (dy == null ? 22 : dy), col || COL.white, 20, 'center', true);
  };

  /* 薄透鏡符號＋鏡身（kind: 'convex' | 'concave', hh 半高, hw 半厚） */
  OL.thinLens = function (c, x, cy, hh, kind, o) {
    o = o || {};
    const hw = o.hw || 14, col = o.edge || OL.C.lensEdge, fill = o.fill || OL.C.lens, a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = fill; c.strokeStyle = col; c.lineWidth = 2.6;
    c.beginPath();
    if (kind !== 'concave') {
      c.moveTo(x, cy - hh);
      c.quadraticCurveTo(x + hw * 1.5, cy, x, cy + hh);
      c.quadraticCurveTo(x - hw * 1.5, cy, x, cy - hh);
    } else {
      const wTop = hw * 1.35, wMid = hw * 0.38;
      c.moveTo(x - wTop, cy - hh);
      c.lineTo(x + wTop, cy - hh);
      c.quadraticCurveTo(x + wMid, cy, x + wTop, cy + hh);
      c.lineTo(x - wTop, cy + hh);
      c.quadraticCurveTo(x - wMid, cy, x - wTop, cy - hh);
    }
    c.closePath(); c.fill(); c.stroke();
    /* 中軸基準虛線 */
    c.strokeStyle = 'rgba(246,243,234,0.34)'; c.lineWidth = 1.6; c.setLineDash([4, 4]);
    c.beginPath(); c.moveTo(x, cy - hh); c.lineTo(x, cy + hh); c.stroke();
    c.restore();
  };

  /* 球面鏡圓弧：頂點在 (vx, cy)，球心在 cx（cx < vx 為凹面鏡朝左，cx > vx 為凸面鏡朝左），半高 hh */
  OL.sphericalMirror = function (c, vx, cy, cx, hh, a) {
    a = a == null ? 1 : a;
    if (a <= 0.02) return;
    const R = Math.abs(vx - cx);
    const thMax = Math.asin(Math.min(0.92, hh / R));
    const baseAng = cx < vx ? 0 : Math.PI;
    c.save(); c.globalAlpha *= a;
    /* 背光面斜線紋（非反射背面固定在右方 +x 側） */
    c.strokeStyle = 'rgba(163,184,176,0.42)'; c.lineWidth = 2;
    for (let k = -8; k <= 8; k++) {
      const ang = baseAng + (k / 8) * thMax;
      const mx = cx + R * Math.cos(ang), my = cy + R * Math.sin(ang);
      c.beginPath(); c.moveTo(mx, my); c.lineTo(mx + 11, my - 7); c.stroke();
    }
    c.strokeStyle = OL.C.mirror; c.lineWidth = 4.2; c.lineCap = 'round';
    c.beginPath(); c.arc(cx, cy, R, baseAng - thMax, baseAng + thMax); c.stroke();
    c.restore();
  };

  /* 直立／倒立箭頭（物體或像：底座在 (x, axisY)，尖端在 (x, axisY - h)，h > 0 朝上正立、h < 0 朝下倒立） */
  OL.uprightArrow = function (c, x, axisY, h, col, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02 || Math.abs(h) < 3) return;
    const yTip = axisY - h, dir = h >= 0 ? -1 : 1, head = Math.min(14, Math.abs(h) * 0.42);
    c.save(); c.globalAlpha *= a;
    c.strokeStyle = col; c.fillStyle = col; c.lineWidth = o.lw || 4.5; c.lineCap = 'round';
    if (o.dash) c.setLineDash(o.dash);
    c.beginPath(); c.moveTo(x, axisY); c.lineTo(x, yTip - dir * head * 0.55); c.stroke();
    c.setLineDash([]);
    c.beginPath();
    c.moveTo(x, yTip);
    c.lineTo(x - head * 0.62, yTip - dir * head);
    c.lineTo(x + head * 0.62, yTip - dir * head);
    c.closePath(); c.fill();
    c.restore();
    if (o.label) {
      M3.T(c, a, o.label, x + (o.dx || 0), yTip + dir * 20 + (o.dy || 0), col, o.size || 21, o.align || 'center', o.mono !== false);
    }
  };

  /* 光線（含中段方向箭頭與移動光點） */
  OL.ray = function (c, x1, y1, x2, y2, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 2) return;
    const ux = dx / len, uy = dy / len, ang = Math.atan2(dy, dx);
    const col = o.col || OL.C.ray1, lw = o.lw || 3.6;
    c.save(); c.globalAlpha *= a;
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    if (o.dash) c.setLineDash(o.dash);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.setLineDash([]);
    if (o.mid !== false && len > 28) {
      const f = typeof o.mid === 'number' ? o.mid : 0.54;
      const mx = x1 + dx * f, my = y1 + dy * f, hs = o.head || 12;
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(mx + ux * hs * 0.55, my + uy * hs * 0.55);
      c.lineTo(mx - Math.cos(ang - 0.48) * hs * 0.75, my - Math.sin(ang - 0.48) * hs * 0.75);
      c.lineTo(mx - Math.cos(ang + 0.48) * hs * 0.75, my - Math.sin(ang + 0.48) * hs * 0.75);
      c.closePath(); c.fill();
    }
    if (o.pulse != null && !o.dash) {
      const gap = o.gap || 72, spd = o.speed || 88;
      const off = ((o.pulse * spd) % gap + gap) % gap;
      c.fillStyle = '#ffffff';
      for (let s = off; s < len - 8; s += gap) {
        if (s < 8) continue;
        c.beginPath(); c.arc(x1 + ux * s, y1 + uy * s, lw * 0.7, 0, TAU); c.fill();
      }
    }
    c.restore();
  };

  /* 兩點尺寸標線 */
  OL.dimLine = function (c, x1, y1, x2, y2, col, text, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 2) return;
    const nx = -dy / len, ny = dx / len, tk = o.tick || 7;
    c.save(); c.globalAlpha *= a;
    c.strokeStyle = col; c.lineWidth = o.lw || 2.4; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.moveTo(x1 - nx * tk, y1 - ny * tk); c.lineTo(x1 + nx * tk, y1 + ny * tk);
    c.moveTo(x2 - nx * tk, y2 - ny * tk); c.lineTo(x2 + nx * tk, y2 + ny * tk);
    c.stroke();
    c.restore();
    if (text) {
      const off = o.off == null ? 20 : o.off;
      M3.T(c, a, text, (x1 + x2) / 2 + nx * off + (o.dx || 0), (y1 + y2) / 2 + ny * off + (o.dy || 0),
        col, o.size || 21, 'center', o.mono !== false);
    }
  };
})(window);
