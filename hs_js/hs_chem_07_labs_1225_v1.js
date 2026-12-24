/* 四座動手做：反應熱與黑斯定律 */
(() => {
  'use strict';
  const {w, d, b, y, o, g, k, rgba, fitText: t, line, vec, box} = C07;
  const $ = id => document.getElementById(id);
  const ctx = i => $('lab' + i).getContext('2d');
  const clear = c => { c.fillStyle = W5.COL.bg; c.fillRect(0, 0, 960, 330); };
  const sg = v => (v < 0 ? '−' : v > 0 ? '+' : '') + Math.abs(v);
  const resets = [], paints = [];
  document.addEventListener('motiontab', () => resets.forEach(f => f()));
  document.addEventListener('langchange', () => paints.forEach(f => f()));

  /* 一列按鈕：labels 可為函式（換語言時重寫） */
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

  /* ── 2 先猜熱量 ── */
  (() => {
    const c = ctx(2), MOL = [0.5, 1, 2, 3], H = [286, 242];
    const S = {m: 2, s: 0, guess: null};
    const opts = () => { const q = MOL[S.m] * H[S.s]; return [[q, q / 2, q * 2], [q / 2, q * 2, q], [q * 2, q, q / 2], [q / 2, q, q * 2]][S.m]; };
    const mr = row(2, MOL.map(v => v + ' mol H₂'), i => { S.m = i; S.guess = null; paint(); });
    const sr = row(2, [() => tr('生成液態水', 'Liquid water'), () => tr('生成水蒸氣', 'Steam')], i => { S.s = i; S.guess = null; paint(); });
    const gr = row(2, [0, 1, 2].map(i => () => tr('猜 ', 'Guess ') + opts()[i] + ' kJ'), i => { S.guess = i; paint(); });
    function paint() {
      const n = MOL[S.m], h = H[S.s], q = n * h, done = S.guess !== null, right = done && opts()[S.guess] === q;
      mr(S.m); sr(S.s); gr(done ? S.guess : -1);
      clear(c);
      const state = S.s ? '(g)' : '(l)';
      const co = v => (v === 1 ? '' : v + ' ');
      t(c, co(n) + 'H₂(g) + ' + co(n / 2) + 'O₂(g) → ' + co(n) + 'H₂O' + state, 480, 36, 28, w, 900);
      const top = 90, low = top + 40 + q / (3 * 286) * 150;
      line(c, 120, top, 420, top, b, 5); t(c, tr('反應物', 'Reactants'), 270, top - 20, 22, b, 290);
      line(c, 520, done ? low : top, 820, done ? low : top, done ? o : rgba(d, 0.5), 5, !done);
      t(c, tr('生成物', 'Products'), 670, (done ? low : top) + 24, 22, done ? o : d, 290);
      if (done) {
        vec(c, 470, top, 470, low, y, 6);
        t(c, 'ΔH = −' + q + ' kJ', 455, (top + low) / 2, 28, y, 320, 'right');
      } else t(c, tr('先在下面猜一個放熱量', 'Guess the heat released below'), 480, 180, 28, y, 800);
      $('out2').textContent = !done ? '' : (right ? tr('猜對了！', 'Correct! ') : tr('差一點。', 'Not quite. ')) + n + ' × ' + h + ' = ' + q + ' kJ';
    }
    paints.push(paint);
    resets.push(() => { S.m = 2; S.s = 0; S.guess = null; paint(); });
    paint();
  })();

  /* ── 3 黑斯拼圖 ── */
  (() => {
    const c = ctx(3);
    const RX = [
      {tag: '①', left: {C: 1, O2: 1}, right: {CO2: 1}, h: -394},
      {tag: '②', left: {H2: 1, O2: 0.5}, right: {H2O: 1}, h: -286},
      {tag: '③', left: {CH4: 1, O2: 2}, right: {CO2: 1, H2O: 2}, h: -890}
    ];
    const NAME = {C: 'C(s)', H2: 'H₂(g)', O2: 'O₂(g)', CO2: 'CO₂(g)', H2O: 'H₂O(l)', CH4: 'CH₄(g)'};
    const MUL = [-2, -1, 0, 1, 2], S = {m: [0, 0, 0]};
    const rows = RX.map((r, j) => row(3, MUL.map(m => r.tag + ' × ' + sg(m).replace('+', '')).map((x, i) => MUL[i] === 0 ? r.tag + ' × 0' : x), i => { S.m[j] = MUL[i]; paint(); }));
    const side = rx => Object.entries(rx).map(([s, v]) => (v === 1 ? '' : v + ' ') + NAME[s]).join(' + ') || '0';
    function paint() {
      const net = {};
      RX.forEach((r, j) => {
        for (const [s, v] of Object.entries(r.right)) net[s] = (net[s] || 0) + v * S.m[j];
        for (const [s, v] of Object.entries(r.left)) net[s] = (net[s] || 0) - v * S.m[j];
      });
      const L = {}, R = {};
      for (const [s, v] of Object.entries(net)) { if (v < 0) L[s] = -v; else if (v > 0) R[s] = v; }
      const h = RX.reduce((a, r, j) => a + r.h * S.m[j], 0);
      const ok = S.m[0] === 1 && S.m[1] === 2 && S.m[2] === -1;
      rows.forEach((f, j) => f(MUL.indexOf(S.m[j])));
      clear(c);
      RX.forEach((r, j) => {
        const z = 34 + j * 46, m = S.m[j];
        t(c, r.tag + '  ' + side(r.left) + ' → ' + side(r.right), 30, z, 23, m ? w : d, 640, 'left');
        t(c, 'ΔH = ' + sg(r.h), 700, z, 23, m ? w : d, 150, 'left');
        t(c, '× ' + sg(m).replace('+', ''), 930, z, 26, m ? y : d, 80, 'right');
      });
      line(c, 30, 168, 930, 168, rgba(d, 0.5), 2);
      const empty = !Object.keys(net).some(s => net[s]);
      t(c, empty ? tr('總反應：還沒有選式子', 'Sum: choose multipliers') : tr('總反應：', 'Sum: ') + side(L) + ' → ' + side(R), 480, 202, 24, ok ? g : y, 900);
      t(c, 'ΔH = ' + sg(h) + ' kJ', 480, 246, 30, ok ? g : y, 900);
      t(c, tr('目標：C(s) + 2 H₂(g) → CH₄(g)', 'Target: C(s) + 2 H₂(g) → CH₄(g)'), 480, 296, 26, b, 900);
      $('out3').textContent = ok ? tr('拼成了！CH₄ 的生成熱是 −76 kJ/mol（用本頁近似值）。', 'Done! ΔHf of CH₄ is −76 kJ/mol (with this page’s rounded data).') : '';
    }
    paints.push(paint);
    resets.push(() => { S.m = [0, 0, 0]; paint(); });
    paint();
  })();

  /* ── 4 燃料排行 ── */
  (() => {
    const c = ctx(4);
    const F = [
      {zh: '液態氫', en: 'Liquid H₂', f: 'H₂', h: 286, M: 2, rho: 71},
      {zh: '液化甲烷', en: 'Liquid CH₄', f: 'CH₄', h: 890, M: 16, rho: 423},
      {zh: '乙醇', en: 'Ethanol', f: 'C₂H₅OH', h: 1367, M: 46, rho: 789},
      {zh: '辛烷', en: 'Octane', f: 'C₈H₁₈', h: 5471, M: 114, rho: 703}
    ];
    const BASIS = [
      {unit: 'kJ/mol', v: x => x.h},
      {unit: 'kJ/g', v: x => x.h / x.M},
      {unit: 'kJ/L', v: x => x.rho / x.M * x.h}
    ];
    const S = {basis: 0, fuel: 0};
    const br = row(4, [() => tr('每莫耳', 'Per mole'), () => tr('每公克', 'Per gram'), () => tr('每公升', 'Per litre')], i => { S.basis = i; paint(); });
    const fr = row(4, F.map(x => () => tr(x.zh, x.en)), i => { S.fuel = i; paint(); });
    const fmt = v => v >= 1000 ? Math.round(v).toLocaleString('en-US') : v.toFixed(v < 100 ? 1 : 0);
    function paint() {
      const B = BASIS[S.basis], max = Math.max(...F.map(B.v));
      br(S.basis); fr(S.fuel); clear(c);
      F.forEach((x, i) => {
        const z = 38 + i * 52, v = B.v(x), len = Math.max(4, v / max * 500), col = v === max ? y : i === S.fuel ? b : d;
        t(c, tr(x.zh, x.en) + ' ' + x.f, 250, z, 23, i === S.fuel ? b : w, 240, 'right');
        box(c, 270, z - 16, len, 32, null, rgba(col, 0.8), 6);
        t(c, fmt(v), 282 + len, z, 24, col, 150, 'left');
      });
      t(c, B.unit, 930, 292, 24, y, 100, 'right');
      const x = F[S.fuel], g1 = x.rho, mol = x.rho / x.M;
      const calc = S.basis === 0 ? tr('燃燒 1 mol 放熱 ', 'Burning 1 mol releases ') + x.h + ' kJ'
        : S.basis === 1 ? x.h + ' ÷ ' + x.M + ' = ' + fmt(x.h / x.M) + ' kJ/g'
        : '1 L → ' + g1 + ' g → ' + mol.toFixed(1) + ' mol → ' + fmt(mol * x.h) + ' kJ';
      t(c, calc, 400, 292, 25, b, 720);
      const win = F.find(z => B.v(z) === max);
      $('out4').textContent = tr('這個比法的第一名：' + win.zh, 'Winner on this basis: ' + win.en);
    }
    paints.push(paint);
    resets.push(() => { S.basis = 0; S.fuel = 0; paint(); });
    paint();
  })();

  /* ── 5 調整通風 ── */
  (() => {
    const c = ctx(5), CO = [0, 0.5, 1, 1.5, 2], S = {i: 1};
    const pr = row(5, CO.map(v => 'CO ' + v + ' mol'), i => { S.i = i; paint(); });
    function paint() {
      const a = CO[S.i], z = 2 - a, qa = a * 110, qz = z * 394, q = qa + qz;
      pr(S.i); clear(c);
      t(c, tr('2 mol 碳（24 g）', '2 mol carbon (24 g)'), 480, 30, 27, w, 800);
      const bar = (zz, label, va, vz, total, txtA, txtZ) => {
        t(c, label, 190, zz, 23, w, 175, 'right');
        const la = va / total * 620, lz = vz / total * 620;
        if (la) { box(c, 210, zz - 22, la, 44, null, rgba(o, 0.85), 4); t(c, txtA, 210 + la / 2, zz, 22, '#0d201a', Math.max(la - 6, 60)); }
        if (lz) { box(c, 210 + la, zz - 22, lz, 44, null, rgba(b, 0.85), 4); t(c, txtZ, 210 + la + lz / 2, zz, 22, '#0d201a', lz - 6); }
      };
      bar(88, tr('碳的莫耳數', 'Moles of C'), a, z, 2, 'CO ' + a, 'CO₂ ' + z);
      bar(148, tr('產物質量', 'Product mass'), a * 28, z * 44, a * 28 + z * 44, a * 28 + ' g', z * 44 + ' g');
      /* 熱量條以全部生成 CO₂ 的 788 kJ 為滿格 */
      t(c, tr('放出熱量', 'Heat released'), 190, 208, 23, w, 175, 'right');
      box(c, 210, 186, 620, 44, rgba(d, 0.5), null, 4);
      const la = qa / 788 * 620, lz = qz / 788 * 620;
      if (la) box(c, 210, 186, la, 44, null, rgba(o, 0.85), 4);
      if (lz) box(c, 210 + la, 186, lz, 44, null, rgba(b, 0.85), 4);
      t(c, q + ' kJ', 845, 208, 26, y, 110, 'left');
      t(c, a + ' × 110 + ' + z + ' × 394 = ' + q + ' kJ', 480, 264, 28, y, 900);
      t(c, tr('平均每莫耳碳放熱 ', 'Average per mole of C: ') + q / 2 + ' kJ', 480, 306, 24, b, 900);
      $('out5').textContent = a === 0 ? tr('完全燃燒：熱量最多。', 'Complete combustion: the most heat.') : tr('比完全燃燒少放了 ' + (788 - q) + ' kJ。', (788 - q) + ' kJ less than complete combustion.');
    }
    paints.push(paint);
    resets.push(() => { S.i = 1; paint(); });
    paint();
  })();
})();
