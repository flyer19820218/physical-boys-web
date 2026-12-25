/* 物6 動量與衝量：臺中一中科學班考題解析卡。介面沿用化2／物2 樣板。
   考題附圖裁自原卷切圖，去浮水印後改為粉筆色（assets/hs_phy_08/）。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own.');
  const FIG = (name, w, zh, en) => `<img class="exq-fig" src="assets/hs_phy_08/${name}.png?v=20261225" style="max-width:${w}px" alt="${lang() === 'zh' ? zh : en}">`;

  const DATA = {
    tab2: [{
      id: '114-01', tag: L('114 學年度｜物理科第 1 題', '114 · Physics Q1'), ans: 'E',
      q: L('牛頓坐在蘋果樹下，忽然有顆成熟的蘋果從樹上掉落在他頭上，並在接觸 0.1 秒後以 1.0 m/s 的速率向上反彈。假設蘋果的質量為 0.3 公斤，落下的距離為 3.2 公尺，且牛頓的頭施於蘋果的力為定力，則碰撞過程中，牛頓的頭對蘋果的施力為多少牛頓？（重力加速度為 10 m/s<sup>2</sup>）',
        'A 0.3 kg apple falls 3.2 m onto Newton’s head, stays in contact for 0.1 s and bounces up at 1.0 m/s. The force from his head is constant. What is that force? (g = 10 m/s<sup>2</sup>)'),
      opts: [L('2.7 牛頓', '2.7 N'), L('3.0 牛頓', '3.0 N'), L('24 牛頓', '24 N'), L('27 牛頓', '27 N'), L('30 牛頓', '30 N')],
      hint: L('接觸期間蘋果受到哪幾個力？速度變化要注意方向。', 'Which forces act on the apple during contact? Mind the directions of the velocities.'),
      sol: [
        L('撞擊前 v = √(2 × 10 × 3.2) = 8 m/s 向下；撞擊後 1 m/s 向上。', 'Before impact v = √(2 × 10 × 3.2) = 8 m/s down; after it, 1 m/s up.'),
        L('取向上為正：Δp = 0.3 × [1 − (−8)] = 2.7 kg·m/s。', 'Taking up as positive, Δp = 0.3 × [1 − (−8)] = 2.7 kg·m/s.'),
        L('合力 = Δp ÷ Δt = 27 N。合力 = N − mg，所以 N = 27 + 3 = 30 N，選 <b>E</b>。', 'Net force = 27 N = N − mg, so N = 27 + 3 = 30 N. Choose <b>E</b>.')]
    }, {
      id: '113-06', tag: L('113 學年度｜物理科第 6 題', '113 · Physics Q6'), ans: 'C', own: true,
      stem: L('汽車的安全系統判斷車身受到撞擊而急遽減速時，裝在方向盤裡的安全氣囊即會充氣彈出，透過內部氣體的緩衝，配合安全帶的作用，來降低駕駛人受到的衝擊力。下圖為一款汽車安全氣囊的充氣壓力與充氣時間的關係圖（100 kPa 大約為 1 大氣壓）。在駕駛人撞擊到安全氣囊前，必須要有足夠的時間讓安全氣囊至少充氣達飽和壓力的一半以上，才能藉由緩衝達到保護駕駛人的效果。',
        'When a crash is detected, an airbag in the steering wheel inflates and, together with the seat belt, reduces the impact on the driver. The graph shows the inflation pressure against time (100 kPa ≈ 1 atm). The bag must reach at least half its saturation pressure before the driver hits it.'),
      figure: () => FIG('q113_06', 640, '安全氣囊充氣壓力與時間關係圖', 'airbag pressure against inflation time'),
      q: L('根據上圖，開始充氣的安全氣囊，至少約需時多少，可達保護駕駛人的氣壓？', 'About how long after inflation starts is that pressure reached?'),
      opts: [same('10 ms'), same('20 ms'), same('30 ms'), same('40 ms'), same('50 ms')],
      hint: L('先找出飽和壓力，再取一半去讀圖。', 'Find the saturation pressure, halve it, and read the graph.'),
      sol: [
        L('飽和壓力約 260～270 kPa，一半約 130～135 kPa。', 'Saturation is about 260–270 kPa; half is about 130–135 kPa.'),
        L('曲線在約 30 ms 時到達這個壓力，選 <b>C</b>。', 'The curve reaches it at about 30 ms. Choose <b>C</b>.')]
    }, {
      id: '113-07', tag: L('113 學年度｜物理科第 7 題', '113 · Physics Q7'), ans: 'B', own: true,
      stem: L('承第 6 題的安全氣囊題組。', 'Same airbag question group as Q6.'),
      figure: () => FIG('q113_06', 640, '安全氣囊充氣壓力與時間關係圖', 'airbag pressure against inflation time'),
      q: L('質量為 50 kg 的駕駛人在國道開車，以 108 km/h（即 30 m/s）的速度向東前進。假設該車在發生正面撞擊的瞬間，安全帶與車體支撐立即開始施予駕駛人一個固定的水平力，而方向盤的轉軸也立即收縮，致使方向盤向前水平移動，安全氣囊也開始充氣。若駕駛人接觸到氣囊時，其速度為 54 km/h 向東，而安全氣囊充氣恰達飽和壓力的一半，則駕駛人受到的水平定力約為多少？',
        'A 50 kg driver travels east at 108 km/h (30 m/s). At the instant of a head-on crash the seat belt and car body apply a constant horizontal force, the steering column collapses forward, and the airbag starts inflating. When the driver touches the bag he is moving east at 54 km/h and the bag is at half its saturation pressure. About how large is the constant force?'),
      opts: [same('150000 N'), same('25000 N'), same('8880 N'), same('1000 N'), same('250 N')],
      hint: L('「充氣恰達一半」告訴你經過了多少時間。', '“Half saturation” tells you how much time has passed.'),
      sol: [
        L('由第 6 題，經過時間約 30 ms = 0.030 s。', 'From Q6 the elapsed time is about 30 ms = 0.030 s.'),
        L('速度由 30 m/s 降到 15 m/s，Δp = 50 × 15 = 750 kg·m/s（向西）。', 'Speed drops from 30 to 15 m/s: Δp = 50 × 15 = 750 kg·m/s westward.'),
        L('F = Δp ÷ Δt = 750 ÷ 0.030 = 25000 N，選 <b>B</b>。', 'F = Δp ÷ Δt = 750 ÷ 0.030 = 25000 N. Choose <b>B</b>.')]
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
  window.HSXHsPhy08Exam = {data: DATA, render};
  render();
})();
