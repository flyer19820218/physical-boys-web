/* newton_4 ｜ n4pair 互相吸引（4 步）：1 地球拉蘋果　2 一樣大　3 同學之間　4 要夠大才有感
   第 1、2 步兩支引力箭頭嚴格等長、方向相反。第 3 步數字：F＝G·60·60／1²＝2.4×10⁻⁷ N ≈ 0.000024 公克重；箭頭只表示方向（真的太小，照比例畫不出來）。
   第 4 步 60 公斤重＝60000 公克重，約為上一個的 24 億倍。大小、距離為示意。 */
(function () {
  'use strict';
  if (typeof W5 === 'undefined' || !window.N4) return;
  const { L, T, P, C, A, fin, ease, TAU } = N4;
  const EX = 214, EY = 276, ER = 128, AX = 716, F = 132;
  const april = new Image(); april.src = 'assets/characters/april/normal.png';

  function duo(c, u) { N4.space(c, u); N4.earth(c, EX, EY, ER, 0.2); N4.apple(c, AX, EY, 44); }
  function step1(c, s) {
    const u = s.u, a = fin(u, 1); duo(c, u); N4.line(c, [[EX + ER + 12, EY], [AX - 50, EY]], 'rgba(246,243,234,0.35)', 2.5, [6, 10]);
    N4.force(c, AX, EY, -F, 0, C.w, { a }); P(c, a, L('地球拉蘋果的力', 'Earth pulls the apple'), 716, 178, C.w, 24);
    P(c, fin(u, 2.4), L('受力者：蘋果', 'acts on: the apple'), 716, 372, C.white, 24);
    T(c, 1, L('大小和距離沒有照比例', 'not to scale'), 930, 452, C.dim, 22, 'right');
    N4.title(c, 1, L('蘋果會掉下來，是因為地球在拉它', 'Apples fall because Earth pulls them')); N4.cap(c, fin(u, 3.6), L('地球用萬有引力，把蘋果拉向自己', 'Earth pulls the apple toward itself by gravitation'));
  }
  function step2(c, s) {
    const u = s.u, a = fin(u, 0.8), b = fin(u, 2.4), ex = EX + 80; duo(c, u);
    N4.force(c, AX, EY, -F, 0, C.w); N4.force(c, ex, EY, F, 0, C.w, { a });
    P(c, 1, L('地球拉蘋果', 'Earth pulls apple'), 716, 178, C.w, 24); P(c, a, L('蘋果也拉地球', 'Apple pulls Earth'), 216, 112, C.w, 24);
    A(c, b, () => [[ex, ex + F], [AX - F, AX]].forEach(q => { N4.line(c, [[q[0], 346], [q[1], 346]], C.white, 2.5); q.forEach(x => N4.line(c, [[x, 338], [x, 354]], C.white, 2.5)); }));
    P(c, b, L('一樣長', 'same length'), ex + F / 2 + 28, 388, C.white, 22); P(c, b, L('一樣長', 'same length'), AX - F / 2, 388, C.white, 22);
    P(c, fin(u, 3.6), L('地球太重，所以幾乎不動', 'Earth is so heavy it hardly moves'), 480, 446, C.white, 22);
    N4.title(c, 1, L('那蘋果有沒有拉地球？', 'Does the apple pull Earth back?')); N4.cap(c, fin(u, 4.8), L('兩個力大小相等、方向相反，是一對作用力與反作用力', 'Equal and opposite: an action-reaction pair'));
  }
  /* 課桌：桌面中心 x、桌面高 y、落地 fy */
  function desk(c, x, y, fy) {
    N4.shadow(c, x, fy + 2, 120); [-96, 84].forEach(k => { c.fillStyle = '#5b6b75'; c.fillRect(x + k, y + 18, 12, fy - y - 18); }); c.fillStyle = '#7b4f26'; c.fillRect(x - 98, y + 20, 196, 46);
    const g = c.createLinearGradient(0, y, 0, y + 22); g.addColorStop(0, '#dcae72'); g.addColorStop(1, '#97662f'); c.fillStyle = g; W5.rr(c, x - 112, y, 224, 22, 5); c.fill(); c.strokeStyle = 'rgba(60,36,10,0.7)'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#f3ead3'; c.beginPath(); c.moveTo(x - 40, y); c.lineTo(x - 30, y - 7); c.lineTo(x + 34, y - 7); c.lineTo(x + 44, y); c.closePath(); c.fill();
  }
  function bust(c, im, x, y, h, flip) { if (!im || !im.complete || !im.naturalWidth) return; const k = h / im.naturalHeight; c.save(); c.translate(x, y); c.scale(flip ? -1 : 1, 1); c.drawImage(im, -im.naturalWidth * k / 2, -h, im.naturalWidth * k, h); c.restore(); }
  function step3(c, s) {
    const u = s.u, xa = 300, xb = 660, dy = 356, fy = 446, a = fin(u, 1.4); N4.room(c, 420);
    bust(c, N4.img('normal'), xa, dy + 34, 226); bust(c, april, xb, dy + 34, 226, true); desk(c, xa, dy, fy); desk(c, xb, dy, fy);
    N4.force(c, xa + 84, 300, 34, 0, C.w, { a, w: 7 }); N4.force(c, xb - 84, 300, -34, 0, C.w, { a, w: 7 });
    N4.line(c, [[xa, 466], [xb, 466]], C.white, 2.5); [xa, xb].forEach(x => N4.line(c, [[x, 458], [x, 474]], C.white, 2.5)); T(c, 1, L('相距 1 公尺', '1 m apart'), 480, 448, C.white, 22);
    P(c, 1, '60 kg', 118, 262, C.white, 24); P(c, 1, '60 kg', 842, 262, C.white, 24);
    P(c, a, L('互相吸引', 'they attract'), 480, 252, C.w, 22); P(c, fin(u, 2.6), L('大約 0.00002 公克重', 'about 0.00002 gram-force'), 480, 94, C.w, 28);
    P(c, fin(u, 3.6), L('比一粒細鹽還輕', 'less than a grain of salt'), 480, 144, C.white, 24);
    N4.title(c, 1, L('瑪爾斯和隔壁同學，也在互相吸引', 'March and a classmate attract each other too')); N4.cap(c, fin(u, 5), L('引力真的存在，只是小到完全感覺不到', 'The pull is real, just far too small to feel'), null, 511);
  }
  function step4(c, s) {
    const u = s.u, a = fin(u, 0.8), b = fin(u, 2.2); N4.space(c, u); N4.earth(c, 262, 556, 236, 0.4); const y = 556 - 236 + 3;
    N4.stand(c, 262, y, 210, 'normal'); N4.force(c, 262, y - 104, 0, 150, C.w, { a }); P(c, a, L('地球拉瑪爾斯', 'Earth pulls him'), 300, y + 18, C.w, 22, 'left');
    N4.panel(c, 520, 88, 416, 370); T(c, 1, L('同學拉瑪爾斯', 'classmate pulls March'), 728, 128, C.white, 24); T(c, 1, L('0.00002 公克重', '0.00002 gf'), 728, 170, C.w, 30);
    N4.line(c, [[560, 206], [896, 206]], 'rgba(246,243,234,0.35)', 2);
    T(c, b, L('地球拉瑪爾斯', 'Earth pulls March'), 728, 242, C.white, 24); T(c, b, L('60 公斤重', '60 kgf'), 728, 286, C.w, 34);
    P(c, fin(u, 3.4), L('相差 20 多億倍！', 'over 2 billion times!'), 728, 350, C.white, 26); T(c, fin(u, 4.2), L('因為地球的質量超級大', 'because Earth is so massive'), 728, 412, C.white, 24);
    N4.title(c, 1, L('那為什麼地球的引力感覺得到？', 'Then why can we feel Earth\'s pull?')); N4.cap(c, fin(u, 5), L('質量越大，引力越大；要像星球那麼大才有感', 'More mass, more pull: it takes a planet to feel it'));
  }
  W5.register('n4pair', { canvas: 'cvs-n4pair', steps: [6.5, 8, 8, 8], draw(c, s) { [step1, step2, step3, step4][s.n - 1](c, s); } });
})();
