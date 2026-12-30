/* ==================================================================
   earth_taiwan_quake_4 分頁五「地震警報賽跑」寫實重畫（2026-12-30）
   只換畫面：地震 WN.EQ、波速 WN.VP／VS、警報時間 WN.TA、WN.TMAX、各城市 S 波抵達 WN_ST.ts、步驟、按鈕、狀態欄位（L.t／act）、點擊區、節奏全部沿用原檔；圖沒載到或畫錯時自動退回原本的 wnDraw。
   教室與示範動作：Blender 離線渲染的原創圖（assets/earth/taiwan_quake_4/，來源見 assets/earth/sources.md），手用站內手部姿勢庫的 3D 模型。
   搖晃的時刻：教室所在城市的震源距離 ÷ VP＝P 波到（小幅上下抖）；÷ VS＝S 波到（大幅左右搖）。搖多大是示意。
   教室：發布警報以前＝花蓮（警報前就在搖）；跟 S 波賽跑＝臺中（倒數約 16 秒）。
   2024/4/3 當天臺北、新竹市、高雄沒收到國家級警報（預估震度未達 4 級），表格照實標示。步驟五以前教室裡不放人，避免先洩漏答案，也避免示範「搖了卻沒躲」。
   ================================================================== */
(function () {
  'use strict';
  if (typeof LABS === 'undefined' || !LABS.wn || typeof WN === 'undefined' || typeof WN_ST === 'undefined' || typeof WN_P1 === 'undefined') return;
  const W = WN.W, H = WN.H, TAU = Math.PI * 2, M = WN.M, EQ = WN.EQ;
  const WHT = '#f6f3ea', YEL = '#ffe066', RED = '#ffd0d0', DIM = '#cfdad5', BLU = '#55c8ff', ORG = '#ff8a3d';
  const NONE = { tp: 1, hc: 1, ks: 1 };   /* 4/3 當天沒發國家級警報的城市 */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, p) => a + (b - a) * p;
  const smooth = (a, b, v) => { const p = clamp((v - a) / (b - a), 0, 1); return p * p * (3 - 2 * p); };
  const en = () => tr('zh', 'en') === 'en';

  /* ══════════ 圖 ══════════ */
  const DIR = 'assets/earth/taiwan_quake_4/wn_', IMG = {}, SG = window.WN2 = { stat: 'wait', err: null };
  /* 貼圖：[圖集 x, y, 寬, 高, 在原畫面的 x, y] */
  const SP = { hl_d2: [0, 0, 105, 144, 277, 179], hl_d3: [107, 0, 125, 144, 497, 179], hl_d1: [234, 0, 129, 144, 33, 179], tp_d1: [365, 0, 106, 144, 99, 179], kid3: [473, 0, 170, 135, 36, 67], kid2: [0, 146, 170, 135, 36, 67], kid1: [172, 146, 236, 101, 0, 84], hl_l1: [410, 146, 57, 49, 141, 0], tp_l1: [469, 146, 54, 49, 175, 0], hl_l2: [525, 146, 57, 48, 485, 0], hl_plant: [584, 146, 40, 38, 592, 35], tp_plant: [626, 146, 36, 38, 293, 89], hl_globe: [664, 146, 27, 36, 494, 38], tp_globe: [693, 146, 27, 35, 231, 92], hl_b3: [722, 146, 15, 32, 550, 41], hl_b1: [739, 146, 14, 32, 538, 42], tp_b1: [0, 283, 11, 30, 268, 97], hl_b2: [13, 283, 15, 28, 544, 45], tp_b2: [30, 283, 11, 27, 275, 100] };
  let left = 5;
  ['map', 'room_hl', 'room_tc', 'drill_bg', 'sprites'].forEach(k => { const i = new Image(); i.onload = () => { IMG[k] = i; if (!--left) SG.stat = 'new'; }; i.onerror = () => { SG.stat = 'old'; }; i.src = DIR + k + (k === 'room_tc' ? '_1230_v1' : '_1229_v1') + '.webp'; });
  /* 貼一塊：繞 (px, py) 轉 a、平移 (dx, dy)；座標＝房間原畫面 */
  function sp(c, k, dx, dy, a, px, py) { const s = SP[k]; if (!a) { c.drawImage(IMG.sprites, s[0], s[1], s[2], s[3], s[4] + dx, s[5] + dy, s[2], s[3]); return; } c.save(); c.translate(px + dx, py + dy); c.rotate(a); c.drawImage(IMG.sprites, s[0], s[1], s[2], s[3], s[4] - px, s[5] - py, s[2], s[3]); c.restore(); }

  /* ══════════ 文字（一律 22px 以上）══════════ */
  function text(c, S, x, y, col, al, o) {
    o = o || {}; if (!Array.isArray(S)) S = [S]; const sz = o.size || 22, lh = 28; c.save(); c.font = `bold ${sz}px "Noto Sans TC", "JetBrains Mono"`; const w = Math.max(...S.map(s => c.measureText(s).width)), lo = (o.lo || 8) + 7, hi = (o.hi || W - 8) - 7; let X = al === 'center' ? x - w / 2 : al === 'right' ? x - w : x; X = clamp(X, lo, Math.max(lo, hi - w));
    if (o.plate !== false) { c.fillStyle = 'rgba(12,32,38,0.82)'; e_rr(c, X - 7, y - sz * 0.93, w + 14, lh * (S.length - 1) + sz * 1.24, 6); c.fill(); }
    c.textBaseline = 'alphabetic'; c.textAlign = 'left'; S.forEach((s, i) => { c.fillStyle = Array.isArray(col) ? col[i] : col; const q = c.measureText(s).width; c.fillText(s, al === 'center' ? X + (w - q) / 2 : al === 'right' ? X + w - q : X, y + i * lh); }); c.restore();
  }
  const N = { plate: false };
  let BG = null;
  const board = c => { if (!BG) { BG = c.createLinearGradient(0, 0, 0, H); BG.addColorStop(0, '#122f3b'); BG.addColorStop(1, '#0f2530'); } c.fillStyle = BG; c.fillRect(0, 0, W, H); };

  /* ══════════ 一、地圖 ══════════ */
  const MX = 30, MY = 70, MW = 256, MH = 409;
  const LB = { yl: [-12, 9, 'right'], hc: [-13, 9, 'right'], tp: [-11, -8, 'right'], tc: [-13, -2, 'right'], hl: [-15, 12, 'right'], cy: [13, 8, 'left'], tn: [13, 5, 'left'], ks: [13, 14, 'left'], tt: [12, 14, 'left'] }, LE = { tc: -13, ks: 25, tt: -4 };   /* LE：英文名較長，錯開 */
  function ring(c, v, rgb, w, T, ex, ey) {
    const d = T * v; if (T <= 0 || T >= WN.TMAX || d <= EQ.d) return; const R = Math.sqrt(d * d - EQ.d * EQ.d) / 111.32 * M.k;
    for (const [q, a] of [[w * 4, 0.2], [w * 2, 0.32], [w, 1]]) { c.beginPath(); c.arc(ex, ey, R, 0, TAU); c.lineWidth = q; c.strokeStyle = `rgba(${rgb},${a})`; c.stroke(); }
  }
  function drawMap(c, T, t) {
    const ex = M.x(EQ.lo), ey = M.y(EQ.la), B = { lo: MX + 1, hi: MX + MW - 1 };
    c.save(); c.beginPath(); c.rect(MX, MY, MW, MH); c.clip(); c.drawImage(IMG.map, MX, MY);
    ring(c, WN.VP, '85,200,255', 2.6, T, ex, ey); ring(c, WN.VS, '255,138,61', 4, T, ex, ey);
    if (T > 0 && T * WN.VS < EQ.d) { const p = T * WN.VS / EQ.d; c.fillStyle = `rgba(255,190,90,${0.4 * (1 - p)})`; c.beginPath(); c.arc(ex, ey, 6 + 18 * p, 0, TAU); c.fill(); }   /* 波還在地底下，往地表傳 */
    c.restore(); c.strokeStyle = 'rgba(246,243,234,0.6)'; c.lineWidth = 1.5; c.strokeRect(MX, MY, MW, MH);
    WN_ST.forEach(s => { const [dx, dy, al] = LB[s.k]; text(c, tr(s.zh, s.en), M.x(s.lo) + dx + (al === 'left' ? 5 : -5), M.y(s.la) + (en() && LE[s.k] !== undefined ? LE[s.k] : dy), WHT, al, B); });
    text(c, tr('震央', 'Epicentre'), ex + 8, ey + (en() ? 68 : 40), RED, 'left', B);
    esStar(c, ex, ey, 12, '#ff4d4d');
    WN_ST.forEach(s => { const x = M.x(s.lo), y = M.y(s.la), hit = T > 0 && T >= s.ts, u = T - s.ts;
      if (hit && u < 14) { c.fillStyle = `rgba(255,110,60,${0.45 * (1 - u / 14)})`; c.beginPath(); c.arc(x, y, 9 + 9 * smooth(0, 2, u) + Math.sin(t * 9), 0, TAU); c.fill(); }
      const al = T >= WN.TA && !NONE[s.k]; c.fillStyle = 'rgba(8,18,26,0.92)'; c.beginPath(); c.arc(x, y, hit || al ? 9 : 6, 0, TAU); c.fill(); c.fillStyle = hit ? '#ff5a48' : al ? YEL : 'rgba(226,226,216,0.95)'; c.beginPath(); c.arc(x, y, hit || al ? 7 : 4, 0, TAU); c.fill(); });
    if (T > 0 && T < WN.TMAX) { text(c, tr('P 波', 'P wave'), MX + 12, MY + MH - 14, BLU, 'left', B); text(c, tr('S 波', 'S wave'), MX + (en() ? 112 : 82), MY + MH - 14, ORG, 'left', B); }
    text(c, tr('規模 7.2、深度 15.5 公里', 'M 7.2, depth 15.5 km'), MX, 56, YEL, 'left', N);
  }

  /* ══════════ 二、時間軸與手機 ══════════ */
  const AX = { x: WN.AX.x, y: 124, w: WN.AX.w }, X = s => AX.x + s / WN.TMAX * AX.w;
  function axis(c, T) {
    text(c, tr(`地震發生後 ${T.toFixed(1)} 秒`, `${T.toFixed(1)} s after the quake`), AX.x - 14, 44, YEL, 'left', { plate: false, size: 24 });
    c.fillStyle = 'rgba(6,20,26,0.9)'; e_rr(c, AX.x - 4, AX.y - 5, AX.w + 8, 10, 5); c.fill(); c.strokeStyle = 'rgba(207,218,213,0.55)'; c.lineWidth = 1.2; c.stroke();
    if (T > 0) { c.fillStyle = YEL; e_rr(c, AX.x - 2, AX.y - 3, Math.min(AX.w, T / WN.TMAX * AX.w) + 4, 6, 3); c.fill(); }
    for (let s = 0; s <= 60; s += 10) { e_ln(c, X(s), AX.y + 5, X(s), AX.y + 10, DIM, 1.5); if (s < 60) text(c, `${s}`, X(s), AX.y + 31, DIM, 'center', N); else text(c, tr('60 秒', '60 s'), X(s) + 15, AX.y + 31, DIM, 'right', N); }
    if (T >= WN_P1) { e_ln(c, X(WN_P1), 74, X(WN_P1), AX.y - 4, BLU, 2.4); text(c, tr('測站收到 P 波', 'P wave detected'), X(WN_P1) + 8, 78, BLU, 'left'); }
    if (T >= WN.TA) { e_ln(c, X(WN.TA), 88, X(WN.TA), AX.y + 8, '#ff6a5c', 2.8); text(c, tr('發出警報（約 15 秒，示意）', 'Alert sent (≈ 15 s, illustrative)'), X(WN.TA) + 10, 108, '#ffb0b0', 'left'); }
    if (T > 0 && T < WN.TMAX) { c.fillStyle = WHT; c.beginPath(); c.arc(X(T), AX.y, 6.5, 0, TAU); c.fill(); }
  }
  function phone(c, on, t) {   /* 警報亮暗：每秒約 1 次，漸亮漸暗，不閃 */
    const x = 853, y = 49, w = 84, h = 114, a = on ? Math.sin(t * 28) * Math.max(0, Math.sin(t * 5)) * 1.6 : 0; c.save(); c.translate(x + w / 2 + a, y + h / 2); c.translate(-w / 2, -h / 2);
    if (on) { const g = c.createRadialGradient(w / 2, h / 2, 30, w / 2, h / 2, 92); g.addColorStop(0, 'rgba(255,90,70,0.42)'); g.addColorStop(1, 'rgba(255,90,70,0)'); c.fillStyle = g; c.fillRect(-52, -36, w + 104, h + 72); }
    let g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, '#59656b'); g.addColorStop(0.08, '#20282c'); g.addColorStop(0.92, '#161d20'); g.addColorStop(1, '#465157'); c.fillStyle = g; e_rr(c, 0, 0, w, h, 14); c.fill();
    g = c.createLinearGradient(0, 0, 0, h); if (on) { const k = 0.5 + 0.5 * Math.sin(t * 6); g.addColorStop(0, `rgb(${lerp(190, 226, k) | 0},${lerp(42, 62, k) | 0},${lerp(36, 52, k) | 0})`); g.addColorStop(1, '#8c1f1a'); } else { g.addColorStop(0, '#2b5a78'); g.addColorStop(1, '#16303f'); }
    c.fillStyle = g; e_rr(c, 5, 6, w - 10, h - 12, 10); c.fill(); c.fillStyle = '#161d20'; e_rr(c, w / 2 - 12, 10, 24, 5, 2.5); c.fill();
    if (on) { c.strokeStyle = '#fff3e8'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.beginPath(); [[14, 34], [27, 34], [32, 24], [39, 44], [46, 21], [52, 38], [56, 34], [70, 34]].forEach(([a, b], i) => i ? c.lineTo(a, b) : c.moveTo(a, b)); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,0.07)'; c.beginPath(); c.moveTo(w - 40, 6); c.lineTo(w - 5, 6); c.lineTo(w - 5, 70); c.closePath(); c.fill();
    if (on) text(c, [tr('地震', 'Quake'), tr('警報', 'alert')], w / 2, 71, '#ffffff', 'center', { plate: false, lo: -20 }); else { c.fillStyle = 'rgba(246,243,234,0.8)'; for (let i = 0; i < 6; i++) { c.fillStyle = ['#7fb8a0', '#d9b86a', '#c98a7a', '#8aa8cf', '#b59ac4', '#9fc3c9'][i]; e_rr(c, 15 + (i % 3) * 19.5, 34 + (i / 3 | 0) * 22, 14, 14, 4); c.fill(); } c.fillStyle = 'rgba(246,243,234,0.55)'; e_rr(c, 26, 101, 32, 3, 1.5); c.fill(); }
    c.restore();
  }

  /* ══════════ 三、教室 ══════════ */
  const RX = 304, RY = 166, RW = 646, RH = 312, NX = 660, st = k => { const s = WN_ST.find(q => q.k === k); return { ts: s.ts, tp: s.ts * WN.VS / WN.VP }; }, HL = st('hl'), TC = st('tc');   /* 貼圖名稱的 tp_ 是第二間教室（圖集舊名），時間用臺中 */
  let hT = 0, h0 = 0;   /* 時間停在同一秒多久了（畫面秒） */
  function amp(q, T, k) {   /* [P 的上下抖, S 的左右搖] */
    if (T <= 0 || T < q.tp) return [0, 0]; const u = T - q.ts, hold = h0, rest = T >= WN.TMAX ? Math.exp(-hold / 2.6) : Math.max(0.35, Math.exp(-hold / 7));
    return [smooth(0, 0.18, T - q.tp) * (u > 0 ? 0.5 * rest : 1) * k, u > 0 ? smooth(0, 1.6, u) * Math.exp(-Math.max(0, u - 9) / 15) * rest * k : 0];
  }
  const sway = (t, s) => s * (9.5 * Math.sin(t * 9.1) + 4.5 * Math.sin(t * 15.7 + 1)), jolt = (t, p, s) => p * 2 * Math.sin(t * 39) * (0.75 + 0.25 * Math.sin(t * 5)) + s * 4 * Math.sin(t * 17.9 + 2);
  function fall(c, k, u, dx, dy, x1, y1, a1) {   /* 書從櫃頂掉到地上：先被晃到邊緣，再往下落 */
    const s = SP[k], cx = s[4] + s[2] / 2, cy = s[5] + s[3] / 2; if (u <= 0) return false; const p = clamp(u / 1.5, 0, 1), q = p * p; sp(c, k, (x1 - cx) * p + dx, (y1 - cy) * q - Math.sin(Math.PI * p) * 7 * (1 - p) + dy, a1 * p, cx, cy); return true;
  }
  function room(c, k, T, t) {   /* k：hl／tp；c 的原點＝房間原畫面左上角 */
    const hl = k === 'hl', q = hl ? HL : TC, [p, s] = amp(q, T, hl ? 1 : 0.72), dx = sway(t, s), dy = jolt(t, p, s), u = T - q.ts;
    c.translate(dx, dy); c.drawImage(IMG[hl ? 'room_hl' : 'room_tc'], 0, 0);
    const J = i => s * Math.sin(t * (21 + i * 3) + i * 2) + p * 0.18 * Math.sin(t * 43 + i), ry = hl ? 72 : 126, R = i => { const s0 = SP[k + '_' + i]; return s0[4] + s0[2] / 2; };
    sp(c, k + '_globe', J(1) * 2.2, 0, J(1) * 0.1, R('globe'), ry); sp(c, k + '_plant', J(2) * 2.4, 0, J(2) * 0.09, R('plant'), ry);
    if (!hl || !fall(c, 'hl_b1', u - 1.6, 0, 0, 474, 268, -Math.PI / 2 - 0.05)) sp(c, k + '_b1', J(3) * 1.4, 0, J(3) * 0.12, R('b1'), ry);
    if (hl) { if (!fall(c, 'hl_b3', u - 2.8, 0, 0, 652, 270, Math.PI / 2 + 0.07)) sp(c, 'hl_b3', J(3.2) * 1.4, 0, J(3.2) * 0.12, R('b3'), ry); }
    sp(c, k + '_b2', J(3.1) * 1.4, 0, J(3.1) * 0.12, R('b2'), ry);
    const D = (n, i) => sp(c, k + '_' + n, s * 4 * Math.sin(t * 9.1 - 0.9 - i * 0.5), p * 0.7 * Math.sin(t * 39 + i * 2), s * 0.008 * Math.sin(t * 13 + i), SP[k + '_' + n][4] + 60, 321); D('d1', 0); if (hl) { D('d2', 1); D('d3', 2); }
    const Lp = (n, x, i) => sp(c, k + '_' + n, 0, 0, s * 0.3 * Math.sin(t * 5.3 + i) + s * 0.07 * Math.sin(t * 9.1 + i) + p * 0.012 * Math.sin(t * 8 + i), x, -62); if (hl) { Lp('l1', 170, 0); Lp('l2', 513, 0.7); } else Lp('l1', 202, 0.3);
  }
  function frame(c, x, y, w, h, col) { c.strokeStyle = col; c.lineWidth = 2; e_rr(c, x, y, w, h, 10); c.stroke(); }
  let nar = 0, city = 0;   /* 0＝整間花蓮教室，1＝縮到右邊；0＝花蓮，1＝臺中 */
  function rooms(c, T, t) {
    const x0 = lerp(RX, NX, nar), w = RX + RW - x0, mid = x0 + w / 2, B = { lo: x0 + 2, hi: RX + RW - 2 }; c.save(); e_rr(c, x0, RY, w, RH, 10); c.clip();
    if (city < 1) { c.save(); c.translate(RX - 22, RY - 16); room(c, 'hl', T, t); c.restore(); }
    if (city > 0) { c.save(); c.globalAlpha *= city; c.translate(NX - 22, RY - 16); room(c, 'tp', T, t); c.restore(); }
    c.restore();
    const tp = city > 0.5, q = tp ? TC : HL, hit = T > 0 && T >= q.ts, pw = T > 0 && T >= q.tp;
    frame(c, x0, RY, w, RH, hit ? ORG : pw ? BLU : 'rgba(207,218,213,0.55)');
    text(c, tp ? tr('臺中教室', 'In Taichung') : tr('花蓮教室', 'In Hualien'), x0 + 14, RY + 30, WHT, 'left', B);
    let S, C;
    if (T <= 0) { S = [tr('地震還沒發生', 'No earthquake yet')]; C = [WHT]; }
    else if (hit) { S = [tr('S 波到了：用力搖晃', 'S wave: strong shaking')]; C = ['#ffb98a']; if (!tp && T < WN.TA) { S.push(tr('警報還沒發出來', 'No alert yet')); C.push(RED); } else if (T >= WN.TMAX && h0 > 7) { S = [tr('S 波到過了', 'The S wave has passed')]; C = [WHT]; } }
    else { S = []; C = []; if (T >= WN.TA) { const n = (q.ts - T).toFixed(0); S.push(tr(`S 波還有 ${n} 秒到`, `S wave in ${n} s`)); C.push(YEL); } if (pw) { S.push(tr('P 波到了：輕輕晃動', 'P wave: gentle shaking')); C.push('#a9e2ff'); } else if (T < WN.TA) { S.push(tr('地震波還沒到', 'Waves not here yet')); C.push(WHT); } }
    text(c, S, mid, RY + RH - 16 - (S.length - 1) * 28, C, 'center', B);
  }

  /* ══════════ 四、各城市：S 波抵達、警報後還有幾秒 ══════════ */
  function table(c, T) {
    const E = en(), a = 312, b = E ? 436 : 372, d = E ? 530 : 476, R = 31, y0 = 197;
    text(c, tr('城市', 'City'), a, 189, DIM, 'left', N); text(c, tr('S 波抵達', 'S wave'), b, 189, ORG, 'left', N); text(c, tr('警報後還有', 'After alert'), d, 189, YEL, 'left', N);
    WN_ST.forEach((s, i) => { const y = y0 + i * R, lead = s.ts - WN.TA, rest = s.ts - T, hit = rest <= 0, none = !!NONE[s.k];
      c.fillStyle = hit ? 'rgba(255,120,60,0.2)' : i % 2 ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.075)'; c.fillRect(304, y, 346, R - 1);
      if (s.k === (city > 0.5 ? 'tc' : 'hl')) { c.fillStyle = YEL; c.fillRect(304, y, 3, R - 1); }
      text(c, tr(s.zh, s.en), a, y + 23, WHT, 'left', N); text(c, tr(`第 ${s.ts.toFixed(0)} 秒`, `${s.ts.toFixed(0)} s`), b, y + 23, WHT, 'left', N);
      text(c, none ? tr('沒收到警報', 'no alert') : lead < 0 ? tr('太近，早就在搖', 'too close') : hit ? tr(`搖了（多 ${lead.toFixed(0)} 秒）`, `had ${lead.toFixed(0)} s`) : tr(`還有 ${rest.toFixed(0)} 秒`, `${rest.toFixed(0)} s left`), d, y + 23, none ? DIM : lead < 0 ? '#ff9a9a' : hit ? '#bfefff' : YEL, 'left', N); });
  }

  /* ══════════ 五、趴下、掩護、穩住 ══════════ */
  const DR = [['① 趴下', '1 Drop', ['降低重心，', '避免被震倒'], ['Get low so you are', 'not knocked over']], ['② 掩護', '2 Cover', ['躲到桌下，', '保護頭頸'], ['Get under a table;', 'protect head, neck']], ['③ 穩住', '3 Hold on', ['抓穩桌腳，', '直到搖晃停止'], ['Hold the table leg', 'till shaking stops']]];
  let a0 = null;
  function drill(c, act, t) {
    if (a0 === null) a0 = t; const v = (t - a0) % 8, s = 0.42 * smooth(0, 0.5, v) * (1 - smooth(5, 6.4, v));   /* 搖 5 秒多、停 2 秒，重複 */
    DR.forEach(([a, b, d, e], i) => { const k = smooth(i * 0.3, i * 0.3 + 0.28, act); if (k <= 0) return; const x = 304 + i * 219, y = 164, w = 208, h = 182, n = i + 1, dx = sway(t, s) * 0.8, dy = jolt(t, 0, s) * 0.8;
      c.save(); c.globalAlpha *= k; c.translate(0, (1 - k) * 14); c.fillStyle = 'rgba(8,26,33,0.9)'; e_rr(c, x, y, w, 240, 10); c.fill();
      c.save(); e_rr(c, x, y, w, 240, 10); c.clip(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.translate(x - 14 + dx, y - 13 + dy); c.drawImage(IMG.drill_bg, i * 236, 0, 236, 210, 0, 0, 236, 210); sp(c, 'kid' + n, s * 1.8 * Math.sin(t * 9.1 - 0.9), 0, 0);
      if (i === 2) { c.strokeStyle = `rgba(255,224,102,${0.75 + 0.25 * Math.sin(t * 4)})`; c.lineWidth = 3; c.beginPath(); c.arc(194, 145, 15, 0, TAU); c.stroke(); }
      c.restore(); if (i === 0) e_arrow(c, x + 78, y + 48, x + 78, y + 84, YEL, 4, 12);
      frame(c, x, y, w, 240, YEL); text(c, tr(a, b), x + 14, y + 30, YEL, 'left', { size: 24 }); text(c, en() ? e : d, x + w / 2, y + h + 22, WHT, 'center', N); c.restore(); });
    const k = smooth(0.7, 1, act); if (k > 0) { c.save(); c.globalAlpha *= k; c.fillStyle = 'rgba(8,26,33,0.88)'; e_rr(c, 304, 412, 646, 67, 8); c.fill(); c.strokeStyle = 'rgba(255,224,102,0.7)'; c.lineWidth = 1.5; c.stroke();
      text(c, tr('先保護頭部和頸部；遠離窗戶、吊燈、櫃子', 'Protect head and neck; avoid windows, lamps, cabinets'), 320, 439, YEL, 'left', N); text(c, tr('不要搭電梯、不要急著往外跑', 'No lifts, and do not rush outside'), 320, 468, WHT, 'left', N); c.restore(); }
  }

  function drawAll(c, L, t, dt) {
    const T = L.t, d = clamp(dt || 0, 0, 0.1); if (T !== hT) { hT = T; h0 = 0; } else h0 += d;
    const go = (v, on) => clamp(v + (on ? d : -d) / 0.55, 0, 1); if (T <= 0) { nar = 0; city = 0; } else { nar = go(nar, T >= WN.TA); city = T > WN.TA + 1 ? go(city, true) : 0; if (L.act > 0) nar = city = 1; } if (L.act <= 0) a0 = null;
    board(c); drawMap(c, T, t); axis(c, T); phone(c, T >= WN.TA, t);
    const k = 1 - smooth(0, 0.2, L.act), n = nar; nar = smooth(0, 1, n);
    if (k > 0) { c.save(); c.globalAlpha = k; if (n > 0) { c.save(); c.beginPath(); c.rect(300, 160, lerp(RX, NX, nar) - 304, 324); c.clip(); table(c, T); c.restore(); } rooms(c, T, t); c.restore(); } nar = n;
    if (L.act > 0) drill(c, L.act, t);
    text(c, tr('中央氣象署 2024/4/3 花蓮地震；波速、警報時間、搖晃、地形是示意', 'CWA Hualien quake, 3 Apr 2024; speeds, timing, shaking: illustrative'), 480, 508, '#b9c9c3', 'center', N);
    text(c, tr('當天臺北、新竹市、高雄沒收到國家級警報（預估震度未達 4 級）', 'No national alert in Taipei, Hsinchu City, Kaohsiung (est. below 4)'), 480, 534, '#b9c9c3', 'center', N);
  }

  /* ══════════ 接上原檔（labDraw 每格呼叫 L.cfg.draw）══════════ */
  const L0 = LABS.wn, old = L0.cfg.draw;
  L0.cfg.draw = function (c, t, dt, L) {
    if (SG.stat !== 'new') return old(c, t, dt, L);
    c.save();
    try { drawAll(c, L, t, dt); c.restore(); } catch (e) {
      SG.err = e; SG.stat = 'old'; if (window.console) console.warn('[wn 重畫] 改用舊畫法', e);
      for (let i = 0; i < 8; i++) c.restore(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.setLineDash([]); c.drawImage(kBackground(W, H, WN.B), 0, 0); old(c, t, 0, L);
    }
  };
})();
