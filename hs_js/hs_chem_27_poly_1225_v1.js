/* hs_chem_27 Animation: 聚合物與生物分子 (cvs-poly, 960 × 540)
   1 加成聚合　2 縮合聚合　3 串成多醣　4 肽鍵　5 數水與分子量 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k: pink, clamp, lerp, rgba, fitText, line, box, mount} = window.C01;
  const STEPS = [10, 11, 11, 10, 11], TAU = Math.PI * 2;
  const ez = W5.ease, sg = (u, a, z) => ez((u - a) / (z - a));
  const L2 = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)];

  /* ── 小工具 ── */
  const AT = {C: ['#46544f', w, 20], H: ['#eef3f0', '#0d201a', 14], O: [o, '#0d201a', 19], N: [b, '#0d201a', 19]};
  function alpha(c, a, fn) { if (a <= 0.01) return; c.save(); c.globalAlpha *= clamp(a); fn(); c.restore(); }
  function atom(c, el, x, z, a = 1, k = 1) {
    const q = AT[el], r = q[2] * k;
    alpha(c, a, () => {
      c.beginPath(); c.arc(x, z, r, 0, TAU);
      const gr = c.createRadialGradient(x - r * 0.35, z - r * 0.4, 1, x, z, r);
      gr.addColorStop(0, W5.mix(q[0], '#ffffff', 0.45)); gr.addColorStop(0.5, q[0]); gr.addColorStop(1, W5.mix(q[0], '#0d201a', 0.22));
      c.fillStyle = gr; c.fill(); c.strokeStyle = el === 'C' ? '#dfe8e3' : rgba(w, 0.55); c.lineWidth = 2; c.stroke();
      fitText(c, el, x, z + 1, el === 'H' ? 22 : 24, q[1], 60);
    });
  }
  function bond(c, p, q, n = 1, col = w, a = 1, lw = 4) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, nx = -(q[1] - p[1]) / L * 5, nz = (q[0] - p[0]) / L * 5;
    alpha(c, a, () => (n === 2 ? [-1, 1] : [0]).forEach(i => line(c, p[0] + nx * i, p[1] + nz * i, q[0] + nx * i, q[1] + nz * i, col, lw)));
  }
  function frame(c, title, foot, col = y) {
    fitText(c, title, 480, 46, 30, w, 900);
    line(c, 35, 463, 925, 463, rgba(d, 0.34), 2);
    if (foot) fitText(c, foot, 480, 498, 27, col, 890);
  }
  /* 一個水分子：中心 O，兩個 H 在下方 */
  const WH = [[-20, 17], [20, 17]];
  /* 脫水：OH 的 O、它的 H、另一邊的 H 三顆，從原位 (pO,pH,pH2) 移到以 to 為中心的水分子 */
  function leaving(c, pO, pH, pH2, to, q) {
    const O = L2(pO, to, q), A = L2(pH, [to[0] + WH[0][0], to[1] + WH[0][1]], q), B = L2(pH2, [to[0] + WH[1][0], to[1] + WH[1][1]], q);
    bond(c, O, A); bond(c, O, B, 1, w, sg(q, 0.25, 0.6));
    atom(c, 'H', ...A); atom(c, 'H', ...B); atom(c, 'O', ...O);
  }
  const plus = (c, x, z, a = 1) => alpha(c, a, () => fitText(c, '＋', x, z, 30, w));

  /* ── 1 加成聚合 ── */
  function step1(c, s) {
    const u = s.u, Y = 232, open = sg(u, 2.2, 4), q = sg(u, 4.2, 6.6), D = 88;
    frame(c, tr('加成聚合：雙鍵打開，手牽手', 'Addition: double bonds open and join hands'), tr('n CH₂＝CH₂ → (CH₂－CH₂)ₙ　沒有小分子掉出來', 'n CH₂=CH₂ → (CH₂–CH₂)ₙ   nothing is released'));
    const half = lerp(37, D / 2, q), mol = i => [lerp(120 + i * 240, 480 + (i - 1.5) * D * 2, q), Y + Math.sin(u * 2 + i * 1.7) * 7 * (1 - sg(u, 3.6, 4.6))];
    const aH = lerp(1.05, Math.PI / 2, open), HL = 56;                          /* 乙烯 120° → 直鏈上下 */
    /* 手（打開的第二鍵，各帶一個電子） */
    const hands = [];
    for (let i = 0; i < 4; i++) {
      const [cx, cz] = mol(i), len = lerp(half - 3, D / 2, open);
      [[-1, cx - half], [1, cx + half]].forEach(([sd, x]) => {
        const th = Math.PI * open, off = 7 * (1 - open), dx = -sd * Math.cos(th) * len, dz = -Math.sin(th) * len - off;
        hands.push([x, cz, x + dx, cz + dz]);
      });
    }
    hands.forEach(h => { line(c, h[0], h[1] - 7 * (1 - open), h[2], h[3], y, 5); });
    for (let i = 0; i < 4; i++) {
      const [cx, cz] = mol(i), off = 5 * (1 - open);
      line(c, cx - half, cz + off, cx + half, cz + off, w, 4);
      [-1, 1].forEach(sd => {
        const x = cx + sd * half;
        [-1, 1].forEach(v => { const hx = x + sd * Math.cos(aH) * HL, hz = cz + v * Math.sin(aH) * HL; line(c, x, cz, hx, hz, w, 4); atom(c, 'H', hx, hz); });
        atom(c, 'C', x, cz);
      });
    }
    alpha(c, sg(u, 2, 2.6) * (1 - sg(u, 6.4, 7)), () => hands.forEach(h => { c.beginPath(); c.arc(h[2], h[3], 6, 0, TAU); c.fillStyle = y; c.fill(); }));
    alpha(c, 1 - sg(u, 4.2, 5), () => fitText(c, tr('4 個乙烯分子', '4 ethylene molecules'), 480, 345, 26, d));
    /* 重複單元 */
    alpha(c, sg(u, 6.8, 7.8), () => {
      const m = mol(1)[0], x0 = m - D, x1 = m + D;
      [[x0, 1], [x1, -1]].forEach(([x, v]) => { line(c, x, 150, x, 314, pink, 4); line(c, x, 150, x + 12 * v, 150, pink, 4); line(c, x, 314, x + 12 * v, 314, pink, 4); });
      fitText(c, 'n', x1 + 14, 326, 26, pink);
      fitText(c, tr('重複單元', 'repeating unit'), m, 345, 24, pink);
    });
    alpha(c, sg(u, 7.6, 8.6), () => {
      box(c, 250, 380, 460, 60, g, '#13352e', 14);
      fitText(c, tr('聚乙烯：原子一個都沒少', 'Polyethylene: every atom is kept'), 480, 411, 26, g, 430);
    });
  }

  /* ── 2 縮合聚合 ── */
  const R = 46, CO = 80, OH = 124, HH = 152, OD = 80, HD = 111;
  function core(c, x, z, col, s) { box(c, x - R, z - 30, R * 2, 60, col, '#17332a', 14, 3); fitText(c, s, x, z + 1, 24, col, R * 2 - 8); }
  function step2(c, s) {
    const u = s.u, Z = 215, q1 = sg(u, 1.4, 3.8), q2 = sg(u, 5, 7.4), J = CO + 58 + OD;
    frame(c, tr('縮合聚合：每接一次，掉出一個 H₂O', 'Condensation: each link releases one H₂O'), tr('－COOH ＋ HO－ → －COO－ ＋ H₂O', '–COOH + HO– → –COO– + H₂O'));
    const xD = 480, xA = lerp(174, xD - J, q1), xB = lerp(786, xD + J, q2);
    const acid = (x, inner, q) => {
      [-1, 1].forEach(sd => {
        const cx = x + sd * CO, isIn = sd === inner;
        line(c, x + sd * R, Z, cx, Z, w, 4); bond(c, [cx, Z], [cx, Z - 58], 2); 
        if (!isIn) { bond(c, [cx, Z], [x + sd * OH, Z]); bond(c, [x + sd * OH, Z], [x + sd * HH, Z]); atom(c, 'O', x + sd * OH, Z); atom(c, 'H', x + sd * HH, Z); }
        else bond(c, [cx, Z], [x + sd * OH, Z], 1, w, 1 - q * 5);
        atom(c, 'C', cx, Z); atom(c, 'O', cx, Z - 58);
      });
      core(c, x, Z, y, tr('二酸', 'diacid'));
    };
    /* 新的酯鍵 */
    [[xA, 1, q1], [xB, -1, q2]].forEach(([x, sd, q]) => bond(c, [x + sd * CO, Z], [xD - sd * OD, Z], 1, g, sg(q, 0.62, 1), 5));
    [[-1, q1], [1, q2]].forEach(([sd, q]) => { line(c, xD + sd * R, Z, xD + sd * OD, Z, w, 4); bond(c, [xD + sd * OD, Z], [xD + sd * HD, Z], 1, w, 1 - q * 5); });
    acid(xA, 1, q1); acid(xB, -1, q2);
    [-1, 1].forEach(sd => atom(c, 'O', xD + sd * OD, Z)); core(c, xD, Z, b, tr('二醇', 'diol'));
    /* 掉出的水 */
    const drop = (x, sd, q, X) => leaving(c, [x + sd * OH, Z], [x + sd * HH, Z], [xD - sd * HD, Z], [X, 372], q);
    drop(lerp(174, xD - J, q1), 1, q1, xD - 110); drop(lerp(786, xD + J, q2), -1, q2, xD + 110);
    [[q1, xD - 110], [q2, xD + 110]].forEach(([q, X]) => alpha(c, sg(q, 0.85, 1), () => fitText(c, 'H₂O', X, 428, 26, o)));
    /* 兩端官能基提示 → 酯鍵 */
    alpha(c, 1 - sg(u, 1, 1.8), () => fitText(c, tr('兩端各有一個能反應的官能基', 'A reactive group at each end'), 480, 300, 26, d));
    alpha(c, sg(u, 7.6, 8.5), () => {
      [-1, 1].forEach(sd => { const X = xD + sd * (J - CO + OD) / 2; W5.rr(c, X - 60, Z - 88, 120, 118, 20); c.save(); c.strokeStyle = g; c.lineWidth = 3; c.setLineDash([8, 6]); c.stroke(); c.restore();
        fitText(c, tr('酯鍵', 'ester'), X, Z - 108, 26, g); });
      fitText(c, tr('3 個單體', '3 monomers'), 170, 378, 26, w); fitText(c, tr('2 個水', '2 waters'), 790, 378, 26, o);
      fitText(c, tr('兩端還能繼續接', 'both ends can still react'), 480, 306, 24, d);
    });
  }

  /* ── 3 多醣 ── */
  /* 椅式簡化成平六邊形：右頂點 C1、左頂點 C4、右上角是環上的 O */
  function sugar(c, x, z, r, a = 1, col = y) {
    alpha(c, a, () => {
      const P = i => [x + r * Math.cos(i * Math.PI / 3), z + r * Math.sin(i * Math.PI / 3)];
      c.beginPath(); for (let i = 0; i < 6; i++) c[i ? 'lineTo' : 'moveTo'](...P(i)); c.closePath();
      c.fillStyle = rgba(col, 0.14); c.fill(); c.strokeStyle = col; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke();
      const q = P(5); if (r > 40) atom(c, 'O', q[0], q[1], 1, 0.82); else { c.beginPath(); c.arc(q[0], q[1], 7, 0, TAU); c.fillStyle = o; c.fill(); }
      if (r > 40) { const m = P(4); line(c, m[0], m[1], m[0], m[1] - 28, col, 4); fitText(c, 'CH₂OH', m[0] - 8, m[1] - 42, 22, col); }
    });
  }
  function step3(c, s) {
    const u = s.u, r = 54, Z = 172, q = sg(u, 1.2, 3.8), late = sg(u, 5.2, 6);
    frame(c, tr('葡萄糖脫水，一個接一個', 'Glucose units join by losing water'), null);
    const xa = lerp(170, 205, q), xb = lerp(440, 205 + 2 * r + 76, q), Zo = Z + 50;
    /* 兩端留下的 OH */
    const leg = (x, sd, a = 1) => { bond(c, [x + sd * r, Z], [x + sd * (r + 8), Zo], 1, w, a); };
    leg(xa, -1); fitText(c, 'HO', xa - r - 14, Zo + 14, 24, o); leg(xb, 1); fitText(c, 'OH', xb + r + 14, Zo + 14, 24, o);
    /* 左糖的 C1–OH 離開；右糖 C4–O–H 的 H 離開，O 留下來當橋 */
    const Oa = [xa + r + 8, Zo], Ob = [lerp(xb - r - 8, (xa + xb) / 2, q), Zo];
    bond(c, [xa + r, Z], Oa, 1, w, 1 - q * 5); bond(c, [xb - r, Z], Ob); bond(c, [xa + r, Z], Ob, 1, g, sg(q, 0.7, 1), 5);
    bond(c, Ob, [Ob[0] - 6, Zo + 32], 1, w, 1 - q * 5);
    sugar(c, xa, Z, r); sugar(c, xb, Z, r);
    leaving(c, Oa, [Oa[0] + 2, Zo + 32], [xb - r - 14, Zo + 32], [815, 152], q);
    atom(c, 'O', ...Ob);
    plus(c, 715, 160, sg(q, 0.85, 1));
    alpha(c, sg(q, 0.85, 1), () => { fitText(c, 'H₂O', 815, 208, 26, o); });
    alpha(c, sg(u, 3.8, 4.6), () => { fitText(c, tr('麥芽糖', 'Maltose'), 590, 145, 30, g, 200); fitText(c, 'C₁₂H₂₂O₁₁', 590, 190, 26, g); });
    alpha(c, 1 - sg(u, 1.2, 2), () => fitText(c, tr('兩個葡萄糖（其他 OH 省略）', '2 glucose (other OH omitted)'), 730, 160, 24, d, 360));
    fitText(c, '2 C₆H₁₂O₆ → C₁₂H₂₂O₁₁ ＋ H₂O', 715, 264, 26, w);
    alpha(c, 1 - sg(u, 8.2, 8.8), () => fitText(c, tr('每接上一個，就掉一個水', 'Each new link releases one water'), 480, 498, 27, y));
    /* 下排：長鏈 */
    if (late <= 0) return;
    alpha(c, late, () => {
      line(c, 35, 304, 925, 304, rgba(d, 0.25), 2);
      const N = 8, rr = 28, gap = 92, x0 = 480 - 3.5 * gap, zz = 352, pos = [];
      for (let i = 0; i < N; i++) { const k = sg(u, 5.4 + i * 0.36, 6.2 + i * 0.36); pos.push([lerp(1010 + i * 30, x0 + i * gap, k), k]); }
      for (let i = 0; i < N; i++) {
        const [x, k] = pos[i], on = clamp((k - 0.9) * 10);
        if (i) {
          const ox = x - gap / 2; alpha(c, on, () => { line(c, x - gap + rr, zz, ox, zz + 24, g, 4); line(c, x - rr, zz, ox, zz + 24, g, 4); c.beginPath(); c.arc(ox, zz + 24, 9, 0, TAU); c.fillStyle = o; c.fill(); });
          const f = clamp((u - (6.1 + i * 0.36)) / 0.9);                      /* 每接一個就掉一滴水 */
          if (f > 0) alpha(c, 1 - Math.max(0, f - 0.65) / 0.35, () => { const wz = zz + 38 + f * 34; [[-9, 8], [9, 8]].forEach(v => { c.beginPath(); c.arc(ox + v[0], wz + v[1], 6, 0, TAU); c.fillStyle = '#eef3f0'; c.fill(); }); c.beginPath(); c.arc(ox, wz, 9, 0, TAU); c.fillStyle = o; c.fill(); });
        }
        sugar(c, x, zz, rr);
      }
      alpha(c, sg(u, 9.1, 9.8), () => {
        line(c, x0 - rr, zz, x0 - gap / 2, zz + 20, g, 4); line(c, x0 + 7 * gap + rr, zz, x0 + 7.5 * gap, zz + 20, g, 4);
        fitText(c, '…', x0 - gap / 2 - 22, zz + 18, 30, g); fitText(c, '…', x0 + 7.5 * gap + 22, zz + 18, 30, g);
        fitText(c, tr('澱粉：很長的葡萄糖鏈', 'Starch: a very long glucose chain'), 480, 428, 26, g);
      });
    });
    alpha(c, sg(u, 8.8, 9.6), () => fitText(c, 'n C₆H₁₂O₆ → (C₆H₁₀O₅)ₙ ＋ n H₂O', 480, 498, 28, y));
  }

  /* ── 4 肽鍵 ── */
  function step4(c, s) {
    const u = s.u, Z = 218, S = 76, q = sg(u, 1.6, 4.4);
    frame(c, tr('胺基酸脫水，接出肽鍵', 'Amino acids lose water to form a peptide bond'), tr('－COOH ＋ H₂N－ → －CO－NH－ ＋ H₂O', '–COOH + H₂N– → –CO–NH– + H₂O'));
    const xa = lerp(92, 280, q), xb = lerp(584, 280 + 3 * S, q);               /* 兩個 N 的 x */
    const chain = (x, ala) => {
      const N = [x, Z], A = [x + S, Z], C = [x + 2 * S, Z], O1 = [x + 2 * S, Z - 62];
      bond(c, N, A); bond(c, A, C); bond(c, C, O1, 2); bond(c, N, [x, Z + 48]); bond(c, A, [x + S, Z - 50]);
      bond(c, A, [x + S, Z + (ala ? 86 : 50)]);
      if (ala) { const m = [x + S, Z + 86]; [[-42, 0], [42, 0], [0, 44]].forEach(v => { bond(c, m, [m[0] + v[0], m[1] + v[1]]); atom(c, 'H', m[0] + v[0], m[1] + v[1]); }); atom(c, 'C', ...m); }
      else atom(c, 'H', x + S, Z + 50);
      atom(c, 'H', x, Z + 48); atom(c, 'H', x + S, Z - 50); atom(c, 'O', ...O1); atom(c, 'N', ...N); atom(c, 'C', ...A); atom(c, 'C', ...C);
    };
    /* 不動的兩端 */
    bond(c, [xa, Z], [xa - 44, Z]); atom(c, 'H', xa - 44, Z);
    const e = xb + 3 * S - 14; bond(c, [xb + 2 * S, Z], [e, Z]); bond(c, [e, Z], [e + 40, Z]); atom(c, 'O', e, Z); atom(c, 'H', e + 40, Z);
    const oh = [xa + 3 * S - 14, Z], h1 = [oh[0] + 40, Z], h2 = [xb - 44, Z];
    bond(c, [xa + 2 * S, Z], oh, 1, w, 1 - q * 5); bond(c, [xb, Z], h2, 1, w, 1 - q * 5);
    bond(c, [xa + 2 * S, Z], [xb, Z], 1, g, sg(q, 0.7, 1), 6);
    chain(xa, false); chain(xb, true);
    leaving(c, oh, h1, h2, [418, 326], q);
    alpha(c, sg(q, 0.85, 1), () => fitText(c, 'H₂O', 348, 334, 28, o));
    fitText(c, tr('甘胺酸', 'glycine'), xa + S, 390, 26, w); fitText(c, tr('丙胺酸', 'alanine'), xb + S, 390, 26, w);
    /* 圈出肽鍵 */
    const k = sg(u, 5, 6.6);
    if (k > 0) {
      const cx = (xa + 2 * S + xb) / 2;
      c.save(); c.strokeStyle = y; c.lineWidth = 4; c.lineCap = 'round'; W5.rr(c, cx - 64, Z - 90, 128, 156, 26); c.setLineDash([530 * k, 600]); c.stroke(); c.restore();
      alpha(c, sg(u, 6.2, 7), () => fitText(c, tr('肽鍵 －CONH－', 'Peptide bond –CONH–'), cx, 94, 28, y));
    }
    alpha(c, sg(u, 7, 8), () => fitText(c, tr('兩個胺基酸接成二肽', 'Two amino acids make a dipeptide'), 508, 432, 26, g));
  }

  /* ── 5 數水 ── */
  function step5(c, s) {
    const u = s.u, Z = 150, G = 150, R5 = 44, q3 = sg(u, 5.4, 6.8);
    frame(c, tr('串 n 個，掉 n−1 個水', 'Join n units, lose n−1 waters'), tr('分子量 ＝ 單體總和 − 18(n−1)', 'Molar mass = sum of monomers − 18(n−1)'));
    const x0 = lerp(480 - G, 480 - 1.5 * G, q3), J = [sg(u, 0.8, 2), sg(u, 2, 3.2), q3];
    const X = [x0, x0 + G + 60 * (1 - J[0]), x0 + 2 * G + 110 * (1 - J[1]) + 60 * (1 - J[0]), lerp(1040, x0 + 3 * G, q3)];
    for (let i = 0; i < 3; i++) {
      const on = clamp((J[i] - 0.8) * 5), mx = x0 + (i + 0.5) * G; if (on <= 0) continue;
      line(c, X[i] + R5, Z, lerp(X[i] + R5, X[i + 1] - R5, on), Z, g, 6);
      const f = ez((u - [1.8, 3, 6.6][i]) / 0.8);
      const wz = lerp(Z + 6, Z + 78, f);
      alpha(c, f * 3, () => { WH.forEach(v => { bond(c, [mx, wz], [mx + v[0], wz + v[1]]); atom(c, 'H', mx + v[0], wz + v[1]); }); atom(c, 'O', mx, wz); });
      alpha(c, sg(f, 0.7, 1), () => fitText(c, '−18', mx, wz + 54, 26, o));
    }
    X.forEach((x, i) => {
      if (x > 1020) return;
      c.beginPath(); c.arc(x, Z, R5, 0, TAU); c.fillStyle = '#17404a'; c.fill(); c.strokeStyle = b; c.lineWidth = 4; c.stroke();
      fitText(c, '75', x, Z + 1, 32, w);
    });
    alpha(c, 1 - sg(u, 0.6, 1.4), () => fitText(c, tr('甘胺酸的分子量 75', 'Glycine: molar mass 75'), 480, 250, 26, b));
    const row = (n, z, a, col) => alpha(c, a, () => {
      box(c, 150, z - 28, 660, 56, rgba(col, 0.8), '#13352e', 14);
      fitText(c, tr(n + ' 個', n + ' units'), 215, z + 1, 27, col, 110);
      fitText(c, '75×' + n + ' − 18×' + (n - 1), 440, z + 1, 30, w);
      fitText(c, '＝ ' + (75 * n - 18 * (n - 1)), 700, z + 1, 32, y);
    });
    row(3, 342, sg(u, 3.8, 4.6), b); row(4, 414, sg(u, 7.6, 8.4), g);
  }

  mount('poly', (c, s) => [step1, step2, step3, step4, step5][s.n - 1](c, s), STEPS);
})();
