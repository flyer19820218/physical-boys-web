/* kinematics_4 ｜ k4strip 剪貼紙帶（4 步）：1 每段時間相同　2 剪開紙帶　3 並排貼起來　4 看出 v-t 圖
   由靜止起的等加速紙帶：每 0.1 s 走 1、3、5、7、9 cm；全程同一比例尺 CM px／cm，紙條只平移、旋轉，不縮放。
   直立紙條寬 W0＝0.1 s，長度÷0.1 s＝平均速度 10、30、50、70、90 cm/s；頂端中點連線 v＝200t（cm/s）。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.K4) return;
  const { L, T, P, C, A, fin, seg, line } = K4, ease = W5.ease, lerp = W5.lerp;
  const CM = 32, W0 = 64, LEN = [1, 3, 5, 7, 9], CUM = [0, 1, 4, 9, 16, 25];
  const XR = 880, YT = 200, GX = 140, GY = 444;
  const TINT = ['#fff3d6', '#fbe9c4', '#fff3d6', '#fbe9c4', '#fff3d6'];

  /* 一段紙條：中心 (x,y)、旋轉 r；長度沿水平方向，右端＝較早的點 */
  function strip(c, i, x, y, r, al) {
    const w = LEN[i] * CM;
    c.save(); c.translate(x, y); c.rotate(r);
    c.fillStyle = 'rgba(5,18,14,0.35)'; c.fillRect(-w / 2 + 3, -W0 / 2 + 3, w, W0);
    c.fillStyle = TINT[i]; c.fillRect(-w / 2, -W0 / 2, w, W0);
    c.beginPath(); c.rect(-w / 2, -W0 / 2, w, W0); c.clip();
    K4.dot(c, -w / 2, 0, 7.5); K4.dot(c, w / 2, 0, 7.5);
    c.strokeStyle = '#a8986a'; c.lineWidth = 3; c.strokeRect(-w / 2, -W0 / 2, w, W0);
    c.restore();
  }
  const cx = i => XR - (CUM[i] + LEN[i] / 2) * CM;             /* 第 i 段在紙帶上的中心 x */
  const spread = i => (2 - i) * 12;                            /* 剪開後拉開一點 */

  /* 剪刀：刀尖在 (x,y)，朝上；op 張開角 */
  function scissors(c, x, y, op) {
    c.save(); c.translate(x, y + 44);
    [-1, 1].forEach(d => {
      c.save(); c.rotate(d * op);
      const g = c.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, '#8fa1ae'); g.addColorStop(0.5, '#f2f6f8'); g.addColorStop(1, '#9aabb7');
      c.fillStyle = g; c.beginPath(); c.moveTo(0, -46); c.lineTo(d * 7, -6); c.lineTo(d * 3, 8); c.lineTo(-d * 4, 8); c.lineTo(-d * 3, -6); c.closePath(); c.fill();
      c.strokeStyle = C.cord; c.lineWidth = 7; c.beginPath(); c.moveTo(-d * 1, 8); c.lineTo(-d * 8, 24); c.stroke();
      c.beginPath(); c.ellipse(-d * 13, 39, 9, 14, d * 0.3, 0, 7); c.stroke();
      c.restore();
    });
    c.fillStyle = '#44525d'; c.beginPath(); c.arc(0, 2, 4, 0, 7); c.fill();
    c.restore();
  }

  function whole(c, y, ringT) {
    K4.tape(c, 30, 930, y, W0);
    CUM.forEach((q, k) => K4.dot(c, XR - q * CM, y, 7.5, k === ringT ? { ring: C.key } : null));
  }

  function step1(c, s) {
    const u = s.u, y = YT;
    whole(c, y, 0);
    A(c, 1, () => W5.arrow(c, XR, 60, 640, 60, C.key, 4, 15));
    T(c, 1, L('往左讀，時間越來越晚', 'Reading left = later in time'), 622, 60, C.key, 24, 'right');
    T(c, 1, L('第一點', 'First dot'), XR, 104, C.key, 24);
    T(c, 1, L('（由靜止開始）', '(starts from rest)'), XR - 60, 136, C.white, 22, 'right');
    T(c, fin(u, 0.4, 0.4), L('時間', 'Time'), 36, 128, C.key, 22, 'left');
    T(c, fin(u, 0.4, 0.4), L('長度', 'Length'), 36, 338, C.x, 22, 'left');
    LEN.forEach((n, i) => {
      const a = fin(u, 0.6 + i * 0.75, 0.4), x1 = XR - CUM[i] * CM - 2, x0 = XR - CUM[i + 1] * CM + 2;
      A(c, a, () => { K4.brace(c, x0, x1, y + 42, 1, C.key, 3, 14); });
      T(c, a, '0.1 s', (x0 + x1) / 2 + (i ? 0 : 14), y + 74, C.key, 22);
      A(c, a, () => { if (i) K4.span(c, x0, y + 104, x1, y + 104, C.x, 3); else line(c, [[x0, y + 104], [x1, y + 104]], C.x, 4); });
      T(c, a, n + ' cm', (x0 + x1) / 2, y + 134, C.x, 24);
    });
    P(c, fin(u, 4.8, 0.5), L('每一段的時間都是 0.1 s', 'Every section lasts 0.1 s'), 480, 412, C.key, 26);
    P(c, fin(u, 5.6, 0.5), L('長度卻是 1、3、5、7、9 cm，越來越長', 'but lengths are 1, 3, 5, 7, 9 cm: growing'), 480, 472, C.x, 26);
  }

  function step2(c, s) {
    const u = s.u, y = YT, T0 = 0.5, D = 0.85;
    const cutK = k => seg(u, T0 + k * D, T0 + k * D + 0.62), done = u >= T0 + 6 * D, g = ease((u - T0 - 6 * D) / 0.7);
    if (!done) {
      whole(c, y, -1);
      for (let k = 0; k < 6; k++) {
        const x = XR - CUM[k] * CM, q = cutK(k);
        if (u < T0 + k * D + 0.62) line(c, [[x, y - 46], [x, y + 46]], C.v, 2.5, [7, 6]);
        if (q > 0) line(c, [[x, y + W0 / 2], [x, y + W0 / 2 - W0 * q]], '#0d201a', 5);
      }
      const k = Math.min(5, Math.max(0, Math.floor((u - T0) / D))), q = cutK(k), nx = XR - CUM[Math.min(5, k + 1)] * CM, x = XR - CUM[k] * CM;
      const mv = ease(seg(u, T0 + k * D + 0.62, T0 + (k + 1) * D));
      scissors(c, lerp(x, nx, mv), y + W0 / 2 + 6 - (W0 + 4) * (mv > 0 ? 1 - mv : q), 0.12 + 0.2 * Math.abs(Math.cos(q * 9)));
    } else {
      LEN.forEach((n, i) => strip(c, i, cx(i) + spread(i) * g, y, 0));
      A(c, 1 - g, () => { K4.tape(c, XR + 3, 930, y, W0); K4.tape(c, 30, XR - 25 * CM - 3, y, W0); });
    }
    P(c, 1, L('在每個點上剪一刀', 'Cut at every dot'), 480, 74, C.white, 26);
    LEN.forEach((n, i) => {
      const a = fin(u, T0 + (i + 1) * D + 0.7, 0.4), x = cx(i) + spread(i) * (done ? g : 0);
      T(c, a, n + ' cm', x, y - 56, C.x, 24);
      T(c, a, L('第 ' + (i + 1) + ' 段', 'No.' + (i + 1)), x + (i === 0 ? 16 : 0), y + 134, C.white, 22);
      A(c, a, () => line(c, [[x, y + 40], [x, y + 112]], 'rgba(246,243,234,0.45)', 2, [4, 5]));
    });
    K4.cap(c, fin(u, 6.7, 0.5), L('剪成 5 段，每段都是 0.1 s 走的距離', '5 strips: each is the distance moved in 0.1 s'), C.key, 430);
  }

  const colX = i => GX + W0 * (i + 0.5);
  const X = t => GX + t * 10 * W0, Y = v => GY - v / 10 * CM;

  function baseAxis(c, a) {
    A(c, a, () => {
      W5.arrow(c, GX, GY, GX + 5 * W0 + 62, GY, C.white, 3, 13);
      W5.arrow(c, GX, GY, GX, 112, C.white, 3, 13);
    });
    for (let k = 0; k <= 5; k++) T(c, a, k ? '0.' + k : '0', X(k / 10), GY + 20, C.white, 22);
    T(c, a, L('時間 (s)', 'Time (s)'), GX + 5 * W0 + 74, GY + 20, C.white, 22, 'left');
  }

  function step3(c, s) {
    const u = s.u, up = ease(seg(u, 0.1, 0.9)), ty = lerp(YT, 76, up), T0 = 1.3, D = 0.95;
    baseAxis(c, fin(u, 0.7, 0.5));
    for (let i = 4; i >= 0; i--) {
      const q = ease(seg(u, T0 + i * D, T0 + i * D + 0.85)), h = LEN[i] * CM;
      strip(c, i, lerp(cx(i) + spread(i), colX(i), q), lerp(ty, GY - h / 2, q), q * Math.PI / 2);
    }
    LEN.forEach((n, i) => T(c, fin(u, T0 + i * D + 0.8, 0.3), n + ' cm', colX(i), GY - n * CM - 18, C.x, 22));
    P(c, fin(u, 5.9, 0.5), L('先剪下的（較早）排左邊', 'Earlier strips go on the left'), 726, 200, C.white, 24);
    P(c, fin(u, 6.3, 0.5), L('底部對齊，比長短', 'Line up the bottoms'), 726, 262, C.white, 24);
    P(c, fin(u, 6.7, 0.5), L('紙條寬＝0.1 s', 'Strip width = 0.1 s'), 726, 324, C.key, 24);
    K4.cap(c, fin(u, 7.1, 0.5), L('紙條一條比一條長：每 0.1 s 走得越來越遠', 'Each strip is longer: farther every 0.1 s'), C.key, 506);
  }

  function step4(c, s) {
    const u = s.u;
    baseAxis(c, 1);
    LEN.forEach((n, i) => strip(c, i, colX(i), GY - n * CM / 2, Math.PI / 2));
    /* 縱軸：長度 → 速度 */
    const aL = 1 - fin(u, 1.5, 0.5), aV = fin(u, 2.1, 0.5);
    T(c, aL, L('長度 (cm)', 'Length (cm)'), 20, 90, C.x, 22, 'left');
    T(c, aV, L('平均速度 (cm/s)', 'Average speed (cm/s)'), 20, 90, C.v, 22, 'left');
    LEN.forEach(n => {
      const y = GY - n * CM;
      line(c, [[GX - 7, y], [GX, y]], C.white, 3);
      T(c, aL, String(n), GX - 14, y, C.x, 24, 'right');
      T(c, aV, String(n * 10), GX - 14, y, C.v, 24, 'right');
    });
    /* 右側換算 */
    const x0 = 548;
    T(c, fin(u, 0.5, 0.5), L('長度 ÷ 0.1 s ＝ 平均速度', 'Length ÷ 0.1 s = average speed'), x0, 90, C.key, 24, 'left');
    LEN.forEach((n, i) => {
      const a = fin(u, 1 + i * 0.35, 0.4), y = 136 + i * 36;
      T(c, a, n + ' cm', x0 + 66, y, C.x, 24, 'right');
      T(c, a, '÷ 0.1 s ＝', x0 + 80, y, C.white, 24, 'left');
      T(c, a, n * 10 + ' cm/s', x0 + 308, y, C.v, 24, 'right');
    });
    /* 頂端中點、連線（v＝200 t，過原點） */
    LEN.forEach((n, i) => { const a = fin(u, 3.4 + i * 0.25, 0.3); A(c, a, () => { W5.ball(c, colX(i), Y(n * 10), 9, C.v); c.strokeStyle = '#ffffff'; c.lineWidth = 2; c.beginPath(); c.arc(colX(i), Y(n * 10), 9, 0, 7); c.stroke(); }); });
    const q = seg(u, 4.9, 5.9);
    if (q > 0) line(c, [[X(0), Y(0)], [X(0.5 * q), Y(100 * q)]], C.v, 5);
    P(c, fin(u, 3.4, 0.5), L('頂端中點連成一直線', 'Join the top midpoints'), x0 + 184, 338, C.v, 24);
    P(c, fin(u, 6, 0.5), L('v-t 圖是直線：等加速度', 'Straight v-t line: constant a'), x0 + 184, 390, C.a, 24);
    K4.cap(c, fin(u, 6.8, 0.5), L('a ＝ 100 cm/s ÷ 0.5 s ＝ 200 cm/s² ＝ 2 m/s²', 'a = 100 cm/s ÷ 0.5 s = 200 cm/s² = 2 m/s²'), C.a, 506);
  }

  W5.register('k4strip', { canvas: 'cvs-k4strip', steps: [8, 8.5, 9, 9], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
