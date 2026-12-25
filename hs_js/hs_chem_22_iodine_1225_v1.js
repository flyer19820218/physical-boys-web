/* hs_chem_22：碘滴定測溶氧——固定氧氣、放出碘、滴定、電子接力、計算（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, TAU, ph, clamp, lerp, rgba, fade, fitText, line, vec, electron, box, chip, frame, mount} = C22;
  const I3 = '#d08a3e', IM = '#b9a8dc', S = '#e6cf57', O = '#ee8377', H = '#e8eef0', MN2 = '#ecd3dc', MN4 = '#b98556';
  const WATER = [[176, 214, 232], 0.3], CLOUD = [[150, 98, 56], 0.66], BROWN = [[178, 98, 20], 0.88], AMBER = [[214, 146, 40], 0.72], YEL = [[236, 206, 96], 0.5], CLEAR = [[196, 220, 228], 0.2];
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  const mixL = (A, B, t) => [A[0].map((v, i) => Math.round(lerp(v, B[0][i], t))), lerp(A[1], B[1], t)];
  const css = (L, a) => 'rgba(' + L[0].join(',') + ',' + (a == null ? L[1] : a) + ')';
  const ball = (c, x, z, r, col, label, size) => {
    C22.dot(c, x, z, W5.mix(col, '#0b1a15', 0.45), r);
    C22.ball(c, x, z, r, col, label, size);
  };
  const bond = (c, x, z, X, Z, a = 1) => fade(c, a, () => line(c, x, z, X, Z, '#c9d6d2', 7));
  const bez = (A, K, B, q) => [0, 1].map(i => (1 - q) * (1 - q) * A[i] + 2 * q * (1 - q) * K[i] + q * q * B[i]);
  const mid = (A, B, q) => [lerp(A[0], B[0], q), lerp(A[1], B[1], q)];
  /* 電子飛行：只在 0<q<1 時出現 */
  function fly(c, A, K, B, q, r = 9) {
    if (q <= 0 || q >= 1) return;
    for (let i = 1; i <= 7; i++) {
      const P = bez(A, K, B, Math.max(0, q - i * 0.022));
      c.beginPath(); c.arc(P[0], P[1], (8 - i * 0.8) * r / 10, 0, TAU); c.fillStyle = rgba(b, 0.34 - i * 0.04); c.fill();
    }
    const P = bez(A, K, B, q);
    electron(c, P[0], P[1], r);
  }

  /* ── 30 mL 樣品瓶：液面依「體積比例」換算，瓶肩、瓶頸變窄都算進去 ── */
  const BX = 200, BY = 448, BW = 170, BH = 196, TIP = 210;
  function halfW(G, z) {
    if (z >= G.shY) return G.w / 2;
    if (z <= G.neckBot) return G.nr;
    const D = G.shY - G.neckBot;
    let lo = 0, hi = 1;
    const at = t => { const m = 1 - t; return [m * m * m * G.nr + 3 * m * m * t * (G.nr + 4) + (3 * m * t * t + t * t * t) * G.w / 2, G.neckBot + D * (3 * m * m * t * 0.45 + 3 * m * t * t * 0.35 + t * t * t)]; };
    for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; if (at(m)[1] < z) lo = m; else hi = m; }
    return at(lo)[0];
  }
  const tables = {};
  function surf(G, v) {
    const key = G.w + '_' + G.h;
    let T = tables[key];
    if (!T) {
      T = tables[key] = [0];
      for (let z = G.bot - 1; z >= G.top + 2; z--) T.push(T[T.length - 1] + halfW(G, z) ** 2);
    }
    const goal = clamp(v) * T[T.length - 1];
    let i = 0; while (i < T.length - 1 && T[i] < goal) i++;
    return G.bot - i;
  }
  /* 褐色沉澱：每一粒有生成時刻；settle 0＝懸浮、1＝沉到瓶底；left＝還沒溶掉的比例 */
  function grains(c, G, sf, u, {born = 1, settle = 0, left = 1}, x0) {
    const N = 190;
    for (let i = 0; i < N; i++) {
      const age = clamp((born - i / N * 0.8) / 0.2), size = clamp((left * 1.25 - rnd(i + 900) * 0.25) );
      if (age <= 0 || size <= 0.03) continue;
      const zs = lerp(sf + 10, G.bot + 2, rnd(i + 40)), xs = x0 + (rnd(i) * 2 - 1) * (halfW(G, zs) - 12);
      const th = rnd(i + 300) * TAU, rr = Math.sqrt(rnd(i + 400));
      const xf = x0 + Math.cos(th) * rr * (G.w / 2 - 13), zf = G.bot + Math.sin(th) * rr * (G.ry - 6) - 5 * (1 - rr);
      const s = W5.ease(clamp(settle * 1.5 - rnd(i + 500) * 0.5)), e = W5.ease(age);
      const x = lerp(lerp(x0 + (rnd(i + 70) - 0.5) * 30, xs, e), xf, s) + (1 - s) * 3 * Math.sin(u * 1.3 + i);
      const z = lerp(lerp(sf + 8, zs, e), zf, s) + (1 - s) * 3 * Math.cos(u * 1.1 + i * 2);
      const r = (2.4 + 2.2 * rnd(i + 600)) * Math.sqrt(size) * (0.4 + 0.6 * e);
      c.beginPath(); c.arc(x, Math.max(z, sf + 5), r, 0, TAU);
      c.fillStyle = ['#7a4a24', '#8f5a30', '#5f3819'][i % 3]; c.fill();
      c.strokeStyle = 'rgba(214,168,118,0.4)'; c.lineWidth = 0.9; c.stroke();
    }
  }
  function geo(bw, bh, by) {
    const ry = bw * 0.13, bot = by - ry, top = bot - bh;
    return {w: bw, h: bh, ry, bot, top, nr: bw * 0.32, neckBot: top + Math.max(18, bh * 0.13), shY: top + Math.max(46, bh * 0.3)};
  }
  const G0 = geo(BW, BH, BY);
  /* v 體積比例、liq [色, 透明度]、gr 沉澱狀態、plumes [[擴散 0～1, 'r,g,b']]、stopper 塞子 */
  function bottle(c, u, {v, liq, gr, plumes, stopper = 0, x = BX, by = BY, bw = BW, bh = BH}) {
    ChemGlass.wideJar(c, {x, y: by, w: bw, h: bh, level: 0, stopper,
      inner: (cc, G) => {
        const sf = surf(G, v), hw = halfW(G, sf) - 3;
        const gd = c.createLinearGradient(x - bw / 2, 0, x + bw / 2, 0);
        gd.addColorStop(0, css(liq, Math.min(1, liq[1] * 1.15))); gd.addColorStop(0.3, css(liq, liq[1] * 0.8)); gd.addColorStop(1, css(liq, Math.min(1, liq[1] * 1.2)));
        c.fillStyle = gd; c.fillRect(x - bw / 2 - 2, sf, bw + 4, G.bot + G.ry + 4 - sf);
        c.beginPath(); c.ellipse(x, sf, hw, hw * 0.24, 0, 0, TAU); c.fillStyle = css(liq, Math.min(1, liq[1] * 0.8)); c.fill();
        c.strokeStyle = 'rgba(235,250,255,0.75)'; c.lineWidth = 1.4; c.stroke();
        (plumes || []).forEach(([s, col]) => {
          if (s <= 0 || s >= 1) return;
          const R = 14 + 46 * s;
          c.save(); c.beginPath(); c.rect(x - bw / 2, sf, bw, 300); c.clip();
          c.translate(x, sf + 12 + 26 * s); c.scale(1, 0.62);
          const q = c.createRadialGradient(0, 0, 2, 0, 0, R);
          q.addColorStop(0, 'rgba(' + col + ',' + 0.75 * (1 - s) + ')'); q.addColorStop(1, 'rgba(' + col + ',0)');
          c.fillStyle = q; c.beginPath(); c.arc(0, 0, R, 0, TAU); c.fill(); c.restore();
        });
        if (gr) grains(c, G, sf, u, gr, x);
      }});
  }
  /* 一輪滴加：N 滴在 [a, z] 內滴完。land(i)＝第 i 滴落到液面後的擴散 0～1；sum＝平均作用量；count＝已落下滴數 */
  function run(p, a, z, N) {
    const s = clamp((p - a) / (z - a)) * N, i = Math.min(N - 1, Math.floor(s));
    const raw = (p - a) / (z - a) * N, land = j => W5.ease(clamp((raw - j - ChemDropper.SPLASH) / 0.9));
    let sum = 0, count = 0;
    for (let j = 0; j < N; j++) { sum += land(j); if (raw >= j + ChemDropper.SPLASH) count++; }
    return {a, z, N, i, q: s - i, on: p > a && p < z, land, sum: sum / N, count, used: s / N};
  }
  function dropper(c, p, R, name, sub, sf, col = 'rgba(196,226,240,0.6)') {
    const A = ph(p, R.a - 0.03, R.a - 0.005) * (1 - ph(p, R.z + 0.01, R.z + 0.035));
    fade(c, A, () => {
      ChemDropper.draw(c, {x: BX, y: TIP, len: 54, scale: 1.12, col, fill: lerp(0.85, 0.2, R.used), squeeze: R.on ? ChemDropper.squeezeAt(R.q) : 0});
      if (R.on) ChemDropper.drip(c, {x: BX, tipY: TIP, surfY: sf, q: R.q, r: 6, col: 'rgba(206,232,244,0.95)'});
      line(c, BX + 12, 140, BX + 34, 140, rgba(w, 0.7), 2);
      fitText(c, name, BX + 42, 126, 24, w, 230, 'left');
      fitText(c, sub, BX + 42, 156, 24, y, 230, 'left');
    });
  }
  function tag(c, a, z, one, two, col = w, zt = z) {
    fade(c, a, () => {
      line(c, 268, zt, 304, z, rgba(w, 0.7), 2);
      fitText(c, one, 310, z, 24, col, 165, 'left');
      if (two) fitText(c, two, 310, z + 29, 24, col, 165, 'left');
    });
  }
  const X = 705;
  const eq = (c, a, e) => { fitText(c, a, X, 94, 28, w, 440); fitText(c, e, X, 130, 28, w, 440); };
  const panel = (c, z, ht) => box(c, 485, z, 440, ht, rgba(d, 0.5), '#16403d', 14, 2);

  /* 1. 固定氧氣 */
  function s1(c, p, u) {
    const A = run(p, 0.05, 0.18, 5), B = run(p, 0.23, 0.38, 5), F = run(p, 0.45, 0.63, 9);
    const born = clamp((p - (0.23 + 0.03 * ChemDropper.SPLASH)) / 0.2), settle = 0.35 * ph(p, 0.78, 1);
    const v = lerp(0.5, 1, F.sum), sf = surf(G0, v);
    const liq = mixL(WATER, CLOUD, W5.ease(born) * (1 - 0.35 * F.sum) * (1 - settle));
    const dr = () => {
      dropper(c, p, A, tr('1 號試劑', 'Reagent 1'), tr('含 Mn²⁺', 'has Mn²⁺'), sf, 'rgba(240,206,216,0.65)');
      dropper(c, p, B, tr('2 號試劑', 'Reagent 2'), tr('鹼（含 OH⁻、I⁻）', 'base: OH⁻ and I⁻'), sf);
      dropper(c, p, F, tr('同一份水樣', 'Same water'), tr('補到滿瓶', 'fill to the top'), sf);
    };
    dr();
    bottle(c, u, {v, liq, gr: born > 0 ? {born, settle} : null, stopper: ph(p, 0.67, 0.75),
      plumes: [0, 1, 2, 3, 4].flatMap(i => [[A.land(i), '240,214,222'], [B.land(i), '150,92,46']])});
    tag(c, 1 - ph(p, 0.2, 0.23), 350, tr('水樣，', 'Water with'), tr('溶有 O₂', 'dissolved O₂'));
    tag(c, ph(p, 0.26, 0.32), 350, tr('褐色沉澱', 'Brown solid'), 'MnO₂', MN4);
    fade(c, ph(p, 0.74, 0.79), () => {
      fitText(c, tr('裝滿、蓋緊', 'Full and sealed'), 288, 196, 24, y, 190, 'left');
      fitText(c, tr('空氣進不來', 'No air gets in'), 288, 226, 24, w, 190, 'left');
    });
    eq(c, '2Mn²⁺ + 4OH⁻ + O₂', '→ 2MnO₂ + 2H₂O');
    panel(c, 158, 224);
    /* 原子級：Mn 給 O₂ 電子；下面兩個 OH⁻ 的 O 進 MnO₂、H 交給上面兩個 OH⁻ 變成 H₂O */
    const mn = ph(p, 0.07, 0.17), oh = ph(p, 0.24, 0.34), e = ph(p, 0.34, 0.5), m = ph(p, 0.48, 0.64), done = m > 0.9;
    const Z = lerp(266, 330, m), wob = 2.5 * Math.sin(u * 1.5) * (1 - m);
    [-1, 1].forEach(v => {
      const Mn = [X + v * lerp(lerp(190, 112, mn), 110, m), lerp(lerp(180, 266, mn), Z, m) + wob];
      const Oa = [X + v * lerp(23, 62, m), Z], T = [X + v * lerp(150, 100, m), lerp(196, 206, m)];
      const Ob = mid([X + v * 150, 340], [X + v * 158, Z], m);
      const Ht = [T[0] + v * lerp(38, 31, m), T[1] + lerp(-4, 20, m)];
      const Hb = m <= 0 ? [Ob[0] + v * 38, Ob[1] + 4] : bez([X + v * 188, 344], [X + v * 200, 270], [X + v * 69, 226], m);
      bond(c, Mn[0], Mn[1], Oa[0], Oa[1], ph(p, 0.6, 0.64)); bond(c, Mn[0], Mn[1], Ob[0], Ob[1], ph(p, 0.6, 0.64));
      fade(c, oh, () => {
        bond(c, T[0], T[1], Ht[0], Ht[1]); bond(c, T[0], T[1], Hb[0], Hb[1], ph(p, 0.6, 0.64));
        bond(c, Ob[0], Ob[1], Hb[0], Hb[1], 1 - ph(p, 0.48, 0.51));
        ball(c, T[0], T[1], 24, O, done ? 'O' : 'O⁻', 24); ball(c, Ob[0], Ob[1], 24, O, done ? 'O' : 'O⁻', 24);
        ball(c, Ht[0], Ht[1], 16, H, 'H', 22); ball(c, Hb[0], Hb[1], 16, H, 'H', 22);
      });
      ball(c, Oa[0], Oa[1], 24, O, 'O', 24);
      fade(c, mn, () => ball(c, Mn[0], Mn[1], 31, e > 0.95 ? MN4 : MN2, e > 0.95 ? 'Mn' : 'Mn²⁺', 22));
      [0, 1].forEach(j => fly(c, [Mn[0] - v * 28, Mn[1] - 8 + 16 * j], [X + v * 66, 236 + 62 * j], [Oa[0] + v * 14, Oa[1] - 8 + 16 * j], ph(p, 0.34 + j * 0.03, 0.47 + j * 0.03), 8));
    });
    fade(c, ph(p, 0.62, 0.68), () => { fitText(c, 'H₂O', X, 208, 24, w, 70); fitText(c, 'MnO₂', X, 330, 24, w, 74); });
    fade(c, ph(p, 0.44, 0.5), () => {
      fitText(c, tr('Mn：+2 → +4，給出電子', 'Mn: +2 → +4, gives electrons'), X, 407, 24, o, 440);
      fitText(c, tr('O₂：0 → −2，得到電子', 'O₂: 0 → −2, gains electrons'), X, 439, 24, g, 440);
    });
    frame(c, tr('固定氧氣：把 O₂ 變成沉澱', 'Fix the oxygen: turn O₂ into a solid'),
      tr('水中的 O₂ 全部換成褐色的 MnO₂，留在瓶子裡', 'All the dissolved O₂ is now held as brown MnO₂'), ph(p, 0.7, 0.8));
  }

  /* 2. 放出碘 */
  function s2(c, p, u) {
    const st = 1 - ph(p, 0.13, 0.18), D = run(p, 0.44, 0.58, 5);
    const suck = ph(p, 0.22, 0.34), dis = ph(p, 0.47, 0.72), v = lerp(1, 0.5, suck), sf = surf(G0, v);
    const settle = lerp(0.35, 1, ph(p, 0, 0.13)) - 0.62 * ph(p, 0.46, 0.56);
    const cloud0 = 0.65 * 0.65, liq = mixL(mixL(WATER, CLOUD, cloud0 * (1 - ph(p, 0, 0.12))), BROWN, dis);
    /* 吸掉上層清液：尖口一直只在液面下一點點，碰不到沉澱 */
    const inn = ph(p, 0.175, 0.215), out = ph(p, 0.35, 0.4);
    fade(c, inn * (1 - out), () => {
      const z = sf + 9 - 30 * (1 - inn) * 0.3 - 70 * out;
      ChemDropper.draw(c, {x: BX, y: z, len: 100, scale: 1.12, col: 'rgba(176,214,232,0.75)', fill: 0.92 * suck, squeeze: 1 - suck});
    });
    fade(c, inn * (1 - ph(p, 0.38, 0.41)), () => {
      fitText(c, tr('吸掉上層清液', 'Remove clear liquid'), 238, 126, 24, w, 236, 'left');
      fitText(c, tr('沉澱留著', 'Keep the solid'), 238, 156, 24, y, 236, 'left');
    });
    dropper(c, p, D, tr('3 號試劑', 'Reagent 3'), tr('酸（H⁺）', 'acid (H⁺)'), sf);
    bottle(c, u, {v, liq, stopper: st, gr: dis < 1 ? {settle, left: 1 - dis} : null, plumes: [0, 1, 2, 3, 4].map(i => [D.land(i), '196,112,30'])});
    fade(c, 1 - ph(p, 0.12, 0.16), () => {
      fitText(c, tr('靜置', 'Let it stand'), 288, 196, 24, y, 190, 'left');
      fitText(c, tr('沉澱往下沉', 'The solid sinks'), 288, 226, 24, w, 190, 'left');
    });
    tag(c, 1 - ph(p, 0.56, 0.6), 390, tr('褐色沉澱', 'Brown solid'), 'MnO₂', MN4, 414);
    tag(c, ph(p, 0.64, 0.7), 360, tr('棕色溶液', 'Brown liquid'), tr('含 I₃⁻', 'with I₃⁻'), I3);
    tag(c, ph(p, 0.38, 0.41) * (1 - ph(p, 0.6, 0.63)), 292, tr('剩約一半', 'About half'), tr('約 15 mL', '~15 mL left'), w, sf + 2);
    eq(c, 'MnO₂ + 3I⁻ + 4H⁺', '→ Mn²⁺ + I₃⁻ + 2H₂O');
    panel(c, 158, 224);
    const hp = ph(p, 0.45, 0.54), e = ph(p, 0.53, 0.65), m = ph(p, 0.63, 0.76), wob = 2.5 * Math.sin(u * 1.5) * (1 - m), join = ph(p, 0.74, 0.78);
    const MZ = 212, IZ = 306, got = e > 0.95;
    [-1, 1].forEach(v => {
      const Ox = X + v * lerp(46, 142, m), Hs = [[X + v * 190, 190], [X + v * 190, 252]], T = [[Ox + v * 35, MZ - 12], [Ox - v * 8, MZ + 36]];
      bond(c, X, MZ, Ox, MZ, 1 - ph(p, 0.62, 0.65));
      const HP = Hs.map((h, j) => mid([h[0], h[1] + wob], T[j], m));
      HP.forEach(P => bond(c, Ox, MZ, P[0], P[1], join));
      ball(c, Ox, MZ, 25, O, 'O', 24);
      fade(c, hp, () => HP.forEach(P => {
        ball(c, P[0], P[1], lerp(22, 16, m), H, m > 0.6 ? 'H' : 'H⁺', 22);
      }));
      fade(c, join, () => fitText(c, 'H₂O', X + v * 142, 284, 24, w, 70));
    });
    ball(c, X, MZ, 32, got ? MN2 : MN4, got ? 'Mn²⁺' : 'Mn', 22);
    bond(c, X - 52, IZ, X + 52, IZ, join);
    [-1, 0, 1].forEach(v => ball(c, X + v * lerp(92, 52, m), IZ + wob * (v || -1), 27, got ? I3 : IM, got ? 'I' : 'I⁻', 24));
    [-1, 1].forEach((v, j) => fly(c, [X + v * 84, IZ - 26], [X + v * 60, 262], [X + v * 14, MZ + 34], ph(p, 0.53 + j * 0.02, 0.63 + j * 0.02), 8));
    fade(c, join, () => fitText(c, 'I₃⁻', X, 356, 26, w, 60));
    fade(c, 1 - ph(p, 0.62, 0.68), () => fitText(c, tr('I⁻ 是 2 號試劑帶進來的', 'I⁻ came in with reagent 2'), X, 362, 24, IM, 420));
    fade(c, ph(p, 0.64, 0.7), () => {
      fitText(c, tr('Mn：+4 → +2，得到電子', 'Mn: +4 → +2, gains electrons'), X, 407, 24, g, 440);
      fitText(c, tr('I⁻ 給出電子，變成 I₃⁻', 'I⁻ gives electrons, forming I₃⁻'), X, 439, 24, o, 440);
    });
    frame(c, tr('放出碘：沉澱溶解，變成棕色', 'Release iodine: the solid dissolves to brown'),
      tr('一個 MnO₂ 換出一個 I₃⁻，氧的數量交給碘', 'One MnO₂ gives one I₃⁻: iodine now carries the count'), ph(p, 0.74, 0.84));
  }

  /* 3. 滴定碘 */
  function s3(c, p, u) {
    const N = 9, R = run(p, 0.06, 0.74, N), q = R.sum, sf = surf(G0, 0.5 + 0.02 * q);
    const stops = [[0, BROWN], [0.5, AMBER], [0.88, YEL], [1, CLEAR]];
    let k = 0; while (k < 2 && q > stops[k + 1][0]) k++;
    const liq = mixL(stops[k][1], stops[k + 1][1], clamp((q - stops[k][0]) / (stops[k + 1][0] - stops[k][0])));
    dropper(c, p, R, tr('4 號試劑', 'Reagent 4'), '0.05 M Na₂S₂O₃', sf);
    bottle(c, u, {v: 0.5 + 0.02 * q, liq, plumes: Array.from({length: N}, (_, i) => [R.land(i), '236,244,246'])});
    const sw = R.count >= N ? 2 : q > 0.66 ? 1 : 0;
    tag(c, 1, 350, [tr('棕色', 'Brown'), tr('淡黃色', 'Pale yellow'), tr('無色', 'Colorless')][sw], [tr('I₃⁻ 很多', 'much I₃⁻'), tr('I₃⁻ 快沒了', 'little I₃⁻'), tr('I₃⁻ 用完', 'no I₃⁻ left')][sw], [I3, '#ecd070', w][sw]);
    eq(c, 'I₃⁻ + 2S₂O₃²⁻', '→ 3I⁻ + S₄O₆²⁻');
    panel(c, 158, 180);
    const e = ph(p, 0.22, 0.4), m = ph(p, 0.4, 0.54), got = e > 0.95, wob = 2.5 * Math.sin(u * 1.5), IZ = 200, SZ = 286, join = ph(p, 0.5, 0.56);
    bond(c, X - 52, IZ, X + 52, IZ, 1 - ph(p, 0.38, 0.42));
    [-1, 0, 1].forEach(v => ball(c, X + v * lerp(52, 92, m), IZ + wob * v * m, 27, got ? IM : I3, got ? 'I⁻' : 'I', 24));
    fade(c, 1 - ph(p, 0.38, 0.42), () => fitText(c, 'I₃⁻', X + 112, IZ, 26, w, 60));
    [-1, 1].forEach((v, j) => {
      const x = X + v * lerp(110, 36, m);
      fade(c, 1 - join, () => ball(c, x, SZ + wob * v * (1 - m), 41, S, got ? 'S₂O₃⁻' : 'S₂O₃²⁻', 22));
      fly(c, [x - v * 24, SZ - 34], [X + v * 96, 244], [X + v * 46, IZ + 28], ph(p, 0.22 + j * 0.03, 0.37 + j * 0.03), 8);
    });
    fade(c, join, () => { box(c, X - 78, SZ - 36, 156, 72, S, W5.mix(S, '#0b1a15', 0.18), 36, 2.5); fitText(c, 'S₄O₆²⁻', X, SZ + 1, 26, '#0d201a', 140); });
    /* 滴數計數 */
    fitText(c, tr('滴數', 'Drops'), 500, 372, 26, w, 90, 'left');
    fitText(c, String(R.count), 640, 372, 40, y, 80);
    fade(c, ph(p, 0.74, 0.8), () => fitText(c, tr('變無色，停止', 'Colorless: stop'), 690, 372, 26, g, 230, 'left'));
    for (let i = 0; i < N; i++) {
      const x = 512 + i * 35, on = i < R.count;
      if (on) ChemDropper.drop(c, x, 426, 10, 'rgb(150,214,240)');
      else C22.circ(c, x, 424, 9, rgba(d, 0.6), 2);
    }
    frame(c, tr('滴定碘：一滴一滴數到褪色', 'Titrate iodine: count drops until it clears'),
      tr('剛好變成無色就是終點，一共用了 9 滴', 'The end point is when the color just vanishes: 9 drops'), ph(p, 0.76, 0.84));
  }

  /* 4. 電子接力：每一棒都是右邊的物質給左邊的物質 4 個電子 */
  function s4(c, p, u) {
    const CX = [125, 362, 598, 835], HW = 88, T = [0.1, 0.32, 0.54], show = [0, 0.05, 0.27, 0.49];
    const e = T.map(t => ph(p, t, t + 0.19)), full = e.map(v => v > 0.97);
    const names = ['O₂', full[0] ? '2MnO₂' : '2Mn²⁺', full[1] ? '2I₃⁻' : '6I⁻', '4S₂O₃²⁻'];
    CX.forEach((x, i) => fade(c, ph(p, show[i], show[i] + 0.05), () => {
      const now = i < 3 && e[i] > 0 && !full[i];
      box(c, x - HW, 112, HW * 2, 150, now ? g : rgba(d, 0.6), '#16403d', 14, now ? 3.5 : 2);
      const t = 1.5 * Math.sin(u * 1.4 + i);
      if (i === 0) [-1, 1].forEach(v => ball(c, x + v * 24, 160 + t, 27, O, 'O', 26));
      if (i === 1) [-1, 1].forEach(v => {
        const cx = x + v * 42, k = ph(p, 0.27, 0.31);
        fade(c, k, () => { ball(c, cx - 23, 176 + t, 15, O); ball(c, cx + 23, 176 + t, 15, O); });
        ball(c, cx, 160 + t, 24, full[0] ? MN4 : MN2, 'Mn', 22);
      });
      if (i === 2) { const k = ph(p, 0.49, 0.53); [-1, 1].forEach(r => [-1, 0, 1].forEach(v => ball(c, x + v * lerp(46, 33, k), 160 + r * 23 + t, 18, full[1] ? I3 : IM, 'I', 22))); }
      if (i === 3) [-1, 1].forEach(r => [-1, 1].forEach(v => {
        const cx = x + v * 40, cz = 162 + r * 24 + t;   /* S₂O₃²⁻：中心 S 接一個 S、三個 O */
        [[18, 0], [7, -14], [7, 14]].forEach(q => ball(c, cx + q[0], cz + q[1], 8, O));
        ball(c, cx - 20, cz, 11, S); ball(c, cx, cz, 12, S);
      }));
      fitText(c, names[i], x, 234, 28, w, 168);
    }));
    /* 上方：實驗的先後順序 */
    [0, 1, 2].forEach(i => fade(c, ph(p, T[i] + 0.17, T[i] + 0.21), () => vec(c, CX[i] + HW + 6, 187, CX[i + 1] - HW - 6, 187, y, 5)));
    /* 下方：電子從右邊的給出者飛到左邊的接收者 */
    const giver = ['Mn²⁺', 'I⁻', 'S₂O₃²⁻'], taker = ['O₂', 'MnO₂', 'I₃⁻'];
    [0, 1, 2].forEach(i => fade(c, ph(p, T[i] - 0.03, T[i] + 0.01), () => {
      const xa = CX[i + 1] - 34, xb = CX[i] + 34, mx = (xa + xb) / 2;
      c.save(); c.strokeStyle = rgba(b, 0.55); c.lineWidth = 3; c.beginPath(); c.moveTo(xa, 268); c.quadraticCurveTo(mx, 372, xb, 278); c.stroke(); c.restore();
      vec(c, xb + 14, 294, xb - 4, 273, b, 4);
      let n = 0;
      for (let j = 0; j < 4; j++) {
        const q = ph(p, T[i] + j * 0.025, T[i] + j * 0.025 + 0.115);
        if (q >= 0.97) n++;
        fly(c, [xa, 268], [mx, 372], [xb, 274], q, 10);
      }
      if (n) chip(c, n + ' e⁻', mx, 292, b, 24);
      fitText(c, tr(giver[i] + ' 給 ' + taker[i], giver[i] + ' to ' + taker[i]), mx, 350, 24, w, 225);
    }));
    fade(c, ph(p, 0.74, 0.8), () => {
      box(c, 200, 380, 560, 66, y, '#3f3b1a', 14, 3);
      fitText(c, tr('1 mol O₂ 對 4 mol S₂O₃²⁻', '1 mol O₂ matches 4 mol S₂O₃²⁻'), 480, 414, 30, y, 530);
    });
    frame(c, tr('電子接力：三棒都是 4 個電子', 'Electron relay: 4 electrons in every leg'),
      tr('每一棒的電子數都相等，所以可以直接從頭算到尾', 'Every leg moves the same 4 electrons, so O₂ links to S₂O₃²⁻'), ph(p, 0.78, 0.86));
  }

  /* 5. 算溶氧 */
  function s5(c, p, u) {
    const t = [0.03, 0.2, 0.36, 0.52, 0.68], on = t.map(v => ph(p, v, v + 0.05));
    /* 左：裝滿時的 30 mL 樣品瓶，寫到第 4 行時標出整瓶體積 */
    bottle(c, u, {v: 1, liq: mixL(WATER, CLOUD, 0.12), gr: {settle: 0.94}, stopper: 1, x: 125, by: 376, bw: 142, bh: 214});
    const k = on[3], hot = k > 0.5 ? y : d;
    line(c, 208, 148, 208, 374, hot, 3); line(c, 200, 148, 216, 148, hot, 3); line(c, 200, 374, 216, 374, hot, 3);
    fitText(c, tr('水樣 30 mL', '30 mL sample'), 125, 402, 24, hot, 190);
    fitText(c, tr('裝滿時的整瓶', 'full bottle'), 125, 434, 24, w, 190);
    const rows = [
      [tr('用掉的 S₂O₃²⁻', 'S₂O₃²⁻ used'), '0.05 M × (9 × 0.05 mL)', '0.0225 mmol'],
      [tr('O₂ 的莫耳數', 'Moles of O₂'), '0.0225 mmol ÷ 4', '0.005625 mmol'],
      [tr('O₂ 的質量', 'Mass of O₂'), '0.005625 mmol × 32 g/mol', '0.18 mg'],
      [tr('水樣體積：氧在裝滿時就固定了', 'Sample: O₂ was fixed when full'), tr('整瓶 30 mL，不是 15 mL', '30 mL, not 15 mL'), '0.030 L'],
      [tr('溶氧量', 'Dissolved oxygen (DO)'), '0.18 mg ÷ 0.030 L', '6 mg/L']];
    rows.forEach(([name, ex, res], i) => fade(c, on[i], () => {
      const z = 74 + i * 76, now = i === 4 || p < t[i + 1], r = ph(p, t[i] + 0.07, t[i] + 0.12), last = i === 4;
      box(c, 240, z, 685, 70, last ? y : now ? g : rgba(d, 0.5), last ? '#3f3b1a' : '#16403d', 12, now ? 3 : 2);
      fitText(c, name, 258, z + 20, 22, d, 430, 'left');
      fitText(c, ex, 258, z + 49, 26, w, 430, 'left');
      fade(c, r, () => { fitText(c, '=', 712, z + 36, 28, w, 30); fitText(c, res, lerp(800, 820, r), z + 36, last ? 34 : 28, y, 196); });
    }));
    frame(c, tr('算溶氧：從 9 滴算回氧氣', 'Find the DO: from 9 drops back to oxygen'),
      tr('9 滴 4 號試劑，代表這瓶水的溶氧量是 6 mg/L', '9 drops of reagent 4 mean a DO of 6 mg/L'), ph(p, 0.8, 0.88));
  }

  const F = [s1, s2, s3, s4, s5];
  mount('iodine', (c, {n, p, u}) => F[n - 1](c, p, u), [12, 12, 12, 12, 12]);
})();
