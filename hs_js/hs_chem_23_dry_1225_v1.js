/* hs_chem_23：乾電池，剖開來看（五步；純函式，p 為該步進度） */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, TAU, ph, clamp, lerp, rgba, fade, fitText, line, vec, dot, electron, box, chip, wire, flow, bulb, frame, mount} = C23;
  const ZN = '#9fb4c0', ZNI = '#ff8040', NHI = '#ffb27a', NH = '#8fe0a0', H2O = '#c4e6ee', MNO = '#b3a08c', MN2 = '#cf9a6b';
  const PASTE = '#cfc8a4', MIX = '#33383b', ROD = '#747c84', BRASS = '#d9b25a', SEAL = '#8a5f45';
  const rnd = i => { const v = Math.sin(i * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
  /* 墊不透明底，球後面的背景才不會透出來 */
  const ball = (c, x, z, r, col, label, size = 22) => { dot(c, x, z, W5.mix(col, '#0b1a15', 0.3), r); C23.ball(c, x, z, r, col, label, size); };
  const metal = (c, x, X, col) => {
    const gr = c.createLinearGradient(x, 0, X, 0);
    gr.addColorStop(0, W5.mix(col, '#0b1a15', 0.35)); gr.addColorStop(0.3, W5.mix(col, '#ffffff', 0.45)); gr.addColorStop(1, W5.mix(col, '#0b1a15', 0.35));
    return gr;
  };
  const rect = (c, x, z, wd, ht, r, fill, edge, lw = 2) => { W5.rr(c, x, z, wd, ht, r); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = lw; c.stroke(); } };

  /* ── 縱剖面：cx 中心、top 銅帽頂；原寸寬 200、高 320。eat 0..1 鋅殼變薄 ── */
  function cell(c, cx, top, s, {eat = 0, u = 0, hole = 0} = {}) {
    const T = lerp(20, 7, eat), IN = 100 - T, BT = 320 - T;
    c.save(); c.translate(cx, top); c.scale(s, s);
    /* 鋅殼（U 形），內壁被吃得凹凸不平 */
    rect(c, -100, 38, 200, 282, 10, metal(c, -100, 100, ZN), '#dfe9ee');
    c.beginPath(); c.moveTo(-IN, 38);
    for (let i = 0; i <= 16; i++) c.lineTo(-IN - eat * 5 * rnd(i), 58 + (BT - 58) * i / 16);
    for (let i = 1; i < 12; i++) c.lineTo(lerp(-IN, IN, i / 12), BT + eat * 4 * rnd(i + 30));
    for (let i = 16; i >= 0; i--) c.lineTo(IN + eat * 5 * rnd(i + 60), 58 + (BT - 58) * i / 16);
    c.lineTo(IN, 38); c.closePath(); c.fillStyle = '#16211f'; c.fill();
    c.save(); c.clip();
    c.fillStyle = PASTE; c.fillRect(-100, 76, 200, 250);
    /* 糊裡的離子緩緩晃動 */
    for (let i = 0; i < 26; i++) {
      const sd = i % 2 ? 1 : -1, bot = i > 19;
      const x = bot ? lerp(-60, 60, (i - 20) / 5) : sd * (75 + 4 * Math.sin(u * 1.3 + i * 2)), z = bot ? 291 + 3 * Math.sin(u * 1.5 + i) : 92 + i * 9.6 + 4 * Math.sin(u * 1.1 + i);
      dot(c, x, z, i % 3 ? '#8d8558' : ZNI, 2.6);
    }
    c.restore();
    if (hole > 0) { c.fillStyle = PASTE; c.beginPath(); c.arc(95, 262, 9 * hole, 0, TAU); c.fill(); }
    /* 隔膜 → 二氧化錳＋碳粉 → 碳棒 */
    rect(c, -68, 74, 136, 208, 6, '#f3ead2', '#fffaf0', 1);
    rect(c, -61, 74, 122, 201, 4, MIX, null);
    for (let i = 0; i < 120; i++) dot(c, -57 + 114 * rnd(i + 200), 79 + 191 * rnd(i + 400), ['#5a4a40', '#1b2022', '#6d6660', '#4a4038'][i % 4], 2 + 2 * rnd(i));
    rect(c, -IN, 40, IN * 2, 18, 3, SEAL, '#c49a7c', 1.5);
    rect(c, -16, 20, 32, 238, 5, metal(c, -16, 16, ROD), '#aab3ba', 1.5);
    rect(c, -44, 24, 88, 12, 4, metal(c, -44, 44, BRASS), '#f6dc9a', 1.5);
    rect(c, -22, 0, 44, 28, 7, metal(c, -22, 22, BRASS), '#f6dc9a', 1.5);
    c.restore();
  }
  /* 完整外觀：wd×ht 是殼身，帽另外往上凸 */
  function shell(c, cx, top, wd, ht, col, band) {
    rect(c, cx - wd * 0.19, top - wd * 0.15, wd * 0.38, wd * 0.2, 3, metal(c, cx - wd * 0.2, cx + wd * 0.2, '#c9d6d0'), '#ffffff', 1.2);
    rect(c, cx - wd / 2, top, wd, ht, wd * 0.08, metal(c, cx - wd / 2, cx + wd / 2, col), rgba(w, 0.7), 2);
    c.fillStyle = metal(c, cx - wd / 2, cx + wd / 2, band); c.fillRect(cx - wd / 2 + 1, top + ht * 0.12, wd - 2, ht * 0.16);
  }

  /* ── 第 2、3 步共用：電池接燈泡。電子由底部鋅殼 → 燈泡 → 銅帽 ── */
  const CX = 345, TOP = 106, BX = 118, BZ = 262;
  const PATH = [[CX, 424], [CX, 446], [BX, 446], [BX, BZ + 38], [BX - 10, BZ + 14], [BX + 0, BZ - 6], [BX - 8, BZ + 28], [62, BZ + 28], [62, 86], [CX, 86], [CX, TOP + 2]];
  function circuit(c, u, on, eat) {
    wire(c, PATH.slice(0, 4)); wire(c, PATH.slice(6));
    cell(c, CX, TOP, 1, {eat, u});
    if (on > 0.05) fade(c, on, () => flow(c, PATH, u, 16, 0.085, 8));
    bulb(c, BX, BZ, on, 26);
    fitText(c, '＋', CX + 46, 112, 28, o, 40); fitText(c, '－', CX + 36, 443, 28, b, 40);
    fade(c, on, () => { fitText(c, tr('電子', 'Electrons'), 142, 118, 22, b, 116); vec(c, 210, 118, 272, 118, b, 4); });
  }
  const PX = 500, PZ = 80, PW = 425, PH = 266;
  function zoom(c, sx, sz, bg, body) {
    line(c, sx + 11, sz - 8, PX, PZ + 14, rgba(y, 0.6), 2, true); line(c, sx + 11, sz + 8, PX, PZ + PH - 14, rgba(y, 0.6), 2, true);
    c.save(); c.strokeStyle = y; c.lineWidth = 3; c.beginPath(); c.arc(sx, sz, 14, 0, TAU); c.stroke(); c.restore();
    c.save(); W5.rr(c, PX, PZ, PW, PH, 14); c.fillStyle = bg; c.fill(); c.clip(); body(); c.restore();
    box(c, PX, PZ, PW, PH, y, null, 14, 2.5);
  }

  /* 1. 剖開來看 */
  function s1(c, p, u) {
    const cx = 480, cut = ph(p, 0.05, 0.2), X = lerp(cx - 112, cx + 112, cut);
    cell(c, cx, TOP, 1, {u});
    if (cut < 1) {
      c.save(); c.beginPath(); c.rect(X, 70, 300, 380); c.clip();
      rect(c, cx - 22, TOP, 44, 40, 7, metal(c, cx - 22, cx + 22, BRASS), '#f6dc9a');
      rect(c, cx - 104, TOP + 32, 208, 290, 10, metal(c, cx - 104, cx + 104, '#2f8f6b'), rgba(w, 0.7));
      c.fillStyle = metal(c, cx - 104, cx + 104, '#e0b83c'); c.fillRect(cx - 103, TOP + 60, 206, 50);
      c.restore();
      line(c, X, 88, X, 440, y, 3, true);
    }
    const L = [
      [0, 114, cx + 14, BRASS, tr('銅帽', 'Brass cap'), tr('正極端（＋）', 'Positive end (+)'), 0.22],
      [0, 200, cx + 8, '#c3ccd3', tr('碳棒', 'Carbon rod'), tr('只負責導電', 'Only conducts'), 0.31],
      [1, 260, cx - 38, '#d8c0ac', 'MnO₂ ＋ C', tr('二氧化錳混碳粉', 'MnO₂ with carbon powder'), 0.4],
      [0, 285, cx + 64, '#fff3d6', tr('隔膜', 'Separator'), tr('隔開兩邊，離子能過', 'Lets ions pass'), 0.49],
      [0, 370, cx + 74, '#e8dfb4', 'NH₄Cl ＋ ZnCl₂', tr('糊狀電解質，酸性', 'Acidic electrolyte paste'), 0.58],
      [1, 370, cx - 91, '#bcd0dc', tr('鋅殼', 'Zinc can'), tr('負極（陽極）', 'Negative end (anode)'), 0.67],
      [1, 155, cx - 60, '#d9a688', tr('封口', 'Seal'), tr('擋住水分跑掉', 'Keeps moisture in'), 0.76]];
    L.forEach(([left, z, tx, col, a1, a2, t0]) => fade(c, ph(p, t0, t0 + 0.06), () => {
      const x0 = left ? 338 : 622, q = ph(p, t0, t0 + 0.06), now = p >= t0 && p < t0 + 0.09;
      line(c, x0, z, lerp(x0, tx, q), z, '#0b1a15', 5); line(c, x0, z, lerp(x0, tx, q), z, col, 2.5);
      dot(c, tx, z, '#0b1a15', now ? 10 : 7.5); dot(c, tx, z, col, (now ? 7 : 5) + Math.sin(u * 4 + tx));
      const xt = left ? 328 : 632, al = left ? 'right' : 'left';
      fitText(c, a1, xt, z - 15, 26, col, 292, al); fitText(c, a2, xt, z + 16, 22, w, 292, al);
    }));
    frame(c, tr('把乾電池縱向剖開', 'Cut a dry cell in half, lengthways'),
      tr('中間是正極，外面的鋅殼就是負極', 'Positive in the middle; the zinc can is the negative end'), ph(p, 0.84, 0.92));
  }

  /* 2. 鋅殼給電子 */
  const AZ = [148, 206, 264, 322];
  function s2(c, p, u) {
    const on = ph(p, 0.08, 0.16), eat = 0.55 * clamp((p - 0.12) / 0.8);
    circuit(c, u, on, eat);
    const LV = [[1, 0.24, 640, 172], [2, 0.42, 580, 262], [0, 0.6, 546, 158]];
    zoom(c, CX + 92, 250, '#5f5b42', () => {
      c.fillStyle = '#26383d'; c.fillRect(742, PZ, 200, PH);
      [894, 832].forEach(x => AZ.forEach(z => ball(c, x, z, 27, ZN, 'Zn', 24)));
      AZ.forEach((z, i) => { if (!LV.some(v => v[0] === i)) ball(c, 770, z, 27, ZN, 'Zn', 24); });
      LV.forEach(([i, t0, X, Z], j) => {
        const e = ph(p, t0, t0 + 0.06), m = ph(p, t0 + 0.05, t0 + 0.2), z = AZ[i], ion = e > 0.6;
        if (m > 0) fade(c, m, () => { c.save(); c.setLineDash([6, 6]); c.strokeStyle = rgba(w, 0.55); c.lineWidth = 2; c.beginPath(); c.arc(770, z, 25, 0, TAU); c.stroke(); c.restore(); });
        ball(c, lerp(770, X, m) + m * 4 * Math.sin(u * 1.4 + j * 2), lerp(z, Z, m) + m * 4 * Math.cos(u * 1.2 + j), lerp(27, 30, e), ion ? ZNI : ZN, ion ? 'Zn²⁺' : 'Zn', ion ? 22 : 24);
      });
      /* 每個 Zn 留下 2 個電子，在鋅裡往下（往電池底部）走 */
      LV.forEach(([i, t0]) => [0, 1].forEach(n => {
        const q = clamp((p - t0 - n * 0.03) / 0.22); if (q <= 0 || q >= 1) return;
        const a = Math.min(1, q / 0.25), z = lerp(AZ[i], 372, clamp((q - 0.25) / 0.75));
        electron(c, lerp(n ? 797 : 805, 801, a), z + (n ? 9 : -9) * (1 - a), 10);
      }));
      c.fillStyle = 'rgba(11,26,21,0.88)'; c.fillRect(PX, PZ, PW, 36);
      fitText(c, tr('糊狀電解質', 'Electrolyte paste'), 620, 99, 22, '#e8dfb4', 220);
      fitText(c, tr('鋅殼', 'Zinc can'), 834, 99, 22, '#bcd0dc', 170);
      fade(c, ph(p, 0.32, 0.4), () => fitText(c, tr('Zn²⁺ 進入糊中', 'Zn²⁺ enters the paste'), 622, 322, 22, w, 226));
    });
    fade(c, ph(p, 0.28, 0.36), () => fitText(c, 'Zn → Zn²⁺ + 2e⁻', 712, 382, 32, o, 420));
    fade(c, ph(p, 0.62, 0.7), () => fitText(c, tr('鋅失去電子＝氧化，鋅殼是陽極', 'Zn is oxidised: the can is the anode'), 712, 430, 24, w, 425));
    frame(c, tr('接上燈泡：鋅殼交出電子', 'Connect a bulb: the zinc can gives electrons'),
      tr('鋅殼一邊放電，一邊變薄', 'As the cell runs, its zinc can gets thinner'), ph(p, 0.76, 0.84));
  }

  /* 3. MnO₂ 收電子 */
  function s3(c, p, u) {
    circuit(c, u, 1, 0.55 + 0.1 * p);
    const come = ph(p, 0.14, 0.28), e = ph(p, 0.32, 0.46), re = ph(p, 0.48, 0.56), go = ph(p, 0.58, 0.72);
    zoom(c, CX + 17, 262, '#2a2f31', () => {
      for (let i = 0; i < 60; i++) dot(c, 595 + 330 * rnd(i + 11), 116 + 230 * rnd(i + 77), i % 2 ? '#1b2022' : '#3d3a36', 4 + 6 * rnd(i));
      c.fillStyle = metal(c, 480, 592, ROD); c.fillRect(PX, PZ, 88, PH);
      /* 碳棒裡的電子一直往下送 */
      for (let i = 0; i < 5; i++) electron(c, 522 + (i % 2) * 14, 110 + ((u * 0.16 + i / 5) % 1) * 245, 9);
      const Z = [190, 270];
      if (re < 0.5) fade(c, 1 - re * 2, () => {
        Z.forEach((z, i) => {
          ball(c, 640, z, 38, MNO, 'MnO₂', 22);
          ball(c, lerp(880, 712, come) + (1 - come) * 4 * Math.sin(u * 2 + i), z, 32, NHI, 'NH₄⁺', 22);
        });
      });
      Z.forEach((z, i) => { if (e > 0 && e < 1) electron(c, lerp(556, 604, e), lerp(z - 40, z - 20, e) + i * 2, 11); });
      if (re > 0.5) fade(c, re * 2 - 1, () => {
        const wob = i => go * 4 * Math.sin(u * 1.5 + i * 2);
        box(c, 604, 188, 100, 84, '#f0c9a2', MN2, 38, 2.5); fitText(c, 'Mn₂O₃', 654, 231, 24, '#0d201a', 92);
        ball(c, lerp(712, 800, go) + wob(0), lerp(172, 156, go), 29, NH, 'NH₃');
        ball(c, lerp(740, 790, go) + wob(1), lerp(290, 302, go), 29, NH, 'NH₃');
        ball(c, lerp(740, 860, go) + wob(2), lerp(231, 228, go), 29, H2O, 'H₂O');
      });
      c.fillStyle = 'rgba(11,26,21,0.88)'; c.fillRect(PX, PZ, PW, 36);
      fitText(c, tr('碳棒', 'C rod'), 544, 99, 22, '#c3ccd3', 80);
      fitText(c, tr('MnO₂ 與碳粉', 'MnO₂ and carbon powder'), 756, 99, 22, '#d8c0ac', 320);
    });
    fade(c, ph(p, 0.3, 0.38), () => fitText(c, '2MnO₂ + 2NH₄⁺ + 2e⁻', 712, 370, 26, g, 420));
    fade(c, ph(p, 0.5, 0.58), () => fitText(c, '→ Mn₂O₃ + 2NH₃ + H₂O', 712, 404, 26, g, 420));
    fade(c, ph(p, 0.68, 0.76), () => fitText(c, tr('MnO₂ 得電子被還原＝氧化劑', 'MnO₂ is reduced: it is the oxidiser'), 712, 440, 24, w, 425));
    frame(c, tr('電子經碳棒進來，MnO₂ 收下', 'Electrons arrive through the rod; MnO₂ takes them'),
      tr('碳棒只負責導電，本身不變', 'The carbon rod only conducts; it does not change'), ph(p, 0.8, 0.88));
  }

  /* 4. 氨氣去哪 */
  function s4(c, p, u) {
    c.save(); W5.rr(c, 35, 80, 890, 266, 14); c.clip();
    c.fillStyle = '#2a2f31'; c.fillRect(35, 80, 460, 266);
    for (let i = 0; i < 80; i++) dot(c, 125 + 350 * rnd(i + 11), 120 + 230 * rnd(i + 77), i % 2 ? '#1b2022' : '#3d3a36', 4 + 6 * rnd(i));
    c.fillStyle = '#5f5b42'; c.fillRect(495, 80, 440, 266);
    for (let i = 0; i < 9; i++) rect(c, 488, 84 + i * 32, 14, 22, 4, '#f3ead2', null);
    c.fillStyle = metal(c, 25, 128, ROD); c.fillRect(35, 80, 88, 266);
    for (let i = 0; i < 5; i++) electron(c, 70 + (i % 2) * 16, 112 + ((u * 0.16 + i / 5) % 1) * 245, 9);
    c.fillStyle = '#26383d'; c.fillRect(812, 80, 120, 266);
    [148, 206, 264, 322].forEach(z => ball(c, 894, z, 27, ZN, 'Zn', 24));
    [148, 322].forEach(z => ball(c, 838, z, 27, ZN, 'Zn', 24));
    /* 兩組：1 個 Zn²⁺ 抓走 2 個 NH₃ */
    [[176, 0], [288, 0.05]].forEach(([z0, dt], j) => {
      const inn = ph(p, 0.06 + dt, 0.2 + dt), zc = ph(p, 0.38 + dt, 0.54 + dt), out = ph(p, 0.58 + dt, 0.76 + dt);
      const wob = 3 * Math.sin(u * 1.5 + j * 2), dx = lerp(0, 368, out);
      const zx = lerp(700, 219, zc) + dx + (1 - zc) * 5 * Math.sin(u * 1.3 + j), zz = z0 + wob;
      if (zc >= 1) [-28, 28].forEach(v => line(c, 172 + dx, z0 + v + wob, zx, zz, y, 6));
      [-28, 28].forEach((v, i) => fade(c, inn, () => ball(c, lerp(290 + i * 30, 172, inn) + dx, z0 + v + wob, 27, NH, 'NH₃')));
      ball(c, zx, zz, 30, ZNI, 'Zn²⁺');
      fade(c, ph(p, 0.74 + dt, 0.8 + dt), () => fitText(c, 'Zn(NH₃)₂²⁺', 628, z0 + 1, 24, y, 160, 'left'));
    });
    /* NH₄⁺ 想靠近碳棒，先被擋、後來進得去 */
    const near = 0.5 - 0.5 * Math.cos(u * 2.4), free = ph(p, 0.8, 0.9), hide = ph(p, 0.33, 0.38) * (1 - ph(p, 0.76, 0.8));
    fade(c, ph(p, 0.14, 0.2) * (1 - hide), () => ball(c, lerp(lerp(400, 262, near), 165, free), 231, 31, NHI, 'NH₄⁺'));
    fade(c, ph(p, 0.18, 0.24) * (1 - ph(p, 0.33, 0.38)), () => fitText(c, tr('NH₃ 擋在碳棒旁', 'NH₃ in the way'), 350, 172, 24, y, 220));
    c.fillStyle = 'rgba(11,26,21,0.88)'; c.fillRect(35, 80, 890, 36);
    fitText(c, tr('碳棒', 'C rod'), 79, 99, 22, '#c3ccd3', 80); fitText(c, tr('MnO₂ 與碳粉', 'MnO₂ and carbon'), 306, 99, 22, '#d8c0ac', 300);
    fitText(c, tr('隔膜', 'Separator'), 495, 99, 22, '#fff3d6', 130);
    fitText(c, tr('糊狀電解質', 'Electrolyte paste'), 680, 99, 22, '#e8dfb4', 210); fitText(c, tr('鋅殼', 'Zinc can'), 866, 99, 22, '#bcd0dc', 110);
    c.restore(); box(c, 35, 80, 890, 266, rgba(d, 0.6), null, 14, 2);
    fade(c, ph(p, 0.46, 0.54), () => fitText(c, 'Zn²⁺ + 2NH₃ → Zn(NH₃)₂²⁺', 480, 374, 28, y, 880));
    fade(c, ph(p, 0.74, 0.82), () => {
      box(c, 60, 400, 840, 50, g, '#13352e', 12, 2.5);
      fitText(c, tr('總反應　', 'Overall:  ') + 'Zn + 2MnO₂ + 2NH₄⁺ → Zn(NH₃)₂²⁺ + Mn₂O₃ + H₂O', 480, 426, 25, w, 815);
    });
    frame(c, tr('NH₃ 聚在碳棒旁，反應會變慢', 'NH₃ piling up by the rod slows the reaction'),
      tr('Zn²⁺ 把 NH₃ 抓走，電池才能繼續供電', 'Zn²⁺ takes the NH₃ away, so the cell keeps working'), ph(p, 0.86, 0.93));
  }

  /* 5. 一次電池 */
  function s5(c, p, u) {
    const A = ph(p, 0.02, 0.08), B = ph(p, 0.36, 0.42), D = ph(p, 0.62, 0.68);
    const panel = (x, t, col) => { box(c, x, 78, 286, 374, col, '#13352e', 14, 2.5); fitText(c, t, x + 143, 104, 26, col, 268); };
    fade(c, A, () => {
      panel(35, tr('鋅錳乾電池', 'Zinc–carbon cell'), o);
      const leak = ph(p, 0.2, 0.28);
      cell(c, 130, 130, 0.72, {eat: lerp(0.6, 1, ph(p, 0.06, 0.24)), u, hole: leak});
      if (leak > 0) fade(c, leak, () => {
        for (let i = 0; i < 3; i++) { const q = (u * 0.35 + i / 3) % 1; dot(c, 205 + 2 * Math.sin(i), lerp(318, 362, q * q), PASTE, 4.5 * Math.min(1, q * 4)); }
        c.save(); c.fillStyle = PASTE; c.beginPath(); c.ellipse(208, 365, 26 * leak, 5, 0, 0, TAU); c.fill(); c.restore();
      });
      fitText(c, tr('約', 'About'), 262, 152, 22, w, 100); fitText(c, '1.5 V', 262, 184, 30, y, 100);
      fade(c, leak, () => fitText(c, tr('漏液', 'Leak'), 264, 318, 24, k, 100));
      fade(c, ph(p, 0.26, 0.32), () => {
        fitText(c, tr('鋅耗掉、殼會破', 'Zinc thins and can split'), 178, 395, 22, w, 272);
        fitText(c, tr('不能充電', 'Not rechargeable'), 178, 428, 26, k, 272);
      });
    });
    fade(c, B, () => {
      panel(337, tr('鹼性電池', 'Alkaline cell'), g);
      shell(c, 480, 142, 62, 150, '#3a4a55', '#d98a3c');
      fitText(c, tr('電解質改用 KOH', 'Electrolyte: KOH'), 480, 320, 24, w, 270);
      /* 電量條：只表示「誰先用完」 */
      const run = clamp((p - 0.42) / 0.5);
      [[tr('鋅錳', 'Zn–C'), o, 1.9, 362], [tr('鹼性', 'Alkaline'), g, 0.55, 398]].forEach(([s, col, v, z]) => {
        const left = clamp(1 - run * v);
        fitText(c, s, 350, z, 22, w, 92, 'left'); box(c, 450, z - 11, 152, 22, d, '#0b1a15', 5, 2);
        if (left > 0.01) box(c, 453, z - 8, 146 * left, 16, null, col, 3);
      });
      fitText(c, tr('壽命較長', 'Lasts longer'), 480, 433, 26, g, 270);
    });
    fade(c, D, () => {
      panel(639, tr('台灣怎麼叫尺寸', 'Size names in Taiwan'), y);
      /* 實際比例：AA 14.5×50.5 mm、AAA 10.5×44.5 mm */
      const S = 4.1, base = 356;
      [[706, 14.5, 49.5, tr('3 號', 'No.3'), 'AA'], [849, 10.5, 43.5, tr('4 號', 'No.4'), 'AAA']].forEach(([x, wd, ht, s1, s2], i) => {
        shell(c, x, base - ht * S, wd * S, ht * S, i ? '#3f6f9c' : '#2f8f6b', '#e0b83c');
        const q = (u * 0.3 + i * 0.4) % 1; c.save(); c.globalAlpha *= 0.35 * Math.sin(Math.PI * q); c.fillStyle = '#ffffff'; c.fillRect(x - wd * S / 2 + 4 + q * (wd * S - 14), base - ht * S + 4, 6, ht * S - 8); c.restore();
        fitText(c, s1 + tr('＝', ' = ') + s2, x, 392, 24, w, 138);
      });
      fitText(c, tr('大小不同，都約 1.5 V', 'Both are about 1.5 V'), 782, 430, 24, y, 270);
    });
    frame(c, tr('用完就不能再充：一次電池', 'Used once, not recharged: a primary cell'),
      tr('一次電池用完不能充電，請拿去回收', 'Do not recharge a primary cell: recycle it'), ph(p, 0.78, 0.86));
  }

  const S = [s1, s2, s3, s4, s5];
  mount('dry', (c, {n, p, u}) => S[n - 1](c, p, u), [11, 11, 11, 12, 12]);
})();
