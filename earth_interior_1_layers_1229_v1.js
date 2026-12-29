/* ==================================================================
   earth_interior_1 分頁二「密度柱」寫實重畫（2026-12-29）
   只換畫面：步驟、按鈕、黃框、狀態（bk、cv、rod、flowP、pk、sink、obj、hand、tg、hold、earth）、體積、密度、時間都沿用原檔；
   畫錯時自動退回原本的 dcDraw。
   倒水、倒蜂蜜時左邊多一個放大圈（只是把量筒同一段放大畫一次），看得到水滴、蜂蜜怎麼往下沉。
   ================================================================== */
(function () {
  'use strict';
  const E = window.EI1Art; if (!E || typeof LABS === 'undefined' || !LABS.dc) return;
  const { clamp, lerp, smooth, hash, label, lines, LIQ } = E, W = 960, H = 540, YEL = '#ffe066', WHT = '#f6f3ea', GRY = '#cfdad5';
  const CL = { oil: '#f0d070', water: '#8cc0ff', honey: '#e8a850' }, C = DC.CYL, BK = DC.BK, TY = 396;
  const cyl = () => E.vessel('dcC', { hw: C.hw, H: C.H, ry0: 2.6, ry1: 4.6, dir: 1, foot: 39, marks: Array.from({ length: 25 }, (_, i) => [(i + 1) * 10 * C.hpm, (i + 1) % 5 ? 6 : 11]) });
  const bkr = () => E.vessel('dcB', { hw: BK.hw, H: BK.H, ry0: 4, ry1: 5, dir: -1, marks: [[24, 8], [36, 8], [48, 8], [60, 8]] });
  const ryAt = y => lerp(2.6, 4.6, clamp((y - 120) / 318, 0, 1)); /* 越低的圓面看起來越寬 */

  /* 倒的進度（只讀不寫）：pr＝開始流之後幾秒、I＝還有多少在往下沉（1→0）、tail＝倒完以後幾秒 */
  function phase(t, L) {
    const q = L.cur, n = q ? q.n : '', p = q ? clamp((t - q.t0) / q.d, 0, 1) : 0;
    if (n === 'pour') return { pr: t - q.t0, I: 1, tail: -1 };
    if (n === 'pBack') return { pr: 99, I: lerp(1, 0.75, p), tail: t - q.t0 };
    if (n === 'pOut') return { pr: 99, I: lerp(0.75, 0.6, p), tail: 0.9 + t - q.t0 };
    if (n === 'pHome') return { pr: 99, I: lerp(0.6, 0.3, p), tail: 1.4 + t - q.t0 };
    if (/^settle/.test(n)) return { pr: 99, I: 0.3 * (1 - p), tail: 9 };
    return { pr: 99, I: 0, tail: 99 };
  }
  const rodX = (L, y) => labRodAtY(L.rod, y).x;

  /* 水一顆一顆穿過油往下沉；一點點油被帶下去，又往上浮回來 */
  function waterFx(c, t, L, Lv, F) {
    const top = Lv.oil[0], bot = Lv.oil[1], ex = rodX(L, top) + 5, T = 1.5, n = 15; if (bot - top < 6 || F.I <= 0) return;
    if (F.pr > 0.3 && F.tail < 0.25) { const h = Math.min(bot - top - 4, 13 + 4 * Math.sin(t * 9)); E.stream(c, 'water', [[ex - 1, top - 2], [ex, top + h * 0.5], [ex + 0.8, top + h]], 4.4); E.drop(c, 'water', ex + 0.8, top + h, 3.6, 4.4); }
    for (let i = 0; i < n; i++) { const s = t / T + i / n + hash(i * 3.1) * 0.05, k = Math.floor(s), u = s - k, id = i * 17 + k * 5.3, age = u * T; if (F.pr < age + 0.32) continue; const r = 2.1 + 3.1 * hash(id + 0.7), a = clamp((F.I - hash(id) * 0.8) * 5, 0, 1); if (a <= 0) continue;
      const q = clamp(u / 0.76, 0, 1), y = lerp(top + 8, bot - r * 0.8, q * (0.75 + 0.25 * q)), x = clamp(ex + (hash(id + 2.2) - 0.45) * 30 * Math.sqrt(q) + Math.sin(t * 3 + id) * 1.2 * q, C.x - C.hw + r + 1, C.x + C.hw - r - 1), m = clamp((u - 0.76) / 0.24, 0, 1); /* 停在交界一下，再併進下面的水 */
      c.save(); c.globalAlpha *= a * (1 - m * m); E.drop(c, 'water', x, y + m * r * 0.9, r * (1 + m * 0.5), r * (1.1 - m * 0.55)); c.restore(); }
    const yb = Lv.water[1]; if (yb - bot > 14) for (let i = 0; i < 6; i++) { const s = t / 1.7 + i / 6, k = Math.floor(s), u = s - k, id = i * 11 + k * 3.7, r = 1.1 + 1.3 * hash(id), a = clamp((F.I - 0.15 - hash(id + 4) * 0.6) * 5, 0, 1) * smooth(0, 0.12, u) * smooth(1, 0.9, u); if (a <= 0) continue; const y0 = bot + (yb - bot) * (0.3 + 0.5 * hash(id + 1)); c.save(); c.globalAlpha *= a; E.drop(c, 'oil', C.x + (hash(id + 2) - 0.5) * 40 + Math.sin(t * 4 + id) * 1.4, lerp(y0, bot + r, u), r, r * 1.05); c.restore(); }
  }
  /* 蜂蜜：黏黏的一條，穿過油和水，在底部堆起來 */
  function honeyFx(c, t, L, Lv, F) {
    const top = Lv.top, bot = Lv.honey[0], b1 = Math.min(C.y - 2, bot + 3); if (F.I <= 0) return;
    const px = y => clamp(rodX(L, y) + 5.5 + Math.sin(y * 0.055 - t * 1.6) * 1.7 * smooth(top, top + 60, y), C.x - C.hw + 5, C.x + C.hw - 5), end = top + (b1 - top) * smooth(0.25, 0.95, F.pr), st = F.tail < 0 ? top - 1 : top + (b1 - top) * smooth(0.25, 1.5, F.tail);
    /* 蜂蜜和水會互溶：交界附近有一點點暈開 */
    for (let i = 0; i < 5; i++) E.glow(c, '#d98a2a', C.x + (hash(i * 2.7) - 0.5) * 34, bot - 3 - 3 * Math.sin(t * 0.8 + i * 2), 13, 5, 0.3 * Math.min(1, F.I * 2) * smooth(0.6, 1.4, F.pr));
    if (end - st > 3) { const P = []; for (let y = st; y < end; y += 5) P.push([px(y), y]); P.push([px(end), end]); E.stream(c, 'honey', P, 6.6, t); if (end < b1 - 1) E.drop(c, 'honey', px(end), end, 5, 6); if (F.tail >= 0.25) E.drop(c, 'honey', px(st), st, 3.8, 5.5); }
    if (end >= b1 - 1 && bot < C.y - 5) { const k = clamp(F.I * 1.6 - 0.2, 0, 1), x = px(bot); for (let i = 0; i < 3; i++) { const rx = (13 - i * 3.6) * (0.6 + 0.4 * k), ry = 3 - i * 0.5, y = bot - i * 2.6 * k, w = Math.sin(t * 5 + i * 2) * 1.6 * k; c.save(); c.globalAlpha *= k; c.fillStyle = LIQ.honey.mid; c.beginPath(); c.ellipse(clamp(x + w + 2, C.x - C.hw + rx, C.x + C.hw - rx), y, rx, ry, 0, 0, 6.3); c.fill(); c.strokeStyle = LIQ.honey.hi; c.lineWidth = 0.9; c.beginPath(); c.ellipse(clamp(x + w + 2, C.x - C.hw + rx, C.x + C.hw - rx), y - 0.5, rx * 0.8, ry * 0.7, 0, Math.PI * 1.05, Math.PI * 1.7); c.stroke(); c.restore(); } }
    if (F.tail > 0.9) for (let i = 0; i < 3; i++) { const u = clamp((F.tail > 8 ? 1.2 : (F.tail - 0.9 - i * 0.35) / 1.1), 0, 1.2); if (u <= 0 || u >= 1) continue; const y = lerp(top + 3, bot, u); E.drop(c, 'honey', px(y), y, 3.6 - i * 0.6, 5 - i * 0.8); }
  }
  /* 沿著玻棒往下流 */
  function rodFlow(c, t, L, Lv, F) {
    const k = L.pk; if (!k || (!L.flowP && !(F.tail >= 0 && F.tail < 0.5))) return;
    const P = DC.P, ye = Math.min(L.rod.by, Lv.top + 1), a = F.tail < 0 ? P.y + 1 : lerp(P.y, ye, smooth(0, 0.5, F.tail)), b = lerp(P.y, ye, clamp(F.pr / 0.22, 0, 1)); if (b - a < 2) return;
    const w = k === 'honey' ? 6.4 : k === 'oil' ? 4.8 : 4, Q = []; for (let y = a; y < b; y += 8) Q.push([rodX(L, y) + 3.4 + Math.sin(y * 0.09 - t * (k === 'honey' ? 3 : 11)) * (k === 'honey' ? 0.4 : 0.55), y]); Q.push([rodX(L, b) + 3.4, b]);
    E.stream(c, k, Q, w, t); if (F.tail < 0) E.drop(c, k, P.x + 3.4, P.y + 1, w * 0.72, w * 0.62); if (b < ye - 1) E.drop(c, k, rodX(L, b) + 3.4, b, w * 0.7, w * 0.9);
  }

  /* 量筒和裡面的東西（放大圈會用同一個函式再畫一次） */
  function column(c, t, L, Lv, F, zoom) {
    const V = cyl(), O = { x: C.x, y: C.y }, inCyl = Math.abs(L.rod.bx - L.rod.tx) < 80, hw = C.hw;
    E.vdraw(c, V, 'bk', O);
    c.save(); c.beginPath(); c.rect(C.x - hw, 0, hw * 2, C.y + 6); c.clip();
    for (const k of ['honey', 'water', 'oil']) { const [a, b] = Lv[k]; if (b - a > 0.3) E.liquid(c, k, C.x, hw, a, b, ryAt(a), ryAt(b)); }
    const disc = (k, y, r, a) => { const G = c.createLinearGradient(C.x - hw, 0, C.x + hw, 0); G.addColorStop(0, LIQ[k].edge); G.addColorStop(0.24, LIQ[k].top); G.addColorStop(0.5, LIQ[k].mid); G.addColorStop(1, LIQ[k].edge); c.save(); c.globalAlpha = a; c.fillStyle = G; c.beginPath(); c.ellipse(C.x, y, hw, r, 0, 0, 6.3); c.fill(); c.restore(); };
    /* 交界面：油和水界線清楚；水和蜂蜜的界線比較柔 */
    const on = k => Lv[k][1] - Lv[k][0] > 0.6;
    if (on('water') && on('oil')) { const y = Lv.water[0], r = ryAt(y); disc('water', y, r, 0.8); c.strokeStyle = 'rgba(214,240,255,0.9)'; c.lineWidth = 1; c.beginPath(); c.ellipse(C.x, y, hw, r, 0, 0.1, Math.PI - 0.1); c.stroke(); c.strokeStyle = 'rgba(8,40,84,0.6)'; c.beginPath(); c.ellipse(C.x, y + 1.2, hw, r, 0, 0, Math.PI); c.stroke(); }
    if (on('honey') && on('water')) { const y = Lv.honey[0], r = ryAt(y); E.glow(c, '#c98a3a', C.x, y - 1, hw * 1.25, 7, 0.55); disc('honey', y, r, 0.95); }
    if (on('honey') && !on('water') && on('oil')) E.surface(c, 'honey', C.x, Lv.honey[0], hw, ryAt(Lv.honey[0]), 0);
    if (Lv.top < C.y - 0.6) { E.surface(c, on('oil') ? 'oil' : on('water') ? 'water' : 'honey', C.x, Lv.top, hw, ryAt(Lv.top)); if (L.flowP && F.pr > 0.22) { const x = rodX(L, Lv.top) + 4; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 0.9; for (let i = 0; i < 2; i++) { const u = (t * 1.6 + i / 2) % 1; c.globalAlpha = 1 - u; c.beginPath(); c.ellipse(x, Lv.top, 4 + u * 20, (4 + u * 20) * 0.13, 0, 0, 6.3); c.stroke(); } c.globalAlpha = 1; } }
    c.restore();
    if (inCyl) E.rod(c, L.rod);
    /* 前面那一層液體的顏色，蓋在玻棒上，看起來才是「泡在裡面」 */
    for (const [k, a] of [['honey', 0.42], ['water', 0.24], ['oil', 0.22]]) { const [y0, y1] = Lv[k]; if (y1 - y0 > 1) E.liquid(c, k, C.x, hw, y0, y1, ryAt(y0), ryAt(y1), a); }
    if (L.pk === 'honey' || (L.cur && L.cur.n === 'settlehoney')) honeyFx(c, t, L, Lv, F);
    if (L.pk === 'water' || (L.cur && L.cur.n === 'settlewater')) waterFx(c, t, L, Lv, F);
    if (inCyl) rodFlow(c, t, L, Lv, F);
    for (const id of ['cork', 'bead', 'nut']) { const o = L.obj[id]; if (!o.st) continue; E.thing(c, id, o.x, o.y, DC_OBJ[id].r);
      if (o.st === 1) for (const y of [Lv.oil[0], Lv.water[0], Lv.honey[0]]) { const d = o.y - y; if (d > -4 && d < 26) { c.save(); c.globalAlpha = 0.8 * (1 - (d + 4) / 30); c.strokeStyle = 'rgba(255,255,255,0.95)'; c.lineWidth = 1.1; c.beginPath(); c.ellipse(C.x, y, 11 + (d + 4) * 0.45, 2 + ryAt(y) * 0.3, 0, 0, 6.3); c.stroke(); c.restore(); } } }
    if (L.obj.nut.st) E.liquid(c, 'honey', C.x, hw, Lv.honey[0], C.y, ryAt(Lv.honey[0]), 4.6, 0.2);
    E.vdraw(c, V, 'fr', O);
    if (!zoom) { c.save(); c.font = 'bold 22px "Noto Sans TC", "JetBrains Mono"'; c.textAlign = 'right'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round'; for (let v = 50; v <= 250; v += 50) { const y = C.y - v * C.hpm + 9; c.strokeStyle = 'rgba(18,34,38,0.55)'; c.lineWidth = 2.6; c.strokeText(String(v), C.x + hw - 2, y, 33); c.fillStyle = 'rgba(255,255,255,0.95)'; c.fillText(String(v), C.x + hw - 2, y, 33); } c.restore(); }
  }

  /* 小燒杯：液面永遠水平 */
  function beaker(c, k, L) {
    const o = L.bk[k], V = bkr(), a = o.a || 0, hw = BK.hw, A = o.v * BK.k; E.vdraw(c, V, 'bk', o);
    if (A > 0.5) {
      const y = labLevel(BK.shape, a, A), Q = BK.shape.map(p => labRot(p[0], p[1], a)), xs = []; for (let i = 0; i < 4; i++) { const p = Q[i], q = Q[(i + 1) % 4]; if ((p.y >= y) !== (q.y >= y)) xs.push(p.x + (q.x - p.x) * (y - p.y) / (q.y - p.y)); }
      const xl = Math.min(...xs), xr = Math.max(...xs), rx = (xr - xl) / 2, ry = Math.min(4.6, rx * 0.16);
      c.save(); c.translate(o.x, o.y); c.save(); c.rotate(a); c.beginPath(); c.moveTo(-hw, -BK.H); c.lineTo(-hw, 0); c.ellipse(0, 0, hw, 5, 0, Math.PI, 0, true); c.lineTo(hw, -BK.H); c.closePath(); c.clip(); c.rotate(-a); c.beginPath(); c.rect(-200, y, 400, 400); c.clip(); c.rotate(a); E.liquid(c, k, 0, hw, -BK.H - 40, 0, 1, 5); c.restore();
      if (xs.length > 1 && o.v > 3) E.surface(c, k, (xl + xr) / 2, y, rx, ry, a ? 0 : 2);
      if (L.flowP && L.pk === k) { const p = labRot(BK.lip[0], BK.lip[1], a); E.stream(c, k, [[xl + 7, y + 1.6], [p.x + 1, p.y + 1]], k === 'honey' ? 5.6 : 4.2); } /* 流到尖嘴 */
      c.restore();
    }
    /* 倒完以後杯壁上還沾著薄薄一層 */
    if (o.v < DC.V0 - 8 && k !== 'water') { c.save(); c.translate(o.x, o.y); c.rotate(a); c.globalAlpha = k === 'honey' ? 0.3 : 0.16; const G = c.createLinearGradient(-hw, 0, hw * 0.6, 0); G.addColorStop(0, LIQ[k].mid); G.addColorStop(1, E.tone(LIQ[k].mid, 0, 0)); c.fillStyle = G; c.beginPath(); c.moveTo(-hw, -BK.H + 6); c.lineTo(-hw, 0); c.lineTo(hw * 0.6, 2); c.quadraticCurveTo(-4, -30, -hw + 9, -BK.H + 8); c.closePath(); c.fill(); c.restore(); }
    E.vdraw(c, V, 'fr', o);
  }
  /* 桌上的影子和透過液體的光 */
  function ground(c, L, Lv) {
    const S = '#1a100a'; E.glow(c, S, C.x + 26, 451, 92, 11, 0.75); E.glow(c, S, C.x, 451, 46, 9, 0.8);
    for (const k of DC_K) { const o = L.bk[k], h = clamp((447 - o.y) / 160, 0, 1), a = (1 - h) * (1 - Math.min(1, Math.abs(o.a || 0) * 2)); E.glow(c, S, o.x + 16 + h * 30, 452, 62 + h * 30, 9 + h * 4, 0.7 * a); E.glow(c, S, o.x, 453, 36, 6, 0.7 * a); if (o.v > 5) { c.save(); c.globalCompositeOperation = 'lighter'; E.glow(c, LIQ[k].glow, o.x + 30, 460, 42, 8, 0.5 * a * o.v / DC.V0); c.restore(); } }
    E.glow(c, S, DC.DISH.x + 10, 455, 78, 9, 0.65);
    const low = L.cv.honey > 5 ? 'honey' : L.cv.water > 5 ? 'water' : L.cv.oil > 5 ? 'oil' : null; if (low) { c.save(); c.globalCompositeOperation = 'lighter'; E.glow(c, LIQ[low].glow, C.x + 56, 459, 56, 9, 0.42); c.restore(); }
  }
  /* 放大圈 */
  function loupe(c, t, L, Lv, F) {
    if (!L.pk || L.pk === 'oil' || (F.pr > 98 && F.tail > 90)) return; const k = smooth(0.1, 0.5, F.pr) * smooth(0.32, 0.52, F.I); if (k <= 0.01) return;
    const X = 148, Y = 262, R = 112, z = 3.1, f = L.pk === 'water' ? clamp((Lv.oil[0] + Lv.oil[1]) / 2 + 8, 0, C.y - 34) : clamp(Lv.honey[0] - 14, 0, C.y - 34), r = R / z;
    c.save(); c.globalAlpha = k; c.setLineDash([6, 5]); for (const [w, col] of [[4, 'rgba(18,26,28,0.55)'], [2, YEL]]) { c.strokeStyle = col; c.lineWidth = w; for (const m of [-1, 1]) { c.beginPath(); c.moveTo(X + R * 0.5, Y + m * R * 0.87); c.lineTo(C.x - r * 0.5, f + m * r * 0.87); c.stroke(); } c.beginPath(); c.arc(C.x, f, r, 0, 6.3); c.stroke(); } c.setLineDash([]);
    E.glow(c, '#0c1416', X + 6, Y + 10, R * 1.25, R * 1.25, 0.6); c.save(); c.beginPath(); c.arc(X, Y, R, 0, 6.3); c.clip(); c.fillStyle = '#3c5b60'; c.fillRect(X - R, Y - R, R * 2, R * 2);
    const B = loupe.b || (loupe.b = E.canvas(R * 2, R * 2)), b = B.getContext('2d'); b.setTransform(1, 0, 0, 1, 0, 0); b.globalAlpha = 1; b.clearRect(0, 0, R * 2, R * 2); b.translate(R, R); b.scale(z, z); b.translate(-C.x, -f); b.drawImage(E.lab(W, H, TY), 0, 0); column(b, t, L, Lv, F, true); c.drawImage(B, X - R, Y - R);
    const G = c.createRadialGradient(X - R * 0.35, Y - R * 0.45, R * 0.3, X, Y, R); G.addColorStop(0, 'rgba(255,255,255,0.08)'); G.addColorStop(0.6, 'rgba(255,255,255,0)'); G.addColorStop(1, 'rgba(8,14,18,0.35)'); c.fillStyle = G; c.fillRect(X - R, Y - R, R * 2, R * 2); c.restore();
    const M = c.createLinearGradient(X - R, Y - R, X + R, Y + R); M.addColorStop(0, '#fbf3dc'); M.addColorStop(0.35, '#b9a477'); M.addColorStop(0.6, '#efe2bd'); M.addColorStop(1, '#7d6a45'); c.strokeStyle = '#33291a'; c.lineWidth = 8; c.beginPath(); c.arc(X, Y, R + 1, 0, 6.3); c.stroke(); c.strokeStyle = M; c.lineWidth = 5.5; c.stroke(); c.restore();
  }

  /* 跟地球比一比：從地表到地心的一塊剖面（地核半徑依比例 0.545；地殼太薄、加粗畫） */
  const g = { C: { x: 611, y: 290 }, R: 212, ang: 0.29, e: [15, -13] };
  const wedge = () => { E.cap('dc', g, W, H); return E.wedge('dcW', g, [[1, 0.955, 'crust'], [0.955, 0.545, 'mantle'], [0.545, 0, 'core']], W, H); };
  function earth(c, t, k) { /* 整塊面板畫一次就存起來（中、英文各一張） */
    if (k <= 0) return; const S = E.cached('dcE' + tr('zh', 'en') + document.fonts.status, () => { const T = E.canvas(W * 2, 352 * 2), q = T.getContext('2d'); q.scale(2, 2); panel(q); return T; }); c.save(); c.globalAlpha = clamp(k * 1.4, 0, 1); c.drawImage(S, 0, 0, W, 352);
    E.facePath(c, g); c.clip(); c.globalCompositeOperation = 'lighter'; E.glow(c, '#ffb04a', g.C.x, g.C.y - 30, 90, 120, 0.14 + 0.1 * Math.sin(t * 1.2)); c.restore();
  }
  function panel(c) {
    const X0 = 534, X1 = 948, Y0 = 10, Y1 = 344, en = tr('zh', 'en') === 'en', cx = (X0 + X1) / 2; c.save(); E.panel(c, X0, Y0, X1 - X0, Y1 - Y0); c.strokeStyle = 'rgba(255,224,102,0.6)'; c.lineWidth = 2; c.beginPath(); if (c.roundRect) c.roundRect(X0, Y0, X1 - X0, Y1 - Y0, 12); else c.rect(X0, Y0, X1 - X0, Y1 - Y0); c.stroke();
    c.drawImage(wedge(), 0, 0, W, H); E.edges(c, g); c.drawImage(E.cap('dc', g, W, H), 0, 0, W, H);
    const NP = { plate: false }; label(c, tr('跟地球比一比：密度大的在裡面', 'Compare: the densest is innermost'), cx, 40, YEL, 'center', NP);
    const RW = X1 - 6 - 698, rows = [['#f0cf7c', tr('地殼：岩石，密度最小', 'Crust: rock, least dense'), tr('像沙拉油、軟木塞', 'like the oil and cork'), 0.978, 0.2], ['#ff9d62', tr('地函：岩石', 'Mantle: rock'), tr('密度在中間', 'in-between density'), 0.76, 0.2], ['#ffd25a', tr('地核：鐵、鎳，密度最大', 'Core: iron, nickel, densest'), tr('像蜂蜜、鐵螺帽', 'like the honey and nut'), 0.33, 0.1]];
    const lh = en ? 24 : 27, R = rows.map(r => [r, E.wrap(c, r[1], RW, 22), E.wrap(c, r[2], RW, 22)]), foot = E.wrap(c, tr('液體只是比喻：|真正的地殼、地函大多是固體', 'Only a model: the real crust and mantle are mostly solid'), X1 - X0 - 24, 22), nl = R.reduce((s, r) => s + r[1].length + r[2].length, 0), y1 = 334 - (foot.length - 1) * 25, gap = clamp((y1 - 30 - 86 - (nl - 1) * lh) / 2, 0, 22); let y = 76;
    R.forEach(([r, a, b]) => { const p = E.at(g, r[4], g.R * r[3]); for (const [w, col] of [[4.4, 'rgba(14,24,26,0.75)'], [2, r[0]]]) { c.strokeStyle = c.fillStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(692, y - 8); c.stroke(); c.beginPath(); c.arc(p[0], p[1], w * 0.9 + 1.4, 0, 6.3); c.fill(); }
      for (const s of a) { label(c, s, 698, y, r[0], 'left', NP); y += lh; } for (const s of b) { label(c, s, 698, y, '#e4ebe6', 'left', NP); y += lh; } y += gap; });
    foot.forEach((s, i) => label(c, s, cx, y1 + i * 25, GRY, 'center', NP)); c.restore();
  }

  function text(c, L, Lv) {
    const zh = tr('zh', 'en') === 'zh', quiet = !L.pk, x = C.x - C.hw - 12, B1 = 494, two = (s, X, y, col, al) => lines(c, s, X, y, col, al, { lh: 25 });
    const bt = (z, e, X, col, al) => (zh ? z : e).forEach((q, i) => label(c, q, X, B1 + i * 27, col, al || 'center', { plate: false }));
    bt(['量筒（250 mL）'], ['Cylinder (250 mL)'], C.x, GRY); bt(['沙拉油'], ['Salad oil'], DC.HOME.oil.x, CL.oil); bt(['水', '（藍色）'], ['Water', '(blue)'], DC.HOME.water.x, CL.water); bt(['蜂蜜'], ['Honey'], DC.HOME.honey.x, CL.honey);
    bt(['三樣東西'], ['Three objects'], DC.DISH.x, GRY); label(c, tr('軟木塞・塑膠珠・鐵螺帽', 'Cork·bead·steel nut'), 946, B1 + 27, GRY, 'right', { plate: false });
    /* 密度：倒好、沉好的層，寫在量筒左邊；東西寫在右邊 */
    let any = false; for (const [k, z, e] of [['oil', '沙拉油 約 0.92', 'Oil ~0.92'], ['water', '水 1.00', 'Water 1.00'], ['honey', '蜂蜜 約 1.4', 'Honey ~1.4']]) { const [a, b] = Lv[k]; if (b - a > 30 && quiet && !(k !== 'oil' && L.sink[k] > 0)) { label(c, tr(z, e), x, (a + b) / 2 + 8, CL[k], 'right'); any = true; } }
    if (any) label(c, tr('密度（g/cm³）', 'Density (g/cm³)'), x, Math.min(Lv.top, C.y - 100) - 8, GRY, 'right');
    for (const [id, z, e] of [['cork', ['軟木塞', '約 0.24'], ['Cork', '~0.24']], ['bead', ['塑膠珠', '約 0.95'], ['Bead', '~0.95']], ['nut', ['鐵螺帽', '約 7.9'], ['Steel', 'nut', '~7.9']]]) { const O = L.obj[id]; if (O.st !== 2) continue; const X = 436, S = zh ? z : e, y = O.y - (id === 'nut' ? 10 : 4) - (S.length - 2) * 25; for (const [w, col] of [[4, 'rgba(16,26,28,0.6)'], [1.8, WHT]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(C.x + DC_OBJ[id].r + 1, O.y); c.lineTo(X - 8, O.y); c.stroke(); } two(S, X, y, WHT, 'left'); }
    if (L.seen.water && !L.seen.honey && quiet && L.sink.water <= 0) { const y = Lv.water[0]; if (zh) label(c, '水跑到油的下面了！', x, y + 7, CL.water, 'right'); else two(['The water went', 'under the oil!'], 184, y - 6, CL.water, 'right'); }
  }

  function draw(c, t, dt, L) {
    const Lv = dcLevels(L), F = phase(t, L), rest = Math.abs(L.rod.bx - L.rod.tx) >= 80; c.drawImage(E.cached('dcBg', () => { const S = E.canvas(W, H), q = S.getContext('2d'), G = q.createLinearGradient(0, 462, 0, 486); q.drawImage(E.lab(W, H, TY), 0, 0); G.addColorStop(0, 'rgba(14,20,20,0)'); G.addColorStop(1, 'rgba(14,20,20,0.66)'); q.fillStyle = G; q.fillRect(0, 462, W, H - 462); return S; }), 0, 0);
    if (L.i > 2) wedge(); /* 地球的貼圖先算好，最後一步才不會卡一下 */
    ground(c, L, Lv); E.dish(c, DC.DISH.x, DC.DISH.y, 56);
    for (const id of ['cork', 'bead', 'nut']) { const O = L.obj[id]; if (O.st || L.hold === id) continue; E.glow(c, '#20140c', O.x + 3, O.y + DC_OBJ[id].r * 0.8, 13, 4, 0.5); E.thing(c, id, O.x, O.y, DC_OBJ[id].r); } E.dish(c, DC.DISH.x, DC.DISH.y, 56, true);
    column(c, t, L, Lv, F); for (const k of DC_K) beaker(c, k, L);
    if (rest) { const h = clamp((462 - L.rod.by) / 200, 0, 1); if (Math.abs(L.rod.by - L.rod.ty) < 8) { c.save(); c.globalAlpha = 0.5 * (1 - h); c.strokeStyle = '#1a100a'; c.lineCap = 'round'; c.lineWidth = 5; c.beginPath(); c.moveTo(L.rod.tx + 4, 466); c.lineTo(L.rod.bx + 6, 466); c.stroke(); c.restore(); } E.rod(c, L.rod); }
    text(c, L, Lv); loupe(c, t, L, Lv, F);
    if (L.hand.y > -130) { if (L.hold) E.thing(c, L.hold, L.hand.x, L.hand.y, DC_OBJ[L.hold].r); E.tweezers(c, L.hand.x, L.hand.y, L.tg, 0.66); }
    earth(c, t, L.earth);
  }
  const old = LABS.dc.cfg.draw; let bad = false;
  LABS.dc.cfg.draw = function (c, t, dt, L) {
    if (bad) return old(c, t, dt, L);
    c.save(); try { draw(c, t, dt, L); c.restore(); } catch (e) { bad = true; console.warn('layers redraw fallback', e); c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.drawImage(kBackground(W, H, DC.B), 0, 0); old(c, t, dt, L); }
  };
})();
