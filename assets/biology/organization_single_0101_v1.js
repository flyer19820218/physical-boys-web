/* ==================================================================
   從一個細胞到一個生命｜分頁1 單細胞生物（2027-01-01）
   草履蟲 5 步、新月藻 3 步、眼蟲 3 步；draw(c,u) 是純函式：同一秒一定同一畫面。
   ================================================================== */
(function (root) {
  'use strict';
  const A = root.OrgArt, { TAU, COL, tr, clamp, lerp, seg, es, frac, hash, wob } = A;

  /* ═════════ 草履蟲（自己的座標：前端朝右，長 400、寬約 145） ═════════ */
  function outline(L, B, pinch) {
    const P = [], n = 150; for (let i = 0; i < n; i++) {
      const a = i / n * TAU, x = Math.cos(a), s = Math.sin(a); let h = B * Math.pow(Math.abs(s), x > 0 ? 0.74 : 0.98) * (1 - 0.14 * x);
      if (pinch) h *= 1 - pinch * Math.exp(-Math.pow(x / 0.2, 2));
      if (s > 0 && !pinch) h -= B * 0.15 * Math.exp(-Math.pow((x - 0.34) / 0.26, 2));
      P.push([x * L, Math.sign(s) * h + (pinch ? 0 : 7 * Math.sin(x * 2.2))]);
    } return P;
  }
  function cilia(c, P, t, dir, len) {
    c.lineCap = 'round'; c.strokeStyle = 'rgba(232,247,214,0.85)'; c.lineWidth = 1.7; c.beginPath(); const n = P.length;
    for (let i = 0; i < n; i++) {
      const p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n]; let nx = b[1] - a[1], ny = a[0] - b[0]; const d = Math.hypot(nx, ny) || 1; nx /= d; ny /= d;
      const up = p[1] < 0 ? 1 : -1, w = -0.35 * dir + 0.62 * Math.sin(p[0] * 0.075 + t * 13 * dir) , q = w * up, co = Math.cos(q), si = Math.sin(q), dx = nx * co - ny * si, dy = nx * si + ny * co;
      c.moveTo(p[0], p[1]); c.quadraticCurveTo(p[0] + nx * len * 0.55, p[1] + ny * len * 0.55, p[0] + dx * len, p[1] + dy * len);
    } c.stroke();
  }
  /* 伸縮泡：p 0→0.72 收集管把水集進來、越來越大；0.84→1 收縮，把水擠出細胞 */
  function contractile(c, x, y, p, t, jet) {
    const fill = es(p, 0, 0.72), sq = es(p, 0.84, 0.97), r = lerp(4, 15, fill) * (1 - 0.82 * sq), k = (1 - 0.55 * fill) * (1 - sq) + 0.9 * es(p, 0.95, 1);
    for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + 0.2, q = 15 + 17; c.strokeStyle = 'rgba(190,234,255,0.9)'; c.lineCap = 'round'; c.lineWidth = 1.5 + 3.5 * k; c.beginPath(); c.moveTo(x + Math.cos(a) * (r + 1), y + Math.sin(a) * (r + 1)); c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9); c.stroke(); }
    const g = c.createRadialGradient(x - r * 0.35, y - r * 0.4, 0, x, y, r); g.addColorStop(0, '#f4fcff'); g.addColorStop(0.6, '#8fd6f5'); g.addColorStop(1, '#3f97c4'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#e4f7ff'; c.lineWidth = 1.5; c.stroke();
    if (jet && sq > 0) for (let i = 0; i < 6; i++) { const q = clamp(seg(p, 0.85, 1) * 1.25 - i * 0.05, 0, 1); if (q > 0) A.ball(c, x + (i - 2.5) * 5 * q + 2 * wob(i, t * 2), lerp(y - 10, y - 92, q), 4.6, 'water', 1 - q * q); }
  }
  const LOOP = A.smooth([[-36, 18], [-95, 24], [-150, 8], [-142, -14], [-82, -42], [0, -50], [74, -44], [150, -12], [140, 12], [84, 10], [30, 22], [-40, -2], [-84, 26], [-96, 46]], 12);
  function foodVac(c, x, y, r, dig) { if (r < 1) return; const g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); g.addColorStop(0, '#fff6d8'); g.addColorStop(1, '#d9b877'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.strokeStyle = '#8a6128'; c.lineWidth = 1.5; c.stroke(); for (let i = 0; i < 5; i++) { const a = i * 2.4, q = r * 0.48; rod(c, x + Math.cos(a) * q, y + Math.sin(a) * q, r * 0.26 * (1 - 0.55 * dig), a, 1 - dig * 0.6); } }
  function rod(c, x, y, r, rot, a) { c.save(); c.globalAlpha *= a == null ? 1 : a; c.translate(x, y); c.rotate(rot); c.lineCap = 'round'; c.strokeStyle = '#1f5a2a'; c.lineWidth = r * 1.5 + 2; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke(); c.strokeStyle = '#8fdc77'; c.lineWidth = r * 1.5; c.stroke(); c.restore(); }
  function macro(c, x, y, k, rot) { c.save(); c.translate(x, y); c.rotate(rot || 0); c.scale(k || 1, k || 1); c.beginPath(); c.moveTo(-36, -4); c.bezierCurveTo(-36, -24, 32, -26, 38, -4); c.bezierCurveTo(42, 18, 20, 22, 8, 15); c.bezierCurveTo(0, 11, -6, 12, -14, 16); c.bezierCurveTo(-28, 20, -36, 10, -36, -4); const g = c.createRadialGradient(-12, -10, 2, 0, 0, 42); g.addColorStop(0, '#f0d6ff'); g.addColorStop(0.5, '#a976cf'); g.addColorStop(1, '#5a3580'); c.fillStyle = g; c.fill(); c.strokeStyle = '#ecd2ff'; c.lineWidth = 1.8; c.stroke(); c.restore(); }
  function bodyFill(c, P, B) { const g = c.createLinearGradient(0, -B, 0, B); g.addColorStop(0, '#eef3cb'); g.addColorStop(0.45, '#b9cf9f'); g.addColorStop(1, '#648f78'); A.shape(c, P); c.fillStyle = g; c.fill(); }
  function grain(c, L, B, t) { for (let i = 0; i < 46; i++) { const a = hash(i) * TAU, q = Math.sqrt(hash(i + 60)) * 0.82; c.fillStyle = i % 3 ? 'rgba(70,104,70,0.28)' : 'rgba(255,255,240,0.4)'; c.beginPath(); c.arc(Math.cos(a) * L * q + 3 * wob(i, t), Math.sin(a) * B * q + 3 * wob(i + 50, t), 1.6 + 1.6 * hash(i + 9), 0, TAU); c.fill(); } }
  /* o＝{x,y,ang,k,t,dir,cv:[p1,p2],jet,food:[[路徑比例,半徑,消化]],plain} */
  function paramecium(c, o) {
    const t = o.t, P = outline(200, 72); c.save(); c.translate(o.x, o.y); c.rotate(o.ang || 0); c.scale(o.k, o.k);
    cilia(c, P, t, o.dir == null ? 1 : o.dir, 15); bodyFill(c, P, 72); c.save(); A.shape(c, P); c.clip(); grain(c, 200, 72, t);
    /* 口溝：從前端斜斜凹進去，到身體中段接到細胞口 */
    c.beginPath(); c.moveTo(176, 28); c.bezierCurveTo(130, 22, 60, 26, 2, 40); c.bezierCurveTo(-4, 47, 2, 54, 14, 56); c.bezierCurveTo(70, 66, 130, 62, 176, 28); const g = c.createLinearGradient(0, 24, 0, 66); g.addColorStop(0, '#4f7a66'); g.addColorStop(1, '#9dbd97'); c.fillStyle = g; c.fill(); c.strokeStyle = 'rgba(238,250,220,0.65)'; c.lineWidth = 1.6; for (let i = 0; i < 15; i++) { const x = 18 + i * 9.6, y = 40 - 10 * Math.sin(i / 15 * 2.4) + 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 5 + 4 * Math.sin(t * 13 + i * 0.7), y + 10); c.stroke(); }
    c.restore();
    macro(c, 28, -12); A.nucleus(c, -20, -22, 8, 7);
    (o.food || [[0.1, 11, 0.1], [0.36, 10, 0.4], [0.63, 8, 0.7]]).forEach(f => { const p = A.along(LOOP, f[0]); foodVac(c, p[0], p[1], f[1], f[2]); });
    A.line(c, [[8, 46], [-8, 40], [-24, 28]], 11, '#4f7a66'); A.line(c, [[8, 46], [-8, 40], [-24, 28]], 6, '#86a98c');       /* 細胞口往內的短管 */
    const v = o.cv || [0.5, 0.5]; contractile(c, -118, -24, v[0], t, o.jet); contractile(c, 118, -26, v[1], t, o.jet);
    A.shape(c, P); c.strokeStyle = '#f2f7d6'; c.lineWidth = 3.2; c.stroke(); if (o.extra) o.extra(); c.restore();
  }
  const cvAt = t => [frac(t / 4.2), frac(t / 4.2 + 0.5)];

  function p1(c, u) {
    A.pond(c, u); const ps = [0.66, 0.66]; paramecium(c, { x: 450, y: 272, k: 1.28, t: u, cv: ps });
    const L = (i, zh, en, x, y, tx, ty, col) => A.leader(c, tr(zh, en), x, y, tx, ty, col, seg(u, 0.8 + i * 1.05, 1.3 + i * 1.05));
    L(0, '纖毛', 'Cilia', 92, 158, 222, 222, '#e8f7d6'); L(1, '細胞膜', 'Cell membrane', 158, 438, 262, 327, '#f2f7d6');
    L(2, '大核', 'Macronucleus', 474, 84, 484, 246, '#e3c4ff'); L(3, '小核', 'Micronucleus', 262, 122, 420, 238, '#e3c4ff');
    L(4, '口溝', 'Oral groove', 640, 438, 566, 332, COL.yellow); L(5, '食泡', 'Food vacuole', 384, 438, 314, 308, COL.orange); L(6, '伸縮泡（2 個）', 'Contractile vacuoles', 740, 84, 605, 232, '#a9e2ff');
    A.pill(c, tr('這些構造，全都在同一個細胞裡', 'All of these parts are inside one cell'), 450, 500, COL.yellow, 28, 'center', seg(u, 8.6, 9.2));
  }
  function p2(c, u) {
    A.pond(c, u); /* 障礙：一小團水草碎屑 */
    A.shadow(c, 776, 402, 110, 0.18); for (let i = 0; i < 9; i++) { const a = i * 0.7, x = 776 + Math.cos(a) * 42 * (i % 2 ? 1 : 0.4), y = 326 + Math.sin(a) * 46; A.chloro(c, x, y, 34, 24, a * 1.7); }
    const a0 = 0.03, a1 = -0.62; let x, y, ang, dir = 1, wb = 9 * Math.sin(u * 3.4);
    const fwd = es(u, 0.2, 4.2), back = es(u, 4.5, 6.4), turn = es(u, 6.4, 7.9), go = es(u, 7.7, 11.6);
    x = lerp(150, 566, fwd) - 150 * back; y = 300 + 14 * fwd - 4 * back; ang = lerp(a0, a1, turn); if (u > 4.3 && u < 6.5) dir = -1;
    x += 210 * go; y += -150 * go; const mv = (u < 4.2 || u > 7.9) ? 1 : 0.3; paramecium(c, { x, y: y + wb * mv, ang: ang + 0.05 * Math.sin(u * 3.4 + 1) * mv, k: 0.72, t: u, dir, cv: cvAt(u) });
    const T = (zh, en, a, b, col) => A.pill(c, tr(zh, en), 450, 492, col, 28, 'center', Math.min(seg(u, a, a + 0.4), 1 - seg(u, b - 0.3, b)));
    T('纖毛一波一波擺動，往前游', 'Cilia beat in waves and push it forward', 0.3, 4.4, COL.green); T('碰到障礙：纖毛反向擺，倒退、轉彎', 'Bump! Cilia reverse: back up and turn', 4.5, 7.8, COL.orange); T('換個方向，再往前游', 'Then swim off in a new direction', 7.9, 99, COL.green);
  }
  const IN = A.smooth([[330, 92], [236, 66], [150, 44], [90, 44], [30, 47], [-10, 38], [-34, 20]], 10);
  function p3(c, u) {
    A.pond(c, u); const form = es(u, 2.2, 5), mv = es(u, 5, 11.2), out = seg(u, 11.3, 12.8), r = u < 5 ? 15 * form : lerp(15, 9, es(u, 6, 11)), dig = es(u, 6, 11);
    const food = [[0.36 + 0.02 * wob(2, u), 10, 0.55], [0.5, 8, 0.75]]; if (u > 2.2 && out < 0.15) food.push([mv, r, dig]);
    paramecium(c, { x: 430, y: 262, k: 1.28, t: u, cv: cvAt(u), food, extra() {
      for (let i = 0; i < 16; i++) { const q = seg(u, 0.1 + i * 0.24, 2.3 + i * 0.24); if (q >= 1 || (i && q <= 0)) continue; const p = A.along(IN, q), sp = (1 - q) * 50 * (hash(i) - 0.5); rod(c, p[0], p[1] + sp, 4.2, 0.4 * wob(i, u) + 0.3); }
      if (mv > 0.15 && mv < 0.95) for (let i = 0; i < 14; i++) { const q = frac(u * 0.55 + i / 14), p = A.along(LOOP, Math.max(0, mv - q * 0.1)), a = i * 2.4; A.ball(c, p[0] + Math.cos(a) * (10 + 34 * q), p[1] + Math.sin(a) * (8 + 20 * q), 3.2, 'sugar', 1 - q); }
      if (out > 0) for (let i = 0; i < 7; i++) { const q = out * (0.6 + 0.4 * hash(i)); A.ball(c, -96 + (i - 3) * 6 * q - 8 * q, 50 + 54 * q, 4, 'food', 1 - seg(out, 0.75, 1)); }
    } });
    A.leader(c, tr('口溝：纖毛把食物掃進來', 'Oral groove: cilia sweep food in'), 640, 452, 540, 330, COL.yellow, Math.min(seg(u, 0.6, 1.1), 1 - seg(u, 4.6, 5)));
    A.leader(c, tr('包成食泡', 'A food vacuole forms'), 250, 452, 384, 292, COL.orange, Math.min(seg(u, 3, 3.5), 1 - seg(u, 4.6, 5)));
    A.pill(c, tr('食泡在細胞裡移動，養分散到整個細胞', 'The food vacuole moves; nutrients spread through the cell'), 450, 492, COL.orange, 27, 'center', Math.min(seg(u, 5.2, 5.7), 1 - seg(u, 11, 11.3)));
    A.pill(c, tr('不能用的殘渣，排出細胞', 'Undigested waste leaves the cell'), 450, 492, COL.dim, 27, 'center', seg(u, 11.4, 11.9));
  }
  function p4(c, u) {
    A.pond(c, u); const v = cvAt(u + 0.5); paramecium(c, { x: 450, y: 290, k: 1.28, t: u, cv: v, jet: true, food: [[0.1, 10, 0.3], [0.6, 8, 0.7]], extra() {
      const P = outline(200, 72); for (let i = 0; i < 22; i++) { const p = P[(i * 41 + 7) % P.length], q = frac(u / 2.6 + hash(i)), d = Math.hypot(p[0] * 0.4, p[1]) || 1, nx = p[0] * 0.4 / d, ny = p[1] / d; if (p[1] < 0 && Math.abs(Math.abs(p[0]) - 118) < 40) continue; A.ball(c, p[0] + nx * lerp(44, -26, q), p[1] + ny * lerp(44, -26, q), 4, 'water', Math.min(1, q * 5, (1 - q) * 4)); }
    } });
    A.text(c, tr('池水比細胞裡面稀，水一直滲進來', 'Pond water is more dilute, so water keeps entering'), 450, 62, COL.water, 27, 'center', 850);
    A.leader(c, tr('伸縮泡：集滿水，再收縮排出去', 'Contractile vacuole: fills, then squeezes water out'), 450, 452, 300, 266, '#a9e2ff', seg(u, 1.6, 2.2));
    A.pill(c, tr('兩個伸縮泡輪流工作，細胞才不會脹破', 'The two take turns, so the cell does not burst'), 450, 502, COL.yellow, 26, 'center', seg(u, 5.6, 6.2));
  }
  function p5(c, u) {
    A.pond(c, u); const st = es(u, 0.8, 5), pin = 0.985 * es(u, 3.8, 8), two = es(u, 8, 8.5), ap = es(u, 8.2, 11), L = lerp(200, 250, st), k = 1.15, X = 450, Y = 262;
    if (two < 1) A.fade(c, 1 - two, () => {
      const P = outline(L, 72, Math.max(0.001, pin)); c.save(); c.translate(X, Y); c.scale(k, k); cilia(c, P, u, 1, 15); bodyFill(c, P, 72); c.save(); A.shape(c, P); c.clip(); grain(c, L, 66, u); c.restore();
      const m = es(u, 1, 3.4), s = es(u, 3.4, 7), dx = lerp(0, 122, s); /* 大核拉長，再一分為二 */
      if (s < 0.6) { const w = lerp(36, 96, m) + 60 * s, h = lerp(20, 13, m); c.beginPath(); c.moveTo(-w, -6); for (let i = 1; i < 40; i++) { const a = Math.PI + i / 40 * TAU, x = Math.cos(a); c.lineTo(x * w, -6 + Math.sin(a) * h * (1 - (s / 0.6) * 0.95 * Math.exp(-Math.pow(x / 0.3, 2)))); } c.closePath(); const g = c.createLinearGradient(0, -24, 0, 16); g.addColorStop(0, '#e6c8fa'); g.addColorStop(1, '#6a4192'); c.fillStyle = g; c.fill(); c.strokeStyle = '#ecd2ff'; c.lineWidth = 1.8; c.stroke(); } else { macro(c, -dx + 6, -6, 0.85); macro(c, dx + 6, -6, 0.85); }
      for (const q of [-1, 1]) A.nucleus(c, q * lerp(0, 92, es(u, 0.8, 3)) - 4, -32, 8, 7);
      const nv = es(u, 3, 4.6); for (const x of [-L * 0.68, L * 0.68]) contractile(c, x, 14, 0.5, u); A.fade(c, nv, () => { for (const x of [-L * 0.27, L * 0.27]) contractile(c, x, 24, 0.35, u); });
      A.shape(c, P); c.strokeStyle = '#f2f7d6'; c.lineWidth = 3.2; c.stroke(); c.restore();
    });
    if (two > 0) for (const s of [-1, 1]) A.fade(c, two, () => paramecium(c, { x: X + s * lerp(143, 222, ap), y: Y + s * 34 * ap, k: lerp(0.72, 0.86, ap), ang: s * 0.16 * ap, t: u, cv: cvAt(u + s), food: [[0.3, 8, 0.6]] }));
    const T = (zh, en, a, b, col) => A.pill(c, tr(zh, en), 450, 492, col, 28, 'center', Math.min(seg(u, a, a + 0.4), 1 - seg(u, b - 0.3, b)));
    T('長大了：細胞核先複製，分成兩份', 'Fully grown: the nuclei copy and divide first', 0.4, 4.2, '#e3c4ff'); T('身體從中間縊縮、斷開', 'The body pinches in the middle', 4.3, 8.3, COL.orange); T('一個細胞變成兩個細胞＝兩個新個體', 'One cell becomes two cells: two new organisms', 8.6, 99, COL.yellow);
  }

  /* ═════════ 新月藻 ═════════ */
  const cp = s => [300 * s, 34 - 78 * s * s];
  function crescent(n0, n1, k) { const U = [], D = [], N = 70; for (let i = 0; i <= N; i++) { const s = lerp(n0, n1, 0.5 - 0.5 * Math.cos(Math.PI * i / N)), p = cp(s), tx = 300, ty = -156 * s, d = Math.hypot(tx, ty), h = 54 * k * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(s), 2.3)), 0.72), e = Math.min(1, Math.sqrt(Math.max(0, Math.min(s - n0, n1 - s)) / 0.05)), q = Math.abs(n0) < 1 || Math.abs(n1) < 1 ? e : 1; U.push([p[0] + ty / d * h * q, p[1] - tx / d * h * q]); D.unshift([p[0] - ty / d * h * q, p[1] + tx / d * h * q]); } return U.concat(D); }
  function closterium(c, o) {
    const t = o.t; c.save(); c.translate(o.x, o.y); c.rotate(o.ang || 0); c.scale(o.k, o.k * (o.flip ? -1 : 1)); const P = crescent(-1, 1, 1); A.shape(c, P); c.fillStyle = '#d9ecd0'; c.fill();
    for (const s of [-1, 1]) {
      const Q = s < 0 ? crescent(-0.87, -0.085, 0.84) : crescent(0.085, 0.87, 0.84); A.shape(c, Q); const g = c.createLinearGradient(0, -40, 0, 70); g.addColorStop(0, '#a8dc6c'); g.addColorStop(0.5, '#4fa03a'); g.addColorStop(1, '#286226'); c.fillStyle = g; c.fill(); if (o.glow) { c.fillStyle = 'rgba(253,240,130,' + 0.3 * o.glow + ')'; c.fill(); }
      for (const off of [-0.55, -0.2, 0.2, 0.55]) { const R = []; for (let i = 0; i <= 24; i++) { const v = s * lerp(0.12, 0.83, i / 24), p = cp(v), h = 45 * Math.pow(1 - Math.pow(Math.abs(v), 2.3), 0.72); R.push([p[0], p[1] + off * h]); } A.line(c, R, 3, 'rgba(24,82,28,0.5)'); A.line(c, R.map(p => [p[0], p[1] - 2.5]), 1.4, 'rgba(220,250,170,0.5)'); }
      for (let i = 0; i < 5; i++) { const p = cp(s * (0.2 + i * 0.135)); c.fillStyle = '#e4f5b4'; c.beginPath(); c.arc(p[0], p[1], 6.5 - i * 0.5, 0, TAU); c.fill(); c.strokeStyle = '#2c6a2a'; c.lineWidth = 1.5; c.stroke(); }
      const e = cp(s * 0.925); c.fillStyle = '#bfe6f2'; c.beginPath(); c.arc(e[0], e[1], 10, 0, TAU); c.fill(); c.strokeStyle = '#7fb9cc'; c.lineWidth = 1.5; c.stroke(); for (let i = 0; i < 6; i++) { c.fillStyle = '#4d5a60'; c.fillRect(e[0] - 1.5 + 5 * wob(i + 20, t * 3), e[1] - 1.5 + 5 * wob(i + 40, t * 3), 3, 3); }
    }
    A.nucleus(c, 0, 34, 15, 19); A.shape(c, P); c.strokeStyle = '#8fb58a'; c.lineWidth = 6; c.stroke(); A.shape(c, P); c.strokeStyle = '#f0fadf'; c.lineWidth = 2.4; c.stroke(); c.restore();
  }
  function c1(c, u) {
    A.pond(c, u); closterium(c, { x: 450, y: 270, k: 1.2, t: u, ang: 0.02 * Math.sin(u) }); const L = (i, zh, en, x, y, tx, ty, col) => A.leader(c, tr(zh, en), x, y, tx, ty, col, seg(u, 0.8 + i * 1.3, 1.3 + i * 1.3));
    L(0, '細胞壁', 'Cell wall', 220, 424, 300, 343, '#f0fadf'); L(1, '葉綠體（2 個）', '2 chloroplasts', 650, 130, 606, 262, '#c9f29a'); L(2, '細胞核', 'Nucleus', 450, 150, 450, 300, '#e3c4ff'); L(3, '液胞（裡面有小結晶）', 'Vacuole with tiny crystals', 690, 424, 782, 236, '#bfe6f2');
    A.pill(c, tr('彎彎的一整個，就是一個細胞', 'The whole crescent is one single cell'), 450, 496, COL.yellow, 28, 'center', seg(u, 6.2, 6.8));
  }
  function c2(c, u) {
    A.pond(c, u); A.sun(c, u); const g = es(u, 1, 2.2); closterium(c, { x: 470, y: 282, k: 1.05, t: u, glow: g * (0.75 + 0.25 * Math.sin(u * 3)) });
    for (const p of [[110, 120, 250, 205], [150, 92, 360, 232], [170, 76, 560, 240]]) A.ray(c, p[0], p[1], p[2], p[3], u, es(u, 0.3, 1));
    for (let i = 0; i < 7; i++) { const q = frac(u / 3.4 + i / 7), s = -0.7 + i * 0.23, p = cp(s), tx = 470 + p[0] * 1.05, ty = 282 + p[1] * 1.05; if (u > 1.4) { const a = Math.min(1, q * 5, (1 - q) * 4) * seg(u, 1.4, 2), x = lerp(tx - 30, tx, q), y = lerp(ty + 142, ty + 24, q); if (i % 3 === 1) A.drop(c, x, y, 8, a); else A.co2(c, x, y, 7, 0.4 + wob(i, u), a); } }
    for (let i = 0; i < 7; i++) { const q = frac(u / 3 + i / 7 + 0.3), s = 0.05 + i * 0.13, p = cp(s), tx = 470 + p[0] * 1.05, ty = 282 + p[1] * 1.05; if (u > 2.8) A.o2(c, tx + 10 * wob(i + 9, u), lerp(ty - 30, ty - 170, q), 8, wob(i, u), Math.min(1, q * 5, (1 - q) * 4) * seg(u, 2.8, 3.4)); }
    A.text(c, tr('陽光', 'Sunlight'), 92, 66, COL.yellow, 27); A.fade(c, seg(u, 1.6, 2.2), () => A.text(c, tr('二氧化碳、水 進來', 'CO₂ and water enter'), 210, 444, COL.white, 27)); A.fade(c, seg(u, 3, 3.6), () => A.text(c, tr('氧氣 出去', 'Oxygen leaves'), 790, 96, '#ffb3d9', 27));
    A.pill(c, tr('葉綠體照光，自己製造養分', 'Chloroplasts use light to make food'), 450, 500, COL.yellow, 28, 'center', seg(u, 4.6, 5.2));
  }
  function c3(c, u) {
    A.pond(c, u); const g = c.createLinearGradient(0, 400, 0, 540); g.addColorStop(0, '#6b6a4c'); g.addColorStop(1, '#2b2f22'); c.fillStyle = g; c.beginPath(); c.moveTo(0, 404); for (let x = 0; x <= 900; x += 30) c.lineTo(x, 404 + 5 * Math.sin(x * 0.021)); c.lineTo(900, 540); c.lineTo(0, 540); c.fill();
    const m = es(u, 1, 8.2), x = lerp(350, 560, m), a = -0.1 + 0.05 * Math.sin(u * 0.9), k = 0.85, tx = x - 290 * k, ty = 392; A.fade(c, seg(u, 0.8, 1.6), () => { const x0 = 350 - 290 * k - 14, P = []; for (let q = 0; q <= 20; q++) P.push([lerp(x0, tx + 12, q / 20), ty + 7 + 5 * Math.sin(q * 1.1)]); A.line(c, P, 30, 'rgba(200,240,232,0.28)'); A.line(c, P, 16, 'rgba(226,252,246,0.45)'); });
    closterium(c, { x, y: 346, k, t: u, ang: a, flip: true }); A.leader(c, tr('尾端分泌黏液，附著在底面', 'Mucilage from the tip sticks to the surface'), 310, 470, tx + 10, ty + 8, '#cdf5ec', seg(u, 1.4, 2)); A.arrow(c, x + 60, 196, x + 190, 196, 15, COL.green, seg(u, 1.6, 2.2));
    A.text(c, tr('沒有纖毛，也沒有鞭毛，還是能慢慢滑動', 'No cilia, no flagella, yet it can glide slowly'), 450, 84, COL.yellow, 28, 'center', 850);
  }

  /* ═════════ 眼蟲 ═════════ */
  function euOut(w) { const P = []; for (let i = 0; i < 110; i++) { const a = i / 110 * TAU, x = Math.cos(a), s = Math.sin(a); P.push([x * 170, Math.sign(s) * (46 + w) * Math.pow(Math.abs(s), x > 0 ? 0.95 : 1.45)]); } return P; }
  function euglena(c, o) {
    const t = o.t, w = 2.5 * Math.sin(t * 1.6), P = euOut(w); c.save(); c.translate(o.x, o.y); c.rotate(o.ang || 0); c.scale(o.k, o.k);
    /* 一條長鞭毛：從前端的凹陷伸出來 */
    const F = []; for (let i = 0; i <= 44; i++) { const s = i / 44; F.push([138 + s * 196, -2 + 30 * Math.pow(s, 0.8) * Math.sin(s * 9.5 - t * (o.beat == null ? 9 : o.beat)) * Math.min(1, s * 4)]); }
    A.shape(c, P); const g = c.createLinearGradient(0, -48, 0, 48); g.addColorStop(0, '#dcefa9'); g.addColorStop(0.5, '#a3cb7f'); g.addColorStop(1, '#4b8250'); c.fillStyle = g; c.fill(); c.save(); c.clip();
    c.beginPath(); c.moveTo(176, -5); c.bezierCurveTo(150, -7, 140, -18, 122, -14); c.bezierCurveTo(108, -8, 110, 10, 124, 12); c.bezierCurveTo(142, 14, 152, 4, 176, 4); c.fillStyle = '#e9f7ea'; c.fill(); c.strokeStyle = '#7fa778'; c.lineWidth = 1.5; c.stroke();
    for (let i = 0; i < 17; i++) { const x = -116 + (i % 9) * 25 + (i > 8 ? 12 : 0), y = (i > 8 ? 1 : -1) * (i % 2 ? 25 : 12) * (1 - Math.pow(Math.abs(x) / 185, 2.4)); if (Math.hypot(x + 40, y) < 25 || x > 98) continue; A.chloro(c, x + 1.5 * wob(i, t), y + 1.5 * wob(i + 30, t), 14, 8, 0.5 * (hash(i) - 0.5), o.glow); }
    c.strokeStyle = 'rgba(44,92,48,0.3)'; c.lineWidth = 1.6; for (let i = -9; i < 10; i++) { const x = i * 22 + frac((o.roll || 0)) * 22; c.beginPath(); c.moveTo(x - 24, -60); c.quadraticCurveTo(x + 12, 0, x + 20, 60); c.stroke(); } c.restore();
    A.nucleus(c, -40, 0, 20, 18); const r = 4 + 7 * frac(t / 3); c.fillStyle = '#a9e0f7'; c.beginPath(); c.arc(100, 14, Math.min(10, r), 0, TAU); c.fill(); c.strokeStyle = '#eafaff'; c.lineWidth = 1.4; c.stroke();
    A.line(c, F, 6, '#3c5a45'); A.line(c, F, 3.6, '#eef7d9'); A.ball(c, 120, -20, 8, 'red'); A.shape(c, P); c.strokeStyle = '#eef8d2'; c.lineWidth = 3; c.stroke(); c.restore();
  }
  function e1(c, u) {
    A.pond(c, u); euglena(c, { x: 400, y: 270, k: 1.45, t: u, beat: 5 }); const L = (i, zh, en, x, y, tx, ty, col) => A.leader(c, tr(zh, en), x, y, tx, ty, col, seg(u, 0.8 + i * 1.1, 1.3 + i * 1.1));
    L(0, '鞭毛', 'Flagellum', 790, 150, 400 + 1.45 * (138 + 0.62 * 196), 270 + 1.45 * (-2 + 30 * Math.pow(0.62, 0.8) * Math.sin(0.62 * 9.5 - u * 5)), '#eef7d9'); L(1, '眼點：幫助感應光', 'Eyespot: helps sense light', 560, 94, 574, 238, '#ffb0a8'); L(2, '葉綠體', 'Chloroplasts', 220, 120, 282, 246, '#c9f29a'); L(3, '細胞核', 'Nucleus', 300, 440, 342, 284, '#e3c4ff'); L(4, '伸縮泡', 'Contractile vacuole', 620, 440, 545, 296, '#a9e2ff');
    A.pill(c, tr('一個細胞：會游動，也能行光合作用', 'One cell that swims and photosynthesizes'), 450, 500, COL.yellow, 28, 'center', seg(u, 6.6, 7.2));
  }
  function e2(c, u) {
    A.pond(c, u, u * 120); const q = es(u, 0.2, 8.6), x = lerp(190, 560, q), y = 290 - 40 * Math.sin(q * 5), ang = -0.16 * Math.cos(q * 5) + 0.07 * Math.sin(u * 4); euglena(c, { x, y: y + 7 * Math.sin(u * 4), ang, k: 0.92, t: u, beat: 13, roll: u * 1.1 });
    A.text(c, tr('鞭毛在前面揮動，帶著身體前進', 'The flagellum beats in front and pulls the cell'), 450, 74, COL.green, 28, 'center', 850); A.pill(c, tr('邊游邊轉動身體', 'It rolls as it swims'), 450, 492, COL.white, 28, 'center', seg(u, 2.6, 3.2));
  }
  function e3(c, u) {
    A.pond(c, u); const g = c.createLinearGradient(160, 0, 820, 0); g.addColorStop(0, 'rgba(5,18,22,0.72)'); g.addColorStop(0.55, 'rgba(5,18,22,0.2)'); g.addColorStop(1, 'rgba(255,240,140,0.34)'); c.fillStyle = g; c.fillRect(0, 0, 900, 540);
    const q = es(u, 0.8, 5), x = lerp(170, 560, q), y = lerp(360, 262, q); for (const r of [[880, 70, 700, 190], [860, 46, 560, 160], [890, 130, 760, 300]]) A.ray(c, r[0], r[1], r[2], r[3], u, seg(u, 0.2, 0.8)); euglena(c, { x, y: y + 6 * Math.sin(u * 4) * (1 - q), ang: -0.2 * (1 - 0.6 * q), k: 0.98, t: u, beat: q < 1 ? 12 : 5, roll: u * (1 - q * 0.9), glow: es(u, 4.6, 5.6) });
    for (let i = 0; i < 8; i++) { const k = frac(u / 2.8 + i / 8); if (u > 5.6) A.o2(c, 450 + i * 32 + 8 * wob(i, u), lerp(230, 90, k), 8, wob(i + 4, u), Math.min(1, k * 5, (1 - k) * 4) * seg(u, 5.6, 6.2)); } A.fade(c, seg(u, 6, 6.5), () => A.text(c, tr('放出氧氣', 'Oxygen released'), 300, 130, '#ffb3d9', 27));
    A.text(c, tr('暗', 'Dark'), 60, 70, COL.dim, 28); A.pill(c, tr('感應到光，游向適合的亮處', 'It senses light and swims toward a bright spot'), 450, 492, COL.yellow, 28, 'center', Math.min(seg(u, 0.8, 1.3), 1 - seg(u, 5, 5.3))); A.pill(c, tr('葉綠體照到光，製造養分', 'Chloroplasts use the light to make food'), 450, 492, COL.green, 28, 'center', seg(u, 5.4, 5.9));
  }

  const S = (zh, en, d, draw, cz, ce) => ({ n: [zh, en], d, draw, cap: [cz, ce] });
  (root.OrgScenes = root.OrgScenes || [])[0] = {
    title: ['看它怎麼活：一個細胞完成所有生命活動', 'How it lives: one cell does everything'], group: 'single', toPick: k => k, fromPick: n => [n, 0],
    clips: [
      { name: ['草履蟲', 'Paramecium'], steps: [
        S('一個細胞', 'One cell', 10.5, p1, '草履蟲整隻只有一個細胞。表面有纖毛，細胞裡有大核、小核、食泡和兩個伸縮泡，各做各的工作。', 'A Paramecium is just one cell. It has cilia outside; inside are a large and a small nucleus, food vacuoles and two contractile vacuoles, each with its own job.'),
        S('會游動', 'It swims', 12.5, p2, '纖毛像一排排小槳，一波一波擺動，讓草履蟲前進；碰到障礙會倒退、轉彎，換個方向再游。', 'Cilia beat like rows of tiny oars and move it forward. When it hits something, it backs up, turns and swims another way.'),
        S('吃東西', 'It eats', 13, p3, '口溝的纖毛把細菌掃進來，包成食泡。食泡在細胞裡移動，一邊消化，養分一邊散到細胞各處，殘渣再排出去。', 'Cilia in the oral groove sweep in bacteria, which are wrapped in a food vacuole. It moves around the cell as food is digested; nutrients spread out and waste is expelled.'),
        S('排出多餘的水', 'It pumps water out', 11, p4, '草履蟲住在淡水裡，水會一直滲進細胞。兩個伸縮泡輪流收集水、收縮，把多餘的水排出去。', 'Paramecium lives in fresh water, so water keeps entering. Two contractile vacuoles take turns collecting water and squeezing it out.'),
        S('一個變兩個', 'One becomes two', 12, p5, '長大以後，細胞核先複製、分成兩份，身體再從中間斷開。一個細胞變成兩個，就是兩隻草履蟲。', 'When it is grown, the nuclei copy and divide, then the body pinches in two. One cell becomes two cells: two Paramecia.')] },
      { name: ['新月藻', 'Closterium'], steps: [
        S('一個細胞', 'One cell', 8.5, c1, '新月藻彎彎的一整個，就是一個細胞。它有細胞壁，兩個大葉綠體在兩邊，細胞核在中間。', 'The whole crescent is one cell. It has a cell wall, two large chloroplasts, one on each side, and a nucleus in the middle.'),
        S('製造養分', 'It makes food', 9, c2, '葉綠體照到光，用二氧化碳和水製造養分，同時放出氧氣。新月藻不必吃東西。', 'In the light, its chloroplasts use carbon dioxide and water to make food and release oxygen. It does not need to eat.'),
        S('慢慢滑動', 'It glides', 9, c3, '新月藻沒有纖毛和鞭毛，它從細胞尾端分泌黏液，讓身體慢慢滑動。', 'Closterium has no cilia or flagella. It secretes mucilage from the end of the cell and glides slowly.')] },
      { name: ['眼蟲', 'Euglena'], steps: [
        S('一個細胞', 'One cell', 9, e1, '眼蟲也是一個細胞。前端有一條長鞭毛和紅色的眼點，細胞裡有許多葉綠體，但沒有細胞壁。', 'Euglena is also one cell. It has a long flagellum and a red eyespot at the front and many chloroplasts inside, but no cell wall.'),
        S('會游動', 'It swims', 9, e2, '眼蟲揮動鞭毛，身體一邊轉動、一邊前進。鞭毛比纖毛長，數目也少得多。', 'Euglena beats its flagellum, rolling as it moves forward. A flagellum is longer than cilia, and there are far fewer of them.'),
        S('找光、製造養分', 'Finds light, makes food', 10, e3, '眼點幫助眼蟲感應光的方向，讓它游到適合的亮處；葉綠體照到光，就能行光合作用。', 'The eyespot helps Euglena sense where light comes from and swim to a suitable spot, where its chloroplasts photosynthesize.')] }]
  };
  root.OrgSingle = { paramecium, rod };
})(window);
