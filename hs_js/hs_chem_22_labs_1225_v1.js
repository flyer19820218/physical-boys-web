/* 化11 動手做：金屬置換（lab2）、鋅與硝酸的比例（lab4）、過錳酸鉀滴定（lab5）。滑桿畫在圖下方。 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const zh = () => tr('zh', 'en') === 'zh';
  const WHITE = '#f6f3ea', DIM = '#a3b8b0', YEL = '#ffe066', TEAL = '#4dd2ff', CORAL = '#ff8040', GREEN = '#33cc99';

  function pen(c) {
    return (s, x, y, col = WHITE, size = 24, align = 'center', max = 900) => {
      do { c.font = `700 ${size}px "Noto Sans TC","JetBrains Mono",sans-serif`; if (c.measureText(s).width <= max || size <= 22) break; size--; } while (size > 22);
      c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y);
    };
  }
  const ball = (c, x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); };
  const bg = c => { c.clearRect(0, 0, 960, 480); c.fillStyle = '#0d201a'; c.fillRect(0, 0, 960, 480); };

  /* 整數滑桿：list = [{y,min,max,get,set,col,label}]，軌道固定在 X0~X1 */
  function sliders(cv, c, list, redraw, X0 = 300, X1 = 880) {
    const txt = pen(c);
    const paint = () => list.forEach(s => {
      const x = X0 + (X1 - X0) * (s.get() - s.min) / (s.max - s.min);
      txt(s.label(), 24, s.y, s.col, 24, 'left', X0 - 56);
      c.lineWidth = 8; c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(X1, s.y); c.stroke();
      c.strokeStyle = s.col; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(x, s.y); c.stroke();
      ball(c, x, s.y, 18, s.col);
    });
    let drag = null;
    const pos = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * 960 / r.width, y: (e.clientY - r.top) * 480 / r.height}; };
    const hit = p => list.find(s => Math.abs(p.y - s.y) < 28 && p.x > X0 - 30 && p.x < X1 + 30);
    const set = p => { const v = Math.max(drag.min, Math.min(drag.max, Math.round(drag.min + (p.x - X0) / (X1 - X0) * (drag.max - drag.min)))); if (v !== drag.get()) { drag.set(v); redraw(); } };
    cv.addEventListener('pointerdown', e => { const p = pos(e); drag = hit(p); if (drag) { cv.setPointerCapture(e.pointerId); set(p); e.preventDefault(); } });
    cv.addEventListener('pointermove', e => { if (drag) set(pos(e)); });
    ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drag = null; }));
    cv.addEventListener('touchstart', e => { if (hit(pos(e.touches[0]))) e.preventDefault(); }, {passive: false});
    return paint;
  }
  const button = (host, fn) => { const b = document.createElement('button'); b.type = 'button'; b.addEventListener('click', fn); host.append(b); return b; };
  const listen = f => { document.addEventListener('langchange', f); document.addEventListener('motiontab', f); f(); };

  /* ── lab2：金屬放進離子溶液 ── */
  (() => {
    const cv = $('lab2'), out = $('out2'), ctl = $('ctl2');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    const M = [
      {s: 'Mg', zh: '鎂', en: 'Mg', col: '#dfe4e8', ion: 'Mg²⁺', q: 2, liq: '200,225,240'},
      {s: 'Zn', zh: '鋅', en: 'Zn', col: '#aebcc6', ion: 'Zn²⁺', q: 2, liq: '200,225,240'},
      {s: 'Fe', zh: '鐵', en: 'Fe', col: '#83807c', ion: 'Fe²⁺', q: 2, liq: '150,215,160'},
      {s: 'Pb', zh: '鉛', en: 'Pb', col: '#6f7887', ion: 'Pb²⁺', q: 2, liq: '200,225,240'},
      {s: 'Cu', zh: '銅', en: 'Cu', col: '#d9814f', ion: 'Cu²⁺', q: 2, liq: '60,150,255'},
      {s: 'Ag', zh: '銀', en: 'Ag', col: '#f4f7fa', ion: 'Ag⁺', q: 1, liq: '200,225,240'}
    ];
    let metal = 1, ion = 4, guess = null, p = 0, raf = 0;
    const reacts = () => metal < ion;
    const reset = () => { guess = null; p = 0; cancelAnimationFrame(raf); };
    const paintSl = sliders(cv, c, [
      {y: 382, min: 0, max: 5, col: TEAL, get: () => metal, set: v => { metal = v; reset(); }, label: () => tr('金屬：', 'Metal: ') + tr(M[metal].zh + ' ', '') + M[metal].s},
      {y: 442, min: 0, max: 5, col: CORAL, get: () => ion, set: v => { ion = v; reset(); }, label: () => tr('溶液：', 'Solution: ') + M[ion].ion}
    ], draw);
    const mix = (a, b, t) => { const A = a.split(',').map(Number), B = b.split(',').map(Number); return A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(','); };
    function draw() {
      bg(c);
      const A = M[metal], B = M[ion], go = guess !== null && reacts();
      const liq = go ? mix(B.liq, A.liq, p * 0.85) : B.liq;
      ChemGlass.beaker(c, {x: 480, y: 340, w: 260, h: 250, level: 0.68, col: liq, inner: () => {
        c.fillStyle = A.col; c.fillRect(455, 80, 50, 230);
        c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(461, 80, 8, 230);
        if (go) for (let i = 0; i < 90; i++) {
          const k = (i * 0.61803) % 1, side = i % 2 ? 1 : -1, y = 185 + ((i * 37) % 120);
          if (k > p) continue;
          ball(c, 480 + side * (26 + ((i * 13) % 8) * p), y, 3 + 4 * p * ((i % 3) / 2 + 0.4), B.col);
        }
      }});
      txt(A.s, 480, 50, A.col, 28);
      txt(tr(A.zh + '片', A.s + ' strip'), 220, 110, WHITE, 26);
      txt(B.ion + tr(' 溶液', ' solution'), 220, 240, TEAL, 26);
      if (guess !== null && p >= 1) {
        txt(go ? tr('析出' + B.zh, B.s + ' deposits') : tr('沒有反應', 'No reaction'), 750, 175, go ? YEL : DIM, 30, 'center', 300);
      } else txt(guess === null ? tr('先猜猜看', 'Make a guess') : tr('觀察中……', 'Watching…'), 750, 175, DIM, 28);
      paintSl();
      if (guess === null) out.textContent = tr('選好金屬和溶液後，按下面的按鈕猜一猜。', 'Pick a metal and a solution, then guess with a button below.');
      else if (p < 1) out.textContent = tr('反應觀察中……', 'Observing…');
      else {
        const ok = guess === reacts() ? tr('猜對了！', 'Right! ') : tr('再想想：', 'Not quite: ');
        if (!reacts()) out.textContent = ok + (metal === ion ? tr('金屬和離子是同一種元素，沒有淨變化。', 'Same element: no net change.') : tr(`${A.zh}比${B.zh}不活潑，電子不會交給 ${B.ion}。`, `${A.s} is less reactive than ${B.s}, so it keeps its electrons.`));
        else {
          const a = A.q, b = B.q, g = a === 2 && b === 2 ? 2 : 1, na = b / g, nb = a / g, k = n => n > 1 ? n : '';
          out.textContent = ok + `${k(na)}${A.s} + ${k(nb)}${B.ion} → ${k(na)}${A.ion} + ${k(nb)}${B.s}`;
        }
      }
    }
    function run(g) {
      guess = g; p = 0; cancelAnimationFrame(raf);
      let t0 = 0;
      const step = t => { t0 = t0 || t; p = Math.min(1, (t - t0) / 2200); draw(); if (p < 1) raf = requestAnimationFrame(step); };
      raf = requestAnimationFrame(step);
    }
    const yes = button(ctl, () => run(true)), no = button(ctl, () => run(false));
    listen(() => { yes.textContent = tr('我猜會反應', 'It will react'); no.textContent = tr('我猜不反應', 'No reaction'); draw(); });
  })();

  /* ── lab4：鋅和硝酸，要用掉多少硝酸 ── */
  (() => {
    const cv = $('lab4'), out = $('out4');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    /* z：鋅的個數；k：每個被還原的氮得到的電子；r：被還原的氮；extra：銨根另外配對的硝酸根 */
    const P = [
      {s: 'NO₂', z: 1, k: 1, r: 2, extra: 0}, {s: 'NO', z: 3, k: 3, r: 2, extra: 0}, {s: 'N₂O', z: 4, k: 4, r: 2, extra: 0},
      {s: 'N₂', z: 5, k: 5, r: 2, extra: 0}, {s: 'NH₄NO₃', z: 4, k: 8, r: 1, extra: 1}
    ];
    let pr = 1, h = 4;
    const paintSl = sliders(cv, c, [
      {y: 382, min: 0, max: 4, col: TEAL, get: () => pr, set: v => { pr = v; }, label: () => tr('產物：', 'Product: ') + P[pr].s},
      {y: 442, min: 1, max: 16, col: CORAL, get: () => h, set: v => { h = v; }, label: () => 'HNO₃：' + h + ' mol'}
    ], draw);
    function draw() {
      bg(c);
      const q = P[pr], keep = 2 * q.z + q.extra, need = keep + q.r;
      txt(tr(`鋅 ${q.z} mol，給出 ${2 * q.z} mol 電子`, `${q.z} mol Zn gives ${2 * q.z} mol e⁻`), 480, 28, YEL, 26);
      for (let i = 0; i < q.z; i++) {
        const x = 480 + (i - (q.z - 1) / 2) * 92;
        ball(c, x, 76, 26, '#aebcc6'); txt('Zn', x, 77, '#0d201a', 22);
        [-14, 14].forEach(d => { ball(c, x + d, 114, 10, TEAL); c.fillStyle = '#0d201a'; c.fillRect(x + d - 6, 112.5, 12, 3); });
      }
      txt(tr('硝酸（每顆＝1 mol）', 'Nitric acid (1 ball = 1 mol)'), 480, 160, WHITE, 24);
      const total = Math.max(h, need), per = 8, dx = 78;
      for (let i = 0; i < total; i++) {
        const row = Math.floor(i / per), inRow = Math.min(per, total - row * per);
        const x = 480 + (i % per - (inRow - 1) / 2) * dx, y = 206 + row * 62;
        const role = i < keep ? 0 : i < need ? 1 : 2;
        if (i >= h) { c.save(); c.setLineDash([6, 6]); c.strokeStyle = role ? CORAL : GREEN; c.lineWidth = 3; c.beginPath(); c.arc(x, y, 26, 0, 7); c.stroke(); c.restore(); txt('?', x, y + 1, DIM, 26); continue; }
        ball(c, x, y, 26, role === 0 ? GREEN : role === 1 ? CORAL : '#5d6f69');
        txt(role === 0 ? '+5' : role === 1 ? tr('還原', 'red.') : tr('剩', 'left'), x, y + 1, '#0d201a', 22);
      }
      ball(c, 210, 330, 11, GREEN); txt(tr('維持 +5（硝酸根）', 'stays +5 (nitrate)'), 232, 330, WHITE, 22, 'left', 260);
      ball(c, 560, 330, 11, CORAL); txt(tr(`被還原（每個 N 得 ${q.k} e⁻）`, `reduced (${q.k} e⁻ per N)`), 582, 330, WHITE, 22, 'left', 340);
      paintSl();
      if (h < need) out.textContent = h <= keep ? tr('硝酸不夠：連配成硝酸鹽和還原產物都湊不齊。', 'Not enough acid for both the nitrate salt and the reduced product.') : tr('還差一點：被還原的氮不夠，電子帳對不上。', 'Almost: too few nitrogen atoms to take all the electrons.');
      else if (h > need) out.textContent = tr(`太多了：有 ${h - need} mol 硝酸用不到。`, `Too much: ${h - need} mol of acid is left over.`);
      else out.textContent = tr(`剛好！Zn：HNO₃ = ${q.z}：${need}`, `Balanced! Zn : HNO₃ = ${q.z} : ${need}`) + (pr === 2 || pr === 4 ? tr('　（N₂O 和 NH₄NO₃ 的比例相同）', ' (same ratio for N₂O and NH₄NO₃)') : '');
    }
    listen(draw);
  })();

  /* ── lab5：過錳酸鉀滴定草酸鈉 ── */
  (() => {
    const cv = $('lab5'), out = $('out5'), ctl = $('ctl5');
    if (!cv) return;
    const c = cv.getContext('2d'), txt = pen(c);
    const ENDS = [224, 168, 272, 196];          /* 終點時的滴定量，單位 0.05 mL（1 滴） */
    let run = 0, n = 0, t0 = -1e9, calc = false, raf = 0;
    function draw(now = performance.now()) {
      bg(c);
      const end = ENDS[run], V = n * 0.05, over = n - end, fade = n < 40 ? 2000 : 700;
      const flash = n && n < end ? Math.max(0, 1 - (now - t0) / fade) : 0;
      /* 滴定管（0～25 mL），左側鐵架夾住 */
      ChemGlass.stand(c, {x: 110, y: 462, h: 440, clampY: 110, clampX: 232});
      const bx = 250, top = 30, bot = 250, yv = v => top + 12 + (bot - top - 24) * v / 25;
      c.fillStyle = 'rgba(150,70,200,.8)'; c.fillRect(bx - 17, yv(Math.min(25, V)), 34, bot - yv(Math.min(25, V)));
      c.strokeStyle = 'rgba(214,240,250,.9)'; c.lineWidth = 2.5; c.strokeRect(bx - 18, top, 36, bot - top);
      c.beginPath(); c.moveTo(bx - 6, bot); c.lineTo(bx - 3, bot + 30); c.lineTo(bx + 3, bot + 30); c.lineTo(bx + 6, bot); c.stroke();
      for (let v = 0; v <= 25; v += 5) { c.beginPath(); c.moveTo(bx + 18, yv(v)); c.lineTo(bx + 4, yv(v)); c.lineWidth = 1.5; c.stroke(); txt(String(v), bx + 28, yv(v), DIM, 22, 'left'); }
      txt('0.0200 M KMnO₄', bx + 72, 34, '#d9a6ff', 24, 'left');
      if (n && now - t0 < 260) ball(c, bx, bot + 34 + (now - t0) * 0.22, 6, '#a050d0');
      /* 燒杯 */
      const pink = over === 0 ? 1 : over > 0 ? 1 : 0;
      const col = over > 0 ? '150,60,200' : pink ? '255,150,200' : '205,228,240';
      ChemGlass.beaker(c, {x: bx, y: 452, w: 170, h: 120, level: 0.5, col, colA: over > 0 ? Math.min(0.92, 0.55 + over * 0.04) : 0.6, ticks: false, inner: (cc, g) => {
        if (flash > 0) { const gr = c.createRadialGradient(bx, g.surfY, 4, bx, g.surfY + 20, 70); gr.addColorStop(0, `rgba(150,60,200,${flash})`); gr.addColorStop(1, 'rgba(150,60,200,0)'); c.fillStyle = gr; c.fillRect(g.x0, g.surfY - 8, g.x1 - g.x0, 90); }
      }});
      /* 右側讀數 */
      txt(tr('已加入', 'Added'), 660, 80, DIM, 26);
      txt(V.toFixed(2) + ' mL', 660, 130, YEL, 46);
      const state = over > 0 ? tr('顏色太深：超過終點了', 'Too dark: past the end point') : over === 0 ? tr('淡粉紅色不退：終點！', 'Faint pink stays: end point!')
        : flash > 0 ? tr('紫色正在褪去……', 'Purple is fading…') : n ? tr('又變回無色', 'Colourless again') : tr('溶液無色', 'Colourless');
      txt(state, 660, 190, over > 0 ? CORAL : over === 0 ? '#ff9ccc' : WHITE, 28, 'center', 540);
      if (calc) {
        const mn = 0.02 * V, ox = mn * 2.5;
        [`n(MnO₄⁻) = 0.0200 × ${V.toFixed(2)} = ${mn.toFixed(3)} mmol`, `n(C₂O₄²⁻) = ${mn.toFixed(3)} × 5/2 = ${ox.toFixed(3)} mmol`,
          `[C₂O₄²⁻] = ${ox.toFixed(3)} ÷ 10.0 = ${(ox / 10).toFixed(4)} M`].forEach((s, i) => txt(s, 660, 270 + i * 52, i === 2 ? YEL : WHITE, 24, 'center', 540));
        if (over > 0) txt(tr('超過終點，算出的濃度會偏高', 'Overshooting gives a value that is too high'), 660, 432, CORAL, 24, 'center', 540);
      } else txt(tr('找到終點後，自己先算一次濃度', 'At the end point, work out the molarity yourself'), 660, 300, DIM, 24, 'center', 540);
      out.textContent = over >= 0 ? tr('讀出體積，算出草酸鈉濃度，再按「看算法」核對。', 'Read the volume, calculate the molarity, then check with “Show method”.')
        : tr('接近終點時改用一滴一滴加。', 'Near the end, switch to single drops.');
      if (flash > 0 || (n && now - t0 < 260)) { cancelAnimationFrame(raf); raf = requestAnimationFrame(draw); }
    }
    const add = k => { if (n >= 500) return; n = Math.min(500, n + k); t0 = performance.now(); calc = false; draw(); };
    const B = [button(ctl, () => add(20)), button(ctl, () => add(2)), button(ctl, () => add(1)),
      button(ctl, () => { if (n >= ENDS[run]) { calc = true; draw(); } else out.textContent = tr('還沒到終點，先繼續滴。', 'Not at the end point yet.'); }),
      button(ctl, () => { run = (run + 1) % ENDS.length; n = 0; calc = false; draw(); })];
    const names = () => [tr('加 1 mL', 'Add 1 mL'), tr('加 0.1 mL', 'Add 0.1 mL'), tr('加 1 滴', 'Add 1 drop'), tr('看算法', 'Show method'), tr('換一瓶', 'New sample')];
    listen(() => { names().forEach((s, i) => { B[i].textContent = s; }); draw(); });
  })();
})();
