/* ==================================================================
   optics_basic_1_lab_plane_1216_v1.js ｜ 光學一 分頁「平面鏡」（id=plane）下方的動手做
   依賴：W5 → M3 → M4Lab（organics_1_labkit）→ OB1UI（optics_basic_1_labui_1216_v1.js）→ 本檔
   註冊：M4Lab.make({ key:'plane', tab:'plane' }) → 桌台 #lab-plane；測試 window.OB1PlaneLab = { check(), S }
   ------------------------------------------------------------------
   側視圖 960×540，20 px＝1 cm。直立平面鏡（反光面朝左，y 150～370，高 11 cm）；蠟燭（帶青色小旗，0.6 倍，同動畫 candle）；眼睛圖示。
   學生可拖：蠟燭（左右＝整數 cm、上下自由）、鏡子（左右，整數 cm）、眼睛（鏡前任意位置）。
     限制：蠟燭在鏡前至少 2 cm；像（鏡後）不能超出畫面 → 物距 ≤ 鏡子到右邊界的距離。
   物理（複製自 optics_basic_1_plane_1215_v1.js，不改原檔）：
     像＝鏡面對稱點（x'＝2·MX − x，高度不變）→ 物距＝像距、像和物一樣高、左右相反。
     眼睛看像：反射點 M＝「眼睛—像（燭火的對稱點）」連線與鏡面的交點（aimAt）；
       入射光 燭火→M、反射光 r＝d − 2(d·n)n（bounce），check 驗證反射光真的打到瞳孔、反向延長線通過像。
     M 落在鏡面範圍外 → 「從這裡看不到像」（眼睛到像的連線畫成淡灰虛線、沒有光線）。
   顏色：入射光黃、反射光珊瑚、法線白虛線、像與像距綠（虛像＝綠色虛線輪廓）、物與物距白、說明淡灰、旗子青。
   ================================================================== */
