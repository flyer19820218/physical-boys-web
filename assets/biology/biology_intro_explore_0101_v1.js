/* ==================================================================
   biology_intro｜科學探究五步動畫（2027-01-01） window.BioExplore
   1 觀察　2 提出問題　3 提出假說　4 設計實驗（三大變因）　5 結果與結論
   學生模式：一次播一步、播完停住；老師講解：從頭連播到底。draw 是純函式（同一秒一定同一畫面）。
   ================================================================== */
(function (root) {
  'use strict';
  const B = root.BioIntro, doc = root.document, cv = doc.getElementById('exploreCanvas'); if (!B || !cv) return;
  const { COL, TAU, tr, lerp, ease, seg, hash, clamp } = B;
  const DUR = [8, 7, 9, 14, 11], START = []; let TOTAL = 0; DUR.forEach(d => { START.push(TOTAL); TOTAL += d; });
  const DIR = 'assets/biology/biotech_ai_1021/';
  const CAP = [
    ['觀察｜發酵後的麵團變大了；切開來看，裡面有許多小洞。', 'Observe | The dough has grown. Cut it open and you find many little holes.'],
    ['提出問題｜麵團裡的小洞是怎麼來的？真的是酵母菌造成的嗎？', 'Ask | Where do the little holes come from? Did yeast really make them?'],
    ['提出假說｜先猜一個可以檢驗的答案：「酵母菌會產生氣體」。如果猜對了，加酵母菌的瓶子，氣球就會膨脹。', 'Hypothesize | Propose an answer that can be tested: "yeast produces gas". If so, the balloon on the flask with yeast should inflate.'],
    ['設計實驗｜兩瓶的水、糖、麵粉等條件都相同，只差「有沒有酵母菌」；再比較氣球膨脹的程度。', 'Design | Water, sugar, flour and other conditions are the same in both flasks. Only the yeast differs. Then compare how much the balloons inflate.'],
    ['結果與結論｜實驗組氣球膨脹，對照組沒有。這個結果支持「酵母菌參與產生氣體」的假說。', 'Result and conclusion | The experimental balloon inflates while the control does not. This supports the hypothesis that yeast contributes to gas production.']
  ];
  const btns = Array.from(doc.querySelectorAll('.bi-step')), cap = doc.getElementById('exploreCaption');
  const S = { T: 0, end: DUR[0], mode: 'step', paused: false, shown: -1 };

  /* 麵團切面：只畫一次，放大鏡用同一張放大 */
  let sec = null;
  function section() {
    if (sec) return sec;
    sec = doc.createElement('canvas'); sec.width = 1200; sec.height = 720; const c = sec.getContext('2d'); c.scale(2, 2);
    const path = () => { c.beginPath(); c.moveTo(14, 322); c.bezierCurveTo(-6, 180, 90, 26, 300, 22); c.bezierCurveTo(510, 26, 606, 180, 586, 322); c.quadraticCurveTo(580, 346, 550, 346); c.lineTo(50, 346); c.quadraticCurveTo(20, 346, 14, 322); c.closePath(); };
    path(); const g = c.createLinearGradient(0, 20, 0, 350); g.addColorStop(0, '#f6ead0'); g.addColorStop(0.6, '#efdfbd'); g.addColorStop(1, '#dcc597'); c.fillStyle = g; c.fill();
    c.save(); c.clip(); const put = [];
    for (let i = 0; i < 2600 && put.length < 250; i++) {
      const r = 2.5 + Math.pow(hash(i + 3), 3.2) * 19, x = 10 + hash(i + 900) * 580, y = 34 + hash(i + 1900) * 306, q = (x - 300) / 285;
      if (y < 46 + 200 * q * q * q * q + r || y > 338 - r || put.some(p => Math.hypot(p[0] - x, p[1] - y) < p[2] + r + 2.5)) continue;
      put.push([x, y, r]);
      c.save(); c.translate(x, y); c.rotate((hash(i) - 0.5) * 1.2); c.scale(1, 0.78 + hash(i + 40) * 0.2);
      const h = c.createRadialGradient(-r * 0.2, -r * 0.35, r * 0.1, 0, 0, r); h.addColorStop(0, '#94703f'); h.addColorStop(0.7, '#b8955f'); h.addColorStop(1, '#d9bf90');
      c.fillStyle = h; c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill();
      c.strokeStyle = 'rgba(255,250,232,0.9)'; c.lineWidth = Math.max(1, r * 0.12); c.beginPath(); c.arc(0, 0.6, r, 0.15 * Math.PI, 0.9 * Math.PI); c.stroke(); c.restore();
    }
    c.restore(); path(); c.strokeStyle = '#fff6df'; c.lineWidth = 5; c.stroke(); c.strokeStyle = 'rgba(140,108,60,0.7)'; c.lineWidth = 1.6; c.stroke();
    return sec;
  }
  const pic = (c, f, x, y, s, a) => { const i = B.img(DIR + f); if (!i || a <= 0) return; c.save(); c.globalAlpha *= a; c.drawImage(i, x - i.naturalWidth * s / 2, y - i.naturalHeight * s / 2, i.naturalWidth * s, i.naturalHeight * s); c.restore(); };
  /* 放大鏡：把切面在 (x,y) 的那一塊放大 m 倍；切面左上角 (sx,sy)、比例 ss（600×360 為 1） */
  function lens(c, x, y, r, m, sx, sy, ss, handle) {
    c.save(); c.lineCap = 'round';
    if (handle) { c.strokeStyle = '#4b3423'; c.lineWidth = r * 0.2; c.beginPath(); c.moveTo(x + r * 0.78, y + r * 0.78); c.lineTo(x + r * 1.45, y + r * 1.45); c.stroke(); c.strokeStyle = 'rgba(214,166,112,0.8)'; c.lineWidth = r * 0.05; c.beginPath(); c.moveTo(x + r * 0.8, y + r * 0.74); c.lineTo(x + r * 1.42, y + r * 1.36); c.stroke(); }
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = '#1b3c33'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.translate(x, y); c.scale(m, m); c.translate(-x, -y); c.drawImage(section(), sx, sy, 600 * ss, 360 * ss); c.restore();
    c.strokeStyle = '#c9d6d6'; c.lineWidth = r * 0.09; c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = r * 0.03; c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = r * 0.07; c.beginPath(); c.arc(x, y, r * 0.84, Math.PI * 1.1, Math.PI * 1.4); c.stroke(); c.restore();
  }
  const bg = (c, s, y) => B.blit(c, s, B.layer(s, 'bg' + y, k => B.bench(k, s.W, s.H, y)));
  const pill = (c, str, x, y, col, z, a) => { if (a <= 0.01) return; z = z || 24; c.save(); c.globalAlpha *= a; c.font = B.font(z); let w = c.measureText(str).width + 30; c.fillStyle = 'rgba(11,26,21,0.88)'; B.rr(c, x - w / 2, y - z * 0.5 - 9, w, z + 18, 12); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); B.text(c, str, x, y + 1, col, z); c.restore(); };

  /* 1 觀察 */
  function s1(c, s, u) {
    const n = s.N; bg(c, s, n ? 330 : 390);
    const bx = n ? 180 : 245, by = n ? 250 : 312, bs = n ? 0.84 : 1.05, k = ease(seg(u, 1.8, 2.4));
    B.shadow(c, bx, by + 135 * bs, 150 * bs);
    pic(c, 'dough_bowl.png', bx, by, bs, 1 - k); pic(c, 'dough_risen.png', bx, by, bs, k);
    pill(c, k < 0.5 ? tr('剛揉好的麵團', 'Fresh dough') : tr('發酵後，變大了', 'After fermenting: bigger'), bx + (n ? 10 : 0), n ? 85 : 118, COL.white, n ? 26 : 24, 1);
    const a = ease(seg(u, 3.2, 4.3)), ss = n ? 0.62 : 0.68, w = 600 * ss, sx = (n ? 330 : 690) - w / 2 + (1 - a) * -90, sy = n ? 415 : 212;
    if (a > 0) {
      c.save(); c.globalAlpha = a; B.shadow(c, sx + w / 2, sy + 352 * ss, w * 0.55); c.drawImage(section(), sx, sy, w, 360 * ss); c.restore();
      pill(c, tr('切開來看', 'Cut open'), sx + w / 2, sy - 30, COL.white, n ? 26 : 24, a * (1 - seg(u, 5.6, 6)));
      const m = ease(seg(u, 4.6, 6.4)); if (m > 0) lens(c, lerp(s.W + 130, sx + w * 0.56, m), lerp(sy - 40, sy + 150 * ss, m), n ? 92 : 98, 2.3, sx, sy, ss, true);
      pill(c, tr('裡面有許多小洞！', 'Lots of little holes!'), sx + w / 2, sy - 34, COL.yellow, n ? 28 : 26, seg(u, 6.2, 6.8));
    }
  }
  /* 2 提出問題 */
  const ITEMS = [['water', '水', 'Water'], ['sugar', '糖', 'Sugar'], ['flour', '麵粉', 'Flour'], ['yeast', '酵母菌', 'Yeast']];
  function s2(c, s, u) {
    const n = s.N; bg(c, s, n ? 590 : 366);
    const x = n ? 300 : 235, y = n ? 210 : 262, r = n ? 150 : 172, ss = 0.68;
    lens(c, x, y, r, 3.1, x - 600 * ss * 0.5, y - 360 * ss * 0.55, ss, false);
    const p = 0.5 + 0.5 * Math.sin(u * 3.4); c.save(); c.shadowColor = 'rgba(11,26,21,0.9)'; c.shadowBlur = 14; B.text(c, '?', x, y + 4, COL.yellow, (n ? 130 : 150) * (0.95 + 0.07 * p) * ease(seg(u, 0.2, 1))); c.restore();
    pill(c, tr('這些小洞怎麼來的？', 'What made these holes?'), n ? 300 : 690, n ? 420 : 118, COL.yellow, n ? 30 : 28, seg(u, 0.8, 1.5));
    pill(c, tr('麵團裡有這些材料：', 'The dough contains:'), n ? 300 : 690, n ? 474 : 180, COL.white, 24, seg(u, 1.6, 2.2));
    ITEMS.forEach((it, i) => {
      const a = ease(seg(u, 2 + i * 0.35, 2.6 + i * 0.35)); if (!a) return;
      const ix = (n ? 84 : 498) + i * (n ? 144 : 128), iy = (n ? 640 : 392) - (1 - a) * 24, hot = Math.floor((u - 3.8) / 0.75) === i || (i === 3 && u >= 6.05);
      c.save(); c.globalAlpha = a;
      if (hot && u > 3.8) { c.fillStyle = 'rgba(253,224,71,0.2)'; c.strokeStyle = COL.yellow; c.lineWidth = 3; B.rr(c, ix - 58, iy - 122, 116, 172, 14); c.fill(); c.stroke(); B.text(c, '?', ix, iy - 96, COL.yellow, 38); }
      if (it[0] === 'water') B.waterBeaker(c, ix, iy, 0.95); else B.jar(c, ix, iy, 1, it[0]);
      B.text(c, tr(it[1], it[2]), ix, iy + 28, COL.white, n ? 27 : 24); c.restore();
    });
  }
  /* 3 提出假說：放大看麵團裡的酵母菌（示意） */
  const CELLS = [[-0.52, 0.18, 0.62, 0.1], [0.08, 0.42, 0.7, -0.5], [0.5, -0.12, 0.6, 0.5], [-0.14, -0.4, 0.55, -0.2]];
  function s3(c, s, u) {
    const n = s.N; bg(c, s, n ? 585 : 455);
    const x = n ? 300 : 250, y = n ? 205 : 250, r = n ? 165 : 182;
    c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.clip(); c.fillStyle = '#e9d8b2'; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    c.strokeStyle = 'rgba(190,158,102,0.55)'; c.lineWidth = 3; for (let i = 0; i < 15; i++) { c.beginPath(); for (let q = -r; q <= r; q += 20) c[q === -r ? 'moveTo' : 'lineTo'](x + q, y - r + i * 27 + Math.sin(q * 0.022 + i * 1.3) * 11); c.stroke(); }
    CELLS.forEach((q, i) => {
      const gx = x + q[0] * r + (i % 2 ? 1 : -1) * 10, gy = y + q[1] * r - 40, g = ease(seg(u, 1.6 + i * 0.35, 6.4)), R = 8 + 40 * g * (0.8 + 0.2 * hash(i));
      if (g > 0) { const h = c.createRadialGradient(gx - R * 0.3, gy - R * 0.3, R * 0.1, gx, gy, R); h.addColorStop(0, 'rgba(255,255,250,0.95)'); h.addColorStop(1, 'rgba(190,226,232,0.72)'); c.fillStyle = h; c.beginPath(); c.arc(gx, gy, R, 0, TAU); c.fill(); c.strokeStyle = 'rgba(120,150,150,0.8)'; c.lineWidth = 2; c.stroke(); }
      const im = B.img(DIR + 'yeast_single.png'); if (im) { c.save(); c.translate(x + q[0] * r, y + q[1] * r + 18); c.rotate(q[3]); c.shadowColor = 'rgba(100,70,30,0.7)'; c.shadowBlur = 8; c.drawImage(im, -48 * q[2] * 1.2, -50 * q[2] * 1.2, 96 * q[2] * 1.2, 101 * q[2] * 1.2); c.restore(); }
    });
    c.restore();
    /* 虛線框＝還只是猜想 */
    c.save(); c.setLineDash([14, 11]); c.lineWidth = 5; c.strokeStyle = COL.yellow; c.beginPath(); c.arc(x, y, r + 4, 0, TAU); c.stroke(); c.restore();
    pill(c, tr('假說：酵母菌會產生氣體', 'Hypothesis: yeast produces gas'), x, y + r + (n ? 34 : 36), COL.yellow, n ? 27 : 24, seg(u, 0.4, 1.1));
    if (seg(u, 2, 2.6)) { B.text(c, tr('酵母菌', 'yeast'), x - 0.52 * r, y + 0.18 * r + 66, COL.white, 23); if (u > 3) B.text(c, tr('氣體', 'gas'), x + 0.5 * r - 10, y - 0.12 * r - 40, COL.white, 23); }
    const a = ease(seg(u, 4.6, 5.6)); if (!a) return;
    const fx = n ? 440 : 710, fy = n ? 535 : 262  , g = ease(seg(u, 6, 8.2));
    c.save(); c.globalAlpha = a; c.setLineDash([12, 10]); c.lineWidth = 3; c.strokeStyle = COL.teal; c.fillStyle = 'rgba(85,233,255,0.06)';
    if (n) B.rr(c, 20, 425, 560, 272, 16); else B.rr(c, 494, 60, 440, 440, 16); c.fill(); c.stroke(); c.setLineDash([]);
    if (n) { [tr('如果假說是對的，', 'If this is right,'), tr('加酵母菌的瓶子，', 'the flask with yeast'), tr('氣球會鼓起來。', 'will inflate its balloon.')].forEach((l, i) => B.text(c, l, 40, 505 + i * 44, i ? COL.white : COL.teal, 26, 'left')); }
    else { B.text(c, tr('如果假說是對的……', 'If this is right...'), 714, 90, COL.teal, 26); B.text(c, tr('加酵母菌的瓶子，氣球會鼓起來', 'the flask with yeast inflates its balloon'), 714, 470, COL.white, B.isEn() ? 21 : 24); }
    c.globalAlpha = a * 0.72; B.flask(c, fx, fy, n ? 0.62 : 0.78, { vol: 1.05, rgb: [224, 206, 170], a: 0.9, gas: g > 0 && g < 1 ? 0.8 : 0.3, foam: 0.7 * g, t: u, ghost: true, balloon: { g: g * (n ? 0.62 : 0.72) } }); c.restore();
  }
  /* 4、5 共用：兩瓶的位置 */
  const lay = s => s.N ? { xa: 150, xb: 450, y: 205, k: 0.98, bench: 420, name: 482 } : { xa: 165, xb: 795, y: 214, k: 1, bench: 418, name: 492 };
  const names = (c, s, L, a) => { const z = s.N ? 28 : 26; c.save(); c.globalAlpha = a; B.text(c, tr('對照組', 'Control group'), L.xa, L.name, COL.white, z); B.text(c, tr('實驗組', B.isEn() && s.N ? 'Test group' : 'Experimental group'), L.xb, L.name, COL.white, z); c.restore(); };
  const three = (s, i) => s.N ? [300, 512 + i * 68, 570] : [480, 92 + i * 112, 356];
  function vcard(c, s, i, t, l, col, a) {
    const p = three(s, i);
    if (s.N) { if (a <= 0.01) return; c.save(); c.globalAlpha *= a; c.fillStyle = 'rgba(11,26,21,0.9)'; B.rr(c, p[0] - 285, p[1], 570, 60, 12); c.fill(); c.strokeStyle = col; c.lineWidth = 2.5; c.stroke(); let z = 26; c.font = B.font(z); while (z > 19 && c.measureText(t + ' ' + l).width > 540) c.font = B.font(--z); const w = c.measureText(t + ' ').width, tot = c.measureText(t + ' ' + l).width; B.text(c, t, p[0] - tot / 2, p[1] + 31, col, z, 'left'); B.text(c, l, p[0] - tot / 2 + w, p[1] + 31, COL.white, z, 'left'); c.restore(); }
    else B.card(c, p[0], p[1], p[2], t, [l], col, a, 23);
  }
  const base = { vol: 1.05, rgb: [236, 226, 202], a: 0.92 };
  function s4(c, s, u) {
    const L = lay(s); bg(c, s, L.bench);
    const y = ease(seg(u, 4.6, 6.2)), hang = ease(seg(u, 8, 9.6));
    const bl = side => hang > 0 ? { g: 0, dy: -(1 - hang) * 90, sway: Math.sin(u * 5) * 0.07 * (1 - seg(u, 9.6, 11)), side } : null;
    c.save(); c.globalAlpha = 1;
    /* 相同的部分：青色光圈 */
    const same = ease(seg(u, 0.6, 1.2)) * (1 - seg(u, 3.2, 3.8)); if (same > 0) [L.xa, L.xb].forEach(x => { c.save(); c.globalAlpha = same * (0.55 + 0.3 * Math.sin(u * 5)); c.strokeStyle = COL.teal; c.lineWidth = 5; c.beginPath(); c.ellipse(x, L.y + 213 * L.k, 122 * L.k, 50 * L.k, 0, 0, TAU); c.stroke(); c.restore(); });
    const fa = Object.assign({ t: u, balloon: bl(-1) }, base), fb = Object.assign({ t: u, balloon: bl(1) }, base, { rgb: [lerp(236, 224, y), lerp(226, 206, y), lerp(202, 170, y)] });
    const surf = B.surfY(1.05) * L.k + L.y; B.flask(c, L.xa, L.y, L.k, fa);
    /* 只有右瓶加酵母菌 */
    const sp = seg(u, 3.8, 7.2); const pr = seg(sp, 0.25, 0.72);
    if (sp > 0 && sp < 1) B.powder(c, L.xb, L.y - 24, surf, 'yeast', pr, u, L.k);
    B.flask(c, L.xb, L.y, L.k, fb);
    if (sp > 0 && sp < 1) { const e = ease(seg(sp, 0, 0.25)) * (1 - ease(seg(sp, 0.78, 1))); c.save(); c.globalAlpha = Math.min(1, e * 3); B.spoon(c, L.xb - (1 - e) * 120, L.y - 26 - (1 - e) * 50, lerp(-0.05, 0.55, ease(seg(sp, 0.22, 0.6))) * e, 'yeast', 1 - pr, L.k); c.restore(); }
    c.restore(); names(c, s, L, seg(u, 0, 0.6));
    vcard(c, s, 0, tr('控制變因', 'Controlled'), tr('水、糖、麵粉等，兩瓶都相同', 'water, sugar, flour: the same'), COL.teal, seg(u, 0.8, 1.5));
    vcard(c, s, 1, tr('操作變因', 'Manipulated'), tr('有沒有酵母菌（只改這一個）', 'yeast or no yeast'), COL.yellow, seg(u, 4, 4.7));
    vcard(c, s, 2, tr('應變變因', 'Responding'), tr('氣球膨脹的程度', 'how much the balloon inflates'), COL.coral, seg(u, 9.6, 10.3));
    const r = seg(u, 9.8, 10.4); if (r > 0) [[L.xa, -1], [L.xb, 1]].forEach(q => { c.save(); c.globalAlpha = r * (0.6 + 0.4 * Math.sin(u * 5)); c.strokeStyle = COL.coral; c.lineWidth = 4; c.setLineDash([10, 8]); c.beginPath(); c.ellipse(q[0] + q[1] * 28 * L.k, L.y + 4, 64 * L.k, 62 * L.k, 0, 0, TAU); c.stroke(); c.restore(); });
  }
  function s5(c, s, u) {
    const L = lay(s); bg(c, s, L.bench);
    const g = ease(seg(u, 1, 6.4)), act = u < 6.8 ? seg(u, 0.4, 1.4) : 0.35;
    B.flask(c, L.xa, L.y, L.k, Object.assign({ t: u, balloon: { g: 0, side: -1 } }, base));
    B.flask(c, L.xb, L.y, L.k, Object.assign({}, base, { rgb: [224, 206, 170], t: u, gas: act, foam: 0.9 * g, balloon: { g: g * 0.98, side: 1, sway: 0 } }));
    names(c, s, L, 1);
    const ck = 1 - (s.N ? 0 : seg(u, 6.4, 6.9)); B.clock(c, s.N ? 300 : 480, s.N ? 122 : 190, s.N ? 44 : 74, 24 * seg(u, 0.4, 6.4), ck);
    if (ck > 0) { c.save(); c.globalAlpha = ck; B.text(c, tr('時間快轉', 'Time-lapse'), s.N ? 300 : 480, s.N ? 194 : 300, COL.white, 24); c.restore(); }
    if (s.N) {
      B.card(c, 300, 512, 570, '', [tr('結果：實驗組氣球膨脹，對照組沒有', 'Result: only the test balloon inflated')], COL.coral, seg(u, 6.6, 7.3), 26);
      B.card(c, 300, 582, 570, tr('結論：支持假說', 'Conclusion: supports the hypothesis'), [tr('酵母菌參與產生氣體', 'yeast contributes to gas production')], COL.green, seg(u, 8, 8.8), 26);
    } else {
      B.card(c, 480, 96, 356, tr('結果', 'Result'), [tr('實驗組的氣球膨脹', 'Experimental: inflated'), tr('對照組沒有膨脹', 'Control: did not inflate')], COL.coral, seg(u, 6.9, 7.6), 24);
      B.card(c, 480, 258, 356, tr('結論：支持假說', 'Supports the hypothesis'), [tr('酵母菌參與', 'yeast contributes to'), tr('產生氣體', 'gas production')], COL.green, seg(u, 8.2, 9), 24);
    }
  }
  const DRAW = [s1, s2, s3, s4, s5];
  const stepOf = T => { let i = 0; while (i < 4 && T >= START[i + 1] - 1e-6) i++; return i; };

  const st = B.stage({
    canvas: cv, size: w => (w < 560 ? { W: 600, H: 720 } : { W: 960, H: 540 }),
    frame(c, dt, s) {
      s.N = s.W < 900;
      if (!S.paused) { S.T += dt; if (S.T >= S.end - 0.001) { S.T = S.end - 0.001; S.paused = true; if (S.mode === 'tour') S.over = true; } }
      const i = stepOf(S.T); c.save(); c.clearRect(0, 0, s.W, s.H); DRAW[i](c, s, S.T - START[i]); c.restore();
      root.AnimBar.draw(c, s.W, START, TOTAL, S.T); sync(i); return !S.paused;
    }
  });
  function sync(i) {
    if (S.shown === i) return; S.shown = i;
    btns.forEach((b, k) => { b.classList.toggle('active', k === i); b.setAttribute('aria-pressed', String(k === i)); });
    cap.textContent = tr(CAP[i][0], CAP[i][1]);
  }
  function go(i, dur) { S.T = START[i]; S.end = dur || START[i] + DUR[i]; S.paused = false; S.over = false; st.wake(); }
  btns.forEach((b, i) => b.addEventListener('click', () => go(i, S.mode === 'tour' ? TOTAL : 0)));
  B.onLang(() => { S.shown = -1; sync(stepOf(S.T)); }); sync(0);

  root.BioExplore = {
    tour() { S.mode = 'tour'; go(0, TOTAL); }, student() { S.mode = 'step'; go(0); },
    toggle() { if (S.over) return; S.paused = !S.paused; st.wake(); }, paused: () => S.paused && !S.over, over: () => !!S.over, progress: () => S.T / TOTAL,
    seek(sec) { S.T = clamp(sec, 0, TOTAL - 0.01); S.end = S.T; S.paused = true; st.wake(); }, state: S
  };
})(window);
