/* newton_1｜daily：抽桌巾（快／慢）、拍外套。
   快：桌巾加速很大，杯子只受到很小的滑動摩擦力、時間又短 → 只移動十幾 px，落到桌面後再滑一點點就停。
   慢：桌巾加速度小於摩擦力能給的加速度 → 杯子跟桌巾一起走。
   拍外套：慢動作；外套繞衣架掛點擺開，灰塵留在原處，之後只受重力往下落。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N1) return;
  const L = N1.L, COL = W5.COL, TX0 = 110, TX1 = 720, TY = 366, GY = 462, CX = 330, TH = 8, CL0 = 230, CL1 = 700;

  function table(c) {
    [[TX0 + 26, 18], [TX1 - 44, 18]].forEach(q => { c.fillStyle = '#8d6032'; c.fillRect(q[0], TY + 16, q[1], GY - TY - 16); });
    const g = c.createLinearGradient(0, TY, 0, TY + 20); g.addColorStop(0, '#d9a566'); g.addColorStop(1, '#a9763f'); c.fillStyle = g; W5.rr(c, TX0, TY, TX1 - TX0, 20, 4); c.fill();
    N1.floor(c, 0, 960, GY, { h: 10 });
  }
  function cloth(c, x0, x1) {
    if (x0 > 970) return; c.fillStyle = '#e8eef0'; c.fillRect(x0, TY - TH, x1 - x0, TH);
    c.fillStyle = COL.red; for (let x = x0 + 14; x < x1 - 10; x += 40) c.fillRect(x, TY - TH, 16, TH);
    c.strokeStyle = '#8aa39a'; c.lineWidth = 1.5; c.strokeRect(x0, TY - TH, x1 - x0, TH);
    c.fillStyle = '#c3cfd3'; W5.rr(c, x1 - 4, TY - TH - 5, 12, TH + 10, 3); c.fill();           /* 夾桌巾的夾條 */
  }
  function cup(c, x, y, a) {
    N1.withA(c, a == null ? 1 : a, () => {
      c.translate(x, y); c.strokeStyle = '#f6f3ea'; c.lineWidth = 9; c.beginPath(); c.arc(34, -42, 16, -1.4, 1.4); c.stroke();
      const g = c.createLinearGradient(-34, 0, 34, 0); g.addColorStop(0, '#d5dee0'); g.addColorStop(0.35, '#ffffff'); g.addColorStop(1, '#a9b9bd');
      c.fillStyle = g; c.beginPath(); c.moveTo(-34, -80); c.lineTo(34, -80); c.lineTo(27, -4); c.quadraticCurveTo(26, 0, 20, 0); c.lineTo(-20, 0); c.quadraticCurveTo(-26, 0, -27, -4); c.closePath(); c.fill(); c.strokeStyle = '#59646b'; c.lineWidth = 2; c.stroke();
      c.fillStyle = N1.NORM; c.fillRect(-31, -52, 62, 9);
    });
  }
  const orig = (c, a) => { N1.dash(c, CX, TY - 150, CX, TY - TH, COL.yellow, { a }); N1.T(c, a, L('原來的位置', 'Original spot'), CX, TY - 168, COL.yellow, 22); };

  function step1(c, s) {
    const a = 1900, mu = 95, t = N1.run(s, 1, 1.5, 3), d = 0.5 * a * t * t, tl = Math.sqrt(2 * (CX - CL0 + 27) / a);
    const v = mu * Math.min(t, tl), x = CX + 0.5 * mu * Math.min(t, tl) ** 2 + N1.slide(v, mu, t - tl).x, fall = Math.min(TH, t > tl ? 0.5 * 900 * (t - tl) ** 2 : 0);
    table(c); cloth(c, CL0 + d, CL1 + d); orig(c, 1); cup(c, x, TY - TH + fall);
    N1.force(c, CL1 + 22, TY - 4, 110, 0, N1.PUSH, L('很快抽走', 'Yank fast'), { a: d < 60 ? N1.fin(s, 1, 0.6) : 0 });
    N1.T(c, N1.fin(s, 1, 3.0), L('桌巾走了，杯子幾乎沒動', 'The cloth is gone; the cup hardly moved'), 480, 112, COL.white, 26);
    N1.title(c, 1, L('桌巾快速抽走', 'Pull the tablecloth fast'));
    N1.caption(c, N1.fin(s, 1, 4.2), L('摩擦力作用時間很短，杯子來不及跟上', 'Friction acts too briefly to carry the cup along'));
  }
  function step2(c, s) {
    const a = 60, tr = 1.4, t = N1.run(s, 2, 1.0, 4), d = t < tr ? 0.5 * a * t * t : 0.5 * a * tr * tr + a * tr * (t - tr);
    table(c); cloth(c, CL0 + d, CL1 + d); orig(c, 1); if (d > 80) cup(c, CX, TY - TH, 0.28); cup(c, CX + d, TY - TH);
    if (CL1 + d < 905) N1.vec(c, CL1 + d + 14, TY - 4, 44, 0, N1.PUSH, { lw: 6, a: N1.fin(s, 2, 0.5) });
    N1.T(c, N1.fin(s, 2, 0.5), L('慢慢拉', 'Pull slowly'), 850, TY - 38, N1.PUSH, 24);
    N1.force(c, CX + d - 28, TY - TH - 10, 84, 0, N1.FRIC, L('摩擦力帶著杯子走', 'Friction drags the cup'), { a: t > 0.05 && t < tr ? 1 : 0, ly: 52 });
    if (d > 80) N1.gap(c, CX, CX + d, TY - 112, L('一起走', 'moved'), { col: N1.VEL });
    N1.title(c, 1, L('換成慢慢拉', 'Now pull it slowly'));
    N1.caption(c, N1.fin(s, 2, 5.2), L('摩擦力作用時間長，杯子跟著桌巾走', 'Friction has time to act, so the cup goes along'));
  }

  /* ── 外套 ── hook (HX,HY)；布面左緣沾灰塵 */
  const HX = 330, HY = 112, FG = 34;
  function coat(c, ang) {
    c.save(); c.translate(HX, HY); c.rotate(-ang); c.lineJoin = 'round'; c.lineCap = 'round';
    c.strokeStyle = '#c3cfd3'; c.lineWidth = 5; c.beginPath(); c.arc(0, 8, 9, Math.PI, 0.9); c.moveTo(0, 18); c.lineTo(0, 30); c.moveTo(-54, 62); c.lineTo(0, 30); c.lineTo(54, 62); c.stroke();
    const g = c.createLinearGradient(-80, 0, 80, 0); g.addColorStop(0, '#3f6fb0'); g.addColorStop(0.5, '#33598f'); g.addColorStop(1, '#22406b');
    c.fillStyle = g; c.strokeStyle = '#17304f'; c.lineWidth = 2.5;
    [-1, 1].forEach(k => { c.beginPath(); c.moveTo(k * 52, 58); c.quadraticCurveTo(k * 84, 70, k * 90, 110); c.lineTo(k * 94, 224); c.lineTo(k * 64, 226); c.lineTo(k * 58, 130); c.closePath(); c.fill(); c.stroke(); });
    c.beginPath(); c.moveTo(-18, 40); c.lineTo(-58, 58); c.lineTo(-68, 262); c.lineTo(68, 262); c.lineTo(58, 58); c.lineTo(18, 40); c.lineTo(0, 74); c.closePath(); c.fill(); c.stroke();
    c.strokeStyle = 'rgba(246,243,234,0.55)'; c.beginPath(); c.moveTo(0, 74); c.lineTo(0, 262); c.stroke(); c.fillStyle = '#f6f3ea'; [104, 144, 184, 224].forEach(y => { c.beginPath(); c.arc(8, y, 4, 0, 7); c.fill(); });
    c.restore();
  }
  const DUST = Array.from({ length: 34 }, (_, i) => ({ x: HX - 96 + 62 * W5.hash(i + 3), y: HY + 118 + 128 * W5.hash(i + 60), r: 2.6 + 2.2 * W5.hash(i + 20) }));
  const swing = t => (t <= 0 ? 0 : 0.42 * Math.exp(-0.22 * t) * Math.sin(1.05 * t));     /* 慢動作阻尼擺動，正＝往右擺開 */
  function dust(c, t) { DUST.forEach((q, i) => { const y = Math.min(GY - 2 - 3 * W5.hash(i), q.y + 0.5 * FG * Math.max(0, t) ** 2); c.fillStyle = '#e6d3a8'; c.beginPath(); c.arc(q.x, y, q.r, 0, 7); c.fill(); }); }
  function rack(c) { c.strokeStyle = '#8f9ea4'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(150, HY); c.lineTo(520, HY); c.moveTo(520, HY); c.lineTo(520, GY); c.stroke(); N1.floor(c, 0, 960, GY, { h: 10 }); }
  /* 拍子：板面在 x 處 */
  function paddle(c, x, y, a) { N1.withA(c, a, () => { c.strokeStyle = '#a9763f'; c.lineWidth = 11; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - 10, y + 24); c.lineTo(x - 96, y + 130); c.stroke(); c.fillStyle = '#d9a566'; c.strokeStyle = '#6f4a25'; c.lineWidth = 2.5; W5.rr(c, x - 18, y - 46, 18, 92, 8); c.fill(); c.stroke(); }); }

  function step3(c, s) {
    const th = 1.7, t = s.u - th, T = Math.min(t, 1.35), PX = HX - 98, ap = W5.clamp01(s.u / th), px = T < 0 ? PX - 150 * (1 - ap * ap) : PX - 100 * W5.ease(T / 0.9);
    rack(c); coat(c, swing(T)); dust(c, T); paddle(c, px, HY + 180, 1);
    N1.withA(c, N1.fin(s, 3, th + 1.4), () => {
      N1.T(c, 1, L('灰塵留在原處', 'Dust stays behind'), 576, 250, '#e6d3a8', 26, 'left'); N1.T(c, 1, L('外套突然移開', 'The coat jumps away'), 576, 306, '#8fc0ff', 26, 'left');
    });
    N1.T(c, 1, L('慢動作', 'Slow motion'), 24, 88, COL.dim, 22, 'left');
    N1.title(c, 1, L('拍一下沾了灰塵的外套', 'Beat a dusty coat'));
    N1.caption(c, N1.fin(s, 3, 4.4), L('外套動了，灰塵還維持靜止，兩者就分開', 'The coat moves, the dust stays at rest: they separate'));
  }
  function step4(c, s) {
    const t = 1.35 + N1.run(s, 4, 0.3, 6);
    rack(c); coat(c, swing(t)); dust(c, t);
    N1.force(c, HX - 128, HY + 110, 0, 84, N1.GRAV, L('重力', 'Gravity'), { a: N1.fin(s, 4, 0.4), lx: -14, ly: 40, align: 'right' });
    const it = [[['桌巾動了', '杯子留在原處'], ['The cloth moves', 'The cup stays']], [['外套動了', '灰塵留在原處'], ['The coat moves', 'The dust stays']]];
    it.forEach((q, i) => { const a = N1.fin(s, 4, 3.0 + i * 0.8), y = 116 + i * 118, r = L(q[0], q[1]); N1.panel(c, 572, y, 364, 102, { a }); N1.T(c, a, r[0], 754, y + 32, COL.white, 24); N1.T(c, a, r[1], 754, y + 70, COL.yellow, 26); });
    N1.T(c, N1.fin(s, 4, 4.8), L('都是：靜者恆靜', 'Both: at rest stays at rest'), 754, 384, N1.NORM, 28);
    N1.title(c, 1, L('離開外套的灰塵，受重力落下', 'Off the coat, gravity pulls the dust down'));
    N1.caption(c, N1.fin(s, 4, 5.4), L('一個突然動了，另一個還維持靜止', 'One suddenly moves, the other stays at rest'));
  }
  W5.register('n1daily', { canvas: 'cvs-n1daily', steps: [6.5, 7, 6.5, 7.5], draw(c, s) { N1.board(c); [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
