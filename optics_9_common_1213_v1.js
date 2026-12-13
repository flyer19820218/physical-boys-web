/* ==================================================================
   optics_9_common_1213_v1.js ｜ 光的本質、光速測量與生活光學：全課共用常數與畫法（window.ON）
   依賴 work_5_kit_1103_v1.js（W5）→ mechanics_3_common_1126_v1.js（M3）。
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const ON = root.ON = root.ON || {};
  const TAU = Math.PI * 2, clamp01 = W5.clamp01, ease = W5.ease, COL = W5.COL;

  ON.C = {
    yellow: COL.yellow,
    teal: COL.teal,
    coral: COL.coral,
    green: COL.green,
    white: COL.white,
    dim: COL.dim,
    violet: '#c58aff',
    red: '#ff5c5c'
  };

  ON.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  ON.seg = (u, a, b) => clamp01((u - a) / (b - a));
  ON.win = (u, a, b, f) => { f = f || 0.35; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };

  /* 左右雙欄底板（與 optics_7 / optics_8 統一） */
  ON.PAN = { dx0: 16, dx1: 622, px0: 636, px1: 944, y0: 62, y1: 522, pcx: 790 };
  ON.panels = function (c, split) {
    const P = ON.PAN;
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
  ON.fitSize = function (c, str, maxPx, baseSz, mono) {
    let sz = baseSz || 23;
    while (sz > 18 && W5.tw(c, str, sz, mono) > maxPx) sz -= 1;
    return sz;
  };
  ON.titles = function (c, u, list, cx, y) {
    cx = cx == null ? 480 : cx; y = y == null ? 34 : y;
    list.forEach(it => {
      const a = ON.win(u, it[0], it[1]);
      if (a <= 0.02) return;
      const sz = ON.fitSize(c, it[2], 896, it[4] || 23, false);
      M3.P(c, a, it[2], cx, y, it[3] || COL.white, sz);
    });
  };

  /* 直線光束（含中段方向箭頭與移動光點） */
  ON.ray = function (c, x1, y1, x2, y2, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 2) return;
    const ux = dx / len, uy = dy / len, ang = Math.atan2(dy, dx);
    const col = o.col || COL.yellow, lw = o.lw || 3.6;
    c.save(); c.globalAlpha *= a;
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    if (o.dash) c.setLineDash(o.dash);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.setLineDash([]);
    if (o.mid !== false && len > 30) {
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
      const gap = o.gap || 68, spd = o.speed || 90;
      const off = ((o.pulse * spd) % gap + gap) % gap;
      c.fillStyle = '#ffffff';
      for (let s = off; s < len - 8; s += gap) {
        if (s < 8) continue;
        c.beginPath(); c.arc(x1 + ux * s, y1 + uy * s, lw * 0.68, 0, TAU); c.fill();
      }
    }
    c.restore();
  };

  /* 沿任意線段繪製正弦橫波（用於薄膜相位反轉與偏振展示） */
  ON.waveRay = function (c, x1, y1, x2, y2, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 4) return;
    const ux = dx / len, uy = dy / len, nx = -uy, ny = ux;
    const lam = o.lam || 36, amp = o.amp == null ? 10 : o.amp, ph = o.ph || 0;
    c.save(); c.globalAlpha *= a;
    c.strokeStyle = o.col || COL.yellow; c.lineWidth = o.lw || 3.0; c.lineCap = 'round';
    c.beginPath();
    const steps = Math.max(24, Math.round(len / 2.5));
    for (let i = 0; i <= steps; i++) {
      const s = (i / steps) * len;
      const w = Math.sin((s / lam) * TAU + ph) * amp;
      const px = x1 + ux * s + nx * w, py = y1 + uy * s + ny * w;
      if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.stroke();
    c.restore();
  };

  /* 可見光波長 400..700 nm → 黑板高對比 RGB */
  ON.wavelengthRGB = function (nm) {
    const t = Math.max(400, Math.min(700, nm));
    let r = 0, g = 0, b = 0;
    if (t < 440) { r = (440 - t) / 40 * 0.75 + 0.2; g = 0.22; b = 1; }
    else if (t < 490) { r = 0.15; g = (t - 440) / 50; b = 1; }
    else if (t < 510) { r = 0.15; g = 1; b = (510 - t) / 20; }
    else if (t < 580) { r = (t - 510) / 70; g = 1; b = 0.18; }
    else if (t < 645) { r = 1; g = (645 - t) / 65 * 0.85 + 0.12; b = 0.16; }
    else { r = 1; g = 0.22; b = 0.22; }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  };
  ON.rgbStr = function (rgb, a) {
    return a == null ? 'rgb(' + rgb.join(',') + ')' : 'rgba(' + rgb.join(',') + ',' + a + ')';
  };

  /* 垂直入射薄膜雙光束干涉相對反射強度（0..1）與相位反轉次數
     n1: 上層(空氣=1), n2: 薄膜, n3: 底層(空氣=1 或 玻璃=1.55) */
  ON.filmInfo = function (dNm, lamNm, n1, n2, n3) {
    const flip1 = n1 < n2 - 1e-6 ? 1 : 0;
    const flip2 = n2 < n3 - 1e-6 ? 1 : 0;
    const noBack = Math.abs(n2 - n3) < 1e-4;
    if (noBack) return { R: 0.25, flip1, flip2, netFlip: flip1, dPhi: 0, noBack: true };
    const netFlip = (flip1 + flip2) % 2; /* 1 代表兩束差半波 π，0 代表同相 */
    const dPhi = (4 * Math.PI * n2 * dNm) / lamNm + (netFlip ? Math.PI : 0);
    const R = Math.pow(Math.cos(dPhi / 2), 2);
    return { R, flip1, flip2, netFlip, dPhi, noBack: false };
  };
})(window);
