/* 物12 電磁感應、電動機與發電機：臺中一中科學班考題解析卡（原題、五選項含多選），寫法同物11。
   考題圖依原圖重畫，靜態、不放電子、不畫出答案。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own and awaits the teacher\'s check.');
  const tag = (y, n, multi) => L(`${y} 學年度｜物理科第 ${n} 題${multi ? '（多選）' : '（單選）'}`, `${y} academic year · Physics Q${n} (${multi ? 'multiple answers' : 'single answer'})`);
  const en = () => lang() === 'en';

  /* ── 靜態示意圖零件 ── */
  const tx = (x, y, s, col, size) => `<text x="${x}" y="${y}" text-anchor="middle" style="fill:${col || '#f6f3ea'};font-size:${size || 24}px">${s}</text>`;
  const pl = (pts, w = 3, col = '#f6f3ea') => `<polyline points="${pts}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const oval = (x, y, rx, ry, w = 3, rot = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="none" stroke="#f6f3ea" stroke-width="${w}"/>`;
  const rect = (x, y, w, h, fill = '#102934') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#f6f3ea" stroke-width="3"/>`;
  const head = (x, y, dx, dy, col = '#f6f3ea') => { const n = Math.hypot(dx, dy), ux = dx / n, uy = dy / n; return `<polygon points="${x},${y} ${x - 14 * ux - 7 * uy},${y - 14 * uy + 7 * ux} ${x - 14 * ux + 7 * uy},${y - 14 * uy - 7 * ux}" fill="${col}"/>`; };
  const svg = (vb, label, inner) => `<svg viewBox="${vb}" role="img" aria-label="${label}">${inner}</svg>`;

  /* 111-9/10：斜面上三個串聯線圈，玩具車前方固定磁鐵 */
  const track = () => {
    const Y = x => 56 + (x - 30) * 0.22;
    let s = pl(`30,${Y(30)} 610,${Y(610)}`, 6);
    s += `<g transform="rotate(12.4 90 ${Y(90)})">` + rect(52, Y(90) - 40, 46, 26) + `<circle cx="62" cy="${Y(90) - 9}" r="7" fill="#f6f3ea"/><circle cx="90" cy="${Y(90) - 9}" r="7" fill="#f6f3ea"/>` +
      rect(98, Y(90) - 36, 34, 26) + rect(132, Y(90) - 36, 34, 26) + tx(115, Y(90) - 15, 'S', '', 22) + tx(149, Y(90) - 15, 'N', '', 22) + '</g>';
    const xs = [230, 380, 530];
    xs.forEach(x => { [-7, 0, 7].forEach(d => { s += oval(x + d, Y(x + d) - 4, 13, 36, 2.5, 12.4); }); });
    const b = x => Y(x) + 30;
    s += pl(`222,${b(222)} 222,250`) + pl(`238,${b(238)} 238,205 372,235 372,${b(372)}`) + pl(`388,${b(388)} 388,237 522,267 522,${b(522)}`) + pl(`538,${b(538)} 538,285`);
    s += tx(196, 252, en() ? 'X' : '甲') + tx(566, 285, en() ? 'Y' : '乙') + tx(78, 122, en() ? 'Toy car' : '玩具車');
    return svg('0 0 640 300', 'a toy car with a magnet on a ramp passing three coils in series', s);
  };
  /* 111-10：五個電壓－時間圖（依原圖重畫） */
  const waves = () => {
    const DATA_ = [[[.25, 62, 'n'], [.52, 47, 'n'], [.76, 22, 'w']], [[.25, 47, 'n'], [.54, 47, 'n'], [.74, 47, 'n']], [[.24, 22, 'w'], [.54, 47, 'n'], [.74, 62, 'n']],
      [[.26, 62, 'n'], [.44, 47, 'n'], [.72, 22, 'w']], [[.25, 22, 'w'], [.44, 47, 'n'], [.73, 62, 'n']]];
    let s = '';
    DATA_.forEach((pulses, k) => {
      const ox = (k % 2) * 330 + 14, oy = Math.floor(k / 2) * 180 + 90, W = 290;
      s += pl(`${ox},${oy} ${ox + W},${oy}`, 2) + head(ox + W + 6, oy, 1, 0) + pl(`${ox},${oy + 72} ${ox},${oy - 68}`, 2) + head(ox, oy - 74, 0, -1);
      let pts = '';
      for (let i = 0; i <= 580; i++) {
        const q = i / 580;
        let v = 0;
        pulses.forEach(([c, h, type]) => { const u = (q - c) / (type === 'n' ? 0.016 : 0.042); v -= h * u * Math.pow(1 + u * u, -2.5) / 0.2862; });
        pts += `${(ox + q * W).toFixed(1)},${(oy - v).toFixed(1)} `;
      }
      s += pl(pts.trim(), 2.5, '#ffd166');
      s += tx(ox + 40, oy - 58, `(${LETTERS[k]})`, '', 26) + tx(ox + W - 14, oy + 30, en() ? 'time' : '時間', '', 22) + tx(ox + 100, oy - 58, en() ? 'voltage' : '電壓', '', 22);
    });
    return svg('0 0 660 540', 'five voltage–time graphs A to E', s);
  };
  /* 113-10：磁鐵棒在固定線圈左側 */
  const bar = () => {
    let s = rect(60, 112, 250, 36) + oval(60, 130, 8, 18) + oval(310, 130, 8, 18) + oval(420, 130, 46, 110, 5);
    s += pl('120,70 240,70') + head(248, 70, 1, 0) + tx(180, 54, 'v', '', 26);
    return svg('0 0 520 260', 'a bar magnet moving right toward a fixed ring', s);
  };
  /* 114-12：U 形磁鐵、懸掛導線 ab、檢流計與開關 */
  const gal = () => {
    let s = rect(40, 110, 200, 30) + rect(40, 210, 200, 30) + rect(40, 140, 30, 70);
    s += tx(214, 134, 'N') + tx(214, 234, 'S');
    s += pl('150,196 150,30', 2) + pl('232,158 232,30', 2) + pl('150,196 232,158', 11);
    s += tx(130, 196, 'a') + tx(252, 160, 'b');
    s += `<circle cx="450" cy="80" r="42" fill="#102934" stroke="#f6f3ea" stroke-width="3"/>` + tx(450, 92, 'G', '', 32);
    s += pl('232,158 330,80 408,80') + pl('492,80 540,80 540,235 500,235') + pl('150,196 210,270 390,270 390,235 420,235');
    s += `<circle cx="420" cy="235" r="6" fill="#f6f3ea"/><circle cx="500" cy="235" r="6" fill="#f6f3ea"/>` + pl('420,235 484,208', 4) + tx(460, 262, 'S', '', 22);
    return svg('0 0 570 290', 'a wire ab hanging in a horseshoe magnet, joined to a galvanometer and a switch', s);
  };
  /* 114-13：磁極間的線圈 ABCD，逆時針轉動 */
  const loop = () => {
    let s = `<polygon points="30,130 120,40 170,40 170,100 80,190 30,190" fill="#8a4a44" stroke="#f6f3ea" stroke-width="3"/>` + tx(105, 100, 'N', '', 32);
    s += `<polygon points="430,130 520,40 570,40 570,100 480,190 430,190" fill="#35578a" stroke="#f6f3ea" stroke-width="3"/>` + tx(512, 100, 'S', '', 32);
    s += pl('245,230 270,170 205,170 305,70 405,70 305,170 295,170 270,230', 5);
    s += tx(188, 172, 'A') + tx(296, 60, 'B') + tx(424, 68, 'C') + tx(328, 190, 'D');
    s += `<path d="M350,44 C340,10 290,10 276,44" fill="none" stroke="#ffd166" stroke-width="4"/>` + head(273, 54, -0.3, 1, '#ffd166') + tx(313, 14, en() ? 'rotation' : '轉動方向', '#ffd166', 22);
    return svg('0 -22 600 272', 'loop ABCD between an N pole on the left and an S pole on the right, turning counterclockwise', s);
  };
  /* 115-11：傾斜的ㄇ字金屬架與金屬棒，磁場鉛直向上 */
  const rails = () => {
    let s = pl('90,240 330,90 480,90 240,240', 4) + pl('180,184 330,184', 10);
    s += pl('90,240 300,240', 2, '#a3b8b0') + tx(150, 232, 'θ', '', 26);
    [60, 540].forEach(x => { s += pl(`${x},170 ${x},50`, 3, '#7dd4c4') + head(x, 40, 0, -1, '#7dd4c4'); });
    s += tx(30, 100, 'B', '#7dd4c4', 28) + tx(570, 100, 'B', '#7dd4c4', 28) + pl('262,166 298,144', 3, '#ffd166') + head(306, 139, 36, -22, '#ffd166') + tx(248, 150, 'v₀', '#ffd166', 24);
    return svg('0 0 600 260', 'a metal bar pushed up a smooth tilted U-shaped frame in an upward magnetic field', s);
  };

  const STEM = L('斜面上有三個相同的線圈，相鄰兩線圈的距離相同，並以導線將三個線圈串聯起來，如圖所示。<u>小明</u>將一磁鐵固定在玩具車前方，自斜面頂端靜止釋放，玩具車沿斜面滑行至斜面底端。',
    'Three identical coils sit at equal spacing on a ramp and are wired in series, as shown. A magnet is fixed to the front of a toy car, which is released from rest at the top and runs to the bottom.');

  const DATA = {
    tab2: [{
      id: '113-10', tag: tag(113, 10, false), ans: 'C', own: true,
      q: L('如圖所示，有一個固定不動的金屬製線圈迴路，將一磁鐵棒從線圈的左邊一段距離開始向右等速移動，並穿過線圈。下列敘述何者正確？',
        'A metal loop is fixed. A bar magnet starts some way to its left, moves right at constant speed and passes through it. Which statement is correct?'),
      figure: bar,
      opts: [L('迴路產生的應電流，隨著時間增加而持續增大', 'The induced current keeps growing with time'),
        L('從磁鐵棒右端到線圈中心，到磁鐵棒中心到線圈中心的這段時間，應電流大小持續增加', 'From the right end reaching the loop\'s centre until the magnet\'s middle gets there, the current keeps growing'),
        L('從磁鐵棒中心到線圈中心，到磁鐵棒左端到線圈中心的這段時間，應電流大小持續增加', 'From the magnet\'s middle reaching the centre until its left end gets there, the current keeps growing'),
        L('磁鐵棒向右運動時，若線圈迴路對磁鐵棒施磁力，方向一定向右', 'While the magnet moves right, any magnetic force on it from the loop points right'),
        L('題目沒有說明磁鐵棒的 N 極及 S 極在哪一端，所以無法判斷', 'Nothing can be decided because the poles are not given')],
      hint: L('電流大小看磁通量變化多快；磁鐵中心對準線圈時變化率是多少？', 'The current follows how fast the flux changes. What is that rate when the magnet is centred?'),
      sol: [
        L('磁鐵中心對準線圈時磁通量最大，變化率是 0，應電流也是 0。電流有增有減，(A) 錯。', 'With the magnet centred the flux peaks and its rate of change is zero, so no current. The current rises and falls: (A) false.'),
        L('磁極通過線圈附近時磁通量變化最快。右端通過後走向中心，電流減小到 0，(B) 錯。', 'The flux changes fastest as a pole passes. After the right end passes, the current falls to zero: (B) false.'),
        L('中心通過後走向左端磁極，電流大小由 0 增加，(C) 對。', 'After the middle passes, the current grows from zero as the left pole arrives: (C) true.'),
        L('冷次定律：磁力反抗相對運動，向右走的磁鐵受力向左，和哪一端是 N 極無關。(D)、(E) 錯。', 'By Lenz\'s law the force opposes the motion, so it points left whichever end is N: (D) and (E) false.'),
        L('答案 (C)。這裡把磁極當作位在磁鐵棒兩端。', 'Answer (C). The poles are taken to sit at the ends of the bar.')]
    }, {
      id: '114-12', tag: tag(114, 12, true), ans: 'BCD',
      q: L('如圖所示，在磁鐵中懸掛一根導線 ab，導線兩端連接檢流計及開關。下列敘述哪些正確？', 'A wire ab hangs between the poles of a magnet, joined to a galvanometer and a switch. Which statements are correct?'),
      figure: gal,
      opts: [L('此裝置可研究通有電流的導線在磁場中受力的狀況', 'It can be used to study the force on a current-carrying wire'),
        L('此裝置可研究電磁感應現象', 'It can be used to study electromagnetic induction'),
        L('開關閉合，使 ab 上下運動（與 ab 方向垂直），檢流計指針不偏轉', 'Switch closed, moving ab up and down (at right angles to ab) gives no deflection'),
        L('開關閉合，使 ab 左右運動（與 ab 方向垂直），檢流計指針會偏轉', 'Switch closed, moving ab left and right (at right angles to ab) deflects the needle'),
        L('當檢流計會偏轉時，ab 移動方向不影響檢流計指針偏轉方向', 'When it does deflect, the direction of motion does not affect the direction of deflection')],
      hint: L('電路裡有沒有電源？磁場指向哪裡？', 'Is there a power source? Which way does the field point?'),
      sol: [
        L('電路裡只有檢流計和開關，沒有電源，不能主動通電研究受力：(A) 錯。移動導線看指針，研究的是電磁感應：(B) 對。', 'There is no power source, so it cannot test the force on a live wire: (A) false. Moving the wire and watching the needle tests induction: (B) true.'),
        L('磁場由上方 N 極指向下方 S 極。ab 上下運動時和磁場平行，沒有切割磁力線：(C) 對。', 'The field runs down from N to S. Moving ab up and down is along the field and cuts no lines: (C) true.'),
        L('左右運動會切割磁力線，有感應電流：(D) 對。', 'Moving it sideways cuts field lines and induces a current: (D) true.'),
        L('往左和往右的感應電流方向相反，指針偏轉方向也相反：(E) 錯。答案 (B)(C)(D)。', 'Moving left and moving right give opposite currents and opposite deflections: (E) false. Answer (B)(C)(D).')]
    }],
    tab3: [{
      id: '111-09', tag: tag(111, 9, false), ans: 'B', stem: STEM, figure: track,
      q: L('當附有磁鐵的玩具車從進入線圈到離開線圈的過程中，下列關於玩具車的敘述何者正確？', 'As the car with the magnet goes from entering a coil to leaving it, which statement about the car is correct?'),
      opts: [L('速率變快，為等加速度運動', 'It speeds up with constant acceleration'), L('速率變快，為變加速度運動', 'It speeds up with changing acceleration'),
        L('速率變慢，為等加速度運動', 'It slows down with constant acceleration'), L('速率變慢，為變加速度運動', 'It slows down with changing acceleration'),
        L('因為未知玩具車質量與斜面的傾斜角度，而無法判斷加速或減速', 'Without the mass and the angle we cannot tell whether it speeds up or slows down')],
      hint: L('除了重力分力，線圈還可能給磁鐵什麼力？這個力固定嗎？', 'Besides gravity along the ramp, what force can a coil put on the magnet, and is it constant?'),
      sol: [
        L('車沿斜面下滑，重力分力使它加速。', 'Gravity along the ramp speeds the car up.'),
        L('依冷次定律，有感應電流時線圈反抗磁鐵的運動，阻力隨位置和速率改變，所以加速度不固定。', 'By Lenz\'s law a coil carrying induced current resists the magnet, with a force that varies with position and speed, so the acceleration changes.'),
        L('阻力比重力分力小，車仍越來越快。答案 (B)。', 'The drag is smaller than gravity\'s pull along the ramp, so the car still speeds up. Answer (B).')],
      note: L('圖中甲、乙兩端沒有接起來，嚴格說沒有感應電流、也沒有阻力，那樣會是等加速度。本題要當作線圈構成迴路來作答。', 'In the figure the two ends are not joined, so strictly no current flows and nothing resists the car, which would give constant acceleration. Answer the question as if the coils formed a closed circuit.')
    }, {
      id: '111-10', tag: tag(111, 10, false), ans: 'C', stem: STEM, figure: () => track() + waves(),
      q: L('玩具車靜止釋放開始計時，測量甲乙兩端的電壓對時間的關係，下列何者為最可能的關係圖？', 'Timing from the release, the voltage between X and Y is recorded. Which graph is most likely?'),
      opts: [L('圖 (A)', 'Graph (A)'), L('圖 (B)', 'Graph (B)'), L('圖 (C)', 'Graph (C)'), L('圖 (D)', 'Graph (D)'), L('圖 (E)', 'Graph (E)')],
      hint: L('車越來越快：波峰高度、寬度、時間間隔各怎麼變？', 'The car gets faster: what happens to peak height, width and spacing?'),
      sol: [
        L('每通過一個線圈，磁通量先增後減，電壓一正一負。', 'At each coil the flux rises then falls, giving a positive and a negative swing.'),
        L('車越來越快，後面的波峰越高、越窄。(A)、(B)、(D) 不符。', 'The car speeds up, so later pulses are taller and narrower. That rules out (A), (B) and (D).'),
        L('線圈間距相同，車越快，走一段所花的時間越短，脈衝間隔應越來越小。(E) 的間隔變大，不符。', 'The coils are equally spaced, so the faster car takes less time per gap: the pulses should crowd together. (E) spreads them out.'),
        L('答案 (C)。', 'Answer (C).')]
    }],
    tab4: [{
      id: '115-11', tag: tag(115, 11, true), ans: 'CE', figure: rails,
      q: L('有一個ㄇ字完全光滑的金屬架與地面有一不為 0° 的夾角，空間有一向上的磁場。將一金屬棒置於金屬架上，以某初速沿著金屬架向上滑動。運動過程中，下列敘述哪些正確？（金屬架非常長，棒不會拋出及離開金屬架）',
        'A perfectly smooth U-shaped metal frame is tilted at a non-zero angle in an upward magnetic field. A metal bar on it is sent up the frame with some initial speed. Which statements are correct? (The frame is very long; the bar never leaves it.)'),
      opts: [L('會一直減速直到靜止', 'It slows all the way to rest'), L('會先減速後加速', 'It first slows, then speeds up'), L('金屬棒速度最小時，加速度不為 0', 'When its speed is least, its acceleration is not zero'),
        L('金屬棒在磁場中受到的磁力最大時，其加速度也最大', 'When the magnetic force is greatest, the acceleration is greatest too'), L('金屬棒速度越快時，其所受磁力也越大', 'The faster the bar, the greater the magnetic force on it')],
      hint: L('分上滑、最高點、下滑三段，各畫一次受力。', 'Draw the forces separately for going up, the top and coming down.'),
      sol: [
        L('感應電壓、電流都和速率成正比，所以磁力也和速率成正比：(E) 對。', 'The emf and current are proportional to speed, and so is the magnetic force: (E) true.'),
        L('上滑時重力分力和磁力都拖住它，減速到靜止。此時磁力為 0，只剩重力分力，加速度 g sinθ 不是 0：(C) 對。', 'Going up, gravity and the magnetic force both hold it back until it stops. There the magnetic force is zero but gravity remains, a = g sin θ: (C) true.'),
        L('停住後往下滑並加速，越快磁力越大、加速度越小，趨近終端速度。所以它不是停在那裡：(A) 錯。', 'It then slides down, speeding up with ever smaller acceleration toward a terminal speed, so it does not stay at rest: (A) false.'),
        L('下滑末段磁力可以很大而加速度接近 0，所以磁力最大不保證加速度最大（要看初速）：(D) 錯。', 'Late in the descent the force can be large while the acceleration is nearly zero, so the largest force need not mean the largest acceleration (it depends on the initial speed): (D) false.')],
      note: L('官方公布答案是 (C)(E)。不過停住之後它一定會往回加速，(B)「先減速後加速」描述的運動確實發生，本站認為 (B) 也合理；考試紀錄以官方答案為準。磁場鉛直向上時，磁力算式多一個 cos²θ，不影響以上判斷。',
        'The official key is (C)(E). Yet after stopping, the bar must speed up back down, so (B) does describe what happens and we think it is defensible too; the official key stands for the exam. With a vertical field the force formula gains a cos²θ factor, which changes none of these judgements.')
    }],
    tab5: [{
      id: '114-13', tag: tag(114, 13, true), ans: 'BCDE', figure: loop,
      q: L('關於電動機（馬達）和發電機的敘述，下列哪些<b>錯誤</b>？', 'Which of these statements about motors and generators are <b>wrong</b>?'),
      opts: [L('電動機將電能轉換為力學能，發電機反之', 'A motor turns electrical energy into mechanical energy; a generator does the reverse'),
        L('直流電動機的電樞轉動方向每半圈會變化一次', 'The armature of a DC motor changes its direction of rotation every half turn'),
        L('交流發電機具有半圓形的集電環（換向器）', 'An AC generator has split half-rings (a commutator)'),
        L('交流發電機所輸出的電流大小固定，方向則會作週期性變化', 'An AC generator gives a current of fixed size whose direction changes periodically'),
        L('當交流發電機的線圈面逆時針轉至右圖時，電流的方向為 ABCD', 'When the coil of an AC generator, turning counterclockwise, reaches the position shown, the current runs ABCD')],
      hint: L('題目要選「錯的」。(E) 先找出 AB 邊往哪裡動。', 'Pick the wrong ones. For (E), first find which way side AB is moving.'),
      sol: [
        L('(A) 敘述正確，不能選。', '(A) is a true statement, so do not pick it.'),
        L('(B) 換向器每半圈讓<b>電流</b>反向，轉動方向保持不變。敘述錯，要選。', '(B) The commutator reverses the <b>current</b> every half turn so the rotation stays the same way. Wrong, pick it.'),
        L('(C) 交流發電機用兩個完整的滑環；(D) 交流電的大小和方向都會變。兩個都錯，要選。', '(C) An AC generator uses two full slip rings. (D) Alternating current changes in size as well as direction. Both wrong.'),
        L('(E) 逆時針轉，左側的 AB 邊向下移動，磁場由左向右，AB 中的電流朝向你，即由 B 到 A，整圈是 DCBA。敘述錯，要選。', '(E) Turning counterclockwise, side AB moves down in a field pointing right, so its current comes toward you, from B to A: the loop current is DCBA. Wrong, pick it.'),
        L('答案 (B)(C)(D)(E)。', 'Answer (B)(C)(D)(E).')]
    }]
  };

  const picked = {}, checked = {};
  const lang = () => (window.tr ? tr('zh', 'en') : 'zh');
  const t = o => o[lang()];
  const esc = s => s;

  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = q.ans.length > 1;
    let h = `<article class="exq" data-id="${q.id}"><div class="exq-tag">${t(q.tag)}</div>`;
    if (q.stem) h += `<p class="exq-stem">${t(q.stem)}</p>`;
    h += `<p>${esc(t(q.q))}</p>`;
    if (q.table) {
      h += '<div class="cmp-wrap"><table class="cmp">' + q.table[lang()].map((r, i) =>
        '<tr>' + r.map(c => i ? `<td>${c}</td>` : `<th>${c}</th>`).join('') + '</tr>').join('') + '</table></div>';
    }
    if (q.figure) h += q.figure();
    if (q.opts.length) {
      h += '<div class="exq-opts">' + q.opts.map((o, i) => {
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
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol>${q.note ? `<p><b>${tr('本站提醒', 'Our note')}</b>：${t(q.note)}</p>` : ''}<p class="exq-hint">${t(q.own ? OWN : OFFICIAL)}</p></details></article>`;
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
  window.HSP27Exam = {data: DATA, render};
  render();
})();
