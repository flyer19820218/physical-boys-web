/* ==================================================================
   biology_intro｜池塘照片上的四種透明疊加動畫（2027-01-01） window.BioNeeds
   照片（life_habitat_v1.jpg，1672×940）原樣保留；畫布只疊半透明的示意，座標＝照片像素。
   必須放在 chapter1_explain_1008_v2.js 之後（它會先把照片搬進 .bio-needs-view）。
   ================================================================== */
(function (root) {
  'use strict';
  const B = root.BioIntro, doc = root.document, pic = doc.querySelector('.habitat-image'), grid = doc.getElementById('needsGrid'); if (!B || !pic || !grid) return;
  const { TAU, tr, hash, clamp, lerp } = B;
  const wrap = doc.createElement('div'), cv = doc.createElement('canvas'); wrap.className = 'bi-pond'; cv.setAttribute('aria-hidden', 'true');
  pic.before(wrap); wrap.append(pic, cv);
  let need = '', t = 0;
  const O2 = '#7fe9ff', CO2 = '#ffb27a', MIN = '#ffe27a';
  /* 沿折線取點 */
  function along(P, p) { const n = P.length - 1, i = Math.min(n - 1, Math.floor(p * n)), q = p * n - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(n, i + 2)]; const f = k => 0.5 * (2 * b[k] + (c[k] - a[k]) * q + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * q * q + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * q * q * q); return [f(0), f(1)]; }
  function dot(c, x, y, r, col, a) { if (a <= 0) return; c.globalAlpha = a; c.fillStyle = 'rgba(8,24,24,0.55)'; c.beginPath(); c.arc(x, y, r + 2.5, 0, TAU); c.fill(); c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,0.75)'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.35, r * 0.32, 0, TAU); c.fill(); }
  const fade = p => Math.min(1, p * 6, (1 - p) * 6);
  function flow(c, P, n, sp, col, r, seed, wob) { for (let i = 0; i < n; i++) { const p = (t * sp + i / n + seed) % 1, q = along(P, p), w = wob == null ? 5 : wob; dot(c, q[0] + Math.sin(t * 2 + i * 2.4) * w, q[1] + Math.cos(t * 1.7 + i) * w, r, col, 0.95 * fade(p)); } }
  function glowAt(c, x, y, rx, ry, col, a) { c.save(); c.globalAlpha = a; c.translate(x, y); c.scale(rx, ry); c.drawImage(spr(col), -1, -1, 2, 2); c.restore(); }
  const sprs = {};
  function spr(col) { if (sprs[col]) return sprs[col]; const s = doc.createElement('canvas'); s.width = s.height = 64; const k = s.getContext('2d'), g = k.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(' + col + ',1)'); g.addColorStop(1, 'rgba(' + col + ',0)'); k.fillStyle = g; k.fillRect(0, 0, 64, 64); return (sprs[col] = s); }

  /* 陽光：光束從太陽斜射，穿過水面後偏向鉛直；葉片接到光的地方發亮 */
  const LEAVES = [[640, 478, 70, 20], [830, 474, 70, 16], [900, 505, 62, 18], [965, 566, 60, 16], [500, 500, 40, 32], [605, 640, 46, 44], [1395, 388, 90, 14], [1285, 366, 40, 16], [70, 235, 60, 40], [140, 320, 44, 32]];
  const RAYS = [[1000, 452, 905, 505], [900, 446, 850, 474], [1130, 456, 1080, 700], [1360, 385, 1360, 385], [780, 440, 700, 476], [1240, 456, 1215, 640]];
  function sun(c) {
    c.globalCompositeOperation = 'lighter';
    glowAt(c, 1262, 12, 190, 150, '255,232,160', 0.42 + 0.06 * Math.sin(t * 1.6));
    RAYS.forEach((r, i) => {
      const a = 0.17 + 0.06 * Math.sin(t * 1.1 + i), g = c.createLinearGradient(1262, 10, r[0], r[1]); g.addColorStop(0, 'rgba(255,238,170,' + a * 2 + ')'); g.addColorStop(1, 'rgba(255,238,170,' + a + ')');
      c.globalAlpha = 1; c.fillStyle = g; c.beginPath(); c.moveTo(1256, 10); c.lineTo(1270, 10); c.lineTo(r[0] + 30, r[1]); c.lineTo(r[0] - 30, r[1]); c.closePath(); c.fill();
      if (r[3] > r[1] + 5) { c.fillStyle = 'rgba(190,255,214,' + a * 0.9 + ')'; c.beginPath(); c.moveTo(r[0] - 30, r[1]); c.lineTo(r[0] + 30, r[1]); c.lineTo(r[2] + 38, r[3]); c.lineTo(r[2] - 38, r[3]); c.closePath(); c.fill(); }
      for (let k = 0; k < 4; k++) { const p = (t * 0.33 + k / 4 + i * 0.17) % 1, L1 = Math.hypot(r[0] - 1262, r[1] - 10), L2 = Math.hypot(r[2] - r[0], r[3] - r[1]), d = p * (L1 + L2), q = d < L1 ? [lerp(1262, r[0], d / L1), lerp(10, r[1], d / L1)] : [lerp(r[0], r[2], (d - L1) / (L2 || 1)), lerp(r[1], r[3], (d - L1) / (L2 || 1))]; glowAt(c, q[0], q[1], 19, 19, '255,244,190', 0.9 * fade(p)); }
    });
    LEAVES.forEach((l, i) => glowAt(c, l[0], l[1], l[2], l[3], '190,255,120', 0.44 + 0.2 * Math.sin(t * 2 + i * 0.9)));
    c.globalCompositeOperation = 'source-over';
    return [[tr('陽光', 'Sunlight'), 1085, 150, '#ffe98a'], [tr('葉片吸收光，製造養分', 'Leaves use light to make nutrients'), 640, 700, '#d6ff9e']];
  }
  /* 空氣：陸上直接交換；水中生物用溶在水裡的氧 */
  const GILL = [[1308, 632], [1197, 650], [1238, 680], [1355, 673]];
  function air(c) {
    /* 蜻蜓與岸邊植物的氣體交換 */
    flow(c, [[1060, 110], [1110, 160], [1158, 205]], 3, 0.24, O2, 8, 0); flow(c, [[1165, 212], [1215, 250], [1275, 250]], 3, 0.24, CO2, 8, 0.1);
    flow(c, [[330, 40], [260, 120], [130, 225]], 4, 0.18, CO2, 8, 0.3); flow(c, [[150, 235], [270, 220], [400, 90]], 4, 0.18, O2, 8, 0);
    /* 氧氣溶進水裡 */
    for (let i = 0; i < 9; i++) { const p = (t * 0.12 + hash(i + 4)) % 1, x = 940 + hash(i) * 480; dot(c, x + Math.sin(t + i) * 10 - p * 30, lerp(340, 600, p), 8, O2, 0.95 * fade(p)); }
    /* 水生植物照光時放出氧（小氣泡往上），並用掉水中的二氧化碳 */
    for (let i = 0; i < 10; i++) { const p = (t * 0.22 + hash(i + 40)) % 1, l = i % 2 ? [920, 566] : [1150, 610]; const x = l[0] + (hash(i + 8) - 0.5) * 90, y = lerp(l[1], 462, p); c.globalAlpha = 0.9 * fade(p); c.strokeStyle = '#e4fdff'; c.lineWidth = 3; c.fillStyle = 'rgba(127,233,255,0.45)'; c.beginPath(); c.arc(x + Math.sin(t * 3 + i) * 4, y, 6 + 4 * hash(i), 0, TAU); c.fill(); c.stroke(); }
    flow(c, [[1050, 690], [1000, 640], [940, 580]], 3, 0.16, CO2, 8, 0.2);
    /* 魚鰓：水中的氧進、二氧化碳出 */
    GILL.forEach((g, i) => { flow(c, [[g[0] - 110, g[1] - 34], [g[0] - 60, g[1] - 6], [g[0] - 6, g[1]]], 2, 0.26, O2, 7, i * 0.21, 3); flow(c, [[g[0] + 4, g[1] + 4], [g[0] + 30, g[1] + 36], [g[0] + 80, g[1] + 48]], 2, 0.26, CO2, 7, i * 0.21 + 0.3, 3); glowAt(c, g[0], g[1], 20, 20, '127,233,255', 0.35 + 0.2 * Math.sin(t * 3 + i)); });
    return [[tr('氧氣溶進水裡', 'Oxygen dissolves in water'), 1190, 415, O2], [tr('魚用鰓取得水中的氧', 'Fish take dissolved oxygen with gills'), 1290, 745, '#ffffff'], ['key', 40, 885]];
  }
  /* 水：池水緩緩流動；水由根往上送、再從葉片散失 */
  const ROOT = [[[742, 372], [600, 335], [470, 300], [380, 235], [300, 150], [235, 20]], [[470, 385], [400, 320], [330, 235], [250, 160], [180, 20]]];
  function water(c) {
    c.lineCap = 'round';
    for (let i = 0; i < 20; i++) { const p = (t * (0.05 + hash(i) * 0.04) + hash(i + 11)) % 1, y = i < 7 ? 372 + i * 12 : 500 + (i - 7) * 20, x = lerp(i < 7 ? 760 : 620, 1700, p), w = 60 + hash(i + 3) * 80; c.globalAlpha = 0.6 * fade(p); c.strokeStyle = '#bdf0ff'; c.lineWidth = 4; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + w * 0.25, y - 7, x + w * 0.5, y); c.quadraticCurveTo(x + w * 0.75, y + 7, x + w, y); c.stroke(); }
    ROOT.forEach((P, k) => { c.globalAlpha = 0.4; c.strokeStyle = '#7fd8ff'; c.lineWidth = 9; c.beginPath(); for (let i = 0; i <= 30; i++) { const q = along(P, i / 30); c[i ? 'lineTo' : 'moveTo'](q[0], q[1]); } c.stroke(); for (let i = 0; i < 8; i++) { const p = (t * 0.12 + i / 8 + k * 0.05) % 1, q = along(P, p); drop(c, q[0], q[1], 13, 0.95 * fade(p)); } });
    return [[tr('根吸收水，往上輸送', 'Roots absorb water and send it up'), 660, 218, '#bdf0ff'], [tr('池水也是生物的家', 'The pond is also a home'), 1180, 545, '#ffffff']];
  }
  function drop(c, x, y, r, a) { c.globalAlpha = a; c.fillStyle = '#59c8ff'; c.strokeStyle = '#eafaff'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y - r * 1.45); c.bezierCurveTo(x + r * 0.5, y - r * 0.6, x + r, y - r * 0.1, x + r, y + r * 0.3); c.arc(x, y + r * 0.3, r, 0, Math.PI); c.bezierCurveTo(x - r, y - r * 0.1, x - r * 0.5, y - r * 0.6, x, y - r * 1.45); c.fill(); c.stroke(); }
  /* 養分：分解者分解落葉 → 礦物質進入水與底泥 → 植物的根吸收；動物由食物取得養分 */
  const LITTER = [[250, 850], [300, 905], [190, 790], [980, 690], [1040, 700]];
  function nutrients(c) {
    LITTER.forEach((l, i) => { glowAt(c, l[0], l[1], 78, 48, '255,170,90', 0.34 + 0.12 * Math.sin(t * 1.8 + i)); for (let k = 0; k < 7; k++) { const q = hash(i * 9 + k) * TAU, r = 14 + hash(i * 7 + k + 3) * 44, w = 0.7 + 0.3 * Math.sin(t * 4 + k + i); c.globalAlpha = 0.9; c.fillStyle = '#ffd9c2'; c.strokeStyle = 'rgba(90,40,20,0.8)'; c.lineWidth = 2; c.save(); c.translate(l[0] + Math.cos(q) * r + Math.sin(t + k) * 4, l[1] + Math.sin(q) * r * 0.55); c.rotate(q + t * 0.3); c.beginPath(); c.ellipse(0, 0, 9 * w, 4.5, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); } });
    flow(c, [[330, 850], [450, 800], [560, 765], [610, 735]], 5, 0.13, MIN, 8, 0); flow(c, [[980, 700], [900, 745], [800, 765], [690, 745]], 5, 0.13, MIN, 8, 0.1);
    flow(c, [[640, 735], [690, 610], [735, 480]], 4, 0.16, MIN, 7, 0, 3); flow(c, [[590, 735], [530, 600], [470, 480]], 4, 0.16, MIN, 7, 0.12, 3);
    flow(c, [[560, 640], [575, 622], [596, 604]], 3, 0.3, '#a8f27a', 7, 0, 2);
    return [[tr('分解者分解落葉', 'Decomposers break down litter'), 330, 722, '#ffcfa6'], [tr('礦物質由根吸收', 'Roots absorb minerals'), 860, 852, MIN], [tr('動物吃食物取得養分', 'Animals get nutrients from food'), 880, 592, '#c9ff9e']];
  }
  const DRAW = { sun, air, water, nutrients };
  const st = B.stage({
    canvas: cv, size: () => ({ W: 1672, H: 940, max: 1 }),
    frame(c, dt, s) {
      c.clearRect(0, 0, s.W, s.H); if (!need) return false; t += dt;
      c.save(); const labels = DRAW[need](c); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      const css = Math.max(200, cv.clientWidth), z = clamp((css < 560 ? 13.5 : 21) * s.W / css, 30, 78); c.font = B.font(z);
      labels.forEach(l => {
        if (l[0] === 'key') { const y = 940 - z; let x = 34; [[O2, tr('氧氣', 'oxygen')], [CO2, tr('二氧化碳', 'carbon dioxide')]].forEach(q => { const w = c.measureText(q[1]).width; c.fillStyle = 'rgba(8,24,20,0.72)'; B.rr(c, x - 14, y - z * 0.72, w + z + 34, z * 1.44, 14); c.fill(); dot(c, x + z * 0.35, y, z * 0.3, q[0], 1); c.globalAlpha = 1; B.text(c, q[1], x + z * 0.95, y + 2, '#fff', z, 'left'); x += w + z + 40; }); return; }
        const w = c.measureText(l[0]).width; const x = clamp(l[1], w / 2 + 24, s.W - w / 2 - 24), y = l[2];
        c.fillStyle = 'rgba(8,24,20,0.62)'; B.rr(c, x - w / 2 - 16, y - z * 0.72, w + 32, z * 1.44, 14); c.fill(); B.text(c, l[0], x, y + 2, l[3], z);
      });
      c.restore(); return true;
    }
  });
  const sync = () => { const b = grid.querySelector('.need-btn.active'); need = b ? b.dataset.need : ''; t = 2; st.wake(); };
  grid.addEventListener('click', e => { if (e.target.closest('[data-need]')) sync(); }); sync();
  root.BioNeeds = { stage: st };
})(window);
