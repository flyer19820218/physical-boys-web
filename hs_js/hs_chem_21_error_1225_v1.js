/* hs_chem_21 分頁 2：滴定失誤，先看 NaOH 讀到的體積變大或變小（五步；純函式，p 為該步進度）
   情境：0.100 M NaOH 滴定 25.00 mL 鹽酸，正確用量 20.00 mL → 鹽酸 0.0800 M */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, clamp, phase, lerp, rgba, CLEAR, num,
    fitText, line, dot, vec, ball, box, burette, flask, drop, ripple, stand} = C21;
  const {ease, rr, glow} = W5;
  const ph = (p, a, z) => ease(phase(p, a, z));
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };
  const CB = 0.1, VA = 25, VEQ = 20, VBAD = 20.83;       /* M、mL、正確用量、沒潤洗的用量 */
  const CDIL = CB * VEQ / VBAD;                          /* 被稀釋後的 NaOH：0.0960 M */
  const BX = 150, FL = {x: BX, base: 447, wd: 160, ht: 152};
  const P = {x: 330, y: 75, wd: 595, ht: 270}, FLOOR = P.y + P.ht;
  const PALE = '#9fdcf5', HOLD = '#fabf9e', PINK = C21.tint('pp', 8.9);   /* 滴定終點的淡粉紅 */
  const wob = (t, i, a = 3) => [a * Math.sin(t * 1.7 + i * 2.1), a * Math.cos(t * 1.3 + i * 1.4)];
  const cyc = (p, a, z, n) => Array.from({length: n}, (_, i) => clamp((p - a) / (z - a) * n - i));
  const pour = q => clamp(q / 0.4), sum = (qs, f) => qs.reduce((a, q) => a + f(q), 0);
  const inside = (c, x, z, wd, ht, r, f) => { c.save(); rr(c, x, z, wd, ht, r); c.clip(); f(); c.restore(); };

  /* ───────── 版面 ───────── */
  function frame(c, title, foot, fa) {
    fitText(c, title, 480, 48, 28, w, 560);
    line(c, 35, 470, 925, 470, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  function panel(c, x = 206, z = 418, z1 = 310, z2 = 338) {     /* 尖角指向被放大的地方 */
    c.beginPath(); c.moveTo(x, z); c.lineTo(P.x + 1, z1); c.lineTo(P.x + 1, z2); c.closePath();
    c.fillStyle = rgba(b, 0.2); c.fill();
    box(c, P.x, P.y, P.wd, P.ht, rgba(b, 0.65), '#12342f', 16, 2.5);
  }
  const zoomTag = c => {
    fitText(c, tr('放大圖', 'Zoom'), P.x + 14, P.y + 21, 22, d, 120, 'left');
    fitText(c, tr('示意', 'Not to scale'), P.x + P.wd - 14, P.y + 21, 22, d, 160, 'right');
  };
  function chips(c, L) {
    const gap = 8, cw = (P.wd - gap * (L.length - 1)) / L.length;
    L.forEach(([s, v, col, hot], i) => {
      const x = P.x + i * (cw + gap);
      box(c, x, 356, cw, 42, hot ? y : rgba(col, 0.75), '#13352e', 10, hot ? 4 : 2);
      fitText(c, s, x + 12, 378, 22, col, cw - 60, 'left');
      fitText(c, String(v), x + cw - 12, 378, 26, hot ? y : w, 150, 'right');
    });
  }
  const row = (c, a, s, col = w) => fade(c, a, () => fitText(c, s, 627, 431, 25, col, 590));
  /* 判斷牌：讀到的體積 → 算出的酸濃度 */
  function verdict(c, a, a2, V, M, col, x = P.x, wd = P.wd) {
    const bw = (wd - 55) / 2;
    [[V, x, a], [M, x + bw + 55, a2]].forEach(([s, X, q]) => fade(c, q, () => {
      box(c, X, 408, bw, 48, col, '#2b3520', 10, 3); fitText(c, s, X + bw / 2, 433, 24, w, bw - 16);
    }));
    fade(c, a2, () => vec(c, x + bw + 7, 432, x + bw + 48, 432, col, 5));
  }

  /* ───────── 左邊器材：滴定管＋錐形瓶 ───────── */
  const table = c => { c.fillStyle = '#3c564d'; rr(c, 30, 449, 220, 10, 4); c.fill(); };
  function rig(c, {used, level, color = CLEAR, run, t, a = 1, top = 95, len = 120, deco}) {
    const F = flask(c, {...FL, level, color});
    fade(c, 1 - a, () => table(c));
    fade(c, a, () => {
      stand(c, {rodX: 45, top: 72, base: 449, buretteX: BX, clampY: 200});
      const B = burette(c, {x: BX, top, len, used, max: 30, open: run ? 1 : 0, marks: 10});
      if (run) for (let i = 0; i < 2; i++) {
        const q = (t * 1.8 + i * 0.5) % 1;
        drop(c, BX, B.tipY, F.surfaceY, q); ripple(c, BX, F.surfaceY, q * 1.6);
      }
      if (deco) deco(B);
      fitText(c, num(used, 2) + ' mL', BX + 27, clamp(B.level, 90, 172), 22, w, 140, 'left');
      fitText(c, 'NaOH', BX + 27, 200, 22, b, 120, 'left');
    });
    fitText(c, 'HCl', BX + 36, 318, 22, o, 120, 'left');
    return F;
  }

  /* ───────── 粒子：OH⁻ 抓走 H⁺ ───────── */
  const E = [628, 40], enter = q => ease((q - 0.2) / 0.42), merge = q => ease((q - 0.62) / 0.12);
  const done = q => q >= 0.68, active = q => q > 0.2 && q < 1;
  function water(c, x, z, m) {
    ball(c, x - 19, z + 16, 11, HOLD);
    if (m > 0.98) ball(c, x + 19, z + 16, 11, HOLD);
    ball(c, x, z, 24, m > 0.5 ? PALE : b, m > 0.5 ? 'H₂O' : 'OH⁻');
  }
  function pairUp(c, q, x, z, t, i) {
    const [jx, jy] = wob(t, i), hx = x + jx, hz = z + jy, e = enter(q), m = merge(q);
    if (q <= 0.2) { ball(c, hx, hz, 22, o, 'H⁺'); return; }
    const X = lerp(lerp(E[0], hx - 46, e), hx, m), Z = lerp(lerp(E[1], hz - 14, e), hz, m);
    if (m > 0 && m < 1) glow(c, hx, hz, 58, y, 0.55 * m);
    if (m < 0.98) ball(c, lerp(hx, X + 19, m), lerp(hz, Z + 16, m), lerp(22, 11, m), o, m < 0.4 ? 'H⁺' : '');
    water(c, X, Z, m);
  }
  /* 指示劑 HIn：OH⁻ 抓走它的 H，留下粉紅色 In⁻ 和一個 H₂O */
  function indi(c, q, x, z, t, i) {
    const [jx, jy] = wob(t, i + 7), m = q > 0.2 ? merge(q) : 0, hx = x + jx, hz = z + jy;
    if (m > 0 && m < 1) glow(c, hx, hz, 58, y, 0.55 * m);
    ball(c, hx, hz, 25, m > 0.5 ? k : '#e6dccb', m > 0.5 ? 'In⁻' : 'HIn');
    if (q > 0.2) { const e = enter(q); water(c, lerp(E[0], hx + 54, e), lerp(E[1], hz, e), m); }
  }

  /* ═════════ 1 讀彎月面 ═════════ */
  const T = {x: 250, half: 110, top: 80, bot: 448, z0: 262}, EX = 636;
  const yV = v => T.z0 + (v - 20) * 400;                 /* 每 0.1 mL ＝ 40 px */
  function eye(c, x, z, ang) {
    c.save(); c.translate(x, z); c.rotate(ang);
    c.beginPath(); c.moveTo(-30, 0); c.quadraticCurveTo(0, -30, 30, 0); c.quadraticCurveTo(0, 30, -30, 0); c.closePath();
    c.fillStyle = w; c.fill(); c.strokeStyle = y; c.lineWidth = 3; c.stroke();
    dot(c, -7, 0, '#2f7fa8', 12); dot(c, -10, 0, '#0d201a', 6); dot(c, -13, -4, w, 2.5);
    c.restore();
  }
  function s1(c, p) {
    const L = T.x - T.half, R = T.x + T.half;
    /* 管內 NaOH(aq) 與凹面 */
    c.beginPath(); c.moveTo(L, 240); c.quadraticCurveTo(T.x, 284, R, 240); c.lineTo(R, T.bot); c.lineTo(L, T.bot); c.closePath();
    c.fillStyle = rgba(b, 0.24); c.fill();
    c.beginPath(); c.moveTo(L, 240); c.quadraticCurveTo(T.x, 284, R, 240); c.strokeStyle = w; c.lineWidth = 3; c.stroke();
    line(c, L, T.top, L, T.bot, rgba(w, 0.8), 3.5); line(c, R, T.top, R, T.bot, rgba(w, 0.8), 3.5);
    for (let i = -4; i <= 4; i++) {
      const v = 20 + i / 10, z = yV(v), even = i % 2 === 0;
      line(c, L, z, R, z, rgba(d, 0.18), 1.5); line(c, R, z, R - (even ? 34 : 20), z, w, 2.5);
      if (even) fitText(c, num(v, 1), L - 10, z, 22, i ? d : w, 70, 'right');
    }
    fitText(c, 'mL', L - 62, 102, 22, d, 60, 'right');
    fitText(c, tr('刻度在前壁', 'Scale on front wall'), R + 12, 92, 22, d, 215, 'left');
    fitText(c, tr('彎月面最低點', 'Lowest point'), T.x - 6, 350, 22, y, 210);
    line(c, T.x - 6, 335, T.x, 270, rgba(y, 0.7), 2);
    /* 眼睛：俯視 → 平視 → 仰視 → 平視 */
    const off = -170 + 170 * ph(p, 0.2, 0.34) + 170 * ph(p, 0.46, 0.6) - 170 * ph(p, 0.74, 0.86);
    const ez = T.z0 + off, cz = T.z0 + off * T.half / (EX - T.x), read = 20 + (cz - T.z0) / 400;
    line(c, T.x, T.z0, EX - 32, T.z0 + off * (EX - 32 - T.x) / (EX - T.x), y, 3.5, true);
    dot(c, T.x, T.z0, y, 6);
    glow(c, R, cz, 26, o, 0.6); dot(c, R, cz, o, 8);
    eye(c, EX, ez, Math.atan2(off, EX - T.x));
    const cur = off < -45 ? 0 : off > 45 ? 2 : 1, seen = [1, ph(p, 0.29, 0.32), ph(p, 0.52, 0.56)];
    [[tr('俯視', 'From above'), 19.88, tr('讀到的偏小', 'Too small'), o],
      [tr('平視', 'Eye level'), 20, tr('正確', 'Correct'), g],
      [tr('仰視', 'From below'), 20.12, tr('讀到的偏大', 'Too big'), k]].forEach(([s, v, r, col], i) => {
      const z = 84 + i * 104, hot = i === cur;
      box(c, 692, z, 233, 92, hot ? y : rgba(col, 0.5), hot ? '#2b3520' : '#13352e', 12, hot ? 4 : 2);
      fitText(c, s, 706, z + 27, 22, hot ? w : d, 130, 'left');
      fade(c, seen[i], () => {
        fitText(c, num(hot ? read : v, 2), 912, z + 27, 26, hot ? y : w, 90, 'right');
        fitText(c, r, 706, z + 66, 23, col, 206, 'left');
      });
    });
    fitText(c, tr('刻度越往下，數字越大', 'Zero is at the top'), 808, 424, 22, d, 236);
    frame(c, tr('視線高低，會改變讀數', 'Eye height changes the reading'),
      tr('視線和彎月面最低點等高，才會讀到 20.00 mL', 'Keep your eye level with the bottom of the meniscus: 20.00 mL'), ph(p, 0.84, 0.94));
  }

  /* ═════════ 2 滴定管沒潤洗 ═════════ */
  const TB = {wd: 200, top: 116, base: 334, h: 128, grow: 1.42};      /* 水量誇大，才看得出變疏 */
  const DOTS = [[-64, 0.19], [22, 0.19], [66, 0.38], [-22, 0.42], [-66, 0.61], [22, 0.61], [66, 0.8], [-24, 0.8]];
  const BEADS = [[-1, 20], [1, 34], [-1, 52], [1, 70], [-1, 88], [1, 104], [-1, 122], [1, 142], [-1, 158]];
  function tube(c, x, p, t, wet) {
    const f = phase(p, 0.06, 0.32), m = wet ? ph(p, 0.32, 0.46) : 0, H = TB.h * lerp(1, TB.grow, m), L = x - TB.wd / 2;
    inside(c, L, TB.top - 4, TB.wd, TB.base - TB.top + 4, 18, () => {
      const top = TB.base - H * f;
      c.fillStyle = rgba(b, lerp(0.34, 0.22, m)); c.fillRect(L, top, TB.wd, TB.base - top);
      if (f > 0) line(c, L, top, L + TB.wd, top, rgba(w, 0.85), 2.5);
      if (f > 0 && f < 1) {                              /* 倒進來的液流 */
        c.fillStyle = rgba(b, 0.5); c.fillRect(x - 5, TB.top - 4, 10, top - TB.top + 4);
      }
      DOTS.forEach(([dx, h], i) => {
        const q = ease((f - i * 0.118) / 0.17); if (q <= 0) return;
        const [jx, jy] = wob(t, i, 2.5);
        ball(c, x + dx * q + jx, lerp(TB.top - 20, TB.base - H * h, q) + jy, 19, b, 'OH⁻');
      });
      if (wet) BEADS.forEach(([sd, dz], i) => {          /* 管壁水珠：往下滑進溶液 */
        const s = ease((phase(p, 0.3, 0.44) * 1.5 - i * 0.05)), z0 = TB.top + dz, z = lerp(z0, Math.max(z0, top + 6), s);
        if (z > top + 2) return;
        c.fillStyle = PALE; c.beginPath(); c.ellipse(x + sd * (TB.wd / 2 - 7), z, 6, 9, 0, 0, C21.TAU); c.fill();
        dot(c, x + sd * (TB.wd / 2 - 7) - 2, z - 3, w, 2);
      });
    });
    c.strokeStyle = rgba(w, 0.8); c.lineWidth = 3; c.beginPath();
    c.moveTo(L, TB.top); c.lineTo(L, TB.base - 18); c.quadraticCurveTo(L, TB.base, L + 18, TB.base);
    c.lineTo(L + TB.wd - 18, TB.base); c.quadraticCurveTo(L + TB.wd, TB.base, L + TB.wd, TB.base - 18); c.lineTo(L + TB.wd, TB.top); c.stroke();
  }
  function s2(c, p, t) {
    const f = phase(p, 0.06, 0.32), v = VBAD * phase(p, 0.5, 0.82), end = v >= VBAD, run = p > 0.5 && !end;
    const color = end ? PINK : CLEAR;
    rig(c, {used: p < 0.5 ? 30 * (1 - f) : v, level: 0.27 + 0.0126 * v, color, run, t, top: 125, len: 90, deco: B => {
      fade(c, 1 - ph(p, 0.36, 0.42), () => {
        /* 漏斗：倒完就拿走 */
        c.fillStyle = rgba(b, 0.45); c.beginPath(); c.moveTo(BX - 19, 80); c.lineTo(BX + 19, 80); c.lineTo(BX + 4, 97); c.lineTo(BX - 4, 97); c.closePath();
        if (f < 1) c.fill();
        c.strokeStyle = w; c.lineWidth = 2.5; c.beginPath(); c.moveTo(BX - 26, 73); c.lineTo(BX - 4, 97); c.lineTo(BX - 4, 114);
        c.moveTo(BX + 26, 73); c.lineTo(BX + 4, 97); c.lineTo(BX + 4, 114); c.stroke();
        if (f > 0 && f < 1) { c.fillStyle = rgba(b, 0.6); c.fillRect(BX - 2, 97, 4, Math.max(0, B.level - 97)); }
        [[-1, 135], [1, 150], [-1, 168], [1, 185], [-1, 205]].forEach(([sd, z]) => { if (z < B.level - 3) dot(c, BX + sd * 10, z, PALE, 3); });
      });
    }});
    panel(c, 170, 228, 232, 264);
    const X = [P.x + 150, P.x + P.wd - 150];
    fitText(c, tr('有潤洗', 'Rinsed with NaOH'), X[0], 96, 23, g, 250);
    fitText(c, tr('只用水洗', 'Rinsed with water only'), X[1], 96, 23, o, 275);
    tube(c, X[0], p, t, false); tube(c, X[1], p, t, true);
    fitText(c, tr('示意', 'Sketch'), P.x + P.wd / 2, 322, 22, d, 88);
    const m = ph(p, 0.32, 0.46), V = q => p < 0.5 ? '—' : num(q, 2) + ' mL';
    chips(c, [['0.100 M', V(Math.min(v, VEQ)), g], [(m < 0.02 ? '0.100' : num(lerp(CB, CDIL, m), 4)) + ' M', V(v), o, end]]);
    row(c, ph(p, 0.03, 0.08) * (1 - ph(p, 0.44, 0.48)), tr('管壁的水珠混進 NaOH，粒子變疏', 'Water on the wall mixes in and spreads the particles'));
    row(c, ph(p, 0.5, 0.55) * (1 - ph(p, 0.8, 0.84)), tr('要中和同樣多的 H⁺，就得多放一些', 'The same H⁺ needs a larger volume'));
    row(c, ph(p, 0.85, 0.9), '0.100 M × 20.00 mL = 0.0960 M × 20.83 mL', w);
    frame(c, tr('滴定管只用水洗，NaOH 被稀釋', 'Water left in the burette dilutes NaOH'),
      tr('NaOH 變稀，到滴定終點要用更多：體積偏大', 'Weaker NaOH, so more is needed: the volume reads too big'), ph(p, 0.86, 0.94));
  }

  /* ═════════ 3 濃度算高 ═════════ */
  function card(c, x, title, col, v, vEnd, tail, p, t) {
    const cx = x + 82, end = v >= vEnd, run = v > 0 && !end;
    box(c, x, 76, 435, 322, rgba(col, 0.8), '#12342f', 14, 2.5);
    const F = flask(c, {x: cx, base: 390, wd: 84, ht: 66, level: 0.25 + 0.016 * v,
      color: end ? PINK : CLEAR});
    const B = burette(c, {x: cx, top: 132, len: 112, used: v, max: 30, open: run ? 1 : 0, marks: 10});
    if (run) drop(c, cx, B.tipY, F.surfaceY, (t * 1.8) % 1);
    const X = x + 278, wd = 290;
    fitText(c, title, X, 104, 25, col, wd);
    fitText(c, tr('讀到的 NaOH 體積', 'NaOH volume read'), X, 146, 22, d, wd);
    fitText(c, num(v, 2) + ' mL', X, 182, 30, end ? y : w, wd);
    line(c, x + 140, 210, x + 418, 210, rgba(d, 0.3), 2);
    fitText(c, '0.100 × ' + (end ? num(v, 2) : '?') + ' = M × 25.00', X, 240, 24, w, wd);
    const M = CB * v / VA;
    fitText(c, 'M = ' + (end ? num(M, 4) + ' M' : '?'), X, 292, 32, end ? y : w, wd);
    fade(c, ph(p, tail[1], tail[1] + 0.07), () => fitText(c, tail[0], X, 346, 24, col, wd));
  }
  function s3(c, p, t) {
    const v1 = VEQ * phase(p, 0.05, 0.3), v2 = VBAD * phase(p, 0.38, 0.65);
    card(c, 35, tr('正確操作', 'Done correctly'), g, v1, VEQ, [tr('鹽酸真正的濃度', 'True HCl concentration'), 0.3], p, t);
    card(c, 490, tr('滴定管沒潤洗', 'Burette not rinsed'), o, v2, VBAD, [tr('比真正的濃度高約 4%', 'About 4% too high'), 0.66], p, t);
    verdict(c, ph(p, 0.72, 0.78), ph(p, 0.78, 0.84), tr('讀到的體積偏大', 'Volume read: too big'),
      tr('算出的酸濃度偏高', 'Acid result: too high'), y, 110, 740);
    frame(c, tr('體積代進算式，濃度跟著變', 'Put the volume into the equation'),
      tr('算式裡仍寫 0.100 M，體積偏大，濃度就偏高', 'We still write 0.100 M, so a bigger volume gives a higher result'), ph(p, 0.86, 0.94));
  }

  /* ═════════ 4 錐形瓶加水 ═════════ */
  /* 傾斜的燒杯：杯內液面保持水平；杯嘴在 (lx, ly) */
  function beaker(c, lx, ly, ang, fill) {
    const wd = 60, ht = 72, ca = Math.cos(ang), sa = Math.sin(ang);
    const at = (u, v) => [lx + u * ca + v * sa, ly - u * sa + v * ca];   /* u 沿杯口、v 往杯底 */
    const C = [at(0, 0), at(0, ht), at(wd, ht), at(wd, 0)];
    const lo = Math.max(...C.map(q => q[1])), hi = ly + 2;
    c.save(); c.beginPath(); C.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); c.clip();
    const z = lerp(lo, hi, fill); c.fillStyle = rgba(PALE, 0.55); c.fillRect(lx - 100, z, 260, lo - z + 4); c.restore();
    c.strokeStyle = w; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); C.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke();
  }
  const HX = i => 385 + i * 97, HF = [0.24, 0.7, 0.2, 0.74, 0.26, 0.68];
  function s4(c, p, t) {
    const f = phase(p, 0.1, 0.36), a = ph(p, 0.42, 0.49), qs = cyc(p, 0.5, 0.82, 6), n = qs.filter(done).length;
    const V = VEQ * sum(qs, pour) / 6, end = n === 6, run = qs.some(q => q > 0 && q < 0.4);
    const F = rig(c, {used: V, level: 0.24 + 0.24 * f + 0.0095 * V, run, t, a,
      color: end ? PINK : CLEAR});
    fade(c, 1 - ph(p, 0.37, 0.42), () => {
      const e = ph(p, 0.02, 0.1), ang = lerp(0.6, 1.2, e), ly = lerp(190, 264, e) - 40 * ph(p, 0.37, 0.42);
      if (f > 0 && f < 1) { c.fillStyle = rgba(PALE, 0.7); c.fillRect(BX - 3, 265, 6, F.surfaceY - 265); ripple(c, BX, F.surfaceY, (t * 1.6) % 1); }
      beaker(c, BX, ly, ang, lerp(0.8, 0.05, f));
      fitText(c, tr('蒸餾水', 'Distilled water'), BX + 25, 97, 22, PALE, 220);
      fitText(c, '25 mL', BX + 25, 126, 22, PALE, 120);
    });
    panel(c);
    const h = lerp(112, 214, f), top = FLOOR - h;
    inside(c, P.x + 2, P.y + 2, P.wd - 4, P.ht - 4, 15, () => {
      c.fillStyle = rgba(b, lerp(0.26, 0.15, f)); c.fillRect(P.x, top, P.wd, h);
      line(c, P.x, top, P.x + P.wd, top, rgba(w, 0.8), 2.5);
      if (f > 0) line(c, P.x, FLOOR - 112, P.x + P.wd, FLOOR - 112, rgba(d, 0.6), 2, true);
      qs.map((q, i) => [q, i]).sort((A, B) => active(A[0]) - active(B[0]))
        .forEach(([q, i]) => pairUp(c, q, HX(i), FLOOR - h * HF[i], t, i));
    });
    zoomTag(c);
    chips(c, [[tr('H⁺ 剩', 'H⁺ left'), 6 - n, o, p < 0.42 || end], [tr('OH⁻ 加入', 'OH⁻ added'), qs.filter(q => q > 0.2).length, b, end],
      [tr('鹽酸', 'HCl'), num(0.08 * VA / (VA + VA * f), 4) + ' M', d]].map((L, i) => i === 2 && p > 0.46 ? ['NaOH/mL', num(V, 2), d, end] : L));
    row(c, ph(p, 0.1, 0.16) * (1 - ph(p, 0.44, 0.48)), tr('液面升高、H⁺ 變疏，但顆數一個都沒少', 'More volume, H⁺ spread out, but none is lost'));
    row(c, ph(p, 0.5, 0.54) * (1 - ph(p, 0.8, 0.83)), tr('6 個 H⁺ 還是只要 6 個 OH⁻', '6 H⁺ still need just 6 OH⁻'));
    verdict(c, ph(p, 0.84, 0.88), ph(p, 0.88, 0.92), tr('體積不變 20.00 mL', 'Volume same: 20.00 mL'), tr('酸濃度不受影響', 'Acid result: no effect'), g);
    frame(c, tr('錐形瓶多加蒸餾水，會怎樣？', 'Extra distilled water in the flask'),
      tr('水不改變 H⁺ 的莫耳數，所以不影響結果', 'Water does not change the moles of H⁺, so no effect'), ph(p, 0.88, 0.95));
  }

  /* ═════════ 5 指示劑太多 ═════════ */
  const PP = '#f3e9da', DROPS = 8, NIN = 4, HP5 = [146, 160, 142, 164, 148, 158], IX = i => 392 + i * 138;
  function s5(c, p, t) {
    const dq = cyc(p, 0.05, 0.42, DROPS), nd = dq.filter(q => q >= ChemDropper.SPLASH).length, a = ph(p, 0.45, 0.5);
    const q1 = cyc(p, 0.51, 0.67, 6), q2 = cyc(p, 0.68, 0.86, NIN), n1 = q1.filter(done).length, n2 = q2.filter(done).length;
    const V = VEQ * sum(q1, pour) / 6 + 0.3 * sum(q2, pour) / NIN, end = n2 === NIN;
    const run = [...q1, ...q2].some(q => q > 0 && q < 0.4);
    /* 示意：酚酞一個個變成 In⁻，粉紅色才慢慢出現 */
    const color = C21.tint('pp', n2 ? lerp(8.3, 8.9, n2 / NIN) : 7);
    const F = rig(c, {used: V, level: 0.27 + 0.0126 * V + 0.003 * nd, color, run, t, a});
    fade(c, 1 - ph(p, 0.42, 0.46), () => {
      const cur = dq.find(q => q > 0 && q < 1), tip = 280;
      ChemDropper.draw(c, {x: BX, y: tip, len: 95, hw: 7, fill: lerp(0.85, 0.2, sum(dq, q => clamp(q / 0.4)) / DROPS), col: rgba(PP, 0.75),
        squeeze: cur === undefined ? 0 : ChemDropper.squeezeAt(cur)});
      if (cur !== undefined) ChemDropper.drip(c, {x: BX, tipY: tip, surfY: F.surfaceY, q: cur, col: PP, r: 5});
      fitText(c, tr('酚酞', 'Indicator'), BX + 27, 200, 22, PP, 130, 'left');
    });
    panel(c);
    inside(c, P.x + 2, P.y + 2, P.wd - 4, P.ht - 4, 15, () => {
      const L = [];
      q1.forEach((q, i) => L.push([q, () => pairUp(c, q, HX(i), HP5[i], t, i)]));
      q2.forEach((q, i) => {                             /* 每 2 滴多出一個 HIn */
        const e = ease((sum(dq, x => clamp((x - 0.72) / 0.28)) - i * 2) / 1.6);
        if (e > 0) L.push([q, () => fade(c, e * 2, () => indi(c, q, lerp(E[0], IX(i), e), lerp(E[1] + 20, 272, e), t, i))]);
      });
      L.sort((A, B) => active(A[0]) - active(B[0])).forEach(x => x[1]());
    });
    zoomTag(c);
    chips(c, [[tr('酚酞', 'Drops'), nd + tr(' 滴', ''), PP, p < 0.45], [tr('H⁺ 剩', 'H⁺ left'), 6 - n1, o],
      [tr('酚酞吃掉', 'OH⁻ lost'), n2 + tr(' 個', ''), k, end]]);
    row(c, ph(p, 0.05, 0.1) * (1 - ph(p, 0.46, 0.5)), tr('酚酞（HIn）自己也是弱酸', 'The indicator (HIn) is a weak acid too'));
    row(c, ph(p, 0.52, 0.56) * (1 - ph(p, 0.84, 0.87)), n1 < 6 ? 'H⁺ + OH⁻ → H₂O' : 'HIn + OH⁻ → In⁻ + H₂O');
    verdict(c, ph(p, 0.88, 0.91), ph(p, 0.91, 0.94), tr('體積偏大 約 20.30 mL', 'Too big: about 20.30 mL'),
      tr('酸濃度偏高 0.0812 M', 'Too high: 0.0812 M'), y);
    frame(c, tr('指示劑加太多，也會吃掉 OH⁻', 'Too much indicator uses up OH⁻'),
      tr('多吃掉 OH⁻，體積就偏大：指示劑只加一兩滴', 'It takes extra OH⁻, so add only one or two drops'), ph(p, 0.9, 0.96));
  }

  const S = [s1, s2, s3, s4, s5];
  C21.mount('error', (c, {n, p, t}) => S[n - 1](c, p, t), [11, 12, 10, 12, 12]);
})();
