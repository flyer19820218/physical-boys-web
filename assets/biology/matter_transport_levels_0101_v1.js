/* ==================================================================
   生命的材料與細胞膜｜分頁1 五步動畫（2027-01-01）  MatterArt.levels
   1 原子的構造　2 幾種原子　3 組成水分子　4 接成大分子　5 組成細胞
   學生：一次播一步、播完停住；老師講解：從頭連播。draw 是純函式（同一秒一定同一畫面）。
   時間由 matter_transport_v5.js 的唯一迴圈推進；捲出畫面、封面還在、離開分頁就不走。
   ================================================================== */
(function (root) {
  'use strict';
  const A = root.MatterArt, doc = root.document, { TAU, COL, tr, clamp, lerp, ease, seg, hash, wob } = A, M = () => root.MatterTransport;
  const W = 900, H = 540, DUR = [10, 9, 11, 13, 13], START = []; let TOTAL = 0; DUR.forEach(d => { START.push(TOTAL); TOTAL += d; });
  const STEPS = [['1 原子的構造', '1 Inside an atom'], ['2 幾種原子', '2 Kinds of atoms'], ['3 組成水分子', '3 Build water'], ['4 接成大分子', '4 Large molecules'], ['5 組成細胞', '5 Make a cell']];
  const CAP = [
    ['原子的中心是原子核，裡面有質子和中子；外面有電子在運動。圖是示意，不是真實比例：真正的原子核比畫的小得多。', 'At the center of an atom is the nucleus, made of protons and neutrons. Electrons move around outside. This is a sketch, not to scale: a real nucleus is far smaller.'],
    ['原子有很多種。生物體內最常見的有氫 H、碳 C、氧 O、氮 N；質子的數目不同，就是不同種類的原子。', 'There are many kinds of atoms. Hydrogen, carbon, oxygen and nitrogen are common in living things. A different number of protons means a different kind of atom.'],
    ['兩個氫原子和一個氧原子，組成一個水分子 H₂O。水分子是彎的，像米老鼠的頭；一小滴水裡就有數不清的水分子。', 'Two hydrogen atoms and one oxygen atom make one water molecule, H₂O. The molecule is bent. Even a tiny drop holds countless water molecules.'],
    ['葡萄糖也是小分子，由碳、氫、氧原子組成。許多葡萄糖接起來就是澱粉；許多胺基酸接起來、再摺成一團，就是蛋白質。澱粉和蛋白質都是大分子。', 'Glucose is a small molecule made of C, H and O atoms. Many glucose units join to form starch; many amino acids join and fold into a protein. Starch and protein are large molecules.'],
    ['脂質、蛋白質等分子排在一起，形成細胞膜這類細胞構造；許多構造合起來，才是一個細胞。細胞是生命的基本單位，原子和分子都不是細胞。', 'Lipids, proteins and other molecules line up to form structures such as the cell membrane. Many structures together make a cell, the basic unit of life. Atoms and molecules are not cells.']
  ];
  const S = { T: 0, end: DUR[0], mode: 'step', paused: false, over: false, shown: -1, seen: false };

  /* 原子核：質子、中子堆成一團 */
  function nucleus(c, x, y, r, np, nn, t, a) {
    const n = np + nn, R = n < 2 ? 0 : r * 0.84 * Math.cbrt(n), L = [];
    for (let i = 0; i < n; i++) { const z = n < 2 ? 0 : 1 - (2 * i + 1) / n, q = i * 2.39996 + 0.25 * Math.sin(t * 0.7), s = Math.sqrt(1 - z * z); L.push([Math.cos(q) * s * R, Math.sin(q) * s * R, z, 0]); }
    /* 平均分散質子與中子 */
    let k = 0; for (let i = 0; i < n; i++) { const want = Math.round((i + 1) * np / n); if (want > k) { L[i][3] = 1; k = want; } }
    L.sort((p, q) => p[2] - q[2]).forEach((p, i) => {
      const px = x + p[0] + 0.05 * r * wob(i, t * 3), py = y + p[1] + 0.05 * r * wob(i + 9, t * 3); A.ball(c, px, py, r, p[3] ? 'proton' : 'neutron', a);
      if (p[3] && r > 12 && p[2] > -0.3) { c.save(); c.globalAlpha *= a == null ? 1 : a; c.strokeStyle = '#4a1703'; c.lineWidth = r * 0.16; c.lineCap = 'round'; c.beginPath(); c.moveTo(px - r * 0.3, py); c.lineTo(px + r * 0.3, py); c.moveTo(px, py - r * 0.3); c.lineTo(px, py + r * 0.3); c.stroke(); c.restore(); }
    });
  }
  /* 電子：在原子核外的空間到處運動（不畫軌道線，避免誤會成固定軌道） */
  function electron(i, t, R, n) { const a = i / n * TAU + t * 0.85 + 0.5 * wob(i + 5, t * 0.5), r = R * (0.72 + 0.2 * Math.sin(t * 1.1 + i * 2.4)); return [Math.cos(a) * r, Math.sin(a) * r * 0.94, Math.sin(t * 0.8 + i * 1.9)]; }
  function electrons(c, x, y, R, n, t, r, a, front) {
    for (let i = 0; i < n; i++) { const p = electron(i, t, R, n); if ((p[2] > 0) !== front) continue; for (let k = 7; k > 0; k--) { const q = electron(i, t - k * 0.035, R, n); c.fillStyle = 'rgba(77,210,255,' + 0.3 * a * (1 - k / 8) + ')'; c.beginPath(); c.arc(x + q[0], y + q[1], r * (1 - k * 0.08), 0, TAU); c.fill(); } const rr = r * (0.9 + 0.15 * p[2]); A.ball(c, x + p[0], y + p[1], rr, 'electron', a); if (r > 9) { c.fillStyle = 'rgba(6,42,58,' + a + ')'; c.fillRect(x + p[0] - rr * 0.45, y + p[1] - 1.5, rr * 0.9, 3); } }
  }
  const cloud = (c, x, y, R, rgb, a) => { const g = c.createRadialGradient(x, y, R * 0.15, x, y, R); g.addColorStop(0, 'rgba(' + rgb + ',' + 0.34 * a + ')'); g.addColorStop(0.72, 'rgba(' + rgb + ',' + 0.16 * a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, R, 0, TAU); c.fill(); };

  function s1(c, u) {
    A.bg(c, W, H); const k = ease(seg(u, 1.6, 4)), x = lerp(450, 300, ease(seg(u, 0.9, 3))), y = 285, R = lerp(104, 214, k);
    cloud(c, x, y, R * 1.06, '116,206,232', k); electrons(c, x, y, R, 6, u, 12, k, false);
    nucleus(c, x, y, lerp(5, 21, k), 6, 6, u, k); electrons(c, x, y, R, 6, u, 12, k, true);
    A.ball(c, x, y, R, 'C', 1 - ease(seg(u, 1.6, 3.1)));
    c.save(); c.globalAlpha = 1 - seg(u, 1.4, 1.9); A.text(c, 'C', x, y, COL.white, 76); A.text(c, tr('一個碳原子', 'One carbon atom'), x, 450, COL.white, 32); c.restore();
    const put = (i, zh, en, y1, tx, ty, col) => { const a = seg(u, 4 + i, 4.6 + i); if (a <= 0) return; c.save(); c.globalAlpha = a; c.strokeStyle = 'rgba(11,26,21,0.8)'; c.lineWidth = 6; c.beginPath(); c.moveTo(566, y1); c.lineTo(tx, ty); c.stroke(); c.strokeStyle = col; c.lineWidth = 2.5; c.beginPath(); c.moveTo(566, y1); c.lineTo(tx, ty); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(tx, ty, 5, 0, TAU); c.fill(); A.text(c, tr(zh, en), 578, y1, col, 30, 'left'); c.restore(); };
    put(3, '電子在外面運動', 'Electrons (outside)', 130, x + 118, y - 126, '#7fe0ff');
    put(0, '原子核', 'Nucleus', 212, x + 54, y - 34, COL.yellow);
    if (u > 5) { A.ball(c, 606, 286, 17 * ease(seg(u, 5, 5.6)), 'proton'); c.save(); c.globalAlpha = seg(u, 5, 5.6); c.fillStyle = '#4a1703'; c.fillRect(600, 284.5, 12, 3); c.fillRect(604.5, 280, 3, 12); A.text(c, tr('質子', 'Proton'), 634, 286, '#ffb083', 30, 'left'); c.restore(); }
    if (u > 6) { A.ball(c, 606, 344, 17 * ease(seg(u, 6, 6.6)), 'neutron'); c.save(); c.globalAlpha = seg(u, 6, 6.6); A.text(c, tr('中子', 'Neutron'), 634, 344, '#dfe7e3', 30, 'left'); c.restore(); }
    if (u > 5) { const a = seg(u, 5, 5.6); c.save(); c.globalAlpha = a; c.strokeStyle = COL.yellow; c.lineWidth = 2.5; c.beginPath(); c.moveTo(590, 236); c.lineTo(580, 236); c.lineTo(580, 344 * seg(u, 6, 6.4) + 286 * (1 - seg(u, 6, 6.4))); c.stroke(); for (const yy of u > 6.3 ? [286, 344] : [286]) { c.beginPath(); c.moveTo(580, yy); c.lineTo(586, yy); c.stroke(); } c.restore(); }
    c.save(); c.globalAlpha = seg(u, 4, 4.8); A.text(c, tr('示意圖，不是真實比例', 'A sketch, not to scale'), 720, 470, COL.dim, 26); c.restore();
  }
  const EL = [['H', '氫', 'Hydrogen', 1, 0, 56, '255,255,255'], ['C', '碳', 'Carbon', 6, 6, 84, '150,178,190'], ['O', '氧', 'Oxygen', 8, 8, 78, '244,114,182'], ['N', '氮', 'Nitrogen', 7, 7, 80, '110,140,255']];
  function s2(c, u) {
    A.bg(c, W, H);
    EL.forEach((e, i) => {
      const x = 124 + i * 217, a = ease(seg(u, 0.2 + i * 0.5, 1 + i * 0.5)), y = 215 + (1 - a) * 40 + 4 * Math.sin(u * 1.4 + i), open = ease(seg(u, 3.2 + i * 0.5, 4.2 + i * 0.5)); if (!a) return;
      c.save(); c.globalAlpha = a; A.shadow(c, x, 322, e[5], 0.16);
      if (open > 0) { cloud(c, x, y, e[5] * 1.12, e[6], open); electrons(c, x, y, e[5] * 1.02, e[3], u + i, 6, open, false); nucleus(c, x, y, i ? 10.5 : 13, e[3], e[4], u, open); electrons(c, x, y, e[5] * 1.02, e[3], u + i, 6, open, true); }
      A.ball(c, x, y, e[5], e[0], 1 - open * 0.78); c.globalAlpha = a * (1 - open); A.text(c, e[0], x, y, e[0] === 'H' ? '#fffdf4' : COL.white, 52); c.globalAlpha = a;
      A.text(c, tr(e[1] + ' ' + e[0], e[2] + ' ' + e[0]), x, 364, COL.white, 32);
      const k = seg(u, 4 + i * 0.5, 4.6 + i * 0.5); if (k > 0) { c.globalAlpha = k; A.text(c, tr('質子 ' + e[3] + ' 個', e[3] + (e[3] > 1 ? ' protons' : ' proton')), x, 412, '#ffb083', 28); } c.restore();
    });
    A.pill(c, tr('質子數不同，就是不同種類的原子', 'Different number of protons, different kind of atom'), 450, 480, COL.yellow, 28, 'center', seg(u, 6.4, 7.1));
  }
  function s3(c, u) {
    A.bg(c, W, H); const join = ease(seg(u, 1, 3.2)), y = 318, r = 82, d = r * 1.22, sh = ease(seg(u, 6, 7.4)), x = lerp(450, 236, sh), hit = seg(u, 3.1, 3.9);
    for (const s of [-1, 1]) { const q = s * A.HOH, fx = s * 320, fy = -130, hx = lerp(fx, Math.sin(q) * d, join), hy = lerp(fy, -Math.cos(q) * d, join) - 26 * Math.sin(Math.PI * join); A.ball(c, x + hx, y + hy, r * 0.6, 'H'); A.text(c, 'H', x + hx * (join > 0.9 ? 1.1 : 1), y + hy - (join > 0.9 ? 6 : 0), '#fffdf4', 40); }
    A.ball(c, x, y, r, 'O'); A.text(c, 'O', x, y + 12, COL.white, 52);
    if (hit > 0 && hit < 1) { c.save(); c.globalAlpha = 1 - hit; c.strokeStyle = '#fff3c4'; c.lineWidth = 6; c.beginPath(); c.arc(x, y - 20, 110 + 80 * hit, 0, TAU); c.stroke(); c.restore(); }
    c.save(); c.globalAlpha = 1 - seg(u, 2.6, 3.1); A.text(c, tr('兩個氫原子，一個氧原子', 'Two hydrogen atoms, one oxygen atom'), 450, 470, COL.white, 30); c.restore();
    const a = seg(u, 3.9, 4.7); if (a > 0) {        /* 夾角 */
      c.save(); c.globalAlpha = a; c.strokeStyle = COL.yellow; c.lineWidth = 3.5; c.lineCap = 'round'; c.setLineDash([9, 8]); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.sin(s * A.HOH) * 196, y - Math.cos(s * A.HOH) * 196); c.stroke(); } c.setLineDash([]);
      c.beginPath(); c.arc(x, y, 176, -Math.PI / 2 - A.HOH, -Math.PI / 2 - A.HOH + 2 * A.HOH * ease(a)); c.stroke(); A.text(c, tr('彎彎的，約 104.5°', 'Bent, about 104.5°'), x, y - 212, COL.yellow, 28); c.restore();
      c.save(); c.globalAlpha = a; A.text(c, tr('水分子 H₂O', 'Water molecule H₂O'), x, 462, COL.white, 34); c.restore();
    }
    if (sh > 0) {                                    /* 一滴水裡有很多水分子 */
      const X = 660, Y = 304, R = 158; c.save(); c.globalAlpha = sh; const drop = () => { c.beginPath(); c.moveTo(X, Y - 232); c.bezierCurveTo(X + 34, Y - 156, X + R, Y - 96, X + R, Y + 8); c.arc(X, Y + 8, R, 0, Math.PI); c.bezierCurveTo(X - R, Y - 96, X - 34, Y - 156, X, Y - 232); c.closePath(); };
      drop(); const g = c.createRadialGradient(X - 60, Y - 50, 10, X, Y, 210); g.addColorStop(0, '#9be3f2'); g.addColorStop(0.5, '#3f9db8'); g.addColorStop(1, '#1b5468'); c.fillStyle = g; c.fill(); c.save(); c.clip();
      for (let i = 0; i < 44; i++) { const q = i * 2.39996, rr = 150 * Math.sqrt((i + 0.5) / 44); A.water(c, X + Math.cos(q) * rr + 12 * wob(i, u * 1.2), Y + 4 + Math.sin(q) * rr * 1.02 + 12 * wob(i + 60, u * 1.2), 13, 2.6 * wob(i + 120, u * 0.7)); } A.water(c, X, Y - 166 + 4 * wob(3, u), 11, wob(8, u)); c.restore();
      drop(); c.strokeStyle = 'rgba(220,250,255,0.85)'; c.lineWidth = 3; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(X, Y + 8, R - 20, Math.PI * 1.02, Math.PI * 1.2); c.stroke();
      A.text(c, tr('一滴水：數不清的水分子', 'One drop: countless water molecules'), X, 500, COL.white, 28, 'center', 420); c.restore();
    }
  }
  /* 葡萄糖的球棒模型（平面示意）：6 個碳、12 個氫、6 個氧，數量正確 */
  const GLU = (() => {
    const at = [], bd = [], R = 62, add = (k, x, y, r) => at.push([k, x, y, r]) - 1, ring = [];
    for (let i = 0; i < 6; i++) { const q = -Math.PI / 3 + i * Math.PI / 3; ring.push(add(i ? 'C' : 'O', Math.cos(q) * R, Math.sin(q) * R, 17)); } for (let i = 0; i < 6; i++) bd.push([ring[i], ring[(i + 1) % 6]]);
    const sub = (i, da, len, k, r, from) => { const b = at[from == null ? ring[i] : from], q = -Math.PI / 3 + i * Math.PI / 3 + da, j = add(k, b[1] + Math.cos(q) * len, b[2] + Math.sin(q) * len, r); bd.push([from == null ? ring[i] : from, j]); return j; };
    for (let i = 1; i <= 4; i++) { const o = sub(i, 0.42, 44, 'O', 15); sub(i, 0.9, 27, 'H', 10, o); sub(i, -0.62, 34, 'H', 10); }
    sub(5, -0.75, 34, 'H', 10); const c6 = sub(5, 0.3, 46, 'C', 17); sub(5, -0.75, 31, 'H', 10, c6); sub(5, 1.55, 31, 'H', 10, c6); const o6 = sub(5, 0.35, 42, 'O', 15, c6); sub(5, 1.05, 27, 'H', 10, o6); return { at, bd };
  })();
  function glucose(c, x, y, k, a) { c.save(); c.globalAlpha *= a; c.translate(x, y); c.scale(k, k); for (const b of GLU.bd) A.rope(c, GLU.at[b[0]][1], GLU.at[b[0]][2], GLU.at[b[1]][1], GLU.at[b[1]][2], 8, '#7d8a86', 'rgba(255,255,255,0.5)'); for (const p of GLU.at) A.ball(c, p[1], p[2], p[3], p[0]); c.restore(); }
  function s4(c, u) {
    A.bg(c, W, H); const m = ease(seg(u, 2.8, 3.8)), go = ease(seg(u, 4.2, 5)), x0 = lerp(450, 78, go), y0 = lerp(270, 150, go);
    if (m < 1) { glucose(c, x0, y0, lerp(1.35, 0.5, m), 1 - m); c.save(); c.globalAlpha = (1 - seg(u, 2.6, 3)) * seg(u, 0.1, 0.5); A.text(c, tr('葡萄糖：碳、氫、氧原子組成的小分子', 'Glucose: a small molecule of C, H and O'), 450, 496, COL.white, 30); c.restore(); }
    c.save(); c.globalAlpha = m * (1 - go); if (m > 0 && go < 1) A.text(c, tr('用一個六角形代表一個葡萄糖', 'One hexagon stands for one glucose'), 450, 496, COL.white, 30); c.restore();
    if (m > 0) {                                     /* 一個一個飛進來接上 */
      const P = []; for (let i = 0; i < 10; i++) { const e = i ? ease(seg(u, 4.5 + i * 0.22, 5.4 + i * 0.22)) : 1, lx = i ? 78 + i * 83 : x0, ly = (i ? 150 : y0) + go * Math.sin(i * 0.9 + u * 0.6) * 15; P.push([lerp(lx + 130 * (hash(i) - 0.2), lx, e), lerp(i % 2 ? -60 : 330, ly, e), e]); }
      const end = seg(u, 7.4, 8); if (end > 0) { c.save(); c.globalAlpha = end; A.rope(c, P[9][0], P[9][1], 896, P[9][1] - 6, 9, '#c98437'); A.rope(c, 4, P[0][1], P[0][0], P[0][1], 9, '#c98437'); c.restore(); }
      for (let i = 1; i < 10; i++) { const k = seg(P[i][2], 0.9, 1); if (k > 0) { c.save(); c.globalAlpha = k; A.rope(c, P[i - 1][0], P[i - 1][1], P[i][0], P[i][1], 12, '#c98437', '#ffd9a0'); c.restore(); } }
      P.forEach((p, i) => { if (!i || p[2] > 0) A.hex(c, p[0], p[1], lerp(58, 30, i ? 1 : go), (1 - p[2]) * 2 + 0.1 * Math.sin(i + u * 0.6) * go, i ? p[2] * 3 : m); });
      c.save(); c.globalAlpha = seg(u, 7, 7.6); A.text(c, tr('澱粉：許多葡萄糖接成的大分子（只畫一小段）', 'Starch: a large molecule of glucose units (one part)'), 450, 74, COL.orange, 29, 'center', 850); c.restore();
    }
    const N = 18, v = u - 7.8; if (v > 0) {
      const P = [], f = ease(seg(v, 2, 3.8)); for (let i = 0; i < N; i++) { const e = ease(seg(v, i * 0.07, 0.7 + i * 0.07)), q = A.foldAt(i, N, 84, 0.4 * Math.sin(u * 0.4)); P.push({ x: lerp(62 + i * 45.6, 450 + q.x, f), y: lerp(lerp(600, 340 + Math.sin(i * 0.7 + u * 0.6) * 22, e), 360 + q.y, f), z: q.z * f, link: i && e > 0.97 }); } A.beads(c, P, 18);
      c.save(); c.globalAlpha = seg(v, 0.8, 1.4) * (1 - seg(v, 2, 2.4)); A.text(c, tr('很多胺基酸（小分子）接起來…', 'Many amino acids (small molecules) join...'), 450, 496, COL.white, 29); c.globalAlpha = seg(v, 3, 3.6); A.text(c, tr('蛋白質：胺基酸接成、摺成一團的大分子', 'Protein: a large folded molecule of amino acids'), 450, 500, '#d3bdf7', 29, 'center', 850); c.restore();
    }
  }
  const LADDER = [['原子', 'Atoms'], ['分子', 'Molecules'], ['細胞構造', 'Structures'], ['細胞', 'Cell']];
  function s5(c, u) {
    A.bg(c, W, H); const out = ease(seg(u, 4.6, 6.8)), X = lerp(450, 205, out), Y = 226, R = lerp(176, 142, out), cell = ease(seg(u, 5.2, 7.4));
    /* 右邊：植物細胞（和分頁5同一種畫法） */
    if (cell > 0) {
      const g = M().plantGeometry({ volume: 1 }), k = lerp(0.3, 0.88, cell); c.save(); c.globalAlpha = Math.min(1, cell * 1.6); c.translate(660, 226); c.scale(k, k); c.translate(-585, -265); A.shadow(c, 600, 452, 210, 0.1); A.plantBody(c, g, u); A.plantOrganelles(c, g, u); A.plantEdges(c, g); c.restore();
      const a = seg(u, 7.2, 7.8); if (a > 0) { const tx = 660 + (424 - 585) * 0.88, ty = Y + 20; c.save(); c.globalAlpha = a; c.strokeStyle = COL.yellow; c.lineWidth = 3; c.beginPath(); c.arc(tx, ty, 15, 0, TAU); c.stroke(); c.setLineDash([8, 7]); c.beginPath(); c.moveTo(tx - 4, ty - 15); c.lineTo(X + 62, Y - R + 15); c.moveTo(tx - 4, ty + 15); c.lineTo(X + 62, Y + R - 15); c.stroke(); c.restore(); }
      c.save(); c.globalAlpha = seg(u, 9, 9.6); A.text(c, tr('液胞', 'Vacuole'), 676, 196, COL.white, 26); const nu = M().plantGeometry({ volume: 1 }).nucleus; A.leader(c, tr('細胞核', 'Nucleus'), 636, 312, 660 + (nu.x + 12 - 585) * 0.88, Y + (nu.y - 265) * 0.88, '#f0d8ff'); c.restore();
    }
    /* 左邊放大鏡：分子排成細胞膜 */
    c.save(); c.beginPath(); c.arc(X, Y, R, 0, TAU); c.fillStyle = '#16444d'; c.fill(); c.clip(); const k = R / 176; c.translate(X, Y); c.scale(k, k);
    for (let i = 0; i < 20; i++) { const top = i % 2, x = -165 + hash(i + 3) * 330, y = top ? -155 + 70 * hash(i + 8) : 88 + 70 * hash(i + 8); A.water(c, x + 9 * wob(i + 30, u), y + 9 * wob(i + 70, u), 9, 2 * wob(i + 90, u * 0.6), 0.75); }
    const gone = x => Math.abs(x - 62) < 36; A.bilayer(c, { x0: -190, x1: 190, yT: -52, yB: 52, t: u, step: 25, r: 11.5, rows: 0, skip: gone, gather: (i, s) => { const e = ease(seg(u, 0.3 + 0.1 * i, 2 + 0.1 * i)), n = i * 2 + (s > 0 ? 0 : 1); return { dx: (1 - e) * 130 * (hash(n + 5) - 0.5), dy: (1 - e) * s * -(40 + 80 * hash(n + 15)), rot: (1 - e) * 5 * (hash(n + 25) - 0.5), a: Math.min(1, 0.25 + e) }; } });
    const pe = ease(seg(u, 1.6, 3.2)); A.protein(c, 62, lerp(-240, 0, pe), 50, u); c.restore();
    c.strokeStyle = '#d5e2e0'; c.lineWidth = 9; c.beginPath(); c.arc(X, Y, R, 0, TAU); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.5; c.stroke();
    c.save(); c.globalAlpha = seg(u, 0.6, 1.1) * (1 - seg(u, 4.4, 4.8)); A.text(c, tr('脂質', 'Lipids'), 210, 200, '#a9ecd9', 30); A.text(c, tr('蛋白質', 'Protein'), 700, 200, '#d3bdf7', 30); c.restore();
    c.save(); c.globalAlpha = seg(u, 3.4, 4) * (1 - seg(u, 4.6, 5)) + seg(u, 6.8, 7.4); A.text(c, tr('細胞膜（放大看）', 'Cell membrane (enlarged)'), X, Y + R + 26, COL.teal, 27, 'center', 380); c.restore();
    /* 層次階梯：依序亮起 */
    LADDER.forEach((l, i) => { const on = [0.2, 0.9, 3.4, 7.4][i], a = ease(seg(u, on, on + 0.6)), x = 117 + i * 222, y = 484; c.save(); c.globalAlpha = 0.3 + 0.7 * a; c.fillStyle = i === 3 && a > 0.5 ? '#fde047' : '#1d4a40'; A.rr(c, x - 86, y - 27, 172, 54, 14); c.fill(); c.strokeStyle = a > 0.5 ? COL.yellow : 'rgba(182,201,191,0.6)'; c.lineWidth = 2.5; c.stroke(); c.font = A.font(28); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = i === 3 && a > 0.5 ? '#11261f' : COL.white; c.fillText(tr(l[0], l[1]), x, y + 1); if (i < 3) A.arrow(c, x + 92, y, x + 130, y, 7, COL.yellow, ease(seg(u, [0.9, 3.4, 7.4][i], [1.4, 4, 8][i]))); c.restore(); });
  }
  const DRAW = [s1, s2, s3, s4, s5], stepOf = T => { let i = 0; while (i < 4 && T >= START[i + 1] - 1e-6) i++; return i; };

  let cv, cap, btns;
  const cover = () => { const i = doc.getElementById('introScreen'); return !!i && !i.hidden; };
  const running = () => !S.paused && S.seen && !cover();
  function frame(dt) {
    if (running()) { S.T += dt; if (S.T >= S.end - 0.001) { S.T = S.end - 0.001; S.paused = true; if (S.mode === 'tour') S.over = true; } }
    const c = A.begin(cv, W, H), i = stepOf(S.T); DRAW[i](c, S.T - START[i]); root.AnimBar.draw(c, W, START, TOTAL, S.T); sync(i); return running();
  }
  function sync(i) { if (S.shown === i) return; S.shown = i; btns.forEach((b, k) => { b.classList.toggle('active', k === i); b.setAttribute('aria-pressed', String(k === i)); }); cap.textContent = tr(CAP[i][0], CAP[i][1]); }
  const wake = () => M().wake && M().wake();
  function go(i, end) { S.T = START[i]; S.end = end || START[i] + DUR[i]; S.paused = false; S.over = false; wake(); }
  function mount() {
    cv = doc.getElementById('levelsCanvas'); cap = doc.getElementById('levelsCaption'); btns = Array.from(doc.querySelectorAll('.mt-step')); if (!cv) return;
    btns.forEach((b, i) => b.addEventListener('click', () => go(i, S.mode === 'tour' ? TOTAL : 0)));
    new root.IntersectionObserver(es => { S.seen = es[es.length - 1].isIntersecting; wake(); }, { threshold: 0.35 }).observe(cv);
    const cov = doc.getElementById('introScreen'); if (cov) new root.MutationObserver(wake).observe(cov, { attributes: true, attributeFilter: ['hidden'] });
    if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(wake);
  }
  A.levels = {
    STEPS, mount, frame, running, lang() { S.shown = -1; }, enter() { if (S.mode === 'step') { S.T = 0; S.end = DUR[0]; S.paused = false; S.over = false; } },
    tour() { S.mode = 'tour'; go(0, TOTAL); }, student() { S.mode = 'step'; go(0); }, toggle() { if (!S.over) { S.paused = !S.paused; wake(); } },
    paused: () => S.paused && !S.over, over: () => S.over, progress: () => S.T / TOTAL, seek(t) { S.T = clamp(t, 0, TOTAL - 0.01); S.end = S.T; S.paused = true; wake(); }, state: S, START, DUR, TOTAL
  };
})(window);
