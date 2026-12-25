/* hs_chem_25：沉澱、焰色與氣體鑑別（cvs-ident，960 × 540）
   1 溶不溶 2 加酸冒氣 3 沉澱抓陰離子 4 焰色認陽離子 5 五種氣體。只畫參與反應的粒子，數量為示意。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, rgba, fitText, line, vec, box, mount} = window.C01;
  const G = window.ChemGlass, CD = window.ChemDropper, TAU = Math.PI * 2, INK = '#0d201a';
  const seg = (u, a, e) => clamp((u - a) / (e - a)), sm = v => W5.ease(v), sg = (u, a, e) => sm(seg(u, a, e));
  const rnd = i => W5.hash(i + 0.37);
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); };
  const mixC = (A, B, q) => A.map((v, i) => Math.round(lerp(v, B[i], clamp(q)))).join(',');
  /* 標題與底部結論 */
  function frame(c, title, foot, a = 1) { fitText(c, title, 480, 44, 30, w, 910); fade(c, a, () => fitText(c, foot, 480, 506, 26, y, 920)); }
  /* 不透明原子球 */
  function atom(c, x, z, r, col, lab) {
    c.beginPath(); c.arc(x, z, r, 0, TAU); c.fillStyle = W5.mix(col, '#0b1a15', 0.35); c.fill();
    const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.38, r * 0.08, x, z, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, col); gr.addColorStop(1, W5.mix(col, '#0b1a15', 0.35));
    c.fillStyle = gr; c.fill(); c.strokeStyle = 'rgba(13,32,26,0.55)'; c.lineWidth = 1.2; c.stroke();
    if (lab) fitText(c, lab, x, z + 1, 22, INK, 60);
  }
  const bench = (c, z = 440, X = 930) => { const gr = c.createLinearGradient(0, z, 0, z + 12); gr.addColorStop(0, '#7a5636'); gr.addColorStop(1, 'rgba(90,61,37,0)'); c.fillStyle = gr; c.fillRect(30, z, X - 30, 12); line(c, 30, z, X, z, '#a87e55', 2); };
  const STEPS = [9, 10, 11, 11, 11], WATER = '165,212,238', WHITE = '#f4f3ec';

  /* 一排滴液：回傳已落下的滴數（含小數） */
  const DROP = 1.1, HIT = CD.SPLASH * DROP;
  function drops(c, x, tip, surf, u, at, col, len = 36, fill0 = 0.85) {
    const i = at.findIndex(q => u < q + DROP), on = i >= 0 && u > at[i], q = on ? (u - at[i]) / DROP : 0;
    const done = at.filter(v => u > v + 0.4 * DROP).length;
    CD.draw(c, {x, y: tip, len, fill: fill0 - 0.6 * done / at.length, col: rgba(col, 0.7), squeeze: on ? CD.squeezeAt(q) : 0});
    if (on) CD.drip(c, {x, tipY: tip, surfY: surf, q, col: rgba(col, 0.95), r: 5});
    return at.reduce((n, v) => n + seg(u, v + HIT, v + HIT + 0.3), 0);
  }

  /* ── 1 溶解度 ── */
  const SALT = [['NaCl', 1], ['Na₂CO₃', 1], ['CaCO₃', 0], ['BaSO₄', 0]];
  function spoon(c, x, z, ang, amt) {                      /* 藥匙：匙面在左下，柄往右上 */
    c.save(); c.translate(x, z); c.rotate(ang);
    line(c, 16, 0, 92, 0, '#aebbc2', 6); line(c, 16, -1.5, 92, -1.5, '#eef4f6', 2);
    if (amt > 0.02) { c.fillStyle = WHITE; c.beginPath(); c.ellipse(-4, -3, 19 * Math.sqrt(amt), 13 * amt, 0, Math.PI, TAU); c.fill(); }
    c.fillStyle = '#c5d0d5'; c.beginPath(); c.ellipse(-3, -2, 24, 9, 0, 0, Math.PI); c.fill(); line(c, -27, -2, 21, -2, '#eef4f6', 2);
    c.restore();
  }
  function step1(c, s) {
    const u = s.u, Z = 400, N = 34;
    frame(c, tr('第一關：加水，看溶不溶', 'Test 1: add water. Does it dissolve?'),
      tr('加水一試，四瓶白粉先分成兩堆', 'One splash of water sorts four white powders into two groups'), sg(u, 6.6, 7.4));
    bench(c, Z);
    SALT.forEach(([name, sol], i) => {
      const x = 132 + i * 232, t0 = 0.5 + i * 0.35, pour = sg(u, t0, t0 + 0.6), left = 1 - seg(u, t0 + 0.4, t0 + 2.2);
      const cloud = sol ? 0 : seg(u, t0 + 1.2, t0 + 2.4) * (1 - 0.8 * seg(u, t0 + 3, t0 + 5.6));
      const liq = mixC([165, 212, 238], [240, 242, 238], cloud * 0.9);
      G.beaker(c, {x, y: Z, w: 150, h: 160, level: 0.66, col: liq, colA: 0.45 + 0.35 * cloud, ticks: false, spout: false, inner: (c, q) => {
        /* 粉粒：落下 → 溶的邊沉邊變小、離子散開；不溶的堆到杯底 */
        if (!sol) { const h = sg(u, t0 + 2, t0 + 5.4) * 24; c.fillStyle = WHITE; c.beginPath(); c.moveTo(x - 62, q.bot + 8); c.quadraticCurveTo(x, q.bot + 8 - h * 2.4, x + 62, q.bot + 8); c.ellipse(x, q.bot + 6, 62, 13, 0, 0, Math.PI); if (h > 1) c.fill(); }
        for (let j = 0; j < N; j++) {
          const a = t0 + 0.5 + rnd(j) * 1.6, fall = seg(u, a, a + 0.45), sink = seg(u, a + 0.45, a + 0.45 + (sol ? 2.2 : 2.6) * (0.7 + 0.5 * rnd(j + 50)));
          if (fall < 1) continue;
          const px = x + (rnd(j + 90) - 0.5) * lerp(40, sol ? 126 : 100, sm(sink)), pz = lerp(q.surfY, q.bot - 2 - (sol ? 0 : 14 * rnd(j + 7)), sol ? sink * (0.25 + 0.7 * rnd(j + 20)) : sink);
          const r = sol ? 4.2 * (1 - sink) : 4.2 * (1 - 0.5 * seg(u, t0 + 5, t0 + 5.6));
          if (r > 0.4) { c.beginPath(); c.arc(px, pz, r, 0, TAU); c.fillStyle = WHITE; c.fill(); }
          if (sol && j < (i ? 15 : 14)) fade(c, seg(sink, 0.55, 1), () => atom(c, px + 5 * Math.sin(u * 1.3 + j * 2), pz + 5 * Math.cos(u * 1.1 + j), (i ? j % 3 === 2 : j % 2) ? 7 : 5.5, (i ? j % 3 === 2 : j % 2) ? (i ? o : g) : '#c9a6ff'));
        }
      }});
      for (let j = 0; j < N; j++) { const a = t0 + 0.5 + rnd(j) * 1.6, f = seg(u, a, a + 0.45); if (f > 0 && f < 1) { c.beginPath(); c.arc(x + (rnd(j + 90) - 0.5) * 40, lerp(160, 292, f * f), 4, 0, TAU); c.fillStyle = WHITE; c.fill(); } }
      fade(c, 1 - seg(u, t0 + 2.4, t0 + 3), () => spoon(c, x + 8, 146, -0.12 - 0.45 * pour, left));
      fitText(c, name, x, Z + 32, 27, w, 180);
      fade(c, sg(u, t0 + 4.6, t0 + 5.4), () => W5.pill(c, sol ? tr('溶', 'soluble') : tr('不溶', 'insoluble'), x, 170, sol ? b : o, 26));
    });
    fade(c, sg(u, 6, 6.8), () => line(c, 480, 110, 480, 460, rgba(w, 0.4), 2, true));
  }

  /* ── 2 加酸冒氣 ── */
  function pipe(c, P) {
    c.save(); c.lineJoin = 'round'; c.lineCap = 'butt';
    const go = () => { c.beginPath(); c.moveTo(P[0][0], P[0][1]); for (let i = 1; i < P.length - 1; i++) c.arcTo(P[i][0], P[i][1], P[i + 1][0], P[i + 1][1], 14); c.lineTo(P[P.length - 1][0], P[P.length - 1][1]); };
    go(); c.strokeStyle = 'rgba(214,240,250,0.9)'; c.lineWidth = 12; c.stroke(); c.strokeStyle = '#1c3a33'; c.lineWidth = 8; c.stroke(); c.restore();
  }
  function along(P, q) {
    const L = P.slice(1).map((p, i) => Math.hypot(p[0] - P[i][0], p[1] - P[i][1])); let m = clamp(q) * L.reduce((a, e) => a + e, 0);
    for (let i = 0; i < L.length; i++) { if (m <= L[i] || i === L.length - 1) { const f = m / L[i]; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; } m -= L[i]; }
  }
  const co2 = (c, x, z, r = 7, a = 0) => { const p = Math.cos(a) * r * 1.45, q = Math.sin(a) * r * 1.45; atom(c, x - p, z - q, r, o); atom(c, x + p, z + q, r, o); atom(c, x, z, r, '#66757a'); };
  function cone(c, x, z, hw, h, lv, col, a, inner) {      /* 錐形瓶 */
    const nk = 24, top = z - h, sh = top + 46, ry = hw * 0.16, wd = Z => lerp(nk, hw, clamp((Z - sh) / (z - ry - sh)));
    const shape = () => { c.beginPath(); c.moveTo(x - nk, top); c.lineTo(x - nk, sh); c.lineTo(x - hw, z - ry); c.ellipse(x, z - ry, hw, ry, 0, Math.PI, 0, true); c.lineTo(x + nk, sh); c.lineTo(x + nk, top); };
    const surf = z - ry - lv * (z - ry - sh);
    G.shadow(c, x, z, hw * 2.6); shape(); c.fillStyle = G.cylGrad(c, x - hw, x + hw, '170,215,235', 0.15); c.fill();
    c.save(); shape(); c.clip(); c.fillStyle = 'rgba(' + col + ',' + a + ')'; c.fillRect(x - hw, surf, hw * 2, h);
    c.beginPath(); c.ellipse(x, surf, wd(surf), ry * 0.7, 0, 0, TAU); c.fill(); if (inner) inner(surf); c.restore();
    shape(); c.strokeStyle = 'rgba(214,240,250,0.92)'; c.lineWidth = 2.6; c.stroke();
    line(c, x - hw * 0.72, z - ry - 6, x - nk * 0.75, sh + 14, 'rgba(255,255,255,0.35)', 5);
    c.beginPath(); c.moveTo(x - nk - 5, top - 13); c.lineTo(x + nk + 5, top - 13); c.lineTo(x + nk - 1, top + 15); c.lineTo(x - nk + 1, top + 15); c.closePath(); c.fillStyle = '#9a5a40'; c.fill();
    return surf;
  }
  function step2(c, s) {
    const u = s.u, Z = 415, X = 250, at = [0.6, 1.7, 2.8], milk = sg(u, 4.2, 8.4), gas = seg(u, 1.5, 2.4);
    frame(c, tr('第二關：滴酸，看冒不冒氣', 'Test 2: add acid. Does it fizz?'),
      tr('冒出的氣體使石灰水變混濁，瓶裡有碳酸鹽', 'The gas turns limewater milky: a carbonate is present'), sg(u, 8, 8.8));
    bench(c, Z);
    const P = [[266, 235], [266, 168], [610, 168], [610, 372]], left = 1 - 0.55 * seg(u, 1.5, 9);
    const surf = cone(c, X, Z, 92, 200, 0.42 + 0.03 * at.filter(v => u > v + HIT).length, WATER, 0.42, surf => {
      for (let i = 0; i < 11; i++) { const r = (11 + 6 * rnd(i)) * Math.sqrt(left); c.beginPath(); c.arc(X - 58 + (i % 6) * 23 + (i > 5 ? 11 : 0), Z - 17 - (i > 5 ? 17 : 0), r, 0, TAU); c.fillStyle = i % 2 ? '#e3e1d6' : WHITE; c.fill(); }
      for (let i = 0; i < 16; i++) { const q = (u * (0.7 + 0.3 * rnd(i)) + rnd(i + 9)) % 1; fade(c, gas * (1 - q * 0.3), () => { c.beginPath(); c.arc(X - 55 + 110 * rnd(i + 30), lerp(Z - 30, surf, q), 3 + 3 * q, 0, TAU); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); }); }
    });
    pipe(c, P.slice(0, 3).concat([[610, 376]]));
    G.beaker(c, {x: 610, y: Z, w: 170, h: 165, level: 0.62, col: mixC([165, 212, 238], [244, 245, 240], milk), colA: 0.42 + 0.5 * milk, ticks: false, spout: false, inner: (c, q) => {
      for (let i = 0; i < 10; i++) { const f = (u * 0.8 + rnd(i + 3)) % 1; fade(c, seg(u, 3.6, 4.2), () => { c.beginPath(); c.arc(610 + (rnd(i) - 0.5) * 20 + 26 * f * (i % 2 ? 1 : -1), lerp(374, q.surfY, f), 4 + 2 * f, 0, TAU); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); }); }
      for (let i = 0; i < 40; i++) { const f = (u * 0.12 + rnd(i + 60)) % 1; fade(c, milk * seg(rnd(i + 11), 0, 1), () => { c.beginPath(); c.arc(610 + (rnd(i + 70) - 0.5) * 150, lerp(q.surfY + 8, q.bot + 6, f), 3, 0, TAU); c.fillStyle = '#ffffff'; c.fill(); }); }
    }});
    for (let i = 0; i < 7; i++) { const t = u - 2 - i * 0.55; if (t < 0) continue; const q = (t % 3.85) / 2.6; if (q < 1) { const [x, z] = along(P, q); co2(c, x, z, 8, q * 5 + i); } }
    /* 滴管穿過橡皮塞 */
    drops(c, 238, 252, surf, u, at, '#bfe6c8', 62); fitText(c, tr('稀鹽酸 HCl', 'dilute HCl'), 212, 168, 24, w, 170, 'right');
    fitText(c, tr('碳酸鹽', 'carbonate'), X, Z + 32, 25, w, 200); fitText(c, tr('石灰水', 'limewater'), 610, Z + 32, 25, w, 200);
    fade(c, sg(u, 2.2, 3), () => { fitText(c, 'CO₃²⁻ + 2H⁺ → CO₂↑ + H₂O', 480, 118, 26, o, 420); });
    fade(c, sg(u, 5, 6), () => { fitText(c, 'CO₂ + Ca(OH)₂', 822, 288, 24, w, 220); fitText(c, '→ CaCO₃↓ + H₂O', 822, 324, 24, w, 220); fitText(c, tr('白色混濁', 'white, milky'), 822, 366, 24, y, 220); });
  }

  /* ── 3 沉澱 ── */
  const CL = '#33cc99', AG = '#c9d3d8', BA = '#a78bfa', S_ = '#ffe066';
  const so4 = (c, x, z) => { [[-13, -10], [13, -10], [-13, 11], [13, 11]].forEach(q => atom(c, x + q[0], z + q[1], 9, o)); atom(c, x, z, 12, S_); };
  function ppt(c, u, x, at, cat, an) {
    const surf = G.beaker(c, {x, y: 400, w: 250, h: 200, level: 0.68, col: mixC([165, 212, 238], [236, 240, 238], 0.6 * seg(u, 1.4, 4.5) * (1 - seg(u, 4.5, 6))), colA: 0.5, ticks: false, spout: false, inner: (c, q) => {
      fade(c, sg(u, 3.4, 6), () => { c.fillStyle = rgba(WHITE, 0.55); c.beginPath(); c.ellipse(x, 374, 112, 20, 0, 0, TAU); c.fill(); });
      for (let i = 0; i < 4; i++) {
        const t = at[i >> 1] + HIT + (i % 2) * 0.15, m = sg(u, t, t + 0.9), k = sg(u, t + 1, t + 2.3), hx = x - 84 + i * 56, hz = 278 + (i % 2) * 34 + 4 * Math.sin(u * 2 + i);
        const row = i >> 1, col = i % 2, sx = x - 38 + col * 76, sz = 368 - row * 38, flip = row ? 1 : -1;
        const mx = lerp(hx, sx, k), mz = lerp(hz, sz, k);
        an(c, mx + 19 * flip * lerp(0, 1, m), mz);
        if (u > t) cat(c, lerp(x, mx - 19 * flip, m), lerp(q.surfY + 6, mz, m));
      }
    }}).surfY;
    return surf;
  }
  function step3(c, s) {
    const u = s.u, at = [0.8, 2.1], ac = [6.2, 7.3];
    frame(c, tr('第三關：滴試劑，沉澱抓出陰離子', 'Test 3: precipitates reveal the anion'),
      tr('兩種都是白色沉澱，試劑不同，抓到的陰離子也不同', 'Both solids are white; the reagent tells which anion it is'), sg(u, 9, 9.8));
    bench(c, 400);
    const s1 = ppt(c, u, 250, at, (c, x, z) => atom(c, x, z, 18, AG, 'Ag'), (c, x, z) => atom(c, x, z, 18, CL, 'Cl'));
    const s2 = ppt(c, u, 710, at, (c, x, z) => atom(c, x, z, 18, BA, 'Ba'), so4);
    drops(c, 250, 162, s1, u, at, '#c9d3d8'); fitText(c, 'AgNO₃', 278, 108, 26, AG, 140, 'left');
    drops(c, 680, 162, s2, u, at, '#a78bfa'); fitText(c, 'BaCl₂', 652, 112, 26, BA, 140, 'right');
    fade(c, sg(u, 5.5, 6.1), () => { drops(c, 760, 162, s2, u, ac, '#ffb38a'); fitText(c, tr('稀鹽酸', 'dilute HCl'), 786, 112, 26, o, 140, 'left'); });
    ac.forEach((q, i) => { for (let j = 0; j < 3; j++) { const t = u - q - HIT; if (t > 0) { const f = sm(t / 1.6); const x = lerp(760, 632 + j * 66 + i * 26, f), z = lerp(s2 + 6, 268 + i * 25, f) + 4 * Math.sin(u * 3 + j); atom(c, x, z, 9, '#ffffff'); line(c, x - 4, z, x + 4, z, INK, 2); line(c, x, z - 4, x, z + 4, INK, 2); } } });
    fitText(c, 'Ag⁺ + Cl⁻ → AgCl↓', 250, 432, 27, w, 400); fitText(c, 'Ba²⁺ + SO₄²⁻ → BaSO₄↓', 710, 432, 27, w, 400);
    fade(c, sg(u, 4.6, 5.4), () => fitText(c, tr('白色沉澱：有 Cl⁻', 'white solid: Cl⁻ present'), 250, 463, 24, CL, 400));
    fade(c, sg(u, 8.2, 9), () => fitText(c, tr('白色，加酸也不溶：有 SO₄²⁻', 'white, stays in acid: SO₄²⁻ present'), 710, 463, 24, y, 430));
  }

  /* ── 4 焰色 ── */
  const FL = [['Li⁺', '紅', 'red', '#ff3b4e'], ['Na⁺', '黃', 'yellow', '#ffc814'], ['K⁺', '紫', 'violet', '#b685ff'], ['Ca²⁺', '磚紅', 'brick red', '#e8622f'],
    ['Sr²⁺', '深紅', 'crimson', '#d3122f'], ['Ba²⁺', '黃綠', 'lime green', '#b9ee3f'], ['Cu²⁺', '藍綠', 'blue-green', '#1fd4b4']];
  function fire(c, x, z, h, t, col, q) {
    const f = 1 + 0.04 * Math.sin(t * 15 + x) + 0.03 * Math.sin(t * 27), sw = Math.sin(t * 6 + x) * h * 0.02;
    const tongue = (H, W, stops) => { const gr = c.createLinearGradient(0, z + 4, 0, z - H); stops.forEach((v, i) => gr.addColorStop(i / (stops.length - 1), v)); c.fillStyle = gr; c.beginPath(); c.moveTo(x - W * 0.6, z); c.bezierCurveTo(x - W * 1.25, z - H * 0.35, x - W * 0.3 + sw, z - H * 0.75, x + sw, z - H); c.bezierCurveTo(x + W * 0.3 + sw, z - H * 0.75, x + W * 1.25, z - H * 0.35, x + W * 0.6, z); c.quadraticCurveTo(x, z + W * 0.35, x - W * 0.6, z); c.fill(); };
    if (q > 0) W5.glow(c, x, z - h * 0.5, h * 0.95, col, 0.42 * q);
    tongue(h * f, h * 0.24, ['rgba(70,130,255,0.55)', 'rgba(90,150,255,0.35)', 'rgba(120,180,255,0.08)']);
    if (q > 0) fade(c, q, () => tongue(h * f * 1.03, h * 0.25, [rgba(col, 0.35), rgba(col, 0.98), rgba(col, 0.9), rgba(col, 0.12)]));
    tongue(h * 0.36, h * 0.12, ['rgba(120,190,255,0.9)', 'rgba(170,225,255,0.75)', 'rgba(200,240,255,0.2)']);
  }
  function burner(c, x, z, k = 1) {
    c.save(); c.translate(x, z); c.scale(k, k); const m = (a, e) => { const gr = c.createLinearGradient(a, 0, e, 0); gr.addColorStop(0, '#59656c'); gr.addColorStop(0.35, '#e2eaed'); gr.addColorStop(1, '#4d585f'); return gr; };
    c.fillStyle = m(-56, 56); c.beginPath(); c.moveTo(-56, 0); c.lineTo(-50, -13); c.lineTo(50, -13); c.lineTo(56, 0); c.closePath(); c.fill();
    c.fillStyle = m(-13, 13); c.fillRect(-13, -118, 26, 106); c.fillStyle = m(-19, 19); c.fillRect(-19, -52, 38, 26);
    c.fillStyle = '#26363a'; c.beginPath(); c.ellipse(0, -39, 6, 8, 0, 0, TAU); c.fill(); c.fillStyle = '#8b979d'; c.fillRect(13, -24, 34, 8);
    c.beginPath(); c.ellipse(0, -118, 13, 4, 0, 0, TAU); c.fillStyle = '#39474c'; c.fill(); c.restore();
  }
  function step4(c, s) {
    const u = s.u, D = 1.28, i = Math.min(6, Math.floor((u - 0.4) / D)), q = i < 0 ? 0 : u > 0.4 + 7 * D ? 1 : (u - 0.4 - i * D) / D, F = FL[Math.max(0, i)];
    const last = i === 6 && q > 0.75, inn = i < 0 ? 0 : last ? 1 : sg(q, 0, 0.3) * (1 - sg(q, 0.82, 1)), hot = i < 0 ? 0 : last ? 1 : sg(q, 0.24, 0.42) * (1 - sg(q, 0.8, 0.95));
    frame(c, tr('第四關：看火焰顏色，認出陽離子', 'Test 4: flame colour reveals the cation'),
      tr('鉑絲沾一點樣品送進火焰，顏色就是金屬離子的名牌', 'Dip a platinum wire, hold it in the flame, read the colour'));
    bench(c, 430, 400); burner(c, 180, 430, 1.05); fire(c, 180, 306, 190, u, F[3], hot);
    /* 鉑絲（玻棒柄） */
    const X = lerp(330, 186, inn), z = 232; line(c, X + 10, z, X + 74, z, '#e9eef0', 3); line(c, X + 72, z, X + 170, z, '#9fc9d8', 9); line(c, X + 74, z - 2, X + 168, z - 2, '#f2fbff', 2.5);
    c.beginPath(); c.arc(X + 4, z, 7, 0, TAU); c.strokeStyle = '#e9eef0'; c.lineWidth = 3; c.stroke(); c.beginPath(); c.arc(X + 4, z, 5, 0, TAU); c.fillStyle = i < 0 ? '#ffffff' : W5.mix(F[3], '#ffffff', 0.45); c.fill();
    fitText(c, tr('鉑絲', 'platinum wire'), 338, 272, 23, d, 170); fitText(c, tr('本生燈', 'burner'), 292, 402, 23, d, 120);
    FL.forEach((v, j) => {
      const on = j < i || (j === i && last) ? 1 : j === i ? sg(q, 0.35, 0.65) : 0, x = j < 4 ? 510 + j * 124 : 572 + (j - 4) * 124, z0 = j < 4 ? 214 : 392;
      box(c, x - 60, z0 - 118, 120, 170, rgba(on ? v[3] : d, 0.25 + 0.6 * on), 'rgba(11,26,21,0.55)', 12, 2);
      if (on) fade(c, on, () => fire(c, x, z0 - 22, 86, u + j, v[3], 1));
      fitText(c, v[0], x, z0 + 4, 26, on > 0.5 ? w : rgba(d, 0.6), 100); fade(c, on, () => fitText(c, tr(v[1], v[2]), x, z0 + 33, 24, W5.mix(v[3], '#ffffff', 0.35), 106));
    });
  }

  /* ── 5 氣體 ── */
  function splint(c, x, z, ang, fire_, t, glow) {           /* 木條：點火端在 (x,z) */
    c.save(); c.translate(x, z); c.rotate(ang); c.fillStyle = '#c89a62'; c.fillRect(-4, 0, 8, 105); c.fillStyle = '#3a2a20'; c.fillRect(-4, 0, 8, 14); c.restore();
    if (glow) { W5.glow(c, x, z + 4, 17, '#ff7a2a', 0.9); c.beginPath(); c.arc(x, z + 4, 5, 0, TAU); c.fillStyle = '#ff8c3a'; c.fill(); }
    if (fire_ > 0.02) G.flame(c, x, z + 4, 58 * fire_, t);
  }
  function paper(c, x, z, col, wetA) {
    line(c, x - 72, z, x + 72, z, '#b9dbe4', 7); line(c, x - 70, z - 2, x + 70, z - 2, '#f2fbff', 2);
    c.fillStyle = col; c.fillRect(x - 13, z - 3, 26, 92); c.fillStyle = 'rgba(255,255,255,' + 0.25 * wetA + ')'; c.fillRect(x - 9, z + 4, 5, 78);
  }
  const mixRGB = (A, B, q) => 'rgb(' + mixC(A, B, q) + ')';
  function step5(c, s) {
    const u = s.u, Z = 385, X = [102, 291, 480, 669, 858], T = [0.4, 2.2, 4, 5.8, 7.6];
    frame(c, tr('第五關：五種氣體，各有一招', 'Test 5: five gases, five tests'), tr('先猜是哪種氣體，再用對應的方法確認', 'Guess the gas, then confirm it with its own test'));
    bench(c, Z);
    const A = T.map(t => seg(u, t, t + 1.7));
    /* H₂：管口朝下，點火爆鳴 */
    { const x = X[0], q = A[0], pop = seg(q, 0.5, 0.95); G.tube(c, {x, y: 250, len: 135, r: 26, ang: Math.PI, lip: true, inner: c => { for (let i = 0; i < 7; i++) fade(c, 1 - seg(q, 0.5, 0.65), () => { const px = x - 14 + 28 * rnd(i) + 3 * Math.sin(u * 3 + i), pz = 140 + 90 * rnd(i + 5); atom(c, px - 4, pz, 5, '#ffffff'); atom(c, px + 4, pz, 5, '#ffffff'); }); }});
      const z = lerp(345, 268, sg(q, 0, 0.5)); splint(c, x, z, 0, 0.6, u);
      if (pop > 0 && pop < 1) { W5.glow(c, x, 246, 30 + 55 * pop, '#ffd27a', 0.95 * (1 - pop)); for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x, 246, 26 + 46 * pop + i * 13, -0.9, 0.9); c.moveTo(x, 246); c.strokeStyle = rgba(y, 1 - pop); c.lineWidth = 3; c.beginPath(); c.arc(x, 246, 26 + 40 * pop + i * 13, -0.8, 0.8); c.stroke(); c.beginPath(); c.arc(x, 246, 26 + 40 * pop + i * 13, Math.PI - 0.8, Math.PI + 0.8); c.stroke(); } }
      fade(c, seg(q, 0.55, 0.7), () => { fitText(c, tr('啵！', 'pop!'), x + 60, 212, 26, y, 80); }); }
    /* O₂：餘燼復燃 */
    { const x = X[1], q = A[1], dn = sg(q, 0, 0.5); G.jar(c, {x, y: Z, w: 120, h: 165, inner: c => { for (let i = 0; i < 6; i++) { const px = x - 40 + 80 * rnd(i + 2), pz = 240 + 110 * rnd(i + 8) + 3 * Math.sin(u * 2 + i); if (Math.abs(px - x) > 16) { atom(c, px - 5, pz, 6, o); atom(c, px + 5, pz, 6, o); } } }});
      const z = lerp(150, 300, dn); c.save(); c.translate(x, z); c.fillStyle = '#c89a62'; c.fillRect(-4, -125 + 30 * 0, 8, 125); c.fillStyle = '#3a2a20'; c.fillRect(-4, -14, 8, 14); c.restore();
      W5.glow(c, x, z - 3, 16, '#ff7a2a', 0.9); c.beginPath(); c.arc(x, z - 3, 5, 0, TAU); c.fillStyle = '#ff8c3a'; c.fill(); G.flame(c, x, z, 78 * sg(q, 0.5, 0.9), u); }
    /* CO₂：石灰水混濁 */
    { const x = X[2], q = A[2], m = sg(q, 0.25, 1); pipe(c, [[x - 66, 150], [x, 150], [x, 352]]);
      G.beaker(c, {x, y: Z, w: 120, h: 125, level: 0.65, col: mixC([165, 212, 238], [246, 247, 242], m), colA: 0.45 + 0.47 * m, ticks: false, spout: false, inner: (c, v) => { for (let i = 0; i < 8; i++) { const f = (u * 0.9 + rnd(i)) % 1; fade(c, seg(q, 0.05, 0.2), () => { c.beginPath(); c.arc(x + (i % 2 ? 1 : -1) * (4 + 26 * f * rnd(i + 4)), lerp(350, v.surfY, f), 4, 0, TAU); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.stroke(); }); } }});
      for (let i = 0; i < 4; i++) { const t = u - T[2] - i * 0.45 + 0.4; if (t > 0) { const f = (t % 1.8) / 1.6; if (f < 1) { const P = along([[x - 60, 150], [x, 150], [x, 345]], f); co2(c, P[0], P[1], 7, f * 4); } } } }
    /* NH₃：濕紅石蕊變藍 */
    { const x = X[3], q = A[3]; const dz = lerp(-60, 0, sg(q, 0, 0.35)); G.jar(c, {x, y: Z, w: 120, h: 165, inner: c => { for (let i = 0; i < 6; i++) { const px = x + (i % 2 ? 1 : -1) * (30 + 14 * rnd(i)), pz = 235 + 24 * i + 3 * Math.sin(u * 2 + i); [[-7, 5], [7, 5], [0, 8]].forEach(e => atom(c, px + e[0], pz + e[1], 4.5, '#ffffff')); atom(c, px, pz, 7, b); } }});
      paper(c, x, 196 + dz, mixRGB([232, 92, 104], [70, 120, 235], sg(q, 0.4, 1)), 1); }
    /* Cl₂：KI 澱粉試紙變藍 */
    { const x = X[4], q = A[4]; const dz = lerp(-60, 0, sg(q, 0, 0.35)); G.jar(c, {x, y: Z, w: 120, h: 165, gas: '190,220,70', gasA: 0.9, inner: c => { for (let i = 0; i < 6; i++) { const px = x + (i % 2 ? 1 : -1) * (30 + 12 * rnd(i)), pz = 238 + 23 * i + 3 * Math.sin(u * 2 + i); atom(c, px - 6, pz, 7, CL); atom(c, px + 6, pz, 7, CL); } }});
      paper(c, x, 196 + dz, mixRGB([240, 238, 226], [38, 52, 150], sg(q, 0.4, 1)), 1); }
    const L = [['H₂', tr('點火有爆鳴聲', 'burns with a pop')], ['O₂', tr('餘燼復燃', 'relights splint')], ['CO₂', tr('石灰水變混濁', 'limewater milky')], ['NH₃', tr('濕紅石蕊變藍', 'red litmus → blue')], ['Cl₂', tr('濕碘化鉀澱粉', 'moist KI–starch')]];
    L.forEach((v, i) => { fitText(c, v[0], X[i], 414, 30, [w, o, w, b, CL][i], 120); fade(c, sg(A[i], 0.5, 0.9), () => { fitText(c, v[1], X[i], 446, 23, w, 184); if (i === 4) fitText(c, tr('試紙變藍', 'paper → blue'), X[i], 474, 23, w, 184); }); });
  }
  mount('ident', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
