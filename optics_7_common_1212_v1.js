/* ==================================================================
   optics_7_common_1212_v1.js ｜ 光的折射與司乃耳定律：全課共用常數、物理式與畫法（window.OR）
   依賴 work_5_kit_1103_v1.js（W5）→ mechanics_3_common_1126_v1.js（M3）。
   設計原則：高中幾何與波動光學，線條清楚、角度與三角形標示明確、不花俏。
   顏色語意（全課一致）：
     入射光／基準光 黃 #ffe066｜快介質波前／折射光 青 #4dd2ff｜慢介質／反射光／警示 珊瑚 #ff8040｜
     幾何輔助／虛像／收束 綠 #33cc99｜法線與界面 淡白虛線／實線。
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const OR = root.OR = root.OR || {};
  const TAU = Math.PI * 2, DEG = Math.PI / 180, clamp01 = W5.clamp01, ease = W5.ease, COL = W5.COL;

  OR.DEG = DEG;
  OR.RAD = 180 / Math.PI;
  OR.C = {
    inc: COL.yellow,
    ref: COL.teal,
    refl: COL.coral,
    aux: COL.green,
    norm: 'rgba(246,243,234,0.52)',
    surf: 'rgba(246,243,234,0.78)',
    air: 'rgba(15,36,29,0.92)',
    water: 'rgba(38,132,178,0.26)',
    glass: 'rgba(92,188,168,0.28)',
    dense: 'rgba(138,112,214,0.26)',
    red: '#ff5252',
    green: '#38d996',
    violet: '#b983ff'
  };

  OR.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  OR.seg = (u, a, b) => clamp01((u - a) / (b - a));
  OR.win = (u, a, b, f) => { f = f || 0.35; return ease(clamp01((u - a) / f)) * ease(clamp01((b - u) / f)); };

  /* 司乃耳定律：給 n1, n2, theta1(rad) → { tir, sin2, th2(rad), thc(rad|null) } */
  OR.snell = function (n1, n2, th1) {
    const s2 = (n1 / n2) * Math.sin(th1);
    const thc = n1 > n2 ? Math.asin(Math.min(1, n2 / n1)) : null;
    if (Math.abs(s2) > 1 + 1e-9) return { tir: true, sin2: s2, th2: Math.PI / 2, thc };
    return { tir: false, sin2: Math.max(-1, Math.min(1, s2)), th2: Math.asin(Math.max(-1, Math.min(1, s2))), thc };
  };

  /* 平行板側移量：厚度 d、入射角 th1(rad)、折射角 th2(rad) */
  OR.lateralShift = (d, th1, th2) => d * Math.sin(th1 - th2) / Math.cos(th2);

  /* 三稜鏡：頂角 A(rad)、折射率 n、第一面入射角 th1(rad)
     回傳 { th2, th1p, tir, th2p, delta }（皆為 rad） */
  OR.prism = function (A, n, th1) {
    const r1 = OR.snell(1, n, th1);
    const th2 = r1.th2;
    const th1p = A - th2;
    const r2 = OR.snell(n, 1, th1p);
    if (r2.tir) return { th2, th1p, tir: true, th2p: Math.PI / 2, delta: null, thc: r2.thc };
    return { th2, th1p, tir: false, th2p: r2.th2, delta: th1 + r2.th2 - A, thc: r2.thc };
  };

  /* 左右雙欄底板（和 optics_6 版面一致：左圖 DX0..DX1，右欄 PX0..PX1） */
  OR.PAN = { dx0: 16, dx1: 622, px0: 636, px1: 944, y0: 62, y1: 522, pcx: 790 };
  OR.panels = function (c, split) {
    const P = OR.PAN;
    if (split === false) {
      c.save();
      c.fillStyle = '#0f241d'; W5.rr(c, 16, P.y0, 928, P.y1 - P.y0, 14); c.fill();
      c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.26)'; c.stroke();
      c.restore();
      return;
    }
    c.save();
    c.fillStyle = '#0f241d'; W5.rr(c, P.dx0, P.y0, P.dx1 - P.dx0, P.y1 - P.y0, 14); c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(163,184,176,0.26)'; c.stroke();
    c.fillStyle = 'rgba(11,26,21,0.82)'; W5.rr(c, P.px0, P.y0, P.px1 - P.px0, P.y1 - P.y0, 14); c.fill();
    c.strokeStyle = 'rgba(163,184,176,0.34)'; c.stroke();
    c.restore();
  };

  /* 頂端步驟說明列（區間不重疊，並用 fitSize 確保膠囊寬度絕不超出 932px） */
  OR.fitSize = function (c, str, maxPx, baseSz, mono) {
    let sz = baseSz || 23;
    while (sz > 18 && W5.tw(c, str, sz, mono) > maxPx) sz -= 1;
    return sz;
  };
  OR.titles = function (c, u, list, cx, y) {
    cx = cx == null ? 480 : cx; y = y == null ? 34 : y;
    list.forEach(it => {
      const a = OR.win(u, it[0], it[1]);
      if (a <= 0.02) return;
      const sz = OR.fitSize(c, it[2], 896, it[4] || 23, false);
      M3.P(c, a, it[2], cx, y, it[3] || COL.white, sz);
    });
  };

  /* 法線（虛線） */
  OR.normalLine = function (c, x1, y1, x2, y2, a, col) {
    a = a == null ? 1 : a;
    if (a <= 0.02) return;
    c.save(); c.globalAlpha *= a;
    c.strokeStyle = col || OR.C.norm; c.lineWidth = 2.2; c.setLineDash([7, 7]);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.restore();
  };

  /* 光線（含中途方向箭頭與選配移動光點，讓靜態幾何也有清楚的光行進方向動感）
     o：{ col, lw, a, dash, mid(0..1 箭頭比例, false 不畫), pulse(t 秒相位, speed, gap) } */
  OR.ray = function (c, x1, y1, x2, y2, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 2) return;
    const ux = dx / len, uy = dy / len, ang = Math.atan2(dy, dx);
    const col = o.col || OR.C.inc, lw = o.lw || 4;
    c.save(); c.globalAlpha *= a;
    c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round';
    if (o.dash) c.setLineDash(o.dash);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    c.setLineDash([]);
    if (o.mid !== false) {
      const f = typeof o.mid === 'number' ? o.mid : 0.56;
      const mx = x1 + dx * f, my = y1 + dy * f, hs = o.head || 13;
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
      for (let s = off; s < len - 10; s += gap) {
        if (s < 10) continue;
        c.beginPath(); c.arc(x1 + ux * s, y1 + uy * s, lw * 0.72, 0, TAU); c.fill();
      }
    }
    c.restore();
  };

  /* 角度弧＋標籤：以 (cx,cy) 為頂點，從 ang1 到 ang2（rad，Canvas 座標：右 0、下 π/2）
     自動走較小的夾角；label 放在角平分線半徑 rLab 處 */
  OR.angleArc = function (c, cx, cy, r, ang1, ang2, col, text, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    let d = ang2 - ang1;
    while (d > Math.PI) d -= TAU;
    while (d < -Math.PI) d += TAU;
    if (Math.abs(d) < 0.015) return;
    c.save(); c.globalAlpha *= a;
    if (o.fill) {
      c.fillStyle = W5.rgba(col, o.fillA || 0.16);
      c.beginPath(); c.moveTo(cx, cy);
      c.arc(cx, cy, r, ang1, ang1 + d, d < 0);
      c.closePath(); c.fill();
    }
    c.strokeStyle = col; c.lineWidth = o.lw || 2.8;
    c.beginPath(); c.arc(cx, cy, r, ang1, ang1 + d, d < 0); c.stroke();
    c.restore();
    if (text) {
      const mid = ang1 + d * 0.5, rl = o.rLab || (r + 22);
      const lx = cx + Math.cos(mid) * rl + (o.dx || 0), ly = cy + Math.sin(mid) * rl + (o.dy || 0);
      M3.T(c, a, text, lx, ly, col, o.size || 22, 'center', o.mono !== false);
    }
  };

  /* 直角記號：頂點 (vx,vy)，兩邊單位方向向量 u1=(u1x,u1y), u2=(u2x,u2y)，邊長 sz */
  OR.rightAngle = function (c, vx, vy, u1x, u1y, u2x, u2y, sz, col, a) {
    a = a == null ? 1 : a;
    if (a <= 0.02) return;
    sz = sz || 13;
    c.save(); c.globalAlpha *= a;
    c.strokeStyle = col || COL.white; c.lineWidth = 2.2;
    c.beginPath();
    c.moveTo(vx + u1x * sz, vy + u1y * sz);
    c.lineTo(vx + (u1x + u2x) * sz, vy + (u1y + u2y) * sz);
    c.lineTo(vx + u2x * sz, vy + u2y * sz);
    c.stroke();
    c.restore();
  };

  /* 兩點之間的尺寸標線 */
  OR.dimLine = function (c, x1, y1, x2, y2, col, text, o) {
    o = o || {};
    const a = o.a == null ? 1 : o.a;
    if (a <= 0.02) return;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy);
    if (len < 2) return;
    const nx = -dy / len, ny = dx / len, tk = o.tick || 8;
    c.save(); c.globalAlpha *= a;
    c.strokeStyle = col; c.lineWidth = o.lw || 2.6; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.moveTo(x1 - nx * tk, y1 - ny * tk); c.lineTo(x1 + nx * tk, y1 + ny * tk);
    c.moveTo(x2 - nx * tk, y2 - ny * tk); c.lineTo(x2 + nx * tk, y2 + ny * tk);
    c.stroke();
    c.restore();
    if (text) {
      const off = o.off == null ? 20 : o.off;
      const mx = (x1 + x2) / 2 + nx * off + (o.dx || 0), my = (y1 + y2) / 2 + ny * off + (o.dy || 0);
      M3.T(c, a, text, mx, my, col, o.size || 22, o.align || 'center', o.mono !== false);
    }
  };

  /* 觀察者的眼睛（簡潔側視／俯視圖示，面向 dirRad 方向接收光線） */
  OR.eye = function (c, x, y, dirRad, a, scale) {
    a = a == null ? 1 : a;
    if (a <= 0.02) return;
    const k = scale || 1, sp = 0.42;
    c.save(); c.globalAlpha *= a;
    c.translate(x, y); c.rotate(dirRad);
    c.strokeStyle = COL.white; c.lineWidth = 2.6 * k; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(0, 0); c.lineTo(26 * k * Math.cos(sp), 26 * k * Math.sin(sp));
    c.moveTo(0, 0); c.lineTo(26 * k * Math.cos(-sp), 26 * k * Math.sin(-sp));
    c.stroke();
    c.fillStyle = COL.teal;
    c.beginPath(); c.ellipse(17 * k, 0, 4.2 * k, 7.5 * k, 0, 0, TAU); c.fill();
    c.fillStyle = '#0b1a15';
    c.beginPath(); c.ellipse(18.2 * k, 0, 2.2 * k, 4.2 * k, 0, 0, TAU); c.fill();
    c.restore();
  };
})(window);
