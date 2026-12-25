/* hs_chem_27 Animation: 苯與芳香烴 (cvs-arom, 960 × 540)
   1 苯的結構　2 遇到溴水　3 取代反應　4 側鏈被氧化　5 鄰、間、對與萘 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, rgba, fitText, line, box, mount} = window.C01;
  const GL = window.ChemGlass;
  const STEPS = [10, 11, 11, 10, 10], TAU = Math.PI * 2;
  const ez = W5.ease, sg = (u, a, z) => ez((u - a) / (z - a));
  const L2 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];
  const BR = '#d9622b';

  /* ── 小工具 ── */
  const AT = {C: ['#46544f', w, 20], H: ['#eef3f0', '#0d201a', 14], O: [o, '#0d201a', 19], Br: ['#a8442a', w, 22]};
  function alpha(c, a, fn) { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); }
  function atom(c, el, x, z, a = 1) {
    const q = AT[el], r = q[2];
    alpha(c, a, () => {
      c.beginPath(); c.arc(x, z, r, 0, TAU);
      const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.4, 1, x, z, r);
      gr.addColorStop(0, W5.mix(q[0], '#ffffff', 0.45)); gr.addColorStop(0.5, q[0]); gr.addColorStop(1, W5.mix(q[0], '#0d201a', 0.22));
      c.fillStyle = gr; c.fill(); c.strokeStyle = el === 'C' ? '#dfe8e3' : rgba(w, 0.55); c.lineWidth = 2; c.stroke();
      fitText(c, el, x, z + 1, el === 'H' || el === 'Br' ? 22 : 24, q[1], 60);
    });
  }
  function bond(c, p, q, n = 1, col = w, a = 1, lw = 4) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L * 5, nz = (q[0] - p[0]) / L * 5;
    alpha(c, a, () => (n === 2 ? [-1, 1] : [0]).forEach(i => line(c, p[0] + nx * i, p[1] + nz * i, q[0] + nx * i, q[1] + nz * i, col, lw)));
  }
  function frame(c, title, foot) {
    fitText(c, title, 480, 46, 30, w, 900);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    if (foot) fitText(c, foot, 480, 498, 27, y, 890);
  }
  /* 尖頂正六邊形：頂點 0 在正上方，順時針 */
  const V = (x, z, r, i, ky = 1) => { const a = -Math.PI / 2 + i * Math.PI / 3; return [x + r * Math.cos(a), z + r * Math.sin(a) * ky]; };
  function hex(c, x, z, r, col = w, lw = 4, ky = 1) {
    c.save(); c.beginPath(); for (let i = 0; i < 6; i++) c[i ? 'lineTo' : 'moveTo'](...V(x, z, r, i, ky)); c.closePath(); c.strokeStyle = col; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); c.restore();
  }
  /* 內側的第二條鍵；edges＝邊的編號 i（頂點 i 到 i+1） */
  function inner(c, x, z, r, edges, col = y, lw = 4, f = 0.77) {
    edges.forEach(i => { const p = V(x, z, r * f, i), q = V(x, z, r * f, i + 1), m = 0.08; line(c, ...L2(p, q, m), ...L2(p, q, 1 - m), col, lw); });
  }
  function ring(c, x, z, r, col = y, a = 1) { alpha(c, a, () => { c.beginPath(); c.arc(x, z, r * 0.58, 0, TAU); c.strokeStyle = col; c.lineWidth = 4; c.stroke(); }); }
  const A = [0, 2, 4], B = [1, 3, 5];

  /* ── 1 結構 ── */
  function step1(c, s) {
    const u = s.u, X = 235, Z = 248, R = 92, ky = lerp(0.12, 1, sg(u, 0.3, 2.2)), q = sg(u, 4.2, 5.8);
    frame(c, tr('苯：平面正六邊形，六個鍵一樣長', 'Benzene: a flat hexagon with six equal bonds'), tr('每個 C–C 鍵都介於單鍵和雙鍵之間', 'Every C–C bond is between single and double'));
    const P = i => V(X, Z, R, i, ky), Q = i => V(X, Z, R + 50, i, ky);
    const mv = (tx, e) => { const k = q; alpha(c, sg(u, 2.4, 3.2) * (1 - sg(u, 5.4, 6.1)) * (k > 0 ? 1 : 0), () => inner(c, lerp(tx, X, k), lerp(152, Z, k), lerp(50, R, k), e, y, 4)); };
    [0, 1, 2, 3, 4, 5].forEach(i => { line(c, ...P(i), ...P(i + 1), w, 5); line(c, ...P(i), ...Q(i), w, 4); });
    [0, 1, 5, 2, 4, 3].forEach(i => { atom(c, 'H', ...Q(i)); atom(c, 'C', ...P(i)); });
    alpha(c, 1 - sg(u, 1.4, 2.2), () => fitText(c, tr('側面看：全部在同一平面', 'Edge-on: all in one plane'), X, 380, 26, d, 420));
    /* 兩種凱庫勒式 */
    alpha(c, sg(u, 2.4, 3.2), () => {
      [[600, A], [830, B]].forEach(([x, e]) => { hex(c, x, 152, 50); inner(c, x, 152, 50, e); });
      W5.arrow(c, 700, 152, 750, 152, w, 4, 13); W5.arrow(c, 730, 152, 680, 152, w, 4, 13);
      fitText(c, tr('兩種凱庫勒式', 'Two Kekulé structures'), 715, 228, 26, w);
    });
    mv(600, A); mv(830, B);
    ring(c, X, Z, R, y, sg(u, 5.4, 6.3));
    alpha(c, sg(u, 5.8, 6.6), () => fitText(c, tr('實際：兩式的平均', 'Real: the average of both'), X, 438, 26, y, 420));
    /* 鍵長：C–C 距離按比例（1.3 px＝1 pm） */
    [['單鍵', 'single', 154, w, 1], ['苯', 'benzene', 139, y, 1.5], ['雙鍵', 'double', 134, b, 2]].forEach(([zh, en, pm, col, n], i) => {
      const t = u - 6.3 - i * 0.6, k = ez(t / 0.8), z = 288 + i * 58, x0 = 604; if (t <= 0) return;
      alpha(c, k * 2, () => {
        const x1 = x0 + pm * 1.3 * k;
        fitText(c, tr(zh, en), 574, z, 25, col, 110, 'right');
        if (n === 1) line(c, x0, z, x1, z, col, 5); else { line(c, x0, z - 5, x1, z - 5, col, 5); c.save(); if (n === 1.5) c.setLineDash([10, 8]); c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.moveTo(x0, z + 5); c.lineTo(x1, z + 5); c.stroke(); c.restore(); }
        atom(c, 'C', x0, z); atom(c, 'C', x1, z);
        alpha(c, sg(k, 0.8, 1), () => fitText(c, pm + ' pm', 925, z, 26, col, 110, 'right'));
      });
    });
  }

  /* ── 2 溴水 ── */
  const css = (h, t, z) => W5.mix(h, z, clamp(t)).match(/\d+/g).join(',');
  function br2(c, x, z, a = 1) { alpha(c, a, () => [-6, 6].forEach(v => { c.beginPath(); c.arc(x + v, z, 7, 0, TAU); c.fillStyle = '#8e2f16'; c.fill(); c.strokeStyle = '#ffd9b8'; c.lineWidth = 1.8; c.stroke(); })); }
  function step2(c, s) {
    const u = s.u, TY = 112, LEN = 262, R = 46, XL = 128, XR = 610;
    frame(c, tr('溴水：乙烯使它褪色，苯只把溴搬上來', 'Bromine water: ethylene reacts, benzene only extracts'), null);
    line(c, 480, 86, 480, 446, rgba(d, 0.28), 2);
    /* 左管：通入乙烯 */
    const f = sg(u, 1.6, 6);
    GL.tube(c, {x: XL, y: TY, len: LEN, r: R, fill: 0.62, col: css('#e07a26', f, '#cfe6ea'), colA: lerp(0.85, 0.3, f), inner: (c, G) => {
      const sy = G.surfY, bot = TY + LEN;
      for (let i = 0; i < 10; i++) {                                         /* 溴分子和乙烯一個一個反應掉 */
        const k = sg(u, 1.8 + i * 0.4, 2.4 + i * 0.4), px = XL - 27 + ((i * 37) % 55), pz = sy + 22 + ((i * 53) % 112);
        br2(c, px + Math.sin(u * 1.6 + i) * 4, pz + Math.cos(u * 1.3 + i * 2) * 4, 1 - k);
      }
      if (u > 0.8) for (let i = 0; i < 8; i++) { const p = (u * 0.55 + i / 8) % 1, z = lerp(bot - 34, sy, p); c.beginPath(); c.arc(XL + 12 + Math.sin(p * 9 + i) * 9, z, 3 + p * 3, 0, TAU); c.strokeStyle = rgba(w, 0.85); c.lineWidth = 2; c.stroke(); }
    }});
    c.save(); c.strokeStyle = 'rgba(225,245,252,0.9)'; c.lineWidth = 2; c.fillStyle = 'rgba(200,235,250,0.22)'; c.beginPath(); c.rect(XL + 6, 84, 9, TY + LEN - 32 - 84); c.fill(); c.stroke(); c.restore();
    fitText(c, tr('乙烯氣體', 'ethylene gas'), XL + 28, 88, 24, w, 230, 'left');
    /* 左邊的分子圖：Br 接上兩個 C */
    const q = sg(u, 2.4, 5), c1 = [286, 214], c2 = [370, 214];
    bond(c, c1, c2, 1, w); alpha(c, 1 - sg(q, 0.35, 0.8), () => line(c, c1[0], 204, c2[0], 204, y, 4));
    [[c1, -1], [c2, 1]].forEach(([p, sd]) => {
      const h1 = [p[0] + sd * lerp(38, 48, q), p[1] + lerp(-36, 0, q)], h2 = [p[0] + sd * lerp(38, 0, q), p[1] + lerp(36, 48, q)], X = [lerp(328 + sd * 23, p[0], q), lerp(126, 158, q)];
      bond(c, p, h1); bond(c, p, h2); bond(c, p, X, 1, g, sg(q, 0.6, 1)); atom(c, 'H', ...h1); atom(c, 'H', ...h2); atom(c, 'C', ...p); atom(c, 'Br', ...X);
    });
    alpha(c, sg(u, 5.4, 6.4), () => {
      fitText(c, tr('加成', 'Addition'), 328, 306, 28, g); fitText(c, tr('溴反應掉，褪色', 'Br₂ used up,'), 328, 346, 25, w, 270);
      if (tr('0', '1') === '1') fitText(c, 'colour fades', 328, 378, 25, w, 270);
    });
    /* 右管：苯層＋水層 */
    const shake = sg(u, 2, 2.4) * (1 - sg(u, 5, 5.5)), dx = Math.sin(u * 17) * 9 * shake, X = XR + dx, m = sg(u, 2.4, 6.6);
    const pour = sg(u, 0.3, 1.6), BOT = TY + LEN, IF = BOT - 122, TOP = IF - 74 * pour;
    GL.tube(c, {x: X, y: TY, len: LEN, r: R, fill: 0, stopper: u > 1.8 ? 'plug' : null, inner: c => {
      const lay = (z0, z1, colr, a) => { const gr = c.createLinearGradient(X - R, 0, X + R, 0); gr.addColorStop(0, 'rgba(' + colr + ',' + a + ')'); gr.addColorStop(0.35, 'rgba(' + colr + ',' + a * 0.8 + ')'); gr.addColorStop(1, 'rgba(' + colr + ',' + a + ')'); c.fillStyle = gr; c.fillRect(X - R, z0, 2 * R, z1 - z0); };
      const el = (z, colr, a) => { c.beginPath(); c.ellipse(X, z, R - 3, 11, 0, 0, TAU); c.fillStyle = 'rgba(' + colr + ',' + a + ')'; c.fill(); c.strokeStyle = 'rgba(240,250,255,0.75)'; c.lineWidth = 1.8; c.stroke(); };
      const wc = css('#e07a26', m, '#ffe7a6'), wa = lerp(0.85, 0.62, m), oc = css('#d8e8ea', m, '#e2491a'), oa = lerp(0.3, 0.92, m);
      lay(IF, BOT, wc, wa); if (pour > 0.02) { lay(TOP, IF, oc, oa); el(TOP, oc, Math.min(1, oa + 0.05)); } el(IF, wc, 0.35);
      /* 搖晃時的小油滴 */
      alpha(c, shake, () => { for (let i = 0; i < 12; i++) { const z = IF + 40 * Math.sin(u * 3.1 + i * 2.1) + 8, x = X - 34 + ((i * 29) % 68); c.beginPath(); c.arc(x, z, 5 + i % 4, 0, TAU); c.fillStyle = 'rgba(' + oc + ',0.7)'; c.fill(); c.strokeStyle = rgba(w, 0.6); c.lineWidth = 1.5; c.stroke(); } });
      for (let i = 0; i < 10; i++) {                                         /* 同樣 10 個 Br₂：9 個搬到上層，1 個留在水層 */
        const px = X - 27 + ((i * 37) % 55), p0 = IF + 20 + ((i * 53) % 78), k = i === 4 ? 0 : sg(u, 2.5 + i * 0.32, 3.9 + i * 0.32);
        const tx = X - 28 + (i % 3) * 28, tz = IF - 62 + 21 * Math.floor(i / 3.4);
        br2(c, lerp(px, tx, k) + Math.sin(u * 1.5 + i) * 2.5, lerp(p0, tz, k) + Math.cos(u * 1.3 + i * 2) * 2.5);
      }
    }});
    fitText(c, tr('苯層（上）', 'benzene layer'), 680, 214, 26, m > 0.5 ? '#ff8a55' : w, 260, 'left');
    fitText(c, tr('水層（下）', 'water layer'), 680, 314, 26, '#f3d9a0', 260, 'left');
    W5.arrow(c, 700, lerp(290, 242, 0), 700, lerp(290, 240, sg(u, 2.6, 4)), rgba(BR, sg(u, 2.6, 3)), 5, 14);
    alpha(c, sg(u, 2.6, 3.4), () => fitText(c, tr('溴往上搬', 'Br₂ moves up'), 720, 265, 24, BR, 220, 'left'));
    alpha(c, sg(u, 6.8, 7.8), () => { fitText(c, tr('萃取：溴還是 Br₂，', 'Extraction: still Br₂,'), 678, 356, 25, w, 270, 'left'); fitText(c, tr('沒有反應掉', 'not reacted'), 678, 388, 25, w, 270, 'left'); });
    fitText(c, tr('乙烯＋溴水', 'ethylene + bromine water'), 240, 432, 24, b, 420); fitText(c, tr('苯＋溴水', 'benzene + bromine water'), 720, 432, 24, b, 420);
    alpha(c, sg(u, 5.4, 6.4), () => fitText(c, 'C₂H₄ ＋ Br₂ → C₂H₄Br₂', 240, 498, 27, y, 440));
    alpha(c, sg(u, 6.8, 7.8), () => fitText(c, tr('苯：不加成，顏色搬家', 'Benzene: no addition, colour moves'), 720, 498, 27, y, 450));
  }

  /* ── 3 取代 ── */
  function cap(c, x, z, s, col, wd) { box(c, x - wd / 2, z - 20, wd, 40, col, '#17332a', 18, 3); fitText(c, s, x, z + 1, 24, col, wd - 6); }
  function step3(c, s) {
    const u = s.u, R = 52, X = 110;
    frame(c, tr('取代：換掉一個 H，苯環保住', 'Substitution: one H is replaced, the ring stays'), null);
    const row = (Z, q, nitro) => {
      const v = V(X, Z, R, 1), E = [v[0] + 46, v[1] - 24], N0 = [280, Z - 26], N1 = [336, Z - 26];     /* 進來的基團 N、留下帶走 H 的部分 */
      const Hp = L2(E, [nitro ? 348 : 352, nitro ? Z + 34 : Z + 26], q), N = L2(N0, [E[0] + (nitro ? 14 : 4), E[1] - 2], q), M = L2(N1, [nitro ? 320 : 312, Z + 26], q);
      hex(c, X, Z, R, w, 4); ring(c, X, Z, R, y);
      bond(c, v, E, 1, w, 1 - q * 4); bond(c, N0, N1, 1, w, 1 - q * 4); bond(c, v, N, 1, g, sg(q, 0.75, 1), 5); bond(c, M, Hp, 1, w, sg(q, 0.75, 1));
      if (nitro) {
        const h = [M[0] + lerp(34, -28, q), M[1] + lerp(0, 8, q)]; bond(c, M, h); atom(c, 'H', ...h); atom(c, 'O', ...M); cap(c, N[0], N[1], 'NO₂', b, 68);
      } else { atom(c, 'Br', ...M); atom(c, 'Br', ...N); }
      atom(c, 'H', ...Hp);
      plus(c, lerp(212, 250, q), Z + 24 * q, 1);
    };
    const plus = (c, x, z) => fitText(c, '＋', x, z, 28, w);
    const q1 = sg(u, 1.4, 3.8), q2 = sg(u, 5.6, 8);
    row(172, q1, false); row(354, q2, true);
    line(c, 40, 264, 920, 264, rgba(d, 0.25), 2);
    const right = (Z, cond, eq, name, a, k) => {
      alpha(c, k, () => cap(c, 665, Z - 48, cond, pink, tr(1, 0) ? 300 : 380)); fitText(c, eq, 665, Z + 6, 27, w, 500);
      alpha(c, a, () => fitText(c, name, 665, Z + 54, 28, g));
    };
    right(172, tr('FeBr₃ 催化', 'FeBr₃ catalyst'), 'C₆H₆ ＋ Br₂ → C₆H₅Br ＋ HBr', tr('溴苯', 'bromobenzene'), sg(u, 3.8, 4.6), 1);
    alpha(c, sg(u, 4.4, 5.2) * 0.999 + 0.001, () => right(354, tr('濃硝酸＋濃硫酸，加熱', 'conc. HNO₃ + H₂SO₄, warm'), 'C₆H₆ ＋ HNO₃ → C₆H₅NO₂ ＋ H₂O', tr('硝基苯', 'nitrobenzene'), sg(u, 8, 8.8), 1));
    alpha(c, sg(u, 8.8, 9.6), () => {
      [172, 354].forEach(Z => { hex(c, X, Z, R + 13, rgba(g, 0.85), 3); });
      fitText(c, tr('環沒有被打開，仍是芳香環', 'The rings are never opened'), 480, 498, 27, y);
    });
  }

  /* ── 4 側鏈氧化 ── */
  function bath(c, x, u, fade, layer) {
    GL.beaker(c, {x, y: 436, w: 150, h: 142, level: 0.8, col: '120,190,225', colA: 0.3, spout: false, ticks: false, inner: c => {
      for (let i = 0; i < 6; i++) { const p = (u * 0.5 + i / 6) % 1; c.beginPath(); c.arc(x + (i % 2 ? 1 : -1) * (50 + (i * 7) % 14), lerp(410, 325, p), 3.5, 0, TAU); c.strokeStyle = rgba(w, 0.6); c.lineWidth = 1.6; c.stroke(); }
    }});
    GL.tube(c, {x, y: 142, len: 262, r: 34, fill: 0.5, col: css('#8a2fc4', fade, '#dfeaf0'), colA: lerp(0.95, 0.25, fade), t: u, inner: (c, G) => {
      alpha(c, layer, () => { const z = G.surfY; c.fillStyle = 'rgba(214,232,236,0.4)'; c.fillRect(x - 34, z - 26, 68, 26); c.beginPath(); c.ellipse(x, z - 26, 31, 9, 0, 0, TAU); c.fillStyle = 'rgba(225,240,244,0.4)'; c.fill(); c.strokeStyle = rgba(w, 0.75); c.lineWidth = 1.6; c.stroke(); });
    }});
    for (let i = 0; i < 2; i++) { const p = (u * 0.35 + i / 2) % 1; alpha(c, Math.sin(p * Math.PI) * 0.6, () => { c.beginPath(); const xx = x + (i ? 58 : -58), z0 = 278 - p * 40; c.moveTo(xx, z0); c.bezierCurveTo(xx + 10, z0 - 12, xx - 10, z0 - 22, xx, z0 - 34); c.strokeStyle = w; c.lineWidth = 3; c.stroke(); }); }
  }
  function step4(c, s) {
    const u = s.u, q = sg(u, 2, 5.4), R = 50, X = 150, Z = 280, X2 = 610;
    frame(c, tr('熱的酸性 KMnO₄：只氧化側鏈的甲基', 'Hot acidic KMnO₄ oxidises only the side chain'), null);
    line(c, 480, 86, 480, 446, rgba(d, 0.28), 2);
    bath(c, 372, u, sg(u, 2.4, 6.4), 1 - sg(u, 3, 6)); bath(c, 832, u + 0.4, 0, 1);
    /* 甲苯 → 苯甲酸 */
    hex(c, X, Z, R); ring(c, X, Z, R);
    const C0 = [X, Z - R - 58]; bond(c, V(X, Z, R, 0), C0);
    const off = sg(q, 0, 0.55), inn = sg(q, 0.4, 1);
    [[-46, -8, -90, -20], [46, -8, 80, 60], [0, -48, 10, -90]].forEach(v => { alpha(c, 1 - off, () => { const h = [C0[0] + v[0] + v[2] * off * 0.6, C0[1] + v[1] + v[3] * off * 0.6]; bond(c, C0, h, 1, w, 1 - off * 3); atom(c, 'H', ...h); }); });
    const O1 = L2([X - 80, 95], [C0[0] - 46, C0[1] - 32], inn), O2 = L2([X + 110, 95], [C0[0] + 48, C0[1] - 28], inn), H2 = [O2[0] + 38, O2[1] + 4];
    alpha(c, inn * 2, () => { bond(c, C0, O1, 2, g, sg(inn, 0.7, 1)); bond(c, C0, O2, 1, g, sg(inn, 0.7, 1)); bond(c, O2, H2); atom(c, 'O', ...O1); atom(c, 'O', ...O2); atom(c, 'H', ...H2); });
    atom(c, 'C', ...C0);
    alpha(c, 1 - sg(u, 3, 3.8), () => fitText(c, tr('甲苯', 'toluene'), X, 366, 28, w)); alpha(c, sg(u, 4.6, 5.4), () => fitText(c, tr('苯甲酸', 'benzoic acid'), X, 366, 28, g));
    alpha(c, sg(u, 6, 6.8), () => fitText(c, tr('紫色褪去', 'purple fades'), X, 412, 26, y)); 
    /* 苯：KMnO₄ 撞上來也沒事 */
    hex(c, X2, Z, R); ring(c, X2, Z, R);
    if (u > 1.6 && u < 7) for (let i = 0; i < 3; i++) {
      const p = ((u - 1.6) / 1.8 + i / 3) % 1, a = -0.6 + i * 1.1 - Math.PI / 2, rr = 72 + 62 * Math.abs(1 - 2 * p), px = X2 + Math.cos(a) * rr, pz = Z + Math.sin(a) * rr;
      alpha(c, 0.95 * Math.sin(p * Math.PI) * (1 - sg(u, 6.3, 7)), () => { c.beginPath(); c.arc(px, pz, 11, 0, TAU); c.fillStyle = '#b06be0'; c.fill(); c.strokeStyle = w; c.lineWidth = 2; c.stroke(); });
    }
    fitText(c, tr('苯', 'benzene'), X2, 366, 28, w); alpha(c, sg(u, 6, 6.8), () => fitText(c, tr('不反應，仍紫', 'stays purple'), X2, 412, 26, '#c99af0', 230));
    alpha(c, sg(u, 6.8, 7.8), () => fitText(c, '5C₆H₅CH₃ ＋ 6MnO₄⁻ ＋ 18H⁺ → 5C₆H₅COOH ＋ 6Mn²⁺ ＋ 14H₂O', 480, 498, 26, y, 890));
  }

  /* ── 5 鄰間對、萘 ── */
  function step5(c, s) {
    const u = s.u, R = 48, Z = 218;
    frame(c, tr('兩個甲基的位置：鄰、間、對', 'Two methyl groups: ortho, meta, para'), tr('二甲苯都是 C₈H₁₀，只差位置；萘是兩環共用一邊', 'Xylenes share C₈H₁₀; naphthalene shares one edge'));
    const me = (x, a, col) => { const p = [x + Math.cos(a) * R, Z + Math.sin(a) * R], q = [x + Math.cos(a) * (R + 30), Z + Math.sin(a) * (R + 30)]; line(c, ...p, ...q, col, 4); const t = [x + Math.cos(a) * (R + 46) + Math.cos(a) * 10, Z + Math.sin(a) * (R + 46)]; fitText(c, 'CH₃', t[0], t[1], 24, col); };
    [['鄰', 'ortho', 1, y], ['間', 'meta', 2, g], ['對', 'para', 3, pink]].forEach(([zh, en, n, col], i) => {
      const x = 92 + i * 184, k = sg(u, 0.8 + i * 1.3, 1.9 + i * 1.3), a0 = -Math.PI / 2, a1 = a0 + n * Math.PI / 3 * k;
      hex(c, x, Z, R); ring(c, x, Z, R, rgba(w, 0.6)); me(x, a0, w);
      if (k > 0.01) {
        c.save(); c.strokeStyle = col; c.lineWidth = 5; c.beginPath(); c.arc(x, Z, R * 0.58, a0, a1); c.stroke(); c.restore();
        alpha(c, sg(k, 0.3, 0.6), () => me(x, a1, col));
        alpha(c, sg(k, 0.8, 1), () => { fitText(c, tr(zh, en), x, 366, 32, col); fitText(c, '1,' + (n + 1), x, 408, 26, col); });
      }
    });
    line(c, 566, 96, 566, 440, rgba(d, 0.3), 2);
    /* 萘 */
    const r = 56, h = r * Math.sqrt(3) / 2, q = sg(u, 5.4, 7), X = 760, xl = X - lerp(h + 34, h, q), xr = X + lerp(h + 34, h, q), on = sg(u, 4.6, 5.3);
    alpha(c, on, () => {
      hex(c, xl, Z, r); hex(c, xr, Z, r); inner(c, xl, Z, r, [1, 3, 5]); inner(c, xr, Z, r, [0, 2]); alpha(c, 1 - sg(q, 0.7, 1), () => inner(c, xr, Z, r, [4]));
      alpha(c, sg(u, 7, 7.6), () => { line(c, X, Z - r / 2, X, Z + r / 2, o, 7); fitText(c, tr('共用 2 個 C', '2 shared C'), X, 118, 26, o); });
      alpha(c, 1 - sg(q, 0, 0.5), () => fitText(c, tr('兩個苯環', 'two benzene rings'), X, 330, 26, d));
      alpha(c, sg(u, 7.2, 8), () => { fitText(c, tr('萘 C₁₀H₈', 'Naphthalene C₁₀H₈'), X, 366, 32, o, 350); fitText(c, '6 ＋ 6 − 2 ＝ 10 C', X, 408, 26, w); });
    });
  }

  mount('arom', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
