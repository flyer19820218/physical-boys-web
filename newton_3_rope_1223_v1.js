/* newton_3 ｜ n3rope 繩子兩端拉力（4 步）：1 兩人拉一條繩　2 左右彈簧秤讀數一樣　3 一人更用力，兩邊一起變大　4 拉力永遠相等
   繩子與彈簧秤的質量不計；兩人腳都沒滑動。力的比例尺 0.55 px/N，左右兩支永遠同長；彈簧伸長正比於讀數。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, A, fin, seg, ease, lerp } = N3;
  const GY = 436, H = 312, XL = 168, XR = 792, SC = 0.55;

  /* 橫放彈簧秤：hook＝掛鉤尖端 x（朝中間），dir＝秤身往哪邊延伸；N＝讀數。回傳秤身外端 x */
  function gauge(c, hook, y, dir, N) {
    const ext = N * 0.13, W = 132;
    c.save(); c.translate(hook, y); c.scale(dir, 1);
    /* 拉桿與掛鉤 */
    c.strokeStyle = '#dfe7eb'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(14, 0); c.lineTo(24 + ext, 0); c.stroke();
    c.lineWidth = 5; c.beginPath(); c.arc(6, 0, 8, -0.4, Math.PI * 1.35); c.stroke();
    const bx = 24 + ext, g = c.createLinearGradient(0, -21, 0, 21); g.addColorStop(0, '#fff6dc'); g.addColorStop(0.5, '#ecd9a6'); g.addColorStop(1, '#b89a5c');
    c.fillStyle = g; W5.rr(c, bx, -21, W, 42, 9); c.fill(); c.strokeStyle = '#5d4a20'; c.lineWidth = 2.5; c.stroke();
    /* 槽、彈簧、刻度 */
    c.fillStyle = '#2b3b42'; W5.rr(c, bx + 10, -9, W - 20, 18, 5); c.fill();
    const end = bx + W - 12; c.strokeStyle = '#b9c7ce'; c.lineWidth = 2.4; c.beginPath();
    const p0 = bx + 20 + (40 - ext); for (let i = 0; i <= 44; i++) { const q = i / 44, x = lerp(p0, end, q), yy = (i === 0 || i === 44) ? 0 : (i % 2 ? -6 : 6); i ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke();
    c.strokeStyle = '#4a3a18'; c.lineWidth = 2; for (let i = 0; i <= 6; i++) { const x = bx + 60 - i * 6.5; c.beginPath(); c.moveTo(x, -18); c.lineTo(x, i % 2 ? -14 : -11); c.stroke(); }
    c.fillStyle = '#e8432f'; c.fillRect(p0 - 2.5, -17, 5, 29);
    c.strokeStyle = '#8d9ba3'; c.lineWidth = 4; c.beginPath(); c.arc(bx + W + 7, 0, 7, 0, 7); c.stroke();
    c.restore(); return hook + dir * (bx + W + 13);
  }
  function rig(c, N, o) {
    o = o || {}; N3.outdoor(c, 420, { top: '#6f8f55', bot: '#35502d' });
    [XL + 20, XR - 20].forEach(x => N3.shadow(c, x, GY + 2, 92));
    const jl = o.jig || 0, l = N3.tug(c, XL - jl, GY, H, { lean: o.lean || 0 }), r = N3.tug(c, XR, GY, H, { flip: true, lean: o.leanR || 0 });
    const y = l.hy, y2 = r.hy, gl = gauge(c, 474, (y + y2) / 2, -1, N), gr = gauge(c, 486, (y + y2) / 2, 1, N), ym = (y + y2) / 2;
    N3.rope(c, l.hx - 8, y, gl, ym, { th: 7, sag: o.sag || 0 }); N3.rope(c, gr, ym, r.hx + 8, y2, { th: 7, sag: o.sag || 0 });
    if (o.read) { P(c, o.read, N + ' N', 474 - 92, ym + 56, C.white, 28); P(c, o.read, N + ' N', 486 + 92, ym + 56, C.white, 28); }
    if (o.force) { N3.force(c, l.hx - 32, y - 33, N * SC, 0, C.me, { a: o.force }); N3.force(c, r.hx + 32, y2 - 33, -N * SC, 0, C.it, { a: o.force }); }
    return { l, r, ym };
  }
  const who = (c, a, r) => { P(c, a, L('受力者：左邊的人', 'Acts on: left'), 340, r.ym - 90, C.me, 24); P(c, a, L('受力者：右邊的人', 'Acts on: right'), 620, r.ym - 90, C.it, 24); };

  function step1(c, s) {
    const u = s.u, q = ease((u - 0.8) / 1.4), N = Math.round(10 * q) * 10; rig(c, N, { sag: 10 * (1 - q), lean: 0.05 * q, leanR: 0.05 * q });
    N3.title(c, 1, L('兩人拉同一條繩，中間串兩個彈簧秤', 'Two people pull one rope with two spring scales in it'));
    P(c, fin(u, 2.6), L('左邊的秤', 'Left scale'), 382, 220, C.white, 24); P(c, fin(u, 2.6), L('右邊的秤', 'Right scale'), 578, 220, C.white, 24);
    N3.cap(c, fin(u, 3.6), L('猜猜看：哪一個秤的讀數比較大？', 'Guess: which scale reads more?'));
  }
  function step2(c, s) {
    const u = s.u, r = rig(c, 100, { lean: 0.05, leanR: 0.05, read: fin(u, 0.4), force: fin(u, 1.6) });
    who(c, fin(u, 2), r); N3.title(c, 1, L('看讀數：左邊 100 N，右邊也是 100 N', 'Read them: left 100 N, right 100 N too'));
    N3.cap(c, fin(u, 3.2), L('兩個秤讀數一樣，繩子對兩人拉得一樣大', 'Same readings: the rope pulls both people equally'));
  }
  function step3(c, s) {
    const u = s.u, q = ease((u - 1.2) / 2.4), N = 100 + Math.round(10 * q) * 10, r = rig(c, N, { lean: 0.05 + 0.1 * q, leanR: 0.05 + 0.04 * q, jig: q > 0 && q < 1 ? 2 * Math.sin(u * 26) : 0, read: 1, force: 1 });
    P(c, fin(u, 0.4), L('更用力拉！', 'Pull harder!'), 150, 92, C.ext, 26);
    P(c, fin(u, 4), L('撐住沒滑動', 'Holds, no slip'), 810, 92, C.white, 24);
    N3.title(c, 1, L('左邊的人更用力，右邊沒有主動加力', 'Only the left person tries harder'));
    P(c, fin(u, 4.2), L('兩邊一起變大', 'Both go up together'), 480, r.ym - 100, C.it, 24);
    N3.cap(c, fin(u, 5), L('不會只有一邊變大，兩個讀數一起到 200 N', 'Never just one side: both readings reach 200 N'));
  }
  function step4(c, s) {
    const u = s.u, w = 0.5 - 0.5 * Math.cos(u * 1.35), N = 60 + Math.round(16 * w) * 10, r = rig(c, N, { lean: 0.03 + 0.11 * w, leanR: 0.03 + 0.09 * w, read: 1, force: 1 });
    who(c, 1, r); N3.title(c, 1, L('不管怎麼拉，兩支箭頭一直一樣長', 'However they pull, the two arrows stay equal'));
    N3.cap(c, fin(u, 2.6), L('同一條輕繩，對兩個人的拉力永遠相等', 'One light rope always pulls both people equally'));
  }
  W5.register('n3rope', { canvas: 'cvs-n3rope', steps: [6.5, 7, 8.5, 8], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
