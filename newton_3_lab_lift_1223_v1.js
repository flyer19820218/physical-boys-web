/* 動手做：電梯視重。拉滑桿改電梯加速度（向上為正），N = m(g + a)，50 kg、g = 10。 */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const imgs = {};
  ['normal', 'struggling', 'shocked'].forEach(k => { imgs[k] = new Image(); });
  const N = S => 50 * (10 + S.a);
  const state = S => S.a <= -10 ? [T('完全失重', 'Weightless'), '#f472b6'] : S.a > 0 ? [T('超重', 'Heavier'), '#ff8040'] : S.a < 0 ? [T('失重', 'Lighter'), '#4dd2ff'] : [T('正常', 'Normal'), '#33cc99'];
  let S0;
  make({
    key: 'lift', tab: 'sv-lift',
    titleZh: '動手做：你來開電梯', titleEn: 'Try it: drive the lift',
    subZh: '拉滑桿改加速度（向上為正），看體重計。（50 kg，取 g = 10 m/s²）', subEn: 'Slide to set the acceleration (up is positive) and watch the scale. (50 kg, g = 10 m/s²)',
    tipZh: '挑戰：怎麼讓體重計顯示 25 kgw？', tipEn: 'Challenge: make the scale read 25 kgw.',
    init() { S0 = { a: 0, p: 0 }; return S0; },
    preload() { return Promise.all(Object.keys(imgs).map(k => new Promise(r => { imgs[k].onload = imgs[k].onerror = r; imgs[k].src = 'assets/characters/march/' + k + '.png'; }))); },
    controls() { return [{ kind: 'slider', id: 'a', zh: '電梯加速度', en: 'Acceleration', min: -10, max: 4, step: 1, get: () => S0.a, set(v) { S0.a = v; }, fmt: v => (v > 0 ? '+' : '') + v + ' m/s²' }]; },
    step(S, dt) { if (!S.a) return false; S.p += S.a * dt * 26; return true; },
    draw(c, S) {
      const cx = 240, top = 60, floor = 470;
      /* 井道標記往反方向移動 */
      for (let i = -1; i < 7; i++) { const y = 40 + i * 90 + ((S.p % 90) + 90) % 90; c.fillStyle = 'rgba(246,243,234,.25)'; c.fillRect(40, y, 40, 5); c.fillRect(400, y, 40, 5); }
      c.strokeStyle = S.a <= -10 ? '#f472b6' : '#a3b8b0'; c.lineWidth = 4; c.beginPath(); c.moveTo(cx, 0); c.lineTo(cx, S.a <= -10 ? 24 : top); c.stroke();
      c.fillStyle = 'rgba(246,243,234,.07)'; c.fillRect(110, top, 260, floor - top); c.strokeStyle = COL.white; c.lineWidth = 4; c.strokeRect(110, top, 260, floor - top);
      c.fillStyle = '#0b1a15'; U.rr(c, cx - 75, floor - 34, 150, 30, 8); c.fill();
      U.label(c, (N(S) / 10).toFixed(0) + ' kgw', cx, floor - 19, '#ffe066', 24, 'center', true);
      const k = S.a <= -10 ? 'shocked' : Math.abs(S.a) >= 1 ? 'struggling' : 'normal', im = imgs[k], lift = S.a <= -10 ? 46 : 0;
      if (im.complete && im.naturalWidth) { const h = 250, w = h * im.naturalWidth / im.naturalHeight; c.drawImage(im, cx - w / 2, floor - 34 - h - lift, w, h); }
      const W = 500, K = 0.27, n = N(S), st = state(S);
      U.pill(c, st[0], 700, 50, st[1], 30);
      if (n > 0) U.arrow(c, 590, 300, 590, 300 - n * K, COL.yellow, 9);
      U.arrow(c, 800, 300, 800, 300 + W * K, COL.teal, 9);
      c.fillStyle = COL.white; c.fillRect(540, 299, 320, 3);
      U.label(c, 'N = ' + n + ' N', 590, 468, COL.yellow, 26, 'center', true);
      U.label(c, 'W = 500 N', 800, 468, COL.teal, 26, 'center', true);
      U.label(c, T('支撐力', 'Support'), 590, 505, COL.yellow, 22); U.label(c, T('重力', 'Weight'), 800, 505, COL.teal, 22);
    },
    result(S) {
      return '<div class="lw-big lw-c">N = 50 × (10 ' + (S.a < 0 ? '− ' + (-S.a) : '+ ' + S.a) + ') = ' + N(S) + ' N = ' + (N(S) / 10).toFixed(0) + ' kgw</div><div>' + T('質量一直是 50 kg。合力 N − W = ' + (N(S) - 500) + ' N。', 'Mass stays 50 kg. Net force N − W = ' + (N(S) - 500) + ' N.') + '</div>';
    },
    snapshot: S => ({ a: S.a })
  });
})();
