/* newton_3 ｜ n3foot 拔河的勝負在腳下（4 步）：甲兩人拖鞋、乙兩人釘鞋，每人 50 kg，取 g＝10
   每隊壓地 2×50×10＝1000 N；甲上限 0.3×1000＝300 N、乙上限 0.9×1000＝900 N；繩張力最多 300 N。
   力的比例尺 0.3 px/N（300 N → 90 px），全程不變。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, A, fin, seg, ease } = N3;
  const GY = 404, H = 262, SC = 0.3, A1 = 262, A2 = 116, B1 = 698, B2 = 844;

  function shoes(c, foot, team) {
    foot.forEach(x => {
      if (team === 'a') { c.fillStyle = '#f0c14a'; W5.rr(c, x - 25, GY - 4, 50, 7, 3); c.fill(); c.strokeStyle = '#7a5710'; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = '#ef6a5a'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 8, GY - 4); c.quadraticCurveTo(x + 2, GY - 25, x + 14, GY - 4); c.stroke(); }
      else { c.fillStyle = '#e9eef0'; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(x + i * 10 - 4, GY - 2); c.lineTo(x + i * 10 + 4, GY - 2); c.lineTo(x + i * 10, GY + 11); c.closePath(); c.fill(); } c.fillStyle = '#c4452f'; W5.rr(c, x - 26, GY - 7, 52, 6, 3); c.fill(); }
    });
  }
  function field(c, pan) {
    pan = pan || 0; N3.outdoor(c, 386, { top: '#9a7a52', bot: '#5b4327', shift: -pan });
    c.fillStyle = 'rgba(60,40,18,0.35)'; for (let i = 0; i < 70; i++) { c.beginPath(); c.ellipse((960 * N3.hash(i) - pan * 0.84 + 960) % 960, 398 + 135 * N3.hash(i + 90), 3 + 4 * N3.hash(i + 40), 1.6, 0, 0, 7); c.fill(); }
    if (!pan) mid(c, 480);
  }
  function mid(c, x) { c.save(); c.globalAlpha = 0.85; c.strokeStyle = C.white; c.lineWidth = 5; c.beginPath(); c.moveTo(x, 388); c.lineTo(x, 452); c.stroke(); c.restore(); }
  /* 兩隊＋繩子；sh＝整條往右移 px；sa＝甲腳下打滑抖動 */
  function teams(c, sh, k, sa) {
    const wk = sa ? Math.sin(sa * 9) : 0;
    const js = sa ? 3 * Math.sin(sa * 40) : 0, res = {};
    [A2, A1].forEach(x => N3.shadow(c, x + sh + 12, GY + 6, 76)); [B2, B1].forEach(x => N3.shadow(c, x + sh - 12, GY + 8, 76));
    const ry = GY - 272 * H / 536;
    N3.rope(c, A2 + sh - 20, ry, B2 + sh + 20, ry, { th: 7 });
    [A2, A1].forEach(x => { const m = N3.tug(c, x + sh, GY - 2, H, { rot: 0, lean: 0.05 * k + js * 0.004 }); shoes(c, m.foot, 'a'); res.a = m; });
    [B2, B1].forEach((x, i) => { const w = i ? wk : -wk, m = N3.tug(c, x + sh, GY - 2 - (sa ? 5 * Math.max(0, w) : 0), H, { flip: true, lean: 0.05 * k + 0.035 * w }); shoes(c, m.foot, 'b'); res.b = m; });
    /* 紅布條 */
    c.fillStyle = '#e8432f'; c.strokeStyle = '#7d1710'; c.lineWidth = 2; c.beginPath(); c.moveTo(480 + sh - 9, ry - 6); c.lineTo(480 + sh + 9, ry - 6); c.lineTo(480 + sh + 13, ry + 46); c.lineTo(480 + sh, ry + 36); c.lineTo(480 + sh - 13, ry + 46); c.closePath(); c.fill(); c.stroke();
    res.ry = ry; return res;
  }
  const flag = (c, sh, a) => { P(c, a, L('甲隊：拖鞋', 'Team A: flip-flops'), 190 + sh, 98, C.me, 24); P(c, a, L('乙隊：釘鞋', 'Team B: spikes'), 770 + Math.min(sh, 30), 98, C.it, 24); };
  const pull = (c, r, sh, N, a) => { N3.force(c, r.a.hx - 26, r.ry - 34, N * SC, 0, C.me, { a }); N3.force(c, r.b.hx + 26, r.ry - 34, -N * SC, 0, C.it, { a }); };
  /* 摩擦力：畫在鞋底，兩人各一半、合起來一隊一支畫在前排前腳 */
  const fric = (c, sh, N, NB, a) => { N3.force(c, A1 + sh + 60, GY + 22, -N * SC, 0, C.f, { a }); N3.force(c, B1 + sh - 60, GY + 22, NB * SC, 0, C.f, { a }); };

  function step1(c, s) {
    const u = s.u, k = ease((u - 0.6) / 1.4), N = 300 * k; field(c); const r = teams(c, 0, k, 0); flag(c, 0, 1);
    pull(c, r, 0, N, fin(u, 0.8));
    P(c, fin(u, 1.8), L('受力者：甲隊', 'Acts on: A'), 384, r.ry - 74, C.me, 24); P(c, fin(u, 1.8), L('受力者：乙隊', 'Acts on: B'), 576, r.ry - 74, C.it, 24);
    P(c, fin(u, 2.4), L('都是 300 N', 'both 300 N'), 480, r.ry + 78, C.white, 24);
    N3.title(c, 1, L('每隊兩人，每人 50 kg，兩隊一樣重', 'Two people per team, 50 kg each: same weight'));
    N3.cap(c, fin(u, 3.4), L('繩子拉兩隊一樣大，那誰會贏？', 'The rope pulls both teams equally. So who wins?'));
  }
  function step2(c, s) {
    const u = s.u, a = fin(u, 0.6); field(c); const r = teams(c, 0, 1, 0); flag(c, 0, 1); pull(c, r, 0, 300, 0.55);
    fric(c, 0, 300, 300, a);
    P(c, a, L('地面推甲的鞋', 'Ground on A\'s shoes'), A1 - 20, GY + 58, C.f, 24); P(c, a, L('地面推乙的鞋', 'Ground on B\'s shoes'), B1 + 20, GY + 58, C.f, 24);
    N3.title(c, 1, L('站得住，靠的是地面給鞋底的摩擦力', 'What holds you: friction from the ground on your shoes'));
    N3.cap(c, fin(u, 2.6), L('繩子往中間拉，腳下的摩擦力往後撐住', 'The rope pulls inward, friction holds you back'), C.f);
  }
  /* 上限長條：1000 N 內同一把尺（0.3 px/N） */
  function bar(c, x, y, max, now, name, calc, col, a, over) {
    A(c, a, () => {
      c.fillStyle = 'rgba(11,26,21,0.88)'; W5.rr(c, x - 18, y - 58, 424, 118, 14); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke();
      T(c, 1, name, x, y - 36, col, 24, 'left'); T(c, 1, calc, x, y + 40, C.white, 22, 'left');
      c.fillStyle = 'rgba(246,243,234,0.14)'; W5.rr(c, x, y - 14, 900 * 0.4, 28, 5); c.fill();
      c.fillStyle = W5.rgba(C.f, 0.95); W5.rr(c, x, y - 14, Math.max(4, now * 0.4), 28, 5); c.fill();
      N3.line(c, [[x + max * 0.4, y - 22], [x + max * 0.4, y + 22]], over ? '#ff6b5e' : C.white, 4);
    });
  }
  function step3(c, s) {
    const u = s.u, k = ease((u - 2.6) / 2), N = 300 * k; field(c, 0.001);
    c.save(); c.translate(0, 36); const r = teams(c, 0, k, 0); pull(c, r, 0, N, 1); fric(c, 0, N, N, 1); c.restore();
    bar(c, 48, 122, 300, N, L('甲（拖鞋）上限 300 N', 'A (flip-flops) limit 300 N'), '0.3 × 1000 = 300 N', C.me, fin(u, 0.4), k >= 1);
    bar(c, 524, 122, 900, N, L('乙（釘鞋）上限 900 N', 'B (spikes) limit 900 N'), '0.9 × 1000 = 900 N', C.it, fin(u, 1.2), false);
    P(c, fin(u, 2.4), L('粉紅＝現在用掉的摩擦力：', 'Pink = friction in use: ') + Math.round(N / 10) * 10 + ' N', 480, 222, C.f, 24);
    N3.title(c, 1, L('摩擦力有上限（一隊壓地 1000 N，取 g = 10）', 'Friction has a limit (1000 N per team, g = 10)'));
    N3.cap(c, fin(u, 4.8), L('拉到 300 N，甲已經到頂，乙還有 600 N 沒用', 'At 300 N team A is maxed out; B has 600 N to spare'));
  }
  function step4(c, s) {
    const u = s.u, t = Math.max(0, u - 1), M = 184, sh = Math.min(M, 0.5 * 16 * t * t), mv = t > 0 && sh < M, cam = sh / 2 + 0.001; field(c, cam);
    c.save(); c.translate(480, GY); c.scale(0.84, 0.84); c.translate(-480 - cam, -GY); mid(c, 480);
    if (sh > 4) [A1 + 60, A1 - 40].forEach(x => N3.line(c, [[x, GY + 12], [x + sh, GY + 12]], 'rgba(60,38,14,0.7)', 6));
    teams(c, sh, 1, mv ? u : 0);
    if (mv) for (let i = 0; i < 12; i++) { const q = (t * 1.6 + i / 12) % 1; c.fillStyle = 'rgba(236,214,172,' + 0.75 * (1 - q) + ')'; c.beginPath(); c.arc(A1 + sh + 46 - (i % 3) * 78 - q * 40, GY + 2 - q * 30, 5 + 13 * q, 0, 7); c.fill(); }
    c.restore();
    P(c, 1, L('甲隊：拖鞋', 'Team A: flip-flops'), 200, 98, C.me, 24); P(c, 1, L('乙隊：釘鞋', 'Team B: spikes'), 760, 98, C.it, 24);
    P(c, fin(u, 1.6), L('甲的鞋滑動了！', 'A\'s shoes slip!'), 220, GY + 50, C.ext, 24);
    P(c, fin(u, 1.6), L('乙抓得住，往後退著拉', 'B grips and backs away'), 740, GY + 50, C.g, 24);
    P(c, fin(u, 5), L('甲過中線，乙贏！', 'A crosses the line: B wins!'), 480, 156, C.white, 24);
    N3.title(c, 1, L('再用力一點，超過甲的上限……', 'Pull a little more, past A\'s limit...'));
    N3.cap(c, fin(u, 5.4), L('贏在腳下抓得住，不是贏在繩子拉得比較大', 'You win by grip underfoot, not by a bigger rope pull'));
  }
  W5.register('n3foot', { canvas: 'cvs-n3foot', steps: [7, 6.5, 8.5, 8], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
