/* ==================================================================
   生命的尺度｜分頁1 生命尺度旅行（2027-01-01）
   ① 五步動畫：從藍鯨一路縮小到原子。所有物體永遠畫在同一把尺上，長度＝實際長度 × 同一個比例。
   ② 操作畫布 #travelCanvas：學生選的兩個對象放在同一把尺上，切換時尺平滑縮放。
   ================================================================== */
(function (root) {
  'use strict';
  const A = root.ScaleArt, { COL, S, X0, RW, tr, clamp, lerp, es, seg } = A;

  /* ───────── ① 五步動畫 ─────────
     at＝物體左端離尺 0 點多遠（公尺）；縮放中心在尺的 0 點，越大的越往右退場。 */
  const PLACE = [[6, 4.5], [5, 0.7], [4, 6e-5], [3, 3.1e-6], [2, 5e-7], [1, 1.7e-7], [0, 3e-8], [7, 2.1e-10], [8, 0.5e-10]], CY = 268, H = 600;
  const SPAN = [41, 4.9, 3.4e-4, 9.6e-6, 0.62e-6, 0.8e-9], Lg = SPAN.map(Math.log10);
  function tour(c, span, t, o) {
    const k = RW / span, z = A.zoom(); A.bg(c, H); A.dust(c, Math.log10(span), 430, CY);
    c.save(); c.beginPath(); c.rect(0, 0, A.W, 444); c.clip();
    const shown = []; for (const [i, at] of PLACE) { const s = S[i], px = s.m * k, x = X0 + at * k; if (x > A.W || px < 0.5) continue; A.organism(c, i, x, CY, px, t); shown.push([i, x, px]); }
    c.restore();
    A.ruler(c, 448, 30 + 32 * z, span, A.autoUnit(span * 0.3), A.UNIT[A.autoUnit(span * 0.3)]); A.track(c, 541, span, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
    for (const [i, x, px] of shown) { const s = S[i], a = Math.min(seg(px, 62, 110), 1 - seg(px, 760, 980), 1 - seg(x + px / 2, 840, 930)); if (a <= 0) continue;
      const top = CY - px * s.asp / 2, big = s.up, lx = big ? x + px * 0.72 : x + px / 2, y = big ? CY - 30 : Math.max(top - 34 * z - 16, 62);
      A.fade(c, a, () => { A.text(c, tr(s.zh, s.en), lx, y, COL.white, 27, big ? 'left' : 'center'); A.text(c, tr('約 ', '≈ ') + A.sizeOf(i), lx, y + 31 * z, COL.yellow, 26, big ? 'left' : 'center');
        /* 長度線：從物體兩端垂到尺上；站著的人量的是高度 */
        c.strokeStyle = COL.yellow; c.lineWidth = 2.5; if (big) { const hx = x + px * 0.28, t0 = CY - px / 2, b0 = CY + px / 2; c.beginPath(); c.moveTo(hx - 12, t0); c.lineTo(hx + 12, t0); c.moveTo(hx - 12, b0); c.lineTo(hx + 12, b0); c.moveTo(hx, t0); c.lineTo(hx, b0); c.stroke(); }
        else { const yy = Math.min(CY + px * s.asp / 2 + 16, 436); c.beginPath(); c.moveTo(x, yy - 9); c.lineTo(x, yy + 9); c.moveTo(x + px, yy - 9); c.lineTo(x + px, yy + 9); c.moveTo(x, yy); c.lineTo(x + px, yy); c.stroke(); } }); }
    if (o.tiny) A.leader(c, tr(...TINY), 60, 62, X0 + 2, CY, COL.teal, o.tiny, 'left', 260);
    if (o.zoom) A.fade(c, o.zoom[1], () => A.text(c, tr('縮小了 ', 'Down ') + A.times(Math.max(1, o.zoom[0])), 60, 62, COL.teal, 30, 'left', 420));
    A.pill(c, tr('尺全長 ', 'Ruler: ') + A.sizeText(Number(span.toPrecision(2))), 944, 58, COL.teal, 26, 'right');
  }
  const TINY = ['更小的，看不見', 'Smaller: unseen'];
  const step = (i, d, n, cap, hold0) => ({ d, n, cap, draw(c, u) {
    const a = i ? 0.3 : hold0, b = i === 1 ? 6.6 : i ? 4.6 : hold0 + 2.6, q = es(u, a, b), lg = i ? lerp(Lg[i], Lg[i + 1], q) : lerp(Lg[0], Lg[1], q);
    tour(c, 10 ** lg, u + i * 9, { tiny: i < 4 ? seg(u, b + 0.9, b + 1.4) : 0, zoom: [10 ** (Lg[i] - lg), Math.min(seg(u, a + 0.2, a + 0.6), 1 - seg(u, b + 0.4, b + 0.8))] });
  } });
  const steps = [
    step(0, 8.5, ['藍鯨到人', 'Whale to person'], ['大型藍鯨約 33 公尺。把尺換短，才看得清楚站在旁邊的人：身高約 172 公分。藍鯨沒有變，是我們換了一把更短的尺。', 'A large blue whale is about 33 m. A shorter ruler lets us see the person beside it: about 172 cm tall. The whale did not change; we changed the ruler.'], 2.6),
    step(1, 10, ['縮小一萬倍', '10,000× smaller'], ['看下面的軌道：每跨一大格差十倍。連跨四大格，才看得到約 200 微米（0.2 毫米）的草履蟲，牠整隻只有一個細胞。', 'Watch the track below: each major step is ten times. Four steps down we meet a paramecium, about 200 μm (0.2 mm) long and only one cell.']),
    step(2, 8.5, ['進入細胞', 'Inside a cell'], ['再縮小，看到細胞裡的葉綠體（約 5 微米），和約 2 微米長的大腸桿菌。一隻草履蟲的長度，大約可以排 100 隻大腸桿菌。', 'Smaller still: a chloroplast (about 5 μm) and an E. coli cell (about 2 μm). About 100 E. coli would line up along one paramecium.']),
    step(3, 8.5, ['黴漿菌與病毒', 'Mycoplasma, virus'], ['黴漿菌約 0.2 微米，是很小的細胞；病毒約 100 奈米，更小，而且不是細胞。', 'A mycoplasma, about 0.2 μm, is a very small cell. A virus, about 100 nm, is smaller still and is not a cell.']),
    step(4, 9, ['分子與原子', 'Molecules, atoms'], ['最後到了水分子（約 0.3 奈米）和氫原子（約 0.1 奈米）。藍鯨、草履蟲、細菌和病毒，全都是由原子組成的。', 'Finally, a water molecule (about 0.3 nm) and a hydrogen atom (about 0.1 nm). Whales, paramecia, bacteria and viruses are all made of atoms.'])
  ];

  /* ───────── ② 操作畫布：選的對象在上（黃）、比較對象在下（青） ───────── */
  const L = root.LifeScale, V = { log: null, pos: {}, t: 0 }, LANE = [[96], [290]], LCOL = [COL.yellow, COL.teal];
  function lane(c, i, px, n, k, a) {
    const s = S[i], z = A.zoom(), cy = lerp(LANE[0][0], LANE[1][0], n), col = n < 0.5 ? LCOL[0] : LCOL[1], top = cy - 82, bot = cy + 82; if (a <= 0.01) return;
    A.fade(c, a, () => {
      c.save(); c.beginPath(); c.rect(0, top - 3, A.W, bot - top + 6); c.clip(); if (px < 30000) A.organism(c, i, X0, cy, px, V.t); else { c.fillStyle = s.col; c.fillRect(X0, top, RW, bot - top); } c.restore();
      const w = Math.min(px, RW), by = bot + 12; c.strokeStyle = col;
      if (px >= 6) { c.fillStyle = col; c.fillRect(X0, by - 4, w, 8); c.lineWidth = 2.5; c.beginPath(); c.moveTo(X0, by - 11); c.lineTo(X0, by + 11); if (px <= RW) { c.moveTo(X0 + px, by - 11); c.lineTo(X0 + px, by + 11); } c.stroke();
        if (px <= RW && n < 0.5) { c.save(); c.globalAlpha *= 0.55; c.setLineDash([7, 7]); c.beginPath(); c.moveTo(X0 + px, by + 11); c.lineTo(X0 + px, 412); c.stroke(); c.restore(); } else if (px <= RW) { c.beginPath(); c.moveTo(X0 + px, by + 11); c.lineTo(X0 + px, 412); c.stroke(); } }
      const ly = cy - (px > RW ? 46 : 18) * z; A.text(c, tr(s.zh, s.en), 936, ly, col, 29, 'right', 330); A.text(c, tr('約 ', '≈ ') + A.sizeOf(i), 936, ly + 35 * z, col, 29, 'right', 330);
      if (px < 14) { const fx = X0 + Math.max(px, 1) + 8; A.arrow(c, fx + 62, cy, fx, cy, 9, col); const s2 = tr('再放大約 ', 'Zoom in about ') + A.times(160 / (px * Math.max(s.asp, 0.25))) + tr('才看得清楚', ' to see it'); c.fillStyle = '#1f453c'; A.rr(c, fx + 68, cy - 38 * z, Math.min(640, A.width(c, s2, 26 * z)) + 16, 76 * z, 10); c.fill(); A.text(c, px < 1 ? tr('太小，看不見', 'Too small to see') : tr('在這裡，很小', 'Here, very small'), fx + 76, cy - 18 * z, col, 27, 'left', 760); A.text(c, s2, fx + 76, cy + 18 * z, COL.white, 26, 'left', 640); }
      else if (px > RW) A.pill(c, tr('太長，超出這把尺', 'Too long for this ruler') + ' →', 936, cy + 46 * z, col, 26, 'right', 1, 600);
      if (s.up && px >= 50 && px <= RW) A.text(c, tr('身高＝下面這條線的長度', 'Height = length of the line below'), X0 + px + 18, cy + 40, col, 24, 'left', 640 - px);
    });
  }
  const travel = { H, live: true, draw(c, dt) {
    const s = L.getState().state, first = V.log == null; V.t += dt; if (first) V.log = s.logSpan; const d = s.logSpan - V.log, far = Math.abs(d);
    if (dt) V.log = far < 0.002 ? s.logSpan : V.log + Math.sign(d) * Math.min(far, dt * clamp(far * 3.4, 0.25, 3.2));
    const same = s.selected === s.reference; S.slice(0, 7).forEach((_, i) => { const p = V.pos[i] || (V.pos[i] = { a: 0, n: 1 }), on = i === s.selected ? 0 : i === s.reference ? 1 : -1, e = 1 - Math.exp(-dt * 5); if (on >= 0 && p.a < 0.02) p.n = on; if (first && on >= 0) p.a = 1; p.a += ((on >= 0 ? 1 : 0) - p.a) * e; if (on >= 0) p.n += (on - p.n) * e; if (Math.abs(p.n - on) < 0.01 && on >= 0) p.n = on; });
    const span = 10 ** V.log, k = RW / span, z = A.zoom(); A.bg(c, H); A.dust(c, V.log, 412, 193);
    c.fillStyle = 'rgba(246,243,234,0.05)'; for (const l of LANE) { A.rr(c, 14, l[0] - 86, 932, 186, 12); c.fill(); }
    for (const i of Object.keys(V.pos).sort((a, b) => V.pos[a].n - V.pos[b].n)) lane(c, +i, S[i].m * k, V.pos[i].n, k, V.pos[i].a); if (same) lane(c, s.selected, S[s.selected].m * k, 1, k, V.pos[s.selected].a);
    const u = A.autoUnit(span * 0.3); A.ruler(c, 412, 30 + 32 * z, span, u, A.UNIT[u]); A.track(c, 532, span, [s.selected, s.reference]);
  } };

  root.ScaleScenes = { tours: { 0: { title: ['尺度旅行：從藍鯨一路縮小到原子', 'A journey: from a whale down to an atom'], note: ['原創示意動畫：長度依同一把尺按比例畫；顏色和內部構造經過簡化，不是照片。', 'Original teaching animation: lengths are drawn to the same scale; colors and inner structures are simplified. Not photographs.'], H, steps } }, live: { travelCanvas: Object.assign({ tab: 0 }, travel) } };
})(window);
