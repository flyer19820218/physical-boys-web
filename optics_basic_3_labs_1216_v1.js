/* ==================================================================
   optics_basic_3_labs_1216_v1.js ｜ 光學三 五個分頁下方的「動手做」（shape、convex、concave、hyper、myopia）
   依賴：W5 → M3 → OB3（optics_basic_3_common）→ M4Lab（organics_1_labkit）→ OB1UI（optics_basic_1_labui）→ 本檔
   註冊：M4Lab.make({key, tab}) → 桌台 #lab-<key>；測試：window.OB3Labs = { shape, convex, concave, hyper, myopia }，各有 check()、S
   ------------------------------------------------------------------
   畫布 960×540，20 px＝1 cm。滑桿與分段按鈕都畫在畫布裡（圖的正下方）；結果框在畫布下方。
   shape  ：分段（凸／凹）＋「彎曲程度」滑桿；兩個球面各用一次司乃耳定律（OB3.traceLens，n＝1.5），平行光真的折射。
   convex ：拖蠟燭、焦距滑桿、「遮住一半透鏡」；薄透鏡 1/v＝1/f−1/u；三條特殊光線；實像畫在光屏上、虛像畫粉紅虛線。
   concave：拖蠟燭、焦距滑桿（f＜0）；永遠正立縮小虛像。
   hyper  ：眼球長度滑桿（170～210）＋眼鏡度數滑桿（0～＋300 度）；看近處的書；清楚＝光斑半徑 < 3 px。
   myopia ：眼球長度滑桿（210～250）＋眼鏡度數滑桿（0～−400 度，滑桿往右＝凹透鏡越強）；看遠處（平行光）。
   度數：P＝±度數×1e-5（px⁻¹，只是畫面上的比例，不是真實屈光度）；兩個滑桿都是從左到右增加，近視的度數顯示成負號。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || !window.OB3 || typeof W5 === 'undefined') return;
  const { make, T, COL } = M4Lab, UI = OB1UI, C = OB3.C, AY = OB3.AY;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const cm = px => (Math.abs(px / 20) >= 10 ? (px / 20).toFixed(0) : (px / 20).toFixed(1));
  const f1 = v => (Math.abs(v) >= 10 ? v.toFixed(0) : v.toFixed(1));
  const labs = window.OB3Labs = {};
  const relang = api => document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });
  const resetBtn = (S, fresh) => [{ kind: 'buttons', items: [{ id: 'reset', zh: '↺ 重設', en: '↺ Reset', on() { Object.assign(S, fresh()); } }] }];
  const done = (api, S, keep, out) => { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null }); try { api.request(); } catch (_) {} return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out }; };
  const mkOk = out => (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });

  /* ═══════════════ 1. 透鏡形狀 ═══════════════ */
  (function () {
    const LX = 360, HS = [-48, -32, -16, 0, 16, 32, 48], HL = 70;
    const SL = { x0: 200, x1: 640, y: 512, min: 1, max: 3, step: 0.25, col: C.out };
    const SG = { x0: 200, y: 466, w: 150, h: 40, col: COL.teal };
    const fresh = () => ({ drag: null, hover: null, last: null, kind: 0, c: 2 });
    const Rof = S => 500 / S.c;
    const sag = (R, h) => R - Math.sqrt(R * R - h * h);
    function lensOf(S) { const R = Rof(S); return S.kind === 0 ? OB3.mkLens(LX, R, -R, Math.ceil(2 * sag(R, HL)) + 10) : OB3.mkLens(LX, -R, R, 8); }
    function rays(S) {
      const lens = lensOf(S);
      return HS.map(h => OB3.traceLens(lens, { x: 40, y: AY + h }, { x: 1, y: 0 })).filter(Boolean);
    }
    const fOf = S => OB3.lensFAt(lensOf(S), 24);
    function draw(c, S) {
      const lens = lensOf(S), f = fOf(S), R = rays(S);
      OB3.axis(c, 1, 24, 936);
      OB3.lensGlass(c, 1, lens, HL);
      c.save(); c.beginPath(); c.rect(18, 92, 924, 362); c.clip();
      R.forEach(t => {
        OB3.strokePts(c, [t.pts[0], t.pts[1], t.pts[2]], 1, C.ray, 2.8);
        const sl = t.dir.y / t.dir.x, end = { x: 940, y: t.pts[2].y + sl * (940 - t.pts[2].x) };
        OB3.strokePts(c, [t.pts[2], end], 1, C.out, 2.8);
        if (S.kind === 1) { const xb = lens.xc + f - 0; void xb; OB3.strokePts(c, [t.pts[2], { x: LX + f, y: AY }], 1, W5.rgba(C.out, 0.6), 2, [6, 6]); }
      });
      c.restore();
      const fx = LX + f;
      c.save(); c.fillStyle = C.F; c.beginPath(); c.arc(fx, AY, 7, 0, Math.PI * 2); c.fill(); c.restore();
      UI.lab(c, 'F', fx, AY + 30, C.F, 22);
      if (S.kind === 0) UI.dim(c, LX, fx, AY + 66, C.F, T('焦距 ', 'f = ') + cm(f) + ' cm');
      else UI.dim(c, fx, LX, AY + 66, C.F, T('焦距 ', 'f = ') + cm(Math.abs(f)) + ' cm');
      UI.lab(c, S.kind === 0 ? T('凸透鏡：中間厚、邊緣薄', 'Convex: thick centre, thin edge') : T('凹透鏡：中間薄、邊緣厚', 'Concave: thin centre, thick edge'), 480, 70, COL.white, 24);
      UI.lab(c, T('平行光', 'Parallel light'), 40, 108, C.ray, 22, 'left');
      UI.segs(c, Object.assign({ opts: [T('凸透鏡', 'Convex'), T('凹透鏡', 'Concave')], idx: S.kind, label: T('形狀', 'Shape') }, SG));
      UI.slider(c, Object.assign({ v: S.c, on: S.drag && S.drag.what === 'sl', label: T('彎曲程度', 'Curvature'), val: S.c <= 1.1 ? T('平緩', 'Gentle') : S.c >= 2.9 ? T('很彎', 'Strong') : '' }, SL));
    }
    const hit = (S, x, y) => {
      const si = UI.segHit(Object.assign({ opts: [1, 2] }, SG), x, y); if (si >= 0) return { what: 'seg' };
      if (UI.sliderHit(SL, x, y)) return { what: 'sl' }; return null;
    };
    const set = (S, v) => { const n = clamp(v, SL.min, SL.max); const ch = n !== S.c; S.c = n; return ch; };
    function move(S, d, x, y) {
      if (d.what === 'seg') { const i = UI.segHit(Object.assign({ opts: [1, 2] }, SG), x, y); if (i >= 0 && i !== S.kind) { S.kind = i; return true; } return false; }
      return set(S, UI.sliderV(SL, x));
    }
    const pointer = (S, t, x, y, e) => UI.pointer(S, t, x, y, e, hit, move);
    function result(S) {
      const f = fOf(S), af = Math.abs(f);
      const l1 = S.kind === 0
        ? T(`凸透鏡：平行光折射後<b class="lw-ok">會聚</b>到一點 F，焦距 <b>${cm(af)} cm</b>`, `Convex lens: parallel light is <b class="lw-ok">brought together</b> at F, f = <b>${cm(af)} cm</b>`)
        : T(`凹透鏡：平行光折射後<b class="lw-p">發散</b>，反向延長線好像從 F 射出，焦距 <b>${cm(af)} cm</b>`, `Concave lens: parallel light <b class="lw-p">spreads out</b>, as if from F; f = <b>${cm(af)} cm</b>`);
      const l2 = S.last === 'sl' ? T('表面越彎，光線偏折得越厲害，焦距越短。', 'The more curved the surfaces, the stronger the bending and the shorter the focal length.')
        : '<span class="lw-y">' + T('拖「彎曲程度」滑桿，或切換凸／凹透鏡', 'Drag the curvature slider or switch convex / concave') + '</span>';
      return `<div>${l1}</div><div>${l2}</div>`;
    }
    const api = make({
      key: 'shape', tab: 'shape', titleZh: '動手做：改變透鏡的彎曲程度', titleEn: 'Try it: change how curved the lens is',
      subZh: '切換凸透鏡和凹透鏡，拖滑桿改變表面的彎曲程度，看平行光怎麼偏折。', subEn: 'Switch between convex and concave and drag the slider to see how parallel light bends.',
      tipZh: '想想看：透鏡表面再彎一點，焦距會變長還是變短？', tipEn: 'Think: if the surfaces curve more, does the focal length get longer or shorter?',
      init() { return fresh(); }, touchNone: true, controls: S => resetBtn(S, fresh), pointer, step() { return false; }, draw, result,
      snapshot(S) { return { kind: S.kind, c: S.c, f: fOf(S) }; }
    });
    relang(api);
    labs.shape = { S: api.S, check() {
      const S = api.S, keep = Object.assign({}, S), out = [], ok = mkOk(out);
      try {
        Object.assign(S, fresh(), { kind: 0, c: 1 }); const f1_ = fOf(S); S.c = 3; const f3 = fOf(S);
        ok('凸透鏡：越彎焦距越短', f3 < f1_ && f1_ > 0, [f1_, f3]);
        S.kind = 1; S.c = 1; const d1 = fOf(S); S.c = 3; const d3 = fOf(S);
        ok('凹透鏡：焦距為負、越彎絕對值越小', d1 < 0 && d3 < 0 && Math.abs(d3) < Math.abs(d1), [d1, d3]);
        S.kind = 0; S.c = 2; ok('7 條光線都追得到', rays(S).length === HS.length);
        S.kind = 1; ok('凹透鏡 7 條光線都追得到', rays(S).length === HS.length);
        const t = result(S).replace(/<[^>]+>/g, ''); ok('結果框有焦距', /焦距 \d/.test(t) || /f = \d/.test(t), t);
        S.kind = 0; S.c = 9; set(S, 9); ok('滑桿夾在範圍內', S.c <= SL.max);
        ok('亂拖 300 次仍守住限制', UI.fuzz(S, 300, pointer, s => s.c >= SL.min && s.c <= SL.max && (s.kind === 0 || s.kind === 1)) === 0);
      } catch (e) { ok('例外', false, e && e.message); }
      return done(api, S, keep, out);
    } };
  })();

  /* ═══════════════ 2、3. 凸透鏡／凹透鏡成像 ═══════════════ */
  function lensLab(kind) {
    const cv = kind === 'convex', LX = 480, H0 = 36, KEY = cv ? 'convex' : 'concave';
    const SL = { x0: 200, x1: 640, y: 512, min: 60, max: 140, step: 10, col: C.F };
    const SG = { x0: 200, y: 466, w: 150, h: 40, col: COL.teal };
    const OMIN = 40, OMAX = LX - 20;
    const fresh = () => ({ drag: null, hover: null, last: null, fa: 100, ox: cv ? 280 : 300, cover: 0 });
    const fOf = S => (cv ? S.fa : -S.fa);
    const geom = S => { const f = fOf(S), u = LX - S.ox, im = OB3.thin(u, f); return { f, u, im }; };
    function kindText(g) {
      const u = g.u, f = Math.abs(g.f);
      if (!cv) return { zh: '正立、縮小的虛像（在物體和透鏡之間，與物同側）', en: 'upright, smaller, virtual image (between object and lens, same side as the object)', cls: 'lw-p' };
      if (Math.abs(u - f) < 3) return { zh: '不成像：光線折射後平行射出', en: 'no image: the light leaves parallel', cls: 'lw-y' };
      if (u < f) return { zh: '正立、放大的虛像（在物體同側）', en: 'upright, enlarged, virtual image (same side as the object)', cls: 'lw-p' };
      if (Math.abs(u - 2 * f) < 3) return { zh: '倒立、相等的實像（v＝2f）', en: 'inverted, same-size, real image (v = 2f)', cls: 'lw-ok' };
      if (u > 2 * f) return { zh: '倒立、縮小的實像（f＜v＜2f）', en: 'inverted, smaller, real image (f < v < 2f)', cls: 'lw-ok' };
      return { zh: '倒立、放大的實像（v＞2f）', en: 'inverted, enlarged, real image (v > 2f)', cls: 'lw-ok' };
    }
    function draw(c, S) {
      const g = geom(S), f = g.f, af = Math.abs(f), im = g.im, ox = S.ox;
      OB3.axis(c, 1, 24, 936);
      OB3.lensByF(c, 1, LX, f, 104);                    /* 鏡片厚薄跟著焦距（度數）走 */
      OB3.focusMarks(c, 1, LX, f, { two: cv });
      if (S.cover) { c.save(); c.fillStyle = 'rgba(13,32,26,0.92)'; c.strokeStyle = COL.dim; c.lineWidth = 2; c.fillRect(LX - 26, AY + 2, 52, 104); c.strokeRect(LX - 26, AY + 2, 52, 104); c.restore();
        UI.lab(c, T('遮住', 'Covered'), LX + 40, AY + 78, COL.dim, 22, 'left'); }
      const which = S.cover ? [1] : [1, 2, 3];
      const P = OB3.principal(c, { LX, f, xo: ox, H: H0, which, hl: 104, xr: 936, a: 1 });
      /* 物 */
      OB3.candle(c, 1, ox, H0, {});
      UI.lab(c, T('物', 'Object'), ox, AY + 30, COL.white, 22);
      /* 像 */
      if (!im.inf) {
        const xi = LX + im.v, hi = im.m * H0;
        if (im.real) {
          if (xi < 930) {
            c.save(); c.strokeStyle = 'rgba(246,243,234,0.55)'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(xi + 10, AY - 150); c.lineTo(xi + 10, AY + 150); c.stroke(); c.restore();
            c.save(); c.beginPath(); c.rect(18, 92, 924, 362); c.clip(); OB3.candle(c, S.cover ? 0.55 : 1, xi, hi, { col: C.real }); c.restore();
            UI.lab(c, T('光屏', 'Screen'), xi + 10, AY + 166, COL.dim, 22);
          }
        } else {
          c.save(); c.beginPath(); c.rect(18, 92, 924, 362); c.clip(); OB3.candle(c, 1, LX + im.v, hi, { col: C.virt, dash: true }); c.restore();
        }
      }
      /* 讀數 */
      const kt = kindText(g);
      UI.lab(c, T(`物距 u＝${cm(g.u)} cm　焦距 f＝${cm(af)} cm`, `u = ${cm(g.u)} cm   f = ${cm(af)} cm`), 480, 70, COL.white, 24);
      UI.lab(c, im.inf ? T('像在無窮遠', 'Image at infinity') : T(`像距 v＝${cm(Math.abs(im.v))} cm　放大 ${Math.abs(im.m) < 10 ? Math.abs(im.m).toFixed(1) : '很大'} 倍`, `v = ${cm(Math.abs(im.v))} cm   size ×${Math.abs(im.m) < 10 ? Math.abs(im.m).toFixed(1) : 'large'}`), 480, 100, im.real ? C.real : C.virt, 22);
      /* 控制 */
      const od = S.drag && S.drag.what === 'obj';
      UI.handle(c, ox, AY + 78, COL.white, null, null, od, S.hover === 'obj', 'lr');
      UI.slider(c, Object.assign({ v: S.fa, on: S.drag && S.drag.what === 'sl', label: T('焦距 f', 'Focal length'), val: cm(S.fa) + ' cm' }, SL));
      if (cv) UI.segs(c, Object.assign({ opts: [T('完整透鏡', 'Whole lens'), T('遮住下半', 'Cover lower half')], idx: S.cover, label: T('透鏡', 'Lens') }, SG, { w: 170 }));
    }
    const hit = (S, x, y) => {
      if (cv) { const si = UI.segHit(Object.assign({ opts: [1, 2] }, SG, { w: 170 }), x, y); if (si >= 0) return { what: 'seg' }; }
      if (UI.sliderHit(SL, x, y)) return { what: 'sl' };
      if (Math.hypot(x - S.ox, y - (AY + 78)) <= UI.HIT || (Math.abs(x - S.ox) <= 30 && y <= AY + 8 && y >= AY - 70)) return { what: 'obj' };
      return null;
    };
    const setOx = (S, x) => { const n = clamp(Math.round(x / 5) * 5, OMIN, OMAX); const ch = n !== S.ox; S.ox = n; return ch; };
    function move(S, d, x, y) {
      if (d.what === 'seg') { const i = UI.segHit(Object.assign({ opts: [1, 2] }, SG, { w: 170 }), x, y); if (i >= 0 && i !== S.cover) { S.cover = i; return true; } return false; }
      if (d.what === 'sl') { const n = clamp(UI.sliderV(SL, x), SL.min, SL.max); const ch = n !== S.fa; S.fa = n; return ch; }
      return setOx(S, x);
    }
    const pointer = (S, t, x, y, e) => UI.pointer(S, t, x, y, e, hit, move);
    function result(S) {
      const g = geom(S), kt = kindText(g), af = Math.abs(g.f);
      const l1 = T(`物距 <b>${cm(g.u)} cm</b>${cv ? `（焦距 ${cm(af)} cm）` : ''}：<b class="${kt.cls}">${kt.zh}</b>`, `Object distance <b>${cm(g.u)} cm</b>${cv ? ` (f = ${cm(af)} cm)` : ''}: <b class="${kt.cls}">${kt.en}</b>`);
      let l2;
      if (!cv) l2 = T('不論物體在哪裡，凹透鏡都只成正立縮小的虛像，光屏接不到。', 'Wherever the object is, a concave lens gives only an upright, smaller, virtual image; a screen cannot catch it.');
      else if (S.cover) l2 = T('遮住一半透鏡，像還是完整的，只是變暗（光線變少了）。', 'With half the lens covered the whole image is still there, just dimmer (less light).');
      else if (g.im.real && !g.im.inf) l2 = T('實像可以用光屏接到；物體越靠近焦點，像越大、越遠。', 'A real image can be caught on a screen; the closer the object is to F, the larger and farther the image.');
      else if (!g.im.inf) l2 = T('虛像在光屏上接不到，要從透鏡另一側往裡看才看得到。', 'A virtual image cannot be caught on a screen; look through the lens to see it.');
      else l2 = T('物體剛好在焦點上：折射光平行射出，不成像。', 'Object exactly at F: the light leaves parallel, so no image forms.');
      const l3 = S.last ? '' : '<span class="lw-y">' + T('拖蠟燭、拖焦距滑桿看看', 'Drag the candle and the focal-length slider') + '</span>';
      return `<div>${l1}</div><div>${l2}</div>${l3 ? `<div>${l3}</div>` : ''}`;
    }
    const api = make({
      key: KEY, tab: KEY, titleZh: cv ? '動手做：移動蠟燭，找出像在哪裡' : '動手做：移動蠟燭，看凹透鏡的像', titleEn: cv ? 'Try it: move the candle and find the image' : 'Try it: move the candle and watch the concave-lens image',
      subZh: cv ? '拖蠟燭（或圓環把手）改變物距，拖滑桿改焦距，看像的位置、大小、正倒怎麼變。' : '拖蠟燭改變物距，拖滑桿改焦距，看像怎麼變。',
      subEn: cv ? 'Drag the candle to change the object distance and the slider to change f. Watch the image.' : 'Drag the candle and the slider and watch the image.',
      tipZh: cv ? '想想看：蠟燭放在哪裡，光屏上接得到像？放在哪裡接不到？' : '想想看：蠟燭放在哪裡，凹透鏡的像會變大？', tipEn: cv ? 'Think: where must the candle be so a screen can catch the image?' : 'Think: can you ever make a concave lens image bigger than the object?',
      init() { return fresh(); }, touchNone: true, controls: S => resetBtn(S, fresh), pointer, step() { return false; }, draw, result,
      snapshot(S) { const g = geom(S); return { ox: S.ox, fa: S.fa, u: g.u, v: g.im.v, cover: S.cover }; }
    });
    relang(api);
    labs[KEY] = { S: api.S, check() {
      const S = api.S, keep = Object.assign({}, S), out = [], ok = mkOk(out), near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
      try {
        Object.assign(S, fresh(), { fa: 100 });
        if (cv) {
          S.ox = LX - 300; let g = geom(S); ok('u＝3f：倒立縮小實像', g.im.real && g.im.m < 0 && Math.abs(g.im.m) < 1 && /縮小的實像/.test(kindText(g).zh));
          S.ox = LX - 200; g = geom(S); ok('u＝2f：v＝2f、相等', near(g.im.v, 200, 1e-6) && near(g.im.m, -1, 1e-6) && /相等/.test(kindText(g).zh));
          S.ox = LX - 150; g = geom(S); ok('f<u<2f：放大實像', g.im.real && Math.abs(g.im.m) > 1 && /放大的實像/.test(kindText(g).zh));
          S.ox = LX - 100; g = geom(S); ok('u＝f：不成像', g.im.inf && /不成像/.test(kindText(g).zh));
          S.ox = LX - 60; g = geom(S); ok('u<f：正立放大虛像', !g.im.real && g.im.m > 1 && /虛像/.test(kindText(g).zh));
          S.fa = 100; S.ox = LX - 300; const uA = geom(S).im.v; S.ox = LX - 150; ok('物體越靠近焦點，像越遠', geom(S).im.v > uA);
          S.cover = 1; ok('遮住一半：結果框說像還在', /還是完整/.test(result(S)));
        } else {
          let all = true; for (let ox = OMIN; ox <= OMAX; ox += 20) { S.ox = ox; const g = geom(S); if (g.im.real || !(g.im.m > 0 && g.im.m < 1)) all = false; }
          ok('凹透鏡：任何位置都是正立縮小虛像', all);
          S.ox = 300; const g = geom(S); ok('虛像在物體和透鏡之間', LX + g.im.v > S.ox && LX + g.im.v < LX, g.im.v);
        }
        Object.assign(S, fresh()); S.ox = 9999; setOx(S, 9999); ok('蠟燭拖不過透鏡', S.ox <= OMAX); setOx(S, -99); ok('蠟燭不出左邊界', S.ox >= OMIN);
        ok('亂拖 400 次仍守住限制', UI.fuzz(S, 400, pointer, s => s.ox >= OMIN && s.ox <= OMAX && s.fa >= SL.min && s.fa <= SL.max) === 0);
      } catch (e) { ok('例外', false, e && e.message); }
      return done(api, S, keep, out);
    } };
  }
  lensLab('convex'); lensLab('concave');

  /* ═══════════════ 4、5. 遠視／近視 ═══════════════ */
  function eyeLab(hyper) {
    const KEY = hyper ? 'hyper' : 'myopia', EX = 590, GX = EX - 80, NEAR = { x: 250 }, FAR = { par: true, x0: 60 };
    const LMIN = hyper ? 170 : 210, LMAX = hyper ? 210 : 250, LDEF = hyper ? 180 : 240;
    const FE = hyper ? 1 / (1 / (EX - NEAR.x) + 1 / 210) : 210;
    const SLL = { x0: 230, x1: 640, y: 466, min: LMIN, max: LMAX, step: 5, col: COL.teal };
    const SLG = hyper ? { x0: 230, x1: 640, y: 512, min: 0, max: 300, step: 5, col: C.out } : { x0: 230, x1: 640, y: 512, min: 0, max: 400, step: 5, col: C.out };
    const fresh = () => ({ drag: null, hover: null, last: null, len: LDEF, deg: 0 });
    const P = S => (hyper ? 1 : -1) * S.deg * 1e-5;                    /* 滑桿一律 0 → 大；近視的眼鏡度數顯示為負數 */
    function scene(S) {
      const E = OB3.eyeGeom(EX, S.len), p = P(S), glass = Math.abs(p) > 1e-9 ? { x: GX, f: 1 / p, a: 1 } : null;
      const el = [{ x: EX, f: FE }]; if (glass) el.push({ x: GX, f: glass.f });
      const B = OB3.eyeBundle(E, hyper ? NEAR : FAR, el); const gap = B.xf - (EX + S.len);
      return { E, glass, B, gap, clear: B.blur < 3 };
    }
    function draw(c, S) {
      const sc = scene(S);
      if (hyper) {
        c.save(); c.fillStyle = '#efe6d2'; c.strokeStyle = '#b9a98a'; c.lineWidth = 2; W5.rr(c, 226, AY - 32, 48, 64, 4); c.fill(); c.stroke(); c.restore();
        UI.lab(c, T('書', 'Book'), 250, AY + 58, COL.white, 22);
      } else {
        UI.lab(c, T('遠處來的光（平行）', 'Light from far away (parallel)'), 30, 116, C.ray, 22, 'left'); W5.arrow(c, 34, 140, 110, 140, C.ray, 3, 11);
      }
      OB3.eyeScene(c, { E: sc.E, src: hyper ? NEAR : FAR, fe: FE, glass: sc.glass, g: 1, labelA: 1, spotA: 1, focusA: 1 });
      if (sc.glass) UI.lab(c, sc.glass.f > 0 ? T('凸透鏡（眼鏡）', 'Convex lens (glasses)') : T('凹透鏡（眼鏡）', 'Concave lens (glasses)'), GX - 55, AY - 100, C.out, 22);
      UI.lab(c, hyper ? T('遠視眼看近處的書', 'Hyperopic eye reading a book') : T('近視眼看遠處', 'Myopic eye looking far'), 480, 60, COL.white, 24);
      UI.slider(c, Object.assign({ v: S.len, on: S.drag && S.drag.what === 'len', label: T('眼球長度', 'Eyeball length'), val: S.len === (hyper ? 210 : 210) ? T('正常', 'Normal') : (S.len < 210 ? T('偏短', 'Short') : T('偏長', 'Long')) }, SLL));
      UI.slider(c, Object.assign({ v: S.deg, on: S.drag && S.drag.what === 'deg', label: T('眼鏡度數', 'Glasses'), val: S.deg === 0 ? T('不戴', 'None') : (hyper ? '+' : '−') + S.deg + T(' 度', '') }, SLG));
    }
    const hit = (S, x, y) => UI.sliderHit(SLL, x, y) ? { what: 'len' } : UI.sliderHit(SLG, x, y) ? { what: 'deg' } : null;
    function move(S, d, x) {
      if (d.what === 'len') { const n = clamp(UI.sliderV(SLL, x), LMIN, LMAX); const ch = n !== S.len; S.len = n; return ch; }
      const n = clamp(UI.sliderV(SLG, x), SLG.min, SLG.max), ch = n !== S.deg; S.deg = n; return ch;
    }
    const pointer = (S, t, x, y, e) => UI.pointer(S, t, x, y, e, hit, move);
    function result(S) {
      const sc = scene(S), g = sc.gap;
      let l1;
      if (sc.clear) l1 = T('焦點剛好落在視網膜上 → <b class="lw-ok">看得清楚</b>', 'The focus lands on the retina → <b class="lw-ok">sharp</b>');
      else if (g < 0) l1 = T('焦點落在視網膜<b class="lw-p">前面</b> → 模糊（近視的情形）', 'The focus is <b class="lw-p">in front of</b> the retina → blurry (myopia)');
      else l1 = T('焦點落在視網膜<b class="lw-p">後面</b> → 模糊（遠視的情形）', 'The focus is <b class="lw-p">behind</b> the retina → blurry (hyperopia)');
      let l2;
      if (hyper) l2 = S.len >= 210 ? T('眼球長度正常：看近處不用戴眼鏡也清楚。', 'Normal eyeball length: no glasses needed to see up close.')
        : (S.deg === 0 ? T('眼球偏短，水晶體再厚也聚不到視網膜上：試試加凸透鏡的度數。', 'The eyeball is short: add convex-lens power to bring the focus forward.')
          : sc.clear ? T('凸透鏡先把光線會聚一點，焦點往前移到視網膜上。', 'The convex lens pre-converges the light and moves the focus forward onto the retina.') : (g > 0 ? T('度數還不夠：再增加一點。', 'Not enough power yet: add a bit more.') : T('度數太多了：減少一點。', 'Too much power: reduce it.')));
      else l2 = S.len <= 210 ? T('眼球長度正常：看遠處不用戴眼鏡也清楚。', 'Normal eyeball length: no glasses needed to see far.')
        : (S.deg === 0 ? T('眼球太長，焦點落在視網膜前：試試加凹透鏡的度數（往右拖）。', 'The eyeball is long: add concave-lens power (drag right).')
          : sc.clear ? T('凹透鏡先讓光線發散一點，焦點往後移到視網膜上。', 'The concave lens spreads the light first and moves the focus back onto the retina.') : (g < 0 ? T('度數還不夠：再往右拖一點。', 'Not enough power yet: drag a bit further right.') : T('度數太強了：往左拖一點。', 'Too strong: drag back left a little.')));
      return `<div>${l1}</div><div>${l2}</div>`;
    }
    const api = make({
      key: KEY, tab: KEY, titleZh: hyper ? '動手做：幫遠視眼配凸透鏡' : '動手做：幫近視眼配凹透鏡', titleEn: hyper ? 'Try it: fit a convex lens for a hyperopic eye' : 'Try it: fit a concave lens for a myopic eye',
      subZh: hyper ? '拖「眼球長度」讓眼球變短（遠視），再拖「眼鏡度數」換一片不同度數的凸透鏡（度數越強鏡片越厚），看焦點能不能回到視網膜上。' : '拖「眼球長度」讓眼球變長（近視），再往右拖「眼鏡度數」，換一片更強的凹透鏡，看焦點能不能回到視網膜上。',
      subEn: hyper ? 'Shorten the eyeball (hyperopia), then add glasses power until the focus lands on the retina.' : 'Lengthen the eyeball (myopia), then drag the glasses power up (a stronger concave lens) until the focus lands on the retina.',
      tipZh: '想想看：度數太強或太弱，視網膜上的光點會怎樣？', tipEn: 'Think: what happens to the spot on the retina if the power is too strong or too weak?',
      init() { return fresh(); }, touchNone: true, controls: S => resetBtn(S, fresh), pointer, step() { return false; }, draw, result,
      snapshot(S) { const sc = scene(S); return { len: S.len, deg: S.deg, gap: sc.gap, clear: sc.clear }; }
    });
    relang(api);
    labs[KEY] = { S: api.S, check() {
      const S = api.S, keep = Object.assign({}, S), out = [], ok = mkOk(out);
      try {
        Object.assign(S, fresh(), { len: hyper ? 210 : 210, deg: 0 }); ok('正常眼球、不戴眼鏡：清楚', scene(S).clear);
        S.len = LDEF; const sc0 = scene(S); ok(hyper ? '眼球偏短：焦點在視網膜後面' : '眼球偏長：焦點在視網膜前面', !sc0.clear && (hyper ? sc0.gap > 0 : sc0.gap < 0), sc0.gap);
        ok('不戴眼鏡時結果框說模糊', /模糊/.test(result(S)));
        let best = null; for (let d = SLG.min; d <= SLG.max; d += 5) { S.deg = d; const s = scene(S); if (s.clear && (best == null || Math.abs(s.B.blur) < best.b)) best = { d, b: s.B.blur }; }
        ok('找得到矯正度數', best && best.d > 0, best && best.d);
        if (best) { S.deg = best.d; ok('矯正後結果框說清楚', /看得清楚/.test(result(S))); }
        S.deg = SLG.max; if (hyper) ok('度數太強：焦點跑到視網膜前面', scene(S).gap < 0, scene(S).gap); else ok('度數太強：焦點跑到視網膜後面', scene(S).gap > 0, scene(S).gap);
        ok('亂拖 300 次仍守住限制', UI.fuzz(S, 300, pointer, s => s.len >= LMIN && s.len <= LMAX && s.deg >= SLG.min && s.deg <= SLG.max) === 0);
      } catch (e) { ok('例外', false, e && e.message); }
      return done(api, S, keep, out);
    } };
  }
  eyeLab(true); eyeLab(false);
})();
