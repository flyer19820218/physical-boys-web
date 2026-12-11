/* ==================================================================
   waves_common_1211_v1.js ｜ 波動單元共用畫法（window.WV）
   ------------------------------------------------------------------
   第一支動畫（waves_1 wtypes）建立；之後的動畫只能「新增」函式，不改既有函式的簽名。
   依賴：work_5_kit_1103_v1.js（W5）→ mechanics_3_common_1126_v1.js（M3）→ 本檔 → 各動畫檔。

   ── 顏色語意（本單元固定，WV.C） ──
     medium 介質（水面、繩、彈簧、空氣分子）白／淡　track 被追蹤的介質點 亮紅 #ff5a4d
     go 波前進方向 黃　vib 介質振動方向 青　dense 密部 珊瑚　rare 疏部 黃

   ── 波的公式（全單元同一套；質點位移一律用 WV.wave 算，不要手擺） ──
     WV.LAMBDA＝240 px　WV.PERIOD＝2 s　WV.SPEED＝λ/T＝120 px/s
     WV.wave(x, t, o) → 位移（橫波：往上為正；縱波：往波前進方向為正）
        y ＝ A·sin(2π(t'/T − d/λ) + phase0)，d＝(x − x0)·dir 是離波源的距離，t'＝t − start
        o：{ A(20), lambda, T, x0 波源位置(0), dir +1 往右傳 | −1 往左傳, start 波源開始振動的時間（null＝一直在振）, phase0 }
        給 start 時：波還沒傳到的點（d > v·t'）和波源後面的點回傳 0，波前從 0 位移開始，畫面連續。
     WV.reached(x, t, o) → 這一點是否已經收到波（start＝null 時恆為 true）
     縱波不穿越：A·2π/λ 要 < 1（λ＝240 時 A < 38）；建議 A ≤ λ/20。

   ── 速查 ──
   文字   WV.L(zh,en)
   水     WV.sea(c,o) 側視海水（表面由 o.surf(x) 決定）　WV.beach(c,o) 沙灘　WV.foam(c,x,y,o) 保麗龍　WV.buoy(c,x,y,o) 浮標
   介質   WV.transRow(c,o) 一列橫波質點（繩＋珠）→ pts　WV.longRow(c,o) 縱波分子列（可多排）→ cols
          WV.spring(c,o) 側視彈簧（縱波，線圈疏密）→ coils　WV.speaker(c,x,y,o) 喇叭（紙盆跟著波源位移）
   標示   WV.dot(c,x,y,o) 追蹤紅點　WV.vibArrow(c,x,y,o) 青色雙箭頭（振動方向）　WV.goArrow(c,x0,y,x1,o) 黃箭頭（前進方向）
          WV.range(c,x,yTop,yBot,o) 虛線標出上下活動範圍　WV.vline(c,x,y0,y1,o) 虛線鉛直參考線（「原本的位置」）
          WV.panel(c,x,y,w,h,o) 小格子外框＋標題（四格比較用）
   ================================================================== */
