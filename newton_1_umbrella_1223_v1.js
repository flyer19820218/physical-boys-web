/* newton_1｜umbrella：從上往下看旋轉的傘（畫面上順時針轉）。角度 φ 由 +x 軸起、順時針為正；
   傘緣速度＝ωR，方向 (−sinφ, cosφ)。水滴脫離後水平方向不再受力 → 俯視是沿切線的等速直線（鉛直方向另外在往下落，俯視看不出來）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N1) return;
  const L = N1.L, COL = W5.COL, R = 136, TAU = Math.PI * 2, UP = -Math.PI / 2, WATER = '#8fd4f5';
  const pt = (o, f, r) => ({ x: o.x + r * Math.cos(f), y: o.y + r * Math.sin(f) }), tan = f => ({ x: -Math.sin(f), y: Math.cos(f) });

  function umbrella(c, o, rot) {
    for (let i = 0; i < 8; i++) {
      const a = rot + i * TAU / 8, b = a + TAU / 8, m = (a + b) / 2, p = pt(o, a, R), q = pt(o, b, R), k = pt(o, m, R * 0.95);
      const g = c.createRadialGradient(o.x, o.y, 6, o.x, o.y, R); const col = i % 2 ? '#f2d7a0' : '#d9534f';
      g.addColorStop(0, W5.mix(col, '#ffffff', 0.3)); g.addColorStop(1, W5.mix(col, '#0b1a15', 0.18));
      c.fillStyle = g; c.beginPath(); c.moveTo(o.x, o.y); c.lineTo(p.x, p.y); c.quadraticCurveTo(k.x, k.y, q.x, q.y); c.closePath(); c.fill();
    }
    c.strokeStyle = 'rgba(23,51,42,0.65)'; c.lineWidth = 2.5; c.beginPath(); for (let i = 0; i < 8; i++) { const p = pt(o, rot + i * TAU / 8, R); c.moveTo(o.x, o.y); c.lineTo(p.x, p.y); } c.stroke();
    c.fillStyle = '#59646b'; c.beginPath(); c.arc(o.x, o.y, 8, 0, 7); c.fill(); c.strokeStyle = COL.white; c.lineWidth = 2; c.stroke();
  }
  function drop(c, p, a, r) { N1.withA(c, a == null ? 1 : a, () => { W5.ball(c, p.x, p.y, r || 9, WATER); c.strokeStyle = '#e3f6fc'; c.lineWidth = 1.5; c.beginPath(); c.arc(p.x, p.y, r || 9, 0, 7); c.stroke(); }); }
  function spin(c, o, a, str) {                                   /* 傘內的旋轉方向箭頭（順時針） */
    N1.withA(c, a, () => { const r = 74, e = 2.2; c.strokeStyle = COL.white; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(o.x, o.y, r, 0.9, e); c.stroke(); const p = pt(o, e, r), d = tan(e + 0.12); N1.vec(c, p.x - d.x * 4, p.y - d.y * 4, d.x * 22, d.y * 22, COL.white, { lw: 5 }); if (str) N1.T(c, 1, str, o.x, o.y + 40, COL.white, 22); });
  }
  const view = c => N1.T(c, 1, L('從上往下看', 'Top view'), 24, 92, COL.white, 24, 'left');
  const O1 = { x: 330, y: 288 };

  function step1(c, s) {
    const w = 0.75, t = Math.min(s.u, 6.2), rot = w * t, o = { x: 480, y: 282 }; umbrella(c, o, rot);
    for (let i = 0; i < 8; i++) drop(c, pt(o, rot + i * TAU / 8, R));
    spin(c, o, 1, L('轉得慢', 'Slow'));
    const f = rot + TAU / 8, p = pt(o, f, R), d = tan(f); N1.vec(c, p.x + d.x * 10, p.y + d.y * 10, d.x * 62, d.y * 62, N1.VEL, { a: N1.fin(s, 1, 2) });
    N1.T(c, N1.fin(s, 1, 2), L('水滴的速度', 'Drop’s velocity'), 690, 200, N1.VEL, 24, 'left');
    view(c); N1.title(c, 1, L('慢慢轉：水滴黏在傘緣', 'Slow spin: drops cling to the rim'));
    N1.caption(c, N1.fin(s, 1, 3.6), L('水滴跟著傘繞圈，速度方向一直在變', 'Drops circle with the rim; their direction keeps changing'));
  }

  function step2(c, s) {
    const w = 1.5, V = w * R, tr = 2.0, t = Math.min(s.u, tr + 2.2), rot = UP + w * (t - tr), fly = Math.max(0, t - tr), o = O1; umbrella(c, o, rot);
    [1, 2, 3, 4, 5, 6, 7].forEach(i => drop(c, pt(o, rot + i * TAU / 8, R), 0.45, 7)); spin(c, o, 1, L('轉得快', 'Fast'));
    const b = pt(o, UP, R), e = N1.fin(s, 2, tr + 0.1), x = b.x + V * fly;
    N1.dash(c, o.x, o.y, b.x, b.y, COL.white, { a: e, lw: 3 }); N1.dash(c, b.x, b.y, 930, b.y, N1.VEL, { a: e * 0.7 });
    N1.withA(c, e, () => { c.strokeStyle = COL.white; c.lineWidth = 3; c.strokeRect(b.x, b.y, 17, 17); });
    for (let k = 0; k * 0.5 < fly - 0.05; k++) drop(c, { x: b.x + V * k * 0.5, y: b.y }, 0.4);
    drop(c, fly > 0 ? { x, y: b.y } : pt(o, rot, R));
    if (fly > 0) N1.vec(c, x + 14, b.y, 84, 0, N1.VEL, { lw: 7 });
    N1.T(c, e, L('在這裡脫離', 'Leaves here'), b.x, b.y - 28, COL.white, 22);
    N1.T(c, N1.fin(s, 2, 3.6), L('半徑', 'Radius'), b.x + 26, b.y + 52, COL.white, 22, 'left');
    N1.T(c, N1.fin(s, 2, 3.2), L('沿切線直線前進', 'Straight along the tangent'), 560, b.y + 34, N1.VEL, 24, 'left');
    N1.T(c, N1.fin(s, 2, 3.8), L('和半徑垂直', 'At right angles to the radius'), 560, b.y + 74, COL.white, 24, 'left');
    N1.T(c, N1.fin(s, 2, 4.4), L('水滴同時也在往下落，', 'It is falling as well,'), 560, 330, COL.dim, 22, 'left'); N1.T(c, N1.fin(s, 2, 4.4), L('從上面看不出來', 'unseen from above'), 560, 362, COL.dim, 22, 'left');
    view(c); N1.title(c, 1, L('轉快一點：水滴黏不住了', 'Faster: drops lose their grip'));
    N1.caption(c, N1.fin(s, 2, 5.0), L('脫離那一刻往哪走，就一直往那個方向走', 'It keeps the direction it had when it left'));
  }

  function step3(c, s) {
    const o = { x: 330, y: 300 }, f = -0.9, b = pt(o, f, R), d = tan(f), n = { x: Math.cos(f), y: Math.sin(f) }, a = N1.fin(s, 3, 1.2, 0.8), k = N1.fin(s, 3, 3.0, 0.8);
    umbrella(c, o, f); spin(c, o, 1, ''); N1.dash(c, o.x, o.y, b.x, b.y, COL.white, { lw: 3 });
    N1.vec(c, b.x + n.x * 13, b.y + n.y * 13, n.x * 88 * a, n.y * 88 * a, COL.red, { lw: 7, a });
    N1.vec(c, b.x + d.x * 13, b.y + d.y * 13, d.x * 150 * k, d.y * 150 * k, N1.VEL, { lw: 8, a: k });
    N1.withA(c, k, () => { const q = 17, m = { x: -n.x, y: -n.y }; c.strokeStyle = COL.white; c.lineWidth = 3; c.beginPath(); c.moveTo(b.x + m.x * q, b.y + m.y * q); c.lineTo(b.x + (m.x + d.x) * q, b.y + (m.y + d.y) * q); c.lineTo(b.x + d.x * q, b.y + d.y * q); c.stroke(); });
    drop(c, b, 1, 11);
    const p = { x: b.x + n.x * 120, y: b.y + n.y * 120 }, q = { x: b.x + d.x * 184, y: b.y + d.y * 184 };
    N1.mark(c, p.x + 6, p.y + 4, false, 20, N1.fin(s, 3, 2.1)); N1.T(c, a, L('沿半徑往外', 'Outward along the radius'), p.x + 40, p.y + 6, COL.red, 24, 'left');
    N1.mark(c, q.x, q.y, true, 20, N1.fin(s, 3, 3.9)); N1.T(c, k, L('沿切線', 'Along the tangent'), q.x + 34, q.y, N1.VEL, 26, 'left');
    N1.T(c, N1.fin(s, 3, 4.4), L('傘緣這一刻正往這邊轉', 'The rim is moving this way'), q.x - 40, q.y + 50, COL.white, 22, 'left');
    view(c); N1.title(c, 1, L('把脫離的瞬間停住來看', 'Freeze the moment it leaves'));
    N1.caption(c, N1.fin(s, 3, 5.0), L('水滴沿當時的速度方向飛出，就是切線方向', 'It leaves along its velocity: the tangent direction'));
  }

  function step4(c, s) {
    const w = 1.4, V = w * R, o = { x: 480, y: 276 }, t = Math.min(s.u, 5.6), rot = w * t;
    umbrella(c, o, rot); spin(c, o, 1, '');
    for (let i = 0; i < 6; i++) {
      const tr = 1.0 + 0.55 * i, f = w * tr + i * TAU / 6 - 0.4, b = pt(o, f, R), d = tan(f), fly = t - tr;   /* 傘緣上六滴等間隔，依序脫離 */
      if (fly <= 0) { drop(c, pt(o, f + w * (t - tr), R)); continue; }
      const len = Math.min(V * fly, 136); N1.dash(c, o.x, o.y, b.x, b.y, COL.white, { a: 0.55, lw: 2 }); N1.dash(c, b.x, b.y, b.x + d.x * len, b.y + d.y * len, WATER, { lw: 3 });
      N1.dot(c, b.x, b.y, COL.yellow, { r: 5 });
      const p = { x: b.x + d.x * V * fly, y: b.y + d.y * V * fly }; if (V * fly < 136) drop(c, p); else { drop(c, { x: b.x + d.x * 104, y: b.y + d.y * 104 }, 0.6); N1.vec(c, b.x + d.x * 114, b.y + d.y * 114, d.x * 44, d.y * 44, N1.VEL, { lw: 6 }); }
    }
    N1.T(c, N1.fin(s, 4, 4.4), L('黃點：脫離的位置', 'Yellow: where it left'), 24, 440, COL.yellow, 22, 'left');
    view(c); N1.title(c, 1, L('在不同位置脫離的水滴', 'Drops leaving from different spots'));
    N1.caption(c, N1.fin(s, 4, 5.2), L('每一滴都沿自己脫離點的切線飛出', 'Each one follows the tangent at its own point'), null, 510);
  }
  W5.register('n1umbrella', { canvas: 'cvs-n1umbrella', steps: [6.5, 7, 7, 7], draw(c, s) { N1.board(c); [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
