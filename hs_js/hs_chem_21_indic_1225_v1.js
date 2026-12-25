/* hs_chem_21 分頁 4：指示劑選擇（五步；純函式，u 為該步秒數）。顏色由 C21.tint、pH 由 C21 計算 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, clamp, num, lerp, rgba, css, tint, IND,
    fitText, line, vec, dot, circ, ball, box, burette, flask, drop, ripple, stand, plot} = C21;
  const {ease, rr, glow} = W5, D = window.ChemDropper;
  const at = (u, a, len = 0.6) => ease((u - a) / len);          /* 從第 a 秒起淡入 */
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  const memo = f => { const m = new Map(); return v => { const q = Math.round(v * 1000); if (!m.has(q)) m.set(q, f(q / 1000)); return m.get(q); }; };
  const strong = memo(v => C21.pHAcid('HCl', 0.1, 25, 0.1, v));
  const weak = memo(v => C21.pHAcid('CH3COOH', 0.1, 25, 0.1, v));
  const base = memo(v => C21.pHBase(0.1, 25, 0.1, v));
  const INK = {mo: IND.mo.c1, lit: IND.lit.c1, pp: IND.pp.c1};
  const name = key => tr(IND[key].zh, IND[key].en);

  function frame(c, title, foot, a) {
    fitText(c, title, 480, 48, 28, w, 880);
    line(c, 35, 470, 925, 470, rgba(d, 0.34), 2);
    fade(c, a, () => fitText(c, foot, 480, 500, 26, y, 890));
  }

  /* ───────── 1 指示劑是弱酸 ───────── */
  const P = {x: 330, y: 75, wd: 595, ht: 270}, FX = 160, TIP = 266;
  const PALE = '#cfeeff', WATER = '#9fdcf5', HOLD = '#fabf9e';
  const BASE = [2.4, 3.3, 4.2], ACID = [7.3, 8.2, 9.1];         /* 液滴落到液面的時刻；每滴帶 2 份 */
  const cell = i => [405 + (i % 4) * 143, i < 4 ? 176 : 286];
  const ORDER = [1, 6, 3, 4, 0, 7];                             /* 被鹼拿走 H⁺ 的先後；剩下兩個維持 HIn */
  function dropper(c, u, L, from, to, s, col, fill) {
    const a = at(u, from, 0.5) * (1 - at(u, to, 0.5));
    fade(c, a, () => {
      const q = L.map(l => (u - l) / 0.9 + D.SPLASH).find(v => v > 0 && v < 1);
      D.draw(c, {x: FX, y: TIP, scale: 1.4, hw: 5.5, len: 55, fill: 0.72 - 0.13 * L.filter(l => u > l - 0.3).length, col: fill, squeeze: q === undefined ? 0 : D.squeezeAt(q)});
      fitText(c, s, FX + 26, 208, 24, col, 130, 'left');
    });
  }
  function s1(c, u) {
    stand1(c);
    /* 每個分子：r＝H⁺ 離開的程度，e＝OH⁻ 走近，m＝變成 H₂O，h＝加酸後 H⁺ 回來 */
    const M = Array.from({length: 8}, (_, i) => {
      const j = ORDER.indexOf(i);
      if (j < 0) return {i, r: 0, e: 0, m: 0, h: 0};
      const q = u - BASE[j >> 1] - (j % 2) * 0.12, z = u - ACID[j >> 1] - (j % 2) * 0.12;
      return {i, on: q > 0.05, back: z > 0.05, r: ease((q - 0.35) / 0.4), e: ease((q - 0.05) / 0.75), m: ease((q - 0.8) / 0.25), h: ease((z - 0.05) / 0.8)};
    });
    const f = M.reduce((s, m) => s + m.r * (1 - m.h), 0) / 8, wig = ease(Math.sin(clamp((u - 0.4) / 1.5) * Math.PI)),   /* 一開始：3 號本來就偶爾分開、又接回 */
      n = M.filter(m => m.r > 0.5 && m.h < 0.97).length + (wig > 0.5 ? 1 : 0);
    const pH = f < 0.001 ? 7 : 9.1 + Math.log10(f / (1 - f));    /* 兩種形式一樣多時在變色範圍中點 */
    const landed = BASE.concat(ACID).reduce((s, l) => s + ease((u - l) / 0.3), 0);
    const F = flask(c, {x: FX, base: 447, wd: 176, ht: 152, level: 0.42 + 0.012 * landed, color: tint('pp', pH)});
    fitText(c, tr('酚酞溶液', 'Phenolphthalein'), FX, 82, 24, w, 260);
    dropper(c, u, BASE, 0.7, 5.5, 'NaOH', b, 'rgba(77,210,255,0.6)');
    dropper(c, u, ACID, 6, 10.2, 'HCl', o, 'rgba(255,128,64,0.6)');
    BASE.forEach(l => D.drip(c, {x: FX, tipY: TIP, surfY: F.surfaceY, q: (u - l) / 0.9 + D.SPLASH}));
    ACID.forEach(l => D.drip(c, {x: FX, tipY: TIP, surfY: F.surfaceY, q: (u - l) / 0.9 + D.SPLASH, col: 'rgba(255,190,150,0.95)'}));

    /* 放大圖 */
    c.beginPath(); c.moveTo(222, 416); c.lineTo(P.x + 1, 310); c.lineTo(P.x + 1, 338); c.closePath(); c.fillStyle = rgba(b, 0.2); c.fill();
    box(c, P.x, P.y, P.wd, P.ht, rgba(b, 0.65), '#12342f', 16, 2.5);
    fitText(c, tr('放大圖', 'Zoom'), P.x + 14, P.y + 21, 22, d, 120, 'left');
    c.save(); rr(c, P.x + 2, P.y + 2, P.wd - 4, P.ht - 4, 15); c.clip();
    M.forEach(m => {                                           /* 已生成的水：留在溶液裡，淡色 */
      if (m.m < 0.98) return;
      const [x, z] = pos(m.i, u);
      fade(c, 0.5, () => { ball(c, x + 21, z + 40, 9, HOLD); ball(c, x + 53, z + 40, 9, HOLD); ball(c, x + 37, z + 26, 20, WATER); });
      fitText(c, 'H₂O', x + 37, z + 27, 22, rgba(w, 0.85), 60);
    });
    M.forEach(m => {
      const [x, z] = pos(m.i, u), ion = m.r > 0.5 && m.h < 0.97, X = x - 28;
      if (m.h > 0.9 && m.h < 1) glow(c, X, z, 50, PALE, 0.4);
      const own = m.r < 0.02 || m.h > 0.97;                    /* H 還接在上面 */
      if (own) {
        const q = m.i === 3 ? wig : 0;
        ball(c, X, z, 27, q > 0.5 ? k : PALE, q > 0.5 ? 'In⁻' : 'HIn');
        ball(c, lerp(X + 31, X + 66, q), z + 10, lerp(10, 20, q), q > 0.3 ? o : HOLD, q > 0.7 ? 'H⁺' : '');
      } else ball(c, X, z, 27, ion ? IND.pp.c1 : PALE, ion ? 'In⁻' : 'HIn');
    });
    M.forEach(m => {
      const [x, z] = pos(m.i, u), X = x - 28;
      if (m.on && m.m < 0.98) {                                 /* H⁺ 離開，OH⁻ 從上面進來抓走它 */
        const hx = lerp(X + 31, x + 36, m.r), hz = lerp(z + 10, z + 26, m.r);
        const ox = lerp(627, x + 37, m.e), oz = lerp(96, z - 8, m.e) + 34 * m.m;
        if (m.m > 0) glow(c, x + 37, z + 26, 46, y, 0.6 * Math.sin(Math.PI * m.m));
        if (m.r > 0.02) ball(c, hx, hz, lerp(10, 20, m.r) - 9 * m.m, o, m.r > 0.6 && m.m < 0.3 ? 'H⁺' : '');
        ball(c, ox - 16, oz + 14, 9, HOLD);
        ball(c, ox, oz, 20, m.m > 0.6 ? WATER : b, m.m > 0.6 ? 'H₂O' : 'OH⁻');
      }
      if (m.back && m.h < 0.97) ball(c, lerp(627, X + 31, m.h), lerp(96, z + 10, m.h), lerp(21, 10, clamp((m.h - 0.7) / 0.3)), o, m.h < 0.85 ? 'H⁺' : '');
    });
    c.restore();

    /* 平衡式與兩邊的數量 */
    fitText(c, 'HIn', 425, 373, 28, PALE, 180); fitText(c, '⇌', 627, 373, 32, w, 60);
    fitText(c, 'H⁺ + In⁻', 830, 373, 28, IND.pp.c1, 190);
    [[330, 8 - n, tr('無色', 'colourless'), PALE], [735, n, tr('粉紅', 'pink'), IND.pp.c1]].forEach(([x, v, s, col]) => {
      box(c, x, 402, 190, 48, col, '#13352e', 10, v > 4 ? 4 : 2);
      fitText(c, s, x + 14, 427, 24, col, 130, 'left'); fitText(c, String(v), x + 176, 427, 30, w, 40, 'right');
    });
    const R = at(u, 2.8, 0.4) * (1 - at(u, 6.6, 0.4)), Lf = at(u, 7.7, 0.4);
    fade(c, R, () => { fitText(c, tr('加鹼：右移', 'Base: shift right'), 627, 410, 24, b, 205); vec(c, 545, 439, 545 + 165 * at(u, 2.8, 1.2), 439, b, 5); });
    fade(c, Lf, () => { fitText(c, tr('加酸：左移', 'Acid: shift left'), 627, 410, 24, o, 205); vec(c, 710, 439, 710 - 165 * at(u, 7.7, 1.2), 439, o, 5); });
    frame(c, tr('指示劑是弱酸：HIn 和 In⁻ 顏色不同', 'An indicator is a weak acid: HIn and In⁻ differ in colour'),
      u < 6.6 ? tr('OH⁻ 抓走 H⁺，更多 HIn 解離成 In⁻，溶液變粉紅', 'OH⁻ removes H⁺, more HIn becomes In⁻: the flask turns pink')
        : tr('H⁺ 變多，In⁻ 又接回 H⁺ 變成 HIn，粉紅色消失', 'With more H⁺, In⁻ turns back into HIn and the pink is gone'),
      u < 6.6 ? at(u, 4.6) * (1 - at(u, 6.1, 0.4)) : at(u, 9.6));
  }
  const pos = (i, u) => { const [x, z] = cell(i); return [x + 2.5 * Math.sin(u * 1.6 + i * 2.1), z + 2.5 * Math.cos(u * 1.3 + i * 1.4)]; };
  const stand1 = c => { c.save(); c.fillStyle = '#3c564d'; rr(c, 50, 448, 220, 10, 4); c.fill(); c.restore(); };

  /* ───────── 2 三種變色範圍 ───────── */
  const X0 = 258, X1 = 804, PX = p => X0 + p / 14 * (X1 - X0), ROWS = [['mo', 148], ['lit', 248], ['pp', 348]];
  function s2(c, u) {
    const p = lerp(1, 13, clamp((u - 0.8) / 7.7)), x = PX(p);
    ROWS.forEach(([key, z]) => {
      const I = IND[key], hot = p > I.lo && p < I.hi;
      fitText(c, name(key), 30, z - 12, 26, w, 200, 'left');
      fitText(c, num(I.lo, 1) + tr('～', '–') + num(I.hi, 1), 30, z + 19, 24, y, 200, 'left');
      c.save(); rr(c, X0, z - 21, X1 - X0, 42, 8); c.fillStyle = '#0b1a15'; c.fill(); c.clip();
      for (let i = X0; i < X1; i += 2) { c.fillStyle = css(tint(key, (i - X0) / (X1 - X0) * 14)); c.fillRect(i, z - 21, 2, 42); }
      c.restore();
      box(c, X0, z - 21, X1 - X0, 42, rgba(w, hot ? 0.95 : 0.45), null, 8, hot ? 3.5 : 2);
      [I.lo, I.hi].forEach((v, i) => {
        line(c, PX(v), z - 30, PX(v), z + 21, w, 2.5);
        fitText(c, num(v, 1), PX(v) + (i ? 5 : -5), z - 34, 22, d, 60, i ? 'left' : 'right');
      });
      W5.label(c, tr(...I.n0), PX(I.lo / 2), z + 1, w, 22);
      W5.label(c, tr(...I.n1), PX((I.hi + 14) / 2), z + 1, w, 22);
      if (hot) glow(c, 872, z + 8, 58, y, 0.45);
      flask(c, {x: 872, base: z + 39, wd: 88, ht: 80, level: 0.62, color: tint(key, p)});
    });
    line(c, X0, 397, X1, 397, d, 2);
    for (let v = 0; v <= 14; v += 2) { line(c, PX(v), 397, PX(v), 403, d, 2); fitText(c, String(v), PX(v), 416, 22, d, 50); }
    line(c, x, 92, x, 397, y, 4);
    c.fillStyle = y; c.beginPath(); c.moveTo(x, 104); c.lineTo(x - 10, 87); c.lineTo(x + 10, 87); c.closePath(); c.fill();
    fitText(c, 'pH ' + num(p, 1), 30, 416, 30, y, 200, 'left');
    /* 目前走到誰的變色範圍 */
    const now = ROWS.map(r => r[0]).filter(q => p > IND[q].lo && p < IND[q].hi);
    if (now.length) fitText(c, now.map(name).join(tr('、', ', ')) + tr(' 變色中', ' changing'), 531, 448, 24, INK[now[now.length - 1]], 560);
    fade(c, at(u, 8.6), () => fitText(c, tr('石蕊的範圍太寬，顏色變得慢，滴定很少用', 'Litmus changes over too wide a range for titration'), 531, 448, 24, b, 640));
    frame(c, tr('每種指示劑，在不同的 pH 變色', 'Each indicator changes at its own pH'),
      tr('指示劑只認得 pH：到了自己的變色範圍才變色', 'An indicator senses only pH: it changes within its own range'), at(u, 8.9));
  }

  /* ───────── 3～5 兩支滴定管同時滴，各自變色就停手 ─────────
     看到變色就停手的 pH：酚酞滴到淡粉紅留住（約 pH 9）或粉紅剛消失（8.2），甲基橙取變色範圍中點 */
  const EQ = 25, FALL = 0.7, KEYS = ['mo', 'pp'], BX = {mo: 92, pp: 246}, ROD = 169;
  function endAt(f, p, up) {
    let lo = 0, hi = 40;
    for (let i = 0; i < 40; i++) { const m = (lo + hi) / 2; if ((f(m) < p) === up) lo = m; else hi = m; }
    return hi;
  }
  const mid = (IND.mo.lo + IND.mo.hi) / 2;
  const E3 = {mo: endAt(strong, mid, true), pp: endAt(strong, 9, true)};
  const E4 = {mo: endAt(weak, mid, true), pp: endAt(weak, 9, true)};
  const E5 = {mo: endAt(base, mid, false), pp: endAt(base, IND.pp.lo, false)};
  /* segs＝[起秒, 迄秒, 起 mL, 迄 mL, 液滴間隔秒]；起秒＝第一滴落到液面；間隔 0＝只有一滴 */
  const volume = (segs, u) => { let v = 0; for (const [a, z, v0, v1] of segs) if (u > a) v = lerp(v0, v1, clamp((u - a) / (z - a))); return v; };
  const lands = ([a, z, , , per]) => per ? Array.from({length: Math.ceil((z - a) / per - 1e-6)}, (_, i) => a + i * per) : [a];

  function rig(c, u, all, f, ends, verdict, va) {
    KEYS.forEach(key => stand(c, {rodX: ROD, top: 100, base: 417, buretteX: BX[key], clampY: 226}));
    KEYS.forEach(key => {
      const x = BX[key], segs = all.filter(s => s[3] <= ends[key] + 1e-6), V = volume(segs, u), L = segs.flatMap(lands);
      const open = Math.max(0, ...segs.map(s => {
        const last = lands(s).pop() - FALL * 0.65;
        return clamp(Math.min((u - s[0] + FALL + 0.1) / 0.1, (last + 0.1 - u) / 0.1));
      }));
      const stop = segs[segs.length - 1][1], end = at(u, stop, 0.4);
      const B = burette(c, {x, top: 118, len: 112, used: V, max: 50, open, marks: 20});
      const T = tint(key, f(V));
      if (u > stop) glow(c, x, 385, 82, w, 0.3 * clamp(1 - (u - stop) / 1.4));
      const F = flask(c, {x, base: 416, wd: 128, ht: 104, level: 0.34 + 0.008 * V, color: T});
      L.forEach(l => { drop(c, x, B.tipY, F.surfaceY, 1 - (l - u) / FALL); ripple(c, x, F.surfaceY, (u - l) / 0.6); });
      fitText(c, num(V, 1) + ' mL', x, 80, 26, end > 0.5 ? INK[key] : w, 150);
      fitText(c, name(key), key === 'mo' ? 8 : 344, 448, 22, INK[key], 160, key === 'mo' ? 'left' : 'right');
      fade(c, end * (1 - at(u, va, 0.3)), () => { fitText(c, tr('停！', 'Stop'), key === 'mo' ? x - 25 : x + 25, 324, 24, y, 60, key === 'mo' ? 'right' : 'left'); });
      fade(c, at(u, va), () => sign(c, x + 44, 324, verdict[key]));
    });
    return volume(all, u);
  }
  function sign(c, x, z, ok) {
    const col = ok ? g : '#ff5a5a';
    circ(c, x, z, 17, col, 3, false, '#0b1a15');
    c.save(); c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath();
    if (ok) { c.moveTo(x - 8, z + 1); c.lineTo(x - 2, z + 7); c.lineTo(x + 9, z - 7); }
    else { c.moveTo(x - 7, z - 7); c.lineTo(x + 7, z + 7); c.moveTo(x + 7, z - 7); c.lineTo(x - 7, z + 7); }
    c.stroke(); c.restore();
  }
  const G = {x: 392, y: 405, wd: 520, ht: 272, vmax: 40};
  /* 座標圖＋兩條色帶；notes＝終點說明 [key, 文字, pH 高度, 右緣 mL 或 null（靠左）] */
  function chart(c, u, f, V, ends, segs, sub, up) {
    const Q = plot(c, {...G, xl: tr('加入 ', '') + sub + tr(' 體積 (mL)', ' added (mL)')});
    KEYS.forEach(key => {
      const I = IND[key], z1 = Q.Y(I.hi), z0 = Q.Y(I.lo), gr = c.createLinearGradient(0, z0, 0, z1);
      gr.addColorStop(0, css(tint(key, I.lo), key === 'pp' ? 0.2 : 0.42)); gr.addColorStop(1, css(tint(key, I.hi), 0.42));
      c.fillStyle = gr; c.fillRect(G.x, z1, G.wd + 14, z0 - z1);
      [z0, z1].forEach(z => line(c, G.x, z, G.x + G.wd + 14, z, rgba(INK[key], 0.7), 1.5));
    });
    Q.axes();
    fade(c, at(u, 0.3), () => {
      line(c, Q.X(EQ), Q.Y(13.8), Q.X(EQ), G.y, rgba(y, 0.9), 2.5, true);
      const z = up ? 2.2 : 12.9;
      fitText(c, tr('當量點', 'Equivalence'), Q.X(EQ) + 16, Q.Y(z), 22, y, 185, 'left');
      fitText(c, '25.0 mL' + tr('，', ', ') + 'pH ' + num(f(EQ), 1), Q.X(EQ) + 16, Q.Y(z) + 27, 22, y, 185, 'left');
    });
    Q.curve(f, 40, rgba(w, 0.28), 2.5);
    Q.curve(f, V, w, 4.5);
    KEYS.forEach(key => fitText(c, name(key), G.x + G.wd + 8, (Q.Y(IND[key].lo) + Q.Y(IND[key].hi)) / 2 + 1, 22, w, 175, 'right'));
    /* 圖例：兩個名詞 */
    circ(c, 446, 80, 7, w, 3); fitText(c, tr('滴定終點：指示劑變色，停手讀數', 'End point: the colour changes, so we stop'), 464, 80, 22, w, 460, 'left');
    line(c, 446, 95, 446, 119, y, 2.5, true); fitText(c, tr('當量點：酸和鹼的莫耳數剛好', 'Equivalence: moles of acid and base match'), 464, 108, 22, y, 460, 'left');
    KEYS.forEach(key => {
      const stop = segs.filter(s => s[3] <= ends[key] + 1e-6).pop()[1], a = at(u, stop, 0.4), v = ends[key], p = f(v);
      if (u > stop && u < stop + 0.9) circ(c, Q.X(v), Q.Y(p), 10 + 26 * (u - stop) / 0.9, rgba(INK[key], 1 - (u - stop) / 0.9), 3);
      fade(c, a, () => { dot(c, Q.X(v), Q.Y(p), INK[key], 8); circ(c, Q.X(v), Q.Y(p), 10, w, 3); });
    });
    if (V < Math.max(ends.mo, ends.pp) - 1e-6) { glow(c, Q.X(V), Q.Y(f(V)), 22, w, 0.6); dot(c, Q.X(V), Q.Y(f(V)), w, 6); }
    return Q;
  }
  const endText = (key, v) => name(key) + tr('終點 ', ': ') + num(v, 1) + ' mL';
  /* pH 突躍的範圍：24.9～25.1 mL */
  function leap(c, Q, f, a) {
    fade(c, a, () => {
      const x = Q.X(EQ) + 16, z = [f(24.9), f(25.1)].map(Q.Y), top = Math.min(...z), bot = Math.max(...z), m = (Q.Y(4.4) + Q.Y(8.2)) / 2;
      c.save(); c.strokeStyle = g; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath();
      c.moveTo(x - 8, top); c.lineTo(x, top); c.lineTo(x, bot); c.lineTo(x - 8, bot); c.stroke(); c.restore();
      fitText(c, tr('pH 突躍', 'pH leap'), x + 12, m - 13, 24, g, 160, 'left');
      fitText(c, num(f(24.9), 1) + ' → ' + num(f(25.1), 1), x + 12, m + 15, 22, g, 160, 'left');
    });
  }

  /* 3 強酸強鹼 */
  const S3 = [[0.9, 5, 0, 24.6, 0.24], [5.7, 6.1, 24.6, E3.mo, 0], [7.2, 7.6, E3.mo, E3.pp, 0]];
  function s3(c, u) {
    const V = rig(c, u, S3, strong, E3, {mo: true, pp: true}, 9), Q = chart(c, u, strong, V, E3, S3, 'NaOH', true);
    fade(c, at(u, 6.2), () => fitText(c, endText('mo', E3.mo), Q.X(EQ) - 16, Q.Y(5.5), 22, INK.mo, 300, 'right'));
    fade(c, at(u, 7.7), () => fitText(c, endText('pp', E3.pp), Q.X(EQ) - 16, Q.Y(7.2), 22, INK.pp, 300, 'right'));
    leap(c, Q, strong, at(u, 8.4));
    frame(c, tr('強酸強鹼：NaOH 滴 HCl，兩種都可以', 'Strong acid, strong base: NaOH into HCl, both work'),
      tr('突躍很長，兩個變色範圍都碰得到，終點都約 25 mL', 'The long leap reaches both ranges: both end near 25 mL'), at(u, 9.4));
  }

  /* 終點離當量點多遠 */
  function gap(c, Q, a, v, p) {
    fade(c, a, () => {
      line(c, Q.X(v), Q.Y(p) - 9, Q.X(v), Q.Y(p) + 9, '#ff5a5a', 3);
      vec(c, Q.X(v), Q.Y(p), lerp(Q.X(v), Q.X(EQ) - 2, a), Q.Y(p), '#ff5a5a', 4);
    });
  }
  /* 4 弱酸 */
  const S4 = [[0.9, 3, 0, 1.9, 0.42], [3.6, 4, 1.9, E4.mo, 0], [5.2, 7.4, E4.mo, 24.7, 0.2], [8, 8.4, 24.7, E4.pp, 0]];
  function s4(c, u) {
    const V = rig(c, u, S4, weak, E4, {mo: false, pp: true}, 9.4), Q = chart(c, u, weak, V, E4, S4, 'NaOH', true);
    fade(c, at(u, 4.1), () => fitText(c, endText('mo', E4.mo), Q.X(E4.mo) + 6, Q.Y(2.4), 22, INK.mo, 290, 'left'));
    gap(c, Q, at(u, 4.8, 0.9), E4.mo, 0.4);
    fade(c, at(u, 5.2), () => { fitText(c, tr('離當量點還差 ', 'short by ') + num(EQ - E4.mo, 1) + ' mL', Q.X(E4.mo) + 6, Q.Y(1.22), 22, '#ff8a8a', 280, 'left'); });
    fade(c, at(u, 8.5), () => fitText(c, endText('pp', E4.pp), Q.X(EQ) - 16, Q.Y(11.1), 22, INK.pp, 300, 'right'));
    leap(c, Q, weak, at(u, 8.8));
    frame(c, tr('弱酸：NaOH 滴 CH₃COOH，選酚酞', 'Weak acid: NaOH into CH₃COOH, use phenolphthalein'),
      tr('當量點 pH 8.7 比中性點 pH 7 高，突躍只碰到酚酞的範圍', 'Equivalence is pH 8.7, above neutral: only phenolphthalein fits'), at(u, 9.8));
  }
  /* 5 弱鹼 */
  const S5 = [[0.9, 3.7, 0, 22.4, 0.2], [4.3, 4.7, 22.4, E5.pp, 0], [6, 7.2, E5.pp, 24.8, 0.3], [7.8, 8.2, 24.8, E5.mo, 0]];
  function s5(c, u) {
    const V = rig(c, u, S5, base, E5, {mo: true, pp: false}, 9.2), Q = chart(c, u, base, V, E5, S5, 'HCl', false);
    fade(c, at(u, 4.8), () => {
      fitText(c, endText('pp', E5.pp), Q.X(23) - 16, Q.Y(7.2), 22, INK.pp, 300, 'right');
      fitText(c, tr('太早，還差 ', 'too early by ') + num(EQ - E5.pp, 1) + ' mL', Q.X(23) - 16, Q.Y(5.8), 22, '#ff8a8a', 290, 'right');
    });
    fade(c, at(u, 8.3), () => fitText(c, endText('mo', E5.mo), Q.X(EQ) - 16, Q.Y(2.1), 22, INK.mo, 300, 'right'));
    leap(c, Q, base, at(u, 8.6));
    frame(c, tr('弱鹼：HCl 滴 NH₃，選甲基橙', 'Weak base: HCl into NH₃, use methyl orange'),
      tr('選指示劑的原則：變色範圍要落在 pH 突躍裡', 'The rule: the colour range must fall inside the pH leap'), at(u, 9.6));
  }

  const S = [s1, s2, s3, s4, s5];
  C21.mount('indic', (c, {n, u}) => S[n - 1](c, u), [12, 11, 12, 12, 12]);
})();
