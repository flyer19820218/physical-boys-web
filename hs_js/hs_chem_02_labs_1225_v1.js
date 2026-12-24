/* 化2 動手做：限量試劑（2H₂ + O₂ → 2H₂O），滑桿畫在圖下方，學生自己調分子份數。 */
(() => {
  'use strict';
  const cv = document.getElementById('lab4'), out = document.getElementById('out4');
  if (!cv) return;
  const c = cv.getContext('2d'), n = {h: 4, o: 4}, MAX = 8;
  const SL = [{k: 'h', y: 376, col: '#4dd2ff', name: 'H₂'}, {k: 'o', y: 436, col: '#ff8040', name: 'O₂'}];
  const X0 = 250, X1 = 800;
  const txt = (s, x, y, col = '#f6f3ea', size = 24, align = 'center') => {
    c.font = `700 ${size}px "Noto Sans TC","JetBrains Mono",sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y);
  };
  const ball = (x, y, r, col) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); };
  const mol = (x, y, type) => {
    if (type === 'h') { ball(x - 9, y, 11, '#4dd2ff'); ball(x + 9, y, 11, '#4dd2ff'); }
    else if (type === 'o') { ball(x - 11, y, 15, '#ff8040'); ball(x + 11, y, 15, '#ff8040'); }
    else { ball(x, y - 4, 15, '#ff8040'); ball(x - 15, y + 10, 10, '#4dd2ff'); ball(x + 15, y + 10, 10, '#4dd2ff'); }
  };
  const group = (list, x) => list.forEach((t, i) => mol(x + (i % 4) * 56 + 16, 90 + Math.floor(i / 4) * 62, t));
  function draw() {
    const times = Math.min(Math.floor(n.h / 2), n.o), water = times * 2, lh = n.h - water, lo = n.o - times;
    c.clearRect(0, 0, 960, 480); c.fillStyle = '#0d201a'; c.fillRect(0, 0, 960, 480);
    txt(tr('反應前', 'Before'), 150, 36, '#ffe066', 26); txt(tr('生成的水', 'Water formed'), 480, 36, '#ffe066', 26); txt(tr('剩下的', 'Left over'), 810, 36, '#ffe066', 26);
    group([...Array(n.h).fill('h'), ...Array(n.o).fill('o')].slice(0, 16), 50);
    group(Array(water).fill('w'), 380);
    group([...Array(lh).fill('h'), ...Array(lo).fill('o')], 710);
    txt('→', 320, 180, '#a3b8b0', 46); txt('+', 640, 180, '#a3b8b0', 46);
    SL.forEach(s => {
      const x = X0 + (X1 - X0) * n[s.k] / MAX;
      txt(`${s.name} ${n[s.k]} ${tr('份', '')}`, 150, s.y, s.col, 26);
      c.lineWidth = 8; c.lineCap = 'round';
      c.strokeStyle = 'rgba(255,255,255,.2)'; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(X1, s.y); c.stroke();
      c.strokeStyle = s.col; c.beginPath(); c.moveTo(X0, s.y); c.lineTo(x, s.y); c.stroke();
      ball(x, s.y, 18, s.col);
    });
    const who = !n.h && !n.o ? tr('還沒放反應物', 'No reactants yet') : lh === 0 && lo === 0 ? tr('恰好用完，沒有剩餘', 'Exactly used up')
      : n.h / 2 < n.o ? tr('限量試劑是 H₂', 'H₂ is limiting') : tr('限量試劑是 O₂', 'O₂ is limiting');
    out.textContent = `${who}${tr('；生成水 ', '; water ')}${water}${tr(' 份', '')}`;
  }
  let drag = null;
  const pos = e => { const r = cv.getBoundingClientRect(); return {x: (e.clientX - r.left) * 960 / r.width, y: (e.clientY - r.top) * 480 / r.height}; };
  const set = p => { n[drag.k] = Math.max(0, Math.min(MAX, Math.round((p.x - X0) / (X1 - X0) * MAX))); draw(); };
  cv.addEventListener('pointerdown', e => {
    const p = pos(e); drag = SL.find(s => Math.abs(p.y - s.y) < 28 && p.x > X0 - 30 && p.x < X1 + 30);
    if (drag) { cv.setPointerCapture(e.pointerId); set(p); e.preventDefault(); }
  });
  cv.addEventListener('pointermove', e => { if (drag) set(pos(e)); });
  ['pointerup', 'pointercancel'].forEach(t => cv.addEventListener(t, () => { drag = null; }));
  cv.addEventListener('touchstart', e => { const p = pos(e.touches[0]); if (p.y > 345) e.preventDefault(); }, {passive: false});
  document.addEventListener('langchange', draw);
  document.addEventListener('motiontab', draw);
  draw();
})();
