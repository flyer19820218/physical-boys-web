/* 化12 動手做：鉛蓄電池放電充電（lab2）、電解產物（lab3）、法拉第串聯電解（lab4）。滑桿畫在圖裡。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const WHITE = '#f6f3ea', DIM = '#a3b8b0', YEL = '#ffe066', TEAL = '#4dd2ff', CORAL = '#ff8040', GREEN = '#33cc99';

  function pen(c) {
    return (s, x, y, col = WHITE, size = 24, align = 'center', max = 900) => {
      do { c.font = `700 ${size}px "Noto Sans TC","JetBrains Mono",sans-serif`; if (c.measureText(s).width <= max || size <= 22) break; size--; } while (size > 22);
      c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y);
    };
  }
  const ball = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); };
  const bg = c => { c.clearRect(0, 0, 960, 480); c.fillStyle = '#0d201a'; c.fillRect(0, 0, 960, 480); };
  const wire = (c, pts, col = '#c9d6d0') => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.strokeStyle = col; c.lineWidth = 4; c.stroke(); };

  /* 滑桿：list = [{y,min,max,step,get,set,col,label}]，軌道固定在 X0~X1 */
  function sliders(cv, c, list, redraw, X0 = 340, X1 = 900) {
    const txt = pen(c);
    const paint = () => list.forEach(s => {
      const x = X0 + (X1 - X0) * (s.get() - s.min) / (s.max - s.min);
      txt(s.label(), 24, s.y, s.col, 24, 'left', X0 - 50);
      c.lineWidth = 8; c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(X1, s.y); c.stroke();
      c.strokeStyle = s.col; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(x, s.y); c.stroke();
      ball(c, x, s.y, 18, s.col);
    });
    let drag = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * 960 / r.width, y: (e.clientY - r.top) * 480 / r.height}; };
    const hit = p => list.find(s => Math.abs(p.y - s.y) < 28 && p.x > X0 - 30 && p.x < X1 + 30);
    const set = p => {
      const raw = drag.min + (p.x - X0) / (X1 - X0) * (drag.max - drag.min), st = drag.step || 1;
      const v = +(Math.max(drag.min, Math.min(drag.max, Math.round(raw / st) * st))).toFixed(2);
      if (v !== drag.get()) { drag.set(v); redraw(); }
    };
    cv.addEventListener('pointerdown', e => { const p = pos(e); drag = hit(p); if (drag) { cv.setPointerCapture(e.pointerId); set(p); e.preventDefault(); } });
    cv.addEventListener('pointermove', e => { if (drag) set(pos(e)); });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drag = null; }));
    cv.addEventListener('touchstart', e => { if (hit(pos(e.touches[0]))) e.preventDefault(); }, {passive: false});
    return paint;
  }
  const button = (host, fn) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', fn); host.append(b); return b; };
  const listen = f => { document.addEventListener('langchange', f); document.addEventListener('motiontab', f); f(); };

  /* ── lab2：鉛蓄電池。滑桿是已放出的電子莫耳數，往右放電、往左充電 ── */
  (() => {
    const cv = $('lab2'), out = $('out2');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    let n = 0, dir = 0;
    const paintSl = sliders(cv, c, [
      {y: 440, min: 0, max: 2, step: 0.1, col: TEAL, get: () => n, set: v => { dir = Math.sign(v - n); n = v; }, label: () => tr('放出電子 ', 'e⁻ released ') + n.toFixed(1) + ' mol'}
    ], draw);
    function draw() {
      bg(c);
      ChemGlass.beaker(c, {x: 270, y: 385, w: 300, h: 270, level: 0.74, col: '150,190,215', ticks: false, inner: () => {
        const plate = (x, col) => {
          c.fillStyle = col; c.fillRect(x, 130, 48, 225);
          c.fillStyle = 'rgba(240,240,232,.92)';
          for (let i = 0; i < Math.round(n * 45); i++) ball(c, x - 4 + ((i * 29) % 56), 195 + ((i * 53) % 155), 3.2, 'rgba(240,240,232,.92)');
        };
        plate(180, '#8d99a0'); plate(312, '#8a5a3c');
        c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(267, 140, 6, 230);
      }});
      wire(c, [[204, 130], [204, 62], [336, 62], [336, 130]]);
      c.fillStyle = '#33524a'; ball(c, 270, 62, 20, dir > 0 ? YEL : dir < 0 ? CORAL : '#33524a');
      txt(dir > 0 ? tr('放電中', 'Discharging') : dir < 0 ? tr('充電中', 'Charging') : tr('拖動滑桿', 'Drag the slider'), 270, 24, dir < 0 ? CORAL : YEL, 24);
      txt('Pb', 90, 250, WHITE, 26); txt('(−)', 90, 285, TEAL, 24);
      txt('PbO₂', 456, 250, WHITE, 26); txt('(+)', 456, 285, CORAL, 24);
      const row = (y, name, val, col) => { txt(name, 540, y, DIM, 24, 'left', 210); txt(val, 920, y, col, 26, 'right', 170); };
      row(90, tr('負極板增重', 'Negative plate gains'), '+' + (48 * n).toFixed(1) + ' g', WHITE);
      row(140, tr('正極板增重', 'Positive plate gains'), '+' + (32 * n).toFixed(1) + ' g', WHITE);
      row(190, tr('硫酸剩下', 'H₂SO₄ left'), (5 - n).toFixed(1) + ' mol', TEAL);
      row(240, tr('多出的水', 'Extra water'), '+' + n.toFixed(1) + ' mol', TEAL);
      txt(tr('電量剩下（示意）', 'Charge left (sketch)'), 540, 300, DIM, 24, 'left');
      c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(540, 322, 380, 26);
      c.fillStyle = n > 1.5 ? CORAL : GREEN; c.fillRect(540, 322, 380 * (1 - n / 2.5), 26);
      paintSl();
      out.textContent = n === 0 ? tr('剛充飽：硫酸 5 mol，兩極板上還沒有 PbSO₄。', 'Fully charged: 5 mol H₂SO₄ and no PbSO₄ on the plates.')
        : tr(`放出 ${n.toFixed(1)} mol 電子，兩極都生成 PbSO₄，硫酸少了 ${n.toFixed(1)} mol。`, `${n.toFixed(1)} mol e⁻ released: PbSO₄ on both plates, ${n.toFixed(1)} mol H₂SO₄ used.`);
    }
    listen(draw);
  })();

  /* ── lab3：電解。選溶液和電極，先猜再通電 ── */
  (() => {
    const cv = $('lab3'), out = $('out3'), ctl = $('ctl3');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    const r = (cat, an, czh, cen, azh, aen) => ({cat, an, c: {zh: czh, en: cen}, a: {zh: azh, en: aen}});
    const H2b = ['gas', '2H₂O + 2e⁻ → H₂ + 2OH⁻'];
    const SOL = [
      {s: {zh: '稀硫酸', en: 'dil. H₂SO₄'}, col: '200,225,240', inert: r(['gas', 'H₂', '2H⁺ + 2e⁻ → H₂'], ['gas', 'O₂', '2H₂O → O₂ + 4H⁺ + 4e⁻'])},
      {s: {zh: '氫氧化鈉', en: 'NaOH'}, col: '200,225,240', inert: r(['gas', 'H₂', H2b[1]], ['gas', 'O₂', '4OH⁻ → O₂ + 2H₂O + 4e⁻'])},
      {s: {zh: '硫酸銅', en: 'CuSO₄'}, col: '60,150,255', metal: {zh: '銅片', en: 'copper', col: '#d9814f'},
        inert: r(['metal', 'Cu', 'Cu²⁺ + 2e⁻ → Cu', '#d9814f'], ['gas', 'O₂', '2H₂O → O₂ + 4H⁺ + 4e⁻']),
        active: r(['metal', 'Cu', 'Cu²⁺ + 2e⁻ → Cu', '#d9814f'], ['dissolve', 'Cu²⁺', 'Cu → Cu²⁺ + 2e⁻'])},
      {s: {zh: '硝酸銀', en: 'AgNO₃'}, col: '200,225,240', metal: {zh: '銀片', en: 'silver', col: '#e6ebf0'},
        inert: r(['metal', 'Ag', 'Ag⁺ + e⁻ → Ag', '#e6ebf0'], ['gas', 'O₂', '2H₂O → O₂ + 4H⁺ + 4e⁻']),
        active: r(['metal', 'Ag', 'Ag⁺ + e⁻ → Ag', '#e6ebf0'], ['dissolve', 'Ag⁺', 'Ag → Ag⁺ + e⁻'])},
      {s: {zh: '碘化鉀', en: 'KI'}, col: '200,225,240', inert: r(['gas', 'H₂', H2b[1]], ['brown', 'I₂', '2I⁻ → I₂ + 2e⁻'])},
      {s: {zh: '濃食鹽水', en: 'conc. NaCl'}, col: '200,225,240', inert: r(['gas', 'H₂', H2b[1]], ['gas', 'Cl₂', '2Cl⁻ → Cl₂ + 2e⁻'])}
    ];
    let k = 2, el = 0, on = false, t = 0, raf = 0, last = 0;
    const active = () => el === 1 && !!SOL[k].active;
    const stop = () => { on = false; t = 0; cancelAnimationFrame(raf); };
    const paintSl = sliders(cv, c, [
      {y: 392, min: 0, max: 5, col: TEAL, get: () => k, set: v => { k = v; stop(); }, label: () => tr('溶液：', 'Solution: ') + tr(SOL[k].s.zh, SOL[k].s.en)},
      {y: 446, min: 0, max: 1, col: CORAL, get: () => el, set: v => { el = v; stop(); }, label: () => tr('電極：', 'Rods: ') + (el === 0 ? tr('石墨', 'graphite') : SOL[k].metal ? tr(SOL[k].metal.zh, SOL[k].metal.en) : tr('石墨', 'graphite'))}
    ], () => { labelBtn(); draw(); });
    function draw() {
      bg(c);
      const S = SOL[k], R = active() ? S.active : S.inert, shown = on && t > 1;
      const rodCol = active() ? S.metal.col : '#4a5a55';
      ChemGlass.beaker(c, {x: 480, y: 350, w: 320, h: 230, level: 0.76, col: S.col, ticks: false, inner: () => {
        [[R.cat, 390], [R.an, 570]].forEach(([p, x], side) => {
          const thin = on && p[0] === 'dissolve' ? Math.min(12, t * 2) : 0;
          c.fillStyle = rodCol; c.fillRect(x - 14 + thin / 2, 100, 28 - thin, 215);
          if (!on) return;
          if (p[0] === 'gas') for (let i = 0; i < 16; i++) {
            const q = (t * 0.5 + i / 16) % 1;
            c.strokeStyle = 'rgba(240,250,255,.9)'; c.lineWidth = 2; c.beginPath();
            c.arc(x + (side ? 1 : -1) * 20 + Math.sin(i * 5 + q * 7) * 9, 310 - 135 * q, 3 + i % 3 * 1.6, 0, 7); c.stroke();
          }
          if (p[0] === 'metal') for (let i = 0; i < Math.min(70, t * 18); i++) ball(c, x + ((i * 31) % 36) - 18, 200 + ((i * 47) % 112), 3.6, p[3]);
          if (p[0] === 'brown') { const g = c.createRadialGradient(x, 260, 5, x, 260, 95); g.addColorStop(0, `rgba(176,108,30,${Math.min(0.85, t * 0.3)})`); g.addColorStop(1, 'rgba(176,108,30,0)'); c.fillStyle = g; c.fillRect(x - 70, 185, 140, 135); }
        });
      }});
      wire(c, [[390, 100], [390, 40], [440, 40]]); wire(c, [[520, 40], [570, 40], [570, 100]]);
      c.strokeStyle = YEL; c.lineWidth = 3; c.strokeRect(440, 18, 80, 44);
      txt('−', 456, 40, TEAL, 30); txt('+', 504, 40, CORAL, 30);
      txt(tr('陰極', 'Cathode'), 170, 60, TEAL, 28); txt(tr('陽極', 'Anode'), 790, 60, CORAL, 28);
      if (shown) {
        txt(R.cat[1] + (R.cat[0] === 'gas' ? ' ↑' : ''), 170, 130, YEL, 32);
        txt(R.cat[2], 170, 200, WHITE, 24, 'center', 320);
        txt(R.an[0] === 'dissolve' ? tr('電極溶解', 'Rod dissolves') : R.an[1] + (R.an[0] === 'gas' ? ' ↑' : ''), 790, 130, YEL, 32, 'center', 300);
        txt(R.an[2], 790, 200, WHITE, 24, 'center', 320);
      } else { txt('?', 170, 140, DIM, 60); txt('?', 790, 140, DIM, 60); }
      paintSl();
      if (el === 1 && !S.active) out.textContent = tr('這一杯只用石墨棒比較。', 'This solution is compared with graphite rods only.');
      else if (!on) out.textContent = tr('先猜：兩極各會出現什麼？猜好再通電。', 'Guess what appears at each rod, then switch on.');
      else if (!shown) out.textContent = tr('通電中，觀察兩根電極……', 'Current on: watch both rods…');
      else if (active()) out.textContent = tr('陽極溶解多少、陰極就析出多少，溶液濃度不變。', 'The anode dissolves as much as the cathode gains, so the concentration stays.');
      else out.textContent = tr('陽極氧化、陰極還原；看哪一種最容易反應。', 'Oxidation at the anode, reduction at the cathode: the easiest species reacts.');
    }
    const step = now => { t += Math.min(0.05, (now - last) / 1000); last = now; draw(); if (on && cv.offsetParent) raf = requestAnimationFrame(step); };
    const run = () => { if (on) { stop(); } else { on = true; t = 0; last = performance.now(); raf = requestAnimationFrame(step); } labelBtn(); draw(); };
    const b = button(ctl, run);
    function labelBtn() { b.textContent = on ? tr('關掉電源', 'Switch off') : tr('通電看看', 'Switch on'); b.setAttribute('aria-pressed', String(on)); }
    listen(() => { if (on && !cv.offsetParent) stop(); labelBtn(); draw(); });
  })();

  /* ── lab4：串聯三槽 ── */
  (() => {
    const cv = $('lab4'), out = $('out4');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    let I = 2, min = 16;
    const paintSl = sliders(cv, c, [
      {y: 394, min: 0.5, max: 5, step: 0.5, col: CORAL, get: () => I, set: v => { I = v; }, label: () => tr('電流 ', 'Current ') + I.toFixed(1) + ' A'},
      {y: 448, min: 0, max: 60, step: 1, col: TEAL, get: () => min, set: v => { min = v; }, label: () => tr('時間 ', 'Time ') + min + tr(' 分鐘', ' min')}
    ], draw);
    function draw() {
      bg(c);
      const Q = I * min * 60, ne = Q / 96500, frac = ne / (5 * 3600 / 96500);
      const cells = [
        {name: 'AgNO₃', col: '200,225,240', dep: '#e6ebf0', prod: 'Ag', eq: 'Ag⁺ + e⁻', val: (ne * 108).toFixed(2) + ' g'},
        {name: 'CuSO₄', col: '60,150,255', dep: '#d9814f', prod: 'Cu', eq: 'Cu²⁺ + 2e⁻', val: (ne / 2 * 63.5).toFixed(2) + ' g'},
        {name: 'H₂SO₄', col: '200,225,240', prod: 'H₂', eq: '2H⁺ + 2e⁻', val: (ne / 2 * 22.4).toFixed(2) + ' L'}
      ];
      cells.forEach((S, i) => {
        const x = 170 + i * 310;
        ChemGlass.beaker(c, {x, y: 285, w: 180, h: 140, level: 0.72, col: S.col, ticks: false, inner: () => {
          c.fillStyle = '#4a5a55'; c.fillRect(x - 45, 130, 18, 135); c.fillRect(x + 27, 130, 18, 135);
          if (S.dep) { const h = 80, w = 18 + 26 * Math.min(1, frac * (i === 0 ? 1 : 0.55)); c.fillStyle = S.dep; if (frac > 0) c.fillRect(x - 36 - w / 2, 262 - h, w, h); }
          else for (let j = 0; j < Math.min(40, Math.round(frac * 70)); j++) { c.strokeStyle = 'rgba(240,250,255,.9)'; c.lineWidth = 2; c.beginPath(); c.arc(x - 36 + ((j * 17) % 26) - 13, 255 - ((j * 29) % 75), 4, 0, 7); c.stroke(); }
        }});
        txt(S.name, x, 118 - 60, WHITE, 24);
        txt(S.eq + ' → ' + S.prod, x, 315, DIM, 22, 'center', 290);
        txt(S.prod + tr(' ', ' ') + S.val, x, 348, YEL, 28, 'center', 290);
      });
      wire(c, [[30, 30], [134, 30], [134, 130]]);
      wire(c, [[206, 130], [206, 96], [444, 96], [444, 130]]);
      wire(c, [[516, 130], [516, 96], [754, 96], [754, 130]]);
      wire(c, [[826, 130], [826, 30], [930, 30]]);
      txt('−', 20, 30, TEAL, 32); txt('+', 944, 30, CORAL, 32);
      paintSl();
      const head = `Q = ${I.toFixed(1)} × ${min * 60} = ${Math.round(Q)} C`;
      out.textContent = tr(`${head}，n(e⁻) = ${ne.toFixed(4)} mol。三槽通過的電子數相同；氣體體積以 0°C、1 atm 計。`, `${head}, n(e⁻) = ${ne.toFixed(4)} mol. All cells pass the same electrons; gas volume at 0 °C, 1 atm.`);
    }
    listen(draw);
  })();
})();