(function () {
  'use strict';
  if (!window.M4Lab || !window.OB1UI || typeof W5 === 'undefined') return;
  const { make, T, COL } = M4Lab, UI = OB1UI;
  const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), clamp01 = v => clamp(v, 0, 1);
  const C_IN = COL.yellow, C_OUT = COL.coral, C_NRM = COL.white, C_IMG = COL.green, C_OBJ = COL.white, C_DIM = COL.dim, C_FLAG = COL.teal;

  /* ── 版面 ── */
  const PXCM = 20, X0 = 40, MTOP = 150, MBOT = 370, KC = 0.6, FL_Y = -134;
  const MCM = [16, 30], XMAXCM = 44, GAP = 2, BY = [230, 420];       /* 鏡子 cm 範圍、像最右 cm、物距最小、蠟燭底座 y 範圍 */
  const ES = 0.6, EYE_W = 112, EYE_H = 66;                             /* 眼睛圖示縮放 */
  const INIT = { mx: 24, ox: 14, oy: 380, ex: 150, ey: 170 };
  const xOf = cm => X0 + cm * PXCM;

  /* ═════ 向量、反射、對稱（複製自動畫） ═════ */
  const V = (x, y) => ({ x, y });
  const add = (a, b) => V(a.x + b.x, a.y + b.y), sub = (a, b) => V(a.x - b.x, a.y - b.y), mul = (a, k) => V(a.x * k, a.y * k);
  const dot = (a, b) => a.x * b.x + a.y * b.y, cross = (a, b) => a.x * b.y - a.y * b.x;
  const len = a => Math.hypot(a.x, a.y), unit = a => mul(a, 1 / len(a));
  const reflect = (d, n) => sub(d, mul(n, 2 * dot(d, n)));
  const N_M = V(-1, 0);
  const mirrorPt = (p, mx) => V(2 * mx - p.x, p.y);
  function meet(p, u, q, v) { const s = cross(sub(q, p), v) / cross(u, v); return add(p, mul(u, s)); }
  function bounce(F, M, Lout) { const d = unit(sub(M, F)), r = reflect(d, N_M); return { F, M, d, r, E: add(M, mul(r, Lout)) }; }
  function aimAt(F, Tp, mx) { const Fi = mirrorPt(F, mx), t = (Fi.x - mx) / (Fi.x - Tp.x); return V(mx, Fi.y + t * (Tp.y - Fi.y)); }
  const flameOf = (x, y, k) => V(x, y + FL_Y * (k || 1));
  const pupil = S => V(S.ex + 20 * ES, S.ey);

  function geo(S) {
    const MX = xOf(S.mx), ox = xOf(S.ox), ix = 2 * MX - ox;
    const F = flameOf(ox, S.oy, KC), Fi = mirrorPt(F, MX), E = pupil(S);
    const M = aimAt(F, E, MX), seen = M.y >= MTOP && M.y <= MBOT;
    const b = bounce(F, M, len(sub(E, M)));
    return { MX, ox, ix, F, Fi, E, M, seen, b, p: (MX - ox) / PXCM, q: (ix - MX) / PXCM };
  }

  /* ═════ 畫法（複製自動畫：mirror、candle、eye、head） ═════ */
  function mirror(c, x, y0, y1) {
    c.save();
    c.fillStyle = 'rgba(160,205,215,0.30)'; c.fillRect(x, y0, 9, y1 - y0);
    c.fillStyle = '#5d7068'; c.fillRect(x + 9, y0, 4, y1 - y0);
    c.beginPath(); c.rect(x + 13, y0, 16, y1 - y0); c.clip();
    c.strokeStyle = C_DIM; c.lineWidth = 2; c.beginPath();
    for (let y = y0 - 16; y <= y1 + 16; y += 13) { c.moveTo(x + 13, y); c.lineTo(x + 29, y + 16); }
    c.stroke(); c.restore();
    c.save(); c.strokeStyle = '#eaf6f8'; c.lineWidth = 4; c.lineCap = 'round';
    c.shadowColor = 'rgba(234,246,248,0.6)'; c.shadowBlur = 8;
    c.beginPath(); c.moveTo(x, y0); c.lineTo(x, y1); c.stroke(); c.restore();
  }
  function candle(c, x, y, o) {
    const sx = o.sx == null ? 1 : o.sx, sy = 1, k = o.k || 1, mode = o.mode || 'real', t = 0;
    const p = (lx, ly) => V(x + lx * sx * k, y + ly * sy * k);
    const rect = (x0, y0, x1, y1, r) => { const A = p(x0, y0), B = p(x1, y1);
      W5.rr(c, Math.min(A.x, B.x), Math.min(A.y, B.y), Math.max(0.5, Math.abs(B.x - A.x)), Math.abs(B.y - A.y), r * k); };
    const poly = pts => { c.beginPath(); pts.forEach((q, i) => { const P0 = p(q[0], q[1]); i ? c.lineTo(P0.x, P0.y) : c.moveTo(P0.x, P0.y); }); c.closePath(); };
    const lean = 1.6 * Math.sin(t * 6.3) + 0.9 * Math.sin(t * 9.7 + 1.3), b = 22 + 1.3 * Math.sin(t * 8.1 + 0.4);
    const flame = [];
    for (let i = 0; i < 40; i++) {
      const th = i / 40 * TAU, wy = -Math.cos(th);
      flame.push([12 * Math.sin(th) * Math.sin(th / 2) + lean * clamp01((-wy + 1) / 2), FL_Y + b * (wy < 0 ? wy : wy * 0.92)]);
    }
    const FC = p(0, FL_Y), virt = mode === 'virt';
    c.save();
    if (!virt) W5.glow(c, FC.x, FC.y, 46 * k, COL.yellow, 0.32); else W5.glow(c, FC.x, FC.y, 30 * k, COL.yellow, 0.10);
    const outline = () => {
      if (!virt) { c.lineWidth = 2; c.strokeStyle = COL.white; c.stroke(); return; }
      c.save(); c.setLineDash([6, 5]); c.lineWidth = 2.5; c.strokeStyle = C_IMG; c.stroke(); c.restore();
    };
    rect(-28, -8, 28, 0, 4); c.fillStyle = virt ? 'rgba(142,163,154,0.22)' : '#8ea39a'; c.fill(); outline();
    rect(-15, -108, 15, -8, 5);
    if (virt) c.fillStyle = 'rgba(246,243,234,0.16)';
    else { const A = p(-15, 0), B = p(15, 0), g = c.createLinearGradient(A.x, 0, B.x, 0);
      g.addColorStop(0, '#d9d2bd'); g.addColorStop(0.4, '#f6f3ea'); g.addColorStop(1, '#c9c1aa'); c.fillStyle = g; }
    c.fill(); outline();
    poly([[15, -100], [56, -89], [15, -78]]); c.fillStyle = virt ? 'rgba(77,210,255,0.26)' : C_FLAG; c.fill(); outline();
    const W0 = p(0, -108), W1 = p(0, -115);
    c.strokeStyle = virt ? C_IMG : '#6b5a48'; c.lineWidth = 3; c.beginPath(); c.moveTo(W0.x, W0.y); c.lineTo(W1.x, W1.y); c.stroke();
    poly(flame);
    if (virt) c.fillStyle = 'rgba(255,224,102,0.28)';
    else { const g = c.createRadialGradient(FC.x, FC.y + 6 * k, 1, FC.x, FC.y, 24 * k); g.addColorStop(0, '#fffbe6'); g.addColorStop(0.45, COL.yellow); g.addColorStop(1, '#ffb347'); c.fillStyle = g; }
    c.fill(); if (virt) outline();
    c.restore();
  }
  function eye(c, x, y, lit) {
    const w = EYE_W * ES, h = EYE_H * ES, I = V(x + 20 * ES, y);
    const shape = () => { c.beginPath(); c.moveTo(x - w / 2, y); c.quadraticCurveTo(x, y - h, x + w / 2, y); c.quadraticCurveTo(x, y + h, x - w / 2, y); c.closePath(); };
    c.save();
    if (lit) W5.glow(c, I.x, I.y, 44, COL.white, 0.35);
    shape(); c.fillStyle = '#f6f3ea'; c.fill();
    c.save(); shape(); c.clip();
    c.beginPath(); c.arc(I.x, I.y, 25 * ES, 0, TAU); c.fillStyle = '#4f8a78'; c.fill();
    c.beginPath(); c.arc(I.x, I.y, 11 * ES, 0, TAU); c.fillStyle = '#17332a'; c.fill();
    c.beginPath(); c.arc(I.x + 7 * ES, I.y - 8 * ES, 4.5 * ES, 0, TAU); c.fillStyle = '#ffffff'; c.fill();
    c.restore();
    shape(); c.lineWidth = 3; c.strokeStyle = COL.white; c.stroke();
    c.restore();
  }
  function head(c, p, u, col, s) {
    s = s || 10;
    c.fillStyle = col; c.beginPath(); c.moveTo(p.x + u.x * s, p.y + u.y * s);
    c.lineTo(p.x - u.x * s * 0.6 - u.y * s * 0.7, p.y - u.y * s * 0.6 + u.x * s * 0.7);
    c.lineTo(p.x - u.x * s * 0.6 + u.y * s * 0.7, p.y - u.y * s * 0.6 - u.x * s * 0.7);
    c.closePath(); c.fill();
  }
  function ray(c, p0, p1, col, lw) {
    const v = sub(p1, p0), L0 = len(v); if (L0 < 1) return;
    c.save(); c.strokeStyle = col; c.lineWidth = lw || 3.5; c.lineCap = 'round';
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke();
    if (L0 > 40) head(c, add(p0, mul(v, 0.5)), mul(v, 1 / L0), col, 10);
    c.restore();
  }
  function dash(c, p0, p1, col, lw, d) {
    c.save(); c.setLineDash(d || [7, 6]); c.strokeStyle = col; c.lineWidth = lw || 2.5;
    c.beginPath(); c.moveTo(p0.x, p0.y); c.lineTo(p1.x, p1.y); c.stroke(); c.restore();
  }
  const cmS = v => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1)) + ' cm';

  function draw(c, S) {
    const g = geo(S);
    /* 桌面（鏡前） */
    c.save(); c.strokeStyle = 'rgba(163,184,176,0.35)'; c.lineWidth = 2; c.setLineDash([4, 8]);
    c.beginPath(); c.moveTo(g.ox, S.oy); c.lineTo(g.ix, S.oy); c.stroke(); c.restore();
    mirror(c, g.MX, MTOP, MBOT);
    /* 物—像連線（垂直鏡面）：鏡前白、鏡後綠 */
    dash(c, g.F, V(g.MX, g.F.y), C_OBJ, 2, [6, 6]); dash(c, V(g.MX, g.F.y), g.Fi, C_IMG, 2, [6, 6]);
    candle(c, g.ix, S.oy, { sx: -1, k: KC, mode: 'virt' });
    candle(c, g.ox, S.oy, { k: KC });
    if (g.seen) {
      dash(c, g.M, g.Fi, C_IMG, 2.5, [9, 7]);
      dash(c, g.M, add(g.M, V(-60, 0)), C_NRM, 2.2);
      ray(c, g.F, g.M, C_IN); ray(c, g.M, g.E, C_OUT);
      W5.glow(c, g.M.x, g.M.y, 16, COL.white, 0.7);
      c.save(); c.beginPath(); c.arc(g.M.x, g.M.y, 5, 0, TAU); c.fillStyle = COL.white; c.fill(); c.restore();
    } else {
      dash(c, g.E, g.Fi, 'rgba(163,184,176,0.6)', 2, [4, 8]);
      UI.lab(c, '✕', g.MX, clamp(g.M.y, 60, 470), C_OUT, 26);
    }
    eye(c, S.ex, S.ey, g.seen);
    /* 名稱 */
    UI.lab(c, T('平面鏡', 'Mirror'), g.MX + 38, MBOT - 14, COL.white, 22, 'left');
    UI.lab(c, T('像（虛像）', 'Image (virtual)'), Math.min(g.ix, 940 - W5.tw(c, T('像（虛像）', 'Image (virtual)'), 22) / 2), S.oy - 132, C_IMG, 22);
    /* 距離（兩列） */
    UI.dim(c, g.ox, g.MX, 474, C_OBJ, T('物距 ', 'Object ') + cmS(g.p));
    UI.dim(c, g.MX, g.ix, 512, C_IMG, T('像距 ', 'Image ') + cmS(g.q));
    /* 把手 */
    const od = S.drag && S.drag.what === 'obj', md = S.drag && S.drag.what === 'mir', ed = S.drag && S.drag.what === 'eye';
    UI.handle(c, g.ox, S.oy + 26, C_OBJ, null, null, od, S.hover === 'obj', 'lr');
    UI.handle(c, g.MX + 14, MBOT + 34, '#c9d6d0', null, null, md, S.hover === 'mir', 'lr');
    UI.handle(c, S.ex, S.ey + 54, C_FLAG, null, null, ed, S.hover === 'eye', 'lrud');
    UI.lab(c, T('眼睛', 'Eye'), S.ex - 40, S.ey + 54, C_FLAG, 22, 'right');
    if (!g.seen) UI.lab(c, T('從這裡看不到像', 'Image not visible from here'), 24, 28, C_OUT, 24, 'left');
  }

  /* ═════ 指標 ═════ */
  function limits(S) { return [Math.max(0, 2 * S.mx - XMAXCM), S.mx - GAP]; }
  function setObj(S, xcm, y) {
    const lim = limits(S); S.ox = Math.round(clamp(xcm, lim[0], lim[1])); S.oy = Math.round(clamp(y, BY[0], BY[1]) / 2) * 2;
  }
  function setMir(S, cm) {
    S.mx = Math.round(clamp(cm, Math.max(MCM[0], S.ox + GAP), Math.min(MCM[1], (S.ox + XMAXCM) / 2)));
    S.ex = Math.min(S.ex, xOf(S.mx) - 60);
  }
  function setEye(S, x, y) { S.ex = Math.round(clamp(x, 50, xOf(S.mx) - 60)); S.ey = Math.round(clamp(y, 70, 420)); }
  function hit(S, x, y) {
    const g = geo(S), P = V(x, y);
    const H = [['obj', V(g.ox, S.oy + 26)], ['mir', V(g.MX + 14, MBOT + 34)], ['eye', V(S.ex, S.ey + 54)]]
      .map(q => [q[0], len(sub(P, q[1])), q[1]]).filter(q => q[1] <= UI.HIT).sort((a, b) => a[1] - b[1]);
    if (H.length) { const w = H[0][0]; return { what: w, off: w === 'obj' ? sub(P, V(g.ox, S.oy)) : w === 'mir' ? sub(P, V(g.MX, 0)) : sub(P, V(S.ex, S.ey)) }; }
    if (Math.abs(x - S.ex) <= 42 && Math.abs(y - S.ey) <= 30) return { what: 'eye', off: sub(P, V(S.ex, S.ey)) };
    if (Math.abs(x - g.ox) <= 30 && y <= S.oy + 6 && y >= S.oy - 110) return { what: 'obj', off: sub(P, V(g.ox, S.oy)) };
    if (x >= g.MX - 14 && x <= g.MX + 34 && y >= MTOP && y <= MBOT) return { what: 'mir', off: sub(P, V(g.MX, 0)) };
    return null;
  }
  function move(S, d, x, y) {
    const before = [S.mx, S.ox, S.oy, S.ex, S.ey].join();
    if (d.what === 'obj') setObj(S, (x - d.off.x - X0) / PXCM, y - d.off.y);
    else if (d.what === 'mir') setMir(S, (x - d.off.x - X0) / PXCM);
    else setEye(S, x - d.off.x, y - d.off.y);
    return [S.mx, S.ox, S.oy, S.ex, S.ey].join() !== before;
  }
  const pointer = (S, type, x, y, e) => UI.pointer(S, type, x, y, e, hit, move);

  function result(S) {
    const g = geo(S);
    const l1 = T(`物距 <b>${cmS(g.p)}</b>＝像距 <b class="lw-ok">${cmS(g.q)}</b>：像在鏡子後面（虛像），和物一樣大、一樣高`,
      `Object distance <b>${cmS(g.p)}</b> = image distance <b class="lw-ok">${cmS(g.q)}</b>: the image is behind the mirror (virtual), same size and height`);
    const l2 = g.seen ? T('像的左右和物相反（旗子朝右 → 像的旗子朝左），上下不顛倒。', 'Left and right swap (flag right → image flag left); not upside down.')
      : '<span class="lw-p">' + T('從這裡看不到像：眼睛和像的連線沒有穿過鏡子。', 'Can\'t see the image from here: the eye–image line misses the mirror.') + '</span>';
    let l3;
    const lst = S.last === 'obj' && S.o0 ? (Math.abs(S.ox - S.o0.ox) * PXCM >= Math.abs(S.oy - S.o0.oy) ? 'ox' : 'oy') : S.last;
    if (lst === 'ox') {
      const p0 = S.o0 ? S.mx - S.o0.ox : g.p, ch = Math.abs(p0 - g.p) > 0.05 ? T(`（剛才：像距 ${cmS(p0)} → ${cmS(g.q)}）`, ` (image distance ${cmS(p0)} → ${cmS(g.q)})`) : '';
      l3 = T('物體靠近鏡子，像也靠近鏡子；物體遠離，像也遠離', 'Object nearer the mirror → image nearer too; farther → farther') + ch;
    } else if (lst === 'oy') l3 = T('物體往上（往下）移，像也跟著往上（往下）：像和物一樣高', 'Move the object up or down and the image follows: same height');
    else if (lst === 'mir') l3 = T('鏡子移動，像也移動；但物距永遠＝像距', 'Move the mirror and the image moves too; object distance still = image distance');
    else if (lst === 'eye') l3 = T('換個位置看，像的位置不變；反射點在眼睛和像的連線上', 'Look from elsewhere: the image stays put; the reflection point is on the eye–image line');
    else l3 = '<span class="lw-y">' + T('拖拖看：蠟燭（左右、上下）、鏡子、眼睛', 'Try dragging the candle (sideways and up/down), the mirror and the eye') + '</span>';
    return `<div>${l1}</div><div>${l2}</div><div>${l3}</div>`;
  }

  const fresh = () => Object.assign({ drag: null, hover: null, last: null, o0: null }, INIT);
  const api = make({
    key: 'plane', tab: 'plane',
    titleZh: '動手做：移動蠟燭、鏡子、眼睛', titleEn: 'Try it: move the candle, mirror and eye',
    subZh: '拖蠟燭（可左右、上下）、鏡子和眼睛（或圓環把手），看像在哪裡、從哪裡看得到。',
    subEn: 'Drag the candle (sideways or up/down), the mirror and the eye (or their ring handles). Where is the image, and where can you see it from?',
    tipZh: '想想看：眼睛要放在哪裡，才看不到鏡中的像？', tipEn: 'Think: where must the eye be so that it cannot see the image?',
    init() { const S = fresh(); S.onStart = s => { s.o0 = { ox: s.ox, oy: s.oy }; }; return S; }, touchNone: true,
    controls(S) { return [{ kind: 'buttons', items: [{ id: 'reset', zh: '↺ 重設', en: '↺ Reset', on() { Object.assign(S, fresh()); } }] }]; },
    pointer, step() { return false; }, draw, result,
    snapshot(S) { const g = geo(S); return { mx: S.mx, ox: S.ox, oy: S.oy, ex: S.ex, ey: S.ey, p: g.p, q: g.q, seen: g.seen, last: S.last }; }
  });
  document.addEventListener('langchange', () => { try { api.relang(); } catch (_) {} });

  function check() {
    const S = api.S, keep = Object.assign({}, S), out = [];
    const ok = (name, c, d) => out.push({ name, ok: !!c, detail: d == null ? '' : String(d) });
    const near = (a, b, e) => Math.abs(a - b) <= (e || 1e-6);
    try {
      let eq = true, hitErr = 0, extErr = 0;
      for (let mx = MCM[0]; mx <= MCM[1]; mx += 2) for (let ox = Math.max(0, 2 * mx - XMAXCM); ox <= mx - GAP; ox += 2) {
        Object.assign(S, INIT, { mx, ox }); setEye(S, xOf(mx) - 140, 150); const g = geo(S);
        if (!near(g.p, g.q)) eq = false;
        const s = (g.E.x - g.M.x) / g.b.r.x, hitP = add(g.M, mul(g.b.r, s)); hitErr = Math.max(hitErr, len(sub(hitP, g.E)));
        const back = add(g.M, mul(g.b.r, (g.Fi.x - g.M.x) / g.b.r.x)); extErr = Math.max(extErr, len(sub(back, g.Fi)));
      }
      ok('物距＝像距（所有位置）', eq);
      ok('反射光打到瞳孔（< 1e-6 px）', hitErr < 1e-6, hitErr);
      ok('反射光的反向延長線通過像', extErr < 1e-6, extErr);
      Object.assign(S, INIT); const g0 = geo(S);
      ok('入射角＝反射角', near(Math.abs(g0.b.d.y / g0.b.d.x), Math.abs(g0.b.r.y / g0.b.r.x), 1e-9));
      ok('像和物一樣高', near(g0.Fi.y, g0.F.y));
      Object.assign(S, INIT, { ox: 14 }); const a = geo(S).q; S.ox = 20; const b = geo(S).q;
      ok('物體靠近鏡子 → 像也靠近鏡子（不是遠離）', b < a, [a, b]);
      Object.assign(S, INIT, { mx: 24, ox: 6, oy: 230 }); setEye(S, 999, 40); const gv = geo(S);
      ok('看不到：反射點在鏡外 ⇔ 顯示「看不到」', !gv.seen && (gv.M.y < MTOP || gv.M.y > MBOT) && /看不到|Can't see/.test(result(S)), gv.M.y);
      Object.assign(S, INIT); ok('初始看得到像', geo(S).seen && !/看不到/.test(result(S)));
      Object.assign(S, INIT, { last: null });
      const t = result(S).replace(/<[^>]+>/g, '');
      ok('結果框：物距 10 cm＝像距 10 cm', /10 cm＝像距 10 cm|10 cm = image distance 10 cm/.test(t), t);
      Object.assign(S, INIT); setObj(S, 999, 999); ok('蠟燭拖不過鏡子', S.ox === S.mx - GAP && S.oy === BY[1]);
      setObj(S, -99, -99); ok('像不超出右邊界', 2 * xOf(S.mx) - xOf(S.ox) <= xOf(XMAXCM) + 1e-9 && S.oy === BY[0]);
      Object.assign(S, INIT); setMir(S, 99); ok('鏡子夾在範圍內、像不出界', S.mx <= MCM[1] && 2 * S.mx - S.ox <= XMAXCM);
      Object.assign(S, INIT);
      ok('亂拖 400 次仍守住限制', UI.fuzz(S, 400, pointer, s => s.mx >= MCM[0] && s.mx <= MCM[1] && s.mx - s.ox >= GAP && 2 * s.mx - s.ox <= XMAXCM && s.ox >= 0 && s.ex <= xOf(s.mx) - 60 && s.oy >= BY[0] && s.oy <= BY[1]) === 0);
    } catch (e) { ok('例外', false, e && e.message); }
    Object.keys(S).forEach(k => delete S[k]); Object.assign(S, keep, { drag: null });
    try { api.request(); } catch (_) {}
    return { all: out.every(o => o.ok), pass: out.filter(o => o.ok).length, total: out.length, results: out };
  }
  window.OB1PlaneLab = { check, S: api.S, geo: () => geo(api.S) };
})();
