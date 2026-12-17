// 虹與霓模組等價檢查：舊 optics_5.html 的 rainbow_lab 與 optics_basic_4_rainbow_1217_v1.js 逐步比對。
// 用法：tools/qa/serve.sh && NODE_PATH=$(npm root -g) node tools/qa/rainbow_equiv.cjs
// 比對：4 個場景的每一步，中英文各一次，比 #visualContainer 的 innerHTML、#statsGrid 文字、
//       控制區 innerHTML、統整區 innerHTML。新模組的 id 前綴 ob4rb_ 先去掉再比（唯一的正規化）。
const { launch, BASE } = require('./lib.cjs');
const norm = s => s.replace(/ob4rb_/g, '');   // 正規化：新 id 前綴 ob4rb_ 還原成舊 id
const SUBS = ['rainbow_trace', 'rainbow_radar', 'rainbow_identity', 'rainbow_circle'];

(async () => {
  const browser = await launch();
  const grab = (pre) => `(() => ({
    visual: document.getElementById('${pre}visualContainer').innerHTML,
    stats: document.getElementById('${pre}statsGrid').innerText,
    controls: document.getElementById('${pre}controlsBox').innerHTML,
    explain: document.getElementById('${pre}explainBox').innerHTML
  }))()`;
  const results = [];
  const errors = [];
  for (const lang of ['zh', 'en']) {
    // 舊頁
    const po = await browser.newPage({ viewport: { width: 1080, height: 1400 } });
    po.on('pageerror', e => errors.push('old: ' + e.message));
    await po.goto(BASE + 'optics_5.html', { waitUntil: 'load' });
    await po.waitForFunction(() => window.OPT5);
    await po.evaluate(l => window.setLang(l), lang);
    await po.click('.mode-switch button[data-mode="rainbow_lab"]', { force: true });
    // 新頁
    const pn = await browser.newPage({ viewport: { width: 1080, height: 1400 } });
    pn.on('pageerror', e => errors.push('new: ' + e.message));
    await pn.goto(BASE + 'tools/qa/rainbow_host.html', { waitUntil: 'load' });
    await pn.evaluate(l => { window.LANG = l; OB4Rainbow.relang(); }, lang);
    for (const sub of SUBS) {
      const n = await pn.evaluate(s => OB4Rainbow.scenes[s].steps.length, sub);
      const nOld = await po.evaluate(s => window.OPT5.scenes[s].steps.length, sub);
      for (let step = 1; step <= Math.max(n, nOld); step++) {
        await po.evaluate(([s, i]) => window.OPT5.go(s, i, 0), [sub, step]);
        await pn.evaluate(([s, i]) => OB4Rainbow.go(s, i, 0), [sub, step]);
        const a = await po.evaluate(grab('')), b = await pn.evaluate(grab('ob4rb_'));
        const diffs = [];
        for (const k of ['visual', 'stats', 'controls', 'explain']) if (a[k] !== norm(b[k])) diffs.push(k);
        const stOld = await po.evaluate(() => JSON.stringify(window.OPT5.state().params.rainbow_lab));
        const stNew = await pn.evaluate(() => OB4Rainbow.state());
        if (stOld !== stNew) diffs.push('state');
        results.push({ lang, sub, step, ok: !diffs.length, diffs, len: a.visual.length });
      }
    }
    await po.close(); await pn.close();
  }
  await browser.close();
  let fail = 0;
  for (const r of results) { if (!r.ok) fail++; console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.lang}  ${r.sub} step ${r.step}  (svg ${r.len} chars)${r.ok ? '' : '  差異: ' + r.diffs.join(',')}`); }
  if (errors.length) console.log('JS 錯誤:\n' + errors.join('\n'));
  console.log(`\n${results.length - fail}/${results.length} PASS` + (errors.length ? `，${errors.length} 個 JS 錯誤` : ''));
  process.exit(fail || errors.length ? 1 : 0);
})();
