/* newton_2 ｜ n2cab 推書櫃（4 步）：1 裝滿書推不動　2 合力 0　3 拿走書，摩擦力上限變小　4 同樣推力，動了
   滿櫃 60 kg、最大靜摩擦力 150 N；空櫃 20 kg、最大靜摩擦力 50 N、動摩擦力 40 N；推力都是 100 N。
   力的比例尺 1 N＝1.2 px；第 4 步 a＝(100−40)/20＝3 m/s²，1 m＝110 px。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N2) return;
  const { L, T, P, C, A, fin, seg } = N2;
  const GY = 392, X0 = 226, W = 160, H = 236, K = 1.2, GX = 636;
  const BC = ['#e0665a', '#5b9bd5', '#e8a13c', '#6cc07a', '#b48be0', '#d9d2bd', '#4fb3b0'];

  /* 書櫃：left＝左側面 x；out 0..1＝書被拿走的進度 */
  function cabinet(c, x, out) {
    c.fillStyle = 'rgba(5,16,12,0.5)'; c.beginPath(); c.ellipse(x + W / 2, GY + 2, W * 0.55, 7, 0, 0, 7); c.fill();
    const top = GY - H, g = c.createLinearGradient(x, 0, x + W, 0); g.addColorStop(0, '#a87444'); g.addColorStop(1, '#7a4e28');
    c.fillStyle = g; W5.rr(c, x, top, W, H, 5); c.fill(); c.strokeStyle = '#4a2d13'; c.lineWidth = 3; c.stroke();
    const sh = (H - 28) / 4;
    for (let r = 0; r < 4; r++) { c.fillStyle = '#3b2513'; c.fillRect(x + 10, top + 10 + r * (sh + 2), W - 20, sh - 6); }
    for (let r = 0; r < 4; r++) {
      const by = top + 10 + r * (sh + 2) + sh - 6, f = W5.ease(seg(out, r * 0.18, r * 0.18 + 0.46));
      if (f >= 1) continue;
      let bx = x + 13;
      for (let i = 0; i < 11; i++) {
        const w = 10 + W5.hash(r * 17 + i) * 5, h = (sh - 10) * (0.72 + 0.28 * W5.hash(r * 31 + i * 3));
        if (bx + w > x + W - 11) break;
        A(c, 1 - f, () => { c.fillStyle = BC[(r * 3 + i * 2) % 7]; W5.rr(c, bx + f * 60, by - h - f * 110, w, h, 2); c.fill(); c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(bx + 2 + f * 60, by - h * 0.75 - f * 110, w - 4, 3); });
        bx += w + 1.5;
      }
    }
  }
  /* 書櫃上的兩個力：推力畫在櫃頂上方、摩擦力畫在地面下 */
  function forces(c, x, F, f, o) {
    o = o || {};
    N2.force(c, x + 10, GY - H - 26, F * K, C.F, F > 4 ? L('推力 ', 'Push ') + Math.round(F) + ' N' : '', { lx: x + 80, ly: -30 });
    N2.force(c, x + W - 10, GY + 34, -f * K, C.f, f > 4 ? L('摩擦力 ', 'Friction ') + Math.round(f) + ' N' : '', { lx: x + W + 4, ly: 0, align: 'left' });
  }
  /* 右側：摩擦力與「最多能有多少」的量表（2 px＝1 N，滿格 150 N） */
  function gauge(c, y, lim, f, m, a) {
    T(c, a, L('書櫃 ', 'Mass ') + m + ' kg', GX, y - 74, C.m, 28, 'left');
    T(c, a, L('靜摩擦力上限 ', 'Static limit ') + Math.round(lim) + ' N', GX, y - 34, C.f, 24, 'left');
    A(c, a, () => {
      c.fillStyle = 'rgba(247,154,192,0.16)'; W5.rr(c, GX, y - 14, lim * 1.9, 32, 6); c.fill(); c.strokeStyle = C.f; c.lineWidth = 3; c.stroke();
      if (f > 1) { c.fillStyle = C.f; W5.rr(c, GX + 4, y - 10, Math.max(4, f * 1.9 - 8), 24, 4); c.fill(); }
    });
  }

  /* ── March（N2M 程式手繪）：face＝書櫃左側面 x，d＝走過 px，k 用力 0..1，u 給發抖用 ── */
  const MS = 0.95, ss = k => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  function lean(face, d, k, u) {
    const D = d / MS, f = face / MS, g = N2M.gait(D, { S: 167, beta: 0.62, reach: 34, phase: 0.6, lift: 9, push: 0.5 }), b = f - D - 100, q = k * (Math.sin(u * 27) * 0.9 + Math.sin(u * 41) * 0.5);
    g.n.x += b; g.f.x += b;
    return {
      x: 0, y: GY, sc: MS, hip: [f - 100 - 2 * k + q * 0.6, -98 + 3 * k + q * 0.4 + 1.5 * Math.cos(D / 167 * 4 * Math.PI)], lean: 0.38 + 0.36 * k + q * 0.006, curve: 0.1 + 0.08 * k, head: 0.04 + 0.16 * k + q * 0.01,
      footN: g.n, footF: g.f, shN: [0, 5], shF: [0, 2], handN: { x: f - 1.5, y: -140, type: 'palm', a: 0 }, handF: { x: f - 1.5, y: -157, type: 'palm', a: 0 },
      face: k > 0.25 ? 'effort' : 'calm', sweat: ss((k - 0.6) / 0.4), blink: 0
    };
  }

  function step1(c, s) {
    const u = s.u, F = 100 * W5.ease(seg(u, 1, 3));
    P(c, 1, L('March 用力推裝滿書的書櫃', 'March pushes a bookcase full of books'), 480, 40, C.white, 24);
    N2.ground(c, GY); cabinet(c, X0, 0); N2M.draw(c, lean(X0, 0, F / 100, u)); forces(c, X0, F, F);
    gauge(c, 230, 150, F, 60, fin(u, 0.4));
    T(c, fin(u, 3.4), L('100 N 還沒到上限', '100 N is under the limit'), GX, 282, C.white, 24, 'left');
    N2.cap(c, fin(u, 4.4), L('推 100 N，地面就給 100 N 的摩擦力', 'Push 100 N: the floor gives 100 N of friction'));
  }

  function step2(c, s) {
    const u = s.u;
    P(c, 1, L('把兩個力合起來看', 'Add the two forces'), 480, 40, C.white, 24);
    N2.ground(c, GY); cabinet(c, X0, 0); N2M.draw(c, lean(X0, 0, 1, u)); forces(c, X0, 100, 100);
    T(c, fin(u, 0.6), L('合力', 'Net force'), GX, 150, C.net, 28, 'left');
    T(c, fin(u, 0.9), '100 − 100 ＝ 0', GX, 194, C.net, 32, 'left');
    T(c, fin(u, 2.2), L('加速度', 'Acceleration'), GX, 262, C.a, 28, 'left');
    T(c, fin(u, 2.5), '0 ÷ 60 ＝ 0', GX, 306, C.a, 32, 'left');
    N2.cap(c, fin(u, 4), L('有推力，但合力是 0，所以不動', 'There is a push, but net force is 0: no motion'));
  }

  /* 第 3 步：鬆手、站直，兩腳各退一步站好（離開書櫃，看書被拿走） */
  function stop(u) {
    const p0 = lean(X0, 0, 1 - ss(u / 0.35), u), X = 116, q = N2M.stand(X, u), k = ss((u - 0.25) / 1.1), p = N2M.mix(p0, q, k);
    const w1 = Math.max(0, Math.min(1, (u - 0.45) / 0.6)), w2 = Math.max(0, Math.min(1, (u - 1.05) / 0.55));
    p.y = GY; p.sc = MS;
    p.footF = { x: p0.footF.x + (X + 6 - p0.footF.x) * ss(w1), a: 0.25 * Math.sin(Math.PI * w1), lift: 7 * Math.sin(Math.PI * w1) };
    p.footN = { x: p0.footN.x + (X - 5 - p0.footN.x) * ss(w2), a: p0.footN.a * (1 - ss(w2 * 1.3)), lift: 7 * Math.sin(Math.PI * w2) };
    if (u > 0.32) p.handN.type = p.handF.type = 'relax'; else { p.handN.a = p.handF.a = 0; }
    p.face = u < 0.3 ? 'effort' : 'calm'; p.blink = u < 1.5 ? 0 : N2M.blink(u); p.gaze = [0.5 * k, -0.35 * k]; p.sweat = 1 - ss((u - 0.8) / 1.5);
    return p;
  }

  function step3(c, s) {
    const u = s.u, q = seg(u, 0.8, 3.6), e = W5.ease(seg(u, 1, 3.4)), done = e >= 1;
    P(c, 1, L('先停手，把書拿走', 'Stop pushing and take the books out'), 480, 40, C.white, 24);
    N2.ground(c, GY); cabinet(c, X0, q); N2M.draw(c, stop(u));
    T(c, fin(u, 1.2), L('原本上限 150 N', 'Limit was 150 N'), GX, 330, C.dim, 22, 'left');
    A(c, fin(u, 1.2), () => { c.save(); c.setLineDash([7, 6]); c.strokeStyle = C.f; c.globalAlpha *= 0.6; c.lineWidth = 2; W5.rr(c, GX, 216, 285, 32, 6); c.stroke(); c.restore(); });
    gauge(c, 230, 150 - 100 * e, 0, Math.round(60 - 40 * e), 1);
    T(c, done ? fin(u, 3.5) : 0, L('只剩 50 N', 'Now only 50 N'), GX, 288, C.f, 26, 'left');
    N2.cap(c, fin(u, 4.4), L('書櫃變輕，壓地面的力變小，摩擦力上限也變小', 'Lighter case presses less: the friction limit drops'));
  }

  function step4(c, s) {
    const u = s.u, F = u < 1.6 ? 50 * seg(u, 0.7, 1.6) : 50 + 50 * seg(u, 1.6, 1.8), mv = u >= 1.7, f = mv ? 40 : Math.min(F, 50);
    const t = Math.min(1.2, Math.max(0, (u - 1.7) * 0.5)), d = 1.5 * t * t * 110, x = 190 + d;
    P(c, 1, L('一樣推 100 N', 'Push with the same 100 N'), 480, 40, C.white, 24);
    N2.ground(c, GY, { tick: 110 });
    cabinet(c, x, 1); N2M.draw(c, lean(x, d, Math.min(1, F / 100) * (1 - 0.35 * ss((u - 1.9) / 1.2)), mv ? 0 : u)); forces(c, x, F, f);
    if (mv) { const v = 3 * t; N2.vel(c, x + W + 8, GY - 110, v * 12); }
    const X = 690;
    T(c, fin(u, 0.4), L('書櫃 20 kg', 'Mass 20 kg'), X, 104, C.m, 26, 'left');
    T(c, fin(u, 2), L('超過上限 50 N', 'Over the 50 N limit'), X, 146, C.f, 24, 'left');
    T(c, fin(u, 2.4), L('滑動時 40 N', 'Sliding: 40 N'), X, 182, C.f, 24, 'left');
    T(c, fin(u, 3.4), L('合力', 'Net force'), X, 234, C.net, 26, 'left'); T(c, fin(u, 3.4), '100 − 40 ＝ 60 N', X, 272, C.net, 28, 'left');
    T(c, fin(u, 4.4), L('加速度', 'Acceleration'), X, 322, C.a, 26, 'left'); T(c, fin(u, 4.4), '60 ÷ 20 ＝ 3 m/s²', X, 360, C.a, 28, 'left');
    N2.cap(c, fin(u, 5.6), L('F＝ma 的 F 是合力，不是只看推力', 'F in F = ma is net force, not just the push'));
  }

  W5.register('n2cab', { canvas: 'cvs-n2cab', steps: [7, 6.5, 7.5, 8.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
