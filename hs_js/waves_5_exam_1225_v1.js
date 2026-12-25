/* 駐波、共鳴與都卜勒效應：臺中一中科學班物理科考題解析卡（物9「波的基本性質」併入本課）。介面沿用物1 考題卡。 */
(() => {
  'use strict';
  const L = (zh, en) => ({zh, en});
  const same = s => ({zh: s, en: s});
  const LETTERS = ['A', 'B', 'C', 'D', 'E'];
  const OFFICIAL = L('答案與官方公布答案一致。', 'The answer matches the official key.');
  const DIFF = L('注意：官方公布答案是 (A)(B)。本頁依物理推導標 (B)，(A) 和 v＝fλ 相反，請一起驗算。',
    'Note: the official key is (A)(B). We mark (B) from the physics, because (A) contradicts v = fλ. Please check it for yourselves.');

  /* 114-04 甲點的位移—時間圖（照原卷重畫）：t＝0 在最高點，週期 0.4 s。 */
  const vib = () => {
    const X = t => 90 + (t + 0.1) * 450, Y = y => 140 - y * 80;
    let d = '';
    for (let i = 0; i <= 240; i++) { const t = -0.1 + i * 0.005; d += (i ? 'L' : 'M') + X(t).toFixed(1) + ' ' + Y(Math.cos(2 * Math.PI * t / 0.4)).toFixed(1); }
    let s = `<svg viewBox="0 0 700 290" role="img" aria-label="${tr('甲點鉛直位移對時間圖', 'Vertical displacement of point P against time')}">`;
    s += `<path d="M70 140H660M${X(0)} 260V30" stroke="#f6f3ea" stroke-width="2.5" fill="none"/>`;
    s += `<path d="M668 140l-14 -7v14ZM${X(0)} 22l-7 14h14Z" fill="#f6f3ea"/>`;
    s += `<path d="${d}" fill="none" stroke="#4dd2ff" stroke-width="4.5"/>`;
    [0.2, 0.4, 0.6, 0.8, 1.0].forEach(t => { s += `<path d="M${X(t)} 133v14" stroke="#f6f3ea" stroke-width="2.5"/><text x="${X(t)}" y="256">${t.toFixed(1)}</text>`; });
    s += `<text x="${X(0) - 16}" y="256">0</text><text x="662" y="180">t (s)</text><text x="${X(0) + 110}" y="32">${tr('甲點鉛直位移', 'Displacement of P')}</text>`;
    return s + '</svg>';
  };

  /* 114-10 波剛抵達 a 點的繩形（照原卷重畫，t＝0）。 */
  const front = () => {
    const xa = 320, gap = 70, lam = 4 * gap, y0 = 150, A = 62;
    let d = '';
    for (let x = xa - 1.25 * lam; x <= xa + 0.01; x += 4) d += (d ? 'L' : 'M') + x.toFixed(1) + ' ' + (y0 - A * Math.sin(2 * Math.PI * (xa - x) / lam)).toFixed(1);
    let s = `<svg viewBox="-40 0 740 250" role="img" aria-label="${tr('波向右傳到 a 點，b 到 f 點仍靜止', 'A wave travelling right has just reached a; b to f are still at rest')}">`;
    s += `<path d="M150 ${y0}H680" stroke="#a3b8b0" stroke-width="2.5" fill="none"/>`;
    s += `<path d="${d}" fill="none" stroke="#4dd2ff" stroke-width="4.5"/>`;
    s += `<path d="M150 52H230" stroke="#ffe066" stroke-width="4"/><path d="M244 52l-18 -9v18Z" fill="#ffe066"/>`;
    ['a', 'b', 'c', 'd', 'e', 'f'].forEach((n, i) => { s += `<circle cx="${xa + i * gap}" cy="${y0}" r="8" fill="#ffe066"/><text x="${xa + i * gap}" y="${y0 + 42}">${n}</text>`; });
    return s + '</svg>';
  };

  const DATA = {
    yxt: [{
      id: '114-04', tag: L('114 學年度｜物理科第 4 題', '114 · Physics Q4'), ans: 'B', figure: vib,
      q: L('某生觀測拉緊的水平細繩上行進週期波的傳播，發現繩上相距 1.5 公分的甲、乙兩點，其鉛直位移之和恆為零，而甲點的鉛直位移隨時間 <i>t</i> 的變化如圖所示，則下列此繩波的波速可能為多少？',
        'A periodic wave travels along a taut horizontal string. Two points P and Q, 1.5 cm apart, always have vertical displacements that add to zero. The graph shows the displacement of P against time <i>t</i>. Which could be the wave speed?'),
      opts: ['2 cm/s', '1.5 cm/s', '1.25 cm/s', '1 cm/s', '0.75 cm/s'].map(same),
      hint: L('位移和恆為零代表兩點「反相」。反相的兩點可以相距半個波長，還可以相距幾個？', 'A sum of zero at all times means the two points are in antiphase. Which separations, in wavelengths, give antiphase?'),
      sol: [
        L('位移和恆為零 ⇒ 兩點反相，距離是半波長的奇數倍：1.5 ＝ (n ＋ ½)λ，n ＝ 0、1、2⋯', 'The sum is always zero, so the points are in antiphase: 1.5 = (n + ½)λ with n = 0, 1, 2…'),
        L('所以 λ ＝ 3、1、0.6 cm⋯', 'So λ = 3, 1, 0.6 cm…'),
        L('讀圖：相鄰兩個波峰在 0 與 0.4 s，週期 <b>T ＝ 0.4 s</b>。', 'Neighbouring crests are at 0 and 0.4 s, so <b>T = 0.4 s</b>.'),
        L('v ＝ λ ÷ T ＝ 7.5、2.5、<b>1.5 cm/s</b>⋯，選項中只有 1.5 cm/s。', 'v = λ ÷ T = 7.5, 2.5, <b>1.5 cm/s</b>… Only 1.5 cm/s is listed.')]
    }, {
      id: '115-13', tag: L('115 學年度｜物理科第 13 題（多選）｜與官方答案不同', '115 · Physics Q13 (multiple) · differs from the key'), ans: 'B', multi: true, note: DIFF,
      q: L('下列敘述哪些正確？', 'Which statements are correct?'),
      opts: [L('在固定介質中傳遞波，若要有較長的波長，必需用較快的頻率', 'In a given medium, a longer wavelength requires a higher frequency'),
        L('以相同的入射角（不為 0）對水面照射紅光及藍光，則紅光的折射角會比較大', 'Red and blue light hit water at the same non-zero angle of incidence; red has the larger angle of refraction'),
        L('反射跟折射是粒子沒有而波才有的性質', 'Reflection and refraction are wave properties that particles do not have'),
        L('波長較長的波，其波速較快', 'A wave with a longer wavelength travels faster'),
        L('弦樂器用不同材質的弦，會影響聲波的傳播速度', 'Using strings of different materials changes the speed of the sound wave')],
      hint: L('先分清楚：波速由誰決定？頻率由誰決定？', 'First decide: what sets the wave speed, and what sets the frequency?'),
      sol: [
        L('(A) 錯：同一介質 v 固定，v ＝ fλ，波長要長，頻率要<b>低</b>。代數字：v ＝ 10 m/s，f ＝ 5 Hz 時 λ ＝ 2 m；f ＝ 2 Hz 時 λ ＝ 5 m。', '(A) False: v is fixed and v = fλ, so a longer wavelength needs a <b>lower</b> frequency. With v = 10 m/s: f = 5 Hz gives λ = 2 m, f = 2 Hz gives λ = 5 m.'),
        L('(B) <b>對</b>：水對紅光的折射率較小（約 1.331，藍光約 1.343）。入射角 60° 時，紅光折射角約 40.6°，藍光約 40.1°。複習：<a class="ref-link" href="optics_7.html" target="_blank">光的折射與司乃耳定律</a>。', '(B) <b>True</b>: water has a smaller index for red (about 1.331 against 1.343 for blue). At 60° incidence red refracts at about 40.6°, blue at about 40.1°. Review: <a class="ref-link" href="optics_7.html" target="_blank">Refraction and Snell\'s law</a>.'),
        L('(C) 錯：球打到地面也會反彈，牛頓的微粒說也解釋過反射與折射。複習：<a class="ref-link" href="optics_9.html" target="_blank">光的本質</a>。', '(C) False: a ball bounces too, and Newton\'s particle theory also explained reflection and refraction. Review: <a class="ref-link" href="optics_9.html" target="_blank">The nature of light</a>.'),
        L('(D) 錯：波速主要看介質，不能說波長長就比較快。同一條繩上波長改變，波速不變。（水中紅光較快是色散的特例，不能推廣到所有的波。）', '(D) False: the medium mainly sets the speed. On one string the speed stays the same when the wavelength changes. (Red light being faster in water is dispersion and does not apply to all waves.)'),
        L('(E) 錯：弦的材質改變的是<b>弦上</b>橫波的波速 v ＝ √(F/μ)，因而改變音高；空氣中<b>聲波</b>的速率由空氣決定。', '(E) False: the string material changes the speed of the wave <b>on the string</b>, v = √(F/μ), and so the pitch; the speed of <b>sound</b> in air is set by the air.')]
    }],
    front: [{
      id: '114-10', tag: L('114 學年度｜物理科第 10 題（多選）', '114 · Physics Q10 (multiple)'), ans: 'ADE', figure: front,
      q: L('如圖所示，一細繩上有 a、b、c、d、e、f 六個點，每個點相距 10 cm，六個點原本均靜止。當一列週期波（橫波）以 10 cm/s 的速度沿繩向右傳遞，抵達 a 點時為 <i>t</i> ＝ 0，a 點開始由原來位置向上運動，<i>t</i> ＝ 1 秒時，a 點第一次到達最高位置，則在 4 秒～5 秒這段時間內（不含第 4 秒、第 5 秒）',
        'Six points a to f lie 10 cm apart on a string, all at rest at first. A periodic transverse wave travels right at 10 cm/s and reaches a at <i>t</i> = 0, when a starts to move up. At <i>t</i> = 1 s, a first reaches its highest position. During the interval from 4 s to 5 s (endpoints excluded):'),
      opts: [L('a 點的加速度逐漸增大', 'The acceleration of a gradually increases'),
        L('a 點的速度逐漸增大', 'The speed of a gradually increases'),
        L('c 點回到原位置', 'c returns to its original position'),
        L('d 點向下運動', 'd moves downward'),
        L('f 點保持靜止', 'f stays at rest')],
      hint: L('先求週期。再算每一點幾秒才起跳，到 4～5 秒時它已經動了多久。', 'Find the period first. Then find when each point starts and how long it has been moving during 4–5 s.'),
      sol: [
        L('a 從平衡點到最高點花 1 秒 ＝ T/4，所以 <b>T ＝ 4 s</b>，λ ＝ vT ＝ 40 cm。', 'Going from equilibrium to the top takes 1 s = T/4, so <b>T = 4 s</b> and λ = vT = 40 cm.'),
        L('a 在 4～5 s 剛完成一週期又往上走：離開平衡點，<b>加速度大小變大</b>、速率變小。(A) 對、(B) 錯。', 'During 4–5 s, a has finished one cycle and is rising again: the <b>size of its acceleration grows</b> while its speed drops. (A) true, (B) false.'),
        L('c 距 a 20 cm，t ＝ 2 s 起跳；4～5 s 時已動 2～3 s（T/2～3T/4），在平衡點下方往下走，沒有回到原位置。(C) 錯。', 'c is 20 cm away and starts at 2 s; during 4–5 s it has moved for 2–3 s (T/2 to 3T/4), below equilibrium and going down. (C) false.'),
        L('d 在 t ＝ 3 s 起跳，已動 1～2 s（T/4～T/2），從最高點往下。(D) 對。', 'd starts at 3 s and has moved for 1–2 s (T/4 to T/2), falling from the top. (D) true.'),
        L('f 距 a 50 cm，t ＝ 5 s 波才傳到，區間內仍靜止。(E) 對。', 'f is 50 cm away; the wave arrives only at 5 s, so it is still at rest. (E) true.')]
    }]
  };

  const picked = {}, checked = {};
  const lang = () => (window.tr ? tr('zh', 'en') : 'zh');
  const t = o => o[lang()];
  const esc = s => s;

  function card(q) {
    const sel = picked[q.id] || (picked[q.id] = new Set());
    const done = checked[q.id];
    const multi = q.multi || q.ans.length > 1;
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
    h += '<ol>' + q.sol.map(s => `<li>${t(s)}</li>`).join('') + `</ol><p class="exq-hint">${t(q.note || OFFICIAL)}</p></details></article>`;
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
      if (!q.multi && q.ans.length === 1) { sel.clear(); sel.add(o); } else if (sel.has(o)) sel.delete(o); else sel.add(o);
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
  window.WAV5Exam = {data: DATA, render};
  render();
})();
