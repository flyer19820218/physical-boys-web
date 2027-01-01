/* ==================================================================
   work_4_wheel_0101_v1.js ｜ 分頁三「轉的都是同一招」：輪軸構造（左）＋ 六個生活實例（右）、定滑輪 vs 動滑輪
   純畫法：W4.wheelAxle(c, s)、W4.wheelItem(c, item, ang, flow)、W4.pulleys(c, s)；角度、距離、力都由 work_4.html 傳進來。
   2.5D 圓柱與圓盤沿用 work_4.html 的 cyl25／disc25／helix25（前後兩個位置、同一根軸）。
   配色：藍＝輪 R、橘＝軸 r、黃＝手施力處、綠＝重物。
   ================================================================== */
(function (W4) {
  'use strict';
  const { COL, L, lerp } = W4, GRY = '#9fb0aa', H2 = Math.PI / 2, K = 0.40;

  /* s = { onAxle, ang 已轉角度, rot 有號角度, AMAX, R, r, ratio, W_N } */
  W4.wheelAxle = function (c, s) {
    const { onAxle, ang, rot, R, r, ratio, W_N } = s, AY = 176, FL = 424, WX = 154, TH = 15, DX1 = WX + 148, DRX = WX + 116, rx = R * K, SC = 0.72;
    W4.fit(c, L('① 基本構造：大輪和小軸鎖在同一根軸上，一起轉', '① Structure: wheel and axle fixed on ONE shaft, turning together'), 24, 26, COL.white, 24, 'left', 912);
    W4.fit(c, onAxle ? L(`施力在軸上：F = W × R/r = ${W_N} × ${ratio} = ${W_N * ratio} N（費力、省距離）`, `Effort on the AXLE: F = W × R/r = ${W_N} × ${ratio} = ${W_N * ratio} N (more force, less distance)`)
      : L(`施力在輪上：F = W × r/R = ${W_N} × 1/${ratio} = ${W_N / ratio} N（省力、費距離）`, `Effort on the WHEEL: F = W × r/R = ${W_N} × 1/${ratio} = ${W_N / ratio} N (less force, more distance)`), 24, 58, onAxle ? COL.coral : COL.yellow, 22, 'left', 912);
    W4.floor(c, FL, 14, 372);

    /* 屋梁與吊架：把整根軸吊在半空，下面才有地方站人、掛重物 */
    W4.beam(c, 34, 80, 352, 16);
    const hang = x => { W4.steel(c, [[x, 94], [x, AY - 14]], '#6d7f79', 12); c.beginPath(); c.arc(x, AY, 18, 0, W4.TAU); c.fillStyle = '#6d7f79'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke(); };
    hang(66); cyl25(c, 58, WX - TH, AY, 9, GRY, rot, 0); cyl25(c, WX - TH - 14, WX - TH, AY, 17, '#a3b8b0', rot, 0);

    const lift = (onAxle ? R : r) * ang, BOT = FL - lift, BX = 46, loadX = onAxle ? WX - TH / 2 - rx : DRX + r * K, pullX = onAxle ? DRX + r * K : WX - TH / 2 - rx;
    const handY = onAxle ? 300 + r * ang : 274 + R * ang, top = BOT - BX - 12;
    /* 繞在輪緣上的那條繩，在最左邊離開輪子往下垂 */
    /* 垂繩要畫在輪子之後（蓋在輪緣上），否則中段被輪面遮住、看起來像斷掉 */
    disc25(c, WX, AY, R, TH, COL.cyan, rot, 8);
    W4.rope(c, [[WX - TH / 2 - rx, AY], [WX - TH / 2 - rx, onAxle ? top : handY - 10]], 4);
    W4.ropeOver(c, WX - TH / 2, AY, R + 1, Math.PI, Math.PI * 1.5, 4, rx + 1);
    cyl25(c, WX, DX1, AY, r, COL.coral, rot, 4); helix25(c, DRX - 42, AY, r, 14, 3, '#dcb67c', rot, -1);
    cyl25(c, DX1, 346, AY, 9, GRY, rot, 0); hang(350);
    W4.rope(c, [[DRX + r * K, AY], [DRX + r * K, onAxle ? handY - 10 : top]], 4); W4.ropeOver(c, DRX, AY, r + 1, -H2, 0, 4, r * K + 1);

    /* 重物：照真實比例升 */
    W4.rope(c, [[loadX - 15, BOT - BX], [loadX, top], [loadX + 15, BOT - BX]], 4); W4.crate(c, loadX - BX / 2, BOT, BX, BX, 0, 'W', COL.green);
    if (lift > 1) { const d = onAxle ? -1 : 1, X = loadX + d * 40; W4.dash(c, loadX + d * 25, BOT, X + d * 8, BOT, 'rgba(51,204,153,0.7)'); if (lift > 20) { W4.dim(c, X, FL - 2, X, BOT, COL.green); W4.text(c, onAxle ? 'Rθ' : 'rθ', X + d * 12, (FL + BOT) / 2, COL.green, 22, onAxle ? 'right' : 'left'); } }

    /* March 站在地上往下拉；手抓著繩子一起往下 */
    const tail = cc => W4.rope(cc, [[pullX, handY - 34], [pullX, handY + 16]], 4), F = onAxle ? W_N * ratio : W_N / ratio;
    W4.rope(c, [[pullX, handY], [pullX, Math.min(FL - 3, handY + 60)]], 4);
    W4.Person.ropeDown(c, { rx: pullX, floor: FL, sc: SC, dir: onAxle ? -1 : 1, hy: handY, hard: onAxle ? 1 : 0, tail });
    const ax = pullX + (onAxle ? -18 : 24), len = onAxle ? 62 : 40; W4.arrow(c, ax, handY - 14, ax, handY - 14 + len, COL.coral, 8);
    if (onAxle) W4.text(c, `F = ${F} N`, ax - 13, handY + 20, COL.coral, 22, 'right'); else W4.text(c, `F = ${F} N`, ax + 16, handY + 6, COL.coral, 22, 'left');

    /* 半徑、轉向 */
    W4.dim(c, WX - 58, AY, WX - 58, AY - R, COL.cyan); W4.dash(c, WX - 64, AY - R, WX - 10, AY - R, 'rgba(77,210,255,0.6)');
    W4.text(c, L('大輪 R', 'Wheel R'), WX - 46, AY + 32, COL.cyan, 22, 'right');
    W4.text(c, L('小軸 r', 'Axle r'), DRX + 8, AY - r - 20, COL.coral, 22);
    const ea = onAxle ? 1.3 : -2.4, ed = onAxle ? -0.6 : 0.6, E = a => [326 + 15 * Math.cos(a), AY + 40 * Math.sin(a)], P = []; for (let a = -2.4; a <= 1.3; a += 0.1) P.push(E(a));
    W4.line(c, P, COL.line, 8); W4.line(c, P, COL.green, 4); W4.arrow(c, ...E(ea + ed), ...E(ea), COL.green, 4);

    /* 同一把尺：手走的距離 vs 重物升的距離 */
    const X = 394, BW = 196, frac = Math.min(ang / s.AMAX, 1), hl = onAxle ? BW / ratio : BW, ll = onAxle ? BW : BW / ratio;
    const gauge = (y, len, col) => { W4.rr(c, X, y, len, 20, 6); c.fillStyle = 'rgba(0,12,8,0.45)'; c.fill(); if (frac > 0.01) { c.save(); c.clip(); c.fillStyle = col; c.fillRect(X, y, len * frac, 20); c.restore(); } W4.rr(c, X, y, len, 20, 6); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); };
    W4.text(c, L(`已轉 ${(ang / W4.TAU).toFixed(2)} 圈`, `${(ang / W4.TAU).toFixed(2)} turns`), X, 234, COL.white, 22, 'left');
    gauge(254, hl, COL.yellow); W4.text(c, onAxle ? L('手拉（軸 r）', 'hand (axle r)') : L('手拉（輪 R）', 'hand (wheel R)'), X, 293, COL.yellow, 22, 'left');
    gauge(312, ll, COL.green); W4.text(c, onAxle ? L('重物升（輪 R）', 'load (wheel R)') : L('重物升（軸 r）', 'load (axle r)'), X, 351, COL.green, 22, 'left');
    const cc = onAxle ? COL.coral : COL.green;
    W4.text(c, onAxle ? L(`力是 ${ratio} 倍`, `${ratio}× the force`) : L(`手走 ${ratio} 倍遠`, `hand: ${ratio}× the path`), X, 388, cc, 22, 'left');
    W4.text(c, onAxle ? L(`距離省 ${ratio} 倍`, `hand: 1/${ratio} the path`) : L(`力只要 ${ratio} 分之一`, `force: only 1/${ratio}`), X, 418, cc, 22, 'left');
    W4.divider(c, 612, 84, 430);
  };

  /* ── 生活實例 ── */
  const shade = (c, x0, x1, col) => { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, 'rgba(10,22,18,1)'); g.addColorStop(0.3, col); g.addColorStop(0.55, lighten4(col, 0.45)); g.addColorStop(1, 'rgba(30,48,42,1)'); return g; };
  /* 手施力處的箭頭：沿著圓的切線（橢圓 rx, ry），a＝目前角度 */
  const turn = (c, x, y, rx, ry, a, n) => { const P = []; for (let i = 0; i <= 14; i++) { const q = a + 0.16 + (n || 0.8) * i / 14; P.push([x + rx * Math.cos(q), y + ry * Math.sin(q)]); } const Q = P.slice(0, 10); W4.line(c, Q, COL.line, 10); W4.line(c, Q, COL.yellow, 5); W4.arrow(c, ...P[8], ...P[14], COL.yellow, 5); W4.line(c, Q, COL.yellow, 5); };

  W4.wheelItem = function (c, item, name, ang, flow) {
    const cx = 786, BIG = COL.cyan, SML = COL.coral, tags = []; let onAxle = false;
    const head = L('② 生活實例：', '② Real life: ') + name; W4.fit(c, W4.width(c, head, 22) > 330 ? '② ' + name : head, cx, 96, COL.white, 24, 'center', 300);
    c.save(); c.lineJoin = 'round';

    if (item === 'screwdriver') {
      const cy = 232;
      W4.plank(c, 908, cy - 78, 34, 156);
      cyl25(c, 866, 908, cy, 7, GRY, ang, 0); for (let i = 0; i < 5; i++) W4.line(c, [[872 + i * 8, cy - 9], [868 + i * 8, cy + 9]], '#e6efec', 2.6);   /* 螺絲釘，一半已轉進木頭 */
      c.beginPath(); c.ellipse(864, cy, 7, 19, 0, 0, W4.TAU); c.fillStyle = '#dbe5e4'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2.5; c.stroke();
      cyl25(c, 752, 848, cy, 10, SML, ang, 0); c.beginPath(); c.moveTo(846, cy - 9); c.lineTo(862, cy - 4); c.lineTo(862, cy + 4); c.lineTo(846, cy + 9); c.closePath(); c.fillStyle = lighten4(SML, 0.3); c.fill(); c.stroke();
      cyl25(c, 742, 756, cy, 16, GRY, ang, 0);
      cyl25(c, 640, 740, cy, 42, BIG, ang, 6);
      for (let i = 0; i < 8; i++) { const a = ang + i * W4.TAU / 8; if (Math.cos(a) > 0.05) { const y = cy + 42 * Math.sin(a), x = 16.8 * Math.cos(a); W4.line(c, [[646 + x, y], [726 + x, y]], 'rgba(8,40,58,0.55)', 4); } }
      const a = ang % W4.TAU; if (Math.cos(a) > 0) W4.line(c, [[668 + 16.8 * Math.cos(a), cy + 42 * Math.sin(a)], [704 + 16.8 * Math.cos(a), cy + 42 * Math.sin(a)]], COL.yellow, 13);
      turn(c, 690, cy, 32, 66, -0.95, 1.7);
      tags.push([L('輪 R（握把）', 'Wheel R (handle)'), 632, 142, BIG, 'left'], [L('軸 r（金屬桿）', 'Axle r (shaft)'), 800, 282, SML]);

    } else if (item === 'wheel') {
      const cy = 228, RW = 90, rw = 60, x0 = 812;
      /* 儀表板與轉向柱 */
      c.beginPath(); c.moveTo(626, cy - 62); c.quadraticCurveTo(690, cy - 92, 716, cy - 50); c.lineTo(716, cy + 62); c.lineTo(626, cy + 78); c.closePath(); c.fillStyle = '#2b3d37'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke(); W4.line(c, [[634, cy - 58], [688, cy - 74]], 'rgba(246,243,234,0.35)', 3);
      cyl25(c, 690, 804, cy, 15, SML, ang, 0);
      const ring = (dx, w, col) => { c.beginPath(); c.ellipse(x0 + dx, cy, rw, RW, 0, 0, W4.TAU); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };
      ring(-6, 20, COL.line); ring(-6, 14, '#1d6f93');
      for (let i = 0; i < 3; i++) { const a = ang + H2 + i * W4.TAU / 3, e = [x0 + rw * Math.cos(a), cy + RW * Math.sin(a)]; W4.line(c, [[x0, cy], e], COL.line, 21); W4.line(c, [[x0, cy], e], '#7fdfff', 15); }
      ring(0, 20, COL.line); ring(0, 14, BIG); c.beginPath(); c.ellipse(x0 + 3, cy, rw + 3, RW + 3, 0, -2.7, -0.5); c.lineWidth = 2.5; c.strokeStyle = 'rgba(255,255,255,0.6)'; c.stroke();
      c.beginPath(); c.ellipse(x0, cy, 23, 31, 0, 0, W4.TAU); c.fillStyle = '#7fdfff'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke(); c.beginPath(); c.ellipse(x0, cy, 8, 11, 0, 0, W4.TAU); c.fillStyle = SML; c.fill(); c.stroke();
      for (const d of [-2.6, -0.54]) { const P = []; for (let i = -6; i <= 6; i++) P.push([x0 + rw * Math.cos(ang + d + i * 0.03), cy + RW * Math.sin(ang + d + i * 0.03)]); W4.line(c, P, COL.line, 23); W4.line(c, P, COL.yellow, 17); turn(c, x0, cy, rw + 20, RW + 18, ang + d, 0.55); }
      tags.push([L('輪 R（握圈）', 'Wheel R (rim)'), 944, 364, BIG, 'right'], [L('軸 r（轉向柱）', 'Axle r (column)'), 626, 340, SML, 'left']);

    } else if (item === 'faucet') {
      const x = 750, HY = 176, BT = 236, LA = 74, kf = 0.34;
      c.fillStyle = '#26463b'; c.fillRect(624, 130, 26, 236); c.strokeStyle = 'rgba(163,184,176,0.55)'; c.lineWidth = 2; c.strokeRect(624, 130, 26, 236); for (let y = 176; y < 366; y += 46) W4.line(c, [[624, y], [650, y]], 'rgba(163,184,176,0.5)', 2);
      cyl25(c, 650, 660, BT + 42, 24, GRY, 0, 0); cyl25(c, 660, 726, BT + 42, 15, GRY, 0, 0);
      const spout = () => { c.beginPath(); c.moveTo(770, BT + 42); c.lineTo(842, BT + 42); c.quadraticCurveTo(866, BT + 42, 866, BT + 66); };
      c.lineCap = 'butt'; spout(); c.strokeStyle = COL.line; c.lineWidth = 33; c.stroke(); spout(); c.strokeStyle = GRY; c.lineWidth = 27; c.stroke(); c.save(); c.translate(-3, -5); spout(); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 4; c.stroke(); c.restore();
      c.beginPath(); c.ellipse(866, BT + 67, 17, 6, 0, 0, W4.TAU); c.fillStyle = '#cbd8d3'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2; c.stroke();
      /* 水柱 */
      c.save(); c.fillStyle = 'rgba(150,215,245,0.62)'; c.fillRect(858, BT + 68, 16, 62); c.beginPath(); c.rect(858, BT + 68, 16, 62); c.clip(); for (let i = -1; i < 5; i++) W4.line(c, [[863 + (i % 2) * 5, BT + 62 + i * 18 + flow % 18], [863 + (i % 2) * 5, BT + 72 + i * 18 + flow % 18]], 'rgba(255,255,255,0.85)', 3); c.restore();
      c.beginPath(); c.ellipse(866, BT + 132, 30, 7, 0, 0, W4.TAU); c.fillStyle = 'rgba(150,215,245,0.45)'; c.fill();
      c.beginPath(); c.moveTo(x - 31, BT); c.lineTo(x - 31, BT + 70); c.ellipse(x, BT + 70, 31, 11, 0, Math.PI, 0, true); c.lineTo(x + 31, BT); c.closePath(); c.fillStyle = shade(c, x - 31, x + 31, GRY); c.fill(); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.ellipse(x, BT, 31, 11, 0, 0, W4.TAU); c.fillStyle = '#cbd8d3'; c.fill(); c.stroke();
      c.fillStyle = shade(c, x - 12, x + 12, SML); c.fillRect(x - 12, HY, 24, BT - HY + 2); c.strokeRect(x - 12, HY, 24, BT - HY + 2);
      for (let i = 0; i < 4; i++) { const a = ang + i * H2; if (Math.sin(a) > 0) W4.line(c, [[x + 10 * Math.cos(a), HY + 16], [x + 10 * Math.cos(a), BT - 2]], 'rgba(70,24,4,0.6)', 2.5); }
      c.save(); c.setLineDash([5, 6]); c.beginPath(); c.ellipse(x, HY, LA, LA * kf, 0, 0, W4.TAU); c.strokeStyle = 'rgba(77,210,255,0.55)'; c.lineWidth = 2; c.stroke(); c.restore();
      const arm = i => { const a = ang + i * H2, e = [x + LA * Math.cos(a), HY + LA * kf * Math.sin(a)]; W4.line(c, [[x, HY], e], COL.line, 21); W4.line(c, [[x, HY], e], BIG, 15); W4.line(c, [[x, HY - 4], [e[0], e[1] - 4]], 'rgba(255,255,255,0.45)', 2.5); c.beginPath(); c.ellipse(e[0], e[1], 14, 11, 0, 0, W4.TAU); c.fillStyle = i ? lighten4(BIG, 0.25) : COL.yellow; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke(); };
      const or = [0, 1, 2, 3].sort((p, q) => Math.sin(ang + p * H2) - Math.sin(ang + q * H2)); or.slice(0, 2).forEach(arm);
      c.beginPath(); c.ellipse(x, HY - 2, 21, 12, 0, 0, W4.TAU); c.fillStyle = lighten4(BIG, 0.35); c.fill(); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke(); or.slice(2).forEach(arm);
      turn(c, x, HY, LA + 26, (LA + 26) * kf + 4, ang, 0.75);
      tags.push([L('輪 R（十字柄）', 'Wheel R (handle)'), 944, 128, BIG, 'right'], [L('軸 r（閥桿）', 'Axle r (stem)'), 800, 238, SML, 'left']);

    } else if (item === 'doorknob') {
      const cy = 232;
      /* 門板（剖開看得到裡面的軸）與鎖舌 */
      W4.plank(c, 650, 126, 74, 232); c.fillStyle = 'rgba(10,24,18,0.86)'; W4.rr(c, 656, cy - 30, 62, 60, 8); c.fill(); c.strokeStyle = '#e0b680'; c.lineWidth = 2; c.stroke();
      const lb = 8 * Math.pow(Math.sin(ang / 2), 2); W4.steel(c, [[686, cy + 20], [686, cy + 44]], GRY, 9);
      cyl25(c, 634, 760, cy, 10, SML, ang, 0); W4.line(c, [[662, cy], [662 + 0, cy]], SML, 1);
      c.beginPath(); c.ellipse(686, cy, 9, 20, 0, 0, W4.TAU); c.fillStyle = GRY; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2.5; c.stroke(); W4.line(c, [[686, cy], [686 + 7 * Math.cos(ang), cy + 16 * Math.sin(ang)]], COL.line, 3);   /* 帶動鎖舌的凸輪 */
      cyl25(c, 722, 732, cy, 40, GRY, ang, 0); cyl25(c, 730, 776, cy, 17, BIG, ang, 0);
      /* 球形握把 */
      const kx = 818; c.beginPath(); c.moveTo(772, cy - 20); c.bezierCurveTo(786, cy - 56, 812, cy - 64, 836, cy - 62); c.bezierCurveTo(880, cy - 46, 880, cy + 46, 836, cy + 62); c.bezierCurveTo(812, cy + 64, 786, cy + 56, 772, cy + 20); c.closePath();
      const g = c.createRadialGradient(806, cy - 28, 4, 824, cy, 74); g.addColorStop(0, '#d5f4ff'); g.addColorStop(0.35, BIG); g.addColorStop(1, '#15506d'); c.fillStyle = g; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.ellipse(836, cy, 25, 62, 0, 0, W4.TAU); c.fillStyle = '#6fd8fb'; c.fill(); c.lineWidth = 2.5; c.stroke();
      c.save(); c.translate(836, cy); c.scale(0.4, 1); c.rotate(ang); c.fillStyle = COL.line; c.beginPath(); c.arc(0, -4, 10, 0, W4.TAU); c.fill(); c.fillRect(-4, 0, 8, 22); c.restore();   /* 鑰匙孔：看得出在轉 */
      for (const d of [0, Math.PI]) { const a = ang + d; W4.line(c, [[836 + 24 * Math.cos(a), cy + 60 * Math.sin(a)], [836 + 24 * Math.cos(a + 0.24), cy + 60 * Math.sin(a + 0.24)]], COL.yellow, 13); turn(c, 836, cy, 46, 84, a + 0.1, 0.6); }
      tags.push([L('輪 R（握把）', 'Wheel R (knob)'), 944, 360, BIG, 'right'], [L('軸 r（穿過門）', 'Axle r (spindle)'), 740, 133, SML, 'left']);

    } else if (item === 'copter') {
      onAxle = true;
      /* 上：擀麵棍 */
      const cy = 164; c.beginPath(); c.ellipse(784, cy + 44, 58, 13, 0, 0, W4.TAU); c.fillStyle = '#efe0c0'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2.5; c.stroke();
      cyl25(c, 634, 730, cy, 11, SML, ang, 0); cyl25(c, 728, 832, cy, 38, BIG, ang, 6); cyl25(c, 832, 932, cy, 11, SML, ang, 4);
      for (let i = 0; i < 5; i++) { const a = ang + i * W4.TAU / 5; if (Math.cos(a) > 0.05) W4.line(c, [[734 + 15 * Math.cos(a), cy + 38 * Math.sin(a)], [816 + 15 * Math.cos(a), cy + 38 * Math.sin(a)]], 'rgba(8,40,58,0.35)', 2.5); }
      [[652, 684], [880, 912]].forEach(q => { W4.line(c, [[q[0], cy], [q[1], cy]], COL.line, 28); W4.line(c, [[q[0], cy], [q[1], cy]], COL.yellow, 22); });
      /* 下：竹蜻蜓——搓細桿，葉片掃出大圓 */
      const x = 786, TY = 262, SB = 360, LB = 104, kb = 0.17; c.save(); c.setLineDash([5, 6]); c.beginPath(); c.ellipse(x, TY, LB, LB * kb, 0, 0, W4.TAU); c.strokeStyle = 'rgba(77,210,255,0.6)'; c.lineWidth = 2; c.stroke(); c.restore();
      c.fillStyle = shade(c, x - 6, x + 6, SML); c.fillRect(x - 6, TY, 12, SB - TY); c.strokeStyle = COL.line; c.lineWidth = 2.5; c.strokeRect(x - 6, TY, 12, SB - TY);
      const ca = Math.cos(ang), sa = Math.sin(ang), blade = d => { const px = -sa * 13, py = ca * 13 * kb + 3; c.beginPath(); c.moveTo(x, TY - 4); c.lineTo(x + d * ca * LB * 0.3 + px, TY + d * sa * LB * kb * 0.3 + py); c.lineTo(x + d * ca * LB + px * 0.7, TY + d * sa * LB * kb + py); c.lineTo(x + d * ca * LB - px * 0.7, TY + d * sa * LB * kb - py); c.lineTo(x + d * ca * LB * 0.3 - px, TY + d * sa * LB * kb * 0.3 - py); c.closePath(); c.fillStyle = d * sa > 0 ? lighten4(BIG, 0.15) : '#2c9cc6'; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2.5; c.stroke(); };
      (sa > 0 ? [-1, 1] : [1, -1]).forEach(blade); c.beginPath(); c.ellipse(x, TY - 3, 9, 6, 0, 0, W4.TAU); c.fillStyle = SML; c.fill(); c.stroke();
      W4.line(c, [[x, 312], [x, 340]], COL.line, 21); W4.line(c, [[x, 312], [x, 340]], COL.yellow, 15);
      W4.arrow(c, x - 62, 322, x - 20, 322, COL.yellow, 5); W4.arrow(c, x + 62, 338, x + 20, 338, COL.yellow, 5);
      tags.push([L('輪 R（滾筒、葉片）', 'R (roller, blades)'), 786, 234, BIG], [L('軸 r（握把）', 'r (handles)'), 622, 198, SML, 'left'], [L('軸 r（細桿）', 'r (stem)'), 808, 298, SML, 'left']);

    } else {
      /* 削鉛筆機：手搖把、軸、刀輪在同一條軸線上 */
      const cy = 232, a = ang * 1.6, x0 = 662, x1 = 818, dp = 26, top = cy - 76, bot = cy + 92;
      c.strokeStyle = COL.line; c.lineWidth = 3;
      c.beginPath(); c.moveTo(x0, top); c.lineTo(x0 + dp, top - 20); c.lineTo(x1 + dp, top - 20); c.lineTo(x1, top); c.closePath(); c.fillStyle = '#9db1aa'; c.fill(); c.stroke();
      c.beginPath(); c.moveTo(x1, top); c.lineTo(x1 + dp, top - 20); c.lineTo(x1 + dp, bot - 20); c.lineTo(x1, bot); c.closePath(); c.fillStyle = '#4c625a'; c.fill(); c.stroke();
      const g = c.createLinearGradient(0, top, 0, bot); g.addColorStop(0, '#7d938b'); g.addColorStop(1, '#4f665e'); W4.rr(c, x0, top, x1 - x0, bot - top, 10); c.fillStyle = g; c.fill(); c.stroke();
      /* 剖開的窗：看得到刀輪 */
      c.save(); W4.rr(c, x0 + 16, cy - 46, x1 - x0 - 28, 88, 12); c.fillStyle = '#0c1a15'; c.fill(); c.clip();
      cyl25(c, x0 + 50, x1 + 20, cy, 8, GRY, a, 0); cyl25(c, x0 + 46, x0 + 112, cy, 29, SML, a, 5);
      for (let i = 0; i < 9; i++) { const q = a + i * W4.TAU / 9; if (Math.cos(q) > 0) { const y = cy + 29 * Math.sin(q); W4.line(c, [[x0 + 48 + 11 * Math.cos(q), y], [x0 + 110 + 11 * Math.cos(q), cy + 29 * Math.sin(q + 0.35)]], 'rgba(80,24,4,0.75)', 3); } } c.restore();
      W4.rr(c, x0 + 16, cy - 46, x1 - x0 - 28, 88, 12); c.strokeStyle = COL.line; c.lineWidth = 3; c.stroke();
      /* 木屑盒 */
      W4.rr(c, x0 + 14, bot - 40, x1 - x0 - 28, 31, 6); c.fillStyle = 'rgba(200,225,216,0.25)'; c.fill(); c.lineWidth = 2; c.stroke(); for (let i = 0; i < 11; i++) { c.beginPath(); c.arc(x0 + 26 + i * 10.5, bot - 15 - (i * 7 % 5), 5, 0.3, 4.2); c.strokeStyle = i % 3 ? '#e8c48c' : '#8fd6b6'; c.lineWidth = 2.6; c.stroke(); }
      /* 鉛筆（綠色，避免和黃色的手混淆） */
      c.strokeStyle = COL.line; c.lineWidth = 2.5; c.beginPath(); c.rect(622, cy - 10, 66, 20); c.fillStyle = '#3fae82'; c.fill(); c.stroke(); W4.line(c, [[624, cy - 4], [686, cy - 4]], '#9ee6c8', 3); c.beginPath(); c.moveTo(688, cy - 10); c.lineTo(710, cy); c.lineTo(688, cy + 10); c.closePath(); c.fillStyle = '#eecb98'; c.fill(); c.stroke();
      /* 搖把 */
      const ax = x1 + dp / 2, sx = ax + 30, CR = 84, ex = sx + CR * K * Math.cos(a), ey = cy + CR * Math.sin(a);
      c.beginPath(); c.ellipse(ax, cy - 2, 9, 17, 0, 0, W4.TAU); c.fillStyle = '#22332d'; c.fill(); cyl25(c, ax, sx, cy, 9, GRY, a, 0);
      c.save(); c.setLineDash([5, 6]); c.beginPath(); c.ellipse(sx, cy, CR * K, CR, 0, 0, W4.TAU); c.strokeStyle = 'rgba(77,210,255,0.6)'; c.lineWidth = 2; c.stroke(); c.restore();
      W4.steel(c, [[sx, cy], [ex, ey]], BIG, 14); c.beginPath(); c.ellipse(sx, cy, 11, 15, 0, 0, W4.TAU); c.fillStyle = lighten4(BIG, 0.3); c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2.5; c.stroke();
      cyl25(c, ex, ex + 30, ey, 11, COL.yellow, a, 0); turn(c, sx + 15, cy, CR * K, CR, a + 0.12, 0.6);
      tags.push([L('軸 r（刀輪）', 'Axle r (cutter)'), 622, 350, SML, 'left'], [L('輪 R（搖把半徑）', 'Wheel R (crank)'), 948, 350, BIG, 'right']);
    }
    c.restore();
    tags.forEach(t => W4.text(c, t[0], t[1], t[2], t[3], 22, t[4] || 'center'));
    /* 圖例一色一字，看得出誰是誰 */
    const lg = [[L('藍 = 輪 R', 'Blue R'), BIG], [L('橘 = 軸 r', 'Orange r'), SML], [L('黃 = 手', 'Yellow hand'), COL.yellow]], ws = lg.map(q => W4.width(c, q[0], 22)); let x = cx - (ws[0] + ws[1] + ws[2] + 36) / 2;
    lg.forEach((q, i) => { W4.text(c, q[0], x, 392, q[1], 22, 'left'); x += ws[i] + 18; });
    W4.fit(c, onAxle ? L('手在軸上 → 費力、省距離', 'On the axle: more force') : L('手在輪上 → 省力、費距離', 'On the wheel: less force'), cx, 422, onAxle ? COL.coral : COL.yellow, 22, 'center', 330);
  };

  /* ── 滑輪 ── s = { D 行程, d 重物目前升高 }；輪子的轉角由繩長算：定滑輪 d/R、動滑輪沿左股繩往上滾 −d/R，繩子往回走就跟著反轉 */
  W4.pulleys = function (c, s) {
    const { D, d } = s, FL = 396, SC = 0.72, BX = 50;
    W4.fit(c, L('定滑輪只轉方向，動滑輪才省力 —— 但省下來的力，全部由繩長補回去', 'A fixed pulley turns the force; a movable one halves it but doubles the rope'), 24, 28, COL.white, 24, 'left', 912);
    W4.floor(c, FL, 14, 462); W4.floor(c, FL, 500, 946); W4.divider(c, 481, 66, 430);
    const load = (x, top) => { W4.crate(c, x - BX / 2, top + BX, BX, BX, 0, 'W', COL.green); };

    /* 左：定滑輪——March 站在地上往下拉 */
    { const px = 214, py = 150, R = 46, l = px - R, r = px + R, top = 300 - d, hy = 244 + d;
      W4.beam(c, 100, 66, 228, 18); W4.steel(c, [[px, 84], [px, py]], '#6d7f79', 12);
      W4.sheave(c, px, py, R, COL.cyan, d / R); W4.steel(c, [[px, 104], [px, py]], '#8d9c95', 8); c.beginPath(); c.arc(px, py, 7, 0, W4.TAU); c.fillStyle = COL.white; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2; c.stroke();
      W4.rope(c, [[l, py], [l, top - 12]], 5); W4.rope(c, [[l - 16, top], [l, top - 13], [l + 16, top]], 4); W4.rope(c, [[r, py], [r, hy + 74]], 5); W4.ropeOver(c, px, py, R, Math.PI, W4.TAU, 5); load(l, top);
      W4.Person.ropeDown(c, { rx: r, floor: FL, sc: SC, dir: -1, hy, hard: 0.6, tail: cc => W4.rope(cc, [[r, hy - 36], [r, hy + 16]], 5) });
      W4.arrow(c, r - 24, hy - 8, r - 24, hy + 46, COL.yellow, 7); W4.text(c, 'F = W', r - 8, hy - 30 - d / 4, COL.yellow, 24, 'right');
      const x1 = l - 52; [300, 300 - D].forEach(y => W4.dash(c, x1 - 10, y + BX, l - 27, y + BX, 'rgba(51,204,153,0.65)')); W4.dim(c, x1, 300 + BX, x1, 300 - D + BX, COL.green); W4.text(c, L('升 d', 'rise d'), x1 - 14, 300 - D / 2 + BX, COL.green, 24, 'right');
      const x2 = r + 114; [244, 244 + D].forEach(y => W4.dash(c, r + 92, y, x2 + 10, y, 'rgba(77,210,255,0.65)')); W4.dim(c, x2, 244, x2, 244 + D, COL.cyan); W4.text(c, L('拉 d', 'pull d'), x2 + 14, 244 + D / 2, COL.cyan, 24, 'left');
      W4.fit(c, L('定滑輪：力不變、距離也不變', 'Fixed: same force, same distance'), 238, 424, COL.cyan, 24, 'center', 450); }

    /* 右：動滑輪——繩子一端綁在橫梁，March 站在平台上往上拉另一端 */
    { const px = 694, R = 60, py = 274 - d, l = px - R, r = px + R, hy = 236 - 2 * d, top = py + R + 12, PT = 286;
      W4.beam(c, 548, 66, 224, 18); W4.rope(c, [[l, 84], [l, py]], 5); c.beginPath(); c.arc(l, 86, 7, 0, W4.TAU); c.fillStyle = GRY; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2; c.stroke();
      /* 平台 */
      [792, 916].forEach(x => W4.line(c, [[x, PT + 14], [x, FL]], COL.line, 15)); [792, 916].forEach(x => W4.line(c, [[x, PT + 14], [x, FL]], '#7a5429', 10)); W4.line(c, [[794, FL - 6], [914, PT + 18]], '#5f411f', 7); W4.plank(c, 763, PT, 175, 16);
      W4.sheave(c, px, py, R, COL.green, -d / R); W4.ropeOver(c, px, py, R, 0, Math.PI, 5); W4.steel(c, [[px, py], [px, top - 6]], '#8d9c95', 9); c.beginPath(); c.arc(px, py, 7, 0, W4.TAU); c.fillStyle = COL.white; c.fill(); c.strokeStyle = COL.line; c.lineWidth = 2; c.stroke(); load(px, top);
      W4.rope(c, [[r, py], [r, hy]], 5);
      W4.Person.ropeUp(c, { rx: r, floor: PT, sc: 0.62, dir: -1, hy, hard: 0.2, tail: cc => W4.rope(cc, [[r, hy + 16], [r, hy - 22]], 5) });
      const x1 = l - 42, b = 274 + R + 12 + BX; [b, b - D].forEach(y => W4.dash(c, x1 - 10, y, px - 28, y, 'rgba(51,204,153,0.65)')); W4.dim(c, x1, b, x1, b - D, COL.green); W4.text(c, L('升 d', 'rise d'), x1 - 14, b - D / 2, COL.green, 24, 'right');
      [236, 236 - 2 * D].forEach(y => W4.dash(c, x1 - 10, y, r - 8, y, 'rgba(77,210,255,0.65)')); W4.dim(c, x1, 236, x1, 236 - 2 * D, COL.cyan); W4.text(c, L('拉 2d', 'pull 2d'), x1 - 14, 236 - D, COL.cyan, 24, 'right');
      W4.arrow(c, r - 21, hy + 2, r - 21, hy - 48, COL.yellow, 7); W4.text(c, 'F = W/2', r - 34, hy - 36, COL.yellow, 22, 'right');
      W4.fit(c, L('動滑輪：力減半、繩長加倍', 'Movable: half the force, twice the rope'), 724, 424, COL.green, 24, 'center', 444); }
  };
})(window.W4);
