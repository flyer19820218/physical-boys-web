/* 化9 兩座動手做：混合兩杯算 pH、自己配鹽猜酸鹼性 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, rgba, fitText: t, line, vec, box, ion, beaker} = C20;
  const $ = id => document.getElementById(id);
  const ctx = i => $('lab' + i).getContext('2d');
  const clear = c => { c.fillStyle = W5.COL.bg; c.fillRect(0, 0, 960, 360); };
  const resets = [], paints = [];
  document.addEventListener('motiontab', () => resets.forEach(f => f()));
  document.addEventListener('langchange', () => paints.forEach(f => f()));

  function row(tab, labels, onPick) {
    const r = document.createElement('div'); r.className = 'lab-row'; r.setAttribute('role', 'group');
    const bs = labels.map((_, i) => {
      const x = document.createElement('button'); x.type = 'button'; x.onclick = () => onPick(i);
      r.appendChild(x); return x;
    });
    $('ctl' + tab).appendChild(r);
    return (sel) => bs.forEach((x, i) => {
      x.textContent = typeof labels[i] === 'function' ? labels[i]() : labels[i];
      if (sel !== undefined) x.setAttribute('aria-pressed', String(i === sel));
    });
  }

  const KIND = [() => tr('酸性', 'Acidic'), () => tr('中性', 'Neutral'), () => tr('鹼性', 'Basic')];
  const kindOf = pH => pH < 6.8 ? 0 : pH > 7.2 ? 2 : 1;
  const tint = pH => pH < 6.8 ? o : pH > 7.2 ? b : g;
  /* pH 尺：0～14 */
  function scale(c, z, pH) {
    const x0 = 80, x1 = 880, X = v => x0 + (x1 - x0) * v / 14;
    const gr = c.createLinearGradient(x0, 0, x1, 0);
    gr.addColorStop(0, o); gr.addColorStop(0.5, g); gr.addColorStop(1, b);
    box(c, x0, z, x1 - x0, 14, null, gr, 7);
    for (let v = 0; v <= 14; v += 1) t(c, String(v), X(v), z + 34, 22, d, 50);
    if (pH !== null) {
      const x = X(Math.max(0, Math.min(14, pH)));
      c.beginPath(); c.moveTo(x, z - 2); c.lineTo(x - 13, z - 22); c.lineTo(x + 13, z - 22); c.closePath(); c.fillStyle = y; c.fill();
    }
  }

  /* ── 3 混合兩杯 ── */
  (() => {
    const c = ctx(3);
    const SOL = [
      {zh: '鹽酸 pH 2', en: 'HCl pH 2', pH: 2}, {zh: '鹽酸 pH 3', en: 'HCl pH 3', pH: 3}, {zh: '鹽酸 pH 5', en: 'HCl pH 5', pH: 5},
      {zh: '純水', en: 'Water', pH: 7}, {zh: 'NaOH pH 11', en: 'NaOH pH 11', pH: 11}, {zh: 'NaOH pH 12', en: 'NaOH pH 12', pH: 12}
    ];
    const VOL = [1, 9, 99, 999];
    const S = {a: 1, va: 0, b: 4, vb: 0, guess: null};
    const fresh = () => { S.guess = null; paint(); };
    const ar = row(3, SOL.map(s => () => tr('甲：', 'A: ') + tr(s.zh, s.en)), i => { S.a = i; fresh(); });
    const avr = row(3, VOL.map(v => () => tr('甲 ', 'A ') + v + ' mL'), i => { S.va = i; fresh(); });
    const br = row(3, SOL.map(s => () => tr('乙：', 'B: ') + tr(s.zh, s.en)), i => { S.b = i; fresh(); });
    const bvr = row(3, VOL.map(v => () => tr('乙 ', 'B ') + v + ' mL'), i => { S.vb = i; fresh(); });
    const gr = row(3, KIND.map(k => () => tr('猜', 'Guess: ') + k()), i => { S.guess = i; paint(); });
    /* 淨濃度 c = [H⁺] − [OH⁻]（加鹼為負），再和水的解離一起解 */
    const net = pH => 10 ** -pH - 10 ** (pH - 14);
    const solve = k => { const s = Math.sqrt(k * k + 4e-14); return -Math.log10(k >= 0 ? (k + s) / 2 : 2e-14 / (s - k)); };
    const sci = v => { const e = Math.floor(Math.log10(v)); return (v / 10 ** e).toFixed(1) + '×10' + String(e).replace(/./g, ch => '⁻⁰¹²³⁴⁵⁶⁷⁸⁹'['-0123456789'.indexOf(ch)]); };
    function paint() {
      const A = SOL[S.a], B = SOL[S.b], va = VOL[S.va], vb = VOL[S.vb], V = va + vb;
      const k = (net(A.pH) * va + net(B.pH) * vb) / V, pH = solve(k), done = S.guess !== null;
      const kind = Math.abs(k) < 1e-12 ? 1 : k > 0 ? 0 : 2; /* 依剩下的 H⁺ 或 OH⁻ 判斷，極稀的酸仍算酸 */
      ar(S.a); avr(S.va); br(S.b); bvr(S.vb); gr(done ? S.guess : -1);
      clear(c);
      const cup = (x, s, v, name) => {
        t(c, name + tr(s.zh, s.en), x + 55, 28, 22, tint(s.pH), 230);
        beaker(c, x, 52, 110, 110, 0.25 + 0.65 * Math.log10(v + 1) / 3, tint(s.pH));
        t(c, v + ' mL', x + 55, 186, 24, w, 150);
      };
      cup(100, A, va, tr('甲：', 'A: '));
      t(c, '＋', 300, 110, 42, d, 60);
      cup(385, B, vb, tr('乙：', 'B: '));
      vec(c, 540, 110, 610, 110, d, 5);
      beaker(c, 660, 40, 160, 135, 0.65, done ? [o, g, b][kind] : d);
      t(c, done ? 'pH ≈ ' + pH.toFixed(2) : 'pH = ?', 740, 118, 32, y, 150);
      t(c, tr('共 ', 'Total ') + V + ' mL', 740, 196, 24, w, 200);
      let calc = tr('先猜混合後是酸性、中性還是鹼性。', 'First guess: acidic, neutral or basic?');
      if (done) {
        if (Math.abs(k) < 1e-12) calc = tr('H⁺ 和 OH⁻ 剛好一樣多：中性。', 'Equal H⁺ and OH⁻: neutral.');
        else if (Math.abs(k) < 1e-6) calc = tr('酸鹼很稀，水本身的解離也要算進去。', 'So dilute that the ions from water also count.');
        else calc = (k > 0 ? tr('剩下的 [H⁺] = ', 'Excess [H⁺] = ') : tr('剩下的 [OH⁻] = ', 'Excess [OH⁻] = ')) + sci(Math.abs(k)) + ' M';
      }
      t(c, calc, 480, 240, 26, b, 900);
      scale(c, 292, done ? pH : null);
      $('out3').textContent = !done ? '' : (S.guess === kind ? tr('猜對了！', 'Correct! ') : tr('再看看。', 'Not quite. ')) + tr('混合後是', 'The mixture is ') + KIND[kind]() + (LANG === 'en' ? '.' : '。');
    }
    paints.push(paint);
    resets.push(() => { Object.assign(S, {a: 1, va: 0, b: 4, vb: 0, guess: null}); paint(); });
    paint();
  })();

  /* ── 4 自己配鹽 ── */
  (() => {
    const c = ctx(4);
    const CAT = [{k: 'Na+', s: 'Na⁺'}, {k: null, s: 'K⁺'}, {k: 'NH4+', s: 'NH₄⁺'}];
    const AN = [{k: 'Cl-', s: 'Cl⁻'}, {k: null, s: 'NO₃⁻'}, {k: 'Ac-', s: 'CH₃COO⁻'}, {k: 'CO3-', s: 'CO₃²⁻'}, {k: 'HCO3-', s: 'HCO₃⁻'}];
    const NAME = [
      ['NaCl', 'NaNO₃', 'CH₃COONa', 'Na₂CO₃', 'NaHCO₃'],
      ['KCl', 'KNO₃', 'CH₃COOK', 'K₂CO₃', 'KHCO₃'],
      ['NH₄Cl', 'NH₄NO₃', 'CH₃COONH₄', '(NH₄)₂CO₃', 'NH₄HCO₃']
    ];
    const PH = [[7.0, 7.0, 8.9, 11.6, 8.3], [7.0, 7.0, 8.9, 11.6, 8.3], [5.1, 5.1, 7.0, 9.2, 7.8]];
    const S = {c: 0, a: 2, guess: null};
    const cr = row(4, CAT.map(x => x.s), i => { S.c = i; S.guess = null; paint(); });
    const ar = row(4, AN.map(x => x.s), i => { S.a = i; S.guess = null; paint(); });
    const gr = row(4, KIND.map(k => () => tr('猜', 'Guess: ') + k()), i => { S.guess = i; paint(); });
    function ball(x, z, spec) {
      if (spec.k) return ion(c, spec.k, x, z, 1.15);
      const col = spec.s.includes('⁺') ? o : b;
      c.beginPath(); c.arc(x, z, 36, 0, Math.PI * 2); c.fillStyle = col; c.fill();
      t(c, spec.s, x, z, 24, '#0d201a', 70);
    }
    function paint() {
      const C = CAT[S.c], A = AN[S.a], pH = PH[S.c][S.a], done = S.guess !== null;
      cr(S.c); ar(S.a); gr(done ? S.guess : -1);
      clear(c);
      t(c, NAME[S.c][S.a], 480, 34, 36, y, 600);
      ball(250, 105, C); ball(710, 105, A);
      const catAct = S.c === 2, anAct = S.a >= 2;
      t(c, !done ? '?' : catAct ? tr('把 H⁺ 給水', 'gives H⁺ to water') : tr('不和水反應', 'no reaction'), 250, 182, 24, done && catAct ? o : d, 330);
      t(c, !done ? '?' : anAct ? tr('向水收 H⁺', 'takes H⁺ from water') : tr('不和水反應', 'no reaction'), 710, 182, 24, done && anAct ? b : d, 330);
      let verdict = tr('先拆成兩個離子，各自會不會和水反應？', 'Split into ions: does each react with water?');
      if (done) {
        if (!catAct && !anAct) verdict = tr('兩邊都不反應：中性', 'Neither reacts: neutral');
        else if (catAct && !anAct) verdict = tr('只有陽離子給 H⁺：酸性', 'Only the cation gives H⁺: acidic');
        else if (!catAct) verdict = tr('只有陰離子收 H⁺：鹼性', 'Only the anion takes H⁺: basic');
        else verdict = S.a === 2 ? tr('兩邊程度相當：約中性', 'Both react about equally: near neutral') : tr('兩邊都反應，陰離子較強：鹼性', 'Both react, the anion more: basic');
      }
      t(c, verdict, 480, 235, 28, done ? tint(pH) : w, 900);
      scale(c, 292, done ? pH : null);
      $('out4').textContent = !done ? '' : (S.guess === kindOf(pH) ? tr('猜對了！', 'Correct! ') : tr('再看看。', 'Not quite. ')) + NAME[S.c][S.a] + tr('：0.1 M 時 pH 約 ', ': pH ≈ ') + pH.toFixed(1);
    }
    paints.push(paint);
    resets.push(() => { S.c = 0; S.a = 2; S.guess = null; paint(); });
    paint();
  })();
})();
