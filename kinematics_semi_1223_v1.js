/* kinematics_semi_1223_v1.js ｜ ksemi：圓形操場 r = 50 m，半圈路徑長 157 m、位移 100 m；一圈 314 m、位移 0 */
(function () {
  'use strict';
  const { COL, ease, seg, label, pill, lerp, TAU, hash } = W5, K = KN;
  const CX = 256, CY = 308, R = 158, HW = 30, PX = 512, PW = 424, BX = PX + 24, SC = 2.36;   /* SC：比較條每公尺幾 px */
  const at = a => [CX + R * Math.cos(a), CY + R * Math.sin(a)];                                  /* A：角度 π；上半圈 π→2π */

  function field(c) {
    K.layer(c, 'semiField', 960, 540, g => {
      const gr = g.createLinearGradient(0, 0, 0, 540); gr.addColorStop(0, '#173a2e'); gr.addColorStop(1, '#12302a'); g.fillStyle = gr; g.fillRect(0, 0, 960, 540);
      for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(80,150,110,0.10)'; g.beginPath(); g.arc(hash(i) * 960, hash(i + 70) * 540, 10 + hash(i + 9) * 22, 0, TAU); g.fill(); }
      [[38, 124], [66, 470], [34, 430], [452, 112], [476, 468], [444, 500], [92, 100], [30, 500]].forEach((p, i) => {     /* 俯視的樹 */
        const r = 17 + hash(i + 2) * 8; g.fillStyle = 'rgba(6,16,12,0.4)'; g.beginPath(); g.arc(p[0] + 4, p[1] + 6, r, 0, TAU); g.fill();
        g.fillStyle = '#255e44'; g.beginPath(); g.arc(p[0], p[1], r, 0, TAU); g.fill(); g.fillStyle = '#34785a'; g.beginPath(); g.arc(p[0] - 4, p[1] - 4, r * 0.6, 0, TAU); g.fill();
      });
      g.fillStyle = 'rgba(6,16,12,0.35)'; g.beginPath(); g.arc(CX + 4, CY + 6, R + HW + 3, 0, TAU); g.fill();
      g.fillStyle = '#9a5038'; g.beginPath(); g.arc(CX, CY, R + HW, 0, TAU); g.fill();
      g.strokeStyle = 'rgba(246,243,234,0.8)'; g.lineWidth = 3; [R + HW, R - HW].forEach(r => { g.beginPath(); g.arc(CX, CY, r, 0, TAU); g.stroke(); });
      g.lineWidth = 1.5; g.strokeStyle = 'rgba(246,243,234,0.45)'; [-10, 10].forEach(d => { g.beginPath(); g.arc(CX, CY, R + d, 0, TAU); g.stroke(); });
      g.save(); g.beginPath(); g.arc(CX, CY, R - HW - 2, 0, TAU); g.clip();
      for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? '#2b6b4b' : '#266243'; g.fillRect(CX - 140 + i * 28, CY - 140, 28, 280); }
      g.strokeStyle = 'rgba(246,243,234,0.30)'; g.lineWidth = 2; g.strokeRect(CX - 88, CY - 58, 176, 116); g.beginPath(); g.moveTo(CX, CY - 58); g.lineTo(CX, CY + 58); g.stroke();
      g.beginPath(); g.arc(CX, CY, 24, 0, TAU); g.stroke(); g.restore();
    });
  }
  function arcPts(a0, a1) { const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.05)), p = []; for (let i = 0; i <= n; i++) p.push(at(lerp(a0, a1, i / n))); return p; }
  /* 把半圓慢慢拉直：q 0＝半圓（貼在跑道上）、1＝直條（左端在 BX, y） */
  function unroll(q, y) {
    const L = lerp(Math.PI * R, 157 * SC, q), th = Math.PI * (1 - q), p = [], n = 60;
    for (let i = 0; i <= n; i++) {
      const v = (i / n - 0.5) * L;
      if (th < 0.01) p.push([v, 0]); else { const r = L / th, a = v / r; p.push([r * Math.sin(a), r * (1 - Math.cos(a))]); }
    }
    const mx = lerp(CX, BX + 157 * SC / 2, ease(q)), my = lerp(CY - R, y, ease(q));                /* 弧頂的位置 */
    return p.map(v => [mx + v[0], my + v[1]]);
  }
  const row = (c, y, a, color, t, z) => K.alpha(c, a, () => label(c, t, BX, y, color, z || 28, 'left'));

  W5.register('ksemi', {
    canvas: 'cvs-ksemi', steps: [4.5, 5.5, 5, 7, 7],
    draw(c, s) {
      const n = s.n, u = s.u, A = at(Math.PI), B = at(0);
      field(c); K.panel(c, PX, 84, PW, 432, COL.dim);
      const caps = [['從 A 出發，沿著圓形跑道跑', 'Leave A and run along the circular track'], ['半圈的路徑長：沿著弧線量', 'Half a lap: measure along the arc'],
        ['位移：從 A 直直指向 B', 'Displacement: straight from A to B'], ['把弧線拉直，跟直線比一比', 'Straighten the arc and compare'],
        ['跑完一圈回到 A：位移是 0', 'A full lap ends at A: zero displacement']][n - 1];
      K.cap(c, s, caps[0], caps[1]);

      const h = n === 1 ? 0 : n === 2 ? ease(seg(u, 0.6, 3.2)) : n === 5 ? 1 + ease(seg(u, 0.6, 3.2)) : 1, ang = Math.PI * (1 + h);
      if (n === 1) {
        K.dash(c, CX, CY, B[0], B[1], COL.white, 4); c.fillStyle = COL.white; c.beginPath(); c.arc(CX, CY, 6, 0, TAU); c.fill();
        label(c, 'r = 50 m', CX + 64, CY - 22, COL.white, 24, 'center');
      }
      const dim = n === 4 ? 0.45 : 1;
      if (h > 0.01) K.alpha(c, dim, () => K.trail(c, arcPts(Math.PI, ang), 10));
      const g = n === 3 ? ease(seg(u, 0.6, 1.9)) : n === 4 ? 1 : n === 5 ? 1 - ease(seg(u, 0.6, 3.2)) : 0;
      if (n === 3 || n === 4) K.disp(c, A[0], A[1], lerp(A[0], B[0], g), A[1], 10);
      if (n === 5) { const q = at(ang); if (g > 0.03) K.disp(c, A[0], A[1], q[0], q[1], 10); }
      if (n > 1 && n < 5) K.alpha(c, n === 2 ? seg(u, 3.2, 3.7) : dim, () => label(c, '157 m', CX, CY - R + 58, K.PATH, 28));
      if (n === 3 || n === 4) K.alpha(c, n === 3 ? seg(u, 1.9, 2.4) : 1, () => label(c, '100 m', CX, CY + 32, K.DISP, 28));
      pill(c, 'A', 36, CY, K.POS, 28); pill(c, 'B', 476, CY, K.POS, 28);
      const m = at(ang); K.dot(c, A[0], A[1], 10); if (n < 5) K.dot(c, B[0], B[1], 10);
      const dir = h > 0 && h < 1 ? 1 : h > 1 && h < 2 ? -1 : 1;
      K.avatar(c, m[0], m[1], 24, dir);

      if (n === 1) {
        row(c, 126, 1, COL.white, tr('圓形操場', 'Circular track'), 30); row(c, 172, 1, COL.white, tr('半徑 r = 50 m', 'Radius r = 50 m'));
        row(c, 256, seg(u, 0.8, 1.3), K.PATH, tr('黃線：跑過的路徑長', 'Yellow: path length')); row(c, 302, seg(u, 1.3, 1.8), K.DISP, tr('綠箭頭：位移', 'Green arrow: displacement'));
        row(c, 392, seg(u, 2, 2.5), COL.white, tr('先跑半圈，從 A 到 B', 'First, half a lap: A to B'));
        return;
      }
      if (n < 4) {
        const a = k => n === 2 ? seg(u, k, k + 0.5) : 1;
        row(c, 126, a(1), K.PATH, tr('路徑長＝半圓的弧長', 'Path = half the circle'), 28); row(c, 174, a(3.1), COL.white, 'πr ≈ 3.14 × 50');
        row(c, 226, a(3.8), K.PATH, '≈ 157 m', 36);
        if (n === 3) {
          c.fillStyle = W5.rgba(COL.dim, 0.35); c.fillRect(BX, 278, PW - 48, 2);
          row(c, 326, seg(u, 0.8, 1.3), K.DISP, tr('位移大小＝直徑', 'Displacement = diameter')); row(c, 374, seg(u, 2, 2.5), COL.white, '2r = 2 × 50');
          row(c, 426, seg(u, 2.7, 3.2), K.DISP, '= 100 m', 36); row(c, 478, seg(u, 3.3, 3.8), COL.white, tr('方向：從 A 指向 B', 'Direction: from A to B'), 26);
        }
        return;
      }
      if (n === 4) {
        const y1 = 190, y2 = 292, q = ease(seg(u, 0.7, 2.8)), q2 = ease(seg(u, 3, 4.2));
        row(c, 126, 1, K.PATH, tr('路徑長（弧線拉直）', 'Path (arc, straightened)')); row(c, 340, seg(u, 4.2, 4.6), K.DISP, tr('位移大小（直線）', 'Displacement (straight)'));
        K.trail(c, unroll(q, y1), 14);
        if (u > 3) K.disp(c, lerp(A[0], BX, q2), lerp(CY, y2, q2), lerp(B[0], BX + 100 * SC, q2), lerp(CY, y2, q2), 13);
        K.alpha(c, seg(u, 2.8, 3.2), () => label(c, '157 m', BX + 157 * SC, y1 + 36, K.PATH, 28, 'right'));
        K.alpha(c, seg(u, 4.2, 4.6), () => { row(c, 384, 1, K.DISP, '100 m', 28); K.dash(c, BX + 100 * SC, y1 + 12, BX + 100 * SC, y2 - 18, COL.dim, 2); });
        K.alpha(c, seg(u, 4.9, 5.4), () => pill(c, tr('弧線比直線長', 'The arc is longer'), PX + PW / 2, 456, COL.white, 30));
        return;
      }
      const e = k => seg(u, k, k + 0.5);
      row(c, 126, e(0.6), K.PATH, tr('一圈的路徑長', 'Path for a full lap')); row(c, 174, e(2.6), COL.white, '2πr ≈ 2 × 3.14 × 50'); row(c, 226, e(3.4), K.PATH, '≈ 314 m', 36);
      c.fillStyle = W5.rgba(COL.dim, 0.35); c.fillRect(BX, 278, PW - 48, 2);
      row(c, 326, e(4), COL.white, tr('終點和起點都是 A', 'Start and finish are both A')); row(c, 378, e(4.6), K.DISP, tr('位移 = 0', 'Displacement = 0'), 36);
      row(c, 446, e(5.3), COL.white, tr('跑了很遠，位置沒有改變', 'A long run, same position'), 26);
    }
  });
})();
