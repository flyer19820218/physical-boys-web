/* 物11 直流電路與電功率：臺中一中科學班考題解析卡（原題、五選項含多選），寫法同化12。
   考題電路圖用考卷標準符號、靜態、不放電子。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own and awaits the teacher\'s check.');
  const tag = (y, n, multi) => L(`${y} 學年度｜物理科第 ${n} 題${multi ? '（多選）' : '（單選）'}`, `${y} academic year · Physics Q${n} (${multi ? 'multiple answers' : 'single answer'})`);
  const en = () => lang() === 'en';

  /* ── 靜態電路圖零件 ── */
  const tx = (x, y, s, col, size) => `<text x="${x}" y="${y}" style="${col ? 'fill:' + col + ';' : ''}${size ? 'font-size:' + size + 'px' : ''}">${s}</text>`;
  const pl = (pts, w = 3) => `<polyline points="${pts}" fill="none" stroke="#f6f3ea" stroke-width="${w}" stroke-linejoin="round"/>`;
  const gap = (x, y, w, h) => `<rect x="${x - w / 2}" y="${y - h / 2}" width="${w}" height="${h}" fill="#102934"/>`;
  const node = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#f6f3ea"/>`;
  const res = (x, y) => gap(x, y, 70, 14) + pl(`${x - 35},${y} ${x - 27},${y - 11} ${x - 16},${y + 11} ${x - 5},${y - 11} ${x + 6},${y + 11} ${x + 17},${y - 11} ${x + 27},${y + 11} ${x + 35},${y}`);
  /* 電池：長線＝正極。plusLeft 決定正極在哪一邊 */
  const cell = (x, y, plusLeft) => {
    const P = plusLeft ? x - 7 : x + 7, N = plusLeft ? x + 7 : x - 7;
    return gap(x, y, 14, 46) + pl(`${P},${y - 22} ${P},${y + 22}`) + pl(`${N},${y - 11} ${N},${y + 11}`, 7);
  };
  const round = (x, y, s, r = 26) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#102934" stroke="#f6f3ea" stroke-width="3"/>` + tx(x, y + 9, s);
  const svg = (vb, label, inner) => `<svg viewBox="${vb}" role="img" aria-label="${label}">${inner}</svg>`;

  /* 115-7：四種電表接法（依原圖重畫） */
  const meters = () => {
    const one = (ox, oy, type, topIsCell, name) => {
      const L_ = ox + 30, R = ox + 290, top = oy + 140, bot = oy + 215, mid = ox + 160;
      let s = pl(`${L_},${top} ${R},${top} ${R},${bot} ${L_},${bot} ${L_},${top}`);
      s += pl(`${L_ + 30},${top} ${L_ + 30},${oy + 55} ${mid - 27},${oy + 55}`) + pl(`${mid + 27},${oy + 55} ${R - 30},${oy + 55} ${R - 30},${top}`);
      s += node(L_ + 30, top) + node(R - 30, top) + round(mid, oy + 55, type);
      s += tx(mid - 45, oy + 38, '−', '#4dd2ff', 30) + tx(mid + 45, oy + 38, '+', '#ff8040', 30);
      s += topIsCell ? cell(mid, top, false) + res(mid, bot) : res(mid, top) + cell(mid, bot, true);
      return s + tx(mid, oy + 262, name);
    };
    const n = en() ? ['Set-up 1', 'Set-up 2', 'Set-up 3', 'Set-up 4'] : ['接法一', '接法二', '接法三', '接法四'];
    return svg('0 0 660 560', 'four meter hook-ups', one(0, 0, 'V', false, n[0]) + one(330, 0, 'V', true, n[1]) + one(0, 280, 'A', false, n[2]) + one(330, 280, 'A', true, n[3]));
  };
  /* 115-12：甲與（乙＋丙）並聯 */
  const slots = () => {
    const box = (x, y, s) => `<rect x="${x - 55}" y="${y - 28}" width="110" height="56" fill="#102934" stroke="#f6f3ea" stroke-width="3"/>` + tx(x, y + 9, s);
    const n = en() ? ['P', 'Q', 'R'] : ['甲', '乙', '丙'];
    return svg('0 0 520 200', 'three resistor slots',
      pl('20,100 70,100') + pl('450,100 500,100') + pl('70,45 450,45 450,155 70,155 70,45') +
      box(260, 45, n[0]) + box(170, 155, n[1]) + box(350, 155, n[2]));
  };
  /* 112-2：電池、開關、安培計、燈泡串聯，節點 a b c d */
  const series = () => {
    let s = pl('80,230 80,190') + pl('80,130 80,45 520,45 520,230 80,230');
    s += gap(80, 160, 20, 54) + pl('80,190 45,140') + node(80, 190) + node(80, 130);
    s += cell(300, 230, true) + round(210, 45, 'A');
    s += round(420, 45, '') + pl('404,29 436,61') + pl('436,29 404,61');
    s += node(80, 45) + node(80, 230) + node(315, 45) + node(520, 45);
    s += tx(55, 40, 'b') + tx(315, 28, 'c') + tx(545, 40, 'd') + tx(55, 252, 'a');
    s += tx(420, 100, en() ? 'Lamp' : '燈泡') + tx(300, 285, en() ? 'Cell' : '電池');
    return svg('0 0 600 300', 'series circuit with points a, b, c, d', s);
  };
  /* 114-11：兩燈泡並聯 */
  const bulbs = () => {
    const lamp = (x, s) => round(x, 150, '') + pl(`${x - 18},132 ${x + 18},168`) + pl(`${x + 18},132 ${x - 18},168`) + tx(x + 48, 158, s);
    const n = en() ? ['P', 'Q'] : ['甲', '乙'];
    let s = pl('90,50 180,50') + pl('240,50 480,50 480,250 90,250 90,50') + pl('330,50 330,250');
    s += node(180, 50) + node(240, 50) + pl('180,50 232,24') + tx(245, 32, 'S');
    /* 直立的電池：長線＝正極在上 */
    s += gap(90, 150, 50, 16) + pl('68,143 112,143') + pl('79,158 101,158', 7);
    s += node(330, 50) + node(330, 250) + lamp(330, n[0]) + lamp(480, n[1]);
    return svg('0 0 560 290', 'two lamps in parallel with a switch', s);
  };
  /* 112-1：電熨斗電路與五種連接狀況 */
  const iron = () => {
    const P = {1: [0, -1], 2: [1, 0], 3: [0, 1], 4: [-1, 0]};
    const dial = (cx, cy, R, joins) => {
      let s = `<circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#f6f3ea" stroke-width="3"/>`;
      const at = k => [cx + P[k][0] * R * 0.64, cy + P[k][1] * R * 0.64];
      const cross = joins.length > 1;
      joins.forEach(([a, b]) => {
        /* 兩條線交叉但不相接：直線那條畫跳線圓弧 */
        if (cross && a === 1) s += `<path d="M${cx},${at(a)[1]} L${cx},${cy - 12} A12,12 0 0 1 ${cx},${cy + 12} L${cx},${at(b)[1]}" fill="none" stroke="#f6f3ea" stroke-width="3"/>`;
        else s += pl(`${at(a)[0]},${at(a)[1]} ${at(b)[0]},${at(b)[1]}`);
      });
      for (const k of [1, 2, 3, 4]) { const [x, y] = at(k); s += node(x, y) + tx(x + (k === 2 || k === 4 ? 0 : 17), y + (k === 2 || k === 4 ? -10 : 7), k, null, 22); }
      return s;
    };
    /* 主電路：端子 1 上、2 右、3 下、4 左 */
    let s = pl('180,30 480,30') + res(255, 30) + res(405, 30) + pl('330,30 330,76') + pl('180,30 180,140 266,140') + pl('480,30 480,140 394,140');
    s += pl('394,140 420,140 420,206 540,206') + pl('330,204 330,240 540,240') + node(540, 206) + node(540, 240) + tx(590, 232, '110 V');
    s += node(330, 30) + dial(330, 140, 100, []);
    const sets = [['(A)', [[1, 3], [4, 2]]], ['(B)', [[1, 3]]], ['(C)', [[4, 2]]], ['(D)', [[1, 2]]], ['(E)', [[4, 3]]]];
    sets.forEach(([n, j], i) => {
      const x = i < 3 ? 115 + i * 215 : 222 + (i - 3) * 215, y = i < 3 ? 340 : 520;
      s += tx(x - 82, y - 62, n) + dial(x, y, 70, j);
    });
    return svg('0 0 660 600', 'iron circuit and five switch settings', s);
  };

  const DATA = {
    tab3: [{
      id: '115-12', tag: tag(115, 12, true), ans: 'AD',
      q: L('如下圖所示，有一個電路有甲、乙、丙三個位置能放電阻。假設有 A、B、C 三顆電阻，它們的電阻率皆相同，而其他規格如下表。若可以在三個位置自由決定是否放置電阻，且每個位置至多放一顆電阻，在使電路為通路的情況下，試問下列敘述何者正確？',
        'The circuit has three places, P, Q and R, that can each take a resistor. Resistors A, B and C have the same resistivity; their sizes are in the table. Each place may be filled or left empty, with at most one resistor each, and the circuit must be closed. Which statements are correct?'),
      table: {zh: [['', 'A', 'B', 'C'], ['長度 (cm)', 5, 7, 3], ['截面積 (cm²)', 8, 12, 4]], en: [['', 'A', 'B', 'C'], ['Length (cm)', 5, 7, 3], ['Area (cm²)', 8, 12, 4]]},
      figure: slots,
      opts: [L('要使此電路有最大等效電阻，乙或丙的位置放 A 電阻', 'For the largest total resistance, Q or R takes resistor A'),
        L('要使此電路有最小等效電阻，甲的位置必須放 C 電阻', 'For the smallest total resistance, P must take resistor C'),
        L('要使此電路有最大等效電阻，甲的位置必須放 B 電阻', 'For the largest total resistance, P must take resistor B'),
        L('要使此電路有最小等效電阻，乙或丙的位置放 A 電阻', 'For the smallest total resistance, Q or R takes resistor A'),
        L('要使此電路有最大等效電阻，乙或丙的位置放 B 電阻', 'For the largest total resistance, Q or R takes resistor B')],
      hint: L('先用 L/A 排出三顆電阻的大小；沒放電阻的位置是斷路。', 'Rank the resistors by L/A first; an empty place is an open circuit.'),
      sol: [
        L('R ∝ L/A：A ＝ 5/8 ≈ 0.63，B ＝ 7/12 ≈ 0.58，C ＝ 3/4 ＝ 0.75。所以 C ＞ A ＞ B。', 'R ∝ L/A: A = 5/8 ≈ 0.63, B = 7/12 ≈ 0.58, C = 3/4 = 0.75, so C > A > B.'),
        L('最大：甲留空（斷路），乙、丙串聯放最大的兩顆 C 和 A。(A) 對；(C)、(E) 錯。', 'Largest: leave P empty and put the two biggest, C and A, in series at Q and R. (A) true; (C) and (E) false.'),
        L('最小：三個位置都放，讓兩條支路並聯。甲放 B、A、C 時，等效值分別約 0.41、0.43、0.46。', 'Smallest: fill all three so two branches are in parallel. With B, A or C at P the total is about 0.41, 0.43 or 0.46.'),
        L('最小時甲放 B，乙、丙放 A 和 C。(D) 對、(B) 錯。答案 (A)(D)。', 'The minimum has B at P, with A and C at Q and R. (D) true, (B) false. Answer (A)(D).')]
    }],
    tab4: [{
      id: '115-07', tag: tag(115, 7, false), ans: 'B',
      q: L('想用伏特計或安培計測量電路，試問下列電路接法何者正確？', 'You want to measure a circuit with a voltmeter or an ammeter. Which connection is correct?'),
      figure: meters,
      opts: [L('接法一', 'Set-up 1'), L('接法二', 'Set-up 2'), L('接法三', 'Set-up 3'), L('接法四', 'Set-up 4')],
      hint: L('先分清串聯和並聯，再看電池的長線在哪一邊。', 'First check series or parallel, then find the long line of the cell.'),
      sol: [
        L('安培計要串聯。接法三、四把安培計並聯上去，幾乎等於用導線短路。', 'An ammeter goes in series. Set-ups 3 and 4 put it in parallel, which nearly shorts the circuit.'),
        L('接法一、二的伏特計都是並聯，差別在正負極。伏特計的 + 要接到電位較高的那一端。', 'Set-ups 1 and 2 both put the voltmeter in parallel; the difference is polarity. Its + must go to the higher potential.'),
        L('接法一的電池正極在左，電阻左端電位較高，卻接到伏特計的 −，指針會反轉。', 'In set-up 1 the cell\'s + is on the left, so the left end is higher but it goes to the meter\'s −: the needle swings backwards.'),
        L('接法二的電池正極在右，正好接伏特計的 +。答案 (B)。', 'In set-up 2 the cell\'s + is on the right and meets the meter\'s +. Answer (B).')]
    }, {
      id: '112-02', tag: tag(112, 2, false), ans: 'D',
      q: L('<u>小梁</u>同學將燈泡、安培計和開關鍵串聯後再與電池連接，如右圖所示。開關鍵閉合後，發現電燈不亮，安培計無指示。這時<u>小梁</u>利用伏特計測得 a、b 兩點間和 b、c 兩點間的電壓均為零，而 a、d 間和 b、d 間的電壓均不為零，下列推論何者正確？',
        'Liang connects a lamp, an ammeter and a switch in series with a cell, as shown. With the switch closed the lamp stays dark and the ammeter reads nothing. A voltmeter reads zero between a and b and between b and c, but not zero between a and d or between b and d. Which conclusion is correct?'),
      figure: series,
      opts: [L('電源座與連接線之間接觸不良', 'Poor contact between the cell holder and a wire'), L('開關鍵損壞', 'The switch is broken'), L('安培計與連接線之間接觸不良', 'Poor contact between the ammeter and a wire'), L('燈泡燈絲斷了或與燈座接觸不良', 'The filament is broken or the lamp is loose in its holder'), L('條件不足，無法判斷', 'Not enough information')],
      hint: L('斷路只有一處時，電源電壓會落在哪裡？', 'With a single break, where does the source voltage appear?'),
      sol: [
        L('安培計沒有指示，整圈沒有電流，所以某處斷路。', 'No reading on the ammeter means no current: the circuit is broken somewhere.'),
        L('a-b 為 0：開關這段是通的。b-c 為 0：安培計這段也是通的。', 'a–b reads 0, so the switch section conducts. b–c reads 0, so the ammeter section conducts.'),
        L('b-d 不為 0，而 b-c 為 0，斷口在 c、d 之間，也就是燈泡。答案 (D)。', 'b–d is not zero while b–c is, so the break lies between c and d: the lamp. Answer (D).')]
    }],
    tab5: [{
      id: '114-11', tag: tag(114, 11, true), ans: 'AB',
      q: L('某同學利用燈泡、電池、開關接成的電路（如圖所示）做「影響燈泡亮度的因素」實驗時，閉合開關 S 後，甲乙兩燈泡均正常發光，但甲燈泡比乙燈泡亮，下列敘述何者正確？',
        'A student studies what affects lamp brightness with the circuit shown. After switch S is closed both lamps P and Q light normally, but P is brighter than Q. Which statements are correct?'),
      figure: bulbs,
      opts: [L('甲燈泡的電阻小於乙燈泡的電阻', 'The resistance of P is less than that of Q'), L('甲燈泡的功率大於乙燈泡的功率', 'The power of P is greater than that of Q'), L('若要兩燈泡亮度一樣，可在乙燈泡處並聯一個可變電阻，適當調整即可', 'To match the brightness, add a variable resistor in parallel with Q and adjust it'), L('如果將兩燈泡改成串聯使用，甲燈泡比乙燈泡亮', 'Connected in series, P would be brighter than Q'), L('如果將兩燈泡改成串聯使用，甲燈泡兩端的電壓比較大', 'Connected in series, P would have the larger voltage')],
      hint: L('並聯時誰相同？串聯時誰相同？', 'What is shared in parallel, and what in series?'),
      sol: [
        L('並聯時兩燈電壓相同，甲較亮代表功率較大：(B) 對。P ＝ V²/R，所以甲的電阻較小：(A) 對。', 'In parallel the voltages match. P is brighter, so it takes more power: (B) true. From P = V²/R its resistance is smaller: (A) true.'),
        L('在乙旁邊並聯電阻，乙兩端的電壓沒有變，乙的亮度不變：(C) 錯。', 'A resistor beside Q leaves the voltage across Q unchanged, so Q looks the same: (C) false.'),
        L('串聯時電流相同，P ＝ I²R、V ＝ I R，電阻大的乙較亮、電壓較大：(D)、(E) 錯。', 'In series the current is shared; P = I²R and V = IR give the larger resistor, Q, more light and more voltage: (D) and (E) false.'),
        L('答案 (A)(B)。這裡把燈泡電阻當作固定值，電池內電阻不計。', 'Answer (A)(B). Lamp resistance is treated as fixed and the cell\'s internal resistance is ignored.')]
    }, {
      id: '112-01', tag: tag(112, 1, false), ans: 'A',
      q: L('電熨斗為了適應不同衣料的熨燙，通常會有調整溫度的開關，使用時轉動旋鈕即可使熨斗加熱到不同的溫度。某一電熨斗的電路設計圖如右圖所示，圖中兩個電阻的電阻值相等，旋轉溫度設定開關時，可以改變 1、2、3、4 之間的連接情況。請問下列五種連接狀況中，哪一個選項電熨斗的溫度是最高的狀態？',
        'An iron has a knob that sets its temperature for different fabrics. Its circuit is shown; the two resistors are equal. Turning the knob changes how terminals 1, 2, 3 and 4 are joined. In which of the five settings is the iron hottest?'),
      figure: iron,
      opts: [L('1 接 3，4 接 2', '1–3 and 4–2'), L('只有 1 接 3', 'only 1–3'), L('只有 4 接 2', 'only 4–2'), L('只有 1 接 2', 'only 1–2'), L('只有 4 接 3', 'only 4–3')],
      hint: L('110 V 接在端子 2、3。逐一看每個電阻兩端分到多少電壓。', '110 V sits across terminals 2 and 3. Find the voltage across each resistor.'),
      sol: [
        L('(A)：1 與 3 同電位、4 與 2 同電位，兩個電阻都分到 110 V（並聯），總功率 2V²/R。', '(A): 1 joins 3 and 4 joins 2, so both resistors get 110 V (parallel): total power 2V²/R.'),
        L('(B)：只有右邊電阻通電，V²/R。(E)：兩電阻串聯，V²/(2R)。', '(B): only the right resistor is live, V²/R. (E): the two are in series, V²/(2R).'),
        L('(C)、(D)：端子 3 沒有接到任何電阻，沒有電流通過電熱絲。', '(C) and (D): terminal 3 reaches no resistor, so no current passes through the heaters.'),
        L('功率最大的是 (A)。', '(A) gives the most power.')]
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
  window.HSP23Exam = {data: DATA, render};
  render();
})();
