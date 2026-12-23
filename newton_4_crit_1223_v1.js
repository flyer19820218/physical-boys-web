/* newton_4 ｜ n4crit 多快才夠？（4 步，側面看）：1 剛剛好　2 再快一點　3 太慢　4 換長繩
   k＝最高點速度²／(g r)：剛好 1、快 2、慢 0.36。長條高度：重力固定 100 px，需要的向心力＝100k px（嚴格比例）。
   甩動用能量守恆（下面快、上面慢）；太慢時水在 sinθ＝(2+k)/3 處離開桶底，之後是真的拋物線（和桶子同一個時間、同一個比例），落在瑪爾斯頭上。
   桶子本身一直由瑪爾斯帶著繞完圓（示意）。第 4 步兩圈都以各自的臨界速度等速轉，照真實時間播放。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, ease, pos, tan, TAU } = N4;
  const MX = 236, R = N4.RIG.R, RATE = 1.7, SW = { ok: N4.swing(1), fast: N4.swing(2), slow: N4.swing(0.36) };
  const [HX, HY] = N4.rigCentre(MX), TX = HX, TY = HY - R;

  function bars(c, k, a, push) {
    const x0 = 664, x1 = 816, y0 = 392, W = 74; A(c, a, () => {
      N4.panel(c, 572, 84, 366, 376); N4.line(c, [[600, y0], [912, y0]], C.white, 3);
      c.fillStyle = C.net; c.fillRect(x0 - W / 2, y0 - 100 * k, W, 100 * k); c.fillStyle = C.w; c.fillRect(x1 - W / 2, y0 - 100, W, 100);
      if (push) { c.fillStyle = C.n; c.fillRect(x1 - W / 2, y0 - 100 - push, W, push); }
      if (k > 0.99) N4.line(c, [[x0 - 44, y0 - 100 * k], [x1 + 44, y0 - 100 * k]], C.white, 2.5, [7, 6]);
    });
    T(c, a, L('在最高點比一比', 'At the top'), 755, 112, C.white, 24); T(c, a, L('轉彎需要的力', 'needed to turn'), x0 + 4, y0 + 34, C.net, 22); T(c, a, L('重力', 'gravity'), x1 + 16, y0 + 34, C.w, 22);
  }
  const hold = (s, sw, pre) => sw.ttop + sw.T - RATE * Math.max(0, s.d - pre - s.u);
  function vtop(c, k, a) { N4.vel(c, TX, TY, -92 * Math.sqrt(k), 0, C.v, { a, w: 8 }); }

  function step1(c, s) {
    const u = s.u, q = hold(s, SW.ok, 3.6), top = fin(u, s.d - 3.6, 0.4); N4.rig(c, MX, SW.ok.th(q)); vtop(c, 1, top); bars(c, 1, top);
    P(c, fin(u, s.d - 2.8), L('兩邊一樣高：剛剛好', 'Equal: just enough'), 755, 182, C.white, 24);
    P(c, fin(u, s.d - 2), L('繩長 1 公尺：約每秒 3.1 公尺', '1 m rope: about 3.1 m/s'), 755, 234, C.v, 22);
    N4.title(c, 1, L('在最高點，速度剛剛好', 'Just enough speed at the top')); N4.cap(c, fin(u, s.d - 1.8), L('重力全部用來轉彎，水剛好不會掉', 'All of gravity goes into turning; the water just stays'));
  }
  function step2(c, s) {
    const u = s.u, q = hold(s, SW.fast, 4.2), top = fin(u, s.d - 4.2, 0.4), b = fin(u, s.d - 3); N4.rig(c, MX, SW.fast.th(q)); vtop(c, 2, top); bars(c, 2, top, 100 * b);
    N4.force(c, TX, TY - 24, 0, 60, C.n, { a: b, w: 9 }); T(c, b, L('桶底推水', 'bucket push'), 816 - 6, 160, C.n, 22);
    N4.title(c, 1, L('甩得更快，需要的向心力更大', 'Swing faster: more force is needed')); N4.cap(c, fin(u, s.d - 2), L('重力不夠用，桶底再把水往下推，水更安全', 'Gravity is not enough, so the bucket pushes down too'));
  }
  const HIT = 1.34;
  function step3(c, s) {
    const u = s.u, sw = SW.slow, q = Math.min(sw.T, Math.max(0, u - 0.3) * RATE), off = q > sw.tl, d = Math.min(q, sw.tl + HIT); N4.rig(c, MX, sw.th(q), { fill: off ? 0 : 1 });
    if (off) {
      const pts = []; for (let i = 0; i <= 40; i++) { const f = N4.free(sw, sw.tl + (d - sw.tl) * i / 40); pts.push([HX + f.x * R, HY - f.y * R]); } N4.line(c, pts, '#9adcff', 3.5, [9, 8]);
      const f = N4.free(sw, d), x = HX + f.x * R, y = HY - f.y * R, h = (q - sw.tl - HIT) / RATE;
      if (h < 0) N4.splash(c, x, y, f.vx, -f.vy, 17, (d - sw.tl) / HIT);
      else for (let i = 0; i < 46; i++) { const an = Math.PI * (0.05 + 0.9 * N4.hash(i)), v = 60 + 130 * N4.hash(i + 50), px = x - 22 + v * Math.cos(an) * h, py = y + 6 - v * Math.sin(an) * h + 260 * h * h; if (py < 474) { c.fillStyle = i % 3 ? '#6cc4f7' : '#dff4ff'; c.beginPath(); c.arc(px, py, 2.5 + 4 * N4.hash(i + 9), 0, TAU); c.fill(); } }
    }
    const t3 = 0.3 + (sw.tl + HIT) / RATE; bars(c, 0.36, fin(u, t3 + 0.2, 0.4));
    P(c, fin(u, t3 + 1), L('重力太多了！', 'too much gravity!'), 755, 210, C.w, 26); P(c, fin(u, t3 + 0.6), L('水的路線：拋物線', 'the water: a parabola'), 24, 88, '#9adcff', 22, 'left');
    N4.title(c, 1, L('甩得太慢，會發生什麼事？', 'What if you swing too slowly?')); N4.cap(c, fin(u, t3 + 2), L('水離開圓軌道往下掉，淋在頭上', 'The water leaves the circle and lands on his head'));
  }
  function step4(c, s) {
    const u = s.u, G = 9.8, M = 78, a = fin(u, 1.6), b = fin(u, 3.4); N4.outdoor(c, 446);
    [{ x: 130, r: 1, zh: '短繩 1 公尺', en: '1 m rope', v: 3.1, f: 0.5 }, { x: 540, r: 2, zh: '長繩 2 公尺', en: '2 m rope', v: 4.4, f: 0.35 }].forEach((o, i) => {
      const cy = 258, r = o.r * M, w = Math.sqrt(G / o.r), th = -Math.PI / 2 + w * u, p = pos(o.x, cy, r, th), t = tan(th), k = pos(o.x, cy, r - N4.bucketHook * 0.5, th);
      N4.line(c, [[o.x, cy], [o.x, 447]], '#5b4630', 12); N4.line(c, [[o.x, cy], [o.x, 447]], '#a97c49', 7);
      N4.ring(c, o.x, cy, r, 'rgba(255,255,255,0.55)'); N4.string(c, o.x, cy, k[0], k[1]); N4.peg(c, o.x, cy, 9); N4.bucket(c, p[0], p[1], th, 0.5, 1); N4.vel(c, p[0], p[1], t[0] * 20 * w * o.r, t[1] * 20 * w * o.r, C.v);
      P(c, 1, L(o.zh, o.en), i ? 736 : 24, i ? 112 : 112, C.t, 24, 'left');
      P(c, a, L('每秒 ' + o.v + ' 公尺', o.v + ' m/s'), i ? 736 : 148, i ? 202 : 410, C.v, 24, 'left'); P(c, b, L('每秒約 ' + o.f + ' 圈', o.f + ' turns/s'), i ? 736 : 148, i ? 252 : 458, C.white, 24, 'left');
    });
    N4.title(c, 1, L('兩邊都用「剛剛好」的速度轉（真實快慢）', 'Both at the just-enough speed (real time)'));
    N4.cap(c, fin(u, 5), L('繩子越長，速度要越大，每秒圈數反而少', 'A longer rope: more speed, but fewer turns per second'));
  }
  W5.register('n4crit', { canvas: 'cvs-n4crit', steps: [7.5, 8, 8.5, 9], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
