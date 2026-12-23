/* 動手做：拖太空人改變離地心的距離（1R～4.6R，腳為準）。
   引力箭頭、右側長條嚴格按 1/r²；質量固定 60 kg，重量＝60／r² 公斤重。太空人的腳永遠朝向地心，1R 時站在地面上。 */
(function () {
  'use strict';
  if (!window.M4Lab || !window.N4) return;
  const { make, T } = M4Lab, { C, pos, inw, TAU } = N4;
  const EX = 118, EY = 436, R = 86, F0 = 150, H = 92, RMAX = 4.6, KG = 60;
  let S0, drag = false, off = [0, 0];
  const f = S => 1 / (S.r * S.r), frac = S => { const q = S.r * S.r; return S.r === 1 ? '1' : '1/' + (Math.abs(q - Math.round(q)) < 0.005 ? Math.round(q) : q.toFixed(1)); };
  const foot = S => pos(EX, EY, R * S.r, S.th);
  const body = S => pos(EX, EY, R * S.r + H * 0.5, S.th);
  const api = make({
    key: 'gravity', tab: 'sv-square',
    titleZh: '動手做：把太空人拖遠一點', titleEn: 'Try it: drag the astronaut away',
    subZh: '直接在畫面上拖曳太空人，看引力箭頭和體重怎麼變。', subEn: 'Drag the astronaut in the picture and watch the pull and his weight.',
    tipZh: '挑戰：把太空人拖到 2R，先猜體重剩多少；要拖到多遠，引力才會剩 1/16？', tipEn: 'Challenge: guess his weight at 2R. How far for only 1/16 of the pull?',
    init() { S0 = { r: 1, th: Math.PI / 2, moved: false }; return S0; },
    controls() { return []; },
    step() { return false; },
    draw(c, S) {
      N4.space(c, 0); for (let k = 2; k <= 4; k++) { c.save(); c.strokeStyle = 'rgba(246,243,234,0.32)'; c.lineWidth = 2; c.setLineDash([6, 9]); c.beginPath(); c.arc(EX, EY, R * k, -Math.PI / 2 - 0.25, 0.18); c.stroke(); c.restore(); W5.label(c, k + 'R', EX + R * k - 4, EY + 78, C.dim, 22); }
      W5.label(c, '1R', EX + R + 6, EY + 78, C.dim, 22);
      N4.earth(c, EX, EY, R, 0.5); const p = foot(S), i = inw(S.th), L = F0 * f(S);
      N4.line(c, [[EX, EY], p], C.white, 3, [9, 7]); N4.astro(c, p[0], p[1], H, Math.PI / 2 - S.th);
      if (!S.moved) { const b = body(S); c.strokeStyle = 'rgba(255,243,201,0.9)'; c.lineWidth = 3; c.setLineDash([7, 7]); c.beginPath(); c.arc(b[0], b[1], 60, 0, TAU); c.stroke(); c.setLineDash([]); W5.pill(c, T('拖我！', 'Drag me!'), b[0] + 74, b[1], C.cap, 24, 'left'); }
      N4.force(c, p[0], p[1], i[0] * L, i[1] * L, C.w, { w: 8 }); N4.dot(c, EX, EY, C.white, 6); W5.label(c, T('地心', 'centre'), EX - 13, EY + 1, C.white, 22, 'right');
      /* 讀數 */
      N4.panel(c, 604, 24, 336, 492); const x0 = 628, bw = 288, row = (y, a, b, col) => { W5.label(c, a, x0, y, C.white, 24, 'left'); W5.label(c, b, x0 + bw, y, col, 28, 'right'); };
      const bar = (y, q, col) => { c.fillStyle = W5.rgba(col, 0.18); c.fillRect(x0, y, bw, 24); c.fillStyle = col; c.fillRect(x0, y, bw * q, 24); };
      row(62, T('離地心', 'from centre'), S.r.toFixed(1) + ' R', C.white); N4.line(c, [[x0, 92], [x0 + bw, 92]], 'rgba(246,243,234,0.3)', 2);
      row(130, T('引力', 'pull'), frac(S), C.w); bar(156, f(S), C.w);
      row(232, T('重量', 'weight'), (KG * f(S)).toFixed(1) + T(' 公斤重', ' kgf'), C.w); bar(258, f(S), C.w);
      N4.line(c, [[x0, 310], [x0 + bw, 310]], 'rgba(246,243,234,0.3)', 2);
      row(348, T('質量', 'mass'), KG + ' kg', C.white); bar(374, 1, '#f6f3ea'); W5.label(c, T('走到哪裡都一樣', 'the same everywhere'), x0 + bw / 2, 432, C.white, 24);
      W5.label(c, T('距離 ' + S.r.toFixed(1) + ' 倍 → 引力 ' + frac(S), S.r.toFixed(1) + '× as far → pull ' + frac(S)), x0 + bw / 2, 484, C.w, 24);
    },
    result(S) {
      return '<div class="lw-big lw-y">' + T('離地心 ' + S.r.toFixed(1) + 'R：引力是地表的 ' + frac(S), 'At ' + S.r.toFixed(1) + 'R the pull is ' + frac(S) + ' of its surface value') + '</div><div>' + T('重量變成 ' + (KG * f(S)).toFixed(1) + ' 公斤重，質量還是 60 公斤。距離要從地心量起，不是從地面。', 'Weight is ' + (KG * f(S)).toFixed(1) + ' kgf; mass is still 60 kg. Measure from the centre, not from the ground.') + '</div>';
    },
    snapshot: S => ({ r: S.r, th: S.th, weight: +(KG * f(S)).toFixed(2) })
  });
  N4.pointer('gravity', api, (type, x, y) => {
    if (type === 'down') { const b = body(S0); drag = Math.hypot(x - b[0], y - b[1]) < 70; const p = foot(S0); off = [p[0] - x, p[1] - y]; return false; }
    if (type === 'up') { const d = drag; drag = false; return d; }
    if (!drag) return false;
    const dx = x + off[0] - EX, dy = EY - (y + off[1]); S0.moved = true; S0.r = Math.round(Math.max(1, Math.min(RMAX, Math.hypot(dx, dy) / R)) * 10) / 10;
    /* 太空人整個留在左半邊畫面內：頭頂不超出上緣、不蓋到右側讀數 */
    const top = R * S0.r + H + 6, hi = Math.min(Math.PI / 2, Math.asin(Math.min(1, (EY - 30) / top))), lo = Math.max(0.12, Math.acos(Math.min(1, (596 - EX - 24) / top)));
    S0.th = Math.max(Math.min(lo, hi), Math.min(hi, Math.atan2(dy, dx)));
  });
})();
