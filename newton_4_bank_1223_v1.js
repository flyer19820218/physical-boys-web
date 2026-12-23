/* newton_4 ｜ n4bank 斜斜的匝道（5 步，從車尾看的橫剖面）：1 平路轉彎　2 路面傾斜　3 支撐力　4 拆成兩份　5 指向圓心
   彎道圓心在左邊。向量嚴格：N 垂直路面、N cosθ＝mg、水平分量＝mg tanθ；W＝mg 的長度整支不變。θ＝26° 是誇張的示意角度。
   第 1 步平路靠摩擦力；第 2 步起不計摩擦。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, seg, ease, tan, inw, pos, TAU, D } = N4;
  const TH = 26 * D, MG = 124, PX = 560, PY = 372, CW = 176;      /* 輪子接觸路面的中點 */
  const nor = th => [-Math.sin(th), -Math.cos(th)], up = th => [Math.cos(th), -Math.sin(th)];

  function scene(c, th) {
    N4.outdoor(c, 330, { top: '#54803f', bot: '#2b4727' });
    const t = up(th), a = [PX - t[0] * 210, PY - t[1] * 210], b = [PX + t[0] * 210, PY + t[1] * 210];
    /* 路基 */
    const g = c.createLinearGradient(0, 260, 0, 540); g.addColorStop(0, '#8d7350'); g.addColorStop(1, '#5a452c'); c.fillStyle = g; c.beginPath(); c.moveTo(a[0] - 40, 470); c.lineTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(Math.min(960, b[0] + 70), 470); c.lineTo(Math.min(960, b[0] + 70), 540); c.lineTo(a[0] - 40, 540); c.closePath(); c.fill();
    c.fillStyle = '#3c6330'; c.fillRect(0, 466, 960, 74);
    c.save(); c.translate(PX, PY); c.rotate(-th); c.fillStyle = '#454f56'; c.fillRect(-212, 0, 424, 24); c.fillStyle = '#6d7880'; c.fillRect(-212, 0, 424, 5); c.fillStyle = '#f3ead3'; c.fillRect(-196, 0, 22, 5); c.fillRect(174, 0, 22, 5);
    c.fillStyle = '#c9d3d8'; c.fillRect(200, -44, 7, 44); W5.rr(c, 194, -50, 18, 20, 4); c.fill(); c.restore();
    /* 圓心在左邊 */
  }
  function centre(c, a) { A(c, a, () => { N4.vel(c, 188, 226, -112, 0, C.white, { w: 6 }); }); P(c, a, L('彎道圓心在左邊', 'bend centre: this way'), 24, 182, C.white, 22, 'left'); }
  const mid = th => { const n = nor(th); return [PX + n[0] * 66, PY + n[1] * 66]; };   /* 車的重心 */
  const Wt = (c, th, a) => { const m = mid(th); N4.force(c, m[0], m[1], 0, MG, C.w, { a }); };

  function step1(c, s) {
    const u = s.u; scene(c, 0); centre(c, 1); N4.shadow(c, PX, PY + 3, 92); N4.carRear(c, PX, PY, 0, CW);
    const f = MG * Math.tan(TH), a = fin(u, 1.6); [-1, 1].forEach(k => N4.force(c, PX + k * 58, PY - 4, -f * 0.75, 0, C.fr, { a, w: 9 }));
    P(c, a, L('輪胎的摩擦力', 'tyre friction'), 420, 416, C.fr, 24, 'right');
    const r = fin(u, 3.4); A(c, r, () => { for (let i = 0; i < 60; i++) { const x = 960 * N4.hash(i) + 30 * ((u * 1.4 + N4.hash(i + 9)) % 1), y = ((u * 1.4 + N4.hash(i + 9)) % 1) * 460; N4.line(c, [[x, y], [x - 5, y + 20]], 'rgba(200,230,255,0.45)', 2); } c.fillStyle = 'rgba(140,200,235,0.45)'; c.beginPath(); c.ellipse(PX, PY + 4, 190, 5, 0, 0, TAU); c.fill(); });
    P(c, r, L('下雨路滑，摩擦力可能不夠', 'Wet road: maybe too little'), 760, 120, C.fr, 24);
    N4.title(c, 1, L('從車子後面看：在平路上左轉', 'Seen from behind: turning left on a flat road'));
    N4.cap(c, fin(u, 4.4), L('平路上，只能靠摩擦力讓車子轉彎', 'On a flat road only friction can turn the car'));
  }
  function step2(c, s) {
    const u = s.u, th = TH * ease((u - 0.8) / 2); scene(c, th); centre(c, 1); N4.carRear(c, PX, PY, th, CW);
    const a = fin(u, 3), t = up(TH); A(c, a, () => { const x = PX - t[0] * 205, y = PY - t[1] * 205; N4.line(c, [[x, y], [x + 270, y]], C.white, 2.5, [8, 7]); c.strokeStyle = C.white; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 90, -TH, 0); c.stroke(); });
    P(c, a, L('內側低', 'inner: low'), 300, 396, C.white, 24); P(c, a, L('外側高', 'outer: high'), 836, 178, C.white, 24);
    T(c, a, L('（傾斜角度畫得比較誇張）', '(tilt exaggerated)'), 24, 448, C.white, 22, 'left');
    N4.title(c, 1, L('把路面外側墊高，變成斜斜的', 'Raise the outer edge so the road tilts'));
    N4.cap(c, fin(u, 4), L('匝道的外側比較高，車子跟著斜', 'The outer edge is higher, so the car tilts too'));
  }
  const N = MG / Math.cos(TH), H = MG * Math.tan(TH);
  const Nn = (c, a, k) => { const m = mid(TH), n = nor(TH); N4.force(c, m[0], m[1], n[0] * N, n[1] * N, C.n, { a, w: k }); };
  function step3(c, s) {
    const u = s.u, t = up(TH), n = nor(TH); scene(c, TH); centre(c, 1); N4.carRear(c, PX, PY, TH, CW);
    const a = fin(u, 0.6), b = fin(u, 1.8), m = mid(TH); Wt(c, TH, a); P(c, a, L('重力', 'gravity'), m[0] + 22, m[1] + 118, C.w, 24, 'left');
    A(c, b, () => { N4.line(c, [[PX, PY], m], C.n, 3, [7, 6]); N4.square(c, PX, PY, n, t, 20); }); Nn(c, b);
    P(c, b, L('路面的支撐力', 'support force'), m[0] + n[0] * N - 6, m[1] + n[1] * N - 34, C.n, 24);
    P(c, fin(u, 2.8), L('和路面垂直', '90° to the road'), 800, 150, C.white, 24);
    N4.title(c, 1, L('路面撐住車子（這裡先不算摩擦力）', 'The road holds the car up (friction left out)'));
    N4.cap(c, fin(u, 4), L('支撐力永遠垂直路面，路一斜，它也跟著斜', 'It is always at 90° to the road, so it tilts too'));
  }
  function parts(c, a) { const m = mid(TH), tip = [m[0] - H, m[1] - MG]; A(c, a, () => { N4.line(c, [tip, [m[0], m[1] - MG]], C.white, 2.5, [7, 6]); N4.line(c, [tip, [m[0] - H, m[1]]], C.white, 2.5, [7, 6]); }); return m; }
  function step4(c, s) {
    const u = s.u; scene(c, TH); centre(c, 1); N4.carRear(c, PX, PY, TH, CW); A(c, 0.6, () => Wt(c, TH, 1)); Nn(c, 1 - 0.45 * fin(u, 0.8));
    const a = fin(u, 0.8), b = fin(u, 1.4), d = fin(u, 2.6), m = parts(c, a); N4.force(c, m[0], m[1], 0, -MG, C.n, { a: b, w: 9 }); N4.force(c, m[0], m[1], -H, 0, C.net, { a: d, w: 9 });
    P(c, b, L('往上：撐住車重', 'up: holds the weight'), 640, 142, C.n, 24, 'left'); P(c, d, L('水平：往左', 'sideways: left'), 408, m[1] - 4, C.net, 24, 'right');
    P(c, fin(u, 3.4), L('和重力一樣長', 'as long as gravity'), 700, 192, C.white, 22, 'left');
    N4.title(c, 1, L('把斜斜的支撐力，拆成「往上」和「水平」', 'Split the tilted force: up and sideways'));
    N4.cap(c, fin(u, 4.4), L('一份撐住車子，另一份把車推向左邊', 'One part holds the car, the other pushes it left'));
  }
  function step5(c, s) {
    const u = s.u, m = mid(TH), g = fin(u, 1.2); scene(c, TH); N4.carRear(c, PX, PY, TH, CW);
    N4.force(c, m[0], m[1], 0, MG, C.w, { a: 1 - 0.7 * g }); N4.force(c, m[0], m[1], 0, -MG, C.n, { a: 1 - 0.7 * g, w: 9 }); N4.force(c, m[0], m[1], -H, 0, C.net, { w: 12 });
    P(c, g, L('上下互相抵消', 'up and down cancel'), 660, 142, C.white, 24, 'left');
    /* 俯視小圖 */
    const cx = 146, cy = 262, r = 80, th = -0.5 + 0.75 * u, p = pos(cx, cy, r, th), t = tan(th), i = inw(th);
    N4.panel(c, 18, 92, 256, 292); c.save(); c.lineWidth = 46; c.strokeStyle = '#5a666e'; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.stroke(); c.restore(); N4.ring(c, cx, cy, r, 'rgba(255,244,200,0.7)', [12, 10], 2.5);
    N4.dot(c, cx, cy, C.white, 6); N4.carTop(c, p[0], p[1], t[0], t[1], 52); N4.force(c, p[0], p[1], i[0] * H * 0.62, i[1] * H * 0.62, C.net, { w: 8 });
    T(c, 1, L('從上面看', 'seen from above'), cx, 118, C.white, 22); T(c, 1, L('圓心', 'centre'), cx, cy + 26, C.white, 22);
    P(c, fin(u, 2.2), L('指向圓心', 'to the centre'), m[0] - H - 10, m[1], C.net, 22, 'right');
    N4.title(c, 1, L('剩下的這一份，正好指向彎道圓心', 'What is left points to the centre of the bend'));
    N4.cap(c, fin(u, 3.4), L('路面傾斜，支撐力就能幫忙當向心力', 'On a tilted road the support force helps turn the car'));
  }
  W5.register('n4bank', { canvas: 'cvs-n4bank', steps: [7.5, 7, 7.5, 7.5, 8], draw(c, s) { [step1, step2, step3, step4, step5][s.n - 1](c, s); } });
})();
