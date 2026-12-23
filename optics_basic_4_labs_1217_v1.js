/* ==================================================================
   optics_basic_4_labs_1217_v1.js ｜ 光學四 分頁下方的「動手做」（prism；rgb、object、vanish 之後由其他檔段各自用一個 IIFE 接在後面）
   依賴：W5 → M3 → OB4（optics_basic_4_common）→ M4Lab（organics_1_labkit）→ OB1UI（optics_basic_1_labui）→ 本檔
   註冊：M4Lab.make({key, tab}) → 桌台 #lab-<key>；頁面 window.OB1_LABS 指定在哪個分頁啟動
   測試：window.OB4Labs = { prism, … }，各有 check()、S
   ------------------------------------------------------------------
   畫布 960×540，20 px＝1 cm。把手與分段按鈕都畫在畫布裡（圖的正下方）；結果框在畫布下方。
   prism：拖「入射光把手」改變入射角（38°～65°；再小紫光會在第二面全反射；超過約 65° 色帶寬度幾乎不變，在很近的屏幕上還會微微回升，所以上限取 65°）、沿光路拖「屏幕把手」改變屏幕距離（6～16 cm）；
          分段按鈕 白光／只留紅光／只留紫光（光源前加濾色片）。
          光路全部用 OB4.disperse（兩次司乃耳定律，n 紅 1.50 → 紫 1.60，色散放大）；屏幕和中間（綠）光線垂直。
          結果框：紅光偏折角、紫光偏折角、色帶寬度（屏幕上紅到紫的距離）。學生可以試出：
            ① 紅光偏折角永遠小於紫光；② 屏幕越遠色帶越寬；③ 入射角越小（光越斜地從第二面射出）紅紫分得越開、色帶越寬。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || !window.OB4 || typeof W5 === 'undefined') return;
  const { make, T, COL } = M4Lab, UI = OB1UI, C = OB4.C, V = OB4.V;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const labs = window.OB4Labs = window.OB4Labs || {};
  const relang = api => document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });
  const resetBtn = (S, fresh) => [{ kind: 'buttons', items: [{ id: 'reset', zh: '↺ 重設', en: '↺ Reset', on() { Object.assign(S, fresh()); } }] }];
  const done = (api, S, keep, out) => { Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null }); try { api.request(); } catch (_) {} return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out }; };
  const mkOk = out => (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });
  const add = (p, d, k) => V(p.x + d.x * k, p.y + d.y * k);

  /* ═══════════════ 1. 三稜鏡色散 ═══════════════ */
  (function () {
    const PR = OB4.prism(345, 224, 250), E = OB4.facePt(PR, 0, 0.5), NIN = OB4.inNormal(PR, 0);
    const IMIN = 38, IMAX = 65, DMIN = 120, DMAX = 320, LAMP = 185, HANDLE = 138;
    const RED = OB4.RED, VIO = OB4.VIOLET;
    const SG = { x0: 300, y: 505, w: 150, h: 42, col: COL.teal };
    const OPTS = () => [T('白光', 'White'), T('只留紅光', 'Red only'), T('只留紫光', 'Violet only')];
    const fresh = () => ({ drag: null, hover: null, last: null, i: 50, d: 220, filt: 0, trend: null });
    const cm = px => (px / 20).toFixed(1);

    /* 物理：全部由 OB4.disperse 算 */
    function geom(S) {
      const rays = OB4.disperse(PR, E, S.i, OB4.SAMPLES, { src: LAMP });
      const g = rays[Math.floor(rays.length / 2)], Q = add(g.exit, g.dir, S.d);
      let u = V(-g.dir.y, g.dir.x);
      const tips = rays.map(r => OB4.toScreen(r, Q, u));
      if (OB4.dot(V(tips[0].x - Q.x, tips[0].y - Q.y), u) > 0) u = V(-u.x, -u.y);
      const ss = tips.map(t => OB4.dot(V(t.x - Q.x, t.y - Q.y), u));
      const r = rays[0], v = rays[rays.length - 1];
      return { rays, g, Q, u, tips, ss, red: r, vio: v, width: Math.abs(ss[ss.length - 1] - ss[0]), d0: r.d0, lamp: r.pts[0] };
    }
    const handleP = S => add(E, OB4.incDir(PR, 0, S.i), -HANDLE);

    function draw(c, S) {
      const G = geom(S), d0 = G.d0, a0 = OB4.angDeg(d0), nAng = OB4.angDeg(V(-NIN.x, -NIN.y));
      const sel = S.filt === 0 ? G.rays.map((_, k) => k) : S.filt === 1 ? [0] : [G.rays.length - 1];
      const lampCol = S.filt === 0 ? C.white : S.filt === 1 ? RED.col : VIO.col;
      /* 標題列 */
      UI.lab(c, T('拖光源改入射角，拖屏幕改距離', 'Drag the lamp (angle) and the screen (distance)'), 480, 44, COL.white, 24);
      /* 屏幕 */
      const half = Math.max(Math.abs(G.ss[0]), Math.abs(G.ss[G.ss.length - 1])) + 40;
      OB4.screen(c, 1, G.Q, G.u, half);
      /* 法線與入射角 */
      OB4.normalLine(c, 1, E, NIN, 70);
      OB4.arc(c, 1, E, 46, nAng, a0 + 180, COL.yellow, 3);
      /* 入射光 */
      OB4.lamp(c, G.lamp.x, G.lamp.y, a0, { col: lampCol });
      OB4.beam(c, [G.lamp, E], lampCol, { lw: 6 });
      /* 玻璃內 */
      c.save(); c.globalCompositeOperation = 'lighter';
      sel.forEach(k => { const r = G.rays[k]; OB4.beam(c, [r.pts[1], r.exit], r.col, { lw: sel.length > 1 ? 2.2 : 3.5, a: sel.length > 1 ? 0.34 : 1, glow: 0 }); });
      c.restore();
      /* 出射 */
      if (S.filt === 0) {
        OB4.fan(c, G.rays, G.tips, { fill: 0.42 });
        [0, G.rays.length - 1].forEach(k => OB4.beam(c, [G.rays[k].exit, G.tips[k]], G.rays[k].col, { lw: 2.4, glow: 2.5 }));
        OB4.bandOnScreen(c, G.rays, G.tips, 1, 12);
      } else {
        const k = sel[0], r = G.rays[k];
        /* 原本的白光位置用虛線標出，方便比較 */
        [0, G.rays.length - 1].forEach(j => { if (j !== k) OB4.beam(c, [G.rays[j].exit, G.tips[j]], G.rays[j].col, { lw: 1.6, glow: 0, dash: [5, 7], a: 0.45 }); });
        OB4.beam(c, [r.exit, G.tips[k]], r.col, { lw: 4, glow: 3.5 });
        W5.glow(c, G.tips[k].x, G.tips[k].y, 30, r.col, 0.7);
        c.save(); c.fillStyle = r.col; c.beginPath(); c.arc(G.tips[k].x, G.tips[k].y, 7, 0, Math.PI * 2); c.fill(); c.restore();
      }
      OB4.drawPrism(c, 1, PR);
      /* 紅、紫的標籤（屏幕外側） */
      const lbl = (k, sp, dy) => { const t = add(G.tips[k], G.g.dir, 30); UI.lab(c, T(sp.zh, sp.en), t.x + 4, t.y + dy, sp.col, 22); };
      if (S.filt !== 2) lbl(0, RED, -8);
      if (S.filt !== 1) lbl(G.rays.length - 1, VIO, 10);
      /* 把手 */
      const HP = handleP(S);
      UI.handle(c, HP.x, HP.y, COL.yellow, null, null, S.drag && S.drag.what === 'ang', S.hover === 'ang', 'ud');
      UI.lab(c, T('入射角 ', 'Incident angle ') + S.i + '°', 24, 96, COL.yellow, 24, 'left');
      const on = S.drag && S.drag.what === 'scr';
      const HS = add(G.Q, G.u, -half - 30);
      UI.handle(c, HS.x, HS.y, COL.teal, null, null, on, S.hover === 'scr', Math.abs(G.g.dir.x) > Math.abs(G.g.dir.y) ? 'lr' : 'ud');
      UI.lab(c, T('屏幕距離 ', 'Screen ') + cm(S.d) + ' cm', HS.x + 26, HS.y - 34, COL.teal, 22, 'center');
      UI.lab(c, T('色散程度放大畫出', 'Dispersion exaggerated'), 18, 462, C.dim, 22, 'left');
      /* 濾色片 */
      UI.segs(c, Object.assign({ opts: OPTS(), idx: S.filt, label: T('光源', 'Light') }, SG));
    }

    const hit = (S, x, y) => {
      const si = UI.segHit(Object.assign({ opts: [1, 2, 3] }, SG), x, y); if (si >= 0) return { what: 'seg' };
      const HP = handleP(S); if (Math.hypot(x - HP.x, y - HP.y) <= UI.HIT) return { what: 'ang' };
      const G = geom(S), half = Math.max(Math.abs(G.ss[0]), Math.abs(G.ss[G.ss.length - 1])) + 40, HS = add(G.Q, G.u, -half - 30);
      if (Math.hypot(x - HS.x, y - HS.y) <= UI.HIT) return { what: 'scr' };
      /* 也可以直接抓屏幕本身 */
      const rel = V(x - G.Q.x, y - G.Q.y), along = OB4.dot(rel, G.u), off = OB4.dot(rel, G.g.dir);
      if (Math.abs(off) <= 24 && Math.abs(along) <= half + 10) return { what: 'scr' };
      /* 或抓手電筒 */
      if (Math.hypot(x - G.lamp.x, y - G.lamp.y) <= 60) return { what: 'ang' };
      return null;
    };
    const setI = (S, v) => { const n = clamp(Math.round(v), IMIN, IMAX); const ch = n !== S.i; S.i = n; return ch; };
    const setD = (S, v) => { const n = clamp(Math.round(v / 5) * 5, DMIN, DMAX); const ch = n !== S.d; S.d = n; return ch; };
    function move(S, d, x, y) {
      if (d.what === 'seg') { const i = UI.segHit(Object.assign({ opts: [1, 2, 3] }, SG), x, y); if (i >= 0 && i !== S.filt) { S.filt = i; return true; } return false; }
      const w0 = geom(S).width;
      let ch;
      if (d.what === 'ang') {
        /* 入射方向＝從指標指向入射點；入射角＝它和向內法線的夾角（只取頂點那一側） */
        const dir = OB4.norm(V(E.x - x, E.y - y)), crossZ = NIN.x * dir.y - NIN.y * dir.x;
        const iDeg = OB4.between(NIN, dir) * (crossZ < 0 ? 1 : -1);
        ch = setI(S, iDeg);
      } else {
        const G = geom(S), g = G.g;
        ch = setD(S, OB4.dot(V(x - g.exit.x, y - g.exit.y), g.dir));
      }
      if (ch) { const w1 = geom(S).width; S.trend = Math.abs(w1 - w0) < 0.05 ? S.trend : (w1 > w0 ? 'wider' : 'narrower'); }
      return ch;
    }
    const pointer = (S, t, x, y, e) => UI.pointer(S, t, x, y, e, hit, move);

    function result(S) {
      const G = geom(S), w = G.width;
      const rc = `style="color:${RED.col}"`, vc = `style="color:${VIO.col}"`;
      const l1 = T(`<b ${rc}>紅光偏折角 ${G.red.dev.toFixed(1)}°</b>　<b ${vc}>紫光偏折角 ${G.vio.dev.toFixed(1)}°</b>　色帶寬度 <b class="lw-y">${S.filt === 0 ? cm(w) + ' cm' : '—'}</b>`,
                   `<b ${rc}>Red turns ${G.red.dev.toFixed(1)}°</b>　<b ${vc}>Violet turns ${G.vio.dev.toFixed(1)}°</b>　Band width <b class="lw-y">${S.filt === 0 ? cm(w) + ' cm' : '—'}</b>`);
      let l2;
      if (S.filt === 1) l2 = T('只留紅光：屏幕上只剩一個紅點，沒有分出別的顏色。', 'Red only: the screen shows one red spot; no other colors appear.');
      else if (S.filt === 2) l2 = T('只留紫光：紫點落得比紅點更偏（紫光偏折較多），也沒有新顏色。', 'Violet only: the violet spot is turned further than red, and no new colors appear.');
      else if (S.last === 'ang' && S.trend) l2 = S.trend === 'wider'
        ? T('色帶<b class="lw-ok">變寬</b>了：入射角越小，光從第二面射出時越斜，紅、紫分得越開。', 'The band got <b class="lw-ok">wider</b>: a smaller incident angle makes the light leave the second face more steeply, so red and violet spread more.')
        : T('色帶<b class="lw-p">變窄</b>了：入射角越大，紅、紫分開的角度越小。', 'The band got <b class="lw-p">narrower</b>: with a larger incident angle, red and violet spread less.');
      else if (S.last === 'scr' && S.trend) l2 = S.trend === 'wider'
        ? T('屏幕<b class="lw-ok">越遠</b>，各色光走得越分開，色帶越寬。', 'The <b class="lw-ok">farther</b> the screen, the more the colors spread: a wider band.')
        : T('屏幕<b class="lw-p">越近</b>，色光還沒分開多少，色帶越窄。', 'The <b class="lw-p">closer</b> the screen, the less the colors have spread: a narrower band.');
      else l2 = '<span class="lw-y">' + T('拖黃色把手改入射角、拖青色把手移動屏幕，看色帶怎麼變；也試試只留紅光或紫光。', 'Drag the yellow handle (angle) and the blue handle (screen); also try red only or violet only.') + '</span>';
      return `<div>${l1}</div><div>${l2}</div>`;
    }

    const api = make({
      key: 'prism', tab: 'prism', titleZh: '動手做：讓白光穿過三稜鏡', titleEn: 'Try it: send white light through a prism',
      subZh: '拖光源改變入射角，拖屏幕改變距離，看色帶的寬度和紅、紫光的偏折角怎麼變。', subEn: 'Drag the lamp to change the incident angle and the screen to change its distance. Watch the band and the turning angles.',
      tipZh: '想想看：不管入射角是多少，紅光和紫光誰偏折得比較多？', tipEn: 'Think: whatever the incident angle, which bends more, red or violet?',
      init() { return fresh(); }, touchNone: true, controls: S => resetBtn(S, fresh), pointer, step() { return false; }, draw, result,
      snapshot(S) { const G = geom(S); return { i: S.i, d: S.d, filt: S.filt, devR: G.red.dev, devV: G.vio.dev, width: G.width }; }
    });
    relang(api);
    labs.prism = { S: api.S, geom, handleP, check() {
      const S = api.S, keep = Object.assign({}, S), out = [], ok = mkOk(out);
      try {
        Object.assign(S, fresh());
        let allOut = true, redLess = true, monoI = true, monoA = true;
        for (let d = DMIN; d <= DMAX; d += 20) {
          let prevW = Infinity, prevA = Infinity; S.d = d;
          for (let i = IMIN; i <= IMAX; i++) { S.i = i; const G = geom(S), spread = G.vio.dev - G.red.dev;
            if (!G.rays.every(r => r.out)) allOut = false; if (!(G.red.dev < G.vio.dev)) redLess = false;
            if (G.width >= prevW) monoI = false; if (spread >= prevA) monoA = false; prevW = G.width; prevA = spread; }
        }
        ok('入射角越大，紅紫分開的角度越小', monoA);
        ok('入射角 38°～65°：所有色光都射得出來', allOut);
        ok('任何入射角：紅光偏折角 < 紫光偏折角', redLess);
        ok('任何屏幕距離：入射角越大，色帶越窄（越小越寬）', monoI);
        S.i = 50; S.d = DMIN; let prevD = -1, monoD = true; for (let d = DMIN; d <= DMAX; d += 5) { S.d = d; const w = geom(S).width; if (w <= prevD) monoD = false; prevD = w; }
        ok('屏幕越遠，色帶越寬', monoD);
        S.d = 220; ok('結果框有三個數字（紅、紫偏折角、色帶寬度）', /\d+\.\d°[\s\S]*\d+\.\d°[\s\S]*\d+\.\d cm/.test(result(S).replace(/<[^>]+>/g, '')));
        setI(S, 10); ok('入射角夾在下限', S.i === IMIN); setI(S, 99); ok('入射角夾在上限', S.i === IMAX);
        setD(S, 0); ok('屏幕距離夾在範圍內', S.d === DMIN);
        ok('亂拖 400 次仍守住限制', UI.fuzz(S, 400, pointer, s => s.i >= IMIN && s.i <= IMAX && s.d >= DMIN && s.d <= DMAX && [0, 1, 2].includes(s.filt)) === 0);
      } catch (e) { ok('例外', false, e && e.message); }
      return done(api, S, keep, out);
    } };
  })();
})();

