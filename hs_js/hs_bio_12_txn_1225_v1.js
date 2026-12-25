/* hs_bio_12 ｜ 第 3 支動畫：轉錄（零件來自 hs_bio_12_dna_1225_v1.js 的 Bio12）
   上股＝編碼股 5′→3′、下股＝模板股 3′→5′；聚合酶由左往右走，RNA 貼著模板股朝 5′→3′ 變長，5′ 端先脫開。
   DNA 骨架＝米色、RNA 骨架＝淺粉；U＝粉紅。 */
(() => {
  'use strict';
  if (!window.W5 || !window.Bio12) return;
  const { COL, TAU, ease, lerp, seg, clamp01, mix, rgba, rr, label, pill, ball, glow, arrow, tw } = W5;
  const { BASE, PHOS, SUGAR, OXY, DARK, PAIR, SEQ, PUR, NH, V, solid, glyph, basePts, line, hbonds, fade } = Bio12;
  const PI = Math.PI, N = SEQ.length, RIB = '#f3b3d1', RNAP = '#6f9fa6', GREY = '#7f948b', D = 60;
  const bEnd = b => (PUR(b) ? 57 : 44), CODE = i => SEQ[i], TEMP = i => PAIR[SEQ[i]], RNA = i => (SEQ[i] === 'T' ? 'U' : SEQ[i]);
  const isEN = () => tr('z', 'e') === 'e';

  /* ── 零件 ── */
  const turn = (x, y, a, k) => { const cs = Math.cos(a) * k, sn = Math.sin(a) * k; return (px, py) => [x + px * cs - py * sn, y + px * sn + py * cs]; };
  function tube(c, pts, color, w) {
    if (pts.length < 2) return;
    const run = (dy, lw, col) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1] + dy) : c.moveTo(p[0], p[1] + dy))); c.stroke(); };
    c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
    run(0, w + 4, mix(color, DARK, 0.62)); run(0, w, color); run(-w * 0.2, w * 0.28, mix(color, '#ffffff', 0.6)); c.restore();
  }
  /* 一個核苷酸（不含骨架管）；b 為 null＝不寫出序列的灰色鹼基，shape 決定長短 */
  function unit(c, x, y, a, b, color, hw, shape, tw) {   /* tw：-1..1，單股 RNA 自己轉動時鹼基的正面程度 */
    const k = tw == null ? 1 : tw, M0 = turn(x, y, a, 1), M = (px, py) => M0(px, py * k), s = b || shape;
    if (Math.abs(k) > 0.15) solid(c, basePts(s, hw, 8, bEnd(s)).map(p => M(p[0], p[1])), 4, b ? BASE[b] : GREY);
    if (b) { const t = M(0, bEnd(b) - (PUR(b) ? 15 : 17)); glyph(c, b, t[0], t[1], 23, seg(Math.abs(k), 0.55, 0.8)); }
    solid(c, V.map(v => M0(v[0] * 10, v[1] * 10)), 2, color);
  }
  function protein(c, x, y, lobes, color, a) {
    c.save(); c.globalAlpha *= a; c.translate(x, y);
    const path = g => { c.beginPath(); lobes.forEach(([lx, ly, r]) => { c.moveTo(lx + r + g, ly); c.arc(lx, ly, r + g, 0, TAU); }); };
    path(3); c.fillStyle = mix(color, DARK, 0.6); c.fill();
    const q = c.createLinearGradient(-60, -120, 50, 120);
    q.addColorStop(0, mix(color, '#ffffff', 0.35)); q.addColorStop(0.5, color); q.addColorStop(1, mix(color, DARK, 0.4));
    path(0); c.fillStyle = q; c.fill(); c.restore();
  }
  function slide(c, u, prev, next) {
    const e = ease(seg(u, 0, 0.6));
    if (e < 1) { c.save(); c.translate(-980 * e, 0); prev(); c.restore(); }
    c.save(); c.translate(980 * (1 - e), 0); next(); c.restore();
  }

  /* ── 第 1 步：DNA 與 RNA 比三件事 ── */
  function step1(c, u) {
    const L = 190, Rr = 770, vL = 362, vR = 598;
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.28)'; c.lineWidth = 2; for (const y of [274, 390]) { c.beginPath(); c.moveTo(60, y); c.lineTo(900, y); c.stroke(); } c.restore();
    label(c, 'DNA', L, 78, SUGAR, 30); label(c, 'RNA', Rr, 78, RIB, 30);
    const row = (t, y, z, e) => fade(c, seg(u, t, t + 0.4), () => label(c, tr(z, e), 480, y, COL.dim, 22));
    const val = (t, y, a, b, hot) => fade(c, seg(u, t, t + 0.4), () => { label(c, tr(...a), vL, y, hot ? BASE.T : COL.white, 24); label(c, tr(...b), vR, y, hot ? BASE.U : COL.white, 24); });
    /* 股數 */
    const y1 = 118, X = (cx, q) => cx + (q - 2) * 38;
    const st = (cx, y, dir, f, col) => {
      const p = []; for (let q = dir > 0 ? -0.5 : 0; q <= (dir > 0 ? 4 : 4.5) + 1e-6; q += 0.5) p.push([X(cx, q), y]); tube(c, p, col, 10);
      for (let i = 0; i < 5; i++) { unit(c, X(cx, i), y, dir > 0 ? 0 : PI, f(i), col, 15); ball(c, X(cx, i - dir * 0.5), y, 7, PHOS); }
    };
    const a1 = ease(seg(u, 0.2, 1.1)), a2 = ease(seg(u, 0.6, 1.5));
    if (a1 > 0.98) for (let i = 0; i < 5; i++) hbonds(c, X(L, i), y1 + bEnd(CODE(i)) + 2, y1 + 120 - bEnd(TEMP(i)) - 1, NH(CODE(i)), seg(u, 1.1, 1.5), 9, 2.8, 1);
    st(lerp(-140, L, a1), y1, 1, CODE, SUGAR); st(lerp(-140, L, a1), y1 + lerp(170, 120, a1), -1, TEMP, SUGAR);
    st(lerp(1100, Rr, a2), y1 + 30, 1, RNA, RIB);
    row(1.4, 178, '股數', 'Strands'); val(1.7, 178, ['雙股', 'Double'], ['單股', 'Single']);
    /* 五碳糖：差在 2′ 的位置 */
    const y2 = 332, b1 = ease(seg(u, 2.5, 3.3)), b2 = ease(seg(u, 3.5, 4));
    if (b1 > 0) for (const [x, col, txt] of [[lerp(-80, L, b1), SUGAR, 'H'], [lerp(1040, Rr, b1), RIB, 'OH']]) {
      const M = turn(x - 14, y2, (1 - b1) * 2, 1), R = 38, C2 = M(V[4][0] * R, V[4][1] * R);
      if (b2 > 0) { const g = lerp(130, 0, b2); if (b2 >= 1) glow(c, x + 72, y2 + 14, 34, txt === 'H' ? SUGAR : OXY, 0.5); line(c, C2, [lerp(C2[0], C2[0] + 24, b2), C2[1] + 2], BASE.G === '' ? col : '#d9e2dd', 5); fade(c, b2, () => label(c, txt, x + 72 + (txt === 'OH' ? 3 : -4) + g * 0.4, y2 + 14, txt === 'H' ? COL.white : '#ffb3a8', 26)); }
      solid(c, V.map(v => M(v[0] * R, v[1] * R)), 6, col); const o = M(V[1][0] * 35, V[1][1] * 35); ball(c, o[0], o[1], 13, OXY); glyph(c, 'O', o[0], o[1], 22, 1);
    }
    row(2.9, y2, '五碳糖', 'Sugar'); val(3.6, y2, ['去氧核糖', 'Deoxyribose'], ['核糖', 'Ribose']);
    /* 鹼基：T 換成 U */
    const tile = (x, y, b) => { solid(c, basePts(b, 22, 0, PUR(b) ? 58 : 46).map(p => [x + p[0], y - (PUR(b) ? 58 : 46) + p[1]]), 5, BASE[b]); glyph(c, b, x, y - 21, 28, 1); };
    const y3 = 462, d1 = ease(seg(u, 4.6, 5.4)), sw = ease(seg(u, 5.6, 6.3));
    if (d1 > 0) ['A', 'T', 'G', 'C'].forEach((b, i) => {
      const xl = L + (i - 1.5) * 58, xr = Rr + (i - 1.5) * 58, dx = 700 * (1 - d1);
      if (b === 'T' && sw > 0.9) { glow(c, xl, y3 - 23, 44, BASE.T, 0.5); glow(c, xr, y3 - 23, 44, BASE.U, 0.6); }
      tile(xl - dx, y3, b);
      if (b !== 'T') tile(xr + dx, y3, b);
      else { if (sw < 1) { c.save(); c.globalAlpha *= 1 - seg(sw, 0.2, 0.75); tile(xr + dx, y3 + 26 * sw, 'T'); c.restore(); } if (sw > 0) tile(xr, lerp(y3 - 90, y3, sw), 'U'); }
    });
    row(4.9, y3 - 24, '鹼基', 'Bases'); val(6.1, y3 - 24, ['有 T', 'Has T'], ['有 U', 'Has U'], true);
  }

  /* ── 第 2～4 步：細胞核裡的 DNA ── */
  const X = q => 262 + 32 * q, YT = 295, YB = YT + 2 * D, Q0 = -5, Q1 = 19;
  const open = (P, amt, q) => amt * ease(clamp01((q - Math.max(P - 7, -3.4)) / 2)) * ease(clamp01((P + 2.4 - q) / 1.7));
  function nucleus(c) {
    c.save(); rr(c, 14, 60, 932, 424, 46); c.fillStyle = 'rgba(120,150,200,0.07)'; c.fill();
    c.strokeStyle = 'rgba(163,184,216,0.42)'; c.lineWidth = 3; c.stroke(); rr(c, 21, 67, 918, 410, 40); c.strokeStyle = 'rgba(163,184,216,0.22)'; c.stroke(); c.restore();
    label(c, tr('細胞核', 'Nucleus'), 44, 92, '#a9bede', 24, 'left');
  }
  function promoter(c, hot, edge) {                          /* 啟動子的底色 */
    c.save(); rr(c, X(-5.5), YT - 22, X(-0.5) - X(-5.5), 2 * D + 44, 14); c.fillStyle = rgba(COL.yellow, 0.1 + 0.16 * hot); if (!edge) c.fill(); c.strokeStyle = rgba(COL.yellow, 0.45 + 0.5 * hot); c.lineWidth = 2.5; c.setLineDash([8, 6]); c.stroke(); c.restore();
  }
  function dna(c, P, amt) {
    const yt = q => YT - 75 * open(P, amt, q), yb = q => YB + 8 * open(P, amt, q);
    const inG = i => i >= 0 && i < N, sh = i => (((i % 2) + 2) % 2 ? 'A' : 'C'), sh2 = i => (sh(i) === 'A' ? 'C' : 'A');
    for (let i = Q0; i <= Q1; i++) { const o = open(P, amt, i), t = inG(i) ? CODE(i) : sh(i), b = inG(i) ? TEMP(i) : sh2(i); if (o < 0.25) hbonds(c, X(i), yt(i) + bEnd(t) + 2, yb(i) - bEnd(b) - 1, inG(i) ? NH(t) : 2, 1, 8, 2.6, (1 - o * 4) * (inG(i) ? 1 : 0.5)); }
    const run = (y, a, b) => { const p = []; for (let q = a; q <= b + 1e-6; q += 0.25) p.push([X(q), y(q)]); tube(c, p, SUGAR, 10); };
    run(yt, Q0 - 0.5, Q1); run(yb, Q0, Q1 + 0.5);
    for (let i = Q0; i <= Q1; i++) {
      unit(c, X(i), yt(i), 0, inG(i) ? CODE(i) : null, SUGAR, 13, sh(i)); ball(c, X(i - 0.5), yt(i - 0.5), 6.5, PHOS);
      unit(c, X(i), yb(i), PI, inG(i) ? TEMP(i) : null, SUGAR, 13, sh2(i)); ball(c, X(i + 0.5), yb(i + 0.5), 6.5, PHOS);
    }
    label(c, '5′', 48, YT, COL.white, 26); label(c, '3′', 48, YB, COL.white, 26); label(c, '3′', 914, YT, COL.white, 26); label(c, '5′', 918, YB, COL.white, 26);
  }
  const LOBES = [[-62, -38, 58], [8, -62, 58], [66, -22, 54], [-58, 42, 56], [14, 52, 60], [68, 40, 50], [0, 0, 62]];
  const enzyme = (c, P, dx, dy) => protein(c, X(P - 1.6) + (dx || 0), 330 + (dy || 0), LOBES, RNAP, 0.8);
  const tagP = c => label(c, tr('啟動子', 'Promoter'), X(-3), 458, COL.yellow, 24);
  const tagT = c => label(c, tr('模板股', 'Template strand'), 828, 458, COL.white, 24);
  const tagC = c => label(c, tr('編碼股', 'Coding strand'), 834, 256, COL.white, 24);

  function step2(c, u) {
    nucleus(c);
    const d = ease(seg(u, 0.7, 1.7)), m = ease(seg(u, 1.8, 4.4)), P = lerp(13, 0, m), amt = ease(seg(u, 5, 6.2)), hot = ease(seg(u, 4.2, 4.7));
    promoter(c, hot); enzyme(c, P, 0, -300 * (1 - d)); promoter(c, hot, true); dna(c, P, amt);
    fade(c, d, () => label(c, tr('RNA 聚合酶', 'RNA polymerase'), Math.max(290, X(P - 1.6)), 178 - 300 * (1 - d) + 0, '#a9d3d9', 24));
    fade(c, seg(u, 4.3, 4.8), () => tagP(c)); fade(c, seg(u, 6.2, 6.6), () => { tagC(c); tagT(c); });
  }

  /* mRNA：s＝離活性位置幾格；4.5 格內貼著模板股，之後沿曲線往左上離開 */
  const HYB = 4.5, EXT = 190, DROP = 105, YR = YB - 2 * D;
  const CURVE = (() => { const t = [[0, 0, 0]]; let L = 0; for (let i = 1; i <= 60; i++) { const f = i / 60, x = EXT * f, y = DROP * (1 - Math.cos(PI * f)) / 2, p = t[i - 1]; L += Math.hypot(x - p[1], y - p[2]); t.push([L, x, y]); } return t; })();
  function rnaAt(P, i) {
    const s = P - i; if (s <= HYB) return [X(i), YR + 8 * open(P, 1, i), 0, 1];
    const x0 = X(P - HYB), dist = (s - HYB) * 32, end = CURVE[60];
    const y0 = YR + 8;
    if (dist >= end[0]) return [x0 - EXT - (dist - end[0]), y0 - DROP, 0, -1];
    let k = 1; while (CURVE[k][0] < dist) k++; const a = CURVE[k - 1], b = CURVE[k], f = (dist - a[0]) / (b[0] - a[0]), x = lerp(a[1], b[1], f);
    return [x0 - x, y0 - lerp(a[2], b[2], f), Math.atan(DROP * PI / 2 / EXT * Math.sin(PI * x / EXT)), Math.cos(PI * dist / end[0])];
  }
  function mrna(c, pos, n) {                           /* pos(q) 可用小數 */
    if (n < 0) return; const p = []; for (let q = -0.5; q <= n + 1e-6; q += 0.25) p.push(pos(q)); tube(c, p, RIB, 10);
    for (let i = 0; i <= n; i++) { const a = pos(i), h = pos(i - 0.5); unit(c, a[0], a[1], a[2], RNA(i), RIB, 13, null, a[3]); ball(c, h[0], h[1], 6.5, PHOS); }
  }
  const T0 = 0.9, DT = 0.37, land = i => T0 + i * DT;
  function step3(c, u) {
    nucleus(c);
    const P = clamp01((u - T0) / (17 * DT)) * 17; let n = -1; for (let i = 0; i < N; i++) if (u >= land(i)) n = i;
    promoter(c, 1 - seg(u, 0, 1)); enzyme(c, P); promoter(c, 1 - seg(u, 0, 1), true); dna(c, P, 1); tagP(c); tagT(c); fade(c, 1 - seg(u, 3.4, 3.9), () => tagC(c));
    for (let i = Math.max(0, Math.ceil(P - 5)); i <= n; i++) if (P - i < HYB) hbonds(c, X(i), YR + 8 + bEnd(RNA(i)) + 2, YB + 8 - bEnd(TEMP(i)) - 1, NH(CODE(i)), seg(u, land(i), land(i) + 0.2), 8, 2.6, 1);
    const pos = q => rnaAt(P, q); mrna(c, pos, n);
    for (let i = 0; i < N; i++) { const e = ease(seg(u, land(i) - 0.6, land(i))); if (e <= 0 || e >= 1) continue; const k = lerp(0.5, 1, e); c.save(); c.translate(lerp(X(i) + 120, X(i), e), lerp(150, YR + 8, e)); c.rotate(0.9 * (1 - e)); c.scale(k, k); tube(c, [[-16, 0], [0, 0]], RIB, 10); unit(c, 0, 0, 0, RNA(i), RIB, 13); ball(c, -16, 0, 6.5, PHOS); c.restore(); }
    if (n >= 0) { const a = pos(-0.5); fade(c, seg(u, land(5), land(7)), () => { label(c, '5′', a[0] - 26, a[1], COL.white, 26); }); }
    const e = pos(0), lx = Math.max(96, e[0] + 8); fade(c, seg(u, land(9), land(11)), () => label(c, 'mRNA', lx + 20, 108, RIB, 26));
    label(c, tr('RNA 聚合酶', 'RNA polymerase'), Math.min(820, Math.max(290, X(P - 1.6) + 20)), 158 - 0, '#a9d3d9', 24);
  }

  /* ── 第 4 步 ── */
  function step4(c, u) {
    nucleus(c);
    const off = ease(seg(u, 0.4, 1.7)), amt = 1 - ease(seg(u, 0.9, 2)), YM = 142;
    promoter(c, 0); enzyme(c, 17, 620 * off * off, 40 * off); dna(c, 17, amt); tagP(c); tagT(c);
    fade(c, 1 - seg(u, 0, 0.4), () => { label(c, tr('RNA 聚合酶', 'RNA polymerase'), X(15.4) + 20, 158, '#a9d3d9', 24); });
    fade(c, seg(u, 2.2, 2.6), () => tagC(c));
    /* mRNA 從 5′ 端開始拉直，最後對齊編碼股 */
    const pos = q => { const a = rnaAt(17, q), e = ease(seg(u, 0.3 + q * 0.05, 1.7 + q * 0.05)); return [lerp(a[0], X(q), e), lerp(a[1], YM, e) - 30 * Math.sin(PI * e) * (q / 17) * 0.5, a[2] * (1 - e), lerp(a[3], 1, e)]; };
    mrna(c, pos, N - 1);
    const a = pos(-0.5), b = pos(17); label(c, '5′', a[0] - 26, a[1], COL.white, 26); fade(c, seg(u, 2.2, 2.6), () => { label(c, '3′', b[0] + 30, b[1], COL.white, 26); label(c, 'mRNA', 150, YM, RIB, 26); });
    /* 逐格掃過去：一樣；遇到 T 停下標出 T→U */
    const s = seg(u, 2.9, 5.6), T = [1, 5, 9, 15];
    if (s > 0 && s < 1) { const x = X(17 * s); c.save(); c.strokeStyle = COL.white; c.lineWidth = 3; rr(c, x - 17, YM - 14, 34, YT + 62 - YM + 14, 10); c.stroke(); c.restore(); }
    T.forEach(i => { const e = ease(seg(u, 2.9 + 2.7 * i / 17, 3.3 + 2.7 * i / 17)); if (e <= 0) return; const x = X(i);
      arrow(c, x, YT - 12, x, lerp(YT - 14, YM + 54, e), BASE.U, 4, 13);
      fade(c, e, () => { c.lineWidth = 3.5; c.strokeStyle = COL.white; rr(c, x - 16, YM + 9, 32, 38, 8); c.stroke(); rr(c, x - 16, YT + 9, 32, 38, 8); c.stroke(); }); });
    fade(c, seg(u, 5.6, 6), () => label(c, tr('T 換成 U', 'T becomes U'), (X(9) + X(15)) / 2, 243, BASE.U, 26));
  }

  /* ── 第 5 步：加工與出核（色塊示意） ── */
  const ROW = 200, ROUTE = (() => {                   /* 出核路線：核內往左 → 穿過核孔 → 細胞質往左 */
    const raw = [], bz = (a, b, d, e) => { for (let i = 1; i <= 24; i++) { const t = i / 24, m = 1 - t; raw.push([0, 1].map(k => m * m * m * a[k] + 3 * m * m * t * b[k] + 3 * m * t * t * d[k] + t * t * t * e[k])); } };
    raw.push([905, ROW]); raw.push([590, ROW]); bz([590, ROW], [510, ROW], [495, 235], [495, 300]); raw.push([495, 345]); bz([495, 345], [495, 400], [470, 420], [400, 420]); raw.push([-200, 420]);
    let L = 0; return raw.map((p, i) => { if (i) L += Math.hypot(p[0] - raw[i - 1][0], p[1] - raw[i - 1][1]); return [L, p[0], p[1]]; });
  })();
  function route(d) { let k = 1; while (k < ROUTE.length - 1 && ROUTE[k][0] < d) k++; const a = ROUTE[k - 1], b = ROUTE[k], f = (d - a[0]) / (b[0] - a[0]); return [lerp(a[1], b[1], f), lerp(a[2], b[2], f)]; }
  const END = ROUTE.find(p => p[1] <= 402 && p[2] > 419)[0];   /* 尾端完全離開核孔時的路程 */
  function block(c, pts, color, w) {
    const off = d => pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - d * (b[1] - a[1]) / L, p[1] + d * (b[0] - a[0]) / L]; });   /* 往 5′ 端看的右側 */
    const run = (lw, col, d) => { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); off(d).forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.stroke(); };
    c.save(); c.lineCap = 'butt'; c.lineJoin = 'round'; run(w + 4, mix(color, DARK, 0.6), 0); run(w, color, 0); if (w > 20) run(w * 0.22, mix(color, '#ffffff', 0.5), 0.26 * w); c.restore();
  }
  const EXON = ['#8fd6a8', '#f0c987', '#9db7f0'], INTRON = '#7d8f88', LE = [74, 62, 74], LI = 112, LA = 84;
  function step5(c, u) {
    const at = u < 5.4 ? d => [905 - d, ROW] : route, piece = (d0, d1) => { const p = [], n = Math.max(2, Math.ceil(Math.abs(d1 - d0) / 6)); for (let i = 0; i <= n; i++) p.push(at(lerp(d0, d1, i / n))); return p; };   /* 剪接時是直的，之後才走出核路線 */
    /* 核膜與核孔 */
    c.save(); c.fillStyle = 'rgba(120,150,200,0.10)'; c.fillRect(0, 56, 960, 262);
    for (const [a, b] of [[-10, 455], [535, 970]]) for (const y of [314, 332]) { c.strokeStyle = 'rgba(163,184,216,0.75)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(a, y); c.lineTo(b, y); c.stroke(); }
    c.restore(); for (const x of [452, 538]) protein(c, x, 323, [[0, -11, 13], [0, 11, 13]], '#8fa6c9', 1);
    label(c, tr('細胞核', 'Nucleus'), 40, 288, '#a9bede', 24, 'left'); label(c, tr('核孔', 'Nuclear pore'), 562, 288, '#a9bede', 24, 'left'); label(c, tr('細胞質', 'Cytoplasm'), 920, 362, '#a9bede', 24, 'right');
    pill(c, tr('補充', 'Extra'), 40, 88, COL.yellow, 24, 'left');
    const cut = [ease(seg(u, 2.9, 3.9)), ease(seg(u, 3.9, 4.9))], cap = ease(seg(u, 0.8, 1.5)), tail = ease(seg(u, 1.4, 2.2));
    const GO = ease(seg(u, 5.5, 8)) * END;
    /* 以 3′ 尾端為基準往 5′ 端排（路線的 d 往左變大） */
    let d = GO; const seg5 = [], aEnd = d; d += LA * 1; const aStart = d;
    for (let k = 2; k >= 0; k--) { seg5[k] = [d, d + LE[k]]; d += LE[k]; if (k > 0) { const w = LI * (1 - cut[k - 1]); seg5[k].gap = [d, d + w]; d += w; } }
    if (tail > 0) { block(c, piece(lerp(aStart, aEnd, tail), aStart), BASE.A, 24); for (let i = 0; i < 5; i++) { const q = at(aStart - 9 - i * 16.5); glyph(c, 'A', q[0], q[1], 22, seg(tail, i / 5, i / 5 + 0.2)); } }
    for (let k = 1; k <= 2; k++) {                      /* 內含子：兩端靠攏、拱成圈，剪下後飄走 */
      const [g0, g1] = seg5[k].gap, e = cut[k - 1], a = at(g0), b = at(g1), t1 = k === 1 ? 3.9 : 4.9, fly = seg(u, t1, t1 + 0.9);
      if (fly >= 1) continue; const h = 95 * ease(clamp01(e * 1.4)), dy = -70 * fly, cx = (a[0] + b[0]) / 2, pts = [];
      if (fly > 0 || e > 0.02) { const w = Math.max(6, (a[0] - b[0]) / 2), bulge = 34 * e; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push([cx - w * Math.cos(PI * t) - bulge * Math.sin(TAU * t) * 0.9, ROW - h * Math.sin(PI * t) * 0.85 + dy]); } }
      else pts.push(...piece(g0, g1).reverse());
      c.save(); c.globalAlpha *= 1 - fly; block(c, pts, INTRON, 16); c.restore();
    }
    for (let k = 0; k < 3; k++) { const [a, b] = seg5[k]; block(c, piece(a, b), EXON[k], 28); const m = at((a + b) / 2); glyph(c, String(k + 1), m[0], m[1], 26, 1); }
    for (const [j, t] of [[0, 3.9], [1, 4.9]]) { const h = Math.sin(PI * seg(u, t - 0.15, t + 0.5)); if (h > 0) { const q = at(seg5[j + 1][1]); glow(c, q[0], q[1], 44, COL.white, 0.8 * h); } }
    const front = at(d + 12); if (cap > 0) ball(c, lerp(front[0] - 160, front[0], cap), lerp(front[1] - 90, front[1], cap), 17, COL.yellow);
    /* 標示（剪接前、出核後各一組） */
    const pre = 1 - seg(u, 5.3, 5.6), post = seg(u, 8, 8.3);
    const m0 = at(d + 12), mA = at((aStart + aEnd) / 2);
    fade(c, cap * pre, () => label(c, tr('5′ 端帽', '5′ cap'), m0[0], ROW - 36, COL.yellow, 24)); fade(c, tail * pre, () => label(c, tr('poly-A 尾', 'poly-A tail'), mA[0] + (isEN() ? -10 : 0), ROW - 36, BASE.A, 24));
    fade(c, seg(u, 0.6, 1) * (1 - seg(u, 2.6, 2.9)), () => { for (let k = 0; k < 3; k++) { const q = at((seg5[k][0] + seg5[k][1]) / 2); label(c, tr('外顯子', 'Exon'), q[0], ROW + 38, EXON[k], 24); if (k) { const g = at((seg5[k].gap[0] + seg5[k].gap[1]) / 2); label(c, tr('內含子', 'Intron'), g[0], ROW + 38, '#b4c4bd', 24); } } });
    fade(c, seg(u, 4.9, 5.2) * pre, () => { const q = at((seg5[1][0] + seg5[1][1]) / 2); label(c, tr('外顯子接起來', 'Exons joined'), q[0], ROW + 38, COL.white, 24); });
    fade(c, post, () => { label(c, tr('5′ 端帽', '5′ cap'), Math.max(56, m0[0]), 382, COL.yellow, 24); label(c, tr('poly-A 尾', 'poly-A tail'), mA[0], 382, BASE.A, 24); label(c, tr('成熟 mRNA，準備轉譯', 'Mature mRNA, ready for translation'), isEN() ? 700 : 640, 420, COL.white, 24); });
  }

  const TOP = [
    ['DNA 與 RNA 差在哪裡', 'How DNA and RNA differ'],
    ['RNA 聚合酶找到起點', 'RNA polymerase finds the start'],
    ['照著模板股抄出 mRNA', 'Copying mRNA from the template strand'],
    ['抄完放手', 'Release'],
    ['剪接後出核（真核細胞）', 'Splicing and export (eukaryotes)']
  ];
  const KEY = [
    ['RNA 用核糖、用 U 代替 T，通常是單股', 'RNA has ribose, uses U instead of T, and is usually single-stranded'],
    ['聚合酶停在啟動子，打開一小段雙股', 'The polymerase stops at the promoter and opens a short stretch'],
    ['沿模板股 3′→5′ 走，mRNA 朝 5′→3′ 變長；A 配 U', 'It reads the template 3′→5′; mRNA grows 5′→3′; A pairs with U'],
    ['mRNA 和編碼股序列相同，只是 T 換成 U', 'The mRNA matches the coding strand, with U in place of T'],
    ['剪掉內含子、接起外顯子，再從核孔到細胞質', 'Introns are cut out, exons are joined, then the mRNA leaves']
  ];
  W5.register('txn', {
    canvas: 'cvs-txn',
    steps: [8, 8, 9, 8, 9],
    draw(c, s) {
      const u = s.u; Bio12.backdrop(c);
      if (s.n === 1) step1(c, u); else if (s.n === 2) slide(c, u, () => step1(c, 8), () => step2(c, u));
      else if (s.n === 3) step3(c, u); else if (s.n === 4) step4(c, u); else slide(c, u, () => step4(c, 8), () => step5(c, u));
      Bio12.caption(c, TOP[s.n - 1], KEY[s.n - 1]);
    }
  });
})();
