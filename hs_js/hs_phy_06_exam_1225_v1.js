/* 物7 圓周運動（鉛直圓周）：臺中一中科學班考題解析卡。介面沿用化2／物2 樣板。
   考題附圖裁自原卷切圖，去浮水印後改為粉筆色（assets/hs_phy_06/）。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own.');
  const FIG = (name, w, zh, en) => `<img class="exq-fig" src="assets/hs_phy_06/${name}.png?v=20261225" style="max-width:${w}px" alt="${lang() === 'zh' ? zh : en}">`;

  const DATA = {
    tab3: [{
      id: '111-06', tag: L('111 學年度｜物理科第 6 題', '111 · Physics Q6'), ans: 'E', grid: 2,
      stem: L('小明將一小物體自軌道頂端靜止釋放，他利用手機拍攝物體沿軌道滑下的影片，再由 Tracker 軟體分析出物體速率與行經路徑長的函數關係，如下圖所示。',
        'Ming releases a small object from rest at the top of a track, films it, and uses Tracker to plot its speed against the path length travelled.'),
      figure: () => FIG('q111_06', 640, '速率與路徑長關係圖，甲、乙、丙三點', 'speed against path length with points 甲, 乙, 丙'),
      q: L('下列何者是小明最可能使用的軌道？', 'Which track did Ming most likely use?'),
      opts: ['a', 'b', 'c', 'd', 'e'].map(k => ({get zh() { return FIG('q111_06_' + k, 440, '軌道 ' + k.toUpperCase(), 'track ' + k.toUpperCase()); }, get en() { return this.zh; }})),
      hint: L('速率最大的地方在最低處。圖上的兩個「谷」哪一個比較深？', 'Speed is largest at the lowest points. Which of the two dips in the graph is deeper?'),
      sol: [
        L('不計摩擦時，高度愈高速率愈小。速率回到 30 m/s 表示回到同一個最低高度。', 'Without friction, higher means slower. Returning to 30 m/s means returning to the same lowest level.'),
        L('圖上先有一個深谷（爬到較高處），再有一個淺谷（爬到較低處），最後停在 30 m/s。', 'The graph shows a deep dip (a high point), then a shallow dip (a lower point), and ends at 30 m/s.'),
        L('(E) 的圓形軌道比後面的小丘高，順序正確；(D) 順序相反。故選 <b>E</b>。', 'In (E) the loop is higher than the later hill, in the right order; (D) is reversed. Choose <b>E</b>.')]
    }, {
      id: '111-07', tag: L('111 學年度｜物理科第 7 題', '111 · Physics Q7'), ans: 'B',
      stem: L('承第 6 題的題組。', 'Same question group as Q6.'),
      figure: () => FIG('q111_06', 640, '速率與路徑長關係圖，甲、乙、丙三點', 'speed against path length with points 甲, 乙, 丙'),
      q: L('若關係圖上所標示的甲點至乙點為一段傾斜角度固定的軌道，忽略空氣阻力的影響，則小物體在甲點到乙點的過程中所受正向力量值應如何變化？',
        'Between points 甲 and 乙 the track has a fixed slope. Ignoring air drag, how does the normal force on the object change from 甲 to 乙?'),
      opts: [L('愈來愈大', 'increases'), L('保持不變', 'stays the same'), L('愈來愈小', 'decreases'), L('先變大後變小', 'increases then decreases'), L('先變小後變大', 'decreases then increases')],
      hint: L('直線斜面上，垂直斜面方向的加速度是多少？', 'On a straight slope, what is the acceleration perpendicular to the surface?'),
      sol: [
        L('直線斜面上，垂直斜面方向沒有加速度，N = mg cos θ。', 'There is no acceleration perpendicular to a straight slope, so N = mg cos θ.'),
        L('θ 固定，N 就固定，和速率快慢無關。故選 <b>B</b>。', 'θ is fixed, so N is fixed, whatever the speed. Choose <b>B</b>.')]
    }, {
      id: '111-08', tag: L('111 學年度｜物理科第 8 題', '111 · Physics Q8'), ans: 'A',
      stem: L('承第 6 題的題組。', 'Same question group as Q6.'),
      figure: () => FIG('q111_06', 640, '速率與路徑長關係圖，甲、乙、丙三點', 'speed against path length with points 甲, 乙, 丙'),
      q: L('物體沿第 6 題的軌道滑下，若物體在丙點的加速度為 a，則加速度 a 的量值與方向應為何？（g 為重力加速度）',
        'The object slides along the track of Q6. What are the magnitude and direction of its acceleration a at point 丙? (g is the gravitational acceleration)'),
      opts: [L('a ≥ g，方向 ↓', 'a ≥ g, ↓'), L('a ≥ g，方向 ↑', 'a ≥ g, ↑'), L('a &lt; g，方向 ↓', 'a &lt; g, ↓'), L('a &lt; g，方向 ↑', 'a &lt; g, ↑'), L('a ＝ 0，沒有方向', 'a = 0, none')],
      hint: L('丙點在軌道的哪裡？那裡有哪些力，各指向哪邊？', 'Where on the track is 丙? Which forces act there and which way?'),
      sol: [
        L('丙是第一個速率谷，也就是圓形軌道的最高點。', '丙 is the first speed minimum: the top of the loop.'),
        L('最高點時重力向下，軌道在上方，正向力也向下：mg + N = ma。', 'At the top, gravity and the normal force both point down: mg + N = ma.'),
        L('N ≥ 0，所以 a ≥ g，方向指向圓心（向下）。故選 <b>A</b>。', 'N ≥ 0, so a ≥ g, toward the centre (down). Choose <b>A</b>.')]
    }]
  };

  const CSS = `
  .scx{margin-top:22px;border:2px solid var(--rule-color);border-radius:12px;background:rgba(9,20,16,.34);padding:18px 22px;font-size:22px;line-height:1.75;overflow-wrap:anywhere;text-align:left}
  .scx>h3{margin:0 0 8px;font-size:28px;color:var(--chalk-yellow,#ffe066)}
  .scx b{color:var(--chalk-yellow,#ffe066)}
  .scx .exq-hint{color:var(--chalk-muted,#a3b8b0);margin:8px 0;font-size:22px}
  .scx .exq{border-top:2px dashed var(--rule-color);padding:18px 0 10px}
  .scx .exq p{margin:10px 0;font-size:22px}
  .scx .exq li{font-size:22px}
  .scx .exq-tag{display:inline-block;font-weight:700;background:#c084fc;color:#11261f;border-radius:16px;padding:1px 14px}
  .scx .exq-stem{border-left:4px solid var(--chalk-teal,#4dd2ff);padding-left:14px}
  .scx .exq-opts{display:grid;gap:8px;margin:12px 0}
  .scx .exq button{font:700 22px/1.6 'Noto Sans TC','JetBrains Mono',sans-serif;min-height:46px;border-radius:10px;border:2px solid var(--rule-color);background:transparent;color:var(--chalk-white,#f6f3ea);text-align:left;padding:6px 16px;cursor:pointer;touch-action:manipulation}
  .scx .exq button.sel{border-color:var(--chalk-yellow,#ffe066);background:rgba(255,224,102,.16)}
  .scx .exq button.right{border-color:var(--chalk-green,#33cc99);background:rgba(51,204,153,.22)}
  .scx .exq button.wrong{border-color:var(--chalk-coral,#ff8040);background:rgba(255,128,64,.2)}
  .scx .exq button.exq-check{border-color:var(--chalk-teal,#4dd2ff);color:var(--chalk-teal,#4dd2ff);text-align:center}
  .scx .exq-result{display:inline-block;margin-left:14px;font-weight:700;color:var(--chalk-yellow,#ffe066)}
  .scx .exq summary{color:var(--chalk-yellow,#ffe066);font-weight:700;min-height:44px;padding:5px 0;cursor:pointer;font-size:22px}
  .scx .exq ol{padding-inline-start:1.4em}
  .scx img.exq-fig{display:block;width:100%;height:auto;margin:12px auto}
  .scx .exq-opts.exq-g3{grid-template-columns:repeat(3,minmax(0,1fr))}
  .scx .exq-opts.exq-g2{grid-template-columns:repeat(2,minmax(0,1fr))}
  .scx .exq-table{border-collapse:collapse;margin:10px auto;max-width:100%;font-size:22px}
  .scx .exq-table th,.scx .exq-table td{border:2px solid var(--rule-color);padding:4px 14px;text-align:center}
  .scx .exq-table caption{color:var(--chalk-teal,#4dd2ff);font-weight:700;padding:4px}
  @media(max-width:640px){.scx{padding:14px 12px}.scx .exq-result{display:block;margin:6px 0}.scx .exq-opts.exq-g3,.scx .exq-opts.exq-g2{grid-template-columns:minmax(0,1fr)}}`;

  const picked = {}, checked = {};
  const lang = () => (/^en/i.test(document.documentElement.lang) ? 'en' : 'zh');
  const word = (zh, en) => (lang() === 'en' ? en : zh);
  const t = o => o[lang()];

  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = q.ans.length > 1;
    let h = `<article class="exq" data-id="${q.id}"><div class="exq-tag">${t(q.tag)}</div>`;
    if (q.stem) h += `<p class="exq-stem">${t(q.stem)}</p>`;
    if (q.extra) h += q.extra();
    if (q.figure) h += q.figure();
    h += `<p>${t(q.q)}</p><div class="exq-opts${q.grid ? ' exq-g' + q.grid : ''}">` + q.opts.map((o, i) => {
      const letter = LETTERS[i];
      let cls = sel.has(letter) ? 'sel' : '';
      if (done && q.ans.includes(letter)) cls += ' right';
      else if (done && sel.has(letter)) cls += ' wrong';
      return `<button type="button" class="${cls}" data-opt="${letter}" aria-pressed="${sel.has(letter)}">(${letter}) ${t(o)}</button>`;
    }).join('') + '</div>';
    h += `<button type="button" class="exq-check">${word(multi ? '對答案（可複選）' : '對答案', multi ? 'Check (multiple)' : 'Check')}</button>`;
    let msg = '';
    if (done) {
      const ok = [...sel].sort().join('') === q.ans;
      msg = (ok ? word('答對了！', 'Correct! ') : word('正確答案：', 'Answer: ') + q.ans.split('').join('、')) + (q.note ? t(q.note) : '');
    }
    h += `<span class="exq-result" role="status">${msg}</span>`;
    h += `<details><summary>${word('提示', 'Hint')}</summary><p>${t(q.hint)}</p></details>`;
    h += `<details class="exq-sol"><summary>${word('看解析', 'Show solution')}</summary>`;
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol><p class="exq-hint">${t(q.foot || (q.own ? OWN : OFFICIAL))}</p></details></article>`;
    return h;
  }

  const find = id => Object.values(DATA).flat().find(q => q.id === id);
  function render() {
    Object.entries(DATA).forEach(([tab, list]) => {
      const host = document.getElementById('exam-' + tab);
      if (!host) return;
      const open = [...host.querySelectorAll('details')].map(d => d.open);
      host.innerHTML = `<h3>${word('歷屆試題解析｜臺中一中科學班', 'Past exams · Taichung First Senior High science class')}</h3><p class="exq-hint">${word('先選答案按「對答案」，再展開解析。', 'Choose, press Check, then open the solution.')}</p>` + list.map(card).join('');
      host.querySelectorAll('details').forEach((d, i) => { d.open = !!open[i]; });
    });
  }
  document.addEventListener('click', e => {
    const btn = e.target.closest('.scx .exq button');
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
  const style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);
  window.HSXHsPhy06Exam = {data: DATA, render};
  render();
})();