/* ==================================================================
   2. rgb｜調出目標色（分頁 2「三種色光，加起來變出所有顏色」，2026-12-17 追加）
   依賴同上，另需 OB4.addMix／rgbCss／RGB_TARGETS／matchPct（optics_basic_4_common 的追加段）。
   畫布內：上方分段按鈕選目標（黃、橘、粉紅、紫、青）；左邊放大鏡裡是一個像素（三條子像素依 R、G、B 亮度發光）；
           中間大色塊＝OB4.addMix(三個子像素的光)；右邊目標色塊；圖下方三條滑桿 R、G、B（0～255，一格 1）。沒有固定值快捷鈕。
   匹配度＝OB4.matchPct（舊版 optics_5.html 的規則：100 − 距離÷√(3·255²)×100，四捨五入）；≥ 95% 顯示成功。
   結果框：R、G、B 數值、匹配度、成功訊息或提示（差最多的那一色要調亮或調暗）。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || !window.OB4 || !OB4.addMix || typeof W5 === 'undefined') return;
  const { make, T, COL } = M4Lab, UI = OB1UI, C = OB4.C;
  const labs = window.OB4Labs = window.OB4Labs || {};
  const TAU = Math.PI * 2, LAMP = OB4.LAMP, css = OB4.rgbCss, TG = OB4.RGB_TARGETS;
  const CH = [{ k: 'r', L: 'R', zh: '紅', en: 'Red', prim: OB4.PRIM.R, col: LAMP.R }, { k: 'g', L: 'G', zh: '綠', en: 'Green', prim: OB4.PRIM.G, col: LAMP.G }, { k: 'b', L: 'B', zh: '藍', en: 'Blue', prim: OB4.PRIM.B, col: LAMP.B }];
  const hex = c => '#' + c.map(v => OB4.clip255(v).toString(16).padStart(2, '0')).join('');
  const SG = { x0: 190, y: 92, w: 140, h: 44, col: COL.yellow };
  const SL = { x0: 190, x1: 800, ys: [418, 462, 506] };
  const LP = { x: 168, y: 236, r: 112 };
  const MX = { x: 336, y: 132, w: 220, h: 168 }, TX = { x: 706, y: 132, w: 220, h: 168 };
  const fresh = () => ({ drag: null, hover: null, last: null, r: 0, g: 0, b: 0, ti: 0 });
  const mixOf = S => OB4.addMix.apply(null, OB4.lights(S.r, S.g, S.b));
  const pctOf = S => OB4.matchPct(mixOf(S), TG[S.ti].rgb);
  const sl = (S, k, on) => ({ x0: SL.x0, x1: SL.x1, y: SL.ys[k], min: 0, max: 255, step: 1, v: S[CH[k].k], col: CH[k].col,
    label: T(CH[k].zh + ' ' + CH[k].L, CH[k].L), val: String(S[CH[k].k]), on, ticks: [0, 128, 255] });

  function swatch(c, R, rgb, edge) {
    c.save(); if (OB4.luma(rgb) > 30) W5.glow(c, R.x + R.w / 2, R.y + R.h / 2, R.w * 0.8, hex(rgb), 0.2);
    c.fillStyle = css(rgb); W5.rr(c, R.x, R.y, R.w, R.h, 16); c.fill(); c.lineWidth = 3; c.strokeStyle = edge; c.stroke(); c.restore();
  }
  function draw(c, S) {
    const mix = mixOf(S), tg = TG[S.ti], pct = pctOf(S), ok = pct >= OB4.MATCH_OK;
    UI.lab(c, T('拖滑桿調紅、綠、藍的亮度，調出目標色', 'Drag the sliders to match the target color'), 480, 40, COL.white, 24);
    UI.segs(c, Object.assign({ opts: TG.map(t => T(t.short, t.en)), idx: S.ti, label: T('目標', 'Target') }, SG));
    /* 放大鏡：一個像素 */
    c.save(); c.beginPath(); c.arc(LP.x, LP.y, LP.r, 0, TAU); c.fillStyle = C.deep; c.fill(); c.clip();
    const pw = 150, ph = 170, px = LP.x - pw / 2, py = LP.y - ph / 2, gap = 10, sw = (pw - gap * 4) / 3;
    OB4.lights(S.r, S.g, S.b).forEach((lt, k) => {
      const sx = px + gap + k * (sw + gap), v = S[CH[k].k] / 255;
      c.fillStyle = css(lt); W5.rr(c, sx, py, sw, ph, 8); c.fill(); c.lineWidth = 2; c.strokeStyle = W5.rgba(CH[k].col, 0.5); c.stroke();
      if (v > 0.02) { c.globalCompositeOperation = 'lighter'; W5.glow(c, sx + sw / 2, LP.y, 70, hex(CH[k].prim), 0.3 * v); c.globalCompositeOperation = 'source-over'; }
    });
    c.restore();
    c.save(); c.lineWidth = 6; c.strokeStyle = '#d9e2dd'; c.beginPath(); c.arc(LP.x, LP.y, LP.r, 0, TAU); c.stroke(); c.restore();
    UI.lab(c, T('放大一個像素', 'One pixel, magnified'), LP.x, LP.y + LP.r + 24, COL.dim, 22);
    /* 箭頭 → 混合色 */
    W5.arrow(c, LP.x + LP.r + 8, LP.y, MX.x - 10, LP.y, COL.dim, 3, 13);
    swatch(c, MX, mix, 'rgba(246,243,234,0.6)');
    UI.lab(c, T('你調出的顏色', 'Your mix'), MX.x + MX.w / 2, MX.y + MX.h + 24, COL.white, 22);
    swatch(c, TX, tg.rgb, COL.yellow);
    UI.lab(c, T('目標：' + tg.zh, 'Target: ' + tg.en), TX.x + TX.w / 2, TX.y + TX.h + 24, COL.yellow, 22);
    W5.pill(c, T('匹配度 ', 'Match ') + pct + '%' + (ok ? ' ✓' : ''), (MX.x + TX.x + TX.w) / 2, 364, ok ? COL.green : COL.white, 22);
    CH.forEach((ch, k) => UI.slider(c, sl(S, k, S.drag && S.drag.what === ch.k)));
  }
  function hit(S, x, y) {
    const si = UI.segHit(Object.assign({ opts: TG }, SG), x, y); if (si >= 0) return { what: 'seg' };
    let best = -1, bd = 1e9;
    SL.ys.forEach((yy, k) => { const d = Math.abs(y - yy); if (d < bd) { bd = d; best = k; } });
    if (best >= 0 && bd <= 22 && x >= SL.x0 - 30 && x <= SL.x1 + 30) return { what: CH[best].k };
    return null;
  }
  function setCh(S, k, v) { const n = OB4.clip255(v); const ch = S[k] !== n; S[k] = n; return ch; }
  function move(S, d, x, y) {
    if (d.what === 'seg') { const i = UI.segHit(Object.assign({ opts: TG }, SG), x, y); if (i >= 0 && i !== S.ti) { S.ti = i; return true; } return false; }
    const k = CH.findIndex(ch => ch.k === d.what); if (k < 0) return false;
    return setCh(S, d.what, UI.sliderV(sl(S, k), x));
  }
  const pointer = (S, t, x, y, e) => UI.pointer(S, t, x, y, e, hit, move);
  function result(S) {
    const mix = mixOf(S), tg = TG[S.ti], pct = pctOf(S), ok = pct >= OB4.MATCH_OK;
    const v = CH.map(ch => `<b style="color:${ch.col}">${ch.L} ${S[ch.k]}</b>`).join('　');
    const l1 = v + '　' + T('匹配度 ', 'Match ') + `<b class="${ok ? 'lw-ok' : 'lw-y'}">${pct}%</b>`;
    let l2;
    if (ok) l2 = '<b class="lw-ok">' + T(`✓ 調色成功！你調出的 (${mix.join(', ')}) 和目標「${tg.zh}」(${tg.rgb.join(', ')}) 幾乎一樣。`,
                                          `✓ Matched! Your (${mix.join(', ')}) is almost the same as ${tg.en} (${tg.rgb.join(', ')}).`) + '</b>';
    else {
      let kk = 0, dd = 0; CH.forEach((ch, k) => { const d = tg.rgb[k] - mix[k]; if (Math.abs(d) > Math.abs(dd)) { dd = d; kk = k; } });
      const ch = CH[kk];
      l2 = '<span class="lw-y">' + T(`看放大的像素：${ch.zh}色子像素要再${dd > 0 ? '亮' : '暗'}一些。匹配度到 95% 就成功。`,
                                     `Look at the pixel: make the ${ch.en.toLowerCase()} subpixel ${dd > 0 ? 'brighter' : 'dimmer'}. Reach 95% to succeed.`) + '</span>';
    }
    return `<div>${l1}</div><div>${l2}</div>`;
  }
  const api = make({
    key: 'rgb', tab: 'rgb', titleZh: '動手做：用三種色光調出目標色', titleEn: 'Try it: mix three lights to match a color',
    subZh: '選一個目標色，拖紅、綠、藍三條滑桿改變子像素的亮度（0～255），讓匹配度達到 95%。', subEn: 'Pick a target, then drag the red, green and blue sliders (0–255) until the match reaches 95%.',
    tipZh: '想想看：粉紅色和紅色差在哪一種子像素？', tipEn: 'Think: which subpixels make pink different from red?',
    init() { return fresh(); }, touchNone: true,
    controls: S => [{ kind: 'buttons', items: [{ id: 'reset', zh: '↺ 重設', en: '↺ Reset', on() { Object.assign(S, fresh()); } }] }],
    pointer, step() { return false; }, draw, result,
    snapshot(S) { return { r: S.r, g: S.g, b: S.b, target: TG[S.ti].k, mix: mixOf(S), pct: pctOf(S) }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });
  labs.rgb = { S: api.S, mixOf, pctOf, SL, SG, check() {
    const S = api.S, keep = Object.assign({}, S), out = [], ok = (n, c2, d) => out.push({ name: n, ok: !!c2, detail: d == null ? '' : String(d) });
    try {
      Object.assign(S, fresh());
      const rc = OB4.checkRGB(); ok('OB4.checkRGB 全過', rc.all, rc.pass + '/' + rc.total);
      TG.forEach((t, i) => { S.ti = i; [S.r, S.g, S.b] = t.rgb; ok('設成目標 ' + t.zh + ' → 100%', pctOf(S) === 100); });
      S.ti = 1; S.r = 0; S.g = 0; S.b = 0; ok('黑對橘 < 95%', pctOf(S) < 95, pctOf(S));
      /* 用指標拖：R 拉到最右 */
      pointer(S, 'down', SL.x1 + 20, SL.ys[0], { pointerId: 1, isPrimary: true }); pointer(S, 'up', SL.x1 + 20, SL.ys[0], { pointerId: 1 });
      ok('拖 R 到最右＝255', S.r === 255, S.r);
      pointer(S, 'down', SL.x0 + (SL.x1 - SL.x0) * 120 / 255, SL.ys[1], { pointerId: 1, isPrimary: true }); pointer(S, 'up', 0, 0, { pointerId: 1 });
      ok('拖 G 到 120 的位置', S.g === 120, S.g);
      ok('R255 G120 B0 對橘 ≥95%', pctOf(S) >= 95, pctOf(S));
      ok('結果框有成功訊息', /✓/.test(result(S)));
      pointer(S, 'down', SG.x0 + 4 * (SG.w + 8) + 10, SG.y, { pointerId: 1, isPrimary: true }); pointer(S, 'up', 0, 0, { pointerId: 1 });
      ok('點分段按鈕換成青', TG[S.ti].k === 'cyan');
      ok('亂拖 400 次仍在 0～255', UI.fuzz(S, 400, pointer, s => [s.r, s.g, s.b].every(v => Number.isInteger(v) && v >= 0 && v <= 255) && s.ti >= 0 && s.ti < TG.length) === 0);
    } catch (e) { ok('例外', false, e && e.message); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null }); try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  } };
})();

