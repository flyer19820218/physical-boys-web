/* kinematics_5 ｜ k5drop 兩條式子算落下（4 步）：1 45 m 高放手　2 落地有多快　3 幾秒落地　4 4 倍高、2 倍久
   取 g＝10 m/s²，忽略空氣阻力，由靜止放開：v＝10t，h＝5t²。球以最低點定位；同一步裡所有高度用同一比例。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, line } = K4, { ease, lerp, rr, hash } = W5, TAU = Math.PI * 2;
  const G = 10, GY = 462, D = t => 0.5 * G * t * t;
  const cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const ball = (c, x, y, r, a) => A(c, a == null ? 1 : a, () => W5.ball(c, x, y - r, r, '#fb923c'));

  function sky(c, x1) {
    const g = c.createLinearGradient(0, 0, 0, GY); g.addColorStop(0, '#16324a'); g.addColorStop(0.65, '#2a5560'); g.addColorStop(1, '#5a7a6c'); c.fillStyle = g; c.fillRect(0, 10, x1, GY - 10);
    [[0.62, 96, 1], [0.86, 190, 0.7]].forEach(q => { c.fillStyle = 'rgba(226,240,244,0.13)'; c.beginPath(); [[-34, 4, 26], [0, -6, 34], [36, 5, 24]].forEach(e => { const x = x1 * q[0] + e[0] * q[2], y = q[1] + e[1], w = e[2] * q[2] * 1.2; c.moveTo(x + w, y); c.ellipse(x, y, w, e[2] * 0.5 * q[2], 0, 0, TAU); }); c.fill(); });
    for (let i = 0; i < 14; i++) { const h = 34 + 62 * hash(i + 21), x = i * x1 / 14; c.fillStyle = 'rgba(24,52,56,0.55)'; c.fillRect(x, GY - h, x1 / 14 - 3, h); }
  }
  function ground(c, x1) { c.fillStyle = '#4b585d'; c.fillRect(0, GY, x1, 16); c.fillStyle = '#9aa7ab'; c.fillRect(0, GY, x1, 2.5); }
  function tree(c, x, h) {
    c.fillStyle = '#5c4430'; c.fillRect(x - h * 0.05, GY - h * 0.45, h * 0.1, h * 0.45);
    [[0, 0.72, 0.30], [-0.2, 0.55, 0.22], [0.2, 0.56, 0.22]].forEach(e => { const cx = x + e[0] * h, cy = GY - e[1] * h, r = e[2] * h, g = c.createRadialGradient(cx - r * 0.3, cy - r * 0.4, 1, cx, cy, r); g.addColorStop(0, '#6fb27a'); g.addColorStop(1, '#2c5f46'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill(); });
  }
  /* 公寓：屋頂高＝放手高度；pm 為 px／m，每層約 3.2 m */
  function flat(c, x0, x1, hm, pm, sd, col) {
    const top = GY - hm * pm, w = x1 - x0, n = Math.round(hm / 3.4), fh = hm * pm / n, m = Math.max(2, Math.round(w / 46)), cw = (w - 14) / m;
    c.fillStyle = 'rgba(4,14,11,0.30)'; c.fillRect(x1, top + 14, 9, GY - top - 14);
    const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, W5.mix(col, '#0b1a15', 0.35)); g.addColorStop(0.7, col); g.addColorStop(1, W5.mix(col, '#0b1a15', 0.45)); c.fillStyle = g; c.fillRect(x0, top, w, GY - top);
    for (let f = 0; f < n; f++) {
      const y = top + f * fh; c.fillStyle = 'rgba(255,255,255,0.10)'; c.fillRect(x0, y, w, 1.5);
      for (let k = 0; k < m; k++) {
        const x = x0 + 7 + k * cw + 4, ww = cw - 8, lit = hash(f * 7 + k + sd) > 0.6;
        if (f === n - 1 && k === 1) { c.fillStyle = '#2b2f33'; c.fillRect(x + ww * 0.2, y + fh * 0.2, ww * 0.6, fh * 0.8); c.fillStyle = '#ffd98a'; c.fillRect(x + ww * 0.28, y + fh * 0.3, ww * 0.44, fh * 0.2); continue; }
        c.fillStyle = lit ? '#f3cf86' : '#26404b'; c.fillRect(x, y + fh * 0.2, ww, fh * 0.52); c.fillStyle = 'rgba(255,255,255,0.22)'; c.fillRect(x + ww / 2 - 0.8, y + fh * 0.2, 1.6, fh * 0.52);
        c.fillStyle = W5.mix(col, '#ffffff', 0.32); c.fillRect(x - 2, y + fh * 0.72, ww + 4, 2.5);
        if (fh > 24) { c.strokeStyle = 'rgba(230,238,240,0.55)'; c.lineWidth = 1; for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(x + ww * i / 6, y + fh * 0.52); c.lineTo(x + ww * i / 6, y + fh * 0.72); c.stroke(); } c.beginPath(); c.moveTo(x, y + fh * 0.52); c.lineTo(x + ww, y + fh * 0.52); c.stroke(); }
      }
    }
    c.fillStyle = W5.mix(col, '#ffffff', 0.35); c.fillRect(x0 - 4, top - 7, w + 8, 8);
  }
  /* 屋頂伸出的放球臂：夾口正好夾住球（球底＝屋頂高度） */
  function arm(c, x1, bx, yTop, r, op) {
    const y = yTop - 2 * r - 14; c.fillStyle = '#75878f'; c.fillRect(x1 - 26, y + 4, 7, yTop - y - 8);
    const g = c.createLinearGradient(0, y, 0, y + 7); g.addColorStop(0, '#d3dde2'); g.addColorStop(1, '#748791'); c.fillStyle = g; rr(c, x1 - 34, y, bx - x1 + 42, 7, 3); c.fill(); c.fillStyle = '#5d6f79'; rr(c, bx - 9, y + 5, 18, 7, 2); c.fill();
    c.save(); c.strokeStyle = '#dce5e9'; c.lineWidth = 3.5; c.lineCap = 'round'; c.lineJoin = 'round'; [-1, 1].forEach(s => { c.save(); c.translate(bx + s * 7, y + 12); c.rotate(-s * op * 0.75); c.beginPath(); c.moveTo(0, 0); c.lineTo(s * (r - 4), r * 0.7); c.lineTo(s * (r - 5), r * 1.3); c.stroke(); c.restore(); }); c.restore();
  }
  /* 高度線：從地面量到放手高度，k＝拉開的比例 */
  function height(c, x, hm, pm, str, k, lx, al) {
    const y1 = GY - hm * pm; if (k <= 0.02) return; const y = lerp(GY, y1, k);
    line(c, [[x - 9, GY - 1], [x + 9, GY - 1]], C.x, 3); line(c, [[x - 9, y], [x + 9, y]], C.x, 3); W5.arrow(c, x, (GY + y) / 2, x, y, C.x, 3, 11); W5.arrow(c, x, (GY + y) / 2, x, GY - 1, C.x, 3, 11);
    if (str) T(c, fin(k, 0.85, 0.15), str, lx, (GY + y1) / 2, C.x, 26, al || 'left');
  }
  const vArr = (c, x, y, v, k) => { const l = v * k; if (l > 7) W5.arrow(c, x, y - l, x, y, C.v, 6, Math.min(17, l * 0.8)); };

  /* ── 1～3：45 m ── */
  const PM = 8.7, BX = 290, R = 13, Y = d => GY - (45 - d) * PM;
  function scene(c, op, hk) { sky(c, 520); tree(c, 452, 58); tree(c, 498, 42); ground(c, 520); flat(c, 24, 214, 45, PM, 3, '#7d8f97'); arm(c, 214, BX, Y(0), R, op); height(c, 240, 45, PM, '45 m', hk, 316, 'left'); }
  function shadow(c, x, k) { c.fillStyle = 'rgba(4,14,11,' + (0.15 + 0.35 * k) + ')'; c.beginPath(); c.ellipse(x, GY + 5, 18 - 5 * k, 4, 0, 0, TAU); c.fill(); }
  const g10 = (c, x, y) => T(c, 1, L('取 g ＝ 10 m/s²，忽略空氣阻力', 'g = 10 m/s², no air drag'), x, y, C.a, 22);

  function step1(c, s) {
    const u = s.u, T0 = 3.0, SL = 1.4, t = cl((u - T0) / SL, 0, 3), h = 45 - D(t); scene(c, ease((u - T0) / 0.25), ease((u - 0.5) / 1.5)); shadow(c, BX, D(t) / 45);
    for (let i = 1; i <= 5; i++) if (t > 0.05 * i && t < 3) ball(c, BX, Y(D(t - 0.05 * i)), R, 0.22 - 0.035 * i); ball(c, BX, Y(D(t)), R);
    g10(c, 738, 40);
    T(c, 1, L('由靜止放開，只受重力', 'Released from rest, gravity only'), 738, 84, C.white, 24);
    /* 已知／要求 */
    c.fillStyle = 'rgba(23,51,42,0.92)'; rr(c, 556, 122, 364, 232, 16); c.fill(); c.strokeStyle = 'rgba(163,184,176,0.4)'; c.lineWidth = 2; c.stroke();
    T(c, fin(u, 1.6, 0.5), L('已知', 'Known'), 574, 160, C.dim, 24, 'left'); T(c, fin(u, 1.6, 0.5), L('高度 h ＝ 45 m', 'height h = 45 m'), 672, 160, C.x, 26, 'left');
    T(c, fin(u, 2.1, 0.5), 'g ＝ 10 m/s²', 672, 204, C.a, 26, 'left'); line(c, [[580, 236], [896, 236]], 'rgba(163,184,176,0.4)', 2);
    T(c, fin(u, 7.5, 0.5), L('要求', 'Find'), 574, 272, C.dim, 24, 'left'); T(c, fin(u, 7.5, 0.5), L('落地速度 v ＝ ？', 'impact speed v = ?'), 672, 272, C.v, 26, 'left'); T(c, fin(u, 8.0, 0.5), L('落下時間 t ＝ ？', 'fall time t = ?'), 672, 318, C.key, 26, 'left');
    T(c, 1, L('離地高度 ', 'Height now ') + h.toFixed(1) + ' m', 738, 398, C.x, 26);
    T(c, 1, L('慢動作（慢 1.4 倍）', 'Slow motion (1.4×)'), 738, 440, C.white, 22);
    K4.cap(c, fin(u, 8.5, 0.5), L('只知道高度，就能算出多快、多久', 'Height alone gives the speed and the time'), C.key, 511);
  }

  function dial(c, x, y, r, v) {
    c.fillStyle = '#c3ced4'; c.beginPath(); c.arc(x, y, r + 6, 0, TAU); c.fill(); const g = c.createRadialGradient(x, y - r * 0.4, 4, x, y, r); g.addColorStop(0, '#23404a'); g.addColorStop(1, '#12262b'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    const an = q => Math.PI * (0.75 + 1.5 * q / 40); c.strokeStyle = C.v; c.lineWidth = 7; c.beginPath(); c.arc(x, y, r - 7, an(0), an(Math.max(0.01, v))); c.stroke();
    for (let q = 0; q <= 40; q += 5) { const a = an(q), l = q % 10 ? 8 : 14; line(c, [[x + Math.cos(a) * (r - 13), y + Math.sin(a) * (r - 13)], [x + Math.cos(a) * (r - 13 - l), y + Math.sin(a) * (r - 13 - l)]], C.white, q % 10 ? 2 : 3); if (q % 10 === 0) T(c, 1, String(q), x + Math.cos(a) * (r - 42), y + Math.sin(a) * (r - 40), C.white, 20); }
    const a = an(v); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7), 7, 0, TAU); c.fill(); T(c, 1, v.toFixed(0), x, y + 4, C.v, 36); T(c, 1, 'm/s', x, y + r * 0.6, C.v, 22);
  }
  function step2(c, s) {
    const u = s.u, T0 = 1.0, SL = 1.6, t = cl((u - T0) / SL, 0, 3); scene(c, ease((u - T0) / 0.25), 1); shadow(c, BX, D(t) / 45);
    [1, 2].forEach(k => { if (t >= k) { ball(c, BX, Y(D(k)), R, 0.45); vArr(c, BX - 26, Y(D(k)) - R, G * k, 2.2); } });
    ball(c, BX, Y(D(t)), R); vArr(c, BX - 26, Y(D(t)) - R, G * t, 2.2);
    g10(c, 738, 36); dial(c, 642, 158, 92, G * t);
    P(c, 1, 't ＝ ' + t.toFixed(1) + ' s', 846, 118, C.white, 26); T(c, 1, L('儀表＝球的速率', 'dial = ball speed'), 846, 170, C.v, 22); T(c, 1, L('慢動作（1.6 倍）', 'Slow motion 1.6×'), 846, 222, C.dim, 22);
    [1, 2, 3].forEach(k => T(c, fin(u, T0 + k * SL, 0.3), L('第 ' + k + ' 秒末', 'after ' + k + ' s') + '　v ＝ ' + 10 * k + ' m/s', 738, 254 + k * 36, k === 3 ? C.v : C.white, 24));
    P(c, fin(u, 6.4, 0.4), 'v ＝ g t ＝ 10 × 3 ＝ 30 m/s', 738, 412, C.v, 28);
    T(c, fin(u, 7.2, 0.4), L('30 m/s 相當於時速 108 公里', '30 m/s is 108 km/h'), 738, 456, C.white, 22);
    K4.cap(c, fin(u, 7.8, 0.5), L('落下 3 s，落地速度 30 m/s', 'After 3 s it hits at 30 m/s'), C.key, 511);
  }

  function watch(c, x, y, r, t) {
    c.fillStyle = '#9fb0b8'; rr(c, x - 7, y - r - 17, 14, 14, 3); c.fill(); c.fillStyle = '#c9d4d9'; c.beginPath(); c.arc(x, y, r + 5, 0, TAU); c.fill(); c.fillStyle = '#f6f3ea'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
    for (let i = 0; i < 20; i++) { const a = i * TAU / 20, l = i % 4 ? 5 : 10; line(c, [[x + Math.cos(a - Math.PI / 2) * (r - 3), y + Math.sin(a - Math.PI / 2) * (r - 3)], [x + Math.cos(a - Math.PI / 2) * (r - 3 - l), y + Math.sin(a - Math.PI / 2) * (r - 3 - l)]], '#33424c', i % 4 ? 1.5 : 2.6); }
    const a = t / 5 * TAU - Math.PI / 2; c.fillStyle = 'rgba(255,190,60,0.4)'; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r - 14, -Math.PI / 2, a); c.closePath(); c.fill(); line(c, [[x, y], [x + Math.cos(a) * (r - 10), y + Math.sin(a) * (r - 10)]], '#d2442f', 3.5); c.fillStyle = '#33424c'; c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill();
  }
  function step3(c, s) {
    const u = s.u, T0 = 7.2, t = cl(u - T0, 0, 3); scene(c, ease((u - T0) / 0.2), 1); shadow(c, BX, D(t) / 45);
    [1, 2].forEach(k => { if (t >= k) ball(c, BX, Y(D(k)), R, 0.45); }); ball(c, BX, Y(D(t)), R);
    g10(c, 738, 36);
    const row = [['h ＝ ½ g t²', C.white, ''], ['45 ＝ ½ × 10 × t²', C.x, L('代入 h、g', 'put in h, g')], ['45 ＝ 5 t²', C.white, L('½ × 10 ＝ 5', '½ × 10 = 5')], ['t² ＝ 9', C.white, L('兩邊除以 5', 'divide by 5')], ['t ＝ 3 s', C.key, '3 × 3 ＝ 9']];
    row.forEach((r, i) => { const a = fin(u, 0.4 + i * 1.3, 0.5), y = 88 + i * 54, now = u < 6.6 && u >= 0.4 + i * 1.3 && u < 0.4 + (i + 1) * 1.3;
      A(c, a, () => { if (now || i === 4) { c.fillStyle = i === 4 ? 'rgba(255,224,102,0.14)' : 'rgba(246,243,234,0.08)'; rr(c, 536, y - 25, 410, 50, 10); c.fill(); } });
      T(c, a, r[0], 552 + 14 * (1 - a), y, r[1], 30, 'left'); T(c, a, r[2], 938, y, C.dim, 22, 'right'); });
    const w = fin(u, T0 - 0.5, 0.4); A(c, w, () => watch(c, 620, 410, 44, t)); T(c, w, L('放手驗證（實際速度）', 'Check it in real time'), 690, 378, C.white, 22, 'left'); P(c, w, 't ＝ ' + t.toFixed(1) + ' s', 690, 424, t >= 3 ? C.key : C.white, 28, 'left');
    K4.cap(c, fin(u, T0 + 3.3, 0.5), L('從 45 m 高落下，3 s 落地', 'A 45 m fall takes 3 s'), C.key, 511);
  }

  /* ── 4：20 m 與 80 m 同時放手 ── */
  function step4(c, s) {
    const u = s.u, T0 = 1.3, pm = 4.85, r = 10, t = cl(u - T0, 0, 4), op = ease((u - T0) / 0.2), yh = h => GY - h * pm;
    sky(c, 640); tree(c, 300, 33); ground(c, 640);
    flat(c, 24, 122, 20, pm, 5, '#9a7f6d'); flat(c, 336, 440, 80, pm, 9, '#7d8f97');
    arm(c, 122, 182, yh(20), r, op); arm(c, 440, 500, yh(80), r, op);
    height(c, 148, 20, pm, '', 1, 0); height(c, 464, 80, pm, '', 1, 0);
    P(c, 1, '20 m', 74, yh(20) - 62, C.x, 24); P(c, 1, '80 m', 282, 120, C.x, 24);
    const ta = Math.min(t, 2); [[182, 20, ta, 2], [500, 80, t, 4]].forEach(q => {
      for (let k = 1; k <= q[3]; k++) if (q[2] >= k) { const y = yh(q[1] - D(k)); if (k < q[3]) ball(c, q[0], y, r, 0.45); T(c, 1, k + ' s', q[0] + 20, y - 12, C.white, 22, 'left'); if (q[1] === 80) T(c, 1, D(k) + ' m', q[0] + 62, y - 12, C.x, 22, 'left'); }
      ball(c, q[0], yh(q[1] - D(q[2])), r); });
    T(c, 1, L('取 g ＝ 10 m/s²', 'g = 10 m/s²'), 800, 36, C.a, 22); T(c, 1, L('同時放手（實際速度）', 'Same start (real time)'), 800, 70, C.white, 22);
    P(c, 1, 't ＝ ' + t.toFixed(1) + ' s', 800, 118, C.white, 28);
    T(c, t >= 2 ? 1 : 0, L('20 m：2 s 落地', '20 m: lands at 2 s'), 800, 178, C.white, 26); T(c, t >= 4 ? 1 : 0, L('80 m：4 s 落地', '80 m: lands at 4 s'), 800, 220, C.white, 26);
    const bar = (y, a, e, n, str) => { if (a <= 0) return; A(c, Math.min(1, a * 3), () => { for (let i = 0; i < n; i++) { const p = ease(a * n - i); if (p <= 0) continue; c.fillStyle = e; c.globalAlpha = p * (i ? 0.85 : 1); rr(c, 664 + i * 44, y, 40, 26, 4); c.fill(); } }); T(c, a, str, 664, y - 20, e, 24, 'left'); };
    bar(292, fin(u, 6.0, 1.0), C.x, 4, L('高度：20 → 80 m，4 倍', 'Height 20 → 80 m: 4×')); bar(374, fin(u, 7.2, 0.7), C.key, 2, L('時間：2 → 4 s，2 倍', 'Time 2 → 4 s: 2×'));
    T(c, fin(u, 8.1, 0.4), L('因為 t² 變 4 倍', 'because t² is 4×'), 664, 434, C.white, 24, 'left');
    K4.cap(c, fin(u, 8.6, 0.5), L('高度 4 倍，落下時間只有 2 倍', '4× the height, only 2× the time'), C.key, 511);
  }
  W5.register('k5drop', { canvas: 'cvs-k5drop', steps: [10, 9.5, 12, 10.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
