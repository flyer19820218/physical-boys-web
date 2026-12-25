/* 物5 功、能量與功率（位能與力學能守恆）：臺中一中科學班考題解析卡。介面沿用化2／物2 樣板。
   考題附圖裁自原卷切圖，去浮水印後改為粉筆色（assets/hs_phy_11/）。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own.');
  const FIG = (name, w, zh, en) => `<img class="exq-fig" src="assets/hs_phy_11/${name}.png?v=20261225" style="max-width:${w}px" alt="${lang() === 'zh' ? zh : en}">`;

  const DATA = {
    tab3: [{
      id: '112-03', tag: L('112 學年度｜物理科第 3 題', '112 · Physics Q3'), ans: 'B',
      q: L('下列有關功與能量之敘述，正確的有哪幾項？<br>（甲）作功有正負之分，正功、負功代表功的方向<br>（乙）摩擦力有可能作正功而使物體的動能增加<br>（丙）質量相同的兩物體，其動能僅與速率的平方成正比，而與運動方向無關<br>（丁）重力位能乃重力相互作用之兩物體所共有，可指定任意位置為重力位能為零之處<br>（戊）運動中的物體若力學能不守恆，則力學能可能減少亦可能增加。',
        'Which statements about work and energy are correct?<br>(1) Work can be positive or negative, which shows the direction of the work.<br>(2) Friction may do positive work and increase kinetic energy.<br>(3) For equal masses, kinetic energy depends only on speed squared, not on direction.<br>(4) Gravitational potential energy belongs to the two interacting bodies, and its zero can be chosen anywhere.<br>(5) If mechanical energy is not conserved, it may decrease or increase.'),
      opts: [L('甲乙丙戊', '1, 2, 3, 5'), L('乙丙丁戊', '2, 3, 4, 5'), L('甲乙丁', '1, 2, 4'), L('乙丙丁', '2, 3, 4'), L('丙戊', '3, 5')],
      hint: L('功是向量還是純量？', 'Is work a vector or a scalar?'),
      sol: [
        L('（甲）錯：功是純量，沒有方向。正負表示能量是傳給物體（正）還是從物體取走（負）。', '(1) False: work is a scalar. The sign tells whether energy goes into or out of the body.'),
        L('（乙）對：起跑時地面的靜摩擦力、輸送帶帶動包裹的摩擦力都能使動能增加。（丙）對：K = ½mv<sup>2</sup>。', '(2) True: e.g. a conveyor belt speeding up a parcel. (3) True: K = ½mv<sup>2</sup>.'),
        L('（丁）對：位能屬於系統，零位面可任意指定。（戊）對：外力可以對系統作正功或負功。', '(4) True. (5) True: non-conservative forces can do positive or negative work.'),
        L('故乙、丙、丁、戊正確，選 <b>B</b>。', 'So 2, 3, 4, 5 are correct: <b>B</b>.')]
    }, {
      id: '113-12', tag: L('113 學年度｜物理科第 12 題', '113 · Physics Q12'), ans: 'A', own: true,
      figure: () => FIG('q113_12', 760, '三角形上以輕繩相連的兩小球：圖一在底部靜止，圖二 A 到頂端', 'two balls on a string over a triangle, before and after'),
      q: L('桌子的邊緣放置一個底邊長 60 公分、高 40 公分的三角形。如圖（一）所示，將兩個顆不計大小的小球以輕繩連結靜止放在三角形上，其中 A 球為 3 公斤重；B 球為 5 公斤重。當手放開後，小球開始運動，在某一瞬間 A 球到三角形的最上方，試問這段時間內，系統總動能變化為約多少 kgw·m？',
        'A triangle of base 60 cm and height 40 cm sits at the edge of a table. Two small balls joined by a light string rest on it (figure 1): A weighs 3 kgw and B weighs 5 kgw. They are released, and at one instant A reaches the top. About how much has the total kinetic energy of the system changed, in kgw·m?'),
      opts: [same('1.3 kgw·m'), same('2.4 kgw·m'), same('3.7 kgw·m'), same('4.5 kgw·m'), same('5.2 kgw·m')],
      hint: L('斜邊多長？A 爬到頂端時，B 沿繩移動了多少、下降了多少？', 'How long is each slope? When A reaches the top, how far has B moved and dropped?'),
      sol: [
        L('斜邊長 = √(30<sup>2</sup> + 40<sup>2</sup>) = 50 cm。A 沿斜面走 50 cm，升高 0.4 m。', 'Each slope is √(30<sup>2</sup> + 40<sup>2</sup>) = 50 cm. A slides 50 cm and rises 0.4 m.'),
        L('繩長不變，B 也走 50 cm；B 原本就在右下角（桌緣外），所以鉛直下降 0.5 m。', 'B also moves 50 cm. It starts at the right corner, beyond the table edge, so it falls 0.5 m.'),
        L('不計摩擦，ΔK = 重力作功 = 5 × 0.5 − 3 × 0.4 = 1.3 kgw·m，選 <b>A</b>。', 'Without friction, ΔK = work by gravity = 5 × 0.5 − 3 × 0.4 = 1.3 kgw·m. Choose <b>A</b>.')]
    }, {
      id: '113-13', tag: L('113 學年度｜物理科第 13 題（多選）', '113 · Physics Q13 (multiple)'), ans: 'AB', own: true,
      figure: () => FIG('q113_13', 620, '前端繫彈簧的木塊沿光滑斜面滑下後撞牆', 'block with a spring sliding down a slope into a wall'),
      q: L('一質量為 m 的小木塊，前方繫有一理想彈簧，如圖所示。此系統由光滑斜面頂端自靜止滑下，進入光滑水平面後正向撞上鉛直牆面，彈簧因被壓縮而使木塊減速，並將木塊原本的動能轉換為彈簧位能，之後木塊在某一瞬間停止不動，定義此為終點。木塊自初始靜止至終點的整個過程，木塊下降的鉛直高度為 h，令重力加速度為 g，且過程中力學能守恆、系統到達最大速率前尚未撞上牆面，則下列敘述何者正確？',
        'A small block of mass m carries an ideal spring in front. It slides from rest down a smooth slope onto a smooth floor and hits a vertical wall head-on; the spring compresses until the block momentarily stops (the end point). The block has descended h in total. Mechanical energy is conserved and the maximum speed is reached before touching the wall. Which are correct?'),
      opts: [L('木塊所達到的最大動能為 mgh', 'The maximum kinetic energy is mgh.'),
        L('整個過程中，彈簧對木塊所作的功為負值，且等於 −mgh', 'Over the whole motion the spring does negative work, equal to −mgh.'),
        L('彈簧的彈性位能在終點時比在初始靜止時增加 mgh/2', 'The elastic potential energy at the end has increased by mgh/2.'),
        L('木塊在終點的瞬間，彈簧對牆面的水平作用力量值等於 mg', 'At the end point the spring pushes the wall with a force equal to mg.'),
        L('彈簧被壓縮的過程中，木塊進行等加速運動', 'While the spring compresses, the block has constant acceleration.')],
      hint: L('比較三個時刻：出發、剛到水平面、停住。能量分別在哪裡？', 'Compare three moments: start, reaching the floor, stopping. Where is the energy?'),
      sol: [
        L('出發時只有重力位能 mgh；到水平面、碰牆前全部變成動能，所以最大動能是 mgh。(A) 對。', 'At the start there is mgh of potential energy; on the floor it is all kinetic. (A) is true.'),
        L('終點動能為零，彈性位能 = mgh。整段合力功為零：重力 +mgh、彈簧 −mgh。(B) 對，(C) 錯。', 'At the end all of mgh is elastic energy. Net work is zero: gravity +mgh, spring −mgh. (B) true, (C) false.'),
        L('F = kx，而 mgh = ½kx<sup>2</sup>，所以 F = 2mgh/x，不一定等於 mg。(D) 錯。', 'F = kx and mgh = ½kx<sup>2</sup>, so F = 2mgh/x, not necessarily mg. (D) is false.'),
        L('彈力隨壓縮量改變，不是等加速度。故選 <b>A、B</b>。', 'The spring force changes with compression, so the acceleration does too. Choose <b>A and B</b>.')]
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
  window.HSXHsPhy11Exam = {data: DATA, render};
  render();
})();
