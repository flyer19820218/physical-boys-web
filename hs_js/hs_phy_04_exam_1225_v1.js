/* 物2 牛頓定律、受力分析、靜力平衡與力矩：臺中一中科學班考題解析卡。介面沿用化2／化1 樣板。
   考題附圖照原卷座標以 SVG 重畫（放在題目正上方）。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own.');

  /* ---------- 繪圖小工具 ---------- */
  const W = '#f6f3ea', Y = '#ffe066', C = '#4dd2ff', M = '#a3b8b0';
  const n = v => Math.round(v * 10) / 10;
  const line = (x1, y1, x2, y2, c = W, w = 3, extra = '') =>
    `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}" stroke="${c}" stroke-width="${w}" ${extra}/>`;
  const arrow = (x1, y1, x2, y2, c = Y, w = 4) => {
    const a = Math.atan2(y2 - y1, x2 - x1), h = 18, s = .38;
    const p = k => `${n(x2 - h * Math.cos(a + k))},${n(y2 - h * Math.sin(a + k))}`;
    return line(x1, y1, x2 - 12 * Math.cos(a), y2 - 12 * Math.sin(a), c, w) + `<polygon points="${n(x2)},${n(y2)} ${p(s)} ${p(-s)}" fill="${c}"/>`;
  };
  const text = (x, y, s, extra = '') => `<text x="${n(x)}" y="${n(y)}" ${extra}>${s}</text>`;
  const sub = (a, b) => `${a}<tspan dy="6" font-size="18">${b}</tspan>`;
  const hatch = (x1, x2, y, up) => {
    let s = line(x1, y, x2, y, W, 3);
    for (let x = x1 + 4; x <= x2 - 12; x += 16) s += up ? line(x + 12, y - 2, x, y - 16, M, 2) : line(x + 12, y + 2, x, y + 16, M, 2);
    return s;
  };
  const svg = (w, h, label, body) => `<svg viewBox="0 0 ${w} ${h}" style="max-width:${w}px" role="img" aria-label="${label}">${body}</svg>`;

  // 115-3：天燈的 v－t 圖
  const vtFig = () => svg(600, 420, 'velocity–time graph',
    arrow(20, 388, 20, 50, W, 3) + arrow(20, 388, 545, 388, W, 3) +
    `<path d="M20 388 Q190 368 305 285" fill="none" stroke="${C}" stroke-width="4"/>` +
    line(305, 285, 532, 58, C, 4) + line(305, 130, 305, 388, M, 2, 'stroke-dasharray="9 8"') +
    text(30, 34, 'v', 'font-style="italic"') + text(575, 396, 't', 'font-style="italic"') +
    text(135, 312, tr('略為上凹', 'concave up')) + text(462, 236, tr('斜直線', 'straight line')));

  // 112-10：彈簧秤
  const scaleFig = () => {
    let zig = 'M150 146';
    for (let i = 0; i < 9; i++) zig += ` L${i % 2 ? 120 : 180} ${156 + i * 14}`;
    zig += ' L150 286';
    return svg(300, 310, 'block P on a spring scale pushed up by force F',
      arrow(150, 88, 150, 22) + text(178, 42, 'F') +
      `<rect x="96" y="88" width="108" height="52" fill="none" stroke="${C}" stroke-width="4"/>` + text(150, 123, 'P') +
      `<path d="M44 112 Q44 144 72 144 L228 144 Q256 144 256 112" fill="none" stroke="${W}" stroke-width="5"/>` +
      `<path d="${zig}" fill="none" stroke="${W}" stroke-width="4"/>` + hatch(30, 270, 288, false));
  };

  // 111-1：受兩水平力的木塊
  const blockFig = () => svg(430, 185, 'block on a rough floor with forces F1 and F2',
    `<rect x="165" y="55" width="155" height="100" fill="rgba(77,210,255,.18)" stroke="${C}" stroke-width="3"/>` +
    hatch(113, 410, 156, false) + arrow(53, 105, 165, 105) + arrow(375, 105, 320, 105) +
    text(28, 113, sub('F', '1')) + text(402, 113, sub('F', '2')) +
    text(215, 40, 'v', 'font-style="italic"') + arrow(235, 33, 305, 33, W, 3));

  // 112-5：題目示意圖
  const rodStem = () => svg(340, 190, 'uniform rod hung from one ceiling point by strings A and B',
    hatch(8, 290, 32, true) + line(132, 32, 78, 113, M, 3) + line(132, 32, 325, 170, M, 3) +
    line(78, 113, 325, 170, W, 8) + text(55, 84, 'A') + text(252, 82, 'B'));

  // 112-5：五個選項力圖（座標照原卷）
  // [x0, 天花板y, 天花板左, 天花板右, 懸點x, 左端, 右端, TA尖端, TB尖端, W起點y, W終點y, W的x, TA字, TB字, W字]
  const RODS = {
    A: [106, 267, 126, 407, 262, [188, 330], [413, 447], [234, 291], [331, 346], 388, 502, 300, [165, 298], [377, 352], [335, 478]],
    B: [465, 266, 487, 767, 621, [547, 328], [773, 446], [608, 277], [741, 403], 389, 500, 660, [526, 296], [750, 380], [697, 476]],
    C: [843, 262, 863, 1145, 996, [906, 297], [1083, 482], [977, 268], [1063, 430], 395, 510, 995, [878, 300], [1101, 432], [955, 476]],
    D: [1218, 265, 1238, 1519, 1371, [1281, 301], [1455, 486], [1352, 273], [1428, 408], 398, 512, 1368, [1253, 304], [1448, 436], [1329, 478]],
    E: [1610, 264, 1630, 1912, 1763, [1673, 300], [1848, 482], [1712, 287], [1812, 386], 397, 512, 1761, [1645, 303], [1858, 420], [1724, 474]]
  };
  const rodOpt = k => () => {
    const [x0, cy, l, r, cx, a, b, ta, tb, w1, w2, wx, la, lb, lw] = RODS[k];
    const X = v => v - x0, Yy = v => v - 225;
    return svg(320, 295, `force diagram ${k}`,
      hatch(X(l), X(r), Yy(cy), true) + line(X(cx), Yy(cy), X(a[0]), Yy(a[1]), M, 3) + line(X(cx), Yy(cy), X(b[0]), Yy(b[1]), M, 3) +
      line(X(a[0]), Yy(a[1]), X(b[0]), Yy(b[1]), W, 7) +
      arrow(X(a[0]), Yy(a[1]), X(ta[0]), Yy(ta[1])) + arrow(X(b[0]), Yy(b[1]), X(tb[0]), Yy(tb[1])) + arrow(X(wx), Yy(w1), X(wx), Yy(w2)) +
      text(X(la[0]), Yy(la[1]), sub('T', 'A')) + text(X(lb[0]), Yy(lb[1]), sub('T', 'B')) + text(X(lw[0]), Yy(lw[1]), 'W'));
  };
  // 112-5 解析用：懸點、重心、直角
  const rodSol = () => svg(400, 300, 'the midpoint M lies directly below the suspension point C',
    (() => {
      // C(150,40)，A、B 依 CA=15、CB=36 且 CM 鉛直（1 cm = 6 px）
      const cx = 150, cy = 40, ax = cx - 83.1, ay = cy + 34.6, bx = cx + 83.1, by = cy + 199.4, my = cy + 117;
      return hatch(30, 270, cy, true) + line(cx, cy, ax, ay, M, 3) + line(cx, cy, bx, by, M, 3) + line(ax, ay, bx, by, W, 7) +
        line(cx, cy, cx, my, C, 3, 'stroke-dasharray="8 7"') + `<circle cx="${cx}" cy="${my}" r="7" fill="${Y}"/>` +
        `<path d="M${n(cx - 16.6)} ${n(cy + 6.9)} L${n(cx - 9.7)} ${n(cy + 23.5)} L${n(cx + 6.9)} ${n(cy + 16.6)}" fill="none" stroke="${Y}" stroke-width="3"/>` +
        arrow(cx, my, cx, my + 104, Y) + text(cx + 22, cy + 23, 'C') + text(ax - 20, ay + 6, 'A') + text(bx + 20, by + 8, 'B') +
        text(cx + 24, my - 4, 'M') + text(cx - 24, my + 98, 'W') +
        text(90, 62, '15') + text(216, 134, '36') + text(cx - 29, 101, '19.5');
    })());

  // 114-2：五種彈簧秤拉法
  const leverFig = () => {
    const names = lang() === 'zh' ? ['甲', '乙', '丙', '丁', '戊'] : ['I', 'II', 'III', 'IV', 'V'];
    const angles = [120, 90, 60, 45, 30];
    const at = [[0, 0], [318, 0], [636, 0], [0, 200], [318, 200]];
    const pol = (r, d) => [220 + r * Math.cos(d * Math.PI / 180), 45 + r * Math.sin(d * Math.PI / 180)];
    let body = '';
    angles.forEach((d, i) => {
      let g = text(16, 30, names[i]) + text(45, 30, 'P') + text(95, 30, 'O') + text(220, 28, 'Q') +
        `<rect x="45" y="40" width="220" height="10" fill="none" stroke="${W}" stroke-width="2.5"/>` +
        `<polygon points="95,50 82,73 108,73" fill="none" stroke="${C}" stroke-width="3"/>` + line(45, 50, 45, 74, W, 2);
      for (let k = 0; k < 3; k++) g += `<rect x="31" y="${74 + k * 17}" width="28" height="17" fill="none" stroke="${W}" stroke-width="2.5"/>`;
      g += `<g transform="translate(220 45) rotate(${d})">` + line(0, 0, 24, 0, Y, 3) +
        `<rect x="24" y="-9" width="72" height="18" rx="4" fill="rgba(255,224,102,.18)" stroke="${Y}" stroke-width="3"/>` +
        line(34, 0, 86, 0, Y, 2, 'stroke-dasharray="3 5"') + `<circle cx="104" cy="0" r="7" fill="none" stroke="${Y}" stroke-width="3"/></g>`;
      if (d !== 90) {
        const from = d > 90 ? 180 : 0, p = pol(34, from), q = pol(34, d);
        g += `<path d="M${n(p[0])} ${n(p[1])} A34 34 0 0 ${d > 90 ? 0 : 1} ${n(q[0])} ${n(q[1])}" fill="none" stroke="${C}" stroke-width="2.5"/>`;
        const [lx, ly] = d > 90 ? pol(64, 150) : d === 60 ? pol(62, 28) : d === 45 ? pol(72, 21) : pol(90, 13);
        g += text(lx, ly + 9, (d > 90 ? 60 : d) + '°');
      }
      body += `<g transform="translate(${at[i][0]} ${at[i][1]})">${g}</g>`;
    });
    return svg(956, 385, 'five ways of pulling a lever with a spring scale', body);
  };

  const DATA = {
    tab1: [{
      id: '115-03', tag: L('115 學年度｜物理科第 3 題', '115 · Physics Q3'), ans: 'D', figure: vtFig,
      q: L('小班製作茶包天燈，燃燒一個質量為 m 的茶包作為燃料，受熱空氣對流產生的向上浮力 F。假設在燃燒過程中，茶包天燈垂直往上運動，地表重力場可視為定值。經測量茶包天燈速度 v 與時間 t 關係如圖所示，一開始曲線略為上凹，後來為斜直線，請根據物理原理，判斷下列哪一個說法最能合理地同時解釋這兩個階段的特徵？',
        'A tea-bag sky lantern burns a tea bag of mass m. Convection of the heated air gives an upward buoyant force F. The lantern rises vertically and g is constant. Its v–t graph first curves slightly upward (concave up), then becomes a sloped straight line. Which statement best explains both stages?'),
      opts: [L('浮力近似固定，但天燈上升時受地心引力影響變小，因此加速度逐漸變大。', 'Buoyancy is about constant, but gravity weakens as it rises, so the acceleration grows.'),
        L('天燈上升時空氣密度逐漸下降，使浮力逐漸減小，後來達到穩定', 'Air density falls as it rises, so buoyancy decreases and later settles.'),
        L('天燈受到隱含阻力作用，阻力與速度量值無關，一開始阻力較大，後來阻力較小。', 'A hidden drag, independent of speed, is large at first and smaller later.'),
        L('燃燒初期燃料快速減少，使上升作用力增加；當燃料幾乎燒盡後，質量近似固定，淨力(合力)變為常數', 'Early on the fuel mass drops quickly, so the upward effect grows; once the fuel is nearly gone the mass and the net force are about constant.'),
        L('燃燒初期因速度尚低，空氣阻力可忽略；後來因速度變快，空氣阻力、重力與浮力三者達力平衡。', 'Drag is negligible at first; later, drag, gravity and buoyancy balance.')],
      hint: L('v－t 圖的斜率是什麼？「上凹」表示斜率怎麼變？', 'What is the slope of a v–t graph? What does “concave up” say about it?'),
      sol: [
        L('v－t 圖的斜率就是加速度。上凹＝加速度逐漸變大；斜直線＝加速度固定且不為零。', 'The slope is the acceleration. Concave up means it grows; a sloped line means it is constant and not zero.'),
        L('由 F − mg = ma 得 a = F/m − g。燃料燒掉使 m 變小，a 就變大；燃料幾乎燒完後 m 近似固定，a 也固定。', 'From F − mg = ma, a = F/m − g. Burning fuel lowers m, so a grows. When the fuel is nearly gone, m and a are about constant.'),
        L('(E) 若三力平衡，a = 0，圖形會是水平線；(B) 浮力減小會使 a 變小，曲線應下凹；(A) 題目已說重力場為定值；(C) 空氣阻力與速率有關，速度越快阻力越大。故選 <b>D</b>。', '(E) Balanced forces mean a = 0, a horizontal line. (B) Falling buoyancy would curve the graph downward. (A) g is stated to be constant. (C) Air drag does depend on speed and grows with it. Choose <b>D</b>.')]
    }, {
      id: '112-10', tag: L('112 學年度｜物理科第 10 題', '112 · Physics Q10'), ans: 'A', figure: scaleFig,
      q: L('如圖所示，一個彈簧秤的秤盤質量和彈簧質量都可以不計，盤內放一個物體 P 處於靜止。物體的質量為 12 kg，彈簧的彈性係數為 800 N/m。現給 P 施加一個鉛直向上的力 F，使物體 P 從靜止開始向上持續做等加速度運動。已知在前 0.2 秒內 F 是變化的，在 0.2 秒以後 F 是定力，試問下列選項何者正確？（重力加速度 g＝10 m/s<sup>2</sup>）',
        'A spring scale (massless pan and spring) holds a 12 kg object P at rest. The spring constant is 800 N/m. A vertical upward force F makes P accelerate uniformly from rest. F varies during the first 0.2 s and is constant afterwards. Which is correct? (g = 10 m/s<sup>2</sup>)'),
      opts: [L('F 的最小值是 90 牛頓', 'The minimum F is 90 N'), L('F 的最小值是 120 牛頓', 'The minimum F is 120 N'), L('F 的最大值是 120 牛頓', 'The maximum F is 120 N'),
        L('F 的最大值是 200 牛頓', 'The maximum F is 200 N'), L('0.2 秒以後 F 的量值是 120 牛頓', 'After 0.2 s, F is 120 N')],
      hint: L('F 不再改變的那一刻，物體和秤盤之間發生了什麼事？', 'What happens between P and the pan at the moment F stops changing?'),
      sol: [
        L('靜止時彈簧壓縮量 x<sub>0</sub> = mg/k = 120 ÷ 800 = 0.15 m。', 'At rest the compression is x<sub>0</sub> = mg/k = 120 ÷ 800 = 0.15 m.'),
        L('接觸時 F + kx − mg = ma，x 越來越小，所以 F 越來越大。F 變成定值表示 P 離開秤盤；秤盤無質量，此時彈簧恰為原長。', 'In contact, F + kx − mg = ma, so F rises as x shrinks. F becomes constant when P leaves the pan; the pan is massless, so the spring is then at its natural length.'),
        L('0.2 s 內移動 0.15 m：0.15 = ½ × a × 0.2<sup>2</sup>，得 a = 7.5 m/s<sup>2</sup>。', 'P moves 0.15 m in 0.2 s: 0.15 = ½ × a × 0.2<sup>2</sup>, so a = 7.5 m/s<sup>2</sup>.'),
        L('t = 0 時 kx<sub>0</sub> = mg，F<sub>最小</sub> = ma = 90 N；離開後 F<sub>最大</sub> = m(g + a) = 12 × 17.5 = 210 N。故選 <b>A</b>。', 'At t = 0, kx<sub>0</sub> = mg, so F<sub>min</sub> = ma = 90 N. After leaving, F<sub>max</sub> = m(g + a) = 12 × 17.5 = 210 N. Choose <b>A</b>.')]
    }],
    tab3: [{
      id: '111-01', tag: L('111 學年度｜物理科第 1 題', '111 · Physics Q1'), ans: 'D', figure: blockFig,
      q: L('如圖所示，有一木塊質量 2 kg，置於粗糙水平面上，同時持續受向右 F<sub>1</sub> = 10 N 及向左 F<sub>2</sub> = 4 N 的作用力，以速率 v＝2 m／s 向右等速運動。如果突然撤去作用力 F<sub>2</sub>，2 s 後，此木塊的速度為何？',
        'A 2 kg block on a rough floor is pushed right by F<sub>1</sub> = 10 N and left by F<sub>2</sub> = 4 N, moving right at a constant 2 m/s. F<sub>2</sub> is suddenly removed. What is its velocity 2 s later?'),
      opts: [L('2 m／s 向左', '2 m/s left'), L('2 m／s 向右', '2 m/s right'), L('4 m／s 向右', '4 m/s right'), L('6 m／s 向右', '6 m/s right'), same('0')],
      hint: L('等速時摩擦力多大、朝哪邊？撤去 F<sub>2</sub> 之後它會變嗎？', 'How large is friction at constant velocity, and which way? Does it change afterwards?'),
      sol: [
        L('等速代表合力為零：10 = 4 + f，所以動摩擦力 f = 6 N，向左。', 'Constant velocity means zero net force: 10 = 4 + f, so kinetic friction is 6 N leftward.'),
        L('撤去 F<sub>2</sub> 後，木塊仍向右滑，動摩擦力維持 6 N。合力 = 10 − 6 = 4 N，向右。', 'After removing F<sub>2</sub> it still slides right, so friction stays 6 N. Net force = 10 − 6 = 4 N rightward.'),
        L('a = 4 ÷ 2 = 2 m/s<sup>2</sup>，v = 2 + 2 × 2 = 6 m/s 向右。故選 <b>D</b>。', 'a = 4 ÷ 2 = 2 m/s<sup>2</sup>, v = 2 + 2 × 2 = 6 m/s rightward. Choose <b>D</b>.')]
    }, {
      id: '113-16', tag: L('113 學年度｜物理科第 16 題（多選）', '113 · Physics Q16 (multiple)'), ans: 'AE', own: true,
      q: L('下列有關力的說法中，何者最適當？', 'Which statements about forces are appropriate?'),
      opts: [L('A 同學用力踢飛靜止在地上的足球，可知靜止的物體需要施力才會運動', 'Student A kicks a resting football: a body at rest needs a force to start moving.'),
        L('B 同學用球棒將投手投過來的棒球打擊出去，因此施力一定會使物體的運動方向改變', 'Student B bats a pitched ball: a force always changes the direction of motion.'),
        L('在地上滾動的球最後會停下來，可知摩擦力一定會使物體減速', 'A rolling ball eventually stops: friction always slows a body down.'),
        L('D 同學手持一個撞球桿將白色母球打出去，可知母球會運動是小明的手對母球施力', 'Student D strikes the cue ball with a cue: the ball moves because Ming’s hand pushes on it.'),
        L('舉重選手舉起重桿後保持不動，在不動的這段時間內，選手對重桿的施力不作功', 'A weightlifter holds the barbell still: during this time the lifter’s force does no work on it.')],
      hint: L('本題在原卷的多選題區。逐項想想：誰碰到誰？有沒有位移？', 'This is in the multiple-choice-multiple-answer section. Ask who touches whom and whether anything moves.'),
      sol: [
        L('(A) 靜止物體要開始運動，需要受到不為零的合力（慣性定律）。(E) 位移為零，W = Fd = 0。', '(A) A body at rest needs a non-zero net force to start moving. (E) No displacement, so W = Fd = 0.'),
        L('(B) 合力與速度同方向時，只會加速、不改變方向。(C) 摩擦力也能讓物體加速，例如起跑時地面對鞋底的靜摩擦力。', '(B) A force along the velocity only speeds the body up. (C) Friction can speed things up, as when the ground pushes a sprinter’s shoe.'),
        L('(D) 直接碰到母球、對它施力的是球桿，不是手。故選 <b>A、E</b>。', '(D) The cue, not the hand, touches the ball. Choose <b>A and E</b>.')]
    }],
    tab5: [{
      id: '112-05', tag: L('112 學年度｜物理科第 5 題', '112 · Physics Q5'), ans: 'E', figure: rodStem, grid: true,
      q: L('一均質細棒的長度為 39 cm、重量為 52 gw，細線 A、B 的長度分別為 15 cm 和 36 cm，以細線懸吊於天花板，如圖所示（圖僅為示意圖）。細棒受 A 線張力 T<sub>A</sub>、B 線張力 T<sub>B</sub> 與重力 W，三力達平衡狀態，當細棒達靜力平衡時其力圖應為下列哪個選項？',
        'A uniform 39 cm rod weighing 52 gw hangs from one ceiling point on strings A (15 cm) and B (36 cm). The figure is only a sketch. The tensions T<sub>A</sub>, T<sub>B</sub> and the weight W are in equilibrium. Which force diagram is correct?'),
      opts: ['A', 'B', 'C', 'D', 'E'].map(k => ({get zh() { return rodOpt(k)(); }, get en() { return rodOpt(k)(); }})),
      hint: L('三力平衡時，三條力的作用線交在同一點。再檢查 15、36、39 有什麼關係。', 'Three balancing forces meet at one point. Then look at the numbers 15, 36, 39.'),
      solFigure: rodSol,
      sol: [
        L('兩張力的作用線交於懸點 C，重力作用線也要通過 C，所以棒的中點 M 在 C 的正下方。由此先刪去 (A)、(B)。', 'Both tensions pass through C, so the weight must too: the midpoint M is directly below C. This removes (A) and (B).'),
        L('15<sup>2</sup> + 36<sup>2</sup> = 39<sup>2</sup>，∠ACB = 90°。直角三角形斜邊中線 CM = 39 ÷ 2 = 19.5 cm = AM。', '15<sup>2</sup> + 36<sup>2</sup> = 39<sup>2</sup>, so angle ACB = 90°. The median to the hypotenuse is CM = 19.5 cm = AM.'),
        L('把 W 沿兩條互相垂直的線分解：T<sub>A</sub> = 52 × <span class="fraction"><span>15</span><span>39</span></span> = 20 gw，T<sub>B</sub> = 52 × <span class="fraction"><span>36</span><span>39</span></span> = 48 gw。', 'Resolve W along the two perpendicular strings: T<sub>A</sub> = 52 × 15/39 = 20 gw and T<sub>B</sub> = 52 × 36/39 = 48 gw.'),
        L('箭頭長度應是 T<sub>A</sub> 很短、T<sub>B</sub> 幾乎和 W 一樣長。(C)、(D) 的比例不對。故選 <b>E</b>。', 'So the T<sub>A</sub> arrow is short and T<sub>B</sub> is nearly as long as W. (C) and (D) have the wrong ratios. Choose <b>E</b>.')]
    }, {
      id: '114-02', tag: L('114 學年度｜物理科第 2 題', '114 · Physics Q2'), ans: 'E', figure: leverFig,
      q: L('某同學在研究槓桿平衡原理時，使用一細橫桿、若干個相同的掛碼、彈簧秤等做實驗。橫桿的 O 點為支點，在橫桿左端 P 點掛 3 個掛碼，再利用彈簧秤在支點右端的 Q 點以不同角度施力使橫桿維持水平（如圖）。關於以下不同的彈簧秤測量之數據大小關係何者正確？',
        'A thin bar pivots at O. Three identical weights hang at its left end P. A spring scale pulls at Q, right of the pivot, at various angles to keep the bar level (figure). How do the scale readings compare?'),
      opts: [L('甲＞乙＞丙＞丁＞戊', 'I > II > III > IV > V'), L('甲＝乙＝丙＝丁＝戊', 'I = II = III = IV = V'), L('乙＞甲＝丙＞丁＞戊', 'II > I = III > IV > V'),
        L('甲＜乙＜丙＜丁＜戊', 'I < II < III < IV < V'), L('乙＜甲＝丙＜丁＜戊', 'II < I = III < IV < V')],
      hint: L('力臂是支點到「力的作用線」的垂直距離。', 'The moment arm is the perpendicular distance from the pivot to the line of the force.'),
      sol: [
        L('設彈簧秤與橫桿夾角 θ。力臂 = OQ × sin θ，平衡時 3w × OP = F × OQ × sin θ。', 'With angle θ to the bar, the arm is OQ × sin θ, so 3w × OP = F × OQ × sin θ.'),
        L('左邊固定，所以 F 與 sin θ 成反比：sin θ 越小，讀數越大。', 'The left side is fixed, so F varies as 1/sin θ: a smaller sine means a larger reading.'),
        L('sin 90° = 1、sin 60° ≈ 0.87（甲、丙相同）、sin 45° ≈ 0.71、sin 30° = 0.5。故乙＜甲＝丙＜丁＜戊，選 <b>E</b>。', 'sin 90° = 1, sin 60° ≈ 0.87 (I and III), sin 45° ≈ 0.71, sin 30° = 0.5. So II < I = III < IV < V: <b>E</b>.')]
    }]
  };

  const picked = {}, checked = {};
  const lang = () => (window.tr ? tr('zh', 'en') : 'zh');
  const t = o => o[lang()];

  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = q.ans.length > 1;
    let h = `<article class="exq" data-id="${q.id}"><div class="exq-tag">${t(q.tag)}</div>`;
    if (q.stem) h += `<p class="exq-stem">${t(q.stem)}</p>`;
    if (q.figure) h += q.figure();
    h += `<p>${t(q.q)}</p>`;
    if (q.opts.length) {
      h += `<div class="exq-opts${q.grid ? ' exq-grid' : ''}">` + q.opts.map((o, i) => {
        const L_ = LETTERS[i];
        let cls = sel.has(L_) ? 'sel' : '';
        if (done && q.ans.includes(L_)) cls += ' right';
        else if (done && sel.has(L_)) cls += ' wrong';
        return `<button type="button" class="${cls}" data-opt="${L_}" aria-pressed="${sel.has(L_)}">(${L_}) ${t(o)}</button>`;
      }).join('') + '</div>';
      h += `<button type="button" class="exq-check">${tr(multi ? '對答案（可複選）' : '對答案', multi ? 'Check (multiple)' : 'Check')}</button>`;
      let msg = '';
      if (done) {
        const ok = [...sel].sort().join('') === q.ans;
        msg = (ok ? tr('答對了！', 'Correct! ') : tr('正確答案：', 'Answer: ')) + (ok ? '' : q.ans.split('').join('、'));
      }
      h += `<span class="exq-result" role="status">${msg}</span>`;
    }
    h += `<details><summary>${tr('提示', 'Hint')}</summary><p>${t(q.hint)}</p></details>`;
    h += `<details class="exq-sol"><summary>${tr('看解析', 'Show solution')}</summary>`;
    if (q.answer) h += `<p><b>${t(q.answer)}</b></p>`;
    if (q.solFigure) h += q.solFigure();
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol><p class="exq-hint">${t(q.own ? OWN : OFFICIAL)}</p></details></article>`;
    return h;
  }

  const find = id => Object.values(DATA).flat().find(q => q.id === id);
  function render() {
    Object.entries(DATA).forEach(([tab, list]) => {
      const host = document.getElementById('exam-' + tab);
      if (!host) return;
      const open = [...host.querySelectorAll('details')].map(d => d.open);
      host.innerHTML = `<h3>${tr('歷屆試題解析｜臺中一中科學班', 'Past exams · Taichung First Senior High science class')}</h3><p class="exq-hint">${tr('先選答案按「對答案」，再展開解析。', 'Choose, press Check, then open the solution.')}</p>` + list.map(card).join('');
      host.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    });
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.exq button');
    if (!btn) return;
    const id = btn.closest('.exq').dataset.id, q = find(id);
    if (!q) return;
    const sel = picked[id];
    if (btn.dataset.opt) {
      const o = btn.dataset.opt;
      if (q.ans.length === 1) { sel.clear(); sel.add(o); } else if (sel.has(o)) sel.delete(o); else sel.add(o);
      checked[id] = false;
    } else if (btn.classList.contains('exq-check')) {
      if (!sel.size) return;
      checked[id] = true;
    }
    const art = btn.closest('.exq'), open = [...art.querySelectorAll('details')].map(d => d.open);
    const box = document.createElement('div');
    box.innerHTML = card(q);
    const next = box.firstElementChild;
    next.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    art.replaceWith(next);
  });
  document.addEventListener('langchange', render);
  window.HSP04Exam = {data: DATA, render};
  render();
})();
