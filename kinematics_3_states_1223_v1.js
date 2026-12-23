/* kinematics_3｜states：加速、減速、轉彎都有加速度，等速度沒有。
   位置全部由 x＝v0 t＋½at² 算；側視三步共用同一比例尺（PX px/m、VS px/(m/s)）。數值為示意。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K3) return;
  const L = K3.L, COL = W5.COL, PX = 28, VS = 13, X0 = 120, T0 = 0.9, TT = 4, LEN = 112;
  const TILT = 7 * Math.PI / 180;
  const CASE = { 1: { v0: 2, a: 2 }, 2: { v0: 10, a: -2 }, 4: { v0: 6, a: 0 } };

  /* 側視：車子開過去，每一秒留下一個點和當時的速度箭頭 */
  function lane(c, s, n, y, tilt, sx) {
    const M = CASE[n], t = K3.run(s, n, T0, TT), cs = Math.cos(tilt), sn = Math.sin(tilt);
    const at = (d, up) => [X0 + d * cs + up * sn, y + d * sn - up * cs];          /* 沿路 d px、離路面 up px */
    const xs = q => K3.x(M.v0, M.a, q) * PX, UP = 66;
    for (let i = 0; i <= TT; i++) {
      const age = t >= i ? (s.u - T0 - i) : -1; if (age < 0) continue;
      const v = K3.v(M.v0, M.a, i), p = at(xs(i), -8), q = at(xs(i), UP);
      K3.dot(c, p[0], p[1], K3.RED, { pop: age / 0.4 });
      K3.T(c, 1, i + ' s', p[0], p[1] + 27, COL.dim, 22, 'center', true);
      K3.vec(c, q[0], q[1], v * VS * cs, v * VS * sn, K3.VEL, { lw: 7 });
      if (sx != null) {                                                            /* 複製一支，搬到下方左端對齊比長短 */
        const f = W5.ease(age / 0.6), ry = 354 + i * 25;
        K3.vec(c, W5.lerp(q[0], sx, f), W5.lerp(q[1], ry, f), v * VS * W5.lerp(cs, 1, f), v * VS * W5.lerp(sn, 0, f), K3.VEL, { lw: 6 });
        K3.T(c, f, i + ' s', sx - 14, ry, COL.dim, 22, 'right', true);
      }
      const m = at(xs(i), UP + 25); K3.T(c, 1, v + ' m/s', m[0] - 8, m[1], K3.VEL, 22, 'left', true);
    }
    if (sx != null) K3.T(c, s.k, L('把箭頭左端對齊，比長短', 'Line up the arrows'), sx - 60, 322, COL.white, 22, 'left');
    const lv = K3.v(M.v0, M.a, t) * VS, h = at(xs(t), UP);                         /* 跟著車走的即時速度箭頭 */
    K3.vec(c, h[0], h[1], lv * cs, lv * sn, K3.VEL, { lw: 7 });
    const p = at(xs(t), 0);
    K3.car(c, p[0], p[1], { len: LEN, col: K3.RED, dist: xs(t), tilt, brake: n === 2 ? K3.fin(s, 2, T0 - 0.3, 0.3) : 0 });
    K3.clock(c, 836, 42, t, { max: 10 });
  }
  const note = c => K3.T(c, 1, L('數值示意', 'Sample values'), 24, 42, COL.dim, 22, 'left');

  function slopeGround(c, y) {
    const y1 = y + (960 - X0) * Math.tan(TILT), y0 = y - X0 * Math.tan(TILT);
    const g = c.createLinearGradient(0, y0, 0, 480); g.addColorStop(0, '#2c5a45'); g.addColorStop(1, 'rgba(23,51,42,0.2)');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, y0 + 8); c.lineTo(960, y1 + 8); c.lineTo(960, 470); c.lineTo(0, 470); c.closePath(); c.fill();
    K3.road(c, 0, 960, y0, { tilt: TILT });
  }

  /* 轉彎（俯視）：半圓半徑 R，每秒轉 45°，所以每秒走的弧長都相同 */
  const BX = 640, BY = 262, R = 120, W = Math.PI / 4, VP = R * W;     /* VP＝每秒走幾 px */
  function bend(t) {
    if (t < 0) return { x: BX + VP * t, y: BY + R, h: 0 };
    const th = Math.PI / 2 - W * t; return { x: BX + R * Math.cos(th), y: BY + R * Math.sin(th), h: -W * t };
  }
  function turn(c, s) {
    const t = Math.max(-3, Math.min(TT, s.u - 3)), v = 6;
    const path = () => { c.beginPath(); c.moveTo(-20, BY + R); c.lineTo(BX, BY + R); c.arc(BX, BY, R, Math.PI / 2, -Math.PI / 2, true); c.lineTo(-20, BY - R); };
    c.save(); path(); c.fillStyle = 'rgba(44,90,69,0.55)'; c.fill();
    c.lineWidth = 64; c.strokeStyle = '#aeb9bb'; c.stroke(); path(); c.lineWidth = 59; c.strokeStyle = '#465156'; c.stroke();
    c.setLineDash([16, 14]); path(); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.45)'; c.stroke(); c.restore();
    const cx = 215, cy = 318;
    K3.T(c, 1, L('把每秒的速度箭頭搬到同一點', 'Same arrows, one starting point'), 40, 200, COL.white, 22, 'left');
    const P = bend(t);
    K3.carTop(c, P.x, P.y, P.h, { len: 74, col: K3.RED });
    for (let i = 0; i <= TT; i++) {
      const age = s.u - 3 - i; if (age < 0) continue;
      const q = bend(i), dx = Math.cos(q.h) * v * VS, dy = Math.sin(q.h) * v * VS;
      K3.dot(c, q.x, q.y, K3.RED, { pop: (s.u - 3 - i) / 0.4 });
      K3.vec(c, q.x, q.y, dx, dy, K3.VEL, { lw: 7 });
      const ux = (q.x - BX) / R, uy = (q.y - BY) / R;
      K3.T(c, 1, '6 m/s', BX + ux * (R + (i % 2 ? 106 : i === 2 ? 78 : 50)), BY + uy * (R + (i % 2 ? 26 : 50)), K3.VEL, 22, 'center', true);
      const f = W5.ease(age / 0.6), sx = q.x + (cx - q.x) * f, sy = q.y + (cy - q.y) * f;   /* 複製一支搬到同一起點 */
      K3.vec(c, sx, sy, dx, dy, K3.VEL, { lw: 6 });
    }
    if (t >= 0) K3.dot(c, cx, cy, COL.white, { r: 5 });
    K3.clock(c, 836, 42, Math.max(0, t), { max: 10 });
  }

  /* 對照卡 */
  function card(c, a, i, col, name, what, verdict, arrows) {
    const w = 218, x = 20 + i * (w + 16), y = 268, m = x + w / 2;
    K3.withA(c, a, () => {
      K3.panel(c, x, y, w, 200, { col, lw: 3 });
      K3.T(c, 1, name, m, y + 24, COL.white, 24);
      arrows(m, y + 82);
      K3.T(c, 1, what, m, y + 144, K3.VEL, 22); K3.T(c, 1, verdict, m, y + 176, col, 22);
    });
  }
  const stack = (c, m, y, vs) => vs.forEach((v, i) => K3.vec(c, m - 58, y - 26 + i * 26, v * 11.5, 0, K3.VEL, { lw: 6 }));

  W5.register('k3states', {
    canvas: 'cvs-k3states', steps: [7.5, 7.5, 9, 9.5],
    draw(c, s) {
      K3.board(c);
      if (s.n === 1) {
        slopeGround(c, 225); lane(c, s, 1, 225, TILT, 150); note(c);
        K3.title(c, 1, L('下坡：越來越快', 'Downhill: faster and faster'));
        K3.caption(c, K3.fin(s, 1, 5.2), L('速度的「大小」變大 → 有加速度', 'Velocity gets bigger → acceleration'));
      } else if (s.n === 2) {
        K3.road(c, 0, 960, 220, { h: 18 }); lane(c, s, 2, 220, 0, 420); note(c);
        K3.title(c, 1, L('煞車：越來越慢', 'Braking: slower and slower'));
        K3.caption(c, K3.fin(s, 2, 5.2), L('速度的「大小」變小 → 也有加速度', 'Velocity gets smaller → also acceleration'));
      } else if (s.n === 3) {
        turn(c, s); note(c);
        K3.title(c, 1, L('轉彎（俯視）：快慢不變', 'Turning (top view): same speed'));
        K3.caption(c, K3.fin(s, 3, 7.3), L('箭頭一樣長，「方向」一直變 → 也有加速度', 'Same length, new direction → also acceleration'));
      } else {
        K3.road(c, 0, 960, 196, { h: 18 }); lane(c, s, 4, 196, 0); note(c);
        K3.title(c, 1, L('等速度：直線、快慢固定', 'Constant velocity: straight, steady'));
        const yes = L('有加速度', 'Acceleration'), f = i => K3.fin(s, 4, 5.1 + i * 0.5);
        card(c, f(0), 0, COL.yellow, L('加速', 'Speed up'), L('大小變了', 'Size changes'), yes, (m, y) => stack(c, m, y, [2, 6, 10]));
        card(c, f(1), 1, COL.yellow, L('減速', 'Slow down'), L('大小變了', 'Size changes'), yes, (m, y) => stack(c, m, y, [10, 6, 2]));
        card(c, f(2), 2, COL.yellow, L('轉彎', 'Turn'), L('方向變了', 'Direction changes'), yes, (m, y) => {
          for (let i = 0; i <= 4; i++) K3.vec(c, m, y + 28, Math.cos(W * i) * 69, -Math.sin(W * i) * 69, K3.VEL, { lw: 6 });
        });
        card(c, f(3), 3, COL.green, L('等速度', 'Constant v'), L('都沒有變', 'Nothing changes'), L('沒有加速度', 'No acceleration'), (m, y) => stack(c, m, y, [6, 6, 6]));
        K3.caption(c, K3.fin(s, 4, 7.4), L('速度的大小或方向變了 ＝ 有加速度', 'Size or direction of velocity changes = acceleration'));
      }
    }
  });
})();
