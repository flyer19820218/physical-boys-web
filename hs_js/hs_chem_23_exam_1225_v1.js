/* 化12 電池、電解與電鍍：臺中一中科學班考題解析卡（原題；選擇題五選項含多選，另一題非選），寫法同化11。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own and awaits the teacher\'s check.');
  const tag = (y, n, multi) => L(`${y} 學年度｜化學科第 ${n} 題${multi ? '（多選）' : '（單選）'}`, `${y} academic year · Chemistry Q${n} (${multi ? 'multiple answers' : 'single answer'})`);
  const en = () => (window.tr ? tr('zh', 'en') : 'zh') === 'en';
  const tx = (x, y, s, col) => `<text x="${x}" y="${y}"${col ? ` style="fill:${col}"` : ''}>${s}</text>`;
  const pl = (pts, w = 3) => `<polyline points="${pts}" fill="none" stroke="#f6f3ea" stroke-width="${w}"/>`;
  const rect = (x, y, w, h, fill) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="#f6f3ea" stroke-width="2.5"/>`;
  const cup = (x, y, w, h) => `<rect x="${x + 2}" y="${y + 30}" width="${w - 4}" height="${h - 32}" fill="rgba(77,160,255,.28)"/>` + pl(`${x},${y} ${x},${y + h} ${x + w},${y + h} ${x + w},${y}`);

  /* 112 非選 2：鉛蓄電池串聯四個電解槽（依原圖重畫）。深色＝石墨，淺色＝銅 */
  const series = () => {
    const G = '#111f1a', CU = '#d9814f';
    let s = '<svg viewBox="0 0 660 340" role="img" aria-label="series electrolysis">';
    const xs = [8, 138, 268, 398, 538];
    xs.forEach((x, i) => { s += cup(x, 130, i < 4 ? 112 : 114, 160); });
    const el = [[28, G, 'A'], [78, CU, 'B'], [158, G, 'C'], [208, G, 'D'], [288, CU, 'E'], [338, CU, 'F'], [418, CU, 'G'], [468, G, 'H']];
    el.forEach(([x, col, n]) => { s += rect(x, 150, 22, 118, col) + tx(x + 11, 320, n); });
    s += rect(556, 150, 22, 118, '#8d99a0') + rect(614, 150, 22, 118, '#8a5a3c') + rect(593, 130, 6, 160, '#f6f3ea');
    s += tx(567, 320, 'Pb') + tx(625, 320, 'PbO₂');
    s += pl('39,150 39,32 456,32') + pl('492,32 625,32 625,150') + pl('456,32 490,14');
    s += '<circle cx="456" cy="32" r="6" fill="#102934" stroke="#f6f3ea" stroke-width="3"/><circle cx="492" cy="32" r="6" fill="#102934" stroke="#f6f3ea" stroke-width="3"/>';
    s += pl('89,150 89,88 169,88 169,150') + pl('219,150 219,88 299,88 299,150') + pl('349,150 349,88 429,88 429,150') + pl('479,150 479,88 567,88 567,150');
    s += tx(597, 122, en() ? 'membrane' : '隔膜');
    return s + '</svg>';
  };
  /* 111-13：兩個電解槽串聯（依原圖重畫） */
  const twin = () => {
    let s = '<svg viewBox="0 0 660 330" role="img" aria-label="two electrolysis cells">';
    s += cup(70, 130, 210, 150) + cup(380, 130, 210, 150);
    s += rect(105, 104, 18, 150, '#8d8a86') + rect(225, 104, 18, 150, '#aebcc6') + rect(417, 104, 18, 150, '#111f1a') + rect(537, 104, 18, 150, '#d9814f');
    s += rect(270, 12, 120, 48, 'none') + tx(330, 45, en() ? 'Source' : '電源');
    s += pl('270,36 114,36 114,104') + pl('390,36 546,36 546,104') + pl('234,104 234,80 426,80 426,104');
    s += tx(248, 28, 'X') + tx(412, 28, 'Y') + tx(82, 122, en() ? 'P' : '甲') + tx(266, 122, en() ? 'Q' : '乙') + tx(394, 122, en() ? 'R' : '丙') + tx(578, 122, en() ? 'S' : '丁');
    s += tx(175, 315, en() ? 'Cell A' : '電解槽A') + tx(485, 315, en() ? 'Cell B' : '電解槽B');
    return s + '</svg>';
  };

  const PB_STEM = L('「13～14 題為題組」以下為電化學相關問題，請依題意回答第 13～14 題：', 'Questions 13–14 form a set on electrochemistry.');

  const DATA = {
    dry: [{
      id: '114-05', tag: tag(114, 5, false), ans: 'B',
      q: L('下列有關乾電池的相關敘述，正確的有幾項？<br>(1) MnO₂ 為催化劑<br>(2) MnO₂ 可除去碳棒表面所附著的氨氣<br>(3) NH₄Cl 當做還原劑<br>(4) NH₄Cl 可與 Zn²⁺ 作用生成 Zn(NH₄)₂Cl₄ 的錯合物<br>(5) 4 號電池即為 AAA 電池<br>(6) 乾電池總反應並未產生 H₂O<br>(7) 乾電池的電壓大於每一單位鉛酸電池的電壓<br>(8) 乾電池的陰陽兩極皆為惰性電極<br>(9) 乾電池為二次電池<br>(10) 乾電池的電解液為酸性',
        'How many of these statements about the dry cell are correct?<br>(1) MnO₂ is a catalyst<br>(2) MnO₂ removes the ammonia clinging to the carbon rod<br>(3) NH₄Cl is the reducing agent<br>(4) NH₄Cl reacts with Zn²⁺ to form the complex Zn(NH₄)₂Cl₄<br>(5) A Taiwanese "No. 4" battery is an AAA battery<br>(6) The overall reaction produces no H₂O<br>(7) A dry cell has a higher voltage than one lead-acid unit<br>(8) Both electrodes of a dry cell are inert<br>(9) A dry cell is a secondary cell<br>(10) The electrolyte of a dry cell is acidic'),
      opts: [L('1 項', '1'), L('2 項', '2'), L('3 項', '3'), L('4 項', '4'), L('5 項', '5')],
      hint: L('一項一項判斷：誰得電子、誰給電子、誰只負責導電。', 'Go one by one: who gains electrons, who gives them, who only conducts.'),
      sol: [
        L('(1) 錯：MnO₂ 得電子被還原，是氧化劑。(2) 錯：氨是和 Zn²⁺ 結合成錯離子而移除。', '(1) False: MnO₂ is reduced, so it is the oxidiser. (2) False: ammonia is removed by forming a complex with Zn²⁺.'),
        L('(3) 錯：還原劑是鋅。(4) 依官方答案判為錯：常見寫法是含 NH₃ 的鋅錯合物，例如 Zn(NH₃)₂Cl₂。', '(3) False: zinc is the reducing agent. (4) Counted false by the official key: the usual form is an ammine complex such as Zn(NH₃)₂Cl₂.'),
        L('(5) 對。(6) 錯：總反應有生成 H₂O。(7) 錯：約 1.5 V，小於約 2 V。', '(5) True. (6) False: water is produced. (7) False: about 1.5 V, less than about 2 V.'),
        L('(8) 錯：鋅殼會溶解，不是惰性電極。(9) 錯：是一次電池。(10) 對：NH₄Cl 水溶液呈酸性。', '(8) False: the zinc can dissolves. (9) False: it is a primary cell. (10) True: NH₄Cl is acidic in water.'),
        L('正確的是 (5)、(10)，共 2 項，選 (B)。', 'Only (5) and (10) are true: two statements, choice (B).')]
    }],
    lead: [{
      id: '115-13', tag: tag(115, 13, true), ans: 'ADE', stem: PB_STEM,
      q: L('鉛蓄電池兩電極反應如下：<br>Pb + SO₄²⁻ → PbSO₄ + 2e⁻<br>PbO₂ + SO₄²⁻ + 2e⁻ + 4H⁺ → PbSO₄ + 2H₂O<br>全反應：Pb(s) + PbO₂(s) + 2H₂SO₄(aq) → 2PbSO₄(s) + 2H₂O(l)<br>以下關於鉛蓄電池的敘述，哪些是正確的？',
        'The electrode reactions of a lead-acid cell are:<br>Pb + SO₄²⁻ → PbSO₄ + 2e⁻<br>PbO₂ + SO₄²⁻ + 2e⁻ + 4H⁺ → PbSO₄ + 2H₂O<br>Overall: Pb(s) + PbO₂(s) + 2H₂SO₄(aq) → 2PbSO₄(s) + 2H₂O(l)<br>Which statements are correct?'),
      opts: [L('Pb 為陽極', 'Pb is the anode'), L('Pb 為正極', 'Pb is the positive electrode'), L('電流由 Pb 極流向 PbO₂ 極', 'Current flows from the Pb electrode to the PbO₂ electrode'), L('放電過程會放熱', 'Discharging releases heat'), L('放電過程兩電極均變重', 'Both electrodes get heavier on discharge')],
      hint: L('先看誰失去電子，再分清電子流和電流的方向。', 'Find who loses electrons, then keep electron flow and current direction apart.'),
      sol: [
        L('Pb 失去電子，是陽極，也是電池的負極：(A) 對、(B) 錯。', 'Pb loses electrons, so it is the anode and the negative terminal: (A) true, (B) false.'),
        L('外電路的電子由 Pb 流向 PbO₂，電流方向相反，由 PbO₂ 流向 Pb：(C) 錯。', 'Electrons flow from Pb to PbO₂ outside, so current flows from PbO₂ to Pb: (C) false.'),
        L('放電是自發反應，化學能轉成電能和熱：(D) 對。', 'Discharge is spontaneous; chemical energy becomes electricity and heat: (D) true.'),
        L('兩極都生成 PbSO₄ 附著在板上：(E) 對。答案 (A)(D)(E)。', 'Both plates collect PbSO₄: (E) true. Answer (A)(D)(E).')]
    }],
    tab3: [{
      id: '115-14', tag: tag(115, 14, true), ans: 'BCD', stem: PB_STEM,
      q: L('如果以鉛蓄電池電解水，並在水中加入少許 H₂SO₄ 幫助導電，電解槽兩電極均為碳棒，以下敘述哪些是正確的？', 'Water containing a little H₂SO₄ is electrolysed with a lead-acid battery using two carbon rods. Which statements are correct?'),
      opts: [L('連接 Pb 極的碳棒為陽極', 'The rod joined to Pb is the anode'), L('連接 PbO₂ 極的碳棒為正極', 'The rod joined to PbO₂ is the positive electrode'), L('若是 Pb 減少 0.1 mole，則 H₂ 將產生 0.1 mole', 'If 0.1 mol of Pb is used up, 0.1 mol of H₂ forms'), L('若是改以 NaOH 取代 H₂SO₄ 幫助導電，兩極氣體產物不變', 'With NaOH instead of H₂SO₄, the gases at both rods stay the same'), L('若是改以 NaOH 取代 H₂SO₄ 幫助導電，兩極半反應均不變', 'With NaOH instead of H₂SO₄, both half-reactions stay the same')],
      hint: L('先確認電瓶的哪一端是正極，再用電子莫耳數對帳。', 'Find the battery\'s positive terminal, then count electrons.'),
      sol: [
        L('Pb 是電瓶負極，接它的碳棒是陰極：(A) 錯。PbO₂ 是正極，接它的碳棒接在正極上：(B) 對。', 'Pb is the negative terminal, so its rod is the cathode: (A) false. The rod joined to PbO₂ is on the positive side: (B) true.'),
        L('0.1 mol Pb 給出 0.2 mol 電子；2H⁺ + 2e⁻ → H₂，得 0.1 mol H₂：(C) 對。', '0.1 mol Pb releases 0.2 mol e⁻; 2H⁺ + 2e⁻ → H₂ gives 0.1 mol H₂: (C) true.'),
        L('酸性或鹼性下都是生成 H₂ 和 O₂：(D) 對。', 'Acid or base, the gases are H₂ and O₂: (D) true.'),
        L('鹼性時陰極是 2H₂O + 2e⁻ → H₂ + 2OH⁻、陽極是 4OH⁻ → O₂ + 2H₂O + 4e⁻：(E) 錯。答案 (B)(C)(D)。', 'In base the cathode is 2H₂O + 2e⁻ → H₂ + 2OH⁻ and the anode 4OH⁻ → O₂ + 2H₂O + 4e⁻: (E) false. Answer (B)(C)(D).')]
    }],
    tab4: [{
      id: '112-N2', tag: L('112 學年度｜化學科非選擇題第 2 題', '112 academic year · Chemistry written question 2'), ans: '', own: true,
      q: L('一鉛蓄電池連接數個電解槽，如附圖所示，若以黑色電極表示為石墨棒，白色電極表示為銅棒，電解槽中皆為 1.0 M 之硫酸銅水溶液。以此鉛蓄電池進行電解反應，請針對電解槽回答下列問題：<br>(1) 哪些電極質量變輕？<br>(2) 哪些電極產生氣體？<br>(3) 若電池以 0.1 安培放電 2 小時 40 分 50 秒，共可產生氣體若干莫耳？',
        'A lead-acid battery drives several electrolysis cells as shown. Dark electrodes are graphite and light ones copper; every cell holds 1.0 M copper(II) sulfate.<br>(1) Which electrodes get lighter?<br>(2) Which electrodes give off gas?<br>(3) At 0.1 A for 2 h 40 min 50 s, how many moles of gas form in total?'),
      figure: series, opts: [],
      hint: L('從 PbO₂（正極）沿導線走一圈，替 A～H 標上陽極、陰極。', 'Follow the wire from PbO₂ (positive) and label A to H as anode or cathode.'),
      answer: L('(1) E、G　(2) A、C　(3) 0.005 mol', '(1) E, G　(2) A, C　(3) 0.005 mol'),
      sol: [
        L('接上開關後，A、C、E、G 是陽極，B、D、F、H 是陰極。', 'With the switch closed, A, C, E, G are anodes and B, D, F, H cathodes.'),
        L('(1) 銅製陽極會溶解：E、G 變輕。', '(1) Copper anodes dissolve: E and G get lighter.'),
        L('(2) 石墨陽極讓水放出 O₂：A、C。陰極都析出銅，不冒氣體。', '(2) Graphite anodes release O₂ from water: A and C. Every cathode deposits copper, with no gas.'),
        L('(3) Q = 0.1 × 9650 = 965 C，電子 = 965 ÷ 96500 = 0.01 mol。', '(3) Q = 0.1 × 9650 = 965 C, so n(e⁻) = 965 ÷ 96500 = 0.01 mol.'),
        L('2H₂O → O₂ + 4H⁺ + 4e⁻，每個石墨陽極得 0.0025 mol O₂；串聯的 A、C 合計 0.005 mol。', '2H₂O → O₂ + 4H⁺ + 4e⁻ gives 0.0025 mol O₂ at each graphite anode; A and C together give 0.005 mol.')]
    }, {
      id: '111-13', tag: tag(111, 13, true), ans: 'ACD',
      q: L('有一電解裝置的示意圖如附圖所示。電解槽 A 中裝有 120 毫升 0.3 M 的硝酸鋅溶液，電解槽 B 中裝有 120 毫升 0.5 M 的硫酸銅溶液；X 與 Y 為電源的兩極，甲為鐵片、乙為鋅片、丙為石墨棒、丁為銅棒。電解一段時間後，甲電極與丙電極的重量均增加。下列有關此電解實驗的敘述，何者正確？（原子量：Zn = 65.4，Fe = 56，Cu = 63.5）',
        'Cell A holds 120 mL of 0.3 M zinc nitrate and cell B holds 120 mL of 0.5 M copper(II) sulfate, as shown. X and Y are the terminals of the source. P is iron, Q zinc, R graphite and S copper. After a while P and R have both gained mass. Which statements are correct? (Zn = 65.4, Fe = 56, Cu = 63.5)'),
      figure: twin,
      opts: [L('電源需使用直流電', 'The source must supply direct current'), L('電源的 X 端為陰極', 'Terminal X of the source is a cathode'), L('電解過程中，丙電極進行還原反應', 'Reduction happens at electrode R'), L('電解相同時間後，甲電極增加的重量較丙電極增加的重量多', 'In the same time P gains more mass than R'), L('電極乙為陰極', 'Electrode Q is a cathode')],
      hint: L('增重的電極在做還原。串聯的兩槽電子數相同。', 'A gaining electrode is doing reduction. Cells in series pass equal electrons.'),
      sol: [
        L('要固定方向的電流才能分出陰陽極：(A) 對。', 'Fixed anode and cathode need a one-way current: (A) true.'),
        L('甲增重、是陰極，所以 X 是電源負極。電池負極在電池內部進行氧化，是電池的陽極：(B) 錯。', 'P gains mass, so it is a cathode and X is the negative terminal. Inside a battery the negative terminal is where oxidation happens, its anode: (B) false.'),
        L('丙增重（析出銅），進行還原：(C) 對。乙和丙相連，是陽極：(E) 錯。', 'R gains copper, so reduction happens there: (C) true. Q is wired to R and is an anode: (E) false.'),
        L('每 2 mol 電子，甲得 65.4 g 鋅、丙得 63.5 g 銅：(D) 對。答案 (A)(C)(D)。', 'Per 2 mol e⁻, P gains 65.4 g of zinc and R 63.5 g of copper: (D) true. Answer (A)(C)(D).')]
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
  window.HSC23Exam = {data: DATA, render};
  render();
})();