/* ==================================================================
   3. object｜燈光、物體與眼睛（分頁 3「物體的顏色」，2026-12-17 追加）
   依賴同上，另需 OB4.seen／CHS／LIGHT_OPTS／OBJ_OPTS（optics_basic_4_common 的追加段）與動畫檔匯出的 window.OB4Object（衣服、吊燈、濾片、分量箭頭、瑪爾斯）。
   選項沿用舊版 optics_5.html 的 object_color：物體 紅／綠／藍／白／黑、燈光 白／紅／綠／藍、類型 不透明衣服（反射）／透明濾片（透射）。
     濾片的「白」＝無色透明片（三色都通過）、「黑」＝黑色濾片（全擋），同舊版 colorMap 的語意。
   畫布內：上方是 燈 → 物體 → 眼睛（瑪爾斯）的光路，光拆成 R、G、B 分量箭頭；被吸收（擋住）的停在物體上；右上「眼睛看到」色塊。
           圖的正下方三列分段按鈕（物體、燈光、類型），沒有固定值快捷鈕。全部由 OB4.seen 算（理想化模型，畫面右下角註明）。
   結果框：眼睛看到的顏色＋照到／進入眼睛／被吸收（被擋住）的色光清單＋一句說明。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || !window.OB4 || !OB4.seen || !window.OB4Object || typeof W5 === 'undefined') return;
  const { make, T, COL } = M4Lab, UI = OB1UI, O = OB4Object, V = OB4.V;
  const labs = window.OB4Labs = window.OB4Labs || {};
  const LO = OB4.LIGHT_OPTS, OO = OB4.OBJ_OPTS, CHS = OB4.CHS;
  const KINDS = [{ k: 'opaque', zh: '不透明衣服', en: 'Opaque shirt' }, { k: 'filter', zh: '透明濾片', en: 'Clear filter' }];
  const SG = {
    obj:   { x0: 150, y: 414, w: 110, h: 42, col: COL.yellow },
    light: { x0: 150, y: 462, w: 110, h: 42, col: COL.teal },
    kind:  { x0: 150, y: 510, w: 200, h: 42, col: COL.green }
  };
  const ROWS = ['obj', 'light', 'kind'], NOPT = { obj: OO.length, light: LO.length, kind: KINDS.length };
  const optsOf = w => w === 'obj' ? OO.map(o => T(o.zh, o.en)) : w === 'light' ? LO.map(o => T(o.zh + '光', o.en)) : KINDS.map(o => T(o.zh, o.en));
  const fresh = () => ({ drag: null, hover: null, last: null, obj: 0, light: 0, kind: 0 });
  const seenOf = S => OB4.seen(LO[S.light].k, OO[S.obj].k, KINDS[S.kind].k);
  const isFilter = S => KINDS[S.kind].k === 'filter';
  /* 物體名稱 */
  function objName(S) {
    const o = OO[S.obj];
    if (!isFilter(S)) return T(o.zh + '衣', o.en + ' shirt');
    if (o.k === 'white') return T('無色透明片', 'Clear (colorless) filter');
    return T(o.zh + '色濾片', o.en + ' filter');
  }
  const chList = (arr, none) => { const xs = CHS.filter((c, k) => arr[k]); return xs.length ? xs.map(c => T(c.zh + '光', c.en.toLowerCase())).join(T('、', ', ')) : none; };

  /* 幾何 */
  const FLOOR = 385, CEIL = 62, MF = O.figAt(40, FLOOR, 290), EYE = MF.eye;
  const LP = V(300, 104), SH = { cx: 530, sy: 150, sc: 0.82 }, HIT = V(526, 222);
  const PX = 735, PY = 66;
  const FL = { lx: 640, y: 126, fx: 390, fy0: 76, fy1: 176 };

  function draw(c, S) {
    const sn = seenOf(S), filt = isFilter(S), lo = LO[S.light];
    const lightHex = O.hex(OB4.addMix.apply(null, CHS.map((ch, k) => (sn.inc[k] ? ch.prim : null))));
    const lampCol = lo.k === 'white' ? OB4.C.white : lightHex;
    UI.lab(c, T('選物體、燈光和類型，看哪些色光進入眼睛', 'Pick an object, a light and a type: which colors reach the eye?'), 480, 32, COL.white, 24);
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, FLOOR + 2); c.lineTo(940, FLOOR + 2); c.stroke(); c.restore();
    O.drawFig(c, MF, 1);
    if (!filt) {
      O.shirt(c, 1, SH.cx, SH.sy, SH.sc, sn.rgb, { hook: CEIL });
      const mouth = O.pendant(c, 1, LP, HIT, lampCol, 1, CEIL);
      O.comps(c, sn.inc, mouth, HIT, 1, 0);
      CHS.forEach((ch, k) => { if (sn.lost[k]) O.absorb(c, 1, O.lane(mouth, HIT, sn.inc, k, 10, 10)[1], ch.lab, 0); });
      O.comps(c, sn.out, HIT, EYE, 1, 0, { sA: 10, sB: 4 });
      if (sn.none) { c.save(); c.strokeStyle = COL.dim; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(HIT.x, HIT.y); c.lineTo(EYE.x + 12, EYE.y); c.stroke(); c.restore();
        UI.lab(c, '✕', (HIT.x + EYE.x) / 2, (HIT.y + EYE.y) / 2, COL.coral, 30); }
      W5.pill(c, objName(S), SH.cx, 330, COL.white, 22);
      if (sn.lost.some(v => v)) UI.lab(c, T('吸收：', 'Absorbed: ') + chList(sn.lost, ''), SH.cx, 368, COL.dim, 22);
    } else {
      O.lampStand(c, 1, FL.lx, FL.y, lampCol, 1, FLOOR);
      O.filterPane(c, 1, FL.fx, FL.fy0, FL.fy1, OB4.seen('white', OO[S.obj].k, 'filter').rgb, FLOOR);
      const A = V(FL.lx - 4, FL.y), B = V(FL.fx + 11, FL.y), Cc = V(FL.fx - 11, FL.y), E = V(EYE.x + 8, EYE.y);
      O.comps(c, sn.inc, A, B, 1, 0, { sA: 11, sB: 11 });
      CHS.forEach((ch, k) => { if (sn.lost[k]) O.absorb(c, 1, O.lane(A, B, sn.inc, k, 11, 11)[1], ch.lab, 0); });
      O.comps(c, sn.out, Cc, E, 1, 0, { sA: 11, sB: 4 });
      if (sn.none) { c.save(); c.strokeStyle = COL.dim; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(Cc.x, Cc.y); c.lineTo(E.x + 6, E.y); c.stroke(); c.restore();
        UI.lab(c, '✕', 240, FL.y, COL.coral, 30); }
      W5.pill(c, objName(S), FL.fx, 222, COL.white, 22);
      if (sn.lost.some(v => v)) UI.lab(c, T('擋住：', 'Blocked: ') + chList(sn.lost, ''), 520, 176, COL.dim, 22);
    }
    O.eyeGlow(c, 1, EYE, sn.rgb);
    O.panel(c, 1, PX, PY, sn, filt ? 'filter' : 'opaque');
    UI.lab(c, T('理想化模型', 'Idealized model'), 940, 462, COL.dim, 22, 'right');
    ROWS.forEach(w => UI.segs(c, Object.assign({ opts: optsOf(w), idx: S[w], label: w === 'obj' ? T('物體', 'Object') : w === 'light' ? T('燈光', 'Light') : T('類型', 'Type') }, SG[w])));
  }
  function hit(S, x, y) {
    for (const w of ROWS) { if (UI.segHit(Object.assign({ opts: new Array(NOPT[w]) }, SG[w]), x, y) >= 0) return { what: w }; }
    return null;
  }
  function move(S, d, x, y) {
    const i = UI.segHit(Object.assign({ opts: new Array(NOPT[d.what]) }, SG[d.what]), x, y);
    if (i >= 0 && i !== S[d.what]) { S[d.what] = i; return true; }
    return false;
  }
  const pointer = (S, t, x, y, e) => UI.pointer(S, t, x, y, e, hit, move);

  function result(S) {
    const sn = seenOf(S), filt = isFilter(S), o = OO[S.obj], lo = LO[S.light];
    const swc = `style="color:${sn.none ? '#a3b8b0' : O.hex(sn.rgb)}"`;
    const seenTxt = sn.none
      ? (filt ? T('沒有光通過，看起來是暗的（黑）', 'no light gets through: it looks dark (black)') : T('黑色（沒有光進入眼睛）', 'black (no light enters the eye)'))
      : T(sn.name.zh + '色', sn.name.en.toLowerCase());
    const l1 = `<span class="lw-big">${T('眼睛看到：', 'The eye sees: ')}<b ${sn.none ? 'class="lw-p"' : swc}>${seenTxt}</b></span>`;
    const none = T('（沒有）', '(none)');
    const l2 = filt
      ? T(`照到濾片：<b class="lw-c">${chList(sn.inc, none)}</b>　通過濾片進入眼睛：<b class="lw-ok">${chList(sn.out, none)}</b>　被擋住（吸收）：<b class="lw-p">${chList(sn.lost, none)}</b>`,
          `Hits the filter: <b class="lw-c">${chList(sn.inc, none)}</b>　Passes into the eye: <b class="lw-ok">${chList(sn.out, none)}</b>　Blocked (absorbed): <b class="lw-p">${chList(sn.lost, none)}</b>`)
      : T(`照到衣服：<b class="lw-c">${chList(sn.inc, none)}</b>　反射進入眼睛：<b class="lw-ok">${chList(sn.out, none)}</b>　被吸收：<b class="lw-p">${chList(sn.lost, none)}</b>`,
          `Hits the shirt: <b class="lw-c">${chList(sn.inc, none)}</b>　Reflected into the eye: <b class="lw-ok">${chList(sn.out, none)}</b>　Absorbed: <b class="lw-p">${chList(sn.lost, none)}</b>`);
    let l3;
    if (o.k === 'black') l3 = filt ? T('黑色濾片把所有色光都擋住，什麼光都過不去。', 'A black filter blocks every color: nothing gets through.')
                                   : T('黑色物體吸收所有色光：任何燈光下都是黑色。', 'A black object absorbs every color: it is black under any light.');
    else if (o.k === 'white') l3 = filt ? T('無色透明片讓所有色光通過：照什麼光就看到什麼光。', 'A clear filter lets every color through: you see whatever light you shine.')
                                        : T('白色物體反射所有色光：照什麼光，就看到什麼顏色。', 'A white object reflects every color: it takes on the color of the light.');
    else if (sn.none) l3 = filt ? T(`${lo.zh}光裡沒有${o.zh}光，${o.zh}色濾片什麼都不讓過。`, `${lo.en} light has no ${o.en.toLowerCase()} in it, so the ${o.en.toLowerCase()} filter lets nothing through.`)
                               : T(`${lo.zh}光裡沒有${o.zh}光，${o.zh}衣沒有光可以反射，看起來接近黑色。衣服沒有變色，是照到它的光變了。`,
                                   `${lo.en} light has no ${o.en.toLowerCase()} in it, so the ${o.en.toLowerCase()} shirt has nothing to reflect and looks nearly black. The shirt did not change; the light did.`);
    else l3 = filt ? T(`${o.zh}色濾片只讓${o.zh}光通過，其他色光被擋住。`, `A ${o.en.toLowerCase()} filter lets only ${o.en.toLowerCase()} through and blocks the rest.`)
                   : T(`${o.zh}衣只反射${o.zh}光，其他色光被吸收。`, `A ${o.en.toLowerCase()} shirt reflects only ${o.en.toLowerCase()} and absorbs the rest.`);
    return `<div>${l1}</div><div>${l2}</div><div class="lw-y">${l3}</div>`;
  }

  const api = make({
    key: 'object', tab: 'object', titleZh: '動手做：換燈光、換物體，看眼睛收到什麼光', titleEn: 'Try it: change the light and the object, and see what reaches the eye',
    subZh: '點圖下方的按鈕選物體、燈光和類型（不透明衣服或透明濾片），看哪些色光被反射（通過）進入眼睛、哪些被吸收。',
    subEn: 'Tap the buttons under the picture to choose the object, the light and the type (opaque shirt or clear filter). See which colors are reflected (passed) into the eye and which are absorbed.',
    tipZh: '想想看：哪一種衣服在任何燈光下都和燈光同一個顏色？哪一種永遠是黑色？', tipEn: 'Think: which shirt always takes the color of the light? Which one is always black?',
    init() { return fresh(); }, touchNone: true, preload: () => O.figLoad(),
    controls: S => [{ kind: 'buttons', items: [{ id: 'reset', zh: '↺ 重設', en: '↺ Reset', on() { Object.assign(S, fresh()); } }] }],
    pointer, step() { return false; }, draw, result,
    snapshot(S) { const sn = seenOf(S); return { obj: OO[S.obj].k, light: LO[S.light].k, kind: KINDS[S.kind].k, seen: sn.name.zh, none: sn.none, out: sn.out.join(''), lost: sn.lost.join('') }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });
  /* 點分段按鈕：回傳畫布座標（測試用） */
  const segPt = (w, i) => ({ x: SG[w].x0 + i * (SG[w].w + 8) + SG[w].w / 2, y: SG[w].y });
  labs.object = { S: api.S, seenOf, result, SG, segPt, OO, LO, KINDS, check() {
    const S = api.S, keep = Object.assign({}, S), out = [], ok = (n, c2, d) => out.push({ name: n, ok: !!c2, detail: d == null ? '' : String(d) });
    const tap = (w, i) => { const p = segPt(w, i); pointer(S, 'down', p.x, p.y, { pointerId: 1, isPrimary: true }); pointer(S, 'up', p.x, p.y, { pointerId: 1 }); };
    const sel = (o, l, k) => { tap('obj', OO.findIndex(x => x.k === o)); tap('light', LO.findIndex(x => x.k === l)); tap('kind', KINDS.findIndex(x => x.k === k)); };
    const plain = () => result(S).replace(/<[^>]+>/g, '');
    try {
      Object.assign(S, fresh());
      const oc = OB4.checkObject(); ok('OB4.checkObject 全過', oc.all, oc.pass + '/' + oc.total);
      const TAB = [['red', 'white', 'opaque', '紅'], ['red', 'red', 'opaque', '紅'], ['red', 'green', 'opaque', '黑'], ['red', 'blue', 'opaque', '黑'],
                   ['white', 'blue', 'opaque', '藍'], ['black', 'white', 'opaque', '黑'], ['black', 'red', 'opaque', '黑'], ['black', 'green', 'opaque', '黑'], ['black', 'blue', 'opaque', '黑'],
                   ['red', 'white', 'filter', '紅'], ['red', 'green', 'filter', '黑']];
      TAB.forEach(r => { sel(r[0], r[1], r[2]); const sn = seenOf(S); ok(`點按鈕：${r[0]}／${r[1]}光／${r[2]} → ${r[3]}`, OO[S.obj].k === r[0] && LO[S.light].k === r[1] && KINDS[S.kind].k === r[2] && sn.name.zh === r[3], sn.name.zh); });
      sel('red', 'white', 'opaque'); ok('結果框：白光紅衣 → 看到紅色、吸收綠藍', /眼睛看到：紅色|The eye sees: red/.test(plain()) && /被吸收：綠光、藍光|Absorbed: green, blue/.test(plain()));
      sel('red', 'green', 'filter'); ok('結果框：紅濾片綠光 → 沒有光通過', /沒有光通過|no light gets through/.test(plain()) && /進入眼睛：（沒有）|into the eye: \(none\)/.test(plain()));
      ok('亂點 400 次仍在選項範圍內', UI.fuzz(S, 400, pointer, s => ROWS.every(w => Number.isInteger(s[w]) && s[w] >= 0 && s[w] < NOPT[w])) === 0);
    } catch (e) { ok('例外', false, e && e.message); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null }); try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  } };
})();

