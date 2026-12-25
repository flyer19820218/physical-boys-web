/* hs_phy_23：電表接法與故障判斷（五步；純函式，u 為該步已過秒數）
   共同約定：電池正極在左，電子由右側負極出發、逆時針走到正極；橘線＝與正極同電位的導線。 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, r, clamp, fade, fitText, line, dot, chip, wire, length, along, electron, legend, cell, bulb, sw, meter, mars} = P23;
  const {lerp, arrow, glow, ease} = W5;
  const WIRE = '#c9d6d0';
  const at = (u, a, z) => ease(clamp((u - a) / (z - a)));          /* 第 a～z 秒由 0→1 */
  const title = (c, zh, en, a = 1) => fade(c, a, () => fitText(c, tr(zh, en), 480, 60, 28, y, 900));

  /* 電子流（同 P23.flow），可略過被拆開的那一段 */
  function stream(c, pts, travel, a = 1, skip) {
    const L = length(pts), n = Math.round(L / 60);
    fade(c, a, () => {
      for (let i = 0; i < n; i++) { const P = along(pts, ((travel + i * L / n) % L) / L); if (!skip || !skip(P)) electron(c, P[0], P[1]); }
    });
  }
  /* 矩形迴路，負極 → 正極；bx 為電池中心 */
  const loop = (x, X, z, Z, bx) => [[bx + 34, Z], [X, Z], [X, z], [x, z], [x, Z], [bx - 34, Z]];
  const signs = (c, x, z) => { fitText(c, '＋', x - 54, z - 22, 24, o, 30); fitText(c, '－', x + 54, z - 22, 24, b, 30); };
  /* 並聯的電表：表在 (x, z)，兩條引線往上接到 top；half 是引線半寬 */
  function across(c, x, z, top, half, type, frac, value, plusCol = o) {
    wire(c, [[x - 38, z], [x - half, z], [x - half, top]], plusCol, 4);
    wire(c, [[x + 38, z], [x + half, z], [x + half, top]], WIRE, 4);
    dot(c, x - half, top, w, 7); dot(c, x + half, top, w, 7);
    meter(c, x, z, type, frac, value); signs(c, x, z);
  }
  const samePot = (c, a) => fade(c, a, () => {
    fitText(c, tr('橘線：與正極同電位', 'Orange: same potential as +'), 936, 516, 22, o, 400, 'right');
  });

  /* 1. 安培計串聯：取下一段導線，把安培計接進缺口 */
  function s1(c, u) {
    const Z = 420, T = 180, ax = 320, bx = 610, P = loop(140, 820, T, Z, 380);
    const out = at(u, 1.2, 2.2), inn = at(u, 2.4, 3.8), on = u < 1.2 || u >= 3.8, hot = at(u, 4.6, 5.4);
    wire(c, P.slice(0, 3).concat([[ax + 38, T]])); wire(c, [[ax - 38, T]].concat(P.slice(3)));
    fade(c, hot, () => wire(c, [[346, Z], [140, Z], [140, T], [ax - 38, T]], o));
    stream(c, P, 70 * (Math.min(u, 1.2) + Math.max(0, u - 3.8)), on ? 1 : 0.4, q => u >= 1.2 && q[1] === T && Math.abs(q[0] - ax) < 46);
    fade(c, 1 - at(u, 1.9, 2.4), () => wire(c, [[ax - 38, T - 60 * out], [ax + 38, T - 60 * out]]));
    if (u > 1.2) { dot(c, ax - 38, T, w, 7); dot(c, ax + 38, T, w, 7); }
    fade(c, at(u, 2.2, 2.7), () => meter(c, ax, lerp(310, T, inn), 'A', 0.6 * at(u, 3.8, 4.4), u > 4.2 ? '0.30 A' : ''));
    cell(c, 380, Z, true, '3 V'); sw(c, 620, Z, 1, tr('開關', 'Switch'));
    bulb(c, bx, T, on ? 0.85 : 0);
    fade(c, hot, () => {
      signs(c, ax, T);
      fitText(c, tr('＋端靠電池正極那側', '+ faces the battery +'), 166, 300, 24, o, 290, 'left');
    });
    fade(c, at(u, 4.2, 4.8), () => {
      fitText(c, tr('內電阻 ≈ 0', 'Resistance ≈ 0'), ax, 244, 24, w, 230);
      fitText(c, tr('亮度不變', 'Same brightness'), bx, 244, 24, w, 230);
    });
    title(c, '安培計串聯：拆開導線，接進電流的路上', 'Ammeter in series: open the wire and insert it');
    legend(c);
  }

  /* 2. 伏特計並聯：不用拆線，兩條引線搭在燈泡兩端 */
  function s2(c, u) {
    const Z = 420, T = 170, x = 480, P = loop(140, 820, T, Z, 380), up = at(u, 1.2, 2.8), hit = at(u, 2.8, 3.5), hi = at(u, 4.2, 5);
    wire(c, P);
    fade(c, hi, () => wire(c, [[346, Z], [140, Z], [140, T], [x - 28, T]], o));
    stream(c, P, 70 * u);
    cell(c, 380, Z, true, '3 V'); sw(c, 620, Z, 1, tr('開關', 'Switch'));
    bulb(c, x, T, 0.85);
    across(c, x, 310, lerp(262, T, up), 104, 'V', 0.6 * hit, u > 3.2 ? '3 V' : '', hi > 0.5 ? o : WIRE);
    fade(c, hi, () => {
      fitText(c, tr('＋端接', '+ goes to the'), 258, 270, 24, o, 200);
      fitText(c, tr('高電位側', 'high side'), 258, 304, 24, o, 200);
    });
    fade(c, at(u, 3.4, 4.1), () => {
      fitText(c, tr('內電阻極大', 'Huge resistance'), 702, 270, 24, w, 210);
      fitText(c, tr('幾乎沒有電流進去', 'Almost no current'), 702, 304, 24, w, 210);
    });
    title(c, '伏特計並聯：跨接在燈泡兩端', 'Voltmeter in parallel: connect it across the bulb');
    legend(c);
  }

  /* 3. 接錯：左 安培計並聯（短路）；右 伏特計串聯（燈不亮） */
  function s3(c, u) {
    const T = 180, Z = 430;
    line(c, 480, 100, 480, 480, d, 2, true);
    /* 左 */
    const bx = 245, hit = 1.8, L = loop(50, 440, T, Z, bx), bad = u >= hit;
    const S = [[bx + 34, Z], [440, Z], [440, T], [340, T], [340, 296], [150, 296], [150, T], [50, T], [50, Z], [bx - 34, Z]];
    wire(c, L);
    const mt = lerp(250, T, at(u, 0.8, hit));
    wire(c, [[150, mt], [150, 296], [340, 296], [340, mt]], WIRE, 4);
    if (bad) stream(c, S, 260 * (u - hit)); else stream(c, L, 65 * u);
    dot(c, 150, mt, w, 7); dot(c, 340, mt, w, 7);
    cell(c, bx, Z, true); bulb(c, bx, T, bad ? 0 : 0.85);
    const heat = at(u, hit + 0.3, hit + 1.6);
    if (heat > 0) glow(c, bx, 296, 40 + 45 * heat, r, 0.55 * heat);
    meter(c, bx, 296, 'A', 1.02 * at(u, hit, hit + 0.25) + (bad ? 0.04 * Math.sin(u * 40) : 0), u > hit + 0.3 ? tr('超出範圍', 'Off scale') : '');
    signs(c, bx, 296);
    fade(c, at(u, 2.6, 3.2), () => {
      arrow(c, 72, 356, 168, 356, r, 7, 18);
      fitText(c, tr('短路，大電流', 'Short: huge current'), 184, 357, 24, r, 230, 'left');
    });
    fade(c, at(u, 3.2, 3.8), () => fitText(c, tr('燈熄滅，安培計可能燒壞', 'Bulb off; ammeter may burn out'), bx, 480, 26, w, 420));
    /* 右 */
    const vx = 640, lx = 810, R = loop(520, 910, T, Z, 715), a = 4.6, z = 5.8, off = u >= a;
    wire(c, R.slice(0, 3).concat([[vx + 38, T]])); wire(c, [[vx - 38, T]].concat(R.slice(3)));
    stream(c, R, 65 * Math.min(u, a), off ? 0.4 : 1, q => off && q[1] === T && Math.abs(q[0] - vx) < 46);
    if (!off) wire(c, [[vx - 38, T], [vx + 38, T]]);
    if (!off) stream(c, R, 65 * u, 1, q => !(q[1] === T && Math.abs(q[0] - vx) < 46));
    if (off) { dot(c, vx - 38, T, w, 7); dot(c, vx + 38, T, w, 7); }
    fade(c, at(u, a, a + 0.4), () => meter(c, vx, lerp(300, T, at(u, a + 0.2, z)), 'V', 0.6 * at(u, z, z + 0.5), u > z + 0.3 ? '≈ 3 V' : ''));
    if (u >= z) signs(c, vx, T);
    cell(c, 715, Z, true); bulb(c, lx, T, off ? 0 : 0.85);
    fade(c, at(u, z + 0.2, z + 0.7), () => {
      fitText(c, tr('內電阻極大', 'Huge resistance'), 715, 290, 24, w, 350);
      fitText(c, tr('電子幾乎不流動', 'Electrons barely move'), 715, 326, 24, b, 350);
    });
    fade(c, at(u, z + 0.6, z + 1.1), () => fitText(c, tr('燈不亮，幾乎沒有電流', 'Bulb off; almost no current'), 715, 480, 26, w, 420));
    fitText(c, tr('✕ 安培計並聯', '✕ Ammeter in parallel'), bx, 60, 28, y, 420);
    fitText(c, tr('✕ 伏特計串聯', '✕ Voltmeter in series'), 715, 60, 28, y, 420);
    legend(c);
  }

  /* 伏特計依序量三個位置：stops = [[x, 開始接觸秒, 離開秒, 指針, 讀數]…]。引線先放下、平移、再搭上去 */
  function probe(c, u, stops, T, first) {
    let i = 0; while (i < stops.length - 1 && u >= stops[i][2]) i++;
    const S = stops[i], Q = stops[Math.max(0, i - 1)], t0 = i ? Q[2] : first, k = clamp((u - t0) / (S[1] - t0));
    const x = lerp(Q[0], S[0], ease(clamp((k - 0.25) / 0.5))), lift = i ? Math.max(1 - k / 0.25, (k - 0.75) / 0.25) : (k - 0.75) / 0.25;
    const on = u >= S[1];
    fade(c, at(u, first, first + 0.4), () => across(c, x, 326, lerp(T + 34, T, clamp(lift)), 72, 'V', on ? S[3] * at(u, S[1], S[1] + 0.35) : 0, on ? S[4] : '', WIRE));
  }
  const results = (c, u, stops, names) => stops.forEach((S, i) => fade(c, at(u, S[1] + 0.3, S[1] + 0.7), () => chip(c, names[i] + '  ' + S[4], S[0], 118, S[3] > 0 ? y : w, 24, 210)));

  /* 4. 通路：依序量導線、閉合開關、燈泡 */
  function s4(c, u) {
    const T = 190, Z = 430, P = loop(120, 840, T, Z, 480);
    const st = [[480, 1.5, 2.9, 0, '≈ 0 V'], [715, 3.8, 5.1, 0, '≈ 0 V'], [245, 6.2, 99, 0.6, '≈ 3 V']];
    wire(c, P); fade(c, at(u, 0.2, 0.9), () => wire(c, [[446, Z], [120, Z], [120, T], [217, T]], o));
    stream(c, P, 70 * u);
    cell(c, 480, Z, true, '3 V'); bulb(c, 245, T, 0.85); sw(c, 715, T, 1);
    probe(c, u, st, T, 0.4);
    results(c, u, st, [tr('導線', 'Wire'), tr('閉合開關', 'Switch'), tr('燈泡', 'Bulb')]);
    title(c, '通路：電壓幾乎都在燈泡兩端', 'Working circuit: nearly all the voltage is across the bulb');
    legend(c); samePot(c, at(u, 0.2, 0.9));
  }

  /* 燈絲斷掉的燈泡：交叉線中間斷開 */
  function broken(c, x, z, a) {
    bulb(c, x, z, 0);
    fade(c, a, () => {
      dot(c, x, z, '#1d3a32', 26);
      [[-1, -1], [1, 1], [-1, 1], [1, -1]].forEach(([i, j]) => line(c, x + 19 * i, z + 19 * j, x + 10 * i, z + 10 * j, r, 4));
    });
  }
  /* 5. 斷路：兩燈串聯，乙燈燈絲斷；逐一量，讀到 3 V 的就是斷口 */
  function s5(c, u) {
    const T = 190, Z = 430, cut = 1.1, off = u >= cut, P = loop(70, 770, T, Z, 420), A = 180, B = 420, K = 660;
    const st = [[A, 2.6, 3.5, 0, '0 V'], [K, 4.6, 5.4, 0, '0 V'], [B, 6.3, 99, 0.6, '3 V']], got = at(u, 6.6, 7.1);
    wire(c, P); fade(c, at(u, 1.5, 2.1), () => wire(c, [[386, Z], [70, Z], [70, T], [B - 28, T]], o));
    stream(c, P, 45 * Math.min(u, cut), off ? 0.4 : 1);
    cell(c, 420, Z, true, '3 V');
    bulb(c, A, T, off ? 0 : 0.45); if (off) broken(c, B, T, got); else bulb(c, B, T, 0.45);
    sw(c, K, T, 1);
    if (u > 1.4) probe(c, u, st, T, 1.5);
    results(c, u, st, [tr('甲燈', 'Bulb 1'), tr('開關', 'Switch'), tr('乙燈', 'Bulb 2')]);
    fade(c, got, () => fitText(c, tr('燈絲斷在這裡', 'Broken filament'), 520, 262, 24, r, 220, 'left'));
    line(c, 815, 470, 925, 470, d, 3);
    mars(c, 'full_front', 870, 470, 260);
    if (u < 6.6) title(c, off ? '兩顆都熄了，電子停住。斷在哪裡？' : '兩顆燈串聯，正常發亮', off ? 'Both bulbs go out and electrons stop. Where is the break?' : 'Two bulbs in series, both lit');
    else title(c, '只有一處斷：完好元件 0 V，斷口讀到 3 V', 'Only one break: good parts read 0 V, the break reads 3 V', got);
    legend(c); samePot(c, at(u, 1.5, 2.1));
  }

  const S = [s1, s2, s3, s4, s5];
  W5.register('meter', {canvas: 'cvs-meter', steps: [8, 7, 9, 9, 9], draw(c, s) { S[s.n - 1](c, s.u); }});
})();
