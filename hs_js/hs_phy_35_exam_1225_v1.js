/* 物8 熱學：臺中一中科學班考題解析卡。引擎沿用物2。考題附圖照原卷以 SVG 重畫（放在題目正上方）。 */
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

  // 112-7：溫度變化－時間圖
  const heatFig = () => svg(520, 330, 'temperature change against time: flat until 50 min, then rising to 2 °C at 60 min',
    arrow(80, 270, 80, 30) + arrow(80, 270, 480, 270) +
    line(80, 130, 350, 130, M, 2, 'stroke-dasharray="9 8"') + line(350, 130, 350, 270, M, 2, 'stroke-dasharray="9 8"') +
    line(80, 270, 300, 270, C, 6) + line(300, 270, 385, 32, C, 6) +
    text(155, 45, 'ΔT (°C)') + text(470, 310, 't (min)') + text(52, 279, '0') + text(52, 139, '2') +
    text(292, 305, '50') + text(356, 305, '60'));

  // 化113-13：兩個裝水容器
  const tubeFig = () => {
    const u = 'M60 80 V250 Q60 285 97 285 Q134 285 134 250 V195 Q134 170 160 170 H245 Q270 170 270 145 V80';
    const pipe = (d, w, c) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
    const burner = x => `<path d="M${x} 180 Q${x - 14} 204 ${x} 210 Q${x + 14} 204 ${x} 180 Z" fill="${Y}"/>` +
      line(x, 208, x, 226, W, 4) + `<path d="M${x - 34} 262 Q${x - 34} 226 ${x} 226 Q${x + 34} 226 ${x + 34} 262 Z" fill="none" stroke="${W}" stroke-width="3"/>`;
    const names = lang() === 'zh' ? ['甲', '乙', '丙', '丁'] : ['P', 'Q', 'R', 'S'];
    const one = (dx, top, a, b) => `<g transform="translate(${dx} 0)">` +
      pipe(u, 36, W) + (top ? pipe('M42 92 H288', 36, W) : '') + pipe(u, 28, '#2b6f8c') + (top ? pipe('M46 92 H284', 28, '#2b6f8c') : '') +
      line(60, 40, 60, 118, Y, 2) + line(270, 40, 270, 118, Y, 2) + `<circle cx="60" cy="118" r="5" fill="${Y}"/><circle cx="270" cy="118" r="5" fill="${Y}"/>` +
      text(60, 32, a) + text(270, 32, b) + burner(205) + '</g>';
    return svg(700, 300, 'two water containers heated near the right arm: one open U tube and one with a connecting top channel',
      one(10, false, names[0], names[1]) + one(365, true, names[2], names[3]));
  };

  const fr = (a, b) => `<span class="fraction"><span>${a}</span><span>${b}</span></span>`;

  const DATA = {
    tab1: [{
      id: '115-01', tag: L('115 學年度｜物理科第 1 題', '115 · Physics Q1'), ans: 'B',
      q: L('已知某液體 20°C 時，體積為 V m<sup>3</sup>，密度為 a kg/m<sup>3</sup>，假設液體質量固定，隨著溫度下降至 10°C 時，密度也減少至 b kg/m<sup>3</sup>，試求該液體於 10°C 時的體積較 20°C 時增加多少 m<sup>3</sup>？',
        'A liquid has volume V m<sup>3</sup> and density a kg/m<sup>3</sup> at 20°C. Its mass is fixed. Cooling to 10°C lowers the density to b kg/m<sup>3</sup>. By how many m<sup>3</sup> is the volume at 10°C larger than at 20°C?'),
      opts: [same(fr('a−b', 'a') + ' V'), same(fr('a−b', 'b') + ' V'), same(fr('b−a', 'a') + ' V'), same(fr('b−a', 'b') + ' V')],
      hint: L('質量沒變，兩個溫度的「密度 × 體積」會相等。', 'The mass is unchanged, so density × volume is the same at both temperatures.'),
      sol: [
        L('質量固定：aV = bV′，所以 V′ = aV ÷ b。', 'Fixed mass: aV = bV′, so V′ = aV ÷ b.'),
        L('增加量 V′ − V = ' + fr('a − b', 'b') + ' V。分母是後來的密度 b。故選 <b>B</b>。', 'The increase is V′ − V = (a − b)V/b. The denominator is the new density b. Choose <b>B</b>.')]
    }, {
      id: '113-03', tag: L('113 學年度｜物理科第 3 題', '113 · Physics Q3'), ans: 'B', own: true,
      q: L('在奈米時代，溫度計也可奈米化。科學家發現：若將氧化鎵與石墨粉共熱，便可製得直徑 75 奈米、長達 6 微米的「奈米碳管」，管柱內並填有金屬鎵。鎵（Ga，熔點 29.8°C，沸點 2403°C）與許多元素例如汞相似，在液態時體積會隨溫度變化而冷縮熱脹。奈米碳管內鎵的長度會隨溫度增高而呈線性成長。在 310 K 時，高約 1.3 微米，溫度若升高到 710 K 時，高度則成長至 5.3 微米。當水在一大氣壓下沸騰時，上述「奈米溫度計」內鎵的高度會較接近下列哪一個數值？',
        'Thermometers can be nano-sized. Heating gallium oxide with graphite gives carbon nanotubes 75 nm wide and 6 μm long filled with gallium (melting point 29.8°C, boiling point 2403°C). Like mercury, liquid gallium expands on heating, and the column grows linearly with temperature. It is about 1.3 μm at 310 K and 5.3 μm at 710 K. Which is closest to its height when water boils at 1 atm?'),
      opts: [L('0.63 微米', '0.63 μm'), L('1.9 微米', '1.9 μm'), L('2.6 微米', '2.6 μm'), L('3.7 微米', '3.7 μm'), L('5.3 微米', '5.3 μm')],
      hint: L('水沸騰是幾 K？先求每升高 1 K 長高多少。', 'At what temperature in kelvin does water boil? Find the growth per kelvin first.'),
      sol: [
        L('每升高 1 K：(5.3 − 1.3) ÷ (710 − 310) = 0.010 微米。', 'Per kelvin: (5.3 − 1.3) ÷ (710 − 310) = 0.010 μm.'),
        L('水沸騰約 373 K：1.3 + 0.010 × (373 − 310) ≈ 1.93 微米。故選 <b>B</b>。', 'Water boils at about 373 K: 1.3 + 0.010 × 63 ≈ 1.93 μm. Choose <b>B</b>.')]
    }],
    tab2: [{
      id: '113-09', tag: L('113 學年度｜物理科第 9 題', '113 · Physics Q9'), ans: 'A', own: true,
      q: L('希倫二世國王，請金匠用純金打造了一頂純金王冠。王冠完成後，雖然測到重量與國王給純金等重，但國王懷疑金匠在王冠裡加入銀，偷走一部分的黃金。假設國王給金匠 5 公斤的黃金，當我們把此王冠加熱到 150°C，丟入 500 公克、16°C 的水中，熱平衡的過程中熱量沒有散失，最後平衡溫度為 50°C。請幫阿基米德估計金匠到底偷走多少黃金？（已知金的比熱為 0.03 cal/(g·°C)；銀的比熱為 0.05 cal/(g·°C)）',
        'King Hiero II had a goldsmith make a pure gold crown. It weighs the same as the gold supplied, but the king suspects silver was mixed in. The king gave 5 kg of gold. The crown is heated to 150°C and dropped into 500 g of water at 16°C. With no heat lost, the final temperature is 50°C. How much gold was stolen? (Specific heat: gold 0.03, silver 0.05 cal/(g·°C).)'),
      opts: [L('1000 公克', '1000 g'), L('1500 公克', '1500 g'), L('2000 公克', '2000 g'), L('2500 公克', '2500 g'), L('3000 公克', '3000 g')],
      hint: L('先由水吸收的熱量求出整頂王冠的熱容量。', 'Use the heat gained by the water to find the crown’s heat capacity.'),
      sol: [
        L('水吸熱 500 × 1 × (50 − 16) = 17000 cal。', 'Water gains 500 × 1 × (50 − 16) = 17000 cal.'),
        L('王冠降溫 100°C，熱容量 C = 17000 ÷ 100 = 170 cal/°C。', 'The crown cools 100°C, so C = 17000 ÷ 100 = 170 cal/°C.'),
        L('設銀 y 公克：0.03(5000 − y) + 0.05y = 170，得 y = 1000。王冠與原金等重，被偷的金就是 1000 公克。故選 <b>A</b>。', 'With y g of silver: 0.03(5000 − y) + 0.05y = 170, so y = 1000. The weight is unchanged, so 1000 g of gold was stolen. Choose <b>A</b>.')]
    }],
    tab3: [{
      id: '112-07', tag: L('112 學年度｜物理科第 7 題', '112 · Physics Q7'), ans: 'E', figure: heatFig,
      q: L('塑膠筒內裝有總質量 10 kg 的冰、水混合物，在時間 t＝0 時，筒內水的質量為 M kg。此時某生開始以溫度計和碼錶紀錄筒內溫度變化 ΔT 與經過時間 t 之關係，所得數據繪製如圖。過程中此系統每單位時間從其環境吸收的熱量為定值，且假設塑膠筒與溫度計不參與熱交換，已知水的比熱為 1.0 cal/g°C，冰的熔化熱為 80 cal/g，求 M 值約為若干公斤？',
        'A plastic bucket holds 10 kg of ice and water; at t = 0 the water mass is M kg. A student records the temperature change ΔT against time t (figure). The system absorbs heat from its surroundings at a constant rate; the bucket and thermometer exchange no heat. Water: 1.0 cal/g°C; heat of fusion of ice: 80 cal/g. About what is M in kg?'),
      opts: [same('1.25'), same('3.75'), same('5.25'), same('6.50'), same('8.75')],
      hint: L('先看斜線段：此時 10 kg 全部是水。', 'Start with the sloped part, when all 10 kg is water.'),
      sol: [
        L('50 到 60 分鐘，10 kg 的水升 2°C：吸熱 10 × 1 × 2 = 20 kcal，所以每分鐘 2 kcal。', 'From 50 to 60 min, 10 kg of water warms 2°C: 20 kcal, so 2 kcal per minute.'),
        L('前 50 分鐘吸熱 100 kcal，全部用來融冰：冰 = 100 ÷ 80 = 1.25 kg。', 'The first 50 min supply 100 kcal, all melting ice: 100 ÷ 80 = 1.25 kg.'),
        L('M = 10 − 1.25 = 8.75。故選 <b>E</b>。', 'M = 10 − 1.25 = 8.75. Choose <b>E</b>.')]
    }],
    tab4: [{
      id: '113-04', tag: L('113 學年度｜物理科第 4 題', '113 · Physics Q4'), ans: 'A', own: true,
      q: L('進行焦耳實驗時，使兩個質量各為 0.42 kg 的重錘落下 1.0 m，以帶動葉片旋轉，攪動容器內 2.0 L 的水。已知水的比熱為 4.2 kJ/(kg·K)，水所散失的熱量可忽略，重力加速度 g＝10 m/s<sup>2</sup>，則攪動後水溫上升約為何？',
        'In a Joule experiment two 0.42 kg weights each fall 1.0 m, turning paddles that stir 2.0 L of water. Water: 4.2 kJ/(kg·K). Ignore heat losses; g = 10 m/s<sup>2</sup>. About how much does the water warm?'),
      opts: [same('0.0010 K'), same('0.010 K'), same('0.10 K'), same('1.0 K'), same('10 K')],
      hint: L('重錘有兩個；比熱的單位是 kJ。', 'There are two weights, and the specific heat is in kJ.'),
      sol: [
        L('重力位能減少 2 × 0.42 × 10 × 1.0 = 8.4 J。', 'Potential energy lost: 2 × 0.42 × 10 × 1.0 = 8.4 J.'),
        L('2.0 L 的水是 2.0 kg：ΔT = 8.4 ÷ (2.0 × 4200) = 0.0010 K。故選 <b>A</b>。', '2.0 L of water is 2.0 kg: ΔT = 8.4 ÷ (2.0 × 4200) = 0.0010 K. Choose <b>A</b>.')]
    }, {
      id: '114-08', tag: L('114 學年度｜物理科第 8 題', '114 · Physics Q8'), ans: 'C',
      q: L('有一瀑布高 420 公尺，假設水由瀑布頂端落至底端時，有 80% 的動能轉為熱能，且 1 cal＝4.2 J，則瀑布頂端與底端的水溫約差幾度？（重力加速度為 10 m/s<sup>2</sup>）',
        'A waterfall is 420 m high. Suppose 80% of the kinetic energy of the falling water becomes heat, and 1 cal = 4.2 J. About how much do the water temperatures at the top and bottom differ? (g = 10 m/s<sup>2</sup>)'),
      opts: [same('0.06 °C'), same('0.19 °C'), same('0.80 °C'), same('3.3 °C'), same('7.8 °C')],
      hint: L('落下的就是要升溫的水，質量可以消掉。', 'The falling water is the water that warms, so mass cancels.'),
      sol: [
        L('0.8 × mgh = mcΔT，c = 4200 J/(kg·K)。', '0.8 × mgh = mcΔT, with c = 4200 J/(kg·K).'),
        L('ΔT = 0.8 × 10 × 420 ÷ 4200 = 0.80 °C。故選 <b>C</b>。', 'ΔT = 0.8 × 10 × 420 ÷ 4200 = 0.80 °C. Choose <b>C</b>.')]
    }],
    tab5: [{
      id: '113-15', tag: L('113 學年度｜物理科第 15 題（多選）', '113 · Physics Q15 (multiple)'), ans: 'BCD', own: true,
      q: L('若有一個小冰塊，將其丟入裝水容器再放入冷凍庫，可以結成一塊大冰塊。但下雪時，當我們把鬆散的小雪花抓起來後，用力擠一擠、壓一壓後就有機會可以作出大雪球或雪人。請問下列何者敘述最適當？',
        'A small ice cube dropped in water and frozen becomes part of a larger block. When it snows, squeezing loose flakes can make a big snowball or snowman. Which statements are appropriate?'),
      opts: [L('固態的水具有黏性，故可以用力擠壓後會黏在一起', 'Solid water is sticky, so it holds together when squeezed hard.'),
        L('在越冷的情況下，越難將雪花做成大雪球', 'The colder it is, the harder it is to make a big snowball.'),
        L('加壓可以使水的熔點溫度變低', 'Pressure lowers the melting point of water.'),
        L('加壓使部分雪花熔化成液態水，接著液態水會把其他的雪花黏在一起', 'Pressure melts some snow into water, which then sticks the other flakes together.'),
        L('加壓是為了讓分子間的距離變小，增加水分子間的萬有引力', 'Squeezing brings molecules closer to increase the gravity between them.')],
      hint: L('本題在原卷的多選題區。逐項判斷每一句本身對不對。', 'This is in the multiple-answer section. Judge each statement on its own.'),
      sol: [
        L('(C) 冰熔成水體積變小，加壓有利於融化，熔點略降。(D) 接觸處融出的水在放手後再結冰，把雪花黏住。', '(C) Ice shrinks on melting, so pressure lowers the melting point. (D) Water formed at contacts refreezes on release and binds the flakes.'),
        L('(B) 越冷離熔點越遠，捏的壓力和手溫不足以融出水。', '(B) The colder the snow, the further from melting, so squeezing cannot produce water.'),
        L('(A) 冰本身不黏。(E) 分子間作用力主要是電磁力，萬有引力小到可忽略。故選 <b>B、C、D</b>。', '(A) Ice itself is not sticky. (E) Molecular forces are electromagnetic; gravity is negligible. Choose <b>B, C and D</b>.')]
    }, {
      id: 'c113-13', tag: L('113 學年度｜化學科第 13 題', '113 · Chemistry Q13'), ans: 'E', own: true, figure: tubeFig,
      q: L('如圖所示，兩容器中裝有等量的水，若以同一熱源加熱相同的時間後，請問下列四處的溫度大小順序為何？',
        'The two containers hold equal amounts of water and are heated by the same source for the same time. Order the temperatures.'),
      opts: [L('乙＞甲＞丙', 'Q > P > R'), L('丁＞丙＞乙', 'S > R > Q'), L('乙＞甲＞丙', 'Q > P > R'), L('丁＞甲＞丙', 'S > P > R'), L('乙＞丙＞甲', 'Q > R > P')],
      hint: L('哪一個容器的水可以繞一圈回來？熱水會停在哪裡？', 'In which container can water travel around a loop? Where does hot water collect?'),
      sol: [
        L('左邊容器上方不通：熱水停在右臂上方（乙很熱），甲只能靠傳導，幾乎沒升溫。', 'Left: no top path, so hot water stays in the right arm (Q is very hot) and P warms only by conduction.'),
        L('右邊容器接成迴路：熱水經上方流到另一側，丙靠對流升溫。所以乙＞丙＞甲。故選 <b>E</b>。', 'Right: the loop carries hot water across, so R warms by convection. Hence Q > R > P. Choose <b>E</b>.'),
        L('原卷的 (A) 與 (C) 兩個選項印得一樣，這裡照原卷呈現。', 'Options (A) and (C) are identical in the original paper; they are shown as printed.')]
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
  window.HSP35Exam = {data: DATA, render};
  render();
})();
