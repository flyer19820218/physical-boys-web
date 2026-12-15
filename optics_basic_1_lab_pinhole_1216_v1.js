/* ==================================================================
   optics_basic_1_lab_pinhole_1216_v1.js ｜ 光學一 分頁「針孔」（id=pinhole）下方的動手做
   依賴：W5 → M3 → M4Lab（organics_1_labkit_1127_v1.js）→ OB1UI（optics_basic_1_labui_1216_v1.js）→ 本檔
   註冊：M4Lab.make({ key:'pinhole', tab:'pinhole' }) → 桌台 #lab-pinhole、window.W5Lab.pinhole；測試 window.OB1PinholeLab = { check(), S }
   ------------------------------------------------------------------
   側視圖 960×540，10 px＝1 cm，光軸 y＝CY。物體＝直立箭頭（高 8 cm，上黃下白，同動畫 fig），針孔板、屏幕直立。
   學生可拖：物體、針孔板、屏幕（只沿 x，整數 cm；彼此至少隔 3 cm；屏幕最遠 69 cm）。
   畫布內：「孔的大小」滑桿（孔徑 0.2～5.0 cm，≤0.4 cm 當作小孔＝清楚的像）、「孔數」分段鈕 1／2／3（第 2、3 孔在光軸上下 6 cm）。
   物理與畫法（複製自 optics_basic_1_pinhole_1215_v1.js，不改原檔）：
     m＝像距÷物距；物點 Y 經孔中心 c 到屏幕：y＝CY＋c(1＋m) − mY（上下顛倒、放大 m 倍）
     像高＝物高 × 像距 ÷ 物距；屏幕亮度 lit()＝透過各孔看得到的物體長度 ÷ 物高；
     大孔＝孔裡每一點各成一個倒立像（9 個錯開疊在一起）→ 變亮、變模糊；光錐＝物點到孔上下緣的直線。
   結果框三行：① 物距、像距 → 像高（公式）＋倒立（＋像的個數）② 孔大小／孔數的判斷 ③ 最後拖的東西的關係句。
   顏色：光＝黃、像＝綠、物＝白、說明＝淡灰。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || typeof W5 === 'undefined') return;
  const { make, T, COL } = M4Lab, UI = OB1UI;
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), clamp01 = v => clamp(v, 0, 1), lerp = W5.lerp;
  const seg = (u, a, b) => clamp01((u - a) / (b - a));
  const lineY = (x0, y0, x1, y1, x) => y0 + (y1 - y0) * (x - x0) / (x1 - x0);
  const C_RAY = COL.yellow, C_IMG = COL.green, C_OBJ = COL.white, C_DIM = COL.dim;
  const PTCOL = [COL.yellow, COL.green, COL.white];

  /* ── 版面 ── */
  const PX = 10, X0 = 60, CMAX = 69, GAP = 3, CY = 250, SY0 = 70, SY1 = 430, SCW = 14;
  const OH = 40, OH_CM = 8;                     /* 物高 8 cm（半高 40 px） */
  const HOFF = 60, SHARP = 2, ABIG = 25;        /* 第 2、3 孔離光軸 6 cm；半寬 ≤ 2 px 當小孔；最大半寬 25 px */
  const HY = 446, NAME_Y = 482;
  const SLD = { x0: 190, x1: 400, y: 516, min: 0.2, max: 5.0, step: 0.1 };
  const SEG = { x0: 680, y: 516, w: 78, h: 40 };
  const INIT = { ob: 4, ph: 14, sc: 34, d: 0.4, n: 1 };
  const xOf = cm => X0 + cm * PX;

  /* ═════ 物理（複製自動畫） ═════ */
  const mOf = g => (g.SCX - g.PX) / (g.PX - g.OBX);
  const imgY = (g, Y, cc) => g.CY + cc * (1 + mOf(g)) - mOf(g) * Y;
  const GAIN = 2;
  function lit(g, y) {
    const K = (g.SCX - g.OBX) / (g.SCX - g.PX);
    let v = 0;
    g.holes.forEach(h => {
      if (h.a <= 0.05) return;
      const y0 = y + (g.CY + h.c - h.a - y) * K, y1 = y + (g.CY + h.c + h.a - y) * K;
      const lo = Math.max(Math.min(y0, y1), g.CY - g.OH), hi = Math.min(Math.max(y0, y1), g.CY + g.OH);
      if (hi > lo) v += (hi - lo) / (2 * g.OH);
    });
    return clamp01(v * GAIN);
  }
  const HOLE_C = n => [0, -HOFF, HOFF].slice(0, n);
  const geo = S => ({ OBX: xOf(S.ob), PX: xOf(S.ph), SCX: xOf(S.sc), CY, OH,
    holes: HOLE_C(S.n).map(cc => ({ cy: CY, c: cc, a: Math.max(0.5, S.d * PX / 2) })) });
  function meas(S) {
    const p = S.ph - S.ob, q = S.sc - S.ph, g = geo(S);
    const top = imgY(g, -OH, 0), bot = imgY(g, OH, 0);
    return { p, q, m: q / p, h: OH_CM * q / p, inverted: top > bot, n: S.n, sharp: S.d * PX / 2 <= SHARP,
      over: Math.max(...g.holes.map(h => Math.max(Math.abs(imgY(g, -OH, h.c) - CY), Math.abs(imgY(g, OH, h.c) - CY)) + h.a * (1 + mOf(g)))) > (SY1 - SY0) / 2 };
  }
  const f1 = v => (Math.round(v * 10) / 10).toFixed(1);

  /* ═════ 畫法（複製自動畫：fig、dot、plate、screen、image、ray、cone） ═════ */
  function fig(c, x, cy, h, k, a) {
    if (a <= 0.02 || Math.abs(k) < 0.01) return;
    const ak = Math.abs(k), sx = Math.max(0.6, Math.min(1, ak)), hh = 0.42 * h * Math.min(1, 1 / ak) * Math.max(1, ak / 1.6), hw = 0.32 * h, sw = Math.max(4, 0.09 * h);
    c.save(); c.globalAlpha *= a; c.translate(x, cy); c.scale(sx, k);
    c.fillStyle = COL.white;
    c.fillRect(-sw, -h + hh - 1, 2 * sw, 2 * h - hh + 1);
    c.fillRect(-0.2 * h, h - 0.07 * h, 0.4 * h, 0.07 * h);
    c.beginPath(); c.moveTo(0, -h); c.lineTo(hw, -h + hh); c.lineTo(-hw, -h + hh); c.closePath();
    c.fillStyle = COL.yellow; c.fill();
    c.restore();
  }
  function dot(c, x, y, col, r) {
    c.save(); c.beginPath(); c.arc(x, y, r || 6, 0, TAU); c.fillStyle = col; c.fill();
    c.lineWidth = 2; c.strokeStyle = 'rgba(13,32,26,0.85)'; c.stroke(); c.restore();
  }
  function plate(c, x, y0, y1, holes) {
    const hs = holes.filter(h => h.a > 0.3).slice().sort((p, q) => p.c - q.c);
    const segs = []; let top = y0;
    hs.forEach(h => { segs.push([top, h.cy + h.c - h.a]); top = h.cy + h.c + h.a; });
    segs.push([top, y1]);
    segs.forEach(s => {
      if (s[1] - s[0] < 1) return;
      c.save(); W5.rr(c, x - 5, s[0], 10, s[1] - s[0], 3); c.fillStyle = '#8ea39a'; c.fill();
      c.lineWidth = 2; c.strokeStyle = '#f6f3ea'; c.stroke(); c.restore();
    });
  }
  function screen(c, g) {
    c.save();
    for (let y = SY0; y < SY1; y += 2) { c.fillStyle = W5.mix('#22332d', '#fff2b8', lit(g, y + 1)); c.fillRect(g.SCX, y, SCW, 2); }
    W5.rr(c, g.SCX, SY0, SCW, SY1 - SY0, 3); c.lineWidth = 2; c.strokeStyle = 'rgba(246,243,234,0.6)'; c.stroke();
    c.restore();
  }
  function image(c, g, hole, x) {
    const m = mOf(g), big = hole.a > SHARP + 0.05;
    const N = big ? 9 : 1, B = big ? 1 + 1.6 * seg(hole.a, SHARP, ABIG) : 1;
    W5.glow(c, x, g.CY + hole.c * (1 + m), g.OH * m * 1.5 + hole.a, COL.yellow, 0.16 * B);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < N; i++) {
      const d = N === 1 ? 0 : lerp(-hole.a, hole.a, i / (N - 1));
      fig(c, x, g.CY + (hole.c + d) * (1 + m), g.OH, -m, Math.min(1, B / N));
    }
    c.restore();
  }
  function ray(c, x0, y0, x1, y1, col, a, lw, arrowAt) {
    const len = Math.hypot(x1 - x0, y1 - y0); if (len < 1) return;
    c.save(); c.globalAlpha *= a; c.strokeStyle = col; c.fillStyle = col; c.lineWidth = lw || 2.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke();
    if (arrowAt && len > arrowAt + 12) {
      const ux = (x1 - x0) / len, uy = (y1 - y0) / len, hx = x0 + ux * arrowAt, hy = y0 + uy * arrowAt, s = 9;
      c.beginPath(); c.moveTo(hx + ux * s, hy + uy * s);
      c.lineTo(hx - ux * s * 0.6 - uy * s * 0.7, hy - uy * s * 0.6 + ux * s * 0.7);
      c.lineTo(hx - ux * s * 0.6 + uy * s * 0.7, hy - uy * s * 0.6 - ux * s * 0.7);
      c.closePath(); c.fill();
    }
    c.restore();
  }
  function cone(c, g, Y, hole) {
    const x0 = g.OBX, y0 = g.CY + Y, yt = g.CY + hole.c - hole.a, yb = g.CY + hole.c + hole.a;
    const et = lineY(x0, y0, g.PX, yt, g.SCX), eb = lineY(x0, y0, g.PX, yb, g.SCX);
    c.save(); c.beginPath(); c.moveTo(x0, y0); c.lineTo(g.PX, yt); c.lineTo(g.SCX, et); c.lineTo(g.SCX, eb); c.lineTo(g.PX, yb); c.closePath();
    c.fillStyle = W5.rgba(C_RAY, 0.12); c.fill(); c.restore();
    ray(c, x0, y0, g.SCX, et, C_RAY, 0.8, 1.8); ray(c, x0, y0, g.SCX, eb, C_RAY, 0.8, 1.8);
  }
  function brace(c, x, y0, y1, col) {
    y0 = Math.max(y0, SY0); y1 = Math.min(y1, SY1); if (y1 - y0 < 4) return;
    c.save(); c.strokeStyle = col; c.lineWidth = 3; c.lineJoin = 'round';
    c.beginPath(); c.moveTo(x - 7, y0 + 2); c.lineTo(x, y0 + 2); c.lineTo(x, y1 - 2); c.lineTo(x - 7, y1 - 2); c.stroke(); c.restore();
  }

  const sld = S => Object.assign({}, SLD, { v: S.d, col: C_RAY, on: S.drag && S.drag.what === 'd', ticks: [1, 2, 3, 4, 5],
    label: T('孔的大小', 'Hole size'), val: T('孔徑 ', 'width ') + S.d.toFixed(1) + ' cm' });
  const sgd = S => Object.assign({}, SEG, { idx: S.n - 1, col: C_RAY, label: T('孔數', 'Holes'), opts: [T('1 個', '1'), T('2 個', '2'), T('3 個', '3')] });

  function draw(c, S) {
    const g = geo(S), M = meas(S), m = mOf(g);
    W5.glow(c, g.OBX, CY, OH * 1.5, COL.yellow, 0.12);
    c.save(); c.beginPath(); c.rect(0, SY0 - 4, 960, SY1 - SY0 + 8); c.clip();
    g.holes.forEach(h => [-OH, OH].forEach((Y, i) => {
      if (h.a <= SHARP) ray(c, g.OBX, CY + Y, g.SCX, imgY(g, Y, h.c), C_RAY, 0.85, 2.4, (g.PX - g.OBX) * 0.5);
      else cone(c, g, Y, h);
    }));
    c.restore();
    plate(c, g.PX, SY0, SY1, g.holes);
    screen(c, g);
    c.save(); c.beginPath(); c.rect(g.SCX - 60, SY0, 120, SY1 - SY0); c.clip();
    g.holes.forEach(h => image(c, g, h, g.SCX - 9));
    c.restore();
    fig(c, g.OBX, CY, OH, 1, 1);
    [-OH, OH].forEach((Y, i) => dot(c, g.OBX, CY + Y, PTCOL[i * 2]));
    UI.lab(c, '8 cm', g.OBX, CY - OH - 22, C_OBJ, 22, 'center', true);
    /* 距離 */
    UI.dim(c, g.OBX, g.PX, 22, C_OBJ, T('物距 ', 'Object dist. ') + M.p + ' cm');
    UI.dim(c, g.PX, g.SCX, 56, C_IMG, T('像距 ', 'Image dist. ') + M.q + ' cm');
    /* 屏幕右側：像高 */
    const BRX = g.SCX + SCW + 10, COLX = BRX + 14, yt = imgY(g, OH, 0), yb = imgY(g, -OH, 0);
    brace(c, BRX, yt, yb, C_IMG);
    UI.lab(c, T('像高', 'Image'), COLX, CY - 34, C_IMG, 24, 'left');
    UI.lab(c, f1(M.h) + ' cm', COLX, CY - 2, C_IMG, 22, 'left', true);
    UI.lab(c, T('倒立', 'Inverted'), COLX, CY + 30, C_IMG, 22, 'left');
    if (M.over) UI.lab(c, T('超出屏幕', 'Off screen'), COLX, CY + 62, COL.coral, 22, 'left');
    if (S.n > 1) UI.lab(c, T(S.n + ' 個像', S.n + ' images'), COLX, CY + (M.over ? 94 : 62), COL.yellow, 22, 'left');
    /* 把手 */
    const hx = [g.OBX, g.PX, g.SCX + SCW / 2], keys = ['ob', 'ph', 'sc'], cols = [C_OBJ, '#c9d6d0', C_IMG];
    const nm = [T('物體', 'Object'), T('針孔', 'Pinhole'), T('屏幕', 'Screen')];
    const nx = hx.slice(), nw = nm.map(s => W5.tw(c, s, 22));
    for (let pass = 0; pass < 3; pass++) for (let i = 0; i < 2; i++) {
      const need = (nw[i] + nw[i + 1]) / 2 + 12;
      if (nx[i + 1] - nx[i] < need) { const mm = (nx[i] + nx[i + 1]) / 2; nx[i] = mm - need / 2; nx[i + 1] = mm + need / 2; }
    }
    keys.forEach((k, i) => {
      c.save(); c.setLineDash([4, 6]); c.strokeStyle = 'rgba(246,243,234,0.45)'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(hx[i], i === 0 ? CY + OH + 4 : SY1 + 2); c.lineTo(hx[i], HY - 15); c.stroke(); c.restore();
      const l = i === 0 || hx[i] - hx[i - 1] > 64, r = i === 2 || hx[i + 1] - hx[i] > 64;
      UI.handle(c, hx[i], HY, cols[i], null, null, S.drag && S.drag.what === k, S.hover === k, (l ? 'l' : '') + (r ? 'r' : ''));
      UI.lab(c, nm[i], Math.max(nx[i], 30), NAME_Y, cols[i], 22);
    });
    UI.slider(c, sld(S));
    UI.segs(c, sgd(S));
  }

  /* ═════ 指標 ═════ */
  function place(S, what, cm) {
    cm = Math.round(cm);
    if (what === 'ob') S.ob = clamp(cm, 0, S.ph - GAP);
    else if (what === 'ph') S.ph = clamp(cm, S.ob + GAP, S.sc - GAP);
    else if (what === 'sc') S.sc = clamp(cm, S.ph + GAP, CMAX);
  }
  function hit(S, x, y) {
    if (UI.sliderHit(SLD, x, y)) return { what: 'd' };
    const si = UI.segHit(sgd(S), x, y); if (si >= 0) return { what: 'n', idx: si };
    const g = geo(S), hx = { ob: g.OBX, ph: g.PX, sc: g.SCX + SCW / 2 };
    let best = null, bd = 1e9;
    Object.keys(hx).forEach(k => { const d = Math.hypot(x - hx[k], y - HY); if (d <= UI.HIT && d < bd) { bd = d; best = k; } });
    if (!best) {
      const body = { ob: Math.abs(x - g.OBX) <= 30 && Math.abs(y - CY) <= OH + 24, ph: Math.abs(x - g.PX) <= 24 && y >= SY0 && y <= SY1, sc: x >= g.SCX - 22 && x <= g.SCX + SCW + 22 && y >= SY0 && y <= SY1 };
      Object.keys(body).forEach(k => { if (body[k] && Math.abs(x - hx[k]) < bd) { bd = Math.abs(x - hx[k]); best = k; } });
    }
    return best ? { what: best, off: x - hx[best] } : null;
  }
  function move(S, d, x) {
    const before = [S.ob, S.ph, S.sc, S.d, S.n].join();
    if (d.what === 'd') S.d = UI.sliderV(SLD, x);
    else if (d.what === 'n') { const i = UI.segHit(sgd(S), x, SEG.y); if (i >= 0) S.n = i + 1; }
    else place(S, d.what, (x - d.off - (d.what === 'sc' ? SCW / 2 : 0) - X0) / PX);
    return [S.ob, S.ph, S.sc, S.d, S.n].join() !== before;
  }
  const pointer = (S, type, x, y, e) => UI.pointer(S, type, x, y, e, hit, move);

  function result(S) {
    const M = meas(S);
    const l1 = T(`物距 <b>${M.p} cm</b>、像距 <b>${M.q} cm</b> → 像高 <b class="lw-ok">${f1(M.h)} cm</b>（＝物高 8 cm × ${M.q} ÷ ${M.p}），<b class="lw-ok">倒立</b>`,
      `Object <b>${M.p} cm</b>, image <b>${M.q} cm</b> from the hole → image <b class="lw-ok">${f1(M.h)} cm</b> (= 8 cm × ${M.q} ÷ ${M.p}), <b class="lw-ok">inverted</b>`)
      + (M.n > 1 ? T(`，共 ${M.n} 個像`, `, ${M.n} images`) : '') + (M.over ? '<span class="lw-p">' + T('（超出屏幕）', ' (off screen)') + '</span>' : '');
    const a2 = M.sharp ? T('小孔：像清楚，上下左右都顛倒。', 'Tiny hole: sharp image, flipped up–down and left–right.')
      : T('<span class="lw-y">孔太大 → 像變亮但模糊</span>（孔徑 ' + S.d.toFixed(1) + ' cm）。', '<span class="lw-y">Hole too big → brighter but blurry</span> (width ' + S.d.toFixed(1) + ' cm).');
    const b2 = M.n > 1 ? T(' <span class="lw-y">孔太多 → 出現 ' + M.n + ' 個像</span>。', ' <span class="lw-y">More holes → ' + M.n + ' images</span>.') : '';
    const chg = (from, to) => from == null || Math.abs(from - to) < 0.05 ? '' : T(`（剛才：像高 ${f1(from)} → ${f1(to)} cm）`, ` (image ${f1(from)} → ${f1(to)} cm)`);
    let l3;
    if (S.last === 'sc') l3 = T('屏幕離針孔越遠，像越大', 'Screen farther from the hole → bigger image') + chg(S.from, M.h);
    else if (S.last === 'ob') l3 = T('物體離針孔越近，像越大', 'Object closer to the hole → bigger image') + chg(S.from, M.h);
    else if (S.last === 'ph') l3 = T('針孔靠近物體，像變大；靠近屏幕，像變小', 'Hole nearer the object → bigger; nearer the screen → smaller') + chg(S.from, M.h);
    else if (S.last === 'd') l3 = T('孔越大，像越亮、越模糊；像的大小不變', 'Bigger hole → brighter, blurrier; same image size');
    else if (S.last === 'n') l3 = T('一個孔成一個像：孔越多，像越多', 'One hole, one image: more holes, more images');
    else l3 = '<span class="lw-y">' + T('拖拖看：物體、針孔、屏幕，再調孔的大小和孔數', 'Try dragging the object, pinhole and screen, then change the hole size and number') + '</span>';
    return `<div>${l1}</div><div>${a2}${b2}</div><div>${l3}</div>`;
  }

  const fresh = () => Object.assign({ drag: null, hover: null, last: null, from: null }, INIT);
  const api = make({
    key: 'pinhole', tab: 'pinhole',
    titleZh: '動手做：移動物體、針孔、屏幕', titleEn: 'Try it: move the object, pinhole and screen',
    subZh: '拖三樣東西（或下面的圓環把手），再調圖下方的「孔的大小」和「孔數」，看像的大小、清楚程度和個數怎麼變。',
    subEn: 'Drag the three items (or the ring handles), then change "Hole size" and "Holes" under the picture. Watch the image\'s size, sharpness and number.',
    tipZh: '想想看：怎麼做，像會又大又清楚？', tipEn: 'Think: how can you get an image that is both big and sharp?',
    init() { const S = fresh(); S.onStart = (S2, w) => { S2.from = meas(S2).h; }; return S; }, touchNone: true,
    controls(S) { return [{ kind: 'buttons', items: [{ id: 'reset', zh: '↺ 重設', en: '↺ Reset', on() { Object.assign(S, fresh()); } }] }]; },
    pointer, step() { return false; }, draw, result,
    snapshot(S) { const M = meas(S); return { ob: S.ob, ph: S.ph, sc: S.sc, d: S.d, n: S.n, h: +M.h.toFixed(2), last: S.last }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });

  function check() {
    const S = api.S, keep = Object.assign({}, S), out = [];
    const ok = (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });
    const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
    try {
      Object.assign(S, INIT, { last: null });
      ok('物距 10、像距 20 → 像高 16 cm', near(meas(S).h, 16), meas(S).h);
      const g = geo(S), m = mOf(g);
      ok('畫出來的像高（px）＝公式', near(imgY(g, OH, 0) - imgY(g, -OH, 0), -2 * OH * m, 1e-9) && near(Math.abs(imgY(g, OH, 0) - imgY(g, -OH, 0)) / PX, meas(S).h, 1e-9));
      ok('光線真的經過孔中心', [0, -HOFF, HOFF].every(cc => near(lineY(g.OBX, CY - OH, g.SCX, imgY(g, -OH, cc), g.PX), CY + cc, 1e-9)));
      ok('倒立：物體頂端到屏幕下方', imgY(g, -OH, 0) > CY && imgY(g, OH, 0) < CY && meas(S).inverted);
      const P = (ob, ph, sc) => { Object.assign(S, { ob, ph, sc }); return meas(S).h; };
      ok('屏幕離針孔越遠，像越大', P(4, 14, 40) > P(4, 14, 30));
      ok('物體離針孔越近，像越大', P(9, 14, 34) > P(4, 14, 34));
      ok('針孔靠近物體，像變大', P(4, 10, 34) > P(4, 18, 34));
      Object.assign(S, INIT); const h0 = meas(S).h; S.d = 4; ok('孔變大：像高不變、變模糊', near(meas(S).h, h0) && !meas(S).sharp);
      const g2 = geo(S); ok('孔變大：屏幕中心更亮', lit(g2, CY) >= lit(geo(Object.assign({}, S, { d: 0.4 })), CY));
      S.d = 0.4; [1, 2, 3].forEach(n => { S.n = n; const gg = geo(S); ok(n + ' 個孔 → ' + n + ' 個像中心', new Set(gg.holes.map(h => imgY(gg, 0, h.c).toFixed(3))).size === n); });
      Object.assign(S, INIT);
      place(S, 'ph', 999); ok('針孔拖不過屏幕', S.ph === S.sc - GAP); place(S, 'ph', -9); ok('針孔拖不過物體', S.ph === S.ob + GAP);
      place(S, 'ob', -50); ok('物體夾在左邊界', S.ob === 0); place(S, 'sc', 999); ok('屏幕夾在右邊界', S.sc === CMAX);
      Object.assign(S, INIT, { last: null });
      const t = result(S).replace(/<[^>]+>/g, '');
      ok('結果框：16.0 cm 與公式', /16\.0 cm/.test(t) && /8 cm × 20 ÷ 10/.test(t), t);
      S.n = 3; S.d = 3; const t2 = result(S).replace(/<[^>]+>/g, '');
      ok('結果框：孔大、3 個像', /(模糊|blurry)/.test(t2) && /3/.test(t2), t2);
      Object.assign(S, INIT);
      ok('亂拖 400 次仍守住限制', UI.fuzz(S, 400, pointer, s => s.ob >= 0 && s.ph - s.ob >= GAP && s.sc - s.ph >= GAP && s.sc <= CMAX && s.d >= 0.2 && s.d <= 5 && s.n >= 1 && s.n <= 3) === 0);
    } catch (e) { ok('例外', false, e && e.message); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null });
    try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  }
  window.OB1PinholeLab = { check, S: api.S, meas: () => meas(api.S) };
})();
