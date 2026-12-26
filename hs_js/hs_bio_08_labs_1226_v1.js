// 生4 酵素與細胞能量：三個動手做（抑制劑與受質、堵住呼吸鏈、限制因子）
(() => {
  'use strict';
  const L = (zh, en) => (window.tr ? tr(zh, en) : zh);
  const $ = id => document.getElementById(id);
  const Y = '#ffe066', C = '#4dd2ff', G = '#33cc99', R = '#ff8040', M = '#a3b8b0', W = '#f6f3ea';
  const txt = (x, y, s, size = 22, fill = W, anchor = 'middle', extra = '') =>
    `<text x="${x}" y="${y}" style="font-size:${size}px;fill:${fill};font-weight:700" text-anchor="${anchor}" ${extra}>${s}</text>`;
  const line = (x1, y1, x2, y2, col, w = 3, extra = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w}" ${extra}/>`;
  const path = (pts, col, w = 5, extra = '') => `<polyline points="${pts.map(p => p.map(v => v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round" ${extra}/>`;
  const btn = (key, val, zh, en) => `<button type="button" data-${key}="${val}" aria-pressed="false" data-zh="${zh}" data-en="${en}">${L(zh, en)}</button>`;
  const SL = {
    labE: [['S', '受質', 'Substrate', 0, 30, 462]],
    labC: [['light', '光強度', 'Light', 0, 100, 462], ['co2', 'CO₂', 'CO₂', 0, 100, 512], ['temp', '溫度 °C', 'Temp °C', 5, 45, 562]]
  };
  const X0 = 250, X1 = 860;
  const sliders = (lab, val) => SL[lab].map(([k, zh, en, min, max, y]) => {
    const x = X0 + (val[k] - min) / (max - min) * (X1 - X0);
    return txt(X0 - 30, y + 8, L(zh, en), 24, W, 'end') + line(X0, y, X1, y, '#4a6a60', 10, 'stroke-linecap="round"') + line(X0, y, x, y, Y, 10, 'stroke-linecap="round"')
      + `<circle cx="${x}" cy="${y}" r="18" fill="${Y}"/>` + txt(X1 + 40, y + 8, Math.round(val[k]), 24, Y, 'start')
      + `<rect x="${X0 - 20}" y="${y - 24}" width="${X1 - X0 + 40}" height="48" fill="transparent" style="touch-action:none;cursor:pointer"/>`;
  }).join('');
  function drag(lab, set) {
    const el = $(lab + '-view');
    let cur = null;
    const at = e => { const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(el.getScreenCTM().inverse()); return pt; };
    const move = e => { const [k, , , min, max] = cur, q = at(e); set(k, Math.round(min + Math.max(0, Math.min(1, (q.x - X0) / (X1 - X0))) * (max - min))); };
    el.addEventListener('pointerdown', e => {
      const q = at(e);
      cur = SL[lab].find(r => Math.abs(q.y - r[5]) <= 25 && q.x > X0 - 30 && q.x < X1 + 30) || null;
      if (cur) { el.setPointerCapture(e.pointerId); move(e); e.preventDefault(); }
    });
    el.addEventListener('pointermove', e => { if (cur) move(e); });
    ['pointerup', 'pointercancel'].forEach(n => el.addEventListener(n, () => { cur = null; }));
  }
  const row = inner => `<div class="lab-row">${inner}</div>`;
  const press = (root, key, val) => root.querySelectorAll(`[data-${key}]`).forEach(b => b.setAttribute('aria-pressed', String(b.dataset[key] === val)));

  /* ── 1：抑制劑與受質 ── */
  const INH = {
    none: {V: 1, K: 1, zh: '沒有抑制劑：受質夠多時，速率到達 V<sub>max</sub>。', en: 'No inhibitor: with enough substrate the rate reaches Vmax.'},
    comp: {V: 1, K: 3, back: 'yes', zh: '競爭型：加很多受質就搶回活化位，上限不變，只是爬得慢。', en: 'Competitive: lots of substrate wins the active site back. Same ceiling, slower climb.'},
    non: {V: .5, K: 1, back: 'no', zh: '非競爭型：抑制劑接在別處，受質再多也救不回上限。', en: 'Noncompetitive: it binds elsewhere, so substrate cannot restore the ceiling.'},
    un: {V: .5, K: .5, back: 'no', zh: '反競爭型：抑制劑只抓 ES，上限下降，半速所需的受質也變少。', en: 'Uncompetitive: it traps ES. Lower ceiling, and half-speed needs less substrate.'}
  };
  let kind = 'none', guessE = null, S = 2;
  const rate = (k, s) => INH[k].V * s / (INH[k].K + s);
  function labE() {
    const X = s => 110 + s / 30 * 800, YY = v => 370 - v * 310;
    const curve = k => Array.from({length: 121}, (_, i) => { const s = i * .25; return [X(s), YY(rate(k, s))]; });
    const need = kind !== 'none' && guessE === null;
    let s = line(110, 370, 930, 370, M) + line(110, 370, 110, 40, M);
    s += line(110, YY(1), 930, YY(1), M, 2, 'stroke-dasharray="9 8"') + txt(96, YY(1) + 8, 'Vmax', 22, M, 'end');
    s += txt(520, 420, L('受質濃度 [S]', 'Substrate concentration [S]'), 22, M) + txt(40, 215, L('反應速率', 'Rate'), 22, M, 'middle', 'transform="rotate(-90 40 215)"');
    s += path(curve('none'), '#8fa9a0', 4);
    if (kind !== 'none' && !need) s += path(curve(kind), R, 6);
    const k = need ? 'none' : kind;
    s += line(X(S), 370, X(S), YY(rate(k, S)), Y, 2, 'stroke-dasharray="5 6"') + `<circle cx="${X(S)}" cy="${YY(rate(k, S))}" r="11" fill="${Y}"/>`;
    s += txt(900, 320, L('灰：沒有抑制劑', 'grey: no inhibitor'), 22, M, 'end');
    if (kind !== 'none' && !need) s += txt(900, 348, L('橘：加了抑制劑', 'orange: inhibitor added'), 22, R, 'end');
    $('labE-view').setAttribute('viewBox', '0 0 960 495');
    $('labE-view').innerHTML = s + sliders('labE', {S});
    $('labE-out').innerHTML = need ? L('先猜：受質加到很多，回得到 V<sub>max</sub> 嗎？', 'Predict: with lots of substrate, back to Vmax?')
      : L(INH[kind].zh, INH[kind].en) + (kind !== 'none' ? (guessE === INH[kind].back ? L('（你猜對了）', ' (right)') : L('（和你猜的不同）', ' (not your guess)')) : '')
        + `<br>${L('目前速率', 'Rate now')} ${Math.round(rate(kind, S) * 100)}% V<sub>max</sub>`;
    press($('labE-ctl'), 'kind', kind);
    press($('labE-ctl'), 'guess', guessE);
  }

  /* ── 2：堵住一站 ── */
  const BLOCK = {
    none: {atp: 'many', o2: 2, pump: [1, 1, 1], syn: 1, zh: '一路暢通：電子到 O₂，H⁺ 經合酶回流，ATP 很多。', en: 'All clear: electrons reach O₂, H⁺ returns through synthase, plenty of ATP.'},
    c1: {atp: 'some', o2: 1, pump: [0, 1, 1], syn: 1, zh: '堵複合體 I：NADH 交不出電子；FADH₂ 仍可從 II 進入，ATP 少很多。', en: 'Block I: NADH cannot unload; FADH₂ still enters via II, so much less ATP.'},
    c4: {atp: 'none', o2: 0, pump: [0, 0, 0], syn: 0, zh: '堵複合體 IV（氰化物）：電子塞住、氧用不掉，幾乎沒有 ATP。', en: 'Block IV (cyanide): electrons back up, O₂ goes unused, almost no ATP.'},
    syn: {atp: 'none', o2: 0, pump: [0, 0, 0], syn: 0, zh: '堵 ATP 合酶：H⁺ 回不來、堆到打不出去，電子傳遞也跟著停。', en: 'Block synthase: H⁺ cannot return, pumping stalls and electron flow stops too.'},
    leak: {atp: 'none', o2: 2, pump: [1, 1, 1], syn: 0, zh: '膜漏 H⁺（解偶聯劑）：照樣耗氧，能量變成熱，ATP 很少。', en: 'Leaky membrane (uncoupler): O₂ is still used, energy leaves as heat, little ATP.'}
  };
  let block = 'none', guessT = null;
  function labT() {
    const b = BLOCK[block], show = guessT !== null;
    let s = `<rect x="40" y="170" width="880" height="80" fill="#6b5a3a" opacity=".55"/>`;
    s += txt(52, 62, L('膜間隙', 'Intermembrane space'), 22, M, 'start') + txt(52, 330, L('基質', 'Matrix'), 22, M, 'start');
    const box = (x, label, stop) => `<rect x="${x - 48}" y="150" width="96" height="120" rx="26" fill="#2f6f5c" stroke="${stop ? R : G}" stroke-width="${stop ? 6 : 3}"/>` + txt(x, 220, label, 30) + (stop ? txt(x, 140, '✕', 46, R) : '');
    const xs = [170, 390, 580];
    s += box(xs[0], 'I', block === 'c1') + box(280, 'II', false) + box(xs[1], 'III', false) + box(xs[2], 'IV', block === 'c4');
    s += `<circle cx="780" cy="210" r="42" fill="#7a5fa8" stroke="${block === 'syn' ? R : C}" stroke-width="${block === 'syn' ? 6 : 3}"/><rect x="766" y="250" width="28" height="30" fill="#7a5fa8"/><circle cx="780" cy="306" r="36" fill="#7a5fa8"/>` + txt(780, 368, L('ATP 合酶', 'ATP synthase'), 22, C) + (block === 'syn' ? txt(780, 225, '✕', 46, R) : '');
    s += txt(170, 312, 'NADH', 24, Y) + txt(280, 312, 'FADH₂', 24, Y) + txt(580, 312, 'O₂ → H₂O', 24, show && !b.o2 ? M : C);
    if (show) {
      xs.forEach((x, i) => { if (b.pump[i]) s += line(x + 30, 150, x + 30, 92, R, 6) + `<path d="M${x + 18} 100 L${x + 30} 80 L${x + 42} 100z" fill="${R}"/>` + txt(x + 62, 110, 'H⁺', 24, R); });
      if (b.syn) s += line(780, 76, 780, 156, R, 7) + `<path d="M766 148 L780 170 L794 148z" fill="${R}"/>` + txt(818, 108, 'H⁺', 24, R) + txt(850, 312, 'ATP', 30, Y);
      if (block === 'leak') s += line(690, 90, 690, 345, R, 6, 'stroke-dasharray="10 8"') + txt(680, 375, L('漏回・發熱', 'leak → heat'), 22, R);
      if (block === 'c4') s += txt(580, 345, L('氧用不掉', 'O₂ unused'), 22, R);
    }
    const word = {many: L('很多', 'plenty'), some: L('變少', 'less'), none: L('幾乎沒有', 'almost none')};
    s += txt(480, 420, show ? `${L('氧化磷酸化的 ATP', 'ATP from oxidative phosphorylation')}：${word[b.atp]}｜${L('耗氧', 'O₂ use')}：${[L('停', 'stops'), L('變少', 'less'), L('照常', 'goes on')][b.o2]}` : L('先猜 ATP 產量', 'Predict the ATP yield first'), 24, show ? Y : M);
    $('labT-view').innerHTML = s;
    $('labT-out').textContent = show ? L(b.zh, b.en) + (guessT === b.atp ? L('（你猜對了）', ' (right)') : L('（和你猜的不同）', ' (not your guess)')) : L('這樣堵住，ATP 會變怎樣？', 'What happens to ATP?');
    press($('labT-ctl'), 'block', block);
    press($('labT-ctl'), 'guess', guessT);
  }

  /* ── 3：限制因子 ── */
  let light = 20, co2 = 40, temp = 25, guessC = null;
  const tempCap = t => Math.max(0, t <= 30 ? (t - 0) / 30 : 1 - (t - 30) / 16) * 100;
  const caps = (l, c, t) => ({light: l * 1.6, co2: c * 1.5, temp: tempCap(t)});
  const gross = (l, c, t) => Math.min(...Object.values(caps(l, c, t)), 100);
  const limiting = () => { const k = caps(light, co2, temp), m = Math.min(...Object.values(k)); return m >= 100 ? 'none' : Object.keys(k).find(n => k[n] === m); };
  const NAME = {light: ['光', 'light'], co2: ['CO₂', 'CO₂'], temp: ['溫度', 'temperature'], none: ['三項都夠', 'none of them']};
  function labC() {
    const X = l => 110 + l * 8, YY = v => 340 - v * 2.8;
    const v = gross(light, co2, temp), resp = 8 + temp * .4, show = guessC !== null;
    let s = line(110, YY(0), 930, YY(0), M) + line(110, 400, 110, 40, M);
    s += path(Array.from({length: 101}, (_, l) => [X(l), YY(gross(l, co2, temp) - resp)]), G, 6);
    s += txt(96, YY(0) + 8, '0', 22, M, 'end') + txt(36, 200, L('淨產氧速率', 'Net O₂ output'), 22, M, 'middle', 'transform="rotate(-90 36 200)"') + txt(920, 425, L('光強度', 'Light intensity'), 22, M, 'end');
    s += `<circle cx="${X(light)}" cy="${YY(v - resp)}" r="12" fill="${Y}"/>`;
    s += txt(130, 52, `${L('淨值', 'Net')} ${Math.round(v - resp)}｜${L('呼吸用掉', 'respiration')} ${Math.round(resp)}`, 22, Y, 'start');
    const comp = Array.from({length: 101}, (_, l) => l).find(l => gross(l, co2, temp) >= resp);
    if (comp !== undefined) s += `<circle cx="${X(comp)}" cy="${YY(0)}" r="8" fill="${C}"/>` + txt(X(comp) + 10, YY(0) + 30, L('補償點', 'compensation point'), 22, C, 'start');
    $('labC-view').setAttribute('viewBox', '0 0 960 595');
    $('labC-view').innerHTML = s + sliders('labC', {light, co2, temp});
    const lim = limiting();
    $('labC-out').innerHTML = show
      ? L(`限制因子：${NAME[lim][0]}`, `Limiting: ${NAME[lim][1]}`) + (guessC === lim ? L('（猜對了）', ' (right)') : L('（再想想）', ' (think again)'))
      : L('現在是哪一項在限制？先猜。', 'Which factor is limiting now? Guess.');
    press($('labC-ctl'), 'guess', guessC);
  }

  /* ── 建立按鈕 ── */
  $('labE-ctl').style.flexDirection = $('labT-ctl').style.flexDirection = $('labC-ctl').style.flexDirection = 'column';
  $('labE-ctl').innerHTML = row(btn('kind', 'none', '沒有抑制劑', 'No inhibitor') + btn('kind', 'comp', '競爭型', 'Competitive') + btn('kind', 'non', '非競爭型', 'Noncompetitive') + btn('kind', 'un', '反競爭型', 'Uncompetitive'))
    + row(btn('guess', 'yes', '猜：回得到', 'Guess: yes') + btn('guess', 'no', '猜：回不到', 'Guess: no'));
  $('labT-ctl').innerHTML = row(btn('block', 'none', '不堵', 'No block') + btn('block', 'c1', '堵 I', 'Block I') + btn('block', 'c4', '堵 IV', 'Block IV') + btn('block', 'syn', '堵 ATP 合酶', 'Block synthase') + btn('block', 'leak', '膜漏 H⁺', 'H⁺ leak'))
    + row(btn('guess', 'many', '猜：很多', 'Guess: plenty') + btn('guess', 'some', '猜：變少', 'Guess: less') + btn('guess', 'none', '猜：幾乎沒有', 'Guess: almost none'));
  $('labC-ctl').innerHTML = row(btn('guess', 'light', '猜：光', 'Light') + btn('guess', 'co2', '猜：CO₂', 'CO₂') + btn('guess', 'temp', '猜：溫度', 'Temperature') + btn('guess', 'none', '猜：都夠', 'None'));

  $('labE-ctl').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.kind) { kind = b.dataset.kind; guessE = null; } else if (kind !== 'none') guessE = b.dataset.guess;
    labE();
  });
  $('labT-ctl').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.block) { block = b.dataset.block; guessT = null; } else guessT = b.dataset.guess;
    labT();
  });
  $('labC-ctl').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { guessC = b.dataset.guess; labC(); } });
  drag('labE', (k, v) => { S = v; labE(); });
  drag('labC', (k, v) => { if (k === 'light') light = v; else if (k === 'co2') co2 = v; else temp = v; guessC = null; labC(); });

  const all = () => { labE(); labT(); labC(); };
  document.addEventListener('langchange', all);
  all();
})();
