/* 化7 反應速率與催化：臺中一中科學班考題解析卡（原題、五選項、含多選；樣式同化2）。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own and awaits the teacher\'s check.');

  const EXP_STEM = L(
    '「第 10 至 11 題為題組」<br>已知過硫酸根離子（S₂O₈²⁻）與碘離子（I⁻）可反應形成硫酸根離子（SO₄²⁻）與碘（I₂），欲測量此反應之反應速率，可在反應液內加入澱粉液及少量的硫代硫酸根（S₂O₃²⁻），當溶液混合後會在一段時間保持無色狀態，而後瞬間轉變為藍黑色溶液（反應式如下），測量混合到變色的這段時間即可測得反應速率。下表為實驗記錄：<br>S₂O₈²⁻ + 3I⁻ → 2SO₄²⁻ + I₃⁻<br>2S₂O₃²⁻ + I₃⁻ → S₄O₆²⁻ + 3I⁻<br>I₃⁻ + 澱粉 → 藍黑色錯合物',
    'Questions 10–11 share this context.<br>Peroxodisulfate (S₂O₈²⁻) and iodide (I⁻) react to give sulfate (SO₄²⁻) and iodine (I₂). To measure the rate, starch and a little thiosulfate (S₂O₃²⁻) are added. The mixture stays colourless for a while, then suddenly turns blue-black; the time from mixing to the colour change gives the rate. Records are below.<br>S₂O₈²⁻ + 3I⁻ → 2SO₄²⁻ + I₃⁻<br>2S₂O₃²⁻ + I₃⁻ → S₄O₆²⁻ + 3I⁻<br>I₃⁻ + starch → blue-black complex');
  const ROWS = [['1','2.0','2.0','1.0','1.0','2.0','2.0','50'], ['2','2.0','1.0','2.0','1.0','0','4.0','50'], ['3','4.0','0','1.0','1.0','2.0','2.0','25']];
  const EXP_TABLE = {
    zh: [['編號','0.20 M NaI (mL)','0.20 M NaCl (mL)','0.0050 M Na₂S₂O₃ (mL)','2% 澱粉 (mL)','0.10 M K₂SO₄ (mL)','0.20 M K₂S₂O₈ (mL)','反應變色時間 (sec)']].concat(ROWS),
    en: [['Run','0.20 M NaI (mL)','0.20 M NaCl (mL)','0.0050 M Na₂S₂O₃ (mL)','2% starch (mL)','0.10 M K₂SO₄ (mL)','0.20 M K₂S₂O₈ (mL)','Time to colour (s)']].concat(ROWS)
  };
  const grid = lang => '<div class="cmp-wrap"><table class="cmp">' + EXP_TABLE[lang].map((r, i) => '<tr>' + r.map((c, j) => i ? `<td>${c}</td>` : `<th${j ? '' : ' style="white-space:nowrap"'}>${c}</th>`).join('') + '</tr>').join('') + '</table></div>';
  const EXP = L(EXP_STEM.zh + grid('zh'), EXP_STEM.en + grid('en'));
  const frac = (top, bottom) => `<span class="fraction"><span>${top}</span><span>${bottom}</span></span>`;

  const DATA = {
    tab2: [{
      id: '114-06', tag: L('114 學年度｜化學科第 6 題', '114 · Chemistry Q6'), ans: 'A',
      q: L('影響反應速率的其中一項因素為接觸面積，通常表面積愈大反應速率越快。現有一正立方體，將該立方體的三個邊長分別等分為 a、b、c 份，將其分割為小立方體，則這些小立方體的總表面積為原來表面積的幾倍？',
        'Contact area affects reaction rate: usually the larger the surface, the faster the reaction. A cube has its three edges divided into a, b and c equal parts, cutting it into small cubes. How many times the original surface area is their total surface area?'),
      opts: [L(frac('(a+b+c)', '3') + ' 倍', frac('(a+b+c)', '3') + ' times'), L(frac('(a+b+c+3)', '3') + ' 倍', frac('(a+b+c+3)', '3') + ' times'),
        L('(a+b+c) 倍', '(a+b+c) times'), L('3(a+b+c) 倍', '3(a+b+c) times'), L('(a+b+c+3) 倍', '(a+b+c+3) times')],
      hint: L('先算一小塊的表面積，再乘上塊數。也可以用 a＝b＝c＝1（完全沒切）檢查選項。', 'Find the area of one piece, then multiply by the number of pieces. Test the options with a = b = c = 1 (no cuts).'),
      sol: [
        L('設原邊長為 L，原表面積 6L²。', 'Let the edge be L; the original area is 6L².'),
        L('切成 abc 塊，每塊三邊為 L/a、L/b、L/c，一塊的表面積是 2L²(1/ab ＋ 1/bc ＋ 1/ca)。', 'There are abc pieces with edges L/a, L/b, L/c; one has area 2L²(1/ab + 1/bc + 1/ca).'),
        L('乘上 abc 塊：總表面積 2L²(a ＋ b ＋ c)。', 'Times abc pieces: total area 2L²(a + b + c).'),
        L('除以 6L²，得 <b>(a＋b＋c)/3 倍</b>。原題寫「小立方體」，但 a、b、c 不相等時切出的是小長方體，算法與答案不受影響。', 'Divide by 6L²: <b>(a + b + c)/3</b>. The question says “small cubes”, but unless a = b = c the pieces are rectangular boxes; the working and answer are unaffected.')]
    }],
    tab4: [{
      id: '114-10', tag: L('114 學年度｜化學科第 10 題', '114 · Chemistry Q10'), ans: 'C',
      stem: EXP,
      q: L('請問當溶液變為藍色時，可視為何者用盡？', 'When the solution turns blue, which substance has been used up?'),
      opts: ['NaI', 'I₂', 'Na₂S₂O₃', '澱粉', 'K₂S₂O₈'].map((s, i) => L(s, i === 3 ? 'Starch' : s)),
      hint: L('誰一直在把生成的 I₃⁻ 吃掉？', 'What keeps removing the I₃⁻ as it forms?'),
      sol: [
        L('第一個反應做出的 I₃⁻，立刻被 S₂O₃²⁻ 還原回 I⁻，所以溶液保持無色。', 'I₃⁻ from the first reaction is at once reduced back to I⁻ by S₂O₃²⁻, so there is no colour.'),
        L('硫代硫酸根只加了少量，NaI、K₂S₂O₈ 相對多很多。', 'Only a little thiosulfate is added; NaI and K₂S₂O₈ are in large excess.'),
        L('<b>Na₂S₂O₃</b> 一用完，I₃⁻ 開始累積，和澱粉呈藍黑色。', 'Once <b>Na₂S₂O₃</b> runs out, I₃⁻ builds up and colours the starch.')]
    }, {
      id: '114-11', tag: L('114 學年度｜化學科第 11 題', '114 · Chemistry Q11'), ans: 'C',
      stem: EXP,
      q: L('若硫酸根離子與碘離子之反應速率正比於 [S₂O₈²⁻]<sup>m</sup> × [I⁻]<sup>n</sup>，請問 m ＋ n ＝？', 'If the rate of the reaction between sulfate and iodide ions is proportional to [S₂O₈²⁻]<sup>m</sup> × [I⁻]<sup>n</sup>, find m + n.'),
      opts: ['0', '1', '2', '3', '4'].map(same),
      hint: L('不能只看時間：第 2 組加的 Na₂S₂O₃ 和別組不一樣多。（原題的「硫酸根離子」指過硫酸根離子。）', 'Do not compare times alone: run 2 uses a different amount of Na₂S₂O₃. (“Sulfate” in the question means peroxodisulfate.)'),
      sol: [
        L('三組總體積都是 10 mL，所以濃度比就是毫升數比。', 'Every run totals 10 mL, so concentration ratios equal millilitre ratios.'),
        L('變色時消耗的 S₂O₈²⁻ 是 S₂O₃²⁻ 的一半，所以速率 ∝ Na₂S₂O₃ 用量 ÷ 時間：第 1 組 1.0/50、第 2 組 2.0/50、第 3 組 1.0/25，相對速率 1：2：2。', 'S₂O₈²⁻ used equals half the S₂O₃²⁻, so rate ∝ Na₂S₂O₃ volume ÷ time: 1.0/50, 2.0/50 and 1.0/25, a ratio of 1 : 2 : 2.'),
        L('第 1、2 組：[I⁻] 相同，[S₂O₈²⁻] 加倍，速率加倍，m ＝ 1。', 'Runs 1 and 2: same [I⁻], double [S₂O₈²⁻], double rate, so m = 1.'),
        L('第 1、3 組：[S₂O₈²⁻] 相同，[I⁻] 加倍，速率加倍，n ＝ 1。所以 <b>m ＋ n ＝ 2</b>。', 'Runs 1 and 3: same [S₂O₈²⁻], double [I⁻], double rate, so n = 1. Hence <b>m + n = 2</b>.')]
    }],
    tab5: [{
      id: '112-11', tag: L('112 學年度｜化學科第 11 題（多選）', '112 · Chemistry Q11 (multiple)'), ans: 'CDE',
      q: L('雙氧水可被特定物質催化而分解。急救箱的雙氧水滴在乾淨皮膚上，不見得有明顯變化，但若滴在傷口上，立即產生泡沫。下列選項何者正確？',
        'Certain substances catalyse the decomposition of hydrogen peroxide. First-aid peroxide on clean skin may show no clear change, but on a wound it foams at once. Which statements are correct?'),
      opts: [L('雙氧水中，氧原子的氧化數是－2', 'Oxygen in hydrogen peroxide has oxidation number −2'),
        L('產生的泡沫為傷口上的有機物與雙氧水反應後的產物', 'The foam is a product of organic matter in the wound reacting with the peroxide'),
        L('題幹所述現象的差異，是因為化學反應速率不同所致', 'The difference described is due to different reaction rates'),
        L('立即產生泡沫，是因為傷口含有鐵金屬的離子物質存在', 'It foams at once because the wound contains substances with iron ions'),
        L('傷口的泡沫，是因為雙氧水發生自身氧化還原反應而分解的', 'The foam comes from the peroxide decomposing by self oxidation–reduction')],
      hint: L('想一想：泡泡是什麼氣體？它是從哪個分子來的？', 'Which gas is in the bubbles, and which molecule does it come from?'),
      sol: [
        L('(A) 錯：H₂O₂ 中氧的氧化數是 −1。', '(A) False: oxygen in H₂O₂ is −1.'),
        L('(B) 錯：泡泡是 H₂O₂ 自己分解出的氧氣，傷口提供的是催化劑。', '(B) False: the bubbles are oxygen from H₂O₂ itself; the wound supplies the catalyst.'),
        L('(C) 對：有沒有催化劑，分解速率差很多。', '(C) True: with or without a catalyst the rate differs greatly.'),
        L('(D) 對：血液和組織中的過氧化氫酶，活性中心含有鐵離子。注意催化的是含鐵的酵素，不是金屬鐵塊。', '(D) True: catalase in blood and tissue has an iron ion in its active site. The catalyst is this iron-containing enzyme, not metallic iron.'),
        L('(E) 對：2H₂O₂ → 2H₂O ＋ O₂，氧由 −1 變成 −2 和 0。', '(E) True: in 2H₂O₂ → 2H₂O + O₂ oxygen goes from −1 to −2 and 0.')]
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
    if (q.stem) h += `<div class="exq-stem">${t(q.stem)}</div>`;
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
  window.HSC16Exam = {data: DATA, render};
  render();
})();
