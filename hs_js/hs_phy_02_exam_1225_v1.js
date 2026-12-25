/* 物1 直線運動：臺中一中科學班物理科考題解析卡（原題、五選項、含多選）。樣式沿用化2 考題卡。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const OWN = L('此題沒有官方答案，解析為自行推導，待老師核對。', 'No official key is available; this solution is our own and awaits the teacher\'s check.');

  const quake = () => '<img class="exq-fig" src="assets/hs_phy_02/q113_02_wave.png" alt="' +
    tr('宜蘭市監測站的地動加速度對時間圖，P 波與 S 波抵達時刻以箭頭標示', 'Ground acceleration against time at Yilan, with arrows marking the P and S wave arrivals') + '">';

  /* 115-08 解析圖：位置—時間圖。時間 0＝平常放學時刻，父親單程取 30 分鐘（只影響畫法，不影響答案）。 */
  const pickup = () => {
    const X = t => 110 + (t + 40) * 8, Y = d => 320 - d * 250;
    const line = (pts, color, extra) => `<path d="M${pts.map(p => X(p[0]) + ' ' + Y(p[1])).join('L')}" fill="none" stroke="${color}" stroke-width="5" ${extra || ''}/>`;
    const txt = (x, y, s, color) => `<text x="${x}" y="${y}"${color ? ` style="fill:${color}"` : ''}>${s}</text>`;
    let s = `<svg viewBox="0 0 700 420" role="img" aria-label="${tr('父親與女兒的位置對時間圖', 'Position against time for father and daughter')}">`;
    [-40, -30, -10, 0, 20, 30].forEach(t => {
      s += `<path d="M${X(t)} ${Y(0)}V${Y(1)}" stroke="#a3b8b0" stroke-opacity=".35" stroke-dasharray="5 5" fill="none"/>`;
      s += txt(X(t), 352, t > 0 ? '+' + t : String(t).replace('-', '−'));
    });
    s += `<path d="M${X(-40)} ${Y(1) - 20}V${Y(0)}H${X(30) + 16}" stroke="#f6f3ea" stroke-width="3" fill="none"/>`;
    s += txt(66, Y(1) + 8, tr('學校', 'School')) + txt(66, Y(0) + 8, tr('家', 'Home'));
    s += line([[-30, 0], [0, 1], [30, 0]], '#4dd2ff', 'stroke-dasharray="12 9"');
    s += line([[-30, 0], [-10, 2 / 3], [10, 0]], '#4dd2ff');
    s += line([[-40, 1], [-10, 2 / 3], [10, 0]], '#ffe066', 'stroke-opacity=".92"');
    s += `<circle cx="${X(-10)}" cy="${Y(2 / 3)}" r="9" fill="#ff8040"/>`;
    s += txt(X(-10), Y(2 / 3) + 44, tr('上車', 'Pick-up'), '#ff8040');
    s += txt(X(0), Y(1) - 16, tr('平常', 'Usual'), '#4dd2ff') + txt(X(-33), Y(1) - 16, tr('女兒走路', 'Walking'), '#ffe066');
    s += txt(390, 396, tr('時間（分），0＝平常放學', 'Time (min); 0 = usual dismissal'));
    return s + '</svg>';
  };

  const DATA = {
    tab3: [{
      id: '114-09', tag: L('114 學年度｜物理科第 9 題（多選）', '114 · Physics Q9 (multiple)'), ans: 'CE',
      q: L('某人沿一直線以 <i>v</i> 的速率由甲地跑到乙地，立即再以另一速率 <i>v</i>′（<i>v</i> ≠ <i>v</i>′）由乙地跑回甲地，設此人來回一趟的平均速率為 <i>u</i>，下列哪些敘述正確？',
        'A runner goes in a straight line from P to Q at speed <i>v</i> and at once runs back at a different speed <i>v</i>′. The average speed for the round trip is <i>u</i>. Which statements are correct?'),
      opts: ['u ＞ 2v', 'u ＝ 2v', 'u ＜ 2v', 'u ＞ (v＋v′)/2', 'u ＜ (v＋v′)/2'].map(same),
      hint: L('平均速率＝總路程 ÷ 總時間。兩段路程相同，時間不同。', 'Average speed = total distance ÷ total time. The two legs are equally long but take different times.'),
      sol: [
        L('設單程距離 d：u = 2d ÷ (d/v + d/v′) = <b>2vv′/(v + v′)</b>。', 'With one-way distance d: u = 2d ÷ (d/v + d/v′) = <b>2vv′/(v + v′)</b>.'),
        L('u = 2v × v′/(v + v′)，而 v′/(v + v′) 小於 1，故 <b>u ＜ 2v</b>，(C) 正確。去程就花了 d/v，回程再快，來回平均也到不了 2v。', 'u = 2v × v′/(v + v′) and the fraction is less than 1, so <b>u &lt; 2v</b>: (C). The first leg alone takes d/v.'),
        L('(v + v′)/2 − u = (v − v′)² ÷ [2(v + v′)] ＞ 0，故 <b>u ＜ (v + v′)/2</b>，(E) 正確。', '(v + v′)/2 − u = (v − v′)² ÷ [2(v + v′)] &gt; 0, so <b>u &lt; (v + v′)/2</b>: (E).'),
        L('直覺：跑得慢的那一段花的時間比較久，平均值會被慢的速率拉低。', 'The slower leg lasts longer, so it pulls the average down.')]
    }, {
      id: '113-08', tag: L('113 學年度｜物理科第 8 題', '113 · Physics Q8'), ans: 'B', own: true,
      q: L('有一個火車司機從早上開始工作，他的行車路線皆是固定路線。若他開車的速率是 40 km/hr，則他會在 13：00 到終點；若開車速率是 60 km/hr，則在 11：00 到終點。試問他要在 12：00 到終點，則車速要多少？',
        'A train driver starts in the morning on a fixed route. At 40 km/h he arrives at 13:00; at 60 km/h he arrives at 11:00. What speed makes him arrive at 12:00?'),
      opts: ['43 km/hr', '48 km/hr', '50 km/hr', '53 km/hr', '58 km/hr'].map(s => L(s, s.replace('km/hr', 'km/h'))),
      hint: L('路線固定，距離相同。兩種速率花的時間差 2 小時。', 'The distance is the same, and the two travel times differ by 2 hours.'),
      sol: [
        L('設路線長 D：D/40 − D/60 = 2，得 D/120 = 2，<b>D = 240 km</b>。', 'D/40 − D/60 = 2 gives D/120 = 2, so <b>D = 240 km</b>.'),
        L('以 40 km/hr 要開 6 小時、13：00 到，所以 07：00 出發。', 'At 40 km/h the trip takes 6 h and ends at 13:00, so he leaves at 07:00.'),
        L('12：00 到要開 5 小時：240 ÷ 5 = <b>48 km/hr</b>。', 'To arrive at 12:00 he has 5 h: 240 ÷ 5 = <b>48 km/h</b>.'),
        L('陷阱：時間取中間，速率不是取 40 與 60 的平均 50，因為時間和速率成反比。', 'Trap: the time is halfway but the speed is not 50, because time is inversely proportional to speed.')]
    }],
    tab4: [{
      id: '113-14', tag: L('113 學年度｜物理科第 14 題（多選）', '113 · Physics Q14 (multiple)'), ans: 'AD', own: true,
      q: L('運河是人工開鑿可以行船進行水上運輸的水道。若有一艄貨輪在直線型的運河上運貨，此貨輪在河水靜止時的速率是 V。當河水一直有固定流速 X 時，若有一艄貨輪的航程是從起點開到終點，再從終點開回起點。試問下列敘述何者正確？',
        'A cargo ship moves at speed V in still water on a straight canal. The water now flows steadily at speed X. The ship sails from start to finish and back. Which statements are correct?'),
      opts: [L('完成此航程所花費的時間，在河水有流速（即 X＞0）的情況必大於河水靜止（即 X＝0）的情況', 'The round trip with a current (X &gt; 0) always takes longer than in still water'),
        L('完成此航程所花費的時間，在河水有流速（即 X＞0）的情況必小於河水靜止（即 X＝0）的情況', 'With a current it always takes less time than in still water'),
        L('完成此航程所花費的時間，在河水有流速（即 X＞0）的情況可能大於也可能小於河水靜止（即 X＝0）的情況', 'With a current it may take more or less time than in still water'),
        L('要完成此航程，V 一定要大於 X', 'To complete the trip, V must be greater than X'),
        L('要完成此航程，V 可以小於 X', 'The trip can be completed with V less than X')],
      hint: L('順流對地速率 V＋X，逆流 V－X。兩段路一樣長，時間一樣嗎？', 'Ground speed is V + X downstream and V − X upstream. Do the equal legs take equal times?'),
      sol: [
        L('回程要逆流前進，對地速率 V − X 必須大於 0，故 <b>V ＞ X</b>：(D) 正確、(E) 錯。', 'One leg is upstream, so V − X must be positive: <b>V &gt; X</b>. (D) is true, (E) false.'),
        L('單程長 L：t = L/(V + X) + L/(V − X) = 2LV/(V² − X²)。', 'With one-way length L: t = L/(V + X) + L/(V − X) = 2LV/(V² − X²).'),
        L('靜水時 t₀ = 2L/V。t/t₀ = V²/(V² − X²) ＞ 1，所以有水流<b>一定比較久</b>：(A) 正確。', 'In still water t₀ = 2L/V, and t/t₀ = V²/(V² − X²) &gt; 1, so a current <b>always costs time</b>: (A).'),
        L('直覺：順流省下的時間比較少，因為快的那段很快就走完；逆流多花的時間比較長。', 'The fast downstream leg is short-lived, so it saves less time than the slow upstream leg costs.')]
    }],
    tab5: [{
      id: '113-02', tag: L('113 學年度｜物理科第 2 題', '113 · Physics Q2'), ans: 'C', own: true, figure: quake,
      q: L('地震預警是利用P波與S波的速度差，透過偵測首先到達的P波來判斷地震規模，在振動強烈的S波到達前的時間內發出預警。2021年2月7日發生芮氏規模6.1的地震，許多民眾手機收到多次國家級警報。該地震震源在臺灣東部外海，深度約為112 km。宜蘭市地震監測站（距震源直線距離約為141 km）測得地動加速度對時間的關係，如圖所示，圖中第0秒為地震起始時間。若宜蘭市預警系統可在P波抵達後的7秒內就完成判斷並發出預警至各縣市，則對於距震源直線距離約215 km之苗栗市，可提供的應變時間約為幾秒？（假設P波與S波的波速固定，且都由震源直線傳播到地表上的各地點。）',
        'Earthquake early warning uses the speed difference between P and S waves. A magnitude 6.1 quake struck off eastern Taiwan at a depth of about 112 km. The graph shows ground acceleration at Yilan, 141 km in a straight line from the focus, with t = 0 at the start of the quake. If Yilan issues a warning within 7 s of the P wave arriving, about how many seconds of response time does Miaoli, 215 km from the focus, get? (Wave speeds are constant and the waves travel straight from the focus.)'),
      opts: ['7', '14', '26', '33', '37'].map(same),
      hint: L('先從圖讀出 P 波、S 波到宜蘭各花幾秒。警報發出後，S 波還要多久才到苗栗？', 'Read the P and S arrival times at Yilan. After the warning is sent, how long until the S wave reaches Miaoli?'),
      sol: [
        L('讀圖：P 波約第 23 秒、S 波約第 37 秒到宜蘭。', 'From the graph the P wave reaches Yilan at about 23 s and the S wave at about 37 s.'),
        L('警報在第 23 + 7 = <b>30 秒</b>發出。', 'The warning is sent at 23 + 7 = <b>30 s</b>.'),
        L('波速固定，S 波到苗栗的時間和距離成正比：37 × 215/141 ≈ <b>56 秒</b>。', 'At constant speed the S-wave travel time is proportional to distance: 37 × 215/141 ≈ <b>56 s</b>.'),
        L('應變時間 = 56 − 30 ≈ <b>26 秒</b>。深度 112 km 是多給的資料，題目已直接給直線距離。', 'Response time = 56 − 30 ≈ <b>26 s</b>. The 112 km depth is not needed: the straight-line distances are given.')]
    }, {
      id: '115-08', tag: L('115 學年度｜物理科第 8 題', '115 · Physics Q8'), ans: 'C', solFigure: pickup,
      q: L('父親每天準時在放學時間到校門口接女兒回家。某天學校提早放學，女兒就直接走路回家，中途遇到父親的車就立刻上車，此時女兒剛好走了 30 分鐘。父親讓女兒上車後就立刻調頭回家，而他們比平常早 20 分鐘到家。請問學校提早多久放學？（假設車子與女兒的速率為定值，且上車、調頭等動作皆不花時間）',
        'A father meets his daughter at the school gate exactly at dismissal time every day. One day school ends early and she walks home at once. She gets into the car when they meet, after walking for 30 minutes. He turns round immediately and they reach home 20 minutes earlier than usual. How early did school end? (Both speeds are constant; getting in and turning take no time.)'),
      opts: ['20', '30', '40', '50', '60'].map(n => L(n + ' 分鐘', n + ' min')),
      hint: L('不要算女兒走多遠。改看父親的車：今天比平常少開了哪一段？', 'Do not work out how far she walked. Watch the car: which part of its usual drive did it skip today?'),
      sol: [
        L('父親照平常時間出門，卻早 20 分鐘到家，表示車子今天<b>少開了 20 分鐘</b>。', 'He left home at the usual time and got back 20 minutes early, so the car <b>drove 20 minutes less</b>.'),
        L('少掉的是「上車地點 → 學校」的去和回，車速固定，所以單程各少 10 分鐘。', 'It skipped the stretch from the pick-up point to school and back, 10 minutes each way.'),
        L('也就是說，上車時刻比平常放學時刻<b>早 10 分鐘</b>。', 'So the pick-up happened <b>10 minutes before</b> the usual dismissal time.'),
        L('女兒在上車前已走了 30 分鐘，學校提早 30 + 10 = <b>40 分鐘</b>放學。', 'She had already walked for 30 minutes, so school ended 30 + 10 = <b>40 minutes</b> early.')]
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
  window.HSP02Exam = {data: DATA, render};
  render();
})();
