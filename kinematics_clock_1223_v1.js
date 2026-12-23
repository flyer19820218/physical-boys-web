/* kinematics_clock_1223_v1.js ｜ kclock：秒針長 10 cm，12 → 3（15 秒）：弧長 15.7 cm、直線 14.1 cm */
(function () {
  'use strict';
  const { COL, ease, seg, label, pill, lerp, TAU, mix } = W5, K = KN;
  const CX = 256, CY = 304, F = 200, L = 130, PX = 512, PW = 424, BX = PX + 24, SC = 23.6;      /* L：針長 px＝10 cm；SC：比較條每公分 px */
  const tip = (a, r) => [CX + (r || L) * Math.sin(a), CY - (r || L) * Math.cos(a)];               /* a 從 12 點起順時針 */
  const Q = Math.PI / 2;

  function face(c) {
    K.layer(c, 'clock', 960, 540, g => {
      let gr = g.createLinearGradient(0, 0, 0, 540); gr.addColorStop(0, '#15332b'); gr.addColorStop(1, '#0f2620'); g.fillStyle = gr; g.fillRect(0, 0, 960, 540);
      g.strokeStyle = 'rgba(163,184,176,0.09)'; g.lineWidth = 2;                                   /* 牆磚 */
      for (let j = 0; j < 13; j++) { g.beginPath(); g.moveTo(0, j * 44); g.lineTo(960, j * 44); g.stroke(); for (let i = 0; i < 12; i++) { const x = i * 88 + (j % 2) * 44; g.beginPath(); g.moveTo(x, j * 44); g.lineTo(x, j * 44 + 44); g.stroke(); } }
      g.fillStyle = 'rgba(6,16,12,0.45)'; g.beginPath(); g.arc(CX + 7, CY + 12, F + 18, 0, TAU); g.fill();
      gr = g.createLinearGradient(CX - F, CY - F, CX + F, CY + F); gr.addColorStop(0, '#d9b878'); gr.addColorStop(0.5, '#8a6a3c'); gr.addColorStop(1, '#c39a58');
      g.fillStyle = gr; g.beginPath(); g.arc(CX, CY, F + 16, 0, TAU); g.fill();
      g.fillStyle = '#4a3a22'; g.beginPath(); g.arc(CX, CY, F + 3, 0, TAU); g.fill();
      gr = g.createRadialGradient(CX - 60, CY - 80, 20, CX, CY, F); gr.addColorStop(0, '#24483e'); gr.addColorStop(1, '#17332a');
      g.fillStyle = gr; g.beginPath(); g.arc(CX, CY, F, 0, TAU); g.fill();
      for (let i = 0; i < 60; i++) { const a = i * TAU / 60, b = i % 5 === 0, p = tip(a, F - 5), q = tip(a, F - (b ? 17 : 11)); g.strokeStyle = b ? '#f6f3ea' : 'rgba(163,184,176,0.8)'; g.lineWidth = b ? 5 : 2; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]); g.stroke(); }
      const hand = (a, r, w) => { const p = tip(a, r); g.strokeStyle = 'rgba(163,184,176,0.55)'; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(CX, CY); g.lineTo(p[0], p[1]); g.stroke(); };
      hand(257.5 * Math.PI / 180, 78, 11); hand(210 * Math.PI / 180, 112, 7);                      /* 8 點 35 分 */
    });
    for (let i = 1; i <= 12; i++) { const p = tip(i * TAU / 12, 161); label(c, '' + i, p[0], p[1] + 1, i % 3 ? COL.dim : COL.white, i % 3 ? 22 : 26, 'center', true); }
  }
  function second(c, a) {
    const p = tip(a), q = tip(a + Math.PI, 30);
    c.save(); c.lineCap = 'round'; c.strokeStyle = 'rgba(6,16,12,0.45)'; c.lineWidth = 6; c.beginPath(); c.moveTo(q[0] + 3, q[1] + 5); c.lineTo(p[0] + 3, p[1] + 5); c.stroke();
    c.strokeStyle = COL.coral; c.lineWidth = 6; c.beginPath(); c.moveTo(q[0], q[1]); c.lineTo(p[0], p[1]); c.stroke();
    c.fillStyle = COL.coral; c.beginPath(); c.arc(CX, CY, 11, 0, TAU); c.fill(); c.fillStyle = '#d9b878'; c.beginPath(); c.arc(CX, CY, 5, 0, TAU); c.fill(); c.restore();
  }
  function arc(c, a1) { const p = [], n = Math.max(2, Math.ceil(a1 / 0.04)); for (let i = 0; i <= n; i++) p.push(tip(a1 * i / n)); K.trail(c, p, 9); }
  const row = (c, y, a, color, t, z) => K.alpha(c, a, () => label(c, t, BX, y, color, z || 28, 'left'));

  W5.register('kclock', {
    canvas: 'cvs-kclock', steps: [4.5, 6, 5, 7.5, 6],
    draw(c, s) {
      const n = s.n, u = s.u;
      face(c); K.panel(c, PX, 84, PW, 432, COL.dim);
      const caps = [['秒針針尖從 12 出發', 'The tip of the second hand starts at 12'], ['走 15 秒，針尖從 12 到 3', 'In 15 s the tip moves from 12 to 3'],
        ['路徑長：針尖畫過的弧', 'Path length: the arc drawn by the tip'], ['位移：從 12 的針尖直直指向 3', 'Displacement: straight from the 12 tip to the 3 tip'],
        ['比一比：弧線比直線長', 'Compare: the arc is longer']][n - 1];
      K.cap(c, s, caps[0], caps[1]);
      const e = k => seg(u, k, k + 0.5);
      /* 一秒跳一格，跟真的秒針一樣 */
      const w = W5.clamp01((u - 0.8) / 3.75) * 15, sec = n === 1 ? 0 : n === 2 ? Math.min(15, Math.floor(w) + ease((w % 1) * 2.5)) : 15, a = sec * TAU / 60;
      const A = tip(0), B = tip(Q);

      if (n >= 4) {
        const t = n === 4 ? ease(seg(u, 2.2, 3)) : 1;
        K.alpha(c, t, () => {
          c.fillStyle = W5.rgba(K.DISP, 0.20); c.beginPath(); c.moveTo(CX, CY); c.lineTo(A[0], A[1]); c.lineTo(B[0], B[1]); c.closePath(); c.fill();
          K.dash(c, CX, CY, A[0], A[1], COL.white, 4);
          c.strokeStyle = COL.white; c.lineWidth = 3; c.strokeRect(CX, CY - 24, 24, 24);
        });
      }
      if (a > 0.01) arc(c, a);
      second(c, a);
      if (n >= 4) {
        const g = n === 4 ? ease(seg(u, 0.6, 1.8)) : 1; K.disp(c, A[0], A[1], lerp(A[0], B[0], g), lerp(A[1], B[1], g), 9);
        if (n === 4) K.alpha(c, e(2.6), () => { label(c, '10 cm', CX - 12, CY - 70, COL.white, 22, 'right'); label(c, '10 cm', CX + 82, CY + 24, COL.white, 22); });
      }
      K.dot(c, A[0], A[1], 9); if (n > 1) { const p = tip(a); K.dot(c, p[0], p[1], 9); }

      if (n === 1) {
        const p = tip(0, L * ease(seg(u, 0.8, 1.6)));
        K.alpha(c, e(0.8), () => { c.save(); c.translate(26, 0); W5.arrow(c, CX, (CY + p[1]) / 2, CX, CY - 4, COL.white, 3, 12); W5.arrow(c, CX, (CY + p[1]) / 2, CX, p[1], COL.white, 3, 12); c.restore(); label(c, '10 cm', CX + 40, CY - 62, COL.white, 26, 'left'); });
        row(c, 126, 1, COL.coral, tr('橘色是秒針', 'Orange: the second hand'), 28); row(c, 174, e(1.2), COL.white, tr('針長 L = 10 cm', 'Length L = 10 cm'), 30);
        row(c, 256, e(2), K.POS, tr('青點是針尖的位置', 'Teal dot: position of the tip')); row(c, 304, e(2), COL.white, tr('現在指向 12', 'Now it points at 12'));
      }
      if (n === 2) {
        row(c, 126, 1, COL.white, tr('經過的時間', 'Time passed')); label(c, Math.round(Math.floor(sec + 0.01)) + ' s', BX, 196, K.POS, 60, 'left', true);
        row(c, 290, e(4.6), COL.white, tr('60 秒走一圈', '60 s for one turn')); row(c, 338, e(4.9), COL.white, tr('15 秒走 1/4 圈', '15 s for 1/4 turn'));
        row(c, 398, e(5.2), K.PATH, tr('黃線是針尖走過的弧', 'Yellow: the arc it traced'));
      }
      if (n === 3) {
        row(c, 126, e(0.5), K.PATH, tr('弧長＝整圈圓周的 1/4', 'Arc = 1/4 of the circle')); row(c, 190, e(1.2), COL.white, '2π × 10 × 1/4');
        row(c, 238, e(2), COL.white, '≈ 2 × 3.14 × 10 × 1/4'); row(c, 304, e(2.8), K.PATH, '≈ 15.7 cm', 40);
        K.alpha(c, e(3.4), () => pill(c, tr('路徑長 15.7 cm', 'Path 15.7 cm'), PX + PW / 2, 420, K.PATH, 30));
      }
      if (n === 4) {
        row(c, 126, e(0.6), K.DISP, tr('綠箭頭：位移', 'Green arrow: displacement')); row(c, 184, e(2.6), COL.white, tr('直角三角形，兩股都 10 cm', 'Right triangle, legs 10 cm'), 27);
        row(c, 246, e(3.6), COL.white, '√(10² + 10²) = √200', 30); row(c, 298, e(4.4), COL.white, '= 10√2', 30); row(c, 356, e(5), K.DISP, '≈ 14.1 cm', 40);
        K.alpha(c, e(5.6), () => pill(c, tr('位移大小 14.1 cm', 'Displacement 14.1 cm'), PX + PW / 2, 456, K.DISP, 30));
      }
      if (n === 5) {
        const p = ease(seg(u, 0.5, 1.7)), q = ease(seg(u, 1.7, 2.8)), y1 = 176, y2 = 282;
        row(c, 126, 1, K.PATH, tr('路徑長（弧）', 'Path length (arc)')); row(c, 232, e(1.7), K.DISP, tr('位移大小（直線）', 'Displacement (straight)'));
        const g = lerp(0, 15.7 * SC, p); K.bar(c, BX, y1 - 17, g, 34, K.PATH); K.bar(c, BX, y2 - 17, 14.14 * SC * q, 34, K.DISP);
        const inb = (t, y, al) => K.alpha(c, al, () => { c.font = W5.font(24, true); c.fillStyle = COL.deep; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, BX + 150, y + 1); });
        inb('15.7 cm', y1, p * 4 - 3); inb('14.1 cm', y2, q * 4 - 3);
        K.alpha(c, e(3), () => label(c, '15.7 > 14.1', PX + PW / 2, 366, COL.white, 38, 'center', true));
        K.alpha(c, e(3.6), () => pill(c, tr('繞著走比直直走遠', 'The curved way is longer'), PX + PW / 2, 446, COL.white, 28));
      }
    }
  });
})();
