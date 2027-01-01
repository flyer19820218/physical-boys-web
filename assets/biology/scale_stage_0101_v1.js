/* ==================================================================
   生命的尺度｜動畫播放器（2027-01-01）  window.ScaleStage
   ・分頁1、4 的標題下面各加一塊五步動畫板（學生：一次播一步、播完停住；老師：從頭連播）。
   ・#travelCanvas、#unitsCanvas、#scienceCanvas、#toolsCanvas 由這裡畫，數值只讀 scale_v2.js 的狀態，不改它。
   ・全課只有這一條 requestAnimationFrame；離開分頁、捲出畫面、封面還在、分頁隱藏都會停。
   ================================================================== */
(function (root) {
  'use strict';
  const doc = root.document, A = root.ScaleArt, R = root.ScaleScenes, L = root.LifeScale, { tr, clamp } = A;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'), $ = id => doc.getElementById(id);
  const B = {}, G = { tab: 0, tour: false, frozen: false, raf: 0, last: 0 }, live = [];

  /* ───────── 五步動畫板 ───────── */
  function build(i, def) {
    const el = doc.createElement('div'); el.className = 'board scale-anim'; el.id = 'scaleAnim' + i;
    el.innerHTML = `<h3 data-zh="${esc(def.title[0])}" data-en="${esc(def.title[1])}">${esc(tr(...def.title))}</h3><canvas class="sa-canvas" id="scaleAnimCanvas${i}" width="960" height="600" role="img"></canvas><p class="sa-caption" aria-live="polite"></p><div class="sa-steps" role="group" aria-label="動畫步驟 Animation steps">${def.steps.map((s, n) => `<button type="button" class="sa-step" data-step="${n}" data-zh="${n + 1} ${esc(s.n[0])}" data-en="${n + 1} ${esc(s.n[1])}">${n + 1} ${esc(tr(...s.n))}</button>`).join('')}</div><p class="sa-note" data-zh="${esc(def.note[0])}" data-en="${esc(def.note[1])}">${esc(tr(...def.note))}</p>`;
    doc.querySelector('#lesson' + i + ' h2').after(el);
    const b = { i, def, el, cv: el.querySelector('canvas'), cap: el.querySelector('.sa-caption'), START: [], TOTAL: 0, T: 0, end: 0, paused: false, over: false, seen: false, shown: -1 };
    def.steps.forEach(s => { b.START.push(b.TOTAL); b.TOTAL += s.d; }); b.end = def.steps[0].d; B[i] = b;
    el.addEventListener('click', e => { const s = e.target.closest('.sa-step'); if (s) go(b, +s.dataset.step); });
    watch(b.cv, b);
  }
  const watch = (cv, o) => new root.IntersectionObserver(l => { o.seen = l[l.length - 1].isIntersecting; wake(); }, { threshold: 0.15 }).observe(cv);
  const stepOf = b => { let s = 0; while (s + 1 < b.START.length && b.T >= b.START[s + 1] - 1e-6) s++; return s; };
  function go(b, n) { b.T = b.START[n]; b.end = G.tour ? b.TOTAL : b.T + b.def.steps[n].d; b.paused = b.over = false; sync(b); wake(); }
  function sync(b) {
    const s = stepOf(b); if (b.shown === s) return; b.shown = s; const st = b.def.steps[s];
    b.el.querySelectorAll('.sa-step').forEach((x, n) => { x.classList.toggle('active', n === s); x.setAttribute('aria-pressed', String(n === s)); });
    b.cap.dataset.zh = st.cap[0]; b.cap.dataset.en = st.cap[1]; b.cap.textContent = tr(...st.cap); b.cv.setAttribute('aria-label', tr(...st.n) + '：' + tr(...st.cap));
  }
  function drawBoard(b) { const s = stepOf(b), c = A.begin(b.cv, b.def.H); c.save(); b.def.steps[s].draw(c, b.T - b.START[s]); c.restore(); c.globalAlpha = 1; root.AnimBar.draw(c, A.W, b.START, b.TOTAL, b.T); }

  /* ───────── 唯一的動畫迴圈 ───────── */
  const cover = () => { const n = $('introScreen'); return !!n && !n.hidden; }, open = () => doc.body.classList.contains('scale-open');
  const boardOn = b => !!b && !b.paused && !doc.hidden && (b.seen || G.tour) && !cover() && !open();
  const liveOn = v => v.def.tab === G.tab && v.seen && !doc.hidden && !cover() && !G.frozen && (v.def.live || v.def.busy());
  function frame(now) {
    G.raf = 0; const dt = G.last ? clamp((now - G.last) / 1000, 0, 0.1) : 0; G.last = now; const b = B[G.tab]; let more = false;
    if (b) { if (boardOn(b)) { b.T += dt; if (b.T >= b.end - 0.001) { b.T = b.end - 0.001; b.paused = true; if (G.tour) b.over = true; } } sync(b); if (b.seen || G.tour || b.fresh !== false) { drawBoard(b); b.fresh = false; } more = boardOn(b); }
    for (const v of live) { if (v.def.tab !== G.tab) continue; const on = liveOn(v); if (!v.seen && !v.fresh) continue; const c = A.begin(v.cv, v.def.H); c.save(); v.def.draw(c, on ? dt : 0); c.restore(); v.fresh = false; more = more || liveOn(v); }
    if (more) G.raf = root.requestAnimationFrame(frame); else G.last = 0;
  }
  function wake() { if (!G.raf && !doc.hidden) G.raf = root.requestAnimationFrame(frame); }
  const refresh = () => { live.forEach(v => { v.fresh = true; }); Object.values(B).forEach(b => { b.fresh = true; }); wake(); };

  function setTab(i) { const same = G.tab === i; G.tab = i; G.last = 0; if (B[i] && !G.tour) go(B[i], 0); if (!same || !G.ready) live.forEach(v => { if (v.def.tab === i && v.def.enter) v.def.enter(); }); G.ready = true; refresh(); }
  root.ScaleStage = {
    boards: B, wake, refresh, get tab() { return G.tab; },
    tour(i) { G.tab = i; G.tour = true; go(B[i], 0); }, leave(i) { G.tour = false; go(B[i], 0); },
    pause(i, p) { if (B[i].over) return; B[i].paused = p; wake(); }, over: i => B[i].over, total: i => B[i].TOTAL, at: i => B[i].T,
    freeze(v) { G.frozen = v; G.last = 0; wake(); }, get frozen() { return G.frozen; },
    seek(i, n, u) { const b = B[i]; G.tab = i; b.T = b.START[n] + Math.min(u, b.def.steps[n].d - 0.001); b.end = b.T; b.paused = true; sync(b); refresh(); }
  };
  Object.keys(R.tours).forEach(i => build(+i, R.tours[i]));
  Object.keys(R.live).forEach(id => { const cv = $(id); if (!cv) return; const v = { cv, def: R.live[id], seen: false, fresh: true }; live.push(v); watch(cv, v); });
  L.onChange = refresh;

  /* 觀察工具：全螢幕時用兩顆鈕切換「示意動畫／真實照片」（和分頁1 的做法相同） */
  (function () {
    const lab = $('toolsLab'), bar = lab && lab.querySelector('.bio2-toolbar'); if (!bar) return; const g = doc.createElement('div'); g.className = 'bio2-control-group bio2-full-view-group';
    const mk = (id, zh, en) => `<button type="button" class="action-btn" id="${id}" data-zh="${zh}" data-en="${en}">${tr(zh, en)}</button>`; g.innerHTML = `<span class="bio2-group-label" data-zh="全螢幕主畫面" data-en="Fullscreen main view">${tr('全螢幕主畫面', 'Fullscreen main view')}</span><div class="bio2-media-switch">${mk('toolsViewAnim', '示意動畫', 'Animation')}${mk('toolsViewPhoto', '真實照片', 'Real photo')}</div>`; bar.append(g);
    const pick = v => { lab.dataset.saView = v; [['toolsViewAnim', 'anim'], ['toolsViewPhoto', 'photo']].forEach(p => { $(p[0]).classList.toggle('active', p[1] === v); $(p[0]).setAttribute('aria-pressed', String(p[1] === v)); }); refresh(); };
    $('toolsViewAnim').addEventListener('click', () => pick('anim')); $('toolsViewPhoto').addEventListener('click', () => pick('photo')); pick('anim');
  })();

  doc.querySelectorAll('.tab-btn[data-tab]').forEach(x => x.addEventListener('click', () => setTab(+x.dataset.tab)));
  doc.querySelectorAll('[data-language]').forEach(x => x.addEventListener('click', () => { Object.values(B).forEach(b => b.cv.setAttribute('aria-label', b.cap.textContent)); refresh(); }));
  doc.addEventListener('visibilitychange', () => { G.last = 0; if (doc.hidden && G.raf) { root.cancelAnimationFrame(G.raf); G.raf = 0; } else wake(); });
  const mo = new root.MutationObserver(refresh), cov = $('introScreen'); if (cov) mo.observe(cov, { attributes: true, attributeFilter: ['hidden'] }); mo.observe(doc.body, { attributes: true, attributeFilter: ['class'] });
  setTab(L.getState().tab); if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(refresh);
})(window);
