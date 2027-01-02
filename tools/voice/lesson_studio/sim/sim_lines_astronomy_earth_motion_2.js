// astronomy_earth_motion_2 逐句模擬：以假音訊（真實時間流動，每句 1.5～3 秒）逐句播放整課，
//  ・每句開始、句中（每 40ms 輪詢）、結束時讀頁面狀態（分頁、各動畫的角度／時間／選項／季節／運轉狀態、上方 ①～⑤ 亮格），
//    與 stage.json 推算的期望逐句比對；該運轉的句尾那一段數值要在變，該定格的要不變
//  ・全程不得出現 body.mode-teacher；每句結束時該句的畫布（會考題＝原題圖）要整張在畫面內：
//    以 48×48 取樣點計算，字幕框、兩側頭像、釘選黃條、所有看得到的固定按鈕都算遮擋，露出比例 < 0.99 就不合格
//  ・會考題：題號、記號數、是否公布答案（公布前「看答案」欄一定是空的）；猜一猜與 ＊停 期間不得出現已公布的狀態
//  ・整課播完後：各動畫狀態要還原成「剛進頁面」；再測「進度條跳句 → 暫停凍住 → 繼續 → 停止還原」
// 用法：先在 repo 根目錄 python3 -m http.server 8803，再
//   VW=1180 VH=820 NODE_PATH=$(npm root -g) node tools/voice/lesson_studio/sim/sim_lines_astronomy_earth_motion_2.js [輸出 json 路徑]
//   REAL=1＝每句用真實音檔長度（ffprobe，約 19 分鐘）；SHOTS=all 或 13,42,163＝要截圖的句號（句尾截）
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const REPO = path.resolve(__dirname, '../../../..');
const AUDIO = path.join(REPO, 'audio/astronomy_earth_motion_2/');
const manifest = JSON.parse(fs.readFileSync(AUDIO + 'manifest.json', 'utf8'));
const stage = JSON.parse(fs.readFileSync(AUDIO + 'stage.json', 'utf8'));
const OUT = process.argv[2] || path.join(process.env.TMPDIR || '/tmp', 'sim_em2_result.json');
const SHOTDIR = path.dirname(OUT);
const VW = +process.env.VW || 1180, VH = +process.env.VH || 820, TAG = VW + 'x' + VH;
const SHOTS = process.env.SHOTS || '';
const DUR = {};
if (process.env.REAL) manifest.items.forEach(it => { if (it.file) DUR[it.file] = +require('child_process').execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', AUDIO + 'mp3/' + it.file]).toString(); });
else manifest.items.forEach(it => { if (it.file && stage.acts && stage.acts[it.id]) DUR[it.file] = 3.4; });   // 句中有換畫面的句子給長一點，才量得到最後一個畫面

// ── 期望狀態（與 astronomy_earth_motion_2_voice_v1.js 的 SCENES 相同）──
const MARK = {
  tab1: [0, 0, 2, 3, 3, 4, 1, 2, 4, 3, 3], tab2: [0, 1, 3, 2, 3, 1, 2, 2, 3, 3, 3, 4, 3, 3, 3, 3, 4, 4, 4, 4, 1, 4, 2, 4],
  tab3: [0, 0, 1, 1, 1, 3, 3, 3], tab4: [0, 2, 4, 4, 4, 3, 2, 2], tab5: [3, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 3, 2, 2] };
const CVS = { tab1: 'dayCanvas', tab2: 'clockCanvas', tab3: 'sunCanvas', tab4: 'orbitCanvas', tab5: 'seasonCanvas' };
const CAPQ = { tab1: ['113-8', 12, 24], tab3: ['110-14', 9, 18], tab4: ['104-33', 9, 19] };   // 題號、第一步、公布答案的那一步
function want(tab, step) {
  step = step || 1;
  const q = CAPQ[tab];
  if (q && step >= q[1]) return { tab, cap: q[0], capRev: step >= q[2], marked: step > q[1], cvs: 'cap' };
  const w = { tab, mark: MARK[tab][step - 1], cvs: CVS[tab] };
  if (tab === 'tab1') {
    const S = [[25, .035, 1, 0], [25, .035, 0, 0], [25, .035, 0, 1], [25, .008, 1, 1], [195, .018, 1, 1], [87, .06, 1, 1], [25, .018, 1, 1], [25, .035, 1, 1], [79, .035, 0, 1], [245, .018, 1, 1], [45, .018, 1, 1]][step - 1];
    Object.assign(w, { dnRun: !!S[2], dnSpeed: S[1], dnTerm: !!S[3] });
    if (S[2]) w.run = 'dnA'; else { w.dnA = S[0]; w.frozen = 'dnA'; }
  } else if (tab === 'tab2') {
    const S = [[3, null], [3, 'A'], [3, 'B'], [3, 'C'], [3, 'D'], [12, 'A'], [12, 'C'], [0, 'C'], [0, 'B'], [0, 'D'], [0, null], [8, null, 0, 1], [17, 'B', 0, 1], [18, 'B'], [5, 'D', 0, 1], [6, 'D', 1],
      [0, null, 1, 1], [6, null, 1, 1], [12, null, 1, 1], [12, null, 1, 1], [12, 'A', 1], [13, null, 1], [0, 'C', 1], [2, null, 1, 1]][step - 1];
    Object.assign(w, { ckSel: S[1], ckRev: !!S[2] });
    if (S[3]) w.run = 'ckT'; else { w.ckT = S[0]; w.frozen = 'ckT'; }
  } else if (tab === 'tab3') {
    const S = [[9, 0], [9, 1], [6, 0], [12, 0], [18, 0], [6, 1], [19, 1], [21, 0]][step - 1];
    w.svRun = !!S[1];
    if (S[1]) w.run = 'svT'; else { w.svT = S[0]; w.frozen = 'svT'; }
  } else if (tab === 'tab4') {
    const S = [[270, 1], [270, 0], [0, 0], [90, 0], [180, 0], [180, 1], [270, 0, 1], [270, 1, 1]][step - 1];
    Object.assign(w, { obRun: !!S[1], zero: !!S[2] });
    if (S[1]) w.run = 'obD'; else { w.obD = S[0]; w.frozen = 'obD'; }
  } else if (tab === 'tab5') {
    const A = { 2: 90, 3: [60, 90], 4: [45, 60], 5: 66.5, 6: 43, 14: [30, 90], 15: 30 }[step];
    const B = { 1: ['spring'], 7: ['spring'], 8: ['autumn', 90], 9: ['summer', 0], 10: ['winter', 180], 11: ['spring', 270], 12: ['summer'], 13: ['summer', undefined, 1] }[step];
    w.zero5 = step === 13;
    if (A !== undefined) { Object.assign(w, { ssStage: 'A', g3dPlay: false }); if (Array.isArray(A)) w.late = { slow: A }; else { w.ssAng = A; w.frozen = 'ssAng'; } }
    else { Object.assign(w, { ssStage: 'B', ssSeason: B[0], g3dPlay: B[1] === undefined }); if (B[1] === undefined) w.run = 'g3dO'; else { w.g3dO = B[1]; w.frozen = 'g3dO'; } }
  }
  return w;
}
const fmt = s => s.tab + '#' + (s.step || 1);

const lines = [];
let cur = null;
for (const it of manifest.items) {
  if (it.kind === 'marker') {
    const m = /^[＊*]\s*切頁\s*[：:]\s*(.+)$/.exec(it.text || '');
    if (m && stage.cuts[m[1].trim()]) { const c = stage.cuts[m[1].trim()]; cur = { tab: c.tab, sub: c.sub, step: 1 }; }
    continue;
  }
  const a = stage.at[it.id];
  if (a) cur = { tab: a.tab, sub: a.sub, step: a.step || 1 };
  const seq = [cur];
  for (const x of (stage.acts && stage.acts[it.id]) || []) { cur = { tab: x[1], sub: x[2], step: x[3] }; seq.push(cur); }
  lines.push({ id: it.id, file: it.file, speaker: it.speaker, text: it.text, seq });
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: VW, height: VH } });
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  page.on('console', m => { if (m.type() === 'warning' && /有聲講解/.test(m.text())) errors.push('warn: ' + m.text()); });
  await page.addInitScript(DUR => {
    window.__log = []; window.__teacherSeen = 0;
    window.__snap = () => {
      const q = s => document.querySelector(s);
      const g = f => { try { return f(); } catch (e) { return null; } };
      const r1 = x => Math.round(x * 10) / 10;
      const tb = q('.tab-btn.active');
      const panel = q('.panel.active');
      return {
        tab: tb ? tb.dataset.tab : null,
        mark: g(() => Array.prototype.findIndex.call(panel.querySelectorAll('.mission-step'), s => s.classList.contains('scale-active'))),
        dnRun: g(() => dn.running), dnSpeed: g(() => dn.speed), dnA: g(() => r1(dn.angle)),
        ckSel: g(() => ck.selected), ckRev: g(() => !!ck.reveal), ckT: g(() => r1(ck.time)),
        svRun: g(() => sv.running), svT: g(() => r1(sv.time)),
        obRun: g(() => ob.running), obD: g(() => r1(ob.deg)), zero: g(() => ob.zeroTilt),
        ssStage: g(() => ss.stage), ssAng: g(() => ss.angle), ssSeason: g(() => ss.season), zero5: g(() => !!ss.tilt0), g3dPlay: g(() => g3d.isPlaying), g3dO: g(() => r1(g3d.orbitDeg)),
        dnTerm: g(() => dn.term),
        cap: g(() => { const i = document.querySelector('.cap-exam:not([hidden]) .cap-q'); const m = i && i.querySelector('.cap-title').textContent.match(/(\d+) 年.*第 (\d+) 題/); return m ? m[1] + '-' + m[2] : null; }),
        capRev: !!(q('.cap-exam .cap-fb') && q('.cap-exam .cap-fb').textContent), marked: document.querySelectorAll('.cap-exam .cap-mark').length > 0,
        teacher: document.body.classList.contains('mode-teacher')
      };
    };
    window.__inView = id => {
      const c = id === 'cap' ? [...document.querySelectorAll('.cap-exam .cap-q img.cap-img')].pop() : document.getElementById(id);
      if (!c) return null; const r = c.getBoundingClientRect(); if (!r.height) return 0;
      const obs = [...document.querySelectorAll('.vx-bub,.vx-av,.vx-pin.show')];
      (window.__fixed = window.__fixed || [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed' && !e.closest('.vx-panel') && !e.closest('.pt-layer,#pt-layer'))   /* 畫筆的透明層不算遮擋 */).forEach(e => obs.push(e));
      const box = obs.filter(e => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0; }).map(e => e.getBoundingClientRect()).filter(b => b.width && b.height);
      let ok = 0; const N = 48;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const x = r.left + r.width * i / (N - 1), y = r.top + r.height * j / (N - 1);
        if (x >= -0.5 && y >= -0.5 && x <= innerWidth + 0.5 && y <= innerHeight + 0.5 && !box.some(b => x > b.left && x < b.right && y > b.top && y < b.bottom)) ok++;
      }
      return Math.floor(ok / (N * N) * 1000) / 1000; };
    class FakeAudio {
      constructor() { this._t0 = 0; this.duration = NaN; this.paused = true; this.onended = null; this.onerror = null; this.dataset = {}; this.preload = 'auto'; this._src = ''; this._poll = 0; this._acc = 0; this._end = 0; }
      set src(v) { this._src = v; this._acc = 0; } get src() { return this._src; }
      get currentTime() { return this._acc + (this.paused || !this._t0 ? 0 : (performance.now() - this._t0) / 1000); }
      set currentTime(v) {}
      play() {
        const self = this, src = this._src, txt = (document.querySelector('.vx-txt') || {}).textContent || '';
        if (!this._acc) { const f = decodeURIComponent(src.split('/').pop().split('?')[0]); this.duration = DUR[f] || Math.min(3, Math.max(1.8, txt.length * 0.07)); }
        this.paused = false; this._t0 = performance.now();
        let rec = window.__log.length && window.__log[window.__log.length - 1].src === src && !window.__log[window.__log.length - 1].end ? window.__log[window.__log.length - 1] : null;
        if (!rec) { rec = { src, start: window.__snap(), polls: [] }; window.__log.push(rec); }
        clearInterval(this._poll); clearTimeout(this._end);
        this._poll = setInterval(() => { const s = window.__snap(); if (s.teacher) window.__teacherSeen++; rec.polls.push(s); }, 40);
        this._end = setTimeout(() => {
          if (self._src !== src || self.paused) return;
          clearInterval(self._poll);
          const fc = document.querySelector('.panel.active .v5-cv canvas'); rec.size = fc ? Math.round(fc.getBoundingClientRect().width) : 0;
          rec.end = window.__snap(); rec.view = {};
          ['dayCanvas', 'clockCanvas', 'sunCanvas', 'orbitCanvas', 'seasonCanvas', 'cap'].forEach(id => rec.view[id] = window.__inView(id));
          self.paused = true; if (self.onended) self.onended();
        }, (this.duration - this._acc) * 1000);
        return Promise.resolve();
      }
      pause() { if (!this.paused) { this._acc += (performance.now() - this._t0) / 1000; } this.paused = true; clearInterval(this._poll); clearTimeout(this._end); }
    }
    window.Audio = FakeAudio;
  }, DUR);
  await page.goto('http://127.0.0.1:8803/astronomy_earth_motion_2.html?v=sim' + Date.now(), { waitUntil: 'load' });
  await page.waitForSelector('.vx-open', { timeout: 15000 });
  await page.click('#introScreen', { force: true }).catch(() => {});
  await page.waitForTimeout(900);
  const init = await page.evaluate(() => { const s = window.__snap(); return { dnRun: s.dnRun, dnA: s.dnA, ckT: s.ckT, ckSel: s.ckSel, svRun: s.svRun, svT: s.svT, obRun: s.obRun, obD: s.obD, ssStage: s.ssStage, ssAng: s.ssAng, ssSeason: s.ssSeason, g3dPlay: s.g3dPlay, zero5: s.zero5, mark: s.mark }; });
  await page.click('.vx-open');   // 打開面板就會自動開始播
  const want1 = n => SHOTS === 'all' || SHOTS.split(',').includes(String(n));
  const t0 = Date.now();
  const shotDone = {};
  while (true) {
    const st = await page.evaluate(() => ({ done: ((document.querySelector('.vx-txt') || {}).textContent || '').includes('講解結束'), src: (window.__log[window.__log.length - 1] || {}).src }));
    if (st.done) break;
    if (Date.now() - t0 > 2400000) { console.log('TIMEOUT'); break; }
    const m = st.src && st.src.match(/(\d{3})_/);
    const k = m ? +m[1] : 0;
    if (k && want1(k) && !shotDone[k]) {
      shotDone[k] = 1;
      const ms = process.env.REAL ? DUR[st.src.split('/').pop().split('?')[0]] * 1000 : 1800;
      await page.waitForTimeout(Math.max(300, ms - 700));
      await page.screenshot({ path: path.join(SHOTDIR, `em2_${TAG}_${String(k).padStart(3, '0')}.png`) });
    }
    await page.waitForTimeout(100);
  }
  const log = await page.evaluate(() => window.__log);
  const teacherSeen = await page.evaluate(() => window.__teacherSeen);
  const pick = s => ({ dnRun: s.dnRun, dnA: s.dnA, ckT: s.ckT, ckSel: s.ckSel, svRun: s.svRun, svT: s.svT, obRun: s.obRun, obD: s.obD, ssStage: s.ssStage, ssAng: s.ssAng, ssSeason: s.ssSeason, g3dPlay: s.g3dPlay, zero5: s.zero5, mark: s.mark });
  const end1 = await page.evaluate(() => window.__snap());

  // ── 額外：進度條跳到第 79 句（太陽運轉）→ 暫停凍住 → 繼續再走 → 跳第 143 句（公轉運轉）同樣測 → 停止還原 ──
  const extra = [];
  await page.click('button[aria-label="開始／繼續"]');
  await page.waitForTimeout(400);
  async function jump(n) { const bb = await (await page.$('.vx-line')).boundingBox(); await page.mouse.click(bb.x + bb.width * ((n - 0.5) / lines.length), bb.y + bb.height / 2); await page.waitForTimeout(800); }
  await jump(79);
  const j1 = await page.evaluate(() => window.__snap());
  if (!(j1.tab === 'tab3' && j1.svRun === true)) extra.push('跳到第 79 句後畫面不對：' + JSON.stringify({ tab: j1.tab, svRun: j1.svRun }));
  await page.click('button[aria-label="暫停"]');
  const p1 = await page.evaluate(() => window.__snap()); await page.waitForTimeout(600); const p2 = await page.evaluate(() => window.__snap());
  if (p1.svT !== p2.svT) extra.push(`暫停時太陽時間仍在走 ${p1.svT}→${p2.svT}`);
  await page.click('button[aria-label="開始／繼續"]'); await page.waitForTimeout(600); const p3 = await page.evaluate(() => window.__snap());
  if (p3.svT === p2.svT) extra.push('繼續後太陽時間沒有再走');
  await jump(143);
  const k1 = await page.evaluate(() => window.__snap());
  if (!(k1.tab === 'tab5' && k1.ssStage === 'B' && k1.g3dPlay === true)) extra.push('跳到第 143 句後畫面不對：' + JSON.stringify({ tab: k1.tab, st: k1.ssStage, play: k1.g3dPlay }));
  await page.click('button[aria-label="暫停"]');
  const q1 = await page.evaluate(() => window.__snap()); await page.waitForTimeout(600); const q2 = await page.evaluate(() => window.__snap());
  if (q1.g3dO !== q2.g3dO) extra.push(`暫停時公轉仍在走 ${q1.g3dO}→${q2.g3dO}`);
  await page.click('button[aria-label="開始／繼續"]'); await page.waitForTimeout(600); const q3 = await page.evaluate(() => window.__snap());
  if (q3.g3dO === q2.g3dO) extra.push('繼續後公轉沒有再走');
  await jump(57);   // 第二分頁：觀測點轉一圈
  const c1 = await page.evaluate(() => window.__snap());
  await page.click('button[aria-label="暫停"]');
  const c2 = await page.evaluate(() => window.__snap()); await page.waitForTimeout(600); const c3 = await page.evaluate(() => window.__snap());
  if (c2.ckT !== c3.ckT) extra.push(`暫停時時鐘仍在走 ${c2.ckT}→${c3.ckT}`);
  if (c1.ckT === c2.ckT && c1.tab !== 'tab2') extra.push('跳到第 57 句後不在第二分頁');
  await page.click('button[aria-label="開始／繼續"]'); await jump(169); await page.waitForTimeout(600);   // 會考題：跳到公布答案那句
  const d1 = await page.evaluate(() => window.__snap());
  if (!(d1.cap === '113-8' && d1.capRev)) extra.push('跳到第 169 句後會考題畫面不對：' + JSON.stringify({ cap: d1.cap, rev: d1.capRev }));
  await page.click('button[aria-label="停止"]'); await page.waitForTimeout(500);
  const left = await page.evaluate(() => ({ fit: [...document.querySelectorAll('canvas,img.cap-img')].filter(e => e.style.marginLeft === 'auto').length, marks: document.querySelectorAll('.cap-mark').length, fb: document.querySelector('.cap-fb').textContent }));
  if (left.fit || left.marks || left.fb) extra.push('停止後畫布縮放或會考記號沒有還原：' + JSON.stringify(left));
  const after = await page.evaluate(() => window.__snap());
  await page.screenshot({ path: path.join(SHOTDIR, `em2_${TAG}_stop.png`) });
  await browser.close();

  const SKIP = ['cvs', 'run', 'frozen', 'late'];
  const FIXED = ['dnA', 'ckT', 'svT', 'obD', 'ssAng', 'g3dO'];
  const match = (w, s) => !!s && Object.keys(w).filter(k => !SKIP.includes(k)).every(k => s[k] === w[k]);
  const diff = (w, s) => Object.keys(w).filter(k => !SKIP.includes(k) && (!s || s[k] !== w[k])).map(k => `${k}=${s ? JSON.stringify(s[k]) : '∅'}≠${JSON.stringify(w[k])}`);
  let bad = 0; const rows = [];
  console.log('played:', log.length, 'expected:', lines.length, ' 真實時間：', Math.round((Date.now() - t0) / 1000) + 's');
  for (let i = 0; i < lines.length; i++) {
    const e = lines[i], r = log[i], probs = [];
    if (!r) { bad++; console.log('MISSING', e.id); continue; }
    if (r.src.indexOf(e.file) < 0) probs.push('file ' + r.src);
    const W = e.seq.map(s => want(s.tab, s.step));
    if (!match(W[0], r.start)) probs.push('開始：' + diff(W[0], r.start).join(','));
    const all = [r.start, ...r.polls, r.end];
    let k = 0, from = 0;
    for (let j = 0; j < all.length; j++) { if (k < W.length && match(W[k], all[j])) { k++; from = j; } }
    if (k < W.length) probs.push('句中未出現第 ' + (k + 1) + ' 個狀態 ' + fmt(e.seq[k]));
    const last = W[W.length - 1];
    if (!match(last, r.end)) probs.push('結束：' + diff(last, r.end).join(','));
    const tail = all.slice(Math.min(all.length - 1, from + 10));
    if (last.run) { const vals = new Set(all.slice(from + 1).map(s => s && s[last.run])); if (vals.size < 2) probs.push(`${last.run} 沒有在動`); }
    if (last.frozen) { const vals = new Set(tail.map(s => s && s[last.frozen])); if (vals.size > 1) probs.push(`${last.frozen} 應定格卻在變`); }
    for (const f of FIXED) if (f in last && f !== last.run && !SKIP.includes(f)) { if (r.end[f] !== last[f]) probs.push(`${f}=${r.end[f]}≠${last[f]}`); }
    if (last.late && last.late.slow) { const a = r.end.ssAng; if (!(a >= last.late.slow[0] && a <= last.late.slow[1])) probs.push(`入射角 ${a} 不在 ${last.late.slow}`); const vals = new Set(all.map(s => s && s.ssAng)); if (vals.size < 2 && !(r.start.ssAng <= last.late.slow[0])) probs.push('入射角沒有在放斜'); }
    const vis = last.cvs ? r.view && r.view[last.cvs] : null;
    if (!(vis >= 0.99)) probs.push(`畫布 ${last.cvs} 只露出 ${vis}`);
    rows.push({ id: e.id, who: e.speaker, text: e.text.slice(0, 16), expect: e.seq.map(fmt).join(' → '), view: vis, width: r.size, ok: !probs.length, probs });
    if (probs.length) { bad++; console.log(`✗ #${e.id} ${e.text.slice(0, 16)} [${e.seq.map(fmt).join('→')}] → ${probs.join('; ')}`); }
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  if (!same(init, pick(end1))) { bad++; console.log('✗ 播完後各動畫沒有還原', JSON.stringify(init), '→', JSON.stringify(pick(end1))); }
  if (!same(init, pick(after))) { bad++; console.log('✗ 停止後各動畫沒有還原', JSON.stringify(init), '→', JSON.stringify(pick(after))); }
  extra.forEach(x => { bad++; console.log('✗ ' + x); });
  fs.writeFileSync(OUT, JSON.stringify({ rows, teacherSeen, errors, init, extra }, null, 1));
  console.log('尺寸', TAG, ' 畫布最小露出比例：', Math.min(...rows.map(r => r.view)), ' 畫布寬度：', [...new Set(rows.map(r => r.width))].join('/'));
  console.log('mode-teacher 出現次數：', teacherSeen);
  console.log('mismatches:', bad);
  console.log('js errors:', errors.length ? errors : 'none');
})().catch(e => { console.error('FAIL', e); process.exit(1); });
