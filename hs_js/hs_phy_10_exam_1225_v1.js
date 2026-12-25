/* 物5 功、能量與功率（功、動能與功率）：臺中一中科學班考題解析卡。介面沿用化2／物2 樣板。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own.');

  const DATA = {
    tab4: [{
      id: '113-11', tag: L('113 學年度｜物理科第 11 題', '113 · Physics Q11'), ans: 'E', own: true,
      q: L('小米在遊樂園坐摩天輪，假設摩天輪以等速率圓周運動輪轉，則下列敘述何者最佳？', 'Xiaomi rides a Ferris wheel that turns in uniform circular motion. Which statement is best?'),
      opts: [L('從最低點到最高點的過程中，動能皆沒有增加，故重力不作功', 'From the bottom to the top the kinetic energy never increases, so gravity does no work.'),
        L('從最高點到最低點的過程中，動能皆沒有增加，故小米受到摩天輪的作用力不作功', 'From the top to the bottom the kinetic energy never increases, so the force from the wheel does no work.'),
        L('在摩天輪上任何一瞬間，小米受到摩天輪的作用力量值均相同', 'The force from the wheel has the same magnitude at every instant.'),
        L('此摩天輪的運動為等加速度運動', 'The motion has constant acceleration.'),
        L('在摩天輪上任何一瞬間，小米的合力量值均相同', 'The net force on Xiaomi has the same magnitude at every instant.')],
      hint: L('動能不變代表「合力」作的總功是零，不代表每一個力都不作功。', 'Constant kinetic energy means the net work is zero, not that every force does zero work.'),
      sol: [
        L('功能定理：合力作的功等於動能變化。動能不變，只能說重力與摩天輪作用力的功加起來是零。', 'Work–energy theorem: the net work equals the change in kinetic energy. Here the works of gravity and of the wheel add to zero.'),
        L('(A) 上升時重力作負功；(B) 下降時重力作正功，摩天輪的力就作負功。', '(A) Gravity does negative work on the way up. (B) On the way down gravity does positive work, so the wheel does negative work.'),
        L('(C) 最高點 N = mg − mv<sup>2</sup>/r，最低點 N = mg + mv<sup>2</sup>/r，量值不同。(D) 加速度方向一直改變。', '(C) N = mg − mv<sup>2</sup>/r at the top and mg + mv<sup>2</sup>/r at the bottom. (D) The direction of the acceleration keeps changing.'),
        L('(E) 合力就是向心力 mv<sup>2</sup>/r，量值固定。故選 <b>E</b>。', '(E) The net force is the centripetal force mv<sup>2</sup>/r, of fixed size. Choose <b>E</b>.')]
    }],
    tab5: [{
      id: '112-08', tag: L('112 學年度｜物理科第 8 題', '112 · Physics Q8'), ans: 'B',
      q: L('小梁在乘坐登山纜車時，嘗試估算登山纜車的機械效率，從手機定位資訊知道，纜車的起點海拔高度為 530 m，終點的海拔高度為 1070 m，兩地的水平距離為 2080 m。一個纜車運載 20 個人上山的同時，有另一個同樣的纜車與它共用同一個滑輪組，運載 12 個人下山。每個人的體重大約是 60 kgw。從纜車簡介中看到，一個纜車的質量為 600 kg，小梁還用直尺粗測了鋼纜的直徑，約為 2.5 cm。拖動鋼纜的電動機規格表上標明，它的額定功率為 45 kW。管理人員說，在當時那種情況下，電動機的實際功率為額定功率的 60%。實際測得纜車完成一次運輸所用的時間為 8 分鐘。試估算纜車的機械效率約為多少？（註：機械效率是指機械輸出的功與輸入的功之比值）',
        'A cable car climbs from 530 m to 1070 m above sea level over a horizontal distance of 2080 m. One car takes 20 people up while an identical car on the same pulley system takes 12 people down. Each person weighs about 60 kgw and each car has a mass of 600 kg. The cable is about 2.5 cm thick. The motor is rated at 45 kW and was running at 60% of that. One trip takes 8 minutes. Estimate the mechanical efficiency (output work ÷ input work).'),
      opts: [same('5%'), same('20%'), same('35%'), same('50%'), same('65%')],
      hint: L('下山的那一車也在幫忙。系統「淨」抬高了多少質量？', 'The descending car helps. What is the net mass that is raised?'),
      sol: [
        L('上山 600 + 20 × 60 = 1800 kg，下山 600 + 12 × 60 = 1320 kg，淨抬高 480 kg。', 'Up: 600 + 20 × 60 = 1800 kg. Down: 600 + 12 × 60 = 1320 kg. Net mass raised: 480 kg.'),
        L('高度差 1070 − 530 = 540 m，輸出功 = 480 × 9.8 × 540 ≈ 2.54 × 10<sup>6</sup> J。水平距離和鋼纜直徑是多餘資訊。', 'Height gain 540 m: output = 480 × 9.8 × 540 ≈ 2.54 × 10<sup>6</sup> J. The horizontal distance and cable size are not needed.'),
        L('輸入功 = 45000 × 60% × 480 s ≈ 1.30 × 10<sup>7</sup> J。', 'Input = 45000 × 60% × 480 s ≈ 1.30 × 10<sup>7</sup> J.'),
        L('效率 ≈ 2.54 ÷ 13.0 ≈ 0.196，約 20%，選 <b>B</b>。', 'Efficiency ≈ 2.54 ÷ 13.0 ≈ 0.196, about 20%. Choose <b>B</b>.')]
    }, {
      id: '115-04', tag: L('115 學年度｜物理科第 4 題', '115 · Physics Q4'), ans: 'B',
      q: L('小明駕駛一台質量為 1500 kg 的電動車，以 72 km/h（= 20 m/s）的速度行駛。當看到前方紅燈時，他鬆開油門並啟動「動能回收系統」，使車輛減速至完全停止，動能回收系統能將部分能量轉化為電池電能。已知車輛在減速至停止的過程中，空氣阻力與輪胎滾動摩擦力共對車輛做了 −1.0×10<sup>5</sup> J 的功（能量轉為熱能而無法回收）。動能回收系統的能量轉換效率為 60%，忽略其餘能量損失。若該電動車的電池容量為 60 kW·h，則本次回收電量約占電池容量的百分之幾？',
        'A 1500 kg electric car moving at 72 km/h (20 m/s) brakes to a stop using regenerative braking. Air drag and rolling friction do −1.0×10<sup>5</sup> J of work on it (lost as heat). The recovery system is 60% efficient; ignore other losses. The battery holds 60 kW·h. About what percentage of the capacity is recovered?'),
      opts: [same('0.0006%'), same('0.06%'), same('0.03%'), same('0.2%'), same('3.3%')],
      hint: L('先算車子原有的動能，扣掉拿不回來的部分，剩下的才進回收系統。1 kW·h 是幾焦耳？', 'Find the kinetic energy, subtract what cannot be recovered, then apply 60%. How many joules are in 1 kW·h?'),
      sol: [
        L('動能 = ½ × 1500 × 20<sup>2</sup> = 3.0 × 10<sup>5</sup> J。', 'K = ½ × 1500 × 20<sup>2</sup> = 3.0 × 10<sup>5</sup> J.'),
        L('扣掉阻力耗掉的 1.0 × 10<sup>5</sup> J，剩 2.0 × 10<sup>5</sup> J；回收 60% = 1.2 × 10<sup>5</sup> J。', 'After the 1.0 × 10<sup>5</sup> J loss, 2.0 × 10<sup>5</sup> J remains; 60% of it is 1.2 × 10<sup>5</sup> J.'),
        L('60 kW·h = 60 × 3.6 × 10<sup>6</sup> = 2.16 × 10<sup>8</sup> J。比值 ≈ 5.6 × 10<sup>−4</sup> ≈ 0.06%，選 <b>B</b>。', '60 kW·h = 2.16 × 10<sup>8</sup> J. The ratio is about 5.6 × 10<sup>−4</sup> ≈ 0.06%. Choose <b>B</b>.')]
    }, {
      id: '111-04', tag: L('111 學年度｜物理科第 4 題', '111 · Physics Q4'), ans: 'D',
      q: L('下列哪些是屬於能量的單位？', 'Which of these is a unit of energy?'),
      opts: [L('瓦特', 'watt'), L('公斤 · 公尺<sup>2</sup>／秒', 'kg · m<sup>2</sup>/s'), L('安培 · 秒', 'ampere · second'), L('牛頓 · 公尺', 'newton · metre'), L('伏特', 'volt')],
      hint: L('能量和功的單位相同。功怎麼算？', 'Energy has the same unit as work. How is work calculated?'),
      sol: [
        L('功 = 力 × 位移，所以 N · m = J 是能量單位。', 'Work = force × displacement, so N · m = J is energy.'),
        L('瓦特是功率（J/s）；安培 · 秒是電量（庫侖）；伏特是每庫侖的能量（J/C）。', 'The watt is power (J/s), A · s is charge (coulomb), and the volt is energy per coulomb (J/C).'),
        L('能量的基本單位是 kg · m<sup>2</sup>/s<sup>2</sup>，(B) 少了一個「每秒」。故選 <b>D</b>。', 'Energy is kg · m<sup>2</sup>/s<sup>2</sup>; (B) is missing a “per second”. Choose <b>D</b>.')]
    }, {
      id: '111-05', tag: L('111 學年度｜物理科第 5 題', '111 · Physics Q5'), ans: 'C',
      note: L('（官方公布答案；依單位換算應為 E，見解析）', ' (official key; the units give E, see the solution)'),
      stem: L('隨著全球氣候變遷的加劇，減少碳排放為首要目標。台灣政府訂定 2025 年「能源轉型」計畫，預計將再生能源提升至整體能源占比的 20%，其中太陽能光電扮演十分吃重的角色。裝置容量（installed capacity）是指該設備出廠時，所設計滿載（百分之百全力發電）時的最大值。但裝置容量並不代表發電量，發電量在家戶中通常以「度」（kWh）為單位，除了裝置容量，還需加上累積時間的概念。無論是哪一種發電設備都無法全年不休，因此預估機組可發電量時，乘上容量因數會較為準確。容量因數＝設備全年總發電量 ÷（裝置容量 × 全年時數）。（原卷題組節錄）',
        'Capacity factor = annual generation ÷ (installed capacity × hours in a year). Installed capacity is the maximum output at full load; generation is measured in kWh. (Excerpt from the question group.)'),
      extra: () => {
        const zh = lang() === 'zh';
        const rows = zh ? ['110 年底裝置容量（原卷表 1 節錄）', '發電方式', '裝置容量（千瓩）', '太陽光電', '風力', '原卷表 2｜發電機組的容量因數', '類別', '燃煤', '燃氣', '核能', '太陽能', '風力'] :
          ['Installed capacity, end of 2021 (excerpt)', 'Source', 'Capacity (thousand kW)', 'Solar PV', 'Wind', 'Average capacity factors', 'Type', 'Coal', 'Gas', 'Nuclear', 'Solar', 'Wind'];
        return `<table class="exq-table"><caption>${rows[0]}</caption><tr><th>${rows[1]}</th><th>${rows[2]}</th></tr><tr><td>${rows[3]}</td><td>7,700</td></tr><tr><td>${rows[4]}</td><td>1,033</td></tr></table>` +
          `<table class="exq-table"><caption>${rows[5]}</caption><tr><th>${rows[6]}</th>${rows.slice(7).map(r => `<th>${r}</th>`).join('')}</tr><tr><td>${zh ? '容量因數' : 'Factor'}</td><td>75%</td><td>60%</td><td>90%</td><td>14%</td><td>27%</td></tr></table>`;
      },
      q: L('請由上述資料，求出 110 年我國太陽光電發電機組發電量約為多少百萬度？', 'About how many million kWh did solar PV generate that year?'),
      opts: [same('0.026'), same('0.4'), same('9.5'), same('67'), same('9500')],
      hint: L('先把「千瓩」換成 kW，再乘全年時數與容量因數。最後看清楚題目問的是「百萬度」。', 'Convert thousand kW to kW, multiply by the hours in a year and the capacity factor, then express it in millions of kWh.'),
      sol: [
        L('裝置容量 7,700 千瓩 = 7.7 × 10<sup>6</sup> kW。', 'Capacity: 7,700 thousand kW = 7.7 × 10<sup>6</sup> kW.'),
        L('發電量 = 7.7 × 10<sup>6</sup> × 8760 h × 14% ≈ 9.44 × 10<sup>9</sup> 度。', 'Generation = 7.7 × 10<sup>6</sup> × 8760 h × 14% ≈ 9.44 × 10<sup>9</sup> kWh.'),
        L('1 百萬度 = 10<sup>6</sup> 度，所以約 <b>9443 百萬度</b>，最接近 (E) 9500。', 'In millions of kWh that is about <b>9443</b>, closest to (E) 9500.'),
        L('官方公布答案是 (C) 9.5。9.5 是以「十億度」表示時的數字，和題目問的單位不同。作答時要以單位換算為準。', 'The official key is (C) 9.5, which is the value in billions of kWh, not the unit asked. Trust the unit conversion.')],
      foot: L('本卡對答案依官方公布的 (C)；依題目單位推導應為 (E)，待老師確認。', 'This card follows the official (C); our unit analysis gives (E). Awaiting the teacher’s check.')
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
  window.HSXHsPhy10Exam = {data: DATA, render};
  render();
})();
