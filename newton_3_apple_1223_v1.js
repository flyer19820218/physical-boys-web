/* newton_3 ｜ n3apple 蘋果：兩力平衡 vs 作用與反作用（4 步）
   1 靜止的蘋果　2 兩力平衡（N、W 都在蘋果上）　3 作用反作用（N′ 在桌、N 在蘋果，爆開分離圖）　4 並排比一比
   四個力同一比例尺、全部等長 F；蘋果受的力 N 青、W 橘，桌子受的力 N′ 黃。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N3) return;
  const { L, T, P, C, fin, ease, lerp } = N3;
  const FY = 440, TY = 322, R = 54, AX = 480, AY = TY - 10 - R * 0.96;

  function scene(c) {
    N3.room(c, FY);
    /* 窗戶 */
    c.fillStyle = '#e4d6b6'; c.fillRect(70, 74, 184, 164); const g = c.createLinearGradient(0, 82, 0, 230); g.addColorStop(0, '#4c94b8'); g.addColorStop(1, '#a9d3cf'); c.fillStyle = g; c.fillRect(80, 84, 164, 144);
    c.fillStyle = '#e4d6b6'; c.fillRect(158, 84, 8, 144); c.fillRect(80, 152, 164, 8);
  }
  function sit(c, a) { N3.A(c, a == null ? 1 : a, () => { N3.shadow(c, AX + 6, TY - 8, 52, 0.4); N3.apple(c, AX, AY, R); }); }

  function step1(c, s) {
    const u = s.u; scene(c); N3.table(c, 250, 710, TY, FY + 26); sit(c);
    N3.title(c, 1, L('蘋果放在桌上，一動也不動', 'An apple rests on a table, perfectly still'));
    P(c, fin(u, 1.2), L('它有沒有受力？', 'Any forces on it?'), 700, 190, C.white, 24);
    N3.cap(c, fin(u, 2.8), L('有！靜止不代表沒有受力', 'Yes! At rest does not mean no force'));
  }
  function step2(c, s) {
    const u = s.u, F = 118, a = fin(u, 0.5), b = fin(u, 1.8); scene(c); N3.table(c, 250, 710, TY, FY + 26);
    W5.glow(c, AX, AY, 110, '#ffffff', 0.35); sit(c);
    N3.force(c, AX, AY, 0, F, C.w, { a }); N3.force(c, AX, AY, 0, -F, C.me, { a: b });
    P(c, a, L('重力 W：地球拉蘋果', 'Weight W: Earth pulls apple'), AX + 84, AY + 40, C.w, 24, 'left');
    P(c, b, L('支撐力 N：桌子推蘋果', 'Normal N: table pushes apple'), AX + 84, AY - 78, C.me, 24, 'left');
    P(c, fin(u, 3), L('受力者：都是蘋果', 'Both act on: apple'), AX - 78, AY - 18, C.white, 24, 'right');
    N3.title(c, 1, L('兩力平衡：只看蘋果身上的力', 'Balanced forces: look only at the apple'));
    N3.cap(c, fin(u, 4.2), L('同一個受力者 → 合力是 0 → 蘋果靜止', 'Same object: net force 0, so it stays at rest'));
  }
  function step3(c, s) {
    const u = s.u, q = ease((u - 0.6) / 1.5), ay = lerp(AY, 214, q), ty = lerp(TY, 336, q), F = 112, a = fin(u, 2.4), b = fin(u, 3.6); scene(c);
    N3.table(c, 250, 710, ty, FY + 40); if (q < 0.05) N3.shadow(c, AX + 6, TY - 8, 52, 0.4);
    N3.A(c, q, () => { N3.line(c, [[AX - 60, ay + R + 4], [AX - 60, ty - 14]], C.white, 2.5, [6, 8]); N3.line(c, [[AX + 60, ay + R + 4], [AX + 60, ty - 14]], C.white, 2.5, [6, 8]); });
    N3.apple(c, AX, ay, R);
    N3.force(c, AX, ty - 6, 0, F, C.it, { a }); N3.force(c, AX, ay + R * 0.92, 0, -F, C.me, { a: b });
    P(c, a, L("N′：蘋果壓桌子", "N′: apple presses table"), AX + 90, ty + 46, C.it, 24, 'left'); P(c, a, L('受力者：桌子', 'Acts on: table'), AX - 90, ty + 46, C.it, 24, 'right');
    P(c, b, L('N：桌子推蘋果', 'N: table pushes apple'), AX + 90, ay - 6, C.me, 24, 'left'); P(c, b, L('受力者：蘋果', 'Acts on: apple'), AX - 90, ay - 6, C.me, 24, 'right');
    N3.title(c, 1, L('把蘋果和桌子拆開來看（其實是貼著的）', 'Pulled apart to see (they really touch)'));
    N3.cap(c, fin(u, 4.8), L('一樣大、方向相反，但受力者是兩個不同的東西', 'Equal and opposite, but on two different objects'));
  }
  function step4(c, s) {
    const u = s.u, F = 78, b = fin(u, 1.6);
    const g = c.createLinearGradient(0, 0, 0, 540); g.addColorStop(0, '#2b5449'); g.addColorStop(1, '#1b3a31'); c.fillStyle = g; c.fillRect(0, 0, 960, 540);
    [[22, C.me], [490, C.it]].forEach((q, i) => N3.A(c, i ? b : 1, () => { c.fillStyle = 'rgba(11,26,21,0.55)'; W5.rr(c, q[0], 66, 448, 404, 18); c.fill(); c.strokeStyle = 'rgba(246,243,234,0.35)'; c.lineWidth = 2; c.stroke(); }));
    N3.title(c, 1, L('並排比一比', 'Side by side'));
    /* 左：兩力平衡 */
    const lx = 246, rx = 714, y = 212;
    T(c, 1, L('兩力平衡', 'Balanced forces'), lx, 94, C.white, 26);
    N3.table(c, lx - 150, lx + 150, y + 46, 0); N3.apple(c, lx, y, 40); N3.force(c, lx, y, 0, -F, C.me); N3.force(c, lx, y, 0, F, C.w); T(c, 1, 'N', lx + 28, y - 62, C.me, 28); T(c, 1, 'W', lx + 30, y + 92, C.w, 28);
    /* 右：作用與反作用 */
    N3.A(c, b, () => {
      T(c, 1, L('作用力與反作用力', 'Action and reaction'), rx, 94, C.white, 26);
      N3.table(c, rx - 150, rx + 150, y + 58, 0); N3.apple(c, rx, y - 18, 40); N3.force(c, rx, y + 20, 0, -F, C.me); N3.force(c, rx, y + 54, 0, F, C.it); T(c, 1, 'N', rx + 62, y - 30, C.me, 28); T(c, 1, 'N′', rx + 36, y + 114, C.it, 28);
    });
    const row = (x, a, z, col, yy) => P(c, a, z, x, yy, col, 24);
    row(lx, fin(u, 0.6), L('受力者 1 個：蘋果', '1 object: the apple'), C.me, 380); row(rx, fin(u, 2.4), L('受力者 2 個：蘋果、桌子', '2 objects: apple, table'), C.it, 380);
    row(lx, fin(u, 3.6), L('能相加 → 合力是 0', 'Can be added: net force 0'), C.g, 430); row(rx, fin(u, 4.6), L('不能相加、不能抵消', 'Cannot be added or cancel'), C.ext, 430);
    N3.cap(c, fin(u, 5.8), L('先問「力作用在誰身上」，就分得出來', 'Ask "which object feels it?" to tell them apart'));
  }
  W5.register('n3apple', { canvas: 'cvs-n3apple', steps: [5.5, 7.5, 8.5, 9.5], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
