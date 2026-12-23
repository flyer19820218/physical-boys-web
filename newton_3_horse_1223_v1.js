/* newton_3 ｜ n3horse 馬拉車（4 步）：1 馬拉車、車拉馬　2 只看車　3 只看馬　4 受力者不同，不能抵消
   力的長度（示意，同一比例尺）：馬車互拉 T＝120 px（兩支嚴格等長）、地面對車的阻力 60 px、地面向前推馬 190 px。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, A, fin, seg, ease } = N3;
  const GY = 424, TT = 120, FR = 60, FG = 190, TAU = Math.PI * 2;

  function road(c, sh) {
    N3.outdoor(c, 384, { shift: -sh, top: '#6d9150', bot: '#38542f' });
    /* 籬笆：往後移動，看得出車在走 */
    c.fillStyle = '#c9ad7c'; const o = ((-sh * 0.8) % 80 + 80) % 80;
    for (let x = o - 80; x < 980; x += 80) { c.fillRect(x, 338, 10, 52); } c.fillRect(0, 348, 960, 7); c.fillRect(0, 368, 960, 7);
    const g = c.createLinearGradient(0, 404, 0, 470); g.addColorStop(0, '#b89464'); g.addColorStop(1, '#8a6a42'); c.fillStyle = g; c.fillRect(0, 404, 960, 66);
    c.fillStyle = 'rgba(70,46,20,0.4)'; for (let i = 0; i < 46; i++) { const x = ((960 * N3.hash(i) - sh) % 1000 + 1000) % 1000 - 20; c.beginPath(); c.ellipse(x, 410 + 54 * N3.hash(i + 70), 4 + 5 * N3.hash(i + 30), 2, 0, 0, TAU); c.fill(); }
  }
  /* 一條腿：髖(x,y)、大腿 L1、小腿 L2；ph 步相。著地時蹄往後蹬、離地時收腿往前 */
  function leg(c, x, y, ph, hind, col, gy) {
    const q = ((ph % 1) + 1) % 1, st = 0.6; let fx, fy;
    if (q < st) { fx = 34 - 68 * (q / st); fy = 0; } else { const r = (q - st) / (1 - st); fx = -34 + 68 * ease(r); fy = -26 * Math.sin(r * Math.PI); }
    const tx = x + fx, ty = gy - 8 + fy, L1 = (gy - 8 - y) * 0.53, L2 = (gy - 8 - y) * 0.55, dx = tx - x, dy = ty - y, d = Math.min(Math.hypot(dx, dy), L1 + L2 - 0.5), a = (d * d + L1 * L1 - L2 * L2) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), ux = dx / d, uy = dy / d, b = hind ? -1 : 1;
    const kx = x + ux * a + b * uy * h, ky = y + uy * a - b * ux * h;
    const limb = (pts, w0, w1) => { const [p, r] = pts, an = Math.atan2(r[1] - p[1], r[0] - p[0]) + Math.PI / 2, cx = Math.cos(an), cy = Math.sin(an); c.beginPath(); c.moveTo(p[0] + cx * w0, p[1] + cy * w0); c.lineTo(r[0] + cx * w1, r[1] + cy * w1); c.lineTo(r[0] - cx * w1, r[1] - cy * w1); c.lineTo(p[0] - cx * w0, p[1] - cy * w0); c.closePath(); c.fill(); };
    c.fillStyle = col; limb([[x, y], [kx, ky]], hind ? 21 : 17, 8.5); c.beginPath(); c.arc(kx, ky, 8.8, 0, TAU); c.fill(); limb([[kx, ky], [tx, ty - 6]], 8, 5.5);
    c.fillStyle = '#f0e2c8'; limb([[kx + (tx - kx) * 0.62, ky + (ty - ky) * 0.62], [tx, ty - 4]], 6.4, 6);
    c.fillStyle = '#2b2018'; c.beginPath(); c.moveTo(tx - 7, ty - 5); c.lineTo(tx + 7, ty - 5); c.lineTo(tx + 13, ty + 8); c.lineTo(tx - 9, ty + 8); c.closePath(); c.fill();
    return { x: tx, y: ty + 8, down: q < st };
  }
  /* 馬：朝右；(x) 為軀幹中心；w 步相；回傳胸前套具點與後蹄 */
  function horse(c, x, w, a) {
    const gy = GY, by = gy - 138 + 2.5 * Math.sin(w * TAU * 2), col = '#9a5a30', dk = '#6f3d1f'; let hoof;
    A(c, a == null ? 1 : a, () => {
      N3.shadow(c, x + 10, gy + 2, 132);
      leg(c, x - 72, by + 18, w + 0.5, true, dk, gy - 4); leg(c, x + 70, by + 20, w + 0.75, false, dk, gy - 4);
      /* 尾巴 */
      const sw = 7 * Math.sin(w * TAU); c.fillStyle = '#33211a'; c.beginPath(); c.moveTo(x - 100, by - 26); c.bezierCurveTo(x - 138, by - 26, x - 136 + sw, by + 30, x - 128 + sw, by + 78); c.bezierCurveTo(x - 118 + sw, by + 40, x - 112, by + 14, x - 98, by - 6); c.closePath(); c.fill();
      const g = c.createLinearGradient(0, by - 60, 0, by + 50); g.addColorStop(0, '#c67c47'); g.addColorStop(0.5, col); g.addColorStop(1, '#71401f');
      const nod = 4 * Math.sin(w * TAU * 2 + 0.8);
      c.fillStyle = g; c.strokeStyle = '#43240f'; c.lineWidth = 2.6; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(x - 104, by - 14);
      c.bezierCurveTo(x - 104, by - 50, x - 66, by - 58, x - 40, by - 46); c.bezierCurveTo(x - 6, by - 36, x + 22, by - 42, x + 46, by - 54);
      c.bezierCurveTo(x + 74, by - 72, x + 92, by - 110, x + 112, by - 132 + nod);                       /* 頸背 */
      c.lineTo(x + 118, by - 152 + nod); c.lineTo(x + 128, by - 134 + nod);                                 /* 耳 */
      c.bezierCurveTo(x + 146, by - 128 + nod, x + 166, by - 100 + nod, x + 180, by - 82 + nod);           /* 額→鼻 */
      c.bezierCurveTo(x + 190, by - 68 + nod, x + 176, by - 56 + nod, x + 162, by - 62 + nod);             /* 口鼻 */
      c.bezierCurveTo(x + 148, by - 66 + nod, x + 138, by - 78 + nod, x + 128, by - 78 + nod);             /* 下顎 */
      c.bezierCurveTo(x + 116, by - 52, x + 112, by - 24, x + 104, by + 2);                                 /* 喉→胸 */
      c.bezierCurveTo(x + 98, by + 30, x + 76, by + 38, x + 50, by + 36); c.bezierCurveTo(x + 10, by + 46, x - 30, by + 42, x - 54, by + 32); c.bezierCurveTo(x - 82, by + 36, x - 106, by + 18, x - 104, by - 14); c.closePath(); c.fill(); c.stroke();
      /* 鬃毛 */
      c.fillStyle = '#33211a'; c.beginPath(); c.moveTo(x + 122, by - 146 + nod); c.bezierCurveTo(x + 92, by - 142 + nod, x + 60, by - 96, x + 42, by - 54); c.bezierCurveTo(x + 58, by - 56, x + 66, by - 58, x + 72, by - 48); c.bezierCurveTo(x + 78, by - 74, x + 92, by - 72, x + 92, by - 84); c.bezierCurveTo(x + 104, by - 96, x + 112, by - 104, x + 118, by - 122 + nod); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(x + 120, by - 142 + nod); c.quadraticCurveTo(x + 142, by - 130 + nod, x + 140, by - 108 + nod); c.quadraticCurveTo(x + 130, by - 118 + nod, x + 118, by - 128 + nod); c.fill();
      /* 臉 */
      c.fillStyle = '#1e140e'; c.beginPath(); c.ellipse(x + 143, by - 104 + nod, 4.6, 5.6, 0.3, 0, TAU); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.arc(x + 144.5, by - 106 + nod, 1.6, 0, TAU); c.fill();
      c.fillStyle = '#4b2a16'; c.beginPath(); c.ellipse(x + 176, by - 74 + nod, 3.2, 4.4, 0.6, 0, TAU); c.fill();
      c.strokeStyle = '#4b2a16'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 176, by - 62 + nod); c.quadraticCurveTo(x + 168, by - 66 + nod, x + 162, by - 70 + nod); c.stroke();
      hoof = leg(c, x - 78, by + 14, w, true, col, gy); leg(c, x + 76, by + 18, w + 0.25, false, col, gy);
      /* 臀與肩的肌肉蓋住腿根 */
      c.fillStyle = col; c.beginPath(); c.ellipse(x - 74, by + 2, 30, 32, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 76, by + 4, 24, 30, 0, 0, TAU); c.fill();
      c.fillStyle = 'rgba(255,214,170,0.22)'; c.beginPath(); c.ellipse(x - 78, by - 14, 19, 13, -0.4, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x + 70, by - 12, 14, 12, 0, 0, TAU); c.fill();
      /* 套具 */
      c.strokeStyle = '#f0c14a'; c.lineWidth = 9; c.beginPath(); c.moveTo(x + 50, by - 52); c.quadraticCurveTo(x + 86, by - 24, x + 90, by + 26); c.stroke(); c.strokeStyle = '#7a4a12'; c.lineWidth = 2; c.stroke();
      c.strokeStyle = '#5a3414'; c.lineWidth = 6; c.beginPath(); c.moveTo(x + 86, by + 2); c.lineTo(x - 112, by + 12); c.stroke(); c.beginPath(); c.moveTo(x - 6, by - 40); c.quadraticCurveTo(x - 2, by, x - 4, by + 42); c.stroke();
      /* 籠頭 */
      c.strokeStyle = '#5a3414'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(x + 128, by - 128 + nod); c.lineTo(x + 136, by - 80 + nod); c.moveTo(x + 165, by - 98 + nod); c.lineTo(x + 153, by - 66 + nod); c.moveTo(x + 133, by - 94 + nod); c.lineTo(x + 160, by - 82 + nod); c.stroke();
    });
    return { tx: x - 112, ty: by + 12, hoof };
  }
  /* 木車：x＝車廂左緣、dist 輪子滾動；轅桿接到 hx */
  function wagon(c, x, dist, hx, hy, a) {
    A(c, a == null ? 1 : a, () => {
      const y = GY - 62; N3.shadow(c, x + 112, GY + 2, 128);
      N3.line(c, [[x + 210, y + 4], [hx, hy]], '#4a2c10', 11); N3.line(c, [[x + 210, y + 2], [hx, hy - 1]], '#b98246', 6);
      /* 乾草 */
      c.fillStyle = '#d9b34e'; [[36, -92, 34], [84, -106, 44], [138, -104, 42], [184, -90, 32]].forEach(q => { c.beginPath(); c.arc(x + q[0], y + q[1] + 24, q[2], 0, TAU); c.fill(); });
      c.strokeStyle = '#a88124'; c.lineWidth = 2; for (let i = 0; i < 44; i++) { const px = x + 12 + 200 * N3.hash(i), py = y - 116 + 52 * N3.hash(i + 50) + 0.0016 * (px - x - 112) * (px - x - 112), r = N3.hash(i + 99) * 3; c.beginPath(); c.moveTo(px, py + 12); c.lineTo(px + 13 * Math.cos(r), py + 12 + 9 * Math.sin(r)); c.stroke(); }
      const g = c.createLinearGradient(0, y - 60, 0, y + 6); g.addColorStop(0, '#c98d4c'); g.addColorStop(1, '#7f5122'); c.fillStyle = g; c.beginPath(); c.moveTo(x - 6, y - 60); c.lineTo(x + 230, y - 60); c.lineTo(x + 218, y + 6); c.lineTo(x + 6, y + 6); c.closePath(); c.fill(); c.strokeStyle = '#4a2c10'; c.lineWidth = 3; c.stroke();
      c.lineWidth = 2; [-38, -16].forEach(k => { c.beginPath(); c.moveTo(x, y + k); c.lineTo(x + 224, y + k); c.stroke(); }); [56, 112, 168].forEach(k => { c.fillStyle = '#6b431b'; c.fillRect(x + k - 5, y - 62, 10, 68); });
      [[50, 48], [176, 48]].forEach(q => { const R = q[1], wx = x + q[0], wy = GY - R; c.save(); c.translate(wx, wy); c.rotate(dist / R);
        c.strokeStyle = '#3f260e'; c.lineWidth = 11; c.beginPath(); c.arc(0, 0, R - 5.5, 0, TAU); c.stroke(); c.strokeStyle = '#a9713a'; c.lineWidth = 6; c.beginPath(); c.arc(0, 0, R - 6.5, 0, TAU); c.stroke();
        for (let i = 0; i < 8; i++) { c.rotate(TAU / 8); c.strokeStyle = '#8a5828'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R + 9); c.stroke(); } c.fillStyle = '#f0c14a'; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.strokeStyle = '#3f260e'; c.lineWidth = 2; c.stroke(); c.restore(); });
    });
  }
  const WX = 120, HX = 632;
  function rig(c, sh, aw, ah) { const w = sh / 113; road(c, sh); const by = GY - 138 + 2.5 * Math.sin(w * TAU * 2); wagon(c, WX, sh, HX - 112, by + 12, aw); return horse(c, HX, w, ah); }
  const JY = GY - 128;

  function step1(c, s) {
    const u = s.u, sh = 110 * u, r = rig(c, sh, 1, 1), a = fin(u, 1.2), b = fin(u, 2.4);
    N3.force(c, 336, JY + 28, TT, 0, C.it, { a }); N3.force(c, r.tx + 30, JY - 14, -TT, 0, C.me, { a: b });
    P(c, a, L('馬拉車（受力者：車）', 'Horse pulls cart (on cart)'), 196, 152, C.it, 24); P(c, b, L('車拉馬（受力者：馬）', 'Cart pulls horse (on horse)'), 478, 202, C.me, 24);
    N3.title(c, 1, L('馬拉車一直往前走', 'A horse pulls a cart along'));
    N3.cap(c, fin(u, 4), L('兩個力一樣大，為什麼車還會往前？', 'Equal forces: so why does the cart move at all?'));
  }
  function step2(c, s) {
    const u = s.u, sh = 770 + 110 * u + 11 * u * u, dim = 1 - 0.8 * fin(u, 0.2); rig(c, sh, 1, dim);
    N3.force(c, 336, JY + 28, TT, 0, C.it, { a: 1 }); N3.force(c, 170, GY, -FR, 0, C.f, { a: fin(u, 1) });
    P(c, 1, L('馬拉車', 'Horse pulls cart'), 470, 262, C.it, 24, 'left'); P(c, fin(u, 1), L('地面的阻力', 'Drag from ground'), 24, 458, C.f, 24, 'left');
    const g = fin(u, 2.4); N3.force(c, 232, 178, TT - FR, 0, C.g, { a: g }); T(c, g, L('合力向前', 'net force: forward'), 262, 146, C.g, 24);
    N3.title(c, 1, L('只看車：把作用在車上的力找出來', 'Only the cart: find the forces on it'));
    N3.cap(c, fin(u, 3.6), L('往前的拉力比阻力大，車就往前加速', 'Pull beats drag, so the cart speeds up forward'));
  }
  function step3(c, s) {
    const u = s.u, sh = 2214 + 110 * u + 11 * u * u, dim = 1 - 0.8 * fin(u, 0.2), r = rig(c, sh, dim, 1), hx = HX - 84;
    N3.force(c, hx, GY + 2, FG, 0, C.f, { a: fin(u, 1.6) }); N3.force(c, r.tx + 30, JY + 8, -TT, 0, C.me, { a: 1 });
    P(c, 1, L('車拉馬', 'Cart pulls horse'), 420, JY - 40, C.me, 24, 'right');
    N3.A(c, fin(u, 0.6), () => W5.arrow(c, hx - 14, GY + 30, hx - 104, GY + 30, C.white, 4, 14)); T(c, fin(u, 0.6), L('蹄往後蹬', 'hoof kicks back'), hx - 116, GY + 30, C.white, 22, 'right');
    P(c, fin(u, 1.6), L('地面往前推蹄', 'Ground pushes hoof forward'), 758, GY + 38, C.f, 24);
    const g = fin(u, 3); N3.force(c, HX - 60, 176, FG - TT, 0, C.g, { a: g }); T(c, g, L('合力向前', 'net force: forward'), HX - 40, 144, C.g, 24);
    N3.title(c, 1, L('只看馬：馬怎麼往前走？', 'Only the horse: how does it go forward?'));
    N3.cap(c, fin(u, 4.2), L('地面的推力比車的拉力大，馬就往前加速', 'Ground\'s push beats the cart\'s pull: horse speeds up'), C.f, 512);
  }
  function step4(c, s) {
    const u = s.u, sh = 3944 + 110 * u, r = rig(c, sh, 1, 1), a = fin(u, 0.6);
    A(c, a, () => { c.save(); c.setLineDash([12, 9]); c.lineWidth = 4; c.strokeStyle = C.it; W5.rr(c, 92, 118, 366, 330, 18); c.stroke(); c.strokeStyle = C.me; W5.rr(c, 478, 118, 366, 330, 18); c.stroke(); c.restore(); });
    N3.force(c, 336, JY + 28, TT, 0, C.it); N3.force(c, r.tx + 30, JY - 14, -TT, 0, C.me);
    P(c, a, L('黃：作用在車', 'Yellow: on the cart'), 275, 150, C.it, 24); P(c, a, L('青：作用在馬', 'Blue: on horse'), 600, 150, C.me, 24);
    P(c, fin(u, 2), L('一個在車、一個在馬，不能相減', 'One on cart, one on horse: never subtract them'), 480, 86, C.ext, 24);
    N3.title(c, 1, L('再看一次這對作用力與反作用力', 'Look again at this action-reaction pair'));
    N3.cap(c, fin(u, 3.4), L('受力者不同，不能抵消；車看車的，馬看馬的', 'Different objects, no cancelling: treat each alone'));
  }
  W5.register('n3horse', { canvas: 'cvs-n3horse', steps: [7, 7.5, 8.5, 7.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
