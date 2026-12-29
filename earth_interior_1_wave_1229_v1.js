/* ==================================================================
   earth_interior_1 分頁一「地震波透視」寫實重畫（2026-12-29）
   只換畫面：步驟、按鈕、黃框、狀態（pd、sd、w、zoom、real、lp、rev、found、sStop）、波速資料、圖的刻度都沿用原檔；
   畫錯時自動退回原本的 swDraw。
   波前：用同一組波速資料（SW_V）做射線追蹤，算出「震波出發後第幾秒傳到哪裡」，中間那一點就是原本的亮點。
   ================================================================== */
(function () {
  'use strict';
  const E = window.EI1Art; if (!E || typeof LABS === 'undefined' || !LABS.sw) return;
  const { clamp, smooth, label, lines } = E, W = 960, H = 540, YEL = '#ffe066', WHT = '#f6f3ea', CP = '#55e9ff', CS = '#ff8fb8', CC = '#ffe08a', CM = '#ffb38a', CK = '#fff2a8';
  const g = { C: SW.C, R: SW.R, ang: SW.ANG, e: [34, -30] }, fm = (SW.RE - SW.MOHO) / SW.RE, fc = (SW.RE - SW.CMB) / SW.RE, X0 = SW.C.x, LP = { x: 95, y: 382, r: 80 };
  const unk = () => E.wedge('swU', g, [[1, 0, 'unknown']], W, H), lay = () => E.wedge('swL', g, [[1, fm, 'crust'], [fm, fc, 'mantle'], [fc, 0, 'core']], W, H);

  /* ── 射線追蹤：每一條射線守住 p＝r·sin i／v；每 DT 秒記一次位置 ── */
  const DT = 2, FR = {};
  function fronts(k) {
    if (FR[k]) return FR[k];
    const rays = [], n = 60, pm = (SW.RE - SW.MOHO) / swV(k, SW.MOHO, 1) * 0.985, tmax = k === 'P' ? 640 : 480, sub = 4, h = DT / sub;
    for (let j = 0; j <= n; j++) { const p = pm * j / n, A = []; let r = SW.RE, th = 0, dir = -1, dead = false;
      for (let i = 0; i * DT <= tmax; i++) { A.push(dead ? null : [r, th]); for (let q = 0; q < sub && !dead; q++) { const d = SW.RE - r, v = swV(k, Math.max(0, d), dir < 0 ? 1 : 0), s = p * v / Math.max(r, 1); if (dir < 0 && s >= 0.9998) { dir = 1; continue; } const c = Math.max(0.02, Math.sqrt(Math.max(0, 1 - s * s))); let r1 = r + dir * v * c * h;
        /* 剛好跨過交界：先停在交界上，下一小步再換成另一邊的速度 */
        for (const b of [SW.MOHO, SW.CMB]) { const rb = SW.RE - b; if (dir < 0 && r > rb + 1e-6 && r1 < rb) r1 = rb; }
        if (r1 < 0) r1 = 0; th += Math.min(1, s) * v / Math.max(r, 1) * h; r = r1; if (r > SW.RE || (dir > 0 && r > SW.RE - 60) || (k === 'S' && r <= SW.RE - SW.CMB + 1e-6)) dead = true; } }
      rays.push(A); }
    return (FR[k] = rays);
  }
  /* 把出發後 sec 秒的波前接成路徑；d＝中間那一點的深度（對齊亮點） */
  function frontPath(c, k, sec, d) {
    const R = fronts(k), f = sec / DT, i = Math.floor(f), q = f - i, sc = SW.R / SW.RE; c.beginPath();
    for (const m of [1, -1]) { let px = X0, py = swY(d); if (d >= 0) c.moveTo(px, py); let on = d >= 0;
      for (let j = 1; j < R.length; j++) { const a = R[j][i], b = R[j][i + 1]; if (!a || !b) { on = false; continue; } const r = (a[0] + (b[0] - a[0]) * q) * sc, th = a[1] + (b[1] - a[1]) * q, x = X0 + m * r * Math.sin(th), y = SW.C.y - r * Math.cos(th); if (on && Math.hypot(x - px, y - py) < 20) c.lineTo(x, y); else c.moveTo(x, y); on = true; px = x; py = y; } }
  }
  function wave(c, t, L) {
    /* 走過的路 */
    for (const [d, col, o] of [[L.pd, CP, -4], [L.sd, CS, 4]]) if (d > 0) { c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(16,24,28,0.5)'; c.lineWidth = 5; c.beginPath(); c.moveTo(X0 + o, SW.top); c.lineTo(X0 + o, swY(d)); c.stroke(); c.strokeStyle = col; c.lineWidth = 2.8; c.setLineDash([2, 6]); c.beginPath(); c.moveTo(X0 + o, SW.top); c.lineTo(X0 + o, swY(d)); c.stroke(); c.restore(); }
    if (!L.w) return;
    const k = L.w, d = k === 'P' ? L.pd : L.sd, y = swY(d), col = k === 'P' ? CP : CS, fade = k === 'S' ? 1 - L.sStop : 1;
    c.save(); c.globalAlpha = fade; E.facePath(c, g); c.clip(); c.lineJoin = c.lineCap = 'round';
    /* 後面跟著的波（比較淡），最前面的波前最亮 */
    for (const [lag, a, w] of [[36, 0.16, 2], [24, 0.28, 2.2], [12, 0.46, 2.4]]) { const s = L.real - lag; if (s <= 0) continue; frontPath(c, k, s, -1); c.globalAlpha = fade * a; c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
    if (L.real > 0) { frontPath(c, k, L.real, d); for (const [w, a, cc] of [[15, 0.13, col], [8, 0.26, col], [3.4, 1, col], [1.2, 0.9, '#ffffff']]) { c.globalAlpha = fade * a; c.strokeStyle = cc; c.lineWidth = w; c.stroke(); } }
    c.globalCompositeOperation = 'lighter'; c.globalAlpha = fade; kBlob(c, col, X0, y, 34, 0.55); c.restore();
    c.save(); c.globalAlpha = fade; c.fillStyle = 'rgba(12,30,36,0.7)'; c.beginPath(); c.arc(X0, y, 8.5, 0, 6.3); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(X0, y, 6.5, 0, 6.3); c.fill(); c.fillStyle = 'rgba(255,255,255,0.85)'; c.beginPath(); c.arc(X0 - 2, y - 2, 2.2, 0, 6.3); c.fill(); c.restore();
    if (L.sStop > 0) { const a = clamp(L.sStop * 2, 0, 1); for (const [w, cc] of [[8, `rgba(40,14,24,${a * 0.8})`], [4, `rgba(255,143,184,${a})`]]) { c.save(); c.lineCap = 'round'; c.strokeStyle = cc; c.lineWidth = w; c.beginPath(); c.moveTo(X0 - 10, y - 10); c.lineTo(X0 + 10, y + 10); c.moveTo(X0 + 10, y - 10); c.lineTo(X0 - 10, y + 10); c.stroke(); c.restore(); } }
  }
  /* 地震：地面上一圈一圈的震動＋星形記號 */
  function quake(c, t, L) {
    c.save(); E.capPath(c, g); c.clip(); const go = L.w ? 1 : 0.5; for (let i = 0; i < 3; i++) { const u = (t * (L.w ? 0.9 : 0.4) + i / 3) % 1; c.strokeStyle = `rgba(255,86,58,${go * (1 - u)})`; c.lineWidth = 2.6; c.beginPath(); c.ellipse(X0 + 6, SW.top - 5, 8 + u * 62, 3 + u * 18, 0, 0, 6.3); c.stroke(); } c.restore();
    c.save(); c.translate(X0, SW.top - 14); const st = r => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = i % 2 ? r * 0.44 : r, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(q * Math.cos(a), q * Math.sin(a)); } c.closePath(); };
    c.lineJoin = 'round'; st(15); c.strokeStyle = '#5c1d12'; c.lineWidth = 6; c.stroke(); const G = c.createLinearGradient(0, -15, 0, 14); G.addColorStop(0, '#fff3a6'); G.addColorStop(1, '#ffc42e'); c.fillStyle = G; c.fill(); c.restore();
  }
  function earth(c, t, L, rv) {
    if (rv < 1) c.drawImage(unk(), 0, 0, W, H);
    if (rv > 0) { c.save(); c.globalAlpha = rv; c.drawImage(lay(), 0, 0, W, H); c.restore();
      /* 地核的光照到地函底部，慢慢明暗 */
      c.save(); c.globalAlpha = rv * (0.8 + 0.2 * Math.sin(t * 1.1)); E.facePath(c, g); c.clip(); c.globalCompositeOperation = 'lighter'; c.drawImage(E.cached('swGlow', () => { const S = E.canvas(W, H), k = S.getContext('2d'), R = SW.R * fc, q = k.createRadialGradient(X0, SW.C.y, 0, X0, SW.C.y, R + 70); q.addColorStop(0, 'rgba(255,226,150,0.26)'); q.addColorStop(R / (R + 70), 'rgba(255,150,60,0.2)'); q.addColorStop(1, 'rgba(255,110,40,0)'); k.fillStyle = q; k.fillRect(0, 0, W, H); return S; }), 0, 0); c.restore(); }
    E.edges(c, g);
    c.drawImage(E.cap('sw', g, W, H), 0, 0, W, H);
    /* 找到的交界 */
    const fl = L.cur && L.cur.n === 'reveal' ? 0.6 + 0.4 * Math.sin(t * 9) : 1;
    for (const [on, f, w, ds] of [[L.found.m, fm, 2, [6, 5]], [L.found.c, fc, 3, [9, 6]]]) if (on) { c.save(); E.shellLine(c, g, SW.R * f); if (f === fc) { c.strokeStyle = 'rgba(30,18,12,0.5)'; c.lineWidth = w + 2.4; c.stroke(); } c.setLineDash(ds); c.strokeStyle = `rgba(255,224,102,${0.95 * fl})`; c.lineWidth = w; c.stroke(); c.restore(); }
  }
  /* 放大鏡：地表下 0～100 km（移到剖面左下方的空位，不遮住剖面） */
  function loupe(c, t, L, rv) {
    if (L.lp <= 0.01) return;
    const O = LP, r = O.r, top = O.y - r + 26, bot = O.y + r, yk = d => top + (bot - top) * d / 100, l = O.x - r, w = r * 2, xw = O.x - 30, hh = bot - top;
    c.save(); c.globalAlpha = L.lp; for (const [lw, col] of [[4, 'rgba(18,26,28,0.55)'], [2, YEL]]) { c.strokeStyle = col; c.lineWidth = lw; c.setLineDash([6, 5]); c.beginPath(); c.moveTo(X0 - 10, SW.top + 6); c.lineTo(O.x + 26, O.y - r + 2); c.stroke(); } c.setLineDash([]);
    c.fillStyle = 'rgba(6,14,18,0.35)'; c.beginPath(); c.arc(O.x + 3, O.y + 5, r + 6, 0, 6.3); c.fill();
    c.save(); c.beginPath(); c.arc(O.x, O.y, r, 0, 6.3); c.clip();
    c.drawImage(E.cached('swLp0', () => { const S = E.canvas(w, w), k = S.getContext('2d'), q = k.createLinearGradient(0, 0, 0, 26); q.addColorStop(0, '#6fb0d6'); q.addColorStop(1, '#d6ebf0'); k.fillStyle = q; k.fillRect(0, 0, w, 28); k.drawImage(E.tile('unknown', w, hh, { k0: 0, k1: 0.12 }), 0, 26); return S; }), l, O.y - r);
    if (rv > 0) { c.save(); c.globalAlpha *= rv; c.drawImage(E.tile('crust', w, Math.ceil(yk(40) - top), { s: 1.8 }), l, top); c.drawImage(E.tile('mantle', w, Math.ceil(bot - yk(40)), { k0: 0.3, k1: 0.42 }), l, yk(40)); c.restore(); }
    /* 地面（山丘和樹只是示意） */
    c.drawImage(E.cached('swLpG', () => { const S = E.canvas(w, 26), k = S.getContext('2d'), f = x => 17 - 5 * Math.sin(x * 0.045 + 0.4) - 2.4 * Math.sin(x * 0.13); k.fillStyle = '#5f9a4c'; k.beginPath(); k.moveTo(0, 26); for (let x = 0; x <= w; x += 2) k.lineTo(x, f(x)); k.lineTo(w, 26); k.fill(); for (let i = 0; i < 90; i++) { const x = E.hash(i * 1.9) * w, s = 1.5 + 2 * E.hash(i * 4.3), y = f(x) + E.hash(i * 2.7) * 6; k.fillStyle = ['#3d7434', '#4f8a3f', '#2f602c'][i % 3]; k.beginPath(); k.arc(x, y, s, 0, 6.3); k.fill(); } return S; }), l, top - 23);
    if (L.found.m) for (const [lw, col, ds] of [[5, 'rgba(30,18,12,0.5)', []], [2.6, YEL, [7, 5]]]) { c.setLineDash(ds); c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); c.moveTo(l, yk(40)); c.lineTo(l + w, yk(40)); c.stroke(); } c.setLineDash([]);
    if (L.pd > 0) { c.strokeStyle = CP; c.lineWidth = 3; c.lineCap = 'round'; c.setLineDash([2, 6]); c.beginPath(); c.moveTo(xw, top); c.lineTo(xw, yk(Math.min(100, L.pd))); c.stroke(); c.setLineDash([]); }
    if (L.w === 'P' && L.pd <= 100) { const y = yk(L.pd); c.save(); for (const [o, a, lw] of [[-20, 0.2, 2], [-10, 0.42, 2.4], [0, 0.22, 11], [0, 1, 3.4]]) { if (y + o < top) continue; c.globalAlpha = L.lp * a; c.strokeStyle = CP; c.lineWidth = lw; c.beginPath(); c.moveTo(l, y + o); c.lineTo(l + w, y + o); c.stroke(); } c.globalAlpha = L.lp; c.globalCompositeOperation = 'lighter'; kBlob(c, CP, xw, y, 24, 0.6); c.restore(); c.fillStyle = CP; c.beginPath(); c.arc(xw, y, 7, 0, 6.3); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(xw - 2, y - 2, 2.2, 0, 6.3); c.fill(); }
    /* 深度刻度 */
    c.font = 'bold 22px "Noto Sans TC", "JetBrains Mono"'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    const tk = d => O.x + Math.sqrt(Math.max(0, r * r - Math.pow(yk(d) - O.y, 2))) - 4; c.strokeStyle = WHT; c.lineWidth = 2; for (const d of [20, 40, 60, 80]) { c.beginPath(); c.moveTo(tk(d) - 10, yk(d)); c.lineTo(tk(d), yk(d)); c.stroke(); }
    for (const d of [40, 80]) { const x = Math.min(tk(d) - 6, O.x + 64), y = yk(d) - 6; c.strokeStyle = 'rgba(22,20,18,0.85)'; c.lineWidth = 5; c.strokeText(d + ' km', x, y); c.fillStyle = WHT; c.fillText(d + ' km', x, y); }
    const G = c.createRadialGradient(O.x - r * 0.35, O.y - r * 0.45, r * 0.3, O.x, O.y, r); G.addColorStop(0, 'rgba(255,255,255,0.1)'); G.addColorStop(0.55, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(8,14,18,0.3)'); c.fillStyle = G; c.fillRect(l, O.y - r, w, w); c.restore();
    /* 金屬框 */
    const M = c.createLinearGradient(O.x - r, O.y - r, O.x + r, O.y + r); M.addColorStop(0, '#fbf3dc'); M.addColorStop(0.35, '#b9a477'); M.addColorStop(0.6, '#efe2bd'); M.addColorStop(1, '#7d6a45'); c.strokeStyle = '#33291a'; c.lineWidth = 8; c.beginPath(); c.arc(O.x, O.y, r + 1, 0, 6.3); c.stroke(); c.strokeStyle = M; c.lineWidth = 5.5; c.stroke();
    c.restore();
    if (L.lp > 0.5) { const s = L.rev > 0.5 ? (tr('zh', 'en') === 'zh' ? ['放大：地殼大約', '只有 40 km 厚'] : ['Zoom: the crust', 'is only about', '40 km thick']) : (tr('zh', 'en') === 'zh' ? ['放大：', '地表下 0～100 km'] : ['Zoom:', 'top 100 km']); lines(c, s, 106, O.y + r + (s.length > 2 ? 25 : 31), YEL, 'center', { lh: s.length > 2 ? 22 : 26, bg: 'rgba(16,34,32,0.6)' }); }
  }

  /* 波速—深度圖：座標範圍、比例與原檔相同 */
  function graph(c, t, L, rv) {
    const G = SW.G, xmax = 100 * Math.pow(SW.RE / 100, 1 - L.zoom), X = d => G.x0 + (G.x1 - G.x0) * d / xmax, Y = v => G.y0 - (G.y0 - G.y1) * v / G.vmax, NP = { plate: false };
    E.panel(c, G.x0 - 48, G.y1 - 18, G.x1 - G.x0 + 64, G.y0 - G.y1 + 82);
    if (rv > 0) { c.save(); c.globalAlpha = 0.24 * rv; [[0, 40, '#e5c26f'], [40, 2900, '#e0603a'], [2900, SW.RE, '#ffc53d']].forEach(([a, b, col]) => { const xa = X(a), xb = Math.min(G.x1, X(b)); if (xb > xa) { c.fillStyle = col; c.fillRect(xa, G.y1, xb - xa, G.y0 - G.y1); } }); c.restore(); }
    const step = xmax <= 120 ? 20 : xmax <= 600 ? 100 : xmax <= 2500 ? 500 : 1000;
    c.lineWidth = 1; c.strokeStyle = 'rgba(200,232,232,0.13)'; for (let v = 2; v <= G.vmax; v += 2) { c.beginPath(); c.moveTo(G.x0, Y(v)); c.lineTo(G.x1, Y(v)); c.stroke(); } for (let d = step; d <= xmax + 1e-6; d += step) { c.beginPath(); c.moveTo(X(d), G.y1); c.lineTo(X(d), G.y0); c.stroke(); }
    c.strokeStyle = 'rgba(246,243,234,0.9)'; c.lineWidth = 2.2; c.lineCap = 'butt'; c.beginPath(); c.moveTo(G.x0, G.y1 - 8); c.lineTo(G.x0, G.y0); c.lineTo(G.x1 + 6, G.y0); c.stroke();
    c.fillStyle = WHT; c.font = 'bold 22px "Noto Sans TC", "JetBrains Mono"'; c.textBaseline = 'alphabetic'; c.textAlign = 'right';
    for (let v = 0; v <= G.vmax; v += 4) c.fillText(String(v), G.x0 - 9, Y(v) + (v ? 8 : 4));
    /* 橫軸：刻度每一格都有，數字太擠時隔一個寫一個 */
    c.textAlign = 'center'; const every = X(step) - X(0) < c.measureText(String(step)).width + 12 ? 2 : 1;
    for (let d = 0, i = 0; d <= xmax + 1e-6; d += step, i++) { const x = X(d); c.beginPath(); c.moveTo(x, G.y0); c.lineTo(x, G.y0 + 6); c.stroke(); if (i % every === 0) c.fillText(String(d), Math.min(x, 940 - c.measureText(String(d)).width / 2), G.y0 + 27); }
    c.textAlign = 'left';
    label(c, tr('波速（km/s）', 'Speed (km/s)'), G.x0 - 44, G.y1 - 27, WHT, 'left', NP);
    label(c, tr('深度（km）', 'Depth (km)'), G.x1 + 6, G.y0 + 53, WHT, 'right', NP);
    if (L.zoom > 0.02) label(c, tr('放大：0～100 km', 'Zoomed: 0–100 km'), G.x0 + 118, G.y1 + 12, YEL, 'center', NP);

    const curve = (k, dmax, col) => {
      if (dmax <= 0) return; const P = SW_V[k], lim = Math.min(dmax, xmax), pts = [[0, P[0][1]]];
      for (let i = 1; i < P.length; i++) { const a = P[i - 1], b = P[i]; if (a[0] >= lim && b[0] > a[0]) break; if (b[0] <= lim) pts.push(b); else { pts.push([lim, swV(k, lim, 0)]); break; } } /* 資料點之間本來就是直線 */
      c.save(); c.beginPath(); c.rect(G.x0, G.y1 - 10, G.x1 - G.x0 + 2, G.y0 - G.y1 + 12); c.clip(); c.lineJoin = c.lineCap = 'round'; c.beginPath(); pts.forEach(([d, v], i) => i ? c.lineTo(X(d), Y(v)) : c.moveTo(X(d), Y(v)));
      c.strokeStyle = col; for (const [w, a] of [[11, 0.14], [6.5, 0.25], [3.6, 1]]) { c.globalAlpha = a; c.lineWidth = w; c.stroke(); } c.restore();
      if (L.w === k) { const x = Math.min(G.x1, X(lim)), y = Y(swV(k, Math.min(dmax, SW.RE), 0)); c.save(); c.globalCompositeOperation = 'lighter'; kBlob(c, col, x, y, 22, 0.6); c.restore(); c.fillStyle = col; c.beginPath(); c.arc(x, y, 6.5, 0, 6.3); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x - 1.8, y - 1.8, 2.2, 0, 6.3); c.fill(); }
    };
    curve('P', L.pd, CP); curve('S', L.sd, CS);
    if (L.sd >= SW.CMB - 0.5 && X(SW.CMB) <= G.x1) { const x = X(SW.CMB); c.save(); c.setLineDash([5, 5]); c.strokeStyle = CS; c.lineWidth = 2.8; c.beginPath(); c.moveTo(x, Y(7.3)); c.lineTo(x, G.y0); c.stroke(); c.restore(); }
    const pn = tr('P 波', 'P wave'), sn = tr('S 波', 'S wave');
    if (L.pd > 300 && L.zoom < 0.05) label(c, pn, Math.max(G.x0 + 82, X(Math.min(L.pd, 1700)) - 18), Y(swV('P', Math.min(L.pd, 1700), 0)) - 14, CP, 'right', NP);
    if (L.sd > 300) label(c, sn, X(Math.min(L.sd, 1700)) - 14, Y(swV('S', Math.min(L.sd, 1700), 0)) + 30, CS, 'left', NP);
    if (L.zoom > 0.98 && L.pd > 50) label(c, pn, X(Math.min(L.pd, 90)) - 4, Y(swV('P', Math.min(L.pd, 90), 0)) - 16, CP, 'right', NP);

    if (L.rev > 0) {
      const x2 = X(SW.CMB), zh = tr('zh', 'en') === 'zh'; c.save(); c.globalAlpha = clamp(L.rev * 2, 0, 1); c.strokeStyle = YEL; c.setLineDash([6, 5]); c.lineWidth = 2; c.beginPath(); c.moveTo(x2, G.y1); c.lineTo(x2, G.y0); c.stroke(); c.setLineDash([]);
      for (const [w, col] of [[6, 'rgba(20,24,20,0.6)'], [3, YEL]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.ellipse(x2, Y(10.8), 15, 50, 0, 0, 6.3); c.stroke(); c.beginPath(); c.ellipse(G.x0 + 3, Y(7.4), 11, 22, 0, 0, 6.3); c.stroke(); } c.restore();
      if (L.rev > 0.4) { c.save(); c.globalAlpha = smooth(0.4, 0.5, L.rev);
        lines(c, zh ? ['古氏不連續面', '（約 2900 km）'] : ['Gutenberg', '(~2900 km)'], x2 + 104, G.y1 + 13, YEL, 'center', { lh: 25 });
        const b = lines(c, zh ? ['莫氏不連續面', '（約 40 km）'] : ['Moho', '(~40 km)'], 456, 322, YEL, 'center', { lh: 26 });
        for (const [w, col] of [[4.5, 'rgba(16,26,24,0.7)'], [2, YEL]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(b.x + b.w, 314); c.lineTo(G.x0 - 7, Y(7.4) + 8); c.stroke(); }
        label(c, tr('地函', 'Mantle'), (X(40) + x2) / 2, G.y0 - 12, CM, 'center', NP); label(c, tr('地核', 'Core'), (x2 + G.x1) / 2, G.y0 - 12, CC, 'center', NP); c.restore(); }
    }
  }

  function draw(c, t, dt, L) {
    const rv = clamp(L.rev * 1.6 - 0.3, 0, 1); c.drawImage(E.space(W, H), 0, 0);
    if (rv === 0) lay(); /* 先把分層的貼圖算好，之後才不會卡一下 */
    earth(c, t, L, rv); quake(c, t, L); wave(c, t, L);
    label(c, tr('地震發生的地方', 'Earthquake'), 314, 32, YEL, 'left');
    if (rv > 0.3) { c.save(); c.globalAlpha = smooth(0.3, 0.5, rv);
      for (const [zh, en, col, a, r, x, y] of [['地殼', 'Crust', CC, 0.37, SW.R - 1.6, 464, 122], ['地函', 'Mantle', CM, 0.3, SW.R * 0.78, 426, 214], ['地核', 'Core', CK, 0.24, SW.R * fc * 0.6, 364, 412]]) { const p = E.at(g, a, r); for (const [w, cc] of [[4.6, 'rgba(18,24,24,0.7)'], [2.2, col]]) { c.strokeStyle = c.fillStyle = cc; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(x - 6, y - 8); c.stroke(); c.beginPath(); c.arc(p[0], p[1], w * 0.9 + 1.4, 0, 6.3); c.fill(); } label(c, tr(zh, en), x, y, col, 'left'); } c.restore(); }
    loupe(c, t, L, rv); graph(c, t, L, rv);
    /* 讀數（文字同原檔） */
    const RX = 742;
    if (L.w) { const k = L.w, d = k === 'P' ? L.pd : L.sd, v = L.sStop > 0 ? 0 : swV(k, Math.min(d, SW.RE), 0), m = Math.floor(L.real / 60), s = Math.round(L.real % 60);
      label(c, tr(`${k} 波　深度 ${Math.round(d)} km　速度 ${v.toFixed(1)} km/s`, `${k} wave  depth ${Math.round(d)} km  speed ${v.toFixed(1)} km/s`), RX, 38, k === 'P' ? CP : CS, 'center');
      label(c, tr(`出發後 ${m} 分 ${s} 秒（真實的時間）`, `${m} min ${s} s after the quake (real time)`), RX, 72, WHT, 'center');
    } else if (L.pd > 0) { label(c, tr('P 波：直直走到地心約 10 分 17 秒', 'P wave: about 10 min 17 s to the centre'), RX, 38, CP, 'center'); if (L.sd >= SW.CMB - 0.5) label(c, tr('S 波：到約 2900 km 就傳不過去', 'S wave: stopped at about 2900 km'), RX, 72, CS, 'center');
    } else label(c, tr('波跑多快，動畫就跑多快', 'The dot moves as fast as the real wave'), RX, 56, '#cfdad5', 'center');
    if (L.sStop > 0.2) label(c, tr('S 波傳不過去！', 'The S wave cannot pass!'), X0 + 34, swY(SW.CMB) + 46, CS, 'left');
  }
  const old = LABS.sw.cfg.draw; let bad = false;
  LABS.sw.cfg.draw = function (c, t, dt, L) {
    if (bad) return old(c, t, dt, L);
    c.save(); try { draw(c, t, dt, L); c.restore(); } catch (e) { bad = true; console.warn('wave redraw fallback', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; old(c, t, dt, L); }
  };
})();
