/* ==================================================================
   kinematics_2_drive_1223_v1.js ｜ 往北再往南：平均速率與平均速度（drive）
   4 步：1 往北 2 小時（0→+200 km）　2 往南 3 小時（+200→−100 km）　3 位移 −100 km　4 平均速率 100／平均速度 −20（向南）
   依賴：W5 → K2 → AnimBar。直立的南北數線：上北（＋）下南（−），醫院＝0；車從上方俯視。
   位置、里程、時間都由同一個時間 h（小時）算出，兩段都是每小時 100 km。
   顏色（與 roundtrip 一致）：位移、位置、速度 青｜路徑長、里程、速率 黃｜往北 綠｜往南 珊瑚
   ================================================================== */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K2) return;
  const C = K2.C, L = K2.L, T = K2.text, ease = W5.ease, clamp01 = W5.clamp01, lerp = W5.lerp, TAU = Math.PI * 2;
  const seg = (u, a, b) => clamp01((u - a) / (b - a)), fin = (u, a) => ease(seg(u, a, a + 0.5));
  const STEPS = [10, 12, 12.5, 15], STARTS = [0, 10, 22, 34.5], TOTAL = 49.5;
  const pos = h => h <= 2 ? 100 * h : 200 - 100 * (h - 2);
  const AX = 138, RX = 236, Y0 = 356, K = 1.25, Y = p => Y0 - K * p;           /* 數線 x、道路中心 x、醫院的 y、每 km 像素 */
  const NX = 304, SX = 334, TX = 546;                                         /* 往北箭頭、往南箭頭、右側文字 */

  /* 俯視小車：車頭朝上（北）；turn＝0 朝北、1 朝南 */
  function carTop(c, x, y, turn, sc, a) {
    K2.withA(c, a, () => {
      c.save(); c.translate(x, y); c.rotate(Math.PI * turn); c.scale(sc, sc);
      c.fillStyle = '#0b1a15'; [[-20, -22], [14, -22], [-20, 10], [14, 10]].forEach(q => c.fillRect(q[0], q[1], 6, 13));
      c.fillStyle = C.a; W5.rr(c, -17, -32, 34, 64, 10); c.fill();
      c.fillStyle = '#17332a'; c.beginPath(); c.moveTo(-13, -10); c.lineTo(-10, -19); c.lineTo(10, -19); c.lineTo(13, -10); c.closePath(); c.fill();
      c.fillRect(-11, 16, 22, 7);
      c.fillStyle = C.key; c.fillRect(-14, -32, 7, 5); c.fillRect(7, -32, 7, 5);
      c.restore();
    });
  }
  function hospital(c, x, y) {
    c.fillStyle = '#48675d'; c.fillRect(x - 46, y - 30, 92, 56);
    c.fillStyle = '#6fae9a'; c.fillRect(x - 24, y - 58, 48, 84);
    c.fillStyle = C.white; W5.rr(c, x - 16, y - 52, 32, 32, 5); c.fill();
    c.fillStyle = '#ff4d4d'; c.fillRect(x - 4, y - 48, 8, 24); c.fillRect(x - 12, y - 40, 24, 8);
    c.fillStyle = 'rgba(255,224,102,0.75)'; [-40, 32].forEach(d => { c.fillRect(x + d, y - 20, 8, 8); c.fillRect(x + d, y - 4, 8, 8); });
    c.fillStyle = '#17332a'; c.fillRect(x - 9, y + 2, 18, 24);
  }
  /* 地圖：直路、醫院、南北數線（沒有動的東西） */
  function map(c, a) {
    K2.withA(c, a, () => {
      c.fillStyle = 'rgba(246,243,234,0.08)'; c.fillRect(RX - 32, 52, 64, 466); c.fillRect(RX + 32, Y0 - 12, 120, 24);
      c.strokeStyle = C.muted; c.lineWidth = 2; [-32, 32].forEach(d => { c.beginPath(); c.moveTo(RX + d, 52); c.lineTo(RX + d, 518); c.stroke(); });
      c.save(); c.setLineDash([14, 14]); c.strokeStyle = 'rgba(255,224,102,0.35)'; c.beginPath(); c.moveTo(RX, 52); c.lineTo(RX, 518); c.stroke(); c.restore();
      hospital(c, 420, Y0); T(c, L('醫院', 'Hospital'), 420, Y0 + 46, { size: 24 });
      W5.arrow(c, AX, 518, AX, 50, C.white, 3, 16);
      [200, 100, 0, -100].forEach(p => {
        c.strokeStyle = C.white; c.lineWidth = 3; c.beginPath(); c.moveTo(AX - 8, Y(p)); c.lineTo(AX + 8, Y(p)); c.stroke();
        T(c, p > 0 ? '+' + p : p < 0 ? '−' + -p : '0', AX - 18, Y(p), { align: 'right', size: 24, color: p ? C.muted : C.white });
      });
      T(c, L('北 ＋', 'N  +'), AX - 18, 58, { align: 'right', size: 26, color: C.a });
      T(c, L('南 −', 'S  −'), AX - 18, 514, { align: 'right', size: 26, color: C.c });
      T(c, 'km', AX + 14, 518, { align: 'left', size: 22, color: C.muted });
    });
  }
  function arr(c, x, p0, p1, col, a, w) { if (Math.abs(p1 - p0) * K > 20) K2.withA(c, a, () => W5.arrow(c, x, Y(p0), x, Y(p1), col, w || 9, 24)); }
  function track(c, p, a) {                                                    /* 車的位置對到數線 */
    K2.withA(c, a, () => { c.save(); c.setLineDash([5, 6]); c.strokeStyle = C.x; c.lineWidth = 2; c.beginPath(); c.moveTo(AX, Y(p)); c.lineTo(RX - 20, Y(p)); c.stroke(); c.restore(); c.fillStyle = C.x; c.beginPath(); c.arc(AX, Y(p), 8, 0, TAU); c.fill(); });
  }
  const sg = p => { p = Math.round(p); return p > 0 ? '+' + p : p < 0 ? '−' + -p : '0'; };
  function meters(c, h, a) {
    K2.withA(c, a, () => [
      ['時間', 'Time', (Math.abs(h - Math.round(h)) < 1e-6 ? Math.round(h) : h.toFixed(1)) + L(' 小時', ' hr'), C.white],
      ['里程計', 'Odometer', Math.round(100 * h) + ' km', C.key],
      ['位置', 'Position', sg(pos(h)) + ' km', C.x]
    ].forEach((q, i) => {
      const y = 44 + i * 82;
      c.fillStyle = '#17332a'; W5.rr(c, TX, y, 374, 70, 14); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.3)'; c.lineWidth = 2; c.stroke();
      T(c, L(q[0], q[1]), TX + 22, y + 35, { align: 'left', color: C.muted }); T(c, q[2], TX + 352, y + 36, { align: 'right', size: 40, color: q[3] });
    }));
  }
  const north = (c, km, a) => T(c, L('往北 ', 'North ') + Math.round(km) + ' km', 358, 170, { align: 'left', size: 26, color: C.a, a });
  const south = (c, km, a) => T(c, L('往南 ', 'South ') + Math.round(km) + ' km', 358, 456, { align: 'left', size: 26, color: C.c, a });

  function drive(c, s, back) {
    const u = s.u, a = back ? 1 : s.k, D = back ? [1.2, 8.4] : [1, 6], q = seg(u, D[0], D[1]), h = back ? 2 + 3 * q : 2 * q, p = pos(h), M = TX + 187;
    map(c, a); meters(c, h, a); track(c, p, a);
    arr(c, NX, 0, back ? 200 : p, C.a, a); north(c, back ? 200 : p, back ? 1 : fin(u, D[0]));
    if (back) { arr(c, SX, 200, p, C.c, 1); south(c, 200 - p, fin(u, D[0])); }
    carTop(c, RX, Y(p), back ? ease(seg(u, 0.2, 1.1)) : 0, 1, a);
    if (back) {
      const over = fin(u, 1.2 + 2 * 2.4);                                      /* 過 0 那一刻 */
      T(c, L('經過醫院，位置變成負的', 'Position is now negative'), M, 334, { size: 28, color: C.c, a: over });
      T(c, L('3 小時往南 300 km', '3 hr south: 300 km'), M, 394, { size: 30, a: fin(u, 8.7) });
      T(c, L('停在醫院南方 100 km', '100 km south of the hospital'), M, 442, { size: L(30, 26), color: C.x, a: fin(u, 9.4) });
    } else {
      T(c, L('往北是正，往南是負', 'North is +, south is −'), M, 334, { size: 28, a: fin(u, 1) });
      T(c, L('2 小時往北 200 km', '2 hr north: 200 km'), M, 394, { size: 30, a: fin(u, 6.3) });
      T(c, L('到了醫院北方 200 km', '200 km north of the hospital'), M, 442, { size: L(30, 26), color: C.x, a: fin(u, 7) });
    }
  }

  /* 步驟 3：往北的 200 km 和往南的前 200 km 同步抵消，剩下 0 → −100 */
  function find(c, s) {
    const u = s.u, q = ease(seg(u, 1.6, 4.2)), top = 200 * (1 - q), g = fin(u, 4.4), x = lerp(SX, NX + 14, g), M = TX + 187;
    map(c, 1); track(c, -100, 1); meters(c, 5, 1 - ease(seg(u, 0, 0.5)));
    arr(c, NX, 0, top, C.a, 1); arr(c, x, top, -100, C.c, 1 - g); arr(c, x, 0, -100, C.x, g, 12);
    north(c, 200, 1 - fin(u, 1.2)); south(c, 300, 1 - fin(u, 1.2));
    carTop(c, RX, Y(-100), 1, 1, 1);
    T(c, L('往北 200，又往南 200', '200 north, then 200 south'), M, 80, { size: 28, a: fin(u, 1) });
    T(c, L('剛好回到醫院', 'brings him back to the hospital'), M, 122, { size: L(28, 24), a: fin(u, 1.5) });
    T(c, L('再多往南 100 km', 'Then 100 km further south'), M, 172, { size: 28, color: C.c, a: fin(u, 4.4) });
    T(c, L('位移', 'Displacement'), 358, 440, { align: 'left', size: 26, color: C.x, a: g });
    T(c, '−100 km', 358, 474, { align: 'left', size: 26, color: C.x, a: g });
    T(c, L('位移＝終點位置 − 起點位置', 'Displacement = end − start'), M, 262, { size: 28, a: fin(u, 5.6) });
    T(c, L('＝(−100) − 0', '= (−100) − 0'), M, 316, { size: 32, a: fin(u, 6.6) });
    T(c, L('＝−100 km', '= −100 km'), M, 378, { size: 46, color: C.x, a: fin(u, 7.6) });
    T(c, L('負號的意思是「向南」', 'Minus means “south”'), M, 450, { size: 28, color: C.c, a: fin(u, 8.6) });
  }

  function frac(c, x, y, w, up, dn, col, a) {
    K2.withA(c, a, () => {
      T(c, up, x, y - 24, { size: 26, color: col }); T(c, dn, x, y + 27, { size: 26, color: col });
      c.strokeStyle = C.white; c.lineWidth = 3; c.beginPath(); c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.stroke();
    });
  }
  /* 步驟 4：左右並排，小地圖同步重播。左邊留下走過的兩段路，右邊只有醫院指到車的位移箭頭 */
  function answers(c, s) {
    const u = s.u, h = 5 * seg(u, 1, 5), p = pos(h);
    [0, 1].forEach(i => {
      const x0 = i ? 492 : 40, col = i ? C.x : C.key, rx = x0 + 62, Z = 290, k = 0.75, y = v => Z - k * v, fx = x0 + 288, d = i ? 3.4 : 0;
      K2.withA(c, s.k, () => {
        c.fillStyle = '#17332a'; W5.rr(c, x0, 42, 428, 404, 16); c.fill(); c.strokeStyle = W5.rgba(col, 0.6); c.lineWidth = 2; c.stroke();
        T(c, i ? L('平均速度', 'Average velocity') : L('平均速率', 'Average speed'), x0 + 214, 74, { size: 32, color: col });
        c.fillStyle = 'rgba(246,243,234,0.10)'; c.fillRect(rx - 18, 122, 36, 280);
        T(c, L('北', 'N'), rx, 106, { size: 22, color: C.a }); T(c, L('南', 'S'), rx, 420, { size: 22, color: C.c }); T(c, '0', rx - 38, Z, { size: 22 });
        c.strokeStyle = C.white; c.lineWidth = 3; c.beginPath(); c.moveTo(rx - 24, Z); c.lineTo(rx + 24, Z); c.stroke();
        const ar = (x, a, b, q, w) => { if (Math.abs(a - b) * k > 16) W5.arrow(c, x, y(a), x, y(b), q, w, 18); };
        if (i) ar(rx + 38, 0, p, col, 9); else { ar(rx + 34, 0, h > 2 ? 200 : p, C.a, 7); if (h > 2) ar(rx + 54, 200, p, C.c, 7); }
        carTop(c, rx, y(p), ease(seg(h, 1.9, 2.1)), 0.62, 1);
        T(c, (i ? L('總位移 ', 'Displacement ') + sg(p) : L('總路徑長 ', 'Distance ') + Math.round(100 * h)) + ' km', fx, 124, { size: 24, color: col });
      });
      frac(c, fx, 196, 180, i ? L('總位移', 'Displacement') : L('總路徑長', 'Distance'), L('總時間', 'Total time'), C.white, fin(u, 5.3 + d));
      T(c, '=', fx - 122, 292, { size: 30, a: fin(u, 6.2 + d) });
      frac(c, fx, 292, 196, i ? '(200 − 300) km' : '(200 + 300) km', L('5 小時', '5 hr'), col, fin(u, 6.2 + d));
      T(c, i ? '= −20 km/hr' : '= 100 km/hr', fx - 6, 372, { size: 38, color: col, a: fin(u, 7.3 + d) });
      if (i) T(c, L('方向：向南', 'Direction: south'), fx, 418, { size: 26, color: C.c, a: fin(u, 11.2) });
    });
    T(c, L('速率：兩段路相加；速度：看位移，有方向', 'Speed adds both legs; velocity has a direction'), 480, 492, { size: 30, a: fin(u, 12) });
  }

  W5.register('drive', {
    canvas: 'cvs-drive', steps: STEPS,
    draw(c, s) {
      if (s.n === 1) drive(c, s, false); else if (s.n === 2) drive(c, s, true); else if (s.n === 3) find(c, s); else answers(c, s);
      if (window.AnimBar) AnimBar.draw(c, 960, STARTS, TOTAL, s.t);
    }
  });
})();
