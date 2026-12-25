/* hs_chem_21 分頁 3：滴定曲線（五步；純函式，u 為該步秒數）。滴多少 mL，曲線就畫到那裡；pH 全由 C21 計算 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, clamp, num, lerp, rgba, CLEAR,
    fitText, line, vec, dot, circ, box, burette, flask, drop, ripple, stand, plot} = C21;
  const {ease, rr, glow} = W5;
  const at = (u, a, len = 0.6) => ease((u - a) / len);          /* 從第 a 秒起淡入 */
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  /* 同一個體積只解一次電荷平衡（0.001 mL 一格） */
  const memo = f => { const m = new Map(); return v => { const q = Math.round(v * 1000); if (!m.has(q)) m.set(q, f(q / 1000)); return m.get(q); }; };
  const strong = memo(v => C21.pHAcid('HCl', 0.1, 25, 0.1, v));
  const weak = memo(v => C21.pHAcid('CH3COOH', 0.1, 25, 0.1, v));
  const base = memo(v => C21.pHBase(0.1, 25, 0.1, v));

  /* ───────── 滴入時程 ─────────
     segs＝[起秒, 迄秒, 起 mL, 迄 mL, 液滴間隔秒]；起秒＝第一滴落到液面的時刻，體積從那一刻才變。
     間隔 0＝只有一滴 */
  const FALL = 0.7;
  function volume(segs, u) {
    let v = segs[0][2];
    for (const [a, z, v0, v1] of segs) if (u > a) v = lerp(v0, v1, clamp((u - a) / (z - a)));
    return v;
  }
  const lands = ([a, z, , , per]) => per ? Array.from({length: Math.ceil((z - a) / per - 1e-6)}, (_, i) => a + i * per) : [a];

  /* ───────── 左邊：滴定管＋錐形瓶＋pH 計 ───────── */
  const BX = 150, M = {x: 197, y: 246, wd: 124, ht: 68};
  function rig(c, u, segs, pH, [inB, cb], [inF, cf], hot = 0) {
    const V = volume(segs, u), L = segs.flatMap(lands);
    const open = Math.max(0, ...segs.map(s => {
      const last = lands(s).pop() - FALL * 0.65;
      return clamp(Math.min((u - s[0] + FALL + 0.1) / 0.1, (last + 0.1 - u) / 0.1));
    }));
    stand(c, {rodX: 45, top: 72, base: 449, buretteX: BX, clampY: 218});
    const B = burette(c, {x: BX, top: 95, len: 120, used: V, max: 50, open, marks: 20});
    const F = flask(c, {x: BX, base: 447, wd: 160, ht: 152, level: 0.3 + 0.0085 * V, color: CLEAR});
    /* pH 計的電極靠瓶口右側，液滴走正中央 */
    c.save(); c.strokeStyle = rgba(w, 0.55); c.lineWidth = 3; c.beginPath();
    c.moveTo(163, 272); c.bezierCurveTo(163, 256, 184, 262, M.x, 280); c.stroke(); c.restore();
    box(c, 159, 272, 8, 418 - 272, rgba(w, 0.75), 'rgba(163,184,176,0.45)', 4, 1.5);
    dot(c, 163, 414, y, 4);
    L.forEach(l => { drop(c, BX, B.tipY, F.surfaceY, 1 - (l - u) / FALL); ripple(c, BX, F.surfaceY, (u - l) / 0.6); });
    if (hot > 0) glow(c, M.x + M.wd / 2, M.y + M.ht / 2, 90, y, 0.55 * hot);
    box(c, M.x, M.y, M.wd, M.ht, hot > 0.05 ? y : rgba(w, 0.6), '#0b1a15', 10, 2.5);
    fitText(c, 'pH', M.x + 11, M.y + 36, 22, d, 40, 'left');
    fitText(c, num(pH(V), 1), M.x + M.wd - 10, M.y + 36, 30, y, 66, 'right');
    fitText(c, num(V, 1) + ' mL', BX + 27, clamp(B.level, 95, 172), 24, w, 130, 'left');
    fitText(c, '0.10 M ' + inB, BX + 27, 203, 22, cb, 150, 'left');
    fitText(c, inF, 224, 346, 22, cf, 116, 'left');
    fitText(c, '0.10 M', 224, 373, 22, cf, 116, 'left');
    fitText(c, '25 mL', 224, 400, 22, cf, 116, 'left');
    return V;
  }

  /* ───────── 右邊：座標圖 ───────── */
  const G = {x: 380, y: 405, wd: 525, ht: 295, vmax: 40};
  function graph(c, pH, V, col) {
    const Q = plot(c, G); Q.axes();
    return {...Q, live() {
      Q.curve(pH, V, col, 5);
      if (V < 25.2) Q.guide(V, pH(V), rgba(col, 0.55));   /* 過了當量點就收起，畫面才乾淨 */
      glow(c, Q.X(V), Q.Y(pH(V)), 24, col, 0.6);
      Q.point(V, pH(V), w, 7);
    }};
  }
  function mark(c, Q, a, v, p, col) { fade(c, a, () => { Q.point(v, p, col, 7); circ(c, Q.X(v), Q.Y(p), 11.5, col, 2.5); }); }
  const say = (c, a, s, x, z, col = w, size = 24, align = 'left', max = 300) => fade(c, a, () => fitText(c, s, x, z, size, col, max, align));
  /* 當量點標示：兩行字放在突躍右側，虛線指到橫軸 25 mL */
  function equiv(c, Q, a, p, s) {
    fade(c, a, () => line(c, Q.X(25), Q.Y(p), Q.X(25), G.y, y, 2.5, true));
    mark(c, Q, a, 25, p, y);
    say(c, a, tr('當量點 25 mL', 'Equivalence 25 mL'), Q.X(25) + 22, Q.Y(p) - 14, y, 24, 'left', 200);
    say(c, a, s, Q.X(25) + 22, Q.Y(p) + 16, y, 24, 'left', 200);
  }
  function frame(c, title, foot, a) {
    fitText(c, title, 480, 48, 28, w, 880);
    line(c, 35, 470, 925, 470, rgba(d, 0.34), 2);
    fade(c, a, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  const NA = ['NaOH', b], HCL = ['HCl', o];

  /* 1 起點 */
  const S1 = [[3, 7.2, 0, 5, 0.38]];
  function s1(c, u) {
    const V = rig(c, u, S1, strong, NA, HCL, at(u, 0.4) * (1 - at(u, 2.2)));
    const Q = graph(c, strong, V, y), a = at(u, 0.9);
    fade(c, a, () => {
      const r = clamp((u - 0.9) / 0.9);
      if (r < 1) circ(c, Q.X(0), Q.Y(strong(0)), 12 + 34 * r, rgba(y, 1 - r), 3);
      Q.live();
    });
    mark(c, Q, a, 0, strong(0), o);
    fade(c, a, () => vec(c, Q.X(0) + 50, Q.Y(4.1), Q.X(0) + 12, Q.Y(1.8), o, 3));
    say(c, a, tr('起點 0 mL，pH ', 'Start: 0 mL, pH ') + num(strong(0), 1), Q.X(0) + 36, Q.Y(4.9), o, 26);
    say(c, at(u, 7.2), tr('5 mL，pH ', '5 mL, pH ') + num(strong(5), 1), Q.X(5) + 18, Q.Y(2.2), w, 24);
    frame(c, tr('起點：還沒加 NaOH，先讀 pH', 'Start: read the pH before adding any NaOH'),
      tr('0.10 M HCl 完全解離，曲線從 pH 1.0 出發', '0.10 M HCl ionises fully, so the curve starts at pH 1.0'), at(u, 7.2));
  }

  /* 2 平緩段 */
  const S2 = [[0.9, 6.4, 5, 24, 0.2]];
  function s2(c, u) {
    const V = rig(c, u, S2, strong, NA, HCL), Q = graph(c, strong, V, y);
    Q.live(); mark(c, Q, 1, 0, strong(0), o);
    /* 瓶中還沒反應的 H⁺ */
    const x = 412, z = 163, wd = 470, left = 1 - V / 25;
    fitText(c, tr('瓶中剩下的 H⁺', 'H⁺ left in the flask'), x, z - 23, 24, o, 260, 'left');
    fitText(c, num(2.5 * left, 2) + ' mmol', x + wd, z - 23, 24, o, 180, 'right');
    c.save(); rr(c, x, z, wd, 26, 8); c.fillStyle = '#0b1a15'; c.fill(); c.clip();
    c.fillStyle = o; c.fillRect(x, z, wd * left, 26); c.restore();
    box(c, x, z, wd, 26, rgba(o, 0.7), null, 8, 2);
    say(c, at(u, 1.4), tr('[H⁺] 變成原來的 1/10，pH 才加 1', '[H⁺] must fall to 1/10 for pH to rise by 1'), x + wd / 2, 217, w, 24, 'center', wd);
    const a = at(u, 6.5), zz = Q.Y(4.3);
    fade(c, a, () => {
      vec(c, Q.X(12), zz, Q.X(0.3), zz, b, 4); vec(c, Q.X(12), zz, Q.X(24), zz, b, 4);
      fitText(c, tr('加了 24 mL', '24 mL added'), Q.X(12), zz - 22, 26, b, 240);
      line(c, Q.X(0), Q.Y(1), Q.X(26.4), Q.Y(1), rgba(y, 0.6), 2, true);
      line(c, Q.X(24.7), Q.Y(strong(24)), Q.X(26.4), Q.Y(strong(24)), rgba(y, 0.6), 2, true);
      vec(c, Q.X(25.9), Q.Y(1), Q.X(25.9), Q.Y(strong(24)), y, 4);
      fitText(c, tr('pH 只加 ', 'pH up only ') + num(strong(24) - strong(0), 1), Q.X(27.2), Q.Y(1.85), 26, y, 170, 'left');
    });
    frame(c, tr('平緩段：一直加鹼，pH 幾乎不動', 'Flat part: base keeps going in, pH hardly moves'),
      tr('加了 24 mL，pH 只從 1.0 爬到 2.7', 'After 24 mL, pH has only crept from 1.0 to 2.7'), at(u, 6.8));
  }

  /* 3 突躍：24.9 → 25.0 → 25.1 各只差一小滴 */
  const S3 = [[0.8, 1.6, 24, 24.9, 0.27], [4, 4.45, 24.9, 25, 0], [6, 6.45, 25, 25.1, 0], [7.9, 10.2, 25.1, 40, 0.16]];
  const I = {x: 396, y: 118, wd: 298, ht: 184}, IX = v => I.x + 149 + (v - 25) * 760, IY = p => I.y + 150 - (p - 2.4) / 9.2 * 142;
  function s3(c, u) {
    const flash = l => u > l ? clamp(1 - (u - l - 0.3) / 0.9) : 0;
    const V = rig(c, u, S3, strong, NA, HCL, Math.max(flash(4), flash(6)));
    const Q = graph(c, strong, V, y), a = at(u, 1.8);
    fade(c, a, () => {                                     /* 放大小窗 */
      const X0 = Q.X(25) - 7, z0 = Q.Y(10.9), z1 = Q.Y(3.1);
      box(c, X0, z0, 14, z1 - z0, rgba(b, 0.9), null, 4, 2);
      line(c, I.x + I.wd, I.y, X0, z0, rgba(b, 0.45), 1.5); line(c, I.x + I.wd, I.y + I.ht, X0, z1, rgba(b, 0.45), 1.5);
    });
    Q.live();
    fade(c, a, () => {
      box(c, I.x, I.y, I.wd, I.ht, rgba(b, 0.8), '#12342f', 12, 2.5);
      line(c, I.x + 10, I.y + 152, I.x + I.wd - 10, I.y + 152, d, 2);
      [24.9, 25, 25.1].forEach(v => { line(c, IX(v), I.y + 10, IX(v), I.y + 152, rgba(d, 0.25), 1.5); fitText(c, num(v, 1), IX(v), I.y + 168, 22, d, 70); });
      c.save(); c.beginPath(); c.rect(I.x + 3, I.y + 3, I.wd - 6, 149); c.clip();
      c.beginPath();
      const end = Math.min(V, 25.2);
      for (let i = 0, n = 200; i <= n; i++) { const v = 24.8 + (end - 24.8) * i / n; c.lineTo(IX(v), IY(strong(v))); }
      c.strokeStyle = y; c.lineWidth = 4; c.lineJoin = 'round'; if (end > 24.8) c.stroke();
      c.restore();
      if (V < 25.19) { glow(c, IX(V), IY(strong(V)), 22, y, 0.6); dot(c, IX(V), IY(strong(V)), w, 7); }
    });
    [[24.9, 2, 0, -24], [25, 4.45, 42, 0], [25.1, 6.45, 20, 25]].forEach(([v, t0, dx, dz]) => fade(c, at(u, t0, 0.4), () => {
      dot(c, IX(v), IY(strong(v)), v === 25 ? y : w, 7);
      fitText(c, num(strong(v), 1), IX(v) + dx, IY(strong(v)) + dz, 26, v === 25 ? y : w, 70);
    }));
    equiv(c, Q, at(u, 4.5), strong(25), 'pH ' + num(strong(25), 1));
    frame(c, tr('pH 突躍：關鍵只在 0.2 mL', 'The leap: it all happens within 0.2 mL'),
      tr('24.9 到 25.1 mL，pH 從 3.7 跳到 10.3，當量點在正中間', 'From 24.9 to 25.1 mL, pH leaps from 3.7 to 10.3 around equivalence'), at(u, 6.7));
  }

  /* 緩衝段的淡色帶（沿著曲線） */
  function band(c, Q, f, V, col) {
    const z = Math.min(20, V); if (z <= 5) return;
    c.save(); c.beginPath(); c.moveTo(Q.X(5), Q.Y(f(5)));
    for (let i = 1; i <= 40; i++) { const v = lerp(5, z, i / 40); c.lineTo(Q.X(v), Q.Y(f(v))); }
    c.strokeStyle = rgba(col, 0.28); c.lineWidth = 24; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); c.restore();
  }

  /* 4 弱酸 */
  const S4 = [[2, 4.4, 0, 12.5, 0.2], [5.6, 7.4, 12.5, 24.9, 0.18], [8, 8.4, 24.9, 25, 0], [9.2, 10.7, 25, 40, 0.15]];
  function s4(c, u) {
    const V = rig(c, u, S4, weak, NA, ['CH₃COOH', g]), Q = graph(c, weak, V, g);
    Q.curve(strong, 40, rgba(y, 0.38), 3);
    band(c, Q, weak, V, g); Q.live();
    line(c, 398, 126, 432, 126, g, 5); fitText(c, 'CH₃COOH', 442, 127, 22, g, 130, 'left');
    line(c, 398, 156, 432, 156, rgba(y, 0.5), 3); fitText(c, tr('HCl（比較）', 'HCl (compare)'), 442, 157, 22, d, 170, 'left');
    const a = at(u, 0.7);
    mark(c, Q, a, 0, weak(0), o);
    fade(c, a, () => line(c, Q.X(0) + 5, Q.Y(weak(0)) - 14, Q.X(0) + 24, Q.Y(5.4), o, 2));
    say(c, a, tr('起點 pH ', 'Start pH ') + num(weak(0), 1), Q.X(0) + 14, Q.Y(6), o, 24, 'left', 150);
    const h = at(u, 4.4);
    fade(c, h, () => line(c, Q.X(12.5), Q.Y(weak(12.5)) - 13, Q.X(12.5), Q.Y(7.6), w, 2));
    mark(c, Q, h, 12.5, weak(12.5), w);
    say(c, h, tr('半當量點 12.5 mL，pH ', 'Half-way 12.5 mL, pH ') + num(weak(12.5), 1), Q.X(12.2), Q.Y(8.3), w, 24, 'center', 306);
    say(c, at(u, 6.4), tr('緩衝段：pH 變得慢', 'Buffer: slow change'), Q.X(13), Q.Y(3.05), g, 24, 'center', 260);
    equiv(c, Q, at(u, 8.4), weak(25), 'pH ' + num(weak(25), 1) + tr('（鹼性）', ' (basic)'));
    frame(c, tr('換成弱酸：起點高，突躍變短', 'Weak acid: higher start, shorter leap'),
      tr('當量點一樣在 25 mL，但溶液是 CH₃COO⁻，pH 8.7 偏鹼', 'Still 25 mL, but CH₃COO⁻ makes the solution basic: pH 8.7'), at(u, 10));
  }

  /* 5 強酸滴弱鹼 */
  const S5 = [[1.8, 5.6, 0, 24.9, 0.18], [6.3, 6.7, 24.9, 25, 0], [7.6, 9.1, 25, 40, 0.15]];
  function s5(c, u) {
    const V = rig(c, u, S5, base, HCL, ['NH₃', b]), Q = graph(c, base, V, b);
    band(c, Q, base, V, b); Q.live();
    const a = at(u, 0.7);
    mark(c, Q, a, 0, base(0), o);
    say(c, a, tr('起點 pH ', 'Start pH ') + num(base(0), 1), Q.X(0) + 20, Q.Y(12.4), o, 24, 'left', 180);
    say(c, at(u, 4.6), tr('緩衝段：pH 變得慢', 'Buffer: slow change'), Q.X(13), Q.Y(7), b, 24, 'center', 270);
    equiv(c, Q, at(u, 6.7), base(25), 'pH ' + num(base(25), 1) + tr('（酸性）', ' (acidic)'));
    /* 怎麼讀這條曲線：左邊讀到什麼 → 右邊知道什麼 */
    [[9.1, y, tr('突躍 25 mL', 'Leap 25 mL'), tr('當量點體積', 'equiv. point')],
      [9.6, b, tr('起點、平台', 'Start, flat'), tr('瓶中是弱鹼', 'weak base')]].forEach(([t0, col, s, r], i) => fade(c, at(u, t0), () => {
      const z = 292 + i * 50;
      box(c, 388, z, 304, 42, col, '#13352e', 9, 2);
      fitText(c, s, 396, z + 22, 22, w, 142, 'left');
      vec(c, 526, z + 21, 550, z + 21, col, 3);
      fitText(c, r, 685, z + 22, 22, col, 130, 'right');
    }));
    frame(c, tr('HCl 滴 NH₃：曲線往下走', 'HCl into NH₃: the curve runs downhill'),
      tr('突躍位置＝當量點體積；起點與平台看出酸鹼強弱', 'Leap = equivalence volume; start and plateau reveal the strength'), at(u, 10));
  }

  const S = [s1, s2, s3, s4, s5];
  C21.mount('curve', (c, {n, u}) => S[n - 1](c, u), [9, 9, 12, 12, 12]);
})();
