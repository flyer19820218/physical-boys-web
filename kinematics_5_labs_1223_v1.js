/* kinematics_5_labs_1223_v1.js ｜ 四座動手做：抽氣落體、接直尺、鉛直上拋預測、煞車測試。依賴 organics_1_labkit（window.M4Lab）。 */
(function () {
  'use strict';
  if (!window.M4Lab) return;
  const { make, T, U, COL } = M4Lab;
  const RED = '#ef6a5a', BLUE = '#5fb0ff', TAU = Math.PI * 2;
  const line = (c, x0, y0, x1, y1, col, lw, dash) => { c.save(); c.strokeStyle = col; c.lineWidth = lw || 3; c.lineCap = 'round'; if (dash) c.setLineDash(dash); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); c.restore(); };
  const big = s => '<div class="lw-big lw-c">' + s + '</div>';

  /* 畫布內滑桿 */
  const SX0 = 260, SX1 = 780;
  function slider(c, y, val, min, max, name, text) {
    const x = SX0 + (val - min) / (max - min) * (SX1 - SX0);
    line(c, SX0, y, SX1, y, 'rgba(246,243,234,.28)', 10); line(c, SX0, y, x, y, COL.teal, 10);
    c.beginPath(); c.arc(x, y, 19, 0, TAU); c.fillStyle = COL.teal; c.fill(); c.lineWidth = 4; c.strokeStyle = '#fff'; c.stroke();
    U.label(c, name, SX0 - 34, y, COL.teal, 24, 'right'); U.label(c, text, SX1 + 34, y, COL.white, 24, 'left', true);
  }
  const slideVal = (x, min, max, step) => Math.round((min + U.clamp((x - SX0) / (SX1 - SX0), 0, 1) * (max - min)) / step) * step;

  /* ── 1 抽氣落體：二次阻力 y(t)＝(vt²/g)·ln cosh(gt/vt)，終端速率與 √空氣密度成反比 ── */
  const G = 9.8, H = 2, TOP = 70, FLOOR = 430;
  const OBJ = { feather: { vt: 1.0, zh: '羽毛', en: 'Feather' }, flat: { vt: 1.5, zh: '攤平的紙', en: 'Flat paper' }, ball: { vt: 6, zh: '紙團', en: 'Paper wad' } };
  const IRON = 80;
  const vtOf = (vt, air) => air > 0 ? vt / Math.sqrt(air / 100) : Infinity;
  function yAt(vt, t) { if (!isFinite(vt)) return 0.5 * G * t * t; const z = G * t / vt; return vt * vt / G * (z > 30 ? z - Math.LN2 : Math.log(Math.cosh(z))); }
  function tFall(vt) { if (!isFinite(vt)) return Math.sqrt(2 * H / G); const k = G * H / (vt * vt); return vt / G * (k > 30 ? k + Math.LN2 : Math.acosh(Math.exp(k))); }
  const reset = S => { S.t = 0; S.run = false; S.done = false; };
  function drawObj(c, kind, x, y) {
    c.save(); c.translate(x, y);
    if (kind === 'iron') { const g = c.createRadialGradient(-7, -25, 3, 0, -18, 20); g.addColorStop(0, '#dfe6ea'); g.addColorStop(1, '#4c5962'); c.fillStyle = g; c.beginPath(); c.arc(0, -18, 18, 0, TAU); c.fill(); }
    else if (kind === 'flat') { c.fillStyle = '#f4eed9'; c.fillRect(-42, -7, 84, 6); }
    else if (kind === 'ball') { c.fillStyle = '#f4eed9'; c.strokeStyle = '#a99f83'; c.lineWidth = 1.5; c.beginPath(); [[-15, -8], [-18, -22], [-6, -34], [9, -31], [18, -20], [13, -5], [0, 0]].forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); c.stroke(); line(c, -12, -22, 4, -14, '#a99f83', 1.5); line(c, 4, -14, 10, -27, '#a99f83', 1.5); }
    else { c.rotate(0.5); c.fillStyle = '#ffe9a8'; c.beginPath(); c.ellipse(0, -16, 9, 28, 0, 0, TAU); c.fill(); line(c, 0, -46, 0, 16, '#b8913f', 2.5); }
    c.restore();
  }
  make({
    key: 'pump', tab: 'tab1', titleZh: '動手做：抽氣落體管', titleEn: 'Try it: the vacuum tube',
    subZh: '選一樣東西和鐵球比賽，拖滑桿決定管內剩多少空氣，先猜再放。', subEn: 'Pick an object to race the iron ball, set how much air is left, guess, then release.',
    tipZh: '挑戰：空氣只剩 10% 時，兩個物體就會同時落地了嗎？', tipEn: 'Challenge: with 10% air left, do they land together?',
    touchNone: true,
    init() { return { obj: 'feather', air: 100, guess: '', t: 0, run: false, done: false, drag: false }; },
    controls(S) {
      return [
        { kind: 'buttons', items: Object.keys(OBJ).map(k => ({ id: k, zh: OBJ[k].zh, en: OBJ[k].en, on() { S.obj = k; reset(S); }, active: () => S.obj === k })) },
        { kind: 'buttons', items: [['iron', '我猜：鐵球先到', 'Guess: iron first'], ['same', '我猜：同時到', 'Guess: together']].map(g => ({ id: 'g' + g[0], zh: g[1], en: g[2], on() { S.guess = g[0]; reset(S); }, active: () => S.guess === g[0] })).concat([{ id: 'go', zh: '放手', en: 'Release', on() { reset(S); S.run = true; } }]) }
      ];
    },
    step(S, dt) { if (!S.run) return false; const end = Math.max(tFall(vtOf(IRON, S.air)), tFall(vtOf(OBJ[S.obj].vt, S.air))); S.t = Math.min(end, S.t + dt * 0.4); if (S.t >= end) { S.run = false; S.done = true; } return true; },
    draw(c, S) {
      c.fillStyle = 'rgba(95,176,255,.06)'; U.rr(c, 300, 30, 360, 420, 22); c.fill(); c.strokeStyle = BLUE; c.lineWidth = 4; c.stroke();
      const n = Math.round(S.air * 0.9);
      c.fillStyle = 'rgba(190,225,255,.55)';
      for (let i = 0; i < n; i++) { const a = Math.sin(i * 127.1) * 43758.5453, b = Math.sin(i * 311.7) * 23421.631; c.beginPath(); c.arc(315 + (a - Math.floor(a)) * 330, 45 + (b - Math.floor(b)) * 390, 3, 0, TAU); c.fill(); }
      line(c, 310, FLOOR, 650, FLOOR, '#c79255', 8);
      const draw = (kind, vt, x) => { const d = Math.min(H, yAt(vtOf(vt, S.air), S.t)); drawObj(c, kind, x, TOP + d / H * (FLOOR - TOP - 4)); };
      draw('iron', IRON, 400); draw(S.obj, OBJ[S.obj].vt, 560);
      U.label(c, T('鐵球', 'Iron ball'), 400, 462, COL.white, 24); U.label(c, T(OBJ[S.obj].zh, OBJ[S.obj].en), 560, 462, COL.white, 24);
      U.pill(c, 't = ' + S.t.toFixed(2) + ' s', 800, 80, COL.white, 28, 'center', true);
      U.label(c, T('高度 2 m', 'Height 2 m'), 150, 80, COL.white, 24); U.label(c, T('慢動作', 'Slow motion'), 150, 116, COL.dim, 22);
      slider(c, 505, S.air, 0, 100, T('管內空氣', 'Air left'), S.air + '%');
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = false; return false; }
      if (type === 'down') { if (Math.abs(y - 505) > 30) return false; S.drag = true; }
      if (!S.drag) return false; S.air = slideVal(x, 0, 100, 10); reset(S); return true;
    },
    result(S) {
      if (!S.done) return big(S.guess ? T('按「放手」看結果', 'Press Release') : T('先猜誰先到，再放手', 'Make a guess, then release'));
      const a = tFall(vtOf(IRON, S.air)), b = tFall(vtOf(OBJ[S.obj].vt, S.air)), same = Math.abs(a - b) < 0.02;
      const ok = S.guess ? ((same && S.guess === 'same') || (!same && S.guess === 'iron') ? T('猜對了！', 'Right! ') : T('和你猜的不一樣。', 'Not what you guessed. ')) : '';
      return big(ok + T('鐵球 ', 'Iron ') + a.toFixed(2) + ' s　' + T(OBJ[S.obj].zh, OBJ[S.obj].en) + ' ' + b.toFixed(2) + ' s') + '<div>' + (S.air === 0 ? T('沒有空氣，兩者同時落地。', 'No air: they land together.') : same ? T('差距小到分不出來。', 'Too close to tell apart.') : T('還有空氣，又輕又寬的東西落得比較慢。', 'With air left, light wide things fall slower.')) + '</div>';
    },
    snapshot: S => ({ air: S.air, t: S.t })
  });

  /* ── 2 接直尺：實際時間，落下距離 d＝½·980·t²（cm） ── */
  const PX = 3, CATCH = 380;
  const now = () => performance.now() / 1000;
  const fallen = t => 490 * t * t;
  make({
    key: 'ruler', tab: 'tab3', titleZh: '動手做：接直尺，測反應時間', titleEn: 'Try it: catch the ruler',
    subZh: '按「準備」，直尺會在你不知道的時刻放開；一看到它掉，立刻點畫面。', subEn: 'Press Ready. The ruler drops at an unknown moment: tap the picture as soon as it moves.',
    tipZh: '用 h＝½gt² 把落下的距離換成時間。觸控與螢幕也有延遲，結果是估計值。', tipEn: 'h = ½gt² turns distance into time. Screen delay means it is an estimate.',
    touchNone: true,
    init() { return { st: 'idle', t0: 0, t: 0, log: [] }; },
    controls(S) { return [{ kind: 'buttons', items: [{ id: 'go', zh: '準備', en: 'Ready', on() { S.st = 'wait'; S.t = 0; S.t0 = now() + 1.5 + Math.random() * 2; } }] }]; },
    step(S) {
      if (S.st === 'wait' && now() >= S.t0) { S.st = 'fall'; S.t0 = now(); }
      if (S.st === 'fall') { S.t = now() - S.t0; if (fallen(S.t) > 100) { S.st = 'miss'; } }
      return S.st === 'wait' || S.st === 'fall';
    },
    pointer(S, type) {
      if (type !== 'down') return false;
      if (S.st === 'wait') { S.st = 'early'; return true; }
      if (S.st !== 'fall') return false;
      S.t = now() - S.t0; if (fallen(S.t) > 100) { S.st = 'miss'; return true; }
      S.st = 'caught'; S.log = S.log.concat([S.t]).slice(-5); return true;
    },
    draw(c, S) {
      const d = S.st === 'miss' ? 130 : (S.st === 'fall' || S.st === 'caught') ? fallen(S.t) : 0, top = CATCH - 100 * PX + d * PX;
      c.fillStyle = '#e6bd84'; c.fillRect(440, top, 80, 100 * PX); c.strokeStyle = '#7d5226'; c.lineWidth = 2; c.strokeRect(440, top, 80, 100 * PX);
      for (let v = 0; v <= 100; v += 5) { const y = top + (100 - v) * PX; line(c, 440, y, v % 10 ? 456 : 468, y, '#3a2a12', 2); if (v % 20 === 0) { c.fillStyle = '#3a2a12'; c.font = '700 20px "JetBrains Mono",monospace'; c.textAlign = 'right'; c.textBaseline = 'middle'; c.fillText(String(v), 514, U.clamp(y, top + 12, top + 100 * PX - 12)); } }
      line(c, 340, CATCH, 620, CATCH, RED, 4, [12, 8]); U.label(c, T('手指位置（0 cm）', 'Fingers (0 cm)'), 330, CATCH, RED, 24, 'right');
      const msg = { idle: ['按下方「準備」', 'Press Ready below'], wait: ['盯住直尺…', 'Watch the ruler…'], fall: ['點！', 'TAP!'], caught: ['接住了', 'Caught'], early: ['太早了，再按一次準備', 'Too early: press Ready'], miss: ['沒接到，再試一次', 'Missed: try again'] }[S.st];
      U.pill(c, T(...msg), 190, 70, S.st === 'fall' ? COL.yellow : COL.white, 28);
      if (S.st === 'caught') { U.pill(c, fallen(S.t).toFixed(1) + ' cm', 770, 70, COL.yellow, 30, 'center', true); U.pill(c, S.t.toFixed(3) + ' s', 770, 135, COL.green, 30, 'center', true); }
      if (S.log.length) { U.label(c, T('最近紀錄', 'Recent'), 790, 220, COL.teal, 24); S.log.forEach((t, i) => U.label(c, (i + 1) + '.  ' + t.toFixed(3) + ' s', 790, 256 + i * 34, COL.white, 24, 'center', true)); }
    },
    result(S) {
      if (!S.log.length) return big(T('還沒有紀錄', 'No record yet'));
      const avg = S.log.reduce((a, b) => a + b, 0) / S.log.length;
      return big(T('平均反應時間 ', 'Average reaction ') + avg.toFixed(3) + ' s') + '<div>' + T('這段時間直尺落下約 ', 'The ruler falls about ') + fallen(avg).toFixed(0) + ' cm。' + T('時間 2 倍，距離 4 倍。', ' Twice the time, four times the distance.') + '</div>';
    },
    snapshot: S => ({ st: S.st, t: S.t })
  });

  /* ── 3 鉛直上拋：先放旗子猜最高點，再拋 ── */
  const GY = 420, K = 8;
  const toss = S => { S.t = 0; S.run = false; S.done = false; };
  make({
    key: 'throwup', tab: 'tab4', titleZh: '動手做：猜猜最高點', titleEn: 'Try it: guess the peak',
    subZh: '調整初速，把黃旗拖到你猜的最高點，再拋球。（取 g = 10，不計空氣阻力）', subEn: 'Set the speed, drag the flag to your guess, then throw. (g = 10, no air.)',
    tipZh: '挑戰：初速變 2 倍，最高點高度和滯空時間各變幾倍？', tipEn: 'Challenge: double the speed — how do height and air time change?',
    touchNone: true,
    init() { return { v0: 20, guess: 10, t: 0, run: false, done: false, drag: null }; },
    controls(S) { return [{ kind: 'buttons', items: [{ id: 'go', zh: '往上拋', en: 'Throw', on() { toss(S); S.run = true; } }, { id: 'back', zh: '收回', en: 'Reset', on() { toss(S); } }] }]; },
    step(S, dt) { if (!S.run) return false; const end = S.v0 / 5; S.t = Math.min(end, S.t + dt); if (S.t >= end) { S.run = false; S.done = true; } return true; },
    draw(c, S) {
      line(c, 200, GY, 640, GY, '#c79255', 8);
      for (let h = 0; h <= 45; h += 5) { const y = GY - h * K; line(c, 200, y, h % 10 ? 210 : 220, y, COL.dim, 2); if (h % 10 === 0) U.label(c, h + ' m', 188, y, COL.dim, 22, 'right', true); }
      line(c, 200, GY, 200, GY - 46 * K, COL.dim, 2);
      const fy = GY - S.guess * K; line(c, 230, fy, 560, fy, COL.yellow, 3, [10, 8]);
      c.fillStyle = COL.yellow; c.beginPath(); c.moveTo(560, fy - 20); c.lineTo(610, fy - 8); c.lineTo(560, fy + 4); c.fill(); line(c, 560, fy - 20, 560, fy + 20, COL.yellow, 4);
      U.label(c, T('猜 ', 'Guess ') + S.guess + ' m', 622, fy - 6, COL.yellow, 24, 'left');
      const h = S.v0 * S.t - 5 * S.t * S.t, v = S.v0 - 10 * S.t, y = GY - h * K - 16, len = v * 3;
      U.ball ? U.ball(c, 390, y, 16, '#fb923c') : (c.fillStyle = '#fb923c', c.beginPath(), c.arc(390, y, 16, 0, TAU), c.fill());
      if (S.run && Math.abs(v) > 1) { line(c, 420, y, 420, y - len, RED, 6); c.fillStyle = RED; c.beginPath(); const s = v > 0 ? 1 : -1; c.moveTo(420, y - len - 12 * s); c.lineTo(410, y - len); c.lineTo(430, y - len); c.fill(); }
      U.pill(c, 't = ' + S.t.toFixed(2) + ' s', 820, 80, COL.white, 26, 'center', true);
      U.pill(c, 'v = ' + v.toFixed(1) + ' m/s', 820, 145, RED, 26, 'center', true);
      U.pill(c, T('高度 ', 'h = ') + h.toFixed(1) + ' m', 820, 210, BLUE, 26, 'center', true);
      U.pill(c, 'a = 10 ↓', 820, 275, COL.green, 26, 'center', true);
      slider(c, 495, S.v0, 10, 30, T('初速', 'Speed'), S.v0 + ' m/s');
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = null; return false; }
      if (type === 'down') S.drag = Math.abs(y - 495) < 30 ? 'v' : (y < 450 ? 'g' : null);
      if (!S.drag) return false;
      if (S.drag === 'v') S.v0 = slideVal(x, 10, 30, 5); else S.guess = U.clamp(Math.round((GY - y) / K), 0, 45);
      toss(S); return true;
    },
    result(S) {
      if (!S.done) return big(T('放好旗子，按「往上拋」', 'Place the flag, then Throw'));
      const H = S.v0 * S.v0 / 20, e = Math.abs(S.guess - H);
      return big(T('最高點 ', 'Peak ') + H.toFixed(1) + ' m　' + T('滯空 ', 'Air time ') + (S.v0 / 5).toFixed(1) + ' s') + '<div>' + (e <= 1.5 ? T('你的旗子放得很準！', 'Great guess!') : T('你猜的和實際差 ', 'Your guess was off by ') + e.toFixed(1) + ' m。') + '</div>';
    },
    snapshot: S => ({ v0: S.v0, t: S.t })
  });

  /* ── 4 煞車測試：d＝v·反應時間＋v²/2a ── */
  const RX = 80, M = 6.4, ROAD = 300, WALL = 60;
  const stopD = S => S.v * S.tr + S.v * S.v / (2 * S.a);
  const stopT = S => S.tr + S.v / S.a;
  const pos = (S, t) => { if (t <= S.tr) return S.v * t; const u = Math.min(t - S.tr, S.v / S.a); return S.v * S.tr + S.v * u - 0.5 * S.a * u * u; };
  const hitT = S => { if (stopD(S) <= WALL) return Infinity; if (S.v * S.tr >= WALL) return WALL / S.v; return S.tr + (S.v - Math.sqrt(S.v * S.v - 2 * S.a * (WALL - S.v * S.tr))) / S.a; };
  make({
    key: 'brake', tab: 'sv-brake', titleZh: '動手做：煞得住嗎？', titleEn: 'Try it: can you stop in time?',
    subZh: '前方 60 公尺有障礙物。改車速、路面和反應時間，再開車測試。', subEn: 'An obstacle is 60 m ahead. Change speed, road and reaction time, then drive.',
    tipZh: '挑戰：溼路又要反應 1 秒時，車速最多多少才煞得住？', tipEn: 'Challenge: on a wet road with 1 s reaction, what is the top safe speed?',
    touchNone: true,
    init() { return { v: 15, a: 5, tr: 0, t: 0, run: false, done: false, drag: false }; },
    controls(S) {
      const b = (id, zh, en, k, val) => ({ id, zh, en, on() { S[k] = val; toss(S); }, active: () => S[k] === val });
      return [
        { kind: 'buttons', items: [b('dry', '乾路', 'Dry road', 'a', 5), b('wet', '溼路', 'Wet road', 'a', 3)] },
        { kind: 'buttons', items: [b('r0', '立刻踩煞車', 'Brake at once', 'tr', 0), b('r1', '反應 1 秒', '1 s reaction', 'tr', 1), { id: 'go', zh: '開車', en: 'Drive', on() { toss(S); S.run = true; } }] }
      ];
    },
    step(S, dt) { if (!S.run) return false; const end = Math.min(stopT(S), hitT(S)); S.t = Math.min(end, S.t + dt); if (S.t >= end) { S.run = false; S.done = true; } return true; },
    draw(c, S) {
      c.fillStyle = S.a === 3 ? '#2b4152' : '#3a3f44'; c.fillRect(0, ROAD - 10, 960, 90);
      line(c, 0, ROAD + 35, 960, ROAD + 35, '#f2ecd9', 3, [22, 18]);
      for (let m = 0; m <= 120; m += 20) { const x = RX + m * M; line(c, x, ROAD + 80, x, ROAD + 94, COL.dim, 2); U.label(c, m + ' m', x, ROAD + 112, COL.dim, 22, 'center', true); }
      const wx = RX + WALL * M; c.fillStyle = RED; c.fillRect(wx + 2, ROAD - 40, 18, 90); c.fillStyle = '#fff'; [0, 1, 2].forEach(i => c.fillRect(wx + 2, ROAD - 30 + i * 30, 18, 10));
      const x = RX + pos(S, S.t) * M, braking = S.t > S.tr && S.run;
      c.fillStyle = BLUE; U.rr(c, x - 70, ROAD - 14, 70, 28, 7); c.fill(); c.fillStyle = '#9fd4ff'; U.rr(c, x - 52, ROAD - 36, 34, 24, 6); c.fill();
      [-56, -14].forEach(dx => { c.fillStyle = '#0b1a15'; c.beginPath(); c.arc(x + dx, ROAD + 16, 11, 0, TAU); c.fill(); c.strokeStyle = '#d5dee4'; c.lineWidth = 3; c.stroke(); });
      if (braking) { c.fillStyle = '#ff4d4d'; c.fillRect(x - 72, ROAD - 8, 7, 12); }
      if (S.done && stopD(S) > WALL) U.pill(c, T('撞上了！', 'Crash!'), wx, ROAD - 80, RED, 30);
      const u = Math.max(0, Math.min(S.t - S.tr, S.v / S.a));
      U.pill(c, 'v = ' + (S.v - S.a * u).toFixed(1) + ' m/s', 300, 70, RED, 28, 'center', true);
      U.pill(c, T('已走 ', 'Distance ') + pos(S, S.t).toFixed(1) + ' m', 660, 70, BLUE, 28, 'center', true);
      U.label(c, T('每秒減速 ', 'Slows by ') + S.a + ' m/s', 480, 135, COL.green, 24);
      slider(c, 495, S.v, 5, 30, T('車速', 'Speed'), (S.v * 3.6).toFixed(0) + ' km/h');
    },
    pointer(S, type, x, y) {
      if (type === 'up') { S.drag = false; return false; }
      if (type === 'down') { if (Math.abs(y - 495) > 30) return false; S.drag = true; }
      if (!S.drag) return false; S.v = slideVal(x, 5, 30, 5); toss(S); return true;
    },
    result(S) {
      if (!S.done) return big(T('按「開車」測試', 'Press Drive'));
      return big(T('停車需要 ', 'Stopping distance ') + stopD(S).toFixed(1) + ' m：' + (stopD(S) <= WALL ? T('煞住了', 'stopped in time') : T('撞上了', 'crash'))) + '<div>' + T('反應時間內走 ', 'While reacting ') + (S.v * S.tr).toFixed(1) + ' m，' + T('煞車走 ', 'braking ') + (S.v * S.v / (2 * S.a)).toFixed(1) + ' m</div>';
    },
    snapshot: S => ({ v: S.v, t: S.t })
  });
})();
