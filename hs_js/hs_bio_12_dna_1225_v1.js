/* hs_bio_12 ｜ 第 1 支動畫：從核苷酸到雙螺旋（搭配 work_5_kit_1103_v1.js）
   全課固定配色：A 珊瑚橘、T 黃、G 青綠、C 天藍；磷酸＝淡紫小圓、去氧核糖＝米色五邊形（U 之後用粉紅 #f472b6）
   五邊形的方位照真實糖環：朝向鹼基的頂點是 C1′，環上的 O 在 5′ 那一側；另一股整個轉 180°。 */
(() => {
  'use strict';
  if (!window.W5) return;
  const { COL, TAU, ease, lerp, seg, clamp01, rgba, mix, label, pill, ball, glow, arrow, font } = W5;

  const BASE = { A: '#ff8a5c', T: '#ffd84d', G: '#35d0a0', C: '#5cc4ff', U: '#f472b6' };   /* U 給 RNA 的幾支用 */
  const PHOS = '#b9a2f2', SUGAR = '#ead9b4', OXY = '#ff6b6b', INK = '#12302a', BOND = '#d9e2dd', DARK = '#0b1a15';
  const PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
  const SEQ = 'ATGGCTGAGTGGAAATAA';
  const PUR = b => b === 'A' || b === 'G';
  const NH = b => (b === 'A' || b === 'T' ? 2 : 3);

  /* 核苷酸的局部座標：原點＝糖中心，+y 朝鹼基 */
  const PITCH = 125, R = 32, D = 123, YC = 275, PX = -PITCH / 2, PY = -34, PR = 19, B0 = 44;
  const bEnd = b => (PUR(b) ? 118 : 94);
  const X = i => 480 + (i - 2.5) * PITCH;
  const YS = 222;                                   /* 第 2 步單股時，糖的高度 */
  const V = [90, 162, 234, 306, 18].map(d => [Math.cos(d * TAU / 360), Math.sin(d * TAU / 360)]);  /* C1′ O C4′ C3′ C2′ */

  /* ── 基本零件 ── */
  const turn = (x, y, a, k) => { const cs = Math.cos(a) * k, sn = Math.sin(a) * k; return (px, py) => [x + px * cs - py * sn, y + px * sn + py * cs]; };

  function poly(c, pts, r) {
    const n = pts.length, m0 = [(pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2];
    c.beginPath(); c.moveTo(m0[0], m0[1]);
    for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n]; c.arcTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, r); }
    c.closePath();
  }
  /* 有厚度感的實心形狀：陰影、斜向漸層、左上光澤、深色邊 */
  function solid(c, pts, r, color, dim) {
    const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const sh = v => (dim ? mix(v, DARK, dim) : v), hi = lerp(0.5, 0.12, dim || 0);
    c.save();
    if (!dim) { c.translate(3, 5); poly(c, pts, r); c.fillStyle = 'rgba(5,16,12,0.38)'; c.fill(); c.translate(-3, -5); }
    poly(c, pts, r);
    const g = c.createLinearGradient(x0, y0, x0 + (x1 - x0) * 0.55, y1);
    g.addColorStop(0, mix(color, dim ? DARK : '#ffffff', dim ? dim : 0.38)); g.addColorStop(0.42, sh(color)); g.addColorStop(1, mix(color, DARK, Math.max(0.25, dim || 0)));
    c.fillStyle = g; c.fill();
    c.lineWidth = 2; c.strokeStyle = mix(color, DARK, 0.55); c.stroke();
    c.clip();
    const w = x1 - x0, h = y1 - y0, gx = x0 + w * 0.3, gy = y0 + h * 0.2, gr = Math.max(6, Math.min(w, h) * 0.55);
    const q = c.createRadialGradient(gx, gy, 0, gx, gy, gr);
    q.addColorStop(0, 'rgba(255,255,255,' + hi + ')'); q.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = q; c.fillRect(x0, y0, w, h);
    c.restore();
  }
  function glyph(c, str, x, y, size, a) {
    if (a <= 0.01) return;
    c.save(); c.globalAlpha *= a; c.font = font(size, true); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillStyle = INK; c.fillText(str, x, y + size * 0.05); c.restore();
    if (W5.debug && a > 0.5) W5.boxes.push({ str, x0: x - size * 0.3, x1: x + size * 0.3, y0: y - size * 0.4, y1: y + size * 0.4, size });
  }
  function line(c, a, b, color, lw) {
    c.save(); c.lineCap = 'round'; c.strokeStyle = mix(color, DARK, 0.55); c.lineWidth = lw * 1.6;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
    c.strokeStyle = color; c.lineWidth = lw; c.stroke(); c.restore();
  }
  /* 嘌呤＝大小兩環、嘧啶＝一環；平的那一邊是配對面 */
  function basePts(b, w, y0, y1) {
    const h = y1 - y0;
    return PUR(b)
      ? [[-.42 * w, y0], [.42 * w, y0], [.74 * w, y0 + .2 * h], [.5 * w, y0 + .4 * h], [w, y0 + .56 * h], [w, y1], [-w, y1], [-w, y0 + .56 * h], [-.5 * w, y0 + .4 * h], [-.74 * w, y0 + .2 * h]]
      : [[-.5 * w, y0], [.5 * w, y0], [w, y0 + .36 * h], [w, y1], [-w, y1], [-w, y0 + .36 * h]];
  }
  function baseAt(c, M, b, k) {
    solid(c, basePts(b, 36, B0, bEnd(b)).map(p => M(p[0], p[1])), 7 * k, BASE[b]);
    if (PUR(b)) { const p = M(-17, B0 + 30), q = M(17, B0 + 30); c.save(); c.strokeStyle = 'rgba(18,48,42,0.4)'; c.lineWidth = 2 * k; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.stroke(); c.restore(); }
    const t = M(0, bEnd(b) - 23); glyph(c, b, t[0], t[1], 30 * k, 1);
  }
  function sugarAt(c, M, k) {
    solid(c, V.map(v => M(v[0] * R, v[1] * R)), 5 * k, SUGAR);
    const o = M(V[1][0] * (R - 3), V[1][1] * (R - 3)); ball(c, o[0], o[1], 12 * k, OXY); glyph(c, 'O', o[0], o[1], 22 * Math.max(1, k * 0.85), 1);
  }
  function phosAt(c, M, k) {
    const p = M(PX, PY);
    c.fillStyle = 'rgba(5,16,12,0.38)'; c.beginPath(); c.arc(p[0] + 3, p[1] + 5, PR * k, 0, TAU); c.fill();
    ball(c, p[0], p[1], PR * k, PHOS); glyph(c, 'P', p[0], p[1], 24 * k, 1);
  }
  const C4 = [V[2][0] * R, V[2][1] * R], C3 = [V[3][0] * R, V[3][1] * R];
  function nuc(c, x, y, a, k, b) {
    const M = turn(x, y, a, k);
    line(c, M(PX, PY), M(C4[0], C4[1]), BOND, 5 * k); line(c, M(0, R - 4), M(0, B0 + 4), BOND, 5 * k);
    baseAt(c, M, b, k); sugarAt(c, M, k); phosAt(c, M, k);
  }
  /* 接到下一個磷酸的鍵（第 i 個糖的 C3′ → 下一個磷酸） */
  function link(c, x, y, a, g) {
    if (g <= 0) return; const M = turn(x, y, a, 1), ex = PITCH + PX;
    line(c, M(C3[0], C3[1]), M(lerp(C3[0], ex, g), lerp(C3[1], PY, g)), BOND, 5);
  }
  function hbonds(c, x, yA, yB, n, g, gap, lw, a) {
    if (g <= 0 || a <= 0) return;
    c.save(); c.globalAlpha *= a; c.strokeStyle = COL.white; c.lineWidth = lw; c.setLineDash([lw * 1.7, lw * 1.25]);
    for (let j = 0; j < n; j++) { const q = x + (j - (n - 1) / 2) * gap; c.beginPath(); c.moveTo(q, yA); c.lineTo(q, lerp(yA, yB, g)); c.stroke(); }
    c.restore();
  }
  const fade = (c, a, fn) => { if (a <= 0.01) return; c.save(); c.globalAlpha *= Math.min(1, a); fn(); c.restore(); };
  function oh(c, x, y, a, k) {                       /* 3′ 端的 –OH */
    if (k <= 0) return; const M = turn(x, y, a, 1), p = M(C3[0], C3[1]), q = M(lerp(C3[0], 50, k), lerp(C3[1], PY, k)), t = M(66, PY);
    line(c, p, q, BOND, 5); fade(c, k, () => label(c, 'OH', t[0], t[1], '#ffb3a8', 24));
  }
  const endTop = (c, y, a) => fade(c, a, () => { label(c, '5′', X(0) + PX - 45, y + PY, COL.white, 32); label(c, '3′', X(5) + 112, y + PY, COL.white, 32); });
  const endBot = (c, y, a) => fade(c, a, () => { label(c, '5′', X(5) - PX + 45, y - PY, COL.white, 32); label(c, '3′', X(0) - 112, y - PY, COL.white, 32); });

  const YT = YC - D, YB = YC + D, PI = Math.PI;
  function pairBond(c, i, g) {
    const b = SEQ[i], q = PAIR[b]; hbonds(c, X(i), YT + bEnd(b) + 3, YB - bEnd(q) - 2, NH(b), g, 21, 4, 1);
  }
  const TOP = [
    ['核苷酸：DNA 的基本單位', 'Nucleotide: the building block of DNA'],
    ['核苷酸接成一股', 'Nucleotides join into one strand'],
    ['鹼基配對：A 配 T，G 配 C', 'Base pairing: A with T, G with C'],
    ['兩股反向平行', 'The two strands are antiparallel'],
    ['扭成雙螺旋', 'Twisting into a double helix']
  ];
  const KEY = [
    ['一個核苷酸＝磷酸＋去氧核糖＋一種含氮鹼基', 'One nucleotide = phosphate + deoxyribose + one base'],
    ['磷酸和糖交替接成骨架；5′ 端是磷酸，3′ 端是糖的 –OH', 'Phosphates and sugars alternate; 5′ end: phosphate, 3′ end: –OH'],
    ['A–T 有 2 條氫鍵，G–C 有 3 條氫鍵', 'A–T has 2 hydrogen bonds; G–C has 3'],
    ['兩股的 5′→3′ 方向相反，另一股的糖轉了 180°', 'The 5′→3′ directions are opposite; the sugars are turned 180°'],
    ['知道一股，就寫得出另一股', 'Know one strand, and you can write the other']
  ];

  /* ── 第 1 步 ── */
  const N1 = { x: 270, y: 185, k: 1.8 };
  const GRID = [['A', 690, 165, '腺嘌呤', 'Adenine'], ['T', 690, 360, '胸腺嘧啶', 'Thymine'], ['G', 850, 165, '鳥糞嘌呤', 'Guanine'], ['C', 850, 360, '胞嘧啶', 'Cytosine']];
  function gridBase(c, g, x, y, k) { baseAt(c, turn(x, y - k * (B0 + bEnd(g[0])) / 2, 0, k), g[0], k); }
  function step1(c, u) {
    const { x, y, k } = N1, f = ease(seg(u, 0, 1.5)), j = ease(seg(u, 2.1, 3.1));
    /* 先飛到分開的位置，再靠攏接上 */
    const off = (fx, fy, gx, gy) => [lerp(lerp(fx, gx, f), 0, j), lerp(lerp(fy, gy, f), 0, j)];
    const p = off(-330, -40, -28, -12), s = off(180, -330, 0, 0), b = off(60, 420, 0, 34), spin = (1 - f) * 1.6;
    const Mp = turn(x + p[0], y + p[1], 0, k), Ms = turn(x + s[0], y + s[1], spin, k), Mb = turn(x + b[0], y + b[1], 0, k);
    if (j > 0) {
      const a = Mp(PX, PY), a2 = Ms(C4[0], C4[1]), d = Ms(0, R - 4), d2 = Mb(0, B0 + 4);
      line(c, a2, [lerp(a2[0], a[0], j), lerp(a2[1], a[1], j)], BOND, 9); line(c, d, [lerp(d[0], d2[0], j), lerp(d[1], d2[1], j)], BOND, 9);
    }
    const hit = Math.sin(PI * seg(u, 2.9, 3.8));
    if (hit > 0) { glow(c, x - 74, y - 56, 60, COL.white, 0.5 * hit); glow(c, x, y + 70, 60, COL.white, 0.5 * hit); }
    /* 四種鹼基從這個鹼基的位置滑出來 */
    GRID.forEach((g, i) => {
      const t0 = 4.2 + i * 0.55, e = ease(seg(u, t0, t0 + 1.1)); if (e <= 0) return;
      gridBase(c, g, lerp(x, g[1], e), lerp(y + k * 81, g[2], Math.pow(e, 5)) - 62 * Math.sin(PI * e), lerp(1.6, 1.3, e));
      fade(c, seg(u, 6.9 + i * 0.12, 7.2 + i * 0.12), () => label(c, tr(g[3], g[4]), g[1], g[2] + (PUR(g[0]) ? 73 : 58), BASE[g[0]], 24));
    });
    fade(c, seg(u, 6.6, 7), () => label(c, tr('嘌呤（雙環）', 'Purines (two rings)'), 770, 92, COL.dim, 22));
    fade(c, seg(u, 7, 7.4), () => label(c, tr('嘧啶（單環）', 'Pyrimidines (one ring)'), 770, 294, COL.dim, 22));
    baseAt(c, Mb, 'A', k); sugarAt(c, Ms, k); phosAt(c, Mp, k);
    const la = seg(u, 1.2, 1.7);
    fade(c, la, () => {
      label(c, tr('磷酸', 'Phosphate'), x - 142 + p[0], y + 5 + p[1], PHOS, 24);
      label(c, tr('去氧核糖（五碳糖）', 'Deoxyribose (sugar)'), x + 74 + s[0], y + s[1], SUGAR, 24, 'left');
      label(c, tr('含氮鹼基', 'Nitrogenous base'), x + 80 + b[0], y + 172 + b[1], BASE.A, 24, 'left');
    });
    fade(c, seg(u, 3.2, 3.7), () => pill(c, tr('一個核苷酸', 'One nucleotide'), x, 444, COL.white, 24));
  }

  /* ── 第 2 步 ── */
  const land2 = i => (i === 0 ? 1 : 1.75 + (i - 1) * 0.75);
  function step2(c, u) {
    const e0 = ease(seg(u, 0, 1));
    GRID.forEach((g, i) => { const e = seg(u, i * 0.06, 0.7 + i * 0.06); if (e < 1) gridBase(c, g, g[1] + 420 * e * e, g[2], 1.3); });
    const sweep = seg(u, 5.0, 6.0);
    if (sweep > 0) {                                /* 骨架亮起：光沿著磷酸—糖一路掃過去，之後保留淡淡的光 */
      const n = 44;
      for (let i = 0; i <= n; i++) { const q = i / n; if (q > sweep) break; const near = Math.exp(-Math.pow((sweep - q) * 9, 2)) * (1 - seg(u, 6, 6.4)); glow(c, lerp(X(0) + PX, X(5) + 20, q), YS - 20, 46, COL.white, 0.075 + 0.16 * near); }
    }
    for (let i = 0; i < 5; i++) link(c, X(i), YS, 0, ease(seg(u, land2(i + 1) - 0.12, land2(i + 1) + 0.1)));
    oh(c, X(5), YS, 0, ease(seg(u, 5.6, 6.1)));
    for (let i = 5; i >= 0; i--) {
      if (i === 0) { nuc(c, lerp(N1.x, X(0), e0), lerp(N1.y, YS, e0), 0, lerp(N1.k, 1, e0), 'A'); continue; }
      const e = ease(seg(u, land2(i) - 0.95, land2(i))); if (e <= 0) continue;
      nuc(c, lerp(1060, X(i), e), lerp(400, YS, e) + 30 * Math.sin(PI * e), (1 - e) * 1.5, 1, SEQ[i]);
      const h = Math.sin(PI * seg(u, land2(i) - 0.1, land2(i) + 0.45)); if (h > 0) glow(c, X(i) + PX, YS + PY, 44, COL.white, 0.55 * h);
    }
    fade(c, seg(u, 5.2, 5.7), () => label(c, tr('磷酸—糖骨架', 'Sugar–phosphate backbone'), 480, 122, SUGAR, 26));
    fade(c, seg(u, 5.8, 6.3), () => label(c, tr('鹼基都朝同一側', 'All bases face the same side'), 480, 392, COL.white, 26));
    endTop(c, YS, seg(u, 5.6, 6.1));
  }

  /* ── 第 3 步（配上的那股從它的 5′ 端，也就是右邊開始） ── */
  const land3 = i => 1.75 + (5 - i) * 0.78;
  function strandTop(c, y) { for (let i = 0; i < 5; i++) link(c, X(i), y, 0, 1); oh(c, X(5), y, 0, 1); for (let i = 0; i < 6; i++) nuc(c, X(i), y, 0, 1, SEQ[i]); }
  function step3(c, u) {
    const up = ease(seg(u, 0, 0.9)), y = lerp(YS, YT, up);
    strandTop(c, y); endTop(c, y, 1);
    for (let i = 5; i > 0; i--) link(c, X(i), YB, PI, ease(seg(u, land3(i - 1) - 0.12, land3(i - 1) + 0.1)));
    oh(c, X(0), YB, PI, ease(seg(u, 5.9, 6.4)));
    for (let i = 5; i >= 0; i--) {
      const t = land3(i), e = ease(seg(u, t - 1, t)); if (e <= 0) continue;
      nuc(c, lerp(-130, X(i), e), YB + 10 * Math.sin(PI * e), PI - 0.45 * (1 - e), 1, PAIR[SEQ[i]]);
      pairBond(c, i, ease(seg(u, t, t + 0.35)));
      const s = seg(u, t + 0.25, t + 0.55);
      fade(c, s, () => label(c, String(NH(SEQ[i])), X(i) + 60, YC, COL.white, 30));
    }
    endBot(c, YB, seg(u, 5.9, 6.4));
  }

  /* ── 第 4 步 ── */
  function duplex(c) {
    strandTop(c, YT);
    for (let i = 5; i > 0; i--) link(c, X(i), YB, PI, 1);
    oh(c, X(0), YB, PI, 1);
    for (let i = 0; i < 6; i++) { nuc(c, X(i), YB, PI, 1, PAIR[SEQ[i]]); pairBond(c, i, 1); }
  }
  function dirArrows(c, a, b, al) {
    fade(c, al, () => {
      if (a > 0.03) arrow(c, 105, 78, lerp(105, 855, a), 78, COL.white, 5, 20);
      if (b > 0.03) arrow(c, 855, 472, lerp(855, 105, b), 472, COL.white, 5, 20);
    });
  }
  function ring(c, x, y, a) { fade(c, a, () => { c.strokeStyle = COL.white; c.lineWidth = 4; c.beginPath(); c.arc(x, y, 43, 0, TAU); c.stroke(); }); }
  function step4(c, u) {
    duplex(c); endTop(c, YT, 1); endBot(c, YB, 1);
    dirArrows(c, ease(seg(u, 0.3, 1.6)), ease(seg(u, 1.5, 2.8)), 1);
    /* 複製一個糖，邊往下移邊轉 180°，剛好疊上另一股的糖 */
    const e = ease(seg(u, 3.4, 5.2)), x = X(2);
    ring(c, x, YT, seg(u, 3, 3.3)); ring(c, x, YB, seg(u, 5.1, 5.4));
    if (u > 3.1 && u < 5.3) { const q = x + 62 * Math.sin(PI * e), y = lerp(YT, YB, e); glow(c, q, y, 62, COL.white, 0.5 * Math.sin(PI * e)); sugarAt(c, turn(q, y, PI * e, 1), 1); }
  }

  /* ── 第 5 步：同一組零件縮小、扭轉。z＝sinφ 朝向觀眾，φ 往右遞增 → 右手螺旋 ── */
  function step5(c, u) {
    const m = ease(seg(u, 0.5, 2.7)), tw = ease(seg(u, 0.9, 3.8));
    const w = Math.max(0, u - 3), rot = 0.42 * (w < 1 ? w * w / 2 : w - 0.5);
    const pitch = lerp(PITCH, 44, m), cI = lerp(2.5, 8.5, m), yc = lerp(YC, 240, m), rad = lerp(D, 108, m), far = 150 * (1 - ease(seg(u, 0, 0.6)));
    const phi = q => tw * TAU / 10 * (q - cI) + rot;
    /* 第 7 對起先從右邊接上（0.6 秒內），之後整條連續地縮小、扭轉 */
    const PX5 = (q, own) => 480 + (q - cI) * pitch + far * clamp01(own - 5);
    const at = (q, r, own) => { const f = phi(q); return [PX5(q, own == null ? q : own), yc - r * Math.cos(f), Math.sin(f)]; };
    const dimZ = z => (0.05 * (1 - z) + 0.5 * Math.max(0, -z)) * tw;
    const N = SEQ.length, tube = 13 * m, zf = -0.6 * (1 - tw);   /* zf：還沒扭轉時全部算前面 */

    function backbone(front) {
      for (const sg of [1, -1]) {
        /* 骨架管子 */
        if (tube > 0.6) {
          const pts = []; const S = 8, a0 = sg > 0 ? -0.5 : 0, a1 = sg > 0 ? N - 1 : N - 0.5;
          for (let q = a0; q <= a1 + 1e-6; q += 1 / S) { const p = at(q, sg * (rad + 34 * (1 - m) * Math.abs(Math.sin(PI * q)))); p[2] *= sg; pts.push(p); }
          for (const [lw, off, kind] of [[tube + 4, 0, 0], [tube, 0, 1], [tube * 0.3, -tube * 0.2, 2]]) {
            c.lineCap = kind === 0 ? 'butt' : 'round'; c.lineWidth = lw;
            for (let i = 0; i < pts.length - 1; i++) {
              const p = pts[i], q = pts[i + 1], z = (p[2] + q[2]) / 2; if ((z >= zf) !== front) continue;
              const base = kind === 0 ? '#5c5540' : kind === 1 ? SUGAR : '#fffaf0';
              c.strokeStyle = mix(base, DARK, kind === 0 ? 0.35 + dimZ(z) * 0.6 : dimZ(z) * (kind === 2 ? 1.15 : 1));
              c.beginPath(); c.moveTo(p[0], p[1] + off); c.lineTo(q[0], q[1] + off); c.stroke();
            }
          }
        }
        for (let i = 0; i < N; i++) {               /* 鍵先畫，零件再蓋上去 */
          const f = phi(i), z = Math.sin(f) * sg, cs = Math.cos(f), s = at(i, sg * rad, i), Rr = lerp(R, 10, m);
          const M = (a, b) => [s[0] + sg * a, s[1] + sg * b * cs], p = at(i - 0.5 * sg, sg * (rad + 34 * (1 - m)), i);
          if (((z >= zf) === front) && m < 0.4) {
            const v4 = M(V[2][0] * Rr, V[2][1] * Rr), v3 = M(V[3][0] * Rr, V[3][1] * Rr), nx = i + sg, lw = 5 * (1 - m / 0.45);
            line(c, v4, p, BOND, lw);
            if (nx >= 0 && nx < N && Math.abs(PX5(nx, nx) - s[0]) < pitch + 4) line(c, v3, at(i + 0.5 * sg, sg * (rad + 34 * (1 - m)), nx), BOND, lw);
          }
        }
        for (let i = 0; i < N; i++) {
          const f = phi(i), z = Math.sin(f) * sg, cs = Math.cos(f), s = at(i, sg * rad, i);
          const q = i - 0.5 * sg, zp = Math.sin(phi(q)) * sg, p = at(q, sg * (rad + 34 * (1 - m)), i);
          const Rr = lerp(R, 10, m), M = (a, b) => [s[0] + sg * a, s[1] + sg * b * cs];
          if ((z >= zf) === front) {
            const flat = Math.max(0.35, Math.abs(cs)) * (cs < 0 ? -1 : 1);
            solid(c, V.map(v => [s[0] + sg * v[0] * Rr, s[1] + sg * v[1] * Rr * flat]), lerp(5, 2, m), SUGAR, dimZ(z) || 0);
            const oa = 1 - seg(m, 0, 0.25);
            if (oa > 0) { const o = M(V[1][0] * (Rr - 3), V[1][1] * (Rr - 3)); fade(c, oa, () => { ball(c, o[0], o[1], 12, OXY); glyph(c, 'O', o[0], o[1], 22, 1); }); }
          }
          if ((zp >= zf) === front) { ball(c, p[0], p[1], lerp(PR, 8.5, m) * (1 + 0.12 * zp * tw), mix2(PHOS, dimZ(zp))); glyph(c, 'P', p[0], p[1], 24, 1 - seg(m, 0, 0.25)); }
        }
      }
    }
    function rungs() {
      const hw = lerp(36, 14.5, m), b0 = lerp(B0, 7, m);
      for (let i = 0; i < N; i++) {
        const f = phi(i), cs = Math.cos(f), x = PX5(i, i), ends = [];
        const order = Math.sin(f) > 0 ? [-1, 1] : [1, -1];
        for (const sg of order) {
          const b = sg > 0 ? SEQ[i] : PAIR[SEQ[i]], e = PUR(b) ? lerp(5, -4, m) : lerp(29, 13, m), top = rad - b0;
          const Y = r => yc - sg * r * cs, z = Math.sin(f) * sg * 0.5, dm = dimZ(z) * 0.9;
          ends[sg > 0 ? 0 : 1] = Y(e);
          if (m < 0.9) line(c, [x, Y(rad - lerp(R, 10, m) + 4)], [x, Y(top - 4)], BOND, 5 * (1 - m));
          if (Math.abs(cs) * (top - e) > 6) {
            solid(c, basePts(b, hw, 0, top - e).map(q => [x + sg * q[0], Y(top - q[1])]), Math.min(lerp(7, 4, m), Math.abs(cs) * 8), BASE[b], dm);
            const sa = 1 - seg(m, 0, 0.3);
            if (PUR(b) && sa > 0) fade(c, sa, () => { c.strokeStyle = 'rgba(18,48,42,0.4)'; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 17, Y(top - 30)); c.lineTo(x + 17, Y(top - 30)); c.stroke(); });
            glyph(c, b, x, Y(e + lerp(23, PUR(b) ? 27 : 30, m)), lerp(30, 24, m), ease(seg(Math.abs(cs), 0.62, 0.82)));
          }
        }
        hbonds(c, x, ends[0] + 2 * cs, ends[1] - 2 * cs, NH(SEQ[i]), 1, lerp(21, 9, m), lerp(4, 2.6, m), seg(Math.abs(cs), 0.25, 0.5));
      }
    }
    backbone(false); rungs(); backbone(true);

    const out = 1 - seg(u, 0, 0.4); oh(c, X(5), YT, 0, out); oh(c, X(0), YB, PI, out); endTop(c, YT, out); endBot(c, YB, out); dirArrows(c, 1, 1, out);
    fade(c, seg(u, 3.4, 3.9), () => label(c, tr('示意圖；真實每一圈約 10 個鹼基對', 'Schematic; real DNA: about 10 base pairs per turn'), 936, 82, COL.dim, 22, 'right'));
    /* 已知一股 → 逐字寫出另一股 */
    const sx = i => 480 + (i - 8.5) * 34, a1 = seg(u, 3.6, 4.1);
    fade(c, a1, () => {
      label(c, '5′', sx(0) - 46, 418, COL.white, 26); label(c, '3′', sx(17) + 46, 418, COL.white, 26);
      for (let i = 0; i < N; i++) label(c, SEQ[i], sx(i), 418, BASE[SEQ[i]], 28, 'center', true);
    });
    for (let i = 0; i < N; i++) {
      const e = ease(seg(u, 4.3 + i * 0.16, 4.75 + i * 0.16)); if (e <= 0) continue;
      const b = PAIR[SEQ[i]]; fade(c, e * 1.6, () => label(c, b, sx(i), lerp(418, 458, e), BASE[b], 28, 'center', true));
    }
    fade(c, seg(u, 4.2, 4.6), () => { label(c, '3′', sx(0) - 46, 458, COL.white, 26); label(c, '5′', sx(17) + 46, 458, COL.white, 26); });
  }
  function mix2(h, t) { const m = mix(h, DARK, t).match(/\d+/g); return '#' + m.map(v => (+v).toString(16).padStart(2, '0')).join(''); }

  /* 後面幾支動畫共用的零件 */
  window.Bio12 = { BASE, PHOS, SUGAR, OXY, INK, BOND, DARK, PAIR, SEQ, PUR, NH, V, poly, solid, glyph, line, basePts, hbonds, fade, mix2,
    backdrop(c) { const g = c.createRadialGradient(480, 250, 60, 480, 270, 620); g.addColorStop(0, '#17382d'); g.addColorStop(1, '#0c1e18'); c.fillStyle = g; c.fillRect(0, 0, 960, 540); },
    caption(c, top, key) { label(c, tr(...top), 480, 36, COL.white, 28); label(c, tr(...key), 480, 510, COL.yellow, 25); } };

  W5.register('dna', {
    canvas: 'cvs-dna',
    steps: [9, 8, 9, 7, 9],
    draw(c, s) {
      Bio12.backdrop(c);
      [step1, step2, step3, step4, step5][s.n - 1](c, s.u);
      Bio12.caption(c, TOP[s.n - 1], KEY[s.n - 1]);
    }
  });
})();
