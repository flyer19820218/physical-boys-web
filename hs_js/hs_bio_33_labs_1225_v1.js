// 生1 科學探究：實驗判讀｜生詞展開與八個動手做
(() => {
  'use strict';
  const L = (zh, en) => (window.tr ? tr(zh, en) : zh);
  const $ = id => document.getElementById(id);
  const txt = (x, y, s, size = 22, fill = '#f6f3ea', anchor = 'middle') =>
    `<text x="${x}" y="${y}" style="font-size:${size}px;fill:${fill}" text-anchor="${anchor}">${s}</text>`;
  const rect = (x, y, w, h, fill, extra = '') => `<rect x="${x}" y="${y}" width="${w}" height="${Math.max(h, 0)}" fill="${fill}" ${extra}/>`;
  const line = (x1, y1, x2, y2, stroke, w = 3, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${w}" ${extra}/>`;
  const Y = '#ffe066', C = '#4dd2ff', G = '#33cc99', R = '#ff8040', M = '#a3b8b0';
  const press = (ctl, fn) => ctl.querySelectorAll('button').forEach(b => { if (b.hasAttribute('aria-pressed')) b.setAttribute('aria-pressed', String(!!fn(b))); });

  /* ── 生詞 ── */
  document.addEventListener('click', e => {
    const t = e.target.closest('.term');
    if (!t) return;
    const open = t.getAttribute('aria-expanded') === 'true';
    const old = t.nextElementSibling;
    if (old && old.classList.contains('term-def')) old.remove();
    t.setAttribute('aria-expanded', String(!open));
    if (!open) {
      const d = document.createElement('span');
      d.className = 'term-def';
      d.textContent = L(t.dataset.dz, t.dataset.de);
      t.after(d);
    }
  });

  /* ── A 配藥台 ── */
  function labA() {
    const vc = +$('labA-cell').value, vd = +$('labA-drug').value, vm = 500 - vc - vd;
    const cells = vc * 5000, conc = vd * 10 / 500;
    let s = '';
    const tube = (x, label, vol, color) => {
      s += rect(x, 70, 130, 230, 'none', `stroke="${M}" stroke-width="3" rx="18"`);
      const h = Math.min(220, 24 + vol / 500 * 196);
      s += rect(x + 6, 294 - h, 118, h, color, 'rx="12" opacity=".8"');
      s += txt(x + 65, 46, label, 22) + txt(x + 65, 340, vol + ' μl', 24, Y);
    };
    tube(60, L('細胞液', 'Cells'), vc, '#ff9bb3');
    tube(250, L('藥物 10 μM', 'Drug 10 μM'), vd, '#c084fc');
    tube(440, L('培養基', 'Medium'), vm, '#ff8f6b');
    s += txt(625, 190, '→', 52, M);
    s += rect(680, 60, 220, 250, 'none', `stroke="${C}" stroke-width="4" rx="28"`);
    s += rect(688, 110, 204, 192, '#d96d8f', 'rx="20" opacity=".45"');
    for (let i = 0; i < Math.min(vc * 3, 90); i++) s += `<circle cx="${702 + (i * 67) % 178}" cy="${126 + (i * 43) % 160}" r="6" fill="#ffd1dc"/>`;
    s += txt(790, 42, L('混合後 500 μl', 'Mixture 500 μl'), 22);
    s += txt(790, 346, L('細胞 ', 'Cells ') + cells.toLocaleString('en-US') + L(' 個', ''), 24, cells === 50000 ? G : R);
    s += txt(790, 382, L('藥物 ', 'Drug ') + (+conc.toFixed(2)) + ' μM', 24, conc === 1 ? G : R);
    s += txt(320, 394, '5×10⁶ ' + L('個/ml ＝ 每 μl 5000 個', 'cells/ml = 5000 per μl'), 22, M);
    $('labA-view').innerHTML = s;
    $('labA-out').textContent = cells === 50000 && conc === 1
      ? L('配好了！10 μl 細胞＋50 μl 藥物＋440 μl 培養基。', 'Done! 10 μl cells + 50 μl drug + 440 μl medium.')
      : L(`細胞${cells > 50000 ? '太多' : cells < 50000 ? '太少' : '剛好'}，藥物${conc > 1 ? '太濃' : conc < 1 ? '太稀' : '剛好'}。`,
          `Cells ${cells > 50000 ? 'too many' : cells < 50000 ? 'too few' : 'correct'}; drug ${conc > 1 ? 'too strong' : conc < 1 ? 'too weak' : 'correct'}.`);
  }

  /* ── B 劑量反應曲線 ── */
  const CURVES = {
    nacl: {max: 1, step: 0.01, unit: '%', half: 0.64, name: ['BCC50', 'BCC50'], y: x => x <= 0 ? 0 : 100 / (1 + Math.pow(0.64 / x, 11)),
      pts: [[0, 0], [0.15, 0], [0.3, 0], [0.6, 33], [0.9, 97]], ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], ax: ['氯化鈉濃度 (%)', 'NaCl (%)'], ay: ['隱生百分率', 'in cryptobiosis']},
    cuc: {max: 4, step: 0.05, unit: ' ppm', half: 1.98, name: ['BCC50', 'BCC50'], y: x => x <= 0 ? 0 : 100 / (1 + Math.pow(1.98 / x, 1.486)),
      pts: [[0, 0], [1, 26], [2, 47], [3, 69], [4, 75]], ticks: [0, 1, 2, 3, 4], ax: ['銅離子濃度 (ppm)', 'Cu²⁺ (ppm)'], ay: ['隱生百分率', 'in cryptobiosis']},
    cua: {max: 4, step: 0.05, unit: ' ppm', half: 2.4, name: ['EC50', 'EC50'], y: x => 100 / (1 + Math.pow(x / 2.4, 3.4)),
      pts: [[0, 100], [1, 87], [2, 60], [3, 50], [4, 3]], ticks: [0, 1, 2, 3, 4], ax: ['銅離子濃度 (ppm)', 'Cu²⁺ (ppm)'], ay: ['正常活動百分率', 'still active']}
  };
  let cur = 'nacl', guess = 0.3, shown = false;
  const X0 = 110, XW = 790, Y0 = 350, YH = 290;
  function labB() {
    const c = CURVES[cur], px = v => X0 + v / c.max * XW, py = v => Y0 - v / 100 * YH;
    let s = line(X0, Y0, X0 + XW, Y0, M) + line(X0, Y0, X0, py(100) - 10, M);
    [0, 50, 100].forEach(v => { s += txt(X0 - 14, py(v) + 7, v, 20, M, 'end') + line(X0, py(v), X0 + XW, py(v), 'rgba(246,243,234,.14)', 2); });
    c.ticks.forEach(v => { s += txt(px(v), Y0 + 30, v, 20, M); });
    s += txt(X0 + XW / 2, Y0 + 68, L(...c.ax), 22) + txt(X0 + 4, 32, L(...c.ay) + ' (%)', 22, '#f6f3ea', 'start');
    let d = '';
    for (let i = 0; i <= 100; i++) { const x = c.max * i / 100; d += (i ? 'L' : 'M') + px(x).toFixed(1) + ' ' + py(c.y(x)).toFixed(1); }
    s += `<path d="${d}" fill="none" stroke="${C}" stroke-width="5"/>`;
    c.pts.forEach(p => { s += `<circle cx="${px(p[0])}" cy="${py(p[1])}" r="8" fill="#f6f3ea"/>`; });
    s += line(px(guess), Y0, px(guess), py(100), Y, 4) + `<circle cx="${px(guess)}" cy="${Y0}" r="16" fill="${Y}"/>`;
    s += txt(Math.min(px(guess) + 10, 860), py(100) - 14, (+guess.toFixed(2)) + c.unit, 24, Y);
    if (shown) s += line(X0, py(50), px(c.half), py(50), G, 4, 'stroke-dasharray="10 8"') + line(px(c.half), py(50), px(c.half), Y0, G, 4, 'stroke-dasharray="10 8"') +
      txt(px(c.half) + 12, py(50) - 12, `${c.name[0]} = ${c.half}${c.unit}`, 24, G, 'start');
    $('labB-view').innerHTML = s;
    const off = Math.abs(guess - c.half) / c.max;
    $('labB-out').textContent = shown
      ? L(`${c.name[0]} = ${c.half}${c.unit}，你猜 ${+guess.toFixed(2)}${c.unit}：${off < 0.05 ? '很準！' : '再看一次綠色虛線。'}`,
          `${c.name[1]} = ${c.half}${c.unit}; you guessed ${+guess.toFixed(2)}${c.unit}: ${off < 0.05 ? 'very close!' : 'follow the green dashed line.'}`)
      : L(`黃線目前在 ${+guess.toFixed(2)}${c.unit}`, `Line at ${+guess.toFixed(2)}${c.unit}`);
  }
  function dragB(e) {
    const view = $('labB-view'), box = view.getBoundingClientRect(), c = CURVES[cur];
    const x = (e.clientX - box.left) / box.width * 960;
    guess = Math.round(Math.min(1, Math.max(0, (x - X0) / XW)) * c.max / c.step) * c.step;
    labB();
  }

  /* ── C 綠豆水：先預測 ── */
  const BARS = [
    {n: ['無菌水（對照）', 'Sterile water'], v: 52.54},
    {n: ['未處理綠豆水', 'Bean water'], v: 10.97, keep: 1, say: ['覆蓋率從 52.54% 降到 10.97%：綠豆水本身能抑菌。', 'Coverage drops from 52.54% to 10.97%: bean water itself blocks mould.']},
    {n: ['加螯合劑', '+ chelator'], v: 16.58, keep: 1, say: ['拿掉二價陽離子後仍抑菌：有效成分多半不是 Ca²⁺ 這類離子。', 'Still works without divalent cations: the active part is unlikely to be an ion such as Ca²⁺.']},
    {n: ['煮沸', 'Boiled'], v: 60.55, keep: 0, say: ['煮沸後失效：有效成分怕高溫，像是蛋白質。', 'Boiling destroys it: the active part is heat-sensitive, like a protein.']},
    {n: ['加活性碳', '+ charcoal'], v: 64.10, keep: 0, say: ['加活性碳後失效：有效成分被吸附拿走了。', 'Charcoal removes it: the active part is adsorbed away.']}
  ];
  let step = 1, last = '';
  function labC() {
    let s = '';
    const py = v => 330 - v / 80 * 270;
    [0, 20, 40, 60, 80].forEach(v => { s += line(100, py(v), 930, py(v), 'rgba(246,243,234,.14)', 2) + txt(88, py(v) + 7, v + '%', 20, M, 'end'); });
    BARS.forEach((b, i) => {
      const x = 130 + i * 162, on = i < step;
      if (on) s += rect(x, py(b.v), 94, 330 - py(b.v), i ? G : M, 'rx="6"') + txt(x + 47, py(b.v) - 10, b.v + '%', 22, Y);
      else s += rect(x, py(60), 94, 330 - py(60), 'none', `stroke="${i === step ? Y : M}" stroke-width="3" stroke-dasharray="9 7" rx="6"`) + txt(x + 47, 250, '?', 44, i === step ? Y : M);
      s += txt(x + 47, 368, L(...b.n), 19, i === step ? Y : '#f6f3ea');
    });
    s += txt(100, 30, L('黴菌覆蓋率', 'Mould coverage'), 22, '#f6f3ea', 'start');
    $('labC-view').innerHTML = s;
    $('labC-out').textContent = step >= BARS.length
      ? last + L(' 四種都看完了：有效成分最可能是蛋白質。', ' All four done: the active part is most likely a protein.')
      : (last ? last + ' ' : '') + L(`下一個：「${BARS[step].n[0]}」還能抑菌嗎？`, `Next: does “${BARS[step].n[1]}” still block mould?`);
    $('labC-ctl').querySelectorAll('[data-guess]').forEach(b => { b.disabled = step >= BARS.length; });
  }
  let lastKey = null;
  function sayC() {
    if (!lastKey) { last = ''; return; }
    const b = BARS[lastKey.i], ok = lastKey.g === b.keep;
    last = L(ok ? '猜對了！' : '和你猜的不一樣。', ok ? 'Right! ' : 'Not as you guessed. ') + L(...b.say);
  }

  /* ── D 蘋果乙烯 ── */
  const FAC = {
    t: {x: ['0', '10', '20', '30', '40'], y: [1, 2.1, 4.8, 8, 1], max: 10, shape: 'peak', ax: ['溫度 (℃)', 'Temperature (℃)'], say: ['30 ℃ 最多，40 ℃ 掉下來：不是單純的正相關。', 'It peaks at 30 ℃ and drops at 40 ℃: not a simple positive link.']},
    o: {x: ['0', '2', '4', '10', '20'], y: [1.9, 2.2, 8.2, 9, 9.3], max: 10, shape: 'step', ax: ['氧氣濃度 (%)', 'O₂ (%)'], say: ['氧氣到 4% 左右時大幅增加，之後變化不大。', 'It jumps around 4% O₂, then changes little.']},
    c: {x: ['0.04', '1', '5', '9'], y: [10, 9, 8.3, 8], max: 12, shape: 'down', ax: ['二氧化碳濃度 (%)', 'CO₂ (%)'], say: ['二氧化碳越多，乙烯生成量越低。', 'More CO₂ means less ethylene.']}
  };
  let fac = 't'; const picked = {};
  function labD() {
    const f = FAC[fac], g = picked[fac];
    const px = i => 130 + i * (770 / (f.x.length - 1)), py = v => 340 - v / f.max * 280;
    let s = line(100, 340, 930, 340, M) + line(100, 340, 100, 50, M);
    for (let v = 0; v <= f.max; v += 2) s += txt(88, py(v) + 7, v, 20, M, 'end') + line(100, py(v), 930, py(v), 'rgba(246,243,234,.14)', 2);
    f.x.forEach((t, i) => { s += txt(px(i), 372, t, 20, M); });
    s += txt(515, 414, L(...f.ax), 22) + txt(104, 32, L('乙烯生成量', 'Ethylene made'), 22, '#f6f3ea', 'start');
    if (g) {
      s += `<polyline points="${f.y.map((v, i) => px(i) + ',' + py(v)).join(' ')}" fill="none" stroke="#ff66ee" stroke-width="5"/>`;
      f.y.forEach((v, i) => { s += `<circle cx="${px(i)}" cy="${py(v)}" r="10" fill="#ff66ee"/>`; });
    } else s += txt(515, 200, L('先猜曲線的樣子', 'Guess the shape first'), 34, Y);
    $('labD-view').innerHTML = s;
    $('labD-out').textContent = g ? L(g === f.shape ? '猜對了！' : '再看一次曲線。', g === f.shape ? 'Right! ' : 'Look again. ') + L(...f.say) : '';
    press($('labD-ctl'), b => b.dataset.fac === fac);
  }

  /* ── E 證據鏈 ── */
  const ev = new Set();
  function labE() {
    const node = (on, t) => `<div style="flex:1 1 200px;max-width:260px;padding:14px;border-radius:12px;font-weight:700;border:3px ${on ? 'solid #33cc99' : 'dashed #a3b8b0'};background:${on ? 'rgba(51,204,153,.18)' : 'transparent'}">${t}</div>`;
    const a = ev.has('a'), b = ev.has('b'), c = ev.has('c');
    $('labE-view').innerHTML = '<div style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center">' +
      node(b, L('壓力 → 乙烯變多', 'Pressure → more ethylene')) +
      node(c, L('乙烯 → 長度變短、直徑變粗', 'Ethylene → shorter, thicker')) +
      node(a, L('壓力 → 長度變短、直徑變粗', 'Pressure → shorter, thicker')) + '</div>';
    let m;
    if (!ev.size) m = L('還沒有證據。', 'No evidence yet.');
    else if (a && b && c) m = L('三塊齊了：可以推論壓力是透過乙烯調節根莖的生長。', 'All three: pressure can be inferred to act on growth through ethylene.');
    else if (a && b) m = L('壓力、乙烯、形態一起變了，但還不知道乙烯有沒有造成形態改變。', 'They change together, but we do not yet know that ethylene causes the change.');
    else if (b && c) m = L('推得出壓力可能經由乙烯作用，但缺少「加壓力後形態真的改變」的直接觀察。', 'A route is plausible, but the direct effect of pressure on shape is missing.');
    else if (a && c) m = L('兩種處理結果相似，但還不知道加壓力時乙烯有沒有變多。', 'The two treatments look alike, but we do not know whether pressure raises ethylene.');
    else m = a ? L('只能說壓力會改變根莖的長度與直徑。', 'Only: pressure changes length and width.')
      : b ? L('只能說壓力會讓乙烯增加。', 'Only: pressure raises ethylene.')
        : L('只能說乙烯會改變根莖的長度與直徑。', 'Only: ethylene changes length and width.');
    $('labE-out').textContent = m;
    press($('labE-ctl'), x => ev.has(x.dataset.ev));
  }

  /* ── F 挑兩組 ── */
  const GRP = {H: {wire: 0, v: 0, hit: 0.03, sys: 0.11}, C: {wire: 1, v: 0, hit: 0.08, sys: 0.33}, E7V: {wire: 1, v: 7, hit: 0.56, sys: 0.70}, E10V: {wire: 1, v: 10, hit: 1.78, sys: 0.91}};
  const ORDER = ['H', 'C', 'E7V', 'E10V'];
  const SIG = {hit: {'C|E7V': '*', 'C|E10V': '***', 'E7V|E10V': '*'}, sys: {'C|E10V': '*'}};
  let two = ['C', 'E7V'];
  function labF() {
    let h = '';
    if (two.length === 2) {
      const [p, q] = two.slice().sort((x, y) => ORDER.indexOf(x) - ORDER.indexOf(y)), a = GRP[p], b = GRP[q], key = p + '|' + q;
      const yn = v => v ? L('有', 'yes') : L('無', 'no'), volt = v => v ? v + ' V' : L('不通電', 'off');
      const mark = d => d ? ' style="background:rgba(255,224,102,.2);color:#ffe066"' : '';
      const sig = k => SIG[k][key] ? L('顯著差異 ', 'significant ') + SIG[k][key] : L('圖上沒有標示顯著差異', 'not marked significant');
      h = `<div class="cmp-wrap"><table class="cmp"><tr><th></th><th>${p}</th><th>${q}</th></tr>` +
        `<tr><td>${L('插銅線', 'Copper wire')}</td><td${mark(a.wire !== b.wire)}>${yn(a.wire)}</td><td${mark(a.wire !== b.wire)}>${yn(b.wire)}</td></tr>` +
        `<tr><td>${L('電壓', 'Voltage')}</td><td${mark(a.v !== b.v)}>${volt(a.v)}</td><td${mark(a.v !== b.v)}>${volt(b.v)}</td></tr>` +
        `<tr><td>${L('電擊葉 PR1（約）', 'Shocked leaf PR1 (≈)')}</td><td>${a.hit}</td><td>${b.hit}</td></tr>` +
        `<tr><td>${L('系統葉 PR1（約）', 'Systemic leaf PR1 (≈)')}</td><td>${a.sys}</td><td>${b.sys}</td></tr></table></div>` +
        `<p>${L('電擊葉：', 'Shocked leaf: ')}${sig('hit')}<br>${L('系統葉：', 'Systemic leaf: ')}${sig('sys')}</p>`;
      let m;
      if (key === 'H|C') m = L('只差「插銅線」：可以看刺傷本身的影響。', 'Only the wire differs: this tests wounding.');
      else if (key === 'C|E7V' || key === 'C|E10V') m = L('只差「有沒有通電」：可以看電擊的影響。', 'Only the current differs: this tests the shock.');
      else if (key === 'E7V|E10V') m = L('只差「電壓大小」：可以看電壓高低的影響。', 'Only the voltage differs: this tests its size.');
      else m = L('銅線和通電都不同，分不出是哪一個造成的。', 'Both wire and current differ, so the cause cannot be told.');
      $('labF-out').textContent = m;
    } else { h = `<p>${L('再選一組。', 'Pick one more group.')}</p>`; $('labF-out').textContent = ''; }
    $('labF-view').innerHTML = h;
    press($('labF-ctl'), x => two.includes(x.dataset.grp));
  }

  /* ── G 濱鷸時間分配（示意模型） ── */
  const budget = n => { const w = 5 + 55 * Math.exp(-(n - 20) / 60), f = 5 + 38 * Math.pow((n - 20) / 180, 2); return [w, f, 100 - w - f]; };
  function labG() {
    const n = +$('labG-n').value, b = budget(n);
    const names = [L('監視老鷹', 'Watching'), L('打鬥', 'Fighting'), L('覓食', 'Feeding')], col = [C, R, G];
    let s = '';
    const show = Math.round(Math.min(n, 200) / 5);
    for (let i = 0; i < show; i++) { const x = 40 + (i % 8) * 36 + (i * 7) % 11, y = 60 + Math.floor(i / 8) * 54; s += `<ellipse cx="${x}" cy="${y}" rx="14" ry="9" fill="#d9c7a3"/><circle cx="${x + 12}" cy="${y - 8}" r="6" fill="#d9c7a3"/>` + line(x - 3, y + 8, x - 3, y + 20, Y, 2) + line(x + 5, y + 8, x + 5, y + 20, Y, 2); }
    s += txt(180, 376, n + L(' 隻（每個圖案代表 5 隻）', ' birds (1 icon = 5)'), 20, Y);
    b.forEach((v, i) => {
      const y = 70 + i * 100;
      s += txt(470, y + 30, names[i], 24, col[i], 'end') + rect(486, y, 390, 44, 'rgba(246,243,234,.1)', 'rx="8"') + rect(486, y, v / 100 * 390, 44, col[i], 'rx="8"') + txt(886, y + 30, Math.round(v) + '%', 22, '#f6f3ea', 'start');
    });
    $('labG-view').innerHTML = s;
    $('labG-out').textContent = n < 90 ? L('鳥太少：很多時間都在看老鷹。', 'Too few birds: much time goes to watching.')
      : n > 135 ? L('鳥太多：打鬥變多，覓食時間被擠掉。', 'Too many: fighting rises and eats into feeding.')
        : L('約 110 隻：監視加打鬥最少，覓食時間最長。', 'About 110: watching plus fighting is least, feeding is longest.');
  }

  /* ── H 干擾頻率 ── */
  const SP = [[0.01, 0.55, '#ffd35a'], [0.05, 0.68, '#ff9a2e'], [0.14, 0.99, '#ff5566'], [0.27, 2, '#4d9fff'], [0.32, 2, '#33cc77']];
  const species = k => SP.filter(p => p[0] <= 1 / k && p[1] > 1 / k);
  const tried = new Set(); let dn = 0;
  function labH() {
    let s = line(50, 300, 530, 300, M) + txt(290, 356, L('時間 →（▲ 代表干擾）', 'Time → (▲ = disturbance)'), 20) + txt(50, 36, L('同一段時間', 'Same period'), 22, '#f6f3ea', 'start');
    if (dn) {
      const w = 480 / dn;
      for (let i = 0; i < dn; i++) {
        const x = 50 + i * w;
        s += line(x, 300, x, 70, 'rgba(246,243,234,.25)', 2) + txt(x, 325, '▲', 20, Y);
        SP.forEach(p => {
          const span = 1 / dn;
          if (p[0] > span) return;
          let d = '';
          for (let j = 0; j <= 30; j++) {
            const t = p[0] + (Math.min(span, p[1]) - p[0]) * j / 30, u = (t - p[0]) / (p[1] - p[0]);
            const h = p[1] > 1 ? Math.min(1, (t - p[0]) / 0.73) * 190 : Math.sin(Math.PI * u) * 150;
            d += (j ? 'L' : 'M') + (50 + i * w + t * 480).toFixed(1) + ' ' + (300 - h).toFixed(1);
          }
          s += `<path d="${d}" fill="none" stroke="${p[2]}" stroke-width="5"/>`;
        });
      }
      species(dn).forEach((p, i) => { s += `<circle cx="${70 + i * 40}" cy="385" r="14" fill="${p[2]}"/>`; });
      s += txt(70, 425, L(`期末看得到 ${species(dn).length} 種`, `${species(dn).length} species at the end`), 22, Y, 'start');
    } else s += txt(290, 180, L('按下面的次數', 'Choose a number below'), 30, Y);
    const px = k => 630 + Math.log2(k) * 90, py = v => 300 - v * 40;
    s += line(600, 300, 940, 300, M) + line(600, 300, 600, 60, M) + txt(605, 36, L('物種數', 'Species'), 22, '#f6f3ea', 'start') + txt(770, 370, L('干擾次數', 'Disturbances'), 22);
    [1, 2, 4, 8].forEach(k => { s += txt(px(k), 328, k, 20, M); });
    [0, 2, 4, 6].forEach(v => { s += txt(590, py(v) + 7, v, 20, M, 'end'); });
    const done = [1, 2, 4, 8].filter(k => tried.has(k));
    if (done.length > 1) s += `<polyline points="${done.map(k => px(k) + ',' + py(species(k).length)).join(' ')}" fill="none" stroke="${C}" stroke-width="4"/>`;
    done.forEach(k => { s += `<circle cx="${px(k)}" cy="${py(species(k).length)}" r="10" fill="${C}"/>`; });
    $('labH-view').innerHTML = s;
    $('labH-out').textContent = tried.size === 4 ? L('中間高、兩端低：中等頻率的干擾，物種最多。', 'High in the middle: intermediate disturbance keeps the most species.')
      : tried.size ? L(`試過 ${tried.size} 種次數，還剩 ${4 - tried.size} 種。`, `${tried.size} tried, ${4 - tried.size} to go.`) : '';
    press($('labH-ctl'), x => +x.dataset.dn === dn);
  }

  const on = (id, type, fn) => $(id).addEventListener(type, fn);
  on('labA-cell', 'input', labA); on('labA-drug', 'input', labA); on('labG-n', 'input', labG);
  on('labB-view', 'pointerdown', e => { e.target.ownerSVGElement ? $('labB-view').setPointerCapture(e.pointerId) : 0; dragB(e); });
  on('labB-view', 'pointermove', e => { if (e.buttons) dragB(e); });
  on('labB-ctl', 'click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.curve) { cur = b.dataset.curve; guess = CURVES[cur].max * 0.3; shown = false; press($('labB-ctl'), x => x.dataset.curve === cur); }
    else shown = true;
    labB();
  });
  on('labC-ctl', 'click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.reset) { step = 1; lastKey = null; }
    else if (step < BARS.length) { lastKey = {i: step, g: +b.dataset.guess}; step++; }
    sayC(); labC();
  });
  on('labD-ctl', 'click', e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.fac) fac = b.dataset.fac; else picked[fac] = b.dataset.shape; labD(); });
  on('labE-ctl', 'click', e => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.ev; ev.has(k) ? ev.delete(k) : ev.add(k); labE(); });
  on('labF-ctl', 'click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.grp;
    two = two.includes(k) ? two.filter(x => x !== k) : [...two, k].slice(-2);
    labF();
  });
  on('labH-ctl', 'click', e => { const b = e.target.closest('button'); if (!b) return; dn = +b.dataset.dn; tried.add(dn); labH(); });

  function all() { labA(); labB(); sayC(); labC(); labD(); labE(); labF(); labG(); labH(); }
  document.addEventListener('langchange', all);
  all();
  window.HSB33Labs = {budget, species: k => species(k).length};
})();
