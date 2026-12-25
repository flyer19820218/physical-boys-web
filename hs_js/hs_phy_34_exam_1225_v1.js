/* 物4 流體：臺中一中科學班考題解析卡（原題、五選項、含多選）。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own and awaits the teacher\'s check.');
  const fig = (file, alt) => () => `<img class="exq-fig" src="assets/hs_phy_34/${file}" alt="${alt}" style="max-width:${file.startsWith('q112') ? 360 : 700}px;background:#fff">`;

  const DATA = {
    tab1: [{
      id: '115-02', tag: L('115 學年度｜科學素養（物理）第 2 題', '115 · Physics Q2'), ans: 'C',
      q: L('根據仿生「壁虎」可靜止於牆面的研究，現今已研發出仿生壁虎鞋與手套，已知鞋與手套與牆面接觸時，平均單位面積黏附力為 50 N/cm²，今一位體重為 50 kgw 的測試者想藉由穿戴仿生鞋與手套黏附於垂直牆面上，假設穿戴時因角度關係，至多約有 50% 的面積可以與牆面接觸黏附，試求該名測試者穿戴的仿生鞋與手套面積至少約須多少 cm²？（g = 9.8 m/s²）',
        'Gecko-inspired shoes and gloves stick to a wall with an average adhesive force of 50 N per cm² of contact. A 50 kgw tester wants to hang on a vertical wall, and at most about 50% of the area can actually touch. What is the minimum total area of the shoes and gloves, in cm²? (g = 9.8 m/s²)'),
      opts: ['9.8', '14.7', '19.6', '24.5', '29.4'].map(same),
      hint: L('先把體重換成牛頓，算出「真正接觸」要多大，再看它占總面積的多少。', 'Convert the weight to newtons, find the contact area needed, then relate it to the total area.'),
      sol: [
        L('體重 = 50 × 9.8 = 490 N，黏附力至少要有 490 N。', 'Weight = 50 × 9.8 = 490 N, so adhesion must be at least 490 N.'),
        L('需要的接觸面積 = 490 ÷ 50 = 9.8 cm²。', 'Contact area needed = 490 ÷ 50 = 9.8 cm².'),
        L('接觸面積只占 50%，總面積 = 9.8 ÷ 0.5 = 19.6 cm²，選 (C)。', 'Only 50% touches, so total area = 9.8 ÷ 0.5 = 19.6 cm²: (C).')]
    }, {
      id: '115-05', tag: L('115 學年度｜科學素養（物理）第 5 題', '115 · Physics Q5'), ans: 'D',
      q: L('鑑識人員在泥濘的犯罪現場發現一個完整鞋印，經實驗室測試，該泥土在承受壓力超過 1.5×10⁴ N/m² 時會產生永久形變（留下清晰壓痕），從採樣中可得知鞋印與地面的有效接觸面積約為 200 cm²，人在行走過程中，單腳著地瞬間的最大支持力約為其體重的 1.2 倍，若鞋印確實達到泥土永久形變條件，請估算該嫌犯的最小體重約為多少公斤重？（g = 9.8 m/s²）',
        'A clear shoe print is found in mud. The mud deforms permanently under pressures above 1.5×10⁴ N/m². The effective contact area is about 200 cm². While walking, the maximum support force on one foot is about 1.2 times body weight. Estimate the suspect\'s minimum weight in kgw. (g = 9.8 m/s²)'),
      opts: ['2.6', '3.1', '12.8', '25.5', '30.6'].map(same),
      hint: L('面積先換成 m²；地面受到的力是體重的 1.2 倍。', 'Convert the area to m². The force on the ground is 1.2 times body weight.'),
      sol: [
        L('200 cm² = 0.020 m²。', '200 cm² = 0.020 m².'),
        L('留下壓痕的最小力 = 1.5×10⁴ × 0.020 = 300 N。', 'Minimum force = 1.5×10⁴ × 0.020 = 300 N.'),
        L('1.2 W = 300 N，W = 250 N = 250 ÷ 9.8 ≈ 25.5 kgw，選 (D)。漏掉 1.2 倍會算成 (E)。', '1.2 W = 300 N gives W = 250 N ≈ 25.5 kgw: (D). Forgetting the factor 1.2 leads to (E).')]
    }],
    tab4: [{
      id: '112-09', tag: L('112 學年度｜科學素養（物理）第 9 題', '112 · Physics Q9'), ans: 'C',
      q: L('小梁將一塑膠球由距離水面 120 cm 高處，以初速 5.0 m/s 鉛直向下拋出，之後塑膠球撞擊水面並進入水中。已知塑膠球的密度為 0.75 g/cm³、水的密度為 1.0 g/cm³，重力加速度為 10 m/s²，忽略球在空氣與水中運動以及球撞擊水面時所有摩擦阻力。則塑膠球進入水中後經歷多久時間浮出水面？',
        'A plastic ball is thrown straight down at 5.0 m/s from 120 cm above water. Its density is 0.75 g/cm³, water 1.0 g/cm³, g = 10 m/s². Ignore all resistance. How long after entering the water does it surface again?'),
      opts: [L('2.1 秒', '2.1 s'), L('2.8 秒', '2.8 s'), L('4.2 秒', '4.2 s'), L('5.6 秒', '5.6 s'), L('24 秒', '24 s')],
      hint: L('分兩段：空中算入水速率；水中先求加速度。下去和回來花的時間一樣。', 'Two stages: find the entry speed, then the acceleration in water. Going down and coming back take equal time.'),
      sol: [
        L('入水速率：v² = 5² + 2×10×1.2 = 49，v = 7 m/s。', 'Entry speed: v² = 5² + 2×10×1.2 = 49, v = 7 m/s.'),
        L('水中加速度：a = g(ρ<sub>水</sub>/ρ<sub>球</sub> − 1) = 10 × (1/0.75 − 1) = 10/3 m/s²，向上。', 'In water: a = g(ρ<sub>water</sub>/ρ<sub>ball</sub> − 1) = 10/3 m/s², upward.'),
        L('減速到停止需 7 ÷ (10/3) = 2.1 s，回到水面再花 2.1 s，共 4.2 s，選 (C)。只算下潛會選到 (A)。', 'It stops after 7 ÷ (10/3) = 2.1 s and takes another 2.1 s to return: 4.2 s, (C). Counting only the dive gives (A).')]
    }],
    tab5: [{
      id: '115-09', tag: L('115 學年度｜科學素養（物理）第 9 題（多選）', '115 · Physics Q9 (multiple)'), ans: 'CD',
      q: L('有兩顆小球 A 與 B，質量均為 M，密度分別為 D<sub>A</sub> 與 D<sub>B</sub> 且 D<sub>A</sub> > D<sub>B</sub>。今將兩顆小球分別用質量與體積皆可忽略的細繩綁於相同的容器底部，兩容器分別放置於經校正的磅秤上（已歸零），磅秤讀數分別為 W<sub>A</sub> 與 W<sub>B</sub>。將不同密度的甲、乙兩液體（甲液體密度大於乙液體）分別倒入裝有小球 A 與 B 的容器中，倒至相同刻度，兩球皆於懸浮於液體中，兩條繩子張力分別為 T<sub>A</sub> 與 T<sub>B</sub>，且兩者皆不為零，如圖所示，則下面選項關於繩張力與磅秤讀數的敘述哪些正確？',
        'Balls A and B both have mass M, with densities D<sub>A</sub> > D<sub>B</sub>. Each is tied to the bottom of an identical container on a zeroed scale reading W<sub>A</sub>, W<sub>B</sub>. Liquid 甲 (denser) is poured into A\'s container and liquid 乙 into B\'s, up to the same mark. Both balls stay submerged with non-zero tensions T<sub>A</sub>, T<sub>B</sub>. Which statements are correct?'),
      figure: fig('q115_09_fig.png', '兩個磅秤上各有一個燒杯，球 A、B 用細線綁在杯底，分別浸在甲、乙液體中'),
      opts: [same('T<sub>A</sub> > T<sub>B</sub>'), same('T<sub>A</sub> < T<sub>B</sub>'), L('T<sub>A</sub> 與 T<sub>B</sub> 無法判斷大小', 'T<sub>A</sub> and T<sub>B</sub> cannot be compared'), same('W<sub>A</sub> > W<sub>B</sub>'), L('W<sub>A</sub> 與 W<sub>B</sub> 無法判斷大小', 'W<sub>A</sub> and W<sub>B</sub> cannot be compared')],
      hint: L('張力只看球：浮力減重力。磅秤看整杯：容器、液體、球全部的重量。倒到相同刻度時，哪一杯的液體比較多？', 'Tension concerns the ball: buoyancy minus weight. The scale concerns the whole cup. Filled to one mark, which cup holds more liquid?'),
      sol: [
        L('質量相同、D<sub>A</sub> > D<sub>B</sub>，所以體積 V<sub>A</sub> < V<sub>B</sub>。', 'Equal mass and D<sub>A</sub> > D<sub>B</sub> give V<sub>A</sub> < V<sub>B</sub>.'),
        L('T = ρ<sub>液</sub>Vg − Mg。甲的密度大，但 A 的體積小，ρV 的大小無法確定，(C) 正確。例：M = 100 g、V<sub>A</sub> = 200 cm³、V<sub>B</sub> = 400 cm³、乙 = 0.8：T<sub>B</sub> = 220 gw。甲 = 1.2 時 T<sub>A</sub> = 140 gw；甲 = 1.8 時 T<sub>A</sub> = 260 gw。', 'T = ρ<sub>liq</sub>Vg − Mg. 甲 is denser but A is smaller, so (C) holds. Example: M = 100 g, V<sub>A</sub> = 200, V<sub>B</sub> = 400 cm³, 乙 = 0.8 gives T<sub>B</sub> = 220 gw, while 甲 = 1.2 gives T<sub>A</sub> = 140 gw and 甲 = 1.8 gives 260 gw.'),
        L('相同刻度代表液體加球的總體積相同。A 球小，甲液體的體積較大、密度也較大，液體比較重；兩球質量相同，所以 W<sub>A</sub> > W<sub>B</sub>，(D) 正確。', 'The same mark means the same total volume. Ball A is smaller, so there is more of 甲, which is also denser. With equal ball masses, W<sub>A</sub> > W<sub>B</sub>: (D).')],
      note: L('官方公布答案是 BC，但 (B)「T<sub>A</sub> < T<sub>B</sub>」與 (C)「無法判斷」不能同時成立。本解析依推導取 CD，請老師核對。', 'The official key says BC, but (B) and (C) cannot both be true. This solution gives CD; please verify.')
    }, {
      id: '112-06', tag: L('112 學年度｜科學素養（物理）第 6 題', '112 · Physics Q6'), ans: 'E',
      q: L('放在水平桌面上的容器 A 為圓柱形，容器 B 為圓錐形，兩容器本身的質量和底面積都相同，裝入深度相同的水後，再分別放入相同質量的木塊，如右圖所示。下列敘述何者正確？',
        'On a level table, container A is a cylinder and container B is conical, with equal masses and base areas. They hold water to the same depth, then each receives a wooden block of the same mass, as shown. Which statement is correct?'),
      figure: fig('q112_06_fig.png', '圓柱形容器 A 與上窄下寬的圓錐形容器 B，放入木塊前後的水位'),
      opts: [L('放入木塊前，兩容器對桌面的壓力相等', 'Before the blocks, both press on the table equally'),
        L('放入木塊前，由於 A 容器中的水多於 B 容器，故 A 容器底部受水的壓力大於 B 容器', 'Before the blocks, A holds more water so the water pressure on its bottom is larger'),
        L('放入木塊後，兩容器底部所受水的壓力相等', 'After the blocks, the water pressure on the two bottoms is equal'),
        L('放入木塊後，B 容器對桌面的壓力大於 A 容器對桌面的壓力', 'After the blocks, B presses on the table harder than A'),
        L('放入木塊後，B 容器底受水的壓力大於 A 容器底所受水的壓力', 'After the blocks, the water pressure on B\'s bottom is larger than on A\'s')],
      hint: L('水壓看深度；對桌面的壓力看總重量。相同質量的木塊排開多少水？在哪個容器液面升得多？', 'Water pressure follows depth; table pressure follows total weight. How much water do equal blocks displace, and where does the level rise more?'),
      sol: [
        L('放入前：深度相同，底部水壓相等，(B) 錯。A 的水比較重，對桌面壓力較大，(A) 錯。', 'Before: equal depths give equal water pressure, so (B) is false. A holds more water and presses harder on the table, so (A) is false.'),
        L('兩木塊質量相同、都漂浮，排開水的體積相同。B 越往上越窄，同樣體積讓液面升得更高。', 'Equal floating blocks displace equal volumes. B narrows upward, so its level rises more.'),
        L('B 的水深變得比較深，底部水壓大於 A：(C) 錯、(E) 對。總重量仍是 A 較大，(D) 錯。', 'B ends up deeper, so its bottom pressure is larger: (C) false, (E) true. A is still heavier overall, so (D) is false.')]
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
    if (q.solFigure) h += q.solFigure();
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol><p class="exq-hint">${t(q.note || (q.own ? OWN : OFFICIAL))}</p></details></article>`;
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
  window.HSP34Exam = {data: DATA, render};
  render();
})();
