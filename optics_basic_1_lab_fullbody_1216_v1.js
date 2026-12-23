/* ==================================================================
   optics_basic_1_lab_fullbody_1216_v1.js ｜ 光學一 分頁「全身鏡」（id=fullbody）下方的動手做
   依賴：W5 → M3 → M4Lab（organics_1_labkit）→ OB1UI（optics_basic_1_labui_1216_v1.js）→ 本檔
   註冊：M4Lab.make({ key:'fullbody', tab:'fullbody' }) → 桌台 #lab-fullbody；測試 window.OB1FullbodyLab = { check(), S }
   ------------------------------------------------------------------
   側視圖 960×540，1.8 px＝1 cm。牆上平面鏡在 x＝MX（反光面朝左）；瑪爾斯（同全身鏡動畫的圖與畫法：
     assets/characters/march/full_right_web_1216_v1.png，眼睛對齊站位鉛直線，頭頂高度虛線）。
   學生可拖：鏡子上緣、下緣（各一個把手，整數 cm，鏡長 ≥ 10 cm）；瑪爾斯站位（離鏡 50～200 cm，拖人或頭上的把手）；
     畫布內「身高」滑桿 140～180 cm（瑪爾斯等比縮放，眼高＝身高 × 142 ÷ 160）。
   物理（同 optics_basic_1_fullbody_1215_v1.js 的 rig：鏡面對稱點、眼睛—像連線交鏡面＝反射點、r＝d − 2(d·n)n 驗算）：
     頭頂的反射點高＝(身高＋眼高)/2、腳底的反射點高＝眼高/2 → 最短鏡長＝身高/2，與站多遠無關。
     看得到的身體範圍＝[2·下緣 − 眼高, 2·上緣 − 眼高]（交 [0, 身高]）。反射點落在鏡子外 → 那條光線畫成淡灰虛線、標「看不到」。
   顏色：入射光黃、反射光珊瑚、看得到＝綠、看不到＝淡灰、重點數字黃、眼睛青。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || typeof W5 === 'undefined' || !window.M3) return;
  const { make, T, COL } = M4Lab, UI = OB1UI;
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const C_IN = COL.yellow, C_OUT = COL.coral, C_IMG = COL.green, C_DIM = COL.dim, C_EYE = COL.teal, C_KEY = COL.yellow;

  /* ── 版面 ── */
  const K = 1.8, FLOOR = 430, MX = 560, WALL_TOP = 60, EYE_R = 142 / 160;
  const DMIN = 50, DMAX = 200, MMAX = 200, MLEN = 10;
  const SLD = { x0: 200, x1: 450, y: 516, min: 140, max: 180, step: 1 };
  const INIT = { H: 160, d: 100, mb: 90, mt: 140 };
  const hY = h => FLOOR - h * K;

  /* ═════ 幾何（同動畫 rig，身高、眼高改成參數） ═════ */
  const V = (x, y) => ({ x, y });
  const add = (a, b) => V(a.x + b.x, a.y + b.y), sub = (a, b) => V(a.x - b.x, a.y - b.y), mul = (a, k) => V(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const reflect = (d, n) => sub(d, mul(n, 2 * dot(d, n)));
  const N_M = V(-1, 0), mirrorPt = (p, mx) => V(2 * mx - p.x, p.y);
  function rig(xb, H, HE) {
    const E = V(xb, hY(HE));
    const ray = S => {
      const Si = mirrorPt(S, MX), t = (MX - E.x) / (Si.x - E.x);
      const M = V(MX, E.y + t * (Si.y - E.y));
      const d = unit(sub(M, S)), r = reflect(d, N_M);
      const s = (E.x - M.x) / r.x, hit = add(M, mul(r, s));
      return { S, M, d, r, hit, err: len(sub(hit, E)), hCm: (FLOOR - M.y) / K };
    };
    return { xb, E, top: ray(V(xb, hY(H))), bot: ray(V(xb, FLOOR)) };
  }
  function geo(S) {
    const HE = S.H * EYE_R, xb = MX - S.d * K, g = rig(xb, S.H, HE);
    const needT = (S.H + HE) / 2, needB = HE / 2;
    const v0 = Math.max(0, 2 * S.mb - HE), v1 = Math.min(S.H, 2 * S.mt - HE);
    return Object.assign(g, { HE, needT, needB, need: needT - needB, v0, v1, len: S.mt - S.mb,
      seeTop: S.mt >= needT - 1e-9, seeBot: S.mb <= needB + 1e-9 });
  }
  const r1 = v => String(Math.round(v * 10) / 10);

  /* ═════ 瑪爾斯（同全身鏡動畫的畫法） ═════ */
  const FIG = { src: 'assets/characters/march/full_right_web_1216_v1.png', w: 138, h: 700, eyeX: 106.0, crownX: 66 };
  const FIG_IMG = new Image(); FIG_IMG.src = FIG.src;
  let api = null;
  FIG_IMG.onload = () => { try { api && api.request(); } catch (_) {} };
  const TINT = {};
  function tinted(key, col, k) {
    if (TINT[key]) return TINT[key];
    if (!FIG_IMG.complete || !FIG_IMG.naturalWidth) return null;
    const cv = document.createElement('canvas'); cv.width = FIG.w; cv.height = FIG.h;
    const x = cv.getContext('2d'); x.drawImage(FIG_IMG, 0, 0, FIG.w, FIG.h);
    x.globalCompositeOperation = 'source-atop'; x.fillStyle = W5.rgba(col, k); x.fillRect(0, 0, FIG.w, FIG.h);
    return (TINT[key] = cv);
  }
  function person(c, x, H, HE, v0, v1) {
    const FK = H * K / FIG.h, w = FIG.w * FK, h = FIG.h * FK, top = FLOOR - h;
    const im = FIG_IMG.complete && FIG_IMG.naturalWidth ? FIG_IMG : null; if (!im) return;
    c.drawImage(im, x - FIG.eyeX * FK, top, w, h);
    /* 看不到的部分：疊一層淡灰 */
    const dim = tinted('dim', '#0d201a', 0.62);
    [[v1, H + 2], [-2, v0]].forEach(r => {
      if (r[1] - r[0] < 0.2) return;
      c.save(); c.beginPath(); c.rect(x - 80, hY(r[1]), 160, hY(r[0]) - hY(r[1])); c.clip();
      if (dim) c.drawImage(dim, x - FIG.eyeX * FK, top, w, h); c.restore();
    });
    W5.glow(c, x, hY(HE), 18, C_EYE, 0.5);
    c.save(); c.beginPath(); c.arc(x, hY(HE), 3, 0, TAU); c.fillStyle = C_EYE; c.fill(); c.restore();
    /* 頭頂高度虛線（頭髮最高點 → 光線起點） */
    c.save(); c.setLineDash([4, 4]); c.strokeStyle = COL.white; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x - (FIG.eyeX - FIG.crownX) * FK - 10, hY(H)); c.lineTo(x + 6, hY(H)); c.stroke(); c.restore();
  }

  /* ═════ 其他畫法（同動畫：wall、mirror、光線） ═════ */
  function wall(c) {
    c.save(); c.fillStyle = 'rgba(163,184,176,0.07)'; c.fillRect(MX, WALL_TOP, 30, FLOOR - WALL_TOP);
    c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.beginPath(); c.moveTo(MX + 30, WALL_TOP); c.lineTo(MX + 30, FLOOR); c.stroke(); c.restore();
    c.save(); c.fillStyle = 'rgba(163,184,176,0.10)'; c.fillRect(30, FLOOR, MX + 30 - 30, 12);
    c.strokeStyle = C_DIM; c.lineWidth = 3; c.beginPath(); c.moveTo(30, FLOOR); c.lineTo(MX + 30, FLOOR); c.stroke(); c.restore();
  }
  function mirror(c, y0, y1) {
    c.save();
    c.fillStyle = 'rgba(160,205,215,0.30)'; c.fillRect(MX, y0, 9, y1 - y0);
    c.fillStyle = '#5d7068'; c.fillRect(MX + 9, y0, 4, y1 - y0);
    c.beginPath(); c.rect(MX + 13, y0, 16, y1 - y0); c.clip();
    c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath();
    for (let y = y0 - 16; y <= y1 + 16; y += 13) { c.moveTo(MX + 13, y); c.lineTo(MX + 29, y + 16); }
    c.stroke(); c.restore();
    c.save(); c.strokeStyle = '#eaf6f8'; c.lineWidth = 4; c.lineCap = 'round'; c.shadowColor = 'rgba(234,246,248,0.6)'; c.shadowBlur = 8;
    c.beginPath(); c.moveTo(MX, y0); c.lineTo(MX, y1); c.stroke(); c.restore();
  }
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  function ray(c, p0, p1, col, ok) {
    const v = sub(p1, p0), L0 = len(v); if (L0 < 1) return;
    c.save(); c.strokeStyle = ok ? col : 'rgba(163,184,176,0.55)'; c.lineWidth = ok ? 3.2 : 2; c.lineCap = 'round';
    if (!ok) c.setLineDash([5, 7]);
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); c.setLineDash([]);
    if (ok && L0 > 40) head(c, add(p0, mul(v, 0.5)), mul(v, 1 / L0), col, 10);
    c.restore();
  }
  const sld = S => Object.assign({}, SLD, { v: S.H, col: C_KEY, on: S.drag && S.drag.what === 'H', ticks: [140, 160, 180],
    label: T('身高', 'Height'), val: S.H + ' cm' + T('（眼高 ' + r1(S.H * EYE_R) + '）', ' (eye ' + r1(S.H * EYE_R) + ')') });

  function draw(c, S) {
    const g = geo(S), yT = hY(S.mt), yB = hY(S.mb);
    wall(c);
    /* 需要的鏡子範圍（黃色虛線，鏡面左邊） */
    c.save(); c.setLineDash([6, 5]); c.strokeStyle = W5.rgba(C_KEY, 0.8); c.lineWidth = 3;
    c.beginPath(); c.moveTo(MX - 10, hY(g.needT)); c.lineTo(MX - 10, hY(g.needB)); c.stroke(); c.restore();
    mirror(c, yT, yB);
    [[g.top, g.seeTop], [g.bot, g.seeBot]].forEach(q => { ray(c, q[0].S, q[0].M, C_IN, q[1]); ray(c, q[0].M, q[0].hit, C_OUT, q[1]); });
    [[g.top.M, g.seeTop], [g.bot.M, g.seeBot]].forEach(q => {
      c.save(); c.beginPath(); c.arc(q[0].x, q[0].y, 6, 0, TAU); c.fillStyle = q[1] ? COL.white : 'rgba(163,184,176,0.5)'; c.fill(); c.restore();
      if (!q[1]) UI.lab(c, '✕', q[0].x - 22, q[0].y, C_OUT, 24);
    });
    person(c, g.xb, S.H, g.HE, g.v0, g.v1);
    /* 看得到的範圍條（人左邊） */
    const bx = g.xb - 50;
    c.save(); c.lineCap = 'butt'; c.lineWidth = 8;
    c.strokeStyle = 'rgba(163,184,176,0.45)'; c.beginPath(); c.moveTo(bx, hY(S.H)); c.lineTo(bx, FLOOR); c.stroke();
    if (g.v1 > g.v0) { c.strokeStyle = C_IMG; c.beginPath(); c.moveTo(bx, hY(g.v1)); c.lineTo(bx, hY(g.v0)); c.stroke(); }
    c.restore();
    if (!g.seeTop) UI.lab(c, T('看不到頭頂', 'Head unseen'), bx - 12, (hY(S.H) + hY(Math.max(g.v1, g.v0))) / 2 + 0, C_DIM, 22, 'right');
    if (!g.seeBot) UI.lab(c, T('看不到腳底', 'Feet unseen'), bx - 12, (FLOOR + hY(Math.min(g.v0, S.H))) / 2, C_DIM, 22, 'right');
    if (g.seeTop && g.seeBot) UI.lab(c, T('看得到全身', 'Whole body'), bx - 12, hY(S.H / 2), C_IMG, 22, 'right');
    /* 鏡子上下緣把手與數字 */
    const td = S.drag && S.drag.what === 'mt', bd = S.drag && S.drag.what === 'mb';
    UI.handle(c, MX + 54, yT, '#c9d6d0', null, null, td, S.hover === 'mt', 'ud');
    UI.handle(c, MX + 54, yB, '#c9d6d0', null, null, bd, S.hover === 'mb', 'ud');
    UI.lab(c, T('上緣 ', 'Top ') + S.mt + ' cm', MX + 84, yT, g.seeTop ? COL.white : C_OUT, 22, 'left');
    UI.lab(c, T('下緣 ', 'Bottom ') + S.mb + ' cm', MX + 84, yB, g.seeBot ? COL.white : C_OUT, 22, 'left');
    if (yB - yT > 70) UI.lab(c, T('鏡長 ', 'Mirror ') + g.len + ' cm', MX + 84, (yT + yB) / 2, C_KEY, 22, 'left');
    UI.lab(c, T('需要 ', 'Need ') + r1(g.needB) + '～' + r1(g.needT) + ' cm', MX + 40, FLOOR + 26, C_KEY, 22, 'left');
    /* 站位 */
    UI.dim(c, g.xb, MX, 470, COL.white, T('離鏡子 ', 'From mirror ') + S.d + ' cm');
    const hy = Math.max(30, hY(S.H) - 34);
    UI.handle(c, g.xb, hy, COL.white, null, null, S.drag && S.drag.what === 'd', S.hover === 'd', 'lr');
    if (g.xb + 140 < MX) UI.lab(c, T('前後站', 'Step'), g.xb + 46, hy, COL.white, 22, 'left'); else UI.lab(c, T('前後站', 'Step'), g.xb - 46, hy, COL.white, 22, 'right');
    UI.slider(c, sld(S));
  }

  /* ═════ 指標 ═════ */
  const setD = (S, d) => { S.d = Math.round(clamp(d, DMIN, DMAX)); };
  const setMt = (S, h) => { S.mt = Math.round(clamp(h, S.mb + MLEN, MMAX)); };
  const setMb = (S, h) => { S.mb = Math.round(clamp(h, 0, S.mt - MLEN)); };
  function hit(S, x, y) {
    if (UI.sliderHit(SLD, x, y)) return { what: 'H' };
    const g = geo(S), P = V(x, y), hy = Math.max(30, hY(S.H) - 34);
    const H = [['mt', V(MX + 54, hY(S.mt))], ['mb', V(MX + 54, hY(S.mb))], ['d', V(g.xb, hy)]]
      .map(q => [q[0], len(sub(P, q[1]))]).filter(q => q[1] <= UI.HIT).sort((a, b) => a[1] - b[1]);
    if (H.length) return { what: H[0][0], off: H[0][0] === 'd' ? x - g.xb : y - hY(H[0][0] === 'mt' ? S.mt : S.mb) };
    if (x >= MX - 16 && x <= MX + 34) {
      if (Math.abs(y - hY(S.mt)) <= 24) return { what: 'mt', off: y - hY(S.mt) };
      if (Math.abs(y - hY(S.mb)) <= 24) return { what: 'mb', off: y - hY(S.mb) };
    }
    if (Math.abs(x - g.xb) <= 36 && y >= hY(S.H) - 6 && y <= FLOOR + 6) return { what: 'd', off: x - g.xb };
    return null;
  }
  function move(S, d, x, y) {
    const before = [S.H, S.d, S.mt, S.mb].join();
    if (d.what === 'H') S.H = UI.sliderV(SLD, x);
    else if (d.what === 'd') setD(S, (MX - (x - d.off)) / K);
    else if (d.what === 'mt') setMt(S, (FLOOR - (y - d.off)) / K);
    else if (d.what === 'mb') setMb(S, (FLOOR - (y - d.off)) / K);
    return [S.H, S.d, S.mt, S.mb].join() !== before;
  }
  const pointer = (S, type, x, y, e) => UI.pointer(S, type, x, y, e, hit, move);

  function result(S) {
    const g = geo(S), half = r1(S.H / 2);
    let l1;
    if (g.seeTop && g.seeBot) l1 = T(`<span class="lw-ok">看得到全身</span>：最短鏡長＝身高的一半＝<b class="lw-y">${half} cm</b>（現在鏡長 ${g.len} cm）`,
      `<span class="lw-ok">Whole body seen</span>: shortest mirror = half your height = <b class="lw-y">${half} cm</b> (now ${g.len} cm)`);
    else {
      const miss = [];
      if (!g.seeTop) miss.push(T(`頭頂（上緣要到 ${r1(g.needT)} cm）`, `the top of your head (top edge must reach ${r1(g.needT)} cm)`));
      if (!g.seeBot) miss.push(T(`腳底（下緣要低到 ${r1(g.needB)} cm）`, `your feet (bottom edge must go down to ${r1(g.needB)} cm)`));
      l1 = '<span class="lw-p">' + T('鏡子不夠 → 看不到', 'Mirror not enough → can\'t see ') + miss.join(T('和', ' and ')) + '</span>';
    }
    const l2 = T(`身高 ${S.H}、眼高 ${r1(g.HE)}：上緣＝(身高＋眼高)÷2＝${r1(g.needT)}，下緣＝眼高÷2＝${r1(g.needB)} → 鏡長 ${half} cm`,
      `Height ${S.H}, eye ${r1(g.HE)} cm: top = (height + eye) ÷ 2 = ${r1(g.needT)}, bottom = eye ÷ 2 = ${r1(g.needB)} → ${half} cm`);
    let l3;
    if (S.last === 'd') l3 = T(`退後或往前站，所需鏡長不變：反射點高度不會變（現在離鏡子 ${S.d} cm）`, `Step back or forward: the needed mirror stays the same; the reflection points don't move (now ${S.d} cm)`);
    else if (S.last === 'H') l3 = T('身高越高，需要的鏡子越長：永遠是身高的一半', 'Taller person → longer mirror needed: always half the height');
    else if (S.last === 'mt' || S.last === 'mb') l3 = T('上緣要到頭頂和眼睛的正中間，下緣要到眼睛高度的一半', 'Top edge: halfway between head and eye; bottom edge: half the eye height');
    else l3 = '<span class="lw-y">' + T('拖拖看：鏡子的上緣、下緣、瑪爾斯站的位置，還有身高', 'Try dragging the mirror\'s top and bottom, where March stands, and the height') + '</span>';
    return `<div>${l1}</div><div>${l2}</div><div>${l3}</div>`;
  }

  const fresh = () => Object.assign({ drag: null, hover: null, last: null }, INIT);
  api = make({
    key: 'fullbody', tab: 'fullbody',
    titleZh: '動手做：鏡子要多長才照得到全身？', titleEn: 'Try it: how long must the mirror be?',
    subZh: '拖鏡子的上緣、下緣，拖瑪爾斯前後站，再拉圖下方的「身高」，看什麼時候剛好看到全身。',
    subEn: 'Drag the mirror\'s top and bottom edges, move March back and forth, and change "Height". When can he just see his whole body?',
    tipZh: '想想看：站遠一點，鏡子可以短一點嗎？', tipEn: 'Think: if you stand farther back, can the mirror be shorter?',
    init: fresh, touchNone: true,
    controls(S) { return [{ kind: 'buttons', items: [{ id: 'reset', zh: '↺ 重設', en: '↺ Reset', on() { Object.assign(S, fresh()); } }] }]; },
    pointer, step() { return false; }, draw, result,
    snapshot(S) { const g = geo(S); return { H: S.H, d: S.d, mt: S.mt, mb: S.mb, needT: +g.needT.toFixed(2), needB: +g.needB.toFixed(2), seeTop: g.seeTop, seeBot: g.seeBot, last: S.last }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });

  function check() {
    const S = api.S, keep = Object.assign({}, S), out = [];
    const ok = (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });
    const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
    try {
      let err = 0, mov = 0, half = 0;
      [140, 150, 160, 170, 180].forEach(H => [50, 100, 150, 200].forEach(d => {
        Object.assign(S, INIT, { H, d }); const g = geo(S);
        err = Math.max(err, g.top.err, g.bot.err);
        mov = Math.max(mov, Math.abs(g.top.hCm - (H + g.HE) / 2), Math.abs(g.bot.hCm - g.HE / 2));
        half = Math.max(half, Math.abs(g.top.hCm - g.bot.hCm - H / 2));
      }));
      ok('反射光打到眼睛（< 1e-6 px）', err < 1e-6, err);
      ok('反射點＝(身高＋眼高)/2、眼高/2，與距離無關', mov < 1e-6, mov);
      ok('最短鏡長＝身高的一半', half < 1e-6, half);
      Object.assign(S, INIT, { H: 160 }); ok('身高 160 → 眼高 142、上緣 151、下緣 71', near(geo(S).HE, 142) && near(geo(S).needT, 151) && near(geo(S).needB, 71));
      Object.assign(S, INIT, { H: 160, mt: 151, mb: 71 }); let g = geo(S);
      ok('上緣 151、下緣 71 → 剛好看到全身', g.seeTop && g.seeBot && near(g.v0, 0) && near(g.v1, 160) && /看得到全身|Whole body/.test(result(S)));
      S.mt = 150; g = geo(S); ok('上緣低 1 cm → 看不到頭頂（文字一致）', !g.seeTop && g.v1 < 160 && /頭頂|head/.test(result(S)));
      S.mt = 151; S.mb = 72; g = geo(S); ok('下緣高 1 cm → 看不到腳底（文字一致）', !g.seeBot && g.v0 > 0 && /腳底|feet/.test(result(S)));
      Object.assign(S, INIT, { mt: 151, mb: 71 }); const a = geo(S); S.d = 200; const b = geo(S);
      ok('退後站：所需鏡長、看得到的範圍都不變', near(a.need, b.need) && near(a.v0, b.v0) && near(a.v1, b.v1) && b.seeTop && b.seeBot);
      Object.assign(S, INIT, { H: 180 }); const n180 = geo(S).need; S.H = 140; ok('身高越高，需要的鏡子越長', n180 > geo(S).need && near(n180, 90));
      Object.assign(S, INIT); setD(S, 999); ok('站位夾在 200 cm', S.d === DMAX); setD(S, 0); ok('站位夾在 50 cm', S.d === DMIN);
      setMt(S, -5); ok('上緣不能低於下緣＋10', S.mt === S.mb + MLEN); setMb(S, 999); ok('下緣不能高於上緣−10', S.mb === S.mt - MLEN);
      Object.assign(S, INIT);
      ok('亂拖 400 次仍守住限制', UI.fuzz(S, 400, pointer, s => s.d >= DMIN && s.d <= DMAX && s.mt - s.mb >= MLEN && s.mb >= 0 && s.mt <= MMAX && s.H >= 140 && s.H <= 180) === 0);
    } catch (e) { ok('例外', false, e && e.message); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null });
    try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  }
  window.OB1FullbodyLab = { check, S: api.S, geo: () => geo(api.S) };
})();
