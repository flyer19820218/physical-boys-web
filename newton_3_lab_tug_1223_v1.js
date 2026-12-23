/* 動手做：拔河配隊。人數、鞋子自己配；繩張力最多只到「較小的那個最大摩擦力」（沿用舊版數值：每人 50 kg、g = 10、μ 0.3／0.6／0.9）。 */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const SHOE = { slipper: { mu: 0.3, zh: '拖鞋', en: 'flip-flops', col: '#f472b6' }, sneaker: { mu: 0.6, zh: '球鞋', en: 'trainers', col: '#f6f3ea' }, spike: { mu: 0.9, zh: '釘鞋', en: 'spikes', col: '#33cc99' } };
  const img = new Image();
  const fmax = (S, s) => Math.round(SHOE[S['shoe' + s]].mu * S['n' + s] * 500);
  const tmax = S => Math.min(fmax(S, 'A'), fmax(S, 'B'));
  const winner = S => { const a = fmax(S, 'A'), b = fmax(S, 'B'); return a === b ? null : a > b ? 'A' : 'B'; };
  const reset = S => { S.run = false; S.done = false; S.t = 0; S.drag = 0; };
  const team = s => T(s === 'A' ? '甲隊' : '乙隊', s === 'A' ? 'Team A' : 'Team B');
  function person(c, x, gy, face, lean, shoe) {
    c.save(); c.translate(x, gy); c.scale(face, 1); c.rotate(-lean);
    const h = 190, w = h * 352 / 572;
    if (img.complete && img.naturalWidth) c.drawImage(img, -w / 2, -h, w, h);
    c.rotate(lean); c.fillStyle = SHOE[shoe].col; [-0.34, 0.36].forEach(f => { U.rr(c, w * f - 15, -5, 30, 8, 4); c.fill(); });
    c.restore();
  }
  const ctl = s => [
    { kind: 'buttons', items: [1, 2, 3].map(n => ({ id: s + 'n' + n, zh: (s === 'A' ? '甲 ' : '乙 ') + n + ' 人', en: s + ': ' + n, on() { S0['n' + s] = n; reset(S0); }, active: () => S0['n' + s] === n })) },
    { kind: 'buttons', items: Object.keys(SHOE).map(k => ({ id: s + k, zh: (s === 'A' ? '甲穿' : '乙穿') + SHOE[k].zh, en: s + ': ' + SHOE[k].en, on() { S0['shoe' + s] = k; reset(S0); }, active: () => S0['shoe' + s] === k })) }
  ];
  let S0;
  make({
    key: 'tug', tab: 'sv-foot',
    titleZh: '動手做：配一場拔河', titleEn: 'Try it: set up a tug-of-war',
    subZh: '選兩隊的人數和鞋子，先猜誰贏，再開始。（每人 50 kg，取 g = 10 m/s²）', subEn: 'Choose team sizes and shoes, guess, then start. (50 kg each, g = 10 m/s²)',
    tipZh: '挑戰：讓人少的那一隊贏。', tipEn: 'Challenge: make the smaller team win.',
    init() { S0 = { nA: 2, nB: 2, shoeA: 'sneaker', shoeB: 'slipper', run: false, done: false, t: 0, drag: 0 }; return S0; },
    preload() { return new Promise(r => { img.onload = img.onerror = r; img.src = 'assets/characters/tug/tug_march_left.png'; }); },
    controls() { return [...ctl('A'), ...ctl('B'), { kind: 'buttons', items: [{ id: 'go', zh: '開始拔河', en: 'Start', on() { reset(S0); S0.run = true; } }] }]; },
    step(S, dt) {
      if (!S.run) return false;
      S.t += dt;
      const w = winner(S);
      if (w && S.t > 1.2) S.drag = Math.min(90, 40 * (S.t - 1.2) * (S.t - 1.2));
      if (S.t > 1.6 && (!w || S.drag >= 90)) { S.run = false; S.done = true; }
      return S.run;
    },
    draw(c, S) {
      const gy = 340, T1 = tmax(S), ten = (S.run || S.done) ? T1 * Math.min(1, S.t / 1.2) : 0, w = winner(S);
      const shift = w === 'A' ? -S.drag : w === 'B' ? S.drag : 0, lean = ten / T1 * 0.09 || 0;
      c.fillStyle = 'rgba(246,243,234,.08)'; c.fillRect(0, gy, 960, 200);
      c.fillStyle = COL.white; c.fillRect(20, gy, 920, 3);
      c.setLineDash([10, 9]); c.strokeStyle = 'rgba(246,243,234,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(480, 120); c.lineTo(480, gy); c.stroke(); c.setLineDash([]);
      U.label(c, T('中線', 'Line'), 480, 102, COL.dim, 22);
      const a = 360 + shift, b = 600 + shift;
      c.strokeStyle = '#e8dfc0'; c.lineWidth = 7; c.beginPath(); c.moveTo(a - (S.nA - 1) * 112, 246); c.lineTo(b + (S.nB - 1) * 112, 246); c.stroke();
      c.fillStyle = '#ff4d4d'; c.fillRect(473 + shift, 229, 14, 34);
      for (let i = S.nA - 1; i >= 0; i--) person(c, a - i * 112, gy, 1, lean, S.shoeA);
      for (let i = S.nB - 1; i >= 0; i--) person(c, b + i * 112, gy, -1, lean, S.shoeB);
      U.pill(c, team('A') + ' ' + T(SHOE[S.shoeA].zh, SHOE[S.shoeA].en), 200, 44, '#ffe066', 24);
      U.pill(c, team('B') + ' ' + T(SHOE[S.shoeB].zh, SHOE[S.shoeB].en), 760, 44, '#4dd2ff', 24);
      U.pill(c, T('繩張力（兩邊）', 'Tension (both)') + ' ' + Math.round(ten) + ' N', 480, 44, COL.white, 24);
      const K = 300 / 1350;
      [['A', 440, -1, '#ffe066', 390], ['B', 520, 1, '#4dd2ff', 450]].forEach(([s, x, d, col, y]) => {
        const lim = fmax(S, s);
        c.fillStyle = 'rgba(246,243,234,.18)'; c.fillRect(Math.min(x, x + d * lim * K), y - 11, lim * K, 22);
        c.fillStyle = col; c.fillRect(Math.min(x, x + d * ten * K), y - 11, ten * K, 22);
        U.label(c, team(s) + T(' 摩擦力上限 ', ' limit ') + lim + ' N', d < 0 ? 40 : 920, y + 34, col, 22, d < 0 ? 'left' : 'right');
      });
      if (S.done) U.pill(c, w ? team(w) + T(' 贏了！', ' wins!') : T('平手，誰也拉不動誰', 'A draw'), 480, 505, COL.green, 26);
    },
    result(S) {
      const t = tmax(S), w = winner(S);
      const base = T('甲上限 ' + fmax(S, 'A') + ' N、乙上限 ' + fmax(S, 'B') + ' N；繩張力最多到 ' + t + ' N。', 'Limits: A ' + fmax(S, 'A') + ' N, B ' + fmax(S, 'B') + ' N. Tension can reach ' + t + ' N.');
      if (!S.done) return '<div class="lw-big lw-y">' + T('先猜猜看：誰會贏？', 'Guess first: who wins?') + '</div>';
      return '<div class="lw-big lw-ok">' + (w ? team(w) + T(' 贏', ' wins') : T('平手', 'Draw')) + '</div><div>' + base + T('兩隊受到的繩力相同，差別在腳下。', ' Both feel the same pull; the difference is underfoot.') + '</div>';
    },
    snapshot: S => ({ nA: S.nA, nB: S.nB, done: S.done })
  });
})();