/* ==================================================================
   4. vanish｜顏色消失密室（分頁 4，2026-12-17 追加）
   依賴同上，另需 OB4.vanishCard（optics_basic_4_common 的追加段）與動畫檔匯出的 window.OB4Vanish（卡片、畫架、整段光路 scene）、window.OB4Object（瑪爾斯）。
   舊版 optics_5.html 的 quiz_love 只有「切換房間燈光」四個按鈕（白／紅／綠／藍）＋「已找到 n / 2」的密室計數；這裡保留這兩樣，
   另外加一列「愛心顏色」（紅／綠／藍），讓學生自己驗證「哪兩盞燈會讓這顆愛心隱形」（每一種都剛好兩盞）。
   畫布內：燈 → 卡片（愛心、白字）→ 瑪爾斯的眼睛，光拆成 R、G、B 分量箭頭；右上「白光下原本的樣子」小卡；愛心看得見／消失了；密室計數。
           圖的正下方兩列分段按鈕（燈光、愛心），沒有固定值快捷鈕。全部由 OB4.vanishCard 算（理想化模型，畫面右下角註明）。
   結果框：愛心看得見／消失了＋照到卡片、從愛心／白字進入眼睛、被愛心吸收的色光＋一句說明與密室計數。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || !window.OB4 || !OB4.vanishCard || !window.OB4Vanish || !window.OB4Object || typeof W5 === 'undefined') return;
  const { make, T, COL } = M4Lab, UI = OB1UI, VN = OB4Vanish, O = OB4Object, V = OB4.V;
  const labs = window.OB4Labs = window.OB4Labs || {};
  const LO = OB4.LIGHT_OPTS, HO = OB4.VANISH_HEARTS, CHS = OB4.CHS;
  const SG = { light: { x0: 150, y: 438, w: 110, h: 42, col: COL.teal }, heart: { x0: 150, y: 490, w: 110, h: 42, col: COL.yellow } };
  const ROWS = ['light', 'heart'], NOPT = { light: LO.length, heart: HO.length };
  const optsOf = w => w === 'light' ? LO.map(o => T(o.zh + '光', o.en)) : HO.map(o => T(o.zh, o.en));
  const fresh = () => ({ drag: null, hover: null, last: null, light: 0, heart: 0, found: { red: [], green: [], blue: [] } });
  const vcOf = S => OB4.vanishCard(LO[S.light].k, HO[S.heart].k);
  const chList = (arr, none) => { const xs = CHS.filter((c, k) => arr[k]); return xs.length ? xs.map(c => T(c.zh + '光', c.en.toLowerCase())).join(T('、', ', ')) : none; };
  /* 這顆愛心會消失的燈（由 vanishCard 算，應該剛好兩盞） */
  const hideLights = hk => LO.filter(l => !OB4.vanishCard(l.k, hk).visible).map(l => l.k);
  const foundOf = S => (S.found[HO[S.heart].k] || []).filter(k => hideLights(HO[S.heart].k).includes(k));
  function note(S) { const vc = vcOf(S), hk = HO[S.heart].k; if (!vc.visible && !S.found[hk].includes(LO[S.light].k)) S.found[hk].push(LO[S.light].k); }

  /* 幾何 */
  const FLOOR = 385, MF = O.figAt(40, FLOOR, 290), EYE = MF.eye;
  const G = VN.cardGeo(545, 215, 1);
  const GEO = { FLOOR, CEIL: 56, LP: V(280, 100), G, H: V(G.heart.x - G.hs + 10, G.heart.y - 12), TX: V(G.text.x - 62, G.text.y), EYE };
  const IN = { x: 722, y: 62, w: 222, h: 172 };

  function draw(c, S) {
    const vc = vcOf(S), hk = HO[S.heart].k, need = hideLights(hk), got = foundOf(S);
    UI.lab(c, T('換燈光、換愛心顏色，找出讓愛心隱形的燈', 'Change the light: which lamps hide the heart?'), 480, 28, COL.white, 24);
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(20, FLOOR + 2); c.lineTo(940, FLOOR + 2); c.stroke(); c.restore();
    O.drawFig(c, MF, 1);
    VN.scene(c, GEO, 99, 0, LO[S.light].k, hk, { ghost: vc.visible ? 0 : 1, xAt: 0.3 });
    VN.whiteInset(c, 1, IN.x, IN.y, hk, IN.w, IN.h);
    W5.pill(c, vc.visible ? T('愛心：看得見', 'Heart: visible') : T('愛心：消失了', 'Heart: vanished'), IN.x + IN.w / 2, 272, vc.visible ? COL.yellow : COL.coral, 24);
    UI.lab(c, got.length >= need.length ? T('密室解鎖！', 'Unlocked!') : T('隱形燈 ' + got.length + ' / ' + need.length, 'Hiding lights ' + got.length + ' / ' + need.length), IN.x + IN.w / 2, 318, got.length >= need.length ? COL.green : COL.white, 22);
    UI.lab(c, T('理想化模型', 'Idealized model'), 945, 490, COL.dim, 22, 'right');
    ROWS.forEach(w => UI.segs(c, Object.assign({ opts: optsOf(w), idx: S[w], label: w === 'light' ? T('燈光', 'Light') : T('愛心', 'Heart') }, SG[w])));
  }
  function hit(S, x, y) {
    for (const w of ROWS) { if (UI.segHit(Object.assign({ opts: new Array(NOPT[w]) }, SG[w]), x, y) >= 0) return { what: w }; }
    return null;
  }
  function move(S, d, x, y) {
    const i = UI.segHit(Object.assign({ opts: new Array(NOPT[d.what]) }, SG[d.what]), x, y);
    if (i >= 0 && i !== S[d.what]) { S[d.what] = i; note(S); return true; }
    return false;
  }
  const pointer = (S, t, x, y, e) => UI.pointer(S, t, x, y, e, hit, move);

  function result(S) {
    const vc = vcOf(S), h = HO[S.heart], lo = LO[S.light], none = T('（沒有）', '(none)');
    const hc = `style="color:${O.hex(vc.heart.rgb)}"`;
    const l1 = `<span class="lw-big">${T('愛心：', 'Heart: ')}` + (vc.visible
      ? `<b ${hc}>${T('看得見', 'visible')}</b>${T('（' + vc.heart.name.zh + '色）', ' (' + vc.heart.name.en.toLowerCase() + ')')}`
      : `<b class="lw-p">${T('消失了', 'vanished')}</b>${T('（和黑底一樣暗）', ' (as dark as the black card)')}`) + '</span>';
    const l2 = T(`照到卡片：<b class="lw-c">${chList(vc.text.inc, none)}</b>　被愛心吸收：<b class="lw-p">${chList(vc.heart.lost, none)}</b></div><div>進入眼睛：從愛心 <b class="lw-ok">${chList(vc.heart.out, none)}</b>　從白字 <b class="lw-ok">${chList(vc.text.out, none)}</b>`,
                 `Hits the card: <b class="lw-c">${chList(vc.text.inc, none)}</b>　Absorbed by the heart: <b class="lw-p">${chList(vc.heart.lost, none)}</b></div><div>Into the eye: from the heart <b class="lw-ok">${chList(vc.heart.out, none)}</b>　from the text <b class="lw-ok">${chList(vc.text.out, none)}</b>`);
    let l3 = vc.visible
      ? (lo.k === 'white' ? T(`白光裡有${h.zh}光，${h.zh}愛心把它反射進眼睛。`, `White light contains ${h.en.toLowerCase()}, and the ${h.en.toLowerCase()} heart reflects it into the eye.`)
                          : T(`${lo.zh}光就是${h.zh}光，${h.zh}愛心照樣反射；白字也只剩${lo.zh}色，和愛心同色。`, `${lo.en} light is exactly what the ${h.en.toLowerCase()} heart reflects; the white text turns ${lo.en.toLowerCase()} too, the same color as the heart.`))
      : T(`${lo.zh}光裡沒有${h.zh}光，${h.zh}愛心沒有光可反射，和黑底一樣暗：愛心沒有消失，只是沒有光進入眼睛。`, `${lo.en} light has no ${h.en.toLowerCase()} in it, so the ${h.en.toLowerCase()} heart has nothing to reflect and is as dark as the card. It is still there; no light reaches the eye.`);
    const need = hideLights(h.k), got = foundOf(S);
    const l4 = got.length >= need.length
      ? '<b class="lw-ok">' + T(`🔓 密室解鎖！讓${h.zh}愛心隱形的是：${need.map(k => LO.find(l => l.k === k).zh + '光').join('、')}。`, `🔓 Unlocked! The lights that hide the ${h.en.toLowerCase()} heart: ${need.map(k => LO.find(l => l.k === k).en.toLowerCase()).join(' and ')}.`) + '</b>'
      : T(`已找到 ${got.length} / ${need.length} 盞讓${h.zh}愛心隱形的燈。`, `Found ${got.length} / ${need.length} lights that hide the ${h.en.toLowerCase()} heart.`);
    return `<div>${l1}</div><div>${l2}</div><div class="lw-y">${l3}</div><div>${l4}</div>`;
  }

  const api = make({
    key: 'vanish', tab: 'vanish', titleZh: '動手做：密室裡的四盞燈', titleEn: 'Try it: four lamps in the escape room',
    subZh: '點圖下方的按鈕換燈光，找出哪兩盞燈會讓愛心隱形；也可以把愛心換成綠色或藍色再試一次。',
    subEn: 'Tap the buttons under the picture to change the light and find the two lamps that hide the heart. Then try a green or blue heart.',
    tipZh: '想想看：要讓綠色愛心隱形，該開哪兩盞燈？', tipEn: 'Think: which two lamps would hide a green heart?',
    init() { return fresh(); }, touchNone: true, preload: () => O.figLoad(),
    controls: S => [{ kind: 'buttons', items: [{ id: 'reset', zh: '↺ 重設', en: '↺ Reset', on() { Object.assign(S, fresh()); } }] }],
    pointer, step() { return false; }, draw, result,
    snapshot(S) { const vc = vcOf(S); return { light: LO[S.light].k, heart: HO[S.heart].k, visible: vc.visible, seen: vc.heart.name.zh, found: foundOf(S).slice() }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });
  const segPt = (w, i) => ({ x: SG[w].x0 + i * (SG[w].w + 8) + SG[w].w / 2, y: SG[w].y });
  labs.vanish = { S: api.S, vcOf, result, SG, segPt, LO, HO, hideLights, check() {
    const S = api.S, keep = JSON.parse(JSON.stringify(Object.assign({}, S, { drag: null }))), out = [], ok = (n, c2, d) => out.push({ name: n, ok: !!c2, detail: d == null ? '' : String(d) });
    const tap = (w, i) => { const p = segPt(w, i); pointer(S, 'down', p.x, p.y, { pointerId: 1, isPrimary: true }); pointer(S, 'up', p.x, p.y, { pointerId: 1 }); };
    const sel = (h, l) => { tap('heart', HO.findIndex(x => x.k === h)); tap('light', LO.findIndex(x => x.k === l)); };
    const plain = () => result(S).replace(/<[^>]+>/g, '');
    try {
      Object.assign(S, fresh());
      const vc0 = OB4.checkVanish(); ok('OB4.checkVanish 全過', vc0.all, vc0.pass + '/' + vc0.total);
      const TAB = [['red', 'white', true, '紅'], ['red', 'red', true, '紅'], ['red', 'green', false, '黑'], ['red', 'blue', false, '黑'],
                   ['green', 'green', true, '綠'], ['green', 'red', false, '黑'], ['blue', 'blue', true, '藍'], ['blue', 'red', false, '黑']];
      TAB.forEach(r => { sel(r[0], r[1]); const vc = vcOf(S);
        ok(`點按鈕：${r[0]} 愛心／${r[1]} 光 → ${r[2] ? '看得見' : '消失'}`, HO[S.heart].k === r[0] && LO[S.light].k === r[1] && vc.visible === r[2] && vc.heart.name.zh === r[3]
          && (r[2] ? /愛心：看得見|Heart: visible/ : /愛心：消失了|Heart: vanished/).test(plain()), vc.heart.name.zh); });
      Object.assign(S, fresh());
      sel('red', 'white'); ok('結果框：白光紅愛心 → 愛心反射紅光、吸收綠藍', /從愛心 紅光|from the heart red/.test(plain()) && /被愛心吸收：綠光、藍光|Absorbed by the heart: green, blue/.test(plain()));
      sel('red', 'green'); ok('結果框：綠光 → 愛心進入眼睛（沒有）、白字進入眼睛綠光', /從愛心 （沒有）|from the heart \(none\)/.test(plain()) && /從白字 綠光|from the text green/.test(plain()));
      ok('密室計數 1 / 2', foundOf(S).length === 1);
      sel('red', 'blue'); ok('找到綠光、藍光 → 密室解鎖', foundOf(S).length === 2 && /密室解鎖|Unlocked/.test(plain()));
      sel('red', 'red'); ok('之後再換燈，解鎖仍保留', /密室解鎖|Unlocked/.test(plain()));
      ok('亂點 400 次仍在選項範圍內', UI.fuzz(S, 400, pointer, s => ROWS.every(w => Number.isInteger(s[w]) && s[w] >= 0 && s[w] < NOPT[w])) === 0);
    } catch (e) { ok('例外', false, e && e.message); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null }); try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  } };
})();
