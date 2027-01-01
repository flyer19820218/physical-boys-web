/* ==================================================================
   生命的尺度｜分頁2 長度單位、分頁3 科學記號（2027-01-01）
   單位：物體和尺的刻線都不動，只有「切法」和數字改變；跳好幾個單位時一格一格走過去。
   科學記號：跟著學生輸入的數，小數點一格一格移、指數同步加減，每一格的算式都等於原來的數。
   ================================================================== */
(function (root) {
  'use strict';
  const A = root.ScaleArt, L = root.LifeScale, R = root.ScaleScenes, { COL, S, X0, RW, tr, clamp, lerp, es, seg, fade } = A;
  const U = [['km', 1e3], ['m', 1], ['cm', 1e-2], ['mm', 1e-3], ['μm', 1e-6], ['nm', 1e-9]], EXP = [3, 2, 1, 3, 3];
  const iu = id => U.findIndex(u => u[0] === id);

  /* ═════════ 長度單位 ═════════ */
  const V = { from: null, to: null, sample: null, t: 0, clock: 0 }, H = 600;
  const hops = () => Math.abs(V.to - V.from), one = () => (hops() <= 1 ? 3.6 : hops() === 2 ? 2.4 : 1.25), total = () => Math.max(0.01, hops() * one());
  /* 大單位 a 切成小單位 b：每切一次＝10 份；p 0→1 是切的進度 */
  function cascade(c, a, e, p, y, dir) {
    const z = A.zoom(), w = 236, h = 34, gap = (RW - 3 * w) / 2, x0 = X0 + (RW - e * w - (e - 1) * gap) / 2, hue = ['#fde047', '#ffad5c', '#7ee08f'], hi = [COL.yellow, COL.orange, COL.green];
    for (let j = 0; j < e; j++) {
      const q = clamp(p * e - j, 0, 1), x = x0 + j * (w + gap), g = c.createLinearGradient(0, y, 0, y + h); if (j && q <= 0) continue;
      fade(c, j ? Math.min(1, q * 4) : 1, () => {
        if (j) { const px = x - gap - w / 10; c.fillStyle = 'rgba(253,224,71,0.16)'; c.beginPath(); c.moveTo(px, y); c.lineTo(x, y); c.lineTo(x, y + h); c.lineTo(px, y + h); c.closePath(); c.fill(); c.strokeStyle = hi[j - 1]; c.lineWidth = 2; c.beginPath(); c.moveTo(px + w / 10, y); c.lineTo(x, y); c.moveTo(px + w / 10, y + h); c.lineTo(x, y + h); c.stroke(); }
        g.addColorStop(0, '#fff6cf'); g.addColorStop(0.3, hue[j]); g.addColorStop(1, '#8a6a20'); c.fillStyle = g; A.rr(c, x, y, w, h, 4); c.fill();
        const n = Math.round(9 * clamp(q * 1.5, 0, 1)); c.strokeStyle = '#2b1f0a'; c.lineWidth = 2.5; c.beginPath(); for (let i = 1; i <= n; i++) { c.moveTo(x + i * w / 10, y); c.lineTo(x + i * w / 10, y + h); } c.stroke();
        if (q > 0.7) { c.strokeStyle = COL.white; c.lineWidth = 3.5; c.strokeRect(x + w * 0.9, y - 2, w * 0.1, h + 4); }
        A.text(c, dir < 0 ? (j ? tr('10 份合起來', 'join 10') : tr('合成 1 ', 'makes 1 ') + U[a][0]) : j ? tr('再切 10 份', '÷10 again') : tr('1 ' + U[a][0] + ' 切 10 份', '1 ' + U[a][0] + ' ÷ 10'), x + w / 2, y - 21 * z, hi[j], 25, 'center', w + gap - 14);
      });
    }
  }
  function ladder(c, pos, dir) {
    const z = A.zoom(), w = 76, gap = (RW - 6 * w) / 5, y = 566, X = i => X0 + i * (w + gap) + w / 2;
    for (let i = 0; i < 5; i++) { const on = pos > i + 0.02 && pos < i + 0.98; A.line(c, [[X(i) + w / 2, y], [X(i + 1) - w / 2, y]], on ? 7 : 4, on ? COL.yellow : 'rgba(182,201,191,0.6)'); A.text(c, (on && dir < 0 ? '÷' : '×') + 10 ** EXP[i], (X(i) + X(i + 1)) / 2, y - 25 - 11 * z, on ? COL.yellow : COL.dim, 23, 'center'); }
    U.forEach((u, i) => { const on = Math.abs(pos - i) < 0.02; c.fillStyle = on ? COL.yellow : '#1d4a40'; A.rr(c, X(i) - w / 2, y - 24, w, 48, 12); c.fill(); c.strokeStyle = on ? COL.yellow : 'rgba(182,201,191,0.7)'; c.lineWidth = 2.5; c.stroke(); A.text(c, u[0], X(i), y + 1, on ? COL.ink : COL.white, 27, 'center', 0, true); });
    if (Math.abs(pos - Math.round(pos)) >= 0.02) { const k = Math.floor(pos); A.ball(c, lerp(X(k) + w / 2, X(k + 1) - w / 2, pos - k), y, 13, 'signal'); }
  }
  function drawUnits(c, dt) {
    const st = L.getState().state, now = iu(st.unit); V.clock += dt;
    if (V.to == null) { V.to = now; V.from = now ? now - 1 : 1; V.t = 0; V.sample = st.unitSample; }
    if (V.to !== now) { V.from = V.to; V.to = now; V.t = 0; } if (V.sample !== st.unitSample) { V.sample = st.unitSample; V.from = now ? now - 1 : 1; V.t = 0; }
    V.t = Math.min(total(), V.t + dt);
    const s = S[V.sample], span = s.m * Math.max(1.4, 4.9 * s.asp), k = RW / span, px = s.m * k, z = A.zoom(), cy = 166, dir = Math.sign(V.to - V.from), n = Math.min(hops() - 1, Math.floor(V.t / one())), p = clamp(V.t / one() - n, 0, 1);
    const a = V.from + dir * n, b = a + dir, big = Math.min(a, b), e = EXP[big], F = 10 ** e, done = p > 0.8, cur = done ? b : a, val = i => A.fmt(s.m / U[i][1], 8);
    A.bg(c, H); A.organism(c, V.sample, X0, cy, px, V.clock);
    /* 物體長度帶：全程不動 */
    c.fillStyle = COL.yellow; c.fillRect(X0, 276, px, 12); c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.moveTo(X0, 266); c.lineTo(X0, 298); c.moveTo(X0 + px, 266); c.lineTo(X0 + px, 298); c.stroke();
    A.ruler(c, 298, 28 + 30 * z, span, U[cur][0], U[cur][1], { min: 150 * z, a: Math.min(1, Math.abs(p - 0.8) * 9) });
    /* 讀數 */
    const rx = Math.max(X0 + px + 24, 0), room = 940 - rx, top = room < 400; const cx = top ? 480 : rx + room / 2, y1 = top ? 54 : 124;
    if (!top) { A.text(c, tr(s.zh, s.en), cx, 114 - 34 * z, COL.white, 28, 'center', room); }
    const op = dir > 0 ? ' × ' : ' ÷ '; const str = p < 0.16 ? val(a) + ' ' + U[a][0] : done ? val(b) + ' ' + U[b][0] : val(a) + op + F + ' = ?';
    A.pill(c, (top ? tr(s.zh, s.en) + ' ' : '') + str, cx, y1, done ? COL.yellow : COL.teal, 32, 'center', 1, top ? 880 : room - 30);
    if (!top) A.text(c, tr('物體沒有變，', 'The object is unchanged;'), cx, 186, COL.white, 25, 'center', room), A.text(c, tr('只有單位和數字變', 'only unit and number change'), cx, 186 + 33 * z, COL.white, 25, 'center', room);
    /* 切成幾份 */
    cascade(c, big, e, dir > 0 ? es(p, 0.1, 0.72) : 1 - es(p, 0.1, 0.8) * 0.999, 424, dir);
    A.text(c, dir > 0 ? '1 ' + U[big][0] + ' = ' + F + ' ' + U[big + 1][0] : F + ' ' + U[big + 1][0] + ' = 1 ' + U[big][0], 480, 486, COL.yellow, 28, 'center', 800);
    const pos = V.t >= total() ? V.to : a + dir * es(p, 0.1, 0.8); ladder(c, pos, dir);
    root.AnimBar.draw(c, A.W, Array.from({ length: hops() }, (_, i) => i * one()), total(), V.t);
  }
  R.live.unitsCanvas = { tab: 1, H, live: true, draw: drawUnits, enter() { V.to = null; } };

  /* ═════════ 科學記號 ═════════ */
  const Q = { run: null, t: 0, v: null, plan: null }, SH = 420, CAP = 13;
  /* 把數字拆成一格一格：digits＝每一格的字，dot＝小數點在第幾格後面，n＝要移幾格（正＝往左） */
  function plan(v) {
    const sc = L.scientific(v); if (!sc) return null; const [m, ex] = v.toExponential(9).split('e'), n = Number(ex), sig = m.replace('.', '').replace(/0+$/, '') || '0';
    let digits, dot; if (n >= 0) { digits = sig.padEnd(n + 1, '0'); dot = n + 1; } else { digits = '0'.repeat(-n) + sig; dot = 1; }
    const first = n >= 0 ? 0 : -n, hop = Math.min(0.95, 5.6 / Math.max(1, Math.abs(n))), intro = 1, N = Math.abs(n), starts = [0]; for (let i = 0; i < N; i++) starts.push(intro + i * hop); starts.push(intro + N * hop);
    return { v, n, N, a: sc.a, sig, digits: digits.split(''), dot, first, hop, intro, starts, total: intro + N * hop + 1.6, long: digits.length > CAP };
  }
  function drawScience(c, dt) {
    const st = L.getState().state; if (Q.run !== st.scienceRun || !Object.is(Q.v, st.science)) { Q.run = st.scienceRun; Q.v = st.science; Q.t = 0; Q.plan = plan(st.science); }
    const P = Q.plan; A.bg(c, SH); if (!P) { A.text(c, tr('請輸入大於 0 的數', 'Enter a number greater than 0'), 480, 210, COL.orange, 30, 'center', 880); return; }
    Q.t = Math.min(P.total, Q.t + dt); const t = Q.t, s = Math.sign(P.n), h = clamp((t - P.intro) / P.hop, 0, P.N), done = t >= P.intro + P.N * P.hop - 1e-6, k = done ? P.N : Math.floor(h), f = done ? 0 : A.ease(clamp((h - k) / 0.72, 0, 1)), steps = k + (f > 0.55 ? 1 : 0), fin = es(t, P.intro + P.N * P.hop + 0.1, P.intro + P.N * P.hop + 0.8);
    const word = s > 0 ? [tr('往左移 ', 'left '), '+1'] : [tr('往右移 ', 'right '), '−1'];
    if (!P.long) {
      const n = P.digits.length, w = Math.min(74, 640 / n), exW = 250, x0 = (960 - n * w - exW) / 2, y = 190, size = Math.min(62, w * 1.02), cellX = i => x0 + (i + 0.5) * w, dotX = d => x0 + d * w, D = d => P.dot - s * d;
      const whole0 = P.digits.slice(0, P.dot).join(''), part0 = P.digits.slice(P.dot).join(''); A.text(c, tr('原來的數：', 'Original: ') + whole0 + (part0 ? '.' + part0 : ''), 480, 84, COL.white, 28, 'center', 880);
      const sigEnd = P.first + P.sig.length; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let i = 0; i < n; i++) { const used = i >= P.first && i < sigEnd, keep = used ? 1 : 1 - fin * 0.86; fade(c, keep, () => { c.fillStyle = 'rgba(85,233,255,0.07)'; A.rr(c, cellX(i) - w / 2 + 2, y - 48, w - 4, 96, 8); c.fill(); c.strokeStyle = used && fin > 0.5 ? COL.yellow : 'rgba(182,201,191,0.35)'; c.lineWidth = 2; c.stroke(); c.font = '700 ' + size + 'px "JetBrains Mono",monospace'; c.fillStyle = used ? COL.white : COL.dim; c.fillText(P.digits[i], cellX(i), y); }); }
      /* 走過的每一格：弧線箭頭 */
      for (let j = 0; j < P.N; j++) { const q = j < k ? 1 : j === k ? f : 0; if (q <= 0) continue; const a = dotX(D(j)), b = dotX(D(j + 1)), pts = []; for (let m = 0; m <= 16 * q; m++) { const g = m / 16; pts.push([lerp(a, b, g), y + 60 + Math.sin(g * Math.PI) * 24]); } if (pts.length > 1) A.line(c, pts, 4, COL.orange); if (q >= 1) { c.fillStyle = COL.orange; c.beginPath(); c.moveTo(b, y + 52); c.lineTo(b + s * 4 - 9, y + 68); c.lineTo(b + s * 4 + 9, y + 68); c.closePath(); c.fill(); } if (w > 44 || j % 2 === P.N % 2 || j === P.N - 1) A.text(c, String(j + 1), (a + b) / 2, y + 102, j < steps ? COL.orange : COL.dim, 24); }
      const dx = lerp(dotX(D(k)), dotX(D(Math.min(P.N, k + 1))), f), dy = y + 34 - Math.sin(f * Math.PI) * 40, whole = P.sig.length === 1 && fin > 0; fade(c, whole ? 1 - fin : 1, () => { c.fillStyle = 'rgba(253,224,71,0.25)'; c.beginPath(); c.arc(dx, dy, 17, 0, A.TAU); c.fill(); A.ball(c, dx, dy, 9, 'signal'); });
      const ex = x0 + n * w + 22; c.textAlign = 'left'; c.font = '700 50px "JetBrains Mono",monospace'; c.fillStyle = COL.teal; c.fillText('× 10', ex, y + 4); const ew = c.measureText('× 10').width; const pop = f > 0.55 && f < 1 ? 1 + 0.35 * Math.sin((f - 0.55) / 0.45 * Math.PI) : 1; c.font = '700 ' + 42 * pop + 'px "JetBrains Mono",monospace'; c.fillStyle = COL.yellow; c.fillText(String(s * steps).replace('-', '−'), ex + ew + 5, y - 24);
    } else {
      const e = s * Math.round(P.N * clamp((t - P.intro) / (P.N * P.hop), 0, 1)); A.text(c, tr('這個數太長，一格一格畫不下', 'Too many digits to draw one by one'), 480, 92, COL.white, 27, 'center', 880); A.text(c, tr('小數點' + (s > 0 ? '往左' : '往右') + '移 ' + Math.abs(e) + ' 格', 'The point moves ' + Math.abs(e) + ' places ' + (s > 0 ? 'left' : 'right')), 480, 170, COL.orange, 32, 'center', 880); if (done) A.text(c, A.clean(P.a) + ' × 10^' + P.n, 480, 240, COL.yellow, 52, 'center', 880);
    }
    const intro = t < P.intro * 0.95 && P.N; let m;
    if (!P.N) m = tr('已經在 1 和 10 之間，小數點不用移：指數是 0', 'Already between 1 and 10: the point stays, exponent 0');
    else if (intro) m = P.n > 0 ? tr('這個數大於或等於 10：小數點要往左移', 'The number is 10 or more: move the point left') : tr('這個數小於 1：小數點要往右移', 'The number is below 1: move the point right');
    else if (!done) m = s > 0 ? tr('往左 1 格＝除以 10，所以指數 +1 補回來', 'One place left = ÷10, so the exponent gains 1') : tr('往右 1 格＝乘 10，所以指數 −1 補回來', 'One place right = ×10, so the exponent loses 1');
    else m = tr(word[0] + P.N + ' 格，指數是 ' + String(P.n).replace('-', '−') + '；數的大小沒有變', P.N + ' place' + (P.N > 1 ? 's ' : ' ') + word[0] + '→ exponent ' + String(P.n).replace('-', '−') + '; same value');
    A.pill(c, m, 480, 356, done ? COL.yellow : COL.teal, 27, 'center', 1, 880);
    root.AnimBar.draw(c, A.W, P.starts, P.total, t);
  }
  R.live.scienceCanvas = { tab: 2, H: SH, live: false, draw: drawScience, busy: () => !!Q.plan && Q.t < Q.plan.total - 1e-6, enter() { Q.t = 0; } };
  R.sciencePlan = plan;
})(window);
