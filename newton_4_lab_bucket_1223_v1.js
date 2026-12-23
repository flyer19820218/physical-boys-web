/* 動手做：甩水桶。調最高點速度與繩長（滑桿畫在畫布內），看水會不會掉。
   臨界速度 v＝√(g r)（g＝9.8）。甩動用能量守恆（下面快、上面慢，約 0.4 倍慢動作）；太慢時水在 sinθ＝(2+k)/3 處離開桶底，之後走真的拋物線。
   「每秒圈數」＝以臨界速度等速轉的圈數 v／(2πr)。桶子每回到最低點就重新裝水（示意）。繩長與圓的大小成正比。 */
(function () {
  'use strict';
  if (!window.M4Lab || !window.N4) return;
  const { make, T } = M4Lab, { C, pos, TAU } = N4, G = 9.8;
  const CX = 250, CY = 208, M = 80, GY = 384, BS = 0.56, SLOW = 0.42;
  const SL = [{ id: 'v', min: 1, max: 7, step: 0.1, y: 432, col: C.v, zh: '最高點速度', en: 'Speed at top', u: ' m/s' }, { id: 'r', min: 0.6, max: 2, step: 0.1, y: 492, col: C.t, zh: '繩長', en: 'Rope length', u: ' m' }];
  const X0 = 210, X1 = 520; let S0, drag = null;
  const vc = S => Math.sqrt(G * S.r), turns = S => vc(S) / (TAU * S.r), k = S => S.v * S.v / (G * S.r);
  const falls = S => S.v < vc(S) - 0.04;
  const reset = S => { S.sw = N4.swing(falls(S) ? k(S) : Math.max(1, k(S))); S.tau = 0; S.rev = 0; };
  const api = make({
    key: 'bucket', tab: 'sv-crit',
    titleZh: '動手做：要甩多快，水才不會掉？', titleEn: 'Try it: how fast keeps the water in?',
    subZh: '拖曳畫面裡的兩支滑桿，找出水剛好不掉的速度。', subEn: 'Drag the two sliders in the picture and find the speed that just keeps the water in.',
    tipZh: '挑戰：把繩子變長，需要的速度變大還是變小？每秒圈數呢？（畫面是慢動作）', tipEn: 'Challenge: with a longer rope, does the speed needed go up or down? And the turns per second? (Slow motion)',
    init() { S0 = { v: 2, r: 1, tau: 0 }; reset(S0); return S0; },
    controls() { return []; },
    step(S, dt) { S.tau += dt * SLOW * Math.sqrt(G / S.r); if (S.tau >= S.sw.T) { S.tau -= S.sw.T; S.rev++; } return true; },
    draw(c, S) {
      c.save(); c.beginPath(); c.rect(0, 0, 960, 398); c.clip(); N4.outdoor(c, GY); c.restore(); c.fillStyle = '#10261f'; c.fillRect(0, 398, 960, 142);
      const r = S.r * M, th = S.sw.th(S.tau), p = pos(CX, CY, r, th), h = pos(CX, CY, Math.max(4, r - N4.bucketHook * BS), th), out = S.sw.tl != null && S.tau > S.sw.tl;
      N4.line(c, [[CX, CY], [CX, GY + 4]], '#5b4630', 12); N4.line(c, [[CX, CY], [CX, GY + 4]], '#a97c49', 7);
      N4.ring(c, CX, CY, r, 'rgba(255,255,255,0.6)'); N4.string(c, CX, CY, h[0], h[1]); N4.peg(c, CX, CY, 8); N4.bucket(c, p[0], p[1], th, BS, out ? 0 : 1);
      if (out) {
        const pts = []; let hit = null; for (let i = 0; i <= 90; i++) { const t = S.sw.tl + (S.tau - S.sw.tl) * i / 90, f = N4.free(S.sw, t), x = CX + f.x * r, y = CY - f.y * r; if (y > GY - 4) { hit = [x, t]; break; } pts.push([x, y]); }
        if (pts.length > 1) N4.line(c, pts, '#9adcff', 3.5, [8, 8]);
        if (hit) { const q = Math.min(1, (S.tau - hit[1]) / 1.2); c.fillStyle = 'rgba(124,205,250,0.75)'; c.beginPath(); c.ellipse(hit[0], GY + 5, 12 + 26 * q, 4 + 3 * q, 0, 0, TAU); c.fill(); } else { const f = N4.free(S.sw, S.tau); N4.splash(c, CX + f.x * r, CY - f.y * r, f.vx, -f.vy, 13, 0.5); }
      }
      if (Math.abs(S.tau - S.sw.ttop) < 0.35) N4.vel(c, p[0], p[1], -18 * S.v, 0, C.v, { w: 7 });
      /* 右側讀數 */
      N4.panel(c, 560, 22, 378, 360); const L = (a, b, y, col) => { W5.label(c, a, 584, y, C.white, 22, 'left'); W5.label(c, b, 916, y, col, 26, 'right'); };
      L(T('你的速度', 'your speed'), S.v.toFixed(1) + ' m/s', 64, C.v); L(T('臨界速度', 'critical speed'), vc(S).toFixed(1) + ' m/s', 114, C.net); L(T('臨界時每秒', 'at critical'), turns(S).toFixed(2) + T(' 圈', ' turns/s'), 164, C.white);
      const bx = 590, bw = 320, X = v => bx + bw * v / 7; c.fillStyle = 'rgba(255,138,122,0.55)'; c.fillRect(bx, 226, X(vc(S)) - bx, 18); c.fillStyle = 'rgba(95,224,138,0.7)'; c.fillRect(X(vc(S)), 226, bx + bw - X(vc(S)), 18); N4.line(c, [[X(vc(S)), 214], [X(vc(S)), 256]], C.white, 3); c.fillStyle = C.v; c.beginPath(); c.moveTo(X(S.v), 226); c.lineTo(X(S.v) - 11, 206); c.lineTo(X(S.v) + 11, 206); c.closePath(); c.fill();
      W5.label(c, T('會掉', 'falls'), bx, 274, C.bad, 22, 'left'); W5.label(c, T('不會掉', 'stays'), bx + bw, 274, C.net, 22, 'right');
      W5.pill(c, falls(S) ? T('太慢：水掉下來了', 'Too slow: water falls') : S.v < vc(S) + 0.1 ? T('剛剛好！', 'Just enough!') : T('夠快：水不會掉', 'Fast enough: it stays'), 749, 338, falls(S) ? C.bad : C.net, 26);
      SL.forEach(s => { const x = X0 + (X1 - X0) * (S[s.id] - s.min) / (s.max - s.min); W5.label(c, T(s.zh, s.en), 190, s.y, s.col, 22, 'right'); N4.line(c, [[X0, s.y], [X1, s.y]], 'rgba(246,243,234,0.28)', 10); N4.line(c, [[X0, s.y], [x, s.y]], s.col, 10); W5.glow(c, x, s.y, 28, s.col, drag === s ? 0.7 : 0.35); c.fillStyle = s.col; c.strokeStyle = '#0b1a15'; c.lineWidth = 4; c.beginPath(); c.arc(x, s.y, 17, 0, TAU); c.fill(); c.stroke(); W5.label(c, S[s.id].toFixed(1) + s.u, 556, s.y, C.white, 26, 'left'); });
      W5.label(c, T('左右拖曳滑桿', 'drag the sliders'), 936, 462, C.dim, 22, 'right');
    },
    result(S) {
      const f = falls(S);
      return '<div class="lw-big ' + (f ? 'lw-bad">' + T('水掉下來了', 'The water falls out') : 'lw-ok">' + T('水留在桶子裡', 'The water stays in')) + '</div><div>' + (f ? T('最高點太慢，重力比轉彎需要的力還大，水就離開圓軌道。', 'Too slow at the top: gravity is more than the turn needs, so the water leaves the circle.') : T('最高點夠快，重力全部用來讓水轉彎。', 'Fast enough at the top: all of gravity goes into turning the water.')) + '</div><div>' + T('繩長 ' + S.r.toFixed(1) + ' 公尺：至少每秒 ' + vc(S).toFixed(1) + ' 公尺，約每秒 ' + turns(S).toFixed(2) + ' 圈。', 'Rope ' + S.r.toFixed(1) + ' m: at least ' + vc(S).toFixed(1) + ' m/s, about ' + turns(S).toFixed(2) + ' turns per second.') + '</div>';
    },
    snapshot: S => ({ v: S.v, r: S.r, vc: +vc(S).toFixed(2), turns: +turns(S).toFixed(3), falls: falls(S), tau: S.tau, tl: S.sw.tl })
  });
  N4.pointer('bucket', api, (type, x, y) => {
    if (type === 'down') drag = SL.find(s => Math.abs(y - s.y) <= 28 && x >= X0 - 30 && x <= X1 + 30) || null;
    if (type === 'up') { const d = drag; drag = null; return !!d; }
    if (!drag) return false;
    const s = drag, v = s.min + (s.max - s.min) * Math.max(0, Math.min(1, (x - X0) / (X1 - X0))), q = +(Math.round(v / s.step) * s.step).toFixed(2); if (q !== S0[s.id]) { S0[s.id] = q; reset(S0); }
  });
})();
