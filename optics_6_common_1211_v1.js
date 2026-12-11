/* ==================================================================
   optics_6_common_1211_v1.js ｜ 光的干涉與繞射：全課共用的常數、物理式與畫法（window.OW）
   依賴 work_5_kit（W5）→ mechanics_3_common（M3）。
   之後的動畫只能「新增」函式，不改既有函式的簽名與公式。
   顏色語意（全課一致）：波一 青、波二 珊瑚、疊加結果 黃；亮帶 黃字、暗帶 淡藍字。
   ================================================================== */
(function (root) {
  'use strict';
  if (typeof W5 === 'undefined') return;
  const OW = root.OW = root.OW || {};
  const TAU = Math.PI * 2, clamp01 = W5.clamp01, COL = W5.COL;

  OW.C = { w1: COL.teal, w2: COL.coral, sum: COL.yellow, bright: COL.yellow, dark: '#8fb8ff',
           red: '#ff4d4d', blue: '#4d8dff', wall: '#7b8f87', screen: '#e8e4d8' };
  OW.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);

  /* 理想雙狹縫（縫很窄）：相對亮度 0..1。y＝離中央的距離，dy＝亮帶間距 λL/d（同單位） */
  OW.doubleI = (y, dy) => Math.pow(Math.cos(Math.PI * y / dy), 2);
  /* 單狹縫：u＝a·y/(λL)；u＝±1、±2… 是暗帶，中央亮帶寬度為 u 從 -1 到 1 */
  OW.singleI = u => { if (Math.abs(u) < 1e-6) return 1; const b = Math.PI * u, s = Math.sin(b) / b; return s * s; };
  /* 亮帶間距（公尺）：λ(m)·L(m)/d(m) */
  OW.spacing = (lambda, L, d) => lambda * L / d;

  /* 可見光波長(nm) → 顏色 */
  OW.lightRGB = function (nm) {
    let r = 0, g = 0, b = 0;
    if (nm < 440) { r = (440 - nm) / 60; b = 1; }
    else if (nm < 490) { g = (nm - 440) / 50; b = 1; }
    else if (nm < 510) { g = 1; b = (510 - nm) / 20; }
    else if (nm < 580) { r = (nm - 510) / 70; g = 1; }
    else if (nm < 645) { r = 1; g = (645 - nm) / 65; }
    else r = 1;
    const k = v => Math.round(255 * clamp01(0.18 + 0.82 * v));
    return [k(r), k(g), k(b)];
  };

  /* 屏幕上的條紋：在 (x,y,w,h) 畫一塊屏幕。vertical=true 時條紋位置沿 y 方向變化。
     I(p)＝離屏幕中央 p 像素處的相對亮度 0..1；rgb＝光的顏色；gain<1 可把暗的次亮帶提亮（示意） */
  OW.fringes = function (c, o) {
    const x = o.x, y = o.y, w = o.w, h = o.h, v = !!o.vertical, len = v ? h : w, mid = o.mid == null ? len / 2 : o.mid;
    const rgb = o.rgb || [255, 77, 77], gam = o.gamma || 1, a = o.a == null ? 1 : o.a;
    c.save(); c.globalAlpha *= a;
    c.fillStyle = '#07130f'; c.fillRect(x, y, w, h);
    for (let i = 0; i < len; i += 2) {
      const I = Math.pow(clamp01(o.I(i + 1 - mid)), gam);
      if (I < 0.01) continue;
      c.fillStyle = 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + I.toFixed(3) + ')';
      if (v) c.fillRect(x, y + i, w, Math.min(2, len - i)); else c.fillRect(x + i, y, Math.min(2, len - i), h);
    }
    c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,.45)'; c.strokeRect(x, y, w, h);
    c.restore();
  };
})(window);
