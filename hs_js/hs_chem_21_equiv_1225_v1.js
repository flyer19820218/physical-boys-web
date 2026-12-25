/* hs_chem_21 分頁 1：當量點＝H⁺ 和 OH⁻ 一個配一個，剛好用完（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, clamp, phase, lerp, rgba, CLEAR,
    fitText, line, ball, box, burette, flask, drop, ripple, stand} = C21;
  const {ease, rr, glow} = W5;
  const ph = (p, a, z) => ease(phase(p, a, z));
  const fade = (c, a, f) => {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= clamp(a); f(); c.restore();
  };

  /* 一顆球＝一份；6 份 OH⁻ ＝ 20 mL 的 NaOH(aq)，酸原本也是 20 mL */
  const ML = 20 / 6, BX = 150, FL = {x: BX, base: 447, wd: 160, ht: 152};
  const P = {x: 330, y: 75, wd: 595, ht: 270};            /* 粒子放大圖 */
  const CX = i => 388 + i * 96;
  const HP = [172, 154, 178, 158, 176, 156].map((z, i) => [CX(i), z]);
  const PALE = '#9fdcf5', HOLD = '#fabf9e';
  const wob = (t, i, a = 3) => [a * Math.sin(t * 1.7 + i * 2.1), a * Math.cos(t * 1.3 + i * 1.4)];

  /* ───────── 左邊：滴定管＋錐形瓶 ─────────
     qs＝每一份 OH⁻ 的進度 0..1；base＝這一步開始前已加入幾份 */
  const pour = q => clamp(q / 0.4);
  function rig(c, qs, base, acid, info, naoh) {
    const n = base + qs.reduce((a, q) => a + pour(q), 0), used = n * ML;
    const run = qs.find(q => q > 0 && q < 0.42);
    const open = run === undefined ? 0 : clamp(Math.min(run / 0.05, (0.42 - run) / 0.05));
    stand(c, {rodX: 45, top: 72, base: 449, buretteX: BX, clampY: 195});
    const B = burette(c, {x: BX, top: 95, len: 120, used, max: 30, open, marks: 10});
    const F = flask(c, {...FL, level: 0.27 + 0.042 * n, color: CLEAR});
    if (run !== undefined) for (let i = 0; i < 3; i++) {
      const t = (run - i * 0.1) / 0.18;
      drop(c, BX, B.tipY, F.surfaceY, t);
      ripple(c, BX, F.surfaceY, (t - 1) / 0.8);
    }
    fitText(c, C21.num(used, 1) + ' mL', BX + 27, Math.max(97, B.level), 22, w, 120, 'left');
    fitText(c, 'NaOH', BX + 27, 200, 22, b, 120, 'left');
    if (naoh) fitText(c, naoh, BX + 27, 227, 22, b, 120, 'left');
    [acid, ...(info || [])].forEach((s, i) => fitText(c, s, BX + 34, (info ? 282 : 318) + i * 27, 22, o, 140, 'left'));
  }

  /* 放大圖外框（尖角指向瓶中液體） */
  function panel(c, a = 1) {
    fade(c, a, () => {
      c.beginPath(); c.moveTo(206, 418); c.lineTo(P.x + 1, 310); c.lineTo(P.x + 1, 338); c.closePath();
      c.fillStyle = rgba(b, 0.2); c.fill();
      box(c, P.x, P.y, P.wd, P.ht, rgba(b, 0.65), '#12342f', 16, 2.5);
      fitText(c, tr('放大圖', 'Zoom'), P.x + 14, P.y + 21, 22, d, 120, 'left');
    });
  }
  const inPanel = (c, f) => { c.save(); rr(c, P.x + 2, P.y + 2, P.wd - 4, P.ht - 4, 15); c.clip(); f(); c.restore(); };

  /* 旁觀離子：淡色 */
  const spect = (c, x, z, r, col, s, a = 0.6) => {
    fade(c, a * 0.75, () => ball(c, x, z, r, col));
    fitText(c, s, x, z + 1, 22, rgba(w, 0.82), r * 2.4);
  };

  /* OH⁻（m=0）→ H₂O（m=1）：O 旁邊帶一個小 H，配對後第二個 H 接上 */
  function water(c, x, z, m) {
    ball(c, x - 19, z + 16, 11, HOLD);
    if (m > 0.98) ball(c, x + 19, z + 16, 11, HOLD);
    ball(c, x, z, 24, m > 0.5 ? PALE : b, m > 0.5 ? 'H₂O' : 'OH⁻');
  }
  /* 一份 NaOH 的粒子過程：Na⁺、OH⁻ 從上緣進來，OH⁻ 去抓 H⁺。q 分段：0.2 液滴落到液面、0.62 碰上、0.74 變成 H₂O */
  const enter = q => ease((q - 0.2) / 0.42), merge = q => ease((q - 0.62) / 0.12);
  const done = q => q >= 0.68;
  const E = [628, 40];
  function sodium(c, qs, pos, t) {                        /* 先畫，才不會蓋住配對中的離子 */
    qs.forEach((q, i) => {
      if (q <= 0.2) return;
      const ne = ease((q - 0.2) / 0.55), [nx, nz] = wob(t, i + 9, 2.5), N = pos(i);
      spect(c, lerp(E[0] + 50, N[0] + nx, ne), lerp(E[1], N[1] + nz, ne), 21, k, 'Na⁺', 0.8);
    });
  }
  function pairUp(c, q, H, t, i) {
    const [jx, jy] = wob(t, i), hx = H[0] + jx, hz = H[1] + jy, e = enter(q), m = merge(q);
    if (q > 0.2) {
      const X = lerp(lerp(E[0], hx - 46, e), hx, m), Z = lerp(lerp(E[1], hz - 14, e), hz, m);
      if (m > 0 && m < 1 || q > 0.74 && q < 0.95) glow(c, hx, hz, 58, y, 0.55 * (q < 0.74 ? m : 1 - (q - 0.74) / 0.21));
      if (m < 0.98) ball(c, lerp(hx, X + 19, m), lerp(hz, Z + 16, m), lerp(22, 11, m), o, m < 0.4 ? 'H⁺' : '');
      water(c, X, Z, m);
    } else ball(c, hx, hz, 22, o, 'H⁺');
  }

  /* 計數牌 */
  function chips(c, L, a = 1) {
    fade(c, a, () => L.forEach(([s, v, col, hot], i) => {
      const x = P.x + i * 201;
      box(c, x, 356, 193, 42, hot ? y : rgba(col, 0.75), '#13352e', 10, hot ? 4 : 2);
      fitText(c, s, x + 12, 378, 22, col, 140, 'left');
      fitText(c, String(v), x + 181, 378, 28, hot ? y : w, 40, 'right');
    }));
  }
  const row = (c, a, s, col = w, size = 26) => fade(c, a, () => fitText(c, s, 627, 431, size, col, 590));
  function frame(c, title, foot, fa) {
    fitText(c, title, 480, 48, 28, w, 880);
    line(c, 35, 470, 925, 470, rgba(d, 0.34), 2);
    fade(c, fa, () => fitText(c, foot, 480, 500, 26, y, 890));
  }
  const cyc = (p, a, z, n) => Array.from({length: n}, (_, i) => clamp((p - a) / (z - a) * n - i));
  const count = qs => qs.filter(done).length, inn = qs => qs.filter(q => q > 0.2).length;
  const cl = i => [CX(i) + 24, 262], na = i => [CX(i) - 20, 311];

  /* 1 瓶裡有什麼 */
  function s1(c, p, t) {
    rig(c, [], 0, 'HCl');
    const seen = ph(p, 0.03, 0.14), lab = ph(p, 0.72, 0.8);
    if (lab > 0) box(c, BX + 20, 185, 72, 30, rgba(y, lab), null, 8, 2.5);
    panel(c, seen);
    const m = HP.map((_, i) => ph(p, 0.18 + i * 0.075, 0.3 + i * 0.075));
    fade(c, seen, () => HP.forEach(([hx, hz], i) => {
      const [jx, jy] = wob(t, i), [cx, cz] = cl(i), [kx, ky] = wob(t, i + 5, 2.5), q = m[i];
      spect(c, lerp(hx + 8, cx + kx, q), lerp(222, cz + ky, q), 22, d, q > 0.3 ? 'Cl⁻' : 'Cl', lerp(0.95, 0.5, q));
      ball(c, lerp(hx + 8, hx + jx, q), lerp(186, hz + jy, q), 22, o, q > 0.3 ? 'H⁺' : 'H');
    }));
    const n = m.filter(q => q > 0.3).length;
    chips(c, [['H⁺', n, o], ['Cl⁻', n, d], ['OH⁻', 0, b]], seen);
    row(c, ph(p, 0.14, 0.24), tr('每顆球代表相同的莫耳數；Cl⁻ 是旁觀離子', 'Each ball = same moles; Cl⁻ is a spectator'), d, 24);
    frame(c, tr('錐形瓶裝酸，滴定管裝鹼', 'Acid in the flask, base in the burette'),
      tr('鹽酸完全解離：6 個 HCl 給出 6 個 H⁺', 'HCl ionises fully: 6 HCl give 6 H⁺'), ph(p, 0.7, 0.82));
  }

  /* 2、3 共用：前 base 份已配好，qs 是這一步的 3 份 */
  function hcl(c, t, qs, base) {
    rig(c, qs, base, 'HCl'); panel(c);
    inPanel(c, () => {
      HP.forEach((_, i) => { const [x, z] = cl(i), [jx, jy] = wob(t, i + 5, 2.5); spect(c, x + jx, z + jy, 22, d, 'Cl⁻', 0.5); });
      const all = HP.map((_, i) => i < base ? 1 : i < base + 3 ? qs[i - base] : 0);
      sodium(c, all, na, t);
      /* 正在移動的那一份最後畫，才不會被蓋住 */
      all.map((q, i) => [q, i]).sort((A, B) => (A[0] > 0.2 && A[0] < 1) - (B[0] > 0.2 && B[0] < 1))
        .forEach(([q, i]) => pairUp(c, q, HP[i], t, i));
    });
  }
  function s2(c, p, t) {
    const qs = cyc(p, 0.04, 0.88, 3), n = count(qs);
    hcl(c, t, qs, 0);
    chips(c, [[tr('H⁺ 剩', 'H⁺ left'), 6 - n, o], [tr('OH⁻ 加入', 'OH⁻ added'), inn(qs), b], ['H₂O', n, PALE]]);
    row(c, 1, 'H⁺ + OH⁻ → H₂O', w, 28);
    frame(c, tr('每個 OH⁻ 抓走一個 H⁺', 'Each OH⁻ takes one H⁺'),
      tr('加入 3 個 OH⁻，H⁺ 就少 3 個；Na⁺ 留在溶液裡', 'Add 3 OH⁻ and 3 H⁺ are gone; Na⁺ stays in solution'), ph(p, 0.8, 0.9));
  }
  function s3(c, p, t) {
    const qs = cyc(p, 0.03, 0.72, 3), n = 3 + count(qs), end = n === 6;
    hcl(c, t, qs, 3);
    chips(c, [[tr('H⁺ 剩', 'H⁺ left'), 6 - n, o, end], [tr('OH⁻ 剩', 'OH⁻ left'), 3 + inn(qs) - n, b, end], ['H₂O', n, PALE]]);
    row(c, 1 - ph(p, 0.7, 0.74), 'H⁺ + OH⁻ → H₂O', w, 28);
    const a = ph(p, 0.75, 0.84);
    fade(c, a, () => box(c, P.x, 408, P.wd, 48, y, '#2b3520', 10, 3));
    row(c, a, tr('OH⁻ 莫耳數 = 酸能給的 H⁺ 莫耳數', 'moles of OH⁻ = moles of H⁺ the acid can give'), w, 26);
    frame(c, tr('當量點：剛好用完', 'Equivalence point: all used up'),
      tr('H⁺ 和 OH⁻ 一個配一個，都沒有剩，就是當量點', 'Paired one to one with none left: the equivalence point'), ph(p, 0.8, 0.9));
  }

  /* 4 二元酸 */
  function s4(c, p, t) {
    const qs = cyc(p, 0.22, 0.74, 6), n = count(qs);
    rig(c, qs, 0, 'H₂SO₄', ['0.10 M', '20 mL'], '0.20 M'); panel(c);
    inPanel(c, () => {
      const sp = [0, 1, 2].map(j => ph(p, 0.05 + j * 0.045, 0.12 + j * 0.045));
      sp.forEach((q, j) => {
        const [jx, jy] = wob(t, j + 5, 2.5), x = CX(2 * j) + 48;
        spect(c, x + jx, lerp(190, 254, q) + jy, 35, d, q > 0.3 ? 'SO₄²⁻' : 'SO₄', lerp(1, 0.55, q));
      });
      sodium(c, qs, i => [CX(i), 314], t);
      const L = HP.map(([hx, hz], i) => {
        const q = sp[i >> 1], x0 = CX(i - i % 2) + 48 + (i % 2 ? 48 : -48);
        return {q: qs[i], i, s: q, H: [lerp(x0, hx, q), lerp(204, hz, q)]};
      });
      L.sort((A, B) => (A.q > 0.2 && A.q < 1) - (B.q > 0.2 && B.q < 1)).forEach(({q, i, s, H}) => {
        if (s < 0.3) { const [jx, jy] = wob(t, (i >> 1) + 5, 2.5); ball(c, H[0] + jx, H[1] + jy, 22, o, 'H'); }
        else pairUp(c, q, H, t, i);
      });
    });
    chips(c, [[tr('H⁺ 剩', 'H⁺ left'), 6 - n, o, n === 6], [tr('OH⁻ 加入', 'OH⁻ added'), inn(qs), b, n === 6], ['H₂O', n, PALE]]);
    row(c, ph(p, 0.03, 0.1) * (1 - ph(p, 0.72, 0.76)), tr('3 個 H₂SO₄ × 2 = 6 個 H⁺', '3 H₂SO₄ × 2 = 6 H⁺'), w, 28);
    const a = ph(p, 0.77, 0.84), v = ph(p, 0.85, 0.91);
    fade(c, a, () => {
      box(c, P.x, 408, P.wd, 48, y, '#2b3520', 10, 3);
      fitText(c, '2 × 0.10 M × 20 mL = 1 × 0.20 M × V', P.x + 12, 432, 23, w, 425, 'left');
      fade(c, v, () => fitText(c, 'V = 20 mL', P.x + P.wd - 12, 432, 25, y, 140, 'right'));
    });
    frame(c, tr('一個 H₂SO₄ 可以給兩個 H⁺', 'One H₂SO₄ can give two H⁺'),
      tr('先數酸能給幾個 H⁺，再算需要多少鹼', 'Count the H⁺ the acid can give, then find the base needed'), ph(p, 0.86, 0.94));
  }

  /* 5 弱酸：3 欄 × 2 列；每格左邊 CH₃COO、右邊 H */
  const AC = i => [425 + (i % 3) * 197, i < 3 ? 143 : 261];
  function acetate(c, x, z, ion) {
    box(c, x - 60, z - 19, 120, 38, ion ? rgba(g, 0.55) : g, ion ? '#16382f' : '#1f5a48', 19, 2.5);
    fitText(c, ion ? 'CH₃COO⁻' : 'CH₃COO', x - (ion ? 0 : 7), z + 1, 22, ion ? d : w, 114);
  }
  function s5(c, p, t) {
    const qs = cyc(p, 0.12, 0.8, 6), n = count(qs);
    rig(c, qs, 0, 'CH₃COOH'); panel(c);
    inPanel(c, () => {
      const L = qs.map((q, i) => ({q, i, r: i ? ease((qs[i - 1] - 0.74) / 0.24) : ph(p, 0.03, 0.1)}));
      L.forEach(({i, r}) => { const [x, z] = AC(i); acetate(c, x - 28, z, r > 0.3); });
      sodium(c, qs, i => [AC(i)[0] - 28, AC(i)[1] + 46], t);
      L.sort((A, B) => (A.q > 0.2 && A.q < 1) - (B.q > 0.2 && B.q < 1)).forEach(({q, i, r}) => {
        const [x, z] = AC(i), H = [lerp(x + 40, x + 66, r), lerp(z, z + 16, r)];
        if (r < 1) {
          if (r > 0) glow(c, H[0], H[1], 44, o, 0.6 * Math.sin(Math.PI * r));
          const [jx, jy] = wob(t, i), a = r;
          ball(c, H[0] + jx * a, H[1] + jy * a, lerp(17, 22, r), r > 0.3 ? o : HOLD, r > 0.3 ? 'H⁺' : 'H');
        } else pairUp(c, q, H, t, i);
      });
    });
    chips(c, [[tr('還能給 H⁺', 'H⁺ to give'), 6 - n, o, n === 6], [tr('OH⁻ 加入', 'OH⁻ added'), inn(qs), b, n === 6], ['H₂O', n, PALE]]);
    row(c, ph(p, 0.03, 0.1) * (1 - ph(p, 0.78, 0.82)), tr('H⁺ 被抓走一個，下一個分子才解離', 'Take one H⁺ away and the next molecule ionises'), w, 26);
    const a = ph(p, 0.83, 0.9);
    fade(c, a, () => box(c, P.x, 408, P.wd, 48, y, '#2b3520', 10, 3));
    row(c, a, tr('6 個 HCl 或 6 個 CH₃COOH，都要 6 個 OH⁻', '6 HCl or 6 CH₃COOH: both need 6 OH⁻'), w, 26);
    frame(c, tr('弱酸解離得少，要的鹼一樣多', 'A weak acid ionises less but needs just as much base'),
      tr('鹼的用量看莫耳數，不看酸的強弱', 'The base needed depends on moles, not on acid strength'), ph(p, 0.86, 0.93));
  }

  const S = [s1, s2, s3, s4, s5];
  C21.mount('equiv', (c, {n, p, t}) => S[n - 1](c, p, t), [9, 11, 11, 12, 12]);
})();
