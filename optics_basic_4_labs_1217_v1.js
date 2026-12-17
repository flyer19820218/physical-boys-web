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
