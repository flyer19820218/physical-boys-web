/* ==================================================================
   從一個細胞到一個生命｜動畫播放器（2027-01-01）  window.OrgStage
   外層加法：在每個分頁的標題下面加一塊動畫板，不改 organization_v3.js、照片、層次圖。
   學生操作：切入自動播第 1 步，一次一步、播完停住；老師講解：從頭連播（由 biology_organization_teach_1030_v1.js 呼叫）。
   和照片連動：原本的「選擇觀察對象」按了，動畫跟著換；點動畫步驟，照片也跟著換。
   全課只有這一條 requestAnimationFrame；離開分頁、捲出畫面、封面還在、全螢幕看照片、分頁隱藏都會停。
   ================================================================== */
(function (root) {
  'use strict';
  const doc = root.document, A = root.OrgArt, O = root.Organization, { tr, clamp } = A;
  const q = (s, n) => (n || doc).querySelector(s), esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const B = [], G = { tour: false, follow: true, raf: 0, last: 0, tab: 0 };
  const VIEWER = ['singleViewer', 'workViewer', 'tissuesViewer', 'humanViewer', 'plantViewer'];

  function build(i, def) {
    const les = doc.getElementById('lesson' + i), el = doc.createElement('div'); el.className = 'board org-anim'; el.id = 'orgAnim' + i;
    const multi = def.clips.length > 1;
    el.innerHTML = `<h3 data-zh="${esc(def.title[0])}" data-en="${esc(def.title[1])}">${esc(tr(...def.title))}</h3>` +
      (multi ? `<div class="oa-clips" role="group" aria-label="選擇動畫 Choose an animation">${def.clips.map((k, n) => `<button type="button" class="oa-clip" data-clip="${n}" data-zh="${esc(k.name[0])}" data-en="${esc(k.name[1])}">${esc(tr(...k.name))}</button>`).join('')}</div>` : '') +
      `<canvas class="oa-canvas" id="orgCanvas${i}" width="900" height="540" role="img"></canvas>` +
      `<div class="oa-info"><button type="button" class="oa-photo" hidden><span class="oa-pic"></span><span class="oa-pic-label"></span></button><p class="oa-caption" aria-live="polite"></p></div>` +
      `<div class="oa-steps" role="group" aria-label="動畫步驟 Animation steps"></div><p class="oa-note" data-zh="原創示意動畫：大小、顏色和速度都經過簡化，不是照片，也不是真實比例。" data-en="Original teaching animation: size, color and speed are simplified; not a photo, not to scale.">${esc(tr('原創示意動畫：大小、顏色和速度都經過簡化，不是照片，也不是真實比例。', 'Original teaching animation: size, color and speed are simplified; not a photo, not to scale.'))}</p>`;
    const h2 = q('h2', les); h2.after(el);
    const b = { i, def, el, cv: q('canvas', el), cap: q('.oa-caption', el), steps: q('.oa-steps', el), photo: q('.oa-photo', el), clip: 0, T: 0, end: 0, paused: false, over: false, seen: false, shown: '' };
    def.clips.forEach(k => { k.START = []; k.TOTAL = 0; k.steps.forEach(s => { k.START.push(k.TOTAL); k.TOTAL += s.d; }); });
    b.end = def.clips[0].steps[0].d; B[i] = b;
    el.addEventListener('click', e => {
      const s = e.target.closest('.oa-step'), c = e.target.closest('.oa-clip'), p = e.target.closest('.oa-photo');
      if (s) go(b, b.clip, +s.dataset.step); else if (c) go(b, +c.dataset.clip, 0); else if (p) doc.getElementById(VIEWER[i]).scrollIntoView({ block: 'start', behavior: 'smooth' });
    });
    /* 原本的觀察對象按鈕 → 動畫跟著換 */
    if (def.group) doc.querySelectorAll(`[data-group="${def.group}"][data-pick]`).forEach(x => x.addEventListener('click', () => {
      if (G.syncing || !G.follow) return; const n = +x.dataset.pick, pos = def.fromPick(n); go(b, pos[0], pos[1]);
    }));
    new root.IntersectionObserver(l => { b.seen = l[l.length - 1].isIntersecting; wake(); }, { threshold: 0.3 }).observe(b.cv);
  }
  const clipOf = b => b.def.clips[b.clip];
  const stepOf = b => { const k = clipOf(b); let s = 0; while (s + 1 < k.steps.length && b.T >= k.START[s + 1] - 1e-6) s++; return s; };
  function go(b, clip, step) { b.clip = clip; const k = clipOf(b); b.T = k.START[step]; b.end = G.tour ? k.TOTAL : b.T + k.steps[step].d; b.paused = false; b.over = false; sync(b); wake(); }

  function sync(b) {
    const s = stepOf(b), key = b.clip + '-' + s; if (b.shown === key) return; const k = clipOf(b), st = k.steps[s];
    if (b.shown.split('-')[0] !== String(b.clip)) {
      b.steps.style.setProperty('--n', k.steps.length);
      b.steps.innerHTML = k.steps.map((x, n) => { const z = (n + 1) + ' ' + x.n[0], e = (n + 1) + ' ' + x.n[1]; return `<button type="button" class="oa-step" data-step="${n}" data-zh="${esc(z)}" data-en="${esc(e)}">${esc(tr(z, e))}</button>`; }).join('');
      b.el.querySelectorAll('.oa-clip').forEach((x, n) => { x.classList.toggle('active', n === b.clip); x.setAttribute('aria-pressed', String(n === b.clip)); });
    }
    b.shown = key;
    b.steps.querySelectorAll('.oa-step').forEach((x, n) => { x.classList.toggle('active', n === s); x.setAttribute('aria-pressed', String(n === s)); });
    b.cap.dataset.zh = st.cap[0]; b.cap.dataset.en = st.cap[1]; b.cap.textContent = tr(...st.cap);
    b.cv.setAttribute('aria-label', tr(...st.n) + '：' + tr(...st.cap));
    /* 照片小圖：這一步對應的真實照片 */
    const pick = b.def.toPick ? b.def.toPick(b.clip, s) : -1; b.photo.hidden = pick < 0;
    if (pick < 0) return; const it = O.groups[b.def.group][pick], src = O.sources[it.source], pic = q('.oa-pic', b.photo), lab = q('.oa-pic-label', b.photo);
    if (pic.dataset.key !== it.source) { pic.dataset.key = it.source; pic.innerHTML = src.crop ? `<svg viewBox="${src.crop.join(' ')}" aria-hidden="true"><image href="${src.path}" width="${O.atlas.human.w}" height="${O.atlas.human.h}"/></svg>` : `<img src="assets/biology/photos/${src.file}" alt="" draggable="false">`; }
    lab.dataset.zh = src.crop ? '下方示意圖 ↓' : '下方真實照片 ↓'; lab.dataset.en = src.crop ? 'Illustration below ↓' : 'Real photo below ↓'; lab.textContent = tr(lab.dataset.zh, lab.dataset.en);
    if (G.follow && O.getState().selected[b.def.group] !== pick) { G.syncing = true; const x = q(`[data-group="${b.def.group}"][data-pick="${pick}"]`); if (x) x.click(); G.syncing = false; }
  }

  const cover = () => { const n = doc.getElementById('introScreen'); return !!n && !n.hidden; };
  const running = b => !!b && !b.paused && !doc.hidden && (b.seen || G.tour) && !cover() && !doc.body.classList.contains('org-open');
  function frame(now) {
    G.raf = 0; const b = B[G.tab]; if (!b) return; const dt = G.last ? clamp((now - G.last) / 1000, 0, 0.1) : 0; G.last = now;
    if (running(b)) {
      b.T += dt;
      if (b.T >= b.end - 0.001) {
        if (G.tour && b.clip + 1 < b.def.clips.length) { b.clip++; b.T = 0; b.end = clipOf(b).TOTAL; }
        else { b.T = b.end - 0.001; b.paused = true; if (G.tour) b.over = true; }
      }
    }
    sync(b); draw(b); if (running(b)) G.raf = root.requestAnimationFrame(frame); else G.last = 0;
  }
  function draw(b) { const k = clipOf(b), s = stepOf(b), c = A.begin(b.cv, wake); c.save(); k.steps[s].draw(c, b.T - k.START[s]); c.restore(); c.globalAlpha = 1; root.AnimBar.draw(c, A.W, k.START, k.TOTAL, b.T); }
  function wake() { if (!G.raf && !doc.hidden) G.raf = root.requestAnimationFrame(frame); }

  function setTab(i) { G.tab = i; G.last = 0; const b = B[i]; if (b && !G.tour) go(b, b.clip, 0); wake(); }
  root.OrgStage = {
    boards: B, wake, get tab() { return G.tab; },
    tour(i) { const b = B[i]; G.tab = i; G.tour = true; G.follow = true; go(b, 0, 0); },                      /* 從頭連播 */
    leave(i) { const b = B[i]; G.tour = false; G.follow = true; b.shown = b.shown || ''; go(b, 0, 0); },      /* 還原成剛進來的樣子 */
    follow(v) { G.follow = v; }, pause(i, p) { const b = B[i]; if (b.over) return; b.paused = p; wake(); },
    over: i => B[i].over, total: i => B[i].def.clips.reduce((a, k) => a + k.TOTAL, 0),
    at: i => { const b = B[i]; let t = b.T; for (let n = 0; n < b.clip; n++) t += b.def.clips[n].TOTAL; return t; },
    seek(i, clip, step, u) { const b = B[i]; G.tab = i; b.clip = clip; b.T = clipOf(b).START[step] + Math.min(u, clipOf(b).steps[step].d - 0.001); b.end = b.T; b.paused = true; sync(b); wake(); }
  };
  (root.OrgScenes || []).forEach((d, i) => d && build(i, d));
  doc.querySelectorAll('[data-tab].tab-btn').forEach(x => x.addEventListener('click', () => setTab(+x.dataset.tab)));
  doc.querySelectorAll('[data-language]').forEach(x => x.addEventListener('click', () => { B.forEach(b => { if (b) b.cv.setAttribute('aria-label', b.cap.textContent); }); wake(); }));
  doc.addEventListener('visibilitychange', () => { G.last = 0; if (doc.hidden && G.raf) { root.cancelAnimationFrame(G.raf); G.raf = 0; } else wake(); });
  const cov = doc.getElementById('introScreen'), mo = new root.MutationObserver(wake); if (cov) mo.observe(cov, { attributes: true, attributeFilter: ['hidden'] }); mo.observe(doc.body, { attributes: true, attributeFilter: ['class'] });
  B.forEach(sync); setTab(0); if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(wake);
})(window);