(function (root) {
  'use strict';
  const WV = root.WV = root.WV || {};
  if (typeof W5 === 'undefined') return;

  const TAU = Math.PI * 2;
  const COL = W5.COL, clamp01 = W5.clamp01, lerp = W5.lerp, hash = W5.hash;

  /* ═══════════ 常數 ═══════════ */
  WV.LAMBDA = 240; WV.PERIOD = 2; WV.SPEED = WV.LAMBDA / WV.PERIOD;
  WV.C = {
    medium: '#f6f3ea', mediumDim: 'rgba(246,243,234,0.55)', track: '#ff5a4d',
    go: COL.yellow, vib: COL.teal, dense: COL.coral, rare: COL.yellow,
    water: ['#2b7ba3', '#0e3850'], waterEdge: '#cdeeff', sand: ['#cdb07a', '#8d7045'], rock: ['#7a5f48', '#4a3a2c']
  };

  /* ═══════════ 小工具 ═══════════ */
  WV.L = (zh, en) => (typeof tr === 'function' ? tr(zh, en) : zh);
  WV.withA = function (c, a, fn) { if (a <= 0.02) return; c.save(); c.globalAlpha *= a; fn(); c.restore(); };

  /* ═══════════ 波的公式 ═══════════ */
  function par(o) {
    o = o || {};
    return { A: o.A == null ? 20 : o.A, lam: o.lambda || WV.LAMBDA, T: o.T || WV.PERIOD, x0: o.x0 || 0, dir: o.dir || 1, start: o.start == null ? null : o.start, ph: o.phase0 || 0 };
  }
  WV.reached = function (x, t, o) {
    const P = par(o); if (P.start == null) return true;
    const d = (x - P.x0) * P.dir, tt = t - P.start;
    return d >= 0 && tt > 0 && d <= tt * P.lam / P.T;
  };
  WV.wave = function (x, t, o) {
    const P = par(o), d = (x - P.x0) * P.dir;
    let tt = t;
    if (P.start != null) { tt = t - P.start; if (d < 0 || tt <= 0 || d > tt * P.lam / P.T) return 0; }
    return P.A * Math.sin(TAU * (tt / P.T - d / P.lam) + P.ph);
  };

  /* ═══════════ 水 ═══════════ */
  /* 側視海水：o { x0(0), x1(960), y0 平均水面, bottom(540), surf(x)→往上位移(0), a, step(4) }；回傳 (x)→水面畫布 y */
  WV.sea = function (c, o) {
    o = o || {};
    const x0 = o.x0 == null ? 0 : o.x0, x1 = o.x1 == null ? 960 : o.x1, y0 = o.y0 == null ? 330 : o.y0, bot = o.bottom == null ? 540 : o.bottom;
    const f = o.surf || (() => 0), st = o.step || 4, Y = x => y0 - f(x);
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      const g = c.createLinearGradient(0, y0 - 40, 0, bot);
      g.addColorStop(0, WV.C.water[0]); g.addColorStop(1, WV.C.water[1]);
      c.beginPath(); c.moveTo(x0, bot);
      for (let x = x0; x <= x1 + 0.1; x += st) c.lineTo(x, Y(x));
      c.lineTo(x1, Y(x1)); c.lineTo(x1, bot); c.closePath(); c.fillStyle = g; c.fill();
      /* 水面亮線 */
      c.save(); c.strokeStyle = WV.C.waterEdge; c.lineWidth = 3; c.lineJoin = 'round';
      c.beginPath(); for (let x = x0; x <= x1 + 0.1; x += st) { if (x === x0) c.moveTo(x, Y(x)); else c.lineTo(x, Y(x)); } c.stroke(); c.restore();
      /* 水裡幾條淡淡的光紋（固定位置，跟著水面起伏一點點） */
      c.save(); c.strokeStyle = 'rgba(205,238,255,0.10)'; c.lineWidth = 2;
      for (let k = 0; k < 3; k++) {
        const yy = y0 + 34 + k * 30;
        c.beginPath();
        for (let x = x0 + 10; x <= x1 - 10; x += 8) { const yv = yy - f(x) * (0.45 - k * 0.12); if (x === x0 + 10) c.moveTo(x, yv); else c.lineTo(x, yv); }
        c.stroke();
      }
      c.restore();
    });
    return Y;
  };

  /* 沙灘（右側）：o { xs 水面與沙灘交界 x, y0 水面, top 沙灘頂面 y, slope 斜坡水平長(170), a }；回傳沙灘頂面 y */
  WV.beach = function (c, o) {
    o = o || {};
    const xs = o.xs == null ? 760 : o.xs, y0 = o.y0 == null ? 330 : o.y0, top = o.top == null ? y0 - 18 : o.top, sl = o.slope || 170;
    const xTop = xs + (y0 - top) / (540 - top) * sl * 2.2;   /* 坡在水面處經過 xs */
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      const g = c.createLinearGradient(0, top, 0, 540);
      g.addColorStop(0, WV.C.sand[0]); g.addColorStop(1, WV.C.sand[1]);
      c.beginPath(); c.moveTo(xs - (540 - y0) / (y0 - top + 0.001) * (xTop - xs), 540);
      c.lineTo(xTop, top); c.lineTo(960, top); c.lineTo(960, 540); c.closePath();
      c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(255,240,205,0.55)'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(xs - (540 - y0) / (y0 - top + 0.001) * (xTop - xs), 540); c.lineTo(xTop, top); c.lineTo(960, top); c.stroke();
      c.fillStyle = 'rgba(90,64,34,0.35)';
      for (let i = 0; i < 46; i++) { const x = lerp(xTop + 6, 954, hash(i + 3)), y = lerp(top + 8, 536, hash(i + 71)); c.fillRect(x, y, 3, 2); }
    });
    return top;
  };

  /* 保麗龍：x,y＝塊的中心落在水面上（一半泡在水裡）；o { w(58), h(24), tilt 弧度, a } */
  WV.foam = function (c, x, y, o) {
    o = o || {}; const w = o.w || 58, h = o.h || 24;
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      c.save(); c.translate(x, y); c.rotate(o.tilt || 0);
      const g = c.createLinearGradient(0, -h * 0.6, 0, h * 0.4);
      g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#d9dfdf');
      W5.rr(c, -w / 2, -h * 0.62, w, h, 5); c.fillStyle = g; c.fill();
      c.strokeStyle = 'rgba(160,175,175,0.9)'; c.lineWidth = 1.6; c.stroke();
      c.fillStyle = 'rgba(150,165,165,0.55)';
      for (let i = 0; i < 14; i++) c.beginPath(), c.arc(-w / 2 + 5 + hash(i + 11) * (w - 10), -h * 0.55 + 4 + hash(i + 29) * (h - 8), 1.5, 0, TAU), c.fill();
      /* 泡在水裡的下半部 */
      c.beginPath(); c.rect(-w / 2 - 2, h * 0.08, w + 4, h); c.clip();
      W5.rr(c, -w / 2, -h * 0.62, w, h, 5); c.fillStyle = 'rgba(43,123,163,0.55)'; c.fill();
      c.restore();
    });
  };

  /* 浮標：x,y＝吃水線位置；o { s 大小倍率(1), tilt, a, lit 頂燈亮度 0..1 } */
  WV.buoy = function (c, x, y, o) {
    o = o || {}; const s = o.s || 1;
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      c.save(); c.translate(x, y); c.rotate(o.tilt || 0); c.scale(s, s);
      c.strokeStyle = '#c9d3d6'; c.lineWidth = 4; c.beginPath(); c.moveTo(0, -18); c.lineTo(0, -52); c.stroke();
      if ((o.lit || 0) > 0.02) W5.glow(c, 0, -56, 26, COL.yellow, 0.7 * o.lit);
      W5.ball(c, 0, -56, 6, COL.yellow);
      c.beginPath(); c.moveTo(-20, 8); c.lineTo(-13, -20); c.lineTo(13, -20); c.lineTo(20, 8); c.closePath();
      const g = c.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, '#ffb070'); g.addColorStop(1, '#d9601e');
      c.fillStyle = g; c.fill();
      c.fillStyle = '#f6f3ea'; c.fillRect(-16, -9, 32, 7);
      c.beginPath(); c.rect(-24, 0, 48, 14); c.fillStyle = 'rgba(43,123,163,0.55)'; c.fill();
      c.restore();
    });
  };

  /* ═══════════ 標示 ═══════════ */
  /* 追蹤紅點：o { r(9), a, col(track), glow(true) } */
  WV.dot = function (c, x, y, o) {
    o = o || {}; const r = o.r || 9, col = o.col || WV.C.track;
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      if (o.glow !== false) W5.glow(c, x, y, r * 2.8, col, 0.45);
      W5.ball(c, x, y, r, col);
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke();
    });
  };

  /* 青色雙箭頭（振動方向）：x,y 中心；o { dir 'v'|'h', len 全長(70), a, lw(4), col(vib) } */
  WV.vibArrow = function (c, x, y, o) {
    o = o || {}; const L = (o.len || 70) / 2, col = o.col || WV.C.vib, lw = o.lw || 4;
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      if (o.dir === 'h') { W5.arrow(c, x, y, x + L, y, col, lw, 13); W5.arrow(c, x, y, x - L, y, col, lw, 13); }
      else { W5.arrow(c, x, y, x, y - L, col, lw, 13); W5.arrow(c, x, y, x, y + L, col, lw, 13); }
    });
  };

  /* 黃箭頭（波前進方向）：從 x0 到 x1（同一個 y）；o { a, lw(6), head(18), label 字, labelY 字的 y(y−28), size(24), col(go) } */
  WV.goArrow = function (c, x0, y, x1, o) {
    o = o || {}; const col = o.col || WV.C.go, a = o.a == null ? 1 : o.a;
    WV.withA(c, a, () => {
      W5.glow(c, (x0 + x1) / 2, y, Math.abs(x1 - x0) * 0.6, col, 0.10);
      W5.arrow(c, x0, y, x1, y, col, o.lw || 6, o.head || 18);
    });
    if (o.label && a > 0.02) { c.save(); c.globalAlpha *= a; W5.label(c, o.label, (x0 + x1) / 2, o.labelY == null ? y - 28 : o.labelY, col, o.size || 24); c.restore(); }
  };

  /* 上下活動範圍：在 yTop、yBot 畫兩條虛線短橫線（寬 w），中間一條細虛線；o { w(96), col(vib), a, phase } */
  WV.range = function (c, x, yTop, yBot, o) {
    o = o || {}; const w = (o.w || 96) / 2, col = o.col || WV.C.vib;
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      c.save(); c.strokeStyle = col; c.lineCap = 'round';
      c.setLineDash([9, 7]); c.lineDashOffset = -(o.phase || 0); c.lineWidth = 3;
      c.beginPath(); c.moveTo(x - w, yTop); c.lineTo(x + w, yTop); c.moveTo(x - w, yBot); c.lineTo(x + w, yBot); c.stroke();
      c.globalAlpha *= 0.5; c.lineWidth = 2; c.setLineDash([4, 6]);
      c.beginPath(); c.moveTo(x - w, yTop); c.lineTo(x - w, yBot); c.moveTo(x + w, yTop); c.lineTo(x + w, yBot); c.stroke();
      c.restore();
    });
  };

  /* 鉛直虛線（「原本的位置」參考線）：o { col(白), a, lw(2.5) } */
  WV.vline = function (c, x, y0, y1, o) {
    o = o || {};
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      c.save(); c.strokeStyle = o.col || 'rgba(246,243,234,0.75)'; c.lineWidth = o.lw || 2.5; c.setLineDash([8, 7]);
      c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); c.restore();
    });
  };

  /* 小格子：外框＋左上標題（四格比較用）；o { title, sub（標題右邊的淡字）, col 框色, a, size(22) } */
  WV.panel = function (c, x, y, w, h, o) {
    o = o || {}; const a = o.a == null ? 1 : o.a;
    WV.withA(c, a, () => {
      W5.rr(c, x, y, w, h, 14); c.fillStyle = 'rgba(11,26,21,0.55)'; c.fill();
      c.strokeStyle = o.col || 'rgba(246,243,234,0.28)'; c.lineWidth = 2; c.stroke();
    });
    if (a > 0.02 && o.title) {
      c.save(); c.globalAlpha *= a;
      const tw = W5.label(c, o.title, x + 16, y + 24, o.titleCol || COL.white, o.size || 22, 'left');
      if (o.sub) W5.label(c, o.sub, x + 30 + tw, y + 24, COL.dim, o.size || 22, 'left');
      c.restore();
    }
  };

  /* ═══════════ 介質 ═══════════ */
  /* 一列橫波質點（繩＋珠）：o { x0, x1, y, n(25), t, wave(WV.wave 的 o), track 被追蹤的索引(null), r 珠半徑(7), line(true), beads(true), a }
     回傳 pts [{x, y, d}]（d 位移，往上為正） */
  WV.transRow = function (c, o) {
    o = o || {}; const n = o.n || 25, r = o.r || 7, pts = [];
    for (let i = 0; i < n; i++) { const x = lerp(o.x0, o.x1, n === 1 ? 0 : i / (n - 1)), d = WV.wave(x, o.t, o.wave); pts.push({ x, y: o.y - d, d }); }
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      if (o.line !== false) {
        c.save(); c.strokeStyle = 'rgba(246,243,234,0.8)'; c.lineWidth = 3; c.lineJoin = 'round';
        c.beginPath();
        for (let x = o.x0; x <= o.x1 + 0.1; x += 3) { const y = o.y - WV.wave(Math.min(x, o.x1), o.t, o.wave); if (x === o.x0) c.moveTo(x, y); else c.lineTo(x, y); }
        c.stroke(); c.restore();
      }
      if (o.beads !== false) pts.forEach((p, i) => { if (i !== o.track) W5.ball(c, p.x, p.y, r, '#e9e4d6'); });
      if (o.track != null && pts[o.track]) WV.dot(c, pts[o.track].x, pts[o.track].y, { r: r + 2 });
    });
    return pts;
  };

  /* 縱波分子列：o { x0, x1, y, n 每排個數(30), rows(1), gap 排距(22), t, wave, track {i, row}（null＝不追蹤）, r(6), a,
                   shade 疏密底色(false)：密部珊瑚、疏部黃，淡淡一層 }
     回傳 cols [{x0 原位, x 現在位置, d}] */
  WV.longRow = function (c, o) {
    o = o || {}; const n = o.n || 30, rows = o.rows || 1, gap = o.gap || 22, r = o.r || 6, cols = [];
    for (let i = 0; i < n; i++) { const xr = lerp(o.x0, o.x1, n === 1 ? 0 : i / (n - 1)), d = WV.wave(xr, o.t, o.wave); cols.push({ x0: xr, x: xr + d, d }); }
    const yTop = o.y - (rows - 1) * gap / 2;
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      if (o.shade) {
        /* 疏密：dξ/dx 負＝壓縮（密）、正＝伸張（疏） */
        const sp = (o.x1 - o.x0) / Math.max(1, n - 1);
        for (let i = 0; i < n - 1; i++) {
          const strain = (cols[i + 1].x - cols[i].x) / sp - 1;
          const col = strain < 0 ? WV.C.dense : WV.C.rare, al = Math.min(0.32, Math.abs(strain) * 0.7);
          c.fillStyle = W5.rgba(col, al); c.fillRect(cols[i].x, yTop - gap * 0.7, cols[i + 1].x - cols[i].x, (rows - 1) * gap + gap * 1.4);
        }
      }
      for (let rI = 0; rI < rows; rI++) {
        const yy = yTop + rI * gap;
        cols.forEach((p, i) => {
          if (o.track && o.track.i === i && (o.track.row || 0) === rI) return;
          const jy = rows > 1 ? (hash(i * 7 + rI * 13) - 0.5) * gap * 0.35 : 0;
          W5.ball(c, p.x, yy + jy, r, '#e9e4d6');
        });
      }
      if (o.track && cols[o.track.i]) WV.dot(c, cols[o.track.i].x, yTop + (o.track.row || 0) * gap, { r: r + 2 });
    });
    return cols;
  };

  /* 側視彈簧（縱波）：o { x0, x1, y, n 圈數(24), h 圈高(46), t, wave, track 圈索引(null), a, lw(3) }
     每一圈的位置＝原位＋WV.wave(原位)；回傳 coils [{x0, x, d}] */
  WV.spring = function (c, o) {
    o = o || {}; const n = o.n || 24, h = o.h || 46, coils = [];
    const sp = (o.x1 - o.x0) / n, loopW = sp * 0.75;
    for (let i = 0; i <= n; i++) { const xr = o.x0 + i * sp, d = WV.wave(xr, o.t, o.wave); coils.push({ x0: xr, x: xr + d, d }); }
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      c.save(); c.lineWidth = o.lw || 3; c.lineJoin = 'round'; c.lineCap = 'round';
      /* 後半圈（淡）、前半圈（亮）分兩次畫，看起來像立體線圈 */
      for (let pass = 0; pass < 2; pass++) {
        c.strokeStyle = pass === 0 ? 'rgba(170,190,196,0.7)' : '#e6edf1';
        for (let i = 0; i < n; i++) {
          c.beginPath();
          const s0 = pass === 0 ? 0 : 0.5, s1 = pass === 0 ? 0.5 : 1;
          for (let k = 0; k <= 10; k++) {
            const s = s0 + (s1 - s0) * k / 10, u = i + s;
            const xr = o.x0 + u * sp, x = xr + WV.wave(xr, o.t, o.wave) + loopW * 0.5 * Math.sin(TAU * s);
            const y = o.y - (h / 2) * Math.cos(TAU * s);
            if (k === 0) c.moveTo(x, y); else c.lineTo(x, y);
          }
          c.stroke();
        }
      }
      c.restore();
      if (o.track != null && coils[o.track]) WV.dot(c, coils[o.track].x, o.y - h / 2, { r: 8 });
    });
    return coils;
  };

  /* 喇叭：x,y 紙盆中心；o { d 紙盆往右的位移 px, s 大小(1), a } */
  WV.speaker = function (c, x, y, o) {
    o = o || {}; const s = o.s || 1, d = o.d || 0;
    WV.withA(c, o.a == null ? 1 : o.a, () => {
      c.save(); c.translate(x, y); c.scale(s, s);
      W5.rr(c, -46, -44, 34, 88, 6); c.fillStyle = '#3c4a52'; c.fill(); c.strokeStyle = '#8da0aa'; c.lineWidth = 2; c.stroke();
      c.beginPath(); c.moveTo(-12, -16); c.lineTo(16 + d, -40); c.lineTo(16 + d, 40); c.lineTo(-12, 16); c.closePath();
      const g = c.createLinearGradient(-12, 0, 16 + d, 0); g.addColorStop(0, '#5d6d75'); g.addColorStop(1, '#b9c6cc');
      c.fillStyle = g; c.fill(); c.strokeStyle = '#dfe7ea'; c.lineWidth = 2; c.stroke();
      c.restore();
    });
  };
})(window);
